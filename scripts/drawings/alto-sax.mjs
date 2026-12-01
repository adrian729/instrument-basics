// The alto sax: Yamaha's YAS-62, from its maker's photo (Wikimedia Commons, CC BY-SA 4.0), 877 by 2000 here: the
// photo's 960 by 2188 scaled by 0.91375 (the whole photo).
// Seen from the front and a little from the player's right, a quarter turn short of side on: the bell, which
// stands in front of the body, is to the right of it here, its mouth turned up toward the viewer. So the
// player's right is the picture's left.
//
// How it's built (what's what in the photo, top to bottom):
//   - The mouthpiece (black, a ligature of two rings and a bar round it, its two screws underneath) on the neck's
//     cork; the neck, bent down into the body's socket, which a screw with the maker's plate tightens.
//   - The neck's octave key lies along the top of the neck: its pad near the cork, a bar to its hinge post, then
//     a plate with a round boss (the maker's badge) from which a ring goes down round the neck: the far half of
//     the ring shows right of the neck, the near half crosses in front of it to a foot at the left, which the
//     body's octave lever pushes.
//   - Down the left (the player's right side): the long rods of the side keys and the high F sharp key, from a
//     post at the top to the keys' touches two thirds down: side E (a paddle with a beak, its arm curled over
//     the top), side C and side B flat (two bars) in a column, the high F sharp's long bar nearer the body, and
//     the alternate F sharp under it.
//   - Top of the body: two cups on the front, their arms from the rods at the left; a third lower. On the right
//     side, seen at a slant, the palm F key's cup, whose arm runs down the right side to its touch.
//   - The palm keys stand out to the right (the player's left): E flat on top, D out to the right, F lowest.
//     The front F touch (an oval plate) is just above the first finger's pearl.
//   - The left hand's stack: cups down the front, hinged on a rod at their left (their pointed arms come from
//     the left), with the pearls on them: 1, the small bis pearl, 2; pearl 3 is on a long arm of its own, its
//     cup under it. Then two more cups without pearls, the upper of them G sharp's.
//   - The left pinky's table, right of that: G sharp (an oval) on top, low B (a small plate) and low C sharp (a
//     tall plate) under it with a roller between, low B flat at the bottom across a long slanted roller. From
//     under the table four rods run down to the bell keys.
//   - The right hand's stack: hinged on the right (arms from the right). A cup, then three with the pearls:
//     the first pearl sits at the bottom edge of its cup, the second in the middle, the third at the top.
//   - The right pinky's two touches, left of the body under the stack: E flat above, low C below, together a
//     disc cut by two rollers. E flat's cup is seen edge on at the body's left, a strap round it; low C's long
//     arm sweeps down to its cup on the bow, which has a guard with a ring (the felt it stops against).
//   - On the bell, facing the viewer: the low B flat cup (upper) and the low B cup (lower) under one long guard
//     with two rings, held to the bell by a diamond-shaped foot; the low C sharp cup below them on the bow.
//   - The bow: two bands where it joins the body and the bell, a guard plate round its outside.
//   - Behind, not seen: the thumb's octave key and rest (dashed where the key is), the thumb hook, the strap ring.
//
// Not drawn: posts' feet, springs, screws and the small link arms between keys; the adjusting screws' bridge
// over the right hand's stack; the thinnest rods; the engraving. At the page's size (0.3) anything under 6
// pixels here is thinner than the outline.
import { between, cup, line, loop, oval, pearl, rect, ring, rod, roller, rounded, run, spike, taper, through, tube } from "./lib.mjs";

