'use strict';
// Linux only: real NTFS images, checked with the independent ntfs-3g command line tools.
const test = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync, spawn } = require('node:child_process');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { HelperFS } = require('../src/lib/helper-fs');
const { LocalFS } = require('../src/lib/local-fs');
const { copyAll } = require('../src/lib/copy');
const { search } = require('../src/lib/search');
const { safeName, numbered } = require('../src/lib/names');

const HELPER = process.env.NTFS_HELPER || path.join(__dirname, '../bin/ntfs-helper');
const linux = { skip: process.platform !== 'linux' };
const never = () => { throw new Error('unexpected conflict'); };

function tmp(t) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'nctest-'));
  t.after(() => fs.rmSync(d, { recursive: true, force: true }));
  return d;
}
function image(dir, mb, ...args) {
  const img = path.join(dir, 'disk.img');
  fs.closeSync(fs.openSync(img, 'w'));
  fs.truncateSync(img, mb << 20);
  execFileSync('mkntfs', ['-F', '-Q', '-q', '-L', '我的隨身碟', ...args, img], { stdio: 'ignore' });
  return img;
}
function start(img, env = {}) {
  return HelperFS.start((sock) => new Promise((ok, bad) => {
    // not as root: a plain image file is not an acceptable device then
    const p = spawn(HELPER, [img, sock, '65534', '65534'], {
      stdio: ['ignore', 'ignore', 'inherit'], env: { ...process.env, ...env },
      ...(process.getuid() === 0 ? { uid: 65534, gid: 65534 } : {}),
    });
    p.on('error', bad);
    p.on('exit', (c) => ok(c));
  }));
}
async function open(img, opts, env) {
  if (process.getuid() === 0) {
    fs.chownSync(img, 65534, 65534);
    fs.chmodSync(path.dirname(img), 0o755);
  }
  const mk = fs.mkdtempSync;
  // the test helper runs as "nobody", so let it reach the socket
  fs.mkdtempSync = (p) => { const d = mk(p); fs.chmodSync(d, 0o755); return d; };
  const oldMask = process.umask(0);
  try {
    const h = await start(img, env);
    try {
      if (opts) await h.mount(opts);
    } catch (e) {
      await h.close();
      throw e;
    }
    return h;
  } finally {
    process.umask(oldMask);
    fs.mkdtempSync = mk;
  }
}
const cat = (img, p) => execFileSync('ntfscat', [img, p], { maxBuffer: 1 << 28 });
const check = (img) => execFileSync('ntfsfix', ['-n', img], { encoding: 'utf8' });
const run = (o) => copyAll({ signal: new AbortController().signal, onConflict: never, ...o });
const src = (p) => ({ path: p, name: path.basename(p) });

test('names', () => {
  assert.equal(safeName('a:b?.txt', true), 'a_b_.txt');
  assert.equal(safeName('end. ', true), 'end__');
  assert.equal(safeName('CON.txt', true), '_CON.txt');
  assert.equal(safeName('..', false), '__');
  assert.equal(safeName('../../etc/x', false), '.._.._etc_x');
  assert.equal(safeName('cafe\u0301', true), 'caf\u00e9');
  assert.equal(numbered('a.tar.gz', 2), 'a.tar (2).gz');
  assert.equal(numbered('.env', 2), '.env (2)');
  assert.equal(numbered('v1.2', 2, true), 'v1.2 (2)');
});

