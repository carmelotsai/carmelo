// Stop 1 of the Kinmen film: 水頭 Shuitou. The cruise ship glides in to the quay; the island bus pulls away
// north along the shore road past the 得月樓 gun tower, the Western-style 洋樓 and the red Minnan houses of the old
// village. Northbound, so the bus runs UP the frame (the camera behind it).
//
// PAPER SPEC
// BRIEF    the south-west shore: the sea on the left, the quay and the road along it, the old village on the right.
// SUBJECT  the cruise ship beside the bus; then the bus with the grey tower and the red roofs.
// PALETTE  sea #3f7f9a #5f9fb0 #8fc4c4, quay #c9c2b0, land #8a9a62 #a0a86c, brick #b5523a, tile #a8402c, tower #b8b2a4.
// LIGHT    clear morning, warm.
// FORMAT   1080x1920, 7.5 s.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { boxFold } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from '../harness.js';
import { createBusKit, KC } from '../bus-kit.js';
import { runFilm, ease } from './film.js';

const C = { deep: '#3f7f9a', mid: '#5f9fb0', shallow: '#8fc4c4', foam: '#f4f1e8', quay: '#c9c2b0', land: '#8a9a62', landB: '#a0a86c', sand: '#e3d6b4' };
const tX = (z) => 2 + Math.sin(z * 0.035 + 0.6) * 2.4;
const tDir = (z) => Math.atan2(tX(z + 0.5) - tX(z - 0.5), 1);
const SHORE = (z) => tX(z) + 5.2;                                       // the quay edge, on the +x side (screen left from behind)
const ENGINE_Z = -26, LEN = 7.5, SIGN_Z = 2;

const H = createHarness({
  ground: C.land, stock: '#f6f2e8',
  bounds: { x0: -60, x1: 90, z0: -90, z1: 70 },
  view: { yaw: 197, pitch: 46, dist: 60, target: [tX(-10), 2, -10] },
  lens: { ao: 1.6, aoRadius: 1.8, aoTint: '#2a3a44', exposure: 0.84, contrast: 1.12, shadowLift: 0.01 },
  roam: true, autoOpen: false, crossTurn: 40,
});
const K = createBusKit(H, { x: tX, dir: tDir });
const { D, feltBase, tPt, popup, standing, plan, card, lying } = K;
let rnd = P2.rng(1101);

H.printGround((ctx) => {
  const { g, ppu, X, Z, rnd: gr, washes, torn, band, drifts } = ctx;
  washes([C.land, C.landB, '#94a066', C.land, '#a6aa70']);
  const sea = (off, col, fringe) => { const pts = []; for (let z = -90; z <= 70; z += 1) pts.push([SHORE(z) + off, z]); pts.push([90, 70], [90, -90]); torn(pts, col, fringe); };
  sea(-2.2, C.quay, 'rgba(250,246,236,0.5)');                           // the quay apron
  sea(0, C.shallow, 'rgba(244,241,232,0.6)'); sea(5, C.mid, 'rgba(0,0,0,0)'); sea(18, C.deep, 'rgba(0,0,0,0)');
  for (let k = 0; k < 360; k++) { const z = -90 + gr() * 160, o = 1 + Math.pow(gr(), 1.5) * 60, x = SHORE(z) + o, l = (0.8 + gr() * 1.6) * ppu;
    g.strokeStyle = P2.rgba(C.foam, o < 4 ? 0.7 : 0.4); g.lineWidth = 0.1 * ppu; g.beginPath(); g.moveTo(X(x), Z(z) - l / 2); g.quadraticCurveTo(X(x) + 0.15 * ppu, Z(z), X(x), Z(z) + l / 2); g.stroke(); }
  for (let z = -90; z < 70; z += 2.4) { g.fillStyle = P2.rgba('#8a8478', 0.8); g.fillRect(X(SHORE(z) - 0.15), Z(z) - 0.3 * ppu, 0.3 * ppu, 0.6 * ppu); }   // bollards along the quay edge
  // the old village's lanes, granite paving between the houses
  for (let k = 0; k < 40; k++) { const z = -10 + k * 1.3, x = tX(z) - 10 - (k % 5) * 3; g.fillStyle = P2.rgba(KC.granite, 0.5); g.fillRect(X(x), Z(z), 2.2 * ppu, 0.9 * ppu); }
  { const cx = SHORE(20) + 9; torn([[SHORE(4) - 1, 4], [cx + 10, 6], [cx + 11, 30], [SHORE(34) - 1, 34]], '#d8d0bc', 'rgba(250,246,236,0.5)');   // the Mazu park's headland, paved
    torn([[cx - 8.5, 13], [cx + 8.5, 13], [cx + 8.5, 27], [cx - 8.5, 27]], '#7f9a4e', 'rgba(0,0,0,0)');
    g.strokeStyle = P2.rgba('#b8ae98', 0.6); g.lineWidth = 0.06 * ppu; for (let z = 5; z < 13; z += 1.2) { g.beginPath(); g.moveTo(X(SHORE(z)), Z(z)); g.lineTo(X(cx + 10), Z(z)); g.stroke(); } }
  K.printRoad(ctx, { z0: -90, z1: 70 });
  drifts((x, y) => { if (gr() < 0.7) { g.strokeStyle = P2.rgba(gr() < 0.5 ? '#6f7e4a' : '#a6aa70', 0.7); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (gr() - 0.5) * 3, y - 3 - gr() * 4); g.stroke(); } }, { n: 4000, inside: 0.4 });
});

