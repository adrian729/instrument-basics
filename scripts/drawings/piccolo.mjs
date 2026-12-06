// The piccolo: Yamaha's YPC-82, from its maker's photo (Wikimedia Commons, CC BY-SA 4.0), 3218 by 492 here: the
// photo's 1599 by 236 scaled by 2.0025, then moved by 13, 10. Lying down, the head joint at the left.
// Seen from the front: the side the fingers' keys are on. The far side (the left pinky's) is up, the rods are
// down (the side nearest the player).
//
// How it's built (what's what in the photo, left to right):
//   - The head joint, of metal: the crown (a dome, then a knurled ring), the tube, the lip plate (wrapped round
//     the tube: its near corners look tight, its far ones long) with the embouchure hole, and the socket: the
//     tube steps out twice to a wide sleeve, and a ring ends it where the wood starts.
//   - The body, of wood, a little narrower toward its end (the bore is a cone), a metal ring on the end. No foot.
//   - A rib (a metal strip) along the body's near edge; the posts stand on it.
//   - The rods, from the body outward:
//       * two thin steel rods (the trill keys': from their touches in the right hand to their cups, which are
//         on the back near the head; only the cups' arms show, two small points under the first posts);
//       * a tube from the third post to the fourth, close under the body: the thumb keys' hinge (in shade in
//         the photo, behind the left hand's arms);
//       * the two long rods, one right under the other, that nearly every key hangs from: the upper one from
//         the second post, the lower one from the first, both to the last post;
//       * a third, shorter rod further out under the right hand: the B flat linkage. On it: the long arm of the
//         cup beside the G key, the side lever's blade, and the arm of the first finger's touch.
//   - The keys. Where a hole is too close to its neighbours for a finger, the finger gets a touch (a disc,
//     standing a little higher) that lies over two cups: so three of the six fingers' keys are a disc on top of
//     a pair of "wings". In order: 1 (a cup), [wing, 2 (touch), wing], [wing, 3 (touch, set higher), wing],
//     then the right hand: [wing, 1 (touch), wing], 2 (a cup), 3 (a cup).
//     Each cup's arm comes down to the long rods and ends in a point under them. A touch's arm comes down
//     behind its right wing, a little further right.
//   - The G sharp lever (left pinky): a long paddle standing out on the far side, its arm coming across the
//     body between the third finger's keys and the right hand, toward the hinge. In front of its end sits the independently moving side B-flat touch.
//   - In the right hand, on the rods: the side B flat lever (the raised spoon just before right 1) and the
//     two trill touches (D between 1 and 2, D sharp between 2 and 3), flat tabs hanging below the rods.
//   - The E flat key, at the end: its own short hinge tube lies along the body between two posts; its cup is
//     on the far side (seen at a slant, like a paddle) and its touch (a broad plate) hangs on the near side
//     for the right pinky.
//   - The inset shows the actual YPC-82 from behind with the crown up. B flat is the upper curved spoon;
//     B is the oblong plate immediately below, attached to its hinge at its lower right.
//
import { P, line, loop, oval, rect, rounded, shape, tube } from "./lib.mjs";

const rad = (deg) => (deg * Math.PI) / 180;

