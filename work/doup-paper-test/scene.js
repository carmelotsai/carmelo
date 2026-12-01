// Do Up pop-up papercraft test scene: a lace-maker's workshop corner.
//
// PAPER SPEC
// BRIEF    Do Up (handwoven shoelace brand, Taipei). A craft workshop corner seen from above: sneakers waiting for
//          new laces, spools and hanks of lace, crates and a shelf box. Indoor daytime, warm side-light from a
//          window off frame left. Mood: calm, tidy-but-worked-in, crafty, miniature. Must-haves: sneakers, spools of
//          lace. Must-nots: no table edge / room / horizon in view, no brand text, no gloss, no image generation.
//          Reference: the Do Up brand palette only (concepts kind -> gives palette; no craft reference).
// SUBJECT  a workbench floor dressed with the brand's own product. The twist: one violet lace unspools from a spool
//          at the top left and curves across the whole floor as the leading line. The reader looks first at the pair
//          of cream sneakers standing in the sharp band, mid-right, with the lace running into them.
// STOCK    cardstock for the pieces (sneakers, spools, tools), kraft for crates and shelves, construction paper for
//          the floor and the cutting mat, tissue for dust motes. Fibre quiet (felt ~0.5).
// PALETTE  floor #e8e0d2 / wash #ded4c2 / mat #a9bdbd (grid #8aa3a3) | lead violet #7f70b1, deep #574a84,
//          pale #a99cd0 | accents cyan #54bdda + cream #f7f1e4 | one warm note amber #e0a24c (bench lamp)
//          | canvas #efe6d6, rubber #ddd5c0, kraft #c49a68, wood #ab7f4f | ink #2a2218 | shadow leak #a8703a.
//          Derived from the Do Up brand violet/cyan on paper (never the example's countryside hexes).
// LIGHT    warm key #ffdcb2 (harness day set), frontal fill 0.27 of key, leak (shadow colour) #a8703a warm amber on
//          the warm floor; one practical: the bench lamp's pool.
// LENS     fovY 26, pitch 47, sharp band ~40 % of the frame, max blur 18 px @1080; a big blurred spool and a hank
//          overlap the bottom edge.
// FORMAT   1080x1350 (4:5 Instagram feed post), still; review frames 1600x900 (the gates' size).
// GROUND   a pale warm paper worktop: three-scale washes, a torn cutting-mat region with a printed grid, thread
//          snippets and chalk ticks in drifts, the unspooled violet lace as the leading line. No water.
// LAYOUT   leading line = the lace, from the spool at (-14, -22) curving down to the lower right edge, two bends in
//          frame. Landmarks: the shelf box back left, the shoebox stack back right, the sneaker pair mid-right in
//          the band. Groups of 4-7 different pieces, clearings on the mat. 15 kinds of piece.
// MOTION   rises on hinges with the harness's stagger; idle sway 0.4-0.6 on the hanks, the swatches and the plant;
//          rigid things 0. Still frame captured at t = 3.2 s.
// LIFE     3 kinds: dust motes in the window light, one paper moth, window cloud shadows drifting.
// TYPES    layered cards (the sneakers' upper + toe cap, the hand-placed hanks), the cross family (fill spools, the
//          potted plant), prismFold on an ngon (the three hero spools, the lace cone), prismFold on a rect (crates,
//          shoeboxes, the shelf box), single cards (tools, lamp, lids, fill hanks and swatches), the printed page.
// BUILD    the repeated kinds (fill spools, hanks, swatches, tools) are 3-4 seeded variants each, printed ONCE and
//          stamped on every card (H.printed + popup materials); the cylinders and box folds are hand-placed only.
//          No walking camera, so no reach ring is filled.
// SOUND    none.
// BANNED   look.md section 12 + no countryside greens, no river/path formula, no felt plush, no sticker halo.
// QA       feed 1080x1350, overview + midrise 1600x900, key-only, ?test card.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { layeredCard, prismFold, clusterLayout } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from './harness.js';

// ---- 1. palette ----------------------------------------------------------------------------------------------------
const C = {
  floor: '#e8e0d2', wash: '#ded4c2', washCool: '#dfdcd0', mat: '#a9bdbd', matGrid: '#8aa3a3', matDeep: '#94abab',
  violet: '#7f70b1', violetDeep: '#574a84', violetPale: '#a99cd0', cyan: '#54bdda', cyanDeep: '#3d93ac',
  cream: '#f7f1e4', amber: '#e0a24c', canvas: '#efe6d6', canvasShade: '#ddd2bd', rubber: '#ddd5c0',
  kraft: '#c49a68', kraftDeep: '#9e7546', wood: '#ab7f4f', woodDeep: '#86603a', steel: '#9aa6a8', ink: '#2a2218',
  leaf: '#7d9469', pot: '#c08a62',
};
// the leading line: the lace unspooling from the spool at the top left, down to the lower right corner.
// two sines (~34 and ~47 units long) so it bends twice in frame; a single sine reads as a ruler-straight stripe.
const laceX = (z) => -9 + z * 0.78 + Math.sin(z * 0.185) * 3.2 + Math.sin(z * 0.133 + 2.2) * 2.6;
const SPOOL_AT = [laceX(-22) - 0.6, -22];          // where the lace comes off the spool
const SUBJECT = [6, -5];                           // the sneaker pair: what a narrower frame swings toward

const H = createHarness({
  ground: C.floor, stock: '#f6eee0',
  bounds: { x0: -52, x1: 52, z0: -48, z1: 30 },
  view: { pitch: 47, dist: 62, target: [1, 1.2, -7] },
  testView: { dist: 30, target: [3, 1.5, -6] },
  light: { leak: '#a8703a' },
  // the frame measured washed out (lumaP5 0.33): stronger contact occlusion in the world's umber, the grade's own
  // contrast and exposure from look.md section 11, and no shadow lift
  lens: { ao: 1.75, aoRadius: 1.9, aoTint: '#4a2a10', exposure: 0.78, contrast: 1.2, shadowLift: 0.0, vignette: 0.07 },
  focus: [SUBJECT[0], 1.4, SUBJECT[1]], subject: SUBJECT,
});
const { flags } = H;
let RES = 1;
const popup = (pts, paint, o = {}) => H.popup(pts, paint, { res: RES, ...o });
const D = P2.draw2;
let rnd = P2.rng(411);
const between = (a, b) => a + rnd() * (b - a);

// ---- 2. the printed floor: worktop paper, a torn cutting mat, the lace, thread snippets ----------------------------
const MAT = { x0: -26, x1: 20, z0: -30, z1: 2 };   // the cutting mat: a torn region, not an airbrushed band
const matPts = (k = 1) => {
  const r = P2.rng(77), cx = (MAT.x0 + MAT.x1) / 2, cz = (MAT.z0 + MAT.z1) / 2, hw = (MAT.x1 - MAT.x0) / 2 * k, hd = (MAT.z1 - MAT.z0) / 2 * k, out = [];
  for (let i = 0; i < 64; i++) {                   // a rounded rect walked round with a little tear
    const a = i / 64 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), p = 4.2;
    const u = Math.sign(c) * Math.pow(Math.abs(c), 2 / p), v = Math.sign(s) * Math.pow(Math.abs(s), 2 / p);
    const j = 1 + (r() - 0.5) * 0.035;
    out.push([cx + u * hw * j, cz + v * hd * j]);
  }
  return out;
};
const inMat = (x, z) => x > MAT.x0 + 1 && x < MAT.x1 - 1 && z > MAT.z0 + 1 && z < MAT.z1 - 1;