// ---- the bus, and the cruise ship gliding in to the quay ------------------------------------------------------------------
const BUS = K.placeBus(ENGINE_Z);
const FERRY_X = SHORE(0) + 9.5;
// the cruise ship: a long white hull with a navy waterline and a blue sheer stripe, five decks of balconies stepping up,
// a row of orange lifeboats, a glassy teal top deck, a white funnel and a radar dome
const ferry = (() => {
  const G = new H.THREE.Group(), s = 1300, L = 32, HW = 3.4, HH = 3.4;
  const hullSec = [[-HW, HH], [HW, HH], [HW - 0.5, 0.0], [-HW + 0.5, 0.0]];
  const paintHull = (P) => { const { box } = P; feltBase(P, '#f4f2ec', 0.05);
    P.layer((g) => { g.fillStyle = '#1f2f5a'; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.16 + 1); }, '#1f2f5a', { lip: 0.8 });   // the navy waterline
    P.layer((g) => { g.fillStyle = '#2f5fc4'; g.fillRect(box.x0 - 1, box.y0 + box.h * 0.86, box.w + 2, box.h * 0.05); }, '#2f5fc4', { lip: 0.8 });   // the blue sheer stripe
    P.layer((g) => { g.fillStyle = '#3e4c58'; for (let x = box.x0 + box.w * 0.04; x < box.x1 - box.w * 0.04; x += box.w * 0.018) { g.beginPath(); g.arc(x, box.y0 + box.h * 0.55, box.h * 0.035, 0, 7); g.fill(); } }, '#3e4c58', { lip: 0.4 });   // portholes
    P.innerShade('#22303a', { alpha: 0.24, blurPx: 8 }); };
  const paintDeck = (P) => { feltBase(P, '#d8d4c8', 0.05); P.innerShade('#3a342a', { alpha: 0.2, blurPx: 7 }); };
  const balconies = (P) => { const { box } = P; feltBase(P, '#f6f4ee', 0.05); P.layer((g) => { g.fillStyle = '#3e4c58'; const n = Math.max(4, Math.round(box.w / (box.h * 0.42))); for (let i = 0; i < n; i++) g.fillRect(box.x0 + box.w * (i + 0.18) / n, box.y0 + box.h * 0.3, box.w * 0.64 / n, box.h * 0.5); }, '#3e4c58', { lip: 0.6 }); P.layer((g) => { g.fillStyle = P2.rgba('#e8ecef', 0.9); g.fillRect(box.x0 - 1, box.y0 + box.h * 0.26, box.w + 2, box.h * 0.08); }, '#e8ecef', { lip: 0.4 }); P.innerShade('#2a3038', { alpha: 0.22, blurPx: 6 }); };
  const lifeboats = (P) => { const { box } = P; feltBase(P, '#f6f4ee', 0.05); P.layer((g) => { g.fillStyle = '#2f5fc4'; g.fillRect(box.x0 - 1, box.y1 - box.h * 0.12, box.w + 2, box.h * 0.12 + 1); }, '#2f5fc4', { lip: 0.6 }); P.layer((g) => { g.fillStyle = '#3e4c58'; g.fillRect(box.x0 + box.w * 0.03, box.y0 + box.h * 0.12, box.w * 0.94, box.h * 0.5); }, '#3e4c58', { lip: 0.5 }); P.layer((g) => { g.fillStyle = '#f2a52a'; const n = Math.max(3, Math.round(box.w / (box.h * 1.3))); for (let i = 0; i < n; i++) D.rect(g, box.x0 + box.w * (i + 0.1) / n, box.y0 + box.h * 0.22, box.w * 0.8 / n, box.h * 0.4, box.h * 0.18); }, '#f2a52a', { lip: 0.8 }); P.innerShade('#2a3038', { alpha: 0.22, blurPx: 6 }); };
  const glass = (P) => { const { box } = P; feltBase(P, '#f6f4ee', 0.05); P.layer((g) => { g.fillStyle = '#3f9a9a'; g.fillRect(box.x0 + box.w * 0.02, box.y0 + box.h * 0.25, box.w * 0.96, box.h * 0.55); }, '#3f9a9a', { lip: 0.6 }); P.draw((g) => { g.fillStyle = P2.rgba('#e8f6f4', 0.5); for (let x = box.x0 + box.w * 0.03; x < box.x1; x += box.w * 0.04) g.fillRect(x, box.y0 + box.h * 0.25, box.w * 0.006, box.h * 0.55); }); P.innerShade('#1a3a3a', { alpha: 0.22, blurPx: 6 }); };
  G.add(lying(hullSec, L, { wall: paintHull, roof: paintDeck }, s, { z: -L / 2 }));
  G.add(card(P2.fromDrawing((g) => D.poly(g, [[-HW, 0], [HW, 0], [0, 6.5]]), { w: HW * 2 + 0.2, h: 6.7, name: 'bow' }), paintDeck, s + 5, { y: HH, z: L / 2, rx: -Math.PI / 2 }));   // the pointed bow
  G.add(card(hullSec, (P) => { const { box } = P; paintHull(P); P.draw((g) => K.text(g, '金門', 0, box.y0 + box.h * 0.4, box.h * 0.2, '#1f2f5a')); }, s + 6, { z: -L / 2 - 0.05, ry: Math.PI }));   // the stern, its name
  let y = HH;
  for (const [w, len, h, z, paint, k] of [[6.4, 27, 1.5, -1.5, lifeboats, 0], [6.2, 26, 1.1, -1.5, balconies, 1], [6.0, 25, 1.1, -1.8, balconies, 2], [5.8, 23, 1.1, -2.2, balconies, 3], [5.6, 20, 1.1, -2.6, balconies, 4], [5.0, 14, 1.2, -1.0, glass, 5]]) { G.add(standing(plan(w, len), h, { wall: paint, roof: paintDeck }, s + 10 + k * 10, { y, z })); y += h; }
  G.add(standing(plan(2.2, 3.4), 2.4, { wall: (P) => { const { box } = P; feltBase(P, '#f6f4ee', 0.05); P.layer((g) => { g.fillStyle = '#2f5fc4'; g.fillRect(box.x0 - 1, box.y0 + box.h * 0.55, box.w + 2, box.h * 0.2); }, '#2f5fc4', { lip: 0.8 }); P.innerShade('#2a3038', { alpha: 0.22, blurPx: 6 }); }, roof: (P) => feltBase(P, '#2a2a2a', 0.06) }, s + 80, { y, z: -9 }));   // the funnel
  G.add(standing(P2.shape.ngon(10, 0.6), 0.9, { wall: (P) => feltBase(P, '#f6f4ee', 0.05), roof: (P) => feltBase(P, '#f6f4ee', 0.05) }, s + 90, { y, z: 1, roof: 'pyramid', roofH: 0.6 }));   // the radar dome
  G.add(standing(plan(0.25, 0.25), 2.2, { wall: (P) => feltBase(P, '#e8e6e0', 0.05), roof: (P) => feltBase(P, '#e8e6e0', 0.05) }, s + 95, { y, z: 3.5 }));   // the mast
  return popup(null, null, { node: G, height: 14, x: FERRY_X, z: 0, yaw: 0, level: true });
})();
K.STANDING.push(ferry);
const FERRY_Y = ferry.group.position.y;
const ferryZ = (t) => -40 + 24 * (1 - Math.pow(1 - Math.min(1, t / 7.5), 2));   // easing in to its berth

