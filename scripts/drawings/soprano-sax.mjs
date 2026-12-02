// The soprano sax: Yamaha's YSS-875EX, from its maker's photo (Wikimedia Commons, CC BY-SA 4.0), 311 by 2000 here:
// the photo's 960 by 4516 scaled by 0.4596, then moved by -70.8, -19.35 (the instrument alone, its mouthpiece on).
// Seen from the front: the side the fingers' pearls are on, the bell down.
//
// How it's built (what's what in the photo, top to bottom):
//   - A straight cone. Mouthpiece (black, the ligature's band round it, its two screws to the left), the cork,
//     the neck (it comes off: the clamp with the maker's plate and the screw to the right holds it), the body,
//     and the bell: only a flare at the end, its rim seen from a little above (the near half of the rim's oval
//     shows whole, the far half only past the bell's sides).
//   - The neck's octave key lies down the front of the neck: its pad at the top, a long arm, the round boss
//     over its hinge (the maker's badge), then two legs astride the neck, the left one swept out to a foot
//     that the body's lever (a ball on an arm, left of the clamp) pushes.
//   - Down the left of the picture (the player's right): the long rods of the side keys and the high F sharp,
//     hung from two posts under the clamp. Their touches are further down: side E (a paddle with a lip at its
//     top), side C and side B flat (two bars), in a column; then high F sharp (a boot-shaped paddle) and the
//     alternate F sharp under it, nearer the body.
//   - At the top of the body, three small cups on the front (the highest notes' pads, each with a pointed arm
//     from the rods at the left) and one seen edge on at the right: the palm F key's, whose arm snakes down the
//     right side to its touch, the lowest of the three palm keys.
//   - The palm keys stand out to the right (the player's left): E flat on top, D behind and below it, reaching
//     furthest out, F lowest. The front F touch (a long oval) is just above the first finger's pearl.
//   - The left hand's stack: cups down the front, and on them the pearls: 1 (B), the small bis pearl, 2, and 3
//     on an arm out to the right. The biggest cup, under 3, is linked by a short rod to the G sharp touch.
//   - The left pinky's table, right of that: G sharp (an oval with a pearl inlay) on top, low B (a small block)
//     under it, low C sharp (a plate with a lip along its outside) beside that, low B flat (a plate, flat on
//     top, round below) at the bottom; a short roller between B and C sharp, a long one above B flat. From the
//     table three rods run down the right side to the low C sharp, B and B flat cups, which face the right and
//     are seen at a slant (tall narrow ovals); a fourth, thinner, ends at a post beside the C sharp key's guard
//     (a wire frame on the body).
//   - The right hand's stack: a cup above (F sharp's), then three big cups with pearls 1, 2, 3.
//   - The right pinky's touches, left of the body under the stack: E flat above, low C below, each with a
//     roller along the edge where they meet (both slanted down to the right). Their cups: E flat's on the
//     front at the right (seen at a slant), low C's big one standing off the left side, with a long pointed arm.
//   - Behind, not seen: the thumb rest and octave touch (in the rear view), the thumb hook.
//
// The thumb controls have their own rear view.
import { ball, ebonite, hinge, keyArm, keyRoller, lever, metal, mountedPost as pillar, postStem, shaft, adjuster, button, pad, toned, wash } from "./saxophones/surfaces.mjs";
import { body as bodyReflections } from "./saxophones/reflections/soprano.mjs";
import {
  bodyShadow, neckLight, ligatureLight, octaveLight, lowCupLight, sideRodLight,
  highKeyLight, upperStackLight, palmLight, lowerStackLight, bellKeyLight,
  tableLight, sideLight, pinkyLight,
} from "./saxophones/reflections/soprano-keywork.mjs";
import { rearThumb } from "./saxophones/thumb.mjs";
import { P, cup, line, loop, polished, rect, rounded, run, through } from "./lib.mjs";

// The body's two edges (measured: a straight cone), and the rim.
const L = (y) => 120.3 - 0.02942 * (y - 440), R = (y) => 171.3 + 0.03044 * (y - 440);
// The rolled wire is foreshortened. Its lowest point projects slightly to
// the left of the centre of the flare in the front photograph.
const rimOutline = "M16.9 1952.6C17 1936.6 65.2 1922.4 144.1 1921.7C217.8 1921.1 276.2 1934.4 276.4 1951.2C276.7 1966.4 219.7 1978.1 143.5 1978.8C72.4 1979.3 17.3 1968 16.9 1952.6Z";

const rim = [
  metal(["shape",rimOutline],"bar",.57),
  toned(["shape","M22.1 1951.8C22.8 1939.8 75.6 1927.4 144.5 1926.8C218.9 1925.9 270.2 1938.6 270.7 1951C271.2 1961.1 212.1 1970.4 144.6 1971C78.6 1971.8 22.5 1963.7 22.1 1951.8Z",.25],.57),
  wash("M17.9 1953.2C23.8 1965.7 80.4 1976.5 145.7 1975.8C211 1975.1 264.1 1964.5 274.8 1953.8C267.6 1967.3 212.4 1977.1 144.5 1977.8C77.7 1978.4 22.3 1967.6 17.9 1955.5Z",.38),
  wash("M24.1 1959.4Q33.7 1963.5 54.2 1966.4Q94.5 1974.6 148.7 1973.6C180.4 1973.2 211.3 1970.8 241.5 1965.7Q258 1961.9 269.1 1957.9C252.3 1967.4 195.9 1976.1 146.2 1976.3C91.3 1976.6 37.6 1967.8 24.1 1959.4Z",.20),
];
// The flare wraps to the front of the rolled lip. Its near edge follows the ellipse.
const body = ["open", run(
  "M25.6 1952.6C34.5 1945.3 49.2 1938.6 58.9 1929.4C73.8 1913.3 77.3 1888.7 80 1810",
  `M${L(440)} 440L${R(440)} 440L213 1810`,
  "M213 1810C216.3 1890.8 219.7 1913.1 234.8 1929.2C244.1 1939.1 259.4 1945.2 267.4 1951.5",
  "M267.4 1951.5C266.7 1959.2 208.7 1969.4 143.6 1970C84.8 1970.7 31.7 1962 25.6 1952.6",
)];

// The neck, its cork, and the clamp that holds it: the block with the maker's plate, the band under it, the
// screw to the right; the body's octave lever (a ball on an arm) at the left.
const brassBody = [
  polished(body, bodyReflections, [.08,.12,.19]), ["finish", body[1], "shaft"],
  // The straight soprano is seen from above its flare. The rear arc of
  // the lip peeks out at the sides; the bell wall hides its centre.
  // The straight highlight belongs to the flare. The projecting bell-key
  // stops are drawn with their hinge tubes in front of this surface.
  wash("M141 1452Q145 1454 149 1461L151 1605Q149 1733 151 1820L152 1910Q153 1936 158 1945Q148 1950 134 1946Q139 1927 138 1899L138 1771Q139 1632 137 1556Q136 1485 141 1452Z",.22),
  wash("M143 1474Q146 1469 148 1477L148.5 1770L149 1915Q149 1932 152 1942L140 1942Q144 1929 142 1906L142 1564Z",.16),
  wash("M84.2 1855C81.2 1898.2 79 1927.4 65.2 1942Q53.3 1951.5 34.8 1952.9Q57.5 1961.2 97.4 1963Q78.2 1956.7 81.1 1947.8Q83.4 1938.6 91.5 1932.7Q80.8 1927.4 84.2 1855Z",.15),
  wash("M205.7 1860Q208.1 1905.2 216.2 1925.1Q223.4 1942.8 246.8 1949.6Q236.5 1953.2 212.7 1955.5Q199.1 1957.1 185.8 1954.7Q208.9 1954.4 211.5 1944.3Q214.3 1936.2 208.3 1920.8Z",.20),
  wash("M29.8 1953.4C64 1962.7 94.8 1965.9 139.8 1966Q210.9 1966.3 261.7 1954.6C238.7 1964.5 185.5 1969.1 143.5 1969.3Q63.7 1969 29.8 1953.4Z",.30),
  wash("M70 1912Q67 1943 46 1951Q75 1964 116 1964Q91 1961 80 1952Q72 1944 73 1923Z",.22),
  wash("M212 1906Q215 1941 231 1947Q245 1950 257 1951Q242 1959 212 1962Q226 1954 223 1946Z",.28),
];

