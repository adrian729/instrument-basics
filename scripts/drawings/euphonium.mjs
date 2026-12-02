// The euphonium: Yamaha's YEP-621, from its maker's photo (Wikimedia Commons, CC BY-SA 4.0), 1062 by 1798 here, the
// photo's own size. Stood up as it's held: the bell up, the mouthpiece to the right, three valves' buttons at the
// top, the 4th valve at the left side, slanting. The parts' names are Yamaha's (its alto horn, baritone, euphonium
// and tuba owner's manual, "Nomenclature"). Other views used to understand it: a used YEP-621S's listing photos
// (Reverb, search "YEP-621"), front, back and close.
//
// How it's built:
//   - The air's way. Mouthpiece, receiver, leadpipe: to the left across the front of the bell, down, and into the
//     right side of the 1st valve's casing, behind the 1st valve's slide. Through the valves, 1 to 2 to 3, and on
//     (out of sight) to the 4th valve: a piston like the others but lying on its side, slanting down to the right
//     behind the 3rd valve's slide, its button at the far left for the left index finger. Out of the 4th valve's
//     underside into the MAIN TUNING SLIDE: a wide U at the bottom, in front, its water key under its bow; up its
//     right leg and straight on up, behind the 1st valve's slide; over the big arch at the top; down the left
//     side; round the big bottom bow; up the bell's stack. From the main tuning slide on it's one cone.
//   - The 4th valve's tubing (as long as a third of the instrument): out of the casing's top side, behind the 3rd
//     slide's right leg; an S-bend to the left; up between the 3rd slide's legs (a short sleeve on it); over an
//     arch behind the three valves, just under their caps; down behind the 1st valve's slide, with a jog to the
//     left; the 4th VALVE SLIDE, a U right behind the main tuning slide's and a little longer, so only a strip of
//     its right leg and the underside of its bow show; and up its left leg (hidden) into the casing.
//   - Tube sizes tell them apart: the valve slides are 43 across, the 4th valve's tubing 45, the main tuning
//     slide's outer legs 60, the cone 58 where it leaves them and 83 by the top of the left side.
//   - What's in front. Farthest: the cone's loop (left side, arch, right side: the right side goes behind the
//     bell's edge) and the bell with its bottom bow. Then the 4th valve's tubing. Then the main tuning slide and
//     the 4th valve's casing. Then the leadpipe. Then the three valves. Nearest: the three valve slides, which
//     hang down in front of the casings.
//   - The valve slides. 1st: a U in front of valve 1; its right leg's top bends left into the casing (a round
//     end), its left leg's top is an elbow into the casing seen end on (a dome). 2nd: short, pointing at the
//     camera: the right leg's top a dome, the left leg's top a small elbow turned right; a pull ring under its
//     bow. 3rd: a long U at the left; its left leg's top arches over to the right into the casing (a round end
//     with a collar), its right leg's top a dome; a lyre holder (a block with a thumb screw) on its right leg.
//   - Ferrules (wide bands with rings) where the bottom bow joins the left side and the stack. A guard (a plate of
//     brass) over the outside of the bottom bow: its edge and a ridge show as two lines. Stays between the tubes,
//     most of them a barrel on two flanges; two long braces across the bottom, one between the main tuning
//     slide's legs, one between the 4th valve slide's.
//   - The valves' top caps are a flat lid on a knurled band; the buttons are discs on thin stems.
//   - Silver bands (the ends of sleeves): one on the cone's right side and one on the 4th valve's tubing, both
//     just right of the 1st valve, and one on the 4th valve's tubing between the 3rd slide's legs.
//   - Not drawn: a guard strip along the outside of the left side and the arch (it stands 4 pixels off the tube,
//     from 1062 up: thinner than the outline at the page's size).
import { P, bent, box, crook, flare, gauge, line, oval, piston, polished, rect, rings, run, stay, through, turned, waterKey, flat } from "./lib.mjs";
import { mouthpieceBowl, lyreSocket, wireRing, roundTube as tube, roundBranch, roundDome as domed, sleeve as ferrule, roundTaper as taper } from "./brass/surfaces.mjs";
import reflections from "./brass/reflections/euphonium.mjs";

