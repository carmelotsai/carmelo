// Segment 4 of the Kansai film: 鴨川 the Kamo River. The camera glides up the shallow river: couples sitting evenly spaced
// along the west bank, the kawayuka terraces of Pontochō on their stilts with red lanterns, the stepping stones across
// the water, a low bridge, the willows and cherries of the east bank, Higashiyama beyond.
//
// PAPER SPEC
// BRIEF    the river straight up the frame, the terraces and the townhouses on the left, the willows on the right.
// PALETTE  water #6a9ab0 #8ab8c4, bank #d8ccb0, grass #8a9a5a, wood #7a5236, lantern #e8562a, hills #6f8a4a.
// LIGHT    clear late afternoon.
// FORMAT   1080x1920, 6 s.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from '../harness.js';
import { createKansaiKit, KLIGHT, KLENS } from '../kansai-kit.js';
import { runFilm, ease } from './film.js';

const tX = () => 0, tDir = () => 0;
const LEN = 6.0, RW = 7, BRIDGE_Z = 22, BH = 2.0, SL = 3.0;   // the embankments: their height and the width of the grassy slope
const H = createHarness({
  ground: '#b8b098', stock: '#f4efe4',
  bounds: { x0: -70, x1: 70, z0: -90, z1: 90 },
  view: { yaw: 197, pitch: 30, dist: 60, target: [0, 2, 0] },
  lens: { ao: 1.4, aoRadius: 1.8, aoTint: '#2a2a30', exposure: 0.9, contrast: 1.08, shadowLift: 0.03, ...KLENS },
  light: { ...KLIGHT, keyDir: [-0.85, 0.8, -0.25] }, roam: true, autoOpen: false, crossTurn: 40,
});
const K = createKansaiKit(H, { x: tX, dir: tDir });
const { D, JC, feltBase, popup, standing, plan, card } = K;
let rnd = P2.rng(4101);

H.printGround(({ g, ppu, X, Z, rnd: gr, washes, torn }) => {
  washes(['#c8bea4', '#b8b098', '#c4baa0']);
  const rect = (x0, z0, x1, z1, col, fr = 'rgba(0,0,0,0)') => torn([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], col, fr);
  rect(-RW - 7, -90, -RW, 90, '#8a9a5a');                                            // the east bank's grass
  rect(RW, -90, RW + 5, 90, '#d8ccb0', 'rgba(250,246,236,0.5)');                     // the west bank's walk
  rect(RW + 5, -90, RW + 6, 90, '#9a9488');                                          // the embankment edge
  rect(-RW - 0.6, -90, RW + 0.6, 90, '#d8d0b8');                                     // the stony margins
  rect(-RW, -90, RW, 90, '#6a9ab0');
  for (let k = 0; k < 9; k++) rect(-RW + 1 + k * 1.4, -90, -RW + 1.6 + k * 1.4, 90, P2.rgba('#8ab8c4', 0.35));
  for (let k = 0; k < 700; k++) { const x = -RW + gr() * RW * 2, z = -90 + gr() * 180, l = (0.5 + gr() * 1.4) * ppu; g.strokeStyle = P2.rgba('#eef6f6', 0.45); g.lineWidth = 0.1 * ppu; g.beginPath(); g.moveTo(X(x), Z(z) - l / 2); g.lineTo(X(x), Z(z) + l / 2); g.stroke(); }
  // a weir: a white line of falling water across the river
  rect(-RW, -30, RW, -29.2, '#f2f6f4'); rect(-RW, -29.2, RW, -28.4, P2.rgba('#ffffff', 0.5));
  rect(-RW - 7, -90, -RW - 6.4, 90, '#c8c0a8');                                      // the east path
});