H.printGround(({ g, ppu, X, Z, rnd: gr, washes, torn, band, ribbon, drifts }) => {
  washes([C.wash, C.wash, C.washCool, C.floor, C.wash]);
  // the cutting mat: a torn teal-grey sheet with a printed grid and a worn paler middle
  torn(matPts(1.0), P2.rgba(C.mat, 0.92), 'rgba(252,248,238,0.75)');
  torn(matPts(0.72), P2.rgba(C.matDeep, 0.3), 'rgba(0,0,0,0)');
  g.save();
  const clipMat = new Path2D(); matPts(0.99).forEach(([x, z], i) => (i ? clipMat.lineTo(X(x), Z(z)) : clipMat.moveTo(X(x), Z(z)))); clipMat.closePath();
  g.clip(clipMat);
  g.strokeStyle = P2.rgba(C.matGrid, 0.5); g.lineWidth = 0.1 * ppu;             // the grid: fat printed lines, never hairlines
  for (let x = Math.ceil(MAT.x0 / 4) * 4; x < MAT.x1; x += 4) { g.beginPath(); g.moveTo(X(x), Z(MAT.z0 - 2)); g.lineTo(X(x), Z(MAT.z1 + 2)); g.stroke(); }
  for (let z = Math.ceil(MAT.z0 / 4) * 4; z < MAT.z1; z += 4) { g.beginPath(); g.moveTo(X(MAT.x0 - 2), Z(z)); g.lineTo(X(MAT.x1 + 2), Z(z)); g.stroke(); }
  g.strokeStyle = P2.rgba(C.cream, 0.45); g.lineWidth = 0.16 * ppu;             // a pale scale strip along one side
  g.beginPath(); g.moveTo(X(MAT.x0 + 1.4), Z(MAT.z0 + 2)); g.lineTo(X(MAT.x0 + 1.4), Z(MAT.z1 - 2)); g.stroke();
  for (let z = MAT.z0 + 3; z < MAT.z1 - 2; z += 1.6) { g.beginPath(); g.moveTo(X(MAT.x0 + 0.6), Z(z)); g.lineTo(X(MAT.x0 + 2.2), Z(z)); g.stroke(); }
  g.restore();
  // the lace: a violet strip with a woven herringbone print and a paler core
  torn(band(laceX, () => 0.78), P2.rgba(C.violetDeep, 0.5), 'rgba(0,0,0,0)');   // the shadow side of the lace
  torn(band((z) => laceX(z) - 0.1, () => 0.62), C.violet, 'rgba(250,244,232,0.5)');
  ribbon((z) => laceX(z) - 0.1, 0.26, P2.rgba(C.violetPale, 0.55), undefined, undefined, 0.12);
  for (let k = 0, n = Math.round(3.4 * (H.bounds.z1 - H.bounds.z0)); k < n; k++) {   // herringbone ticks along the weave
    const z = H.bounds.z0 + gr() * (H.bounds.z1 - H.bounds.z0), s = gr() < 0.5 ? 1 : -1, x = laceX(z) - 0.1 + s * 0.16, l = 0.3 * ppu;
    g.strokeStyle = P2.rgba(k % 4 === 0 ? C.cyan : C.violetPale, 0.5); g.lineWidth = 0.09 * ppu;
    g.beginPath(); g.moveTo(X(x) - l / 2, Z(z) - l / 2 * s); g.lineTo(X(x) + l / 2, Z(z) + l / 2 * s); g.stroke();
  }
  // thread snippets, chalk ticks and punched eyelet dots, gathered in drifts (an even sprinkle reads as a stamp)
  drifts((x, y) => {
    const q = gr();
    if (q < 0.5) {                                 // snipped lace ends: short fat strokes in the brand colours
      g.strokeStyle = P2.rgba([C.violet, C.cyan, C.violetPale, C.cream][Math.floor(gr() * 4)], 0.7); g.lineWidth = 2.1;
      const a = gr() * 6.283, l = 5 + gr() * 7;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.6, y + Math.sin(a) * l * 0.6 - 2, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
    } else if (q < 0.8) {                          // chalk ticks on the mat
      g.strokeStyle = P2.rgba('#f3ecdc', 0.55); g.lineWidth = 1.8;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (gr() - 0.5) * 6, y + (gr() - 0.5) * 6); g.stroke();
    } else {                                       // aglet ends and punched dots
      g.fillStyle = P2.rgba(gr() < 0.5 ? C.steel : C.kraftDeep, 0.6);
      g.beginPath(); g.ellipse(x, y, 1.7, 1.2, gr() * 3, 0, 7); g.fill();
    }
  }, { n: 6000, inside: 0.42 });
});

// ---- 3. the pieces: a silhouette + a layered print each ------------------------------------------------------------
const feltBase = (P, c, k = 0.1) => { P.gradient(P2.shade(c, k), P2.shade(c, -k * 1.6), 0.45); P.felt(0.5); };