// ---- 媽祖 the great white granite Mazu of 料羅灣, watching over the harbour from her grey plinth on the quay ---------------
const MAZU_Z = 20, MAZU_X = SHORE(20) + 9;
{ const ST = '#f4f2ec', SD = '#c8c2b4';
  const mazuPts = P2.fromDrawing((g) => {
    D.poly(g, [[-2.3, 0], [2.6, 0], [2.4, 0.5], [1.7, 2.2], [1.1, 4.6], [0.95, 6.3], [0.75, 6.9], [0.42, 7.05], [-0.42, 7.05], [-0.8, 6.85], [-0.95, 6.2], [-1.05, 4.6], [-1.3, 2.4], [-1.9, 0.6]]);   // the robe, flaring to a trailing hem
    D.rect(g, -0.32, 6.9, 0.64, 0.5); D.ell(g, 0, 7.75, 0.36, 0.44);                                   // neck and face
    D.poly(g, [[-0.5, 7.8], [0.5, 7.8], [0.56, 8.4], [0.38, 8.5], [-0.38, 8.5], [-0.56, 8.4]]);        // the crown
    D.rect(g, -0.5, 8.45, 1.0, 0.14); D.rect(g, -0.06, 8.5, 0.12, 0.25);                               // its flat board on top
    D.ell(g, -0.95, 5.6, 0.28, 0.3); D.rect(g, -1.05, 5.5, 0.18, 1.1, 0.06); }, { w: 5.4, h: 9.0, name: 'mazu' });
  const paintMazu = (front) => (P) => { const { box } = P; feltBase(P, ST, 0.06); P.marks('dab', { color: SD, alpha: 0.3, size: 0.04, density: 0.5 });
    P.draw((g) => { g.strokeStyle = P2.rgba('#8a8478', 0.55); g.lineWidth = 0.05; for (let k = 0; k < 9; k++) { const x0 = -0.6 + k * 0.17; g.beginPath(); g.moveTo(x0, 6.2); g.quadraticCurveTo(x0 + 0.5 + k * 0.08, 3.2, x0 * 1.6 + 0.9 + k * 0.12, 0.3); g.stroke(); }   // the long falling folds
      g.beginPath(); g.moveTo(-0.85, 6.6); g.quadraticCurveTo(0, 5.9, 0.9, 6.5); g.stroke(); g.beginPath(); g.moveTo(-0.9, 4.6); g.lineTo(1.0, 4.4); g.stroke(); });   // the collar, the sash
    if (front) { P.layer((g) => { g.fillStyle = SD; g.fillRect(-0.36, 8.05, 0.72, 0.08); for (let k = -2; k <= 2; k++) { g.beginPath(); g.arc(k * 0.16, 8.25, 0.06, 0, 7); g.fill(); } }, SD, { lip: 0.4 });   // the crown's beading
      P.layer((g) => { g.fillStyle = P2.rgba('#6a6458', 0.8); for (const sx of [-1, 1]) g.fillRect(sx * 0.14 - 0.07, 7.8, 0.14, 0.03); g.fillRect(-0.08, 7.52, 0.16, 0.03); }, '#6a6458', { lip: 0.3 });   // a calm face, eyes lowered
      P.layer((g) => { g.fillStyle = SD; g.beginPath(); g.ellipse(-0.2, 5.45, 0.42, 0.2, 0.2, 0, 7); g.fill(); }, SD, { lip: 0.5 }); }   // the hands folded at the waist, holding the tablet
    P.innerShade('#5a5448', { alpha: 0.28, blurPx: 6 }); };
  // the park on its headland, as at 料羅: a broad paved plaza with stone benches, a grassy mound terraced in clipped hedges,
  // a wide granite stair up its face, a low parapet in red and blue tile round the top, the dark stepped pedestal with its
  // carved frieze, and the goddess standing above it all, turned to greet the travellers coming in from the sea
  const G = new H.THREE.Group();
  const grey = (col) => (P) => { feltBase(P, col, 0.08); P.innerShade('#2a2e32', { alpha: 0.26, blurPx: 7 }); };
  const grass = (P) => { const { box } = P; feltBase(P, '#7f9a4e', 0.1); P.layer((g) => { g.fillStyle = '#5f7a38'; const q = P2.rng(1171); for (let k = 0; k < 14; k++) { const x = box.x0 + box.w * q(), y = box.y0 + box.h * q(); D.rect(g, x, y, box.w * (0.08 + q() * 0.1), box.h * 0.06, box.h * 0.03); } }, '#5f7a38', { lip: 0.8 }); P.innerShade('#2a3a18', { alpha: 0.24, blurPx: 8 }); };
  const bank = (P) => { const { box } = P; feltBase(P, '#86a052', 0.1); P.layer((g) => { g.fillStyle = '#5a7434'; const q = P2.rng(1172); for (let k = 0; k < 10; k++) { g.beginPath(); g.ellipse(box.x0 + box.w * q(), box.y0 + box.h * (0.25 + q() * 0.5), box.w * 0.05, box.h * 0.16, 0, 0, 7); g.fill(); } }, '#5a7434', { lip: 0.9 }); P.innerShade('#2a3a18', { alpha: 0.26, blurPx: 7 }); };   // the clipped hedges on the slope
  const parapet = (P) => { const { box } = P; feltBase(P, '#d8d0c0', 0.06); P.layer((g) => { g.fillStyle = '#b8483a'; g.fillRect(box.x0 - 1, box.y1 - box.h * 0.3, box.w + 2, box.h * 0.3 + 1); g.fillStyle = '#3f7fa8'; g.fillRect(box.x0 - 1, box.y0 + box.h * 0.2, box.w + 2, box.h * 0.35); }, '#b8483a', { lip: 0.6 }); P.innerShade('#3a3028', { alpha: 0.22, blurPx: 5 }); };
  const frieze = (P) => { const { box } = P; feltBase(P, '#5a6068', 0.08); P.layer((g) => { g.fillStyle = '#7a8a98'; g.fillRect(box.x0 - 1, box.y0 + box.h * 0.2, box.w + 2, box.h * 0.6); }, '#7a8a98', { lip: 0.6 }); P.draw((g) => { g.strokeStyle = P2.rgba('#3a4048', 0.7); g.lineWidth = box.h * 0.04; for (let x = box.x0 + box.w * 0.04; x < box.x1; x += box.w * 0.09) { g.beginPath(); g.moveTo(x, box.y0 + box.h * 0.3); g.bezierCurveTo(x + box.w * 0.03, box.y0 + box.h * 0.75, x + box.w * 0.05, box.y0 + box.h * 0.3, x + box.w * 0.08, box.y0 + box.h * 0.7); g.stroke(); } }); P.innerShade('#1a1e22', { alpha: 0.28, blurPx: 6 }); };   // the carved relief band
  const T1 = 1.6, T2 = 1.3;
  G.add(standing(plan(16, 13), T1, { wall: bank, roof: grass }, 1150, {}));                                   // the lower terrace of the mound
  G.add(standing(plan(11, 8.5), T2, { wall: bank, roof: grass }, 1152, { y: T1, z: 1 }));                    // the upper terrace
  for (const [w, d, z] of [[11.2, 0.25, 1 - 4.25], [0.25, 8.5, 1]]) for (const sx of [-1, 1]) { if (d > 1) G.add(standing(plan(w, d), 0.45, { wall: parapet, roof: grey('#c8c0b0') }, 1154, { x: sx * 5.5, y: T1 + T2, z })); }
  for (const sx of [-1, 1]) G.add(standing(plan(4.2, 0.25), 0.45, { wall: parapet, roof: grey('#c8c0b0') }, 1155, { x: sx * 3.4, y: T1 + T2, z: 1 - 4.25 }));   // the parapet's front, open for the stair
  const N1 = 6, N2 = 5, SW = 3.6;                                                                        // the granite stair: two flights straight up the face
  for (let i = 0; i < N1; i++) G.add(standing(plan(SW, 0.5), T1 * (i + 1) / N1, { wall: grey('#d4ccbc'), roof: grey('#e2dccc') }, 1156 + i, { z: -6.5 - 0.5 * (N1 - i) + 0.25 }));
  for (let i = 0; i < N2; i++) G.add(standing(plan(SW, 0.45), T2 * (i + 1) / N2, { wall: grey('#d4ccbc'), roof: grey('#e2dccc') }, 1166 + i, { y: T1, z: 1 - 4.25 - 0.45 * (N2 - i) + 0.22 }));
  let y = T1 + T2;                                                                                       // the dark stepped pedestal
  for (const [w, h, paint] of [[6.0, 0.5, grey('#6a6e72')], [5.0, 1.1, frieze], [4.2, 0.5, grey('#74787c')], [3.4, 0.35, grey('#80848a')]]) { G.add(standing(plan(w, w), h, { wall: paint, roof: grey('#8a8e92') }, 1180 + w * 10, { y, z: 1.5 })); y += h; }
  const S = new H.THREE.Group(); S.add(card(mazuPts, paintMazu(true), 1160, { z: 0.03 })); S.add(card(mazuPts, paintMazu(false), 1162, { z: -0.03, ry: Math.PI }));
  S.position.set(0, y, 1.5); S.scale.setScalar(1.5); S.rotation.y = -2.0; G.add(S);
  for (const [bx, bz] of [[-6, -9], [-3.2, -10.6], [3.2, -10.6], [6, -9]]) G.add(standing(plan(1.6, 0.5), 0.45, { wall: grey('#c8c0b0'), roof: grey('#d8d0c0') }, 1190, { x: bx, z: bz }));   // stone benches on the plaza
  K.STANDING.push(popup(null, null, { node: G, height: 18, x: MAZU_X, z: MAZU_Z, yaw: 0, level: true, solid: 6 })); }

