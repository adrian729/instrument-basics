// The tenor horn (alto horn): Yamaha's YAH-203, from its maker's photo (Wikimedia Commons, CC BY-SA 4.0), 500 by
// 969 here, the photo's own size (measured on its 942 by 1825 original). Stood up as it's held: the bell up, the
// mouthpiece to the right, the valves' buttons at the top left. The parts' names are Yamaha's (its alto horn,
// baritone, euphonium and tuba owner's manual, "Nomenclature").
//
// How it's built:
//   - The air's way. Mouthpiece, receiver, leadpipe: to the left across the bell, down round a bend, and straight
//     into the main tuning slide (a U that hangs in front of the 1st valve: down its left leg, round its bow, up
//     its right leg), which ends in an elbow turned into the 1st valve's casing (seen end on: a dome). Through
//     the valves, 1 to 2 to 3. Out of the back of the 3rd valve and down behind it; round a small bow at the
//     bottom; up the right side; over a big arch behind the valves; down the left side; round the big bottom bow;
//     and up the bell. From the 3rd valve on it's one cone, widening all the way.
//   - What's in front. Farthest: the cone's first loop (small bow, right side, arch, left side) and the bell with
//     its bottom bow. Then the 1st valve's slide. Then the valves. Then the leadpipe's bend and the main tuning
//     slide, in front of the 1st valve's casing, and the 3rd valve's slide, in front of the 3rd's.
//   - The valve slides hang down. 1st: a U right behind the main tuning slide, a little longer and to the right,
//     so its left leg shows between the main slide's legs, its bow under the main slide's bow, and its elbow
//     into the casing above the main slide's. 3rd: a long U at the left; each leg's top is an elbow turned into
//     the casing, seen end on (a dome): the left leg's low, the right leg's high, after a run across the casing.
//     2nd: short, on the far side: hidden.
//   - Water keys: under the main tuning slide's bow; and on the small bow at the bottom, its lever passing
//     behind the 3rd slide's bow (its tip shows inside the bow).
//   - Ferrules where the cone's lengths join: on the right side, on the left side, on the bell's stack. A guard
//     (a strip of brass) round the outside of the bottom bow. A lyre holder (a block with a thumb screw) on the
//     left side. Stays between the tubes, each on two flanges.
//   - The valves' top caps are a flat lid on a knurled band; the buttons are discs on thin stems.
import { aside, bent, flare, gauge, flat, line, oval, piston, polished, rect, rings, run, stay, through, turned, waterKey } from "./lib.mjs";
import { mouthpieceBowl, lyreSocket, roundDome as domed, sleeve as ferrule, roundTaper as taper } from "./brass/surfaces.mjs";
import reflections from "./brass/reflections/tenor-horn.mjs";

// The cone's first loop, from behind the 3rd valve to the ferrule on the left side: down, round the small bow, up
// the right side, over the arch (the top half of an ellipse, by its outer edge), down the left side.
const ARCH = { x: 142.55, y: 495, a: 127.65, b: 113.6 };
const archWide = (deg) => (deg < 90 ? 25.5 + (4.1 * deg) / 90 : 29.6 + (2.2 * (deg - 90)) / 90);
const arch = (deg) => { // (the tube's middle, where it's this far round: 0 at the right, 180 at the left)
  const c = Math.cos((deg * Math.PI) / 180), s = Math.sin((deg * Math.PI) / 180), nx = c / ARCH.a, ny = -s / ARCH.b, l = Math.hypot(nx, ny), w = archWide(deg) / 2;
  return [ARCH.x + ARCH.a * c - (nx / l) * w, ARCH.y - ARCH.b * s - (ny / l) * w];
};
const loop = through([
  [98.8, 545], [98.8, 620], [98.8, 700], [99.2, 745], [103.5, 770], [116, 791], [138, 803.5], [160, 808.3], [180, 809.8], [200, 808], [222, 801.5], [240, 789.5],
  [251, 774], [255.5, 757], [257, 735], [257.4, 700], [257.6, 640], [257.8, 560],
  ...[0, 15, 30, 45, 60, 75, 90, 105, 120, 135, 150, 165, 180].map(arch),
  [30.8, 545], [30.7, 600], [30.5, 665],
]);
const loopWide = gauge(loop, [[98.8, 600, 22.4], [180, 809.8, 23.3], [257.4, 700, 23.3], [257.8, 560, 24.3], [...arch(0), 25.5], [...arch(90), 29.6], [...arch(180), 31.8], [30.7, 600, 33], [30.5, 665, 33.5]]);

