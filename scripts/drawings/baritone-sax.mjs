// The baritone sax: Amati Kraslice's (a low A model), from its maker's photo (Wikimedia Commons, CC BY-SA 4.0),
// 1068 by 2000 here: the photo at 1280 by 2020 scaled by 1.0198, then moved by -75.9, -38.95 (the instrument
// alone). The photo is small for this drawing (a pixel of it is a pixel here), so parts are placed to a pixel or
// two, not finer.
// Seen from the front (the side the pearls are on), the bell behind the body and to its right, its mouth turned
// up and a little toward the viewer. alto-sax.mjs has the saxophone's anatomy at length; what differs here:
//   - The neck comes in from the left, turns down into a clamp, and the tube goes on down into a first small bow
//     that turns back under the keywork; from there it rises behind and comes over the top (the top bow, seen
//     here end on: the dome at the very top) into the body. So the body starts wide, and tapers little.
//   - The bell rises the whole height of the body, right of it; four big keys on its left side face the viewer,
//     each under a round guard seen at a slant (a wheel with the felt's boss in its middle), its cup behind,
//     two struts from the cup's hinge and end to a diamond-shaped foot on the bell.
//   - One long rod runs down the far left, from a post at the top to the bow: the side keys hang on it.
//   - The two F sharp touches are oval pearls; the right pinky's two touches make one plate, two rollers across.
//   - The left thumb has two keys behind: the octave key and, under it, low A (both dashed).
//
// Not drawn: posts, springs, screws and the small link arms between keys; the keys on the top bow; the brace
// between the body and the bell; the engraving. At the page's size (0.29) anything under 6 or 7 pixels here is
// thinner than the outline.
import { between, cup, line, loop, oval, pearl, rect, ring, rod, roller, rounded, run, spike, taper, through, tube } from "./lib.mjs";

// The body's two edges (measured where the keywork leaves them bare). Its right edge is a cone's; above the first
// big cup the tube that rises behind shows to the right of it, as far as the top bow.
const L = (y) => 527 - 0.00856 * (y - 140), R = (y) => 613 + 0.0328 * (y - 440);

// ---- The tube: the top bow's dome, the body, the bow, the bell (one outline); the bands, the bow's guard ----
const tubeShape = ["shape", `${run(
  through([[527, 140], [528, 100], [532, 70], [545, 45], [565, 31], [585, 24], [605, 29], [625, 40], [640, 56], [646, 90], [646.5, 140]]),
  `M646.500 330Q646 372 614 384L${R(440)} 440L${R(1600)} 1600L652 1650L664 1668`,
  through([[664, 1668], [676, 1650], [673.5, 1600], [674, 1500], [676, 1300], [678, 1100], [677, 900], [676, 800], [676, 700], [680, 640], [688, 580], [696, 540], [705.5, 500], [717.5, 460], [730.5, 420], [737, 407]]),
  "M965 514",
  through([[965, 514], [958, 520], [943, 540], [924, 580], [907.5, 620], [888.5, 700], [877.5, 800], [869, 900], [866.5, 1000], [862.5, 1100], [859.5, 1200], [854, 1300], [849.5, 1400], [845, 1500], [843.5, 1600], [840, 1640], [837.5, 1680], [835.5, 1720], [833.5, 1760], [830, 1800], [824, 1840], [809, 1880], [784.5, 1920], [745, 1950], [700, 1960], [640, 1958], [600, 1945], [566, 1900], [556.5, 1880], [536, 1840], [523.5, 1800], [516, 1760], [512, 1690], [510.5, 1645]]),
  `M${L(1600)} 1600L527 140`,
)}Z`];
const tubeParts = [
  tubeShape,
  line(`M${R(130)} 130L${R(384)} 384`, 0.6),
  line("M511 1648Q580 1660 652 1650", 0.6), line("M512 1689Q585 1702 660 1690", 0.6),
  line("M675 1604Q760 1622 843 1600", 0.6), line("M678 1650Q760 1668 840 1642", 0.6),
  line(through([[832, 1790], [822, 1840], [800, 1890], [765, 1930], [720, 1950], [680, 1955]]), 0.6),
];

