// Stop 4, the finale of the round-island film: 阿里山 Alishan at sunrise. The line runs along a ridge through red
// cypress forest; past the sacred tree it reaches the station, and beyond the drop a sea of clouds with the sun
// coming up over far blue peaks. Opens standing, the train already running.
//
// PAPER SPEC
// BRIEF    a high ridge in the first sun: tall cypresses, the great sacred tree, a wooden station with a red-brown
//          roof, and off the edge a white sea of clouds in layered cards with blue mountain silhouettes and a golden
//          sun disc. Warm, still, the end of the journey.
// SUBJECT  the train against the sea of clouds; the 阿里山 board with the sunrise beyond it.
// PALETTE  floor #6d7a52, cypress #4e6a4a, trunk #8a5a3c, cloud #fbf4e6 / #f3e2c8, far peaks #6f7fa8 #8a96b8,
//          sun #ffd27a, station wood #9a6a42, roof #7a3a2a.
// LIGHT    golden: low warm key from the sun side, lilac fill, warm haze.
// FORMAT   1080x1920, 11 s; segment 4 of 4.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { boxFold, prismFold } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness, MOODS } from '../harness.js';
import { createRailKit } from '../rail-kit.js';
import { polarCameraPos, checkContinuity } from 'papercraft/lib/paper-motion.js';

const C = { floor: '#6d7a52', moss: '#7d8a5a', cypress: '#4e6a4a', trunk: '#8a5a3c', cloud: '#ffffff', cloudB: '#fcf1e2', peak: '#7d8cc0', peakB: '#a2acd0', sun: '#ffd27a', wood: '#9a6a42', roof: '#7a3a2a', ballast: '#bdb39e' };
const tX = (z) => -3 + z * 0.15 + Math.sin(z * 0.07 + 0.8) * 2.6;
const tDir = (z) => Math.atan2(tX(z + 0.5) - tX(z - 0.5), 1);
const EDGE = (z) => tX(z) + (z > 30 ? 7.5 - Math.min(3.5, (z - 30) * 0.2) : 7.5) + Math.sin(z * 0.17) * 1.0;          // the ridge edge on the +x side; clouds beyond
const LEDGE = (z) => tX(z) - (z < 34 ? 30 : Math.max(4.5, 30 - (z - 34) * 1.4)) - Math.sin(z * 0.21) * 0.8;   // north of the station the -x side falls away too
const ENGINE_Z = -8, LEN = 7.5, SIGN_Z = 6;

const SUNRISE = { ...MOODS.golden, dir: [0.6, 0.55, -0.5], post: { ...MOODS.golden.post, haze: '#f6dcc0', hazeStart: 20, hazeEnd: 90, hazeAmount: 0.45, vignette: 0.1, vignetteColor: '#3a2418' } };
const H = createHarness({
  ground: C.floor, stock: '#f6efe2',
  bounds: { x0: -60, x1: 90, z0: -80, z1: 100 },
  view: { yaw: 197, pitch: 46, dist: 60, target: [tX(-10), 2, -10] },
  moods: { ...MOODS, sunrise: SUNRISE }, mood: 'sunrise',
  lens: { ao: 1.5, aoRadius: 1.8, aoTint: '#3a2a20', contrast: 1.1, shadowLift: 0.02 },
  roam: true, autoOpen: false, crossTurn: 40,
});
const K = createRailKit(H, { x: tX, dir: tDir, colors: { conifer: C.cypress } });
const { D, feltBase, tPt, popup } = K;
const TS = K.motion({ speed: 3.0, accel: 1.3, start: 0.3 });   // the journey starts here: the train pulls out of the station
let rnd = P2.rng(6611);

