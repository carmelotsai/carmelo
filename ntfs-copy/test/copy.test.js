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
      await h.mount(opts);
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
  assert.equal((await run({ ...o, destDir: d })).fatal, 'SAME_FOLDER');
  fs.writeFileSync(path.join(d, 'a/f'), 'x');
  fs.mkdirSync(path.join(d, 'c'));
  const r = await run({ ...o, destDir: path.join(d, 'c') });
  assert.deepEqual([r.fatal, r.copied], [undefined, 1]);
  assert.equal(fs.readFileSync(path.join(d, 'c/a/f'), 'utf8'), 'x');
});
