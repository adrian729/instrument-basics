// The bass clarinet (to low C), from Yamaha's photo of the YCL-622II: the mouthpiece at the left once the photo
// is laid down (the page stands it up again). Everything is in the drawing's pixels: the photo's (983 x 4021,
// turned a quarter turn) by 0.48819.
//
// What the photo shows. The instrument stands with its neck and bell turned to the sides, so both lie flat;
// the body is seen from the front, turned a little to show the player's left side. So, across the drawing:
// the top is the player's left and the back (the thumbs' keys peek over the body's edge there), the bottom
// the player's right (the side keys hang below, seen from underneath).
//
// How it's built, from the mouthpiece:
//
// - The mouthpiece in a metal ligature (two screws; its windows show the mouthpiece through), in the neck's
//   socket. The neck: a bend, a straight run with two sleeves (the first with a wing screw: the neck is in
//   two pieces, for tuning), a U turn down into the body. Inside the U, the neck's own vent key: a small cup
//   on the tube, pivoted on a post, its lever reaching the pin that the body's register mechanism lifts.
// - The upper joint (to the ring at x 713). No open holes: every finger has a plate (left 1's with a small
//   vent). From the top: the A key (a cup, a thin lever down to its touch by left 1) and the side G♯ key
//   (a spoon on the body's left, on a rod; an arm from the rod to its cup at the other edge); the register key
//   and the thumb's plate are behind (dashed; the register key's touch just shows over the edge). A long flat
//   lever under the body's right edge, in a guide. Between left 2 and 3, the sliver key: a thin leaf from
//   a rod (a cup at the end of an arm from that rod, on the body's left side, looks like a touch: it isn't).
// - The left pinky's five touches, by the joint. The C♯ key's spoon lies on the upper joint under left 3,
//   its arm hooking round the body to the rod on the right edge. The other four are levers of the lower
//   joint, reaching up over the upper one: F and low D stand out to the side (so here they stick up over
//   the body's edge; the low D lever is short, ending at the right thumb's keys, whose low D it works),
//   F♯ and E lie along the body, E the big one nearest the front. F's touch stands on a thin neck at the
//   end of its lever, a flat bar between F♯ and E. That's Yamaha's own chart for the YCL-622 (the clarinet
//   owner's manual): C♯ on the body under left 3; E at the body's edge, F pointing out beside it, low D
//   pointing out under F, the longer of the two, F♯ under E.
// - The lower joint: the right hand's three plates, two cups above them and one sliver key between right 2
//   and 3 (seen from its edge: a small loop); the right thumb's keys are behind, and four bullet-shaped
//   ends of them stand up over the top edge (Yamaha's chart has three thumb keys: low D, C♯ and C; which
//   end is which the photo doesn't say: the marks are on the second, third and fourth, as the first
//   drawing had them); the right pinky's five spoons hang below. The four side keys' levers run under the body from the upper
//   joint (seen from underneath, so in shadow) to four touches: two pegs, two flat ones.
// - Down the lower joint: long rods along the top (to the low notes' keys) and along the bottom, two
//   black blocks that hold the floor peg, two big cups with pointed arms, arms that cross the body.
// - The bell: a socket, a bow (with the lowest key's cup on it, and a rubber bumper), the flare, turned up.
//
// Not drawn: screws, springs, the small posts and clips along the rods, the peg itself. Rods thinner than a line on
// the page are drawn in bundles (two for four).
import { band, bar, between, cup, line, loop, oval, P, post, rect, shape, spike, through, tube } from "./lib.mjs";

