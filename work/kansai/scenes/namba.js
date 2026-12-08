// Segment 9 of the Kansai film: 難波八阪神社 Namba Yasaka Shrine. In a small shrine tucked between city blocks, the great
// lion's head (the Shishiden): a dance stage built as a head twelve metres high, green with golden eyes, jaws wide open
// to swallow bad luck. A stone torii, lanterns, the little main hall, camphor trees, the city all round.
//
// PAPER SPEC
// BRIEF    the torii and the path at the bottom, the lion's head filling the middle, towers behind it.
// PALETTE  lion #2e5a3a #4a7a4a, gold #e0b040, mouth #8a1e1a, fangs #f4f0e4, stone #c8c4b8, city #d8d2c6.
// LIGHT    clear day, the key round in front so the face is lit.
// FORMAT   1080x1920, 6 s.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from '../harness.js';
import { createKansaiKit, KLIGHT, KLENS } from '../kansai-kit.js';
import { runFilm, ease } from './film.js';

const tX = () => 0, tDir = () => 0;
const LEN = 6.0, LION_Z = 18;
const H = createHarness({
  ground: '#c8c2b0', stock: '#f4efe4',
  bounds: { x0: -70, x1: 70, z0: -90, z1: 90 },
  view: { yaw: 197, pitch: 25, dist: 50, target: [0, 4, 10] },
  lens: { ao: 1.3, aoRadius: 1.4, aoTint: '#2a2a30', exposure: 0.9, contrast: 1.08, shadowLift: 0.03, ...KLENS },
  light: { ...KLIGHT, keyDir: [-0.8, 0.85, -0.3] }, roam: true, autoOpen: false, crossTurn: 40,
});
const K = createKansaiKit(H, { x: tX, dir: tDir });
const { D, JC, feltBase, popup, standing, plan, card } = K;
let rnd = P2.rng(9101);

H.printGround(({ g, ppu, X, Z, rnd: gr, washes, torn }) => {
  washes(['#c8c2b0', '#bcb6a4', '#d0cab8']);
  const rect = (x0, z0, x1, z1, col, fr = 'rgba(0,0,0,0)') => torn([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], col, fr);
  rect(-70, -26, 70, -18, '#8a8682');                                                // the street in front
  rect(-16, -18, 16, 30, '#d8ccb0', 'rgba(250,246,236,0.5)');                       // the gravel precinct
  rect(-1.8, -18, 1.8, LION_Z - 4, '#c8c0aa');                                       // the stone path
  for (let z = -17; z < LION_Z - 4; z += 1.1) rect(-1.6, z, 1.6, z + 0.9, P2.rgba('#a8a090', 0.5));
});

