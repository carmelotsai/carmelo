// Segment 7 of the Kansai film: 通天閣 Tsūtenkaku and Shinsekai. Down the old shopping street, its loud signs sticking out
// on both sides (kushikatsu, takoyaki, a giant puffer-fish lantern), to the steel tower standing on its four legs at the
// end; behind it the orange-banded loop-line train runs left along the viaduct.
//
// PAPER SPEC
// BRIEF    the street running into the frame, signs either side, the tower at its end, the viaduct and train behind.
// PALETTE  tower #eceae4 #9aa2a8, neon #e8402e #f0c83a #3a8ad8, shop fronts #e2dcd0 #c8442a, viaduct #b8b4aa.
// LIGHT    clear afternoon.
// FORMAT   1080x1920, 6 s.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from '../harness.js';
import { createKansaiKit, KLIGHT, KLENS } from '../kansai-kit.js';
import { runFilm, ease } from './film.js';

const VX = -17, VE = 6.2;                                                              // the viaduct's line and height
const tX = () => VX, tDir = () => 0, tE = () => VE;
const ENGINE_Z = -24, LEN = 6.0, TOWER = [-2, 0];
const H = createHarness({
  ground: '#b8b2a4', stock: '#f4efe4',
  bounds: { x0: -70, x1: 70, z0: -90, z1: 90 },
  view: { yaw: 90, pitch: 30, dist: 60, target: [0, 4, 0] },
  lens: { ao: 1.4, aoRadius: 1.8, aoTint: '#2a2a30', exposure: 0.9, contrast: 1.08, shadowLift: 0.03, ...KLENS },
  light: KLIGHT, roam: true, autoOpen: false, crossTurn: 40,
});
const K = createKansaiKit(H, { x: tX, dir: tDir, elev: tE });
const { D, JC, feltBase, popup, standing, plan, card } = K;
let rnd = P2.rng(7101);

H.printGround(({ g, ppu, X, Z, rnd: gr, washes, torn }) => {
  washes(['#b8b2a4', '#aaa496', '#c0baac']);
  const rect = (x0, z0, x1, z1, col, fr = 'rgba(0,0,0,0)') => torn([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], col, fr);
  rect(-8, -4, 70, 4, '#8a8682');                                                     // the shopping street
  for (let x = -6; x < 70; x += 2.4) rect(x, -3.8, x + 1.2, 3.8, P2.rgba('#a8a29a', 0.4));
  rect(-14, -90, -9, 90, '#8a8682');                                                  // the cross street under the tower
  rect(-8, -4, 4, 4, '#9a9690');
});

// ---- the loop line viaduct: concrete piers and a deck with the track printed on it ---------------------------------------
{ const conc = (P) => { feltBase(P, '#b8b4aa', 0.06); P.innerShade('#2a2a2a', { alpha: 0.26, blurPx: 6 }); };
  const deck = (P) => { const { box } = P; feltBase(P, JC.ballast, 0.08); P.layer((g) => { g.fillStyle = '#5a4a3a'; for (let y = box.y0; y < box.y1; y += 0.7) g.fillRect(box.x0 + box.w * 0.2, y, box.w * 0.6, 0.28); }, '#5a4a3a', { lip: 0.4 }); P.layer((g) => { g.fillStyle = '#8a8e92'; for (const f of [0.36, 0.64]) g.fillRect(box.x0 + box.w * f - 0.06, box.y0 - 1, 0.12, box.h + 2); }, '#8a8e92', { lip: 0.4 }); };
  const G = new H.THREE.Group();
  G.add(standing(plan(5, 180), 0.8, { wall: conc, roof: deck }, 7200, { y: VE - 0.8 }));
  for (let z = -86; z < 90; z += 9) G.add(standing(plan(3.2, 1.2), VE - 0.8, { wall: conc, roof: conc }, 7201, { z }));
  for (const s of [-1, 1]) G.add(standing(plan(0.2, 180), 0.9, { wall: conc, roof: conc }, 7202, { x: s * 2.5, y: VE }));
  popup(null, null, { node: G, height: VE, x: VX, z: 0, yaw: 0, level: true, solid: 10 });
}
K.catenary({ z0: -84, z1: 86, every: 10, side: 1, off: 2.2 });

