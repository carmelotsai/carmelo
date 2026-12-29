'use strict';
const { app, BrowserWindow, dialog, ipcMain, Menu, powerSaveBlocker, protocol, shell } = require('electron');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const drives = require('./lib/drives');
const { LocalFS } = require('./lib/local-fs');
const { HelperFS } = require('./lib/helper-fs');
const { copyAll } = require('./lib/copy');
const preview = require('./lib/preview');
const thumbs = require('./lib/thumbs');
const { search } = require('./lib/search');
const { isJunk, labelOk, safeName } = require('./lib/names');

// Development only: drive the whole app against an NTFS image file.
const TEST_IMAGE = app.isPackaged ? null : process.env.NTFSCOPY_TEST_IMAGE;
const HELPER = app.isPackaged
  ? path.join(process.resourcesPath, 'bin', 'ntfs-helper')
  : path.join(__dirname, '..', 'bin', 'ntfs-helper');

const local = new LocalFS();
let win = null;
let current = null; // { drive, fs, root, unlocked }
let searching = null; // AbortController
let job = null; // { abort, answer }

const err = (code) => Object.assign(new Error(code), { code });

async function findDrives() {
  const list = TEST_IMAGE ? [{
    id: 'test', name: '測試隨身碟', fs: 'NTFS', size: 0, mount: null, needsUnlock: true,
    readOnly: false, windowsNames: true, device: TEST_IMAGE,
  }] : await drives.listDrives();
  // An unlocked drive is unmounted, so the system may describe it differently.
  if (current && current.unlocked) {
    const i = list.findIndex((d) => d.id === current.drive.id);
    if (i >= 0) list[i] = current.drive;
  }
  return list;
}

const view = async () => {
  if (!current) return null;
  const { drive, root, unlocked } = current;
  const space = current.fs ? await current.fs.space(root).catch(() => null) : null;
  return {
    id: drive.id, name: drive.name, fs: drive.fs, size: drive.size, root, space,
    browsable: !!current.fs,
    writable: !!current.fs && !current.fs.readOnly && (unlocked || !drive.needsUnlock) && !drive.readOnly,
    canUnlock: drive.needsUnlock && !unlocked,
  };
};

// Leaves the drive as we found it: flushed, and mounted by the system again.
async function release({ remount = true } = {}) {
  stopSearch();
  const c = current;
  current = null;
  if (!c || !c.unlocked) return;
  try {
    await c.fs.close();
  } finally {
    if (remount && !TEST_IMAGE) await drives.mount(c.drive.id).catch(() => {});
  }
}

async function openDrive(id) {
  if (job) throw err('BUSY');
  if (current && current.drive.id === id) return view();
  await release();
  const drive = (await findDrives()).find((d) => d.id === id);
  if (!drive) throw err('ENODEV');
  current = {
    drive,
    root: drive.mount || '/',
    unlocked: false,
    fs: drive.mount
      ? new LocalFS({ windowsNames: drive.windowsNames, readOnly: drive.readOnly || drive.needsUnlock })
      : null,
  };
  return view();
}

function launchHelper(device, sock) {
  const args = [device, sock, String(process.getuid()), String(process.getgid())];
  if (!TEST_IMAGE) return drives.elevateMac(HELPER, args);
  return new Promise((ok, bad) => {
    spawn(HELPER, args, { stdio: 'ignore' }).on('error', bad).on('exit', ok);
  });
}

async function explainPrivacy() {
  const { response } = await dialog.showMessageBox(win, {
    type: 'info',
    message: 'macOS 擋下了對隨身碟的寫入',
    detail: '請到「系統設定 → 隱私權與安全性 → 完全取用磁碟」，開啟「NTFS Copy」（清單中沒有的話，按「＋」加入）。\n\n設定後請結束並重新打開這個程式。',
    buttons: ['打開系統設定', '稍後'],
    defaultId: 0,
    cancelId: 1,
  });
  if (response === 0) {
    await shell.openExternal('x-apple.systempreferences:com.apple.preference.security?Privacy_AllFiles');
  }
}

