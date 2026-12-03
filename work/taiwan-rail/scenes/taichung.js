// Segment 3 of the round-island film: 台中車站 Taichung Station, raised. The paper Shay runs along the new viaduct into
// the elevated station, a long white curved roof on slender white columns, while below it the old red-brick station
// with its clock tower stands on the street, kept. It never stops.
//
// PAPER SPEC
// BRIEF    a grey concrete viaduct on T piers over the city, the white wave roof of the new station, platforms on both
//          sides; at ground level the 1917 red-brick station with white bands and a clock tower, low city blocks,
//          street trees. Warm late afternoon.
// PALETTE  street #a8a296, concrete #cfcac0, roof white #f4f2ec, brick #b4543a, bands #f0e8d8, slate #4f5a62,
//          city blocks #d8cfc0 #c4b8a6 #e6dccb, trees #6f8f52.
// LIGHT    golden: low warm key, lilac fill.
// FORMAT   1080x1920, 7 s; segment 3 of 9.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { boxFold } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness, MOODS } from '../harness.js';
import { createRailKit } from '../rail-kit.js';
import { runFilm, ease, sightline } from './film.js';

const C = { street: '#a8a296', concrete: '#cfcac0', concreteD: '#a8a298', roof: '#f4f2ec', brick: '#b4543a', band: '#f0e8d8', slate: '#4f5a62', tree: '#6f8f52' };
const tX = () => 0, tDir = () => 0;
const DECK = 4.6, ST0 = -6, ST1 = 26;                 // the deck's top; the station runs from z ST0 to ST1
const ENGINE_Z = -20, LEN = 7.5;
const AFTER = { ...MOODS.golden, dir: [-0.75, 0.5, 0.42], post: { ...MOODS.golden.post, haze: '#ecd2b0', hazeStart: 30, hazeEnd: 110, hazeAmount: 0.35, vignette: 0.08, vignetteColor: '#2a2018' } };
const H = createHarness({
  ground: C.street, stock: '#f4efe4',
  bounds: { x0: -70, x1: 70, z0: -90, z1: 50 },
  view: { yaw: 197, pitch: 40, dist: 60, target: [0, 4, -10] },
  moods: { ...MOODS, after: AFTER }, mood: 'after',
  lens: { ao: 1.4, aoRadius: 1.8, aoTint: '#3a2a20', contrast: 1.1, shadowLift: 0.02 },
  roam: true, autoOpen: false, crossTurn: 40,
});
const K = createRailKit(H, { x: tX, dir: tDir, elev: () => DECK, colors: { green: C.tree } });
const { D, feltBase, popup, standing, card, plan, lying } = K;
let rnd = P2.rng(3301);
const trainS = K.motion({ speed: 3.0, accel: 50, start: 0 });
const inB = sightline(K, tX, tDir, ENGINE_Z, trainS, { t0: 3.5, t1: 7, off: 0.36, dist: 36, pitch: 15, r: 6 });

// ---- the printed ground: city streets in a grid, the plaza before the old station ----------------------------------
const OLD = { x: 17, z: 4 };
H.printGround(({ g, ppu, X, Z, rnd: gr, washes, torn }) => {
  washes([C.street, '#b2ac9e', '#9e988c', C.street]);
  const rect = (x0, z0, x1, z1, col, fr = 'rgba(0,0,0,0)') => torn([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], col, fr);
  rect(-4, -90, 4, 50, '#8e897e');                                                     // the road under the viaduct
  for (let z = -90; z < 50; z += 3) rect(-0.12, z, 0.12, z + 1.5, P2.rgba('#efe8d6', 0.8));
  for (let bx = -70; bx < 70; bx += 16) for (let bz = -90; bz < 50; bz += 14) {        // blocks between the streets
    if (bx < 4 && bx + 16 > -4) continue;
    rect(bx + 2, bz + 2, bx + 14, bz + 12, P2.rgba(['#c8c0b0', '#bdb4a2', '#d2cab8'][Math.floor(gr() * 3)], 0.95), 'rgba(240,234,220,0.4)'); }
  rect(OLD.x - 9, OLD.z - 10, OLD.x - 4, OLD.z + 10, '#d6ccb6', 'rgba(240,234,220,0.5)');   // the plaza before the old station
  for (let k = 0; k < 40; k++) { g.fillStyle = P2.rgba('#efe8d6', 0.55); g.fillRect(X(OLD.x - 8.6 + (k % 5) * 1), Z(OLD.z - 9.5 + Math.floor(k / 5) * 2.4), 0.6 * ppu, 1.6 * ppu); }
});

