// Segment 3 of the Kansai film: 清水寺 Kiyomizu-dera in autumn. The great wooden stage juts out from the hillside on its
// lattice of tall pillars over a valley of red and orange maples; the main hall's broad cypress-bark roof behind it, the
// vermilion three-storey pagoda and the Niōmon gate up the slope. The camera rises out of the maples to the stage.
//
// PAPER SPEC
// BRIEF    the valley of maples at the bottom, the pillars and the stage across the middle, the roof and the pagoda above.
// PALETTE  maple #c8442a #e0782e #a83222, wood #7a5236 #4e3220, roof #6a5246, vermilion #d4442a, hill #6f8a4a.
// LIGHT    clear autumn morning.
// FORMAT   1080x1920, 6 s.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from '../harness.js';
import { createKansaiKit, KLIGHT, KLENS } from '../kansai-kit.js';
import { runFilm, ease } from './film.js';

const tX = () => 0, tDir = () => 0;
const LEN = 6.0, HILL = 5.2, STAGE_Z = -7;
const H = createHarness({
  ground: '#7a8a50', stock: '#f4efe4',
  bounds: { x0: -70, x1: 70, z0: -90, z1: 90 },
  view: { yaw: 197, pitch: 30, dist: 60, target: [0, 4, 0] },
  lens: { ao: 1.4, aoRadius: 1.8, aoTint: '#2a2a30', exposure: 0.9, contrast: 1.08, shadowLift: 0.03, ...KLENS },
  light: KLIGHT, roam: true, autoOpen: false, crossTurn: 40,
});
const K = createKansaiKit(H, { x: tX, dir: tDir });
const { D, JC, feltBase, popup, standing, plan, card } = K;
let rnd = P2.rng(3101);

H.printGround(({ g, ppu, X, Z, rnd: gr, washes, torn }) => {
  washes(['#7a8a50', '#6f8048', '#86945a', '#7a8a50']);
  const rect = (x0, z0, x1, z1, col, fr = 'rgba(0,0,0,0)') => torn([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], col, fr);
  // fallen leaves all over the valley floor
  for (let k = 0; k < 1400; k++) { const x = -70 + gr() * 140, z = -90 + gr() * 180; g.fillStyle = P2.rgba([JC.maple, JC.mapleB, JC.mapleC, '#d8a040'][k % 4], 0.55); g.beginPath(); g.arc(X(x), Z(z), (0.15 + gr() * 0.25) * ppu, 0, 7); g.fill(); }
  // the stream down the valley and the path beside it
  const pts = []; for (let z = -90; z <= -8; z += 4) pts.push([-14 + 5 * Math.sin(z * 0.06), z]);
  g.strokeStyle = '#6a9aa8'; g.lineWidth = 2.2 * ppu; g.lineCap = 'round'; g.beginPath(); pts.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)))); g.stroke();
  g.strokeStyle = '#d8ccb0'; g.lineWidth = 1.4 * ppu; g.beginPath(); pts.forEach(([x, z], i) => (i ? g.lineTo(X(x + 4), Z(z)) : g.moveTo(X(x + 4), Z(z)))); g.stroke();
});

// ---- the hillside the temple stands on: a raised shelf of earth and moss -------------------------------------------------
const earth = (P) => { const { box } = P; feltBase(P, '#8a7a5a', 0.1); P.marks('dab', { color: '#6a5a3e', alpha: 0.4, size: 0.08, density: 0.7 }); P.layer((g) => { g.fillStyle = JC.moss; const q = P2.rng(3); for (let k = 0; k < 40; k++) { g.beginPath(); g.arc(box.x0 + q() * box.w, box.y1 - q() * box.h * 0.4, 0.3 + q() * 0.5, 0, 7); g.fill(); } }, JC.moss, { lip: 0.6 }); P.innerShade('#2a2418', { alpha: 0.3, blurPx: 10 }); };
const gravel = (P) => { feltBase(P, '#c8bea8', 0.06); P.marks('dab', { color: '#a89e88', alpha: 0.3, size: 0.05, density: 0.6 }); };
popup(null, null, { node: (() => { const G = new H.THREE.Group(); G.add(standing(plan(90, 50), HILL, { wall: earth, roof: gravel }, 3200, { z: 25 })); return G; })(), height: HILL, x: 0, z: 0, yaw: 0, level: true, solid: 30 });