const hidden = (d) => ["hidden", d];
const fill = (d) => ["fill", d];
const more = (points, tension) => through(points, tension).replace(/^M/, "L");
// A cup with its pointed arm: from the cup's middle out to `to`.
const pointer = ([cx, cy], rx, ry, to, wide = 5) => [oval(cx, cy, rx, ry), bar([cx, cy], to, wide, ry * 0.95, 0)];
// A spoon (a touch): from its neck to its round end, `wide` at its widest.
function spoon([nx, ny], [ex, ey], wide) {
  const l = Math.hypot(ex - nx, ey - ny), ux = (ex - nx) / l, uy = (ey - ny) / l, at = (t, s) => [nx + ux * l * t - uy * wide * s, ny + uy * l * t + ux * wide * s];
  const side = [[0, 0.16], [0.3, 0.3], [0.6, 0.48], [0.85, 0.42]];
  return loop([...side.map(([t, s]) => at(t, s)), at(1, 0), ...side.reverse().map(([t, s]) => at(t, -s))], 0.5);
}
// One of the ends of the right thumb's keys: a bulb on a narrower stem, standing over the body's edge.
const bullet = (cx) => shape(`M${P(cx - 3.2, 213.5)}V205.500C${P(cx - 3.4, 203)} ${P(cx - 5.3, 200)} ${P(cx - 5.3, 196)}C${P(cx - 5.3, 191)} ${P(cx - 3, 188.8)} ${P(cx, 188.8)}C${P(cx + 3, 188.8)} ${P(cx + 5.3, 191)} ${P(cx + 5.3, 196)}C${P(cx + 5.3, 200)} ${P(cx + 3.4, 203)} ${P(cx + 3.2, 205.5)}V213.500Z`);

// ---- The mouthpiece and the neck ----
const NECK_A = [[87, 93], [93, 100], [100, 104], [110, 108], [118, 112], [122, 116.5], [121, 121], [115, 125], [107, 128], [100, 130.5], [90, 134], [80, 137.5], [70, 141.5], [60, 145.5], [50, 149.5], [42, 153], [35, 157], [25, 163], [17, 170], [10, 178], [5, 187], [2, 197], [1, 208], [2, 219], [5, 230], [10, 240], [17, 249], [25, 256], [35, 261.5], [45, 265], [55, 267], [65, 268], [74, 268.5]];
const NECK_B = [[138, 60], [146, 67], [151.5, 78], [155, 90], [157, 100], [158.5, 110], [158.5, 120], [158, 130], [155, 140], [150, 148], [143, 154], [135, 158.5], [127, 161.5], [118, 165], [110, 167.5], [100, 171.5], [90, 176], [80, 179.5], [70, 183], [62, 186], [56, 186.5], [50, 186], [42, 188], [36, 192], [32, 197], [31, 203], [33, 210], [38, 216], [45, 220.5], [55, 224], [65, 226.5], [76, 227]];
const neck = [
  // the mouthpiece, its ligature (two windows, two screws)
  shape(`M64.500 0.500L98 29.500L130 57L138 60L112 78L87 93${more([[87, 93], [82, 88], [76, 80], [70, 71], [66, 65], [64, 60], [61.5, 56], [60.5, 50], [61.5, 42], [63.5, 36], [65, 30], [64.5, 20], [63.5, 10], [64.5, 0.5]], 0.4)}Z`),
  cup(118.5, 36.5, 4, 6.8, 15),
  cup(137, 55, 4, 9.5, 15),
  shape(`${through([[63, 46.5], [66, 42], [72, 37.5], [85, 30.5], [97.5, 28.5]])}L110 40L122 50.500L127 54.500${more([[127, 54.5], [120, 48.5], [110, 47], [100, 49], [90, 54], [80, 62], [73, 70], [70.5, 72.5]])}${more([[70.5, 72.5], [66, 65], [64, 60], [61.5, 56], [60.5, 50], [63, 46.5]], 0.4)}Z`),
  line(loop([[79.5, 42], [86, 37], [95, 33.5], [104, 34.5], [112, 40.5], [104, 44], [95, 47.5], [88.5, 52]], 0.35)[1], 0.7),
  line(loop([[70.5, 51], [74, 50], [81, 58], [82, 66], [79, 72], [74, 71.5], [69.5, 62], [69, 55]], 0.35)[1], 0.7),
  // the neck, from its socket to the rings at the body
  shape(`${through(NECK_A, 0.4)}${more([...NECK_B].reverse(), 0.4)}${more([[138, 60], [130, 56.5], [120, 57.5], [110, 62], [100, 70], [92, 80], [87, 93]])}Z`),
  line("M99 106C106 96 130 80 152.500 80", 0.6),
  line("M100 131Q110 147 111 167M110 127.500Q121 142 127 161.500", 0.6),
  line("M42.500 152.500Q57 166 61.500 187", 0.6),
  // the wing screw at the first sleeve
  rect(106, 151, 113.5, 160, 1.5),
  tube("M109.500 157L113.500 176", 8),
  cup(116.5, 182, 6, 7.6, 20),
  // the neck's vent key, inside the U: its cup, its post, its lever to the pin
  rect(101, 197, 104.6, 207),
  tube("M61 209C68 204 80 211 92 206.500L104 207", 3.6),
  cup(56.5, 209.5, 5.6, 7.6, -25),
  post([73, 207], 4.6, [72, 219.5]),
  rect(100.5, 204.8, 108.5, 210, 1),
  // the rings at the body
  shape("M75 225L79 220L84 216.500L90 214.300L97 214.500V277.500L88 278.500L80 276L73 268.500Z"),
  line("M79 220.500V275.500M84.500 216.500V278M90.500 214.500V278.500", 0.5),
];

