// Segment 6 of the Kansai film: 奈良公園 Nara Park. The deer wander the lawns under the great roof of Tōdai-ji's
// Daibutsuden and the five-storey pagoda: past the great Nandaimon gate, over the mirror pond with its pines, maples
// and ginkgo and its post-and-chain fence, the cloister and Chūmon, to the hall; then, close up, a hand holds out a shika senbei and a deer bows for it.
//
// PAPER SPEC
// BRIEF    the lawn and the deer at the bottom, the great hall and the pagoda behind; then a hand, a cracker, a bowing deer.
// PALETTE  lawn #9aac62 #8a9c58, deer #a8784a, hall wood #7a5236, plaster #f2ede2, roof #4a5058, gold #d8b04a.
// LIGHT    clear morning.
// FORMAT   1080x1920, 6 s.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from '../harness.js';
import { createKansaiKit, KLIGHT, KLENS } from '../kansai-kit.js';
import { runFilm, ease } from './film.js';

const tX = () => 0, tDir = () => 0;
const LEN = 6.0, HALL_Z = 46, GATE_Z = -14, KAIRO_Z = 26, POND = [-30, 6, -6, 22];
const H = createHarness({
  ground: '#9aac62', stock: '#f4efe4',
  bounds: { x0: -70, x1: 70, z0: -90, z1: 90 },
  view: { yaw: 197, pitch: 30, dist: 60, target: [0, 3, 0] },
  lens: { ao: 1.3, aoRadius: 1.4, aoTint: '#2a2a30', exposure: 0.9, contrast: 1.08, shadowLift: 0.03, ...KLENS },
  light: { ...KLIGHT, keyDir: [-0.85, 0.8, -0.25] }, roam: true, autoOpen: false, crossTurn: 40,
});
const K = createKansaiKit(H, { x: tX, dir: tDir });
const { D, JC, feltBase, popup, standing, plan, card } = K;
let rnd = P2.rng(6101);

H.printGround(({ g, ppu, X, Z, rnd: gr, washes, torn }) => {
  washes(['#9aac62', '#8a9c58', '#a4b46a', '#9aac62']);
  const rect = (x0, z0, x1, z1, col, fr = 'rgba(0,0,0,0)') => torn([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], col, fr);
  rect(-4.5, -90, 4.5, HALL_Z - 8, '#c8c4b8', 'rgba(250,246,236,0.5)');               // the stone-paved approach
  g.strokeStyle = 'rgba(120,116,104,0.45)'; g.lineWidth = 0.05 * ppu; for (let z = -90; z < HALL_Z - 8; z += 1.2) { g.beginPath(); g.moveTo(X(-4.5), Z(z)); g.lineTo(X(4.5), Z(z)); g.stroke(); for (let x = -4.5 + ((z / 1.2) % 2 ? 0.9 : 0); x < 4.5; x += 1.8) { g.beginPath(); g.moveTo(X(x), Z(z)); g.lineTo(X(x), Z(z + 1.2)); g.stroke(); } }
  rect(POND[0], POND[1], POND[2], POND[3], '#6a8a6a', 'rgba(220,236,220,0.5)');      // Kagami-ike, the mirror pond: green water
  for (let k = 0; k < 90; k++) { const x = POND[0] + 1 + gr() * (POND[2] - POND[0] - 2), z = POND[1] + 1 + gr() * (POND[3] - POND[1] - 2), l = (0.6 + gr()) * ppu; g.strokeStyle = P2.rgba(['#e8f0e0', '#c87a4a', '#e8c050'][k % 3], 0.35); g.lineWidth = 0.1 * ppu; g.beginPath(); g.moveTo(X(x) - l / 2, Z(z)); g.lineTo(X(x) + l / 2, Z(z)); g.stroke(); }
  rect(-20, HALL_Z - 12, 20, HALL_Z + 12, '#d8ccb0');                                 // the courtyard before the hall
  for (let k = 0; k < 900; k++) { const x = -70 + gr() * 140, z = -90 + gr() * 180; g.fillStyle = P2.rgba(['#7a8c48', '#b0bc78'][k % 2], 0.5); g.fillRect(X(x), Z(z), 0.12 * ppu, 0.4 * ppu); }
});