// ---- the village on the land side (screen right): the gun tower, the 洋樓, red Minnan houses -----------------------------
const signYaw = tDir(SIGN_Z) + Math.PI + 0.3;
{ // 得月樓: a tall square gun tower in grey granite and plaster, slit windows, a crenellated top
  const [x, z] = tPt(14, -11), yaw = tDir(14) + Math.PI;
  const paintTower = (P) => { const { box } = P; feltBase(P, '#b8b2a4', 0.1); P.layer((g) => { g.fillStyle = '#3a3430'; for (let r = 0; r < 4; r++) for (const s of [-1, 1]) D.rect(g, box.w * 0.18 * s - box.w * 0.06, box.y0 + box.h * (0.18 + r * 0.2), box.w * 0.12, box.h * 0.07, box.w * 0.01); }, '#3a3430', { lip: 0.7 }); P.layer((g) => { g.fillStyle = KC.granite; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.1); }, KC.granite, { lip: 0.7 }); P.innerShade('#3a3428', { alpha: 0.3, blurPx: 8 }); };
  const G = new H.THREE.Group();
  G.add(standing(plan(3.6, 3.6), 11, { wall: paintTower, roof: (P) => feltBase(P, '#9a9284', 0.06) }, 1400));
  G.add(card(P2.fromDrawing((g) => { D.rect(g, -2.0, 0, 4.0, 0.7); for (let k = 0; k < 4; k++) D.rect(g, -2.0 + k * 1.2, 0.6, 0.6, 0.5); }, { w: 4.4, h: 1.4, name: 'battlement' }), paintTower, 1410, { y: 10.9, z: 0.05 }));
  G.add(card(P2.shape.roundedRect(1.6, 0.8, 0.08).map(([px, py]) => [px, py + 0.4]), (P) => { feltBase(P, '#f2ead6', 0.05); P.draw((g) => K.text(g, '得月樓', 0, P.box.y0 + 0.4, 0.38, '#7a2a1e')); }, 1420, { y: 8.6, z: 0.08 }));
  popup(null, null, { node: G, height: 12, x, z, yaw, solid: 3 }); K.clearOfTrain('tower', x, z, yaw, 3.6, 3.6);
}
{ const [x, z] = tPt(26, -10.5), yaw = tDir(26) + Math.PI; popup(null, null, { node: K.yanglou(1500, { name: '金水', col: '#ecdcbc' }), height: 6.5, x, z, yaw, solid: 3 }); K.clearOfTrain('yanglou', x, z, yaw, 6.6, 4.4); }
for (const [zz, side, k] of [[-6, -9.5, 0], [4, -16, 1], [-16, -10, 2], [22, -19, 3], [34, -10.5, 4], [-28, -9.5, 5], [10, -22, 6], [42, -15, 7]]) {
  const [x, z] = tPt(zz, side), yaw = tDir(zz) + Math.PI + (k % 2 ? 0.05 : -0.05);
  popup(null, null, { node: K.minnanHouse(1600 + k * 50), height: 5, x, z, yaw, solid: 3 }); K.clearOfTrain(`house ${k}`, x, z, yaw, 6.4, 4.2);
}
// the ferry terminal on the quay ahead, and the name board by the road
{ const [x, z] = tPt(30, 3.0), yaw = tDir(30) - Math.PI / 2;
  const paintTerm = (P) => { const { box } = P; feltBase(P, '#f1ede2', 0.05); P.layer((g) => { g.fillStyle = '#3e4c58'; D.rect(g, box.x0 + box.w * 0.08, box.y0 + box.h * 0.2, box.w * 0.84, box.h * 0.45, box.h * 0.05); }, '#3e4c58', { lip: 0.8 }); P.innerShade('#2a3038', { alpha: 0.24, blurPx: 7 }); };
  popup(null, null, { node: boxFold({ w: 6, d: 2.0, wallH: 2.2, roofH: 0.6, overhang: 0.3, paper: H.paper, seed: 1700, paints: { front: paintTerm, gable: paintTerm, roof: (P) => feltBase(P, '#3f6f9a', 0.1) }, print: { pxPerUnit: 40 } }), height: 3, x, z, yaw, solid: 2 });
  K.clearOfTrain('terminal', x, z, yaw, 6, 2.0); }
{ const [bx, bz] = tPt(SIGN_Z, -5.0); K.stationSign('水頭', 'Shuitou', bx, bz, { yaw: signYaw, scale: 1.25 }); K.clearOfTrain('station sign', bx, bz, signYaw, 4.6 * 1.25, 0.4); }