async function unlock() {
  if (job || !current || !current.drive.needsUnlock || current.unlocked) throw err('BUSY');
  stopSearch();
  const { drive } = current;
  if (!TEST_IMAGE && drive.mount) {
    try {
      await drives.unmount(drive.id);
    } catch {
      throw err('UNMOUNT_BUSY');
    }
  }
  let h = null;
  try {
    h = await HelperFS.start((sock) => launchHelper(drive.device, sock));
    try {
      await h.mount();
    } catch (e) {
      if (e.code === 'UNCLEAN') {
        const { response } = await dialog.showMessageBox(win, {
          type: 'warning',
          message: '這個隨身碟上次沒有在 Windows 安全退出',
          detail: '建議先接回 Windows，按「安全地移除硬體」後再試。\n\n若仍要寫入，會清除未完成的磁碟紀錄；上次拔除前正在寫入的檔案可能已經損壞。',
          buttons: ['取消', '仍要寫入'],
          defaultId: 0,
          cancelId: 0,
        });
        if (response !== 1) throw err('AUTH_CANCELLED');
        await h.mount({ recover: true });
      } else throw e;
    }
  } catch (e) {
    if (h) await h.close().catch(() => {});
    if (!TEST_IMAGE) await drives.mount(drive.id).catch(() => {});
    if (!h && e.code === 'EACCES') { // root was refused: macOS privacy protection
      await explainPrivacy();
      throw err('PRIVACY');
    }
    throw e;
  }
  current = { drive, fs: h, root: '/', unlocked: true };
  return view();
}

const side = (s) => {
  if (s === 'local') return local;
  if (!current || !current.fs) throw err('ENODEV');
  return current.fs;
};

async function list(s, dir) {
  const items = (await side(s).list(dir)).filter((e) => !isJunk(e.name) && !e.name.startsWith('.'));
  const c = new Intl.Collator('zh-Hant', { numeric: true });
  return items.sort((a, b) => (b.type === 'd') - (a.type === 'd') || c.compare(a.name, b.name))
    .map((e) => ({ ...e, path: side(s).join(dir, e.name) }));
}

function stopSearch() {
  if (searching) searching.abort();
  searching = null;
}

// Results are sent as they are found; returns null when stopped or replaced.
async function find(s, dir, query, id) {
  stopSearch();
  const ac = new AbortController();
  searching = ac;
  const r = await search(side(s), dir, query, {
    signal: ac.signal,
    onFound: (items) => { if (win) win.webContents.send('found', { id, items }); },
  }).catch((e) => { if (ac.signal.aborted) return null; throw e; });
  if (ac.signal.aborted) return null;
  searching = null;
  return r;
}

/**
 * Erases the drive. confirm is the drive name the person typed.
 * Nothing is touched until the password and privacy permission have proved good.
 */
async function format({ fs, label, confirm }) {
  if (job || !current) throw err('BUSY');
  if (!['NTFS', 'exFAT'].includes(fs) || !labelOk(label, fs)) throw err('BAD_LABEL');
  if (confirm !== current.drive.name) throw err('NOT_CONFIRMED');
  if (current.unlocked && !TEST_IMAGE) { // hand it back, so the system can identify it
    const { id } = current.drive;
    await release();
    await openDrive(id);
    if (confirm !== current.drive.name) throw err('DRIVE_CHANGED');
  }
  const { drive } = current;
  job = { ac: new AbortController(), answer: null, locked: true };
  let erased = false;
  try {
    const mac = process.platform === 'darwin';
    const target = mac ? await drives.macEraseTarget(drive) : null;
    const { response } = await dialog.showMessageBox(win, {
      type: 'warning',
      message: `最後確認：要清空「${drive.name}」嗎？`,
      detail: `容量 ${(drive.size / 1e9).toFixed(1)} GB。裡面的所有檔案都會永久刪除，無法復原。`,
      buttons: ['取消', '清空並格式化'],
      defaultId: 0,
      cancelId: 0,
    });
    if (response !== 1) throw err('AUTH_CANCELLED');

    if (TEST_IMAGE) {
      await release();
      const h = await HelperFS.start((sock) => launchHelper(drive.device, sock));
      await h.format(label);
      await h.mount();
      current = { drive: { ...drive, name: label }, fs: h, root: '/', unlocked: true };
      return view();
    }
    if (!mac) {
      await drives.winFormat(drive, fs, label);
      current = null;
      job = null;
      return openDrive(drive.id);
    }

    if (fs === 'NTFS' && target.partitioned) {
      if (drive.mount) await drives.unmount(drive.id).catch(() => { throw err('UNMOUNT_BUSY'); });
      try {
        const probe = await HelperFS.start((sock) => launchHelper(drive.device, sock));
        await probe.close();
      } catch (e) {
        await drives.mount(drive.id).catch(() => {});
        if (e.code === 'EACCES') {
          await explainPrivacy();
          throw err('PRIVACY');
        }
        throw e;
      }
      await drives.mount(drive.id).catch(() => {});
    }
    await release();
    // Unplugged or swapped while the dialogs were open?
    const again = await drives.macEraseTarget(drive);
    if (again.whole !== target.whole || again.size !== target.size) throw err('DRIVE_CHANGED');
    erased = true;
    const part = await drives.macErase(target, fs === 'NTFS' ? 'NTFSCOPY' : label);
    if (fs === 'NTFS') {
      await drives.unmount(part.id);
      const h = await HelperFS.start((sock) => launchHelper(part.device, sock));
      try {
        await h.format(label, part.startSector);
        await h.mount();
      } catch (e) {
        await h.close().catch(() => {});
        throw e;
      }
      current = {
        drive: {
          id: part.id, name: label, fs: 'NTFS', size: part.size, mount: null, needsUnlock: true,
          readOnly: false, windowsNames: true, device: part.device,
        },
        fs: h, root: '/', unlocked: true,
      };
      return view();
    }
    job = null;
    return openDrive(part.id);
  } catch (e) {
    if (erased) {
      console.error('format', e);
      throw err('FORMAT_HALF');
    }
    throw e;
  } finally {
    job = null;
  }
}

