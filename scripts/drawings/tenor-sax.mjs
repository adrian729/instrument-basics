// The tenor sax: Yamaha's YTS-62, from its maker's photo (Wikimedia Commons, CC BY-SA 4.0), 968 by 2000 here: the
// photo's 1280 by 2503 scaled by 0.8487, then moved by -67.8, -49.2 (the instrument alone; the photo cuts the very
// bottom of the bow, which ends at this drawing's bottom edge).
// Seen as the alto is (alto-sax.mjs has the anatomy at length): from the front and a little from the player's
// right, the bell to the right of the body, its mouth turned up toward the viewer. What differs on the tenor:
//   - The neck rises from the mouthpiece and turns down in a full crook into the body; its octave key runs over
//     the top of the crook to a plate with the maker's badge, and its ring goes down round the neck's end.
//   - The front F touch is a teardrop on the first big cup, at the end of the long arm that runs up the right
//     side of the body to the palm F key's cup (seen edge on, near the top).
//   - The body and the bell stand almost against each other: no gap between them above the bow.
//   - The right hand's stack is longer: five cups, the pearls on the lower three (the first at the bottom edge of
//     its cup's upper neighbour, as on the alto).
//
// Not drawn: posts' feet, springs, screws and the small link arms between keys; the adjusting screws' bridge
// over the right hand's stack; the thinnest rods; the E flat key's guard (seen edge on beside its cup); the
// engraving. At the page's size (0.3) anything under 6 pixels here is thinner than the outline.
import { between, cup, line, loop, oval, pearl, rect, ring, rod, roller, rounded, run, spike, taper, through, tube } from "./lib.mjs";

// The body's two edges (a straight cone, measured at its top and at the band above the bow).
const L = (y) => 441 - 0.0251 * (y - 245), R = (y) => 512 + 0.0242 * (y - 245);

// ---- The tube: body, bow, bell (one outline), the socket at the top, the bands, the bow's guard ----
const tubeShape = ["shape", `${run(
  `M${L(243)} 243L${L(1720)} 1720L400 1730L400 1776`,
  through([[400, 1776], [402, 1790], [406, 1815], [413, 1842], [424, 1870], [438, 1894], [455, 1918], [478, 1945], [505, 1968], [540, 1987], [575, 1998], [600, 2000], [625, 1998], [645, 1991], [660, 1980.5], [680, 1959], [700, 1926.5], [714, 1900], [728, 1860], [733.5, 1820], [735, 1780], [739, 1740]]),
  through([[739, 1740], [737, 1700], [738, 1650], [739.5, 1600], [742.5, 1550], [746.5, 1500], [751.5, 1450], [757.5, 1400], [766, 1350], [777.5, 1300], [794, 1250], [800, 1236], [810, 1216], [818, 1200]]),
  "M740 1080",
  through([[660, 1040], [622, 1078], [612, 1100], [597, 1150], [585, 1200], [577, 1250], [575, 1300], [572, 1350], [566, 1450], [560, 1600], [556, 1740], [555, 1780]]),
  "M553 1792L551 1792",
  `M${R(1776)} 1776L${R(243)} 243`,
)}Z`];
const tubeParts = [
  tubeShape,
  line("M441 268H512", 0.6),
  line("M400 1729Q470 1750 548 1740", 0.6), line("M400 1768Q470 1782 549 1776", 0.6),
  line("M557 1732Q650 1760 738 1722", 0.6), line("M556 1758Q650 1786 737 1752", 0.6),
  line(through([[716, 1840], [708, 1875], [695, 1910], [674, 1943], [648, 1968], [618, 1984], [585, 1987], [550, 1978], [528, 1967]]), 0.6),
];
const socket = [
  rect(440, 197, 510, 209, 3),
  rect(437, 209, 512, 238, 2), line("M437 214H512", 0.6),
  rect(466, 214, 500, 228, 2), rect(496, 213, 533, 232, 6),
  rect(438, 237, 513, 243, 1),
];

