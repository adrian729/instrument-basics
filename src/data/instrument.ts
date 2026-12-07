// What an instrument is: its data (registers of fingerings, in its notation), how it sounds against what's
// written, and what's said about it; made here into what the page shows, each fingering with its diagram and
// words, through its notation. A group is the picker's: one instrument in its sizes or keys, shown together
// (woodwinds/flutes.ts...), or one alone (brass/cornet.ts), in a section (woodwinds, brass); instruments.ts
// lists them all.
import type { DiagramMode, Notation } from "../notations/types";
import type { Fingered, Pitch, Register } from "./types";
import type { ArtId } from "../notations/art/index";
import { drawArt, drawSketch, type Art } from "../notations/art";
import { el } from "../lib/dom";
import { midi, writtenC } from "../lib/notes";
import { VOICE_OF, tagged, whole, type Voice } from "./voices";

export type InstrumentId =
  | "flute" | "piccolo" | "alto-flute" | "db-piccolo"
  | "bb-clarinet" | "a-clarinet" | "eb-clarinet" | "c-clarinet" | "d-clarinet" | "bass-clarinet"
  | "bb-clarinet-german" | "a-clarinet-german" | "eb-clarinet-german" | "d-clarinet-german" | "c-clarinet-german" | "bass-clarinet-german"
  | "soprano-sax" | "alto-sax" | "tenor-sax" | "baritone-sax" | "sopranino-sax" | "c-soprano-sax" | "mezzo-soprano-sax" | "c-melody-sax"
  | "bb-trumpet" | "c-trumpet" | "eb-trumpet" | "d-trumpet" | "piccolo-trumpet" | "a-piccolo-trumpet" | "g-piccolo-trumpet" | "f-piccolo-trumpet" | "c-piccolo-trumpet"
  | "cornet" | "soprano-cornet" | "c-cornet" | "a-cornet" | "flugelhorn" | "eb-flugelhorn" | "mellophone" | "tenor-horn" | "baritone-horn" | "euphonium" | "euphonium-compensating";
// A group is one instrument in its sizes or keys (the flutes, the B♭ and A clarinets...), or one alone.
export type GroupId = "flutes" | "clarinets" | "saxophones" | "trumpets" | "cornet" | "flugelhorn" | "mellophone" | "tenor-horn" | "baritone-horn" | "euphonium";
export type Section = "Woodwinds" | "Brass";
export type Clef = "treble"; // (only the treble clef is drawn yet)
// What the diagrams depend on: a flute's foot joint; a bass clarinet's lowest keys; a baritone saxophone's low
// A key; a valved instrument's valves, as the semitones each lowers (the trumpet's [2, 1, 3]), the open horn's
// lowest harmonic, written (the trumpet's C3), the bell its cards draw (the trumpet's, or the cornet's...), or
// its valves alone (an upright one's: valvesOnly), and a side 4th valve, the left hand's (as a compensating
// euphonium has it). And its drawing, for the guide (notations/art/), and what it shows when that is another
// instrument (drawnAs: the C, D and E♭ trumpets' is a B♭ trumpet's, the C, D, E♭ and A clarinets' a B♭ clarinet's).
export type Bell = "trumpet" | "cornet" | "flugelhorn" | "mellophone";
// A valve slide moved as it's played (the trumpet's 3rd, with the left ring finger in its ring): which valve's, and
// how it's moved, in words ("the left ring finger, in its ring").
export type Slide = { valve: 1 | 3; by: string };
export type Options = { foot?: boolean; bass?: boolean; lowA?: boolean; valves?: number[]; openHorn?: string; bell?: Bell; valvesOnly?: boolean; sideValve?: boolean; slides?: Slide[]; drawing: ArtId; drawnAs?: string };
// How it sounds against what's written: up (or down, negative) so many letters and semitones (the B♭ trumpet
// −1 and −2: a written C sounds B♭).
export type Transposition = { steps: number; semitones: number };

