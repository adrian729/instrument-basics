// Pack the workshop GLBs with exact geometry and bounded errors in surface shading.
import assert from "node:assert/strict";
import { MeshoptEncoder } from "meshoptimizer/encoder";
// Use the decoder that model-viewer passes to Three's GLTFLoader.
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";

const EXT = "EXT_meshopt_compression";
const JSON_CHUNK = 0x4e4f534a, BIN_CHUNK = 0x004e4942;
const width = {5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4};
const components = {SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16};
const align = n => Math.ceil(n / 4) * 4;

function readGlb(data) {
  assert.equal(data.toString("ascii", 0, 4), "glTF");
  assert.equal(data.readUInt32LE(4), 2);
  assert.equal(data.readUInt32LE(8), data.length);
  assert.equal(data.readUInt32LE(16), JSON_CHUNK);
  const end = 20 + data.readUInt32LE(12);
  assert.equal(data.readUInt32LE(end + 4), BIN_CHUNK);
  assert.equal(end + 8 + data.readUInt32LE(end), data.length);
  return {doc: JSON.parse(data.toString("utf8", 20, end)), bin: data.subarray(end + 8)};
}

function writeGlb(doc, chunks, binLength) {
  const json = Buffer.from(JSON.stringify(doc, (_, value) => Object.is(value, -0) ? JSON.rawJSON("-0") : value));
  const size = align(json.length), start = 28 + size;
  const data = Buffer.alloc(start + binLength);
  data.write("glTF"); data.writeUInt32LE(2, 4); data.writeUInt32LE(data.length, 8);
  data.writeUInt32LE(size, 12); data.writeUInt32LE(JSON_CHUNK, 16);
  json.copy(data, 20); data.fill(32, 20 + json.length, 20 + size);
  data.writeUInt32LE(binLength, start - 8); data.writeUInt32LE(BIN_CHUNK, start - 4);
  for (const {offset, bytes} of chunks) data.set(bytes, start + offset);
  return data;
}

function viewBytes(bin, view) {
  return bin.subarray(view.byteOffset ?? 0, (view.byteOffset ?? 0) + view.byteLength);
}

function decode(bytes, count, stride, mode, filter) {
  const output = Buffer.alloc(count * stride);
  MeshoptDecoder.decodeGltfBuffer(output, count, stride, bytes, mode, filter);
  return output;
}

// The flugelhorn animates its return spring by writing into its vertex buffers.
// Its rest geometry, every morph target and every stream used for movement stay exact.
function shadingNormals(doc) {
  const deforming = new Set(), normals = new Set(), other = new Set();
  function protect(node) {
    if (node.mesh !== undefined) deforming.add(node.mesh);
    for (const id of node.children ?? []) protect(doc.nodes[id]);
  }
  for (const node of doc.nodes) if (node.extras?.brassAction?.triggerSpring) protect(node);
  for (const [id, mesh] of doc.meshes.entries()) for (const p of mesh.primitives) {
    for (const [semantic, accessor] of Object.entries(p.attributes))
      (semantic === "NORMAL" && !deforming.has(id) ? normals : other).add(accessor);
    for (const target of p.targets ?? []) for (const a of Object.values(target)) other.add(a);
    other.add(p.indices);
  }
  for (const skin of doc.skins ?? []) other.add(skin.inverseBindMatrices);
  for (const clip of doc.animations ?? []) for (const sampler of clip.samplers) {
    other.add(sampler.input); other.add(sampler.output);
  }
  for (const id of other) normals.delete(id);
  return normals;
}

const floats = bytes => new Float32Array(bytes.buffer, bytes.byteOffset, bytes.length / 4);

function extrema(values) {
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (let i=0; i<values.length; i++) {
    const axis = i % 3;
    min[axis] = Math.min(min[axis], values[i]); max[axis] = Math.max(max[axis], values[i]);
  }
  return {min, max};
}

