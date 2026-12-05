// Stop 1 of the Kinmen film: 水頭 Shuitou. The cruise ship glides in to the quay; the island bus pulls away
// north along the shore road past the 得月樓 gun tower, the Western-style 洋樓 and the red Minnan houses of the old
// village. Northbound, so the bus runs UP the frame (the camera behind it).
//
// PAPER SPEC
// BRIEF    the south-west shore: the sea on the left, the quay and the road along it, the old village on the right.
// SUBJECT  the cruise ship beside the bus; then the bus with the grey tower and the red roofs.
// PALETTE  sea #3f7f9a #5f9fb0 #8fc4c4, quay #c9c2b0, land #8a9a62 #a0a86c, brick #b5523a, tile #a8402c, tower #b8b2a4.
// LIGHT    clear morning, warm.
// FORMAT   1080x1920, 7.5 s.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { boxFold } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from '../harness.js';
import { createBusKit, KC } from '../bus-kit.js';
import { runFilm, ease } from './film.js';

const C = { deep: '#3f7f9a', mid: '#5f9fb0', shallow: '#8fc4c4', foam: '#f4f1e8', quay: '#c9c2b0', land: '#8a9a62', landB: '#a0a86c', sand: '#e3d6b4' };
const tX = (z) => 2 + Math.sin(z * 0.035 + 0.6) * 2.4;
const tDir = (z) => Math.atan2(tX(z + 0.5) - tX(z - 0.5), 1);
const SHORE = (z) => tX(z) + 5.2;                                       // the quay edge, on the +x side (screen left from behind)
const ENGINE_Z = -26, LEN = 7.5, SIGN_Z = 2;

const H = createHarness({
  ground: C.land, stock: '#f6f2e8',
  bounds: { x0: -60, x1: 90, z0: -90, z1: 70 },
  view: { yaw: 197, pitch: 46, dist: 60, target: [tX(-10), 2, -10] },
  lens: { ao: 1.6, aoRadius: 1.8, aoTint: '#2a3a44', exposure: 0.84, contrast: 1.12, shadowLift: 0.01 },
  roam: true, autoOpen: false, crossTurn: 40,
});
const K = createBusKit(H, { x: tX, dir: tDir });
const { D, feltBase, tPt, popup, standing, plan, card, lying } = K;
let rnd = P2.rng(1101);

H.printGround((ctx) => {
  const { g, ppu, X, Z, rnd: gr, washes, torn, band, drifts } = ctx;
  washes([C.land, C.landB, '#94a066', C.land, '#a6aa70']);
  const sea = (off, col, fringe) => { const pts = []; for (let z = -90; z <= 70; z += 1) pts.push([SHORE(z) + off, z]); pts.push([90, 70], [90, -90]); torn(pts, col, fringe); };
  sea(-2.2, C.quay, 'rgba(250,246,236,0.5)');                           // the quay apron
  sea(0, C.shallow, 'rgba(244,241,232,0.6)'); sea(5, C.mid, 'rgba(0,0,0,0)'); sea(18, C.deep, 'rgba(0,0,0,0)');
  for (let k = 0; k < 360; k++) { const z = -90 + gr() * 160, o = 1 + Math.pow(gr(), 1.5) * 60, x = SHORE(z) + o, l = (0.8 + gr() * 1.6) * ppu;
    g.strokeStyle = P2.rgba(C.foam, o < 4 ? 0.7 : 0.4); g.lineWidth = 0.1 * ppu; g.beginPath(); g.moveTo(X(x), Z(z) - l / 2); g.quadraticCurveTo(X(x) + 0.15 * ppu, Z(z), X(x), Z(z) + l / 2); g.stroke(); }
  for (let z = -90; z < 70; z += 2.4) { g.fillStyle = P2.rgba('#8a8478', 0.8); g.fillRect(X(SHORE(z) - 0.15), Z(z) - 0.3 * ppu, 0.3 * ppu, 0.6 * ppu); }   // bollards along the quay edge
  // the old village's lanes, granite paving between the houses
  for (let k = 0; k < 40; k++) { const z = -10 + k * 1.3, x = tX(z) - 10 - (k % 5) * 3; g.fillStyle = P2.rgba(KC.granite, 0.5); g.fillRect(X(x), Z(z), 2.2 * ppu, 0.9 * ppu); }
  K.printRoad(ctx, { z0: -90, z1: 70 });
  drifts((x, y) => { if (gr() < 0.7) { g.strokeStyle = P2.rgba(gr() < 0.5 ? '#6f7e4a' : '#a6aa70', 0.7); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (gr() - 0.5) * 3, y - 3 - gr() * 4); g.stroke(); } }, { n: 4000, inside: 0.4 });
});

