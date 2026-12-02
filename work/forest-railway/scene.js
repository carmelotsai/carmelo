// A paper forest railway: a Shay-type geared steam locomotive and a cedar coach at a small mountain station.
// A personal piece. Reference: the user's photo of a geared steam locomotive with a varnished cedar coach at a
// wooden station among big trees (a concepts reference: it gives the subject, the shapes and the palette; the
// photo itself is never pasted in, everything is rebuilt in paper).
//
// PAPER SPEC
// BRIEF    a geared steam locomotive (tall flared stack, big round smokebox door with a red-and-gold number disc,
//          a headlamp on top, an offset boiler, vertical cylinders and an exposed drive shaft with bevel gears down
//          the right side, a square cab, a coal bunker, a riveted front beam) and a varnished red-cedar coach (plank
//          sides, a row of open windows, a dark arched roof, end platforms with rails), standing at a small forest
//          station: a weathered wooden station house, a vintage lamp post, gravel, big trees close round. Day.
// SUBJECT  the locomotive, 3/4 from the front, its smokebox door and number disc the first thing read; steam
//          rising from the stack. The twist: the forest is close and tall, the station small under it.
// STOCK    cardstock for the engine and coach (the engine's black lifted to a blue-grey so its rivets read),
//          kraft and construction paper for the station, the ground a pale gravel card.
// PALETTE  engine #2f3236 / highlight #4b4f55 / deep #1e2023 | number disc red #b8322a, gold #d9b24a | lamp brass
//          #c9b98a, lens #f4eccd | cedar #b5622e, light #c97a43, deep #8a4422 | coach roof #4a504b | station
//          siding #6e5a4a, trim #a39f92, shingles #5a4e46 | greens #6f8f52 #8aa865 #4e7444, cedar-tree #4f6b4a |
//          gravel #cfc8b8, earth #c8b897 | steam #f4f0e6 | ink #24201a | shadow leak #7a6a3a (olive, under trees).
// LIGHT    day set, warm key from the upper left, fill 0.27, leak olive #7a6a3a; ao 1.7.
// LENS     fovY 26, pitch 44, sharp band on the locomotive.
// FORMAT   review stills 1080x1350 (4:5) first; the film once the train reads.
// GROUND   gravel ballast and earth, the narrow-gauge track printed (sleepers, two rails) curving out of the station
//          into the forest, a short siding, fallen leaves and needles in drifts.
// LAYOUT   the track runs from the top left (into the trees) to the bottom right; the platform and station on its
//          left, a water tower on its right, the train at the platform. Trees fill everything else.
// MOTION   one reveal; the train and the station stand from the first frame; steam always.
// LIFE     steam from the stack, birds, a few falling leaves, butterflies at the platform flowers.
// TYPES    the engine and coach as ONE group each, built from folded prisms (standing and lying), single cards and
//          a stepped flare; the station a box fold; trees as crosses (broadleaf and tiered conifers).
// SOUND    none.
// BANNED   look.md section 12; the engine one flat-black lump; any part cut thinner than ~2-3 % of the engine.
// QA       ?test (the engine close), 3/4 front look at the engine, the station wide.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold, boxFold, clusterLayout } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from './harness.js';

// ---- 1. palette ----------------------------------------------------------------------------------------------------
const C = {
  engine: '#2f3236', engineHi: '#4b4f55', engineDeep: '#1e2023', red: '#b8322a', gold: '#d9b24a', brass: '#c9b98a', lens: '#f4eccd',
  cedar: '#b5622e', cedarLight: '#c97a43', cedarDeep: '#8a4422', coachRoof: '#4a504b',
  siding: '#6e5a4a', trim: '#a39f92', shingle: '#5a4e46', windowDark: '#3a3f44',
  green: '#6f8f52', greenLight: '#8aa865', greenDeep: '#4e7444', conifer: '#4f6b4a',
  gravel: '#cfc8b8', earth: '#c8b897', steam: '#f4f0e6', rail: '#6d6a66', sleeper: '#7a5a3e', ink: '#24201a',
};

// ---- 2. the line: a narrow-gauge track curving out of the station into the trees ---------------------------------
const tX = (z) => -2 + z * 0.3 + Math.sin(z * 0.075) * 3.4 + Math.sin(z * 0.05 + 1.3) * 2.2;
const tDir = (z) => Math.atan2(tX(z + 0.5) - tX(z - 0.5), 1);
const tPt = (z, side = 0) => { const y = tDir(z); return [tX(z) + side * Math.cos(y), z - side * Math.sin(y)]; };
const GAUGE = 0.62;                                                    // half the distance between the rails
const ENGINE_Z = -4;                                                   // where the engine's centre stands