// ---- The neck, its cork, the clamp; the first bow under it (behind the body's keywork) ----
const firstBow = [["shape", `${through([[451, 300], [455, 330], [462, 360], [472, 390], [489, 420], [505, 432], [524, 436]])}L524 300Z`]];
const neck = [
  between(
    [[298, 141], [310, 145], [340, 147], [370, 149.5], [400, 152.5], [420, 156.5], [440, 162], [460, 173.5], [480, 192.5], [492, 210], [497, 225], [501.5, 260], [503, 300]],
    [[298, 174.5], [310, 174.5], [340, 179.5], [370, 186.5], [400, 194.5], [420, 201], [435, 210], [444, 219], [450, 232], [453, 260], [451, 300]],
  ),
  ["shape", "M250 131.500L298 141L298 174.500L250 172.500Z"],
  rect(446, 266, 506, 300, 3), tube("M438 281H447", 7), oval(436, 281, 8.5),
];

const mouthpiece = [
  ["shape", `${run(
    through([[22, 139.5], [60, 130.5], [90, 124.5], [104, 119], [110, 113.5], [130, 111], [150, 112.5], [165, 114.5], [172, 116], [185, 120.5], [200, 125], [230, 129], [250, 131.5]]),
    "M250 172.500",
    through([[250, 172.5], [230, 173], [200, 170], [185, 171], [172, 174], [165, 176], [150, 172], [130, 169], [112, 166], [90, 160], [60, 152], [22, 142.5]]),
  )}Z`],
  cup(116, 178, 8.5, 7.5), cup(153, 187, 12, 8.5),
  rounded([[104, 120], [110, 113], [165, 114.5], [171, 118], [169, 150], [166, 176], [150, 172], [112, 166], [105, 150]], 4),
  line(rounded([[118, 122], [150, 124], [148, 160], [124, 156], [117, 146]], 5)[1], 0.6),
];

// ---- Down the far left: the long rod from its post at the top; the rods over the body's left ----
const leftRods = [
  tube("M497 112L528 118", 7), oval(493, 112, 6.5),
  rod([[493, 118], [485, 1790]], 8),
  rod([[533, 150], [524, 1100]], 9),
  rod([[549, 285], [546, 1100]], 8),
];

// ---- The cups down the body (seen more and more at a slant toward its sides), each with its arm ----
const upperStack = [
  oval(600, 300, 28), spike([552, 298], [612, 300], 7),
  oval(603, 392, 36), spike([552, 386], [600, 388], 7),
  spike([552, 448], [612, 448], 6),
  oval(600, 531, 34), spike([552, 518], [612, 519], 6),
  ["shape", "M540 542L544 539.500L628 545L628 551L544 548.500Z"],
  cup(588, 655, 27, 37), spike([552, 655], [608, 655], 7),
  oval(574, 738, 11), tube("M585 738H610", 7),
  cup(588, 800, 29, 42), spike([540, 800], [612, 800], 7),
  oval(590, 955, 42), spike([540, 950], [610, 950], 7),
  oval(598, 1105, 40), spike([540, 1100], [612, 1100], 7),
];

// The palm keys' arms and touches; the front F touch on the first big cup.
const palm = [
  tube("M640 382L659 372", 7),
  tube(through([[612, 400], [630, 412], [648, 428], [661, 442]]), 8),
  tube(through([[640, 468], [652, 480], [662, 494], [670, 510]]), 8),
  loop([[656, 324], [662, 318], [668, 326], [670, 348], [668, 370], [662, 376], [657, 368], [656, 346]]),
  loop([[657, 434], [663, 428], [669, 436], [671, 458], [669, 478], [663, 484], [658, 476], [657, 456]]),
  loop([[667, 510], [673, 504], [680, 512], [683, 536], [681, 558], [675, 564], [669, 556], [667, 534]]),
  cup(616, 403, 9, 14, -30),
];

const leftPearls = [pearl(626, 446, 14.5), pearl(621, 484, 11), pearl(627, 517, 14.5), pearl(640, 556, 14)];

// The left pinky's table: the touches, the rollers; the rods down from it to the bell's keys.
const table = [
  rod([[629, 668], [629, 1670]], 7), rod([[638.5, 668], [638.5, 1400]], 7), rod([[648, 668], [648, 1160]], 7), rod([[657.5, 668], [657.5, 925]], 7),
  tube("M640 583H658", 6),
  rounded([[656, 600], [670, 599], [671, 638], [660, 643], [656, 638]], 3),
  rounded([[684, 596], [694, 598], [697, 640], [691, 646], [684, 640]], 3),
  loop([[660, 656], [676, 650], [692, 648], [697, 656], [692, 666], [676, 670], [662, 668]], 0.4),
  cup(674, 583, 19, 11.5, -18),
  roller([677, 606], [677, 628], 10), roller([665, 650], [689, 642], 9),
];

