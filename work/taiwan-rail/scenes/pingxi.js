// Stop 1 of the round-island film: 十分 Shifen, on the Pingxi line. The paper Shay runs down the old street, the
// track a step from the shopfronts on both sides, sky lanterns rising from beside the rails. This stop carries the
// film's one reveal: the street folds up out of the page at 0.3 s.
//
// PAPER SPEC
// BRIEF    Shifen old street: the line runs straight through it, low shophouses close on both sides (awnings,
//          hanging red lanterns, vertical signboards, water tanks on the flat roofs), sky lanterns rising from beside
//          the rails, green valley hills behind. Day. The train is the round-island mascot (our Shay), not the
//          line's real railcar: the user's choice. Text only where a real street has it (signboards, the station
//          board, wishes brushed on lanterns), generic words, no real shop names.
// SUBJECT  the street and its lanterns; the train comes down it toward the lens; the name board 十分 closes it.
// PALETTE  street #c9c3b4, verge #b9c08f, plaster #e8dcc4 #d9c9a8 #cfd6c4 #e6cfc0, awnings red/blue/green on cream,
//          lanterns red #c8452e yellow #e6b84a pink #e7a7a0 cream #f3ead6 with a warm glow, hills #7e9a5c #95ab6a.
// LIGHT    day, warm key, leak #8a6a3a; ao as the kit's scenes.
// FORMAT   1080x1920, 11 s; segment 1 of 4.
// QA       stills at 2, 6, 9.5 s; clearance check on every piece by the line.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { prismFold, clusterLayout } from 'papercraft/lib/paperkit-3d.js';
import { createHarness } from '../harness.js';
import { createRailKit } from '../rail-kit.js';
import { polarCameraPos, checkContinuity } from 'papercraft/lib/paper-motion.js';

const C = {
  street: '#c9c3b4', verge: '#b9c08f', curb: '#ddd6c6',
  plaster: ['#e8dcc4', '#d9c9a8', '#cfd6c4', '#e6cfc0'], awning: ['#c8452e', '#3f6f9a', '#4f8a5a', '#d08a2e'],
  lantern: ['#c8452e', '#e6b84a', '#e7a7a0', '#f3ead6', '#d96a3a'], hill: '#7e9a5c', hillB: '#95ab6a', ink: '#2a2622',
};
// the line: almost straight down the street, a gentle bend at each end
const pX = (z) => 0.1 * z + Math.sin(z * 0.045 + 0.5) * 2.4;
const pDir = (z) => Math.atan2(pX(z + 0.5) - pX(z - 0.5), 1);
const ENGINE_Z = -18, LEN = 7.5, SIGN_Z = 11;                          // the name board stands at z 11                                          // the engine starts up the street; 11 s

const H = createHarness({
  ground: C.verge, stock: '#f6eee0',
  bounds: { x0: -60, x1: 60, z0: -90, z1: 40 },
  view: { yaw: 197, pitch: 46, dist: 60, target: [pX(-10), 2, -10] },
  light: { leak: '#8a6a3a' },
  lens: { ao: 1.7, aoRadius: 1.8, aoTint: '#3e3418', exposure: 0.8, contrast: 1.16, shadowLift: 0.01 },
  roam: true, autoOpen: false, crossTurn: 40,
});
const K = createRailKit(H, { x: pX, dir: pDir });
K.stationSign = () => null;   // the place names are captions now
const { D, feltBase, tPt, standing, plan, popup } = K;
let rnd = P2.rng(3301);