// A key seen face on, one outline: round its cup from one side of its arm to the other (`from`, `to`: where
// the arm leaves the cup at the right and at the left, in degrees clockwise from the right), then down the arm
// (`x` its middle, `wide` across, straight from `neck` down) to its end under the rod: a point (`tip`).
function spoon([cx, cy], r, [from, to], { x, wide, neck, shoulder, tip: [tx, ty] }) {
  const at = (deg) => [cx + r * Math.cos(rad(deg)), cy + r * Math.sin(rad(deg))], h = wide / 2;
  // One side of the neck, from the cup (at `deg`) down to the arm's edge (`sx`): a sweep where the cup stands
  // well out from the arm (a teardrop), a tight fillet where it doesn't (a disc on a stick). `out`: 1 the right
  // side, -1 the left. Top down: the cup's point, then the pieces after it.
  const side = (deg, sx, out) => {
    const [jx, jy] = at(deg), gap = (jx - sx) * out;
    if (gap >= 15) {
      const ux = -Math.sin(rad(deg)) * out, uy = Math.cos(rad(deg)) * out, drop = (neck - jy) * 0.45, k = Math.min(drop, (gap * 0.9) / Math.max(Math.abs(ux), 0.01));
      return { j: [jx, jy], down: `C${P(jx + ux * k, jy + uy * k)} ${P(sx, neck - drop)} ${P(sx, neck)}`, up: `C${P(sx, neck - drop)} ${P(jx + ux * k, jy + uy * k)} ${P(jx, jy)}` };
    }
    const e = Math.min(neck, jy + 3 + Math.max(8, Math.abs(gap) + 6));
    return { j: [jx, jy], down: `Q${P(sx, jy + 3)} ${P(sx, e)}L${P(sx, neck)}`, up: `L${P(sx, e)}Q${P(sx, jy + 3)} ${P(jx, jy)}` };
  };
  const right = side(from, x + h, 1), left = side(to, x - h, -1);
  const outline = shape(`M${P(left.j[0], left.j[1])}A${r} ${r} 0 1 1 ${P(right.j[0], right.j[1])}${right.down}L${P(x + h, shoulder)}L${P(tx, ty)}L${P(x - h, shoulder)}L${P(x - h, neck)}${left.up}Z`);
  // The key changes section where the broad cup narrows to the forged arm.
  // The near bevel continues down to the underside of its hinge sleeve.
  const bevel = wash(`M${P(x+h-2,neck-6)}L${P(x+h-1,shoulder-1)}L${P(tx,ty-1)}L${P(x-2,shoulder-4)}Q${P(x+3,neck+12)} ${P(x+h-2,neck-6)}Z`,.39);
  return [outline, bevel];
}
// An arm's end alone: a flat bar from `top` down, pointed under the rod.
const arm = (x, wide, top, shoulder, tip) => shape(`M${P(x - wide / 2, top)}L${P(x - wide / 2, shoulder)}L${P(tip[0], tip[1])}L${P(x + wide / 2, shoulder)}L${P(x + wide / 2, top)}Z`);
// A blade: the same, its top round (a lever's touch hanging on a rod).
const blade = (x, wide, top, shoulder, tip) => {
  const h = wide / 2;
  return shape(`M${P(x - h, top + 7)}Q${P(x - h, top)} ${P(x - h + 7, top)}L${P(x + h - 7, top)}Q${P(x + h, top)} ${P(x + h, top + 7)}L${P(x + h, shoulder)}L${P(tip[0], tip[1])}L${P(x - h, shoulder)}Z`);
};
// A cup or a touch on top: a disc, a rim inside it.
const wash = (d, opacity) => ["shade", d, opacity];
const disc = (cx, cy, r) => [oval(cx, cy, r),
  wash(`M${cx-r+1} ${cy-2}Q${cx-r+3} ${cy+r-4} ${cx-2} ${cy+r-1}Q${cx+r-3} ${cy+r-3} ${cx+r-1} ${cy}Q${cx+r-15} ${cy+r-19} ${cx} ${cy+r-16}Q${cx-r+10} ${cy+r-20} ${cx-r+1} ${cy-2}Z`, .25),
  wash(`M${cx-r+3} ${cy-8}Q${cx-r+7} ${cy-r+3} ${cx} ${cy-r+1}Q${cx+r-9} ${cy-r} ${cx+r-2} ${cy-13}Q${cx+r-18} ${cy-r+3} ${cx-1} ${cy-r+8}Q${cx-r+15} ${cy-r+11} ${cx-r+3} ${cy-8}Z`,.19),
  line(`M${cx-r+5} ${cy-6}Q${cx-r+2} ${cy-r+7} ${cx-4} ${cy-r+5}Q${cx+r-13} ${cy-r+6} ${cx+r-5} ${cy-13}`,.4)];
