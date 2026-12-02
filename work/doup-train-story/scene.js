// Do Up brand-story diorama: a paper lace train running through three stops.
//
// PAPER SPEC
// BRIEF    Do Up Shoelace's brand story, told as one pop-up world a small paper train runs through. Four 4:5 frames,
//          one per story beat, in the brand's own support order: the overlooked detail -> Design -> Craft -> the
//          pair that changes. Calm, weighted, unhurried: the brand voice is restrained, so the world is low in
//          saturation and the train is a working train, not a toy. Must-nots: no invented brand facts, no product
//          colour claim (nothing here stands in for a real lace colour), no text in the render (the overlays are
//          added on the user's machine), no table or room edge, no horizon.
//          The only brand material used is what the brand files already state: the core claim, the Design -> Craft
//          -> Made in Taiwan order, the verified sentences, and the craft terms (扁織 / 包芯 / 菱格編織 / 8mm 扁帶).
// SUBJECT  a lace line that runs the length of the world. The twist: the rail IS a shoelace — two rails woven as a
//          flat braid, sleepers like the ladder of a lace. The train carries spools from the workshop to the shoes.
// STOCK    cardstock for the pieces, kraft for crates and the workshop, construction paper for the ground.
// PALETTE  ground #e7e0d3 / wash #dbd2c0 | lead violet #7f70b1, deep #574a84, pale #a99cd0 | accents cyan #54bdda
//          + cream #f7f1e4 | one warm note amber #e0a24c (the workshop's lit window) | kraft #c49a68, wood #ab7f4f,
//          steel #9aa6a8, ink #2a2218 | shadow leak #a8703a. Saturation held low: the brand's tone is quiet.
// LIGHT    the harness day set, key warm, fill 0.27, leak #a8703a; ao 1.75 for real contact (the first build measured
//          washed out without it).
// LENS     fovY 26, pitch 47, sharp band ~40 %, ao/contrast/exposure as the test scene settled them.
// FORMAT   4 x 1080x1350 (4:5 IG carousel), stills only. Each frame is a look() down the track at one stop.
// GROUND   pale worktop paper; the braided rail line curving through it with two bends per frame; ballast grit and
//          thread snippets in drifts. No water.
// LAYOUT   the rail runs from the top left to the bottom right. Stop 1 (z -34) the quiet platform with one pair of
//          shoes and their old lace; stop 2 (z -12) the colour yard: racks of lace rolls, the train loading;
//          stop 3 (z 6) the workshop: the loom shed, cones, spools; stop 4 (z 20) the arrival: the pair laced.
// MOTION   risen state only for stills; idle sway on the rolls and the plant.
// LIFE     dust motes in the light, two paper moths, cloud shadows.
// TYPES    box folds (train body, wagons, workshop), prismFold cylinders (boiler, funnel, spools, cones), layered
//          cards (hanks, hills, the shoes), single cards (tools, racks, signs), the printed page (rail, ground).
// SOUND    none.
// BANNED   look.md section 12; plus: no toy-train cuteness (no faces, no bright primaries), no text, no flags.
// QA       four 1080x1350 stills at the four stops + a 1600x900 overview + the ?test card.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { layeredCard, prismFold, clusterLayout } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { polarCameraPos, checkContinuity } from 'papercraft/lib/paper-motion.js';
import { createHarness } from './harness.js';

// ---- 1. palette ----------------------------------------------------------------------------------------------------
const C = {
  floor: '#e7e0d3', wash: '#dbd2c0', washCool: '#dfdcd0', ballast: '#c9c0ad',
  violet: '#7f70b1', violetDeep: '#574a84', violetPale: '#a99cd0', cyan: '#54bdda', cyanDeep: '#3d93ac',
  cream: '#f7f1e4', amber: '#e0a24c', canvas: '#efe6d6', rubber: '#ddd5c0',
  kraft: '#c49a68', kraftDeep: '#9e7546', wood: '#ab7f4f', woodDeep: '#86603a', steel: '#9aa6a8', ink: '#2a2218',
  leaf: '#7d9469', pot: '#c08a62', hill: '#b9b396', hillB: '#cbc3a4',
};
// the rail line: the leading line of every frame, bending twice in each. It runs from the top left to the bottom
// right of the world; the stops sit along it.
const railX = (z) => -4 + z * 0.62 + Math.sin(z * 0.14) * 3.4 + Math.sin(z * 0.088 + 1.6) * 3.0;
const railDir = (z) => Math.atan2(railX(z + 0.5) - railX(z - 0.5), 1);   // the yaw a piece on the rail takes
const STOPS = { platform: -34, yard: -12, works: 6, arrival: 20 };
// a point beside the rail: side units along the track's normal, so a row of pieces follows the curve
const railPt = (z, side = 0) => { const yaw = railDir(z); return [railX(z) + side * Math.cos(yaw), z - side * Math.sin(yaw)]; };

const H = createHarness({
  ground: C.floor, stock: '#f6eee0',
  bounds: { x0: -56, x1: 56, z0: -56, z1: 38 },
  view: { pitch: 47, dist: 60, target: [railX(-12), 1.2, -12] },
  testView: { dist: 30, target: [3, 1.5, -6] },
  light: { leak: '#a8703a' },
  lens: { ao: 1.75, aoRadius: 1.9, aoTint: '#4a2a10', exposure: 0.78, contrast: 1.2, shadowLift: 0.0, vignette: 0.07 },
  focus: [railX(-12), 1.4, -12], subject: [railX(-12), -12],
  roam: true,                                   // every stop is looked at from its own camera: print every row fully
  autoOpen: false, crossTurn: 40,               // the film raises the world itself, on a cue (motion.md section 11)
});
const { flags } = H;
let RES = 1;
const popup = (pts, paint, o = {}) => H.popup(pts, paint, { res: RES, ...o });
const D = P2.draw2;
let rnd = P2.rng(907);
const between = (a, b) => a + rnd() * (b - a);
const feltBase = (P, c, k = 0.1) => { P.gradient(P2.shade(c, k), P2.shade(c, -k * 1.6), 0.45); P.felt(0.5); };
const lift = (h, y) => { h.group.position.y += y; return h; };        // popup's base is for the walk field only
const TRAIN = [], TRAIN_Z0 = STOPS.yard + 5.4;                        // where the locomotive stands at t = 0
// a piece that rides the rail: its place along the train and to one side of the track, kept so the film can move it
const ride = (h, zAt, side = 0) => { TRAIN.push({ h, along: TRAIN_Z0 - zAt, side, y: h.group.position.y }); return h; };
const placeTrain = (headZ) => {
  for (const p of TRAIN) {
    const z = headZ - p.along, yaw = railDir(z);
    p.h.group.position.set(railX(z) + p.side * Math.cos(yaw), p.y, z - p.side * Math.sin(yaw));
    p.h.group.rotation.y = yaw;
  }
};

