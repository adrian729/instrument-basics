// The German-system clarinet, from Yamaha's photo of the YCL-457II-22: the instrument from the front, the
// mouthpiece at the left once the photo is laid down (the page stands it up again: the drawing's top is the
// player's left, its bottom the player's right). Everything is in the drawing's pixels: the photo's (981 x 5000,
// turned a quarter turn, cropped from (138, 222)) by 0.425.
//
// How it's built, from the mouthpiece (what differs from the Boehm clarinet's, ./clarinet.mjs, first):
//
// - The ligature is a leather sleeve, its screw (one, with a knurled head that hangs on the player's right)
//   on the front; the bell has no ring at its rim.
// - The rings (six: every finger hole has one) turn on a rod along the player's LEFT of the upper joint, and
//   one along the player's right of the lower. A second, shorter rod under the upper one carries the two
//   sliver keys (F between left 1 and 2, E♭ between left 2 and 3): each a paddle that hangs down beside the
//   hole below it, over a small pad.
// - The register key's cup is on the front, high on the player's left (seen from its edge at the body's edge);
//   its lever goes round the body to the thumb's touch behind (dashed). The thumb's hole has no ring.
// - The A key and the side G♯ key as the Boehm's (the G♯'s touch a long spoon over the A key's; its arm crossing
//   the A key's bar to its cup).
// - The four side keys: one cup shows, at the body's edge on the player's right; their levers run down outside
//   the body, bending out round the posts, to four touches beside the joint (two round, one oval, one long).
// - The C♯ key: a wide touch at the top of the body's left, an S-shaped arm across the front to its hinge on
//   the right. A round button on the ring between the joints carries the upper joint's ring keys on to the
//   lower's.
// - Lower joint, on the front: a small pad above right 1's ring; a bigger pad between right 1 and 2, linked
//   to right 2's ring; the sliver B♭ key, a wide paddle between right 2 and 3, hinged at the top.
// - The right pinky's two keys, G♯ and F, are flat plates side by side with a black roller each where they
//   meet. G♯'s cup is on the other side of its hinge (seen from its edge at the top, under the long levers).
// - The left pinky's: E and F♯ are two plates beside the C♯ key (one behind the other from here), a black
//   roller at each one's end; this model's two extra levers (G♯ and B♭) are the two teardrops further out.
//   Their levers run along the top, one behind another, humped over the G♯ cup, to the keys down the joint: two
//   open cups on the player's right, and the last on the left by the bell, on a see-saw.
//
// Not drawn: screws and springs, the flat springs under the rods, the cups hidden under the body's edge.
import { band, bar, between, cup, line, loop, oval, P, post, rect, ringKey, roller, rounded, shape, through, tube } from "./lib.mjs";

const hidden = (d) => ["hidden", d];
const circle = (cx, cy, r) => oval(cx, cy, r)[1];
const hole = (cx, cy, R, r) => [oval(cx, cy, R), ["fill", circle(cx, cy, r)]]; // (a ring whose arm is its own part)

