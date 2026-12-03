// Amati ABS 64 Andromeda. The studio front and the separate maker photograph
// with the ABS 64 placard show the same mechanisms. The ABS 62 rear views clarify
// the upper return, bell guards and the two separate rear thumb levers.
// Seen from the front (the side the pearls are on), the bell behind the body and to its right, its mouth turned
// up and a little toward the viewer. alto-sax.mjs has the saxophone's anatomy at length; what differs here:
//   - The neck comes in from the left, turns down into a clamp, and the tube goes on down into a first small bow
//     that turns back under the keywork; from there it rises behind and comes over the top (the top bow, seen
//     here end on: the dome at the very top) into the body. So the body starts wide, and tapers little.
//   - The bell rises the whole height of the body, right of it; four big keys on its left side face the viewer,
//     each under a round guard seen at a slant (a wheel with the felt's boss in its middle), its cup behind.
//     Each guard folds round the cup into a tongue secured to a diamond-shaped foot on the bell.
//   - One long rod runs down the far left, from a post at the top to the bow: the side keys hang on it.
//   - The two F sharp touches are oval pearls; the right pinky's two touches make one plate, two rollers across.
//   - The left thumb has two keys behind: the octave key and, under it, low A (both in the rear view).
//
// The thumb controls have their own rear view. Fine engraving and needle springs are omitted.
import { ball, ebonite, hinge, lever, metal, mountedPost as pillar, postStem, shaft, adjuster, bowFerrule, button, pad, pierced, toned, wash } from "./saxophones/surfaces.mjs";
import { body as bodyReflections } from "./saxophones/reflections/baritone.mjs";
import {
  bendLight, sidePadLight, braceLight, tubeLight, neckLight, ventLight,
  ligatureLight, stopLight, rodLight, cupLight, palmLight, pearlArmLight,
  tableLight, stackLight, sideLight, pinkyLight, guardLight, bowLight,
} from "./saxophones/reflections/baritone-keywork.mjs";
import { bellMouth } from "./saxophones/bells.mjs";
import { rearThumb } from "./saxophones/thumb.mjs";
import { P, between, cup, line, loop, polished, rounded, run, shape, taper, through } from "./lib.mjs";

// The body's two edges (measured where the keywork leaves them bare). Its right edge is a cone's; above the first
// big cup the tube that rises behind shows to the right of it, as far as the top bow.
const L = (y) => 527 - 0.00856 * (y - 140), R = (y) => 613 + 0.0328 * (y - 440);

// ---- The tube: the top bow's dome, the body, the bow, the bell (one outline); the bands, the bow's guard ----
const tubeShape = ["shape", `${run(
  through([[527, 140], [531.8, 100], [535.4, 83], [540.8, 62], [547.4, 46], [565, 31], [585, 24], [605, 29], [625, 40], [640, 56], [646, 90], [646.5, 140]]),
  `M646.500 328Q645.4 351 641.6 374Q641.1 383.4 633 392L620.4 400L${R(440)} 440L${R(1600)} 1600L650.8 1644Q654.7 1653.2 663.4 1655.8`,
  through([[663.4, 1655.8], [676.4, 1646.1], [673.5, 1600], [674, 1500], [676, 1300], [678, 1100], [677, 900], [676, 800], [676, 700], [680, 640], [688, 580], [696, 540], [705.5, 500], [717.5, 460], [730.5, 420], [737, 407]]),
  "M975.7 506.5Q965.1 507 958.2 517",
  through([[958.2, 517], [951.7, 525.8], [943, 540], [924, 580], [907.5, 620], [888.5, 700], [877.5, 800], [869, 900], [866.5, 1000], [862.5, 1100], [859.5, 1200], [854, 1300], [849.5, 1400], [845, 1500], [843.5, 1600], [840, 1640], [837.5, 1680], [835.5, 1720], [833.5, 1760], [830, 1800], [824, 1840], [809, 1880], [784.5, 1920], [746, 1944.5], [700, 1954], [644, 1948.9], [612.5, 1939.8], [582, 1903.7], [559, 1880], [538.3, 1840], [523.5, 1800], [516, 1760], [512, 1690], [510.5, 1645]]),
  `M${L(1600)} 1600L527 140`,
)}Z`];
const tubeParts = [
  polished(tubeShape, bodyReflections, [.14,.18,.40]), ["finish",tubeShape[1],"flare"],
  // The return tube and the descending cone are distinct at the crown.
  wash("M616 137Q623 144 625 175L626 326L616 365L609 378Q616 327 613 270Z",.22),
  line("M615.8 136.1C619.8 165.8 619.5 227.6 619.6 267.4M618.5 326.7Q619.1 355.2 611.7 369.8",.50),
  metal(shape("M532.1 120.8Q557.9 113.8 585.2 115.3Q602.7 115.3 615.7 119.6L615.5 134.2Q596 128.9 577.5 128.7Q552.2 128.1 531.9 134.3Z"),"bar",.32),
  wash("M536.5 130.3Q574.2 119.6 608.9 129L612.9 130.4L613.1 132.4Q571.8 123.6 536 132.4Z",.31),
  // The rounded crown has a pressed strap crossing its top. Its
  // near edge disappears behind the upper vent.
  metal(shape("M558.5 64.5Q565.8 50.8 576.4 37.2Q580.8 31.7 581.5 28.1Q584.3 21.3 589.4 22.1Q602.7 24.7 608.8 32.2Q604.3 33.5 600.7 38.6Q594.7 44.9 587.6 56.9L573.4 76.6Q569.6 80.4 566.7 78.9Q561.9 75.8 558.5 64.5Z"),"guard",.32),
  bowFerrule(510.8,653,1643.5,1642.5,10,40,true),
  bowFerrule(674.3,842,1599,1594,12,42.5,true),
  // The wear strip stands proud of the bow. Its upper tip tapers out on
  // the bell side and its rolled lower lip turns away under the guard.
  metal(shape("M823.5 1774.2Q826 1776 823.5 1785.6C815.1 1820 810.7 1858.7 791.2 1894.4C767.7 1937.6 732 1958.8 685.5 1958.7Q664.5 1958.4 645.6 1952.6L644.2 1945.2Q694.6 1953.2 728.4 1933.4C772.6 1908.4 792.6 1851.1 806.7 1812.7Q820 1773.1 823.5 1774.2Z"),"guard",.45),
  wash("M817 1795.5C804 1842.8 791 1890.8 762.1 1919.3Q719.1 1961 658 1953.4Q722 1966.3 768.8 1919.5Q799.3 1887.5 817 1795.5Z",.32),

];

// ---- The neck, its cork, the clamp; the first bow under it (behind the body's keywork) ----
const firstBow = [
  metal(between([[451,294],[454,328],[462,358],[473,386],[489,409],[508,425],[530,436]],
    [[498,294],[499,318],[502,343],[510,363],[521,376],[534,383],[544,387]]),"shaft",.65),
  wash("M459 298Q460 370 501 409L522 423L528 430Q470 406 456 340Z",.32),
  wash("M481 302Q477 351 507 385L531 403L535 412Q486 388 476 335Z",.22),
];
const neck = [
  metal(between(
    [[290.4, 140.4], [310, 145], [340, 147], [370, 149.5], [400, 152.5], [420, 156.5], [440, 162], [460, 173.5], [480, 192.5], [492, 210], [497, 225], [501.5, 260], [503, 300]],
    [[290.4, 173.3], [310, 174.5], [340, 179.5], [370, 186.5], [400, 194.5], [420, 201], [435, 210], [444, 219], [450, 232], [453, 260], [451, 300]],
  ),"shaft",.65),
  // The exposed neck cork ends on an oblique, rounded shoulder.
  toned(shape("M244.4 131.1Q253.7 134 259 137.3L297.5 141.1Q294.6 149.4 294.2 159.6Q293.9 170.4 297.8 174.8L290.8 175.4L253.1 170.2L245 172.4Q237.9 158.3 244.4 131.1Z",.37),.29),
  wash("M251 158Q270.1 164.2 294.5 164.2Q294.4 171.2 297.6 174.6L255 169.9Q250 166.8 251 158Z",.18),
  metal(shape("M455.9 253.8Q461.9 259.4 476.3 257.7Q490.3 256.3 498.7 250.7L501.3 288.1Q494.6 296.5 482.2 298.1Q462.3 300.7 452.5 294.2L452 276.2Q452.3 265.4 455.9 253.8Z"),"shaft",.27),
  line("M455.1 259.1Q473.8 265.8 499.1 256.9",.22),
  // Only the rounded end and the near side of the upper clamp ear project
  // outside the receiver. Its circular solder foot follows the curved neck.
  metal(cup(456.6,282.7,7.3,10.8,-19),"shaft",.22),
  metal(shape("M433.4 278.6Q438.6 276.3 446.1 277.9L455.1 279.6Q458.6 282.3 458.5 288.2Q450 288.8 438.4 286.1Z"),"bar",.22),
  metal(shape("M429.3 267.4Q432.8 262.3 438 263.6Q444.8 264 446.4 268.5Q447.4 273.8 444.9 278L447.5 280.3L446.5 283.4Q439 286 433.3 282.6Q428.8 279.7 428.2 274.8Q427.6 270.2 429.3 267.4Z"),"bearing",.30),
  metal(shape("M335.2 177.1C354.8 175.5 393 180.9 416.5 190.8C446.4 203.8 458.3 221.5 460.4 241.1L458 244.1Q454.7 216.3 433 204.4C407.2 190.5 370.5 182.3 335 179.4Z"),"bar",.31),
  // The thumb screw crosses the front of the receiver. Its flat wing and
  // far barrel are seen on opposite sides of the long outboard shaft.
  metal(shape("M437.2 281.1C445.1 280.6 453.2 288.4 463.8 289.4Q473.8 291.3 480.3 286.5Q485.6 282.6 491.2 286.3C498 288.6 500.5 297.5 510.9 298.8L517.3 299.8L517.1 309.1Q511.3 308.8 506.5 310.7Q499.4 314.6 494.5 310.7L490.1 311.8Q484.8 316.8 478.9 313.2Q473.8 310.1 469.9 304.6L464.6 300Q460.3 299.3 457.5 304.6Q456.7 298.6 451.4 297.2Q444.1 295.6 438.9 296Z"),"guard",.32),
  metal(shape("M434 281.2Q436.9 278.7 439.6 281.3Q441.7 285.8 440.9 292.6Q440.3 296.5 437.7 296.1Q435.7 295.9 435.1 292.7Z"),"bearing",.22),

];