// ---- Tōdai-ji's Daibutsuden: the world's great wooden hall, two tiers of roof, the gold shibi on the ridge ---------------------
{ const wall = (P) => { const { box } = P; feltBase(P, JC.plaster, 0.06); P.layer((g) => { g.fillStyle = JC.wood; const n = Math.round(box.w / 2.2); for (let i = 0; i <= n; i++) g.fillRect(box.x0 + i * box.w / n - 0.18, box.y0, 0.36, box.h); g.fillRect(box.x0, box.y0 + box.h * 0.55, box.w, 0.3); g.fillRect(box.x0, box.y1 - 0.4, box.w, 0.4); }, JC.wood, { lip: 0.5 }); P.innerShade('#2a1e14', { alpha: 0.26, blurPx: 7 }); };
  const tile = (P) => { feltBase(P, '#4a5058', 0.1); P.layer((g) => { g.fillStyle = '#6a727a'; for (let x = P.box.x0; x < P.box.x1; x += P.box.w * 0.02) g.fillRect(x, P.box.y0 - 1, P.box.w * 0.007, P.box.h + 2); }, '#6a727a', { lip: 0.5 }); P.innerShade('#0e1012', { alpha: 0.3, blurPx: 8 }); };
  const gold = (P) => { feltBase(P, JC.gold, 0.06); P.innerShade('#6a4a1a', { alpha: 0.3, blurPx: 4 }); };
  const G = new H.THREE.Group();
  G.add(standing(plan(34, 0.1 + 26), 0.8, { wall: (P) => feltBase(P, '#c8c0b0', 0.06), roof: (P) => feltBase(P, '#d0c8b8', 0.06) }, 6200));   // the stone platform
  G.add(standing(plan(30, 22), 6, { wall: wall, roof: wall }, 6201, { y: 0.8 }));
  G.add(standing(plan(35, 26), 0.6, { wall: tile, roof: tile }, 6202, { y: 6.8, roof: 'pyramid', roofH: 2.2 }));
  G.add(standing(plan(24, 16), 3.6, { wall: wall, roof: wall }, 6203, { y: 8.2 }));
  G.add(standing(plan(31, 21), 0.6, { wall: tile, roof: tile }, 6204, { y: 11.8, roof: 'pyramid', roofH: 5.0 }));
  G.add(standing(plan(11, 0.8), 0.9, { wall: tile, roof: tile }, 6205, { y: 17.2 }));     // the ridge
  for (const s of [-1, 1]) G.add(standing(plan(0.8, 0.8), 1.4, { wall: gold, roof: gold }, 6206, { x: s * 5.6, y: 17.6 }));   // the shibi
  // the gable window (karahafu) over the front
  G.add(standing(plan(8, 0.6), 2.2, { wall: (P) => { const { box } = P; feltBase(P, JC.plaster, 0.06); P.layer((g) => { g.fillStyle = JC.gold; g.beginPath(); g.ellipse(0, box.y0 + box.h * 0.45, box.w * 0.32, box.h * 0.3, 0, 0, 7); g.fill(); }, JC.gold, { lip: 0.5 }); }, roof: tile }, 6207, { y: 8.6, z: -8.2 }));
  popup(null, null, { node: G, height: 19, x: 0, z: HALL_Z, yaw: 0, level: true, solid: 12 });
  // a great bronze lantern before it
  const L = new H.THREE.Group(), bronze = (P) => { feltBase(P, '#6a6a52', 0.08); P.innerShade('#1a1a12', { alpha: 0.3, blurPx: 4 }); };
  L.add(standing(P2.shape.ngon(8, 0.5), 1.5, { wall: bronze, roof: bronze }, 6210)); L.add(standing(P2.shape.ngon(8, 0.9), 1.4, { wall: bronze, roof: bronze }, 6211, { y: 1.5 })); L.add(standing(P2.shape.ngon(8, 1.2), 0.3, { wall: bronze, roof: bronze }, 6212, { y: 2.9, roof: 'pyramid', roofH: 0.8 }));
  popup(null, null, { node: L, height: 4, x: 0, z: HALL_Z - 16, yaw: 0, level: true, solid: 1 });
}
// the five-storey pagoda among the trees on the left, a gate on the approach
{ const pg = K.pagoda(6300, { n: 5, base: 3.4, storey: 1.9 }); popup(null, null, { node: pg.node, height: pg.height, x: 24, z: 26, yaw: 0, level: true, solid: 3 }); }
// ---- Nandaimon, the great south gate: two tiers of grey tile roof on dark timber, the plaque 大華嚴寺 between them ----------------
const V3 = (x, y, z) => new H.THREE.Vector3(x, y, z);
const tileR = (P) => { feltBase(P, '#4a5058', 0.1); P.layer((g) => { g.fillStyle = '#6a727a'; for (let x = P.box.x0; x < P.box.x1; x += 0.3) g.fillRect(x, P.box.y0 - 1, 0.09, P.box.h + 2); }, '#6a727a', { lip: 0.5 }); P.innerShade('#0e1012', { alpha: 0.3, blurPx: 8 }); };
const timber = (open) => (P) => { const { box } = P; feltBase(P, '#6a4430', 0.08);
  P.layer((g) => { if (open) { g.fillStyle = '#1e1410'; const n = 5; for (let i = 0; i < n; i++) { const bw = box.w / n; g.fillRect(box.x0 + i * bw + 0.35, box.y0 - 1, bw - 0.7, box.h * 0.82 + 1); } g.fillStyle = '#8a7a5a'; g.fillRect(box.x0 + 2 * box.w / 5 + 0.35, box.y0 - 1, box.w / 5 - 0.7, box.h * 0.6 + 1); }
    g.fillStyle = '#a07858'; g.fillRect(box.x0 - 1, box.y1 - box.h * 0.16, box.w + 2, box.h * 0.05); g.fillRect(box.x0 - 1, box.y1 - box.h * 0.06, box.w + 2, box.h * 0.03); }, '#2a1a12', { lip: 0.4 });
  P.innerShade('#1a100a', { alpha: 0.3, blurPx: 6 }); };