// ---- 2. the printed ground: the rail woven like a flat lace -------------------------------------------------------
H.printGround(({ g, ppu, X, Z, rnd: gr, washes, torn, band, ribbon, drifts }) => {
  washes([C.wash, C.wash, C.washCool, C.floor, C.wash]);
  // the ballast bed: a torn band of grey-warm paper under the track
  torn(band(railX, () => 2.5 + Math.sin(railX(0) * 0.1) * 0.1), P2.rgba(C.ballast, 0.85), 'rgba(252,248,238,0.6)');
  for (let k = 0, n = Math.round(26 * (H.bounds.z1 - H.bounds.z0)); k < n; k++) {   // grit, clustered on the bed
    const z = H.bounds.z0 + gr() * (H.bounds.z1 - H.bounds.z0), x = railX(z) + (gr() - 0.5) * 4.6, r = (0.05 + gr() * 0.07) * ppu;
    g.fillStyle = P2.rgba(gr() < 0.6 ? P2.shade(C.ballast, -0.3) : '#fff6e2', 0.5);
    g.beginPath(); g.ellipse(X(x), Z(z), r * 1.3, r, gr() * 3, 0, 7); g.fill();
  }
  // the sleepers: the rungs of the lace, laid before the rails
  for (let z = H.bounds.z0; z < H.bounds.z1; z += 1.5) {
    const a = railDir(z), cx = railX(z), w = 1.9, hw = 0.26;
    g.save(); g.translate(X(cx), Z(z)); g.rotate(-a);
    g.fillStyle = P2.rgba(C.woodDeep, 0.55); g.fillRect(-w * ppu, -hw * ppu, w * 2 * ppu, hw * 2 * ppu);
    g.fillStyle = P2.rgba(C.wood, 0.5); g.fillRect(-w * ppu, -hw * ppu, w * 2 * ppu, hw * 0.8 * ppu);
    g.restore();
  }
  // the two rails, printed as a flat braid: the brand's own weave standing in for steel
  for (const side of [-1, 1]) {
    ribbon((z) => railX(z) + side * 1.05, 0.34, P2.rgba(C.violetDeep, 0.75), undefined, undefined, 0.05);
    ribbon((z) => railX(z) + side * 1.05, 0.18, P2.rgba(C.violet, 0.9), undefined, undefined, 0.05);
  }
  for (let k = 0, n = Math.round(5 * (H.bounds.z1 - H.bounds.z0)); k < n; k++) {   // the braid's herringbone ticks
    const z = H.bounds.z0 + gr() * (H.bounds.z1 - H.bounds.z0), side = gr() < 0.5 ? -1 : 1, s = gr() < 0.5 ? 1 : -1;
    const x = railX(z) + side * 1.05, l = 0.26 * ppu;
    g.strokeStyle = P2.rgba(k % 5 === 0 ? C.cyan : C.violetPale, 0.5); g.lineWidth = 0.07 * ppu;
    g.beginPath(); g.moveTo(X(x) - l / 2, Z(z) - l / 2 * s); g.lineTo(X(x) + l / 2, Z(z) + l / 2 * s); g.stroke();
  }
  // thread snippets and chalk ticks away from the track, gathered in drifts
  drifts((x, y) => {
    const q = gr();
    if (q < 0.45) {
      g.strokeStyle = P2.rgba([C.violet, C.cyan, C.violetPale, C.cream][Math.floor(gr() * 4)], 0.62); g.lineWidth = 2.0;
      const a = gr() * 6.283, l = 4 + gr() * 7;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.6, y + Math.sin(a) * l * 0.6 - 2, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
    } else if (q < 0.78) {
      g.strokeStyle = P2.rgba('#f0e8d6', 0.45); g.lineWidth = 1.7;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (gr() - 0.5) * 6, y + (gr() - 0.5) * 6); g.stroke();
    } else {
      g.fillStyle = P2.rgba(gr() < 0.5 ? C.steel : C.kraftDeep, 0.5);
      g.beginPath(); g.ellipse(x, y, 1.6, 1.1, gr() * 3, 0, 7); g.fill();
    }
  }, { n: 6500, inside: 0.4 });
});

// ---- 3. the pieces ---------------------------------------------------------------------------------------------
// a spool of lace: a short folded cylinder, the wind between two pale flanges
const paintSpoolWall = (col) => (P) => {
  const { box } = P;
  feltBase(P, P2.shade(col, -0.08), 0.1);
  P.layer((g) => { g.fillStyle = C.cream; g.fillRect(box.x0 - 1, box.y1 - box.h * 0.18, box.w + 2, box.h * 0.2); g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.18 + 1); }, C.cream, { rim: 0.85 });
  P.marks('stripe', { color: P2.shade(col, -0.3), alpha: 0.45, size: 0.08, region: { ...box, y0: box.y0 + box.h * 0.22, y1: box.y1 - box.h * 0.22 } });
  P.layer((g) => { g.fillStyle = P2.shade(C.ink, 0.3); g.fillRect(box.x0 - 1, box.y0 + box.h * 0.19, box.w + 2, box.h * 0.025); }, P2.shade(C.ink, 0.3), { lip: 0.5 });
  P.innerShade(P2.shade(col, -0.6), { alpha: 0.36, blurPx: 9 });
};
const paintSpoolTop = (col) => (P) => {
  const { box } = P;
  feltBase(P, C.cream, 0.08);
  P.layer(P2.shape.ngon(18, Math.min(box.w, box.h) * 0.34), P2.shade(col, -0.05), { rim: 0.9, lip: 1 });
  P.draw((g) => { g.strokeStyle = P2.rgba(P2.shade(col, -0.35), 0.5); g.lineWidth = Math.max(1.6 * P.px, box.h * 0.02); for (let k = 1; k <= 3; k++) { g.beginPath(); g.arc(0, 0, Math.min(box.w, box.h) * (0.1 + k * 0.07), 0, 7); g.stroke(); } });
  P.innerShade('#4a3a22', { alpha: 0.3, blurPx: 8 });
};
function spool(x, z, { r = 1.3, h = 1.6, col = C.violet, yaw = 0, seed = 7, parent = null, base = 0, order = null } = {}) {
  const node = prismFold(P2.shape.ngon(10, r), { h, roof: 'flat', paper: H.paper, seed, center: true,
    paints: { wall: paintSpoolWall(col), roof: paintSpoolTop(col) }, print: H.cardOpts(x, z) });
  return popup(null, null, { node, height: h, x, z, yaw, parent, base, level: base > 0, order, solid: parent ? 0 : r * 0.9 });
}

// a cone of yarn: an ngon prism with a pyramid top
function cone(x, z, { r = 0.9, h = 2.2, col = C.cyan, seed = 11, parent = null, order = null } = {}) {
  const node = prismFold(P2.shape.ngon(9, r), { h, roof: 'pyramid', roofH: 1.3, paper: H.paper, seed, center: true,
    paints: {
      wall: (P) => { const { box } = P; feltBase(P, col, 0.1); P.marks('hatch', { color: P2.shade(col, -0.34), alpha: 0.4, size: 0.06, angle: 0.55 }); P.marks('hatch', { color: C.cream, alpha: 0.3, size: 0.08, angle: -0.5 }); P.layer((g) => { g.fillStyle = C.cream; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.14 + 1); }, C.cream, { rim: 0.8 }); P.innerShade(P2.shade(col, -0.6), { alpha: 0.34, blurPx: 8 }); },
      roof: (P) => { feltBase(P, P2.shade(col, 0.12), 0.1); P.marks('hatch', { color: P2.shade(col, -0.3), alpha: 0.35, size: 0.08, angle: 0.4 }); P.innerShade('#4a3a22', { alpha: 0.28, blurPx: 7 }); },
    }, print: H.cardOpts(x, z) });
  return popup(null, null, { node, height: h + 1.3, x, z, parent, order, solid: parent ? 0 : r * 0.9 });
}

