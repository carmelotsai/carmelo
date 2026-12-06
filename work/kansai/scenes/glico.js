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
const LEN = 6.0, CW = 5.5, BRIDGE_Z = 22, BOARD = [CW + 3.3, 27];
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

// ---- the runner board: the famous pose, a generic runner (no brand name), white on blue in a frame of light ------------------------
{ const W = 7.2, Hh = 9.6;
  const boardP = (P) => { const { box } = P; feltBase(P, '#1a5ad8', 0.04);
    const runner = (g) => { const cx = 0, by = box.y0 + box.h * 0.12;
      g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath(); g.arc(cx, by + 5.9, 0.62, 0, 7); g.fill();                                    // the head
      g.lineWidth = 0.95; g.beginPath(); g.moveTo(cx, by + 5.1); g.lineTo(cx, by + 2.9); g.stroke();   // the body
      g.lineWidth = 0.55; g.beginPath(); g.moveTo(cx, by + 4.9); g.lineTo(cx - 1.6, by + 6.0); g.lineTo(cx - 2.2, by + 7.3); g.stroke();   // arms up in a V
      g.beginPath(); g.moveTo(cx, by + 4.9); g.lineTo(cx + 1.6, by + 6.0); g.lineTo(cx + 2.2, by + 7.3); g.stroke();
      g.lineWidth = 0.65; g.beginPath(); g.moveTo(cx, by + 2.9); g.lineTo(cx - 1.4, by + 1.6); g.lineTo(cx - 1.2, by + 0.1); g.stroke();   // one leg back
      g.beginPath(); g.moveTo(cx, by + 2.9); g.lineTo(cx + 1.3, by + 2.0); g.lineTo(cx + 2.4, by + 1.0); g.stroke();   // one leg forward
    };
    const track = (g) => { for (let k = 0; k < 4; k++) { g.fillRect(box.x0 + 0.4, box.y0 + 0.6 + k * 0.32, box.w - 0.8, 0.08); } g.fillRect(box.x0 + 0.4, box.y0 + box.h * 0.48, box.w - 0.8, 0.12); };   // lanes and the finishing tape
    P.layer((g) => { g.fillStyle = '#ffffff'; g.strokeStyle = '#ffffff'; track(g); }, '#ffffff', { lip: 0.3 });
    P.layer((g) => { g.fillStyle = g.strokeStyle = '#ffffff'; runner(g); }, '#ffffff', { lip: 0.5 });
    P.layer((g) => { const cols = ['#ff4a6a', '#ffd04a', '#6aff8a', '#4ad8ff']; for (let k = 0; k < 28; k++) { g.fillStyle = cols[k % 4]; const t = k / 28, per = 2 * (box.w + box.h), d = t * per; let x, y; if (d < box.w) { x = box.x0 + d; y = box.y0 + 0.25; } else if (d < box.w + box.h) { x = box.x1 - 0.25; y = box.y0 + d - box.w; } else if (d < 2 * box.w + box.h) { x = box.x1 - (d - box.w - box.h); y = box.y1 - 0.25; } else { x = box.x0 + 0.25; y = box.y1 - (d - 2 * box.w - box.h); } g.beginPath(); g.arc(x, y, 0.2, 0, 7); g.fill(); } }, '#ffd04a', { lip: 0.3 });
    P.glow((g) => { runner(g); track(g); const cols = 28; for (let k = 0; k < cols; k++) { const t = k / cols, per = 2 * (box.w + box.h), d = t * per; let x, y; if (d < box.w) { x = box.x0 + d; y = box.y0 + 0.25; } else if (d < box.w + box.h) { x = box.x1 - 0.25; y = box.y0 + d - box.w; } else if (d < 2 * box.w + box.h) { x = box.x1 - (d - box.w - box.h); y = box.y1 - 0.25; } else { x = box.x0 + 0.25; y = box.y1 - (d - 2 * box.w - box.h); } g.beginPath(); g.arc(x, y, 0.2, 0, 7); g.fill(); } g.globalAlpha = 0.45; g.fillStyle = '#2a6aff'; g.fillRect(box.x0, box.y0, box.w, box.h); });
    P.innerShade('#0a1a40', { alpha: 0.2, blurPx: 6 }); };
  popup(null, null, { node: K.block(8290, { w: 7, d: 10, h: 17, col: '#4a4a52' }), height: 17, x: BOARD[0] + 5, z: BOARD[1], yaw: 0, level: true, res: 0.6 });
  const B = card(rectPts(W, Hh), boardP, 8280, { x: BOARD[0], y: 4.2, z: BOARD[1], ry: -Math.PI / 2 - 0.25 }); H.scene.add(B); H.glowing(B);
}

