'use strict';
// Drives the real app window against an NTFS image. Linux, not as root:
//   PLAYWRIGHT=playwright xvfb-run -a node test/gui.e2e.js [screenshot-dir]
const { _electron } = require(process.env.PLAYWRIGHT || 'playwright');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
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
    env: { ...process.env, HOME: home, XDG_CONFIG_HOME: path.join(home, '.config'), NTFSCOPY_TEST_IMAGE: img },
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
