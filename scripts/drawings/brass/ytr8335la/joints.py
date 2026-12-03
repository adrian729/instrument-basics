"""Close-up geometry for the fixed, soldered junctions on the rotatable model."""

from dataclasses import replace
import numpy as np
from scipy.spatial.transform import Rotation
from geometry import ring_normals, unit


def receiver_wall(receiver, landing):
    """Use the receiving tube's local centreline, radius and taper at the joint."""
    rings = receiver.rings
    centers = rings.mean(axis=1)
    radii = np.linalg.norm(rings[:, 0] - centers, axis=1)
    spans = np.diff(centers, axis=0)
    lengths = np.linalg.norm(spans, axis=1)
    tangents = unit(spans)
    along = np.clip(np.sum((landing - centers[:-1]) * tangents, axis=1), 0, lengths)
    distance = np.linalg.norm(
        centers[:-1] + along[:, None] * tangents - landing, axis=1
    )
    distance[lengths < 0.01] = np.inf
    index = np.argmin(distance)
    origin, axis = centers[index], tangents[index]
    slope = (radii[index + 1] - radii[index]) / lengths[index]

    def wall(points):
        offset = points - origin
        h = offset @ axis
        radial = offset - h[..., None] * axis
        height = np.linalg.norm(radial, axis=-1) - (radii[index] + slope * h)
        normal = unit(unit(radial) - slope * axis)
        return height / np.hypot(1, slope), normal

    return wall


def turn_into_casing(branch, casing):
    """Turn an offset knuckle into its port before the silver-soldered joint."""
    centers = branch.mean(axis=1)
    at = casing.rings[0].mean(axis=0)
    axis = unit(casing.rings[-1].mean(axis=0) - at)
    # The long receiver remains straight where the matching slide enters it.
    # The last few millimetres of tubing turn towards the piston.
    dest = at + axis * ((centers[-1] - at) @ axis)
    lengths = np.r_[0, np.cumsum(np.linalg.norm(np.diff(centers, axis=0), axis=1))]
    reach = min(45, lengths[-1])
    u = np.clip(1 - (lengths[-1] - lengths) / reach, 0, 1)
    # A quadratic approach keeps the entering leg tangent at the start of the bend.
    curved = centers + (u * u)[:, None] * (dest - centers[-1])
    before, after = (
        unit(np.gradient(centers, axis=0)),
        unit(np.gradient(curved, axis=0)),
    )
    cross = np.cross(before, after)
    angles = np.arctan2(np.linalg.norm(cross, axis=1), np.sum(before * after, axis=1))
    rotation = Rotation.from_rotvec(unit(cross) * angles[:, None]).as_matrix()
    return curved[:, None, :] + np.einsum(
        "rij,rkj->rki", rotation, branch - centers[:, None, :]
    )


def solder(branch, receiver, fillet):
    """Cope a branch's last ring to its receiver and round the solder into both walls.

    At each longitude the solder radius is tangent to the two tube surfaces.
    The saddle follows the compound intersection even on an offset or curved knuckle.
    """
    wall = receiver_wall(receiver, branch[-1].mean(axis=0))
    # A flat cut can terminate outside the receiving wall on one side. Continue
    # those generators beneath the wall before finding their intersection.
    center = branch[-1].mean(axis=0)
    height, normal = wall(center)
    if np.any(wall(branch[-1])[0] > -fillet):
        radial_span = np.linalg.norm(branch[-1] - center, axis=1).max()
        travel = max(2 * fillet, height + radial_span + 2 * fillet)
        branch = np.concatenate((branch, branch[-1:] - travel * normal))

    around = np.roll(branch, -1, axis=1) - np.roll(branch, 1, axis=1)
    normals = unit(np.cross(around, np.gradient(branch, axis=0)))
    # Trace the centre of a rolling fillet along the offset branch until it
    # reaches the equally offset receiving wall.
    offset = branch + fillet * normals
    heights = wall(offset)[0] - fillet
    # Only the approach from this end belongs to this junction. A long tube
    # may already pass behind the same casing much farther along its length.
    exterior = np.flatnonzero(np.all(heights > 0, axis=1))
    if not len(exterior) or np.any(heights[-1] > 0):
        raise ValueError(f"Could not seat the complete rim on {receiver.name}")
    start = exterior[-1]
    end = start + np.argmax(heights[start:] <= 0, axis=0)
    j = np.arange(branch.shape[1])
    a, b = offset[end - 1, j], offset[end, j]
    lo, hi = np.zeros(len(j)), np.ones(len(j))
    for _ in range(24):
        mid = (lo + hi) / 2
        shell = a + mid[:, None] * (b - a)
        outside = wall(shell)[0] > fillet
        lo, hi = np.where(outside, mid, lo), np.where(outside, hi, mid)
    at = end - 1 + mid
    stem_n = unit(
        (1 - mid[:, None]) * normals[end - 1, j] + mid[:, None] * normals[end, j]
    )
    _, toe_n = wall(shell)
    # Keep the original sweep up to the saddle, retaining its original bend.
    transition = []
    for t in np.linspace(0, 1, end.max() - start + 3)[1:-1]:
        h = start + t * (at - start)
        k = h.astype(int)
        f = (h - k)[:, None]
        transition.append((1 - f) * branch[k, j] + f * branch[k + 1, j])
    fillet_normals = np.array(
        [unit((1 - t) * stem_n + t * toe_n) for t in np.linspace(0, 1, 12)]
    )
    roundover = shell - fillet * fillet_normals
    toe = roundover[-1]
    tangent = unit(stem_n - np.sum(stem_n * toe_n, axis=1)[:, None] * toe_n)
    # The hidden return overlaps the real tessellated wall all the way around.
    # A short tangent run at the toe carries its reflection onto the receiver.
    rings = np.concatenate(
        (
            branch[: start + 1],
            transition,
            roundover,
            [toe + 0.24 * tangent - 0.018 * toe_n, toe + 0.52 * tangent - 0.25 * toe_n],
        )
    )
    # Use the rolling surface's tangent normals here. At this scale an
    # averaged triangle normal can show a dotted line on polished brass.
    return rings, np.concatenate((fillet_normals, [toe_n, toe_n]))


