// The euphonium, in B♭, read here in treble clef (as in brass bands): four valves, the 4th for its lowest
// notes, fingered from its own chart (euphonium-chart.ts).
import { VALVES_NOTATION } from "../../notations/valves/notation";
import { define, type Group } from "../instrument";
import { NINTH, TIP, WIKIPEDIA, DRAWN } from "./brass";
import { euphoniumChart, EVERETT } from "./euphonium-chart";
import { PLAYING, SLIDE_TUNING, TUNING_SOURCES } from "../tuning";

export const EUPHONIUM: Group = {
  id: "euphonium",
  name: "Euphonium",
  section: "Brass",
  sources: [
    ["Fingerings", `Micah Everett's <a href="${EVERETT}">chromatic fingering chart for euphonium (treble clef)</a>, University of Mississippi, in its order of preference.`],
    ["Range", `Its range and its 4th valve: Wikipedia's ${WIKIPEDIA("Euphonium")}.`],
    TUNING_SOURCES.lowBrass,
    ["Model", 'The <a href="https://uk.yamaha.com/en/musical-instruments/brass-woodwinds/products/euphoniums/yep-621/specs.html">Yamaha YEP-621S</a> has a silver-plated finish, three upright valves and a fourth valve at the side.'],
    DRAWN("YEP-621 euphonium", "Yamaha Euphonium YEP-621.tif"),
  ],
  instruments: ["Noncompensating", "Compensating"].map(system => {
    const compensating = system === "Compensating";
    const name = system.toLowerCase() + " euphonium";
    return define({
      id: compensating ? "euphonium-compensating" : "euphonium", group: "euphonium", kind: "Euphonium",
      system, name, chartName: "four-valve " + name, title: "Four valves, read in treble clef",
      clef: "treble", transposition: { steps: -8, semitones: -14 },
      options: {
        valves: [2, 1, 3, 5], openHorn: "C3", valvesOnly: true, sideValve: true, drawing: "euphonium",
        drawnAs: compensating ? "a noncompensating euphonium" : undefined,
      },
      facts: [
        NINTH("euphonium"),
        "<b>The fourth valve</b> lowers the open instrument by a fourth. Use it for written D4, and with the second valve for C♯4.",
        compensating
          ? "<b>Compensating loops</b> add tubing when you hold the fourth valve together with any of the first three. For written D3, press 1, 3 and 4."
          : "<b>Low fingerings depend on the valve system.</b> On a four-valve noncompensating euphonium, written D3 takes all four valves.",
      ],
      tip: TIP, tuning: SLIDE_TUNING(PLAYING.euphonium),
    }, VALVES_NOTATION, euphoniumChart(compensating));
  }),
};