const bracketP = (plaque) => (P) => { const { box } = P; feltBase(P, '#5a3a28', 0.08);
  P.layer((g) => { g.fillStyle = '#b09070'; for (let x = box.x0 + 0.4; x < box.x1; x += 0.9) { g.fillRect(x, box.y0 + box.h * 0.2, 0.5, 0.12); g.fillRect(x + 0.18, box.y0 + box.h * 0.2, 0.14, box.h * 0.6); g.fillRect(x - 0.1, box.y0 + box.h * 0.7, 0.7, 0.12); } }, '#3a2418', { lip: 0.35 });
  if (plaque) P.layer((g) => { const mx = (box.x0 + box.x1) / 2; g.fillStyle = '#2a2018'; g.fillRect(mx - 1.6, box.y0 + box.h * 0.18, 3.2, box.h * 0.64); g.fillStyle = '#e8d8a8'; g.fillRect(mx - 1.46, box.y0 + box.h * 0.25, 2.92, box.h * 0.5); K.text(g, '寺嚴華大', mx, box.y0 + box.h * 0.5, box.h * 0.32, '#2a2018'); }, '#2a2018', { lip: 0.3 });
  P.innerShade('#1a100a', { alpha: 0.28, blurPx: 5 }); };
const gate = (seed, W, Dd, s, plaque = true) => { const G = new H.THREE.Group();
  G.add(standing(plan(W + 1, Dd + 1), 0.4, { wall: (P) => feltBase(P, '#b8b2a4', 0.06), roof: (P) => feltBase(P, '#c8c2b4', 0.06) }, seed));
  G.add(standing(plan(W, Dd), 4.6 * s, { wall: timber(true), roof: timber(false) }, seed + 1, { y: 0.4 }));
  G.add(standing(plan(W + 0.6, Dd + 0.6), 1.0 * s, { wall: bracketP(false), roof: bracketP(false) }, seed + 2, { y: 0.4 + 4.6 * s }));
  let y = 0.4 + 5.6 * s; G.add(standing(plan(W + 4, Dd + 3.6), 0.4, { wall: tileR, roof: tileR }, seed + 3, { y, roof: 'pyramid', roofH: 1.0 * s }));
  y += 0.4 + 0.6 * s; G.add(standing(plan(W * 0.92, Dd * 0.8), 2.2 * s, { wall: bracketP(plaque), roof: bracketP(false) }, seed + 4, { y }));
  y += 2.2 * s; G.add(standing(plan(W + 4.4, Dd + 3.8), 0.45, { wall: tileR, roof: tileR }, seed + 5, { y, roof: 'pyramid', roofH: 2.8 * s }));
  G.add(standing(plan(W * 0.55, 0.6), 0.6, { wall: tileR, roof: tileR }, seed + 6, { y: y + 0.45 + 2.8 * s - 0.2 }));
  return { G, h: y + 4 * s }; };
{ const { G, h } = gate(6700, 15, 6, 1.0); popup(null, null, { node: G, height: h, x: 0, z: GATE_Z, yaw: Math.PI, level: true, solid: 6 }); }

