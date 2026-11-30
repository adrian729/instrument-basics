// Making elements: HTML (h) and SVG (el, text). And how far under the window's top the page stops what it
// scrolls to: under what's stuck there (the styles' margin for it, on main).
type Child = Node | string | false | null | undefined;
type Props<E> = Partial<Omit<E, "style" | "dataset">> & {
  dataset?: Record<string, string>;
  attrs?: Record<string, string | number | boolean>; // any attribute: aria-controls, for... (false leaves it out)
  html?: string; // the element's content, as HTML: only ever the data's own text
  style?: string;
};

export function h<K extends keyof HTMLElementTagNameMap>(tag: K, props: Props<HTMLElementTagNameMap[K]> = {}, ...children: Child[]): HTMLElementTagNameMap[K] {
  const { dataset, attrs, html, style, ...rest } = props;
  const e = Object.assign(document.createElement(tag), rest);
  if (dataset) Object.assign(e.dataset, dataset);
  for (const [k, v] of Object.entries(attrs ?? {})) if (v !== false) e.setAttribute(k, String(v));
  if (style) e.style.cssText = style;
  if (html !== undefined) e.innerHTML = html;
  e.append(...children.filter((c): c is Node | string => c !== false && c != null));
  return e;
}

export const clearance = () => parseFloat(getComputedStyle(document.querySelector("main")!).scrollMarginTop) || 0;

const SVG = "http://www.w3.org/2000/svg";

export function el<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number> = {}, parent?: Element): SVGElementTagNameMap[K] {
  const e = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  parent?.appendChild(e);
  return e;
}

export function text(parent: Element, x: number, y: number, content: string, attrs: Record<string, string | number> = {}) {
  const t = el("text", { x, y, ...attrs }, parent);
  t.textContent = content;
  return t;
}