// ---- The neck: the far half of the octave key's ring behind it, the tube, the cork ----
const neck = [
  between([[472, 56], [488, 80], [506, 108], [518, 132], [522, 152], [519, 172], [512, 190], [510, 198]], [[466, 66], [480, 84], [496, 108], [508, 132], [511, 152], [509, 174], [506, 190], [504, 198]]),
  between(
    [[219, 130.5], [240, 128], [260, 121.5], [280, 110.5], [300, 96.5], [320, 82], [340, 68], [360, 60], [380, 54], [400, 53.5], [420, 56], [440, 64], [460, 78], [472, 90], [481, 100], [492, 120], [500, 140], [506.5, 160], [508.5, 180], [509, 198]],
    [[219, 169], [240, 167.5], [260, 164.5], [280, 158.5], [300, 150], [320, 139], [340, 128], [360, 116.5], [380, 112.5], [400, 116], [420, 128.5], [432, 145], [440, 165], [444, 185], [445, 198]],
  ),
  ["shape", "M201 127.500L221 130.500L221 169.500L201 167.500Q186 147 201 127.500Z"],
];

const mouthpiece = [
  ["shape", `${run(
    through([[12, 141], [36, 132], [60, 123], [73, 115], [84, 106.5], [100, 104.5], [125, 105], [142, 106.500], [155.5, 108.5], [165.5, 115.5], [191, 120], [201, 127]]),
    "M201 127Q186 147 201 167.500",
    through([[201, 167.5], [191, 173], [163, 172], [153, 175.5], [115.5, 170], [73, 159], [44.4, 152.5], [12, 143], [12, 141]]),
  )}Z`],
  tube("M79 178L96 181", 7), tube("M96 181L126 185", 11),
  cup(69, 176.5, 10.5, 6.5, 8), cup(134, 186, 8.5, 6.5, 8),
  ["shape", `${run(
    through([[73, 114], [84, 106], [100, 104.5], [125, 105], [140, 107]]),
    through([[140, 107], [124, 122], [114, 145], [113, 160], [118, 170.5]]),
    through([[118, 170.5], [100, 166], [74, 159]]),
    through([[74, 159], [70.5, 135], [73, 114]]),
  )}Z`],
  line(rounded([[91, 108], [111, 108.5], [108, 114.5], [91, 114]], 2.5)[1], 0.6),
  line(rounded([[81, 125], [104, 126], [102, 160], [87, 157], [80, 148]], 4)[1], 0.6),
];

// The neck's octave key: the pad and the bar to its plate, the hinge post, the near half of the ring down to
// its foot, the plate with the boss.
const octave = [
  between([[293, 82], [300, 77], [320, 67], [340, 53.5], [360, 44], [380, 37], [400, 33.5], [420, 34.5], [436, 37]], [[299, 93], [304, 91], [320, 79], [340, 64], [360, 53.5], [380, 46], [400, 42], [420, 44], [432, 47]]),
  rect(328, 54, 341, 76, 5),
  between([[474, 62], [480, 82], [481, 104], [478, 132], [470, 160], [456, 180], [440, 196], [420, 209], [414, 212]], [[464, 66], [470, 84], [472, 104], [469, 132], [460, 158], [446, 178], [432, 192], [418, 203], [414, 205]]),
  loop([[426, 37], [440, 35.5], [456, 39], [470, 48], [480, 60], [476, 68], [466, 64], [452, 63], [440, 66], [431, 71], [426, 64], [425, 50]], 0.3),
  cup(450, 48, 17, 8, 20), ring(450, 48, 12, 5.5, 20, 0.5),
];

// ---- Down the left: the body's octave lever, the rods, the ball joints where they begin ----
const leftRods = [
  ["shape", "M422 246L441 244L441 260L422 256Z"], oval(415.5, 250.5, 6.5),
  spike([441, 266.5], [407, 266.5], 7),
  rod([[415.5, 270], [415.5, 290]], 9),
  rod([[403, 300], [388.5, 1284]], 11),
  rod([[415.5, 300], [403, 1284]], 10),
  rod([[429, 310], [424, 1200]], 9),
  rod([[443, 572], [436, 1092]], 8),
  oval(402.5, 294.5, 6.5), oval(419.5, 294, 6.5),
  oval(427, 373, 6.5), oval(417, 428, 6.5),
];