// ---- the printed ground: the forest floor on the ridge, the line, and beyond the edge the cloud sea --------------
H.printGround(({ g, ppu, X, Z, rnd: gr, washes, torn, band, ribbon, drifts }) => {
  washes([C.floor, C.moss, '#66744c', C.floor, '#7a8456']);
  torn(band(tX, () => 2.3), C.ballast, 'rgba(248,240,226,0.5)');
  const beyond = (off, col, fringe) => { const pts = []; for (let z = -80; z <= 100; z += 1) pts.push([EDGE(z) + off, z]); pts.push([90, 100], [90, -80]); torn(pts, col, fringe); };
  // north of the station the ridge narrows to a spine along the line: the cloud sea opens on the left too
  const left = (off, col, fringe) => { const pts = [[-60, 34]]; for (let z = 34; z <= 100; z += 1) pts.push([LEDGE(z) - off, z]); pts.push([-60, 100]); torn(pts, col, fringe); };
  beyond(0, '#8a7a62', 'rgba(0,0,0,0)');                                // the cliff lip
  beyond(1.2, C.cloudB, 'rgba(255,250,240,0.7)');                       // the cloud sea, warm in the sun
  beyond(9, C.cloud, 'rgba(255,252,246,0.6)');
  left(0, '#8a7a62', 'rgba(0,0,0,0)'); left(1.2, C.cloudB, 'rgba(255,250,240,0.7)'); left(8, C.cloud, 'rgba(255,252,246,0.6)');
  for (let k = 0; k < 260; k++) { const z = 40 + gr() * 60, x = -60 + gr() * 150; if (x > LEDGE(z) - 1 && x < EDGE(z) + 1) continue; g.fillStyle = P2.rgba(gr() < 0.5 ? '#ffffff' : '#f6dcb8', 0.55); g.beginPath(); g.arc(X(x), Z(z), (0.6 + gr() * 1.6) * ppu, 0, 7); g.fill(); }
  for (let k = 0; k < 360; k++) { const z = -80 + gr() * 116, x = EDGE(z) + 2 + gr() * 60, r = (0.6 + gr() * 1.6) * ppu;   // soft cloud billows
    g.fillStyle = P2.rgba(gr() < 0.5 ? '#ffffff' : '#f6dcb8', 0.55); g.beginPath(); g.arc(X(x), Z(z), r, 0, 7); g.fill(); }
  for (let z = -80; z < 100; z += 0.95) { const a = tDir(z); g.save(); g.translate(X(tX(z)), Z(z)); g.rotate(-a); g.fillStyle = P2.rgba('#5e4a36', 0.85); g.fillRect(-1.15 * ppu, -0.19 * ppu, 2.3 * ppu, 0.38 * ppu); g.restore(); }
  for (const s of [-1, 1]) { ribbon((z) => tX(z) + s * 0.62, 0.16, P2.rgba('#4f4c48', 0.9), undefined, undefined, 0.02); ribbon((z) => tX(z) + s * 0.62 - 0.03, 0.06, P2.rgba('#e6d6c0', 0.85), undefined, undefined, 0.02); }
  drifts((x, y) => { if (gr() < 0.6) { g.fillStyle = P2.rgba(gr() < 0.5 ? '#8a9a5e' : '#5d6a44', 0.7); g.beginPath(); g.ellipse(x, y, 2.4, 1.4, gr() * 3, 0, 7); g.fill(); } else { g.strokeStyle = P2.rgba('#8a6a48', 0.6); g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 4, y + (gr() - 0.5) * 3); g.stroke(); } }, { n: 4500, inside: 0.4 });
});