for (const block of ['512', '4096']) {
  test(`round trip through NTFS, ${block}-byte device blocks`, linux, async (t) => {
    const d = tmp(t);
    const img = image(d, 64);
    const a = path.join(d, '資料夾');
    fs.mkdirSync(path.join(a, 'Sub', '空的'), { recursive: true });
    const files = {
      'empty.txt': Buffer.alloc(0),
      'tiny.txt': Buffer.from('hello'),
      '相片 1.JPG': crypto.randomBytes(700001),
      'Sub/Big.bin': crypto.randomBytes(9 * 1048576 + 13),
      'Sub/cafe\u0301.txt': Buffer.from('nfd'),
      'Sub/a:b.txt': Buffer.from('colon'),
      '.DS_Store': Buffer.from('junk'),
    };
    for (const [n, b] of Object.entries(files)) fs.writeFileSync(path.join(a, n), b);
    for (let i = 0; i < 300; i++) fs.writeFileSync(path.join(a, 'Sub', `f${i}`), `n${i}`);
    fs.symlinkSync('/etc/passwd', path.join(a, 'link'));
    const when = new Date('2020-02-03T04:05:06Z');
    fs.utimesSync(path.join(a, '相片 1.JPG'), when, when);

    let h = await open(img, {}, { NTFS_HELPER_TEST_BLOCK: block });
    t.after(() => h.close());
    assert.equal((await h.space()).label, '我的隨身碟');
    const r = await run({ src: new LocalFS(), dst: h, sources: [src(a)], destDir: '/' });
    assert.equal(r.fatal, undefined);
    assert.deepEqual(r.failed, []);
    assert.equal(r.copied, 306);
    assert.deepEqual(r.skipped.map((s) => s.reason), ['SPECIAL']);
    assert.deepEqual(r.renamed.map((s) => s.to), ['a_b.txt']);
    await h.close();

    // the independent tools agree
    assert.match(check(img), /processed successfully/);
    assert.ok(cat(img, '/資料夾/Sub/Big.bin').equals(files['Sub/Big.bin']));
    assert.ok(cat(img, '/資料夾/相片 1.JPG').equals(files['相片 1.JPG']));

    h = await open(img, {});
    const names = (await h.list('/資料夾')).map((e) => e.name).sort();
    assert.deepEqual(names, ['Sub', 'empty.txt', 'tiny.txt', '相片 1.JPG'].sort()); // case kept
    assert.equal((await h.stat('/資料夾/相片 1.JPG')).mtime, when.getTime());
    assert.equal((await h.stat('/資料夾/SUB/caf\u00e9.txt')).type, 'f');

    const back = path.join(d, 'back');
    fs.mkdirSync(back);
    const r2 = await run({
      src: h, dst: new LocalFS(), sources: [src('/資料夾')], destDir: back,
    });
    assert.deepEqual([r2.fatal, r2.failed, r2.copied], [undefined, [], 306]);
    for (const [n, b] of Object.entries(files)) {
      if (n === '.DS_Store') continue;
      const p = path.join(back, '資料夾', n.replace(':', '_').normalize('NFC'));
      assert.ok(fs.readFileSync(p).equals(b), n);
    }
    assert.ok(fs.statSync(path.join(back, '資料夾/Sub/空的')).isDirectory());
    assert.equal(fs.statSync(path.join(back, '資料夾/相片 1.JPG')).mtimeMs, when.getTime());
  });
}

test('conflicts, cancel, full disk, clean-up', linux, async (t) => {
  const d = tmp(t);
  const img = image(d, 16);
  const L = new LocalFS();
  const f = path.join(d, 'Same.txt');
  fs.writeFileSync(f, 'one');
  const h = await open(img, {});
  t.after(() => h.close());
  const base = { src: L, dst: h, sources: [src(f)], destDir: '/' };
  await run(base);
  fs.writeFileSync(f, 'two!');
  let r = await run({ ...base, onConflict: () => ({ action: 'skip' }) });
  assert.equal(r.skipped.length, 1);
  assert.equal((await h.stat('/Same.txt')).size, 3);
  await run({ ...base, onConflict: () => ({ action: 'rename' }) });
  assert.equal((await h.stat('/Same (2).txt')).size, 4);
  await run({ ...base, onConflict: () => ({ action: 'overwrite', all: true }) });
  assert.equal((await h.stat('/same.TXT')).size, 4);
  // differs only in case: still a conflict, as on Windows
  const low = path.join(d, 'same.txt');
  fs.writeFileSync(low, 'low');
  let asked = 0;
  await run({ ...base, sources: [src(low)], onConflict: () => { asked++; return { action: 'skip' }; } });
  assert.equal(asked, 1);

  const big = path.join(d, 'big');
  fs.writeFileSync(big, Buffer.alloc(8 << 20, 7));
  const ac = new AbortController();
  r = await run({
    ...base, sources: [src(big)], signal: ac.signal,
    onProgress: (p) => { if (p.bytes > 2 << 20) ac.abort(); },
  });
  assert.equal(r.cancelled, true);
  fs.writeFileSync(big, Buffer.alloc(20 << 20));
  r = await run({ ...base, sources: [src(big)] });
  assert.equal(r.fatal, 'ENOSPC');
  await assert.rejects(h.openWrite('/', 'x', 20 << 20, 0, false), { code: 'ENOSPC' });
  await assert.rejects(h.openWrite('/', '../x', 1, 0, false), { code: 'EINVAL' });
  await assert.rejects(h.mkdir('/', 'a:b'), { code: 'EINVAL' });
  assert.deepEqual((await h.list('/')).map((e) => e.name).sort(), ['Same (2).txt', 'Same.txt']);
  await h.close();
  assert.match(check(img), /processed successfully/);
  assert.equal(cat(img, '/Same.txt').toString(), 'two!');
});