// ---- The body ----
const body = [
  shape("M97 212.400H1500L1786 211V278.800L800 279.300L97 278.200Z"),
  band(713, 730.5, 210.5, 283, 0, [721.5]),
  band(1783.5, 1790, 209.5, 280, 0),
  // a knob on the upper joint's back
  rect(150, 204, 166.5, 213),
  rect(148, 196.5, 169, 205, 2),
  line("M148.500 200.800H168.500", 0.5),
];

// ---- The upper joint's keys ----
const upper = [
  // the long flat lever under the right edge, and its guide
  shape("M157 282.500L260 281.500L345 281L362 283L366 290L360 291.500H260L157 290Z"),
  rect(260, 280, 278, 298, 2),
  // the rods along the right edge, their posts
  tube("M366 284.200H700", 5.2),
  tube("M366 292.800H708", 6.5),
  post([367, 285.5], 4),
  post([367, 296], 4.5),
  post([590, 284], 4.2),
  post([625, 284], 4.2),
  post([669, 290], 4),
  post([707, 292], 4.5),
  // the side G♯ key: its rod and posts, the arm to its cup, its spoon
  tube("M317 247H391", 6.3),
  post([312.3, 246.5], 5),
  post([395.9, 246.6], 5),
  cup(328.4, 279.8, 14, 5.6),
  bar([325.5, 241], [327, 279], 5, 0, 8),
  post([335, 209], 4.3, [335, 213.5]),
  shape("M412.500 213.500C415.500 208.200 428.500 208.200 432 213.500Z"),
  loop([[330.2, 240.2], [356.4, 238.8], [369.1, 234.6], [377.5, 228.2], [386, 221.9], [397.3, 217.6], [410, 214.1], [424.1, 212], [436.8, 214.1], [445.3, 217.6], [449.3, 221.2], [445.3, 225.4], [436.8, 228.9], [425.5, 231.1], [414.2, 231.1], [402.9, 229.6], [394.5, 229.6], [387.4, 230.4], [381.8, 232.5], [377.5, 236], [375.4, 240.2], [374.7, 243.5], [352, 243.6], [330.2, 243.5]], 0.35),
  // a cup under the A key's lever; the A key: its cup, the lever on its cross axle, the touch
  [cup(375.1, 267.1, 13.5, 9.5), tube("M375.500 276L377 290", 4.4)],
  tube("M347.500 257L348.300 282", 5),
  post([347.2, 253], 4.5),
  post([348.6, 286], 4.3),
  oval(283, 268.5, 14.3),
  between([[283, 266.3], [290, 264.9], [304, 265.2], [318, 265.7], [332, 267.1], [344, 269.2], [356, 271.3], [369, 273.4], [380, 273.4], [387, 272], [393, 269.2], [399, 264.9], [406, 261.4], [414, 260], [424, 261.4], [431.2, 264.9]], [[283, 270.3], [290, 268.5], [304, 268.9], [318, 269.9], [332, 272.4], [344, 274.8], [356, 276.7], [369, 278.4], [380, 279.5], [392, 279.5], [403, 278.4], [414, 275.8], [424, 272], [430, 268.5], [431.2, 264.9]]),
  // left 1's plate (a small plate beside it), left 2's, the sliver key between 2 and 3, left 3's
  oval(474.2, 273.7, 9.9),
  tube("M451 286L452.500 290", 5),
  oval(450.2, 273.4, 13.4),
  fill("M448.900 274.400A1.300 1.300 0 1 0 451.500 274.400A1.300 1.300 0 1 0 448.900 274.400Z"),
  cup(508.6, 275.5, 14, 13.5),
  tube("M488 236H549", 6.4),
  post([482.7, 236], 5),
  post([554.4, 235.5], 4.6),
  loop([[529.5, 232], [532.5, 232], [535, 245], [539.5, 258], [543, 270], [543.5, 279], [541, 283], [537.5, 281], [534.5, 272], [532, 258], [530, 245]], 0.4),
  [tube("M560 283L558.500 290", 5), cup(567, 271.2, 14.5, 13)],
  // two cups with pointed arms, at the joint's end
  pointer([648.4, 271.2], 20, 14.5, [650.3, 296]),
  pointer([693.9, 268.7], 15.5, 13, [695.2, 292]),
];

