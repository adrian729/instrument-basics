// The home page, every instrument on it, two ways (the switch in its head: controls.ts).
// By family: each a card (its drawing alone, its name, the key it's in and how it sounds, its registers), by
// section, each section's in rows: a woodwind family's (the flutes), one for each of its key systems where it
// has two (the clarinets); the brass's by register, where each register is another instrument. A row's from
// the highest to the lowest.
// By register: a pitch scale standing at the left, a semitone a step, each octave's C with its frequency;
// before it the registers (the voices they're named for), each a bar over its usual two octaves, in its
// colour; after it every instrument, a bar from the lowest note it sounds to the highest under its drawing,
// from the highest register to the lowest, each group in its register's colour.
import { axisSwitch, bySwitch } from "../controls";
import { INSTRUMENTS, SECTIONS, VOICES, type Instrument, type InstrumentId, type Voice } from "../data/instruments";
import type { Pitch } from "../data/types";
import { h, idle } from "../lib/dom";
import { hertz, intervalWords, keyOf, midi, nameText, soundingRange, spoken } from "../lib/notes";
import { choices, lastOpened, viewHref, type Axis } from "../state";
import { inPage } from "./nav";
import { registerTags } from "./tags";

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
// What an instrument sounds: its lowest and highest notes as numbers (a semitone a step), and in words.
function reach(i: Instrument) {
  const low = i.bands[0].low, high = i.bands.at(-1)!.high, t = i.transposition;
  const [from, to = from] = soundingRange(low, high, t).split(" – ");
  return { low: midi(low) + t.semitones, high: midi(high) + t.semitones, from, to, hz: [hertz(low, t.semitones), hertz(high, t.semitones)].map(Math.round) };
}
// Each uninterrupted run has one outline. Fade the hatching between the last
// standard semitone and the first extended one in either axis orientation.
function instrumentBar(i: Instrument, name: string, across: boolean) {
  const offset = i.transposition.semitones;
  const runs: Instrument["bands"][] = [];
  for (const band of i.bands) {
    const run = runs.at(-1);
    if (run && midi(run.at(-1)!.high) + 1 === midi(band.low)) run.push(band);
    else runs.push([band]);
  }
  return runs.map((run, index) => {
    const first = run[0], last = run.at(-1)!;
    const low = midi(first.low), high = midi(last.high), count = high - low + 1;
    const stops = run.flatMap(band => {
      const color = band.extended ? "black" : "transparent";
      const from = (midi(band.low) - low + .5) / count * 100;
      const to = (midi(band.high) - low + .5) / count * 100;
      return [color + " " + from + "%", color + " " + to + "%"];
    });
    const [from, to = from] = soundingRange(first.low, last.high, i.transposition).split(" – ");
    const style = `--from:${low + offset}; --to:${high + offset}; --coverage:linear-gradient(to ${across ? "left" : "top"}, ${stops.join(",")})`;
    const end = across ? "row-end" : "reach-end";
    return h("span", { className: across ? "row-reach" : "reach", style },
      run.some(b => b.extended) && h("span", { className: "extended-fill" }),
      index === 0 && h("span", {className: end + (across ? " low" : " bottom")}, from),
      index === runs.length - 1 && h("span", {className: end + (across ? " high" : " top")}, to),
      !across && run.some(b => !b.extended) && h("span", {className: "reach-name"}, name));
  });
}
function rangeDescription(i: Instrument) {
  const ranges = [false, true].flatMap(extended => {
    const bands = i.bands.filter(b => b.extended === extended);
    return bands.length ? [(extended ? "Extended" : "Standard") + " " + bands.map(b => soundingRange(b.low, b.high, i.transposition)).join(", ")] : [];
  }).join(". ");
  return i.rangeNote ? ranges + ". " + i.rangeNote : ranges;
}
// From high to low: as it's pitched (the piccolo over the flute, the C trumpet over the B♭), then by its lowest note.
const downward = (a: Instrument, b: Instrument) => b.transposition.semitones - a.transposition.semitones || reach(b).low - reach(a).low;

type Row = { name: string; system?: string; voice?: Voice; instruments: Instrument[] }; // (voice: a register's row, its colour before its name)

function rows(section: (typeof SECTIONS)[number]): Row[] {
  if (section.by === "register") {
    const all = section.groups.flatMap((g) => g.instruments);
    return VOICES.map((v) => ({ name: `${v.name} register`, voice: v.id, instruments: all.filter((i) => i.voice === v.id).sort(downward) })).filter((r) => r.instruments.length);
  }
  return section.groups.flatMap((g) => {
    const systems = [...new Set(g.instruments.map((i) => i.system))];
    return systems.map((system) => ({ name: systems.length > 1 ? `${g.name}, ${system} system` : g.name, system, instruments: g.instruments.filter((i) => i.system === system).sort(downward) }));
  });
}