// ---- the bus, and the cruise ship gliding in to the quay ------------------------------------------------------------------
const BUS = K.placeBus(ENGINE_Z);
const FERRY_X = SHORE(0) + 9.5;
// the cruise ship: a long white hull with a navy waterline and a blue sheer stripe, five decks of balconies stepping up,
// a row of orange lifeboats, a glassy teal top deck, a white funnel and a radar dome
const ferry = (() => {
  const G = new H.THREE.Group(), s = 1300, L = 32, HW = 3.4, HH = 3.4;
  const hullSec = [[-HW, HH], [HW, HH], [HW - 0.5, 0.0], [-HW + 0.5, 0.0]];
  const paintHull = (P) => { const { box } = P; feltBase(P, '#f4f2ec', 0.05);
    P.layer((g) => { g.fillStyle = '#1f2f5a'; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.16 + 1); }, '#1f2f5a', { lip: 0.8 });   // the navy waterline
    P.layer((g) => { g.fillStyle = '#2f5fc4'; g.fillRect(box.x0 - 1, box.y0 + box.h * 0.86, box.w + 2, box.h * 0.05); }, '#2f5fc4', { lip: 0.8 });   // the blue sheer stripe
    P.layer((g) => { g.fillStyle = '#3e4c58'; for (let x = box.x0 + box.w * 0.04; x < box.x1 - box.w * 0.04; x += box.w * 0.018) { g.beginPath(); g.arc(x, box.y0 + box.h * 0.55, box.h * 0.035, 0, 7); g.fill(); } }, '#3e4c58', { lip: 0.4 });   // portholes
    P.innerShade('#22303a', { alpha: 0.24, blurPx: 8 }); };
  const paintDeck = (P) => { feltBase(P, '#d8d4c8', 0.05); P.innerShade('#3a342a', { alpha: 0.2, blurPx: 7 }); };
  const balconies = (P) => { const { box } = P; feltBase(P, '#f6f4ee', 0.05); P.layer((g) => { g.fillStyle = '#3e4c58'; const n = Math.max(4, Math.round(box.w / (box.h * 0.42))); for (let i = 0; i < n; i++) g.fillRect(box.x0 + box.w * (i + 0.18) / n, box.y0 + box.h * 0.3, box.w * 0.64 / n, box.h * 0.5); }, '#3e4c58', { lip: 0.6 }); P.layer((g) => { g.fillStyle = P2.rgba('#e8ecef', 0.9); g.fillRect(box.x0 - 1, box.y0 + box.h * 0.26, box.w + 2, box.h * 0.08); }, '#e8ecef', { lip: 0.4 }); P.innerShade('#2a3038', { alpha: 0.22, blurPx: 6 }); };
  const lifeboats = (P) => { const { box } = P; feltBase(P, '#f6f4ee', 0.05); P.layer((g) => { g.fillStyle = '#2f5fc4'; g.fillRect(box.x0 - 1, box.y1 - box.h * 0.12, box.w + 2, box.h * 0.12 + 1); }, '#2f5fc4', { lip: 0.6 }); P.layer((g) => { g.fillStyle = '#3e4c58'; g.fillRect(box.x0 + box.w * 0.03, box.y0 + box.h * 0.12, box.w * 0.94, box.h * 0.5); }, '#3e4c58', { lip: 0.5 }); P.layer((g) => { g.fillStyle = '#f2a52a'; const n = Math.max(3, Math.round(box.w / (box.h * 1.3))); for (let i = 0; i < n; i++) D.rect(g, box.x0 + box.w * (i + 0.1) / n, box.y0 + box.h * 0.22, box.w * 0.8 / n, box.h * 0.4, box.h * 0.18); }, '#f2a52a', { lip: 0.8 }); P.innerShade('#2a3038', { alpha: 0.22, blurPx: 6 }); };
  const glass = (P) => { const { box } = P; feltBase(P, '#f6f4ee', 0.05); P.layer((g) => { g.fillStyle = '#3f9a9a'; g.fillRect(box.x0 + box.w * 0.02, box.y0 + box.h * 0.25, box.w * 0.96, box.h * 0.55); }, '#3f9a9a', { lip: 0.6 }); P.draw((g) => { g.fillStyle = P2.rgba('#e8f6f4', 0.5); for (let x = box.x0 + box.w * 0.03; x < box.x1; x += box.w * 0.04) g.fillRect(x, box.y0 + box.h * 0.25, box.w * 0.006, box.h * 0.55); }); P.innerShade('#1a3a3a', { alpha: 0.22, blurPx: 6 }); };
  G.add(lying(hullSec, L, { wall: paintHull, roof: paintDeck }, s, { z: -L / 2 }));
  G.add(card(P2.fromDrawing((g) => D.poly(g, [[-HW, 0], [HW, 0], [0, 6.5]]), { w: HW * 2 + 0.2, h: 6.7, name: 'bow' }), paintDeck, s + 5, { y: HH, z: L / 2, rx: -Math.PI / 2 }));   // the pointed bow
  G.add(card(hullSec, (P) => { const { box } = P; paintHull(P); P.draw((g) => K.text(g, '金門', 0, box.y0 + box.h * 0.4, box.h * 0.2, '#1f2f5a')); }, s + 6, { z: -L / 2 - 0.05, ry: Math.PI }));   // the stern, its name
  let y = HH;
  for (const [w, len, h, z, paint, k] of [[6.4, 27, 1.5, -1.5, lifeboats, 0], [6.2, 26, 1.1, -1.5, balconies, 1], [6.0, 25, 1.1, -1.8, balconies, 2], [5.8, 23, 1.1, -2.2, balconies, 3], [5.6, 20, 1.1, -2.6, balconies, 4], [5.0, 14, 1.2, -1.0, glass, 5]]) { G.add(standing(plan(w, len), h, { wall: paint, roof: paintDeck }, s + 10 + k * 10, { y, z })); y += h; }
  G.add(standing(plan(2.2, 3.4), 2.4, { wall: (P) => { const { box } = P; feltBase(P, '#f6f4ee', 0.05); P.layer((g) => { g.fillStyle = '#2f5fc4'; g.fillRect(box.x0 - 1, box.y0 + box.h * 0.55, box.w + 2, box.h * 0.2); }, '#2f5fc4', { lip: 0.8 }); P.innerShade('#2a3038', { alpha: 0.22, blurPx: 6 }); }, roof: (P) => feltBase(P, '#2a2a2a', 0.06) }, s + 80, { y, z: -9 }));   // the funnel
  G.add(standing(P2.shape.ngon(10, 0.6), 0.9, { wall: (P) => feltBase(P, '#f6f4ee', 0.05), roof: (P) => feltBase(P, '#f6f4ee', 0.05) }, s + 90, { y, z: 1, roof: 'pyramid', roofH: 0.6 }));   // the radar dome
  G.add(standing(plan(0.25, 0.25), 2.2, { wall: (P) => feltBase(P, '#e8e6e0', 0.05), roof: (P) => feltBase(P, '#e8e6e0', 0.05) }, s + 95, { y, z: 3.5 }));   // the mast
  return popup(null, null, { node: G, height: 14, x: FERRY_X, z: 0, yaw: 0, level: true });
})();
K.STANDING.push(ferry);
const FERRY_Y = ferry.group.position.y;
const ferryZ = (t) => -40 + 24 * (1 - Math.pow(1 - Math.min(1, t / 7.5), 2));   // easing in to its berth

