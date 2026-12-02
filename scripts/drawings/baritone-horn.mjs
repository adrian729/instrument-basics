// The baritone horn (Yamaha YBH-301: three piston valves, bell up), seen from the front: the side the valve
// slides are on. Bell at the top right, mouthpiece at the right, valves at the upper left (1st nearest the bell).
//
// How it's built (Yamaha's owner's manual for alto horn, baritone, euphonium and tuba, page 4, names the parts;
// a used one's listing photos show the valves and slides close up):
//  - The air's way: mouthpiece -> receiver -> leadpipe, which crosses in front of the bell and bends down to the
//    left, turning away behind the 1st valve -> valves 1, 2, 3 -> out of the back of valve 3 to the left, down
//    (behind the 3rd slide's right leg, moving right as it goes) -> the MAIN TUNING SLIDE: the wide U at the
//    bottom, in front, with the water key on its crook -> up its right leg -> a small arch over to the left,
//    behind the 1st slide -> down again behind the tuning slide's left leg (only a sliver of it shows) -> a
//    second, wider crook behind the tuning slide's -> up the right side, next to the bell's stack and partly
//    behind it -> the big arch behind the valves, right to left (a guard strip along its outside) -> down the
//    left side (behind the 3rd slide's left leg) -> the bottom bow (guard strip) -> the stack -> the bell.
//    So the cone winds inwards twice: two arches at the top, two crooks at the bottom, each inside the last.
//  - 1st valve slide: the U in front of valve 1. Its right leg's top bends left into the casing (a round end),
//    its left leg's top is a short elbow turned right into the casing (a round end too).
//  - 2nd valve slide: the short U in front of valve 2, a knob on its crook to pull it by, a round stay between
//    its legs. Right leg's top turns into the casing (a dome); left leg's top bends right, behind the right leg.
//  - 3rd valve slide: the long U at the far left. Left leg's top arches right into the side of valve 3's casing
//    (a round end); right leg's top turns into the casing (a dome). The lyre holder is on its right leg.
//  - The bell is seen from a little below its rim: the rim's an ellipse, the flare's outside fills it.
//  - Stays: between each slide's legs; from the 1st slide and from the inner branches to the bell's stack (a round
//    foot on the stack); a round foot on the stack behind the leadpipe.
import { aside, bent, crook, flare, gauge, line, oval, piston, polished, rect, rings, run, stay, through, turned, waterKey, flat } from "./lib.mjs";
import { mouthpieceBowl, lyreSocket, roundBranch, roundDome as domed, sleeve as ferrule, roundTaper as taper } from "./brass/surfaces.mjs";
import reflections from "./brass/reflections/baritone-horn.mjs";

// ---- The cone, behind everything --------------------------------------------------------------------------

// From the tuning slide's right leg: up, the small arch, down behind the tuning slide's left leg, the second
// crook, up the right side as far as its ferrule. Its edges (the left half of the crook is hidden: mirrored).
const innerLoop = roundBranch(
  [[379, 1262], [379, 1200], [378.5, 1180], [376, 1155], [368, 1128], [360, 1113], [350, 1099.5], [340, 1087], [330, 1077.5], [320, 1070], [310, 1064.5],
    [290, 1055], [270, 1049.5], [250, 1047], [240, 1046], [220, 1046.5], [200, 1050], [180, 1056], [169.5, 1060], [152, 1070], [135, 1083], [120, 1098],
    [108, 1115], [100, 1135], [95.5, 1160], [94, 1180], [93.5, 1220], [93, 1300], [93.5, 1380], [95, 1440], [98, 1475], [102, 1500], [110, 1520],
    [121, 1540], [135.5, 1560], [145.5, 1570.5], [157, 1580], [165.5, 1585.5], [185.5, 1596], [205.5, 1602.5], [225.5, 1607], [245.5, 1609.5],
    [272, 1611], [300, 1609.5], [320, 1607], [340, 1602.5], [360, 1596], [380, 1585.5], [388.5, 1580], [400, 1570.5], [410, 1560], [420, 1547],
    [424.5, 1540], [435, 1520], [442, 1500], [446, 1480], [447.5, 1460], [448, 1420], [448, 1300], [448.5, 1240], [448.5, 1200]],
  [[335, 1262], [335, 1200], [334.5, 1180], [331, 1152], [322, 1131], [310, 1118.5], [295, 1105], [275, 1094], [250, 1088.5], [240, 1087.5],
    [220, 1088], [200, 1092], [180, 1100.5], [168, 1110], [157.5, 1120], [150, 1132], [145, 1150], [142.5, 1180], [142, 1220], [142, 1300],
    [142.5, 1380], [143.5, 1440], [147, 1475], [153, 1500], [165, 1523.5], [180, 1538], [200, 1550], [220, 1557], [246, 1562.5], [270, 1564.5],
    [300, 1562], [325, 1556], [350, 1548], [372, 1538], [378, 1528], [387, 1512], [394, 1495], [398, 1475], [399.5, 1440], [399.5, 1300],
    [399.5, 1240], [399.5, 1200]],
);
// From that ferrule: up beside the stack (its right half behind it), the big arch behind the valves, down the
// left side as far as its ferrule.
const ARCH = [[405, 660], [390, 649.5], [380, 643.5], [370, 638.5], [360, 634], [352, 631], [330, 625], [300, 620], [273.5, 618.5], [250, 618.5],
  [225, 620], [195, 622.5], [160, 629], [120, 640], [100, 652.5], [80, 670], [60, 692], [45, 715], [33, 738]];
