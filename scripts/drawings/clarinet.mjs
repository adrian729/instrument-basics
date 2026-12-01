// The clarinet (Boehm system), from Yamaha's photo of the YCL-CSGIII: the instrument from the front, the
// mouthpiece at the left once the photo is laid down (the page stands it up again: the drawing's top is the
// player's left, its bottom the player's right). Everything is in the drawing's pixels: the photo's original
// (651 x 5786) by 0.34566, turned a quarter turn.
//
// How it's built, from the mouthpiece:
//
// - The mouthpiece (its beak towards us; the reed is behind) in its ligature, a metal sleeve with a window and
//   two screws on the player's right. The barrel, between two rings. The upper joint, the lower joint (a ring
//   at its top, where the upper joint's tenon goes in; another at its end) and the bell. The rings are seen
//   from the middle of the instrument, so each is an arc: bowed one way at the barrel, the other at the bell.
// - Upper joint, on the front: the A key (its cup, a bar over a cross axle between two posts, its touch above
//   left 1's hole) and the side G♯ key (hinged along the body on the player's left; its touch a long spoon
//   beside the A key's, its arm crossing over the A key's bar to its cup, so that the A key lifts it too).
//   Left 1's ring, a small pad, left 2's ring, and left 3's plain hole, a little to the player's left. The
//   rings turn on one rod along the player's right side, in three posts (each a ball on a pillar: its foot on
//   the body shows above the ball). The first length carries left 1's ring, the thumb's ring behind, and an
//   arm up to a small pad hidden under the A key's touch; the second, the pad and left 2's ring.
// - The sliver E♭ key: a short hinge on the player's left, its touch curving down between left 2 and left 3,
//   its cup seen from its edge above the hinge. The C♯ key: hinged beside the rod, its touch arching over the
//   front of the body to the player's left, for the pinky.
// - Behind (dashed): the thumb's hole in its ring, and the register key over it: a small cup near the top, a
//   thin lever, a cross axle, and a teardrop touch that ends at the thumb's ring. Placed from a back view of a
//   Yamaha YCL-CSVR by scaling along the joint (the register cup about 147 mm from the tip, the thumb's hole
//   15 mm above left 1's).
// - The four side keys, for the right hand's first finger: their cups are high on the player's right side
//   (the first two seen from their edges at the body's edge), their levers run down outside the ring rod,
//   bending out round its posts, one behind another from the front, to four touches beside the joint.
// - Lower joint, on the front: a pad, the three rings (right 3's the biggest) on one rod along the player's
//   right, and the sliver B key, a thin leaf between right 2 and right 3.
// - The right pinky's four touches hang over the player's right side: G♯ and F by the body, F♯ and E outside
//   them. G♯'s cup is on the other side of its hinge, seen from its edge at the top; the others are open keys
//   on two axles, their cups down the joint: F♯'s (below), F's (above), E's (below, the last).
// - The left pinky's levers lie along the top: F's touch stands up beside the C♯ key, on a long rod; E's and
//   F♯'s are long see-saws, their touches side by side, pivoted on two pillars over the right pinky's keys,
//   their far halves thin rods on to the E and F♯ keys (a rocker between two posts passes E's on); and this
//   model has an E♭ lever as well, the topmost, with an adjusting screw over the G♯ key's cup.
//
// Not drawn: screws, springs, the two small adjusting pads behind the long axle, the second thin rod (it lies
// on the body's edge) and the thumb rest (behind, and not a key).
import { band, bar, between, line, loop, oval, P, padKey, post, rect, ringKey, shape, taper, through, tube } from "./lib.mjs";

const hidden = (d) => ["hidden", d];
const circle = (cx, cy, r) => oval(cx, cy, r)[1];