// The highest notes' cups, each with its arm; the octave pip's cup; the palm F key's cup, edge on.
const topCups = [
  oval(485, 300, 23), spike([394, 306], [495, 298.5], 8),
  oval(462, 368, 12),
  oval(488, 403, 21), spike([438, 436], [493, 399], 8),
  oval(452, 583, 12),
  oval(501, 601, 23), spike([436, 600], [514, 601.5], 7),
];

// The left hand's stack: its cups and their arms, the 3rd finger's arm, the G sharp cup and the two under it.
const upperStack = [
  oval(497, 707, 44), spike([435, 706], [484, 706], 8),
  oval(497, 813, 35), spike([440, 812.5], [508, 812.5], 6), spike([433, 822], [512, 822], 7),
  ["shape", "M416 859.500L420 856.500L534 858L534 864L420 863Z"],
  oval(504, 921.5, 38), spike([432, 920.5], [520, 920.5], 8),
  rod([[522, 932], [522, 1085]], 7),
  cup(492, 1027, 40, 46), spike([417, 1029.5], [518, 1029.5], 7),
  spike([430, 1074], [530, 1074], 6),
  cup(497, 1141, 37, 43), spike([427, 1141.5], [524, 1141.5], 7),
  oval(526, 925, 6.5), oval(423.5, 1074, 6.5), oval(523, 1089.5, 7),
];

// The long arm up the right side to the palm F key's cup, its guide; the octave vent's key; the palm keys'
// arms and touches; the front F touch at the arm's end.
const palm = [
  tube("M556 702L575 715L593 733", 9),
  loop([[592, 724], [598, 722], [603, 735], [606, 752], [606, 768], [602, 773], [597, 768], [594, 752], [591, 736]]),
  tube("M553 663L568 669L582 680", 9),
  between(
    [[521, 330], [530, 342], [535, 360], [538, 390], [539.6, 430], [541, 480], [542, 520], [545, 560], [548, 590], [555, 606], [562, 616], [561, 640], [560, 680], [559, 716]],
    [[513, 372], [518, 400], [518, 450], [517.5, 480], [518, 520], [520, 560], [525, 590], [528, 610], [531, 630], [536, 648], [541, 662], [546, 672], [548, 700], [549, 716]],
  ),
  tube("M554 706L562 738L572 752L583 763", 10),
  cup(517, 352, 11, 24),
  rect(508, 410, 535, 425, 7),
  rounded([[486, 557], [497, 549], [520, 552], [541, 555], [541, 565], [520, 570], [497, 572], [487, 565]], 4),
  loop([[578, 672], [586, 668], [592, 680], [596, 700], [598, 718], [594, 726], [588, 722], [584, 705], [580, 688]]),
  loop([[581, 756], [588, 753], [593, 765], [596, 785], [596, 805], [592, 813], [587, 808], [584, 790], [581, 772]]),
  loop([[498, 702], [503, 691], [515, 686], [530, 686], [541, 680], [547, 668], [554, 668], [553, 684], [546, 698], [535, 710], [520, 716], [506, 714]], 0.4),
  oval(510, 700, 5.5, 9),
];

const leftPearls = [pearl(527, 742, 19), pearl(530, 778, 13.5), pearl(531, 821, 19), pearl(551.6, 861, 18)];