// The outside of the bottom bow, where its guard is (a strip of brass round it: the bow's outline there).
const GUARD = [
  [11.6, 846], [13.8, 860], [17, 870], [21.2, 880], [26.5, 890], [32.9, 900], [40.3, 910], [50, 919.3], [60, 927.8], [70, 935.2], [80, 941.1], [90, 945.3],
  [100, 949], [110, 952.2], [130, 957], [150, 960.7], [175, 962.3], [200, 961.3], [225, 957], [240, 952.2], [250, 948], [260, 943.2], [270, 936.8], [280, 930.5],
  [290, 922.5], [302.5, 910], [310, 900.7], [316.9, 890], [321.7, 880], [325.9, 870], [329.1, 860], [330.9, 850], [331.4, 841],
];

// The bell: one cone from the ferrule on the left side, round the bottom bow, up the stack to the rim. It opens
// upwards and is seen from a little below, so its rim is a flat ellipse and it's the flare's outside that shows.
const { bell, rim } = flare({
  upper: [ // (the inner edge: the left side's right edge, the bow's inside, the stack's left edge)
    [47.6, 670], [47.9, 700], [48, 760], [48.3, 800], [49.4, 820], [52.5, 840], [58.9, 860], [64.2, 870], [71.7, 880], [81.7, 890], [96.1, 900], [110, 907.1],
    [130, 913], [150, 915.6], [175, 916.7], [200, 914], [217.6, 910], [230, 905], [240, 899.7], [253.2, 890], [262.7, 880], [269.6, 870], [274.9, 860],
    [278.7, 850], [281.3, 840], [283.2, 825], [283.2, 800], [282.4, 760], [281.8, 700], [280.5, 655], [279.7, 600], [277.1, 545], [274.4, 480], [271, 411],
    [269.1, 372], [268, 350], [264.9, 300], [260.1, 250], [252.7, 200], [241.5, 150], [232, 123], [220.8, 99.8], [210, 85], [200, 74.8],
  ],
  lower: [ // (the outer edge, the guard's where it has one)
    [13.6, 670], [13.8, 700], [13.3, 760], [12.7, 800], [12.3, 835], ...GUARD, [330.6, 828], [330.5, 800], [332.3, 760], [333.9, 700], [336.2, 655],
    [337, 600], [338.6, 545], [340.8, 480], [343, 411], [344.5, 372], [345.5, 350], [348.7, 300], [352.4, 250], [357.7, 200], [368.9, 150], [378, 123],
    [389.6, 99.8], [400, 86], [410.5, 76],
  ],
  rim: { x: 307, y: 42.2, rx: 34.3, ry: 172 }, meet: [-71.8, 156.2], bead: 4.5, turn: -90,
});
// (the guard's inner edge: a line just inside the bow's outline)
const guard = through(GUARD);

// The valves, from the 1st (the nearest the bell): each one's middle under its cap. They lean a hair in the photo.
const VALVES = [181.3, 140.5, 99.9];
const valves = VALVES.map((x) => piston({ x, slope: 0.004, wide: 34, cap: 361.5, lid: 366.5, casing: 375.5, bottom: 577, stem: 9.8, button: [328.3, 28, 8.2], band: 432, foot: [562, 1.8] }));
const knuckles = [rect(112, 438.5, 128, 455.5, 3), rect(153, 440.5, 169, 456, 3), rect(153, 491, 169, 508.5, 3)];

// The 1st valve's slide: out of the casing's right side by an elbow, down its right leg, round its bow, up its
// left leg to the casing's back.
const first = run(through([[196, 484.5], [206, 485.2], [215, 489.5], [221.5, 499], [225.5, 509], [227, 520]]), bent([[227, 520], [227, 670.25, 19.25], [188.5, 670.25, 19.25], [188.5, 555]]));
const firstWide = gauge(first, [[196, 484.5, 16], [215, 489.5, 18.5], [225.5, 509, 21.5], [227, 600, 21.5], [188.5, 600, 21.5]]);

