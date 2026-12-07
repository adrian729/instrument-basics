import { h } from "../src/lib/dom";
import type { Register } from "../src/data/types";

// The same selector governs note presets and manual playing in each viewer.
export function modelRange(ranges: Register<unknown>[], update: (extended: boolean) => void) {
  const panel = document.querySelector<HTMLElement>(".range-selector")!;
  if (!ranges.some(r => r.technique)) {
    panel.hidden = true;
    update(false);
    return;
  }
  const params = new URLSearchParams(location.search);
  const linked = ranges.find(r => r.notes.some(n => n.id === params.get("note")));
  const initial = params.get("range") === "extended" || (!params.has("range") && !!linked?.technique);
  const options = [false, true].map(extended => {
    const input = h("input", {type:"radio", name:"pitch-range", checked: extended === initial,
      onchange: () => { if (input.checked) update(extended); }});
    return h("label", {}, input, extended ? "Include extended" : "Standard");
  });
  panel.append(h("span", {className:"field-name", id:"playing-range-label"}, "Playing range"),
    h("span", {className:"segmented", role:"radiogroup", attrs:{"aria-labelledby":"playing-range-label"}}, ...options));
  update(initial);
}
