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
//     body between the third finger's keys and the right hand, down to its cup (a dome, seen from the side)
//     at the rods.
//   - In the right hand, on the rods: the side B flat lever (a blade beside the first finger's keys) and the
//     two trill touches (D between 1 and 2, D sharp between 2 and 3), flat tabs hanging below the rods.
//   - The E flat key, at the end: its own short hinge tube lies along the body between two posts; its cup is
//     on the far side (seen at a slant, like a paddle) and its touch (a broad plate) hangs on the near side
//     for the right pinky.
//   - Behind, not seen: the thumb's two keys (dashed), B flat nearer the head and narrow, B a wide plate
//     behind the second finger's keys. Their place is taken from a back view of a sister model.
//
// Not drawn: springs, screws, the small lugs and adjusting screws between the keys; the knurling.
// At the page's size (0.29) anything under 6 or 7 pixels here is thinner than the outline.
import { P, line, loop, oval, rect, ring, rounded, shape, tube } from "./lib.mjs";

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
  return shape(`M${P(left.j[0], left.j[1])}A${r} ${r} 0 1 1 ${P(right.j[0], right.j[1])}${right.down}L${P(x + h, shoulder)}L${P(tx, ty)}L${P(x - h, shoulder)}L${P(x - h, neck)}${left.up}Z`);
}
// An arm's end alone: a flat bar from `top` down, pointed under the rod.
const arm = (x, wide, top, shoulder, tip) => shape(`M${P(x - wide / 2, top)}L${P(x - wide / 2, shoulder)}L${P(tip[0], tip[1])}L${P(x + wide / 2, shoulder)}L${P(x + wide / 2, top)}Z`);
// A blade: the same, its top round (a lever's touch hanging on a rod).
const blade = (x, wide, top, shoulder, tip) => {
  const h = wide / 2;
  return shape(`M${P(x - h, top + 7)}Q${P(x - h, top)} ${P(x - h + 7, top)}L${P(x + h - 7, top)}Q${P(x + h, top)} ${P(x + h, top + 7)}L${P(x + h, shoulder)}L${P(tip[0], tip[1])}L${P(x - h, shoulder)}Z`);
};
// A cup or a touch on top: a disc, a rim inside it.
const disc = (cx, cy, r) => [oval(cx, cy, r), ring(cx, cy, r - 9, r - 9, 0, 0.6)];
// A post's ball.
const ball = (cx, cy, r) => oval(cx, cy, r);

// The body's edges (the wood): far and near.
const far = (x) => 155.4 + (x - 1279) * 0.01228, near = (x) => 335 - (x - 1279) * 0.00503;
// The long rods' middles.
const upper = (x) => 396.5 - (x - 1500) * 0.0025, lower = (x) => 420 - (x - 1400) * 0.0042;