// ---- Farthest: the cone's loop ----------------------------------------------------------------------------------
// From the ferrule on the left side up, over the arch, and down the right side to behind the 1st valve's slide,
// where the main tuning slide's right leg takes over. By its two edges; the right side's outer edge is behind the
// bell's. (Between 640 and 760 its edges are a few pixels from the 4th valve's tubing's and the bell's: there
// they're tucked behind those, or the three lines would run into one at the page's size.)
const loop = roundBranch(
  [[57, 1395], [59, 1350], [60, 1300], [61, 1250], [62, 1200], [61, 1100], [60, 1000], [61, 900], [62, 800], [63, 700], [64, 600], [65, 500], [66, 450],
    [74, 400], [90, 360], [110, 330], [135, 300], [159, 280], [180, 266], [200, 255], [225, 249], [250, 246], [275, 243], [300, 241], [325, 243], [350, 247],
    [375, 254], [400, 264], [420, 275], [440, 289], [455, 301], [472, 318], [490, 345], [505, 385], [516, 430], [523, 480], [527, 540], [529, 600],
    [532, 650], [537, 700], [541, 750], [536, 770], [526, 790], [522, 810], [518, 900], [513, 1000], [509, 1095]],
  [[160, 1395], [157, 1300], [156, 1200], [155, 1150], [154, 1000], [153, 900], [153, 800], [150, 700], [149, 600], [149, 500], [149, 450], [161, 400],
    [187, 360], [228, 330], [250, 320], [275, 313], [300, 310], [325, 311], [350, 316], [375, 326], [400, 340], [420, 354], [440, 376], [455, 402],
    [462, 420], [468, 440], [471, 460], [471.5, 600], [472, 640], [476, 662], [476, 700], [468, 740], [463, 800], [458, 900], [453.5, 1000], [449.5, 1095]],
);

// ---- The bell: the left side below its ferrule, the bottom bow, the stack, the flare ----------------------------
// Seen from a little below its rim. The stack's left edge is hidden from 330 to 790: there it's the right edge's
// mirror (the stack's middle is at 645).
const OUTER = [[102, 1650], [118, 1680], [134, 1700], [157, 1720], [187, 1740], [230, 1760], [282, 1775], [350, 1785], [400, 1786.5], [450, 1783], [495, 1775],
  [540, 1760], [581, 1740], [611, 1720], [634, 1700], [652, 1680], [670, 1650]];