// ---- The body ----
const body = [
  shape(`${through([[213, 68.5], [190, 69.8], [150, 72], [105, 74.7], [100, 75.2], [95, 75.3], [91, 76.6], [75, 77.5], [60, 78.6], [45, 79.7], [30, 81.8], [20, 84], [10, 86.3], [5, 88.5], [1.8, 93], [0.4, 100], [0.4, 113.5], [1.8, 120.5], [5, 125.5], [10, 129], [20, 131.4], [30, 133.9], [45, 135.1], [60, 136], [75, 137.3], [91, 138.2], [95, 139.8], [100, 140.5], [105, 141.5], [150, 143.6], [190, 145.5], [213, 147.6]], 0.35)}Z`),
  line("M62 79.600C80 84 85.500 98 85.500 107.500C85.500 117 80 131 62 135.200", 0.6), // (the beak's slope ends)
  line("M91 77V138M97.500 75.500V140", 0.5),
  // the ligature: its sleeve, the slit down its middle, the screw's bar and blocks, its head
  shape(`${through([[102, 70], [125, 65.8], [160, 65.2], [183, 63.6], [187, 65.5], [186.5, 77], [180, 84], [172.5, 91], [170, 100], [170, 115], [172.5, 124], [180, 131], [186.5, 138], [187, 150.5], [183, 152.2], [160, 150.8], [125, 149.2], [102, 146.5], [101, 130], [101, 85]], 0.3)}Z`),
  rect(107, 101.5, 168, 110.5, 4),
  rect(133, 77, 139.5, 152),
  rect(129.5, 82, 143, 94, 1.5),
  rect(129.5, 118, 143, 130, 1.5),
  shape("M123.5 152H151.5V172Q151.5 183 137.5 183Q123.5 183 123.5 172Z"),
  line("M130.500 155V178M137.500 155V180M144.500 155V178", 0.5),
  // the barrel, the joints, the bell
  between([[234, 68.6], [240, 68.9], [250, 67.7], [270, 65.2], [290, 64.4], [310, 64.2], [330, 64.6], [345, 65.4], [358, 65]], [[234, 148.6], [240, 148.5], [250, 148.3], [270, 150.4], [290, 152.1], [310, 152.8], [330, 152], [345, 151.3], [358, 151.8]]),
  shape("M376 65L392 65.900L420 66.600L440 66.900L550 67.500L700 66.600L966 66.200V144.200L500 146.900L480 147L440 148.300L420 148.600L400 149.600L392 150.200L376 151.600Z"),
  shape("M986 65.600L1300 68L1520 67.600L1560 66.800L1620 64.300L1646 63V153.600L1620 152L1560 150.900L1520 150L1440 148.300L1350 147L986 144.400Z"),
  shape(`${through([[1660, 61.5], [1690, 61.2], [1720, 60], [1760, 57], [1800, 53.4], [1840, 48.9], [1880, 44.2], [1910, 39.8], [1930, 34.3], [1945, 23.2], [1955, 11.5], [1962, 7], [1968, 5.5], [1974, 5.7], [1980, 7.5], [1986, 12.5], [1992, 26], [1996, 39.5], [1998.3, 62], [1999.6, 110], [1997.6, 158], [1996, 168.4], [1992, 187.6], [1986, 204.2], [1980, 211.2], [1974, 214.2], [1968, 215.5], [1962, 214.9], [1955, 212.1], [1945, 201.2], [1930, 186.5], [1910, 180], [1880, 175.1], [1840, 169.6], [1800, 165.1], [1760, 161.5], [1720, 157.4], [1690, 156.2], [1660, 155.6]])}Z`),
  line(through([[1958, 14.5], [1964, 30], [1969, 60], [1971, 110], [1969, 160], [1964, 190], [1958, 207.5]]), 0.7), // (the rim's lip)
  band(212.5, 236.5, 67, 149, 3.5, [218.5, 230.5]),
  band(353.5, 380.5, 62, 153.5, 3, [360, 374]),
  band(963, 988.5, 65.8, 144, 0, [968.5, 983]),
  band(1643, 1669.5, 62, 155.5, -5.5, [1649.5, 1663]),
];

