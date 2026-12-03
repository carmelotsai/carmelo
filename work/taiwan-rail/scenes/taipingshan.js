// Stop 2 of the round-island film: 太平山 Taipingshan. The paper Shay runs slowly along an old logging line through
// cypress forest in mist, moss on the sleepers, ferns and great old stumps beside the rails. The film's journey goes
// on: this stop opens already standing (only the first stop unfolds), the train already running.
//
// PAPER SPEC
// BRIEF    a misty high-mountain cypress forest on an old forest railway (the mossy rails of a historic trail), tall
//          blue-green conifers, tree ferns, mossy stumps and rocks, fog drifting low through the trunks. Cool, quiet.
//          The train is the round-island mascot, not the line's real stock: the user's choice.
// SUBJECT  the train coming out of the mist and passing the 太平山 board.
// PALETTE  floor #6f7d5e, moss #6e8a4e #86a060, earth #8a7a5c, sleepers #5d5440, rust #6b5a4a, cypress #4a6650,
//          tree fern #5f7f4a, stump #7a6248, fog #eef2ee.
// LIGHT    the skill's mist preset: soft warm key, teal fill and shadow (#44685c), a far grey-green haze.
// FORMAT   1080x1920, 11 s; segment 2 of 4.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { prismFold, boxFold } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness, MOODS } from '../harness.js';
import { createRailKit } from '../rail-kit.js';
import { polarCameraPos, checkContinuity } from 'papercraft/lib/paper-motion.js';

const C = { floor: '#6f7d5e', moss: '#6e8a4e', mossLight: '#86a060', earth: '#8a7a5c', sleeper: '#5d5440', rust: '#6b5a4a', cypress: '#4a6650', fern: '#5f7f4a', stump: '#7a6248', rock: '#8a8a7c' };
const tX = (z) => -2 + z * 0.18 + Math.sin(z * 0.09) * 3.0 + Math.sin(z * 0.05 + 1) * 2.0;
const tDir = (z) => Math.atan2(tX(z + 0.5) - tX(z - 0.5), 1);
const ENGINE_Z = -20, LEN = 7.5, SIGN_Z = 8;
const LAKE = { x: 6.5, z: -15, rx: 6.2, rz: 4.6 };                 // 翠峰湖 Cuifeng Lake: opens up beside the line behind the train in shot B
const inLake = (x, z, m = 1.6) => ((x - LAKE.x) / (LAKE.rx * m)) ** 2 + ((z - LAKE.z) / (LAKE.rz * m)) ** 2 < 1;
const BONG_SIDE = 4.3;                                                 // the 蹦蹦車's narrow line beside the main one
const onBong = (x, z) => { const o = x - tX(z); return o > BONG_SIDE - 1.7 && o < BONG_SIDE + 1.7; };

const MIST = { key: '#f8e2b6', ki: 2.3, dir: [-0.6, 0.85, 0.45], fill: '#62857f', fi: 1.1, sky: '#c9d6d0', skyG: '#4e6058', si: 0.75, leak: '#44685c',
  post: { exposure: 0.92, tint: [1.0, 1.0, 1.0], saturation: 0.86, haze: '#a9b8b0', hazeStart: 14, hazeEnd: 62, hazeAmount: 0.55, vignette: 0.08, vignetteColor: '#1c2a24' } };
const H = createHarness({
  ground: C.floor, stock: '#eef0e6',
  bounds: { x0: -60, x1: 60, z0: -80, z1: 36 },
  view: { yaw: -70, pitch: 46, dist: 60, target: [tX(-10), 2, -10] },
  moods: { ...MOODS, mist: MIST }, mood: 'mist',
  lens: { ao: 1.6, aoRadius: 1.8, aoTint: '#24382e', contrast: 1.12, shadowLift: 0.02 },
  roam: true, autoOpen: false, crossTurn: 40,
});
const K = createRailKit(H, { x: tX, dir: tDir, colors: { conifer: C.cypress } });
K.stationSign = () => null;   // the place names are captions now
const { D, feltBase, tPt, popup } = K;
let rnd = P2.rng(4411);