const outerLoop = roundBranch(
  [[448.5, 1215], [449, 1180], [451, 1140], [454, 1100], [462, 1060], [472, 1020], [476, 1000], [480, 960], [480, 920], [481, 860], [480.5, 820],
    [478, 780], [470, 745], [455, 712], [435, 685], [418, 670], ...ARCH, [24, 764], [18, 790], [14, 820], [12.5, 860], [12, 900], [11.5, 1000],
    [10.5, 1100], [9.5, 1210]],
  [[399.5, 1215], [399, 1180], [399.5, 1160], [400.5, 1140], [402, 1120], [404.5, 1100], [407, 1080], [410.5, 1060], [414, 1040], [418, 1020],
    [421, 1000], [424, 980], [425, 960], [425.5, 940], [424.5, 900], [426, 860], [425.5, 820], [425, 800], [422, 780], [413, 765], [403, 745],
    [392, 725], [380, 707.5], [370, 698.5], [360, 692], [352, 687.5], [330, 679], [300, 672], [273.5, 669.5], [250, 669.5], [225, 672],
    [195, 675.5], [165, 683], [140, 695], [120, 712], [108, 727], [100, 740.5], [96, 747], [92, 754.5], [88, 764], [84, 776], [81, 792],
    [79, 815], [78, 860], [77.5, 900], [77.5, 1000], [77, 1100], [77.5, 1160], [78, 1210]],
);
const archGuard = line(aside(through(ARCH), -8)); // (the guard strip along the arch's outside: its inner edge)

// The bell: the left side from its ferrule, the bottom bow, the stack, the flare; its rim an ellipse.
const GUARD = [[27, 1600], [36, 1620], [46.5, 1640], [59, 1660], [75.5, 1680], [94.5, 1700], [119, 1720], [150, 1739], [189.5, 1755], [200, 1758],
  [250, 1767.5], [286, 1770.5], [300, 1770.5], [350, 1768], [400, 1757], [438, 1740], [450, 1732.5], [468, 1720], [491, 1700], [508.5, 1680],
  [522.5, 1660], [533.5, 1640], [541.5, 1620], [545, 1603]];
const { bell, rim } = flare({
  upper: [[78, 1200], [77.8, 1260], [78, 1300], [79, 1340], [80.5, 1380], [81.5, 1440], [82, 1500], [84, 1520], [87.5, 1540], [93.5, 1560],
    [102, 1580], [113.5, 1600], [128.5, 1620], [140, 1632], [149.5, 1640], [165, 1651.5], [181, 1660], [190, 1664.5], [200, 1668], [220, 1673.5], [235, 1676.5], [250, 1678.5],
    [265, 1680.5], [286, 1681], [300, 1680.5], [320, 1679], [335, 1677], [350, 1674], [365, 1670], [375, 1666], [386.5, 1660], [395, 1655], [400, 1651.5], [414, 1640], [432, 1620], [444.5, 1600], [454, 1580], [460, 1560], [463.5, 1540], [464.5, 1520], [464, 1500],
    [462, 1460], [460, 1420], [458.5, 1380], [457, 1340], [455.5, 1300], [453.5, 1260], [451.5, 1200], [449.8, 1160], [448.1, 1100], [444.8, 1000],
    [440.6, 900], [435.3, 800], [428.5, 700], [422.5, 600], [417.5, 545], [413.5, 500], [409, 450], [403.5, 400], [396.5, 350], [387.5, 300],
    [377, 260], [365, 230], [349.5, 200], [337, 180], [322, 160], [304, 140], [283, 120], [270.5, 110]],
  lower: [[9.5, 1200], [8.5, 1300], [7.5, 1400], [7.5, 1460], [7.5, 1500], [8.5, 1520], [11, 1540], [14.5, 1560], [20, 1580], ...GUARD,
    [551.5, 1580], [556, 1560], [559.5, 1540], [561.5, 1520], [562.5, 1500], [563, 1460], [564.5, 1420], [565.5, 1380], [567, 1340], [568, 1300],
    [569, 1260], [571, 1200], [572.5, 1160], [574, 1100], [577, 1000], [581, 900], [586, 800], [592.5, 700], [600, 600], [603.5, 545], [607.5, 500],
    [612, 450], [617.5, 400], [624, 350], [633, 300], [644, 260], [655, 230], [670.5, 200], [683.5, 180], [698, 160], [716, 140], [738, 120],
    [749.5, 110]],
  rim: { x: 509.5, y: 65, rx: 65, ry: 306.3 }, meet: [-185.5, 315.5], bead: 6, turn: -90,
});

