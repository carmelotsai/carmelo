// Segment 8 of the Kansai film: 道頓堀 Dōtonbori at night. Up the canal between walls of neon: the giant board of a
// runner crossing the finish line with his arms up (a generic runner, no brand), Ebisu bridge full of people, red
// lanterns along the river walk, a cruise boat sliding by, every sign doubled in the black water.
//
// PAPER SPEC
// BRIEF    the canal up the frame, neon walls both sides, the runner board on the left over the bridge.
// PALETTE  water #121a36, neon #ff4a6a #ffd04a #4ad8ff #6aff8a #ff8a2a, board blue #1a5ad8, lantern #e8402e.
// LIGHT    night: the template's moon set, the signs lit.
// FORMAT   1080x1920, 6 s.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness, MOODS } from '../harness.js';
import { createKansaiKit, KLIGHT } from '../kansai-kit.js';
import { runFilm, ease } from './film.js';

const tX = () => 0, tDir = () => 0;
const LEN = 6.0, CW = 5.5, WALK = 3.0, WH = 1.1, BRIDGE_Z = 21, BOARD = [CW + WALK + 0.06, 28.5];   // WH: the river walk stands this far above the water
const NIGHT = { ...MOODS.night, glow: 1.9, lamp: 5.5, post: { ...MOODS.night.post, hazeAmount: 0.6, hazeStart: 30, hazeEnd: 90, saturation: 1.18 } };
const H = createHarness({
  ground: '#3a3a44', stock: '#f4efe4',
  bounds: { x0: -60, x1: 60, z0: -80, z1: 90 },
  view: { yaw: 197, pitch: 20, dist: 50, target: [0, 4, 0] },
  lens: { ao: 1.2, aoRadius: 1.4, aoTint: '#10121e', exposure: 0.95, contrast: 1.08, shadowLift: 0.04 },
  light: KLIGHT, moods: { ...MOODS, night2: NIGHT }, mood: 'night2', roam: true, autoOpen: false, crossTurn: 40,
});
const K = createKansaiKit(H, { x: tX, dir: tDir });
const { D, JC, feltBase, popup, standing, plan, card } = K;
let rnd = P2.rng(8101);
const NEON = ['#ff4a6a', '#ffd04a', '#4ad8ff', '#6aff8a', '#ff8a2a', '#ff6ad8'];

H.printGround(({ g, ppu, X, Z, rnd: gr, washes, torn }) => {
  washes(['#3a3a44', '#34343e', '#40404a']);
  const rect = (x0, z0, x1, z1, col, fr = 'rgba(0,0,0,0)') => torn([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], col, fr);
  rect(-CW - 3, -80, -CW, 90, '#6a645a'); rect(CW, -80, CW + 3, 90, '#6a645a');      // the river walks
  rect(-CW, -80, CW, 90, '#121a36');
  // the neon doubled in the water: long soft streaks of colour under each bank
  for (let k = 0; k < 260; k++) { const s = gr() < 0.5 ? -1 : 1, x = s * (CW - 0.4 - gr() * 2.2), z = -70 + gr() * 155, l = (1 + gr() * 3) * ppu; g.strokeStyle = P2.rgba(NEON[k % NEON.length], 0.55); g.lineWidth = (0.12 + gr() * 0.2) * ppu; g.beginPath(); g.moveTo(X(x), Z(z) - l / 2); g.lineTo(X(x), Z(z) + l / 2); g.stroke(); }
  for (let k = 0; k < 160; k++) { const x = (gr() - 0.5) * 2 * CW, z = -70 + gr() * 155, l = (0.4 + gr()) * ppu; g.strokeStyle = P2.rgba('#8aa0d8', 0.3); g.lineWidth = 0.08 * ppu; g.beginPath(); g.moveTo(X(x) - l / 2, Z(z)); g.lineTo(X(x) + l / 2, Z(z)); g.stroke(); }
  for (let k = 0; k < 40; k++) { const z = BOARD[1] - 3 + gr() * 6, x = CW - 0.3 - gr() * 4, l = (1.2 + gr() * 2.5) * ppu; g.strokeStyle = P2.rgba(['#4a8aff', '#ffffff'][k % 2], 0.5); g.lineWidth = 0.18 * ppu; g.beginPath(); g.moveTo(X(x), Z(z) - l / 2); g.lineTo(X(x), Z(z) + l / 2); g.stroke(); }
});