// ---- The left pinky's cluster, and the long levers from it down the lower joint ----
const pinky = [
  // low D's lever, short (to the right thumb's keys); F's, F♯'s (rising from under its touch) and E's; a rod
  // (the bands lie edge to edge, each sharing a line with the next: measured at x 740 and at x 900, they all
  // step about 3 pixels toward the top between 765 and 840)
  tube("M624 216.150H829", 6.3),
  tube("M668 238.700C695 238.700 700 232.200 728 232.200H765C795 232.200 810 229.100 840 229.100H993", 4.4),
  tube("M655 233.500C680 233.500 684 224.650 708 224.650H765C795 224.650 810 221.550 840 221.550H1000", 5.1),
  tube("M668 240H765C795 240 810 236.900 840 236.900H987", 5.6),
  tube("M744 247.300H765C795 247.300 810 244.200 840 244.200H1022", 3.4),
  // the levers' far ends: the plates they turn on, a post
  rect(987, 233.4, 992, 260.6, 1),
  rect(994.7, 225.6, 1000.5, 259.3, 1),
  rect(1001, 213.5, 1006.5, 259, 2.5),
  bar([1020.6, 236.6], [1020.6, 259], 5, 4, 0),
  post([1027.7, 242.5], 5.2),
  // a cup on the body's left side, seen from its edge, at the end of an arm from the rod (not a touch)
  tube("M554 232C547.500 232 545.500 226 546 218C546.500 212 550 210.800 556 211", 4),
  loop([[557.5, 216], [560, 211.5], [567, 208.5], [576, 207.5], [583, 208.5], [584, 212], [580, 216.5], [572, 219.5], [563, 220.5]], 0.45),
  spike([555, 211], [579.5, 213.8], 4),
  // the touches, back to front: the C♯ key's spoon, lying on the body, and its arm, hooking round (under E)
  // to the rod on the right edge; E, the big one; F's lever, a flat bar, and the thin neck its touch stands
  // on; low D and F, which stand out to the side; F♯
  tube("M596 260C603 268 609 280 611.500 296", 3.6),
  loop([[565, 222], [569, 220.5], [574, 222], [581, 228.5], [588, 239.5], [591.5, 248.5], [589, 251], [582, 248.5], [574, 243], [567, 235], [564, 227]], 0.45),
  loop([[589.3, 249.5], [590.5, 244.5], [594, 241.5], [600, 239.5], [610, 238.4], [620, 238.2], [630, 240], [640, 243], [655, 246], [668, 244], [668, 247.5], [660, 248.5], [652, 251], [642, 256], [630, 260], [618, 262], [606, 261.5], [596, 258], [590.5, 254]], 0.45),
  loop([[618, 236.5], [621, 232.5], [630, 230.5], [642, 231], [655, 233.5], [668, 236.5], [668, 241], [660, 243], [650, 245.5], [640, 246], [630, 244.5], [621, 240.5]], 0.45),
  tube("M599 233.500L620 237.300", 3),
  loop([[606, 190], [608, 182], [612.5, 178], [618, 180], [621.5, 188], [623, 200], [622.5, 210], [620, 217], [614, 214.5], [609, 205], [606, 196]], 0.45),
  loop([[583.5, 207], [585.5, 199], [591.5, 194], [597, 196], [601, 203], [603.5, 213], [604, 225], [602, 234], [597, 235.5], [591, 229], [586, 218]], 0.45),
  loop([[604.5, 223.5], [607, 218.5], [613, 216], [622, 215.5], [632, 218], [640, 222.5], [650, 227.5], [662, 231], [662, 236], [650, 235.5], [640, 234], [630, 233], [620, 232], [611, 230], [606, 227.5]], 0.45),
];