// ---- The body ----
const body = [
  shape("M211 71.5L178 72.5L96 76.3C80 77 60 78.5 30 82.3C20 84.5 12 87.5 8 90.5C3 94 1.8 100 1.8 110C1.8 120 3 127 8 131.5C12 134.5 20 138 30 140.3C60 144.8 80 146.3 96 147.3L178 152.3L211 153Z"),
  line("M60 79.3C82 84 92 98 92 112C92 126 82 140.5 60 145", 0.6), // (the beak's slope ends)
  // the ligature's two screws, then its sleeve and window
  shape("M108.5 148V163Q108.5 171 116.5 171H127.5Q135.5 171 135.5 163V148Z"),
  shape("M161.5 150V163.5Q161.5 171.5 169.5 171.5H179Q187 171.5 187 163.5V150Z"),
  shape("M98.500 74.500L176 72.300Q178 72.300 178 74.300V150.500Q178 152.500 176 152.400L98.500 149.500Q96.500 149.500 96.500 147.500V76.500Q96.500 74.500 98.500 74.500Z"),
  shape("M115.5 84H153.5Q158.5 84 158.5 89V138.5Q158.5 143.5 153.5 143.5H115.5Q110.5 143.5 110.5 138.5V89Q110.5 84 115.5 84Z"),
  // the barrel, the joints, the bell
  between([[222, 69.6], [232, 68.4], [260, 67.4], [290, 66], [320, 63.9], [342, 64.6], [352, 65.6]], [[222, 153.6], [232, 154.9], [260, 155.9], [290, 158], [320, 160.4], [342, 159.7], [352, 158.9]]),
  shape("M362 66.9L380 67.4L420 68.4L450 69.1L500 69.5L964 69.600V155.400L560 155.300L450 155.200L420 155.500L380 156.900L362 157.400Z"),
  shape("M974 64.500L1450 62.200L1540 62.600L1668 64V159.400L1640 158.700L1540 155.900L1450 155.200L1340 155.200L1100 156.500L974 155.800Z"),
  shape(`${through([[1678, 63], [1695, 62.2], [1720, 59.8], [1750, 57], [1800, 51.5], [1850, 45.3], [1900, 35.9], [1930, 24.9], [1950, 13.8], [1960, 4.8], [1968, 1.8], [1975, 1.2], [1984, 8], [1990, 25.9], [1996, 60], [1999.7, 112], [1996, 163], [1990, 195.3], [1984, 215], [1975, 223.2], [1968, 222.5], [1960, 219], [1950, 211.2], [1930, 199.8], [1900, 188.5], [1850, 178.7], [1800, 172.5], [1750, 166.6], [1720, 163.5], [1695, 161.1], [1678, 160.6]])}Z`),
  line(through([[1957.5, 12.5], [1965, 33], [1969.7, 66.7], [1970.8, 112], [1969.7, 158], [1965, 192], [1959, 212]]), 0.7), // (the rim's inner edge)
  band(204, 222.5, 69.1, 153.5, 5, [209.5, 217]),
  band(346.4, 366.5, 65.7, 158.7, 4.5, [352.5, 361.5]),
  band(958.2, 979.6, 68.5, 156, 0, [962.5, 974]),
  band(1663, 1688.5, 63, 160.6, -5, [1668.5, 1683]),
];