// a sneaker in profile: the cream canvas upper, a rubber midsole and outsole, the toe cap, the eyelet row and a
// violet lace through it; a narrower toe-and-heel card stands in front of it (two cards on one hinge: the depth reads)
const sneakerOutline = (len) => P2.fromDrawing((g) => {
  D.rect(g, -0.5, 0, 1.0, 0.13, 0.06);                                 // the outsole: a thin bar the shoe stands on
  D.poly(g, [[-0.5, 0.1], [0.5, 0.1], [0.48, 0.26], [-0.48, 0.3]]);    // the midsole, deeper at the heel
  D.poly(g, [[-0.48, 0.24], [-0.46, 0.62], [-0.3, 0.72], [-0.04, 0.68],
    [0.16, 0.56], [0.34, 0.42], [0.46, 0.33], [0.5, 0.24]]);           // the upper: a high heel counter falling to the toe
  D.ell(g, -0.38, 0.66, 0.16, 0.13);                                   // the padded heel collar, proud of the upper
  D.ell(g, 0.33, 0.34, 0.2, 0.14);                                     // the toe box, rounded over the sole
  D.poly(g, [[-0.26, 0.68], [0.0, 0.58], [-0.04, 0.4], [-0.26, 0.48]]);// the tongue standing proud of the lacing
}, { w: 1.15, h: 0.9, name: 'sneaker' }).map(([x, y]) => [x * len, y * len]);
const paintSneaker = (laceCol) => (P) => {
  const { box } = P;
  feltBase(P, C.canvas, 0.09);
  P.layer((g) => {                                                     // the outsole and midsole: two value steps
    g.fillStyle = P2.shade(C.rubber, -0.3); g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.14 + 1);
    g.fillStyle = C.rubber; g.fillRect(box.x0 - 1, box.y0 + box.h * 0.1, box.w + 2, box.h * 0.17);
  }, C.rubber, { rim: 0.7 });
  P.layer((g) => {                                                     // the toe cap and the heel counter: canvas panels
    g.fillStyle = P2.shade(C.canvas, -0.12);
    g.beginPath(); g.ellipse(box.x1 - box.w * 0.2, box.y0 + box.h * 0.42, box.w * 0.19, box.h * 0.3, 0, 0, 7); g.fill();
    g.fillRect(box.x0 + box.w * 0.02, box.y0 + box.h * 0.3, box.w * 0.16, box.h * 0.55);
  }, P2.shade(C.canvas, -0.12), { lip: 1 });
  P.layer((g) => {                                                     // the lace panel: a cyan tongue band
    g.fillStyle = C.cyanDeep;
    g.beginPath(); g.moveTo(box.x0 + box.w * 0.3, box.y0 + box.h * 0.78); g.lineTo(box.x0 + box.w * 0.66, box.y0 + box.h * 0.5);
    g.lineTo(box.x0 + box.w * 0.6, box.y0 + box.h * 0.42); g.lineTo(box.x0 + box.w * 0.26, box.y0 + box.h * 0.66); g.closePath(); g.fill();
  }, C.cyanDeep, { lip: 1 });
  P.layer((g) => {                                                     // the lace: fat zig-zag bars, the brand's violet
    g.strokeStyle = laceCol; g.lineWidth = box.h * 0.075; g.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const t = i / 4, x0 = box.x0 + box.w * (0.28 + t * 0.3), y0 = box.y0 + box.h * (0.74 - t * 0.2);
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + box.w * 0.09, y0 - box.h * 0.13); g.stroke();
      g.beginPath(); g.moveTo(x0 + box.w * 0.09, y0); g.lineTo(x0, y0 - box.h * 0.13); g.stroke();
    }
  }, laceCol, { lip: 0.8, shadow: 1 });
  P.draw((g) => {                                                      // eyelets and stitch dashes: printed, not cut
    g.fillStyle = P2.rgba(C.steel, 0.8);
    for (let i = 0; i < 4; i++) for (const s of [0, 1]) { const t = i / 4; g.beginPath(); g.arc(box.x0 + box.w * (0.27 + t * 0.3) + s * box.w * 0.085, box.y0 + box.h * (0.76 - t * 0.2) - s * box.h * 0.13, box.h * 0.028, 0, 7); g.fill(); }
    g.strokeStyle = P2.rgba(C.ink, 0.35); g.lineWidth = Math.max(1.6 * P.px, box.h * 0.016); g.setLineDash([box.w * 0.02, box.w * 0.022]);
    g.beginPath(); g.moveTo(box.x0 + box.w * 0.04, box.y0 + box.h * 0.33); g.lineTo(box.x1 - box.w * 0.06, box.y0 + box.h * 0.33); g.stroke(); g.setLineDash([]);
  });
  P.layer((g) => {                                                     // the dark third value: the heel panel and the sole's wear line
    g.fillStyle = P2.shade(C.ink, 0.25);
    g.fillRect(box.x0 + box.w * 0.03, box.y0 + box.h * 0.42, box.w * 0.1, box.h * 0.3);
    g.fillRect(box.x0 - 1, box.y0 + box.h * 0.26, box.w + 2, box.h * 0.022);
  }, P2.shade(C.ink, 0.25), { lip: 0.6 });
  P.innerShade(P2.shade(C.canvasShade, -0.5), { alpha: 0.33, blurPx: 9 });
};
const toeCard = (len) => P2.fromDrawing((g) => {
  D.rect(g, -0.32, 0, 0.64, 0.1, 0.05);
  D.poly(g, [[-0.32, 0.06], [-0.26, 0.3], [0.02, 0.34], [0.28, 0.22], [0.32, 0.08]]);
}, { w: 0.72, h: 0.4, name: 'toe' }).map(([x, y]) => [x * len, y * len]);
const paintToe = (P) => {
  feltBase(P, P2.shade(C.canvas, -0.05), 0.08);
  P.layer((g) => { const { box } = P; g.fillStyle = P2.shade(C.rubber, -0.14); g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.3 + 1); }, C.rubber, { rim: 0.6 });
  P.innerShade('#4a3a22', { alpha: 0.3, blurPx: 7 });
};
function sneaker(x, z, { yaw = 0, scale = 1, flip = false } = {}) {
  const len = between(5.6, 6.2), lace = rnd() < 0.5 ? C.violet : C.cyan;
  const pts = sneakerOutline(len).map(([px, py]) => [flip ? -px : px, py]);
  const node = layeredCard([
    { pts, paint: paintSneaker(lace) },
    { pts: toeCard(len).map(([px, py]) => [(flip ? -px : px) + (flip ? -1 : 1) * len * 0.1, py]), z: 0.46, paint: paintToe },
  ], H.cardOpts(x, z, scale, null, RES));
  return popup(null, null, { node, height: len * 0.52, x, z, yaw, scale, solid: len * 0.3 });
}

// a spool of lace, upright and round, so it is a slotted CROSS of two printed planes (law 1): a flanged profile with
// the wound lace between the flanges. The fill's spools are these; only the three hero spools are folded cylinders.
const spoolProfile = (w, h) => P2.fromDrawing((g) => {
  D.rect(g, -0.52, 0, 1.04, 0.26, 0.09);                               // the lower flange: fat and rounded
  D.rect(g, -0.52, 0.74, 1.04, 0.26, 0.09);                            // the upper flange
  D.rect(g, -0.3, 0.2, 0.6, 0.62, 0.04);                               // the wound lace between them: the waist
}, { w: 1.15, h: 1.1, name: 'spool' }).map(([x, y]) => [x * w, y * h]);
const paintSpoolCard = (col) => (P) => {
  const { box } = P;
  feltBase(P, P2.shade(col, -0.06), 0.1);
  P.layer((g) => {                                                     // the two cream flanges: the pale value step
    g.fillStyle = C.cream;
    g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.27 + 1);
    g.fillRect(box.x0 - 1, box.y1 - box.h * 0.26, box.w + 2, box.h * 0.27);
  }, C.cream, { rim: 0.9 });
  P.marks('stripe', { color: P2.shade(col, -0.3), alpha: 0.45, size: 0.085, region: { ...box, y0: box.y0 + box.h * 0.3, y1: box.y1 - box.h * 0.3 } });
  P.draw((g) => {                                                      // the core hole in each flange: what says 'spool'
    g.fillStyle = P2.rgba('#4a3a28', 0.75);
    for (const t of [0.13, 0.87]) { g.beginPath(); g.ellipse(box.x0 + box.w * 0.5, box.y0 + box.h * t, box.w * 0.07, box.h * 0.035, 0, 0, 7); g.fill(); }
  });
  P.layer((g) => {                                                     // the loose end of the lace over the wind
    g.strokeStyle = C.cream; g.lineWidth = box.h * 0.055; g.lineCap = 'round';
    g.beginPath(); g.moveTo(box.x0 + box.w * 0.24, box.y0 + box.h * 0.34); g.quadraticCurveTo(box.x0 + box.w * 0.5, box.y0 + box.h * 0.66, box.x0 + box.w * 0.76, box.y0 + box.h * 0.4); g.stroke();
  }, C.cream, { lip: 0.8 });
  P.draw((g) => { g.fillStyle = P2.rgba(C.cyan, 0.7); for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(box.x0 + box.w * (0.26 + k * 0.16), box.y0 + box.h * 0.26, box.h * 0.022, 0, 7); g.fill(); } });
  P.innerShade(P2.shade(col, -0.6), { alpha: 0.36, blurPx: 9 });
};