// The left pinky's table: G sharp's stop and its lever down, the touches, the rollers; the rods down from it.
const table = [
  rod([[540.5, 965], [540.5, 1700]], 9), rod([[554, 965], [554, 1345]], 9), rod([[566, 965], [566, 1340]], 8),
  tube(through([[568, 905], [556, 915], [544, 928], [533, 945], [527, 962], [525, 976]]), 9),
  rect(538, 882, 550, 898, 3), tube("M550 889.500H574", 7),
  rounded([[607, 886], [620, 884], [626, 900], [627, 940], [622, 951], [616, 944], [607, 940]], 4),
  rounded([[574, 906], [588, 904], [589, 938], [578, 945], [574, 940]], 3),
  loop([[580, 953], [596, 946], [618, 938], [628, 946], [627, 962], [612, 972], [592, 980], [580, 973], [577, 962]], 0.4),
  cup(590, 884, 21, 13.5, -42),
  roller([598, 907.5], [598, 920], 15), roller([589, 946], [615, 934], 14),
];

// The bell's rim, over the top of the bell and the table's corner: its bead, the bore inside.
const rim = [
  cup(774.5, 1062.3, 193.7, 115.5, 39.4), ring(774.5, 1062.3, 186, 108, 39.4, 0.6),
  ring(759.5, 1083.2, 141.7, 59.2, 41.9, 0.5),
  tube("M572 1206L590 1212", 8),
];

// The right hand's stack: the cups, their arms from the right, the pearls.
const lowerStack = [
  spike([404, 1192], [498, 1192], 6),
  oval(490, 1265.5, 46.5), spike([536, 1267], [470, 1267], 7),
  cup(487, 1382.5, 49, 54.5), spike([536, 1383], [468, 1383], 7),
  cup(491, 1509, 48, 50), spike([539, 1509], [505, 1509], 7),
  oval(488, 1666, 56), spike([540, 1665.5], [465.5, 1665.5], 7),
  oval(411, 1207, 7), oval(433.5, 1208, 6),
  pearl(473.6, 1428, 18.5), pearl(472, 1513, 19), pearl(451.8, 1582.7, 19),
];

// The side keys (E's arm curled over the top), the two F sharp keys, their rods and joints.
const side = [
  rod([[381, 1294], [381, 1525]], 8), rod([[396, 1294], [396, 1500]], 7),
  tube(through([[378, 1298], [370, 1280], [373, 1266], [384, 1261]]), 7),
  tube(through([[380, 1416], [396, 1414], [404, 1400], [407, 1360], [410, 1338]]), 7),
  tube("M380 1361L394 1356", 7),
  oval(384.5, 1288, 6.5), oval(397, 1287.5, 6.5), oval(422, 1334, 6.5),
  loop([[352.4, 1298.4], [365, 1296.5], [378, 1304], [380, 1320], [380, 1348], [375, 1352.5], [362, 1351.5], [359, 1340], [359, 1320], [356, 1306]], 0.4),
  rect(359.6, 1357, 379, 1406, 5), rect(358, 1412, 378, 1461, 5),
  rect(408, 1430, 428, 1510, 7),
  ["shape", "M371 1519L375 1517L410 1524L410 1530L371 1526Z"],
  tube("M386 1538H410", 9), oval(379.5, 1538, 7),
  loop([[409, 1522], [417, 1518], [425, 1522], [427, 1540], [430, 1556], [426, 1572], [423, 1588], [416, 1592], [409, 1588], [408, 1560], [408, 1540]], 0.4),
  tube("M374 1578H421", 12), oval(366.7, 1578, 7.5),
];

// The right pinky's keys: their rods, the two touches and the rollers between.
const pinky = [
  rod([[365.5, 1672], [365.5, 1814]], 14),
  rounded([[356, 1612], [359, 1598], [372, 1591], [390, 1592], [404, 1600], [413, 1614], [415, 1632], [412, 1645], [404, 1638], [372, 1614]], 5),
  rounded([[349, 1626], [362, 1630], [396, 1654], [408, 1648], [410, 1656], [404, 1666], [390, 1673], [372, 1673], [357, 1663], [350, 1648]], 5),
  roller([378, 1616], [402, 1634], 10), roller([370, 1631], [398, 1650], 10),
];

