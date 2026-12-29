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
  NOT_REMOVED: '已複製完成，但無法刪除來源，兩邊都有這個項目。',
  TRASH_FAILED: '無法移到垃圾桶。',
  BAD_LABEL: '名稱不能空白，也不能包含 \\ / : * ? " < > | . , ; + = [ ]。NTFS 最多 32 個字，exFAT 最多 11 個字。',
  NOT_CONFIRMED: '輸入的名稱不符合。', DRIVE_CHANGED: '隨身碟已經變更或被拔除，沒有進行格式化。',
  CANNOT_FORMAT: '為了安全，這個磁碟不能在這裡格式化，請改用系統的磁碟工具。沒有刪除任何資料。',
  MULTI_PARTITION: '這個磁碟有多個分割區，為避免誤刪其他分割區，請改用「磁碟工具程式」。沒有刪除任何資料。',
  FORMAT_FAILED: '格式化失敗，請確認沒有程式正在使用隨身碟，再試一次。',
  FORMAT_HALF: '隨身碟已經清空，但沒有完成格式化。請重新插入後再格式化一次。',
  OPEN_FAILED: '找不到可以開啟這種檔案的程式。', NOT_A_FILE: '這不是一般檔案。',
  BACKUP_KEPT: '取代時發生錯誤，舊檔仍在同一個資料夾，檔名可能加上了「(舊檔備份)」。',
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
let clip = null; // { side, paths, cut, drive } picked up with copy or cut

const day = new Intl.DateTimeFormat('zh-TW', { year: 'numeric', month: '2-digit', day: '2-digit' });
const full = new Intl.DateTimeFormat('zh-TW', { dateStyle: 'medium', timeStyle: 'short' });
const collator = new Intl.Collator('zh-Hant', { numeric: true });
const extOf = (x) => (x.type === 'd' ? '' : /[^.]\.([^.]+)$/.exec(x.name)?.[1].toLowerCase() ?? '');
const kindOf = (x) => (x.type === 'd' ? '檔案夾' : x.type === 'o' ? '捷徑' : extOf(x).toUpperCase() || '檔案');