const { bell, rim } = flare({
  upper: [[160, 1395], [161, 1440], [158, 1470], [161, 1500], [167, 1530], [180, 1560], [203, 1590], [240, 1620], [250, 1626], [300, 1643], [350, 1649],
    [400, 1648], [450, 1639], [500, 1618], [533, 1590], [554, 1560], [566, 1530], [570, 1500], [571, 1470], [566, 1440], [565, 1400], [565, 1350],
    [563, 1300], [561, 1250], [559, 1200], [557, 1150], [555, 1100], [553, 1050], [551, 1000], [547, 900], [543, 850], [539, 800], [535, 750], [530, 700],
    [525, 650], [520, 600], [514, 550], [508, 500], [501, 450], [492, 400], [484, 360], [477, 330], [472, 300], [466, 280], [459, 260], [450, 240],
    [440, 220], [429, 200], [415, 180], [399, 160], [389, 150], [378, 140], [354, 130], [336, 124], [317, 116], [310, 112], [304, 108], [298, 104], [294, 99]],
  lower: [[57, 1395], [56, 1440], [56, 1500], [58, 1530], [64, 1560], [72, 1590], [85, 1620], ...OUTER, [685, 1620], [699, 1590], [706, 1560], [713, 1530],
    [718, 1500], [720, 1470], [722, 1440], [724, 1400], [723, 1350], [725, 1300], [727, 1250], [729, 1200], [732, 1150], [734, 1100], [737, 1050],
    [740, 1000], [745, 900], [747, 850], [751, 800], [756, 750], [760, 700], [765, 650], [770, 600], [776, 550], [782, 500], [789, 450], [798, 400],
    [806, 360], [813, 330], [821, 300], [827, 280], [834, 260], [841, 240], [851, 220], [864, 200], [878, 180], [895, 160], [905, 150], [916, 140],
    [938, 130], [959, 124], [978, 116], [985, 112], [991, 108], [996, 104], [999.5, 99]],
  rim: { x: 646, y: 83, rx: 66.5, ry: 357.5 }, meet: [-272, 438], bead: 7, turn: -90,
});
// The guard over the bottom bow: the plate's edge (it turns out to the bow's edge at each end) and the ridge along it.
const guard = [
  line(through([[107, 1650], [118, 1657], [128, 1661], [140, 1663], [150, 1672], [170, 1690], [195, 1708], [220, 1721], [260, 1737], [300, 1746.5], [350, 1750],
    [400, 1751], [450, 1747], [500, 1734.5], [540, 1717], [570, 1695], [590, 1680], [602, 1667], [625, 1661], [640, 1655], [655, 1645], [668, 1632], [676, 1618]])),
  line(through([[107, 1671], [115, 1680], [130, 1697], [150, 1713], [165, 1722], [190, 1733], [220, 1746.5], [260, 1760], [300, 1770], [350, 1776.5], [400, 1778],
    [450, 1774], [500, 1763.5], [540, 1749.5], [565, 1733], [590, 1715], [620, 1695], [640, 1678], [655, 1663], [668, 1649]]), 0.6),
];
const ferrules = [
  ferrule([108.5, 1381], [108.5, 1457], 106), rings([[108.5, 1410], [108.5, 1428]], 106, 90, 0.6),
  ferrule([644.5, 1385], [644.5, 1460], 161), rings([[644.5, 1410], [644.5, 1431]], 161, 90, 0.6),
];
// The flanges on the stack that the stays from the 1st valve's slide and the main tuning slide stand on. They're on
// its flank, so only the half that's this side of the stack's edge shows; and the leadpipe's, on the bell's right
// flank, seen from its edge.
const flank = (x, y, out, tall, lean = 1.3) => ["shape", `M${P(x - lean, y - tall)}C${P(x + out * 0.7, y - tall)} ${P(x + out, y - tall * 0.55)} ${P(x + out, y)}C${P(x + out, y + tall * 0.55)} ${P(x + out * 0.7, y + tall)} ${P(x + lean, y + tall)}Z`];
const feet = [flank(549.6, 955, 53, 35), flank(561, 1236, 28, 28, 0.6), ["shape", turned(oval(745, 650, 4.5, 46)[1], 6, [745, 650])]];

// ---- The 4th valve's tubing --------------------------------------------------------------------------------------
// The brace between the 4th valve slide's legs (its ends under the slide's legs).
const lowBrace = taper("M236 1394L440 1396", [[0, 24], [0.19, 24], [0.195, 16], [0.69, 16], [0.695, 23], [1, 23]]);
// The 4th valve slide, by its two edges: its right leg from under the 1st slide's bow down (the sleeve from 1148),
// its bow (its outer edge is what shows, under the main tuning slide's bow), and the start of its left leg.
const fourthSlide = roundBranch(
  [[471.5, 1099], [471.5, 1146], [473.2, 1149], [471.5, 1380], [470, 1430], [466, 1455], [460, 1472], [455, 1483], [447, 1498], [435, 1515], [420, 1530],
    [405, 1540], [385, 1549], [360, 1556], [335, 1560], [310, 1558], [280, 1552], [255, 1543], [235, 1532], [220, 1518], [207, 1500], [198, 1480],
    [192, 1460], [188, 1440], [187, 1420], [187.5, 1390], [188, 1345]],
  [[428.5, 1099], [428.5, 1146], [426.8, 1149], [425, 1250], [425, 1300], [425, 1380], [424, 1425], [416, 1456], [398, 1480], [370, 1494], [329, 1499],
    [288, 1494], [260, 1480], [242, 1456], [234, 1425], [233, 1345]],
);
// From the slide's right leg up behind the 1st valve's slide (the jog), over the arch behind the valves, and down
// between the 3rd slide's legs to the sleeve's end there.
const fourthTube = through([[450, 1102], [447, 1000], [445, 950], [446, 900], [447.5, 870], [450, 848], [455, 828], [462, 810], [468, 797], [478, 783],
  [492, 768], [497, 745], [496, 700], [494, 675], [487, 655], [474, 638], [458, 629], [440, 627], [405, 620], [365, 614.5], [324, 614], [284, 618],
  [255, 623], [236, 632], [220, 648], [210, 670], [207, 695], [206, 740], [203, 760], [187, 782], [183, 800], [181, 830], [180.3, 850]]);
