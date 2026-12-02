// Reflections stay in the local plane of a cup or bell, including on an edge-on pad.
import { cup, line, loop, oval, P, ribbon, ring, rounded, shape, spike, taper, turned } from "../lib.mjs";

export const wash = (d, opacity) => ["shade", d, opacity];
export const toned = (part, opacity) => [part, wash(part[1], opacity)];
export const metal = (part, finish, weight = .52) => [shape(part[1], weight), ["finish", part[1], finish]];
export const ball = (x, y, rx, ry = rx) => metal(oval(x, y, rx, ry), "bearing", .48);
export const ebonite = (part, weight = .62) => [shape(part[1],weight), ["fill",part[1]], ["finish",part[1],"ebonite"]];

export function hinge(x,y,width,height) {
  const l=x-width/2, r=x+width/2, t=y-height/2, b=y+height/2;
  return metal(shape(`M${P(l,t+1)}Q${P(x,t-1.6)} ${P(r,t+1)}V${b}Q${P(x,b+2.2)} ${P(l,b)}Z`),"shaft",.35);
}

// The black rollers have a soft longitudinal glint and a visible axle at
// either end. Their supports belong to the separate plates underneath.
export function keyRoller(from, to, width) {
  const length = Math.hypot(to[0]-from[0],to[1]-from[1]);
  const ux=(to[0]-from[0])/length, uy=(to[1]-from[1])/length;
  const point=(along, across) => [from[0]+ux*along-uy*across, from[1]+uy*along+ux*across];
  const reach=width*.43, pin=width*.21;
  const axle = rounded([point(-reach,pin),point(length+reach,pin),point(length+reach,-pin),point(-reach,-pin)],width*.14);
  const start = -width*.24, end = length+width*.24, side = width/2;
  const cylinder = rounded([point(start,side), point(end,side), point(end,-side), point(start,-side)],width*.16);
  return [metal(axle,"bar",.37), ebonite(cylinder,.18)];
}

// The web thickens at its hinge. Light follows the ridge into the pointed end.
export function keyArm(from, to, width, both = false) {
  const d = `M${P(...from)}L${P(...to)}`;
  return [metal(spike(from, to, width, both), "bar"),
    ribbon(d, [[0,both ? 0 : width],[.22,width],[.65,width],[1,0]], .07, .59, .18)];
}

export function lever(d, width) {
  const widths = typeof width === "number" ? [[0,width],[1,width]] : width;
  return [shape(taper(d,widths)[1],.46), ribbon(d,widths,.04,.86,.27)];
}

function surface(cx, cy, rx, ry, angle) {
  return (points) => {
    const d = loop(points.map(([u, v]) => [cx + u * rx, cy + v * ry]))[1];
    return angle ? turned(d, angle, [cx, cy]) : d;
  };
}

export function pad(cx, cy, rx, ry = rx, angle = 0) {
  const panel = surface(cx, cy, rx, ry, angle);
  return [
    // The shallow side wall is visible below the face of the stamped cup.
    toned(shape(cup(cx - rx * .09, cy + Math.min(4, ry * .12), rx*1.02, ry, angle)[1], .47), .55),
    metal(cup(cx, cy, rx, ry, angle), "cup", .60),
    wash(panel([[.27,-.88],[.67,-.68],[.90,-.30],[.92,.17],[.78,.53],[.58,.73],[.67,.31],[.63,-.26]]), .20),
    wash(panel([[-.95,-.12],[-.81,.42],[-.48,.72],[.05,.85],[.55,.76],[.82,.50],[.62,.76],[.14,.96],[-.43,.84],[-.85,.48]]), .26),
  ];
}

export function button(x, y, r) {
  const nacre = surface(x, y, r, r, 0);
  return [
    toned(shape(oval(x, y + 1, r, r)[1], .65), .42),
    metal(oval(x + .04*r, y - .03*r, .89*r, .91*r), "pearl", .30),
    wash(nacre([[-.73,-.26],[-.48,-.65],[.19,-.84],[.45,-.66],[.03,-.52],[-.54,-.06],[-.78,.24]]), .12),
    wash(nacre([[-.58,.44],[-.25,.68],[.35,.67],[.72,.37],[.61,.62],[.27,.82],[-.27,.79]]), .22),
  ];
}

