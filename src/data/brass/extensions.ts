import { parseValves, type ValveFingering } from "../../notations/valves/notation";
import { rows, type Register, type Row } from "../types";
import { brassTransposition, type BrassModelId } from "./models";

type Chart = Register<ValveFingering>;
type ThreeValveModel = Exclude<BrassModelId, "piccolo-trumpet" | "euphonium">;

const campos = { title: "Frank Gabriel Campos · pedal tones on trumpet and cornet", url: "https://www.midwestclinic.org/downloads?cid=642&type=clinicpdf_2" };
const gevaert = { title: "Gevaert · B♭ and E♭ flugelhorns, §§127–128", url: "https://curti-curiosites.ch/wp-content/uploads/Traite-Gevaert.pdf#page=98" };
const sanborn = { title: "Chase Sanborn · playing the open pedal C", url: "https://www.worldradiohistory.com/Archive-All-Music/CM-Canadian-Musician/90s/Canadian-Musician-1996-12.pdf#page=28" };
const academy = { title: "The Academy Brass Technical Manual · pedal register, p. 17", url: "https://www.scribd.com/document/253547315/The-Academy-Brass-Technique-2014" };
const pankhurst = { title: "Lucy Pankhurst · tenor horn and baritone pedals, fig. 4.4", url: "https://ndownloader.figshare.com/files/65049498#page=49" };
const yamahaTenor = { title: "Yamaha · E♭ alto (tenor) horn valve chart", url: "https://ca.yamaha.com/files/download/other_assets/4/335944/altohorn_fr_om_b0.pdf#page=22" };
const maggio = { title: "MacBeth · Original Louis Maggio System for Brass, Warmup A", url: "https://charlescolin.com/product/original-louis-maggio-system-for-brass/" };
export const saul = { title: "Ken Saul · trumpet, cornet, flugelhorn and treble-clef baritone fingerings", url: "https://port-renfrew.ca/brynbadel/portfolio/images/trumpet_fingering.pdf" };
export const illinois = { title: "University of Illinois · trumpet and piccolo trumpet valve chart, p. 3", url: "https://courses.physics.illinois.edu/phys406/sp2017/NSF_REU_Reports/2007_reu/David_Pignotti_Senior_Thesis/Notes_of_The_Trumpet.pdf#page=3" };
export const everett = { title: "Micah Everett · euphonium and baritone horn, treble clef", url: "https://olemiss.edu/lowbrass/studio/fingeringcharts/euphtcfingering.pdf" };

const openPedal: Row[] = [["C3", "0"]];
const threePedals: Row[] = [["F#2", "123"], ["G2", "13"], ["G#2", "23"], ["A2", "12"], ["A#2", "1"], ["B2", "2"], ...openPedal];

function pedals(fingerings: Row[], reference: Chart["reference"], fingeringReference?: Chart["fingeringReference"]): Chart {
  return {
    id: "pedals", name: "Pedal tones", nav: "Pedals",
    about: "The open fundamental is written C3.",
    technique: "Hear the pitch first. Slur down an octave with the indicated valves, relax the jaw and keep the air moving as the lips settle into a slower vibration.",
    reference, fingeringReference, notes: rows(parseValves, fingerings),
  };
}
export const euphoniumPedals = (low: Row[]) => pedals([
  ...low, ["F#2", "24", "123"], ["G2", "4", "13"], ["G#2", "23"], ["A2", "12", "3"], ["A#2", "1"], ["B2", "2"], ...openPedal,
], everett);
export const piccoloPedal = () => pedals(openPedal, illinois);

const upperNotes: Row[] = [["C#6", "12"], ["D6", "1"], ["D#6", "2"], ["E6", "0"], ["F6", "1"], ["F#6", "2"], ["G6", "0"],
  ["G#6", "23"], ["A6", "12"], ["A#6", "1"], ["B6", "2"], ["C7", "0"]];
export const highTechnique = "Hear the target pitch and slur up to the higher partial with a smaller vibrating aperture and a focused air stream. Adjacent partials here can sound with the same valves.";

