// Stop 4 of the Kinmen film: 翟山坑道 Zhaishan Tunnel. The bus runs south toward the shore: it comes DOWN the frame,
// toward the camera. Beside the road rises a granite hill; its face is cut away to show the tunnel inside: a tall
// pointed vault blasted from the rock, still water down the middle, grey landing craft moored along it, and the name
// cut into the stone in red above the mouth.
//
// PAPER SPEC
// BRIEF    a granite hill on the right, its cutaway face showing the A-shaped waterway; the sea beyond on the left.
// PALETTE  granite #cfc8ba #a8a092, vault dark #2e3230, water #3f7f8a, boat grey #6f7a72, inscription red #b8322a.
// LIGHT    clear day; the vault deep and cool.
// FORMAT   1080x1920, 6.5 s.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from '../harness.js';
import { createBusKit, KC } from '../bus-kit.js';
import { runFilm, ease } from './film.js';

const C = { land: '#8e9a62', landB: '#a4aa6e', sea: '#5f9fb0', deep: '#3f7f9a', sand: '#e3d6b4', vault: '#2e3230', water: '#3f7f8a', boat: '#6f7a72' };
const tX = (z) => -1 + Math.sin(z * 0.04 + 0.3) * 2.2;
const tDir = (z) => Math.atan2(tX(z + 0.5) - tX(z - 0.5), 1);
const SHORE = (z) => tX(z) - 9 - Math.sin(z * 0.15) * 0.8;              // the sea on the -x side (screen left from ahead)
const ENGINE_Z = -22, LEN = 6.5, SIGN_Z = 7;
const HILL = [11, -1];

const H = createHarness({
  ground: C.land, stock: '#f6f2e8',
  bounds: { x0: -70, x1: 80, z0: -90, z1: 70 },
  view: { yaw: -20, pitch: 46, dist: 60, target: [0, 2, 0] },
  lens: { ao: 1.6, aoRadius: 1.8, aoTint: '#2a3a44', exposure: 0.86, contrast: 1.12, shadowLift: 0.02 },
  roam: true, autoOpen: false, crossTurn: 40,
});
const K = createBusKit(H, { x: tX, dir: tDir });
const { D, feltBase, tPt, popup } = K;
let rnd = P2.rng(4101);

H.printGround((ctx) => {
  const { g, ppu, X, Z, rnd: gr, washes, torn, drifts } = ctx;
  washes([C.land, C.landB, '#98a466', C.land, '#a8ac72']);
  const sea = (off, col, fringe) => { const pts = []; for (let z = -90; z <= 70; z += 1) pts.push([SHORE(z) - off, z]); pts.push([-70, 70], [-70, -90]); torn(pts, col, fringe); };
  sea(-1.5, C.sand, 'rgba(250,246,236,0.6)'); sea(0, '#8fc4c4', 'rgba(244,241,232,0.7)'); sea(5, C.sea, 'rgba(0,0,0,0)'); sea(18, C.deep, 'rgba(0,0,0,0)');
  for (let k = 0; k < 300; k++) { const z = -90 + gr() * 160, o = 1 + Math.pow(gr(), 1.5) * 50, x = SHORE(z) - o, l = (0.8 + gr() * 1.6) * ppu; g.strokeStyle = P2.rgba('#f4f1e8', o < 4 ? 0.7 : 0.4); g.lineWidth = 0.1 * ppu; g.beginPath(); g.moveTo(X(x), Z(z) - l / 2); g.quadraticCurveTo(X(x) + 0.15 * ppu, Z(z), X(x), Z(z) + l / 2); g.stroke(); }
  // a granite apron and the forecourt before the tunnel mouth
  const [hx, hz] = HILL; torn([[hx - 9, hz - 6], [hx - 3, hz - 7], [hx - 3, hz + 7], [hx - 9, hz + 6]], P2.rgba(KC.granite, 0.9), 'rgba(250,246,236,0.5)');
  K.printRoad(ctx, { z0: -90, z1: 70 });
  drifts((x, y) => { if (gr() < 0.7) { g.strokeStyle = P2.rgba(gr() < 0.5 ? '#6f7e4a' : '#a8ac72', 0.7); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (gr() - 0.5) * 3, y - 3 - gr() * 4); g.stroke(); } }, { n: 4000, inside: 0.4 });
});

