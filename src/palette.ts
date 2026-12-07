// The palette's review page (palette.html, at /palette, linked from nowhere): the palette as the stylesheet has
// it (src/styles.css): its shades (--shades, a list of lightnesses) in the grey, in a warm grey, and in each of its
// colours (Wada's combination 176, which the site doesn't use for now, and Glacuous Blue, which it does), and on each
// what's written on it (--text-on: for each shade, the shade its text is in).
import "./styles.css";

const style = getComputedStyle(document.documentElement);
const list = (token: string) => style.getPropertyValue(token).trim().split(/\s+/).map(Number);
const shades = list("--shades");
const textOn = list("--text-on");

function element(tag: string, text: string, className = "") {
  const made = document.createElement(tag);
  made.textContent = text;
  if (className) made.className = className;
  return made;
}

/** A colour's row: a square for each shade (the row's chroma and hue at the shade's lightness), the row's name
    at its right. On a square, its lightness and its text's, written in that text's shade of the same colour. */
function ramp(name: string, chroma: string, hue: string) {
  const row = element("section", "", "ramp");
  const squares = row.appendChild(document.createElement("ol"));
  shades.forEach((l, i) => {
    const text = textOn[i];
    const square = squares.appendChild(document.createElement("li"));
    square.append(element("b", String(l)), element("span", `text ${text}`));
    square.style.background = `oklch(${l} ${chroma} ${hue})`;
    square.style.color = `oklch(${text} ${chroma} ${hue})`;
  });
  const heading = element("h2", name);
  heading.append(" ", element("code", `oklch(L ${chroma} ${hue})`));
  row.append(heading);
  return row;
}

document.querySelector(".palette")!.append(ramp("Grays", "0", "0"), ramp("Warm gray", "0.012", "54.26"), ...["blue", "pink", "shell", "glacuous-blue"].map(name => {
  const [chroma, hue] = style.getPropertyValue(`--${name}`).trim().split(/\s+/);
  return ramp(name === "glacuous-blue" ? "Glacuous Blue" : name[0].toUpperCase() + name.slice(1), chroma, hue);
}));
