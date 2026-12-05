// Stop 3 of the Kinmen film: 莒光樓 Juguang Tower. The bus turns east through 金城: it runs RIGHT across the frame,
// the camera at its side. Beyond the road, on its granite plaza among clipped shrubs, stands the tower: a grey granite
// block crowned by a red-and-green palace hall; by the road, the red 莒 phone booth.
//
// PAPER SPEC
// BRIEF    side view: the road across the frame, the 莒 phone booth, the tower on its plaza behind, town roofs and hills.
// PALETTE  gold roof #e2a83a #c88a24, column red #b83a2a, wall #f1ead8, granite #cfc8ba, booth red #d22a26, lawn #8fa262.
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
const TOWER = [19, 6];                                                  // x, z: beyond the road and the plaza's lawns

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
  // the granite plaza round the tower, lawns either side, a paved walk curving in from the road
  torn([[tx - 9.5, tz - 10], [tx + 9.5, tz - 10], [tx + 9.5, tz + 10], [tx - 9.5, tz + 10]], P2.rgba('#d8d4c8', 0.95), 'rgba(250,246,236,0.5)');
  g.strokeStyle = P2.rgba('#a8a498', 0.5); g.lineWidth = 0.05 * ppu; for (let k = -9.5; k <= 9.5; k += 1.2) { g.beginPath(); g.moveTo(X(tx - 9.5), Z(tz + k)); g.lineTo(X(tx + 9.5), Z(tz + k)); g.stroke(); g.beginPath(); g.moveTo(X(tx + k), Z(tz - 10)); g.lineTo(X(tx + k), Z(tz + 10)); g.stroke(); }
  torn([[4, -16], [tx - 9.5, -16], [tx - 9.5, tz - 10], [4, tz - 10]], P2.rgba('#7f9a52', 0.9), 'rgba(250,246,236,0.3)');
  torn([[4, tz + 10], [tx - 9.5, tz + 10], [tx - 9.5, tz + 26], [4, tz + 26]], P2.rgba('#7f9a52', 0.9), 'rgba(250,246,236,0.3)');
  torn([[3.5, tz - 2], [tx - 9.5, tz - 2], [tx - 9.5, tz + 2], [3.5, tz + 2]], P2.rgba('#d8d4c8', 0.95), 'rgba(250,246,236,0.4)');
  K.printRoad(ctx, { z0: -90, z1: 90 });
  drifts((x, y) => { if (gr() < 0.7) { g.strokeStyle = P2.rgba(gr() < 0.5 ? '#6f8a4a' : '#b0b878', 0.7); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (gr() - 0.5) * 3, y - 3 - gr() * 4); g.stroke(); } }, { n: 4000, inside: 0.4 });
});

const BUS = K.placeBus(ENGINE_Z);
K.convoy([['jeep', 26, 7300], ['truck', 35, 7310], ['truck', 44, 7320]], { side: 1 });   // army traffic in the oncoming lane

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

