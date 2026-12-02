// A paper bullet train crossing early-summer fields on a viaduct. A personal piece, not tied to any brand.
//
// PAPER SPEC
// BRIEF    a high-speed train of our own design (no operator's livery, logo or nose copied) running on an elevated
//          viaduct across rice-paddy country, by day. Deep-blue body, a thin gold band. Mood: bright, airy, a little
//          speed against a calm patchwork. Must-nots: no night, no real operator's colours or marks, no text.
// SUBJECT  the train and the viaduct are one long leading line across a patchwork of paddies. The twist: the
//          paddies are cut-paper tiles in four greens and a flooded blue-grey, so the ground reads as a quilt.
// STOCK    cardstock for the train and houses, kraft for sheds, construction paper for the fields, the viaduct in
//          a pale grey card.
// PALETTE  ground #dcd7b8 | paddies #a8b97f #bcc78e #cdd29c #96ab74, flooded #c3cfcb | path #e9e0c7, canal #8fb0ae
//          | train body #2f4a7a, window band #c2cedd, gold #d4a94a, nose cap #f2ecdf | viaduct #d9d4c8, shade #b4ad9e
//          | walls #efe6d4, roofs #4c5864, timber #8a5f3e | trees #6f8a55 #889c5e, persimmon accent #e08a3c
//          | ink #2a2218 | shadow leak #a8703a. The deep blue is lifted off black so its print reads at 47 degrees.
// LIGHT    harness day set, warm key, fill 0.27, leak #a8703a; ao 1.6 so the piers and houses sit on the page.
// LENS     fovY 26, pitch 46, sharp band ~40 %; the film's shots set their own distance (9:16 comes 1.33x closer).
// FORMAT   film 1080x1920, 10 s at 30 fps; review stills at the same size (time=).
// GROUND   paddies as torn tiles with planting rows, flooded tiles with sky glints, pale field paths between, one
//          irrigation canal and one farm lane crossing under the viaduct.
// LAYOUT   the viaduct runs from the top left to the bottom right in a gentle S. Farm groups (house, shed, trees,
//          drying rack) sit off both sides; the corridor under the viaduct holds only low things.
// MOTION   one reveal at 0.3 s; the train eases off at 1.0 s and runs at constant speed; wind sway on trees/rice.
// LIFE     birds crossing, butterflies over the flower clumps, cloud shadows drifting over the fields.
// TYPES    prismFold on rect plans (deck slabs, piers, car bodies, sheds), prismFold on a pointed plan (the noses),
//          box folds with gables (farmhouses), crosses (trees), single cards (bushes, racks, scarecrow, haystacks).
// SOUND    none.
// BANNED   look.md section 12; plus no operator livery, no night, no straight ground edge over ~15 % of the frame.
// QA       ?test card; stills at t = 2, 5, 8.5; the film.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { prismFold, boxFold, clusterLayout } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { polarCameraPos, checkContinuity } from 'papercraft/lib/paper-motion.js';
import { createHarness } from './harness.js';

// ---- 1. palette ----------------------------------------------------------------------------------------------------
const C = {
  ground: '#dcd7b8', wash: '#d3cfae', washB: '#d9d9bd',
  paddy: ['#a8b97f', '#bcc78e', '#cdd29c', '#96ab74'], flooded: '#c3cfcb', path: '#e9e0c7', canal: '#8fb0ae', canalDeep: '#6f9494',
  body: '#2f4a7a', bodyDeep: '#22375c', window: '#c2cedd', gold: '#d4a94a', cap: '#f2ecdf',
  concrete: '#d9d4c8', concreteShade: '#b4ad9e', rail: '#6b6f72',
  wall: '#efe6d4', roof: '#4c5864', timber: '#8a5f3e', kraft: '#c49a68', straw: '#d8b867',
  leaf: '#6f8a55', leafB: '#889c5e', fruit: '#e08a3c', blossom: '#f3ece0', ink: '#2a2218',
};

// ---- 2. the viaduct line: a gentle S, bending twice in a frame ------------------------------------------------------
const vX = (z) => -3 + z * 0.4 + Math.sin(z * 0.072) * 4.6 + Math.sin(z * 0.047 + 1.1) * 3.2;
const vDir = (z) => Math.atan2(vX(z + 0.5) - vX(z - 0.5), 1);         // yaw that turns local +z along the line
const vPt = (z, side = 0) => { const y = vDir(z); return [vX(z) + side * Math.cos(y), z - side * Math.sin(y)]; };
const PIER_H = 3.2, DECK_T = 0.55, DECK_TOP = PIER_H + DECK_T, DECK_W = 3.0, SEG = 6;
const Z0 = -62, Z1 = 56;                                               // the viaduct's extent: the train never leaves it

const H = createHarness({
  ground: C.ground, stock: '#f6eee0',
  bounds: { x0: -70, x1: 70, z0: -70, z1: 64 },
  view: { pitch: 46, dist: 64, target: [vX(-8), 2, -8] },
  testView: { dist: 30, target: [vX(-6), 2.5, -6] },
  light: { leak: '#a8703a' },
  lens: { ao: 1.6, aoRadius: 1.9, aoTint: '#4a2a10', exposure: 0.8, contrast: 1.16, shadowLift: 0.01 },
  roam: true, autoOpen: false, crossTurn: 40,
});
const { flags } = H;
const popup = (pts, paint, o = {}) => H.popup(pts, paint, o);
const D = P2.draw2;
let rnd = P2.rng(1207);
const between = (a, b) => a + rnd() * (b - a);
const feltBase = (P, c, k = 0.1) => { P.gradient(P2.shade(c, k), P2.shade(c, -k * 1.6), 0.45); P.felt(0.5); };
const lift = (h, y) => { h.group.position.y += y; return h; };        // popup places on the page; a deck is lifted by hand
// a rect plan whose LENGTH runs along local +z (the direction a yaw from vDir points): first edge = the narrow end
const plan = (wid, len) => [[-wid / 2, 0], [wid / 2, 0], [wid / 2, -len], [-wid / 2, -len]];