// casuarinas along the road on the land side, granite boulders between the houses
const POOL = {};
const pool = (name, n, make, o = {}) => { POOL[name] = Array.from({ length: n }, (_, i) => { const [pts, paint] = make(i); return { pts, mat: H.printed(pts, paint, { res: 0.85, ...o }) }; }); };
const stamp = (name, x, z, o = {}) => { const v = POOL[name][Math.floor(rnd() * POOL[name].length)]; return popup(v.pts, null, { materials: v.mat, x, z, ...o }); };
pool('cas', 3, K.casuarina, { cross: true }); pool('rock', 3, K.boulder);
for (let z = -84; z < 64; z += 7.5) { rnd = P2.rng(2000 + z * 7); const [x, zz] = tPt(z + (rnd() - 0.5), -6.2 - rnd() * 0.8); if (z < -20 || (z > -12 && z < 40)) continue; /* none at the opening shot's frame edge, where only a sliver would show */ stamp('cas', x, zz, { cross: true, sway: 0.5, scale: 0.85 + rnd() * 0.3 }); }
for (let k = 0; k < 14; k++) { rnd = P2.rng(2300 + k); const z = -60 + k * 9, [x, zz] = tPt(z, -24 - rnd() * 10); stamp('rock', x, zz, { yaw: tDir(z) + Math.PI + (rnd() - 0.5), scale: 0.8 + rnd() * 0.6 }); }

