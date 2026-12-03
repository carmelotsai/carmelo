// Stop 3 of the round-island film: 多良 Duoliang, on the South-link line: the station on the slope above the
// Pacific, the line running along the coast with the deep blue sea beside it. The journey goes on: this stop
// opens standing, the train already running.
//
// PAPER SPEC
// BRIEF    the east coast: a line on a shelf between a green mountainside and the Pacific; the sea in bands from
//          turquoise at the rocks to deep blue, foam along the shore, fishing boats, gulls; coconut palms and
//          pandanus, a small white station with a platform. Bright, clear. The train is the round-island mascot.
// SUBJECT  the blue of the sea behind the train; the 多良 board with the sea beyond it.
// PALETTE  sea deep #2f6f9a, mid #3f8fb8, shallow #6fc0c8, foam #f4f1e8, sand #e3d6b4, rock #8a8478, slope #5f8a4a
//          #77a05a, palm #6f9a52, trunk #8a6a48, station white #f1ede2, roof blue #3f6f9a.
// LIGHT    bright day, a cooler shadow (#4a6a7a) off the sea.
// FORMAT   1080x1920, 11 s; segment 3 of 4.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { prismFold, boxFold } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from '../harness.js';
import { createRailKit } from '../rail-kit.js';
import { polarCameraPos, checkContinuity } from 'papercraft/lib/paper-motion.js';

const C = { deep: '#2f6f9a', mid: '#3f8fb8', shallow: '#6fc0c8', foam: '#f4f1e8', sand: '#e3d6b4', rock: '#8a8478', slope: '#5f8a4a', slopeB: '#77a05a', palm: '#6f9a52', trunk: '#8a6a48', white: '#f1ede2', roofBlue: '#3f6f9a', ballast: '#c4bcab' };
const tX = (z) => -2 + z * 0.22 + Math.sin(z * 0.06 + 0.4) * 3.2;
const tDir = (z) => Math.atan2(tX(z + 0.5) - tX(z - 0.5), 1);
const SHORE = (z) => tX(z) + 6.8 + Math.sin(z * 0.21) * 0.8 + Math.sin(z * 0.53 + 1) * 0.4;   // the shoreline, on the line's +x side
const ENGINE_Z = -22, LEN = 8.5, SIGN_Z = 6;
const ROAD_SIDE = 3.4;

const H = createHarness({
  ground: C.slope, stock: '#f6f2e8',
  bounds: { x0: -60, x1: 80, z0: -80, z1: 36 },
  view: { pitch: 46, dist: 60, target: [tX(-10), 2, -10] },
  light: { leak: '#4a6a7a' },
  lens: { ao: 1.6, aoRadius: 1.8, aoTint: '#2a3a44', exposure: 0.82, contrast: 1.14, shadowLift: 0.01 },
  roam: true, autoOpen: false, crossTurn: 40,
});
const K = createRailKit(H, { x: tX, dir: tDir });
K.stationSign = () => null;   // the place names are captions now
const { D, feltBase, tPt, popup } = K;
let rnd = P2.rng(5511);