// ---- the stepping stones (tobi-ishi) across the river, one or two shaped like turtles ------------------------------------
{ const stoneP = (P) => { feltBase(P, '#a8a294', 0.1); P.marks('dab', { color: '#7a7468', alpha: 0.4, size: 0.05, density: 0.6 }); P.innerShade('#2a2620', { alpha: 0.3, blurPx: 4 }); };
  const G = new H.THREE.Group();
  for (let i = 0; i < 9; i++) { const x = -RW + 0.9 + i * (2 * RW - 1.8) / 8, z = -6 + (i % 2) * 0.6; G.add(standing(i % 3 === 1 ? P2.shape.ngon(6, 0.62) : plan(1.1, 1.1), 0.35, { wall: stoneP, roof: stoneP }, 4200 + i, { x, z })); }
  popup(null, null, { node: G, height: 0.4, x: 0, z: 0, yaw: 0, level: true });
}

// ---- Pontochō: kawayuka terraces on stilts over the west bank, the townhouses behind them ---------------------------------
{ const woodP = (P) => { const { box } = P; feltBase(P, JC.wood, 0.1); P.layer((g) => { g.fillStyle = JC.woodDeep; for (let y = box.y0; y < box.y1; y += box.h / 8) g.fillRect(box.x0 - 1, y, box.w + 2, box.h * 0.02); }, JC.woodDeep, { lip: 0.4 }); P.innerShade('#1e140c', { alpha: 0.28, blurPx: 4 }); };
  const deckP = (P) => { const { box } = P; feltBase(P, '#b8a07a', 0.08); P.layer((g) => { g.fillStyle = '#d84a3a'; for (let y = box.y0 + box.h * 0.2; y < box.y1 - box.h * 0.2; y += box.h * 0.3) g.fillRect(box.x0 + box.w * 0.15, y, box.w * 0.7, box.h * 0.12); }, '#d84a3a', { lip: 0.4 }); };
  const lantern = (P) => { const { box } = P; feltBase(P, '#f0e8d8', 0.06); P.layer((g) => { g.fillStyle = '#d8402e'; g.fillRect(box.x0 - 1, box.y0 + box.h * 0.35, box.w + 2, box.h * 0.3); }, '#d8402e', { lip: 0.4 }); };
  for (let i = 0; i < 11; i++) {
    const z = -70 + i * 13, G = new H.THREE.Group(), w = 5, d = 9 + (i % 3);
    if (Math.abs(z - BRIDGE_Z) < 9) continue;
    G.add(standing(plan(w, d), 0.3, { wall: woodP, roof: deckP }, 4300 + i, { y: 2.2 }));
    for (const sx of [-1, 1]) for (const sz of [-1, 0, 1]) G.add(standing(plan(0.25, 0.25), 2.2, { wall: woodP, roof: woodP }, 4310, { x: sx * (w / 2 - 0.2), z: sz * (d / 2 - 0.2) }));
    for (let k = 0; k <= 6; k++) G.add(standing(plan(0.1, 0.1), 0.7, { wall: woodP, roof: woodP }, 4320, { x: -w / 2 + 0.05, y: 2.5, z: -d / 2 + k * d / 6 }));
    G.add(standing(plan(0.12, d), 0.1, { wall: woodP, roof: woodP }, 4321, { x: -w / 2 + 0.05, y: 3.2 }));
    for (let k = 0; k < 3; k++) G.add(standing(P2.shape.ngon(10, 0.22), 0.45, { wall: lantern, roof: lantern }, 4330 + k, { x: -w / 2 + 0.3, y: 3.6, z: -d / 2 + (k + 0.5) * d / 3 }));
    popup(null, null, { node: G, height: 4, x: RW + 8.5, z, yaw: 0, level: true, solid: 3, res: 0.7 });
    // diners on the terrace
    for (let k = 0; k < 3; k++) { rnd = P2.rng(4340 + i * 5 + k); K.person(4340 + i * 5 + k, { x: RW + 7.5 + rnd() * 2.5, z: z - d / 3 + k * d / 3, sit: true, y: 2.5, yaw: -Math.PI / 2 + 0.3, scale: 0.9 }); }
    rnd = P2.rng(4400 + i);
    popup(null, null, { node: K.house(4400 + i, { w: d, d: 5, wallH: 3.6 + rnd() * 1.4, roofH: 1.4 }), height: 6, x: RW + 14, z, yaw: Math.PI / 2, solid: 3, res: 0.7 });
  }
}