// ---- paints ---------------------------------------------------------------------------------------------------------
const paintConcrete = (P) => { feltBase(P, C.concrete, 0.08); P.marks('hatch', { color: '#9a948a', alpha: 0.18, size: 0.12 }); P.innerShade('#2a2620', { alpha: 0.26, blurPx: 6 }); };
const paintDeckTop = (P) => { const { box } = P; feltBase(P, '#9a958c', 0.06);
  P.layer((g) => { g.fillStyle = '#6a6258'; for (let y = box.y0 + 0.3; y < box.y1; y += 0.9) g.fillRect(-1.15, y, 2.3, 0.36); }, '#6a6258', { lip: 0.6 });
  P.layer((g) => { g.fillStyle = '#4f4c48'; for (const s of [-1, 1]) g.fillRect(s * 0.62 - 0.08, box.y0 - 1, 0.16, box.h + 2); }, '#4f4c48', { lip: 0.8 }); P.innerShade('#1e1c18', { alpha: 0.18, blurPx: 6 }); };
const paintPlatform = (P) => { const { box } = P; feltBase(P, '#d8d2c6', 0.06); P.layer((g) => { g.fillStyle = '#e8c84a'; const x = box.x0 + box.w * 0.08; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, 0.001); }, '#e8c84a'); P.innerShade('#2a2620', { alpha: 0.2, blurPx: 6 }); };
const paintRoof = (P) => { const { box } = P; feltBase(P, C.roof, 0.06); P.layer((g) => { g.fillStyle = '#dcd8d0'; for (let x = box.x0; x < box.x1; x += box.w / 18) g.fillRect(x, box.y0 - 1, box.w * 0.008, box.h + 2); }, '#dcd8d0', { lip: 0.4 }); P.innerShade('#4a4a52', { alpha: 0.22, blurPx: 8 }); };
const paintWhite = (P) => { feltBase(P, '#f0eee8', 0.06); P.innerShade('#4a4a52', { alpha: 0.22, blurPx: 6 }); };
const paintBrick = (P) => { const { box } = P; feltBase(P, C.brick, 0.08);
  P.marks('stripe', { color: P2.shade(C.brick, -0.2), alpha: 0.25, size: 0.18 });
  P.layer((g) => { g.fillStyle = C.band; for (const t of [0.0, 0.32, 0.62, 0.92]) g.fillRect(box.x0 - 1, box.y0 + box.h * t, box.w + 2, box.h * 0.06); }, C.band, { lip: 0.8 });
  P.layer((g) => { g.fillStyle = '#3a3a3e'; const n = Math.max(2, Math.round(box.w / 1.1)); for (let i = 0; i < n; i++) { const x = box.x0 + box.w * (i + 0.3) / n; D.rect(g, x, box.y0 + box.h * 0.08, box.w * 0.4 / n, box.h * 0.2, 0.05); D.rect(g, x, box.y0 + box.h * 0.4, box.w * 0.4 / n, box.h * 0.18, 0.05); } }, '#3a3a3e', { lip: 0.7 });
  P.layer((g) => { g.fillStyle = C.band; const n = Math.max(2, Math.round(box.w / 1.1)); for (let i = 0; i < n; i++) { const x = box.x0 + box.w * (i + 0.3) / n; g.fillRect(x - 0.05, box.y0 + box.h * 0.28, box.w * 0.4 / n + 0.1, 0.08); g.fillRect(x - 0.05, box.y0 + box.h * 0.58, box.w * 0.4 / n + 0.1, 0.08); } }, C.band, { lip: 0.5 });
  P.innerShade('#3a140a', { alpha: 0.26, blurPx: 7 }); };
const paintSlate = (P) => { feltBase(P, C.slate, 0.1); P.marks('scale', { color: '#3a444a', alpha: 0.4, size: 0.2 }); P.innerShade('#141a1e', { alpha: 0.3, blurPx: 6 }); };
const paintClock = (P) => { const { box } = P; feltBase(P, '#f6f0e0', 0.05); P.draw((g) => { const cx = 0, cy = (box.y0 + box.y1) / 2, R = box.h * 0.45; g.strokeStyle = '#3a3a3e'; g.lineWidth = R * 0.12; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke(); g.lineWidth = R * 0.1; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx, cy + R * 0.7); g.moveTo(cx, cy); g.lineTo(cx + R * 0.5, cy); g.stroke(); }); };