const mouthpiece = [
  ebonite(shape("M21.9 139.2Q48.1 132.9 72.6 128.7Q93.2 125 105.7 119L126.6 114.2L169.4 115.1Q177.9 116.1 183.5 117Q188.9 117.4 193.1 122Q198 126.8 207.1 127.6L247.4 132.4Q251.2 132.7 253.8 136.5Q247.6 140.4 246.8 152.9Q245.7 164.2 250.5 169.5Q247.3 175.1 242.6 174.7L200.7 169.8Q193.4 169 188.1 172.3Q181.7 176.1 170.5 177.1L108 162.8Q69.1 153.8 24 143.3Q20.2 142.1 21.9 139.2Z")),
  wash("M183.1 119.4Q183.1 127.2 190.4 132.8L247.1 138.9Q240.6 145.8 241.2 157.2L187 152.5Q177.4 145.7 176.8 132Z",.38),
  // The reed lies on the underside of the beak. Only an edge and the
  // thicker heel beyond the rear hoop are exposed in this projection.
  toned(shape("M22.4 141.3Q59.8 149.9 106.9 159.6L169.7 171.5L180.3 172Q177.6 175.8 173.3 176.8L110.1 165Q65.6 154.6 24.7 143.4Z",.28),.24),
  // Both screw heads sit below the split band. Their wings face the
  // camera at a shallow angle; the blank between the hoops is the shank.
  ...[[106.1,165],[144.2,174.8]].map(([x,y])=>[
    metal(shape(`M${x-.9} ${y-6}q6 4 14 2l1.4 8.8q-5.3 3.4-14.9.4Z`),"bar",.35),
    metal(shape(`M${x-4} ${y+9}q.2-5 5.2-10.1q1.8-2.4 5.3-1.6l9.1 3.6q2.8 1.5 3.1 5.8l-.4 3.5q-.7 3.8-4.1 3.7l-6.1-2.6q-4.5-2.2-10.4-.7Z`),"bearing",.36),
    metal(cup(x+15.2,y+7.5,2.7,5.3,-13),"bearing",.28),
  ]),
  pierced([[102.7,120.8],[108.1,112.3],[116.7,110.5],[133.2,112],[143.2,113],[162.3,113.1],[169.7,115.5],[167,123.4],[163.1,137.9],[162.7,154.6],[164.6,168.3],[168.5,175],[162.3,179.1],[148.4,176.8],[143.4,170.1],[123.9,166.4],[116.3,162.6],[111.3,167.2],[104.2,166],[102.1,156],[101.8,139.5]],[
    [[118.2,121.4],[130.4,124.5],[143.6,124.1],[147.3,123.4],[145.4,137.5],[145.1,151.8],[145.8,162.2],[141.2,166.4],[129.8,164.4],[120.7,160.8],[116.1,153],[115.7,139.2]],
  ]),
  wash("M107.1 117.7Q104 135.3 106.1 154.4L109 163.6L105.6 163.6Q100.9 144.3 104.1 127.7Z",.26),
  wash("M153.5 115.4Q147.2 141.6 150.6 163.4Q151.9 170.2 154.7 173.6Q148.8 172.5 147.1 165.9Q144.3 142.6 149.4 120.8Z",.24),
];

