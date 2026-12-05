// Stop 2 of the Kinmen film: 建功嶼 Jiangong Islet. At low tide a causeway of granite slabs runs out across the
// mudflat to the little islet with its stone statue; horseshoe crabs 鱟 creep over the flat. The bus runs on north
// along the shore road: UP the frame, the camera behind it.
//
// PAPER SPEC
// BRIEF    the shore road; on the left (the sea side) the wet grey-brown flat with silver channels, the slab causeway
//          out to a rocky islet crowned with green and a standing stone figure; crabs on the flat.
// PALETTE  flat #a89a7c #bcae8e, channels #9fc0c4, sea #5f9fb0, granite #cfc8ba, islet green #6f8a52, land #8a9a62.
// LIGHT    soft morning, a silver glare off the wet flat.
// FORMAT   1080x1920, 6.5 s.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from '../harness.js';
import { createBusKit, KC } from '../bus-kit.js';
import { runFilm, ease } from './film.js';

const C = { flat: '#8f8c7a', flatB: '#a4a28e', channel: '#9fc0c4', sea: '#5f9fb0', deep: '#3f7f9a', land: '#8a9a62', landB: '#a0a86c', green: '#6f8a52', crab: '#5a4a32' };
const tX = (z) => 1 + Math.sin(z * 0.03 + 1.2) * 2.6;
const tDir = (z) => Math.atan2(tX(z + 0.5) - tX(z - 0.5), 1);
const SHORE = (z) => tX(z) + 5.0 + Math.sin(z * 0.2) * 0.5;
const ENGINE_Z = -24, LEN = 6.5, SIGN_Z = 6;
const ISLET = [SHORE(24) + 12, 26];                                     // the islet, out on the flat ahead-left

const H = createHarness({
  ground: C.land, stock: '#f6f2e8',
  bounds: { x0: -60, x1: 90, z0: -90, z1: 70 },
  view: { yaw: 197, pitch: 46, dist: 60, target: [tX(-10), 2, -10] },
  lens: { ao: 1.6, aoRadius: 1.8, aoTint: '#2a3a44', exposure: 0.86, contrast: 1.1, shadowLift: 0.02 },
  roam: true, autoOpen: false, crossTurn: 40,
});
const K = createBusKit(H, { x: tX, dir: tDir });
const { D, feltBase, tPt, popup } = K;
let rnd = P2.rng(2101);

H.printGround((ctx) => {
  const { g, ppu, X, Z, rnd: gr, washes, torn, drifts } = ctx;
  washes([C.land, C.landB, '#94a066', C.land, '#a6aa70']);
  const sea = (off, col, fringe) => { const pts = []; for (let z = -90; z <= 70; z += 1) pts.push([SHORE(z) + off, z]); pts.push([90, 70], [90, -90]); torn(pts, col, fringe); };
  sea(-0.6, '#d8ccac', 'rgba(250,246,236,0.5)');                        // a strip of sand
  sea(0.6, C.flat, 'rgba(240,232,214,0.4)');                            // the mudflat
  sea(40, C.sea, 'rgba(244,241,232,0.6)'); sea(55, C.deep, 'rgba(0,0,0,0)');
  for (let k = 0; k < 26; k++) {                                        // silver channels winding across the flat
    const z0 = -90 + gr() * 160, x0 = SHORE(z0) + 3 + gr() * 34; g.strokeStyle = P2.rgba(C.channel, 0.75); g.lineWidth = (0.25 + gr() * 0.5) * ppu; g.lineCap = 'round';
    g.beginPath(); g.moveTo(X(x0), Z(z0)); let x = x0, z = z0; for (let i = 0; i < 8; i++) { x += 1 + gr() * 3; z += (gr() - 0.5) * 6; g.lineTo(X(x), Z(z)); } g.stroke(); }
  for (let k = 0; k < 900; k++) { const z = -90 + gr() * 160, x = SHORE(z) + 1 + gr() * 40; g.fillStyle = P2.rgba(gr() < 0.5 ? C.flatB : '#8e8268', 0.5); g.beginPath(); g.ellipse(X(x), Z(z), (0.2 + gr() * 0.5) * ppu, 0.12 * ppu, gr() * 3, 0, 7); g.fill(); }   // ripples
  // the causeway: granite slabs from the sand out to the islet
  const [ix, iz] = ISLET, sx = SHORE(10), sz = 10;
  for (let i = 0; i <= 26; i++) { const t = i / 26, x = sx + (ix - sx) * t, z = sz + (iz - sz) * t + Math.sin(t * 3) * 1.5; g.save(); g.translate(X(x), Z(z)); g.rotate(Math.atan2(iz - sz, ix - sx)); g.fillStyle = P2.rgba(KC.granite, 0.95); g.fillRect(-0.45 * ppu, -0.75 * ppu, 0.9 * ppu, 1.5 * ppu); g.fillStyle = P2.rgba('#8e8678', 0.6); g.fillRect(-0.45 * ppu, 0.62 * ppu, 0.9 * ppu, 0.13 * ppu); g.restore(); }
  // horseshoe crabs on the flat: the domed shell, the hinge, the spiked tail
  const crab = (x, z, a, s) => { g.save(); g.translate(X(x), Z(z)); g.rotate(a); g.scale(s * ppu, s * ppu);
    g.fillStyle = P2.rgba('#3e3222', 0.95); g.beginPath(); g.arc(0, 0, 0.6, Math.PI, 0); g.lineTo(0.6, 0.1); g.lineTo(-0.6, 0.1); g.closePath(); g.fill();   // the horseshoe head shield
    g.beginPath(); g.moveTo(-0.45, 0.14); g.lineTo(0.45, 0.14); g.lineTo(0.22, 0.62); g.lineTo(-0.22, 0.62); g.closePath(); g.fill();                     // the abdomen
    g.fillRect(-0.035, 0.6, 0.07, 0.95);                                                                                                                   // the spike tail
    g.strokeStyle = P2.rgba('#a08a5a', 0.85); g.lineWidth = 0.06; g.beginPath(); g.arc(0, 0, 0.5, Math.PI + 0.2, -0.2); g.stroke(); g.beginPath(); g.moveTo(0, -0.55); g.lineTo(0, 0.55); g.stroke(); g.restore(); };
  for (let k = 0; k < 46; k++) { const z = -60 + gr() * 110, x = SHORE(z) + 1.5 + gr() * 12; crab(x, z, gr() * 6.28, 1.0 + gr() * 0.4); }
  K.printRoad(ctx, { z0: -90, z1: 70 });
  drifts((x, y) => { if (gr() < 0.7) { g.strokeStyle = P2.rgba(gr() < 0.5 ? '#6f7e4a' : '#a6aa70', 0.7); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (gr() - 0.5) * 3, y - 3 - gr() * 4); g.stroke(); } }, { n: 4000, inside: 0.4 });
});