// Everett's last two staves repeat high G through double high G under an 8va sign.
export function upperLowBrass(fourValves: boolean): Chart {
  const highCSharp = fourValves ? ["2", "12", "123", "24"] : ["2", "12", "123"];
  const notes: Row[] = [
    ["C#6", ...highCSharp], ["D6", "0", "1", "13"], ["D#6", "2", "23"], ["E6", "0", "12"],
    ["F6", "1"], ["F#6", "2"], ["G6", "0"], ["G#6", "23"], ["A6", "12"], ["A#6", "1"], ["B6", "2"], ["C7", "0", "1"],
    ["C#7", ...highCSharp], ["D7", "0", "1", "13"], ["D#7", "2", "23"], ["E7", "0", "12"],
    ["F7", "1"], ["F#7", "2"], ["G7", "0"],
  ];
  return {
    id: "upper", name: "Upper register", nav: "Upper",
    about: "Everett’s treble-clef chart reaches written G7, sounding F6.",
    technique: highTechnique, reference: everett, notes: rows(parseValves, notes),
  };
}

export function threeValveExtensions(model: ThreeValveModel, shift = brassTransposition[model]): Chart[] {
  const ranges: Chart[] = [];
  if (model === "flugelhorn") {
    // Figure 3.1 identifies the three-valve pedal register. The low-register
    // fingering chart prints these positions with its optional fourth valve up.
    if (shift === -2) ranges.push(pedals(threePedals,
      {title: "B♭ flugelhorn · three- and four-valve ranges, fig. 3.1", url: "https://open.bu.edu/bitstreams/6adb2ca0-bab8-427d-a55b-d7b0e77614a6/download#page=70"},
      {title: "Flugelhorn valve chart · pedal fingerings, rows 1–2", url: "https://poxymedon.de/wp-content/uploads/2022/11/Grifftabelle-mit-Quartventil.pdf"}));
    else ranges.push(pedals(openPedal, gevaert, sanborn));
  }
  if (model === "mellophone") ranges.push(pedals(openPedal, academy, {title: "Colin Dorman · F mellophone fingerings and open partials", url: "https://colindorman.com/teaching-materials/mellophone-guide/"}));
  if (model === "baritone-horn") ranges.push(pedals(threePedals, everett), upperLowBrass(false));
  // Pankhurst places each pedal an octave below the same valve position. Yamaha
  // confirms 1+3 for G and 2+3 for A-flat; the two headings are reversed in fig. 4.4.
  if (model === "tenor-horn") ranges.push(pedals(threePedals, pankhurst, yamahaTenor));
  if ((model === "trumpet" && (shift === -2 || shift === 0)) || (model === "cornet" && shift === -2)) {
    ranges.push(pedals(threePedals, campos, maggio), {
      id: "false-tones", name: "False pedal tones", nav: "False pedals",
      about: "These pitches lie between the fundamental and the lowest ordinary valve fingering.",
      technique: "Finger the indicated note as in the octave above. Relax the embouchure and bend down to match a reference pitch.",
      reference: campos, fingeringReference: maggio,
      notes: rows(parseValves, [["C#3", "123"], ["D3", "13"], ["D#3", "23"], ["E3", "12"], ["F3", "1"]]),
    });
  }

  const lead = model === "trumpet" && shift === -2;
  const highTrumpet = model === "trumpet" && (shift === 2 || shift === 3);
  const top = lead ? "C7" : highTrumpet ? "D6" : model === "trumpet" && shift === 0 ? "F6" :
    (model === "flugelhorn" || model === "cornet") && shift === -2 ? "G6" :
    model === "cornet" && shift === 3 ? "E6" : undefined;
  if (top) ranges.push({
    id: "upper", name: lead ? "Lead trumpet register" : "Upper register", nav: "Upper",
    about: "These are written pitches. Response in this register depends on the player and the instrument.",
    technique: highTechnique,
    reference: lead ? illinois :
      highTrumpet ? {title: "Ranges of Orchestral Instruments · D and E♭ trumpet", url: "https://www.orchestralibrary.com/reftables/rang.html#brass"} :
      model === "cornet" && shift === 3 ? {title: "Yanbin Chen · E♭ soprano cornet repertoire", url:"https://openscholar.uga.edu/record/11768/files/chen_yanbin_201908_dma.pdf#page=37"} :
      model === "trumpet" ? {title: "Vienna Symphonic Library · C trumpet range", url: "https://www.vsl.co.at/academy/brass/trumpet-c"} : saul,
    fingeringReference: (model === "cornet" && shift === 3) || (model === "trumpet" && !lead) ? saul : undefined,
    notes: rows(parseValves, upperNotes.slice(0, upperNotes.findIndex(([pitch]) => pitch === top) + 1)),
  });
  return ranges;
}
