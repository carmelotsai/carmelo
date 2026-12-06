// Segment 5 of the Kansai film: 伏見稲荷 Fushimi Inari, first person. We walk at eye height up the stone path into the
// Senbon Torii: vermilion gates so close together they make a tunnel, black-footed, black-capped, winding up the hill
// through the cedar wood. Two stone foxes with red bibs guard the way in; sun comes through the gaps.
//
// PAPER SPEC
// BRIEF    a walker's eye: the path at the bottom, the tunnel of torii closing overhead, its far end a bright gap.
// PALETTE  vermilion #d4442a #9a2a1a, black #1e1e22, stone #d8d4c8, path #c8bea8, forest #3f5a3e #2e4a30.
// LIGHT    clear day, the wood in shade.
// FORMAT   1080x1920, 6.5 s.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from '../harness.js';
import { createKansaiKit, KLIGHT, KLENS } from '../kansai-kit.js';
import { runFilm } from './film.js';

const tX = () => 0, tDir = () => 0;
const LEN = 6.5, EYE = 1.6, WALK = 2.0, Z0 = -17;
const PX = (z) => (z < -2 ? 0 : 1.5 * Math.sin((z + 2) * 0.07) + 0.4 * Math.sin((z + 2) * 0.17));   // the path's winding
const H = createHarness({
  ground: '#3f5a3e', stock: '#f4efe4',
  bounds: { x0: -50, x1: 50, z0: -40, z1: 80 },
  view: { yaw: 180, pitch: 10, dist: 10, target: [0, 1.6, 0] },
  lens: { ao: 1.2, aoRadius: 1.0, aoTint: '#1a2218', exposure: 0.95, contrast: 1.06, shadowLift: 0.05, ...KLENS, hazeStart: 14, hazeEnd: 60, hazeAmount: 0.25 },
  light: { ...KLIGHT, keyIntensity: 3.2 }, roam: true, autoOpen: false, crossTurn: 40,
});
const K = createKansaiKit(H, { x: tX, dir: tDir });
const { D, JC, feltBase, popup, standing, plan, card } = K;
let rnd = P2.rng(5101);

H.printGround(({ g, ppu, X, Z, rnd: gr, washes, torn }) => {
  washes(['#3f5a3e', '#36503a', '#4a6444', '#3f5a3e']);
  for (let k = 0; k < 900; k++) { const x = -50 + gr() * 100, z = -40 + gr() * 120; g.fillStyle = P2.rgba(['#2a3e2a', '#5a7444', '#6a5a3a'][k % 3], 0.5); g.beginPath(); g.arc(X(x), Z(z), (0.1 + gr() * 0.3) * ppu, 0, 7); g.fill(); }
  // the stone path, wandering with the tunnel
  g.lineCap = 'round';
  for (const [w, col] of [[3.4, '#8a8270'], [2.9, '#c8bea8']]) { g.strokeStyle = col; g.lineWidth = w * ppu; g.beginPath(); for (let z = -40; z <= 80; z += 0.5) (z === -40 ? g.moveTo(X(PX(z)), Z(z)) : g.lineTo(X(PX(z)), Z(z))); g.stroke(); }
  for (let z = -40; z <= 80; z += 0.7) { const x = PX(z); g.fillStyle = P2.rgba('#a89e88', 0.6); for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(X(x - 0.9 + k * 0.9 + (gr() - 0.5) * 0.3), Z(z), 0.32 * ppu, 0.24 * ppu, 0, 0, 7); g.fill(); } }
});