// And on, the S-bend into the 4th valve's casing: it comes forward as it bends, so it shows wider; by its two
// edges (the right one behind the 3rd slide's leg down to 935).
const fourthBend = roundBranch(
  [[157.8, 848], [157.5, 880], [158, 900], [160, 915], [166, 930], [175, 945], [187, 958], [197, 967], [203, 975], [215, 990], [224, 1005], [226, 1030], [226, 1058]],
  [[202.8, 848], [203, 880], [206, 895], [216, 908], [232, 920], [249, 935], [258, 955], [266, 980], [270, 1000], [271, 1030], [271, 1058]],
);

// ---- The main tuning slide ----------------------------------------------------------------------------------------
const mainBrace = taper("M240 1346.5L452 1347.5", [[0, 25], [0.16, 25], [0.165, 17], [0.775, 17], [0.78, 25], [1, 25]]);
const stackStayLow = taper("M495 1277L564 1277", [[0, 9], [0.74, 9], [0.78, 15], [1, 15]]);
// Its left leg: the tube out of the 4th valve, and the outer leg (only a strip of it shows, left of the 3rd slide).
const mainLeft = [taper(through([[238, 1070], [225, 1096], [216.5, 1120], [214.5, 1146]]), [[0, 50], [1, 50]]), taper("M216 1143L215.2 1332", [[0, 58], [1, 58]])];
// Its right leg (the cone's start) and the band at its end.
const mainRight = [taper("M479.6 1094L478.4 1336", [[0, 59.5], [1, 60]]), ferrule([479.4, 1332], [479, 1370], 62)];
// (the bow goes first: its ends are under the left leg's sleeve and the right leg's band)
// Its bow, by its two edges (the outer one from the left leg round to the right).
const BOW_OUT = [[186.5, 1322], [187, 1390], [188.5, 1415], [192, 1432], [198, 1446], [206, 1457], [216, 1468], [228, 1478], [245, 1488], [262, 1495], [280, 1500],
  [300, 1503], [330, 1505], [350, 1506], [380, 1505], [400, 1503], [420, 1499], [440, 1491], [452, 1483], [462, 1475], [476, 1462], [488, 1445],
  [497, 1420], [501, 1395], [502.5, 1364]];
const BOW_IN = [[235.5, 1322], [234, 1372], [233, 1388], [238, 1405], [245, 1420], [255, 1435], [268, 1447], [283, 1456], [300, 1462], [330, 1466], [350, 1466.5],
  [365, 1466], [390, 1462], [410, 1455], [425, 1447], [440, 1430], [447, 1410], [451, 1390], [452.5, 1364]];
const mainBow = roundBranch(BOW_OUT, BOW_IN);
const bowMiddle = through(BOW_OUT.slice(1, -1).map(([x, y], i, all) => {
  const t = i / (all.length - 1), [ix, iy] = BOW_IN[Math.round(1 + t * (BOW_IN.length - 3))];
  return [(x + ix) / 2, (y + iy) / 2];
}));
const key = waterKey({
  cup: [229, 1483, 127, 14, 22],
  lever: through([[236, 1492], [250, 1508], [265, 1520], [285, 1532], [305, 1542], [322, 1550], [337, 1555]]),
  widths: [[0, 5], [0.3, 7], [0.6, 7.5], [0.86, 10], [1, 6]], pivot: [265.5, 1520], on: [bowMiddle, 40], size: 1.3,
});

