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
// - The rear detail shows the register spoon above the movable thumb ring, viewed from the player's side.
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
// The far-side thumb rest and adjusting pads are out of sight in this view.
import { bar, between, flat, line, loop, oval, post, rect, shape, taper, through, tube } from "./lib.mjs";
import { bore, ferrule, fingerRing, padCup, plate, shade, toned, wood } from "./clarinets/surfaces.mjs";

// ---- The body ----
const body = [
  toned(shape("M211 71.5L178 72.5L96 76.3C80 77 60 78.5 30 82.3C20 84.5 12 87.5 8 90.5C3 94 1.8 100 1.8 110C1.8 120 3 127 8 131.5C12 134.5 20 138 30 140.3C60 144.8 80 146.3 96 147.3L178 152.3L211 153Z"), .75),
  line("M60 79.3C82 84 92 98 92 112C92 126 82 140.5 60 145", 0.6), // (the beak's slope ends)
  // the ligature's two screws, then its sleeve and window
  shape("M112 147L113 152L109.2 155Q106.8 159 108.7 165Q111 171 118 171.2L127.3 170.8Q134.7 170 135.3 163L134.4 155L130.8 151V147Z", .75),
  shape("M165.4 149V154L162.2 156Q159.5 161 162.8 167Q165 172 171.7 171.7L180 171Q186.5 169.5 186.2 162.3L185.3 157Q183 153 180 153V149Z", .75),
  shape("M98.500 74.500L176 72.300Q178 72.300 178 74.300V150.500Q178 152.500 176 152.400L98.500 149.500Q96.500 149.500 96.500 147.500V76.500Q96.500 74.500 98.500 74.500Z"),
  toned(shape("M114 86Q114.5 83 118.2 82.7L154.5 81.5Q158.4 81.3 158.4 86V138.8Q158.4 142.5 154.5 142.5L117.5 140.4Q114 140.1 113.2 137C109.5 124.5 109.2 102 114 86Z", .74), .84),
  shade("M97.3 110L110 110V120H97.4ZM158.6 109.7L177.4 109V119.5L158.6 120Z", .48),
  // the barrel, the joints, the bell
  wood(between([[222, 69.6], [232, 68.4], [260, 67.4], [290, 66], [320, 63.9], [342, 64.6], [352, 65.6]], [[222, 153.6], [232, 154.9], [260, 155.9], [290, 158], [320, 160.4], [342, 159.7], [352, 158.9]]), [[222,70,153],[261,68,155],[320,65,159],[352,66,158]]),
  wood(shape("M362 66.9L380 67.4L420 68.4L450 69.1L500 69.5L964 69.600V155.400L560 155.300L450 155.200L420 155.500L380 156.900L362 157.400Z"), [[362,67,157],[440,70,155],[560,70,155],[964,70,155]]),
  wood(shape("M974 64.500L1450 62.200L1540 62.600L1668 64V159.400L1640 158.700L1540 155.900L1450 155.200L1340 155.200L1100 156.500L974 155.800Z"), [[974,65,155],[1100,65,156],[1450,63,155],[1668,65,159]]),
  wood(shape(`${through([[1678, 63], [1695, 62.2], [1720, 59.8], [1750, 57], [1800, 51.5], [1850, 45.3], [1900, 35.9], [1930, 24.9], [1950, 13.8], [1960, 4.8], [1968, 1.8], [1975, 1.2], [1984, 8], [1990, 25.9], [1996, 60], [1999.7, 112], [1996, 163], [1990, 195.3], [1984, 215], [1975, 223.2], [1968, 222.5], [1960, 219], [1950, 211.2], [1930, 199.8], [1900, 188.5], [1850, 178.7], [1800, 172.5], [1750, 166.6], [1720, 163.5], [1695, 161.1], [1678, 160.6]])}Z`), [[1678,64,160],[1750,58,166],[1850,46,178],[1900,37,188],[1930,26,199],[1950,15,211],[1964,5,220],[1970,4,221]]),
  shade("M1961 14Q1973 0 1979 12C1992 45 1994 159 1981 200Q1976 217 1963 211C1979 185 1981 48 1961 14Z", .38),
  line(through([[1957.5, 12.5], [1965, 33], [1969.7, 66.7], [1970.8, 112], [1969.7, 158], [1965, 192], [1959, 212]]), 0.7), // (the rim's inner edge)
  ferrule(204, 222.5, 69.1, 153.5, 5, [209.5, 217]),
  ferrule(346.4, 366.5, 65.7, 158.7, 4.5, [352.5, 361.5]),
  ferrule(958.2, 979.6, 68.5, 156, 0, [962.5, 974]),
  ferrule(1663, 1688.5, 63, 160.6, -5, [1668.5, 1683]),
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
  shape("M921.3 204Q922 199.6 928.7 200Q938.5 201.1 942 205.5L941.5 212Q938.6 216.8 931.1 216.3Q923.8 216 921.3 211Z", .74),
  shape("M945.6 204Q946 200.4 954.7 201Q963 201.5 966.5 206L966 211.2Q963.8 216.8 956.2 216.1Q948.7 215.7 945.6 211.1Z", .74),
  shape("M979 186Q975 186 975 190V193Q975 200.500 982.500 200.500H986Q992 200.500 992 194.500V190Q992 186 988 186Z"),
  shape("M1005 183H1012Q1019.500 183 1019.500 190.500V196Q1019.500 206 1009.500 206H1006Q999 206 999 199V189Q999 183 1005 183Z"),
  shade("M923 208Q929 212 939 206Q940 213 933 214Q925 215 923 208Z M947 208Q954 213 964 206Q963 214 957 214Q950 215 947 208Z", .35),
  // the rod and its posts, the bridge to the lower joint's
  tube(`M662 ${ROD}H948`, 8.4),
  shape("M948 162L960 160.7L965 161.1L966 163.1L980 162.6L982 160.5L1002 160.5V166.6L978 167.6L975 168.7L955 168Z", .66),
  // Feet and adjustment screws in the narrow gap between the rings and shaft.
  rect(777, 149.7, 784.6, 160, 1.6), oval(780.8, 151.1, 3.8, 2.4),
  rect(818.7, 151, 825.7, 159.8, 1.2),
  line("M686 160.4L712 158.8M771 160.6L789 158.6M857 160L876 158.4", .36),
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
  padCup(589.4, 115.1, 15.1),
  shape("M583 115.600L604 112.200H662V120H604Z"),
  loop([[658, 112.5], [665, 107.5], [675, 103], [688, 101], [700, 102.5], [708, 108], [711.5, 116], [709.5, 124], [702, 129.5], [690, 131.5], [678, 130.5], [668, 126.5], [660, 120.5]]),
  // the side G♯ key: its cup, the arm over the A key's bar, the touch
  padCup(621, 141.2, 14.8),
  bar([620, 86], [620.5, 146], 7.5, 0, 14),
  oval(613.5, 115.6, 4.2, 3.8),
  line("M610.8 115.8L616.1 115.1", .38),
  loop([[602, 82], [604, 77.5], [622, 77.5], [640, 73], [660, 62], [680, 54], [700, 51], [722, 52], [738, 57], [743, 63], [741, 69], [728, 73], [700, 72], [680, 68.5], [668, 66.5], [658, 68], [652, 73], [649.5, 80], [647, 82.5]], 0.45),
  // left 1's ring, the pad, left 2's ring, left 3's hole
  fingerRing([737, 117], 18.4, 12.6, [737, 174]),
  shade("M670 118Q683 125 707 115Q705 125 696 128Q682 132 670 122Z M657 67Q678 51 706 54Q719 55 737 61Q721 56 700 58Q674 57 657 67Z", .42),
  padCup(791, 118, 15.2),
  bar([791, 115], [793, 174], 8.5, 13, 5),
  fingerRing([833.8, 118], 21.5, 15.5, [835, 174.5]),
  toned(shape(oval(903.7, 109.3, 18.5, 16)[1], .42), .73),
  ["fill", oval(903.7, 109.3, 11.3)[1]],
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
  [padCup(1395.2, 157.6, 25, 16.6), bar([1399, 89.5], [1396.5, 171], 9, 6, 38)],
  [padCup(1489.7, 73.8, 24, 16.4), bar([1489.5, 60], [1490, 122], 8.5, 26, 5)],
  [padCup(1606, 161, 25, 18), bar([1606, 104], [1606.5, 172], 9, 6, 40)],
  // the left pinky's: F's touch, standing; E's touch and lever; F♯'s; the E♭ lever over them
  loop([[958, 20], [967, 22.5], [973.5, 31], [976.5, 45], [976, 60], [970, 70], [962, 70], [955, 65], [949.5, 55], [947.5, 42], [949.5, 30], [953.5, 22.5]]),
  loop([[963, 67], [968, 57.5], [990, 55], [1020, 55.5], [1040, 56], [1070, 56.5], [1100, 58], [1120, 61.5], [1140, 65.5], [1160, 67.5], [1190, 67.5], [1262, 67], [1262, 73.5], [1190, 74], [1160, 73.5], [1130, 72.5], [1110, 69.5], [1090, 66], [1070, 65.5], [1040, 67.5], [1025, 73], [1015, 78], [1005, 81.5], [990, 83], [975, 80.5], [966, 74.5]], 0.4),
  loop([[981, 40], [984, 32], [993, 27.5], [1004, 28], [1012, 33], [1030, 40], [1048, 44], [1080, 47.5], [1100, 50], [1120, 54], [1140, 58.5], [1160, 61], [1190, 61.3], [1262, 61], [1262, 65.5], [1190, 65.7], [1160, 65], [1140, 62.5], [1120, 58], [1100, 54.5], [1080, 51.5], [1050, 51], [1020, 52.5], [1000, 52.5], [988, 49.5], [982, 45]], 0.4),
  loop([[1006, 45], [1009, 38], [1015, 34], [1030, 28.5], [1050, 24.5], [1062, 23], [1080, 24.5], [1100, 28], [1120, 33], [1140, 39.5], [1160, 46], [1175, 50.5], [1190, 52], [1220, 52.5], [1250, 53], [1262, 51.5], [1268, 49.5], [1291, 49.5], [1291, 57], [1265, 57.2], [1250, 58], [1190, 58], [1175, 57], [1160, 53.5], [1140, 47], [1120, 40], [1100, 34.5], [1080, 31.5], [1068, 30.5], [1060, 35], [1050, 41], [1040, 48], [1030, 53], [1020, 54.5], [1010, 52]], 0.4),
  // on the front: the rod and its posts, the pad, the rings, the sliver B key
  tube(`M1014 ${LOW}H1226`, 8),
  post([1013, 163.5], 7, [1012.5, 146.5]),
  post([1231, 163.3], 6.7, [1230, 146.5]),
  padCup(1025, 115.3, 18.5),
  bar([1025, 112], [1025, 171.5], 8.5, 16, 5),
  fingerRing([1070.5, 115.4], 22.3, 17.4, [1071, 172]),
  fingerRing([1149.5, 115.6], 22.8, 17.5, [1149.5, 172]),
  loop([[1183.5, 97.5], [1187, 103], [1188.5, 115], [1187, 130], [1184, 143], [1181, 150.5], [1176, 150.5], [1175.5, 140], [1177.5, 120], [1180, 104]]),
  fingerRing([1218, 116.3], 25, 19.7, [1217.3, 172.8]),
  shade("M966 70Q981 78 1001 75Q1015 73 1028 65Q1009 82 990 81Q976 81 966 74Z M1012 48Q1033 47 1057 32Q1040 51 1024 53Q1016 54 1012 51Z", .35),
  // The outside two spoons emerge from behind the inside pair; their separate
  // necks can be followed up to the two axles in the oblique view.
  shape("M1255 150Q1257 129 1262 117L1271 109L1277 110Q1269 122 1269 140L1268 159Z", .68),
  shape("M1295 159L1299 134Q1301 118 1314 112L1320 112Q1309 128 1310 154Z", .68),
  // the right pinky's touches: F♯ and E outside, G♯ and F over them
  loop([[1262, 140], [1252, 150], [1247, 165], [1246, 180], [1248, 190], [1253, 197], [1260, 200], [1268, 198], [1274, 190], [1277.5, 178], [1278, 165], [1276, 150], [1272, 140]]),
  shade("M1248 183Q1252 195 1261 194Q1271 190 1275 172Q1274 193 1265 198Q1252 204 1248 188Z", .32),
  loop([[1300, 150], [1291, 165], [1288.5, 180], [1290, 195], [1295, 205], [1302, 209.5], [1310, 207], [1317, 198], [1320.5, 185], [1321, 172], [1318, 158], [1312, 150]]),
  shade("M1290 192Q1295 203 1305 200Q1313 197 1318 183Q1316 201 1309 207Q1296 214 1290 195Z", .32),
  loop([[1291, 97], [1280, 99.5], [1268, 102], [1262, 115], [1257, 130], [1255.5, 145], [1257, 157], [1262, 164], [1270, 167], [1278, 165], [1283, 158], [1285, 145], [1285.5, 130], [1287, 118], [1291, 104.5]]),
  shade("M1259 144Q1261 158 1268 159Q1278 158 1282 144Q1281 163 1273 165Q1261 170 1258 156Z", .32),
  loop([[1331, 108.5], [1320, 102], [1306, 102.5], [1298, 115], [1294, 130], [1292.5, 145], [1293, 157], [1297, 167], [1305, 172.5], [1314, 170], [1320, 160], [1321.5, 145], [1325, 130], [1329, 121], [1331.5, 117.5]]),
  shade("M1295 152Q1298 166 1307 165Q1317 162 1320 147Q1316 171 1307 171Q1298 172 1295 161Z", .32),
];

