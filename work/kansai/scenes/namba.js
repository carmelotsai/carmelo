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
    for (const s of [-1, 1]) D.poly(g, [[s * FW * 0.22, FH * 0.86], [s * FW * 0.42, FH * 0.99], [s * FW * 0.38, FH * 0.7]]);   // ears
    for (let k = 0; k < 14; k++) { const a = -0.25 + k * (Math.PI + 0.5) / 13, r = FW * 0.42; D.poly(g, [[Math.cos(a) * r * 0.9, FH * 0.48 + Math.sin(a) * FH * 0.4], [Math.cos(a + 0.12) * r * 1.13, FH * 0.48 + Math.sin(a + 0.12) * FH * 0.48], [Math.cos(a + 0.24) * r * 0.9, FH * 0.48 + Math.sin(a + 0.24) * FH * 0.4]]); }   // mane points
    D.rect(g, -FW * 0.4, 0, FW * 0.8, FH * 0.3);                                          // the jaw down to the plinth
  }, { w: FW * 1.05, h: FH, name: 'lion face' });
  const faceP = (P) => { const { box } = P; feltBase(P, '#2e5a3a', 0.1);
    P.layer((g) => { g.strokeStyle = '#4a7a4a'; g.lineWidth = 0.22; for (let k = 0; k < 22; k++) { const a = k * 0.29, r = FW * 0.36; const cx = Math.cos(a) * r, cy = FH * 0.5 + Math.sin(a) * FH * 0.38; g.beginPath(); g.arc(cx, cy, 0.5, 0, 5); g.stroke(); } }, '#4a7a4a', { lip: 0.4 });   // curls of the mane
    P.layer((g) => { g.fillStyle = '#e0b040';
      for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 1.9, FH * 0.66, 1.15, 0, 7); g.fill(); g.beginPath(); g.ellipse(s * 2.0, FH * 0.8, 1.5, 0.35, s * -0.25, 0, 7); g.fill(); }   // eyes and brows
      g.beginPath(); g.ellipse(0, FH * 0.5, 1.2, 0.85, 0, 0, 7); g.fill();               // the nose
    }, '#e0b040', { lip: 0.6 });
    P.layer((g) => { g.fillStyle = '#1a1a14'; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 1.8, FH * 0.64, 0.5, 0, 7); g.fill(); } g.fillStyle = '#8a1e1a'; g.beginPath(); g.ellipse(-0.45, FH * 0.49, 0.25, 0.2, 0, 0, 7); g.ellipse(0.45, FH * 0.49, 0.25, 0.2, 0, 0, 7); g.fill(); }, '#1a1a14', { lip: 0.5 });
    P.layer((g) => { g.fillStyle = '#8a1e1a'; g.beginPath(); g.moveTo(-3.3, FH * 0.4); g.quadraticCurveTo(0, FH * 0.46, 3.3, FH * 0.4); g.lineTo(3.0, FH * 0.08); g.quadraticCurveTo(0, FH * 0.03, -3.0, FH * 0.08); g.closePath(); g.fill(); }, '#8a1e1a', { lip: 0.6 });   // the open mouth
    P.layer((g) => { g.fillStyle = '#4a0e0c'; g.fillRect(-2.2, FH * 0.1, 4.4, FH * 0.24); }, '#4a0e0c', { lip: 0.3 });   // the stage inside, in shadow
    P.layer((g) => { g.fillStyle = '#f4f0e4'; for (let k = 0; k < 8; k++) { const x = -2.8 + k * 0.8; g.beginPath(); g.moveTo(x, FH * 0.42); g.lineTo(x + 0.7, FH * 0.42); g.lineTo(x + 0.35, FH * (k === 0 || k === 7 ? 0.3 : 0.36)); g.closePath(); g.fill(); g.beginPath(); g.moveTo(x, FH * 0.07); g.lineTo(x + 0.7, FH * 0.07); g.lineTo(x + 0.35, FH * (k === 0 || k === 7 ? 0.19 : 0.13)); g.closePath(); g.fill(); } }, '#f4f0e4', { lip: 0.4 });
    P.innerShade('#0e1e12', { alpha: 0.3, blurPx: 10 }); };
  const green = (P) => { feltBase(P, '#2e5a3a', 0.1); P.marks('dab', { color: '#4a7a4a', alpha: 0.4, size: 0.1, density: 0.5 }); P.innerShade('#0e1e12', { alpha: 0.3, blurPx: 8 }); };
  const stone = (P) => { feltBase(P, '#c8c4b8', 0.08); P.marks('dab', { color: '#8a867a', alpha: 0.4, size: 0.05, density: 0.6 }); P.innerShade('#2a2a26', { alpha: 0.26, blurPx: 6 }); };
  const G = new H.THREE.Group();
  G.add(standing(plan(11, 9), 1.2, { wall: stone, roof: stone }, 9200));
  G.add(standing(plan(8.4, 6.5), 8.6, { wall: green, roof: green }, 9201, { y: 1.2 }));
  G.add(card(facePts, faceP, 9202, { y: 1.2, z: -3.3, ry: Math.PI }));
  for (const s of [-1, 1]) G.add(standing(plan(0.8, 0.8), 2.6, { wall: stone, roof: stone }, 9203, { x: s * 4.6, z: -4.2 }));   // lantern posts each side
  popup(null, null, { node: G, height: 11.5, x: 0, z: LION_Z, yaw: 0, level: true, solid: 8 });
}