// ---- Tsūtenkaku: four legs over the crossroads, the shaft with its bands of light, the deck, the dome and mast --------------
{ const steel = (P) => { const { box } = P; feltBase(P, '#eceae4', 0.05); P.layer((g) => { g.fillStyle = '#9aa2a8'; for (let y = box.y0; y < box.y1; y += 0.9) g.fillRect(box.x0 - 1, y, box.w + 2, 0.08); for (let x = box.x0; x < box.x1; x += 0.9) g.fillRect(x, box.y0 - 1, 0.08, box.h + 2); }, '#9aa2a8', { lip: 0.3 }); P.innerShade('#2a3038', { alpha: 0.22, blurPx: 6 }); };
  const neon = (P) => { const { box } = P; feltBase(P, '#eceae4', 0.05); P.layer((g) => { const cols = ['#e8402e', '#f0c83a', '#3a8ad8', '#4ab86a', '#e8402e']; cols.forEach((c, i) => { g.fillStyle = c; g.fillRect(box.x0 - 1, box.y0 + box.h * (0.12 + i * 0.17), box.w + 2, box.h * 0.09); }); }, '#e8402e', { lip: 0.4 }); P.innerShade('#2a3038', { alpha: 0.2, blurPx: 6 }); };
  const deckP = (P) => { const { box } = P; feltBase(P, '#f2f0ea', 0.05); P.layer((g) => { g.fillStyle = '#3a4a5a'; g.fillRect(box.x0 - 1, box.y0 + box.h * 0.3, box.w + 2, box.h * 0.45); }, '#3a4a5a', { lip: 0.4 }); P.layer((g) => { g.fillStyle = '#d8b04a'; g.fillRect(box.x0 - 1, box.y0 + box.h * 0.82, box.w + 2, box.h * 0.08); }, '#d8b04a', { lip: 0.3 }); P.innerShade('#2a3038', { alpha: 0.2, blurPx: 6 }); };
  const white = (P) => { feltBase(P, '#f2f0ea', 0.05); P.innerShade('#2a3038', { alpha: 0.2, blurPx: 6 }); };
  const G = new H.THREE.Group();
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) G.add(standing(plan(1.0, 1.0), 6.5, { wall: steel, roof: steel }, 7300, { x: sx * 3.4, z: sz * 3.4 }));
  for (const s of [-1, 1]) { G.add(standing(plan(7.8, 1.0), 1.2, { wall: steel, roof: steel }, 7301, { y: 5.3, z: s * 3.4 })); G.add(standing(plan(1.0, 7.8), 1.2, { wall: steel, roof: steel }, 7302, { x: s * 3.4, y: 5.3 })); }
  G.add(standing(plan(6.4, 6.4), 2.2, { wall: steel, roof: steel }, 7303, { y: 6.5 }));
  G.add(standing(plan(4.4, 4.4), 6, { wall: steel, roof: steel }, 7304, { y: 8.7 }));
  G.add(standing(plan(4.0, 4.0), 6.4, { wall: neon, roof: steel }, 7305, { y: 14.7 }));
  G.add(standing(plan(6.6, 6.6), 3.0, { wall: deckP, roof: white }, 7306, { y: 21.1 }));
  G.add(standing(plan(4.4, 4.4), 1.6, { wall: deckP, roof: white }, 7307, { y: 24.1 }));
  G.add(standing(P2.shape.ngon(12, 2.0), 0.6, { wall: white, roof: white }, 7308, { y: 25.7, roof: 'pyramid', roofH: 1.6 }));
  G.add(standing(P2.shape.ngon(6, 0.12), 4.2, { wall: white, roof: white }, 7309, { y: 27.4 }));
  popup(null, null, { node: G, height: 31, x: TOWER[0], z: TOWER[1], yaw: 0, level: true, solid: 8 });
  // the clock face on the street side
  const clock = popup(P2.shape.ngon(32, 1.5), (P) => { const { box } = P; feltBase(P, '#f8f6f0', 0.04); P.layer((g) => { g.strokeStyle = '#2a2a2a'; g.lineWidth = 0.08; for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; g.beginPath(); g.moveTo(Math.cos(a) * 1.15, box.y0 + 1.5 + Math.sin(a) * 1.15); g.lineTo(Math.cos(a) * 1.35, box.y0 + 1.5 + Math.sin(a) * 1.35); g.stroke(); } g.lineWidth = 0.12; g.beginPath(); g.moveTo(0, box.y0 + 1.5); g.lineTo(0.5, box.y0 + 2.2); g.moveTo(0, box.y0 + 1.5); g.lineTo(0.8, box.y0 + 1.2); g.stroke(); }, '#2a2a2a', { lip: 0.3 }); }, { x: TOWER[0] + 2.25, z: TOWER[1], yaw: Math.PI / 2, solid: 0.1 });
  clock.group.position.y += 9.6;
}

