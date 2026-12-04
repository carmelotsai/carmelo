// Stop 6 of the Kinmen film: 風獅爺 the wind lion god. On through the eastern villages: the bus runs RIGHT. At the
// village mouth, on a granite plinth, stands the wind lion in his red cape, guarding the red-brick houses behind him
// from the north-east wind; an incense burner at his feet, casuarinas bending over the road.
//
// PAPER SPEC
// BRIEF    side view: the road, the lion big on his plinth facing the road, the village of swallowtail roofs behind.
// PALETTE  lion stone #b9b2a4, cape #c8322a, brick #b5523a, tile #a8402c, granite #cfc8ba, land #a2a868.
// LIGHT    breezy afternoon, warm.
// FORMAT   1080x1920, 6.5 s.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from '../harness.js';
import { createBusKit, KC } from '../bus-kit.js';
import { runFilm, ease } from './film.js';

const C = { land: '#a2a868', landB: '#b4b072', lane: '#d8cdb4' };
const tX = (z) => 0.6 * Math.sin(z * 0.03 + 2);
const tDir = (z) => Math.atan2(tX(z + 0.5) - tX(z - 0.5), 1);
const ENGINE_Z = -20, LEN = 6.5, SIGN_Z = -8;
const LION = [9.5, 4];

const H = createHarness({
  ground: C.land, stock: '#f6f2e8',
  bounds: { x0: -60, x1: 100, z0: -90, z1: 90 },
  view: { yaw: -80, pitch: 46, dist: 60, target: [0, 2, 0] },
  lens: { ao: 1.6, aoRadius: 1.8, aoTint: '#2a3a44', exposure: 0.86, contrast: 1.12, shadowLift: 0.02 },
  roam: true, autoOpen: false, crossTurn: 40,
});
const K = createBusKit(H, { x: tX, dir: tDir });
const { D, feltBase, tPt, popup, standing, plan, card } = K;
let rnd = P2.rng(6101);

H.printGround((ctx) => {
  const { g, ppu, X, Z, rnd: gr, washes, torn, drifts } = ctx;
  washes([C.land, C.landB, '#aaac6c', C.land, '#bab676']);
  torn([[5.5, -30], [44, -30], [44, 40], [5.5, 40]], P2.rgba(C.lane, 0.75), 'rgba(250,246,236,0.4)');   // the village's beaten ground
  for (let k = 0; k < 60; k++) { const x = 7 + gr() * 36, z = -28 + gr() * 66; g.fillStyle = P2.rgba(KC.granite, 0.55); g.fillRect(X(x), Z(z), 1.6 * ppu, 0.8 * ppu); }   // granite paving
  const [lx, lz] = LION; torn([[lx - 2.5, lz - 3], [lx + 2.5, lz - 3], [lx + 2.5, lz + 3], [lx - 2.5, lz + 3]], KC.granite, 'rgba(250,246,236,0.5)');
  K.printRoad(ctx, { z0: -90, z1: 90 });
  drifts((x, y) => { if (gr() < 0.7) { g.strokeStyle = P2.rgba(gr() < 0.5 ? '#7a8a4e' : '#bab676', 0.7); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (gr() - 0.5) * 3, y - 3 - gr() * 4); g.stroke(); } }, { n: 4000, inside: 0.4 });
});

const BUS = K.placeBus(ENGINE_Z);
const POOL = {};
const pool = (name, n, make, o = {}) => { POOL[name] = Array.from({ length: n }, (_, i) => { const [pts, paint] = make(i); return { pts, mat: H.printed(pts, paint, { res: 0.85, ...o }) }; }); };
const stamp = (name, x, z, o = {}) => { const v = POOL[name][Math.floor(rnd() * POOL[name].length)]; return popup(v.pts, null, { materials: v.mat, x, z, ...o }); };
pool('cas', 3, K.casuarina, { cross: true }); pool('rock', 3, K.boulder);

