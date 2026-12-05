// Stop 7 of the Kinmen film: 高粱田 the sorghum fields. Turning back west across the island: the bus runs LEFT across
// the frame (the camera on its other side). Beyond the road the sorghum stands ripe in rows, heavy red-gold heads
// nodding; behind it the distillery: two giant bottles at the gate, silver silos and grey-white works.
//
// PAPER SPEC
// BRIEF    side view, the camera on the east side of the road: sorghum filling the middle band, the distillery behind.
// PALETTE  sorghum head #b8562a #c8742e #a8401e, stalk #8a9a52 #a6a45a, field earth #b89a6a, sheds #f1ede2, roof #6f7a80.
// LIGHT    golden afternoon.
// FORMAT   1080x1920, 6.5 s.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from '../harness.js';
import { createBusKit, KC } from '../bus-kit.js';
import { runFilm, ease } from './film.js';

const C = { land: '#a8a868', landB: '#bab274', earth: '#b89a6a', stalk: '#8a9a52', head: '#b8562a' };
const tX = (z) => 0.6 * Math.sin(z * 0.03 + 0.5);
const tDir = (z) => Math.atan2(tX(z + 0.5) - tX(z - 0.5), 1);
const ENGINE_Z = -20, LEN = 6.5, SIGN_Z = 6;
const GATE_Z = -4, GATE_X = -37;                                       // the distillery's gate, at the end of a driveway through the field
const FACE = Math.PI / 2;                                                // everything faces the camera on the +x side

const H = createHarness({
  ground: C.land, stock: '#f6f2e8',
  bounds: { x0: -100, x1: 60, z0: -90, z1: 90 },
  view: { yaw: 80, pitch: 46, dist: 60, target: [0, 2, 0] },
  lens: { ao: 1.6, aoRadius: 1.8, aoTint: '#2a3a44', exposure: 0.86, contrast: 1.12, shadowLift: 0.02 },
  roam: true, autoOpen: false, crossTurn: 40,
});
const K = createBusKit(H, { x: tX, dir: tDir });
const { D, feltBase, tPt, popup, standing, plan, card } = K;
let rnd = P2.rng(7101);

H.printGround((ctx) => {
  const { g, ppu, X, Z, rnd: gr, washes, torn, drifts } = ctx;
  washes([C.land, C.landB, '#b0ac6c', C.land, '#c0b676']);
  torn([[-5.5, -90], [-34, -90], [-34, 90], [-5.5, 90]], P2.rgba(C.earth, 0.85), 'rgba(250,246,236,0.4)');   // the field
  for (let r = 0; r < 14; r++) { g.strokeStyle = P2.rgba('#8a7048', 0.4); g.lineWidth = 0.18 * ppu; g.beginPath(); g.moveTo(X(-6.5 - r * 2), Z(-90)); g.lineTo(X(-6.5 - r * 2), Z(90)); g.stroke(); }
  torn([[-40, -30], [-64, -30], [-64, 30], [-40, 30]], P2.rgba('#c8c0ac', 0.9), 'rgba(250,246,236,0.4)');     // the distillery yard
  torn([[-4, GATE_Z - 2.2], [GATE_X + 2, GATE_Z - 2.6], [GATE_X + 2, GATE_Z + 2.6], [-4, GATE_Z + 2.2]], '#cfc6b2', 'rgba(250,246,236,0.4)');   // the driveway
  { const cx = GATE_X + 9, cz = GATE_Z, pr = (r, col) => { const p = []; for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; p.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r * 1.3]); } torn(p, col, 'rgba(0,0,0,0)'); };
    pr(4.2, '#6f5a48'); pr(3.8, '#7f9a4e'); pr(2.6, '#4f7a38'); pr(2.2, '#7f9a4e'); pr(1.3, '#ece6d8'); }   // the lawn roundel, ringed in hedges
  K.printRoad(ctx, { z0: -90, z1: 90 });
  drifts((x, y) => { if (gr() < 0.7) { g.strokeStyle = P2.rgba(gr() < 0.5 ? '#7a8a4e' : '#c0b676', 0.7); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (gr() - 0.5) * 3, y - 3 - gr() * 4); g.stroke(); } }, { n: 4000, inside: 0.4 });
});

const BUS = K.placeBus(ENGINE_Z);
K.convoy([['truck', 26, 7600], ['truck', 35, 7610], ['jeep', 43, 7620]], { side: -1 });   // army traffic in the oncoming lane
const POOL = {};
const pool = (name, n, make, o = {}) => { POOL[name] = Array.from({ length: n }, (_, i) => { const [pts, paint] = make(i); return { pts, mat: H.printed(pts, paint, { res: 0.85, ...o }) }; }); };
const stamp = (name, x, z, o = {}) => { const v = POOL[name][Math.floor(rnd() * POOL[name].length)]; return popup(v.pts, null, { materials: v.mat, x, z, ...o }); };
pool('cas', 3, K.casuarina, { cross: true });

