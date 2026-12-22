# Auditoría de render y rendimiento — app.js

Fecha: 2026-12-22 · Alcance: `app.js` (5891 líneas, leído completo), `index.html`, `src/geometria.js`, `src/color.js`.
Solo lectura: no se editó ningún archivo del proyecto.

Contexto general del pipeline (para referenciar hallazgos):

- `tick()` (app.js:5729) es el único `requestAnimationFrame`; hace early-return cuando `!playing && !dirty` — correcto.
- `run()` (app.js:1455) evalúa el grafo por nodos sucios; `render()` (app.js:3016) repinta `#sheet`, `overlay()` y rota 2 miniaturas por frame.
- `layer()` (app.js:1259) ya reutiliza canvases offscreen por nodo (`c[k]`) — patrón bueno que conviene extender (hallazgo 5).
- `metrics`, `tiles`, `c.history`, `undo` tienen caps — sin fugas crecientes graves (sección 3).

---

## 1. Hallazgos rankeados

### R1. `graph()` reconstruye TODO el DOM del grafo en cada clic de selección — DOM thrash severo
- **Dónde**: `selectNode()` app.js:2504-2515 llama `bars(); catalog(); inspect(); graph(); overlay()`. `graph()` (app.js:2667-2690) serializa `html('#nodes', …)` con todos los nodos (cada uno con `<canvas>` 130×88, puertos, flags), luego `wires()` (app.js:2692-2700, innerHTML de todas las conexiones) y `minis(true)` (app.js:2739-2781, repinta TODAS las miniaturas).
- **Síntoma**: cualquier clic en un nodo destruye y re-crea el DOM entero del grafo + repinta N miniaturas. Con grafos grandes y selección frecuente (incluida la del usuario vía V/P/F, doble clic, `act('sel:')`), el costo por clic es O(N nodos × DOM completo).
- **Causa raíz**: no hay renderizado incremental; se usa innerHTML total como único mecanismo.
- **Fix**: separar cambios estructurales (añadir/eliminar nodo: reconstruir) de cambios de selección (solo `classList.toggle('sel')` en el nodo viejo/nuevo y en `#wires` los paths afectados; miniaturas solo si `c.error` cambió). Costo/beneficio: refactor medio, mayor ganancia percibida de toda la lista.

### R2. Arrastrar un nodo re-serializa TODOS los cables por pointermove — 60 Hz de innerHTML
- **Dónde**: `graphEl.onpointerdown` (app.js:3090-3212); el `gesture` move llama `wires()` (app.js:3179) en cada movimiento; `wires()` (app.js:2692-2700) hace `html('#wires', …)` con el path de cada conexión. Idem arrastre de cable nuevo (app.js:3156-3160, `wires(tmp)` con temp path).
- **Síntoma**: mover un nodo = reconstrucción completa del SVG de cables + reconstrucción de path strings (bez) 60 veces/segundo.
- **Fix**: en el move, actualizar solo el atributo `d` de los `<path data-edge>` cuyo extremo es el nodo arrastrado (`path.setAttribute('d', bez(…))`); el `tmp` como un único `<path>` fijo fuera del innerHTML. Costo/beneficio: refactor pequeño, ganancia grande e inmediata.

### R3. `changed()` → `sync('FULL_STATE')` clona el proyecto entero por cada input event
- **Dónde**: `changed()` app.js:1926-1936 llama `sync('FULL_STATE')`; `sync` (app.js:4442-4460) hace `postMessage({type, payload: {projectJson: project, …}})` — la estructura se structured-clonea internamente por el canal. Se dispara desde `setParam` (app.js:2472) en cada `oninput` de sliders, desde MIDI CC (app.js:4150) y desde cualquier edición.
- **Síntoma**: arrastrar un slider o rotar un knob MIDI hace structuredClone del proyecto completo + broadcast por cada evento (decenas/segundo). Nota: el guardado ya está debounced (1500 ms, app.js:1932) pero el sync NO lo está.
- **Fix**: debounce/rAF-throttle de `sync('FULL_STATE')` (~50 ms), y para cambios de parámetro puntual enviar `PARAM_PATCH` en vez de estado completo. Costo/beneficio: pequeño, ganancia medible durante scrubbing.

