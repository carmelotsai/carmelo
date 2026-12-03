// Segment 6 of the round-island film: 台北 Taipei, the railway underground. A pop-up cutaway: the city stands on a thick
// slab of street and soil, and under it, opened toward us like a page cut through, the tunnel where the paper Shay
// runs between tiled walls and lamps. Above, the blocks, the street trees and 台北101 rise. It never stops.
//
// PAPER SPEC
// BRIEF    a cross-section diorama: the tunnel at the bottom (tiled wall, lamps, the line), a soil band with pipes in
//          the cut face, the street deck on top with blocks, trees and the green-blue tower of 101 in eight flared
//          sections with its spire. Dusk, windows lit.
// PALETTE  soil #6e5240 / #8a6a50, tile #d8d4c6, deck street #7a7a80, lane white #efe8d6, blocks #cfc4b4 #b8ae9e #e0d6c4,
//          101 glass #5f8f98 / #7fb0b4, trim #c8d4d0, trees #5f8a54.
// LIGHT    dusk: warm low key, violet fill, glowing windows and lamps.
// FORMAT   1080x1920, 7 s; segment 6 of 9.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness, MOODS } from '../harness.js';
import { createRailKit } from '../rail-kit.js';
import { runFilm, ease } from './film.js';

const C = { soil: '#6e5240', soilL: '#8a6a50', tile: '#d8d4c6', street: '#7a7a80', lane: '#efe8d6', glass: '#5f8f98', glassL: '#7fb0b4', trim: '#c8d4d0', tree: '#5f8a54' };
const tX = () => 0, tDir = () => 0;
const ENGINE_Z = -22, LEN = 7.5;
const ROOF = 5.0, DECK_T = 6.6, NEAR = -3.3, WALL = 3.1;    // the tunnel's ceiling, the street's height, the cut face, the back wall
const DUSK = { ...MOODS.dusk, dir: [-0.82, 0.5, 0.3], post: { ...MOODS.dusk.post, hazeStart: 40, hazeEnd: 140, hazeAmount: 0.35 } };
const H = createHarness({
  ground: C.soil, stock: '#efe8dc',
  bounds: { x0: -70, x1: 80, z0: -90, z1: 50 },
  view: { pitch: 30, dist: 70, target: [6, 8, -10] },
  moods: { ...MOODS, tdusk: DUSK }, mood: 'tdusk',
  lens: { ao: 1.4, aoRadius: 1.8, aoTint: '#2a2030', contrast: 1.1, shadowLift: 0.03 },
  roam: true, autoOpen: false, crossTurn: 40,
});
const K = createRailKit(H, { x: tX, dir: tDir, colors: { green: C.tree } });
const { D, feltBase, popup, standing, card, plan } = K;
let rnd = P2.rng(6601);

// ---- the printed ground: the cut plane in front of the tunnel (soil with stones), the line in the tunnel ------------
H.printGround(({ g, ppu, X, Z, rnd: gr, washes, torn, band, ribbon, drifts }) => {
  washes([C.soil, '#76584a', '#644a3a', C.soil]);
  torn([[NEAR - 0.4, -90], [WALL + 0.4, -90], [WALL + 0.4, 50], [NEAR - 0.4, 50]], '#8e8a82', 'rgba(0,0,0,0)');   // the tunnel floor
  K.printTrack({ g, ppu, X, Z, torn, band, ribbon }, { bed: '#a8a49a', z0: -90, z1: 50 });
  drifts((x, y) => { g.fillStyle = P2.rgba(gr() < 0.5 ? '#9a7a5e' : '#4e3a2e', 0.6); g.beginPath(); g.ellipse(x, y, 1.4 + gr() * 1.4, 1.0, gr() * 3, 0, 7); g.fill(); }, { n: 7000, inside: 0.3 });
});

