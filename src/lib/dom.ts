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

// A row scrolled sideways in its place (a switch too long for it): marked where there's more of it past an end
// (.more-before, .more-after), for the styles to end it straight there, faded. Looked at again as it's scrolled,
// as its room changes and as what's in it does. What the keyboard goes to in it is brought clear of the fades (a
// browser may leave it half under one).
export function ends<E extends HTMLElement>(row: E): E {
  const mark = () => {
    const past = row.scrollWidth - row.clientWidth;
    row.classList.toggle("more-before", row.scrollLeft > 1);
    row.classList.toggle("more-after", past - row.scrollLeft > 1);
  };
  row.addEventListener("scroll", mark, { passive: true });
  new ResizeObserver(mark).observe(row);
  new MutationObserver(mark).observe(row, { childList: true });
  row.addEventListener("focusin", (e) => {
    const at = e.target as HTMLElement;
    if (row.scrollWidth <= row.clientWidth || !at.matches(":focus-visible")) return;
    const box = row.getBoundingClientRect(), on = at.getBoundingClientRect(), drawn = box.width / row.offsetWidth || 1;
    const fade = (1.75 * parseFloat(getComputedStyle(document.documentElement).fontSize) + 4) * drawn; // (the styles' fade, and a focus ring)
    row.scrollLeft += (Math.min(0, on.left - box.left - fade) + Math.max(0, on.right - box.right + fade)) / drawn;
  });
  return row;
}

// The one chosen in a row scrolled sideways, brought to the row's middle once it's laid out (the row may be drawn
// smaller than it's laid out: a stuck bar's).
export const centre = (row: HTMLElement, chosen: () => HTMLElement | null | undefined) => requestAnimationFrame(() => {
  const on = chosen();
  if (!on || row.scrollWidth <= row.clientWidth) return;
  const box = row.getBoundingClientRect(), at = on.getBoundingClientRect();
  row.scrollLeft += (at.left + at.width / 2 - box.left - box.width / 2) / (box.width / row.offsetWidth || 1);
});

// Once the page is idle: for what's made or fetched ahead of being asked for.
export const idle = (run: () => void) => { if ("requestIdleCallback" in window) requestIdleCallback(run); else setTimeout(run, 1000); };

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
