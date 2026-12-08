// Segment 1 of the Kansai film: 関西空港 Kansai Airport. The airliner comes in low over Osaka Bay and lands on the
// island airport: the long runway printed on the man-made island, the terminal's long wave of a roof, the control
// tower, two jets at the gates. Northbound, so the jet flies UP the frame (the camera behind it).
//
// PAPER SPEC
// BRIEF    the bay all round, the island across the middle, the runway straight up the frame, the terminal on the left.
// PALETTE  sea #3f7f9a #5f9fb0 #8fc4c4, island #c8c4b4, runway #6a6c6e, terminal roof #e8ecee, glass #4a6a80.
// LIGHT    clear morning.
// FORMAT   1080x1920, 6.5 s.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from '../harness.js';
import { createKansaiKit, KLIGHT, KLENS } from '../kansai-kit.js';
import { runFilm, ease } from './film.js';

const C = { deep: '#3f7a96', mid: '#5f9cb0', shallow: '#8fc4c4', island: '#c8c4b4', grass: '#9aa86a', runway: '#6a6c6e' };
const tX = () => 0, tDir = () => 0;
const LEN = 6.5, TERM_X = -27;
const H = createHarness({
  ground: C.mid, stock: '#f6f2e8',
  bounds: { x0: -70, x1: 70, z0: -90, z1: 90 },
  view: { yaw: 197, pitch: 40, dist: 60, target: [0, 2, 0] },
  lens: { ao: 1.4, aoRadius: 1.8, aoTint: '#2a3a44', exposure: 0.9, contrast: 1.08, shadowLift: 0.03, ...KLENS },
  light: KLIGHT, roam: true, autoOpen: false, crossTurn: 40,
});
const K = createKansaiKit(H, { x: tX, dir: tDir });
const { D, feltBase, popup, standing, plan, card, lying } = K;
let rnd = P2.rng(1101);

H.printGround(({ g, ppu, X, Z, rnd: gr, washes, torn }) => {
  washes([C.mid, C.deep, '#4f8aa2', C.mid, C.shallow]);
  const rect = (x0, z0, x1, z1, col, fr = 'rgba(0,0,0,0)') => torn([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], col, fr);
  for (let k = 0; k < 500; k++) { const x = -70 + gr() * 140, z = -90 + gr() * 180, l = (0.6 + gr() * 1.4) * ppu; g.strokeStyle = P2.rgba('#eef4f2', 0.4); g.lineWidth = 0.1 * ppu; g.beginPath(); g.moveTo(X(x) - l / 2, Z(z)); g.lineTo(X(x) + l / 2, Z(z)); g.stroke(); }
  rect(-42, -14, 12, 90, '#d8d0bc', 'rgba(250,246,236,0.6)');                         // the island's seawall
  rect(-41, -13, 11, 90, C.island);
  rect(-8, -12, 8, 90, C.grass);                                                    // grass either side of the runway
  rect(-3.2, -11, 3.2, 90, C.runway, 'rgba(220,216,206,0.3)');                      // the runway
  for (let z = -10; z < 90; z += 4) rect(-0.12, z, 0.12, z + 2.2, '#f4f2ea');       // centreline
  for (let i = 0; i < 8; i++) rect(-2.8 + i * 0.75, -10.5, -2.5 + i * 0.75, -6.5, '#f4f2ea');   // threshold bars
  for (const s of [-1, 1]) rect(s * 3.0 - 0.08, -11, s * 3.0 + 0.08, 90, '#f4f2ea');
  for (const s of [-1, 1]) rect(s * 1.4 - 0.5, 4, s * 1.4 + 0.5, 10, '#f4f2ea');     // touchdown marks
  rect(-38, -10, -9, 90, '#b8b4a8');                                               // the apron
  for (let z = -6; z < 80; z += 9) rect(-22, z, -10, z + 0.1, '#e8d24a');           // taxi lines
  for (let z = -60; z < -16; z += 1.4) { const w = 0.3 + (z + 60) / 44 * 0.6; rect(-w, z, w, z + 0.5, P2.rgba('#f8f4e0', 0.6)); }   // approach lights out over the water
});