// ---- a neon sign: a coloured panel, its letters or bars lit -----------------------------------------------------------------
const neonPanel = (txt, base, lit, { vertical = false, bars = false } = {}) => (P) => { const { box } = P; feltBase(P, base, 0.05);
  const draw = (g) => {
    if (bars) { for (let y = box.y0 + box.h * 0.1; y < box.y1 - box.h * 0.1; y += box.h * 0.16) g.fillRect(box.x0 + box.w * 0.1, y, box.w * 0.8, box.h * 0.07); g.lineWidth = 0.12; g.strokeRect(box.x0 + 0.15, box.y0 + 0.15, box.w - 0.3, box.h - 0.3); return; }
    const chars = [...txt], n = chars.length;
    if (vertical) { const fs = Math.min(box.w * 0.78, box.h * 0.86 / n); chars.forEach((ch, i) => K.text(g, ch, 0, box.y1 - box.h * 0.07 - fs * (i + 0.5), fs, g.fillStyle)); }
    else { const fs = Math.min(box.h * 0.6, box.w * 0.86 / n); K.text(g, txt, 0, box.y0 + box.h * 0.5, fs, g.fillStyle); }
    g.lineWidth = 0.1; g.strokeRect(box.x0 + 0.12, box.y0 + 0.12, box.w - 0.24, box.h - 0.24); };
  P.layer((g) => { g.fillStyle = g.strokeStyle = lit; draw(g); }, lit, { lip: 0.4 });
  P.glow((g) => { g.fillStyle = g.strokeStyle = lit; draw(g); });
};
const rectPts = (w, h) => P2.fromDrawing((g) => D.rect(g, -w / 2, 0, w, h), { w: w + 0.2, h: h + 0.1, name: 'panel' });
const sign = (txt, base, lit, w, h, x, y, z, yaw, opts = {}) => { const p = popup(rectPts(w, h), neonPanel(txt, base, lit, opts), { x, z, yaw, solid: 0.1, res: 0.8 }); p.group.position.y += y; H.glowing(p.group); return p; };

// ---- the buildings along both banks, each face hung with signs toward the canal ----------------------------------------------
const WORDS = ['道頓堀', 'たこ焼', 'ラーメン', '大阪', '串カツ', 'お好み焼', '居酒屋', 'カラオケ', 'すし', '肉', '酒', '湯'];
let wk = 0;
for (const side of [-1, 1]) for (let i = 0; i < 12; i++) {
  rnd = P2.rng(8200 + i * 2 + (side > 0 ? 1 : 0));
  const z = -64 + i * 12, w = 10 + rnd() * 2, x = side * (CW + 3 + 4.5); let h = 10 + rnd() * 10;
  if (side > 0 && Math.abs(z - BOARD[1]) < 13) continue;                              // the runner board's own building stands here
  if (side < 0 && z > 4 && z < 36) continue;                                          // room on the far bank for the camera looking back at the board
  if (side > 0 && z < BOARD[1] && z > BOARD[1] - 26) h = 4.5;
  popup(null, null, { node: K.block(8200 + i * 2 + (side > 0 ? 1 : 0), { w: 9, d: w, h, col: ['#5a5a62', '#6a6460', '#4e4e58', '#625a5a'][i % 4] }), height: h, x, z, yaw: 0, level: true, res: 0.6 });
  const face = x - side * 4.6, yaw = side > 0 ? -Math.PI / 2 : Math.PI / 2;
  if (side > 0 && Math.abs(z - BOARD[1]) < 14) continue;   // keep the runner board clear
  // a big horizontal board, a vertical name sign, a small one
  sign(WORDS[wk++ % WORDS.length], '#1a1a24', NEON[(i + (side > 0 ? 2 : 0)) % NEON.length], w * 0.7, 2.4, face, 3 + rnd() * 3, z + (rnd() - 0.5) * 2, yaw);
  sign(WORDS[wk++ % WORDS.length], '#14141c', NEON[(i + 3) % NEON.length], 1.3, 5.5, face - side * 1.0, 6.5 + rnd() * 2, z - w * 0.32, Math.PI, { vertical: true });
  if (rnd() < 0.6) sign('', '#20202a', NEON[(i + 1) % NEON.length], w * 0.5, 3, face, h * 0.62, z + 1, yaw, { bars: true });
  H.lamp(face - side * 1.5, 4, z, 1, 12);
}