export type Home = { root: HTMLElement; arrange(): void };

export function home(onOpen: (id: InstrumentId) => void): Home {
  const last = lastOpened();
  // (said: a bar's link, read out as what it shows, not as the texts on it)
  const link = (i: Instrument, className: string, said: string | undefined, ...children: (HTMLElement | false)[]) => h("a", {
    className, href: viewHref(choices.view, "", i.id), dataset: { instrument: i.id }, ...(said ? { title: said, ariaLabel: spoken(said) } : {}),
    onclick: (e) => { if (!inPage(e)) return; e.preventDefault(); onOpen(i.id); },
  }, ...children);

  const card = (i: Instrument, row: Row) => {
    const t = i.transposition;
    const name = row.system ? i.name.replace(`${row.system}-system `, "") : i.name; // (the row says which system)
    return h("li", {}, link(i, "tile", undefined,
      h("span", { className: "tile-picture" }, i.sketch()),
      h("span", { className: "tile-name" }, cap(name)),
      h("span", { className: "tile-what" }, `In ${keyOf(t)}, sounding ${intervalWords(t) || "as written"}`),
      registerTags(i, true),
      i.id === last && h("span", { className: "tile-tag" }, "Last opened")));
  };
  const families = () => SECTIONS.map((s) => h("section", { className: "shelf", attrs: { "aria-labelledby": `shelf-${s.name.toLowerCase()}` } },
    h("h2", { id: `shelf-${s.name.toLowerCase()}` }, s.name),
    ...rows(s).map((row) => h("div", { className: "family" },
      h("h3", { className: "family-name", ...(row.voice ? { dataset: { voice: row.voice } } : {}) }, row.name),
      h("ul", { className: "tiles" }, ...row.instruments.map((i) => card(i, row)))))));

  // The chart: the scale from a little under the lowest note anything here sounds to a little over the highest.
  const registers = (axis: Axis) => {
    const all = INSTRUMENTS.map((i) => ({ i, ...reach(i) }));
    const low = Math.min(...all.map((x) => x.low), ...VOICES.map((v) => midi(v.low))) - 3, top = Math.max(...all.map((x) => x.high)) + 3;
    const bar = (from: number, to: number, name: string, ends: [string, string], className = "") => h("span", { className: "range-plot", ariaHidden: "true" },
      h("span", { className: `reach ${className}`, style: `--from: ${from}; --to: ${to}` },
        h("span", { className: "reach-end top" }, ends[1]), h("span", { className: "reach-name" }, name), h("span", { className: "reach-end bottom" }, ends[0])));
    const said = (p: Pitch) => nameText(p, "letters");
    const wholeOf = (v: (typeof VOICES)[number]) => `${v.name}: ${said(v.low)} – ${said(v.high)}, ${Math.round(hertz(v.low))}–${Math.round(hertz(v.high))} Hz`;
    const octaves = Array.from({ length: top - low + 1 }, (_, n) => low + n).filter((n) => n % 12 === 0)
      .map((n) => ({ at: n, pitch: { letter: "C", sharp: false, octave: n / 12 - 1 } as Pitch }));
    // (a small screen has no room for the registers beside the instruments: there each register's bar is the first
    // column of its own instruments, and the lines from its ends are the chart's, not its bar's. The styles show
    // the one or the other.)
    const lines = h("div", { className: "ranges-lines", ariaHidden: "true" }, ...octaves.map((o) => h("span", { style: `--at: ${o.at}` })),
      ...VOICES.flatMap((v) => [midi(v.low), midi(v.high) + 1].map((at) => h("span", { className: "voice-line", dataset: { voice: v.id }, style: `--at: ${at}` }))));
    const voiceBar = (v: (typeof VOICES)[number], ...before: HTMLElement[]) => {
      const whole = wholeOf(v);
      return h("li", { className: before.length ? "voice-column" : "", title: whole, dataset: { voice: v.id } }, ...before, h("span", { className: "visually-hidden" }, spoken(whole)), bar(midi(v.low), midi(v.high), v.name, [said(v.low), said(v.high)], "of-voice"));
    };
    const voicesPart = h("div", { className: "ranges-part voices-part" },
      h("h3", { className: "ranges-label" }, "Registers"),
      h("ul", { className: "range-columns" }, ...VOICES.map((v) => voiceBar(v))));
    const scale = h("div", { className: "ranges-part scale-part", ariaHidden: "true" },
      h("p", { className: "ranges-label" }, "Pitch"),
      h("div", { className: "range-plot scale" }, ...octaves.map((o) => h("span", { className: "scale-mark", style: `--at: ${o.at}` }, h("b", {}, said(o.pitch)), h("span", {}, ` ${Math.round(hertz(o.pitch))} Hz`)))));
    // A column an instrument's; or the same instrument's in each key system, where its range is the same in each (the
    // Boehm and German B♭ clarinets): their drawings one over the other, each opening its own, and one bar, named
    // without the system, opening the first.
    type Entry = (typeof all)[number];
    // (its name, without the system where it's the same instrument in each; and what its bar's link says)
    const told = ([x, ...more]: Entry[]) => {
      const name = cap(more.length && x.i.system ? x.i.name.replace(`${x.i.system}-system `, "") : x.i.name);
      return { x, name, said: `${name}: sounding pitch. ${rangeDescription(x.i)}. ${x.hz[0]}–${x.hz[1]} Hz` };
    };
    const column = (xs: Entry[]) => {
      const { x, name, said } = told(xs);
      if (xs.length === 1) return h("li", {}, link(x.i, "range-of", said, h("span", { className: "range-picture" }, x.i.sketch(true)), h("span", {className:"range-plot", ariaHidden:"true"}, ...instrumentBar(x.i, name, false))));
      return h("li", {},
        h("span", { className: "range-picture stacked" }, ...xs.map((y) => link(y.i, "range-pick", cap(y.i.name), h("span", {}, y.i.sketch(true))))),
        link(x.i, "range-of", said, h("span", {className:"range-plot", ariaHidden:"true"}, ...instrumentBar(x.i, name, false))));
    };
    const merged = (xs: Entry[]) => xs.reduce<Entry[][]>((cols, x) => {
      const same = cols.find(([y]) => y.i.group === x.i.group && y.i.kind === x.i.kind && rangeDescription(y.i) === rangeDescription(x.i));
      if (same) same.push(x); else cols.push([x]);
      return cols;
    }, []);
    const byVoice = VOICES.map((v) => ({ v, of: merged(all.filter((x) => x.i.voice === v.id).sort((a, b) => downward(a.i, b.i))) })).filter((g) => g.of.length);
    const legend = h("p", {className:"range-key"}, h("span", {className:"range-key-sample", ariaHidden:"true"}), "Solid fill shows the standard range. Hatching fades in for documented extended notes. All pitches on this chart are sounding pitches.");
    const about = h("p", { className: "about" }, "The registers are the voices instruments are named for, each over that voice's usual two octaves (the sopranino is the range over the soprano). An instrument is under its main register, its place in its family; its notes reach well past that voice's, and where its standard range spans three quarters of a register's or more, it covers that register too.");

    // Pitch across: a row an instrument, its bar from its highest note at the left to its lowest at the right,
    // under the scale, kept in sight as the rows go by; the registers' rows first.
    if (axis === "across") {
      const track = (from: number, to: number, ends: [string, string], className = "") => h("span", { className: "row-plot", ariaHidden: "true" },
        ...octaves.map((o) => h("span", { className: "row-line", style: `--at: ${o.at}` })),
        h("span", { className: `row-reach ${className}`, style: `--from: ${from}; --to: ${to}` },
          h("span", { className: "row-end low" }, ends[0]), h("span", { className: "row-end high" }, ends[1])));
      const scaleRow = h("div", { className: "row scale-row", ariaHidden: "true" }, h("span", { className: "row-picture" }), h("span", { className: "row-name" }, "Pitch"),
        h("span", { className: "row-plot" }, ...octaves.map((o) => h("span", { className: "row-mark", style: `--at: ${o.at}` }, h("b", {}, said(o.pitch)), h("span", {}, ` ${Math.round(hertz(o.pitch))} Hz`)))));
      const voiceRows = h("div", { className: "rows-part voice-rows" }, h("h3", { className: "rows-label" }, "Registers"), h("ul", {}, ...VOICES.map((v) => {
        const whole = wholeOf(v);
        return h("li", { className: "row", title: whole, dataset: { voice: v.id } }, h("span", { className: "row-picture" }),
          h("span", { className: "row-name" }, v.name, h("span", { className: "visually-hidden" }, spoken(whole))), track(midi(v.low), midi(v.high), [said(v.low), said(v.high)], "of-voice"));
      })));
      const row = (xs: Entry[]) => {
        const { x, name, said: words } = told(xs);
        const rest = [h("span", { className: "row-name" }, name), h("span", {className:"row-plot", ariaHidden:"true"}, ...octaves.map(o => h("span", {className:"row-line", style:`--at:${o.at}`})), ...instrumentBar(x.i, name, true))];
        if (xs.length === 1) return h("li", { className: "row" }, link(x.i, "range-of", words, h("span", { className: "row-picture" }, x.i.sketch(true)), ...rest));
        return h("li", { className: "row" }, h("span", { className: "row-picture stacked" }, ...xs.map((y) => link(y.i, "range-pick", cap(y.i.name), h("span", {}, y.i.sketch(true))))),
          link(x.i, "range-of", words, ...rest));
      };
      return [h("section", { className: "ranges across", style: `--low: ${low}; --span: ${top - low + 1}`, attrs: { "aria-labelledby": "rows-title" } },
        h("h2", { id: "rows-title", className: "visually-hidden" }, "Every instrument's range, by register"), legend,
        h("div", { className: "rows" }, scaleRow, voiceRows,
          h("ol", { className: "rows-groups" }, ...byVoice.map((g) => h("li", { className: "rows-part", dataset: { voice: g.v.id } }, h("h3", { className: "rows-label" }, h("span", { className: "rows-name" }, g.v.name),
            h("span", { className: "visually-hidden" }, spoken(`: ${said(g.v.low)} – ${said(g.v.high)}`)), track(midi(g.v.low), midi(g.v.high), [said(g.v.low), said(g.v.high)], "of-voice")),
          h("ul", {}, ...g.of.map(row)))))),
        about)];
    }
    const groups = byVoice
      .map((g) => h("li", { className: "ranges-part", style: `flex-grow: ${g.of.length}`, dataset: { voice: g.v.id } },
        h("h3", { className: "ranges-label" }, h("span", {}, g.v.name)),
        h("ul", { className: "range-columns" }, voiceBar(g.v, h("span", { className: "range-picture" })), ...g.of.map(column))));
    // The instruments, scrolling sideways: each edge faded where there's more past it.
    const pane = h("div", { className: "ranges-scroll" }, h("ol", { className: "ranges-groups" }, ...groups));
    const edges = () => {
      const left = pane.scrollLeft > 1, right = pane.scrollLeft + pane.clientWidth < pane.scrollWidth - 1;
      pane.dataset.more = [left && "left", right && "right"].filter(Boolean).join(" ");
    };
    pane.addEventListener("scroll", edges, { passive: true });
    new ResizeObserver(edges).observe(pane);
    return [h("section", { className: "ranges", style: `--low: ${low}; --span: ${top - low + 1}`, attrs: { "aria-labelledby": "ranges-title" } },
      h("h2", { id: "ranges-title", className: "visually-hidden" }, "Every instrument's range, by register"), legend,
      h("div", { className: "ranges-grid" }, lines, voicesPart, scale, pane),
      about)];
  };

  // Each arrangement is made once and stays in the page: the one chosen shown, the others put away (inert: the
  // styles), laid out all the same, so that a switch is only a matter of showing one. Those not chosen are made
  // once the page is idle, before they're asked for, their drawings fetched with them (not where data is saved).
  const ARRANGEMENTS = { family: families, "register-up": () => registers("up"), "register-across": () => registers("across") };
  type Arrangement = keyof typeof ARRANGEMENTS;
  const body = h("div", { className: "home-body" }), made = new Map<Arrangement, HTMLElement[]>();
  const make = (key: Arrangement) => {
    if (made.has(key)) return;
    made.set(key, ARRANGEMENTS[key]());
    for (const section of made.get(key)!) section.inert = true;
    body.append(...made.get(key)!);
  };
  const arrange = () => {
    root.dataset.by = choices.by;
    root.dataset.axis = choices.axis;
    const key: Arrangement = choices.by === "register" ? `register-${choices.axis}` : "family";
    make(key);
    for (const [of, sections] of made) for (const section of sections) section.inert = of !== key;
  };
  const ahead = () => {
    const next = (Object.keys(ARRANGEMENTS) as Arrangement[]).find((key) => !made.has(key));
    if (!next || !root.isConnected) return;
    make(next);
    idle(ahead);
  };
  const root = h("div", { className: "view home" },
    h("header", { className: "view-head" },
      h("h1", {}, "Fingering charts for woodwinds and brass"),
      h("p", { className: "lede" }, "Pick an instrument. Each has its drawing with every key named, every note of its range with the standard fingering and its alternatives, and an overview of them all at a glance."),
      h("div", { className: "options" }, bySwitch, axisSwitch)),
    body);
  arrange();
  if (!(navigator as { connection?: { saveData?: boolean } }).connection?.saveData) idle(ahead);
  return { root, arrange };
}