// ---- the printed ground: the green slope, the ballast shelf, the rocky shore and the sea in bands ----------------
H.printGround(({ g, ppu, X, Z, rnd: gr, washes, torn, band, ribbon, drifts }) => {
  washes([C.slope, C.slopeB, '#6a9450', C.slope, '#86a866']);
  // 金針花 (orange daylilies) in rows up the slope, like the fields of 太麻里金針山
  for (let k = 0; k < 9000; k++) { const z = -78 + gr() * 112, o = 6 + gr() * 17, x = tX(z) - o; if (Math.sin(o * 2.2) < -0.2) continue;
    g.fillStyle = P2.rgba(gr() < 0.75 ? '#f08a24' : '#f6b03a', 0.85); g.beginPath(); g.ellipse(X(x), Z(z), (0.16 + gr() * 0.12) * ppu, (0.12 + gr() * 0.08) * ppu, gr() * 3, 0, 7); g.fill(); }
  torn(band(tX, () => 2.4), C.ballast, 'rgba(248,244,234,0.5)');
  const sea = (off, col, fringe) => { const pts = []; for (let z = -80; z <= 36; z += 1) pts.push([SHORE(z) + off, z]); pts.push([80, 36], [80, -80]); torn(pts, col, fringe); };
  sea(-1.0, C.sand, 'rgba(250,246,236,0.6)');                         // the beach and rock shelf
  sea(0.0, C.shallow, 'rgba(244,241,232,0.7)');                       // turquoise over the rocks
  sea(4.0, C.mid, 'rgba(0,0,0,0)');                                   // the sea
  sea(14.0, C.deep, 'rgba(0,0,0,0)');                                 // the deep Pacific
  torn(band((z) => tX(z) + ROAD_SIDE, () => 1.5), '#6e6c68', 'rgba(220,216,206,0.5)');   // 台9線, the coast road
  for (let z = -80; z < 36; z += 1.4) { g.fillStyle = P2.rgba('#f2ead6', 0.85); g.fillRect(X(tX(z) + ROAD_SIDE) - 0.05 * ppu, Z(z) - 0.35 * ppu, 0.1 * ppu, 0.7 * ppu); }
  for (let k = 0; k < 420; k++) {                                     // foam and wave crests, parallel to the shore, thinning out to sea
    const z = -80 + gr() * 116, o = Math.pow(gr(), 1.7) * 40, x = SHORE(z) + 0.3 + o, l = (0.8 + gr() * 1.8) * ppu;
    g.strokeStyle = P2.rgba(C.foam, o < 2 ? 0.85 : 0.5); g.lineWidth = (o < 2 ? 0.18 : 0.11) * ppu;
    g.beginPath(); g.moveTo(X(x), Z(z) - l / 2); g.quadraticCurveTo(X(x) + 0.15 * ppu, Z(z), X(x), Z(z) + l / 2); g.stroke();
  }
  for (let z = -80; z < 36; z += 0.95) { const a = tDir(z); g.save(); g.translate(X(tX(z)), Z(z)); g.rotate(-a); g.fillStyle = P2.rgba('#6e5a44', 0.82); g.fillRect(-1.15 * ppu, -0.19 * ppu, 2.3 * ppu, 0.38 * ppu); g.restore(); }
  for (const s of [-1, 1]) { ribbon((z) => tX(z) + s * 0.62, 0.16, P2.rgba('#4f4c48', 0.9), undefined, undefined, 0.02); ribbon((z) => tX(z) + s * 0.62 - 0.03, 0.06, P2.rgba('#d6d1c6', 0.85), undefined, undefined, 0.02); }
  drifts((x, y) => { if (gr() < 0.7) { g.strokeStyle = P2.rgba(gr() < 0.5 ? '#4f7a3e' : '#86a866', 0.7); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (gr() - 0.5) * 3, y - 4 - gr() * 4); g.stroke(); } else { g.fillStyle = P2.rgba(gr() < 0.5 ? '#f3ece0' : '#e7c35a', 0.8); g.beginPath(); g.arc(x, y, 1.5, 0, 7); g.fill(); } }, { n: 5000, inside: 0.4 });
});