// Folders always come first; equal items are ordered by name.
function sorted(items, by, down) {
  const cmp = {
    name: () => 0,
    mtime: (a, b) => a.mtime - b.mtime,
    size: (a, b) => (a.type === 'f' ? a.size - b.size : 0),
    kind: (a, b) => collator.compare(extOf(a), extOf(b)),
  }[by];
  const sign = down ? -1 : 1;
  return [...items].sort((a, b) => (b.type === 'd') - (a.type === 'd')
    || sign * cmp(a, b) || (by === 'name' ? sign : 1) * collator.compare(a.name, b.name));
}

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
    this.setup();
    $('.up', this.el).onclick = () => this.up();
    this.ul.onclick = (e) => {
      const i = this.at(e);
      if (i !== null) this.pick(i, e.shiftKey, e.metaKey || e.ctrlKey);
      else { this.sel.clear(); this.mark(); }
    };
    this.ul.ondblclick = (e) => { const i = this.at(e); if (i !== null) this.enter(i); };
    this.ul.onkeydown = (e) => {
      const cols = this.look.view === 'details' ? 1 : getComputedStyle(this.ul).gridTemplateColumns.split(' ').length;
      const step = { ArrowDown: cols, ArrowUp: -cols, ...(cols > 1 && { ArrowRight: 1, ArrowLeft: -1 }) }[e.key];
      if (step && this.items.length) {
        const n = this.sel.size ? Math.min(this.items.length - 1, Math.max(0, this.cur + step)) : 0;
        this.pick(n, e.shiftKey, false);
        this.ul.children[n].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter' && this.sel.size === 1) this.enter([...this.sel][0]);
      else if (e.key === ' ' && !e.metaKey && !e.ctrlKey) {
        if (!e.repeat && this.sel.size === 1) previewFile(this, this.items[[...this.sel][0]]);
      } else if (e.key === 'Backspace' && !e.metaKey && !e.ctrlKey) this.up();
      else if (e.key === 'a' && (e.metaKey || e.ctrlKey)) {
        this.items.forEach((x, i) => x.type !== 'o' && this.sel.add(i));
        this.mark();
      } else if (this.command(e)) { /* handled */ } else return;
      e.preventDefault();
    };
  }

  // How the files are shown; remembered for each side.
  setup() {
    const key = `look-${this.side}`;
    this.look = { view: 'details', by: 'name', down: false };
    try { Object.assign(this.look, JSON.parse(localStorage.getItem(key))); } catch { /* use the defaults */ }
    const [view, by, order] = ['.view', '.sort', '.order'].map((c) => $(c, this.el));
    const apply = () => {
      view.value = this.look.view;
      by.value = this.look.by;
      order.textContent = this.look.down ? '▼' : '▲';
      order.title = this.look.down ? '由大到小（按一下改為由小到大）' : '由小到大（按一下改為由大到小）';
      order.setAttribute('aria-label', order.title);
      this.ul.classList.remove('details', 'small', 'large');
      this.ul.classList.add(this.look.view);
    };
    const change = (o) => {
      Object.assign(this.look, o);
      localStorage.setItem(key, JSON.stringify(this.look));
      apply();
      if (!this.items.length) return;
      const keep = new Set([...this.sel].map((i) => this.items[i].path));
      this.items = sorted(this.items, this.look.by, this.look.down);
      this.sel = new Set(this.items.flatMap((x, i) => (keep.has(x.path) ? [i] : [])));
      this.cur = this.anchor = this.sel.size ? [...this.sel][0] : 0;
      this.draw();
      this.ul.children[this.cur]?.scrollIntoView({ block: 'nearest' });
    };
    view.onchange = () => change({ view: view.value });
    by.onchange = () => change({ by: by.value, down: by.value === 'mtime' || by.value === 'size' }); // newest or largest first
    order.onclick = () => change({ down: !this.look.down });
    apply();

    this.wanted = new Map(); // li -> item, thumbnails of what is on screen
    this.loading = 0;
    this.seen = new IntersectionObserver((list) => {
      for (const { target, isIntersecting } of list) {
        if (isIntersecting) this.wanted.set(target, target.item);
        else this.wanted.delete(target);
      }
      this.thumbs();
    }, { root: this.ul, rootMargin: '150px' });
  }

  async thumbs() {
    if (this.resting) return;
    while (this.loading < (this.side === 'local' ? 4 : 2) && this.wanted.size) {
      const [li, x] = this.wanted.entries().next().value;
      this.wanted.delete(li);
      this.loading++;
      call('thumb', this.side, x, this.look.view === 'large').then((url) => {
        this.seen.unobserve(li);
        if (!url || !li.isConnected) return;
        const img = new Image();
        img.alt = '';
        img.draggable = false;
        img.src = url;
        $('.icon', li).replaceChildren(img);
      }, (e) => {
        if (e.code !== 'BUSY' || !li.isConnected || this.resting) return;
        // the drive is needed for something else: try again later
        this.resting = setTimeout(() => {
          this.resting = null;
          for (const el of this.ul.children) if (el.item && !$('img', el)) { this.seen.unobserve(el); this.seen.observe(el); }
        }, 2000);
      }).finally(() => { this.loading--; this.thumbs(); });
    }
  }

  command(e) {
    const mod = window.api.platform === 'darwin' ? e.metaKey : e.ctrlKey;
    const k = e.key.toLowerCase();
    if (e.key === 'Delete' || (mod && e.key === 'Backspace')) removeSelected(this);
    else if (mod && k === 'c') pickUp(this, false);
    else if (mod && k === 'x') pickUp(this, true);
    else if (mod && k === 'v') paste(this, this.path);
    else return false;
    return true;
  }

  get writable() { return this.side === 'local' || !!drive?.writable; }

  // Search results can hold a folder and things inside it: the folder covers both.
  chosen() {
    const all = [...this.sel].map((i) => this.items[i].path);
    return all.filter((p) => !all.some((q) => q !== p && (p.startsWith(`${q}/`) || p.startsWith(`${q}\\`))));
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
    $('footer span', this.el).textContent = t;
  }

  async enter(i) {
    const x = this.items[i];
    if (x.type === 'd') await this.go(x.path);
    else if (x.type === 'f') await openFile(this, x);
  }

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
      if (this === D) closeSearch();
      this.items = sorted(items, this.look.by, this.look.down);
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
    if (this === D) closeSearch();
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
    this.seen.disconnect();
    this.wanted.clear();
    this.ul.replaceChildren(...this.items.map((x) => this.row(x)));
    if (!this.items.length) this.note(empty);
    this.mark();
  }

  row(x) {
    const li = document.createElement('li');
    li.role = 'option';
    li.draggable = true;
    if (x.type === 'o') li.className = 'other';
    if (clip?.cut && clip.side === this.side && clip.paths.includes(x.path)) li.className = 'cut';
    for (const [c, t] of [['icon', { d: '📁', f: '📄', o: '🔗' }[x.type]], ['name', x.name],
      ['date', x.mtime ? day.format(x.mtime) : ''], ['size', x.type === 'f' ? size(x.size) : ''], ['kind', kindOf(x)]]) {
      const s = document.createElement('span');
      s.className = c;
      s.textContent = t;
      li.append(s);
    }
    const about = x.mtime ? `\n${full.format(x.mtime)}${x.type === 'f' ? `，${size(x.size)}` : ''}` : '';
    li.title = x.name + about;
    if (this.look.view !== 'details' && x.type === 'f') {
      li.item = x;
      this.seen.observe(li);
    }
    if (x.folder !== undefined) { // a search result: say where it is
      const w = document.createElement('small');
      w.textContent = x.folder || '目前的資料夾';
      $('.name', li).append(w);
      if (x.folder) li.title = `${x.folder} / ${li.title}`;
    }
    return li;
  }

  note(text) {
    const li = document.createElement('li');
    li.className = 'empty';
    li.textContent = text;
    this.ul.append(li);
  }
}

