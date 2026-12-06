// Segment 6 of the Kansai film: 奈良公園 Nara Park. The deer wander the lawns under the great roof of Tōdai-ji's
// Daibutsuden and the five-storey pagoda; then, close up, a hand holds out a shika senbei and a deer bows for it.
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
const LEN = 6.0, HALL_Z = 46;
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
  rect(-4, -90, 4, HALL_Z - 8, '#d8ccb0', 'rgba(250,246,236,0.5)');                   // the gravel approach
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
K.jpSign('奈良公園', 'ならこうえん', 'Nara Park', -6.5, -14, { yaw: Math.PI + 0.3, scale: 1.1, stripe: '#5a7a40' });

// ---- trees round the lawns: big round greens, a few maples turning, pines --------------------------------------------------
let tk = 0;
for (let x = -66; x <= 66; x += 6) for (let z = -86; z <= 80; z += 6) {
  rnd = P2.rng(6400 + tk++);
  const jx = x + (rnd() - 0.5) * 4, jz = z + (rnd() - 0.5) * 4;
  if (Math.abs(jx) < 22 && jz > HALL_Z - 14 && jz < HALL_Z + 16) continue;
  if (Math.abs(jx) < 16 && jz < HALL_Z - 10) continue;                                   // the open lawn and the approach
  if (Math.hypot(jx - 24, jz - 26) < 6) continue;
  if (rnd() < 0.45) continue;
  const [pts, paint] = (rnd() < 0.8 ? K.greenTree : K.maple)(Math.floor(rnd() * 6));
  K.STANDING.push(popup(pts, paint, { x: jx, z: jz, yaw: Math.PI + (rnd() - 0.5) * 0.4, scale: 0.9 + rnd() * 0.5, solid: 1.5, res: 0.6 }));
}

// ---- the deer: a herd across the lawn, a few visitors holding out crackers ---------------------------------------------------
const deerP = (seed) => (P) => { K.paintDeer(P); };
for (let i = 0; i < 34; i++) {
  rnd = P2.rng(6500 + i);
  const x = (rnd() - 0.5) * 30, z = -30 + rnd() * 62;
  if (Math.abs(x - 1) < 3 && z < 8 && z > 2) continue;                                   // leave room for the close-up
  popup(K.deerPts(rnd() < 0.3), K.paintDeer, { x, z, yaw: Math.PI + (rnd() < 0.5 ? 0 : Math.PI) + (rnd() - 0.5) * 0.9, scale: 0.85 + rnd() * 0.2, solid: 0.6, res: 0.7 });
}
for (let i = 0; i < 9; i++) { rnd = P2.rng(6600 + i); K.person(6600 + i, { x: (rnd() - 0.5) * 24, z: -20 + rnd() * 46, yaw: Math.PI + (rnd() - 0.5) * 1.0 }); }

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
  if (t < CUTS[0]) { const u = ease(0, CUTS[0], t); return { tgt: [2, 5 + 2 * u, 18 + 6 * u], azim: Math.PI + 0.3 - 0.1 * u, pitchDeg: 20 - 4 * u, dist: 70 - 12 * u, deep: true }; }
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
