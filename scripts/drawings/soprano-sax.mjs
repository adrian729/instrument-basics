// The soprano sax: Yamaha's YSS-875EX, from its maker's photo (Wikimedia Commons, CC BY-SA 4.0), 311 by 2000 here:
// the photo's 960 by 4516 scaled by 0.4596, then moved by -70.8, -19.35 (the instrument alone, its mouthpiece on).
// Seen from the front: the side the fingers' pearls are on, the bell down.
//
// How it's built (what's what in the photo, top to bottom):
//   - A straight cone. Mouthpiece (black, the ligature's band round it, its two screws to the left), the cork,
//     the neck (it comes off: the clamp with the maker's plate and the screw to the right holds it), the body,
//     and the bell: only a flare at the end, its rim seen from a little above (the near half of the rim's oval
//     shows whole, the far half only past the bell's sides).
//   - The neck's octave key lies down the front of the neck: its pad at the top, a long arm, the round boss
//     over its hinge (the maker's badge), then two legs astride the neck, the left one swept out to a foot
//     that the body's lever (a ball on an arm, left of the clamp) pushes.
//   - Down the left of the picture (the player's right): the long rods of the side keys and the high F sharp,
//     hung from two posts under the clamp. Their touches are further down: side E (a paddle with a lip at its
//     top), side C and side B flat (two bars), in a column; then high F sharp (a boot-shaped paddle) and the
//     alternate F sharp under it, nearer the body.
//   - At the top of the body, three small cups on the front (the highest notes' pads, each with a pointed arm
//     from the rods at the left) and one seen edge on at the right: the palm F key's, whose arm snakes down the
//     right side to its touch, the lowest of the three palm keys.
//   - The palm keys stand out to the right (the player's left): E flat on top, D behind and below it, reaching
//     furthest out, F lowest. The front F touch (a long oval) is just above the first finger's pearl.
//   - The left hand's stack: cups down the front, and on them the pearls: 1 (B), the small bis pearl, 2, and 3
//     on an arm out to the right. The biggest cup, under 3, is linked by a short rod to the G sharp touch.
//   - The left pinky's table, right of that: G sharp (an oval with a pearl inlay) on top, low B (a small block)
//     under it, low C sharp (a plate with a lip along its outside) beside that, low B flat (a plate, flat on
//     top, round below) at the bottom; a short roller between B and C sharp, a long one above B flat. From the
//     table three rods run down the right side to the low C sharp, B and B flat cups, which face the right and
//     are seen at a slant (tall narrow ovals); a fourth, thinner, ends at a post beside the C sharp key's guard
//     (a wire frame on the body).
//   - The right hand's stack: a cup above (F sharp's), then three big cups with pearls 1, 2, 3.
//   - The right pinky's touches, left of the body under the stack: E flat above, low C below, each with a
//     roller along the edge where they meet (both slanted down to the right). Their cups: E flat's on the
//     front at the right (seen at a slant), low C's big one standing off the left side, with a long pointed arm.
//   - Behind, not seen: the thumb's octave key and rest (dashed where the key is), the thumb hook.
//
// Not drawn: posts, springs, screws and the small link arms between keys; the thinnest rods; the posts' round
// feet on the bell; the bumper felts. At the page's size (0.3) anything under 6 pixels here is thinner than the
// outline.
import { cup, line, loop, oval, pearl, rect, ring, rod, roller, rounded, run, taper, through, tube } from "./lib.mjs";

// The body's two edges (measured: a straight cone), and the rim.
const L = (y) => 120.3 - 0.02942 * (y - 440), R = (y) => 171.3 + 0.03044 * (y - 440);
const RIM = { x: 146.75, y: 1951, rx: 129.75, ry: 27.5 };

const rim = [oval(RIM.x, RIM.y, RIM.rx, RIM.ry), ring(RIM.x, RIM.y - 1, RIM.rx - 6.25, RIM.ry - 5, 0, 0.6)];
// (open along the chord between where its sides meet the rim: the far half of the rim is behind it)
const body = ["open", run(
  through([[48, 1933.4], [57.5, 1930.5], [63.5, 1925], [68.5, 1915], [72.5, 1900], [75.5, 1880], [78, 1850], [80, 1810]]),
  `M${L(440)} 440L${R(440)} 440L213 1810`,
  through([[213, 1810], [215, 1850], [217.5, 1880], [220.5, 1900], [225, 1915], [230.5, 1925], [236.5, 1930.5], [245.5, 1933.3]]),
)];