// Stamped guards have actual windows. Opposite winding leaves the cup, or the
// space beside it, visible all the way through each opening.
export function pierced(outline, windows) {
  const area = (points) => points.reduce((a,[x,y],i) => {
    const [u,v] = points[(i+1)%points.length];
    return a+x*v-y*u;
  },0);
  const d = [outline, ...windows.map(points => area(points)*area(outline)>0 ? [...points].reverse() : points)]
    .map(points => loop(points,.38)[1]).join("");
  return metal(shape(d), "guard", .60);
}

export function adjuster(x,y,rx,ry=rx) {
  return [
    metal(oval(x,y,rx,ry), "shaft", .49),
    metal(oval(x,y,rx*.73,ry*.75), "bearing", .32),
    line(`M${P(x-rx*.36,y+ry*.19)}L${P(x+rx*.36,y-ry*.19)}`, .39),
  ];
}

// In front of the upper cup is a short upright. The lower screw sits in the
// crossarm; its threaded tip projects through a nut below the lower shelf.
export function regulationLink(x, upper, lower, radius, shelf) {
  const tip = shelf + radius * 1.25;
  return [
    shaft([[x,upper],[x,tip]],radius*1.45),
    metal(shape(`M${P(x-radius,shelf-3)}Q${P(x,shelf-5)} ${P(x+radius,shelf-3)}V${shelf+2}Q${P(x,shelf+4)} ${P(x-radius,shelf+2)}Z`), "shaft", .36),
    ball(x,upper,radius), ball(x,lower,radius),
    line(`M${P(x-radius*.38,upper-radius*.45)}L${P(x+radius*.42,upper+radius*.29)}`,.29),
    line(`M${P(x-radius*.46,lower+radius*.11)}L${P(x+radius*.48,lower-radius*.12)}`,.29),
  ];
}

// An axle seen lengthwise. Its hinge tubes share that axis, with short seams
// at the ends of the moving sleeves. All coordinates are in the front photo.
export function shaft(points, width, seams = []) {
  const d = points.map(([x,y],i) => (i ? "L" : "M") + P(x,y)).join("");
  const profile = taper(d, [[0,width],[1,width]]);
  return [metal(profile,"shaft",.44),
    seams.map(([x,y]) => line(`M${P(x-width*.48,y)}Q${P(x,y+1.4)} ${P(x+width*.48,y)}`,.39))];
}

// A bearing ball sits on a post soldered to the body, seen almost end-on.
export function pillar(x,y,footX,footY,r) {
  const support = `M${P(footX,footY)}L${P(x,y)}`;
  return [metal(cup(footX,footY,r*.73,r*1.31),"shaft",.44),
    metal(taper(support,[[0,r*2.08],[.38,r*1.02],[1,r*1.01]]),"bar",.44),
    ball(x,y,r)];
}

// The soldering plate follows the curve of the tube. Where the stem rises
// from its centre the fillet is continuous; only the outer plate has a rim.
export function postStem(x, y, footX, footY, radius, plate) {
  const length = Math.hypot(x - footX, y - footY);
  const ux = (x - footX) / length, uy = (y - footY) / length;
  const point = (along, across) =>
    P(footX + along * ux - across * uy, footY + along * uy + across * ux);
  const r = radius;
  const heel = length * .35;
  const flank = side => `M${point(-r*.03,side*r*1.14)}
    C${point(r*.35,side*r*1.11)} ${point(heel,side*r*.83)} ${point(length*.62,side*r*.77)}
    L${point(length,side*r*.73)}`;
  const contourWidth = [[0,0],[.18,.66],[1,.74]];
  const stem = `${flank(-1)}L${point(length,r*.73)}
    L${point(length*.62,r*.77)}Q${point(heel,r*.8)} ${point(-r*.03,r*1.14)}
    C${point(-r*.52,r*.82)} ${point(-r*.54,-r*.72)} ${point(-r*.03,-r*1.14)}Z`;
  const angle = Math.atan2(uy, ux) * 180 / Math.PI;
  return [
    metal(plate ?? cup(footX,footY,r*.83,r*1.52,angle),"shaft",.32),
    metal(["shape",stem],"bar",0),
    ["fill",taper(flank(-1),contourWidth)[1]], ["fill",taper(flank(1),contourWidth)[1]],
    wash(`M${point(r*.22,-r*1.07)}
      C${point(-r*.36,-r*1.01)} ${point(-r*.58,-r*.36)} ${point(-r*.55,r*.13)}
      Q${point(-r*.51,r*.91)} ${point(r*.13,r*1.10)}
      C${point(-r*.52,r*.96)} ${point(-r*.72,r*.24)} ${point(-r*.63,-r*.16)}
      Q${point(-r*.55,-r*.87)} ${point(r*.22,-r*1.07)}Z`,.29),
    wash(`M${point(-r*.32,-r*.62)}Q${point(r*.55,-r*.46)} ${point(length,-r*.51)}
      L${point(length,-r*.28)}Q${point(r*.45,-r*.26)} ${point(-r*.39,-r*.36)}Z`,.29),
    wash(`M${point(-r*.30,r*.58)}Q${point(r*.8,r*.51)} ${point(length,r*.44)}
      L${point(length,r*.69)}Q${point(r*.65,r*.72)} ${point(-r*.06,r*.99)}Z`,.36),
  ];
}

