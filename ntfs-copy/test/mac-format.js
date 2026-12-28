'use strict';
// macOS CI: turn a FAT32 disk made by Windows into NTFS, the way the app does.
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const drives = require('../src/lib/drives');
const { HelperFS } = require('../src/lib/helper-fs');

const [vhd, sums, helper] = process.argv.slice(2);
const images = { images: true };

(async () => {
  // A fixed VHD is the raw disk plus a 512-byte footer that must survive.
  const size = fs.statSync(vhd).size;
  const footer = fs.readFileSync(vhd).subarray(size - 512);
  assert.equal(footer.toString('latin1', 0, 8), 'conectix');
  fs.truncateSync(vhd, size - 512);
  const att = execFileSync('hdiutil', ['attach', '-imagekey', 'diskimage-class=CRawDiskImage', vhd], { encoding: 'utf8' });
  const disk = /\/dev\/(disk\d+)/.exec(att)[1];
  let drive;
  for (let i = 0; i < 20 && !(drive && drive.mount); i++) {
    await new Promise((ok) => setTimeout(ok, 500));
    drive = (await drives.listDrives(images)).find((d) => d.id.startsWith(`${disk}s`));
  }
  console.log(drive);
  assert.equal(drive.name, 'OLDFAT');
  assert.ok(fs.existsSync(path.join(drive.mount, 'old.txt')));

  // refusals: disk images outside tests, a different drive, the system disk
  await assert.rejects(drives.macEraseTarget(drive), { code: 'DRIVE_CHANGED' });
  await assert.rejects(drives.macEraseTarget({ ...drive, name: 'OTHER' }, images), { code: 'DRIVE_CHANGED' });
  await assert.rejects(drives.macEraseTarget({ ...drive, size: drive.size + 1 }, images), { code: 'DRIVE_CHANGED' });
  const root = JSON.parse(execFileSync('sh', ['-c', 'diskutil info -plist / | plutil -convert json -o - -']));
  await assert.rejects(drives.macEraseTarget(
    { id: root.DeviceIdentifier, name: root.VolumeName, size: root.TotalSize || root.Size }, images));

  const target = await drives.macEraseTarget(drive, images);
  console.log(target);
  assert.equal(target.whole, disk);
  const part = await drives.macErase(target, 'NTFSCOPY');
  console.log(part);
  assert.ok(part.startSector > 0);
  await drives.unmount(part.id);
  const h = await HelperFS.start((sock) => drives.elevateMac(path.resolve(helper),
    [part.device, sock, String(process.getuid()), String(process.getgid())]));
  await h.format('新碟 FMT', part.startSector);
  await h.mount();
  assert.deepEqual(await h.list('/'), []);
  const lines = [];
  for (const [name, n] of [['照片.bin', 9000001], ['a.txt', 5], ['空', 0]]) {
    const data = crypto.randomBytes(n);
    const w = await h.openWrite('/', name, n, Date.now(), false);
    for (let i = 0; i < n; i += 1 << 20) await w.write(data.subarray(i, i + (1 << 20)));
    await w.finish();
    lines.push(`${crypto.createHash('sha256').update(data).digest('hex')}  ${name}`);
  }
  await h.close();
  fs.writeFileSync(sums, lines.join('\n'));

  await drives.mount(part.id); // macOS recognises it
  const again = (await drives.listDrives(images)).find((d) => d.id === part.id);
  console.log(again);
  assert.deepEqual([again.fs, again.name], ['NTFS', '新碟 FMT']);
  await drives.eject(part.id);
  fs.appendFileSync(vhd, footer);
  assert.equal(fs.statSync(vhd).size, size);
  console.log('format ok');
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
