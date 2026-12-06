// Segment 10 of the Kansai film (the finale): 大阪城 Osaka Castle. The keep on its great stone base above the moat:
// white walls, five tiers of green copper roofs with gables, gold trim and the gold shachihoko on the ridge, the top
// storey dark with gold tigers; cherry trees in blossom round the moat; the orange loop-line train runs left along the
// park in front. The camera rises and the picture fades.
//
// PAPER SPEC
// BRIEF    the train and the park at the bottom, the moat and stone walls across the middle, the keep above.
// PALETTE  walls #f4f2ec, roof #5a9a8a #4a8478, gold #e0b040, upper storey #2a3a3a, stone #b8b2a4, moat #4a7a8a,
//          sakura #f2bcc8, loop line #f0782a.
// LIGHT    clear late afternoon.
// FORMAT   1080x1920, 7 s.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from '../harness.js';
import { createKansaiKit, KLIGHT, KLENS } from '../kansai-kit.js';
import { runFilm, ease } from './film.js';

const TRK = 26;
const tX = () => TRK, tDir = () => 0;
const ENGINE_Z = -16, LEN = 7.0, CASTLE = [-8, 6], BASE_H = 6;
const H = createHarness({
  ground: '#8a9c58', stock: '#f4efe4',
  bounds: { x0: -70, x1: 70, z0: -90, z1: 90 },
  view: { yaw: 90, pitch: 25, dist: 60, target: [0, 6, 0] },
  lens: { ao: 1.4, aoRadius: 1.8, aoTint: '#2a2a30', exposure: 0.9, contrast: 1.08, shadowLift: 0.03, ...KLENS },
  light: { ...KLIGHT, keyDir: [0.5, 0.8, -0.6] }, roam: true, autoOpen: false, crossTurn: 40,
});
const K = createKansaiKit(H, { x: tX, dir: tDir });
const { D, JC, feltBase, popup, standing, plan, card } = K;
let rnd = P2.rng(10101);

H.printGround(({ g, ppu, X, Z, rnd: gr, washes, torn }) => {
  washes(['#8a9c58', '#7f9250', '#94a462']);
  const rect = (x0, z0, x1, z1, col, fr = 'rgba(0,0,0,0)') => torn([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], col, fr);
  const [cx, cz] = CASTLE;
  rect(cx - 24, cz - 24, cx + 24, cz + 24, '#4a7a8a', 'rgba(220,236,240,0.4)');     // the moat
  for (let k = 0; k < 120; k++) { const x = cx - 23 + gr() * 46, z = cz - 23 + gr() * 46, l = (0.5 + gr()) * ppu; g.strokeStyle = P2.rgba('#e8f2f2', 0.4); g.lineWidth = 0.08 * ppu; g.beginPath(); g.moveTo(X(x) - l / 2, Z(z)); g.lineTo(X(x) + l / 2, Z(z)); g.stroke(); }
  rect(cx - 15, cz - 15, cx + 15, cz + 15, '#8a9c58');                                // the inner bailey
  rect(TRK - 2.4, -90, TRK + 2.4, 90, JC.ballast);                                    // the loop line
  for (let z = -90; z < 90; z += 0.8) rect(TRK - 1.4, z, TRK + 1.4, z + 0.3, '#6a5a48');
  for (const s of [-0.75, 0.75]) rect(TRK + s - 0.06, -90, TRK + s + 0.06, 90, '#8a8e92');
  rect(cx + 24, cz - 2.5, TRK - 4, cz + 2.5, '#d8ccb0');                              // the path to the bridge
  rect(cx + 14, cz - 2, cx + 25, cz + 2, '#b8b2a4');                                  // the earth bridge over the moat
});

// ---- the stone walls (ishigaki) of the bailey, rising out of the moat ----------------------------------------------------
const stone = (P) => { const { box } = P; feltBase(P, '#b8b2a4', 0.1); P.layer((g) => { g.strokeStyle = '#7a7468'; g.lineWidth = 0.05; const q = P2.rng(5); for (let y = box.y0; y < box.y1; y += 0.55) { g.beginPath(); g.moveTo(box.x0, y); g.lineTo(box.x1, y); g.stroke(); for (let x = box.x0 + q() * 0.8; x < box.x1; x += 0.6 + q() * 0.8) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 0.55); g.stroke(); } } }, '#7a7468', { lip: 0.3 }); P.innerShade('#2a2620', { alpha: 0.3, blurPx: 8 }); };
const grass = (P) => { feltBase(P, '#8a9c58', 0.08); P.marks('dab', { color: '#6f8248', alpha: 0.35, size: 0.06, density: 0.5 }); };
popup(null, null, { node: (() => { const G = new H.THREE.Group(); G.add(standing(plan(30, 30), 3.2, { wall: stone, roof: grass }, 10200)); return G; })(), height: 3.2, x: CASTLE[0], z: CASTLE[1], yaw: 0, level: true, solid: 12 });

