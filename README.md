# Cinetika

Editor tipográfico cinético nodal. App de una sola página.

## Correr

```sh
python3 servidor.py        # puerto 8000 por defecto
python3 servidor.py 8080   # o el puerto que quieras
```

Abrí http://localhost:8000/ (o el puerto que elegiste).

## Estructura

- `index.html` — estructura.
- `app.css` — estilos.
- `app.js` — la app: UI, render, audio, grafo.
- `src/` — módulos puros (matemáticas, ruido, expresiones, geometría, GIF/LZW, grafo, color, exportación).
- `pwa/sw.js` — service worker.
- `servidor.py` — servidor local.
- `test/` — suites `node:test`, una por módulo. Correr: `node --test test/`.
- `old/index.html` — la versión anterior en un solo archivo.
- `docs/` — documentos de diseño.