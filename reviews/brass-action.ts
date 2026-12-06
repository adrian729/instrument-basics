// Movable assemblies and stroke vectors are authored in the GLB in instrument coordinates.
// Water-key animation runs on their children, so a lifted pad follows its own slide.
import { BufferAttribute, Mesh, Object3D, Vector3 } from "three";

type Motion = { input: string; travel: [number, number, number] };
const z = new Vector3(0, 0, 1);
const vector = (coords: number[]) => new Vector3().fromArray(coords);
const bearing = (to: Vector3, from: Vector3) => Math.atan2(to.y - from.y, to.x - from.x);

function rotateAt(group: Object3D, pivot: Vector3, angle: number, destination = pivot) {
  group.quaternion.setFromAxisAngle(z, angle);
  group.position.copy(pivot).applyQuaternion(group.quaternion).negate().add(destination);
}

// Wind the trigger spring from its stationary mounting leg to its bearing on the lever.
function triggerSpring(group: Object3D, pivot: Vector3, sides: number, winding: [number, number]) {
  const mesh = group.children[0] as Mesh;
  mesh.geometry = mesh.geometry.clone();
  const attributes = ["position", "normal"].map(name => {
    const attr = mesh.geometry.getAttribute(name) as BufferAttribute;
    return { attr, rest: Float32Array.from(attr.array), center: name === "position" ? pivot : new Vector3() };
  });
  let previous = 0;
  return (angle: number) => {
    if (angle === previous) return;
    previous = angle;
    for (const { attr, rest, center } of attributes) {
      for (let row = winding[0]; row * sides < attr.count; row++) {
        const turn = angle * Math.min(1, (row - winding[0]) / (winding[1] - winding[0]));
        const c = Math.cos(turn), s = Math.sin(turn);
        for (let i = row * sides; i < Math.min(attr.count, (row + 1) * sides); i++) {
          const x = rest[3*i] - center.x, y = rest[3*i+1] - center.y;
          attr.setXY(i, center.x + c*x - s*y, center.y + s*x + c*y);
        }
      }
      attr.needsUpdate = true;
    }
  };
}

export class BrassAction {
  readonly inputs = new Map<string, {group: Object3D; travel: Vector3}>();
  private springs: {mesh: Mesh; valve: string}[] = [];
  private driveTrigger?: (travel: Vector3) => void;

  constructor(root: Object3D) {
    let lever: Object3D | undefined, rod: Object3D | undefined;
    let wind: ((angle: number) => void) | undefined;
    root.traverse(group => {
      const action = group.userData.brassAction;
      if (!action) return;
      if (action.input) {
        const motion = action as Motion;
        this.inputs.set(motion.input, {group, travel: vector(motion.travel)});
      } else if (action.lever) lever = group;
      else if (action.link) rod = group;
      else if (action.triggerSpring) wind = triggerSpring(group, vector(action.pivot), action.sides, action.winding);
      else if (action.spring) this.springs.push({mesh: group.children[0] as Mesh, valve: "v"+action.spring});
    });
    if (lever && rod) {
      const arm = lever, link = rod;
      const {pivot, upper, lower} = arm.userData.brassAction;
      const p = vector(pivot), a = vector(upper), b = vector(lower);
      const planar = (v: Vector3) => new Vector3(v.x, v.y, 0);
      const radius = planar(a.clone().sub(p)), crank = radius.length();
      const length = planar(a.clone().sub(b)).length();
      const hand = Math.sign(planar(b.clone().sub(p)).cross(radius).z);
      this.driveTrigger = travel => {
        const end = b.clone().add(travel);
        const d = planar(end.clone().sub(p)).length();
        // Intersection of a circle about the fixed spindle and a circle about the slide pin.
        const cos = (d*d + crank*crank - length*length) / (2*d*crank);
        const angle = bearing(end,p) + hand * Math.acos(Math.max(-1, Math.min(1, cos))) - bearing(a,p);
        const turn = Math.atan2(Math.sin(angle), Math.cos(angle));
        rotateAt(arm, p, turn);
        const top = a.clone().sub(p).applyQuaternion(arm.quaternion).add(p);
        rotateAt(link, a, bearing(end,top) - bearing(b,a), top);
        wind?.(turn);
      };
    }
  }

  pose(pressure: Map<string, number>) {
    for (const [id, {group, travel}] of this.inputs) {
      group.position.copy(travel).multiplyScalar(pressure.get(id) ?? 0);
      if (id === "s3") this.driveTrigger?.(group.position);
    }
    for (const {mesh, valve} of this.springs)
      mesh.morphTargetInfluences![0] = pressure.get(valve) ?? 0;
  }
}

export function brassTouch(object?: Object3D) {
  for (let node = object; node; node = node.parent ?? undefined) {
    if (typeof node.userData.brassTouch === "string") return node.userData.brassTouch as string;
  }
}