// ---- the viaduct: a slab every 10 units on a T pier ----------------------------------------------------------------
const SPAN = 10;
for (let k = 0, zc = -85; zc < 52; zc += SPAN, k++) {
  const G = new H.THREE.Group(), s = 7000 + k * 31, inSt = zc > ST0 - 4 && zc < ST1 + 4;
  G.add(standing(plan(inSt ? 4.4 : 5.4, SPAN), 0.8, { wall: paintConcrete, roof: paintDeckTop }, s, { y: DECK - 0.8 }));
  G.add(standing(P2.shape.ngon(12, 0.85), DECK - 1.6, { wall: paintConcrete, roof: paintConcrete }, s + 1, { z: SPAN / 2 }));
  G.add(standing(plan(inSt ? 13 : 5.6, 1.4), 0.8, { wall: paintConcrete, roof: paintConcrete }, s + 2, { y: DECK - 1.6, z: SPAN / 2 }));
  if (!inSt) for (const sx of [-1, 1]) G.add(standing(plan(0.2, SPAN), 0.9, { wall: paintConcrete, roof: paintConcrete }, s + 3 + sx, { x: sx * 2.6, y: DECK }));   // parapets
  const h = popup(null, null, { node: G, height: DECK + 1, x: 0, z: zc, yaw: 0, level: true }); K.STANDING.push(h);
}
// the station: two platforms, the white curved roof on columns
{ const L = ST1 - ST0, zc = (ST0 + ST1) / 2, G = new H.THREE.Group();
  for (const sx of [-1, 1]) G.add(standing(plan(3.6, L), 0.9, { wall: paintConcrete, roof: paintPlatform }, 7600 + sx, { x: sx * 4.1, y: DECK - 0.1 }));
  for (const sx of [1]) for (let z = -L / 2 + 2; z <= L / 2 - 2; z += 7) G.add(standing(P2.shape.ngon(10, 0.28), 6.2, { wall: paintWhite, roof: paintWhite }, 7620 + z + sx, { x: sx * 5.0, y: DECK + 0.8, z }));
  const R = 7.2, RISE = 2.6, T = 0.35, N = 16, outer = [], inner = [];
  for (let i = 0; i <= N; i++) { const a = Math.PI * i / N; outer.push([Math.cos(a) * R, Math.sin(a) * RISE]); inner.push([Math.cos(a) * (R - T), Math.sin(a) * (RISE - T)]); }
  const shell = [...outer, ...inner.reverse()];
  for (let i = 0; i < N; i++) {                                         // the curved roof as a row of slats along the arch
    const [ax, ay] = outer[i], [bx, by] = outer[i + 1], w = Math.hypot(bx - ax, by - ay) + 0.06, R2 = new H.THREE.Group();
    R2.add(standing(plan(w, L + 4), T, { wall: paintWhite, roof: paintRoof }, 7650 + i, { z: 0 }));
    R2.position.set((ax + bx) / 2, DECK + 6.9 + (ay + by) / 2, 0); R2.rotation.z = Math.atan2(by - ay, bx - ax) + Math.PI; G.add(R2); }
  const h = popup(null, null, { node: G, height: 14, x: 0, z: zc, yaw: 0, level: true }); K.STANDING.push(h); }

// ---- the train -----------------------------------------------------------------------------------------------------
// the name board on the west platform, up on the viaduct
{ const h = K.stationSign('台中', 'Taichung', -4.6, ST0 + 0.6, { yaw: Math.PI + 0.15, scale: 1.0 }); h.group.position.y = DECK + 0.8; K.STANDING.push(h); }
const ENG = K.train(ENGINE_Z, { coaches: 4 });

// ---- the old red-brick station on the street, facing the viaduct --------------------------------------------------
{ const yaw = -Math.PI / 2;
  popup(null, null, { node: boxFold({ w: 13, d: 4.5, wallH: 4.2, roofH: 1.8, overhang: 0.3, paper: H.paper, seed: 7800, paints: { front: paintBrick, gable: paintBrick, roof: paintSlate }, print: { pxPerUnit: 40 } }), height: 6, x: OLD.x, z: OLD.z, yaw, solid: 4 });
  const T = new H.THREE.Group();
  T.add(standing(plan(2.8, 2.8), 7.4, { wall: paintBrick, roof: paintSlate }, 7810));
  T.add(standing(plan(3.2, 3.2), 0.35, { wall: paintWhite, roof: paintWhite }, 7811, { y: 7.4 }));
  T.add(standing(plan(2.4, 2.4), 2.6, { wall: paintSlate, roof: paintSlate }, 7812, { y: 7.75, roof: 'pyramid', roofH: 2.6 }));
  T.add(card(K.disc(0.75), paintClock, 7813, { y: 5.3, z: 1.46 }));
  popup(null, null, { node: T, height: 12, x: OLD.x - 2.6, z: OLD.z, yaw, level: true }); }

