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
//     under the table three long shafts run down to the bell-key mechanism. The shorter G-sharp hinge ends above them.
//   - The right hand's stack: hinged on the right (arms from the right). A cup, then three with the pearls:
//     the first pearl sits at the bottom edge of its cup, the second in the middle, the third at the top.
//   - The right pinky's two touches, left of the body under the stack: E flat above, low C below, together a
//     disc cut by two rollers. E flat's cup is seen edge on at the body's left, a strap round it; low C's long
//     arm sweeps down to its cup on the bow, which has a guard with a ring (the felt it stops against).
//   - On the bell, facing the viewer: the low B flat cup (upper) and the low B cup (lower) under one long guard
//     with two rings, held to the bell by a diamond-shaped foot; the low C sharp cup below them on the bow.
//   - The bow: two bands where it joins the body and the bell, a guard plate round its outside.
//   - Behind, not seen: the thumb rest and octave touch (in the rear view), the thumb hook, the strap ring.
//
// The thumb controls have their own rear view. The raised receiver plate is drawn plain.
import { bowFerrule, ball, ebonite, hinge, keyArm, keyRoller, lever, metal, mountedPost as pillar, postStem, shaft, adjuster, button, pad, pierced, toned, wash } from "./saxophones/surfaces.mjs";
import { body as bodyReflections } from "./saxophones/reflections/alto.mjs";
import {
  bellRecess, ligatureScrewLight, neckLight, octaveLight, highKeyLight,
  upperStackLight, palmLight, tableLight, rightStackLight, sideKeyLight,
  rollerPlateLight, bellKeyLight, bellMouthLight,
} from "./saxophones/reflections/alto-keywork.mjs";
import { rearThumb } from "./saxophones/thumb.mjs";
import { P, between, cup, line, loop, polished, rect, rounded, run, taper, through, turned } from "./lib.mjs";

// The hinge tube meets a short flat shoulder above or below the bearing.
// In profile the sides bulge beyond that shoulder and overlap the next head.
function hingeHead(x, y, rx, ry) {
  const p = (u, v) => P(x + u*rx, y + v*ry);
  return [
    metal(["shape",`M${p(-.52,-.96)}Q${p(0,-1.03)} ${p(.53,-.96)}
      C${p(1.13,-.65)} ${p(1.18,.54)} ${p(.56,.94)}
      Q${p(.10,1.04)} ${p(-.56,.96)}C${p(-1.19,.67)} ${p(-1.15,-.64)} ${p(-.52,-.96)}Z`],"bearing",.36),
    wash(`M${p(.48,-.82)}C${p(.94,-.63)} ${p(1.03,.22)} ${p(.70,.65)}
      Q${p(.38,.93)} ${p(.06,.85)}C${p(.63,.65)} ${p(.92,-.17)} ${p(.48,-.82)}Z`,.29),
  ];
}

// A narrow sliver of the journal is visible between the adjacent heads.
function hingeJournal(x, y, height) {
  const at = (u, v) => P(x + u, y + height*v);
  return metal(["shape",`M${at(-3.3,-.92)}L${at(.2,-1)}
    C${at(3.2,-.77)} ${at(3.2,.65)} ${at(.1,1)}
    L${at(-3.5,.91)}Z`],"bar",.22);
}

// ---- The tube: body, bow, bell (one outline), the socket at the top, the bands, the bow's guard ----
const tubeShape = ["shape", `${run(
  through([[385, 346], [384.5, 390], [383, 480], [381.5, 560], [379, 700], [371, 1000], [362, 1320], [353.5, 1640], [352, 1700], [351.5, 1755]]),
  "M351.5 1755C351.7 1841 397 1927.4 467.1 1963.7C531.6 1995.2 608.8 1986.2 652.5 1925.2C695.2 1864.6 707.7 1787.2 713.7 1735",
  "M713.7 1735C714.6 1725.1 715.9 1712 716.4 1703.8C720.4 1629.5 725.3 1558.3 732.3 1490C737 1445 742 1400 750.8 1355C756.9 1324 765.4 1293 778.8 1262",
  "M700 1150",
  "M578.8 1123C558.4 1188.2 541.6 1254.3 536.7 1340.1C531.6 1428.8 552.9 1602.7 575 1757",
  through([[575, 1757], [572, 1778], [560, 1795], [540, 1803], [515, 1800], [498, 1785], [491, 1757]]),
  through([[491, 1757], [490, 1700], [482, 1300], [476, 1000], [470, 700], [464, 400], [464, 346]]),
)}Z`];
// The bell-side sleeve turns almost edge-on at the right tangent. The lips
// and both rows of tool marks are sections of the same inclined cylinder.
function bellFerrule() {
  const centreX = 643.2, radius = 74.4, height = 42.8;
  const point = (sine, cosine, h) => [
    centreX + radius*sine - .65*h/height,
    1709.5 - 2.8*sine + 18.5*cosine + h,
  ];
  // Two quarter ellipses, in the inclined plane of the rim.
  const k = .552285;
  const rim = (h, reverse = false) => {
    const d = reverse ? -1 : 1;
    const at = (u,v) => P(...point(u*d,v,h));
    return `M${at(-1,0)}C${at(-1,k)} ${at(-k,1)} ${at(0,1)}
      C${at(k,1)} ${at(1,k)} ${at(1,0)}`;
  };
  const course = (h, depth) => rim(h) + rim(h+depth,true).replace("M","L") + "Z";
  const lip = "M568.8 1712.3C568.8 1722.2 599.4 1729.5 630.8 1728.1C669 1728 695.9 1723.4 709.7 1715.5Q717.4 1711 716.3 1703.9";
  const sleeve = lip + "Q718.8 1706.1 718.6 1712.3L718.1 1744.1Q718.1 1748 716.9 1750.7" +
    rim(height,true).replace("M","L") + "Q568.7 1752.7 568.5 1749.4L568.5 1717.1Q568.2 1714 568.8 1712.3Z";
  const dimples = [], gleams = [];
  for (let i=1; i<98; i++) {
    const theta = Math.PI*(i/98-.5), u = Math.sin(theta), v = Math.cos(theta);
    for (const h of [10.5,32.2]) {
      const [x,y] = point(u,v,h);
      const w = .78*v;
      if (w < .15) continue;
      dimples.push(`M${P(x+.48*w,y-1.82)}C${P(x+1.4*w,y-1.62)} ${P(x+w,y+.82)} ${P(x+.14*w,y+1.78)}
        Q${P(x-.88*w,y+2.35)} ${P(x-w,y+.76)}Q${P(x-w,y-1.26)} ${P(x+.48*w,y-1.82)}Z`);
      gleams.push(`M${P(x+.95*w,y-.84)}Q${P(x+1.45*w,y+1.41)} ${P(x+.02*w,y+2.02)}
        Q${P(x+.80*w,y+1.02)} ${P(x+.95*w,y-.84)}Z`);
    }
  }
  return [
    metal(["shape",sleeve],"shaft",.30),
    wash("M613.6 1727.6Q617.5 1728.2 624.2 1727.9L625 1732L624.1 1735Q626.3 1748.3 625.2 1762.7L625.5 1766.8L624.9 1770.1L615.1 1769.3Q616.6 1750.2 614.6 1737.2L615.5 1732.1Z",.43),
    wash(lip + rim(1.3,true).replace("M","L") + "Z",.4), wash(course(4.5,.85),.50),
    wash(course(height-4.9,.95),.48), wash(course(height-1.25,1.25),.28),
    wash(dimples.join(""),.48),
    ["shape",gleams.join(""),0],
  ];
}

const tubeParts = [
  polished(tubeShape, bodyReflections, [.13,.20,.43]),
  ["finish",tubeShape[1],"flare"],
  line("M385.3 378.2Q426.3 379.2 464.1 378", .22),
  wash("M577.4 1130C559.2 1197.7 541.6 1266.7 538.2 1332.8C544.3 1262.7 560.4 1198.4 582.4 1136.8Z",.26),
  bowFerrule(349.6,491.2,1697.8,1700.3,9.3,40.5),
  bellFerrule(),
  // The skid has its own upturned tip, rolled edge and broad underside.
  // Its lower silhouette belongs to the applied metal, below the bow tube.
  metal(["shape","M451.2 1955.5C488.8 1977.1 524.2 1984.4 561.5 1978.5C618.8 1970.1 648.1 1936.2 669.4 1885.6C683.4 1853.8 690 1829.6 698.5 1810.1Q703.6 1801.8 708.3 1809Q706.1 1856.1 684.4 1908.3C661.6 1965.7 623.1 1998.7 570.9 1999.1C524.6 1998.2 486 1978.6 451.2 1959.1Z"],"guard",.40),
  wash("M510.7 1981.8Q547.4 1995.6 577.5 1991.2C626.7 1984.8 662.7 1942.7 687.6 1885.8C668.3 1953.2 627.5 1994.3 579.8 1998Q548.4 2001.4 510.7 1981.8Z",.25),
  wash("M455.7 1959.3C497.5 1983 533.2 1988 569 1980.2C627.9 1967.4 653.4 1931.7 675.6 1878.3L701.1 1810.3Q691.6 1846.5 678.7 1880.7C652.3 1946.9 621.6 1976.5 569.8 1984.7Q507.1 1994.1 455.7 1959.3Z",.50),
  line("M451.6 1956.7C513.5 1990.5 562.2 1988.8 610.3 1962.6C662.5 1933.4 677.9 1868.7 696.3 1818Q701.2 1804.2 706 1808.1",.23),
];
const socket = [
  // The body octave rocker meets the swept toe of the neck key below
  // the socket lip. A sliver of air shows between the two farther right.
  metal(["shape","M350.6 307.1Q359.4 307.6 368.4 304.7L388.5 297.7Q399.8 294.2 412.8 295.6L413.4 299.8Q400.3 300.1 391.3 303.7L371.7 310.5Q360.6 313 350.9 311.3Z"],"bar",.36),
  metal(["shape","M371.4 309.4Q377.3 307.5 382.9 301.4L391.5 298.2L393.4 301L387.2 306.4Q383.3 311.6 376.4 313L370.3 312.4Z"],"guard",.37),
  metal(["shape","M383 303Q415 298 465 299L467 344Q441 349 384 346Z"],"shaft"),
  metal(["shape","M382 314Q419 310 465 313L467 340Q455 347 431 348L385 345Z"],"shaft"),
  metal(["shape","M428 318L466 316Q483 316 492 320Q499 325 495 333Q493 340 482 340L446 340L430 344Z"],"guard"),
  metal(cup(443,329,6.6,9.3,12),"bearing"),
  metal(["shape","M405 320Q416 320 439 325Q443 327 440 334L420 332Q411 331 403 328Z"],"bar"),
  line("M459 318V339M430 345Q448 345 465 342",.32),
];

// ---- The neck tube and its cork ----
const neck = [
  metal(between(
    [[193, 59], [212, 66], [226, 73], [240, 78.5], [260, 86], [280, 93.5], [300, 102], [320, 110], [340, 118], [360, 126.5], [380, 137.5], [400, 149], [417, 163], [430, 182], [438, 202], [443, 220], [452, 240], [457, 260], [461, 280], [464, 300]],
    [[180, 95], [198, 104], [207, 110], [220, 115.5], [240, 126], [260, 137], [280, 149.5], [300, 161], [320, 173.5], [340, 187], [356, 200], [372.5, 220], [382.5, 240], [387, 260], [389.5, 280], [391.5, 300]],
  ),"shaft",.65),
  wash("M227 78Q348 127 387 159Q421 187 429 223Q410 181 377 161Q325 129 221 87Z",.19),
  wash("M209 104Q269 129 337 172Q392 205 399 253L403.6 298.8L393.4 299Q391 228 352 199Q315 168 208 110Z",.29),
  wash("M381 147Q422 169 435 215Q447 249 452 285Q450 248 436 201Q419 163 381 147Z",.35),
];