function encode(bytes, stride, mode, normalBits) {
  let best;
  // The codec groups bytes on disk independently of the decoded accessor layout.
  function tryStream(input, step, kind, filter) {
    const count = input.length / step;
    if (!Number.isInteger(count)) return;
    if (kind === "TRIANGLES" && count % 3) return;
    const data = MeshoptEncoder.encodeGltfBuffer(input, count, step, kind, 0);
    if (best && data.length >= best.data.length) return;
    if (kind === "TRIANGLES" && !decode(data,count,step,kind).equals(input)) return;
    best = {data, info: {byteStride: step, count, mode: kind, ...(filter && {filter})}};
  }
  tryStream(bytes, stride, mode);
  if (mode === "INDICES") {
    tryStream(bytes, stride, "TRIANGLES");
    // Swept tubes tend to repeat the same index pattern every triangle pair.
    for (const step of [4,8,12,24]) tryStream(bytes, step, "ATTRIBUTES");
  }
  if (normalBits) {
    const input = MeshoptEncoder.encodeFilterExp(floats(bytes), bytes.length / 12, 12, normalBits, "SharedComponent");
    tryStream(input, 12, "ATTRIBUTES", "EXPONENTIAL");
  }
  return best;
}

// Inspect the serialized output, including shared buffer views and offsets in material variants.
// Check exact data and scene metadata, with a separate bound for filtered shading normals.
function verify(original, packed, narrowed, normalViews) {
  const {doc, bin} = readGlb(packed);
  const canonical = structuredClone(doc);
  for (let i = 0; i < doc.bufferViews.length; i++) {
    const view = doc.bufferViews[i], ext = view.extensions?.[EXT];
    const raw = ext ? decode(viewBytes(bin, ext), ext.count, ext.byteStride, ext.mode, ext.filter) : viewBytes(bin, view);
    const before = viewBytes(original.bin, original.doc.bufferViews[i]);
    if (narrowed.has(i)) {
      assert.equal(raw.length * 2, before.length);
      for (let j = 0; j < raw.length; j += 2)
        if (raw.readUInt16LE(j) !== before.readUInt32LE(j * 2)) throw Error("Changed triangle index");
    } else if (ext?.filter === "EXPONENTIAL") {
      const accessor = normalViews.get(i);
      assert.notEqual(accessor, undefined, "Unexpected approximation outside the shading normals");
      const actual = floats(raw), expected = floats(before);
      assert.equal(actual.length, expected.length);
      for (let j=0; j<actual.length; j++)
        assert.ok(Math.abs(actual[j]-expected[j]) <= 0.000002, "Surface normal exceeded its error budget");
      const bounds = extrema(actual);
      for (const key of ["min","max"]) if (key in canonical.accessors[accessor]) {
        assert.deepEqual(canonical.accessors[accessor][key], bounds[key]);
        canonical.accessors[accessor][key] = original.doc.accessors[accessor][key];
      }
    } else assert.ok(raw.equals(before), "Changed buffer view " + i);
    const v = canonical.bufferViews[i];
    if (ext) { delete v.extensions[EXT]; if (!Object.keys(v.extensions).length) delete v.extensions; }
    for (const key of ["buffer", "byteOffset", "byteLength"]) {
      if (key in original.doc.bufferViews[i]) v[key] = original.doc.bufferViews[i][key];
      else delete v[key];
    }
  }
  for (const a of canonical.accessors) if (narrowed.has(a.bufferView)) {
    assert.equal(a.componentType, 5123);
    a.componentType = 5125;
    if (a.byteOffset) a.byteOffset *= 2;
  }
  canonical.buffers = original.doc.buffers;
  for (const key of ["extensionsUsed","extensionsRequired"]) {
    if (!canonical[key]) continue;
    canonical[key] = canonical[key].filter(name => name !== EXT);
    if (!canonical[key].length && !(key in original.doc)) delete canonical[key];
  }
  assert.deepEqual(canonical, original.doc);
}

