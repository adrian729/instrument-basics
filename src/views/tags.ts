// An instrument's registers, a tag each, from high to low: its main one highlighted, filled with the register's
// colour (its family's name for it), and each other whose whole range it sounds, a dot of its colour before it
// (data/voices.ts; the colours: the styles'). On its card (inside the card's link: spans, said
// as "Registers: …") and beside its name on its page (a list).
import { voice, type Instrument } from "../data/instruments";
import { h } from "../lib/dom";

export function registerTags(i: Instrument, onCard: boolean): HTMLElement {
  const tag = (onCard ? "span" : "li") as "span";
  const tags = i.voices.map((v) => v === i.voice
    ? h(tag, { className: "voice main", title: "Its main register", dataset: { voice: v } }, voice(v).name, h("span", { className: "visually-hidden" }, " (main)"))
    : h(tag, { className: "voice", title: "It covers this register too: every note of it", dataset: { voice: v } }, voice(v).name));
  return onCard
    ? h("span", { className: "voices" }, h("span", { className: "visually-hidden" }, "Registers: "), ...tags)
    : h("ul" as "span", { className: "voices", ariaLabel: "Registers" }, ...tags);
}