// ---- the stage (butai) on its lattice of pillars, the main hall behind it -------------------------------------------------
{ const woodP = (P) => { const { box } = P; feltBase(P, JC.wood, 0.1); P.layer((g) => { g.fillStyle = JC.woodDeep; for (let y = box.y0; y < box.y1; y += box.h / 12) g.fillRect(box.x0 - 1, y, box.w + 2, box.h * 0.012); }, JC.woodDeep, { lip: 0.4 }); P.innerShade('#1e140c', { alpha: 0.3, blurPx: 5 }); };
  const deckP = (P) => { const { box } = P; feltBase(P, '#a88a62', 0.08); P.layer((g) => { g.fillStyle = '#7a5e40'; for (let x = box.x0; x < box.x1; x += box.w / 40) g.fillRect(x, box.y0 - 1, box.w * 0.004, box.h + 2); }, '#7a5e40', { lip: 0.4 }); };
  const hallP = (P) => { const { box } = P; feltBase(P, JC.wood, 0.08);
    P.layer((g) => { g.fillStyle = '#f0e6cc'; const n = Math.max(3, Math.round(box.w / 1.6)); for (let i = 0; i < n; i++) { const x = box.x0 + (i + 0.15) * box.w / n; g.fillRect(x, box.y0 + box.h * 0.12, box.w / n * 0.7, box.h * 0.62); } }, '#f0e6cc', { lip: 0.5 });
    P.layer((g) => { g.fillStyle = JC.woodDeep; const n = Math.max(3, Math.round(box.w / 1.6)); for (let i = 0; i < n; i++) { const x = box.x0 + (i + 0.15) * box.w / n; for (let k = 1; k < 4; k++) g.fillRect(x, box.y0 + box.h * (0.12 + 0.155 * k), box.w / n * 0.7, box.h * 0.012); } }, JC.woodDeep, { lip: 0.3 });
    P.innerShade('#1e140c', { alpha: 0.28, blurPx: 6 }); };
  const barkP = (P) => { const { box } = P; feltBase(P, '#6a5246', 0.1); P.layer((g) => { g.fillStyle = '#82685a'; for (let x = box.x0; x < box.x1; x += box.w * 0.02) g.fillRect(x, box.y0 - 1, box.w * 0.006, box.h + 2); }, '#82685a', { lip: 0.4 }); P.innerShade('#1a120e', { alpha: 0.32, blurPx: 8 }); };
  const G = new H.THREE.Group();
  // the pillars: five rows deep, nine across, tied by two tiers of beams
  const SW = 18, SD = 8;
  for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { const x = -SW / 2 + 0.6 + i * (SW - 1.2) / 8, z = STAGE_Z + 0.6 + j * (SD - 1.2) / 3; G.add(standing(plan(0.42, 0.42), HILL, { wall: woodP, roof: woodP }, 3300 + i * 7 + j, { x, z })); }
  for (const y of [1.6, 3.4]) { for (let j = 0; j < 4; j++) { const z = STAGE_Z + 0.6 + j * (SD - 1.2) / 3; G.add(standing(plan(SW - 0.8, 0.22), 0.32, { wall: woodP, roof: woodP }, 3340 + j, { y, z })); }
    for (let i = 0; i < 9; i += 2) { const x = -SW / 2 + 0.6 + i * (SW - 1.2) / 8; G.add(standing(plan(0.22, SD - 0.8), 0.32, { wall: woodP, roof: woodP }, 3350 + i, { x, y, z: STAGE_Z + SD / 2 })); } }
  G.add(standing(plan(SW, SD), 0.45, { wall: woodP, roof: deckP }, 3360, { y: HILL, z: STAGE_Z + SD / 2 }));   // the deck
  // the railing along the front and sides: posts and a top rail
  for (let i = 0; i <= 18; i++) G.add(standing(plan(0.12, 0.12), 0.8, { wall: woodP, roof: woodP }, 3370, { x: -SW / 2 + i * SW / 18, y: HILL + 0.45, z: STAGE_Z + 0.1 }));
  G.add(standing(plan(SW, 0.16), 0.14, { wall: woodP, roof: woodP }, 3371, { y: HILL + 1.2, z: STAGE_Z + 0.1 }));
  // the main hall (hondō) on the hill, its great hipped roof sweeping out over the stage
  G.add(standing(plan(16, 10), 4.2, { wall: hallP, roof: woodP }, 3380, { y: HILL, z: STAGE_Z + SD + 4.8 }));
  G.add(standing(plan(21, 16), 0.5, { wall: barkP, roof: barkP }, 3381, { y: HILL + 4.2, z: STAGE_Z + SD + 3.2, roof: 'pyramid', roofH: 5.2 }));
  G.add(standing(plan(8, 0.5), 0.6, { wall: barkP, roof: barkP }, 3382, { y: HILL + 9.6, z: STAGE_Z + SD + 3.2 }));   // the ridge
  popup(null, null, { node: G, height: HILL + 10, x: 0, z: 0, yaw: 0, level: true, solid: 10 });
}