// ---- the terminal: a long glass hall under a wave of a roof, the control tower, jets at the gates --------------------
{ const glass = (P) => { const { box } = P; feltBase(P, '#4a6a80', 0.08); P.layer((g) => { g.fillStyle = '#d8dee2'; for (let x = box.x0; x < box.x1; x += box.w / 30) g.fillRect(x, box.y0, box.w * 0.006, box.h); g.fillRect(box.x0, box.y0 + box.h * 0.5, box.w, box.h * 0.03); }, '#d8dee2', { lip: 0.5 }); P.innerShade('#1a2a36', { alpha: 0.26, blurPx: 6 }); };
  const roofP = (P) => { const { box } = P; feltBase(P, '#e8ecee', 0.05); P.layer((g) => { g.fillStyle = '#c8ced2'; for (let y = box.y0; y < box.y1; y += box.h / 40) g.fillRect(box.x0, y, box.w, box.h * 0.005); }, '#c8ced2', { lip: 0.4 }); P.innerShade('#3a4450', { alpha: 0.2, blurPx: 7 }); };
  const G = new H.THREE.Group(), TL = 70;
  G.add(standing(plan(7, TL), 2.6, { wall: glass, roof: glass }, 1200, { z: TL / 2 }));
  const sec = []; for (let i = 0; i <= 16; i++) { const t = i / 16, x = -5 + 10 * t; sec.push([x, 2.6 + 0.9 * Math.sin(Math.PI * Math.pow(t, 0.8))]); } for (let i = 16; i >= 0; i--) { const t = i / 16, x = -5 + 10 * t; sec.push([x, 2.35 + 0.9 * Math.sin(Math.PI * Math.pow(t, 0.8))]); }
  G.add(lying(sec, TL, { wall: roofP, roof: roofP }, 1210, { z: -TL / 2 }));   // the wave roof
  for (let z = -30; z < 32; z += 12) G.add(standing(plan(3.5, 1.2), 2.2, { wall: glass, roof: roofP }, 1220 + z, { x: 5, y: 0.8, z }));   // jet bridges
  popup(null, null, { node: G, height: 5, x: TERM_X, z: 30, yaw: 0, level: true, solid: 6 });
  const T = new H.THREE.Group();
  T.add(standing(P2.shape.ngon(12, 0.9), 11, { wall: (P) => { feltBase(P, '#e6e8e8', 0.06); P.innerShade('#3a4450', { alpha: 0.2, blurPx: 6 }); }, roof: (P) => feltBase(P, '#e6e8e8', 0.06) }, 1250));
  T.add(standing(P2.shape.ngon(12, 2.0), 1.8, { wall: glass, roof: (P) => feltBase(P, '#e6e8e8', 0.06) }, 1251, { y: 11 }));
  T.add(standing(P2.shape.ngon(12, 2.3), 0.4, { wall: (P) => feltBase(P, '#d8dcdc', 0.06), roof: (P) => feltBase(P, '#d8dcdc', 0.06) }, 1252, { y: 12.8 }));
  popup(null, null, { node: T, height: 14, x: -35, z: 2, yaw: 0, level: true, solid: 2 });
  for (const z of [16, 40]) popup(null, null, { node: K.airliner(1300 + z, { L: 9, R: 0.65 }), height: 4, x: TERM_X + 12, z, yaw: -Math.PI / 2, level: true }).group.position.y += 1.15 * 0.65;
  K.jpSign('関西空港', 'かんさいくうこう', 'Kansai Airport', -8.5, 24, { yaw: Math.PI / 2 + 0.5, scale: 1.4, stripe: '#1f3a6e' });
}

// ---- the mainland across the water, the sky beyond -----------------------------------------------------------------------
const hill = (col) => (P) => { const { box } = P; feltBase(P, col, 0.1); P.marks('dab', { color: P2.shade(col, -0.22), alpha: 0.35, size: 0.06, density: 0.6 }); P.innerShade(P2.shade(col, -0.6), { alpha: 0.26, blurPx: 10 }); };
const ridge = (w, h, r) => P2.roughen((() => { const p = [[w / 2, 0]]; for (let i = 1; i < 30; i++) { const t = i / 30, px = w / 2 - t * w; p.push([px, h * Math.pow(Math.sin(Math.PI * t), 0.7) * (0.8 + 0.25 * Math.sin(t * 13))]); } p.push([-w / 2, 0]); return p; })(), r);
for (const [x, z, w, h, col] of [[-20, 86, 90, 12, '#a8b8b4'], [40, 84, 80, 9, '#b4c2bc'], [0, 80, 120, 5, '#c4d0ca']]) { rnd = P2.rng(1400 + x); K.STANDING.push(popup(ridge(w, h, rnd), hill(col), { x, z, yaw: Math.PI, solid: w * 0.4 })); }
// the city strip along the far shore, small towers
for (let k = 0; k < 26; k++) { rnd = P2.rng(1500 + k); const x = -60 + k * 4.8 + rnd() * 2, h = 2 + rnd() * 6; K.STANDING.push(popup(null, null, { node: K.block(1500 + k, { w: 3, d: 3, h, col: ['#d8d2c6', '#c8c4ba', '#e2dcd0'][k % 3] }), height: h, x, z: 76 + rnd() * 3, yaw: 0, level: true, res: 0.6 })); }

// ---- the airliner on its approach: down the glide path, a flare, touchdown, rolling out ----------------------------------
const JET = popup(null, null, { node: K.airliner(1600), height: 6, x: 0, z: -40, yaw: 0, level: true });
K.STANDING.push(JET);
const Y0 = JET.group.position.y;
const jetZ = (t) => -46 + 13 * t - 0.25 * t * t;                                   // slowing as it lands
const jetY = (t) => { const u = Math.min(1, t / 4.2); return 1.15 + Math.max(0, 15 * Math.pow(1 - u, 1.6)); };
const jetPitch = (t) => (t < 3.2 ? -0.06 : t < 4.4 ? -0.06 + (t - 3.2) * 0.12 : Math.max(0, 0.08 - (t - 4.4) * 0.12));
const place = (t) => { JET.group.position.set(0, Y0 + jetY(t), jetZ(t)); JET.group.rotation.x = -jetPitch(t); };
place(0);

const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 12, wind: [0.4, 0.3], box: { w: 40, d: 36, h: 12 } });
life.flock({ size: 4, every: 6, height: 12, colors: ['#f6f4ee', '#e8e6e0'] });

const trainS = () => 0;
const CUTS = [3.3];
const shot = (t) => {
  const z = jetZ(t), y = jetY(t);
  if (t < CUTS[0]) { const u = ease(0, CUTS[0], t); return { tgt: [0, y + 1, z + 7], azim: Math.PI + 0.3 - 0.1 * u, pitchDeg: 22 - 3 * u, dist: 56 - 6 * u, deep: true }; }
  const u = ease(CUTS[0], LEN, t); return { tgt: [-3, 2.5 + y * 0.5, z + 6], azim: Math.PI - 1.1 - 0.1 * u, pitchDeg: 16, dist: 46, deep: true };
};
runFilm(H, K, { LEN, CUTS, shot, trainS, ENG: null, ENGINE_Z: 0, steam: null, life, reveal: { z0: -20, z1: 90, start: 0.05, dur: 1.8 }, onFrame: (t) => place(t) });