const neckCork = [
  // Exposed cork wraps over the shank. The crescent on its right is the
  // cut end of the cork, seen in front of the metal neck.
  toned(["shape","M189.8 54.8Q195.4 53.8 202 57L218.5 63.1Q225.1 66 226.3 73.4Q216.9 71.2 210.7 84.8Q204.8 99.4 208.9 110.2Q201.1 111.3 191.8 107L178.1 100.8Q167.9 96.2 168.2 84.2Q168.2 70.7 177.1 61.6Q182.6 55.8 189.8 54.8Z",.32],.24),
  wash("M177.2 91.7Q178.7 96.7 188.1 100.6Q198.5 105.1 206.8 105.8L209 110.2Q202.2 111.1 192.2 107.1L178 100.5Z",.24),
  wash("M208 109Q203.7 105 205.5 93.8Q207.2 82.4 213.8 75.6Q220.5 69.8 226.2 73.4L225.5 70.7Q220.5 65.9 212.9 72.7Q203.4 80.4 202.6 96Q202 105.6 208 109Z",.35),
  wash("M181 76L183.2 73.6L182.7 76.2ZM188.4 62.4L191.6 60.7L190.7 62.6ZM194.3 87.7Q196.2 83.7 198 84.4L196.2 87.5ZM199.7 77L202.2 74.8L201 77.8ZM188.1 97.8L190.1 96.6L189 98.7Z",.36),
  wash("M178.1 80.4Q178.3 78.9 179.4 78.4Q180 80.6 178.5 81.9ZM180.8 70.3Q182.6 67.7 184 68Q184.3 69.1 181.2 71.2ZM188.9 66.2L190.4 64.8L190.9 65.6L189 66.9ZM190.1 91.6L192 89.2L191.8 90.9L190.5 92.4ZM202.8 63.8Q204.1 62.6 205.5 63.5L204.7 64.4ZM204 73.5Q204.2 71.9 206 71.7L206.4 72.4L204.6 73.9ZM198.6 98Q199.4 96.4 200.6 96.6Q200.3 98.1 198.6 98.7Z",.32),
];

// At the heel the straight edge against the table goes across the reed's
// width. Its near corner is shared by the lengthwise side and the cut end.
const heelCorner = "127.1 92.9";
const heelEnd = "L150.35 95.35C147.9 97.7 141.2 100.15 134.2 100.2Q127.4 100.1 122.6 96.6";
const reedProfile = "M2.8 17.4Q23.8 32.2 45 45.4Q57.1 53.1 69 60.7L113.9 86.6L" + heelCorner + heelEnd +
  "L115.4 92.9L109 87.6L67.2 64.6Q59 58.8 48.5 49.6L9.1 24.2Q4.7 21.8 2.7 20.2Q2.1 19.3 2.8 17.4Z";
const reed = [
  toned(["shape",reedProfile,.13],.13),
  wash("M2.8 18.5Q23.2 32.7 46.7 47L64.9 58.1L65.4 60.4Q57.7 55.8 47.2 48.4Q22.2 32.8 2.8 19.7Z",.22),
  wash("M" + heelCorner + heelEnd + "Z",.25),
  line("M" + heelCorner + "L122.6 96.6",.105),
];

// On the underside each fastener passes through two adjoining lugs. The
// collars abut along the screw axis. Their division is visible at the lower
// edge; the near wall of the band covers the upper part of that division.
const farLigatureLugs = [
  // The farther half of each barrel, below the reed and behind the band.
  metal(["shape","M84.1 75.4Q93.1 75.5 102.8 80.4Q105.4 83.6 101.9 87.6Q99.9 89.4 96.5 89.6L88.2 90.4Q86.5 90.6 85.4 89.4L83.1 86.9Z"],"bar",.18),
  metal(["shape","M118.8 94.6Q129.8 95.6 137.9 98.9Q139.5 99.5 138.9 102.9Q138.6 106.3 135.3 107.8Q130.4 109.2 124.3 110.1Q121.7 110.4 120.5 108.8L118 106.2Z"],"bar",.18),
];

const nearLigatureLugs = [
  // The head-side lug is round in section with its end turned toward us.
  metal(["shape","M68.6 73.2Q71.1 72.2 76.6 71.4Q81.7 72.4 86.5 76.3Q89 78.9 87.8 84.8Q87 88.3 84.1 89.2Q80 90.7 76.1 88.9L68.3 87Q65.4 86.4 65.2 83.9L65.7 77.2Z"],"bar",.18),
  metal(["shape","M101.4 94.7Q105.6 93.3 110 92.1Q115.7 92 121.9 95.7Q124.4 98.5 123.1 104.9Q122 108.8 118.4 109.7Q115.9 110.5 112.9 109.7L104.1 108.8Q100.6 108.4 99.3 106.6L99.4 98.9Z"],"bar",.18),
];

const bandRim =
  "M65.9 61.8C61.5 48.8 63.4 30.9 72.2 16.9C78.5 6.7 87.8 -.1 97.1 .1Q102 -.5 106.8 1.1L151.8 16.9Q155.2 18 158 20.4C141.9 14.3 129.5 23.2 121.6 34.6C110.4 51.3 107.1 71.9 112.2 86.1";
const bandTurn = "Q114 92.1 117.1 94.05Q119.5 95.35 122.6 96.6";
const bandReturn = "C116.4 96.4 111.2 93.3 109.7 92.4Q109.9 90.9 108.9 90.3L78.3 71.8Q76.3 70.7 75.7 69.5Q68.3 67.1 65.9 61.8Z";
const bandWindows =
  "M93.8 11.7Q98.7 17.2 111.8 21Q115.6 22.2 119.2 20.6Q131.9 14.1 138.5 14.1L119 6.9Q110.4 4.3 103 6.5Q96.4 8.3 93.8 11.7Z" +
  "M81.1 24.7C75.8 34.3 73.3 48.8 75.1 58.9Q76 64.8 82.4 68.5Q92.4 74.5 97.5 76.5Q100.3 77.3 100.1 73.4C98.4 57.4 101.4 43.9 107.6 33Q94.5 29.8 84.1 23.3Q82.5 22.6 81.1 24.7Z";
const ligatureBand = [
  metal(["shape",bandRim + bandTurn + bandReturn + bandWindows],"bar",0),
  line(bandRim + bandWindows,.24),
  ["fill",taper("M112.2 86.1" + bandTurn,[[0,.67],[.4,.51],[1,0]])[1]],
  line("M65.9 61.8Q68.3 67.1 75.7 69.5M103.2 86.8L108.9 90.3Q109.9 90.9 109.7 92.4",.21),
  // Reflected light follows each hoop as it turns below the mouthpiece.
  // Narrow, unoutlined returns show where the sheet curls onto its lugs.
  wash("M65.1 56.9Q69.1 58.3 73.9 58.5Q75.2 65.7 81.1 69.4L98.8 79.1Q104.8 81.7 110.1 80.3Q110.9 86.2 113.8 91.2L118.5 95.4Q111.5 93.3 110.6 91.7Q109.9 90.7 107.6 89.1L78.2 71.5Q76.2 70.2 75.4 69L72 67.4Q67.1 64.9 65.1 56.9Z",.18),
  wash("M74.1 68.6Q75.3 66.8 76.6 67.1Q78.9 70.5 83.6 73.4L95 80.1Q83 75 78.1 71.7Q76.2 70.6 75.8 69.6Z",.38),
  wash("M109.6 90.1Q110 88.3 111.2 87.9Q113.6 93 118.8 95.5Q112.2 93.6 110.1 92.3Z",.38),
  wash("M75.8 69.5C80.9 74.8 86.5 77.4 92.4 80L90.2 80.1Q84.4 78.2 79 74.9Q76.9 73.5 75.2 72Q76.2 71 75.8 69.5ZM110.1 91.7Q115.2 95.7 122.6 96.8L123 97.6Q115 97.3 109.3 93.5Q110.2 92.4 110.1 91.7Z",.37),
];

// Each flattened thumb grip and its turned shoulder are one piece. The
// screws stopped at different rotations; their bevels project differently.
const ligatureScrews = [
  metal(["shape","M40.5 70.7C42 67.4 45.4 66.9 49.5 67.7Q57.5 68.8 65 73Q66.2 74 67.6 73.2Q69.6 72.1 72.7 72.1C75.4 73.8 75.7 82.2 72.1 87.6Q67.3 87.3 66.1 85Q65.3 85.1 64.4 86.6C61.9 90.5 54.6 89.9 49.8 87.3C42.9 83.3 37.6 75.8 40.5 70.7Z"],"pearl",.21),
  line("M66.4 74.4C68.3 76.6 68.2 81.9 65.8 84.9",.13),
  line("M71.7 72.9Q75.5 77.8 71.6 86.6",.12),
  metal(["shape","M73.3 93.6C75.1 89.3 78.9 89.3 83.7 90Q91.9 90.4 97 94Q99.2 95.8 100.8 94.8Q104.8 93 107.5 93.1C110.7 95.2 110.7 103.4 107.4 108.9Q103.9 109.1 100.3 106.7Q99.2 106.3 98.2 108.3Q95.9 113.5 89.8 112.9C82.9 113.1 77.6 108.1 74.4 103.2Q71.2 97.6 73.3 93.6Z"],"pearl",.21),
  line("M100.6 95.6Q103.9 100.2 100.4 106.3",.13),
  line("M106.5 94Q110.1 98.6 106.6 108",.12),
];