// ---- the couples along the west bank, spaced evenly as they always are --------------------------------------------------
for (let i = 0; i < 16; i++) {
  const z = -80 + i * 9.5;
  if (Math.abs(z - BRIDGE_Z) < 4 || Math.abs(z + 6) < 2) continue;
  for (const dx of [0, 0.62]) K.person(4500 + i * 3 + (dx ? 1 : 0), { x: RW + SL + 0.5, z: z + dx, sit: true, yaw: -Math.PI / 2, scale: 1.3 });
}
// strollers on the east path
for (let i = 0; i < 8; i++) { rnd = P2.rng(4600 + i); K.person(4600 + i, { x: -RW - 6.7, z: -70 + i * 18 + rnd() * 6, yaw: Math.PI / 2 + (rnd() < 0.5 ? 0.4 : -0.4), scale: 1.05 }); }

// ---- the bridge: a low concrete span with a stone-coloured railing ------------------------------------------------------
{ const conc = (P) => { feltBase(P, '#c8c2b4', 0.06); P.innerShade('#2a2a2a', { alpha: 0.24, blurPx: 6 }); };
  const rail = (P) => { const { box } = P; feltBase(P, '#d8d2c4', 0.06); P.layer((g) => { g.fillStyle = '#8a8478'; for (let x = box.x0; x < box.x1; x += 1.1) g.fillRect(x, box.y0 + box.h * 0.2, 0.5, box.h * 0.55); }, '#8a8478', { lip: 0.4 }); };
  const G = new H.THREE.Group();
  G.add(standing(plan(40, 6), 0.8, { wall: conc, roof: (P) => feltBase(P, '#7a7a78', 0.06) }, 4700, { y: 2.6 }));
  for (const x of [-RW + 1, -2.4, 2.4, RW - 1]) G.add(standing(plan(1.2, 4.6), 2.6, { wall: conc, roof: conc }, 4701, { x }));
  for (const s of [-1, 1]) G.add(standing(plan(40, 0.3), 1.0, { wall: rail, roof: rail }, 4702, { y: 3.4, z: s * 2.85 }));
  popup(null, null, { node: G, height: 4.4, x: 0, z: BRIDGE_Z, yaw: 0, level: true, solid: 6 });
  for (let k = 0; k < 6; k++) { rnd = P2.rng(4710 + k); K.person(4710 + k, { x: -14 + k * 5.6 + rnd() * 2, z: BRIDGE_Z + (k % 2 ? 1.4 : -1.4), yaw: Math.PI, y: 3.4, scale: 1.0 }); }
}
K.jpSign('鴨川', 'かもがわ', 'Kamo River', -RW - 3.5, -18, { yaw: Math.PI + 0.35, scale: 1.1, stripe: '#2e5a8a' });

