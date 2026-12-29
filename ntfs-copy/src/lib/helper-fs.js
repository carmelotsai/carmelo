'use strict';
// Talks to native/ntfs-helper, which reads and writes an NTFS partition directly.
const net = require('node:net');
const os = require('node:os');
const fs = require('node:fs');
const path = require('node:path');

const CODES = ['OK', 'EIO', 'ENOENT', 'EEXIST', 'ENOSPC', 'EACCES', 'ENOTDIR', 'EISDIR', 'EINVAL',
  'HIBERNATED', 'UNCLEAN', 'NOTNTFS', 'EROFS', 'UNSUPPORTED', 'DISCONNECTED', 'BACKUP_KEPT'];

const fail = (code, msg) => Object.assign(new Error(msg || code), { code });

const str = (s) => {
  const b = Buffer.from(s, 'utf8');
  if (b.length > 0xffff) throw fail('EINVAL');
  const n = Buffer.alloc(2);
  n.writeUInt16LE(b.length);
  return Buffer.concat([n, b]);
};
const i64 = (v) => {
  const b = Buffer.alloc(8);
  b.writeBigInt64LE(BigInt(Math.trunc(v)));
  return b;
};

class HelperFS {
  // launch(socketPath) starts the helper and returns a promise that settles when it exits.
  static async start(launch, { timeout = 180000 } = {}) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ntfsc-')); // created 0700
    const sockPath = path.join(dir, 's');
    const server = net.createServer();
    let timer;
    try {
      await new Promise((ok, bad) => server.once('error', bad).listen(sockPath, ok));
      const connected = new Promise((ok) => server.once('connection', ok));
      const exited = Promise.resolve(launch(sockPath)).then(
        () => { throw fail('EIO', 'helper exited before connecting'); });
      exited.catch(() => {});
      const late = new Promise((_, bad) => {
        timer = setTimeout(() => bad(fail('ETIMEDOUT', 'helper did not start')), timeout);
      });
      const self = new HelperFS(await Promise.race([connected, exited, late]));
      await self._reply(); // greeting: device opened, or why not
      return self;
    } finally {
      clearTimeout(timer);
      server.close();
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }

  constructor(sock) {
    this.windowsNames = true;
    this.readOnly = false;
    this.local = false;
    this.sock = sock;
    this.chunks = [];
    this.have = 0;
    this.waiting = [];
    this.dead = null;
    this.tail = Promise.resolve();
    sock.on('data', (d) => { this.chunks.push(d); this.have += d.length; this._pump(); });
    sock.on('error', () => this._die());
    sock.on('close', () => this._die());
  }

  _die() {
    this.dead = this.dead || fail('DISCONNECTED', 'helper disconnected');
    for (const w of this.waiting.splice(0)) w.bad(this.dead);
  }

  _pump() {
    while (this.have >= 5) {
      if (this.chunks[0].length < 4) this.chunks = [Buffer.concat(this.chunks)];
      const total = 4 + this.chunks[0].readUInt32LE(0);
      if (this.have < total) return;
      const all = this.chunks.length === 1 ? this.chunks[0] : Buffer.concat(this.chunks);
      this.have -= total;
      this.chunks = this.have ? [all.subarray(total)] : [];
      const w = this.waiting.shift();
      if (!w) return;
      const code = all[4];
      if (code) w.bad(fail(CODES[code] || 'EIO'));
      else w.ok(all.subarray(5, total));
    }
  }

  _reply() {
    return new Promise((ok, bad) => {
      if (this.dead) return bad(this.dead);
      this.waiting.push({ ok, bad });
      this._pump();
    });
  }

  _call(op, ...parts) {
    const run = () => {
      if (this.dead) throw this.dead;
      const len = parts.reduce((n, p) => n + p.length, 1);
      const head = Buffer.alloc(5);
      head.writeUInt32LE(len);
      head.write(op, 4, 'latin1');
      const r = this._reply();
      this.sock.cork();
      this.sock.write(head);
      for (const p of parts) this.sock.write(p);
      this.sock.uncork();
      return r;
    };
    const p = this.tail.then(run);
    this.tail = p.catch(() => {});
    return p;
  }