// ---- the printed ground: the paved street, the track in it, green verges and the valley floor -----------------
H.printGround(({ g, ppu, X, Z, rnd: gr, washes, torn, band, ribbon, drifts }) => {
  washes([C.verge, '#aeb784', '#c2c897', C.verge, '#b3bb88']);
  torn(band(pX, () => 9.5, -60, 22), C.street, 'rgba(248,244,234,0.5)');              // the street, wall to wall
  for (let k = 0; k < 2600; k++) { const z = -60 + gr() * 82, x = pX(z) + (gr() - 0.5) * 18, r = (0.04 + gr() * 0.05) * ppu; g.fillStyle = P2.rgba(gr() < 0.5 ? '#a9a395' : '#e2ddd0', 0.5); g.beginPath(); g.arc(X(x), Z(z), r, 0, 7); g.fill(); }
  for (const sd of [-1, 1]) ribbon((z) => pX(z) + sd * 2.35, 0.22, P2.rgba(C.curb, 0.9), -60, 22, 0.02);   // the edge of the rail bed
  for (let z = -90; z < 40; z += 0.95) {                                              // sleepers, then two rails
    const a = pDir(z); g.save(); g.translate(X(pX(z)), Z(z)); g.rotate(-a);
    g.fillStyle = P2.rgba('#7a5a3e', 0.82); g.fillRect(-1.15 * ppu, -0.19 * ppu, 2.3 * ppu, 0.38 * ppu); g.restore();
  }
  for (const s of [-1, 1]) { ribbon((z) => pX(z) + s * 0.62, 0.16, P2.rgba('#4f4c48', 0.9), undefined, undefined, 0.02); ribbon((z) => pX(z) + s * 0.62 - 0.03, 0.06, P2.rgba('#c9c4ba', 0.85), undefined, undefined, 0.02); }
  drifts((x, y) => { const q = gr(); if (q < 0.6) { g.strokeStyle = P2.rgba(gr() < 0.5 ? '#7d8f58' : '#93a364', 0.7); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (gr() - 0.5) * 3, y - 4 - gr() * 4); g.stroke(); } else { g.fillStyle = P2.rgba(['#e7c35a', '#f3ece0', '#c8452e'][Math.floor(gr() * 3)], 0.8); g.beginPath(); g.arc(x, y, 1.6, 0, 7); g.fill(); } }, { n: 6000, inside: 0.45 });
});

