# Modularización del Editor Tipográfico Nodal — diseño

Fecha: 2026-12-21
Estado: aprobado e implementado — 2026-12-21. Tests en verde (46/46), smoke verificado con loader ESM real.

## Intent

El Editor Tipográfico Nodal vive en un solo `index.html` (174 líneas, 160KB) con todo el
script inline. La lógica pura (parser de expresiones, ruido, geometría, contornos, LZW,
grafo) es testeable pero hoy no lo es: no se puede verificar sin browser. Se extrae a
módulos ES bajo `src/`, se testean con `node:test`, y el HTML los importa. Motivo del
operator: preparar la app para ser una web app eventually.

## Objetivos

- `src/` con los módulos puros como fuente canónica.
- Tests en `test/` con `node:test`, cero dependencias npm.
- El HTML importa los módulos; la app corre servida (`python3 -m http.server`).
- Los módulos corren en Node sin DOM (tests sin browser).

## Fuera de alcance

- NO aplicar hallazgos del audit (explícito del operator).
- NO extraer lógica impura: `generate`, `modify`, `physics`, `onPath`, `evaluate`,
  `run`, `width`, `paper`, toda la UI. Siguen inline.
- NO bundler ni build step.
- NO packaging de web app (eso es el futuro).

## Restricciones

- Cero dependencias npm. Test runner: `node --test`.
- Nombres en español (idioma de la app y del operator).
- `file://` deja de funcionar: los módulos ES exigen servidor. El operator lo aceptó
  al elegir imports nativos pensando en web app.

## Módulos

```
src/primitivas.js    clamp, lerp, mod, T, R, bayer
src/ruido.js         rng, hash, noise, fbm                 → primitivas
src/expresiones.js   compile, funcs, ops, vars, exprCache  → ruido, primitivas
src/geometria.js     spline, simplify, PathSet, Field2D,
                     contours, geometry, wave, ease        → primitivas, ruido
src/gif.js           Gif                                    → primitivas
src/grafos.js        types, names, ports, schemas, registry,
                     portNames, def, idx, portId, inputIndex,
                     outType, fits, ordenar, defaults, range,
                     label, fam, colors                   → (datos puros)
src/color.js         hex
src/exportacion.js   csv                                    → color
```

Reglas de los módulos:

- Sin DOM, sin globals del HTML. Dependencias solo por `import` entre módulos.
- `Gif.frame(c)` recibe el canvas por parámetro y llama `c.getContext('2d')` (el helper
  `ctx` del HTML no se importa; el módulo se define solo).
- `ordenar(nodes, edges)` es la versión pura de `order()`: recibe listas, no globales.
  El HTML queda con un wrapper de una línea.
- `csv(g)` recibe el GlyphSet por parámetro. `hex(g,i,s)` es puro y vive en `color.js`.
- `grafos.js` exporta datos (types/names/ports/schemas/registry) y lógica pura sobre
  esos datos. `colors`/`fam` (strings CSS) también salen de ahí.

## Rewire del HTML

- El `<script type="module">` inline empieza con un bloque `import { ... } from
  './src/<módulo>.js'` con todos los nombres que usa inline.
- Se borran del script inline las declaraciones extraídas (una por módulo).
- El resto del script inline no cambia.
- La app se sirve desde la carpeta del proyecto: `python3 -m http.server 8000` y abrir
  `http://localhost:8000/`.

## Tests

```
test/ruido.test.js         determinismo por semilla, rango 0..1, fbm octavas
test/expresiones.test.js   precedencia (1+2*3=7), unarios, ternario, funciones,
                           errores con posición, cache 512, vars
test/geometria.test.js     spline abierta/cerrada, simplify, PathSet longitud con
                           closed, Field2D sampleBilinear/distance, contours círculo
                           (paths dentro de bounds), wave/ease
test/gif.test.js           estructura GIF (header, LSD, app ext, GCE, frames,
                           trailer), round-trip LZW con decodificador estándar,
                           multiframe, dither off. La API de Gif NO cambia:
                           el test fabrica un canvas falso
                           `{width, height, getContext: () => ({getImageData})}`
                           con sus propios datos de píxeles.
test/grafos.test.js        registry 36/36/36, portId sufijo 'B' en duplicados,
                           fits matrix, ordenar topo + rechazo de ciclos,
                           defaults/range/label
test/exportacion.test.js   csv header + quoting + filas
test/color.test.js         hex round-trip
```

Correr: `node --test test/` desde la carpeta del proyecto.

## Lo que decide el builder

- Orden de imports entre módulos (evitar ciclos).
- Lista exacta de nombres en el bloque `import` del HTML.
- Si algún helper trivial (`uid`) conviene igual a `primitivas.js`.

## Verificación

- `node --test test/` en verde.
- Smoke: abrir la app servida, cargar ejemplo 0, reproducir, exportar PNG.