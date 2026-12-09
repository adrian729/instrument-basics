// The bar that stays at the top of the page: the views' tabs (links, so that one can be opened elsewhere), and
// the links to the parts of the view shown (a chart's registers, the Instrument view's sections), the one being
// read marked: the last whose top has gone under what's stuck at the top of the page, else the first. At the
// page's end, where a short last part can't scroll up that far, the part linked to (if its top is in sight) or
// the last.
import { clearance, ends, h } from "../lib/dom";
import { hashId, hasModel, shownView, viewHref, VALUES, watch, type View } from "../state";

const TABS: Record<View, [text: string, title: string]> = {
  instrument: ["Instrument", "The instrument itself: what to know, its keys, how to read the diagrams"],
  fingerings: ["Fingerings", "Every note in full: its staff, its fingerings, drawn and in words, and what they're for"],
  overview: ["Overview", "Every note's standard fingering, small: a register at a glance"],
  model: ["3D model", "The instrument in 3D, to turn around and to finger"],
};
export const viewName = (view: View) => TABS[view][0];

// A link followed in the page, unless it's being opened elsewhere (a new tab or window: the link's own doing).
export const inPage = (e: MouseEvent) => !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button);

export function tabs(root: HTMLElement, go: (view: View) => void) {
  const links = VALUES.view.map((view) => h("a", { title: TABS[view][1], dataset: { view }, onclick: (e) => {
    if (!inPage(e)) return;
    e.preventDefault();
    go(view);
  } }, ...(view === "model" ? [h("span", { className: "tab-full" }, TABS[view][0]), h("span", { className: "tab-short" }, "3D")] : [TABS[view][0]]))); // (the 3D model's, in short for where its name doesn't fit: the styles show one of the two)
  root.replaceChildren(...links);
  watch(["instrument", "view", "coverage"], () => {
    for (const a of links) {
      a.href = viewHref(a.dataset.view as View);
      a.hidden = a.dataset.view === "model" && !hasModel(); // (an instrument without one: no tab for it)
      if (a.dataset.view === shownView()) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    }
  });
}

// The parts' links, made again for each view (parts()); current(): the part being read.
export function parts(root: HTMLElement) {
  let ids: string[] = [], queued = false, current = "", followed = "", release = 0;
  // The pill behind the part being read: one, slid from link to link (in place at once where there was none).
  const pill = h("span", { className: "parts-pill", ariaHidden: "true" });
  ends(root);
  const place = (marked: HTMLElement | null, slide: boolean) => {
    pill.classList.toggle("sliding", slide);
    pill.style.opacity = marked ? "1" : "0";
    if (!marked) return;
    pill.style.width = `${marked.offsetWidth}px`;
    pill.style.height = `${marked.offsetHeight}px`;
    pill.style.transform = `translate(${marked.offsetLeft}px, ${marked.offsetTop}px)`;
  };
  const mark = () => {
    queued = false;
    const top = clearance();
    const sections = ids.map((id) => document.getElementById(id)).filter((e): e is HTMLElement => !!e);
    current = sections.filter((s) => s.getBoundingClientRect().top <= top + 1).at(-1)?.id ?? "";
    if (sections.length && scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 1) {
      const linked = sections.find((s) => { const t = s.getBoundingClientRect().top; return s.id === hashId() && t >= top - 1 && t < innerHeight; });
      current = (linked ?? sections.at(-1)!).id;
    }
    if (followed && ids.includes(followed)) current = followed; // (a link followed: its part, while the page scrolls to it)
    const was = root.querySelector("[aria-current]");
    for (const a of root.querySelectorAll("a")) {
      if (a.hash === `#${current}`) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    }
    const marked = root.querySelector<HTMLElement>("[aria-current]"); // (kept in sight where the links scroll sideways: a phone)
    place(marked, !!was);
    if (marked && root.scrollWidth > root.clientWidth) root.scrollLeft = marked.offsetLeft - (root.clientWidth - marked.offsetWidth) / 2;
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(mark); } };
  // A link followed is the part marked until the page has stopped scrolling to it.
  const unfollow = () => { followed = ""; queue(); };
  root.addEventListener("click", (e) => {
    const a = (e.target as Element).closest("a");
    if (!a) return;
    followed = a.hash.slice(1);
    clearTimeout(release);
    release = window.setTimeout(unfollow, 900);
    queue();
  });
  addEventListener("scroll", () => {
    if (followed) { clearTimeout(release); release = window.setTimeout(unfollow, 160); }
    queue();
  }, { passive: true });
  addEventListener("resize", queue);
  addEventListener("hashchange", queue);
  return {
    show(list: { id: string; text: string }[]) {
      ids = list.map((p) => p.id);
      root.replaceChildren(pill, ...list.map((p) => h("a", { href: `#${p.id}` }, p.text)));
      place(null, false);
      queue();
    },
    current: () => current,
  };
}