// ---- The upper joint ----
const upper = [
  // the register key: its cup from its edge (on its chimney), its lever going round to the back
  rounded([[471, 51.5], [480.5, 48.5], [512, 50.5, 4], [516.5, 55, 4], [516.5, 66.5], [511, 67.5], [484, 64.5], [479, 60.5], [471, 60.5]], 1.5),
  rect(446.5, 62, 469.5, 76, 2),
  rect(443.5, 51, 472, 64.5, 6),
  // the side keys: the cup at the body's edge, the two levers (the outer one bending out round the posts)
  tube(through([[534, 150], [628, 150], [642, 151.2], [656, 153], [700, 153.2], [712, 154.5], [720, 157], [726, 159.5], [732, 157], [745, 154.5], [770, 154], [790, 155.5], [800, 158.5], [808, 162], [814, 160.5], [822, 157.5], [835, 155.8], [850, 155.2], [866, 156.5], [880, 159], [890, 162.5], [898, 168]]), 6.6),
  tube("M540 146.500H880", 6.4),
  cup(527, 144.2, 16, 10.3, -6),
  rect(566.5, 135.5, 578, 155, 4.5),
  post([723.5, 146.5], 5.5, [723.5, 136.5]),
  post([807.5, 147], 6, [808, 136]),
  post([881.5, 148.5], 5.5, [882, 137.5]),
  // the side keys' hinge and touches (the long one under the oval one), the C♯ key's hinge
  tube("M888 151.500H958", 6.4),
  tube("M934 163L931.500 152", 5),
  tube("M957 160L952.500 152", 5),
  loop([[980, 169], [990, 165.5], [1000, 163.7], [1015, 163.3], [1026, 164.5], [1030.5, 167], [1027, 169.8], [1015, 171], [1000, 171.2], [988, 171.3]], 0.45),
  rect(1016.5, 156.5, 1026.5, 164.5, 1),
  cup(964.5, 165.3, 15.8, 7, -11),
  cup(934.5, 170, 10.2, 8.8, -10),
  oval(906.5, 175.5, 10.3, 10.6),
  tube("M901 139.500H942", 7),
  post([895.5, 139], 6, [896, 130.5]),
  post([947.5, 139], 6, [948.5, 131.5]),
  // the A key's cross axle and posts, the side G♯ key's hinge and posts
  tube("M647.500 91V125", 7),
  post([647.5, 88], 5.5),
  post([647.5, 128], 6),
  tube("M585 79.300L631 77.300", 8),
  post([579.5, 79.5], 6, [581, 88.5]),
  post([636, 77], 6, [636.5, 86.5]),
  // the A key: its cup, bar and touch (a peg at its end)
  oval(589, 107, 16.5),
  shape("M583 107.600L604 103.700H649V110.500H604Z"),
  rect(692, 104, 701, 111, 1.5),
  loop([[648, 107], [653, 99], [662, 94], [672, 92], [682, 93.5], [690, 98], [694.5, 105], [694.5, 110], [690, 116.5], [682, 121], [672, 123], [662, 122], [653, 116]]),
  // the side G♯ key: its cup, the arm over the A key's bar, the touch
  oval(625.5, 123.5, 14.5),
  bar([622.5, 76], [624, 129], 7, 0, 12),
  loop([[603, 71], [612, 68.5], [620, 63.5], [632, 59], [650, 53.5], [670, 50], [690, 48.5], [705, 49.5], [714, 53], [718.5, 58.5], [717, 63.5], [712, 66.5], [700, 67.5], [680, 66.5], [665, 64], [650, 61], [640, 61.5], [632, 64.5], [628, 69], [626.5, 74.5], [604, 75.5]], 0.45),
  // along the player's left: the posts' tops, the plate over the rods, the two rods and their posts
  rect(737, 43.5, 746.5, 58, 3),
  rect(799.5, 43.5, 808.5, 55, 3),
  rect(771, 51, 849, 56.5, 1),
  tube("M745 60.500H882", 6.4),
  tube("M757 71.800H870", 7),
  post([727.5, 58.5], 6, [728, 69]),
  post([804, 59.5], 6),
  post([898.5, 58], 5.5, [898.5, 69]),
  post([751, 71], 5.5, [751, 80.5]),
  post([790, 71], 5.5, [790, 80.5]),
  post([832, 71], 5.5, [832, 80.5]),
  post([875, 71], 5.5, [875, 80.5]),
  // left 1's ring (its arm up to the rod), the sliver F key over its pad, left 2's ring, the sliver E♭ key, left 3's
  bar([741.5, 92], [741.5, 46], 9.5, 0, 6),
  hole(722.5, 104.5, 20.8, 16.5),
  oval(752.5, 121.5, 12),
  loop([[759.5, 62], [767, 62], [768, 80], [771, 90], [776, 100], [779.5, 110], [780, 118], [777, 125], [770, 129], [763, 128.5], [760, 124], [759.5, 100], [759.5, 80]], 0.4),
  ringKey([812.5, 105], 20.8, 16.5, [813, 52.5], 9.5, 7, 6),
  oval(843, 121.5, 11.5),
  loop([[843.5, 62], [850.5, 62], [852, 75], [855, 85], [860, 95], [865, 105], [868, 113], [868, 120], [865, 126], [859, 129.5], [855, 129.5], [851.5, 125], [850, 115], [849, 105], [847, 95], [845, 80]], 0.4),
  bar([886.3, 90], [886.3, 51], 8, 0, 6),
  hole(907, 103.5, 21, 16.5),
  // the C♯ key's touch and arm; the button between the joints
  loop([[928, 49], [931, 42], [940, 39.5], [952, 40], [959, 43], [961.5, 50], [961, 60], [960, 70], [958.5, 80], [958, 90], [958.5, 100], [957, 108], [950, 115], [945, 122], [942, 130], [941.5, 138], [941.5, 143], [934.5, 143], [934, 138], [934, 130], [936, 122], [940, 115], [945, 108], [948, 100], [948, 92], [945, 83], [940, 76], [934, 70], [930, 65], [928, 58]], 0.4),
  oval(973.5, 106.5, 9.5),
  line("M967.500 107H979.500", 0.6),
];

