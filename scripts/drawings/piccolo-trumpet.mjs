// The piccolo trumpet: Yamaha's YTR-9835, from its maker's photo (Wikimedia Commons, CC BY-SA 4.0), 1400 by 596
// here: the photo's 2772 by 1519 scaled by 0.57236 and moved by (-81.3, -182.8), so the instrument fills the
// picture. Seen from the player's right, the bell to the right. Yamaha's manual has no picture of it: the
// parts were told apart with photos of the same model from its other side (used-instrument listings).
//
// How it's built:
//   - Four valves in a row, their casings long. No main tuning slide: it's tuned at the mouthpiece end, where the
//     leadpipe slides in a clamp (two blocks, a winged screw under the second).
//   - The air's way. Mouthpiece, leadpipe: along the middle, in front of the valves (the nearest thing in the
//     picture), then a wide bend down past the 4th valve and, by an elbow turned away from the viewer, into that
//     valve's casing. Through the valves, 4 to 3 to 2 to 1, by the knuckles between them (the fat bulges
//     between the casings, lower down). Out of the 1st valve on the far side, up, and along the top behind
//     the valves' casings (it shows between them, under the caps) to the bell.
//   - The valve slides. 1st: a U to the left, low. 2nd: on the far side, hidden. 3rd: a short U to the right,
//     behind the 4th valve, the leadpipe's bend and the 4th slide: only its crook shows, and the ring that
//     stands on it. 4th: the long U to the right, low; a stay with a ball between its legs, the water key on
//     its crook (the only one).
//   - On the bell: the finger hook (a C of wire, its lower arm lying along the bell) and under it a rod that
//     ends in an eye in front of the 4th valve's casing.
//   - The bell isn't level in the photo: it rises to the right by about two degrees, and its rim leans with it.
import * as light from "./brass/reflections/piccolo-trumpet-hardware.mjs";
import { flaredBell, slideSleeve as ferrule, trumpetMouthpiece, trumpetPiston, turnedMetal } from "./brass/trumpet-fittings.mjs";
import { bent, flare, oval, rect, rings, through, waterKey } from "./lib.mjs";
import { wireRing, roundTaper as taper, roundTube as tube } from "./brass/surfaces.mjs";
import { bell as sections, rimLight } from "./brass/reflections/piccolo-trumpet.mjs";

// The bell: its tail behind the valves (from the 1st valve, on the far side), the flare, the rim.
const tail = tube(bent([[430, 300], [430, 201.5, 46], [700, 200.5]]), 56);
const { bell, rim } = flare({
  upper: [[690, 174.5], [740, 173], [780, 171], [830, 168], [900, 164], [1000, 158], [1100, 151], [1160, 145], [1200, 140], [1240, 135], [1270, 127], [1290, 118], [1302, 110], [1312, 101]],
  lower: [[690, 229], [740, 229], [780, 228], [830, 227], [900, 227], [1000, 226.5], [1100, 228], [1160, 230], [1200, 232], [1240, 235], [1270, 240], [1290, 246], [1305, 254], [1316, 262]],
  rim: { x: 1358.3, y: 181.4, rx: 42.5, ry: 177 }, meet: [91.3, 269.3], turn: -2.1,
});
const hook = [
  taper(through([[807.8,211.1],[777,211.5],[751,210],[735.5,203.5],[726.7,189.5],[725.5,173.1],[731.8,155.8],[744.8,145.1],[760.1,140.6],[778.4,137.8]]),[[0,8.7],[.32,10.1],[.61,8.3],[1,6.1]]),
  ["line","M731.9 190.8Q739.2 207.8 758.5 208.7L806 208.7",.25],
];
// Seen obliquely, the lower stay turns forward onto its saddle on casing four.
// The narrow bright panel on the toe belongs to that rounded end.
const eye = [
  ["shape","M651.9 200Q668.3 206.6 699.3 199.2L700.6 241Q695.5 255.8 678.6 256.3Q657 255.3 654.7 242.3Z",.32],
  ["shape","M811.3 217.1Q813.5 219.6 810.7 222.9L808.1 225.2L686.5 226.4Q681.9 227.2 682.5 234.8L682.4 240.8Q681.1 248 674.7 249.1Q667.9 248.5 666.7 241.9L666.3 228.9Q667.9 217 676.8 212.9L681.4 212.6L680 216.8Z",.42],
  ["line","M671.1 229.9Q675.7 225.4 680.4 228.2L680 242.3Q678.8 246.8 675.4 246.2Q671.5 245.9 671.2 241Z",.27],
  ["shade","M681.6 222.1Q746.1 221.3 811 220.1L808.6 223.1L683.6 225.3Q679.5 224.7 676.2 226Z",.32],
];

// The 3rd valve's slide, behind: its crook, and the ring standing on it.
const third = [
  tube(bent([[650, 367.5], [773.5, 367.5, 27.5], [773.5, 422.5, 27.5], [650, 422.5]]), 37),
  ["shape", "M769.4 348.2Q779.3 349.9 786.4 347.2L792 352.5L794.1 360.5Q778.3 354.6 763.5 357.5L760.8 354.4Z",.39],
  wireRing(778.6,311,38.3,38.3,7),
];