// ---- The tube: body, bow, bell (one outline), the socket at the top, the bands, the bow's guard ----
const tubeShape = ["shape", `${run(
  through([[385, 346], [384.5, 390], [383, 480], [381.5, 560], [379, 700], [371, 1000], [362, 1320], [353.5, 1640], [352, 1700], [351.5, 1755]]),
  through([[351.5, 1755], [355, 1790], [364, 1830], [379, 1870], [399, 1908], [425, 1938], [455, 1960], [500, 1979], [540, 1992], [570, 1997], [600, 1994], [630, 1981], [652, 1960], [676, 1920], [694, 1880], [705, 1840], [711, 1800], [714, 1760], [718, 1722]]),
  through([[718, 1722], [717.5, 1680], [719.5, 1640], [722, 1600], [725.5, 1560], [729, 1520], [733.5, 1480], [737.5, 1440], [742.5, 1400], [749.5, 1360], [758.5, 1320], [771.5, 1280], [778, 1262]]),
  "M700 1150",
  through([[572, 1138], [568, 1160], [560, 1188], [551, 1210], [546, 1235], [542, 1260], [539, 1285], [537, 1315], [538, 1350], [542, 1400], [550, 1500], [560, 1620], [569, 1700], [575, 1757]]),
  through([[575, 1757], [572, 1778], [560, 1795], [540, 1803], [515, 1800], [498, 1785], [491, 1757]]),
  through([[491, 1757], [490, 1700], [482, 1300], [476, 1000], [470, 700], [464, 400], [464, 346]]),
)}Z`];
const tubeParts = [
  tubeShape,
  line("M386 380H464", 0.6), line("M386 405H420", 0.6),
  line("M350 1707Q420 1717 490 1709", 0.6), line("M351 1751Q420 1761 491 1753", 0.6),
  line("M574 1734Q650 1737 718 1723", 0.6), line("M574 1765Q650 1768 714 1756", 0.6),
  line(through([[690, 1808], [685, 1840], [672, 1880], [650, 1920], [620, 1950], [585, 1968], [550, 1976], [510, 1975], [470, 1965]]), 0.6),
];
const socket = [
  rect(393, 299, 465, 313, 3),
  rect(381, 313, 465.5, 346, 2), line("M381 318H465.500", 0.6),
  rect(403, 320, 453, 338, 2), rect(452, 317, 495.5, 341, 7),
];

// ---- The neck: the far half of the octave key's ring behind it, the tube, the cork ----
const neck = [
  between([[445, 170], [452, 180], [460, 194], [471.5, 220], [477.5, 240], [479, 260], [475, 280], [466, 298]], [[436, 185], [446, 205], [455.5, 220], [463, 240], [464.5, 260], [463, 280], [458, 298]]),
  between(
    [[224, 70], [240, 78.5], [260, 86], [280, 93.5], [300, 102], [320, 110], [340, 118], [360, 126.5], [380, 137.5], [400, 149], [417, 163], [430, 182], [438, 202], [443, 220], [452, 240], [457, 260], [461, 280], [464, 300]],
    [[204, 110], [220, 115.5], [240, 126], [260, 137], [280, 149.5], [300, 161], [320, 173.5], [340, 187], [356, 200], [372.5, 220], [382.5, 240], [387, 260], [389.5, 280], [391.5, 300]],
  ),
  ["shape", "M203 52L214 58L222 66L226 72Q208 78 200 88Q196 99 206 111L190 109L177 106Z"],
];

const mouthpiece = [
  ["shape", `${run(
    through([[1, 16.5], [2.5, 13], [20, 11.5], [40, 11], [60, 10.5], [80, 8.5], [105, 9], [128, 11], [140, 13.5], [160, 21.5], [170, 29], [180, 39.5], [200, 49], [205, 53]]),
    through([[205, 53], [199, 70], [188, 92], [178, 106]]),
    through([[178, 106], [160, 100.5], [140, 99.5], [125, 97], [112, 92], [90, 78], [67, 62.5], [40, 43.5], [20, 31], [2.5, 20], [1, 16.5]]),
  )}Z`],
  tube("M64 80L92 86", 8), tube("M99 101L134 104", 8),
  cup(53, 78, 13, 9.5, 18), cup(86, 101, 14, 10, 18),
  ["shape", `${run(
    through([[88, 1], [77, 11], [68, 28], [63.5, 46], [66, 61], [76, 70.5]]),
    through([[76, 70.5], [92, 80], [106, 88.5], [114, 93.5]]),
    through([[114, 93.5], [109, 78], [108.5, 60], [113, 42], [122, 25], [131, 16]]),
    through([[131, 16], [120, 7], [110, 2.5], [100, 0.7], [88, 1]]),
  )}Z`],
  line(rounded([[94, 8.5], [121, 10.5], [117, 21], [94.5, 17.5]], 3)[1], 0.6),
  line(rounded([[80, 26], [106, 33], [101, 72], [78, 58], [74, 40]], 4)[1], 0.6),
];

