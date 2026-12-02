// The flugelhorn: Yamaha's YFH-8310Z, from its maker's photo (Wikimedia Commons, CC BY-SA 4.0), 1400 by 677 here
// (the photo's 1920 by 929, scaled by 0.72917). Seen from the player's right, the bell to the right. The parts'
// names are Yamaha's (its trumpet, cornet and flugelhorn owner's manual, "Nomenclature").
//
// How it's built (not a trumpet's plan):
//   - There's no main tuning slide: it's tuned at the mouthpiece end, where the leadpipe slides in the receiver
//     and a clamp with a winged screw holds it.
//   - The air's way. Mouthpiece, receiver, leadpipe: straight into the 1st valve. Through the valves, 1 to 2 to
//     3. Out of the 3rd valve to the right, a thin tube right under the bell (only its lower half shows); down
//     round the bow at the right; back along the bottom, under the valves; up round the big bow at the left;
//     and along the top to the bell. From the 3rd valve on it's one cone, widening all the way.
//   - What's in front. The bell's tube runs in front of the valves' casings (they show above it: caps, stems,
//     buttons; and below it), and of the tube out of the 3rd valve. The big bow at the left runs in front of
//     the leadpipe. The 3rd valve's slide hangs in front of the tube along the bottom.
//   - The valve slides hang down. 1st and 3rd: a U each; the outer leg comes out of the casing's side by an
//     elbow at the top, the inner leg out of its front (its top is the elbow seen end on: a dome). 2nd: short,
//     straight at the viewer, seen end on: an oblong in front of its casing.
//   - The 3rd valve slide's trigger: a lever with a long paddle, turning on a screw on the slide's outer leg;
//     its short arm pulls a rod that's fixed to the slide's crook.
//   - Water keys: on the 1st slide's crook, on the 3rd slide's crook, and the main one under the bow at the right.
//   - The finger hook stands on the bell's tube past the 3rd valve. A small crescent brace joins the tube out of
//     the 3rd valve to the bell; a stay joins each slide's two legs.
import { bent, flare, gauge, line, mouthpiece, oval, piston, polished, taperOpen, rect, rings, through, waterKey } from "./lib.mjs";
import { roundDome as domed, sleeve as ferrule, roundTaper as taper, roundTube as tube } from "./brass/surfaces.mjs";
import { bell as reflections, branch as branchReflections } from "./brass/reflections/flugelhorn.mjs";

// The leadpipe: from the receiver into the 1st valve, rising a little.
const pipe = [tube("M215 317.4L560 313.4", 32), rings([[432, 315]], 32), ferrule([497, 314.1], [507, 314], 37)];

// The valves, from the 1st: each one's middle under its cap, and how it leans in the photo.
const VALVES = [[581.6, -0.023], [647.6, -0.024], [712.1, -0.029]];
const valves = VALVES.map(([x, slope]) => piston({ x, slope, wide: 53, cap: 147, casing: 181, bottom: 437, stem: 15, button: [91, 45, 24], foot: [420, 3] }));
const knuckles = [rect(600, 284, 622, 311, 4), rect(600, 378, 622, 397), rect(666, 306, 688, 334, 4), rect(666, 378, 688, 397)];