// ---- the runner board, after the real one on the south bank: a white top panel, the runner in white singlet and shorts with
// his arms flung up and one knee lifted, a red sun behind him, a star, clouds on the horizon, a running track's lanes rushing
// toward us. No brand lettering. Other big boards flank it on the same facade, the river walk at its foot.
{ const W = 6.6, Hh = 11.0, TOP = 1.7, Y0 = WH + 5.2;
  const boardDraw = (g, box) => {
    const pw = box.w, ph = box.h - TOP, X = (u) => box.x0 + pw * (0.5 + u), Y = (v) => box.y0 + ph * v;
    // the sky, deep blue above
    let gr = g.createLinearGradient(0, Y(1), 0, Y(0.42)); gr.addColorStop(0, '#0e3a9a'); gr.addColorStop(1, '#3a8ae0'); g.fillStyle = gr; g.fillRect(box.x0, Y(0.42), pw, ph * 0.58);
    // the red sun
    g.fillStyle = '#d8202a'; g.beginPath(); g.arc(X(0), Y(0.55), pw * 0.27, 0, 7); g.fill();
    // the track: pale blue lanes rushing out of the horizon
    gr = g.createLinearGradient(0, Y(0.44), 0, Y(0)); gr.addColorStop(0, '#5aa8f0'); gr.addColorStop(1, '#1a5ac8'); g.fillStyle = gr; g.fillRect(box.x0, Y(0), pw, ph * 0.44);
    g.strokeStyle = 'rgba(235,245,255,0.85)'; g.lineWidth = 0.07; for (let k = -6; k <= 6; k++) { g.beginPath(); g.moveTo(X(k * 0.012), Y(0.44)); g.lineTo(X(k * 0.16), Y(0)); g.stroke(); }
    // clouds along the horizon, over the sun's foot
    g.fillStyle = '#f4f8fc'; for (const [u, v, r] of [[-0.42, 0.45, 0.07], [-0.3, 0.46, 0.08], [-0.17, 0.445, 0.06], [-0.05, 0.45, 0.07], [0.08, 0.455, 0.08], [0.22, 0.445, 0.06], [0.34, 0.46, 0.08], [0.46, 0.45, 0.06]]) { g.beginPath(); g.ellipse(X(u), Y(v), pw * r * 1.4, ph * r * 0.45, 0, 0, 7); g.fill(); }
    g.fillRect(box.x0, Y(0.425), pw, ph * 0.025);
    // the star, upper right
    g.fillStyle = '#ffffff'; const sx = X(0.18), sy = Y(0.86), sr = pw * 0.07; g.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, r = k % 2 ? sr * 0.22 : sr; g.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r); } g.closePath(); g.fill();
    // the runner: drawn twice, a dark outline then the white figure over it
    const fig = (lw) => {
      g.lineCap = 'round'; g.lineJoin = 'round';
      const L = (pts, w) => { g.lineWidth = w + lw; g.beginPath(); pts.forEach(([u, v], i) => (i ? g.lineTo(X(u), Y(v)) : g.moveTo(X(u), Y(v)))); g.stroke(); };
      L([[-0.09, 0.77], [-0.25, 0.86], [-0.41, 0.95]], pw * 0.055);                 // arms flung up and out
      L([[0.09, 0.77], [0.24, 0.86], [0.38, 0.94]], pw * 0.055);
      L([[-0.035, 0.41], [-0.06, 0.25], [-0.045, 0.06]], pw * 0.065);              // the standing leg
      L([[0.04, 0.41], [0.075, 0.33], [0.055, 0.23]], pw * 0.07);                  // the lifted knee, its shin hanging
      L([[0, 0.83], [0, 0.79]], pw * 0.05);                                       // the neck
      // the torso in its singlet and the shorts: filled shapes
      g.lineWidth = lw; g.beginPath(); [[-0.105, 0.775], [0.105, 0.775], [0.085, 0.6], [0.07, 0.47], [-0.07, 0.47], [-0.085, 0.6]].forEach(([u, v], i) => (i ? g.lineTo(X(u), Y(v)) : g.moveTo(X(u), Y(v)))); g.closePath(); g.fill(); if (lw) g.stroke();
      g.beginPath(); [[-0.078, 0.48], [0.078, 0.48], [0.09, 0.39], [0.005, 0.385], [-0.085, 0.38]].forEach(([u, v], i) => (i ? g.lineTo(X(u), Y(v)) : g.moveTo(X(u), Y(v)))); g.closePath(); g.fill(); if (lw) g.stroke();
      g.beginPath(); g.ellipse(X(0), Y(0.855), pw * 0.05 + lw / 2, ph * 0.04 + lw / 2, 0, 0, 7); g.fill();      // the head
      for (const [u, v] of [[-0.41, 0.95], [0.38, 0.94]]) { g.beginPath(); g.arc(X(u), Y(v), pw * 0.035 + lw / 2, 0, 7); g.fill(); }   // the fists
    };
    g.fillStyle = g.strokeStyle = '#141820'; fig(0.16);
    g.fillStyle = g.strokeStyle = '#fbfaf6'; fig(0);
    g.save(); g.beginPath(); g.rect(X(-0.08), Y(0.868), pw * 0.16, ph * 0.06); g.clip(); g.fillStyle = '#141820'; g.beginPath(); g.ellipse(X(0), Y(0.857), pw * 0.054, ph * 0.043, 0, 0, 7); g.fill(); g.restore(); g.fillStyle = '#141820';   // his black hair
    g.fillRect(X(-0.07), Y(0.035), pw * 0.06, ph * 0.03); g.fillRect(X(0.03), Y(0.215), pw * 0.055, ph * 0.03);           // the running shoes
    g.strokeStyle = '#141820'; g.lineWidth = 0.05; g.beginPath(); g.moveTo(X(-0.105), Y(0.775)); g.lineTo(X(-0.05), Y(0.72)); g.lineTo(X(0.05), Y(0.72)); g.lineTo(X(0.105), Y(0.775)); g.stroke();   // the singlet's neckline
    // the white top panel, lettered in red with the river's name
    g.fillStyle = '#f6f6f2'; g.fillRect(box.x0, box.y1 - TOP, box.w, TOP);
    K.text(g, '道頓堀', 0, box.y1 - TOP * 0.5, TOP * 0.58, '#d8202a');
    g.fillStyle = '#c8ccd0'; g.fillRect(box.x0, box.y1 - TOP - 0.06, box.w, 0.06);
  };
  const boardP = (P) => { const { box } = P; feltBase(P, '#1a5ad8', 0.03);
    P.layer((g) => boardDraw(g, box), '#3a8ae0', { lip: 0.2 });
    P.glow((g) => { g.globalAlpha = 0.62; boardDraw(g, box); });
    P.innerShade('#0a1a40', { alpha: 0.12, blurPx: 6 }); };
  // the building it hangs on, and the frame
  popup(null, null, { node: K.block(8290, { w: 9, d: 30, h: 21, col: '#4a4a52' }), height: 21, x: BOARD[0] + 4.6, z: BOARD[1] - 2, yaw: 0, level: true, res: 0.6 });
  const frame = card(rectPts(W + 0.5, Hh + 0.5), (P) => { feltBase(P, '#2a2c30', 0.05); }, 8281, { x: BOARD[0] + 0.02, y: Y0 - 0.25, z: BOARD[1], ry: -Math.PI / 2 }); H.scene.add(frame);
  const B = card(rectPts(W, Hh), boardP, 8280, { x: BOARD[0] - 0.02, y: Y0, z: BOARD[1], ry: -Math.PI / 2 }); H.scene.add(B); H.glowing(B);
  // the neighbouring boards on the same facade: a blue one, a green one, a yellow one, shop signs below
  const flank = (txt, base, lit, w, h, z, y, o = {}) => { const c = card(rectPts(w, h), neonPanel(txt, base, lit, o), 8285 + z, { x: BOARD[0] - 0.02, y, z, ry: -Math.PI / 2 }); H.scene.add(c); H.glowing(c); };
  flank('牧場', '#1a3a8a', '#e8f0ff', 4.6, 3.4, BOARD[1] + 6.0, Y0 + 7.4);
  flank('', '#20202a', '#ff6ad8', 4.6, 2.6, BOARD[1] + 6.0, Y0 - 3.0, { bars: true });
  flank('ミルク', '#3a9a4a', '#fff6c8', 4.6, 6.0, BOARD[1] + 6.0, Y0 + 0.8);
  flank('たこ焼', '#f0c83a', '#c8202a', 4.8, 4.2, BOARD[1] - 6.2, Y0 + 6.4);
  flank('かに', '#c8202a', '#ffffff', 4.8, 4.6, BOARD[1] - 6.2, Y0 + 1.0);
  flank('', '#20202a', '#4ad8ff', 4.8, 3.0, BOARD[1] - 6.2, Y0 + 11.2, { bars: true });
  flank('喫茶', '#c8202a', '#ffffff', 5.4, 1.1, BOARD[1] + 0.2, WH + 1.9);
}