// ---- the printed floor: moss and needle litter, the old line with moss between its sleepers --------------------
H.printGround(({ g, ppu, X, Z, rnd: gr, washes, torn, band, ribbon, drifts }) => {
  washes([C.floor, C.moss, '#7a8866', C.floor, '#66765a']);
  torn(band(tX, () => 1.9), P2.rgba(C.earth, 0.75), 'rgba(220,226,210,0.35)');       // the old trackbed, worn earth
  { const pts = []; for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2; pts.push([LAKE.x + Math.cos(a) * LAKE.rx * (1 + 0.08 * Math.sin(a * 3)), LAKE.z + Math.sin(a) * LAKE.rz * (1 + 0.06 * Math.cos(a * 5))]); }
    torn(pts, '#4f8a86', 'rgba(220,232,226,0.6)');
    const inner = pts.map(([x, z]) => [LAKE.x + (x - LAKE.x) * 0.7, LAKE.z + (z - LAKE.z) * 0.7]); torn(inner, '#5f9c96', 'rgba(0,0,0,0)');
    for (let k = 0; k < 26; k++) { const x = LAKE.x - LAKE.rx * 0.8 + gr() * LAKE.rx * 1.6, z = LAKE.z - LAKE.rz * 0.6 + gr() * LAKE.rz * 1.2;     // still-water glints and the far shore's cypress reflected
      if (((x - LAKE.x) / LAKE.rx) ** 2 + ((z - LAKE.z) / LAKE.rz) ** 2 > 0.7) continue;
      if (k % 3) { g.strokeStyle = P2.rgba('#e6f0ea', 0.55); g.lineWidth = 0.08 * ppu; g.beginPath(); g.moveTo(X(x) - 0.6 * ppu, Z(z)); g.lineTo(X(x) + 0.6 * ppu, Z(z)); g.stroke(); }
      else { g.fillStyle = P2.rgba('#2f5a50', 0.45); g.beginPath(); g.moveTo(X(x), Z(z)); g.lineTo(X(x) - 0.5 * ppu, Z(z) - 1.6 * ppu); g.lineTo(X(x) + 0.5 * ppu, Z(z) - 1.6 * ppu); g.closePath(); g.fill(); } } }
  torn(band((z) => tX(z) + BONG_SIDE, () => 1.1), P2.rgba(C.earth, 0.7), 'rgba(220,226,210,0.3)');
  for (let z = -80; z < 36; z += 0.7) { g.fillStyle = P2.rgba(C.sleeper, 0.8); g.fillRect(X(tX(z) + BONG_SIDE) - 0.6 * ppu, Z(z) - 0.1 * ppu, 1.2 * ppu, 0.2 * ppu); }
  for (const q of [-1, 1]) ribbon((z) => tX(z) + BONG_SIDE + q * 0.36, 0.09, P2.rgba(C.rust, 0.9), undefined, undefined, 0.02);
  for (let z = -80; z < 36; z += 1.0) {
    const a = tDir(z); g.save(); g.translate(X(tX(z)), Z(z)); g.rotate(-a);
    g.fillStyle = P2.rgba(C.sleeper, 0.85); g.fillRect(-1.15 * ppu, -0.2 * ppu, 2.3 * ppu, 0.4 * ppu);
    g.fillStyle = P2.rgba(C.mossLight, 0.55); for (let q = 0; q < 3; q++) { g.beginPath(); g.ellipse((gr() - 0.5) * 2 * ppu, (gr() - 0.5) * 0.3 * ppu, (0.15 + gr() * 0.2) * ppu, 0.1 * ppu, 0, 0, 7); g.fill(); }   // moss on the sleeper
    g.restore();
  }
  for (const s of [-1, 1]) { ribbon((z) => tX(z) + s * 0.62, 0.16, P2.rgba(C.rust, 0.9), undefined, undefined, 0.02); ribbon((z) => tX(z) + s * 0.62 - 0.03, 0.05, P2.rgba('#a8988a', 0.7), undefined, undefined, 0.02); }
  drifts((x, y) => { const q = gr(); if (q < 0.55) { g.fillStyle = P2.rgba(gr() < 0.5 ? C.mossLight : '#9aae6e', 0.7); g.beginPath(); g.ellipse(x, y, 2.6, 1.6, gr() * 3, 0, 7); g.fill(); } else if (q < 0.85) { g.strokeStyle = P2.rgba('#5a4a36', 0.55); g.lineWidth = 1.3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (gr() - 0.5) * 5, y + (gr() - 0.5) * 5); g.stroke(); } else { g.fillStyle = P2.rgba('#b09a6a', 0.6); g.beginPath(); g.ellipse(x, y, 2, 1, gr() * 3, 0, 7); g.fill(); } }, { n: 9000, inside: 0.5 });
});