// ---- the Senbon Torii: one gate every 0.62 along the path, each square to it ------------------------------------------------
const TW = 3.5, TH = 3.7;
const tpts = K.toriiPts(TW, TH);
const paintT = (seed) => (P) => { const { box } = P; const q = P2.rng(seed); const col = P2.shade('#e04a2a', 0.06 + (q() - 0.5) * 0.12);
  feltBase(P, col, 0.12);
  P.layer((g) => { g.fillStyle = '#1e1e22'; g.fillRect(box.x0 - 1, box.y1 - box.h * 0.075, box.w + 2, box.h * 0.08); g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.1 + 1); }, '#1e1e22', { lip: 0.6 });
  P.layer((g) => { g.fillStyle = P2.shade(col, 0.15); g.fillRect(box.x0 - 1, box.y0 + box.h * 0.1, box.w + 2, box.h * 0.012); }, P2.shade(col, 0.15), { lip: 0.3 });
  P.innerShade(JC.vermDeep, { alpha: 0.32, blurPx: 5 }); };
for (let z = -2, i = 0; z < 70; z += 0.88, i++) {
  const dx = PX(z + 0.3) - PX(z - 0.3), yaw = Math.atan2(-dx, -0.6);
  popup(tpts, paintT(5200 + (i % 12)), { x: PX(z), z, yaw, solid: 0.4, res: 0.5 });
}

// ---- the way in: two stone foxes with red bibs on their pedestals, stone lanterns, the shrine's sign ------------------------
const foxPts = (mirror) => P2.fromDrawing((g) => {
  const m = mirror ? -1 : 1;
  D.ell(g, 0, 0.42, 0.28, 0.42);                                                    // the seated body
  D.ell(g, 0, 0.98, 0.17, 0.2);                                                     // the head
  D.poly(g, [[-0.15, 1.08], [-0.08, 1.38], [-0.02, 1.1]]); D.poly(g, [[0.15, 1.08], [0.08, 1.38], [0.02, 1.1]]);   // ears
  D.poly(g, [[m * 0.18, 0.2], [m * 0.42, 0.5], [m * 0.48, 0.95], [m * 0.38, 1.12], [m * 0.3, 0.9], [m * 0.24, 0.5]]);   // the tail, up
}, { w: 1.1, h: 1.45, name: 'fox' });
const foxP = (P) => { const { box } = P; feltBase(P, '#d8d4c8', 0.1); P.marks('dab', { color: '#a8a498', alpha: 0.4, size: 0.04, density: 0.6 });
  P.layer((g) => { g.fillStyle = '#d8402e'; g.beginPath(); g.moveTo(-0.2, box.y0 + 0.86); g.lineTo(0.2, box.y0 + 0.86); g.lineTo(0, box.y0 + 0.6); g.closePath(); g.fill(); }, '#d8402e', { lip: 0.5 });
  P.layer((g) => { g.fillStyle = '#2a2a2a'; g.fillRect(-0.09, box.y0 + 1.0, 0.04, 0.03); g.fillRect(0.05, box.y0 + 1.0, 0.04, 0.03); }, '#2a2a2a', { lip: 0.2 });
  P.innerShade('#3a3830', { alpha: 0.3, blurPx: 4 }); };
const stone = (P) => { feltBase(P, '#c8c4b8', 0.08); P.marks('dab', { color: '#8a867a', alpha: 0.4, size: 0.05, density: 0.6 }); P.innerShade('#2a2a26', { alpha: 0.28, blurPx: 5 }); };
for (const s of [-1, 1]) {
  const ped = new H.THREE.Group(); ped.add(standing(plan(1.0, 1.0), 1.3, { wall: stone, roof: stone }, 5300 + s)); ped.add(standing(plan(1.25, 1.25), 0.25, { wall: stone, roof: stone }, 5301));
  popup(null, null, { node: ped, height: 1.5, x: s * 1.75, z: -5, yaw: 0, level: true, solid: 1 });
  const f = popup(foxPts(s > 0), foxP, { x: s * 1.75, z: -5, yaw: Math.PI - s * 0.3, scale: 1.0, solid: 0.5 }); f.group.position.y += 1.3;
  const L = new H.THREE.Group();
  L.add(standing(P2.shape.ngon(6, 0.22), 1.2, { wall: stone, roof: stone }, 5310));
  L.add(standing(P2.shape.ngon(6, 0.42), 0.55, { wall: (P) => { const { box } = P; feltBase(P, '#c8c4b8', 0.08); P.layer((g) => { g.fillStyle = '#3a3428'; g.fillRect(box.x0 + box.w * 0.3, box.y0 + box.h * 0.2, box.w * 0.4, box.h * 0.6); }, '#3a3428', { lip: 0.4 }); }, roof: stone }, 5311, { y: 1.2 }));
  L.add(standing(P2.shape.ngon(6, 0.62), 0.2, { wall: stone, roof: stone }, 5312, { y: 1.75, roof: 'pyramid', roofH: 0.4 }));
  popup(null, null, { node: L, height: 2.4, x: s * 1.9, z: -9.5, yaw: 0, level: true, solid: 1 });
}
K.jpSign('伏見稲荷大社', 'ふしみいなりたいしゃ', 'Fushimi Inari', 2.4, -13, { yaw: Math.PI - 0.5, scale: 0.75, stripe: JC.vermDeep, post: 1.6 });