// ---- Ebisu bridge, wide and crowded, its granite parapets; steps down to the river walks; the walks raised over the water --------
{ const stone = (P) => { const { box } = P; feltBase(P, '#a8a49c', 0.06); P.layer((g) => { g.fillStyle = '#8a8680'; for (let x = box.x0; x < box.x1; x += 1.4) g.fillRect(x, box.y0, 0.06, box.h); }, '#8a8680', { lip: 0.3 }); P.innerShade('#10121e', { alpha: 0.3, blurPx: 6 }); };
  const deckT = (P) => { const { box } = P; feltBase(P, '#9a948a', 0.06); P.marks('dab', { color: '#7a746a', alpha: 0.3, size: 0.05, density: 0.5 }); };
  const G = new H.THREE.Group(), BW = 7;
  G.add(standing(plan(2 * (CW + WALK) + 10, BW), 0.8, { wall: stone, roof: deckT }, 8300, { y: WH + 1.9 }));
  for (const s of [-1, 1]) G.add(standing(plan(2 * (CW + WALK) + 10, 0.35), 1.0, { wall: stone, roof: stone }, 8301, { y: WH + 2.7, z: s * (BW / 2 - 0.2) }));
  for (const s of [-1, 1]) G.add(standing(plan(1.4, BW - 0.6), WH + 1.9, { wall: stone, roof: stone }, 8302, { x: s * (CW - 0.8) }));
  popup(null, null, { node: G, height: WH + 3.7, x: 0, z: BRIDGE_Z, yaw: 0, level: true, solid: 6 });
  for (let k = 0; k < 18; k++) { rnd = P2.rng(8310 + k); K.person(8310 + k, { x: -13 + rnd() * 26, z: BRIDGE_Z + (rnd() - 0.5) * (BW - 1.6), yaw: Math.PI + (rnd() - 0.5) * 0.9, y: WH + 2.7 }); }
  // the river walks: stone strips WH high, their faces to the water
  const walkTop = (P) => { const { box } = P; feltBase(P, '#7a746a', 0.06); P.layer((g) => { g.fillStyle = '#8a847a'; for (let y = box.y0; y < box.y1; y += 1.2) g.fillRect(box.x0 - 1, y, box.w + 2, 0.06); }, '#8a847a', { lip: 0.3 }); };
  const W2 = new H.THREE.Group();
  for (const sd of [-1, 1]) for (let z0 = -80; z0 < 90; z0 += 34) W2.add(standing(plan(WALK, 34), WH, { wall: stone, roof: walkTop }, 8320 + z0, { x: sd * (CW + WALK / 2), z: z0 + 17 }));
  for (const sd of [-1, 1]) for (let z0 = -80; z0 < 90; z0 += 4) W2.add(standing(plan(0.12, 0.12), 0.9, { wall: stone, roof: stone }, 8330, { x: sd * (CW + 0.1), y: WH, z: z0 }));
  for (const sd of [-1, 1]) for (let z0 = -80; z0 < 90; z0 += 34) W2.add(standing(plan(0.1, 34), 0.08, { wall: stone, roof: stone }, 8331, { x: sd * (CW + 0.1), y: WH + 0.85, z: z0 + 17 }));
  popup(null, null, { node: W2, height: WH + 1, x: 0, z: 0, yaw: 0, level: true, solid: 0, res: 0.6 });
}
const lanternP = (P) => { const { box } = P; feltBase(P, '#e8402e', 0.06); P.layer((g) => { g.fillStyle = '#1a1a1a'; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.12 + 1); g.fillRect(box.x0 - 1, box.y1 - box.h * 0.12, box.w + 2, box.h * 0.12 + 1); }, '#1a1a1a', { lip: 0.3 }); P.glow((g) => { g.globalAlpha = 0.8; g.fillStyle = '#ff6a3a'; g.fillRect(box.x0, box.y0 + box.h * 0.12, box.w, box.h * 0.76); }); };
for (const side of [-1, 1]) for (let z = -70; z < 86; z += 3.2) {
  if (Math.abs(z - BRIDGE_Z) < 3.5) continue;
  const G = new H.THREE.Group(); G.add(standing(P2.shape.ngon(10, 0.24), 0.55, { wall: lanternP, roof: lanternP }, 8400));
  const p = popup(null, null, { node: G, height: 0.6, x: side * (CW + 2.6), z, yaw: 0, level: true }); p.group.position.y += WH + 2.6; H.glowing(p.group);
}
for (let i = 0; i < 18; i++) { rnd = P2.rng(8500 + i); const s = rnd() < 0.5 ? -1 : 1; K.person(8500 + i, { x: s * (CW + 1.0 + rnd() * 1.6), z: -60 + rnd() * 140, yaw: Math.PI + (rnd() - 0.5) * 0.8, y: WH }); }

