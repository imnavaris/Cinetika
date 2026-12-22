# Index

| Path | What it is |
|---|---|
| `index.html` | Markup: solo estructura, sin CSS ni JS inline. |
| `app.css` | Estilos de la app. |
| `app.js` | La app: UI, render, audio, grafo. Importa `src/`. |
| `src/primitivas.js` | clamp, lerp, mod, T, R, bayer. |
| `src/ruido.js` | rng, hash, noise, fbm. |
| `src/expresiones.js` | Expression parser: compile, funcs, ops. |
| `src/geometria.js` | spline, PathSet, Field2D, contours, geometry, wave, ease. |
| `src/gif.js` | GIF encoder with median-cut quantizer and LZW. |
| `src/grafos.js` | Node graph registry, ports, schemas, layout. |
| `src/color.js` | hex conversion. |
| `src/exportacion.js` | CSV export. |
| `fonts/` | Fuentes locales (woff2 + fonts.css), sin CDN. |
| `icon.svg` | Ícono de la PWA. |
| `manifest.webmanifest` | Manifest de la PWA. |
| `pwa/sw.js` | Service worker: shell precacheado, runtime cache. |
| `servidor.py` | Server local con `Service-Worker-Allowed` (offline). |
| `test/` | node:test suites, one per module. |
| `old/index.html` | Pre-modularization single-file version. |
| `docs/` | Design documents. |
| `README.md` | What this is and how to run it. |