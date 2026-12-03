// The model depicts the B-flat representative named here on every guide sharing its drawing.
const models = {
  trumpet: { name: "B♭ trumpet", make: "Yamaha YTR-8335LA", description: "Rotate the model to follow the tubing around the three valves." },
  "piccolo-trumpet": { name: "piccolo trumpet", make: "Yamaha YTR-9835", description: "The B♭ leadpipe is fitted. Rotate the model to follow the four valve slides." },
  cornet: { name: "B♭ cornet", make: "Yamaha YCR-6330II", description: "Follow the leadpipe around the front bow and back through the main tuning slide. Rotate the cornet to see where the slide enters the third valve." },
};

export function brassModel(id?: string | null) {
  if (!id || !Object.hasOwn(models, id)) return;
  const key = id as keyof typeof models;
  return { ...models[key], id: key, url: "./reviews/trumpet-model.html" + (key === "trumpet" ? "" : "?instrument=" + key) };
}