// ---- the shophouses ---------------------------------------------------------------------------------------------
const SIGNS = ['天燈', '茶', '古早味', '冰', '雞翅', '老街', '香腸', '燈'];
const paintFacade = (plasterCol, awningCol, sign) => (P) => {
  const { box } = P, w = box.w, h = box.h, x0 = box.x0, y0 = box.y0;
  feltBase(P, plasterCol, 0.08);
  P.layer((g) => { g.fillStyle = '#3a332c'; D.rect(g, x0 + w * 0.06, y0, w * 0.88, h * 0.4, w * 0.01); }, '#3a332c', { lip: 0.7 });   // the open shopfront
  P.layer((g) => { const q = P2.rng(Math.round(w * 97)); for (let k = 0; k < 14; k++) { g.fillStyle = ['#e6b84a', '#c8452e', '#f3ead6', '#7d9a5a', '#e7a7a0'][Math.floor(q() * 5)]; D.rect(g, x0 + w * (0.1 + q() * 0.75), y0 + h * (0.03 + q() * 0.25), w * 0.07, h * 0.06, w * 0.01); } }, '#e6b84a', { lip: 0.8 });   // goods on the counters
  P.layer((g) => { const n = 7; for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? '#f3ead6' : awningCol; g.beginPath(); g.moveTo(x0 + w * i / n, y0 + h * 0.48); g.lineTo(x0 + w * (i + 1) / n, y0 + h * 0.48); g.lineTo(x0 + w * (i + 1) / n, y0 + h * 0.4); g.lineTo(x0 + w * (i + 0.5) / n, y0 + h * 0.37); g.lineTo(x0 + w * i / n, y0 + h * 0.4); g.closePath(); g.fill(); } }, awningCol, { lip: 1 });   // the striped awning, scalloped
  P.layer((g) => { g.fillStyle = '#5a6670'; for (const t of [0.2, 0.62]) D.rect(g, x0 + w * t, y0 + h * 0.6, w * 0.2, h * 0.22, w * 0.01); }, '#5a6670', { lip: 0.8 });   // upper windows
  P.layer((g) => { g.fillStyle = C.lantern[0]; for (const t of [0.15, 0.38, 0.62, 0.85]) { g.beginPath(); g.ellipse(x0 + w * t, y0 + h * 0.33, w * 0.035, h * 0.04, 0, 0, 7); g.fill(); } }, C.lantern[0], { lip: 0.8 });   // hanging lanterns
  P.layer((g) => { g.fillStyle = '#f3ead6'; D.rect(g, x0 + w * 0.84, y0 + h * 0.5, w * 0.12, h * 0.42, w * 0.01); }, '#f3ead6', { lip: 1 });   // a vertical signboard
  P.draw((g) => {                                                     // the board's word, set downwards as a vertical sign is
    g.save(); g.translate(x0 + w * 0.9, y0 + h * 0.88); g.scale(1, -1); g.fillStyle = '#b8322a'; g.textAlign = 'center'; g.textBaseline = 'top';
    const fs = Math.min(w * 0.09, h * 0.38 / Math.max(1, sign.length)); g.font = `bold ${fs}px 'WenQuanYi Zen Hei', sans-serif`;
    [...sign].forEach((ch, i) => g.fillText(ch, 0, i * fs * 1.05)); g.restore();
  });
  P.innerShade(P2.shade(plasterCol, -0.6), { alpha: 0.3, blurPx: 8 });
};
const paintPlasterSide = (col) => (P) => { const { box } = P; feltBase(P, col, 0.08); P.marks('dab', { color: P2.shade(col, -0.18), alpha: 0.25, size: 0.1, density: 0.5 }); P.layer((g) => { g.fillStyle = '#5a6670'; D.rect(g, box.x0 + box.w * 0.35, box.y0 + box.h * 0.58, box.w * 0.3, box.h * 0.2, box.w * 0.01); }, '#5a6670', { lip: 0.7 }); P.innerShade(P2.shade(col, -0.6), { alpha: 0.3, blurPx: 8 }); };
const paintRoof = (P) => { feltBase(P, '#b9b2a4', 0.08); P.marks('panel', { color: '#9c968b', alpha: 0.3, size: 0.4 }); P.innerShade('#3c382f', { alpha: 0.26, blurPx: 7 }); };
const paintTank = (P) => { const { box } = P; feltBase(P, '#c9ccc9', 0.1); P.layer((g) => { g.fillStyle = '#9fa5a5'; for (const t of [0.2, 0.55, 0.85]) g.fillRect(box.x0 - 1, box.y0 + box.h * t, box.w + 2, box.h * 0.05); }, '#9fa5a5', { lip: 1 }); P.innerShade('#2a2e2e', { alpha: 0.3, blurPx: 6 }); };
const READY = [];                                                      // pieces that stand from the first frame
function shop(z, side, { w = 4.4, d = 3.8, h = 4.2, k = 0 } = {}) {
  const yt = pDir(z), off = 2.95 + d / 2, [x, zz] = tPt(z, side * off);
  // the facade faces the line: for a shop on side +1 the line lies along -normal, on side -1 along +normal
  const ry = side > 0 ? Math.atan2(-Math.cos(yt), Math.sin(yt)) : Math.atan2(Math.cos(yt), -Math.sin(yt));
  const plaster = C.plaster[k % 4], awning = C.awning[(k * 3 + 1) % 4], sign = SIGNS[k % SIGNS.length];
  const node = prismFold([[-w / 2, 0], [w / 2, 0], [w / 2, -d], [-w / 2, -d]], { h, roof: 'flat', paper: H.paper, seed: 7000 + k * 13, center: true,
    paints: { wall: [paintFacade(plaster, awning, sign), paintPlasterSide(plaster), paintPlasterSide(plaster), paintPlasterSide(plaster)], roof: paintRoof }, print: { pxPerUnit: 40 } });
  popup(null, null, { node, height: h, x, z: zz, yaw: ry, solid: Math.max(w, d) * 0.45 });
  K.clearOfTrain(`shop ${k}`, x, zz, ry, w, d);
  if (k % 3 !== 1) {                                                   // a water tank on the roof, as Taiwan's flat roofs have
    const tank = popup(null, null, { node: prismFold(P2.shape.ngon(10, 0.6), { h: 1.0, roof: 'flat', paper: H.paper, seed: 7500 + k, center: true, paints: { wall: paintTank, roof: paintTank }, print: { pxPerUnit: 40 } }), height: 1, x: x - Math.sin(ry) * 0.6, z: zz - Math.cos(ry) * 0.6, yaw: 0 });
    tank.group.position.y += h; READY.push(tank);
  }
}

