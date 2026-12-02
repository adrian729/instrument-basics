// The mellophone: Yamaha's YMP-204MS, from its maker's photo (Wikimedia Commons, "Yamaha Mellophone
// YMP-204MS.tiff", CC BY-SA 4.0), 1280 by 731 here. Seen from the player's right, the bell to the right.
//
// How it's built (README.md here says how this was found out):
//   - Three planes. Nearest: the leadpipe and the main tuning slide. Middle: the valves and their slides.
//     Farthest: the bell and its branch.
//   - The air's way. Mouthpiece, receiver, leadpipe along the top (in front of the valves); a wide turn down the
//     right; back along the bottom into the main tuning slide, whose crook is at the left (a stay across its
//     two legs); the slide's top leg runs right and elbows down into the front of the 3rd valve. Through the
//     valves, 3 to 2 to 1, by the knuckles between them. Out of the 1st valve, low, into the bell's branch: the
//     arc behind at the left, up and across behind the leadpipe and the valves (hidden), down the arc behind at
//     the right (outside the leadpipe's turn), then widening along the bottom, round the big bend at the left
//     and through the ferrule into the bell's tail, which passes behind the valves' caps to the bell.
//   - The valve slides. 1st: straight out to the left of its valve, a plain U behind the tuning slide. 2nd:
//     short, towards the viewer and down to the left, so its crook is seen almost end on over the 1st and 2nd
//     valves, its two legs ringed sleeves. 3rd: to the right, folded twice (a leg out, the big crook round and
//     back along the bottom, a small crook up, a leg out, a small crook up, the leg back to the valve), the
//     four ferrules in a column where its outer part pulls off; the lyre holder clamped on its top leg.
//   - Water keys: on the leadpipe's turn at its lowest, on the branch behind it, and on the 3rd slide's big
//     crook. Each is a cork in a cup under the tube, on a lever that lies along the tube, turns on a screw in a
//     post and ends in the tab that's pressed.
//   - For the hands: a finger hook on the leadpipe past the 3rd valve; a wire ring before the 1st valve, on an
//     arm that lies along the bell's tail (its lower half behind the leadpipe); two flat prongs standing behind
//     the tuning slide's top leg (the 1st valve slide's hook, as Yamaha's manuals name it: the thumb saddle of
//     that slide, which is behind there; the older YMP-202M has neither the ring nor the prongs).
//   - The valves' bottom caps show only as a strip between the tuning slide's bottom leg and the branch.
import { bent, box, line, mouthpiece, oval, P, piston, polished, rect, rings, through, waterKey } from "./lib.mjs";
import { shortSlide, wireRing, sleeve as ferrule, roundTaper as taper, roundTube as tube } from "./brass/surfaces.mjs";
import reflections from "./brass/reflections/mellophone.mjs";

const TOP = 385.75, LOW = 651.5; // the leadpipe's axis along the top, and along the bottom
const SLIDE = 490; // the tuning slide's top leg

// The branch behind, from the 1st valve to the bottom run: the arc at the left, and the arc at the right.
const leftArc = through([[486, 392], [440, 392], [415, 394], [393, 401.5], [370, 414.5], [348.5, 440], [339, 460], [334.5, 480], [335.5, 500], [339.5, 512], [345, 527], [354, 540], [364, 549], [378, 562], [398, 582]]);
const rightArc = through([[633, 682], [670, 680], [700, 672], [730, 659.5], [750, 648], [764, 639], [778, 620], [788, 596], [796, 570], [800, 545], [799, 515], [794, 487], [786, 470], [777, 454], [764, 438], [750, 424], [732, 408], [712, 392]]);
// The branch in front of them: from the bell's tail round the big bend and along the bottom, narrowing.
const branch = bent([[312, 341.5], [136.5, 341.5, 171], [136.5, 684, 171], [307.5, 684], [646, 681.5]]);

