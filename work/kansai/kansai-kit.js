// kansai-kit.js: the Kansai papercraft film's shared pieces. It builds on the Taiwan film's rail kit (cards, folds,
// placement on a line, the reveal wave, the train on its line) and adds what Kansai needs: electric trains in three
// liveries (the airport express, the Nara line local, the Osaka loop line), the overhead wires, the Japanese station
// name board, and the region's furniture: tiled-roof houses, vermilion torii, pagodas, maples, cherry trees and deer.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { boxFold } from 'papercraft/lib/paperkit-3d.js';
import { createRailKit } from './rail-kit.js';

/** Clear Kansai daylight: a near-white sun, a cool blue fill and sky, slate-blue shadows (instead of the template's warm amber). */
export const KLIGHT = { key: '#fff4e6', keyIntensity: 3.0, fill: '#c4d2e6', fillIntensity: 0.85, sky: '#eaf2fa', ground: '#9aa4a8', skyIntensity: 0.5, leak: '#4c6488' };
export const KLENS = { haze: '#c8d8e6', tint: [0.99, 1.0, 1.02] };
export const JC = {
  vermilion: '#d4442a', vermDeep: '#9a2a1a', kawara: '#4a5058', kawaraHi: '#6a727a', plaster: '#f2ede2', wood: '#7a5236', woodDeep: '#4e3220',
  maple: '#c8442a', mapleB: '#e0782e', mapleC: '#a83222', sakura: '#f2bcc8', sakuraB: '#e898aa', pine: '#3f5a3e', moss: '#6f8a4a',
  gold: '#d8b04a', ballast: '#a8a090', glass: '#2e3a46',
};
// the three trains: white with a navy window band and a red stripe for the airport express; ivory with orange and
// brown bands for the Nara line local; stainless with an orange band for the loop line
export const LIVERY = {
  express: { body: '#f6f5f0', band: '#1f3a6e', stripe: '#d8402e', stripe2: null, roof: '#c8ccd0', doors: 1, nose: true },
  local: { body: '#f0ebdc', band: '#2e3a46', stripe: '#e8782e', stripe2: '#7a4a2e', roof: '#b8bcc0', doors: 3, nose: false },
  loop: { body: '#d8dcde', band: '#2e3a46', stripe: '#f0782a', stripe2: null, roof: '#9aa0a6', doors: 4, nose: false },
};