// ---- sky lanterns: paper boxes, open at the foot, brushed wishes, a warm glow; they rise on the clock ---------
const WISHES = ['平安', '福', '順利', '健康', '幸福', '圓夢'];
const paintLantern = (col, wish) => (P) => {
  const { box } = P;
  feltBase(P, col, 0.08);
  P.layer((g) => { g.fillStyle = P2.shade(col, -0.18); g.fillRect(box.x0 - 1, box.y1 - box.h * 0.08, box.w + 2, box.h * 0.08); g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.06 + 1); }, P2.shade(col, -0.18), { lip: 0.7 });
  P.draw((g) => {                                                     // the wish, brushed in ink, read top to bottom
    g.save(); g.translate((box.x0 + box.x1) / 2, box.y1 - box.h * 0.16); g.scale(1, -1); g.fillStyle = P2.rgba('#2a2018', 0.85); g.textAlign = 'center'; g.textBaseline = 'top';
    const fs = Math.min(box.w * 0.62, box.h * 0.66 / wish.length); g.font = `bold ${fs}px 'WenQuanYi Zen Hei', sans-serif`;
    [...wish].forEach((ch, i) => g.fillText(ch, 0, i * fs * 1.04)); g.restore();
  });
  P.layer((g) => { g.fillStyle = '#ffd27a'; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.12 + 1); }, '#ffd27a', { lip: 0.4 });   // the warm light at its open foot
  P.glow((g) => { g.fillRect(box.x0, box.y0, box.w, box.h * 0.16); });
  P.innerShade(P2.shade(col, -0.5), { alpha: 0.22, blurPx: 7 });
};
// a real 平溪 sky lantern: taller than wide, flaring out toward the top, four panels each its own colour with its own
// brushed wish, a softly domed top gathered to a point, open at the foot where the burning fuel pad hangs and glows
const LW0 = 0.4, LW1 = 0.62, LH = 1.8, DOME = 0.1;                  // half-widths at the foot and the top, height, dome rise
const paintDome = (col) => (P) => { feltBase(P, P2.shade(col, 0.12), 0.04); P.innerShade(P2.shade(col, -0.45), { alpha: 0.2, blurPx: 6 }); };
const paintFuel = (P) => { const { box } = P; feltBase(P, '#ffcf6a', 0.04); P.layer((g) => { g.fillStyle = '#fff4d0'; g.beginPath(); g.arc(box.x0 + box.w / 2, box.y0 + box.h / 2, box.w * 0.3, 0, 7); g.fill(); }, '#fff4d0', { lip: 0.3 }); P.glow((g) => { g.fillRect(box.x0, box.y0, box.w, box.h); }); };
function skyLantern(k) {
  const G = new H.THREE.Group(), lean = Math.atan((LW1 - LW0) / LH), slope = Math.atan(DOME / LW1);
  const trap = [[-LW0, 0], [LW0, 0], [LW1, LH], [-LW1, LH]];
  for (let i = 0; i < 4; i++) {
    const col = C.lantern[(k + i) % C.lantern.length], wish = WISHES[(k + i * 2) % WISHES.length];
    const side = new H.THREE.Group(); side.rotation.y = i * Math.PI / 2; G.add(side);
    const panel = K.card(trap, paintLantern(col, wish), 7800 + k * 13 + i);
    const pv = new H.THREE.Group(); pv.position.z = LW0; pv.rotation.x = lean; pv.add(panel); side.add(pv);
    const tri = K.card([[-LW1, 0], [LW1, 0], [0, Math.hypot(LW1, DOME)]], paintDome(col), 7850 + k * 13 + i);
    const tv = new H.THREE.Group(); tv.position.set(0, LH, LW1); tv.rotation.x = -(Math.PI / 2 - slope); tv.add(tri); side.add(tv);
  }
  const fuel = K.card(K.disc(0.13, 20, 0), paintFuel, 7890 + k); fuel.position.y = 0.18; G.add(fuel);
  const fuel2 = K.card(K.disc(0.13, 20, 0), paintFuel, 7891 + k); fuel2.position.y = 0.18; fuel2.rotation.y = Math.PI / 2; G.add(fuel2);
  return G;
}
const LANTERNS = [];
function lantern(z, side, launch, k) {
  const [x, zz] = tPt(z, side * (2.15 + rnd() * 0.25)), col = C.lantern[k % C.lantern.length], wish = WISHES[k % WISHES.length], s = 0.85 + rnd() * 0.3;
  const node = skyLantern(k);
  node.scale.setScalar(s);
  const h = popup(null, null, { node, height: (LH + DOME) * s, x, z: zz, yaw: rnd() * 1.5 });
  H.glowing(h.group);
  LANTERNS.push({ h, x, z: zz, side, launch, rise: 1.5 + rnd() * 0.5, phase: rnd() * 6.28, y0: h.group.position.y + 1.1 });
  READY.push(h);
}
const placeLanterns = (t) => {
  for (const L of LANTERNS) {
    const a = Math.max(0, t - L.launch), lift = L.rise * a;            // held at shoulder height until let go, then straight up between the
    const free = Math.min(1, Math.max(0, (lift - 4.5) / 3));           // shopfronts and the train; only once clear of the roofs do they drift
    const sway = Math.sin(a * 0.9 + L.phase) * (0.06 + 0.3 * free), inward = -L.side * Math.min(1.6, Math.max(0, lift - 5) * 0.12);
    const yt = pDir(L.z); L.h.group.position.set(L.x + (inward + sway) * Math.cos(yt), L.y0 + lift, L.z - (inward + sway) * Math.sin(yt) + Math.cos(a * 0.7 + L.phase) * 0.25 * free);
  }
};