// ---- 3. the printed ground: a quilt of paddies, a canal and a lane ------------------------------------------------
const canalX = (z) => 18 - z * 0.55 + Math.sin(z * 0.09 + 0.4) * 4;    // crosses the viaduct once, under it
const laneX = (z) => -22 + z * 0.3 + Math.sin(z * 0.11 + 2) * 5;       // the farm lane, crossing under it too
H.printGround(({ g, ppu, X, Z, rnd: gr, washes, torn, band, ribbon, drifts }) => {
  washes([C.wash, C.washB, C.ground, C.wash, C.washB]);
  // the paddies: a jittered grid of tilted tiles with gaps between them (the gaps are the field paths)
  for (let gz = -70; gz < 64; gz += 7.2) for (let gx = -70; gx < 70; gx += 8.4) {
    const cx = gx + 4.2 + (gr() - 0.5) * 1.4, cz = gz + 3.6 + (gr() - 0.5) * 1.2, a = 0.18 + (gr() - 0.5) * 0.12;
    const hw = 3.6 + gr() * 0.5, hd = 3.0 + gr() * 0.4, ca = Math.cos(a), sa = Math.sin(a);
    const corner = ([u, v]) => [cx + u * ca - v * sa, cz + u * sa + v * ca];
    const pts = [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]].map(corner);
    const flooded = gr() < 0.18, col = flooded ? C.flooded : C.paddy[Math.floor(gr() * C.paddy.length)];
    torn(pts, P2.rgba(col, 0.92), 'rgba(250,246,232,0.6)');
    g.save(); g.translate(X(cx), Z(cz)); g.rotate(a);
    if (flooded) {                                                     // sky glints on the water: short pale slivers
      g.strokeStyle = P2.rgba('#f4f2ea', 0.7); g.lineWidth = 0.12 * ppu;
      for (let k = 0; k < 7; k++) { const u = (gr() - 0.5) * hw * 1.6, v = (gr() - 0.5) * hd * 1.6, l = (0.5 + gr() * 0.9) * ppu; g.beginPath(); g.moveTo(u * ppu - l / 2, v * ppu); g.lineTo(u * ppu + l / 2, v * ppu); g.stroke(); }
    } else {                                                           // planting rows: fat dashes, a step darker
      g.strokeStyle = P2.rgba(P2.shade(col, -0.22), 0.5); g.lineWidth = 0.14 * ppu; g.setLineDash([0.32 * ppu, 0.26 * ppu]);
      for (let v = -hd + 0.5; v < hd - 0.3; v += 0.62) { g.beginPath(); g.moveTo((-hw + 0.4) * ppu, v * ppu); g.lineTo((hw - 0.4) * ppu, v * ppu); g.stroke(); }
      g.setLineDash([]);
    }
    g.restore();
  }
  // the irrigation canal: a pale torn bank, the water, a deeper channel, a few glints
  torn(band(canalX, () => 1.5), C.path, 'rgba(250,246,232,0.6)');
  torn(band(canalX, () => 1.0), C.canal, 'rgba(240,244,238,0.5)');
  ribbon(canalX, 0.45, P2.rgba(C.canalDeep, 0.5), undefined, undefined, 0.1);
  for (let k = 0; k < 140; k++) { const z = -70 + gr() * 134, x = canalX(z) + (gr() - 0.5) * 1.2, l = (0.4 + gr() * 0.6) * ppu; g.strokeStyle = P2.rgba('#eef2ec', 0.75); g.lineWidth = 0.09 * ppu; g.beginPath(); g.moveTo(X(x) - l / 2, Z(z)); g.lineTo(X(x) + l / 2, Z(z)); g.stroke(); }
  // the farm lane: a pale torn strip with a worn centre and grit
  torn(band(laneX, () => 1.1), C.path, 'rgba(250,246,232,0.6)');
  ribbon(laneX, 0.5, P2.rgba('#f5ecd4', 0.5), undefined, undefined, 0.15);
  for (let k = 0; k < 900; k++) { const z = -70 + gr() * 134, x = laneX(z) + (gr() - 0.5) * 1.8, r = (0.05 + gr() * 0.05) * ppu; g.fillStyle = P2.rgba(P2.shade(C.path, -0.3), 0.5); g.beginPath(); g.arc(X(x), Z(z), r, 0, 7); g.fill(); }
  // the viaduct's own strip of ground: gravel under the deck, so the piers stand on something
  torn(band(vX, () => 2.1, Z0, Z1), P2.rgba('#cfc7b2', 0.85), 'rgba(250,246,232,0.5)');
  // weeds and small flowers along the field edges, gathered in drifts
  drifts((x, y) => {
    if (gr() < 0.7) { g.strokeStyle = P2.rgba(gr() < 0.5 ? '#7d8f58' : '#93a364', 0.7); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (gr() - 0.5) * 3, y - 4 - gr() * 4); g.stroke(); }
    else { g.fillStyle = gr() < 0.6 ? C.blossom : '#e7c35a'; for (let q = 0; q < 5; q++) { const t = q / 5 * 6.283; g.beginPath(); g.arc(x + Math.cos(t) * 2, y + Math.sin(t) * 2, 1.4, 0, 7); g.fill(); } }
  }, { n: 7000, inside: 0.45 });
});

