// The 3D model view: the instrument's model (its own page, in a frame) as big as the window lets it be under
// the header and the bar; under it, what it's a model of, and the link to its page alone.
import type { Instrument } from "../data/instruments";
import { modelOf } from "../data/models";
import { h } from "../lib/dom";

export function modelView(i: Instrument): HTMLElement {
  const model = modelOf(i)!;
  return h("div", { className: "view model" },
    h("h1", { className: "visually-hidden" }, `The ${model.name} in 3D`),
    h("iframe", { src: model.url, title: `Rotatable Yamaha ${model.name}` }),
    h("p", { className: "about" }, `${model.make}. ${model.description} `, h("a", { href: model.url }, "Open it on a page of its own")));
}