// The tube from the 3rd valve to the bell: under the bell, round the bow at the right, along the bottom, round
// the big bow at the left and along the top to where the bell's flare takes over. Its widths as measured.
const branch = through([
  [740, 295], [787, 295], [900, 296], [1000, 296.5], [1050, 297.5], [1100, 307], [1140, 341], [1164, 380],
  [1173.5, 425], [1174, 455], [1167.5, 500], [1150.5, 540], [1120, 576.5], [1090, 595], [1050, 606.5],
  [1000, 609.5], [950, 610], [860, 610], [780, 610], [650, 610], [536, 609.5], [480, 609], [450, 608], [420, 605.5], [400, 602.5], [380, 598.5], [350, 587.5],
  [320, 570.5], [303, 556], [287, 540], [272.5, 520], [261.5, 500], [254, 480], [248, 450], [246.5, 420], [247.5, 400], [250.5, 380], [256, 360], [261.5, 345],
  [270, 327], [282, 308], [294, 293.5], [311, 277.5], [332.5, 261.5], [350, 250], [380, 237.5], [400, 232.5], [420, 228.5], [450, 225.5], [480, 224], [536, 223.5],
]);
const widths = gauge(branch, [
  [760, 295, 34], [1050, 297.5, 34], [1164, 380, 37], [1174, 455, 37], [1167.5, 500, 37.5], [1136, 560, 39], [1050, 606.5, 39], [950, 610, 41], [782, 610, 41],
  [777, 610, 47], [650, 610, 47], [536, 609.5, 48], [480, 609, 49], [420, 605.5, 49.5], [380, 598.5, 52], [350, 587.5, 53], [320, 570.5, 54], [287, 540, 56],
  [261.5, 500, 56.5], [254, 480, 58.5], [246.5, 420, 60], [247.5, 400, 61.5], [250.5, 380, 63], [261.5, 345, 64], [282, 308, 67.5], [311, 277.5, 71],
  [350, 250, 74.5], [420, 228.5, 75], [450, 225.5, 77.5], [480, 224, 79], [536, 223.5, 83],
]);
const { bell, rim } = flare({
  upper: [[536, 182], [600, 179.5], [700, 175.5], [765, 172], [800, 170.5], [870, 166.5], [930, 163], [950, 161], [1000, 157], [1050, 152], [1100, 144], [1120, 141], [1160, 134], [1190, 126], [1200, 124], [1230, 113], [1250, 100.5], [1265, 89], [1277, 77]],
  lower: [[536, 265], [600, 267.5], [700, 271], [800, 276], [860, 279], [900, 280], [950, 282], [1000, 285], [1050, 290], [1090, 298.5], [1120, 304.5], [1160, 312], [1190, 320], [1230, 334.5], [1250, 346.5], [1262, 356], [1273, 366.5], [1282, 378]],
  rim: { x: 1319.5, y: 223.5, rx: 46.5, ry: 207.5 }, meet: [60, 388],
});
const mainKey = waterKey({ cup: [1108, 616, 105, 16, 24], lever: through([[1094, 625], [1110, 627], [1127, 621.5], [1145, 609], [1162, 596], [1178, 579], [1191, 562], [1199, 543.5]]), pivot: [1150, 598], on: [branch, 39] });

// The 1st valve's slide. Behind its casing: the outer leg from its elbow at the casing's side, the crook, and the
// inner leg's foot. In front of the casing: the inner leg up to its domed top. Then the lines where its sleeves
// end, and the stay between its legs.
const firstCrook = bent([[533.5, 440], [533.5, 490, 23.75], [581, 490, 23.75], [581, 440]]);
const firstBack = [taper(bent([[570, 281], [533.5, 281, 41], [533.5, 490, 23.75], [581, 490, 23.75], [581, 450]]), [[0, 34], [1, 34]])];
const firstFront = [
  rect(551, 408, 566, 419, 3),
  domed("M581 352L581 458", 34),
  rings([[533.5, 347], [581, 374], [533.5, 461], [581, 461], [533.5, 471], [581, 471]], 34, 90),
];
const firstKey = waterKey({ cup: [590, 505, 70, 13, 24], lever: through([[604, 501], [599, 514], [588, 526], [572, 535], [553, 538], [532, 533], [512, 525], [495, 516.5]]), pivot: [558, 531], on: [firstCrook, 34] });

// The 3rd valve's slide, leaning as the valves do: the same parts, longer; two rubber rings where it stops
// against the tube along the bottom.
const LEAN = -0.032, IN = (y) => 709.5 + LEAN * (y - 450), OUT = (y) => 758 + LEAN * (y - 450); // (its legs' middles)
const thirdCrook = bent([[IN(560), 560], [IN(628), 628, 24.25], [OUT(628), 628, 24.25], [OUT(560), 560]]);
const band = (x) => ["fill", `M${x - 18.5} 586H${x + 18.5}V591H${x - 18.5}Z`];
const thirdBack = [
  rect(722, 466, 747, 480, 3),
  taper(bent([[726, 282], [OUT(282), 282, 41], [OUT(628), 628, 24.25], [IN(628), 628, 24.25], [IN(450), 450]]), [[0, 34.5], [1, 34.5]]),
  band(IN(588)), band(OUT(588)),
];
const thirdFront = [domed(`M${IN(352)} 352L${IN(458)} 458`, 34.5), rings([[OUT(345), 345], [IN(373), 373]], 34.5, 90)];
const thirdKey = waterKey({ cup: [709, 648, 97, 13, 24], lever: through([[723, 651], [709, 656], [690, 652], [674, 642], [664, 622], [659, 598], [661, 575]]), pivot: [678, 631], on: [thirdCrook, 34.5] });
// (the trigger: the paddle and its short arm, one lever on its screw; the rod from the arm's end to the crook)
const trigger = [
  // The rod is pin-jointed at both ends. Its silver adjusting sleeve is on the crook.
  tube("M702 500L730 641", 4.5), ferrule([702.5, 502], [706, 522], 7),
  ferrule([722.5, 606], [729, 635], 9.5), ferrule([727.7, 632], [730, 640], 12),
  ["shape", "M754 512Q755 504 763 505L772 510L766 523H754Z"],
  taper(through([[842, 389], [830, 407], [815, 440], [801, 480], [794, 502], [784, 514], [770, 517], [740, 509], [701.5, 498.5]]), [[0, 5], [0.1, 13], [0.3, 21], [0.5, 17], [0.62, 16], [0.75, 15], [1, 10]]),
  oval(761, 518, 5), oval(701.5, 498.5, 5.5), oval(730, 641, 5.5),
  ["line", "M757 516.5L765 519.5M697 499.5L705 497.5M727 644L733 638", .45],
];

