// Stop 9 of the Kinmen film: 金門大橋 the Kinmen Bridge. The last leg, west over the strait to 小金門 at sunset: the bus
// runs LEFT along the deck high over the water, past the low pylons with their fans of cables, toward the sun going
// down behind Little Kinmen.
//
// PAPER SPEC
// BRIEF    side view from the south of the bridge, looking west-ish: the deck across the frame, piers into the sea,
//          pylons and cable fans, Little Kinmen's hills and the big low sun beyond.
// PALETTE  sea #3f6f8a #6f9aaa, sun glitter #f6c87a, deck #d8d2c4, pylon #e8e2d4, cable #f2ece0, hills #5a5a6a #7a6a78,
//          sun #ffb04a #ffe2a0, sky band #f6c49a.
// LIGHT    sunset, warm key from the west, violet fill.
// FORMAT   1080x1920, 8 s; the film's last segment, it fades out.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness, MOODS } from '../harness.js';
import { createBusKit, KC } from '../bus-kit.js';
import { runFilm, ease } from './film.js';

const C = { sea: '#3f6f8a', seaB: '#6f9aaa', glint: '#f6c87a', deck: '#d8d2c4', pylon: '#e8e2d4', cable: '#f2ece0', hill: '#5a5a6a', hillB: '#7a6a78', sun: '#ffb04a' };
const DECK = 5.0;
const tX = () => 1.6;
const tDir = () => 0;
const ENGINE_Z = -16, LEN = 8.0, SIGN_Z = 12;
const FACE = Math.PI / 2;

const SUNSET = { ...MOODS.golden, key: '#ffb47a', dir: [-0.55, 0.42, 0.55], post: { ...MOODS.golden.post, haze: '#f6c49a', hazeStart: 30, hazeEnd: 120, hazeAmount: 0.5, vignette: 0.14, vignetteColor: '#3a2030' } };
const H = createHarness({
  ground: C.sea, stock: '#f6efe2',
  bounds: { x0: -110, x1: 50, z0: -90, z1: 90 },
  view: { yaw: 80, pitch: 46, dist: 60, target: [0, 2, 0] },
  moods: { ...MOODS, sunset: SUNSET }, mood: 'sunset',
  lens: { ao: 1.5, aoRadius: 1.8, aoTint: '#2a2030', contrast: 1.1, shadowLift: 0.03 },
  roam: true, autoOpen: false, crossTurn: 40,
});
const K = createBusKit(H, { x: tX, dir: tDir, elev: () => DECK, lane: 0 });
const { D, feltBase, popup, standing, plan, card } = K;
let rnd = P2.rng(9101);

H.printGround(({ g, ppu, X, Z, rnd: gr, washes, torn }) => {
  washes([C.sea, C.seaB, '#4f7f96', C.sea, '#5a88a0']);
  torn([[-110, -90], [-60, -90], [-60, 90], [-110, 90]].map(([x, z]) => [x, z]), P2.rgba('#2f5a72', 0.6), 'rgba(0,0,0,0)');   // deeper water toward Little Kinmen
  for (let k = 0; k < 700; k++) { const z = -90 + gr() * 180, x = -110 + gr() * 160, near = Math.abs(z) < 30 && x < 0; const l = (0.6 + gr() * 1.6) * ppu;
    g.strokeStyle = P2.rgba(near && gr() < 0.6 ? C.glint : '#e8eef0', near ? 0.75 : 0.35); g.lineWidth = 0.1 * ppu; g.beginPath(); g.moveTo(X(x), Z(z) - l / 2); g.lineTo(X(x), Z(z) + l / 2); g.stroke(); }   // ripples, a path of glitter toward the sun
});

const BUS = K.placeBus(ENGINE_Z);

