// rail-kit.js: the paper Shay engine, its cedar coaches, the train on a line, its trailing steam, and the station
// name board, shared by every stop of the Taiwan round-island film. Each scene creates its harness, its line
// (x(z) and its heading), then calls createRailKit(H, line) and uses what it returns.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

// the train's own colours: the same engine and coaches at every stop
export const TRAIN_C = {
  engine: '#2f3236', engineHi: '#4b4f55', engineDeep: '#1e2023', red: '#b8322a', gold: '#d9b24a', brass: '#c9b98a', lens: '#f4eccd',
  cedar: '#b5622e', cedarLight: '#c97a43', cedarDeep: '#8a4422', coachRoof: '#4a504b',
  green: '#6f8f52', greenLight: '#8aa865', greenDeep: '#4e7444', conifer: '#4f6b4a',
};

export function createRailKit(H, { x: tX, dir: tDir, colors = {}, elev = () => 0 }) {   // elev(z): the line's height (a viaduct, a ramp underground)
  const C = { ...TRAIN_C, ...colors };
  const D = P2.draw2, PX = 52;
  const popup = (pts, paint, o = {}) => H.popup(pts, paint, o);
  const feltBase = (P, c, k = 0.1) => { P.gradient(P2.shade(c, k), P2.shade(c, -k * 1.6), 0.45); P.felt(0.45); };
  const tPt = (z, side = 0) => { const y = tDir(z); return [tX(z) + side * Math.cos(y), z - side * Math.sin(y)]; };
  // a card in the part's own frame: outline pts in (x, y), facing +z, no fold (it floats on the group)
  const card = (pts, paint, seed, { x = 0, y = 0, z = 0, ry = 0, rx = 0, folds = [], holes = null, px = PX } = {}) => {
    const m = makeCard(pts, { paint, paper: H.paper, thickness: 0.06, edgeWidth: 0.05, pxPerUnit: px, seed, back: 'mirror', folds, holes });
    m.rotation.x = rx;
    m.position.set(x, y, z); m.rotation.y = ry; return m;
  };
  // a standing prism (any plan) with its base at y
  const standing = (plan, h, paints, seed, { x = 0, y = 0, z = 0, ry = 0, roof = 'flat', roofH = 1 } = {}) => {
    const n = prismFold(plan, { h, roof, roofH, paper: H.paper, seed, center: true, paints, print: { pxPerUnit: PX } });
    n.position.set(x, y, z); n.rotation.y = ry; return n;
  };
  // a LYING prism: its cross-section stands in the x-y plane on y = 0, its length runs along +z from z to z + len.
  // prismFold makes upright prisms: build one len tall, then turn it onto its side.
  const lying = (section, len, paints, seed, { x = 0, y = 0, z = 0 } = {}) => {
    const n = prismFold(section, { h: len, roof: 'flat', paper: H.paper, seed, center: false, paints, print: { pxPerUnit: PX } });
    const wrap = new H.THREE.Group(); wrap.add(n); n.rotation.x = Math.PI / 2;   // its height (y) now runs along +z
    wrap.position.set(x, y, z); return wrap;
  };
  const plan = (wid, len) => [[-wid / 2, 0], [wid / 2, 0], [wid / 2, -len], [-wid / 2, -len]];
  const disc = (r, n = 40, cy = r) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [Math.cos(a) * r, cy + Math.sin(a) * r]; });

  // ---- 5. the engine's prints ---------------------------------------------------------------------------------------
  const rivets = (P, region, { color = C.engineHi, size = 0.07, density = 0.9 } = {}) => P.marks('rivet', { color, alpha: 0.85, size, density, region, light: 'rgba(230,234,240,0.55)' });
  const paintIron = (base = C.engine) => (P) => {                       // plain plate iron: two tones, panel seams, rivets
    const { box } = P;
    feltBase(P, base, 0.12);
    P.marks('panel', { color: P2.shade(base, -0.35), alpha: 0.35, size: 0.5, light: 'rgba(200,206,214,0.35)' });
    rivets(P, { ...box, y0: box.y1 - box.h * 0.12 });
    P.innerShade(P2.shade(base, -0.6), { alpha: 0.32, blurPx: 7 });
  };
  const paintBoilerWall = (P) => {                                      // the boiler: bands round it at intervals
    const { box } = P;
    feltBase(P, C.engine, 0.12);
    P.layer((g) => { g.fillStyle = C.engineHi; for (const t of [0.12, 0.42, 0.72, 0.94]) g.fillRect(box.x0 - 1, box.y0 + box.h * t, box.w + 2, box.h * 0.035); }, C.engineHi, { lip: 1 });
    P.marks('rivet', { color: C.engineHi, alpha: 0.7, size: 0.05, density: 0.5, light: 'rgba(230,234,240,0.5)' });
    P.innerShade(C.engineDeep, { alpha: 0.3, blurPx: 7 });
  };
  const paintSmokeboxDoor = (num) => (P) => {                           // the round door, the hinge straps, the number disc
    const { box } = P, cx = 0, cy = (box.y0 + box.y1) / 2, R = box.h / 2;
    feltBase(P, C.engine, 0.14);
    P.layer((g) => { g.fillStyle = C.engineHi; g.beginPath(); g.arc(cx, cy, R * 0.86, 0, 7); g.fill(); }, C.engineHi, { lip: 1 });   // the door ring
    P.layer((g) => { g.fillStyle = C.engine; g.beginPath(); g.arc(cx, cy, R * 0.78, 0, 7); g.fill(); }, C.engine, { lip: 0.8 });     // the door
    P.layer((g) => { g.fillStyle = C.engineDeep; for (const s of [-1, 1]) g.fillRect(cx - R * 0.78, cy + s * R * 0.42 - R * 0.05, R * 1.25, R * 0.1); }, C.engineDeep, { lip: 0.8 });   // hinge straps
    P.layer((g) => { g.fillStyle = C.gold; g.beginPath(); g.arc(cx, cy, R * 0.36, 0, 7); g.fill(); }, C.gold, { lip: 1 });          // the number disc: gold rim
    P.layer((g) => { g.fillStyle = C.red; g.beginPath(); g.arc(cx, cy, R * 0.31, 0, 7); g.fill(); }, C.red, { lip: 0.8 });          // red field
    P.draw((g) => {                                                     // the number, gold, and the disc's inner ring
      g.strokeStyle = P2.rgba(C.gold, 0.85); g.lineWidth = Math.max(1.6 * P.px, R * 0.025); g.beginPath(); g.arc(cx, cy, R * 0.26, 0, 7); g.stroke();
      g.save(); g.translate(cx, cy); g.scale(1, -1);                     // print space is y-up: flip so the figures read upright
      g.fillStyle = C.gold; g.font = `bold ${R * 0.34}px Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(num, 0, R * 0.01);
      g.restore();
    });
    P.marks('rivet', { color: C.engineHi, alpha: 0.85, size: 0.045, density: 0.35, region: { ...box, x0: -R * 0.9, x1: R * 0.9 }, light: 'rgba(230,234,240,0.55)' });
    P.innerShade(C.engineDeep, { alpha: 0.32, blurPx: 7 });
  };
  const paintCab = (P) => {                                             // the cab side: a window, panel seams, rivet rows
    const { box } = P;
    feltBase(P, C.engine, 0.12);
    P.layer((g) => { g.fillStyle = C.engineHi; D.rect(g, box.x0 + box.w * 0.2, box.y0 + box.h * 0.5, box.w * 0.6, box.h * 0.32, box.w * 0.04); }, C.engineHi, { lip: 1 });   // the window frame
    P.layer((g) => { g.fillStyle = '#5d6b78'; D.rect(g, box.x0 + box.w * 0.25, box.y0 + box.h * 0.54, box.w * 0.5, box.h * 0.24, box.w * 0.03); }, '#5d6b78', { lip: 0.6 });  // glass, a sky reflection
    P.draw((g) => { g.fillStyle = P2.rgba('#dfe6ee', 0.55); D.rect(g, box.x0 + box.w * 0.29, box.y0 + box.h * 0.68, box.w * 0.16, box.h * 0.04, box.w * 0.01); });
    rivets(P, { ...box, y0: box.y0 + box.h * 0.06, y1: box.y0 + box.h * 0.12 });
    rivets(P, { ...box, y0: box.y1 - box.h * 0.1 });
    P.layer((g) => { g.fillStyle = C.engineHi; D.rect(g, box.x0 + box.w * 0.08, box.y0 + box.h * 0.16, box.w * 0.84, box.h * 0.27, box.w * 0.03); }, C.engineHi, { lip: 1 });   // the name plate, a step proud of the side
    P.draw((g) => {                                                     // TAIWAN, cut into the plate
      const cx = (box.x0 + box.x1) / 2, cy = box.y0 + box.h * 0.295, fs = box.h * 0.17;
      g.save(); g.translate(cx, cy); g.scale(1, -1);                     // print space is y-up: flip so the letters read upright
      g.font = `bold ${fs}px Georgia, 'Times New Roman', serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
      const fit = Math.min(1, (box.w * 0.74) / g.measureText('TAIWAN').width);   // never wider than the plate
      g.scale(fit, 1);
      g.fillStyle = P2.rgba('#c9ced6', 0.75); g.fillText('TAIWAN', fs * 0.05, fs * 0.05);   // the lit lower-right edge of each groove
      g.fillStyle = '#16171a'; g.fillText('TAIWAN', 0, 0);                                    // the groove itself
      g.restore();
    });
    P.marks('rivet', { color: C.engineHi, alpha: 0.85, size: 0.05, density: 0.3, region: { x0: box.x0 + box.w * 0.09, x1: box.x1 - box.w * 0.09, y0: box.y0 + box.h * 0.17, y1: box.y0 + box.h * 0.2 }, light: 'rgba(230,234,240,0.55)' });
    P.innerShade(C.engineDeep, { alpha: 0.32, blurPx: 7 });
  };
  const paintCoal = (P) => { const { box } = P; feltBase(P, '#26272a', 0.1); P.layer((g) => { g.fillStyle = '#3c3e43'; const q = P2.rng(5); for (let k = 0; k < 26; k++) { g.beginPath(); g.ellipse(box.x0 + box.w * q(), box.y0 + box.h * q(), box.w * 0.07, box.w * 0.05, q() * 3, 0, 7); g.fill(); } }, '#3c3e43', { lip: 1 }); P.innerShade('#0e0f10', { alpha: 0.3, blurPx: 6 }); };
  // the Shay's signature, down the right side: three vertical cylinders by the cab, rods, and the long drive shaft
  // with a bevel gear at every wheel. One card, cut to that profile, standing a hair off the boiler.
  const shayDrivePts = P2.fromDrawing((g) => {
    D.rect(g, -4.0, 0.25, 8.2, 0.34, 0.12);                                 // the drive shaft, the whole length
    for (const z of [-3.2, -1.6, 1.8, 3.4]) D.ell(g, z, 0.42, 0.36, 0.36);  // bevel gear discs at the four axles
    D.rect(g, -1.15, 0.3, 1.9, 2.15, 0.16);                                 // the cylinder block
    for (const z of [-0.85, -0.2, 0.45]) D.rect(g, z - 0.22, 2.3, 0.44, 0.35, 0.1);   // cylinder heads proud of it
  }, { w: 8.8, h: 2.9, name: 'shay drive' });
  const paintShayDrive = (P) => {
    const { box } = P;
    feltBase(P, C.engine, 0.12);
    P.layer((g) => { g.fillStyle = C.engineHi; for (const z of [-0.85, -0.2, 0.45]) D.rect(g, z - 0.2, box.y0 + 0.5, 0.4, 1.75, 0.08); }, C.engineHi, { lip: 1 });   // three cylinders
    P.layer((g) => { g.fillStyle = C.brass; for (const z of [-0.85, -0.2, 0.45]) D.rect(g, z - 0.14, box.y0 + 2.3, 0.28, 0.3, 0.06); }, C.brass, { lip: 1 });   // brass caps
    P.layer((g) => { g.fillStyle = '#7d8187'; D.rect(g, box.x0 + 0.1, box.y0 + 0.18, box.w - 0.2, 0.18, 0.06); }, '#7d8187', { lip: 1 });   // the polished shaft
    P.layer((g) => { g.fillStyle = C.engineDeep; for (const z of [-3.2, -1.6, 1.8, 3.4]) { g.beginPath(); g.arc(z, box.y0 + 0.32, 0.3, 0, 7); g.fill(); } }, C.engineDeep, { lip: 0.8 });
    P.draw((g) => {                                                     // gear teeth and the rods to the crankshaft
      g.fillStyle = P2.rgba('#9aa0a7', 0.85);
      for (const z of [-3.2, -1.6, 1.8, 3.4]) for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; g.beginPath(); g.arc(z + Math.cos(a) * 0.27, box.y0 + 0.32 + Math.sin(a) * 0.27, 0.045, 0, 7); g.fill(); }
      g.strokeStyle = P2.rgba('#9aa0a7', 0.9); g.lineWidth = Math.max(1.6 * P.px, 0.07);
      for (const z of [-0.85, -0.2, 0.45]) { g.beginPath(); g.moveTo(z, box.y0 + 0.55); g.lineTo(z + 0.15, box.y0 + 0.3); g.stroke(); }
    });
    P.innerShade(C.engineDeep, { alpha: 0.32, blurPx: 7 });
  };
  const paintTruck = (P) => {                                           // a geared truck's side: two wheels, a frame, springs
    const { box } = P;
    feltBase(P, C.engineDeep, 0.12);
    P.layer((g) => { g.fillStyle = C.engine; for (const t of [0.27, 0.73]) { g.beginPath(); g.arc(box.x0 + box.w * t, box.y0 + box.h * 0.45, box.h * 0.42, 0, 7); g.fill(); } }, C.engine, { lip: 1 });   // the wheels
    P.layer((g) => { g.fillStyle = C.engineHi; for (const t of [0.27, 0.73]) { g.beginPath(); g.arc(box.x0 + box.w * t, box.y0 + box.h * 0.45, box.h * 0.12, 0, 7); g.fill(); } g.fillRect(box.x0 + box.w * 0.15, box.y0 + box.h * 0.66, box.w * 0.7, box.h * 0.12); }, C.engineHi, { lip: 1 });   // hubs, frame bar
    P.draw((g) => { g.strokeStyle = P2.rgba('#8d9298', 0.85); g.lineWidth = Math.max(1.6 * P.px, box.h * 0.05); for (const t of [0.45, 0.55]) { g.beginPath(); g.moveTo(box.x0 + box.w * t, box.y0 + box.h * 0.66); for (let k = 1; k <= 4; k++) g.lineTo(box.x0 + box.w * t + (k % 2 ? 1 : -1) * box.w * 0.02, box.y0 + box.h * (0.66 + k * 0.07)); g.stroke(); } });   // leaf springs
    P.innerShade('#0c0d0e', { alpha: 0.32, blurPx: 6 });
  };
  const paintBeam = (P) => {                                            // the front beam: rivet rows, coupler, chain, red hose
    const { box } = P, cx = (box.x0 + box.x1) / 2;
    feltBase(P, C.engine, 0.12);
    rivets(P, { ...box, y0: box.y1 - box.h * 0.22 }, { size: 0.09 });
    rivets(P, { ...box, y1: box.y0 + box.h * 0.22 }, { size: 0.09 });
    P.layer((g) => { g.fillStyle = C.engineDeep; D.rect(g, cx - box.w * 0.12, box.y0 + box.h * 0.12, box.w * 0.24, box.h * 0.5, box.w * 0.02); }, C.engineDeep, { lip: 1 });   // the coupler pocket
    P.layer((g) => { g.fillStyle = C.red; D.rect(g, box.x0 + box.w * 0.74, box.y0 + box.h * 0.35, box.w * 0.06, box.h * 0.32, box.w * 0.02); }, C.red, { lip: 0.8 });   // the air-hose cock
    P.draw((g) => { g.strokeStyle = P2.rgba('#9aa0a7', 0.85); g.lineWidth = Math.max(1.6 * P.px, box.h * 0.06); g.setLineDash([box.h * 0.08, box.h * 0.05]); g.beginPath(); g.moveTo(cx + box.w * 0.14, box.y0 + box.h * 0.55); g.quadraticCurveTo(cx + box.w * 0.24, box.y0 + box.h * 0.05, cx + box.w * 0.32, box.y0 + box.h * 0.45); g.stroke(); g.setLineDash([]); });   // the chain
    P.innerShade(C.engineDeep, { alpha: 0.32, blurPx: 6 });
  };

  // ---- 6. the engine: one group, every part placed in its own frame (x across, y up, z forward) -----------------
  function engine(num = '21') {
    const G = new H.THREE.Group(), s = 4100;
    // facing +z, the engine's own left is +x: the Shay's boiler sits a little to the left, its drive on the right
    const DECK_Y = 1.25, BOILER_R = 1.0, BOILER_X = 0.22, BOILER_Z0 = -0.5, BOILER_LEN = 4.9;
    // the two geared trucks under it, and the footplate on them
    for (const [tz, k] of [[2.6, 0], [-2.5, 1]]) G.add(standing(plan(2.3, 2.6), 1.05, { wall: [paintIron(C.engineDeep), paintTruck, paintIron(C.engineDeep), paintTruck], roof: paintIron(C.engineDeep) }, s + k * 7, { z: tz, y: 0.15 }));
    G.add(standing(plan(2.7, 9.2), 0.32, { wall: paintIron(C.engineDeep), roof: paintIron() }, s + 20, { y: DECK_Y - 0.32, z: 0.05 }));
    // the boiler, lying along z, a little off-centre to the left (the Shay's offset boiler)
    const section = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2; return [Math.cos(a) * BOILER_R, Math.sin(a) * BOILER_R]; });
    G.add(lying(section, BOILER_LEN, { wall: paintBoilerWall, roof: paintIron() }, s + 30, { x: BOILER_X, y: DECK_Y, z: BOILER_Z0 }));
    // the smokebox front: a ring of plate and the door with its number disc, facing forward at the boiler's end
    const fz = BOILER_Z0 + BOILER_LEN + 0.04;
    G.add(card(disc(BOILER_R * 1.06), paintIron(), s + 40, { x: BOILER_X, y: DECK_Y - 0.08, z: fz }));
    G.add(card(disc(BOILER_R * 0.92), paintSmokeboxDoor(num), s + 41, { x: BOILER_X, y: DECK_Y + 0.06, z: fz + 0.07 }));
    // the stack: a tall column with a wider flared lip on top (a stepped flare reads as a flare in card)
    const top = DECK_Y + BOILER_R * 2;
    const paintSoot = (P) => { const { box } = P, R = Math.min(box.w, box.h) / 2; feltBase(P, C.engineHi, 0.1); P.layer((g) => { g.fillStyle = '#121314'; g.beginPath(); g.arc(0, 0, R * 0.72, 0, 7); g.fill(); }, '#121314', { lip: 0.6 }); P.innerShade('#0a0a0b', { alpha: 0.3, blurPx: 5 }); };
    let sy = top - 0.15;                                                  // the column, then the flare in widening steps
    for (const [r, h, k] of [[0.38, 1.15, 0], [0.45, 0.2, 1], [0.53, 0.2, 2], [0.61, 0.2, 3], [0.68, 0.1, 4]]) {
      G.add(standing(P2.shape.ngon(14, r), h, { wall: k === 0 ? paintBoilerWall : paintIron(k === 4 ? C.engineHi : C.engine), roof: paintSoot }, s + 50 + k, { x: BOILER_X, y: sy, z: fz - 0.95 }));
      sy += h;
    }
    const stackTop = new H.THREE.Object3D(); stackTop.position.set(BOILER_X, sy + 0.1, fz - 0.95); G.add(stackTop); G.userData.stackTop = stackTop;
    // the headlamp on top of the smokebox, its lens a pale card that glows a little
    G.add(standing(plan(0.55, 0.5), 0.5, { wall: paintIron(), roof: paintIron(C.engineHi) }, s + 60, { x: BOILER_X, y: top - 0.08, z: fz - 0.05 }));
    G.add(card(disc(0.17), (P) => { feltBase(P, C.lens, 0.06); P.layer((g) => { g.fillStyle = '#fff8e4'; g.beginPath(); g.arc(0, 0.17, 0.09, 0, 7); g.fill(); }, '#fff8e4', { lip: 0.6 }); P.glow((g) => { g.beginPath(); g.arc(0, 0.17, 0.12, 0, 7); g.fill(); }); }, s + 61, { x: BOILER_X, y: top + 0.06, z: fz + 0.22 }));
    G.add(card(disc(0.25), paintIron(C.brass), s + 62, { x: BOILER_X, y: top - 0.03, z: fz + 0.2 }));
    // two domes on the boiler top
    for (const [dz, r, k] of [[1.9, 0.42, 0], [0.5, 0.36, 1]]) G.add(standing(P2.shape.ngon(12, r), 0.45, { wall: paintBoilerWall, roof: paintIron(C.engineHi) }, s + 70 + k, { x: BOILER_X, y: top - 0.1, z: BOILER_Z0 + dz }));
    // the cab behind the boiler, its roof overhanging, and the coal bunker behind that
    G.add(standing(plan(2.7, 2.4), 2.55, { wall: [paintIron(), paintCab, paintIron(), paintCab], roof: paintIron() }, s + 80, { y: DECK_Y, z: BOILER_Z0 - 1.2 }));
    const cabArch = [[-1.55, 0], [1.55, 0], ...Array.from({ length: 9 }, (_, i) => { const a = (i + 1) / 10 * Math.PI; return [Math.cos(a) * 1.55, Math.sin(a) * 0.42]; })];
    G.add(lying(cabArch, 2.9, { wall: paintIron(C.engineHi), roof: paintIron(C.engineHi) }, s + 81, { y: DECK_Y + 2.55, z: BOILER_Z0 - 1.2 - 1.45 }));
    G.add(standing(plan(2.45, 1.7), 1.45, { wall: paintIron(), roof: paintCoal }, s + 90, { y: DECK_Y, z: BOILER_Z0 - 3.3 }));
    // the Shay drive down the right side: a card along z, facing +x, standing a hair outside the trucks
    const drive = card(shayDrivePts, paintShayDrive, s + 100, { x: -1.42, y: 0.2, z: 0.6, ry: -Math.PI / 2 });   // the engine's right: -x
    G.add(drive);
    // the front beam across the nose, under the smokebox
    G.add(card(P2.shape.roundedRect(2.9, 0.8, 0.06).map(([x, y]) => [x, y + 0.4]), paintBeam, s + 110, { y: 0.55, z: 4.65 }));
    return G;
  }

  // ---- 7. the cedar coach ------------------------------------------------------------------------------------------
  const paintCedarSide = (P) => {                                       // varnished planks, a window row, a belt rail
    const { box } = P;
    feltBase(P, C.cedar, 0.1);
    P.layer((g) => { const q = P2.rng(17); for (let x = box.x0; x < box.x1; x += box.h * 0.13) { g.fillStyle = [C.cedarLight, C.cedar, P2.shade(C.cedar, -0.08)][Math.floor(q() * 3)]; g.fillRect(x, box.y0 - 1, box.h * 0.12, box.h + 2); } }, C.cedarLight, { lip: 0.5, shadow: 0.5 });   // vertical planks, three tones
    P.layer((g) => { g.fillStyle = C.cedarDeep; g.fillRect(box.x0 - 1, box.y0 + box.h * 0.46, box.w + 2, box.h * 0.06); g.fillRect(box.x0 - 1, box.y1 - box.h * 0.08, box.w + 2, box.h * 0.08); }, C.cedarDeep, { lip: 1 });   // belt rail and cornice
    P.layer((g) => {                                                    // the window openings: dark, with a cedar mullion between
      g.fillStyle = '#2a2420';
      const n = Math.max(3, Math.round(box.w / (box.h * 0.36)));
      for (let i = 0; i < n; i++) D.rect(g, box.x0 + box.w * (i + 0.12) / n, box.y0 + box.h * 0.56, box.w * 0.76 / n, box.h * 0.3, box.h * 0.03);
    }, '#2a2420', { lip: 0.7 });
    P.draw((g) => { g.strokeStyle = P2.rgba('#e9c79a', 0.5); g.lineWidth = Math.max(1.6 * P.px, box.h * 0.012); const q = P2.rng(23); for (let k = 0; k < 18; k++) { const x = box.x0 + box.w * q(), y = box.y0 + box.h * q() * 0.44; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + box.h * 0.05, y + box.h * 0.06, x, y + box.h * 0.12); g.stroke(); } });   // grain
    P.innerShade(P2.shade(C.cedar, -0.6), { alpha: 0.3, blurPx: 8 });
  };
  const paintCedarEnd = (P) => { const { box } = P; feltBase(P, C.cedar, 0.1); P.layer((g) => { g.fillStyle = '#2a2420'; D.rect(g, box.x0 + box.w * 0.3, box.y0 + box.h * 0.1, box.w * 0.4, box.h * 0.72, box.w * 0.04); }, '#2a2420', { lip: 0.8 }); P.layer((g) => { g.fillStyle = C.cedarDeep; g.fillRect(box.x0 - 1, box.y1 - box.h * 0.08, box.w + 2, box.h * 0.08); }, C.cedarDeep, { lip: 1 }); P.innerShade(P2.shade(C.cedar, -0.6), { alpha: 0.3, blurPx: 7 }); };
  const paintCoachRoof = (P) => { const { box } = P; feltBase(P, C.coachRoof, 0.1); P.layer((g) => { g.fillStyle = P2.shade(C.coachRoof, 0.14); for (let x = box.x0 + box.w * 0.08; x < box.x1; x += box.w * 0.12) g.fillRect(x, box.y0 - 1, box.w * 0.012, box.h + 2); }, P2.shade(C.coachRoof, 0.14), { lip: 0.6 }); P.innerShade('#141614', { alpha: 0.3, blurPx: 7 }); };
  const paintRail = (P) => { const { box } = P; feltBase(P, C.engineDeep, 0.12); P.innerShade('#0c0d0e', { alpha: 0.3, blurPx: 5 }); };
  function coach(seed = 5100) {
    const G = new H.THREE.Group(), BODY_Y = 1.3, LEN = 8.0, W = 2.4, HGT = 2.05;
    for (const [tz, k] of [[2.6, 0], [-2.6, 1]]) G.add(standing(plan(2.1, 2.2), 1.0, { wall: [paintIron(C.engineDeep), paintTruck, paintIron(C.engineDeep), paintTruck], roof: paintIron(C.engineDeep) }, seed + k * 7, { z: tz, y: 0.15 }));
    G.add(standing(plan(2.5, LEN + 1.4), 0.2, { wall: paintIron(C.engineDeep), roof: paintIron(C.cedarDeep) }, seed + 20, { y: BODY_Y - 0.2, z: 0 }));
    G.add(standing(plan(W, LEN), HGT, { wall: [paintCedarEnd, paintCedarSide, paintCedarEnd, paintCedarSide], roof: paintCoachRoof }, seed + 30, { y: BODY_Y, z: 0 }));
    // the arched roof: a D-shaped section lying along the coach, a little wider than the body
    const arch = [[-1.38, 0], [1.38, 0], ...Array.from({ length: 9 }, (_, i) => { const a = (i + 1) / 10 * Math.PI; return [Math.cos(a) * 1.38, Math.sin(a) * 0.55]; })];
    G.add(lying(arch, LEN + 0.6, { wall: paintCoachRoof, roof: paintCoachRoof }, seed + 40, { y: BODY_Y + HGT, z: -(LEN + 0.6) / 2 }));
    // the end platforms' rails: a low railing card across each end
    const railPts = P2.fromDrawing((g) => { D.rect(g, -1.2, 0, 0.12, 0.9); D.rect(g, 1.08, 0, 0.12, 0.9); D.rect(g, -1.2, 0.8, 2.4, 0.12); D.rect(g, -1.2, 0.4, 2.4, 0.08); }, { w: 2.6, h: 1.0, name: 'end rail' });
    for (const s of [-1, 1]) G.add(card(railPts, paintRail, seed + 50 + s, { y: BODY_Y, z: s * (LEN / 2 + 0.6) }));
    return G;
  }

  const broadleaf = (i) => { const r = P2.rng(81 + i), h = 7.5 + i * 0.9, w = h * 0.82, leaf = [C.green, C.greenDeep, C.greenLight][i % 3];
    return [P2.roughen(P2.shape.radial(r, { cy: h * 0.62, rx: w / 2, ry: h * 0.38, lobes: 9, depth: 0.15, stalk: { w: w * 0.1, base: 0 } }), r),
      (P) => { const { box } = P, S = Math.min(box.w, box.h);
        feltBase(P, leaf, 0.12);
        P.layer((g) => { g.fillStyle = '#5d4630'; g.fillRect(-box.w * 0.05, box.y0 - 1, box.w * 0.1, box.h * 0.3); }, '#5d4630', { lip: 0.7 });
        P.layer((g) => { g.fillStyle = P2.shade(leaf, -0.24); for (let k = 0; k < 8; k++) { const a = 0.3 + k / 8 * 2.5, l = S * 0.42; P2.fillLimb(g, 0, box.y0 + box.h * 0.3, Math.cos(a) * l * 0.4, box.y0 + box.h * 0.55, Math.cos(a) * l, box.y0 + box.h * 0.6 + Math.sin(a) * l * 0.5, S * 0.035, S * 0.012); } }, P2.shade(leaf, -0.24), { lip: 0.7 });
        P.layer((g) => { const q = P2.rng(91 + i); for (let k = 0; k < 22; k++) { g.fillStyle = k % 3 ? P2.mix(leaf, '#f0eac8', 0.25) : P2.shade(leaf, 0.12); const a = q() * 6.283, rr = Math.sqrt(q()) * S * 0.44; P2.fillLeaf(g, Math.cos(a) * rr, box.y0 + box.h * 0.64 + Math.sin(a) * rr * 0.7, S * 0.15, a + 1.1); } }, P2.mix(leaf, '#f0eac8', 0.25), { lip: 1 });
        P.innerShade(P2.shade(leaf, -0.6), { alpha: 0.34, blurPx: 9 }); }]; };
  const conifer = (i) => { const h = 9 + i * 1.2, w = h * 0.42;
    const pts = (() => { const p = [[w * 0.06, 0]]; const tiers = 5; for (let t = 0; t < tiers; t++) { const y0 = h * (0.15 + t * 0.16), ww = w / 2 * (1 - t * 0.17); p.push([ww * 0.35, y0], [ww, y0], [ww * 0.3, y0 + h * 0.155]); } p.push([0, h]); const right = p.slice(); return [...right, ...right.slice(0, -1).reverse().map(([x, y]) => [-x, y])]; })();
    return [pts, (P) => { const { box } = P; feltBase(P, C.conifer, 0.12);
      P.layer((g) => { g.fillStyle = '#5d4630'; g.fillRect(-box.w * 0.05, box.y0 - 1, box.w * 0.1, box.h * 0.16); }, '#5d4630', { lip: 0.7 });
      P.layer((g) => { g.fillStyle = P2.shade(C.conifer, 0.14); for (let t = 0; t < 5; t++) { const y0 = box.y0 + box.h * (0.15 + t * 0.16), ww = box.w / 2 * (1 - t * 0.17); g.beginPath(); g.moveTo(-ww * 0.95, y0 + box.h * 0.01); g.lineTo(ww * 0.95, y0 + box.h * 0.01); g.lineTo(0, y0 + box.h * 0.1); g.closePath(); g.fill(); } }, P2.shade(C.conifer, 0.14), { lip: 1, rim: 0.6 });   // tier bands, lit edges
      P.marks('tick', { color: P2.shade(C.conifer, -0.3), alpha: 0.4, size: 0.04, angle: 0.4 });
      P.innerShade(P2.shade(C.conifer, -0.6), { alpha: 0.34, blurPx: 9 }); }]; };

  // ---- the train on the line: each vehicle keeps its place, so the film can run it along the curve -----------------
  const TRAIN = [], STANDING = [];
  function placeOnLine(node, zc, { height = 4 } = {}) {
    const [x] = tPt(zc), h = popup(null, null, { node, height, x, z: zc, yaw: tDir(zc), level: true });
    TRAIN.push({ h, z: zc, y: h.group.position.y }); return h;
  }
  const placeTrain = (sAlong) => { for (const p of TRAIN) { const z = p.z + sAlong; p.h.group.position.set(tX(z), p.y + elev(z), z); p.h.group.rotation.y = tDir(z); } };
  function train(engineZ, { coaches = 4, num = '21' } = {}) {
    const eng = engine(num);
    placeOnLine(eng, engineZ, { height: 5 });
    for (let k = 0; k < coaches; k++) placeOnLine(coach(5100 + k * 97), engineZ - 10.0 * (k + 1), { height: 4 });
    return eng;
  }
  // the engine eases off at start and settles at speed: s(t) units along the line
  const motion = ({ speed = 3.4, accel = 0.8, start = 2.0, s0 = 0 } = {}) => (t) => { const u = Math.max(0, t - start), ta = speed / accel; return s0 + (u < ta ? 0.5 * accel * u * u : 0.5 * accel * ta * ta + speed * (u - ta)); };

  // ---- steam that stays where it was breathed out: each puff remembers where the stack was when it left it ------
  function makeSteam(eng, engineZ, trainS, { working = (tau) => true, wind = [0.22, -0.08] } = {}) {
    const N = 56, LIFE = 3.0, EVERY = 0.06, RISE = 1.75;
    const geo = new H.THREE.CircleGeometry(1, 22);
    const mats = ['#ffffff', '#f7f3ea', '#eeeadf'].map((c) => new H.THREE.MeshLambertMaterial({ color: c, side: H.THREE.DoubleSide }));
    const meshes = Array.from({ length: N }, (_, i) => { const m = new H.THREE.Mesh(geo, mats[i % 3]); m.visible = false; m.frustumCulled = false; H.scene.add(m); return m; });
    const Ls = eng.userData.stackTop.position;
    const hash = (j) => { const v = Math.sin(j * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
    const stackAt = (tau) => { const z = engineZ + trainS(tau), yaw = tDir(z), c = Math.cos(yaw), sn = Math.sin(yaw); return [tX(z) + Ls.x * c + Ls.z * sn, Ls.y + elev(z), z - Ls.x * sn + Ls.z * c]; };
    return { update(t, camera) {
      let k = 0;
      const j1 = Math.floor(t / EVERY), j0 = Math.max(0, Math.ceil((t - LIFE) / EVERY));
      for (let j = j1; j >= j0 && k < N; j--) {
        const tau = j * EVERY, age = t - tau, u = age / LIFE, r = hash(j), [x, y, z] = stackAt(tau);
        const chuff = working(tau) ? 1 + 0.35 * Math.max(0, Math.sin(tau * 15)) : 1;
        const grow = Math.min(1, u / 0.1) * (u > 0.78 ? (1 - u) / 0.22 : 1);
        const m = meshes[k++]; m.visible = true;
        m.position.set(x + wind[0] * age + Math.sin(age * 2 + j) * 0.12, y + RISE * age * (1 - 0.22 * u), z + wind[1] * age + Math.cos(age * 1.6 + j) * 0.12);
        m.scale.setScalar((0.26 + 0.7 * u) * (0.8 + 0.4 * r) * chuff * Math.max(0.05, grow));
        m.quaternion.copy(camera.quaternion);
      }
      for (; k < N; k++) meshes[k].visible = false;
    } };
  }

  // ---- the station name board: two posts, a white board, the name in dark ink, a red rule above --------------------
  // Chinese is set in the container's WenQuanYi Zen Hei; Latin under it in a serif. Stands like a real board: on the
  // page, facing the camera side given by yaw.
  function stationSign(name, latin, x, z, { yaw = 0, scale = 1, seed = 9100, post = 2.2 } = {}) {   // post: leg height (small = a board mounted flat on a wall)
    const W = 4.6, Hb = 1.7;
    const pts = P2.fromDrawing((g) => { D.rect(g, -W / 2 + 0.3, 0, 0.26, post + 0.2); D.rect(g, W / 2 - 0.56, 0, 0.26, post + 0.2); D.rect(g, -W / 2, post, W, Hb, 0.08); }, { w: W + 0.4, h: post + Hb + 0.3, name: 'station sign' });
    const paint = (P) => {
      const { box } = P, by0 = box.y0 + post, cx = (box.x0 + box.x1) / 2;
      feltBase(P, '#7a5a3e', 0.12);                                                     // the posts' wood
      P.layer((g) => { g.fillStyle = '#f3efe4'; D.rect(g, -W / 2 + 0.06, by0 + 0.06, W - 0.12, Hb - 0.12, 0.06); }, '#f3efe4', { lip: 1 });   // the board face
      P.layer((g) => { g.fillStyle = C.red; g.fillRect(-W / 2 + 0.2, by0 + Hb - 0.34, W - 0.4, 0.1); }, C.red, { lip: 0.6 });                // a red rule
      P.draw((g) => {
        g.save(); g.translate(cx, by0 + Hb * 0.5); g.scale(1, -1);                      // print space is y-up: flip so the text reads upright
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillStyle = '#2a2622'; g.font = `bold ${Hb * 0.42}px 'WenQuanYi Zen Hei', sans-serif`;
        const w1 = g.measureText(name).width; g.save(); g.scale(Math.min(1, (W * 0.8) / w1), 1); g.fillText(name, 0, -Hb * 0.04); g.restore();
        g.fillStyle = '#5a554d'; g.font = `${Hb * 0.15}px Georgia, serif`; g.fillText(latin, 0, Hb * 0.3);
        g.restore();
      });
      P.innerShade('#2a1a0e', { alpha: 0.26, blurPx: 6 });
    };
    return popup(pts, paint, { x, z, yaw, scale, solid: 0.6 });
  }

  // ---- the line printed on the ground: a bed, sleepers across it, two rails (inside printGround's draw) ----------------
  function printTrack({ g, ppu, X, Z, torn, band, ribbon }, { z0 = -80, z1 = 40, bed = '#b8ae98', sleeper = '#5d5440', rail = '#5a5650', bedW = 1.9, every = 1.0 } = {}) {
    if (bed) torn(band(tX, () => bedW), P2.rgba(bed, 0.85), 'rgba(240,236,224,0.35)');
    for (let z = z0; z < z1; z += every) { const a = tDir(z); g.save(); g.translate(X(tX(z)), Z(z)); g.rotate(-a); g.fillStyle = P2.rgba(sleeper, 0.85); g.fillRect(-1.15 * ppu, -0.2 * ppu, 2.3 * ppu, 0.4 * ppu); g.restore(); }
    for (const s2 of [-1, 1]) { ribbon((z) => tX(z) + s2 * 0.62, 0.16, P2.rgba(rail, 0.95), undefined, undefined, 0.02); ribbon((z) => tX(z) + s2 * 0.62 - 0.03, 0.05, P2.rgba('#b8b4ac', 0.7), undefined, undefined, 0.02); }
  }

  // ---- clearance: a long straight piece beside the curving line must clear the train along its whole length ------
  // a stop's reveal: everything but the train (and pieces in STANDING) lies flat at the start, then rises in a wave
  // rolling down the line from z0 to z1, so the world pops up around the running train
  function popWave({ z0, z1, start = 0.15, dur = 2.6 } = {}) {
    const keep = new Set([...TRAIN.map((p) => p.h), ...STANDING]);
    H.cue(0.0, () => H.hinges.forEach((h) => h.reset(keep.has(h) ? 1 : 0)));
    H.cue(start, () => { for (const h of H.hinges) if (!keep.has(h)) { const u = Math.min(1, Math.max(0, (h.z - z0) / (z1 - z0))); H.fold(h, true, u * dur + Math.abs(h.jit || 0) * 3); } });
  }
  const TRAIN_HALF = 1.6;
  function clearOfTrain(name, x, z, yaw, w, d, extra = 0.3) {
    let worst = Infinity;
    for (let s2 = -40; s2 <= 40; s2 += 0.25) {
      const rz = z + s2, rx = tX(rz), ux = (rx - x) * Math.cos(yaw) - (rz - z) * Math.sin(yaw), uz = (rx - x) * Math.sin(yaw) + (rz - z) * Math.cos(yaw);
      worst = Math.min(worst, Math.hypot(Math.max(Math.abs(ux) - w / 2, 0), Math.max(Math.abs(uz) - d / 2, 0)));
    }
    if (worst < TRAIN_HALF + extra) console.warn(`papercraft: the train sweeps through "${name}": ${worst.toFixed(2)} clearance, needs ${(TRAIN_HALF + extra).toFixed(2)}`);
    return worst;
  }
  const tDist = (x, z) => { let d = 1e9; for (let s2 = -8; s2 <= 8; s2 += 0.25) d = Math.min(d, Math.hypot(x - tX(z + s2), s2)); return d; };

  return { C, D, PX, popup, feltBase, tPt, card, standing, lying, plan, disc, rivets, paintIron, engine, coach,
    broadleaf, conifer, TRAIN, STANDING, placeOnLine, placeTrain, train, motion, makeSteam, stationSign, clearOfTrain, tDist, TRAIN_HALF, popWave, printTrack };
}