const mouthpieceProfile = "M.6 15.1Q.7 13.8 4.9 12.4Q7.8 11.6 15.6 11.6L66.6 10.4Q70.6 9.4 76.6 6.5Q96.5 -.4 112.6 5.3L140.6 14.5Q160 18.4 167.6 29.5Q173.4 35.8 176.1 39.9Q182.9 43.8 195.4 47.8Q204.5 50.7 206.1 58.3Q207.6 75.8 195.1 93.7Q187.5 105.5 176.4 106.3Q169.7 106.5 162.8 104.7L150.6 95.2Q136 97.1 125.1 93.2Q118.9 91.2 110.1 86.2L66.2 61Q54.7 54.2 43.3 46L7.1 22.3Q3.4 19.7 3 17.4Q.9 16.7 .6 15.1Z";
const mouthpiece = [
  toned(["shape",mouthpieceProfile,.25],.89),
  ["finish",mouthpieceProfile,"ebonite"],
  wash("M2.4 16.1Q29 17.4 60 17.6Q67.3 13.9 74.4 8Q69.8 11.8 62.7 14.7Q37.6 16.1 2.4 16.1Z",.31),
  ebonite(cup(182.9,79.8,18.3,29.3,33),.30),
  ["finish","M162.1 88.9Q164.2 65.9 178.9 54.1Q188.2 47.4 197.1 51.4Q183.4 49.8 171.2 67.5Q165 77.3 162.7 90Z","ebonite"],
  ["finish","M121.3 70.5Q121.7 51 139.8 37.6Q154.1 27.1 165.1 34Q155.4 30.1 140.3 42.8Q127.6 54.3 124.3 72.6Z","ebonite"],
  ["finish","M7.2 13.3Q41.3 12.2 67.5 11.6L62.2 14.3Q38.5 16.1 8.4 15.9Z","ebonite"],
  // The broad shoulder and the machined lip of the shank catch different light.
  line("M111.9 84Q107.5 56.9 122.6 35.7Q136.3 16.5 154.1 19.7",.35),
  wash("M120.2 58.8Q123.4 34 145.8 24.9Q159.4 20.9 167.1 29.7Q154.8 28 147.9 32.8Q128.6 39.1 120.2 58.8Z",.55),
  wash("M111.2 73.6Q114.2 72.1 118.4 74.4Q117.2 81.8 124 90.5Q115.1 88 111.2 73.6Z",.34),
  line("M158.7 101.5Q153.7 86.4 161.5 68Q167.9 51 183.7 44.6",.28),
  line("M162 103.1Q156.5 87 164.5 68.8Q172.1 52.3 187.4 46.5",.24),
  wash("M137.4 77.5Q141.5 77.2 147.4 82.7Q140.2 82.5 137.1 80.5Z",.69),
  // Only the dark mouthpiece is visible through the two cutouts.
  ["finish","M74.8 56.9Q78.2 51.4 86.3 55.8L100.4 62.5L100.4 74.6Q86.7 69.6 74.8 60.7Z","ebonite"],
  wash("M75.6 55.5Q84.4 55.2 94.4 62.8L101.2 65.6L101.2 70.6Q91.9 68.3 81.4 61Z",.55),
  ["finish","M96 10Q101.8 2.7 110.8 5.5Q115.7 6.2 117.8 9.5Q108.9 6.2 105 13.6Q102.7 15.9 96 10Z","ebonite"],
  farLigatureLugs, nearLigatureLugs, reed, ligatureBand, ligatureScrews, ligatureScrewLight,
];

// The arm thickens into the crown of the fork. The post stands in front
// of the arm; the second ear and its pivot screw show on the far side.
const octave = [
  metal(cup(286.9,99.9,11.3,3.8,19),"bar",.29),
  metal(["shape","M279.9 93.4L294.1 97Q293.1 100 294 101.5Q286.5 103.6 279.7 98.2Z"],"shaft",.28),
  toned(cup(287.4,90.8,13.1,4.0,17),.61),
  metal(["shape","M327.4 114.2Q328.7 111 333.9 112.6L351.7 117.8L353.1 123.3Q347.2 127.4 336.1 123.9L325.3 120.8Z"],"bar",.32),
  metal(["shape","M341.7 113.8L345.3 98.4Q347.3 93.5 351.5 95.4Q355.8 97.2 355.2 103.1L352.5 119.5Q346.9 121.2 341.7 117.8Z"],"shaft",.34),
  // The vent lid and tang lie flush at the top. The tang rolls into the fork.
  metal(["shape","M274.5 78Q275 74.7 280.8 75.3Q294.2 76.8 302.1 80.7L306 83.2L365.4 107Q384.3 113.8 389.2 117.1Q400.8 122.6 409.1 130.9Q435 140.6 447.5 166.2Q462.8 193.4 473.2 222.5C482.2 246.8 481.3 274.8 463.7 298.6L461.7 285.9C474.4 266.6 462.3 225.4 451.2 204.2Q447.4 198.5 445.2 201.4Q443.6 206.3 442.4 217.1Q437.8 242 418.8 266.1Q388.8 301.6 354.6 310.5L346.2 311L346.2 304.6Q372.4 295.6 395.6 270.2Q418.2 244.4 427.9 214.1Q435.2 187 424.4 176.6Q409.1 162.3 397.8 167.7L385.3 174.8Q381.2 176.2 378.3 169.6Q382 163.1 384.9 154.9Q391.7 142.5 387.9 136.5Q386.1 130.4 376.2 124.8L301.9 92.4Q296.9 94.4 288.8 91.7L274.3 87.7Z"],"guard",.36),
  wash("M275.3 77.4Q285.6 76.1 302.1 82.1L305.8 85.5L375.5 113Q388.8 118.6 395.6 124.9Q380.3 116.7 369.1 113.7L301.2 87.9Q288.1 84.3 275.3 79.6Z",.28),
  wash("M274.7 85.7Q284.9 88.8 291.4 89.2L292.7 85.2L298.8 86.7L296.8 93L285.3 90.6L274.2 87.8Z",.56),
  metal(["shape","M326.3 117.4L331.5 98.8Q333.7 92 339.1 94.7Q345.2 97 343.2 105.9L340.6 119.1Q335.7 121.9 326.3 117.4Z"],"shaft",.39),
  metal(["shape","M325.7 114.7Q331.7 117 341.3 117.8L340.3 123.7Q331.5 124.6 324.6 119.6Z"],"bar",.28),
  wash("M386 151Q391 139.3 394.7 134.1Q403 129.5 416 136.2Q401 132.4 395.1 141.7L383.4 166.5Z",.27),
  metal(cup(421,150.5,20.7,10.8,29),"bar",.37), metal(cup(421.4,148.9,18.9,8.9,29),"guard",.28),
  adjuster(391.7,163.5,2.4),
  metal(["shape","M385.9 179.4Q395.9 166 410.9 175.5Q420 181.2 424.6 193.2L420.6 196Q416 183.8 405.9 179.9Q394.3 174.9 389.5 182.3Z"],"bar",.30),
  wash("M404.7 176.8Q414.9 180.5 421.8 193.7L420.7 194.9Q415 184.8 404.7 179Z",.46),
  wash("M430.6 188.4Q436 206.7 424.1 234.8Q405.9 274.2 372.8 298.7Q408.8 275.1 430.4 230.3Q438.9 208.2 434.2 193.8Z",.43),
  wash("M447.7 201Q451.2 196 455.7 205.5Q465.9 227.1 469.9 248.1Q475.5 270.3 463.1 291.8L461.9 285.7Q470 271.2 465.3 244.1Q461.1 222.4 451.2 204.1Q449.4 201.5 447.7 201Z",.42),
  wash("M476.3 239.2Q481.2 263.6 472.3 281.1L464.5 295L464.3 290.7Q475.5 269.4 476.3 239.2Z",.24),
  wash("M438.4 167.2Q451.2 181.9 452.2 194.5Q446.4 196.2 443.9 205.8Q446.1 181.3 438.4 167.2Z",.29),
];

// ---- Down the left: the post at the top, the rods, the ball joints where they end ----
const bellBrace = [
  // The cut-out bell brace is behind the long rods. Only short sections of
  // its arms are exposed in the gap before their feet meet the bell.
  metal(["shape","M471.6 1185.5Q505 1188.4 529.8 1192.5Q553.1 1198.4 569.8 1212.2L572.1 1242.3L561.8 1242Q559.3 1226.8 551.1 1216.2Q544.3 1208.8 526.9 1203.8Q503 1198.4 469.9 1195Z"],"guard",.45),
  metal(["shape","M475 1244.6Q501 1250.8 533.3 1263.1L550 1269.2L552.9 1328.4Q541 1324.8 531.9 1326.4L517.7 1331.1L516 1320.7Q527.5 1316.5 531.6 1309.5Q534.5 1303.3 527.1 1296.3L507.4 1282.6L475.1 1271.6Z"],"guard",.44),
];

const leftRods = [
  metal(["shape","M400.8 417Q404.7 425.1 401.4 440.6L397.2 451Q393 455.4 393.3 465.1L393.4 482Q393.6 493.3 398.1 498Q411.6 516.8 406.2 538.5L404.1 684Q403.5 700.4 397.8 709.4Q391.7 723.1 399.5 740.4L398 792.6L396.1 937.9L394.3 1037.9L392 1175.5Q386.1 1183.2 379.4 1179.4L380.1 1044.2L384 948L387 800L389.2 741Q388.5 729.6 382.9 718.1Q388.1 704 391.8 692.1L393.7 537Q394.3 525.8 387.9 517.2Q379.9 508 380.3 495.4L382.4 450.5Q383.1 433.6 388.3 424Z"],"shaft",.43),
  shaft([[399.2,504.8],[395.6,680.2],[392.4,815.7],[391.1,944.8],[387,1041.8],[383,1172.4]],5.1,[[396,647],[395.8,680],[393.5,766.2],[393.2,793],[392.6,819],[390.7,947],[387.2,1030]]),
  // Fixed spring screw on the stack post, and its needle seen beside the tube.
  lever("M362.5 476.3L376.6 476.4",3.9),ball(376.9,476.3,2.1,3.3),
  metal(["shape","M371.9 478L373.3 478Q374.4 510 371.8 541.6L370.6 567.6L369.4 572.4L370.6 538.6Z"],"shaft",.23),
  // The head sits over the upright hinge. The next shaft hides the near
  // cheek on the left. The tapered support runs back to the body on the right.
  shaft([[376.3,582.7],[374.4,646],[372,720],[369.4,793.4]],12.1),
  postStem(378.2,574.4,404,576.2,8.5,cup(404,576.2,7.4,14.4,10)),
  hingeHead(377.3,574.4,9.3,10.2),
  metal(cup(370.1,575.1,5,7.0,-6),"bearing",.27),
  shaft([[369,501],[366,690],[364,877],[361,1038],[356,1177]],7,
    [[369,517],[366,648],[366,727],[364,814],[364,833],[362,926],[361,1020],[358,1140]]),
  pillar(351,1041,379,1039,7), pillar(368,1178,387,1174,7),
  metal(["shape","M358.6 413.3L383.6 411.6Q391.3 412.4 399.2 409.7L402.3 414.9L389.2 423.2L359 423.8Z"],"bar",.32),
  lever("M339 793Q363 789 382 793", 5),
  lever("M346 1042L374 1040", 5),
  shaft([[354.2,359],[353.6,375]],8.1),
  pillar(354.3,355.4,385.6,355.1,7.3),
  metal(["shape","M344.1 367.8Q346.9 363.4 351.5 363.8L382 365Q385.8 365.1 387.2 368.7Q388.3 373.3 383.1 374Q366.2 374.3 349.7 372.8Q346.2 371.9 344.1 367.8Z"],"bar",.42),
  metal(rect(367,373,378,380,1.3),"shaft"),
  shaft([[353.5,373],[353,417.3]],8.1), shaft([[373.7,375],[372.8,389.2],[371.5,417.1]],8.2,[[373.2,388.5]]),
  hinge(373.7,379.3,11.6,5.6),
  metal(["shape","M328.5 413.8L360.7 411.8L363.8 422.5L330.5 425.5Z"],"bar",.32),
  shaft([[330.7,422],[313.8,1216]],8.1),
  shaft([[385.9,769.4],[381.9,817.6],[380.4,865.1]],6,[[382.5,815.5],[380.7,849]]),
  hinge(381.8,817.8,9.3,6.7),pillar(380.4,864.8,394.7,864.7,4.7),
];

