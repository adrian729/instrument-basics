// The credit for an instrument's drawings (notations/art/): each traced from a maker's photo on Wikimedia
// Commons, under CC BY-SA 4.0, and so shared under it too. A photo: whose, of what, its file there.
import type { Source } from "./instrument";

type Photo = [owner: string, model: string, file: string];
const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replaceAll(" ", "_"))}`;
const LICENCE = `<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>`;
const and = (list: string[]) => (list.length > 1 ? `${list.slice(0, -1).join(", ")} and ${list.at(-1)}` : list[0]);

// The footer's row for them: the photos by owner, each model a link to its photo.
export function DRAWINGS(...photos: Photo[]): Source {
  const owners = [...new Set(photos.map(([owner]) => owner))].map((owner) => {
    const theirs = photos.filter((p) => p[0] === owner);
    return `${owner}'s photo${theirs.length > 1 ? "s" : ""} of ${and(theirs.map(([, model, file]) => `the <a href="${commons(file)}">${model}</a>`))}`;
  });
  return [photos.length > 1 ? "Drawings" : "Drawing", `Traced by hand from ${owners.join(", and ")}, on Wikimedia Commons under ${LICENCE}; shared under the same licence.`];
}
export const DRAWN = (model: string, file: string) => DRAWINGS(["Yamaha Corporation", model, file]);