// ---- the plaza furniture: clipped round shrubs, a low hedge, an old cannon on a granite block, and the island's own
// phone booth: a little red house on two red legs whose front is the character 莒 in white, the telephone set in its heart
const shrub = (i) => { const r = P2.rng(3800 + i); return [P2.roughen(P2.fromDrawing((g) => { D.poly(g, (() => { const p = []; for (let k = 0; k <= 30; k++) { const a = Math.PI * k / 30; p.push([-Math.cos(a) * 1.1, Math.pow(Math.sin(a), 0.8) * (2.2 + i * 0.4)]); } return p; })()); }, { w: 2.4, h: 3.2, name: 'shrub' }), r), (P) => { feltBase(P, ['#3f7a3a', '#4a8a40', '#356a34'][i % 3], 0.14); P.marks('dab', { color: '#2a4a24', alpha: 0.4, size: 0.06, density: 0.9 }); P.innerShade('#1a2a14', { alpha: 0.3, blurPx: 7 }); }]; };
const SH = Array.from({ length: 3 }, (_, i) => { const [pts, paint] = shrub(i); return { pts, mat: H.printed(pts, paint, { res: 0.85, cross: true }) }; });
for (const [x, z, sc] of [[9.5, -6, 1.0], [9.8, -2.8, 0.8], [9.5, 3.5, 0.9], [10.5, 9, 1.1], [11, 17, 1.0], [13, -9, 1.2], [26, -6, 1.1], [27, 16, 1.0]]) { const v = SH[Math.floor(rnd() * 3)]; popup(v.pts, null, { materials: v.mat, x, z, cross: true, sway: 0.15, scale: sc }); }
{ const hedge = (P) => { feltBase(P, '#5a8a3e', 0.12); P.marks('dab', { color: '#2f5a24', alpha: 0.4, size: 0.05, density: 0.9 }); P.innerShade('#1a2a14', { alpha: 0.28, blurPx: 6 }); };
  for (const [z0, z1] of [[-14, -2.5], [2.5, 16]]) { const G = new H.THREE.Group(); G.add(standing(plan(1.0, z1 - z0), 1.0, { wall: hedge, roof: hedge }, 3850 + z0)); popup(null, null, { node: G, height: 1.2, x: 8.2, z: (z0 + z1) / 2, yaw: 0, solid: 0.5 }); } }
{ const G = new H.THREE.Group(), granite = (P) => { feltBase(P, '#d8d0ba', 0.1); P.draw((g) => { g.strokeStyle = P2.rgba('#8a8270', 0.6); g.lineWidth = Math.max(1.2 * P.px, P.box.h * 0.01); g.beginPath(); g.moveTo(P.box.x0, P.box.y0 + P.box.h * 0.5); g.lineTo(P.box.x1, P.box.y0 + P.box.h * 0.5); g.stroke(); }); P.innerShade('#3a362e', { alpha: 0.26, blurPx: 6 }); };
  G.add(standing(plan(2.6, 1.8), 1.3, { wall: granite, roof: granite }, 3870));
  G.add(card(P2.fromDrawing((g) => { D.poly(g, [[-1.2, 0], [1.1, 0], [1.0, 0.5], [0.2, 0.9], [-1.1, 0.6]]); D.ell(g, 0.5, 0.42, 0.4, 0.4); }, { w: 2.8, h: 1.1, name: 'carriage' }), (P) => { feltBase(P, '#9a3a34', 0.14); P.innerShade('#3a1410', { alpha: 0.3, blurPx: 4 }); }, 3875, { y: 1.3, z: 0.2 }));
  const barrel = card(P2.fromDrawing((g) => { D.poly(g, [[-0.22, 0], [0.22, 0], [0.13, 3.2], [-0.13, 3.2]]); D.ell(g, 0, 3.2, 0.17, 0.08); }, { w: 0.6, h: 3.4, name: 'barrel' }), (P) => { feltBase(P, '#2e2e30', 0.1); P.innerShade('#0a0a0a', { alpha: 0.3, blurPx: 3 }); }, 3876, { x: 0.3, y: 1.95, z: 0.25 }); barrel.rotation.z = 1.05; G.add(barrel);
  popup(null, null, { node: G, height: 3, x: 10.8, z: 12.5, yaw: -Math.PI / 2, solid: 1.4 }); }