// a roll of lace seen from the side: the wound body and the spiral end
const paintRoll = (col) => (P) => {
  const { box } = P, cx = box.x0 + box.w * 0.3, cy = box.y0 + box.h * 0.5, R = box.h * 0.4;
  feltBase(P, P2.shade(col, 0.04), 0.1);
  P.layer((g) => { g.fillStyle = P2.shade(col, -0.24); for (let k = 0; k < 4; k++) g.fillRect(box.x0 + box.w * (0.36 + k * 0.16), box.y0 + box.h * 0.1, box.w * 0.07, box.h * 0.8); }, P2.shade(col, -0.24), { lip: 0.9 });
  P.layer((g) => { g.fillStyle = C.cream; g.beginPath(); g.ellipse(cx, cy, R * 0.92, R, 0, 0, 7); g.fill(); }, C.cream, { rim: 0.9, lip: 1 });
  P.layer((g) => { g.strokeStyle = P2.shade(col, -0.1); g.lineWidth = R * 0.2; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(cx, cy, R * (0.66 - k * 0.22), k * 1.1, k * 1.1 + 5.1); g.stroke(); } }, P2.shade(col, -0.1), { lip: 0.8 });
  P.layer((g) => { g.fillStyle = P2.shade(C.ink, 0.3); g.beginPath(); g.arc(cx, cy, R * 0.12, 0, 7); g.fill(); }, P2.shade(C.ink, 0.3), { lip: 0.5 });
  P.draw((g) => {
    g.strokeStyle = P2.rgba(C.cream, 0.85); g.lineWidth = Math.max(1.6 * P.px, box.h * 0.06);
    g.beginPath(); g.moveTo(box.x1 - box.w * 0.22, box.y0 + box.h * 0.7); g.quadraticCurveTo(box.x1 - box.w * 0.06, box.y0 + box.h * 0.55, box.x1 - box.w * 0.1, box.y0 + box.h * 0.26); g.stroke();
    g.fillStyle = P2.rgba(C.cyan, 0.9); g.beginPath(); g.arc(box.x1 - box.w * 0.1, box.y0 + box.h * 0.24, box.h * 0.055, 0, 7); g.fill();
  });
  P.innerShade(P2.shade(col, -0.6), { alpha: 0.36, blurPx: 9 });
};

// a hank of lace: a mound card with the coil and its paper band
const paintHank = (c) => (P) => {
  const { box } = P;
  feltBase(P, c, 0.09);
  P.layer((g) => { g.strokeStyle = P2.shade(c, -0.22); g.lineWidth = box.h * 0.16; g.lineCap = 'round'; for (let k = 0; k < 4; k++) { const t = k / 4; g.beginPath(); g.arc(box.x0 + box.w * (0.3 + t * 0.4), box.y0 + box.h * 0.1, box.h * (0.5 + t * 0.16), Math.PI * 0.08, Math.PI * 0.92); g.stroke(); } }, P2.shade(c, -0.22), { lip: 0.9 });
  P.layer((g) => { g.fillStyle = C.cyan; D.rect(g, box.x0 + box.w * 0.42, box.y0 + box.h * 0.12, box.w * 0.16, box.h * 0.7, box.w * 0.02); }, C.cyan, { lip: 1 });
  P.layer((g) => { g.fillStyle = P2.shade(C.ink, 0.28); g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.1 + 1); }, P2.shade(C.ink, 0.28), { lip: 0.5 });
  P.marks('dab', { color: P2.shade(c, -0.45), alpha: 0.3, size: 0.07, density: 0.8 });
  P.innerShade(P2.shade(c, -0.6), { alpha: 0.34, blurPx: 9 });
};

// the sneaker, built part by part: every fill is its own cut layer, colour-blocked in the brand's two colours
const sneakerPiece = (len, laceCol, dir = 1) => {
  const trim = laceCol === C.violet ? C.cyanDeep : C.violet;
  const u = (v) => v * len, ux = (v) => v * len * dir;
  return P2.drawnPiece((g, ink) => {
    const rect = (x, y, w, h, r = 0) => D.rect(g, ux(dir > 0 ? x : -x - w), u(y), u(w), u(h), u(r));
    const poly = (pts) => D.poly(g, pts.map(([x, y]) => [ux(x), u(y)]));
    const ell = (x, y, rx, ry) => D.ell(g, ux(x), u(y), u(rx), u(ry));
    g.fillStyle = ink(P2.shade(C.rubber, -0.32));
    poly([[-0.46, 0.02], [-0.47, 0.14], [0.44, 0.14], [0.52, 0.2], [0.56, 0.14], [0.5, 0.02], [0.2, 0], [-0.3, 0]]);
    g.fillStyle = ink(P2.mix(C.rubber, trim, 0.22));
    poly([[-0.47, 0.12], [0.52, 0.18], [0.52, 0.28], [-0.46, 0.26]]);
    g.fillStyle = ink(C.canvas);
    poly([[-0.46, 0.24], [0.5, 0.26], [0.52, 0.36], [0.44, 0.42], [0.3, 0.46], [0.16, 0.48],
      [0.02, 0.52], [-0.12, 0.58], [-0.26, 0.66], [-0.4, 0.68], [-0.45, 0.54]]);
    g.fillStyle = ink(trim);
    poly([[-0.45, 0.26], [-0.44, 0.56], [-0.28, 0.64], [-0.22, 0.34]]);
    g.fillStyle = ink(trim); ell(0.36, 0.33, 0.16, 0.08);
    g.fillStyle = ink(C.cream); ell(-0.33, 0.63, 0.12, 0.07);
    g.fillStyle = ink(P2.shade(laceCol, -0.18));
    poly([[-0.18, 0.6], [0.0, 0.5], [-0.06, 0.38], [-0.22, 0.46]]);
    g.fillStyle = ink(laceCol);
    for (let i = 0; i < 4; i++) {
      const t = i / 4, x0 = -0.18 + t * 0.2, y0 = 0.56 - t * 0.1;
      poly([[x0, y0], [x0 + 0.09, y0 - 0.09], [x0 + 0.12, y0 - 0.06], [x0 + 0.03, y0 + 0.03]]);
      poly([[x0 + 0.09, y0], [x0, y0 - 0.09], [x0 + 0.03, y0 - 0.12], [x0 + 0.12, y0 - 0.03]]);
    }
    g.fillStyle = ink(P2.shade(C.ink, 0.3)); rect(-0.46, 0.235, 0.98, 0.024);
    g.fillStyle = ink(C.steel, 'print');
    for (let i = 0; i < 4; i++) for (const k of [0, 1]) { const t = i / 4; D.ell(g, ux(-0.19 + t * 0.2 + k * 0.08), u(0.58 - t * 0.1 - k * 0.08), u(0.016), u(0.016)); }
    g.fillStyle = ink(P2.rgba(C.ink, 0.3), 'print');
    for (let i = 0; i < 22; i++) D.ell(g, ux(-0.43 + i * 0.043), u(0.285 + i * 0.0022), u(0.012), u(0.006));
  }, { w: 1.25 * len, h: 0.78 * len, name: 'sneaker' });
};
const toeCard = (len) => P2.fromDrawing((g) => { D.rect(g, -0.18, 0, 0.36, 0.08, 0.04); D.ell(g, 0, 0.12, 0.18, 0.1); }, { w: 0.42, h: 0.26, name: 'toe' }).map(([x, y]) => [x * len, y * len]);
const paintToe = (P) => {
  feltBase(P, P2.shade(C.canvas, -0.05), 0.08);
  P.layer((g) => { const { box } = P; g.fillStyle = P2.shade(C.rubber, -0.14); g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.3 + 1); }, C.rubber, { rim: 0.6 });
  P.innerShade('#4a3a22', { alpha: 0.3, blurPx: 7 });
};
function sneaker(x, z, { yaw = 0, scale = 1, flip = false, lace = C.violet, len = 5.2 } = {}) {
  const [pts, paint] = sneakerPiece(len, lace, flip ? -1 : 1);
  const node = layeredCard([
    { pts, paint },
    { pts: toeCard(len).map(([px, py]) => [(flip ? -1 : 1) * (px + len * 0.3), py + len * 0.12]), z: 0.4, paint: paintToe },
  ], H.cardOpts(x, z, scale, null, RES));
  return popup(null, null, { node, height: len * 0.6, x, z, yaw, scale, solid: len * 0.3 });
}