// ---- 4. the viaduct: piers and deck slabs, built open (a deck on posts) -------------------------------------------
const paintConcreteSide = (P) => {
  const { box } = P;
  feltBase(P, C.concrete, 0.08);
  P.layer((g) => { g.fillStyle = C.concreteShade; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.22 + 1); }, C.concreteShade, { rim: 0.6 });   // the drip shadow
  P.layer((g) => { g.fillStyle = P2.shade(C.concrete, 0.08); g.fillRect(box.x0 - 1, box.y1 - box.h * 0.2, box.w + 2, box.h * 0.22); }, P2.shade(C.concrete, 0.08), { rim: 0.8 });   // the parapet band
  P.marks('panel', { color: P2.shade(C.concrete, -0.25), alpha: 0.25, size: 0.4, light: 'rgba(255,250,240,0.5)' });
  P.innerShade(P2.shade(C.concrete, -0.6), { alpha: 0.3, blurPx: 8 });
};
const paintDeckTop = (P) => {                                          // the track bed: ballast, sleepers, two rails
  const { box } = P, cx = (box.x0 + box.x1) / 2;
  feltBase(P, '#c9c2b0', 0.08);
  P.layer((g) => { g.fillStyle = '#b1a995'; g.fillRect(cx - box.w * 0.32, box.y0 - 1, box.w * 0.64, box.h + 2); }, '#b1a995', { lip: 0.6 });
  P.layer((g) => { g.fillStyle = P2.shade(C.concrete, -0.05); for (let y = box.y0; y < box.y1; y += box.w * 0.22) g.fillRect(cx - box.w * 0.27, y, box.w * 0.54, box.w * 0.07); }, P2.shade(C.concrete, -0.05), { lip: 0.6 });
  P.layer((g) => { g.fillStyle = C.rail; for (const s of [-1, 1]) g.fillRect(cx + s * box.w * 0.17 - box.w * 0.025, box.y0 - 1, box.w * 0.05, box.h + 2); }, C.rail, { lip: 1 });
  P.layer((g) => { g.fillStyle = P2.shade(C.concrete, 0.1); for (const s of [-1, 1]) g.fillRect(cx + s * box.w * 0.44 - box.w * 0.05, box.y0 - 1, box.w * 0.1, box.h + 2); }, P2.shade(C.concrete, 0.1), { rim: 0.6 });   // the parapet tops
  P.innerShade('#4a3a22', { alpha: 0.22, blurPx: 8 });
};
const DECK = new Set();                                                // the slabs the train rides ON: never an obstacle
const PIERS = [];                                                      // the posts under the deck
function viaduct() {
  for (let z = Z0; z <= Z1 + 0.01; z += SEG) {                          // a pier at every joint
    const [x] = vPt(z), yaw = vDir(z);
    PIERS.push(popup(null, null, { node: prismFold(plan(2.0, 0.9), { h: PIER_H, roof: 'flat', paper: H.paper, seed: 300 + Math.round(z), center: true,
      paints: { wall: paintConcreteSide, roof: paintConcreteSide }, print: H.cardOpts(x, z) }), height: PIER_H, x, z, yaw, solid: 1.0 }));
  }
  for (let z = Z0 + SEG / 2; z < Z1; z += SEG) {                        // a deck slab between each pair, on the piers
    const [x] = vPt(z), yaw = vDir(z);
    const slab = prismFold(plan(DECK_W, SEG + 0.35), { h: DECK_T, roof: 'flat', paper: H.paper, seed: 500 + Math.round(z), center: true,
      paints: { wall: paintConcreteSide, roof: paintDeckTop }, print: H.cardOpts(x, z) });
    DECK.add(lift(popup(null, null, { node: slab, height: DECK_T, x, z, yaw, level: true }), PIER_H));
  }
}