// ---- the forest pieces -------------------------------------------------------------------------------------------
// a tree fern: a fan of fat fronds on a short shaggy trunk
const treeFern = (i) => [P2.fromDrawing((g) => { D.rect(g, -0.14, 0, 0.28, 1.4, 0.06); for (let k = 0; k < 7; k++) { const a = -1.25 + k * 0.42, l = 1.5 - Math.abs(a) * 0.3, ca = Math.cos(a), sa = Math.sin(a); D.poly(g, [[-0.1, 1.35], [0.1, 1.35], [sa * l * 0.6 - ca * 0.2, 1.4 + ca * l * 0.6 + sa * 0.2], [sa * l, 1.4 + ca * l], [sa * l * 0.6 + ca * 0.2, 1.4 + ca * l * 0.6 - sa * 0.2]]); } }, { w: 3.6, h: 3.2, name: 'tree fern' }).map(([x, y]) => [x * 1.5, y * 1.5]),
  (P) => { const { box } = P; feltBase(P, C.fern, 0.12); P.layer((g) => { g.strokeStyle = P2.shade(C.fern, -0.25); g.lineWidth = box.h * 0.018; for (let k = 0; k < 7; k++) { const a = -1.25 + k * 0.42; g.beginPath(); g.moveTo(0, box.y0 + box.h * 0.44); g.lineTo(Math.sin(a) * box.h * 0.46, box.y0 + box.h * 0.44 + Math.cos(a) * box.h * 0.46); g.stroke(); } }, P2.shade(C.fern, -0.25), { lip: 0.6 }); P.marks('tick', { color: P2.shade(C.fern, 0.2), alpha: 0.4, size: 0.04, angle: 0.8 }); P.layer((g) => { g.fillStyle = '#5a4630'; g.fillRect(-box.w * 0.04, box.y0 - 1, box.w * 0.08, box.h * 0.44); }, '#5a4630', { lip: 0.6 }); P.innerShade('#1c2a1c', { alpha: 0.32, blurPx: 7 }); }];
const fern = (i) => { const r = P2.rng(51 + i); return [P2.shape.mound(r, { w: 2.2 + i * 0.4, h: 1.2, lobes: 9, depth: 0.45 }),
  (P) => { const { box } = P, col = i % 2 ? C.mossLight : C.fern; feltBase(P, col, 0.12); P.layer((g) => { g.fillStyle = P2.shade(col, -0.24); for (let k = 0; k < 7; k++) { const a = 0.4 + k / 7 * 2.3, l = box.h * 0.95; P2.fillLimb(g, box.x0 + box.w * 0.5, box.y0, box.x0 + box.w * 0.5 + Math.cos(a) * l * 0.5, box.y0 + box.h * 0.5, box.x0 + box.w * 0.5 + Math.cos(a) * l, box.y0 + Math.sin(a) * l * 0.8, box.h * 0.06, box.h * 0.02); } }, P2.shade(col, -0.24), { lip: 0.8 }); P.innerShade(P2.shade(col, -0.6), { alpha: 0.3, blurPx: 6 }); }]; };