// ---- Shinsekai: shop fronts both sides of the street, loud signs sticking out toward us -----------------------------------
const SIGNS = [['串カツ', '#c8442a', '#f8f0d8'], ['たこ焼', '#f0c83a', '#2a2a2a'], ['ふぐ', '#3a8ad8', '#ffffff'], ['ホルモン', '#2a2a2a', '#f0c83a'], ['通天閣', '#e8402e', '#ffffff'], ['うどん', '#f8f0d8', '#c8442a'], ['射的', '#4ab86a', '#ffffff'], ['だるま', '#c8442a', '#f0c83a']];
const signPaint = (txt, bg, fg) => (P) => { const { box } = P; feltBase(P, bg, 0.06);
  P.layer((g) => { g.save(); const n = [...txt].length, fs = Math.min(box.w * 0.8, box.h * 0.82 / n); [...txt].forEach((ch, i) => K.text(g, ch, 0, box.y1 - box.h * 0.09 - fs * (i + 0.5), fs, fg)); g.restore(); }, fg, { lip: 0.5 });
  P.layer((g) => { g.strokeStyle = fg; g.lineWidth = 0.08; g.strokeRect(box.x0 + 0.1, box.y0 + 0.1, box.w - 0.2, box.h - 0.2); }, fg, { lip: 0.3 }); P.innerShade('#1a1a1a', { alpha: 0.2, blurPx: 4 }); };
