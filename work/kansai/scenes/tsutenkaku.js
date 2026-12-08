// Segment 7 of the Kansai film: 通天閣 Tsūtenkaku and Shinsekai. Down the old shopping street, its loud signs sticking out
// on both sides (kushikatsu, takoyaki, a giant puffer-fish lantern), to the steel tower standing on its four legs at the
// end; behind it the orange-banded loop-line train runs left along the viaduct.
//
// PAPER SPEC
// BRIEF    the street running into the frame, signs either side, the tower at its end, the viaduct and train behind.
// PALETTE  tower #eceae4 #9aa2a8, neon #e8402e #f0c83a #3a8ad8, shop fronts #e2dcd0 #c8442a, viaduct #b8b4aa.
// LIGHT    clear afternoon.
// FORMAT   1080x1920, 6 s.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness, MOODS } from '../harness.js';
import { createKansaiKit, KLIGHT, KLENS } from '../kansai-kit.js';
import { runFilm, ease } from './film.js';

const VX = -17, VE = 6.2;                                                              // the viaduct's line and height
const tX = () => VX, tDir = () => 0, tE = () => VE;
const ENGINE_Z = -24, LEN = 6.0, TOWER = [-2, 0];
const NIGHT = { ...MOODS.night, glow: 2.0, lamp: 5.5, post: { ...MOODS.night.post, hazeAmount: 0.5, hazeStart: 40, hazeEnd: 110, saturation: 1.22 } };
const H = createHarness({
  ground: '#b8b2a4', stock: '#f4efe4',
  bounds: { x0: -70, x1: 70, z0: -90, z1: 90 },
  view: { yaw: 90, pitch: 30, dist: 60, target: [0, 4, 0] },
  lens: { ao: 1.2, aoRadius: 1.4, aoTint: '#10121e', exposure: 0.95, contrast: 1.08, shadowLift: 0.04 },
  light: KLIGHT, moods: { ...MOODS, night2: NIGHT }, mood: 'night2', roam: true, autoOpen: false, crossTurn: 40,
});
const K = createKansaiKit(H, { x: tX, dir: tDir, elev: tE });
const { D, JC, feltBase, popup, standing, plan, card } = K;
let rnd = P2.rng(7101);

H.printGround(({ g, ppu, X, Z, rnd: gr, washes, torn }) => {
  washes(['#4a4650', '#44404a', '#4e4a54']);
  const rect = (x0, z0, x1, z1, col, fr = 'rgba(0,0,0,0)') => torn([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], col, fr);
  rect(-8, -4, 70, 4, '#5a5450');                                                     // the shopping street
  for (let x = -6; x < 70; x += 2.4) rect(x, -3.8, x + 1.2, 3.8, P2.rgba('#8a7a6a', 0.35));
  for (let k = 0; k < 220; k++) { const x = -4 + gr() * 70, z = (gr() - 0.5) * 7.4, l = (0.4 + gr() * 1.2) * ppu; g.strokeStyle = P2.rgba(['#ff4a6a', '#ffd04a', '#ff8a2a', '#e8f0ff'][k % 4], 0.35); g.lineWidth = 0.12 * ppu; g.beginPath(); g.moveTo(X(x) - l / 2, Z(z)); g.lineTo(X(x) + l / 2, Z(z)); g.stroke(); }   // the glow of the signs on the wet street
  rect(-14, -90, -9, 90, '#8a8682');                                                  // the cross street under the tower
  rect(-8, -4, 4, 4, '#9a9690');
});

// ---- the loop line viaduct: concrete piers and a deck with the track printed on it ---------------------------------------
{ const conc = (P) => { feltBase(P, '#b8b4aa', 0.06); P.innerShade('#2a2a2a', { alpha: 0.26, blurPx: 6 }); };
  const deck = (P) => { const { box } = P; feltBase(P, JC.ballast, 0.08); P.layer((g) => { g.fillStyle = '#5a4a3a'; for (let y = box.y0; y < box.y1; y += 0.7) g.fillRect(box.x0 + box.w * 0.2, y, box.w * 0.6, 0.28); }, '#5a4a3a', { lip: 0.4 }); P.layer((g) => { g.fillStyle = '#8a8e92'; for (const f of [0.36, 0.64]) g.fillRect(box.x0 + box.w * f - 0.06, box.y0 - 1, 0.12, box.h + 2); }, '#8a8e92', { lip: 0.4 }); };
  const G = new H.THREE.Group();
  G.add(standing(plan(5, 180), 0.8, { wall: conc, roof: deck }, 7200, { y: VE - 0.8 }));
  for (let z = -86; z < 90; z += 9) G.add(standing(plan(3.2, 1.2), VE - 0.8, { wall: conc, roof: conc }, 7201, { z }));
  for (const s of [-1, 1]) G.add(standing(plan(0.2, 180), 0.9, { wall: conc, roof: conc }, 7202, { x: s * 2.5, y: VE }));
  popup(null, null, { node: G, height: VE, x: VX, z: 0, yaw: 0, level: true, solid: 10 });
}
K.catenary({ z0: -84, z1: 86, every: 10, side: 1, off: 2.2 });