const neck = [
  metal(["shape", "M129.8 229.5Q127.7 303 123.2 372.8L121.3 395.2Q142.4 399.7 170.4 394.1Q166.6 329.1 164.3 229.5Z"], "shaft", .64),
  toned(["shape","M127.2 205.9Q147.5 202.9 166.6 206L166.6 230.3Q160.4 228.7 149 229Q134.7 228.2 130.4 232.2Q127.7 232.7 127.2 230.4Z"],.37),
  wash("M127.7 207.8Q131.9 206.6 135.7 206.4L135.1 228.6L130.4 230.2Q128.9 231.6 127.9 230.6Z",.21),
  wash("M159.8 206.1Q163.7 206.2 166.2 207.4L166.2 229.2Q163.5 228.7 161 228.9Z",.20),
  wash("M136.1 213.2Q135.2 211.2 136.7 210.8Q138.6 211.2 137.1 214.1ZM145.4 211.4Q146.2 210.1 147.5 211.3Q148.1 213.3 146.4 213.4ZM158.2 218.5Q156.5 217.1 157.7 216Q159.1 215.7 158.9 217.3ZM141.4 224Q140.9 222.9 142 222.3Q143.2 223.1 142.5 224.3Z",.29),
  // The neck vent is a chimney under the leather pad. It is nearly edge-on.
  metal(cup(156.4,245.4,8.4,11.9,10),"shaft",.4),
  toned(cup(158.2,244,9.1,12.7,10),.57),
  metal(["shape","M137.1 331.3Q141 330.3 145.1 335.6Q150.6 342.7 152 351.6L149.7 355.4Q145.5 352.8 142.6 346.2L136.4 336.1Z"],"shaft",.36),
  lever("M98 398Q128 395 141 384Q148 379 155 381Q170 384 177 396",[[0,3.8],[.58,4.7],[1,5.9]]),
  // The lifting rocker has an axle below its ball and a second, adjustable stop.
  // Both are visible in the gap between the receiver and the upper-stack pillars.
  shaft([[89,413],[87,454]],5.8),
  shaft([[106,428],[105.2,454]],5,[[106,437],[105.4,447]]),
  metal(["shape","M84 423Q87 419 92 422L121 425L122 432L91 430L83 430Z"],"bar"),
  metal(rect(101,431,108.7,437,1.3),"shaft"),
  pillar(89,412,119,410.9,6.1),
  metal(["shape","M119 413Q144 409 173 415V443Q148 439 120 442Z"],"shaft"),
];

// The octave fork turns behind the split receiver. The screw enters from
// the right through a tapered lug cast into the end of the band.
const receiver = [
  metal(["shape","M194.9 400.6Q198.5 401.2 199.1 399.9Q201.2 398.9 203.4 400L211.5 403.1L211 409.2L201 408.4Q198.9 408.1 198 407.2L194.5 407.4Z"],"bar",.32),
  metal(["shape","M201.8 399.6C208.5 399.2 217 399.5 223.1 400.3Q228.1 401.6 230.4 404.1L230 409.1Q229.8 410.9 228.6 411Q216.4 411 200.6 408.1Q201.9 406.1 201.8 403.3Q201.6 401.6 201.8 399.6Z"],"bar",.38),
  wash("M202.9 400.1Q215.6 399.7 223 400.8Q227 401.8 229.8 404Q227.7 406.5 218.5 405.8Q209.5 404.7 202.9 400.1Z",.37),
  metal(["shape","M185.6 393.8C192 394.7 196.2 396.5 197.2 400.2Q198.5 404.7 196.4 408.1Q194.2 412 186.2 412.4L183.2 410.9Z"],"bar",.37),
  wash("M188.2 409.5Q195.4 409.1 197.1 403.3Q197 410.7 187 411.9Z",.34),
  metal(["shape","M116.6 396.8C124.6 393.4 138.9 391.6 153.7 391.5Q170.8 391.1 181.2 392.8L188.6 394.4C190.6 398.6 191.2 405.1 188.6 410.4Q187.8 411.9 184.7 412.9Q178.7 415.7 174.1 421.2L171.5 420C154.3 417.1 137.2 417.8 121.4 420.1L117.5 418.8Z"],"shaft",.51),
  // The front facet and curved cheek share one continuous metal surface.
  wash("M143.7 393.6C153.6 392.1 175.5 392.5 182.3 394.4Q189.2 396.6 189 401.7Q188.4 406.2 180.4 408.1Q156.7 411.2 146 405.4Q140.2 402.3 143.7 393.6Z",.10),
  wash("M135.2 408.1C147 404.7 157.7 411.8 180.5 408Q178 411 171.3 412.9Q162.8 413.9 158.7 417.9Q148.8 417 136.6 418.2Z",.29),
  line("M180.6 392.8C180.9 397.5 181 403.7 180.6 407.5Q180.5 409.4 178.5 411.6Q175.7 414.9 173.3 419.4",.30),
  metal(["shape","M111.9 399.5Q115.7 396.2 121.7 395.1L126.1 396.2Q127.7 404.9 129.6 417.1Q125.1 419.4 116.8 419.6Q115.1 417.8 115 412.9Z"],"shaft",.37),
  toned(cup(138.7,401,2.3,4.6,7),.63),
];

// The front photograph looks onto the beak. The band's two openings expose
// the same ebonite underneath. Only the near thumb grips and the short
// portions of their barrels beside the band are visible from this angle.
const beak = ["shape","M116.6 97.4C117 83 119.9 34.6 121.8 23.8C122.9 17.1 132.4 13.7 140.4 14.1C149.5 14.2 156.5 17.5 160.7 24.3C167.9 36.2 175.5 75.5 177.1 96.9L179.5 159.4C180.4 171.2 176.1 180.1 175 190.1L173.1 204.7Q172.8 207.8 169.9 208.4Q146.5 206.6 124.3 208.8Q121.1 208.7 120.5 205.5L118.1 185.3Q114.2 169.7 114.4 159.4Z"];
const bandOutside = "M115.2 99.3L113.1 157.7Q112.7 160.9 114.1 160.9L121.2 158.9C141.1 154.6 164.1 156 179.1 161.6Q181.1 161.2 181 159.8L178.6 100.1Q173.2 96 162.8 94.8C146.4 92.8 129.5 93.8 115.2 99.3Z";
const bandOpenings = "M115 113.7Q119 110.3 122.1 110.5Q124.6 110.3 124.1 113.1L123.1 140.3Q122.8 143.3 119 144.3L114 145.7Z" +
  "M136.8 110.3Q145 106.5 155.2 107.6Q169.8 108.1 175 112.6Q177.3 114.8 177.6 118.3L178.4 143.8Q178.4 145.5 176.8 145.4Q157.7 144.1 136.1 141.5Q132.8 141.2 132.9 138.3L133.6 117.1Q133.9 111.8 136.8 110.3Z";
// Wind the openings opposite to the outer band so these really are holes.
const ligature = ["shape",bandOutside + bandOpenings];
function ligatureScrew(x, y, grip, bevel) {
  const point = (u, v) => P(x+u, y+v);
  return [
    metal(["shape",`M${point(-5,-1.7)}Q${point(-1,-1.9)} ${point(.1,-3.3)}L${point(3.1,-3.5)}L${point(2.4,4)}Q${point(-.8,4.7)} ${point(-1.6,2.4)}L${point(-5,2.2)}Z`],"bar",.22),
    metal(["shape",`M${point(2,-3.6)}Q${point(3.6,-5.7)} ${point(6.6,-5.8)}L${point(6.6,5.6)}Q${point(3.5,6.1)} ${point(1.7,4.1)}Q${point(2.5,.4)} ${point(2,-3.6)}Z`],"shaft",.23),
    metal(["shape",grip],"guard",.34),
    wash(bevel,.33),
  ];
}
const mouthpiece = [
  ebonite(beak,.43),
  ["finish","M119.7 88.4Q121.5 48.8 124 25Q129 16.8 139.8 15.6Q128.4 19.2 126.3 31.7L122.6 88.8Z","ebonite"],
  ["finish","M130.2 84.9Q140.6 81.8 159.7 88.2Q152.5 90.9 140.4 89Q134.7 87.8 130.2 84.9Z","ebonite"],
  toned(["shape","M121.8 206.6Q129.8 203.8 145 204.2Q163.1 203.4 172.4 206.3Q171.5 208.2 167 209.4L166.8 207Q146.4 204.9 127.5 207.8L127.5 210Q122.9 209 121.8 206.6Z",.14],.65),
  ligatureScrew(108.8,114.9,
    "M80.8 111Q81.8 104.9 87.6 104.4Q100.1 103.3 108.2 111Q110.1 113.6 108.1 117.4Q103.9 124.4 95.1 124.2Q87.6 124 83.3 119.3Q80.8 116.3 80.8 111Z",
    "M81.6 110.2Q84.4 116.8 91.4 119.9Q101.2 124.1 106.9 116.9Q104.8 122.9 96.3 123.6Q84.3 123.4 81.8 115Z"),
  ligatureScrew(107.9,155.8,
    "M80.4 150.4Q81.2 144.7 86.8 143.6C94.6 141.6 104.1 146.2 108.3 150.4Q110.5 154.2 107 159.4Q101.5 166.2 93.4 165.7Q85.6 165.1 82 160Q79.9 156.1 80.4 150.4Z",
    "M81.7 148.2Q82.3 158.2 92.8 162Q100.3 165.4 107.2 156.6Q104 163.6 97.9 164.8Q84 167 81.7 156.3Z"),
  metal(ligature,"shaft",.30),
];