// ---- the Chūmon and the long cloister (kairō): white walls between vermilion-brown pillars under grey tile, closing the court -----
{ const kw = (P) => { const { box } = P; feltBase(P, JC.plaster, 0.06); P.layer((g) => { g.fillStyle = '#8a4a30'; for (let x = box.x0; x < box.x1; x += 1.8) g.fillRect(x, box.y0 - 1, 0.28, box.h + 2); g.fillRect(box.x0 - 1, box.y1 - 0.35, box.w + 2, 0.35); g.fillRect(box.x0 - 1, box.y0 + box.h * 0.12, box.w + 2, 0.18); g.fillStyle = '#3a4038'; for (let x = box.x0 + 0.5; x < box.x1 - 0.6; x += 1.8) g.fillRect(x, box.y0 + box.h * 0.45, 0.9, box.h * 0.25); }, '#8a4a30', { lip: 0.4 }); P.innerShade('#2a1e14', { alpha: 0.22, blurPx: 6 }); };
  const G = new H.THREE.Group();
  for (const sd of [-1, 1]) {
    G.add(standing(plan(29, 3), 3.0, { wall: kw, roof: kw }, 6750, { x: sd * 20.5, z: 0 }));
    G.add(standing(plan(30, 4.6), 0.3, { wall: tileR, roof: tileR }, 6751, { x: sd * 20.5, y: 3.0, roof: 'pyramid', roofH: 1.2 }));
    G.add(standing(plan(3, 30), 3.0, { wall: kw, roof: kw }, 6752, { x: sd * 35, z: 15 }));
    G.add(standing(plan(4.6, 31), 0.3, { wall: tileR, roof: tileR }, 6753, { x: sd * 35, y: 3.0, z: 15, roof: 'pyramid', roofH: 1.2 }));
  }
  popup(null, null, { node: G, height: 4.5, x: 0, z: KAIRO_Z, yaw: 0, level: true, solid: 4, res: 0.5 });
  const { G: C, h } = gate(6760, 10, 5, 0.7, false); popup(null, null, { node: C, height: h, x: 0, z: KAIRO_Z, yaw: Math.PI, level: true, solid: 4 });
}