// ---- The bell's rim: its bead, the bore inside ----
const rim = [
  cup(867.8, 413, 197.7, 60.8, 25.4), ring(867.8, 413, 190, 54, 25.4, 0.6),
  ring(848, 449, 116, 21, 25.5, 0.5),
];

// ---- The right hand's stack: the cups and their arms, the pearls ----
const lowerStack = [
  oval(603, 1217, 40), spike([640, 1217], [588, 1217], 7),
  spike([644, 1303], [596, 1303], 6),
  oval(602, 1400, 42), spike([642, 1398], [590, 1398], 7),
  oval(600, 1560, 43), spike([642, 1560], [575, 1560], 7),
  pearl(577, 1247, 15.5), pearl(579, 1305, 15.5), pearl(572, 1375, 15.5),
];

// The side keys on the long rod, the two F sharp touches (oval pearls), their arms.
const side = [
  tube("M498 1270H520", 6), tube("M500 1330L510 1326", 6),
  ["shape", "M478 1112L490 1114L499 1120L499 1174L482 1174L482 1128Z"],
  rect(482, 1179, 499, 1221, 5), rect(482, 1226, 499, 1263, 5),
  cup(531, 1275, 11.5, 27, 3), ring(531, 1275, 7.5, 21, 3, 0.4),
  cup(527, 1322, 26, 12.5, 28), ring(527, 1322, 20, 8, 28, 0.4),
];

// The right pinky's plate: E flat's touch above, low C's below, the two rollers between.
const pinky = [
  tube("M487 1425H494", 6),
  rounded([[494, 1404], [503, 1396], [528, 1395], [539, 1402], [540, 1422], [498, 1410]], 4),
  rounded([[494, 1432], [538, 1446], [539, 1460], [531, 1469], [506, 1470], [495, 1460]], 4),
  roller([500, 1413], [535, 1425], 9), roller([500, 1428], [535, 1440], 9),
];

// ---- The bell's four keys: the cup, its struts and foot, the guard over it ----
function bellKey(cx, cy) {
  return [
    cup(cx + 40, cy, 46, 72),
    ["shape", `M${cx + 40} ${cy - 72}L${cx + 84} ${cy - 4}L${cx + 84} ${cy + 4}L${cx + 40} ${cy + 72}L${cx + 44} ${cy + 60}L${cx + 74} ${cy}L${cx + 44} ${cy - 60}Z`],
    rounded([[cx + 84, cy], [cx + 100, cy - 25], [cx + 116, cy], [cx + 100, cy + 25]], 2),
    cup(cx, cy, 27, 73), ring(cx - 3, cy, 10, 13, 0, 0.6), oval(cx - 3, cy, 4.5, 6.5),
  ];
}
const bellKeys = [bellKey(662, 987), bellKey(662, 1222), bellKey(656, 1465), bellKey(654, 1740)];

// ---- The bow's keys: E flat's cup edge on at the left, low C's arm, cup and guard ----
const eFlatCup = [cup(503, 1745, 9, 36)];
const lowKeys = [
  tube("M489 1762H520", 8),
  cup(636, 1882, 38, 31, 20),
  taper(through([[518, 1756], [540, 1782], [570, 1826], [600, 1870], [628, 1908], [642, 1926]]), [[0, 10], [0.8, 9], [1, 1.5]]),
  loop([[552, 1888], [556, 1915], [572, 1945], [605, 1967], [645, 1966], [671, 1947], [675, 1922], [656, 1916], [622, 1926], [592, 1911], [567, 1885]], 0.4),
  loop([[561, 1898], [570, 1905], [578, 1925], [574, 1934], [564, 1920]], 0.4),
  loop([[622, 1950], [640, 1940], [652, 1943], [640, 1956], [626, 1960]], 0.4),
  ring(604, 1942, 13, 13, 0, 0.6), oval(604, 1942, 5.5),
];

