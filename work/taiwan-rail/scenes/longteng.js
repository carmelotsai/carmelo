// Segment 4 of the round-island film: 龍騰斷橋 Longteng Bridge ruins, 三義 Sanyi. The paper Shay runs along a green
// hillside above a valley where the broken red-brick arches of the old mountain line's bridge stand in a row, white
// tung blossom (油桐花) on the trees and scattered on the ground like snow. It never stops.
//
// PAPER SPEC
// BRIEF    rolling green hills, a valley with a stream, a row of tall brick piers, one arch whole and the rest broken,
//          tung trees heavy with white flowers, petals drifting. Soft, green, a spring day.
// PALETTE  grass #7f9a5a / #6c8a4c, valley #8aa264, stream #8fb0aa, brick #a8573c / #8e4630, tung leaf #5f8a48,
//          blossom #fbf8ee, path #c8b896.
// LIGHT    a soft spring day: warm key, green-grey fill.
// FORMAT   1080x1920, 7 s; segment 4 of 9.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness, MOODS } from '../harness.js';
import { createRailKit } from '../rail-kit.js';
import { runFilm, ease, sightline } from './film.js';

const C = { grass: '#7f9a5a', grassD: '#6c8a4c', valley: '#8aa264', stream: '#8fb0aa', brick: '#a8573c', brickD: '#8e4630', leaf: '#5f8a48', bloom: '#fbf8ee', bed: '#b8ae98' };
const tX = (z) => -4 + z * 0.12 + Math.sin(z * 0.06) * 2.5;
const tDir = (z) => Math.atan2(tX(z + 0.5) - tX(z - 0.5), 1);
const ENGINE_Z = -22, LEN = 7.5;
const RUIN_X = 16;                                     // the ruined bridge crosses the valley along z at x = RUIN_X
const SPRING = { key: '#fff0d6', ki: 3.0, dir: [-0.6, 0.7, 0.42], fill: '#a8bcb0', fi: 0.95, sky: '#eef2ea', skyG: '#7a8a60', si: 0.5, leak: '#4a6a4a',
  post: { exposure: 0.9, tint: [1.0, 1.0, 0.99], saturation: 0.98, haze: '#e4ece0', hazeStart: 30, hazeEnd: 110, hazeAmount: 0.38, vignette: 0.07, vignetteColor: '#1e2a1e' } };
const H = createHarness({
  ground: C.grass, stock: '#f2f2e6',
  bounds: { x0: -70, x1: 80, z0: -90, z1: 40 },
  view: { yaw: 197, pitch: 40, dist: 60, target: [0, 3, -10] },
  moods: { ...MOODS, spring: SPRING }, mood: 'spring',
  lens: { ao: 1.5, aoRadius: 1.8, aoTint: '#24382a', contrast: 1.1, shadowLift: 0.02 },
  roam: true, autoOpen: false, crossTurn: 40,
});
const K = createRailKit(H, { x: tX, dir: tDir, colors: { green: C.leaf } });
const { D, feltBase, popup, standing, card, plan } = K;
let rnd = P2.rng(4401);
const trainS = K.motion({ speed: 3.0, accel: 50, start: 0 });
const inB = sightline(K, tX, tDir, ENGINE_Z, trainS, { t0: 3.5, t1: 7, off: 0.32, dist: 40, pitch: 24, r: 6 });