// The 2nd valve's slide, straight at the viewer: seen end on.
const second = [
  domed("M649.5 303C648 312 648 329 649 342",31,true),
  ["line","M634 303Q634 291 643 287Q654 282 665 292",.49],
  ["shade","M636 318Q647 318 662 316L663 322Q648 325 635 325Z",.53],
];

const hook = [
  ["shape", "M783 157L835 158.500L850 161L867 165.500L866 168.500L831 174L783 175Z"],
  tube(through([[792, 161], [776, 152], [769.5, 136], [775, 119], [790, 109.5], [808, 107.5], [821, 109]]), 7.5),
  oval(822, 109.5, 6),
];
// (the receiver: the socket, the bands of the clamp, its collar; the winged screw standing on it)
const receiver = [
  rect(201, 280, 213, 300, 2),
  ["shape","M201 278Q195 274 194 262Q192 247 197 245Q204 243 214 252Q221 261 219 271Q217 279 209 282Z",.68],
  ["shade","M199 246Q220 254 218 272L212 277Q220 258 199 246Z",.48],
  ["line","M202 286L212 285M201 291L213 290",.4],
  ferrule([143, 318.3], [217.5, 317.4], 37.5), rings([[180, 318], [186, 318], [192, 318], [197.5, 318]], 37.5), oval(161, 322, 5),
];

// Both pieces use a common set of light levels at the join, even where the
// flaring branch crosses in front of other tubing in this view.
const densities = [.18,.27,.39,.53];
const bellSurface = polished(bell, reflections, densities);

export default {
  outline: 1.05,
  head: [
    "The flugelhorn, drawn (../art.ts): drawn by hand over Yamaha Corporation's photo of the YFH-8310Z flugelhorn (Wikimedia Commons, CC BY-SA 4.0), and like it under",
    "CC BY-SA 4.0. Written by scripts/drawings/build.mjs from scripts/drawings/flugelhorn.mjs, which says how the instrument's built: change it there.",
  ],
  width: 1400,
  height: 677,
  scale: 0.23571430000000002,
  box: [-263.03, -93.33, 1544.24, 846.7],
  marks: [[583.5, 552.17], [649.5, 645.5], [714.5, 738.83]].map(([x, to], n) => ({ key: `valve${n + 1}`, n: n + 1, at: [x, 97], to: [to, -12.3] })),
  notes: [
    { at: [16, 318.5], text: ["mouthpiece"], anchor: "end" },
    { at: [1378, 223.5], text: ["bell"], anchor: "start" },
    { at: [30, 770], text: ["tuning: the", "leadpipe slides"], to: [188, 318] },
    { at: [430, 770], text: ["1st valve slide"], to: [548, 493] },
    { at: [900, 770], text: ["3rd valve slide", "trigger: left hand"], to: [817, 439] },
  ],
  groups: [
    ["Farthest: the leadpipe into the 1st valve.", pipe],
    ["The tube from the 3rd valve: under the bell, round the right bow, along the bottom, round the big bow at the left, along the top; its crescent brace; the main water key.", [polished(taperOpen(branch, widths), branchReflections, densities), ferrule([651, 610], [657, 610], 50), line("M940 288C944 310 1000 313 1004 292"), mainKey]],
    ["The 1st and 3rd valves' slides, what's behind the casings: outer legs, crooks.", [firstBack, thirdBack]],
    ["The valves: the knuckles between them, casings, bottom caps, top caps, stems and buttons.", [knuckles, valves]],
    ["The slides' inner legs, in front of the casings.", [firstFront, thirdFront]],
    ["The bell, in front of the valves and of the tube out of the 3rd; its rim.", [bellSurface, rim]],
    ["The 2nd valve's slide, end on.", second],
    ["The 3rd slide's trigger; the slides' water keys.", [trigger, firstKey, thirdKey]],
    ["The finger hook, the receiver and its clamp, the mouthpiece.", [hook, receiver, mouthpiece({ y: 318.5, rim: [34, 58, 35.5], cup: [58, 98, 28, 13], stem: [98, 143, 13], rings: [[110, 121, 16]], shank: [136, 146, 12] })]],
  ],
};
