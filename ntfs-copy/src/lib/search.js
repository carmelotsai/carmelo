'use strict';
const { isJunk } = require('./names');

const fold = (s) => s.normalize('NFC').toLowerCase();

/**
 * Finds names below dir that contain every word of query, nearest folders first.
 * onFound gets batches of entries with their path and the folder they are in, relative to dir.
 * Returns { found, truncated }. Folders that cannot be read are passed over.
 */
async function search(fs, dir, query, { signal, onFound, limit = 1000 }) {
  const words = fold(query).split(/\s+/).filter(Boolean);
  let found = 0;
  if (!words.length) return { found, truncated: false };
  const queue = [{ path: dir, rel: '' }];
  for (let i = 0; i < queue.length; i++) {
    if (signal.aborted) break;
    const { path, rel } = queue[i];
    queue[i] = null;
    let list;
    try {
      list = await fs.list(path);
    } catch (e) {
      if (e.code === 'DISCONNECTED' || i === 0) throw e;
      continue;
    }
    if (signal.aborted) break;
    const hits = [];
    for (const e of list) {
      if (isJunk(e.name) || e.name.startsWith('.')) continue;
      const p = fs.join(path, e.name);
      if (e.type === 'd') queue.push({ path: p, rel: rel ? `${rel} / ${e.name}` : e.name });
      const n = fold(e.name);
      if (e.type !== 'o' && words.every((w) => n.includes(w))) hits.push({ ...e, path: p, folder: rel });
    }
    if (hits.length) {
      const some = hits.slice(0, limit - found);
      found += some.length;
      onFound(some);
      if (found >= limit) return { found, truncated: true };
    }
  }
  return { found, truncated: false };
}

module.exports = { search };