// ---- The lower joint's keys ----
const lower = [
  // the side keys: their levers from under the upper joint, the two pegs, the two flat touches
  shape(`M601 299.500L715 300.500L765 303.200L800 304.200V311L793 321.500${more([[793, 321.5], [765, 322], [740, 320.3], [720, 318.8], [700, 317.5], [680, 314.2], [670, 311.3], [660, 308], [650, 305.2], [640, 304.6], [630, 305.2], [620, 307.8], [610, 304.6], [601, 300.5]], 0.4)}Z`),
  line("M684 302.500L768 316.500", 0.5),
  [rect(771.2, 316, 778, 331), cup(773.3, 332.3, 6, 3.3)],
  [rect(785.1, 316, 792.4, 331), cup(788.5, 332.3, 6, 3.3)],
  cup(803.3, 307.6, 7, 3.6),
  cup(818.2, 307.3, 6.6, 4.3),
  // the rod along the right edge, its posts
  tube("M740 291.400H960", 6),
  post([739.5, 292.4], 5),
  post([816.9, 292.4], 4.5),
  post([912.9, 292.4], 4.5),
  post([960.4, 294.2], 4),
  post([739.5, 246.5], 4.2),
  // two cups above the right hand's plates; the plates; the sliver key, from its edge
  pointer([771.2, 271.9], 16.8, 13.5, [773.2, 296]),
  pointer([825.5, 271.2], 15.2, 13.5, [828.8, 296]),
  cup(853.3, 274.6, 16.5, 13),
  cup(906.2, 272.6, 16.5, 14),
  cup(926.8, 294.6, 5, 5.8),
  [rect(949.5, 290, 956, 300.5, 1.5), cup(953.7, 279.4, 14.5, 13.3)],
  // the ends of the right thumb's keys, over the top edge; a post and a blade beside them
  bullet(765.2),
  bullet(782.5),
  bullet(799.2),
  bullet(816),
  [rect(821.5, 197, 828.5, 212, 2), oval(824.8, 193.2, 4.5)],
  rect(831.5, 187.5, 837.4, 219, 2.5),
  // the long rods along the top (two bundles), their supports, a block of the mechanism
  rect(846, 187, 856, 219, 3),
  rect(900, 198, 949.5, 214.8, 1.5),
  rect(892.3, 187, 900.3, 215, 2.5),
  tube("M950 198.200H1552", 11.5),
  line("M954 198.200H1548", 0.5),
  tube("M837.400 195H950", 5),
  tube("M846 188.300H1764", 6.4),
  // the two blocks that hold the peg (black), a screw at each end
  [fill(rect(1040.6, 173.2, 1055.8, 227, 2)[1]), oval(1048.4, 184.9, 3.3), oval(1048, 218.5, 3.3)],
  [fill(rect(1321.6, 171.8, 1339.9, 225.9, 2)[1]), oval(1331.4, 184.6, 3.3), oval(1331.4, 217.8, 3.3)],
  // the rod above the right pinky's levers (the levers and the rods under them are drawn with the spoons, below)
  tube("M981 261.600H1108", 2.8),
  post([981.1, 262.5], 4.5),
  post([1108, 262.5], 5.5),
  // two big cups with pointed arms
  pointer([1096, 223.7], 25.5, 19.7, [1097, 269.5]),
  pointer([1274.4, 229.9], 25, 21.8, [1275.8, 270.5]),
  // guards and arms across the body, their posts
  rect(1179, 265, 1185, 303.5, 3),
  rect(1253.5, 260, 1259.5, 303.5, 3),
  post([1170.2, 261.1], 4.3),
  post([1265.6, 259.7], 4.3),
  rect(1367.5, 231.5, 1388.5, 240.5, 1.5),
  rect(1369.7, 185.5, 1375, 240, 2.5),
  rect(1378, 197.5, 1384.5, 301, 3),
  post([1375, 280], 5),
  rect(1509, 246.6, 1530, 256.2, 1.5),
  rect(1510.4, 185.5, 1516.5, 259.7, 2.5),
  rect(1519.4, 234.1, 1525.3, 272.4, 2.5),
  rect(1536.8, 230.4, 1556, 239.3, 1.5),
  rect(1537, 195, 1545, 248, 2.5),
  rect(1546.6, 209, 1553.2, 271, 2.5),
  post([1526, 190.7], 4.5, [1526, 212]),
  post([1551.8, 198.8], 4.5, [1551.8, 212]),
  post([1663, 190.7], 4, [1663, 212]),
  rect(1762.2, 181.5, 1767.7, 210.3, 2.5),
  post([1773.9, 186.3], 4.5, [1772.5, 210]),
  rect(1508.4, 271.6, 1529, 279, 2),
  // the right pinky's spoons, back to front: the block they hinge on, their arms, a post under the levers
  // (the first spoon turns on the block; the second's neck sweeps into a long lever, and so does the fourth's;
  // the third's arm goes up behind them; two rods run under the levers, the lower from a ball post; the
  // levers and rods lie edge to edge, each sharing a line with the next; the fifth spoon's tail points
  // along the lowest rod)
  spoon([988, 272], [976.5, 310.3], 15),
  tube("M981.500 267L980 284", 5.5),
  tube("M1010.500 286.500L1014.500 271.500", 3.4),
  spoon([1010, 284.5], [999, 316], 14),
  spoon([995, 273.5], [981, 306.5], 16),
  tube("M994 276.500C996.500 271.500 1001 268.100 1010 268.100H1255", 4.6),
  spoon([1018, 281.5], [1004.5, 310], 15),
  tube("M1021.500 281.800H1503", 3.2),
  tube("M1016.500 284.500C1018.500 280 1022 275.300 1030 275.300H1300", 4.4),
  line("M1300 273.100V277.500", 1),
  tube("M1030 289.200H1503", 6),
  post([1027.5, 290.5], 4),
  spike([1040.5, 295], [1051, 293.4], 4),
  loop([[1040.5, 292.5], [1041.5, 296], [1040, 302], [1037.5, 309], [1034, 315.5], [1029.5, 320.3], [1025, 321.6], [1021, 319.5], [1018.6, 314.5], [1018.8, 309], [1021, 304], [1025, 300], [1030, 296.5], [1035, 293.5], [1038, 292]], 0.45),
];