// ---- Down the far left: the long rod from its post at the top; the rods over the body's left ----
// The return tube passes behind the main stack. The octave vents and their
// sprung levers sit outside the upper bow, which remains visible between them.
const upperBowKeys = [
  // The two exposed ears straddle the return. The slot between the near ear
  // and its hinge stays open; the curved seam across the tube is behind it.
  metal(shape("M490.8 108.7Q507.1 107.9 515.9 95.6Q517.5 84.9 520.7 73.1L527.3 56.9Q530.7 47.8 526.7 43.8Q523.8 39.9 527.1 37.5Q530 35.1 537.7 38.1Q544 40.3 551.1 38.8L546.5 46.7Q539.8 51.1 535.6 58.2Q524.6 74 522.2 91.6Q521.4 96.6 526 97.4L531.2 97L531.1 106.1L523.2 107.1Q512 109.9 506.5 112.9L492.9 113.8Z"),"guard",.34),
  metal(shape("M533 100.9Q539.8 99.3 546.8 103.5Q550.3 107.3 549.2 111.5L543.1 113.3Q539.7 108.4 534.2 107.4Z"),"bearing",.26),
  // The rocker rounds the front of the return before it reaches the
  // upper vent. The narrow curved arm covers part of its near lip.
  metal(shape("M578.6 73.6C584.6 68.9 603 62.9 612.5 66.3L616 75.5Q617.5 86.9 609.9 95.7Q605 101.5 598.9 100.9Q586.4 96.8 578.7 87.9Q575.2 83.3 578.6 73.6Z"),"bearing",.29),
  metal(shape("M580.2 69.7Q583.3 52.5 592 37.9Q596 31.7 600.7 32.8Q611.5 36.3 616.2 47.5Q621.3 58.2 620 69.4Q618.6 85.1 610.8 92.4Q607.4 95.5 602.2 94.2C589.8 89.9 581.5 81.9 580.2 69.7Z"),"cup",.26),
  wash("M579.2 81.7Q586.4 93 602.4 97.2Q609.3 98.6 614.8 89.7Q609.8 100 602.7 100.2Q587.5 96.9 579.8 87.3Z",.41),
  metal(shape("M613.9 52.4Q619.1 56.9 623.8 55.8L627.7 43.3Q629.2 39 632.6 40Q637.6 44.1 639.5 60.2Q639.9 69.8 635.7 81.7Q631.6 90.9 631.2 110.2L621.1 111.2L619.4 87.6Q619 64.9 613.9 52.4Z"),"guard",.44),
  shaft([[623,111.1],[623,176.3],[625,296],[627.3,331.1]],6.8,[[623,120.8],[623,130],[625,297]]),
  pillar(623.2,111.6,611.5,112,5.2),
  metal(shape("M490.8 112.6Q504.5 113.8 508.6 110.2L519.3 101.9L523.8 101.5L522.4 112.5Q506.4 113.7 503 119.5L501.5 124L496.5 124.3Q497.6 117.5 490.8 116.9Z"),"guard",.22),
  metal(shape("M495.8 106.5Q510.3 108.1 526.8 107.1L530 110.7L527.3 116.4Q512.4 114 496 112.9Z"),"bar",.27),
  metal(shape("M526.1 103.5Q530.5 101.6 534.4 103.3L534.4 126.9Q531.6 130 526 127.5Z"),"shaft",.26),
  metal(shape("M524.4 125.8Q542.4 127 551.3 123Q555.4 120.4 557.8 106.1C561.1 87.9 569.2 74.4 579.4 69.6Q592.3 63.8 610.9 64.2Q614.6 64.8 614.7 67.5Q594.1 68.7 581.9 74.8Q569.2 82.4 564.8 105.7Q561.9 123.3 556.1 127.5Q547.4 134.5 525.2 133.6Q522.7 130.8 524.4 125.8Z"),"bar",.25),
  metal(shape("M526 98.2Q530.3 96.6 534.8 98.9L534 102.2Q530.6 104.6 527.1 102.8Z"),"bearing",.22),
  wash("M528.9 99.3L532.5 99.4L531.2 101.6Z",.64),
  lever("M501.1 121.9Q501.8 146.2 499.8 169.9L498.3 175.8",1.35),
  metal(shape("M493 174.5Q496.6 173.9 499.1 175.3L499.9 177.6Q498.1 179.1 493.1 178.1Z"),"bar",.24),
  // The second vent lifts off a tilted chimney. The foot of the
  // bearing remains behind the cup and the round pivot meets its face.
  postStem(610.3,169.5,619,170.4,5.2),
  toned(cup(588.8,173.7,11,16.2,9),.48),
  metal(cup(591,171.9,10.4,15.5,8),"cup",.40),
  metal(shape("M592.6 159.2Q596 157.7 599.4 160.7L599.5 169.3L607.8 168.1L611.5 170.7Q606.9 177.2 597.6 178.9L597.6 184.3L592.8 186.2Z"),"bar",.38),
  metal(cup(610.6,167.4,6.6,9.2,8),"bearing",.36),
  metal(shape("M605.1 119.9Q604.6 115.3 608 112.9L614.9 111.3L616 115.5L611.2 118Q610.3 129.4 611.1 139.1Q611.6 150.4 609.8 160.7L606.3 165.2L603.3 164.4Q607.3 141.7 605.1 119.9Z"),"bar",.34),
  pillar(514.1,185.7,529.4,185.3,4.7),
  shaft([[514.9,186.9],[515.1,202],[514.9,253],[514.4,290]],5.2,[[515,201.7],[514.9,253.4],[514.4,282.7]]),
  hinge(515,188.4,8.3,7.7),
  pillar(514.4,291,529.4,290.2,4.7),
  metal(shape("M513.6 254.9Q521.5 253.7 529.3 250.6L530.4 255.2L518.3 260.4Q514.7 261 513 259Z"),"bar",.34),
  metal(shape("M626.4 145.1Q637.4 143.7 645.6 147.1L646.4 163.1Q639.1 159.8 626.6 160.7Z"),"shaft",.30),
  line("M628.7 157.2Q639.1 156.5 645.1 159",.29),
  // The pierced brace is visible beyond the long outboard rod at this angle.
  pierced([[494,301],[506,304],[508,313],[518,309],[521,314],[522,342],[521,350],[525,357],[525,374],[520,380],[522,386],[513,381],[504,372],[499,357],[496,336]], [
    [[500,327],[504,325],[509,326],[509,333],[506,337],[502,338],[500,334]],
    [[514,356],[519,355],[523,358],[523,366],[519,369],[514,369],[513,365]],
  ]),
  pillar(518.8,314,530,311,3.8), hinge(518.1,346,5.9,6.1), ball(511.6,373.8,3.7),
  pillar(544.4,245,562,247,5.9),
  metal(shape("M543.1 224.7Q546.1 221.3 550 221.5L556.9 223.1L557.5 227.7L548.7 231.1L541.1 230Z"),"bearing",.35),
  shaft([[548.3,227.8],[548.7,244.4],[549,257.6]],5.8,[[548.6,236.7]]),
  hinge(549,248.3,8.7,5.7),

];

// The two windows in the bell brace let the light through between the tubes.
const bellBrace = [
  // The tall stay runs along the inner face of the flare. The outer
  // windows lie between the central web and two arching straps.
  pierced([[651,699],[665,696],[676.7,687.7],[678.4,667],[681.4,647.5],[684.1,645.2],[682.8,687.7],[681.8,732],[682.8,781],[683.5,840.3],[680.5,850.1],[677.4,850.7],[676.3,785.1],[674,775],[660.7,772.6],[650.6,768.3],[649.6,706]],[
    [[655.1,709.8],[662.2,704.2],[673.2,698.3],[676.4,698.7],[676.1,710.6],[673.3,717.4],[664,721.3],[656.2,726.1],[654.4,722.9]],
    [[654.5,749.8],[659.7,748.6],[669.9,753.3],[675.8,753.8],[676.5,764.7],[674.6,768.1],[662,763.7],[655.3,757.1]],
    [[668.8,728.5],[672.4,725.7],[675.4,727],[674.8,731.8],[671.6,733.8],[669.1,732.9]],
    [[669.4,740.1],[673,738.2],[675.4,740.2],[675.1,743.8],[672.2,745.7],[668.8,744]],
  ]),
];


// Looking down the side in the Amati photo reveals two narrow, edge-on
// cups in the gap between the long outboard shaft and the body rib.
const sidePads = [
  metal(["shape","M512 447L516 452Q510 487 509 518L508 540L507 580L507 611L501 616L502 567L501 545L504 523L505 478Z"],"shaft"),
  wash("M507 478L507 525L505 548L505 609L502 613L502 551Z",.45),
  metal(["shape","M507 684L513 682Q508 743 508 773L507 820Q507 826 502 827L500 826L502 760L501 718Z"],"shaft"),
  toned(cup(512,441,6.4,31,5),.44), metal(cup(508.6,442.1,5.1,27.7,5),"cup",.43),
  lever("M504 541Q514 536 528 540",4.4),
  metal(shape("M511.1 535.9Q515 537.5 521.2 536.3L528.4 535.5L528.6 541.3Q521.2 541.6 516.8 543.2Q513.1 546.9 510.7 545.7Z"),"bar",.27),
  metal(cup(511.3,540,3.9,4.8,9),"bearing",.29),
  cupFinger([526.3,607.5],[495.1,613.1],4.6),
  toned(cup(513,664,6.5,28.8,4),.40), metal(cup(509.4,667,4.8,25.9,4),"cup",.43),
  metal(shape("M507.2 752.9Q513.5 754.8 519.1 752.6L527.6 751.5L527.3 757.4L512.3 758.7Q509.3 760.7 506.7 760.2Z"),"bar",.27),
  lever("M506 821Q506 826 497 827L490 827",4.7),
  metal(cup(509.6,756.5,4,4.6),"bearing",.28),
];
const leftRods = [
  // The leftmost line in this projection is a set of independently hung
  // shafts. In particular there is clear air between the F-sharp and pinky pivots.
  // The outboard post is a bearing in the end of the horizontal bar.
  // Its lower lip seats directly on the long hinge. The light line to its
  // right is the exposed spring, which ends well above the neck screw.
  postStem(492.4,570.6,527.8,571.9,4.7),
  metal(shape("M487.2 857.7L493 857.3L493.7 862.6C498.2 871.5 504.6 870.5 511.1 866.9Q515.6 861.5 522.7 860.1L525.5 860.9L524.7 864.5Q517.6 864.8 516 869.4L524.5 869.8L524.1 879.4Q510.9 879.5 503.6 877.3Q496.8 875.1 492.5 881.2L488.3 882.7Q483.1 881.3 483.6 877.8L486.5 870.5L482.3 874.1Q478.2 877.5 479 872.4Q480.1 868.6 485.8 865.2Z"),"bar",.30),
  metal(shape("M484.8 1093.6L490.1 1093.9Q491.1 1099.1 498.7 1099L517 1099.4Q523.3 1099.2 525.9 1100.4L526.1 1104.7Q517.7 1105.6 505 1103.7C495.3 1101.3 490.7 1106.5 493.3 1110.8Q495.1 1113.6 500 1113.8L499.4 1118.5Q490.5 1116.7 485.6 1118.7L485.4 1111.7L484.5 1105.8Z"),"bar",.31),
  shaft([[491.7,121],[492.6,316],[492.6,571],[492.5,816],[490.2,865]],7.3,
    [[492.6,565.9],[492.6,576]]),
  metal(shape("M486.1 110.2Q485.4 104.8 490.8 104.2Q495.1 103.3 498.1 105.9L499.1 111.6Q497.4 115.3 492.7 115.4Q486.7 115.6 486.1 110.2Z"),"bearing",.27),
  wash("M489 108.5Q491.9 107.3 494.7 109.2Q493.7 111.8 491.6 112Z",.59),
  metal(shape("M487.7 114.2Q491.7 116 496.4 114.6L496.9 117.8L498.6 119.2L497.4 122.8Q490.9 125.1 485.9 122Q485 119.6 487.6 117.2Z"),"shaft",.24),
  ball(492.4,570.6,4.8,4.8),
  wash("M489.5 569.7Q490.9 568.5 492.4 569.1L491.9 572.4Q489.7 572.9 489.5 571.2Z",.56),
  shaft([[488.8,880.2],[489.7,960],[488.4,1100.4]],5.8),
  metal(shape("M487.2 860.1L493.6 860.5Q493.7 865.2 499.1 867.9L501 869.4Q492.2 867.7 487.6 866.9Z"),"shaft",.13),
  metal(shape("M485.4 1095.7L491 1095Q491.7 1099.8 495.7 1100.1L498.6 1100.1L492.3 1103.1L486.2 1105.6Z"),"bar",.13),
  metal(cup(488.2,874.7,3.8,4.9,8),"bearing",.25),
  wash("M485.6 873.2Q486.7 871.3 488.9 871.6Q490.1 874.7 487.5 877L485.7 876Z",.58),
  shaft([[488,1109],[487,1260],[487,1329]],5,[[488,1174],[487,1222],[487,1268]]),
  pillar(487,1330,520,1328,5.6),pillar(488,1367,523,1364,5.5),
  shaft([[488.6,1371],[486.2,1463],[485.8,1565],[484.8,1745]],7,
    [[486,1565],[485.4,1697]]),
  pillar(486,1566,518,1564,5),
  metal(shape("M485.8 1782.7Q499.4 1781.2 510.8 1778.6L521.3 1774.6L524 1783.1Q520.9 1785.6 520.7 1790.5Q517.6 1786 514.7 1785.5Q504.6 1785.4 491 1788.9Q485.4 1791.2 484 1788.4Q483.1 1785.5 485.8 1782.7Z"),"bar",.30),
  wash("M485.2 1786.2Q486.7 1784 489.2 1784.7L489.8 1787Q488 1789.1 485.4 1788Z",.54),
  shaft([[531.8,134],[531,457],[529,755],[525.9,1122]],9,[[532,246],[531,340],[531,458],[530,582],[529,719],[529,873],[526,1047]]),
  shaft([[549,248.8],[548,736],[546,1033.3]],8,[[549,298],[548,387],[548,448],[548,519],[548,655],[548,803],[546,950]]),
  pillar(541,333,563,338,6), pillar(545,429,560,426,6.1), pillar(547,469,561,467,5.7),
  pillar(544,848,570,843,6.2),postStem(545.9,1033.3,564,1030,4.8),pillar(532,1121,550,1118,6),

  pillar(531,723,553,721,5.1), pillar(545,694,561,695,4.7),
  // The G-sharp linkage straddles the gap below the stack. Its stop
  // screw projects above and below the shorter, rear shelf.
  shaft([[569.8,848],[569.8,876.8]],3.8),
  metal(shape("M541.4 870Q553.7 868.6 569.8 869.6L575.7 870.3L575.7 875.8Q557.9 877.1 541.9 874.5Z"),"bar",.32),
  hinge(569.9,871.1,8.6,5.4), ball(569.9,876.4,3.8,2),
  cupFinger([621.1,855.6],[556.8,856.3],4.6),
  postStem(556.8,856.2,568.8,857,2.4),
  postStem(619,875,592.5,873.7,4.4),

];