// ---- Kagami-ike: a low stone edge round the pond, and a fence of wooden posts and sagging chain along the path ------------------
{ const stoneP = (P) => { feltBase(P, '#a8a294', 0.08); P.layer((g) => { g.strokeStyle = '#7a7468'; g.lineWidth = 0.04; const q = P2.rng(3); for (let x = P.box.x0; x < P.box.x1; x += 0.5 + q() * 0.6) { g.beginPath(); g.moveTo(x, P.box.y0); g.lineTo(x, P.box.y1); g.stroke(); } }, '#7a7468', { lip: 0.3 }); P.innerShade('#2a2620', { alpha: 0.25, blurPx: 4 }); };
  const [x0, z0, x1, z1] = POND, G = new H.THREE.Group(), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  for (const [x, z, w, d] of [[x0, cz, 0.6, z1 - z0], [x1, cz, 0.6, z1 - z0], [cx, z0, x1 - x0, 0.6], [cx, z1, x1 - x0, 0.6]]) G.add(standing(plan(w, d), 0.5, { wall: stoneP, roof: stoneP }, 6800, { x: x - cx, z: z - cz }));
  const postP = (P) => { feltBase(P, '#a08a68', 0.1); P.innerShade('#3a2a18', { alpha: 0.3, blurPx: 3 }); };
  const chainP = (P) => { feltBase(P, '#5a4a3a', 0.06); };
  const SP_ = 2.6, sag = 0.28, chainPts = P2.fromDrawing((g) => { const pts = []; for (let k = 0; k <= 12; k++) { const u = k / 12; pts.push([(u - 0.5) * SP_, 0.75 - sag * 4 * u * (1 - u)]); } D.poly(g, [...pts.map(([x, y]) => [x, y + 0.035]), ...pts.reverse().map(([x, y]) => [x, y - 0.035])]); }, { w: SP_ + 0.2, h: 1, name: 'chain' });
  const fence = (ax, az, bx, bz) => { const L = Math.hypot(bx - ax, bz - az), n = Math.round(L / SP_), u = V3((bx - ax) / L, 0, (bz - az) / L);
    for (let k = 0; k <= n; k++) G.add(standing(P2.shape.ngon(8, 0.16), 0.95, { wall: postP, roof: postP }, 6810, { x: ax + u.x * k * SP_ - cx, z: az + u.z * k * SP_ - cz }));
    for (let k = 0; k < n; k++) { for (const sd of [1, -1]) { const m = card(chainPts, chainP, 6811, {}); const uu = u.clone().multiplyScalar(sd), nrm = new H.THREE.Vector3().crossVectors(uu, V3(0, 1, 0)); m.quaternion.setFromRotationMatrix(new H.THREE.Matrix4().makeBasis(uu, V3(0, 1, 0), nrm.negate())); const sx = k + 0.5; m.position.set(ax + u.x * sx * SP_ - cx, 0, az + u.z * sx * SP_ - cz); G.add(m); } } };
  fence(x1 + 1.2, z0 - 1.2, x1 + 1.2, z1 + 0.5); fence(x0, z0 - 1.2, x1 + 1.2, z0 - 1.2);
  popup(null, null, { node: G, height: 1, x: cx, z: cz, yaw: 0, level: true, solid: 0, res: 0.5 });
}
// a deer-cracker stall by the gate, and tall lamp posts along the approach
{ const G = new H.THREE.Group(), stall = (P) => { const { box } = P; feltBase(P, '#8a6a4a', 0.08); P.layer((g) => { g.fillStyle = '#f2ede2'; g.fillRect(box.x0 + 0.2, box.y0 + box.h * 0.5, box.w - 0.4, box.h * 0.3); K.text(g, '鹿せんべい', (box.x0 + box.x1) / 2, box.y0 + box.h * 0.65, box.h * 0.2, '#c84a2e'); }, '#5a4030', { lip: 0.3 }); };
  G.add(standing(plan(2.6, 1.4), 1.5, { wall: stall, roof: stall }, 6850)); G.add(standing(plan(3.0, 1.8), 0.12, { wall: (P) => feltBase(P, '#5a4a3a', 0.06), roof: (P) => feltBase(P, '#5a4a3a', 0.06) }, 6851, { y: 2.2 }));
  for (const sx of [-1.1, 1.1]) G.add(standing(plan(0.12, 0.12), 2.2, { wall: (P) => feltBase(P, '#5a4a3a', 0.06), roof: (P) => feltBase(P, '#5a4a3a', 0.06) }, 6852, { x: sx, z: 0.7 }));
  popup(null, null, { node: G, height: 2.4, x: 7.2, z: GATE_Z + 7, yaw: Math.PI / 2 + 0.4, level: true, solid: 1 });
  const lampP = (P) => { feltBase(P, '#8a7a7a', 0.06); P.innerShade('#2a2020', { alpha: 0.25, blurPx: 3 }); };
  for (const [x, z] of [[-5.5, -6], [5.5, -26], [-5.5, -40]]) { const L = new H.THREE.Group(); L.add(standing(plan(0.18, 0.18), 5.2, { wall: lampP, roof: lampP }, 6860, {})); L.add(standing(plan(1.2, 0.3), 0.15, { wall: lampP, roof: lampP }, 6861, { x: 0.5, y: 5.2 })); L.add(standing(P2.shape.ngon(8, 0.32), 0.25, { wall: (P) => feltBase(P, '#f4f2ea', 0.04), roof: lampP }, 6862, { x: 1.0, y: 4.95 })); popup(null, null, { node: L, height: 5.6, x, z, yaw: x < 0 ? 0 : Math.PI, level: true, solid: 0.3 }); }
}
K.jpSign('奈良公園', 'ならこうえん', 'Nara Park', -6.5, -14, { yaw: Math.PI + 0.3, scale: 1.1, stripe: '#5a7a40' });