// ---- the finale's pieces -------------------------------------------------------------------------------------------
const peaks = (col, seed) => (P) => { const { box } = P; feltBase(P, col, 0.1); P.layer((g) => { g.fillStyle = P2.shade(col, 0.18); const r = P2.rng(seed); for (let q = 0; q < 6; q++) { const x = box.x0 + box.w * (0.1 + q * 0.15 + r() * 0.05); g.beginPath(); g.moveTo(x, box.y1 - box.h * 0.05); g.lineTo(x + box.w * 0.05, box.y0 + box.h * 0.4); g.lineTo(x - box.w * 0.02, box.y0 + box.h * 0.45); g.closePath(); g.fill(); } }, P2.shade(col, 0.18), { lip: 0.8, rim: 0.7 }); P.innerShade(P2.shade(col, -0.5), { alpha: 0.25, blurPx: 10 }); };
const ridgePts = (w, h, n, seed) => { const r = P2.rng(seed), p = [[w / 2, 0]]; for (let i = 1; i < n; i++) { const t = i / n, x = w / 2 - t * w; p.push([x, h * (0.35 + 0.65 * Math.abs(Math.sin(t * Math.PI * (2 + r()) + seed))) * (0.6 + 0.4 * r())]); } p.push([-w / 2, 0]); return p; };
const cloudBank = (col) => (P) => { const { box } = P; feltBase(P, col, 0.06); P.layer((g) => { g.fillStyle = '#ffffff'; for (let q = 0; q < 14; q++) { g.beginPath(); g.arc(box.x0 + box.w * (q / 14 + 0.03), box.y1 - box.h * 0.25, box.h * 0.22, 0, 7); g.fill(); } }, '#ffffff', { lip: 0.6, rim: 0.9 }); P.innerShade('#d8b8a0', { alpha: 0.18, blurPx: 12 }); };
const cloudPts = (w, h, seed) => { const r = P2.rng(seed), p = [[w / 2, 0]]; const n = 9; for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI, rr = 0.55 + r() * 0.45; p.push([Math.cos(a) * w / 2 * 0.95, Math.sin(a) * h * rr + h * 0.15]); } p.push([-w / 2, 0]); return p; };
// the sacred tree: a vast gnarled trunk, split and hollow-crowned, with sprays of green
const sacredTree = () => [P2.fromDrawing((g) => { D.poly(g, [[-1.6, 0], [1.6, 0], [1.1, 1.5], [1.2, 5.5], [0.4, 6.2], [0.2, 5.0], [-0.3, 6.6], [-1.0, 5.6], [-1.2, 1.5]]); D.ell(g, 1.6, 6.5, 1.1, 1.1); D.ell(g, -1.4, 6.8, 1.2, 1.2); D.ell(g, 0, 7.4, 1.0, 1.0); }, { w: 6, h: 9, name: 'sacred' }).map(([x, y]) => [x * 1.35, y * 1.35]),
  (P) => { const { box } = P; feltBase(P, C.trunk, 0.12); P.layer((g) => { g.fillStyle = '#6f8f52'; for (const [cx, cy, r] of [[1.6, 6.5, 1.1], [-1.4, 6.8, 1.2], [0, 7.4, 1.0]]) { g.beginPath(); g.arc(cx * 1.35, box.y0 + cy * 1.35, r * 1.35, 0, 7); g.fill(); } }, '#6f8f52', { lip: 1, rim: 0.6 }); P.marks('hatch', { color: P2.shade(C.trunk, -0.35), alpha: 0.4, size: 0.05, region: { ...box, y1: box.y0 + box.h * 0.62 } }); P.layer((g) => { g.fillStyle = '#3e2a1e'; g.beginPath(); g.ellipse(0, box.y0 + box.h * 0.3, box.w * 0.08, box.h * 0.1, 0, 0, 7); g.fill(); }, '#3e2a1e', { lip: 0.7 }); P.innerShade('#2a1a10', { alpha: 0.32, blurPx: 9 }); }];

// ---- build -----------------------------------------------------------------------------------------------------------
const ENG = K.train(ENGINE_Z, { coaches: 4 });
const POOL = {};
const pool = (name, n, make, o = {}) => { POOL[name] = Array.from({ length: n }, (_, i) => { const [pts, paint] = make(i); return { pts, mat: H.printed(pts, paint, { res: 0.85, ...o }) }; }); };
const stamp = (name, x, z, o = {}) => { const v = POOL[name][Math.floor(rnd() * POOL[name].length)]; return popup(v.pts, null, { materials: v.mat, x, z, ...o }); };
pool('conifer', 3, K.conifer);   // single cards turned to the cameras: a slotted cross's seam glinted white in the low sun
const signYaw = tDir(SIGN_Z) + Math.PI + 0.3;   // the board faces the camera behind the northbound train
// the sightline from the board camera passes over the line toward the cloud sea; nothing tall in it
const SIGHT = (() => { const [sx, sz] = tPt(SIGN_Z, -1.8); return { x0: sx, z0: sz, x1: sx + Math.sin(signYaw) * 30, z1: sz + Math.cos(signYaw) * 30 }; })();
const inSight = (x, z) => { const { x0, z0, x1, z1 } = SIGHT, dx = x1 - x0, dz = z1 - z0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (z - z0) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - x0 - dx * t, z - z0 - dz * t) < 6.5; };

