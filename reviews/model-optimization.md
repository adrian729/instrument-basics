# Playable 3D models · optimization report

The ten playable models together went from **198.11 MB to 94.17 MB**, a saving of **103.95 MB (52.5%)**. All **8,326,053 triangles**, **1,524 meshes** and **1,597 scene nodes** are retained. The change reduces download size and index storage. Frame rate and time to first interaction were not measured.

## Per instrument

File sizes below are in MiB (1,048,576 bytes). Triangle counts refer to the triangles stored in each GLB, including parts that only appear when a mechanism opens.

| Instrument | Original | Optimized | Smaller by | Triangles in both | Meshes in both | Nodes in both |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| B♭ trumpet | 9.08 | 4.59 | 49.5% | 443,266 | 122 | 127 |
| Piccolo trumpet | 9.58 | 4.80 | 49.9% | 469,248 | 116 | 120 |
| B♭ cornet | 12.57 | 6.23 | 50.5% | 587,748 | 121 | 126 |
| B♭ flugelhorn | 23.83 | 11.29 | 52.6% | 1,057,519 | 151 | 161 |
| F marching mellophone | 20.18 | 9.62 | 52.3% | 879,654 | 111 | 115 |
| E♭ tenor horn | 22.66 | 10.64 | 53.1% | 986,492 | 95 | 98 |
| B♭ baritone horn | 26.36 | 11.94 | 54.7% | 1,158,300 | 100 | 103 |
| B♭ euphonium | 31.57 | 14.87 | 52.9% | 1,419,532 | 116 | 120 |
| Concert flute | 21.94 | 10.34 | 52.9% | 902,744 | 283 | 301 |
| Piccolo flute | 11.15 | 5.50 | 50.7% | 421,550 | 309 | 326 |
| **Total** | **188.94** | **89.80** | **52.5%** | **8,326,053** | **1,524** | **1,597** |

The GLBs total 198,114,340 bytes before and 94,167,344 bytes after packing. The optimized viewer also loads a shared, locally hosted **29,360-byte decoder**. With each GLB compressed separately using gzip level 6, the two sets total **94.94 MB and 52.98 MB**, a **44.2%** reduction before the decoder. Actual transfer sizes depend on the host’s HTTP settings.

## What changed

The build encodes mesh buffers with lossless meshopt compression. Positions, normals, textures, morph targets and animation keyframes retain their source values. Where every index in a buffer fits in 16 bits, the packer stores that buffer in 16 bits, saving **21,429,834 bytes** of decoded index data across the ten assets. It retains 32-bit indices wherever they are required. The source GLBs in the workshop remain editable. The packed downloads use the standard glTF extension and require a compatible reader. [Khronos extension specification](https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Vendor/EXT_meshopt_compression/README.md) · [model-viewer decoder configuration](https://modelviewer.dev/examples/loading/)

The packer reopens every generated GLB, decompresses every buffer view and compares it with the source. It checks every triangle corner in order, widens narrowed indices for comparison, and compares the complete scene metadata after accounting for the storage layout. That covers hinge and slide names, material assignments, alternate finishes, springs, hidden tubing and animation tracks. A mismatch fails the build.

## Visual and mechanical review

The browser audit compared **268 pairs of mechanical states** and **198 pairs of rendered frames** across all ten models. Every frame pair had **zero differing RGBA pixels** in Chrome on the review machine. The audit moved every exposed control individually through half travel, full travel and release, then exercised controls together. It compared each node’s transform, visibility and morph weights and the flugelhorn trigger spring’s deformed geometry. The camera checks included the back, underside and close views of the moving mechanisms.

Each instrument’s normal **Notes** tab also pressed and released a playable fingering. On the B♭ trumpet, low written C♯ engaged all three valves and extended the third-valve slide. The comparison includes close views of the newly exposed inner tubes and the water keys with their slides extended. The report describes equivalence to the original models on the sampled views and poses. It does not measure total GPU memory, playback latency or frame rate across devices.

## Reproduce the comparison

- Run `pnpm dev --port 5187` in the experiment worktree and open `/reviews/model-comparison.html`. Choose an instrument, rotate either model, toggle a key or slide, and adjust **Travel**. **Compare pixels** measures the two rendered canvases at the current view.
- With that server running, `node scripts/models/review.mjs http://localhost:5187/` repeats the mechanism and pixel checks. Append instrument IDs such as `trumpet flute` for a smaller selection. The audit uses local Chrome through Playwright.
- `pnpm build` produces the standard site with the packed files at their existing URLs. `pnpm build --mode model-review` also includes the comparison page, original GLBs and size table. Both builds serve the same optimized models.

The comparison baseline is commit `0515b5e` on main.