// ---- 5. the train: two noses and three cars, our own design ----------------------------------------------------
// the side: deep-blue body, a pale window band of rounded panes, the thin gold band just under it, a dark skirt
const paintCarSide = (P) => {
  const { box } = P;
  feltBase(P, C.body, 0.1);
  P.layer((g) => { g.fillStyle = C.bodyDeep; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.18 + 1); }, C.bodyDeep, { rim: 0.6 });   // the skirt
  P.layer((g) => { g.fillStyle = C.window; g.fillRect(box.x0 - 1, box.y0 + box.h * 0.5, box.w + 2, box.h * 0.26); }, C.window, { lip: 1 });   // the window band
  P.layer((g) => {                                                     // the panes: dark rounded rects in the band
    g.fillStyle = P2.shade(C.bodyDeep, -0.1);
    const n = Math.max(2, Math.round(box.w / (box.h * 0.55)));
    for (let i = 0; i < n; i++) D.rect(g, box.x0 + box.w * (i + 0.18) / n, box.y0 + box.h * 0.54, box.w * 0.64 / n, box.h * 0.18, box.h * 0.04);
  }, P2.shade(C.bodyDeep, -0.1), { lip: 0.7 });
  P.layer((g) => { g.fillStyle = C.gold; g.fillRect(box.x0 - 1, box.y0 + box.h * 0.43, box.w + 2, box.h * 0.045); }, C.gold, { lip: 1 });   // the thin gold band
  P.draw((g) => { g.fillStyle = P2.rgba('#e9eef4', 0.55); const n = Math.max(2, Math.round(box.w / (box.h * 0.55))); for (let i = 0; i < n; i++) D.rect(g, box.x0 + box.w * (i + 0.22) / n, box.y0 + box.h * 0.66, box.w * 0.18 / n, box.h * 0.04, box.h * 0.01); });   // a glint on each pane
  P.innerShade('#0c1426', { alpha: 0.35, blurPx: 9 });
};
const paintCarEnd = (P) => { feltBase(P, C.bodyDeep, 0.1); P.layer((g) => { const { box } = P; g.fillStyle = '#5a5f66'; D.rect(g, box.x0 + box.w * 0.25, box.y0 + box.h * 0.12, box.w * 0.5, box.h * 0.7, box.w * 0.08); }, '#5a5f66', { lip: 0.6 }); P.innerShade('#0c1426', { alpha: 0.35, blurPx: 7 }); };
const paintCarRoof = (P) => {
  const { box } = P, cx = (box.x0 + box.x1) / 2;
  feltBase(P, P2.shade(C.body, 0.12), 0.08);
  P.layer((g) => { g.fillStyle = C.gold; for (const s of [-1, 1]) g.fillRect(cx + s * box.w * 0.42 - box.w * 0.02, box.y0 - 1, box.w * 0.04, box.h + 2); }, C.gold, { lip: 0.7 });   // the gold band, seen from above
  P.layer((g) => { g.fillStyle = '#8d949c'; D.rect(g, cx - box.w * 0.18, box.y0 + box.h * 0.4, box.w * 0.36, box.h * 0.2, box.w * 0.04); }, '#8d949c', { lip: 1 });   // the roof equipment hatch
  P.draw((g) => { g.strokeStyle = P2.rgba('#1b2b48', 0.7); g.lineWidth = Math.max(1.6 * P.px, box.w * 0.035); g.beginPath(); g.moveTo(cx - box.w * 0.12, box.y0 + box.h * 0.5); g.lineTo(cx + box.w * 0.12, box.y0 + box.h * 0.5); g.stroke(); });   // the pantograph, folded down
  P.innerShade('#0c1426', { alpha: 0.28, blurPx: 8 });
};
// the nose: a pointed plan, its tip along local -z; the windscreen and the pale cap printed on its roof
const NOSE_LEN = 5.6, CAR_W = 1.9, CAR_H = 1.5, CAR_LEN = 7.0, GAP = 0.35;
const nosePlan = (() => {
  const pts = [[-CAR_W / 2, 0], [CAR_W / 2, 0]];
  for (let i = 1; i <= 8; i++) { const t = i / 8; pts.push([CAR_W / 2 * Math.pow(1 - t, 0.62) * (1 - 0.04 * t), -NOSE_LEN * t]); }
  for (let i = 7; i >= 1; i--) { const t = i / 8; pts.push([-CAR_W / 2 * Math.pow(1 - t, 0.62) * (1 - 0.04 * t), -NOSE_LEN * t]); }
  return pts;
})();
const paintNoseRoof = (P) => {
  const { box } = P, cx = (box.x0 + box.x1) / 2;
  feltBase(P, P2.shade(C.body, 0.1), 0.08);
  P.layer((g) => { g.fillStyle = C.cap; g.beginPath(); g.ellipse(cx, box.y0 + box.h * 0.12, box.w * 0.3, box.h * 0.16, 0, 0, 7); g.fill(); }, C.cap, { lip: 1 });   // the pale nose cap at the tip
  P.layer((g) => { g.fillStyle = '#1b2b48'; g.beginPath(); g.ellipse(cx, box.y0 + box.h * 0.58, box.w * 0.26, box.h * 0.13, 0, 0, 7); g.fill(); }, '#1b2b48', { lip: 0.8 });   // the windscreen
  P.draw((g) => { g.fillStyle = P2.rgba('#dfe8f2', 0.6); g.beginPath(); g.ellipse(cx - box.w * 0.08, box.y0 + box.h * 0.6, box.w * 0.08, box.h * 0.03, 0.3, 0, 7); g.fill(); });
  P.layer((g) => { g.fillStyle = C.gold; for (const s of [-1, 1]) g.fillRect(cx + s * box.w * 0.36 - box.w * 0.02, box.y0 + box.h * 0.66, box.w * 0.04, box.h * 0.34); }, C.gold, { lip: 0.7 });
  P.innerShade('#0c1426', { alpha: 0.3, blurPx: 8 });
};
// every piece that rides the line, with its place along the train; the film moves them on the fixed clock
const TRAIN = [];
const ride = (h, along, flip = false) => { TRAIN.push({ h, along, flip, y: h.group.position.y }); return h; };
const placeTrain = (headZ) => {
  for (const p of TRAIN) {
    const z = headZ - p.along, yaw = vDir(z);
    p.h.group.position.set(vX(z), p.y, z);
    p.h.group.rotation.y = yaw + (p.flip ? Math.PI : 0);
  }
};
function train(headZ) {
  // layout along the line, measured back from the tip of the lead nose
  const parts = [];
  let a = 0;
  parts.push({ kind: 'nose', along: a + NOSE_LEN / 2, flip: true }); a += NOSE_LEN + GAP;
  for (let i = 0; i < 3; i++) { parts.push({ kind: 'car', along: a + CAR_LEN / 2 }); a += CAR_LEN + GAP; }
  parts.push({ kind: 'nose', along: a + NOSE_LEN / 2, flip: false });
  parts.forEach((p, i) => {
    const z = headZ - p.along, x = vX(z), yaw = vDir(z) + (p.flip ? Math.PI : 0);
    const node = p.kind === 'nose'
      ? prismFold(nosePlan, { h: CAR_H, roof: 'flat', paper: H.paper, seed: 700 + i * 13, center: true,
        paints: { wall: [paintCarEnd, ...Array(nosePlan.length - 1).fill(paintCarSide)], roof: paintNoseRoof }, print: H.cardOpts(x, z) })
      : prismFold(plan(CAR_W, CAR_LEN), { h: CAR_H, roof: 'flat', paper: H.paper, seed: 700 + i * 13, center: true,
        paints: { wall: [paintCarEnd, paintCarSide, paintCarEnd, paintCarSide], roof: paintCarRoof }, print: H.cardOpts(x, z) });
    ride(lift(popup(null, null, { node, height: CAR_H, x, z, yaw, level: true }), DECK_TOP), p.along, p.flip);
  });
  return a + NOSE_LEN;                                                 // the train's length
}

