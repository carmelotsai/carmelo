// Stop 3 of the Kinmen film: 莒光樓 Juguang Tower. The bus turns east through 金城: it runs RIGHT across the frame,
// the camera at its side. Beyond the road and a lotus pond stands the tower: three storeys of white walls and red
// columns under golden roofs with swept-up eaves, on a granite terrace with a stair.
//
// PAPER SPEC
// BRIEF    side view: the road across the frame, the pond and the tower behind it, town roofs and hills beyond.
// PALETTE  gold roof #e2a83a #c88a24, column red #b83a2a, wall #f1ead8, granite #cfc8ba, pond #5f9fa8, lawn #8fa262.
// LIGHT    bright mid-morning.
// FORMAT   1080x1920, 6.5 s.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from '../harness.js';
import { createBusKit, KC } from '../bus-kit.js';
import { runFilm, ease } from './film.js';

const C = { gold: '#e2a83a', goldDeep: '#b8801e', red: '#b83a2a', wall: '#f1ead8', pond: '#5f9fa8', lawn: '#8fa262', lawnB: '#a2ae6c' };
const tX = (z) => 0.6 * Math.sin(z * 0.03);
const tDir = (z) => Math.atan2(tX(z + 0.5) - tX(z - 0.5), 1);
const ENGINE_Z = -20, LEN = 6.5, SIGN_Z = -2;
const TOWER = [19, 6];                                                  // x, z: beyond the road and the pond

const H = createHarness({
  ground: C.lawn, stock: '#f6f2e8',
  bounds: { x0: -60, x1: 90, z0: -90, z1: 90 },
  view: { yaw: -80, pitch: 46, dist: 60, target: [0, 2, 0] },
  lens: { ao: 1.6, aoRadius: 1.8, aoTint: '#2a3a44', exposure: 0.86, contrast: 1.1, shadowLift: 0.02 },
  roam: true, autoOpen: false, crossTurn: 40,
});
const K = createBusKit(H, { x: tX, dir: tDir });
const { D, feltBase, tPt, popup, standing, plan, card, lying } = K;
let rnd = P2.rng(3101);

H.printGround((ctx) => {
  const { g, ppu, X, Z, rnd: gr, washes, torn, drifts } = ctx;
  washes([C.lawn, C.lawnB, '#98a866', C.lawn, '#a6b070']);
  const [tx, tz] = TOWER;
  // the pond in front of the tower, a granite rim, lotus pads
  const pond = []; for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2; pond.push([tx - 10.5 + Math.cos(a) * 3.0, tz + Math.sin(a) * 10]); }
  torn(pond.map(([x, z]) => [x + (x - tx + 10.5) * 0.12, z + (z - tz) * 0.04]), KC.granite, 'rgba(250,246,236,0.5)'); torn(pond, C.pond, 'rgba(230,240,240,0.5)');
  for (let k = 0; k < 40; k++) { const a = gr() * 6.28, r = Math.sqrt(gr()) * 0.85; g.fillStyle = P2.rgba(gr() < 0.8 ? '#6f9a52' : '#e88aa0', 0.9); g.beginPath(); g.arc(X(tx - 10.5 + Math.cos(a) * 3.0 * r), Z(tz + Math.sin(a) * 10 * r), (0.25 + gr() * 0.25) * ppu, 0, 7); g.fill(); }
  // the granite terrace and the path from the road
  torn([[tx - 7.2, tz - 9], [tx + 7.2, tz - 9], [tx + 7.2, tz + 9], [tx - 7.2, tz + 9]], KC.granite, 'rgba(250,246,236,0.5)');
  torn([[3.5, tz - 1.2], [tx - 7.2, tz - 1.2], [tx - 7.2, tz + 1.2], [3.5, tz + 1.2]].map(([x, z], i) => [x, z + (i < 1 || i > 2 ? 0 : 0)]), P2.rgba(KC.granite, 0.9), 'rgba(250,246,236,0.4)');
  K.printRoad(ctx, { z0: -90, z1: 90 });
  drifts((x, y) => { if (gr() < 0.7) { g.strokeStyle = P2.rgba(gr() < 0.5 ? '#6f8a4a' : '#b0b878', 0.7); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (gr() - 0.5) * 3, y - 3 - gr() * 4); g.stroke(); } }, { n: 4000, inside: 0.4 });
});

const BUS = K.placeBus(ENGINE_Z);