// ---- figures letting the lanterns go, banana plants, hills ------------------------------------------------------
const figure = (k) => P2.drawnPiece((g, ink) => {
  const top = [C.awning[k % 4], '#f3ead6', '#6f8fb0', '#d9b24a'][k % 4];
  g.fillStyle = ink('#3e4a5a'); D.rect(g, -0.16, 0, 0.13, 0.75, 0.04); D.rect(g, 0.03, 0, 0.13, 0.75, 0.04);
  g.fillStyle = ink(top); D.rect(g, -0.24, 0.7, 0.48, 0.72, 0.12);
  g.fillStyle = ink(top); D.rect(g, -0.36, 1.05, 0.14, 0.5, 0.06); D.rect(g, 0.22, 1.05, 0.14, 0.5, 0.06);   // both arms up, letting go
  g.fillStyle = ink('#f1d9b8'); D.ell(g, 0, 1.62, 0.2, 0.22);
  g.fillStyle = ink('#2a2018'); D.ell(g, 0, 1.74, 0.2, 0.12);
}, { w: 1.0, h: 2.0, name: 'figure' });
const banana = (i) => [P2.fromDrawing((g) => { D.rect(g, -0.1, 0, 0.2, 1.7); for (const [a, l] of [[-1.0, 1.25], [-0.45, 1.45], [0.15, 1.5], [0.7, 1.4], [1.25, 1.15]]) { const ca = Math.cos(a), sa = Math.sin(a), px = -ca * 0.3, py = sa * 0.3; D.poly(g, [[-0.08, 1.45], [0.08, 1.45], [sa * l * 0.55 + px, 1.5 + ca * l * 0.55 + py], [sa * l, 1.5 + ca * l], [sa * l * 0.55 - px, 1.5 + ca * l * 0.55 - py]]); } }, { w: 3.6, h: 3.3, name: 'banana' }).map(([x, y]) => [x * 1.4, y * 1.4]),
  (P) => { const { box } = P; feltBase(P, '#7f9a52', 0.12); P.layer((g) => { g.strokeStyle = '#5e7a3a'; g.lineWidth = box.h * 0.02; for (let k = 0; k < 9; k++) { const a = -1 + k * 0.28; g.beginPath(); g.moveTo(0, box.y0 + box.h * 0.48); g.lineTo(Math.sin(a) * box.h * 0.45, box.y0 + box.h * 0.48 + Math.cos(a) * box.h * 0.42); g.stroke(); } }, '#5e7a3a', { lip: 0.7 }); P.layer((g) => { g.fillStyle = '#6b4f30'; g.fillRect(-box.w * 0.03, box.y0 - 1, box.w * 0.06, box.h * 0.5); }, '#6b4f30', { lip: 0.6 }); P.innerShade('#2a3a1a', { alpha: 0.3, blurPx: 7 }); }];