// ---- Tsūtenkaku at night: the lattice legs splayed over the crossroads and the shaft, all edged in violet light, a long blue
// sign down the shaft, the octagonal observatory in rings of light, the white lamp on top ------------------------------------
const V3 = (x, y, z) => new H.THREE.Vector3(x, y, z);
const spanCard = (G, pts, paint, seed, pos, u, v) => { const m = card(pts, paint, seed, {}); u = u.clone().normalize(); v = v.clone().normalize(); m.quaternion.setFromRotationMatrix(new H.THREE.Matrix4().makeBasis(u, v, new H.THREE.Vector3().crossVectors(u, v))); m.position.copy(pos); G.add(m); return m; };
{ const VIO = '#b45cff', PINK = '#e070ff';
  const lattice = (P) => { const { box } = P; feltBase(P, '#2a1a3a', 0.05);
    const draw = (g) => { g.lineWidth = 0.13; g.strokeRect(box.x0 + 0.1, box.y0 + 0.05, box.w - 0.2, box.h - 0.1); const st = 1.3; for (let y = box.y0; y < box.y1 - 0.1; y += st) { g.beginPath(); g.moveTo(box.x0, y); g.lineTo(box.x1, y + st); g.moveTo(box.x1, y); g.lineTo(box.x0, y + st); g.moveTo(box.x0, y); g.lineTo(box.x1, y); g.stroke(); } };
    P.layer((g) => { g.strokeStyle = '#b070e0'; draw(g); }, '#b070e0', { lip: 0.3 });
    P.glow((g) => { g.strokeStyle = VIO; draw(g); }); };
  const ringP = (P) => { const { box } = P; feltBase(P, '#3a2448', 0.05); P.layer((g) => { g.fillStyle = PINK; g.fillRect(box.x0 - 1, box.y1 - box.h * 0.3, box.w + 2, box.h * 0.3); }, PINK, { lip: 0.3 }); P.glow((g) => { g.fillStyle = PINK; g.fillRect(box.x0 - 1, box.y1 - box.h * 0.35, box.w + 2, box.h * 0.35); g.globalAlpha = 0.3; g.fillStyle = VIO; g.fillRect(box.x0 - 1, box.y0, box.w + 2, box.h); }); };
  const winP = (P) => { const { box } = P; feltBase(P, '#2a1a3a', 0.05); const draw = (g) => { for (let x = box.x0 + 0.1; x < box.x1 - 0.2; x += 0.55) g.fillRect(x, box.y0 + box.h * 0.2, 0.4, box.h * 0.6); };
    P.layer((g) => { g.fillStyle = '#ffd8a0'; draw(g); }, '#ffd8a0', { lip: 0.3 }); P.glow((g) => { g.fillStyle = '#ffc890'; draw(g); g.fillStyle = PINK; g.fillRect(box.x0 - 1, box.y0, box.w + 2, box.h * 0.1); g.fillRect(box.x0 - 1, box.y1 - box.h * 0.1, box.w + 2, box.h * 0.1); }); };
  const lampP = (P) => { feltBase(P, '#f8f8ff', 0.04); P.glow((g) => { g.fillStyle = '#ffffff'; g.fillRect(P.box.x0 - 1, P.box.y0 - 1, P.box.w + 2, P.box.h + 2); }); };
  const dark = (P) => { feltBase(P, '#2a1a3a', 0.05); };
  const G = new H.THREE.Group(), B0 = 5.2, B1 = 2.0, LH = 8.0, SH = 13.5, S = B1;
  // the four splayed faces of the lattice base
  const s0 = Math.hypot(B0 - B1, LH), trap = [[-B0, 0], [B0, 0], [B1, s0], [-B1, s0]];
  spanCard(G, trap, lattice, 7300, V3(0, 0, B0), V3(1, 0, 0), V3(0, LH, -(B0 - B1)));
  spanCard(G, trap, lattice, 7301, V3(0, 0, -B0), V3(-1, 0, 0), V3(0, LH, B0 - B1));
  spanCard(G, trap, lattice, 7302, V3(B0, 0, 0), V3(0, 0, -1), V3(-(B0 - B1), LH, 0));
  spanCard(G, trap, lattice, 7303, V3(-B0, 0, 0), V3(0, 0, 1), V3(B0 - B1, LH, 0));
  // the cantilevered cross of girders where the legs meet the shaft
  for (const r of [0, Math.PI / 2]) G.add(standing(plan(9.6, 0.5), 0.5, { wall: ringP, roof: dark }, 7304, { y: LH, ry: r }));
  // the shaft: four lattice faces, the long blue sign down the street face
  const shaftF = [[-S, 0], [S, 0], [S, SH], [-S, SH]];
  spanCard(G, shaftF, lattice, 7305, V3(0, LH, S), V3(1, 0, 0), V3(0, 1, 0));
  spanCard(G, shaftF, lattice, 7306, V3(0, LH, -S), V3(-1, 0, 0), V3(0, 1, 0));
  spanCard(G, shaftF, lattice, 7307, V3(S, LH, 0), V3(0, 0, -1), V3(0, 1, 0));
  spanCard(G, shaftF, lattice, 7308, V3(-S, LH, 0), V3(0, 0, 1), V3(0, 1, 0));
  const signP = (P) => { const { box } = P; feltBase(P, '#0a1440', 0.04); const txt = [...'新世界の通天閣'], fs = Math.min(box.w * 0.72, box.h * 0.9 / txt.length);
    const draw = (g, col) => { txt.forEach((ch, i) => K.text(g, ch, 0, box.y1 - box.h * 0.05 - fs * (i + 0.5), fs, col)); g.strokeStyle = col; g.lineWidth = 0.1; g.strokeRect(box.x0 + 0.08, box.y0 + 0.08, box.w - 0.16, box.h - 0.16); };
    P.layer((g) => draw(g, '#e8f4ff'), '#e8f4ff', { lip: 0.3 }); P.glow((g) => { g.globalAlpha = 0.75; g.fillStyle = '#1a4aff'; g.fillRect(box.x0, box.y0, box.w, box.h); g.globalAlpha = 1; draw(g, '#e8f8ff'); }); };
  spanCard(G, [[-0.75, 0], [0.75, 0], [0.75, SH - 1.6], [-0.75, SH - 1.6]], signP, 7309, V3(S + 0.08, LH + 0.6, 0), V3(0, 0, -1), V3(0, 1, 0));
  // the observatory: rings of light and bands of windows, an octagon stacked up
  let y = LH + SH;
  for (const [r, h, p, sd] of [[3.4, 0.5, ringP, 7310], [3.0, 1.6, winP, 7311], [3.5, 0.45, ringP, 7312], [3.1, 1.5, winP, 7313], [3.4, 0.45, ringP, 7314], [2.4, 1.1, winP, 7315], [2.7, 0.4, ringP, 7316], [1.6, 0.7, dark, 7317]]) { G.add(standing(P2.shape.ngon(8, r), h, { wall: p, roof: dark }, sd, { y })); y += h; }
  G.add(standing(P2.shape.ngon(10, 0.9), 0.9, { wall: lampP, roof: lampP }, 7318, { y, roof: 'pyramid', roofH: 0.5 }));   // the white lamp on top
  G.add(standing(P2.shape.ngon(6, 0.08), 2.2, { wall: dark, roof: dark }, 7319, { y: y + 1.4 }));
  const tw = popup(null, null, { node: G, height: y + 4, x: TOWER[0], z: TOWER[1], yaw: 0, level: true, solid: 8 }); H.glowing(tw.group);
  H.lamp(TOWER[0] + 4, 4, TOWER[1], 1.2, 16);
}

