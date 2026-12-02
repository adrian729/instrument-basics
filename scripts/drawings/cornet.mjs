// The cornet: Yamaha's YCR-6330II, from its maker's photo (Wikimedia Commons, CC BY-SA 4.0), 1420 by 744 here:
// the photo's 1920 by 1021 scaled by 0.7396 and moved up 5.5 (it runs off the picture at the bell's rim and at
// the main water key). Seen from the player's right, the bell to the right. The parts' names are Yamaha's (its
// trumpet and cornet owner's manual, "Nomenclature").
//
// How it's built (the same plan as the mellophone, with a shorter bell):
//   - Three planes. Nearest: the leadpipe and the main tuning slide. Middle: the valves and their slides.
//     Farthest: the bell.
//   - The air's way. Mouthpiece (set deep in the bell's bow, as the photo sees it), receiver, leadpipe along the
//     middle in front of the valves, widening; a big bow down the right; back along the bottom into the main
//     tuning slide: the rounded loop in front, its crook at the left; the loop's top leg runs right and
//     elbows down into the front of the 3rd valve. Through the valves, 3 to 2 to 1. Out of the 1st valve to
//     the left, slanting down behind its slide; round the big bow at the left; back along the top, behind the
//     valves' caps and widening, to the bell.
//   - The valve slides. 1st: to the left, a U behind the tuning slide's loop, its crook showing to the left of
//     it; its hook (two prongs for the left thumb) stands on its top leg, behind the loop's top leg. 2nd:
//     short, towards the viewer and down to the left, seen almost end on. 3rd: to the right, a U, behind the
//     leadpipe's bow; its ring (left ring finger) on its top leg, a stop flange next to the valve, a brace
//     between its two outer tubes.
//   - Water keys: the main one under the leadpipe's bow at the bottom right; the 3rd slide's on its crook.
//   - Braces: a strut from the receiver up to the bell; a post from the bottom tube up to the 3rd slide's lower
//     outer tube; a ball stud under the 2nd valve. The finger hook on the leadpipe past the 3rd valve.
import { bent, flare, mouthpiece, oval, piston, polished, taperOpen, rect, rings, through, waterKey } from "./lib.mjs";
import { shortSlide, wireRing, sleeve as ferrule, roundTaper as taper, roundTube as tube } from "./brass/surfaces.mjs";
import { bell as reflections, branch as branchReflections } from "./brass/reflections/cornet.mjs";

const TOP = 475, LOW = 709; // the tuning slide's legs

// The bell's tube from the 1st valve: slanting down to the left, round the bow, to the start of the top run.
const bow = through([[505, 572], [460, 573], [414, 577], [370, 587], [340, 596], [300, 608], [270, 616], [230, 621.5], [180, 621], [130, 603], [90, 565], [64, 524], [48, 475], [43, 430], [46, 390], [55, 350], [72, 308], [101, 268], [140, 243], [180, 231], [220, 225.5], [258, 224]]);
const { bell, rim } = flare({
  upper: [[250, 190], [300, 188], [350, 187], [420, 186], [480, 184], [594, 181], [690, 179], [800, 175], [860, 172], [900, 171], [950, 168], [1000, 165], [1040, 162], [1100, 157], [1150, 150], [1200, 141], [1250, 128], [1270, 120], [1300, 104], [1340, 75], [1353, 60], [1362, 47]],
  lower: [[250, 258], [300, 259], [420, 261], [480, 264], [594, 267], [690, 270], [800, 274], [860, 277], [900, 278], [950, 281], [1000, 284], [1040, 287], [1100, 293], [1150, 300], [1200, 309], [1250, 323], [1270, 331], [1300, 347], [1340, 380], [1356, 399]],
  rim: { x: 1389.5, y: 225, rx: 35, ry: 238.5 }, meet: [35, 419],
});
const strut = [
  ["shape","M382 263Q425 233 470 225Q488 222 509 223L508 231Q473 230 450 237Q412 248 389 265Z",.58],
  taper("M283 297L405 258", [[0, 11], [1, 7]]),
];