// ---- the keep: a stepped stone base, five tiers of white walls under green roofs, the gold on top -----------------------------
{ const wall = (P) => { const { box } = P; feltBase(P, '#f4f2ec', 0.05); P.layer((g) => { g.fillStyle = '#2a3a3a'; const n = Math.max(2, Math.round(box.w / 1.4)); for (let i = 0; i < n; i++) g.fillRect(box.x0 + (i + 0.3) * box.w / n, box.y0 + box.h * 0.35, box.w / n * 0.4, box.h * 0.32); }, '#2a3a3a', { lip: 0.4 }); P.layer((g) => { g.fillStyle = '#e0b040'; g.fillRect(box.x0 - 1, box.y1 - box.h * 0.1, box.w + 2, box.h * 0.06); }, '#e0b040', { lip: 0.3 }); P.innerShade('#2a3038', { alpha: 0.2, blurPx: 6 }); };
  const top = (P) => { const { box } = P; feltBase(P, '#2a3a3a', 0.05); P.layer((g) => { g.fillStyle = '#e0b040'; const n = Math.round(box.w / 1.6); for (let i = 0; i < n; i++) { const x = box.x0 + (i + 0.5) * box.w / n; g.beginPath(); g.ellipse(x, box.y0 + box.h * 0.45, box.w / n * 0.32, box.h * 0.2, 0, 0, 7); g.fill(); } g.fillRect(box.x0 - 1, box.y1 - box.h * 0.12, box.w + 2, box.h * 0.08); g.fillRect(box.x0 - 1, box.y0, box.w + 2, box.h * 0.08); }, '#e0b040', { lip: 0.5 }); P.innerShade('#0a1010', { alpha: 0.24, blurPx: 6 }); };
  const roof = (P) => { feltBase(P, '#5a9a8a', 0.08); P.layer((g) => { g.fillStyle = '#7ab8a6'; for (let x = P.box.x0; x < P.box.x1; x += P.box.w * 0.03) g.fillRect(x, P.box.y0 - 1, P.box.w * 0.01, P.box.h + 2); }, '#7ab8a6', { lip: 0.4 }); P.innerShade('#1a3a34', { alpha: 0.3, blurPx: 7 }); };
  const gold = (P) => { feltBase(P, '#e0b040', 0.06); P.innerShade('#6a4a1a', { alpha: 0.3, blurPx: 4 }); };
  const gablePts = (w, h) => P2.fromDrawing((g) => D.poly(g, [[-w / 2, 0], [w / 2, 0], [0, h]]), { w: w + 0.2, h: h + 0.1, name: 'gable' });
  const gableP = (P) => { const { box } = P; feltBase(P, '#f4f2ec', 0.05); P.layer((g) => { g.strokeStyle = '#5a9a8a'; g.lineWidth = 0.35; g.beginPath(); g.moveTo(box.x0 + 0.1, box.y0 + 0.15); g.lineTo(0, box.y1 - 0.1); g.lineTo(box.x1 - 0.1, box.y0 + 0.15); g.stroke(); g.fillStyle = '#e0b040'; g.beginPath(); g.arc(0, box.y0 + box.h * 0.4, box.h * 0.12, 0, 7); g.fill(); }, '#5a9a8a', { lip: 0.4 }); };
  const G = new H.THREE.Group();
  G.add(standing(plan(17, 15), 2.2, { wall: stone, roof: stone }, 10300));
  G.add(standing(plan(15, 13), 2.2, { wall: stone, roof: stone }, 10301, { y: 2.2 }));
  G.add(standing(plan(13.4, 11.6), BASE_H - 4.4, { wall: stone, roof: stone }, 10302, { y: 4.4 }));
  const tiers = [[12.4, 10.6, 3.0], [10.6, 9.0, 2.6], [8.8, 7.4, 2.4], [7.2, 6.0, 2.2], [5.8, 4.8, 2.4]];
  let y = BASE_H;
  tiers.forEach(([w, d, h], i) => {
    const last = i === tiers.length - 1;
    G.add(standing(plan(w, d), h, { wall: last ? top : wall, roof: wall }, 10310 + i, { y }));
    y += h;
    G.add(standing(plan(w + 2.6, d + 2.6), 0.35, { wall: roof, roof: roof }, 10320 + i, { y, roof: 'pyramid', roofH: last ? 2.4 : 1.1 }));
    if (!last) { const gw = w * (i % 2 ? 0.45 : 0.6), gh = 1.5; for (const [gx, gz, ry] of [[0, -(d / 2 + 0.9), Math.PI], [w / 2 + 0.9, 0, Math.PI / 2]]) G.add(card(gablePts(gw, gh), gableP, 10330 + i, { x: gx, y: y + 0.2, z: gz, ry })); }
    y += last ? 0 : 0.6;
  });
  G.add(standing(plan(2.8, 0.5), 0.5, { wall: roof, roof: roof }, 10340, { y: y + 2.1 }));   // the ridge
  for (const s of [-1, 1]) G.add(standing(plan(0.45, 0.45), 1.1, { wall: gold, roof: gold }, 10341, { x: s * 1.4, y: y + 2.4 }));   // the shachihoko
  const keep = popup(null, null, { node: G, height: y + 4, x: CASTLE[0], z: CASTLE[1], yaw: 0, level: true, solid: 8 });
  keep.group.position.y += 3.2;
}
K.jpSign('大阪城', 'おおさかじょう', 'Osaka Castle', TRK - 5.5, -12, { yaw: Math.PI / 2 + 0.35, scale: 1.1, stripe: '#2a3a3a' });