// ---- The cups down the body (seen more and more at a slant toward its sides), each with its arm ----
// A stamped key finger is soldered to the face of the cup. Its heel
// turns around the hinge; the free end feathers into the cup's surface.
function cupFinger(from, to, width) {
  const [x,y]=from, dx=to[0]-x, dy=to[1]-y, length=Math.hypot(dx,dy);
  const point=(t,v)=>P(x+dx*t-dy/length*v,y+dy*t+dx/length*v);
  const r=width/2;
  // The polished nose is round in projection. Its end radius follows the
  // stock thickness, even on a long arm running the width of the stack.
  const nose=1-r/length;
  return metal(shape(`M${point(0,-r*.78)}Q${point(.12,-r*1.12)} ${point(.24,-r)}
    L${point(nose,-r*.7)}Q${point(1,-r*.63)} ${point(1,0)}
    Q${point(1,r*.61)} ${point(nose,r*.7)}L${point(.24,r*.96)}
    Q${point(.07,r*1.06)} ${point(0,r*.78)}Q${point(-.012,0)} ${point(0,-r*.78)}Z`),"bar",.30);
}

const upperStack = [
  pad(600,298.8,26.8,26.2), cupFinger([549,295.6],[623.3,298.7],6.9),
  pad(601.9,387.8,35.8,37.4), cupFinger([560.2,385.4],[630.5,390],5.3),
  pad(599.2,524.7,33.2,35.6),cupFinger([549,519.5],[627.2,519.1],6.1),
  toned(cup(583.9,657.1,29,39.9,4),.47),pad(589.2,655.2,27.7,39.2),
  cupFinger([548.1,653.7],[616.9,655.2],5.5),
  metal(cup(576.7,737.9,10.8,20.3,8),"cup"),
  metal(shape("M576.4 730.5Q581.8 730.9 588.6 733.1L606.3 733.9L606.5 740.4L586.9 742.4Q581.9 744.3 576.6 745Q572.1 743.9 572.4 738Q572.4 733.3 576.4 730.5Z"),"bar",.34),
  metal(cup(576.7,737.7,7.1,8.7,17),"bearing",.27),
  line("M573.4 744.3L580.4 731.2",.69),
  toned(cup(584.3,802,31,43.1,3),.49),pad(589.4,800.3,30.2,43.8),cupFinger([544.1,800.1],[618.6,798.6],5.3),
  pad(592,949,38.2,43.3),cupFinger([544.8,948.1],[620.6,947.8],5.5),
  pad(592.8,1096.2,40.5,42.6),cupFinger([625.3,1094.5],[559.7,1097.3],7.7),
  // Both stacks run between real posts. Each sleeve hides the root of
  // its crossarm in this view.
  [[549,295.5,8.9,6.1],[548.6,377.6,9.3,6.2],[548,446.1,8.8,5.4],[548,519.6,9,5.9],[532.7,543,9.1,6.2],[548.1,653.7,7.2,4.7],[544.8,800.1,7.1,5.7],[545.3,948.1,7.3,5.7]].map(a=>hinge(...a)),
  // Two short transverse links below the high F cup run in front of
  // the mounting posts and end at separate barrels.
  shaft([[561.6,317.5],[561.4,353],[559.8,425.1]],5.8,[[561.5,329.4],[561.2,346.2],[560.7,382.4]]),
  pillar(561.6,317.5,572.7,319.2,4.7),hinge(561.6,326.3,7.6,6.6),
  postStem(559.8,425.1,570.4,424.4,4.7),ball(559.8,425.1,4.5),
  metal(shape("M583 324.7Q587 322.8 590.1 324.2L588.3 345.3Q585.3 348.7 581.1 347.4L581.9 343.2L583.3 341.4Z"),"shaft",.25),
  metal(shape("M579.2 324.6Q580.4 321.7 584.7 321.6Q588.9 321.8 590.3 325.1L589.3 327.1Q584.2 328 579.3 326.8Z"),"bearing",.24),
  metal(shape("M603.6 332.8Q608.8 332.1 610.9 334.4L609.2 345.8Q608.7 348.2 604.2 348.9L602.7 347.5Z"),"shaft",.22),
  metal(shape("M622.4 332.1Q626.8 332.5 628.3 333.9L627.8 346.7L625 348.2L621.8 346.2Z"),"shaft",.21),
  metal(shape("M620.6 346.2Q625.5 344.7 629.2 346.2L628.9 349.6Q626.3 351.5 621.6 351Z"),"bar",.22),
  metal(shape("M575.1 326.7Q580.4 324.6 589.7 326.4L614.8 329.2Q620.6 330.2 625.9 329.9L626.8 336.4Q619.1 336.7 612.1 334.5L586.6 331.6Q582.5 330.8 575.2 331Z"),"bar",.26),
  metal(shape("M558.9 336.6Q566.2 334.3 572.3 335.6L603.6 339.2Q605.1 341.6 603.9 344.7Q587 344.1 574.9 341.2L562.6 340.1Q560.4 342.5 557.4 340.2Z"),"bar",.26),
  hinge(561.3,338.4,7.3,5.5),
];