// The neck's octave key: one outline (pad, arm, the hinge's ear at the left, the two legs), the boss on it.
const octave = [
  metal(["shape", `${run(
    through([[161.6, 230], [170, 233.5], [173.6, 242], [172, 250], [169, 256.5], [168.8, 270.5], [170, 287], [173, 298], [180, 311], [183.9, 320], [183.9, 330.6], [181.5, 340], [178.4, 346.3], [179, 354.7], [182.7, 366.7], [186.3, 380], [188.7, 390.8], [189.3, 395]]),
    through([[180.3, 395], [179, 386], [175.4, 373.9], [171.8, 364.3], [168.2, 357.1], [162.2, 354.2]]),
    through([[162.2, 354.2], [155, 361.9], [149, 371.5], [144.2, 380], [136, 387.5], [125, 392.5], [112, 396.5], [100, 399]]),
    through([[100, 399], [94.3, 396.8], [96.1, 394.2], [105.7, 393.4], [117.7, 390.4], [128.5, 384.3], [138.2, 375.9], [144.2, 367.5], [148.4, 358.3], [150.2, 349.9], [149, 341.5], [144.2, 335.4]]),
    through([[144.2, 335.4], [137, 333.6], [131, 330.6], [129.1, 324.6], [131, 319.8], [137, 316.2], [144.2, 311.4], [151.4, 304.2], [156.5, 294.6]]),
    through([[156.5, 294.6], [156, 270], [156.2, 256], [152, 251], [149.6, 242], [153, 233.5], [161.6, 230]]),
  )}Z`],"guard",.49),
  metal(cup(161.8,325,15.7,16.3), "bearing", .50),
  wash("M155 253L160 255L159 296Q158 309 143 315Q154 305 154 294Z",.32),
  // Rolled edge of the neck key where the shank widens over its pivot.
  wash("M132 324Q139 317 146 313Q158 305 161 292L160 258L163 256L164 293Q165 310 150 318Q144 323 144 331Q144 334 148 338Q135 337 132 331Z",.30),
  wash("M139 336Q150 337 155 347Q153 362 142 375Q151 360 150 351Q148 342 139 336Z",.38),
  metal(cup(131.8,326.8,1.9,3.8,9),"bearing",.26),
  wash("M95 396Q117 395 135 381Q148 370 152 355Q147 377 133 387Q113 397 98 398Z",.35),
];

// Down the left: the side E key's arm up to its rod, the rods (from their posts' heads), the posts at their ends.
const leftRods = [
  // The two inner shafts run behind the high-key posts.
  shaft([[124.7,491],[124.2,558],[123.9,629],[121.8,733],[121.1,823]],5.3,[[124.5,532],[124.1,565],[123.9,577],[123.9,628],[123.3,653],[121.8,739],[121.2,789]]),
  shaft([[149.5,525.7],[148.7,586],[146.7,653.5],[143.3,714.7],[142.9,737.3],[139.7,803]],4.6,[[149.2,544],[148.7,564],[148.5,586.3],[145.6,685],[142.9,735]]),
  // The foot of the palm-side bearing is behind the lowest high-key cup.
  // Its stem emerges below the rim and reaches the ball beside the long arm.
  shaft([[186.4,538.6],[187.2,553],[188.7,584.7]],6.5,[[187.1,551.5],[188.2,575]]),
  postStem(186.4,538.6,163.6,545,5.8,cup(163.6,545,5.6,8.4,3)),
  // The narrow rod between the two side-key axles starts lower down. The
  // space directly below the neck receiver is open between its two posts.
  // The thin side shaft turns in a small bearing below the first high
  // pad. The outer rod partially covers its mounting arm.
  metal(["shape","M86.3 478.8Q91.9 476.5 96 477.1L106 477.5L107.7 483.6L99 485.9Q95.1 487.3 91.9 485.3L86.4 486Z"],"bar",.36),
  metal(["shape","M90.8 496.9Q93.1 494.1 98.6 490.8L106.6 484.9L109.3 489.5Q102.7 496.7 95.1 500.1L90.8 501.9Z"],"guard",.32),
  shaft([[93,485],[89.7,650],[84.3,907.3]],4.2,[[92.6,514],[90.8,584],[86.6,802]]),
  ball(93.7,481.8,4.3,4.8),
  shaft([[96.6,519],[94,667],[88.8,872]],3.3,[[96.4,529],[95.7,587],[91,780]]),
  lever("M95 518Q99 511 105.8 513",4.2), hinge(95.9,530.7,5.2,5.1),
  pillar(97.4,515.1,131.9,514.7,6.4,cup(131.9,514.7,5.2,9.4,-5)),
  shaft([[86,461],[75.2,877.3]],7,[[85,472],[82,582],[78,697]]),
  shaft([[107.9,461],[102,871]],8.8,[[107,488],[106,533],[105,577],[104,621],[104,661],[103,709],[103,732],[102,783]]),
  postStem(114.9,454.7,135.2,456,7.3,cup(135.2,456,5.9,10.1,-8)),
  metal(cup(117.1,454.9,7.8,7.5),"bearing",.35),
  metal(["shape","M85.2 449.4Q90.8 450.3 95 450.2L108.5 448.9L108.7 459.4L95 460.1Q90.7 459.5 85.6 460.8Z"],"bar",.32),
  ball(85.1,454.3,9.0,9.4), ball(107.9,453.3,8.6,8.7),
  postStem(114.1,875.9,129.1,877.3,6.9,cup(129.1,877.3,5.3,9,-14)),
  metal(cup(115.7,876.1,6.7,6.4,-5),"bar",.29),
  shaft([[65.4,877.7],[64.2,908.7],[62.7,947],[62,981],[61,1037]],5,[[62,982],[61,1026]]),
  metal(["shape","M39.4 924.4Q44 910.2 56.9 905.5Q62.3 903.6 68.2 903.9L90.7 904.1L90.4 912.4L70.1 912.4C59.7 911.8 52.3 918.7 47.8 930.6Z"],"guard",.42),
  // The screw passes through the shelf. Its small side head projects to
  // the left. The upright behind it continues past the curved lower arm.
  ball(63.4,877.8,5.9),
  shaft([[56.6,885.1],[56.6,899.5]],6.3),
  metal(["shape","M49.3 892.5Q50.3 892.1 51.9 892.4L54.3 892.7Q55 896.2 54 899L49.4 898.8Q48.2 897.3 49.3 892.5Z"],"shaft",.28),
  metal(["shape","M61 879Q68 878.1 75.6 878.4L77.5 886.2Q68.3 886.6 57.1 887.3Q52.9 887.7 51.5 886.4L51.6 881.2Q53.3 879.4 61 879Z"],"bar",.42),
  shaft([[75.3,875.7],[75.3,886.6],[74.5,917.1]],8.7,[[75.2,879],[75.1,886.5],[74.6,912.9]]),
  shaft([[88.8,873],[88.1,920.5]],5.4,[[88.5,898],[88.4,908]]),
  shaft([[92.4,868],[91,920.5]],6.1,[[91.8,899],[91.3,909]]), hinge(91.4,906.8,8.2,7),
  metal(["shape","M81.8 916.8Q78.6 932.7 79 945.7L79.3 968.6Q79.7 978 75.4 980.6L64.8 982.7L62.2 986.1L62.7 1000.9Q69 1000.7 75.6 994.4L83.9 983.6Q88.7 979.4 99.3 978.9L101 971.3L84.7 971Q83.4 965.4 84.9 955.2L86.2 945.4Q87.2 942.1 92.4 941.9L103.1 941.5L104.1 935L89.3 935.2Q86 936.1 85.5 940.5Q83.7 932.7 86.8 925.4L89 917.2Z"],"guard",.45),
  pillar(74.8,920.8,104,919,7.2),
];

// The highest notes' cups, each with its arm; the palm F key's cup, edge on.
const topCups = [
  // The top arm starts on the outside shaft and crosses BEHIND the
  // second shaft. Its inner end curves up along the top pad.
  hinge(86,469.2,9.5,6.7),
  metal(["shape","M84.6 465.9L102 468.3L103 473.2L85.7 472.3Q82 472 82.7 469Z"],"bar",.40),
  pad(162.8,467,14.4,15.4), pad(134,492.8,10.5,12.4), pad(163,522.4,14.3,15),
  metal(["shape","M109 468.3Q122 470.3 133 470.7Q143 471 151.6 467.8Q159 465.4 166.2 465.2Q166.6 466.2 163.6 467.4Q149 474.4 139 475.4Q127 476.3 110 473.5Z"],"bar",.4),
  shaft([[107.7,461],[107.1,487.7]],8.7),
  hinge(107.3,491.2,11.5,6.8),
  metal(["shape","M108.5 489.8Q117.1 490.9 124.3 489.3L128.1 488.3Q130.4 487.6 130.7 490.5L130.8 495.4Q130.5 497.4 127.9 497.4L124.1 497.1Q118.2 496.1 108.7 496Z"],"bar",.4),

  shaft([[107.1,497],[106.7,525.8]],8.7),
  hinge(106.6,529.4,11.4,7.2),
  metal(["shape","M108.2 526Q126 528 138 527.2Q147 526.7 155 522Q162 518.4 168.1 518.7Q162.8 526.1 148 531Q135 534.4 109 531.7Z"],"bar",.41),
  toned(cup(177.8,496.3,7.1,14.4,-5),.64), metal(cup(181,496.3,5.2,14.2,-5),"cup",.43),
];