test('app vanishing mid-write leaves a clean volume', linux, async (t) => {
  const d = tmp(t);
  const img = image(d, 16);
  const h = await open(img, {});
  const w = await h.openWrite('/', 'half', 4 << 20, 0, false);
  await w.write(Buffer.alloc(1 << 20));
  h.sock.destroy();
  await new Promise((ok) => setTimeout(ok, 500));
  const h2 = await open(img, {});
  t.after(() => h2.close());
  assert.deepEqual(await h2.list('/'), []);
  await h2.close();
  assert.match(check(img), /processed successfully/);
});

test('refuses unclean volumes, non-NTFS, and read-only writes', linux, async (t) => {
  const d = tmp(t);
  const img = image(d, 16);
  let h = await open(img, { readOnly: true });
  await assert.rejects(h.mkdir('/', 'x'), { code: 'EROFS' });
  await h.close();
  const h3 = await open(img, {});
  await h3.mkdir('/', 'k');
  await h3.close();
  // A $LogFile restart page whose client is still in use and not marked clean
  const info = execFileSync('ntfsinfo', ['-i', '2', '-v', img], { encoding: 'utf8' });
  const lcn = parseInt(/VCN\s+LCN\s+Length\s+0x0\s+(0x[0-9a-f]+)/i.exec(info)[1], 16);
  const page = Buffer.alloc(4096);
  page.write('RSTR', 0, 'latin1');
  page.writeUInt16LE(0x1e, 4); page.writeUInt16LE(9, 6);      // update sequence
  page.writeUInt32LE(4096, 16); page.writeUInt32LE(4096, 20); // page sizes
  page.writeUInt16LE(0x30, 24); page.writeInt16LE(1, 26); page.writeInt16LE(1, 28);
  const ra = 0x30;
  page.writeUInt16LE(1, ra + 8);        // log_clients
  page.writeUInt16LE(0xffff, ra + 10);  // client_free_list
  page.writeUInt16LE(0, ra + 12);       // client_in_use_list
  page.writeUInt16LE(0, ra + 14);       // flags: not clean
  page.writeUInt32LE(67 - 23, ra + 16); // seq_number_bits, fixed below
  page.writeUInt16LE(0x30 + 160, ra + 20);
  page.writeUInt16LE(0x30, ra + 22);
  const attr = /Data size:\s+(\d+)/.exec(info.slice(info.indexOf('$DATA')));
  const size = Number(attr[1]);
  let bits = 0;
  for (let n = size; n; n = Math.floor(n / 2)) bits++;
  page.writeUInt32LE(67 - bits, ra + 16);
  page.writeBigUInt64LE(BigInt(size), ra + 24);
  page.writeUInt16LE(0x30, ra + 36); page.writeUInt16LE(0x40, ra + 38);
  const c = ra + 0x30;
  page.writeUInt16LE(0xffff, c + 16); page.writeUInt16LE(0xffff, c + 18);
  page.writeUInt32LE(8, c + 28);
  page.write('NTFS', c + 32, 'utf16le');
  page.writeUInt16LE(1, 0x1e);
  for (let s = 1; s <= 8; s++) page.writeUInt16LE(1, s * 512 - 2);
  const fd = fs.openSync(img, 'r+');
  fs.writeSync(fd, page, 0, 4096, lcn * 4096);
  fs.writeSync(fd, page, 0, 4096, lcn * 4096 + 4096);
  fs.closeSync(fd);
  await assert.rejects(open(img, {}), { code: 'UNCLEAN' });
  h = await open(img, { recover: true });
  await h.mkdir('/', 'ok');
  await h.close();
  h = await open(img, {}); // clean again
  await h.close();

  const junk = path.join(d, 'junk.img');
  fs.writeFileSync(junk, Buffer.alloc(1 << 20));
  await assert.rejects(open(junk, {}), { code: 'NOTNTFS' });
});

