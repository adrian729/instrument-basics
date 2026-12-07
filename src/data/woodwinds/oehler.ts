// Every note of the German-system (Oehler) clarinets' ranges: written E3 to C7 on the C, B♭ and A clarinets, E3 to
// A6 on the E♭ and D (as the Boehm ones'), verified fingerings from E3 to C7 on the bass clarinet. Fingered alike on every size, The Woodwind
// Fingering Guide says; the bass clarinet up to clarion C, Harald Hüyng's chart for it says (klarinettenbau.de:
// "bis c3 alle Griffe wie B-Klarinette"), its altissimo its own, from that chart (left 1 half-holed from C♯6, in
// the chart's order; its 25 fingerings, C6 to C7, are all here). The four low-C extension notes have separate cards pending verified fingerings. Each
// note's first fingering is the standard one; the rest are alternatives. From the guide's Oehler/Albert pages
// (wfg.woodwind.org/clarinet/ocl_bas_1.html, _2, _3: the basic chart's fingerings and alternatives, its comments
// adapted; ocl_alt_4.html: the upper altissimo's first listed), every standard one checked against Yamaha's
// German-system owner's manual and A-Klarinette's chart, which agree with it to F6 (Yamaha's F6 is the guide's
// alternative). At F♯6 and G6 those two give left 1 with the right hand down (Yamaha's first, A-Klarinette's for
// a held note; the guide's later ones), so it's first here and the guide's first follows.
// (The notation: notations/oehler.)
import type { InstrumentId } from "../instrument";
import { parseOehler, type OehlerFingering } from "../../notations/oehler/notation";
import { rows, type Register } from "../types";

const FULL_SIZE: InstrumentId[] = ["c-clarinet-german", "bb-clarinet-german", "a-clarinet-german"];
const SOPRANO: InstrumentId[] = ["eb-clarinet-german", "d-clarinet-german", ...FULL_SIZE], BASS: InstrumentId[] = ["bass-clarinet-german"];
const VENT = "Right-hand fingers down to vent it: for its tone and tuning (try which suit yours).";
const LEVER = (note: string) => `The left pinky's ${note} lever instead of the right pinky's key, on models with it.`;
const FORK = "The fork: right 1 and 3. Oehler's extra tone holes put it in tune.";