// The left hand's stack: its cups, their arms from the rods, the 3rd finger's arm, the rod to G sharp.
const upperStack = [
  // The intermediate rocker stands proud of its rib; its two small screws
  // and curved lower toe sit in front of the hinge, beside the B and bis pearls.
  lever("M106.1 630.3L128.2 630.7L136 632.2",4.9), hinge(105.4,630.3,9.6,5.2),
  shaft([[119.4,632],[118.7,657.8]],4.9,[[119,642.8],[118.8,650.2]]),
  metal(["shape","M116.6 644.3Q118.2 641.6 121.5 642.8L125.7 644.3Q127.3 645.6 126.6 647.8L123 649L117.2 647.7Z"],"bar",.32),
  pillar(115.8,551.7,137.8,551.9,6.1,cup(137.8,551.9,5.1,9.6,-10)), pillar(121.5,706,143.5,705,5.8),
  pillar(120,739,142,735,5.4), pillar(120,805,140,803,5.4),
  [[105,574,10.5,7.6],[103,660,10.5,7],[102.2,780,10.4,7.1],[89.6,821,9.5,7.2],[90.8,862,9.8,7.2]].map(p=>hinge(...p)),
  metal(["shape","M201.4 848Q204.1 846.8 206.5 848.6Q207.5 852.5 212.1 853.2L236.1 851.9L238.2 856.8Q235 859.5 230 859.8L210.5 862.1Q207.8 862.4 207.8 865.2L207 869.4Q203 870.6 200.6 868.6Z"],"bar",.32),
  wash("M205.7 850Q208.5 854 212.5 854.3L229.3 853.6Q223.6 856 209.5 857.6Q207.2 858.5 206.7 864.5Z",.32),
  pad(170.5,663.5,30.5), pad(168.5,722.5,24), pad(169.6,784.5,26), pad(169,866,36),
  metal(["shape","M103 657.9Q114 655.7 124 654.5Q136 654.5 144 656.9L150 655.9L151.7 661.6Q145 663.2 141 661.4L129.5 660.6L113 662L102 664Z"],"bar",.39),
  metal(["shape","M102 777.6L148.7 778Q160 778.8 165.8 780Q168.4 781.8 167.8 785.9Q162.7 787.1 157.7 784.6L104 783Z"],"bar",.4),
  keyArm([90,862],[192,864],8.3),
  lever("M91 821L187.2 819",7),
  metal(["shape","M130 659Q136 655 140 659L139 679Q136 700 136 718Q136 727 128 731L117 732L117 727Q127 724 128 715Z"],"shaft"),
  adjuster(134,665.6,4.5), adjuster(133.2,686.5,4.2),
  metal(["shape","M118 718.5L146.8 718Q152.5 718.4 154.3 715.9L157.6 716.4L157.8 723.4L150.2 724Q144 721.9 118.3 724Z"],"bar",.42),

];

// The palm keys: D's arm and blade (behind), E flat's arm, F's arm all the way from its cup, then the blades
// of E flat and F. The front F key: its arm from the left, its touch.
const palm = [
  // These webs are continuous into their blades. The foremost S-shaped arm
  // masks their inner roots. The upper blade crosses the end of the D web.
  metal(["shape","M184 602Q200 600 214 609Q226 619 239 620L244 629Q234 625 230 628L230 636Q229 641 225 639L220 624Q209 617 192 622Z"],"guard"),
  metal(["shape","M189 627Q202 632 215 639Q231 647 257 647L266 662L264 674Q255 664 241 659Q219 649 207 657Q197 663 190 673Z"],"guard"),
  metal(loop([[258,662],[265,651],[272,662],[280,687],[282.4,703],[281,714],[277,717],[273,714],[266,695],[259,674]]),"guard"),
  metal(["shape","M171.7 576.4Q174.3 572.4 178.4 574.7Q181.1 576.8 182.3 581.5L189 581.6Q196.8 579.6 202.3 587.7Q209.9 597.6 204.4 608.9Q199.8 616.2 197.1 626.9L196 644.2L187.4 641.6L185.1 621Q182.6 611.3 184.8 602.2L176.4 591.4Q171.5 587.4 171.7 576.4Z"],"guard",.37),
  metal(["shape","M162.3 580.4Q166.1 574.8 173.9 577.7Q180.3 582.4 180.4 592.4Q180.8 602.9 175.2 605.5L172.6 602.3Q176.3 596.7 175.1 589.4Q173.8 582.7 169.2 581.2Q166.9 581 166.1 585.2Q165.6 591.1 169.1 596.6L166.8 599.4Q158.9 590.1 162.3 580.4Z"],"shaft",.30),
  metal(["shape","M180 486Q187 480 190 496L198 553Q200 569 208 581Q221 597 217 606Q201 632 205 651Q208 673 228 691Q238 699 245 701L248 713L245 733Q234 708 215 701Q205 695 197 704Q190 709 188 706Q196 690 197 678L197 653Q192 630 202 609Q207 600 202 594Q192 581 188 563L182 510Z"],"guard"),
  // The head and sleeve project in front of the long arm at its pivot.
  hinge(187,549.6,8.2,5.7), ball(186.4,538.6,5.8,6.1),
  pillar(188.7,584.8,173,585.8,5.3), pillar(197.3,598.5,185,599.5,4.5),
  pillar(194,618.5,179,618,5.1),
  // Three front-F transfers appear between the palm shafts and the pearls.
  // The ends visible at the left wrap around the main stack hinge tubes.
  metal(["shape","M107 607.8L145 609.8L158.6 610.9L161.4 613.9L158.6 615.9L106.7 614.6Z"],"bar",.38),
  hinge(104.3,611.4,9.6,5.8), toned(cup(196.7,597.7,2.1,2.2,-4),.76),
  metal(["shape","M142.8 556Q148 554.9 153 555.5L187.4 555.8L191.8 558.2L188 562L157 562.2L144 561.2Z"],"bar",.4),
  hinge(147.1,558.8,5.8,5.2),
  metal(loop([[228, 616.7], [240, 617.9], [248, 620.1], [254.9, 633.3], [260.6, 649.4], [266.3, 665.4], [269.2, 675.7], [268, 680.9], [262.9, 682.6], [258.3, 675.7], [252.6, 663.1], [246.8, 649.4], [242.8, 635.6], [237.7, 627.6], [229.7, 625.3]]),"guard"),
  metal(loop([[233, 693.5], [240, 697.5], [249.1, 707.8], [257.2, 722.7], [262.9, 738.7], [265.8, 752.5], [265.2, 763.9], [260, 768.7], [256, 759.3], [250.3, 743.3], [244.6, 728.4], [240, 714.7], [237.7, 704], [231.5, 699]]),"guard"),
  metal(["shape","M108 571L160 571Q172 571 178 581Q190 593 188 611Q187 625 178 632Q165 641 159 629Q156 620 163 606Q171 595 169 586Q168 579 159 578L108 578Z"],"guard",.55),
  wash("M163 630Q172 628 176 616Q182 602 178 591Q185 599 183.5 613Q182 626 175 631Q168 636 163 630Z",.34),
  wash("M230 627L232 627L230 638L227 639L225.9 636Z",.34),
  wash("M243 704Q252 717 259 738L258.6 741Q253 733 250.5 724L244 710Z",.37),
  wash("M176 583Q188 595 184 613Q182 627 172 632Q180 623 179 610Q178 599 179 593Z",.31),
  wash("M243 628Q258 652 266 676Q260 671 256 661Z", .32),
  wash("M242 709Q258 727 264 755Q256 743 251 731Z", .32),
];

const leftPearls = [
  // The bis and A finger touches are soldered to their cups. The
  // transverse key arms end on the cup faces below the pearl bezels.
  metal(["shape","M184.9 815.4Q192.7 816.1 197.4 813.3L205.5 809.3L208.6 820.5Q199.5 823.5 194.9 821.2L185.3 822.1Z"],"bar",.36),
  button(176.1, 664, 21.3), button(178, 706, 16), button(182.6, 756.8, 23), button(212.3, 816, 22)];

// The low cups on the right side (seen at a slant), their pointed arms, the C sharp key's guard, E flat's cup;
// then the rods down from the table, each to the post at its end.
// These three cups face across the cone. The two open bell keys show
// the chimney, air, leather and the rolled metal edge in that order.
// The cap is almost edge-on. Its driving arm comes around the near edge.
const lowCups = [
  // The lower-stack E-flat cup sits behind the right-hand little-finger axle.
  metal(["shape","M159 1306Q165 1291 182 1289Q194 1291 198 1307L198 1347Q194 1365 179 1368Q168 1369 160 1361Q151 1351 154 1331Z"],"shaft"),
  toned(cup(181,1330.4,18.3,38.3,8),.64),
  metal(cup(187.2,1330.2,19.1,38.5,8),"cup"),
  // C-sharp closes against the rim of its chimney, below the short stop assembly.
  metal(["shape","M193 1474Q206 1462 214 1465Q225 1483 227 1513Q227 1546 216 1569Q207 1573 199 1565Q188 1545 187 1521Q185 1492 193 1474Z"],"shaft"),
  toned(cup(209.8,1515,10.8,53.8,-3),.65), metal(cup(216,1515,9.5,54.2,-3),"cup"),
  // The body end of each chimney is flared into the cone.
  metal(["shape","M198 1595Q201 1589 209 1591Q216 1591 222 1601Q228 1619 228 1644Q227 1667 218 1680Q211 1684 204 1683Q194 1673 193 1641Q193 1616 198 1595Z"],"shaft"),
  wash("M202 1594Q208 1589.7 213.8 1594.7Q203.9 1600.2 201.4 1615.7Q197.1 1644.1 203.8 1669.3Q207.1 1678.8 214.4 1681.1Q205.2 1688.3 198 1671.5Q188.6 1644.1 195.9 1611.9Q197.3 1600.3 202 1594Z",.42),
  toned(cup(215,1637.3,6.7,37.6,-2),.59),
  toned(cup(230.5,1639.8,13.8,49.8,-2),.72),
  metal(cup(236.5,1640.2,10.8,50,-2),"shaft",.41),
  wash("M240 1596Q247 1619 245 1651Q244 1674 238 1684Q243 1656 241 1634Q240 1610 236 1597Z",.22),
  metal(["shape","M202 1714Q207 1704 213 1707Q222 1713 225 1738L226 1768Q224 1789 216 1796L209 1798Q199 1791 196 1774Q192 1742 202 1714Z"],"shaft"),
  wash("M204.1 1711.7Q208.5 1706.1 214.9 1710.4Q205 1720.8 203.5 1739.4Q200.3 1770.8 207.8 1789.6Q210.5 1795.5 215.7 1797.1Q207.4 1801.6 200.6 1786.2Q192.1 1761.7 198.2 1727.7Q200 1717.8 204.1 1711.7Z",.43),
  toned(cup(215.8,1752.1,7.4,41,-2.8),.57),
  toned(cup(233.2,1750.9,13.5,54.9,-2),.74),
  metal(cup(241.5,1751.4,11.3,55.7,-2),"shaft",.41),
  wash("M245 1701Q255 1730 252 1774Q250 1799 241 1806Q248 1785 248 1754Q249 1724 242 1704Z",.23),
];