// the three hero spools: a short folded cylinder (prismFold on an ngon), the lace wound between pale flanges
const paintSpoolWall = (col) => (P) => {
  const { box } = P;
  feltBase(P, P2.shade(col, -0.08), 0.1);
  P.layer((g) => { g.fillStyle = C.cream; g.fillRect(box.x0 - 1, box.y1 - box.h * 0.17, box.w + 2, box.h * 0.2); g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.17 + 1); }, C.cream, { rim: 0.8 });
  P.marks('stripe', { color: P2.shade(col, -0.3), alpha: 0.45, size: 0.075, region: { ...box, y0: box.y0 + box.h * 0.2, y1: box.y1 - box.h * 0.2 } });
  P.innerShade(P2.shade(col, -0.6), { alpha: 0.36, blurPx: 9 });
};
const paintSpoolTop = (col) => (P) => {
  const { box } = P;
  feltBase(P, C.cream, 0.08);
  P.layer(P2.shape.ngon(18, Math.min(box.w, box.h) * 0.34), P2.shade(col, -0.05), { rim: 0.9, lip: 1 });
  P.draw((g) => { g.strokeStyle = P2.rgba(P2.shade(col, -0.35), 0.5); g.lineWidth = Math.max(1.6 * P.px, box.h * 0.02); for (let k = 1; k <= 3; k++) { g.beginPath(); g.arc(0, 0, Math.min(box.w, box.h) * (0.1 + k * 0.07), 0, 7); g.stroke(); } });
  P.innerShade('#4a3a22', { alpha: 0.3, blurPx: 8 });
};
function spoolCylinder(x, z, { r = 1.5, h = 1.9, col = C.violet, yaw = 0, seed = 7 } = {}) {
  const node = prismFold(P2.shape.ngon(10, r), { h, roof: 'flat', paper: H.paper, seed, center: true,
    paints: { wall: paintSpoolWall(col), roof: paintSpoolTop(col) }, print: H.cardOpts(x, z) });
  return popup(null, null, { node, height: h, x, z, yaw, solid: r * 0.9 });
}

// a lace cone: an ngon prism with a pyramid top, wound in a second brand colour
function cone(x, z, { r = 1.0, h = 2.6, col = C.cyan, seed = 11 } = {}) {
  const node = prismFold(P2.shape.ngon(9, r), { h, roof: 'pyramid', roofH: 1.5, paper: H.paper, seed, center: true,
    paints: {
      wall: (P) => { const { box } = P; feltBase(P, col, 0.1); P.marks('hatch', { color: P2.shade(col, -0.34), alpha: 0.4, size: 0.06, angle: 0.55 }); P.marks('hatch', { color: C.cream, alpha: 0.3, size: 0.08, angle: -0.5 }); P.layer((g) => { g.fillStyle = C.cream; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.14 + 1); }, C.cream, { rim: 0.8 }); P.innerShade(P2.shade(col, -0.6), { alpha: 0.34, blurPx: 8 }); },
      roof: (P) => { feltBase(P, P2.shade(col, 0.12), 0.1); P.marks('hatch', { color: P2.shade(col, -0.3), alpha: 0.35, size: 0.08, angle: 0.4 }); P.innerShade('#4a3a22', { alpha: 0.28, blurPx: 7 }); },
    }, print: H.cardOpts(x, z) });
  return popup(null, null, { node, height: h + 1.5, x, z, solid: r * 0.9 });
}