// ---- the east bank: willows and cherries, a row of houses, Higashiyama beyond ---------------------------------------------
const willowPts = (h) => P2.fromDrawing((g) => { D.rect(g, -0.12, 0, 0.24, h * 0.5); for (let k = 0; k < 9; k++) { const a = -0.9 + k * 0.225; D.poly(g, [[Math.sin(a) * 0.4, h * 0.9], [Math.sin(a) * h * 0.38 - 0.18, h * 0.25], [Math.sin(a) * h * 0.38 + 0.18, h * 0.25], [Math.sin(a) * 0.4 + 0.3, h * 0.92]]); } D.ell(g, 0, h * 0.85, h * 0.28, h * 0.15); }, { w: h * 0.9, h: h, name: 'willow' });
const willowP = (P) => { const { box } = P; feltBase(P, '#8aa858', 0.12); P.layer((g) => { g.fillStyle = '#4e3a2a'; g.fillRect(-0.12, box.y0 - 1, 0.24, box.h * 0.5); }, '#4e3a2a', { lip: 0.5 }); P.layer((g) => { g.fillStyle = '#a8c070'; for (let x = box.x0; x < box.x1; x += 0.3) g.fillRect(x, box.y0 + box.h * 0.25, 0.08, box.h * 0.6); }, '#a8c070', { lip: 0.5 }); P.innerShade('#2a3a1a', { alpha: 0.28, blurPx: 6 }); };
for (let i = 0; i < 18; i++) { rnd = P2.rng(4800 + i); const z = -84 + i * 10 + rnd() * 3;
  if (Math.abs(z - BRIDGE_Z) < 5) continue;
  if (z > -16 && z < 5) continue;
  if (i % 3 === 1) K.STANDING.push(popup(willowPts(6 + rnd() * 1.5), willowP, { x: -RW - 3, z, yaw: Math.PI, solid: 1.2, res: 0.7 }));
  else { const [pts, paint] = K.sakura(Math.floor(rnd() * 5)); K.STANDING.push(popup(pts, paint, { x: -RW - 3.5, z, yaw: Math.PI, scale: 1.25, solid: 1.2, res: 0.7 })); } }
// a second row of cherries along the east path, and a few on the west bank by the bridge
for (let i = 0; i < 17; i++) { rnd = P2.rng(4860 + i); const z = -80 + i * 10 + rnd() * 3;
  if (Math.abs(z - BRIDGE_Z) < 5) continue;
  if (z > -25 && z < 6) continue;                                                     // keep the second shot's foreground clear
  const [pts, paint] = K.sakura(Math.floor(rnd() * 5)); K.STANDING.push(popup(pts, paint, { x: -RW - 8.2, z, yaw: Math.PI, scale: 1.1 + rnd() * 0.3, solid: 1.2, res: 0.7 })); }
for (const dz of [-7, 7]) { const [pts, paint] = K.sakura(dz > 0 ? 1 : 3); K.STANDING.push(popup(pts, paint, { x: RW + 4.2, z: BRIDGE_Z + dz, yaw: Math.PI, scale: 1.2, solid: 1.2, res: 0.7 })); }
for (let i = 0; i < 14; i++) { rnd = P2.rng(4900 + i); const z = -84 + i * 12.5;
  if (Math.abs(z - BRIDGE_Z) < 6) continue;
  if (rnd() < 0.5) popup(null, null, { node: K.house(4900 + i, { w: 7, d: 5, wallH: 3, roofH: 1.3 }), height: 5, x: -RW - 13, z, yaw: -Math.PI / 2, solid: 3, res: 0.6 });
  else { const h = 4 + rnd() * 4; popup(null, null, { node: K.block(4900 + i, { w: 6, d: 6, h, col: ['#e2dcd0', '#d2ccc0', '#ece6da'][i % 3] }), height: h, x: -RW - 13, z, yaw: 0, level: true, res: 0.6 }); } }
const hill = (col) => (P) => { feltBase(P, col, 0.1); P.marks('dab', { color: P2.shade(col, -0.22), alpha: 0.35, size: 0.06, density: 0.6 }); P.innerShade(P2.shade(col, -0.6), { alpha: 0.26, blurPx: 10 }); };
const ridge = (w, h, r) => P2.roughen((() => { const p = [[w / 2, 0]]; for (let i = 1; i < 30; i++) { const t = i / 30, px = w / 2 - t * w; p.push([px, h * Math.pow(Math.sin(Math.PI * t), 0.7) * (0.8 + 0.25 * Math.sin(t * 13))]); } p.push([-w / 2, 0]); return p; })(), r);
for (const [x, z, w, h, col] of [[-30, 88, 100, 22, '#6f8a4a'], [40, 86, 90, 16, '#7a9452'], [0, 80, 70, 10, '#86a05a']]) { rnd = P2.rng(4950 + x); K.STANDING.push(popup(ridge(w, h, rnd), hill(col), { x, z, yaw: Math.PI, solid: w * 0.4 })); }

