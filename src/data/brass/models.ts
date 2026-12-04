// Each guide identifies the specific instrument used for its shared drawing and model.
const models = {
  trumpet: { name: "B♭ trumpet", make: "Yamaha YTR-8335LA", description: "Rotate the model to follow the tubing around the three valves." },
  "piccolo-trumpet": { name: "piccolo trumpet", make: "Yamaha YTR-9835", description: "The B♭ leadpipe is fitted. Rotate the model to follow the four valve slides." },
  cornet: { name: "B♭ cornet", make: "Yamaha YCR-6330II", description: "Follow the leadpipe around the front bow and back through the main tuning slide. Rotate the cornet to see where the slide enters the third valve." },
  mellophone: { name: "F marching mellophone", make: "Yamaha YMP-204MS", description: "Look underneath to see the braces that support the tubing. The short second-valve slide points towards the player, and the longer third slide folds back on itself." },
  "tenor-horn": { name: "E♭ tenor horn", make: "Yamaha YAH-203", description: "Rotate the horn to see the first-valve slide behind the main tuning slide and the two water keys below their bows." },
  "baritone-horn": { name: "B♭ baritone horn", make: "Yamaha YBH-301", description: "Follow the tubing from the valve bank through the front tuning bow and the two progressively wider returns to the bell." },
};

export function brassModel(id?: string | null) {
  if (!id || !Object.hasOwn(models, id)) return;
  const key = id as keyof typeof models;
  return { ...models[key], id: key, url: "./reviews/trumpet-model.html" + (key === "trumpet" ? "" : "?instrument=" + key) };
}
