# Playable 3D models · optimization report

The ten models totaled **71.30 MB** at `4ac0dd8`, down from **94.17 MB** at the approved checkpoint (`5db2369`) and **198.11 MB** in the originals. This pass saved **22.87 MB (24.3%)** beyond the checkpoint, for a total reduction of **64.0%**.

## Per instrument

These are GLB file sizes in MiB (1,048,576 bytes). Shape, material assignments, embedded textures and playing mechanisms retain their source data. The size gain comes from how mesh connectivity and shading are stored.

| Instrument | Original | Approved checkpoint | Current | Saved since checkpoint | Saved overall |
| --- | ---: | ---: | ---: | ---: | ---: |
| B♭ trumpet | 9.08 | 4.59 | 3.48 | 24.1% | 61.7% |
| Piccolo trumpet | 9.58 | 4.80 | 3.60 | 24.9% | 62.4% |
| B♭ cornet | 12.57 | 6.23 | 4.66 | 25.1% | 62.9% |
| B♭ flugelhorn | 23.83 | 11.29 | 8.39 | 25.7% | 64.8% |
| F marching mellophone | 20.18 | 9.62 | 7.14 | 25.9% | 64.6% |
| E♭ tenor horn | 22.66 | 10.64 | 7.69 | 27.7% | 66.1% |
| B♭ baritone horn | 26.36 | 11.94 | 8.56 | 28.3% | 67.5% |
| B♭ euphonium | 31.57 | 14.87 | 10.84 | 27.1% | 65.7% |
| Concert flute | 21.94 | 10.34 | 8.89 | 14.0% | 59.5% |
| Piccolo flute | 11.15 | 5.50 | 4.75 | 13.7% | 57.4% |
| **Total** | **188.94** | **89.80** | **67.99** | **24.3%** | **64.0%** |

With each GLB independently gzipped at level 6, the totals are **94.94 MB → 52.98 MB → 45.54 MB**. That is a further **14.0%** saving for a host serving gzip. Actual network transfers depend on host settings. These figures exclude the common environment map and the shared 29,360-byte decoder.

## Where the savings came from

- **Mesh connectivity.** The curved tubes contain repeating patterns of triangle indices. The packer tries several group sizes and keeps the smallest encoding whose decoded indices and triangle corner order match the source. With all vertex data retained at full precision, this alone produced **82.43 MB** across the ten models.
- **Reflections.** The directions used to shade metal surfaces account for much of the remaining size. A shared-exponent representation at 20-bit precision brings the total to **71.30 MB**. The build bounds the change in each normal component to 0.000002. It preserves vertex coordinates, bore profiles, rim edges, pivot axes, skinning, morph targets and animation tracks exactly. The flugelhorn’s deforming trigger spring also keeps its exact rest normals. [Khronos compression and filter specification](https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Vendor/EXT_meshopt_compression/README.md)
- **Decoder compatibility.** An alternative bitstream passed the encoder’s own round-trip check but produced an incorrect vertex in the concert flute in Chrome. The selected format passes both a build-time check with the viewer’s decoder and a browser comparison of all mesh index and attribute arrays. A 23-bit shading candidate measured **74.66 MB**. Across 63 trumpet and concert-flute views it reduced the peak color difference from 2/255 to about 1/255. The 20-bit files saved another 3.36 MB and passed the full-catalog appearance checks below.
- **Runtime cost.** The models contain 8,326,053 triangles, 1,524 meshes and 1,597 scene nodes. The first pass saved 21,429,834 bytes of decoded index storage. This pass reduces delivery size further. We did not benchmark frame rate or load time.

## Appearance and movement

The Chrome audit exercised **70 controls** and compared **298 paired mechanism states** across all ten instruments. Local transforms, visibility, morph weights, the deformed trigger spring and return to rest matched. On each real instrument viewer, selecting and releasing a fingering also moved the model. Low written C♯ on the B♭ trumpet pressed all three valves and extended its third-valve slide.

Across **228 paired renders**, including magnified keys and slides, water keys, front and rear surfaces, end-on views, and both brass finishes, every silhouette and opacity value matched. Among **26,466,030 foreground pixel samples**, **99.94%** matched exactly. **199** changed by more than one visible color level. The largest visible RGB-channel difference was **2/255**. These measurements cover the sampled views and poses in Chrome on the review machine.

For transparent edges the audit measures visible color on black and white backdrops. This bounds the difference on solid colors between those extremes. The review fails if any sampled opacity changes, a visible channel changes by more than 2/255, or more than 0.05% of the foreground in a single frame changes by more than 1/255.

## Revised piccolo mounting plates and posts

The revised piccolo has 430,194 triangles and 320 meshes. Its editable GLB is 11,949,816 bytes. The delivery file went from 5,128,324 to **5,045,372 bytes** by storing 38 duplicate payloads once. All 1,114 buffer views read back byte-for-byte identically to the approved model with the revised posts. The two delivery files rendered identically in all 34 paired Chrome captures, and all 13 controls matched across 47 mechanism states.

## Reproduce the review

- Run `pnpm dev --port 5187` from the repository root and open `/reviews/model-comparison.html`. Rotate either model and use the shared controls to move the mechanisms. **Compare pixels** measures the current view at full resolution.
- Run `node scripts/models/review.mjs http://localhost:5187/` to repeat the browser inspection. Append instrument IDs such as `trumpet flute` for a smaller selection. The command uses local Chrome through Playwright.
- `pnpm build` includes the packed models at their existing URLs. `pnpm build --mode model-review` also includes the comparison page, editable GLBs, current size table and this report. The ten-model benchmark above used the editable assets from `0515b5e`.