const mossRock = (i) => { const r = P2.rng(71 + i); return [P2.roughen(P2.shape.mound(r, { w: 2.4 + i * 0.5, h: 1.3, lobes: 4, depth: 0.1 }), r),
  (P) => { const { box } = P; feltBase(P, C.rock, 0.12); P.layer((g) => { g.fillStyle = '#6e6e62'; g.beginPath(); g.moveTo(box.x0 + box.w * 0.5, box.y1); g.lineTo(box.x1, box.y0); g.lineTo(box.x0 + box.w * 0.45, box.y0); g.closePath(); g.fill(); }, '#6e6e62', { lip: 0.7 }); P.layer((g) => { g.fillStyle = C.mossLight; g.beginPath(); g.ellipse(box.x0 + box.w * 0.45, box.y1 - box.h * 0.12, box.w * 0.42, box.h * 0.22, 0, 0, 7); g.fill(); }, C.mossLight, { lip: 1 }); P.innerShade('#22261e', { alpha: 0.3, blurPx: 7 }); }]; };
const paintStumpWall = (P) => { const { box } = P; feltBase(P, C.stump, 0.12); P.marks('stripe', { color: P2.shade(C.stump, -0.28), alpha: 0.4, size: 0.08, angle: Math.PI / 2 }); P.layer((g) => { g.fillStyle = C.moss; g.beginPath(); g.moveTo(box.x0 - 1, box.y1); for (let k = 0; k <= 8; k++) g.lineTo(box.x0 + box.w * k / 8, box.y1 - box.h * (0.18 + 0.12 * Math.sin(k * 1.7))); g.lineTo(box.x1 + 1, box.y1); g.closePath(); g.fill(); }, C.moss, { lip: 1 }); P.innerShade('#1e1a12', { alpha: 0.32, blurPx: 7 }); };
const paintStumpTop = (P) => { const { box } = P, R = Math.min(box.w, box.h) / 2; feltBase(P, '#a08660', 0.1); P.draw((g) => { g.strokeStyle = P2.rgba('#6e5a3e', 0.6); g.lineWidth = Math.max(1.6 * P.px, R * 0.04); for (let k = 1; k < 6; k++) { g.beginPath(); g.arc(0, 0, R * k / 6, 0, 7); g.stroke(); } }); P.layer((g) => { g.fillStyle = C.mossLight; g.beginPath(); g.ellipse(-R * 0.3, R * 0.2, R * 0.5, R * 0.35, 0.4, 0, 7); g.fill(); }, C.mossLight, { lip: 1 }); P.innerShade('#2a2418', { alpha: 0.28, blurPx: 6 }); };
function stump(x, z, r = 1.6, h = 1.5, seed = 1) {
  return popup(null, null, { node: prismFold(P2.shape.ngon(11, r), { h, roof: 'flat', paper: H.paper, seed, center: true, paints: { wall: paintStumpWall, roof: paintStumpTop }, print: { pxPerUnit: 40 } }), height: h, x, z, yaw: rnd() * 2, solid: r });
}