// The leadpipe and the main tuning slide, as the air goes, backwards: from the dome at the 1st valve's casing,
// the elbow, down the right leg, the bow, up the left leg, the bend, and along to the receiver.
const mainBow = through([[233.75, 632], [232.5, 641], [227.5, 650], [219, 656.5], [209, 659.5], [199.5, 660.3], [190, 659.5], [180, 656.5], [171.5, 650], [166.5, 641], [165.25, 632]]);
const main = run(
  through([[201, 515], [212, 516.5], [222, 521.5], [229.5, 528], [233.2, 537.5], [233.75, 548]]), "M233.75 548L233.75 632",
  mainBow, bent([[165.25, 632], [165.25, 410.7, 50], [337, 410.7]]),
);
const mainWide = gauge(main, [[201, 515, 24], [222, 521.5, 23.5], [233.75, 548, 23], [233.75, 632, 23], [227.5, 650, 21], [199.5, 660.3, 18.6], [171.5, 650, 21], [165.25, 632, 23.4], [165.25, 500, 23.4], [180, 425.5, 22], [230, 410.7, 21], [337, 410.7, 20.8]]);
// The spring returns to the lever under the main bow. The first slide passes behind it.
const mainSpring = [
  line("M199 678Q197 684 201 689M201 677Q199 684 203 689M204 677Q202 684 206 689", .42),
  line("M206 686Q217 686 225 681", .42),
];
const mainKey = waterKey({
  cup: [175.5, 672.5, 122, 11, 15], lever: through([[171.5, 679], [179, 685.5], [187, 688.8], [201.4, 691], [215.7, 689.5], [230, 684.3], [244.3, 675.7], [251.6, 669.8]]),
  widths: [[0, 3.5], [0.45, 6.5], [0.62, 5], [1, 2.2]], pivot: [203.5, 682.5], on: [mainBow, 18.6], size: 0.62,
});

// The 3rd valve's slide: from the dome at the casing's left (the left leg's elbow), down the left leg, round the
// bow, up the right leg, round a tight bend and back across the casing to the dome at its other end.
const third = run(
  bent([[76.5, 516], [54.4, 516, 12.5], [54.4, 754]]),
  through([[54.4, 754], [56, 765], [62.5, 774.5], [73, 780.5], [87, 782.3], [101, 780.5], [111.5, 774.5], [118, 765], [119.7, 754]]),
  bent([[119.7, 754], [119.7, 480, 12.3], [72.5, 480]]),
);
const thirdWide = gauge(third, [[76.5, 516, 23], [54.4, 560, 24.4], [54.4, 754, 24.4], [87, 782.3, 21.5], [119.7, 754, 23.5], [119.7, 520, 23.5], [100, 480, 22], [72.5, 480, 22]]);
// (the water key of the small bow at the bottom: its lever runs up behind the 3rd slide's bow)
const lowKey = waterKey({
  cup: [118.5, 812, 130, 10, 13], lever: through([[114, 818.5], [107, 812.5], [100, 805.5], [93, 798.5], [86, 790], [79.5, 776], [73.5, 760], [71.5, 754]]),
  widths: [[0, 3.5], [0.4, 6], [0.6, 5], [1, 2.4]], pivot: [95.5, 797.5], on: [loop, 23], size: 0.62,
});

// The stays, each from one tube's edge to the other's.
const stays = [
  stay([66.6, 650], [108, 650], { wide: [7, 12], feet: [[12.5, 9], [10, 3]] }), // (the 3rd slide's legs)
  stay([67, 670], [87.5, 670.5], { wide: [6, 8], feet: [0, [12, 5]] }), // (its left leg to the tube behind the 3rd valve)
  stay([131.5, 533.5], [153.5, 533.5], { wide: [5, 8], feet: [[12, 5.5], [12, 5]] }), // (its right leg to the main tuning slide)
  stay([269.5, 517], [276, 517], { wide: [6, 7], feet: [[13, 5], [19, 4]] }), // (the right side to the bell)
  stay([268.6, 731], [281.8, 731], { wide: [8, 9], feet: [[13, 6], [20, 4]] }),
  // (the long one: from a flange on the right side's front, across it, to an oval flange on the bell)
  line("M246.5 562C256.5 564 256.5 590 246.5 592"), line(oval(289.5, 578, 9.5, 21)[1]), taper("M246.5 578L288.5 578", [[0, 10], [0.5, 10], [0.56, 8.6], [1, 4]]),
];
// (the 1st slide's own stay, between its legs: behind the main tuning slide)
const firstStay = stay([199.25, 595.5], [216.25, 595.5], { wide: [5, 8.5], feet: [[12.5, 8.5], [11, -3]] });