// A transposing instrument's fact on its chart: written notes.
export const AT_WRITTEN_PITCH = "<b>The chart is at written pitch.</b> It names the notes as written, and each card says what you'll hear.";

// How it's tuned, before playing: the part moved (its name, "the headjoint"), what to do when it's sharp and when
// flat (pulled out, it sounds lower; pushed in, higher), the steps in order, and what's done about it while playing
// (HTML).
export type Tuning = { part: string; sharp: string; flat: string; steps: string[]; playing?: string };

// A fingering as the page shows it: its comment, its notation, in words, for a screen reader, and drawn (on a
// card, beside the instrument's drawing with its keys named, or small: notations/types.ts).
export type Shown = { note: string; source: string; words: [string, string][]; label: string; slides: number[]; diagram(mode: DiagramMode): SVGSVGElement };

type About = {
  id: InstrumentId;
  group: GroupId;
  name: string; // as in a sentence: "the flute"
  kind: string; // its name in the picker, beside its group's others: "Flute", "Alto"
  chartName?: string; // use the full playing configuration when the instrument name covers several valve systems
  system?: string; // the key or valve system selected within this instrument group
  title?: string; // what its name doesn't say, if anything ("The usual trumpet"): with what a written C sounds, its title
  clef: Clef;
  transposition: Transposition;
  options: Options;
  facts: string[]; // what to know first, the Instrument view's list (HTML)
  tip: string; // advice on the alternatives, over the Fingerings view (HTML)
  tuning: Tuning; // how to tune it: the Instrument view's
  rangeNote?: string; // qualifications about the range or its fingering coverage
};
export type Instrument = About & {
  title: string; // what it is, in a line: the picker's tooltip, and the Instrument view's first words ("The usual trumpet. A written C sounds the B♭ a tone below")
  registers: Register<Shown>[];
  bands: PitchBand[];
  blank: Shown; // nothing pressed: beside the instrument's drawing, every key named
  reading: string[]; // how to read the diagrams (HTML)
  voice: Voice; // its main register, as its family names it (voices.ts): where the home page puts it
  mains: Voice[]; // that one, and another where it's described both ways (the euphonium: tenor and baritone)
  voices: Voice[]; // its tags, from high to low: its main ones, and every register it sounds three quarters of or more
  whole: Voice[]; // the registers it sounds every note of (the others of its tags: in part)
  drawn(): boolean | Promise<unknown>; // its drawing's here (true), or on its way: the Instrument view waits for it
  drawing(): SVGSVGElement | HTMLElement; // the instrument itself, its keys named (notations/art.ts): once it's here
  sketch(tiny?: boolean): HTMLImageElement; // the same drawing alone, a picture of it: small (a card's, a view's head's) or tiny (over its bar, in the home page's chart)
};

