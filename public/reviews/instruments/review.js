// Links from the former interactive review used names of instruments and details in the hash.
function followOldLink() {
  const params = new URLSearchParams(location.hash.slice(1));
  const instrument = params.get("instrument");
  if (!instrument) return;
  const link = [...document.querySelectorAll("[data-instrument]")].find(a => a.dataset.instrument === instrument);
  if (!link) return;
  const url = new URL(link.href);
  url.hash = (params.get("detail") || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "");
  location.replace(url.href);
}
followOldLink();
window.addEventListener("hashchange", followOldLink);

// The comparison also opens from disk. Its live fingering guide runs in Vite.
const live = document.querySelector("a.live");
if (live && location.protocol === "file:") {
  live.href = "http://localhost:5174/" + live.search + live.hash;
}
const view = document.querySelector("iframe.model-view");
if (view) {
  // Resolve the large-view link before the frame navigates. A file preview
  // has no compiled viewer beside it, so the local dev server supplies it.
  const link = document.querySelector("#model .credit a");
  const base = location.protocol === "file:" ? "http://localhost:5174/reviews/instruments/" : location.href;
  link.href = new URL(link.getAttribute("href"), base).href;
  view.src = link.href;
}
