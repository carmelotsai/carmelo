// Segment 5 of the Kansai film: 伏見稲荷 Fushimi Inari, first person. We walk at eye height up the stone path into the
// Senbon Torii (first the great torii and the vermilion Rōmon on its steps, bronze foxes each side): vermilion gates so close together they make a tunnel, black-footed, black-capped, winding up the hill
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
const LEN = 6.5, EYE = 1.6, WALK = 4.0, Z0 = -12, RZ = -70, BIGT_Z = -88;
const PX = (z) => (z < -2 ? 0 : 1.5 * Math.sin((z + 2) * 0.07) + 0.4 * Math.sin((z + 2) * 0.17));   // the path's winding
const H = createHarness({
  ground: '#3f5a3e', stock: '#f4efe4',
  bounds: { x0: -50, x1: 50, z0: -170, z1: 80 },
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
  // the plaza before the Rōmon: grey setts, a pale stone walk up the middle to the steps
  torn([[-50, -170], [50, -170], [50, RZ - 2], [-50, RZ - 2]], '#b8b4aa');
  for (let k = 0; k < 6000; k++) { const x = -50 + gr() * 100, z = -170 + gr() * (RZ + 168); g.fillStyle = P2.rgba(['#a09c92', '#c8c4ba'][k % 2], 0.55); g.fillRect(X(x), Z(z), 0.25 * ppu, 0.25 * ppu); }
  torn([[-2.6, -170], [2.6, -170], [2.6, RZ - 4], [-2.6, RZ - 4]], '#dcd8ce');
  g.strokeStyle = 'rgba(140,136,126,0.6)'; g.lineWidth = 0.05 * ppu; for (let z = -170; z < RZ - 4; z += 1.3) { g.beginPath(); g.moveTo(X(-2.6), Z(z)); g.lineTo(X(2.6), Z(z)); g.stroke(); for (const x of [-1.3, 0, 1.3]) { g.beginPath(); g.moveTo(X(x + ((z / 1.3) % 2 ? 0.65 : 0)), Z(z)); g.lineTo(X(x + ((z / 1.3) % 2 ? 0.65 : 0)), Z(z + 1.3)); g.stroke(); } }
  // the stone path, wandering with the tunnel
  g.lineCap = 'round';
  for (const [w, col] of [[3.4, '#8a8270'], [2.9, '#c8bea8']]) { g.strokeStyle = col; g.lineWidth = w * ppu; g.beginPath(); for (let z = -22; z <= 80; z += 0.5) (z === -22 ? g.moveTo(X(PX(z)), Z(z)) : g.lineTo(X(PX(z)), Z(z))); g.stroke(); }
  for (let z = -22; z <= 80; z += 0.7) { const x = PX(z); g.fillStyle = P2.rgba('#a89e88', 0.6); for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(X(x - 0.9 + k * 0.9 + (gr() - 0.5) * 0.3), Z(z), 0.32 * ppu, 0.24 * ppu, 0, 0, 7); g.fill(); } }
});

