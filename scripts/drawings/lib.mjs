// What the brass drawings are built from (README.md here says how they're made): a tube's centre line, bent
// like the real tubing; a tube that tapers, as an outline; and the small parts every valved brass has, each
// drawn one way (a ferrule, a piston valve, a water key, a mouthpiece, a bell's rim). Everything is in the
// drawing's pixels, which are its photo's; each maker returns parts as src/notations/art.ts paints them.

const f = (v) => String(Math.round(v * 10) / 10);
export const P = (x, y) => `${f(x)} ${f(y)}`;
const rad = (deg) => (deg * Math.PI) / 180;

// ---- Centre lines ---------------------------------------------------------------------------------------------

// A centre line through corners, each bent to its radius ([x, y, r]: tubing is straight runs and round bends).
// A half turn is two square corners of half its width.
export function bent(points) {
  let d = `M${P(points[0][0], points[0][1])}`;
  for (let i = 1; i < points.length; i++) {
    const [bx, by, r = 0] = points[i];
    if (!r || i === points.length - 1) { d += `L${P(bx, by)}`; continue; }
    const [ax, ay] = points[i - 1], [cx, cy] = points[i + 1];
    const l1 = Math.hypot(bx - ax, by - ay), l2 = Math.hypot(cx - bx, cy - by);
    const u1 = [(bx - ax) / l1, (by - ay) / l1], u2 = [(cx - bx) / l2, (cy - by) / l2];
    const cross = u1[0] * u2[1] - u1[1] * u2[0], dot = u1[0] * u2[0] + u1[1] * u2[1];
    const phi = Math.atan2(Math.abs(cross), dot); // (how far it turns)
    if (phi < 1e-6) { d += `L${P(bx, by)}`; continue; }
    const t = r * Math.tan(phi / 2), side = Math.sign(cross);
    const p1 = [bx - u1[0] * t, by - u1[1] * t];
    const o = [p1[0] - u1[1] * r * side, p1[1] + u1[0] * r * side]; // (the bend's centre)
    d += `L${P(p1[0], p1[1])}`;
    const n = Math.ceil(phi / (Math.PI / 2) - 1e-9), step = (phi / n) * side, h = (4 / 3) * Math.tan(Math.abs(step) / 4) * r;
    let a = Math.atan2(p1[1] - o[1], p1[0] - o[0]);
    for (let k = 0; k < n; k++) {
      const b = a + step;
      const s = [o[0] + r * Math.cos(a), o[1] + r * Math.sin(a)], e = [o[0] + r * Math.cos(b), o[1] + r * Math.sin(b)];
      const ts = [-Math.sin(a) * side, Math.cos(a) * side], te = [-Math.sin(b) * side, Math.cos(b) * side];
      d += `C${P(s[0] + ts[0] * h, s[1] + ts[1] * h)} ${P(e[0] - te[0] * h, e[1] - te[1] * h)} ${P(e[0], e[1])}`;
      a = b;
    }
  }
  return d;
}