export function mountedPost(x, y, footX, footY, radius, plate) {
  return [postStem(x, y, footX, footY, radius, plate), ball(x, y, radius)];
}

// The adjustable felt stop of a key guard, with a recessed centre and slots.
export function guardStop(x,y,rx,ry=rx) {
  return [metal(cup(x,y,rx,ry),"bearing",.45),
    ring(x,y,rx*.78,ry*.80,0,.28), toned(shape(cup(x,y,rx*.44,ry*.48)[1],.30),.81),
    [35,145,250].map(a => {
      const t=a*Math.PI/180, u=Math.cos(t)*rx, v=Math.sin(t)*ry;
      return line(`M${P(x+u*.36,y+v*.36)}L${P(x+u*.76,y+v*.76)}`,.54);
    })];
}

// Two ferrules join the body and bell to the bow. Their lips
// and fine chased lines follow the same projected ellipse around each tube.
export function bowFerrule(left, right, yLeft, yRight, sag, height, reeded = false) {
  const x = t => left + (right-left)*t;
  const y = t => yLeft*(1-t) + yRight*t + 4*sag*t*(1-t);
  const midX = x(.5), controlY = (yLeft+yRight)/2 + 2*sag;
  const band = (a,b) => `M${P(left,yLeft+a)}Q${P(midX,controlY+a)} ${P(right,yRight+a)}
    L${P(right,yRight+b)}Q${P(midX,controlY+b)} ${P(left,yLeft+b)}Z`;
  const milling = [];
  for (let i=1; i<49; i++) {
    // Equal spacing on the circumference foreshortens toward both edges.
    const t=(1-Math.cos(i*Math.PI/49))/2;
    if (reeded) {
      // The Amati has vertical fluting across the centre of the band.
      milling.push(`M${P(x(t),y(t)+7.1)}L${P(x(t)+.22,y(t)+height-7.3)}
        L${P(x(t)+.63,y(t)+height-7.7)}L${P(x(t)+.54,y(t)+7.6)}Z`);
      continue;
    }
    for (const h of [6.8,height-9.4]) {
      milling.push(`M${P(x(t),y(t)+h)}Q${P(x(t)-.9,y(t)+h+1.6)} ${P(x(t)-.4,y(t)+h+3.1)}
        Q${P(x(t)+1,y(t)+h+2.3)} ${P(x(t)+.5,y(t)+h+.2)}Z`);
    }
  }
  return [
    metal(["shape",band(0,height)], "shaft", .36),
    wash(`M${P(x(.54),y(.54)+1)}Q${P(x(.61),y(.61)+height*.32)} ${P(x(.58),y(.58)+height-1)}
      L${P(x(.67),y(.67)+height-1)}Q${P(x(.70),y(.70)+height*.45)} ${P(x(.65),y(.65)+1)}Z`,.25),
    wash(`M${P(x(.11),y(.11)+1)}L${P(x(.14),y(.14)+height-1)}
      L${P(x(.18),y(.18)+height-1)}L${P(x(.16),y(.16)+1)}Z`,.16),
    metal(["shape",band(0,3.8)], "bar", .22),
    metal(["shape",band(height-4.1,height)], "bar", .24),
    wash(band(5.1,6.6),.26), wash(band(height-7.2,height-5.7),.28),
    wash(milling.join(""),.32),
  ];
}
