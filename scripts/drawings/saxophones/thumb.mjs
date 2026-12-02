// Each inset uses local coordinates from its own rear photograph. The rest is
// fixed; only the adjacent octave lever and the baritone's low A paddle move.
import { cup, flat, line, oval, shape } from "../lib.mjs";
import { adjuster, ball, ebonite, hinge, lever, metal, pillar, shaft, toned, wash } from "./surfaces.mjs";

function thumbRest(x, y, rx, ry, tilt, dx, dy) {
  const edge = cup(x - dx, y - dy, rx + .8, ry + .7, tilt);
  const face = cup(x, y, rx, ry, tilt);
  return [toned(shape(edge[1], .45), .79), ebonite(face,.34)];
}

const views = {
  soprano: {
    pin: [21.8,-4.7],
    // The top of the octave paddle bends inwards and keys onto the hinge.
    // The long spindle and the head of the cross pin hide its root.
    touch: "M12.1 -39.4Q14.3 -40.5 17.1 -40.6Q18.6 -39.8 18.7 -36.7L19.7 -30C20.8 -24.4 24.9 -21.1 25.5 -13.1C26.4 -4.5 25.8 7.3 23.1 13.8Q22.2 14.8 19 13.1Q18.6 6.4 17.2 1Q16.6 -1.7 14.6 -3.1Q13.4 -4.5 13.8 -8.3L14.3 -12.7L10.6 -13.8L9.3 -18.6L12 -21.3Q14.6 -25.6 14.8 -31L11.8 -32.9Z",
    bevel: "M16.4 -25.1Q18.3 -22 18.4 -18.2Q18.1 -14.9 16.8 -10.6Q15.6 -6.8 16.8 -3.9Q19.1 -.8 20 3.6Q21.3 9.3 21.3 14.1L19 13.1Q18.4 4.7 16.9 .1Q16.1 -2.4 14.5 -3.2Q13.5 -4.2 13.8 -8L14.4 -12.4L15.6 -17.9Z",
    foreground: [
      metal(shape("M12.4 -50L19.5 -50L14.8 -21.6Q12.4 -20.6 9.3 -21.5Z"),"shaft",.32),
      metal(shape("M3.3 -20.7Q6.5 -22.7 10.1 -22.5L13 -21.5L12.1 -12.3Q7.1 -12.3 2.8 -14.5Q1 -17.1 3.3 -20.7Z"),"bar",.31),
      metal(cup(11.9,-16.7,4.7,5.1,-13),"bearing",.32),
      wash("M13.7 -20.8Q16.2 -20.1 16.1 -16.9Q16.1 -13.5 13.2 -12.3Q15.5 -14.6 15 -17.2Q15 -19.3 13.7 -20.8Z",.40),
    ],
    parts: [
      metal(shape("M-41 -52L16.4 -52Q13.1 -28.8 8 -16.2Q3.4 -3.8 .8 14L-3.5 48H-48Z"),"shaft"),
      shaft([[-29.5,-50],[-33.1,-21.5],[-42.4,29]],3.1,[[-34,-16]]),
      shaft([[-7.5,-50],[-12.6,-21.4],[-18.6,6],[-24.7,47]],3.6,[[-14,-15],[-21,22]]),
      // The angled carrier rises from the left edge of the inset to the
      // back of the two screw barrels and the end of the cross hinge.
      metal(shape("M-39.5 -26.4Q-31.4 -28.7 -25 -36.8L-19.8 -48.6L-14.4 -49.4Q-18.2 -37 -24.4 -30.9Q-28.3 -27.1 -29.8 -24.7L-29.1 -21L-30.5 -17.8L-33.8 -18.3Q-34 -12.1 -37.2 -6.8L-40.9 -4.1L-41.6 -9.1Z"),"guard",.40),
      metal(shape("M-38.4 -21.2Q-34.6 -23.9 -30 -21.2L-25.7 -18Q-23.9 -17.1 -22.5 -14.8L-24.1 -11.9L-29.5 -12.4L-35 -16.3L-38.6 -15.6Z"),"bar",.38),
      ball(-28.5,-16.2,2.4,3.1),
      // Two slotted adjusters project from the back of the neighboring
      // mechanism. Their barrels disappear behind the rising spoon arm.
      metal(shape("M-32.3 -39.3L-24.8 -42.1Q-19.8 -43 -17.9 -39.5L-20.2 -34.2L-26 -32.9L-32.1 -34.8Z"),"bearing",.35),
      metal(shape("M-32 -28.3Q-27.2 -30.4 -22.9 -29.3L-18.8 -26.5L-20.4 -22.4L-26.8 -22L-32.8 -24.6Z"),"bearing",.34),
      metal(shape("M-24.8 -40.9Q-20.2 -42 -17.9 -40L-9.2 -37.7L-8.6 -31.4L-20.1 -32.4L-26 -34Z"),"bar",.34),
      metal(shape("M-29 -27.3L-20.6 -29.2L-10 -25.6L-10.4 -20.6L-19.4 -21.2L-29.1 -22.7Z"),"bar",.34),
      metal(cup(-16.1,-36.4,4.7,4.2,21),"bearing",.29),
      metal(cup(-13.1,-36.2,1.35,2.1,14),"shaft",.25),
      metal(cup(-17.4,-24.4,4.5,4.4,15),"bearing",.30),
      metal(cup(-15.5,-24.1,2.25,2.8,15),"shaft",.24),
      line("M-17.1 -22.9L-14 -25.1",.38),
      metal(shape("M-29.6 -17Q-24.8 -18.1 -17 -16.6L-7.5 -15.1L6.6 -19.3Q9.7 -19.5 12.2 -16.7L11.8 -13.1L-4.1 -9.9Q-10.1 -10.3 -14.1 -11.5L-28.6 -12.7Z"),"bar",.39),
      hinge(-6.3,-13.1,5.1,5.5),
      ball(-.9,-13,4.2,4.5),
      // The long spatula to the left turns its edge to the camera. Its
      // narrow arm rises past the transverse hinge to the lip of a pad.
      metal(cup(-1.3,-44.3,8.9,11.8,24),"cup",.43),
      metal(shape("M-.1 -47.7Q1 -45.1 -.8 -40.2L-4.8 -28.8Q-8.2 -17.6 -14.6 -11.2Q-16.2 -9.4 -18.4 -9.1L-19.8 -10.4Q-16.6 -12.8 -14.7 -16.3Q-9.6 -25.2 -6.2 -35.6Q-3.4 -44.4 -.1 -47.7Z"),"guard",.38),
      metal(shape("M-19.3 -11.7Q-16.2 -7.5 -15.2 -1.8Q-13 9.1 -17.3 22.6Q-19.6 29.5 -25.1 30.1Q-31.3 30.8 -34.3 24.7Q-37.1 16.3 -33.5 5.2Q-30.5 -5.3 -19.3 -11.7Z"),"guard",.39),
      toned(shape("M-19.9 -5.3L-18.2 -4.4L-17.5 -5.3Q-18.1 7.9 -21.5 20.6Q-23.4 28.1 -25.7 29Q-22.9 23 -21.7 11.5Z",.15),.40),
      wash("M-20.8 -4.7Q-19.4 -3.4 -18.7 -4.2Q-19.3 7.9 -22.4 21.3Q-23.7 27 -26.9 28.7Q-24.9 26.4 -24.1 22.2Q-21.4 8.5 -20.8 -4.7Z",.42),
      // Folded return edge on the back of the spoon. Its upper end turns
      // into the hinge foot just behind the round-headed cross pin.
      metal(shape("M-18.2 25.9Q-14.9 26.9 -13.1 24.9Q-11.4 20.7 -9.6 12.9L-5.8 -2.9Q-4.9 -7.3 -3 -9.9L.4 -12.1L2.4 -10.6Q-.7 -8 -2.1 -4.9L-8.6 16.8Q-10.4 23.2 -11.9 26.2Q-14.5 28.1 -18.4 27.6Z"),"bar",.30),
      // The fixed rest is a single deep cylinder anchored to the body.
      // Its oblique face, far rim and side wall meet without a gap.
      toned(shape("M2.4 -1.6Q5.1 -1.5 8.8 .1L13.5 .6Q16 1.1 15.3 4.7L9 35.8Q6.3 37.2 2.1 36L-2.6 35.4Q-8.6 35.1 -9.1 24.2Q-9.5 12.1 -3.2 2.9Q-.6 -1.4 2.4 -1.6Z",.41),.85),
      ebonite(shape("M3.3 -.5L13.9 .8Q13.1 3.9 11.3 10.1L6.6 36.3L-.9 35.6Q-6.1 35.1 -6.4 25.3Q-7.3 11.2 -.5 1.8Q1.5 -.6 3.3 -.5Z"),.34),
      // From this angle the flat end of the thumb rest catches more light
      // than its cylindrical side. Both are part of the fixed rest.
      toned(shape(cup(10.3,19.1,4.6,18.3,9)[1],.26),.65),
      wash("M13.3 1.8Q15.2 3.6 14.5 9.8L12.7 14.2L10 14.4Q10.4 6.6 13.3 1.8Z",.45),
    ],
  },
  alto: {
    pin: [-11.1,-7.2],
    touch: "M5.2 -26Q6.7 -27.8 9.1 -26.4Q8.6 -22.7 5.2 -18.3Q1.5 -13 -3.1 -10.8Q-6.7 -8.5 -8.4 -3.8Q-9.7 -.3 -11.8 1.7Q-15.5 7 -17.3 13.3Q-17.8 14.4 -20.9 12.8Q-20.4 8.3 -17.7 1.9Q-14.9 -6 -11.7 -10.5Q-8.6 -15.6 -4.4 -17.8Q.7 -20.4 5.2 -26Z",
    bevel: "M6.3 -24.4Q3.5 -18.3 -2.6 -14.2Q-8.7 -10.6 -11.7 -3.5Q-15.1 3.2 -18.1 12.8L-20.6 12.4Q-16.2 -.1 -12.7 -8Q-9.2 -13.1 -3.8 -16.3Q2.4 -19.2 6.3 -24.4Z",
    parts: [
      metal(shape("M26 -54L62 -54L62 55L-10 55Q-8.4 38.1 -4.7 24.7L4.1 -.7Q11.4 -23 26 -54Z"),"shaft",.45),
      // A black needle follows the octave hinge to its small projecting screw.
      shaft([[19.4,-51],[14.5,-39],[8.1,-26.2]],4.1),
      metal(shape("M23.6 -51.2L24.8 -50.7L13.5 -26.1L12.3 -26.4Z"),"shaft",.24),
      lever("M8.2 -26.4L13.4 -25.7",2.4), ball(13.4,-25.5,1.3,1.7),
      metal(shape("M7.6 -25.6Q5.8 -18.5 3.1 -14.4L.8 -9.4L-6.7 -5.9L-8 -9.3Q-2.7 -13.7 2.4 -18.8Z"),"shaft",.31),
      // The cork's exposed, rounded end lies just behind the blade.
      toned(shape("M-6.5 -13.7Q-5.3 -14.9 -4 -13.8L3.8 -11.2Q4.7 -9.6 3.5 -5L1.8 -.1Q.6 1 -1.5 .2L-10.3 -3.1Q-9.4 -9.2 -6.5 -13.7Z",.27),.42),
      metal(shape("M3.3 -10.2L6.6 -10.3L7 -7.1L4 -5.8L2.5 -5.8Z"),"bar",.29),
      // Seen behind the stack: the offset arm has a folded heel, with a
      // second tab on the neighbouring hinge. Both pass behind the near tube.
      metal(shape("M48 -53L60 -53L35.8 13.5L31.4 13L38.4 -11Z"),"bar",.28),
      metal(shape("M35.3 9.5L40.4 10.1L39.2 13.8L35.9 14.5L30.7 12.5L32.1 10.5Z"),"guard",.22),
      metal(shape("M20.1 13.3L23 11.6Q27.2 10.2 29.8 11L28.7 14.2L25.9 16.7L21.2 16.2Z"),"guard",.26),
      metal(shape("M9.8 30.9Q12.4 18.6 17 7.8L23.8 -7.7L13.8 21.3L10.8 31.7Z"),"bar",.14),
      metal(shape("M10.2 32.2Q14.2 32.5 18.5 34.6L20 35.1L18.9 37.7L10.5 35.5Z"),"bar",.22),
      metal(shape("M13.8 32.4L17.6 33.2Q19.5 34.1 18.5 36.2L17.3 38.3Q14.3 37.5 12.3 35.6Z"),"bearing",.24),
      metal(shape("M8.2 31.7Q9 30.1 11.1 30.7L14.9 32.6L14.1 36.1L9 35.2Q7.4 34.8 8.2 31.7Z"),"bar",.24),
      shaft([[48.1,-52],[33.5,-14.5],[21.5,21],[14.4,47]],4.5),
      shaft([[59,-49],[43.9,-6.8],[29,36.4],[25.5,49]],3.8),
      metal(shape("M25.3 12.6Q27.2 11.5 29.6 12.2L28 16.3L24.8 16.2L24.5 14.2Z"),"shaft",.25),
      metal(cup(9.8,33.2,1.8,2.4,15),"shaft",.24),
      toned(shape("M11.5 32L14 32.4L13.2 35.6L10.6 35.3Z",.16),.49),
      // The fixed rest has a short collar against the body and a deep
      // ebonite side. Its lower edge disappears behind the neighboring cup.
      toned(cup(-1.6,14.4,3.6,13.9,22),.62),
      ebonite(shape("M-6.9 1.8Q-4.3 2.1 -.2 4.1Q3.7 6.5 1.4 15.7L-4.7 29.7L-11.9 36.6L-19 35.1Q-22 33.6 -20.4 27.1Q-18.7 16.8 -13.9 9.1Q-10 2.1 -6.9 1.8Z"),.33),
      ebonite(cup(-11.1,20.2,5.9,17.9,22),.30),
      metal(cup(-14.6,41.6,16.3,11.8,-19),"cup",.37),
    ],
  },
  tenor: {
    pin: [8,-6],
    touch: "M-14.2 -30.4Q-13.6 -32.8 -10.8 -30.4Q-8 -28.3 -5 -24.3Q-2.2 -21 3.9 -18.9C11.3 -16 15.5 -9.3 14.8 .7L13.5 11.6Q13.4 15.5 11 15Q9.6 14.9 9.5 11.2Q9.3 3.8 4.7 1.6Q1.5 -.2 -3.4 -1.2Q-5 -2 -5 -5L-4.1 -12.4Q-3.1 -17 -7.5 -17.9Q-11.1 -18.7 -14.1 -16.8Z",
    bevel: "M-13.3 -30.2Q-9.2 -27.7 -6.4 -23.6Q-3.8 -20 2.7 -17.8Q11.4 -14.5 13.5 -5.8Q15 1.3 12.2 13.9Q12.4 1.1 10 -7.1Q7.4 -13.1 1.1 -16Q-6.1 -18.8 -8.6 -24.6Z",
    parts: [
      metal(shape("M-25 -50L-4.7 -50L-6.2 48H-24Q-20 1 -25 -50Z"),"shaft",.35),
      metal(shape("M19 -50L45 -50L44.7 48L19.1 48Z"),"shaft",.35),
      shaft([[-20.8,-50],[-21.5,-19.8],[-22.4,9.5]],2.6,[[-21.9,-17.4]]),
      shaft([[-15.3,-50],[-15.9,-11.3],[-16.1,4.2]],3.5),
      metal(shape("M-23.7 -49L-20.9 -49L-20.9 -15.7L-22.1 2.7Q-21.1 9.2 -19.9 11.6Q-21.3 14.2 -23.6 14.2L-25.3 33.2Q-26.8 39.1 -26.4 47.8L-43.9 41.3L-47.6 42.8L-46.1 24.9Q-36.5 13.9 -32.7 5.1Q-30.7 .5 -29.8 -11.5Z"),"guard",.29),
      metal(shape("M-34.6 8.6Q-30.5 6.7 -23.5 7.9L-17.5 5.3L-14.3 5.3L-15.5 10.1Q-25.6 12.3 -33.4 11.7Z"),"bar",.24),
      ball(-31.8,8.7,3.8,3.7),
      metal(shape("M-14.2 -14.4Q-9.8 -17 -5.8 -15.1L-4 -9.7Q-7.5 -5.9 -12.5 -7.3L-16.2 -8.1Z"),"bar",.29),
      metal(cup(-15.6,-9.6,3.9,4.5,8),"bearing",.24), line("M-15.9 -12.1L-16.4 -7.8",.24),
      shaft([[-16.7,-4.7],[-16.7,3]],4.1), hinge(-16.7,-3.3,4.5,2.4),
      metal(shape("M13.5 15.3L18.6 14L21.4 12.2L25.4 18.1L24.8 26.3L18.2 28.4L.8 28.3Z"),"bar",.34),
      thumbRest(-5.4,18.3,13.5,19.5,27,-3.1,-5.4),
      metal(cup(40.3,15.9,19.1,24.3,-28),"shaft",.30),
      toned(cup(39.1,17.1,18.5,23.2,-28),.38),
      metal(cup(39.5,14.4,17.7,22.3,-28),"cup",.38),
      metal(shape("M37.7 17.3Q40.6 24.7 41.5 35.8L43 48.5L38.1 48.6L38.1 35.2Q36.9 25 37.7 17.3Z"),"guard",.22),
    ],
  },
  baritone: {
    pin: [13.1,-4.8],
    // The octave spatula follows the contour of the fixed rest. The
    // fold at its root is behind the upper pivot, and its rounded toe
    // ends above the separate low-A lever.
    touch: "M-1.6 -51.4L3.7 -52.1Q2.7 -42.1 3.8 -37.5Q5.5 -31.4 8.5 -24.4Q14.3 -13.1 16.8 -1.6Q18.4 5.9 16.6 10.1Q15.4 12.7 12.1 13.2Q9.7 13.4 9.9 11.8Q11.4 4.2 8.2 -3.2Q5.3 -12.8 1.6 -17.1Q-1.7 -21.7 -1.8 -28.1L.1 -34.8Q-3.1 -40 -1.6 -51.4Z",
    bevel: "M1 -40.5Q1.5 -35.2 5.2 -26Q15 -4.1 14.5 5.4Q15 10.2 12.5 12.6Q16.5 12.3 17.1 7.6Q17.7 .3 15.3 -7.5L5.1 -32.4Z",
    parts: [
      // The fixed ebonite rest stands clear of the body on a short metal boss.

      metal(shape("M1.5 -65Q3 -34.4 -3.8 -25.8Q-6.1 -20.7 -6.7 -15L-6.6 -3.1Q-9.4 17.8 -14 32.4L-23 68L58 68L62 -65Z"),"shaft",.39),
      wash("M15.9 -52Q9.3 -24.2 15.4 -13.9Q21.7 -4.1 21.3 9.4L25 2.4Q25.6 -18.3 18.4 -29.8L21.9 -49.1Z",.32),
      // The second spatula is seen edge on, on the far side of the
      // pivot. Its shank emerges from behind the end of the bearing.
      metal(shape("M-6.7 -50Q-9.3 -47.7 -16 -46.6L-23.4 -46.5Q-29.1 -46.8 -32.5 -37.1Q-38.7 -20.5 -36.1 -13Q-35 -10.6 -32.6 -11.9Q-25.3 -16.3 -23.2 -29.2L-21.6 -38.2Q-20.4 -41.7 -16 -42.8L-5.8 -46.4Z"),"guard",.34),
      wash("M-29.3 -39.5Q-28 -27 -33.2 -18Q-36 -14.6 -36.2 -17.4Q-36.5 -28.9 -29.3 -39.5Z",.36),
      metal(shape("M21.4 -53L26.8 -52.3Q23 -41.1 24.7 -32.4L24.8 -6Q24.3 3.3 22.3 3.6Q20.7 2.8 20.6 -.8L21.4 -16.4Q21.5 -30.4 15.5 -38.4L15 -44Z"),"bar",.30),
      metal(cup(53.3,-29.3,15.2,19.1,15),"cup",.36),
      shaft([[49.1,-10],[42.2,19.8],[34.6,52.1]],4.1),
      metal(shape("M-35.3 67Q-28.8 37.2 -25.7 26.4L-23.4 19.8L-20.6 18.7L-18.2 22.2L-21.6 29.8L-31 67.5Z"),"shaft",.33),
      metal(cup(-1.1,2.4,11.3,17.4,-5),"bearing",.32),
      metal(shape("M-24.2 19.5Q-23.8 15.2 -20.6 16L-17.8 18.3L-17.8 23.7Q-20.2 26.1 -22.9 25.3Z"),"bar",.32),
      metal(shape("M-17.4 22.8Q-11.4 24.1 -6.5 20.6L-4.9 21.1Q-4.4 25.8 -10.6 29L-16.7 30.1Z"),"bar",.32),
      metal(shape("M-9.6 39.9Q-12.1 47.8 -14.9 50.2L-17.9 48.9L-14.4 40.1Z"),"bar",.26),
      metal(shape("M14.4 49.7Q16.9 48.8 20.5 50L40.4 52.1L40.3 55.9L16.3 54.1L12.1 53.9Z"),"bar",.34),
      metal(cup(14,53,3.8,4.4,8),"bearing",.26),
      wash("M-.6 21.8Q5.6 19.4 12.1 23.6Q11.7 36.2 6.9 43.1Q3.3 47.4 -1.6 42.8Q-6.6 36.9 -6.1 30Z",.35),
    ],
    foreground: [
      metal(cup(-5.4,-45.4,4.4,4.1,13),"bearing",.32),
      thumbRest(-4.7,.6,11.7,19.5,-5,-.9,-1.3),
      metal(cup(-22.8,21,2.6,4.1,14),"bearing",.32),
      line("M-23.6 18.9Q-22.1 21 -22.6 23.2",.24),
    ],
    lowA: {
      key:"low-a",text:"",at:[-11.8,34.4],
      d:"M-19.8 18.9Q-17.9 17.4 -16.1 20.4Q-15.6 24.4 -11.2 25.4L-5.6 26.2Q-2.8 29.2 -3.4 36.7Q-4.6 41.9 -10.5 45.7Q-15.6 47.5 -19.3 42.9Q-23.4 38.8 -23 31.7L-22.1 25.9Q-21.6 22.2 -19.8 18.9Z",
      bevel:"M-5.9 26.4Q-4.5 29.5 -5.2 37Q-6.1 42.6 -11.5 45.6Q-5.2 44.9 -3.7 39.2Q-2 32.4 -3.8 28.1Z",
    },
  },
};

export function rearThumb(model, from, at) {
  const view = views[model], [x,y] = at;
  const touches = [{ key:"octave", text:"", at:view.pin, d:view.touch, bevel:view.bevel }];
  const marks = [{ key:"octave", text:"octave key", at:view.pin, to:[x,y-140] }];
  if (view.lowA) {
    touches.push(view.lowA);
    marks.push({key:"low-a",text:"low A",at:view.lowA.at,to:[x,y+148]});
  }
  return {
    from, at, r:44, zoom:2,
    detail:{ center:view.lowA ? [0,1] : [0,0], touchWidth:6, ry:view.lowA ? 54 : 41, parts:flat(view.parts), ...(view.foreground && {foreground:flat(view.foreground)}), touches },
    marks, notes:[{at:[x,y-205],text:["Left thumb","rear view"]}],
  };
}