const FACE = -Math.PI / 2;
// ---- the wind lion on his plinth, the incense burner before him ---------------------------------------------------------
{ const [lx, lz] = LION, G = new H.THREE.Group();
  const granite = (P) => { feltBase(P, KC.granite, 0.1); P.marks('dab', { color: '#8a8478', alpha: 0.4, size: 0.04, density: 0.8 }); P.innerShade('#3a362e', { alpha: 0.26, blurPx: 7 }); };
  G.add(standing(plan(3.2, 3.2), 1.4, { wall: granite, roof: granite }, 6200, { z: 1.6 }));
  G.add(standing(plan(2.6, 2.6), 0.4, { wall: granite, roof: granite }, 6210, { y: 1.4, z: 1.3 }));
  const lion = card(K.lionPts, K.paintLion, 6220, { y: 1.8, z: 0.2, px: 70 }); lion.scale.setScalar(2.1); G.add(lion);
  const lionBack = card(K.lionPts, K.paintLion, 6221, { y: 1.8, z: -0.2, ry: Math.PI, px: 40 }); lionBack.scale.setScalar(2.1); G.add(lionBack);
  // the incense burner: a squat bronze pot on legs, a few sticks smoking
  const pot = P2.fromDrawing((g) => { D.rect(g, -0.5, 0, 0.12, 0.3); D.rect(g, 0.38, 0, 0.12, 0.3); D.ell(g, 0, 0.55, 0.55, 0.32); D.rect(g, -0.62, 0.78, 1.24, 0.12, 0.04); for (const x of [-0.15, 0, 0.15]) D.rect(g, x - 0.02, 0.85, 0.04, 0.5); }, { w: 1.4, h: 1.5, name: 'burner' });
  G.add(card(pot, (P) => { feltBase(P, '#7a5a2a', 0.12); P.layer((g) => { g.fillStyle = '#c8322a'; g.fillRect(-0.06, P.box.y0 + 0.95, 0.4, 0.06); }, '#c8322a', { lip: 0.4 }); P.innerShade('#2a1a0a', { alpha: 0.3, blurPx: 5 }); }, 6230, { z: 3.6, y: 0 }));
  popup(null, null, { node: G, height: 8, x: lx, z: lz, yaw: FACE, solid: 2 });
  K.clearOfTrain('lion', lx, lz, 0, 3.2, 3.2);
}
// the village: Minnan houses in rows behind the lion, a 洋樓 among them
for (const [x, z, k, yl] of [[16, -12, 0, 0], [17, 14, 1, 0], [24, 2, 2, 1], [26, -22, 3, 0], [27, 24, 4, 0], [34, -8, 5, 0], [35, 14, 6, 0], [15, -28, 7, 0], [42, 2, 8, 0], [18, 30, 9, 0]]) {
  const node = yl ? K.yanglou(6400 + k * 40, { col: '#e6d6b8' }) : K.minnanHouse(6500 + k * 50);
  popup(null, null, { node, height: 6, x, z, yaw: FACE + (rnd() - 0.5) * 0.08, solid: 3 });
}
for (let z = -84; z < 84; z += 6) { rnd = P2.rng(6600 + z * 3); if (Math.abs(z - SIGN_Z) < 5 || Math.abs(z - LION[1]) < 8) continue; stamp('cas', 5.6 + rnd() * 1.2, z + (rnd() - 0.5) * 2, { cross: true, sway: 0.7, scale: 0.75 + rnd() * 0.3 }); }
const signYaw = FACE + 0.25;
{ const [bx, bz] = [tX(SIGN_Z) + 4.8, SIGN_Z]; K.stationSign('風獅爺', 'Wind Lion God', bx, bz, { yaw: signYaw, scale: 1.2 }); K.clearOfTrain('station sign', bx, bz, signYaw, 4.6 * 1.2, 0.4); }
const hill = (col) => (P) => { const { box } = P; feltBase(P, col, 0.1); P.marks('dab', { color: P2.shade(col, -0.22), alpha: 0.35, size: 0.06, density: 0.6 }); P.innerShade(P2.shade(col, -0.6), { alpha: 0.26, blurPx: 10 }); };
const ridge = (w, h, r) => P2.roughen((() => { const p = [[w / 2, 0]]; for (let i = 1; i < 30; i++) { const t = i / 30, px = w / 2 - t * w; p.push([px, h * Math.pow(Math.sin(Math.PI * t), 0.7) * (0.8 + 0.25 * Math.sin(t * 13))]); } p.push([-w / 2, 0]); return p; })(), r);
for (const [x, z, w, h, col] of [[66, -24, 70, 12, '#8a9a72'], [70, 30, 60, 10, '#94a276'], [56, 4, 40, 6, '#a3ad80']]) { rnd = P2.rng(6700 + z); popup(ridge(w, h, rnd), hill(col), { x, z, yaw: FACE, solid: w * 0.4 }); }

const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 61, wind: [0.2, 0.8], box: { w: 34, d: 30, h: 9 } });
life.flock({ size: 4, every: 6, height: 10, colors: ['#3a3040', '#4a3a44'] });

const trainS = K.motion({ speed: 3.4, accel: 50, start: 0 });
const CUTS = [3.2];
const shot = (t) => {
  if (t < CUTS[0]) { const u = ease(0, CUTS[0], t); return { tgt: [12, 6, 2 + 1.5 * u], azim: FACE + 0.12, pitchDeg: 20 - 2 * u, dist: 60 - 8 * u, deep: true }; }
  const u = ease(CUTS[0], LEN, t), z = ENGINE_Z + trainS(t); return { tgt: [7, 5, z + 3], azim: FACE + 0.3 - 0.08 * u, pitchDeg: 16, dist: 42, deep: true };
};
runFilm(H, K, { LEN, CUTS, shot, trainS, ENG: BUS, ENGINE_Z, steam: null, life, reveal: { z0: -40, z1: 50, start: 0.05, dur: 1.8 } });