// The neck's octave key: the pad, the bar and its hinge post, the plate with the boss, the near half of the ring.
const octave = [
  rect(283, 89, 298, 99, 2),
  between([[276, 78], [285, 76.5], [300, 80], [330, 93], [355, 101], [380, 112], [400, 123]], [[277, 90], [300, 93], [330, 104], [352, 111.5], [375, 122], [390, 134]]),
  rect(328, 96, 343, 125, 6), oval(350, 100, 5),
  ["shape", `${run(
    through([[432, 178], [431, 200], [426, 220], [416, 245], [401, 265], [386, 283], [369, 297], [355, 304], [347, 306]]),
    "M346 311L365 312.500L381 311",
    through([[381, 311], [395, 297], [408, 279], [417, 259], [421, 238], [421, 215], [418, 195], [414, 180]]),
  )}Z`],
  loop([[400, 123], [418, 133], [432, 145], [443, 158], [448, 170], [432, 181], [414, 180], [396, 174], [383, 167], [386, 150], [389, 134]], 0.3),
  cup(421, 152, 20, 16, 25), ring(421, 152, 14, 11, 25, 0.5),
];

// ---- Down the left: the post at the top, the rods, the ball joints where they end ----
const leftRods = [
  ["shape", "M359 349L388 346L388 364L359 359Z"], oval(353, 354, 6.5),
  rect(347, 365, 362, 373, 2),
  rod([[353.5, 373], [352, 410]], 8), rod([[373.5, 375], [376, 410]], 8),
  rod([[331.5, 426], [314, 1208]], 9.5),
  rod([[345, 426], [332, 1208]], 10),
  rod([[363, 426], [352, 1208]], 9),
  rod([[372, 668], [366, 1045]], 9),
  rect(366, 411, 408, 425, 3),
  oval(329, 418, 7.5), oval(342, 418, 7.5), oval(358, 418, 8),
  ["shape", "M321 498L327 493L338 493L338 503L327 503Z"],
];

// The highest notes' cups, each with its arm; the octave pip's cup; the palm F key's cup at a slant.
const topCups = [
  oval(444, 410, 26), spike([383, 431.5], [458, 402.5], 8),
  oval(402, 455, 13),
  oval(422, 501, 28.5), spike([372, 501], [431, 502], 8),
  oval(377, 575, 8), tube("M385 575H404", 9),
  oval(448, 647, 25), spike([368, 645.5], [463, 647], 9),
  cup(468, 460, 18, 31, -8),
];

// The left hand's stack: its cups and their arms, the 3rd finger's arm, the G sharp cup and the one under it.
const upperStack = [
  oval(440, 726, 34), spike([368, 722.5], [436, 721.5], 9),
  oval(440, 815, 34), spike([390, 818.5], [456, 820], 7), spike([368, 833.5], [456, 835], 7),
  oval(366, 793, 8), tube("M374 793H404", 9),
  ["shape", "M343 880.500L347 877L486 873L486 881L347 884Z"],
  oval(448, 927, 37), spike([362, 927], [476, 927], 10),
  oval(370, 945, 8), tube("M378 945H406", 9),
  cup(437, 1020, 35, 46), spike([345, 1023], [470, 1023], 8),
  rod([[475, 980], [475, 1080]], 8),
  spike([392, 1072], [489, 1072], 7),
  oval(446, 1139, 44), spike([355, 1140], [468, 1139.5], 8),
  oval(350, 1040, 8), oval(370, 1040, 7), oval(477, 970, 9), oval(477, 1088, 9), oval(368, 1178, 9),
];

// The palm keys: the F key's arm all the way down from its cup, the hinges, D's arm and touch (behind), then
// E flat's and F's touches. The front F key's touch.
const palm = [
  rect(457, 505, 488, 520, 7),
  rounded([[427, 577], [450, 567], [488, 572], [490, 592], [450, 598], [428, 592]], 4),
  tube("M508 708L530 713L552 722L562 728", 8),
  loop([[558, 725], [566, 722], [572, 735], [576, 755], [578, 780], [574, 795], [568, 793], [564, 775], [561, 755], [558, 738]]),
  tube("M516 650L535 669", 9),
  tube(through([[474, 470], [483, 500], [488, 530], [490, 560], [493, 590], [498, 615], [504, 640], [506, 670], [505, 700], [505, 730], [511, 750], [524, 762], [540, 769]]), 12),
  loop([[533, 668], [540, 664], [547, 670], [554, 690], [559, 715], [560, 732], [555, 740], [549, 734], [545, 715], [540, 695], [535, 680]]),
  loop([[537, 766], [548, 765], [555, 778], [560, 800], [562, 825], [558, 839], [552, 836], [547, 818], [543, 798], [538, 780]]),
  cup(462, 688, 26, 16, -22),
];