// a kraft crate / shoebox: a rect prism with a flat lid
const paintBoxWall = (col, { label = false } = {}) => (P) => {
  const { box } = P;
  feltBase(P, col, 0.1);
  P.layer((g) => { g.fillStyle = P2.shade(col, -0.2); g.fillRect(box.x0 - 1, box.y1 - box.h * 0.2, box.w + 2, box.h * 0.22); }, P2.shade(col, -0.2), { rim: 0.8 });   // the lid band
  P.marks('brick', { color: P2.shade(col, -0.3), alpha: 0.3, size: 0.1, density: 0.7, region: { ...box, y1: box.y1 - box.h * 0.22 } });
  if (label) {
    P.layer((g) => { g.fillStyle = C.cream; D.rect(g, box.x0 + box.w * 0.22, box.y0 + box.h * 0.26, box.w * 0.56, box.h * 0.36, box.w * 0.03); }, C.cream, { lip: 1 });
    P.draw((g) => {                                                    // two ink rules and a violet dot on the label: a tag, never text
      g.strokeStyle = P2.rgba(C.ink, 0.4); g.lineWidth = Math.max(1.6 * P.px, box.h * 0.03);
      for (const t of [0.38, 0.5]) { g.beginPath(); g.moveTo(box.x0 + box.w * 0.28, box.y0 + box.h * t); g.lineTo(box.x0 + box.w * (t > 0.45 ? 0.6 : 0.7), box.y0 + box.h * t); g.stroke(); }
      g.fillStyle = P2.rgba(C.violet, 0.75); g.beginPath(); g.arc(box.x0 + box.w * 0.68, box.y0 + box.h * 0.38, box.h * 0.035, 0, 7); g.fill();
    });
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
function boxPiece(x, z, { w = 5, d = 3.6, h = 2.6, col = C.kraft, yaw = 0, seed = 21, label = false, base = 0 } = {}) {
  const node = prismFold([[-w / 2, 0], [w / 2, 0], [w / 2, -d], [-w / 2, -d]], { h, roof: 'flat', paper: H.paper, seed, center: true,
    paints: { wall: paintBoxWall(col, { label }), roof: paintBoxLid(col) }, print: H.cardOpts(x, z) });
  return popup(null, null, { node, height: h, x, z, yaw, base, level: base > 0, solid: Math.max(w, d) * 0.45 });
}

// a hank of lace: a mound card with the coil, the paper band and a few pale loop ends
const paintHank = (c) => (P) => {
  const { box } = P;
  feltBase(P, c, 0.09);
  P.layer((g) => {                                                     // the coil: fat arcs, four of them
    g.strokeStyle = P2.shade(c, -0.22); g.lineWidth = box.h * 0.16; g.lineCap = 'round';
    for (let k = 0; k < 4; k++) { const t = k / 4; g.beginPath(); g.arc(box.x0 + box.w * (0.3 + t * 0.4), box.y0 + box.h * 0.1, box.h * (0.5 + t * 0.16), Math.PI * 0.08, Math.PI * 0.92); g.stroke(); }
  }, P2.shade(c, -0.22), { lip: 0.9 });
  P.layer((g) => { g.fillStyle = C.cyan; D.rect(g, box.x0 + box.w * 0.42, box.y0 + box.h * 0.12, box.w * 0.16, box.h * 0.7, box.w * 0.02); }, C.cyan, { lip: 1 });   // the paper band
  P.layer((g) => {                                                     // the dark third value: the shaded underside of the coil
    g.fillStyle = P2.shade(C.ink, 0.28); g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.1 + 1);
  }, P2.shade(C.ink, 0.28), { lip: 0.5 });
  P.marks('dab', { color: P2.shade(c, -0.45), alpha: 0.3, size: 0.07, density: 0.8 });   // the weave showing between the loops
  P.draw((g) => { const r = P2.rng(31); g.fillStyle = P2.rgba(C.cream, 0.6); for (let k = 0; k < 7; k++) { g.beginPath(); g.arc(box.x0 + box.w * (0.14 + r() * 0.72), box.y0 + box.h * (0.2 + r() * 0.5), box.h * 0.035, 0, 7); g.fill(); } });
  P.innerShade(P2.shade(c, -0.6), { alpha: 0.34, blurPx: 9 });
};
function hankStack(x, z, { yaw = 0, scale = 1, col = C.violet } = {}) {   // the hand-placed ones: two cards on one hinge
  const w = between(3.0, 4.0), inner = P2.mix(col, C.cream, 0.42);
  const node = layeredCard([
    { pts: P2.roughen(P2.shape.mound(rnd, { w, h: w * 0.5, lobes: 5, depth: 0.16 }), rnd), paint: paintHank(P2.shade(col, -0.12)) },
    { pts: P2.roughen(P2.shape.mound(rnd, { w: w * 0.68, h: w * 0.36, lobes: 4, depth: 0.12 }), rnd), paint: paintHank(inner), z: 0.38 },
  ], H.cardOpts(x, z, scale, null, RES));
  return popup(null, null, { node, height: w * 0.5, x, z, yaw, scale, sway: 0.5 });
}

// a stack of lace swatch cards, pinned
const paintSwatch = (c) => (P) => {
  const { box } = P;
  feltBase(P, c, 0.1);
  P.marks('hatch', { color: P2.shade(c, -0.3), alpha: 0.35, size: 0.07, angle: 0.5 });
  P.marks('hatch', { color: P2.rgba(C.cream, 0.5), alpha: 0.3, size: 0.09, angle: -0.5 });
  P.layer((g) => { g.fillStyle = C.cream; g.fillRect(box.x0 - 1, box.y1 - box.h * 0.16, box.w + 2, box.h * 0.18); }, C.cream, { rim: 0.8 });
  P.layer((g) => { g.fillStyle = P2.shade(c, -0.34); D.rect(g, box.x0 + box.w * 0.3, box.y0 + box.h * 0.1, box.w * 0.4, box.h * 0.24, box.w * 0.03); }, P2.shade(c, -0.34), { lip: 1 });
  P.layer((g) => { g.fillStyle = P2.shade(C.ink, 0.3); g.fillRect(box.x0 + box.w * 0.08, box.y0 + box.h * 0.52, box.w * 0.84, box.h * 0.05); }, P2.shade(C.ink, 0.3), { lip: 0.5 });   // the ink rule: the dark third value
  P.marks('tick', { color: P2.shade(c, -0.5), alpha: 0.3, size: 0.05, angle: 0.4 });
  P.innerShade(P2.shade(c, -0.6), { alpha: 0.3, blurPx: 7 });
};

// a coil of lace wound flat: a disc card, the wind in three values spiralling in to a dark core
const paintCoil = (col) => (P) => {
  const { box } = P, R = Math.min(box.w, box.h) / 2;
  feltBase(P, P2.shade(col, 0.04), 0.1);
  P.layer((g) => {                                                     // the wind: fat concentric arcs, alternate tones
    g.lineCap = 'butt';
    for (let k = 0; k < 5; k++) {
      g.strokeStyle = k % 2 ? P2.shade(col, -0.26) : P2.shade(col, 0.1);
      g.lineWidth = R * 0.15;
      g.beginPath(); g.arc(0, R * 0.02, R * (0.84 - k * 0.15), k * 0.5, k * 0.5 + 5.5); g.stroke();
    }
  }, P2.shade(col, -0.26), { lip: 0.9, shadow: 1 });
  P.layer((g) => { g.fillStyle = P2.shade(C.ink, 0.3); g.beginPath(); g.arc(0, R * 0.02, R * 0.13, 0, 7); g.fill(); }, P2.shade(C.ink, 0.3), { lip: 0.5 });   // the dark core
  P.draw((g) => {                                                      // the loose end tucked under the wind, and two pins
    g.strokeStyle = P2.rgba(C.cream, 0.8); g.lineWidth = Math.max(1.6 * P.px, R * 0.07);
    g.beginPath(); g.moveTo(-R * 0.2, -R * 0.55); g.quadraticCurveTo(R * 0.2, -R * 0.8, R * 0.7, -R * 0.45); g.stroke();
    g.fillStyle = P2.rgba(C.cyan, 0.85);
    for (const [cx, cy] of [[-R * 0.5, R * 0.35], [R * 0.45, R * 0.45]]) { g.beginPath(); g.arc(cx, cy, R * 0.07, 0, 7); g.fill(); }
  });
  P.innerShade(P2.shade(col, -0.6), { alpha: 0.36, blurPx: 9 });
};

// small cards: tools and bits
const K = {
  scissors: () => [P2.fromDrawing((g) => {
    D.rect(g, -0.34, 0.08, 0.68, 0.3, 0.08);                                   // the handle bar: joins both rings and the pivot
    D.ell(g, -0.32, 0.22, 0.3, 0.26); D.ell(g, 0.32, 0.22, 0.3, 0.26);         // the handle rings, fat and overlapping the bar
    D.poly(g, [[-0.14, 0.3], [0.14, 0.3], [0.28, 1.2], [0.12, 1.26]]);         // one blade, from the pivot
    D.poly(g, [[-0.14, 0.3], [0.14, 0.3], [-0.14, 1.2], [-0.3, 1.14]]);        // the other
    D.ell(g, 0, 0.36, 0.2, 0.18);                                              // the pivot, overlapping both blades
  }, { w: 1.2, h: 1.7, name: 'scissors' }).map(([x, y]) => [x * 2.4, y * 2.4]),
    (P) => { const { box } = P; feltBase(P, C.steel, 0.12); P.layer((g) => { g.fillStyle = C.violetDeep; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.26 + 1); }, C.violetDeep, { rim: 0.7 }); P.draw((g) => { g.strokeStyle = P2.rgba(C.cream, 0.5); g.lineWidth = Math.max(1.6 * P.px, box.w * 0.02); g.beginPath(); g.moveTo(box.x0 + box.w * 0.48, box.y0 + box.h * 0.4); g.lineTo(box.x0 + box.w * 0.62, box.y1 - box.h * 0.08); g.stroke(); }); P.innerShade('#3a3028', { alpha: 0.35, blurPx: 7 }); }],
  ruler: () => [P2.shape.roundedRect(5.4, 0.9, 0.12).map(([x, y]) => [x, y + 0.45]),
    (P) => { const { box } = P; feltBase(P, C.cream, 0.07); P.layer((g) => { g.fillStyle = C.amber; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.3 + 1); }, C.amber, { rim: 0.8 }); P.draw((g) => { g.strokeStyle = P2.rgba(C.ink, 0.55); g.lineWidth = Math.max(1.6 * P.px, box.h * 0.09); for (let i = 1; i < 14; i++) { const x = box.x0 + box.w * (i / 14); g.beginPath(); g.moveTo(x, box.y1); g.lineTo(x, box.y1 - box.h * (i % 5 === 0 ? 0.42 : 0.24)); g.stroke(); } }); P.innerShade('#4a3a22', { alpha: 0.3, blurPx: 6 }); }],
  tape: () => [P2.shape.ngon(16, 1.15),
    (P) => { const { box } = P; feltBase(P, C.cream, 0.08); P.layer(P2.shape.ngon(16, Math.min(box.w, box.h) * 0.3), C.violetPale, { rim: 0.9, lip: 1 }); P.draw((g) => { g.strokeStyle = P2.rgba(C.violetDeep, 0.4); g.lineWidth = Math.max(1.6 * P.px, box.w * 0.022); for (let k = 1; k <= 2; k++) { g.beginPath(); g.arc(0, 0, Math.min(box.w, box.h) * (0.34 + k * 0.07), 0, 7); g.stroke(); } }); P.innerShade('#4a3a22', { alpha: 0.3, blurPx: 7 }); }],
  jar: () => [P2.fromDrawing((g) => { D.rect(g, -0.42, 0, 0.84, 1.1, 0.12); D.rect(g, -0.3, 0.98, 0.6, 0.28, 0.06); }, { w: 1.1, h: 1.5, name: 'jar' }).map(([x, y]) => [x * 2.1, y * 2.1]),
    (P) => { const { box } = P; feltBase(P, '#dfe4e0', 0.08); P.layer((g) => { g.fillStyle = C.steel; g.fillRect(box.x0 - 1, box.y1 - box.h * 0.2, box.w + 2, box.h * 0.22); }, C.steel, { rim: 0.8 }); P.layer((g) => { g.fillStyle = C.amber; g.fillRect(box.x0 + box.w * 0.1, box.y0 + box.h * 0.06, box.w * 0.8, box.h * 0.4); }, C.amber, { lip: 1 }); P.draw((g) => { const r = P2.rng(17); g.fillStyle = P2.rgba(C.kraftDeep, 0.7); for (let k = 0; k < 12; k++) { g.beginPath(); g.ellipse(box.x0 + box.w * (0.16 + r() * 0.68), box.y0 + box.h * (0.1 + r() * 0.32), box.h * 0.03, box.h * 0.016, r() * 3, 0, 7); g.fill(); } }); P.innerShade('#43524e', { alpha: 0.3, blurPx: 8 }); }],
  lid: () => [P2.shape.roundedRect(3.6, 2.4, 0.18).map(([x, y]) => [x, y + 1.2]),
    (P) => { const { box } = P; feltBase(P, C.kraft, 0.1); P.layer((g) => { g.fillStyle = C.violet; g.fillRect(box.x0 - 1, box.y0 + box.h * 0.3, box.w + 2, box.h * 0.26); }, C.violet, { rim: 0.8 }); P.marks('brick', { color: P2.shade(C.kraft, -0.3), alpha: 0.28, size: 0.12, density: 0.6 }); P.innerShade(P2.shade(C.kraft, -0.6), { alpha: 0.34, blurPx: 9 }); }],
  needles: () => [P2.fromDrawing((g) => { D.rect(g, -0.5, 0, 1.0, 0.5, 0.08); for (const x of [-0.3, -0.05, 0.2]) D.rect(g, x, 0.4, 0.08, 0.8); }, { w: 1.3, h: 1.4, name: 'needles' }).map(([x, y]) => [x * 1.7, y * 1.7]),
    (P) => { const { box } = P; feltBase(P, C.wood, 0.1); P.layer((g) => { g.fillStyle = C.woodDeep; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.3 + 1); }, C.woodDeep, { rim: 0.7 }); P.draw((g) => { g.strokeStyle = P2.rgba(C.steel, 0.8); g.lineWidth = Math.max(1.6 * P.px, box.w * 0.03); for (const t of [0.28, 0.46, 0.64]) { g.beginPath(); g.moveTo(box.x0 + box.w * t, box.y0 + box.h * 0.3); g.lineTo(box.x0 + box.w * t, box.y1 - box.h * 0.04); g.stroke(); } }); P.innerShade('#4a3a22', { alpha: 0.32, blurPx: 7 }); }],
  plant: () => [P2.shape.radial(rnd, { rx: 1.9, ry: 1.7, lobes: 9, depth: 0.3, stalk: { w: 0.34, base: -1.9 } }),
    (P) => {
      const { box } = P, r = P2.rng(53), S = Math.min(box.w, box.h);
      feltBase(P, C.leaf, 0.12);
      P.layer((g) => { g.fillStyle = P2.shade(C.leaf, -0.26); for (let k = 0; k < 9; k++) { const a = -0.3 + k / 9 * 3.74, l = S * 0.42; P2.fillLimb(g, 0, box.y0 + box.h * 0.1, Math.cos(a) * l * 0.4, box.y0 + box.h * 0.4, Math.cos(a) * l, box.y0 + box.h * 0.5 + Math.sin(a) * l * 0.6, S * 0.04, S * 0.015); } }, P2.shade(C.leaf, -0.26), { lip: 0.8 });
      P.layer((g) => { g.fillStyle = P2.mix(C.leaf, C.cream, 0.3); for (let k = 0; k < 17; k++) { const a = r() * 6.283, rr = Math.sqrt(r()) * S * 0.46; P2.fillLeaf(g, Math.cos(a) * rr, box.y0 + box.h * 0.55 + Math.sin(a) * rr * 0.8, S * 0.2, a + 1.2); } }, P2.mix(C.leaf, C.cream, 0.3), { lip: 1 });
      P.layer((g) => { g.fillStyle = C.pot; g.fillRect(box.x0 + box.w * 0.3, box.y0 - 1, box.w * 0.4, box.h * 0.3); }, C.pot, { rim: 0.8, lip: 1 });
      P.innerShade(P2.shade(C.leaf, -0.6), { alpha: 0.34, blurPx: 9 });
    }],
  lamp: () => [P2.fromDrawing((g) => { D.rect(g, -0.5, 0, 1.0, 0.18, 0.06); D.rect(g, -0.07, 0.1, 0.14, 2.1); D.poly(g, [[-0.62, 2.0], [0.62, 2.0], [0.4, 2.9], [-0.4, 2.9]]); }, { w: 1.5, h: 3.1, name: 'lamp' }).map(([x, y]) => [x * 1.5, y * 1.5]),
    (P) => { const { box } = P; feltBase(P, C.steel, 0.1); P.layer((g) => { g.fillStyle = C.violetDeep; g.fillRect(box.x0 - 1, box.y1 - box.h * 0.3, box.w + 2, box.h * 0.32); }, C.violetDeep, { rim: 0.8 }); P.layer((g) => { g.fillStyle = C.amber; g.fillRect(box.x0 + box.w * 0.18, box.y1 - box.h * 0.3, box.w * 0.64, box.h * 0.06); }, C.amber, { lip: 1 }); P.glow((g) => { g.fillRect(box.x0 + box.w * 0.18, box.y1 - box.h * 0.3, box.w * 0.64, box.h * 0.06); }); P.innerShade('#3a3028', { alpha: 0.33, blurPx: 8 }); }],
};