// ---- Shinsekai: shop fronts both sides of the street, loud signs sticking out toward us -----------------------------------
const lanternW = (k) => (P) => { const { box } = P; const c = ['#fff4e0', '#e8402e', '#fff4e0', '#ffd04a'][k % 4]; feltBase(P, c, 0.05); P.layer((g) => { g.fillStyle = '#1a1a1a'; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.1 + 1); g.fillRect(box.x0 - 1, box.y1 - box.h * 0.1, box.w + 2, box.h * 0.1 + 1); }, '#1a1a1a', { lip: 0.3 }); P.glow((g) => { g.fillStyle = c; g.fillRect(box.x0, box.y0 + box.h * 0.1, box.w, box.h * 0.8); }); };
const bannerP = (k) => (P) => { const { box } = P; const [bg, fg] = [['#7a5ae8', '#ffffff'], ['#f0c83a', '#c8202a'], ['#e85aa8', '#ffffff'], ['#3ab8a8', '#ffffff'], ['#e8402e', '#fff4c8']][k % 5]; feltBase(P, bg, 0.05); const txt = [...['名物', '串かつ', '大阪', 'ふぐ', '元祖'][k % 5]], fs = Math.min(box.w * 0.7, box.h * 0.8 / txt.length); P.layer((g) => txt.forEach((ch, i) => K.text(g, ch, 0, box.y1 - box.h * 0.1 - fs * (i + 0.5), fs, fg)), fg, { lip: 0.3 }); P.glow((g) => { g.globalAlpha = 0.4; g.fillStyle = bg; g.fillRect(box.x0, box.y0, box.w, box.h); }); };
const SIGNS = [['串カツ', '#c8442a', '#f8f0d8'], ['たこ焼', '#f0c83a', '#2a2a2a'], ['ふぐ', '#3a8ad8', '#ffffff'], ['ホルモン', '#2a2a2a', '#f0c83a'], ['通天閣', '#e8402e', '#ffffff'], ['うどん', '#f8f0d8', '#c8442a'], ['射的', '#4ab86a', '#ffffff'], ['だるま', '#c8442a', '#f0c83a']];
const signPaint = (txt, bg, fg) => (P) => { const { box } = P; feltBase(P, bg, 0.06);
  P.layer((g) => { g.save(); const n = [...txt].length, fs = Math.min(box.w * 0.8, box.h * 0.82 / n); [...txt].forEach((ch, i) => K.text(g, ch, 0, box.y1 - box.h * 0.09 - fs * (i + 0.5), fs, fg)); g.restore(); }, fg, { lip: 0.5 });
  P.layer((g) => { g.strokeStyle = fg; g.lineWidth = 0.08; g.strokeRect(box.x0 + 0.1, box.y0 + 0.1, box.w - 0.2, box.h - 0.2); }, fg, { lip: 0.3 });
  P.glow((g) => { g.globalAlpha = 0.55; g.fillStyle = bg; g.fillRect(box.x0, box.y0, box.w, box.h); g.globalAlpha = 1; const n = [...txt].length, fs = Math.min(box.w * 0.8, box.h * 0.82 / n); [...txt].forEach((ch, i) => K.text(g, ch, 0, box.y1 - box.h * 0.09 - fs * (i + 0.5), fs, fg)); }); };
