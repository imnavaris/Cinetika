# Cinetika

Node-based kinetic typography editor. Single-page app, no build step, no
dependencies.

## Run

```sh
python3 -m http.server 8000
```

Open http://localhost:8000/. The ES modules require a server; `file://` does
not work. Use `python3 servidor.py` for offline support: it sends the
`Service-Worker-Allowed` header so the service worker in `pwa/` can control
the root. With plain `python3 -m http.server` the app works, offline does not.
Fonts are local (no CDN).

## Layout

- `index.html` — markup only: no inline CSS or JS.
- `app.css` — the styles.
- `app.js` — the app: UI, render, audio, graph. Imports `src/`.
- `src/` — pure modules (math, noise, expressions, geometry, GIF/LZW, graph,
  color, export). No DOM, no globals.
- `pwa/` — `sw.js` service worker.
- `servidor.py` — local server with `Service-Worker-Allowed`.
- `test/` — node:test suites, one per module. Run: `node --test test/`.
- `old/index.html` — the pre-modularization single-file version, kept as
  reference.
- `docs/` — design documents.

## Code

Code, tests and user-facing messages are in Spanish. Docs are in English.