// ---- trees round the lawns: big round greens, a few maples turning, pines --------------------------------------------------
let tk = 0;
for (let x = -66; x <= 66; x += 6) for (let z = -86; z <= 80; z += 6) {
  rnd = P2.rng(6400 + tk++);
  const jx = x + (rnd() - 0.5) * 4, jz = z + (rnd() - 0.5) * 4;
  if (Math.abs(jx) < 22 && jz > HALL_Z - 14 && jz < HALL_Z + 16) continue;
  if (Math.abs(jx) < 16 && jz < HALL_Z - 10) continue;                                   // the open lawn and the approach
  if (Math.hypot(jx - 24, jz - 26) < 6) continue;
  if (jx > POND[0] - 2 && jx < POND[2] + 2 && jz > POND[1] - 2 && jz < POND[3] + 2) continue;   // the pond
  if (Math.abs(jx) < 13 && Math.abs(jz - GATE_Z) < 7) continue;                                 // the gate
  if (Math.abs(jx) < 40 && Math.abs(jz - KAIRO_Z) < 4) continue;                                // the cloister
  if (rnd() < 0.4) continue;
  const r0 = rnd(), [pts, paint] = (r0 < 0.4 ? K.pine : r0 < 0.65 ? K.greenTree : r0 < 0.85 ? K.maple : K.ginkgo)(Math.floor(rnd() * 6));
  K.STANDING.push(popup(pts, paint, { x: jx, z: jz, yaw: Math.PI + (rnd() - 0.5) * 0.4, scale: 0.9 + rnd() * 0.5, solid: 1.5, res: 0.6 }));
}

for (const [x, z, f, i] of [[-31, 24, 'pine', 2], [-8, 24, 'pine', 4], [-33, 12, 'maple', 1], [-14, 2.5, 'ginkgo', 3], [-20, 25, 'pine', 0], [-33, 3, 'pine', 5]]) K.STANDING.push(popup(...K[f](i), { x, z, yaw: Math.PI, scale: 1.1, solid: 1.2, res: 0.6 }));

// ---- the deer: a herd across the lawn, a few visitors holding out crackers ---------------------------------------------------
const deerP = (seed) => (P) => { K.paintDeer(P); };
for (let i = 0; i < 44; i++) {
  rnd = P2.rng(6500 + i);
  const x = (rnd() - 0.5) * 30, z = -30 + rnd() * 52;
  if (Math.abs(x - 1) < 3 && z < 8 && z > 2) continue;
  if (x > POND[0] - 1.5 && x < POND[2] + 2 && z > POND[1] - 2 && z < POND[3] + 1) continue;
  if (Math.abs(x) < 9 && Math.abs(z - GATE_Z) < 4) continue;                                   // leave room for the close-up
  popup(K.deerPts(rnd() < 0.3), K.paintDeer, { x, z, yaw: Math.PI + (rnd() < 0.5 ? 0 : Math.PI) + (rnd() - 0.5) * 0.9, scale: 0.85 + rnd() * 0.2, solid: 0.6, res: 0.7 });
}
for (let i = 0; i < 12; i++) { rnd = P2.rng(6600 + i); K.person(6600 + i, { x: (rnd() - 0.5) * 9, z: -24 + rnd() * 44, yaw: Math.PI + (rnd() - 0.5) * 1.0 }); }

