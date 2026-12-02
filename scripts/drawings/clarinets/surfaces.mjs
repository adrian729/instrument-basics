// The clarinets' turned wooden bodies, open rings and pad cups, in front-photo coordinates.
import { band, between, oval, P, ringKey, shape } from "../lib.mjs";

export const shade = (d, opacity) => ["shade", d, opacity];
export const toned = (part, density) => [part, shade(part[1], density)];

// Long reflected bands follow the measured change in diameter at each station.
// The original silhouette includes the rounded lip at the foot of the bell.
export function wood(part, stations) {
  const first = stations[0][0], length = stations.at(-1)[0] - first;
  const edge = (fraction, swell = 0) => stations.map(([x, top, bottom]) => {
    const t = (x - first) / length;
    return [x, top + (fraction + swell * 4 * t * (1 - t)) * (bottom - top)];
  });
  return [
    toned(part, .60),
    shade(between(edge(.04), edge(.20, .04))[1], .23),
    shade(between(edge(.51, -.06), edge(.95))[1], .27),
    shade(between(edge(.69, .04), edge(.92))[1], .31),
  ];
}

// The dark studio reflection bends around the same surface as the ring grooves.
export function ferrule(x0, x1, y0, y1, bow, grooves = []) {
  const [shell, ...cuts] = band(x0, x1, y0, y1, bow, grooves);
  const at = (x, t) => [x + bow * (2 * t - 1) ** 2, y0 + (y1 - y0) * t];
  const stripe = (t0, t1) => between(
    [at(x0, t0), at(x1, t0)], [at(x0, t1), at(x1, t1)],
  )[1];
  return [shell, shade(stripe(.38, .44), .28), shade(stripe(.44, .54), .53), shade(stripe(.85, .92), .19), ...cuts];
}

// The dark bore is smaller than the chimney that can be seen inside the silver ring.
export function bore(x, y, r) {
  return [
    toned(shape(oval(x, y, r)[1], .42), .66),
    ["fill", oval(x + .35, y + .5, r * .78)[1]],
  ];
}
export function fingerRing(center, radius, opening, ...arm) {
  const [ring] = ringKey(center, radius, opening, ...arm);
  return [ring, bore(...center, opening)];
}

// A shallow dished finger plate, viewed obliquely. The back wall is visible
// above the face. The small vent in the bass's first plate is a separate hole.
export function plate(x, y, rx, ry) {
  return [
    toned(oval(x, y - 2, rx, ry + 1.7), .30),
    shape(oval(x, y, rx, ry)[1], .68),
    shade(`M${P(x-rx+.9,y)}Q${P(x-rx*.35,y+ry*1.04)} ${P(x+rx-.6,y-1)}Q${P(x+rx*.80,y+ry)} ${P(x,y+ry)}Q${P(x-rx*.91,y+ry)} ${P(x-rx+.9,y)}Z`, .34),
  ];
}
// Reflection on the shallow cone of a closed pad cup. The arm is painted over it.
export function padCup(x, y, rx, ry = rx) {
  return [
    shape(oval(x, y, rx, ry)[1], .76),
    shade(`M${P(x-rx*.93,y-ry*.25)}Q${P(x-rx*.86,y-ry*.8)} ${P(x-rx*.48,y-ry*.85)}L${P(x,y)}L${P(x-rx*.96,y+ry*.19)}Z`, .31),
    shade(`M${P(x,y)}L${P(x+rx*.65,y-ry*.70)}Q${P(x+rx*.96,y-ry*.48)} ${P(x+rx*.96,y-ry*.10)}Z`, .24),
    shade(`M${P(x-rx*.94,y+ry*.23)}Q${P(x,y+ry*1.28)} ${P(x+rx*.95,y+ry*.18)}Q${P(x+rx*.58,y+ry*1.54)} ${P(x-rx*.56,y+ry*.79)}Z`, .26),
  ];
}