// ---- The valves ------------------------------------------------------------------------------------------

// (the row's seen a little from the right: each valve a touch higher than the one to its left)
const VALVES = [312.3, 234.3, 156.2];
const valves = VALVES.map((x, n) => {
  const up = [-2.5, 0, 2][n];
  return piston({ x, slope: -0.004, wide: 71.5, cap: 580 + up, lid: 590.5 + up, casing: 611 + up, bottom: 909.5, stem: 17.5, button: [511.5 + up, 55.5, 23.5], foot: [892, 1.5] });
});
const knuckles = [rect(188, 646, 202, 673, 3), rect(266, 644, 280, 671, 3), rect(188, 740, 202, 772, 3), rect(266, 738, 280, 770, 3)];
// ---- The tuning slide, and the tube to it from valve 3 ------------------------------------------------------

const mainCrook = through(crook([136.75, 1503], [356.75, 1505], 85.5, 2.35, 16));
const main = run(
  bent([[135, 765.5], [90.5, 765.5, 39.5], [90.5, 930]]),
  through([[90.5, 930], [92, 950], [96, 972], [102, 992], [109, 1014], [116, 1036], [123, 1058], [129.5, 1078], [134, 1092], [136.5, 1105], [136.75, 1130]]),
  "M136.75 1130L136.75 1503", mainCrook, "M356.75 1505L357 1257",
);
const mainWide = gauge(main, [[100, 766, 41], [90.5, 815, 41], [90.5, 823, 42.5], [90.5, 850, 42.5], [90.5, 853, 41], [109, 1014, 41], [136.75, 1130, 42], [136.75, 1470, 42],
  [136.75, 1500, 42.5], [140, 1525, 41.5], [246.75, 1589, 41.5], [354, 1525, 41.5], [356.75, 1506, 41.5], [356.75, 1504, 47.5], [357, 1258, 47]]);
const key = waterKey({
  cup: [165.5, 1600, 122, 24, 19],
  lever: through([[156, 1607], [145, 1602], [130, 1592], [116, 1576], [105, 1555], [96, 1531], [90, 1512], [87.5, 1501]]),
  widths: [[0, 5], [0.3, 7], [0.62, 7.5], [0.86, 10.5], [1, 7]], pivot: [121.5, 1572], on: [mainCrook, 41.5], size: 1.3,
});

// ---- The valve slides ----------------------------------------------------------------------------------------

// 1st: from its right leg's round end at the casing, the bend, down, the crook, up the left leg, its elbow.
const first = run(
  bent([[330.5, 715.5], [383.3, 715.5, 49], [380.3, 1103]]),
  through(crook([380.3, 1103], [279.4, 1103], 41.5, 2.3)),
  bent([[279.4, 1103], [283.3, 781, 19], [302.4, 781]]),
);
const firstWide = gauge(first, [[340, 715.5, 39], [383, 800, 40], [383, 819, 43], [380.5, 1076, 43], [380.3, 1102, 42.5], [330, 1144, 42], [279.4, 1102, 42.5], [279.8, 1075, 42.5],
  [283, 819, 42.5], [283.2, 816, 38], [295, 781, 38]]);

