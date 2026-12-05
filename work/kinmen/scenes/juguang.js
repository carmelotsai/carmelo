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

const C = { stone: '#c6c6c0', roof: '#3f7a5e', beam: '#2f8a8a', gold: '#e2a83a', goldDeep: '#b8801e', red: '#c0322a', wall: '#f1ead8', pond: '#5f9fa8', lawn: '#8fa262', lawnB: '#a2ae6c' };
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

// ---- 莒光樓: a two-storey block of grey granite (rows of windows, an arched door, round oculi), a white balustrade round
// its roof, and on top a palace hall: red columns, a green-and-blue painted beam, a green tiled hip-and-gable roof with red
// eaves sweeping up at the corners ---------------------------------------------------------------------------------------
const paintBlock = (front) => (P) => {
  const { box } = P, cx = (box.x0 + box.x1) / 2;
  feltBase(P, C.stone, 0.08); P.marks('dab', { color: '#8a8a84', alpha: 0.3, size: 0.035, density: 0.6 });
  P.draw((g) => { g.strokeStyle = P2.rgba('#8a8a82', 0.45); g.lineWidth = Math.max(1.2 * P.px, box.h * 0.004); for (let y = box.y0 + box.h * 0.06; y < box.y1; y += box.h * 0.06) { g.beginPath(); g.moveTo(box.x0, y); g.lineTo(box.x1, y); g.stroke(); } });   // ashlar courses
  P.layer((g) => { g.fillStyle = P2.shade(C.stone, 0.1); for (const fy of [0.47, 0.9]) g.fillRect(box.x0 - 1, box.y0 + box.h * fy, box.w + 2, box.h * 0.05); g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.06); for (const fx of [0, 0.94]) g.fillRect(box.x0 + box.w * fx, box.y0, box.w * 0.06, box.h); }, P2.shade(C.stone, 0.1), { lip: 0.8 });   // cornices, corner pilasters
  P.layer((g) => { g.fillStyle = '#4a5a62'; const xs = front ? [0.14, 0.28, 0.72, 0.86] : [0.16, 0.33, 0.5, 0.67, 0.84]; for (const fx of xs) { D.rect(g, box.x0 + box.w * fx - box.w * 0.04, box.y0 + box.h * 0.18, box.w * 0.08, box.h * 0.18, box.w * 0.005); D.rect(g, box.x0 + box.w * fx - box.w * 0.04, box.y0 + box.h * 0.6, box.w * 0.08, box.h * 0.18, box.w * 0.005); } }, '#4a5a62', { lip: 0.6 });   // two rows of windows
  P.draw((g) => { g.strokeStyle = P2.rgba('#e8e8e2', 0.7); g.lineWidth = Math.max(1.2 * P.px, box.w * 0.004); const xs = front ? [0.14, 0.28, 0.72, 0.86] : [0.16, 0.33, 0.5, 0.67, 0.84]; for (const fx of xs) for (const fy of [0.27, 0.69]) { g.beginPath(); g.moveTo(box.x0 + box.w * (fx - 0.04), box.y0 + box.h * fy); g.lineTo(box.x0 + box.w * (fx + 0.04), box.y0 + box.h * fy); g.stroke(); } });
  if (front) {
    P.layer((g) => { g.fillStyle = '#5a2a22'; const w = box.w * 0.14, x0 = cx - w / 2, y0 = box.y0 + box.h * 0.05, h = box.h * 0.32; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0, y0 + h - w / 2); g.arc(cx, y0 + h - w / 2, w / 2, Math.PI, 0, true); g.lineTo(x0 + w, y0); g.closePath(); g.fill(); }, '#5a2a22', { lip: 0.8 });   // the arched door
    P.layer((g) => { g.fillStyle = '#4a5a62'; g.beginPath(); g.arc(cx, box.y0 + box.h * 0.7, box.w * 0.045, 0, 7); g.fill(); }, '#4a5a62', { lip: 0.6 });   // the round window above it
    P.layer((g) => { g.fillStyle = P2.shade(C.stone, -0.1); for (const s of [-1, 1]) D.rect(g, cx + s * box.w * 0.14 - box.w * 0.035, box.y0 + box.h * 0.55, box.w * 0.07, box.h * 0.3, box.w * 0.01); }, P2.shade(C.stone, -0.1), { lip: 0.5 });   // carved panels
  }
  P.innerShade('#2a2e30', { alpha: 0.26, blurPx: 8 });
};
const paintHall = (P) => {
  const { box } = P;
  feltBase(P, '#f2ece0', 0.06);
  P.layer((g) => { g.fillStyle = C.red; for (let i = 0; i <= 4; i++) g.fillRect(box.x0 + box.w * (0.03 + i * 0.235) - box.w * 0.025, box.y0, box.w * 0.05, box.h); }, C.red, { lip: 1 });   // red columns
  P.layer((g) => { g.fillStyle = '#7a2a1e'; for (let i = 0; i < 4; i++) D.rect(g, box.x0 + box.w * (0.06 + i * 0.235), box.y0 + box.h * 0.08, box.w * 0.17, box.h * 0.6, box.w * 0.01); }, '#7a2a1e', { lip: 0.6 });   // lattice doors
  P.draw((g) => { g.strokeStyle = P2.rgba('#e8c88a', 0.6); g.lineWidth = Math.max(1.2 * P.px, box.h * 0.015); for (let i = 0; i < 4; i++) for (let k = 1; k < 4; k++) { const x = box.x0 + box.w * (0.06 + i * 0.235 + k * 0.0425); g.beginPath(); g.moveTo(x, box.y0 + box.h * 0.1); g.lineTo(x, box.y0 + box.h * 0.66); g.stroke(); } });
  P.layer((g) => { g.fillStyle = C.beam; g.fillRect(box.x0 - 1, box.y1 - box.h * 0.26, box.w + 2, box.h * 0.26 + 1); }, C.beam, { lip: 0.8 });   // the painted beam
  P.layer((g) => { const cols = ['#2a5a9a', '#f2ece0', '#e8b83a']; for (let i = 0; i < 10; i++) { g.fillStyle = cols[i % 3]; g.beginPath(); g.ellipse(box.x0 + box.w * (0.05 + i * 0.1), box.y1 - box.h * 0.13, box.w * 0.03, box.h * 0.07, 0, 0, 7); g.fill(); } }, '#2a5a9a', { lip: 0.5 });
  P.innerShade('#4a3a2a', { alpha: 0.24, blurPx: 7 });
};
const paintGreen = (P) => { const { box } = P; feltBase(P, C.roof, 0.12); P.layer((g) => { g.fillStyle = P2.shade(C.roof, -0.25); for (let x = box.x0; x < box.x1; x += box.w * 0.03) g.fillRect(x, box.y0 - 1, box.w * 0.011, box.h + 2); }, P2.shade(C.roof, -0.25), { lip: 0.6 }); P.innerShade('#0e2a20', { alpha: 0.3, blurPx: 7 }); };
// an eave seen face on: a red fascia whose ends sweep up into pointed corners, green tiles above it
const eavePts = (w, h) => P2.fromDrawing((g) => { D.poly(g, [[-w / 2 - 0.7, h * 0.75], [-w / 2 - 0.2, 0.2], [-w / 2 + 0.4, 0], [w / 2 - 0.4, 0], [w / 2 + 0.2, 0.2], [w / 2 + 0.7, h * 0.75], [w / 2 + 0.1, h * 0.45], [w / 2 - 0.9, h], [-w / 2 + 0.9, h], [-w / 2 - 0.1, h * 0.45]]); }, { w: w + 1.6, h: h + 0.1, name: 'eave' });
const paintEave = (P) => { const { box } = P; paintGreen(P); P.layer((g) => { g.fillStyle = C.red; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.22 + 1); }, C.red, { lip: 0.8 }); P.layer((g) => { g.fillStyle = C.beam; g.fillRect(box.x0 - 1, box.y0 + box.h * 0.22, box.w + 2, box.h * 0.06); }, C.beam, { lip: 0.5 }); };
const balPts = (L) => P2.fromDrawing((g) => { D.rect(g, -L / 2, 0.58, L, 0.12); D.rect(g, -L / 2, 0, L, 0.1); for (let x = -L / 2; x <= L / 2 + 1e-6; x += L / 8) D.rect(g, x - 0.09, 0, 0.18, 0.8); for (let x = -L / 2 + 0.25; x < L / 2 - 0.1; x += 0.3) D.rect(g, x - 0.04, 0.08, 0.08, 0.52); }, { w: L + 0.3, h: 0.85, name: 'balustrade' });
const paintBal = (P) => { feltBase(P, '#f4f2ec', 0.06); P.innerShade('#4a4a46', { alpha: 0.24, blurPx: 4 }); };
const tower = (() => {
  const G = new H.THREE.Group(), s = 3200, BW = 8.4, BH = 5.6, HW = 5.6, HH = 1.8;
  G.add(standing(plan(BW + 1.2, BW + 1.2), 0.5, { wall: (P) => { feltBase(P, C.stone, 0.1); P.innerShade('#3a362e', { alpha: 0.26, blurPx: 5 }); }, roof: (P) => feltBase(P, '#dcdcd4', 0.06) }, s, { z: 0 }));   // the plinth
  G.add(standing(plan(BW, BW), BH, { wall: [paintBlock(true), paintBlock(false), paintBlock(false), paintBlock(false)], roof: (P) => feltBase(P, '#d4d2ca', 0.06) }, s + 10, { y: 0.5, z: 0 }));
  const top = 0.5 + BH;
  for (const [ry, ox, oz] of [[0, 0, BW / 2 - 0.15], [Math.PI, 0, -BW / 2 + 0.15], [Math.PI / 2, BW / 2 - 0.15, 0], [-Math.PI / 2, -BW / 2 + 0.15, 0]]) G.add(card(balPts(BW - 0.3), paintBal, s + 20, { x: ox, y: top, z: oz, ry }));   // the roof balustrade
  G.add(standing(plan(HW, HW), HH, { wall: paintHall, roof: paintGreen }, s + 30, { y: top, z: 0, roof: 'pyramid', roofH: 2.0 }));   // the hall and its hip roof
  for (const ry of [0, Math.PI, Math.PI / 2, -Math.PI / 2]) { const pv = new H.THREE.Group(); pv.rotation.y = ry; const e = card(eavePts(HW + 1.0, 1.1), paintEave, s + 40, {}); e.position.set(0, 0, HW / 2 + 0.5); e.rotation.x = -0.5; pv.add(e); pv.position.y = top + HH - 0.15; G.add(pv); }   // the sweeping eaves
  const gable = P2.fromDrawing((g) => { D.poly(g, [[-1.3, 0], [1.3, 0], [0, 1.15]]); }, { w: 2.7, h: 1.2, name: 'gable' });
  for (const ry of [0, Math.PI]) { const pv = new H.THREE.Group(); pv.rotation.y = ry; const gc = card(gable, (P) => { feltBase(P, '#3a9a9a', 0.1); P.layer((g) => { g.fillStyle = C.red; g.beginPath(); g.moveTo(-1.3, P.box.y0); g.lineTo(0, P.box.y0 + 1.15); g.lineTo(1.3, P.box.y0); g.lineTo(1.1, P.box.y0); g.lineTo(0, P.box.y0 + 0.95); g.lineTo(-1.1, P.box.y0); g.fill(); }, C.red, { lip: 0.6 }); P.innerShade('#0e2a2a', { alpha: 0.28, blurPx: 5 }); }, s + 50, {}); gc.position.set(0, top + HH + 0.8, 0.95); pv.add(gc); G.add(pv); }   // the hip-and-gable's painted gable
  const ridge = P2.fromDrawing((g) => { D.poly(g, [[-1.6, 0], [1.6, 0], [1.9, 0.55], [1.5, 0.3], [-1.5, 0.3], [-1.9, 0.55]]); D.ell(g, 0, 0.45, 0.16, 0.3); }, { w: 4, h: 0.8, name: 'ridge' });
  G.add(card(ridge, (P) => { feltBase(P, C.red, 0.12); P.innerShade('#3a140c', { alpha: 0.3, blurPx: 4 }); }, s + 60, { y: top + HH + 1.9, z: 0 }));   // the red ridge with its finial
  G.add(card(P2.shape.roundedRect(2.0, 0.6, 0.06).map(([px, py]) => [px, py + 0.3]), (P) => { feltBase(P, '#f2ece0', 0.06); P.layer((g) => { g.fillStyle = '#2a2a2a'; D.rect(g, -0.92, P.box.y0 + 0.04, 1.84, 0.52, 0.04); }, '#2a2a2a', { lip: 0.4 }); P.draw((g) => K.text(g, '莒光樓', 0, P.box.y0 + 0.3, 0.36, '#f0d24a')); }, s + 70, { y: top + HH - 0.45, z: HW / 2 + 0.06 }));   // the name plaque on the beam
  return G;
})();
popup(null, null, { node: tower, height: 18, x: TOWER[0], z: TOWER[1], yaw: -Math.PI / 2, scale: 1.4, solid: 6 });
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