// a crate / shed box: a rect prism with a flat lid
const paintBoxWall = (col, { label = false, window: win = false } = {}) => (P) => {
  const { box } = P;
  feltBase(P, col, 0.1);
  P.layer((g) => { g.fillStyle = P2.shade(col, -0.2); g.fillRect(box.x0 - 1, box.y1 - box.h * 0.18, box.w + 2, box.h * 0.2); }, P2.shade(col, -0.2), { rim: 0.8 });
  P.marks('brick', { color: P2.shade(col, -0.3), alpha: 0.28, size: 0.1, density: 0.7, region: { ...box, y1: box.y1 - box.h * 0.2 } });
  if (label) {
    P.layer((g) => { g.fillStyle = C.cream; D.rect(g, box.x0 + box.w * 0.26, box.y0 + box.h * 0.3, box.w * 0.48, box.h * 0.3, box.w * 0.03); }, C.cream, { lip: 1 });
    P.draw((g) => { g.strokeStyle = P2.rgba(C.ink, 0.4); g.lineWidth = Math.max(1.6 * P.px, box.h * 0.03); for (const t of [0.4, 0.5]) { g.beginPath(); g.moveTo(box.x0 + box.w * 0.31, box.y0 + box.h * t); g.lineTo(box.x0 + box.w * (t > 0.45 ? 0.56 : 0.66), box.y0 + box.h * t); g.stroke(); } });
  }
  if (win) {                                                           // the workshop's lit window: printed, and it glows
    P.layer((g) => { g.fillStyle = P2.shade(C.wood, -0.1); D.rect(g, box.x0 + box.w * 0.18, box.y0 + box.h * 0.42, box.w * 0.64, box.h * 0.34, box.w * 0.015); }, P2.shade(C.wood, -0.1), { lip: 1 });
    P.layer((g) => { g.fillStyle = C.amber; D.rect(g, box.x0 + box.w * 0.22, box.y0 + box.h * 0.46, box.w * 0.56, box.h * 0.26, box.w * 0.01); }, C.amber, { lip: 0.8 });
    P.glow((g) => { D.rect(g, box.x0 + box.w * 0.22, box.y0 + box.h * 0.46, box.w * 0.56, box.h * 0.26, box.w * 0.01); });
    P.draw((g) => { g.strokeStyle = P2.rgba(C.woodDeep, 0.7); g.lineWidth = Math.max(1.6 * P.px, box.w * 0.012); g.beginPath(); g.moveTo(box.x0 + box.w * 0.5, box.y0 + box.h * 0.46); g.lineTo(box.x0 + box.w * 0.5, box.y0 + box.h * 0.72); g.stroke(); });
  }
  P.innerShade(P2.shade(col, -0.6), { alpha: 0.36, blurPx: 10 });
};
const paintBoxLid = (col) => (P) => {
  const { box } = P;
  feltBase(P, P2.shade(col, 0.1), 0.08);
  P.layer((g) => { g.fillStyle = P2.shade(col, -0.16); D.rect(g, box.x0 + box.w * 0.08, box.y0 + box.h * 0.12, box.w * 0.84, box.h * 0.76, box.w * 0.02); }, P2.shade(col, -0.16), { rim: 0.7 });
  P.marks('dot', { color: C.cream, alpha: 0.3, size: 0.03, density: 0.5 });
  P.innerShade('#4a3a22', { alpha: 0.26, blurPx: 8 });
};
function boxPiece(x, z, { w = 5, d = 3.6, h = 2.6, col = C.kraft, yaw = 0, seed = 21, label = false, win = false, base = 0, lid = true, parent = null, order = null } = {}) {
  const node = prismFold([[-w / 2, 0], [w / 2, 0], [w / 2, -d], [-w / 2, -d]], { h, roof: lid ? 'flat' : 'none', paper: H.paper, seed, center: true,
    paints: { wall: paintBoxWall(col, { label, window: win }), roof: paintBoxLid(col) }, print: H.cardOpts(x, z) });
  const handle = popup(null, null, { node, height: h, x, z, yaw, base, level: base > 0, parent, order, solid: parent ? 0 : Math.max(w, d) * 0.45 });
  if (win) H.glowing(handle.group);
  return handle;
}

