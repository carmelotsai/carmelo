// Stop 5 of the Kinmen film: 太武山 Mount Taiwu. East across the island's middle: the bus runs RIGHT across the frame.
// Behind it rises Taiwu, the island's granite spine, in layers of pale rock and scrub; on its flank the great boulder
// with 毋忘在莒 carved in red, a little pavilion on the shoulder, casuarinas lining the road.
//
// PAPER SPEC
// BRIEF    side view: the road, a band of fields, then the mountain in three receding layers of granite.
// PALETTE  granite #cfc8ba #b8b0a0 #a49c8c, scrub #6f8a52 #5f7a48, inscription #b8322a, fields #a8ae6a #c2b878.
// LIGHT    late morning, crisp.
// FORMAT   1080x1920, 6.5 s.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from '../harness.js';
import { createBusKit, KC } from '../bus-kit.js';
import { runFilm, ease } from './film.js';

const C = { land: '#9aa466', landB: '#b2b070', field: '#c2b878', scrub: '#6f8a52', scrubB: '#5f7a48' };
const tX = (z) => 0.8 * Math.sin(z * 0.025 + 1);
const tDir = (z) => Math.atan2(tX(z + 0.5) - tX(z - 0.5), 1);
const ENGINE_Z = -20, LEN = 6.5, SIGN_Z = -6;

const H = createHarness({
  ground: C.land, stock: '#f6f2e8',
  bounds: { x0: -60, x1: 100, z0: -90, z1: 90 },
  view: { yaw: -80, pitch: 46, dist: 60, target: [0, 2, 0] },
  lens: { ao: 1.6, aoRadius: 1.8, aoTint: '#2a3a44', exposure: 0.86, contrast: 1.12, shadowLift: 0.02 },
  roam: true, autoOpen: false, crossTurn: 40,
});
const K = createBusKit(H, { x: tX, dir: tDir });
const { D, feltBase, tPt, popup, standing, plan, card } = K;
let rnd = P2.rng(5101);

H.printGround((ctx) => {
  const { g, ppu, X, Z, rnd: gr, washes, torn, drifts } = ctx;
  washes([C.land, C.landB, '#a4aa6a', C.land, '#b8b474']);
  for (let k = 0; k < 9; k++) { const z0 = -90 + k * 20; torn([[6, z0], [30, z0], [30, z0 + 18], [6, z0 + 18]], P2.rgba(k % 2 ? C.field : '#a8ae6a', 0.8), 'rgba(250,246,236,0.4)');   // field strips at the mountain's foot
    for (let r = 0; r < 10; r++) { g.strokeStyle = P2.rgba('#8a8a52', 0.35); g.lineWidth = 0.08 * ppu; g.beginPath(); g.moveTo(X(7 + r * 2.3), Z(z0 + 0.5)); g.lineTo(X(7 + r * 2.3), Z(z0 + 17.5)); g.stroke(); } }
  K.printRoad(ctx, { z0: -90, z1: 90 });
  drifts((x, y) => { if (gr() < 0.7) { g.strokeStyle = P2.rgba(gr() < 0.5 ? '#7a8a4e' : '#b8b474', 0.7); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (gr() - 0.5) * 3, y - 3 - gr() * 4); g.stroke(); } }, { n: 4000, inside: 0.4 });
});

const BUS = K.placeBus(ENGINE_Z);
const POOL = {};
const pool = (name, n, make, o = {}) => { POOL[name] = Array.from({ length: n }, (_, i) => { const [pts, paint] = make(i); return { pts, mat: H.printed(pts, paint, { res: 0.85, ...o }) }; }); };
const stamp = (name, x, z, o = {}) => { const v = POOL[name][Math.floor(rnd() * POOL[name].length)]; return popup(v.pts, null, { materials: v.mat, x, z, ...o }); };
pool('cas', 3, K.casuarina, { cross: true }); pool('rock', 3, K.boulder);

// ---- the mountain: three layers of granite crowned with scrub, the near one carrying the inscribed boulder ---------------
const FACE = -Math.PI / 2;
const crag = (w, h, r, peaks = 3) => P2.roughen((() => { const p = [[w / 2, 0]]; for (let i = 1; i < 40; i++) { const t = i / 40, px = w / 2 - t * w; let y = 0; for (let k = 0; k < peaks; k++) { const c = (k + 0.5) / peaks + (r() - 0.5) * 0.08; y = Math.max(y, h * (0.75 + 0.25 * ((k * 7) % 3) / 2) * Math.exp(-Math.pow((t - c) * peaks * 1.6, 2))); } p.push([px, Math.max(h * 0.18 * Math.sin(Math.PI * t), y)]); } p.push([-w / 2, 0]); return p; })(), r);
const paintCrag = (rock, scrub) => (P) => { const { box } = P; feltBase(P, rock, 0.14); P.marks('dab', { color: P2.shade(rock, -0.35), alpha: 0.4, size: 0.05, density: 0.9 });
  P.draw((g) => { g.strokeStyle = P2.rgba(P2.shade(rock, -0.3), 0.6); g.lineWidth = Math.max(1.4 * P.px, box.h * 0.006); const q = P2.rng(box.w | 0); for (let k = 0; k < 18; k++) { const x = box.x0 + box.w * q(), y = box.y0 + box.h * q() * 0.8; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + box.w * 0.02, y + box.h * 0.06, x - box.w * 0.01, y + box.h * 0.14); g.stroke(); } });   // the rock's joints
  P.layer((g) => { g.fillStyle = scrub; const q = P2.rng(box.h | 0); for (let k = 0; k < 40; k++) { g.beginPath(); g.arc(box.x0 + box.w * q(), box.y0 + box.h * (0.05 + q() * 0.55), box.h * (0.03 + q() * 0.04), 0, 7); g.fill(); } }, scrub, { lip: 0.8 });   // scrub in the hollows
  P.innerShade(P2.shade(rock, -0.6), { alpha: 0.28, blurPx: 10 }); };