// The highest notes' cups, each with its arm; the octave pip's cup; the palm F key's cup at a slant.
const topCups = [
  // The lower arm belongs to the leftmost tube and passes behind both
  // nearer axes. The diagonal arm leaves the middle tube behind the third.
  toned(cup(424.1,500.6,27.2,29.3,-7),.67), metal(cup(415.2,500.7,24,28.7,-6),"cup",.45),
  metal(["shape","M327.4 495.4Q342.3 496.3 357.1 496L386.7 497.2L418.4 496.8Q426.8 496.4 431.9 500Q432.8 503.4 428.1 505Q421.2 506.5 415.7 505.5L361.2 503L328 501.9Z"],"bar",.39),
  hinge(329,498.3,15.2,8.0),
  shaft([[344.8,421],[330.1,1218]],8.2),
  toned(cup(438.2,411.7,27.2,27.3,-9),.48), metal(cup(445.6,409.8,24.8,27.5,-8),"cup",.48),
  metal(["shape","M343.9 432.9L365.4 432Q397.2 421 431 407Q446 400.7 455.1 400.1Q459.4 400.3 456.3 403.9Q448.3 412.1 431.3 417.6L382.3 436.8Q370 441.7 362.2 440L344 440.2Z"],"bar",.43),
  hinge(344.3,436.6,12.9,7.1),
  shaft([[360.8,419.4],[358.9,516],[351.5,1215.6]],9.2),
  toned(cup(400.3,451.6,12.1,15,-9),.48), metal(cup(398.7,452.7,9.8,13.3,-7),"cup",.37), metal(cup(397.2,452.3,7.5,11.4,-7),"bar",.29),
  metal(["shape","M359.1 448.9L382.4 448.6Q391.2 446.1 398.9 448.9Q402.2 452.9 399 457.5L385.8 456.9L379 455.3L359.7 456.3Z"],"bar",.39), hinge(361.5,453.3,12,8),
  metal(["shape","M355.8 412L383.1 410.7Q393.3 410.5 397.9 408.7L402 410.5L402.7 416.3L373.8 426.5L360.1 426.2Z"],"bar",.35),
  metal(cup(330.4,418.8,7.9,9.1),"bearing",.35),metal(cup(343.3,419,8.1,9.2),"bearing",.35),
  metal(cup(359.7,418.8,10.6,9.1),"bearing",.37),
  wash("M361.3 411Q365.1 415.7 362.8 423.5Q365.4 422 366.3 417.9Q366.4 413.9 364.2 412Z",.47),
  metal(["shape","M369.4 503.5L373.4 503.3L373.7 509.3L369.4 510.7Z"],"shaft",.26),
  metal(["shape","M367.1 509.1L373 508.4L380.8 509.2L380.9 515L373.5 515.5L373.2 519.2L370.2 520.7L367.1 519.1Z"],"bar",.28),
  metal(["shape","M365.3 526.3L379.6 523.8L384.7 522.6L383.6 541L374.2 539.1L366.1 537.4Z"],"bar",.33),
  toned(cup(445.5,649,26.2,25.9,-5),.51),metal(cup(450,646.2,23.2,25.8,-5),"cup",.45),
  metal(["shape","M366.1 640.6L426.2 642.3L448.8 642.9Q459 643.2 463.8 647.2Q458 651.4 447.3 650.3L366.1 648.1Z"],"bar",.4),
  toned(cup(462.6,462,15.7,29.8,-8),.64),metal(cup(469.3,460.7,10.8,28.8,-8),"shaft",.48),
  metal(cup(473,460.2,7.8,26.4,-7),"cup",.36),
];

// The left hand's stack: its cups and their arms, the 3rd finger's arm, the G sharp cup and the one under it.
const upperStack = [
  [[374.4,645,14.2,7.1],[372,721,14.5,7.4],[368,832,11.2,8],[352,880,11.5,8],[361,926,11.4,8],[346,1022,12,8],[358,1140,11.5,8]].map(p=>hinge(...p)),
  toned(cup(437.2,724.3,35.6,36.1,-8),.48),metal(cup(444.3,723.6,33,35.9,-8),"cup",.5),
  metal(["shape","M366.9 717.7L409 718L425.8 718Q431.9 718.8 437.3 722.3Q432.8 726.1 424.1 726.2L365.4 726.1Z"],"bar",.43),
  toned(cup(438.3,815.3,33,36.2,-4),.48),metal(cup(443.8,815.8,32.2,36.1,-3),"cup",.45),
  metal(["shape","M375.4 813.9L390.6 814.7L449 815.3Q455.4 816 456.8 819.5L453.9 822.1L389.5 821.4L374.5 821.6Z"],"bar",.4),
  metal(["shape","M365.4 827.5L428 828.8L447.5 827.9L458.8 828.8L458.5 836.5L446.7 837L433.4 835L366.5 835.1Z"],"bar",.4),
  [[373.3,680.8,15.2],[370.3,768.5,15.1],[393,679.6,10.6],[392.8,767.2,10.6]].map(([x,y,w])=>hinge(x,y,w,6.5)),
  pillar(368,795,399,795,8.1),
  metal(["shape","M342 878.7L349 874.7L461.3 873.7Q475.2 875.1 483.2 872.7L496.4 871.7L496.8 881.9L482.5 882.4L476 880.9L350 883.7Z"],"bar",.44),
  pad(448, 927, 37), keyArm([362, 927], [476, 927], 10),
  pillar(371,945,397.5,943,7.7),
  pad(437, 1020, 35, 46), keyArm([345, 1023], [470, 1023], 8),
  shaft([[477.6,970.8],[477.3,1034.1],[476.9,1089.1]],9.4),
  shaft([[408.4,1057.2],[409.4,1092]],7),
  hinge(408.5,1058.6,9.5,4.8), hinge(409.4,1092.2,8.7,4.6),
  pillar(476.9,1089.3,445.8,1083.9,8.5),
  metal(["shape","M472.2 1076.4Q477 1077.5 482.4 1075.8L482.7 1080.1Q477.5 1082.6 471.8 1080.5Z"],"bar",.27),
  metal(["shape","M388.4 1068.3Q392 1064.7 398.7 1065.8L473.1 1066.5L488.2 1068.2L489 1075.4Q484 1078.9 474.4 1077.9L396 1075.9L387.2 1074.5Z"],"bar",.41),
  metal(["shape","M356.2 1081.3L364.3 1078.2L414.6 1081L425.6 1079.3L432.9 1083.9L430 1087.9Q420.1 1090.9 410.5 1088.3L358.8 1087.1Z"],"bar",.4),
  pad(446, 1139, 44), keyArm([355, 1140], [468, 1139.5], 8),
  ball(350,1040,8.2), ball(370,1040,6.9), ball(368,1178,8),
];

// The palm keys: the F key's arm all the way down from its cup, the hinges, D's arm and touch (behind), then
// E flat's and F's touches. The front F key's touch.
const palm = [
  metal(cup(462.6,511.9,5.3,8.2),"bearing",.41),
  metal(["shape","M463.2 507.1L479.2 506.5Q486.7 505.8 487 511.1Q488.1 517.3 481.8 518.1L464.6 517.7Q461.5 514.1 463.2 507.1Z"],"bar",.42),
  // Foreshortened mounting saddle. The cross-pin sits in a small ear at
  // each end. The offset return behind it rises and bends into the rocker.
  metal(["shape","M423.9 579.8Q429.8 572.4 441.7 568.5Q451.2 565.7 459.5 568.3Q466.8 572 470.3 577.5L475.6 582.8Q471.4 591.3 461.4 595.3Q448.1 601.5 427.2 591.5Q423.2 587.2 423.9 579.8Z"],"guard",.35),
  wash("M425.8 586.8Q438.6 593.6 453.1 591.8L461.7 590.1L461.1 595Q449.4 599.4 432 592.8Z",.30),
  metal(["shape","M451.2 569.1L451.9 553.8Q452.6 544.9 459 543.8L477.4 544.2L478.2 552.2L463.6 551.3Q458.9 551.6 458.3 557.5L457.6 569Z"],"bar",.32),
  metal(cup(433.4,582.7,6,7.1,8),"bearing",.30),
  metal(["shape","M436.4 578.1L463.8 577.2L470.8 573.9L472.5 575.2L472.3 587.4L468.6 590.1L463.3 586.8L436.4 587.4Z"],"bar",.32),
  metal(cup(441.3,583.1,6.6,7.2,4),"bearing",.33),adjuster(438.2,583.4,3.8,4.0),
  // Each folded wing carries its own upturned paddle. From the front the
  // narrow edges cross; the three free ends are separated in the side view.
  metal(["shape","M485 694.8C506.5 709.2 535.6 718.1 561.8 725.5Q565.1 724.2 568.5 729.4C577 745.9 583.6 777.7 578.4 790.6Q573.5 799.5 567.1 794.1C561.1 787.2 560.4 773.2 558.6 759.2Q553.8 757.4 548.1 750Q536.8 736.2 519.1 738.6Q502 738.1 489.4 753.7L480.9 750.6Z"],"guard",.38),
  wash("M486.8 700.4Q501.2 707 508.2 713.7Q516.2 728.2 509.5 739.9L489.6 753L484 750Z",.46),
  wash("M559.6 726.5C566 733 575.7 754.8 578.2 774.9Q576.5 747.5 566.8 729.1Q563.9 724.5 559.6 726.5Z",.43),
  metal(["shape","M495.9 639.4Q503.5 653.2 518.1 659.1Q528.3 663 534.5 664.5Q540.3 664.4 543.8 671.9C552.3 687.4 560.6 717.7 558.8 730.3Q557.7 741.4 552.2 737Q547.4 733.2 544.6 717.6L538.6 687Q535.3 683.9 532.7 687.6C529.2 690.8 530.1 701.2 525.8 706.4L520.5 707.7Q518 684.4 508.3 671.9L498.6 675.4Z"],"guard",.36),
  wash("M499 648.5Q504.5 656.5 518.2 661.6L533.8 667.3L535.7 670Q515.1 664.8 500.4 657.2Z",.32),
  wash("M535.2 666.1Q543.1 666.7 551.1 694.6Q557.1 714.4 557.5 729.7Q554.6 711.3 548.1 693.7Z",.40),
  toned(["shape","M514.8 697.3Q517.4 696 520.7 696.3L522 706.2L516.5 708.3Z",.17],.71),
  metal(["shape","M472.2 445.9Q480.2 450.9 484.3 470.6Q491.5 498.7 492.7 539.7Q494.4 588.7 502.9 608.9C514.1 629.2 516.4 647.5 507.7 673.6C498.2 697.4 494.8 717.9 503.5 734.4Q516.6 757.8 541.2 764.2Q546.1 763.6 549.5 771.8C558.2 789.5 563.9 819.1 559.4 834Q555.3 844.1 550.1 835.2C545.9 825.1 546.8 807.7 544 799.9Q539.1 800.1 534.5 795.2C523.6 779.2 512.1 764.5 498.5 763.8Q490.5 763.3 485.7 774L478.3 772Q483.6 757.8 490.7 748.5L486.2 737.3Q481 726.1 485.6 696L501.1 658Q506.4 634.1 496.4 615.9Q485.4 597.7 483.6 554.9Q480.9 477.5 472.3 464.5Z"],"guard",.38),
  wash("M499.8 609Q512.4 629 507.8 652.5C505 673 490.5 702.8 494.1 720.7Q496 747.9 527.5 762.1Q515.3 753.9 506.5 738Q493.7 714.5 506 681.4C517.7 651 516 634.5 503.8 610Z",.32),
  wash("M481.3 771.6Q489.1 754.4 499.1 755.1Q509.1 755.1 516.5 771.8Q504.2 762.5 498.8 763.4Q490.7 762.8 485.8 773Z",.43),
  wash("M540.8 766.2Q548.5 768.9 554.6 792L558.5 822.1Q552.1 791.2 545.7 783.3Z",.39),
  metal(cup(484.4,549.1,3.8,4.6,-12),"bearing",.29),
  metal(cup(484.2,549.2,2.1,3,-12),"shaft",.24),
  // The front F spatula sweeps from the hinge over the upper cup. Its
  // concave lip and neck are one continuous piece in the front photograph.
  toned(loop([[482,544],[488,545],[488,568],[491,591],[499,612],[503,630],[503,648],[498,672],[483,691],[463,703],[445,705],[435,698],[437,685],[443,676],[457,672],[473,667],[483,652],[485,638],[482,614],[475,590],[474,568]],.38),.09),
  wash("M446 678Q454 674 462 675Q447 681 445 703Q436 702 438 691Z",.58),
  wash("M479 551Q478 580 489 607Q503 636 490 660Q493 639 485 616Q473 588 475 565Z",.28),
  wash("M542 674Q554 692 558 726Q551 714 547 695Z", .32),
  wash("M544 772Q556 787 559 825Q551 811 549 794Z", .32),
];