// ---- 4. the train: a locomotive and three wagons, each a folded body on the rail ------------------------------------
// the wheels are printed on the body's sides (a card seen edge-on is a sliver: never cut them as discs)
const paintLocoSide = (P) => {
  const { box } = P;
  feltBase(P, C.violetDeep, 0.1);
  P.layer((g) => { g.fillStyle = C.violet; g.fillRect(box.x0 - 1, box.y0 + box.h * 0.3, box.w + 2, box.h * 0.4); }, C.violet, { rim: 0.8 });   // the body band
  P.layer((g) => { g.fillStyle = C.cream; g.fillRect(box.x0 - 1, box.y1 - box.h * 0.16, box.w + 2, box.h * 0.18); }, C.cream, { rim: 0.85 });  // the roof band
  P.layer((g) => {                                                     // the wheels, printed: three big, one small
    g.fillStyle = P2.shade(C.ink, 0.3);
    for (const [cx, r] of [[0.2, 0.17], [0.46, 0.17], [0.72, 0.17], [0.9, 0.1]]) { g.beginPath(); g.arc(box.x0 + box.w * cx, box.y0 + box.h * 0.2, box.h * r, 0, 7); g.fill(); }
  }, P2.shade(C.ink, 0.3), { lip: 0.6 });
  P.draw((g) => {                                                      // the rods and hubs
    g.strokeStyle = P2.rgba(C.steel, 0.85); g.lineWidth = Math.max(1.6 * P.px, box.h * 0.035);
    g.beginPath(); g.moveTo(box.x0 + box.w * 0.2, box.y0 + box.h * 0.2); g.lineTo(box.x0 + box.w * 0.72, box.y0 + box.h * 0.2); g.stroke();
    g.fillStyle = P2.rgba(C.cream, 0.8);
    for (const cx of [0.2, 0.46, 0.72]) { g.beginPath(); g.arc(box.x0 + box.w * cx, box.y0 + box.h * 0.2, box.h * 0.04, 0, 7); g.fill(); }
  });
  P.innerShade(P2.shade(C.violetDeep, -0.6), { alpha: 0.36, blurPx: 10 });
};
const paintWagonSide = (col) => (P) => {
  const { box } = P;
  feltBase(P, col, 0.1);
  P.layer((g) => { g.fillStyle = P2.shade(col, -0.24); for (let k = 0; k < 5; k++) g.fillRect(box.x0 + box.w * (0.08 + k * 0.18), box.y0 + box.h * 0.34, box.w * 0.06, box.h * 0.56); }, P2.shade(col, -0.24), { lip: 0.9 });   // the stakes of an open wagon
  P.layer((g) => { g.fillStyle = C.cream; g.fillRect(box.x0 - 1, box.y0 + box.h * 0.3, box.w + 2, box.h * 0.1); }, C.cream, { rim: 0.8 });
  P.layer((g) => { g.fillStyle = P2.shade(C.ink, 0.3); for (const cx of [0.24, 0.72]) { g.beginPath(); g.arc(box.x0 + box.w * cx, box.y0 + box.h * 0.16, box.h * 0.15, 0, 7); g.fill(); } }, P2.shade(C.ink, 0.3), { lip: 0.6 });
  P.draw((g) => { g.fillStyle = P2.rgba(C.cream, 0.8); for (const cx of [0.24, 0.72]) { g.beginPath(); g.arc(box.x0 + box.w * cx, box.y0 + box.h * 0.16, box.h * 0.035, 0, 7); g.fill(); } });
  P.innerShade(P2.shade(col, -0.6), { alpha: 0.36, blurPx: 9 });
};
// one car: a folded body on the rail at z, turned along it, with whatever it carries standing on its deck
function car(z, { w = 4.6, d = 2.3, h = 1.5, col = C.kraft, loco = false, seed = 31, cargo = null, open: openTop = false } = {}) {
  const x = railX(z), yaw = railDir(z);
  const fwd = (dd) => [x + Math.sin(yaw) * dd, z + Math.cos(yaw) * dd];   // along the track, not across it
  const node = prismFold([[-w / 2, 0], [w / 2, 0], [w / 2, -d], [-w / 2, -d]], { h, roof: openTop ? 'none' : 'flat', paper: H.paper, seed, center: true,
    paints: { wall: loco ? paintLocoSide : paintWagonSide(col), roof: paintBoxLid(loco ? C.violet : col) }, print: H.cardOpts(x, z) });
  const handle = popup(null, null, { node, height: h, x, z, yaw, solid: w * 0.4 });
  ride(handle, z);
  if (loco) {                                                          // the boiler, the funnel and the cab, ON the body
    const bz = fwd(1.0);
    const boiler = prismFold(P2.shape.ngon(10, 0.95), { h: 1.9, roof: 'flat', paper: H.paper, seed: seed + 1, center: true,
      paints: { wall: paintSpoolWall(C.violet), roof: paintSpoolTop(C.violet) }, print: H.cardOpts(x, z) });
    ride(lift(popup(null, null, { node: boiler, height: 1.9, x: bz[0], z: bz[1], yaw, level: true }), h), z + 1.0);
    const fz = fwd(1.9);
    const funnel = prismFold(P2.shape.ngon(8, 0.34), { h: 1.1, roof: 'flat', paper: H.paper, seed: seed + 2, center: true,
      paints: { wall: (P) => { feltBase(P, C.ink, 0.18); P.layer((g) => { const { box } = P; g.fillStyle = C.cream; g.fillRect(box.x0 - 1, box.y1 - box.h * 0.2, box.w + 2, box.h * 0.22); }, C.cream, { rim: 0.8 }); P.innerShade('#140e08', { alpha: 0.4, blurPx: 6 }); },
        roof: (P) => { feltBase(P, P2.shade(C.ink, 0.2), 0.12); P.innerShade('#140e08', { alpha: 0.3, blurPx: 5 }); } }, print: H.cardOpts(x, z) });
    ride(lift(popup(null, null, { node: funnel, height: 1.1, x: fz[0], z: fz[1], yaw, level: true }), h + 1.9), z + 1.9);
    const cz = fwd(-1.3);
    ride(lift(boxPiece(cz[0], cz[1], { w: 1.8, d: d * 0.92, h: 2.2, col: C.violetDeep, yaw, seed: seed + 3, win: true }), h), z - 1.3);
  }
  if (cargo) cargo(x, z, yaw, h, fwd);
  return handle;
}

// ---- 5. the world ---------------------------------------------------------------------------------------------------
const keepOut = [], mark = (x, z, r) => keepOut.push([x, z, r]);
const railDist = (x, z) => { let d = 1e9; for (let s = -6; s <= 6; s += 0.25) d = Math.min(d, Math.hypot(x - railX(z + s), s)); return d; };
const TRAIN_HALF = 1.35;                                              // the widest car across the track, plus its card
// warn at build time if a piece laid beside the track is inside the train's envelope anywhere along its length
function clearOfTrain(name, x, z, yaw, w, d, extra = 0.4) {
  // three's rotation.y maps local x to (cos, -sin): world -> local is the transpose of that
  const ca = Math.cos(yaw), sa = Math.sin(yaw);
  let worst = Infinity;
  for (let s2 = -40; s2 <= 40; s2 += 0.25) {                          // walk the rail past the piece
    const rz = z + s2, rx = railX(rz);
    const ux = (rx - x) * ca - (rz - z) * sa, uz = (rx - x) * sa + (rz - z) * ca;   // into the piece's own frame
    const dx = Math.max(Math.abs(ux) - w / 2, 0), dz = Math.max(Math.abs(uz) - d / 2, 0);
    worst = Math.min(worst, Math.hypot(dx, dz));
  }
  if (worst < TRAIN_HALF + extra) console.warn(`papercraft: the train sweeps through "${name}": ${worst.toFixed(2)} units of clearance, needs ${(TRAIN_HALF + extra).toFixed(2)}`);
  return worst;
}
const free = (x, z, m = 0) => railDist(x, z) > 3.4 + m && keepOut.every(([hx, hz, r]) => Math.hypot(x - hx, z - hz) > r + m);

