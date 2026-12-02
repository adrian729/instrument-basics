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
import * as light from "./brass/reflections/trumpet-hardware.mjs";
import { bellReturn, flaredBell, slideSleeve as ferrule, trumpetMouthpiece, trumpetPiston, turnedMetal } from "./brass/trumpet-fittings.mjs";
import { bent, flare, line, oval, taperOpen, rect, rings, through, waterKey } from "./lib.mjs";
import { shortSlide, wireRing, roundTaper as taper, roundTube as tube } from "./brass/surfaces.mjs";
import { bell as sections, rimLight } from "./brass/reflections/trumpet.mjs";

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
  ["shape","M272.5 196.3Q290 182.3 313.6 167.6Q319.5 164.2 329.8 163.4L369.4 158.7Q378.6 157.4 382 161.3L393.4 170.4L380.1 176.7L336.6 178.4L321.3 175.5Q316.9 173.6 312.6 175.4L280.5 197.3Z",.45],
  ["line","M279.1 194.5Q296.9 182.3 315.6 170.5Q320.2 168.1 328.9 167.1",.23],
  // The pierced silhouette seen from the reverse is nearly edge-on here.
  // Its broad right foot lies on the bell above the tuning bow.
  ["shape","M951.1 192Q959.2 177.8 973.6 169.2Q983.9 163.9 1008.1 161.1L1034.1 157.7Q1040.4 157 1044.4 159.8L1063.7 174.6Q1065.2 176 1063.7 177.2L1042.8 163.5Q1039.9 161.7 1034.8 162L1006.3 164.5Q981.5 166.5 974.6 174Q965.1 182.3 958.4 192.8Z",.54],
  ["finish","M951.1 192Q961 175 976 167.8Q1009 159.1 1037.9 158.3L1044.1 160.7Q1014 161.1 980.6 169.6Q970.5 174.3 957.5 192Z","bar"],
];

// The valves, from the 1st: each one's middle.
const VALVES = [533, 593, 653];
const valves = VALVES.map(x => trumpetPiston(x, 0, {
  radius: 24.9, shoulder: 182, bottom: 436.2, cap: [152.6, 9.5],
  button: [103.9, 21.3, 7.3], collar: 253.8, stem: 14.5,
}));
// Short stays bridge the gaps between casings. Their flared feet are soldered
// flush to the cylinders and the open space above and below stays visible.
function casingStay(x,y,halfHeight) {
  return turnedMetal([[0,halfHeight+1.6],[2.5,halfHeight],[8,halfHeight-.7],[13,halfHeight+1.2]],
    (u,v)=>[x+u,y+v],1.7,"bar",.34);
}
const knuckles = [casingStay(557,286.2,6.6),casingStay(617,286.9,6.8),
  casingStay(557,349.3,9.3),casingStay(617,353.4,11.4),casingStay(557,394.3,7.1),casingStay(617,393.6,7.6)];

// The 1st valve's slide, and the hook on it.
const first = [
  tube(bent([[509, 321.5], [345, 321.5, 24.75], [345, 371, 24.75], [509, 371]]), 31),
  ferrule([368, 321.5], [498, 321.5], 33.5), ferrule([368, 371], [498, 371], 33.5),
  // The short soldered saddle on the returning bell branch is visible
  // through the gap between the two legs of the first slide.
  ["shape","M400.2 354.8L400.4 345.3Q401.5 342.8 407.6 341.2L416.7 340.9Q424.4 341.9 426.1 345.8L426.2 354.4Q418.8 351.9 414 351.1Q406.2 351.5 400.2 354.8Z",.30],
  oval(343.8,346.2,7.8,8), oval(343.4,347.4,5.6,5.6),line("M339 347Q343.2 345.3 347.6 346.8",.31),
  ["shape","M442.1 305.6Q452.6 304.6 462.3 301.4L477.8 301.6L484.5 305.4Q482.7 308.8 474.3 312.4Q463.2 314.9 453 309.1Z",.35],
  taper(through([[445.1,239.7],[445.2,254],[443.6,273.8],[448.9,288.6],[459,296.8],[471.5,300.6],[484.3,297.2],[495.4,286.6],[500.4,273.1],[499.4,251.2],[500.8,239.6]]),[[0,4.0],[.15,5.6],[.51,7.1],[.85,5.9],[1,4.0]]),
  oval(445.1,239.8,1.9,2.4), oval(500.9,239.6,1.9,2.4),
];