const H = createHarness({
  ground: C.gravel, stock: '#f6eee0',
  bounds: { x0: -64, x1: 64, z0: -64, z1: 46 },
  view: { pitch: 44, dist: 46, target: [tX(ENGINE_Z), 2.2, ENGINE_Z] },
  testView: { dist: 24, target: [tX(ENGINE_Z), 2.4, ENGINE_Z] },
  light: { leak: '#7a6a3a' },
  lens: { ao: 1.7, aoRadius: 1.8, aoTint: '#3e3418', exposure: 0.8, contrast: 1.16, shadowLift: 0.01 },
  focus: [tX(ENGINE_Z), 2.4, ENGINE_Z], subject: [tX(ENGINE_Z), ENGINE_Z],
  roam: true, autoOpen: false, crossTurn: 40,           // the world folds up on a cue (motion.md section 11)
});
const { flags } = H;
const popup = (pts, paint, o = {}) => H.popup(pts, paint, o);
const D = P2.draw2;
let rnd = P2.rng(2111);
const feltBase = (P, c, k = 0.1) => { P.gradient(P2.shade(c, k), P2.shade(c, -k * 1.6), 0.45); P.felt(0.45); };
const PX = 52;                                                         // print density for the train's parts: crisp

// ---- 3. the printed ground ------------------------------------------------------------------------------------------
H.printGround(({ g, ppu, X, Z, rnd: gr, washes, torn, band, ribbon, drifts }) => {
  washes([C.earth, C.gravel, '#d4ccb6', C.earth, '#c9c2ae']);
  // the ballast bed, then sleepers, then the two rails
  torn(band(tX, () => 1.7), P2.rgba('#bdb5a4', 0.9), 'rgba(250,246,236,0.5)');
  for (let k = 0, n = Math.round(30 * 110); k < n; k++) { const z = -64 + gr() * 110, x = tX(z) + (gr() - 0.5) * 3.2, r = (0.05 + gr() * 0.07) * ppu; g.fillStyle = P2.rgba(gr() < 0.55 ? '#8f887a' : '#ece6d8', 0.55); g.beginPath(); g.ellipse(X(x), Z(z), r * 1.3, r, gr() * 3, 0, 7); g.fill(); }
  for (let z = -64; z < 46; z += 0.95) {
    const a = tDir(z), cx = tX(z), w = 1.15, hw = 0.2 + (gr() - 0.5) * 0.03;
    g.save(); g.translate(X(cx), Z(z)); g.rotate(-a);
    g.fillStyle = P2.rgba(C.sleeper, 0.85); g.fillRect(-w * ppu, -hw * ppu, w * 2 * ppu, hw * 2 * ppu);
    g.fillStyle = P2.rgba(P2.shade(C.sleeper, 0.2), 0.6); g.fillRect(-w * ppu, -hw * ppu, w * 2 * ppu, hw * 0.7 * ppu);
    g.restore();
  }
  for (const s of [-1, 1]) {
    ribbon((z) => tX(z) + s * GAUGE, 0.16, P2.rgba('#4f4c48', 0.9), undefined, undefined, 0.02);
    ribbon((z) => tX(z) + s * GAUGE - 0.03, 0.06, P2.rgba('#c9c4ba', 0.85), undefined, undefined, 0.02);   // the polished rail head
  }
  // the siding: a short spur off the main line on the right, ending in front of the water tower
  const spX = (z) => tX(z) + 3.6 * Math.min(1, Math.max(0, (z - 4) / 10)) ** 1.5;
  torn(band(spX, () => 1.3, 4, 22), P2.rgba('#bdb5a4', 0.85), 'rgba(250,246,236,0.5)');
  for (let z = 6; z < 22; z += 0.95) { const a = Math.atan2(spX(z + 0.5) - spX(z - 0.5), 1); g.save(); g.translate(X(spX(z)), Z(z)); g.rotate(-a); g.fillStyle = P2.rgba(C.sleeper, 0.8); g.fillRect(-1.0 * ppu, -0.18 * ppu, 2.0 * ppu, 0.36 * ppu); g.restore(); }
  for (const s of [-1, 1]) ribbon((z) => spX(z) + s * GAUGE, 0.14, P2.rgba('#4f4c48', 0.85), 6, 22, 0.02);
  // fallen leaves and needles, gathered in drifts
  drifts((x, y) => {
    const q = gr();
    if (q < 0.5) { g.fillStyle = P2.rgba(gr() < 0.5 ? '#a8853f' : '#7f9a52', 0.7); g.beginPath(); g.ellipse(x, y, 2.4, 1.1, gr() * 3, 0, 7); g.fill(); }
    else if (q < 0.8) { g.strokeStyle = P2.rgba('#6b5a3e', 0.6); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (gr() - 0.5) * 5, y + (gr() - 0.5) * 5); g.stroke(); }
    else { g.fillStyle = P2.rgba('#8f887a', 0.55); g.beginPath(); g.ellipse(x, y, 1.8, 1.3, gr() * 3, 0, 7); g.fill(); }
  }, { n: 8000, inside: 0.45 });
});