for (const side of [-1, 1]) for (let i = 0; i < 9; i++) {
  rnd = P2.rng(7400 + i * 2 + (side > 0 ? 1 : 0));
  const x = 8 + i * 6.4, w = 6, h = 4 + rnd() * 5, z = side * 7.2;
  popup(null, null, { node: K.block(7400 + i * 2 + (side > 0 ? 1 : 0), { w, d: 6, h: h + 2, col: ['#7a3a3a', '#5a4a60', '#6a5040', '#4a4a5a'][i % 4] }), height: h + 2, x, z, yaw: 0, level: true, res: 0.6 });
  const [txt, bg, fg] = SIGNS[(i * 3 + (side > 0 ? 1 : 0)) % SIGNS.length];
  const sh = 3.4 + rnd() * 1.6, sp = P2.fromDrawing((g) => D.rect(g, -0.5, 0, 1.0, sh), { w: 1.2, h: sh + 0.2, name: 'sign' });
  const s = popup(sp, signPaint(txt, bg, fg), { x: x - w / 2 + 0.8, z: side * 4.6, yaw: Math.PI / 2, solid: 0.15, res: 0.8 }); s.group.position.y += 2.4; H.glowing(s.group);
  // a lit shop front, a row of glowing paper lanterns, a slanting banner
  const fr = card(P2.fromDrawing((g) => D.rect(g, -w / 2 + 0.2, 0, w - 0.4, 2.1), { w: w, h: 2.2, name: 'front' }), (P) => { const { box } = P; feltBase(P, '#ffd8a0', 0.04); P.glow((g) => { g.fillStyle = '#ffc080'; g.fillRect(box.x0, box.y0, box.w, box.h); }); }, 7480 + i, { x, y: 0.05, z: side * 4.25, ry: side > 0 ? Math.PI : 0 }); H.scene.add(fr); H.glowing(fr);
  for (let k = 0; k < 4; k++) { const LG = new H.THREE.Group(); LG.add(standing(P2.shape.ngon(10, 0.3), 0.7, { wall: lanternW(k + i), roof: lanternW(k + i) }, 7490)); const lp = popup(null, null, { node: LG, height: 0.8, x: x - w / 2 + 0.9 + k * (w - 1.8) / 3, z: side * 3.6, yaw: 0, level: true }); lp.group.position.y += 2.6; H.glowing(lp.group); }
  if (i % 2 === 0) { const bn = popup(P2.fromDrawing((g) => D.rect(g, -0.45, 0, 0.9, 3.2), { w: 1.1, h: 3.3, name: 'banner' }), bannerP(i + (side > 0 ? 1 : 0)), { x: x + 1.4, z: side * 4.0, yaw: Math.PI / 2 + side * 0.5, solid: 0.1 }); bn.group.position.y += 3.0; bn.group.rotation.z = side * 0.35; H.glowing(bn.group); }
  if (i % 3 === 0) H.lamp(x, 3.2, side * 2.6, 0.7, 9);
  // an awning and a row of red lanterns along each front
  const aw = popup(null, null, { node: (() => { const G2 = new H.THREE.Group(); G2.add(standing(plan(w - 0.4, 1.2), 0.15, { wall: (P) => feltBase(P, ['#c8442a', '#2e5a8a', '#e8a83a'][i % 3], 0.06), roof: (P) => { const { box } = P; feltBase(P, ['#c8442a', '#2e5a8a', '#e8a83a'][i % 3], 0.06); P.layer((g) => { g.fillStyle = '#f8f0d8'; for (let x2 = box.x0; x2 < box.x1; x2 += 1.0) g.fillRect(x2, box.y0 - 1, 0.5, box.h + 2); }, '#f8f0d8', { lip: 0.3 }); } }, 7500 + i, { y: 2.3 })); return G2; })(), height: 2.5, x, z: side * 4.0, yaw: 0, level: true });
}
// the giant puffer-fish lantern over a shop on the right
{ const fishPts = P2.fromDrawing((g) => { D.ell(g, 0, 1.2, 1.5, 1.1); D.poly(g, [[-1.3, 1.2], [-2.3, 1.9], [-2.3, 0.5]]); for (let k = 0; k < 10; k++) { const a = k * 0.62; D.poly(g, [[Math.cos(a) * 1.3, 1.2 + Math.sin(a) * 0.95], [Math.cos(a + 0.12) * 1.75, 1.2 + Math.sin(a + 0.12) * 1.3], [Math.cos(a + 0.24) * 1.3, 1.2 + Math.sin(a + 0.24) * 0.95]]); } }, { w: 4.8, h: 2.6, name: 'fugu' });
  const fishP = (P) => { const { box } = P; feltBase(P, '#f0e8d0', 0.06); P.layer((g) => { g.fillStyle = '#e8b048'; g.beginPath(); g.ellipse(0, box.y0 + 1.5, 1.4, 0.7, 0, 0, 7); g.fill(); g.fillStyle = '#5a6a7a'; for (let k = 0; k < 12; k++) { g.beginPath(); g.arc(-1 + (k % 6) * 0.4, box.y0 + 1.6 + Math.floor(k / 6) * 0.35, 0.09, 0, 7); g.fill(); } }, '#e8b048', { lip: 0.5 }); P.layer((g) => { g.fillStyle = '#1a1a1a'; g.beginPath(); g.arc(1.0, box.y0 + 1.5, 0.16, 0, 7); g.fill(); g.fillStyle = '#c8442a'; g.beginPath(); g.ellipse(1.4, box.y0 + 1.05, 0.14, 0.09, 0, 0, 7); g.fill(); }, '#1a1a1a', { lip: 0.4 }); P.glow((g) => { g.globalAlpha = 0.22; g.fillStyle = '#fff0d0'; g.beginPath(); g.ellipse(0, box.y0 + 1.2, 1.5, 1.1, 0, 0, 7); g.fill(); }); };
  const f = popup(fishPts, fishP, { x: 30, z: 3.4, yaw: Math.PI / 2, scale: 1.1, solid: 0.6 }); f.group.position.y += 5.2; H.glowing(f.group);
}
{ const bigP = (P) => { const { box } = P; feltBase(P, '#d81e2a', 0.04); const txt = [...'日本一の串かつ'], fs = Math.min(box.w * 0.7, box.h * 0.88 / txt.length); const draw = (g) => txt.forEach((ch, i) => K.text(g, ch, 0, box.y1 - box.h * 0.06 - fs * (i + 0.5), fs, '#ffffff')); P.layer(draw, '#ffffff', { lip: 0.4 }); P.glow((g) => { g.globalAlpha = 0.6; g.fillStyle = '#ff2a3a'; g.fillRect(box.x0, box.y0, box.w, box.h); g.globalAlpha = 1; draw(g); }); };
  const bs = popup(P2.fromDrawing((g) => D.rect(g, -1.1, 0, 2.2, 8.5), { w: 2.4, h: 8.7, name: 'bigsign' }), bigP, { x: 40, z: 5.2, yaw: Math.PI / 2 - 0.25, solid: 0.2 }); bs.group.position.y += 2.0; H.glowing(bs.group); }
