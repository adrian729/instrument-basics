"""Surface finishes for the Yamaha brass models, exported as native glTF variants."""

from copy import deepcopy
import numpy as np


EXTENSION = "KHR_materials_variants"
SILVER_MODELS = {"piccolo-trumpet", "mellophone", "euphonium"}
BODY = {"brass", "lining", "bell interior", "rose brass", "gold brass"}
LACQUER_FITTINGS = {
    "trumpet": {
        "Tapered leadpipe": "lacquered gold brass",
        "Right little finger hook": "nickel",
        "Left thumb saddle": "nickel",
        "Left ring finger ring": "nickel",
        "Main tuning bow stay": "nickel",
        "Main stay upper flange": "nickel",
        "Main stay lower flange": "nickel",
        "Third slide travel stop screw": "nickel",
    },
    "flugelhorn": {"Removable tuning shank": "lacquered gold brass"},
    "mellophone": {
        f"Valve {i} {part}": "nickel" for i in (1, 2, 3) for part in ("top cap", "button")
    },
    "euphonium": {"Leadpipe": "warm brass"},
}
LEADPIPE_JOINT = {
    "mellophone": "Main slide ferrule 606 651",
    "tenor-horn": "Leadpipe and main tuning slide collar 1",
}
EUPHONIUM_SLIDES = {"First valve slide", "Second valve slide", "Third valve slide"}


def lacquer_surface(instrument, name, material):
    # On the YEP-621 the long receiver and its lip are lacquered yellow.
    # The silver mouthpiece starts at the insertion seam beyond that lip.
    if instrument == "euphonium" and (
        name in {"Bell branch ferrule 1", "Bell branch ferrule 2",
                 "Bell branch ferrule 3", "Upper transfer ferrule", "Lower transfer ferrule"}
        or name.startswith("Fourth slide sleeve ")
        or any(name.startswith(slide + " ferrule ") for slide in EUPHONIUM_SLIDES)
    ):
        return "nickel"
    return LACQUER_FITTINGS.get(instrument, {}).get(name, material)


def tube_sections(instrument, part, parts, faces):
    """Split a continuous tube's index range at the ferrules hiding the material seams."""
    if instrument in LEADPIPE_JOINT and part.name == "Leadpipe and main tuning slide":
        joints = [LEADPIPE_JOINT[instrument]]
        metals = ["lacquered gold brass", "brass"]
    elif instrument == "euphonium" and part.name in EUPHONIUM_SLIDES:
        joints = [f"{part.name} ferrule {i}" for i in (1, 3, 4, 2)]
        metals = ["brass", "nickel", "brass", "nickel", "brass"]
    else:
        return None

    centers = part.rings.mean(axis=1)
    first_vertex = faces.min(axis=1)
    cuts = [0]
    for joint in joints:
        foot = parts[joint].rings.mean(axis=(0, 1))
        ring = np.linalg.norm(centers - foot, axis=1).argmin()
        beyond = first_vertex >= ring * part.rings.shape[1]
        cut = int(np.flatnonzero(beyond)[0])
        if cut <= cuts[-1] or not np.all(beyond[cut:]):
            raise ValueError(f"{part.name}: index order at {joint}")
        cuts.append(cut)
    cuts.append(len(faces))
    return [(lo * 3, (hi - lo) * 3, int(faces[lo:hi].min()), int(faces[lo:hi].max()), metal)
            for lo, hi, metal in zip(cuts, cuts[1:], metals)]


def add_variants(tree, instrument, palette, sections):
    # The first variant is also the base material used by ordinary glTF readers.
    silver_first = instrument in SILVER_MODELS
    labels = ["Lacquered brass", "Silver plate"]
    if instrument == "piccolo-trumpet":
        labels[0] += " (preview)"
    if silver_first:
        labels.reverse()
    tree.setdefault("extensionsUsed", []).append(EXTENSION)
    tree.setdefault("extensions", {})[EXTENSION] = {"variants": [{"name": s} for s in labels]}
    materials = tree["materials"]
    cache = {}

    def finish(base, role):
        if role is None:
            return base
        if (base, role) not in cache:
            material = deepcopy(materials[base])
            rgb, metallic, roughness = palette[role]
            material["pbrMetallicRoughness"].update(
                baseColorFactor=[c / 255 for c in rgb] + [1],
                metallicFactor=metallic, roughnessFactor=roughness,
            )
            material["name"] = role
            cache[base, role] = len(materials)
            materials.append(material)
        return cache[base, role]

    # model-viewer reuses a loaded material when switching back to a finish.
    # A vertex-colored mesh needs a different shader from a plain mesh, even
    # when both have the same brass. Keep separate material indices for them.
    plain_bases = {
        p["material"] for mesh in tree["meshes"] for p in mesh["primitives"]
        if "COLOR_0" not in p["attributes"]
    }
    shaded_bases = {}
    for mesh in tree["meshes"]:
        name = mesh["name"]
        primitive, = mesh["primitives"]
        base = primitive["material"]
        original = materials[base]["name"]
        if original not in BODY:
            continue
        if base in plain_bases and "COLOR_0" in primitive["attributes"]:
            if base not in shaded_bases:
                shaded_bases[base] = len(materials)
                materials.append({**materials[base], "name": original + " (shaded)"})
            base = shaded_bases[base]
        pieces = []
        for offset, count, low, high, role in sections.get(name, [
            (0, None, None, None, lacquer_surface(instrument, name, original))
        ]):
            piece = primitive.copy()
            if count is not None:
                # The vertex attributes (including AO) and index buffer remain shared.
                accessors = tree["accessors"]
                index = accessors[primitive["indices"]].copy()
                width = {5121: 1, 5123: 2, 5125: 4}[index["componentType"]]
                index.update(byteOffset=index.get("byteOffset", 0) + offset * width,
                             count=count, min=[low], max=[high])
                piece["indices"] = len(accessors)
                accessors.append(index)
            lacquer = finish(base, role if silver_first or role != original else None)
            silver = finish(base, None if silver_first else "silver plate")
            choices = [silver, lacquer] if silver_first else [lacquer, silver]
            piece["material"] = choices[0]
            piece.setdefault("extensions", {})[EXTENSION] = {
                "mappings": [{"material": material, "variants": [i]} for i, material in enumerate(choices)]
            }
            pieces.append(piece)
        mesh["primitives"] = pieces