// The receiver and the mouthpiece: they droop a little from the leadpipe's line in the photo.
const END = [334, 410.7], droop = (part, deg = 1.3) => [part[0], turned(part[1], deg, END), ...part.slice(2)];
const receiver = [rect(333, 399.6, 392.5, 421.8), rect(390.5, 398.5, 394.5, 422.9, 1), rect(394, 398.1, 417.5, 423.3, 2)].map((p) => droop(p));
const piece = flat([
  ferrule([416,410.7],[441,410.7],18.6), rect(428,399.8,432.5,421.6,2),
  mouthpieceBowl(410.7, 440, 469, 490, 26, 9.3),
]).map(p => droop(p));

const bellSurface = polished(bell, reflections);

export default {
  outline: 1.05,
  head: [
    "The tenor horn, drawn (../art.ts): drawn by hand over Yamaha Corporation's photo of the YAH-203 alto horn (Wikimedia Commons, CC BY-SA 4.0), and like it under",
    "CC BY-SA 4.0. Written by scripts/drawings/build.mjs from scripts/drawings/tenor-horn.mjs, which says how the instrument's built: change it there.",
  ],
  width: 500,
  height: 969,
  scale: 0.58,
  box: [-160, -10, 536, 980],
  marks: VALVES.map((x, n) => ({ key: `valve${n + 1}`, n: n + 1, at: [x, 330.5], to: [x + 0.2, 286] })),
  notes: [
    { at: [452, 466], text: ["mouthpiece"] },
    { at: [490, 46], text: ["bell"], anchor: "start" },
    { at: [-14, 640], text: ["3rd valve slide"], anchor: "end", to: [44, 640] },
    { at: [362, 612], text: ["1st valve slide"], anchor: "start", to: [190, 612] },
    { at: [362, 692], text: ["main tuning slide"], anchor: "start", to: [237, 655] },
  ],
  groups: [
    ["Farthest: the cone's first loop, from behind the 3rd valve: the small bow at the bottom, the right side, the arch behind the valves, the left side; the ferrule on the right side.", [taper(loop, loopWide), ferrule([258.5, 615.5], [258.5, 642], 25.4)]],
    ["The bell: the bottom bow, the stack, the flare and its rim; the ferrules on the left side and on the stack; the bottom bow's guard.", [bellSurface, rim, ferrule([30.7, 644], [30.7, 694], 36.6), ferrule([308.35, 604], [308.35, 655], 59.6), line(aside(guard, -3.6)), line("M11.6 846H15.2M331.4 841H327.8")]],
    ["The small bow's water key.", lowKey],
    ["The 1st valve's slide and the stay between its legs.", [taper(first, firstWide), rings([[188.5, 636.5], [227, 636.5], [227, 540]], 21.5, 90), firstStay]],
    ["The valves: the knuckles between them, casings, bottom caps, top caps, stems and buttons.", [knuckles, valves]],
    ["The leadpipe and the main tuning slide, in front of the 1st valve; where its sleeves end; its water key.", [domed(main, mainWide), rings([[165.25, 511]], 25.6, 90), rings([[165.25, 617], [165.25, 632], [233.75, 545.5], [233.75, 617], [233.75, 632]], 23.4, 90), mainSpring, mainKey]],
    ["The 3rd valve's slide, in front of the 3rd valve; where its sleeves end.", [domed(third, thirdWide, true), rings([[54.4, 540], [54.4, 742], [54.4, 754], [119.7, 742], [119.7, 754]], 24.4, 90), rings([[119.7, 505]], 23.5, 90), ferrule([83, 480], [98, 480], 25)]],
    ["The stays; the lyre holder and its screw.", [stays, lyreSocket(23.5,550.5,31,29.5)]],
    ["The receiver and the mouthpiece.", [receiver, piece]],
  ],
};