test('local to local refuses copying into itself', async (t) => {
  const d = tmp(t);
  fs.mkdirSync(path.join(d, 'a/b'), { recursive: true });
  const L = new LocalFS();
  const o = { src: L, dst: L, sources: [src(path.join(d, 'a'))] };
  assert.equal((await run({ ...o, destDir: path.join(d, 'a/b') })).fatal, 'INTO_ITSELF');
  fs.writeFileSync(path.join(d, 'a/f'), 'x');
  fs.mkdirSync(path.join(d, 'c'));
  const r = await run({ ...o, destDir: path.join(d, 'c') });
  assert.deepEqual([r.fatal, r.copied], [undefined, 1]);
  assert.equal(fs.readFileSync(path.join(d, 'c/a/f'), 'utf8'), 'x');
});

test('copy, move and delete inside an NTFS volume', linux, async (t) => {
  const d = tmp(t);
  const img = image(d, 32);
  const h = await open(img, {});
  t.after(() => h.close());
  const L = new LocalFS();
  const a = path.join(d, 'A');
  fs.mkdirSync(path.join(a, 'sub'), { recursive: true });
  const big = crypto.randomBytes(3 << 20);
  fs.writeFileSync(path.join(a, 'sub', 'big'), big);
  fs.writeFileSync(path.join(a, 'x.txt'), 'x');
  await run({ src: L, dst: h, sources: [src(a)], destDir: '/' });
  await h.mkdir('/', 'B');
  const names = async (p) => (await h.list(p)).map((e) => e.name).sort();
  const inside = { src: h, dst: h };

  let r = await run({ ...inside, sources: [src('/A')], destDir: '/B' });
  assert.deepEqual([r.fatal, r.failed, r.copied], [undefined, [], 2]);
  r = await run({ ...inside, sources: [src('/A'), src('/A/x.txt')], destDir: '/' }); // duplicate
  assert.equal(r.fatal, undefined);
  assert.deepEqual(await names('/'), ['A', 'A (2)', 'B', 'x.txt']);
  assert.deepEqual(await names('/A (2)'), ['sub', 'x.txt']);

  // moving a full folder is a rename; the taken name goes through a real copy
  r = await run({ ...inside, move: true, sources: [src('/A (2)')], destDir: '/B' });
  assert.deepEqual([r.moved, r.copied], [1, 0]);
  assert.deepEqual(await names('/B/A (2)/sub'), ['big']);
  r = await run({
    ...inside, move: true, sources: [src('/x.txt')], destDir: '/B/A', onConflict: () => ({ action: 'overwrite' }),
  });
  assert.deepEqual([r.moved, r.copied, r.failed], [1, 1, []]);
  r = await run({
    ...inside, move: true, sources: [src('/A')], destDir: '/B', onConflict: () => ({ action: 'skip', all: true }),
  });
  assert.deepEqual(await names('/A'), ['sub', 'x.txt']); // skipped files keep their source
  assert.equal((await run({ ...inside, move: true, sources: [src('/B')], destDir: '/B/A' })).fatal, 'INTO_ITSELF');
  await assert.rejects(h.move('/B', '/B/A'), { code: 'EINVAL' });
  await assert.rejects(h.move('/B', '/b/a/SUB'), { code: 'EINVAL' });

  await assert.rejects(h.removeOne('/B'), (e) => e.code !== undefined); // not empty
  await assert.rejects(h.removeOne('/$MFT'), { code: 'EACCES' });
  await assert.rejects(h.removeOne('/A/X.TXT'), { code: 'ENOENT' }); // exact names only
  await h.removeTree('/A', new AbortController().signal);
  assert.deepEqual(await names('/'), ['B']);
  await h.close();
  assert.match(check(img), /processed successfully/);
  assert.ok(cat(img, '/B/A (2)/sub/big').equals(big));
  assert.ok(cat(img, '/B/A/sub/big').equals(big));
});