// Side posts on the lower cone have broad oval soldering feet. Only
// their cylinders and terminal heads project out beyond the body.
function bellPost(x,y,footX,footY,rx,ry,radius) {
  return [
    postStem(x,y,footX,footY,Math.min(radius*.94,ry*.80),cup(footX,footY,rx,ry,-4)),
    ball(x,y,radius,radius*1.07),
  ];
}
const rightRods = [
  // Low C-sharp opening-stop mechanism, on a soldered rib with two pivots.
  metal(["shape","M161.8 1427Q161.6 1414 171 1412.4Q180.5 1410.9 183 1420L182.8 1550Q182 1563 172 1563.3Q162 1563.5 162 1552Z"],"shaft",.44),
  shaft([[172.5,1429],[173.1,1550]],5.1,[[173,1454],[173,1528]]),
  shaft([[190,1429],[190.5,1551]],9.5,[[190,1454],[190,1462],[190.5,1528],[190.5,1538]]),
  bellPost(190,1427.8,172.5,1427.5,8.2,11.7,6.6),
  bellPost(190.5,1552,173,1551.5,7.8,10.4,6.6),
  metal(["shape","M167 1453L174 1452Q179 1455 188 1454L194 1455L195 1460L189 1462L171 1461L167 1460Z"],"bar"),
  hinge(190,1457.8,10.6,6.6),
  lever("M172.8 1532Q187 1536 205 1532L226 1528",6.5),
  metal(["shape","M198 1470Q205 1461 209 1462L216 1470Q211 1480 207 1492Q200 1508 201 1527L196 1531Q193 1493 198 1470Z"],"guard"),
  bellPost(247.2,1470.4,205.6,1469.5,5.1,8.4,6.1),
  bellPost(235.2,1667.5,188.4,1666.2,12.4,20.4,7),
  bellPost(224.5,1783.3,185.6,1781.4,15.2,20.4,8.1),
  shaft([[231.4,932.9],[244.5,1385],[246.6,1464.7]],6.8,[[244,1383],[245.7,1442]]),
  metal(["shape","M202 1439L208 1437L246 1436L252 1438L252 1443Q249 1445 246 1444L207 1446L202 1445Z"],"bar"),
  hinge(245.9,1441,10.6,7.7),
  toned(cup(149.3,1586.3,2.7,4.7),.72),
  metal(["shape","M150.3 1582.1Q156 1581 166 1581.5L234 1582.8L240 1585.5Q241.6 1587.4 237 1590.4L229 1591L164 1589L151 1591Q148 1589 150.3 1582.1Z"],"bar",.39),
  // The C-sharp rod ends at its crank. Only the B and B-flat hinge
  // tubes continue past that cup to the two keys lower on the bell.
  shaft([[209.5,894],[209.5,923],[212,1380],[216.4,1530]],6.8,[[209.5,909],[212,1278],[214,1444]]),
  hinge(216.4,1531.6,8.2,6.1),
  shaft([[231.4,888],[231.4,925],[230.5,1380],[233.5,1580],[235.2,1663]],7.3,[[231.4,897],[231,1290],[233,1534],[235,1641]]),
  shaft([[220.6,890],[220.7,923],[219.9,1380],[219.5,1480],[221,1580],[224.5,1778]],11.6,[[220.7,912],[220,1302],[219.7,1443],[220.3,1532],[222.1,1642],[223.3,1704],[224.3,1767]]),
  // The upper stop spans the rear two shafts. Its tapped boss is at the far end.
  metal(["shape","M230.9 1583.2L236.2 1582.8L240.5 1586.8L237.4 1590.4L231.3 1591Z"],"bar",.34),
  hinge(234.2,1586.5,9.3,6.1),
  ball(247.2,1470.4,6.1,6.5), ball(235.2,1667.5,7,7.5), ball(224.5,1783.3,8.1,8.7),
  metal(["shape","M238.2 1519.4L242.4 1519.5L244.8 1521.1L244 1527.9L238.3 1528.6Z"],"shaft",.28),
  metal(["shape","M242.1 1525.7Q241.3 1521 243.5 1518.4Q247 1514.2 252 1514.8Q257.5 1515.1 259.4 1518.7Q260.5 1520.5 260 1524.2L251 1529.1L243.1 1528.2Z"],"bearing",.35),
  wash("M243 1523.8Q243.4 1518.2 248.6 1516.4Q255.1 1514.9 257.6 1519.1Q253.7 1516.5 249.8 1519.1Q247.7 1520.8 247.3 1524.9Z",.29),
  metal(["shape","M226.9 1530.6Q230.2 1528.7 235.8 1528.9L258.9 1523.5Q260.2 1523.2 261.1 1524.4L263.1 1527.3Q262.7 1530.3 259.5 1531.6L236.8 1537.8Q232 1539.6 226.7 1538.8Z"],"guard",.36),
  wash("M227.8 1533.4Q232.2 1535.8 236.8 1535L258.6 1529.4L262.1 1527.4Q262.1 1530.3 258 1531.3L236 1537.5Q230.7 1539.3 227.3 1538.3Z",.37),
  // The B-flat hinge is closest to the camera. Its stop crosses in front.
  toned(cup(147.4,1702.2,2.8,4.7),.72),
  metal(["shape","M147.8 1698.2L161 1697.5L226 1700.8L232 1704.3L228 1708.3L218 1708.4L158 1704.2L147.8 1706Z"],"bar",.39),
  hinge(224.6,1704.7,11,7.3),
  // Each key arm bends outward from its sleeve and tapers over its own cup.
  metal(["shape","M229.8 1640.6L237 1639.3Q248 1633 251 1632.1Q257 1632 262 1637Q264 1639 260.5 1641.1L240 1647.1Q234 1649 229.5 1645.4Z"],"guard",.44),
  wash("M237.1 1640.4Q247.4 1635.6 251.6 1633.8Q255.7 1633.8 260.5 1637.7Q253.7 1636.2 249.1 1639.4L238.1 1644.6Z",.35),
  hinge(234.6,1643.6,10.1,6.1),
  metal(["shape","M215.8 1764.3L224.8 1762.7Q243 1751 251.6 1748Q260 1748 266.6 1754.5Q269 1756.6 264.2 1759L231.3 1769Q225.1 1770.3 219 1768Z"],"guard",.44),
  wash("M228.5 1762.9Q244.3 1754.7 251.6 1750Q257.1 1750 264.2 1755.2Q256.4 1753.7 250.3 1757.7L229.8 1767.6Z",.34),
  hinge(224.3,1765.6,11.1,7),
];