// ---- The bell ----
const bell = [
  // the bow and the flare in one outline: the socket, round the bow, back along the bell
  shape(`M1786.200 224H1848${more([[1848, 224], [1880, 226], [1909.5, 232.2], [1925, 240], [1935, 247], [1945, 256], [1953, 266], [1958, 277], [1961.5, 290], [1962.5, 303], [1961, 314], [1956.2, 323], [1946.6, 333.7], [1932.9, 343.3], [1919.1, 348.7], [1901.3, 352.9], [1880.8, 354.9], [1867, 355.6], [1845, 358.5], [1820, 361], [1795, 366.5], [1777.3, 369.1], [1759.7, 372.6], [1742.1, 377.9], [1724.4, 384.1], [1706.8, 391.2], [1689.1, 399.1], [1671.5, 408], [1655, 418]], 0.4)}L1600 380L1596 290${more([[1596, 290], [1618.5, 281.8], [1653.8, 280.5], [1706.8, 279.5], [1784.8, 278.8], [1812.2, 279.5], [1839.6, 280.2], [1860.2, 282.3], [1880.8, 282.3], [1898.6, 280.2], [1902.7, 273.4], [1894.5, 266.5], [1880.8, 258.3], [1867, 254.2], [1849.2, 255.5]], 0.4)}L1848 273.400H1786.200Z`),
  line("M1797 224V273.400M1841 224V273.400", 0.6),
  line("M1841.700 281.600Q1838.500 320 1845.100 358.300M1853.500 282Q1850.500 320 1857 357.300M1867 283.600Q1864 320 1868.400 355.600", 0.6),
  line(through([[1954.8, 281.6], [1953.4, 300.8], [1943.8, 314.5], [1924.6, 328.2], [1910.9, 339.1]]), 0.7),
  // the rim
  loop([[1503.5, 328.5], [1503.8, 317.9], [1509.1, 296.8], [1521.5, 280.9], [1537.4, 272.1], [1553.2, 270], [1570.9, 273.8], [1586.8, 281.8], [1599.1, 288.8], [1629.1, 325], [1650.3, 363.8], [1662.6, 399.1], [1665.3, 423.8], [1660.9, 445], [1650.3, 460.9], [1632.6, 473.2], [1615, 477.6], [1593.8, 475], [1570.9, 462.6], [1547.9, 441.5], [1528.5, 415], [1514.4, 385], [1505.6, 353.2]], 0.5),
  line(loop([[1527.6, 323.2], [1530.3, 305.6], [1540.9, 291.5], [1558.5, 284.8], [1580, 287.5], [1600.9, 296.8], [1625.6, 328.5], [1645, 363.8], [1656.5, 399.1], [1656.5, 423.8], [1652, 441.5], [1643.2, 448.5], [1629.1, 451], [1614, 452.5], [1593.8, 441.5], [1572.6, 420.3], [1553.2, 392.1], [1539.1, 363.8], [1529.4, 339.1]], 0.5)[1], 0.8),
  // on the socket: a plate, the cross axle and its posts, the guard at the body's end
  rect(1787, 207.6, 1846.5, 217.2, 1),
  rect(1768.5, 222.5, 1774, 241.5, 2),
  tube("M1832.500 209L1834.500 237", 5),
  post([1832.1, 205.5], 4.5),
  post([1834.9, 240.5], 4),
  post([1814.3, 266.5], 4),
  // the lowest key: the chimney on the bow, the cup, its long lever; the rubber bumper
  shape("M1867 236L1902.700 238L1900 251.400L1870 251Z"),
  fill("M1906 206L1930 201.500C1936 201.800 1943 206.500 1943.500 216C1943.500 225.500 1937 231.500 1930 232L1908 228Z"),
  oval(1886.2, 218.5, 24.5, 21.6),
  shape("M1769 222L1785 219L1850 220.500L1886 217.500L1850 225L1785 224.800Z"),
];