// 2nd: from the dome at its right leg's top, down, the crook, up the left leg, the bend that goes behind the right.
const second = bent([[233.75, 714], [233.75, 908.6, 30.6], [172.5, 908.6, 30.6], [172.5, 781, 19.5], [213.2, 781]]);
const secondWide = gauge(second, [[233.75, 714, 40], [233.75, 749, 40], [233.75, 751, 42], [233.75, 878, 42], [203, 908.6, 40], [172.5, 878, 39.5], [172.5, 819, 39.5],
  [172.5, 816, 38], [200, 781, 38]]);

// 3rd: from the round end at the side of valve 3's casing, the arch, down the left leg, the crook, up the right
// leg to its dome.
const third = run(
  through([[113.5, 719.3], [95.9, 722.9], [73.4, 733.4], [54.1, 750.2], [39.2, 772.1], [29.9, 797.6], [26.8, 825]]),
  "M26.8 825L21.6 1428", through(crook([21.6, 1428], [118.6, 1428], 38.6, 2.2)), "M118.6 1428L123.9 820L124.2 787",
);
const thirdWide = gauge(third, [[113.5, 719.3, 40], [39.2, 772.1, 40.5], [26.8, 816, 40.5], [26.8, 819, 42], [21.8, 1400, 42.5], [70, 1466.6, 41.5], [118.9, 1400, 42.5],
  [123.9, 819, 42.5], [124, 815, 41.5], [124.2, 787, 41.5]]);

// ---- The leadpipe, the receiver, the mouthpiece ----------------------------------------------------------------

// From the inlet on valve 1, behind the first slide, up to the receiver.
const lead = through([[345,781],[359,781],[377,777],[393,760],[401,741],[409, 729], [411.5, 716], [415, 704], [420.5, 692], [428, 676], [436.5, 661], [446, 647], [458, 631.5], [471.5, 617], [486.7, 602.5],
  [503.3, 589.6], [520, 580], [536.7, 573.3], [553.3, 569.2], [570, 567.3], [598, 567.3]]);
const leadWide = gauge(lead, [[345,781,36],[359,781,38],[393,760,32],[401,741,35],[409, 729, 41.5], [420.5, 692, 39.5], [458, 631.5, 36.5], [520, 580, 35], [598, 567.3, 35.5]]);

// (the receiver and the mouthpiece lie along one line, drooping a little to the right: made level, then turned.
// The mouthpiece points a little away, so its rim shows as a thick ring seen from behind.)
const END = [598, 567.5], droop = (part) => [part[0], turned(part[1], 2.1, END), ...part.slice(2)];
const Y = 567.5;
const receiver = flat([
  rect(592, Y - 20.5, 603, Y + 20.5, 2), ferrule([602, Y], [709, Y], 39), rect(708, Y - 22.75, 716, Y + 22.75, 2),
  ["shape", `M716 ${Y - 23}H730C740 ${Y - 23} 746.5 ${Y - 12} 746.5 ${Y}C746.5 ${Y + 12} 740 ${Y + 23} 730 ${Y + 23}H716Z`],
]).map(droop);
const piece = flat([
  rect(744, Y - 17, 771, Y + 17), rect(769, Y - 19.5, 780.5, Y + 19.5, 3), rect(780, Y - 15, 790.5, Y + 15), rect(790, Y - 20, 802, Y + 20, 3),
  mouthpieceBowl(Y, 800, 858, 898.5, 54, 18.5),
]).map(droop);

// ---- Stays and small parts ----------------------------------------------------------------------------------

const stackFoot = oval(463.5, 985, 13.5, 25); // (the round foot on the stack of the stay from the 1st slide)
const leadFoot = oval(583, 580, 4.5, 45); // (and the one behind the leadpipe, seen edge on)
const stays = {
  third: stay([47, 1085], [100.5, 1085], { wide: [9, 18], feet: [[24, 20], [26, 4]], barrel: true }),
  thirdBack: stay([80, 1405], [98.5, 1405], { wide: [8, 14], feet: [[20, 11], 0] }),
  first: stay([304, 945], [361, 945], { wide: [9, 19], feet: [[24, 20], [23.5, 5]], barrel: true }),
  firstToStack: stay([404, 985], [456, 985], { wide: [8, 18], feet: [[25, 4], 0], barrel: true }),
  second: stay([192, 842], [213, 842], { wide: [7, 17], feet: [[16, 10], 0] }),
  mainBack: stay([380.5, 1360], [401, 1360], { wide: [8, 13], feet: [0, [24, 22]] }),
  backToStack: stay([440, 1407], [459.5, 1407], { wide: [8, 13], feet: [[21, 14], 0] }),
};
// (two more stays run back from the front tubes: only a foot of each shows, edge on, beside the tube in front)
const feet = [line("M46.5 1178C66 1186 66 1224 46.5 1232"), line("M143.5 1257C155.5 1263 155.5 1295 143.5 1301")];
const bead = oval(354, 1168.5, 4.5); // (the drop of solder where the 1st slide's crook rests on the tube behind)
const lyre = lyreSocket(68,908,43,49);
const knob = [oval(193.5, 907, 9), line("M193.5 901V913", 0.6)];