// ---- build ---------------------------------------------------------------------------------------------------------
const ENG = K.train(ENGINE_Z, { coaches: 4 });
const POOL = {};
const pool = (name, n, make, o = {}) => { POOL[name] = Array.from({ length: n }, (_, i) => { const [pts, paint] = make(i); return { pts, mat: H.printed(pts, paint, { res: 0.85, ...o }) }; }); };
const stamp = (name, x, z, o = {}) => { const v = POOL[name][Math.floor(rnd() * POOL[name].length)]; return popup(v.pts, null, { materials: v.mat, x, z, ...o }); };
pool('cypress', 3, K.conifer, { cross: true }); pool('treeFern', 2, treeFern); pool('fern', 3, fern); pool('rock', 2, mossRock);
const SIGN_SIDE = -4.8, signYaw = tDir(SIGN_Z) - 0.9;
const SIGHT = (() => { const [sx, sz] = tPt(SIGN_Z, -1.8); return { x0: sx, z0: sz, x1: sx + Math.sin(signYaw) * 30, z1: sz + Math.cos(signYaw) * 30 }; })();
const inSight = (x, z) => { const { x0, z0, x1, z1 } = SIGHT, dx = x1 - x0, dz = z1 - z0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (z - z0) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - x0 - dx * t, z - z0 - dz * t) < 6.5; };
const SPEED = 2.6, OFF = 0.36, DIST = 42, PITCH = 40;
const inShotB = (x, z) => {   // the side-truck camera's sightline to the train (shot B, 4-8 s): nothing tall in it
  for (let t = 3.5; t <= 7; t += 0.5) { const zt = ENGINE_Z + SPEED * t + 0.3, a = tDir(zt) - Math.PI / 2 + OFF, h = DIST * Math.cos(PITCH * Math.PI / 180);
    const x0 = tX(zt), z0 = zt, dx = Math.sin(a) * h, dz = Math.cos(a) * h, u = Math.max(0, Math.min(1, ((x - x0) * dx + (z - z0) * dz) / (h * h)));
    if (Math.hypot(x - x0 - dx * u, z - z0 - dz * u) < 5.5) return true; }
  return false; };
const placed = [];
const cellSeed = (gx, gz, salt) => (Math.imul(Math.round(gx * 10), 73856093) ^ Math.imul(Math.round(gz * 10), 19349663) ^ Math.imul(salt, 83492791)) >>> 0;
for (let gz = -78; gz <= 34; gz += 3.6) for (let gx = -56; gx <= 56; gx += 3.6) {          // tall cypress, close and dense
  rnd = P2.rng(cellSeed(gx, gz, 11));
  const x = gx + (rnd() - 0.5) * 3, z = gz + (rnd() - 0.5) * 3, d = K.tDist(x, z);
  if (d < 6.2 || d > 34 || inSight(x, z) || inShotB(x, z) || inLake(x, z) || onBong(x, z) || placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 3.8)) continue;
  placed.push([x, z]);
  if (rnd() < 0.78) stamp('cypress', x, z, { cross: true, sway: 0.3, scale: 1.15 + rnd() * 0.45 });
  else stamp('treeFern', x, z, { sway: 0.5, scale: 1.0 + rnd() * 0.3 });
}
for (let k = 0; k < 7; k++) {                                          // the great old stumps, the forest's logging past
  rnd = P2.rng(900 + k);
  const z = -60 + k * 13 + (rnd() - 0.5) * 4, side = k % 2 ? 1 : -1, [x, zz] = tPt(z, side * (6 + rnd() * 4));
  if (inSight(x, zz) || inLake(x, zz) || onBong(x, zz)) continue;
  stump(x, zz, 1.4 + rnd() * 0.8, 1.2 + rnd() * 0.8, 4400 + k); placed.push([x, zz]);
}
for (let gz = -76; gz <= 32; gz += 2.2) for (let gx = -30; gx <= 30; gx += 2.2) {          // ferns and mossy rocks underfoot
  rnd = P2.rng(cellSeed(gx, gz, 53));
  const x = gx + (rnd() - 0.5) * 1.8, z = gz + (rnd() - 0.5) * 1.8, d = K.tDist(x, z);
  if (d < 2.7 || d > 22 || rnd() < 0.35 || inLake(x, z, 1.02) || onBong(x, z) || placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 2.0) || (inSight(x, z) && d < 5)) continue;
  placed.push([x, z]);
  stamp(rnd() < 0.75 ? 'fern' : 'rock', x, z, { yaw: -1.1 + (rnd() - 0.5) * 0.7, scale: 0.7 + rnd() * 0.5, sway: 0.4 });
}
{ const [x, z] = tPt(SIGN_Z, SIGN_SIDE); K.stationSign('太平山', 'Taipingshan', x, z, { yaw: signYaw, scale: 1.25 }); K.clearOfTrain('station sign', x, z, signYaw, 4.6 * 1.25, 0.4); }
// 翠峰湖's name board on the near shore, turned to the shot-A camera
{ const x = LAKE.x - 0.72 * LAKE.rx * 0.75, z = LAKE.z + 0.69 * LAKE.rx * 0.75; K.stationSign('翠峰湖', 'Cuifeng Lake', x, z, { yaw: tDir(-7) - Math.PI / 2 + 0.36, scale: 0.9, seed: 9300 }); }
// 太平山莊, the mountain lodge: a long wooden house with a green roof, the backdrop of the station board
{ const [bx, bz] = tPt(SIGN_Z, -1.8), x = bx - Math.sin(signYaw) * 12, z = bz - Math.cos(signYaw) * 12, yaw = tDir(z);
  const paintLodge = (P) => { const { box } = P; feltBase(P, '#c9b48e', 0.08); P.layer((g) => { g.fillStyle = '#7a5a3a'; for (let k = 0; k < 5; k++) D.rect(g, box.x0 + box.w * (0.08 + k * 0.18), box.y0 + box.h * 0.35, box.w * 0.1, box.h * 0.32, box.w * 0.01); g.fillStyle = '#ffd890'; for (let k = 0; k < 5; k++) D.rect(g, box.x0 + box.w * (0.095 + k * 0.18), box.y0 + box.h * 0.38, box.w * 0.07, box.h * 0.26, box.w * 0.01); }, '#7a5a3a', { lip: 0.8 }); P.marks('stripe', { color: '#8a7050', alpha: 0.25, size: 0.06 }); P.innerShade('#2a2a1e', { alpha: 0.26, blurPx: 8 }); };
  const paintGreenRoof = (P) => { feltBase(P, '#4f7a5a', 0.1); P.marks('stripe', { color: '#2f5040', alpha: 0.4, size: 0.1 }); P.innerShade('#142018', { alpha: 0.3, blurPx: 7 }); };
  popup(null, null, { node: boxFold({ w: 9, d: 4, wallH: 2.8, roofH: 1.6, overhang: 0.4, paper: H.paper, seed: 4650, paints: { front: paintLodge, gable: paintLodge, roof: paintGreenRoof }, print: { pxPerUnit: 40 } }), height: 4.4, x, z, yaw, solid: 4 });
  K.clearOfTrain('lodge', x, z, yaw, 9.8, 4.8); }