export function createKansaiKit(H, line) {
  const K = createRailKit(H, line);
  const { D, feltBase, card, standing, plan, disc, popup, tPt } = K;
  const { x: tX, dir: tDir } = line;
  const elev = line.elev || (() => 0);

  const text = (g, str, cx, cy, fs, col, font = `bold ${fs}px 'WenQuanYi Zen Hei', sans-serif`, maxW = 1e9) => {
    g.save(); g.translate(cx, cy); g.scale(1, -1); g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
    const w = g.measureText(str).width; g.scale(Math.min(1, maxW / w), 1); g.fillStyle = col; g.fillText(str, 0, 0); g.restore(); };

  // ---- the electric trains ------------------------------------------------------------------------------------------
  const CAR_L = 8.0, CAR_W = 2.3, CAR_H = 2.6, BODY_Y = 0.6, GAP = 0.5;
  const paintSide = (L, { lead = false } = {}) => (P) => {
    const { box } = P;
    feltBase(P, L.body, 0.05);
    P.layer((g) => { g.fillStyle = L.band; g.fillRect(box.x0 - 1, box.y0 + box.h * 0.48, box.w + 2, box.h * 0.3); }, L.band, { lip: 0.8 });   // the window band
    P.draw((g) => { g.fillStyle = P2.rgba('#9ab4c8', 0.35); for (let x = box.x0 + box.w * 0.04; x < box.x1; x += box.w * 0.11) g.fillRect(x, box.y0 + box.h * 0.52, box.w * 0.07, box.h * 0.08); });   // glints on the glass
    P.layer((g) => { g.fillStyle = L.stripe; g.fillRect(box.x0 - 1, box.y0 + box.h * 0.3, box.w + 2, box.h * 0.1); if (L.stripe2) { g.fillStyle = L.stripe2; g.fillRect(box.x0 - 1, box.y0 + box.h * 0.22, box.w + 2, box.h * 0.06); } }, L.stripe, { lip: 0.8 });
    if (L.doors) P.layer((g) => { g.fillStyle = P2.shade(L.body, -0.14); for (let i = 0; i < L.doors; i++) { const cx = box.x0 + box.w * (i + 0.5) / L.doors; g.fillRect(cx - box.w * 0.035, box.y0 + box.h * 0.06, box.w * 0.07, box.h * 0.76); g.fillStyle = L.band; g.fillRect(cx - box.w * 0.025, box.y0 + box.h * 0.5, box.w * 0.05, box.h * 0.22); g.fillStyle = P2.shade(L.body, -0.14); } }, P2.shade(L.body, -0.14), { lip: 0.6 });   // the doors with their windows
    P.layer((g) => { g.fillStyle = '#3a3e42'; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.06 + 1); }, '#3a3e42', { lip: 0.5 });   // the skirt
    P.innerShade('#1a2230', { alpha: 0.22, blurPx: 6 });
  };
  const paintEnd = (L, { cab = false } = {}) => (P) => {
    const { box } = P;
    feltBase(P, L.body, 0.05);
    if (cab) {
      P.layer((g) => { g.fillStyle = '#1e2630'; D.rect(g, box.x0 + box.w * 0.08, box.y0 + box.h * 0.48, box.w * 0.84, box.h * 0.34, box.w * 0.04); }, '#1e2630', { lip: 0.8 });   // the cab windscreen
      P.layer((g) => { g.fillStyle = L.stripe; g.fillRect(box.x0 - 1, box.y0 + box.h * 0.3, box.w + 2, box.h * 0.1); }, L.stripe, { lip: 0.6 });
      P.layer((g) => { g.fillStyle = '#f8f0c8'; for (const s of [-1, 1]) D.rect(g, s * box.w * 0.32 - box.w * 0.08, box.y0 + box.h * 0.16, box.w * 0.16, box.h * 0.07, box.h * 0.02); }, '#f8f0c8', { lip: 0.6 });   // headlamps
      P.layer((g) => { g.fillStyle = '#1e2630'; D.rect(g, -box.w * 0.22, box.y0 + box.h * 0.86, box.w * 0.44, box.h * 0.08, 0.04); }, '#1e2630', { lip: 0.4 });
      P.draw((g) => { g.fillStyle = '#f4b03a'; for (let i = 0; i < 6; i++) g.fillRect(-box.w * 0.18 + i * box.w * 0.065, box.y0 + box.h * 0.88, box.w * 0.04, box.h * 0.035); });   // the destination board, lit
    } else {
      P.layer((g) => { g.fillStyle = '#2e3a46'; D.rect(g, -box.w * 0.18, box.y0 + box.h * 0.2, box.w * 0.36, box.h * 0.62, 0.05); }, '#2e3a46', { lip: 0.6 });   // the gangway door
    }
    P.innerShade('#1a2230', { alpha: 0.22, blurPx: 6 });
  };
  const paintRoof = (L) => (P) => { const { box } = P; feltBase(P, L.roof, 0.06); P.layer((g) => { g.fillStyle = P2.shade(L.roof, -0.2); for (let y = box.y0 + box.h * 0.2; y < box.y1; y += box.h * 0.3) D.rect(g, -box.w * 0.3, y, box.w * 0.6, box.h * 0.12, 0.05); }, P2.shade(L.roof, -0.2), { lip: 0.6 }); P.innerShade('#1a2230', { alpha: 0.2, blurPx: 6 }); };
  const paintBogie = (P) => { feltBase(P, '#2e3034', 0.08); P.innerShade('#000', { alpha: 0.3, blurPx: 4 }); };
  const pantoPts = P2.fromDrawing((g) => { D.poly(g, [[-0.9, 0], [-0.8, 0], [0, 0.9], [0.8, 0], [0.9, 0], [0.05, 1.0], [-0.05, 1.0]]); D.rect(g, -0.7, 0.92, 1.4, 0.1); }, { w: 2.0, h: 1.2, name: 'pantograph' });
  function car(L, seed, { lead = false, panto = false } = {}) {
    const G = new H.THREE.Group(), side = paintSide(L, { lead });
    G.add(standing(plan(CAR_W, CAR_L), CAR_H, { wall: [paintEnd(L, { cab: lead && !L.nose }), side, paintEnd(L), side], roof: paintRoof(L) }, seed, { y: BODY_Y, z: CAR_L / 2 }));
    if (lead && L.nose) {                                                        // the express's long raked nose: a lower bonnet ahead of a sloped cab
      G.add(standing(plan(CAR_W, 1.8), CAR_H * 0.55, { wall: [paintEnd(L, { cab: false }), side, paintEnd(L), side], roof: (P) => { const { box } = P; feltBase(P, L.body, 0.05); P.layer((g) => { g.fillStyle = '#1e2630'; D.rect(g, box.x0 + box.w * 0.1, box.y0 + box.h * 0.1, box.w * 0.8, box.h * 0.45, 0.08); }, '#1e2630', { lip: 0.8 }); P.layer((g) => { g.fillStyle = L.stripe; g.fillRect(box.x0 - 1, box.y1 - box.h * 0.2, box.w + 2, box.h * 0.12); }, L.stripe, { lip: 0.6 }); } }, seed + 7, { y: BODY_Y, z: CAR_L / 2 + 1.8 }));
      G.add(card(P2.fromDrawing((g) => D.rect(g, -CAR_W / 2, 0, CAR_W, CAR_H * 0.45, 0.1), { w: CAR_W + 0.2, h: CAR_H * 0.5, name: 'cab glass' }), paintEnd(L, { cab: true }), seed + 8, { y: BODY_Y + CAR_H * 0.55, z: CAR_L / 2 + 0.6, rx: -0.6 }));
      G.add(card(P2.fromDrawing((g) => D.rect(g, -CAR_W / 2, 0, CAR_W, CAR_H * 0.55, 0.1), { w: CAR_W + 0.2, h: CAR_H * 0.6, name: 'nose face' }), paintEnd(L, { cab: true }), seed + 9, { y: BODY_Y, z: CAR_L / 2 + 1.82 }));
    }
    for (const z of [CAR_L * 0.18, CAR_L * 0.82]) G.add(standing(plan(CAR_W - 0.3, 1.4), BODY_Y, { wall: paintBogie, roof: paintBogie }, seed + 3, { z: z + 0.7 }));
    if (panto) G.add(card(pantoPts, (P) => { feltBase(P, '#5a5e62', 0.08); }, seed + 5, { y: BODY_Y + CAR_H, z: CAR_L * 0.3, ry: Math.PI / 2 }));
    return G;
  }
  // a train of `cars` behind the lead car; the lead's nose points +z (along the line), the rest trail behind
  function emu(engineZ, { livery = 'express', cars = 4 } = {}) {
    const L = LIVERY[livery]; let lead = null;
    for (let k = 0; k < cars; k++) { const G = car(L, 5200 + k * 97, { lead: k === 0, panto: k === 1 });
      if (k > 0) G.rotation.y = 0;
      const h = K.placeOnLine(G, engineZ - (CAR_L + GAP) * k - CAR_L / 2, { height: 4 }); if (!lead) lead = G; }
    return lead;
  }

  // ---- the overhead line: a slim steel mast every few units with its arm out over the track and the wire ------------
  const mastPts = (arm) => P2.fromDrawing((g) => { D.rect(g, -0.09, 0, 0.18, 5.4); D.rect(g, -0.09, 5.0, arm + 0.1, 0.12); D.poly(g, [[0, 4.4], [0.12, 4.4], [arm, 5.05], [arm - 0.12, 5.05]]); D.rect(g, arm - 0.04, 4.6, 0.08, 0.5); }, { w: arm * 2 + 0.6, h: 5.8, name: 'catenary mast' });
  const paintMast = (P) => { feltBase(P, '#8a9096', 0.08); P.innerShade('#1a1e22', { alpha: 0.24, blurPx: 4 }); };
  function catenary({ z0 = -80, z1 = 60, every = 9, side = 1, off = 2.6, skip = () => false } = {}) {
    const mats = H.printed(mastPts(off), paintMast, { res: 0.8 });
    for (let z = z0; z < z1; z += every) { if (skip(z)) continue; const [x, zz] = tPt(z, side * off), yaw = tDir(z) + (side > 0 ? -Math.PI / 2 : Math.PI / 2);
      const h = popup(mastPts(off), null, { materials: mats, x, z: zz, yaw, solid: 0 }); h.group.position.y += elev(z); K.STANDING.push(h); }
    // the contact wire itself: thin dark lines strung above the track
    const geo = new H.THREE.CylinderGeometry(0.025, 0.025, 1, 4), mat = new H.THREE.MeshStandardMaterial({ color: '#2a2e32', roughness: 0.8 });
    for (let z = z0; z < z1; z += 2) { const a = new H.THREE.Vector3(tX(z), elev(z) + BODY_Y + CAR_H + 1.25, z), b = new H.THREE.Vector3(tX(z + 2), elev(z + 2) + BODY_Y + CAR_H + 1.25, z + 2);
      const m = new H.THREE.Mesh(geo, mat); m.position.copy(a).add(b).multiplyScalar(0.5); m.scale.set(1, a.distanceTo(b), 1); m.quaternion.setFromUnitVectors(new H.THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); H.scene.add(m); }
  }

  // ---- the station name board, Japanese style: white, the name big in kanji, kana above, romaji below ----------------
  function jpSign(name, kana, latin, x, z, { yaw = 0, scale = 1, seed = 9300, post = 2.0, stripe = '#2f6a3a' } = {}) {
    const W = 4.8, Hb = 1.9;
    const pts = P2.fromDrawing((g) => { D.rect(g, -W / 2 + 0.35, 0, 0.18, post + 0.2); D.rect(g, W / 2 - 0.53, 0, 0.18, post + 0.2); D.rect(g, -W / 2, post, W, Hb, 0.06); }, { w: W + 0.4, h: post + Hb + 0.3, name: 'station board' });
    const paint = (P) => { const { box } = P, by0 = box.y0 + post;
      feltBase(P, '#6a6e72', 0.1);
      P.layer((g) => { g.fillStyle = '#fbfaf6'; D.rect(g, -W / 2 + 0.05, by0 + 0.05, W - 0.1, Hb - 0.1, 0.05); }, '#fbfaf6', { lip: 1 });
      P.layer((g) => { g.fillStyle = stripe; g.fillRect(-W / 2 + 0.05, by0 + 0.42, W - 0.1, 0.14); }, stripe, { lip: 0.6 });   // the line colour band
      P.draw((g) => { text(g, kana, 0, by0 + Hb - 0.3, 0.3, '#3a3a3e'); text(g, name, 0, by0 + 1.0, 0.68, '#1e1e22'); text(g, latin, 0, by0 + 0.24, 0.22, '#3a3a3e', `bold 0.22px sans-serif`); });
      P.innerShade('#22262a', { alpha: 0.24, blurPx: 5 }); };
    const h = popup(pts, paint, { x, z, yaw, scale, seed }); K.STANDING.push(h); return h;
  }

  // ---- furniture -----------------------------------------------------------------------------------------------------
  const paintKawara = (P) => { const { box } = P; feltBase(P, JC.kawara, 0.1); P.layer((g) => { g.fillStyle = JC.kawaraHi; for (let x = box.x0; x < box.x1; x += box.w * 0.035) g.fillRect(x, box.y0 - 1, box.w * 0.012, box.h + 2); }, JC.kawaraHi, { lip: 0.5 }); P.innerShade('#14181c', { alpha: 0.3, blurPx: 7 }); };
  const paintMachiya = (seed) => (P) => { const { box } = P, q = P2.rng(seed), wood = q() < 0.5;
    feltBase(P, wood ? '#8a6040' : JC.plaster, 0.08);
    P.layer((g) => { g.fillStyle = JC.woodDeep; for (let x = box.x0 + box.w * 0.08; x < box.x1 - box.w * 0.05; x += box.w * 0.035) g.fillRect(x, box.y0 + box.h * 0.12, box.w * 0.012, box.h * 0.5); }, JC.woodDeep, { lip: 0.5 });   // the lattice 格子
    P.layer((g) => { g.fillStyle = '#3a3a3e'; g.fillRect(box.x0 - 1, box.y0 + box.h * 0.66, box.w + 2, box.h * 0.06); }, '#3a3a3e', { lip: 0.5 });   // the eave line
    P.layer((g) => { g.fillStyle = '#e8e0cc'; D.rect(g, box.x0 + box.w * 0.6, box.y0 + box.h * 0.76, box.w * 0.25, box.h * 0.14, 0.03); }, '#e8e0cc', { lip: 0.5 });   // a mushiko window above
    if (q() < 0.4) P.layer((g) => { g.fillStyle = '#2e3a5a'; g.fillRect(box.x0 + box.w * 0.15, box.y0 + box.h * 0.4, box.w * 0.18, box.h * 0.26); }, '#2e3a5a', { lip: 0.5 });   // a noren curtain
    P.innerShade('#22180e', { alpha: 0.28, blurPx: 7 }); };
  function house(seed = 6100, { w = 5, d = 4, wallH = 2.8, roofH = 1.3 } = {}) {
    return boxFold({ w, d, wallH, roofH, overhang: 0.35, paper: H.paper, seed, paints: { front: paintMachiya(seed), gable: paintMachiya(seed + 1), roof: paintKawara }, print: { pxPerUnit: 40 } });
  }
  // a block of the modern city: windows in rows
  const paintTower = (col, seed) => (P) => { const { box } = P; feltBase(P, col, 0.08);
    P.layer((g) => { g.fillStyle = '#4a5866'; const r = P2.rng(seed); for (let y = box.y0 + 0.6; y < box.y1 - 0.5; y += 1.1) for (let x = box.x0 + 0.35; x < box.x1 - 0.5; x += 0.9) if (r() < 0.88) D.rect(g, x, y, 0.55, 0.6, 0.03); }, '#4a5866', { lip: 0.6 });
    P.innerShade('#22262a', { alpha: 0.26, blurPx: 7 }); };
  const roofFlat = (P) => { feltBase(P, '#a8a49a', 0.06); P.innerShade('#22262a', { alpha: 0.2, blurPx: 6 }); };
  function block(seed, { w = 4, d = 4, h = 8, col = '#d8d2c6' } = {}) { const G = new H.THREE.Group(); G.add(standing(plan(w, d), h, { wall: paintTower(col, seed), roof: roofFlat }, seed)); return G; }

  // the torii: two round posts, the upper lintel with its upswept ends, the tie beam below
  const toriiPts = (w = 4, h = 4.4) => P2.fromDrawing((g) => {
    for (const s of [-1, 1]) D.poly(g, [[s * w * 0.36 - 0.18, 0], [s * w * 0.36 + 0.18, 0], [s * w * 0.34 + 0.15, h * 0.86], [s * w * 0.34 - 0.15, h * 0.86]]);
    D.rect(g, -w * 0.46, h * 0.68, w * 0.92, h * 0.07);
    D.poly(g, [[-w * 0.6, h * 0.93], [-w * 0.5, h * 0.86], [w * 0.5, h * 0.86], [w * 0.6, h * 0.93], [w * 0.62, h * 1.0], [w * 0.3, h * 0.96], [-w * 0.3, h * 0.96], [-w * 0.62, h * 1.0]]);
    D.rect(g, -0.12, h * 0.75, 0.24, h * 0.12);
  }, { w: w * 1.35, h: h * 1.05, name: 'torii' });
  const paintTorii = (P) => { const { box } = P; feltBase(P, JC.vermilion, 0.1); P.layer((g) => { g.fillStyle = '#1e1e22'; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.08 + 1); g.fillRect(box.x0 - 1, box.y1 - box.h * 0.06, box.w + 2, box.h * 0.06 + 1); }, '#1e1e22', { lip: 0.6 }); P.innerShade(JC.vermDeep, { alpha: 0.32, blurPx: 6 }); };

  // the pagoda: n storeys, each a square body under a wide tiled roof, smaller as it rises, a bronze spire on top
  function pagoda(seed, { n = 5, base = 4.4, storey = 1.9, body = JC.vermilion, roof = '#3e4248' } = {}) {
    const G = new H.THREE.Group(); let y = 0;
    const paintBody = (P) => { const { box } = P; feltBase(P, body, 0.08); P.layer((g) => { g.fillStyle = '#f0e6cc'; g.fillRect(box.x0 + box.w * 0.18, box.y0 + box.h * 0.2, box.w * 0.64, box.h * 0.5); }, '#f0e6cc', { lip: 0.6 }); P.layer((g) => { g.fillStyle = P2.shade(body, -0.3); for (const t of [0.18, 0.5, 0.82]) g.fillRect(box.x0 + box.w * t - box.w * 0.02, box.y0, box.w * 0.04, box.h); }, P2.shade(body, -0.3), { lip: 0.5 }); P.innerShade('#1a0c08', { alpha: 0.3, blurPx: 6 }); };
    const paintR = (P) => { feltBase(P, roof, 0.1); P.layer((g) => { g.fillStyle = P2.shade(roof, 0.18); for (let x = P.box.x0; x < P.box.x1; x += P.box.w * 0.04) g.fillRect(x, P.box.y0 - 1, P.box.w * 0.014, P.box.h + 2); }, P2.shade(roof, 0.18), { lip: 0.5 }); P.innerShade('#0e1012', { alpha: 0.3, blurPx: 6 }); };
    G.add(standing(plan(base * 1.15, base * 1.15), 0.6, { wall: (P) => feltBase(P, '#c8c0b0', 0.06), roof: (P) => feltBase(P, '#b8b0a0', 0.06) }, seed));
    y = 0.6;
    for (let i = 0; i < n; i++) { const w = base * (1 - i * 0.09);
      G.add(standing(plan(w, w), storey, { wall: paintBody, roof: paintBody }, seed + 10 + i, { y }));
      G.add(standing(plan(w * 1.75, w * 1.75), 0.35, { wall: paintR, roof: paintR }, seed + 30 + i, { y: y + storey, roof: 'pyramid', roofH: w * 0.42 }));
      y += storey + 0.35; }
    G.add(standing(P2.shape.ngon(8, 0.12), base * 1.2, { wall: (P) => feltBase(P, '#6a5a3a', 0.08), roof: (P) => feltBase(P, '#6a5a3a', 0.08) }, seed + 60, { y }));   // the sōrin spire
    for (let k = 0; k < 6; k++) G.add(standing(P2.shape.ngon(8, 0.32), 0.07, { wall: (P) => feltBase(P, '#8a7848', 0.08), roof: (P) => feltBase(P, '#8a7848', 0.08) }, seed + 61, { y: y + 0.6 + k * 0.42 }));
    return { node: G, height: y + base * 1.2 };
  }

  // trees: maples in autumn, cherry in blossom, pines; round canopies on a short trunk
  const roundTree = (cols, seedBase) => (i) => { const r = P2.rng(seedBase + i), h = 4.5 + i * 0.7, w = h * 0.95, leaf = cols[i % cols.length];
    return [P2.roughen(P2.shape.radial(r, { cy: h * 0.6, rx: w / 2, ry: h * 0.4, lobes: 11, depth: 0.18, stalk: { w: w * 0.08, base: 0 } }), r),
      (P) => { const { box } = P; feltBase(P, leaf, 0.12);
        P.layer((g) => { g.fillStyle = '#4e3a2a'; g.fillRect(-box.w * 0.04, box.y0 - 1, box.w * 0.08, box.h * 0.24); }, '#4e3a2a', { lip: 0.6 });
        P.layer((g) => { g.fillStyle = P2.shade(leaf, 0.16); const q = P2.rng(seedBase + 50 + i); for (let k = 0; k < 16; k++) { g.beginPath(); g.arc(box.x0 + box.w * (0.15 + q() * 0.7), box.y0 + box.h * (0.4 + q() * 0.5), box.w * 0.06, 0, 7); g.fill(); } }, P2.shade(leaf, 0.16), { lip: 0.7 });
        P.innerShade(P2.shade(leaf, -0.6), { alpha: 0.3, blurPx: 8 }); }]; };
  const maple = roundTree([JC.maple, JC.mapleB, JC.mapleC], 400);
  const sakura = roundTree([JC.sakura, JC.sakuraB, '#f6d0d8'], 450);
  const greenTree = roundTree(['#6f8a4a', '#5a7a40', '#7f9a52'], 500);
  const ginkgo = roundTree(['#e8c040', '#dcb032', '#f0d258'], 550);
  // the Japanese black pine of temple grounds: a leaning trunk and flat, layered clouds of needles
  const pine = (i) => { const r = P2.rng(600 + i), h = 7 + i * 0.6, lean = (r() - 0.5) * 1.6;
    const pads = []; for (let k = 0; k < 5; k++) { const y = h * (0.42 + k * 0.13), x = lean * (y / h) + (k % 2 ? 1 : -1) * (0.8 + r() * 0.9); pads.push([x, y, 2.4 - k * 0.25 + r() * 0.5, 0.6 + r() * 0.15]); }
    const pts = P2.fromDrawing((g) => { D.poly(g, [[-0.22, 0], [0.22, 0], [lean + 0.1, h * 0.95], [lean - 0.1, h * 0.95]]); for (const [x, y, rx, ry] of pads) { D.ell(g, x, y, rx, ry); D.poly(g, [[lean * (y / h) - 0.06, y - 0.4], [lean * (y / h) + 0.06, y - 0.4], [x, y + 0.05], [x, y - 0.1]]); } }, { w: 12, h: h + 1.8, name: 'pine' });
    const paint = (P) => { const { box } = P; feltBase(P, JC.pine, 0.12);
      P.layer((g) => { g.fillStyle = '#6a4a32'; g.beginPath(); g.moveTo(-0.22, box.y0 - 1); g.lineTo(0.22, box.y0 - 1); g.lineTo(lean + 0.12, box.y0 + h * 0.95); g.lineTo(lean - 0.12, box.y0 + h * 0.95); g.fill(); }, '#4e3a2a', { lip: 0.5 });
      P.layer((g) => { g.fillStyle = JC.pine; for (const [x, y, rx, ry] of pads) { g.beginPath(); g.ellipse(x, box.y0 + y, rx, ry, 0, 0, 7); g.fill(); } g.fillStyle = '#5a7a4e'; for (const [x, y, rx, ry] of pads) { g.beginPath(); g.ellipse(x, box.y0 + y + ry * 0.35, rx * 0.8, ry * 0.4, 0, 0, 7); g.fill(); } }, '#2e4430', { lip: 0.6 });
      P.innerShade('#1a2a1a', { alpha: 0.3, blurPx: 6 }); };
    return [pts, paint]; };

  // the deer of Nara: a little brown card with a white-spotted back and a white tail
  const deerPts = (antlers) => P2.fromDrawing((g) => {
    D.ell(g, 0, 1.0, 0.66, 0.33);                                                    // the body, deep in the chest
    D.ell(g, 0.36, 1.04, 0.3, 0.32);                                                 // the shoulder
    for (const [x, w] of [[-0.5, 0.15], [-0.34, 0.13], [0.32, 0.13], [0.48, 0.15]]) D.poly(g, [[x - w / 2, 1.02], [x + w / 2, 1.02], [x + w * 0.24, 0], [x - w * 0.24, 0]]);   // legs, tapering
    D.poly(g, [[0.34, 1.12], [0.62, 1.0], [0.88, 1.5], [0.6, 1.6]]);                  // the neck
    D.ell(g, 0.82, 1.58, 0.19, 0.14); D.ell(g, 1.02, 1.5, 0.12, 0.08);               // head, muzzle
    D.poly(g, [[0.68, 1.66], [0.44, 1.82], [0.4, 1.76], [0.66, 1.6]]);               // the ears, out to the side
    D.poly(g, [[0.78, 1.7], [0.7, 1.92], [0.64, 1.88], [0.72, 1.66]]);
    D.ell(g, -0.66, 1.1, 0.08, 0.11);                                                // the tail
    if (antlers) { for (const [x0, lean] of [[0.8, 0.06], [0.86, 0.16]]) { D.poly(g, [[x0 - 0.03, 1.68], [x0 + 0.03, 1.68], [x0 - 0.06 + lean, 2.25], [x0 - 0.11 + lean, 2.25]]); D.poly(g, [[x0 - 0.06 + lean * 0.5, 1.92], [x0 - 0.03 + lean * 0.5, 1.95], [x0 + 0.16 + lean, 2.08], [x0 + 0.13 + lean, 2.11]]); } }
  }, { w: 2.5, h: 2.4, name: 'deer' });
  const paintDeer = (P) => { const { box } = P; feltBase(P, '#b8743c', 0.1);
    P.layer((g) => { g.fillStyle = '#d29a5c'; g.beginPath(); g.ellipse(0.05, box.y0 + 1.12, 0.6, 0.16, 0, 0, 7); g.fill(); }, '#d29a5c', { lip: 0.3 });   // the sunlit back
    P.layer((g) => { g.fillStyle = '#f4ead6'; const q = P2.rng(7); for (let k = 0; k < 26; k++) { const x = -0.55 + q() * 1.05; g.beginPath(); g.arc(x, box.y0 + 1.04 + q() * 0.2 - Math.abs(x) * 0.06, 0.028 + q() * 0.014, 0, 7); g.fill(); }
      g.beginPath(); g.ellipse(-0.6, box.y0 + 1.04, 0.1, 0.15, 0, 0, 7); g.fill();                         // the white rump
      g.beginPath(); g.ellipse(0, box.y0 + 0.74, 0.46, 0.08, 0, 0, 7); g.fill();                         // the pale belly
      g.beginPath(); g.ellipse(0.6, box.y0 + 1.78, 0.08, 0.03, 0.5, 0, 7); g.fill(); g.beginPath(); g.ellipse(1.0, box.y0 + 1.45, 0.08, 0.035, 0, 0, 7); g.fill(); }, '#f4ead6', { lip: 0.4 });
    P.layer((g) => { g.fillStyle = '#2a2018'; g.beginPath(); g.arc(1.11, box.y0 + 1.51, 0.04, 0, 7); g.fill(); g.beginPath(); g.arc(0.86, box.y0 + 1.6, 0.032, 0, 7); g.fill();
      g.strokeStyle = '#2a2018'; g.lineWidth = 0.025; g.beginPath(); g.arc(-0.6, box.y0 + 1.04, 0.12, 2.2, 4.4); g.stroke();
      for (const x of [-0.5, -0.34, 0.32, 0.48]) g.fillRect(x - 0.04, box.y0 - 1, 0.08, 1.07); }, '#2a2018', { lip: 0.3 });
    P.layer((g) => { g.fillStyle = '#c89a6a'; g.fillRect(0.55, box.y0 + 1.95, 0.5, 0.4); }, '#c89a6a', { lip: 0.2 });   // velvet antlers, if any
    P.innerShade('#3a2410', { alpha: 0.26, blurPx: 4 }); };

  // people: a little standing or sitting figure, front-on, coloured clothes, dark trousers, a face and dark hair
  const personPts = (sit = false) => P2.fromDrawing((g) => {
    if (!sit) { D.rect(g, -0.17, 0, 0.14, 0.82); D.rect(g, 0.03, 0, 0.14, 0.82); D.poly(g, [[-0.25, 0.78], [0.25, 0.78], [0.21, 1.42], [-0.21, 1.42]]); D.ell(g, 0, 1.58, 0.14, 0.16); }
    else { D.rect(g, -0.32, 0, 0.64, 0.3); D.poly(g, [[-0.25, 0.26], [0.25, 0.26], [0.21, 0.86], [-0.21, 0.86]]); D.ell(g, 0, 1.02, 0.14, 0.16); }
  }, { w: 0.8, h: sit ? 1.25 : 1.8, name: 'person' });
  const paintPerson = (col, sit = false, hair = '#2a2220') => (P) => { const { box } = P; feltBase(P, '#3a3a48', 0.08);
    P.layer((g) => { g.fillStyle = col; g.fillRect(box.x0 - 1, box.y0 + box.h * (sit ? 0.2 : 0.42), box.w + 2, box.h * (sit ? 0.52 : 0.38)); }, col, { lip: 0.5 });
    P.layer((g) => { g.fillStyle = '#ecc8a6'; g.fillRect(box.x0 - 1, box.y0 + box.h * (sit ? 0.72 : 0.8), box.w + 2, box.h * 0.3); g.fillStyle = hair; g.fillRect(box.x0 - 1, box.y0 + box.h * (sit ? 0.87 : 0.91), box.w + 2, box.h * 0.2); }, '#ecc8a6', { lip: 0.4 });
    P.innerShade('#1a1a22', { alpha: 0.2, blurPx: 4 }); };
  const CLOTHES = ['#d8402e', '#2e5a8a', '#f2ede2', '#e8a83a', '#6a8a4a', '#8a4a6a', '#3a3a48', '#c8ccd0'];
  function person(seed, { x, z, yaw = Math.PI, sit = false, scale = 1, y = 0 } = {}) {
    const r = P2.rng(seed), p = popup(personPts(sit), paintPerson(CLOTHES[Math.floor(r() * CLOTHES.length)], sit, r() < 0.2 ? '#6a4a30' : '#2a2220'), { x, z, yaw, scale, solid: 0.3, res: 0.8 });
    if (y) p.group.position.y += y; return p;
  }

  // ---- the airliner: a white twin-jet in a red-and-white style, red sharklets and a red sun on the tail, no airline's name ----
  function airliner(seed = 8800, { L = 16, R = 1.0, gear = true, tail = '#d8202a', finCol = '#f4f4f2' } = {}) {
    const G = new H.THREE.Group(), sec = (r) => P2.shape.ngon(14, r).map(([x, y]) => [x, y + r]), RED = tail;
    const paintFus = (P) => { const { box } = P; feltBase(P, '#f8f8f6', 0.04);   // a lying prism: across the print runs round the body, along it runs nose to tail
      P.layer((g) => { g.fillStyle = '#2e3a46'; for (const f of [0.255, 0.755]) for (let y = box.y0 + box.h * 0.12; y < box.y1 - box.h * 0.1; y += box.h * 0.028) g.fillRect(box.x0 + box.w * f, y, box.w * 0.014, box.h * 0.012); }, '#2e3a46', { lip: 0.3 });   // the cabin windows
      P.layer((g) => { g.fillStyle = '#c8ccd0'; for (const f of [0.03, 0.47, 0.53, 0.97]) g.fillRect(box.x0 + box.w * f, box.y0, box.w * 0.006, box.h); }, '#c8ccd0', { lip: 0.3 });
      P.innerShade('#22303a', { alpha: 0.18, blurPx: 6 }); };
    const white = (P) => { feltBase(P, '#f4f4f2', 0.05); P.innerShade('#22303a', { alpha: 0.18, blurPx: 5 }); };
    const red = (P) => { feltBase(P, RED, 0.06); P.innerShade('#5a0a0e', { alpha: 0.25, blurPx: 4 }); };
    const dark = (P) => { feltBase(P, '#2a3038', 0.06); };
    G.add(K.lying(sec(R), L, { wall: paintFus, roof: white }, seed, { y: 0, z: -L / 2 }));
    G.add(K.lying(sec(R * 0.72), 1.4, { wall: white, roof: white }, seed + 1, { y: R * 0.28, z: L / 2 }));   // the nose, tapering
    G.add(K.lying(sec(R * 0.4), 0.8, { wall: white, roof: white }, seed + 2, { y: R * 0.6, z: L / 2 + 1.4 }));
    G.add(card(P2.fromDrawing((g) => D.rect(g, -0.5 * R, 0, 1.0 * R, 0.22 * R), { w: 1.1 * R, h: 0.3 * R, name: 'cockpit' }), dark, seed + 9, { y: R * 1.35, z: L / 2 + 1.0, rx: -0.5 }));   // the cockpit windows
    G.add(K.lying(sec(R * 0.6), 2.2, { wall: white, roof: white }, seed + 3, { y: R * 0.55, z: -L / 2 - 2.2 }));   // the tail cone
    const wingP = (P) => { const { box } = P; white(P); P.layer((g) => { g.fillStyle = RED; g.fillRect(box.x0 - 1, box.y0 - 1, box.w * 0.035 + 1, box.h + 2); g.fillRect(box.x1 - box.w * 0.035, box.y0 - 1, box.w * 0.035 + 1, box.h + 2); }, RED, { lip: 0.5 }); };
    const wing = P2.fromDrawing((g) => D.poly(g, [[-0.1, 0], [0.1, 0], [7.6, 4.0], [7.6, 4.8], [6.8, 4.8], [0.1, 3.4], [-0.1, 3.4], [-6.8, 4.8], [-7.6, 4.8], [-7.6, 4.0]]), { w: 15.8, h: 5.0, name: 'wings' });
    G.add(card(wing, wingP, seed + 4, { y: R * 0.55, z: 2.1, rx: -Math.PI / 2 }));
    const sharklet = P2.fromDrawing((g) => D.poly(g, [[-0.5, 0], [0.4, 0], [0.9, 1.3], [0.55, 1.3]]), { w: 2.0, h: 1.5, name: 'sharklet' });
    for (const sx of [-1, 1]) G.add(card(sharklet, (P) => { const { box } = P; white(P); P.layer((g) => { const gr = g.createLinearGradient(0, box.y0, 0, box.y1); gr.addColorStop(0, 'rgba(216,32,42,0)'); gr.addColorStop(0.45, RED); gr.addColorStop(1, RED); g.fillStyle = gr; g.fillRect(box.x0 - 1, box.y0, box.w + 2, box.h + 1); }, RED, { lip: 0.4 }); }, seed + 10, { x: sx * 7.55, y: R * 0.55, z: 2.1 - 4.4, ry: Math.PI / 2 }));
    const tailplane = P2.fromDrawing((g) => D.poly(g, [[-0.1, 0], [0.1, 0], [3.0, 1.6], [3.0, 2.1], [0.1, 1.6], [-0.1, 1.6], [-3.0, 2.1], [-3.0, 1.6]]), { w: 6.4, h: 2.3, name: 'tailplane' });
    G.add(card(tailplane, white, seed + 5, { y: R * 1.1, z: -L / 2 - 0.6, rx: -Math.PI / 2 }));
    for (const sd of [1, -1]) {                                                           // one fin card per side, so each shows its red sun the right way round
      const fin = P2.fromDrawing((g) => D.poly(g, [[-1.8 * sd, 0], [0.6 * sd, 0], [1.8 * sd, 3.6], [0.8 * sd, 3.6]]), { w: 4.0, h: 3.8, name: 'fin' });
      G.add(card(fin, (P) => { feltBase(P, finCol, 0.05); P.innerShade('#22303a', { alpha: 0.18, blurPx: 5 }); P.layer((g) => { g.fillStyle = RED; g.beginPath(); g.arc(0.42 * sd, P.box.y0 + 1.9, 0.78, 0, 7); g.fill(); }, RED, { lip: 0.5 }); }, seed + 6 + (sd < 0 ? 30 : 0), { x: 0.03 * sd, y: R * 1.7, z: -L / 2 - 1.0, ry: sd * Math.PI / 2 }));
    }
    for (const sx of [-1, 1]) G.add(K.lying(sec(0.45), 1.8, { wall: (P) => { feltBase(P, '#f0f0ee', 0.05); P.layer((g) => { g.fillStyle = '#9aa0a6'; g.fillRect(P.box.x0 - 1, P.box.y1 - P.box.h * 0.08, P.box.w + 2, P.box.h * 0.08); }, '#9aa0a6', { lip: 0.4 }); }, roof: (P) => feltBase(P, '#2a2e32', 0.06) }, seed + 7, { x: sx * 3.0, y: -0.35, z: 0.4 }));   // the engines under the wings
    if (gear) {                                                                           // the undercarriage: struts and black tyres, down to y = -1.15 R
      const GH = 1.15 * R, strut = (P) => { feltBase(P, '#c8ccd0', 0.06); P.innerShade('#2a2e32', { alpha: 0.25, blurPx: 3 }); };
      const tyre = (P) => { const { box } = P; feltBase(P, '#22252a', 0.06); P.layer((g) => { g.fillStyle = '#9aa0a6'; g.beginPath(); g.arc((box.x0 + box.x1) / 2, (box.y0 + box.y1) / 2, Math.min(box.w, box.h) * 0.22, 0, 7); g.fill(); }, '#9aa0a6', { lip: 0.4 }); };
      const wheel = (x, z, r, s) => { const w = standing(P2.shape.ngon(14, r), 0.26 * R, { wall: tyre, roof: tyre }, s, { x: x + 0.13 * R, y: -GH + r, z }); w.rotation.z = Math.PI / 2; G.add(w); };
      for (const sx of [-1, 1]) { const x = sx * 1.25 * R, z = 1.0 * R;
        G.add(standing(plan(0.16 * R, 0.16 * R), GH, { wall: strut, roof: strut }, seed + 20, { x, y: -GH + 0.1, z }));
        for (const dz of [-0.36, 0.36]) for (const dx of [-0.17, 0.17]) wheel(x + dx * R, z + dz * R, 0.3 * R, seed + 21); }
      G.add(standing(plan(0.12 * R, 0.12 * R), GH, { wall: strut, roof: strut }, seed + 22, { y: -GH + 0.1, z: L / 2 - 1.6 * R }));
      for (const dx of [-0.15, 0.15]) wheel(dx * R, L / 2 - 1.6 * R, 0.22 * R, seed + 23);
    }
    return G;
  }

  return { ...K, JC, LIVERY, airliner, text, car, emu, CAR_L, catenary, jpSign, house, block, paintKawara, paintMachiya, paintTower, roofFlat, toriiPts, paintTorii, pagoda, maple, sakura, greenTree, ginkgo, pine, deerPts, paintDeer, personPts, paintPerson, person, CLOTHES };
}