export async function packModel(source, {normalBits = 20, sharePayloads = false} = {}) {
  await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready]);
  const original = readGlb(source), doc = structuredClone(original.doc);
  assert.ok(doc.buffers.length === 1 && !doc.buffers[0].uri && !doc.extensionsUsed?.includes(EXT));
  const primitives = doc.meshes.flatMap(m => m.primitives);
  const indices = new Set(primitives.map(p => p.indices));
  const users = doc.bufferViews.map(() => []);
  doc.accessors.forEach((a, i) => { if (a.bufferView !== undefined) users[a.bufferView].push(i); });
  const chunks = [], narrowed = new Set(), normalViews = new Map();
  const offsetsByPayload = new Map();
  const normals = shadingNormals(doc);
  const reservedViews = new Set((doc.images ?? []).map(image => image.bufferView));
  for (const accessor of doc.accessors) if (accessor.sparse) {
    reservedViews.add(accessor.sparse.indices.bufferView);
    reservedViews.add(accessor.sparse.values.bufferView);
  }
  let length = 0, fallback = 0, indexSavings = 0;
  function store(bytes) {
    // Independent views can read the same bytes on disk and keep their own decoded buffers.
    if (sharePayloads) {
      const key = Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength).toString("base64");
      const existing = offsetsByPayload.get(key);
      if (existing !== undefined) return existing;
      offsetsByPayload.set(key, length);
    }
    const offset = length;
    chunks.push({offset, bytes});
    length += align(bytes.length);
    return offset;
  }
  for (const [i, view] of doc.bufferViews.entries()) {
    let bytes = viewBytes(original.bin, view);
    let stride, mode;
    const refs = users[i], a = doc.accessors[refs[0]];
    const isIndex = refs.length && refs.every(id => indices.has(id));
    if (isIndex && !view.byteStride && refs.every(id => doc.accessors[id].componentType === a.componentType)) {
      stride = width[a.componentType];
      if (stride === 4) {
        const originalIndices = new Uint32Array(bytes.buffer, bytes.byteOffset, bytes.length / 4);
        if (originalIndices.every(n => n < 65535)) {
          bytes = Buffer.from(Uint16Array.from(originalIndices).buffer);
          indexSavings += bytes.length;
          narrowed.add(i);
          for (const id of refs) {
            doc.accessors[id].componentType = 5123;
            if (doc.accessors[id].byteOffset) doc.accessors[id].byteOffset /= 2;
          }
          stride = 2;
        }
      }
      if (stride === 2 || stride === 4) mode = "INDICES";
    } else if (a) {
      stride = view.byteStride ?? components[a.type] * width[a.componentType];
      if (stride % 4 === 0 && stride <= 256) mode = "ATTRIBUTES";
    }
    const count = bytes.length / stride;
    const pureNormal = refs.length === 1 && normals.has(refs[0]) && !reservedViews.has(i) &&
      a.componentType === 5126 && a.type === "VEC3" && !a.byteOffset &&
      !a.sparse && count === a.count && stride === 12;
    const encoded = mode && Number.isInteger(count) && bytes.length > 128
      ? encode(bytes, stride, mode, pureNormal ? normalBits : 0) : undefined;
    view.byteLength = bytes.length;
    if (encoded && encoded.data.length + 128 < bytes.length) {
      const {data, info} = encoded;
      if (info.filter) {
        normalViews.set(i,refs[0]);
        const values = floats(decode(data,info.count,info.byteStride,info.mode,info.filter));
        const bounds = extrema(values);
        for (const key of ["min","max"]) if (key in a) a[key] = bounds[key];
      }
      view.extensions = {...view.extensions, [EXT]: {buffer: 0, byteOffset: store(data),
        byteLength: data.length, ...info}};
      view.buffer = 1; view.byteOffset = fallback; fallback += align(bytes.length);
    } else { view.buffer = 0; view.byteOffset = store(bytes); }
  }
  doc.buffers[0].byteLength = length;
  if (fallback) {
    doc.buffers.push({byteLength: fallback, extensions: {[EXT]: {fallback: true}}});
    for (const key of ["extensionsUsed","extensionsRequired"]) (doc[key] ??= []).push(EXT);
  }
  const packed = writeGlb(doc, chunks, length);
  verify(original, packed, narrowed, normalViews);
  const triangles = primitives.reduce((sum,p) => {
    assert.equal(p.mode ?? 4, 4);
    return sum + doc.accessors[p.indices ?? p.attributes.POSITION].count / 3;
  }, 0);
  return {packed, stats: {original: source.length, optimized: packed.length, triangles,
    meshes: doc.meshes.length, nodes: doc.nodes.length, indexSavings}};
}