// the 蹦蹦車 (the little "bong-bong" train): a yellow cab and two open green cars on their own narrow line
const BONG = [];
{ const green = (P) => { feltBase(P, '#3f7a4e', 0.1); P.layer((g) => { const { box } = P; g.fillStyle = '#e8c84a'; g.fillRect(box.x0 - 1, box.y0 + box.h * 0.75, box.w + 2, box.h * 0.1); }, '#e8c84a', { lip: 0.6 }); P.innerShade('#142018', { alpha: 0.28, blurPx: 6 }); };
  const yellow = (P) => { feltBase(P, '#e2b83e', 0.1); P.layer((g) => { const { box } = P; g.fillStyle = '#3a4a50'; g.fillRect(box.x0 + box.w * 0.15, box.y0 + box.h * 0.45, box.w * 0.7, box.h * 0.3); }, '#3a4a50', { lip: 0.6 }); P.innerShade('#3a2a10', { alpha: 0.28, blurPx: 6 }); };
  const dark = (P) => { feltBase(P, '#3a3a34', 0.08); P.innerShade('#101010', { alpha: 0.3, blurPx: 5 }); };
  const cream = (P) => { feltBase(P, '#efe6d0', 0.06); P.innerShade('#4a4030', { alpha: 0.24, blurPx: 6 }); };
  const wheel = (P) => { feltBase(P, '#2e2c28', 0.08); };
  const car = (k, cab) => { const G = new H.THREE.Group();
    G.add(K.standing(K.plan(1.2, 2.3), cab ? 1.5 : 0.75, { wall: cab ? yellow : green, roof: dark }, 4700 + k * 11, { y: 0.32 }));
    if (!cab) for (const [px, pz] of [[-0.55, -1.05], [0.55, -1.05], [-0.55, 1.05], [0.55, 1.05]]) G.add(K.standing(K.plan(0.09, 0.09), 1.05, { wall: dark, roof: dark }, 4720 + k, { x: px, z: pz, y: 1.07 }));
    G.add(K.standing(K.plan(1.45, 2.6), 0.12, { wall: cream, roof: cream }, 4740 + k * 3, { y: cab ? 1.82 : 2.1 }));
    for (const [px, pz] of [[-0.62, -0.7], [0.62, -0.7], [-0.62, 0.7], [0.62, 0.7]]) G.add(K.card(K.disc(0.2), wheel, 4760 + k, { x: px, y: 0.02, z: pz, ry: Math.PI / 2 }));
    return G; };
  for (let k = 0; k < 3; k++) { const z = 0, [x] = tPt(z, BONG_SIDE), h = popup(null, null, { node: car(k, k === 0), height: 2.4, x, z, yaw: 0, level: true });
    BONG.push({ h, y: h.group.position.y, off: k * 2.9 }); K.STANDING.push(h); } }