const BUS = K.placeBus(ENGINE_Z);
K.convoy([['jeep', 22, 7900]], { side: -1 });   // army traffic in the oncoming lane
const POOL = {};
const pool = (name, n, make, o = {}) => { POOL[name] = Array.from({ length: n }, (_, i) => { const [pts, paint] = make(i); return { pts, mat: H.printed(pts, paint, { res: 0.85, ...o }) }; }); };
const stamp = (name, x, z, o = {}) => { const v = POOL[name][Math.floor(rnd() * POOL[name].length)]; return popup(v.pts, null, { materials: v.mat, x, z, ...o }); };
pool('cas', 3, K.casuarina, { cross: true }); pool('rock', 3, K.boulder);

// ---- the islet: a heap of granite boulders under a green crown, the stone figure standing on top -----------------------
{ const [ix, iz] = ISLET, face = Math.PI + 0.35;
  for (const [dx, dz, s] of [[-3, 0, 1.8], [2.5, 1, 2.0], [0, -2.5, 1.6], [-1, 3, 1.5], [4, -2, 1.3], [-4.5, -2, 1.2]]) stamp('rock', ix + dx, iz + dz, { yaw: face + (rnd() - 0.5) * 0.6, scale: s });
  const mound = P2.roughen(P2.shape.mound(rnd, { w: 11, h: 3.6, lobes: 6, depth: 0.3 }), rnd);
  popup(mound, (P) => { const { box } = P; feltBase(P, C.green, 0.12); P.layer((g) => { g.fillStyle = P2.shade(C.green, 0.14); for (let q = 0; q < 12; q++) { g.beginPath(); g.arc(box.x0 + box.w * (q / 12 + 0.04), box.y1 - box.h * (0.15 + (q % 3) * 0.1), box.h * 0.14, 0, 7); g.fill(); } }, P2.shade(C.green, 0.14), { lip: 0.9 }); P.layer((g) => { g.fillStyle = KC.granite; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.3); }, KC.granite, { lip: 0.7 }); P.innerShade('#1e2a18', { alpha: 0.3, blurPx: 9 }); }, { x: ix, z: iz + 1.5, yaw: face, solid: 4 });
  // the stone figure on its plinth: a robed general, one hand on his sword, facing out to sea
  const fig = P2.fromDrawing((g) => { D.rect(g, -1.0, 0, 2.0, 1.2, 0.05); D.poly(g, [[-0.9, 1.2], [0.9, 1.2], [0.6, 3.6], [0.75, 4.4], [0.3, 4.6], [-0.3, 4.6], [-0.75, 4.4], [-0.6, 3.6]]); D.ell(g, 0, 5.0, 0.38, 0.42); D.rect(g, -0.42, 5.3, 0.84, 0.25, 0.05); }, { w: 2.2, h: 5.8, name: 'statue' });
  popup(fig, (P) => { const { box } = P; feltBase(P, '#d6d0c2', 0.12); P.marks('dab', { color: '#9a9284', alpha: 0.4, size: 0.04, density: 0.7 }); P.draw((g) => { g.strokeStyle = P2.rgba('#8a8274', 0.8); g.lineWidth = Math.max(1.4 * P.px, 0.05); for (const x of [-0.3, 0, 0.3]) { g.beginPath(); g.moveTo(x, box.y0 + 1.4); g.lineTo(x * 0.6, box.y0 + 4.2); g.stroke(); } g.beginPath(); g.moveTo(0.55, box.y0 + 3.6); g.lineTo(0.2, box.y0 + 2.2); g.stroke(); }); P.innerShade('#3a362e', { alpha: 0.3, blurPx: 6 }); }, { x: ix - 0.5, z: iz + 0.5, yaw: face, scale: 1.1, solid: 1 });
}
// on the land side: a few Minnan houses and casuarinas, the name board by the road
const signYaw = tDir(SIGN_Z) + Math.PI + 0.42;
{ const [bx, bz] = tPt(SIGN_Z, 4.8); K.stationSign('建功嶼', 'Jiangong Islet', bx, bz, { yaw: signYaw, scale: 1.25 }); K.clearOfTrain('station sign', bx, bz, signYaw, 4.6 * 1.25, 0.4); }
for (const [zz, side, k] of [[-14, -12, 0], [12, -14, 1], [26, -11, 2], [40, -16, 3]]) { const [x, z] = tPt(zz, side), yaw = tDir(zz) + Math.PI + (k % 2 ? 0.08 : -0.06); popup(null, null, { node: K.minnanHouse(2600 + k * 50), height: 5, x, z, yaw, solid: 3 }); K.clearOfTrain(`house ${k}`, x, z, yaw, 6.4, 4.2); }
for (let z = -84; z < 64; z += 6.5) { rnd = P2.rng(2700 + z * 7); if (Math.abs(z - SIGN_Z) < 6) continue; const [x, zz] = tPt(z + (rnd() - 0.5) * 2, -6.4 - rnd() * 1.5); stamp('cas', x, zz, { cross: true, sway: 0.5, scale: 0.8 + rnd() * 0.3 }); }
// far hills close the horizon
const hill = (col) => (P) => { const { box } = P; feltBase(P, col, 0.1); P.marks('dab', { color: P2.shade(col, -0.22), alpha: 0.35, size: 0.06, density: 0.6 }); P.innerShade(P2.shade(col, -0.6), { alpha: 0.26, blurPx: 10 }); };
const ridge = (w, h, r) => P2.roughen((() => { const p = [[w / 2, 0]]; for (let i = 1; i < 30; i++) { const t = i / 30, px = w / 2 - t * w; p.push([px, h * Math.pow(Math.sin(Math.PI * t), 0.7) * (0.8 + 0.25 * Math.sin(t * 13))]); } p.push([-w / 2, 0]); return p; })(), r);
for (const [x, z, w, h, col] of [[-30, 66, 60, 13, '#7f8f6a'], [14, 68, 44, 9, '#8a9a72'], [52, 66, 46, 5, '#8fa6a8']]) { rnd = P2.rng(2800 + x); popup(ridge(w, h, rnd), hill(col), { x, z, yaw: Math.PI, solid: w * 0.4 }); }

const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 21, wind: [0.6, 0.2], box: { w: 34, d: 30, h: 9 } });
life.flock({ size: 5, every: 5, height: 8, colors: ['#f6f4ee', '#e8e6e0'] });

const trainS = K.motion({ speed: 3.2, accel: 50, start: 0 });
const CUTS = [3.2];
const shot = (t) => {
  if (t < CUTS[0]) { const u = ease(0, CUTS[0], t), z = ENGINE_Z + trainS(t), zf = z + 12; return { tgt: [tX(zf) + 7.5, 3, zf + 12], azim: Math.PI - 0.02 - 0.08 * u, pitchDeg: 32 - 4 * u, dist: 76 - 10 * u, deep: true }; }
  const u = ease(CUTS[0], LEN, t), z = ENGINE_Z + trainS(t), zf = z + 3; return { tgt: [tX(zf) + 4.5, 3.4, zf + 7], azim: tDir(zf) + Math.PI + 0.42 - 0.06 * u, pitchDeg: 25, dist: 46, deep: true };
};
runFilm(H, K, { LEN, CUTS, shot, trainS, ENG: BUS, ENGINE_Z, steam: null, life, reveal: { z0: -40, z1: 50, start: 0.05, dur: 1.8 } });