// ---- the coast's pieces ---------------------------------------------------------------------------------------
// a coconut palm: a leaning trunk and a crown of fat fronds; crossed so it reads from every side
const palm = (i) => { const lean = (i % 2 ? 1 : -1) * 0.12;
  return [P2.fromDrawing((g) => { D.poly(g, [[-0.12, 0], [0.12, 0], [lean * 4 + 0.08, 3.6], [lean * 4 - 0.08, 3.6]]); for (let k = 0; k < 8; k++) { const a = -1.5 + k * 0.43, l = 1.5, ca = Math.cos(a), sa = Math.sin(a), bx = lean * 4, by = 3.55; D.poly(g, [[bx - 0.06, by], [bx + 0.06, by], [bx + sa * l * 0.55 - ca * 0.18, by + ca * l * 0.5 + sa * 0.18], [bx + sa * l, by + ca * l * 0.45 - 0.35], [bx + sa * l * 0.55 + ca * 0.18, by + ca * l * 0.5 - sa * 0.18]]); } }, { w: 4.0, h: 5.0, name: 'palm' }).map(([x, y]) => [x * 1.3, y * 1.3]),
    (P) => { const { box } = P; feltBase(P, C.palm, 0.12); P.layer((g) => { g.fillStyle = C.trunk; g.beginPath(); g.moveTo(-box.w * 0.04, box.y0); g.lineTo(box.w * 0.04, box.y0); g.lineTo(lean * 4 * 1.3 + box.w * 0.025, box.y0 + box.h * 0.72); g.lineTo(lean * 4 * 1.3 - box.w * 0.025, box.y0 + box.h * 0.72); g.closePath(); g.fill(); }, C.trunk, { lip: 0.8 }); P.marks('hatch', { color: P2.shade(C.trunk, -0.3), alpha: 0.35, size: 0.04, region: { ...box, y1: box.y0 + box.h * 0.7 } }); P.layer((g) => { g.strokeStyle = P2.shade(C.palm, -0.28); g.lineWidth = box.h * 0.012; for (let k = 0; k < 8; k++) { const a = -1.5 + k * 0.43, bx = lean * 4 * 1.3, by = box.y0 + box.h * 0.71; g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + Math.sin(a) * box.h * 0.36, by + Math.cos(a) * box.h * 0.13 - box.h * 0.05); g.stroke(); } }, P2.shade(C.palm, -0.28), { lip: 0.6 }); P.layer((g) => { g.fillStyle = '#8a6a30'; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(lean * 4 * 1.3 + (k - 1.5) * box.w * 0.03, box.y0 + box.h * 0.68, box.w * 0.025, 0, 7); g.fill(); } }, '#8a6a30', { lip: 0.6 }); P.innerShade('#1c2a18', { alpha: 0.3, blurPx: 7 }); }]; };
const pandanus = (i) => { const r = P2.rng(31 + i); return [P2.shape.mound(r, { w: 2.6 + i * 0.4, h: 1.6, lobes: 7, depth: 0.5 }),
  (P) => { const { box } = P, col = i % 2 ? '#5f8a4a' : '#6f9a52'; feltBase(P, col, 0.12); P.layer((g) => { g.strokeStyle = P2.shade(col, -0.28); g.lineWidth = box.h * 0.05; for (let k = 0; k < 9; k++) { const a = 0.3 + k * 0.32; g.beginPath(); g.moveTo(box.x0 + box.w * 0.5, box.y0); g.lineTo(box.x0 + box.w * 0.5 + Math.cos(a) * box.w * 0.5, box.y0 + Math.sin(a) * box.h * 0.95); g.stroke(); } }, P2.shade(col, -0.28), { lip: 0.7 }); P.layer((g) => { g.fillStyle = '#e09a3a'; g.beginPath(); g.ellipse(box.x0 + box.w * 0.5, box.y0 + box.h * 0.35, box.w * 0.08, box.h * 0.12, 0, 0, 7); g.fill(); }, '#e09a3a', { lip: 0.8 }); P.innerShade('#1c2a18', { alpha: 0.3, blurPx: 6 }); }]; };
const shoreRock = (i) => { const r = P2.rng(41 + i); return [P2.roughen(P2.shape.mound(r, { w: 2.4 + i * 0.6, h: 1.3, lobes: 4, depth: 0.12 }), r),
  (P) => { const { box } = P; feltBase(P, C.rock, 0.12); P.layer((g) => { g.fillStyle = '#6e6a60'; g.beginPath(); g.moveTo(box.x0 + box.w * 0.5, box.y1); g.lineTo(box.x1, box.y0); g.lineTo(box.x0 + box.w * 0.4, box.y0); g.closePath(); g.fill(); }, '#6e6a60', { lip: 0.7 }); P.layer((g) => { g.fillStyle = C.foam; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.14 + 1); }, C.foam, { lip: 0.6 }); P.innerShade('#22262a', { alpha: 0.3, blurPx: 7 }); }]; };
