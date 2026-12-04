// bus-kit.js: the Kinmen round-island film's shared pieces. It builds on the Taiwan film's rail kit (cards, folds,
// placement on a line, the reveal wave, the name board) and adds what Kinmen needs: the island bus that carries the
// journey, the road printed on the ground, and the island's own furniture: the red-brick Minnan house with its
// swallowtail ridge, the Western-style 洋樓, the wind lion god 風獅爺, the casuarina 木麻黃 that line every road,
// and the granite boulders the island is made of.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { boxFold } from 'papercraft/lib/paperkit-3d.js';
import { createRailKit } from './rail-kit.js';

export const KC = {
  busCream: '#f1e8d2', busGreen: '#3f7a5a', busGreenDeep: '#2c5a42', busRed: '#c8452e', glass: '#3e4c58', tyre: '#2a2826',
  brick: '#b5523a', brickDeep: '#8a3a28', tile: '#a8402c', granite: '#cfc8ba', graniteDeep: '#9a9284', lime: '#efe8da',
  casuarina: '#4f6450', casuarinaDeep: '#3a4c3c', asphalt: '#6e6c68', lionStone: '#b9b2a4', cape: '#c8322a',
};

export function createBusKit(H, line) {
  const K = createRailKit(H, line);
  const { D, feltBase, card, standing, plan, disc, popup, tPt } = K;
  const { x: tX, dir: tDir } = line;

  // ---- the island bus: a cream body with a green belt, a window row, the destination board lit up front -----------
  const text = (g, str, cx, cy, fs, col, font = `bold ${fs}px 'WenQuanYi Zen Hei', sans-serif`, maxW = 1e9) => {
    g.save(); g.translate(cx, cy); g.scale(1, -1); g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
    const w = g.measureText(str).width; g.scale(Math.min(1, maxW / w), 1); g.fillStyle = col; g.fillText(str, 0, 0); g.restore(); };
  const paintBusSide = (P) => {
    const { box } = P;
    feltBase(P, KC.busCream, 0.06);
    P.layer((g) => { g.fillStyle = KC.busGreen; g.fillRect(box.x0 - 1, box.y0 + box.h * 0.18, box.w + 2, box.h * 0.2); }, KC.busGreen, { lip: 1 });            // the green belt
    P.layer((g) => { g.fillStyle = KC.busRed; g.fillRect(box.x0 - 1, box.y0 + box.h * 0.4, box.w + 2, box.h * 0.035); }, KC.busRed, { lip: 0.6 });              // a red pinstripe
    P.layer((g) => { g.fillStyle = KC.glass; const n = 6; for (let i = 0; i < n; i++) D.rect(g, box.x0 + box.w * (0.06 + i * 0.148), box.y0 + box.h * 0.5, box.w * 0.13, box.h * 0.36, box.h * 0.04); }, KC.glass, { lip: 0.8 });   // windows
    P.draw((g) => { g.fillStyle = P2.rgba('#e6eef4', 0.45); for (let i = 0; i < 6; i++) D.rect(g, box.x0 + box.w * (0.075 + i * 0.148), box.y0 + box.h * 0.76, box.w * 0.04, box.h * 0.06, box.h * 0.02); });   // glints
    P.layer((g) => { g.fillStyle = KC.busGreenDeep; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.07 + 1); }, KC.busGreenDeep, { lip: 0.8 });          // the skirt
    P.draw((g) => text(g, '金門公車', box.x0 + box.w * 0.5, box.y0 + box.h * 0.28, box.h * 0.12, KC.busCream));
    P.innerShade('#2a2a24', { alpha: 0.26, blurPx: 7 });
  };
  const paintBusFront = (P) => {
    const { box } = P, cx = (box.x0 + box.x1) / 2;
    feltBase(P, KC.busCream, 0.06);
    P.layer((g) => { g.fillStyle = '#2a2a2a'; D.rect(g, box.x0 + box.w * 0.1, box.y0 + box.h * 0.83, box.w * 0.8, box.h * 0.13, box.h * 0.02); }, '#2a2a2a', { lip: 0.8 });   // destination board
    P.draw((g) => text(g, '環島 金門', cx, box.y0 + box.h * 0.895, box.h * 0.085, '#ffb43a', undefined, box.w * 0.72));
    P.layer((g) => { g.fillStyle = KC.glass; D.rect(g, box.x0 + box.w * 0.07, box.y0 + box.h * 0.42, box.w * 0.86, box.h * 0.38, box.h * 0.05); }, KC.glass, { lip: 0.8 });   // windscreen
    P.draw((g) => { g.fillStyle = P2.rgba('#e6eef4', 0.4); g.beginPath(); g.moveTo(box.x0 + box.w * 0.15, box.y0 + box.h * 0.75); g.lineTo(box.x0 + box.w * 0.32, box.y0 + box.h * 0.75); g.lineTo(box.x0 + box.w * 0.22, box.y0 + box.h * 0.48); g.lineTo(box.x0 + box.w * 0.12, box.y0 + box.h * 0.48); g.fill(); });
    P.layer((g) => { g.fillStyle = KC.busGreen; g.fillRect(box.x0 - 1, box.y0 + box.h * 0.18, box.w + 2, box.h * 0.2); }, KC.busGreen, { lip: 1 });
    P.layer((g) => { g.fillStyle = '#fff6d8'; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * box.w * 0.34, box.y0 + box.h * 0.27, box.h * 0.055, 0, 7); g.fill(); } }, '#fff6d8', { lip: 0.8 });   // headlamps
    P.layer((g) => { g.fillStyle = '#d8d2c2'; D.rect(g, cx - box.w * 0.22, box.y0 + box.h * 0.22, box.w * 0.44, box.h * 0.1, box.h * 0.02); }, '#d8d2c2', { lip: 0.6 });   // grille
    P.layer((g) => { g.fillStyle = '#3a3a38'; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.09 + 1); }, '#3a3a38', { lip: 0.8 });   // bumper
    P.innerShade('#2a2a24', { alpha: 0.26, blurPx: 7 });
  };
  const paintBusRear = (P) => {
    const { box } = P, cx = (box.x0 + box.x1) / 2;
    feltBase(P, KC.busCream, 0.06);
    P.layer((g) => { g.fillStyle = KC.glass; D.rect(g, box.x0 + box.w * 0.15, box.y0 + box.h * 0.55, box.w * 0.7, box.h * 0.3, box.h * 0.04); }, KC.glass, { lip: 0.8 });
    P.layer((g) => { g.fillStyle = KC.busGreen; g.fillRect(box.x0 - 1, box.y0 + box.h * 0.18, box.w + 2, box.h * 0.2); }, KC.busGreen, { lip: 1 });
    P.layer((g) => { g.fillStyle = '#e0402a'; for (const s of [-1, 1]) D.rect(g, cx + s * box.w * 0.36 - box.w * 0.05, box.y0 + box.h * 0.2, box.w * 0.1, box.h * 0.14, box.h * 0.02); }, '#e0402a', { lip: 0.8 });
    P.layer((g) => { g.fillStyle = '#3a3a38'; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.09 + 1); }, '#3a3a38', { lip: 0.8 });
    P.innerShade('#2a2a24', { alpha: 0.26, blurPx: 7 });
  };
  const paintBusRoof = (P) => { const { box } = P; feltBase(P, '#e4dccb', 0.06); P.layer((g) => { g.fillStyle = '#cfc6b2'; for (let x = box.x0 + box.w * 0.1; x < box.x1; x += box.w * 0.2) g.fillRect(x, box.y0 - 1, box.w * 0.015, box.h + 2); }, '#cfc6b2', { lip: 0.5 }); P.innerShade('#2a2a24', { alpha: 0.22, blurPx: 7 }); };
  const paintTyre = (P) => { feltBase(P, KC.tyre, 0.06); P.layer((g) => { g.fillStyle = '#b8b4aa'; g.beginPath(); g.arc(0, P.box.y0 + P.box.h / 2, P.box.h * 0.22, 0, 7); g.fill(); }, '#b8b4aa', { lip: 0.6 }); };
  function bus(seed = 6100) {
    const G = new H.THREE.Group(), L = 8.4, W = 2.5, BODY_Y = 0.55, HGT = 2.9;
    G.add(standing(plan(W, L), HGT, { wall: [paintBusFront, paintBusSide, paintBusRear, paintBusSide], roof: paintBusRoof }, seed, { y: BODY_Y, z: 0 }));
    G.add(standing(plan(1.3, 2.2), 0.32, { wall: paintBusRoof, roof: paintBusRoof }, seed + 10, { y: BODY_Y + HGT, z: -0.6 }));   // the roof air-conditioner
    for (const [px, pz] of [[-1, -L * 0.3], [1, -L * 0.3], [-1, L * 0.3], [1, L * 0.3]]) G.add(card(disc(0.5), paintTyre, seed + 20, { x: px * (W / 2 + 0.04), y: 0.05, z: pz, ry: px * Math.PI / 2 }));
    return G;
  }
  function placeBus(zc, o = {}) { const G = bus(o.seed); K.placeOnLine(G, zc, { height: 4 }); return G; }

  // ---- the road printed on the ground: asphalt with white edges and a dashed centre line ------------------------------
  function printRoad({ g, ppu, X, Z, torn, band, ribbon }, { z0 = -90, z1 = 60, w = 3.4, shoulder = '#c9bea4' } = {}) {
    if (shoulder) torn(band(tX, () => w + 1.1), P2.rgba(shoulder, 0.85), 'rgba(240,236,224,0.35)');
    torn(band(tX, () => w), KC.asphalt, 'rgba(220,216,206,0.4)');
    for (const s of [-1, 1]) ribbon((z) => tX(z) + s * (w - 0.35), 0.12, P2.rgba('#f2ead6', 0.9), undefined, undefined, 0.02);
    for (let z = z0; z < z1; z += 2.2) { const a = tDir(z); g.save(); g.translate(X(tX(z)), Z(z)); g.rotate(-a); g.fillStyle = P2.rgba('#f0d24a', 0.9); g.fillRect(-0.07 * ppu, -0.6 * ppu, 0.14 * ppu, 1.2 * ppu); g.restore(); }
  }

  // ---- the Minnan house: red brick, a white granite plinth, a tiled gable roof and the swallowtail ridge ----------------
  const paintBrick = (door = true) => (P) => {
    const { box } = P, cx = (box.x0 + box.x1) / 2;
    feltBase(P, KC.brick, 0.1);
    P.draw((g) => { g.strokeStyle = P2.rgba('#e8c8a8', 0.35); g.lineWidth = Math.max(1.2 * P.px, box.h * 0.008); for (let y = box.y0 + box.h * 0.24; y < box.y1; y += box.h * 0.07) { g.beginPath(); g.moveTo(box.x0, y); g.lineTo(box.x1, y); g.stroke(); } });   // brick courses
    P.layer((g) => { g.fillStyle = KC.granite; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.22 + 1); }, KC.granite, { lip: 0.8 });                 // the granite plinth
    if (door) {
      P.layer((g) => { g.fillStyle = KC.granite; D.rect(g, cx - box.w * 0.16, box.y0, box.w * 0.32, box.h * 0.82, box.w * 0.01); }, KC.granite, { lip: 0.8 });   // the stone door frame
      P.layer((g) => { g.fillStyle = '#7a2a1e'; D.rect(g, cx - box.w * 0.11, box.y0, box.w * 0.22, box.h * 0.7, box.w * 0.01); }, '#7a2a1e', { lip: 0.6 });         // the door leaves
      P.layer((g) => { g.fillStyle = '#e8c84a'; for (const s of [-1, 1]) g.fillRect(cx + s * box.w * 0.055 - box.w * 0.035, box.y0 + box.h * 0.36, box.w * 0.07, box.h * 0.2); }, '#e8c84a', { lip: 0.5 });   // door gods / couplets
      P.layer((g) => { g.fillStyle = KC.granite; for (const s of [-1, 1]) D.rect(g, cx + s * box.w * 0.33 - box.w * 0.07, box.y0 + box.h * 0.38, box.w * 0.14, box.h * 0.22, box.w * 0.01); }, KC.granite, { lip: 0.7 });   // stone window frames
      P.layer((g) => { g.fillStyle = '#4a2a20'; for (const s of [-1, 1]) for (let k = 0; k < 4; k++) g.fillRect(cx + s * box.w * 0.33 - box.w * 0.05 + k * box.w * 0.028, box.y0 + box.h * 0.41, box.w * 0.012, box.h * 0.16); }, '#4a2a20', { lip: 0.4 });
    }
    P.innerShade(KC.brickDeep, { alpha: 0.3, blurPx: 8 });
  };
  const paintTile = (P) => { const { box } = P; feltBase(P, KC.tile, 0.1); P.layer((g) => { g.fillStyle = P2.shade(KC.tile, -0.18); for (let x = box.x0; x < box.x1; x += box.w * 0.035) g.fillRect(x, box.y0 - 1, box.w * 0.012, box.h + 2); }, P2.shade(KC.tile, -0.18), { lip: 0.6 }); P.innerShade('#3a140c', { alpha: 0.3, blurPx: 7 }); };
  // the swallowtail ridge: a long strip that sweeps up and splits into two forked tails at each end
  const ridgePts = (w) => P2.fromDrawing((g) => { const h = 0.32; D.poly(g, [[-w / 2 + 0.4, 0], [w / 2 - 0.4, 0], [w / 2 + 0.2, 0.55], [w / 2 + 0.55, 1.15], [w / 2 + 0.15, 0.95], [w / 2 + 0.2, 1.25], [w / 2 - 0.25, 0.75], [w / 2 - 0.6, h], [-w / 2 + 0.6, h], [-w / 2 + 0.25, 0.75], [-w / 2 - 0.2, 1.25], [-w / 2 - 0.15, 0.95], [-w / 2 - 0.55, 1.15], [-w / 2 - 0.2, 0.55]]); }, { w: w + 1.4, h: 1.4, name: 'swallowtail' });
  const paintRidge = (P) => { feltBase(P, KC.tile, 0.12); P.layer((g) => { g.fillStyle = '#d8c8a8'; g.fillRect(P.box.x0 - 1, P.box.y0 - 1, P.box.w + 2, 0.08); }, '#d8c8a8', { lip: 0.5 }); P.innerShade('#3a140c', { alpha: 0.3, blurPx: 6 }); };
  function minnanHouse(seed = 6500, { w = 6.4, d = 4.2, wallH = 2.5, roofH = 1.3 } = {}) {
    const G = new H.THREE.Group();
    G.add(boxFold({ w, d, wallH, roofH, overhang: 0.3, paper: H.paper, seed, paints: { front: paintBrick(true), gable: paintBrick(false), roof: paintTile }, print: { pxPerUnit: 40 } }));
    G.add(card(ridgePts(w), paintRidge, seed + 40, { y: wallH + roofH - 0.12, z: -d / 2 }));
    return G;
  }

  // ---- the 洋樓: a Western-style house, two storeys of arched verandas under a stepped parapet ----------------------------
  const paintYanglou = (col, { holesShot = false } = {}) => (P) => {
    const { box } = P;
    feltBase(P, col, 0.08);
    P.layer((g) => { g.fillStyle = KC.granite; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.1 + 1); }, KC.granite, { lip: 0.8 });
    for (const [fy, fh] of [[0.12, 0.34], [0.52, 0.32]]) {
      P.layer((g) => { g.fillStyle = '#3e3430'; const n = 5; for (let i = 0; i < n; i++) { const x0 = box.x0 + box.w * (0.06 + i * 0.18), w = box.w * 0.14, y0 = box.y0 + box.h * fy, h = box.h * fh; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0, y0 + h - w / 2); g.arc(x0 + w / 2, y0 + h - w / 2, w / 2, Math.PI, 0, true); g.lineTo(x0 + w, y0); g.closePath(); g.fill(); } }, '#3e3430', { lip: 0.8 });   // arches
    }
    P.layer((g) => { g.fillStyle = P2.shade(col, 0.12); g.fillRect(box.x0 - 1, box.y0 + box.h * 0.47, box.w + 2, box.h * 0.04); g.fillRect(box.x0 - 1, box.y0 + box.h * 0.86, box.w + 2, box.h * 0.04); }, P2.shade(col, 0.12), { lip: 0.8 });   // cornices
    P.layer((g) => { g.fillStyle = P2.shade(col, -0.12); for (let i = 0; i < 18; i++) g.fillRect(box.x0 + box.w * (0.03 + i * 0.054), box.y0 + box.h * 0.12, box.w * 0.014, box.h * 0.07); }, P2.shade(col, -0.12), { lip: 0.4 });   // balusters
    if (holesShot) P.draw((g) => { g.fillStyle = P2.rgba('#3a3028', 0.8); const q = P2.rng(77); for (let k = 0; k < 90; k++) { g.beginPath(); g.arc(box.x0 + box.w * q(), box.y0 + box.h * (0.1 + q() * 0.85), box.h * (0.006 + q() * 0.008), 0, 7); g.fill(); } });   // the 1949 bullet scars
    P.innerShade(P2.shade(col, -0.55), { alpha: 0.28, blurPx: 8 });
  };
  const parapetPts = (w) => P2.fromDrawing((g) => { D.rect(g, -w / 2, 0, w, 0.5); D.poly(g, [[-w * 0.2, 0.4], [w * 0.2, 0.4], [w * 0.12, 1.1], [0, 1.35], [-w * 0.12, 1.1]]); D.rect(g, -w / 2, 0.4, 0.4, 0.5); D.rect(g, w / 2 - 0.4, 0.4, 0.4, 0.5); }, { w: w + 0.2, h: 1.45, name: 'parapet' });
  function yanglou(seed = 6600, { w = 6.6, d = 4.4, h = 5.2, col = '#e9dcc0', name = '', holesShot = false } = {}) {
    const G = new H.THREE.Group(), side = paintYanglou(P2.shade(col, -0.04), { holesShot });
    G.add(standing(plan(w, d), h, { wall: [paintYanglou(col, { holesShot }), side, side, side], roof: (P) => { feltBase(P, '#b8ae98', 0.06); P.innerShade('#3a3428', { alpha: 0.24, blurPx: 7 }); } }, seed, { z: d / 2 }));
    G.add(card(parapetPts(w), (P) => { feltBase(P, col, 0.08); if (name) P.draw((g) => text(g, name, 0, P.box.y0 + 0.75, 0.32, '#7a3a2a')); P.innerShade(P2.shade(col, -0.55), { alpha: 0.28, blurPx: 6 }); }, seed + 30, { y: h - 0.05, z: d / 2 + 0.03 }));
    return G;
  }

  // ---- the wind lion god: a standing stone lion in a red cape, guarding the village from the north wind ---------------
  const lionPts = P2.fromDrawing((g) => { D.rect(g, -0.75, 0, 1.5, 0.3, 0.06); D.rect(g, -0.55, 0.25, 0.4, 0.6, 0.1); D.rect(g, 0.15, 0.25, 0.4, 0.6, 0.1); D.ell(g, 0, 1.35, 0.66, 0.75);
    D.ell(g, 0, 2.6, 0.82, 0.78); for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; D.ell(g, Math.cos(a) * 0.86, 2.6 + Math.sin(a) * 0.82, 0.24, 0.24); } }, { w: 2.4, h: 3.8, name: 'wind lion' });
  const paintLion = (P) => {
    const { box } = P, cx = 0, hy = box.y0 + 2.6, s = 1;
    feltBase(P, KC.lionStone, 0.1); P.marks('dab', { color: P2.shade(KC.lionStone, -0.25), alpha: 0.4, size: 0.05, density: 0.7 });
    P.layer((g) => { g.fillStyle = P2.shade(KC.lionStone, -0.18); for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; g.beginPath(); g.arc(cx + Math.cos(a) * 0.86, hy + Math.sin(a) * 0.82, 0.2, 0, 7); g.fill(); } }, P2.shade(KC.lionStone, -0.18), { lip: 0.9 });   // the curled mane
    P.layer((g) => { g.fillStyle = P2.shade(KC.lionStone, 0.1); g.beginPath(); g.ellipse(cx, hy, 0.7, 0.66, 0, 0, 7); g.fill(); }, P2.shade(KC.lionStone, 0.1), { lip: 0.8 });   // the face
    P.layer((g) => { g.fillStyle = KC.cape; g.beginPath(); g.moveTo(cx - 0.7, box.y0 + 1.95); g.quadraticCurveTo(cx, box.y0 + 1.75, cx + 0.7, box.y0 + 1.95); g.lineTo(cx + 0.66, box.y0 + 0.95); g.quadraticCurveTo(cx, box.y0 + 0.75, cx - 0.66, box.y0 + 0.95); g.closePath(); g.fill(); }, KC.cape, { lip: 1 });   // the red cape
    P.layer((g) => { g.fillStyle = '#f4ecd8'; for (const sx of [-1, 1]) { g.beginPath(); g.arc(cx + sx * 0.28, hy + 0.2, 0.16, 0, 7); g.fill(); } g.fillStyle = '#f4ecd8'; g.beginPath(); g.ellipse(cx, hy - 0.32, 0.42, 0.18, 0, 0, 7); g.fill(); }, '#f4ecd8', { lip: 0.6 });   // goggle eyes, the open mouth's teeth
    P.layer((g) => { g.fillStyle = '#2a2420'; for (const sx of [-1, 1]) { g.beginPath(); g.arc(cx + sx * 0.26, hy + 0.18, 0.08, 0, 7); g.fill(); g.fillRect(cx + sx * 0.28 - 0.18, hy + 0.4, 0.36, 0.07); } g.beginPath(); g.ellipse(cx, hy - 0.04, 0.16, 0.1, 0, 0, 7); g.fill(); }, '#2a2420', { lip: 0.6 });   // pupils, brows, the broad nose
    P.layer((g) => { g.fillStyle = '#9a2a20'; g.beginPath(); g.ellipse(cx, hy - 0.32, 0.32, 0.1, 0, 0, 7); g.fill(); }, '#9a2a20', { lip: 0.4 });   // the mouth, red inside the teeth
    P.layer((g) => { g.fillStyle = '#e8c84a'; g.beginPath(); g.arc(cx, box.y0 + 1.82, 0.1, 0, 7); g.fill(); }, '#e8c84a', { lip: 0.5 });
    P.innerShade('#3a342a', { alpha: 0.3, blurPx: 6 });
  };

  // ---- casuarina 木麻黃: tall, wispy, drooping tiers; the island's windbreak along every road --------------------------
  const casuarina = (i) => { const h = 8 + i * 1.3, w = h * 0.36, r = P2.rng(61 + i);
    const pts = (() => { const p = [[0.12, 0], [0.12, h * 0.22]]; for (let t = 0; t < 6; t++) { const y = h * (0.22 + t * 0.13), ww = w / 2 * (1 - t * 0.12) * (0.85 + r() * 0.3); p.push([ww, y + h * 0.02], [ww * 0.9, y + h * 0.07], [ww * 0.3, y + h * 0.09]); } p.push([0, h]); return [...p, ...p.slice(0, -1).reverse().map(([x, y]) => [-x, y])]; })();
    return [pts, (P) => { const { box } = P; feltBase(P, KC.casuarina, 0.12);
      P.layer((g) => { g.fillStyle = '#6a5440'; g.fillRect(-box.w * 0.035, box.y0 - 1, box.w * 0.07, box.h * 0.4); }, '#6a5440', { lip: 0.7 });
      P.draw((g) => { g.strokeStyle = P2.rgba(P2.shade(KC.casuarina, 0.25), 0.7); g.lineWidth = Math.max(1.2 * P.px, box.h * 0.004); const q = P2.rng(71 + i); for (let k = 0; k < 140; k++) { const x = (q() - 0.5) * box.w * 0.8, y = box.y0 + box.h * (0.25 + q() * 0.7); g.beginPath(); g.moveTo(x, y); g.lineTo(x + (q() - 0.5) * box.w * 0.05, y - box.h * 0.05); g.stroke(); } });   // the needles, hanging
      P.innerShade(KC.casuarinaDeep, { alpha: 0.34, blurPx: 9 }); }]; };

  // ---- granite: rounded boulders, speckled ------------------------------------------------------------------------------
  const boulder = (i) => { const r = P2.rng(91 + i); return [P2.roughen(P2.shape.mound(r, { w: 2.6 + i * 0.7, h: 1.6 + i * 0.3, lobes: 3, depth: 0.1 }), r),
    (P) => { const { box } = P; feltBase(P, KC.granite, 0.14); P.marks('dab', { color: '#7a7468', alpha: 0.45, size: 0.035, density: 1.0 }); P.layer((g) => { g.fillStyle = P2.shade(KC.granite, -0.16); g.beginPath(); g.moveTo(box.x0 + box.w * 0.55, box.y1); g.quadraticCurveTo(box.x1, box.y0 + box.h * 0.6, box.x1, box.y0); g.lineTo(box.x0 + box.w * 0.5, box.y0); g.closePath(); g.fill(); }, P2.shade(KC.granite, -0.16), { lip: 0.6 }); P.innerShade('#3a362e', { alpha: 0.3, blurPx: 8 }); }]; };

  return { ...K, KC, text, bus, placeBus, printRoad, minnanHouse, yanglou, lionPts, paintLion, casuarina, boulder, paintBrick, paintTile };
}