// ---- the lion's head: a green head on a stone plinth, its face a great printed card, jaws open -------------------------------
{ const FW = 10, FH = 10;
  const facePts = P2.fromDrawing((g) => {
    D.ell(g, 0, FH * 0.48, FW * 0.42, FH * 0.44);                                       // the head
    for (let k = 0; k < 14; k++) { const a = -0.25 + k * (Math.PI + 0.5) / 13, r = FW * 0.42; D.poly(g, [[Math.cos(a) * r * 0.9, FH * 0.48 + Math.sin(a) * FH * 0.4], [Math.cos(a + 0.12) * r * 1.13, FH * 0.48 + Math.sin(a + 0.12) * FH * 0.48], [Math.cos(a + 0.24) * r * 0.9, FH * 0.48 + Math.sin(a + 0.24) * FH * 0.4]]); }   // mane points
    D.rect(g, -FW * 0.4, 0, FW * 0.8, FH * 0.3);                                          // the jaw down to the plinth
  }, { w: FW * 1.05, h: FH, name: 'lion face' });
  const SAGE = '#9caa98', SAGE_D = '#7a8a78', GOLD = '#d8a04a';
  const faceP = (P) => { const { box } = P; feltBase(P, SAGE, 0.08); P.marks('dab', { color: '#8a9888', alpha: 0.35, size: 0.04, density: 0.7 });
    const swirl = (g, cx, cy, r, turns, dir = 1) => { g.beginPath(); for (let k = 0; k <= 60; k++) { const t = k / 60, a = dir * t * turns * Math.PI * 2, rr = r * (1 - t * 0.85); g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.stroke(); };
    P.layer((g) => { g.strokeStyle = SAGE_D; g.lineWidth = 0.2; g.lineCap = 'round';
      for (let k = 0; k < 9; k++) { const a = 0.35 + k * (Math.PI - 0.7) / 8, cx = Math.cos(a) * FW * 0.34, cy = FH * 0.52 + Math.sin(a) * FH * 0.36; swirl(g, cx, cy, 0.75, 1.3, k < 4.5 ? 1 : -1); }   // the curls of the mane
      for (const sd of [-1, 1]) { swirl(g, sd * 1.25, FH * 0.79, 0.7, 1.4, sd); g.beginPath(); g.moveTo(sd * 0.6, FH * 0.86); g.quadraticCurveTo(sd * 2.6, FH * 0.92, sd * 3.6, FH * 0.76); g.stroke(); }   // the brows, curling in
      for (const sd of [-1, 1]) { g.beginPath(); g.arc(sd * 2.3, FH * 0.45, 1.3, sd > 0 ? -0.3 : Math.PI - 1.2, sd > 0 ? 1.2 : Math.PI + 0.3); g.stroke(); }   // the cheeks
    }, SAGE_D, { lip: 0.4 });
    P.layer((g) => { g.fillStyle = '#aebaa8'; g.beginPath(); g.ellipse(0, FH * 0.5, 1.75, 1.0, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(0, FH * 0.585, 0.7, 0.9, 0, 0, 7); g.fill(); g.strokeStyle = SAGE_D; g.lineWidth = 0.18; g.beginPath(); g.ellipse(0, FH * 0.5, 1.75, 1.0, 0, Math.PI * 0.9, Math.PI * 2.1); g.stroke(); }, '#aebaa8', { lip: 0.7 });   // the great nose
    P.layer((g) => { for (const sd of [-1, 1]) { const ex = sd * 2.15, ey = FH * 0.665;   // the great eyes: copper, a red rim, a black pupil
        g.fillStyle = '#c83a30'; g.beginPath(); g.ellipse(ex, ey, 1.42, 1.1, 0, 0, 7); g.fill();
        g.fillStyle = '#e8a46e'; g.beginPath(); g.ellipse(ex, ey, 1.22, 0.92, 0, 0, 7); g.fill(); } }, '#e8a46e', { lip: 0.6 });
    P.layer((g) => { for (const sd of [-1, 1]) { g.fillStyle = '#1a1612'; g.beginPath(); g.arc(sd * 2.05, FH * 0.66, 0.36, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(sd * 2.05 + 0.12, FH * 0.675, 0.09, 0, 7); g.fill(); }
      g.fillStyle = '#5a4a3a'; for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(sd * 0.75, FH * 0.47, 0.42, 0.18, sd * 0.4, 0, 7); g.fill(); } }, '#1a1612', { lip: 0.4 });   // pupils, nostrils
    // the open mouth, the stage inside it
    const M = { x0: -3.9, x1: 3.9, y0: FH * 0.06, y1: FH * 0.37 };
    P.layer((g) => { g.fillStyle = '#2a2420'; g.fillRect(M.x0, M.y0, M.x1 - M.x0, M.y1 - M.y0); }, '#2a2420', { lip: 0.5 });
    P.layer((g) => { g.fillStyle = '#f2eee4'; for (const sd of [-1, 1]) g.fillRect(sd > 0 ? 1.4 : -3.4, M.y0 + 0.9, 2.0, 1.6);   // white curtains with black crests
      g.fillStyle = '#8a1e1a'; g.fillRect(M.x0, M.y0, M.x1 - M.x0, 0.35); }, '#f2eee4', { lip: 0.4 });
    P.layer((g) => { g.strokeStyle = '#1a1a1a'; g.lineWidth = 0.14; for (const sd of [-1, 1]) { const cx = sd * 2.4; g.beginPath(); g.arc(cx, M.y0 + 1.7, 0.5, 0, 7); g.stroke(); for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(cx - 0.5 + k * 0.2, M.y0 + 1.3); g.lineTo(cx - 0.5 + k * 0.2, M.y0 + 2.1); g.stroke(); } }
      g.fillStyle = GOLD; g.fillRect(-0.9, M.y0 + 0.35, 1.8, 1.9); g.fillStyle = '#3a2a1a'; g.fillRect(-0.6, M.y0 + 0.6, 1.2, 1.2);   // the gilded shrine in the middle
      g.fillStyle = '#c8a050'; for (let k = 0; k < 9; k++) { const x = -3.4 + k * 0.85; g.fillRect(x - 0.05, M.y1 - 0.7, 0.1, 0.5); g.beginPath(); g.ellipse(x, M.y1 - 0.85, 0.16, 0.24, 0, 0, 7); g.fill(); } }, '#1a1a1a', { lip: 0.3 });   // the hanging lanterns
    // the golden fangs: two great ones at the corners, two between, a row of teeth along the lip
    P.layer((g) => { g.fillStyle = GOLD;
      for (const [x, w, l] of [[-3.7, 0.9, 1.5], [3.7, 0.9, 1.5], [-1.5, 0.7, 1.0], [1.5, 0.7, 1.0]]) { g.beginPath(); g.moveTo(x - w / 2, M.y1); g.quadraticCurveTo(x - w * 0.1, M.y1 - l * 0.5, x + (x > 0 ? 0.15 : -0.15), M.y1 - l); g.quadraticCurveTo(x + w * 0.2, M.y1 - l * 0.4, x + w / 2, M.y1); g.closePath(); g.fill(); }
      for (let k = 0; k < 10; k++) g.fillRect(-3.0 + k * 0.62, M.y1 - 0.32, 0.5, 0.32);
      for (const sd of [-1, 1]) { const x = sd * 3.6; g.beginPath(); g.moveTo(x - 0.4, M.y0); g.quadraticCurveTo(x, M.y0 + 0.6, x + sd * 0.1, M.y0 + 1.2); g.quadraticCurveTo(x + 0.25, M.y0 + 0.5, x + 0.4, M.y0); g.closePath(); g.fill(); }   // the lower fangs
    }, GOLD, { lip: 0.6 });
    P.innerShade('#3a4a3a', { alpha: 0.26, blurPx: 10 }); };
  const green = (P) => { feltBase(P, SAGE, 0.08); P.marks('dab', { color: SAGE_D, alpha: 0.35, size: 0.05, density: 0.6 }); P.innerShade('#2a3a2a', { alpha: 0.28, blurPx: 8 }); };
  const stone = (P) => { feltBase(P, '#c8c4b8', 0.08); P.marks('dab', { color: '#8a867a', alpha: 0.4, size: 0.05, density: 0.6 }); P.innerShade('#2a2a26', { alpha: 0.26, blurPx: 6 }); };
  const G = new H.THREE.Group();
  G.add(standing(plan(11, 9), 1.2, { wall: stone, roof: stone }, 9200));
  G.add(standing(P2.shape.ngon(12, 3.4), 7.4, { wall: green, roof: green }, 9201, { y: 1.2, roof: 'pyramid', roofH: 1.2 }));
  G.add(card(facePts, faceP, 9202, { y: 1.2, z: -3.3, ry: Math.PI }));
  G.add(standing(plan(9.6, 3.0), 0.9, { wall: green, roof: green }, 9203, { y: 0.3, z: -4.6 }));   // the lower jaw, reaching forward as a platform
  const gold = (P) => { feltBase(P, GOLD, 0.06); P.innerShade('#5a3a10', { alpha: 0.3, blurPx: 3 }); };
  for (const sd of [-1, 1]) G.add(standing(P2.shape.ngon(8, 0.45), 0.01, { wall: gold, roof: gold }, 9204, { x: sd * 4.3, y: 1.2, z: -5.6, roof: 'pyramid', roofH: 1.1 }));
  popup(null, null, { node: G, height: 11.5, x: 0, z: LION_Z, yaw: 0, level: true, solid: 8 });
}

// ---- the precinct: a stone torii at the street, lanterns down the path, the main hall to the right, camphors ----------------
{ const stoneT = (P) => { feltBase(P, '#c8c4b8', 0.08); P.marks('dab', { color: '#8a867a', alpha: 0.4, size: 0.05, density: 0.6 }); P.innerShade('#2a2a26', { alpha: 0.28, blurPx: 5 }); };
  const t = popup(K.toriiPts(6, 6), stoneT, { x: 0, z: -17, yaw: Math.PI, solid: 0.5 });
  // the shimenawa: a thick straw rope sagging across under the tie beam, tassels and white zigzag papers hanging from it
  const ropePts = P2.fromDrawing((g) => { const pts = []; for (let k = 0; k <= 20; k++) { const x = -2.2 + k * 0.22; pts.push([x, 4.0 - 0.45 * Math.sin(Math.PI * k / 20)]); } for (let k = 20; k >= 0; k--) { const x = -2.2 + k * 0.22; pts.push([x, 4.0 - 0.45 * Math.sin(Math.PI * k / 20) + 0.26]); } D.poly(g, pts);
    for (const x of [-1.5, -0.5, 0.5, 1.5]) { const y = 4.0 - 0.45 * Math.sin(Math.PI * (x + 2.2) / 4.4); D.poly(g, [[x - 0.12, y], [x + 0.12, y], [x + 0.18, y - 0.25], [x - 0.06, y - 0.25], [x + 0.12, y - 0.5], [x - 0.12, y - 0.5], [x + 0.02, y - 0.75], [x - 0.2, y - 0.5], [x - 0.02, y - 0.5], [x - 0.2, y - 0.25]]); }
    for (const x of [-1.0, 0, 1.0]) { const y = 4.0 - 0.45 * Math.sin(Math.PI * (x + 2.2) / 4.4); D.rect(g, x - 0.07, y - 0.45, 0.14, 0.45); } }, { w: 4.8, h: 4.5, name: 'shimenawa' });
  const ropeP = (P) => { const { box } = P; feltBase(P, '#c8a868', 0.08); P.layer((g) => { g.strokeStyle = '#a8884a'; g.lineWidth = 0.05; for (let x = -2.2; x < 2.2; x += 0.16) { g.beginPath(); g.moveTo(x, box.y0 + 3.4); g.lineTo(x + 0.12, box.y1); g.stroke(); } }, '#a8884a', { lip: 0.3 });
    P.layer((g) => { g.fillStyle = '#f6f4ee'; for (const x of [-1.5, -0.5, 0.5, 1.5]) { const y = 4.0 - 0.45 * Math.sin(Math.PI * (x + 2.2) / 4.4); g.beginPath(); [[x - 0.12, y], [x + 0.12, y], [x + 0.18, y - 0.25], [x - 0.06, y - 0.25], [x + 0.12, y - 0.5], [x - 0.12, y - 0.5], [x + 0.02, y - 0.75], [x - 0.2, y - 0.5], [x - 0.02, y - 0.5], [x - 0.2, y - 0.25]].forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath(); g.fill(); } }, '#f6f4ee', { lip: 0.4 }); };
  const rope = popup(ropePts, ropeP, { x: 0, z: -17.25, yaw: Math.PI, solid: 0 });
  // the low stone fences either side of the torii, a stone pillar carved with the shrine's name
  const fenceP = (P) => { const { box } = P; feltBase(P, '#b8b4a8', 0.08); P.layer((g) => { g.fillStyle = '#8a867c'; for (let x = box.x0; x < box.x1; x += 1.1) g.fillRect(x, box.y0, 0.08, box.h); g.fillRect(box.x0 - 1, box.y0 + box.h * 0.45, box.w + 2, 0.08); }, '#8a867c', { lip: 0.3 }); P.innerShade('#2a2a26', { alpha: 0.26, blurPx: 5 }); };
  for (const sd of [-1, 1]) { const F = new H.THREE.Group(); F.add(standing(plan(11, 0.7), 1.0, { wall: stoneT, roof: stoneT }, 9310)); F.add(standing(plan(11, 0.4), 1.2, { wall: fenceP, roof: stoneT }, 9311, { y: 1.0 })); for (let k = 0; k <= 5; k++) F.add(standing(plan(0.5, 0.5), 2.5, { wall: stoneT, roof: stoneT }, 9312, { x: -5.5 + k * 2.2 })); popup(null, null, { node: F, height: 2.6, x: sd * 8.6, z: -17, yaw: 0, level: true, solid: 1 }); }
  const pillar = new H.THREE.Group(); pillar.add(standing(plan(0.8, 0.8), 3.6, { wall: stoneT, roof: stoneT }, 9320, { roof: 'pyramid', roofH: 0.3 }));
  pillar.add(card(P2.fromDrawing((g) => D.rect(g, -0.35, 0, 0.7, 3.2), { w: 0.8, h: 3.3, name: 'carved' }), (P) => { const { box } = P; stoneT(P); const t = [...'難波八阪神社'], fs = Math.min(0.55, box.h * 0.9 / t.length); P.layer((g) => t.forEach((ch, i) => K.text(g, ch, 0, box.y1 - 0.15 - fs * (i + 0.5), fs, '#3a3a36')), '#3a3a36', { lip: 0.3 }); }, 9321, { y: 0.2, z: -0.42, ry: Math.PI }));
  popup(null, null, { node: pillar, height: 3.9, x: 3.4, z: -17.6, yaw: 0, level: true, solid: 0.4 });
  // stone lanterns (tōrō) in pairs along the path
  const toro = () => { const T = new H.THREE.Group();
    T.add(standing(P2.shape.ngon(6, 0.55), 0.3, { wall: stoneT, roof: stoneT }, 9330));
    T.add(standing(P2.shape.ngon(8, 0.2), 1.4, { wall: stoneT, roof: stoneT }, 9331, { y: 0.3 }));
    T.add(standing(P2.shape.ngon(6, 0.5), 0.2, { wall: stoneT, roof: stoneT }, 9332, { y: 1.7 }));
    T.add(standing(P2.shape.ngon(6, 0.38), 0.55, { wall: (P) => { stoneT(P); P.layer((g) => { g.fillStyle = '#2a2a26'; g.fillRect(P.box.x0 + P.box.w * 0.3, P.box.y0 + P.box.h * 0.2, P.box.w * 0.4, P.box.h * 0.6); }, '#2a2a26', { lip: 0.3 }); }, roof: stoneT }, 9333, { y: 1.9 }));
    T.add(standing(P2.shape.ngon(6, 0.75), 0.12, { wall: stoneT, roof: stoneT }, 9334, { y: 2.45, roof: 'pyramid', roofH: 0.45 }));
    T.add(standing(P2.shape.ngon(8, 0.12), 0.25, { wall: stoneT, roof: stoneT }, 9335, { y: 3.0 })); return T; };
  for (const z of [-11, -3, 6]) for (const sd of [-1, 1]) popup(null, null, { node: toro(), height: 3.3, x: sd * 3.6, z, yaw: 0, level: true, solid: 0.6 });
  const wood = (P) => { feltBase(P, JC.wood, 0.08); P.innerShade('#1e140c', { alpha: 0.28, blurPx: 4 }); };
  const hall = new H.THREE.Group();
  hall.add(standing(plan(8, 6), 3.2, { wall: K.paintMachiya(9400), roof: wood }, 9401, { y: 0.8 }));
  hall.add(standing(plan(8.5, 6.5), 0.8, { wall: stoneT, roof: stoneT }, 9402));
  hall.add(standing(plan(10.5, 8.5), 0.4, { wall: K.paintKawara, roof: K.paintKawara }, 9403, { y: 4.0, roof: 'pyramid', roofH: 2.6 }));
  popup(null, null, { node: hall, height: 7, x: 12, z: 10, yaw: -0.35, level: true, solid: 4 });
  K.jpSign('難波八阪神社', 'なんばやさかじんじゃ', 'Namba Yasaka Shrine', -6.2, -14, { yaw: Math.PI + 0.3, scale: 0.8, stripe: JC.vermDeep });
  for (const [x, z] of [[-11, -8], [-12, 6], [11, -6], [-10, 22], [10, 26], [-14, -14], [14, -14]]) { rnd = P2.rng(9500 + x * 3 + z); const [pts, paint] = K.greenTree(Math.floor(rnd() * 6)); K.STANDING.push(popup(pts, paint, { x, z, yaw: Math.PI, scale: 1.2 + rnd() * 0.3, solid: 1.5, res: 0.6 })); }
  for (let i = 0; i < 10; i++) { rnd = P2.rng(9600 + i); K.person(9600 + i, { x: (rnd() - 0.5) * 10, z: -14 + rnd() * 26, yaw: Math.PI + (rnd() - 0.5) * 0.8 }); }
}

// ---- the city round the shrine: tall blocks on three sides, shops along the street ------------------------------------------------
let bk = 0;
for (let x = -66; x < 66; x += 7) for (let z = -84; z < 86; z += 7) {
  rnd = P2.rng(9700 + bk++);
  if (x > -19 && x < 19 && z > -30 && z < 34) continue;
  if (z > -30 && z < -15) continue;
  if (rnd() < 0.2) continue;
  const h = 4 + rnd() * (z > 30 ? 16 : 9);
  popup(null, null, { node: K.block(9800 + bk, { w: 5.5, d: 5.5, h, col: ['#e2dcd0', '#d2ccc0', '#c8c2b6', '#ece6da'][bk % 4] }), height: h, x, z, yaw: 0, level: true, res: 0.6 });
}

const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 4, seed: 92, wind: [0.3, 0.2], box: { w: 40, d: 34, h: 14 } });
life.flock({ size: 5, every: 6, height: 16, colors: ['#3a3040', '#4a3a44'] });

const trainS = () => 0;
const CUTS = [3.0];
const shot = (t) => {
  if (t < CUTS[0]) { const u = ease(0, CUTS[0], t); return { tgt: [0, 5 + 1 * u, 2 + 6 * u], azim: Math.PI + 0.12, pitchDeg: 16 - 4 * u, dist: 56 - 10 * u, deep: true }; }
  const u = ease(CUTS[0], LEN, t); return { tgt: [0, 6.0, LION_Z - 3], azim: Math.PI - 0.3 + 0.16 * u, pitchDeg: 5 + 3 * u, dist: 36 - 3 * u, deep: true };
};
runFilm(H, K, { LEN, CUTS, shot, trainS, ENG: null, ENGINE_Z: 0, steam: null, life, reveal: { z0: -40, z1: 80, start: 0.0, dur: 1.4 } });
