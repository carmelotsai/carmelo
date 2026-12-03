// Segment 2 of the round-island film: 西螺大橋 Xiluo Bridge over the 濁水溪 Zhuoshui River. The paper Shay crosses the long
// red Warren-truss bridge (it once carried a sugar railway track down its middle) above a wide braided riverbed of
// gravel bars, grey-green channels, silvergrass and the riverbed watermelon fields. It never stops.
//
// PAPER SPEC
// BRIEF    the red steel truss bridge running into the distance, the train inside the trusses, the river's gravel
//          bars and channels far below, the blue Central Range far off. Bright, open, a midday crossing.
// PALETTE  gravel #c4b89e, water #7f9ea2 / #93b2b0, truss red #c23a2e, concrete #b9b2a4, deck #8c857a,
//          silvergrass #e8dcc0, field green #7a9a52, far peaks #7d8cc0.
// LIGHT    a clear day: warm white key high from the left, cool fill, light haze.
// FORMAT   1080x1920, 7 s; segment 2 of 9.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness, MOODS } from '../harness.js';
import { createRailKit } from '../rail-kit.js';
import { runFilm, ease } from './film.js';

const C = { gravel: '#aeb0aa', gravelD: '#9a9c96', water: '#7f9ea2', waterL: '#a3bfbc', red: '#c23a2e', redD: '#8e2a22', concrete: '#b9b2a4', deck: '#8c857a', grass: '#e8dcc0', field: '#7a9a52', peak: '#7f96b4', peakB: '#a6b8cc' };
const tX = () => 0, tDir = () => 0;
const DECK = 2.6;                                     // the deck's top: the line's height over the whole river
const ENGINE_Z = -22, LEN = 7.5;
const DAY = { key: '#fff0d8', ki: 3.1, dir: [-0.62, 0.72, 0.38], fill: '#b8c8e0', fi: 0.9, sky: '#eef2f2', skyG: '#9a9280', si: 0.5, leak: '#7a6a5a',
  post: { exposure: 0.88, tint: [1.01, 1.0, 0.99], saturation: 1.0, haze: '#e2e6e4', hazeStart: 34, hazeEnd: 120, hazeAmount: 0.35, vignette: 0.06, vignetteColor: '#2a2a30' } };
const H = createHarness({
  ground: C.gravel, stock: '#f4efe4',
  bounds: { x0: -70, x1: 70, z0: -90, z1: 40 },
  view: { pitch: 40, dist: 60, target: [0, 3, -10] },
  moods: { ...MOODS, day: DAY }, mood: 'day',
  lens: { ao: 1.4, aoRadius: 1.8, aoTint: '#3a3028', contrast: 1.1, shadowLift: 0.02 },
  roam: true, autoOpen: false, crossTurn: 40,
});
const K = createRailKit(H, { x: tX, dir: tDir, elev: () => DECK });
const { D, feltBase, popup, standing, card, plan } = K;
let rnd = P2.rng(2201);

// the river runs across the bridge (along x); its channels wander
const chan = (k) => (x) => -58 + k * 19 + Math.sin(x * 0.06 + k * 1.7) * 4 + Math.sin(x * 0.13 + k) * 1.5;
const BANK_N = 26;                                    // the far (north) bank: fields and a levee beyond z = 26

