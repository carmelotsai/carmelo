'use strict';
// Drives the real app window against an NTFS image. Linux, not as root,
// with xdotool, python3-gi and gir1.2-gtk-3.0:
//   PLAYWRIGHT=playwright xvfb-run -a node test/gui.e2e.js [screenshot-dir]
const { _electron } = require(process.env.PLAYWRIGHT || 'playwright');
const assert = require('node:assert/strict');
const { execFileSync, spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

(async () => {
  const shots = process.argv[2];
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'ncgui-'));
  const img = path.join(home, '.disk.img');
  fs.closeSync(fs.openSync(img, 'w'));
  fs.truncateSync(img, 64 << 20);
  execFileSync('mkntfs', ['-F', '-Q', '-q', img]);
  fs.mkdirSync(path.join(home, '旅行照片'));
  fs.writeFileSync(path.join(home, '旅行照片', '合照.jpg'), Buffer.alloc(3 << 20, 5));
  fs.writeFileSync(path.join(home, '報價單.xlsx'), 'v1');
  fs.writeFileSync(path.join(home, '會議記錄.docx'), 'doc');

  const app = await _electron.launch({
    executablePath: require('electron'),
    args: ['--no-sandbox', path.join(__dirname, '..')],
    env: { ...process.env, LC_ALL: 'C.UTF-8', HOME: home, XDG_CONFIG_HOME: path.join(home, '.config'), NTFSCOPY_TEST_IMAGE: img },
  });
  const w = await app.firstWindow();
  w.setDefaultTimeout(10000);
  const errors = [];
  w.on('pageerror', (e) => errors.push(e));
  const shot = async (n) => { if (shots) await w.screenshot({ path: path.join(shots, `${n}.png`) }); };
  const row = (side, name) => w.locator(`#${side} li[role=option]`, { hasText: name });
  const msg = (re) => w.waitForFunction((s) => new RegExp(s).test(document.querySelector('#message').textContent), re);

  await row('local', '報價單').click();
  assert.equal(await w.locator('#toDrive').isDisabled(), true);
  await shot('1-locked');
  await row('local', '報價單').dragTo(w.locator('#drive .files'));
  await msg('請先按右上方的「啟用寫入」');
  assert.equal(await w.locator('#newFolder').isDisabled(), true);
  await w.click('#unlock');
  await msg('已啟用寫入');
  await row('local', '旅行照片').click({ modifiers: ['Control'] });
  await w.click('#toDrive');
  await msg('已複製 2 個檔案');
  await row('drive', '旅行照片').waitFor();
  await w.waitForTimeout(300);
  await msg('已複製 2 個檔案'); // a late progress event must not replace the result
  await shot('2-copied');

  fs.writeFileSync(path.join(home, '報價單.xlsx'), 'version2');
  await row('local', '旅行照片').click({ modifiers: ['Control'] });
  await w.click('#toDrive');
  await w.locator('#conflict[open]').waitFor();
  await shot('3-conflict');
  await w.click('#conflict [data-a=overwrite]');
  await msg('已複製 1 個檔案');

  // and back out, into another folder
  await row('local', '旅行照片').dblclick();
  await row('local', '合照').waitFor();
  await row('drive', '報價單').click();
  await w.click('#toLocal');
  await msg('已複製 1 個檔案');
  assert.equal(fs.readFileSync(path.join(home, '旅行照片', '報價單.xlsx'), 'utf8'), 'version2');

  // new folder: bad and duplicate names are refused, then drag things into it
  await w.click('#newFolder');
  const field = w.locator('#folder input');
  for (const [bad, re] of [['a:b', '不能包含'], ['  ', '不能空白']]) {
    await field.fill(bad);
    await field.press('Enter');
    await w.locator('#folder .error', { hasText: re }).waitFor();
  }
  await shot('4-folder');
  await field.fill('旅行照片'); // taken: gets a number
  await field.press('Enter');
  await msg('已新增資料夾「旅行照片1」');
  await w.click('#newFolder');
  await field.fill('備份 2026');
  await field.press('Enter');
  await msg('已新增資料夾「備份 2026」');
  await row('local', '合照').dragTo(row('drive', '備份 2026'));
  await msg('已複製 1 個檔案');
  await w.waitForFunction(() => document.querySelector('#toLocal').disabled); // idle again
  // a file dropped from the desktop
  // (a real X11 drag from another program: synthetic events carry no files)
  const srcWin = spawn(process.env.GI_PYTHON || '/usr/bin/python3', [path.join(__dirname, 'dnd-source.py'), path.join(home, '會議記錄.docx')],
    { stdio: 'inherit' });
  await w.waitForTimeout(1500);
  const box = await w.locator('#drive .files').boundingBox();
  const b = await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].getContentBounds());
  const x = Math.round(b.x + box.x + box.width / 2);
  const y = Math.round(b.y + box.y + box.height - 20);
  const xdo = async (...a) => { execFileSync('xdotool', a.map(String)); await w.waitForTimeout(150); };
  await xdo('mousemove', 30, 30);
  await xdo('mousedown', 1);
  for (let k = 1; k <= 10; k++) await xdo('mousemove', 30 + ((x - 30) * k) / 10 | 0, 30 + ((y - 30) * k) / 10 | 0);
  await w.locator('#drive.drop').waitFor();
  await xdo('mouseup', 1);
  await row('drive', '會議記錄').waitFor();
  await msg('已複製 1 個檔案');
  srcWin.kill();
  // and from the drive to the computer
  await row('drive', '會議記錄').dragTo(w.locator('#local .files'));
  await row('local', '會議記錄').waitFor();
  await msg('已複製 1 個檔案');
  assert.equal(fs.readFileSync(path.join(home, '旅行照片', '會議記錄.docx'), 'utf8'), 'doc');

  // context menu: cut on the computer, paste into a folder on the drive
  const item = (t) => w.locator('#menu button', { hasText: t });
  await row('local', '會議記錄').click({ button: 'right' });
  await shot('5-menu');
  await item('剪下').click();
  await row('drive', '旅行照片1').click({ button: 'right' });
  await item('貼到這個資料夾裡').click();
  await msg('已移動 1 個項目');
  assert.equal(fs.existsSync(path.join(home, '旅行照片', '會議記錄.docx')), false);
  // copy and paste in place with the keyboard
  await row('drive', '會議記錄').click();
  await w.keyboard.press('Control+c');
  await w.keyboard.press('Control+v');
  await row('drive', '會議記錄 (2)').waitFor();
  await msg('已複製 1 個檔案');
  // search from the top, including subfolders; results can be copied like any file
  await w.click('#search');
  await w.fill('#searchBar input', '合照');
  await msg('找到 2 個項目');
  await shot('6-search');
  for (const width of [900, 1080]) { // the buttons must fit at the smallest size too
    await app.evaluate(({ BrowserWindow }, x) => BrowserWindow.getAllWindows()[0].setSize(x, 700), width);
    await w.waitForTimeout(300);
    const over = await w.evaluate(() => [...document.querySelectorAll('.pane header')].some((h) => h.scrollWidth > h.clientWidth));
    assert.equal(over, false, `header overflows at ${width}`);
    if (width === 900) await shot('7-small');
  }
  await w.fill('#searchBar input', '沒有這個');
  await msg('找到 0 個項目');
  await w.fill('#searchBar input', '記錄'); // original, copy, and the one moved into a folder
  await msg('找到 3 個項目');
  await row('drive', '會議記錄 (2)').click();
  await w.click('#toLocal');
  await row('local', '會議記錄 (2)').waitFor();
  await msg('已複製 1 個檔案');
  await w.click('#searchClose');
  await row('drive', '備份 2026').waitFor();
  // delete: cancelling keeps it, confirming removes a full folder
  const answer = (n) => app.evaluate(({ dialog }, r) => { dialog.showMessageBox = async () => ({ response: r }); }, n);
  await answer(0);
  await row('drive', '旅行照片1').click({ button: 'right' });
  await item('刪除').click();
  await msg('沒有刪除任何項目');
  await row('drive', '旅行照片1').waitFor();
  await answer(1);
  await row('drive', '旅行照片1').click({ button: 'right' });
  await item('刪除').click();
  await msg('已刪除：1 個項目');
  await row('drive', '旅行照片1').waitFor({ state: 'detached' });

  // double-click opens, the space bar previews
  await app.evaluate(({ shell }) => { global.opened = []; shell.openPath = async (p) => { global.opened.push(p); return ''; }; });
  const opened = () => app.evaluate(() => global.opened);
  const png = await w.evaluate(() => {
    const c = Object.assign(document.createElement('canvas'), { width: 320, height: 200 });
    const g = c.getContext('2d');
    g.fillStyle = '#2a7';
    g.fillRect(0, 0, 320, 200);
    return c.toDataURL().split(',')[1];
  });
  fs.mkdirSync(path.join(home, '看'));
  fs.writeFileSync(path.join(home, '看', '圖.png'), Buffer.from(png, 'base64'));
  fs.writeFileSync(path.join(home, '看', 'b5.txt'), Buffer.from('b4fab8d5', 'hex')); // 測試 in Big5
  fs.writeFileSync(path.join(home, '看', '表.xlsx'), 'x');
  await w.locator('#places button', { hasText: '個人' }).click();
  await row('local', '看').click();
  await w.click('#toDrive');
  await msg('已複製 3 個檔案');
  await row('drive', '看').dblclick();
  await row('drive', '圖.png').dblclick();
  await msg('已開啟「圖.png」的唯讀副本');
  const [tmpCopy] = await opened();
  assert.ok(fs.readFileSync(tmpCopy).equals(Buffer.from(png, 'base64')));
  assert.equal(fs.statSync(tmpCopy).mode & 0o222, 0);
  // thumbnails and sorting
  const names = (s) => w.locator(`#${s} li[role=option] .name`).allTextContents();
  await w.selectOption('#drive .view', 'large');
  await w.waitForFunction(() => document.querySelectorAll('#drive .icon img').length === 1);
  await shot('10-large');
  assert.deepEqual(await names('drive'), ['b5.txt', '表.xlsx', '圖.png'].sort(new Intl.Collator('zh-Hant', { numeric: true }).compare));
  await row('drive', 'b5.txt').click();
  await w.selectOption('#drive .sort', 'size');
  assert.deepEqual(await names('drive'), ['圖.png', 'b5.txt', '表.xlsx']);
  assert.equal(await w.locator('#drive li[aria-selected=true] .name').textContent(), 'b5.txt'); // still selected
  await w.locator('#drive .files').focus();
  await w.keyboard.press('ArrowLeft');
  assert.equal(await w.locator('#drive li[aria-selected=true] .name').textContent(), '圖.png');
  await w.click('#drive .order');
  assert.deepEqual(await names('drive'), ['表.xlsx', 'b5.txt', '圖.png']);
  // many thumbnails must not get in the way of copying from the drive
  fs.mkdirSync(path.join(home, '多'));
  const pngs = Buffer.concat([Buffer.from(png, 'base64'), Buffer.alloc(300000)]);
  for (let i = 0; i < 60; i++) fs.writeFileSync(path.join(home, '多', `p${i}.png`), Buffer.concat([pngs, Buffer.from([i])]));
  await w.locator('#places button', { hasText: '個人' }).click();
  await row('local', '多').click();
  await w.click('#toDrive');
  await msg('已複製 60 個檔案');
  await w.selectOption('#drive .view', 'small');
  fs.mkdirSync(path.join(home, '回'));
  await w.locator('#places button', { hasText: '個人' }).click();
  await row('local', '回').dblclick();
  await w.waitForFunction(() => document.querySelector('#local .path span').textContent.endsWith('回'));
  await row('drive', '多').dblclick();
  await w.waitForFunction(() => document.querySelectorAll('#drive .icon img').length > 0);
  await w.keyboard.press('Control+a');
  await w.click('#toLocal');
  await msg('已複製 60 個檔案');
  await w.waitForFunction(() => document.querySelectorAll('#drive .icon img').length > 20);
  await w.selectOption('#local .view', 'small');
  await w.waitForFunction(() => document.querySelectorAll('#local .icon img').length > 20);
  await shot('11-small');
  await w.click('#drive .up');
  for (const s of ['local', 'drive']) await w.selectOption(`#${s} .view`, 'details');
  await w.selectOption('#drive .sort', 'name');
  await w.locator('#places button', { hasText: '個人' }).click();
  await row('local', '旅行照片').waitFor();
  await shot('12-details');

  await row('drive', '圖.png').click();
  await w.keyboard.press('Space');
  await w.waitForFunction(() => document.querySelector('#preview[open] img')?.naturalWidth === 320);
  await shot('9-preview');
  await w.keyboard.press('Space');
  await w.locator('#preview[open]').waitFor({ state: 'detached' });
  await w.keyboard.press('ArrowUp');
  await row('drive', 'b5.txt').click();
  await w.keyboard.press('Space');
  await w.locator('#preview pre', { hasText: '測試' }).waitFor();
  await w.keyboard.press('Escape');
  await row('local', '看').dblclick();
  await row('local', '表.xlsx').click();
  await w.keyboard.press('Space');
  await w.locator('#preview p', { hasText: '無法預覽' }).waitFor();
  await w.click('#preview [data-a=open]');
  await msg('已開啟「表.xlsx」');
  assert.equal((await opened())[1], path.join(home, '看', '表.xlsx')); // on the computer: the file itself
  await w.click('#local .up');
  await w.click('#drive .up');
  await row('local', '旅行照片').dblclick();
  await row('local', '合照').waitFor();
  await row('drive', '備份 2026').waitFor();

  // format: needs the typed name and a final yes
  await answer(0);
  await w.click('#format');
  assert.equal(await w.locator('#formatDlg .destroy').isDisabled(), true);
  await w.fill('#fmtConfirm', '別的隨身碟');
  assert.equal(await w.locator('#formatDlg .destroy').isDisabled(), true);
  await w.fill('#fmtConfirm', '測試隨身碟');
  await w.fill('#fmtLabel', 'a:b');
  await w.click('#formatDlg .destroy');
  await w.locator('#formatDlg .error', { hasText: '不能' }).waitFor();
  await w.fill('#fmtLabel', '新碟 2026');
  await shot('8-format');
  await w.click('#formatDlg .destroy');
  await msg('已取消，沒有格式化');
  await row('drive', '備份 2026').waitFor(); // still there
  assert.ok(execFileSync('ntfscat', [img, '/備份 2026/合照.jpg'], { maxBuffer: 1 << 24 }).length > 0);
  await answer(1);
  await w.click('#format');
  await w.fill('#fmtLabel', '新碟 2026');
  await w.fill('#fmtConfirm', '測試隨身碟');
  await w.click('#formatDlg .destroy');
  await msg('已格式化為 NTFS，名稱是「新碟 2026」');
  await row('drive', '備份 2026').waitFor({ state: 'detached' });
  assert.equal(await w.locator('#drive li[role=option]').count(), 0);
  await row('local', '報價單').dragTo(w.locator('#drive .files'));
  await msg('已複製 1 個檔案');

  await w.click('#eject');
  await msg('可以安全拔除');
  // quitting without ejecting must still leave a clean drive
  await w.locator('#unlock').click();
  await msg('已啟用寫入');
  await row('local', '合照').click();
  await w.click('#toDrive');
  await msg('已複製 1 個檔案');
  assert.deepEqual(errors, []);
  await Promise.race([app.close(), new Promise((_, bad) => setTimeout(() => bad(new Error('app did not quit')), 8000).unref())]);
  assert.match(execFileSync('ntfsfix', ['-n', img], { encoding: 'utf8' }), /processed successfully/);
  assert.equal(execFileSync('ntfscat', [img, '/報價單.xlsx'], { encoding: 'utf8' }), 'version2');
  assert.equal(execFileSync('ntfscat', [img, '/合照.jpg'], { maxBuffer: 1 << 24 }).length, 3 << 20);
  fs.rmSync(home, { recursive: true, force: true });
  console.log('gui ok');
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