test('cut and paste removes a source only after it is stored', async (t) => {
  const d = tmp(t);
  const L = new LocalFS();
  const M = new LocalFS(); // a second volume, as far as the engine knows
  const reset = () => {
    fs.rmSync(path.join(d, 'from'), { recursive: true, force: true });
    fs.rmSync(path.join(d, 'to'), { recursive: true, force: true });
    fs.mkdirSync(path.join(d, 'from/f/g'), { recursive: true });
    fs.mkdirSync(path.join(d, 'to'));
    for (const n of ['1', '2', 'g/3', '.DS_Store']) fs.writeFileSync(path.join(d, 'from/f', n), n);
  };
  const o = { src: L, dst: M, move: true, sources: [src(path.join(d, 'from/f'))], destDir: path.join(d, 'to') };
  reset();
  let r = await run(o);
  assert.deepEqual([r.copied, r.moved, r.failed], [3, 1, []]);
  assert.equal(fs.existsSync(path.join(d, 'from/f')), false);
  assert.equal(fs.readFileSync(path.join(d, 'to/f/g/3'), 'utf8'), 'g/3');

  reset(); // flushing fails: everything must still be there
  M.sync = async () => { throw Object.assign(new Error(), { code: 'EIO' }); };
  r = await run(o);
  assert.equal(r.fatal, 'EIO');
  assert.deepEqual(fs.readdirSync(path.join(d, 'from/f')).sort(), ['.DS_Store', '1', '2', 'g']);
  delete M.sync;

  reset(); // one file fails: it stays, with its folder
  const w = M.openWrite.bind(M);
  M.openWrite = (dir, name, ...a) => (name === '2' ? Promise.reject(Object.assign(new Error(), { code: 'EIO' })) : w(dir, name, ...a));
  r = await run(o);
  assert.equal(r.failed.length, 1);
  assert.deepEqual(fs.readdirSync(path.join(d, 'from/f')).sort(), ['.DS_Store', '2']);
  delete M.openWrite;

  // the same folder reached through an alias must not be "moved" onto itself
  if (process.platform !== 'win32') {
    reset();
    fs.symlinkSync(path.join(d, 'from'), path.join(d, 'alias'));
    r = await run({ ...o, destDir: path.join(d, 'alias') });
    assert.deepEqual([r.fatal, r.copied, r.moved], [undefined, 0, 0]);
    assert.equal(fs.readFileSync(path.join(d, 'from/f/1'), 'utf8'), '1');
  }
});

test('search', async (t) => {
  const d = tmp(t);
  fs.mkdirSync(path.join(d, '旅行 2025/Photos'), { recursive: true });
  for (const n of ['Photo list.txt', '旅行 2025/Photos/IMG_photo.JPG', '旅行 2025/note.txt', '.photo']) fs.writeFileSync(path.join(d, n), '');
  const find = async (q, o = {}) => {
    const hits = [];
    const r = await search(new LocalFS(), d, q, { signal: new AbortController().signal, onFound: (x) => hits.push(...x), ...o });
    return [hits.map((h) => `${h.folder}|${h.name}`), r.truncated];
  };
  assert.deepEqual(await find('PHOTO'), [['|Photo list.txt', '旅行 2025|Photos', '旅行 2025 / Photos|IMG_photo.JPG'], false]);
  assert.deepEqual(await find('photo img'), [['旅行 2025 / Photos|IMG_photo.JPG'], false]);
  assert.deepEqual(await find('photo', { limit: 1 }), [['|Photo list.txt'], true]);
  assert.deepEqual(await find('  '), [[], false]);
});

for (const [mb, block] of [[32, '512'], [32, '4096'], [300, '512']]) {
  test(`format as NTFS, ${mb} MB, ${block}-byte blocks`, linux, async (t) => {
    const d = tmp(t);
    const img = path.join(d, 'disk.img');
    const fd = fs.openSync(img, 'w'); // old contents must not shine through
    fs.writeSync(fd, crypto.randomBytes(4 << 20));
    fs.ftruncateSync(fd, mb << 20);
    fs.closeSync(fd);
    const h = await open(img, null, { NTFS_HELPER_TEST_BLOCK: block });
    t.after(() => h.close());
    await h.format('備份 Backup', 2048);
    await h.mount();
    assert.equal((await h.space()).label, '備份 Backup');
    assert.deepEqual(await h.list('/'), []);
    const f = path.join(d, 'f');
    const data = crypto.randomBytes(5 << 20);
    fs.writeFileSync(f, data);
    const r = await run({ src: new LocalFS(), dst: h, sources: [src(f)], destDir: '/' });
    assert.deepEqual([r.fatal, r.copied], [undefined, 1]);
    await assert.rejects(h.format('x'), { code: 'EINVAL' }); // never while mounted
    await h.close();
    assert.match(check(img), /processed successfully/);
    assert.ok(cat(img, '/f').equals(data));
    const boot = fs.readFileSync(img).subarray(0, 512);
    assert.equal(boot.readUInt32LE(28), 2048); // hidden sectors
  });
}