// ---- 6. the farm pieces -------------------------------------------------------------------------------------------
const paintWall = (P) => {
  const { box } = P;
  feltBase(P, C.wall, 0.08);
  P.layer((g) => { g.fillStyle = C.timber; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.16 + 1); for (const t of [0.04, 0.48, 0.92]) g.fillRect(box.x0 + box.w * t - box.w * 0.02, box.y0, box.w * 0.04, box.h); g.fillRect(box.x0 - 1, box.y0 + box.h * 0.6, box.w + 2, box.h * 0.05); }, C.timber, { lip: 0.8 });   // the timber frame
  P.layer((g) => { g.fillStyle = '#3c3a36'; D.rect(g, box.x0 + box.w * 0.14, box.y0 + box.h * 0.24, box.w * 0.26, box.h * 0.3, box.w * 0.02); D.rect(g, box.x0 + box.w * 0.6, box.y0 + box.h * 0.24, box.w * 0.24, box.h * 0.3, box.w * 0.02); }, '#3c3a36', { lip: 0.8 });   // windows / sliding doors
  P.draw((g) => { g.strokeStyle = P2.rgba(C.wall, 0.8); g.lineWidth = Math.max(1.6 * P.px, box.w * 0.012); for (const [x0, w] of [[0.14, 0.26], [0.6, 0.24]]) for (let k = 1; k < 3; k++) { const x = box.x0 + box.w * (x0 + w * k / 3); g.beginPath(); g.moveTo(x, box.y0 + box.h * 0.24); g.lineTo(x, box.y0 + box.h * 0.54); g.stroke(); } });   // the lattice
  P.innerShade(P2.shade(C.wall, -0.6), { alpha: 0.32, blurPx: 9 });
};
const paintRoof = (P) => {
  feltBase(P, C.roof, 0.1);
  P.marks('scale', { color: P2.shade(C.roof, -0.25), alpha: 0.6, size: 0.12, light: 'rgba(230,236,240,0.4)' });   // the tiles
  P.layer((g) => { const { box } = P; g.fillStyle = P2.shade(C.roof, 0.18); g.fillRect(box.x0 - 1, box.y1 - box.h * 0.1, box.w + 2, box.h * 0.12); }, P2.shade(C.roof, 0.18), { rim: 0.8 });   // the ridge
  P.innerShade('#141a20', { alpha: 0.32, blurPx: 8 });
};
function farmhouse(x, z, { yaw = 0, s = 1, seed = 1 } = {}) {
  const node = boxFold({ w: 4.4 * s, d: 3.4 * s, wallH: 2.1 * s, roofH: 1.9 * s, overhang: 0.35, paper: H.paper, seed,
    paints: { front: paintWall, gable: paintWall, roof: paintRoof }, print: H.cardOpts(x, z) });
  return popup(null, null, { node, height: 4.0 * s, x, z, yaw, solid: 2.2 * s });
}
function shed(x, z, { yaw = 0, seed = 1 } = {}) {
  const node = prismFold(plan(2.6, 2.0), { h: 1.6, roof: 'flat', paper: H.paper, seed, center: true,
    paints: { wall: (P) => { feltBase(P, C.kraft, 0.1); P.marks('stripe', { color: P2.shade(C.kraft, -0.3), alpha: 0.35, size: 0.12, angle: Math.PI / 2 }); P.innerShade(P2.shade(C.kraft, -0.6), { alpha: 0.34, blurPx: 8 }); },
      roof: (P) => { feltBase(P, '#7b8189', 0.1); P.marks('stripe', { color: '#5f656c', alpha: 0.45, size: 0.1 }); P.innerShade('#1a1d22', { alpha: 0.3, blurPx: 7 }); } }, print: H.cardOpts(x, z) });
  return popup(null, null, { node, height: 1.6, x, z, yaw, solid: 1.3 });
}
const K = {
  tree: (i) => { const r = P2.rng(41 + i), h = 4.2 + i * 0.5, w = h * 0.8, leaf = i % 2 ? C.leaf : C.leafB, accent = i % 3 === 0 ? C.blossom : C.fruit;
    return [P2.roughen(P2.shape.radial(r, { cy: h * 0.62, rx: w / 2, ry: h * 0.36, lobes: 8, depth: 0.16, stalk: { w: w * 0.12, base: 0 } }), r),
      (P) => { const { box } = P, S = Math.min(box.w, box.h);
        feltBase(P, leaf, 0.12);
        P.layer((g) => { g.fillStyle = '#6b4a30'; g.fillRect(-box.w * 0.06, box.y0 - 1, box.w * 0.12, box.h * 0.3); }, '#6b4a30', { lip: 0.7 });
        P.layer((g) => { g.fillStyle = P2.shade(leaf, -0.22); for (let k = 0; k < 7; k++) { const a = 0.3 + k / 7 * 2.5, l = S * 0.4; P2.fillLimb(g, 0, box.y0 + box.h * 0.32, Math.cos(a) * l * 0.4, box.y0 + box.h * 0.55, Math.cos(a) * l, box.y0 + box.h * 0.6 + Math.sin(a) * l * 0.5, S * 0.035, S * 0.012); } }, P2.shade(leaf, -0.22), { lip: 0.7 });
        P.layer((g) => { g.fillStyle = P2.mix(leaf, C.blossom, 0.28); const q = P2.rng(77 + i); for (let k = 0; k < 18; k++) { const a = q() * 6.283, rr = Math.sqrt(q()) * S * 0.42; P2.fillLeaf(g, Math.cos(a) * rr, box.y0 + box.h * 0.66 + Math.sin(a) * rr * 0.7, S * 0.16, a + 1.1); } }, P2.mix(leaf, C.blossom, 0.28), { lip: 1 });
        P.layer((g) => { g.fillStyle = accent; const q = P2.rng(91 + i); for (let k = 0; k < 9; k++) { const a = q() * 6.283, rr = Math.sqrt(q()) * S * 0.38; g.beginPath(); g.arc(Math.cos(a) * rr, box.y0 + box.h * 0.66 + Math.sin(a) * rr * 0.7, S * 0.035, 0, 7); g.fill(); } }, accent, { lip: 0.8 });
        P.innerShade(P2.shade(leaf, -0.6), { alpha: 0.34, blurPx: 9 }); }]; },
  bush: (i) => { const r = P2.rng(61 + i), w = 2.4 + i * 0.4, col = i % 2 ? C.leaf : C.leafB;
    return [P2.roughen(P2.shape.mound(r, { w, h: w * 0.5, lobes: 6, depth: 0.2 }), r),
      (P) => { feltBase(P, col, 0.12); P.layer((g) => { const { box } = P; g.fillStyle = P2.mix(col, C.blossom, 0.3); const q = P2.rng(5 + i); for (let k = 0; k < 10; k++) P2.fillLeaf(g, box.x0 + box.w * (0.12 + q() * 0.76), box.y0 + box.h * (0.25 + q() * 0.5), box.h * 0.3, q() * 3); }, P2.mix(col, C.blossom, 0.3), { lip: 1 }); P.layer((g) => { const { box } = P; g.fillStyle = i % 2 ? '#e7c35a' : C.blossom; const q = P2.rng(9 + i); for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(box.x0 + box.w * (0.15 + q() * 0.7), box.y0 + box.h * (0.3 + q() * 0.5), box.h * 0.06, 0, 7); g.fill(); } }, C.blossom, { lip: 0.8 }); P.innerShade(P2.shade(col, -0.6), { alpha: 0.34, blurPx: 8 }); }]; },
  rack: () => [P2.fromDrawing((g) => { D.rect(g, -0.5, 0, 0.06, 0.9); D.rect(g, 0.44, 0, 0.06, 0.9); D.rect(g, -0.5, 0.78, 1.0, 0.07); D.rect(g, -0.46, 0.3, 0.92, 0.46, 0.04); }, { w: 1.1, h: 1.0, name: 'drying rack' }).map(([x, y]) => [x * 4.2, y * 2.6]),
    (P) => { const { box } = P; feltBase(P, C.straw, 0.12); P.layer((g) => { g.fillStyle = C.timber; g.fillRect(box.x0 - 1, box.y1 - box.h * 0.13, box.w + 2, box.h * 0.1); g.fillRect(box.x0 - 1, box.y0 - 1, box.w * 0.08, box.h + 2); g.fillRect(box.x1 - box.w * 0.07, box.y0 - 1, box.w * 0.08, box.h + 2); }, C.timber, { lip: 0.8 }); P.marks('hatch', { color: P2.shade(C.straw, -0.3), alpha: 0.45, size: 0.05, angle: Math.PI / 2 - 0.1 }); P.layer((g) => { g.fillStyle = P2.shade(C.straw, -0.18); for (let k = 0; k < 6; k++) g.fillRect(box.x0 + box.w * (0.1 + k * 0.14), box.y0 + box.h * 0.3, box.w * 0.035, box.h * 0.46); }, P2.shade(C.straw, -0.18), { lip: 0.6 }); P.innerShade('#4a3410', { alpha: 0.32, blurPx: 7 }); }],
  hay: () => [P2.roughen(P2.shape.mound(P2.rng(3), { w: 2.4, h: 1.7, lobes: 3, depth: 0.08 }), P2.rng(4)),
    (P) => { feltBase(P, C.straw, 0.14); P.marks('hatch', { color: P2.shade(C.straw, -0.35), alpha: 0.4, size: 0.05, angle: 0.5 }); P.marks('hatch', { color: '#f6e7b8', alpha: 0.35, size: 0.07, angle: -0.4 }); P.layer((g) => { const { box } = P; g.fillStyle = C.timber; g.fillRect(box.x0 - 1, box.y0 + box.h * 0.42, box.w + 2, box.h * 0.06); }, C.timber, { lip: 0.7 }); P.innerShade('#4a3410', { alpha: 0.32, blurPx: 8 }); }],
  scarecrow: () => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(C.timber); D.rect(g, -0.04, 0, 0.08, 1.5); D.rect(g, -0.55, 0.95, 1.1, 0.08);
    g.fillStyle = ink('#5c7aa0'); D.poly(g, [[-0.32, 0.55], [0.32, 0.55], [0.4, 1.08], [-0.4, 1.08]]);
    g.fillStyle = ink(C.cap); D.ell(g, 0, 1.24, 0.16, 0.16);
    g.fillStyle = ink(C.straw); D.poly(g, [[-0.34, 1.32], [0.34, 1.32], [0, 1.56]]);
    g.fillStyle = ink(C.ink, 'print'); D.ell(g, -0.06, 1.26, 0.025, 0.025); D.ell(g, 0.06, 1.26, 0.025, 0.025);
  }, { w: 1.3, h: 1.7, name: 'scarecrow' }),
};
// shared prints: a few seeded variants per kind, each printed once and stamped on every card
const POOL = {};
const pool = (name, n, make, o = {}) => { POOL[name] = Array.from({ length: n }, (_, i) => { const [pts, paint] = make(i); return { pts, mat: H.printed(pts, paint, { res: 0.85, ...o }) }; }); };
const stamp = (name, x, z, o = {}) => { const list = POOL[name], v = list[Math.floor(rnd() * list.length)]; return popup(v.pts, null, { materials: v.mat, x, z, ...o }); };
function buildPools() {
  pool('tree', 4, K.tree, { cross: true });
  pool('bush', 3, K.bush);
  pool('rack', 1, K.rack);
  pool('hay', 1, K.hay);
}