// the far horizon beyond the cloud sea: blue peaks in two layers, the sun disc between them, cloud banks in front
const SUN = (() => { const [x, z] = [tX(92) + 24, 92]; const pts = []; for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2; pts.push([Math.cos(a) * 5, 5 + Math.sin(a) * 5]); }
  const h = popup(pts, (P) => { feltBase(P, C.sun, 0.04); P.layer((g) => { const { box } = P; g.fillStyle = '#fff2c8'; g.beginPath(); g.arc(box.x0 + box.w / 2, box.y0 + box.h / 2, box.w * 0.34, 0, 7); g.fill(); }, '#fff2c8', { lip: 0.4 }); P.glow((g) => { const { box } = P; g.beginPath(); g.arc(box.x0 + box.w / 2, box.y0 + box.h / 2, box.w * 0.48, 0, 7); g.fill(); }); }, { x, z, yaw: Math.PI + 0.3, scale: 1.7 });
  K.STANDING.push(h); return { h, y0: h.group.position.y }; })();
for (const [off, z, w, hgt, col, seed] of [[60, -46, 46, 11, C.peak, 3], [58, -6, 50, 10, C.peak, 5], [62, 22, 40, 9, C.peak, 7], [44, -40, 38, 7, C.peakB, 9], [42, -2, 44, 6.5, C.peakB, 11], [46, 26, 34, 6, C.peakB, 13]]) {
  popup(ridgePts(w, hgt, 22, seed), peaks(col, seed), { x: EDGE(z) + off, z, yaw: Math.PI + 0.3, solid: 0 }); }
for (const [dx, z, w, hgt, col, seed] of [[-30, 96, 50, 13, C.peak, 21], [26, 97, 56, 15, C.peak, 23], [-4, 88, 44, 8, C.peakB, 25], [40, 86, 40, 9, C.peakB, 27]]) {
  K.STANDING.push(popup(ridgePts(w, hgt, 22, seed), peaks(col, seed), { x: tX(z) + dx, z, yaw: Math.PI + 0.3, solid: 0, res: 0.6 })); }
const CLOUDS = [];
for (let k = 0; k < 8; k++) { rnd = P2.rng(1900 + k); const z = 52 + k * 4.5, side = k % 2 ? 1 : -1, x = tX(z) + side * (9 + rnd() * 14), w = 10 + rnd() * 8, hh = 2 + rnd() * 1.6;
  const h = popup(cloudPts(w, hh, 1900 + k), cloudBank(k % 2 ? C.cloud : C.cloudB), { x, z, yaw: Math.PI + 0.3 + (rnd() - 0.5) * 0.3, solid: 0 }); K.STANDING.push(h); CLOUDS.push({ h, x0: h.group.position.x, ph: rnd() * 6.28 }); }
for (let k = 0; k < 14; k++) { rnd = P2.rng(900 + k); const z = -74 + k * 7.6 + (rnd() - 0.5) * 4, off = 6 + (k % 3) * 9 + rnd() * 4, w = 9 + rnd() * 7, hh = 1.8 + rnd() * 1.4;
  const h = popup(cloudPts(w, hh, 900 + k), cloudBank(k % 2 ? C.cloud : C.cloudB), { x: EDGE(z) + off, z, yaw: Math.PI + 0.3 + (rnd() - 0.5) * 0.4, solid: 0 });
  CLOUDS.push({ h, x0: h.group.position.x, ph: rnd() * 6.28 }); }

