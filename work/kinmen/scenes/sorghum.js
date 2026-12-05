// Stop 7 of the Kinmen film: 高粱田 the sorghum fields. Turning back west across the island: the bus runs LEFT across
// the frame (the camera on its other side). Beyond the road the sorghum stands ripe in rows, heavy red-gold heads
// nodding; behind it the distillery: long white sheds, a brick chimney, and the giant bottle by the gate.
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
  if (row > 3 && rnd() < 0.35) continue;                               // thinner toward the back, where the camera barely sees
  stamp('sorghum', x, z + (rnd() - 0.5) * 0.6, { yaw: FACE + (rnd() - 0.5) * 0.3, scale: 0.95 + rnd() * 0.3, sway: 0.6 });
}
// ---- the distillery behind the field: white sheds, a brick chimney, the giant bottle by the gate --------------------------
{ const wallW = (P) => { const { box } = P; feltBase(P, '#f1ede2', 0.06); P.layer((g) => { g.fillStyle = '#5a6670'; const n = Math.max(3, Math.round(box.w / 2)); for (let i = 0; i < n; i++) D.rect(g, box.x0 + box.w * (i + 0.25) / n, box.y0 + box.h * 0.45, box.w * 0.5 / n, box.h * 0.3, box.h * 0.03); }, '#5a6670', { lip: 0.7 }); P.innerShade('#3c4048', { alpha: 0.24, blurPx: 8 }); };
  const roofG = (P) => { feltBase(P, '#6f7a80', 0.1); P.marks('stripe', { color: '#4f5a60', alpha: 0.4, size: 0.1 }); P.innerShade('#1e2428', { alpha: 0.3, blurPx: 7 }); };
  for (const [x, z, w, d, k] of [[-48, -14, 18, 7, 0], [-50, 10, 16, 7, 1], [-58, -2, 22, 8, 2]]) popup(null, null, { node: K.minnanHouse ? (() => { const G = new H.THREE.Group(); G.add(standing(plan(w, d), 4, { wall: wallW, roof: roofG }, 7600 + k * 10, { z: d / 2 })); return G; })() : null, height: 5, x, z, yaw: FACE, solid: 4 });
  const brick = (P) => { const { box } = P; feltBase(P, KC.brick, 0.12); P.draw((g) => { g.strokeStyle = P2.rgba('#e8c8a8', 0.3); g.lineWidth = Math.max(1.2 * P.px, box.h * 0.004); for (let y = box.y0; y < box.y1; y += box.h * 0.03) { g.beginPath(); g.moveTo(box.x0, y); g.lineTo(box.x1, y); g.stroke(); } }); P.layer((g) => { g.fillStyle = '#f1ede2'; g.fillRect(box.x0 - 1, box.y1 - box.h * 0.1, box.w + 2, box.h * 0.04); }, '#f1ede2', { lip: 0.6 }); P.innerShade(KC.brickDeep, { alpha: 0.3, blurPx: 6 }); };
  popup(null, null, { node: (() => { const G = new H.THREE.Group(); G.add(standing(P2.shape.ngon(10, 1.0), 16, { wall: brick, roof: (P) => feltBase(P, '#2a2a2a', 0.06) }, 7700)); return G; })(), height: 16, x: -44, z: 2, yaw: FACE, solid: 1 });
  // the giant bottle: a tall card of a stoneware liquor bottle, cream with a red label
  const bottle = P2.fromDrawing((g) => { D.rect(g, -1.4, 0, 2.8, 6.0, 0.6); D.poly(g, [[-1.4, 5.6], [1.4, 5.6], [0.45, 7.4], [-0.45, 7.4]]); D.rect(g, -0.45, 7.2, 0.9, 1.4, 0.1); D.rect(g, -0.6, 8.5, 1.2, 0.45, 0.1); }, { w: 3.2, h: 9.2, name: 'bottle' });
  popup(bottle, (P) => { const { box } = P; feltBase(P, '#f2ead6', 0.1); P.layer((g) => { g.fillStyle = '#c8322a'; D.rect(g, -1.1, box.y0 + 1.6, 2.2, 3.0, 0.1); g.fillRect(-0.6, box.y0 + 8.5, 1.2, 0.45); }, '#c8322a', { lip: 1 }); P.draw((g) => { g.save(); g.translate(0, box.y0 + 3.1); g.scale(1, -1); g.fillStyle = '#f0d24a'; g.font = `bold 0.62px 'WenQuanYi Zen Hei', sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; ['高', '粱', '酒'].forEach((c, k) => g.fillText(c, 0, (k - 1) * 0.78)); g.restore(); }); P.innerShade('#4a3a2a', { alpha: 0.3, blurPx: 8 }); }, { x: -34, z: -9, yaw: FACE, scale: 1.3, solid: 1.5 });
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