// ---- cherry trees round the moat and through the park, a few pines; visitors on the path -----------------------------------------
let tk = 0;
for (let x = -66; x <= 66; x += 5) for (let z = -86; z <= 86; z += 5) {
  rnd = P2.rng(10400 + tk++);
  const jx = x + (rnd() - 0.5) * 3, jz = z + (rnd() - 0.5) * 3;
  if (Math.abs(jx - CASTLE[0]) < 27 && Math.abs(jz - CASTLE[1]) < 27) continue;
  if (Math.abs(jx - TRK) < 5) continue;
  if (jx > TRK - 6 && jz > -60 && jz < 60) continue;                        // keep the near side clear for the camera
  if (rnd() < 0.35) continue;
  const [pts, paint] = (rnd() < 0.7 ? K.sakura : K.greenTree)(Math.floor(rnd() * 6));
  K.STANDING.push(popup(pts, paint, { x: jx, z: jz, yaw: Math.PI / 2 + (rnd() - 0.5) * 0.4, scale: 0.85 + rnd() * 0.4, solid: 1.5, res: 0.6 }));
}
// a ring of sakura on the bailey inside the walls
for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, x = CASTLE[0] + Math.cos(a) * 12.5, z = CASTLE[1] + Math.sin(a) * 12.5; rnd = P2.rng(10500 + k); const [pts, paint] = K.sakura(k % 5); const p = popup(pts, paint, { x, z, yaw: Math.PI / 2, scale: 0.7, solid: 1, res: 0.6 }); p.group.position.y += 3.2; }
for (let i = 0; i < 10; i++) { rnd = P2.rng(10600 + i); K.person(10600 + i, { x: CASTLE[0] + 26 + rnd() * 12, z: CASTLE[1] + (rnd() - 0.5) * 4, yaw: Math.PI / 2 + (rnd() - 0.5) * 0.6 }); }
// the city skyline far behind the castle
for (let k = 0; k < 24; k++) { rnd = P2.rng(10700 + k); const z = -70 + k * 6 + rnd() * 2, h = 6 + rnd() * 14; K.STANDING.push(popup(null, null, { node: K.block(10700 + k, { w: 5, d: 5, h, col: ['#d8d2c6', '#c8c4ba', '#e2dcd0'][k % 3] }), height: h, x: -62 + rnd() * 4, z, yaw: 0, level: true, res: 0.5 })); }
K.catenary({ z0: -84, z1: 86, every: 10, side: 1, off: 2.4 });

// ---- the loop-line train --------------------------------------------------------------------------------------------------
const ENG = K.emu(ENGINE_Z, { livery: 'loop', cars: 6 });
const trainS = K.motion({ speed: 7, accel: 50, start: 0 });
const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 4, seed: 102, wind: [0.4, 0.2], box: { w: 40, d: 34, h: 14 } });
life.flock({ size: 5, every: 5, height: 22, colors: ['#3a3040', '#4a3a44'] });
life.fallers({ count: 50, colors: [JC.sakura, JC.sakuraB, '#ffffff'], cut: 'leaf', size: [0.12, 0.2] });
const CUTS = [3.2];
const shot = (t) => {
  if (t < CUTS[0]) { const u = ease(0, CUTS[0], t); return { tgt: [TRK - 10 - 6 * u, 9 + 3 * u, 2], azim: Math.PI / 2 + 0.14, pitchDeg: 9 + 2 * u, dist: 60 + 6 * u, deep: true }; }
  const u = ease(CUTS[0], LEN, t); return { tgt: [CASTLE[0] + 4, 13 + 3 * u, CASTLE[1]], azim: Math.PI / 2 - 0.25 + 0.3 * u, pitchDeg: 10 + 10 * u, dist: 62 + 14 * u, deep: true };
};
runFilm(H, K, { LEN, CUTS, shot, trainS, ENG, ENGINE_Z, steam: null, life, reveal: { z0: -60, z1: 80, start: 0.0, dur: 1.4 } });
