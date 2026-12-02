// The trumpet: Yamaha's YTR-8335LA, from its maker's photo (Wikimedia Commons, CC BY-SA 4.0), 1400 by 439 here
// (the photo's 1920 by 602, scaled). Seen from the player's right, the bell to the right. The parts' names are
// Yamaha's (its trumpet owner's manual, "Nomenclature").
//
// How it's built:
//   - Three planes. Nearest: the leadpipe and the main tuning slide. Middle: the valves and their slides.
//     Farthest: the bell.
//   - The air's way. Mouthpiece, receiver, leadpipe along the middle, in front of the valves, to the main tuning
//     slide: the bow at the right, a stay across it. Back along the bottom into the 3rd valve (an elbow turned
//     into its casing). Through the valves, 3 to 2 to 1, by the knuckles between them. Out of the 1st valve
//     to the left, behind its slide; round the bow at the left; back along the top, behind the valves' caps and
//     widening all the way, to the bell.
//   - The valve slides. 1st: to the left, a U, its hook (a U of wire for the left thumb) standing on its top
//     leg. 2nd: short, towards the viewer and down to the left, seen almost end on. 3rd: to the right, a U whose
//     lower leg is right behind the tube from the tuning slide; its ring (for the left ring finger) on its
//     top leg, its stopper screw (a rod with two nuts) under it.
//   - Water keys: the main one under the tuning slide's bow, its lever up the bow's outside; the 3rd slide's on
//     its crook, behind the tube in front (its lever shows, standing inside the bow, and its cup under that tube).
//   - Braces: two between the leadpipe and the bell, each a leaf-shaped foot on the bell; the finger hook on the
//     leadpipe past the 3rd valve.
import { bent, flare, line, mouthpiece, oval, piston, polished, taperOpen, rect, rings, through, waterKey } from "./lib.mjs";
import { shortSlide, wireRing, sleeve as ferrule, roundTaper as taper, roundTube as tube } from "./brass/surfaces.mjs";
import { bell as reflections, branch as branchReflections } from "./brass/reflections/trumpet.mjs";

const PIPE = 208.25, LOW = 352.75; // the leadpipe's axis, and the tube's that comes back from the tuning slide

// The bell's tube from the 1st valve: along the bottom, round the bow at the left, to the start of the top run.
const bow = bent([[509, 350], [195.75, 350, 91], [195.75, 168.5, 91], [287, 168.5]]);
const { bell, rim } = flare({
  upper: [[287, 150.5], [340, 148], [400, 146], [480, 144], [600, 141.5], [700, 139], [800, 135], [900, 132], [1000, 128], [1100, 121], [1150, 118], [1200, 112], [1240, 105], [1270, 97], [1300, 84], [1321, 70], [1331, 60], [1336.5, 53]],
  lower: [[287, 186.5], [340, 185], [400, 184.5], [480, 184.5], [700, 190], [900, 193], [1100, 196], [1150, 199], [1200, 204], [1240, 210], [1270, 218], [1300, 230], [1320, 243], [1331, 254], [1336.5, 261.5]],
  rim: { x: 1364, y: 157.5, rx: 37, ry: 156.5 }, meet: [46, 269],
});
// (the braces to the leadpipe: a strut and its leaf-shaped foot on the bell; a post under an arched strap)
const braces = [
  ["shape", "M316 173C330 163 360 158 378 161.500L393 173C380 178.500 350 182 322 179Z"],
  tube("M276 199L322 170", 6),
  tube("M946 191C958 172 970 161 986 160H1038C1056 161.500 1077 175 1094 190", 4),
  rect(986, 171, 999, 196, 3),
];

// The valves, from the 1st: each one's middle.
const VALVES = [533, 593, 653];
const valves = VALVES.map((x) => piston({ x, wide: 50, cap: 143, casing: 181, bottom: 437, stem: 15, button: [97, 44, 17], ring: [255, 264], foot: [417, 2] }));
const knuckles = [rect(557, 278, 569, 296), rect(617, 279, 629, 296), rect(617, 338, 629, 368), rect(617, 384, 629, 402)];

// The 1st valve's slide, and the hook on it.
const first = [
  tube(bent([[509, 321.5], [345, 321.5, 24.75], [345, 371, 24.75], [509, 371]]), 31),
  ferrule([368, 321.5], [508, 321.5], 33.5), ferrule([368, 371], [508, 371], 33.5),
  oval(343.5, 346.5, 5),
  rect(460, 300, 483, 306.5, 2),
  tube("M444 239V272A27.500 27.500 0 0 0 499 272V239", 6.5),
];

// The 3rd valve's slide: its top leg, the crook down behind the tube from the tuning slide; the ring, the stop
// flange, the stopper screw; its water key's lever.
const third = [
  tube(bent([[940, 351], [983, 351, 23], [983, 305, 23], [940, 305]]), 32),
  ferrule([678, 305], [958, 305], 35),
  rect(705, 285, 711, 325, 2),
  tube("M822 328.500H957", 3), rect(818, 321, 826, 336.5), oval(886.5,328,8.5,7.5), oval(921.5,328,8.5,7.5),
  line("M883 322L882 334M888 321L887 335M919 322L918 334M924 321L923 334",.36),
  ["shape", "M741 288.500C752 300 776 300 787 288.500Z"],
  wireRing(764,261,28,28,5.5),
  // Only the upper lever and the spring end clear the nearer tuning slide.
  tube("M982 369Q993 372 1007 354L1018 338", 4),
  taper(through([[1018, 339], [1022, 324], [1024, 309], [1022.5, 294]]), [[0, 5.5], [.65, 4], [1, 3]]),
  line("M1019 338Q1019 318 1022 317L1025 322", .48),
  oval(1022.5, 293.5, 1.8, 2.4),
  rect(973, 363, 990, 376, 2.5), ["shade", rect(974, 368, 989, 372)[1], .45], // (and its cork's cup, showing under the tube in front)
];