// ---- sorghum: a clump of three stalks, long leaves, each crowned by a drooping red-gold head of grain ----------------------
const sorghum = (i) => { const r = P2.rng(7200 + i), heads = ['#a8562a', '#c27a34', '#8e3e1e'];
  const stalks = [[-0.35, 2.6 + r() * 0.4, -0.12], [0.05, 2.9 + r() * 0.4, 0.05], [0.4, 2.5 + r() * 0.4, 0.15]];
  const pts = P2.fromDrawing((g) => { for (const [x, h, lean] of stalks) { D.poly(g, [[x - 0.05, 0], [x + 0.05, 0], [x + lean + 0.05, h], [x + lean - 0.05, h]]); D.ell(g, x + lean + 0.14, h + 0.22, 0.26, 0.48); for (const fy of [0.35, 0.6]) D.poly(g, [[x, h * fy], [x + 0.6, h * fy + 0.35], [x + 0.75, h * fy + 0.2], [x + 0.05, h * fy - 0.1]].map(([px, py], k) => [i % 2 && fy > 0.5 ? 2 * x - px : px, py])); } }, { w: 2.6, h: 3.9, name: 'sorghum' });
  return [pts, (P) => { const { box } = P; feltBase(P, C.stalk, 0.12);
    P.layer((g) => { for (const [x, h, lean] of stalks) { g.fillStyle = heads[(i + Math.round(x * 3)) % 3 < 0 ? 0 : (i + Math.round(x * 3 + 3)) % 3]; g.beginPath(); g.ellipse(x + lean + 0.14, box.y0 + h + 0.22, 0.15, 0.46, -0.45, 0, 7); g.fill(); } }, C.head, { lip: 1 });
    P.draw((g) => { g.fillStyle = P2.rgba('#e8a050', 0.7); const q = P2.rng(7300 + i); for (const [x, h, lean] of stalks) for (let k = 0; k < 10; k++) { g.beginPath(); g.arc(x + lean + 0.08 + (q() - 0.5) * 0.3, box.y0 + h + 0.32 + (q() - 0.5) * 0.7, 0.04, 0, 7); g.fill(); } });   // grains
    P.innerShade('#3a2a10', { alpha: 0.3, blurPx: 6 }); }]; };