const L = new Pane('local');
const D = new Pane('drive');

function buttons() {
  $('#toDrive').disabled = busy || !L.sel.size || !drive?.writable || !D.path;
  $('#toLocal').disabled = busy || !D.sel.size || !L.path;
  $('#eject').disabled = busy || !drive;
  $('#format').disabled = busy || !drive;
  $('#search').disabled = busy || !D.path;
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

// Shows the progress bar while fn runs.
async function track(fn) {
  const bar = $('#progress progress');
  say('正在準備…');
  bar.removeAttribute('value');
  $('#progress').hidden = false;
  $('#cancel').disabled = false;
  copying = true;
  rateOn(true);
  try {
    return await fn();
  } finally {
    copying = false;
    rateOn(false);
    $('#progress').hidden = true;
  }
}

function copy(from, to, paths, dest, move = false) {
  return exclusive(async () => {
    const dst = to === 'drive' ? D : L;
    const src = from === 'drive' ? D : L;
    let r;
    try {
      r = await track(() => call('copy', { from, to, paths, move, dest: dest || dst.path }));
    } catch (e) {
      r = { fatal: e.code, failed: [], skipped: [], renamed: [], copied: 0, moved: 0 };
    }
    const lines = [
      ...r.failed.map((f) => `失敗：${f.path} — ${why(f.code)}`),
      ...r.skipped.map((f) => `${REASON[f.reason]}：${f.path}`),
      ...r.renamed.map((f) => `檔名含有目的地不允許的字元，已改名為「${f.to}」：${f.path}`),
    ];
    let t = move ? `已移動 ${r.moved} 個項目。` : `已複製 ${r.copied} 個檔案。`;
    if (r.need) t = `空間不足：還需要 ${size(r.need)}，目的地只剩 ${size(r.free)}。沒有複製任何檔案。`;
    else if (r.fatal) t = `複製中斷：${why(r.fatal)}已完成 ${r.copied} 個檔案。`;
    else if (r.cancelled) t = `已停止，完成 ${r.copied} 個檔案。`;
    if (r.failed.length) t += `有 ${r.failed.length} 個項目失敗。`;
    if ((to === 'drive' || (move && from === 'drive')) && !r.fatal) t += '拔除前請先按「退出」。';
    drive = await call('view').catch(() => drive);
    await dst.go(dst.path);
    if (src !== dst && move) await src.go(src.path);
    say(t, lines);
  });
}
$('#toDrive').onclick = () => copy('local', 'drive', L.chosen());
$('#toLocal').onclick = () => copy('drive', 'local', D.chosen());
$('#cancel').onclick = () => { $('#cancel').disabled = true; call('cancel'); };

// Speed over the last 20 seconds, and how long the drive has been silent. Cheap USB
// drives pause for many seconds at a time, which must not look like a crash.
let samples = [];
let ticker = null;
function duration(s) {
  if (s < 60) return '不到 1 分鐘';
  const m = Math.round(s / 60);
  return m < 60 ? `約 ${m} 分鐘` : `約 ${Math.floor(m / 60)} 小時 ${m % 60} 分鐘`;
}
function showRate() {
  const now = Date.now();
  const last = samples[samples.length - 1];
  if (!last) return;
  const quiet = Math.floor((now - last.at) / 1000);
  if (quiet >= 5) {
    $('#rate').textContent = `隨身碟忙碌中，已等待 ${quiet} 秒…${quiet >= 120 ? '如果一直沒有變化，隨身碟可能已經斷線。' : ''}`;
    return;
  }
  while (samples.length > 2 && now - samples[1].at > 20000) samples.shift();
  const speed = (last.bytes - samples[0].bytes) / ((now - samples[0].at) / 1000);
  $('#rate').textContent = now - samples[0].at < 2000 || !(speed > 0) ? ''
    : `每秒 ${size(speed)}，剩下${duration((last.total - last.bytes) / speed)}`;
}
function rate(p) {
  const last = samples[samples.length - 1];
  if (!last || p.bytes !== last.bytes || p.files !== last.files) {
    samples.push({ at: Date.now(), bytes: p.bytes, files: p.files, total: p.totalBytes });
  }
}
function rateOn(on) {
  clearInterval(ticker);
  samples = [];
  $('#rate').textContent = '';
  $('#rate').hidden = !on;
  if (on) ticker = setInterval(showRate, 1000);
}

window.api.onProgress((p) => {
  if (!copying) return;
  if (p.phase === 'copy') rate(p);
  else samples = [];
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
window.api.onConflict(({ name, canOverwrite, count = 1, same = 0, short }) => {
  const many = count > 1;
  $('h2', dlg).textContent = many ? `已經有 ${count} 個同名的檔案` : '已經有同名的項目';
  $('p', dlg).textContent = many
    ? `例如「${name}」。${same ? `其中 ${same} 個的大小和日期都相同，應該是之前複製過的。` : ''}選「略過」就只複製還沒有的檔案。`
    : `目的地已經有「${name}」。`;
  $('.error', dlg).textContent = short
    ? `這個選擇的空間不足：需要 ${size(short.need)}，只剩 ${size(short.free)}。請改選其他方式。` : '';
  $('[data-a=overwrite]', dlg).hidden = !canOverwrite;
  $('input', dlg).checked = many;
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
  const paths = from ? from.chosen()
    : [...e.dataTransfer.files].map((f) => window.api.pathOf(f)).filter(Boolean);
  if (paths.length) copy(from ? from.side : 'local', t.pane.side, paths, t.dest);
};

/* ---------- open and preview ---------- */

const failed = (what, x, e) => say(e.code === 'CANCELLED' ? '已停止。' : `無法${what}「${x.name}」：${why(e.code)}`);

const openFile = (pane, x) => exclusive(async () => {
  try {
    const { copy: temp } = await track(() => call('openFile', pane.side, x.path));
    say(temp ? `已開啟「${x.name}」的唯讀副本。要修改的話，請先把檔案複製到電腦。` : `已開啟「${x.name}」。`);
  } catch (e) {
    failed('開啟', x, e);
  }
});

const pdlg = $('#preview');
let previewed = null; // { pane, x }

// On a Mac this opens Quick Look and returns null; elsewhere it is shown here.
const previewFile = (pane, x) => exclusive(async () => {
  if (x.type !== 'f') { say('資料夾沒有預覽，請按兩下打開。'); return; }
  let r;
  try {
    r = await track(() => call('previewFile', pane.side, x.path));
    say('');
  } catch (e) {
    failed('預覽', x, e);
    return;
  }
  if (!r) return;
  previewed = { pane, x };
  $('h2', pdlg).textContent = x.name;
  const body = $('.body', pdlg);
  const none = () => {
    const p = document.createElement('p');
    p.textContent = '這種檔案無法預覽，請用預設程式開啟。';
    body.replaceChildren(p);
  };
  if (r.kind === 'text') {
    const pre = document.createElement('pre');
    pre.textContent = r.text + (r.more ? '\n\n…（只顯示開頭的部分）' : '');
    body.replaceChildren(pre);
  } else if (r.kind === 'none') none();
  else {
    const m = document.createElement(r.kind === 'image' ? 'img' : r.kind);
    m.onerror = none;
    if (r.kind === 'image') {
      m.alt = x.name;
      m.onload = () => m.classList.toggle('small', m.naturalWidth < body.clientWidth && m.naturalHeight < body.clientHeight);
    } else {
      m.controls = true;
      m.autoplay = true;
    }
    m.src = r.url;
    body.replaceChildren(m);
  }
  if (!pdlg.open) pdlg.showModal();
  body.focus();
});
pdlg.onclose = () => {
  $('.body', pdlg).replaceChildren();
  call('endPreview');
  previewed?.pane.ul.focus();
};
$('[data-a=close]', pdlg).onclick = () => pdlg.close();
$('[data-a=open]', pdlg).onclick = () => {
  const { pane, x } = previewed;
  pdlg.close();
  openFile(pane, x);
};
pdlg.addEventListener('keydown', (e) => {
  if (e.key !== ' ' || e.target.closest('button')) return;
  e.preventDefault();
  if (!e.repeat) pdlg.close();
}, true);

/* ---------- context menu, copy, cut, paste, delete ---------- */

function pickUp(pane, cut) {
  if (busy || !pane.sel.size) return;
  if (cut && !pane.writable) { say('隨身碟目前是唯讀的，請先按「啟用寫入」。'); return; }
  clip = { side: pane.side, paths: pane.chosen(), cut, drive: drive?.id };
  [L, D].forEach((p) => [...p.ul.children].forEach((li, i) => li.classList.toggle('cut',
    cut && p === pane && !!p.items[i] && clip.paths.includes(p.items[i].path))));
  say(`已${cut ? '剪下' : '複製'} ${clip.paths.length} 個項目，請到目的地按右鍵選「貼上」。`);
}

const canPaste = (pane) => !busy && !!clip && !!pane.path && pane.writable
  && (clip.side === 'local' || clip.drive === drive?.id);

async function paste(pane, dest) {
  if (!canPaste(pane)) {
    if (clip && !busy && pane === D && drive?.canUnlock) say('隨身碟目前是唯讀的，請先按「啟用寫入」。');
    return;
  }
  const c = clip;
  if (c.cut) clip = null; // the sources will be gone
  await copy(c.side, pane.side, c.paths, dest, c.cut);
}

const removeSelected = (pane) => exclusive(async () => {
  const paths = pane.chosen();
  if (!paths.length) return;
  if (!pane.writable) { say('隨身碟目前是唯讀的，請先按「啟用寫入」。'); return; }
  say('正在刪除…');
  try {
    const r = await call('remove', pane.side, paths);
    if (!r) { say('已取消，沒有刪除任何項目。'); return; }
    drive = await call('view').catch(() => drive);
    await pane.go(pane.path);
    say(`${pane.side === 'local' ? '已移到垃圾桶' : '已刪除'}：${r.removed} 個項目。${r.failed.length ? `有 ${r.failed.length} 個項目失敗。` : ''}`,
      r.failed.map((f) => `失敗：${f.path} — ${why(f.code)}`));
  } catch (e) {
    say(`無法刪除：${why(e.code)}`);
    await pane.go(pane.path);
  }
});

/* ---------- search ---------- */

const field = $('#searchBar input');
let searchId = 0;
let searchTimer;
let showing = false; // the pane lists results instead of a folder

function closeSearch() {
  clearTimeout(searchTimer);
  searchId++;
  showing = false;
  if ($('#searchBar').hidden) return;
  $('#searchBar').hidden = true;
  $('#search').setAttribute('aria-expanded', false);
  call('stopSearch');
}

function openSearch() {
  if ($('#search').disabled) return;
  $('#searchBar').hidden = false;
  $('#search').setAttribute('aria-expanded', true);
  field.value = '';
  field.focus();
}

// Leaves the results and shows the folder again.
function leaveSearch() {
  const back = showing;
  closeSearch();
  if (back) D.go(D.path);
  D.ul.focus();
}

async function runSearch() {
  clearTimeout(searchTimer);
  if (busy || !D.path) return;
  const q = field.value.trim();
  const id = ++searchId;
  if (!q) {
    call('stopSearch');
    if (!showing) return;
    showing = false;
    const items = await call('list', 'drive', D.path).catch(() => []);
    if (id !== searchId) return;
    D.items = sorted(items, D.look.by, D.look.down);
    D.sel.clear();
    D.draw();
    return;
  }
  showing = true;
  D.seq++;
  D.items = [];
  D.sel.clear();
  D.draw('搜尋中…');
  say(`正在搜尋「${q}」…`);
  try {
    const r = await call('find', 'drive', D.path, q, id);
    if (id !== searchId || !r) return;
    if (!D.items.length) D.draw(`找不到名稱包含「${q}」的項目`);
    say(r.truncated ? `找到很多結果，只列出前 ${r.found} 個。請輸入更完整的名稱。` : `找到 ${r.found} 個項目。`);
  } catch (e) {
    if (id === searchId) say(`無法搜尋：${why(e.code)}`);
  }
}

window.api.onFound(({ id, items }) => {
  if (id !== searchId) return;
  if (!D.items.length) D.ul.replaceChildren();
  D.items.push(...items);
  D.ul.append(...items.map((x) => D.row(x)));
  D.mark();
});
$('#search').onclick = () => ($('#searchBar').hidden ? openSearch() : leaveSearch());
$('#searchClose').onclick = leaveSearch;
field.oninput = () => { clearTimeout(searchTimer); searchTimer = setTimeout(runSearch, 350); };
field.onkeydown = (e) => {
  if (e.isComposing) return; // still choosing Chinese characters
  if (e.key === 'Enter') runSearch();
  else if (e.key === 'Escape') { e.preventDefault(); leaveSearch(); }
};
document.addEventListener('keydown', (e) => {
  const mod = window.api.platform === 'darwin' ? e.metaKey : e.ctrlKey;
  if (mod && e.key.toLowerCase() === 'f' && !$('dialog[open]')) { e.preventDefault(); openSearch(); }
});

/* ---------- format ---------- */

const fmt = $('#formatDlg');
const fmtFs = () => $('[name=fs]:checked', fmt).value;
$('#format').onclick = () => {
  if (busy || !drive) return;
  const used = drive.space ? `，已使用 ${size(drive.space.total - drive.space.free)}` : '';
  $('.danger', fmt).textContent = `「${drive.name}」（${size(drive.size || drive.space?.total || 0)}${used}）裡的所有檔案都會永久刪除，無法復原。`;
  $('#fmtAsk').textContent = `輸入目前的名稱「${drive.name}」來確認`;
  $('#fmtLabel').value = '隨身碟';
  $('#fmtConfirm').value = '';
  $('.error', fmt).textContent = '';
  $('.destroy', fmt).disabled = true;
  fmt.showModal();
  $('#fmtLabel').select();
};
$('#fmtConfirm').oninput = () => {
  $('.destroy', fmt).disabled = $('#fmtConfirm').value.trim() !== drive?.name.trim();
};
$('[type=button]', fmt).onclick = () => fmt.close();
$('form', fmt).onsubmit = (e) => {
  e.preventDefault();
  if ($('.destroy', fmt).disabled || !drive) return;
  const o = { fs: fmtFs(), label: $('#fmtLabel').value.trim(), confirm: drive.name };
  exclusive(async () => {
    closeSearch();
    clip = null;
    say('正在格式化，請勿拔除隨身碟…');
    try {
      const v = await call('format', o);
      fmt.close();
      known = '';
      await show(v);
      say(`已格式化為 ${o.fs}，名稱是「${v.name}」。`);
    } catch (x) {
      if (x.code === 'BAD_LABEL') { $('.error', fmt).textContent = why(x.code); say(''); return; }
      fmt.close();
      known = '';
      await show(await call('view').catch(() => null));
      say(x.code === 'AUTH_CANCELLED' ? '已取消，沒有格式化。' : why(x.code));
    }
  });
};

const menu = $('#menu');
let menuPane = null;
function closeMenu(refocus) {
  if (menu.hidden) return;
  menu.hidden = true;
  if (refocus) menuPane.ul.focus();
}

function openMenu(pane, i, x, y) {
  if (busy || !pane.path) return;
  if (i !== null && !pane.sel.has(i)) pane.pick(i, false, false);
  if (i === null) { pane.sel.clear(); pane.mark(); }
  menuPane = pane;
  const mac = window.api.platform === 'darwin';
  const key = (k) => (mac ? `⌘${k}` : `Ctrl+${k}`);
  const some = pane.sel.size > 0;
  const folder = i !== null && pane.sel.size === 1 && pane.items[i].type === 'd' ? pane.items[i] : null;
  const one = i !== null && pane.sel.size === 1 ? pane.items[i] : null;
  const list = [
    ['打開', '', !!one, () => pane.enter(i)],
    ['預覽', '空白鍵', one?.type === 'f', () => previewFile(pane, one)],
    null,
    ['複製', key('C'), some, () => pickUp(pane, false)],
    ['剪下', key('X'), some && pane.writable, () => pickUp(pane, true)],
    [folder ? '貼到這個資料夾裡' : '貼上', folder ? '' : key('V'), canPaste(pane),
      () => paste(pane, folder ? folder.path : pane.path)],
    null,
    ['新增資料夾', '', pane.writable, () => askFolder(pane)],
    null,
    [pane.side === 'local' ? '移到垃圾桶' : '刪除', mac ? '⌘⌫' : 'Del', some && pane.writable,
      () => removeSelected(pane)],
  ];
  menu.replaceChildren(...list.map((m) => {
    if (!m) return document.createElement('hr');
    const b = document.createElement('button');
    b.role = 'menuitem';
    b.disabled = !m[2];
    const k = document.createElement('kbd');
    k.textContent = m[1];
    b.append(m[0], k);
    b.onclick = () => { closeMenu(true); m[3](); };
    return b;
  }));
  menu.hidden = false;
  menu.style.left = `${Math.min(x, innerWidth - menu.offsetWidth - 6)}px`;
  menu.style.top = `${Math.min(y, innerHeight - menu.offsetHeight - 6)}px`;
  $('button:enabled', menu)?.focus();
}

for (const p of [L, D]) {
  p.ul.oncontextmenu = (e) => {
    e.preventDefault();
    let i = p.at(e);
    if (i !== null && p.items[i].type === 'o') i = null;
    openMenu(p, i, e.clientX, e.clientY);
  };
}
menu.onkeydown = (e) => {
  const all = [...menu.querySelectorAll('button:enabled')];
  const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
  if (step) all[(all.indexOf(document.activeElement) + step + all.length) % all.length].focus();
  else if (e.key === 'Escape' || e.key === 'Tab') closeMenu(true);
  else return;
  e.preventDefault();
};
document.addEventListener('mousedown', (e) => { if (!menu.contains(e.target)) closeMenu(false); });
window.addEventListener('blur', () => closeMenu(false));
document.addEventListener('scroll', () => closeMenu(false), true);

const fdlg = $('#folder');
let folderPane = D;
function askFolder(pane) {
  folderPane = pane;
  $('input', fdlg).value = '新增資料夾';
  $('.error', fdlg).textContent = '';
  fdlg.showModal();
  $('input', fdlg).select();
}
$('#newFolder').onclick = () => askFolder(D);
$('[type=button]', fdlg).onclick = () => fdlg.close();
$('form', fdlg).onsubmit = (e) => {
  e.preventDefault();
  const P = folderPane;
  exclusive(async () => {
    try {
      const name = await call('mkdir', P.side, P.path, $('input', fdlg).value);
      fdlg.close();
      await P.go(P.path);
      const i = P.items.findIndex((x) => x.name === name);
      if (i >= 0) {
        P.pick(i, false, false);
        P.ul.children[i].scrollIntoView({ block: 'nearest' });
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