const hill = (col) => (P) => { const { box } = P; feltBase(P, col, 0.1); P.layer((g) => { g.fillStyle = P2.shade(col, 0.12); for (let q = 0; q < 16; q++) { g.beginPath(); g.arc(box.x0 + box.w * (q / 16 + 0.03), box.y1 - box.h * (0.08 + (q % 3) * 0.05), box.h * 0.07, 0, 7); g.fill(); } }, P2.shade(col, 0.12), { lip: 0.8 }); P.marks('dab', { color: P2.shade(col, -0.25), alpha: 0.3, size: 0.05, density: 0.6 }); P.innerShade(P2.shade(col, -0.6), { alpha: 0.28, blurPx: 10 }); };
// a fishing boat: a small hull with a cabin, bobbing on the clock
const boat = () => [P2.fromDrawing((g) => { D.poly(g, [[-1.1, 0.35], [1.2, 0.35], [0.85, 0], [-0.8, 0]]); D.rect(g, -0.5, 0.3, 0.7, 0.45, 0.06); D.rect(g, 0.35, 0.3, 0.06, 0.8); }, { w: 2.6, h: 1.3, name: 'boat' }).map(([x, y]) => [x * 1.3, y * 1.3]),
  (P) => { const { box } = P; feltBase(P, C.white, 0.08); P.layer((g) => { g.fillStyle = '#c8452e'; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.2 + 1); }, '#c8452e', { lip: 0.8 }); P.layer((g) => { g.fillStyle = C.roofBlue; g.fillRect(box.x0 + box.w * 0.27, box.y0 + box.h * 0.5, box.w * 0.27, box.h * 0.1); }, C.roofBlue, { lip: 0.8 }); P.innerShade('#22262a', { alpha: 0.28, blurPx: 6 }); }];

