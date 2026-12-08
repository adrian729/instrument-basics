// Pack the workshop's GLBs without changing a vertex, triangle corner or named joint.
import assert from "node:assert/strict";
import { MeshoptEncoder } from "meshoptimizer/encoder";
import { MeshoptDecoder } from "meshoptimizer/decoder";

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

function decode(bytes, count, stride, mode) {
  const output = Buffer.alloc(count * stride);
  MeshoptDecoder.decodeGltfBuffer(output, count, stride, bytes, mode);
  return output;
}

// Inspect the serialized output, including shared buffer views and offsets in material variants.
// Layout may differ. The scene, every accessor value and the embedded images must match.
function verify(original, packed, narrowed) {
  const {doc, bin} = readGlb(packed);
  const canonical = structuredClone(doc);
  for (let i = 0; i < doc.bufferViews.length; i++) {
    const view = doc.bufferViews[i], ext = view.extensions?.[EXT];
    const raw = ext ? decode(viewBytes(bin, ext), ext.count, ext.byteStride, ext.mode) : viewBytes(bin, view);
    const before = viewBytes(original.bin, original.doc.bufferViews[i]);
    if (narrowed.has(i)) {
      assert.equal(raw.length * 2, before.length);
      for (let j = 0; j < raw.length; j += 2)
        if (raw.readUInt16LE(j) !== before.readUInt32LE(j * 2)) throw Error("Changed triangle index");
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

export async function packModel(source) {
  await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready]);
  const original = readGlb(source), doc = structuredClone(original.doc);
  assert.ok(doc.buffers.length === 1 && !doc.buffers[0].uri && !doc.extensionsUsed?.includes(EXT));
  const primitives = doc.meshes.flatMap(m => m.primitives);
  const indices = new Set(primitives.map(p => p.indices));
  const users = doc.bufferViews.map(() => []);
  doc.accessors.forEach((a, i) => { if (a.bufferView !== undefined) users[a.bufferView].push(i); });
  const chunks = [], narrowed = new Set();
  let length = 0, fallback = 0, indexSavings = 0;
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
    let encoded;
    if (mode && Number.isInteger(count) && bytes.length > 128) {
      encoded = MeshoptEncoder.encodeGltfBuffer(bytes, count, stride, mode, 0);
      if (mode === "INDICES" && count % 3 === 0) {
        const triangles = MeshoptEncoder.encodeGltfBuffer(bytes, count, stride, "TRIANGLES");
        // The triangle codec can cyclically rotate corners. Accept it only on an exact round trip.
        if (triangles.length < encoded.length && decode(triangles,count,stride,"TRIANGLES").equals(bytes)) {
          mode = "TRIANGLES"; encoded = triangles;
        }
      }
    }
    view.byteLength = bytes.length;
    if (encoded && encoded.length + 128 < bytes.length) {
      view.extensions = {...view.extensions, [EXT]: {buffer: 0, byteOffset: length,
        byteLength: encoded.length, byteStride: stride, count, mode}};
      view.buffer = 1; view.byteOffset = fallback; fallback += align(bytes.length);
      bytes = encoded;
    } else { view.buffer = 0; view.byteOffset = length; }
    chunks.push({offset: length, bytes}); length += align(bytes.length);
  }
  doc.buffers[0].byteLength = length;
  if (fallback) {
    doc.buffers.push({byteLength: fallback, extensions: {[EXT]: {fallback: true}}});
    for (const key of ["extensionsUsed","extensionsRequired"]) (doc[key] ??= []).push(EXT);
  }
  const packed = writeGlb(doc, chunks, length);
  verify(original, packed, narrowed);
  const triangles = primitives.reduce((sum,p) => {
    assert.equal(p.mode ?? 4, 4);
    return sum + doc.accessors[p.indices ?? p.attributes.POSITION].count / 3;
  }, 0);
  return {packed, stats: {original: source.length, optimized: packed.length, triangles,
    meshes: doc.meshes.length, nodes: doc.nodes.length, indexSavings}};
}