// ---- the bridge as it stands: a grey box girder with a curved belly on tall slender piers with dark pile caps, a
// blue-grey railing and lamp posts along each edge, and in the median a row of tall white single pylons, each with a
// harp of white cables fanning down to the deck on both sides -------------------------------------------------------------
const concrete = (col) => (P) => { feltBase(P, col, 0.08); P.innerShade('#3a3430', { alpha: 0.26, blurPx: 7 }); };
const girder = (P) => { const { box } = P; feltBase(P, '#d4d6d4', 0.08); P.layer((g) => { g.fillStyle = '#b8bcbc'; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.35 + 1); }, '#b8bcbc', { lip: 0.6 }); P.layer((g) => { g.fillStyle = '#e8b83a'; g.fillRect(box.x0 - 1, box.y1 - box.h * 0.08, box.w + 2, box.h * 0.08 + 1); }, '#e8b83a', { lip: 0.4 }); P.innerShade('#3a3430', { alpha: 0.26, blurPx: 7 }); };
const asphalt = (P) => { feltBase(P, '#7a7874', 0.05); P.innerShade('#2a2a28', { alpha: 0.18, blurPx: 6 }); };
const railPts = (len) => P2.fromDrawing((g) => { D.rect(g, -len / 2, 0.85, len, 0.1); D.rect(g, -len / 2, 0.45, len, 0.06); D.rect(g, -len / 2, 0, len, 0.12); for (let x = -len / 2; x <= len / 2 + 1e-6; x += 0.7) D.rect(g, x - 0.035, 0, 0.07, 0.95); }, { w: len + 0.2, h: 1.0, name: 'railing' });
const lampPts = P2.fromDrawing((g) => { D.rect(g, -0.06, 0, 0.12, 3.6); D.poly(g, [[0, 3.5], [0.9, 3.75], [0.9, 3.62], [0, 3.38]]); D.rect(g, 0.75, 3.55, 0.35, 0.14, 0.05); }, { w: 2.4, h: 3.9, name: 'lamp' });
const SPAN = 14, RX = 3.3;
for (let z0 = -84; z0 < 84; z0 += SPAN) {
  const G = new H.THREE.Group(), s = 9200 + (z0 + 90);
  G.add(standing(plan(RX * 2, SPAN), 0.9, { wall: girder, roof: asphalt }, s, { y: DECK - 0.9, z: 0 }));
  const belly = P2.fromDrawing((g) => { const p = [[-SPAN / 2, 0.02]]; for (let i = 0; i <= 20; i++) { const t = i / 20; p.push([-SPAN / 2 + SPAN * t, 0.95 - 0.9 * (1 - Math.pow(Math.sin(Math.PI * t), 0.6) * 0.75)]); } p.push([SPAN / 2, 0.97]); D.poly(g, p); }, { w: SPAN + 0.2, h: 1.05, name: 'girder belly' });
  for (const sx of [-1, 1]) G.add(card(belly, concrete('#c4c8c8'), s + 2, { x: sx * (RX - 0.6), y: DECK - 1.83, ry: Math.PI / 2 }));   // the haunched girder side
  G.add(standing(plan(1.3, 2.2), DECK - 1.6, { wall: concrete('#d2d4d0'), roof: concrete('#d2d4d0') }, s + 3, { z: -SPAN / 2 }));   // the slender pier
  G.add(standing(plan(3.2, 3.6), 0.5, { wall: concrete('#6a6a62'), roof: concrete('#7a7a70') }, s + 4, { y: -0.2, z: -SPAN / 2 }));   // the pile cap at the water
  for (const sx of [-1, 1]) G.add(card(railPts(SPAN), concrete('#5a6a80'), s + 5, { x: sx * (RX - 0.05), y: DECK, ry: Math.PI / 2 }));
  for (const sx of [-1, 1]) { const l = card(lampPts, concrete('#c8ccd0'), s + 7, { x: sx * (RX - 0.2), y: DECK, z: 0, ry: sx > 0 ? -Math.PI / 2 : Math.PI / 2 }); G.add(l); }
  popup(null, null, { node: G, height: DECK + 1, x: 0, z: z0 + SPAN / 2, yaw: 0, level: true, solid: 0 });
}
const PH = 13, PYLONS = [-72, -54, -36, -18, 0, 18, 36, 54, 72];
const pylonPts = P2.fromDrawing((g) => { D.poly(g, [[-0.55, 0], [0.55, 0], [0.38, PH - 1.2], [0.26, PH], [-0.26, PH], [-0.38, PH - 1.2]]); }, { w: 1.3, h: PH + 0.2, name: 'pylon' });
const harpPts = (reach, n = 11) => P2.fromDrawing((g) => { for (let k = 1; k <= n; k++) for (const sz of [-1, 1]) { const yt = PH * (0.42 + 0.53 * k / n), dz = sz * (1.6 + reach * k / n), w = 0.085; D.poly(g, [[sz * 0.2 - w, yt], [sz * 0.2 + w, yt], [dz + w, 0.2], [dz - w, 0.2]]); } }, { w: (1.6 + reach) * 2 + 0.6, h: PH + 0.3, name: 'cable harp' });
const CABLE_G = new H.THREE.CylinderGeometry(0.05, 0.05, 1, 5), CABLE_M = new H.THREE.MeshStandardMaterial({ color: '#f4efe6', roughness: 0.7 });
const white = (P) => { feltBase(P, '#f4f2ec', 0.06); P.innerShade('#4a4440', { alpha: 0.24, blurPx: 5 }); };
for (const zp of PYLONS) {
  const G = new H.THREE.Group(), s = 9500 + zp;
  G.add(standing(plan(0.9, 1.6), PH, { wall: white, roof: white }, s, { y: DECK }));                                    // the pylon, square in plan
  for (const ry of [Math.PI / 2, -Math.PI / 2]) G.add(card(pylonPts, white, s + 1, { x: ry > 0 ? 0.47 : -0.47, y: DECK, ry }));   // its tapering faces
  for (let k = 1; k <= 11; k++) for (const sz of [-1, 1]) {                                                   // the harp: white strands, top to deck
    const a = new H.THREE.Vector3(0, DECK + PH * (0.42 + 0.53 * k / 11), sz * 0.25), b = new H.THREE.Vector3(0, DECK + 0.3, sz * (1.6 + 7.4 * k / 11));
    const m = new H.THREE.Mesh(CABLE_G, CABLE_M); m.position.copy(a).add(b).multiplyScalar(0.5); m.scale.set(1, a.distanceTo(b), 1); m.quaternion.setFromUnitVectors(new H.THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); m.castShadow = true; G.add(m); }
  G.add(standing(plan(1.2, 2.0), 0.4, { wall: concrete('#c8c8c0'), roof: concrete('#c8c8c0') }, s + 5, { y: DECK }));   // the median plinth
  popup(null, null, { node: G, height: DECK + PH + 1, x: -1.2, z: zp, yaw: 0, level: true, solid: 0 });
}
{ const h = K.stationSign('金門大橋', 'Kinmen Bridge', -2.6, SIGN_Z, { yaw: FACE - 0.2, scale: 0.9, post: 0.9 }); h.group.position.y = DECK; K.STANDING.push(h); }

