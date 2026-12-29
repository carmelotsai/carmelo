'use strict';
// Thumbnails as data URLs, made by the system where it can (Quick Look, Explorer).
const fs = require('node:fs');
const path = require('node:path');
const { nativeImage } = require('electron');

const IMAGES = new Set(['jpg', 'jpeg', 'jfif', 'png', 'gif', 'webp', 'bmp', 'heic', 'heif', 'avif', 'tif', 'tiff',
  'dng', 'cr2', 'cr3', 'nef', 'arw', 'raf', 'orf', 'rw2']);
const OTHERS = new Set(['pdf', 'mp4', 'm4v', 'mov', 'avi', 'mkv', 'webm', 'wmv', 'mts', '3gp']);
const CLEAR = new Set(['png', 'gif', 'webp']); // may be transparent
const MAX = 800;
const cache = new Map(); // key -> data URL or null, least recently used first

const ext = (name) => path.extname(name).slice(1).toLowerCase();
const isImage = (name) => IMAGES.has(ext(name));
const hasThumb = (name) => isImage(name) || OTHERS.has(ext(name));

async function make(file, px) {
  let img;
  if (process.platform === 'linux') { // development only
    img = nativeImage.createFromPath(file);
    const { width, height } = img.getSize();
    if (Math.max(width, height) > px) img = img.resize(width > height ? { width: px } : { height: px });
  } else {
    img = await nativeImage.createThumbnailFromPath(file, { width: px, height: px });
  }
  if (img.isEmpty()) return null;
  return CLEAR.has(ext(file)) ? img.toDataURL()
    : `data:image/jpeg;base64,${img.toJPEG(82).toString('base64')}`;
}

// get() returns { file, temp }: a readable file, and whether to delete it afterwards.
async function thumb(key, px, get) {
  if (cache.has(key)) {
    const v = cache.get(key);
    cache.delete(key);
    cache.set(key, v);
    return v;
  }
  const { file, temp } = await get();
  let v = null;
  try {
    v = await make(file, px);
  } catch { /* the system has no preview for this file */ } finally {
    if (temp) fs.rmSync(file, { force: true });
  }
  cache.set(key, v);
  if (cache.size > MAX) cache.delete(cache.keys().next().value);
  return v;
}

module.exports = { hasThumb, isImage, thumb };