// ---- 4. part builders: every part of the engine is its own printed piece ---------------------------------------
// a card in the part's own frame: outline pts in (x, y), facing +z, no fold (it floats on the group)
const card = (pts, paint, seed, { x = 0, y = 0, z = 0, ry = 0, folds = [] } = {}) => {
  const m = makeCard(pts, { paint, paper: H.paper, thickness: 0.06, edgeWidth: 0.05, pxPerUnit: PX, seed, back: 'mirror', folds });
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

// ---- 8. the train on the line -------------------------------------------------------------------------------------
const TRAIN = [];
const STANDING = [];                                                   // built before the film: the water tower
function placeOnLine(node, zc, { height = 4 } = {}) {
  const [x] = tPt(zc), h = popup(null, null, { node, height, x, z: zc, yaw: tDir(zc), level: true });
  TRAIN.push({ h, z: zc, y: h.group.position.y }); return h;
}
let ENGINE = null;
// run the whole train s units along the line: every vehicle at its own place on the curve, turned along it
const placeTrain = (sAlong) => { for (const p of TRAIN) { const z = p.z + sAlong; p.h.group.position.set(tX(z), p.y, z); p.h.group.rotation.y = tDir(z); } };
function train() {
  const eng = engine('21');
  ENGINE = placeOnLine(eng, ENGINE_Z, { height: 5 });
  for (let k = 0; k < 4; k++) placeOnLine(coach(5100 + k * 97), ENGINE_Z - 10.0 * (k + 1), { height: 4 });   // four coaches, each along the curve
  return eng;
}

// ---- 9. the station, the water tower, the forest -----------------------------------------------------------------
const paintSiding = (P) => {                                          // weathered horizontal boards, a window, trim
  const { box } = P;
  feltBase(P, C.siding, 0.1);
  P.layer((g) => { g.fillStyle = P2.shade(C.siding, 0.1); for (let y = box.y0; y < box.y1; y += box.h * 0.09) g.fillRect(box.x0 - 1, y, box.w + 2, box.h * 0.05); }, P2.shade(C.siding, 0.1), { lip: 0.6 });
  P.layer((g) => { g.fillStyle = C.trim; D.rect(g, box.x0 + box.w * 0.24, box.y0 + box.h * 0.32, box.w * 0.52, box.h * 0.36, box.w * 0.02); }, C.trim, { lip: 1 });   // window frame
  P.layer((g) => { g.fillStyle = C.windowDark; const n = 3; for (let i = 0; i < n; i++) D.rect(g, box.x0 + box.w * (0.27 + i * 0.16), box.y0 + box.h * 0.36, box.w * 0.14, box.h * 0.28, box.w * 0.01); }, C.windowDark, { lip: 0.6 });
  P.layer((g) => { g.fillStyle = C.trim; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.1 + 1); }, C.trim, { rim: 0.6 });
  P.innerShade(P2.shade(C.siding, -0.6), { alpha: 0.32, blurPx: 8 });
};
const paintShingles = (P) => { feltBase(P, C.shingle, 0.1); P.marks('scale', { color: P2.shade(C.shingle, -0.25), alpha: 0.6, size: 0.1, light: 'rgba(230,226,220,0.4)' }); P.layer((g) => { const { box } = P; g.fillStyle = P2.shade(C.shingle, 0.16); g.fillRect(box.x0 - 1, box.y1 - box.h * 0.08, box.w + 2, box.h * 0.1); }, P2.shade(C.shingle, 0.16), { rim: 0.8 }); P.innerShade('#1c1814', { alpha: 0.32, blurPx: 8 }); };
function station(x, z, yaw) {
  const node = boxFold({ w: 7.5, d: 4.2, wallH: 3.0, roofH: 2.0, overhang: 0.45, paper: H.paper, seed: 6100, paints: { front: paintSiding, gable: paintSiding, roof: paintShingles }, print: { pxPerUnit: 44 } });
  return popup(null, null, { node, height: 5, x, z, yaw, solid: 3.6 });
}
const paintPlatform = (P) => { const { box } = P; feltBase(P, '#b8b2a6', 0.08); P.layer((g) => { g.fillStyle = '#e3d6a6'; g.fillRect(box.x0 - 1, box.y1 - box.h * 0.12, box.w + 2, box.h * 0.12); }, '#e3d6a6', { rim: 0.6 }); P.marks('brick', { color: '#9c968b', alpha: 0.3, size: 0.12, density: 0.7 }); P.innerShade('#3c382f', { alpha: 0.28, blurPx: 8 }); };
const PIECES = {
  lamp: () => [P2.fromDrawing((g) => { D.rect(g, -0.16, 0, 0.32, 3.3); D.rect(g, -0.16, 3.05, 1.0, 0.2); D.rect(g, 0.5, 2.3, 0.62, 0.8, 0.1); D.poly(g, [[0.42, 3.06], [1.2, 3.06], [0.81, 3.42]]); D.rect(g, -0.4, 0, 0.8, 0.32, 0.08); D.rect(g, -0.24, 0.3, 0.48, 0.3, 0.06); }, { w: 2.6, h: 3.7, name: 'lamp post' }).map(([x, y]) => [x * 1.1, y * 1.1]),
    (P) => { const { box } = P; feltBase(P, '#7a5a3e', 0.12); P.layer((g) => { g.fillStyle = '#3a3a38'; g.fillRect(box.x0 + box.w * 0.5, box.y0 + box.h * 0.6, box.w * 0.5, box.h * 0.4); }, '#3a3a38', { lip: 0.8 }); P.layer((g) => { g.fillStyle = '#f2e3b4'; D.rect(g, box.x0 + box.w * 0.62, box.y0 + box.h * 0.66, box.w * 0.26, box.h * 0.16, 0.03); }, '#f2e3b4', { lip: 0.6 }); P.glow((g) => { D.rect(g, box.x0 + box.w * 0.62, box.y0 + box.h * 0.66, box.w * 0.26, box.h * 0.16, 0.03); }); P.innerShade('#1e160e', { alpha: 0.3, blurPx: 6 }); }],
  bench: () => [P2.fromDrawing((g) => { D.rect(g, -1.1, 0.5, 2.2, 0.16); D.rect(g, -1.1, 0.95, 2.2, 0.32); D.rect(g, -0.95, 0, 0.14, 0.6); D.rect(g, 0.81, 0, 0.14, 0.6); D.rect(g, -1.0, 0.5, 0.12, 0.8); D.rect(g, 0.88, 0.5, 0.12, 0.8); }, { w: 2.4, h: 1.4, name: 'bench' }),
    (P) => { feltBase(P, '#9b6b45', 0.12); P.marks('stripe', { color: '#7a5233', alpha: 0.4, size: 0.12 }); P.innerShade('#2a1a0e', { alpha: 0.3, blurPx: 6 }); }],
  sign: () => [P2.fromDrawing((g) => { D.rect(g, -0.08, 0, 0.16, 2.2); D.rect(g, 1.12, 0, 0.16, 2.2); D.rect(g, -0.2, 1.4, 1.6, 0.8, 0.08); }, { w: 3.0, h: 2.5, name: 'sign' }),
    (P) => { const { box } = P; feltBase(P, '#f0e8d6', 0.08); P.layer((g) => { g.fillStyle = '#2f4a3a'; D.rect(g, box.x0 + box.w * 0.12, box.y0 + box.h * 0.62, box.w * 0.76, box.h * 0.28, box.w * 0.03); }, '#2f4a3a', { lip: 1 }); P.layer((g) => { g.fillStyle = '#7a5a3e'; g.fillRect(box.x0 - 1, box.y0 - 1, box.w * 0.1, box.h * 0.6); g.fillRect(box.x1 - box.w * 0.1, box.y0 - 1, box.w * 0.11, box.h * 0.6); }, '#7a5a3e', { lip: 0.8 }); P.innerShade('#2a2418', { alpha: 0.3, blurPx: 6 }); }],
  crate: () => [P2.shape.roundedRect(1.4, 1.1, 0.08).map(([x, y]) => [x, y + 0.55]),
    (P) => { const { box } = P; feltBase(P, '#b08455', 0.12); P.layer((g) => { g.fillStyle = '#86603a'; g.fillRect(box.x0 - 1, box.y0 + box.h * 0.45, box.w + 2, box.h * 0.12); g.fillRect(box.x0 + box.w * 0.44, box.y0 - 1, box.w * 0.12, box.h + 2); }, '#86603a', { lip: 0.8 }); P.innerShade('#2a1a0e', { alpha: 0.3, blurPx: 6 }); }],
  flowers: (i) => { const r = P2.rng(31 + i); return [P2.shape.mound(r, { w: 2.2, h: 1.0, lobes: 8, depth: 0.3 }),
    (P) => { const { box } = P; feltBase(P, C.green, 0.12); P.layer((g) => { g.fillStyle = [ '#e7c35a', '#f0d9e2', '#f3ece0' ][i % 3]; const q = P2.rng(41 + i); for (let k = 0; k < 9; k++) { const x = box.x0 + box.w * (0.1 + q() * 0.8), y = box.y0 + box.h * (0.35 + q() * 0.5); for (let p = 0; p < 5; p++) { const a = p / 5 * 6.283; g.beginPath(); g.arc(x + Math.cos(a) * box.h * 0.06, y + Math.sin(a) * box.h * 0.06, box.h * 0.05, 0, 7); g.fill(); } } }, '#e7c35a', { lip: 0.8 }); P.innerShade(P2.shade(C.green, -0.6), { alpha: 0.3, blurPx: 6 }); }]; },
  fern: (i) => { const r = P2.rng(51 + i); return [P2.shape.mound(r, { w: 2.0 + i * 0.3, h: 1.1, lobes: 9, depth: 0.45 }),
    (P) => { const { box } = P, col = i % 2 ? C.greenLight : C.green; feltBase(P, col, 0.12); P.layer((g) => { g.fillStyle = P2.shade(col, -0.24); const q = P2.rng(61 + i); for (let k = 0; k < 7; k++) { const a = 0.4 + k / 7 * 2.3, l = box.h * 0.95; P2.fillLimb(g, box.x0 + box.w * 0.5, box.y0, box.x0 + box.w * 0.5 + Math.cos(a) * l * 0.5, box.y0 + box.h * 0.5, box.x0 + box.w * 0.5 + Math.cos(a) * l, box.y0 + Math.sin(a) * l * 0.8, box.h * 0.06, box.h * 0.02); } }, P2.shade(col, -0.24), { lip: 0.8 }); P.innerShade(P2.shade(col, -0.6), { alpha: 0.3, blurPx: 6 }); }]; },
  rock: (i) => { const r = P2.rng(71 + i); return [P2.roughen(P2.shape.mound(r, { w: 2.2 + i * 0.4, h: 1.2, lobes: 4, depth: 0.1 }), r),
    (P) => { const { box } = P; feltBase(P, '#9c968a', 0.12); P.layer((g) => { g.fillStyle = '#7f796e'; g.beginPath(); g.moveTo(box.x0 + box.w * 0.5, box.y1); g.lineTo(box.x1, box.y0); g.lineTo(box.x0 + box.w * 0.45, box.y0); g.closePath(); g.fill(); }, '#7f796e', { lip: 0.7 }); P.layer((g) => { g.fillStyle = C.greenDeep; g.fillRect(box.x0 - 1, box.y1 - box.h * 0.2, box.w * 0.6, box.h * 0.2); }, C.greenDeep, { lip: 0.8 }); P.innerShade('#2e2a24', { alpha: 0.3, blurPx: 7 }); }]; },
};
// trees: big broadleaf crowns (crossed), and tiered conifers (crossed): the forest that closes round the station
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
const POOL = {};
const pool = (name, n, make, o = {}) => { POOL[name] = Array.from({ length: n }, (_, i) => { const [pts, paint] = make(i); return { pts, mat: H.printed(pts, paint, { res: 0.9, ...o }) }; }); };
const stamp = (name, x, z, o = {}) => { const list = POOL[name], v = list[Math.floor(rnd() * list.length)]; return popup(v.pts, null, { materials: v.mat, x, z, ...o }); };
function buildPools() {
  pool('broadleaf', 3, broadleaf, { cross: true });
  pool('conifer', 3, conifer, { cross: true });
  pool('fern', 3, PIECES.fern);
  pool('rock', 2, PIECES.rock);
  pool('flowers', 3, PIECES.flowers);
}