// ---- the village on the land side (screen right): the gun tower, the 洋樓, red Minnan houses -----------------------------
const signYaw = tDir(SIGN_Z) + Math.PI + 0.3;
{ // 得月樓: a tall square gun tower in grey granite and plaster, slit windows, a crenellated top
  const [x, z] = tPt(14, -11), yaw = tDir(14) + Math.PI;
  const paintTower = (P) => { const { box } = P; feltBase(P, '#b8b2a4', 0.1); P.layer((g) => { g.fillStyle = '#3a3430'; for (let r = 0; r < 4; r++) for (const s of [-1, 1]) D.rect(g, box.w * 0.18 * s - box.w * 0.06, box.y0 + box.h * (0.18 + r * 0.2), box.w * 0.12, box.h * 0.07, box.w * 0.01); }, '#3a3430', { lip: 0.7 }); P.layer((g) => { g.fillStyle = KC.granite; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.1); }, KC.granite, { lip: 0.7 }); P.innerShade('#3a3428', { alpha: 0.3, blurPx: 8 }); };
  const G = new H.THREE.Group();
  G.add(standing(plan(3.6, 3.6), 11, { wall: paintTower, roof: (P) => feltBase(P, '#9a9284', 0.06) }, 1400));
  G.add(card(P2.fromDrawing((g) => { D.rect(g, -2.0, 0, 4.0, 0.7); for (let k = 0; k < 4; k++) D.rect(g, -2.0 + k * 1.2, 0.6, 0.6, 0.5); }, { w: 4.4, h: 1.4, name: 'battlement' }), paintTower, 1410, { y: 10.9, z: 0.05 }));
  G.add(card(P2.shape.roundedRect(1.6, 0.8, 0.08).map(([px, py]) => [px, py + 0.4]), (P) => { feltBase(P, '#f2ead6', 0.05); P.draw((g) => K.text(g, '得月樓', 0, P.box.y0 + 0.4, 0.38, '#7a2a1e')); }, 1420, { y: 8.6, z: 0.08 }));
  popup(null, null, { node: G, height: 12, x, z, yaw, solid: 3 }); K.clearOfTrain('tower', x, z, yaw, 3.6, 3.6);
}
{ const [x, z] = tPt(26, -10.5), yaw = tDir(26) + Math.PI; popup(null, null, { node: K.yanglou(1500, { name: '金水', col: '#ecdcbc' }), height: 6.5, x, z, yaw, solid: 3 }); K.clearOfTrain('yanglou', x, z, yaw, 6.6, 4.4); }
for (const [zz, side, k] of [[-6, -9.5, 0], [4, -16, 1], [-16, -10, 2], [22, -19, 3], [34, -10.5, 4], [-28, -9.5, 5], [10, -22, 6], [42, -15, 7]]) {
  const [x, z] = tPt(zz, side), yaw = tDir(zz) + Math.PI + (k % 2 ? 0.05 : -0.05);
  popup(null, null, { node: K.minnanHouse(1600 + k * 50), height: 5, x, z, yaw, solid: 3 }); K.clearOfTrain(`house ${k}`, x, z, yaw, 6.4, 4.2);
}
// the ferry terminal on the quay ahead, and the name board by the road
{ const [x, z] = tPt(30, 3.0), yaw = tDir(30) - Math.PI / 2;
  const paintTerm = (P) => { const { box } = P; feltBase(P, '#f1ede2', 0.05); P.layer((g) => { g.fillStyle = '#3e4c58'; D.rect(g, box.x0 + box.w * 0.08, box.y0 + box.h * 0.2, box.w * 0.84, box.h * 0.45, box.h * 0.05); }, '#3e4c58', { lip: 0.8 }); P.innerShade('#2a3038', { alpha: 0.24, blurPx: 7 }); };
  popup(null, null, { node: boxFold({ w: 6, d: 2.0, wallH: 2.2, roofH: 0.6, overhang: 0.3, paper: H.paper, seed: 1700, paints: { front: paintTerm, gable: paintTerm, roof: (P) => feltBase(P, '#3f6f9a', 0.1) }, print: { pxPerUnit: 40 } }), height: 3, x, z, yaw, solid: 2 });
  K.clearOfTrain('terminal', x, z, yaw, 6, 2.0); }
{ const [bx, bz] = tPt(SIGN_Z, -5.0); K.stationSign('水頭', 'Shuitou', bx, bz, { yaw: signYaw, scale: 1.25 }); K.clearOfTrain('station sign', bx, bz, signYaw, 4.6 * 1.25, 0.4); }