// ---- Little Kinmen's hills, the sun going down behind them -------------------------------------------------------------
const hill = (col) => (P) => { const { box } = P; feltBase(P, col, 0.08); P.layer((g) => { g.fillStyle = P2.shade(col, 0.12); g.fillRect(box.x0 - 1, box.y1 - box.h * 0.06, box.w + 2, box.h * 0.06); }, P2.shade(col, 0.12), { lip: 0.8, rim: 0.8 }); P.innerShade(P2.shade(col, -0.6), { alpha: 0.24, blurPx: 10 }); };
const ridge = (w, h, r) => P2.roughen((() => { const p = [[w / 2, 0]]; for (let i = 1; i < 30; i++) { const t = i / 30, px = w / 2 - t * w; p.push([px, h * Math.pow(Math.sin(Math.PI * t), 0.7) * (0.8 + 0.25 * Math.sin(t * 13))]); } p.push([-w / 2, 0]); return p; })(), r);
// the sky: one great sheet of card behind everything, warm at the horizon, violet above
{ const W = 280, Hs = 60, pts = [[-W / 2, 0], [W / 2, 0], [W / 2, Hs], [-W / 2, Hs]];
  const skyPaint = (P) => { const { box } = P; P.draw((g) => { const gr = g.createLinearGradient(0, box.y0, 0, box.y1); gr.addColorStop(0, '#ffcf8a'); gr.addColorStop(0.18, '#f6a07a'); gr.addColorStop(0.45, '#c87a96'); gr.addColorStop(1, '#5a4a7a'); g.fillStyle = gr; g.fillRect(box.x0, box.y0, box.w, box.h); }); P.felt(0.35);
    P.layer((g) => { g.fillStyle = 'rgba(255,226,190,0.55)'; const q = P2.rng(9900); for (let k = 0; k < 9; k++) { const x = box.x0 + box.w * q(), y = box.y0 + box.h * (0.25 + q() * 0.3); g.beginPath(); g.ellipse(x, y, box.w * (0.04 + q() * 0.05), box.h * 0.012, 0, 0, 7); g.fill(); } }, '#ffe2be', { lip: 0.5 }); };
  K.STANDING.push(popup(pts, skyPaint, { x: -109, z: 0, yaw: FACE, solid: 0 }));
  K.STANDING.push(popup(pts.map(([x, y]) => [x * 0.75, y]), skyPaint, { x: -40, z: -89, yaw: 0, solid: 0 })); }   // a second sheet closing the oblique view to the south-west