// The neck, its cork, and the clamp that holds it: the block with the maker's plate, the band under it, the
// screw to the right; the body's octave lever (a ball on an arm) at the left.
const neck = [
  ["shape", "M128 231L122.500 395L170.500 395L163.500 231Z"],
  rect(126.5, 207.5, 166.5, 231),
  oval(88, 410.5, 5.5), tube("M93 410L117 407.500", 7),
  tube("M190 402.500H200", 6), rect(199, 398.3, 230.5, 408.7, 3),
  rounded([[116.5, 398.5], [189.3, 395], [190.3, 408], [181, 409.5], [173, 419.6], [121.3, 419.6], [116.5, 412]], 2),
  rect(121.3, 419.6, 173, 440),
];

const mouthpiece = [
  ["shape", `${run(
    through([[116.5, 97], [117, 90], [119, 60], [120, 40], [121.5, 24], [123.5, 19], [130, 15.2], [140, 14], [150, 15.5], [157, 19.5], [161, 24], [167, 40], [172, 60], [176.5, 90], [177, 97]]),
    "M179.500 160L179 170L175 185L173.500 200L172.500 207.500L121 207.500L119.500 200L118 185L114.500 170L114.500 160",
  )}Z`],
  ["shape", "M115.500 98Q146 93.500 178 100L181 158.500Q147 152.500 114.500 156Z"],
  line(rect(134, 109, 177, 144, 5)[1], 0.6),
  tube("M105 114.500H115.500", 5), tube("M105 155H115", 5),
  cup(93.5, 114.3, 13.5, 10.2), cup(93.8, 155.3, 13, 11.5),
];

// The neck's octave key: one outline (pad, arm, the hinge's ear at the left, the two legs), the boss on it.
const octave = [
  ["shape", `${run(
    through([[161.6, 230], [170, 233.5], [173.6, 242], [172, 250], [169, 256.5], [168.8, 270.5], [170, 287], [173, 298], [180, 311], [183.9, 320], [183.9, 330.6], [181.5, 340], [178.4, 346.3], [179, 354.7], [182.7, 366.7], [186.3, 380], [188.7, 390.8], [189.3, 395]]),
    through([[180.3, 395], [179, 386], [175.4, 373.9], [171.8, 364.3], [168.2, 357.1], [162.2, 354.2]]),
    through([[162.2, 354.2], [155, 361.9], [149, 371.5], [144.2, 380], [136, 387.5], [125, 392.5], [112, 396.5], [100, 399]]),
    through([[100, 399], [94.3, 396.8], [96.1, 394.2], [105.7, 393.4], [117.7, 390.4], [128.5, 384.3], [138.2, 375.9], [144.2, 367.5], [148.4, 358.3], [150.2, 349.9], [149, 341.5], [144.2, 335.4]]),
    through([[144.2, 335.4], [137, 333.6], [131, 330.6], [129.1, 324.6], [131, 319.8], [137, 316.2], [144.2, 311.4], [151.4, 304.2], [156.5, 294.6]]),
    through([[156.5, 294.6], [156, 270], [156.2, 256], [152, 251], [149.6, 242], [153, 233.5], [161.6, 230]]),
  )}Z`],
  ring(162.2, 325, 16.5, 16.5, 0, 0.6),
];

// Down the left: the side E key's arm up to its rod, the rods (from their posts' heads), the posts at their ends.
const leftRods = [
  tube(through([[45, 922], [51, 912], [61, 909], [70, 908.5]]), 8),
  rod([[87, 650], [79.2, 905]], 6), line("M84 650H90"),
  rod([[83.5, 460], [73.8, 915]], 7), oval(73.6, 921, 6.5),
  rod([[108, 461], [101.2, 868]], 9.5), oval(104, 876, 7),
  oval(84.9, 453.5, 7), oval(108.3, 454, 7.5),
];

// The highest notes' cups, each with its arm; the palm F key's cup, edge on.
const topCups = [
  cup(162.7, 466.8, 15), cup(133, 493.2, 12), cup(163, 522.4, 14.7),
  ["shape", "M112 469.500L150 467L169.600 465.300L151 472.500L112 475.500Z"],
  tube("M116 493H124", 5),
  ["shape", "M112 527L150 524.500L170.900 518.200L153 530.500L112 533Z"],
  cup(178.5, 496, 8.5, 15.5, 12),
];