const BONG_Z0 = ENGINE_Z + 15, BONG_V = 1.9;
const placeBong = (t) => { for (const b of BONG) { const z = BONG_Z0 - BONG_V * t + b.off; b.h.group.position.set(tX(z) + BONG_SIDE, b.y, z); b.h.group.rotation.y = tDir(z) + Math.PI; } };

// ---- the tunnel the train comes out of (from Taipei, under the mountains): a stone portal in a wooded hill ---------
{ const PZ = ENGINE_Z + 0.6, yaw = tDir(PZ);
  const paintHill = (P) => { feltBase(P, '#4f6a4a', 0.12); P.marks('tick', { color: '#3a5038', alpha: 0.5, size: 0.08, angle: 0.4 }); P.layer((g) => { const { box } = P; const q = P2.rng(3); g.fillStyle = C.mossLight; for (let k = 0; k < 30; k++) { g.beginPath(); g.ellipse(box.x0 + box.w * q(), box.y0 + box.h * q(), 0.5, 0.3, 0, 0, 7); g.fill(); } }, C.mossLight, { lip: 0.6 }); P.innerShade('#142018', { alpha: 0.32, blurPx: 8 }); };
  for (let k = 0; k < 9; k++) { const len = 9, zc = PZ - 7.9 - k * 6, G = new H.THREE.Group();
    G.add(K.standing(P2.shape.ngon(12, 7.5 + (k % 3) * 0.6), 4.2 - (k % 2) * 0.6, { wall: paintHill, roof: paintHill }, 4900 + k * 5, { roof: 'pyramid', roofH: 3.6 + (k % 2) }));
    const h = popup(null, null, { node: G, height: 8, x: tX(zc), z: zc, yaw: tDir(zc), level: true }); K.STANDING.push(h); }
  const W = 8.4, HT = 7.4, ow = 2.0, sy = 3.4, out = [[-W / 2, 0], [-ow, 0], [-ow, sy]];
  for (let i = 1; i < 16; i++) { const a = Math.PI - Math.PI * i / 16; out.push([Math.cos(a) * ow, sy + Math.sin(a) * 2.1]); }
  out.push([ow, sy], [ow, 0], [W / 2, 0], [W / 2, HT - 0.6], [W / 4, HT], [-W / 4, HT], [-W / 2, HT - 0.6]);
  const paintStone = (P) => { const { box } = P; feltBase(P, '#8a8a7c', 0.1); P.layer((g) => { g.fillStyle = '#6e6e62'; for (let y = box.y0; y < box.y1; y += 0.7) for (let x = box.x0 + ((Math.round(y / 0.7)) % 2) * 0.6; x < box.x1; x += 1.2) g.fillRect(x, y, 1.12, 0.05); }, '#6e6e62', { lip: 0.4 }); P.layer((g) => { g.fillStyle = C.moss; const q = P2.rng(8); for (let k = 0; k < 14; k++) { g.beginPath(); g.ellipse(box.x0 + box.w * q(), box.y1 - box.h * q() * 0.4, 0.5, 0.25, 0, 0, 7); g.fill(); } }, C.moss, { lip: 0.8 }); P.innerShade('#1e2018', { alpha: 0.3, blurPx: 7 }); };
  const G = new H.THREE.Group(); G.add(K.card(out, paintStone, 4990, {}));
  const h = popup(null, null, { node: G, height: HT, x: tX(PZ), z: PZ + 0.05, yaw, level: true }); K.STANDING.push(h); }

