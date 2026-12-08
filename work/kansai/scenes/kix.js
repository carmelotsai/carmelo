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
const LEN = 6.5, TERM_X = -26, ISLE_Z1 = 58;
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
  rect(-66, -14, 14, ISLE_Z1, '#d8d0bc', 'rgba(250,246,236,0.6)');                   // the island's seawall
  rect(-65, -13, 13, ISLE_Z1 - 1, C.island);
  rect(-8, -12, 12, ISLE_Z1 - 2, C.grass);                                          // grass either side of the runway
  rect(6.5, -10, 8, ISLE_Z1 - 3, '#8e8e8a');                                         // the parallel taxiway
  rect(-3.2, -11, 3.2, ISLE_Z1 - 3, C.runway, 'rgba(220,216,206,0.3)');             // the runway
  for (let z = -10; z < ISLE_Z1 - 4; z += 4) rect(-0.12, z, 0.12, z + 2.2, '#f4f2ea');   // centreline
  for (let i = 0; i < 8; i++) rect(-2.8 + i * 0.75, -10.5, -2.5 + i * 0.75, -6.5, '#f4f2ea');   // threshold bars
  for (const s of [-1, 1]) rect(s * 3.0 - 0.08, -11, s * 3.0 + 0.08, ISLE_Z1 - 3, '#f4f2ea');
  for (const s of [-1, 1]) rect(s * 1.4 - 0.5, 4, s * 1.4 + 0.5, 10, '#f4f2ea');     // touchdown marks
  rect(-44, -10, -9, ISLE_Z1 - 2, '#bcb8ac');                                      // the apron
  for (let z = -6; z < ISLE_Z1 - 4; z += 10) { rect(-19, z, -11, z + 0.12, '#e8d24a'); rect(-41, z, -33, z + 0.12, '#e8d24a'); }   // stand lines
  rect(-60, -10, -46, ISLE_Z1 - 2, '#a8a8a4');                                      // the landside: roads and car parks
  for (let z = -8; z < ISLE_Z1 - 4; z += 6) rect(-59, z, -47, z + 4, '#c4c2bc');
  for (let z = -60; z < -16; z += 1.4) { const w = 0.3 + (z + 60) / 44 * 0.6; rect(-w, z, w, z + 0.5, P2.rgba('#f8f4e0', 0.6)); }   // approach lights out over the water
});