// The left hand's stack: its cups, their arms from the rods, the 3rd finger's arm, the rod to G sharp.
const upperStack = [
  oval(170.5, 663.5, 30.5), oval(168.5, 722.5, 24), oval(169.6, 784.5, 26), oval(169, 866, 36),
  ["shape", "M110 660L140 659.500L150 662.500L140 665.500L110 665Z"],
  ["shape", "M112.500 778L150 778.500L165.400 781.500L150 785L112.500 785Z"],
  ["shape", "M91 858L165 859.500L193.700 864.400L165 866.500L91 864.500Z"],
  tube("M91 818.500H192", 6.5),
  tube("M205 857H233", 8),
];

// The palm keys: D's arm and blade (behind), E flat's arm, F's arm all the way from its cup, then the blades
// of E flat and F. The front F key: its arm from the left, its touch.
const palm = [
  rounded([[203, 634.5], [220.5, 640.8], [233.1, 644.8], [247, 646], [253, 669], [244.6, 662.5], [233.1, 657.4], [221.6, 655.1], [203, 655.7]], 2),
  loop([[258, 662], [265.8, 655.1], [270.9, 663.1], [277.8, 678], [282.4, 691.7], [284.1, 704.3], [282.9, 712.4], [277.8, 717.2], [272.6, 713.5], [268.6, 700.9], [264, 686], [259, 676]]),
  tube("M214 603L232 620", 7),
  tube(through([[184, 487], [190, 505], [194.5, 530], [198.5, 555], [201, 569], [210, 584.6], [216, 595], [215.6, 602.3], [211.3, 611], [205.6, 622], [201.6, 633.3], [200.5, 646], [202.7, 658.5], [208.5, 670.5], [216, 681.5], [224.5, 690.6], [233, 696.3], [239, 699.5]]), 7),
  loop([[228, 616.7], [240, 617.9], [248, 620.1], [254.9, 633.3], [260.6, 649.4], [266.3, 665.4], [269.2, 675.7], [268, 680.9], [262.9, 682.6], [258.3, 675.7], [252.6, 663.1], [246.8, 649.4], [242.8, 635.6], [237.7, 627.6], [229.7, 625.3]]),
  loop([[233, 693.5], [240, 697.5], [249.1, 707.8], [257.2, 722.7], [262.9, 738.7], [265.8, 752.5], [265.2, 763.9], [260, 768.7], [256, 759.3], [250.3, 743.3], [244.6, 728.4], [240, 714.7], [237.7, 704], [231.5, 699]]),
  tube(through([[112.5, 574], [150, 574], [165, 574.5], [171, 580], [173, 590]]), 5.5),
  cup(176.4, 607, 15.5, 25, 12),
];

const leftPearls = [pearl(176.1, 664, 21.3), pearl(178, 706, 16), pearl(182.6, 756.8, 23), pearl(212.3, 816, 22)];

// The low cups on the right side (seen at a slant), their pointed arms, the C sharp key's guard, E flat's cup;
// then the rods down from the table, each to the post at its end.
const lowCups = [
  cup(223.3, 1640, 24, 49.5), cup(225.5, 1750.6, 27, 56), cup(207, 1512, 9, 60),
  line(rect(163.5, 1414.5, 196.5, 1557, 13)[1]),
  cup(186, 1330, 21, 38),
  ["shape", "M230 1638.500L247.500 1630L260 1632.500L262.500 1637L245 1645L230 1645Z"],
  ["shape", "M226 1757L252 1747L264 1749L267.500 1755L250 1762L226 1765Z"],
];
const rightRods = [
  rod([[234, 1000], [244.5, 1385]], 5.5), rod([[244, 1380], [246.3, 1461]], 10), oval(249, 1468.6, 7),
  rod([[209.7, 915], [213, 1380], [215.2, 1480], [216.9, 1580]], 6.5),
  rod([[231.4, 915], [230.5, 1380], [232.7, 1480], [233.5, 1580], [235.3, 1656]], 6.5), oval(236.3, 1666.3, 7),
  rod([[220.7, 915], [220.3, 1380], [222.5, 1480], [224.6, 1580]], 7.5),
  rod([[222.2, 1578], [223.5, 1772]], 12), oval(223.8, 1782.5, 8.5),
];