// The left pinky's table.
const table = [
  // Viewed from the side, the barrels continue up under the tilting table.
  lever("M209 895L231 888.5",7), ball(209,895,5.3), ball(222,892,5), ball(230,888.5,5.9),
  toned(cup(242,943,7.3,7,-24),.83),
  // The pale triangular face below the diagonal roller folds forward into the
  // broad B-flat touch. A slit of daylight follows the axle between its ears.
  metal(["shape","M243.7 927.8Q245.4 923.5 249.1 922.3L253.8 930.2L284.7 913.8L286.9 911.8L290 907.1Q292.5 908 292.9 911.8L294.7 929.4L298 943.1Q299.4 949.9 293.9 952.3C281.7 959.2 264.4 955 252.9 947.8Q243.1 942.3 243.7 927.8Z"],"guard",.40),
  wash("M253.9 929.7Q269.4 929.7 294.9 930.3L297.5 943.5Q299.1 950.9 287.5 953Q273.5 955.5 260.5 949.3Q255.1 946.5 251.7 940.5Z",.42),
  wash("M247.3 938.8Q255.9 951 275.4 953.6Q287.6 955.1 296.5 949.8Q290.3 956.3 279.8 955.7Q259.7 955.7 248.8 944.1Z",.34),
  metal(["shape","M253.2 874.7Q267.8 862.1 275.8 856Q281.6 852.1 285.7 858.3Q291.7 871.7 295 893.5L299 918Q300 927 295 930Q291.5 927.8 290.2 917L285.3 899.3Q279 901.6 269.1 904.6Q264.1 905.2 263.6 900.8L257.6 881.2L254.1 878.5Z"],"guard"),
  wash("M278.8 856.5Q284.3 861.5 286.1 878.8L295.9 927Q292.8 925.3 291.1 916.8L281.2 864.5Z",.32),
  metal(["shape","M238.4 874.8Q246.3 873 250.8 876.5L255.3 902.7Q256.4 907.7 252.7 910.3L240.1 909.8Q237 908.7 236.8 904.7L234.7 882Q234.4 877.5 238.4 874.8Z"],"guard"),
  metal(["shape","M243.1 923.4Q244 920.2 247.6 920.9L252.6 931.9L249.6 935.7L245 932.4Z"],"bearing",.37),
  metal(["shape","M283.4 903.6L287.9 900.9L291 907.5L287.9 910.1Z"],"bearing",.35),
  keyRoller([253.4,883.3],[256.5,898.3],5.4),
  keyRoller([259.8,881.3],[263.7,895.8],10.4), keyRoller([249.3,923.1],[285.8,904.6],10.6),
  metal(["shape","M207.8 905.9Q218.5 906.9 224.3 905.2Q235.5 905.7 244.6 904.8Q250.7 905 254 907.1Q254 910.1 249.7 911.8Q239.3 912.4 224 911.9L208.6 914.2Z"],"bar",.42),
  hinge(220,908.7,7.8,5.8),
  metal(["shape","M205 932.2Q217.5 930.3 222.2 931.2L244.9 930.8Q251 929.7 255.8 934.4Q253.4 937 248.8 937.2L223.4 937.5Q215.8 940.2 205.6 938.1Z"],"bar",.40),
  hinge(220,934.2,7.4,5.7),
  // The swept lever is nearest the viewer, in front of both transverse arms.
  metal(["shape","M195.6 948.1C194.4 939.7 198.2 921.4 201.7 907.2C205.5 891.7 208.7 882 217.1 874.1Q222.3 869.9 222.1 866.2L223 859Q229.3 852.1 242 854L242 871Q226.1 876.4 218.5 888.2Q215.5 895.1 213.3 904.2C209.8 920.1 205.6 936 204.1 948.5Q201 949.9 195.6 948.1Z"],"guard",.45),
  wash("M198.9 947.8Q200.8 921.1 209.1 895Q214.3 878.7 230.5 873.2Q217.5 881.5 213.4 901.3C209.7 917.2 205.9 933.7 203.8 947.9Z",.36),
  metal(cup(254,851,24.3,16,-46),"guard"), metal(cup(254.5,851,21,13.7,-46),"pearl",.33),
];

// In this view the near-facing lid is narrower than the entire cup.
// The pad skirt shows to its left. The pearl sits along that edge of the lid.
function fingerCup(x, y, rx, ry, depth, angle) {
  return [
    toned(cup(x-depth,y+.8,rx+1.6,ry,angle),.47),
    metal(cup(x-depth*.55,y+.5,rx+1.3,ry,angle),"shaft",.43),
    metal(cup(x,y,rx,ry,angle),"cup",.47),
  ];
}

// The right hand's stack: the rod its keys hinge on (right of the cups), F sharp's cup above, the three cups
// with their tabs to the rod, the pearls.
const lowerStack = [
  pad(159.7,928.6,27.2,25.9,5),
  // Two bearing sleeves sit beneath the bridge. The flared end of the
  // lower crank enters the inner sleeve and disappears behind it.
  shaft([[124.2,876.2],[122.5,911.3],[122.3,942.2]],7.3,[[123.3,897.4],[122.9,907.1]]),
  hinge(122.5,913.5,7.8,7.1),
  pillar(191.4,903.5,180.7,903.8,6.5),
  shaft([[141.3,894.5],[141.3,930]],6.8,[[141.3,905.6]]),
  hinge(141.3,904.8,12.6,6), shaft([[191,904],[191.2,932]],6.6),
  shaft([[111.4,876.6],[110.9,922.5]],7.4),
  metal(cup(110.8,875.7,6.4,7.3,-4),"bearing",.32),
  metal(cup(101.6,875.1,8.2,8.6),"bearing",.37),
  metal(["shape","M106.5 925.5Q115 925.7 121.1 927Q126 922.5 129.5 923.7L133.5 926.1L152 925.8L154 929.4L150 930.5L128.2 931.3Q122 930.8 120.7 929.6L107.2 930.6Z"],"bar",.41),
  metal(["shape","M134.8 914.5L148.8 914.1Q147.2 919.4 148.2 924.4L149.2 933.1Q143 936.2 135.3 934.5L135.1 921.3L133.8 917.2Z"],"shaft",.44),
  metal(["shape","M119 909.1Q131.9 908.1 141.8 908.6Q152.5 907 158.7 908.6Q164 912.7 170.8 912.1L188.6 911.5Q192.7 911.5 194.5 909.2L198.1 913.8Q198.4 917.7 194.1 919.6Q180.5 919.9 169 919.6Q163.7 919.4 157.8 916Q153.9 914.6 149.7 915.1L120.5 916.4Q118.2 916.3 119 914Z"],"bar",.44),
  pillar(195,1031,178.2,1029.8,7.2),
  shaft([[198,1038],[201.5,1290]],6.5,[[198.4,1064],[200,1152],[201,1237]]),
  pad(166.5,999.5,30.5),
  metal(["shape","M92 956.9L156 957.1L170.4 956L176.8 958.1L177 961.7Q171.2 963.8 157.5 962.1L94.5 963.2L90.9 961.1Z"],"bar",.42),
  metal(["shape","M166.7 942.2Q166.6 934.1 174.2 933.4Q180.2 933.3 181.2 940.2L179.2 969.7L178.7 977.6L168.1 978.8Q170.6 969.7 167.6 965.1Z"],"shaft",.44),
  shaft([[174.1,965.9],[174.1,988.5]],6.9,[[174.1,970.5],[174.1,984.6]]),
  metal(["shape","M148 974.6Q156.5 972.7 163.6 973.5L181 973.6Q186.5 974 187.1 977.5L185.8 981.4L150 982.4Q146.2 981 148 974.6Z"],"bar",.43),
  hinge(166.1,985.3,4.6,6.8), hinge(177.8,985.2,4.9,7),
  adjuster(173.6,940.5,6.6,7.4), adjuster(174,958.8,6.8,6.9),
  metal(["shape","M187.3 993.5Q194.9 994.2 202.5 993.2L205.8 993.4L205.8 998.4L199 998.9L187.4 1000Z"],"bar",.29),
  metal(["shape","M145.5 997.9Q153.3 993.3 166.8 992.9L185.7 992.1Q188.1 991.8 190.6 993.4L191.3 1000.4Q188.5 1002.4 185.4 1002.1L165.3 1002.2Q152.7 1001.8 145.5 998.9Z"],"bar",.37),
  shaft([[191.6,915.9],[193.8,968.4],[195.7,1026.6]],10.4),
  ball(195.5,1030.7,7.1,7.4),
  // The arms enter these bezel-mounted pearls' cups from the hinge on
  // the right. The lowest pearl is seated off centre in the D cup.
  bellPost(198.9,1043.3,185.8,1040.3,5.1,5.4,3.8),
  metal(["shape","M181.1 1094.7Q186.8 1093 190.4 1094.7L211.5 1096.5L212.2 1104.2L189.2 1105.7L180.3 1108.1Z"],"bar",.41),
  bellPost(199.6,1114.2,185.4,1113.6,6.1,7.6,4.7),
  metal(["shape","M185.6 1165.7Q190.4 1164.8 196.2 1166.3L212.7 1168.5L213.2 1176.1L193.4 1179.4L185.7 1178Z"],"bar",.40),
  bellPost(201.2,1198.4,187.3,1197.7,5.3,7.5,4.7),
  bellPost(202.5,1277.3,186.7,1273.7,5.8,8,4.8),
  // Each stamped cup has a deep side facing the left of the photo. The
  // narrower gap between the cups shows both the necks of their tone holes.
  metal(["shape","M151.5 1102.4Q155 1099.9 160.7 1101.3L169.5 1101L174.7 1104.6L174.2 1113L148.1 1115.7L144.1 1113.3Z"],"shaft",.35),
  metal(["shape","M150.5 1189.5Q158.7 1186.3 167.6 1188.9L175.4 1193.4L176 1201.5L149.8 1203.9L142.8 1200.4Z"],"shaft",.34),
  fingerCup(165.6,1068.3,33.3,39.7,10.6,5),
  fingerCup(167,1151.5,33.8,41.2,11,5),
  fingerCup(166.9,1237.9,36.8,44,10,7),
  metal(["shape","M185 1064.4Q190.9 1063.7 198.2 1063.1L201.8 1064.6L201.9 1071.4Q195.1 1071.4 186.6 1073.3Q181.7 1073.8 182.3 1069.1Q182.5 1066.4 185 1064.4Z"],"bar",.4),
  metal(["shape","M188.2 1148Q195.5 1147.6 201.4 1146.8L203.2 1155.1Q197 1155.3 189.4 1157.1Q184.5 1157.1 184.8 1153Q184.9 1149.6 188.2 1148Z"],"bar",.4),
  metal(["shape","M181.1 1236Q190 1235.6 200.7 1233.9L204.7 1235.4L205.2 1241.3Q197 1242.3 181.1 1242.8Q177.9 1242.2 178.6 1239Q178.7 1237.2 181.1 1236Z"],"bar",.41),
  button(154.7, 1069.4, 21.3), button(156, 1153.8, 21.7), button(148.2, 1223.2, 21.6),
];