// ---- the terminal: the main building's great wave of a roof, the long thin wing under its silver arch, jets nosed in
// along both sides of it, the control tower and the hotel on the landside, the bridge out to the mainland ---------------
{ const glass = (P) => { const { box } = P; feltBase(P, '#4a6a80', 0.08); P.layer((g) => { g.fillStyle = '#d8dee2'; for (let x = box.x0; x < box.x1; x += 0.8) g.fillRect(x, box.y0, 0.05, box.h); g.fillRect(box.x0, box.y0 + box.h * 0.5, box.w, box.h * 0.03); }, '#d8dee2', { lip: 0.5 }); P.innerShade('#1a2a36', { alpha: 0.26, blurPx: 6 }); };
  const silver = (P) => { const { box } = P; feltBase(P, '#d4dadf', 0.05); P.layer((g) => { g.fillStyle = '#b4bcc4'; for (let y = box.y0; y < box.y1; y += 0.9) g.fillRect(box.x0 - 1, y, box.w + 2, 0.06); }, '#b4bcc4', { lip: 0.4 }); P.innerShade('#3a4450', { alpha: 0.22, blurPx: 7 }); };
  const conc = (P) => { feltBase(P, '#d8d6d0', 0.06); P.innerShade('#3a4450', { alpha: 0.22, blurPx: 6 }); };
  const office = (P) => { const { box } = P; feltBase(P, '#dcdcd6', 0.05); P.layer((g) => { g.fillStyle = '#5a6a78'; for (let y = box.y0 + 0.4; y < box.y1 - 0.3; y += 0.7) g.fillRect(box.x0 + 0.2, y, box.w - 0.4, 0.32); }, '#5a6a78', { lip: 0.5 }); P.innerShade('#2a3440', { alpha: 0.22, blurPx: 6 }); };
  const arch = (r, h0, n = 14) => { const p = []; for (let i = 0; i <= n; i++) { const a = Math.PI * i / n; p.push([r * Math.cos(a), h0 + r * 0.8 * Math.sin(a)]); } for (let i = n; i >= 0; i--) { const a = Math.PI * i / n; p.push([(r - 0.15) * Math.cos(a), h0 + (r - 0.15) * 0.8 * Math.sin(a)]); } return p; };
  const WL = 110, WZ0 = -36, MZ = 22;
  // the wing: a glass hall under a long silver half-tube
  const W = new H.THREE.Group();
  W.add(standing(plan(3.4, WL), 1.6, { wall: glass, roof: glass }, 1200, { z: WL / 2 }));
  W.add(lying(arch(2.0, 1.4), WL, { wall: silver, roof: silver }, 1201, { z: 0 }));
  for (const s of [-1, 1]) for (let z = 4; z < WL - 2; z += 10) W.add(standing(plan(2.6, 0.8), 0.9, { wall: glass, roof: silver }, 1202 + z, { x: s * 3.0, y: 0.7, z }));   // the boarding bridges
  popup(null, null, { node: W, height: 4, x: TERM_X, z: WZ0, yaw: 0, level: true, solid: 4 });
  // the main building on the landside, under its wide wave
  const M = new H.THREE.Group(), MW = 14, ML = 24;
  M.add(standing(plan(MW, ML), 2.4, { wall: glass, roof: conc }, 1210, { z: ML / 2 }));
  { const N = 14, wv = (t) => [-MW / 2 - 1 + (MW + 2) * t, 2.4 + 2.2 * Math.sin(Math.PI * Math.pow(t, 0.75))];   // the wave, as strips of card
    for (let i = 0; i < N; i++) { const [x0, y0] = wv(i / N), [x1, y1] = wv((i + 1) / N), sg = Math.hypot(x1 - x0, y1 - y0) + 0.04;
      const m = card([[0, 0], [sg, 0], [sg, ML], [0, ML]], silver, 1211 + i, {}); const u = new H.THREE.Vector3(x1 - x0, y1 - y0, 0).normalize(), v = new H.THREE.Vector3(0, 0, -1);
      m.quaternion.setFromRotationMatrix(new H.THREE.Matrix4().makeBasis(u, v, new H.THREE.Vector3().crossVectors(u, v))); m.position.set(x0, y0, ML); M.add(m); } }
  popup(null, null, { node: M, height: 5, x: TERM_X - 3.4 / 2 - MW / 2 - 0.6, z: MZ - ML / 2, yaw: 0, level: true, solid: 6 });
  // jets nosed in along both sides of the wing, in assorted tails
  const TAILS = [['#d8202a', '#f4f4f2'], ['#f4f4f2', '#1f3a6e'], ['#e8b030', '#2e5a8a'], ['#f4f4f2', '#3a8a5a'], ['#d8202a', '#f4f4f2'], ['#f4f4f2', '#7a2a5a']];
  let pk = 0;
  for (const side of [1, -1]) for (let z = WZ0 + 8; z < WZ0 + WL - 6; z += 10.5) {
    if (side < 0 && Math.abs(z - MZ) < 17) continue;
    const [tail, finCol] = TAILS[pk % TAILS.length], Gs = new H.THREE.Group(), sc = 0.6;
    const J = K.airliner(1300 + pk * 7, { L: 9, R: 0.65, tail, finCol }); J.scale.setScalar(sc); J.position.y = 1.15 * 0.65 * sc; Gs.add(J);
    popup(null, null, { node: Gs, height: 3, x: TERM_X + side * 7.4, z, yaw: -side * Math.PI / 2, level: true }); pk++;
  }
  // the control tower: a tall white shaft, the dark glass cab, a white cap
  const T = new H.THREE.Group(), white = (P) => { feltBase(P, '#eceeee', 0.05); P.innerShade('#3a4450', { alpha: 0.2, blurPx: 6 }); };
  T.add(standing(P2.shape.ngon(14, 1.0), 13, { wall: (P) => { const { box } = P; white(P); P.layer((g) => { g.fillStyle = '#9aa4ac'; for (let y = box.y0 + 1; y < box.y1; y += 1.3) g.fillRect(box.x0 - 1, y, box.w + 2, 0.08); }, '#9aa4ac', { lip: 0.3 }); }, roof: white }, 1250));
  T.add(standing(P2.shape.ngon(14, 1.6), 0.5, { wall: white, roof: white }, 1251, { y: 13 }));
  T.add(standing(P2.shape.ngon(14, 1.5), 1.4, { wall: (P) => { feltBase(P, '#2e4252', 0.06); P.innerShade('#0e1a22', { alpha: 0.3, blurPx: 4 }); }, roof: white }, 1252, { y: 13.5 }));
  T.add(standing(P2.shape.ngon(14, 1.7), 0.5, { wall: white, roof: white }, 1253, { y: 14.9 }));
  T.add(standing(P2.shape.ngon(6, 0.08), 1.6, { wall: white, roof: white }, 1254, { y: 15.4 }));
  popup(null, null, { node: T, height: 17, x: -50, z: -2, yaw: 0, level: true, solid: 2 });
  for (const [x, z, w, d, h] of [[-53, 8, 6, 10, 9], [-56, 24, 7, 7, 3], [-55, 38, 6, 12, 2.5], [-52, -14 + 2, 5, 5, 4]]) popup(null, null, { node: (() => { const G = new H.THREE.Group(); G.add(standing(plan(w, d), h, { wall: office, roof: conc }, 1260 + z)); return G; })(), height: h, x, z, yaw: 0, level: true, solid: 3, res: 0.7 });
  // the Sky Gate Bridge: a long low truss out across the bay to the mainland
  const B = new H.THREE.Group(), BL = 22, truss = (P) => { const { box } = P; feltBase(P, '#7a8c9a', 0.06); P.layer((g) => { g.strokeStyle = '#e8ecee'; g.lineWidth = 0.18; for (let x = box.x0; x < box.x1; x += 1.6) { g.beginPath(); g.moveTo(x, box.y0); g.lineTo(x + 0.8, box.y1); g.lineTo(x + 1.6, box.y0); g.stroke(); } }, '#e8ecee', { lip: 0.4 }); };
  B.add(standing(plan(2.4, BL), 0.5, { wall: conc, roof: (P) => feltBase(P, '#7a7c7e', 0.06) }, 1270, { y: 1.6, z: BL / 2 }));
  for (const s of [-1, 1]) B.add(card(P2.fromDrawing((g) => D.rect(g, -BL / 2, 0, BL, 1.0), { w: BL + 0.2, h: 1.1, name: 'truss' }), truss, 1271 + s, { x: s * 1.25, y: 2.1, z: BL / 2, ry: Math.PI / 2 }));
  for (let z = 1; z < BL; z += 4) B.add(standing(plan(1.0, 0.8), 1.6, { wall: conc, roof: conc }, 1275, { z }));
  popup(null, null, { node: B, height: 3, x: -46, z: ISLE_Z1 - 1, yaw: 0, level: true, solid: 3 });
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
  if (t < CUTS[0]) { const u = ease(0, CUTS[0], t); return { tgt: [-1.5, y + 1, z + 8], azim: Math.PI + 0.28 - 0.1 * u, pitchDeg: 22 - 2 * u, dist: 58 - 6 * u, deep: true }; }
  const u = ease(CUTS[0], LEN, t); return { tgt: [-12, 2 + y * 0.4, z + 4], azim: Math.PI - 0.95 - 0.12 * u, pitchDeg: 30 - 2 * u, dist: 64 - 4 * u, deep: true };
};
runFilm(H, K, { LEN, CUTS, shot, trainS, ENG: null, ENGINE_Z: 0, steam: null, life, reveal: { z0: -20, z1: 90, start: 0.05, dur: 1.8 }, onFrame: (t) => place(t) });
