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
//   and 3 (seen from its edge: a small loop). Four metal ends show beyond the far edge. The playing
//   surfaces are identified separately in Yamaha's view of the three right-thumb keys. The right
//   pinky's five spoons hang below. The four side keys' levers run under the body from the upper
//   joint (seen from underneath, so in shadow) to four touches: two pegs, two flat ones.
// - Down the lower joint: long rods along the top (to the low notes' keys) and along the bottom, two
//   black brackets crossing the rod bank, two big cups with pointed arms, arms that cross the body.
// - The bell: the socket and its cross axle, the bow with the lowest key's cup, then the upturned flare.
//   The floor peg emerges from its receiver behind the socket, passes behind the bell key and ends in a rubber foot.
//
// Fine springs and screws hidden by the body or other keywork are omitted.
import { bar, between, cup, line, loop, oval, P, post, rect, shape, spike, through, tube } from "./lib.mjs";
import { ferrule, padCup, plate, shade, toned } from "./clarinets/surfaces.mjs";

const hidden = (d) => ["hidden", d];
const fill = (d) => ["fill", d];
const more = (points, tension) => through(points, tension).replace(/^M/, "L");
// A cup with its pointed arm: from the cup's middle out to `to`.
const pointer = ([cx, cy], rx, ry, to, wide = 5) => [padCup(cx, cy, rx, ry), bar([cx, cy], to, wide, ry * 0.95, 0)];
// A spoon (a touch): from its neck to its round end, `wide` at its widest.
function spoon([nx, ny], [ex, ey], wide) {
  const l = Math.hypot(ex - nx, ey - ny), ux = (ex - nx) / l, uy = (ey - ny) / l, at = (t, s) => [nx + ux * l * t - uy * wide * s, ny + uy * l * t + ux * wide * s];
  const side = [[0, 0.16], [0.3, 0.3], [0.6, 0.48], [0.85, 0.42]];
  return loop([...side.map(([t, s]) => at(t, s)), at(1, 0), ...side.reverse().map(([t, s]) => at(t, -s))], 0.5);
}
// Rounded, tapered ends seen edge-on behind the wood. Their tips have a
// narrow transverse reflection, while the sides reflect along their length.
function rearTip(x, y, r) {
  const at = (dx, dy) => P(x + dx, y + dy);
  return [
    shape(`M${at(-3.1,25)}L${at(-r,8)}Q${at(-r-.6,1)} ${at(-.8,0)}Q${at(r,-.8)} ${at(r,6)}L${at(3,25)}Z`, .65),
    shade(`M${at(-r+.5,4.2)}Q${at(-1,6.6)} ${at(r-.3,4.2)}L${at(r-.4,6.5)}Q${at(0,8.5)} ${at(-r+.5,6.5)}Z M${at(-r+.8,10)}L${at(-1,10.6)}L${at(-1.4,23.2)}L${at(-2.8,23.2)}Z`, .55),
  ];
}