const palm = [
  // The palm levers stand out from the back of the bore. Their roots are
  // visible through the gaps between B, bis and A.
  metal(shape("M605.9 426.1Q612.4 422.1 620.1 422.7L629.7 421.5L632.2 424.4Q626 427.9 622.5 431.9L615.1 443.7L611.2 441.7Q614.6 434.2 613.7 430.9L605.7 431.9Z"),"bar",.26),
  metal(shape("M629.7 451Q634.1 449.4 635.8 452.2Q634.8 467.1 641 478.9Q646.1 488.6 653.2 496.8L650.8 498.7Q637.7 492.7 630.2 485.9L626.8 471.1Z"),"guard",.30),
  // The far palm spoon rises round the upper cup. The bright face and
  // dark side belong to the same blade, including at the narrow root.
  metal(shape("M602 391Q624 398 637 391.6Q644.2 387.6 646 376.2L649.8 354.2Q652.2 342.2 660.7 336.8Q664.5 333.9 665.7 338.3Q666.1 347.3 661.6 365.6Q657.8 383.3 649.7 392.6Q643.5 398.9 632.6 403L605.8 400Z"),"guard",.42),
  metal(shape("M612.8 394.1Q622.1 398.6 630.2 410.7Q638.5 421.8 652.5 428.6Q660.5 431.4 663.3 439.2Q667.3 456.3 662.6 470.6Q661.2 475.9 658.3 474.2Q656.1 471.4 656.5 460.1L656.8 445.8Q656.2 439.7 652.4 437.3Q639.8 430.4 626.7 417.7L611.1 404Z"),"guard",.42),
  metal(shape("M619.4 460.1Q625.2 460.8 628.3 471Q633.8 490.2 648 499.1Q656.8 505.9 667.6 508.6Q675.3 509.5 677.9 521.2Q681.1 539.9 676.8 550.1Q674.1 553 672.4 545.6L671.6 529.3Q670.7 517.2 665.3 515Q653.1 508.7 642.3 503.3Q627.4 493.9 615 493.6L615.3 480.3Z"),"guard",.42),
  // Front F has a bent bridge from the top-stack sleeve to its spoon.
  metal(shape("M547.8 374.1Q564.7 375.9 576 375Q590.6 373.4 600.4 382.9L610.7 393.3Q620.5 395.2 625.3 403.4Q630.8 411.1 634.1 421Q633 424.4 628.5 423Q617.4 417.8 611.3 409.1Q606.4 402.1 605.8 398.3L595.4 387.8Q587.5 381.4 575.3 381.5L548 382Z"),"guard",.44),
  wash("M605.9 394.8Q615.1 398.2 623.6 410.6L630.5 421Q620.7 417.4 613.8 407.6Z",.35),
];

const leftPearls = [
  cupFinger([548.4,446.4],[625.8,444.5],5.8),
  // The short upper-stack stop is visible in the space between the A
  // crossarm and the G touch. Its screw sits under the thin bridge.
  metal(shape("M554 533.2Q565 531.7 582.4 532.1L596 532.4L597.1 535.5Q581.2 536.2 562.9 535.4L554.7 535.7Z"),"bar",.22),
  // The bis pearl sits on a short offset saddle at the edge of the stack.
  metal(shape("M620.4 463.8Q625.9 464.3 628.3 470.1L629.6 484L622.4 488Q621.5 476.9 617.6 473.8L614.9 472.3Z"),"bar",.33),
  metal(shape("M532 541.2Q559.3 539.7 589.4 540.7Q610.5 541.3 626.2 545.2Q634.5 546.8 640 551.1L637.9 557.5Q632 551.4 623.4 550.5Q604.1 546.8 587.2 546.9L532.5 547.4Z"),"bar",.39),
  button(626,446,14.5), button(621,484,11.8), button(627,517,14.5), button(640,556,14),
];

// The left pinky's table: the touches, the rollers; the rods down from it to the bell's keys.
const table = [
  shaft([[619.5,603.4],[619.5,655],[619.9,803],[621,878],[620.7,1006.3]],4.7,[[619.5,608.2],[619.6,655],[620,799],[621,873.4]]),
  hinge(621,855.5,7.1,5.8),ball(621,875.1,3.8,4.2),
  metal(shape("M550.7 605.8Q576.6 603.9 598.4 600.6L618.8 597.5Q622.6 597.7 622.7 601.6L622 605.5L602 607L550.7 612Z"),"bar",.37),
  hinge(550.7,608.6,8.4,7),ball(619.6,600.7,4.1),
  shaft([[628.5,608],[629,1670]],7,[[629,646],[629,875],[629,1385]]),
  shaft([[638,616],[638.5,1400]],7,[[638,652],[638.5,1151]]),
  shaft([[648,621],[648,1160]],7,[[648,652],[648,917]]),
  shaft([[657.5,644],[657.5,925]],7,[[657.5,658],[657.5,910]]),
  // Each bell shaft changes direction at its crank, at a different height.
  lever("M629 1669Q628.6 1673 634.8 1674.2L648.5 1674.8",5.2),
  lever("M638.5 1399Q638.8 1403.9 644.1 1403.2L655.8 1400.3",4.8),
  lever("M648 1159Q648.4 1163 653.9 1162L657.8 1160.2",4.6),
  hinge(657.4,922.9,8.2,5.1),
  metal(shape("M630.6 581.2Q643.1 581.6 652.4 580.4L660.8 577.3L658.1 583.3Q646.5 586.6 632.6 584.3Z"),"bar",.23),
  metal(shape("M625.4 581.2Q627.6 579.4 632 580L635 581.5L634.7 584.5Q631.6 587.2 625.7 585.2Z"),"bearing",.26),
  // Three pillow-shaped bearings support the table axles below G-sharp.
  // The curved crank crosses the near ends, obscuring part of the first one.
  ...[[629.2,602.4,606.7],[639,602.1,617.8],[650.7,603.3,622.2]].map(([x,y,bottom])=>[
    metal(shape(`M${x-2.7} ${y+2}q2.3-1.6 5.2-.5l.3 ${bottom-y-1.8}q-2.2 1.8-5.8.8Z`),"shaft",.24),
    metal(cup(x,y,4.35,5.1,-7),"bearing",.28),
    wash(`M${x-1.8} ${y-1.1}q1.3-1.8 3.2-.7l-.5 2.5q-1.4 1.1-2.8-.2Z`,.41),
  ]),
  metal(shape("M624.5 602.7Q626.8 596.2 636.4 594.4L657 587.8L660.8 590.9Q652.1 595.7 638.1 599.4Q631.6 601.5 631.5 609.5L630.6 642L625.5 649.4Z"),"bar",.39),
  metal(shape("M638.3 620.4Q646.8 619.7 655.2 618.6Q662.1 617.6 666 620.3L666.7 623.7Q661.7 622.7 656.3 623L642 624.8L641.2 646.3L637 648Z"),"bar",.30),
  lever("M645.8 645.6Q662.1 641 676.2 641.6L678.6 649.2",5.2),
  lever("M657.3 657.2L674.6 652.9",4.5),
  hinge(628.6,608.2,7.5,6.2),hinge(638.8,617,6.8,7.3),hinge(648,623.3,7,5.7),
  metal(shape("M654.6 601Q657.1 597.9 666.5 599L673.4 598Q669.8 611.3 675 622.2L681.1 626.2L667.4 634.3L661.1 635.4Q657.7 628.7 658.2 618.5Z"),"guard",.40),
  metal(shape("M680.9 596.4L685.2 594.9Q683.5 606.2 682.6 618.6L680 628.2L676.9 626.1Z"),"guard",.36),
  metal(shape("M659.4 643.2Q666 638.6 679.7 632L678 649.7L677.1 660.9L666.7 655.7L664.3 649.1L658.2 648.1Z"),"guard",.40),
  metal(shape("M655.5 581.1Q662.1 573.9 672.4 571.6Q680 570.1 687.4 574.6L684.8 592Q674.9 596.5 665.7 596.3Q654.7 596.2 651 590.8Z"),"guard",.40),
  ebonite(shape("M675.8 602.5Q679.1 601.5 680.2 604.2L679.7 616.1Q679.3 621.9 677.9 622.6Q675.7 622 674.7 616.3L673.5 607.8Q673.2 604.8 675.8 602.5Z"),.17),
  ebonite(shape("M668 635.8Q672.7 631.8 678.4 630.4Q679.5 632.1 678.8 634.5L676.9 640.6Q676.3 642.1 674.8 641.6L673 635.8L668.3 637.8Z"),.18),
];

// ---- The bell's rim: its bead, the bore inside ----
const rim = [
  bellMouth([867.8,413,197.7,60.8,25.4],"baritone"),
];