// ---- the printed ground: gravel bars, channels, the watermelon fields, the north bank -----------------------------
H.printGround(({ g, ppu, X, Z, rnd: gr, washes, torn, band, ribbon, drifts }) => {
  washes([C.gravel, '#bcbcb4', C.gravelD, C.gravel, '#a4a69e']);
  const strip = (f, w, col, fringe) => { const top = [], bot = []; for (let x = -70; x <= 70; x += 1.5) { top.push([x, f(x) - w(x)]); bot.push([x, f(x) + w(x)]); } torn([...top, ...bot.reverse()], col, fringe); };
  for (let k = 0; k < 4; k++) { strip(chan(k), (x) => 2.2 + 1.2 * Math.sin(x * 0.09 + k), C.water, 'rgba(236,240,236,0.6)'); strip(chan(k), (x) => 1.0 + 0.6 * Math.sin(x * 0.09 + k), C.waterL, 'rgba(0,0,0,0)'); }
  for (let k = 0; k < 500; k++) { const x = -70 + gr() * 140, kk = Math.floor(gr() * 4), z = chan(kk)(x) + (gr() - 0.5) * 3; g.strokeStyle = P2.rgba('#eef4f0', 0.6); g.lineWidth = 0.07 * ppu; g.beginPath(); g.moveTo(X(x) - 0.5 * ppu, Z(z)); g.lineTo(X(x) + 0.5 * ppu, Z(z)); g.stroke(); }
  // the watermelon fields on the bars: rows of dark green with the fruit dotted along them
  for (const [x0, z0, w, d] of [[-46, -48, 18, 7], [14, -30, 22, 8], [-30, -12, 16, 6], [26, 5, 18, 6], [-52, 8, 14, 6]]) {
    torn([[x0, z0], [x0 + w, z0], [x0 + w, z0 + d], [x0, z0 + d]], '#a89a76', 'rgba(240,236,220,0.4)');
    for (let r = 0; r < d; r += 0.9) { g.strokeStyle = P2.rgba('#4f7a3a', 0.85); g.lineWidth = 0.42 * ppu; g.beginPath(); g.moveTo(X(x0 + 0.4), Z(z0 + r + 0.4)); g.lineTo(X(x0 + w - 0.4), Z(z0 + r + 0.4)); g.stroke();
      for (let q = x0 + 0.8; q < x0 + w - 0.6; q += 1.2 + gr()) { g.fillStyle = '#2f5a2a'; g.beginPath(); g.ellipse(X(q), Z(z0 + r + 0.4), 0.26 * ppu, 0.2 * ppu, 0, 0, 7); g.fill(); g.strokeStyle = P2.rgba('#a8c870', 0.8); g.lineWidth = 0.04 * ppu; g.beginPath(); g.moveTo(X(q - 0.2), Z(z0 + r + 0.4)); g.lineTo(X(q + 0.2), Z(z0 + r + 0.4)); g.stroke(); } } }
  // the north bank: green fields in strips and the levee road
  torn([[-70, BANK_N], [70, BANK_N], [70, 40], [-70, 40]], C.field, 'rgba(230,236,210,0.5)');
  for (let x = -70; x < 70; x += 7) torn([[x + 0.3, BANK_N + 2], [x + 6.7, BANK_N + 2], [x + 6.7, 40], [x + 0.3, 40]], P2.rgba(['#86a85a', '#6f9048', '#9ab468'][Math.floor(gr() * 3)], 0.9), 'rgba(0,0,0,0)');
  torn([[-70, BANK_N], [70, BANK_N], [70, BANK_N + 1.6], [-70, BANK_N + 1.6]], '#d8d0bc', 'rgba(0,0,0,0)');
  drifts((x, y) => { const q = gr(); g.fillStyle = P2.rgba(q < 0.5 ? '#9a8e76' : '#ddd2b8', 0.6); g.beginPath(); g.ellipse(x, y, 1.6 + gr() * 1.4, 1.0, gr() * 3, 0, 7); g.fill(); }, { n: 9000, inside: 0.4 });
});

// ---- the bridge: one span every 10 units, a deck on twin concrete columns, a red Warren truss each side ------------
const SPAN = 10, TH = 4.9, BAR = 0.36;
const trussOutline = [[-SPAN / 2, 0], [SPAN / 2, 0], [SPAN / 2, TH], [-SPAN / 2, TH]];
const inset = (tri, b) => { const [A, B, Cc] = tri, la = Math.hypot(B[0] - Cc[0], B[1] - Cc[1]), lb = Math.hypot(A[0] - Cc[0], A[1] - Cc[1]), lc = Math.hypot(A[0] - B[0], A[1] - B[1]), per = la + lb + lc;
  const I = [(la * A[0] + lb * B[0] + lc * Cc[0]) / per, (la * A[1] + lb * B[1] + lc * Cc[1]) / per], s = (per / 2), area = Math.abs((B[0] - A[0]) * (Cc[1] - A[1]) - (Cc[0] - A[0]) * (B[1] - A[1])) / 2, r = area / s, k = Math.max(0.05, (r - b) / r);
  return tri.map(([x, y]) => [I[0] + (x - I[0]) * k, I[1] + (y - I[1]) * k]); };
