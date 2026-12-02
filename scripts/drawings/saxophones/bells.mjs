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
  baritone: [
    ["M-83.0438 30.2635Q-71.0852 42.752 -60.1029 48.5546Q-44.5629 23.8327 -21.6519 21.5956Q4.2998 17.9412 36.7316 34.5055Q56.6345 46.5629 71.2018 36.27Q77.9936 35.6156 77.7717 42.1486Q54.6913 82.3366 15.4187 88.7151Q-23.3501 97.7755 -51.0464 83.7314Q-69.2485 71.0508 -83.0438 30.2635Z",.23],
    ["M-62.9923 65.5789Q-59.118 43.0284 -47.925 36.8529Q-12.1107 19.0631 31.6292 36.3752Q55.9731 47.402 61.8724 55.5906Q36.2446 72.5826 4.2198 74.1434Q-37.7815 79.0908 -62.9923 65.5789Z",.26],
    ["M-18.8124 -59.8058C1.3462 -70.5383 33.2428 -66.0747 51.3461 -37.5831Q71.0781 -9.0574 63.3572 31.6313Q69.5715 -10.5548 49.2751 -35.6601C28.6519 -59.1685 2.2699 -62.6787 -18.1135 -55.7868Z",.38],
    ["M-85.19 55.0619Q-67.6614 84.9869 -36.24 93.0975Q12.5921 106.5529 62.8268 69.4113Q31.9453 97.9743 -12.2442 98.2892Q-59.013 98.5807 -78.5885 70.3596Z",.25],
  ],
};

export function bellMouth(lip, model) {
  const [x,y,rx,ry,angle] = lip, radians=angle*Math.PI/180;
  const co=Math.cos(radians), si=Math.sin(radians);
  const local = d => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_,u,v) =>
    P(x+rx*u/100*co-ry*v/100*si, y+rx*u/100*si+ry*v/100*co));
  if (model === "baritone") {
    return [
      metal(cup(...lip),"bar",.56), ["finish",cup(x,y-.7,rx-1.1,ry-1.1,angle)[1],"flare"],
      reflections.baritone.map(([curve,opacity])=>wash(local(curve),opacity)),
      // The near rolled bead catches a sliver of light along the lower arc.
      ["shape",local("M-91 35C-74 74 -44 95 -9 97C24 100 59 83 80 60L77 64C55 86 23 101 -9 99C-46 97 -74 77 -91 35Z"),.12],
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