// ---- 莒光樓: the terrace, three storeys, golden roofs whose eaves sweep up at the corners --------------------------------
const paintStorey = (cols) => (P) => {
  const { box } = P;
  feltBase(P, C.wall, 0.06);
  P.layer((g) => { g.fillStyle = C.red; for (let i = 0; i <= cols; i++) g.fillRect(box.x0 + box.w * (0.04 + i * 0.92 / cols) - box.w * 0.02, box.y0, box.w * 0.04, box.h); }, C.red, { lip: 1 });   // the red columns
  P.layer((g) => { g.fillStyle = '#7a2a1e'; for (let i = 0; i < cols; i++) D.rect(g, box.x0 + box.w * (0.04 + (i + 0.22) * 0.92 / cols), box.y0 + box.h * 0.15, box.w * 0.92 / cols * 0.56, box.h * 0.6, box.w * 0.01); }, '#7a2a1e', { lip: 0.6 });   // lattice doors
  P.draw((g) => { g.strokeStyle = P2.rgba('#e8c88a', 0.55); g.lineWidth = Math.max(1.2 * P.px, box.h * 0.012); for (let i = 0; i < cols; i++) { const x0 = box.x0 + box.w * (0.04 + (i + 0.22) * 0.92 / cols), w = box.w * 0.92 / cols * 0.56; for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(x0 + w * k / 4, box.y0 + box.h * 0.15); g.lineTo(x0 + w * k / 4, box.y0 + box.h * 0.75); g.stroke(); } } });
  P.layer((g) => { g.fillStyle = '#3f7a6a'; g.fillRect(box.x0 - 1, box.y1 - box.h * 0.12, box.w + 2, box.h * 0.12); }, '#3f7a6a', { lip: 0.8 });   // the painted beam under the eave
  P.innerShade('#4a3a2a', { alpha: 0.26, blurPx: 7 });
};
const paintGold = (P) => { const { box } = P; feltBase(P, C.gold, 0.12); P.layer((g) => { g.fillStyle = C.goldDeep; for (let x = box.x0; x < box.x1; x += box.w * 0.03) g.fillRect(x, box.y0 - 1, box.w * 0.01, box.h + 2); }, C.goldDeep, { lip: 0.6 }); P.innerShade('#5a3a10', { alpha: 0.28, blurPx: 7 }); };
// the eave silhouette, seen face on: a shallow roof that sweeps up into pointed corners
const eavePts = (w, h) => P2.fromDrawing((g) => { D.poly(g, [[-w / 2 - 0.6, h * 0.55], [-w / 2 - 0.2, 0.15], [-w / 2 + 0.4, 0], [w / 2 - 0.4, 0], [w / 2 + 0.2, 0.15], [w / 2 + 0.6, h * 0.55], [w / 2 + 0.1, h * 0.35], [w / 2 - 0.9, h], [-w / 2 + 0.9, h], [-w / 2 - 0.1, h * 0.35]]); }, { w: w + 1.4, h: h + 0.1, name: 'eave' });
const tower = (() => {
  const G = new H.THREE.Group(), s = 3200;
  G.add(standing(plan(9, 9), 1.2, { wall: (P) => { feltBase(P, KC.granite, 0.1); P.marks('dab', { color: '#8a8478', alpha: 0.4, size: 0.04, density: 0.8 }); P.innerShade('#3a362e', { alpha: 0.26, blurPx: 7 }); }, roof: (P) => feltBase(P, '#d8d2c4', 0.06) }, s, { z: 4.5 }));   // the terrace
  let y = 1.2;
  for (const [w, h, rh, cols, k] of [[7.0, 2.6, 1.3, 5, 0], [5.6, 2.2, 1.2, 4, 1], [4.2, 2.0, 1.4, 3, 2]]) {
    G.add(standing(plan(w, w), h, { wall: paintStorey(cols), roof: paintGold }, s + 10 + k * 10, { y, z: w / 2 }));
    y += h;
    const ew = w + 1.2;
    for (const [face, zz] of [[0, w / 2 + 0.62], [Math.PI, -w / 2 - 0.62], [Math.PI / 2, 0], [-Math.PI / 2, 0]]) {   // an eave on each face, leaning in
      const e = card(eavePts(ew, rh), paintGold, s + 15 + k * 10, { y: y - 0.25, z: 0, ry: face });
      const pv = new H.THREE.Group(); pv.rotation.y = face; const inner = e; inner.rotation.y = 0; inner.position.set(0, 0, w / 2 + 0.62); inner.rotation.x = -0.35; pv.add(inner); pv.position.y = y - 0.25; inner.position.y = 0; G.add(pv);
    }
    if (k < 2) G.add(standing(plan(w - 0.4, w - 0.4), 0.3, { wall: paintGold, roof: paintGold }, s + 18 + k * 10, { y: y - 0.05, z: (w - 0.4) / 2 }));
  }
  G.add(standing(P2.shape.ngon(8, 0.35), 1.1, { wall: paintGold, roof: paintGold }, s + 60, { y: y + 0.4 }));   // the finial
  G.add(card(P2.shape.roundedRect(2.4, 0.9, 0.08).map(([px, py]) => [px, py + 0.45]), (P) => { feltBase(P, '#2a4a6a', 0.06); P.draw((g) => K.text(g, '莒光樓', 0, P.box.y0 + 0.45, 0.5, '#f0d24a')); }, s + 70, { y: 1.2 + 2.6 + 2.2 * 0.35, z: 2.85 }));   // the name plaque
  return G;
})();
popup(null, null, { node: tower, height: 18, x: TOWER[0], z: TOWER[1], yaw: -Math.PI / 2, scale: 1.5, solid: 6 });
K.clearOfTrain('tower', TOWER[0], TOWER[1], 0, 9, 9);

