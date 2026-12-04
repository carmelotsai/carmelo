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
const DECK = 3.4;
const tX = () => 0;
const tDir = () => 0;
const ENGINE_Z = -16, LEN = 8.0, SIGN_Z = 4;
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
const K = createBusKit(H, { x: tX, dir: tDir, elev: () => DECK });
const { D, feltBase, popup, standing, plan, card } = K;
let rnd = P2.rng(9101);

H.printGround(({ g, ppu, X, Z, rnd: gr, washes, torn }) => {
  washes([C.sea, C.seaB, '#4f7f96', C.sea, '#5a88a0']);
  torn([[-110, -90], [-60, -90], [-60, 90], [-110, 90]].map(([x, z]) => [x, z]), P2.rgba('#2f5a72', 0.6), 'rgba(0,0,0,0)');   // deeper water toward Little Kinmen
  for (let k = 0; k < 700; k++) { const z = -90 + gr() * 180, x = -110 + gr() * 160, near = Math.abs(z) < 30 && x < 0; const l = (0.6 + gr() * 1.6) * ppu;
    g.strokeStyle = P2.rgba(near && gr() < 0.6 ? C.glint : '#e8eef0', near ? 0.75 : 0.35); g.lineWidth = 0.1 * ppu; g.beginPath(); g.moveTo(X(x), Z(z) - l / 2); g.lineTo(X(x), Z(z) + l / 2); g.stroke(); }   // ripples, a path of glitter toward the sun
});

const BUS = K.placeBus(ENGINE_Z);

// ---- the bridge: spans on piers, railings, three low pylons with their cable fans -------------------------------------
const concrete = (col) => (P) => { feltBase(P, col, 0.08); P.innerShade('#3a3430', { alpha: 0.26, blurPx: 7 }); };
const railPts = (len) => P2.fromDrawing((g) => { D.rect(g, -len / 2, 0.75, len, 0.12); D.rect(g, -len / 2, 0, len, 0.1); for (let x = -len / 2; x <= len / 2 + 1e-6; x += 1.0) D.rect(g, x - 0.05, 0, 0.1, 0.85); }, { w: len + 0.2, h: 0.95, name: 'railing' });
const fanPts = (h, reach) => P2.fromDrawing((g) => { for (let k = 1; k <= 6; k++) for (const s of [-1, 1]) { const dz = s * reach * k / 6, a = Math.atan2(h - 0.4, dz), w = 0.045; D.poly(g, [[-w, h], [w, h], [dz + w, 0.3], [dz - w, 0.3]]); } D.rect(g, -0.4, 0, 0.8, h + 0.6, 0.05); }, { w: reach * 2 + 1, h: h + 0.8, name: 'cable fan' });
const SPAN = 14;
for (let z0 = -84; z0 < 84; z0 += SPAN) {
  const G = new H.THREE.Group(), s = 9200 + (z0 + 90);
  G.add(standing(plan(5.2, SPAN), 0.6, { wall: concrete('#cfc8ba'), roof: concrete(C.deck) }, s, { y: DECK - 0.6, z: SPAN / 2 }));
  G.add(standing(plan(1.4, 1.4), DECK - 0.6, { wall: concrete('#bdb6a8'), roof: concrete('#bdb6a8') }, s + 3, { z: 0.7 }));   // the pier
  for (const sx of [-1, 1]) G.add(card(railPts(SPAN), concrete(C.pylon), s + 5, { x: sx * 2.55, y: DECK, ry: Math.PI / 2 }));
  popup(null, null, { node: G, height: DECK + 1, x: 0, z: z0 + SPAN / 2 - 0.0, yaw: 0, level: true, solid: 0 });
}
for (const zp of [-42, 0, 42]) {
  const G = new H.THREE.Group(), s = 9500 + zp;
  for (const sx of [-1, 1]) { G.add(standing(plan(0.8, 1.2), 9, { wall: concrete(C.pylon), roof: concrete(C.pylon) }, s + sx, { x: sx * 2.95, y: DECK, z: 0.6 }));
    G.add(card(fanPts(8.4, 12), (P) => { feltBase(P, C.cable, 0.04); P.innerShade('#4a4038', { alpha: 0.2, blurPx: 3 }); }, s + 3 + sx, { x: sx * 2.95, y: DECK, ry: Math.PI / 2 })); }
  G.add(standing(plan(6.7, 0.9), 0.8, { wall: concrete(C.pylon), roof: concrete(C.pylon) }, s + 9, { y: DECK + 8.6, z: 0.45 }));   // the crossbeam
  popup(null, null, { node: G, height: DECK + 10, x: 0, z: zp, yaw: 0, level: true, solid: 0 });
}
{ const h = K.stationSign('金門大橋', 'Kinmen Bridge', -3.3, SIGN_Z, { yaw: FACE - 0.2, scale: 1.0, post: 0.9 }); h.group.position.y = DECK; K.STANDING.push(h); }