// ---- 4. the repeated kinds: 3-4 seeded variants each, printed ONCE and stamped on every card -----------------------
const POOL = {};
const pool = (name, n, make, { res = 0.8, cross = false } = {}) => {
  POOL[name] = Array.from({ length: n }, (_, i) => {
    const [pts, paint] = make(i);
    return { pts, mat: H.printed(pts, paint, { res, cross }) };
  });
};
const stamp = (name, x, z, o = {}) => {
  const list = POOL[name], v = list[Math.floor(rnd() * list.length)];
  return popup(v.pts, null, { materials: v.mat, x, z, ...o });
};
function buildPools() {
  const cols = [C.violet, C.cyan, C.violetPale, C.violetDeep];
  pool('spool', 4, (i) => { const w = 1.7 + i * 0.18; return [spoolProfile(w, w * 1.35), paintSpoolCard(cols[i])]; }, { res: 0.8, cross: true });
  pool('hank', 4, (i) => { const r = P2.rng(61 + i), w = 3.0 + i * 0.3; return [P2.roughen(P2.shape.mound(r, { w, h: w * 0.48, lobes: 5, depth: 0.16 }), r), paintHank([C.violet, C.cyan, C.violetPale, P2.mix(C.violet, C.cream, 0.4)][i])]; });
  pool('coil', 4, (i) => { const r = 1.15 + i * 0.16; return [P2.shape.ngon(22, r), paintCoil([C.violet, C.cyan, C.violetPale, C.violetDeep][i])]; });
  pool('swatch', 3, (i) => { const w = 2.1 + i * 0.22; return [P2.shape.roundedRect(w, w * 0.78, 0.12).map(([x, y]) => [x, y + w * 0.39]), paintSwatch([C.violetDeep, C.violet, C.cyan][i])]; });
  for (const k of ['scissors', 'ruler', 'tape', 'jar', 'lid', 'needles']) pool(k, 1, () => K[k](), { res: 0.75 });
}

