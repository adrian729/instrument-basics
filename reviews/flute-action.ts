// Rigid, spring-returned hinges and unilateral bearing contacts. Inputs are
// finger touches on meshes. This module has no fingering or pitch table.
import { Mesh, MeshStandardMaterial, Object3D, SphereGeometry, Vector3 } from "three";

type Point = [number, number, number];
type Joint = {
  node: Object3D;
  axis: Vector3;
  travel: number;
  fraction: number;
};
type Touch = { id: string; label: string; section: string };
type Witness = { mesh: Object3D; point: Vector3 };
type Contact = {
  driver: Witness;
  face: Witness;
  normal: Vector3;
  tipRadius: number;
  faceRadius: number;
  follower: Joint;
  finger?: Joint;
};
type Seat = {
  id: string;
  label: string;
  ring: boolean;
  pad: Witness[];
  rim: Witness[];
};

function witness(mesh: Object3D, xyz: Point): Witness {
  return { mesh, point: new Vector3(...xyz) };
}
function world(site: Witness): Vector3 {
  return site.mesh.localToWorld(site.point.clone());
}
function turn(joint: Joint, fraction: number) {
  joint.node.quaternion.setFromAxisAngle(joint.axis, fraction * joint.travel);
  joint.fraction = fraction;
}
function separation(contact: Contact) {
  const offset = contact.face.mesh
    .worldToLocal(world(contact.driver))
    .sub(contact.face.point);
  const height = offset.dot(contact.normal);
  // The thumb and body steels cross. Its rounded tip slides across a finite
  // cork face as each steel turns. A miss cannot drive the receiving key.
  const lateral = offset.addScaledVector(contact.normal, -height);
  if (lateral.lengthSq() > contact.faceRadius ** 2) return Infinity;
  return height - contact.tipRadius;
}

export class FluteAction {
  readonly touches = new Map<string, { touch: Touch; mesh: Object3D }>();
  private readonly joints = new Map<Object3D, Joint>();
  private readonly contacts: Contact[] = [];
  private readonly seats: Seat[] = [];
  private readonly fingers = new Map<string, { joint: Joint; patch: Mesh }>();
  private showPatches = true;

  constructor(model: Object3D) {
    const parts = new Map<string, Object3D>();
    const seats = new Map<string, Witness[]>();
    model.traverse((node) => {
      const data = node.userData;
      if (data.hinge) {
        this.joints.set(node, {
          node,
          axis: new Vector3(...(data.hinge.axis as Point)),
          travel: data.hinge.travel,
          fraction: 0,
        });
      }
      if (data.touch && data.fingerPad)
        this.touches.set(data.touch.id, { touch: data.touch, mesh: node });
      parts.set(data.name ?? node.name, node);
      for (const seat of data.seat ?? [])
        seats.set(
          seat.id,
          seat.points.map((p: Point) => witness(node, p)),
        );
    });
    model.traverse((node) => {
      for (const push of node.userData.pushes ?? []) {
        const receiver = parts.get(push.to);
        const face = receiver?.userData.bearingFace?.find(
          (f: { from: string }) => f.from === (node.userData.name ?? node.name),
        );
        const follower = receiver && this.bearing(receiver);
        if (face && receiver && follower)
          this.contacts.push({
            driver: witness(node, push.point),
            face: witness(receiver, face.point),
            normal: new Vector3(...(face.normal as Point)),
            tipRadius: push.radius,
            faceRadius: face.radius,
            follower,
          });
      }
      for (const pad of node.userData.padSeat ?? []) {
        const rim = seats.get(pad.id);
        if (!rim) throw new Error("Missing tone-hole rim for " + pad.id);
        this.seats.push({
          id: pad.id,
          label: pad.label,
          ring: pad.ring,
          pad: pad.points.map((p: Point) => witness(node, p)),
          rim,
        });
      }
    });

    // Each fingertip approaches its playing surface from outside. Its pressure
    // moves a separate frame, never the metal hinge. A reached face then picks
    // up its key through the same contact solver as the regulating corks.
    const sole = new SphereGeometry(1, 32, 24);
    const vertices = sole.attributes.position;
    for (let i = 0; i < vertices.count; i++) {
      if (vertices.getZ(i) < 0) vertices.setZ(i, 0);
    }
    sole.computeVertexNormals();
    const material = new MeshStandardMaterial({
      color: 0x328e77, roughness: .76, transparent: true, opacity: .63, depthWrite: false,
    });
    for (const [id, { mesh }] of this.touches) {
      const key = this.bearing(mesh)!;
      const frame = new Object3D();
      frame.position.copy(key.node.position);
      key.node.parent!.add(frame);
      const joint = { ...key, node: frame, fraction: 0 };
      const pad = mesh.userData.fingerPad;
      const normal = new Vector3().fromArray(pad.normal);
      const center = new Vector3().fromArray(pad.center);
      const patch = new Mesh(sole, material);
      // The mesh coordinates in the GLB are instrument-relative, while the
      // independent finger frame is relative to the axis of the key.
      patch.position.copy(frame.worldToLocal(mesh.localToWorld(center.clone())));
      patch.quaternion.setFromAxisAngle(new Vector3(1, 0, 0), -Math.atan2(normal.y, normal.z));
      patch.scale.set(pad.radii[0], pad.radii[1], .0035);
      patch.name = "Finger contact " + id;
      patch.visible = false;
      patch.raycast = () => {}; // Keep the metal beneath the contact clickable.
      frame.add(patch);
      this.fingers.set(id, { joint, patch });
      for (const site of pad.contacts as { part: string; point: Point }[]) {
        const metal = parts.get(site.part);
        const follower = metal && this.bearing(metal);
        if (!metal || !follower) continue;
        const face = witness(metal, site.point);
        const delta = mesh.worldToLocal(world(face)).sub(center);
        const across = new Vector3().crossVectors(normal, new Vector3(1, 0, 0));
        if ((delta.x / pad.radii[0]) ** 2 + (delta.dot(across) / pad.radii[1]) ** 2 > 1)
          throw new Error("Unreachable finger contact on " + site.part);
        const onSole = delta.addScaledVector(normal, -delta.dot(normal)).add(center);
        this.contacts.push({
          driver: { mesh: frame, point: frame.worldToLocal(mesh.localToWorld(onSole)) },
          face, normal, faceRadius: .0015, tipRadius: 0, follower, finger: joint,
        });
      }
    }
  }

