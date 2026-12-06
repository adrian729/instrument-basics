export const catalog = await fetch(new URL("./catalog.json", import.meta.url)).then(response => {
  if (!response.ok) throw new Error("Could not load the drawing catalogue");
  return response.json();
});

export const reference = id => "../instruments/assets/" + id + "-revised.svg";
export const lineDrawing = id => "./" + id + "-ink.svg";

export function treatmentControls(params, render) {
  const modes = [...document.querySelectorAll('input[name="treatment"]')];
  const tone = document.querySelector("#tone");
  const initial = modes.find(input => input.value === params.get("drawing"));
  if (initial) initial.checked = true;
  if (/^\d{1,3}$/.test(params.get("tone") ?? "")) tone.value = params.get("tone");

  function update() {
    const mode = modes.find(input => input.checked).value;
    const overlay = mode === "overlay";
    document.querySelector("#tone-control").hidden = !overlay;
    tone.nextElementSibling.value = tone.value + "%";
    const state = new URLSearchParams({drawing: mode});
    if (overlay) state.set("tone", tone.value);
    render(state, overlay ? Number(tone.value) / 100 : 0);
  }
  for (const input of [...modes, tone]) input.addEventListener("input", update);
  update();
  return update;
}
