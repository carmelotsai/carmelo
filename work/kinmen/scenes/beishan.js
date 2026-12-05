// Stop 8 of the Kinmen film: 北山洋樓 and 慈湖. North-west to 古寧頭: the bus runs LEFT. Beyond the road stands the
// Beishan Western-style house, its plaster still pocked with the bullet scars of 1949, among red Minnan roofs; further
// on 慈湖 Cihu lake opens out, and the winter cormorants stream low over the water.
//
// PAPER SPEC
// BRIEF    side view from the east of the road: the scarred 洋樓 centre, the village around it, the lake on the left.
// PALETTE  洋樓 #e2d4b6, scars #3a3028, brick #b5523a, lake #5f9fb0 #7fb4bc, reeds #a6a45a, land #a2a868.
// LIGHT    low winter sun, long shadows.
// FORMAT   1080x1920, 6.5 s.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from '../harness.js';
import { createBusKit, KC } from '../bus-kit.js';
import { runFilm, ease } from './film.js';

const C = { land: '#a2a868', landB: '#b4b072', lake: '#5f9fb0', lakeB: '#7fb4bc', reed: '#a6a45a' };
const tX = (z) => 0.6 * Math.sin(z * 0.03 + 1.5);
const tDir = (z) => Math.atan2(tX(z + 0.5) - tX(z - 0.5), 1);
const ENGINE_Z = -20, LEN = 6.5, SIGN_Z = -6;
const FACE = Math.PI / 2;
const LAKE = (z) => -9 - Math.max(0, 40 - z) * 0;                       // the lake's near shore, north of z = 12

const H = createHarness({
  ground: C.land, stock: '#f6f2e8',
  bounds: { x0: -100, x1: 60, z0: -90, z1: 90 },
  view: { yaw: 80, pitch: 46, dist: 60, target: [0, 2, 0] },
  lens: { ao: 1.6, aoRadius: 1.8, aoTint: '#2a3a44', exposure: 0.86, contrast: 1.12, shadowLift: 0.02 },
  roam: true, autoOpen: false, crossTurn: 40,
});
const K = createBusKit(H, { x: tX, dir: tDir });
const { D, feltBase, tPt, popup, standing, plan, card } = K;
let rnd = P2.rng(8101);

H.printGround((ctx) => {
  const { g, ppu, X, Z, rnd: gr, washes, torn, drifts } = ctx;
  washes([C.land, C.landB, '#aaac6c', C.land, '#bab676']);
  // 慈湖: from z = 12 northward, the lake fills the far side
  const lake = []; for (let z = -90; z <= 90; z += 1) lake.push([-34 - Math.sin(z * 0.12) * 2.5, z]); lake.push([-100, 90], [-100, -90]);   // behind the village
  torn(lake.map(([x, z]) => [x + 0.8, z - 0.6]), P2.rgba(C.reed, 0.9), 'rgba(240,236,200,0.5)'); torn(lake, C.lakeB, 'rgba(240,248,248,0.6)'); torn(lake.map(([x, z]) => [x - 8, z + 3]), C.lake, 'rgba(0,0,0,0)');
  for (let k = 0; k < 160; k++) { const z = -90 + gr() * 180, x = -38 - gr() * 60; g.strokeStyle = P2.rgba('#f0f6f6', 0.45); g.lineWidth = 0.1 * ppu; g.beginPath(); g.moveTo(X(x) - 0.8 * ppu, Z(z)); g.lineTo(X(x) + 0.8 * ppu, Z(z)); g.stroke(); }
  torn([[-6, -40], [-30, -40], [-30, 14], [-6, 14]], P2.rgba('#d8cdb4', 0.75), 'rgba(250,246,236,0.4)');   // the village ground
  for (let k = 0; k < 50; k++) { const x = -8 - gr() * 20, z = -38 + gr() * 38; g.fillStyle = P2.rgba(KC.granite, 0.55); g.fillRect(X(x), Z(z), 1.6 * ppu, 0.8 * ppu); }
  K.printRoad(ctx, { z0: -90, z1: 90 });
  drifts((x, y) => { if (gr() < 0.7) { g.strokeStyle = P2.rgba(gr() < 0.5 ? '#7a8a4e' : '#bab676', 0.7); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (gr() - 0.5) * 3, y - 3 - gr() * 4); g.stroke(); } }, { n: 4000, inside: 0.4 });
});