// the station: a wooden building with a red-brown roof on the land side, its platform along the line
{
  const pz = SIGN_Z - 4, yaw = tDir(pz);
  for (let k = 0; k < 3; k++) { const zk = pz - 4 + k * 4.05, [qx, qz] = tPt(zk, -3.9), qy = tDir(zk);
    popup(null, null, { node: prismFold([[-1.4, 0], [1.4, 0], [1.4, -4.1], [-1.4, -4.1]], { h: 0.5, roof: 'flat', paper: H.paper, seed: 6600 + k, center: true, paints: { wall: (P) => { feltBase(P, '#b8ab94', 0.08); P.innerShade('#3c382f', { alpha: 0.26, blurPx: 7 }); }, roof: (P) => { const { box } = P; feltBase(P, '#cfc2a8', 0.08); P.layer((g) => { g.fillStyle = '#e8c84a'; g.fillRect(box.x1 - box.w * 0.12, box.y0 - 1, box.w * 0.1, box.h + 2); }, '#e8c84a', { lip: 0.6 }); P.innerShade('#3c382f', { alpha: 0.24, blurPx: 7 }); } }, print: { pxPerUnit: 40 } }), height: 0.5, x: qx, z: qz, yaw: qy, solid: 0 });
    K.clearOfTrain(`platform ${k}`, qx, qz, qy, 2.8, 4.1); }
  // the station house stands across the line on the ridge lip, so in the side and board shots it is the backdrop behind the train
  const SZ = 0, [sx, sz] = tPt(SZ, 4.9), syaw = tDir(SZ) - Math.PI / 2;
  const paintWood = (P) => { const { box } = P; feltBase(P, C.wood, 0.08); P.marks('stripe', { color: P2.shade(C.wood, -0.25), alpha: 0.35, size: 0.06 }); P.layer((g) => { g.fillStyle = '#ffd890'; D.rect(g, box.x0 + box.w * 0.15, box.y0 + box.h * 0.32, box.w * 0.2, box.h * 0.3, box.w * 0.02); D.rect(g, box.x0 + box.w * 0.65, box.y0 + box.h * 0.32, box.w * 0.2, box.h * 0.3, box.w * 0.02); g.fillStyle = '#4a3020'; D.rect(g, box.x0 + box.w * 0.42, box.y0, box.w * 0.16, box.h * 0.6, box.w * 0.02); }, '#ffd890', { lip: 0.8 }); P.innerShade('#2a1a10', { alpha: 0.28, blurPx: 8 }); };
  const paintRoof = (P) => { feltBase(P, C.roof, 0.1); P.marks('stripe', { color: P2.shade(C.roof, -0.25), alpha: 0.4, size: 0.1 }); P.innerShade('#1e0e08', { alpha: 0.3, blurPx: 7 }); };
  popup(null, null, { node: boxFold({ w: 6.4, d: 2.8, wallH: 2.6, roofH: 1.5, overhang: 0.35, paper: H.paper, seed: 6650, paints: { front: paintWood, gable: paintWood, roof: paintRoof }, print: { pxPerUnit: 40 } }), height: 4.1, x: sx, z: sz, yaw: syaw, solid: 2.6 });
  K.clearOfTrain('station', sx, sz, syaw, 7.1, 3.5);
  const [bx, bz] = tPt(SIGN_Z, -4.8); K.stationSign('阿里山', 'Alishan', bx, bz, { yaw: signYaw, scale: 1.25 }); K.clearOfTrain('station sign', bx, bz, signYaw, 4.6 * 1.25, 0.4);
}
// the giant red cypresses (神木): bark-ribbed trunks far taller than the train, crowns of dark clumps high above,
// standing on the ridge lip between the line and the cloud sea; the greatest one with its name board at its foot
const bark = (P) => { const { box } = P; feltBase(P, C.trunk, 0.12); P.marks('stripe', { color: P2.shade(C.trunk, -0.35), alpha: 0.5, size: 0.07, angle: Math.PI / 2 });
  P.layer((g) => { g.fillStyle = P2.rgba('#6f8a4e', 0.8); for (let k = 0; k < 10; k++) { g.beginPath(); g.ellipse(box.x0 + box.w * (k / 10 + 0.05), box.y0 + box.h * 0.04, box.w * 0.05, box.h * 0.03, 0, 0, 7); g.fill(); } }, '#6f8a4e', { lip: 0.6 });
  P.innerShade('#2a1a10', { alpha: 0.34, blurPx: 8 }); };