// ---- the printed ground: hills, the valley and its stream, the line, petals ----------------------------------------
const STREAM = (z) => RUIN_X + 2 + Math.sin(z * 0.08) * 3;
H.printGround(({ g, ppu, X, Z, rnd: gr, washes, torn, band, ribbon, drifts }) => {
  washes([C.grass, C.grassD, '#86a060', C.grass, '#748f50']);
  torn(band((z) => RUIN_X + 2, () => 12), P2.rgba(C.valley, 0.9), 'rgba(236,240,220,0.4)');
  torn(band(STREAM, () => 1.6), C.stream, 'rgba(240,244,240,0.6)');
  torn(band(STREAM, () => 0.7), '#a8c4bc', 'rgba(0,0,0,0)');
  K.printTrack({ g, ppu, X, Z, torn, band, ribbon }, { bed: C.bed, z0: -90, z1: 40 });
  drifts((x, y) => { const q = gr(); if (q < 0.45) { g.fillStyle = P2.rgba(C.bloom, 0.85); g.beginPath(); g.ellipse(x, y, 1.4, 1.0, gr() * 3, 0, 7); g.fill(); } else { g.fillStyle = P2.rgba(q < 0.75 ? '#94ae68' : '#5e7a42', 0.6); g.beginPath(); g.ellipse(x, y, 2.4, 1.3, gr() * 3, 0, 7); g.fill(); } }, { n: 12000, inside: 0.4 });
});

// ---- the ruined bridge: tall brick piers along z, one arch whole, broken arch stubs on the others ------------------
const paintBrick = (P) => { const { box } = P; feltBase(P, C.brick, 0.1);
  P.layer((g) => { const r = P2.rng(7); g.fillStyle = C.brickD; for (let y = box.y0; y < box.y1; y += 0.32) for (let x = box.x0 + ((y * 3) % 2 ? 0 : 0.3); x < box.x1; x += 0.6) if (r() < 0.35) g.fillRect(x, y, 0.5, 0.24); }, C.brickD, { lip: 0.4 });
  P.marks('stripe', { color: '#d8b8a0', alpha: 0.22, size: 0.32 });
  P.layer((g) => { g.fillStyle = '#5f8a48'; const r = P2.rng(9); for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(box.x0 + box.w * r(), box.y0 + box.h * r() * 0.5, 0.4, 0.25, 0, 0, 7); g.fill(); } }, '#5f8a48', { lip: 0.8 });   // creepers
  P.innerShade('#3a140a', { alpha: 0.3, blurPx: 7 }); };
const PIERS = [[-40, 10], [-27, 13], [-14, 14.5], [-1, 15], [12, 13.5], [25, 11]];
const pierTop = (w, d, h, seed) => {                     // a broken top: a jagged card cap on a straight pier
  const r = P2.rng(seed), pts = [[-w / 2, 0], [w / 2, 0]]; for (let i = 0; i <= 6; i++) pts.push([w / 2 - i * w / 6, 0.3 + r() * 1.1]);
  return pts; };
PIERS.forEach(([z, h], k) => {
  const G = new H.THREE.Group(), s = 9000 + k * 13;
  G.add(standing(plan(2.6, 3.6), h, { wall: paintBrick, roof: paintBrick }, s));
  for (const sx of [-1, 1]) G.add(card(pierTop(3.6, 2.6, h, s + sx), paintBrick, s + 2 + sx, { x: sx * 1.3, y: h - 0.05, ry: Math.PI / 2 }));
  popup(null, null, { node: G, height: h + 1, x: RUIN_X, z, yaw: 0, level: true });
});
// the arches between piers, as cards facing -x (the camera side): spans 12 long, an arch cut from each
const archCard = (L, top, rise, broken, seed) => { const r = P2.rng(seed), pts = [];
  pts.push([-L / 2, 0], [L / 2, 0]);
  if (broken) return { pts: [[L / 2, top * 0.45], [L / 2, top], [L / 2 - 1, top - 0.2 - r() * 0.6], [L / 2 - 2, top - 0.5 - r() * 0.8], [L / 2 - 2.9, top - 1.3 - r()], [L / 2 - 2.3, top - 2.4], [L / 2 - 1.2, top - 3.0 - r() * 0.6], [L / 2 - 0.5, top * 0.45 + 0.3]], holes: null };
  const sy = top - rise - 1, ow = L / 2 - 0.5, out = [[-L / 2, 0], [-ow, 0], [-ow, sy]];
  for (let i = 1; i < 18; i++) { const a = Math.PI - Math.PI * i / 18; out.push([Math.cos(a) * ow, sy + Math.sin(a) * rise]); }
  out.push([ow, sy], [ow, 0], [L / 2, 0], [L / 2, top], [-L / 2, top]);
  return { pts: out, holes: null }; };
