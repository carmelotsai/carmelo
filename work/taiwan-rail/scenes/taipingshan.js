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
import { prismFold } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness, MOODS } from '../harness.js';
import { createRailKit } from '../rail-kit.js';
import { polarCameraPos, checkContinuity } from 'papercraft/lib/paper-motion.js';

const C = { floor: '#6f7d5e', moss: '#6e8a4e', mossLight: '#86a060', earth: '#8a7a5c', sleeper: '#5d5440', rust: '#6b5a4a', cypress: '#4a6650', fern: '#5f7f4a', stump: '#7a6248', rock: '#8a8a7c' };
const tX = (z) => -2 + z * 0.18 + Math.sin(z * 0.09) * 3.0 + Math.sin(z * 0.05 + 1) * 2.0;
const tDir = (z) => Math.atan2(tX(z + 0.5) - tX(z - 0.5), 1);
const ENGINE_Z = -20, LEN = 11, SIGN_Z = 8;

const MIST = { key: '#f8e2b6', ki: 2.3, dir: [-0.6, 0.85, 0.45], fill: '#62857f', fi: 1.1, sky: '#c9d6d0', skyG: '#4e6058', si: 0.75, leak: '#44685c',
  post: { exposure: 0.92, tint: [1.0, 1.0, 1.0], saturation: 0.86, haze: '#a9b8b0', hazeStart: 14, hazeEnd: 62, hazeAmount: 0.55, vignette: 0.08, vignetteColor: '#1c2a24' } };
const H = createHarness({
  ground: C.floor, stock: '#eef0e6',
  bounds: { x0: -60, x1: 60, z0: -80, z1: 36 },
  view: { pitch: 46, dist: 60, target: [tX(-10), 2, -10] },
  moods: { ...MOODS, mist: MIST }, mood: 'mist',
  lens: { ao: 1.6, aoRadius: 1.8, aoTint: '#24382e', contrast: 1.12, shadowLift: 0.02 },
  roam: true, autoOpen: false, crossTurn: 40,
});
const K = createRailKit(H, { x: tX, dir: tDir, colors: { conifer: C.cypress } });
const { D, feltBase, tPt, popup } = K;
let rnd = P2.rng(4411);

// ---- the printed floor: moss and needle litter, the old line with moss between its sleepers --------------------
H.printGround(({ g, ppu, X, Z, rnd: gr, washes, torn, band, ribbon, drifts }) => {
  washes([C.floor, C.moss, '#7a8866', C.floor, '#66765a']);
  torn(band(tX, () => 1.9), P2.rgba(C.earth, 0.75), 'rgba(220,226,210,0.35)');       // the old trackbed, worn earth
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
  for (let t = 4; t <= 8; t += 0.5) { const zt = ENGINE_Z + SPEED * t + 0.3, a = tDir(zt) - Math.PI / 2 + OFF, h = DIST * Math.cos(PITCH * Math.PI / 180);
    const x0 = tX(zt), z0 = zt, dx = Math.sin(a) * h, dz = Math.cos(a) * h, u = Math.max(0, Math.min(1, ((x - x0) * dx + (z - z0) * dz) / (h * h)));
    if (Math.hypot(x - x0 - dx * u, z - z0 - dz * u) < 5.5) return true; }
  return false; };
const placed = [];
const cellSeed = (gx, gz, salt) => (Math.imul(Math.round(gx * 10), 73856093) ^ Math.imul(Math.round(gz * 10), 19349663) ^ Math.imul(salt, 83492791)) >>> 0;
for (let gz = -78; gz <= 34; gz += 3.6) for (let gx = -56; gx <= 56; gx += 3.6) {          // tall cypress, close and dense
  rnd = P2.rng(cellSeed(gx, gz, 11));
  const x = gx + (rnd() - 0.5) * 3, z = gz + (rnd() - 0.5) * 3, d = K.tDist(x, z);
  if (d < 6.2 || d > 34 || inSight(x, z) || inShotB(x, z) || placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 3.8)) continue;
  placed.push([x, z]);
  if (rnd() < 0.78) stamp('cypress', x, z, { cross: true, sway: 0.3, scale: 1.15 + rnd() * 0.45 });
  else stamp('treeFern', x, z, { sway: 0.5, scale: 1.0 + rnd() * 0.3 });
}
for (let k = 0; k < 7; k++) {                                          // the great old stumps, the forest's logging past
  rnd = P2.rng(900 + k);
  const z = -60 + k * 13 + (rnd() - 0.5) * 4, side = k % 2 ? 1 : -1, [x, zz] = tPt(z, side * (6 + rnd() * 4));
  if (inSight(x, zz)) continue;
  stump(x, zz, 1.4 + rnd() * 0.8, 1.2 + rnd() * 0.8, 4400 + k); placed.push([x, zz]);
}
for (let gz = -76; gz <= 32; gz += 2.2) for (let gx = -30; gx <= 30; gx += 2.2) {          // ferns and mossy rocks underfoot
  rnd = P2.rng(cellSeed(gx, gz, 53));
  const x = gx + (rnd() - 0.5) * 1.8, z = gz + (rnd() - 0.5) * 1.8, d = K.tDist(x, z);
  if (d < 2.7 || d > 22 || rnd() < 0.35 || placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 2.0) || (inSight(x, z) && d < 5)) continue;
  placed.push([x, z]);
  stamp(rnd() < 0.75 ? 'fern' : 'rock', x, z, { yaw: (rnd() - 0.5) * 0.7, scale: 0.7 + rnd() * 0.5, sway: 0.4 });
}
{ const [x, z] = tPt(SIGN_Z, SIGN_SIDE); K.stationSign('太平山', 'Taipingshan', x, z, { yaw: signYaw, scale: 1.25 }); K.clearOfTrain('station sign', x, z, signYaw, 4.6 * 1.25, 0.4); }