// The bell: its tail from the ferrule, the flare, and the rim. The camera's a little behind the bell, so the rim's
// a narrow ellipse and it's the flare's outside that shows; the flare's edge runs up into the rim's far side.
const RIM = { x: 1209, y: 348, rx: 51, ry: 334 };
const onRim = (y, rx = RIM.rx, ry = RIM.ry) => RIM.x - rx * Math.sqrt(1 - ((y - RIM.y) / ry) ** 2);
const MEET = [118, 582]; // (where the flare's edge meets the rim, above and below)
const upper = through([[330, 313.5], [400, 312], [500, 307], [600, 303], [700, 299], [800, 291], [900, 280], [1000, 264], [1050, 251], [1100, 230], [1115, 220], [1130, 205], [1142, 190], [1152, 175], [1160, 160], [1164.5, 150], [1168, 140], [1170.4, 130], [onRim(MEET[0]), MEET[0]]]);
const lower = through([[onRim(MEET[1]), MEET[1]], [1170.4, 570], [1169, 560], [1165, 545], [1158, 530], [1149, 515], [1139, 500], [1126, 485], [1108, 470], [1100, 464], [1050, 441], [1000, 430], [900, 415], [800, 406], [700, 398], [600, 390], [500, 382], [400, 374.5], [330, 369.5]]);
const around = `A${RIM.rx} ${RIM.ry} 0 0 1 `;
const bell = ["open", `${upper}${around}${P(RIM.x, RIM.y - RIM.ry)}${around}${P(RIM.x, RIM.y + RIM.ry)}${around}${P(onRim(MEET[1]), MEET[1])}${lower.replace(/^M[^C]+/, "")}`];
// (the rim's rolled edge, a line just inside it: all down the near side, the right; on the far side only above and
// below the flare, leaving the edge where the flare meets the rim)
const BEAD = [45, 328], onBead = (y) => onRim(y, ...BEAD);
const rim = [
  line(`M${P(RIM.x, RIM.y - BEAD[1])}A${BEAD[0]} ${BEAD[1]} 0 0 1 ${P(RIM.x, RIM.y + BEAD[1])}`),
  line(`M${P(onRim(MEET[0]), MEET[0])}C${P(onRim(MEET[0]) + 2, 104)} ${P(onBead(88) - 1.5, 100)} ${P(onBead(76), 76)}A${BEAD[0]} ${BEAD[1]} 0 0 1 ${P(RIM.x, RIM.y - BEAD[1])}`),
  line(`M${P(onRim(MEET[1]), MEET[1])}C${P(onRim(MEET[1]) + 2, 596)} ${P(onBead(612) - 1.5, 600)} ${P(onBead(624), 624)}A${BEAD[0]} ${BEAD[1]} 0 0 0 ${P(RIM.x, RIM.y + BEAD[1])}`),
];

// The valves, from the 1st: each casing's middle. Their buttons stand a pixel or two to the left (the camera's a little off).
const VALVES = [516.5, 578, 639];
const valves = VALVES.map((x) => piston({ x, wide: 54, cap: 322, casing: 341, bottom: 668, stem: 14, button: [271, 43, 17], band: 432 }));
const bottomCaps = VALVES.map((x) => rect(x - 25, 655, x + 25, 682, 7)); // (their domes show under the tuning slide, over the branch)
const knuckles = [rect(543, 443, 551, 455), rect(605, 443, 613, 455), rect(605, 561, 613, 573)];

// The 1st valve's slide: a U to the left, its crook past the stop rings.
const first = [
  tube(bent([[490, 537], [253, 537, 24.75], [253, 586.5, 24.75], [490, 586.5]]), 33),
  rings([[278, 537], [278, 586.5], [365, 537], [365, 586.5]], 33, 0),
];

// The 3rd valve's slide. Its legs' axes, from the top; the column of ferrules; the crooks.
const LEG = [521, 570, 618, 664.5], F0 = 842, F1 = 877;
const bigCrook = bent([[F1 - 4, LEG[0]], [951.5, LEG[0], 71.75], [951.5, LEG[3], 71.75], [815.75, LEG[3], 23.25], [815.75, LEG[2], 23.25], [900, LEG[2], 24], [900, LEG[1], 24], [F1 - 4, LEG[1]]]);
const third = [
  tube(`M665 ${LEG[0]}H${F1}M665 ${LEG[1]}H${F1}`, 34),
  tube(bigCrook, 31),
  rect(850, 536, 864, 553), // (the post between the two top ferrules)
  ...LEG.map((y) => ferrule([F0, y], [F1, y], 36)),
];
// (the lyre holder: a block clamped over the top leg, a plate on it and the screw that holds the lyre's stem)
const lyreHolder = [
  ["shape", "M790 501H833V520C833 525 829 529 824 529H799C794 529 790 525 790 520Z"],
  ["shade", "M792 516H831V522Q829 527 823 527H801Q795 526 792 522Z", .32],
  rect(790, 495.5, 834, 501), ferrule([812, 494], [812, 498.5], 13),
  oval(812, 490.5, 12, 7),
  ["shade", "M801 490Q813 494 823 489Q822 496 811 497Q803 495 801 490Z", .37],
];
// The prongs behind the tuning slide's top leg, and the ring before the 1st valve on its arm.
const prongs = [rect(420, 447, 427, 500, 3.5), rect(477, 447, 484, 500, 3.5)];
const ring = [wireRing(421,362,31.5,31.5,2.4), ["shape", "M345 371.5L404 355.5L432 350.5V368L345 374Z"]];