// The leadpipe, widening to the main tuning slide; the slide's bow; the tube back to the 3rd valve.
const slide = bent([[990, PIPE], [1086.5, PIPE, 72.25], [1086.5, LOW, 72.25], [681, LOW]]);
const main = [
  tube(slide, 31.5),
  taper(`M272 ${PIPE}H990`, [[0, 27], [1, 31]]),
  // (the slide's ends over the tubes it runs in, and the rings that end those)
  ferrule([992, PIPE], [1032, PIPE], 35.5), ferrule([986, PIPE], [992, PIPE], 37),
  ferrule([988, LOW], [1022, LOW], 35.5), ferrule([982, LOW], [988, LOW], 37),
  // (the elbow into the 3rd valve, turned away into its casing)
  ["shape", `M681 ${LOW - 16}H660C648 ${LOW - 16} 641 ${LOW - 8} 641 ${LOW}C641 ${LOW + 8} 648 ${LOW + 16} 660 ${LOW + 16}H681Z`],
  rings([[681, LOW]], 33),
  // (the stay across the bow: a rod, its knob above, its pointed foot below)
  tube("M1003.500 236L1000.500 344", 6), rect(996, 222, 1011, 239, 3.5), ["shape", "M989 343Q998 346 1012 343Q1010 351 1000.5 355Q991 352 989 343Z",.66],
  line("M994 341Q1001 344 1008 341",.42),
];
const receiver = [ferrule([160, PIPE], [272, PIPE], 34), rings([[166, PIPE]], 34)];

// The 2nd valve's slide: out of the valve towards the viewer, down and to the left, so it's seen almost end on:
// its two legs short and slanting, its crook a fat bend.
const SECOND = [[[560, 335], [601, 319.5], 31], [[571, 377.5], [602, 362.5], 31]]; // (each leg: from the crook to the valve, its width)
const second = shortSlide(SECOND[0], SECOND[1], [535, 318, 40, 78]);

const hook = [rect(704, 189.5, 754, 196, 2), tube("M728 134C712 136 696 150 694 168C693 180 698 189 708 192.500", 5.5), oval(729.5, 133.5, 4)];
// Torsion spring and folded ears on the outside of the main crook.
const mainSpring = [
  tube("M1086 340Q1086 332 1095 327L1102 323Q1106 322 1105 327L1099 335", 1.8),
  line("M1101 346Q1108 338 1115 326", .45),
];
const key = waterKey({ cup: [1066, 370, 100, 17, 25], lever: through([[1066, 378], [1088, 373], [1107, 352], [1120, 331], [1130, 309], [1136, 290]]), pivot: [1101, 346], on: [slide, 31.5] });

// Both pieces use a common set of light levels at the join, even where the
// flaring branch crosses in front of other tubing in this view.
const densities = [.18,.27,.39,.53];
const bellSurface = polished(bell, reflections, densities);

export default {
  outline: 1.05,
  head: [
    "The trumpet, drawn (../art.ts): drawn by hand over Yamaha Corporation's photo of the YTR-8335LA trumpet (Wikimedia Commons, CC BY-SA 4.0), and like it under",
    "CC BY-SA 4.0. Written by scripts/drawings/build.mjs from scripts/drawings/trumpet.mjs, which says how the instrument's built: change it there.",
  ],
  width: 1400,
  height: 439,
  scale: 0.23571430000000002,
  box: [-263.03, -93.33, 1544.24, 608.7],
  marks: VALVES.map((x, n) => ({ key: `valve${n + 1}`, n: n + 1, at: [x, 101.5], to: [[497.17, 590.5, 683.83][n], -11.3] })),
  notes: [
    { at: [-21.21, 208.5], text: ["mouthpiece"], anchor: "end" },
    { at: [1425.45, 157.5], text: ["bell"], anchor: "start" },
    { at: [260, 500], text: ["1st valve slide", "left thumb"], to: [444, 268] },
    { at: [770, 500], text: ["3rd valve slide", "ring: left ring finger"], to: [788, 274] },
    { at: [1270, 410], text: ["main tuning slide"], to: [1084, 296] },
  ],
  groups: [
    ["Farthest: the bell and its tube, from the 1st valve round the bow at the left; the rim; the braces' feet on it.", [polished(taperOpen(bow, [[0, 30], [0.44, 30], [0.72, 34], [1, 36]]), branchReflections, densities), bellSurface, rim, braces]],
    ["The 3rd valve's slide: its crook and top leg, the stop flange, the stopper screw, the ring; its water key's lever.", third],
    ["The 1st valve's slide and its hook.", first],
    ["The valves: the knuckles between them, casings, bottom caps, top caps, stems and buttons.", [knuckles, valves]],
    ["Nearest: the leadpipe, the main tuning slide and the tube back to the 3rd valve; the stay; the receiver.", [main, receiver]],
    ["The 2nd valve's slide, towards the viewer.", second],
    ["The finger hook, the main water key, the mouthpiece.", [hook, mainSpring, key, mouthpiece({ y: 208.5, rim: [2, 27, 33.5], cup: [27, 68, 27, 12.5], stem: [68, 100, 12.5], rings: [[74, 84, 15]], shank: [98, 160, 14] })]],
  ],
};