// ---- The upper joint ----
const ROD = 165.2; // the ring keys' rod, along the player's right
const upper = [
  // the side keys: two cups at the body's edge, the levers (one behind another), the touches
  shape("M472 157V150.500Q472 147.500 475 147.500H498Q501 147.500 501 150.500V156L491 166H486Z"),
  tube(through([[489, 165.5], [530, 166.6], [570, 168.4], [600, 170], [640, 171.5], [655, 173.5], [665, 180], [675, 183.3], [685, 181], [695, 175.5], [710, 173.5], [735, 173.5], [745, 177], [752, 181.6], [758, 182.5], [765, 180.5], [775, 176], [790, 173.5], [805, 173.3], [813, 175.5], [823, 179.8], [833, 176.5], [841, 174], [852, 173.6], [880, 172], [906, 172.5]]), 5.5),
  rect(590.5, 148.5, 609.5, 173, 4),
  taper(through([[850, 174.5], [870, 177.5], [890, 184.5], [908, 192], [920, 196.5], [925.5, 199.5]]), [[0, 5.5], [0.75, 5.5], [1, 1.2]]),
  oval(910.5, 173.5, 5),
  tube(through([[912, 177], [920, 183], [930, 186.5], [945, 189], [960, 190.5], [977, 192.5]]), 3.6),
  tube("M927 199.5L1003 204.5", 3.6),
  tube("M936.5 188V202", 3.6),
  tube("M961 190.500V202", 3.6),
  rect(921, 201.5, 943, 216, 6.5),
  rect(945.5, 201.5, 967, 216, 6.5),
  shape("M979 186Q975 186 975 190V193Q975 200.500 982.500 200.500H986Q992 200.500 992 194.500V190Q992 186 988 186Z"),
  shape("M1005 183H1012Q1019.500 183 1019.500 190.500V196Q1019.500 206 1009.500 206H1006Q999 206 999 199V189Q999 183 1005 183Z"),
  // the rod and its posts, the bridge to the lower joint's
  tube(`M662 ${ROD}H948`, 8.4),
  rect(953, 161.5, 1001, 168.5, 1),
  post([661, 164.8], 6.8, [661, 148]),
  post([755.8, 165.2], 6.3, [755.8, 148.5]),
  oval(823, 150.5, 6.5, 4), // (a third post's foot: its head is behind the rod)
  post([948.5, 163.5], 7, [949, 147]),
  // the A key's cross axle and posts; the side G♯ key's hinge and posts
  tube("M644 104V131", 7.5),
  post([644, 101.5], 6),
  post([644, 134], 6),
  tube("M595 85.800H654", 8.5),
  post([590, 86], 5.8, [590, 95]),
  post([659, 86], 5.8, [659, 95]),
  // the hidden pad's arm (its top under the A key's touch), then the A key: its cup, bar and touch
  bar([673, 128], [673, 178.5], 8, 0, 5),
  oval(589.4, 115.1, 15.1),
  shape("M583 115.600L604 112.200H662V120H604Z"),
  loop([[658, 112.5], [665, 107.5], [675, 103], [688, 101], [700, 102.5], [708, 108], [711.5, 116], [709.5, 124], [702, 129.5], [690, 131.5], [678, 130.5], [668, 126.5], [660, 120.5]]),
  // the side G♯ key: its cup, the arm over the A key's bar, the touch
  oval(621, 141.2, 14.8),
  bar([620, 86], [620.5, 146], 7.5, 0, 14),
  loop([[602, 82], [604, 77.5], [622, 77.5], [640, 73], [660, 62], [680, 54], [700, 51], [722, 52], [738, 57], [743, 63], [741, 69], [728, 73], [700, 72], [680, 68.5], [668, 66.5], [658, 68], [652, 73], [649.5, 80], [647, 82.5]], 0.45),
  // left 1's ring, the pad, left 2's ring, left 3's hole
  ringKey([737, 117], 18.4, 12.6, [737, 174]),
  padKey([791, 118], 15.2, 15.2, [793, 174], 8.5),
  ringKey([833.8, 118], 21.5, 15.5, [835, 174.5]),
  line(`M884.700 109.300A19 16 0 1 0 922.700 109.300A19 16 0 1 0 884.700 109.300Z`, 0.6),
  ["fill", circle(903.7, 109.3, 11.3)],
  // the sliver E♭ key: its cup from its edge, its hinge and posts, its touch
  shape("M829 67.500V63Q829 61 831 61H836L840.500 54L845 61H855Q857 61 857 63V67.500Z"),
  tube("M811 70H859", 7),
  post([805.8, 70.5], 6.2, [806, 80]),
  post([864.4, 70.5], 6.1, [865, 79.5]),
  loop([[815, 74.5], [840, 74], [855, 75], [863, 80], [867, 90], [870, 105], [873, 120], [872.5, 126], [869.5, 127.5], [867, 122], [864, 108], [860.5, 94], [856.5, 85], [850, 80.5], [838, 79.5], [815, 79.5]], 0.4),
  // the C♯ key: its hinge and post, its touch over the front of the body
  tube("M896 155H942", 7),
  post([893, 147.5], 6),
  loop([[937, 58], [946, 60.5], [951, 68], [951.5, 82], [950, 100], [949.5, 120], [950.5, 140], [951, 146], [949, 150.5], [940, 151.5], [905, 151.5], [900, 149], [902, 145], [920, 143.5], [937, 143.5], [942, 140], [942.5, 125], [941, 110], [936, 103], [929, 95], [925, 85], [923.3, 72], [926, 63]], 0.45),
];