const crown = (col) => (P) => { const { box } = P; feltBase(P, col, 0.12); P.layer((g) => { g.fillStyle = P2.shade(col, 0.16); for (let q = 0; q < 9; q++) { g.beginPath(); g.arc(box.x0 + box.w * (0.1 + q * 0.1), box.y0 + box.h * (0.45 + 0.3 * Math.sin(q * 1.9)), box.h * 0.16, 0, 7); g.fill(); } }, P2.shade(col, 0.16), { lip: 0.9, rim: 0.6 }); P.marks('tick', { color: P2.shade(col, -0.3), alpha: 0.4, size: 0.04 }); P.innerShade(P2.shade(col, -0.6), { alpha: 0.32, blurPx: 9 }); };
const GIANTS = [];
function giant(z, side, ht, r, seed) {
  const [x, zz] = tPt(z, side), yaw = tDir(z);
  popup(null, null, { node: prismFold(P2.shape.ngon(12, r), { h: ht, roof: 'flat', paper: H.paper, seed, center: true, paints: { wall: bark, roof: bark }, print: { pxPerUnit: 30 } }), height: ht, x, z: zz, yaw: seed, solid: r });
  const rr = P2.rng(seed);
  for (let k = 0; k < 7; k++) {                                       // the crown: clumps on stubby limbs around the top of the trunk, one capping it
    const top = k === 6, w = r * (top ? 6 : 4.2 + rr() * 2.2), hh = w * (top ? 0.6 : 0.5), a = k * 1.9 + rr(), y = top ? ht - hh * 0.35 : ht * (0.58 + k * 0.065), o = top ? 0 : r * 1.1;
    const h = popup(P2.shape.mound(rr, { w, h: hh, lobes: 7, depth: 0.45 }), crown(k % 2 ? '#4e6a4a' : '#5c7a50'), { x: x + Math.cos(a) * o, z: zz + Math.sin(a) * o, yaw: a, cross: true, solid: 0 });
    h.group.position.y += y; }
  K.clearOfTrain(`giant ${seed}`, x, zz, yaw, r * 2, r * 2); GIANTS.push([x, zz, r]);
  return [x, zz];
}
// the grove stands ahead of the train on the land side (screen right in the behind views), clear of the sunrise on the left
const GZ = 24, [gx, gz] = giant(GZ, -5.4, 24, 1.7, 7001);             // 阿里山神木
giant(16, -5.8, 19, 1.3, 7002);
giant(31, -6.0, 21, 1.5, 7003);
giant(38, -5.2, 17, 1.2, 7004);
giant(45, -5.8, 20, 1.4, 7005);
K.stationSign('神木', 'Sacred Tree', gx + 1.0, gz - 3.4, { yaw: tDir(GZ) + Math.PI + 0.3, scale: 0.8, seed: 9400 });
// the cypress forest on the land side, thinning near the line; a few on the ridge lip
const SPEED = 2.8, OFF = 0.3, DIST = 40, PITCH = 38;
const inShotB = (x, z) => {   // the side-truck camera's sightline to the train (shot B, 4-8 s): nothing tall in it
  for (let t = 3.5; t <= 7; t += 0.5) { const zt = ENGINE_Z + TS(t) + 0.3, a = tDir(zt) - Math.PI / 2 + OFF, h = DIST * Math.cos(PITCH * Math.PI / 180);
    const x0 = tX(zt), z0 = zt, dx = Math.sin(a) * h, dz = Math.cos(a) * h, u = Math.max(0, Math.min(1, ((x - x0) * dx + (z - z0) * dz) / (h * h)));
    if (Math.hypot(x - x0 - dx * u, z - z0 - dz * u) < 5.5) return true; }
  return false; };