// the far end: the island's low granite hills, closing the horizon beyond the village and the shore
const hill = (col) => (P) => { const { box } = P; feltBase(P, col, 0.1); P.marks('dab', { color: P2.shade(col, -0.22), alpha: 0.35, size: 0.06, density: 0.6 }); P.layer((g) => { g.fillStyle = P2.shade(col, 0.1); for (let q = 0; q < 14; q++) { g.beginPath(); g.arc(box.x0 + box.w * (q / 14 + 0.03), box.y1 - box.h * (0.1 + (q % 3) * 0.06), box.h * 0.08, 0, 7); g.fill(); } }, P2.shade(col, 0.1), { lip: 0.8 }); P.innerShade(P2.shade(col, -0.6), { alpha: 0.26, blurPx: 10 }); };
const ridge = (w, h, r) => P2.roughen((() => { const p = [[w / 2, 0]]; for (let i = 1; i < 30; i++) { const t = i / 30, px = w / 2 - t * w; p.push([px, h * Math.pow(Math.sin(Math.PI * t), 0.7) * (0.8 + 0.25 * Math.sin(t * 13))]); } p.push([-w / 2, 0]); return p; })(), r);
for (const [x, z, w, h, col] of [[-30, 66, 60, 14, '#7f8f6a'], [10, 68, 50, 11, '#8a9a72'], [-6, 62, 40, 8, '#94a276'], [48, 64, 50, 6, '#a3ad80']]) { rnd = P2.rng(2500 + x); popup(ridge(w, h, rnd), hill(col), { x, z, yaw: Math.PI, solid: w * 0.4 }); }