pool('sorghum', 4, sorghum);
for (let row = 0; row < 13; row++) for (let z = -86; z < 86; z += 1.25) {
  rnd = P2.rng(7400 + row * 997 + Math.round(z * 10)); const x = -6.6 - row * 2 + (rnd() - 0.5) * 0.4;
  if (row < 2 && Math.abs(z - SIGN_Z) < 3.5) continue;
  if (Math.abs(z - GATE_Z) < 4.5) continue;                              // the driveway up to the distillery gate
  if (row > 3 && rnd() < 0.35) continue;                               // thinner toward the back, where the camera barely sees
  stamp('sorghum', x, z + (rnd() - 0.5) * 0.6, { yaw: FACE + (rnd() - 0.5) * 0.3, scale: 0.95 + rnd() * 0.3, sway: 0.6 });
}
// ---- the distillery behind the field, as it greets the road: a driveway through the sorghum to a lawn roundel in clipped
// hedges, a long dark granite name wall flanked by two giant white liquor bottles, ribbed and banded in gold; behind them
// the grey-white works, a cluster of tall silver silos and the steel frame of the distilling tower -----------------------
{ const grey = (col) => (P) => { feltBase(P, col, 0.06); P.innerShade('#2a2e32', { alpha: 0.26, blurPx: 7 }); };
  const wallW = (P) => { const { box } = P; feltBase(P, '#e6e8e4', 0.06); P.layer((g) => { g.fillStyle = '#5a6670'; const n = Math.max(3, Math.round(box.w / 2)); for (let i = 0; i < n; i++) D.rect(g, box.x0 + box.w * (i + 0.25) / n, box.y0 + box.h * 0.45, box.w * 0.5 / n, box.h * 0.3, box.h * 0.03); }, '#5a6670', { lip: 0.7 }); P.innerShade('#2a3038', { alpha: 0.26, blurPx: 7 }); };
  const roofG = (P) => { feltBase(P, '#8a949a', 0.1); P.marks('stripe', { color: '#6a747a', alpha: 0.4, size: 0.1 }); P.innerShade('#1e2428', { alpha: 0.3, blurPx: 7 }); };
  for (const [x, z, w, d, h, k] of [[-50, -18, 16, 8, 4, 0], [-52, 12, 18, 8, 4.5, 1], [-60, -2, 24, 9, 6, 2]]) { const G = new H.THREE.Group(); G.add(standing(plan(w, d), h, { wall: wallW, roof: roofG }, 7600 + k * 10, { z: d / 2 })); popup(null, null, { node: G, height: h + 1, x, z, yaw: FACE, solid: 4 }); }
  // the silos: tall steel cylinders with conical caps, side by side
  const steel = (P) => { const { box } = P; feltBase(P, '#c8ccd0', 0.06); P.draw((g) => { const gr = g.createLinearGradient(box.x0, 0, box.x1, 0); gr.addColorStop(0, 'rgba(255,255,255,0.0)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(40,50,60,0.15)'); g.fillStyle = gr; g.fillRect(box.x0, box.y0, box.w, box.h); g.fillStyle = P2.rgba('#8a9096', 0.6); for (let y = box.y0 + box.h * 0.12; y < box.y1; y += box.h * 0.12) g.fillRect(box.x0, y, box.w, box.h * 0.008); }); P.innerShade('#2a3038', { alpha: 0.2, blurPx: 6 }); };
  for (const [x, z, r, h] of [[-48, 2, 1.7, 11], [-48, 6.2, 1.7, 11], [-51.5, 4, 1.9, 13], [-51.5, 8.5, 1.9, 13], [-48, 10.4, 1.7, 11]]) popup(null, null, { node: (() => { const G = new H.THREE.Group(); G.add(standing(P2.shape.ngon(16, r), h, { wall: steel, roof: steel }, 7650 + z * 10, { roof: 'pyramid', roofH: r * 0.7 })); return G; })(), height: h + 2, x, z, yaw: FACE, solid: r });
  // the distilling tower: a tall steel frame behind the silos
  const frame = P2.fromDrawing((g) => { for (const x of [-1.6, 1.6]) D.rect(g, x - 0.15, 0, 0.3, 15); for (let y = 0; y < 15; y += 2.5) { D.rect(g, -1.6, y, 3.2, 0.25); D.poly(g, [[-1.6, y], [-1.3, y], [1.6, y + 2.5], [1.3, y + 2.5]]); } D.rect(g, -2.2, 14.8, 4.4, 0.4); }, { w: 4.8, h: 15.6, name: 'steel frame' });
  popup(frame, grey('#9aa2a8'), { x: -56, z: 6, yaw: FACE, solid: 0 });
  // the two giant bottles: slender, white, finely ribbed, gold bands and a gold label written top to bottom
  const bottlePts = P2.fromDrawing((g) => { D.poly(g, [[-1.25, 0], [1.25, 0], [1.15, 6.2], [0.95, 7.2], [0.48, 8.4], [0.42, 10.0], [0.52, 10.1], [0.52, 10.6], [-0.52, 10.6], [-0.52, 10.1], [-0.42, 10.0], [-0.48, 8.4], [-0.95, 7.2], [-1.15, 6.2]]); }, { w: 2.8, h: 10.8, name: 'giant bottle' });
  const paintBottle = (P) => { const { box } = P; feltBase(P, '#fcfbf8', 0.04);
    P.draw((g) => { g.fillStyle = P2.rgba('#c8c4ba', 0.28); for (let x = -1.2; x < 1.2; x += 0.16) g.fillRect(x, box.y0, 0.04, box.h); });   // the ribs
    P.layer((g) => { g.fillStyle = '#c8a040'; g.fillRect(-1.3, box.y0 + 0.3, 2.6, 0.22); g.fillRect(-1.3, box.y0 + 6.0, 2.6, 0.22); g.fillRect(-0.6, box.y0 + 9.7, 1.2, 0.5); D.rect(g, -0.7, box.y0 + 1.4, 1.4, 4.0, 0.12); }, '#c8a040', { lip: 0.8 });   // gold bands, the cap, the label
    P.draw((g) => { g.strokeStyle = P2.rgba('#8a6a20', 0.7); g.lineWidth = 0.04; for (let y = 1.6; y < 5.3; y += 0.3) { g.beginPath(); g.moveTo(-0.6, box.y0 + y); g.quadraticCurveTo(0, box.y0 + y + 0.15, 0.6, box.y0 + y); g.stroke(); } });   // the label's scrollwork
    P.draw((g) => { for (let i = 0; i < 4; i++) K.text(g, '金門高粱'[i], 0, box.y0 + 4.9 - i * 0.95, 0.75, '#6a4a10'); });
    P.innerShade('#4a4438', { alpha: 0.24, blurPx: 6 }); };
  for (const dz of [-6.5, 6.5]) popup(bottlePts, paintBottle, { x: GATE_X, z: GATE_Z + dz, yaw: FACE, solid: 0, scale: 1.5 });
  // the dark granite name wall between them, gold letters, and the lawn roundel in front
  const wallPts = P2.fromDrawing((g) => { D.rect(g, -5.6, 0, 11.2, 1.7, 0.1); D.rect(g, -5.8, 1.6, 11.6, 0.25); }, { w: 12, h: 2.0, name: 'name wall' });
  popup(wallPts, (P) => { const { box } = P; feltBase(P, '#3a3e42', 0.08); P.draw((g) => { g.strokeStyle = P2.rgba('#5a5e62', 0.8); g.lineWidth = 0.04; for (let x = -5.6; x < 5.6; x += 1.4) { g.beginPath(); g.moveTo(x, box.y0); g.lineTo(x, box.y0 + 1.6); g.stroke(); } }); P.draw((g) => K.text(g, '金 門 酒 廠', 0, box.y0 + 0.85, 0.85, '#e0b850')); P.innerShade('#101214', { alpha: 0.3, blurPx: 6 }); }, { x: GATE_X + 1.5, z: GATE_Z, yaw: FACE, solid: 0, scale: 1.1 });
  const hedge = (P) => { feltBase(P, '#4f7a38', 0.12); P.innerShade('#1e3010', { alpha: 0.3, blurPx: 6 }); };
  for (const dz of [-3.6, -1.2, 1.2, 3.6]) { const G = new H.THREE.Group(); G.add(standing(plan(0.9, 1.6), 0.7, { wall: hedge, roof: hedge }, 7690)); popup(null, null, { node: G, height: 1, x: GATE_X + 6.5 + Math.abs(dz) * 0.4, z: GATE_Z + dz, yaw: FACE, solid: 0 }); }
}
const signYaw = FACE - 0.25;
{ const [bx, bz] = [tX(SIGN_Z) - 7.2, SIGN_Z]; K.stationSign('高粱田', 'Sorghum Fields', bx, bz, { yaw: signYaw, scale: 1.2 }); K.clearOfTrain('station sign', bx, bz, signYaw, 4.6 * 1.2, 0.4); }
const hill = (col) => (P) => { const { box } = P; feltBase(P, col, 0.1); P.marks('dab', { color: P2.shade(col, -0.22), alpha: 0.35, size: 0.06, density: 0.6 }); P.innerShade(P2.shade(col, -0.6), { alpha: 0.26, blurPx: 10 }); };
const ridge = (w, h, r) => P2.roughen((() => { const p = [[w / 2, 0]]; for (let i = 1; i < 30; i++) { const t = i / 30, px = w / 2 - t * w; p.push([px, h * Math.pow(Math.sin(Math.PI * t), 0.7) * (0.8 + 0.25 * Math.sin(t * 13))]); } p.push([-w / 2, 0]); return p; })(), r);
for (const [x, z, w, h, col] of [[-86, -20, 70, 14, '#8a9a72'], [-90, 34, 60, 11, '#94a276']]) { rnd = P2.rng(7900 + z); popup(ridge(w, h, rnd), hill(col), { x, z, yaw: FACE, solid: w * 0.4 }); }

const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 71, wind: [-0.2, 0.6], box: { w: 34, d: 30, h: 9 } });
life.flock({ size: 6, every: 5, height: 8, colors: ['#3a3040', '#4a3a44'] });

const trainS = K.motion({ speed: 3.4, accel: 50, start: 0 });
const CUTS = [3.2];
const shot = (t) => {
  if (t < CUTS[0]) { const u = ease(0, CUTS[0], t); return { tgt: [-16, 6, 0 - 1.5 * u], azim: FACE - 0.12, pitchDeg: 22 - 2 * u, dist: 66 - 8 * u, deep: true }; }
  const u = ease(CUTS[0], LEN, t), z = ENGINE_Z + trainS(t); return { tgt: [-6, 4.5, z + 1], azim: FACE - 0.3 + 0.08 * u, pitchDeg: 18, dist: 42, deep: true };
};
runFilm(H, K, { LEN, CUTS, shot, trainS, ENG: BUS, ENGINE_Z, steam: null, life, reveal: { z0: -40, z1: 50, start: 0.05, dur: 1.8 } });