// ---- 7. keep-out: the corridor under the viaduct holds only low things ------------------------------------------
const vDist = (x, z) => { let d = 1e9; for (let s = -8; s <= 8; s += 0.25) d = Math.min(d, Math.hypot(x - vX(z + s), s)); return d; };
const keepOut = [], mark = (x, z, r) => keepOut.push([x, z, r]);
// tall things (trees, houses) stay well clear of the deck; low things may pass under it but not touch a pier
const freeTall = (x, z, r = 0) => vDist(x, z) > DECK_W / 2 + 2.6 + r && keepOut.every(([hx, hz, rr]) => Math.hypot(x - hx, z - hz) > rr + r);
const freeLow = (x, z, r = 0) => (vDist(x, z) > 1.6 + r) && keepOut.every(([hx, hz, rr]) => Math.hypot(x - hx, z - hz) > rr + r);
const offRoads = (x, z) => Math.abs(x - canalX(z)) > 2.2 && Math.abs(x - laneX(z)) > 1.8;

// ---- 8. build -----------------------------------------------------------------------------------------------------
if (flags.TEST) {
  buildPools();
  viaduct();
  farmhouse(vX(-6) + 9, -9, { yaw: -0.3, seed: 11 });
  stamp('tree', vX(-6) - 7, -4, { cross: true, sway: 0.6 });
} else {
  buildWorld();
}