// The leadpipe and the main tuning slide: one tube from the receiver to the 3rd valve.
const leadpipe = `M300 ${TOP}H636C680 ${TOP} 738 450 738 520C738 590 700 ${LOW} 640 ${LOW}${bent([[640, LOW], [397, LOW, 67], [397, SLIDE, 67], [647.5, SLIDE, 24], [647.5, 560]]).replace(/^M[^L]+/, "")}`;
const main = [
  tube(leadpipe, 31),
  // (the slide's outer tubes, between its ferrules, and where its inner legs stop)
  ...[SLIDE, LOW].flatMap((y) => [ferrule([484, y], [600, y], 33.5), ferrule([458, y], [484, y], 35.5), ferrule([600, y], [612, y], 35.5)]),
  tube("M473 506.5V634.5", 7), // (the stay across the crook's legs)
  // (the elbow into the 3rd valve: a ferrule, then the end turned away into the casing)
  ["shape", "M632 548H663V571C663 580 656 586 647.5 586C639 586 632 580 632 571Z"],
  ferrule([647.5, 532], [647.5, 548], 34),
];
const receiver = [ferrule([206, TOP + 0.25], [312, TOP + 0.25], 33.5), ferrule([176, TOP + 0.25], [206, TOP + 0.25], 37)];

// The 2nd valve's slide: it comes out of the valve towards the viewer, down and to the left, so it's seen almost
// end on: its two legs short and slanting, each with the ferrule of its outer tube, and its crook a fat bend.
const SECOND = [[[530, 556], [587.5, 533], 33], [[540.5, 600], [588, 580.5], 34]]; // (each leg: from the crook to the valve, its width)
const second = shortSlide(SECOND[0], SECOND[1], [499, 532, 46, 83]);

const keys = [
  waterKey({ cup: [671, 666.5, 75, 17], lever: through([[669, 677], [690, 668], [708, 652], [724, 638], [742, 624]]), pivot: [708, 651], on: [leadpipe, 31] }),
  waterKey({ cup: [719, 696, 80, 17], lever: through([[717, 705.5], [740, 698], [758, 681], [780, 664], [802, 644]]), pivot: [758, 680], on: [rightArc, 39] }),
  waterKey({ cup: [905, 682.5, 95, 17], lever: through([[902, 692.5], [924, 688], [943, 669], [960, 648], [975, 628], [986, 609]]), pivot: [943, 668], on: [bigCrook, 31] }),
];

const bellSurface = polished(bell, reflections);

export default {
  outline: 1.05,
  head: [
    "The mellophone, drawn (../art.ts): drawn by hand over Yamaha Corporation's photo of the YMP-204MS mellophone (Wikimedia Commons, CC BY-SA 4.0), and like it under",
    "CC BY-SA 4.0. Written by scripts/drawings/build.mjs from scripts/drawings/mellophone.mjs, which says how the instrument's built: change it there.",
  ],
  width: 1280,
  height: 731,
  scale: 0.2578125,
  box: [-240.48, -85.33, 1411.88, 762.03],
  marks: VALVES.map((x, n) => ({ key: `valve${n + 1}`, n: n + 1, at: [x, 275.5], to: [[490.67, 577, 662.33][n], 177.15] })),
  notes: [{ at: [-3.39, 386.5], text: ["mouthpiece"], anchor: "end" }, { at: [1275, 348], text: ["bell"], anchor: "start" }],
  groups: [
    ["Farthest: the bell's branch where it's narrow, behind everything: the arc at the right, the arc at the left.", [taper(rightArc, [[0, 40], [1, 37]]), tube(leftArc, 32)]],
    ["The bell, its rim, and its branch: round the big bend at the left and along the bottom, narrowing; their ferrules.", [
      bellSurface, rim,
      taper(branch, [[0, 56], [0.31, 57], [0.43, 52.5], [0.615, 49], [0.73, 45.5], [0.9, 41], [1, 40]]),
      rect(293, 312.5, 330, 370.5), ferrule([620, 682], [646, 682], 43),
    ]],
    ["The ring before the 1st valve, on its arm.", ring],
    ["The 1st valve's slide.", first],
    ["The valves: casings, the knuckles between them, their bottom caps, top caps, stems and buttons.", [knuckles, valves, bottomCaps]],
    ["The 3rd valve's slide, folded twice, and the lyre holder on it.", [third, lyreHolder]],
    ["The two prongs behind the tuning slide.", prongs],
    ["The water key on the branch.", keys[1]],
    ["Nearest: the leadpipe, its turn, and the main tuning slide into the 3rd valve; the receiver.", [main, receiver]],
    ["The 2nd valve's slide, towards the viewer.", second],
    ["The mouthpiece.", mouthpiece({ y: 386.5, rim: [14, 40, 33.5], cup: [40, 77, 26.5, 12], stem: [77, 119, 11.5], rings: [[93, 102, 15], [112, 119, 13.5]], shank: [119, 176, 15] })],
    ["The water keys on the leadpipe's turn and on the 3rd slide; the finger hook.", [keys[0], keys[2], taper(through([[739,345],[723,347],[710,344],[698,347],[690,359],[689,373],[695,387],[707,400],[718,410],[728,429]]),[[0,5],[.4,6],[.81,6],[1,8]]),
      ["shape","M718 410Q728 415 731 427L730 435Q723 428 718 419Z",.64]]],
  ],
};