export default {
  head: [
    "The baritone sax, drawn (../art.ts): after Amati Kraslice's photo of its baritone saxophone (Wikimedia Commons, CC BY-SA 4.0), and like it under",
    "CC BY-SA 4.0. Built from its measured parts by scripts/drawings/baritone-sax.mjs.",
  ],
  width: 1068, height: 2000, scale: 0.29, box: [0, -100, 1290, 2060],
  marks: [
    { key: "octave", text: "octave key", at: [552, 395], to: [268, 345] },
    { key: "low-a", text: "low A", at: [552, 437], to: [268, 400] },
    { key: "left1", n: 1, at: [626, 446], to: [380, 495] },
    { key: "bis", text: "bis", at: [621, 484], to: [380, 550] },
    { key: "left2", n: 2, at: [627, 517], to: [380, 605] },
    { key: "left3", n: 3, at: [640, 556], to: [380, 660] },
    { key: "side-e", text: "side E", at: [490, 1146], to: [370, 1130] },
    { key: "side-c", text: "side C", at: [490, 1200], to: [370, 1185] },
    { key: "side-b-flat", text: "side B♭", at: [490, 1244], to: [370, 1240] },
    { key: "high-f-sharp", text: "high F♯", at: [531, 1275], to: [370, 1295], minor: true },
    { key: "alt-f-sharp", text: "alt F♯", at: [527, 1322], to: [370, 1350], minor: true },
    { key: "e-flat", text: "E♭", at: [512, 1404], to: [370, 1410] },
    { key: "low-c", text: "low C", at: [516, 1457], to: [370, 1465] },
    { key: "right1", n: 1, at: [577, 1247], to: [945, 1248] },
    { key: "right2", n: 2, at: [579, 1305], to: [945, 1304] },
    { key: "right3", n: 3, at: [572, 1375], to: [945, 1375] },
  ],
  notes: [
    { at: [268, 440], text: ["left thumb, behind"] },
    { at: [268, 298], text: ["LEFT HAND"], hand: true },
    { at: [370, 1030], text: ["RIGHT HAND"], hand: true },
    { at: [370, 1080], text: ["side keys"] },
    { at: [370, 1515], text: ["right pinky"] },
    { at: [135, 220], text: ["mouthpiece"] },
    { at: [385, 110], text: ["neck"] },
    { at: [400, 850], text: ["body"], to: [522, 850] },
    { at: [680, 2035], text: ["bow"], to: [680, 1962] },
    { at: [1062, 475], text: ["bell"], anchor: "start" },
  ],
  extra: {
    insets: [
      { from: [640, 445], r: 100, at: [880, 130], zoom: 1.8, marks: [
        { key: "palm-e-flat", text: "palm E♭", at: [663, 347], to: [1160, -30.2] },
        { key: "palm-d", text: "palm D", at: [664, 456], to: [1160, 151.6] },
        { key: "palm-f", text: "palm F", at: [675, 534], to: [1160, 283] },
        { key: "front-f", text: "front F", at: [616, 403], to: [680, -30], minor: true },
      ], notes: [{ at: [880, -75], text: ["palm keys"] }] },
      { from: [675, 620], r: 50, at: [1040, 730], zoom: 2.5, marks: [
        { key: "g-sharp", text: "G♯", at: [674, 583], to: [1215, 645] },
        { key: "low-c-sharp", text: "low C♯", at: [690, 620], to: [1215, 725] },
        { key: "low-b-flat", text: "low B♭", at: [678, 660], to: [1215, 815] },
        { key: "low-b", text: "low B", at: [663, 620], to: [935, 910] },
      ], notes: [{ at: [1040, 580], text: ["left pinky"] }] },
    ],
  },
  groups: [
    ["the first bow, under the neck's clamp", firstBow],
    ["E flat's cup, behind the bow's edge", eFlatCup],
    ["the top bow's dome, the body, the bow, the bell (one tube), its bands, the bow's guard", tubeParts],
    ["the neck, its cork, the clamp", neck],
    ["the mouthpiece, the ligature and its screws", mouthpiece],
    ["the long rod down the left, the rods on the body", leftRods],
    ["the cups down the body", upperStack],
    ["the palm keys, the front F key", palm],
    ["the left hand's pearls", leftPearls],
    ["the left pinky's table, the rods down from it", table],
    ["the bell's rim", rim],
    ["the right hand's stack", lowerStack],
    ["the side keys, the two F sharp keys", side],
    ["the right pinky's plate", pinky],
    ["the bell's four keys, each under its guard", bellKeys],
    ["the bow's keys: low C's arm, cup and guard", lowKeys],
    ["the thumb's keys, behind: the octave key, low A", [["hidden", "M541 395A11 15 0 1 0 563 395A11 15 0 1 0 541 395Z"], ["hidden", "M541 437A11 15 0 1 0 563 437A11 15 0 1 0 541 437Z"]]],
  ],
};