// ---- The 4th valve -------------------------------------------------------------------------------------------------
// Its middle line (the casing shows wider towards its bottom cap, which is nearer the camera).
const V4 = (x) => 1035.6 + 0.56 * (x - 140), SLANT = (Math.atan(0.56) * 180) / Math.PI;
const capPoint = (along, across) => {
  const angle = Math.atan(.56), c = Math.cos(angle), s = Math.sin(angle);
  return P(330 + along*c - across*s, V4(330) + along*s + across*c);
};
const fourth = [
  taper(`M92 ${V4(92)}L318 ${V4(318)}`, [[0, 54], [1, 68.5]]),
  box(86, V4(86), 16, 60, SLANT),
  ["shape", `M${capPoint(-10,-33)}Q${capPoint(0,-37)} ${capPoint(6,-35)}Q${capPoint(14,-32)} ${capPoint(14,0)}Q${capPoint(14,31)} ${capPoint(6,35)}Q${capPoint(-2,37)} ${capPoint(-10,32)}Q${capPoint(-6,0)} ${capPoint(-10,-33)}Z`, .85],
  ["shade", `M${capPoint(5,-33)}Q${capPoint(14,-30)} ${capPoint(13,2)}Q${capPoint(13,30)} ${capPoint(6,33)}Q${capPoint(11,3)} ${capPoint(5,-33)}Z`, .46],
  [-27,-20,-12,-4,4,12,20,27].map(y => line(`M${capPoint(-7,y+1)}L${capPoint(3,y-1)}`,.31)),
  ["tube", "M36 965.5L81 992.5", 12],
  ["shape", turned(rect(3, 949.5, 59, 976.5, 7)[1], SLANT + 93, [31, 963])],
  ["shade", turned(rect(6, 952, 56, 959, 3)[1], SLANT + 93, [31, 963]), .37],
  ["shape", turned(oval(31, 970, 26, 7)[1], SLANT + 93, [31, 963]), .5],
];

// ---- The leadpipe ---------------------------------------------------------------------------------------------------
const lead = through([[432, 751], [470, 751], [500, 750], [520, 747], [540, 742], [560, 733], [580, 722.5], [600, 711], [620, 699.5], [640, 687.5], [660, 676],
  [680, 666], [700, 658], [720, 652], [740, 649.5], [760, 648.5], [798, 649.5]]);
const leadWide = gauge(lead, [[432, 751, 38], [520, 747, 39], [600, 711, 41], [680, 666, 40], [760, 648.5, 37], [798, 649.5, 36.5]]);

// ---- The valves -----------------------------------------------------------------------------------------------------
const VALVES = [[406, 71, 579, 507], [324, 71, 578, 504], [244, 70, 580, 507]]; // (middle, casing's width, cap's top, button's top)
const valves = VALVES.map(([x, wide, cap, top]) => piston({ x, wide, cap, lid: 587, casing: 606, bottom: 898, stem: 17, button: [top, 56, 27.5], foot: [879, 4] }));
const knuckles = [rect(277, 647, 290, 662, 3), rect(358, 647, 372, 662, 3), rect(277, 728, 290, 752, 3), rect(358, 748, 372, 768, 3)];

// ---- The valve slides -----------------------------------------------------------------------------------------------
const first = run(
  through([[417, 717.5], [440, 717.5], [455, 720.5], [471, 728.5], [484, 740], [495, 755], [502, 771], [505.5, 790], [506, 810]]),
  "M506 810L506.5 1040", through(crook([506.5, 1040], [392.5, 1040], 46.5, 2.3)), "M392.5 1040L394 771.5",
);
const firstWide = gauge(first, [[417, 717.5, 40.5], [502, 771, 41], [506, 808, 41], [506, 811, 43], [506.4, 1038, 43], [506.5, 1041, 42], [449.5, 1086.5, 41.5],
  [392.5, 1041, 42], [392.5, 1038, 43], [393.8, 811, 43], [393.8, 808, 41.5], [394, 771.5, 41.5]]);