// ---- 5. groups and keep-out ----------------------------------------------------------------------------------------
const laceDist = (x, z) => { let d = 1e9; for (let s = -5; s <= 5; s += 0.25) d = Math.min(d, Math.hypot(x - laceX(z + s), s)); return d; };
const keepOut = [], mark = (x, z, r) => keepOut.push([x, z, r]);
const free = (x, z, m = 0) => laceDist(x, z) > 1.5 + m && keepOut.every(([hx, hz, r]) => Math.hypot(x - hx, z - hz) > r + m);
const SMALL = ['scissors', 'ruler', 'tape', 'jar', 'lid', 'needles'];
const CAP = { scissors: 2, jar: 3, needles: 2 }, used = {};
const kindsFor = (n) => {
  const out = [];
  for (let guard = 0; out.length < n && guard < 24; guard++) {
    const k = SMALL[Math.floor(rnd() * SMALL.length)];
    if (!out.includes(k) && (used[k] || 0) < (CAP[k] ?? Infinity)) { out.push(k); used[k] = (used[k] || 0) + 1; }
  }
  return out;
};
// a group: 4-7 DIFFERENT pieces tight together, the tall ones at the back
function group(x, z, { n = 5, size = 1 } = {}) {
  const lead = [rnd() < 0.35 ? 'spool' : 'coil', 'hank', rnd() < 0.4 ? 'swatch' : 'coil'];   // the swatch stacks stay occasional: a wall of rectangles reads as a demo
  const bits = [...lead, ...kindsFor(Math.max(1, n - 3))].slice(0, n);
  clusterLayout(x, z, { n: bits.length, size: size * 5.0, seed: Math.round(x * 17 + z * 11) & 1023 }).forEach((c, i) => {
    if (!free(c.x, c.z, 0.3)) return;
    const k = bits[i], sc = c.scale * size;
    if (k === 'spool') stamp('spool', c.x, c.z, { cross: true, scale: sc });
    else if (k === 'coil') stamp('coil', c.x, c.z, { yaw: c.yaw * 0.5, scale: sc });
    else if (k === 'hank') stamp('hank', c.x, c.z, { yaw: c.yaw, scale: sc, sway: 0.5 });
    else if (k === 'swatch') stamp('swatch', c.x, c.z, { yaw: c.yaw, scale: sc, sway: 0.4 });
    else stamp(k, c.x, c.z, { yaw: c.yaw, scale: sc });
  });
}

// ---- 6. the world: the test card, or the landmarks and the fill -----------------------------------------------------
if (flags.TEST) {
  buildPools();
  sneaker(2.4, -5.6, { yaw: -0.3, scale: 1.1 });
  spoolCylinder(6.6, -4.2, { r: 1.5, h: 2.0, col: C.violet, seed: 5 });
  hankStack(-1.4, -3.4, { yaw: 0.2 });
  stamp('scissors', 5.2, -7.8, { yaw: 0.3 });
  stamp('spool', -4.8, -6.4, { cross: true, scale: 1.1 });
} else {
  buildWorld();
}

