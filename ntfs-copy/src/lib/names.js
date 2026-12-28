'use strict';
// File names must be safe on the destination. This also stops a crafted name
// on a USB drive (such as "../x") from escaping the chosen folder.
const RESERVED = /^(con|prn|aux|nul|com[0-9¹²³]|lpt[0-9¹²³])(\..*)?$/i;

function safeName(name, windows) {
  let s = name;
  if (windows) {
    s = s.normalize('NFC') // macOS may hand out decomposed names
      .replace(/[\u0000-\u001f<>:"/\\|?*]/g, '_')
      .replace(/[. ]+$/, (m) => '_'.repeat(m.length));
    if (RESERVED.test(s)) s = '_' + s;
  } else {
    s = s.replace(/[\u0000/]/g, '_');
  }
  if (s === '' || s === '.' || s === '..') s = '_'.repeat(s.length || 1);
  return s;
}

function numbered(name, n, isDir) {
  const dot = isDir ? -1 : name.lastIndexOf('.');
  return dot > 0 ? `${name.slice(0, dot)} (${n})${name.slice(dot)}` : `${name} (${n})`;
}

// Per-machine clutter that nobody means to copy.
const JUNK = new Set(['.ds_store', '.spotlight-v100', '.trashes', '.fseventsd', '.temporaryitems',
  '$recycle.bin', 'system volume information', 'thumbs.db', 'desktop.ini']);
const isJunk = (name) => JUNK.has(name.toLowerCase()) || name.startsWith('._');

// NTFS labels hold 32 characters, exFAT ones 11.
function labelOk(label, fs) {
  return label === label.trim() && label.length >= 1 && label.length <= (fs === 'NTFS' ? 32 : 11)
    && !/[\u0000-\u001f"*+,./:;<=>?[\\\]|]/.test(label);
}

module.exports = { labelOk, safeName, numbered, isJunk };