// ---- build -----------------------------------------------------------------------------------------------------------
const ENG = K.train(ENGINE_Z, { coaches: 4 });
const POOL = {};
const pool = (name, n, make, o = {}) => { POOL[name] = Array.from({ length: n }, (_, i) => { const [pts, paint] = make(i); return { pts, mat: H.printed(pts, paint, { res: 0.85, ...o }) }; }); };
const stamp = (name, x, z, o = {}) => { const v = POOL[name][Math.floor(rnd() * POOL[name].length)]; return popup(v.pts, null, { materials: v.mat, x, z, ...o }); };
pool('palm', 2, palm, { cross: true }); pool('pandanus', 3, pandanus); pool('rock', 3, shoreRock); pool('broadleaf', 3, K.broadleaf, { cross: true });
const signYaw = tDir(SIGN_Z) - 0.9;
const SIGHT = (() => { const [sx, sz] = tPt(SIGN_Z, -1.8); return { x0: sx, z0: sz, x1: sx + Math.sin(signYaw) * 30, z1: sz + Math.cos(signYaw) * 30 }; })();
const inSight = (x, z) => { const { x0, z0, x1, z1 } = SIGHT, dx = x1 - x0, dz = z1 - z0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (z - z0) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - x0 - dx * t, z - z0 - dz * t) < 6.5; };
// the station: a small white building with a blue roof up the slope, its platform along the line, the board on it
{
  const pz = SIGN_Z - 4, yaw = tDir(pz);
  for (let k = 0; k < 3; k++) { const zk = pz - 4 + k * 4.05, [qx, qz] = tPt(zk, -3.9), qy = tDir(zk);
    popup(null, null, { node: prismFold([[-1.4, 0], [1.4, 0], [1.4, -4.1], [-1.4, -4.1]], { h: 0.5, roof: 'flat', paper: H.paper, seed: 5600 + k, center: true, paints: { wall: (P) => { feltBase(P, '#c9c3b6', 0.08); P.innerShade('#3c382f', { alpha: 0.26, blurPx: 7 }); }, roof: (P) => { const { box } = P; feltBase(P, '#d8d2c4', 0.08); P.layer((g) => { g.fillStyle = '#e8c84a'; g.fillRect(box.x1 - box.w * 0.12, box.y0 - 1, box.w * 0.1, box.h + 2); }, '#e8c84a', { lip: 0.6 }); P.innerShade('#3c382f', { alpha: 0.24, blurPx: 7 }); } }, print: { pxPerUnit: 40 } }), height: 0.5, x: qx, z: qz, yaw: qy, solid: 0 });
    K.clearOfTrain(`platform ${k}`, qx, qz, qy, 2.8, 4.1); }
  const [sx, sz] = tPt(pz - 3, -13);
  const paintWhite = (P) => { const { box } = P; feltBase(P, C.white, 0.06); P.layer((g) => { g.fillStyle = '#5a6670'; D.rect(g, box.x0 + box.w * 0.2, box.y0 + box.h * 0.3, box.w * 0.25, box.h * 0.35, box.w * 0.02); D.rect(g, box.x0 + box.w * 0.58, box.y0, box.w * 0.18, box.h * 0.62, box.w * 0.02); }, '#5a6670', { lip: 0.8 }); P.innerShade('#3c4048', { alpha: 0.26, blurPx: 8 }); };
  const paintBlueRoof = (P) => { feltBase(P, C.roofBlue, 0.1); P.marks('stripe', { color: P2.shade(C.roofBlue, -0.25), alpha: 0.4, size: 0.1 }); P.innerShade('#141e28', { alpha: 0.3, blurPx: 7 }); };
  popup(null, null, { node: boxFold({ w: 5.4, d: 3.4, wallH: 2.4, roofH: 1.2, overhang: 0.35, paper: H.paper, seed: 5650, paints: { front: paintWhite, gable: paintWhite, roof: paintBlueRoof }, print: { pxPerUnit: 40 } }), height: 3.6, x: sx, z: sz, yaw, solid: 2.8 });
  K.clearOfTrain('station', sx, sz, yaw, 6.1, 4.1);
  const [bx, bz] = tPt(SIGN_Z, -4.8); K.stationSign('多良', 'Duoliang', bx, bz, { yaw: signYaw, scale: 1.25 }); K.clearOfTrain('station sign', bx, bz, signYaw, 4.6 * 1.25, 0.4);
}
// 排灣族 (Paiwan) carved slate pillars flanking the board: an ancestor figure over the diamond chain of the hundred-pace snake
const totem = (k) => [P2.fromDrawing((g) => { D.rect(g, -0.55, 0, 1.1, 3.4, 0.08); D.ell(g, 0, 3.45, 0.62, 0.42); }, { w: 1.4, h: 4, name: 'totem' }),
  (P) => { const { box } = P, cx = box.x0 + box.w / 2, u = box.h / 3.9; feltBase(P, '#7c7a72', 0.1); P.marks('hatch', { color: '#5a5850', alpha: 0.3, size: 0.04 });
    P.layer((g) => { g.fillStyle = '#3a3630'; g.beginPath(); g.arc(cx, box.y0 + u * 3.25, u * 0.38, 0, 7); g.fill(); g.fillRect(cx - u * 0.16, box.y0 + u * 1.9, u * 0.32, u * 1.0); g.fillRect(cx - u * 0.45, box.y0 + u * 2.5, u * 0.9, u * 0.14); g.fillRect(cx - u * 0.45, box.y0 + u * 2.1, u * 0.12, u * 0.4); g.fillRect(cx + u * 0.33, box.y0 + u * 2.1, u * 0.12, u * 0.4); }, '#3a3630', { lip: 0.7 });
    P.layer((g) => { g.fillStyle = '#f2e6c8'; g.beginPath(); g.arc(cx - u * 0.14, box.y0 + u * 3.3, u * 0.07, 0, 7); g.arc(cx + u * 0.14, box.y0 + u * 3.3, u * 0.07, 0, 7); g.fill(); }, '#f2e6c8', { lip: 0.4 });
    P.layer((g) => { for (let i = 0; i < 4; i++) { const y = box.y0 + u * (0.3 + i * 0.4); g.fillStyle = i % 2 ? '#c8452e' : '#2a2620'; g.beginPath(); g.moveTo(cx, y); g.lineTo(cx + u * 0.4, y + u * 0.2); g.lineTo(cx, y + u * 0.4); g.lineTo(cx - u * 0.4, y + u * 0.2); g.closePath(); g.fill(); g.fillStyle = '#e8c84a'; g.beginPath(); g.arc(cx, y + u * 0.2, u * 0.06, 0, 7); g.fill(); } }, '#c8452e', { lip: 0.6 });
    P.innerShade('#22201c', { alpha: 0.3, blurPx: 6 }); }];