// The valves, from the 1st: each one's middle under its cap, and how it leans in the photo. Between them: the
// stays (two small ones a gap) and, in front, the knuckles.
const VALVES = [[418.3, 0.002], [505.3, -0.004], [592, -0.008], [678.2, -0.011]];
const valves = VALVES.map(([x,slope]) => trumpetPiston(x, slope, {
  radius: 35, shoulder: 198.5, bottom: 582, cap: [161.3, 13.9],
  button: [87.6, 30.5, 12.6], collar: 325, stem: 18.3,
}));
const stays = [453.8,540.2,626.6].flatMap(x=>[364.1,518.5].map(y=>
  turnedMetal([[-1,7.1],[2,8.2],[5,7.1],[11.3,7.1],[14.5,8.2],[17.7,7]],(u,v)=>[x+u,y+v],1.9,"bar",.32)));
const knuckles = [[461,476,21],[547,447,23],[631,478,23]].map(([x,y,r]) => [
  ["shape",`M${x-r-1} ${y-28}Q${x-r*.76} ${y-15} ${x-r*.34} ${y-17}L${x+r*.34} ${y-17}Q${x+r*.77} ${y-17} ${x+r} ${y-29}L${x+r*.94} ${y+9}L${x-r*.92} ${y+7}Z`,.30],
  ["shape", `M${x-r} ${y-8}Q${x-r*.94} ${y-20} ${x-r*.65} ${y-22}Q${x} ${y-17} ${x+r*.62} ${y-22}Q${x+r} ${y-18} ${x+r} ${y-3}Q${x+r} ${y+13} ${x+r*.64} ${y+17}Q${x} ${y+24} ${x-r*.71} ${y+17}Q${x-r} ${y+13} ${x-r} ${y-8}Z`,.67],
  ["shade", `M${x-r} ${y-5}Q${x} ${y-2} ${x+r} ${y-5}L${x+r} ${y+1}Q${x} ${y+4} ${x-r} ${y}Z`,.45],
]);

// The 4th valve's slide: its crook, the sleeves it runs in, the lines where they end; the stay between its legs,
// with its ball; the water key.
const HIGH = 394.2, LOW = 459.8;
const fourthCrook = bent([[1000, HIGH], [1059.8, HIGH, 32.8], [1059.8, LOW, 32.8], [1000, LOW]]);
const fourth = [
  tube(bent([[720, HIGH], [1059.8, HIGH, 32.8], [1059.8, LOW, 32.8], [720, LOW]]), 40),
  ferrule([712, HIGH], [988, HIGH], 43), ferrule([708, LOW], [988, LOW], 43.5), rings([[1022, HIGH], [1022, LOW]], 40),
  turnedMetal([[414.3,10],[417.4,8],[422,7.3],[425.8,9.3],[430.8,14.4],[437.7,15.2],[445,11.8]],(y,v)=>[914.2+v,y],3.7,"shaft",.36),
];
const spring = [
  tube("M1081 443Q1085.4 439 1084.8 431.1L1084.2 420.6Q1084.8 414.5 1086.7 417.1Q1088.3 423.3 1088.8 442.4",1.9),
  tube("M1097.8 453.6Q1105.8 451.2 1107.9 433.2L1111.7 419.6",2.0),
];
const drainBoss = [
  ["shape","M1071.9 450.8Q1078.4 445.7 1083.9 445.8L1101.3 450.6Q1106.1 453.4 1103.3 464.3L1098.6 469.9L1078.8 464.9L1067.1 460.1Z",.44],
];
const key = waterKey({ housing: drainBoss, cup: [1053, 482, 62, 16, 26], lever: through([[1057.1,490.6],[1066.8,490.3],[1082,482.6],[1099.8,461.3],[1111.2,430.6],[1116.3,404.5],[1115.7,384]]), widths: [[0,6],[.26,9.5],[.56,7.7],[.87,4],[1,3]], pivot: [1097.5, 460.5], on: [fourthCrook, 40] });

// The 1st valve's slide: the same, to the left; the knob inside its crook.
const first = [
  tube(bent([[381, 408], [288, 408, 32.25], [288, 472.5, 32.25], [381, 472.5]]), 39.5),
  ferrule([323, 408], [380.5, 408], 45), ferrule([323, 472.5], [380.5, 472.5], 45), rings([[338, 408], [380, 408], [338, 472.5], [380, 472.5]], 45),
  ["shape","M281.1 438.2Q286.8 434.8 293.9 439.6L294.9 446.1Q292.8 454.6 286.1 456Q279.4 455.6 278.7 448.9Z",.38],
  oval(286.4,446.4,8.8,9.3),oval(286.6,448.4,6.5,7),["line","M281.8 449.4Q286 448.4 290.7 448.4",.26],
  ...[408,472.5].map(y=>turnedMetal([[380,22.2],[388,22.2],[395,20.8],[399.4,17.4],[402,12]],(u,v)=>[u,y+v],5.5,"bar",.37)),
];