// ---- paints ---------------------------------------------------------------------------------------------------------
const paintTile = (P) => { const { box } = P; feltBase(P, C.tile, 0.06);
  P.layer((g) => { g.fillStyle = '#b8b2a2'; for (let y = box.y0; y < box.y1; y += 0.4) g.fillRect(box.x0 - 1, y, box.w + 2, 0.03); for (let x = box.x0; x < box.x1; x += 0.6) g.fillRect(x, box.y0 - 1, 0.03, box.h + 2); }, '#b8b2a2', { lip: 0.3 });
  P.layer((g) => { g.fillStyle = '#3f6f8a'; g.fillRect(box.x0 - 1, box.y0 + box.h * 0.45, box.w + 2, box.h * 0.08); }, '#3f6f8a', { lip: 0.6 });
  P.glow((g) => { for (let x = box.x0 + 2; x < box.x1; x += 5) { g.beginPath(); g.ellipse(x, box.y0 + box.h * 0.82, 0.7, 0.18, 0, 0, 7); g.fill(); } });
  P.layer((g) => { g.fillStyle = '#fff2c8'; for (let x = box.x0 + 2; x < box.x1; x += 5) { g.beginPath(); g.ellipse(x, box.y0 + box.h * 0.82, 0.6, 0.14, 0, 0, 7); g.fill(); } }, '#fff2c8', { lip: 0.5 });
  P.innerShade('#1a1a22', { alpha: 0.3, blurPx: 8 }); };
const paintCut = (P) => { const { box } = P; feltBase(P, C.soil, 0.1);   // the cut face of the slab: concrete lid, soil, pipes, asphalt on top
  P.layer((g) => { g.fillStyle = '#a8a49a'; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.22 + 1); }, '#a8a49a', { lip: 0.8 });
  P.layer((g) => { g.fillStyle = C.soilL; const r = P2.rng(3); for (let k = 0; k < box.w * 1.2; k++) { g.beginPath(); g.ellipse(box.x0 + box.w * r(), box.y0 + box.h * (0.3 + r() * 0.45), 0.25, 0.12, 0, 0, 7); g.fill(); } }, C.soilL, { lip: 0.5 });
  P.layer((g) => { for (const [col, yy, rr] of [['#3f6f9a', 0.5, 0.17], ['#c8a040', 0.62, 0.12], ['#5a5a60', 0.42, 0.2]]) { g.fillStyle = col; for (let x = box.x0 + 1 + rr * 20; x < box.x1; x += 9 + rr * 30) { g.beginPath(); g.arc(x, box.y0 + box.h * yy, rr * box.h * 0.8, 0, 7); g.fill(); } } }, '#3f6f9a', { lip: 0.9 });
  P.layer((g) => { g.fillStyle = '#4a4a50'; g.fillRect(box.x0 - 1, box.y1 - box.h * 0.12, box.w + 2, box.h * 0.12 + 1); }, '#4a4a50', { lip: 0.8 });
  P.innerShade('#1e140e', { alpha: 0.3, blurPx: 7 }); };
const paintStreet = (P) => { const { box } = P; feltBase(P, C.street, 0.06);
  P.layer((g) => { g.fillStyle = '#9a968e'; for (let y = box.y0; y < box.y1; y += 14) g.fillRect(box.x0 - 1, y + 3, box.w + 2, 0.001); g.fillStyle = '#b8b2a6'; g.fillRect(box.x0 + 1.2, box.y0 - 1, 1.8, box.h + 2); }, '#b8b2a6', { lip: 0.5 });   // the sidewalk along the cut
  P.layer((g) => { g.fillStyle = C.lane; for (let y = box.y0; y < box.y1; y += 2.2) g.fillRect(box.x0 + 6.4, y, 0.14, 1.1); g.fillRect(box.x0 + 3.2, box.y0 - 1, 0.1, box.h + 2); g.fillRect(box.x0 + 9.6, box.y0 - 1, 0.1, box.h + 2); }, C.lane, { lip: 0.4 });
  P.innerShade('#1a1a20', { alpha: 0.18, blurPx: 8 }); };
const paintBlockTop = (P) => { feltBase(P, '#b4ac9e', 0.06); P.innerShade('#2a2620', { alpha: 0.2, blurPx: 6 }); };