// the town behind: Minnan houses and 洋樓 along the far side, hills beyond; casuarinas in a row along the road
const POOL = {};
const pool = (name, n, make, o = {}) => { POOL[name] = Array.from({ length: n }, (_, i) => { const [pts, paint] = make(i); return { pts, mat: H.printed(pts, paint, { res: 0.85, ...o }) }; }); };
const stamp = (name, x, z, o = {}) => { const v = POOL[name][Math.floor(rnd() * POOL[name].length)]; return popup(v.pts, null, { materials: v.mat, x, z, ...o }); };
pool('cas', 3, K.casuarina, { cross: true }); pool('broad', 3, K.broadleaf, { cross: true });
for (const [x, z, k, yl] of [[26, -22, 0, 0], [30, -10, 1, 1], [27, 20, 2, 0], [31, 32, 3, 1], [24, -36, 4, 0], [34, 46, 5, 0], [36, 2, 6, 0]]) {
  const node = yl ? K.yanglou(3400 + k * 40, { col: k % 2 ? '#ecdcbc' : '#e2d2b8' }) : K.minnanHouse(3500 + k * 50);
  popup(null, null, { node, height: 6, x, z, yaw: -Math.PI / 2 + (rnd() - 0.5) * 0.1, solid: 3 });
}
for (let z = -80; z < 80; z += 7) { rnd = P2.rng(3600 + z * 3); if (Math.abs(z - TOWER[1]) < 12 || Math.abs(z - SIGN_Z) < 4) continue; stamp(rnd() < 0.6 ? 'cas' : 'broad', 6.5 + rnd() * 2, z + (rnd() - 0.5) * 2, { cross: true, sway: 0.5, scale: 0.75 + rnd() * 0.3 }); }
const signYaw = -Math.PI / 2 + 0.25;
{ const [bx, bz] = [tX(SIGN_Z) + 5.0, SIGN_Z]; K.stationSign('莒光樓', 'Juguang Tower', bx, bz, { yaw: signYaw, scale: 1.2 }); K.clearOfTrain('station sign', bx, bz, signYaw, 4.6 * 1.2, 0.4); }
const hill = (col) => (P) => { const { box } = P; feltBase(P, col, 0.1); P.marks('dab', { color: P2.shade(col, -0.22), alpha: 0.35, size: 0.06, density: 0.6 }); P.innerShade(P2.shade(col, -0.6), { alpha: 0.26, blurPx: 10 }); };
const ridge = (w, h, r) => P2.roughen((() => { const p = [[w / 2, 0]]; for (let i = 1; i < 30; i++) { const t = i / 30, px = w / 2 - t * w; p.push([px, h * Math.pow(Math.sin(Math.PI * t), 0.7) * (0.8 + 0.25 * Math.sin(t * 13))]); } p.push([-w / 2, 0]); return p; })(), r);
for (const [x, z, w, h, col] of [[62, -30, 70, 15, '#7f8f6a'], [66, 30, 60, 12, '#8a9a72'], [56, 0, 40, 8, '#94a276']]) { rnd = P2.rng(3700 + z); popup(ridge(w, h, rnd), hill(col), { x, z, yaw: -Math.PI / 2, solid: w * 0.4 }); }

const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 31, wind: [0.2, 0.6], box: { w: 34, d: 30, h: 9 } });
life.flock({ size: 4, every: 6, height: 10, colors: ['#3a3040', '#4a3a44'] });

const trainS = K.motion({ speed: 3.4, accel: 50, start: 0 });
const CUTS = [3.2];
const shot = (t) => {
  if (t < CUTS[0]) { const u = ease(0, CUTS[0], t); return { tgt: [12, 7.5, 5 + 1.5 * u], azim: -Math.PI / 2 + 0.14, pitchDeg: 22 - 2 * u, dist: 72 - 8 * u, deep: true }; }
  const u = ease(CUTS[0], LEN, t), z = ENGINE_Z + trainS(t); return { tgt: [7, 6, z + 3], azim: -Math.PI / 2 + 0.3 - 0.08 * u, pitchDeg: 19, dist: 46, deep: true };
};
runFilm(H, K, { LEN, CUTS, shot, trainS, ENG: BUS, ENGINE_Z, steam: null, life, reveal: { z0: -40, z1: 50, start: 0.05, dur: 1.8 } });
