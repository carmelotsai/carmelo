// Segment 2 of the Kansai film: 京都駅 Kyoto Station. The airport express runs north into Kyoto past the long grey
// grid of the station building, and ahead, across the street, the white candle of Kyoto Tower stands over the low city,
// the Higashiyama hills behind. Coming from Osaka the train runs DOWN the frame toward us, then right along the station.
//
// PAPER SPEC
// BRIEF    tracks up the middle, platforms, the station's glass-and-steel wall on the right, the tower ahead.
// PALETTE  ballast #a8a090, station #c8ccd0 #9aa2a8, tower white #f4f2ec, tower ring #c8442a, city #d8d2c6, hills #7a8a6a.
// LIGHT    bright midday.
// FORMAT   1080x1920, 6 s.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from '../harness.js';
import { createKansaiKit, KLIGHT, KLENS } from '../kansai-kit.js';
import { runFilm, ease } from './film.js';

const tX = () => 0, tDir = () => 0;
const ENGINE_Z = 28, LEN = 6.0, TOWER = [-31, 22], STX = -14;
const H = createHarness({
  ground: '#b8b2a4', stock: '#f4efe4',
  bounds: { x0: -70, x1: 70, z0: -90, z1: 90 },
  view: { yaw: 197, pitch: 40, dist: 60, target: [0, 2, 0] },
  lens: { ao: 1.4, aoRadius: 1.8, aoTint: '#2a2a30', exposure: 0.9, contrast: 1.08, shadowLift: 0.03, ...KLENS },
  light: KLIGHT, roam: true, autoOpen: false, crossTurn: 40,
});
const K = createKansaiKit(H, { x: tX, dir: tDir });
const { D, feltBase, popup, standing, plan, card } = K;
let rnd = P2.rng(2101);

H.printGround((ctx) => {
  const { g, ppu, X, Z, rnd: gr, washes, torn } = ctx;
  washes(['#b8b2a4', '#c2bcae', '#aea89a']);
  const rect = (x0, z0, x1, z1, col, fr = 'rgba(0,0,0,0)') => torn([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], col, fr);
  rect(-8, -90, 5, 90, '#a8a090');                                                   // the track bed
  for (const x of [-4.4, 0, 0]) for (let z = -90; z < 90; z += 0.9) rect(x - 1.0, z, x + 1.0, z + 0.35, '#6a6254');   // sleepers
  for (const x of [-4.4, 0]) for (const s of [-1, 1]) rect(x + s * 0.62 - 0.07, -90, x + s * 0.62 + 0.07, 90, '#5a5650');   // rails
  rect(-20, -90, -8, 90, '#c8c2b6');                                                 // the station's forecourt and bus terminal
  rect(-25, -90, -20, 90, '#8e897e');                                                // 烏丸通 / 塩小路通 past the station
  for (let z = -88; z < 90; z += 3) rect(-22.6, z, -22.4, z + 1.5, '#f2efe6');
  for (let x = -70; x < -26; x += 14) for (let z = -90; z < 90; z += 12) rect(x + 1.5, z + 1.5, x + 12.5, z + 10.5, P2.rgba(['#c8c0b0', '#d2cab8'][Math.floor(gr() * 2)], 0.9));
  for (let x = 8; x < 70; x += 14) for (let z = -90; z < 90; z += 12) rect(x + 1.5, z + 1.5, x + 12.5, z + 10.5, P2.rgba('#c8c0b0', 0.9));
});