// The 3rd valve's slide: its top leg, the crook down behind the tube from the tuning slide; the ring, the stop
// flange, the stopper screw; its water key's lever.
const third = [
  tube(bent([[940, 351], [983, 351, 23], [983, 305, 23], [940, 305]]), 32),
  ferrule([678, 305], [958, 305], 35),
  rect(705, 285, 711, 325, 2),
  tube("M820.4 335H956.7",2.4),
  turnedMetal([[320,3.8],[322.3,2.5],[333.6,2.5],[336,6.1]],(y,v)=>[823.1+v,y],1.7,"shaft",.35),
  ...[884.4,921.2].map(x=>[
    turnedMetal([[-8.3,5.6],[-6.3,7],[-2.8,7.4],[2.7,7.3],[6.3,6.8],[8.2,5.3]],(u,v)=>[x+u,328.5+v],2,"bar",.36),
    line(`M${x-4.3} 322.5q2.4 5.7 .3 12.6M${x+4.4} 322.7q2 5.9 .1 12`,.24),
  ]),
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
  tube("M1004.3 234.8L999.4 341.1", 6),
  turnedMetal([[221.4,8.3],[224,6.4],[233.6,6.1],[236.4,5.2]],(y,v)=>[1004+v,y],2.7,"shaft",.37),
  turnedMetal([[329.7,5.5],[333.2,6.4],[341.6,6.7],[344,8.1]],(y,v)=>[999.3+v,y],2.7,"shaft",.37), ["shape", "M989 343Q998 346 1012 343Q1010 351 1000.5 355Q991 352 989 343Z",.66],
  line("M994 341Q1001 344 1008 341",.42),
];
const receiver = [ferrule([160, PIPE], [272, PIPE], 34), rings([[166, PIPE]], 34)];

// The 2nd valve's slide: out of the valve towards the viewer, down and to the left, so it's seen almost end on:
// its two legs short and slanting, its crook a fat bend.
const SECOND = [[[560, 335], [601, 319.5], 31], [[571, 377.5], [602, 362.5], 31]]; // (each leg: from the crook to the valve, its width)
const second = shortSlide(SECOND[0], SECOND[1], [535, 318, 40, 78]);

const connections = [
  ...[[321.7,12.4],[371.5,13.3]].map(([cy,r]) => turnedMetal([[497,r+3.6],[506,r+3.1],[515.1,r+1.5],[522.6,r*.64]],(u,v)=>[u,cy+v],5.3,"bar",.43)),
  turnedMetal([[643.2,7.4],[648.1,12.3],[656.2,15],[677,15.9]],(u,v)=>[u,352.8+v],-4.2,"bar",.40),
];
const pullKnob = [
  turnedMetal([[556,3.9],[558.1,5.6],[560.5,5],[562.4,6.3],[564.5,6.9]],(x,v)=>[x,371.2+v],-2.6,"bar",.39),
  oval(565.1,371.3,3.6,5.8),line("M563 371.9Q565.1 371.3 567.6 369.9",.31),
];
const hook = [
  ["shape","M727.1 131Q732 129.5 733 134Q733.6 136.5 729.4 138.9L710.6 146.2Q695.5 152.8 695.9 165.2Q694.7 179.1 704.7 184.3Q714.8 188.9 735.8 190.2L753.8 190.9L755.2 192.6L740.4 198.4L707.3 195.7Q691.1 192.8 689.8 176.1Q686.7 154.5 703 145.1Z",.53],
  line("M694.4 174.6Q695.8 190 710.5 191.8L740.9 194.5",.24),
];
// Torsion spring and folded ears on the outside of the main crook.
const mainSpring = [
  tube("M1086 340Q1086 332 1095 327L1102 323Q1106 322 1105 327L1099 335", 1.8),
  line("M1101 346Q1108 338 1115 326", .45),
];
const drainBoss = [
  ["shape","M1084.8 334.9Q1088.3 333.9 1092 336.6L1104.2 341.9Q1109.2 344.5 1105.4 351.5L1101.3 354.6L1084.5 347.6L1080.8 349.4L1080.4 340Z",.42],
  ["shade","M1083.9 344L1104.2 350L1101.2 354.4L1084.6 347.6Z",.26],
];
const key = waterKey({ housing: drainBoss, cup: [1066, 370, 67, 16, 25], lever: through([[1068.5, 376.2], [1087.8, 371.9], [1104, 354.2], [1117.2, 335.1], [1130.3, 308.1], [1134.9, 287.8]]), widths: [[0,5],[.29,8],[.63,9.2],[1,3.8]], pivot: [1101.3, 349.4], on: [slide, 31.5] });

// Both pieces use a common set of light levels at the join, even where the
// flaring branch crosses in front of other tubing in this view.
const bowWidths = [[0,30],[.44,30],[.72,34],[1,36]];
const bellSurface = flaredBell(bell, sections, rimLight);

export default {
  outline: .61,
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
    ["Farthest: the bell and its tube, from the 1st valve round the bow at the left; the rim; the braces' feet on it.", [bellReturn(taperOpen(bow,bowWidths),bow,bowWidths), bellSurface, rim, braces, light.bellBraces]],
    ["The 3rd valve's slide: its crook and top leg, the stop flange, the stopper screw, the ring; its water key's lever.", [third, light.thirdSlide]],
    ["The 1st valve's slide and its hook.", [first, light.firstSlide]],
    ["The valves: the knuckles between them, casings, bottom caps, top caps, stems and buttons.", [knuckles, valves, light.valves]],
    ["Nearest: the leadpipe, the main tuning slide and the tube back to the 3rd valve; the stay; the receiver.", [main, connections, receiver, light.tuningSlide]],
    ["The 2nd valve's slide, towards the viewer.", [second, pullKnob, light.secondSlide]],
    ["The finger hook, the main water key, the mouthpiece.", [hook, mainSpring, key, trumpetMouthpiece(208.5,1), light.fittings]],
  ],
};
