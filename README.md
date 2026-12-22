# Cinetika

Node-based kinetic typography editor. Single-page app, no build step, no
dependencies.

## Run

```sh
python3 -m http.server 8000
```

Open http://localhost:8000/. The ES modules require a server; `file://` does
not work. Fonts are local (no CDN); the service worker caches the shell for
offline use.

## Layout

- `index.html` — the app: shell, UI logic, and the inline module script that
  imports from `src/`.
- `src/` — pure modules (math, noise, expressions, geometry, GIF/LZW, graph,
  color, export). No DOM, no globals.
- `test/` — node:test suites, one per module. Run: `node --test test/`.
- `old/index.html` — the pre-modularization single-file version, kept as
  reference.
- `docs/` — design documents.

## Code

Code, tests and user-facing messages are in Spanish. Docs are in English.