const leftPearls = [pearl(471, 736, 22), pearl(478.5, 782, 16), pearl(478, 830, 22), pearl(508, 876, 22)];

// The left pinky's table: G sharp's arm from the body and its lever down, the touches, the rollers; the arm
// under it and the rods down to the bell keys.
const table = [
  rod([[495, 1030], [495, 1345]], 8), rod([[508.5, 1030], [508.5, 1345]], 8), rod([[522.5, 1030], [522.5, 1345]], 9),
  tube(through([[527, 952], [512, 962], [500, 973], [489, 988], [483, 1005], [483, 1028]]), 8),
  rect(489, 914, 502, 938, 3),
  ["shape", "M502 920L524 922L530 921L530 950L521 950L520 934L502 933Z"],
  oval(527, 967, 8),
  spike([492, 1022], [552, 1022], 7, true),
  rounded([[573, 922], [589, 920], [596, 940], [596, 985], [591, 1001], [583, 981], [573, 977]], 4),
  rounded([[535, 951], [551, 949], [552, 986], [538, 996], [535, 990]], 3),
  loop([[545, 1010], [566, 1000], [586, 987], [593, 1002], [592, 1018], [572, 1030], [553, 1042], [541, 1034], [538, 1020]], 0.4),
  cup(557, 925, 25, 15, -58),
  roller([563.5, 953], [563.5, 969], 17), roller([551, 1002.5], [580, 982.5], 18),
];

// The bell's rim, over the top of the bell and the table's corner: its bead, the bore inside.
const rim = [
  cup(708.7, 1139.3, 187, 92, 31), ring(708.7, 1139.3, 178, 84, 31, 0.6),
  ring(700, 1156, 138, 47, 31, 0.5),
  tube(through([[528, 1196], [545, 1198], [556, 1210], [560, 1228]]), 8),
];

// The right hand's stack: the cups, their arms from the right, the pearls.
const lowerStack = [
  spike([342, 1200], [437, 1200.5], 6),
  oval(430, 1261, 47), spike([490, 1229], [417, 1229], 6), spike([490, 1258], [420, 1260], 7),
  oval(430, 1361, 50), spike([486, 1362], [415, 1365], 7),
  oval(432, 1512, 55), spike([492, 1512], [452, 1512], 7),
  cup(422, 1659, 48, 54), spike([486, 1646], [406, 1647], 8),
  pearl(412, 1416, 22), pearl(423, 1516, 23.5), pearl(401, 1604, 23),
];

// The side keys (E's arm curled over the top), the two F sharp keys, their rods and joints.
const side = [
  rod([[314, 1226], [311, 1512]], 10), rod([[327, 1262], [326, 1450]], 8),
  spike([335, 1170], [291, 1169], 10),
  tube(through([[300, 1242], [297, 1215], [298, 1192], [306, 1181], [330, 1178]]), 9),
  tube(through([[306, 1383], [322, 1380], [334, 1366], [338, 1345], [337, 1320]]), 8),
  tube("M307 1335L322 1333", 8), oval(325, 1332, 6), oval(325, 1455, 6),
  oval(311, 1216, 8), oval(330, 1218, 9), oval(351, 1216, 8), oval(331, 1252, 9), oval(352, 1250, 8),
  loop([[273, 1241], [283, 1238], [296, 1242], [305, 1252], [308, 1275], [308, 1298], [303, 1306], [291, 1306], [286, 1295], [284, 1270], [280, 1252]], 0.4),
  rect(285, 1309, 307, 1371, 6), rect(284, 1375, 306, 1439, 6),
  rounded([[342, 1396], [365, 1396], [361, 1498], [338, 1498]], 7),
  ["shape", "M301 1509L306 1507L357 1520L357 1528L301 1517Z"],
  tube("M317 1533H340", 10), oval(308, 1532, 9),
  loop([[339, 1523], [350, 1520], [362, 1524], [365, 1540], [367, 1556], [362, 1572], [356, 1588], [346, 1592], [338, 1588], [337, 1560], [337, 1540]], 0.4),
  tube("M299 1600H356", 13), oval(289, 1599, 10),
];