for (const [dz, k] of [[4.3, 1], [9.5, 0]]) { const [x, z] = tPt(SIGN_Z + dz, -5.2), [pts, paint] = totem(k); popup(pts, paint, { x, z, yaw: signYaw, scale: 1.7 }); K.clearOfTrain(`totem ${k}`, x, z, signYaw, 2.4, 0.4); }
// a Paiwan slate house (石板屋): low stone walls, a grey slate roof, carved boards by the door
{ const [x, z] = tPt(-14, -9.5), yaw = tDir(-14);
  const slateWall = (P) => { const { box } = P; feltBase(P, '#8a877e', 0.1); P.draw((g) => { g.strokeStyle = P2.rgba('#5a574e', 0.6); g.lineWidth = Math.max(1.4 * P.px, box.h * 0.02); for (let r = 0; r < 6; r++) { const y = box.y0 + box.h * (r + 0.5) / 6; g.beginPath(); g.moveTo(box.x0, y); g.lineTo(box.x1, y); g.stroke(); } }); P.layer((g) => { g.fillStyle = '#2a2620'; D.rect(g, box.x0 + box.w * 0.42, box.y0, box.w * 0.16, box.h * 0.75, box.w * 0.02); g.fillStyle = '#c8452e'; g.fillRect(box.x0 + box.w * 0.34, box.y0, box.w * 0.05, box.h * 0.8); g.fillRect(box.x0 + box.w * 0.61, box.y0, box.w * 0.05, box.h * 0.8); }, '#2a2620', { lip: 0.7 }); P.innerShade('#22201c', { alpha: 0.28, blurPx: 7 }); };
  const slateRoof = (P) => { feltBase(P, '#5e5c58', 0.1); P.marks('stripe', { color: '#3e3c38', alpha: 0.45, size: 0.07 }); P.innerShade('#141414', { alpha: 0.3, blurPx: 6 }); };
  popup(null, null, { node: boxFold({ w: 5.2, d: 3.6, wallH: 1.6, roofH: 0.9, overhang: 0.3, paper: H.paper, seed: 5700, paints: { front: slateWall, gable: slateWall, roof: slateRoof }, print: { pxPerUnit: 40 } }), height: 2.6, x, z, yaw, solid: 2.6 });
  K.clearOfTrain('slate house', x, z, yaw, 5.8, 4.2); }
// cars on the coast road, running the other way
const CARS = [];
{ const body = (col) => (P) => { feltBase(P, col, 0.1); P.innerShade('#141414', { alpha: 0.26, blurPx: 5 }); };
  const glass = (P) => { const { box } = P; feltBase(P, '#f2eee4', 0.06); P.layer((g) => { g.fillStyle = '#4a5a68'; g.fillRect(box.x0 + box.w * 0.1, box.y0 + box.h * 0.2, box.w * 0.8, box.h * 0.6); }, '#4a5a68', { lip: 0.5 }); };
  const tyre = (P) => feltBase(P, '#2a2826', 0.06);
  const mk = (col, k, bus) => { const G = new H.THREE.Group(), L = bus ? 3.4 : 1.9;
    G.add(K.standing(K.plan(1.0, L), bus ? 1.4 : 0.6, { wall: body(col), roof: body(col) }, 5800 + k * 7, { y: 0.18 }));
    if (!bus) G.add(K.standing(K.plan(0.86, 1.0), 0.4, { wall: glass, roof: body(col) }, 5810 + k * 7, { y: 0.78, z: 0.1 }));
    for (const [px, pz] of [[-0.5, -L * 0.32], [0.5, -L * 0.32], [-0.5, L * 0.32], [0.5, L * 0.32]]) G.add(K.card(K.disc(0.18), tyre, 5820 + k, { x: px, y: 0.0, z: pz, ry: Math.PI / 2 }));
    return G; };
  [['#d8452e', 0, 4, false], ['#f2ead6', 1, 11, true], ['#3f6f9a', 2, 19, false]].forEach(([col, k, off, bus]) => { const h = popup(null, null, { node: mk(col, k, bus), height: 1.6, x: tX(0) + ROAD_SIDE, z: 0, yaw: 0, level: true }); CARS.push({ h, y: h.group.position.y, off }); K.STANDING.push(h); }); }