// ---- the close-up: a deer bowing to a hand holding out a shika senbei ------------------------------------------------------
const HERO = popup(K.deerPts(false), K.paintDeer, { x: 1.25, z: 5, yaw: Math.PI, scale: 0.95, solid: 0.6 });
HERO.group.rotation.order = 'YXZ';
const handPts = P2.fromDrawing((g) => {
  D.poly(g, [[0.82, 0], [1.2, 0], [0.32, 0.62], [0.08, 0.5]]);                         // the forearm, in from the bottom right
  D.ell(g, 0.12, 0.58, 0.2, 0.15);                                                      // the hand
  D.poly(g, [[-0.04, 0.58], [-0.26, 0.66], [-0.26, 0.74], [0.02, 0.7]]);                // the thumb and finger, pinching
  D.ell(g, -0.42, 0.72, 0.24, 0.24);                                                    // the senbei
}, { w: 2.6, h: 1.1, name: 'hand' });
const handP = (P) => { const { box } = P; feltBase(P, '#ecc8a6', 0.08);
  P.layer((g) => { g.fillStyle = '#3a5a8a'; g.beginPath(); g.moveTo(0.82, box.y0 - 1); g.lineTo(1.3, box.y0 - 1); g.lineTo(0.6, box.y0 + 0.5); g.lineTo(0.4, box.y0 + 0.36); g.closePath(); g.fill(); }, '#3a5a8a', { lip: 0.5 });   // the sleeve
  P.layer((g) => { g.fillStyle = '#d8aa66'; g.beginPath(); g.arc(-0.42, box.y0 + 0.72, 0.235, 0, 7); g.fill(); }, '#c8954a', { lip: 0.6 });
  P.layer((g) => { g.fillStyle = '#9a6a30'; g.beginPath(); g.arc(-0.42, box.y0 + 0.72, 0.07, 0, 7); g.fill(); for (let k = 0; k < 6; k++) { const a = k * 1.05; g.fillRect(-0.42 + Math.cos(a) * 0.14 - 0.015, box.y0 + 0.72 + Math.sin(a) * 0.14 - 0.015, 0.03, 0.03); } }, '#9a6a30', { lip: 0.3 });
  P.innerShade('#5a3a20', { alpha: 0.2, blurPx: 4 }); };
const HAND = popup(handPts, handP, { x: -0.42, z: 2.6, yaw: Math.PI, scale: 1.0, solid: 0.2 });
HAND.group.position.y += 0.72; const HAND_Y = HAND.group.position.y;

const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 62, wind: [0.3, 0.2], box: { w: 40, d: 34, h: 12 } });
life.flock({ size: 5, every: 6, height: 14, colors: ['#3a3040', '#4a3a44'] });

const trainS = () => 0;
const CUTS = [3.0];
const shot = (t) => {
  if (t < CUTS[0]) { const u = ease(0, CUTS[0], t); return { tgt: [-2 * u, 6 + 2 * u, GATE_Z + 2 + 32 * u], azim: Math.PI + 0.22 + 0.06 * u, pitchDeg: 7 + 15 * u, dist: 42 + 24 * u, deep: true }; }
  const u = ease(CUTS[0], LEN, t); return { tgt: [0.32, 1.3, 5], azim: Math.PI + 0.06 - 0.03 * u, pitchDeg: 4, dist: 8.8 - 0.6 * u, deep: true };
};
const onFrame = (t) => {
  const close = t >= CUTS[0];
  if (H.camera.near !== (close ? 0.1 : 5)) { H.camera.near = close ? 0.1 : 5; H.camera.updateProjectionMatrix(); }
  HAND.group.visible = close;
  const tt = Math.max(0, t - CUTS[0] - 0.5);
  // bows: twice, slow down and up, like asking politely
  const bow = tt <= 0 ? 0 : Math.pow(Math.max(0, Math.sin(Math.min(tt, 2.4) * Math.PI / 1.2)), 1.5) * 0.32;
  HERO.group.rotation.z = -bow;
  HAND.group.position.y = HAND_Y + 0.03 * Math.sin(t * 5);
};
runFilm(H, K, { LEN, CUTS, shot, trainS, ENG: null, ENGINE_Z: 0, steam: null, life, reveal: { z0: -40, z1: 80, start: 0.0, dur: 1.4 }, onFrame });
