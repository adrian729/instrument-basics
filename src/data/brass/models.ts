// Each guide identifies the specific instrument used for its shared drawing and model.
const models = {
  trumpet: { name: "B♭ trumpet", make: "Yamaha YTR-8335LA", description: "Rotate the model to follow the tubing around the three valves." },
  "piccolo-trumpet": { name: "piccolo trumpet", make: "Yamaha YTR-9835", description: "The B♭ leadpipe is fitted. Yamaha supplies the YTR-9835 in silver plate. You can also preview it in lacquered brass." },
  cornet: { name: "B♭ cornet", make: "Yamaha YCR-6330II", description: "Follow the leadpipe around the front bow and back through the main tuning slide. Rotate the cornet to see where the slide enters the third valve." },
  flugelhorn: { name: "B♭ flugelhorn", make: "Yamaha YFH-8310Z", description: "Follow the tubing from the adjustable leadpipe through the three pistons. Rotate the model to see the third-slide trigger and lift the three water keys." },
  mellophone: { name: "F marching mellophone", make: "Yamaha YMP-204MS", description: "Look underneath to see the braces that support the tubing. The short second-valve slide points towards the player, and the longer third slide folds back on itself." },
  "tenor-horn": { name: "E♭ tenor horn", make: "Yamaha YAH-203", description: "Rotate the horn to see the first-valve slide behind the main tuning slide and the two water keys below their bows." },
  "baritone-horn": { name: "B♭ baritone horn", make: "Yamaha YBH-301", description: "Follow the tubing from the valve bank through the front tuning bow and the two progressively wider returns to the bell." },
  euphonium: { name: "B♭ euphonium", make: "Yamaha YEP-621S", description: "Rotate the euphonium to follow the side-operated fourth valve and its long slide behind the main tuning bow." },
};

export type BrassModelId = keyof typeof models;
export const brassTransposition: Record<BrassModelId, number> = {
  trumpet: -2, "piccolo-trumpet": 10, cornet: -2, flugelhorn: -2, mellophone: -7,
  "tenor-horn": -9, "baritone-horn": -14, euphonium: -14,
};

export function brassModel(id?: string | null, semitones?: number, slides?: {valve: number}[], system?: string | null) {
  if (!id || !Object.hasOwn(models, id)) return;
  const key = id as keyof typeof models;
  const search = new URLSearchParams();
  const compensating = key === "euphonium" && system?.toLowerCase() === "compensating";
  if (compensating) search.set("system", "compensating");
  if (semitones !== undefined && semitones !== brassTransposition[key]) {
    search.set("transpose", String(semitones));
    search.set("slides", (slides ?? []).map(s => s.valve).join(""));
  }
  if (key !== "trumpet") search.set("instrument", key);
  return { ...models[key], id: key, compensating, url: "./reviews/trumpet-model.html" + (search.size ? "?" + search : "") };
}
