'use strict';
const $ = (s, r = document) => r.querySelector(s);
const ERR = {
  ENOSPC: '目的地空間不足。', EROFS: '隨身碟目前無法寫入。', EACCES: '沒有權限存取，請檢查系統的隱私權設定。',
  EPERM: '沒有權限存取，請檢查系統的隱私權設定。', ENOENT: '找不到檔案，可能已被移動或刪除。',
  ENODEV: '找不到隨身碟，請確認是否已接上。', DISCONNECTED: '與隨身碟的連線中斷，請重新插入後再試。',
  EBUSY: '檔案正被其他程式使用。', EFBIG: '檔案太大，這種格式的隨身碟放不下（FAT32 單檔上限 4 GB）。',
  HIBERNATED: 'Windows 處於休眠或快速啟動狀態，寫入會損壞資料。請接回 Windows，完整關機後再試。',
  NOTNTFS: '這不是有效的 NTFS 隨身碟。', UNSUPPORTED: '不支援這種特殊檔案。', EINVAL: '檔名或內容不被接受。',
  CHANGED: '複製途中檔案被修改。', EISDIR: '同名的項目是資料夾。', EEXIST: '已經有同名的項目。',
  BAD_NAME: '名稱不能空白、不能以「.」開頭或結尾，也不能包含 \\ / : * ? " < > |',
  PRIVACY: '請先在系統設定開啟「完全取用磁碟」，再重新打開程式。', BAD_PASSWORD: '密碼不正確。',
  NOT_ADMIN: '這個帳號不是管理者，請改用管理者帳號登入。',
  UNMOUNT_BUSY: '隨身碟正被其他程式使用。請關閉開啟中的檔案或視窗後再試。',
  EJECT_FAILED: '無法退出隨身碟，可能還有程式正在使用。', INTO_ITSELF: '不能把資料夾複製到它自己裡面。',
  SAME_FOLDER: '來源和目的地是同一個資料夾。', ETIMEDOUT: '等待逾時，請再試一次。', BUSY: '目前正在忙碌，請稍候。',
};
const why = (c) => ERR[c] || `發生錯誤（${c}）。`;
const REASON = { SPECIAL: '捷徑或特殊檔案，已略過', EXISTS: '已有同名項目，已略過' };

async function call(name, ...args) {
  const r = await window.api[name](...args);
  if (r.error) throw Object.assign(new Error(r.error), { code: r.error });
  return r.ok;
}

function size(n) {
  const u = ['B', 'KB', 'MB', 'GB', 'TB'];
  let i = 0;
  while (n >= 1000 && i < 4) { n /= 1000; i++; }
  return `${n.toFixed(i && n < 100 ? 1 : 0)} ${u[i]}`;
}

function say(text, lines = []) {
  $('#message').textContent = text;
  $('#details').hidden = !lines.length;
  $('#details').open = false;
  $('#details ul').replaceChildren(...lines.slice(0, 500).map((l) => {
    const li = document.createElement('li');
    li.textContent = l;
    return li;
  }));
}

let busy = false;
let copying = false; // progress events may arrive after the copy call has returned
let drive = null;

