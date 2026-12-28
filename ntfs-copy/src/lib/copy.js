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
    const item = { path: p, name, parent, dir: st.type === 'd', size: st.size, mtime: st.mtime };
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

// Where the sources really are compared with the destination, aliases resolved.
async function relate(src, dst, sources, destDir) {
  if (src !== dst && !(src.local && dst.local)) return false;
  const dest = await (dst.local ? require('node:fs').promises.realpath(destDir) : destDir);
  let same = 0;
  for (const s of sources) {
    const p = await src.canonical(s.path);
    const rel = path.relative(p, dest);
    if (rel === '' || (rel.split(path.sep)[0] !== '..' && !path.isAbsolute(rel))) {
      throw Object.assign(new Error('into itself'), { code: 'INTO_ITSELF' });
    }
    if (path.relative(path.dirname(p), dest) === '') same++;
  }
  return same > 0;
}

// Finds the files that are already at the destination.
async function findExisting(dst, plan, destDir, sameFolder, signal) {
  const found = [];
  for (const item of plan) {
    if (signal.aborted) throw cancelled();
    if (sameFolder && !item.parent) continue; // gets a new name anyway
    const dir = item.parent ? item.parent.there : destDir;
    if (dir === undefined) continue; // its folder does not exist yet
    const p = dst.join(dir, safeName(item.name, dst.windowsNames));
    const old = await dst.stat(p);
    if (!old) continue;
    if (item.dir && old.type === 'd') item.there = p;
    else {
      item.old = old;
      if (!item.dir) found.push(item);
    }
  }
  return found;
}

// Room needed when existing files are treated this way. A replaced file is only
// removed once its successor is complete, so the largest one needs room for both.
function roomFor(files, action) {
  let sum = 0;
  let both = 0;
  for (const { size, old } of files) {
    if (!old) sum += size;
    else if (action === 'rename') sum += size;
    else if (action === 'overwrite' && old.type === 'f') {
      sum += size - old.size;
      both = Math.max(both, old.size);
    }
  }
  return sum + both;
}

/**
 * Copies sources [{path, name}] from src into destDir on dst; with move, sources are removed
 * afterwards, each only once its copy is complete and flushed.
 * onConflict({name, canOverwrite, count, same, short}) -> { action: 'overwrite' | 'skip' | 'rename', all: boolean }
 * The first question comes before anything is copied, with the number of existing files
 * (count), how many of them look identical (same), and, when asked again because the choice
 * does not fit, the room it needs (short).
 * Problems with single files are collected; only a full, missing or read-only disk stops the copy.
 */
async function copyAll({
  src, dst, sources, destDir, signal, onConflict, onProgress = () => {}, move = false,
}) {
  const result = { copied: 0, bytes: 0, moved: 0, renamed: [], skipped: [], failed: [], cancelled: false };
  let policy = null;
  let plan = [];
  try {
    const sameFolder = await relate(src, dst, sources, destDir);
    if (sameFolder && move) return result; // already there
    if (move && src === dst) {
      const rest = [];
      for (const s of sources) {
        if (signal.aborted) throw cancelled();
        try {
          await src.move(s.path, destDir);
          result.moved++;
        } catch (e) {
          if (FATAL.has(e.code)) throw e;
          if (e.code === 'EEXIST' || e.code === 'EXDEV') rest.push(s); // needs a real copy
          else result.failed.push({ path: s.path, code: e.code || 'EIO' });
        }
      }
      sources = rest;
    }
    onProgress({ phase: 'scan' });
    const scanned = await scan(src, sources, signal, result);
    const { bytes, files } = scanned;
    plan = scanned.plan;
    const existing = await findExisting(dst, plan, destDir, sameFolder, signal);
    const all = plan.filter((i) => !i.dir);
    const { free } = await dst.space(destDir);
    const least = roomFor(all, 'skip');
    if (least > free) {
      Object.assign(result, { need: least, free });
      throw Object.assign(new Error('not enough space'), { code: 'ENOSPC' });
    }
    if (existing.length) {
      const [first] = existing;
      const q = {
        name: safeName(first.name, dst.windowsNames),
        canOverwrite: first.old.type === 'f',
        count: existing.length,
        same: existing.filter((i) => i.old.type === 'f' && i.old.size === i.size
          && Math.abs(i.old.mtime - i.mtime) <= 2000).length,
      };
      for (;;) {
        const a = await onConflict(q);
        if (signal.aborted) throw cancelled();
        const need = a.all || existing.length === 1 ? roomFor(all, a.action) : 0;
        if (need > free) { // ask again, nothing has been touched
          q.short = { need, free };
          continue;
        }
        first.answer = a.action;
        if (a.all) policy = a.action;
        break;
      }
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
        if (item.dir && old && old.type === 'd' && !(sameFolder && !item.parent)) { // merge folders
          item.dest = dst.join(dir, name);
          continue;
        }
        if (old) {
          // A file cannot replace a folder, nor the reverse.
          const canOverwrite = !item.dir && old.type === 'f';
          let action = sameFolder && !item.parent ? 'rename' : item.answer || policy; // duplicate in place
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
            item.skipped = true;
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
        item.done = true;
        result.copied++;
        result.bytes += prog.bytes - before;
      } catch (e) {
        if (e.code === 'CANCELLED' || FATAL.has(e.code)) throw e;
        result.failed.push({ path: item.path, code: e.code || 'EIO' });
      } finally {
        if (!item.dir) {
          prog.files++;
          if (item.skipped) prog.totalBytes -= item.size; // keeps speed and time left honest
          else prog.bytes = before + item.size;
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
    return result; // not safely stored: keep every source
  }
  if (move) await removeSources(src, plan, result);
  return result;
}

// Anything that was skipped, failed or appeared meanwhile stays where it is.
async function removeSources(src, plan, result) {
  for (const item of [...plan].reverse()) { // children before their folder
    if (item.dir ? item.dest === undefined : !item.done) continue;
    try {
      if (item.dir) {
        const left = await src.list(item.path);
        if (!left.every((e) => e.type === 'f' && isJunk(e.name))) continue;
        for (const e of left) await src.removeOne(src.join(item.path, e.name));
      }
      await src.removeOne(item.path);
      if (!item.parent) result.moved++;
    } catch (e) {
      result.failed.push({ path: item.path, code: 'NOT_REMOVED' });
    }
  }
  await src.sync().catch(() => {});
}

async function copyFile(src, dst, item, dir, name, overwrite, signal, onBytes) {
  const r = await src.openRead(item.path);
  try {
    const w = await dst.openWrite(dir, name, r.size, r.mtime, overwrite);
    let next = null; // the following chunk is read while this one is written
    try {
      const ahead = (left) => {
        next = left > 0 ? r.read(Math.min(CHUNK, left)) : null;
        if (next) next.catch(() => {}); // reported when awaited
      };
      ahead(r.size);
      for (let left = r.size; left > 0;) {
        if (signal.aborted) throw cancelled();
        const buf = await next;
        if (!buf.length) throw Object.assign(new Error('source changed'), { code: 'CHANGED' });
        left -= buf.length;
        ahead(left);
        await w.write(buf);
        onBytes(buf.length);
      }
    } catch (e) {
      await Promise.resolve(next).catch(() => {});
      await w.abort().catch(() => {});
      throw e;
    }
    await w.finish();
  } finally {
    await r.close().catch(() => {});
  }
}

module.exports = { copyAll };