// A post's ball.
const ball = (x, y, r) => [oval(x, y, r),
  wash(`M${x-r+1} ${y-1}Q${x} ${y+6} ${x+r-1} ${y-1}Q${x+r-1} ${y+r-1} ${x} ${y+r}Q${x-r+1} ${y+r-1} ${x-r+1} ${y-1}Z`, .24)];

// From the rear photograph of the YPC-82, crown up. The wide upper spoon
// crosses the hinge; the long lower plate is carried by a separate short arm.
const thumb = {
  center: [54, 80], ry: 68,
  parts: [
    shape("M2 -20H72V180H2Z"), wash("M2 -20H72V180H2Z", .61),
    wash("M4 -20H16V180H4ZM53 -20H66V180H53Z",.29),
    tube("M76 -20V180", 4), tube("M92 -20V180", 4),
    tube("M85 -20V180", 10), rect(78,29,92,55,2), rect(78,66,92,93,2),
    rect(78,100,92,119,2), rect(78,131,92,161,2),
    oval(83,31,9,10), line("M80 27Q85 25 89 30", .6),
    shape("M69 90H89L94 95L90 101H72L67 97Z"),
    oval(36,103,10,12), shape("M58 120H86L92 118L96 124L91 130L57 131Z"),
  ],
  touches: [
    {key:"thumb-bb",text:"B♭",at:[49,51],bevel:"M30 50Q32 37 43 34Q38 41 36 48Q37 58 48 59L72 61L88 60L93 57L92 61Q91 64 84 64H45Q30 63 30 50Z",d:"M29 51C29 40 37 33 49 32C63 30 72 37 75 49Q77 56 83 56L92 55L95 59Q94 64 87 65L46 66C36 66 29 62 29 51Z"},
    {key:"thumb-b",text:"B",at:[50,103],bevel:"M34 84Q33 74 40 72L43 72Q38 77 38 86V124Q39 132 45 133H57Q64 132 66 124V129Q66 136 58 136H42Q34 136 34 128Z",d:"M33 78Q34 70 42 70L57 69Q67 70 68 79V128Q68 137 59 138L42 138Q32 138 32 129Z"},
  ],
};
const rear = at => ({from:[1848,313], r:49, at, zoom:3.55, detail:thumb});


// The body's edges (the wood): far and near.
const far = (x) => 155.4 + (x - 1279) * 0.01228, near = (x) => 335 - (x - 1279) * 0.00503;
// The long rods' middles.
const upper = (x) => 396.5 - (x - 1500) * 0.0025, lower = (x) => 420 - (x - 1400) * 0.0042;