const SUN = (() => { const pts = []; for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; pts.push([Math.cos(a) * 6, 6 + Math.sin(a) * 6]); }
  const h = popup(pts, (P) => { const { box } = P; feltBase(P, C.sun, 0.04); P.layer((g) => { g.fillStyle = '#ffe2a0'; g.beginPath(); g.arc(box.x0 + box.w / 2, box.y0 + box.h / 2, box.w * 0.34, 0, 7); g.fill(); }, '#ffe2a0', { lip: 0.4 }); P.glow((g) => { g.beginPath(); g.arc(box.x0 + box.w / 2, box.y0 + box.h / 2, box.w * 0.48, 0, 7); g.fill(); }); }, { x: -104, z: 10, yaw: FACE, scale: 1.6 });
  K.STANDING.push(h); return { h, y0: h.group.position.y }; })();
// ---- across the strait beyond Little Kinmen: the skyline of 廈門 Xiamen, two hazy rows of towers against the sunset,
// the twin sail-topped towers standing tallest, windows starting to light up --------------------------------------------
const skyline = (w, seed, hMin, hMax, twin) => { const q = P2.rng(seed), B = [];
  for (let x = -w / 2; x < w / 2 - 0.8;) { const bw = 1.2 + q() * 2.6, bh = hMin + Math.pow(q(), 1.6) * (hMax - hMin); B.push([x, bw, bh, q()]); x += bw + q() * 0.5; }
  if (twin != null) for (const dx of [-1.3, 1.3]) B.push([twin + dx - 1.0, 2.0, hMax * 1.55, -1]);
  const pts = P2.fromDrawing((g) => { D.rect(g, -w / 2, 0, w, 0.8); for (const [x, bw, bh, k] of B) { if (k < 0) { D.poly(g, [[x, 0], [x + bw, 0], [x + bw, bh * 0.9], [x + bw * 0.5, bh], [x, bh * 0.9]]); continue; } D.rect(g, x, 0, bw, bh); if (k > 0.75) D.rect(g, x + bw * 0.45, bh, 0.12, bh * 0.12); if (k < 0.15) D.poly(g, [[x, bh], [x + bw, bh], [x + bw / 2, bh + bw * 0.6]]); } }, { w: w + 8, h: hMax * 1.8 + 3, name: 'xiamen skyline' });
  return { pts, B }; };
const cityPaint = (col, lit, B, seed) => (P) => { const { box } = P; const u = box.w / (box.w > 0 ? 1 : 1); feltBase(P, col, 0.05);
  P.draw((g) => { const q = P2.rng(seed), sx = box.w / (P.w || box.w); const gr = g.createLinearGradient(0, box.y0, 0, box.y1); gr.addColorStop(0, P2.rgba('#2a2040', 0.25)); gr.addColorStop(1, P2.rgba('#ffd0a0', 0.18)); g.fillStyle = gr; g.fillRect(box.x0, box.y0, box.w, box.h);
    g.fillStyle = P2.rgba('#ffd890', lit); for (let k = 0; k < box.w * box.h / 260; k++) { const x = box.x0 + q() * box.w, y = box.y0 + q() * box.h * 0.85; g.fillRect(x, y, box.w * 0.0025, box.h * 0.012); } });
  P.innerShade(P2.shade(col, -0.5), { alpha: 0.2, blurPx: 8 }); };