// ---- life: fog drifting low through the trunks, a few falling needles ---------------------------------------------
const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 31, wind: [0.7, -0.4], box: { w: 30, d: 30, h: 8 } });
life.mist({ count: 12, size: [5.5, 8.5], y: 0.55, alpha: 0.2, drift: 0.18, color: '#eef2ee' });
life.mist({ count: 8, size: [7, 10], y: 1.6, alpha: 0.12, drift: 0.12, color: '#f2f5f2' });

// ---- the film: 11 s, three shots, the train already running -------------------------------------------------------
const trainS = K.motion({ speed: 2.6, accel: 50, start: 0 });
const STEAM = K.makeSteam(ENG, ENGINE_Z, trainS, { wind: [0.18, -0.1] });
const ease = (a, b, t) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
const CUTS = [3.5, 99];
const shot = (t) => {
  if (t < CUTS[0]) { const u = ease(0, CUTS[0], t), z = ENGINE_Z + trainS(t) + 2; return { tgt: [tX(z), 2.4, z], azim: tDir(z) - 1.25 + 0.1 * u, pitchDeg: 44 - 3 * u, dist: 70 - 12 * u }; }
  if (t < CUTS[1]) { const u = ease(CUTS[0], LEN, t), z = ENGINE_Z + trainS(t) + 0.3; return { tgt: [tX(z), 2.2, z], azim: tDir(z) - Math.PI / 2 + 0.36 - 0.1 * u, pitchDeg: 40, dist: 42 }; }
  const u = ease(CUTS[1], LEN, t), [sx, sz] = tPt(SIGN_Z, -1.8); return { tgt: [sx, 2.6, sz], azim: signYaw, pitchDeg: 42 - 2 * u, dist: 34 + 4 * u };
};
const cam = (t) => { const c = shot(t); return { ...c, yaw: c.azim, pos: polarCameraPos({ target: c.tgt, azim: c.azim, pitchDeg: c.pitchDeg, dist: c.dist, time: t }) }; };
const check = checkContinuity(cam, { duration: LEN, fps: 30, cuts: CUTS });
if (!check.ok) console.warn('papercraft: the camera path jumps', check.issues);
let L0 = null, deepNow = null;
H.setCameraController((t, dt, ctx) => {
  K.placeTrain(trainS(t)); placeBong(t);
  const c = cam(t);
  ctx.target.set(...c.tgt); ctx.camera.position.set(...c.pos); ctx.camera.lookAt(ctx.target);
  ctx.setFocus(...c.tgt); ctx.fitShadow(ctx.lights, ctx.target);
  if (!L0) L0 = { focusBand: ctx.post.o.focusBand, ramp: ctx.post.o.ramp, maxBlur: ctx.post.o.maxBlur };
  const deep = t >= CUTS[0];                                                           // the close shot: the lighter blur
  if (deepNow !== deep) { Object.assign(ctx.post.o, deep ? { focusBand: 0.48, ramp: 0.42, maxBlur: 10 } : L0); ctx.post.apply?.(); deepNow = deep; }
  STEAM.update(t, ctx.camera);
});
life.reset(H.target);
H.onStep((t, dt) => life.update(dt, H.target));
H.onRestart(() => { life.reset(H.target); K.placeTrain(0); });
// the journey goes on: this stop opens standing, everything at rest open from the first frame
K.popWave({ z0: ENGINE_Z - 14, z1: SIGN_Z + 24 });

H.start();