// casuarinas along the road on the land side, granite boulders between the houses
const POOL = {};
const pool = (name, n, make, o = {}) => { POOL[name] = Array.from({ length: n }, (_, i) => { const [pts, paint] = make(i); return { pts, mat: H.printed(pts, paint, { res: 0.85, ...o }) }; }); };
const stamp = (name, x, z, o = {}) => { const v = POOL[name][Math.floor(rnd() * POOL[name].length)]; return popup(v.pts, null, { materials: v.mat, x, z, ...o }); };
pool('cas', 3, K.casuarina, { cross: true }); pool('rock', 3, K.boulder);
for (let z = -84; z < 64; z += 7.5) { rnd = P2.rng(2000 + z * 7); const [x, zz] = tPt(z + (rnd() - 0.5), -6.2 - rnd() * 0.8); if (z < -20 || (z > -12 && z < 40)) continue; /* none at the opening shot's frame edge, where only a sliver would show */ stamp('cas', x, zz, { cross: true, sway: 0.5, scale: 0.85 + rnd() * 0.3 }); }
for (let k = 0; k < 14; k++) { rnd = P2.rng(2300 + k); const z = -60 + k * 9, [x, zz] = tPt(z, -24 - rnd() * 10); stamp('rock', x, zz, { yaw: tDir(z) + Math.PI + (rnd() - 0.5), scale: 0.8 + rnd() * 0.6 }); }