const bellSurface = polished(bell, reflections);

export default {
  outline: 1.05,
  head: ["The baritone horn, drawn (../art.ts): drawn by hand over Yamaha Corporation's photo of the YBH-301 baritone horn (Wikimedia Commons, CC BY-SA 4.0), and like it under",
    "CC BY-SA 4.0. Written by scripts/drawings/build.mjs from scripts/drawings/baritone-horn.mjs, which says how the instrument's built: change it there."],
  width: 900, height: 1772, scale: 0.317, box: [-292, -12, 950, 1786],
  marks: VALVES.map((x, n) => ({ key: `valve${n + 1}`, n: n + 1, at: [x + 0.4, 517.5 + [-2.5, 0, 2][n]], to: [x + 0.4, 438] })),
  notes: [
    { at: [850, 672], text: ["mouthpiece"] }, { at: [836, 62], text: ["bell"], anchor: "start" },
    { at: [-26, 1250], text: ["3rd valve slide"], anchor: "end", to: [23, 1250] },
    { at: [640, 1010], text: ["1st valve slide"], anchor: "start", to: [403, 1010] },
    { at: [640, 1420], text: ["main tuning slide"], anchor: "start", to: [381, 1420] },
  ],
  groups: [
    ["Farthest: the cone's inner loop (the small arch, the second crook) and its outer loop (up beside the stack, the big arch behind the valves and its guard, down the left side); their ferrules.",
      [innerLoop, outerLoop, archGuard, ferrule([424, 1182], [424, 1229], 54), ferrule([452.5, 872], [452.5, 921], 58)]],
    ["The bell: the left side, the bottom bow, the stack, the flare, the rim; the ferrules on the left side and on the stack; the bottom bow's guard.",
      [bellSurface, rim, ferrule([43.5, 1165], [43.5, 1243], 72), ferrule([511.6, 1170], [511.9, 1251], 123.5), line(aside(through(GUARD), -4.5)), line("M27 1600H31.5M545 1603H540.5")]],
    ["The stays' round feet on the stack.", [stackFoot, leadFoot]],
    ["From valve 3 down to the main tuning slide, the slide, its water key; the stays from it and from the inner loop.",
      [taper(main, mainWide), rings([[90.5, 822], [90.5, 851]], 42.5, 90), rings([[136.75, 1210], [136.75, 1471], [136.75, 1500]], 42.5, 90), rings([[356.9, 1475], [356.75, 1505]], 47.5, 90), key, stays.mainBack, stays.backToStack]],
    ["The valves: the knuckles between them, casings, bottom caps, top caps, stems and buttons.", [knuckles, valves]],
    ["The leadpipe.", [taper(lead, leadWide), ["line","M347 763Q354 780 349 798M390 734Q401 752 417 748",.51]]],
    ["The 1st valve's slide, the stay between its legs and the one to the stack.",
      [bead, domed(first, firstWide, true), rings([[383, 818], [380.6, 1075], [380.3, 1104]], 43, 90), rings([[283.2, 818], [279.8, 1074], [279.4, 1103]], 42.5, 90), stays.first, stays.firstToStack]],
    ["The 2nd valve's slide: its knob, the stay between its legs.",
      [domed(second, secondWide), rings([[233.75, 750], [233.75, 864], [233.75, 878]], 42, 90), rings([[172.5, 818], [172.5, 864], [172.5, 878]], 39.5, 90), knob, stays.second]],
    ["The 3rd valve's slide, its stays, the lyre holder and its screw.",
      [domed(third, thirdWide, true), rings([[26.8, 817], [21.8, 1397], [21.6, 1427]], 42.5, 90), rings([[123.9, 817], [118.9, 1399], [118.6, 1429]], 42.5, 90), stays.third, stays.thirdBack, feet, lyre]],
    ["The receiver and the mouthpiece.", [receiver, piece]],
  ],
};