// ---- the tunnel and the street slab over it -------------------------------------------------------------------------
const SEG = 10, DW = 60;                                                // slabs 60 wide, from the cut face back
for (let k = 0, zc = -85; zc < 52; zc += SEG, k++) {
  const G = new H.THREE.Group(), s = 6600 + k * 29;
  G.add(standing(plan(DW, SEG), DECK_T - ROOF, { wall: [paintCut, paintCut, paintCut, paintCut], roof: paintStreet }, s, { x: NEAR + DW / 2, y: ROOF }));
  G.add(standing(plan(0.4, SEG), ROOF, { wall: paintTile, roof: paintTile }, s + 1, { x: WALL }));
  const h = popup(null, null, { node: G, height: DECK_T, x: 0, z: zc, yaw: 0, level: true }); K.STANDING.push(h);
}
// the deck the city stands on: pieces on it are placed in its frame (world x, z; y from the street)
const DECKG = new H.THREE.Group(); DECKG.position.set(0, DECK_T, 0); H.scene.add(DECKG);
let ord = 0;
const onDeck = (node, x, z, height, o = {}) => popup(null, null, { node, height, x, z, yaw: 0, level: true, parent: DECKG, order: (ord++) * 0.01 + (40 - z) / 5, ...o });

// ---- the train -----------------------------------------------------------------------------------------------------
// the name board mounted on the cut face above the tunnel mouth, facing the camera: on the back wall the passing train hid it
{ const sc = 0.85, h = K.stationSign('台北', 'Taipei', NEAR - 0.08, -4, { yaw: -Math.PI / 2, scale: sc, post: 0.1 }); h.group.position.y = ROOF + 0.05 - 0.1 * sc; K.STANDING.push(h); }
const ENG = K.train(ENGINE_Z, { coaches: 4 });

// ---- the city on the deck ----------------------------------------------------------------------------------------------
const paintBlock = (col, seed) => (P) => { const { box } = P; feltBase(P, col, 0.08);
  P.layer((g) => { g.fillStyle = '#4a5260'; const r = P2.rng(seed); for (let y = box.y0 + 0.6; y < box.y1 - 0.5; y += 1.2) for (let x = box.x0 + 0.4; x < box.x1 - 0.6; x += 1.0) if (r() < 0.7) D.rect(g, x, y, 0.55, 0.65, 0.04); }, '#4a5260', { lip: 0.6 });
  P.glow((g) => { const r = P2.rng(seed + 1); for (let y = box.y0 + 0.6; y < box.y1 - 0.5; y += 1.2) for (let x = box.x0 + 0.4; x < box.x1 - 0.6; x += 1.0) if (r() < 0.35) D.rect(g, x, y, 0.55, 0.65, 0.04); });
  P.innerShade('#2a2030', { alpha: 0.26, blurPx: 7 }); };
const cols = ['#e0d6c4', '#cfc4b4', '#b8ae9e', '#efe4d2', '#c8bca8'];
const T101 = { x: 17, z: 14 };
let bk = 0;
for (let gx = 15; gx < 56; gx += 6.5) for (let gz = -86; gz < 48; gz += 6.5) {
  rnd = P2.rng(6900 + bk);
  const x = gx + (rnd() - 0.5) * 1.2, z = gz + (rnd() - 0.5) * 1.2;
  if (Math.hypot(x - T101.x, z - T101.z) < 9 || rnd() < 0.15) { bk++; continue; }
  const w = 3.6 + rnd() * 1.6, d = 3.6 + rnd() * 1.6, hh = 3 + rnd() * (x > 30 ? 13 : 7), G = new H.THREE.Group();
  G.add(standing(plan(w, d), hh, { wall: paintBlock(cols[bk % 5], bk), roof: paintBlockTop }, 7100 + bk * 3));
  onDeck(G, x, z, hh, { res: 0.7 }); bk++;
}
// the street trees along the sidewalk and the median
const TREES = [0, 1, 2].map((i) => { const [pts, paint] = K.broadleaf(i); return { pts, mat: H.printed(pts, paint, { res: 0.7 }) }; });
for (let z = -86; z < 48; z += 4.4) for (const x of [NEAR + 2.1, NEAR + 12.4]) { rnd = P2.rng(7700 + z * 7 + x); const v = TREES[Math.floor(rnd() * 3)]; popup(v.pts, null, { materials: v.mat, x, z, yaw: -0.9, scale: 0.42 + rnd() * 0.1, sway: 0.3, parent: DECKG, order: (40 - z) / 5 + 0.5 }); }

