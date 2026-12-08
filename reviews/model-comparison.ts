import { ModelViewerElement } from "./model-loader";
import { $scene } from "@google/model-viewer/lib/model-viewer-base.js";
import { Box3, Vector3 } from "three";
import reportUrl from "./model-optimization.md?url";
import { comparePixels } from "./model-pixels";
import { BrassAction } from "./brass-action";
import { FluteAction } from "./flute-action";
import { brassModel } from "../src/data/brass/models";

type Stats = {original: number; optimized: number; triangles: number; meshes: number; indexSavings: number};
type Rig = BrassAction | FluteAction;
const instrument = document.querySelector<HTMLSelectElement>("#instrument")!;
document.querySelector<HTMLAnchorElement>("#report-file")!.href = reportUrl;
const camera = document.querySelector<HTMLSelectElement>("#camera")!;
const finish = document.querySelector<HTMLSelectElement>("#finish")!;
const travel = document.querySelector<HTMLInputElement>("#travel")!;
const pose = document.querySelector<HTMLFieldSetElement>("#pose")!;
const status = document.querySelector<HTMLElement>("#status")!;
const actions = document.querySelector<HTMLElement>("#actions")!;
const mib = (bytes: number) => (bytes / (1024 ** 2)).toFixed(2) + " MiB";
const reduction = (s: Stats) => (100 * (1 - s.optimized / s.original)).toFixed(1) + "%";
const name = (id: string) => brassModel(id)?.name ?? (id === "flute" ? "Concert flute" : "Piccolo");
const compare = document.querySelector<HTMLButtonElement>("#compare")!;
const result = document.querySelector<HTMLOutputElement>("#pixel-result")!;
let revision = 0;
function invalidate() { revision++; result.value = ""; }
const selected = new Set<string>();
let pair: ModelViewerElement[] = [], rigs: Rig[] = [], stats: Record<string, Stats>;
ModelViewerElement.modelCacheSize = 0;

function applyPose() {
  invalidate();
  const amount = Number(travel.value) / 100;
  const inputs = new Map([...selected].map(id => [id, amount]));
  document.querySelector<HTMLOutputElement>("#amount")!.value = travel.value + "%";
  for (const [i, rig] of rigs.entries()) {
    const viewer = pair[i];
    rig.pose(inputs);
    if (viewer.availableAnimations.includes("Open water keys"))
      viewer.currentTime = selected.has("water") ? (viewer.duration - .0001) * amount : 0;
    viewer[$scene].queueRender();
  }
  for (const b of actions.querySelectorAll("button")) b.ariaPressed = String(selected.has(b.value));
}

function view() {
  invalidate();
  for (const [i, viewer] of pair.entries()) {
    const rig = rigs[i];
    let orbit = "24deg 76deg 98%", target = "auto auto auto";
    if (camera.value === "back") orbit = "174deg 97deg 98%";
    else if (camera.value === "underside") orbit = "-12deg 150deg 94%";
    else if (rig && !["overall","back","underside"].includes(camera.value)) {
      const key = camera.value;
      const part = rig instanceof BrassAction ? rig.inputs.get(key)?.group : rig.touches.get(key)?.mesh;
      if (part) {
        const center = new Box3().setFromObject(part).getCenter(new Vector3());
        viewer[$scene].model.worldToLocal(center);
        target = center.toArray().map(n => n+"m").join(" ");
        orbit = rig instanceof BrassAction ? "25deg 75deg 29%" : "8deg 72deg 17%";
      }
    }
    viewer.cameraTarget = target; viewer.cameraOrbit = orbit;
    viewer.jumpCameraToGoal();
  }
}

function labelFor(id: string) {
  return id === "s1" ? "First-valve slide" : id === "s3" ? "Third-valve slide" : "Valve " + id.slice(1);
}

function bindPose() {
  const rig = rigs[0];
  const controls = rig instanceof BrassAction
    ? [...rig.inputs.keys()].map(id => [id,labelFor(id)])
    : [...rig.touches].map(([id,{touch}]) => [id,touch.label]);
  camera.replaceChildren(new Option("Three-quarter","overall"), new Option("Back","back"), new Option("Underside","underside"));
  for (const [id,label] of controls) camera.add(new Option(label,id));
  if (pair[0].availableAnimations.includes("Open water keys")) controls.push(["water","Water keys"]);
  for (const [id,label] of controls) {
    const b = document.createElement("button");
    b.type = "button"; b.value = id; b.textContent = label;
    b.onclick = () => { if (!selected.delete(id)) selected.add(id); applyPose(); };
    actions.append(b);
  }
  finish.replaceChildren(...pair[0].availableVariants.map(v => new Option(v,v)));
  document.getElementById("finish-field")!.hidden = !finish.options.length;
  pose.disabled = false; camera.disabled = false; compare.disabled = false;
  applyPose(); view();
  status.textContent = "Drag or zoom either model. Use the controls below to move both mechanisms together.";
}