// E flat's cup, edge on, behind the bow's edge.
const eFlatCup = [cup(396, 1806, 11, 42)];

// The low keys: low C's rod end, arm, cup and guard; the bell keys' cups, their arms, the long guard and its
// foot; low C sharp's cup and arm.
const lowKeys = [
  tube("M368 1826L410 1816", 10), oval(360, 1828, 8.5),
  cup(494, 1904, 36, 46, -8),
  loop([[421.4, 1904], [444, 1911.4], [464, 1920], [490, 1928.6], [513, 1925.7], [530, 1925.7], [535.7, 1929], [527, 1948.6], [513, 1963], [498.6, 1974], [478.6, 1983], [464, 1983], [450, 1974], [435.7, 1957], [425.7, 1928.6]], 0.4),
  loop([[430, 1924], [436, 1930], [444, 1950], [442, 1956], [434, 1944]], 0.4),
  loop([[490, 1940], [506, 1934], [514, 1940], [506, 1954], [494, 1964], [488, 1954]], 0.4),
  ring(466.6, 1951.4, 17, 17, 0, 0.6), oval(466.6, 1951.4, 6.5),
  taper(through([[351.4, 1786], [387, 1791], [415.7, 1820], [450, 1871], [478.6, 1908.6], [498.6, 1928.6]]), [[0, 10], [0.8, 9], [1, 1.5]]),
  cup(567, 1436, 45, 70), cup(567, 1631, 44, 73),
  taper(through([[512, 1376], [522, 1392], [535, 1412], [549, 1434]]), [[0, 11], [0.6, 10], [1, 1.5]]),
  taper(through([[508, 1556], [520, 1574], [535, 1598], [549, 1620]]), [[0, 11], [0.6, 10], [1, 1.5]]),
  tube("M611 1528L640 1538", 7), tube("M611 1572L637 1548", 7),
  line(rounded([[642.7, 1501.6], [669, 1536], [645, 1570], [630, 1530]], 3)[1]),
  oval(648, 1540, 7.5),
  between(
    [[588, 1378], [596, 1420], [597, 1488], [597, 1572], [596, 1635], [592, 1675], [580, 1704]],
    [[598.7, 1383], [609, 1425], [611, 1488], [610, 1572], [609, 1635], [605, 1677], [592, 1706]],
  ),
  loop([[545, 1365], [563, 1368], [584, 1381], [596, 1420], [597, 1488], [597, 1560], [596, 1635], [592, 1675], [584, 1702], [569, 1712], [545, 1708], [542, 1698], [545, 1677], [550, 1664], [548, 1639], [551.5, 1622], [567, 1610], [572.4, 1582], [574.5, 1551], [573.5, 1509], [569, 1486], [555.6, 1467], [550.5, 1437.5], [553.5, 1408], [550, 1383]], 0.35),
  ring(570.3, 1451, 14, 14, 0, 0.6), oval(570.3, 1451, 6.5),
  ring(567, 1640, 14, 14, 0, 0.6), oval(567, 1640, 6.5),
  cup(584, 1820, 40, 52, -8),
  oval(531, 1773, 6),
  taper(through([[533, 1776], [547, 1786], [567, 1814], [585.7, 1837]]), [[0, 9], [0.6, 10], [1, 1.5]]),
];