const BUS = K.placeBus(ENGINE_Z);
K.convoy([['jeep', 24, 7700], ['truck', 33, 7710]], { side: -1 });   // army traffic in the oncoming lane
const POOL = {};
const pool = (name, n, make, o = {}) => { POOL[name] = Array.from({ length: n }, (_, i) => { const [pts, paint] = make(i); return { pts, mat: H.printed(pts, paint, { res: 0.85, ...o }) }; }); };
const stamp = (name, x, z, o = {}) => { const v = POOL[name][Math.floor(rnd() * POOL[name].length)]; return popup(v.pts, null, { materials: v.mat, x, z, ...o }); };
pool('cas', 3, K.casuarina, { cross: true }); pool('broad', 3, K.broadleaf, { cross: true });

// ---- 北山洋樓, scarred, among the village houses -----------------------------------------------------------------------
popup(null, null, { node: K.yanglou(8200, { w: 8, d: 5, h: 6.4, col: '#e2d4b6', holesShot: true }), height: 8, x: -15, z: -6, yaw: FACE, scale: 1.25, solid: 4 });
for (const [x, z, k] of [[-12, -22, 0], [-24, -16, 1], [-12, 8, 2], [-26, 6, 3], [-22, -32, 4], [-30, -6, 5]]) popup(null, null, { node: K.minnanHouse(8300 + k * 50), height: 6, x, z, yaw: FACE + (rnd() - 0.5) * 0.08, solid: 3 });
// reeds and trees along the lake's shore, a low causeway out across it
const reed = (i) => { const r = P2.rng(8400 + i); return [P2.fromDrawing((g) => { for (let k = 0; k < 7; k++) { const x = (k - 3) * 0.2, h = 1.4 + r() * 0.8; D.poly(g, [[x - 0.03, 0], [x + 0.03, 0], [x + 0.15 * (r() - 0.5), h]]); D.ell(g, x, h, 0.06, 0.18); } }, { w: 1.8, h: 2.6, name: 'reed' }), (P) => { feltBase(P, C.reed, 0.12); P.innerShade('#3a3a1a', { alpha: 0.28, blurPx: 4 }); }]; };
pool('reed', 3, reed);
for (let k = 0; k < 40; k++) { rnd = P2.rng(8500 + k); const z = -40 + k * 2.0, x = -34 - Math.sin((-40 + k * 2) * 0.12) * 2.5 + 0.6 - rnd() * 1.2; stamp('reed', x, z, { yaw: FACE, scale: 1 + rnd() * 0.5, sway: 0.8 }); }
for (const [x, z] of [[-31, 14], [-30, -36], [-32, 24]]) stamp('broad', x, z, { cross: true, sway: 0.4, scale: 0.9 });
for (let z = -84; z < 10; z += 7) { rnd = P2.rng(8600 + z * 3); if (Math.abs(z - SIGN_Z) < 6 || Math.abs(z + 6) < 8) continue; stamp('cas', -5.6 - rnd() * 1.2, z, { cross: true, sway: 0.5, scale: 0.75 + rnd() * 0.3 }); }
const signYaw = FACE - 0.25;
{ const [bx, bz] = [tX(SIGN_Z) - 4.8, SIGN_Z + 8]; K.stationSign('北山洋樓', 'Beishan Old House', bx, bz, { yaw: signYaw, scale: 1.2 }); K.clearOfTrain('station sign', bx, bz, signYaw, 4.6 * 1.2, 0.4); }
const hill = (col) => (P) => { const { box } = P; feltBase(P, col, 0.1); P.marks('dab', { color: P2.shade(col, -0.22), alpha: 0.35, size: 0.06, density: 0.6 }); P.innerShade(P2.shade(col, -0.6), { alpha: 0.26, blurPx: 10 }); };
const ridge = (w, h, r) => P2.roughen((() => { const p = [[w / 2, 0]]; for (let i = 1; i < 30; i++) { const t = i / 30, px = w / 2 - t * w; p.push([px, h * Math.pow(Math.sin(Math.PI * t), 0.7) * (0.8 + 0.25 * Math.sin(t * 13))]); } p.push([-w / 2, 0]); return p; })(), r);
for (const [x, z, w, h, col] of [[-96, -24, 70, 9, '#8a9a72'], [-98, 40, 70, 6, '#9aa8a0']]) { rnd = P2.rng(8700 + z); popup(ridge(w, h, rnd), hill(col), { x, z, yaw: FACE, solid: w * 0.4 }); }