export const OEHLER: Register<OehlerFingering>[] = [
  {
    id: "chalumeau", name: "Chalumeau register", nav: "Chalumeau",
    about: "No register key. Every hole covered and both pinkies down for low E, then the holes opening one by one up the scale. The pinkies' keys aren't doubled: low E and F♯ are the left's, F the right's. Below low E, the bass clarinet's four right thumb keys.",
    notes: rows(parseOehler, [
      ["E3", ["T 123 E | 123 F", "Both pinkies: the left's E, the right's F. On a model with the low E correction, the right thumb's bell key too."]],
      ["F3", ["T 123 | 123 F", "The right pinky's F (the left has none). On a model with the low E correction, the right thumb's bell key too."]],
      ["F#3", "T 123 F# | 123 F", ["T 123 E | 123", "The left pinky's E key alone, the right's up."]],
      ["G3", "T 123 | 123"],
      ["G#3", "T 123 | 123 G#", ["T 123 levG# | 123", LEVER("G♯")]],
      ["A3", "T 123 | 12-"],
      ["A#3", ["T 123 | 12- Bb", "The B♭ sliver key, between right 2 and 3."], ["T 123 | 1-3", FORK], ["T 123 levBb | 12-", "The left pinky's B♭ lever instead of the sliver, on models with it."]],
      ["B3", "T 123 | 1--"],
      ["C4", "T 123 | ---"],
      ["C#4", "T 123 C# | ---"],
      ["D4", "T 12- | ---"],
      ["D#4", ["T 12- Eb | ---", "The E♭ sliver key, between left 2 and 3."], ["T 12- | s4 ---", "The lowest side key, with the side of right 1."]],
      ["E4", "T 1-- | ---"],
      ["F4", ["T 1-- | s3 ---", "Left 1 and the 3rd side key: the thumb alone is F♯."], ["T 1-- F | ---", "The double F/C key, with left 1: on models with it."], ["T -2- | ---", "For Austrian models: sharp on others."]],
      ["F#4", ["T --- | ---", "The thumb alone."]],
    ]),
  },
  {
    id: "throat", name: "Throat notes", nav: "Throat",
    about: "Every hole open, and the keys by left 1: G with nothing pressed, then G♯ and A, and B♭ with the register key too. Right-hand fingers put down can help their tone and tuning.",
    notes: rows(parseOehler, [
      ["G4", ["--- | ---", "Open G: nothing pressed."], ["--- | 123", VENT]],
      ["G#4", ["G# --- | ---", "The side G♯ key, with left 1."], ["G# --- | 1-3 F", VENT]],
      ["A4", ["A --- | ---", "The A key, with left 1."], ["A --3 | 1-3 F", VENT]],
      ["A#4", ["R A --- | ---", "The A key, and the register key with the thumb, its hole left open."], ["R A --3 E | 1-- F", VENT], ["R A --3 E | 12- Bb F", VENT]],
    ]),
  },
  {
    id: "clarion", name: "Clarion register", nav: "Clarion",
    about: "The register key, with the thumb on its hole, takes the chalumeau's fingerings a twelfth up (an octave and a fifth): clarion B is low E's fingering. Crossing into it from the throat notes is the clarinet's break.",
    notes: rows(parseOehler, [
      ["B4", ["T R 123 E | 123 F", "Both pinkies, as for low E."]],
      ["C5", "T R 123 | 123 F"],
      ["C#5", "T R 123 F# | 123 F", ["T R 123 E | 123", "The left pinky's E key alone, the right's up."]],
      ["D5", "T R 123 | 123"],
      ["D#5", "T R 123 | 123 G#", ["T R 123 levG# | 123", LEVER("G♯")]],
      ["E5", "T R 123 | 12-"],
      ["F5", ["T R 123 | 12- Bb", "The B♭ sliver key, between right 2 and 3."], ["T R 123 | 1-3", FORK], ["T R 123 levBb | 12-", "The left pinky's B♭ lever instead of the sliver, on models with it."]],
      ["F#5", "T R 123 | 1--"],
      ["G5", "T R 123 | ---"],
      ["G#5", "T R 123 C# | ---"],
      ["A5", "T R 12- | ---"],
      ["A#5", ["T R 12- Eb | ---", "The E♭ sliver key, between left 2 and 3."], ["T R 12- | s4 ---", "The lowest side key, with the side of right 1."], ["T R 1-3 | ---", "The fork: left 1 and 3."]],
      ["B5", "T R 1-- | ---"],
      ["C6", ["T R -2- | ---", "Left 2 alone, with the register key and thumb."], ["T R 1-- F | ---", "The double F/C key, with left 1: on models with it."], ["T R 1-- | s3 ---", "Left 1 and the 3rd side key, as for F below."]],
    ]),
  },
  {
    id: "altissimo", name: "Altissimo", nav: "Altissimo",
    about: "Above clarion C: most with the right pinky's G♯ key, as a vent, and left 1 lifted to F; at F♯ and G, left 1 and the right hand down. On the bass clarinet, left 1 half-holed instead, mostly without the G♯ key.",
    notes: rows(parseOehler, [
      ["C#6", ["T R -23 | 123 G#", "", SOPRANO], ["T R --- | ---", "Open, the register key and thumb alone: on instruments with a twelfth link (Duodezimverbindung).", SOPRANO],
        ["T 023 | 12-", "Left 1 half-holed, without the register key: Hüyng's first.", BASS], ["T R 023 | 12-", "With the register key.", BASS], ["T R --- | ---", "Open, the register key and thumb alone.", BASS]],
      ["D6", ["T R -23 | 1-3 G#", "", SOPRANO],
        ["T 023 | 12- Bb", "Left 1 half-holed, the B♭ sliver key, without the register key: Hüyng's first.", BASS], ["T R 023 | 12- Bb", "With the register key.", BASS], ["--- | ---", "Nothing pressed: open G, overblown a twelfth.", BASS]],
      ["D#6", ["T R -23 | 1-- G#", "", SOPRANO],
        ["T 023 | 1--", "Left 1 half-holed, without the register key: Hüyng's first.", BASS], ["T R 023 | 1--", "With the register key.", BASS], ["G# --- | ---", "The side G♯ key alone: throat G♯, overblown a twelfth.", BASS]],
      ["E6", ["T R -23 | --- G#", "", SOPRANO], ["R 123 | --- G#", "Left 1 down, the thumb hole open.", SOPRANO], ["T R 123 | --- G#", "Left 1 down too.", SOPRANO],
        ["T R 023 | ---", "Left 1 half-holed.", BASS], ["T 023 | ---", "Without the register key.", BASS], ["A --- | ---", "The A key alone: throat A, overblown a twelfth.", BASS]],
      ["F6", ["T R -23 C# | --- G#", "", SOPRANO], ["T R 123 C# | 123", "Every finger down, the left pinky's C♯ too.", SOPRANO],
        ["T R 023 C# | ---", "Left 1 half-holed, and the left pinky's C♯.", BASS], ["R A --- | ---", "The A key and the register key, the thumb hole open: throat B♭, overblown a twelfth.", BASS], ["T R 023 C# | 1--", "Right 1 down too.", BASS]],
      ["F#6", ["T R 12- | 123 G#", "Yamaha's first, and A-Klarinette's for a held note.", SOPRANO], ["T R -2- | --- G#", "The guide's first: left 2 alone.", SOPRANO],
        ["T R 02- | ---", "Left 1 half-holed, and left 2.", BASS], ["T R 02- | 1--", "Right 1 down too.", BASS]],
      ["G6", ["T R 1-- | 123 G#", "Yamaha's first, and A-Klarinette's for a held note.", SOPRANO], ["T R -2- | s4 --- G#", "The guide's first: left 2 and the lowest side key.", SOPRANO], ["T R -2- Eb | --- G#", "The E♭ sliver key instead of the side key.", SOPRANO],
        ["T R 02- | s4 ---", "Left 1 half-holed, left 2, and the lowest side key.", BASS]],
    ]),
  },
  {
    id: "upper", name: "Upper altissimo", nav: "Upper",
    about: "The upper response varies with the mouthpiece, reed and register vent.",
    technique: "Keep air pressure steady and raise the back of the tongue to voice the higher resonance. Use the indicated vents and check intonation before connecting the note to its neighbors.",
    reference: {title:"The Woodwind Fingering Guide · upper altissimo", url:"https://www.wfg.woodwind.org/clarinet/ocl_alt_4.html"},
    notes: rows(parseOehler, [
      ["G#6", ["T R 1-3 | 1-3 F", "", SOPRANO], ["T R --- | 123 G#", "The right hand down alone: Yamaha's and A-Klarinette's too.", SOPRANO],
        ["T R 0-- | ---", "Left 1 half-holed, alone.", BASS]],
      ["A6", ["T R -23 | --- F", "", SOPRANO], ["T R -23 C# | 123", "The right hand down, and the left pinky's C♯.", SOPRANO],
        ["T R -23 | 1-- G#", "Left 1 lifted, not half-holed: left 2 and 3, right 1 and the right pinky's G♯.", BASS]],
      ["A#6", ["T R -23 C# | 123 F", "", SOPRANO], ["T R 023 C# | 123", "Left 1 half-holed, the left pinky's C♯, the right hand down.", BASS]],
      ["B6", ["T R 12- | 12- F", "", SOPRANO], ["T R 023 C# | 12-", "Left 1 half-holed, the left pinky's C♯, right 1 and 2.", BASS]],
      ["C7", ["T R 1-- | 12- Bb F", "", SOPRANO], ["T R 02- | 12- Bb", "Left 1 half-holed and left 2; right 1 and 2 and the B♭ sliver key.", BASS]],
      ["C#7", ["T R 1-3 | -23 F", "", FULL_SIZE]],
      ["D7", ["T R 1-- F# | s3 1-- F", "", FULL_SIZE]],
      ["D#7", ["T R -2- | 123", "", FULL_SIZE]],
    ]),
  },
];