// The left pinky's table.
const table = [
  tube("M206 934.500H254", 7), tube("M216 908.500H256", 7),
  taper(through([[236, 861], [227.6, 871], [217.4, 881.2], [208, 889.7], [203, 900.8], [200.4, 917.8], [197.5, 945.8]]), [[0, 8.5], [1, 8.5]]),
  loop([[252.3, 930.5], [273, 929.8], [294.8, 929.7], [297.7, 940.7], [298.2, 945.8], [293.9, 952.6], [282, 955.2], [269.3, 953.5], [258.2, 947.5], [251.4, 939.3]], 0.35),
  ["shape", "M255 871L272 857.500L280 855.500Q286 856.500 288 862L293 880L298 905Q300 918 298 926Q296 930.500 293.500 929L290 906L286.500 895L260 902Q256.500 900 258 897Z"],
  line("M280 856L286.500 895", 0.5),
  rounded([[238.5, 874.5], [251.5, 875.5], [256, 905], [241, 904]], 3),
  ["fill", rect(254, 875.5, 271.5, 897, 3)[1]],
  roller([248.4, 924.1], [287.3, 904.6], 12),
  cup(254, 851, 22, 18, -28), ring(254, 851, 17.5, 13.5, -28, 0.5),
];

// The right hand's stack: the rod its keys hinge on (right of the cups), F sharp's cup above, the three cups
// with their tabs to the rod, the pearls.
const lowerStack = [
  rod([[191.3, 920], [195, 1025]], 7), oval(195, 1031, 9), rod([[198, 1040], [201.5, 1290]], 6),
  cup(166.5, 999.5, 30.5),
  ["shape", "M190 994.500L165 996L145 998L165 1000.500L190 1002Z"],
  oval(160, 1070, 40), oval(162.3, 1153.3, 38.6), cup(161, 1234, 42, 39),
  rect(184, 1063.4, 200.8, 1073.7, 2), rect(187.5, 1148, 202, 1157.5, 2), rect(180.3, 1233.6, 205.6, 1242, 2),
  pearl(156.9, 1070, 21), pearl(158, 1154.8, 21.3), pearl(149, 1225.2, 21.3),
];

// The side keys' touches, the rod under them with the two F sharp keys' arms, and those keys.
const side = [
  loop([[28.2, 923.1], [36, 922.5], [44.3, 923.7], [49.5, 926], [57.5, 939.8], [60.4, 953.6], [60.4, 968], [57.5, 975.5], [46, 975.5], [43.1, 972], [41.4, 955.9], [39.1, 944.4], [34.5, 934.1], [28.8, 928.3]]),
  rounded([[44, 981], [63, 980], [66, 1026], [48, 1027]], 5),
  rounded([[46.6, 1034], [65.5, 1034], [66.1, 1082.5], [48, 1082.5]], 5),
  rod([[59, 1083], [61.5, 1190]], 8.5), oval(58.3, 1193, 6.5),
  tube("M48 1100.500H86", 5), tube("M51 1181.500H77", 4.5),
  loop([[87.7, 1081.5], [97, 1078], [107, 1078.5], [110, 1088.1], [110, 1112], [109.4, 1136.2], [104.6, 1148.2], [97.3, 1156], [85.3, 1157.2], [79.3, 1151.8], [77.5, 1136.2], [80.5, 1119.4], [86.5, 1107.3], [86.5, 1088.1]]),
  loop([[76.3, 1173.5], [86, 1170.5], [94.9, 1169.9], [101, 1174.7], [108.8, 1186.7], [110, 1195.1], [107, 1204.7], [97.3, 1214.4], [92.5, 1224], [88.9, 1230.6], [81.7, 1230], [75.1, 1225.2], [73.9, 1196.3], [74.5, 1180]]),
];

// The right pinky: the two rods its keys hinge on, E flat's arm to its cup, low C's cup (its side, its face)
// and arm, the two touches and their rollers.
const pinky = [
  rod([[130, 1326], [131.2, 1446]], 9), oval(130, 1323.5, 7.5), oval(131.4, 1449, 7.5),
  rod([[150.4, 1294], [149.2, 1381]], 9), oval(150.4, 1290.6, 8), oval(149, 1384, 8),
  ["shape", "M139 1330L185 1330.500L195 1332.500L185 1335L139 1335.500Z"],
  cup(75, 1428.3, 26, 49.5), cup(68, 1428.3, 24.6, 49.6),
  ["shape", "M49 1426.500L96 1427.300L141 1430L141 1437.500L96 1433.700Z"],
  loop([[52.3, 1288.7], [81, 1302.5], [110.5, 1316], [101, 1341.3], [95.9, 1350.1], [85.8, 1357.1], [74.4, 1355.8], [58, 1347.6], [42.8, 1334.9], [37.7, 1321], [39.6, 1308.4], [45.3, 1295.7]], 0.4),
  rounded([[66.8, 1256.5], [80.8, 1252], [96, 1256.5], [117.5, 1267.2], [122, 1278], [115.6, 1306], [110, 1313.5], [54.8, 1283.7], [63, 1265.3]], 5),
  roller([63.7, 1282.4], [106.1, 1305.8], 9), roller([56.7, 1295.7], [101, 1317.2], 9),
];