// ---- The mouthpiece and the neck ----
// YCL-622II, Yamaha's 8042 px studio image, rotated into the plate coordinates.
// The stations run from the mouthpiece socket to the tenon. Each pair is a
// cross-section between the two visible edges, including around the tight return.
const crookStations = [
  [[101.5,93],[134.3,69.5]], [[112,105],[147,78]], [[121.3,112.3],[155,95]], [[119.2,119.7],[158.1,111.3]],
  [[111.8,124.4],[155.4,132.5]], [[99.3,129.2],[145.5,148.5]], [[88,133.7],[129.4,159.1]],
  [[62.9,144.1],[99.7,171.9]], [[42.5,153.6],[64.1,187.5]], [[24.3,165],[52.1,193.5]],
  [[10.8,180.8],[43.5,201.1]], [[2.3,198.8],[41.4,209.6]], [[1.8,214.9],[46.2,216.9]],
  [[8.9,234.2],[55.7,222.3]], [[25,250.8],[66.1,225.4]], [[48.5,261.3],[72.3,226]],
  [[76.2,265.1],[78.4,226.2]],
];
const crookEdge = t => crookStations.map(([[ax,ay],[bx,by]]) => [ax+(bx-ax)*t, ay+(by-ay)*t]);
const ribbonOnCrook = (from, to) => between(crookEdge(from), crookEdge(to))[1];
const crook = shape(ribbonOnCrook(0,1), .65);
// Nested transparent washes give the curved silver a continuous highlight.
// Using the same stations keeps each reflection inside the changing tube wall.
const crookFinish = [crook, shade(crook[1], .056)];
for (let i=0; i<10; i++) {
  crookFinish.push(shade(ribbonOnCrook(0, .34-.031*i), .048));
  crookFinish.push(shade(ribbonOnCrook(.51+.028*i, 1), .028));
}
const metal = (d, finish = "bearing", weight = .43) => [shape(d, weight), ["finish", d, finish]];
const screwBarrel = (x,y) => {
  const at = (dx,dy) => P(x+dx,y+dy);
  return [
    metal(`M${at(-3.1,1)}Q${at(-3.5,-1.2)} ${at(-1.3,-1.8)}Q${at(1.7,-2.3)} ${at(2.6,.1)}L${at(3.6,9.3)}Q${at(2.2,11.1)} ${at(-2.2,10.6)}Z`, "shaft", .34),
    shade(`M${at(.2,1.1)}Q${at(1.5,1.4)} ${at(2.1,.4)}L${at(2.9,8.8)}L${at(1.2,8.2)}Z`, .52),
    line(`M${at(-2.6,.2)}Q${at(-.5,1.9)} ${at(1.9,.4)}`, .27),
  ];
};
const mouthpieceFace = shape("M63.7 1.1Q64.1 .7 65.1 1.4L137.5 60.7L138.9 66.8Q100.2 73.1 89.2 94.7C83.4 90.1 81.7 83.8 77.8 79.1C70.8 71.8 66 64.9 62.4 57.8Q58.4 50.3 61.7 40.3L65.1 31.7C65.7 23.8 63.1 10.1 63.7 1.1Z", .61);
// The two straps and their side web are one ligature. Its openings expose
// the ebonite behind them. Both screw barrels sit on the far edge.
const ligature = shape("M62 59.2C61.2 46.5 73.2 32.7 87.6 27.9Q94.7 25.7 99.3 29L120.1 45.7Q127.6 51.3 132.4 58.9C121.1 48.8 107.5 51.5 97 60.1C87.2 68 82.4 80.4 85.4 88.4L80 82.6Q77.7 76.4 79.4 67L81.7 61.3Q81.7 58.7 73.5 50.1Q71.8 48.1 70.7 50Q64.4 59.8 69 70.4Q64 65.2 62 59.2Z M78.8 41.1Q78 42.1 79 42.9L87.4 51.6Q88.4 52.3 89.3 51.3Q101.5 41.5 115.3 43.1L115 41.1L106.2 34.2C97.8 30.1 86.8 34.3 78.8 41.1Z", .42);
const neck = [
  mouthpieceFace, shade(mouthpieceFace[1], .93), ["finish",mouthpieceFace[1],"ebonite"],
  shade("M64.6 3.4L113.4 44.2Q95.5 29.8 89.8 29.7L67.9 13Q69.1 25.4 65.3 31.6Q67 17.4 64.6 3.4Z", .35),
  // The screw axes are nearly vertical in this view. The transverse lugs
  // on the seam carry their threaded ends back to the silver straps.
  metal("M111.2 37.2Q112.7 36.7 115.1 37.5L119.8 39.6Q121.5 40.3 121.6 42.8L122.1 46.5Q120.8 47.3 118.2 45.6L116.7 42.7Z", "shaft", .35),
  metal("M129.3 54.2Q130.4 52.6 133.4 53.5L138.6 56.9Q139.7 58.1 140 60.7L140.1 64.7L137.3 63.8L134.9 59.6Z", "shaft", .35),
  screwBarrel(118.1,32), screwBarrel(136.7,50),
  ligature, shade(ligature[1], .14), ["finish", ligature[1], "guard"],
  shade("M63.7 59.7C62 48.3 73 35.6 84.9 30.5C75.8 35.2 65.2 48.3 65.1 60.4L65.4 64.6Z M79.7 79C79.1 65.1 87.6 56.2 97 51C87.5 58.5 81.7 68 81.5 81.6Z", .18),
  line("M104.1 33.3L118.3 44.3M114.1 44.1L127.7 54.4", .24),
  crookFinish,
  // The narrow dark studio reflection follows the inside lip of the return.
  shade("M151.1 96.4C160.8 125.8 141.5 141.8 118.1 149.4L58.6 171.2C42 177.5 31.2 189.4 31.4 203.8C31.5 214.7 40.3 222.1 57.5 225.4C44.6 221.3 35.2 215.7 35.4 204Q35.1 186.2 60.6 176.1L118.5 153.7C149.5 142.6 160.7 119.5 151.1 96.4Z", .42),
  shade("M154.5 109C154.4 130.7 137 144.1 116.9 150.7L61 171.7Q50.7 175.8 45.4 180.8Q54.2 175 62.7 173.5L118.7 153.1C140.1 144.6 154.2 130.2 154.5 109Z", .48),
  shade("M46.6 239.6C57 242.6 65.1 242.6 74.4 242.8L74 246.4C64.4 246.3 56 245.8 49.2 244.3Z", .58),
  // Receiver and its rolled lips, seen at the angle of the beak.
  metal("M89.3 94C86.2 85.7 94.3 69.7 107.4 61.1Q127.9 48.9 137.6 60.5L149.3 75.4C137 71.1 124.3 77.9 115.7 86.2Q102.7 99.4 105.9 107Z", "guard", .54),
  shade("M96.3 95C95.1 81.8 111 64.5 124.1 62.4Q118.2 65.9 115.2 70.6C104.6 78.9 99 88.8 98.6 100.1Z M126.6 61.2Q135.2 59.3 138.9 63.5L146.6 73.1L142.8 72.9Z", .17),
  metal("M89.2 94.2C86.8 84.9 94.1 70.8 105 63.2C116.9 54.5 131.8 51.9 138.9 61.7L140.6 64.6C133.2 56.9 120.9 59.2 109.7 66.6C98.4 74.5 91.8 87.2 94.2 98.7Q90.9 97.2 89.2 94.2Z", "bar"),
  metal("M105.9 107C103.6 96 114.2 81.8 127.9 76.4Q143.7 69.8 150.4 78.3Q152.5 81.4 152.2 87.2C146.3 78.4 136.5 80.9 127.4 86Q114.2 93.8 114.1 104.7Q114.1 111.2 120.8 112.6Q119.5 116 116.1 116.1Q108.9 113.8 105.9 107Z", "guard", .47),
  // Sleeves wrap the tube. Each narrow arc ends at the far and near edges.
  metal("M98.2 129.5L108.5 125.3C114.1 128.2 121.6 145.4 124 160.9L114.4 165.3C112.7 153.6 104.8 133.6 98.2 129.5Z", "bar", .36),
  shade("M110.2 148.7L119.5 145.3L121.2 150.7L112.1 154.2Z", .46),
  line("M42.5 153.7C49.3 156.3 58.9 174.2 60 188.9", .37),
  // The fastening screw has a barrel under the sleeve and a solid oval grip.
  metal("M103.5 154.7Q105.3 151.9 108.4 152.5L114.1 155.2L114.7 162Q112.4 164.7 104.1 164.8Z", "shaft"),
  metal("M108.2 155.9Q111.4 153.9 115.7 156.2L117.6 170.4Q114.1 173.5 109.5 171Z", "shaft"),
  metal(cup(111.9,156.4,3.8,2.4,-12)[1]),
  metal("M109.8 170.5Q113.2 172.3 117.6 169.6L118.4 174.4L115.9 178.4L111.5 177.5Z", "bar", .32),
  metal("M111.9 177.3Q114.8 173.9 117.8 174.6Q122.2 175.6 121.4 180.8Q120.1 185.7 114.2 188.2Q111.1 189.1 110.3 185Q109.9 181.4 111.9 177.3Z", "bearing"),
  line("M112 185.7Q112.6 179.1 118.8 175.8", .27),
  // The vent chimney is soldered into the inside of the bow. Its tilted
  // pad cup sits on it; the fork and lever turn on the post to its right.
  metal("M40.8 210.3Q43.2 209.6 44.6 209.9L52.8 207.7L54.9 212.7L46.9 216.5Q43.3 215.4 40.8 210.3Z", "shaft"),
  metal("M51.9 204.7Q54 200.7 56.8 202Q60.5 205.5 61 214.6L59.5 217Q56.8 218 55.8 216.3Q55 209.2 51.9 204.7Z", "guard"),
  metal("M58.7 206.6Q61.1 206.8 62.1 209.5L66.5 216Q67.7 218.5 71.1 217.1C78.6 213 86.7 205.3 100.9 205.4L105.6 205.9L105.7 209.8L99.2 209.6C88.1 209.3 81.5 216.8 74.5 221.6Q67.5 223.1 64 218.6L58.5 211.2Z", "bar", .41),
  metal("M101.1 197.1L104.4 197L105.5 205.8L102.1 205.6Z", "shaft", .34),
  metal("M102.7 209.6L105 209.7L105.1 213L102.6 213Z", "shaft", .3),
  metal("M66.7 225.2Q70.3 221.8 70.3 214.8L70.1 212.9L75.6 212.5Q73.9 218.5 75.1 224.3L77.5 225.1Q73.5 227.2 66.7 225.2Z", "shaft"),
  metal(cup(73.5,210.1,4.7,4.1,-13)[1]),
  line("M71.5 209.8L74.8 208.5", .23),
  // Bellied beads at the socket overlie the end of the return. The groove
  // tips follow the curved socket edge across the width of the body.
  metal("M74.9 224.7Q77.6 224.7 80.3 220.1Q81 216 85.3 217Q88.2 218.4 90.2 216.4Q91.6 214.5 94.7 216Q96.5 217.4 100.3 215.5Q94.1 242 98.2 276.8Q96.5 279.2 93.2 277.2Q89.4 279.8 86.6 276.9Q81.8 278.6 79.9 274.2Q76.6 273.8 75.6 269.2L73.4 265.4Q70.9 248.8 74.9 224.7Z", "bar", .47),
  shade("M73.6 242.7L96.1 242.8V247L73.1 246.4Z", .54),
  shade("M80.1 220.9C76.4 239.4 76.8 259.9 79.9 273.8L81 274.6C78.8 258.8 78.9 235 81.9 219.1Z M86.2 218C82.9 235 82.4 262.1 85.4 276.7L87 277.6C84.8 262.5 85.3 234.3 88.3 217.1Z M92.6 217.2C89.5 232 88.6 264 91.8 276.9L93 277.4C90.7 260.5 91.4 230.1 94.2 216.8Z", .27),
  metal("M86.3 217.1Q88.7 217.6 90.2 216.4L92.4 216.2C89.5 230 88.5 262.3 91.8 277.2Q89.4 279.8 86.6 276.9C82.9 258.4 83.8 231.7 86.3 217.1Z", "shaft", .32),
  shade("M84.2 243L89.4 243.1L89.2 246.8L84.3 246.7Z", .51),
  line("M80.4 221.1C77.6 232.9 76.4 260.5 80.1 274.1M86.2 217.7C82.9 228.9 81.1 260.9 85.5 276.8M92.6 216.8C89.5 229.4 87.9 264.2 91.8 277.1", .38),

];

