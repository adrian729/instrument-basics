import type { Register } from "../data/types";
import { h } from "../lib/dom";

export function techniqueNote(r?: Pick<Register<unknown>, "technique" | "reference" | "fingeringReference">) {
  if (!r?.technique) return null;
  return h("p", { className: "register-technique" }, h("strong", {}, "Extended range. "), r.technique,
    r.reference && " ", r.reference && h("a", { href: r.reference.url }, r.reference.title),
    r.fingeringReference && " · ", r.fingeringReference && h("a", { href: r.fingeringReference.url }, r.fingeringReference.title));
}