// ---- the Senbon Torii: one gate every 0.62 along the path, each square to it ------------------------------------------------
const TW = 3.5, TH = 3.7;
const tpts = K.toriiPts(TW, TH);
const paintT = (seed) => (P) => { const { box } = P; const q = P2.rng(seed); const col = P2.shade('#e04a2a', 0.06 + (q() - 0.5) * 0.12);
  feltBase(P, col, 0.12);
  P.layer((g) => { g.fillStyle = '#1e1e22'; g.fillRect(box.x0 - 1, box.y1 - box.h * 0.075, box.w + 2, box.h * 0.08); g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.1 + 1); }, '#1e1e22', { lip: 0.6 });
  P.layer((g) => { g.fillStyle = P2.shade(col, 0.15); g.fillRect(box.x0 - 1, box.y0 + box.h * 0.1, box.w + 2, box.h * 0.012); }, P2.shade(col, 0.15), { lip: 0.3 });
  P.layer((g) => { const mx = (box.x0 + box.x1) / 2, by = box.y0; K.text(g, '奉', mx + TW * 0.355, by + TH * 0.62, 0.26, '#1e1e22'); K.text(g, '納', mx - TW * 0.355, by + TH * 0.62, 0.26, '#1e1e22'); }, '#1e1e22', { lip: 0.2 });
  if (seed >= 6000) P.layer((g) => { const mx = (box.x0 + box.x1) / 2, by = box.y0; g.fillStyle = '#c89a3a'; g.fillRect(mx - 0.34, by + TH * 0.72, 0.68, TH * 0.17); g.fillStyle = '#2a2018'; g.fillRect(mx - 0.27, by + TH * 0.735, 0.54, TH * 0.14); K.text(g, '稲荷', mx, by + TH * 0.835, 0.17, '#e8c860'); K.text(g, '大神', mx, by + TH * 0.775, 0.17, '#e8c860'); }, '#c89a3a', { lip: 0.3 });
  P.innerShade(JC.vermDeep, { alpha: 0.32, blurPx: 5 }); };