export default {
  head: [
    "The soprano sax, drawn (../art.ts): after Yamaha Corporation's photo of the YSS-875EX soprano saxophone (Wikimedia Commons, CC BY-SA 4.0), and like it under",
    "CC BY-SA 4.0. Built from its measured parts by scripts/drawings/soprano-sax.mjs.",
  ],
  width: 311, height: 2000, scale: 0.3, box: [-235, -50, 800, 2040],
  marks: [
    { key: "left1", n: 1, at: [176, 664], to: [176, 664] },
    { key: "left2", n: 2, at: [183, 757], to: [183, 757] },
    { key: "left3", n: 3, at: [212, 816], to: [212, 816] },
    { key: "right1", n: 1, at: [157, 1070], to: [157, 1070] },
    { key: "right2", n: 2, at: [158, 1155], to: [158, 1155] },
    { key: "right3", n: 3, at: [149, 1225], to: [149, 1225] },
    { key: "octave", text: "octave key", at: [122, 705], to: [-110, 690] },
    { key: "side-e", text: "side E", at: [51, 955], to: [-110, 960] },
    { key: "side-c", text: "side C", at: [55, 1006], to: [-110, 1015] },
    { key: "side-b-flat", text: "side B♭", at: [56, 1060], to: [-110, 1070] },
    { key: "high-f-sharp", text: "high F♯", at: [93, 1122], to: [-110, 1128], minor: true },
    { key: "alt-f-sharp", text: "alt F♯", at: [90, 1198], to: [-110, 1190], minor: true },
    { key: "e-flat", text: "E♭", at: [90, 1272], to: [-110, 1290] },
    { key: "low-c", text: "low C", at: [70, 1336], to: [-110, 1350] },
  ],
  notes: [
    { at: [147, -25], text: ["mouthpiece"] },
    { at: [-30, 300], text: ["neck"], to: [125, 300] },
    { at: [-110, 760], text: ["left thumb,", "behind"] },
    { at: [-110, 590], text: ["LEFT HAND"], hand: true },
    { at: [-110, 868], text: ["RIGHT HAND"], hand: true },
    { at: [-110, 915], text: ["side keys"] },
    { at: [-110, 1243], text: ["right pinky"] },
    { at: [-50, 1600], text: ["body"], to: [86, 1600] },
    { at: [300, 1990], text: ["bell"], anchor: "start", to: [262, 1962] },
    { at: [700, 365], text: ["palm keys"] },
    { at: [700, 712], text: ["left pinky"] },
  ],
  extra: {
    insets: [
      { from: [222, 690], r: 85, at: [470, 520], zoom: 1.5, marks: [
        { key: "front-f", text: "front F", at: [179, 618], to: [330, 330], minor: true },
        { key: "palm-e-flat", text: "palm E♭", at: [256, 655], to: [700, 420] },
        { key: "palm-d", text: "palm D", at: [276, 700], to: [700, 530] },
        { key: "palm-f", text: "palm F", at: [257, 745], to: [700, 620] },
        { key: "bis", text: "bis", at: [178, 706], to: [255, 562] },
      ] },
      { from: [268, 895], r: 60, at: [480, 850], zoom: 2, marks: [
        { key: "g-sharp", text: "G♯", at: [254, 851], to: [700, 770] },
        { key: "low-c-sharp", text: "low C♯", at: [279, 880], to: [700, 850] },
        { key: "low-b", text: "low B", at: [247, 890], to: [372, 712] },
        { key: "low-b-flat", text: "low B♭", at: [275, 943], to: [700, 960] },
      ] },
    ],
  },
  groups: [
    ["the bell's rim (its far half behind the bell), the body", [rim, body]],
    ["the neck, the clamp", neck],
    ["the mouthpiece, the ligature and its screws", mouthpiece],
    ["the neck's octave key", octave],
    ["the low cups on the right, the C sharp key's guard, E flat's cup", lowCups],
    ["the rods down the left", leftRods],
    ["the highest notes' cups", topCups],
    ["the left hand's stack", upperStack],
    ["the palm keys, the front F key", palm],
    ["the left hand's pearls", leftPearls],
    ["the rods down the right", rightRods],
    ["the left pinky's table", table],
    ["the right hand's stack", lowerStack],
    ["the side keys, the two F sharp keys", side],
    ["the right pinky's keys, low C's cup", pinky],
    ["the thumb's octave key, behind", [["hidden", "M111 704.200A11 22 4 1 0 133 705.800A11 22 4 1 0 111 704.200Z"]]],
  ],
};