// ---- the cruise boat sliding up the canal -----------------------------------------------------------------------------------
const BOAT = (() => { const hull = (P) => { const { box } = P; feltBase(P, '#f2c420', 0.05); P.layer((g) => { g.fillStyle = '#2a2a2a'; g.fillRect(box.x0 - 1, box.y0 + box.h * 0.1, box.w + 2, box.h * 0.12); }, '#2a2a2a', { lip: 0.4 }); };
  const cab = (P) => { const { box } = P; feltBase(P, '#2a3a5a', 0.05); P.layer((g) => { g.fillStyle = '#ffe6a8'; for (let x = box.x0 + 0.2; x < box.x1 - 0.4; x += 0.9) g.fillRect(x, box.y0 + box.h * 0.3, 0.6, box.h * 0.45); }, '#ffe6a8', { lip: 0.3 }); P.glow((g) => { for (let x = box.x0 + 0.2; x < box.x1 - 0.4; x += 0.9) g.fillRect(x, box.y0 + box.h * 0.3, 0.6, box.h * 0.45); }); };
  const G = new H.THREE.Group(); G.add(standing(plan(3.0, 10), 0.9, { wall: hull, roof: (P) => feltBase(P, '#c8c2b4', 0.05) }, 8600)); G.add(standing(plan(2.4, 7), 1.3, { wall: cab, roof: (P) => feltBase(P, '#e8e4dc', 0.05) }, 8601, { y: 0.9 }));
  const p = popup(null, null, { node: G, height: 2.4, x: -1.4, z: -20, yaw: 0, level: true }); H.glowing(p.group); return p; })();
