// Front photographs rectified into the plane of each rolled lip. Coordinates
// run from -100 to 100 along its two radii. All interior contours are light on
// continuous brass; only the outer bead has an ink outline.
import { cup, P } from "../lib.mjs";
import { metal, wash } from "./surfaces.mjs";

const reflections = {
  tenor: {
    rim:"M-96 4C-95 50 -53 91 2 93C53 94 93 55 96 10C94 60 52 98 0 98C-58 96 -94 60 -96 4Z",
    wall:"M-98 5C-97 -48 -61 -91 -8 -97C26 -101 59 -85 81 -59C64 -69 45 -68 26 -68C-34 -73 -78 -40 -88 0Q-94 29 -83 47Q-94 35 -98 5Z",
    reflection:"M-16 -38Q-2 -60 24 -62Q36 -64 42 -60L45 -53Q15 -60 -7 -38Z",
    throat:"M-74 16C-64 -22 -23 -43 10 -39C42 -36 66 -4 73 18C87 57 46 88 8 91C-33 95 -69 70 -77 47Q-82 31 -74 16Z",
    opening:"M-66 13C-55 -17 -28 -29 -4 -28C25 -32 58 -4 65 18C77 48 52 75 20 86C-8 96 -50 77 -65 58Q-76 39 -66 13Z",
    lower:"M-64 4Q-38 -31 -7 -29Q16 -31 35 -18Q13 -26 -7 -25Q-44 -24 -64 10Z",
    density:.49,
  },
  baritone: {
    // Measured in the plane of the elliptical lip. The back-wall
    // reflection ends at the near throat, which has its own rolled highlight.
    wallArc: "M-19 -61C4 -77 38 -65 54 -39C68 -16 65 13 61 34C65 2 62 -22 52 -37C35 -62 5 -72 -17 -57Z",
    wall: "M-21 -44C-11 -42 8 -24 15 0Q20 14 13 25Q-8 22 -28 29C-32 10 -30 -19 -21 -44Z",
    throat: "M-64 61C-63 39 -40 27 -12 23C17 19 46 28 59 42Q66 49 62 62C44 77 17 89 -11 89Q-45 87 -64 69Z",
    nearWall: "M-59 65C-53 50 -30 42 -5 43C21 42 46 46 59 59C43 76 18 86 -9 87Q-39 87 -59 72Z",
    leftWing: "M-88 25C-88 14 -79 16 -69 27Q-62 33 -53 33Q-69 45 -68 61C-81 54 -88 37 -88 25Z",
    rightWing: "M60 36Q70 30 77 23Q87 13 86 31Q83 48 67 59L62 60Q66 47 60 36Z",
  },
};

export function bellMouth(lip, model) {
  const [x,y,rx,ry,angle] = lip, radians=angle*Math.PI/180;
  const co=Math.cos(radians), si=Math.sin(radians);
  const local = d => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_,u,v) =>
    P(x+rx*u/100*co-ry*v/100*si, y+rx*u/100*si+ry*v/100*co));
  if (model === "baritone") {
    const r=reflections.baritone;
    return [
      metal(cup(...lip),"flare",.43),
      wash(local(r.wallArc),.36),
      wash(local(r.leftWing),.13), wash(local(r.rightWing),.14),
      ["finish",local(r.wall),"bore"], wash(local(r.wall),.24),
      wash(local(r.throat),.21), ["finish",local(r.throat),"shaft"],
      // Only a narrow strip of light separates the two curved brass surfaces.
      wash(local("M-61 57C-59 39 -35 29 -15 26Q-4 24 11 25C-24 26 -49 39 -55 54Z"),.26),
      wash(local("M31 30Q54 34 61 45Q65 49 62 54L59 53Q59 40 31 30Z"),.30),
      wash(local(r.nearWall),.17), ["finish",local(r.nearWall),"shaft"],
      wash(local("M-67 67Q-40 90 -7 90Q32 92 61 66C36 94 -16 104 -56 80Z"),.31),
      ["shape",local("M-85 44C-67 77 -42 92 -8 95C23 98 51 84 73 64C55 86 27 99 -8 98C-43 96 -72 78 -85 44Z"),.08],
    ];
  }
  const r=reflections[model], opening=local(r.opening);
  const bowl=cup(x,y,rx-2,ry-1.6,angle)[1];
  return [
    metal(cup(...lip),"bar",.65), ["finish",bowl,"flare"],
    wash(local(r.wall),.19), wash(local(r.reflection),.76),
    wash(local(r.throat),.21),
    wash(opening,r.density), ["finish",opening,"bore"],
    wash(local(r.lower),.27), wash(local(r.rim),.29),
  ];
}