// Nearest: the leadpipe. Along the middle from its clamp; a ferrule; the wide bend down; a ferrule; the elbow
// into the 4th valve, turned away from the viewer.
const bend = through([[548.5, 274.5], [583, 278.5], [614, 287.5], [645.5, 304], [670, 327], [688, 352.7], [700.5, 377], [707, 400], [709.7, 412]]);
const pipe = [
  tube("M308 270.700L522 274", 43),
  taper(bend, [[0, 43], [0.5, 45], [1, 48.5]]),
  ferrule([521.5, 274], [548.5, 274.5], 46),
  ["shape","M667.1 444.4Q673.6 441.7 683.9 440.4L689.6 420.8L734.2 422.5Q734.6 456.7 719.5 471.1Q707.7 482.2 690.8 482Q674.1 481 665.7 470.2Q657 457.5 667.1 444.4Z",.54],
  ["finish","M665.7 447.8Q672.7 438.2 683.9 440.4L689.6 420.8L734.2 422.5Q734.5 457.1 719.5 471.1Q707.7 482.3 690.8 482Q672.5 481.1 665.7 470.2Q658.3 458.9 665.7 447.8Z","cup"],
  ["line","M663.9 458Q674.2 467.1 682.5 454.2Q688 444.4 687 433",.35],
  turnedMetal([[405.8,24.3],[408.4,25.9],[411.9,25.3],[429.5,25.8],[433.2,26.2],[436.5,24.5]],(y,v)=>[709.5+v,y],6.1,"shaft",.43),
];
// (its clamp: the leadpipe's fat end, the two blocks, the button on the first, the winged screw under the second)
const clamp = [
  rect(286, 286, 292, 301, 1.5), rect(298, 286, 303, 301, 1.5),
  ferrule([294.5, 296], [294.5, 310], 11),
  ["shape","M296.6 306.4Q300.1 305.9 302.9 308.8Q306.6 312.4 304.4 317Q299.4 325.6 285.9 333.9Q282.2 334.9 281.3 330.3Q281 325 286.2 318.5Z",.43],
  ["shade", "M284 329Q295 316 304 312L301 320Q291 326 284 331Z", .48],
  ["line","M290 300.5Q294.7 302 299.8 300.3M290.1 303.7Q295 305 299.8 303.5M290.3 306.5Q294.6 307.9 299 306.4",.23],
  ferrule([142, 266.5], [234, 268], 42), ferrule([234, 268.5], [281, 269.2], 45), ferrule([281, 269.5], [310, 270.3], 48),
  ["shape",oval(253.5,268.5,9.9,10.3)[1],.37],["finish",oval(253.5,268.5,9.9,10.3)[1],"bearing"],
  ["shape",oval(253.1,268.4,7.7,8.1)[1],.29],
  ["line","M246.3 268.8Q252 266.9 260.5 269",.36],
];

const bellSurface = flaredBell(bell, sections, rimLight);

export default {
  outline: .61,
  head: [
    "The piccolo trumpet, drawn (../art.ts): drawn by hand over Yamaha Corporation's photo of the YTR-9835 piccolo trumpet (Wikimedia Commons, CC BY-SA 4.0), and like it under",
    "CC BY-SA 4.0. Written by scripts/drawings/build.mjs from scripts/drawings/piccolo-trumpet.mjs, which says how the instrument's built: change it there.",
  ],
  width: 1400,
  height: 596,
  scale: 0.23571430000000002,
  box: [-263.03, -93.33, 1544.24, 723.27],
  marks: [[418.5, 407.5], [505.5, 500.83], [592.5, 594.17], [678.5, 687.5]].map(([x, to], n) => ({ key: `valve${n + 1}`, n: n + 1, at: [x, 88.5], to: [to, -25.3] })),
  notes: [
    { at: [-16, 264.7], text: ["mouthpiece"], anchor: "end" },
    { at: [1418, 181.5], text: ["bell"], anchor: "start" },
    { at: [50, 430], text: ["tuning: the", "leadpipe slides"], to: [253.5, 268.5] },
    { at: [200, 655], text: ["1st valve slide"], to: [291, 465] },
    { at: [1054, 324], text: ["3rd valve slide ring"], to: [815, 312] },
    { at: [940, 560], text: ["4th valve slide"], to: [904, 460] },
  ],
  groups: [
    ["Farthest: the bell's tail behind the valves, the flare, the rim; the finger hook and the rod under it.", [tail, bellSurface, rim, hook, light.bellHook]],
    ["The 3rd valve's slide, behind: its crook, the ring on it.", [third, light.thirdSlide]],
    ["The valves: the stays between them, casings, bottom caps, top caps, stems and buttons; the knuckles in front; the eye of the bell's rod.", [stays, valves, knuckles, eye, light.valves]],
    ["The 4th valve's slide and its water key; the 1st valve's slide.", [fourth, spring, key, first, light.slides]],
    ["Nearest: the leadpipe, its bend down into the 4th valve; its clamp.", [trumpetMouthpiece(264.7,1.43,.017,142), pipe, clamp, light.leadpipe]],
  ],
};