// A smooth centre line through points (a curve that isn't a round bend: a bell's branch seen at a slant).
export function through(points, tension = 0.5) {
  let d = `M${P(points[0][0], points[0][1])}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i], p1 = points[i], p2 = points[i + 1], p3 = points[i + 2] ?? p2;
    const k = tension / 3 * 2;
    d += `C${P(p1[0] + (p2[0] - p0[0]) * k / 2, p1[1] + (p2[1] - p0[1]) * k / 2)} ${P(p2[0] - (p3[0] - p1[0]) * k / 2, p2[1] - (p3[1] - p1[1]) * k / 2)} ${P(p2[0], p2[1])}`;
  }
  return d;
}

// A path's points, every `step` pixels or so, with how far along each is (absolute M L H V Q C, one line).
export function sample(d, step = 2) {
  const tokens = d.match(/[MLHVCQ]|-?\d*\.?\d+(?:e-?\d+)?/g);
  const out = [];
  let i = 0, cmd = "", x = 0, y = 0;
  const num = () => Number(tokens[i++]);
  const push = (px, py) => { const last = out.at(-1); if (!last || Math.hypot(px - last.x, py - last.y) > 1e-6) out.push({ x: px, y: py }); };
  while (i < tokens.length) {
    if (/[MLHVCQ]/.test(tokens[i])) cmd = tokens[i++];
    if (cmd === "M") { x = num(); y = num(); push(x, y); cmd = "L"; continue; }
    if (cmd === "L" || cmd === "H" || cmd === "V") {
      const nx = cmd === "V" ? x : num(), ny = cmd === "H" ? y : num();
      const n = Math.max(1, Math.ceil(Math.hypot(nx - x, ny - y) / step));
      for (let k = 1; k <= n; k++) push(x + ((nx - x) * k) / n, y + ((ny - y) * k) / n);
      x = nx; y = ny; continue;
    }
    if (cmd === "Q") {
      const cx = num(), cy = num(), endX = num(), endY = num();
      const n = Math.max(2, Math.ceil((Math.hypot(cx-x, cy-y) + Math.hypot(endX-cx, endY-cy)) / step));
      for (let k = 1; k <= n; k++) {
        const t = k/n, m = 1-t;
        push(m*m*x + 2*m*t*cx + t*t*endX, m*m*y + 2*m*t*cy + t*t*endY);
      }
      x = endX; y = endY; continue;
    }
    const x1 = num(), y1 = num(), x2 = num(), y2 = num(), x3 = num(), y3 = num();
    const n = Math.max(2, Math.ceil((Math.hypot(x1 - x, y1 - y) + Math.hypot(x2 - x1, y2 - y1) + Math.hypot(x3 - x2, y3 - y2)) / step));
    for (let k = 1; k <= n; k++) {
      const t = k / n, m = 1 - t;
      push(m * m * m * x + 3 * m * m * t * x1 + 3 * m * t * t * x2 + t * t * t * x3, m * m * m * y + 3 * m * m * t * y1 + 3 * m * t * t * y2 + t * t * t * y3);
    }
    x = x3; y = y3;
  }
  let s = 0;
  out.forEach((p, k) => { if (k) s += Math.hypot(p.x - out[k - 1].x, p.y - out[k - 1].y); p.s = s; });
  out.forEach((p, k) => { // (which way it runs there)
    const a = out[Math.max(0, k - 1)], b = out[Math.min(out.length - 1, k + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    p.tx = (b.x - a.x) / l; p.ty = (b.y - a.y) / l;
  });
  return out;
}
// Centre lines, one after another, as one (each starting where the one before ends).
export const run = (...ds) => ds.map((d, i) => (i ? d.replace(/^M/, "L") : d)).join("");

// The point a share of the way along a path (0 its start, 1 its end), and which way the path runs there.
export function along(d, share) {
  const pts = sample(d, 1), at = share * pts.at(-1).s;
  const p = pts.find((q) => q.s >= at) ?? pts.at(-1);
  return { x: p.x, y: p.y, tx: p.tx, ty: p.ty, deg: (Math.atan2(p.ty, p.tx) * 180) / Math.PI };
}

// A line of points, fewer: none left out that's more than `tol` from the line through those kept.
function fewer(pts, tol) {
  const keep = new Array(pts.length).fill(false);
  keep[0] = keep[pts.length - 1] = true;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    let worst = 0, at = -1;
    const dx = pts[b][0] - pts[a][0], dy = pts[b][1] - pts[a][1], l = Math.hypot(dx, dy) || 1;
    for (let k = a + 1; k < b; k++) {
      const dist = Math.abs((pts[k][0] - pts[a][0]) * dy - (pts[k][1] - pts[a][1]) * dx) / l;
      if (dist > worst) { worst = dist; at = k; }
    }
    if (worst > tol) { keep[at] = true; stack.push([a, at], [at, b]); }
  }
  return pts.filter((_, k) => keep[k]);
}

// A path turned about a point, clockwise on the page (absolute M L H V C Q A Z).
export function turned(d, deg, [cx, cy]) {
  const c = Math.cos(rad(deg)), s = Math.sin(rad(deg));
  const at = (x, y) => P(cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c);
  const tokens = d.match(/[MLHVCQAZ]|-?\d*\.?\d+(?:e-?\d+)?/g);
  let i = 0, cmd = "", x = 0, y = 0, out = "";
  const num = () => Number(tokens[i++]);
  while (i < tokens.length) {
    if (/[MLHVCQAZ]/.test(tokens[i])) cmd = tokens[i++];
    if (cmd === "Z") out += "Z";
    else if (cmd === "M" || cmd === "L") { x = num(); y = num(); out += cmd + at(x, y); cmd = "L"; }
    else if (cmd === "H") { x = num(); out += `L${at(x, y)}`; }
    else if (cmd === "V") { y = num(); out += `L${at(x, y)}`; }
    else if (cmd === "C") { const n = [num(), num(), num(), num(), num(), num()]; [x, y] = [n[4], n[5]]; out += `C${at(n[0], n[1])} ${at(n[2], n[3])} ${at(x, y)}`; }
    else if (cmd === "Q") { const n = [num(), num(), num(), num()]; [x, y] = [n[2], n[3]]; out += `Q${at(n[0], n[1])} ${at(x, y)}`; }
    else { const n = [num(), num(), num(), num(), num()]; x = num(); y = num(); out += `A${f(n[0])} ${f(n[1])} ${f(n[2] + deg)} ${n[3]} ${n[4]} ${at(x, y)}`; }
  }
  return out;
}
// Points turned the same way.
export const turnedPoints = (points, deg, [cx, cy]) => points.map(([x, y]) => {
  const c = Math.cos(rad(deg)), s = Math.sin(rad(deg));
  return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
});

// A line beside a path: `by` pixels to its right as the path runs (negative: to its left).
export function aside(d, by) {
  return fewer(sample(d, 2).map((p) => [p.x - p.ty * by, p.y + p.tx * by]), 0.12).map(([x, y], k) => `${k ? "L" : "M"}${P(x, y)}`).join("");
}

// ---- Parts ----------------------------------------------------------------------------------------------------

export const tube = (d, width) => ["tube", d, width];
export const shape = (d, weight) => weight === undefined ? ["shape", d] : ["shape", d, weight];
export const line = (d, weight) => (weight ? ["line", d, weight] : ["line", d]);

// The two edges of a tube that tapers along its centre line: widths are [share of its length, width] stops.
function edges(d, widths, first = 1, second = -1) {
  const pts = sample(d, 2), total = pts.at(-1).s;
  const width = (s) => {
    const t = s / total;
    let k = widths.findIndex(([at]) => at >= t);
    if (k <= 0) return widths[k === 0 ? 0 : widths.length - 1][1];
    const [t0, w0] = widths[k - 1], [t1, w1] = widths[k];
    return w0 + ((w1 - w0) * (t - t0)) / (t1 - t0);
  };
  const side = (sign) => fewer(pts.map((p) => { const w = width(p.s) / 2; return [p.x - p.ty * w * sign, p.y + p.tx * w * sign]; }), 0.12);
  return [side(first), side(second)];
}
// A tube's widths, said where they were measured: [[x, y, width]...] (each point on or near its centre line), as
// the stops taper() takes.
export function gauge(d, at) {
  const pts = sample(d, 1), total = pts.at(-1).s;
  const near = (x, y) => pts.reduce((best, p) => (Math.hypot(p.x - x, p.y - y) < Math.hypot(best.x - x, best.y - y) ? p : best));
  return at.map(([x, y, w]) => [near(x, y).s / total, w]).sort((m, n) => m[0] - n[0]);
}
const joined = (pts) => pts.map(([x, y], k) => `${k ? "L" : "M"}${P(x, y)}`).join("");
// A reflection between two fractions of a tube's radius, following the bend and taper.
export function ribbon(d, widths, first, second, density) {
  const [a, b] = edges(d, widths, first, second);
  return ["shade", `${joined(a)}${joined(b.reverse()).replace("M", "L")}Z`, density];
}

// A tapering tube: an outline all round (its ends under what it joins: a ferrule, a valve).
export function taper(d, widths) {
  const [a, b] = edges(d, widths);
  return ["shape", `${joined(a)}${joined(b.reverse()).replace("M", "L")}Z`];
}
// The same, outlined along its sides but not across its far end (where it runs on into another tube).
export function taperOpen(d, widths) {
  const [a, b] = edges(d, widths);
  return ["open", `${joined(a.reverse())}${joined(b).replace("M", "L")}`];
}

// A tube by its two edges, where the photo gave them rather than a centre line (a wide branch seen at a slant,
// one edge of it hidden for a stretch): each edge's points run the same way, start to end. An outline all round.
export function between(a, b) {
  return ["shape", `${through(a)}${through([...b].reverse()).replace(/^M/, "L")}Z`];
}
// The points of a U's crook, from the end of one leg to the end of the other, `depth` below (or above: negative)
// the line between them. `square` 2 is half an ellipse; more makes its corners squarer, as a slide's crook is.
export function crook([x0, y0], [x1, y1], depth, square = 2, n = 12) {
  const out = [];
  for (let k = 0; k <= n; k++) {
    const t = (Math.PI * k) / n, c = Math.cos(t), s = Math.sin(t), e = 2 / square;
    const u = (1 - Math.sign(c) * Math.abs(c) ** e) / 2; // (how far across, 0 to 1)
    out.push([x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + depth * Math.abs(s) ** e]);
  }
  return out;
}

// A length of tube as an outline, open at its far end (where it runs on under what's in front, or into what was
// drawn before it), its start a dome: the end of a tube that turns away from the viewer there, seen end on.
// `width` is its width, or its widths along it (stops, as taper() takes); `both`: a dome at its far end too.
export function domed(d, width, both = false) {
  const stops = Array.isArray(width) ? width : [[0, width], [1, width]];
  const [a, b] = edges(d, stops), pts = sample(d, 2);
  const dome = (p, from, to, w, sign) => { // (round the end at p, from one edge's end to the other's)
    const k = 0.5523 * w, t = [p.tx * sign, p.ty * sign], top = [p.x - t[0] * w, p.y - t[1] * w], n = [(from[0] - p.x) / w, (from[1] - p.y) / w];
    return `C${P(from[0] - t[0] * k, from[1] - t[1] * k)} ${P(top[0] + n[0] * k, top[1] + n[1] * k)} ${P(top[0], top[1])}C${P(top[0] - n[0] * k, top[1] - n[1] * k)} ${P(to[0] - t[0] * k, to[1] - t[1] * k)} ${P(to[0], to[1])}`;
  };
  const body = `${joined([...a].reverse())}${dome(pts[0], a[0], b[0], stops[0][1] / 2, 1)}${joined(b.slice(1)).replace("M", "L")}`;
  return both ? ["shape", `${body}${dome(pts.at(-1), b.at(-1), a.at(-1), stops.at(-1)[1] / 2, -1)}Z`] : ["open", body];
}

// A box: its middle, how long (along `deg`) and how wide. A ferrule on a tube, a cork's cup, a block.
export function box(cx, cy, long, wide, deg = 0) {
  const c = Math.cos(rad(deg)), s = Math.sin(rad(deg)), l = long / 2, w = wide / 2;
  const at = (a, b) => P(cx + a * c - b * s, cy + a * s + b * c);
  return ["shape", `M${at(-l, -w)}L${at(l, -w)}L${at(l, w)}L${at(-l, w)}Z`];
}
// A box by its corners, its corners rounded.
export function rect(x0, y0, x1, y1, r = 0) {
  if (!r) return ["shape", `M${P(x0, y0)}H${f(x1)}V${f(y1)}H${f(x0)}Z`];
  return ["shape", `M${P(x0 + r, y0)}H${f(x1 - r)}Q${P(x1, y0)} ${P(x1, y0 + r)}V${f(y1 - r)}Q${P(x1, y1)} ${P(x1 - r, y1)}H${f(x0 + r)}Q${P(x0, y1)} ${P(x0, y1 - r)}V${f(y0 + r)}Q${P(x0, y0)} ${P(x0 + r, y0)}Z`];
}
export const oval = (cx, cy, rx, ry = rx) => ["shape", `M${P(cx - rx, cy)}A${f(rx)} ${f(ry)} 0 1 0 ${P(cx + rx, cy)}A${f(rx)} ${f(ry)} 0 1 0 ${P(cx - rx, cy)}Z`];

// A ferrule: the short sleeve where two lengths of tube join, a little wider than the tube, across a straight
// run from one point to another.
export function ferrule([x0, y0], [x1, y1], wide) {
  return box((x0 + x1) / 2, (y0 + y1) / 2, Math.hypot(x1 - x0, y1 - y0), wide, (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI);
}
// Lines across a tube (a slide's stop, the end of a sleeve): each [x, y] on its centre line, `deg` the way it runs.
export function rings(points, wide, deg = 0, weight) {
  const c = Math.cos(rad(deg + 90)), s = Math.sin(rad(deg + 90)), w = wide / 2;
  return line(points.map(([x, y]) => `M${P(x - c * w, y - s * w)}L${P(x + c * w, y + s * w)}`).join(""), weight);
}

// A stay: the rod that braces one tube to another, from one tube's edge to the other's, thicker at its middle
// (`wide`: at its ends, at its middle). `feet`: its two flanges, the plates it's soldered to the tubes by, each
// seen from its edge as an arc on its tube ([half its height, how far onto the tube it shows]; 0: none).
// `barrel`: a thick rod with a thin neck at each end, as the big horns' stays are.
export function stay([x0, y0], [x1, y1], { wide = [5, 8], feet = [[11, 5], [11, 5]], barrel = false } = {}) {
  const l = Math.hypot(x1 - x0, y1 - y0), u = [(x1 - x0) / l, (y1 - y0) / l], n = [-u[1], u[0]];
  const foot = ([x, y], sign, at) => {
    if (!at) return [];
    const [h, deep] = at, a = [x + n[0] * h, y + n[1] * h], b = [x - n[0] * h, y - n[1] * h], out = (sign * deep * 4) / 3;
    return [line(`M${P(a[0], a[1])}C${P(a[0] + u[0] * out, a[1] + u[1] * out)} ${P(b[0] + u[0] * out, b[1] + u[1] * out)} ${P(b[0], b[1])}`)];
  };
  return [...foot([x0, y0], -1, feet[0]), ...foot([x1, y1], 1, feet[1]), taper(`M${P(x0, y0)}L${P(x1, y1)}`, barrel
    ? [[0, wide[0]], [0.12, wide[0]], [0.2, wide[1] * 0.8], [0.34, wide[1]], [0.66, wide[1]], [0.8, wide[1] * 0.8], [0.88, wide[0]], [1, wide[0]]]
    : [[0, wide[0]], [0.42, wide[1]], [0.58, wide[1]], [1, wide[0]]])];
}

// A piston valve, standing: its casing from under its top cap down (to its bottom cap, or to where it's hidden),
// the cap, the stem and the finger button. x is its middle where the casing starts (`slope`: how far its middle
// moves across for each pixel down, where the photo has the valves leaning); `wide` the casing's width (or its
// widths at the top and at the bottom); `ring` a band round the casing ([from y, to y]); `foot` the bottom cap
// ([from y, how much wider each side]); `button` the button's top, width and height. The top cap is a dome from
// `cap` down to the casing; or, with `lid` (where its knurled band starts), a flat lid on a wider band.
export function piston({ x, slope = 0, wide, cap, lid, casing, bottom, stem, button, band, ring, foot }) {
  const [w0, w1] = (Array.isArray(wide) ? wide : [wide, wide]).map((v) => v / 2), [by, bw, bh] = button, h = bw / 2;
  const X = (y) => x + slope * (y - casing), W = (y) => w0 + ((w1 - w0) * (y - casing)) / (bottom - casing);
  const across = (y0, y1, more, r) => {
    const a = [X(y0) - W(y0) - more, X(y0) + W(y0) + more], b = [X(y1) - W(y1) - more, X(y1) + W(y1) + more];
    return ["shape", r
      ? `M${P(a[0] + r, y0)}H${f(a[1] - r)}Q${P(a[1], y0)} ${P(a[1], y0 + r)}L${P(b[1], y1 - r)}Q${P(b[1], y1)} ${P(b[1] - r, y1)}H${f(b[0] + r)}Q${P(b[0], y1)} ${P(b[0], y1 - r)}L${P(a[0], y0 + r)}Q${P(a[0], y0)} ${P(a[0] + r, y0)}Z`
      : `M${P(a[0], y0)}H${f(a[1])}L${P(b[1], y1)}H${f(b[0])}Z`];
  };
  const c = X(cap), w = W(casing), capW = w + 4;
  const casingPanel = (a, b, density) => ["shade",
    `M${P(X(casing)+a*w0,casing)}L${P(X(casing)+b*w0,casing)}L${P(X(bottom)+b*w1,bottom)}L${P(X(bottom)+a*w1,bottom)}Z`, density];
  const bx = X(by), faceY = by + bh * .26, faceH = bh * .26;
  const capH = casing - cap, capY = cap + capH * .25;
  const collarTop = lid ?? cap + capH * .46;
  // Turned metal has a rounded shoulder, a shallow curved lower edge and a
  // knurled grip. The top felt is visible only in the views looking down on it.
  function grip(cx, top, rx, height) {
    const bottom = top + height;
    const profile = `M${P(cx-rx,top)}Q${P(cx,top+height*.24)} ${P(cx+rx,top)}L${P(cx+rx*.98,bottom-height*.2)}Q${P(cx+rx*.97,bottom)} ${P(cx+rx*.87,bottom)}Q${P(cx,bottom+height*.20)} ${P(cx-rx*.87,bottom)}Q${P(cx-rx,bottom)} ${P(cx-rx,bottom-height*.2)}Z`;
    const cuts = [];
    // Project the evenly spaced cuts around the cylinder onto its visible face.
    for (let i = -7; i <= 7; i++) {
      const t = i * Math.PI / 17, u = Math.sin(t), depth = Math.cos(t);
      const x = cx + rx * u;
      cuts.push(`M${P(x,top+height*(.18+.10*depth))}L${P(x+rx*.017,top+height*(.71+.10*depth))}`);
    }
    return [shape(profile,.58), ["shade",profile,.14],
      ["shade", `M${P(cx+rx*.3,top+height*.13)}H${f(cx+rx*.74)}V${f(bottom)}H${f(cx+rx*.3)}Z`,.24],
      line(cuts.join(""),.20)];
  }
  const capFace = lid === undefined ? oval(c, capY, capW*.88, capH*.23) : null;
  return [
    across(casing, bottom, 0), casingPanel(-.96,-.74,.22), casingPanel(.18,.55,.42), casingPanel(.55,.89,.16),
    ...(band ? [line(`M${P(X(band)-W(band),band)}Q${P(X(band),band+w*.11)} ${P(X(band)+W(band),band)}`,.5)] : []),
    ...(ring ? [across(ring[0],ring[1],1.5,2),
      line(`M${P(X(ring[1])-W(ring[1]),ring[1]-1)}Q${P(X(ring[1]),ring[1]+w*.11)} ${P(X(ring[1])+W(ring[1]),ring[1]-1)}`,.39)] : []),
    ...(foot ? grip(X(bottom),foot[0],w1+foot[1],bottom-foot[0]) : []),
    shape(`M${P(c-w*.80,cap)}Q${P(c,cap-capH*.10)} ${P(c+w*.80,cap)}Q${P(c+capW,cap+capH*.17)} ${P(c+capW,collarTop+1)}H${f(c-capW)}Q${P(c-capW,cap+capH*.19)} ${P(c-w*.80,cap)}Z`,.68),
    ...grip(X(collarTop),collarTop,capW,casing-collarTop),
    ...(capFace ? [shape(capFace[1],.38), ["fill",oval(c,capY,capW*.74,capH*.17)[1]],
      shape(oval(c,capY,stem*.72,capH*.10)[1],.28)] : []),
    tube(`M${P(c,capFace ? capY : cap)}L${P(X(by+bh),by+bh-1)}`,stem),
    ["shade", `M${P(c+stem*.02,cap)}L${P(c+stem*.34,cap)}L${P(bx+stem*.34,by+bh)}L${P(bx+stem*.02,by+bh)}Z`,.46],
    ...grip(bx,faceY,h,bh*.65),
    shape(oval(bx,faceY,h*.98,faceH)[1],.58),
    shape(oval(bx,faceY,h*.81,faceH*.70)[1],.28),
    ["shade", `M${P(bx-h*.72,faceY)}Q${P(bx-h*.4,faceY-faceH)} ${P(bx+h*.52,faceY-faceH*.40)}Q${P(bx,faceY-faceH*.46)} ${P(bx-h*.72,faceY+.12*faceH)}Z`,.19],
  ];
}

// A bell that opens to the right, seen as the makers' photos show it: from a little behind, so its rim is a narrow
// ellipse and it's the flare's outside that shows, the flare's two edges running into the rim's far (left) side.
// `upper` and `lower` are the edges' points from the tail towards the rim; `rim` the ellipse; `meet` the heights
// where the edges reach it. Returns the bell (open at the tail's end, where its tube carries on) and the rim's
// rolled edge: a line just inside the rim, all down the near side and, on the far side, above and below the flare.
export function flare({ upper: up0, lower: low0, rim: { x, y, rx, ry }, meet: [m0, m1], bead = 6, turn = 0 }) {
  // (a bell that isn't level, or stands up: worked out level, opening to the right, then turned about the rim's
  // middle; the edges' points are the picture's, `meet` the level bell's)
  const centre = [x, y], upper = turn ? turnedPoints(up0, -turn, centre) : up0, lower = turn ? turnedPoints(low0, -turn, centre) : low0;
  const put = (d) => (turn ? turned(d, turn, centre) : d);
  const on = (at, a = rx, b = ry) => x - a * Math.sqrt(Math.max(0, 1 - ((at - y) / b) ** 2));
  const a = rx - bead, b = ry - bead, k = ry / 334; // (k: the stubs' size, to the bell's)
  const up = through([...upper, [on(m0), m0]]), down = through([[on(m1), m1], ...[...lower].reverse()]);
  const round = `A${f(rx)} ${f(ry)} 0 0 1 `;
  const stub = (m, sign) => `M${P(on(m), m)}C${P(on(m) + 2 * k, m - sign * 14 * k)} ${P(on(m - sign * 30 * k, a, b) - 1.5 * k, m - sign * 18 * k)} ${P(on(m - sign * 42 * k, a, b), m - sign * 42 * k)}A${f(a)} ${f(b)} 0 0 ${sign > 0 ? 1 : 0} ${P(x, y - sign * b)}`;
  // (a bell seen almost from the side: its edges reach the rim at its very ends, and there's no far side to show)
  const stubs = [[m0, 1], [m1, -1]].filter(([m]) => b - Math.abs(m - y) >= 42 * k).map(([m, sign]) => line(put(stub(m, sign))));
  return {
    bell: ["open", put(`${up}${round}${P(x, y - ry)}${round}${P(x, y + ry)}${round}${P(on(m1), m1)}${down.replace(/^M[^C]+/, "")}`)],
    rim: [line(put(`M${P(x, y - b)}A${f(a)} ${f(b)} 0 0 1 ${P(x, y + b)}`)), ...stubs],
  };
}

// The point of a path nearest to a point.
export function nearest(d, [x, y]) {
  return sample(d, 1).reduce((best, p) => (Math.hypot(p.x - x, p.y - y) < Math.hypot(best.x - x, best.y - y) ? p : best));
}

// A water key: the cork's cup on the tube, where the water's let out; the lever over it, lying along the tube
// and turning on a screw in a post, its far end the tab that's pressed. `cup` is the cup's middle, which way it
// faces (deg: out of the tube) and its size (how far it stands off, how wide); `lever` the lever's line, from
// the cup to its tip; `pivot` the screw; `on` the tube it's on (its centre line and width there), for the post.
// `size`: the post's and the screw's, to the photo's (1: a trumpet's photo at 1400 pixels).
export function waterKey({ cup: [cx, cy, deg, tall = 15, wide = 22], lever, widths = [[0, 5], [0.42, 8.5], [0.6, 7], [1, 2.6]], pivot: [px, py], on: [d, width], size = 1, housing }) {
  const n = nearest(d, [px, py]), l = Math.hypot(px - n.x, py - n.y), ux = (px - n.x) / l, uy = (py - n.y) / l;
  // The cork meets the nipple first. The metal cup folds around its outer
  // edge; the lever seats on the back of the cup.
  const profile = (d, weight) => shape(turned(d, deg, [cx, cy]), weight);
  const local = (normal, across) => P(cx + normal * tall, cy + across * wide);
  const cork = profile(`M${local(-.5,-.35)}Q${local(-.60,0)} ${local(-.5,.35)}L${local(.12,.42)}L${local(.12,-.42)}Z`,.46);
  // A projecting drain nipple bridges the gap between the crook and the cork.
  const nipple = housing ? profile(`M${local(-1.32,-.54)}Q${local(-1.13,0)} ${local(-1.27,.55)}L${local(-.88,.43)}Q${local(-.66,.35)} ${local(-.43,.34)}L${local(-.41,-.35)}Q${local(-.84,-.36)} ${local(-1.04,-.47)}Z`,.39) : null;
  const shell = profile(`M${local(-.03,-.47)}Q${local(.02,0)} ${local(-.03,.47)}L${local(.35,.47)}Q${local(.64,.36)} ${local(.59,0)}Q${local(.64,-.36)} ${local(.35,-.47)}Z`,.58);
  const screw = oval(px, py, 4.6 * size);
  return [
    ...(housing ? [] : [ferrule([n.x + ux * (width / 2 - 1), n.y + uy * (width / 2 - 1)], [px, py], 7.5 * size)]),
    ...(nipple ? [nipple, ["finish",nipple[1],"bearing"]] : []),
    taper(lever, widths), ribbon(lever, widths, .12, .74, .36),
    cork, ["shade",cork[1],.60], shell, ["shade",shell[1],.19],
    ...(housing ?? []),
    shape(screw[1], .58), ["shade",screw[1],.18],
    line(`M${P(px-2.8*size,py+1.4*size)}L${P(px+2.8*size,py-1.4*size)}`,.33),
  ];
}

// A brass mouthpiece lying along x, its rim at the left, y its axis: the rim, the cup narrowing to the throat,
// the stem with its rings, and the shank that goes into the receiver. Each is [from x, to x, half its height]
// (the cup: its half heights at the rim and at the throat).
export function mouthpiece({ y, rim: [r0, r1, rh], cup: [c0, c1, ch, th], stem: [s0, s1, sh], rings: ringsAt = [], shank: [k0, k1, kh] }) {
  // The outside of the bowl meets the back of the rolled rim. From the
  // side the shoulder partly hides the rim; the dark stripe bends around both.
  const rw = r1 - r0, cw = c1 - c0;
  const lip = (u, v) => P(r0 + u*rw, y + v*rh);
  const bowl = (u, v) => P(c0 + u*cw, y + v*ch);
  const flange = `M${lip(.22,-.98)}Q${lip(.49,-1.05)} ${lip(.82,-.95)}Q${lip(1.09,-.85)} ${lip(1.06,-.57)}L${lip(1.06,.59)}Q${lip(1.08,.90)} ${lip(.82,.97)}Q${lip(.43,1.05)} ${lip(.18,.96)}C${lip(-.04,.84)} ${lip(-.04,-.82)} ${lip(.22,-.98)}Z`;
  const cup = `M${bowl(-.10,-1)}C${bowl(.44,-1)} ${P(c1-7,y-th-3)} ${P(c1,y-th)}Q${P(c1+2,y)} ${P(c1,y+th)}C${P(c1-7,y+th+3)} ${bowl(.43,1)} ${bowl(-.10,1)}Q${bowl(.03,.32)} ${bowl(-.10,-1)}Z`;
  return [
    rect(k0, y - kh, k1, y + kh, 1.5),
    rect(s0, y - sh, s1, y + sh, 1.5),
    ["shade",rect(s0,y+sh*.08,s1,y+sh*.45)[1],.32],
    ...ringsAt.map(([a, b, h]) => [rect(a, y - h, b, y + h, 2),
      line(`M${P(a+1.4,y-h*.85)}Q${P(a-1,y)} ${P(a+1.4,y+h*.86)}`,.28)]),
    shape(flange,.71),
    ["shade",`M${lip(.05,-.13)}Q${lip(.51,-.22)} ${lip(1.03,-.12)}L${lip(1.03,.22)}Q${lip(.43,.11)} ${lip(.04,.22)}Z`,.56],
    line(`M${lip(.60,-.95)}C${lip(.39,-.64)} ${lip(.42,.64)} ${lip(.58,.94)}`,.36),
    shape(cup,.66),
    ["shade",`M${bowl(-.02,-.16)}Q${bowl(.45,-.26)} ${bowl(.94,-.09)}L${bowl(.99,.10)}Q${bowl(.42,.04)} ${bowl(-.02,.16)}Z`,.54],
    ["shade",`M${bowl(-.04,.65)}Q${bowl(.52,.65)} ${P(c1,y+th*.52)}L${P(c1,y+th*.88)}Q${bowl(.46,.93)} ${bowl(-.06,.93)}Z`,.21],
  ];
}

// ---- Keywork (the saxophones) ---------------------------------------------------------------------------------

// A smooth closed outline through points: a touch piece, a plate, a guard.
export function loop(points, tension = 0.5) {
  const n = points.length, k = tension / 3;
  let d = `M${P(points[0][0], points[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = points[(i - 1 + n) % n], p1 = points[i], p2 = points[(i + 1) % n], p3 = points[(i + 2) % n];
    d += `C${P(p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k)} ${P(p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k)} ${P(p2[0], p2[1])}`;
  }
  return ["shape", `${d}Z`];
}
// A closed outline of straight sides, its corners rounded to `r` (or each to its own: [x, y, r]).
export function rounded(points, r = 3) {
  const n = points.length;
  let d = "";
  for (let i = 0; i < n; i++) {
    const [ax, ay] = points[(i - 1 + n) % n], [bx, by, br = r] = points[i], [cx, cy] = points[(i + 1) % n];
    const l1 = Math.hypot(ax - bx, ay - by), l2 = Math.hypot(cx - bx, cy - by), t = Math.min(br, l1 / 2, l2 / 2);
    const p = [bx + ((ax - bx) / l1) * t, by + ((ay - by) / l1) * t], q = [bx + ((cx - bx) / l2) * t, by + ((cy - by) / l2) * t];
    d += `${i ? "L" : "M"}${P(p[0], p[1])}Q${P(bx, by)} ${P(q[0], q[1])}`;
  }
  return ["shape", `${d}Z`];
}
// Broad reflected shapes measured on one uninterrupted piece of metal. A light
// island winds in the opposite direction within a tier, exposing the earlier coat.
export function polished(part, contours, densities = [.17, .22, .52]) {
  const tones = contours.map((paths, i) => ["shade", paths.map(points => rounded(points, 8)[1]).join(""), densities[i]]);
  return [part, ["shade", part[1], .09], ...tones];
}

// A key's cup (its pad's holder), seen face on or at a slant: an oval, turned `deg` clockwise.
export const cup = (cx, cy, rx, ry = rx, deg = 0) => (deg ? ["shape", turned(oval(cx, cy, rx, ry)[1], deg, [cx, cy])] : oval(cx, cy, rx, ry));
// The same as a line only (a rim inside a cup, a pearl's edge).
export const ring = (cx, cy, rx, ry = rx, deg = 0, weight = 0.5) => line(cup(cx, cy, rx, ry, deg)[1], weight);
// A pearl: the touch on a key, in its holder.
export const pearl = (cx, cy, r) => [oval(cx, cy, r), ring(cx, cy, r * 0.68, r * 0.68, 0, 0.4)];
// A roller between two touches: a black bar from one point to another, `wide` across, its ends round.
export function roller([x0, y0], [x1, y1], wide) {
  const l = Math.hypot(x1 - x0, y1 - y0), w = wide / 2, nx = (-(y1 - y0) / l) * w, ny = ((x1 - x0) / l) * w;
  return ["fill", `M${P(x0 + nx, y0 + ny)}L${P(x1 + nx, y1 + ny)}A${f(w)} ${f(w)} 0 0 0 ${P(x1 - nx, y1 - ny)}L${P(x0 - nx, y0 - ny)}A${f(w)} ${f(w)} 0 0 0 ${P(x0 + nx, y0 + ny)}Z`];
}
// A key's arm: a flat bar from its hinge to a point on its cup, `wide` across (`both`: pointed at its start too).
export function spike([x0, y0], [x1, y1], wide, both = false) {
  const l = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / l, uy = (y1 - y0) / l, w = wide / 2, nx = -uy * w, ny = ux * w;
  const t = Math.min(wide * 2.4, l * 0.4), at = (d, side) => P(x0 + ux * d + nx * side, y0 + uy * d + ny * side);
  const start = both ? `M${P(x0, y0)}L${at(t, 1)}` : `M${at(0, -1)}L${at(0, 1)}`;
  return ["shape", `${start}L${at(l - t, 1)}L${P(x1, y1)}L${at(l - t, -1)}${both ? `L${at(t, -1)}` : ""}Z`];
}
// A rod: a thin tube through points (straight between them).
export const rod = (points, wide) => ["tube", points.map(([x, y], k) => `${k ? "L" : "M"}${P(x, y)}`).join(""), wide];

// ---- Keywork (the clarinets) ----------------------------------------------------------------------------------

// A metal band round a body that lies along x (a joint's ring, a ligature): from x0 to x1 where it crosses the
// body's middle, y0 to y1 across. Seen from a camera level with another part of the instrument its two ends are
// arcs: `bow` is how far along x they are at the body's edges past where they are at its middle (positive for a
// band on the mouthpiece's side of the camera, negative on the bell's). `grooves`: thin lines round it, each
// the x where it crosses the middle.
export function band(x0, x1, y0, y1, bow = 0, grooves = []) {
  const ym = (y0 + y1) / 2, arc = (x, from, to) => `Q${P(x - bow, ym)} ${P(x + bow, to)}`;
  return [
    ["shape", `M${P(x0 + bow, y0)}L${P(x1 + bow, y0)}${arc(x1, y0, y1)}L${P(x0 + bow, y1)}${arc(x0, y1, y0)}Z`],
    ...grooves.map((x) => line(`M${P(x + bow, y0)}${arc(x, y0, y1)}`, 0.5)),
  ];
}
// A post: the pillar a rod turns in, its ball head at [x, y], `r` across; standing on the body at `foot`, where
// that shows (a flange there, and the pillar from it to the ball).
export function post([x, y], r, foot) {
  if (!foot) return [oval(x, y, r)];
  const [fx, fy] = foot, l = Math.hypot(x - fx, y - fy), deg = (Math.atan2(y - fy, x - fx) * 180) / Math.PI;
  return [cup(fx, fy, r * 0.55, r * 1.15, deg), ...(l > r * 1.7 ? [tube(`M${P(fx, fy)}L${P(x, y)}`, r * 0.95)] : []), oval(x, y, r)];
}
// A flat bar lying over what it crosses (a key's arm, from the cup or ring it carries to just past the rod it's
// soldered to): from one point to another, `wide` across, pointed at its start over `nose` pixels and at its end
// over `tail` (0: cut square).
export function bar([x0, y0], [x1, y1], wide, nose = 0, tail = 0) {
  const l = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / l, uy = (y1 - y0) / l, h = wide / 2;
  const at = (d, side) => P(x0 + ux * d - uy * h * side, y0 + uy * d + ux * h * side);
  const start = nose ? `M${P(x0, y0)}L${at(nose, 1)}` : `M${at(0, -1)}L${at(0, 1)}`;
  const end = tail ? `L${at(l - tail, 1)}L${P(x1, y1)}L${at(l - tail, -1)}` : `L${at(l, 1)}L${at(l, -1)}`;
  return ["shape", `${start}${end}${nose ? `L${at(nose, -1)}` : ""}Z`];
}
// A ring key: the ring round a finger hole and its arm in one outline (a racket), and the hole, black. `R` is
// the ring's outer radius, `hole` the hole's; the arm runs to `to`, its pointed end just past the rod it's
// soldered to, `wide` across, filleted into the ring over `fillet` pixels.
export function ringKey([cx, cy], R, hole, to, wide = 8, fillet = 7, tail = 5) {
  const l = Math.hypot(to[0] - cx, to[1] - cy), ux = (to[0] - cx) / l, uy = (to[1] - cy) / l, h = wide / 2, f = fillet;
  const at = (a, n) => P(cx + ux * a - uy * n, cy + uy * a + ux * n); // (a along the arm, n across it)
  const a = Math.sqrt((R + f) ** 2 - (h + f) ** 2), ta = (R * a) / (R + f), tn = (R * (h + f)) / (R + f), s = (R * (R + f) - h * (h + f)) / a;
  const d = `M${at(ta, 1 * tn)}A${f1(R)} ${f1(R)} 0 1 1 ${at(ta, -tn)}Q${at(s, -h)} ${at(a, -h)}L${at(l - tail, -h)}L${at(l, 0)}L${at(l - tail, h)}L${at(a, h)}Q${at(s, h)} ${at(ta, tn)}Z`;
  return [["shape", d], ["fill", oval(cx, cy, hole)[1]]];
}
const f1 = (v) => String(Math.round(v * 10) / 10);
// A pad key: its cup (an oval, flat when it's seen from its edge) and its arm lying across the cup, pointed over
// the cup's middle, to `to` (pointed too, just past its rod).
export function padKey([cx, cy], rx, ry, to, wide = 8, tail = 5) {
  const l = Math.hypot(to[0] - cx, to[1] - cy), ux = (to[0] - cx) / l, uy = (to[1] - cy) / l, reach = Math.min(rx, ry) * 0.25;
  return [oval(cx, cy, rx, ry), bar([cx - ux * reach, cy - uy * reach], to, wide, Math.min(rx, ry) * 0.9, tail)];
}

// ---- The file -------------------------------------------------------------------------------------------------

// The drawing's file, as src/notations/art/ has it. `head` is its comment's lines; `groups` its parts, each
// group under a line saying what it is.
export function file({ head, width, height, scale, outline, box: frame, marks, notes, extra = {}, groups }) {
  const part = (p) => `    [${p.map((v) => JSON.stringify(v)).join(", ")}],`;
  const body = groups.map(([what, parts]) => [`    // ${what}`, ...flat(parts).map(part)].join("\n")).join("\n");
  const more = Object.entries({ outline, ...extra }).filter(([,v]) => v !== undefined)
    .map(([k, v]) => `  ${k}: ${JSON.stringify(v)},\n`).join("");
  return `${head.map((l) => `// ${l}`).join("\n")}
import type { Art } from "../art";

const art: Art = {
  width: ${width},
  height: ${height},
  scale: ${scale},
  box: ${JSON.stringify(frame)},
  marks: ${JSON.stringify(marks)},
  notes: ${JSON.stringify(notes)},
${more}  parts: [
${body}
  ],
};
export default art;
`;
}
// Parts, however their makers nested them: one list.
export function flat(parts) {
  const out = [];
  const walk = (p) => { if (typeof p[0] === "string") out.push(p); else p.forEach(walk); };
  walk(parts);
  return out;
}