// ---- Little Kinmen's hills, the sun going down behind them -------------------------------------------------------------
const hill = (col) => (P) => { const { box } = P; feltBase(P, col, 0.08); P.layer((g) => { g.fillStyle = P2.shade(col, 0.12); g.fillRect(box.x0 - 1, box.y1 - box.h * 0.06, box.w + 2, box.h * 0.06); }, P2.shade(col, 0.12), { lip: 0.8, rim: 0.8 }); P.innerShade(P2.shade(col, -0.6), { alpha: 0.24, blurPx: 10 }); };
const ridge = (w, h, r) => P2.roughen((() => { const p = [[w / 2, 0]]; for (let i = 1; i < 30; i++) { const t = i / 30, px = w / 2 - t * w; p.push([px, h * Math.pow(Math.sin(Math.PI * t), 0.7) * (0.8 + 0.25 * Math.sin(t * 13))]); } p.push([-w / 2, 0]); return p; })(), r);
// the sky: one great sheet of card behind everything, warm at the horizon, violet above
{ const W = 280, Hs = 60, pts = [[-W / 2, 0], [W / 2, 0], [W / 2, Hs], [-W / 2, Hs]];
  const h = popup(pts, (P) => { const { box } = P; P.draw((g) => { const gr = g.createLinearGradient(0, box.y0, 0, box.y1); gr.addColorStop(0, '#ffcf8a'); gr.addColorStop(0.18, '#f6a07a'); gr.addColorStop(0.45, '#c87a96'); gr.addColorStop(1, '#5a4a7a'); g.fillStyle = gr; g.fillRect(box.x0, box.y0, box.w, box.h); }); P.felt(0.35);
    P.layer((g) => { g.fillStyle = 'rgba(255,226,190,0.55)'; const q = P2.rng(9900); for (let k = 0; k < 9; k++) { const x = box.x0 + box.w * q(), y = box.y0 + box.h * (0.25 + q() * 0.3); g.beginPath(); g.ellipse(x, y, box.w * (0.04 + q() * 0.05), box.h * 0.012, 0, 0, 7); g.fill(); } }, '#ffe2be', { lip: 0.5 }); }, { x: -109, z: 0, yaw: FACE, solid: 0 });
  K.STANDING.push(h); }
const SUN = (() => { const pts = []; for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; pts.push([Math.cos(a) * 6, 6 + Math.sin(a) * 6]); }
  const h = popup(pts, (P) => { const { box } = P; feltBase(P, C.sun, 0.04); P.layer((g) => { g.fillStyle = '#ffe2a0'; g.beginPath(); g.arc(box.x0 + box.w / 2, box.y0 + box.h / 2, box.w * 0.34, 0, 7); g.fill(); }, '#ffe2a0', { lip: 0.4 }); P.glow((g) => { g.beginPath(); g.arc(box.x0 + box.w / 2, box.y0 + box.h / 2, box.w * 0.48, 0, 7); g.fill(); }); }, { x: -104, z: 10, yaw: FACE, scale: 1.6 });
  K.STANDING.push(h); return { h, y0: h.group.position.y }; })();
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
  if (t < CUTS[0]) { const u = ease(0, CUTS[0], t); return { tgt: [-18, 7, 0 - 2 * u], azim: FACE - 0.1, pitchDeg: 14 - 2 * u, dist: 80 - 8 * u, deep: true }; }
  const u = ease(CUTS[0], LEN, t), z = ENGINE_Z + trainS(t); return { tgt: [-6, DECK + 3.5, z + 2], azim: FACE - 0.26 + 0.1 * u, pitchDeg: 12 + 2 * u, dist: 44 + 6 * u, deep: true };
};
runFilm(H, K, { LEN, CUTS, shot, trainS, ENG: BUS, ENGINE_Z, steam: null, life, reveal: { z0: -90, z1: 90 },
  onFrame: (t) => { SUN.h.group.position.y = SUN.y0 - t * 0.35; for (const b of BOATS) { b.h.group.position.y = b.y + Math.sin(t * 1.6 + b.ph) * 0.08; } } });