async function mkdir(s, dir, name) {
  if (job) throw err('BUSY');
  if (s === 'drive' && !(await view()).writable) throw err('EROFS');
  const dst = side(s);
  const clean = name.trim().normalize('NFC');
  // names starting with a dot are hidden, so the new folder would seem to vanish
  if (!clean || clean.startsWith('.') || safeName(clean, dst.windowsNames) !== clean) throw err('BAD_NAME');
  let free = clean;
  for (let n = 1; await dst.stat(dst.join(dir, free)); n++) free = `${clean}${n}`;
  await dst.mkdir(dir, free);
  await dst.sync();
  return free;
}

// On the computer items go to the Trash; on the drive they are gone for good.
async function remove(s, paths) {
  if (job) throw err('BUSY');
  if (s === 'drive' && !(await view()).writable) throw err('EROFS');
  const f = side(s);
  const one = paths.length === 1 ? `「${path.basename(paths[0])}」` : `這 ${paths.length} 個項目`;
  const { response } = await dialog.showMessageBox(win, {
    type: 'warning',
    message: s === 'local' ? `要把${one}移到垃圾桶嗎？` : `要從隨身碟永久刪除${one}嗎？`,
    detail: s === 'local' ? '' : '資料夾裡的所有內容也會一起刪除，而且無法復原。',
    buttons: ['取消', s === 'local' ? '移到垃圾桶' : '永久刪除'],
    defaultId: 0,
    cancelId: 0,
  });
  if (response !== 1) return null;
  if (job) throw err('BUSY');
  const ac = new AbortController();
  job = { ac, answer: null };
  const r = { removed: 0, failed: [] };
  try {
    for (const p of paths) {
      if (ac.signal.aborted) break;
      try {
        if (s === 'local') await shell.trashItem(p);
        else await f.removeTree(p, ac.signal);
        r.removed++;
      } catch (e) {
        if (e.code === 'CANCELLED') break;
        r.failed.push({ path: p, code: e.code || (s === 'local' ? 'TRASH_FAILED' : 'EIO') });
      }
    }
    await f.sync();
    return r;
  } finally {
    job = null;
  }
}