// ---- the vermilion three-storey pagoda and the Niōmon gate up the slope ---------------------------------------------------
{ const pg = K.pagoda(3500, { n: 3, base: 3.6, storey: 2.0 });
  const pp = popup(null, null, { node: pg.node, height: pg.height, x: 17, z: 12, yaw: 0, level: true, solid: 3 }); pp.group.position.y += HILL;
  const verm = (P) => { const { box } = P; feltBase(P, JC.vermilion, 0.08); P.layer((g) => { g.fillStyle = '#f0e6cc'; g.fillRect(box.x0 + box.w * 0.1, box.y0 + box.h * 0.55, box.w * 0.8, box.h * 0.12); g.fillStyle = '#2a2420'; g.fillRect(box.x0 + box.w * 0.38, box.y0, box.w * 0.24, box.h * 0.5); }, '#f0e6cc', { lip: 0.5 }); P.innerShade(JC.vermDeep, { alpha: 0.3, blurPx: 6 }); };
  const tile = (P) => { feltBase(P, '#3e4248', 0.1); P.layer((g) => { g.fillStyle = '#5a6068'; for (let x = P.box.x0; x < P.box.x1; x += P.box.w * 0.035) g.fillRect(x, P.box.y0 - 1, P.box.w * 0.012, P.box.h + 2); }, '#5a6068', { lip: 0.5 }); P.innerShade('#0e1012', { alpha: 0.3, blurPx: 6 }); };
  const G = new H.THREE.Group();
  G.add(standing(plan(9, 4.5), 3.4, { wall: verm, roof: verm }, 3600));
  G.add(standing(plan(11.5, 6.5), 0.4, { wall: tile, roof: tile }, 3601, { y: 3.4, roof: 'pyramid', roofH: 2.2 }));
  G.add(standing(plan(7, 3.2), 1.4, { wall: verm, roof: verm }, 3602, { y: 5.0 }));
  G.add(standing(plan(10, 5.4), 0.35, { wall: tile, roof: tile }, 3603, { y: 6.4, roof: 'pyramid', roofH: 2.0 }));
  const gp = popup(null, null, { node: G, height: 9, x: -20, z: 16, yaw: 0.25, level: true, solid: 4 }); gp.group.position.y += HILL;
  const sg = K.jpSign('清水寺', 'きよみずでら', 'Kiyomizu-dera', -11.5, -2, { yaw: Math.PI - 0.15, scale: 1.2, stripe: '#9a2a1a' }); sg.group.position.y += HILL;
}