const leftPearls = [
  // The upper two pearls have small sockets visible along their rims.
  // The two parallel metal arms crossing the A cup belong to the keywork below.
  metal(["shape","M465 751.5L469.6 751.7L470.1 770.8L465.7 773.2Z"],"shaft",.28),
  metal(["shape","M475.3 752.4L478.2 751.4L478.1 767.4L475.6 767.4Z"],"shaft",.25),
  metal(["shape","M458 788.3Q467.3 786.1 480.2 792.6L483.1 802Q483.1 804.2 484.4 806.8L487 810L462.9 815.3L455.4 806.4Z"],"guard",0),
  button(471, 736, 22), button(477.9, 781.6, 17.4), button(477.8, 829, 23.2), button(508, 876, 22)];

// The left pinky's table: G sharp's arm from the body and its lever down, the touches, the rollers; the arm
// under it and the rods down to the bell keys.
const bellKeyShafts = [
  shaft([[494.3,975.9],[495.4,1100],[496.9,1254],[497.7,1340.1]],12.1),
  shaft([[507.4,975.1],[509.2,1130],[511.1,1270],[512.1,1387]],10.7),
  shaft([[520.6,971.3],[524,1140],[526.3,1284],[528.5,1391.5]],11.4),
  metal(["shape","M506.6 1376.3L516.3 1376.2L517 1385.6Q518.2 1390.8 524.6 1392.4L523 1399Q509.5 1398.2 507.1 1389.6Z"],"bar",.36),
  metal(["shape","M491.6 1337.6Q498.2 1340.9 504.4 1337.4Q504.5 1346.7 500.9 1353.1L494.5 1379.7Q490.3 1398.3 500.2 1416.4L522.1 1455.6L517.1 1464.7Q503.8 1440 492.3 1421.6Q480.9 1403.9 484.5 1384.3L490.1 1355.8Z"],"guard",.38),
  wash("M492.6 1350.5Q497.8 1347.5 501.8 1342.7L499.4 1355.4L492.3 1379.6Q489.1 1391.3 492.3 1403.6Q485.8 1393.4 489 1381.5Z",.38),
];

const table = [
  lever("M475.5 969.7L523.8 966.5",8),
  metal(cup(523.1,969.5,9.1,9.4,-5),"bearing",.35),
  metal(cup(507.8,969.7,8.9,9.5,-5),"bearing",.34),
  metal(["shape","M487.4 962.1Q494.9 958.9 499.8 963.7Q504.5 970.2 499.7 976.3L495.7 981.4Q491.9 983.6 486.6 978.8Z"],"shaft",.32),
  metal(cup(486.5,970.5,8,10.1,-8),"bearing",.34),
  metal(cup(477.3,970.9,9.6,10.5,-5),"bearing",.36),
  wash("M478.5 961.7Q486.7 964.8 484.5 974.6Q483.2 979.3 480 980.2Q487.9 979.2 487.5 970.6Q487.2 962.7 478.5 961.7Z",.42),
  metal(["shape","M514.8 980.6L526.9 978.8L531 984.3L531.2 989.9L523.3 994L514.2 990.3Z"],"bar",.33),
  // The G-sharp rocker wraps around the post heads into its curved touch.
  metal(["shape","M478 1027L478 990Q478 985 483 984Q492 981 497 974Q503 961 514 956L520 950L521 935Q522 931 516 932L497 932L497 919Q515 919 537 923L536 946Q537 952 532 956Q510 966 506 979Q502 987 499 990Q486 1003 486 1026Q484 1031 478 1027Z"],"guard"),
  metal(cup(493.6,925.5,5.6,12.6,2),"shaft",.33),metal(cup(497.9,925.7,3.6,10.9,3),"bearing",.28), wash("M484 1025Q484 1003 502 983Q509 966 529 955Q514 967 511 976Q506 987 499 995Z",.29),
  metal(["shape","M535.8 1008.1Q543.3 1005.9 553.3 1002.8L584.2 982.4L590.3 980.6L591.8 1004.9L591.5 1019.6Q574.3 1040.3 552.2 1043.3Q543.5 1044.4 538.8 1035.6Q534.8 1026.5 535.8 1008.1Z"],"guard"),
  metal(["shape","M551 951Q563 942 570 927L575 921Q585 919 589 929Q595 949 596 980L595 997Q592 1003 590 997L584 977Q577 972 570 976L560 979Q555 979 556 972Z"],"guard"),
  wash("M576.4 922.5Q589.9 917.2 592.1 949L595.3 987.6Q594.7 995.1 591.1 996.3L585.1 948.1Q583.4 926.7 576.4 922.5Z",.37),
  wash("M534.8 1013.4Q545.1 1013.7 553.8 1008.3L584.1 985.1L586.1 989.6Q568 1014.7 540.7 1023.9Z",.24),
  metal(rounded([[535,950],[549,949],[553,982],[542,995],[535,998],[533,987]],3),"guard",.38),
  wash("M535.8 952.3Q538 949.9 540.5 950.9L541.7 986.7L536.5 993.7Z",.32),
  metal(["shape","M546.2 998.1L550.7 996.7L554.8 1005.2L551 1008.8L546.4 1007.4Z"],"bearing",.37),
  keyRoller([552.8,954.5],[555.7,970.4],5.1),
  keyRoller([560.8,950.7],[564.2,967.3],11.2),
  keyRoller([550.9,1002.2],[580.2,981.7],13.8),
  metal(["shape","M532.5 998.4L541.3 997.9L542.2 1018.6L536.3 1019.6L532 1015.4Z"],"shaft",.35),
  adjuster(539,1009.5,3.4),
  metal(["shape","M499.4 997.2Q509.3 995 517.3 995.9L542.4 995.1Q547.4 995.2 549.9 999.4Q547.3 1002.7 542.3 1003.1L520.2 1003.1Q511 1005.1 499 1003.3Z"],"bar"),
  wash("M500.6 1000.7Q520.1 1001.8 545.8 999.4L542.5 1002.8L521.1 1003.1L502.5 1004Z",.39),
  metal(["shape","M486 1018Q501 1020 514 1018L549 1017L553 1021L549 1025L520 1025L514 1028L502 1025L486 1026Z"],"bar"),
  wash("M487.3 1023.2L514 1023.7L550.8 1020.3L548.8 1024.5L518.3 1026.6L508.6 1025.7L486.8 1026.7Z",.34),
  toned(cup(555.5,925.7,26.8,15.9,-58),.37),
  metal(cup(558.2,924.3,25.9,14.4,-58),"guard",.41),
  wash("M544 943.7Q540.3 939.7 544.6 926.2Q550.4 911.8 563.1 904.2Q550.3 915.1 547.1 927Q544 936.5 545.2 941.8Z",.22),
];

// The bell's rim, over the top of the bell and the table's corner: its bead, the bore inside.
const rim = [
  metal(cup(708.7,1139.3,187,92,31),"bar",.56),
  ["finish",cup(708.7,1139.3,184.6,90.5,31)[1],"flare"],
];

// A narrow reflection on the rolled front lip follows the same ellipse as
// the rim, so its ends stay on the brass even in the enlarged gallery view.
const lipArc = (rx, ry) => Array.from({length: 17}, (_, i) => {
  const t = (14 + i * 8.6) * Math.PI / 180;
  return [708.7 + rx * Math.cos(t), 1139.3 + ry * Math.sin(t)];
});
const rolledLip = wash(turned(between(lipArc(185.8,91.1), lipArc(183.6,88.8))[1],31,[708.7,1139.3]),.30);

// This fixed foot sits behind the overlapping upper cup and its lower rim.
// The bell-key shafts pass in front of the projecting stem.
const lowerStackMount = [
  shaft([[484.5,1183],[485,1318],[485.4,1431],[487.2,1571],[489.2,1768]],6.5),
  postStem(504.3,1200.4,469.5,1199.8,11.1,cup(469.5,1199.8,11.2,20.9,10)),
];