export default {
  head: [
    "The piccolo, drawn (../art.ts): after Yamaha Corporation's photo of the YPC-82 piccolo (Wikimedia Commons, CC BY-SA 4.0), and like it under",
    "CC BY-SA 4.0. Built from its measured parts by scripts/drawings/piccolo.mjs.",
  ],
  width: 3218, height: 492, scale: 0.29, box: [-50, -175, 3270, 994],
  marks: [
    { key: "left1", n: 1, at: [1671, 280], to: [1671, -60] },
    { key: "left2", n: 2, at: [1954, 279], to: [1953, -60] },
    { key: "left3", n: 3, at: [2186, 240], to: [2060, -60] },
    { key: "g-sharp", text: "G♯", at: [2222, 52], to: [2232, -60] },
    { key: "right1", n: 1, at: [2433, 276], to: [2433, -60] },
    { key: "right2", n: 2, at: [2650, 275], to: [2650, -60] },
    { key: "right3", n: 3, at: [2804, 274], to: [2804, -60] },
    { key: "side", text: "side B♭", at: [2300, 382], to: [2285, 540], minor: true },
    { key: "tr-d", text: "D trill", at: [2573, 436], to: [2560, 540], minor: true },
    { key: "tr-d-sharp", text: "D♯ trill", at: [2727, 436], to: [2790, 540], minor: true },
    { key: "e-flat", text: "E♭", at: [3070, 362], to: [3070, 470] },
  ],
  notes: [
    { at: [1900, -140], text: ["LEFT HAND"], hand: true },
    { at: [2620, -140], text: ["RIGHT HAND"], hand: true },
    { at: [2232, -105], text: ["left pinky"] },
    { at: [512, 95], text: ["embouchure hole"], to: [512, 245] },
    { at: [880, 128], text: ["head joint"] },
    { at: [1460, 110], text: ["body"] },
    { at: [1210, 932], text: ["Left thumb · back view"] },
    { at: [1210, 971], text: ["head joint above"] },
    { at: [2675, 585], text: ["trill keys"] },
    { at: [3070, 515], text: ["right pinky"] },
  ],
  extra: {
    wide: true,
    insets: [rear([1210,650])],
    portrait: {
      box: [-375, -20, 840, 3240],
      insets: [rear([-130,1810])],
      marks: [
        { key: "left1", n: 1, at: [1671, 280], to: [600, 1671] },
        { key: "left2", n: 2, at: [1954, 279], to: [600, 1953] },
        { key: "left3", n: 3, at: [2186, 240], to: [600, 2085] },
        { key: "g-sharp", text: "G♯", at: [2222, 52], to: [620, 2235] },
        { key: "right1", n: 1, at: [2433, 276], to: [600, 2433] },
        { key: "right2", n: 2, at: [2650, 275], to: [600, 2650] },
        { key: "right3", n: 3, at: [2804, 274], to: [600, 2804] },
        { key: "side", text: "side B♭", at: [2300, 382], to: [-180, 2350], minor: true },
        { key: "tr-d", text: "D trill", at: [2573, 436], to: [-180, 2565], minor: true },
        { key: "tr-d-sharp", text: "D♯ trill", at: [2727, 436], to: [-180, 2725], minor: true },
        { key: "e-flat", text: "E♭", at: [3070, 362], to: [-180, 3070] },
      ],
      notes: [
        { at: [760, 1800], text: ["LEFT", "HAND"], hand: true },
        { at: [760, 2610], text: ["RIGHT", "HAND"], hand: true },
        { at: [620, 2280], text: ["left pinky"] },
        { at: [400, 512], text: ["embouchure", "hole"], anchor: "start", to: [512, 248] },
        { at: [380, 880], text: ["head joint"], anchor: "start" },
        { at: [380, 1450], text: ["body"], anchor: "start" },
        { at: [-137, 1470], text: ["Left thumb", "back view"] },
        { at: [-180, 2645], text: ["trill keys"] },
        { at: [-180, 3118], text: ["right pinky"] },
      ],
    },
  },
  groups: [
    ["the head joint: the tube, the crown (a dome and a knurled ring), the socket (two steps and a ring)", [
      shape("M60 179.500L990 187V299.500L60 297.500Z"),
      wash("M61 230L989 236V246L61 244ZM61 278L989 282V298L61 296Z", .32),
      wash("M61 180L988 187V196L61 190ZM61 246L988 248V253L61 252Z", .12),
      shape("M48 181C28 183 13 206 13 240.500C13 275 28 298 48 300Z"),
      rect(44, 172, 65, 309, 5),
      wash("M15 242Q18 281 42 290L44 300Q17 292 15 261Z", .34),
      line("M49 176V304M60 175V306", 0.5),
      ...[187,201,215,229,243,257,271,285].map(y => line(`M49 ${y+4}L60 ${y-2}`, .4)),
      shape("M989 182.500H1012C1030 182.500 1040 168 1054 166H1239V324.500H1056C1042 322.500 1030 305.500 1012 305.500H989Z"),
      wash("M990 236H1013Q1034 236 1055 230H1239V244H1054Q1036 244 1014 247H990ZM991 289H1013Q1032 289 1056 306H1238V323H1057Q1034 305 1014 304H991Z",.23),
      line("M1053 167V323.500", 0.5),
      shape("M1239 160.500L1279 157.500V331.500L1239 329.500Z"),
    ]],
    ["the lip plate and the embouchure hole", [
      loop([[480, 140.5], [560, 141.5], [632, 151], [680, 174], [710, 205], [726, 245], [729, 272], [722, 315], [700, 336], [660, 342.5], [520, 342.5], [390, 342.5], [350, 334], [322, 305], [308, 252], [322, 200], [360, 168], [410, 149]]),
      wash("M309 252C315 302 336 332 368 338Q512 342 652 338C700 339 717 327 724 296Q700 324 662 325H377Q336 325 309 252Z",.2),
      wash("M311 248C314 230 329 220 351 220L449 220L444 232H351Q330 232 312 260Z",.27),
      shape("M454 250C454 218 478 200.5 512 200.5C548 200.5 571 218 571 250C571 282 548 299 512 299C478 299 454 282 454 250Z"),
      wash("M456 247Q457 208 501 204Q551 198 567 231Q545 219 505 221Q474 224 456 247Z",.46),
      ["fill","M471 246Q487 223 520 227Q544 227 566 236L568 244Q517 237 491 251Q516 260 563 258L558 266Q519 273 488 265Q474 261 471 246Z"],
    ]],
    ["the body (wood), its end ring, the rib along its near edge", [
      shape(`M1279 ${far(1279).toFixed(1)}L3169 ${far(3169).toFixed(1)}V${near(3169).toFixed(1)}L1279 ${near(1279).toFixed(1)}Z`),
      wash("M1279 156L3168 179V325L1279 335Z", .62),
      wash("M1280 162L3167 183V198Q2700 189 2270 187L1280 185ZM1280 218Q1790 226 2160 220L3167 218V243Q2700 231 2200 238Q1680 232 1280 248ZM1280 315L3168 309V324L1280 333Z",.32),
      // Shadows of the raised cups against the wood, on the crown side of each touch.
      ...[[1671,280,55],[1888,275,45],[2015,277,45],[2130,262,46],[2186,240,55],[2238,262,46],[2364,276,46],[2510,276,46],[2650,275,56],[2804,274,56]].map(([x,y,r])=>
        wash(`M${x-r-2} ${y+2}Q${x-r-9} ${y-r-8} ${x-4} ${y-r-11}Q${x+r-8} ${y-r-12} ${x+r} ${y-8}Q${x+4} ${y-r-8} ${x-r-2} ${y+2}Z`,.56)),
      shape("M3168 180H3198Q3211 181 3211 195V313Q3211 327 3198 328H3168Z"),
      line("M3178 181V327M3188 181V327M3198 181V327", 0.5),
      shape("M1305 334H1418L1432 321.500L2997 316V341.500L1520 350L1305 349Z"),
    ]],
    ["the posts' stems (they stand on the rib)", [
      rect(1386, 345, 1408, 420, 2), rect(1487, 345, 1507, 410, 2), rect(1721, 345, 1741, 410, 2),
      rect(2591, 342, 2613, 392, 2), rect(2838, 341, 2872, 392, 2), rect(2921, 340, 2941, 405, 2),
    ]],
    ["the thin rods (the trill keys')", [
      line("M1414 368.500L1600 369.500", 0.6),
      line("M2100 356H2921", 0.6),
      line("M2100 370H2300L2420 374.500H2921", 0.6),
    ]],
    ["the thumb keys' hinge tube, close under the body, and the post it ends on", [tube("M1731 359.500L2084 361", 19), rect(2080, 345, 2100, 392, 2)]],
    ["the plate between the right hand's second and third keys (a link, its far edge a shallow dip)", [
      shape("M2646 340L2677 345C2690 358 2700 361 2715 361H2738C2750 361 2757 354 2764 344L2802 340V392H2646Z"),
    ]],
    ["Rear trill arms: only their roots and tips show around the two foreground hinge tubes.", [
      arm(1509, 22, 425, 437, [1509, 447]),
      arm(1609.5, 22, 346, 436, [1609.5, 447]),
    ]],
    ["The posts, springs and adjusting feet visible in the gaps below the right-hand cups.", [
      line("M2354 372L2390 368M2457 364L2488 360M2539 369L2557 368M2683 373L2707 367",.5),
      rect(2444,354,2455,381,2),rect(2482,369,2491,389,2),rect(2620,354,2630,380,2),
    ]],
    ["the long rods: a short one between the first two posts, the upper one, the lower one", [
      tube("M1397 404H1497", 11),
      tube(`M1497 ${upper(1497).toFixed(1)}L2932 ${upper(2932).toFixed(1)}`, 18),
      tube(`M1397 ${lower(1397).toFixed(1)}L2932 ${lower(2932).toFixed(1)}`, 22),
    ]],
    ["Reflected edge and sleeve breaks along the two main hinge tubes.", [
      wash("M1518 397L2913 393V399L1518 404ZM1417 420L2913 414V421L1417 428Z",.31),
      line("M1565 390V404M1798 388V403M2067 389V403M2314 386V400M2583 384V399M2860 384V397", .43),
    ]],
    ["The split-E transfer arm under the stack, reaching the lower G heel.", [tube("M2233 449.500H2528", 16)]],
    ["the posts' balls", [
      ball(1397, 370, 17), ball(1397, 419, 20), ball(1497, 360, 13), ball(1496, 410, 20), ball(1731, 358, 13), ball(1731, 410, 20),
      ball(2340, 418, 13), ball(2930, 358, 15), ball(2932, 405, 20),
    ]],
    ["the first finger's key (left hand): a cup", [
      spoon([1671.5, 280.5], 55.5, [72, 105], { x: 1673, wide: 26, neck: 352, shoulder: 425, tip: [1673, 438] }),
      disc(1671.5, 280.5, 55.5),
    ]],
    ["Left middle finger. The A button is fixed to the footward wing. A separate heel is visible at the hinge.", [
      arm(2046.5, 26, 322, 425, [2046, 436]),
      spoon([1888, 275], 45, [63, 117], { x: 1890, wide: 26, neck: 345, shoulder: 420, tip: [1890, 431] }),
      spoon([2015, 277], 45, [70, 110], { x: 2008.5, wide: 27, neck: 345, shoulder: 425, tip: [2008, 436] }),
      disc(1953.5, 279.5, 54.5),
    ]],
    ["Left ring finger. The raised button belongs to the headward G wing. The lower G heel extends over the split-E arm.", [
      arm(2268, 24, 392, 427, [2268, 437]),
      spoon([2130, 262], 46, [50, 158], { x: 2127.5, wide: 27, neck: 342, shoulder: 427, tip: [2126, 439] }),
      spoon([2238, 262], 46, [72, 110], { x: 2233, wide: 27, neck: 332, shoulder: 468, tip: [2229, 482.5] }),
      disc(2186, 240, 55),
    ]],
    ["The G-sharp paddle and arm. Its return crosses behind the raised B-flat touch.", [
      // The bright stripe down the shank is a reflection. Both outside edges
      // stay nearly parallel from the bend to the rib beneath the finger plates.
      shape("M2149 45C2150 24 2174 10 2197 12C2245 12 2289 56 2305 108C2313 134 2314 156 2314 181L2315 305Q2315 331 2310 342L2304 352H2296L2289 343Q2288 339 2289 320L2291 251Q2292 207 2289 186Q2288 169 2274 158C2246 143 2202 126 2176 101Q2146 75 2149 45Z"),
      wash("M2309 126Q2315 171 2313 215V310Q2314 333 2307 345L2301 351L2306 334Q2310 316 2308 293L2306 230Q2306 195 2309 167Z", .38),
      wash("M2293 319L2299 336L2303 348L2297 350L2291 343Z", .24),
      line("M2152 56C2176 58 2208 72 2240 100C2262 120 2278 144 2289 170", 0.6),
      wash("M2151 54C2174 59 2206 73 2240 102Q2281 138 2289 169Q2274 145 2250 133C2208 111 2166 95 2151 54Z",.32),
    ]],
    ["The side B-flat touch between G and F; its short arm and return sit above the hinge barrels.", [
      shape("M2275 405L2280 394L2295 389L2304 394L2296 408L2294 424L2287 431L2283 424L2284 407Z"),
      shape("M2274 391Q2276 369 2285 358Q2296 345 2310 350Q2328 353 2330 375L2329 392Q2319 402 2303 400L2287 398L2283 408L2272 410Z"),
      wash("M2275 399Q2285 390 2297 392Q2317 396 2328 380L2328 393Q2316 402 2300 399L2286 399L2282 408H2273Z",.25),
    ]],
    ["Right index finger, two wings and the lower linkage.", [
      arm(2438, 24, 400, 421, [2439, 430]),
      spoon([2364, 276], 46, [60, 95], { x: 2381, wide: 22, neck: 352, shoulder: 427, tip: [2381, 437] }),
      blade(2404, 28, 392, 452, [2404, 467]),
      spoon([2510, 276], 46, [40, 115], { x: 2500.5, wide: 27, neck: 362, shoulder: 421, tip: [2499, 433] }),
      disc(2433, 276, 55),
      blade(2528, 30, 402, 452, [2528.5, 466]),
    ]],
    ["the right hand's second and third: cups", [
      spoon([2650.5, 275], 56, [58, 122], { x: 2643.5, wide: 27, neck: 388, shoulder: 421, tip: [2642, 432] }),
      disc(2650.5, 275, 56),
      spoon([2804, 274], 56.5, [58, 122], { x: 2801.5, wide: 26, neck: 384, shoulder: 421, tip: [2801, 432] }),
      disc(2804, 274, 56.5),
    ]],
    ["the trill keys' touches: D, D sharp", [
      rounded([[2566, 379, 5], [2590, 379, 5], [2593.5, 458.5, 13], [2552.5, 458.5, 13]]),
      rounded([[2719, 378, 5], [2741, 378, 5], [2746, 458, 13], [2707.5, 458, 13]]),
    ]],
    ["the E flat key: its hinge tube along the body between two posts, its cup on the far side (seen at a slant), its touch on the near side", [
      tube("M2928 251L3145 254.500", 46),
      line("M2950 252.500L3125 255.500", 0.5),
      ball(2928, 252.5, 22), oval(3145.5, 257, 20.5, 24),
      loop([[2886, 175], [2890, 166], [2905, 156], [2927, 151], [2952, 151], [2980, 159], [2995, 171], [3000, 184], [2995, 199], [2988, 212], [2984, 226], [2963, 226], [2957, 216], [2940, 209], [2915, 199], [2894, 187.5]], 0.4),
      wash("M2889 174Q2906 183 2938 191Q2964 198 2983 218L2984 226H2965Q2961 213 2941 208Q2899 199 2889 174Z",.36),
      wash("M2950 255L3123 258V265L2950 262Z",.31),
      rect(2963, 224, 2991, 282, 5),
      shape("M3062 234L3075 221L3088 234V280L3084 284V300H3066V284L3062 280Z"),
      loop([[3030, 297], [3070, 295], [3110, 296.5], [3123, 302], [3131, 319], [3134.5, 342], [3131, 369], [3120, 384], [3100, 392.5], [3065, 395.5], [3040, 391], [3020, 379], [3010, 361], [3006, 342], [3009, 320], [3016, 305]], 0.4),
    ]],
    ["Rolled edge of the E-flat touch.", [
      wash("M3009 348Q3022 384 3063 387Q3107 391 3129 364Q3117 397 3069 395Q3020 396 3009 359Z",.22),
    ]],
  ],
};
