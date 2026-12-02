// Each reflection is painted with its own piece of metal before the next tube crosses it.
import { between, domed, ferrule, oval, P, ribbon, sample, through, taper, taperOpen, tube } from "../lib.mjs";

const uniform = width => [[0, width], [1, width]];

function roundSurface(part, path, widths) {
  // Narrow rods and closed rings read best with their original fine outline.
  if (widths.every(([, width]) => width < 14) || /[AQZ]/.test(path)) return part;
  return [
    part,
    ribbon(path, widths, -.90, -.55, .18),
    ribbon(path, widths, .06, .36, .33),
    ribbon(path, widths, .37, .70, .14),
  ];
}

export function roundTube(d, width) {
  // A compound centreline describes separate parallel legs. Each has its own ends.
  return d.match(/M[^M]+/g).map(path => roundSurface(tube(path, width), path, uniform(width)));
}

export const roundTaper = (d, widths) => roundSurface(taper(d, widths), d, widths);
export const openTaper = (d, widths) => roundSurface(taperOpen(d, widths), d, widths);
export const roundDome = (d, width, both) => roundSurface(domed(d, width, both), d, Array.isArray(width) ? width : uniform(width));

export function sleeve(a, b, width) {
  return roundSurface(ferrule(a, b, width), `M${P(...a)}L${P(...b)}`, uniform(width));
}

// A broad return bow may have both edges measured independently, with different
// numbers of stations. Match their progress round the bend before shading it.
export function roundBranch(outer, inner) {
  const edges = [outer, inner].map(edge => sample(through(edge), 3));
  const sections = Math.max(12, Math.ceil(Math.max(...edges.map(e => e.at(-1).s)) / 18));
  const stations = edges.map(edge => {
    let i = 0;
    return Array.from({ length: sections + 1 }, (_, step) => {
      const at = edge.at(-1).s * step / sections;
      while (i < edge.length - 1 && edge[i].s < at) i++;
      const a = edge[Math.max(0, i - 1)], b = edge[i];
      const t = (at - a.s) / (b.s - a.s || 1);
      return [a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t];
    });
  });
  const rail = fraction => stations[0].map(([x, y], i) => [
    x + (stations[1][i][0] - x) * fraction,
    y + (stations[1][i][1] - y) * fraction,
  ]);
  const stripe = (a, b, tone) => ["shade", between(rail(a), rail(b))[1], tone];
  return [between(outer, inner), stripe(.09, .24, .20), stripe(.57, .73, .36), stripe(.73, .88, .16)];
}

// A foreshortened second-valve slide. Each socket turns back into the valve.
// The receiver lips curve across its two legs; the nearer crook hides their ends.
export function shortSlide(upper, lower, [left, top, width, height]) {
  const sockets = [upper, lower].map(([end, entry, bore]) => {
    const [x,y] = end, [ex,ey] = entry;
    const length = Math.hypot(ex-x, ey-y), ux = (ex-x)/length, uy = (ey-y)/length;
    const at = (distance, across) => P(x+distance*ux-across*uy, y+distance*uy+across*ux);
    const lip = dist => `M${at(dist,-bore*.49)}Q${at(dist+bore*.51,0)} ${at(dist,bore*.49)}`;
    const path = `M${at(length,0)}L${at(0,0)}`;
    return [roundDome(path, bore, true), ["line",lip(bore*.31),.48], ["line",lip(bore*.41),.26],
      ["line",lip(length-bore*.14),.32]];
  });
  // Both ends of the return come towards the camera. The lower socket hides
  // its inner wall; only a sliver of daylight shows above the lower knuckle.
  const at = (u,v) => P(left+width*u, top+height*v);
  const surface = `M${at(.71,.02)}C${at(.94,-.01)} ${at(1.05,.10)} ${at(.98,.21)}C${at(.92,.33)} ${at(.68,.39)} ${at(.62,.54)}Q${at(.56,.64)} ${at(.60,.71)}C${at(.65,.78)} ${at(.80,.80)} ${at(.84,.90)}Q${at(.89,.99)} ${at(.62,.99)}C${at(.27,1.02)} ${at(.04,.90)} ${at(.01,.70)}C${at(-.04,.46)} ${at(.16,.18)} ${at(.46,.07)}Q${at(.61,.02)} ${at(.71,.02)}Z`;
  return [sockets, ["shape",surface,.70],
    ["shade", `M${at(.04,.63)}C${at(.08,.30)} ${at(.38,.09)} ${at(.66,.06)}Q${at(.86,.03)} ${at(.95,.12)}Q${at(.65,.08)} ${at(.44,.21)}Q${at(.12,.38)} ${at(.04,.63)}Z`,.29],
    ["shade", `M${at(.12,.50)}Q${at(.34,.44)} ${at(.64,.31)}Q${at(.51,.46)} ${at(.39,.49)}L${at(.10,.56)}Z`,.73],
    ["shade", `M${at(.65,.31)}Q${at(.83,.22)} ${at(.88,.16)}Q${at(.90,.24)} ${at(.70,.40)}Q${at(.46,.56)} ${at(.57,.72)}Q${at(.68,.80)} ${at(.76,.87)}Q${at(.66,.93)} ${at(.48,.90)}Q${at(.32,.70)} ${at(.51,.48)}Z`,.30],
    ["line", `M${at(.05,.70)}Q${at(.14,.96)} ${at(.53,.96)}Q${at(.74,.97)} ${at(.79,.90)}`,.31],
  ];
}