const placed = [];
const cellSeed = (gx, gz, salt) => (Math.imul(Math.round(gx * 10), 73856093) ^ Math.imul(Math.round(gz * 10), 19349663) ^ Math.imul(salt, 83492791)) >>> 0;
for (let gz = -78; gz <= 34; gz += 3.6) for (let gx = -56; gx <= 40; gx += 3.6) {
  rnd = P2.rng(cellSeed(gx, gz, 23));
  const x = gx + (rnd() - 0.5) * 3, z = gz + (rnd() - 0.5) * 3, d = K.tDist(x, z);
  if (x > tX(z) - 2 || d < 6.2 || d > 26 || inSight(x, z) || inShotB(x, z) || GIANTS.some(([px, pz, r]) => Math.hypot(x - px, z - pz) < r + 3.5)) continue;
  if (placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 3.4)) continue;
  placed.push([x, z]); stamp('conifer', x, z, { yaw: tDir(z) + Math.PI + 0.4 + (rnd() - 0.5) * 0.3, sway: 0.4, scale: 0.9 + rnd() * 0.4 });
}

// ---- life: a few birds against the sun, motes in the low light ------------------------------------------------------
const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 61, wind: [0.4, 0.1], box: { w: 34, d: 30, h: 9 } });
life.flock({ size: 5, every: 6, height: 10, colors: ['#3a3040', '#4a3a44'] });

// ---- the film: 11 s, three shots, ending on the board and the sunrise ---------------------------------------------------
const trainS = TS;
const STEAM = K.makeSteam(ENG, ENGINE_Z, trainS, { wind: [1.1, -0.2] });   // toward the cloud sea, off the boards and the grove
const ease = (a, b, t) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
const CUTS = [3.5, 99];
const shot = (t) => {
  if (t < CUTS[0]) { const u = ease(0, CUTS[0], t), z = ENGINE_Z + trainS(t) - 4; const zf = z + 10; return { tgt: [tX(zf) - 1.5, 5.0, zf + 9], azim: tDir(zf) + Math.PI + 0.3 - 0.08 * u, pitchDeg: 20 - 2 * u, dist: 58 - 6 * u, deep: true }; }
  if (t < CUTS[1]) { const u = ease(CUTS[0], LEN, t), z = ENGINE_Z + trainS(t) + 0.3; const zf = z + 3; return { tgt: [tX(zf) - 1.2, 3.8, zf + 3], azim: tDir(zf) + Math.PI - 0.12 - 0.06 * u, pitchDeg: 22, dist: 42, deep: true }; }
  const u = ease(CUTS[1], LEN, t), [sx, sz] = tPt(SIGN_Z, -1.8); return { tgt: [sx + 2.5, 3.4, sz - 2.5], azim: signYaw, pitchDeg: 24 - 4 * u, dist: 36 + 6 * u, deep: true };
};
const cam = (t) => { const c = shot(t); return { ...c, yaw: c.azim, pos: polarCameraPos({ target: c.tgt, azim: c.azim, pitchDeg: c.pitchDeg, dist: c.dist, time: t }) }; };
const check = checkContinuity(cam, { duration: LEN, fps: 30, cuts: CUTS });
if (!check.ok) console.warn('papercraft: the camera path jumps', check.issues);
let L0 = null, deepNow = null;
H.setCameraController((t, dt, ctx) => {
  K.placeTrain(trainS(t));
  SUN.h.group.position.y = SUN.y0 + t * 0.12;                                         // the sun rises through the film
  for (const c of CLOUDS) c.h.group.position.x = c.x0 + Math.sin(t * 0.25 + c.ph) * 0.4;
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
