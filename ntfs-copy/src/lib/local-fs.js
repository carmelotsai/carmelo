'use strict';
// Files on any volume the operating system can already read/write.
const fs = require('node:fs');
const fsp = fs.promises;
const path = require('node:path');
const crypto = require('node:crypto');

const kind = (st) => (st.isDirectory() ? 'd' : st.isFile() ? 'f' : 'o');

class LocalFS {
  constructor({ windowsNames = process.platform === 'win32', readOnly = false } = {}) {
    this.windowsNames = windowsNames;
    this.readOnly = readOnly;
    this.local = true;
  }

  join(dir, name) { return path.join(dir, name); }

  async list(dir) {
    const names = await fsp.readdir(dir);
    const out = [];
    for (let i = 0; i < names.length; i += 64) {
      out.push(...await Promise.all(names.slice(i, i + 64).map(async (name) => {
        try {
          const st = await fsp.lstat(path.join(dir, name));
          return { name, type: kind(st), size: st.isFile() ? st.size : 0, mtime: st.mtimeMs };
        } catch {
          return { name, type: 'o', size: 0, mtime: 0 };
        }
      })));
    }
    return out;
  }

  async stat(p) {
    try {
      const st = await fsp.lstat(p);
      return { type: kind(st), size: st.size, mtime: st.mtimeMs };
    } catch (e) {
      if (e.code === 'ENOENT') return null;
      throw e;
    }
  }

  async space(dir) {
    const s = await fsp.statfs(dir);
    return { total: s.blocks * s.bsize, free: s.bavail * s.bsize };
  }

  async mkdir(dir, name) { await fsp.mkdir(path.join(dir, name)); }

  async openRead(p) {
    const h = await fsp.open(p, 'r');
    try {
      const st = await h.stat();
      let pos = 0;
      return {
        size: st.size,
        mtime: st.mtimeMs,
        async read(n) {
          const buf = Buffer.allocUnsafe(n);
          const { bytesRead } = await h.read(buf, 0, n, pos);
          pos += bytesRead;
          return buf.subarray(0, bytesRead);
        },
        close: () => h.close(),
      };
    } catch (e) {
      await h.close();
      throw e;
    }
  }

  // Written under a temporary name and renamed when complete.
  async openWrite(dir, name, size, mtime, overwrite) {
    const target = path.join(dir, name);
    const tmp = path.join(dir, `~ntfscopy-${crypto.randomBytes(6).toString('hex')}.tmp`);
    const h = await fsp.open(tmp, 'wx');
    let open = true;
    const close = async () => { if (open) { open = false; await h.close(); } };
    const abort = async () => {
      await close().catch(() => {});
      await fsp.rm(tmp, { force: true });
    };
    return {
      async write(buf) {
        let off = 0;
        while (off < buf.length) off += (await h.write(buf, off, buf.length - off)).bytesWritten;
      },
      async finish() {
        try {
          await h.sync();
          await h.utimes(new Date(), new Date(mtime)).catch(() => {});
          await close();
          const old = await fsp.lstat(target).catch(() => null);
          if (old && (!overwrite || old.isDirectory())) {
            throw Object.assign(new Error('exists'), { code: 'EEXIST' });
          }
          await fsp.rename(tmp, target);
        } catch (e) {
          await abort();
          throw e;
        }
      },
      abort,
    };
  }

  // Resolves aliases such as "/Volumes/Macintosh HD/Users" for "/Users".
  async canonical(p) {
    const dir = path.dirname(p);
    return dir === p ? fsp.realpath(p) : path.join(await fsp.realpath(dir), path.basename(p));
  }

  async move(p, destDir) {
    const to = path.join(destDir, path.basename(p));
    if (await this.stat(to)) throw Object.assign(new Error('exists'), { code: 'EEXIST' });
    await fsp.rename(p, to);
  }

  async removeOne(p) {
    const st = await fsp.lstat(p);
    await (st.isDirectory() ? fsp.rmdir(p) : fsp.unlink(p));
  }

  async removeTree(p) { await fsp.rm(p, { recursive: true, maxRetries: 3 }); }

  async sync() {}
  async close() {}
}

module.exports = { LocalFS };
