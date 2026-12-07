// The bar that stays at the top of the page: the views' tabs (links, so that one can be opened elsewhere), and
// the links to the parts of the view shown (a chart's registers, the Instrument view's sections), the one being
// read marked: the last whose top has gone under what's stuck at the top of the page, else the first. At the
// page's end, where a short last part can't scroll up that far, the part linked to (if its top is in sight) or
// the last.
import { clearance, h } from "../lib/dom";
import { choices, hashId, viewHref, VALUES, watch, type View } from "../state";

const TABS: Record<View, [text: string, title: string]> = {
  instrument: ["Instrument", "The instrument itself: what to know, its keys, how to read the diagrams"],
  fingerings: ["Fingerings", "Every note in full: its staff, its fingerings, drawn and in words, and what they're for"],
  overview: ["Overview", "Every note's standard fingering, small: a register at a glance"],
};
export const viewName = (view: View) => TABS[view][0];

// A link followed in the page, unless it's being opened elsewhere (a new tab or window: the link's own doing).
export const inPage = (e: MouseEvent) => !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button);

export function tabs(root: HTMLElement, go: (view: View) => void) {
  const links = VALUES.view.map((view) => h("a", { title: TABS[view][1], dataset: { view }, onclick: (e) => {
    if (!inPage(e)) return;
    e.preventDefault();
    go(view);
  } }, TABS[view][0]));
  root.replaceChildren(...links);
  watch(["instrument", "view", "coverage"], () => {
    for (const a of links) {
      a.href = viewHref(a.dataset.view as View);
      if (a.dataset.view === choices.view) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    }
  });
}

// The parts' links, made again for each view (parts()); current(): the part being read.
export function parts(root: HTMLElement) {
  let ids: string[] = [], queued = false, current = "";
  const mark = () => {
    queued = false;
    const top = clearance();
    const sections = ids.map((id) => document.getElementById(id)).filter((e): e is HTMLElement => !!e);
    current = sections.filter((s) => s.getBoundingClientRect().top <= top + 1).at(-1)?.id ?? "";
    if (sections.length && scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 1) {
      const linked = sections.find((s) => { const t = s.getBoundingClientRect().top; return s.id === hashId() && t >= top - 1 && t < innerHeight; });
      current = (linked ?? sections.at(-1)!).id;
    }
    for (const a of root.querySelectorAll("a")) {
      if (a.hash === `#${current}`) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    }
    const marked = root.querySelector<HTMLElement>("[aria-current]"); // (kept in sight where the links scroll sideways: a phone)
    if (marked && root.scrollWidth > root.clientWidth) root.scrollLeft = marked.offsetLeft - (root.clientWidth - marked.offsetWidth) / 2;
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(mark); } };
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue);
  addEventListener("hashchange", queue);
  return {
    show(list: { id: string; text: string }[]) {
      ids = list.map((p) => p.id);
      root.replaceChildren(...list.map((p) => h("a", { href: `#${p.id}` }, p.text)));
      queue();
    },
    current: () => current,
  };
}