// The right hand's stack: the cups, their arms from the right, the pearls.
const lowerStack = [
  shaft([[351.8,1216.7],[350.4,1305],[346.9,1407.4]],8.5),
  // Upper and lower posts on the lower stack are separate from the
  // parallel rods of the bell keys. Their soldering feet show between cups.
  pillar(483.5,1319.1,465.1,1319.2,6.6),
  pillar(485.4,1430.1,455,1420.2,8.5,cup(455,1420.2,16.9,23.0,-17)),
  pillar(486.5,1571.7,461.1,1566.1,8.7,cup(461.1,1566.1,13.4,20.6,-16)),
  metal(["shape","M480.2 1215.9Q484.8 1213.8 489.4 1215L490.3 1267.9L480.4 1268.2Z"],"shaft",.30),
  metal(["shape","M480.6 1348.2Q485 1346.6 490 1348.1L490.7 1373.4Q485.4 1375.4 480.7 1373.6Z"],"shaft",.30),
  metal(["shape","M482.6 1502.3Q488 1500.8 492.7 1502.2L491.8 1521Q488.1 1523.5 482.6 1521.3Z"],"shaft",.30),
  metal(["shape","M483.7 1635.1Q488.3 1633.8 492.9 1635.1L493 1658.2Q488.4 1660.4 483.6 1658.8Z"],"shaft",.30),
  // The pearls are mounted on the near rims of F and D. The straight
  // arms from the hinge end on the lids. Reflections also cross these lids.
  toned(cup(427.6,1261.2,47.8,49.5,2),.49),metal(cup(432.4,1258.1,44.1,48.1,3),"cup",.46),
  metal(["shape","M489.3 1250.8L449.6 1254.3L426.2 1255.3Q419 1256.5 416.5 1260Q423.2 1263.4 435.9 1263L482.6 1260L490.1 1261.2Z"],"bar",.42),
  metal(["shape","M341.6 1195.5Q370.1 1193.5 393 1194.4L439.2 1197.7L443.7 1202L440.2 1206L397.5 1201.5L343.2 1203.6Z"],"bar",.4),
  wash("M419.4 1154.7Q421.1 1147 427.5 1147.2Q433.5 1148 434.3 1156.4Q435 1161.7 431.5 1163.4L432.8 1178.9L428.9 1176.8L426.2 1164Q418.9 1162.3 419.4 1154.7Z",.32),
  wash("M425.4 1157.4Q426.3 1152.2 431.6 1152.8Q436.1 1154.1 435.9 1159.7Q435.3 1164.8 429.5 1164.8Q425 1163.7 425.4 1157.4Z",.46),
  shaft([[448.7,1163],[448.2,1238.5]],11.4),
  adjuster(448.4,1162.5,7.8,8.3), adjuster(448.1,1204.3,7.6,7.9),
  metal(["shape","M420.3 1226Q425.9 1223.2 433.3 1224.2L452.7 1224.4L489 1221.7L489.6 1229.3L452.3 1232.2Q432.4 1234.3 417.9 1229.1Z"],"bar",.42),
  metal(["shape","M441.3 1225.4L442.8 1217.2L453.9 1217.6L456.8 1224.7L451.9 1226Z"],"bearing",.28),
  hinge(448.1,1237.8,10.1,5.7), hinge(438.6,1234.9,5.5,4.8),
  toned(cup(426.7,1359.4,49.6,52.3,-4),.52),metal(cup(432.2,1359.7,47.6,51.4,-5),"cup",.48),
  // The F pearl is attached by its bezel below the cup. A dark patch
  // reflected on the lid moves between photographs of the same key.
  wash("M419.2 1354.2Q417.4 1345 422.8 1344.2L438.2 1342Q441 1338.2 447.3 1340.3Q450.3 1341.6 449.8 1345Q448.4 1348.8 444 1348L438.5 1345.4L429.2 1346.6Q426.2 1347.7 428.8 1355.8L420.3 1358.4Z",.16),
  metal(["shape","M490 1355L473.1 1356.7Q454.4 1353.4 439 1358.3L417.8 1362.9Q413.7 1364.6 415.2 1366.5Q422.9 1370.1 436.1 1368.7L477.4 1365.2L490.6 1365.2L490.2 1355.2Z"],"bar",.40),
  toned(cup(429.8,1512.8,54.1,55.8,4),.52),metal(cup(434.5,1510.6,51.9,54.4,4),"cup",.48),
  metal(["shape","M490.8 1506.2L469.1 1507.6Q461.1 1506.2 456.4 1509.2L452.8 1512.9Q456 1516.9 465 1516.6L491.4 1513.9Z"],"bar",.4),
  toned(cup(422.5,1650.7,53.8,58.4,3),.55),metal(cup(427.7,1651.8,50.2,57.7,4),"cup",.48),
  metal(["shape","M491.6 1640.4Q474.1 1641.9 461.6 1641.4Q430.5 1641.7 413.2 1643.3Q405.4 1644.8 403.7 1647.8Q411.6 1651.2 422.4 1650.8L492.3 1649.2Z"],"bar",.41),
  button(412,1416,22), button(423,1516,23.5), button(401,1604,23),
];

// The side keys (E's arm curled over the top), the two F sharp keys, their rods and joints.
const side = [
  // The two side cranks sweep back from the paddles to adjacent hinge
  // tubes. Their heels and the support of the lower shaft show in the gaps.
  metal(["shape","M329.3 1251.2L338.4 1249.2L337 1292Q337.1 1311.5 327.3 1318.6L310.6 1326.3L302.2 1327L302.1 1319.4Q314.8 1317.7 319.9 1308.8Q326.9 1298.7 327.1 1283.5Z"],"guard",.44),
  metal(["shape","M345.8 1248.4L354.2 1248.5L351.3 1343.6Q350.6 1365.1 336.1 1377.6Q325 1387 304.6 1390.1L300 1387.9L300.9 1380.1Q320.6 1376 329.1 1365.6Q340.6 1350.7 341.6 1336.1Z"],"guard",.44),
  shaft([[330.7,1218],[330.2,1251.7]],8.1),
  metal(["shape","M327.4 1228.1L334.8 1227.4L334.5 1243.2L326.8 1243.6Z"],"shaft",.28),
  pillar(316.9,1334.7,360,1336.1,6.6),
  shaft([[314.3,1220.1],[311.7,1345],[309.7,1516.7],[308.3,1530.3]],9.4,[[311.6,1347.1],[309.7,1508.3]]),
  shaft([[328.4,1261],[326.8,1381],[326.1,1449.7]],6.5,[[326.2,1420.4],[326.2,1436.6]]),
  metal(["shape","M292.9 1166.3Q296.9 1163.4 302.6 1163.8L336.9 1166.8L343 1170.9L336.6 1174L300.9 1172.3Z"],"bar",.38),
  metal(["shape","M277.5 1241Q286.4 1231 290 1203Q290.3 1186.2 298.2 1177.4Q304.5 1170.8 314.5 1174.3L325.3 1177.2L324.8 1181.3L313.8 1180.9Q304.8 1180.7 302.8 1189.4L300.7 1215.8Q300.2 1235.2 307 1243.9L316.3 1254L316 1263.7L305.8 1271.6L296.2 1257Z"],"guard",.45),
  metal(["shape","M302.8 1315.3L310.4 1318.1L309 1326.3L302.6 1327.4Z"],"bar",.31),
  metal(["shape","M300.4 1377L310.3 1379.9L309.6 1388.8L299.6 1390Z"],"bar",.31),
  // The two rows have adjoining rounded heads. Their short journals go
  // behind the nearer cheek. The broad stems project on the body side.
  postStem(350.5,1217.3,388.4,1214.4,10.1,cup(388.4,1214.4,6.6,15.5,12)),
  postStem(350,1251,375.6,1249.5,8.8,cup(375.6,1249.5,5.7,12.0,12)),
  metal(["shape","M342.8 1225.8Q350 1226.6 358.9 1225.4L359.6 1236.8Q351.4 1238.5 343.6 1237.2Z"],"shaft",.25),
  metal(["shape","M345.8 1237.6Q351.5 1238.4 355.8 1237.7L355.3 1244.1L345.3 1244.3Z"],"shaft",.22),
  hingeHead(350.4,1217.5,10.3,10.25), hingeHead(350.1,1251.3,10.0,10.0),
  hingeJournal(343.6,1217.5,6.8), hingeJournal(342.3,1251.5,6.3),
  hingeHead(316.5,1215.6,10.9,9.7),
  hingeHead(332.7,1219,11.9,9.9), hingeHead(332.2,1252.7,11.0,9.6),
  hinge(313.6,1348,10.3,6.3),
  // The spring is a slender straight needle. Its screw head is set into
  // the lower post; the bright lengthwise member outside it is the shaft.
  metal(["shape","M323.3 1388.8L324.7 1388.1L323.3 1420.8L322.1 1421.7Z"],"shaft",.23),
  lever("M322.4 1421L331.1 1422.3",2.5),ball(331.7,1422.2,1.8,2.4),
  metal(["shape","M320.9 1433.1L328.5 1431.1L347.8 1440.9L352.5 1442.1L352.5 1447.6Q343.1 1445.6 334.7 1441.6L322.1 1438.1Z"],"bar",.4),
  pillar(329.4,1454.8,352.8,1453.6,5.7),
  metal(loop([[273, 1241], [283, 1238], [296, 1242], [305, 1252], [308, 1275], [308, 1298], [303, 1306], [291, 1306], [286, 1295], [284, 1270], [280, 1252]], 0.4),"guard"),
  metal(["shape","M285.8 1311.5Q288.4 1308.2 294.2 1308.5Q302.4 1308.8 307.1 1314.8L306.4 1366.7Q305.2 1372.4 294.8 1371.2Q286.5 1370.6 285.3 1367.6Z"],"shaft",.36),
  metal(["shape","M284.2 1378.2Q286.7 1374.7 293 1374.8Q302 1375.8 306.5 1381.6L305.1 1434.4Q301.7 1440.8 291.3 1438.4Q285.8 1437.4 284.2 1434.5Z"],"shaft",.36),
  // The high-F-sharp paddle's connecting stem is exposed between the
  // two F-sharp touches and turns onto the lower rocker.
  metal(["shape","M354.7 1486.1L362.6 1486.4L362 1509.9Q361.8 1517.3 358.7 1524.4L353.7 1526.2L350.8 1523.7Q355.8 1508.9 354.7 1486.1Z"],"shaft",.34),
  metal(rounded([[342, 1396], [365, 1396], [361, 1498], [338, 1498]], 7),"guard"),
  metal(["shape", "M301 1509L306 1507L357 1520L357 1528L301 1517Z"],"guard"),
  pillar(308,1532,352.5,1527.3,7.9),
  metal(loop([[339, 1523], [350, 1520], [362, 1524], [365, 1540], [367, 1556], [362, 1572], [356, 1588], [346, 1592], [338, 1588], [337, 1560], [337, 1540]], 0.4),"guard"),
  pillar(288.9,1599.5,348.6,1598.3,9.1),
  metal(["shape","M337.7 1525.3Q343 1521 353.3 1522.2L360.1 1525.3L356.7 1531.4L345.3 1528.9L338.3 1530.4Z"],"bar",.38),
  wash("M360.1 1401Q365.2 1406 362.3 1424.4L359.8 1494.2L355.6 1496.6Q358 1484.1 357.9 1463.5Z",.22),
  wash("M357.3 1525.8Q354.7 1537.8 364.2 1553.3L363.9 1562.5Q355.8 1570.8 350.2 1583.6Q349.9 1576 358 1564.1Q361.9 1558.3 356 1547.9Z",.26),
  wash("M303.7 1254.3Q310 1270.3 306.6 1298.7Q304.9 1304.8 299.8 1305.9Q303.6 1291.6 302.6 1270.9Q300.7 1257.7 294.6 1247.2Z",.29),
  wash("M299 1313L305 1312V1366L299 1368Z", .32),
  wash("M299 1381L304 1380L303 1434L298 1435Z", .32),
];

