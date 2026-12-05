// bus-kit.js: the Kinmen round-island film's shared pieces. It builds on the Taiwan film's rail kit (cards, folds,
// placement on a line, the reveal wave, the name board) and adds what Kinmen needs: the island bus that carries the
// journey, the road printed on the ground, and the island's own furniture: the red-brick Minnan house with its
// swallowtail ridge, the Western-style 洋樓, the wind lion god 風獅爺, the casuarina 木麻黃 that line every road,
// and the granite boulders the island is made of.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { boxFold } from 'papercraft/lib/paperkit-3d.js';
import { createRailKit } from './rail-kit.js';

export const KC = {
  busWhite: '#f4f4f0', busBlue: '#2f5fc4', busNavy: '#1f3684', busSky: '#9cc6ea', busCream: '#f1e8d2', busGreen: '#3f7a5a', glass: '#3e4c58', tyre: '#2a2826',
  brick: '#c8643f', brickDeep: '#8a3a24', tile: '#b4573a', granite: '#d6caae', graniteDeep: '#9a9284', lime: '#efe8da',
  casuarina: '#4f6450', casuarinaDeep: '#3a4c3c', asphalt: '#6e6c68', lionStone: '#b9b2a4', cape: '#c8322a',
};

export function createBusKit(H, line) {
  const K = createRailKit(H, line);
  const { D, feltBase, card, standing, plan, disc, popup, tPt } = K;
  const { x: tX, dir: tDir } = line;

  // ---- the island bus (金門縣公車): a white body in blue waves, a dark window band, the LED board lit up front -----------
  const text = (g, str, cx, cy, fs, col, font = `bold ${fs}px 'WenQuanYi Zen Hei', sans-serif`, maxW = 1e9) => {
    g.save(); g.translate(cx, cy); g.scale(1, -1); g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
    const w = g.measureText(str).width; g.scale(Math.min(1, maxW / w), 1); g.fillStyle = col; g.fillText(str, 0, 0); g.restore(); };
  // the Kinmen bus livery: white body, a blue roof band, one long dark window band, and blue waves sweeping along the lower body
  const wave = (g, box, y0, amp, ph, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(box.x0 - 1, box.y0 - 1); for (let i = 0; i <= 40; i++) { const t = i / 40; g.lineTo(box.x0 + box.w * t, box.y0 + box.h * (y0 + amp * Math.sin(Math.PI * 2 * (t * 0.9 + ph)))); } g.lineTo(box.x1 + 1, box.y0 - 1); g.closePath(); g.fill(); };
  const paintBusSide = (P) => {
    const { box } = P;
    feltBase(P, KC.busWhite, 0.05);
    P.layer((g) => wave(g, box, 0.34, 0.08, 0.1, KC.busSky), KC.busSky, { lip: 1 });                                                 // the pale-blue wave
    P.layer((g) => wave(g, box, 0.2, 0.09, 0.35, KC.busBlue), KC.busBlue, { lip: 1 });                                               // the deep-blue wave under it
    P.layer((g) => { g.fillStyle = KC.busNavy; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.06 + 1); }, KC.busNavy, { lip: 0.8 });   // the skirt
    P.layer((g) => { g.fillStyle = KC.busBlue; g.fillRect(box.x0 - 1, box.y1 - box.h * 0.1, box.w + 2, box.h * 0.1 + 1); }, KC.busBlue, { lip: 1 });   // the blue roof band
    P.layer((g) => { g.fillStyle = KC.glass; D.rect(g, box.x0 + box.w * 0.04, box.y0 + box.h * 0.48, box.w * 0.92, box.h * 0.38, box.h * 0.03); }, KC.glass, { lip: 0.8 });   // the window band
    P.draw((g) => { g.fillStyle = P2.rgba(KC.busBlue, 0.9); for (let i = 1; i < 6; i++) g.fillRect(box.x0 + box.w * (0.04 + i * 0.153), box.y0 + box.h * 0.48, box.w * 0.008, box.h * 0.38); g.fillStyle = P2.rgba('#e6eef4', 0.4); for (let i = 0; i < 6; i++) g.fillRect(box.x0 + box.w * (0.07 + i * 0.153), box.y0 + box.h * 0.74, box.w * 0.035, box.h * 0.06); });   // pillars, glints
    P.draw((g) => text(g, '金門公車', box.x0 + box.w * 0.5, box.y0 + box.h * 0.4, box.h * 0.09, KC.busNavy));
    P.innerShade('#1a2238', { alpha: 0.22, blurPx: 7 });
  };
  const paintBusFront = (P) => {
    const { box } = P, cx = (box.x0 + box.x1) / 2;
    feltBase(P, KC.busWhite, 0.05);
    P.layer((g) => { g.fillStyle = KC.busBlue; g.fillRect(box.x0 - 1, box.y1 - box.h * 0.08, box.w + 2, box.h * 0.08 + 1); }, KC.busBlue, { lip: 1 });
    P.layer((g) => { g.fillStyle = '#1e2226'; D.rect(g, box.x0 + box.w * 0.05, box.y0 + box.h * 0.4, box.w * 0.9, box.h * 0.5, box.h * 0.05); }, '#1e2226', { lip: 0.8 });   // the tall black windscreen
    P.layer((g) => { g.fillStyle = '#121416'; D.rect(g, box.x0 + box.w * 0.12, box.y0 + box.h * 0.8, box.w * 0.76, box.h * 0.08, box.h * 0.01); }, '#121416', { lip: 0.5 });
    P.draw((g) => text(g, '環島 金門', cx, box.y0 + box.h * 0.84, box.h * 0.06, '#ffb43a', undefined, box.w * 0.7));   // the LED destination board
    P.draw((g) => { g.fillStyle = P2.rgba('#e6eef4', 0.3); g.beginPath(); g.moveTo(box.x0 + box.w * 0.14, box.y0 + box.h * 0.76); g.lineTo(box.x0 + box.w * 0.3, box.y0 + box.h * 0.76); g.lineTo(box.x0 + box.w * 0.2, box.y0 + box.h * 0.46); g.lineTo(box.x0 + box.w * 0.1, box.y0 + box.h * 0.46); g.fill(); });
    P.layer((g) => { g.fillStyle = KC.busBlue; g.beginPath(); g.moveTo(box.x0 - 1, box.y0 + box.h * 0.36); g.quadraticCurveTo(cx, box.y0 + box.h * 0.2, box.x1 + 1, box.y0 + box.h * 0.36); g.lineTo(box.x1 + 1, box.y0 + box.h * 0.3); g.quadraticCurveTo(cx, box.y0 + box.h * 0.12, box.x0 - 1, box.y0 + box.h * 0.3); g.closePath(); g.fill(); }, KC.busBlue, { lip: 0.8 });   // the blue smile
    P.layer((g) => { g.fillStyle = '#fff6d8'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * box.w * 0.36, box.y0 + box.h * 0.17, box.w * 0.08, box.h * 0.035, 0, 0, 7); g.fill(); } }, '#fff6d8', { lip: 0.8 });   // headlamps
    P.layer((g) => { g.fillStyle = '#e8e8e2'; D.rect(g, cx - box.w * 0.15, box.y0 + box.h * 0.05, box.w * 0.3, box.h * 0.06, box.h * 0.01); }, '#e8e8e2', { lip: 0.5 });   // the plate
    P.layer((g) => { g.fillStyle = KC.busNavy; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.035 + 1); }, KC.busNavy, { lip: 0.8 });
    P.innerShade('#1a2238', { alpha: 0.22, blurPx: 7 });
  };
  const paintBusRear = (P) => {
    const { box } = P, cx = (box.x0 + box.x1) / 2;
    feltBase(P, KC.busWhite, 0.05);
    P.layer((g) => { g.fillStyle = KC.busBlue; g.fillRect(box.x0 - 1, box.y1 - box.h * 0.1, box.w + 2, box.h * 0.1 + 1); g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.2 + 1); }, KC.busBlue, { lip: 1 });
    P.layer((g) => { g.fillStyle = KC.glass; D.rect(g, box.x0 + box.w * 0.15, box.y0 + box.h * 0.55, box.w * 0.7, box.h * 0.28, box.h * 0.04); }, KC.glass, { lip: 0.8 });
    P.layer((g) => { g.fillStyle = '#e0402a'; for (const s of [-1, 1]) D.rect(g, cx + s * box.w * 0.36 - box.w * 0.05, box.y0 + box.h * 0.24, box.w * 0.1, box.h * 0.14, box.h * 0.02); }, '#e0402a', { lip: 0.8 });
    P.draw((g) => text(g, '金門公車', cx, box.y0 + box.h * 0.46, box.h * 0.07, KC.busNavy, undefined, box.w * 0.7));
    P.innerShade('#1a2238', { alpha: 0.22, blurPx: 7 });
  };
  const paintBusRoof = (P) => { const { box } = P; feltBase(P, '#e8eaee', 0.05); P.layer((g) => { g.fillStyle = KC.busBlue; g.fillRect(box.x0 - 1, box.y0 - 1, box.w * 0.12, box.h + 2); g.fillRect(box.x1 - box.w * 0.12, box.y0 - 1, box.w * 0.12 + 1, box.h + 2); }, KC.busBlue, { lip: 0.6 }); P.innerShade('#1a2238', { alpha: 0.2, blurPx: 7 }); };
  const paintTyre = (P) => { feltBase(P, KC.tyre, 0.06); P.layer((g) => { g.fillStyle = '#b8b4aa'; g.beginPath(); g.arc(0, P.box.y0 + P.box.h / 2, P.box.h * 0.22, 0, 7); g.fill(); }, '#b8b4aa', { lip: 0.6 }); };
  function bus(seed = 6100) {
    const G = new H.THREE.Group(), L = 8.4, W = 2.5, BODY_Y = 0.55, HGT = 2.9;
    G.add(standing(plan(W, L), HGT, { wall: [paintBusFront, paintBusSide, paintBusRear, paintBusSide], roof: paintBusRoof }, seed, { y: BODY_Y, z: 0 }));
    G.add(standing(plan(1.3, 2.2), 0.32, { wall: paintBusRoof, roof: paintBusRoof }, seed + 10, { y: BODY_Y + HGT, z: -0.6 }));   // the roof air-conditioner
    for (const [px, pz] of [[-1, -L * 0.3], [1, -L * 0.3], [-1, L * 0.3], [1, L * 0.3]]) G.add(card(disc(0.5), paintTyre, seed + 20, { x: px * (W / 2 + 0.04), y: 0.05, z: pz, ry: px * Math.PI / 2 }));
    return G;
  }
  // traffic keeps right, as on every road in Taiwan: heading +z the bus's right hand is -x, so it runs LANE to that side of
  // the centre line, and oncoming vehicles the same distance to the other side
  const LANE = line.lane ?? 1.7, elevL = line.elev || (() => 0);
  function placeBus(zc, o = {}) { const G = bus(o.seed); K.placeOnLine(G, zc, { height: 4 }); return G; }
  const placeTrain = (sAlong) => { for (const p of K.TRAIN) { const z = p.z + sAlong, [x, zz] = tPt(z, -LANE); p.h.group.position.set(x, p.y + elevL(z), zz); p.h.group.rotation.y = tDir(z); } };

  // ---- the island's army traffic: olive-drab trucks under canvas and open jeeps, the everyday sight on Kinmen's roads ----
  const OD = '#5c6640', ODD = '#454e30', CANVAS = '#7a7c54';
  const paintOD = (num = '') => (P) => { const { box } = P; feltBase(P, OD, 0.1); P.marks('dab', { color: ODD, alpha: 0.35, size: 0.05, density: 0.5 });
    P.layer((g) => { g.fillStyle = '#262820'; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.14 + 1); }, '#262820', { lip: 0.6 });
    if (num) P.draw((g) => text(g, num, box.x0 + box.w * 0.5, box.y0 + box.h * 0.45, box.h * 0.2, '#ecead8', `bold ${box.h * 0.2}px monospace`));
    P.innerShade('#1a1e10', { alpha: 0.3, blurPx: 6 }); };
  const paintCab = (P) => { const { box } = P; feltBase(P, OD, 0.1); P.layer((g) => { g.fillStyle = '#2e3a40'; D.rect(g, box.x0 + box.w * 0.12, box.y0 + box.h * 0.55, box.w * 0.76, box.h * 0.32, box.h * 0.04); }, '#2e3a40', { lip: 0.6 }); P.layer((g) => { g.fillStyle = '#f4ecc8'; for (const sx of [-1, 1]) { g.beginPath(); g.arc((box.x0 + box.x1) / 2 + sx * box.w * 0.34, box.y0 + box.h * 0.28, box.h * 0.07, 0, 7); g.fill(); } }, '#f4ecc8', { lip: 0.5 }); P.layer((g) => { g.fillStyle = '#262820'; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.14 + 1); }, '#262820', { lip: 0.6 }); P.innerShade('#1a1e10', { alpha: 0.3, blurPx: 6 }); };
  const paintCanvas = (P) => { const { box } = P; feltBase(P, CANVAS, 0.12); P.draw((g) => { g.strokeStyle = P2.rgba('#4a4c30', 0.6); g.lineWidth = Math.max(1.4 * P.px, box.w * 0.006); for (let x = box.x0 + box.w * 0.1; x < box.x1; x += box.w * 0.2) { g.beginPath(); g.moveTo(x, box.y0); g.lineTo(x, box.y1); g.stroke(); } }); P.innerShade('#2a2a18', { alpha: 0.3, blurPx: 7 }); };
  const paintODTop = (P) => { feltBase(P, ODD, 0.08); P.innerShade('#1a1e10', { alpha: 0.24, blurPx: 6 }); };
  const wheels = (G, W, zs, r, seed) => { for (const z of zs) for (const sx of [-1, 1]) G.add(card(disc(r), paintTyre, seed, { x: sx * (W / 2 + 0.04), y: 0.02, z, ry: sx * Math.PI / 2 })); };
  function militaryTruck(seed = 7100, num = '軍 3-27') {
    const G = new H.THREE.Group(), W = 2.3;
    G.add(standing(plan(W, 1.8), 1.3, { wall: paintOD(), roof: paintODTop }, seed, { y: 0.55, z: 2.6 }));                                   // the bonnet
    G.add(standing(plan(W, 1.6), 2.1, { wall: [paintCab, paintOD(num), paintOD(), paintOD(num)], roof: paintODTop }, seed + 2, { y: 0.55, z: 1.0 }));   // the cab
    G.add(standing(plan(W + 0.1, 4.6), 0.7, { wall: paintOD(), roof: paintODTop }, seed + 4, { y: 0.55, z: -2.1 }));                      // the cargo bed
    G.add(standing(plan(W, 4.4), 1.6, { wall: paintCanvas, roof: paintCanvas }, seed + 6, { y: 1.25, z: -2.1 }));                          // the canvas tilt over it
    wheels(G, W, [2.6, -1.3, -3.0], 0.5, seed + 8);
    return G;
  }
  function jeep(seed = 7200, num = '軍 1-05') {
    const G = new H.THREE.Group(), W = 1.9;
    G.add(standing(plan(W, 3.6), 0.9, { wall: [paintCab, paintOD(num), paintOD(), paintOD(num)], roof: paintODTop }, seed, { y: 0.45, z: 0 }));
    G.add(standing(plan(W - 0.1, 2.0), 1.0, { wall: paintCanvas, roof: paintCanvas }, seed + 2, { y: 1.35, z: -0.6 }));                    // the canvas top
    G.add(card(P2.fromDrawing((g) => { D.rect(g, -0.85, 0, 1.7, 0.7, 0.06); }, { w: 1.8, h: 0.75, name: 'windscreen' }), (P) => { feltBase(P, OD, 0.08); P.layer((g) => { g.fillStyle = '#2e3a40'; D.rect(g, -0.75, P.box.y0 + 0.1, 1.5, 0.5, 0.04); }, '#2e3a40', { lip: 0.5 }); }, seed + 4, { y: 1.35, z: 0.45 }));
    wheels(G, W, [1.15, -1.15], 0.42, seed + 6);
    return G;
  }
  // a convoy in the oncoming lane: [kind, z at t = 0], all moving toward -z at `speed`, `side` +1 / -1 picks the lane
  const TRAFFIC = [];
  function convoy(list, { side = 1, speed = 4.5, off = 2.5 } = {}) {
    for (const [kind, z0, seed] of list) {
      const node = kind === 'jeep' ? jeep(seed) : militaryTruck(seed); off = LANE; side = 1; const [x] = tPt(z0, side * off);
      const h = popup(null, null, { node, height: 4, x, z: z0, yaw: tDir(z0) + Math.PI, level: true });
      K.STANDING.push(h); TRAFFIC.push({ h, z0, y: h.group.position.y, side: side * off, speed });
    }
  }
  const elevOf = line.elev || (() => 0);
  const updateTraffic = (t) => { for (const v of TRAFFIC) { const z = v.z0 - v.speed * t, [x, zz] = tPt(z, v.side); v.h.group.position.set(x, v.y + elevOf(z), zz); v.h.group.rotation.y = tDir(z) + Math.PI; } };

  // ---- the road printed on the ground: asphalt with white edges and a dashed centre line ------------------------------
  function printRoad({ g, ppu, X, Z, torn, band, ribbon }, { z0 = -90, z1 = 60, w = 3.4, shoulder = '#c9bea4' } = {}) {
    if (shoulder) torn(band(tX, () => w + 1.1), P2.rgba(shoulder, 0.85), 'rgba(240,236,224,0.35)');
    torn(band(tX, () => w), KC.asphalt, 'rgba(220,216,206,0.4)');
    for (const s of [-1, 1]) ribbon((z) => tX(z) + s * (w - 0.35), 0.12, P2.rgba('#f2ead6', 0.9), undefined, undefined, 0.02);
    for (let z = z0; z < z1; z += 2.2) { const a = tDir(z); g.save(); g.translate(X(tX(z)), Z(z)); g.rotate(-a); g.fillStyle = P2.rgba('#f0d24a', 0.9); g.fillRect(-0.07 * ppu, -0.6 * ppu, 0.14 * ppu, 1.2 * ppu); g.restore(); }
  }

  // ---- the Minnan house: red brick, a white granite plinth, a tiled gable roof and the swallowtail ridge ----------------
  const paintBrick = (door = true, seed = 1) => (P) => {
    const { box } = P, cx = (box.x0 + box.x1) / 2, q = P2.rng(seed);
    feltBase(P, KC.brick, 0.08);
    P.draw((g) => {                                                                                             // the brick bond: long red bricks, pale mortar
      const ch = box.h * 0.055, cw = ch * 2.6; g.strokeStyle = P2.rgba('#f2dcc4', 0.75); g.lineWidth = Math.max(1.4 * P.px, ch * 0.12);
      for (let r = 0, y = box.y0 + box.h * 0.3; y < box.y1; y += ch, r++) { g.beginPath(); g.moveTo(box.x0, y); g.lineTo(box.x1, y); g.stroke(); for (let x = box.x0 + (r % 2) * cw / 2; x < box.x1; x += cw) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + ch); g.stroke(); } }
      g.fillStyle = P2.rgba('#9a3a22', 0.25); for (let k = 0; k < 60; k++) g.fillRect(box.x0 + box.w * q(), box.y0 + box.h * (0.3 + q() * 0.6), cw * 0.9, ch * 0.8);
    });
    P.layer((g) => { g.fillStyle = KC.granite; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.3 + 1); }, KC.granite, { lip: 0.8 });   // the granite plinth
    P.draw((g) => { g.strokeStyle = P2.rgba('#8a7a5a', 0.5); g.lineWidth = Math.max(1.2 * P.px, box.h * 0.006); for (const fy of [0.1, 0.2]) { g.beginPath(); g.moveTo(box.x0, box.y0 + box.h * fy); g.lineTo(box.x1, box.y0 + box.h * fy); g.stroke(); } for (let x = box.x0 + box.w * 0.07, r = 0; x < box.x1; x += box.w * 0.13, r++) for (const fy of [0, 0.1, 0.2]) { const xx = x + (fy === 0.1 ? box.w * 0.06 : 0); g.beginPath(); g.moveTo(xx, box.y0 + box.h * fy); g.lineTo(xx, box.y0 + box.h * (fy + 0.1)); g.stroke(); } });   // the ashlar joints
    if (door) {
      P.layer((g) => { g.fillStyle = '#f2ede2'; g.fillRect(box.x0 - 1, box.y1 - box.h * 0.12, box.w + 2, box.h * 0.12 + 1); }, '#f2ede2', { lip: 0.8 });   // the plastered frieze under the eave
      P.layer((g) => { const cols = ['#4a9aa8', '#3a6aa8', '#7ab09a']; for (let i = 0; i < 7; i++) { g.fillStyle = cols[i % 3]; g.fillRect(box.x0 + box.w * (0.03 + i * 0.138), box.y1 - box.h * 0.105, box.w * 0.11, box.h * 0.08); } }, '#4a9aa8', { lip: 0.6 });   // the painted panels
      P.draw((g) => { g.fillStyle = P2.rgba('#f4ecd8', 0.8); for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(box.x0 + box.w * (0.085 + i * 0.138), box.y1 - box.h * 0.065, box.w * 0.03, box.h * 0.022, 0, 0, 7); g.fill(); } });
      P.layer((g) => { g.fillStyle = KC.granite; D.rect(g, cx - box.w * 0.15, box.y0, box.w * 0.3, box.h * 0.8, box.w * 0.01); }, KC.granite, { lip: 0.8 });   // the stone door frame
      P.layer((g) => { g.fillStyle = '#2a2a3a'; D.rect(g, cx - box.w * 0.1, box.y0 + box.h * 0.7, box.w * 0.2, box.h * 0.07, box.w * 0.005); }, '#2a2a3a', { lip: 0.5 });   // the name plaque
      P.draw((g) => { g.fillStyle = '#e8c84a'; for (let k = 0; k < 4; k++) g.fillRect(cx - box.w * 0.08 + k * box.w * 0.043, box.y0 + box.h * 0.725, box.w * 0.025, box.h * 0.035); });
      P.layer((g) => { g.fillStyle = q() < 0.6 ? '#e2b038' : '#7a2a1e'; D.rect(g, cx - box.w * 0.09, box.y0, box.w * 0.18, box.h * 0.64, box.w * 0.01); }, '#e2b038', { lip: 0.6 });   // the door leaves
      P.draw((g) => { g.strokeStyle = P2.rgba('#5a3a1a', 0.7); g.lineWidth = Math.max(1.4 * P.px, box.w * 0.004); g.beginPath(); g.moveTo(cx, box.y0); g.lineTo(cx, box.y0 + box.h * 0.64); g.stroke(); g.fillStyle = '#c8322a'; for (const s of [-1, 1]) g.fillRect(cx + s * box.w * 0.045 - box.w * 0.02, box.y0 + box.h * 0.42, box.w * 0.04, box.h * 0.12); });   // the seam, red spring couplets
      P.layer((g) => { g.fillStyle = KC.granite; for (const s of [-1, 1]) D.rect(g, cx + s * box.w * 0.33 - box.w * 0.07, box.y0 + box.h * 0.4, box.w * 0.14, box.h * 0.24, box.w * 0.01); }, KC.granite, { lip: 0.7 });   // the stone windows
      P.layer((g) => { g.fillStyle = '#3a2a24'; for (const s of [-1, 1]) for (let k = 0; k < 3; k++) g.fillRect(cx + s * box.w * 0.33 - box.w * 0.045 + k * box.w * 0.035, box.y0 + box.h * 0.43, box.w * 0.02, box.h * 0.18); }, '#3a2a24', { lip: 0.4 });   // their upright bars
    }
    P.innerShade(KC.brickDeep, { alpha: 0.28, blurPx: 8 });
  };
  const paintTile = (P) => { const { box } = P; feltBase(P, KC.tile, 0.1); P.layer((g) => { g.fillStyle = P2.shade(KC.tile, -0.2); for (let x = box.x0; x < box.x1; x += box.w * 0.03) g.fillRect(x, box.y0 - 1, box.w * 0.011, box.h + 2); }, P2.shade(KC.tile, -0.2), { lip: 0.6 }); P.draw((g) => { g.fillStyle = P2.rgba('#f0e0c8', 0.35); for (let y = box.y0 + box.h * 0.1; y < box.y1; y += box.h * 0.12) g.fillRect(box.x0, y, box.w, box.h * 0.015); }); P.innerShade('#3a140c', { alpha: 0.3, blurPx: 7 }); };
  // the swallowtail ridge 燕尾: a long strip that sweeps up and splits into two forked tails at each end
  const ridgePts = (w) => P2.fromDrawing((g) => { const h = 0.32; D.poly(g, [[-w / 2 + 0.4, 0], [w / 2 - 0.4, 0], [w / 2 + 0.2, 0.45], [w / 2 + 0.75, 1.35], [w / 2 + 0.3, 1.05], [w / 2 + 0.35, 1.55], [w / 2 - 0.15, 0.8], [w / 2 - 0.6, h], [-w / 2 + 0.6, h], [-w / 2 + 0.15, 0.8], [-w / 2 - 0.35, 1.55], [-w / 2 - 0.3, 1.05], [-w / 2 - 0.75, 1.35], [-w / 2 - 0.2, 0.45]]); }, { w: w + 1.8, h: 1.7, name: 'swallowtail' });
  // the horse-back ridge 馬背: the ridge rolls over at each end into a rounded, outlined gable crest
  const horsePts = (w) => P2.fromDrawing((g) => { const p = [[-w / 2 + 0.2, 0], [w / 2 - 0.2, 0]]; for (let i = 0; i <= 12; i++) { const a = -Math.PI / 2 + i / 12 * Math.PI; p.push([w / 2 - 0.2 + 0.45 * Math.cos(a), 0.45 + 0.45 * Math.sin(a)]); } p.push([-w / 2 + 0.2, 0.9 - 0.001]); for (let i = 0; i <= 12; i++) { const a = Math.PI / 2 + i / 12 * Math.PI; p.push([-w / 2 + 0.2 + 0.45 * Math.cos(a), 0.45 + 0.45 * Math.sin(a)]); } D.poly(g, p); }, { w: w + 0.6, h: 1.0, name: 'horseback' });
  const paintRidge = (P) => { feltBase(P, KC.tile, 0.12); P.layer((g) => { g.fillStyle = '#f0e6d4'; g.fillRect(P.box.x0 - 1, P.box.y0 + 0.08, P.box.w + 2, 0.1); }, '#f0e6d4', { lip: 0.5 }); P.layer((g) => { g.fillStyle = '#2a2a30'; g.fillRect(P.box.x0 - 1, P.box.y0 - 1, P.box.w + 2, 0.09); }, '#2a2a30', { lip: 0.4 }); P.innerShade('#3a140c', { alpha: 0.3, blurPx: 6 }); };
  function minnanHouse(seed = 6500, { w = 6.4, d = 4.2, wallH = 2.5, roofH = 1.3 } = {}) {
    const G = new H.THREE.Group(), swallow = (seed / 50 | 0) % 3 !== 1;
    G.add(boxFold({ w, d, wallH, roofH, overhang: 0.3, paper: H.paper, seed, paints: { front: paintBrick(true, seed), gable: paintBrick(false, seed + 1), roof: paintTile }, print: { pxPerUnit: 40 } }));
    G.add(card(swallow ? ridgePts(w) : horsePts(w), paintRidge, seed + 40, { y: wallH + roofH - 0.12, z: -d / 2 }));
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

  // ---- 陳景蘭洋樓 the Chen Jinglan mansion: a broad two-storey block in pale blue-white plaster, both floors an arcade of
  // round arches on square columns with moulded capitals, white balustrades along each veranda, blue doors and shutters
  // deep in the arches, a heavy cornice, and a roof balustrade with urn finials and a curved pediment over the centre bay -----
  const MW = '#e8ecee', MS = '#c4ccd2', MD = '#5f6b78', MB = '#2f6fb4';
  const paintMansion = (bays) => (P) => {
    const { box } = P, bw = box.w / bays;
    feltBase(P, MW, 0.06);
    P.layer((g) => { g.fillStyle = MS; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.07 + 1); }, MS, { lip: 0.7 });   // the plinth
    for (const [fy, fh] of [[0.07, 0.36], [0.53, 0.34]]) {
      const y0 = box.y0 + box.h * fy, h = box.h * fh;
      P.layer((g) => { g.fillStyle = MD; for (let i = 0; i < bays; i++) { const w = bw * 0.68, x0 = box.x0 + bw * i + (bw - w) / 2; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0, y0 + h - w / 2); g.arc(x0 + w / 2, y0 + h - w / 2, w / 2, Math.PI, 0, true); g.lineTo(x0 + w, y0); g.closePath(); g.fill(); } }, MD, { lip: 0.9 });   // the arcade's shadowed depths
      P.layer((g) => { g.fillStyle = MB; for (let i = 0; i < bays; i++) { const w = bw * 0.26, x0 = box.x0 + bw * (i + 0.5) - w / 2; g.fillRect(x0, y0 + h * 0.12, w, h * 0.58); } }, MB, { lip: 0.6 });   // the blue doors within
      P.layer((g) => { g.fillStyle = MW; for (let i = 0; i < bays; i++) { const w = bw * 0.68, cx = box.x0 + bw * (i + 0.5); g.beginPath(); g.arc(cx, y0 + h - w / 2, w / 2 + bw * 0.05, Math.PI, 0, true); g.arc(cx, y0 + h - w / 2, w / 2, 0, Math.PI, false); g.closePath(); g.fill(); g.fillRect(cx - bw * 0.035, y0 + h - bw * 0.05, bw * 0.07, bw * 0.08); } }, MW, { lip: 0.6 });   // archivolts and keystones
      P.layer((g) => { g.fillStyle = '#f6f8f8'; for (let i = 0; i <= bays; i++) { const cx = box.x0 + bw * i; g.fillRect(cx - bw * 0.12, y0 + h - bw * 0.42, bw * 0.24, bw * 0.08); } }, '#f6f8f8', { lip: 0.6 });   // the column capitals
      P.layer((g) => { g.fillStyle = '#f4f6f6'; g.fillRect(box.x0 - 1, y0, box.w + 2, h * 0.04); g.fillRect(box.x0 - 1, y0 + h * 0.26, box.w + 2, h * 0.04); for (let x = box.x0 + bw * 0.2; x < box.x1 - bw * 0.1; x += bw * 0.075) { if ((x - box.x0) % bw < bw * 0.14 || (x - box.x0) % bw > bw * 0.86) continue; g.beginPath(); g.ellipse(x, y0 + h * 0.15, bw * 0.02, h * 0.1, 0, 0, 7); g.fill(); } }, '#f4f6f6', { lip: 0.6 });   // the veranda balustrade
    }
    P.layer((g) => { g.fillStyle = '#f6f8f8'; g.fillRect(box.x0 - 1, box.y0 + box.h * 0.45, box.w + 2, box.h * 0.05); g.fillRect(box.x0 - 1, box.y0 + box.h * 0.9, box.w + 2, box.h * 0.06); }, '#f6f8f8', { lip: 0.8 });   // the cornices
    P.draw((g) => { g.fillStyle = P2.rgba('#9aa4ac', 0.5); for (let i = 0; i < bays; i++) g.fillRect(box.x0 + bw * (i + 0.5) - bw * 0.25, box.y0 + box.h * 0.875, bw * 0.5, box.h * 0.012); });   // the frieze's dentils
    P.innerShade('#3a4450', { alpha: 0.26, blurPx: 8 });
  };
  const roofRailPts = (w) => P2.fromDrawing((g) => { D.rect(g, -w / 2, 0, w, 0.14); D.rect(g, -w / 2, 0.62, w, 0.12); for (let x = -w / 2 + 0.25; x < w / 2 - 0.1; x += 0.22) D.rect(g, x - 0.05, 0.1, 0.1, 0.55); const n = Math.round(w / 2.2); for (let i = 0; i <= n; i++) { const x = -w / 2 + w * i / n; D.rect(g, x - 0.18, 0, 0.36, 0.95); D.ell(g, x, 1.15, 0.16, 0.2); D.rect(g, x - 0.04, 1.3, 0.08, 0.2); } }, { w: w + 0.6, h: 1.6, name: 'roof balustrade' });
  const pedimentPts = (w) => P2.fromDrawing((g) => { const p = [[-w / 2, 0], [w / 2, 0], [w / 2, 0.5]]; for (let i = 0; i <= 16; i++) { const t = i / 16, x = w / 2 - t * w; p.push([x, 0.5 + 1.1 * Math.pow(Math.sin(Math.PI * t), 0.8) + 0.2 * Math.sin(Math.PI * t * 3) * Math.sin(Math.PI * t)]); } p.push([-w / 2, 0.5]); D.poly(g, p); D.ell(g, 0, 1.95, 0.18, 0.22); }, { w: w + 0.4, h: 2.4, name: 'pediment' });
  function chenMansion(seed = 8800, { w = 13, d = 7.5, h = 7.2, bays = 7 } = {}) {
    const G = new H.THREE.Group(), side = paintMansion(Math.max(3, Math.round(bays * d / w)));
    const white = (P) => { feltBase(P, '#f2f4f4', 0.06); P.innerShade('#3a4450', { alpha: 0.24, blurPx: 6 }); };
    G.add(standing(plan(w, d), h, { wall: [paintMansion(bays), side, side, side], roof: (P) => { feltBase(P, '#c8ccc8', 0.06); P.innerShade('#3a3428', { alpha: 0.22, blurPx: 7 }); } }, seed, { z: d / 2 }));
    G.add(card(roofRailPts(w), white, seed + 10, { y: h - 0.02, z: d + 0.04 }));
    for (const sx of [-1, 1]) G.add(card(roofRailPts(d), white, seed + 12, { x: sx * (w / 2 + 0.04), y: h - 0.02, z: d / 2, ry: sx * Math.PI / 2 }));
    G.add(card(pedimentPts(w / bays * 1.6), (P) => { white(P); P.layer((g) => { g.fillStyle = MS; g.beginPath(); g.ellipse(0, P.box.y0 + 1.0, 0.5, 0.32, 0, 0, 7); g.fill(); }, MS, { lip: 0.6 }); }, seed + 14, { y: h + 0.5, z: d + 0.06 }));   // the curved pediment over the centre bay
    G.add(standing(plan(w / bays * 1.4, 1.2), 0.45, { wall: (P) => feltBase(P, MS, 0.06), roof: (P) => feltBase(P, '#d8dcdc', 0.06) }, seed + 16, { z: d + 0.6 }));   // the front steps
    return G;
  }

  // ---- the wind lion god 風獅爺: a tall upright pillar of granite, a broad grinning face on top, paws held at the chest,
  // a red cape tied at the throat hanging the whole length; and the painted kind, green-faced, robed in red and blue ------
  const lionPts = P2.fromDrawing((g) => { D.rect(g, -0.62, 0, 1.24, 3.3, 0.35); D.rect(g, -0.74, 2.7, 1.48, 1.55, 0.55); D.ell(g, -0.5, 4.12, 0.2, 0.16); D.ell(g, 0.5, 4.12, 0.2, 0.16); }, { w: 1.9, h: 4.5, name: 'wind lion' });
  const lionFace = (P, hy, { stone, eye = '#f4ecd8', mouth = '#2a2420', tongue = '#9a2a20' }) => {
    P.layer((g) => { g.fillStyle = P2.shade(stone, -0.22); for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(sx * 0.3, hy + 0.36, 0.26, 0.09, sx * 0.25, 0, 7); g.fill(); } }, P2.shade(stone, -0.22), { lip: 0.6 });   // the heavy brows
    P.layer((g) => { g.fillStyle = eye; for (const sx of [-1, 1]) { g.beginPath(); g.arc(sx * 0.3, hy + 0.18, 0.15, 0, 7); g.fill(); } }, eye, { lip: 0.6 });   // round bulging eyes
    P.layer((g) => { g.fillStyle = '#2a2420'; for (const sx of [-1, 1]) { g.beginPath(); g.arc(sx * 0.27, hy + 0.17, 0.07, 0, 7); g.fill(); } }, '#2a2420', { lip: 0.4 });
    P.layer((g) => { g.fillStyle = P2.shade(stone, -0.12); g.beginPath(); g.ellipse(0, hy - 0.02, 0.2, 0.13, 0, 0, 7); g.fill(); }, P2.shade(stone, -0.12), { lip: 0.5 });   // the broad nose
    P.layer((g) => { g.fillStyle = mouth; g.beginPath(); g.moveTo(-0.55, hy - 0.2); g.quadraticCurveTo(0, hy - 0.62, 0.55, hy - 0.2); g.quadraticCurveTo(0, hy - 0.36, -0.55, hy - 0.2); g.fill(); }, mouth, { lip: 0.6 });   // the wide grin
    P.layer((g) => { g.fillStyle = eye; for (let k = -3; k <= 3; k++) g.fillRect(k * 0.11 - 0.04, hy - 0.37 + Math.abs(k) * 0.035, 0.08, 0.08); }, eye, { lip: 0.4 });   // the teeth
    P.layer((g) => { g.fillStyle = tongue; g.beginPath(); g.ellipse(0, hy - 0.47, 0.16, 0.05, 0, 0, 7); g.fill(); }, tongue, { lip: 0.3 });
  };
  const paintLion = (P) => {
    const { box } = P, hy = box.y0 + 3.45;
    feltBase(P, KC.lionStone, 0.1); P.marks('dab', { color: P2.shade(KC.lionStone, -0.28), alpha: 0.45, size: 0.04, density: 0.9 });
    P.marks('dab', { color: '#6f7a52', alpha: 0.25, size: 0.08, density: 0.2 });                                                          // lichen
    lionFace(P, hy, { stone: KC.lionStone });
    P.layer((g) => { g.fillStyle = P2.shade(KC.lionStone, -0.16); for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(sx * 0.25, box.y0 + 2.35, 0.16, 0.13, 0, 0, 7); g.fill(); g.fillRect(sx * 0.28 - 0.1, box.y0 + 0.05, 0.2, 1.3); } }, P2.shade(KC.lionStone, -0.16), { lip: 0.5 });   // paws at the chest, the legs
    P.layer((g) => { g.fillStyle = KC.cape; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(sx * 0.62, box.y0 + 2.95); g.lineTo(sx * 0.34, box.y0 + 2.85); g.lineTo(sx * 0.42, box.y0 + 0.15); g.lineTo(sx * 0.66, box.y0 + 0.05); g.closePath(); g.fill(); } g.fillRect(-0.62, box.y0 + 2.8, 1.24, 0.2); }, KC.cape, { lip: 1 });   // the red cape down both sides
    P.layer((g) => { g.fillStyle = '#e03a2e'; g.beginPath(); g.ellipse(-0.14, box.y0 + 2.86, 0.16, 0.08, 0.4, 0, 7); g.ellipse(0.14, box.y0 + 2.86, 0.16, 0.08, -0.4, 0, 7); g.fill(); g.fillRect(-0.05, box.y0 + 2.2, 0.04, 0.65); g.fillRect(0.03, box.y0 + 2.3, 0.04, 0.55); }, '#e03a2e', { lip: 0.6 });   // the bow at the throat, its tails
    P.innerShade('#3a342a', { alpha: 0.3, blurPx: 6 });
  };
  const paintLionBack = (P) => { feltBase(P, KC.lionStone, 0.1); P.marks('dab', { color: P2.shade(KC.lionStone, -0.28), alpha: 0.45, size: 0.04, density: 0.9 }); P.layer((g) => { g.fillStyle = KC.cape; g.fillRect(-0.66, P.box.y0 + 0.05, 1.32, 2.95); }, KC.cape, { lip: 1 }); P.innerShade('#3a342a', { alpha: 0.3, blurPx: 6 }); };
  const paintLionColour = (P) => {
    const { box } = P, hy = box.y0 + 3.45;
    feltBase(P, '#3a6ab0', 0.1);                                                                                                       // the blue-painted body
    P.layer((g) => { g.fillStyle = '#3a9a6a'; D.rect(g, -0.74, box.y0 + 2.7, 1.48, 1.55, 0.55); D.ell(g, -0.5, box.y0 + 4.12, 0.2, 0.16); D.ell(g, 0.5, box.y0 + 4.12, 0.2, 0.16); }, '#3a9a6a', { lip: 0.8 });   // the green face
    lionFace(P, hy, { stone: '#3a9a6a', eye: '#f4e04a', mouth: '#c8322a', tongue: '#f4ecd8' });
    P.layer((g) => { g.fillStyle = '#d23a2a'; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(sx * 0.62, box.y0 + 2.75); g.lineTo(sx * 0.2, box.y0 + 2.6); g.lineTo(sx * 0.32, box.y0 + 0.1); g.lineTo(sx * 0.66, box.y0 + 0.05); g.closePath(); g.fill(); } }, '#d23a2a', { lip: 1 });   // the red robe
    P.draw((g) => { g.fillStyle = P2.rgba('#f4d07a', 0.8); const q = P2.rng(5); for (let k = 0; k < 30; k++) { const sx = q() < 0.5 ? -1 : 1; g.beginPath(); g.arc(sx * (0.35 + q() * 0.25), box.y0 + 0.2 + q() * 2.4, 0.04, 0, 7); g.fill(); } });   // its gold flowers
    P.layer((g) => { g.fillStyle = '#e8c84a'; g.beginPath(); g.moveTo(-0.3, box.y0 + 2.62); g.lineTo(0.3, box.y0 + 2.62); g.lineTo(0, box.y0 + 1.9); g.fill(); }, '#e8c84a', { lip: 0.6 });   // the golden bib
    P.innerShade('#1a2238', { alpha: 0.3, blurPx: 6 });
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

  return { ...K, KC, text, bus, placeBus, placeTrain, chenMansion, militaryTruck, jeep, convoy, updateTraffic, printRoad, minnanHouse, yanglou, lionPts, paintLion, paintLionBack, paintLionColour, casuarina, boulder, paintBrick, paintTile };
}