// ---- The right hand's stack: the cups and their arms, the pearls ----
const lowerStack = [
  shaft([[619,1015],[620,1123],[623,1258],[626,1371],[631,1557],[634,1668]],6.8,
    [[619,1030],[619,1049],[620,1104],[622,1215],[624,1304],[627,1400],[631,1560]]),
  // The little regulation column sits above the first cup. Both screw
  // heads and their shared shelf belong to this upright.
  postStem(619,1022,604.2,1020,4.2),
  // A single bearing is visible between the two crossarms. The slotted
  // end is seated in the short barrel directly above the lower arm.
  metal(cup(550.7,1033.5,7.4,6.7,-9),"bearing",.23),
  metal(cup(545.9,1033.3,4.6,5.1),"shaft",.23),
  wash("M545.4 1031.3Q548.4 1030.6 547.8 1034.1L545.5 1035.1Q543.5 1033.4 545.4 1031.3Z",.56),
  cupFinger([611,1021.7],[541.5,1023.7],5.7),
  cupFinger([611,1045.1],[532,1048.1],5.2),
  shaft([[612.2,1021],[612.2,1075.4]],5.2),
  metal(shape("M596.3 1069.4Q608.1 1065.8 621.6 1067.3L626.8 1069.8L623.3 1073.3L598.4 1074.6Z"),"bar",.35),
  hinge(612,1072.6,8.1,6.3), ball(612,1076.9,3.5,1.8),
  hinge(541.5,1023.7,7.2,5.9), hinge(532,1048.1,7.7,5.9),
  ball(612,1022.2,4.7,5.1),line("M610.8 1019.6L613.5 1023.9",.31),
  ball(612,1046,4.7,4.5),line("M609.8 1046.4L614.4 1045.4",.31),
  pillar(626,1033,618.2,1032.2,4.3),
  pillar(620.8,1006.1,587.5,1000.9,4.8),
  toned(cup(591.8,1205.7,38.8,43.6,14),.54),
  pad(599.4,1208.4,37.6,40.8,8),
  cupFinger([639.2,1216],[567.9,1217.3],6.1),
  // The F pearl stands off the low edge of the cup. The short fork
  // behind it returns to the right; the E touch has its own long arm.
  metal(shape("M636.8 1203Q616.6 1200.7 593.5 1201.5Q588.9 1201.8 588.6 1204.3Q589.7 1207.5 594.6 1207.2L635.7 1207Z"),"bar",.37),
  metal(shape("M575.1 1227.5Q580 1229.2 583.6 1233.6L585 1240.8L577.5 1245.7Q578.6 1235.3 575.1 1227.5Z"),"bar",.30),
  metal(shape("M637.8 1294.5Q623.9 1296.3 610.9 1299.1L579.6 1302.5L579.5 1308.4L609.2 1305.6Q626.2 1303.3 640 1299.5Z"),"bar",.36),
  pillar(629.6,1277.3,604.1,1275.7,4.5),
  toned(cup(593,1388,39.3,44.5,12),.52),
  pad(599.6,1391.6,38.9,41.8,8),
  cupFinger([639.8,1393.4],[579,1398.2],6.1),
  cupFinger([640.9,1364.1],[572.5,1375.8],7.1),
  pillar(629,1460,610.2,1454,5.1),
  pad(602.2,1552.3,41.2,45.8,5),cupFinger([643.5,1553.5],[576.3,1561.4],6.4),
  pillar(633,1615,614,1610,5),
  button(577, 1247, 15.5), button(579, 1305, 15.5), button(572, 1375, 15.5),
];

// The side keys on the long rod, the two F sharp touches (oval pearls), their arms.
const side = [
  postStem(504.7,1118.2,525.7,1117.2,3.8),
  metal(shape("M488.2 1117.5Q496.6 1113.2 506.5 1114.4L512.6 1115.7L512.7 1119.3Q500 1117.8 491.7 1122.9Z"),"bar",.32),
  shaft([[505.5,1118.1],[506,1223],[503,1329]],5,[[506,1190],[505,1236],[503,1303]]),
  shaft([[525.8,1122],[526.3,1152],[525.3,1164.8]],6,[[525.8,1125],[526.3,1154]]),
  taper(through([[528,1123],[515,1130],[507,1148],[503,1174],[494,1188]]),[[0,5],[.6,6],[1,7]]),
  taper(through([[529,1154],[519,1164],[516,1194],[511,1218],[495,1233]]),[[0,5],[.65,7],[1,6]]),
  pillar(487.4,1266.4,551.5,1264.8,3.5),lever("M502 1329L527 1323",4.7),
  pillar(505.5,1310.3,552.7,1318,4.2),
  metal(shape("M526.1 1158.9L529 1158.6Q527.7 1165 525.2 1168.6Q523 1172.4 521 1176.2L518.5 1177.5L519.7 1172.8Z"),"bar",.22),
  postStem(527.4,1157.3,544.9,1154.7,4.1),
  metal(cup(527.4,1157.1,4.6,5.3,-8),"bearing",.27),
  hinge(505.5,1118.3,6.7,4.7),
  metal(shape("M478.5 1117.3Q482.7 1112.7 487.8 1114L494 1117.6Q499.4 1122.2 497.9 1136.1L496.4 1164.2Q497.1 1168 500 1171.4Q496.1 1174.6 484.1 1173.4L482.6 1152.7Q481.2 1130.5 478.5 1117.3Z"),"guard",.40),
  metal(shape("M484.8 1178.4Q490.7 1178.8 498.7 1176.8Q497 1187.2 496.9 1203.2Q497.1 1214.8 499.2 1218.7Q494.4 1221.7 484.9 1219.5Q482.7 1200.2 484.8 1178.4Z"),"shaft",.36),
  metal(shape("M484.6 1224.8Q490.7 1226.4 498.7 1223.4Q495.7 1248.9 499.3 1259.9Q495 1263.6 483.6 1262.8Q482.1 1244.3 484.6 1224.8Z"),"shaft",.36),
  metal(cup(531,1275,11.9,26.6,3),"bearing",.38), metal(cup(530.4,1274.2,10.6,24.8,3),"pearl",.21),
  metal(cup(526.9,1322,25.9,12.4,37),"bearing",.38),metal(cup(525.9,1321.3,24.5,11.2,37),"pearl",.22),
  wash("M494 1183L497 1183V1217L493 1217Z", .32),
  wash("M493 1230L497 1229V1259L493 1260Z", .32),
];

// The E♭ and low C spatulas have facing, recessed edges. Each roller nests
// between the ears of its own touch. The visible gap is a taper at the left.
const pinky = [
  metal(shape("M485.4 1396.6Q490.3 1398.2 497.2 1396.7L504.6 1394.2L507.1 1401.3Q494.1 1401.6 486 1402.7Q483.6 1401.2 485.4 1396.6Z"),"bar",.29),
  metal(shape("M483.2 1436.2Q491.6 1437.8 499.5 1437.2L505.1 1440.9L502.8 1444.9Q496.2 1440.6 483.2 1441.8Z"),"bar",.27),
  // Both key tops roll over at the right. Their thin sidewalls catch a
  // darker reflection before the metal disappears behind the body.
  metal(shape("M497.2 1398.3Q501.5 1391.6 506.9 1391.8Q510.4 1391.8 513.7 1393.4C521.7 1394.5 530.8 1396.3 534.9 1398.3Q541.1 1400.5 540.1 1407.4L538.9 1419.9Q538.1 1426.2 536.8 1430.5L529.1 1429.7L527.8 1420.4Q523.4 1417 516.3 1415Q507.1 1412.2 499 1411.5L497.8 1420.9L492.6 1420.2Q490.9 1417.7 492.8 1409.4Q493.8 1403 497.2 1398.3Z"),"guard",.32),
  metal(shape("M493.2 1423Q495.8 1423.3 500.2 1425.2L500.2 1433Q508.9 1438.7 521.7 1440.9L531.9 1441.3L533.3 1431L538.7 1431.5Q539.1 1441.4 536.3 1453.6L533.4 1465.1Q531.1 1469 526.3 1468Q521.6 1467.7 516.4 1464.9L505.3 1461.1Q500.7 1459.4 498.8 1454.6L495.7 1446.1Q494.6 1443.2 492.1 1442.1Q490.6 1438.3 491.3 1430.4Z"),"guard",.32),
  wash("M538.9 1401.9Q540.5 1407 537.7 1426.9L535.7 1430.1Q537.4 1420.1 537.9 1411.9Z",.30),
  wash("M538.2 1434.7Q538.5 1448.2 533.5 1463.5L531.9 1465Q535.3 1450.5 538.2 1434.7Z",.31),
  ebonite(shape("M499.4 1410.9Q505.7 1411 515.3 1414Q524.9 1416.9 528.3 1419.8Q529.3 1420.9 528.9 1424.5L528.4 1429Q527.7 1430.3 524.8 1429.7Q509.6 1426.7 498.2 1420.4Q497.3 1419.8 497.7 1417.1L498.3 1412.6Q498.5 1411.2 499.4 1410.9Z"),.17),
  ebonite(shape("M500.6 1424.9Q513.1 1425.7 526.6 1430.2L532.7 1432.1Q533.5 1433.1 533 1437.3L532 1441.4Q531.3 1443 528.4 1442.8C519.6 1442.3 506.1 1438.4 499.8 1434.4Q498.7 1433.5 498.9 1430.4L499.1 1426.4Q499.2 1425.2 500.6 1424.9Z"),.17),
  ["finish","M498.7 1413.4Q512.4 1414.3 526.7 1420.9Q528 1422.4 527.4 1423.5Q511.3 1417.1 498.4 1416.4Z","ebonite"],
  ["finish","M500.3 1427.3Q513.1 1428.3 531.9 1434.6L531.5 1437Q513.9 1431.3 499.9 1430Z","ebonite"],
];