// ---- Behind: the rest of the register key's touch (its edge shows over the body's), the thumb's plate ----
const behind = [
  hidden("M409 213.500C413 220.500 431 220.500 435.500 213.500"),
  hidden(oval(474, 228, 13, 9)[1]),
];

export default {
  head: [
    "The bass clarinet, drawn (../art.ts): after Yamaha Corporation's photo of the YCL-622II bass clarinet (Wikimedia Commons, CC BY-SA 4.0), and like it under",
    "CC BY-SA 4.0. Built from its measured parts by scripts/drawings/bass-clarinet.mjs. The left pinky's labels are from the YCL-622's chart",
    "in Yamaha's clarinet owner's manual: C♯ the key lying on the body under left 3; its low D lever the lower of the two levers",
    "that point out to the side, under F; F♯ the lever beside E.",
  ],
  width: 1963,
  height: 480,
  scale: 0.5,
  box: [-125, -8, 600, 1985],
  marks: [
    { key: "register", text: "register key", at: [422, 212.5], to: [370, 380] },
    { key: "g-sharp", text: "side G♯", at: [430, 222], to: [350, 425] },
    { key: "thumb", text: "thumb", at: [474, 228], to: [340, 470] },
    { key: "a-key", text: "A", at: [412, 268.5], to: [140, 405] },
    { key: "left1", n: 1, at: [450.2, 273.4], to: [140, 453] },
    { key: "left2", n: 2, at: [508.6, 275.5], to: [140, 509] },
    { key: "sliver-e-flat", text: "sliver E♭", at: [540, 274], to: [60, 539] },
    { key: "left3", n: 3, at: [567, 271.2], to: [140, 568] },
    { key: "side1", text: "1", at: [773.3, 331], to: [80, 745] },
    { key: "side2", text: "2", at: [788.5, 331], to: [80, 777] },
    { key: "side3", text: "3", at: [803.3, 307.6], to: [80, 809] },
    { key: "side4", text: "4", at: [818.2, 307.3], to: [80, 841] },
    { key: "right1", n: 1, at: [853.3, 274.6], to: [130, 862] },
    { key: "right2", n: 2, at: [906.2, 272.6], to: [130, 912] },
    { key: "sliver-b", text: "sliver B", at: [926.8, 294.6], to: [55, 960] },
    { key: "right3", n: 3, at: [953.7, 279.4], to: [130, 997] },
    { key: "low-d", text: "low D", at: [782.5, 196], to: [400, 760] },
    { key: "low-c-sharp", text: "low C♯", at: [799.2, 196], to: [400, 800] },
    { key: "low-c", text: "low C", at: [816, 196], to: [400, 840] },
  ],
  notes: [
    { at: [495, 32], text: ["mouthpiece"] },
    { at: [400, 190], text: ["neck"], anchor: "start", to: [152, 105] },
    { at: [120, 250], text: ["upper joint"] },
    { at: [120, 1330], text: ["lower joint"] },
    { at: [40, 1720], text: ["bell"] },
    { at: [462, 380], text: ["behind"], anchor: "start" },
    { at: [340, 497], text: ["behind"] },
    { at: [490, 490], text: ["left pinky"] },
    { at: [460, 800], text: ["right", "thumb's"], anchor: "start" },
    { at: [60, 712], text: ["side keys"] },
    { at: [-55, 1000], text: ["right pinky"] },
    { at: [20, 480], text: ["LEFT HAND"], hand: true },
    { at: [-30, 905], text: ["RIGHT HAND"], hand: true },
  ],
  extra: {
    turned: true,
    insets: [
      { from: [604, 221], r: 46, at: [420, 615], zoom: 2.1, marks: [{ key: "left-c-sharp", text: "C♯", at: [577, 234], to: [335, 538] }, { key: "left-f", text: "F", at: [594, 213], to: [552, 600] }, { key: "left-low-d", text: "low D", at: [614, 196], to: [556, 658] }, { key: "left-f-sharp", text: "F♯", at: [621, 224.5], to: [535, 718] }, { key: "left-e", text: "E", at: [612, 255], to: [330, 728] }] },
      { from: [1005, 297], r: 38, at: [80, 1115], zoom: 2.3, marks: [{ key: "right-f-sharp", text: "F♯", at: [975.5, 296], to: [-60, 1030] }, { key: "right-g-sharp", text: "G♯", at: [988, 292], to: [-60, 1066] }, { key: "right-e", text: "E", at: [1000, 309], to: [-60, 1104] }, { key: "right-f", text: "F", at: [1011, 297], to: [-60, 1142] }, { key: "low-e-flat", text: "low E♭", at: [1029, 310], to: [-60, 1190] }] },
    ],
  },
  groups: [
    ["the body: the two joints, the ring between them, a knob", body],
    ["the mouthpiece in its ligature, the neck, the neck's vent key", neck],
    ["the upper joint's keys", upper],
    ["the left pinky's touches and their levers", pinky],
    ["the lower joint's keys, the rods, the right pinky's spoons", lower],
    ["the bell: the bow, the flare, the lowest key", bell],
    ["behind: the register key, the thumb's plate", behind],
  ],
};