// ---- maples: a sea of them in the valley below the stage, more on the slopes, a few green and pine for depth --------------
let tk = 0;
for (let x = -64; x <= 64; x += 4.2) for (let z = -86; z <= 46; z += 4.2) {
  rnd = P2.rng(3700 + tk++);
  const jx = x + (rnd() - 0.5) * 3, jz = z + (rnd() - 0.5) * 3;
  if (jz > -10 && jz < 44 && Math.abs(jx) < 13) continue;                             // the stage and the hall
  if (jz > -4 && Math.hypot(jx - 17, jz - 12) < 6) continue;                          // the pagoda
  if (jz > -4 && Math.hypot(jx + 20, jz - 16) < 8) continue;                          // the gate
  if (jz < -10 && jz > -60 && Math.abs(jx) < 7 && rnd() < 0.7) continue;               // keep a window up the valley to the stage
  if (rnd() < 0.18) continue;
  const on = jz > -2 && jz < 50;                                                      // up on the hill
  const [pts, paint] = (rnd() < 0.75 ? K.maple : K.greenTree)(Math.floor(rnd() * 6));
  const s = 0.75 + rnd() * 0.6;
  const p = popup(pts, paint, { x: jx, z: jz, yaw: Math.PI + (rnd() - 0.5) * 0.4, scale: s, solid: 1.5, res: 0.6 });
  if (on) p.group.position.y += HILL;
}
// Higashiyama behind: soft hills with a blush of autumn
const hill = (col) => (P) => { feltBase(P, col, 0.1); P.marks('dab', { color: JC.maple, alpha: 0.28, size: 0.1, density: 0.5 }); P.marks('dab', { color: P2.shade(col, -0.22), alpha: 0.35, size: 0.06, density: 0.6 }); P.innerShade(P2.shade(col, -0.6), { alpha: 0.26, blurPx: 10 }); };
const ridge = (w, h, r) => P2.roughen((() => { const p = [[w / 2, 0]]; for (let i = 1; i < 30; i++) { const t = i / 30, px = w / 2 - t * w; p.push([px, h * Math.pow(Math.sin(Math.PI * t), 0.7) * (0.8 + 0.25 * Math.sin(t * 13))]); } p.push([-w / 2, 0]); return p; })(), r);
for (const [x, z, w, h, col] of [[-30, 86, 100, 26, '#6f8a4a'], [40, 82, 90, 22, '#7a9452'], [0, 74, 80, 16, '#86a05a']]) { rnd = P2.rng(3800 + x); K.STANDING.push(popup(ridge(w, h, rnd), hill(col), { x, z, yaw: Math.PI, solid: w * 0.4 })); }

const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 4, seed: 32, wind: [0.5, 0.2], box: { w: 40, d: 34, h: 14 } });
life.flock({ size: 5, every: 6, height: 16, colors: ['#3a3040', '#4a3a44'] });
life.fallers({ count: 40, colors: [JC.maple, JC.mapleB, '#d8a040'], cut: 'leaf' });

const trainS = () => 0;
const CUTS = [3.0];
const shot = (t) => {
  if (t < CUTS[0]) { const u = ease(0, CUTS[0], t); return { tgt: [0, 5 + 3 * u, STAGE_Z + 4], azim: Math.PI + 0.25 - 0.05 * u, pitchDeg: 13 + 6 * u, dist: 64 - 10 * u, deep: true }; }
  const u = ease(CUTS[0], LEN, t); return { tgt: [3, HILL + 4, STAGE_Z + 10], azim: Math.PI + 0.75 - 0.25 * u, pitchDeg: 22 + 4 * u, dist: 50 - 4 * u, deep: true };
};
runFilm(H, K, { LEN, CUTS, shot, trainS, ENG: null, ENGINE_Z: 0, steam: null, life, reveal: { z0: -60, z1: 80, start: 0.0, dur: 1.4 } });