const second = run("M344.5 717L344 854", through(crook([344, 854], [281, 854], 34, 2.2)), bent([[281, 854], [281, 765, 20], [325, 765]]));
const secondWide = gauge(second, [[344.5, 717, 40], [344.4, 748, 40], [344.4, 751, 42], [344, 853, 42], [312.5, 888, 40], [281, 853, 38], [281, 808, 38],
  [281, 804, 37], [283, 778, 36], [325, 765, 31]]);
const ring = [rect(306, 899, 319, 913, 2), wireRing(312.5,940,28.25,28.25,6.2)];

const third = run(
  through([[210, 716], [195, 715], [178, 716], [163, 720], [150, 727], [138, 738], [129, 752], [123, 768], [120.5, 785], [119.5, 809]]),
  "M119.5 809L114 1310", through(crook([114, 1310], [224.5, 1310], 56, 2.2)), "M224.5 1310L230.5 771.5",
);
const thirdWide = gauge(third, [[210, 716, 40], [120.5, 785, 40.5], [119.5, 807, 41], [119.5, 810, 43], [114, 1308, 43], [114, 1311, 42], [169, 1366, 41],
  [224.5, 1311, 42], [224.5, 1308, 43], [230, 811, 43], [230, 808, 41], [230.5, 771.5, 41]]);
const lyre = lyreSocket(184,854,43,47);

const stays = {
  first: stay([414.5, 906], [484.5, 906], { wide: [9, 17], feet: [[25, 13], [25, 11]], barrel: true }),
  firstToStack: [stay([527.5, 955], [540, 955], { wide: [13, 13], feet: [[15, 4], 0] })[0], taper("M527.5 955L593 955", [[0, 13], [0.42, 8], [0.46, 12.5], [1, 12.5]])],
  third: stay([137.5, 1060], [205, 1060], { wide: [8, 18], feet: [[23, 14], [23, 13]], barrel: true }),
  mainToStack: [stay([508.5, 1236], [520, 1236], { wide: [14, 14], feet: [[22, 5], 0] })[0], taper("M508.5 1236L584 1236", [[0, 14], [0.6, 10], [0.64, 15], [1, 15]])],
  sideToMain: taper("M150 1277L190 1277", [[0, 14], [0.45, 14], [0.5, 19], [1, 19]]),
  thirdToTube: [rect(138, 772, 168, 788, 2), stay([140.5, 860], [158, 860], { wide: [10, 12], feet: [0, [14, 8]] })],
  second: [rect(246.5, 836, 262.5, 846, 2), rect(363.5, 836, 372.5, 846, 2)],
};

// ---- The receiver and the mouthpiece: they droop a little to the right ---------------------------------------------
const END = [798, 649.5], Y = 649.5, droop = (part) => [part[0], turned(part[1], 3.4, END), ...part.slice(2)];
const receiver = flat([
  rect(797, Y - 21.5, 813, Y + 21.5, 2), ferrule([812, Y], [900, Y], 40), rect(899, Y - 20.75, 906, Y + 20.75, 2),
  ["shape", `M905 ${Y - 19.5}H916C924 ${Y - 19.5} 928 ${Y - 10} 928 ${Y}C928 ${Y + 10} 924 ${Y + 19.5} 916 ${Y + 19.5}H905Z`],
]).map(droop);
const piece = flat([
  rect(926, Y - 17.5, 951, Y + 17.5), rect(949, Y - 22.5, 961, Y + 22.5, 3), rect(960, Y - 16.5, 968, Y + 16.5),
  mouthpieceBowl(Y, 966, 1018, 1051, 49.5, 17),
]).map(droop);

const BUTTONS = [406.5, 325, 245];
const bellSurface = polished(bell, reflections);