// The right pinky's keys: their rods, the two touches and the rollers between.
const pinky = [
  rod([[287, 1612], [287, 1800]], 9), rod([[300, 1700], [300, 1800]], 8),
  rounded([[288, 1640], [291, 1625], [303, 1615], [320, 1613], [336, 1618], [347, 1630], [351, 1648], [349, 1664], [338, 1656], [303, 1638]], 5),
  rounded([[281, 1660], [296, 1664], [334, 1684], [347, 1672], [348, 1682], [342, 1695], [325, 1705], [305, 1705], [289, 1695], [282, 1680]], 5),
  roller([304, 1643], [337, 1660], 11), roller([300, 1661], [335, 1679], 11),
];

// E flat's cup, edge on, behind the body's edge.
const eFlatCup = [cup(341, 1763, 12, 33)];

// The low keys: E flat's strap, low C's arm, cup and guard; the bell keys' cups, their arms, the long guard and
// its foot; low C sharp's cup and arm.
const lowKeys = [
  tube(through([[318, 1716], [326, 1740], [331, 1770], [334, 1800], [335, 1830], [334, 1860], [338, 1872]]), 9),
  tube("M296 1815L348 1800", 12), oval(286, 1818, 10),
  cup(426, 1880, 36, 44, -10),
  loop([[338, 1858], [347, 1863], [362, 1880], [385, 1893], [410, 1902], [435, 1917], [458, 1924], [484, 1925], [488, 1934], [471, 1945], [455, 1960], [435, 1974], [405, 1981], [378, 1975], [357, 1957], [343, 1930], [336, 1895]], 0.4),
  loop([[346, 1882], [352, 1895], [356, 1915], [354, 1932], [349, 1920], [345, 1900]], 0.4),
  loop([[414, 1933], [430, 1930], [440, 1938], [432, 1952], [418, 1962], [412, 1950]], 0.4),
  ring(382, 1931, 21, 21, 0, 0.6), oval(382, 1931, 8),
  taper(through([[279, 1773], [310, 1777], [330, 1790], [350, 1812], [370, 1846], [390, 1876], [408, 1898], [423, 1910]]), [[0, 9], [0.8, 9], [1, 1.5]]),
  cup(527, 1497, 37, 70), cup(531, 1680, 37, 72),
  taper(through([[488, 1345], [497, 1400], [506, 1435], [515, 1462]]), [[0, 12], [0.6, 11], [1, 1.5]]),
  taper(through([[486, 1590], [500, 1625], [518, 1660]]), [[0, 11], [0.5, 10], [1, 1.5]]),
  tube("M578 1560L612 1588", 8), tube("M578 1622L612 1596", 8),
  line(rounded([[618, 1532], [650, 1578], [615, 1640], [598, 1586]], 3)[1]),
  oval(620, 1590, 9),
  between(
    [[518, 1400], [537, 1418], [551, 1444], [558, 1474], [561, 1510], [562, 1560], [562, 1610], [561, 1660], [558, 1705], [551, 1740], [538, 1764]],
    [[524, 1393], [548, 1412], [565, 1440], [573, 1472], [577, 1510], [578, 1560], [578, 1610], [577, 1660], [574, 1705], [567, 1742], [552, 1768]],
  ),
  loop([[503, 1392], [518, 1400], [537, 1418], [551, 1444], [558, 1474], [561, 1510], [562, 1560], [562, 1610], [561, 1660], [558, 1705], [551, 1740], [538, 1764], [518, 1772], [500, 1767], [504, 1748], [511, 1718], [509, 1690], [516, 1668], [530, 1654], [540, 1625], [541, 1580], [538, 1540], [529, 1518], [514, 1503], [512, 1486], [518, 1468], [513, 1440], [505, 1410]], 0.35),
  ring(533, 1492, 14, 14, 0, 0.6), oval(533, 1492, 7),
  ring(531, 1689, 14, 14, 0, 0.6), oval(531, 1689, 7),
  cup(552, 1849, 45, 63, -8),
  oval(488, 1770, 8),
  taper(through([[493, 1774], [505, 1782], [520, 1802], [540, 1835], [556, 1864]]), [[0, 10], [0.6, 11], [1, 1.5]]),
];