const POOL = {};
const pool = (name, n, make, { res = 0.8 } = {}) => { POOL[name] = Array.from({ length: n }, (_, i) => { const [pts, paint] = make(i); return { pts, mat: H.printed(pts, paint, { res }) }; }); };
const stamp = (name, x, z, o = {}) => { const list = POOL[name], v = list[Math.floor(rnd() * list.length)]; return popup(v.pts, null, { materials: v.mat, x, z, ...o }); };
function buildPools() {
  const cols = [C.violet, C.cyan, C.violetPale, C.violetDeep];
  pool('roll', 4, (i) => { const w = 2.2 + i * 0.24; return [P2.shape.roundedRect(w, w * 0.56, 0.22).map(([x, y]) => [x, y + w * 0.28]), paintRoll(cols[i])]; });
  pool('hank', 4, (i) => { const r = P2.rng(61 + i), w = 2.9 + i * 0.3; return [P2.roughen(P2.shape.mound(r, { w, h: w * 0.48, lobes: 5, depth: 0.16 }), r), paintHank(cols[i])]; });
  pool('crate', 2, (i) => [P2.shape.roundedRect(2.6 + i * 0.3, 1.8 + i * 0.2, 0.12).map(([x, y]) => [x, y + (1.8 + i * 0.2) / 2]),
    (P) => { const { box } = P; feltBase(P, C.kraft, 0.1); P.layer((g) => { g.fillStyle = C.kraftDeep; g.fillRect(box.x0 - 1, box.y0 + box.h * 0.42, box.w + 2, box.h * 0.16); }, C.kraftDeep, { rim: 0.8 }); P.marks('brick', { color: P2.shade(C.kraft, -0.32), alpha: 0.3, size: 0.14, density: 0.6 }); P.innerShade(P2.shade(C.kraft, -0.6), { alpha: 0.34, blurPx: 8 }); }]);
  pool('grass', 3, (i) => { const r = P2.rng(91 + i), w = 2.4 + i * 0.4; return [P2.shape.mound(r, { w, h: w * 0.55, lobes: 7, depth: 0.4 }),
    (P) => { const { box } = P; feltBase(P, C.leaf, 0.12); P.marks('tick', { color: P2.shade(C.leaf, -0.34), alpha: 0.4, size: 0.1, angle: 0.3 }); P.layer((g) => { g.fillStyle = P2.mix(C.leaf, C.cream, 0.3); for (let k = 0; k < 9; k++) P2.fillLeaf(g, box.x0 + box.w * (0.12 + k * 0.09), box.y0 + box.h * (0.2 + (k % 3) * 0.2), box.h * 0.3, 1.1 + (k % 2) * 0.6); }, P2.mix(C.leaf, C.cream, 0.3), { lip: 1 }); P.innerShade(P2.shade(C.leaf, -0.6), { alpha: 0.34, blurPx: 8 }); }]; });
}

// a layered backdrop hill: nested cards stepped in value, never a raised block of terrain
function hills(x, z, { w = 14, h = 6, n = 3, col = C.hill, yaw = 0, name = 'hill' } = {}) {
  clearOfTrain(name, x, z, yaw, w, 2.0);
  const peak = (ww, hh, lean) => { const p = [[ww / 2, 0]]; for (let i = 1; i < 26; i++) { const t = i / 26, px = ww / 2 - t * ww, k = Math.min(1, Math.abs(px / (ww / 2) - lean)); p.push([px, hh * (1 - Math.pow(k, 1.8)) * (0.95 + 0.05 * Math.sin(t * 9))]); } p.push([-ww / 2, 0]); return p; };
  const layers = Array.from({ length: n }, (_, k) => ({
    pts: P2.roughen(peak(w * (1 - k * 0.12), h * (1 - k * 0.2), 0.16 + (k % 2 ? 0.08 : -0.05)), rnd),
    paint: (P) => { const c = P2.shade(col, -0.18 + k * 0.13); feltBase(P, c, 0.1); P.layer((g) => { const { box } = P; g.fillStyle = P2.shade(c, 0.12); g.fillRect(box.x0 - 1, box.y1 - box.h * 0.12, box.w + 2, box.h * 0.14); }, P2.shade(c, 0.12), { rim: 0.7 }); P.marks('tick', { color: P2.shade(c, -0.3), alpha: 0.25, size: 0.05, angle: 0.6 }); P.innerShade(P2.shade(c, -0.6), { alpha: 0.3, blurPx: 10 }); },
    z: k * 0.5,
  }));
  return popup(null, null, { node: layeredCard(layers.map((L, k) => ({ ...L, pts: L.pts.map(([px, py]) => [px + (k - 1) * w * 0.1, py]) })), H.cardOpts(x, z, 1, null, RES)), height: h, x, z, yaw, solid: w * 0.45 });
}

if (flags.TEST) {
  buildPools();
  car(-4, { loco: true, seed: 41 });
  spool(7.5, -2.5, { r: 1.3, h: 1.6, col: C.cyan, seed: 9 });
  sneaker(0.5, -9, { yaw: -0.3, lace: C.violet });
} else {
  buildWorld();
}