// ---- 台北101: a podium, eight flared sections, the crown and the spire -------------------------------------------------
{ const glass = (P) => { const { box } = P; feltBase(P, C.glass, 0.1);
    P.layer((g) => { g.fillStyle = P2.shade(C.glass, -0.2); for (let x = box.x0 + 0.3; x < box.x1; x += 0.5) g.fillRect(x, box.y0 - 1, 0.06, box.h + 2); }, P2.shade(C.glass, -0.2), { lip: 0.4 });
    P.glow((g) => { const r = P2.rng(Math.round(box.w * 100)); for (let y = box.y0 + 0.3; y < box.y1 - 0.2; y += 0.5) for (let x = box.x0 + 0.2; x < box.x1 - 0.2; x += 0.5) if (r() < 0.3) g.fillRect(x, y, 0.3, 0.25); });
    P.layer((g) => { g.fillStyle = C.glassL; g.fillRect(box.x0 - 1, box.y1 - box.h * 0.1, box.w + 2, box.h * 0.1 + 1); }, C.glassL, { lip: 0.6, rim: 0.6 });
    P.innerShade('#142228', { alpha: 0.3, blurPx: 7 }); };
  const trim = (P) => { feltBase(P, C.trim, 0.08); P.innerShade('#2a3436', { alpha: 0.25, blurPx: 5 }); };
  const G = new H.THREE.Group(); let y = 0;
  const add = (w, h, paint, seed, roof = trim) => { G.add(standing(plan(w, w), h, { wall: paint, roof }, seed, { y })); y += h; };
  add(9, 2.2, glass, 7900); add(7.2, 3.2, glass, 7901); add(6.0, 2.2, glass, 7902);
  for (let k = 0; k < 8; k++) { add(4.0, 1.0, glass, 7910 + k * 4); add(4.5, 1.0, glass, 7911 + k * 4); add(5.0, 1.0, glass, 7912 + k * 4); add(5.5, 0.3, trim, 7913 + k * 4); }   // the eight sections, each flaring out at its top
  add(3.6, 1.6, glass, 7940); add(2.6, 1.3, trim, 7941); add(1.6, 1.2, glass, 7942);
  G.add(standing(P2.shape.ngon(8, 0.18), 6.5, { wall: trim, roof: trim }, 7943, { y }));
  // the 如意 (ruyi) discs on the lowest section's faces
  for (const [ry, dx, dz] of [[0, 0, 3.62], [Math.PI / 2, 3.62, 0], [Math.PI, 0, -3.62], [-Math.PI / 2, -3.62, 0]]) G.add(card(K.disc(0.7), trim, 7950 + ry, { x: dx, y: 3.4, z: dz, ry }));
  const top = y + 6.5;
  onDeck(G, T101.x, T101.z, top, {});
  H.lamp(T101.x, DECK_T + top * 0.6, T101.z, 1.4, 30); }

// ---- life ----------------------------------------------------------------------------------------------------------
const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 4, seed: 66, wind: [0.3, 0.1], box: { w: 40, d: 34, h: 16 } });
life.flock({ size: 5, every: 7, height: 22, colors: ['#2a2434', '#3a3040'] });

// ---- the film: 7 s: the city and 101 over the cut, then down into the tunnel alongside the train --------------------
const trainS = K.motion({ speed: 3.2, accel: 50, start: 0 });
const CUTS = [3.5];
const shot = (t) => {
  if (t < CUTS[0]) { const u = ease(0, CUTS[0], t), z = ENGINE_Z + trainS(t); return { tgt: [10, 22 - 4 * u, z + 16], azim: -0.58 + 0.08 * u, pitchDeg: 13 - 2 * u, dist: 112 - 10 * u, deep: true }; }
  const u = ease(CUTS[0], LEN, t), z = ENGINE_Z + trainS(t) - 1; return { tgt: [0.5, 3.4, z], azim: -Math.PI / 2 + 0.32 - 0.1 * u, pitchDeg: 9 + 2 * u, dist: 30, deep: true };
};
runFilm(H, K, { LEN, CUTS, shot, trainS, ENG, ENGINE_Z, steam: null, life, reveal: { z0: ENGINE_Z - 20, z1: ENGINE_Z + 50, start: 0.05, dur: 2.2 } });