K.jpSign('新世界', 'しんせかい', 'Shinsekai', 26, 3.4, { yaw: Math.PI / 2 + 0.4, scale: 0.95, stripe: '#c8442a' });
// people strolling the street
for (let i = 0; i < 16; i++) { rnd = P2.rng(7600 + i); K.person(7600 + i, { x: 4 + rnd() * 50, z: (rnd() - 0.5) * 6, yaw: Math.PI / 2 + (rnd() - 0.5) * 0.6, scale: 1.05 }); }
// the city around: blocks beyond the viaduct and behind the shops
let bk = 0;
for (let x = -66; x < 66; x += 7) for (let z = -84; z < 86; z += 7) {
  rnd = P2.rng(7700 + bk++);
  if (Math.abs(z) < 11 && x > -10) continue;
  if (Math.abs(x - VX) < 6) continue;
  if (Math.abs(x - TOWER[0]) < 9 && Math.abs(z - TOWER[1]) < 9) continue;
  if (x > -14 && x < -8) continue;
  if (rnd() < 0.3) continue;
  const h = 3 + rnd() * (x < VX ? 12 : 6);
  popup(null, null, { node: K.block(7800 + bk, { w: 5, d: 5, h, col: ['#e2dcd0', '#d2ccc0', '#c8c2b6', '#ece6da'][bk % 4] }), height: h, x, z, yaw: 0, level: true, res: 0.6 });
}