const placeCars = (t) => { for (const c of CARS) { const z = ENGINE_Z + c.off + 3.9 * t; c.h.group.position.set(tX(z) + ROAD_SIDE, c.y, z); c.h.group.rotation.y = tDir(z); } };
// the mountainside: layered green hill cards up the slope, broadleaf and palms below them; nothing tall by the line
for (const [z, w, h, col] of [[-62, 26, 9, C.slope], [-38, 24, 8, C.slopeB], [-14, 26, 9.5, C.slope], [10, 24, 8, C.slopeB], [30, 22, 8, C.slope]]) {
  for (let k = 0; k < 3; k++) { const [x, zz] = tPt(z + k * 1.4, -24 - k * 1.2); popup(P2.roughen((() => { const ww = w * (1 - k * 0.12), hh = h * (1 - k * 0.2), p = [[ww / 2, 0]]; for (let i = 1; i < 26; i++) { const t = i / 26, px = ww / 2 - t * ww, kk = Math.min(1, Math.abs(px / (ww / 2) - 0.1)); p.push([px, hh * (1 - Math.pow(kk, 1.8))]); } p.push([-ww / 2, 0]); return p; })(), rnd), hill(P2.shade(col, -0.16 + k * 0.12)), { x, z: zz, yaw: tDir(z), solid: w * 0.4 }); }
}
const SPEED = 3.2, OFF = 0.3, DIST = 42, PITCH = 46;
const inShotB = (x, z) => {   // the side-truck camera's sightline to the train (shot B, 4-8 s): nothing tall in it
  for (let t = 3.5; t <= 8; t += 0.5) { const zt = ENGINE_Z + SPEED * t + 0.3, a = tDir(zt) - Math.PI / 2 + OFF, h = DIST * Math.cos(PITCH * Math.PI / 180);
    const x0 = tX(zt), z0 = zt, dx = Math.sin(a) * h, dz = Math.cos(a) * h, u = Math.max(0, Math.min(1, ((x - x0) * dx + (z - z0) * dz) / (h * h)));
    if (Math.hypot(x - x0 - dx * u, z - z0 - dz * u) < 5.5) return true; }
  return false; };
const placed = [];
const cellSeed = (gx, gz, salt) => (Math.imul(Math.round(gx * 10), 73856093) ^ Math.imul(Math.round(gz * 10), 19349663) ^ Math.imul(salt, 83492791)) >>> 0;
for (let gz = -78; gz <= 34; gz += 3.4) for (let gx = -56; gx <= 40; gx += 3.4) {          // the land side only
  rnd = P2.rng(cellSeed(gx, gz, 17));
  const x = gx + (rnd() - 0.5) * 2.8, z = gz + (rnd() - 0.5) * 2.8, d = K.tDist(x, z);
  if (x > tX(z) - 2 || d > 22 || inSight(x, z) || inShotB(x, z) || (d > 7.5 && rnd() < 0.7) || Math.hypot(x - tPt(-14, -9.5)[0], z - tPt(-14, -9.5)[1]) < 5 || placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 3.2)) continue;
  if (d > 5.6) { placed.push([x, z]); stamp(rnd() < 0.45 ? 'palm' : 'broadleaf', x, z, { cross: true, sway: 0.6, scale: 0.85 + rnd() * 0.35 }); }
  else if (d > 2.7) { placed.push([x, z]); stamp('pandanus', x, z, { yaw: (rnd() - 0.5) * 0.6, scale: 0.8 + rnd() * 0.3, sway: 0.4 }); }
}
for (let k = 0; k < 34; k++) {                                         // rocks along the shore, pandanus on the shelf above it
  rnd = P2.rng(700 + k); const z = -78 + k * 3.4 + (rnd() - 0.5) * 2, x = SHORE(z) + (rnd() - 0.3) * 1.6;
  if (K.tDist(x, z) < 3.2 || x - tX(z) < ROAD_SIDE + 1.4) continue;
  stamp(rnd() < 0.7 ? 'rock' : 'pandanus', x, z, { yaw: (rnd() - 0.5) * 0.8, scale: 0.7 + rnd() * 0.5 });
}
// fishing boats out on the blue, bobbing
const BOATS = [];
for (const [z, off, s] of [[-30, 16, 1.0], [-8, 26, 0.85], [14, 19, 1.1], [-50, 30, 0.8]]) { const x = SHORE(z) + off, [pts, paint] = boat(); const h = popup(pts, paint, { x, z, yaw: -0.3 + (rnd() - 0.5) * 0.4, scale: s }); BOATS.push({ h, y: h.group.position.y, ph: rnd() * 6.28 }); }