// The right pinky's keys: their rods, the two touches and the rollers between.
const pinky = [
  shaft([[287.9,1605.7],[287.1,1707],[286.4,1812.7]],10,[[287.7,1621.7],[287.6,1662.5],[286.6,1772.4],[286.4,1801.7]]),
  shaft([[299.6,1613.9],[299.4,1707.1],[298.6,1799.8]],7.3,[[299.1,1716.7],[298.7,1773.4]]),
  metal(["shape","M285.8 1618.4L301.9 1618.7L313.4 1628.7L310.3 1636.2L285 1625.4L277.3 1624.1L276 1620.7Z"],"bar",.4),
  metal(["shape","M281.5 1651.6L297.2 1653.2L307 1660.4L308.1 1667.2L283.8 1662.7L275.1 1658.2Z"],"bar",.4),
  metal(["shape","M313.3 1704L315.2 1703.2L314.6 1728.6L313.3 1730.1Z"],"shaft",.23),
  lever("M300.1 1727.7L315.6 1727.7",2.8),ball(315.9,1727.7,1.9,2.5),
  // The raised front lips overlap the black rollers. Their bearings are
  // recessed into the edges of the two castings.
  metal(["shape","M284.8 1626.7Q293.6 1611.1 311.3 1612.9C333.5 1614.3 352.5 1636.3 350.8 1656.9L349.1 1665.8L344.6 1668.7L339.3 1664.8L302.6 1646.1L289.8 1642.9Z"],"shaft",.35),
  metal(["shape","M284.6 1652Q309.7 1662 347.4 1671.8L348.6 1674.8C345.4 1693.9 331.6 1706.1 314.6 1706.7Q289 1702 279.8 1677Z"],"shaft",.34),
  keyRoller([300.3,1642.5],[337,1660.8],10.9),
  keyRoller([296.7,1661.4],[335.8,1678.8],12.2),
  metal(["shape","M284.2 1625.1C292.8 1613.1 307.1 1611.2 321.1 1617.5C339.7 1625.6 348.2 1639.7 347 1653.2Q347.1 1660.1 344.5 1667.5Q341.9 1669.5 337.6 1667L338.4 1655.3Q321.6 1642.4 301 1637.2Q300.1 1637.2 299.8 1638.9L298.3 1647.8Q290.3 1647.1 289.4 1642.6L284.5 1631.4L278.6 1631Q275.1 1629.5 276.2 1624.2Q278.4 1621.1 284.2 1625.1Z"],"guard",.39),
  metal(["shape","M278.8 1656.8Q280.8 1652.9 284.4 1654.2Q289.8 1655.4 294.2 1651.8L299.3 1654.9L295.8 1666.2Q313.9 1676.7 334.8 1682.2Q336.2 1681.6 336.4 1680.4L339.1 1671.5L345.3 1673.4C342.6 1691.7 328.9 1705.5 314 1705.7C298.4 1705.1 283.8 1688.6 279.7 1674.5Q276.8 1663.8 278.8 1656.8Z"],"guard",.40),
  wash("M287 1623.8Q298.5 1610.7 314.1 1615.9C328.4 1621.2 341.4 1631.3 346.2 1642.8Q340.5 1625.5 319.9 1617.2Q300.9 1609.8 287 1623.8Z",.32),
  wash("M282.4 1678.6C292.2 1697.4 307.6 1706.8 321.7 1702.3C332.2 1699.4 339.6 1690.7 342.9 1681.3Q337 1700 322.1 1704.7Q298.2 1711.3 282.4 1678.6Z",.22),
];

// E flat's cup, edge on, behind the body's edge.
const eFlatCup = [
  metal(["shape","M311.4 1702.2Q327.1 1704.3 353.3 1698.8L356.8 1729.5Q344.4 1721.6 332.9 1719.4Q335.9 1730.6 337.9 1744.8C342 1770 342.8 1801.4 344 1833.2Q348.3 1857.2 341.6 1870.9Q333.2 1874.4 332.1 1865.6C337 1834.9 333.9 1783.5 332.9 1763.1Q331.7 1732.2 311.4 1702.2Z"],"guard",.36),
  wash("M313.4 1703.6Q326 1707.1 352.7 1702L353 1726.4Q340.9 1719.8 332.3 1718.8Q338.1 1740.3 337.8 1753.3L334.1 1768Q332.6 1730.6 313.4 1703.6Z",.27),
  wash("M312.9 1703.2Q328.4 1709.8 352.8 1724.7L352.5 1730.1L332.6 1720Q324.6 1721.8 320.6 1716.6Z",.39),
  // Only the edge of the pad and cup shows between the strap and the body.
  metal(["shape","M354.7 1722.9C344.4 1732.8 337 1754.5 337.3 1780.8C337.9 1807.2 347.6 1829.4 359.2 1838.1L365.4 1829.8C353.9 1794 351.6 1750.5 358.6 1728.4Z"],"cup",.31),
  wash("M353.6 1728.6C343.2 1739.1 336.9 1762.7 337.9 1782.4C338.8 1801.3 346.2 1825.4 356 1836L359.7 1828.7C352.4 1808.7 350 1750.7 356.5 1731Z",.49),
  wash("M353.8 1730.6C343.2 1742.9 339.4 1762.9 340.1 1781Q341.5 1817.5 357.1 1833.2C348.2 1806.4 347.4 1755.8 353.8 1730.6Z",.56),
  metal(["shape","M354.1 1723.4C342.2 1736.8 337.6 1755.5 338.3 1777.8Q338.1 1817.6 345.3 1841.2L342 1856.6Q333.9 1823.8 332.7 1791.4C330.4 1764.3 338.2 1738.8 352.1 1724.1Z"],"guard",.32),
];

function feltStop(x, y, rx, ry, angle) {
  const local = d => turned(d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_,u,v) =>
    (x+Number(u)*rx).toFixed(2)+" "+(y+Number(v)*ry).toFixed(2)),angle,[x,y]);
  return [
    metal(cup(x,y,rx,ry,angle),"guard",.42),
    toned(cup(x+.45,y+.6,.63*rx,.69*ry,angle),.47),
    metal(cup(x+.7,y+.6,.54*rx,.61*ry,angle),"bearing",.33),
    toned(["shape",local("M-.43 -.22Q-.27 -.51 .00 -.39Q.23 -.25 .21 .07Q.21 .36 -.03 .48Q-.29 .56 -.44 .21Z"),.21],.82),
    metal(["shape",local("M.43 -.52L.55 -.35L.1 -.09L-.02 -.2Z")],"bar",.23),
    metal(["shape",local("M.46 .5L.21 .47L-.04 .24L.11 .16Z")],"bar",.22),
    metal(["shape",local("M-.53 -.33L-.23 -.29L-.2 -.17L-.51 -.12Z")],"bar",.22),
  ];
}