const boatZ = (t) => -26 + 2.4 * t;

const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 4, seed: 82, wind: [0.2, 0.1], box: { w: 30, d: 30, h: 10 } });

const trainS = () => 0;
const CUTS = [3.2];
const shot = (t) => {
  if (t < CUTS[0]) { const u = ease(0, CUTS[0], t); return { tgt: [1.5, 5 + u, -4 + 12 * u], azim: Math.PI + 0.12, pitchDeg: 12 - 2 * u, dist: 40 - 4 * u, deep: true }; }
  const u = ease(CUTS[0], LEN, t); return { tgt: [BOARD[0] - 3, 8.2, BOARD[1] - 3], azim: -Math.PI / 2 - 0.42 + 0.08 * u, pitchDeg: 6 + 2 * u, dist: 34 - 3 * u, deep: true };
};
runFilm(H, K, { LEN, CUTS, shot, trainS, ENG: null, ENGINE_Z: 0, steam: null, life, reveal: { z0: -50, z1: 80, start: 0.0, dur: 1.4 },
  onFrame: (t) => { BOAT.group.position.z = boatZ(t); const nr = t < CUTS[0] ? 5 : 0.4; if (H.camera.near !== nr) { H.camera.near = nr; H.camera.updateProjectionMatrix(); } } });