// Upright, from the rear of the CSG III. The thumb ring is carried by the
// short hinge on its right. The register lever has its own transverse pivot.
const thumbView = {
  from: [690, 113], r: 48, at: [297, 418], zoom: 2,
  detail: {
    center: [58, 69], ry: 68,
    parts: flat([
      toned(shape("M43 -9Q41 58 44 156H121V-9Z"), .62),
      shade("M44 -8H52L51 156H44Z M87 -8H104L103 156H87Z", .27),
      tube("M48 -18L50 12", 4), tube("M34 4H72", 4.2),
      ...post([35, 3], 3.6), ...post([70, 4], 4.3),
      tube("M89 74V126", 4.6),
      ...post([88.5, 76], 5.3), ...post([89.5, 125], 5),
      shape("M63 91Q70 96 75 102L90 103V111L75 111Q69 113 66 117Z", .72),
      shape("M86 84L105 78L115 74V79L91 89Z", .70),
      plate(109, 109, 9.5, 12),
    ]),
    touches: [
      { key: "register", text: "", at: [54, 66],
        d: "M47 -12L52 -12C51 6 54 22 59 36C64 49 73 67 70 77Q68 88 58 84C45 80 42 68 42 55C41 39 47 20 47 -12Z",
        bevel: "M51 12C53 34 71 59 67 76Q66 82 62 83Q70 87 70 74C71 58 55 31 51 12Z" },
      { key: "thumb", text: "", at: [56, 105], d: oval(56, 105, 16, 18)[1],
        opening: oval(56, 105, 9.0, 11)[1],
        bevel: "M41.5 104Q44 120 56 119Q66 119 71 103Q70 123 56 122Q43 122 41.5 110Z" },
    ],
  },
  notes: [
    { at: [297, 222], text: ["left thumb · back view"] },
    { at: [300, 584], text: ["thumb hole"], to: [55, 111] },
    { at: [304, 267], text: ["register key"], to: [49, 56] },
  ],
};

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
    { key: "a-key", text: "A", at: [690, 115], to: [5, 652] },
    { key: "g-sharp", text: "side G♯", at: [704, 61], to: [271, 650] },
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
      thumbView,
      { from: [975, 55], r: 52, at: [330, 1080], zoom: 2.2, marks: [{ key: "left-c-sharp", text: "C♯", at: [937, 80], to: [300, 935] }, { key: "left-f", text: "F", at: [962, 40], to: [438, 990] }, { key: "left-f-sharp", text: "F♯", at: [995, 38], to: [438, 1175] }, { key: "left-e", text: "E", at: [990, 68], to: [300, 1228] }], notes: [{ at: [318, 1270], text: ["left pinky"] }, { at: [392, 1228], text: ["E♭ lever", "(not on all)"], to: [1018, 41] }] },
      { from: [1288, 158], r: 58, at: [-110, 1450], zoom: 2, marks: [{ key: "right-g-sharp", text: "G♯", at: [1272, 135], to: [-110, 1310] }, { key: "right-f-sharp", text: "F♯", at: [1263, 182], to: [-190, 1310] }, { key: "right-f", text: "F", at: [1310, 140], to: [-90, 1602] }, { key: "right-e", text: "E", at: [1306, 193], to: [-190, 1602] }], notes: [{ at: [-140, 1640], text: ["right pinky"] }] },
    ],
  },
  groups: [
    ["the body: the mouthpiece in its ligature, the barrel, the two joints, the bell, the rings", body],
    ["the upper joint's keys", upper],
    ["the lower joint's keys", lower],
  ],
};