const h2 = SPAN / 2, q2 = SPAN / 4;
const trussHoles = [[[-h2, 0], [0, 0], [-q2, TH]], [[-q2, TH], [q2, TH], [0, 0]], [[0, 0], [h2, 0], [q2, TH]], [[-h2, 0], [-q2, TH], [-h2, TH]], [[h2, 0], [h2, TH], [q2, TH]]].map((t) => inset(t, BAR).map(([x, y]) => [Math.max(-h2 + BAR * 1.4, Math.min(h2 - BAR * 1.4, x)), Math.max(BAR * 1.5, Math.min(TH - BAR * 1.5, y))]));
const paintTruss = (P) => { const { box } = P; feltBase(P, C.red, 0.1); P.layer((g) => { g.fillStyle = C.redD; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.05); g.fillRect(box.x0 - 1, box.y1 - box.h * 0.05, box.w + 2, box.h * 0.05 + 1); }, C.redD, { lip: 0.6 }); P.innerShade('#3a0e0a', { alpha: 0.26, blurPx: 5 }); };
const paintBeam = (P) => { feltBase(P, C.red, 0.08); };
const paintConcrete = (P) => { feltBase(P, C.concrete, 0.1); P.marks('hatch', { color: '#8a8478', alpha: 0.35, size: 0.04 }); P.innerShade('#2a2620', { alpha: 0.28, blurPx: 6 }); };
const paintDeckTop = (P) => { const { box } = P; feltBase(P, C.deck, 0.08);
  P.layer((g) => { g.fillStyle = '#5a4e40'; for (let y = box.y0 + 0.3; y < box.y1; y += 1.0) g.fillRect(-1.15, y, 2.3, 0.4); }, '#5a4e40', { lip: 0.6 });
  P.layer((g) => { g.fillStyle = '#4f4c48'; for (const s of [-1, 1]) g.fillRect(s * 0.62 - 0.08, box.y0 - 1, 0.16, box.h + 2); g.fillStyle = '#c8c4bc'; for (const s of [-1, 1]) g.fillRect(s * 0.62 - 0.08, box.y0 - 1, 0.05, box.h + 2); }, '#4f4c48', { lip: 0.8 });
  P.innerShade('#1e1c18', { alpha: 0.2, blurPx: 6 }); };
function span(zc, k) {
  const G = new H.THREE.Group(), s = 6000 + k * 37;
  G.add(standing(plan(4.8, SPAN), 0.55, { wall: paintConcrete, roof: paintDeckTop }, s, { y: DECK - 0.55, z: 0 }));
  for (const px of [-1.5, 1.5]) G.add(standing(P2.shape.ngon(10, 0.5), DECK - 0.55, { wall: paintConcrete, roof: paintConcrete }, s + 3 + px, { x: px, z: SPAN / 2 }));
  G.add(standing(plan(4.6, 1.1), 0.5, { wall: paintConcrete, roof: paintConcrete }, s + 6, { y: DECK - 1.05, z: SPAN / 2 }));
  for (const sx of [-1, 1]) G.add(card(trussOutline, paintTruss, s + 10 + sx, { x: sx * 2.3, y: DECK - 0.3, ry: Math.PI / 2, holes: trussHoles, px: 34 }));
  for (const bz of [-h2 + 0.15, 0, h2 - 0.15]) G.add(standing(plan(4.4, 0.3), 0.3, { wall: paintBeam, roof: paintBeam }, s + 20 + bz, { y: DECK - 0.3 + TH - 0.42, z: bz }));
  for (const bz of [-q2, q2]) G.add(standing(plan(4.4, 0.22), 0.22, { wall: paintBeam, roof: paintBeam }, s + 30 + bz, { y: DECK - 0.3 + TH - 0.4, z: bz }));
  const h = popup(null, null, { node: G, height: 8, x: 0, z: zc, yaw: 0, level: true }); K.STANDING.push(h); return h;
}
for (let k = 0, zc = -85; zc < 42; zc += SPAN, k++) span(zc, k);

// ---- the train -----------------------------------------------------------------------------------------------------
const ENG = K.train(ENGINE_Z, { coaches: 4 });

// ---- the river's pieces: silvergrass on the bars, a farmer's shed, the north bank's trees, the far range -----------
const silvergrass = (i) => { const r = P2.rng(301 + i);
  return [P2.fromDrawing((g) => { for (let k = 0; k < 9; k++) { const a = -0.7 + k * 0.17 + (r() - 0.5) * 0.1, l = 1.6 + r() * 0.8; D.poly(g, [[-0.06, 0], [0.06, 0], [Math.sin(a) * l + 0.05, Math.cos(a) * l], [Math.sin(a) * l * 1.08, Math.cos(a) * l * 1.08 + 0.3], [Math.sin(a) * l - 0.05, Math.cos(a) * l]]); } }, { w: 3.6, h: 2.8, name: 'silvergrass' }),
    (P) => { const { box } = P; feltBase(P, '#9a9a62', 0.12); P.layer((g) => { g.fillStyle = C.grass; g.fillRect(box.x0 - 1, box.y0 + box.h * 0.62, box.w + 2, box.h * 0.4); }, C.grass, { lip: 0.8, rim: 0.7 }); P.innerShade('#3a3a20', { alpha: 0.25, blurPx: 5 }); }]; };