// ---- The lower joint ----
const LOW = 162.2; // its ring keys' rod
const lower = [
  // along the top: the F lever's rod and its posts, the pillars the long levers turn on, the thin rod on to the E key
  tube("M1021 82.800L1371 80.300", 6),
  post([1015, 84], 6.5, [1016, 91]),
  post([1377.5, 81], 7, [1378, 90.5]),
  shape("M1362 76L1366 71L1370 76V93L1366 98L1362 93Z"),
  rect(1000, 70, 1097, 76.5),
  tube("M1291 56.500H1630", 3.2),
  loop([[1626, 56], [1633, 50], [1642, 50.5], [1652, 57], [1656.5, 63], [1652, 68], [1640, 68.5], [1634, 64], [1629, 60]], 0.45),
  post([1136, 37.5], 6.5, [1135.5, 57]),
  post([1156, 38.5], 7.5, [1155.5, 58]),
  post([1179, 43.5], 7, [1179.5, 60]),
  tube("M1271 62V99", 7),
  tube("M1281 57V98", 7),
  // the right pinky's axles and posts
  tube("M1290 100.500H1405", 7.5),
  tube("M1330 113.300H1612", 8.8),
  post([1411, 99.5], 7.3),
  post([1620, 113.5], 8),
  post([1258, 113], 7, [1258, 124]),
  // the rocker that passes the E lever on: its posts and hinge, its peg, its arm down to the axle
  tube("M1565 71.500H1607", 7),
  post([1558.5, 71.5], 6.5, [1559, 82]),
  post([1613.5, 71.5], 6.5, [1613, 81.5]),
  rect(1570.5, 39, 1582, 58, 2),
  bar([1580, 60], [1580.5, 124], 7.5, 0, 5),
  // the G♯ key's cup, from its edge, its arm down to its hinge, the E♭ lever's adjusting screw
  oval(1312, 67, 23, 8.5),
  bar([1313, 59], [1313, 105.5], 8, 6, 5),
  rect(1293, 47, 1301, 66, 2),
  // the F♯, F and E keys' cups and arms
  [oval(1395.2, 157.6, 25, 16.6), bar([1399, 89.5], [1396.5, 171], 9, 6, 38)],
  [oval(1489.7, 73.8, 24, 16.4), bar([1489.5, 60], [1490, 122], 8.5, 26, 5)],
  [oval(1606, 161, 25, 18), bar([1606, 104], [1606.5, 172], 9, 6, 40)],
  // the left pinky's: F's touch, standing; E's touch and lever; F♯'s; the E♭ lever over them
  loop([[958, 20], [967, 22.5], [973.5, 31], [976.5, 45], [976, 60], [970, 70], [962, 70], [955, 65], [949.5, 55], [947.5, 42], [949.5, 30], [953.5, 22.5]]),
  loop([[963, 67], [968, 57.5], [990, 55], [1020, 55.5], [1040, 56], [1070, 56.5], [1100, 58], [1120, 61.5], [1140, 65.5], [1160, 67.5], [1190, 67.5], [1262, 67], [1262, 73.5], [1190, 74], [1160, 73.5], [1130, 72.5], [1110, 69.5], [1090, 66], [1070, 65.5], [1040, 67.5], [1025, 73], [1015, 78], [1005, 81.5], [990, 83], [975, 80.5], [966, 74.5]], 0.4),
  loop([[981, 40], [984, 32], [993, 27.5], [1004, 28], [1012, 33], [1030, 40], [1048, 44], [1080, 47.5], [1100, 50], [1120, 54], [1140, 58.5], [1160, 61], [1190, 61.3], [1262, 61], [1262, 65.5], [1190, 65.7], [1160, 65], [1140, 62.5], [1120, 58], [1100, 54.5], [1080, 51.5], [1050, 51], [1020, 52.5], [1000, 52.5], [988, 49.5], [982, 45]], 0.4),
  loop([[1006, 45], [1009, 38], [1015, 34], [1030, 28.5], [1050, 24.5], [1062, 23], [1080, 24.5], [1100, 28], [1120, 33], [1140, 39.5], [1160, 46], [1175, 50.5], [1190, 52], [1220, 52.5], [1250, 53], [1262, 51.5], [1268, 49.5], [1291, 49.5], [1291, 57], [1265, 57.2], [1250, 58], [1190, 58], [1175, 57], [1160, 53.5], [1140, 47], [1120, 40], [1100, 34.5], [1080, 31.5], [1068, 30.5], [1060, 35], [1050, 41], [1040, 48], [1030, 53], [1020, 54.5], [1010, 52]], 0.4),
  // on the front: the rod and its posts, the pad, the rings, the sliver B key
  tube(`M1014 ${LOW}H1226`, 8),
  post([1013, 163.5], 7, [1012.5, 146.5]),
  post([1231, 163.3], 6.7, [1230, 146.5]),
  padKey([1025, 115.3], 18.5, 18.5, [1025, 171.5], 8.5),
  ringKey([1070.5, 115.4], 22.3, 17.4, [1071, 172]),
  ringKey([1149.5, 115.6], 22.8, 17.5, [1149.5, 172]),
  loop([[1183.5, 97.5], [1187, 103], [1188.5, 115], [1187, 130], [1184, 143], [1181, 150.5], [1176, 150.5], [1175.5, 140], [1177.5, 120], [1180, 104]]),
  ringKey([1218, 116.3], 25, 19.7, [1217.3, 172.8]),
  // the right pinky's touches: F♯ and E outside, G♯ and F over them
  loop([[1262, 140], [1252, 150], [1247, 165], [1246, 180], [1248, 190], [1253, 197], [1260, 200], [1268, 198], [1274, 190], [1277.5, 178], [1278, 165], [1276, 150], [1272, 140]]),
  loop([[1300, 150], [1291, 165], [1288.5, 180], [1290, 195], [1295, 205], [1302, 209.5], [1310, 207], [1317, 198], [1320.5, 185], [1321, 172], [1318, 158], [1312, 150]]),
  loop([[1291, 97], [1280, 99.5], [1268, 102], [1262, 115], [1257, 130], [1255.5, 145], [1257, 157], [1262, 164], [1270, 167], [1278, 165], [1283, 158], [1285, 145], [1285.5, 130], [1287, 118], [1291, 104.5]]),
  loop([[1331, 108.5], [1320, 102], [1306, 102.5], [1298, 115], [1294, 130], [1292.5, 145], [1293, 157], [1297, 167], [1305, 172.5], [1314, 170], [1320, 160], [1321.5, 145], [1325, 130], [1329, 121], [1331.5, 117.5]]),
];