def fit_joint(result, name, start=None, end=None, radius=1.2):
    rings = result[name].rings
    if start is not None:
        reverse, first_normals = solder(rings[::-1, ::-1], result[start], radius)
        rings = reverse[::-1, ::-1]
    if end is not None:
        rings, last_normals = solder(rings, result[end], radius)
    normals = ring_normals(rings).reshape(rings.shape)
    if start is not None:
        normals[: len(first_normals)] = first_normals[::-1, ::-1]
    if end is not None:
        normals[-len(last_normals) :] = last_normals
    result[name] = replace(
        result[name], rings=rings, vertex_normals=normals.reshape(-1, 3)
    )


def finish_joints(parts):
    """Fit the assembly in depth while keeping the studio illustration's outlines."""
    result = parts.copy()

    def fit(name, start=None, end=None, radius=1.2):
        fit_joint(result, name, start, end, radius)

    for i in (1, 2):
        # The air passages are drawn seamless from the narrow central tube
        # through the solder fillets. A parallel cut at each end of a flared
        # sleeve would leave an extra raised shoulder on the front and back.
        name = f"{i} to {i + 1} port"
        rings = parts[name].rings
        centers = rings.mean(axis=1)[:, None, :]
        radial = rings - centers
        result[name] = replace(
            parts[name],
            rings=centers + unit(radial) * np.linalg.norm(radial, axis=2).min(),
        )
        for kind in ("port", "upper stay", "lower stay"):
            fit(
                f"{i} to {i + 1} {kind}",
                f"Valve {i} casing",
                f"Valve {i + 1} casing",
                radius=1.65 if kind == "port" else 0.85,
            )
    for i in (1, 3):
        for leg in ("upper", "lower"):
            name = f"Slide {i} {leg} casing joint"
            if i == 3:
                result[name] = replace(
                    parts[name],
                    rings=turn_into_casing(parts[name].rings, parts["Valve 3 casing"]),
                )
            fit(name, end=f"Valve {i} casing")
    fit("Main inlet elbow into third valve", end="Valve 3 casing")
    bell, bore = "Bell tail, return bow and flare", "Bell bore through return"
    # Both walls follow the turn, including the hidden end of the bore.
    rings = turn_into_casing(parts[bell].rings[::-1], parts["Valve 1 casing"])[::-1]
    result[bell] = replace(parts[bell], rings=rings)
    result[bore] = replace(
        parts[bore], rings=turn_into_casing(parts[bore].rings, parts["Valve 1 casing"])
    )
    fit(bell, start="Valve 1 casing")
    for x in (884.5, 921.5):
        fit(
            f"Third slide stay {x}",
            "Slide 3 upper sleeve",
            "Slide 3 lower sleeve",
            0.75,
        )
    fit(
        "First slide to bell tail stay",
        "Slide 1 lower sleeve",
        "Bell tail, return bow and flare",
        0.8,
    )
    for name in ("Receiver", "Tuning"):
        fit(
            name + " bell brace",
            "Tapered leadpipe",
            "Bell tail, return bow and flare",
            0.75,
        )
    # The receiver and its lip are turned sockets. Return their end faces to
    # the inserted shank and leadpipe; leave the detachable mouthpiece free.
    for name, front, back in [
        ("Mouthpiece receiver", 11.7, 13.13),
        ("Receiver lip", 11.7, None),
    ]:
        rings = parts[name].rings.copy()
        for row, r in [(0, front), (-1, back)]:
            if r is not None:
                center = rings[row].mean(axis=0)
                rings[row] = center + r * unit(rings[row] - center)
        result[name] = replace(parts[name], rings=rings)
    return result
