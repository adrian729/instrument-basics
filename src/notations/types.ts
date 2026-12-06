// A notation: how one kind of instrument's fingerings are written in the data, drawn and said. Flutes have
// one (flute/), valved brass another, saxophones another. An instrument (data/instruments.ts) names its
// notation; the page only meets fingerings through it.
//
// Every diagram follows one convention, which the page's styles, the guide and the tests rely on: an svg.keys
// with role img and a label, each key a g.key with a data-key, .down while pressed (.half: half-holed). The
// instrument's drawing (art.ts) names its keys with the same data-keys, which is how the two are read against
// each other.
import type { Fingered } from "../data/types";
import type { Options } from "../data/instrument";

// Where a diagram is shown: on a note's card; in the guide's key (every key there, named, with what's whose);
// or small, in the overview (standing, or the valves alone, without the hands' names).
export type DiagramMode = "card" | "key" | "mini";

export interface Notation<F extends Fingered> {
  // A fingering from the data's notation; throws on anything else, so that a typo fails the tests.
  parse(source: string, note?: string): F;
  // Its diagram, for an instrument with these options.
  diagram(f: F, options: Options, label: string, mode: DiagramMode): SVGSVGElement;
  // In words, as label and text pairs: [["Left", "thumb B · 1 2 3"], ["Right", "1 2 3 · E♭"]].
  words(f: F, options: Options): [string, string][];
  // For a screen reader: every key pressed.
  label(f: F, options: Options): string;
  // The valve slides it wants pushed out as it's played, that this instrument moves (valved brass's).
  slides?(f: F, options: Options): number[];
  // The key's fingering (nothing pressed), and its label for an instrument with these options.
  blank: string;
  keyLabel(options: Options): string;
  // Reading the diagrams, for this instrument: the guide's bullets (HTML).
  reading(about: { name: string; options: Options }): string[];
  // The overview's diagrams, when they aren't the cards' made smaller: what's different (HTML).
  miniNote?: string;
}