for (const side of [-1, 1]) for (let i = 0; i < 9; i++) {
  rnd = P2.rng(7400 + i * 2 + (side > 0 ? 1 : 0));
  const x = 8 + i * 6.4, w = 6, h = 4 + rnd() * 5, z = side * 7.2;
  popup(null, null, { node: K.block(7400 + i * 2 + (side > 0 ? 1 : 0), { w, d: 6, h, col: ['#e2dcd0', '#ece6da', '#d8cbb8', '#e8d8c0'][i % 4] }), height: h, x, z, yaw: 0, level: true, res: 0.6 });
  const [txt, bg, fg] = SIGNS[(i * 3 + (side > 0 ? 1 : 0)) % SIGNS.length];
  const sh = 3.4 + rnd() * 1.6, sp = P2.fromDrawing((g) => D.rect(g, -0.5, 0, 1.0, sh), { w: 1.2, h: sh + 0.2, name: 'sign' });
  const s = popup(sp, signPaint(txt, bg, fg), { x: x - w / 2 + 0.8, z: side * 4.6, yaw: Math.PI / 2, solid: 0.15, res: 0.8 }); s.group.position.y += 2.4;
  // an awning and a row of red lanterns along each front
  const aw = popup(null, null, { node: (() => { const G2 = new H.THREE.Group(); G2.add(standing(plan(w - 0.4, 1.2), 0.15, { wall: (P) => feltBase(P, ['#c8442a', '#2e5a8a', '#e8a83a'][i % 3], 0.06), roof: (P) => { const { box } = P; feltBase(P, ['#c8442a', '#2e5a8a', '#e8a83a'][i % 3], 0.06); P.layer((g) => { g.fillStyle = '#f8f0d8'; for (let x2 = box.x0; x2 < box.x1; x2 += 1.0) g.fillRect(x2, box.y0 - 1, 0.5, box.h + 2); }, '#f8f0d8', { lip: 0.3 }); } }, 7500 + i, { y: 2.3 })); return G2; })(), height: 2.5, x, z: side * 4.0, yaw: 0, level: true });
}
// the giant puffer-fish lantern over a shop on the right
{ const fishPts = P2.fromDrawing((g) => { D.ell(g, 0, 1.2, 1.5, 1.1); D.poly(g, [[-1.3, 1.2], [-2.3, 1.9], [-2.3, 0.5]]); for (let k = 0; k < 10; k++) { const a = k * 0.62; D.poly(g, [[Math.cos(a) * 1.3, 1.2 + Math.sin(a) * 0.95], [Math.cos(a + 0.12) * 1.75, 1.2 + Math.sin(a + 0.12) * 1.3], [Math.cos(a + 0.24) * 1.3, 1.2 + Math.sin(a + 0.24) * 0.95]]); } }, { w: 4.8, h: 2.6, name: 'fugu' });
  const fishP = (P) => { const { box } = P; feltBase(P, '#f0e8d0', 0.06); P.layer((g) => { g.fillStyle = '#e8b048'; g.beginPath(); g.ellipse(0, box.y0 + 1.5, 1.4, 0.7, 0, 0, 7); g.fill(); g.fillStyle = '#5a6a7a'; for (let k = 0; k < 12; k++) { g.beginPath(); g.arc(-1 + (k % 6) * 0.4, box.y0 + 1.6 + Math.floor(k / 6) * 0.35, 0.09, 0, 7); g.fill(); } }, '#e8b048', { lip: 0.5 }); P.layer((g) => { g.fillStyle = '#1a1a1a'; g.beginPath(); g.arc(1.0, box.y0 + 1.5, 0.16, 0, 7); g.fill(); g.fillStyle = '#c8442a'; g.beginPath(); g.ellipse(1.4, box.y0 + 1.05, 0.14, 0.09, 0, 0, 7); g.fill(); }, '#1a1a1a', { lip: 0.4 }); P.innerShade('#5a4a2a', { alpha: 0.24, blurPx: 6 }); };
  const f = popup(fishPts, fishP, { x: 30, z: -4.4, yaw: Math.PI / 2, scale: 1.0, solid: 0.6 }); f.group.position.y += 4.6;
}
K.jpSign('新世界', 'しんせかい', 'Shinsekai', 26, 3.4, { yaw: Math.PI / 2 + 0.4, scale: 0.95, stripe: '#c8442a' });
// people strolling the street
for (let i = 0; i < 16; i++) { rnd = P2.rng(7600 + i); K.person(7600 + i, { x: 4 + rnd() * 50, z: (rnd() - 0.5) * 6, yaw: Math.PI / 2 + (rnd() - 0.5) * 0.6, scale: 1.05 }); }
// the city around: blocks beyond the viaduct and behind the shops
let bk = 0;
for (let x = -66; x < 66; x += 7) for (let z = -84; z < 86; z += 7) {
  rnd = P2.rng(7700 + bk++);
  if (Math.abs(z) < 11 && x > -10) continue;
  if (Math.abs(x - VX) < 6) continue;
  if (Math.abs(x - TOWER[0]) < 9 && Math.abs(z - TOWER[1]) < 9) continue;
  if (x > -14 && x < -8) continue;
  if (rnd() < 0.3) continue;
  const h = 3 + rnd() * (x < VX ? 12 : 6);
  popup(null, null, { node: K.block(7800 + bk, { w: 5, d: 5, h, col: ['#e2dcd0', '#d2ccc0', '#c8c2b6', '#ece6da'][bk % 4] }), height: h, x, z, yaw: 0, level: true, res: 0.6 });
}

// ---- the loop-line train on the viaduct --------------------------------------------------------------------------------------
const ENG = K.emu(ENGINE_Z, { livery: 'loop', cars: 6 });
const trainS = K.motion({ speed: 9, accel: 50, start: 0 });
const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 4, seed: 72, wind: [0.3, 0.2], box: { w: 40, d: 34, h: 14 } });
life.flock({ size: 5, every: 6, height: 20, colors: ['#3a3040', '#4a3a44'] });
const CUTS = [3.0];
const shot = (t) => {
  if (t < CUTS[0]) { const u = ease(0, CUTS[0], t); return { tgt: [6 - 6 * u, 9 + 2 * u, 0], azim: Math.PI / 2 + 0.06, pitchDeg: 13 - 2 * u, dist: 64 - 10 * u, deep: true }; }
  const u = ease(CUTS[0], LEN, t); return { tgt: [-6, 13 + 2 * u, 2], azim: Math.PI / 2 + 0.55 - 0.12 * u, pitchDeg: 9 + 4 * u, dist: 56, deep: true };
};
runFilm(H, K, { LEN, CUTS, shot, trainS, ENG, ENGINE_Z, steam: null, life, reveal: { z0: -60, z1: 80, start: 0.0, dur: 1.4 } });