function hills(x, z, { w = 18, h = 7, n = 3, col = C.hill, yaw = 0 } = {}) {
  const peak = (ww, hh, lean) => { const p = [[ww / 2, 0]]; for (let i = 1; i < 26; i++) { const t = i / 26, px = ww / 2 - t * ww, kk = Math.min(1, Math.abs(px / (ww / 2) - lean)); p.push([px, hh * (1 - Math.pow(kk, 1.8)) * (0.95 + 0.05 * Math.sin(t * 9))]); } p.push([-ww / 2, 0]); return p; };
  for (let k = 0; k < n; k++) {
    const c = P2.shade(col, -0.16 + k * 0.12), pts = P2.roughen(peak(w * (1 - k * 0.12), h * (1 - k * 0.2), 0.12 + (k % 2 ? 0.1 : -0.06)), rnd);
    popup(pts, (P) => { feltBase(P, c, 0.1); P.layer((g) => { const { box } = P; g.fillStyle = P2.shade(c, 0.12); for (let q = 0; q < 14; q++) { g.beginPath(); g.arc(box.x0 + box.w * (q / 14 + 0.03), box.y1 - box.h * (0.1 + (q % 3) * 0.05), box.h * 0.08, 0, 7); g.fill(); } }, P2.shade(c, 0.12), { lip: 0.8 }); P.marks('dab', { color: P2.shade(c, -0.25), alpha: 0.3, size: 0.05, density: 0.6 }); P.innerShade(P2.shade(c, -0.6), { alpha: 0.28, blurPx: 10 }); },
      { x: x + (k - 1) * 1.2, z: z + k * 1.4, yaw, solid: w * 0.4 });
  }
}

// ---- build ----------------------------------------------------------------------------------------------------
const ENG = K.train(ENGINE_Z, { coaches: 4 });
for (let k = 0; k < 9; k++) {                                          // two rows of shops down the street
  const z = -44 + k * 6.1, w = 4.6 + (k % 3) * 0.5, h = 3.8 + ((k * 7) % 4) * 0.45;
  shop(z, 1, { w, d: 3.8, h, k: k * 2 });
  if (k < 8) shop(z + 3.0, -1, { w: w - 0.3, d: 3.6, h: h + 0.3, k: k * 2 + 1 });   // the last one on this side would stand in front of the name board
}
rnd = P2.rng(77);
// lanterns: some already aloft at t = 0, others let go along the street as the film runs
const launches = [-6, -4.5, -3, -1.8, -0.6, 0.5, 1.6, 2.7, 3.8, 5.0, 6.2, 7.4, 8.6];
launches.forEach((tl, k) => lantern(-20 + k * 2.6 + (rnd() - 0.5) * 2, k % 2 ? 1 : -1, tl, k));
// figures at the street's edge, both arms up, where the lanterns go from (never on the line)
for (let k = 0; k < 6; k++) { const z = -20 + k * 5.2, side = k % 2 ? 1 : -1, [x, zz] = tPt(z, side * 2.7); popup(...figure(k), { x, z: zz, scale: 1.2 }); }
// banana plants and broadleaf trees behind the shops, hills beyond
const pools = { broadleaf: [0, 1, 2].map((i) => { const [pts, paint] = K.broadleaf(i); return { pts, mat: H.printed(pts, paint, { res: 0.85, cross: true }) }; }),
  banana: [0, 1].map((i) => { const [pts, paint] = banana(i); return { pts, mat: H.printed(pts, paint, { res: 0.85 }) }; }) };