export default {
  head: [
    "The piccolo, drawn (../art.ts): after Yamaha Corporation's photo of the YPC-82 piccolo (Wikimedia Commons, CC BY-SA 4.0), and like it under",
    "CC BY-SA 4.0. Built from its measured parts by scripts/drawings/piccolo.mjs.",
  ],
  width: 3218, height: 492, scale: 0.29, box: [-50, -175, 3270, 610],
  marks: [
    { key: "left1", n: 1, at: [1671, 280], to: [1671, -60] },
    { key: "left2", n: 2, at: [1953, 264], to: [1953, -60] },
    { key: "left3", n: 3, at: [2162, 226], to: [2060, -60] },
    { key: "g-sharp", text: "G♯", at: [2222, 52], to: [2232, -60] },
    { key: "right1", n: 1, at: [2433, 276], to: [2433, -60] },
    { key: "right2", n: 2, at: [2650, 275], to: [2650, -60] },
    { key: "right3", n: 3, at: [2804, 274], to: [2804, -60] },
    { key: "thumb-bb", text: "thumb B♭", at: [1795, 316], to: [1765, 540] },
    { key: "thumb-b", text: "thumb B", at: [1946, 304], to: [1985, 540] },
    { key: "side", text: "side B♭", at: [2404, 440], to: [2330, 540], minor: true },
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
    { at: [1875, 585], text: ["thumb keys, behind"] },
    { at: [2675, 585], text: ["trill keys"] },
    { at: [3070, 515], text: ["right pinky"] },
  ],
  extra: {
    wide: true,
    portrait: {
      box: [-330, -20, 840, 3240],
      marks: [
        { key: "left1", n: 1, at: [1671, 280], to: [600, 1671] },
        { key: "left2", n: 2, at: [1953, 264], to: [600, 1953] },
        { key: "left3", n: 3, at: [2162, 226], to: [600, 2085] },
        { key: "g-sharp", text: "G♯", at: [2222, 52], to: [620, 2235] },
        { key: "right1", n: 1, at: [2433, 276], to: [600, 2433] },
        { key: "right2", n: 2, at: [2650, 275], to: [600, 2650] },
        { key: "right3", n: 3, at: [2804, 274], to: [600, 2804] },
        { key: "thumb-bb", text: "thumb B♭", at: [1795, 316], to: [-180, 1795] },
        { key: "thumb-b", text: "thumb B", at: [1946, 304], to: [-180, 1992] },
        { key: "side", text: "side B♭", at: [2404, 440], to: [-180, 2404], minor: true },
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
        { at: [-180, 2078], text: ["thumb keys,", "behind"] },
        { at: [-180, 2645], text: ["trill keys"] },
        { at: [-180, 3118], text: ["right pinky"] },
      ],
    },
  },
  groups: [
    ["the head joint: the tube, the crown (a dome and a knurled ring), the socket (two steps and a ring)", [
      shape("M60 179.500L990 187V299.500L60 297.500Z"),
      shape("M48 181C28 183 13 206 13 240.500C13 275 28 298 48 300Z"),
      rect(44, 172, 65, 309, 5),
      line("M51 174V307M58 174V307", 0.5),
      shape("M989 182.500H1012C1030 182.500 1040 168 1054 166H1239V324.500H1056C1042 322.500 1030 305.500 1012 305.500H989Z"),
      line("M1053 167V323.500", 0.5),
      shape("M1239 160.500L1279 157.500V331.500L1239 329.500Z"),
    ]],
    ["the lip plate and the embouchure hole", [
      loop([[480, 140.5], [560, 141.5], [632, 151], [680, 174], [710, 205], [726, 245], [729, 272], [722, 315], [700, 336], [660, 342.5], [520, 342.5], [390, 342.5], [350, 334], [322, 305], [308, 252], [322, 200], [360, 168], [410, 149]]),
      ["fill", "M454 250C454 218 478 200.500 512 200.500C548 200.500 571 218 571 250C571 282 548 299 512 299C478 299 454 282 454 250Z"],
    ]],
    ["the body (wood), its end ring, the rib along its near edge", [
      shape(`M1279 ${far(1279).toFixed(1)}L3169 ${far(3169).toFixed(1)}V${near(3169).toFixed(1)}L1279 ${near(1279).toFixed(1)}Z`),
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
    ["the long rods: a short one between the first two posts, the upper one, the lower one", [
      tube("M1397 404H1497", 11),
      tube(`M1497 ${upper(1497).toFixed(1)}L2932 ${upper(2932).toFixed(1)}`, 18),
      tube(`M1397 ${lower(1397).toFixed(1)}L2932 ${lower(2932).toFixed(1)}`, 22),
    ]],
    ["the third rod, under the right hand (the B flat linkage)", [tube("M2233 449.500H2528", 16)]],
    ["the trill cups' arms (the cups are on the back): two points under the first posts", [
      arm(1509, 22, 425, 437, [1509, 447]),
      arm(1609.5, 22, 346, 436, [1609.5, 447]),
    ]],
    ["the posts' balls", [
      ball(1397, 370, 17), ball(1397, 419, 20), ball(1497, 360, 13), ball(1496, 410, 20), ball(1731, 358, 13), ball(1731, 410, 20),
      ball(2340, 418, 13), ball(2930, 358, 15), ball(2932, 405, 20),
    ]],
    ["the first finger's key (left hand): a cup", [
      spoon([1671.5, 280.5], 55.5, [72, 105], { x: 1673, wide: 26, neck: 352, shoulder: 425, tip: [1673, 438] }),
      disc(1671.5, 280.5, 55.5),
    ]],
    ["the second finger's: its touch's arm (behind), two wings, the touch on top", [
      arm(2046.5, 26, 322, 425, [2046, 436]),
      spoon([1888, 275], 45, [63, 117], { x: 1890, wide: 26, neck: 345, shoulder: 420, tip: [1890, 431] }),
      spoon([2015, 277], 45, [70, 110], { x: 2008.5, wide: 27, neck: 345, shoulder: 425, tip: [2008, 436] }),
      disc(1953.5, 279.5, 54.5),
    ]],
    ["the third finger's: two wings (the right one's arm long, down to the third rod), the touch on top, set higher; its arm's end", [
      arm(2268, 24, 392, 427, [2268, 437]),
      spoon([2130, 262], 46, [50, 158], { x: 2127.5, wide: 27, neck: 342, shoulder: 427, tip: [2126, 439] }),
      spoon([2238, 262], 46, [72, 110], { x: 2233, wide: 27, neck: 332, shoulder: 468, tip: [2229, 482.5] }),
      disc(2186, 240, 55),
    ]],
    ["the G sharp lever (left pinky): a paddle on the far side, its arm across the body, its cup at the rods (a dome)", [
      loop([[2149, 45], [2158, 24], [2180, 13], [2205, 12], [2232, 20], [2255, 33], [2275, 55], [2290, 76], [2302, 100], [2309, 122], [2313, 146], [2314, 172], [2312, 210], [2309.5, 260], [2307, 310], [2304.5, 348], [2300, 348], [2298, 300], [2295, 240], [2290, 190], [2281, 163], [2265, 152.5], [2225, 135], [2200, 119], [2175, 100], [2158, 82], [2150, 65]], 0.4),
      line("M2152 56C2176 58 2208 72 2240 100C2262 120 2278 144 2289 170", 0.6),
      oval(2300, 379, 29, 27),
    ]],
    ["the right hand's first: two wings, the side B flat lever's blade, the touch on top, its arm's end on the third rod", [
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
      rect(2963, 224, 2991, 282, 5),
      shape("M3062 234L3075 221L3088 234V280L3084 284V300H3066V284L3062 280Z"),
      loop([[3030, 297], [3070, 295], [3110, 296.5], [3123, 302], [3131, 319], [3134.5, 342], [3131, 369], [3120, 384], [3100, 392.5], [3065, 395.5], [3040, 391], [3020, 379], [3010, 361], [3006, 342], [3009, 320], [3016, 305]], 0.4),
    ]],
    ["the thumb's keys, behind: B flat (narrow, nearer the head), B (a plate behind the second finger's keys)", [
      ["hidden", "M1757 222C1757 214 1763 208 1771 208H1827C1835 208 1841 214 1841 222V302C1841 310 1835 316 1827 316H1771C1763 316 1757 310 1757 302Z"],
      ["hidden", "M1852 222C1852 214 1858 208 1866 208H2007C2015 208 2021 214 2021 222V290C2021 298 2015 304 2007 304H1866C1858 304 1852 298 1852 290Z"],
    ]],
  ],
};