// ---- 10. keep-out: nothing stands on the line or in the train's swept width ------------------------------------
const tDist = (x, z) => { let d = 1e9; for (let s = -8; s <= 8; s += 0.25) d = Math.min(d, Math.hypot(x - tX(z + s), s)); return d; };
const keepOut = [], mark = (x, z, r) => keepOut.push([x, z, r]);
const TRAIN_HALF = 1.6;                                                // the engine is 2.7 wide plus the drive card
function clearOfTrain(name, x, z, yaw, w, d, extra = 0.3) {
  let worst = Infinity;
  for (let s2 = -30; s2 <= 30; s2 += 0.25) {
    const rz = z + s2, rx = tX(rz), ux = (rx - x) * Math.cos(yaw) - (rz - z) * Math.sin(yaw), uz = (rx - x) * Math.sin(yaw) + (rz - z) * Math.cos(yaw);
    worst = Math.min(worst, Math.hypot(Math.max(Math.abs(ux) - w / 2, 0), Math.max(Math.abs(uz) - d / 2, 0)));
  }
  if (worst < TRAIN_HALF + extra) console.warn(`papercraft: the train sweeps through "${name}": ${worst.toFixed(2)} clearance, needs ${(TRAIN_HALF + extra).toFixed(2)}`);
}
const free = (x, z, r = 0) => tDist(x, z) > TRAIN_HALF + 0.6 + r && keepOut.every(([hx, hz, rr]) => Math.hypot(x - hx, z - hz) > rr + r);