// A guard folds away from its pierced front face into the long mounting
// tongue. The opening above and below that tongue shows the curved cup
// wall and, farther back, the rear guard strap. All four were measured
// independently because the projection changes down the bell.
function bellKey(x, y, rise, drop, footX, footY, spread, tilt, armRoot) {
  const height=(rise+drop)/2, cupY=y+(drop-rise)/2;
  const points=list=>list.map(([u,v])=>[x+u*spread+v*tilt,y+v*(v<0 ? rise : drop)]);
  const end=(footX-19-x)/spread;
  const guard=points([[-17,-1],[-6,-.985],[7,-.94],[19,-.84],[27,-.67],[32,-.48],[38,-.31],[52,-.22],[end-10,-.15],[end,-.115],[end,.045],[end-9,.075],[53,.16],[40,.25],[33,.38],[28,.61],[19,.84],[7,.96],[-6,1],[-17,1.015],[-16,.77],[-12.7,.50],[-9.5,.28],[-12,.12],[-12.7,-.06],[-11.3,-.24],[-8.9,-.44],[-13,-.71]]);
  const windows=[
    points([[-9.2,-.802],[-4.8,-.77],[1.5,-.66],[7.4,-.50],[11.3,-.335],[12.2,-.22],[10.8,-.21],[3.3,-.31],[-2.2,-.46],[-7.2,-.65]]),
    points([[12.5,.20],[11.3,.40],[5.3,.64],[-3.2,.78],[-10.2,.81],[-8.2,.65],[-3,.47],[3.3,.31]]),
  ];
  return [
    metal(farStrap(-1),"guard",.26), metal(farStrap(1),"guard",.26),
    // The recessed pad has a warm dark edge and a different curvature
    // from the far guard rail. A crescent of bell wall shows between them.
    toned(shape(cup(x+42*spread,cupY-1.6,32.8*spread,height*.88,-10)[1],.28),.53),
    pad(x+(armRoot ? 31 : 42)*spread,cupY-2.1,(armRoot ? 36 : 28)*spread,height*.89,-4),
    armRoot ? cupFinger(armRoot,[x+36*spread,y-5.5],5.3) : [],
    // The foot stays soldered to the bell while its screw passes through
    // the bent end of the guard. There are also feet at its top and toe.
    ...[-1,1].map(side=>[
      metal(loop(points([[3,side*.95],[16,side*.94],[34,side*.91],[46,side*.93],[48,side*.99],[42,side*1.03],[16,side*1.04],[3,side*1.02]])),"bar",.32),
      metal(loop(points([[20,side*.965],[27,side*.92],[37,side*.91],[42,side*.943],[41,side*1.04],[36,side*1.06],[24,side*1.035]])),"bearing",.30),
      line(through(points([[37,side*.926],[38.3,side*.98],[37.6,side*1.04]])),.30),
    ]),
    metal(rounded([[footX,footY-23],[footX+15,footY-.5],[footX+1,footY+24],[footX-13,footY+4],[footX-14,footY-5]],2.8),"guard",.34),
    metal(loop([[footX-23,footY-5.1],[footX-13,footY-5.7],[footX-10.6,footY-7.5],[footX-10.3,footY+5.9],[footX-14,footY+6.6],[footX-23,footY+5.1]]),"shaft",.32),
    pierced(guard,windows),
    wash(loop(points([[17,-.83],[26,-.66],[30,-.45],[30,-.26],[27,-.02],[29,.24],[28,.52],[21,.74],[12,.87],[21,.62],[24,.36],[24,.12],[24,-.27],[23,-.52]]))[1],.22),
    wash(loop(points([[27,-.53],[34,-.31],[46,-.22],[end-5,-.11],[end-4,.04],[51,.16],[38,.26],[29,.47],[27,.28],[28,-.02]]))[1],.47),
    metal(cup(footX-23.3,footY+.9,4.15,5.05,-6),"bearing",.26),
    line(`M${P(footX-24.65,footY-1.05)}l2.4 3.9`,.28),
    metal(cup(x,y,6,11.3,-4),"bearing",.34),
    toned(shape(cup(x-.7,y+.3,3.1,5.6,-4)[1],.26),.64),
  ];
  function farStrap(side) {
    return loop(points([[25,side*.99],[41,side*1.035],[53,side*.98],
      [65,side*.79],[73,side*.55],[79,side*.30],[85,side*.18],[end,side*.11],
      [end,side*.035],[80,side*.16],[73,side*.31],[68,side*.52],
      [61,side*.71],[51,side*.87],[39,side*.94],[27,side*.91]]),.31);
  }
}

const bellKeys = [
  // The cups rotate on the parallel barrels behind the pierced guards.
  // Short transverse stays are exposed between the moving sleeves.
  lever("M630 1096Q643 1094 656 1097L677 1097",4.8),
  shaft([[677.5,1291.7],[677.3,1388.4]],4.1,[[677.3,1341],[677.3,1360]]),
  metal(shape("M648.3 1297.7Q659.4 1295.8 673.5 1295.7L679.6 1294.1L679.9 1300.7Q669.8 1300.1 651 1302.5Z"),"bar",.31),
  metal(shape("M650.2 1381.9Q668.3 1380.9 677.9 1378.8L679.1 1385.2Q662 1388.7 650.1 1388Z"),"bar",.32),
  lever("M627 1334L652 1337L676 1337",5.5), pillar(635,1334,627,1332,4.1),
  cupFinger([676,1359.4],[624,1366.4],5.9),
  lever("M628 1590L651 1587L672 1584",5.2),
  shaft([[657.3,923],[656.2,1150],[656.1,1300],[655.2,1387],[653.7,1540],[651.7,1653],[656.5,1662.5]],8.1,
    [[656.9,1062],[656.3,1138],[656.1,1297],[655.3,1383],[653.7,1539],[652,1648]]),
  shaft([[666.9,925],[665.5,1149],[665.2,1299],[664.5,1386],[662.8,1541],[660.1,1649],[666,1659]],6,
    [[666.1,1063],[665.6,1142],[665.1,1302],[664.5,1386],[662.9,1542],[660.4,1650]]),
  bellKey(655,993,75,71.8,767.2,989.3,1,1.4,[619.2,985.9]),
  bellKey(655.5,1227,82,69,769.4,1219.3,.99,1,[631.1,1214.6]),
  bellKey(654,1472,83,62.4,769.3,1462.8,1.02,.1,[627.3,1458.6]),
  bellKey(651,1739,85.5,57.4,759.3,1730.6,1,-1.7,null),
];

