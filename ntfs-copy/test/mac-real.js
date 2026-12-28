'use strict';
// macOS CI: attach a Windows-made disk, then read and write it through the real
// helper (CI has passwordless sudo, so no dialog appears).
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const drives = require('../src/lib/drives');
const { HelperFS } = require('../src/lib/helper-fs');
const { LocalFS } = require('../src/lib/local-fs');
const { copyAll } = require('../src/lib/copy');

const [img, sums, helper = path.join(__dirname, '../bin/ntfs-helper')] = process.argv.slice(2);

(async () => {
  const att = execFileSync('hdiutil', ['attach', '-imagekey', 'diskimage-class=CRawDiskImage', img],
    { encoding: 'utf8' });
  console.log(att);
  const disk = /\/dev\/(disk\d+)/.exec(att)[1];
  let drive;
  for (let i = 0; i < 20 && !(drive && drive.mount); i++) {
    await new Promise((ok) => setTimeout(ok, 500));
    drive = (await drives.listDrives({ images: true })).find((d) => d.id.startsWith(`${disk}s`));
  }
  console.log(drive);
  assert.equal(drive.fs, 'NTFS');
  assert.equal(drive.name, 'WINUSB');
  assert.equal(drive.needsUnlock, true);

  // read-only browsing needs no password
  if (drive.mount) {
    const names = (await new LocalFS().list(drive.mount)).map((e) => e.name);
    assert.ok(names.includes('replace.txt'));
    await drives.unmount(drive.id);
  }
  const h = await HelperFS.start((sock) => drives.elevateMac(path.resolve(helper),
    [drive.device, sock, String(process.getuid()), String(process.getgid())]));
  const helperUser = execFileSync('sh', ['-c', "ps -axo user=,comm= | grep '[n]tfs-helper' | grep -v sudo"], { encoding: 'utf8' });
  console.log(helperUser);
  assert.ok(!/^root/m.test(helperUser), 'helper must have dropped root');
  await h.mount();

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'macreal-'));
  const L = new LocalFS();
  const signal = new AbortController().signal;
  const out = path.join(tmp, 'out');
  fs.mkdirSync(out);
  let r = await copyAll({
    src: h, dst: L, destDir: out, signal, sources: [{ path: '/來自Windows', name: '來自Windows' }],
  });
  assert.deepEqual([r.fatal, r.failed, r.copied], [undefined, [], 3]);
  assert.equal(fs.readFileSync(path.join(out, '來自Windows/你好.txt'), 'utf8'), '哈囉 Mac');
  const pat = Buffer.alloc(256 * 8192, Buffer.from([...Array(256).keys()]));
  assert.ok(fs.readFileSync(path.join(out, '來自Windows/Sub/Big.bin')).equals(pat));
  assert.ok(fs.readFileSync(path.join(out, '來自Windows/packed.bin')).equals(pat.subarray(0, 256 * 2048)));

  const src = path.join(tmp, 'from-mac');
  fs.mkdirSync(path.join(src, '子資料夾'), { recursive: true });
  fs.writeFileSync(path.join(src, '子資料夾', 'cafe\u0301 照片.jpg'), crypto.randomBytes(12345678));
  fs.writeFileSync(path.join(src, 'empty'), '');
  for (let i = 0; i < 250; i++) fs.writeFileSync(path.join(src, `file ${i}.txt`), `n${i}`.repeat(i));
  fs.writeFileSync(path.join(tmp, 'replace.txt'), 'new from mac');
  const t0 = Date.now();
  r = await copyAll({
    src: L, dst: h, destDir: '/', signal,
    sources: [src, path.join(tmp, 'replace.txt')].map((p) => ({ path: p, name: path.basename(p) })),
    onConflict: () => ({ action: 'overwrite' }),
  });
  console.log(r, `${Date.now() - t0} ms`);
  assert.deepEqual([r.fatal, r.failed, r.copied], [undefined, [], 253]);

  // copy, move and delete inside the volume, for chkdsk to judge
  await h.mkdir('/', 'dup');
  await h.mkdir('/', 'dup2');
  const inside = { src: h, dst: h, signal, onConflict: () => ({ action: 'skip' }) };
  r = await copyAll({ ...inside, sources: [{ path: '/from-mac', name: 'from-mac' }], destDir: '/dup' });
  assert.deepEqual([r.fatal, r.failed, r.copied], [undefined, [], 252]);
  r = await copyAll({
    ...inside, move: true, sources: [{ path: '/dup/from-mac', name: 'from-mac' }], destDir: '/dup2',
  });
  assert.deepEqual([r.fatal, r.failed, r.moved], [undefined, [], 1]);
  await h.removeTree('/dup2/from-mac/子資料夾', signal);
  await h.removeTree('/dup', signal);
  await h.close();

  const lines = [];
  const add = (p, rel) => {
    for (const e of fs.readdirSync(p, { withFileTypes: true })) {
      const q = path.join(p, e.name);
      if (e.isDirectory()) add(q, `${rel}${e.name}\\`);
      else lines.push(`${crypto.createHash('sha256').update(fs.readFileSync(q)).digest('hex')}  ${rel}${e.name.normalize('NFC')}`);
    }
  };
  add(src, 'from-mac\\');
  add(out, '');
  lines.push(`${crypto.createHash('sha256').update('new from mac').digest('hex')}  replace.txt`);
  fs.writeFileSync(sums, lines.join('\n'));

  // macOS itself reads back what we wrote
  await drives.mount(drive.id);
  drive = (await drives.listDrives({ images: true })).find((d) => d.id === drive.id);
  assert.equal(fs.readFileSync(path.join(drive.mount, 'replace.txt'), 'utf8'), 'new from mac');
  await drives.eject(drive.id);
  console.log('mac ok');
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