// ---- 11. build ------------------------------------------------------------------------------------------------------
buildPools();
const ENG = train();
{
  // the platform and station on the left of the line, the lamp and the sign on the platform
  const pz = ENGINE_Z - 2, yaw = tDir(pz), [px, pzz] = tPt(pz, -3.9);
  for (let k = 0; k < 4; k++) {                                        // four short sections following the line
    const zk = pz - 6 + k * 4.05, [qx, qz] = tPt(zk, 3.9), qy = tDir(zk);
    popup(null, null, { node: prismFold([[-1.4, 0], [1.4, 0], [1.4, -4.1], [-1.4, -4.1]], { h: 0.55, roof: 'flat', paper: H.paper, seed: 6000 + k, center: true, paints: { wall: paintPlatform, roof: paintPlatform }, print: { pxPerUnit: 40 } }), height: 0.55, x: qx, z: qz, yaw: qy, solid: 0 });
    clearOfTrain(`platform ${k}`, qx, qz, qy, 2.8, 4.1); mark(qx, qz, 2.6);
  }
  const [sx, sz] = tPt(pz - 1, 9.6); station(sx, sz, yaw); mark(sx, sz, 5.4); clearOfTrain('station', sx, sz, yaw, 8.4, 5.1);
  const [lx, lz] = tPt(pz - 5.0, -3.0); popup(...PIECES.lamp(), { x: lx, z: lz, yaw: yaw + 0.2 });
  const [gx, gz] = tPt(pz - 4.5, 3.1); popup(...PIECES.sign(), { x: gx, z: gz, yaw: yaw + 0.3 });
  const [bx, bz] = tPt(pz + 0.5, 4.6); popup(...PIECES.bench(), { x: bx, z: bz, yaw: yaw + 0.15 });
  for (const [dz, side] of [[-2.4, 4.4], [-1.6, 4.9]]) { const [cx, cz] = tPt(pz + dz, side); popup(...PIECES.crate(), { x: cx, z: cz, yaw: yaw + (rnd() - 0.5) * 0.4 }); }
  for (const [dz, side] of [[6.5, 3.2], [-7.5, 3.4], [-9.5, 6.2], [5.0, -4.2], [8.5, -3.6]]) { const [fx, fz] = tPt(pz + dz, side); stamp('flowers', fx, fz, { scale: 0.8, sway: 0.4 }); }
  // the water tower on the right of the line, by the siding
  const [wx, wz] = tPt(ENGINE_Z + 14, 7.4);
  for (const [dx, dz] of [[-1.1, -1.1], [1.1, -1.1], [-1.1, 1.1], [1.1, 1.1]]) STANDING.push(popup(null, null, { node: prismFold(plan(0.32, 0.32), { h: 3.4, roof: 'flat', paper: H.paper, seed: 6200 + dx * 10 + dz, center: true, paints: { wall: paintIron('#6b5038'), roof: paintIron('#6b5038') }, print: { pxPerUnit: 40 } }), height: 3.4, x: wx + dx, z: wz + dz, yaw: 0 }));
  const tank = popup(null, null, { node: prismFold(P2.shape.ngon(12, 1.9), { h: 2.4, roof: 'pyramid', roofH: 0.9, paper: H.paper, seed: 6210, center: true, paints: { wall: (P) => { const { box } = P; feltBase(P, '#8a6a48', 0.1); P.marks('stripe', { color: '#6b5038', alpha: 0.4, size: 0.1, angle: Math.PI / 2 }); P.layer((g) => { g.fillStyle = '#3a3a38'; for (const t of [0.15, 0.55, 0.9]) g.fillRect(box.x0 - 1, box.y0 + box.h * t, box.w + 2, box.h * 0.05); }, '#3a3a38', { lip: 1 }); P.innerShade('#2a1a0e', { alpha: 0.3, blurPx: 7 }); }, roof: paintShingles }, print: { pxPerUnit: 40 } }), height: 3.3, x: wx, z: wz, yaw: 0 });
  tank.group.position.y += 3.4; STANDING.push(tank);
  mark(wx, wz, 3.4); clearOfTrain('water tower', wx, wz, 0, 3.8, 3.8);
}
{ const [cx, cz] = tPt(ENGINE_Z + 7, -9); mark(cx, cz, 8); const [dx, dz] = tPt(ENGINE_Z + 1, -6); mark(dx, dz, 4.5);
  { const [kx, kz] = tPt(ENGINE_Z - 10, -8); mark(kx, kz, 7); const [mx, mz] = tPt(ENGINE_Z - 5, -7); mark(mx, mz, 5); }
  for (const [dz2, side, kind] of [[3.0, -6.6, 'fern'], [9.5, -5.2, 'rock'], [12.0, -7.4, 'fern'], [-1.5, -7.8, 'rock'], [6.0, -12.5, 'fern']]) { const [x, z] = tPt(ENGINE_Z + dz2, side); stamp(kind, x, z, { yaw: (rnd() - 0.5) * 0.5, scale: 0.9, sway: kind === 'fern' ? 0.5 : 0 }); } }