const broad = (i) => K.broadleaf(i);
const POOL = {};
const pool = (name, n, make, o = {}) => { POOL[name] = Array.from({ length: n }, (_, i) => { const [pts, paint] = make(i); return { pts, mat: H.printed(pts, paint, { res: 0.8, ...o }) }; }); };
const stamp = (name, x, z, o = {}) => { const v = POOL[name][Math.floor(rnd() * POOL[name].length)]; return popup(v.pts, null, { materials: v.mat, x, z, ...o }); };
pool('grass', 3, silvergrass); pool('tree', 3, broad);
const onWater = (x, z) => [0, 1, 2, 3].some((k) => Math.abs(z - chan(k)(x)) < 3.2);
for (let k = 0; k < 150; k++) {                                         // silvergrass tufts on the bars, clear of the bridge
  rnd = P2.rng(4000 + k);
  const x = -60 + rnd() * 120, z = -80 + rnd() * 104;
  if (Math.abs(x) < 5.5 || onWater(x, z) || (x < 0 && x > -40 && Math.abs(z + 2) < 14)) continue;
  stamp('grass', x, z, { scale: 0.8 + rnd() * 0.6, sway: 0.7, yaw: (rnd() - 0.5) * 0.6 - 0.4 });
}
for (let x = -64; x <= 64; x += 4.2) { if (Math.abs(x) < 6) continue; rnd = P2.rng(5000 + Math.round(x * 10)); stamp('tree', x + (rnd() - 0.5) * 2, BANK_N + 4 + rnd() * 6, { scale: 0.8 + rnd() * 0.3, sway: 0.35, yaw: -0.4 }); }
// farm sheds on the north bank: small boxes with tin roofs
{ const wall = (col) => (P) => { feltBase(P, col, 0.08); P.innerShade('#2a2418', { alpha: 0.26, blurPx: 6 }); };
  const tin = (P) => { feltBase(P, '#6f8a9a', 0.1); P.marks('stripe', { color: '#4a6070', alpha: 0.4, size: 0.08 }); P.innerShade('#1a2228', { alpha: 0.28, blurPx: 6 }); };
  for (const [x, z, w, d, col, k] of [[-18, BANK_N + 6, 4, 3, '#e8dcc4', 0], [12, BANK_N + 8, 5, 3, '#d8c8a8', 1], [30, BANK_N + 5, 3.5, 3, '#efe4cc', 2], [-36, BANK_N + 7, 4.5, 3, '#d8c8a8', 3]]) {
    const G = new H.THREE.Group(); G.add(standing(plan(w, d), 2, { wall: wall(col), roof: tin }, 6900 + k * 7, { roof: 'pyramid', roofH: 1.0 }));
    popup(null, null, { node: G, height: 3, x, z, yaw: -0.2 + k * 0.1, level: true }); } }
// the far Central Range, two layers of blue card beyond the river to the east (+x)
{ const ridge = (w, h, n, seed) => { const r = P2.rng(seed), p = [[w / 2, 0]]; for (let i = 1; i < n; i++) { const t = i / n; p.push([w / 2 - t * w, h * (0.4 + 0.6 * Math.abs(Math.sin(t * Math.PI * (2.2 + r()) + seed))) * (0.65 + 0.35 * r())]); } p.push([-w / 2, 0]); return p; };
  const blue = (col) => (P) => { feltBase(P, col, 0.08); P.innerShade(P2.shade(col, -0.4), { alpha: 0.2, blurPx: 10 }); };
  for (const [d, col, hh, seed] of [[66, C.peakB, 16, 11], [58, C.peak, 12, 12]]) for (const z of [-60, -10, 30]) {
    const h = popup(ridge(56, hh, 14, seed + z), blue(col), { x: d, z, yaw: -Math.PI / 2, res: 0.5 }); K.STANDING.push(h); } }

// ---- life: egrets crossing ---------------------------------------------------------------------------------------
const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 4, seed: 22, wind: [0.5, 0.1], box: { w: 40, d: 34, h: 10 } });
life.flock({ size: 4, every: 5, height: 9, colors: ['#ffffff', '#f4f0e8'] });

// ---- the film: 7 s, two shots: down the bridge, then alongside through the trusses --------------------------------
const trainS = K.motion({ speed: 3.4, accel: 50, start: 0 });
const CUTS = [3.5];
const shot = (t) => {
  if (t < CUTS[0]) { const u = ease(0, CUTS[0], t), z = ENGINE_Z + trainS(t) - 6; return { tgt: [0, 3.2, z], azim: -0.62 + 0.12 * u, pitchDeg: 30 - 3 * u, dist: 66 - 8 * u, deep: true }; }
  const u = ease(CUTS[0], LEN, t), z = ENGINE_Z + trainS(t) - 2; return { tgt: [0, 4.4, z], azim: -Math.PI / 2 + 0.34 - 0.12 * u, pitchDeg: 16 + 2 * u, dist: 34, deep: false };
};
runFilm(H, K, { LEN, CUTS, shot, trainS, ENG, ENGINE_Z, steam: { wind: [0.3, -0.12] }, life, reveal: { z0: ENGINE_Z - 20, z1: ENGINE_Z + 40, start: 0.05, dur: 2.2 } });
