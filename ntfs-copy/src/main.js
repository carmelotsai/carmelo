'use strict';
const { app, BrowserWindow, dialog, ipcMain, Menu, shell } = require('electron');
const path = require('node:path');
const { spawn } = require('node:child_process');
const drives = require('./lib/drives');
const { LocalFS } = require('./lib/local-fs');
const { HelperFS } = require('./lib/helper-fs');
const { copyAll } = require('./lib/copy');
const { isJunk, safeName } = require('./lib/names');

// Development only: drive the whole app against an NTFS image file.
const TEST_IMAGE = app.isPackaged ? null : process.env.NTFSCOPY_TEST_IMAGE;
const HELPER = app.isPackaged
  ? path.join(process.resourcesPath, 'bin', 'ntfs-helper')
  : path.join(__dirname, '..', 'bin', 'ntfs-helper');

const local = new LocalFS();
let win = null;
let current = null; // { drive, fs, root, unlocked }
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
    id: drive.id, name: drive.name, fs: drive.fs, root, space,
    browsable: !!current.fs,
    writable: !!current.fs && !current.fs.readOnly && (unlocked || !drive.needsUnlock) && !drive.readOnly,
    canUnlock: drive.needsUnlock && !unlocked,
  };
};

// Leaves the drive as we found it: flushed, and mounted by the system again.
async function release({ remount = true } = {}) {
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

async function mkdir(s, dir, name) {
  if (job) throw err('BUSY');
  if (s === 'drive' && !(await view()).writable) throw err('EROFS');
  const dst = side(s);
  const clean = name.trim().normalize('NFC');
  // names starting with a dot are hidden, so the new folder would seem to vanish
  if (!clean || clean.startsWith('.') || safeName(clean, dst.windowsNames) !== clean) throw err('BAD_NAME');
  if (await dst.stat(dst.join(dir, clean))) throw err('EEXIST');
  await dst.mkdir(dir, clean);
  await dst.sync();
  return clean;
}

async function copy({ to, paths, dest }) {
  if (job) throw err('BUSY');
  const dst = side(to);
  const src = side(to === 'drive' ? 'local' : 'drive');
  if (to === 'drive' && !(await view()).writable) throw err('EROFS');
  const ac = new AbortController();
  job = { ac, answer: null };
  let last = 0;
  try {
    return await copyAll({
      src, dst, destDir: dest, signal: ac.signal,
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
    job = null;
  }
}

function cancel() {
  if (!job) return;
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
  mkdir,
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

for (const [name, fn] of Object.entries(api)) {
  // Error codes do not survive ipcRenderer.invoke, so return them as data.
  ipcMain.handle(name, async (_e, ...args) => {
    try {
      return { ok: await fn(...args) };
    } catch (e) {
      console.error(name, e);
      return { error: e.code || 'UNKNOWN' };
    }
  });
}

function createWindow() {
  win = new BrowserWindow({
    width: 1080, height: 700, minWidth: 820, minHeight: 520,
    title: 'NTFS 隨身碟複製工具',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), sandbox: true, contextIsolation: true },
  });
  win.webContents.on('will-navigate', (e) => e.preventDefault());
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.on('close', (e) => {
    if (!job) return;
    const r = dialog.showMessageBoxSync(win, {
      type: 'question', message: '檔案還在複製，要停止並關閉嗎？',
      buttons: ['繼續複製', '停止並關閉'], defaultId: 0, cancelId: 0,
    });
    if (r === 1) cancel();
    else e.preventDefault();
  });
  win.on('closed', () => { win = null; });
  win.loadFile(path.join(__dirname, 'ui', 'index.html'));
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => { if (win) { win.restore(); win.focus(); } });
  app.whenReady().then(() => {
    if (process.platform !== 'darwin') Menu.setApplicationMenu(null);
    createWindow();
  });
  app.on('window-all-closed', () => app.quit());
  // Never exit before the drive has been flushed and handed back.
  app.on('will-quit', (e) => {
    e.preventDefault();
    // app.quit() is ignored while this event is still being handled.
    release().catch(console.error).finally(() => setImmediate(() => app.exit()));
  });
}