// ---- The body ----
const woodenJoint = shape("M100.7 212.5H1500L1779.8 210.9C1788.8 218 1789.1 266.9 1779.6 278.8L800 279.3L100.3 278.3C93.2 271.8 93.9 220.4 100.7 212.5Z");
const body = [
  // The round upper joint catches a broad, soft reflection under the socket.
  toned(woodenJoint, .76),
  ["finish", woodenJoint[1], "bar"],
  shade("M1779.4 214Q1782 215.6 1783.8 225.4L1779.4 225.3Z M1779.4 244.7L1785.6 244.5Q1785.6 260.5 1781.2 275L1779.4 275.4Z", .25),
  ferrule(713, 730.5, 210.5, 283, 0, [721.5]),
  // a knob on the upper joint's back
  metal("M149.6 211.9L150.2 204.8Q154.5 201.9 165.5 204.1L166.2 213.2H149.6Z", "shaft"),
  metal("M147.6 198.2Q153.3 194.3 165.1 196.7L168 198.1L167.6 202Q158.4 199.4 148.2 202.9Z", "bar"),
  metal("M149.4 203.6Q156.5 200.6 166.4 203L166.3 205.1Q159 203.6 149.8 206.5Z", "bar", .30),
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
  shade("M393 267Q411 253 428 264Q424 263 416 264Q400 268 393 271Z M382 232Q396 217 435 218Q445 218 448 222Q429 222 413 225Q393 225 382 232Z", .44),
  // The key arms continue across their hinge tube. The raised backs of the
  // plates show above each face in the oblique view.
  tube("M475 282L475.6 290", 3.8),
  plate(474.2, 273.7, 9.9, 8.7),
  shape("M437.2 270Q439 260 449 259.8Q461 259 464 269L461 277Q454 282 454 287L454.5 298L452 300L449 298L448.5 286Q447 281 442 279Z", .76),
  plate(450.2, 273.4, 13.4, 11.6),
  fill("M448.900 274.400A1.300 1.300 0 1 0 451.500 274.400A1.300 1.300 0 1 0 448.900 274.400Z"),
  shape("M495.5 273Q495.5 262 501 258Q507 253 514 257Q520 259 521.2 265V298L518 299L516.5 286Q511 282 505 284L500 286L499 299L496 300Z", .73),
  plate(508.6, 275.5, 14, 11.9),
  tube("M488 236H549", 6.4),
  post([482.7, 236], 5),
  post([554.4, 235.5], 4.6),
  loop([[529.5, 232], [532.5, 232], [535, 245], [539.5, 258], [543, 270], [543.5, 279], [541, 283], [537.5, 281], [534.5, 272], [532, 258], [530, 245]], 0.4),
  [shape("M551.6 268Q551.7 257 564 255Q577 254 581 265L580 283L579.5 295L576 296L575 285Q568 279 561 282L558 286V298L554.5 298Z", .72), plate(567, 271.2, 14.5, 12)],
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
  shape("M827 212.9Q831.7 212.8 834.5 214.1L1003.1 213.2V218.3L834.3 218.5Q831.7 219.8 827.5 219.2Z", .61),
  tube("M668 238.700C695 238.700 700 232.200 728 232.200H765C795 232.200 810 229.100 840 229.100H993", 4.4),
  tube("M655 233.500C680 233.500 684 224.650 708 224.650H765C795 224.650 810 221.550 840 221.550H1000", 5.1),
  tube("M668 240H765C795 240 810 236.900 840 236.900H987", 5.6),
  tube("M744 247.300H765C795 247.300 810 244.200 840 244.200H1022", 3.4),
  // the levers' far ends: the plates they turn on, a post
  shade("M766 241.5Q794 241.5 838 237.8L984.6 237.6V239.1L839 239.4Q797 242.9 766 243Z M841 223.1L996 223V224.1H841Z", .39),
  shape("M985.8 234.8Q988.6 232.9 991.8 234.3L991.2 257L990 260.6L986.2 260Z", .68),
  shape("M994.3 226.6Q996 223.2 999.4 224.7L1000.4 229L999.4 258.5L995.5 259.4Z", .66),
  shape("M1000.9 216.5Q1001.8 212.9 1005.1 213.2Q1006.9 213.8 1006.9 217.1L1006 256.9L1004.1 259.4L1001.6 257Z", .68),
  shade("M988.1 235.7L990.4 235.2L989.1 258L987.9 258.7Z M996.1 226.5L998 226L998.6 256L997 257Z M1002.4 216.6L1004 215.2L1003.9 255.6L1002.7 256.8Z", .39),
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

const rearEdges = [
  // Raised tips, with a pivot post and a flat blade beside them.
  rearTip(765.2, 189, 4.7), rearTip(782.2, 189.1, 4.8),
  rearTip(799.1, 188.7, 4.9), rearTip(816.2, 188.9, 5),
];

// In the front photograph the upper lip and the foot of the dark bracket
// catch the light. The two screw slots remain legible on its dark face.
function rodBracket(x, y, width, slot1, slot2) {
  const screw = (cy, tilt) => [
    toned(oval(x, cy, 3.75, 3), .17),
    line(`M${P(x-2.25,cy-tilt)}L${P(x+2.25,cy+tilt)}`, .52),
  ];
  return [
    toned(rect(x-width/2, y, x+width/2, y+52, 1.8), .83),
    shade(`M${P(x-width/2+.5,y+5.5)}H${x+width/2-.5}V${y+42}H${x-width/2+.5}Z`, .55),
    shape(`M${P(x-width/2,y+41.5)}Q${P(x,y+43)} ${P(x+width/2,y+41.5)}L${P(x+width/2+.5,y+50.5)}Q${P(x,y+53)} ${P(x-width/2,y+51)}Z`, .60),
    shade(`M${P(x-width/2,y+41.5)}H${x+width/2}V${y+51.5}H${x-width/2}Z`, .78),
    screw(y+11.7, slot1), screw(y+45.5, slot2),
  ];
}

// The far-side ball and its flared pedestal form one turned post. Paint it
// behind the shaft where the photograph shows just its cap and foot.
function shaftPost(x, y, foot, r) {
  return [
    shape(`M${P(x-r*.67,y+1)}Q${P(x-r*.36,foot-5)} ${P(x-r*1.25,foot)}Q${P(x,foot+2)} ${P(x+r*1.25,foot)}Q${P(x+r*.42,foot-5)} ${P(x+r*.65,y+1)}Z`, .63),
    shade(`M${P(x-.8,y+1)}L${P(x+1.6,y+1)}Q${P(x+.8,foot-4)} ${P(x+2.4,foot)}H${x-.4}Z`, .39),
    shape(oval(x, y, r, r*1.02)[1], .64),
    shade(`M${P(x-r*.86,y+.25)}Q${P(x,y+r*.60)} ${P(x+r*.88,y-.5)}Q${P(x+r*.25,y+r*1.48)} ${P(x-r*.62,y+r*.62)}Z`, .36),
  ];
}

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
  shape("M837 273Q838 265 845 263L858 265Q865 268 869 278L869 296L865 297L864 286Q855 282 849 285L844 298L839 297Z", .70),
  shape("M891 269Q894 257 905 255Q918 256 922 267V290L918 291L915 282Q904 277 898 284L894 292L890 290Z", .70),
  plate(853.3, 274.6, 16.5, 13),
  plate(906.2, 272.6, 16.5, 14),
  cup(926.8, 294.6, 5, 5.8),
  [rect(949.5, 290, 956, 300.5, 1.5), plate(953.7, 279.4, 14.5, 13.3)],
  // The rods start at different stations. There is daylight between the
  // first two pedestals and under the diagonal link beside the next one.
  shaftPost(824.7, 193.7, 211.8, 4.6),
  shaftPost(849.9, 191, 212.3, 4.8),
  shaftPost(922.9, 187.9, 212.1, 3.8),
  shape("M895.4 199Q903 200 911 202.3L925.7 205.5L928 208.7L923.4 208.8L896 203.8Z", .61),
  shade("M898 202.1L924 206.8L925 208L898 203.3Z", .40),
  shaftPost(932.5, 200.6, 211.7, 3.5),
  shaftPost(941.6, 199.9, 212, 3.4),
  shape("M941.8 199.1L1110 198.3L1549 195.7L1550.9 197L1550.8 201.1L1110 203.3L942.2 204.1Q939.1 202 941.8 199.1Z", .63),
  shade("M944 202.4L1110 201.6L1549 199.3V201L1110 203L944 203.7Z", .47),
  shape("M849.8 188.2L893 187.7L980 186.5L1525.5 185.7V190L980 191L850 192.7Z", .55),
  shape("M824.8 191.5Q830 190 839 190L1100 189.5L1528 188.4L1769.3 184.1L1774 184.4V189.2L1529 193L1100 194.9L838 195.4Q829 195.9 824.8 194.8Z", .64),
  shade("M832 193.8L1100 193.1L1529 191.3L1769 187.7L1769 188.7L1529 192.5L1100 194.4L832 195Z", .47),
  shape("M834.6 194.8L1092 194.2L1375 193L1525 192.5L1527 195.4L1375 197.3L1092 199L835 198.1Z", .57),
  shade("M836 196.8L1092 197.4L1525 194.3L1525 195.3L1092 198.5L836 197.9Z", .39),
  shape("M831.1 193.4Q830.7 188.8 834 187.1Q837 187.4 837.3 192.7L837.3 211.6L839 215Q835.1 219 831 215L832 210Z", .67),
  shade("M832.6 195L834.3 193.9V213L832.2 214.7Z", .38),
  shape("M891.8 213.3L892.8 194Q892 189 896.5 186.7Q900 187.5 899.6 193.8L898 199.7L897.7 213Z", .65),
  cup(896.2, 193.4, 2.6, 1.85, -12),
  rodBracket(1048.4, 173, 14.1, .7, 1.2),
  rodBracket(1331.2, 172.3, 14.8, 2.1, .1),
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
  shaftPost(1773.7, 186.6, 210.2, 4.5),
  shape("M1761.7 185L1764.3 181.7L1767.4 184.8L1767.2 207.8Q1767.3 210 1769.6 212.7L1767 215L1763.8 211.2Q1761.8 210.2 1760.6 210.6Q1764.1 206.6 1763.2 200.7Z", .68),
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
// The exposed steel shaft is about seven pixels across. The receiver covers
// its left end, the bell key covers the middle, and the rubber covers its tip.
const floorPeg = [
  shape("M1835 210.9L1914 211.2L1914 217.15L1835 216.8Z", .35),
  shade("M1835 211.1L1913 211.4V212.7L1835 212.4Z", .24),
  shade("M1835 214.4Q1860 213.8 1881 214.5L1913 214.7V216.6L1881 216.3Q1858 215.7 1835 216.1Z", .53),
  toned(shape("M1885.6 212.4L1905 207Q1918.6 201.4 1929.2 201.2Q1938.6 205.5 1942.8 210.3Q1944.3 216.6 1942.8 224.3Q1937.1 229.9 1929.3 231.5Q1917 231.8 1904.3 227.1L1885.5 223.1Z", .69), .82),
  shade("M1929.1 202.3Q1939.8 206.8 1942.4 211.1L1942.8 223.7Q1938.6 228.6 1929.7 230.5Q1934 216.7 1929.1 202.3Z", .59),
  shade("M1904 223.4Q1918 229.6 1929.9 228L1929.3 231Q1914 230.9 1904 226.8Z", .48),
  // The oblique end face of the receiver meets the narrower shaft. Its
  // lower edge is hidden by the bell socket and the lever in front of it.
  toned(shape("M1781.4 214L1789.4 211.8L1792 207.8L1844.4 207.2Q1847.2 211 1847.4 216.5L1846.5 221.1L1784.8 224.1Z", .53), .20),
  shade("M1792 213.1Q1815 213.8 1843.5 212L1844.7 215.1Q1817 217.5 1792 216.5Z", .32),
  toned(shape("M1833.3 212.6Q1837 211.2 1840.7 212.6Q1844.8 214.5 1842.1 217.3Q1839.6 219.1 1835.6 218Z", .36), .32),
  shade("M1836 217.1Q1841.1 217.9 1842.6 215.1Q1842.9 218 1838.2 218.4Z", .44),
  shade("M1843.1 207.8Q1845.8 210.3 1845.8 216.1L1845 219.1L1847 218.6Q1848.1 214.1 1844.5 207.7Z", .51),
];

const bell = [
  // the bow and the flare in one outline: the socket, round the bow, back along the bell
  toned(shape(`M1786.2 219.7Q1816 218.5 1848 220.1${more([[1848, 220.1], [1880, 225.4], [1909.5, 232.2], [1925, 240], [1935, 247], [1945, 256], [1953, 266], [1958, 277], [1961.5, 290], [1962.5, 303], [1961, 314], [1956.2, 323], [1946.6, 333.7], [1932.9, 343.3], [1919.1, 348.7], [1901.3, 352.9], [1880.8, 354.9], [1866, 355.2], [1858, 353.3], [1847, 355.8], [1839, 357.6], [1820, 361], [1795, 366.5], [1777.3, 369.1], [1759.7, 372.6], [1742.1, 377.9], [1724.4, 384.1], [1706.8, 391.2], [1689.1, 399.1], [1671.5, 408], [1655, 418]], 0.4)}L1600 380L1596 290${more([[1596, 290], [1618.5, 281.8], [1653.8, 280.5], [1706.8, 279.5], [1784.8, 278.8], [1812.2, 279.5], [1839.6, 280.2], [1844.7, 282.9], [1858.5, 284.2], [1865.7, 283.4], [1869, 281.6], [1880.8, 281.4], [1888.7, 279.8], [1881, 274.2], [1871, 269.7], [1861, 266.1], [1851.5, 264.9], [1845.8, 265.5]], 0.4)}Q1843 270.6 1837.5 272.8L1800 273Q1792.4 273.8 1786.2 276.2Z`), .085),
  shade("M1599 289C1658 278 1796 282 1853 284Q1894 289 1902 280C1904 293 1872 292 1852 290C1743 287 1685 297 1613 313Z", .32),
  shade("M1649 392Q1725 357 1825 347L1863 343Q1908 341 1945 316Q1928 342 1886 350L1846 356Q1736 368 1657 413Z", .34),
  // The inside bend is polished metal until the narrow crescent of
  // daylight between it and the flare. Its reflection follows the bend.
  shade("M1845 229C1874 226 1901 231 1918 246Q1935 260 1940 275Q1928 258 1908 250Q1887 241 1846 241Z", .28),
  shade("M1846 248Q1875 246 1895 257Q1912 266 1911 274Q1910 281 1893 282Q1901 279 1901 275Q1896 262 1875 257Q1861 254 1845 256Z", .51),
  shade("M1850 257Q1871 254 1889 267Q1898 273 1897 278Q1895 282 1887 282Q1894 279 1888 274Q1874 261 1849 263Z", .31),
  // The narrow raised strip along the outside of the bow rolls away at both
  // ends. Its dark and bright edges die out as they turn into the light.
  shade("M1950.3 269.3C1954 278.5 1955.6 286.1 1954.7 292.4C1953 308.4 1943.6 318.5 1930.2 326.6L1915.4 337.2Q1911.1 340 1909.9 341.2Q1910.6 337.4 1914.6 334.9L1929.8 323.9C1943.6 314.7 1951.5 306.5 1953.8 292.2Q1955.2 283.5 1950.3 269.3Z", .18),
  shade("M1954 281.5C1956.7 300.8 1946.8 314.8 1930.3 325.5L1915.2 336.4Q1911 339 1910.1 340.9Q1910.8 337.6 1914.9 335.1L1930 324.6C1945.9 314.3 1955.8 301 1954 281.5Z", .55),
  // the rim
  loop([[1503.5, 328.5], [1503.8, 317.9], [1509.1, 296.8], [1521.5, 280.9], [1537.4, 272.1], [1553.2, 270], [1570.9, 273.8], [1586.8, 281.8], [1599.1, 288.8], [1629.1, 325], [1650.3, 363.8], [1662.6, 399.1], [1665.3, 423.8], [1660.9, 445], [1650.3, 460.9], [1632.6, 473.2], [1615, 477.6], [1593.8, 475], [1570.9, 462.6], [1547.9, 441.5], [1528.5, 415], [1514.4, 385], [1505.6, 353.2]], 0.5),
  line(loop([[1527.6, 323.2], [1530.3, 305.6], [1540.9, 291.5], [1558.5, 284.8], [1580, 287.5], [1600.9, 296.8], [1625.6, 328.5], [1645, 363.8], [1656.5, 399.1], [1656.5, 423.8], [1652, 441.5], [1643.2, 448.5], [1629.1, 451], [1614, 452.5], [1593.8, 441.5], [1572.6, 420.3], [1553.2, 392.1], [1539.1, 363.8], [1529.4, 339.1]], 0.5)[1], 0.8),
  // Looking into the flare, the return of the throat is darkest at the near
  // wall. Broad bands follow the curvature to the lip.
  shade("M1528 324Q1528 298 1548 289Q1574 276 1600 298C1628 327 1657 386 1655 423Q1653 450 1631 450C1587 456 1535 366 1528 324Z", .20),
  shade("M1558 291Q1574 289 1588 295Q1605 307 1615 324Q1597 308 1570 311Q1550 313 1558 291Z M1574 340Q1595 343 1626 327L1635 344Q1619 341 1603 353Q1589 363 1579 358Z M1600 382Q1625 374 1646 360Q1640 377 1624 390Q1610 402 1604 412Q1595 401 1600 382Z", .18),
  shade("M1531 308Q1536 291 1555 287Q1580 282 1599 299C1582 291 1561 292 1556 304Q1553 309 1556 318Q1537 312 1532 329Q1528 318 1531 308Z", .49),
  shade("M1536 342Q1542 324 1553 325Q1569 324 1589 342Q1568 329 1560 340Q1553 350 1565 373Q1546 357 1546 379Q1538 360 1536 342Z", .40),
  shade("M1553 390Q1551 365 1563 364Q1574 365 1584 378C1573 373 1570 386 1580 402Q1601 438 1625 449C1597 445 1571 415 1553 390Z", .50),
  shade("M1507 322C1511 364 1536 424 1569 451Q1599 477 1625 470Q1595 487 1564 460C1529 432 1504 377 1505 343Z", .27),
  // The silver bell socket covers the near edge of the peg receiver.
  shape("M1783.9 220.1Q1790.3 223 1800.6 222.2L1844 221.1Q1848.1 222.2 1847.2 228.8L1846.5 260Q1846.2 269.8 1838.2 271.7Q1816.5 272.5 1800.5 272.1Q1787.4 274.6 1780 277.6C1786.6 264 1788.6 238.6 1783.9 220.1Z", .63),
  shade("M1787.7 228.1Q1792.1 229.4 1796.6 227.7Q1798.5 251.6 1795.3 271.2L1783.3 275.6Q1790.3 254.7 1787.7 228.1Z", .33),
  shade("M1798.2 233.4Q1817 230.8 1841.2 231.9L1841.5 235.7L1798.7 236.2Z M1798.9 242Q1823 245 1842.2 240.7L1842.1 248.5Q1818 252.3 1798.5 249.7Z M1798.7 257Q1818.2 253.8 1840.8 255L1840.3 261.1Q1815 260.5 1797.9 263Z", .48),
  shade("M1840.9 225.2Q1843.6 223.3 1846.6 225.4L1845.1 260.5Q1844.4 268.6 1839.2 270.1Q1841.8 246.8 1840.9 225.2Z", .37),
  shade("M1797.6 227.7Q1800.3 249.7 1796 271.5Q1798.1 253.8 1797.6 227.7Z M1839.9 230.1Q1842.05 249.6 1837.7 266.4Q1839.8 248.5 1839.9 230.1Z", .55),
  // Brace on the facing branches. Its round socket-side boss projects from
  // a flanged base. The other end turns away and disappears behind the bead.
  toned(shape("M1806.8 262.3Q1809.1 256.7 1815.6 256.4Q1820.7 256.6 1822 261Q1823.1 266.8 1817.5 270.2Q1810.6 273.8 1807.2 269.1Q1805.4 266.7 1806.8 262.3Z", .38), .20),
  shade("M1807 263.4Q1809 257.7 1815.4 257.6Q1819.7 257.3 1821 261.2Q1816.6 257.9 1812.3 260.5Q1808.2 262.8 1807.5 267Z", .44),
  shape("M1814.8 265Q1823.7 264.2 1830.5 267.4C1837.6 270.6 1842.5 275.6 1844.3 283L1840.8 283.6Q1838.6 275.6 1831.8 271.7Q1825 268.1 1814.8 268.8Z", .50),
  shade("M1818.4 267Q1829.7 266.8 1835.6 273Q1839.3 276.2 1841.6 282L1840.2 281.7Q1836.5 273.8 1830 270.6Q1824.1 268.5 1818.4 268.7Z", .46),
  shape("M1810.2 262.2Q1812.1 259.4 1815.4 259.4Q1817.8 259.5 1818.2 262.4L1819.3 267.7Q1818.5 271.9 1814.3 272.2Q1810.7 271.6 1810.2 267.8Z", .39),
  shade("M1810.8 263.1Q1813.6 260.3 1817.6 260.9L1818 262.5Q1814 261.8 1811 264.5Z", .46),
  shape(oval(1815.1, 267.8, 3.55, 3.15)[1], .32),
  line("M1813.2 267.6L1817 267.4", .33),
  // The two rolled beads crest above the tube at the joint. Their edges
  // curve towards the bow across the near face and return at the bottom.
  shape("M1839 280.3C1843.4 280.4 1847.4 277.8 1851.1 278.4Q1854.1 278.4 1856.3 281.1Q1858.8 282.9 1860.8 280.8Q1863.4 278.9 1865.6 281.8C1871.5 301.6 1871.6 336.4 1863.8 355.4Q1860.6 358 1857.7 356.1Q1855.2 354.3 1853.2 357.1Q1850.9 360 1846.3 358.2Q1842.7 356.9 1838.6 359C1846.1 335.1 1846.1 300.8 1839 280.3Z", .50),
  shade("M1839.6 281Q1850.3 320 1839.4 357.9L1842.5 356.9C1850.5 332 1850.3 303 1843.5 280.9Z M1852.4 279.2C1859.3 299.8 1860.4 335.7 1851.8 357.3Q1853.5 356.7 1855.4 354.5C1862.9 332.6 1863.2 303.4 1856.6 281.7Z M1861.3 281.7C1867.6 300.2 1869.3 334.1 1861 355.7Q1863.1 355.8 1863.9 353.3C1870.5 331.6 1870.4 302.7 1865 282Z", .31),
  shade("M1854.8 280.7Q1856.1 281 1856.7 283.8C1862.8 303.9 1863.1 334.5 1855.5 354.6C1861.7 331.3 1861.1 302.6 1854.8 280.7Z", .24),
  // A single reflected band crosses the joint. It breaks into narrower
  // highlights where the silver rounds over each bead.
  shade("M1835 319Q1836.3 313.8 1844.4 310.5L1845 325.8Q1838.4 328.9 1835.4 324.6Z M1846.3 310Q1848.2 309.1 1849.4 309.4L1849.5 325.3L1846.5 326Z M1851.9 309Q1854.4 310 1856.9 309.8L1857.1 325L1852 325.3Z M1859.3 310.1L1863.3 309.6L1863.6 324.8L1859.3 325.2Z M1866.1 309.9Q1872.9 309.6 1880.4 309.1Q1883.4 314.7 1882.6 321.5L1866.5 324Z", .24),
  shade("M1835.4 318Q1838.9 315.9 1844.8 315.9L1845 320.1L1835.1 321Z M1846.4 316.2L1849.6 315.9V320.1L1846.5 320.4Z M1852.1 315.9L1857.2 315.7V319.6L1852.1 320Z M1859.4 315.9L1863.5 315.5V319.5L1859.5 319.9Z M1866.4 315.6L1882.4 315.3L1882.6 319.1L1866.5 319.5Z", .53),
  // Cross axle at the socket. The lever passes in front of its barrel.
  shaftPost(1832, 205.7, 214, 4.3),
  shaftPost(1834.8, 240.6, 245.8, 4.4),
  shape("M1829.6 207.4Q1832.1 206.2 1834.8 207.4L1837 237.8Q1835.1 240.2 1832.4 238.8Z", .65),
  shade("M1832.2 209.3Q1833.3 208.8 1834.3 209.3L1836.3 236.9L1834.4 237.9Z", .35),
  line("M1829.9 206.7L1833.4 206M1832.3 240.5L1836.4 241", .53),
  // The chimney grows out of the round bow under the overhanging cup.
  // Its lower edge curves back into the tube. Only the near wall is visible.
  shape("M1864.6 228.3Q1880.8 239.8 1906.1 226.6L1903 239.1Q1900.3 243.5 1896.4 246.7L1892 245.2Q1889.8 245.3 1886.1 248.8Q1880.6 253.4 1874.4 249.8Q1869.7 247.7 1868.4 244.1Z", .63),
  shade("M1868.4 236.5L1873.6 239.1L1876.1 248.7Q1871.2 248.2 1869.8 244.6Z M1887.6 239.1Q1892 238.7 1896 237.2L1892.3 244.3Q1890 244.5 1886.9 247.7L1882.6 249.6Z M1901.2 234.8L1904.7 231.6L1901.5 239Q1899.6 242.6 1896.6 245.3Z", .51),
  shape("M1861.9 216.4C1862.7 204.7 1874.2 196.7 1886.1 196.7C1900.4 196.7 1910.7 206.2 1910.5 217.1C1910.4 230.3 1900 240.2 1884.9 240.2C1870.9 240.1 1861.1 230 1861.9 216.4Z", .70),
  shade("M1863.1 216.9Q1864.4 201.7 1880.6 198.6Q1897.2 195.9 1906.4 207.1Q1898.2 204 1886.4 216.8Q1874.6 216.8 1863.1 220Z", .13),
  shade("M1885.9 217.3Q1897 208.4 1907.1 210.3Q1912.1 220.2 1905.1 227.6Q1898.9 230.4 1885.9 217.3Z", .17),
  shade("M1863.3 222.8Q1868 236 1883.7 237.5Q1901.6 239.2 1909.4 221.5Q1905.7 238.3 1886.4 239.4Q1868.9 240.3 1863.3 225Z", .48),
  // The bridge finger at the end of the wooden joint picks up the long arm.
  shape("M1767 207.4L1770.7 207.2L1772.4 220L1773.1 240L1769.3 240.5L1769.4 224Z", .68),
  shape("M1769.3 220.9Q1774.9 218.2 1785.6 218.7L1815.6 219.4Q1833.2 220.1 1849.6 219.7Q1856.1 219.5 1862.1 219.05L1873.6 216.5L1885.9 216.2Q1874.2 221.2 1851.2 224L1820.5 225Q1802 225.2 1785.5 224.1Q1775 223.4 1769.2 225.1Z", .71),
  shade("M1771.1 223.1Q1777.8 220.8 1786.4 221.9Q1817.5 223.8 1850.8 221.8Q1868.7 220.3 1884.3 216.8Q1874 221 1851.5 223.5Q1819.6 225.4 1785.5 223.6Q1777.1 222.9 1771.1 224.4Z", .46),
];

// ---- Behind: the rest of the register key's touch (its edge shows over the body's), the thumb's plate ----
const behind = [
  hidden("M409 213.500C413 220.500 431 220.500 435.500 213.500"),
  hidden(oval(474, 228, 13, 9)[1]),
];

// Player's key layout in Yamaha's YCL-622 chart, p. 14, and US 4,809,580,
// fig. 1. The long C roller runs along the inner edge. The two shorter
// rollers face one another at the D / C-sharp boundary.
const lowKeys = {
  from: [797, 203], r: 35, at: [438, 883], zoom: 2.45,
  detail: {
    center: [34, 41], ry: 39,
    parts: [
      tube("M7 -10V94", 4.1),
      shape("M6 17H22L25 20V23H7Z", .68),
      shape("M7 39H28V43H7Z", .68),
      shape("M7 63H27V67H7Z", .68),
      rect(22, 16, 51, 65, 3),
    ],
    touches: [
      { key: "low-d", text: "D", at: [44.8, 24.7],
        d: "M37 15Q37 12 41 12H54Q58 12 58 16V35Q58 39 55 39H39Q36 39 36 36Z",
        bevel: "M40 34Q47 31 54 34V37Q47 39 40 37Z" },
      { key: "low-c-sharp", text: "C♯", at: [46.9, 56.9],
        d: "M38 42H55Q59 42 59 46V66Q59 70 55 70H40Q36 70 36 66V47Q36 43 38 42Z",
        bevel: "M40 44Q46 42 54 44V47Q47 50 40 47Z" },
      { key: "low-c", text: "C", at: [25, 40],
        d: "M21 13Q21 11 25 11H34Q37 11 37 15L35 25V55L37 65Q37 70 33 70H24Q21 70 21 66Z",
        bevel: "M32 17Q35 17 35 25L34 57Q34 64 32 64Q29 62 30 55V26Q30 20 32 17Z" },
    ],
  },
  notes: [{ at: [438, 758], text: ["right thumb · low keys"] }],
};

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
    { key: "thumb", text: "thumb plate", at: [474, 228], to: [340, 470] },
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
    { at: [60, 712], text: ["side keys"] },
    { at: [-55, 1000], text: ["right pinky"] },
    { at: [20, 480], text: ["LEFT HAND"], hand: true },
    { at: [-30, 905], text: ["RIGHT HAND"], hand: true },
  ],
  extra: {
    turned: true,
    insets: [
      lowKeys,
      { from: [604, 221], r: 46, at: [420, 615], zoom: 2.1, marks: [{ key: "left-c-sharp", text: "C♯", at: [577, 234], to: [335, 538] }, { key: "left-f", text: "F", at: [594, 213], to: [552, 600] }, { key: "left-low-d", text: "low D", at: [614, 196], to: [556, 658] }, { key: "left-f-sharp", text: "F♯", at: [621, 224.5], to: [535, 718] }, { key: "left-e", text: "E", at: [612, 255], to: [330, 728] }] },
      { from: [1005, 297], r: 38, at: [80, 1115], zoom: 2.3, marks: [{ key: "right-f-sharp", text: "F♯", at: [975.5, 296], to: [-60, 1030] }, { key: "right-g-sharp", text: "G♯", at: [988, 292], to: [-60, 1066] }, { key: "right-e", text: "E", at: [1000, 309], to: [-60, 1104] }, { key: "right-f", text: "F", at: [1011, 297], to: [-60, 1142] }, { key: "low-e-flat", text: "low E♭", at: [1029, 310], to: [-60, 1190] }] },
    ],
  },
  groups: [
    ["the floor peg: the rear receiver, steel shaft and rubber foot", floorPeg],
    ["Far-side mechanism visible beyond the lower joint", rearEdges],
    ["the body: the two joints, the ring between them, a knob", body],
    ["the mouthpiece in its ligature, the neck, the neck's vent key", neck],
    ["the upper joint's keys", upper],
    ["the left pinky's touches and their levers", pinky],
    ["the lower joint's keys, the rods, the right pinky's spoons", lower],
    ["the bell: the bow, the flare, the lowest key", bell],
    ["behind: the register key, the thumb's plate", behind],
  ],
};