// ---- The lower joint ----
const LEVERS = [[1052, 21], [1056, 28], [1062, 33.5], [1072, 35.8], [1090, 36], [1170, 36], [1190, 36.3], [1200, 39.5], [1210, 46], [1221, 51.5], [1236, 54], [1252, 54], [1263, 52.5], [1273, 48], [1281, 42], [1290, 38], [1300, 35.8], [1320, 35.3], [1337, 37], [1347, 41], [1355, 47], [1364, 52], [1380, 54.5], [1420, 56], [1460, 58.5], [1493, 62.5]];
const lower = [
  // under the levers: the pillars they stand on, the small pad above right 1, the sliver key's hinge
  rect(1055, 53, 1062, 67, 1),
  oval(1027.8, 71.7, 10.5),
  post([1089.5, 66], 5.5),
  tube("M1133 67.500L1178 63.500", 7),
  post([1127, 68], 6, [1128, 77.5]),
  post([1184.5, 62.5], 6, [1184.5, 71]),
  post([1206, 69.5], 6, [1206.5, 78.5]),
  // the G♯ key's cup, from its edge, its arm down to its hinge; the pegs and the see-saw by the bell
  rect(1294, 62, 1336, 75.5, 4),
  shape("M1288 66.500V58Q1288 50.500 1299 50.500H1328Q1339 50.500 1339 58V66.500Q1339 68.500 1337 68.500H1290Q1288 68.500 1288 66.500Z"),
  rect(1403.5, 62, 1416, 76, 4),
  tube("M1508 60.500H1570", 6.8),
  tube("M1534.500 59V67", 7),
  post([1533.5, 52.5], 6.5),
  post([1535, 73], 6.2, [1536, 82]),
  rect(1496.5, 52.5, 1506.5, 67, 3),
  cup(1587, 65, 26, 14.5, 4),
  line("M1563 66C1572 72.500 1596 76.500 1612 66.500", 0.5),
  // the two axles and their posts, the keys on them: the cups' arms, the long lever on the second
  tube("M1274 92H1453", 7),
  tube("M1313 107H1485", 7),
  post([1267.5, 92], 6, [1268.5, 100]),
  post([1345, 92], 6),
  post([1459.5, 92.5], 6, [1459.5, 101]),
  post([1491.5, 107.5], 6.3),
  [oval(1398.5, 150, 25, 16.5), bar([1401, 86.5], [1399.5, 152], 7.5, 5, 34)],
  [oval(1477.5, 150.5, 25.5, 18), bar([1480, 81], [1478.5, 153], 6.8, 0, 36)],
  [bar([1389.3, 99.5], [1388.5, 161], 7.5), oval(1388.5, 162, 4.6, 3)],
  [bar([1445, 58], [1445, 98], 8.5), oval(1444.5, 58.5, 4.6, 2.8)],
  bar([1312.5, 59], [1316, 97], 8, 5, 0),
  // the left pinky's: the F♯ plate and its roller, the E plate and its lever in front, the two extra levers'
  // teardrops and the long levers from them
  loop([[965.5, 47], [968, 41], [975, 37.5], [985, 35], [1000, 33], [1012, 32], [1022, 32], [1030, 33.5], [1045, 33.5], [1058, 33], [1058, 41], [1040, 41], [1020, 42], [1000, 46], [975.5, 50]], 0.4),
  roller([979, 43.5], [1014, 38], 7),
  loop([[970, 46.5], [990, 45.5], [1010, 43.5], [1030, 41], [1045, 40.5], [1060, 41], [1100, 42], [1150, 42], [1180, 42.5], [1190, 44.5], [1193, 50], [1192, 60], [1186.5, 62], [1182, 58], [1181, 53], [1175, 52], [1150, 52], [1100, 52], [1060, 50.5], [1045, 51], [1030, 54], [1015, 58.5], [1000, 61.5], [985, 63], [972, 63], [968, 61], [965.5, 57], [966.5, 50]], 0.35),
  tube(through(LEVERS), 10.6),
  line(through(LEVERS.slice(2).map(([x, y]) => [x, y - 1.5])), 0.5),
  loop([[1018, 25], [1024, 21], [1033, 19.5], [1044, 20], [1050, 22], [1047, 27.5], [1040, 30.5], [1033, 31], [1024, 29.5]], 0.5),
  loop([[1020, 12.5], [1026, 8.5], [1035, 6.5], [1045, 9], [1054.5, 18.5], [1050, 21], [1042, 19.5], [1035, 19], [1026, 17.5]], 0.5),
  // on the front: the rod and its posts, the pad (linked to right 2's ring), the rings, the sliver B♭ key
  tube("M1056 146.400H1223", 6),
  post([1050, 146], 5.5, [1051, 135.5]),
  post([1228.5, 148], 6, [1228.5, 136.5]),
  shape(`${through([[1050, 120], [1056, 128], [1059, 138], [1060, 148], [1064, 153.5], [1067, 148], [1066.5, 137], [1063, 125], [1058, 116]], 0.4)}Z`),
  hole(1039.5, 100.5, 21, 16.5),
  oval(1093.7, 88.5, 17.2),
  tube("M1099 81.500C1104 76.800 1114 76.500 1121.500 84", 4),
  oval(1096.8, 83.2, 4.6),
  bar([1095.5, 90], [1096.8, 154], 6.8, 18, 5),
  ringKey([1133, 100.5], 21, 16.5, [1134.5, 158], 8.5, 7, 6),
  loop([[1150.5, 60], [1157.5, 60], [1158, 72], [1165, 78.5], [1175, 79], [1183, 80.5], [1187, 86], [1189, 100], [1187, 112], [1183, 122], [1178, 130], [1170, 135], [1160, 135.5], [1153, 134], [1151, 131], [1154, 125], [1158, 115], [1161, 105], [1163, 95], [1162, 84], [1158, 78], [1153, 72], [1151, 64]], 0.4),
  bar([1204.5, 120], [1205, 158.5], 9.5, 0, 5),
  hole(1223, 101.5, 24, 18),
  // on the player's right, under the rod: the thumb rest's peg, a flat lever, an axle's end
  rect(1172.5, 141, 1181.5, 166.5, 2),
  shape("M1182 151H1240L1246 158L1245 164L1240 162.500L1230 160L1215 159L1205 160L1195 161.500L1182 162Z"),
  tube("M1245 163L1249 173.500", 6.5),
  // the right pinky's: the hinge's post and G♯'s arm, the two plates, their rollers
  bar([1285.3, 83], [1285.3, 114], 7.5, 5, 0),
  post([1295.5, 104], 6),
  loop([[1284, 111.5], [1275, 113.5], [1265, 117], [1256, 122], [1248, 129], [1242, 138], [1239.5, 147], [1240, 155], [1243, 161], [1250, 165], [1260, 166.5], [1270, 165.5], [1277, 163.5], [1283, 150], [1289, 135], [1291, 126], [1290.5, 113]], 0.4),
  loop([[1304.5, 101], [1312, 101], [1312.5, 113], [1319, 119], [1324.5, 128], [1327, 138], [1326.5, 148], [1323, 158], [1317, 167], [1309, 174], [1300, 178], [1291, 178.5], [1284, 176], [1279, 171], [1277.5, 164], [1283, 150], [1289, 135], [1291.5, 128], [1298, 124], [1303, 116], [1304.5, 108]], 0.4),
  roller([1283, 132.5], [1272.5, 158], 8.4),
  roller([1296.5, 135.5], [1285.5, 160.5], 10),
];