// The drawings (notations/art/, a file each) are a hundred times the size of the rest of the page: each is
// fetched when it's first shown, once for the instruments that share it.
const arts = new Map<ArtId, Art>(), fetching = new Map<ArtId, Promise<Art>>();
function fetchArt(id: ArtId): Promise<Art> {
  if (!fetching.has(id)) fetching.set(id, import(`../notations/art/${id}.ts`).then((file: { default: Art }) => { arts.set(id, file.default); return file.default; }));
  return fetching.get(id)!;
}
// A sketch is a picture of its drawing, in a box of its own (the styles'), so it's there at once, empty. A drawing
// is some three hundred paths, slow to paint by the dozen (the home page has every instrument's): each is painted
// once at each size it's shown at, into an image that every sketch of it at that size shows, at no cost after.
// Its drawing is fetched, and its picture made, when it comes within a window's height of what's seen: most of the
// home page's are further down; one that's never shown (a chart's head's, on a phone) is never fetched. One at
// that height but out of a pane scrolled sideways (the home page's chart of ranges) is as near: a flick of the
// pane away.
// (one picture is made at a time, after what's on its way to the screen, so that the page isn't held up by a
// dozen wanted at once; and painted here, not by the graphics card, which is busy with the page)
const pictures = new Map<string, Promise<string | undefined>>(), latest = new Map<string, string>(), sketched = new WeakMap<Element, [ArtId, boolean]>();
let making: Promise<unknown> = Promise.resolve();
async function paint(svg: SVGSVGElement, room: DOMRect, img: HTMLImageElement): Promise<string | undefined> {
  await new Promise((shown) => setTimeout(shown));
  if (!img.isConnected) return; // (gone since it was asked for)
  // An image has no styles but its own: the page's, read where it's shown, go in it.
  img.after(svg);
  const rules = [...new Set(Array.from(svg.querySelectorAll("path[class]"), (path) => path.getAttribute("class")!))].map((classes) => {
    const { fill, stroke, strokeLinejoin } = getComputedStyle(svg.querySelector(`path[class="${classes}"]`)!);
    return `.${classes.replaceAll(" ", ".")}{fill:${fill};stroke:${stroke};stroke-linejoin:${strokeLinejoin}}`;
  });
  svg.style.color = getComputedStyle(svg).color;
  svg.remove();
  el("style", {}, svg).textContent = rules.join("");
  // As large as it's shown, in the screen's pixels.
  const [, , w, h] = svg.getAttribute("viewBox")!.split(" ").map(Number), k = Math.min(room.width / w, room.height / h) * devicePixelRatio;
  const width = Math.round(w * k), height = Math.round(h * k);
  svg.setAttribute("width", String(width));
  svg.setAttribute("height", String(height));
  const drawn = new Image(), vector = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml" }));
  drawn.src = vector;
  try {
    await drawn.decode();
    const canvas = Object.assign(document.createElement("canvas"), { width, height });
    canvas.getContext("2d", { willReadFrequently: true })!.drawImage(drawn, 0, 0, width, height);
    const painted = await new Promise<Blob | null>((done) => canvas.toBlob(done));
    if (!painted) return vector;
    URL.revokeObjectURL(vector);
    return URL.createObjectURL(painted);
  } catch { return vector; } // (a browser that won't paint it: the drawing itself, as an image)
}
function show(target: Element) {
  const img = target as HTMLImageElement, [id, tiny] = sketched.get(img)!, room = img.getBoundingClientRect(), colours = getComputedStyle(img);
  if (!room.width || !room.height) return; // (not shown at all: a chart's head's, on a phone)
  // A picture is of a drawing at a size, in its box's colours (a card's paper is its own).
  const key = [id, tiny, room.width.toFixed(1), room.height.toFixed(1), devicePixelRatio, colours.color, ...["--fg", "--bg", "--hole"].map((v) => colours.getPropertyValue(v))].join(" ");
  if (!pictures.has(key)) pictures.set(key, fetchArt(id).then((art) => {
    const made = making.then(() => paint(drawSketch(art, tiny), room, img));
    making = made.catch(() => {});
    return made;
  }));
  void pictures.get(key)!.then((url) => {
    if (!url) return void pictures.delete(key);
    latest.set(`${id} ${tiny}`, url);
    if (img.src !== url) img.src = url;
  }, () => void pictures.delete(key)); // (not fetched: asked for again when it's next shown)
}
// A sketch is watched for as long as it lasts: one put back in the page, or shown at another size (the window's,
// or zoomed), has the picture of the size it's at. (Made with the first sketch: the data is read without a page, too.)
let near: IntersectionObserver | undefined;
function watch(img: Element) {
  if (!near) {
    near = new IntersectionObserver((entries) => {
      for (const { isIntersecting, boundingClientRect: box, rootBounds: band, target } of entries)
        if (isIntersecting || (!!band && box.height > 0 && box.bottom >= band.top && box.top <= band.bottom)) show(target);
    }, { rootMargin: "100% 0px" });
    let resized = 0;
    addEventListener("resize", () => {
      clearTimeout(resized);
      resized = window.setTimeout(() => { for (const img of document.querySelectorAll("img.sketch[src]")) show(img); }, 200);
    });
  }
  near.observe(img);
}
function sketch(id: ArtId, tiny = false): HTMLImageElement {
  const img = Object.assign(document.createElement("img"), { className: "keys sketch", alt: "" });
  const shown = latest.get(`${id} ${tiny}`);
  if (shown) img.src = shown; // (its picture as last shown, at once; the one of its own size follows if it's another)
  sketched.set(img, [id, tiny]);
  watch(img);
  return img;
}
// sources: the footer's credits for the group's data, each a row: what it's for, and where it's from (HTML). Its
// default is its first instrument, unless another is named (the saxophones are listed by size, the alto the
// usual first).
export type Source = [what: string, from: string];
export type Group = { id: GroupId; name: string; section: Section; sources: Source[]; instruments: Instrument[]; default?: InstrumentId };
export const defaultOf = (g: Group) => g.default ?? g.instruments[0].id;

