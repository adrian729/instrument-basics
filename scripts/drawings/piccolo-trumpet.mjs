// The piccolo trumpet: Yamaha's YTR-9835, from its maker's photo (Wikimedia Commons, CC BY-SA 4.0), 1400 by 596
// here: the photo's 2772 by 1519 scaled by 0.57236 and moved by (-81.3, -182.8), so the instrument fills the
// picture. Seen from the player's right, the bell to the right. Yamaha's manual has no picture of it: the
// parts were told apart with photos of the same model from its other side (used-instrument listings).
//
// How it's built:
//   - Four valves in a row, their casings long. No main tuning slide: it's tuned at the mouthpiece end, where the
//     leadpipe slides in a clamp (two blocks, a winged screw under the second).
//   - The air's way. Mouthpiece, leadpipe: along the middle, in front of the valves (the nearest thing in the
//     picture), then a wide bend down past the 4th valve and, by an elbow turned away from the viewer, into that
//     valve's casing. Through the valves, 4 to 3 to 2 to 1, by the knuckles between them (the fat bulges
//     between the casings, lower down). Out of the 1st valve on the far side, up, and along the top behind
//     the valves' casings (it shows between them, under the caps) to the bell.
//   - The valve slides. 1st: a U to the left, low. 2nd: on the far side, hidden. 3rd: a short U to the right,
//     behind the 4th valve, the leadpipe's bend and the 4th slide: only its crook shows, and the ring that
//     stands on it. 4th: the long U to the right, low; a stay with a ball between its legs, the water key on
//     its crook (the only one).
//   - On the bell: the finger hook (a C of wire, its lower arm lying along the bell) and under it a rod that
//     ends in an eye in front of the 4th valve's casing.
//   - The bell isn't level in the photo: it rises to the right by about two degrees, and its rim leans with it.
import { bent, flare, mouthpiece, oval, piston, polished, rect, rings, through, waterKey } from "./lib.mjs";
import { wireRing, roundDome as domed, sleeve as ferrule, roundTaper as taper, roundTube as tube } from "./brass/surfaces.mjs";
import reflections from "./brass/reflections/piccolo-trumpet.mjs";

// The bell: its tail behind the valves (from the 1st valve, on the far side), the flare, the rim.
const tail = tube(bent([[430, 300], [430, 201.5, 46], [700, 200.5]]), 56);
const { bell, rim } = flare({
  upper: [[690, 174.5], [740, 173], [780, 171], [830, 168], [900, 164], [1000, 158], [1100, 151], [1160, 145], [1200, 140], [1240, 135], [1270, 127], [1290, 118], [1302, 110], [1312, 101]],
  lower: [[690, 229], [740, 229], [780, 228], [830, 227], [900, 227], [1000, 226.5], [1100, 228], [1160, 230], [1200, 232], [1240, 235], [1270, 240], [1290, 246], [1305, 254], [1316, 262]],
  rim: { x: 1358.3, y: 181.4, rx: 42.5, ry: 177 }, meet: [91.3, 269.3], turn: -2.1,
});
const hook = [
  tube(through([[805, 211.5], [760, 211.5], [738, 205], [726, 188], [725, 168], [733, 151], [750, 142.5], [768, 139.5], [778, 138.5]]), 9.5),
  oval(805.5, 211.5, 5.2), oval(779, 138.5, 5.5),
];
// The rod turns toward us over valve 4. Both its elbow and its end belong
// in front of the casing; the separate finger hook is above and behind it.
const eye = [
  domed("M678 240L678 232C678 223 683 221 694 221L809 221", 10.5),
  ["line","M684 226Q690 224 699 224H807",.35],
];

// The 3rd valve's slide, behind: its crook, and the ring standing on it.
const third = [
  tube(bent([[650, 367.5], [773.5, 367.5, 27.5], [773.5, 422.5, 27.5], [650, 422.5]]), 37),
  ["shape", "M768 350L790 350L794 366L762 362Z"],
  wireRing(778.6,311,38.3,38.3,7),
];

// The valves, from the 1st: each one's middle under its cap, and how it leans in the photo. Between them: the
// stays (two small ones a gap) and, in front, the knuckles.
const VALVES = [[418.3, 0.002], [505.3, -0.004], [592, -0.008], [678.2, -0.011]];
const valves = VALVES.map(([x, slope]) => piston({ x, slope, wide: 71.5, cap: 162, casing: 196, bottom: 587, stem: 18, button: [79, 62, 37], ring: [318, 336], foot: [562, 2] }));
const stays = [454, 540, 626].flatMap((x) => [rect(x - 3, 352, x + 18, 376, 3), rect(x - 3, 508, x + 18, 532, 3)]);
const knuckles = [[461,476,21],[547,447,23],[631,478,23]].map(([x,y,r]) => [
  ["shape", `M${x-r} ${y-8}Q${x-r*.94} ${y-20} ${x-r*.65} ${y-22}Q${x} ${y-17} ${x+r*.62} ${y-22}Q${x+r} ${y-18} ${x+r} ${y-3}Q${x+r} ${y+13} ${x+r*.64} ${y+17}Q${x} ${y+24} ${x-r*.71} ${y+17}Q${x-r} ${y+13} ${x-r} ${y-8}Z`,.67],
  ["shade", `M${x-r} ${y-5}Q${x} ${y-2} ${x+r} ${y-5}L${x+r} ${y+1}Q${x} ${y+4} ${x-r} ${y}Z`,.45],
]);