// ---- the cedar wood on either side: tall dark trees close to the gates, pale sky above them -------------------------------
const cedarPts = (h, r) => P2.roughen(P2.fromDrawing((g) => { D.rect(g, -0.18, 0, 0.36, h * 0.4); D.poly(g, [[0, h], [h * 0.16, h * 0.3], [-h * 0.16, h * 0.3]]); }, { w: h * 0.4, h, name: 'cedar' }), r, 0.04);
const cedarP = (col) => (P) => { const { box } = P; feltBase(P, col, 0.12); P.layer((g) => { g.fillStyle = '#4e3a2a'; g.fillRect(-0.18, box.y0 - 1, 0.36, box.h * 0.32); }, '#4e3a2a', { lip: 0.5 }); P.marks('dab', { color: P2.shade(col, 0.2), alpha: 0.4, size: 0.08, density: 0.6 }); P.innerShade(P2.shade(col, -0.6), { alpha: 0.3, blurPx: 8 }); };
for (let z = -20, i = 0; z < 78; z += 1.9, i++) for (const s of [-1, 1]) {
  rnd = P2.rng(5400 + i * 2 + (s > 0 ? 1 : 0));
  const off = 3.2 + rnd() * 6, h = 8 + rnd() * 6;
  const pts = cedarPts(h, rnd);
  K.STANDING.push(popup(pts, cedarP(['#3f5a3e', '#2e4a30', '#4a6444'][i % 3]), { x: PX(z) + s * off, z: z + rnd(), yaw: Math.PI + (rnd() - 0.5) * 0.6, solid: 0.6, res: 0.5 }));
}

const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 1.6, seed: 52, wind: [0.2, 0.1], box: { w: 14, d: 20, h: 5 } });
life.motes?.({ count: 40, colors: ['#fff2c8'], height: [0.6, 3.2], glow: 0.6 });

// ---- the walk: eye height, a gentle step bob, looking a few paces ahead along the path ----------------------------------------
const trainS = () => 0;
const CUTS = [];
const at = (t) => Z0 + WALK * t + 0.12 * t * t;
const shot = (t) => {
  const z = at(t), ahead = 4.5, zt = z + ahead;
  const bob = 0.035 * Math.sin(t * Math.PI * 2 * 1.8), sway = 0.03 * Math.sin(t * Math.PI * 1.8);
  const cx = PX(z) + sway, cy = EYE + bob, tx = PX(zt), ty = EYE + 0.35;
  const ox = cx - tx, oz = z - zt, oy = cy - ty, d = Math.hypot(ox, oy, oz);
  return { tgt: [tx, ty, zt], azim: Math.atan2(ox, oz), pitchDeg: Math.asin(oy / d) * 180 / Math.PI, dist: d, deep: true };
};
runFilm(H, K, { LEN, CUTS, shot, trainS, ENG: null, ENGINE_Z: 0, steam: null, life, reveal: { z0: -14, z1: 30, start: 0.0, dur: 0.7 },
  onFrame: () => { if (H.camera.near !== 0.08) { H.camera.near = 0.08; H.camera.updateProjectionMatrix(); } } });