// The side keys' touches, the rod under them with the two F sharp keys' arms, and those keys.
const side = [
  // Three separate crank arms pass behind the side touches.
  // The short upper crank broadens into the back of side C. Below it a
  // second crank turns around the lower pivot to meet side B-flat.
  shaft([[101.6,882.4],[100.7,926.2],[100.2,957.2]],5.8),
  shaft([[100.5,953.4],[100.5,974],[99.3,1014.2]],4.8),
  metal(["shape","M77.3 978.4L87.6 975.4Q87.4 988.4 88.9 1003.5L90 1018.6Q89.8 1022.5 84.9 1024.2Q79.3 1025.4 73.7 1032.8L64.9 1046.7L58.6 1047.9L59.6 1037.9L73.2 1020.4Q76.3 1016.5 77.3 1010Q78.8 993.7 77.3 978.4Z"],"guard",.44),
  metal(["shape","M86.3 1008.1L90.2 1008.9L90.5 1012L95.6 1012.8L98.4 1011.4L102.4 1012.5L104.4 1017L103.4 1021.4L98.8 1021.2L96.5 1019.3L90.9 1019.3L89.2 1022L86 1022Z"],"bar",.37),
  metal(["shape","M125.3 963.5Q133 963.6 138 963.7Q138 967.4 133 970.3Q124.6 976.8 121.3 993.2Q116.3 996 113.8 1003.9L110.8 1030.3Q108.8 1033.5 106.9 1029.2L107.6 1005.1Q107.5 997 113.8 993.3Q117.3 990.6 117.3 984.9Q118 973.2 125.3 967.4Z"],"guard",.37),
  metal(["shape","M88 935.5Q91.6 933.8 98.3 934.1Q103.1 933.7 107.5 932.5L109.1 944.1Q100.6 944.9 94.7 942.3L88.1 942.1Z"],"bar",.34),
  hinge(107.2,926.4,11,7.3), hinge(100.9,959.3,10.6,6.3),
  pillar(109.1,938.5,128.8,940.5,7.3,cup(128.8,940.5,5.4,10.6,7)),
  pillar(100.9,972.6,120.4,972.4,7.1,cup(120.4,972.4,6.5,10.1,-8)),
  pillar(63,1061,101,1062.5,5),
  metal(["shape","M64 1073.4Q74.1 1075.1 82.7 1074L90 1069.4L94.6 1065.8L99.4 1070.1L100.7 1079.3L88.9 1097.8Q84.8 1094.2 82.7 1083.8L64 1080.8Z"],"guard",.40),
  metal(["shape","M106 1098L124.4 1095.7L128.2 1100.6L124.2 1105.2L106.6 1105.6Z"],"bar",.36),
  metal(["shape","M101.4 1178.4L124.6 1178.1L127.1 1183.1L122.5 1186.4L102.1 1186.7Z"],"bar",.36),
  shaft([[59,1080],[59.2,1118.2],[61.5,1194]],8.1,[[59,1100],[60,1126],[61,1179]]),
  pillar(58.8,1119.5,111.3,1116.2,6.6), pillar(61.6,1194.9,112.3,1190.2,6.4),
  // Slim return springs sit in the air between the tubular hinge and the F-sharp touches.
  metal(["shape","M71.4 1046.4Q72.6 1053 72.6 1065.2L71.1 1099.4L69.9 1100L70.8 1063.1L70.3 1047.5Z"],"shaft",.21),
  metal(["shape","M76.8 1133.9L75.2 1180.9L73.7 1182L75.4 1133.7Z"],"shaft",.22),
  lever("M63.7 1048.1L72.2 1048.8",3.1), ball(72.5,1048.6,1.9,3.8),
  lever("M63.1 1133.1L76.3 1133.9",3.7), ball(76.4,1133.9,1.5,2.7),
  metal(loop([[28.2, 923.1], [36, 922.5], [44.3, 923.7], [49.5, 926], [57.5, 939.8], [60.4, 953.6], [60.4, 968], [57.5, 975.5], [46, 975.5], [43.1, 972], [41.4, 955.9], [39.1, 944.4], [34.5, 934.1], [28.8, 928.3]]),"guard"),
  metal(rounded([[44, 981], [63, 980], [66, 1026], [48, 1027]], 5),"guard"),
  metal(rounded([[46.6, 1034], [65.5, 1034], [66.1, 1082.5], [48, 1082.5]], 5),"guard"),
  metal(["shape","M47.8 1101.3Q52.9 1097.2 59.3 1097.1Q66.2 1097.6 69.1 1099.5L91.5 1099.2L92.1 1106.2L65.1 1105.8Q54.6 1107.9 49.7 1104.1Z"],"bar",.4),
  metal(["shape","M50.1 1181.3Q54.4 1177 61.2 1177.5L66.6 1179.2L80 1179.6L80.2 1185.4L65.9 1185.1Q59.8 1187.2 54 1185.4Z"],"bar",.40),
  metal(loop([[87.7, 1081.5], [97, 1078], [107, 1078.5], [110, 1088.1], [110, 1112], [109.4, 1136.2], [104.6, 1148.2], [97.3, 1156], [85.3, 1157.2], [79.3, 1151.8], [77.5, 1136.2], [80.5, 1119.4], [86.5, 1107.3], [86.5, 1088.1]]),"guard"),
  metal(loop([[76.3, 1173.5], [86, 1170.5], [94.9, 1169.9], [101, 1174.7], [108.8, 1186.7], [110, 1195.1], [107, 1204.7], [97.3, 1214.4], [92.5, 1224], [88.9, 1230.6], [81.7, 1230], [75.1, 1225.2], [73.9, 1196.3], [74.5, 1180]]),"guard"),
  wash("M106.7 1081.4Q110.1 1086.2 108.7 1104.2L108.1 1132.1Q107.6 1144.8 97.7 1152.8Q103.9 1140.2 104.1 1132.3L105.6 1098.2Z",.27),
  wash("M96.1 1173.5Q106.7 1184.8 108.1 1192.8Q109 1201.3 101.4 1207.6Q90.1 1217.3 87.6 1227.4Q89.3 1214.3 96.2 1206.5Q104.4 1196.6 101.9 1189.4Z",.24),
  wash("M51 983L62 983L64 1023L59 1024Z", .32),
  wash("M54 1037L64 1036V1079L60 1080Z", .32),
];