### R4. Post-proceso id 32: `getImageData` + `slice()` de ~5.8 MB por frame
- **Dónde**: app.js:1428-1452 (`evaluate`, id 32): `q.getImageData(0,0,W,H)` y `orig = v.slice()` dentro de la rama de aberración/dithering; loop por `W*H` píxeles (1080×1350 = 1.46 M) con dos `clamp` por píxel.
- **Síntoma**: cuando este nodo es dinámico (id 32 está en la lista `dynamic`, app.js:1467), cada frame reserva y copia ~5.8 MB y hace round-trip GPU→CPU→GPU. Presión de GC fuerte.
- **Fix**: buffer scratch `Uint8ClampedArray` reutilizado (asignar una vez por tamaño), leer `orig` con `v.slice()` evitado usando doble buffer; idealmente mover dither/aberración a shader (fragment shader en canvas WebGL) si el volumen justifica. Costo/beneficio: fix del buffer es trivial y elimina la asignación; el shader es la optimización completa.

### R5. `overlay()` reasigna `over.width` cada render — realocación del backing store
- **Dónde**: `overlay()` app.js:2939-2941: `over.width = w * dpr; over.height = h * dpr;` sin guard. `overlay()` corre cada frame vía `render()` (app.js:3037).
- **Síntoma**: asignar width (incluso el mismo valor) resetea el canvas y fuerza realocación del buffer en GPU cada frame.
- **Fix**: `if (over.width !== w * dpr) { over.width = w * dpr; … }`. Costo/beneficio: 2 líneas, ganancia inmediata. Este es el ejemplo de "offscreen canvas reuse" pendiente.

### R6. `drawGlyphs`: 3-4 asignaciones de string por glifo, 24k glifos × 60 fps
- **Dónde**: `drawGlyphs` app.js:1124-1161: `fontStr(...)` (concatenación de template string, línea 1137), `hex(g,i)` y `hex(g,i,'s')` (app.js:1150, 1154; `src/color.js:1-9` construye array + map + join por llamada), `g.char(i)` = `String.fromCodePoint` (app.js:1155).
- **Síntoma**: con 24 000 glifos a 60 fps son ~200k strings/segundo → presión de GC y stutter; `q.save/restore/transform` por glifo agrava.
- **Fix**: (a) caché de color: `Map` clave `r<<16|g<<8|b` → string (mismo patrón que `metrics`); (b) cuantizar tamaño a 0.5 px y cachear la font string `(fontIdx, peso, tamaño)`; (c) reemplazar `save/restore` + `translate/rotate/transform` por `q.setTransform(...)` (evita stack de pila por glifo); (d) precargar `charCodes` a un array de strings por código. Costo/beneficio: refactor medio, gran ganancia en escenas densas (el benchmark propio `runSmokeTests`/`benchmark` en app.js:5770+ lo medirá).

### R7. `dataPanel()`: spread de 65 536 elementos y `filter()` por actualización
- **Dónde**: app.js:2857-2861: `Math.min(...d)`, `Math.max(...d)`, `d.filter(x => x > umbral).length` sobre `Float32Array` de 65 536; tabla de 200 filas reconstruida por innerHTML cada 220 ms (app.js:3043-3045).
- **Síntoma**: spread de 65k argumentos está en el límite del stack de V8 (riesgo de `RangeError` con campos mayores) y `filter` asigna otro array de 65k; todo cada 220 ms con el panel abierto.
- **Fix**: una sola pasada con loop que acumule min/max/contador; throttle a 500 ms o generar las 200 filas solo al abrir. Costo/beneficio: pequeño, elimina riesgo de crash.

### R8. `run()` es O(N·E) y clona params por nodo por frame — menor
- **Dónde**: `run()` app.js:1464 `ins = edges().filter(e => e.toNode === n.id)` por nodo; `resolve()` (app.js:750-763) hace `{...n.params}` + `Object.entries(n.links)` + `cache.get` por nodo cada frame.
- **Síntoma**: irrelevante con <50 nodos; medible en grafos grandes o fps alto.
- **Fix**: construir un índice `Map<nodeId, edges[]>` una vez por frame en `run()`. Costo/beneficio: bajo, ganancia solo para grafos grandes.