  // Throws UNCLEAN / HIBERNATED when Windows left the volume in a state that is unsafe to write.
  async mount({ readOnly = false, recover = false } = {}) {
    await this._call('O', Buffer.from([readOnly ? 1 : 0, recover ? 1 : 0]));
    this.readOnly = readOnly;
  }

  // Wipes the partition and creates an empty NTFS; startSector is where the partition begins.
  async format(label, startSector = 0) { await this._call('Z', str(label), i64(startSector)); }

  join(dir, name) { return dir === '/' ? `/${name}` : `${dir}/${name}`; }

  async space() {
    const b = await this._call('I');
    return {
      total: Number(b.readBigUInt64LE(0)),
      free: Number(b.readBigUInt64LE(8)),
      label: b.toString('utf8', 19, 19 + b.readUInt16LE(17)),
    };
  }

  async list(dir) {
    const b = await this._call('L', str(dir));
    const out = [];
    for (let p = 0; p < b.length;) {
      const n = b.readUInt16LE(p + 17);
      out.push({
        type: String.fromCharCode(b[p]),
        size: Number(b.readBigInt64LE(p + 1)),
        mtime: Number(b.readBigInt64LE(p + 9)),
        name: b.toString('utf8', p + 19, p + 19 + n),
      });
      p += 19 + n;
    }
    return out;
  }

  async stat(p) {
    try {
      const b = await this._call('S', str(p));
      return {
        type: String.fromCharCode(b[0]),
        size: Number(b.readBigInt64LE(1)),
        mtime: Number(b.readBigInt64LE(9)),
      };
    } catch (e) {
      if (e.code === 'ENOENT') return null;
      throw e;
    }
  }

  async mkdir(dir, name) { await this._call('M', str(dir), str(name)); }

  async openRead(p) {
    const b = await this._call('R', str(p));
    return {
      size: Number(b.readBigInt64LE(0)),
      mtime: Number(b.readBigInt64LE(8)),
      read: (n) => {
        const a = Buffer.alloc(4);
        a.writeUInt32LE(n);
        return this._call('r', a);
      },
      close: async () => { await this._call('a'); },
    };
  }

  async openWrite(dir, name, size, mtime, overwrite) {
    await this._call('W', str(dir), str(name), i64(size), i64(mtime), Buffer.from([overwrite ? 1 : 0]));
    return {
      write: async (buf) => { await this._call('w', buf); },
      finish: async () => { await this._call('F'); },
      abort: async () => { await this._call('A'); },
    };
  }

  async canonical(p) { return p; }

  // Moves within the volume without copying data. Fails with EEXIST if the name is taken.
  async move(p, destDir) {
    await this._call('N', str(path.posix.dirname(p)), str(path.posix.basename(p)), str(destDir));
  }

  // A file, a link, or an empty folder.
  async removeOne(p) {
    await this._call('D', str(path.posix.dirname(p)), str(path.posix.basename(p)));
  }

  async removeTree(p, signal) {
    const st = await this.stat(p);
    if (!st) throw fail('ENOENT');
    const walk = async (q, type) => {
      if (signal.aborted) throw fail('CANCELLED');
      if (type === 'd') for (const e of await this.list(q)) await walk(this.join(q, e.name), e.type);
      await this.removeOne(q);
    };
    await walk(p, st.type);
  }

  async sync() { await this._call('Y'); }

  // Flushes and unmounts. Safe to call twice.
  async close() {
    if (this.dead) return;
    try {
      await this._call('Q');
    } finally {
      this.dead = this.dead || fail('DISCONNECTED');
      this.sock.end();
    }
  }
}

module.exports = { HelperFS };