test('which disks may be erased on a Mac', async () => {
  const { macEraseTarget } = require('../src/lib/drives');
  // As on a real iMac: the USB stick is disk0, the system is an APFS container on disk1.
  const mk = (o = {}) => {
    const vol = {
      DeviceIdentifier: 'disk0s1', ParentWholeDisk: 'disk0', VolumeName: 'NO NAME', FilesystemType: 'msdos',
      TotalSize: 61500000000, Internal: false, MountPoint: '/Volumes/NO NAME', WritableVolume: true, ...o.vol,
    };
    const disk = { Internal: false, RemovableMedia: true, VirtualOrPhysical: 'Physical', WritableMedia: true, TotalSize: 61505273856, ...o.disk };
    const parts = o.parts || [{ DeviceIdentifier: 'disk0s1', Content: 'Windows_FAT_32' }];
    const root = { ParentWholeDisk: 'disk2', FilesystemType: 'apfs', APFSContainerReference: 'disk2', APFSPhysicalStores: [{ APFSPhysicalStore: 'disk1s2' }], ...o.root };
    const query = async ([cmd, , what]) => {
      if (cmd === 'info') return { '/': root, disk0s1: vol, disk0: disk }[what];
      if (!what) return { AllDisksAndPartitions: o.all || [] };
      return { WholeDisks: ['disk0'], AllDisksAndPartitions: [{ DeviceIdentifier: 'disk0', Partitions: parts }] };
    };
    return macEraseTarget({ id: 'disk0s1', name: 'NO NAME', size: 61500000000, ...o.drive }, { query });
  };
  assert.deepEqual(await mk(), { whole: 'disk0', size: 61505273856, partitioned: true });
  const no = (o, code) => assert.rejects(mk(o), { code });
  // the system runs from this very external disk, described either way
  await no({ root: { APFSPhysicalStores: [{ APFSPhysicalStore: 'disk0s2' }] } }, 'CANNOT_FORMAT');
  await no({
    root: { APFSPhysicalStores: undefined },
    all: [{ DeviceIdentifier: 'disk2', APFSPhysicalStores: [{ DeviceIdentifier: 'disk0s2' }] }],
  }, 'CANNOT_FORMAT');
  await no({ root: { ParentWholeDisk: 'disk0', FilesystemType: 'hfs', APFSContainerReference: undefined, APFSPhysicalStores: undefined } }, 'CANNOT_FORMAT');
  await no({ root: { APFSPhysicalStores: undefined } }, 'CANNOT_FORMAT'); // cannot tell: refuse
  await no({ disk: { Internal: true, RemovableMedia: false } }, 'CANNOT_FORMAT');
  await no({ disk: { VirtualOrPhysical: 'Virtual' } }, 'CANNOT_FORMAT');
  await no({ disk: { WritableMedia: false } }, 'EROFS');
  await no({ parts: [{ Content: 'Windows_NTFS' }, { Content: 'Apple_APFS' }] }, 'MULTI_PARTITION');
  await no({ drive: { size: 1 } }, 'DRIVE_CHANGED');
  await no({ drive: { name: 'My Passport' } }, 'DRIVE_CHANGED');
});