// ---- platforms, the station building, the overhead line ------------------------------------------------------------------
const concrete = (P) => { feltBase(P, '#d2ccc0', 0.06); P.innerShade('#2a2620', { alpha: 0.24, blurPx: 6 }); };
const platTop = (P) => { const { box } = P; feltBase(P, '#d8d2c6', 0.05); P.layer((g) => { g.fillStyle = '#e8c84a'; for (const f of [0.12, 0.88]) g.fillRect(box.x0 + box.w * f - box.w * 0.03, box.y0 - 1, box.w * 0.06, box.h + 2); }, '#e8c84a', { lip: 0.5 }); P.innerShade('#2a2620', { alpha: 0.2, blurPx: 6 }); };
{ const G = new H.THREE.Group();
  for (const x of [2.6, -2.2, -6.8]) G.add(standing(plan(2.2, 46), 0.9, { wall: concrete, roof: platTop }, 2200 + x * 10, { x, z: 23 }));
  for (const x of [-2.2]) for (let z = -18; z < 22; z += 6) G.add(standing(plan(0.25, 0.25), 3.6, { wall: concrete, roof: concrete }, 2210, { x, y: 0.9, z }));
  G.add(standing(plan(3.2, 44), 0.25, { wall: concrete, roof: (P) => feltBase(P, '#8a9096', 0.06) }, 2220, { x: -2.2, y: 4.4, z: 22 }));   // the platform canopy
  popup(null, null, { node: G, height: 5, x: 0, z: 0, yaw: 0, level: true, solid: 0 }); K.STANDING.push(H.hinges[H.hinges.length - 1]);
}
// the station building: a long cliff of grey steel and glass in a fine grid, stepped at the top
{ const grid = (P) => { const { box } = P; feltBase(P, '#b8c0c6', 0.06); P.layer((g) => { g.fillStyle = '#6a7680'; for (let x = box.x0; x < box.x1; x += 0.9) for (let y = box.y0 + 0.4; y < box.y1 - 0.3; y += 0.9) g.fillRect(x + 0.08, y, 0.72, 0.7); }, '#6a7680', { lip: 0.5 }); P.layer((g) => { g.fillStyle = '#e8ecee'; for (let y = box.y0; y < box.y1; y += 3.6) g.fillRect(box.x0, y, box.w, 0.18); }, '#e8ecee', { lip: 0.5 }); P.innerShade('#1e262c', { alpha: 0.24, blurPx: 7 }); };
  const roofS = (P) => { feltBase(P, '#9aa2a8', 0.06); P.innerShade('#1e262c', { alpha: 0.2, blurPx: 6 }); };
  const G = new H.THREE.Group();
  G.add(standing(plan(9, 56), 5, { wall: grid, roof: roofS }, 2300, { z: 28 }));
  G.add(standing(plan(7, 26), 2.5, { wall: grid, roof: roofS }, 2301, { y: 5, z: 26 }));
  popup(null, null, { node: G, height: 8, x: STX, z: -8, yaw: 0, level: true, solid: 6 });
}
K.catenary({ z0: -84, z1: 40, every: 9, side: -1, off: 2.4 });
K.jpSign('京都', 'きょうと', 'Kyōto', -6.8, 6, { yaw: Math.PI - 0.3, scale: 1.0, stripe: '#1f3a6e' }).group.position.y += 0.9;

// ---- Kyoto Tower: a white candle on its nine-storey base, the red-and-white lantern of the deck, the spire -----------------
{ const white = (P) => { feltBase(P, '#f4f2ec', 0.05); P.innerShade('#3a3a42', { alpha: 0.22, blurPx: 7 }); };
  const baseP = (P) => { const { box } = P; feltBase(P, '#ece8de', 0.05); P.layer((g) => { g.fillStyle = '#5a6670'; for (let y = box.y0 + 0.4; y < box.y1 - 0.3; y += 0.8) g.fillRect(box.x0 + 0.2, y, box.w - 0.4, 0.4); }, '#5a6670', { lip: 0.5 }); P.innerShade('#2a2a30', { alpha: 0.24, blurPx: 7 }); };
  const deck = (P) => { const { box } = P; feltBase(P, '#f4f2ec', 0.05); P.layer((g) => { g.fillStyle = '#c8442a'; g.fillRect(box.x0 - 1, box.y0 + box.h * 0.1, box.w + 2, box.h * 0.22); g.fillRect(box.x0 - 1, box.y0 + box.h * 0.7, box.w + 2, box.h * 0.12); }, '#c8442a', { lip: 0.6 }); P.layer((g) => { g.fillStyle = '#3a4a58'; g.fillRect(box.x0 - 1, box.y0 + box.h * 0.38, box.w + 2, box.h * 0.26); }, '#3a4a58', { lip: 0.6 }); P.innerShade('#2a2a30', { alpha: 0.22, blurPx: 6 }); };
  const G = new H.THREE.Group();
  G.add(standing(plan(12, 8), 7.2, { wall: baseP, roof: white }, 2400));
  const R = (y) => 1.5 - 0.6 * (y / 14);
  for (let i = 0; i < 7; i++) G.add(standing(P2.shape.ngon(16, R(i * 2)), 2.02, { wall: white, roof: white }, 2410 + i, { y: 7.2 + i * 2 }));   // the shaft, tapering
  G.add(standing(P2.shape.ngon(16, 1.9), 2.2, { wall: deck, roof: white }, 2420, { y: 21.2 }));   // the observation deck
  G.add(standing(P2.shape.ngon(16, 1.2), 0.8, { wall: white, roof: white }, 2421, { y: 23.4, roof: 'pyramid', roofH: 0.8 }));
  G.add(standing(P2.shape.ngon(8, 0.18), 3.2, { wall: (P) => { feltBase(P, '#f4f2ec', 0.05); P.layer((g) => { g.fillStyle = '#c8442a'; for (let y = P.box.y0; y < P.box.y1; y += P.box.h / 4) g.fillRect(P.box.x0 - 1, y, P.box.w + 2, P.box.h / 8); }, '#c8442a', { lip: 0.5 }); }, roof: white }, 2422, { y: 24.2 }));   // the red-and-white spire
  popup(null, null, { node: G, height: 28, x: TOWER[0], z: TOWER[1], yaw: 0, level: true, solid: 6 });
}