// The valves, from the 1st: each one's middle under its cap, and how it leans in the photo.
const VALVES = [[549, -0.015], [644, -0.0217], [739, -0.0283]];
const valves = VALVES.map(([x, slope]) => piston({ x, slope, wide: [83, 77], cap: 205, casing: 262, bottom: 694, stem: 20, button: [134, 64, 28], ring: [375, 386] }));
const knuckles = [rect(584, 385, 604, 412), rect(681, 385, 699, 413), rect(679, 540, 697, 589), rect(678, 619, 695, 641)];
const stud = [rect(632, 674, 642, 686), oval(637, 663, 16)];

// The 1st valve's slide, and the hook's two prongs on its top leg.
const first = [
  rect(398, 388, 410, 505, 6), rect(487, 388, 499, 505, 6),
  tube(bent([[507, 521.5], [244.5, 521.5, 38.75], [244.5, 599, 38.75], [507, 599]]), 42),
  ferrule([383, 521.5], [492, 521.5], 44.5), ferrule([383, 599], [492, 599], 44.5),
];

// The 3rd valve's slide: two legs and the crook; the stop flange, the brace between its outer tubes, the ring on
// its saddle.
const third = [
  tube(bent([[776, 495.5], [1255, 495.5, 34.5], [1255, 564.5, 34.5], [776, 564.5]]), 53),
  rings([[1220, 495.5], [1220, 564.5], [1040, 564.5]], 53),
  rect(815, 465, 823, 527, 2.5),
  rect(1003, 518, 1025, 541, 4),
  ["shape", "M868 469.500C885 480 900 492 915 492C930 492 945 480 962 469.500Z"],
  wireRing(915,426,44.5,44.5,8.5),
];
// Two ends of the wire spring stand free on the outside of the drain-key hinge.
const thirdSpring = [
  tube("M1278 551L1278 520Q1278 515 1280 518L1281 535", 2),
  tube("M1280 552Q1291 553 1303 547L1304 518", 2.4),
];
const thirdKey = waterKey({ cup: [1250, 598, 95, 17, 25], lever: through([[1252, 606.5], [1279, 593], [1296, 566], [1309, 525], [1318, 480]]), pivot: [1295, 564], on: [bent([[1220, 495.5], [1255, 495.5, 34.5], [1255, 564.5, 34.5], [1220, 564.5]]), 53] });
// (the post from the bottom tube up to the 3rd slide's lower outer tube)
const post = [tube("M899.500 598L903 688", 14), ["shape", "M886 600V586C886 577 892 572 899 572C906 572 912 577 912 586V600Z"]];

// The leadpipe, widening: along the middle, round the bow at the right and back along the bottom to the main
// tuning slide.
const pipe = through([[310, 316.5], [480, 318], [800, 320.5], [860, 321], [900, 321.5], [950, 325], [1000, 338], [1040, 365], [1058, 385], [1080, 420], [1089, 445], [1095, 475], [1099, 515], [1097, 550], [1090, 575], [1081, 598], [1067.5, 625], [1057, 640], [1037, 660], [1000, 690], [950, 705], [900, 709.5], [860, 710.5], [838, 710]]);
// The main tuning slide: from the bottom tube round its crook at the left, along its top leg and down into the 3rd valve.
const loop = bent([[838, LOW], [291, LOW, 93.4], [291, TOP, 93.4], [754, TOP, 53], [754, 560]]);
const main = [
  taper(pipe, [[0, 42], [0.33, 46], [0.6, 51], [1, 50]]),
  tube(loop, 47),
  // (the loop's outer tubes, and the ends of what it runs in)
  ferrule([383, LOW], [838, LOW], 55), ferrule([383, TOP], [690, TOP], 55), rings([[389, LOW], [389, TOP], [832, LOW], [684, TOP]], 55),
  // (the elbow into the 3rd valve: a ferrule, then the end turned away into the casing)
  ["shape", "M730 548H778V574C778 588 767 598 754 598C741 598 730 588 730 574Z"],
  ferrule([754, 533], [754, 548], 51),
];
const receiver = [ferrule([122, 315.5], [310, 315.5], 51), rings([[128, 315.5]], 51)];