const BOOTH = [6.6, 1.2];
{ const G = new H.THREE.Group(), red = (P) => { feltBase(P, '#d22a26', 0.1); P.innerShade('#4a0a08', { alpha: 0.28, blurPx: 5 }); };
  for (const sx of [-1, 1]) G.add(standing(plan(0.24, 0.24), 1.5, { wall: red, roof: red }, 3880 + sx, { x: sx * 0.5 }));   // the two red legs
  G.add(standing(plan(1.7, 0.9), 2.0, { wall: red, roof: red }, 3884, { y: 1.5, roof: 'pyramid', roofH: 0.7 }));
  const front = P2.fromDrawing((g) => { D.poly(g, [[-0.9, 0], [0.9, 0], [0.9, 2.05], [1.1, 2.0], [0, 2.95], [-1.1, 2.0], [-0.9, 2.05]]); }, { w: 2.3, h: 3.0, name: 'booth front' });
  G.add(card(front, (P) => { const { box } = P; feltBase(P, '#d22a26', 0.1);
    P.layer((g) => { g.fillStyle = '#f6f2ea'; g.beginPath(); g.moveTo(-1.1, box.y0 + 2.0); g.lineTo(0, box.y0 + 2.95); g.lineTo(1.1, box.y0 + 2.0); g.lineTo(0.9, box.y0 + 2.0); g.lineTo(0, box.y0 + 2.75); g.lineTo(-0.9, box.y0 + 2.0); g.fill(); }, '#f6f2ea', { lip: 0.6 });   // the white roof trim
    P.layer((g) => { g.fillStyle = '#f6f2ea'; const y = box.y0;                                                     // 莒 as white bars: two stacked 口 linked by a stroke, the lower one wide
      g.fillRect(-0.32, y + 1.62, 0.64, 0.09); g.fillRect(-0.32, y + 1.88, 0.64, 0.09); g.fillRect(-0.32, y + 1.62, 0.09, 0.35); g.fillRect(0.23, y + 1.62, 0.09, 0.35);
      g.fillRect(-0.05, y + 1.4, 0.1, 0.25);
      g.fillRect(-0.62, y + 1.32, 1.24, 0.1); g.fillRect(-0.62, y + 0.1, 0.1, 1.3); g.fillRect(0.52, y + 0.1, 0.1, 1.3); g.fillRect(-0.62, y + 0.1, 1.24, 0.1); }, '#f6f2ea', { lip: 0.6 });
    P.layer((g) => { g.fillStyle = '#7a1410'; g.fillRect(-0.42, box.y0 + 0.32, 0.84, 0.92); }, '#7a1410', { lip: 0.5 });   // the recess
    P.layer((g) => { g.fillStyle = '#c8b46a'; D.rect(g, -0.18, box.y0 + 0.62, 0.36, 0.5, 0.04); }, '#c8b46a', { lip: 0.5 });   // the telephone
    P.layer((g) => { g.fillStyle = '#2a2a2a'; D.rect(g, -0.26, box.y0 + 0.7, 0.07, 0.36, 0.03); g.fillRect(-0.1, box.y0 + 0.92, 0.2, 0.1); }, '#2a2a2a', { lip: 0.3 });   // handset, keypad
    P.innerShade('#4a0a08', { alpha: 0.28, blurPx: 5 }); }, 3886, { y: 1.45, z: 0.47 }));
  G.add(card(P2.shape.ngon(16, 0.22).map(([x, y]) => [x, y + 0.22]), (P) => { feltBase(P, '#2a5ab0', 0.08); P.draw((g) => K.text(g, 'G', 0, P.box.y0 + 0.22, 0.26, '#f6f2ea')); }, 3888, { y: 1.45 + 2.9, z: 0.5 }));   // the little blue badge on the gable
  popup(null, null, { node: G, height: 5, x: BOOTH[0], z: BOOTH[1], yaw: -Math.PI / 2, scale: 1.5, solid: 1 });
  K.clearOfTrain('phone booth', BOOTH[0], BOOTH[1], 0, 2, 2); }

// the town behind: Minnan houses and 洋樓 along the far side, hills beyond; casuarinas in a row along the road
const POOL = {};
const pool = (name, n, make, o = {}) => { POOL[name] = Array.from({ length: n }, (_, i) => { const [pts, paint] = make(i); return { pts, mat: H.printed(pts, paint, { res: 0.85, ...o }) }; }); };
const stamp = (name, x, z, o = {}) => { const v = POOL[name][Math.floor(rnd() * POOL[name].length)]; return popup(v.pts, null, { materials: v.mat, x, z, ...o }); };
pool('cas', 3, K.casuarina, { cross: true }); pool('broad', 3, K.broadleaf, { cross: true });
for (const [x, z, k, yl] of [[26, -22, 0, 0], [30, -10, 1, 1], [27, 20, 2, 0], [31, 32, 3, 1], [24, -36, 4, 0], [34, 46, 5, 0], [36, 2, 6, 0]]) {
  const node = yl ? K.yanglou(3400 + k * 40, { col: k % 2 ? '#ecdcbc' : '#e2d2b8' }) : K.minnanHouse(3500 + k * 50);
  popup(null, null, { node, height: 6, x, z, yaw: -Math.PI / 2 + (rnd() - 0.5) * 0.1, solid: 3 });
}
for (let z = -80; z < 80; z += 7) { rnd = P2.rng(3600 + z * 3); if (Math.abs(z - TOWER[1]) < 12 || Math.abs(z - SIGN_Z) < 4 || Math.abs(z - BOOTH[1]) < 4) continue; stamp(rnd() < 0.6 ? 'cas' : 'broad', 6.5 + rnd() * 2, z + (rnd() - 0.5) * 2, { cross: true, sway: 0.5, scale: 0.75 + rnd() * 0.3 }); }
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