export default {
  head: [
    "The tenor sax, drawn (../art.ts): after Yamaha Corporation's photo of the YTS-62 tenor saxophone (Wikimedia Commons, CC BY-SA 4.0), and like it under",
    "CC BY-SA 4.0. Built from its measured parts by scripts/drawings/tenor-sax.mjs.",
  ],
  width: 968, height: 2000, scale: 0.3, box: [0, 0, 1200, 2060],
  marks: [
    { key: "octave", text: "octave key", at: [472, 660], to: [215, 600] },
    { key: "left1", n: 1, at: [527, 742], to: [335, 712] },
    { key: "bis", text: "bis", at: [530, 778], to: [335, 766] },
    { key: "left2", n: 2, at: [531, 821], to: [335, 820] },
    { key: "left3", n: 3, at: [552, 861], to: [335, 874] },
    { key: "side-e", text: "side E", at: [368, 1325], to: [245, 1300] },
    { key: "side-c", text: "side C", at: [369, 1382], to: [245, 1360] },
    { key: "side-b-flat", text: "side B♭", at: [368, 1437], to: [245, 1420] },
    { key: "high-f-sharp", text: "high F♯", at: [418, 1470], to: [245, 1480], minor: true },
    { key: "alt-f-sharp", text: "alt F♯", at: [417, 1555], to: [245, 1540], minor: true },
    { key: "e-flat", text: "E♭", at: [385, 1604], to: [245, 1600] },
    { key: "low-c", text: "low C", at: [378, 1662], to: [245, 1660] },
    { key: "right1", n: 1, at: [474, 1428], to: [830, 1408] },
    { key: "right2", n: 2, at: [472, 1513], to: [830, 1489] },
    { key: "right3", n: 3, at: [452, 1583], to: [830, 1558] },
  ],
  notes: [
    { at: [215, 640], text: ["left thumb, behind"] },
    { at: [235, 530], text: ["LEFT HAND"], hand: true },
    { at: [245, 1200], text: ["RIGHT HAND"], hand: true },
    { at: [245, 1250], text: ["side keys"] },
    { at: [245, 1710], text: ["right pinky"] },
    { at: [105, 215], text: ["mouthpiece"] },
    { at: [360, 160], text: ["neck"] },
    { at: [300, 1030], text: ["body"], to: [447, 1030] },
    { at: [600, 2040], text: ["bow"], to: [600, 1990] },
    { at: [962, 1140], text: ["bell"], anchor: "start" },
  ],
  extra: {
    insets: [
      { from: [568, 738], r: 80, at: [840, 410], zoom: 2.5, marks: [
        { key: "palm-e-flat", text: "palm E♭", at: [588, 698], to: [1090, 335] },
        { key: "palm-d", text: "palm D", at: [600, 748], to: [1090, 460] },
        { key: "palm-f", text: "palm F", at: [589, 784], to: [1090, 575] },
        { key: "front-f", text: "front F", at: [520, 702], to: [650, 262], minor: true },
      ], notes: [{ at: [840, 195], text: ["palm keys"] }] },
      { from: [602, 922], r: 56, at: [905, 805], zoom: 2.5, marks: [
        { key: "g-sharp", text: "G♯", at: [590, 884], to: [1110, 715] },
        { key: "low-c-sharp", text: "low C♯", at: [617, 915], to: [1110, 790] },
        { key: "low-b-flat", text: "low B♭", at: [603, 960], to: [1110, 900] },
        { key: "low-b", text: "low B", at: [581, 924], to: [700, 805] },
      ], notes: [{ at: [905, 645], text: ["left pinky"] }] },
    ],
  },
  groups: [
    ["E flat's cup, behind the bow's edge", eFlatCup],
    ["the body, the bow, the bell (one tube), its bands, the bow's guard", tubeParts],
    ["the socket for the neck, its screw", socket],
    ["the neck (the far half of its key's ring behind it), the cork", neck],
    ["the mouthpiece, the ligature and its screws", mouthpiece],
    ["the neck's octave key", octave],
    ["the rods down the left", leftRods],
    ["the highest notes' cups", topCups],
    ["the left hand's stack", upperStack],
    ["the arm to the palm F key's cup, the palm keys, the front F key", palm],
    ["the left hand's pearls", leftPearls],
    ["the left pinky's table, the rods down from it", table],
    ["the bell's rim", rim],
    ["the right hand's stack", lowerStack],
    ["the side keys, the two F sharp keys", side],
    ["the right pinky's keys", pinky],
    ["the low keys: their cups, arms and guards", lowKeys],
    ["the thumb's octave key, behind", [["hidden", "M460 660A12 20 0 1 0 484 660A12 20 0 1 0 460 660Z"]]],
  ],
};
