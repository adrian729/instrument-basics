// The clarinets: the E♭, D, C, B♭ (the usual first), A and bass clarinets, Boehm-system, by size, fingered alike;
// and the E♭, D, C, B♭, A and bass clarinets in the German (Oehler) system, as played in Germany and Austria,
// fingered alike too (the bass clarinet's lowest notes and altissimo its own). The D and C clarinets are drawn
// as a B♭, as the E♭ and A are.
import { CLARINET_NOTATION } from "../../notations/clarinet/notation";
import { OEHLER_NOTATION } from "../../notations/oehler/notation";
import { AT_WRITTEN_PITCH, define, type Group } from "../instrument";
import { DRAWINGS } from "../drawn";
import { CLARINET } from "./clarinet";
import { OEHLER } from "./oehler";
import { parsePitch } from "../types";
import { BASS_CLARINET_TUNING, CLARINET_TUNING, TUNING_SOURCES } from "../tuning";

const WFG = "https://www.wfg.woodwind.org/clarinet/";
const YAMAHA_MANUAL = "https://usa.yamaha.com/files/download/other_assets/0/335910/clarinet_en_om_b0.pdf";
const WRITTEN = "The chart names written notes, and each card says what you'll hear.";
const TWELFTH = "<b>It overblows a twelfth.</b> The register key takes the chalumeau's fingerings up an octave and a fifth, not an octave as on the flute or saxophone: clarion B is low E's fingering, and so on.";
const ALIKE = "<b>Fingered alike on every size</b>, E♭ to bass, up to clarion C: the same written note takes the same keys (the bass clarinet's altissimo is its own).";
const TIP = "Most alternatives are for an easier passage: the pinkies' keys taking turns, the sliver and side keys in chromatic passages. Others are for tone and tuning, above all on the throat notes. Try them with a tuner, and keep what works on yours.";
// (Its title: what its name doesn't say, if anything; define adds what a written C sounds.)
const about = (id: "eb-clarinet" | "d-clarinet" | "c-clarinet" | "bb-clarinet" | "a-clarinet" | "bass-clarinet", name: string, kind: string, steps: number, semitones: number, title?: string) => ({
  id, group: "clarinets" as const, name, kind, system: "Boehm", title, clef: "treble" as const,
  transposition: { steps, semitones }, tip: TIP, tuning: id === "bass-clarinet" ? BASS_CLARINET_TUNING : CLARINET_TUNING,
});
const german = (id: "eb-clarinet-german" | "d-clarinet-german" | "c-clarinet-german" | "bb-clarinet-german" | "a-clarinet-german" | "bass-clarinet-german", kind: string, steps: number, semitones: number, title?: string, size = kind) => ({
  id, group: "clarinets" as const, name: `German-system ${size} clarinet`, kind, system: "German", clef: "treble" as const,
  title, transposition: { steps, semitones }, tip: GERMAN_TIP,
  tuning: id === "bass-clarinet-german" ? BASS_CLARINET_TUNING : CLARINET_TUNING, // (the same parts as the Boehm's: a barrel, a middle joint; the bass, a neck)
});
const GERMAN_TIP = "Most alternatives are for an easier passage: the levers and sliver keys in chromatic passages, the fork where it's handier. Others are for tone and tuning, above all on the throat notes. German clarinets differ in their extra keys: use those yours has.";
const SMALL = "The small one", SMALL_D = "A small one, like the E♭", USUAL = "The usual one", ORCHESTRAS = "Common in orchestras, alongside the B♭";
const IN_C = "<b>Orchestras used it</b> from the Classical era until about 1910; its parts are mostly played on the B♭ clarinet today, transposed.";
const OEHLER_IS = "<b>The German (Oehler) system</b>, played mostly in Germany and Austria: Müller's clarinet as Oskar Oehler finished it about 1905, with extra tone holes to put the forked B♭ and F in tune, a narrower bore and a longer, narrower mouthpiece.";
const OEHLER_FINGERS = "<b>Fingered unlike the Boehm clarinet</b> in places: the pinkies' keys aren't doubled (low E and clarion B take both pinkies), the thumb alone is F♯, F is left 1 with a side key, B♭ is right 1 and 2 with a sliver key, and clarion C is left 2. The throat notes and the altissimo are much as on the Boehm.";

const germanBassLowNotes = ["C3", "C#3", "D3", "D#3"].map(id => ({
  id, pitch: parsePitch(id), fingerings: [],
  missingFingering: "We’re missing a verified fingering for this note.",
}));