// The low keys: E flat's strap, low C's arm, cup and guard; the bell keys' cups, their arms, the long guard and
// its foot; low C sharp's cup and arm.
const lowKeys = [
  // The lower table linkage returns around the bow to the C-sharp cup.
  shaft([[488,1591],[486,1710],[485,1757]],8,[[487,1637],[485,1734]]),
  taper(through([[485,1750],[487,1774],[496,1796],[513,1812],[527,1817]]),[[0,8],[.66,11],[1,6]]),
  // Both pin barrels stand off the body. The wider, lower support is a
  // single turned post; its round shoulder runs under the sweeping C arm.
  pillar(286.6,1816.6,355.4,1799.8,10.8,cup(355.4,1799.8,6.1,23.4,-12)),
  metal(["shape","M281.5 1797.2Q287.6 1795.5 296.5 1795.6Q311.9 1788.8 319.9 1786.6L331 1794.3Q311.7 1797.8 295.6 1807.2Q291.2 1810.3 282.5 1807.7Q279.4 1806 279.5 1801.4Z"],"bar",.36),
  metal(["shape","M275.7 1799.5Q277.6 1795.1 283.4 1795.3Q291.7 1794.7 296.6 1798.1Q298.4 1799.7 297.3 1802.4L294.7 1806.4Q286.5 1809.6 279.1 1805.2L276.8 1803.7Z"],"bar",.33),
  wash("M295.9 1803.9Q309.7 1797.6 325.6 1793.1L329.8 1794.4Q309.6 1798.6 295.1 1807.5Z",.41),
  toned(cup(440,1879,39.5,47.5,-17),.68),
  // Rear mounting lug seen through the bend of the low C guard.
  metal(["shape","M338.8 1855.2Q351.2 1848 361.9 1849.4Q370.6 1850.8 377.4 1857.9L380.1 1866Q376.5 1876.3 364.2 1875.4L346 1872.1Q339.5 1865.6 338.8 1855.2Z"],"bar",.32),
  wash("M344.2 1857.9Q355.8 1849.6 368.7 1853.4Q360.7 1859.3 360 1873.6L348.4 1870.9Z",.51),
  metal(cup(369.2,1866.4,8.7,10.4,29),"bearing",.29),
  wash(cup(370.3,1866.7,5.1,6.6,31)[1],.47),
  metal(cup(370.6,1866.4,3.8,5.2,32),"bearing",.23),
  line("M369.4 1868.3L372 1864.7",.23),
  pad(426, 1880, 36, 44, -10),
  metal(["shape","M275.5 1771.8L280.5 1767.6L289.8 1768.8Q315.9 1773.5 335.1 1788.8Q357.8 1808.8 374 1836.3L401.1 1877.8Q412.1 1894.5 424.4 1909.5L423.1 1913Q406.5 1900.3 389.5 1876.3L359.6 1833.3Q335.5 1797.5 313.3 1787Q299.7 1780.5 279.8 1777.1L275.1 1774.9Z"],"guard",.4),
  wash("M279 1773.2Q305.2 1775.3 325.6 1788.4Q347.2 1803.9 362.9 1830.5Q337 1797.7 317.4 1788.1Q300.2 1779.4 280 1776.3Z",.41),
  wash("M352.8 1813.4Q377.5 1847.3 400.2 1881.6L419 1905Q401.1 1885.6 384.4 1861.9Z",.30),
  metal(["shape","M484.6 1922.9Q491.8 1917.8 504.6 1896.8Q507.5 1892.2 508.6 1896.2L510.1 1929.7Q510.9 1934.2 507.7 1938.6L496.8 1952.6Q495.1 1955.2 492.7 1953.2L475.6 1949.1Q479.1 1934 484.6 1922.9Z"],"guard",.33),
  metal(["shape","M481.1 1925.1Q491.1 1924 504.9 1917.6C507.6 1917.6 509.1 1922.2 506.2 1924.4Q496.6 1929.8 483.6 1933.6Z"],"bar",.22),
  metal(cup(493.6,1927.4,2.4,5.5,-25),"shaft",.22),
  wash("M507.2 1895.6L508.6 1929.7Q509.4 1935 505.7 1939.9L495.2 1953.4L498.1 1951.1L509 1937.1Q511.4 1933.1 510.2 1928.5L508.8 1895.6Z",.46),
  pierced([[337.4,1857.4],[343.8,1849.4],[356.9,1836.2],[360.5,1835.6],[369.4,1849.8],
    [365.2,1851.1],[354.8,1850.8],[344.3,1853.8],[340.4,1858.4],[342.1,1865.1],
    [354.2,1879.1],[374.1,1893.5],[395.3,1903.1],[417.6,1915.9],[435.4,1922.9],
    [450.9,1924.4],[464.3,1923.8],[478.4,1924.6],[485.4,1926.8],[488.5,1931.7],
    [486.5,1938.6],[483.2,1943.1],[474.1,1944.8],[457,1954.7],[438.4,1969.4],[418,1977.1],
    [398.4,1978.2],[377.3,1971.7],[358.4,1954.8],[344.2,1928.9],[337,1895.6]], [
    [[345.1,1881.6],[353.3,1889.1],[366,1897.2],[360.6,1907.1],[356.2,1930.9],[351.5,1923.8],[346.3,1906.1]],
    [[412.6,1932],[425.8,1936.6],[436.6,1939],[432.7,1946.9],[422.7,1956.7],[404.8,1962.6],[409.7,1947.2]],
    [[459.2,1949],[462.8,1940.8],[468.4,1937.8],[473.5,1938.1],[474.1,1940.6],[467.8,1945.3]],
  ]),
  wash("M339.1 1856.8Q346.1 1851.1 356.6 1849.4Q363.5 1848.9 368 1850.8Q360.7 1850.4 354 1855.1Q348.3 1859.3 348.9 1868.3Q341.6 1865 339.1 1856.8Z",.34),
  wash("M338.8 1856Q345.1 1848.1 355.9 1838.3Q350.4 1848 345.1 1852.6Q338.4 1856.3 341.4 1864.2Q337.6 1860.8 338.8 1856Z",.33),
  wash("M454.3 1925.1Q457.4 1927.4 455.9 1934.8L452.2 1945.4Q449.4 1953.2 437.3 1967.4L447.8 1960.5Q460.1 1947.2 461.7 1934.7Q463.5 1925.5 467.8 1924.6Z",.32),
  metal(cup(482,1938.9,6.1,8.9,35),"bearing",.28),
  wash(cup(482.4,1939.3,4.6,7.2,35)[1],.21),
  line("M479.4 1942.3Q482.7 1939.6 484.6 1935.8",.31),
  feltStop(382.3,1931.6,21.5,25,-8),
  // The deep, dark band behind each bell key is the exposed pad and chimney.
  // The retaining feet stand on the bell above and below the moving cups.
  metal(["shape","M518.3 1410.9Q543.5 1398.2 573.9 1410.6Q610.3 1426.8 623.8 1463.5Q638.7 1503.3 616.2 1526.8Q599.9 1544.6 569.8 1549.9L529.3 1553.2Z"],"shaft",.31),
  metal(["shape","M516.1 1609.8Q542.2 1588.5 572.4 1597.9Q602.8 1605.7 620.1 1645.1Q640 1694 615.2 1715.1Q598.6 1730 567.5 1738.5L522.7 1745.9Z"],"shaft",.32),
  toned(cup(558.7,1487.6,44.5,68.8,-7),.69), toned(cup(556.5,1674.8,43.5,69.2,-6),.67),
  // The upper return vanishes under the lid. Its bearing and short
  // stop are visible in the gap between the two low pad chimneys.
  metal(["shape","M513.3 1546.6L521.2 1545.3L521.2 1569L519.8 1573.2L512.3 1573.2Z"],"shaft",.30),
  metal(["shape","M511.3 1574.3L516.9 1573.9L516.3 1597.3L510.7 1601L509.4 1596.1Z"],"shaft",.32),
  metal(cup(515.6,1574.9,9.3,9.7,-9),"bearing",.35),
  wash("M516.8 1566.1Q521.4 1570.5 520.7 1576.6Q519.4 1581 515.3 1583.8Q526.6 1581.1 524 1571.7Z",.39),
  metal(["shape","M518.3 1584.2Q519.7 1580.2 524.6 1580.7Q531.9 1582 531.7 1594L527.2 1601L518 1602L516.4 1596.7Z"],"guard",.34),
  wash("M519.2 1584.5Q519.5 1587.7 522.2 1591.6Q524.1 1594.7 526.8 1596.2L519.3 1600.4L517.7 1596.4Z",.42),
  metal(["shape","M529.7 1539Q538.1 1537.8 540.7 1533.4Q542.4 1543.8 530.5 1557.7Q516.3 1575.3 501.9 1583.2L501.5 1590.6L489.6 1594Q483.4 1588.1 487.5 1580.8Q492.3 1574.5 505.3 1566.1Q522.7 1554.3 529.7 1539Z"],"guard",.35),
  wash("M488.2 1583.5Q496.4 1575.1 506.5 1571.7Q531.6 1557.3 540.3 1539.6Q536.1 1556.5 511.9 1575.5L499.4 1586.3Z",.46),
  pad(534,1490,42,69,-6), pad(534,1682,40,72,-6),
  metal(["shape","M526 1384Q535 1374 548 1371L571 1368L601 1394Q604 1397 596 1399L568 1397L552 1400L541 1395Z"],"guard"),
  pillar(545,1385,574,1383,6.1), lever("M514 1393Q524 1386 545 1385",4.8),
  pillar(541,1764,563,1760,5.9),
  hinge(524,1386,10.4,6.6),
  // The key arms leave the same pivot in opposite directions and land on
  // separate cups. The nearer branch crosses the lower lid in front.
  metal(["shape","M492.6 1590.7Q484.8 1586.3 482 1590.6Q476.7 1595.1 477.1 1601.2Q477.8 1607 483.6 1606.9L502.7 1598.3Z"],"bearing",.35),
  metal(["shape","M488.5 1580.8Q494.4 1577.8 500.8 1582Q506.4 1586.5 503.5 1595.7L498.1 1603.2Q496.6 1606.4 500.5 1613.1L522.8 1659.4L518.3 1661.4Q506.3 1642.1 493.4 1621.5Q482.7 1606.1 482.2 1596.1Q481.7 1587.1 488.5 1580.8Z"],"guard",.36),
  // The barrel runs back from the single silver screw into the joint.
  // The collar behind the head shows an oblique rim on two sides.
  metal(["shape","M490 1582.1Q495.1 1578.5 501.9 1579.2Q508.9 1580.9 509.6 1589.1Q509.9 1596.9 502.5 1599.9L491.5 1599.4Z"],"bar",.32),
  metal(cup(497.6,1589.6,7.7,10,-10),"shaft",.32),
  metal(cup(492.8,1590.1,6.8,8.6,-14),"bearing",.34),
  metal(cup(491.8,1589.9,5.6,7.8,-14),"shaft",.27),
  line("M488.2 1586.2Q490.9 1590.6 495 1594.6",.28),
  wash("M485.8 1600.5Q489.2 1612.5 497.1 1624L519.8 1657Q503.8 1627.6 495 1612.6L492.3 1600.4Z",.28),
  toned(["shape","M614 1534.4Q616 1528.6 619.3 1534.2Q627.2 1558.4 650 1576.1Q652.6 1578.7 649.7 1581.6Q628.2 1598.1 617.6 1621.8Q615.3 1626.5 612.9 1621.7L594.8 1579.4Q609.3 1555.4 614 1534.4Z"],.21),
  metal(["shape","M614.9 1533.2Q616.4 1530.6 618.6 1534L623.1 1544.6Q618.7 1541.4 616.2 1538.2Q610.9 1562 602.3 1573.1L596.8 1574.5Q608.4 1551.4 614.9 1533.2Z"],"guard",.33),
  metal(["shape","M612 1557.1Q615.5 1554 618.8 1557.5L620.4 1583.1L620.1 1598.4L615.4 1617.9L610.7 1601.6Z"],"shaft",.38),
  // One pressed guard. The two branches to the centre screw are part of
  // the rail's silhouette; its rolled outer face turns into them smoothly.
  pierced([[502.2,1390.3],[508,1387.9],[531.5,1397.2],[550.7,1416.4],[565.8,1440.8],[574.5,1474],[578.7,1512.4],[579,1542.5],
    [582,1556],[591.3,1568.4],[604.1,1576.5],[615.7,1578.4],[621.9,1577.8],[626.4,1582.2],[627.2,1589.7],[623.7,1596.6],[616.8,1600.4],
    [606.3,1603.2],[597.3,1609.5],[585.7,1623.2],[577,1642.9],[575.7,1671.4],[573.7,1705.9],[568.8,1735.1],[562.7,1752.1],[551.7,1764.4],
    [534.9,1771],[514.6,1772.2],[500.4,1768.7],[502,1756.1],[510.9,1717.8],[509.3,1690],[516,1668],[531.6,1652.3],[540.7,1625.1],
    [541.4,1580],[537.2,1537.8],[529.1,1517.3],[514,1502.8],[511.7,1486.1],[518,1468],[513.2,1439.8],[504.7,1410.3]], [
    // The daylight between the two limbs is seen in front of the foot.
    [[579.2,1575.2],[589.6,1583.1],[602.7,1589.2],[605,1591.8],[595.5,1598.3],[585.5,1608.2],[578.6,1618.4]],
    [[519,1414],[535,1435],[546,1467],[536,1461],[526,1458]],
    [[536,1514],[546,1510],[550,1550],[547,1573],[544,1545]],
    [[548,1603],[551,1600],[548,1645],[536,1654],[541,1633]],
    [[524,1712],[540,1707],[534,1731],[516,1752]],
  ]),
  wash("M504.8 1391.5C537.8 1403.9 559.8 1439.4 563.4 1481.9C567.4 1535.4 566.9 1657.8 562.1 1711.8Q559.5 1746.7 546.8 1764.9Q561.3 1754.4 567.5 1724.4C576.6 1674.1 575.5 1548.9 573.9 1498.1C572.5 1448.4 549.6 1406.4 514.7 1392.4Z",.28),
  wash("M560.4 1465.5C567.5 1506.3 566.6 1656.2 562.9 1701.7Q560.6 1737 555.5 1747.3C562.3 1717.6 564.8 1534.1 560.4 1465.5Z",.53),
  wash("M578.9 1562.6Q591.1 1579.7 608.5 1581.1Q590.5 1575.9 581.5 1558.7Z",.20),
  metal(cup(618.2,1589.8,7.3,8.4),"bearing",.36),
  toned(["shape","M617.3 1584.4L619.9 1584.1L620.4 1587.5L623.1 1588.5L622.7 1591.1L619.6 1591.5L618.8 1594.7L616.4 1594.5L616.2 1591.5L613.8 1590.2L614.3 1588.3L616.9 1587.7Z",.16],.48),
  feltStop(535.1,1493.8,19.5,29.3,-8),
  feltStop(533.6,1687.8,18.3,28.6,-7),
  toned(cup(562.7,1843.8,49.7,62.2,-11),.68),
  metal(cup(556.4,1846.5,43.6,61,-11),"shaft",.45),metal(cup(547.7,1849,41.8,60.9,-11),"cup",.47),
  pillar(488.5,1769.3,469.5,1759.4,7.4),
  metal(["shape","M486.8 1770.1Q491.4 1768.7 495.6 1772.9L508.6 1787.6Q522.1 1805.5 537.9 1830.9L556.9 1860.8L557.2 1866Q545.5 1857.8 530.8 1836.6L507.3 1802.4L490.3 1780.8Z"],"guard",.35),
  wash("M493.2 1775Q509.3 1790.1 518.1 1807.1L552.9 1860Q536.5 1840.1 525 1822.4L499.4 1785.6Z",.36),
];

export default {
  outline: .84,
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
      rearThumb("alto", [396, 775], [127, 797]),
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
    ["the far wall seen behind the bell guard", bellRecess],
    ["the body-to-bell brace, behind the bell and its rods", bellBrace],
    ["the body, the bow, the bell (one tube), its bands, the bow's guard", tubeParts],
    ["the socket for the neck, its screw", socket],
    ["the curved neck tube", [neck, neckLight]],
    ["the mouthpiece, ligature, screws and exposed cork", [mouthpiece, neckCork]],
    ["the neck's octave key", [octave, octaveLight]],
    ["the lower stack axle and its mounting foot", lowerStackMount],
    ["the rods down the left", leftRods],
    ["the highest notes' cups", [topCups, highKeyLight]],
    ["the left hand's stack", [upperStack, upperStackLight]],
    ["the palm keys, the front F key", [palm, palmLight]],
    ["the left hand's pearls", leftPearls],
    ["the right hand's stack", [lowerStack, rightStackLight]],
    ["the three shafts below the left little-finger table", bellKeyShafts],
    ["the left little-finger keys, rollers and stack of cranks", [table, tableLight]],
    ["the bell's rim", [rim, bellMouthLight, rolledLip]],
    ["the side keys, the two F sharp keys", [side, sideKeyLight]],
    ["the right pinky's keys", [pinky, rollerPlateLight]],
    ["the low keys: their cups, arms and guards", [lowKeys, bellKeyLight]],
  ],
};