// ---- the city: low blocks and tiled roofs, the hills beyond ------------------------------------------------------------------
let bk = 0;
for (let x = -66; x < 66; x += 7) for (let z = -84; z < 86; z += 7) {
  rnd = P2.rng(2500 + bk++);
  if (x > -27 && x < 9) continue;                                                     // the tracks, the station and the street beside it
  if (Math.hypot(x - TOWER[0], z - TOWER[1]) < 10) continue;
  if (rnd() < 0.25) continue;
  if (rnd() < 0.5) popup(null, null, { node: K.house(2600 + bk, { w: 4.4, d: 3.6, wallH: 2.4, roofH: 1.1 }), height: 4, x: x + rnd() * 1.5, z: z + rnd() * 1.5, yaw: (rnd() < 0.5 ? 0 : Math.PI / 2), solid: 2, res: 0.6 });
  else { const h = 3 + rnd() * (Math.abs(x) > 30 ? 9 : 5); popup(null, null, { node: K.block(2700 + bk, { w: 4, d: 4, h, col: ['#e2dcd0', '#d2ccc0', '#c8c2b6', '#ece6da'][bk % 4] }), height: h, x, z, yaw: 0, level: true, res: 0.6 }); }
}
const hill = (col) => (P) => { const { box } = P; feltBase(P, col, 0.1); P.marks('dab', { color: P2.shade(col, -0.22), alpha: 0.35, size: 0.06, density: 0.6 }); P.innerShade(P2.shade(col, -0.6), { alpha: 0.26, blurPx: 10 }); };
const ridge = (w, h, r) => P2.roughen((() => { const p = [[w / 2, 0]]; for (let i = 1; i < 30; i++) { const t = i / 30, px = w / 2 - t * w; p.push([px, h * Math.pow(Math.sin(Math.PI * t), 0.7) * (0.8 + 0.25 * Math.sin(t * 13))]); } p.push([-w / 2, 0]); return p; })(), r);
for (const [x, z, w, h, col] of [[-30, 88, 90, 14, '#9aac8a'], [40, 86, 90, 18, '#8a9c7a'], [0, 84, 70, 9, '#a8b896']]) { rnd = P2.rng(2800 + x); K.STANDING.push(popup(ridge(w, h, rnd), hill(col), { x, z, yaw: Math.PI, solid: w * 0.4 })); }

// ---- the train ------------------------------------------------------------------------------------------------------------
const ENG = K.emu(ENGINE_Z, { livery: 'express', cars: 5 });
const trainF = K.motion({ speed: 6.5, accel: 50, start: 0 }), trainS = (t) => -trainF(t);
// the train comes from Osaka, so it runs the other way (down the line, to the right in the station shot): mirror the cars about the nose
for (const p of K.TRAIN) p.z = 2 * ENGINE_Z - p.z;
const onFrame = () => { for (const p of K.TRAIN) p.h.group.rotation.y = Math.PI; };
const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 4, seed: 22, wind: [0.3, 0.2], box: { w: 40, d: 34, h: 14 } });
life.flock({ size: 5, every: 6, height: 15, colors: ['#3a3040', '#4a3a44'] });
const CUTS = [3.0];
const shot = (t) => {
  const z = ENGINE_Z + trainS(t);
  if (t < CUTS[0]) { const u = ease(0, CUTS[0], t); return { tgt: [-9, 9, 14 - 6 * u], azim: Math.PI - 0.45 + 0.08 * u, pitchDeg: 24 - 3 * u, dist: 80 - 6 * u, deep: true }; }
  const u = ease(CUTS[0], LEN, t); return { tgt: [-12, 9 + 1.5 * u, 11.5 - 4 * u], azim: Math.PI / 2 + 0.55 - 0.1 * u, pitchDeg: 22 - 2 * u, dist: 74 - 6 * u, deep: true };
};
runFilm(H, K, { LEN, CUTS, shot, trainS, ENG, ENGINE_Z, steam: null, life, onFrame, reveal: { z0: -40, z1: 80, start: 0.05, dur: 1.8 } });