// the forest: big trees close round everything, conifers dominating further back, ferns and rocks underneath
{
  const cellSeed = (gx, gz, salt) => (Math.imul(Math.round(gx * 10), 73856093) ^ Math.imul(Math.round(gz * 10), 19349663) ^ Math.imul(salt, 83492791)) >>> 0;
  const placed = [];
  for (let gz = -62; gz <= 44; gz += 4.2) for (let gx = -62; gx <= 62; gx += 4.2) {
    rnd = P2.rng(cellSeed(gx, gz, 37));
    const x = gx + (rnd() - 0.5) * 3.4, z = gz + (rnd() - 0.5) * 3.4, d = tDist(x, z);
    // a crown reaches ~3.5-4 from its trunk at coach-roof height: the trunk keeps ~6 off the line, so no crown cuts a coach
    if (d > 36 || !free(x, z, 3.8) || placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 4.4)) continue;
    placed.push([x, z]);
    const far = Math.hypot(x - tX(ENGINE_Z), z - ENGINE_Z) > 16;
    if (rnd() < (far ? 0.6 : 0.35)) stamp('conifer', x, z, { cross: true, sway: 0.4, scale: 0.85 + rnd() * 0.35 });
    else stamp('broadleaf', x, z, { cross: true, sway: 0.6, scale: 0.85 + rnd() * 0.3 });
  }
  for (let gz = -60; gz <= 42; gz += 2.4) for (let gx = -40; gx <= 40; gx += 2.4) {
    rnd = P2.rng(cellSeed(gx, gz, 53));
    const x = gx + (rnd() - 0.5) * 2, z = gz + (rnd() - 0.5) * 2;
    if (tDist(x, z) > 26 || !free(x, z, 0.4) || placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 2.2) || rnd() < 0.45) continue;
    placed.push([x, z]);
    const q = rnd();
    stamp(q < 0.6 ? 'fern' : 'rock', x, z, { yaw: (rnd() - 0.5) * 0.7, scale: 0.7 + rnd() * 0.4, sway: q < 0.6 ? 0.5 : 0 });
  }
}