for (const [x, z, w, h, rock, scrub, pk] of [[72, 6, 120, 30, '#a49c8c', '#5f7a48', 4], [52, -8, 90, 22, '#b8b0a0', '#6a8450', 3], [36, 12, 70, 14, '#cfc8ba', '#6f8a52', 3]]) { rnd = P2.rng(5200 + x); popup(crag(w, h, rnd, pk), paintCrag(rock, scrub), { x, z, yaw: FACE, solid: w * 0.4 }); }
// the inscribed boulder: a great rounded block, 毋忘在莒 in red, standing in front of the near layer
{ const pts = P2.roughen(P2.shape.mound(rnd, { w: 9, h: 7.5, lobes: 3, depth: 0.08 }), rnd);
  popup(pts, (P) => { const { box } = P, cx = (box.x0 + box.x1) / 2; feltBase(P, '#d8d2c4', 0.14); P.marks('dab', { color: '#8a8478', alpha: 0.4, size: 0.04, density: 0.9 });
    P.draw((g) => { g.save(); g.translate(cx, box.y0 + box.h * 0.52); g.scale(1, -1); g.fillStyle = '#b8322a'; g.font = `bold ${box.h * 0.24}px 'WenQuanYi Zen Hei', sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; ['毋忘', '在莒'].forEach((l, i) => g.fillText(l, 0, (i - 0.5) * box.h * 0.3)); g.restore(); });
    P.innerShade('#3a362e', { alpha: 0.3, blurPx: 9 }); }, { x: 24, z: 2, yaw: FACE + 0.12, solid: 3 });
  for (const [dx, dz, s] of [[2, -6, 2.4], [3, 6, 2.0], [-1, -9, 1.6], [4, 9, 2.6]]) stamp('rock', 24 + dx, 2 + dz, { yaw: FACE + (rnd() - 0.5) * 0.4, scale: s });
}
// the pavilion on the near layer's shoulder: red columns, a golden roof
{ const G = new H.THREE.Group(); const red = (P) => { feltBase(P, '#b83a2a', 0.1); P.innerShade('#3a140c', { alpha: 0.26, blurPx: 5 }); }; const gold = (P) => { feltBase(P, '#e2a83a', 0.12); P.innerShade('#5a3a10', { alpha: 0.26, blurPx: 6 }); };
  for (const [px, pz] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]]) G.add(standing(P2.shape.ngon(6, 0.12), 1.8, { wall: red, roof: red }, 5300, { x: px, z: pz }));
  G.add(standing(P2.shape.ngon(6, 1.6), 1.0, { wall: gold, roof: gold }, 5310, { y: 1.8, roof: 'pyramid', roofH: 1.0 }));
  popup(null, null, { node: G, height: 4, x: 40, z: -14, yaw: FACE, scale: 1.4, solid: 1.5 }); }
// casuarinas along the far side of the road, a few broadleaf in the fields
for (let z = -84; z < 84; z += 6) { rnd = P2.rng(5400 + z * 3); if (Math.abs(z - SIGN_Z) < 5 || Math.abs(z - 2) < 7) continue; stamp('cas', 5.6 + rnd() * 1.2, z + (rnd() - 0.5) * 2, { cross: true, sway: 0.5, scale: 0.75 + rnd() * 0.3 }); }
const signYaw = FACE + 0.25;
{ const [bx, bz] = [tX(SIGN_Z) + 4.8, SIGN_Z]; K.stationSign('太武山', 'Mount Taiwu', bx, bz, { yaw: signYaw, scale: 1.2 }); K.clearOfTrain('station sign', bx, bz, signYaw, 4.6 * 1.2, 0.4); }

const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 51, wind: [0.2, 0.6], box: { w: 34, d: 30, h: 9 } });
life.flock({ size: 5, every: 5, height: 12, colors: ['#3a3040', '#4a3a44'] });

const trainS = K.motion({ speed: 3.4, accel: 50, start: 0 });
const CUTS = [3.2];
const shot = (t) => {
  if (t < CUTS[0]) { const u = ease(0, CUTS[0], t); return { tgt: [18, 9, -2 + 2 * u], azim: FACE + 0.1, pitchDeg: 14 - 2 * u, dist: 80 - 8 * u, deep: true }; }
  const u = ease(CUTS[0], LEN, t), z = ENGINE_Z + trainS(t); return { tgt: [8, 6.5, z + 3], azim: FACE + 0.3 - 0.08 * u, pitchDeg: 14, dist: 46, deep: true };
};
runFilm(H, K, { LEN, CUTS, shot, trainS, ENG: BUS, ENGINE_Z, steam: null, life, reveal: { z0: -40, z1: 50, start: 0.05, dur: 1.8 } });