export const CLARINETS: Group = {
  id: "clarinets",
  name: "Clarinets",
  section: "Woodwinds",
  default: "bb-clarinet",
  sources: [
    ["Fingerings", `<a href="${WFG}">The Woodwind Fingering Guide</a>, its comments adapted. Boehm clarinet, basic: <a href="${WFG}cl_bas_1.html">chalumeau</a>, <a href="${WFG}cl_bas_2.html">clarion</a>, <a href="${WFG}cl_bas_3.html">lower altissimo</a>; alternate: <a href="${WFG}cl_alt_1.html">chalumeau and throat</a>, <a href="${WFG}cl_alt_4.html">upper altissimo</a>. Bass clarinet: <a href="${WFG}basscl_alt_1.html">chalumeau</a>, <a href="${WFG}basscl_alt_2.html">altissimo</a>.`],
    ["German system", `The guide's Oehler/Albert pages, its comments adapted (basic: <a href="${WFG}ocl_bas_1.html">chalumeau</a>, <a href="${WFG}ocl_bas_2.html">clarion</a>, <a href="${WFG}ocl_bas_3.html">altissimo</a>; alternate: <a href="${WFG}ocl_alt_4.html">upper altissimo</a>), checked against <a href="https://data.yamaha.com/files/download/other_assets/5/331715/G_Clarinet_2013_web.pdf">Yamaha's German-system clarinet owner's manual</a> and <a href="https://a-klarinette.de/files/A-KLARINETTE/content/dokumente/Klarinette_Grifftabelle.pdf">A-Klarinette's fingering chart</a>. For German-system bass clarinet, the altissimo fingerings come from <a href="https://shop.hueyng.de/media/custom_media/Grifftabellen/Grifftabelle_Bassklarinette_deutsch.pdf">Harald Hüyng's chart</a> (klarinettenbau.de), which also specifies B♭ clarinet fingerings from written E3 through C6. <a href="https://a-klarinette.de/grifftabellen">A-Klarinette</a> identifies the four pitches of the low-C extension. <a href="https://www.die-klarinetten.de/faq.html">Die Klarinetten</a> describes the right-thumb keys and how their layout varies.`],
    ["Ranges and keys", `Wikipedia's <a href="https://en.wikipedia.org/wiki/Clarinet">Clarinet</a>, <a href="https://en.wikipedia.org/wiki/Soprano_clarinet">Soprano clarinet</a> (the C clarinet), <a href="https://en.wikipedia.org/wiki/E-flat_clarinet">E-flat clarinet</a> (the D clarinet too), <a href="https://en.wikipedia.org/wiki/Bass_clarinet">Bass clarinet</a>, <a href="https://en.wikipedia.org/wiki/Oehler_system">Oehler system</a> and <a href="https://de.wikipedia.org/wiki/Oehler-System">Oehler-System</a> (German). The bass clarinet's low D lever is placed as in the YCL-622's chart in <a href="${YAMAHA_MANUAL}">Yamaha's clarinet owner's manual</a>. The right-thumb roller layout follows <a href="https://patents.google.com/patent/US4809580A/en">Yamaha’s low-key mechanism, figure 1</a>. The German soprano’s pinky keys are identified in <a href="https://a-klarinette.de/files/A-KLARINETTE/content/dokumente/Klappenbezeichnungen_2.pdf">A-Klarinette’s labelled photograph of the 457II-22</a>.`],
    TUNING_SOURCES.clarinets,
    DRAWINGS(["Yamaha Corporation", "YCL-CSGIII clarinet", "Yamaha Clarinet YCL-CSGIII.tif"], ["Yamaha Corporation", "YCL-622II bass clarinet", "Yamaha Bass Clarinet YCL-622II.jpg"], ["Yamaha Corporation", "YCL-457II-22 German-system clarinet", "Yamaha Clarinet YCL-457II-22 (8K).jpg"], ["F. Arthur Uebel", "German-system bass clarinet", "FAU Bass dt.jpg"]),
  ],
  instruments: [
    define({
      ...about("eb-clarinet", "E♭ clarinet", "E♭", 2, 3, SMALL), options: { drawing: "clarinet", drawnAs: "a B♭ clarinet (the E♭ clarinet is smaller, its keys laid out the same)" },
      facts: [AT_WRITTEN_PITCH, ALIKE, TWELFTH],
    }, CLARINET_NOTATION, CLARINET),
    define({
      ...about("d-clarinet", "D clarinet", "D", 1, 2, SMALL_D), options: { drawing: "clarinet", drawnAs: "a B♭ clarinet (the D clarinet is small, a little longer than the E♭, its keys laid out the same)" },
      facts: [`<b>Molter's concertos</b>, among the earliest for the clarinet, are for it, and so is a famous part in Strauss's <i>Till Eulenspiegel</i>; outside German-speaking countries, its parts are mostly played on the E♭ clarinet, transposed. ${WRITTEN}`, ALIKE, TWELFTH],
    }, CLARINET_NOTATION, CLARINET),
    define({
      ...about("c-clarinet", "C clarinet", "C", 0, 0), options: { drawing: "clarinet", drawnAs: "a B♭ clarinet (the C clarinet is a little shorter, its keys laid out the same)" },
      facts: [IN_C, ALIKE, TWELFTH],
    }, CLARINET_NOTATION, CLARINET),
    define({
      ...about("bb-clarinet", "B♭ clarinet", "B♭", -1, -2, USUAL), options: { drawing: "clarinet" },
      facts: [AT_WRITTEN_PITCH, TWELFTH, ALIKE],
    }, CLARINET_NOTATION, CLARINET),
    define({
      ...about("a-clarinet", "A clarinet", "A", -2, -3, ORCHESTRAS), options: { drawing: "clarinet", drawnAs: "a B♭ clarinet (the A clarinet is a little longer, its keys in the same places)" },
      facts: [AT_WRITTEN_PITCH, ALIKE, TWELFTH],
    }, CLARINET_NOTATION, CLARINET),
    define({
      ...about("bass-clarinet", "bass clarinet", "Bass", -8, -14), options: { bass: true, drawing: "bass-clarinet" },
      facts: [
        `<b>An octave below the B♭ clarinet</b>, and read in treble clef, as most of its parts are. ${WRITTEN}`,
        "<b>Its lowest notes.</b> Every bass clarinet has a low E♭ key; a low C one adds D, C♯ and C, the chart's first three notes. On a low E♭ bass clarinet, start at E♭.",
        "<b>Fingered like the B♭ clarinet</b> up to clarion C. From altissimo D up, left 1 is mostly half-holed, its key pressed and the small hole in its plate left open, where the smaller clarinets lift it.",
      ],
    }, CLARINET_NOTATION, CLARINET.map(r => r.id === "upper" ? {...r, reference: {title: "The Woodwind Fingering Guide · bass clarinet altissimo", url: WFG + "basscl_alt_2.html"}} : r)),
    define({
      ...german("eb-clarinet-german", "E♭", 2, 3, SMALL), options: { drawing: "german-clarinet", drawnAs: "a German-system B♭ clarinet (the E♭ clarinet is smaller, its keys laid out the same)" },
      facts: [AT_WRITTEN_PITCH, OEHLER_IS, OEHLER_FINGERS, TWELFTH],
    }, OEHLER_NOTATION, OEHLER),
    define({
      ...german("d-clarinet-german", "D", 1, 2, SMALL_D), options: { drawing: "german-clarinet", drawnAs: "a German-system B♭ clarinet (the D clarinet is small, a little longer than the E♭, its keys laid out the same)" },
      facts: [`<b>Its parts</b>, Strauss's in <i>Till Eulenspiegel</i> among them, are still played on it in German-speaking countries; elsewhere, mostly on the E♭ clarinet. ${WRITTEN}`, OEHLER_IS, OEHLER_FINGERS, TWELFTH],
    }, OEHLER_NOTATION, OEHLER),
    define({
      ...german("c-clarinet-german", "C", 0, 0), options: { drawing: "german-clarinet", drawnAs: "a German-system B♭ clarinet (the C clarinet is a little shorter, its keys laid out the same)" },
      facts: [IN_C, OEHLER_IS, OEHLER_FINGERS, TWELFTH],
    }, OEHLER_NOTATION, OEHLER),
    define({
      ...german("bb-clarinet-german", "B♭", -1, -2, USUAL), options: { drawing: "german-clarinet" },
      facts: [AT_WRITTEN_PITCH, OEHLER_IS, OEHLER_FINGERS, TWELFTH],
    }, OEHLER_NOTATION, OEHLER),
    define({
      ...german("a-clarinet-german", "A", -2, -3, ORCHESTRAS), options: { drawing: "german-clarinet", drawnAs: "a German-system B♭ clarinet (the A clarinet is a little longer, its keys in the same places)" },
      facts: [AT_WRITTEN_PITCH, OEHLER_IS, OEHLER_FINGERS, TWELFTH],
    }, OEHLER_NOTATION, OEHLER),
    define({
      ...german("bass-clarinet-german", "Bass", -8, -14, undefined, "bass"), options: { bass: true, drawing: "german-bass-clarinet" },
      rangeNote: "This range includes the low-C extension. We’re missing verified fingerings for written C3 through E♭3.",
      facts: [
        `<b>An octave below the B♭ clarinet</b>, and read in treble clef. ${WRITTEN}`,
        "<b>Fingered like the German B♭ clarinet</b> up to clarion C. From altissimo C♯ up, left 1 is mostly half-holed: its key pressed, the small hole in its plate left open. Its two register keys take turns by themselves on most; where they don't, the second, for the left thumb too, is for clarion G to B.",
        OEHLER_IS,
      ],
    }, OEHLER_NOTATION, OEHLER.map(r => {
      if (r.id === "chalumeau") return { ...r, notes: [...germanBassLowNotes, ...r.notes] };
      if (r.id === "upper") return { ...r, reference: { title: "Harald Hüyng’s German bass clarinet fingerings", url: "https://shop.hueyng.de/media/custom_media/Grifftabellen/Grifftabelle_Bassklarinette_deutsch.pdf" } };
      return r;
    })),
  ],
};