// ---- the cormorants: a long dark skein low over the lake ------------------------------------------------------------------
const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 81, wind: [0, 1.2], box: { w: 40, d: 40, h: 10 } });
life.flock({ size: 9, every: 2.2, height: 6, colors: ['#1e2024', '#2a2c30'] });
life.flock({ size: 7, every: 3.1, height: 8, colors: ['#1e2024', '#2a2c30'] });

// the skein itself: dark paper birds in a long wavering V, crossing over the lake toward the left of the frame
const birdPts = P2.fromDrawing((g) => { D.poly(g, [[-1.0, 0.67], [-0.5, 0.47], [-0.1, 0.37], [0, 0.27], [0.1, 0.37], [0.5, 0.47], [1.0, 0.67], [0.5, 0.32], [0.12, 0.20], [0, 0.02], [-0.12, 0.20], [-0.5, 0.32]]); }, { w: 2.2, h: 0.8, name: 'cormorant' });
const BIRDS = [];
for (let k = 0; k < 16; k++) { const h = popup(birdPts, (P) => { feltBase(P, '#22252a', 0.08); P.innerShade('#0a0a0c', { alpha: 0.3, blurPx: 3 }); }, { x: -40, z: 0, yaw: FACE, scale: 0.9, solid: 0 }); K.STANDING.push(h); BIRDS.push({ h, row: k % 2 ? 1 : -1, n: Math.ceil(k / 2), ph: k * 0.7 }); }
const placeBirds = (t) => { for (const b of BIRDS) { const lead = -10 + 4.2 * t; b.h.group.position.set(-44 - b.n * 1.4 * b.row * 0.6 - b.row * 1.5, 7.5 + Math.sin(t * 2 + b.ph) * 0.15 + b.n * 0.12, lead - b.n * 1.6); b.h.group.scale.set(1.2, 1.2 * (0.6 + 0.4 * Math.abs(Math.sin(t * 6 + b.ph))), 1.2); } };

const trainS = K.motion({ speed: 3.4, accel: 50, start: 0 });
const CUTS = [3.2];
const shot = (t) => {
  if (t < CUTS[0]) { const u = ease(0, CUTS[0], t); return { tgt: [-20, 5, -4 + 2 * u], azim: FACE - 0.12, pitchDeg: 30 - 3 * u, dist: 72 - 8 * u, deep: true }; }
  const u = ease(CUTS[0], LEN, t), z = ENGINE_Z + trainS(t); return { tgt: [-8, 5, z + 1], azim: FACE - 0.3 + 0.08 * u, pitchDeg: 22, dist: 46, deep: true };
};
runFilm(H, K, { LEN, CUTS, shot, trainS, ENG: BUS, ENGINE_Z, steam: null, life, onFrame: (t) => placeBirds(t), reveal: { z0: -40, z1: 50, start: 0.05, dur: 1.8 } });
