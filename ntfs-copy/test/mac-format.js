'use strict';
// Turns a FAT32 disk into NTFS on macOS, the way the app does.
//   npm run test:mac                    on a virtual disk made for the test; no real drive is touched
//   node test/mac-format.js VHD SUMS HELPER   CI: a disk made by Windows, checked by Windows later
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const drives = require('../src/lib/drives');
const { HelperFS } = require('../src/lib/helper-fs');

const [vhd, sums, helper = path.join(__dirname, '../bin/ntfs-helper')] = process.argv.slice(2);
const images = { images: true };

const say = (s) => console.log(`• ${s}`);
let undo = () => {};

(async () => {
  if (process.platform !== 'darwin') throw new Error('這個測試只能在 Mac 上執行');
  if (!fs.existsSync(helper)) throw new Error('請先執行 npm run dist:mac');
  let img = vhd;
  let footer = null;
  let size = 0;
  if (!vhd) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ntfscopy-test-'));
    img = path.join(dir, 'virtual.img');
    fs.closeSync(fs.openSync(img, 'w'));
    fs.truncateSync(img, 300 << 20);
    undo = () => fs.rmSync(dir, { recursive: true, force: true });
  } else {
    // A fixed VHD is the raw disk plus a 512-byte footer that must survive.
    size = fs.statSync(vhd).size;
    footer = fs.readFileSync(vhd).subarray(size - 512);
    assert.equal(footer.toString('latin1', 0, 8), 'conectix');
    fs.truncateSync(vhd, size - 512);
  }
  const att = execFileSync('hdiutil', ['attach', '-imagekey', 'diskimage-class=CRawDiskImage',
    ...(vhd ? [] : ['-nomount']), img], { encoding: 'utf8' });
  const disk = /\/dev\/(disk\d+)/.exec(att)[1];
  const remove = undo;
  undo = () => {
    try { execFileSync('hdiutil', ['detach', '-force', disk], { stdio: 'ignore' }); } catch { /* already gone */ }
    remove();
  };
  if (!vhd) {
    say(`已建立虛擬磁碟 ${disk}，先做成有舊資料的 FAT32`);
    execFileSync('diskutil', ['eraseDisk', 'FAT32', 'OLDFAT', 'MBR', disk], { stdio: 'ignore' });
  }
  let drive;
  for (let i = 0; i < 20 && !(drive && drive.mount); i++) {
    await new Promise((ok) => setTimeout(ok, 500));
    drive = (await drives.listDrives(images)).find((d) => d.id.startsWith(`${disk}s`));
  }
  console.log(drive);
  assert.equal(drive.name, 'OLDFAT');
  if (!vhd) fs.writeFileSync(path.join(drive.mount, 'old.txt'), 'old');
  assert.ok(fs.existsSync(path.join(drive.mount, 'old.txt')));

  // refusals: disk images outside tests, a different drive, the system disk
  await assert.rejects(drives.macEraseTarget(drive), { code: 'DRIVE_CHANGED' });
  await assert.rejects(drives.macEraseTarget({ ...drive, name: 'OTHER' }, images), { code: 'DRIVE_CHANGED' });
  await assert.rejects(drives.macEraseTarget({ ...drive, size: drive.size + 1 }, images), { code: 'DRIVE_CHANGED' });
  const root = JSON.parse(execFileSync('sh', ['-c', 'diskutil info -plist / | plutil -convert json -o - -']));
  await assert.rejects(drives.macEraseTarget(
    { id: root.DeviceIdentifier, name: root.VolumeName, size: root.TotalSize || root.Size }, images));

  say('安全檢查正常：名稱或容量不符、系統磁碟都會拒絕');

  const target = await drives.macEraseTarget(drive, images);
  console.log(target);
  assert.equal(target.whole, disk);
  const part = await drives.macErase(target, 'NTFSCOPY');
  console.log(part);
  assert.ok(part.startSector > 0);
  await drives.unmount(part.id);
  say('接著會要求輸入這台 Mac 的密碼');
  const h = await HelperFS.start((sock) => drives.elevateMac(path.resolve(helper),
    [part.device, sock, String(process.getuid()), String(process.getgid())]));
  await h.format('新碟 FMT', part.startSector);
  await h.mount();
  assert.deepEqual(await h.list('/'), []);
  say('已格式化成 NTFS，正在寫入檔案');
  const lines = [];
  const wrote = {};
  for (const [name, n] of [['照片.bin', 9000001], ['a.txt', 5], ['空', 0]]) {
    const data = crypto.randomBytes(n);
    const w = await h.openWrite('/', name, n, Date.now(), false);
    for (let i = 0; i < n; i += 1 << 20) await w.write(data.subarray(i, i + (1 << 20)));
    await w.finish();
    wrote[name] = data;
    lines.push(`${crypto.createHash('sha256').update(data).digest('hex')}  ${name}`);
  }
  await h.close();
  if (sums) fs.writeFileSync(sums, lines.join('\n'));

  await drives.mount(part.id); // macOS recognises it
  const again = (await drives.listDrives(images)).find((d) => d.id === part.id);
  console.log(again);
  assert.deepEqual([again.fs, again.name], ['NTFS', '新碟 FMT']);
  for (const [name, data] of Object.entries(wrote)) {
    assert.ok(fs.readFileSync(path.join(again.mount, name)).equals(data), name);
  }
  assert.equal(fs.existsSync(path.join(again.mount, 'old.txt')), false);
  say('macOS 讀回的內容完全正確');
  await drives.eject(part.id);
  if (vhd) {
    fs.appendFileSync(vhd, footer);
    assert.equal(fs.statSync(vhd).size, size);
  } else undo();
  console.log('\n✅ 測試通過');
  process.exit(0);
})().catch((e) => {
  console.error('\n❌ 測試沒有通過：', e);
  if (e.code === 'EACCES') console.error('macOS 擋下了磁碟存取：請到「系統設定 → 隱私權與安全性 → 完全取用磁碟」開啟「終端機」，重開終端機後再試。');
  if (!vhd) undo();
  process.exit(1);
});