async function copy({ from, to, paths, dest, move }) {
  if (job) throw err('BUSY');
  const dst = side(to);
  const src = side(from);
  if ((to === 'drive' || (move && from === 'drive')) && !(await view()).writable) throw err('EROFS');
  const ac = new AbortController();
  job = { ac, answer: null };
  let last = 0;
  const awake = powerSaveBlocker.start('prevent-app-suspension'); // sleep would cut the drive off
  try {
    return await copyAll({
      src, dst, move: !!move, destDir: dest, signal: ac.signal,
      sources: paths.map((p) => ({ path: p, name: path.basename(p) || p })),
      onConflict: (q) => new Promise((ok) => {
        job.answer = ok;
        win.webContents.send('conflict', q);
      }),
      onProgress: (p) => {
        const now = Date.now();
        if (p.phase === 'copy' && now - last < 80) return;
        last = now;
        win.webContents.send('progress', p);
      },
    });
  } finally {
    powerSaveBlocker.stop(awake);
    job = null;
  }
}

// Other programs cannot reach a drive opened through the helper (macOS has it unmounted),
// so they are given a read-only copy, kept until this app quits.
const TEMP = 'ntfscopy-open-';
const TEMP_MAX = 5e9;
let tempDir = null;
const temps = new Map(); // key -> { file, size }, oldest first

function clearTemps() {
  temps.clear();
  tempDir = null;
  for (const n of fs.readdirSync(os.tmpdir())) {
    if (n.startsWith(TEMP)) {
      try { fs.rmSync(path.join(os.tmpdir(), n), { recursive: true, force: true }); } catch { /* another user's */ }
    }
  }
}

async function reach(s, p) {
  if (job) throw err('BUSY');
  const f = side(s);
  const st = await f.stat(p);
  if (!st) throw err('ENOENT');
  if (st.type !== 'f') throw err('NOT_A_FILE');
  if (f.local) return { file: p, copy: false };

  const key = JSON.stringify([current.drive.id, current.drive.name, p, st.size, st.mtime]);
  const old = temps.get(key);
  if (old && fs.existsSync(old.file)) return { file: old.file, copy: true };
  tempDir = tempDir || fs.mkdtempSync(path.join(os.tmpdir(), TEMP));
  const dest = fs.mkdtempSync(path.join(tempDir, 'f'));
  const r = await copy({ from: s, to: 'local', paths: [p], dest });
  const code = r.cancelled ? 'CANCELLED' : r.fatal || (r.failed[0] && r.failed[0].code);
  const [name] = fs.readdirSync(dest);
  if (code || !name) {
    fs.rmSync(dest, { recursive: true, force: true });
    throw err(code || 'EIO');
  }
  const file = path.join(dest, name);
  fs.chmodSync(file, 0o444);
  temps.set(key, { file, size: st.size });
  let sum = [...temps.values()].reduce((n, t) => n + t.size, 0);
  for (const [k, t] of temps) {
    if (sum <= TEMP_MAX || k === key) break;
    fs.rmSync(path.dirname(t.file), { recursive: true, force: true });
    temps.delete(k);
    sum -= t.size;
  }
  return { file, copy: true };
}

// The helper reads one file at a time, so thumbnails of an unlocked drive must never be
// in the way of real work: hold() stops them and waits until the file is closed.
let holds = 0;
let reading = Promise.resolve();

async function hold(fn) {
  holds++;
  try {
    await reading;
    return await fn();
  } finally {
    holds--;
  }
}

const THUMB_FILE_MAX = 40e6;
let thumbSeq = 0;

async function fetchForThumb(f, p, name) {
  const before = reading;
  let release;
  reading = new Promise((ok) => { release = ok; });
  const parts = [];
  try {
    await before;
    if (holds || job || side('drive') !== f) throw err('BUSY');
    const r = await f.openRead(p);
    try {
      for (let left = r.size; left > 0;) {
        if (holds || job) throw err('BUSY');
        const b = await r.read(Math.min(left, 1 << 20));
        if (!b.length) throw err('EIO');
        parts.push(b);
        left -= b.length;
      }
    } finally {
      await r.close();
    }
  } finally {
    release();
  }
  tempDir = tempDir || fs.mkdtempSync(path.join(os.tmpdir(), TEMP));
  const file = path.join(tempDir, `thumb-${++thumbSeq}${path.extname(name)}`);
  await fs.promises.writeFile(file, Buffer.concat(parts));
  return { file, temp: true };
}

// -> data URL, or null when this file has no thumbnail
async function thumb(s, { path: p, name, size, mtime }, large) {
  if (!thumbs.hasThumb(name)) return null;
  const f = side(s);
  if (!f.local && (!thumbs.isImage(name) || size > THUMB_FILE_MAX)) return null; // would have to be read completely
  const px = large ? 320 : 128;
  const key = JSON.stringify([s === 'drive' ? current.drive.id : '', p, size, mtime, px]);
  return thumbs.thumb(key, px, async () => (f.local ? { file: p } : fetchForThumb(f, p, name)));
}