const stamp = (name, x, z, o = {}) => { const v = pools[name][Math.floor(rnd() * pools[name].length)]; return popup(v.pts, null, { materials: v.mat, x, z, ...o }); };
const SIGHT = (() => { const [sx, sz] = tPt(SIGN_Z, -1.8), a = pDir(SIGN_Z) - 0.9; return { x0: sx, z0: sz, x1: sx + Math.sin(a) * 30, z1: sz + Math.cos(a) * 30 }; })();
const inSight = (x, z) => { const { x0, z0, x1, z1 } = SIGHT, dx = x1 - x0, dz = z1 - z0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (z - z0) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - x0 - dx * t, z - z0 - dz * t) < 6.5; };
for (let gz = -86; gz <= 36; gz += 4.2) for (const side of [-1, 1]) for (const off of [11, 16, 22, 28]) {
  rnd = P2.rng(Math.round((gz + 100) * 31 + off * 7 + side * 3));
  const [x, z] = tPt(gz + (rnd() - 0.5) * 3, side * (off + (rnd() - 0.5) * 2.5));
  if (K.tDist(x, z) < 9.5 || inSight(x, z)) continue;                 // the shop rows, the line and the last shot's view stay clear
  if (off === 11 && rnd() < 0.55) stamp('banana', x, z, { sway: 0.6, scale: 0.9 + rnd() * 0.3 });
  else stamp('broadleaf', x, z, { cross: true, sway: 0.6, scale: 0.85 + rnd() * 0.35 });
}
for (const [z, side, w] of [[-60, -1, 22], [-40, 1, 20], [-15, -1, 24], [10, 1, 22], [-70, 1, 24]]) { const [x, zz] = tPt(z, side * 34); hills(x, zz, { w, h: 7.5, col: side > 0 ? C.hill : C.hillB, yaw: pDir(z) + Math.PI + 0.3 }); }
// the station board at the end of the street, on the camera side, facing the last shot's lens
const signYaw = pDir(SIGN_Z) - 0.9;
{ const [x, z] = tPt(SIGN_Z, -4.8); K.stationSign('十分', 'Shifen', x, z, { yaw: signYaw, scale: 1.25 }); K.clearOfTrain('station sign', x, z, signYaw, 4.6 * 1.25, 0.4); }

// ---- the film: 11 s, three shots -------------------------------------------------------------------------------
const trainS = K.motion({ speed: 3.2, accel: 50, start: 0 });   // the train never stops
const STEAM = K.makeSteam(ENG, ENGINE_Z, trainS, {});
const ease = (a, b, t) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
const CUTS = [3.5, 99];
const shot = (t) => {
  if (t < CUTS[0]) { const u = ease(0, CUTS[0], t), z = -12; return { tgt: [pX(z), 2.5, z], azim: pDir(z) + Math.PI + 0.3 - 0.1 * u, pitchDeg: 48 - 3 * u, dist: 84 - 10 * u, deep: true }; }
  if (t < CUTS[1]) { const u = ease(CUTS[0], LEN, t), z = ENGINE_Z + trainS(t) + 3; return { tgt: [pX(z), 2.4, z], azim: pDir(z) + Math.PI + 0.3, pitchDeg: 44, dist: 46 - 4 * u, deep: false }; }
  const u = ease(CUTS[1], LEN, t), [sx, sz] = tPt(SIGN_Z, -1.8); return { tgt: [sx, 2.6, sz], azim: signYaw, pitchDeg: 42 - 2 * u, dist: 34 + 4 * u, deep: false };
};
const cam = (t) => { const c = shot(t); return { ...c, yaw: c.azim, pos: polarCameraPos({ target: c.tgt, azim: c.azim, pitchDeg: c.pitchDeg, dist: c.dist, time: t }) }; };
const check = checkContinuity(cam, { duration: LEN, fps: 30, cuts: CUTS });
if (!check.ok) console.warn('papercraft: the camera path jumps', check.issues);
let L0 = null, deepNow = null;
H.setCameraController((t, dt, ctx) => {
  K.placeTrain(trainS(t)); placeLanterns(t);
  const c = cam(t);
  ctx.target.set(...c.tgt); ctx.camera.position.set(...c.pos); ctx.camera.lookAt(ctx.target);
  ctx.setFocus(...c.tgt); ctx.fitShadow(ctx.lights, ctx.target);
  if (!L0) L0 = { focusBand: ctx.post.o.focusBand, ramp: ctx.post.o.ramp, maxBlur: ctx.post.o.maxBlur };
  if (deepNow !== c.deep) { Object.assign(ctx.post.o, c.deep ? { focusBand: 0.48, ramp: 0.42, maxBlur: 10 } : L0); ctx.post.apply?.(); deepNow = c.deep; }
  STEAM.update(t, ctx.camera);
});
// the train, the lanterns and the roof tanks stand from the first frame; the street folds up at 0.3 s
H.cue(0.0, () => { K.TRAIN.forEach((p) => p.h.reset(1)); READY.forEach((h) => h.reset(1)); });
H.cue(0.3, () => H.setOpen(true));
H.onRestart(() => { K.placeTrain(0); placeLanterns(0); });

H.start();