export default {
  outline: 1.05,
  head: ["The euphonium, drawn (../art.ts): drawn by hand over Yamaha Corporation's photo of the YEP-621 euphonium (Wikimedia Commons, CC BY-SA 4.0), and like it under",
    "CC BY-SA 4.0. Written by scripts/drawings/build.mjs from scripts/drawings/euphonium.mjs, which says how the instrument's built: change it there."],
  width: 1062, height: 1798, scale: 0.312, box: [-300, -12, 1105, 1812],
  marks: [
    ...BUTTONS.map((x, n) => ({ key: `valve${n + 1}`, n: n + 1, at: [x, [514, 511, 514][n]], to: [x, 428] })),
    { key: "valve4", n: 4, at: [26, 960], to: [-14, 872] },
  ],
  notes: [
    { at: [1000, 778], text: ["mouthpiece"] }, { at: [1022, 62], text: ["bell"], anchor: "start" },
    { at: [-54, 866], text: ["4th valve", "left index"], anchor: "end" },
    { at: [-30, 1230], text: ["3rd valve slide"], anchor: "end", to: [112, 1230] },
    { at: [790, 1010], text: ["1st valve slide"], anchor: "start", to: [508, 1010] },
    { at: [790, 1300], text: ["main tuning slide"], anchor: "start", to: [480, 1300] },
  ],
  groups: [
    ["Farthest: the cone's loop, from the ferrule on the left side up, over the arch and down the right side; the silver band on it.", [loop, rings([[500.5, 630], [499.5, 665]], 58, 90)]],
    ["The bell: the left side below its ferrule, the bottom bow, the stack, the flare, the rim; the two ferrules; the bottom bow's guard.", [bellSurface, rim, ferrules, guard]],
    ["The stays' flanges on the stack and on the bell.", [feet]],
    ["The 4th valve's tubing: the brace between its slide's legs; the slide behind the main tuning slide; the tube up behind the 1st slide, over the arch behind the valves, down between the 3rd slide's legs and into the 4th valve.",
      [lowBrace, fourthSlide, rings([[450, 1149], [448.3, 1379], [448.2, 1386]], 46.5, 90), fourthBend, tube(fourthTube, 45),
        rings([[181.8, 812], [180.3, 848]], 45, 90), rings([[248.5, 1004], [248.5, 1030]], 45, 90), rings([[496, 698], [496.6, 720]], 45, 90)]],
    ["The main tuning slide: the brace between its legs and the stay behind it; its two legs, its bow, its water key; the stays from it.",
      [mainBrace, stackStayLow, mainBow, mainLeft, rings([[216, 1143], [215.2, 1326]], 58, 90), mainRight, key, stays.mainToStack, stays.sideToMain]],
    ["The 4th valve: its casing, its caps, its stem and button.", [fourth]],
    ["The leadpipe.", [taper(lead, leadWide)]],
    ["The valves: the knuckles between them, casings, bottom caps, top caps, stems and buttons.", [knuckles, valves]],
    ["The 1st valve's slide, the stay between its legs and the one to the stack.",
      [domed(first, firstWide, true), rings([[506, 810], [506.3, 1000], [506.5, 1040]], 43, 90), rings([[393.8, 810], [392.8, 1000], [392.5, 1040]], 43, 90), stays.first, stays.firstToStack]],
    ["The 2nd valve's slide: its pull ring, the small stays to its neighbours.",
      [ring, domed(second, secondWide), rings([[344.4, 750], [344.1, 838], [344, 848]], 42, 90), rings([[281, 806], [281, 838], [281, 848]], 38, 90), stays.second]],
    ["The 3rd valve's slide, its stays, the lyre holder and its screw.",
      [stays.thirdToTube, domed(third, thirdWide, true), rings([[119.5, 809], [114.4, 1275], [114, 1311]], 43, 90), rings([[230, 810], [224.9, 1275], [224.5, 1311]], 43, 90),
        line("M215.5 697.5V735", 0.6), stays.third, lyre]],
    ["The receiver and the mouthpiece.", [receiver, piece]],
  ],
};