function buildWorld() {
  buildPools();
  // --- the train, standing at the colour yard: the locomotive and three open wagons, each loaded
  const Z0 = STOPS.yard;
  car(Z0 + 5.4, { loco: true, seed: 41 });
  [[Z0 + 0.6, C.violetDeep, 43, C.violet], [Z0 - 4.6, C.violetDeep, 45, C.cyan], [Z0 - 9.8, C.violetDeep, 47, C.violetPale]].forEach(([z, col, seed, load]) => {
    // open wagons: the load is what the camera sees from above, so the spools stand inside, proud of the sides
    car(z, { w: 4.4, d: 2.3, h: 1.3, col, seed, open: true, cargo: (x, cz, yaw, ch, fwd) => {
      for (const [dd, c, sd] of [[-1.0, load, seed + 1], [1.0, P2.shade(load, -0.18), seed + 2]]) {
        const [sx, sz] = fwd(dd);
        ride(spool(sx, sz, { r: 0.95, h: 1.7, col: c, seed: sd, yaw }), z + dd);
      }
    } });
    mark(railX(z), z, 3.6);
  });
  mark(railX(Z0 + 5.4), Z0 + 5.4, 4.2);

  // --- stop 1, the platform (frame 1): the quiet end of the line. One pair of shoes with a tired lace, a bench,
  //     a lamp. Nothing else: the beat is "the detail nobody looks at".
  {
    const z = STOPS.platform, x = railX(z), yaw = railDir(z), off = 5.8;
    const px = x + Math.cos(yaw) * off, pz = z - Math.sin(yaw) * off;
    boxPiece(px, pz, { w: 9, d: 3.2, h: 0.9, col: C.cream, yaw, seed: 51 });           // the platform: a low deck
    clearOfTrain('platform deck', px, pz, yaw, 9, 3.2);
    sneaker(px + Math.cos(yaw) * 0.2 - 1.2, pz - 1.1, { yaw: yaw - 0.35, lace: C.violetPale, len: 4.4, scale: 1.05 });
    sneaker(px + 1.6, pz - 0.4, { yaw: yaw - 0.2, lace: C.violetPale, len: 4.4, scale: 1.05, flip: true });
    stamp('crate', px + 4.2, pz + 0.6, { yaw: yaw + 0.2, scale: 1.1 });
    stamp('grass', px - 5.4, pz + 1.8, { scale: 1.2, sway: 0.6 });
    H.spots.platform = [px - 1, pz - 2, 0, 0];
    // the platform's own small dressing: a lamp post, a crate stack, a bench-like low box, tufts along the edge
    boxPiece(px - 4.6, pz + 0.4, { w: 2.2, d: 1.6, h: 1.0, col: C.wood, yaw, seed: 53 });
    stamp('crate', px + 3.0, pz + 1.4, { yaw: yaw - 0.3, scale: 0.9 });
    stamp('hank', px - 2.6, pz + 1.2, { yaw: 0.3, scale: 0.8, sway: 0.5 });
    for (const [dx, dz, sc] of [[-7.5, -2.2, 1.0], [6.5, -2.6, 0.9], [-9.5, 2.6, 1.1], [8.5, 2.2, 1.0], [2.0, -3.4, 0.8]])
      stamp('grass', px + dx, pz + dz, { scale: sc, sway: 0.6, yaw: (rnd() - 0.5) * 0.6 });
    mark(px, pz, 7.5);
    hills(x - 21, z - 9, { w: 15, h: 6.5, n: 3, col: C.hill, yaw: 0.2, name: 'platform hill L' }); mark(x - 21, z - 9, 7);
    hills(x + 14, z - 12, { w: 13, h: 5.5, n: 3, col: C.hillB, yaw: -0.15, name: 'platform hill R' }); mark(x + 14, z - 12, 6.5);
  }

  // --- stop 2, the colour yard (frame 2, Design): racks of rolls in the brand's family, waiting to be loaded
  {
    const z = STOPS.yard, x = railX(z), yaw = railDir(z), off = 5.4;
    const yx = x + Math.cos(yaw) * off, yz = z - Math.sin(yaw) * off;
    H.spots.yard = [(x + yx) / 2, (z + yz) / 2 + 1, 0, 0];
    // the racks step back ALONG the rail at a constant distance from it: laid out on a straight line instead, the
    // curve brought the far one into the train's path (the clearance check caught it at 0.05 units)
    for (let k = 0; k < 3; k++) {
      const rz0 = z + 2.0 + k * 3.2, rw = 7.0 - k * 0.6, rh = 0.9 + k * 0.35;
      const [rx, rz] = railPt(rz0, off + k * 1.3), ry = railDir(rz0);
      const rack = boxPiece(rx, rz, { w: rw, d: 1.6, h: rh, col: C.wood, yaw: ry, seed: 61 + k });
      clearOfTrain(`rack ${k}`, rx, rz, ry, rw, 1.6);
      for (let i = 0; i < 3; i++) {                                     // the rolls stand on the rack's deck
        const t = (i - 1) * 2.2, ox = rx - t * Math.sin(ry), oz = rz + t * Math.cos(ry);
        lift(stamp('roll', ox, oz, { scale: 0.95, yaw: ry + (rnd() - 0.5) * 0.25, level: true, order: rack.order + 0.5 }), rh);
      }
      mark(rx, rz, 4.2);
    }
    for (const [dx, dz] of [[-6.5, 1.5], [-4.6, 4.2], [7.2, 2.0]]) { stamp('hank', yx + dx, yz + dz, { yaw: (rnd() - 0.5) * 0.7, scale: 1.0, sway: 0.5 }); mark(yx + dx, yz + dz, 2.2); }
    stamp('crate', yx - 8.6, yz - 0.5, { yaw: 0.3, scale: 1.2 }); mark(yx - 8.6, yz - 0.5, 2.4);
  }

  // --- stop 3, the workshop (frame 3, Craft): the weaving shed with its lit window, cones of yarn, the loom's
  //     warp printed on a standing frame, crates of finished lace going out to the rail
  {
    const z = STOPS.works, x = railX(z), yaw = railDir(z), off = 8.4;
    const wx = x + Math.cos(yaw) * off, wz = z - Math.sin(yaw) * off;
    boxPiece(wx, wz + 3.0, { w: 9.5, d: 5.0, h: 4.8, col: C.kraft, yaw: yaw + 0.06, seed: 71, win: true, label: true });
    clearOfTrain('workshop shed', wx, wz + 3.0, yaw + 0.06, 9.5, 5.0);
    mark(wx, wz + 3.0, 6.4);
    H.spots.works = [wx - 1, wz - 1, 0, 0];
    // the loom: a standing frame with the warp printed across it, beside the shed door
    const loomPts = P2.fromDrawing((g) => { D.rect(g, -0.5, 0, 0.12, 1.0); D.rect(g, 0.38, 0, 0.12, 1.0); D.rect(g, -0.5, 0.86, 1.0, 0.14); D.rect(g, -0.5, 0, 1.0, 0.12); }, { w: 1.1, h: 1.1, name: 'loom' }).map(([px, py]) => [px * 4.6, py * 4.6]);
    popup(loomPts, (P) => {
      const { box } = P;
      feltBase(P, C.wood, 0.1);
      P.layer((g) => { g.fillStyle = C.woodDeep; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.12 + 1); g.fillRect(box.x0 - 1, box.y1 - box.h * 0.14, box.w + 2, box.h * 0.16); }, C.woodDeep, { rim: 0.8 });
      P.draw((g) => {                                                   // the warp: fat threads strung between the beams
        g.lineWidth = Math.max(1.6 * P.px, box.w * 0.018);
        for (let k = 0; k < 11; k++) { g.strokeStyle = P2.rgba(k % 3 === 0 ? C.cyan : C.violetPale, 0.75); const px = box.x0 + box.w * (0.14 + k * 0.072); g.beginPath(); g.moveTo(px, box.y0 + box.h * 0.12); g.lineTo(px, box.y1 - box.h * 0.14); g.stroke(); }
      });
      P.innerShade(P2.shade(C.wood, -0.6), { alpha: 0.34, blurPx: 9 });
    }, { x: wx - 7.4, z: wz - 1.2, yaw: yaw + 0.25, solid: 1.2 });
    clearOfTrain('loom', wx - 7.4, wz - 1.2, yaw + 0.25, 5.1, 0.6);
    mark(wx - 7.4, wz - 1.2, 2.8);
    // cones of yarn in two rows outside the shed, and crates of finished lace going to the rail
    for (let k = 0; k < 6; k++) {
      const cx = wx - 4.4 + (k % 3) * 2.0, cz = wz - 3.6 + Math.floor(k / 3) * 1.9;
      cone(cx, cz, { r: 0.75, h: 1.9, col: [C.cyan, C.violet, C.violetPale][k % 3], seed: 81 + k }); mark(cx, cz, 1.3);
    }
    for (const [dx, dz, sc] of [[5.2, -3.4, 1.2], [7.0, -2.0, 1.0], [3.4, -4.6, 0.9]]) { stamp('crate', wx + dx, wz + dz, { yaw: yaw + (rnd() - 0.5) * 0.5, scale: sc }); mark(wx + dx, wz + dz, 2.0); }
    for (const [dx, dz] of [[-10.5, 2.6], [9.5, 1.2]]) { stamp('grass', wx + dx, wz + dz, { scale: 1.1, sway: 0.6 }); mark(wx + dx, wz + dz, 2.0); }
  }

  // --- stop 4, the arrival (frame 4): the same pair of shoes, now laced, the last wagon's spool beside them
  {
    const z = STOPS.arrival, x = railX(z), yaw = railDir(z), off = 6.0;
    const ax = x + Math.cos(yaw) * off, az = z - Math.sin(yaw) * off;
    boxPiece(ax, az, { w: 8, d: 2.8, h: 0.9, col: C.cream, yaw, seed: 91 });
    clearOfTrain('arrival deck', ax, az, yaw, 8, 2.8);
    sneaker(ax - 1.4, az - 1.2, { yaw: yaw - 0.4, lace: C.violet, len: 4.6, scale: 1.1 });
    sneaker(ax + 2.0, az - 0.3, { yaw: yaw - 0.15, lace: C.cyan, len: 4.6, scale: 1.1, flip: true });
    spool(ax + 4.6, az + 0.4, { r: 1.0, h: 1.3, col: C.violet, seed: 93, yaw });
    stamp('hank', ax - 4.6, az + 0.8, { yaw: 0.2, scale: 1.0, sway: 0.5 });
    stamp('crate', ax + 6.4, az + 1.2, { yaw: yaw + 0.25, scale: 1.0 });
    boxPiece(ax - 6.2, az + 0.6, { w: 2.4, d: 1.7, h: 1.1, col: C.wood, yaw, seed: 95 });
    for (const [dx, dz, sc] of [[-8.6, -1.8, 1.0], [7.8, -2.4, 0.9], [-5.0, 3.0, 1.1], [3.6, 3.2, 1.0]])
      stamp('grass', ax + dx, az + dz, { scale: sc, sway: 0.6, yaw: (rnd() - 0.5) * 0.6 });
    H.spots.arrival = [ax - 0.5, az - 1.5, 0, 0];
    mark(ax, az, 7.5);
    hills(x + 16, z - 4, { w: 14, h: 6, n: 3, col: C.hillB, yaw: -0.2, name: 'arrival hill' }); mark(x + 16, z - 4, 7);
  }

  // --- the fill between the stops: grass tufts, a few crates and hanks, nothing that competes with the stops
  rnd = P2.rng(303);
  const cellSeed = (gx, gz, salt) => (Math.imul(Math.round(gx * 10), 73856093) ^ Math.imul(Math.round(gz * 10), 19349663) ^ Math.imul(salt, 83492791)) >>> 0;
  const ph = [rnd() * 6.28, rnd() * 6.28, rnd() * 6.28];
  const lush = (x, z) => 0.5 + 0.26 * Math.sin(x * 0.11 + ph[0]) * Math.sin(z * 0.13 + ph[1]) + 0.18 * Math.sin(x * 0.19 + z * 0.12 + ph[2]);
  const placed = [];
  for (let gz = -52; gz <= 34; gz += 3.0) for (let gx = -46; gx <= 46; gx += 3.0) {
    rnd = P2.rng(cellSeed(gx, gz, 29));
    const x = gx + (rnd() - 0.5) * 2.4, z = gz + (rnd() - 0.5) * 2.4;
    // the four stops are each looked at from their own camera, so inFrame (the overview alone) is not the test:
    // dress the whole corridor the rail runs through
    if (railDist(x, z) > 20 || lush(x, z) < 0.34 || !free(x, z, 0.8) || placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 2.8)) continue;
    placed.push([x, z]);
    const q = rnd();
    if (q < 0.62) clusterLayout(x, z, { n: 2 + Math.floor(rnd() * 2), size: 3.4, seed: cellSeed(gx, gz, 7) & 1023 }).forEach((c) => { if (free(c.x, c.z, 0.3)) stamp('grass', c.x, c.z, { scale: 0.7 + rnd() * 0.5, sway: 0.6, yaw: (rnd() - 0.5) * 0.6 }); });
    else if (q < 0.82) stamp('hank', x, z, { yaw: (rnd() - 0.5) * 0.8, scale: 0.6 + rnd() * 0.3, sway: 0.5 });
    else stamp('crate', x, z, { yaw: (rnd() - 0.5) * 0.8, scale: 0.6 + rnd() * 0.3 });
  }
  // the far rows get low hills so a tall frame never shows bare paper at the top
  for (const [hx, hz, w, h, col] of [[-32, -48, 16, 6, C.hill], [18, -50, 14, 5.5, C.hillB], [-34, -22, 13, 5, C.hillB], [34, 10, 15, 6, C.hill]])
    if (free(hx, hz, 2)) { hills(hx, hz, { w, h, n: 3, col, yaw: (rnd() - 0.5) * 0.4, name: `far hill ${hx},${hz}` }); mark(hx, hz, w * 0.5); }
}