function buildWorld() {
  buildPools();
  viaduct();
  // farm groups on both sides of the line: a house, a shed, a drying rack, trees, a haystack, bushes
  const farms = [[-30, 1, 11], [-12, -1, 23], [6, 1, 31], [24, -1, 43], [-46, -1, 53], [40, 1, 61]];
  for (const [fz, side, seed] of farms) {
    const [fx, fz2] = vPt(fz, side * 12);
    if (!freeTall(fx, fz2, 2) || !offRoads(fx, fz2)) continue;
    farmhouse(fx, fz2, { yaw: vDir(fz) + (rnd() - 0.5) * 0.5, seed });
    mark(fx, fz2, 3.8);
    const [sx, sz] = vPt(fz + 4, side * 15.5); if (freeTall(sx, sz, 1) && offRoads(sx, sz)) { shed(sx, sz, { yaw: vDir(fz) + 0.3, seed: seed + 3 }); mark(sx, sz, 2.2); }
    const [rx, rz] = vPt(fz - 4, side * 9.5); if (freeTall(rx, rz, 1) && offRoads(rx, rz)) { stamp('rack', rx, rz, { yaw: vDir(fz) + (rnd() - 0.5) * 0.3 }); mark(rx, rz, 2.4); }
    clusterLayout(fx + side * 3, fz2 + 5, { n: 4, size: 6, seed: seed * 7 }).forEach((c, i) => {
      if (!freeTall(c.x, c.z, 1.2) || !offRoads(c.x, c.z)) return;
      if (i < 2) stamp('tree', c.x, c.z, { cross: true, sway: 0.7, scale: c.scale });
      else if (i === 2) stamp('hay', c.x, c.z, { yaw: c.yaw, scale: c.scale });
      else stamp('bush', c.x, c.z, { yaw: c.yaw, scale: c.scale, sway: 0.5 });
      mark(c.x, c.z, 1.6);
    });
  }
  // two scarecrows in the paddies, out in the open
  for (const [sz, side] of [[-20, 1], [14, -1]]) { const [x, z] = vPt(sz, side * 7.5); if (freeLow(x, z, 1) && offRoads(x, z)) { popup(...K.scarecrow(), { x, z, scale: 1.6, sway: 0.4 }); mark(x, z, 1.4); } }
  // the fill: tree lines and bushes along field edges, sparse in the open paddies, never tall under the deck
  const cellSeed = (gx, gz, salt) => (Math.imul(Math.round(gx * 10), 73856093) ^ Math.imul(Math.round(gz * 10), 19349663) ^ Math.imul(salt, 83492791)) >>> 0;
  const ph = [rnd() * 6.28, rnd() * 6.28, rnd() * 6.28];
  const lush = (x, z) => 0.5 + 0.27 * Math.sin(x * 0.1 + ph[0]) * Math.sin(z * 0.12 + ph[1]) + 0.18 * Math.sin(x * 0.17 + z * 0.13 + ph[2]);
  const placed = [];
  for (let gz = -66; gz <= 60; gz += 3.4) for (let gx = -66; gx <= 66; gx += 3.4) {
    rnd = P2.rng(cellSeed(gx, gz, 31));
    const x = gx + (rnd() - 0.5) * 2.6, z = gz + (rnd() - 0.5) * 2.6, l = lush(x, z);
    if (vDist(x, z) > 34 || l < 0.42 || !offRoads(x, z) || placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 3.2)) continue;
    if (l > 0.62 && freeTall(x, z, 1.4)) { stamp('tree', x, z, { cross: true, sway: 0.7, scale: 0.8 + rnd() * 0.4 }); placed.push([x, z]); }
    else if (freeLow(x, z, 0.6)) { stamp('bush', x, z, { yaw: (rnd() - 0.5) * 0.6, scale: 0.6 + rnd() * 0.4, sway: 0.5 }); placed.push([x, z]); }
  }
}

