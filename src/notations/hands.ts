// What the two-handed notations share (the clarinets', the saxophone's): how a fingering is read from the data,
// and how it's said. Each hand's side of the | has its three fingers once, as 1 2 3 (- for one up), and any of
// its keys, once each, in any order.
export type Fingers = [boolean, boolean, boolean];
const FINGERS = /^[1-][2-][3-]$/;
export const down = (fingers: string): Fingers => [fingers[0] !== "-", fingers[1] !== "-", fingers[2] !== "-"];

// The hands' fingers, as written ("1-3"), and the keys pressed, as each hand's table names them (the same
// letter can be another key on each side: the clarinet's left and right E). A typo throws, with what's allowed.
export function parseHands<K extends string>(source: string, left: Record<string, K>, right: Record<string, K>, leftFingers = FINGERS) {
  const sides = source.split("|").map((s) => s.trim().split(/\s+/).filter(Boolean));
  if (sides.length !== 2) throw new Error(`"${source}": needs one |`);
  const read = (tokens: string[], allowed: Record<string, K>, fingers: RegExp, hand: string) => {
    const found = tokens.filter((t) => fingers.test(t)), keys = tokens.filter((t) => !fingers.test(t));
    if (found.length !== 1) throw new Error(`"${source}": the ${hand} hand's fingers once, like 1-3`);
    if (keys.some((k) => !Object.hasOwn(allowed, k)) || new Set(keys).size !== keys.length) throw new Error(`"${source}": the ${hand} hand's keys are ${Object.keys(allowed).join(" ")}, once each`);
    return { fingers: found[0], keys: keys.map((k) => allowed[k]) };
  };
  const l = read(sides[0], left, leftFingers, "left"), r = read(sides[1], right, FINGERS, "right");
  return { left: l.fingers, right: r.fingers, keys: [...l.keys, ...r.keys] };
}

// A finger down, up, or (the bass clarinet's left 1st) half-holed.
type Hole = boolean | "half";
type Hands<K> = { left: Hole[]; right: Hole[]; keys: K[] };
// Each hand's keys, in the order they're said: those before its fingers, those after.
export type Order<K> = { left: [before: K[], after: K[]]; right: [before: K[], after: K[]] };

// In words, a hand at a time ("thumb · register · 1 2 3 · pinky E"; a half-holed finger apart: "1 half-holed
// · 2 3"), and for a screen reader, every key pressed. names: each key's [in words, for a screen reader].
export function sayHands<K extends string>(f: Hands<K>, names: Record<K, [string, string]>, order: Order<K>, nothing: string): { words: [string, string][]; label: string } {
  const says = (keys: K[], i: 0 | 1) => keys.filter((k) => f.keys.includes(k)).map((k) => names[k][i]);
  const fingers = (holes: Hole[]) => [...holes.flatMap((d, i) => (d === "half" ? [`${i + 1} half-holed`] : [])), holes.flatMap((d, i) => (d === true ? [String(i + 1)] : [])).join(" ")];
  const hand = (holes: Hole[], side: string) => holes.flatMap((d, i) => (d === "half" ? [`${side} ${i + 1} half-holed`] : d ? [`${side} ${i + 1}`] : []));
  const words = (holes: Hole[], [before, after]: [K[], K[]]) => [...says(before, 0), ...fingers(holes), ...says(after, 0)].filter(Boolean).join(" · ") || "nothing";
  const pressed = [...says(order.left[0], 1), ...hand(f.left, "left"), ...says(order.left[1], 1), ...says(order.right[0], 1), ...hand(f.right, "right"), ...says(order.right[1], 1)];
  return { words: [["Left", words(f.left, order.left)], ["Right", words(f.right, order.right)]], label: pressed.length ? `Press: ${pressed.join(", ")}` : nothing };
}