// ---- the loop-line train on the viaduct --------------------------------------------------------------------------------------
const ENG = K.emu(ENGINE_Z, { livery: 'loop', cars: 6 });
const trainS = K.motion({ speed: 9, accel: 50, start: 0 });
const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 4, seed: 72, wind: [0.3, 0.2], box: { w: 40, d: 34, h: 14 } });
life.flock({ size: 5, every: 6, height: 20, colors: ['#3a3040', '#4a3a44'] });
const CUTS = [3.0];
const shot = (t) => {
  if (t < CUTS[0]) { const u = ease(0, CUTS[0], t); return { tgt: [2 - 6 * u, 15.5 + 1.5 * u, 0], azim: Math.PI / 2 + 0.03, pitchDeg: -2 + 2 * u, dist: 62 - 8 * u, deep: true }; }
  const u = ease(CUTS[0], LEN, t); return { tgt: [-4, 17 + 3 * u, 1], azim: Math.PI / 2 + 0.5 - 0.12 * u, pitchDeg: 7 + 3 * u, dist: 54, deep: true };
};
// the night sky: a deep-blue backdrop beyond the city, lit from within
{ const skyP = (P) => { const { box } = P; const dr = (g) => { const gr = g.createLinearGradient(0, box.y1, 0, box.y0); gr.addColorStop(0, '#06104a'); gr.addColorStop(0.6, '#0c2296'); gr.addColorStop(1, '#2a3ab0'); g.fillStyle = gr; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h + 2); }; P.layer(dr, '#0c2296', { lip: 0 }); P.glow((g) => { g.globalAlpha = 0.8; dr(g); }); };
  const sky = card(P2.fromDrawing((g) => D.rect(g, -10, 0, 20, 8), { w: 20.2, h: 8.2, name: 'sky' }), skyP, 7990, { x: -68, y: -2, z: 0, ry: Math.PI / 2, px: 20 }); sky.scale.setScalar(10); H.scene.add(sky); H.glowing(sky); }
runFilm(H, K, { LEN, CUTS, shot, trainS, ENG, ENGINE_Z, steam: null, life, reveal: { z0: -60, z1: 80, start: 0.0, dur: 1.4 } });