// The wire is seen against tubing on one side and open air on the other.
export function wireRing(x,y,rx,ry,wire) {
  const half = wire/2;
  const outer = oval(x,y,rx+half,ry+half)[1];
  const inner = oval(x,y,rx-half,ry-half)[1].replaceAll("0 1 0","0 1 1");
  return [["shape",outer+inner,.46],["shade",outer+inner,.19],
    ["line",`M${P(x-rx,y)}A${rx} ${ry} 0 0 0 ${P(x,y+ry)}`,.24]];
}

// Side view of the socket clamped to a slide and its short knurled thumbscrew.
export function lyreSocket(x,y,w,h) {
  const xx = (t) => x+t*w, yy = (t) => y+t*h;
  const block = `M${P(xx(.32),yy(0))}L${P(xx(.82),yy(0))}Q${P(xx(1),yy(.08))} ${P(xx(1),yy(.28))}V${yy(.76)}Q${P(xx(1),yy(.92))} ${P(xx(.80),yy(1))}H${xx(.32)}Z`;
  return [
    ["shape",block,.72],["shade",block,.13],
    ["line",`M${P(xx(.46),yy(.06))}L${P(xx(.46),yy(.95))}`,.4],
    sleeve([xx(.12),yy(.5)],[xx(.32),yy(.5)],h*.18),
    ["shape",oval(xx(.1),yy(.5),w*.14,h*.24)[1],.5],
    ["shade",oval(xx(.1),yy(.5),w*.14,h*.24)[1],.32],
    ["line",`M${P(xx(.02),yy(.40))}L${P(xx(.16),yy(.37))}M${P(xx(.005),yy(.50))}L${P(xx(.20),yy(.46))}M${P(xx(.02),yy(.60))}L${P(xx(.18),yy(.56))}`,.24],
  ];
}

// The upright horns show the back of the bowl and the rolled lip beyond it.
// All stations run along the unrotated mouthpiece axis, from shank towards lip.
export function mouthpieceBowl(y, start, shoulder, farEdge, radius, neck) {
  const rimWidth = farEdge - shoulder;
  const length = shoulder - start;
  const bowl = (u, v) => P(start + length * u, y + radius * v);
  const rim = (u, v) => P(shoulder + rimWidth * u, y + radius * v);
  const flange = `M${rim(0,-1)}C${rim(.21,-1.03)} ${rim(.68,-1.03)} ${rim(.80,-.81)}C${rim(1.05,-.51)} ${rim(1.06,.53)} ${rim(.80,.83)}Q${rim(.62,1.05)} ${rim(.01,1)}C${rim(-.69,.99)} ${rim(-.68,-.96)} ${rim(0,-1)}Z`;
  const cup = `M${bowl(0,-neck/radius)}C${bowl(.17,-.55)} ${bowl(.40,-.80)} ${bowl(.95,-.80)}Q${rim(.36,-.76)} ${rim(.40,-.26)}C${rim(.51,.29)} ${rim(.37,.75)} ${bowl(.95,.80)}C${bowl(.54,.82)} ${bowl(.23,.66)} ${bowl(0,neck/radius)}Z`;
  return [
    ["shape", flange, .76],
    ["shade", `M${rim(.14,-.96)}Q${rim(.68,-1.05)} ${rim(.83,-.70)}C${rim(.99,-.29)} ${rim(1,.26)} ${rim(.85,.67)}Q${rim(.70,.96)} ${rim(.26,.96)}C${rim(.61,.71)} ${rim(.71,-.63)} ${rim(.14,-.96)}Z`, .32],
    ["line", `M${rim(.01,-.92)}C${rim(.65,-.87)} ${rim(.65,.92)} ${rim(.01,.94)}`, .46],
    ["shape", cup, .53],
    ["shade", `M${bowl(.02,-.31)}Q${bowl(.35,-.84)} ${bowl(.9,-.76)}L${bowl(1.01,-.65)}Q${bowl(.50,-.64)} ${bowl(.02,-.17)}Z`, .34],
    ["shade", `M${bowl(.37,-.27)}Q${bowl(.43,-.44)} ${bowl(.58,-.50)}Q${bowl(.50,-.03)} ${bowl(.56,.43)}L${bowl(.40,.37)}Q${bowl(.33,.05)} ${bowl(.37,-.27)}Z`, .76],
    ["shade", `M${bowl(.03,.24)}Q${bowl(.61,.75)} ${rim(.29,.50)}Q${rim(.17,.75)} ${bowl(.93,.77)}Q${bowl(.34,.79)} ${bowl(.03,.35)}Z`, .26],
  ];
}