// ---- Behind: the thumb's ring and hole, the register key ----
const behind = [
  hidden(circle(692, 112.5, 22)),
  hidden(circle(692, 112.5, 10.7)),
  hidden(circle(444, 112.5, 13)),
  hidden("M457 112.5H598"),
  hidden("M598 112.5C612 108 622 101.5 638 101.5C653 101.5 663 106 663 112.5C663 119 653 123.5 638 123.5C622 123.5 612 117 598 112.5Z"),
  hidden("M567 92V133"),
];

export default {
  head: [
    "The clarinet, drawn (../art.ts): after Yamaha Corporation's photo of the YCL-CSGIII clarinet (Wikimedia Commons, CC BY-SA 4.0), and like it",
    "under CC BY-SA 4.0. Built from its measured parts by scripts/drawings/clarinet.mjs.",
  ],
  width: 2000,
  height: 225,
  scale: 0.5,
  box: [-235, -20, 460, 2020],
  marks: [
    { key: "left1", n: 1, at: [737, 117], to: [230, 770] },
    { key: "left2", n: 2, at: [833.8, 118], to: [230, 832.5] },
    { key: "left3", n: 3, at: [903.7, 109.3], to: [230, 902] },
    { key: "sliver-e-flat", text: "sliver E♭", at: [870, 112], to: [310, 868] },
    { key: "right1", n: 1, at: [1070.5, 115.4], to: [0, 1071] },
    { key: "right2", n: 2, at: [1149.5, 115.6], to: [0, 1149] },
    { key: "right3", n: 3, at: [1218, 116.3], to: [0, 1218] },
    { key: "sliver-b", text: "sliver B", at: [1183, 126], to: [-95, 1184] },
    { key: "side1", text: "1", at: [932, 209], to: [-40, 910] },
    { key: "side2", text: "2", at: [956.5, 209], to: [-40, 948] },
    { key: "side3", text: "3", at: [983.5, 194], to: [-40, 986] },
    { key: "side4", text: "4", at: [1009, 196], to: [-40, 1024] },
  ],
  notes: [
    { at: [-40, 60], text: ["mouthpiece"], anchor: "end", to: [60, 146] },
    { at: [-40, 285], text: ["barrel"], anchor: "end", to: [285, 157.5] },
    { at: [-40, 450], text: ["upper joint"], anchor: "end", to: [440, 155.3] },
    { at: [250, 1532], text: ["lower joint"], anchor: "start", to: [1532, 63] },
    { at: [250, 1880], text: ["bell"], anchor: "start", to: [1880, 39.5] },
    { at: [-130, 967], text: ["side keys"] },
    { at: [340, 801], text: ["LEFT HAND"], hand: true },
    { at: [-120, 1110], text: ["RIGHT HAND"], hand: true },
  ],
  extra: {
    turned: true,
    insets: [
      { from: [675, 92], r: 52, at: [290, 420], zoom: 2.2, marks: [{ key: "g-sharp", text: "side G♯", at: [706, 61], to: [400, 600] }, { key: "a-key", text: "A", at: [672, 122], to: [215, 285] }, { key: "thumb", text: "thumb hole", at: [695, 113], to: [270, 585] }, { key: "register", text: "register key", at: [640, 112.5], to: [340, 280] }], notes: [{ at: [290, 250], text: ["left thumb, behind"] }] },
      { from: [975, 55], r: 52, at: [330, 1080], zoom: 2.2, marks: [{ key: "left-c-sharp", text: "C♯", at: [937, 80], to: [300, 935] }, { key: "left-f", text: "F", at: [962, 40], to: [438, 990] }, { key: "left-f-sharp", text: "F♯", at: [995, 38], to: [438, 1175] }, { key: "left-e", text: "E", at: [990, 68], to: [300, 1228] }], notes: [{ at: [318, 1270], text: ["left pinky"] }, { at: [392, 1228], text: ["E♭ lever", "(not on all)"], to: [1018, 41] }] },
      { from: [1288, 158], r: 58, at: [-110, 1450], zoom: 2, marks: [{ key: "right-g-sharp", text: "G♯", at: [1272, 135], to: [-110, 1310] }, { key: "right-f-sharp", text: "F♯", at: [1263, 182], to: [-190, 1310] }, { key: "right-f", text: "F", at: [1310, 140], to: [-90, 1602] }, { key: "right-e", text: "E", at: [1306, 193], to: [-190, 1602] }], notes: [{ at: [-140, 1640], text: ["right pinky"] }] },
    ],
  },
  groups: [
    ["the body: the mouthpiece in its ligature, the barrel, the two joints, the bell, the rings", body],
    ["the upper joint's keys", upper],
    ["the lower joint's keys", lower],
    ["behind: the thumb's ring, the register key", behind],
  ],
};