// ---- the precinct: a stone torii at the street, lanterns down the path, the main hall to the right, camphors ----------------
{ const stoneT = (P) => { feltBase(P, '#c8c4b8', 0.08); P.marks('dab', { color: '#8a867a', alpha: 0.4, size: 0.05, density: 0.6 }); P.innerShade('#2a2a26', { alpha: 0.28, blurPx: 5 }); };
  const t = popup(K.toriiPts(6, 6), stoneT, { x: 0, z: -17, yaw: Math.PI, solid: 0.5 });
  const lanternP = (P) => { const { box } = P; feltBase(P, '#f0e8d8', 0.06); P.layer((g) => { g.fillStyle = '#d8402e'; g.fillRect(box.x0 - 1, box.y0 + box.h * 0.3, box.w + 2, box.h * 0.4); g.fillStyle = '#1a1a1a'; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.1 + 1); g.fillRect(box.x0 - 1, box.y1 - box.h * 0.1, box.w + 2, box.h * 0.1 + 1); }, '#d8402e', { lip: 0.4 }); };
  const wood = (P) => { feltBase(P, JC.wood, 0.08); P.innerShade('#1e140c', { alpha: 0.28, blurPx: 4 }); };
  for (const s of [-1, 1]) {   // a frame of hanging lanterns either side of the path
    const G = new H.THREE.Group();
    G.add(standing(plan(0.25, 22), 0.25, { wall: wood, roof: wood }, 9300, { y: 3.2 }));
    for (let z = -10; z <= 10; z += 4) G.add(standing(plan(0.25, 0.25), 3.2, { wall: wood, roof: wood }, 9301, { z }));
    for (let z = -9; z <= 9; z += 1.5) G.add(standing(P2.shape.ngon(10, 0.32), 0.7, { wall: lanternP, roof: lanternP }, 9302, { y: 2.3, z }));
    popup(null, null, { node: G, height: 3.5, x: s * 3.6, z: 0, yaw: 0, level: true });
  }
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
  const u = ease(CUTS[0], LEN, t); return { tgt: [0, 6.5, LION_Z - 2], azim: Math.PI - 0.32 + 0.16 * u, pitchDeg: 4 + 3 * u, dist: 27 - 3 * u, deep: true };
};
runFilm(H, K, { LEN, CUTS, shot, trainS, ENG: null, ENGINE_Z: 0, steam: null, life, reveal: { z0: -40, z1: 80, start: 0.0, dur: 1.4 } });
