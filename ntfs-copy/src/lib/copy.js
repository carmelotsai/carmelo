'use strict';
const path = require('node:path');
const { safeName, numbered, isJunk } = require('./names');

const CHUNK = 1 << 20;
const FATAL = new Set(['ENOSPC', 'DISCONNECTED', 'EROFS', 'ENXIO', 'ENODEV']);
const cancelled = () => Object.assign(new Error('cancelled'), { code: 'CANCELLED' });

// Lists everything first, so progress and the free-space check are accurate.
async function scan(src, sources, signal, result) {
  const plan = [];
  let bytes = 0;
  let files = 0;
  const walk = async (p, name, st, parent) => {
    if (signal.aborted) throw cancelled();
    if (st.type === 'o') {
      result.skipped.push({ path: p, reason: 'SPECIAL' });
      return;
    }
    const item = { path: p, name, parent, dir: st.type === 'd', size: st.size };
    plan.push(item);
    if (!item.dir) {
      files++;
      bytes += st.size;
      return;
    }
    let list;
    try {
      list = await src.list(p);
    } catch (e) {
      if (FATAL.has(e.code)) throw e;
      result.failed.push({ path: p, code: e.code || 'EIO' });
      return;
    }
    for (const c of list) if (!isJunk(c.name)) await walk(src.join(p, c.name), c.name, c, item);
  };
  for (const s of sources) {
    const st = await src.stat(s.path);
    if (!st) result.failed.push({ path: s.path, code: 'ENOENT' });
    else await walk(s.path, s.name, st, null);
  }
  return { plan, bytes, files };
}

/**
 * Copies sources [{path, name}] from src into destDir on dst.
 * onConflict({name, dir}) -> { action: 'overwrite' | 'skip' | 'rename', all: boolean }
 * Problems with single files are collected; only a full, missing or read-only disk stops the copy.
 */
async function copyAll({ src, dst, sources, destDir, signal, onConflict, onProgress = () => {} }) {
  const result = { copied: 0, bytes: 0, renamed: [], skipped: [], failed: [], cancelled: false };
  let policy = null;
  try {
    if (src.local && dst.local) {
      for (const s of sources) {
        const rel = path.relative(s.path, destDir);
        if (rel === '' || (rel.split(path.sep)[0] !== '..' && !path.isAbsolute(rel))) {
          throw Object.assign(new Error('into itself'), { code: 'INTO_ITSELF' });
        }
        if (path.relative(path.dirname(s.path), destDir) === '') {
          throw Object.assign(new Error('same folder'), { code: 'SAME_FOLDER' });
        }
      }
    }
    onProgress({ phase: 'scan' });
    const { plan, bytes, files } = await scan(src, sources, signal, result);
    if (bytes > (await dst.space(destDir)).free) {
      throw Object.assign(new Error('not enough space'), { code: 'ENOSPC' });
    }

    const prog = { phase: 'copy', bytes: 0, totalBytes: bytes, files: 0, totalFiles: files, name: '' };
    for (const item of plan) {
      if (signal.aborted) throw cancelled();
      const dir = item.parent ? item.parent.dest : destDir;
      if (dir === undefined) continue; // the folder was skipped or could not be created
      prog.name = item.name;
      onProgress(prog);
      const before = prog.bytes;
      try {
        let name = safeName(item.name, dst.windowsNames);
        if (name !== item.name.normalize('NFC') && name !== item.name) {
          result.renamed.push({ path: item.path, to: name });
        }
        let overwrite = false;
        const old = await dst.stat(dst.join(dir, name));
        if (item.dir && old && old.type === 'd') { // merge folders
          item.dest = dst.join(dir, name);
          continue;
        }
        if (old) {
          // A file cannot replace a folder, nor the reverse.
          const canOverwrite = !item.dir && old.type === 'f';
          let action = policy;
          if (!action || (action === 'overwrite' && !canOverwrite)) {
            const a = await onConflict({ name, canOverwrite });
            action = a.action;
            if (a.all) policy = action;
          }
          if (signal.aborted) throw cancelled();
          if (action === 'rename') {
            for (let n = 2; ; n++) {
              const c = numbered(name, n, item.dir);
              if (!await dst.stat(dst.join(dir, c))) { name = c; break; }
            }
          } else if (action === 'overwrite' && canOverwrite) {
            overwrite = true;
          } else {
            result.skipped.push({ path: item.path, reason: 'EXISTS' });
            continue;
          }
        }
        if (item.dir) {
          await dst.mkdir(dir, name);
          item.dest = dst.join(dir, name);
          continue;
        }
        await copyFile(src, dst, item, dir, name, overwrite, signal, (n) => {
          prog.bytes += n;
          onProgress(prog);
        });
        result.copied++;
        result.bytes += prog.bytes - before;
      } catch (e) {
        if (e.code === 'CANCELLED' || FATAL.has(e.code)) throw e;
        result.failed.push({ path: item.path, code: e.code || 'EIO' });
      } finally {
        if (!item.dir) {
          prog.files++;
          prog.bytes = before + item.size; // skipped files count as handled
        }
      }
    }
    onProgress({ phase: 'flush' });
  } catch (e) {
    if (e.code === 'CANCELLED') result.cancelled = true;
    else result.fatal = e.code || 'EIO';
  }
  try {
    await dst.sync();
  } catch (e) {
    result.fatal = result.fatal || e.code || 'EIO';
  }
  return result;
}

async function copyFile(src, dst, item, dir, name, overwrite, signal, onBytes) {
  const r = await src.openRead(item.path);
  try {
    const w = await dst.openWrite(dir, name, r.size, r.mtime, overwrite);
    try {
      for (let left = r.size; left > 0;) {
        if (signal.aborted) throw cancelled();
        const buf = await r.read(Math.min(CHUNK, left));
        if (!buf.length) throw Object.assign(new Error('source changed'), { code: 'CHANGED' });
        await w.write(buf);
        left -= buf.length;
        onBytes(buf.length);
      }
    } catch (e) {
      await w.abort().catch(() => {});
      throw e;
    }
    await w.finish();
  } finally {
    await r.close().catch(() => {});
  }
}

module.exports = { copyAll };