// The 2nd valve's slide: out of the valve towards the viewer, down and to the left, so it's seen almost end on:
// its two legs short and slanting, its crook a fat bend.
const SECOND = [[[595, 551], [650, 524], 44], [[607, 607], [656, 583], 44]]; // (each leg: from the crook to the valve, its width)
const second = shortSlide(SECOND[0], SECOND[1], [547, 521, 68, 121]);

const hook = [rect(818, 289, 914, 299, 3), tube("M873 205C850 204 818 218 811 246C806 268 814 284 832 291", 9), oval(875, 205, 6.5)];
const key = waterKey({ cup: [998, 734, 118, 17, 26], lever: through([[1001, 743], [1040, 738], [1070, 722], [1100, 695], [1122, 668], [1136, 641]]), pivot: [1063, 722], on: [pipe, 50] });

// Both pieces use a common set of light levels at the join, even where the
// flaring branch crosses in front of other tubing in this view.
const densities = [.18,.27,.39,.53];
const bellSurface = polished(bell, reflections, densities);

export default {
  outline: 1.05,
  head: [
    "The cornet, drawn (../art.ts): drawn by hand over Yamaha Corporation's photo of the YCR-6330II cornet (Wikimedia Commons, CC BY-SA 4.0), and like it under",
    "CC BY-SA 4.0. Written by scripts/drawings/build.mjs from scripts/drawings/cornet.mjs, which says how the instrument's built: change it there.",
  ],
  width: 1420,
  height: 744,
  scale: 0.23239439999999997,
  box: [-266.79, -94.67, 1566.3, 916.12],
  marks: VALVES.map(([x], n) => ({ key: `valve${n + 1}`, n: n + 1, at: [x + 2, 141], to: [x + 1.5, 38.12] })),
  notes: [
    { at: [-18.52, 315.5], text: ["mouthpiece"], anchor: "end" },
    { at: [1440, 225], text: ["bell"], anchor: "start" },
    { at: [1180, 850], text: ["3rd valve slide", "ring: left ring finger"], to: [946, 458] },
    { at: [640, 850], text: ["1st valve slide", "hook: left thumb"], to: [404, 416] },
    { at: [200, 850], text: ["main tuning slide"], to: [306, 675] },
  ],
  groups: [
    ["Farthest: the bell and its tube, from the 1st valve round the bow at the left; the rim; the strut from the receiver.", [polished(taperOpen(bow, [[0, 50], [0.1, 52], [0.345, 55], [0.63, 59], [0.92, 64], [1, 68]]), branchReflections, densities), bellSurface, rim, strut]],
    ["The 3rd valve's slide: legs and crook, the stop flange, the brace between its tubes, the ring; its water key.", [third, thirdSpring, thirdKey]],
    ["The 1st valve's slide, and the hook's prongs standing on it.", first],
    ["The valves: the knuckles between them, casings, top caps, stems and buttons; the stud under the 2nd.", [knuckles, valves, stud]],
    ["The post under the 3rd slide.", post],
    ["Nearest: the leadpipe and its bow, the main tuning slide's loop into the 3rd valve; the receiver.", [main, receiver]],
    ["The 2nd valve's slide, towards the viewer.", second],
    ["The finger hook, the main water key, the mouthpiece.", [hook, key, mouthpiece({ y: 315.5, rim: [2, 28, 51.5], cup: [28, 74, 39, 16], stem: [74, 104, 16], shank: [104, 124, 19] })]],
  ],
};