// ---- the embankments: everything on the banks stands BH up; a grassy slope with a stone toe runs down to the water ----------
for (const h of H.hinges) if (Math.abs(h.x) > RW + 0.5) h.group.position.y += BH;
{ const V3 = (x, y, z) => new H.THREE.Vector3(x, y, z);
  const spanCard = (G, pts, paint, seed, pos, u, v) => { const m = card(pts, paint, seed, {}); u = u.clone().normalize(); v = v.clone().normalize(); m.quaternion.setFromRotationMatrix(new H.THREE.Matrix4().makeBasis(u, v, new H.THREE.Vector3().crossVectors(u, v))); m.position.copy(pos); G.add(m); };
  const slopeP = (P) => { const { box } = P; feltBase(P, '#8aa058', 0.12); P.marks('dab', { color: '#6a8a3e', alpha: 0.45, size: 0.06, density: 0.7 }); P.layer((g) => { g.fillStyle = '#a8a294'; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.22 + 1); g.fillStyle = '#8a8478'; for (let x = box.x0; x < box.x1; x += 0.7) g.fillRect(x, box.y0, 0.05, box.h * 0.22); }, '#a8a294', { lip: 0.4 }); P.innerShade('#2a3a1a', { alpha: 0.22, blurPx: 5 }); };
  const walkP = (P) => { const { box } = P; feltBase(P, '#d8ccb0', 0.08); P.marks('dab', { color: '#b8ac90', alpha: 0.3, size: 0.05, density: 0.5 }); };
  const grassTop = (P) => { feltBase(P, '#8a9a5a', 0.1); P.marks('dab', { color: '#6a7a3e', alpha: 0.35, size: 0.06, density: 0.5 }); };
  const wallP = (P) => { feltBase(P, '#a8a294', 0.08); P.innerShade('#2a2620', { alpha: 0.25, blurPx: 4 }); };
  const G = new H.THREE.Group(), SEG = 30, TW = 50;
  for (const sd of [1, -1]) for (let z0 = -90; z0 < 90; z0 += SEG) {
    const s = Math.hypot(SL, BH), pts = [[0, 0], [SEG, 0], [SEG, s], [0, s]];
    if (sd > 0) spanCard(G, pts, slopeP, 4990 + z0, V3(RW, 0, z0), V3(0, 0, 1), V3(SL, BH, 0));
    else spanCard(G, pts, slopeP, 4991 + z0, V3(-RW, 0, z0 + SEG), V3(0, 0, -1), V3(-SL, BH, 0));
    G.add(standing(plan(TW, SEG), BH, { wall: wallP, roof: sd > 0 ? walkP : grassTop }, 4992 + z0, { x: sd * (RW + SL + TW / 2), z: z0 + SEG / 2 }));
  }
  popup(null, null, { node: G, height: BH, x: 0, z: 0, yaw: 0, level: true, solid: 0, res: 0.5 });
}

const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 42, wind: [0.4, 0.2], box: { w: 40, d: 34, h: 12 } });
life.flock({ size: 5, every: 5, height: 10, colors: ['#f6f4ee', '#e8e6e0'] });
life.fallers({ count: 40, colors: [JC.sakura, JC.sakuraB, '#ffffff'], cut: 'leaf', size: [0.12, 0.2] });

const trainS = () => 0;
const CUTS = [3.2];
const shot = (t) => {
  if (t < CUTS[0]) { const u = ease(0, CUTS[0], t), z = -46 + 18 * u; return { tgt: [-2.5, 2.5, z + 12], azim: Math.PI + 0.12, pitchDeg: 19 - 3 * u, dist: 38, deep: true }; }
  const u = ease(CUTS[0], LEN, t); return { tgt: [RW + 3, 2.4, 2 + 12 * u], azim: Math.PI + 1.05 - 0.1 * u, pitchDeg: 20, dist: 32, deep: true };
};
runFilm(H, K, { LEN, CUTS, shot, trainS, ENG: null, ENGINE_Z: 0, steam: null, life, reveal: { z0: -70, z1: 80, start: 0.0, dur: 1.4 } });
