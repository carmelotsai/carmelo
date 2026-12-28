'use strict';
// Preview inside the app, for systems without Quick Look. The page can only load the one
// file that is being previewed, through preview://<token>/.
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { Readable } = require('node:stream');

const SCHEME = 'preview';
const TYPES = {
  image: { jpg: 'jpeg', jpeg: 'jpeg', jfif: 'jpeg', png: 'png', gif: 'gif', webp: 'webp', avif: 'avif', bmp: 'bmp', ico: 'x-icon', svg: 'svg+xml' },
  video: { mp4: 'mp4', m4v: 'mp4', mov: 'mp4', webm: 'webm' },
  audio: { mp3: 'mpeg', m4a: 'mp4', aac: 'aac', wav: 'wav', flac: 'flac', ogg: 'ogg', opus: 'ogg' },
};
const TEXT = new Set(['txt', 'md', 'csv', 'tsv', 'log', 'json', 'xml', 'yml', 'yaml', 'ini', 'cfg', 'conf', 'srt', 'vtt',
  'html', 'htm', 'css', 'js', 'ts', 'py', 'c', 'h', 'cpp', 'java', 'sh', 'bat', 'ps1', 'sql', 'tex']);
const TEXT_MAX = 256 * 1024;

let shown = null; // { token, file, type }

function decode(buf) {
  if (buf[0] === 0xff && buf[1] === 0xfe) return new TextDecoder('utf-16le').decode(buf);
  for (const enc of ['utf-8', 'big5']) {
    // stream: a character cut off at the end is not an error
    try { return new TextDecoder(enc, { fatal: true }).decode(buf, { stream: true }); } catch { /* next */ }
  }
  return new TextDecoder('utf-8').decode(buf);
}

async function describe(file) {
  shown = null;
  const ext = path.extname(file).slice(1).toLowerCase();
  if (TEXT.has(ext)) {
    const h = await fs.promises.open(file, 'r');
    try {
      const buf = Buffer.alloc(TEXT_MAX);
      const { bytesRead } = await h.read(buf, 0, TEXT_MAX, 0);
      return { kind: 'text', text: decode(buf.subarray(0, bytesRead)), more: (await h.stat()).size > TEXT_MAX };
    } finally {
      await h.close();
    }
  }
  for (const [kind, types] of Object.entries(TYPES)) {
    if (!Object.hasOwn(types, ext)) continue;
    const token = crypto.randomBytes(16).toString('hex');
    shown = { token, file, type: `${kind}/${types[ext]}` };
    return { kind, url: `${SCHEME}://${token}/` };
  }
  return { kind: 'none' };
}

async function serve(req) {
  const f = shown;
  if (!f || new URL(req.url).hostname !== f.token) return new Response(null, { status: 404 });
  const { size } = await fs.promises.stat(f.file);
  const headers = { 'Content-Type': f.type, 'Accept-Ranges': 'bytes', 'X-Content-Type-Options': 'nosniff' };
  let start = 0;
  let end = size - 1;
  const m = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range') || '');
  if (m) {
    start = Number(m[1]);
    if (m[2]) end = Math.min(end, Number(m[2]));
    if (start > end) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
    headers['Content-Range'] = `bytes ${start}-${end}/${size}`;
  }
  headers['Content-Length'] = String(end - start + 1);
  const body = size ? Readable.toWeb(fs.createReadStream(f.file, { start, end })) : null;
  return new Response(body, { status: m ? 206 : 200, headers });
}

module.exports = { SCHEME, describe, serve, stop: () => { shown = null; } };