const BUS = K.placeBus(ENGINE_Z);
K.convoy([['truck', 12, 7800], ['jeep', 21, 7810]], { side: -1 });   // army traffic in the oncoming lane
const POOL = {};
const pool = (name, n, make, o = {}) => { POOL[name] = Array.from({ length: n }, (_, i) => { const [pts, paint] = make(i); return { pts, mat: H.printed(pts, paint, { res: 0.85, ...o }) }; }); };
const stamp = (name, x, z, o = {}) => { const v = POOL[name][Math.floor(rnd() * POOL[name].length)]; return popup(v.pts, null, { materials: v.mat, x, z, ...o }); };
pool('cas', 3, K.casuarina, { cross: true }); pool('rock', 3, K.boulder);

// ---- the hill and its cutaway: the vault inside, the water, the moored boats, the red name over the mouth ---------------
const FACE = -0.75;                                                      // the cut face turns toward the road and the camera
{ const [hx, hz] = HILL, W = 20, Hh = 13;
  const hillPts = P2.roughen((() => { const p = [[W / 2, 0]]; for (let i = 1; i < 34; i++) { const t = i / 34, px = W / 2 - t * W; p.push([px, Hh * Math.pow(Math.sin(Math.PI * t), 0.6) * (0.85 + 0.18 * Math.sin(t * 11 + 1))]); } p.push([-W / 2, 0]); return p; })(), rnd);
  const paintHill = (P) => {
    const { box } = P, cx = (box.x0 + box.x1) / 2;
    feltBase(P, KC.granite, 0.14); P.marks('dab', { color: '#7a7468', alpha: 0.45, size: 0.04, density: 1.0 });
    P.layer((g) => { g.fillStyle = '#6f8a52'; g.beginPath(); g.moveTo(box.x0, box.y1); for (let i = 0; i <= 20; i++) g.lineTo(box.x0 + box.w * i / 20, box.y1 - box.h * (0.12 + 0.08 * Math.sin(i * 1.7))); g.lineTo(box.x1, box.y1); g.closePath(); g.fill(); }, '#6f8a52', { lip: 0.9 });   // scrub on the crown
    // the cutaway: a pointed vault, dark inside, the water down its floor, boats moored on it
    const vw = box.w * 0.34, vh = box.h * 0.62, vx = cx - vw / 2, vy = box.y0;
    P.layer((g) => { g.fillStyle = '#d8d0c0'; g.beginPath(); g.moveTo(vx - box.w * 0.03, vy); g.lineTo(vx - box.w * 0.03, vy + vh * 0.45); g.quadraticCurveTo(cx - vw * 0.2, vy + vh * 1.05, cx, vy + vh * 1.1); g.quadraticCurveTo(cx + vw * 0.2, vy + vh * 1.05, vx + vw + box.w * 0.03, vy + vh * 0.45); g.lineTo(vx + vw + box.w * 0.03, vy); g.closePath(); g.fill(); }, '#d8d0c0', { lip: 1 });   // the cut rock rim
    P.layer((g) => { g.fillStyle = C.vault; g.beginPath(); g.moveTo(vx, vy); g.lineTo(vx, vy + vh * 0.45); g.quadraticCurveTo(cx - vw * 0.2, vy + vh, cx, vy + vh); g.quadraticCurveTo(cx + vw * 0.2, vy + vh, vx + vw, vy + vh * 0.45); g.lineTo(vx + vw, vy); g.closePath(); g.fill(); }, C.vault, { lip: 0.8 });
    P.draw((g) => { const gr = g.createLinearGradient(0, vy, 0, vy + vh); gr.addColorStop(0, 'rgba(120,150,150,0.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(vx, vy, vw, vh); });   // light off the water
    P.layer((g) => { g.fillStyle = C.water; g.fillRect(vx + vw * 0.08, vy, vw * 0.84, vh * 0.16); }, C.water, { lip: 0.6 });
    P.layer((g) => { g.fillStyle = C.boat; for (const [bx, s] of [[0.3, 1], [0.68, 0.85]]) { const x = vx + vw * bx, w = vw * 0.26 * s, y = vy + vh * 0.12; g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x + w / 2, y); g.lineTo(x + w * 0.4, y + vh * 0.1); g.lineTo(x - w * 0.4, y + vh * 0.1); g.closePath(); g.fill(); g.fillRect(x - w * 0.15, y + vh * 0.1, w * 0.3, vh * 0.07); } }, C.boat, { lip: 0.6 });   // landing craft
    P.draw((g) => { g.fillStyle = P2.rgba('#f0e8c8', 0.7); for (let k = 0; k < 7; k++) { g.beginPath(); g.arc(vx + vw * (0.15 + k * 0.12), vy + vh * (0.5 + 0.3 * Math.sin(k / 6 * Math.PI)), box.h * 0.008, 0, 7); g.fill(); } });   // lamps up the vault
    P.draw((g) => K.text(g, '翟山坑道', cx, vy + vh * 1.2, box.h * 0.075, '#b8322a'));                                      // the carved name
    P.innerShade('#3a362e', { alpha: 0.3, blurPx: 10 });
  };
  popup(hillPts, paintHill, { x: hx, z: hz, yaw: FACE, solid: 8 });
  // the hill's flanks: more granite heaped behind and beside the face, so it reads as a hill and not a wall
  for (const [dx, dz, s] of [[6, 7, 3.2], [9, -4, 3.6], [3, 10, 2.4], [-1, -10, 2.6], [11, 4, 3.0], [7, -11, 2.8]]) stamp('rock', hx + dx, hz + dz, { yaw: FACE + (rnd() - 0.5) * 0.5, scale: s });
  for (const [dx, dz] of [[8, 9], [12, -2], [5, -13], [14, 8]]) stamp('cas', hx + dx, hz + dz, { cross: true, sway: 0.4, scale: 0.9 + rnd() * 0.3 });
}
const signYaw = tDir(SIGN_Z) - 0.3;
{ const [bx, bz] = tPt(SIGN_Z, 5.0); K.stationSign('翟山坑道', 'Zhaishan Tunnel', bx, bz, { yaw: signYaw, scale: 1.2 }); K.clearOfTrain('station sign', bx, bz, signYaw, 4.6 * 1.2, 0.4); }
// casuarinas along both sides of the road, thinned near the hill and the board
for (let z = -84; z < 64; z += 6.5) for (const side of [-1, 1]) { rnd = P2.rng(4300 + z * 7 + side); if ((side > 0 && Math.abs(z - HILL[1]) < 16) || Math.abs(z - SIGN_Z) < 5) continue; const [x, zz] = tPt(z + (rnd() - 0.5) * 2, side * (6.2 + rnd())); stamp('cas', x, zz, { cross: true, sway: 0.5, scale: 0.8 + rnd() * 0.3 }); }
for (let k = 0; k < 10; k++) { rnd = P2.rng(4400 + k); const z = -70 + k * 12, [x, zz] = tPt(z, 9 + rnd() * 10); if (Math.hypot(x - HILL[0], zz - HILL[1]) < 14) continue; stamp('rock', x, zz, { yaw: FACE, scale: 0.8 + rnd() * 0.6 }); }

const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 41, wind: [0.4, 0.2], box: { w: 34, d: 30, h: 9 } });
life.flock({ size: 4, every: 6, height: 9, colors: ['#f6f4ee', '#e8e6e0'] });

const trainS = K.motion({ speed: 3.4, accel: 50, start: 0 });
const CUTS = [3.2];
const shot = (t) => {
  if (t < CUTS[0]) { const u = ease(0, CUTS[0], t), z = ENGINE_Z + trainS(t), zf = z + 4; return { tgt: [tX(zf) + 6.5, 4, zf - 1], azim: tDir(zf) - 0.3 + 0.1 * u, pitchDeg: 30 - 4 * u, dist: 70 - 10 * u, deep: true }; }
  const u = ease(CUTS[0], LEN, t), z = ENGINE_Z + trainS(t), zf = z + 2; return { tgt: [tX(zf) + 4.5, 4, zf - 2], azim: tDir(zf) - 0.26 + 0.06 * u, pitchDeg: 26, dist: 44, deep: true };
};
runFilm(H, K, { LEN, CUTS, shot, trainS, ENG: BUS, ENGINE_Z, steam: null, life, reveal: { z0: -40, z1: 50, start: 0.05, dur: 1.8 } });