// ---- 6. life: dust in the light, two paper moths, cloud shadows -----------------------------------------------------
if (!flags.TEST) {
  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 13, wind: [0.9, 0.3], box: { w: 26, d: 24, h: 6 } });
  life.motes({ count: 42, colors: [C.cream, '#efe4cf', '#e6dcc6'], size: [0.035, 0.06], speed: [0.14, 0.32], height: [0.2, 2.2] });
  life.flyers({ count: 2, colors: ['#efe2c8', '#e3d4b6'], size: 0.2, roam: 2.2, height: [0.8, 1.8], flap: 9 });
  life.cloudShadows({ count: 3 });
  life.reset(H.target);
  H.onStep((t, dt) => life.update(dt, H.target));
  H.onRestart(() => life.reset(H.target));
}


// ---- 7. the film: three shots, 12 s at 30 fps, the train running the length of the line --------------------------
// Shot A (0-4 s)  the platform: the world folds up, the camera trucks past a pair with a tired lace.
// Shot B (4-8 s)  the line: the train runs, the camera beside it.
// Shot C (8-12 s) the arrival: the train pulls in, the camera booms back to the pair, laced.
const FILM = { len: 12, fps: 30, cuts: [4, 8] };
const ease = (a, b, t) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
const trainZ = (t) => TRAIN_Z0 + (17.5 - TRAIN_Z0) * ease(3.8, 11.4, t);

function shot(t) {
  if (t < FILM.cuts[0]) {                                              // A: a slow truck past the platform
    const u = ease(0, 4, t), sp = H.spots.platform || [railX(STOPS.platform), STOPS.platform];
    return { tgt: [sp[0], 1.6, sp[1]], azim: -0.52 + 0.34 * u, pitchDeg: 48 - 2 * u, dist: 66 - 8 * u };
  }
  if (t < FILM.cuts[1]) {                                              // B: beside the running train
    const u = ease(4, 8, t), z = trainZ(t) - 2.2, [px, pz] = railPt(z, 1.5);
    return { tgt: [px, 1.8, pz], azim: 0.30 + 0.12 * u, pitchDeg: 46, dist: 58 - 6 * u };
  }
  const u = ease(8, 12, t), sp = H.spots.arrival || [railX(STOPS.arrival), STOPS.arrival];   // C: boom back to the pair
  const z = trainZ(t), [px, pz] = railPt(z, 0);
  return { tgt: [px + (sp[0] - px) * u, 1.7, pz + (sp[1] - pz) * u], azim: 0.42 - 0.3 * u, pitchDeg: 45 + 5 * u, dist: 52 + 24 * u };
}
const cam = (t) => { const c = shot(t); return { ...c, yaw: c.azim, pos: polarCameraPos({ target: c.tgt, azim: c.azim, pitchDeg: c.pitchDeg, dist: c.dist, time: t }) }; };
const check = checkContinuity(cam, { duration: FILM.len, fps: FILM.fps, cuts: FILM.cuts });
if (!check.ok) console.warn('papercraft: the camera path jumps', check.issues);

H.setCameraController((t, dt, ctx) => {
  placeTrain(trainZ(t));                                               // the train rides the rail on the fixed clock
  const c = cam(t);
  ctx.target.set(c.tgt[0], c.tgt[1], c.tgt[2]);
  ctx.camera.position.set(c.pos[0], c.pos[1], c.pos[2]);
  ctx.camera.lookAt(ctx.target);
  ctx.setFocus(c.tgt[0], c.tgt[1], c.tgt[2]);
  ctx.fitShadow(ctx.lights, ctx.target);
});
H.cue(0.25, () => H.setOpen(true));                                    // the one reveal: the world folds up at the platform
H.onRestart(() => placeTrain(TRAIN_Z0));
placeTrain(TRAIN_Z0);

H.start();