### R9. `field()` (nodo 4) recalcula UV por celda e invalida el bitmap por frame
- **Dónde**: `field()` app.js:569-645: `i % 256` y `floor(i / 256)` dentro del loop de 65 536 celdas; `f.sdf = null; f.pic = null` (app.js:643-644) fuerzan a `paint()` (app.js:1243-1252) a regenerar el ImageData de 256² con `forEach` cada frame.
- **Síntoma**: nodo de campo con `velocidad > 0` es el hot path de animación: switch+fbm por celda + 65 536 iteraciones de forEach extra.
- **Fix**: pre-calcular arrays `u`/`v` una vez por `Field2D`; en `paint()` mantener un ImageData persistente por campo y escribirlo in-place. Costo/beneficio: pequeño, ganancia directa en escenas animadas de campo.

### R10. MIDI CC: `inspect()` + `changed()` por mensaje
- **Dónde**: handler app.js:4116-4151: por cada CC entra, `if (n === sel()) inspect()` (reconstrucción completa del inspector, app.js:2270+) y `changed()` (→ sync FULL_STATE, ver R3).
- **Síntoma**: un knob movido rápido dispara decenas de reconstrucciones del inspector por segundo.
- **Fix**: coalescer con rAF (marca `dirtyInspector = true`, aplicar una vez por frame). Costo/beneficio: pequeño, relevante solo con MIDI activo.

### R11. Menores de DOM por frame
- `render()` escribe `$('#num')`, `$('#dims')`, `$('#error')` y `updateTime()` (3 writes) cada frame (app.js:3040-3056) sin comprobar cambio de valor. Fijar: guardar el último string y escribir solo si difiere. Costo/beneficio: trivial.
- `over.onpointermove` (app.js:3214-3219) escribe `$('#coord')` por movimiento y hace `find(29)||find(26)` (2 scans O(N)) por move. Fijar: cachear los finds en `load()`. Trivial.
- `catalog()` (app.js:2061, 2200-2268) reconstruye toda la lista de operadores por tecla en el buscador. Debounce 100 ms. Trivial.

---

## 2. Ganancias concretas de rendimiento (resumen accionable)

1. **Offscreen canvas reuse**: extender a `overlay()` el patrón que `layer()` ya usa (R5): nunca reasignar width salvo cambio de tamaño.
2. **Redraw incremental del grafo**: selección = toggle de clase; drag = `setAttribute('d')` de 1-3 paths (R1, R2).
3. **Throttle de sync/inspector**: rAF o 50 ms para `sync('FULL_STATE')`, `inspect()` desde MIDI, `dataPanel()` (R3, R7, R10).
4. **Cachear geometría/strings**: color hex (Map), font string (Map cuantizado), U/V del campo (LUT), ImageData del campo persistente (R6, R9).
5. **Buffer scratch** para id 32 (R4).

## 3. Fugas de memoria y listeners — veredicto

Sin fugas crecientes graves detectadas:
- `undo` acotado a 100 clones profundos (app.js:1917-1921) — peso controlado, correcto.
- `c.history` cortado a 300 (app.js:1376); `metrics` a 8192 (app.js:190); `tiles` acotado por tipos.
- `cache` se limpia en `load()`/`history()`/`removeSelected()` (app.js:1989, 1954, 5101).
- `gesture()` (app.js:3059-3080) elimina sus listeners en pointerup/cancel — sin listeners huérfanos.
- Un solo `setInterval` (channelInit, app.js:4512), un solo `ResizeObserver` (app.js:5877), `once:true` en los listeners de init de audio.
- Riesgo menor: `project.midiBindings` (app.js:4122) crece con cada re-asignación `learn`; acotar o deduplicar por (canal, cc, key).

## 4. Lo que está bien y no hay que tocar

- `tick()` con gate `!playing && !dirty` y acumulador de frames (app.js:5729-5752) — correcto.
- `layer()` reutilizando canvases por nodo y doble buffering `c.prev/c.buf` (app.js:1330-1341) — correcto.
- Miniaturas rotando 2 por frame (app.js:2741) y `metrics` LRU — correcto.
- `paint()` cacheando `value.pic` — correcto (salvo la invalidación del hallazgo R9).