async function openFile(s, p) {
  const { file, copy: temp } = await reach(s, p);
  const problem = await shell.openPath(file);
  if (problem) {
    console.error('open', problem);
    throw err('OPEN_FAILED');
  }
  return { copy: temp };
}

async function previewFile(s, p) {
  const { file } = await reach(s, p);
  if (process.platform === 'darwin') {
    win.previewFile(file, path.basename(p)); // Quick Look
    return null;
  }
  return preview.describe(file);
}

function cancel() {
  if (!job || job.locked) return;
  job.ac.abort();
  if (job.answer) job.answer({ action: 'skip' });
}

async function eject() {
  if (job || !current) throw err('BUSY');
  const { id } = current.drive;
  await release({ remount: false });
  if (TEST_IMAGE) return;
  try {
    await drives.eject(id);
  } catch {
    throw err('EJECT_FAILED');
  }
}

const api = {
  drives: findDrives,
  openDrive,
  unlock,
  list,
  copy,
  thumb,
  openFile,
  previewFile,
  endPreview: () => preview.stop(),
  format,
  mkdir,
  remove,
  find,
  stopSearch,
  cancel,
  eject,
  view,
  answer: (a) => { if (job && job.answer) { job.answer(a); job.answer = null; } },
  parent: (p) => path.dirname(p),
  places: () => ['desktop', 'documents', 'downloads', 'home'].map((k) => ({ key: k, path: app.getPath(k) })),
  chooseFolder: async () => {
    const r = await dialog.showOpenDialog(win, { properties: ['openDirectory', 'createDirectory'] });
    return r.canceled ? null : r.filePaths[0];
  },
};

// Everything that reads or changes files, or closes the drive.
const HOLD = new Set(['openDrive', 'unlock', 'copy', 'openFile', 'previewFile', 'format', 'mkdir', 'remove', 'eject']);

for (const [name, fn] of Object.entries(api)) {
  // Error codes do not survive ipcRenderer.invoke, so return them as data.
  ipcMain.handle(name, async (_e, ...args) => {
    try {
      return { ok: await (HOLD.has(name) ? hold(() => fn(...args)) : fn(...args)) };
    } catch (e) {
      if (name !== 'thumb') console.error(name, e);
      return { error: e.code || 'UNKNOWN' };
    }
  });
}

function createWindow() {
  win = new BrowserWindow({
    width: 1080, height: 700, minWidth: 900, minHeight: 520,
    title: 'NTFS 隨身碟複製工具',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), sandbox: true, contextIsolation: true },
  });
  win.webContents.on('will-navigate', (e) => e.preventDefault());
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.on('close', (e) => {
    if (!job) return;
    if (job.locked) {
      e.preventDefault();
      dialog.showMessageBox(win, { type: 'info', message: '正在格式化，請等它完成再關閉。' });
      return;
    }
    const r = dialog.showMessageBoxSync(win, {
      type: 'question', message: '還在處理檔案，要停止並關閉嗎？',
      buttons: ['繼續', '停止並關閉'], defaultId: 0, cancelId: 0,
    });
    if (r === 1) cancel();
    else e.preventDefault();
  });
  win.on('closed', () => { win = null; });
  win.loadFile(path.join(__dirname, 'ui', 'index.html'));
}

protocol.registerSchemesAsPrivileged([{ scheme: preview.SCHEME, privileges: { stream: true } }]);

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => { if (win) { win.restore(); win.focus(); } });
  app.whenReady().then(() => {
    if (process.platform !== 'darwin') Menu.setApplicationMenu(null);
    clearTemps(); // left over if the app was killed
    protocol.handle(preview.SCHEME, preview.serve);
    createWindow();
  });
  app.on('window-all-closed', () => app.quit());
  // Never exit before the drive has been flushed and handed back.
  app.on('will-quit', (e) => {
    e.preventDefault();
    clearTemps();
    // app.quit() is ignored while this event is still being handled.
    release().catch(console.error).finally(() => setImmediate(() => app.exit()));
  });
}