class Pane {
  constructor(side) {
    this.side = side;
    this.el = $(`#${side}`);
    this.ul = $('.files', this.el);
    this.items = [];
    this.sel = new Set();
    this.cur = 0;
    this.root = null;
    this.path = null;
    this.seq = 0;
    $('.up', this.el).onclick = () => this.up();
    this.ul.onclick = (e) => {
      const i = this.at(e);
      if (i !== null) this.pick(i, e.shiftKey, e.metaKey || e.ctrlKey);
      else { this.sel.clear(); this.mark(); }
    };
    this.ul.ondblclick = (e) => { const i = this.at(e); if (i !== null) this.enter(i); };
    this.ul.onkeydown = (e) => {
      const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
      if (step && this.items.length) {
        const n = this.sel.size ? Math.min(this.items.length - 1, Math.max(0, this.cur + step)) : 0;
        this.pick(n, e.shiftKey, false);
        this.ul.children[n].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter' && this.sel.size === 1) this.enter([...this.sel][0]);
      else if (e.key === 'Backspace') this.up();
      else if (e.key === 'a' && (e.metaKey || e.ctrlKey)) {
        this.items.forEach((x, i) => x.type !== 'o' && this.sel.add(i));
        this.mark();
      } else return;
      e.preventDefault();
    };
  }

  at(e) {
    const li = e.target.closest('li[role=option]');
    return li ? [...this.ul.children].indexOf(li) : null;
  }

  pick(i, range, toggle) {
    if (range && this.sel.size) {
      const from = this.anchor ?? this.cur;
      this.sel.clear();
      for (let k = Math.min(from, i); k <= Math.max(from, i); k++) this.sel.add(k);
    } else {
      if (!toggle) this.sel.clear();
      if (toggle && this.sel.has(i)) this.sel.delete(i);
      else this.sel.add(i);
      this.anchor = i;
    }
    this.cur = i;
    for (const k of this.sel) if (this.items[k].type === 'o') this.sel.delete(k);
    this.mark();
  }

  mark() {
    [...this.ul.children].forEach((li, i) => {
      if (li.role === 'option') li.setAttribute('aria-selected', this.sel.has(i));
    });
    this.foot();
    buttons();
  }

  foot() {
    const files = [...this.sel].map((i) => this.items[i]);
    let t = files.length ? `已選取 ${files.length} 個項目` : this.path ? `${this.items.length} 個項目` : '';
    if (this.side === 'drive' && drive?.space) {
      t += `　可用 ${size(drive.space.free)}／共 ${size(drive.space.total)}`;
    }
    $('footer', this.el).textContent = t;
  }

  async enter(i) { if (this.items[i].type === 'd') await this.go(this.items[i].path); }

  async up() {
    if (!this.path || this.path === this.root) return;
    const p = await call('parent', this.path);
    if (p !== this.path) await this.go(p);
  }

  async go(p) {
    const seq = ++this.seq;
    try {
      const items = await call('list', this.side, p);
      if (seq !== this.seq) return; // a newer navigation won
      this.items = items;
      this.path = p;
      this.sel.clear();
      this.cur = 0;
      this.ul.scrollTop = 0;
      this.draw();
    } catch (e) {
      if (seq === this.seq) say(`無法開啟資料夾：${why(e.code)}`);
    }
  }

  clear(text) {
    this.seq++;
    this.items = [];
    this.sel.clear();
    this.path = null;
    this.draw(text);
  }

  draw(empty = '這個資料夾是空的') {
    let shown = this.path || '';
    if (this.side === 'drive' && drive && this.path) {
      const rest = this.path.slice(this.root.length).replace(/^[/\\]/, '');
      shown = drive.name + (rest ? ` / ${rest.split(/[/\\]/).join(' / ')}` : '');
    }
    const span = $('.path span', this.el);
    span.textContent = shown;
    span.title = shown;
    this.ul.replaceChildren(...this.items.map((x) => {
      const li = document.createElement('li');
      li.role = 'option';
      li.draggable = true;
      if (x.type === 'o') li.className = 'other';
      for (const [c, t] of [['icon', { d: '📁', f: '📄', o: '🔗' }[x.type]], ['name', x.name],
        ['size', x.type === 'f' ? size(x.size) : '']]) {
        const s = document.createElement('span');
        s.className = c;
        s.textContent = t;
        li.append(s);
      }
      li.title = x.name;
      return li;
    }));
    if (!this.items.length) {
      const li = document.createElement('li');
      li.className = 'empty';
      li.textContent = empty;
      this.ul.append(li);
    }
    this.mark();
  }
}

const L = new Pane('local');
const D = new Pane('drive');

function buttons() {
  $('#toDrive').disabled = busy || !L.sel.size || !drive?.writable || !D.path;
  $('#toLocal').disabled = busy || !D.sel.size || !L.path;
  $('#eject').disabled = busy || !drive;
  $('#newFolder').disabled = busy || !drive?.writable || !D.path;
  $('#drives').disabled = busy;
  $('#unlock').disabled = busy;
  $('#unlockBar').hidden = !drive?.canUnlock;
}

async function show(v, keep) {
  drive = v;
  D.root = v?.root ?? null;
  if (!v) D.clear('請插入隨身碟');
  else if (!v.browsable) D.clear('請按「啟用寫入」開啟這個隨身碟');
  else await D.go(keep || v.root);
  buttons();
}

let polling = false;
let known = '';
async function poll() {
  if (busy || polling) return;
  polling = true;
  try {
    const list = await call('drives');
    const key = JSON.stringify(list.map((d) => [d.id, d.name, d.mount]));
    if (busy || key === known) return;
    known = key;
    $('#drives').replaceChildren(...(list.length ? list : [{ id: '', name: '沒有隨身碟' }]).map((d) => {
      const o = document.createElement('option');
      o.value = d.id;
      o.textContent = d.fs ? `${d.name}（${d.fs}）` : d.name;
      return o;
    }));
    const same = drive && list.find((d) => d.id === drive.id);
    if (same) $('#drives').value = drive.id;
    else await choose(list[0]?.id);
  } catch (e) {
    say(`無法偵測隨身碟：${why(e.code)}`);
  } finally {
    polling = false;
  }
}

async function choose(id) {
  if (!id) return show(null);
  try {
    await show(await call('openDrive', id));
  } catch (e) {
    await show(null);
    say(why(e.code));
  }
}

async function exclusive(fn) {
  if (busy) return;
  busy = true;
  buttons();
  try {
    await fn();
  } finally {
    busy = false;
    buttons();
  }
}

$('#drives').onchange = (e) => exclusive(() => choose(e.target.value));

const unlock = () => exclusive(async () => {
  say('正在啟用寫入，請在跳出的視窗輸入這台 Mac 的密碼…');
  try {
    await show(await call('unlock'));
    say('已啟用寫入。完成後請按「退出」，再拔除隨身碟。');
  } catch (e) {
    say(e.code === 'AUTH_CANCELLED' ? '已取消，隨身碟維持唯讀。' : `無法啟用寫入：${why(e.code)}`);
  }
});
$('#unlock').onclick = unlock;

$('#eject').onclick = () => exclusive(async () => {
  say('正在退出隨身碟…');
  try {
    await call('eject');
    say('可以安全拔除隨身碟了。');
  } catch (e) {
    say(why(e.code));
  }
  known = '';
  await show(null);
});

function copy(to, paths, dest) {
  return exclusive(async () => {
    const dst = to === 'drive' ? D : L;
    const bar = $('#progress progress');
    say('正在準備…');
    bar.removeAttribute('value');
    $('#progress').hidden = false;
    $('#cancel').disabled = false;
    let r;
    copying = true;
    try {
      r = await call('copy', { to, paths, dest: dest || dst.path });
    } catch (e) {
      r = { fatal: e.code, failed: [], skipped: [], renamed: [], copied: 0 };
    }
    copying = false;
    $('#progress').hidden = true;
    const lines = [
      ...r.failed.map((f) => `失敗：${f.path} — ${why(f.code)}`),
      ...r.skipped.map((f) => `${REASON[f.reason]}：${f.path}`),
      ...r.renamed.map((f) => `檔名含有目的地不允許的字元，已改名為「${f.to}」：${f.path}`),
    ];
    let t = `已複製 ${r.copied} 個檔案。`;
    if (r.fatal) t = `複製中斷：${why(r.fatal)}已完成 ${r.copied} 個檔案。`;
    else if (r.cancelled) t = `已停止，完成 ${r.copied} 個檔案。`;
    if (r.failed.length) t += `有 ${r.failed.length} 個項目失敗。`;
    if (to === 'drive' && !r.fatal) t += '拔除前請先按「退出」。';
    drive = await call('view').catch(() => drive);
    await dst.go(dst.path);
    say(t, lines);
  });
}
$('#toDrive').onclick = () => copy('drive', [...L.sel].map((i) => L.items[i].path));
$('#toLocal').onclick = () => copy('local', [...D.sel].map((i) => D.items[i].path));
$('#cancel').onclick = () => { $('#cancel').disabled = true; call('cancel'); };

window.api.onProgress((p) => {
  if (!copying) return;
  const bar = $('#progress progress');
  if (p.phase === 'scan') $('#message').textContent = '正在計算檔案數量…';
  else if (p.phase === 'flush') {
    bar.removeAttribute('value');
    $('#message').textContent = '正在完成寫入，請勿拔除…';
  } else {
    bar.value = p.totalBytes ? p.bytes / p.totalBytes : 1;
    $('#message').textContent = `正在複製 ${p.name}（${Math.min(p.files + 1, p.totalFiles)}／${p.totalFiles}，${size(p.bytes)}／${size(p.totalBytes)}）`;
  }
});

const dlg = $('#conflict');
window.api.onConflict(({ name, canOverwrite }) => {
  $('p', dlg).textContent = `目的地已經有「${name}」。`;
  $('[data-a=overwrite]', dlg).hidden = !canOverwrite;
  $('input', dlg).checked = false;
  dlg.showModal();
});
dlg.oncancel = (e) => e.preventDefault();
dlg.onclick = (e) => {
  const action = e.target.dataset?.a;
  if (!action) return undefined;
  dlg.close();
  if (action === 'cancel') return call('cancel');
  return call('answer', { action, all: $('input', dlg).checked });
};

// Drag and drop: from Finder / Explorer onto the drive, or between the two panes.
let dragging = null; // the pane a drag started in; null when it comes from outside
let lit = [];

function unlight() {
  for (const el of lit) el.classList.remove('drop', 'into');
  lit = [];
}

// -> { pane, dest, row } or null when nothing can be dropped here
function dropTarget(e) {
  const pane = [L, D].find((p) => p.el.contains(e.target));
  if (busy || !pane || !pane.path || pane === dragging) return null;
  if (!dragging && (pane !== D || !e.dataTransfer.types.includes('Files'))) return null;
  if (pane === D && !drive?.writable) return null;
  const i = pane.at(e);
  const folder = i !== null && pane.items[i].type === 'd';
  return { pane, dest: folder ? pane.items[i].path : pane.path, row: folder ? pane.ul.children[i] : null };
}

for (const p of [L, D]) {
  p.ul.addEventListener('dragstart', (e) => {
    const i = p.at(e);
    if (i === null || busy || p.items[i].type === 'o') { e.preventDefault(); return; }
    if (!p.sel.has(i)) p.pick(i, false, false);
    dragging = p;
    e.dataTransfer.effectAllowed = 'copy';
    e.dataTransfer.setData('text/plain', p.items[i].name);
  });
}
document.ondragend = () => { dragging = null; unlight(); };
document.ondragover = (e) => {
  e.preventDefault();
  const t = dropTarget(e);
  // A locked drive still accepts the drop, to explain what to do first.
  const locked = !busy && drive?.canUnlock && dragging !== D && D.el.contains(e.target);
  e.dataTransfer.dropEffect = t || locked ? 'copy' : 'none';
  unlight();
  if (t) {
    lit = [t.row || t.pane.el];
    lit[0].classList.add(t.row ? 'into' : 'drop');
  }
};
document.ondragleave = (e) => { if (!e.relatedTarget) unlight(); };
document.ondrop = (e) => {
  e.preventDefault();
  unlight();
  const from = dragging;
  const t = dropTarget(e);
  dragging = null;
  if (!t) {
    if (!busy && drive?.canUnlock && from !== D && D.el.contains(e.target)) {
      say('隨身碟目前是唯讀的。請先按右上方的「啟用寫入」，再拖一次。');
    }
    return;
  }
  const paths = from ? [...from.sel].map((i) => from.items[i].path)
    : [...e.dataTransfer.files].map((f) => window.api.pathOf(f)).filter(Boolean);
  if (paths.length) copy(t.pane.side, paths, t.dest);
};

const fdlg = $('#folder');
$('#newFolder').onclick = () => {
  $('input', fdlg).value = '新增資料夾';
  $('.error', fdlg).textContent = '';
  fdlg.showModal();
  $('input', fdlg).select();
};
$('[type=button]', fdlg).onclick = () => fdlg.close();
$('form', fdlg).onsubmit = (e) => {
  e.preventDefault();
  exclusive(async () => {
    try {
      const name = await call('mkdir', 'drive', D.path, $('input', fdlg).value);
      fdlg.close();
      await D.go(D.path);
      const i = D.items.findIndex((x) => x.name === name);
      if (i >= 0) {
        D.pick(i, false, false);
        D.ul.children[i].scrollIntoView({ block: 'nearest' });
      }
      say(`已新增資料夾「${name}」。`);
    } catch (x) {
      $('.error', fdlg).textContent = why(x.code);
    }
  });
};

(async () => {
  const names = { desktop: '桌面', documents: '文件', downloads: '下載', home: '個人' };
  const places = await call('places');
  for (const p of places) {
    const b = document.createElement('button');
    b.textContent = names[p.key];
    b.onclick = () => L.go(p.path);
    $('#places').append(b);
  }
  const b = document.createElement('button');
  b.textContent = '其他…';
  b.onclick = async () => { const p = await call('chooseFolder'); if (p) L.go(p); };
  $('#places').append(b);
  await show(null);
  L.go(places.find((p) => p.key === 'home').path);
  await poll();
  setInterval(poll, 5000);
})();
