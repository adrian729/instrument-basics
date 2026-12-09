// An instrument's 3D model, if it has one: what it's a model of, and its page's address (reviews/). A model is
// shared as a drawing is: the alto flute has the concert flute's, the D♭ piccolo the C piccolo's, as the brass
// share theirs. Its file is its page's to load (reviews/: named there by the same rule); it's named here too, for
// fetching it ahead of the page (views/model.ts).
import { brassModel } from "./brass/models";
import type { Instrument } from "./instruments";
import { concertFluteModel, piccoloModel } from "./woodwinds/flutes";

export function modelOf(i: Instrument) {
  const model = i.options.drawing === "flute" ? concertFluteModel : i.options.drawing === "piccolo" ? piccoloModel
    : brassModel(i.options.drawing, i.transposition.semitones, i.options.slides, i.system);
  return model && {
    ...model, url: i.id === "alto-flute" || i.id === "db-piccolo" ? model.url + "?instrument=" + i.id : model.url,
    file: `./reviews/instruments/assets/${"id" in model ? model.id : i.options.drawing}.glb`,
  };
}