// ---- life: gulls over the harbour -------------------------------------------------------------------------------------
const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 11, wind: [0.6, 0.2], box: { w: 34, d: 30, h: 9 } });
life.flock({ size: 4, every: 5, height: 9, colors: ['#f6f4ee', '#e8e6e0'] });

// ---- the film: the ferry first, then the bus with the village -----------------------------------------------------------
const trainS = K.motion({ speed: 3.2, accel: 1.6, start: 0.4 });
const CUTS = [3.5];
const shot = (t) => {
  if (t < CUTS[0]) { const u = ease(0, CUTS[0], t), zf = ferryZ(t); return { tgt: [FERRY_X - 4.5, 4.5, zf + 12], azim: Math.PI + 0.42 - 0.12 * u, pitchDeg: 30 - 4 * u, dist: 84 - 10 * u, deep: true }; }
  const u = ease(CUTS[0], LEN, t), z = ENGINE_Z + trainS(t), zf = z + 3; return { tgt: [tX(zf) - 1.5, 3.6, zf + 3], azim: tDir(zf) + Math.PI - 0.2 - 0.06 * u, pitchDeg: 24, dist: 44, deep: true };
};
runFilm(H, K, { LEN, CUTS, shot, trainS, ENG: BUS, ENGINE_Z, steam: null, life, reveal: { z0: -60, z1: 60, start: 0.05, dur: 2.2 },
  onFrame: (t) => { ferry.group.position.set(FERRY_X, FERRY_Y + Math.sin(t * 1.4) * 0.05, ferryZ(t)); ferry.group.rotation.z = Math.sin(t * 1.1) * 0.012; } });