for (let k = 0; k < PIERS.length - 1; k++) {
  const [z0, h0] = PIERS[k], [z1, h1] = PIERS[k + 1], L = z1 - z0 - 3.6 + 0.4, top = Math.min(h0, h1) - 0.4, whole = k === 2;
  const { pts, holes } = archCard(L, top, Math.min(5.2, L / 2 - 0.6), !whole, 9200 + k);
  const G = new H.THREE.Group(); G.add(card(pts, paintBrick, 9300 + k, { ry: -Math.PI / 2, holes, px: 34 }));
  if (!whole) { const G2 = card(archCard(L, top, 4, true, 9400 + k).pts, paintBrick, 9350 + k, { ry: Math.PI / 2, px: 34 }); G.add(G2); }   // a stub from the other pier too
  popup(null, null, { node: G, height: top, x: RUIN_X, z: (z0 + z1) / 2, yaw: 0, level: true });
}

// ---- the train -----------------------------------------------------------------------------------------------------
{ const z = ENGINE_Z + 17, x = tX(z) - 5.6; K.stationSign('龍騰斷橋', 'Longteng Bridge', x, z, { yaw: tDir(z) + Math.PI + 0.3, scale: 1.25 }); K.clearOfTrain('station sign', x, z, tDir(z) + Math.PI + 0.3, 4.6 * 1.25, 0.4); }
const ENG = K.train(ENGINE_Z, { coaches: 4 });

// ---- tung trees in blossom, hills behind --------------------------------------------------------------------------
const tung = (i) => { const r = P2.rng(501 + i), h = 6.5 + i * 0.8, w = h * 0.9;
  return [P2.roughen(P2.shape.radial(r, { cy: h * 0.62, rx: w / 2, ry: h * 0.36, lobes: 10, depth: 0.16, stalk: { w: w * 0.09, base: 0 } }), r),
    (P) => { const { box } = P, S = Math.min(box.w, box.h); feltBase(P, C.leaf, 0.12);
      P.layer((g) => { g.fillStyle = '#5d4630'; g.fillRect(-box.w * 0.045, box.y0 - 1, box.w * 0.09, box.h * 0.3); }, '#5d4630', { lip: 0.7 });
      P.layer((g) => { const q = P2.rng(77 + i); for (let k = 0; k < 70; k++) { const a = q() * 6.283, rr = Math.sqrt(q()) * S * 0.42; g.fillStyle = k % 4 ? C.bloom : '#f4e6d8'; g.beginPath(); g.arc(Math.cos(a) * rr, box.y0 + box.h * 0.64 + Math.sin(a) * rr * 0.75, S * 0.035, 0, 7); g.fill(); } }, C.bloom, { lip: 0.8, rim: 0.6 });
      P.innerShade(P2.shade(C.leaf, -0.6), { alpha: 0.32, blurPx: 9 }); }]; };