// The right pinky: the two rods its keys hinge on, E flat's arm to its cup, low C's cup (its side, its face)
// and arm, the two touches and their rollers.
const pinky = [
  // The raised low-C tone hole projects from the cone. The two dark ovals
  // on the body are reflections. Its rolled lip lies immediately behind the pad.
  wash("M99.4 1379.9C104.5 1368.9 120.5 1383.7 125.8 1399.7L129.7 1414L125.7 1441.2C122.9 1463.5 111.4 1481 101.9 1477.8Q97.5 1475.2 100.6 1466L104.1 1434Q97.7 1410.6 99.4 1379.9Z",.56),
  metal(["shape","M86.5 1388.9Q95.1 1385.5 102.1 1390.8Q114.8 1396 126.9 1414.3Q131.9 1422.3 136.6 1426.8L136.4 1433.6C124.7 1445.3 112.9 1464.5 101.6 1469Q93.1 1472 85.4 1468.8Q98.8 1451.9 98.2 1427.8Q98.2 1406.1 86.5 1388.9Z"],"bar",.24),
  wash("M92.6 1389Q104 1388.4 115.3 1403Q124.6 1414.1 127.6 1421.7L119.5 1419.2Q112.6 1407.8 103.5 1407.1L98.4 1402Z",.43),
  wash("M101.5 1436.5Q109.9 1431.8 119.5 1436.6Q123.4 1439 127.4 1440.1C120.8 1449.9 107.5 1465.5 99.6 1468.1L91 1468.5Q97.2 1454.6 101.5 1436.5Z",.34),
  // The rollers belong to separate plates. Their cranks run back to the
  // two different pivots beside the lower stack.
  metal(["shape","M93 1338.2L111.4 1338.6L125.4 1337.9Q131.2 1337.3 135.4 1342.1Q134.7 1345.1 130 1346.2L96.5 1346.4Z"],"bar",.43),
  metal(["shape","M111.9 1289Q127.2 1296.3 139.8 1303.4L156.2 1312.4L157.8 1316.5Q154.9 1318.1 151.1 1316.1L114.4 1300.7Z"],"guard",.43),
  bellPost(150.4,1293.5,178.7,1287.9,6.5,8,7.3),
  bellPost(131.4,1449,165,1447,6.4,9,7.4),
  bellPost(149,1384,172,1379,5.5,8.2,7.1),
  shaft([[130,1324.1],[131.3,1447.1]],8.6,[[130.1,1335.4],[131.1,1439.8]]),
  ball(130,1323.5,7.6), ball(131.4,1449,7.4),
  shaft([[150.4,1296.4],[149.2,1381]],8.7,[[150,1318.6],[150,1332.4],[149.5,1359.6]]),
  ball(150.4,1293.5,7.3), ball(149,1384,7.1),
  metal(["shape","M125.4 1339.9Q129.8 1337.2 135.4 1339.7L139.7 1342.5L135.6 1346.3Q131.6 1347.5 125.8 1345.3Z"],"bar",.39),
  metal(["shape","M141 1330.9Q147.3 1327.4 153.8 1330.2L184.4 1329.6Q190.8 1329 195.9 1332.9Q191.9 1336.2 185.3 1335.8L154.8 1335.9Q148.2 1338.3 141.4 1335L138.6 1333Z"],"bar",.40),
  metal(["shape","M139.4 1357.2L143.6 1354.1Q150.6 1351.8 155.2 1354.5L160 1357.4L155.7 1361Q151.4 1362.7 143.1 1360.3Z"],"bar",.40),
  metal(["shape","M119.7 1405.6Q123.6 1400.9 130.3 1400.6L139.6 1401.9L177.4 1400.8L180.3 1405.6L140 1407.4Q132.9 1410.4 123.6 1408.5Z"],"bar",.42),
  toned(["shape","M76 1385Q83 1384 90 1389Q103 1402 103.3 1428.8Q104 1452 94.6 1467Q89 1476.4 78 1477.8L73 1474Q90 1452 88 1427Q87 1399 76 1385Z"],.67),
  metal(["shape","M42.9 1428.2C43.7 1403 53.8 1380.1 68.7 1379.7Q79.9 1378 86.8 1389Q96.4 1402.7 96.2 1429.3Q96.1 1456.2 84.9 1470.8Q79.5 1478.8 69 1479C53 1478 41.8 1454.6 42.9 1428.2Z"],"shaft",.51),
  metal(["shape","M43.7 1428.3C44.4 1403.9 55.1 1380.8 68.4 1380.3C82.9 1379.6 92.4 1403.8 92.3 1428.1C92.3 1453.4 82.4 1477.2 69.8 1477.6C53.8 1478.3 43.1 1454.1 43.7 1428.3Z"],"cup",.31),
  wash("M44.6 1428.3Q45.3 1393.4 65 1382.7Q75 1378.5 82.2 1390Q73.5 1382.1 65.2 1386.7Q48.3 1398.2 46.5 1427.5Q45.1 1456.8 58.2 1470.5Q46.3 1459.9 44.6 1440.7Z",.23),
  wash("M86.1 1399Q92.5 1415.5 90.2 1440.4Q87.6 1467.4 73.1 1474.4Q66.8 1476.8 61.5 1472.8Q73.5 1475.2 80.3 1460.8Q90.8 1439.2 86.1 1399Z",.19),
  metal(["shape","M49.1 1427.1Q53 1423 58.2 1423.9L92.4 1428.3L129 1429.4L137.9 1428.2L141.3 1431.5L137.5 1436L128 1437.8L91 1433.9Q69 1433.2 54 1430.8Q50.3 1429.8 49.1 1427.1Z"],"bar",.40),
  hinge(131.2,1433.3,9.7,6.1),
  keyRoller([61.9,1283.4],[104.2,1305.0],12),
  keyRoller([56.4,1296.0],[98.0,1317.8],12),
  metal(["shape","M54.4 1288.2Q56.2 1287.8 59.1 1289.8L53.9 1299.7Q53.3 1301 55.8 1302.9L96.8 1324.1Q98 1324.8 99 1322.7L103.1 1314.3L108.5 1316.1Q111 1317.7 109.9 1321L100.6 1343.2Q93.1 1360.2 79.9 1356.3Q56.2 1351.1 43.2 1335.4Q33.9 1323.2 40.2 1308.7Q45.8 1294.2 54.4 1288.2Z"],"guard",.45),
  metal(["shape","M54.5 1282.8Q59.8 1266.7 69.5 1256.6Q75.4 1250.4 83.3 1253L110.6 1265.6Q123.9 1271.6 121.9 1281.3Q120.2 1289.8 115.3 1302.2L111.3 1312.3Q110.6 1313.6 108.5 1312.6L104.1 1310.2L107.5 1302Q107.9 1300.9 106.3 1299.7L66.2 1279.2Q63.9 1278.1 62.5 1280.1L59.5 1285.6L56.1 1284.5Q54.1 1284 54.5 1282.8Z"],"guard",.46),
  wash("M39.8 1316.5Q38.7 1331.5 49.6 1339.3Q66.7 1353.7 83.8 1355.3Q92.4 1355.2 99.3 1344.8Q94.5 1356.8 85.7 1357Q71.8 1358.2 50.1 1343.6Q37.7 1334.8 39.8 1316.5Z",.28),
  wash("M96.3 1258Q118.2 1267.7 119.9 1277.1Q120.8 1285.6 114 1304.2L110.6 1309.6Q115.1 1291.7 117.2 1280.5Q118.3 1270.3 96.3 1258Z",.26),

];

export default {
  outline: .72,
  head: [
    "The soprano sax, drawn (../art.ts): after Yamaha Corporation's photo of the YSS-875EX soprano saxophone (Wikimedia Commons, CC BY-SA 4.0), and like it under",
    "CC BY-SA 4.0. Built from its measured parts by scripts/drawings/soprano-sax.mjs.",
  ],
  width: 311, height: 2000, scale: 0.3, box: [-235, -50, 800, 2040],
  marks: [
    { key: "left1", n: 1, at: [176, 664], to: [176, 664] },
    { key: "left2", n: 2, at: [183, 757], to: [183, 757] },
    { key: "left3", n: 3, at: [212, 816], to: [212, 816] },
    { key: "right1", n: 1, at: [154.7, 1069.4], to: [154.7, 1069.4] },
    { key: "right2", n: 2, at: [156, 1153.8], to: [156, 1153.8] },
    { key: "right3", n: 3, at: [148.2, 1223.2], to: [148.2, 1223.2] },
    { key: "side-e", text: "side E", at: [51, 955], to: [-110, 960] },
    { key: "side-c", text: "side C", at: [55, 1006], to: [-110, 1015] },
    { key: "side-b-flat", text: "side B♭", at: [56, 1060], to: [-110, 1070] },
    { key: "high-f-sharp", text: "high F♯", at: [93, 1122], to: [-110, 1128], minor: true },
    { key: "alt-f-sharp", text: "alt F♯", at: [90, 1198], to: [-110, 1190], minor: true },
    { key: "e-flat", text: "E♭", at: [90, 1272], to: [-110, 1290] },
    { key: "low-c", text: "low C", at: [70, 1336], to: [-110, 1350] },
  ],
  notes: [
    { at: [147, -25], text: ["mouthpiece"] },
    { at: [-30, 300], text: ["neck"], to: [125, 300] },
    { at: [-110, 868], text: ["RIGHT HAND"], hand: true },
    { at: [-110, 915], text: ["side keys"] },
    { at: [-110, 1243], text: ["right pinky"] },
    { at: [-50, 1600], text: ["body"], to: [86, 1600] },
    { at: [300, 1990], text: ["bell"], anchor: "start", to: [262, 1962] },
    { at: [700, 365], text: ["palm keys"] },
    { at: [700, 712], text: ["left pinky"] },
  ],
  extra: {
    insets: [
      rearThumb("soprano", [122, 705], [-106, 600]),
      { from: [222, 690], r: 85, at: [470, 520], zoom: 1.5, marks: [
        { key: "front-f", text: "front F", at: [179, 618], to: [330, 330], minor: true },
        { key: "palm-e-flat", text: "palm E♭", at: [256, 655], to: [700, 420] },
        { key: "palm-d", text: "palm D", at: [276, 700], to: [700, 530] },
        { key: "palm-f", text: "palm F", at: [257, 745], to: [700, 620] },
        { key: "bis", text: "bis", at: [178, 706], to: [255, 562] },
      ] },
      { from: [268, 895], r: 60, at: [480, 850], zoom: 2, marks: [
        { key: "g-sharp", text: "G♯", at: [254, 851], to: [700, 770] },
        { key: "low-c-sharp", text: "low C♯", at: [279, 880], to: [700, 850] },
        { key: "low-b", text: "low B", at: [247, 890], to: [372, 712] },
        { key: "low-b-flat", text: "low B♭", at: [275, 943], to: [700, 960] },
      ] },
    ],
  },
  groups: [
    ["the bell's rim (its far half behind the bell), the body", [rim, brassBody, bodyShadow]],
    ["the neck and lifting rocker", [neck, neckLight]],
    ["the mouthpiece, the ligature and its screws", [mouthpiece, ligatureLight]],
    ["the neck's octave key", [octave, octaveLight]],
    ["the split neck receiver and clamp screw", receiver],
    ["the low cups on the right, the C sharp key's guard, E flat's cup", [lowCups, lowCupLight]],
    ["the rods down the left", [leftRods, sideRodLight]],
    ["the highest notes' cups", [topCups, highKeyLight]],
    ["the left hand's stack", [upperStack, upperStackLight]],
    ["the palm keys, the front F key", [palm, palmLight]],
    ["the left hand's pearls", leftPearls],
    ["the right hand's stack", [lowerStack, lowerStackLight]],
    ["the rods down the right", [rightRods, bellKeyLight]],
    ["the left pinky's table", [table, tableLight]],
    ["the side keys, the two F sharp keys", [side, sideLight]],
    ["the right pinky's keys, low C's cup", [pinky, pinkyLight]],
  ],
};