// ---- the city: low blocks, a few taller ones, street trees -----------------------------------------------------------
const paintBlock = (col, seed) => (P) => { const { box } = P; feltBase(P, col, 0.08);
  P.layer((g) => { g.fillStyle = '#54606a'; const r = P2.rng(seed); for (let y = box.y0 + 0.6; y < box.y1 - 0.6; y += 1.3) for (let x = box.x0 + 0.4; x < box.x1 - 0.6; x += 1.1) if (r() < 0.85) D.rect(g, x, y, 0.6, 0.7, 0.04); }, '#54606a', { lip: 0.6 });
  P.innerShade('#2a2620', { alpha: 0.26, blurPx: 7 }); };
const roofFlat = (P) => { feltBase(P, '#b8b0a2', 0.06); P.innerShade('#2a2620', { alpha: 0.2, blurPx: 6 }); };
const cols = ['#e6dccb', '#d8cfc0', '#c4b8a6', '#efe6d4', '#d0c4ae'];
let bk = 0;
for (let bx = -70; bx < 70; bx += 16) for (let bz = -90; bz < 50; bz += 14) {
  if (bx < 4 && bx + 16 > -4) continue;
  for (const [ox, oz] of [[5, 5], [11, 5], [5, 10], [11, 10]]) {
    const x = bx + ox, z = bz + oz;
    rnd = P2.rng(8000 + bk);
    if (Math.hypot(x - OLD.x, z - OLD.z) < 13 || inB(x, z) || Math.abs(x) < 9 || rnd() < 0.2) { bk++; continue; }
    const w = 3.5 + rnd() * 1.5, d = 3.5 + rnd() * 1.5, hh = 3 + rnd() * (Math.abs(x) > 30 ? 12 : 6), col = cols[bk % 5];
    const G = new H.THREE.Group(); G.add(standing(plan(w, d), hh, { wall: paintBlock(col, bk), roof: roofFlat }, 8100 + bk * 3));
    popup(null, null, { node: G, height: hh, x, z, yaw: 0, level: true, res: 0.7 }); bk++;
  }
}
const POOL = [0, 1, 2].map((i) => { const [pts, paint] = K.broadleaf(i); return { pts, mat: H.printed(pts, paint, { res: 0.7 }) }; });
for (let z = -86; z < 48; z += 5) for (const sx of [-1, 1]) { const x = sx * 6.2; rnd = P2.rng(8800 + z * 3 + sx); if (sx < 0 && inB(x, z)) continue; const v = POOL[Math.floor(rnd() * 3)]; popup(v.pts, null, { materials: v.mat, x, z, scale: 0.5 + rnd() * 0.15, sway: 0.3 }); }

// ---- life ----------------------------------------------------------------------------------------------------------
const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 4, seed: 33, wind: [0.4, 0.1], box: { w: 40, d: 34, h: 12 } });
life.flock({ size: 5, every: 6, height: 13, colors: ['#3a3040', '#4a3a44'] });

// ---- the film: 7 s: the viaduct and the old station from the plaza side, then alongside into the new station -------
const CUTS = [3.5];
const shot = (t) => {
  if (t < CUTS[0]) { const u = ease(0, CUTS[0], t), z = ENGINE_Z + trainS(t) - 2; return { tgt: [3, 4, z + 12], azim: Math.PI + 0.3 - 0.1 * u, pitchDeg: 44 - 4 * u, dist: 80 - 8 * u, deep: true }; }
  const u = ease(CUTS[0], LEN, t), z = ENGINE_Z + trainS(t) - 2; return { tgt: [0, 5.6, z + 4], azim: Math.PI + 0.32 - 0.08 * u, pitchDeg: 36, dist: 40, deep: true };
};
runFilm(H, K, { LEN, CUTS, shot, trainS, ENG, ENGINE_Z, steam: { wind: [-1.1, -0.2] }, life, reveal: { z0: ENGINE_Z - 20, z1: ENGINE_Z + 50, start: 0.05, dur: 2.2 } });