function buildWorld() {
  buildPools();
  // the spool the lace comes off, at the top left: the biggest spool, where the leading line starts
  spoolCylinder(SPOOL_AT[0], SPOOL_AT[1], { r: 2.5, h: 2.9, col: C.violet, seed: 3, yaw: 0.2 }); mark(SPOOL_AT[0], SPOOL_AT[1], 3.4);
  // the shelf box back left, with spools and two cones on the floor beside it
  boxPiece(-27, -30, { w: 9.5, d: 5, h: 7.5, col: C.kraft, seed: 51, yaw: 0.12, label: true }); mark(-27, -30, 6.4);
  for (const [dx, dz, s] of [[-6.5, 1, 1.15], [-4.2, 2.6, 0.95], [5.6, 1.8, 1.05]]) stamp('spool', -27 + dx, -30 + dz + 5, { cross: true, scale: s });
  cone(-19.5, -24.5, { r: 1.1, h: 2.6, col: C.cyan, seed: 71 }); mark(-19.5, -24.5, 1.8);
  cone(-17.2, -26.4, { r: 0.95, h: 2.2, col: C.violetDeep, seed: 72 }); mark(-17.2, -26.4, 1.6);
  // the shoebox stack back right: three boxes stepped, a lid leaning on the lowest
  for (const [k, dx, dz, w, d, h, sd] of [[0, 0, 0, 7.2, 4.6, 2.8, 81], [1, 0.5, -0.4, 6.6, 4.2, 2.6, 82], [2, -0.3, -0.8, 6.0, 3.8, 2.4, 83]])
    boxPiece(22 + dx, -27 + dz, { w, d, h, col: k === 1 ? C.cream : C.kraft, seed: sd, yaw: -0.18 + k * 0.05, label: k !== 1, base: k * 2.55 });
  mark(22, -27, 5.6);
  stamp('lid', 16.4, -23.2, { yaw: -0.5, scale: 1.4 }); mark(16.4, -23.2, 2.4);
  // the bench lamp: the one warm note of light, leaning over the sneakers from the left
  popup(...K.lamp(), { x: -9.5, z: -11.5, scale: 1.5 }); H.lamp(-8.2, 4.2, -10.4, 0.9, 13); mark(-9.5, -11.5, 2.2);
  // the pair of sneakers in the sharp band, mid-right, the lace running into them: what the reader sees first
  sneaker(SUBJECT[0] - 1.2, SUBJECT[1] + 1.0, { yaw: -0.4, scale: 1.3 });
  sneaker(SUBJECT[0] + 5.0, SUBJECT[1] - 2.4, { yaw: -0.26, scale: 1.3, flip: true });
  mark(SUBJECT[0] + 1.8, SUBJECT[1] - 0.7, 4.8);
  // the potted plant on the corner of the mat: a crossed card (upright and round: two planes slotted at 90 deg)
  popup(...K.plant(), { x: -22, z: -6, cross: true, scale: 1.25, sway: 0.6, solid: 1.0 }); mark(-22, -6, 2.6);
  // the crates along the near edge
  boxPiece(-13.5, 8.5, { w: 8.5, d: 5.5, h: 3.4, col: C.kraft, seed: 91, yaw: 0.22, label: true }); mark(-13.5, 8.5, 6);
  boxPiece(19, 6.5, { w: 7, d: 4.6, h: 3.0, col: C.cream, seed: 92, yaw: -0.25 }); mark(19, 6.5, 5.4);
  // the hand-placed hanks: the layered ones, in and near the sharp band
  hankStack(-3.6, -8.4, { yaw: 0.25, col: C.violet }); mark(-3.6, -8.4, 2.4);
  hankStack(12.5, -12.5, { yaw: -0.3, col: C.cyan }); mark(12.5, -12.5, 2.4);
  hankStack(-18.5, -12.0, { yaw: 0.1, col: C.violetPale }); mark(-18.5, -12.0, 2.4);
  // the working clusters by hand, one beside each landmark
  for (const [gx, gz, n] of [[-15.5, -17.5, 6], [10.5, -17, 5], [-6.5, -2.0, 6], [16.5, -8.5, 5], [-24, -14.5, 5], [2.5, 3.0, 5]]) {
    group(gx, gz, { n }); mark(gx, gz, 4.1);
  }

  // the fill: a slow noise decides busy patches, groups and the clearings the mat keeps open
  rnd = P2.rng(505);
  const cellSeed = (gx, gz, salt) => (Math.imul(Math.round(gx * 10), 73856093) ^ Math.imul(Math.round(gz * 10), 19349663) ^ Math.imul(salt, 83492791)) >>> 0;
  const ph = [rnd() * 6.28, rnd() * 6.28, rnd() * 6.28, rnd() * 6.28];
  const busy = (x, z) => 0.5 + 0.23 * Math.sin(x * 0.13 + ph[0]) * Math.sin(z * 0.15 + ph[1]) + 0.17 * Math.sin(x * 0.2 + z * 0.14 + ph[2]) + 0.1 * Math.sin(x * 0.06 - z * 0.29 + ph[3]);
  const placed = [];
  for (let gz = -40; gz <= 14; gz += 3.0) for (let gx = -40; gx <= 40; gx += 3.0) {
    rnd = P2.rng(cellSeed(gx, gz, 23));
    const x = gx + (rnd() - 0.5) * 2.6, z = gz + (rnd() - 0.5) * 2.6, b = busy(x, z);
    if (!H.inFrame(x, z, 0.12, 3) || b < 0.26 || !free(x, z, 1.0) || placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 2.9)) continue;
    placed.push([x, z]);
    if (b > 0.58 && !inMat(x, z)) stamp(rnd() < 0.4 ? 'spool' : 'coil', x, z, { cross: rnd() < 0.4, scale: 0.85 + rnd() * 0.4 });
    else group(x, z, { n: 4 + Math.floor(rnd() * 3), size: 1.05 });
  }
  // the small bits between the groups, never in the mat's clearings
  for (let gz = -32; gz <= 12; gz += 1.9) for (let gx = -34; gx <= 34; gx += 1.9) {
    rnd = P2.rng(cellSeed(gx, gz, 73));
    const x = gx + (rnd() - 0.5) * 1.6, z = gz + (rnd() - 0.5) * 1.6, b = busy(x, z);
    if (!H.inFrame(x, z, 0.05, 1) || b < 0.28 || !free(x, z, 0.4) || placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 1.75)) continue;
    placed.push([x, z]);
    const q = rnd();
    if (q < 0.26) stamp('coil', x, z, { yaw: (rnd() - 0.5) * 0.4, scale: 0.6 + rnd() * 0.3 });
    else if (q < 0.42) stamp('hank', x, z, { yaw: (rnd() - 0.5) * 0.8, scale: 0.6 + rnd() * 0.25, sway: 0.5 });
    else if (q < 0.56) stamp('swatch', x, z, { yaw: (rnd() - 0.5) * 0.8, scale: 0.52 + rnd() * 0.18, sway: 0.4 });
    else stamp(SMALL[Math.floor(rnd() * SMALL.length)], x, z, { yaw: (rnd() - 0.5) * 0.9, scale: 0.6 + rnd() * 0.3 });
  }
  // low fillers on the mat itself: snipped coils and swatches keep the sharp band from reading as bare paper
  for (let gz = -26; gz <= 2; gz += 2.4) for (let gx = -24; gx <= 18; gx += 2.4) {
    rnd = P2.rng(cellSeed(gx, gz, 131));
    const x = gx + (rnd() - 0.5) * 1.8, z = gz + (rnd() - 0.5) * 1.8;
    if (!inMat(x, z) || !H.inFrame(x, z, 0.05, 1) || !free(x, z, 0.3) || placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 1.9)) continue;
    placed.push([x, z]);
    stamp(rnd() < 0.55 ? 'coil' : 'swatch', x, z, { yaw: (rnd() - 0.5) * 0.7, scale: 0.46 + rnd() * 0.2 });
  }
  // big blurred pieces across THIS frame's bottom edge, a few units nearer than the page there: the miniature scale
  rnd = P2.rng(606);
  for (const [sx, dz, s, kind] of [[-1.02, 4.6, 2.3, 'spool'], [-0.32, 6.0, 2.0, 'hank'], [1.02, 5.4, 2.5, 'spool'], [0.42, 7.4, 1.8, 'hank']]) {
    const p = H.groundAt(sx, -1); if (!p) continue;
    stamp(kind, p.x, p.z + dz, { cross: kind === 'spool', scale: s, yaw: kind === 'hank' ? (rnd() - 0.5) * 0.5 : undefined });
  }
}

// ---- 7. the world's life: dust in the window light, one paper moth, window shadows drifting ------------------------
if (!flags.TEST) {
  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 9, wind: [0.9, 0.3], box: { w: 26, d: 22, h: 5 } });
  life.motes({ count: 46, colors: [C.cream, '#efe4cf', '#e6dcc6'], size: [0.035, 0.06], speed: [0.14, 0.34], height: [0.2, 2.0] });
  life.flyers({ count: 2, colors: ['#efe2c8', '#e3d4b6'], size: 0.2, roam: 2.2, height: [0.7, 1.6], flap: 9 });
  life.cloudShadows({ count: 3 });
  life.reset(H.target);
  H.onStep((t, dt) => life.update(dt, H.target));
  H.onRestart(() => life.reset(H.target));
}

H.start();
