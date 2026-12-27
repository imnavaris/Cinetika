# Cinetika

Nodal kinetic typography studio. Single-page ES module web application with offline PWA support.

## Run Locally

```sh
python3 servidor.py        # default port 8000
python3 servidor.py 8080   # custom port
```

Open `http://127.0.0.1:8000/` (or the selected port).

## Architecture

- **50 Operators across 6 Families** (`src/grafos.js`, `src/engine/evaluate.js`): Generators (`GEN`), Geometry (`GEO`), Modifiers (`MOD`), Compositors (`COMP`), Expressions/Signals (`EXPR`), and Outputs (`OUT`).
- **150+ Curated Presets** (`src/editor/presets.js`): 3+ presets per operator with validated parameter bounds.
- **24 Reference Templates** (`src/editor/examples.js`): Ready-to-inspect compositions rendered in the animated gallery (`src/ui/gallery.js`).
- **100+ Interactive Tutorials** (`src/editor/tutorial.js`): 2 step-by-step guided tracks per operator with target highlighting and automatic overlap avoidance.
- **Consolidated Styling** (`app.css` + `styles/`): 5 focused CSS modules (`tokens.css`, `layout.css`, `components.css`, `graph-time.css`, `dialogs.css`) with 5 studio themes (`Orbit`, `Patch`, `Carbon`, `Studio`, `Swiss`) and bundled local WOFF2 fonts (`fonts/`).
- **Exports & Projection** (`src/media/`): PNG (`1×`/`2×`/`3×`), JPEG, WebP, SVG (with optional path outlines), GIF (median-cut + LZW), WebM/MP4 (when supported by browser codecs), CSV, portable JSON, and secondary projection window sync.
- **Offline PWA** (`pwa/sw.js`): Service worker precaching the app shell, all `src/**/*.js` modules, all `styles/*.css` sheets, and core assets.

## Verification

```sh
npm run check         # Prettier format check + syntax check + node --test suite
npm test              # Run all unit tests in test/*.test.js
npm run test:editor   # Run zero-dependency headless browser QA via obscura serve + CDP
```

`npm run test:editor` (`qa/editor.mjs`) spawns `servidor.py` and `obscura serve` on ephemeral ports (or attaches to `CDP_URL` / `APP_URL`), verifies boot & playback, layout & design compliance across desktop/compact/mobile viewports and modals, preferences & project persistence across reload, all 50 operators & 150 presets, all 100 interactive tutorials, exports & `benchmark(3000, 60)`, and writes screenshots + `metrics.json` to `QA_CAPTURES_DIR` (defaults to `$TMPDIR/cinetika-captures`).
