# The world in one day — 3 December 2026

[![License](https://img.shields.io/github/license/mfnakmal/news-image-20261203)](LICENSE)
[![Repository size](https://img.shields.io/github/repo-size/mfnakmal/news-image-20261203)](https://github.com/mfnakmal/news-image-20261203)
[![Last commit](https://img.shields.io/github/last-commit/mfnakmal/news-image-20261203)](https://github.com/mfnakmal/news-image-20261203/commits)

Three live repository badges are declared above; their remote responses were not fetched in the offline build session.

A deterministic, entirely code-drawn editorial page: 34 sourced stories across 13 coverage areas. Three lead scenes, ten illustrated cards, eighteen brief items, three exclusive numerical stories and eleven date comparisons. Earlier events are explicitly dated. Drawings are illustrations, not photographs.

Run with Node 22. No installation, network, fonts or external runtime dependencies:

```sh
MAKEFUN_OUTPUT_DIR=./output node main.ts
```

`entry.png` is validated as a 1024 × 1024 PNG smaller than one MiB before writing. `layout-audit.json` records all text bounds for local review. Rendering uses a handmade inline 5×7 alphabet, raster primitives, two-times antialiasing and a standard-library PNG encoder. No clock or randomness is used.

Facts, source references and event/report dates: [build/stories.md](build/stories.md). Some coordinator-supplied facts have named institutions but no source URL; the ledger discloses this rather than inventing citations.

Local verification, after two independent runs:

```sh
node build/verify.mjs output-a/entry.png output-b/entry.png
```

This checks signatures, dimensions, size, PNG chunk CRCs, decompressed scanlines and byte-identical hashes. Published judge results are not available locally.