export default {
  head: [
    "The alto sax, drawn (../art.ts): after Yamaha Corporation's photo of the YAS-62 alto saxophone (Wikimedia Commons, CC BY-SA 4.0), and like it under",
    "CC BY-SA 4.0. Built from its measured parts by scripts/drawings/alto-sax.mjs.",
  ],
  width: 877, height: 2000, scale: 0.3, box: [-20, -50, 1140, 2040],
  marks: [
    { key: "left1", n: 1, at: [471, 736], to: [471, 736] },
    { key: "left2", n: 2, at: [478, 830], to: [478, 830] },
    { key: "left3", n: 3, at: [508, 876], to: [508, 876] },
    { key: "right1", n: 1, at: [412, 1416], to: [412, 1416] },
    { key: "right2", n: 2, at: [423, 1516], to: [423, 1516] },
    { key: "right3", n: 3, at: [401, 1604], to: [401, 1604] },
    { key: "octave", text: "octave key", at: [396, 775], to: [110, 740] },
    { key: "side-e", text: "side E", at: [295, 1272], to: [110, 1268] },
    { key: "side-c", text: "side C", at: [296, 1340], to: [110, 1336] },
    { key: "side-b-flat", text: "side B♭", at: [295, 1407], to: [110, 1404] },
    { key: "high-f-sharp", text: "high F♯", at: [351, 1450], to: [110, 1472], minor: true },
    { key: "alt-f-sharp", text: "alt F♯", at: [350, 1556], to: [110, 1540], minor: true },
    { key: "e-flat", text: "E♭", at: [318, 1630], to: [110, 1652] },
    { key: "low-c", text: "low C", at: [312, 1692], to: [110, 1716] },
  ],
  notes: [
    { at: [80, -26], text: ["mouthpiece"] },
    { at: [250, 215], text: ["neck"], to: [318, 165] },
    { at: [110, 812], text: ["left thumb,", "behind"] },
    { at: [110, 650], text: ["LEFT HAND"], hand: true },
    { at: [110, 1150], text: ["RIGHT HAND"], hand: true },
    { at: [110, 1212], text: ["side keys"] },
    { at: [110, 1600], text: ["right pinky"] },
    { at: [190, 990], text: ["body"], to: [373, 990] },
    { at: [700, 2000], text: ["bow"], anchor: "start", to: [650, 1962] },
    { at: [900, 1300], text: ["bell"], anchor: "start", to: [858, 1254] },
    { at: [1040, 395], text: ["palm keys"] },
    { at: [1040, 712], text: ["left pinky"] },
  ],
  extra: {
    insets: [
      { from: [515, 752], r: 110, at: [770, 540], zoom: 1.5, marks: [
        { key: "front-f", text: "front F", at: [462, 688], to: [650, 345], minor: true },
        { key: "palm-e-flat", text: "palm E♭", at: [548, 705], to: [1040, 450] },
        { key: "palm-d", text: "palm D", at: [569, 762], to: [1040, 555] },
        { key: "palm-f", text: "palm F", at: [552, 805], to: [1040, 640] },
        { key: "bis", text: "bis", at: [478, 782], to: [555, 610] },
      ] },
      { from: [565, 961], r: 62, at: [830, 860], zoom: 2.2, marks: [
        { key: "g-sharp", text: "G♯", at: [557, 925], to: [1040, 770] },
        { key: "low-c-sharp", text: "low C♯", at: [586, 955], to: [1040, 850] },
        { key: "low-b", text: "low B", at: [543, 970], to: [652, 728] },
        { key: "low-b-flat", text: "low B♭", at: [566, 1014], to: [1040, 990] },
      ] },
    ],
  },
  groups: [
    ["E flat's cup, behind the body's edge", eFlatCup],
    ["the body, the bow, the bell (one tube), its bands, the bow's guard", tubeParts],
    ["the socket for the neck, its screw", socket],
    ["the neck (the far half of its key's ring behind it), the cork", neck],
    ["the mouthpiece, the ligature and its screws", mouthpiece],
    ["the neck's octave key", octave],
    ["the rods down the left", leftRods],
    ["the highest notes' cups", topCups],
    ["the left hand's stack", upperStack],
    ["the palm keys, the front F key", palm],
    ["the left hand's pearls", leftPearls],
    ["the left pinky's table, the rods down from it", table],
    ["the bell's rim", rim],
    ["the right hand's stack", lowerStack],
    ["the side keys, the two F sharp keys", side],
    ["the right pinky's keys", pinky],
    ["the low keys: their cups, arms and guards", lowKeys],
    ["the thumb's octave key, behind", [["hidden", "M384 775A12 20 0 1 0 408 775A12 20 0 1 0 384 775Z"]]],
  ],
};