// Contiguous pitches of the same coverage form a band on the sounding-range chart.
export type PitchBand = { low: Pitch; high: Pitch; extended: boolean };
export function pitchBands<F>(registers: Register<F>[]): PitchBand[] {
  const notes = registers.flatMap(r => r.notes.map(n => ({ pitch: n.pitch, extended: !!r.technique })))
    .sort((a, b) => midi(a.pitch) - midi(b.pitch));
  const bands: PitchBand[] = [];
  for (const { pitch, extended } of notes) {
    const last = bands.at(-1);
    if (last && last.extended === extended && midi(last.high) + 1 === midi(pitch)) last.high = pitch;
    else bands.push({ low: pitch, high: pitch, extended });
  }
  return bands;
}

// An instrument from its data, read through its notation (typed together here, so that nothing else needs to
// know which notation a fingering is in). A fingering for other models only is left out, and a note left
// with none unless its pitch is documented and its missing fingering explicitly identified.
export function define<F extends Fingered>(about: About, notation: Notation<F>, registers: Register<F>[]): Instrument {
  // (its words and its label are worked out when they're shown: every instrument is defined as the page opens)
  const show = (f: F, named?: string): Shown => {
    const label = () => named ?? notation.label(f, about.options);
    return {
      note: f.note, source: f.source, slides: notation.slides?.(f, about.options) ?? [],
      get words() { return notation.words(f, about.options); },
      get label() { return label(); },
      diagram: (mode) => {
        const svg = notation.diagram(f, about.options, label(), mode);
        svg.style.setProperty("--w", svg.getAttribute("viewBox")!.split(" ")[2]); // (its width in its own units: the styles size it from it)
        return svg;
      },
    };
  };
  const charted = registers
    .map((r) => ({
      ...r,
      notes: r.notes
        .map((n) => ({ ...n, fingerings: n.fingerings.filter((f) => !f.only || f.only.includes(about.id)).map((f) => show(f)) }))
        .filter((n) => n.fingerings.length || n.missingFingering),
    }))
    .filter((r) => r.notes.length)
    .sort((a, b) => midi(a.notes[0].pitch) - midi(b.notes[0].pitch));
  const bands = pitchBands(charted);
  const standard = bands.filter(b => !b.extended);
  const low = midi(standard[0].low) + about.transposition.semitones;
  const high = midi(standard.at(-1)!.high) + about.transposition.semitones;
  return {
    ...about,
    title: [about.title, writtenC(about.transposition)].filter(Boolean).join(". "),
    registers: charted, bands,
    blank: show(notation.parse(notation.blank), notation.keyLabel(about.options)),
    reading: notation.reading(about),
    voice: VOICE_OF[about.id][0],
    mains: VOICE_OF[about.id],
    voices: tagged(VOICE_OF[about.id], low, high),
    whole: whole(low, high),
    drawn: () => arts.has(about.options.drawing) || fetchArt(about.options.drawing),
    drawing: () => drawArt(arts.get(about.options.drawing)!, `A drawing of ${about.options.drawnAs ?? `the ${about.name}`}, its keys named`),
    sketch: (tiny) => sketch(about.options.drawing, tiny),
  };
}