test('resuming a copy that would not fit twice', linux, async (t) => {
  const d = tmp(t);
  const img = image(d, 32);
  const a = path.join(d, 'a');
  fs.mkdirSync(path.join(a, 'in'), { recursive: true });
  for (const n of ['1', '2', 'in/3', 'in/4']) fs.writeFileSync(path.join(a, n), crypto.randomBytes(5 << 20));
  const h = await open(img, {});
  t.after(() => h.close());
  const base = { src: new LocalFS(), dst: h, sources: [src(a)], destDir: '/' };
  assert.equal((await run(base)).copied, 4);
  await h.removeOne('/a/in/4');
  fs.writeFileSync(path.join(a, '1'), crypto.randomBytes(5 << 20)); // changed since
  fs.utimesSync(path.join(a, '1'), 1e9, 1e9);

  const asked = [];
  const answers = ['rename', 'skip'];
  let last;
  let r = await run({
    ...base,
    onConflict: (q) => { asked.push({ ...q }); return { action: answers.shift(), all: true }; },
    onProgress: (p) => { last = { ...p }; },
  });
  assert.deepEqual([r.fatal, r.copied, r.skipped.length], [undefined, 1, 3]);
  assert.equal(asked.length, 2);
  assert.deepEqual([asked[0].count, asked[0].same, asked[0].short], [3, 2, undefined]);
  assert.equal(asked[1].short.need, 20 << 20);
  assert.equal(last.phase, 'flush');
  assert.equal((await h.list('/a')).length, 3); // nothing was added by the refused choice

  r = await run({ ...base, onConflict: () => ({ action: 'overwrite', all: true }) });
  assert.deepEqual([r.fatal, r.copied], [undefined, 4]);
  // a single answer applies to that file only
  let n = 0;
  r = await run({ ...base, onConflict: () => ({ action: n++ ? 'skip' : 'overwrite', all: false }) });
  assert.deepEqual([n, r.copied, r.skipped.length], [4, 1, 3]);
  // stopping at the question changes nothing
  const ac = new AbortController();
  r = await run({ ...base, signal: ac.signal, onConflict: () => { ac.abort(); return { action: 'skip' }; } });
  assert.deepEqual([r.cancelled, r.copied], [true, 0]);
  // really too large
  fs.writeFileSync(path.join(a, 'big'), Buffer.alloc(25 << 20));
  r = await run(base);
  assert.deepEqual([r.fatal, r.need, r.copied], ['ENOSPC', 25 << 20, 0]);
  await h.close();
  assert.match(check(img), /processed successfully/);
  assert.ok(cat(img, '/a/1').equals(fs.readFileSync(path.join(a, '1'))));
});

test('a copy that is killed leaves only complete files', linux, async (t) => {
  const d = tmp(t);
  fs.chmodSync(d, 0o755);
  const a = path.join(d, 'a');
  fs.mkdirSync(a);
  const files = new Map();
  for (let i = 0; i < 400; i++) {
    const b = crypto.randomBytes(i % 40 === 7 ? 3 << 20 : 100 + i * 37);
    files.set(`f${i}`, b);
    fs.writeFileSync(path.join(a, `f${i}`), b);
  }
  for (const stop of [3, 41, 150, 333]) {
    const sub = path.join(d, `k${stop}`);
    fs.mkdirSync(sub);
    const img = image(sub, 128);
    const h = await open(img, {}, { NTFS_HELPER_TEST_BLOCK: '512' });
    let killed = false;
    const r = await run({
      src: new LocalFS(), dst: h, sources: [src(a)], destDir: '/',
      onProgress: (p) => {
        if (killed || p.phase !== 'copy' || p.files < stop) return;
        killed = true;
        execFileSync('pkill', ['-KILL', '-f', img]);
      },
    });
    assert.equal(r.fatal, 'DISCONNECTED');
    const again = await open(img, { recover: true });
    t.after(() => again.close());
    const list = await again.list('/a');
    assert.ok(list.length >= stop && list.length < 400, `${list.length} files`);
    for (const e of list) {
      assert.ok(files.has(e.name), e.name); // no temporary names either
      const f = await again.openRead(`/a/${e.name}`);
      const parts = [];
      for (let left = f.size; left > 0; left -= parts.at(-1).length) parts.push(await f.read(Math.min(left, 1 << 20)));
      await f.close();
      assert.ok(Buffer.concat(parts).equals(files.get(e.name)), e.name);
    }
    // and the drive is still usable for the rest
    const r2 = await run({
      src: new LocalFS(), dst: again, sources: [src(a)], destDir: '/',
      onConflict: () => ({ action: 'skip', all: true }),
    });
    assert.deepEqual([r2.fatal, r2.failed.length, r2.copied], [undefined, 0, 400 - list.length]);
    await again.close();
    assert.match(check(img), /processed successfully/);
  }
});
