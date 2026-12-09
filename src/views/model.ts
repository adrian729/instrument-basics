// The 3D model view: the instrument's model (its own page, in a frame) as big as the window lets it be under
// the header and the bar; under it, what it's a model of, and the link to its page alone.
import type { Instrument } from "../data/instruments";
import { modelOf } from "../data/models";
import { h } from "../lib/dom";

// The model is nearly all of the wait for its tab (a file of 3 to 11 MB), so it's fetched ahead (main.ts: once an
// instrument's page has been shown a little while and is idle): the model's file, its page and what that names,
// read into the browser's cache at the lowest priority, where the tab's frame finds them. Nothing is made of them
// here: a model made out of sight held up the page shown while it was. One model's at a time: another's stops what
// is still being fetched (not the same model's other page: the trumpets share one, as an instrument's systems do).
// Not where data is saved, and not what the tab's frame has asked for itself.
let fetching = new AbortController(), file = "";
const asked = new Set<string>();
const turnTo = (model: { file: string }) => {
  if (model.file === file) return;
  fetching.abort();
  fetching = new AbortController();
  file = model.file;
  asked.clear();
};
export function modelAhead(i: Instrument) {
  const model = modelOf(i);
  if (!model || (navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
  turnTo(model);
  const { signal } = fetching, page = new URL(model.url, location.href);
  // (read to its end and kept nowhere but the cache; one that failed, offline say, is asked for again at the next page shown)
  const keep = (url: URL, read: (r: Response) => Promise<unknown> = (r) => r.blob()) => {
    if (asked.has(url.href)) return;
    asked.add(url.href);
    fetch(url, { signal, priority: "low" }).then(read).catch(() => { if (!signal.aborted) asked.delete(url.href); });
  };
  keep(new URL(model.file, location.href));
  keep(new URL("meshopt-decoder.js", page)); // (the models are packed: what unpacks them, which their page's script asks for by name, reviews/model-loader.ts)
  keep(page, async (r) => {
    for (const e of new DOMParser().parseFromString(await r.text(), "text/html").querySelectorAll('script[src], link[rel="modulepreload"], link[rel="stylesheet"], model-viewer'))
      for (const name of ["src", "href", "environment-image"]) if (e.hasAttribute(name)) keep(new URL(e.getAttribute(name)!, page));
  });
}

export function modelView(i: Instrument): HTMLElement {
  const model = modelOf(i)!;
  turnTo(model);
  for (const at of [model.file, model.url]) asked.add(new URL(at, location.href).href);
  return h("div", { className: "view model" },
    h("h1", { className: "visually-hidden" }, `The ${model.name} in 3D`),
    h("iframe", { src: model.url, title: `Rotatable Yamaha ${model.name}` }),
    h("p", { className: "about" }, `${model.make}. ${model.description} `, h("a", { href: model.url }, "Open it on a page of its own")));
}