// ---- The bow's keys: E flat's cup edge on at the left, low C's arm, cup and guard ----
const eFlatCup = [
  metal(shape("M498.7 1713.5Q506 1707.1 515.3 1710.9Q521.9 1712.6 526.7 1710.3Q520.6 1720.1 518.4 1738.5Q516.4 1755.8 520.7 1772.7Q507.1 1768.8 503.4 1756.7Q498.9 1739.4 498.7 1713.5Z"),"bearing",.28),
  wash("M507.2 1714.9Q515.8 1714 521.7 1713.2Q515.5 1736.4 517.3 1754.7L519.8 1770Q508.9 1764.5 507 1752.1Q504.5 1737.2 507.2 1714.9Z",.46),
  metal(shape("M498.3 1713.9L502.8 1713.4Q500.7 1735 504.2 1755.8Q506.4 1768.9 519.6 1772.6L520.5 1775Q507.9 1773.5 503.4 1766.2Q497.1 1755.9 496.8 1735.1Z"),"bar",.27),
];
const lowKeys = [
  // The stubby pivot on the bell is behind the low-C guard. Its diamond
  // foot is seen almost edge-on and connects to the guard with a short lug.
  metal(shape("M686.7 1890.8L710.6 1871.1L707.2 1894.5L697.2 1903.1L691.8 1913.7L685.4 1911.6Z"),"guard",.36),
  metal(shape("M687.2 1912.7Q690.1 1905.1 698.5 1898.2L703.2 1887.7Q706.1 1885.6 706.6 1888.9L704.4 1901.5Q696.7 1910.3 691.5 1915.3Z"),"bar",.32),
  metal(shape("M677.6 1914.9Q688.6 1911.3 693.7 1904.3L698.4 1906.1Q693 1917.4 677.9 1925.1Z"),"bar",.33),
  metal(shape("M487.8 1704.9Q502.9 1703.4 513.3 1698.2L518.1 1702.2Q507.9 1707.1 489.4 1709.2Z"),"bar",.27),
  metal(shape("M489 1710.8Q504.1 1706.1 518.9 1706.5L520.4 1710.5Q505.7 1710.3 489.4 1714Z"),"bar",.25),
  // The reach from the bell stack bends back into the low-C pad.
  // Its bearing is hidden by the near rim of the cup.
  metal(shape("M691.8 1793.1Q695.3 1832 675 1844.7Q664.6 1851.2 651.8 1855.5L647.1 1848.5Q668.4 1843.7 678.4 1834.7Q687.8 1821.9 687.1 1794.7Z"),"bar",.41),
  toned(cup(650.2,1887,38.2,47.5,-25),.56), pad(631.2,1884.7,37.4,43.8,-27),
  metal(shape("M484.8 1674.7Q504.2 1675.7 516.4 1694.7L574.5 1779.1Q603.5 1821.8 625.9 1844.2Q628.8 1847.6 630.3 1852.4Q626.4 1852.4 621.7 1847.7Q595.6 1821.1 570.9 1784.3L510.2 1697Q498.1 1681.5 484.6 1680.9Z"),"bar",.35),
  metal(shape("M484.1 1735.8Q503.6 1737.2 518.9 1743.2Q528.3 1748.3 538.1 1763.5L599.4 1853.8Q618.7 1884.1 643.2 1919.2L638.7 1924.6Q617.5 1894.3 591.9 1857.8L530.5 1767.6Q521 1752.1 514.7 1749.8Q500.7 1743.6 484.7 1742.9Z"),"bar",.42),
  hinge(486.5,1677.8,7.1,5.2),
  metal(shape("M481.9 1741.8Q486.4 1741.1 489.6 1743.2L489.1 1751.2L492.3 1757.2L491.3 1760.6Q487.6 1763.1 482 1760.6L479.4 1756.5Q479.3 1753.7 481.1 1750.7Z"),"shaft",.27),
  metal(shape("M484.3 1760.9Q487.9 1762 490.2 1760.8L490.1 1782.8Q487.9 1786.5 484 1784.6Z"),"shaft",.29),
  metal(shape("M553.8 1887.8Q562.3 1879.9 572.4 1879.5L582.3 1873.5Q585.3 1870.9 588.6 1873.6Q591.1 1877.8 586.3 1880.3L579.1 1885.6L563.3 1890.8Z"),"bar",.38),
  metal(cup(586.9,1875.4,2.9,5.8,-21),"bearing",.31),adjuster(566.4,1885.6,4.3,4.8),
  // The rolled lower edge turns away behind the pierced face. Through the
  // right window the back of that flange and the gold bow are visible.
  metal(shape("M617.8 1964.5Q643.7 1945 663.8 1924.9L678.5 1919.1C675.7 1951.8 651.1 1970.8 624.6 1971.1L612.1 1968.9Z"),"guard",.34),
  pierced([[551,1886],[556,1882.6],[562,1884.1],[579,1894.7],[599.5,1918.6],[608.8,1916.1],[617.5,1918.9],[625.7,1927.2],[639.5,1920.8],[655.5,1916.6],[672.4,1916.2],[681.1,1912.9],[680.3,1925.7],[674.6,1944.4],[658.2,1960.5],[639.4,1972.3],[618.4,1973.2],[600.2,1968.7],[579,1956.7],[563.3,1938.6],[554.6,1915.5]],[
    [[556.3,1907.1],[562.7,1906.8],[573.9,1912.9],[586.3,1926.8],[595.3,1940.9],[596.1,1955.6],[588.4,1953.2],[572.5,1938.6],[561.8,1921.6]],
    [[561.6,1891.3],[568.3,1892.8],[582.5,1905.1],[593.9,1918.3],[593.2,1923.8],[589.6,1924.2],[581.3,1917.3],[565,1902.5],[560.7,1897.2]],
    [[621.4,1964.8],[624.4,1953.2],[632.9,1942.6],[645.4,1934.6],[656.7,1932.7],[655.5,1942.3],[650.3,1951.6],[640.4,1958.7],[629.8,1963.2]],
  ]),
  wash("M670.1 1917.6Q674.2 1948.9 645.6 1965.7Q667.3 1958.3 675.1 1938.3L678.2 1917Z",.23),
  metal(cup(606.3,1942,11.9,14,-23),"bearing",.34),toned(cup(606,1942.7,5.8,6.1,-23),.63),
];

export default {
  outline: .84,
  head: [
    "The baritone sax, drawn (../art.ts): after Amati Kraslice's photo of its baritone saxophone (Wikimedia Commons, CC BY-SA 4.0), and like it under",
    "CC BY-SA 4.0. Built from its measured parts by scripts/drawings/baritone-sax.mjs.",
  ],
  width: 1068, height: 2000, scale: 0.29, box: [0, -100, 1290, 2060],
  marks: [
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
    { at: [370, 1030], text: ["RIGHT HAND"], hand: true },
    { at: [370, 1080], text: ["side keys"] },
    { at: [370, 1515], text: ["right pinky"] },
    { at: [112, 80], text: ["mouthpiece"] },
    { at: [385, 110], text: ["neck"] },
    { at: [400, 850], text: ["body"], to: [522, 850] },
    { at: [680, 2035], text: ["bow"], to: [680, 1962] },
    { at: [1062, 475], text: ["bell"], anchor: "start" },
  ],
  extra: {
    insets: [
      rearThumb("baritone", [552, 413], [175, 505]),
      { from: [640, 445], r: 100, at: [880, 130], zoom: 1.8, marks: [
        { key: "palm-e-flat", text: "palm E♭", at: [658, 350], to: [1160, -30.2] },
        { key: "palm-d", text: "palm D", at: [660, 456], to: [1160, 151.6] },
        { key: "palm-f", text: "palm F", at: [674, 534], to: [1160, 283] },
        { key: "front-f", text: "front F", at: [616, 403], to: [680, -30], minor: true },
      ], notes: [{ at: [880, -75], text: ["palm keys"] }] },
      { from: [675, 620], r: 50, at: [1040, 730], zoom: 2.5, marks: [
        { key: "g-sharp", text: "G♯", at: [674, 583], to: [1215, 645] },
        { key: "low-c-sharp", text: "low C♯", at: [680.1, 616.5], to: [1215, 725] },
        { key: "low-b-flat", text: "low B♭", at: [673, 647], to: [1215, 815] },
        { key: "low-b", text: "low B", at: [663, 620], to: [935, 910] },
      ], notes: [{ at: [1040, 580], text: ["left pinky"] }] },
    ],
  },
  groups: [
    ["the first bow, under the neck's clamp", [firstBow, bendLight]],
    ["E flat's cup, behind the bow's edge", [eFlatCup, sidePadLight]],
    ["the pierced stay between the body and bell", [bellBrace, braceLight]],
    ["the top bow's dome, the body, the bow, the bell (one tube), its bands, the bow's guard", [tubeParts, tubeLight]],
    ["the neck, its cork, the clamp", [neck, neckLight]],
    ["octave vents and linkage on the upper return", [upperBowKeys, ventLight]],
    ["the mouthpiece, the ligature and its screws", [mouthpiece, ligatureLight]],
    ["the two edge-on pads and their stop arms", [sidePads, stopLight]],
    ["the long rod down the left, the rods on the body", [leftRods, rodLight]],
    ["the cups down the body", [upperStack, cupLight]],
    ["the palm keys, the front F key", [palm, palmLight]],
    ["the left hand's pearls", [leftPearls, pearlArmLight]],
    ["the left pinky's table, the rods down from it", [table, tableLight]],
    ["the bell's rim", rim],
    ["the right hand's stack", [lowerStack, stackLight]],
    ["the side keys, the two F sharp keys", [side, sideLight]],
    ["the right pinky's plate", [pinky, pinkyLight]],
    ["the bell's four keys, each under its guard", [bellKeys, guardLight]],
    ["the bow's keys: low C's arm, cup and guard", [lowKeys, bowLight]],
  ],
};