function load() {
  const id = instrument.value, row = stats[id], brass = brassModel(id);
  if (location.hash !== "#report") history.replaceState(null,"","#"+id);
  (document.querySelector("#play-link") as HTMLAnchorElement).href = brass?.url.replace("./reviews/","./") ?? "./"+id+"-model.html";
  selected.clear(); actions.replaceChildren(); camera.replaceChildren(); travel.value = "100";
  invalidate(); compare.disabled = true; pose.disabled = true; camera.disabled = true; document.getElementById("finish-field")!.hidden = true;
  status.textContent = "Loading both models…"; rigs = [];
  const current: ModelViewerElement[] = [];
  pair = current;
  for (const [i, side] of ["before","after"].entries()) {
    const viewer = document.createElement("model-viewer") as ModelViewerElement;
    current.push(viewer);
    viewer.alt = (i ? "Optimized " : "Original ") + name(id);
    viewer.cameraControls = true; viewer.disableTap = true; viewer.interactionPrompt = "none";
    viewer.loading = "eager"; viewer.fieldOfView = "17deg"; viewer.minCameraOrbit = "auto 0deg 1%";
    viewer.exposure = brass ? .94 : .73; viewer.shadowIntensity = brass ? .22 : .12;
    viewer.environmentImage = "./instruments/assets/brass-studio.hdr";
    if (brass) viewer.animationName = "Open water keys";
    viewer.addEventListener("load", () => {
      if (pair !== current) return;
      rigs[i] = brass ? new BrassAction(viewer[$scene].model) : new FluteAction(viewer[$scene].model);
      if (rigs[0] && rigs[1]) bindPose();
    });
    viewer.addEventListener("error", () => { if (pair === current) status.textContent = "Could not load the "+(i ? "optimized" : "original")+" model."; });
    viewer.addEventListener("camera-change", event => {
      if (pair !== current || (event as CustomEvent<{source:string}>).detail.source !== "user-interaction") return;
      const other = pair[1-i];
      if (!other?.loaded) return;
      const {theta,phi,radius} = viewer.getCameraOrbit(), {x,y,z} = viewer.getCameraTarget();
      const orbit = other.getCameraOrbit(), target = other.getCameraTarget();
      const fov = viewer.getFieldOfView();
      // Capturing the canvas also emits a camera event. Ignore it when the two cameras already agree.
      if (Math.max(Math.abs(theta-orbit.theta), Math.abs(phi-orbit.phi), Math.abs(radius-orbit.radius),
        Math.abs(x-target.x), Math.abs(y-target.y), Math.abs(z-target.z), Math.abs(fov-other.getFieldOfView())) < 1e-10) return;
      invalidate();
      other.cameraOrbit = theta+"rad "+phi+"rad "+radius+"m";
      other.cameraTarget = x+"m "+y+"m "+z+"m";
      other.fieldOfView = fov+"deg"; other.jumpCameraToGoal();
    });
    document.getElementById(side)!.replaceChildren(viewer);
    document.getElementById(side+"-size")!.textContent = mib(i ? row.optimized : row.original);
    viewer.src = (i ? "./instruments/assets/" : "./model-originals/")+id+".glb";
  }
}

function tableRow(title: string, s: Stats) {
  const tr = document.createElement("tr"), th = document.createElement("th");
  th.scope = "row"; th.textContent = title; tr.append(th);
  for (const text of [mib(s.original),mib(s.optimized),reduction(s),s.triangles.toLocaleString(),s.meshes.toLocaleString(),mib(s.indexSavings)]) {
    const cell = tr.insertCell(); cell.textContent = text;
  }
  return tr;
}

async function start() {
  const response = await fetch("./model-sizes.json");
  if (!response.ok) throw Error("The model size report could not be loaded.");
  stats = await response.json();
  const total: Stats = {original:0,optimized:0,triangles:0,meshes:0,indexSavings:0};
  for (const [id,s] of Object.entries(stats)) {
    instrument.add(new Option(name(id),id));
    document.querySelector("tbody")!.append(tableRow(name(id),s));
    for (const k of Object.keys(total) as (keyof Stats)[]) total[k] += s[k];
  }
  document.querySelector("tfoot")!.append(tableRow("Total",total));
  document.getElementById("summary")!.textContent = mib(total.original)+" → "+mib(total.optimized)+" across "+instrument.length+" models, a "+reduction(total)+" reduction.";
  instrument.value = Object.hasOwn(stats,location.hash.slice(1)) ? location.hash.slice(1) : "trumpet";
  instrument.onchange = () => { history.replaceState(null,"","#"+instrument.value); load(); }; camera.onchange = view; travel.oninput = applyPose;
  finish.onchange = () => { invalidate(); for (const viewer of pair) viewer.variantName = finish.value; };
  document.getElementById("rest")!.onclick = () => { selected.clear(); applyPose(); };
  compare.onclick = async () => {
    const current = pair;
    compare.disabled = true;
    try {
      // Wait for pending poses, camera changes and material swaps to reach the renderer.
      for (const viewer of current) { await viewer.updateComplete; viewer.jumpCameraToGoal(); }
      await new Promise<void>(r => requestAnimationFrame(() => requestAnimationFrame(() => r())));
      const version = revision, diff = await comparePixels(current);
      if (pair === current && version === revision)
        result.value = diff.changed.toLocaleString()+" differing pixels out of "+(diff.width*diff.height).toLocaleString()+". Maximum channel difference "+diff.peak+"/255.";
    } catch (error) { if (pair === current) result.value = String(error); }
    finally { if (pair === current) compare.disabled = false; }
  };
  load();
}
start().catch(e => {status.textContent = String(e);});
