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
// A card spanned in 3D: outline pts in its own (u, v) frame, u and v the world directions of its x and y axes.
const V3 = (x, y, z) => new H.THREE.Vector3(x, y, z);
function spanCard(G, pts, paint, seed, pos, u, v) {
  const m = card(pts, paint, seed, {}); u = u.clone().normalize(); v = v.clone().normalize();
  const n = new H.THREE.Vector3().crossVectors(u, v).normalize();
  m.quaternion.setFromRotationMatrix(new H.THREE.Matrix4().makeBasis(u, v, n)); m.position.copy(pos); G.add(m); return m;
}
// A hip-and-gable (irimoya) roof, ridge along local x: eaves W x D at height 0, the ridge `rise` up, the hipped skirt
// rising to fraction f, then the gable's upright triangle set in at each end.
function irimoya(G, { W, D, rise, hip, f = 0.5, roofP, gableP, seed }) {
  const c = hip, xg = W / 2 - c * f, s = Math.hypot(rise, D / 2), s2 = Math.hypot(c, rise);
  const slope = [[-W / 2, 0], [W / 2, 0], [xg, s * f], [xg, s], [-xg, s], [-xg, s * f]];
  spanCard(G, slope, roofP, seed, V3(0, 0, -D / 2), V3(1, 0, 0), V3(0, rise, D / 2));
  spanCard(G, slope, roofP, seed + 1, V3(0, 0, D / 2), V3(1, 0, 0), V3(0, rise, -D / 2));
  const endT = [[-D / 2, 0], [D / 2, 0], [D / 2 * (1 - f), s2 * f], [-D / 2 * (1 - f), s2 * f]];
  spanCard(G, endT, roofP, seed + 2, V3(W / 2, 0, 0), V3(0, 0, -1), V3(-c, rise, 0));
  spanCard(G, endT, roofP, seed + 3, V3(-W / 2, 0, 0), V3(0, 0, 1), V3(c, rise, 0));
  const gab = [[-D / 2 * (1 - f) - 0.15, 0], [D / 2 * (1 - f) + 0.15, 0], [0, rise * (1 - f) + 0.1]];
  spanCard(G, gab, gableP, seed + 4, V3(xg, rise * f, 0), V3(0, 0, -1), V3(0, 1, 0));
  spanCard(G, gab, gableP, seed + 5, V3(-xg, rise * f, 0), V3(0, 0, 1), V3(0, 1, 0));
  const rp = (P) => { feltBase(P, '#4a3226', 0.08); P.innerShade('#140c08', { alpha: 0.3, blurPx: 4 }); };
  G.add(standing(plan(2 * xg + 0.4, 0.55), 0.55, { wall: rp, roof: rp }, seed + 6, { y: rise - 0.2 }));   // the ridge
}
// A plain gabled roof, ridge along local z, the gable facing -z (the wings' gables facing the valley).
function gabled(G, { W, D, rise, roofP, gableP, seed }) {
  const s = Math.hypot(rise, W / 2), sl = [[-D / 2, 0], [D / 2, 0], [D / 2, s], [-D / 2, s]];
  spanCard(G, sl, roofP, seed, V3(-W / 2, 0, 0), V3(0, 0, 1), V3(W / 2, rise, 0));
  spanCard(G, sl, roofP, seed + 1, V3(W / 2, 0, 0), V3(0, 0, -1), V3(-W / 2, rise, 0));
  const gab = [[-W / 2 + 0.6, 0], [W / 2 - 0.6, 0], [0, rise * (1 - 1.2 / W) ]];
  spanCard(G, gab, gableP, seed + 2, V3(0, 0, -D / 2 + 0.5), V3(-1, 0, 0), V3(0, 1, 0));
  spanCard(G, gab, gableP, seed + 3, V3(0, 0, D / 2 - 0.5), V3(1, 0, 0), V3(0, 1, 0));
}
{ const woodP = (P) => { const { box } = P; feltBase(P, '#8a6a4c', 0.1); P.layer((g) => { g.fillStyle = '#5e4430'; for (let y = box.y0; y < box.y1; y += box.h / 12) g.fillRect(box.x0 - 1, y, box.w + 2, box.h * 0.012); }, '#5e4430', { lip: 0.4 }); P.innerShade('#1e140c', { alpha: 0.3, blurPx: 5 }); };
  const railP = (P) => { feltBase(P, '#e2dccc', 0.06); P.innerShade('#4a4030', { alpha: 0.22, blurPx: 3 }); };
  const deckP = (P) => { const { box } = P; feltBase(P, '#b89a70', 0.08); P.layer((g) => { g.fillStyle = '#8a6c4a'; for (let x = box.x0; x < box.x1; x += box.w / 40) g.fillRect(x, box.y0 - 1, box.w * 0.004, box.h + 2); }, '#8a6c4a', { lip: 0.4 }); };
  const hallP = (P) => { const { box } = P; feltBase(P, '#7a5236', 0.08);
    const n = Math.max(3, Math.round(box.w / 1.8));
    P.layer((g) => { g.fillStyle = '#2e1e14'; for (let i = 0; i < n; i++) { const x = box.x0 + (i + 0.12) * box.w / n; g.fillRect(x, box.y0, box.w / n * 0.76, box.h * 0.8); } }, '#2e1e14', { lip: 0.5 });
    P.layer((g) => { g.fillStyle = '#e8b04a'; for (let i = 0; i < n; i++) { const x = box.x0 + (i + 0.5) * box.w / n; g.beginPath(); g.ellipse(x, box.y0 + box.h * 0.6, box.w / n * 0.13, box.h * 0.1, 0, 0, 7); g.fill(); } }, '#e8b04a', { lip: 0.4 });   // the hanging lanterns
    P.layer((g) => { g.fillStyle = '#f0e8d4'; g.fillRect(box.x0 - 1, box.y0 + box.h * 0.84, box.w + 2, box.h * 0.07); }, '#f0e8d4', { lip: 0.4 });
    P.innerShade('#1e140c', { alpha: 0.28, blurPx: 6 }); };
  const barkP = (P) => { const { box } = P; feltBase(P, '#7a5642', 0.1); P.layer((g) => { g.fillStyle = '#8e6a54'; for (let y = box.y0; y < box.y1; y += box.h * 0.03) g.fillRect(box.x0 - 1, y, box.w + 2, box.h * 0.008); }, '#8e6a54', { lip: 0.4 }); P.layer((g) => { g.fillStyle = '#e8e0cc'; g.fillRect(box.x0 - 1, box.y0, box.w + 2, 0.18); }, '#e8e0cc', { lip: 0.4 }); P.innerShade('#1a120e', { alpha: 0.3, blurPx: 8 }); };
  const gableP = (P) => { const { box } = P; feltBase(P, '#4a2e20', 0.08);
    P.layer((g) => { g.strokeStyle = '#f0e8d4'; g.lineWidth = 0.28; g.beginPath(); g.moveTo(box.x0 + 0.2, box.y0 + 0.15); g.lineTo(0, box.y1 - 0.2); g.lineTo(box.x1 - 0.2, box.y0 + 0.15); g.stroke(); }, '#f0e8d4', { lip: 0.5 });   // the white bargeboards
    P.layer((g) => { g.fillStyle = '#e0b040'; g.beginPath(); g.ellipse(0, box.y0 + box.h * 0.62, box.w * 0.07, box.h * 0.08, 0, 0, 7); g.fill(); g.fillRect(-box.w * 0.25, box.y0 + box.h * 0.25, box.w * 0.5, box.h * 0.07); g.fillRect(-box.w * 0.015, box.y0 + box.h * 0.25, box.w * 0.03, box.h * 0.4); }, '#e0b040', { lip: 0.5 });   // the gold fittings
    P.innerShade('#140a06', { alpha: 0.3, blurPx: 4 }); };
  const G = new H.THREE.Group();
  // the pillars: a grid under the stage and both wings, tied by two tiers of beams
  const SW = 22, SD = 10, NI = 11, NJ = 5;
  for (let i = 0; i < NI; i++) for (let j = 0; j < NJ; j++) { const x = -SW / 2 + 0.6 + i * (SW - 1.2) / (NI - 1), z = STAGE_Z + 0.6 + j * (SD - 1.2) / (NJ - 1); G.add(standing(plan(0.42, 0.42), HILL, { wall: woodP, roof: woodP }, 3300 + i * 7 + j, { x, z })); }
  for (const y of [1.6, 3.4]) { for (let j = 0; j < NJ; j++) { const z = STAGE_Z + 0.6 + j * (SD - 1.2) / (NJ - 1); G.add(standing(plan(SW - 0.8, 0.22), 0.32, { wall: woodP, roof: woodP }, 3340 + j, { y, z })); }
    for (let i = 0; i < NI; i += 2) { const x = -SW / 2 + 0.6 + i * (SW - 1.2) / (NI - 1); G.add(standing(plan(0.22, SD - 0.8), 0.32, { wall: woodP, roof: woodP }, 3350 + i, { x, y, z: STAGE_Z + SD / 2 })); } }
  G.add(standing(plan(SW, SD), 0.45, { wall: woodP, roof: deckP }, 3360, { y: HILL, z: STAGE_Z + SD / 2 }));   // the deck
  // the pale railing round the stage: posts, a top rail and a mid rail
  const RY = HILL + 0.45, FZ = STAGE_Z + 0.12, SX = 6.2, WZ = STAGE_Z + 4.5, RX = SW / 2 - 0.1;
  for (let i = 0; i <= 24; i++) G.add(standing(plan(0.13, 0.13), 0.95, { wall: railP, roof: railP }, 3370, { x: -RX + i * 2 * RX / 24, y: RY, z: FZ }));
  for (const y of [0.5, 0.88]) G.add(standing(plan(2 * RX, 0.16), 0.12, { wall: railP, roof: railP }, 3371, { y: RY + y, z: FZ }));
  for (const sx of [-1, 1]) { for (let k = 0; k <= 4; k++) G.add(standing(plan(0.13, 0.13), 0.95, { wall: railP, roof: railP }, 3372, { x: sx * RX, y: RY, z: FZ + k * (WZ - FZ) / 4 }));
    for (const y of [0.5, 0.88]) G.add(standing(plan(0.16, WZ - FZ), 0.12, { wall: railP, roof: railP }, 3373, { x: sx * RX, y: RY + y, z: (FZ + WZ) / 2 })); }
  // the main hall (hondō) and its two wings (yokuro) reaching forward either side of the stage
  const HZ = STAGE_Z + SD + 5;                                                         // the hall's centre
  G.add(standing(plan(19, 10), 4.4, { wall: hallP, roof: woodP }, 3380, { y: HILL, z: HZ }));
  const R1 = new H.THREE.Group(); irimoya(R1, { W: 27, D: 17, rise: 7.5, hip: 5.5, f: 0.42, roofP: barkP, gableP, seed: 3381 }); R1.position.set(0, HILL + 4.4, HZ); G.add(R1);
  for (const sx of [-1, 1]) {
    const wx = sx * (SX + 2.9), wz0 = WZ, wz1 = HZ - 4;
    G.add(standing(plan(5.2, wz1 - wz0), 3.4, { wall: hallP, roof: woodP }, 3390 + sx, { x: wx, y: HILL + 0.45, z: (wz0 + wz1) / 2 }));
    const R2 = new H.THREE.Group(); gabled(R2, { W: 7.4, D: wz1 - wz0 + 2.4, rise: 2.8, roofP: barkP, gableP, seed: 3395 + sx * 7 }); R2.position.set(wx, HILL + 3.85, (wz0 + wz1) / 2 - 0.4); G.add(R2);
  }
  popup(null, null, { node: G, height: HILL + 12, x: 0, z: 0, yaw: 0, level: true, solid: 10 });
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
  if (jz > -10 && jz < 44 && Math.abs(jx) < 15) continue;                             // the stage and the hall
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