// ---- 12. life: steam from the stack, birds, falling leaves --------------------------------------------------------
const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 23, wind: [0.85, -0.3], box: { w: 26, d: 24, h: 8 } });
life.flock({ size: 5, every: 7, height: 11, colors: ['#3e4148', '#565a62'] });
life.fallers({ count: 18, colors: ['#a8853f', '#8aa865', '#c99a4a'], cut: 'leaf', size: [0.16, 0.24] });
life.reset(H.target);
H.onStep((t, dt) => life.update(dt, H.target));
H.onRestart(() => life.reset(H.target));

// the review frames: the engine 3/4 from the front, and the station wide
H.spots.engine = [tX(ENGINE_Z) + 1.5, ENGINE_Z + 2, 0, 0];
H.spots.station = [tX(ENGINE_Z) - 4, ENGINE_Z - 3, 0, 0];

const CAM = new URLSearchParams(location.search).get('cam');
const MOVING = !CAM;                                                   // review stills keep the train at the platform
const SPEED = 3.4, ACCEL = 0.8, START = 2.0;                           // the train eases off at 2 s and settles at 3.4 u/s
const trainS = (t) => { if (!MOVING) return 0; const u = Math.max(0, t - START), ta = SPEED / ACCEL; return u < ta ? 0.5 * ACCEL * u * u : 0.5 * ACCEL * ta * ta + SPEED * (u - ta); };
const STEAM = (() => {
  const N = 56, LIFE = 3.0, EVERY = 0.06, RISE = 1.75, WIND = [0.22, -0.08];
  const geo = new H.THREE.CircleGeometry(1, 22);
  const mats = ['#ffffff', '#f7f3ea', '#eeeadf'].map((c) => new H.THREE.MeshLambertMaterial({ color: c, side: H.THREE.DoubleSide }));
  const meshes = Array.from({ length: N }, (_, i) => { const m = new H.THREE.Mesh(geo, mats[i % 3]); m.visible = false; m.frustumCulled = false; H.scene.add(m); return m; });
  const L = ENG.userData.stackTop.position;
  const hash = (j) => { const x = Math.sin(j * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const stackAt = (tau) => { const z = ENGINE_Z + trainS(tau), yaw = tDir(z), c = Math.cos(yaw), sn = Math.sin(yaw); return [tX(z) + L.x * c + L.z * sn, L.y, z - L.x * sn + L.z * c]; };
  return { update(t, camera) {
    let k = 0;
    const j1 = Math.floor(t / EVERY), j0 = Math.max(0, Math.ceil((t - LIFE) / EVERY));
    for (let j = j1; j >= j0 && k < N; j--) {
      const tau = j * EVERY, age = t - tau, u = age / LIFE, r = hash(j), [x, y, z] = stackAt(tau);
      const chuff = MOVING && tau > START ? 1 + 0.35 * Math.max(0, Math.sin(tau * 15)) : 1;   // the exhaust beats once the engine works
      const grow = Math.min(1, u / 0.1) * (u > 0.78 ? (1 - u) / 0.22 : 1);                    // born small at the mouth, thins away at the top
      const m = meshes[k++]; m.visible = true;
      m.position.set(x + WIND[0] * age + Math.sin(age * 2 + j) * 0.12, y + RISE * age * (1 - 0.22 * u), z + WIND[1] * age + Math.cos(age * 1.6 + j) * 0.12);
      m.scale.setScalar((0.26 + 0.7 * u) * (0.8 + 0.4 * r) * chuff * Math.max(0.05, grow));
      m.quaternion.copy(camera.quaternion);
    }
    for (; k < N; k++) meshes[k].visible = false;
  } };
})();
H.cue(0.0, () => { TRAIN.forEach((p) => p.h.reset(1)); STANDING.forEach((h) => h.reset(1)); });
H.cue(0.3, () => H.setOpen(true));
if (CAM) {
  const { polarCameraPos } = await import('papercraft/lib/paper-motion.js');
  const ey = tDir(ENGINE_Z), et = [tX(ENGINE_Z) + 0.3, 2.3, ENGINE_Z + 1.5];
  const views = {
    engine: { tgt: et, azim: ey - 0.8, pitchDeg: 42, dist: 30 },                     // front right: the drive side (-x, the engine's right)
    side: { tgt: [tX(ENGINE_Z), 2.0, ENGINE_Z], azim: ey - Math.PI / 2 + 0.15, pitchDeg: 40, dist: 28 },
    station: { tgt: [tX(ENGINE_Z) + 2, 2.0, ENGINE_Z - 4], azim: ey - 0.55, pitchDeg: 46, dist: 52 },
    // the whole train: engine and coach together, from the drive side (the midpoint of the pair, on the line)
    train: { tgt: [tX(ENGINE_Z - 5), 2.0, ENGINE_Z - 5], azim: tDir(ENGINE_Z - 5) - Math.PI / 2 + 0.28, pitchDeg: 40, dist: 44 },
    train34: { tgt: [tX(ENGINE_Z - 4), 2.0, ENGINE_Z - 4], azim: tDir(ENGINE_Z - 4) - 0.95, pitchDeg: 42, dist: 50 },
    trainLong: { tgt: [tX(ENGINE_Z - 10.5), 2.0, ENGINE_Z - 10.5], azim: tDir(ENGINE_Z - 10.5) - 0.42, pitchDeg: 46, dist: 74,
      focus: [tX(ENGINE_Z - 8), 2.2, ENGINE_Z - 8], lens: { focusBand: 0.52, ramp: 0.42, maxBlur: 9 } },
    cab: (() => { const [cx, cz] = tPt(ENGINE_Z - 1.6, -1.4); return { tgt: [cx, 2.4, cz], azim: tDir(ENGINE_Z) - Math.PI / 2 + 0.25, pitchDeg: 40, dist: 15 }; })(),
  };
  const v = views[CAM] || views.engine;
  let lensSet = false;
  H.setCameraController((t, dt, ctx) => {
    const pos = polarCameraPos({ target: v.tgt, azim: v.azim, pitchDeg: v.pitchDeg, dist: v.dist, time: t, drift: 0 });
    ctx.target.set(...v.tgt); ctx.camera.position.set(...pos); ctx.camera.lookAt(ctx.target);
    ctx.setFocus(...(v.focus || v.tgt)); ctx.fitShadow(ctx.lights, ctx.target);
    if (v.lens && !lensSet) { Object.assign(ctx.post.o, v.lens); ctx.post.apply?.(); lensSet = true; }   // this shot's own depth of field
    STEAM.update(t, ctx.camera);
  });
}

if (!CAM) {
  const { polarCameraPos, checkContinuity } = await import('papercraft/lib/paper-motion.js');
  // A (0-4 s)  the engine 3/4 from the front right, steam up; the station folds up round it; it eases off at 2 s.
  // B (4-8 s)  a truck beside the cab as the train gathers speed: TAIWAN on the plate, the coaches behind.
  // C (8-12 s) high and wide: the whole train runs out along the curve towards the lens; a deeper sharp band.
  const FILM = { len: 12, fps: 30, cuts: [4, 8] };
  const ease = (a, b, t) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
  const zc = ENGINE_Z + trainS(8) - 12;
  const shot = (t) => {
    if (t < FILM.cuts[0]) { const u = ease(0, FILM.cuts[0], t), z = ENGINE_Z + trainS(t) + 1.5; return { tgt: [tX(z), 2.4, z], azim: tDir(z) - 0.8 + 0.08 * u, pitchDeg: 42, dist: 42 - 5 * u, deep: false }; }
    if (t < FILM.cuts[1]) { const u = ease(FILM.cuts[0], FILM.cuts[1], t), z = ENGINE_Z + trainS(t) + 0.3; return { tgt: [tX(z), 2.2, z], azim: tDir(z) - Math.PI / 2 + 0.32 - 0.1 * u, pitchDeg: 40, dist: 42, deep: false }; }
    const u = ease(FILM.cuts[1], FILM.len, t); return { tgt: [tX(zc), 2.0, zc], azim: tDir(zc) - 0.45, pitchDeg: 44 + 6 * u, dist: 64 + 20 * u, deep: true };
  };
  const cam = (t) => { const c = shot(t); return { ...c, yaw: c.azim, pos: polarCameraPos({ target: c.tgt, azim: c.azim, pitchDeg: c.pitchDeg, dist: c.dist, time: t }) }; };
  const check = checkContinuity(cam, { duration: FILM.len, fps: FILM.fps, cuts: FILM.cuts });
  if (!check.ok) console.warn('papercraft: the camera path jumps', check.issues);
  let L0 = null, deepNow = null;
  H.setCameraController((t, dt, ctx) => {
    placeTrain(trainS(t));
    const c = cam(t);
    ctx.target.set(...c.tgt); ctx.camera.position.set(...c.pos); ctx.camera.lookAt(ctx.target);
    ctx.setFocus(...c.tgt); ctx.fitShadow(ctx.lights, ctx.target);
    if (!L0) L0 = { focusBand: ctx.post.o.focusBand, ramp: ctx.post.o.ramp, maxBlur: ctx.post.o.maxBlur };
    if (deepNow !== c.deep) { Object.assign(ctx.post.o, c.deep ? { focusBand: 0.5, ramp: 0.42, maxBlur: 10 } : L0); ctx.post.apply?.(); deepNow = c.deep; }   // the wide shot's deeper band
    STEAM.update(t, ctx.camera);
  });
  H.onRestart(() => placeTrain(0));
}

H.start();