// ---- life: fog drifting low through the trunks, a few falling needles ---------------------------------------------
const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 31, wind: [0.7, -0.4], box: { w: 30, d: 30, h: 8 } });
life.mist({ count: 12, size: [5.5, 8.5], y: 0.55, alpha: 0.2, drift: 0.18, color: '#eef2ee' });
life.mist({ count: 8, size: [7, 10], y: 1.6, alpha: 0.12, drift: 0.12, color: '#f2f5f2' });
life.fallers({ count: 14, colors: ['#8a7a4a', '#6e8a4e'], cut: 'leaf', size: [0.12, 0.18] });

// ---- the film: 11 s, three shots, the train already running -------------------------------------------------------
const trainS = K.motion({ speed: 2.6, accel: 50, start: 0 });
const STEAM = K.makeSteam(ENG, ENGINE_Z, trainS, { wind: [0.18, -0.1] });
const ease = (a, b, t) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
const CUTS = [4, 8];
const shot = (t) => {
  if (t < CUTS[0]) { const u = ease(0, CUTS[0], t), z = ENGINE_Z + trainS(t) + 2; return { tgt: [tX(z), 2.4, z], azim: tDir(z) - 0.42 + 0.1 * u, pitchDeg: 48 - 3 * u, dist: 70 - 12 * u }; }
  if (t < CUTS[1]) { const u = ease(CUTS[0], CUTS[1], t), z = ENGINE_Z + trainS(t) + 0.3; return { tgt: [tX(z), 2.2, z], azim: tDir(z) - Math.PI / 2 + 0.36 - 0.1 * u, pitchDeg: 40, dist: 42 }; }
  const u = ease(CUTS[1], LEN, t), [sx, sz] = tPt(SIGN_Z, -1.8); return { tgt: [sx, 2.6, sz], azim: signYaw, pitchDeg: 42 - 2 * u, dist: 34 + 4 * u };
};
const cam = (t) => { const c = shot(t); return { ...c, yaw: c.azim, pos: polarCameraPos({ target: c.tgt, azim: c.azim, pitchDeg: c.pitchDeg, dist: c.dist, time: t }) }; };
const check = checkContinuity(cam, { duration: LEN, fps: 30, cuts: CUTS });
if (!check.ok) console.warn('papercraft: the camera path jumps', check.issues);
H.setCameraController((t, dt, ctx) => {
  K.placeTrain(trainS(t));
  const c = cam(t);
  ctx.target.set(...c.tgt); ctx.camera.position.set(...c.pos); ctx.camera.lookAt(ctx.target);
  ctx.setFocus(...c.tgt); ctx.fitShadow(ctx.lights, ctx.target);
  STEAM.update(t, ctx.camera);
});
life.reset(H.target);
H.onStep((t, dt) => life.update(dt, H.target));
H.onRestart(() => { life.reset(H.target); K.placeTrain(0); });
// the journey goes on: this stop opens standing, everything at rest open from the first frame
H.cue(0.0, () => H.hinges.forEach((h) => h.reset(1)));

H.start();