// ---- Behind: the thumb's hole, the register key's touch and the lever round to its cup ----
const behind = [
  hidden(circle(677.5, 107.5, 11)),
  hidden("M597 99C611 95.500 621 89 637 89C652 89 662 93.500 662 100C662 106.500 652 111 637 111C621 111 611 103.500 597 99Z"),
  hidden("M597 99C570 94 548 70 517 63.500"),
];

export default {
  head: [
    "The German-system clarinet, drawn (../art.ts): after Yamaha Corporation's photo of the YCL-457II-22 clarinet (Wikimedia Commons, CC BY-SA 4.0),",
    "and like it under CC BY-SA 4.0. Built from its measured parts by scripts/drawings/german-clarinet.mjs.",
  ],
  width: 2000,
  height: 220,
  scale: 0.5,
  box: [-235, -20, 462, 2020],
  marks: [
    { key: "left1", n: 1, at: [722.5, 104.5], to: [230, 722] },
    { key: "left2", n: 2, at: [812.5, 105], to: [230, 812] },
    { key: "left3", n: 3, at: [907, 103.5], to: [230, 907] },
    { key: "sliver-f", text: "sliver F", at: [771, 113], to: [320, 767] },
    { key: "sliver-e-flat", text: "sliver E♭", at: [859.5, 114], to: [320, 857] },
    { key: "right1", n: 1, at: [1039.5, 100.5], to: [0, 1039] },
    { key: "right2", n: 2, at: [1133, 100.5], to: [0, 1133] },
    { key: "right3", n: 3, at: [1223, 101.5], to: [0, 1223] },
    { key: "sliver-b-flat", text: "sliver B♭", at: [1175, 110], to: [-100, 1178] },
    { key: "side1", text: "1", at: [906.5, 177], to: [-40, 895] },
    { key: "side2", text: "2", at: [934.5, 171], to: [-40, 933] },
    { key: "side3", text: "3", at: [964.5, 166], to: [-40, 971] },
    { key: "side4", text: "4", at: [1008, 167.3], to: [-40, 1009] },
  ],
  notes: [
    { at: [-40, 60], text: ["mouthpiece"], anchor: "end", to: [60, 136] },
    { at: [-40, 300], text: ["barrel"], anchor: "end", to: [300, 152.5] },
    { at: [-40, 450], text: ["upper joint"], anchor: "end", to: [450, 148.2] },
    { at: [250, 1626], text: ["lower joint"], anchor: "start", to: [1626, 64.1] },
    { at: [250, 1880], text: ["bell"], anchor: "start", to: [1880, 44.2] },
    { at: [-130, 952], text: ["side keys"] },
    { at: [345, 700], text: ["LEFT HAND"], hand: true },
    { at: [-120, 1100], text: ["RIGHT HAND"], hand: true },
  ],
  extra: {
    turned: true,
    insets: [
      { from: [664, 93], r: 56, at: [300, 420], zoom: 2.1, marks: [{ key: "g-sharp", text: "side G♯", at: [690, 58], to: [400, 590] }, { key: "a-key", text: "A", at: [668, 117], to: [200, 275] }, { key: "thumb", text: "thumb hole", at: [682, 108], to: [255, 590] }, { key: "register", text: "register key", at: [632, 100], to: [330, 275] }], notes: [{ at: [300, 245], text: ["left thumb, behind"] }] },
      { from: [996, 35], r: 64, at: [330, 1090], zoom: 1.9, marks: [{ key: "left-c-sharp", text: "C♯", at: [947, 58], to: [300, 950] }, { key: "left-f-sharp", text: "F♯", at: [972, 42], to: [440, 980] }, { key: "left-e", text: "E", at: [1000, 54], to: [220, 1230] }, { key: "lever-g-sharp", text: "G♯ lever", at: [1037, 13], to: [390, 1245], minor: true }, { key: "lever-b-flat", text: "B♭ lever", at: [1034, 25.5], to: [300, 1280], minor: true }], notes: [{ at: [330, 1310], text: ["left pinky"] }] },
      { from: [1283, 145], r: 50, at: [-110, 1430], zoom: 2.2, marks: [{ key: "right-g-sharp", text: "G♯", at: [1256, 143], to: [-110, 1300] }, { key: "right-f", text: "F", at: [1310, 152], to: [-110, 1560] }], notes: [{ at: [-150, 1595], text: ["right pinky"] }] },
    ],
  },
  groups: [
    ["the body: the mouthpiece in its ligature, the barrel, the two joints, the bell, the rings", body],
    ["the upper joint's keys", upper],
    ["the lower joint's keys", lower],
    ["behind: the thumb's hole, the register key", behind],
  ],
};