  private bearing(mesh: Object3D): Joint | undefined {
    for (let p: Object3D | null = mesh; p; p = p.parent) {
      const joint = this.joints.get(p);
      if (joint) return joint;
    }
  }

  pose(fingers: ReadonlyMap<string, number>) {
    for (const joint of this.joints.values()) turn(joint, 0);
    const drivers = new Map<Joint, number>();
    for (const [id, { joint, patch }] of this.fingers) {
      const amount = Math.min(1, Math.max(0, fingers.get(id) ?? 0));
      turn(joint, 0);
      patch.visible = this.showPatches && amount > 0;
      if (amount > 0) drivers.set(joint, amount);
    }
    // Trace the sweep even for an instant chart change. A tip can otherwise
    // jump entirely past the edge of its cork between the two supplied poses.
    for (let step = 1; drivers.size && step <= 8; step++) {
      for (const [joint, amount] of drivers) turn(joint, (amount * step) / 8);
      this.takeUpContacts();
    }
  }

  showFingerContacts(visible: boolean) {
    this.showPatches = visible;
    for (const { joint, patch } of this.fingers.values())
      patch.visible = visible && joint.fraction > 0;
  }

  private takeUpContacts() {
    // A cushion can push but cannot pull. Find the first rotation that
    // separates the actual two faces, capped at the follower's pad/stop.
    for (let pass = 0; pass <= this.contacts.length; pass++) {
      let moved = false;
      for (const contact of this.contacts) {
        if (contact.finger?.fraction === 0) continue;
        const joint = contact.follower;
        if (joint.fraction === 1 || separation(contact) >= -1e-8) continue;
        let lo = joint.fraction,
          hi = 1;
        turn(joint, 1);
        if (separation(contact) > 1e-8) {
          for (let i = 0; i < 17; i++) {
            const mid = (lo + hi) / 2;
            turn(joint, mid);
            if (separation(contact) < 0) lo = mid;
            else hi = mid;
          }
          turn(joint, hi);
        }
        moved = true;
      }
      if (!moved) break;
    }
  }

  inspect() {
    // A pad seats only if the annulus meets the chimney around its rim.
    const closed: string[] = [],
      open: string[] = [];
    for (const seat of this.seats) {
      const gap = Math.max(
        ...seat.pad.map((p, i) => world(p).distanceTo(world(seat.rim[i]))),
      );
      (gap < 0.00004 ? closed : open).push(seat.label);
    }
    const moving = [...this.joints.values()]
      .filter((j) => j.fraction > 0.002)
      .map((j) => j.node.userData.name ?? j.node.name);
    return { closed, open, moving };
  }
}