// ---- 9. the train, and the build-time check that nothing stands in its way ----------------------------------------
const TRAIN_LEN = train(-20);
// a tall piece within the deck's half-width plus a margin of the line would be struck by the train: say so at build
for (const h of H.hinges || []) {
  if (TRAIN.some((p) => p.h === h) || DECK.has(h)) continue;
  // only what rises ABOVE the deck top can meet the train: the piers hold the deck up from under it
  const top = h.group.position.y + h.size * 12;                        // popup's size is height / 12, capped at 1
  if (top > DECK_TOP + 0.05 && vDist(h.x, h.z) < DECK_W / 2 + 0.6) console.warn(`papercraft: a tall piece at (${h.x.toFixed(1)}, ${h.z.toFixed(1)}) stands in the train's path`);
}

// ---- 10. life ----------------------------------------------------------------------------------------------------
if (!flags.TEST) {
  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 17, wind: [0.9, 0.35], box: { w: 30, d: 28, h: 7 } });
  life.flock({ size: 6, every: 6, height: 8.5, colors: ['#3e4148', '#565a62'] });
  life.flyers({ count: 6, colors: [C.blossom, '#e7c35a', '#f0d9e2'], size: 0.18, roam: 2.4, height: [0.5, 1.4], flap: 12 });
  life.cloudShadows({ count: 5 });
  life.reset(H.target);
  H.onStep((t, dt) => life.update(dt, H.target));
  H.onRestart(() => life.reset(H.target));
}

// ---- 11. the film: 10 s at 30 fps, three shots ----------------------------------------------------------------------
// A (0-3.5 s)  high and wide: the fields fold up, the train eases off.
// B (3.5-7 s)  a truck beside the train at speed: the train holds in frame, the fields slide past.
// C (7-10 s)   the camera stops; the train runs away toward the bottom right while the camera booms up to the wide.
const FILM = { len: 10, fps: 30, cuts: [3.5, 7] };
const ease = (a, b, t) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
const SPEED = 7.2, HEAD0 = -20;
const headZ = (t) => { const u = Math.max(0, t - 1.0), e = 0.8; return HEAD0 + SPEED * (u < e ? u * u / (2 * e) : u - e / 2); };
function shot(t) {
  if (t < FILM.cuts[0]) {
    const u = ease(0, FILM.cuts[0], t), z = headZ(t) - TRAIN_LEN * 0.5;
    return { tgt: [vX(z), 2.2, z], azim: -0.55 + 0.2 * u, pitchDeg: 50 - 2 * u, dist: 92 - 10 * u };
  }
  if (t < FILM.cuts[1]) {
    const u = ease(FILM.cuts[0], FILM.cuts[1], t), z = headZ(t) - TRAIN_LEN * 0.4;
    return { tgt: [vX(z), DECK_TOP, z], azim: vDir(z) - 1.15 + 0.12 * u, pitchDeg: 42, dist: 50 - 4 * u };
  }
  const u = ease(FILM.cuts[1], FILM.len, t), z = headZ(FILM.cuts[1]) + 6;
  return { tgt: [vX(z) + 2, 2.4, z], azim: 0.25 - 0.2 * u, pitchDeg: 44 + 6 * u, dist: 60 + 26 * u };
}
const cam = (t) => { const c = shot(t); return { ...c, yaw: c.azim, pos: polarCameraPos({ target: c.tgt, azim: c.azim, pitchDeg: c.pitchDeg, dist: c.dist, time: t }) }; };
const check = checkContinuity(cam, { duration: FILM.len, fps: FILM.fps, cuts: FILM.cuts });
if (!check.ok) console.warn('papercraft: the camera path jumps', check.issues);
H.setCameraController((t, dt, ctx) => {
  placeTrain(headZ(t));
  const c = cam(t);
  ctx.target.set(c.tgt[0], c.tgt[1], c.tgt[2]);
  ctx.camera.position.set(c.pos[0], c.pos[1], c.pos[2]);
  ctx.camera.lookAt(ctx.target);
  ctx.setFocus(c.tgt[0], c.tgt[1], c.tgt[2]);
  ctx.fitShadow(ctx.lights, ctx.target);
});
H.cue(0.0, () => {                                                    // the train and its viaduct stand ready; the countryside unfolds
  TRAIN.forEach((p) => p.h.reset(1));
  PIERS.forEach((h) => h.reset(1));
  DECK.forEach((h) => h.reset(1));
});
H.cue(0.3, () => H.setOpen(true));
H.onRestart(() => placeTrain(HEAD0));
placeTrain(HEAD0);

H.start();