// The 4th valve's slide: its crook, the sleeves it runs in, the lines where they end; the stay between its legs,
// with its ball; the water key.
const HIGH = 394.2, LOW = 459.8;
const fourthCrook = bent([[1000, HIGH], [1059.8, HIGH, 32.8], [1059.8, LOW, 32.8], [1000, LOW]]);
const fourth = [
  tube(bent([[720, HIGH], [1059.8, HIGH, 32.8], [1059.8, LOW, 32.8], [720, LOW]]), 40),
  ferrule([712, HIGH], [988, HIGH], 43), ferrule([708, LOW], [988, LOW], 43.5), rings([[1022, HIGH], [1022, LOW]], 40),
  rect(907, 414, 922, 432, 2), oval(914.5, 439.5, 16.5, 12.5),
];
const key = waterKey({ cup: [1053, 482, 62, 16, 26], lever: through([[1039, 490], [1058, 497], [1082, 485], [1098, 463], [1110, 430], [1116, 400], [1117.5, 380]]), pivot: [1097.5, 460.5], on: [fourthCrook, 40] });

// The 1st valve's slide: the same, to the left; the knob inside its crook.
const first = [
  tube(bent([[395, 408], [288, 408, 32.25], [288, 472.5, 32.25], [395, 472.5]]), 39.5),
  ferrule([323, 408], [399.5, 408], 45), ferrule([323, 472.5], [399.5, 472.5], 45), rings([[338, 408], [380, 408], [338, 472.5], [380, 472.5]], 45),
  rect(294, 442, 304, 452, 2), oval(288.5, 447, 8.5),
];

// Nearest: the leadpipe. Along the middle from its clamp; a ferrule; the wide bend down; a ferrule; the elbow
// into the 4th valve, turned away from the viewer.
const bend = through([[548.5, 274.5], [583, 278.5], [614, 287.5], [645.5, 304], [670, 327], [688, 352.7], [700.5, 377], [707, 400], [709.7, 412]]);
const pipe = [
  tube("M308 270.700L522 274", 43),
  taper(bend, [[0, 43], [0.5, 45], [1, 48.5]]),
  ferrule([521.5, 274], [548.5, 274.5], 46),
  domed("M703 452L708.500 430", 52),
  ferrule([709.2, 408], [710, 432.6], 52),
];
// (its clamp: the leadpipe's fat end, the two blocks, the button on the first, the winged screw under the second)
const clamp = [
  rect(286, 286, 292, 301, 1.5), rect(298, 286, 303, 301, 1.5),
  ferrule([294.5, 296], [294.5, 310], 11),
  ["shape", "M299 306Q307 307 304 315Q302 322 290 332Q285 336 283 331Q283 326 290 317Z"],
  ["shade", "M284 329Q295 316 304 312L301 320Q291 326 284 331Z", .48],
  ["line", "M290 301L299 300M290 304L299 303", .35],
  ferrule([142, 266.5], [234, 268], 42), ferrule([234, 268.5], [281, 269.2], 45), ferrule([281, 269.5], [310, 270.3], 48),
  oval(253.5, 268.5, 9.5), oval(253.5, 268.5, 4),
];

const bellSurface = polished(bell, reflections);

export default {
  outline: 1.05,
  head: [
    "The piccolo trumpet, drawn (../art.ts): drawn by hand over Yamaha Corporation's photo of the YTR-9835 piccolo trumpet (Wikimedia Commons, CC BY-SA 4.0), and like it under",
    "CC BY-SA 4.0. Written by scripts/drawings/build.mjs from scripts/drawings/piccolo-trumpet.mjs, which says how the instrument's built: change it there.",
  ],
  width: 1400,
  height: 596,
  scale: 0.23571430000000002,
  box: [-263.03, -93.33, 1544.24, 723.27],
  marks: [[418.5, 407.5], [505.5, 500.83], [592.5, 594.17], [678.5, 687.5]].map(([x, to], n) => ({ key: `valve${n + 1}`, n: n + 1, at: [x, 88.5], to: [to, -25.3] })),
  notes: [
    { at: [-16, 264.7], text: ["mouthpiece"], anchor: "end" },
    { at: [1418, 181.5], text: ["bell"], anchor: "start" },
    { at: [50, 430], text: ["tuning: the", "leadpipe slides"], to: [253.5, 268.5] },
    { at: [200, 655], text: ["1st valve slide"], to: [291, 465] },
    { at: [1054, 324], text: ["3rd valve slide ring"], to: [815, 312] },
    { at: [940, 560], text: ["4th valve slide"], to: [904, 460] },
  ],
  groups: [
    ["Farthest: the bell's tail behind the valves, the flare, the rim; the finger hook and the rod under it.", [tail, bellSurface, rim, hook]],
    ["The 3rd valve's slide, behind: its crook, the ring on it.", third],
    ["The valves: the stays between them, casings, bottom caps, top caps, stems and buttons; the knuckles in front; the eye of the bell's rod.", [stays, valves, knuckles, eye]],
    ["The 4th valve's slide and its water key; the 1st valve's slide.", [fourth, key, first]],
    ["Nearest: the leadpipe, its bend down into the 4th valve; its clamp.", [pipe, clamp]],
    ["The mouthpiece.", mouthpiece({ y: 264.7, rim: [2, 35, 50], cup: [35, 82, 35, 17.5], stem: [82, 142, 15.5], rings: [[104, 121, 21], [135, 142, 19]], shank: [122, 138, 14] })],
  ],
};