for (const [x, w, z, seed, hMin, hMax, col, lit, twin] of [[-106, 150, 0, 9801, 3, 9, '#9a86a6', 0.35, null], [-101, 120, -6, 9802, 2.5, 8, '#6e6488', 0.7, 6]]) {
  const { pts, B } = skyline(w, seed, hMin, hMax, twin);
  K.STANDING.push(popup(pts, cityPaint(col, lit, B, seed + 1), { x, z, yaw: FACE, solid: 0, scale: 1.6 })); }
// the same coast running on to the south-west, closing the oblique opening view: a low hill line and more towers
for (const [x, w, z, seed, hMin, hMax, col, lit, twin] of [[-50, 110, -86, 9803, 2.5, 8, '#9a86a6', 0.35, null], [-44, 90, -82, 9804, 2, 7, '#6e6488', 0.7, -14]]) {
  const { pts, B } = skyline(w, seed, hMin, hMax, twin);
  K.STANDING.push(popup(pts, cityPaint(col, lit, B, seed + 1), { x, z, yaw: 0, solid: 0, scale: 1.5 })); }
{ rnd = P2.rng(9811); K.STANDING.push(popup(ridge(100, 4, rnd), hill(C.hillB), { x: -40, z: -78, yaw: 0, solid: 30 })); }
for (const [x, z, w, h, col] of [[-96, -30, 80, 9, C.hillB], [-92, 36, 70, 7, C.hillB], [-84, -6, 60, 5.5, C.hill], [-80, 44, 40, 4.5, C.hill]]) { rnd = P2.rng(9700 + z); const p = popup(ridge(w, h, rnd), hill(col), { x, z, yaw: FACE, solid: w * 0.4 }); K.STANDING.push(p); }
// a few fishing boats on the water below
const boatPts = P2.fromDrawing((g) => { D.poly(g, [[-1.1, 0.35], [1.2, 0.35], [0.85, 0], [-0.8, 0]]); D.rect(g, -0.5, 0.3, 0.7, 0.45, 0.06); D.rect(g, 0.35, 0.3, 0.06, 0.8); }, { w: 2.6, h: 1.3, name: 'boat' });
const BOATS = [];
for (const [x, z] of [[-14, -18], [-26, 14], [-10, 30], [-34, -36]]) { const h = popup(boatPts, (P) => { const { box } = P; feltBase(P, '#f1ede2', 0.08); P.layer((g) => { g.fillStyle = '#c8452e'; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.2 + 1); }, '#c8452e', { lip: 0.8 }); P.innerShade('#22262a', { alpha: 0.28, blurPx: 6 }); }, { x, z, yaw: FACE + (rnd() - 0.5) * 0.5, scale: 1.3 }); BOATS.push({ h, y: h.group.position.y, ph: rnd() * 6.28 }); }

const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 91, wind: [-0.6, 0.6], box: { w: 34, d: 30, h: 9 } });
life.flock({ size: 5, every: 4, height: 10, colors: ['#2a2430', '#3a3040'] });

for (const h of H.hinges) if (!K.STANDING.includes(h)) K.STANDING.push(h);   // the last stop opens fully built: nothing waits to pop up
const trainS = K.motion({ speed: 3.4, accel: 50, start: 0 });
const CUTS = [3.4];
const shot = (t) => {
  if (t < CUTS[0]) { const u = ease(0, CUTS[0], t); return { tgt: [-4, 9, -12 - 2 * u], azim: FACE - 0.95, pitchDeg: 11 - 2 * u, dist: 82 - 8 * u, deep: true }; }
  const u = ease(CUTS[0], LEN, t), z = ENGINE_Z + trainS(t); return { tgt: [-6, DECK + 5, z + 2], azim: FACE - 0.3 + 0.1 * u, pitchDeg: 11 + 2 * u, dist: 50 + 6 * u, deep: true };
};
runFilm(H, K, { LEN, CUTS, shot, trainS, ENG: BUS, ENGINE_Z, steam: null, life, reveal: { z0: -90, z1: 90 },
  onFrame: (t) => { SUN.h.group.position.y = SUN.y0 - t * 0.35; for (const b of BOATS) { b.h.group.position.y = b.y + Math.sin(t * 1.6 + b.ph) * 0.08; } } });
