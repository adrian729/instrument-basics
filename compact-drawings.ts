// The drawings (src/notations/art/, a file each, traced from photographs) are most of what the site sends. Their
// files stay as the drawing build writes them; what's served and built from them has each path written shorter,
// the same shape: a third less to fetch. A point is written as a step from the one before where that's shorter
// (a traced outline's points are close together: "c.3-1.2 1.1-2 2.4-2.1" for three places of four digits and
// two decimals each), numbers to a hundredth of the drawing's unit (they have no more, but for a few), and no
// more separators than a reader needs. Checked here as it's done: every point of the shorter path is where the
// original's is, or the build stops.
import type { Plugin } from "vite";

const DECIMALS = 2;
type Segment = [command: string, ...numbers: number[]];
const NUMBERS: Record<string, number> = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };

// A path's commands, each with the places it names (not steps), a line for an H or a V.
function read(d: string): Segment[] {
  const tokens = d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/g) ?? [], out: Segment[] = [];
  let i = 0, command = "", x = 0, y = 0, startX = 0, startY = 0;
  while (i < tokens.length) {
    if (/[a-zA-Z]/.test(tokens[i])) command = tokens[i++];
    else if (command === "M") command = "L";
    else if (command === "m") command = "l";
    const kind = command.toUpperCase(), stepped = command !== kind, count = NUMBERS[kind];
    const n = tokens.slice(i, i + count).map(Number);
    i += count;
    if (count === undefined || n.length !== count || n.some(Number.isNaN)) throw new Error(`a path not understood: ${d.slice(0, 80)}`);
    if (kind === "Z") { x = startX; y = startY; out.push(["Z"]); continue; }
    if (kind === "H") { x = stepped ? x + n[0] : n[0]; out.push(["L", x, y]); continue; }
    if (kind === "V") { y = stepped ? y + n[0] : n[0]; out.push(["L", x, y]); continue; }
    if (kind === "A") { x = stepped ? x + n[5] : n[5]; y = stepped ? y + n[6] : n[6]; out.push(["A", ...n.slice(0, 5), x, y]); continue; }
    const places = n.map((v, k) => (stepped ? v + (k % 2 ? y : x) : v));
    [x, y] = places.slice(-2);
    if (kind === "M") { startX = x; startY = y; }
    out.push([kind, ...places]);
  }
  return out;
}

export function compact(d: string): string {
  const unit = 10 ** DECIMALS, round = (v: number) => Math.round(v * unit) / unit;
  const written = (v: number) => String(round(v) || 0).replace(/^(-?)0\./, "$1.");
  // A number after what's written: a separator only where the two would run together (not after a letter, nor
  // before a minus, nor before a point when the number before has one already).
  const add = (s: string, v: number | string) => {
    const n = typeof v === "string" ? v : written(v);
    return s + (!s || /[a-zA-Z]$/.test(s) || n[0] === "-" || (n[0] === "." && /\.\d+$/.test(s)) ? "" : " ") + n;
  };
  let x = 0, y = 0, startX = 0, startY = 0, out = "", last = "", placed = false;
  for (const [kind, ...n] of read(d)) {
    if (kind === "Z") { out += "Z"; last = "Z"; x = startX; y = startY; continue; }
    let place: [string, (number | string)[]], step: typeof place | null, endX: number, endY: number;
    if (kind === "A") {
      // An arc as it is, at its own place: a half circle's ends are exactly its width apart, and it's drawn
      // otherwise at a hair's difference between them. What follows it is placed, not stepped to.
      [endX, endY] = n.slice(5);
      place = ["A", n.map(String)];
      step = null;
    } else {
      const places = n.map(round);
      [endX, endY] = places.slice(-2);
      if (kind === "L" && endY === y) { place = ["H", [endX]]; step = ["h", [endX - x]]; }
      else if (kind === "L" && endX === x) { place = ["V", [endY]]; step = ["v", [endY - y]]; }
      else { place = [kind, places]; step = [kind.toLowerCase(), places.map((v, k) => v - (k % 2 ? y : x))]; }
      if (placed || (kind === "M" && !out)) step = null;
    }
    placed = kind === "A";
    // (its letter left out where it repeats: after M, an L is understood; after m, an l. Not an arc's.)
    const text = ([letter, numbers]: typeof place) => {
      const understood = letter !== "A" && ((letter === last && letter !== "M" && letter !== "m") || (last === "M" && letter === "L") || (last === "m" && letter === "l"));
      return numbers.reduce(add, understood ? out : out + letter).slice(out.length);
    };
    const asPlace = text(place), asStep = step && text(step);
    if (asStep !== null && asStep.length < asPlace.length) { out += asStep; last = step![0]; }
    else { out += asPlace; last = place[0]; }
    x = endX; y = endY;
    if (kind === "M") { startX = x; startY = y; }
  }
  // The same shape: command for command, each number within the rounding of the original's.
  const before = read(d), after = read(out);
  const same = before.length === after.length && before.every((segment, s) => segment[0] === after[s][0] && segment.every((v, k) => !k || Math.abs((v as number) - (after[s][k] as number)) <= 0.5 / unit + 1e-9));
  if (!same) throw new Error(`a path written shorter isn't the same path: ${d.slice(0, 80)}`);
  return out;
}

// A drawing's file, its path strings (its parts', its insets', its keys' touches) written shorter; the rest as it is.
export const compactDrawing = (source: string) => source.replace(/"(M[^"\\]*)"/g, (whole, d: string) => (/^[MmLlHhVvCcSsQqTtAaZz\d\s.,e+-]+$/.test(d) ? `"${compact(d)}"` : whole));

export const compactDrawings = (): Plugin => ({
  name: "compact-drawings",
  enforce: "pre", // (the file as it's written, before it's read as a script)
  transform(source, id) {
    if (/\/src\/notations\/art\/(?!index\.)[^/]+\.ts$/.test(id.split("?")[0])) return { code: compactDrawing(source), map: null };
  },
});