const POOL = {};
const pool = (name, n, make, o = {}) => { POOL[name] = Array.from({ length: n }, (_, i) => { const [pts, paint] = make(i); return { pts, mat: H.printed(pts, paint, { res: 0.8, ...o }) }; }); };
const stamp = (name, x, z, o = {}) => { const v = POOL[name][Math.floor(rnd() * POOL[name].length)]; return popup(v.pts, null, { materials: v.mat, x, z, ...o }); };
pool('tung', 3, tung); pool('green', 3, (i) => K.broadleaf(i));
const placed = [];
const cellSeed = (gx, gz, salt) => (Math.imul(Math.round(gx * 10), 73856093) ^ Math.imul(Math.round(gz * 10), 19349663) ^ Math.imul(salt, 83492791)) >>> 0;
for (let gz = -88; gz <= 38; gz += 4) for (let gx = -66; gx <= 76; gx += 4) {
  rnd = P2.rng(cellSeed(gx, gz, 41));
  const x = gx + (rnd() - 0.5) * 3.4, z = gz + (rnd() - 0.5) * 3.4, d = K.tDist(x, z);
  if (d < 5.5 || inB(x, z) || (Math.abs(x - RUIN_X - 2) < 9 && z > -48 && z < 32) || (x > tX(z) && x < RUIN_X && z > -40 && z < 20 && rnd() < 0.7) || rnd() < 0.3) continue;
  if (placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 3.6)) continue;
  placed.push([x, z]); stamp(rnd() < 0.55 ? 'tung' : 'green', x, z, { scale: 0.75 + rnd() * 0.4, sway: 0.4, yaw: tDir(z) + Math.PI + 0.4 + (rnd() - 0.5) * 0.3 });
}
// far hills: layered green ridges beyond the valley
{ const ridge = (w, h, n, seed) => { const r = P2.rng(seed), p = [[w / 2, 0]]; for (let i = 1; i < n; i++) { const t = i / n; p.push([w / 2 - t * w, h * (0.55 + 0.45 * Math.sin(t * Math.PI * (1.4 + r()) + seed)) * (0.75 + 0.25 * r())]); } p.push([-w / 2, 0]); return p; };
  const hill = (col) => (P) => { feltBase(P, col, 0.08); P.layer((g) => { const { box } = P; const q = P2.rng(5); g.fillStyle = C.bloom; for (let k = 0; k < 60; k++) { g.beginPath(); g.arc(box.x0 + box.w * q(), box.y0 + box.h * q() * 0.7, 0.18, 0, 7); g.fill(); } }, C.bloom, { lip: 0.4 }); P.innerShade(P2.shade(col, -0.4), { alpha: 0.22, blurPx: 10 }); };
  for (const [d, col, hh, seed] of [[64, '#8aa880', 12, 21], [52, '#6f9060', 9, 22]]) for (const z of [-60, -12, 30]) { const h = popup(ridge(54, hh, 12, seed + z), hill(col), { x: d, z, yaw: Math.PI + 0.3, res: 0.5 }); } }

// ---- life: petals falling, a butterfly or two ----------------------------------------------------------------------
const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 4, seed: 44, wind: [0.5, 0.2], box: { w: 34, d: 30, h: 9 } });
life.fallers({ count: 70, colors: [C.bloom, '#f6ece0'], size: [0.14, 0.2], cut: 'petal' });
life.flyers({ count: 6, colors: ['#f2ead6', '#e8c84a'], size: 0.2 });

// ---- the film: 7 s, two shots ----------------------------------------------------------------------------------------
const CUTS = [3.5];
const shot = (t) => {
  if (t < CUTS[0]) { const u = ease(0, CUTS[0], t), z = ENGINE_Z + trainS(t) + 4; const zf = z + 6; return { tgt: [tX(zf) * 0.65 + RUIN_X * 0.35, 4, zf], azim: tDir(zf) + Math.PI + 0.34 - 0.1 * u, pitchDeg: 40 - 3 * u, dist: 74 - 8 * u, deep: true }; }
  const u = ease(CUTS[0], LEN, t), z = ENGINE_Z + trainS(t) - 1; const zf = z + 3; return { tgt: [tX(zf) + 1, 3.0, zf], azim: tDir(zf) + Math.PI + 0.3 - 0.08 * u, pitchDeg: 40, dist: 42, deep: true };
};
runFilm(H, K, { LEN, CUTS, shot, trainS, ENG, ENGINE_Z, steam: { wind: [-1.1, -0.2] }, life, reveal: { z0: ENGINE_Z - 20, z1: ENGINE_Z + 50, start: 0.05, dur: 2.2 } });