// ---- life: gulls over the water, butterflies at the pandanus ---------------------------------------------------------
const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 41, wind: [0.9, 0.2], box: { w: 34, d: 30, h: 9 } });
life.flock({ size: 4, every: 5, height: 9, colors: ['#f6f4ee', '#e8e6e0'] });
life.flyers({ count: 5, colors: ['#e7c35a', '#e09a3a'], size: 0.14, roam: 2.2, height: [0.6, 1.4], flap: 12 });

// ---- the film: 11 s, three shots, the train already running ----------------------------------------------------------
const trainS = K.motion({ speed: 3.2, accel: 50, start: 0 });
const STEAM = K.makeSteam(ENG, ENGINE_Z, trainS, { wind: [0.3, -0.05] });
const ease = (a, b, t) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
const CUTS = [3.5, 99];
// from the mountain side looking out over the line to the sea: the blue fills the top of the tall frame
const shot = (t) => {
  if (t < CUTS[0]) { const u = ease(0, CUTS[0], t), z = ENGINE_Z + trainS(t) - 4; const zf = z - 4; return { tgt: [tX(zf), 2.0, zf], azim: tDir(zf) - 0.32 + 0.1 * u, pitchDeg: 46 - 4 * u, dist: 78 - 12 * u, deep: true }; }
  if (t < CUTS[1]) { const u = ease(CUTS[0], LEN, t), z = ENGINE_Z + trainS(t) + 0.3; const zf = z - 3; return { tgt: [tX(zf), 2.2, zf], azim: tDir(zf) - 0.3 + 0.08 * u, pitchDeg: 42, dist: 44, deep: false }; }
  const u = ease(CUTS[1], LEN, t), [sx, sz] = tPt(SIGN_Z, -1.8); return { tgt: [sx, 2.6, sz], azim: signYaw, pitchDeg: 42 - 2 * u, dist: 34 + 4 * u, deep: false };
};
const cam = (t) => { const c = shot(t); return { ...c, yaw: c.azim, pos: polarCameraPos({ target: c.tgt, azim: c.azim, pitchDeg: c.pitchDeg, dist: c.dist, time: t }) }; };
const check = checkContinuity(cam, { duration: LEN, fps: 30, cuts: CUTS });
if (!check.ok) console.warn('papercraft: the camera path jumps', check.issues);
let L0 = null, deepNow = null;
H.setCameraController((t, dt, ctx) => {
  K.placeTrain(trainS(t)); placeCars(t);
  for (const b of BOATS) { b.h.group.position.y = b.y + Math.sin(t * 1.6 + b.ph) * 0.08; b.h.group.rotation.z = Math.sin(t * 1.3 + b.ph) * 0.05; }
  const c = cam(t);
  ctx.target.set(...c.tgt); ctx.camera.position.set(...c.pos); ctx.camera.lookAt(ctx.target);
  ctx.setFocus(...c.tgt); ctx.fitShadow(ctx.lights, ctx.target);
  if (!L0) L0 = { focusBand: ctx.post.o.focusBand, ramp: ctx.post.o.ramp, maxBlur: ctx.post.o.maxBlur };
  if (deepNow !== c.deep) { Object.assign(ctx.post.o, c.deep ? { focusBand: 0.48, ramp: 0.42, maxBlur: 10 } : L0); ctx.post.apply?.(); deepNow = c.deep; }
  STEAM.update(t, ctx.camera);
});
life.reset(H.target);
H.onStep((t, dt) => life.update(dt, H.target));
H.onRestart(() => { life.reset(H.target); K.placeTrain(0); });
K.popWave({ z0: ENGINE_Z - 14, z1: SIGN_Z + 24 });

H.start();