const tptsP = P2.fromDrawing((g) => { const w = TW, h = TH;
  for (const s of [-1, 1]) D.poly(g, [[s * w * 0.36 - 0.18, 0], [s * w * 0.36 + 0.18, 0], [s * w * 0.34 + 0.15, h * 0.86], [s * w * 0.34 - 0.15, h * 0.86]]);
  D.rect(g, -w * 0.46, h * 0.68, w * 0.92, h * 0.07);
  D.poly(g, [[-w * 0.6, h * 0.93], [-w * 0.5, h * 0.86], [w * 0.5, h * 0.86], [w * 0.6, h * 0.93], [w * 0.62, h * 1.0], [w * 0.3, h * 0.96], [-w * 0.3, h * 0.96], [-w * 0.62, h * 1.0]]);
  D.rect(g, -0.34, h * 0.72, 0.68, h * 0.17);
}, { w: TW * 1.35, h: TH * 1.05, name: 'toriiP' });
for (let z = -2, i = 0; z < 70; z += 0.88, i++) {
  const dx = PX(z + 0.3) - PX(z - 0.3), yaw = Math.atan2(-dx, -0.6), pl = i % 9 === 0;
  popup(pl ? tptsP : tpts, paintT((pl ? 6000 : 5200) + (i % 12)), { x: PX(z), z, yaw, solid: 0.4, res: 0.5 });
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

// ---- the Rōmon: the great two-storey vermilion gate on its stone steps, white walls between the posts, a deep brown
// cypress-bark roof, the shrine's plaque; bronze foxes on tall stone plinths each side, vermilion lanterns, the cloister wings ----
{ const verm = '#e0482a', vermD = '#a8301c', teal = '#2a8a7a', bark = '#7a4a30';
  const flat = (c) => (P) => { feltBase(P, c, 0.08); P.innerShade(P2.shade(c, -0.6), { alpha: 0.25, blurPx: 5 }); };
  const stoneS = (P) => { feltBase(P, '#c8c4b8', 0.08); P.layer((g) => { g.strokeStyle = '#8a867a'; g.lineWidth = 0.04; for (let y = P.box.y0; y < P.box.y1; y += 0.7) { g.beginPath(); g.moveTo(P.box.x0, y); g.lineTo(P.box.x1, y); g.stroke(); } }, '#8a867a', { lip: 0.3 }); P.innerShade('#2a2a26', { alpha: 0.25, blurPx: 5 }); };
  const lower = (P) => { const { box } = P, mx = (box.x0 + box.x1) / 2, W = box.w; feltBase(P, '#f4f0e6', 0.05);
    P.layer((g) => { g.fillStyle = teal; for (const s of [-1, 1]) for (let x = mx + s * W * 0.2; Math.abs(x - mx) < W * 0.4; x += s * 0.22) g.fillRect(x - 0.05, box.y0 + 0.3, 0.1, box.h * 0.36); }, teal, { lip: 0.3 });
    P.layer((g) => { g.fillStyle = '#2a1e18'; g.fillRect(mx - W * 0.14, box.y0 - 1, W * 0.28, box.h * 0.72 + 1); g.fillStyle = '#f8f4ec'; g.fillRect(mx - W * 0.13, box.y0 + box.h * 0.48, W * 0.26, box.h * 0.24); g.fillStyle = '#c84a2e'; for (const k of [-1, 0, 1]) { g.beginPath(); g.arc(mx + k * W * 0.08, box.y0 + box.h * 0.6, 0.18, 0, 7); g.fill(); } g.fillStyle = '#e8b040'; for (const s of [-1, 1]) g.fillRect(mx + s * W * 0.3 - 0.4, box.y0 + box.h * 0.68, 0.8, 0.22); }, '#2a1e18', { lip: 0.35 });
    P.layer((g) => { g.fillStyle = verm; for (const f of [-0.5, -0.17, 0.17, 0.5]) g.fillRect(mx + f * W - 0.3, box.y0 - 1, 0.6, box.h + 2); g.fillRect(box.x0 - 1, box.y1 - box.h * 0.12, box.w + 2, box.h * 0.12); g.fillRect(box.x0 - 1, box.y0 + box.h * 0.7, box.w + 2, 0.18); g.fillStyle = '#1e1e22'; for (const f of [-0.5, -0.17, 0.17, 0.5]) g.fillRect(mx + f * W - 0.34, box.y0 - 1, 0.68, 0.5 + 1); }, vermD, { lip: 0.4 });
    P.innerShade('#4a1a10', { alpha: 0.22, blurPx: 6 }); };
  const brackets = (P) => { const { box } = P; feltBase(P, verm, 0.08); P.layer((g) => { g.fillStyle = '#f4f0e6'; for (let x = box.x0 + 0.3; x < box.x1 - 0.3; x += 1.1) g.fillRect(x, box.y0 + box.h * 0.2, 0.6, box.h * 0.4); g.fillStyle = '#e8b040'; for (let x = box.x0 + 0.5; x < box.x1; x += 1.1) g.fillRect(x, box.y0 + box.h * 0.72, 0.22, 0.16); }, vermD, { lip: 0.35 }); P.innerShade('#4a1a10', { alpha: 0.25, blurPx: 5 }); };
  const upper = (P) => { const { box } = P, mx = (box.x0 + box.x1) / 2; feltBase(P, '#f4f0e6', 0.05);
    P.layer((g) => { g.fillStyle = verm; for (let x = box.x0; x <= box.x1 + 0.01; x += box.w / 6) g.fillRect(x - 0.18, box.y0 - 1, 0.36, box.h + 2); g.fillRect(box.x0 - 1, box.y0 + box.h * 0.45, box.w + 2, 0.2); g.fillRect(box.x0 - 1, box.y1 - 0.5, box.w + 2, 0.5); g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, 0.45 + 1); g.fillStyle = '#e8b040'; for (let x = box.x0 + 0.3; x < box.x1; x += 0.7) g.fillRect(x, box.y0 + 0.1, 0.12, 0.25); }, vermD, { lip: 0.35 });
    P.layer((g) => { g.fillStyle = '#2a8a6a'; g.fillRect(mx - 0.75, box.y0 + box.h * 0.12, 1.5, box.h * 0.8); g.fillStyle = '#1a2440'; g.fillRect(mx - 0.6, box.y0 + box.h * 0.17, 1.2, box.h * 0.7); K.text(g, '伏見', mx, box.y0 + box.h * 0.7, 0.36, '#e8c860'); K.text(g, '稲荷', mx, box.y0 + box.h * 0.48, 0.36, '#e8c860'); K.text(g, '大社', mx, box.y0 + box.h * 0.26, 0.36, '#e8c860'); }, '#c89a3a', { lip: 0.4 });
    P.innerShade('#4a1a10', { alpha: 0.2, blurPx: 6 }); };
  const roofP = (P) => { const { box } = P; feltBase(P, bark, 0.1); P.layer((g) => { g.fillStyle = '#9a6a48'; for (let y = box.y0; y < box.y1; y += 0.35) g.fillRect(box.x0 - 1, y, box.w + 2, 0.08); }, '#9a6a48', { lip: 0.4 }); P.innerShade('#2a1a10', { alpha: 0.3, blurPx: 8 }); };
  const eave = (P) => { const { box } = P; feltBase(P, verm, 0.08); P.layer((g) => { g.fillStyle = '#e8b040'; for (let x = box.x0; x < box.x1; x += 0.4) g.fillRect(x, box.y0, 0.14, box.h * 0.5); g.fillStyle = teal; g.fillRect(box.x0 - 1, box.y1 - box.h * 0.25, box.w + 2, box.h * 0.25 + 1); }, vermD, { lip: 0.3 }); };
  const G = new H.THREE.Group();
  G.add(standing(plan(16, 9), 1.6, { wall: stoneS, roof: flat('#d8d4c8') }, 5600));                       // the stone terrace
  for (let k = 0; k < 6; k++) G.add(standing(plan(8.5, 0.55), 1.6 - (k + 1) * 0.26, { wall: stoneS, roof: flat('#d8d4c8') }, 5601, { z: -4.5 - 0.27 - k * 0.55 }));   // the steps
  let y = 1.6;
  G.add(standing(plan(10, 5), 4.4, { wall: lower, roof: flat(verm) }, 5610, { y })); y += 4.4;
  G.add(standing(plan(11.4, 6.2), 1.0, { wall: brackets, roof: flat(verm) }, 5611, { y })); y += 1.0;
  G.add(standing(plan(12, 6.8), 0.35, { wall: (P) => { const { box } = P; feltBase(P, verm, 0.06); P.layer((g) => { g.fillStyle = vermD; for (let x = box.x0; x < box.x1; x += 0.3) g.fillRect(x, box.y0, 0.06, box.h); }, vermD, { lip: 0.3 }); }, roof: flat('#c8a070') }, 5612, { y })); y += 0.35;   // the balcony and its railing
  G.add(standing(plan(9.4, 4.6), 2.6, { wall: upper, roof: flat(verm) }, 5613, { y })); y += 2.6;
  G.add(standing(plan(10.8, 6.0), 0.9, { wall: brackets, roof: flat(verm) }, 5614, { y })); y += 0.9;
  G.add(standing(plan(17.5, 11.5), 0.5, { wall: eave, roof: roofP }, 5615, { y, roof: 'pyramid', roofH: 4.8 }));
  G.add(standing(plan(8.6, 0.8), 0.8, { wall: flat('#4a3020'), roof: flat('#4a3020') }, 5616, { y: y + 0.5 + 4.8 - 0.4 }));   // the ridge
  // cloister wings: vermilion posts, white panels, green lattice, brown roofs
  const wing = (P) => { const { box } = P; feltBase(P, '#f4f0e6', 0.05); P.layer((g) => { g.fillStyle = teal; for (let x = box.x0 + 0.4; x < box.x1; x += 2) g.fillRect(x, box.y0 + 0.2, 1.2, box.h * 0.5); g.fillStyle = verm; for (let x = box.x0; x < box.x1; x += 2) g.fillRect(x - 0.15, box.y0 - 1, 0.3, box.h + 2); g.fillRect(box.x0 - 1, box.y1 - 0.4, box.w + 2, 0.4); g.fillRect(box.x0 - 1, box.y0 + box.h * 0.72, box.w + 2, 0.15); }, vermD, { lip: 0.35 }); };
  for (const sd of [-1, 1]) { G.add(standing(plan(16, 3), 3.4, { wall: wing, roof: wing }, 5620, { x: sd * 13.5, y: 1.6 })); G.add(standing(plan(17, 4.4), 0.3, { wall: eave, roof: roofP }, 5621, { x: sd * 13.5, y: 5.0, roof: 'pyramid', roofH: 1.4 })); }
  // fox plinths and lanterns
  const foxB = (P) => { const { box } = P; feltBase(P, '#5a8a80', 0.1); P.marks('dab', { color: '#3a6a60', alpha: 0.4, size: 0.04, density: 0.6 }); P.layer((g) => { g.fillStyle = '#d8402e'; g.beginPath(); g.moveTo(-0.22, box.y0 + 0.86); g.lineTo(0.22, box.y0 + 0.86); g.lineTo(0, box.y0 + 0.58); g.closePath(); g.fill(); }, '#d8402e', { lip: 0.5 }); P.innerShade('#1a2a28', { alpha: 0.3, blurPx: 4 }); };
  for (const sd of [-1, 1]) {
    G.add(standing(plan(2.4, 2.4), 2.6, { wall: stoneS, roof: flat('#d8d4c8') }, 5630, { x: sd * 6.6, z: -3.4, y: 0 }));
    G.add(standing(plan(2.8, 2.8), 0.4, { wall: stoneS, roof: flat('#d8d4c8') }, 5631, { x: sd * 6.6, z: -3.4, y: 0 }));
    const f = card(foxPts(sd > 0), foxB, 5632, { x: sd * 6.6, y: 2.6, z: -3.4, ry: Math.PI - sd * 0.35 }); f.scale.setScalar(2.3); G.add(f);
    const L = (P) => { const { box } = P; feltBase(P, '#f8f0d8', 0.04); P.layer((g) => { g.fillStyle = verm; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.15 + 1); g.fillRect(box.x0 - 1, box.y1 - box.h * 0.15, box.w + 2, box.h * 0.15 + 1); }, vermD, { lip: 0.3 }); };
    G.add(standing(plan(0.3, 0.3), 3.2, { wall: flat(verm), roof: flat(verm) }, 5633, { x: sd * 9.6, z: -6.5 }));
    G.add(standing(P2.shape.ngon(6, 0.5), 0.8, { wall: L, roof: flat(verm) }, 5634, { x: sd * 9.6, z: -6.5, y: 3.2 }));
    G.add(standing(P2.shape.ngon(6, 0.8), 0.15, { wall: flat(teal), roof: flat(teal) }, 5635, { x: sd * 9.6, z: -6.5, y: 4.0, roof: 'pyramid', roofH: 0.5 }));
  }
  popup(null, null, { node: G, height: y + 5, x: 0, z: RZ, yaw: 0, level: true, solid: 8 });
  // the great torii on the plaza, black-capped, black-footed
  const BW = 15, BH = 17;
  const bigPts = P2.fromDrawing((g) => { const w = BW, h = BH;
    for (const sd of [-1, 1]) D.poly(g, [[sd * w * 0.34 - 0.55, 0], [sd * w * 0.34 + 0.55, 0], [sd * w * 0.33 + 0.45, h * 0.88], [sd * w * 0.33 - 0.45, h * 0.88]]);
    D.rect(g, -w * 0.46, h * 0.66, w * 0.92, h * 0.07);
    D.poly(g, [[-w * 0.58, h * 0.94], [-w * 0.5, h * 0.85], [w * 0.5, h * 0.85], [w * 0.58, h * 0.94], [w * 0.6, h * 1.0], [w * 0.3, h * 0.965], [-w * 0.3, h * 0.965], [-w * 0.6, h * 1.0]]);
    D.rect(g, -0.4, h * 0.72, 0.8, h * 0.14);
  }, { w: BW * 1.3, h: BH * 1.05, name: 'bigtorii' });
  const bigT = card(bigPts, (P) => { const { box } = P; feltBase(P, verm, 0.1); P.layer((g) => { g.fillStyle = '#1e1e22'; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.09 + 1); g.fillRect(box.x0 - 1, box.y1 - box.h * 0.05, box.w + 2, box.h * 0.05 + 1); }, '#1e1e22', { lip: 0.6 }); P.innerShade(vermD, { alpha: 0.3, blurPx: 8 }); }, 5650, {});
  const T = new H.THREE.Group(); T.add(bigT); popup(null, null, { node: T, height: BH, x: 0, z: BIGT_Z, yaw: Math.PI, level: true, solid: 1 });
  // pines, a green-roofed hall on the left, hedges along the plaza
  for (const [x, z, i] of [[-18, -96, 2], [-13, -100, 4], [17, -98, 1], [22, -90, 5], [-24, -84, 0]]) popup(...K.pine(i), { x, z, yaw: Math.PI, scale: 1.1, solid: 1, res: 0.6 });
  const HG = new H.THREE.Group(); HG.add(standing(plan(9, 6), 3.2, { wall: wing, roof: wing }, 5660)); HG.add(standing(plan(10.4, 7.4), 0.3, { wall: eave, roof: flat('#6aaa88') }, 5661, { y: 3.2, roof: 'pyramid', roofH: 2.0 }));
  popup(null, null, { node: HG, height: 6, x: 16, z: RZ - 10, yaw: Math.PI, level: true, solid: 4 });
  const hedge = (P) => { feltBase(P, '#6a8a4a', 0.12); P.marks('dab', { color: '#4a6a32', alpha: 0.4, size: 0.08, density: 0.6 }); };
  for (const sd of [-1, 1]) { const Hh = new H.THREE.Group(); Hh.add(standing(plan(1.2, 14), 1.4, { wall: hedge, roof: hedge }, 5670)); popup(null, null, { node: Hh, height: 1.4, x: sd * 9, z: RZ - 16, yaw: 0, level: true, solid: 1 }); }
}
for (let i = 0; i < 10; i++) { rnd = P2.rng(5680 + i); K.person(5680 + i, { x: (rnd() - 0.5) * 14, z: -100 + rnd() * 20, yaw: Math.PI + (rnd() - 0.5) * 1.2 }); }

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
const CUTS = [3.0];
const at = (t) => Z0 + WALK * t;
const shot = (t) => {
  if (t < CUTS[0]) { const u = Math.min(1, t / CUTS[0]), e = u * u * (3 - 2 * u); return { tgt: [0, 8.5, RZ], azim: Math.PI + 0.08 - 0.08 * e, pitchDeg: 0 - 4 * e, dist: 84 - 30 * e, deep: true }; }
  t -= CUTS[0];
  const z = at(t), ahead = 4.5, zt = z + ahead;
  const bob = 0.035 * Math.sin(t * Math.PI * 2 * 1.8), sway = 0.03 * Math.sin(t * Math.PI * 1.8);
  const cx = PX(z) + sway, cy = EYE + bob, tx = PX(zt), ty = EYE + 0.35;
  const ox = cx - tx, oz = z - zt, oy = cy - ty, d = Math.hypot(ox, oy, oz);
  return { tgt: [tx, ty, zt], azim: Math.atan2(ox, oz), pitchDeg: Math.asin(oy / d) * 180 / Math.PI, dist: d, deep: true };
};
runFilm(H, K, { LEN, CUTS, shot, trainS, ENG: null, ENGINE_Z: 0, steam: null, life, reveal: { z0: -165, z1: 30, start: 0.0, dur: 0.7 },
  onFrame: (t) => { const n = t < CUTS[0] ? 0.5 : 0.08; if (H.camera.near !== n) { H.camera.near = n; H.camera.updateProjectionMatrix(); } } });