// the far end: the island's low granite hills, closing the horizon beyond the village and the shore
const hill = (col) => (P) => { const { box } = P; feltBase(P, col, 0.1); P.marks('dab', { color: P2.shade(col, -0.22), alpha: 0.35, size: 0.06, density: 0.6 }); P.layer((g) => { g.fillStyle = P2.shade(col, 0.1); for (let q = 0; q < 14; q++) { g.beginPath(); g.arc(box.x0 + box.w * (q / 14 + 0.03), box.y1 - box.h * (0.1 + (q % 3) * 0.06), box.h * 0.08, 0, 7); g.fill(); } }, P2.shade(col, 0.1), { lip: 0.8 }); P.innerShade(P2.shade(col, -0.6), { alpha: 0.26, blurPx: 10 }); };
const ridge = (w, h, r) => P2.roughen((() => { const p = [[w / 2, 0]]; for (let i = 1; i < 30; i++) { const t = i / 30, px = w / 2 - t * w; p.push([px, h * Math.pow(Math.sin(Math.PI * t), 0.7) * (0.8 + 0.25 * Math.sin(t * 13))]); } p.push([-w / 2, 0]); return p; })(), r);
for (const [x, z, w, h, col] of [[-30, 66, 60, 14, '#7f8f6a'], [10, 68, 50, 11, '#8a9a72'], [-6, 62, 40, 8, '#94a276'], [48, 64, 50, 6, '#a3ad80']]) { rnd = P2.rng(2500 + x); popup(ridge(w, h, rnd), hill(col), { x, z, yaw: Math.PI, solid: w * 0.4 }); }

// ---- life: gulls over the harbour -------------------------------------------------------------------------------------
const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 11, wind: [0.6, 0.2], box: { w: 34, d: 30, h: 9 } });
life.flock({ size: 4, every: 5, height: 9, colors: ['#f6f4ee', '#e8e6e0'] });

// ---- the film: the ferry first, then the bus with the village -----------------------------------------------------------
const trainS = K.motion({ speed: 3.2, accel: 1.6, start: 0.4 });
const CUTS = [3.5];
const shot = (t) => {
  if (t < CUTS[0]) { const u = ease(0, CUTS[0], t), zf = ferryZ(t); return { tgt: [FERRY_X - 4.5, 4.5, zf + 12], azim: Math.PI + 0.42 - 0.12 * u, pitchDeg: 30 - 4 * u, dist: 84 - 10 * u, deep: true }; }
  const u = ease(CUTS[0], LEN, t), z = ENGINE_Z + trainS(t), zf = z + 3; return { tgt: [tX(zf) - 1.5, 3.6, zf + 3], azim: tDir(zf) + Math.PI - 0.2 - 0.06 * u, pitchDeg: 24, dist: 44, deep: true };
};
runFilm(H, K, { LEN, CUTS, shot, trainS, ENG: BUS, ENGINE_Z, steam: null, life, reveal: { z0: -60, z1: 60, start: 0.05, dur: 2.2 },
  onFrame: (t) => { ferry.group.position.set(FERRY_X, FERRY_Y + Math.sin(t * 1.4) * 0.05, ferryZ(t)); ferry.group.rotation.z = Math.sin(t * 1.1) * 0.012; } });