// ---- Ebisu bridge, crowded; red lanterns along the river walks ------------------------------------------------------------
{ const conc = (P) => { feltBase(P, '#7a7470', 0.06); P.innerShade('#10121e', { alpha: 0.3, blurPx: 6 }); };
  const G = new H.THREE.Group();
  G.add(standing(plan(26, 5), 0.7, { wall: conc, roof: (P) => feltBase(P, '#8a847a', 0.06) }, 8300, { y: 2.6 }));
  for (const s of [-1, 1]) G.add(standing(plan(26, 0.3), 1.0, { wall: conc, roof: conc }, 8301, { y: 3.3, z: s * 2.35 }));
  G.add(standing(plan(1.2, 4.4), 2.6, { wall: conc, roof: conc }, 8302));
  popup(null, null, { node: G, height: 4.3, x: 0, z: BRIDGE_Z, yaw: 0, level: true, solid: 6 });
  for (let k = 0; k < 14; k++) { rnd = P2.rng(8310 + k); K.person(8310 + k, { x: -11 + rnd() * 22, z: BRIDGE_Z + (rnd() - 0.5) * 3.6, yaw: Math.PI + (rnd() - 0.5) * 0.8, y: 3.3 }); }
}
const lanternP = (P) => { const { box } = P; feltBase(P, '#e8402e', 0.06); P.layer((g) => { g.fillStyle = '#1a1a1a'; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.12 + 1); g.fillRect(box.x0 - 1, box.y1 - box.h * 0.12, box.w + 2, box.h * 0.12 + 1); }, '#1a1a1a', { lip: 0.3 }); P.glow((g) => { g.globalAlpha = 0.8; g.fillStyle = '#ff6a3a'; g.fillRect(box.x0, box.y0 + box.h * 0.12, box.w, box.h * 0.76); }); };
for (const side of [-1, 1]) for (let z = -70; z < 86; z += 3.2) {
  if (Math.abs(z - BRIDGE_Z) < 3.5) continue;
  const G = new H.THREE.Group(); G.add(standing(P2.shape.ngon(10, 0.24), 0.55, { wall: lanternP, roof: lanternP }, 8400));
  const p = popup(null, null, { node: G, height: 0.6, x: side * (CW + 2.6), z, yaw: 0, level: true }); p.group.position.y += 2.6; H.glowing(p.group);
}
for (let i = 0; i < 18; i++) { rnd = P2.rng(8500 + i); const s = rnd() < 0.5 ? -1 : 1; K.person(8500 + i, { x: s * (CW + 1.2 + rnd() * 1.4), z: -60 + rnd() * 140, yaw: Math.PI + (rnd() - 0.5) * 0.8 }); }

// ---- the cruise boat sliding up the canal -----------------------------------------------------------------------------------
const BOAT = (() => { const hull = (P) => { const { box } = P; feltBase(P, '#f2f0ea', 0.05); P.layer((g) => { g.fillStyle = '#1a5ad8'; g.fillRect(box.x0 - 1, box.y0 + box.h * 0.1, box.w + 2, box.h * 0.25); }, '#1a5ad8', { lip: 0.4 }); };
  const cab = (P) => { const { box } = P; feltBase(P, '#2a3a5a', 0.05); P.layer((g) => { g.fillStyle = '#ffe6a8'; for (let x = box.x0 + 0.2; x < box.x1 - 0.4; x += 0.9) g.fillRect(x, box.y0 + box.h * 0.3, 0.6, box.h * 0.45); }, '#ffe6a8', { lip: 0.3 }); P.glow((g) => { for (let x = box.x0 + 0.2; x < box.x1 - 0.4; x += 0.9) g.fillRect(x, box.y0 + box.h * 0.3, 0.6, box.h * 0.45); }); };
  const G = new H.THREE.Group(); G.add(standing(plan(3.0, 10), 0.9, { wall: hull, roof: (P) => feltBase(P, '#c8c2b4', 0.05) }, 8600)); G.add(standing(plan(2.4, 7), 1.3, { wall: cab, roof: (P) => feltBase(P, '#e8e4dc', 0.05) }, 8601, { y: 0.9 }));
  const p = popup(null, null, { node: G, height: 2.4, x: -1.4, z: -20, yaw: 0, level: true }); H.glowing(p.group); return p; })();
const boatZ = (t) => -26 + 2.4 * t;

const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 4, seed: 82, wind: [0.2, 0.1], box: { w: 30, d: 30, h: 10 } });

const trainS = () => 0;
const CUTS = [3.2];
const shot = (t) => {
  if (t < CUTS[0]) { const u = ease(0, CUTS[0], t); return { tgt: [1.5, 5 + u, -4 + 12 * u], azim: Math.PI + 0.12, pitchDeg: 12 - 2 * u, dist: 40 - 4 * u, deep: true }; }
  const u = ease(CUTS[0], LEN, t); return { tgt: [BOARD[0] - 1, 8, BOARD[1]], azim: -Math.PI / 2 - 1.0 + 0.12 * u, pitchDeg: 7 + 2 * u, dist: 25 - 2 * u, deep: true };
};
runFilm(H, K, { LEN, CUTS, shot, trainS, ENG: null, ENGINE_Z: 0, steam: null, life, reveal: { z0: -50, z1: 80, start: 0.0, dur: 1.4 },
  onFrame: (t) => { BOAT.group.position.z = boatZ(t); } });
