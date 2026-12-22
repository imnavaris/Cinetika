# Plan de fixes priorizado — Cinetika

Fecha: 2026-12-22. Fuentes: `audit-core.md`, `audit-modules.md`, `audit-render.md`, `audit-tests.md`, `audit-ui.md` (todos en este directorio).

**Nota importante:** el árbol de trabajo cambió después de las auditorías (app.js pasó de 5891 a 6015 líneas, `git status` muestra `M app.js`). Varias cosas reportadas ya están arregladas en el working tree — esas se listan en la sección 4 (EXCLUIDOS) con su evidencia. Todas las líneas de esta sección 1 fueron re-verificadas contra el archivo actual. Suite actual: `node --test test/` → 68/68 pass.

Scopes de escritura: `app.js` | `src/` | `test/` | `css+html` (index.html, app.css, pwa/sw.js).

---

## 1. Bugs confirmados abiertos, por severidad

### S1. [ALTO] Exportación transparente produce PNG opaco blanco
- **Reporte:** audit-core B2.
- **File:line:** `app.js:3147-3150` — `if (v instanceof GlyphSet) { q.fillStyle = '#ffffff'; q.fillRect(0, 0, W, H); }` (fill incondicional en `render()`), en conflicto con `app.js:4395` — `transparent = !!$('#trans')?.checked` (solo suprime `paper()`).
- **Fix:** en `render()`, saltar el fill blanco cuando la exportación es transparente: `if (v instanceof GlyphSet && !exportTransparent()) q.fillStyle…`. La bandera `transparent` vive dentro de `doExport`; el flag debe consultarse también en `render()` (leer `$('#trans')?.checked` directamente, igual que hace `doExport`).
- **Scope:** `app.js`.

### S2. [ALTO] `inspect()` crashea con selección desactualizada (fuera de rango)
- **Reporte:** audit-core B3.
- **File:line:** `app.js:2366` — `char: g?.char(j) || ''` dentro de `inspect()`; `GlyphSet.char(i)` hace `String.fromCodePoint(this.charCodes[i])` que lanza `RangeError` con `i >= g.count`.
- **Fix:** dos capas: (a) en `inspect()`, `char: j < g.count ? g.char(j) : ''`; (b) en `GlyphSet.char(i)` devolver `''` si `i` fuera de rango. Limpiar `selection` cuando la fuente de glifos se regenera más pequeña (camino `setParam` de texto / `removeSelected`).
- **Scope:** `app.js`.

### S3. [MEDIO] Tutorial pasos "tinta" y "fijar" inacabables
- **Reporte:** audit-core B4.
- **File:line:** `app.js:5036` — `o = project.charOverrides[selection[0]] || {}` (objeto desechable cuando la clave no existe); acciones `() => (o.color = '#fc3545')` y `() => (o.pinned = true)` mutan el objeto desechado.
- **Fix:** las acciones deben escribir en `project.charOverrides[selection[0]] ??= {}` antes de mutar (mismo patrón que `desplazar`, que ya hace `project.charOverrides[j] = { dx: 60 }`).
- **Scope:** `app.js`.

### S4. [MEDIO] `recordAct('open')` carga proyecto sin validar → sesión irrecuperable
- **Reporte:** audit-core B6 (parcialmente arreglado: `restoreMirror` ya valida en `app.js:5982`; el path de librería no).
- **File:line:** `app.js:3772-3774` — `delete p.thumbnailDataUrl; load(p);` sin `validProject(p)` (que existe en `app.js:3890`).
- **Fix:** antes de `load(p)`: `if (!validProject(p)) { msg('Composición inválida'); return; }`.
- **Scope:** `app.js`.

### S5. [MEDIO] Mirror de localStorage no se actualiza si IDB falla → pérdida del último edit
- **Reporte:** audit-core B5 (B1 parcialmente mitigado: `store()` ahora tiene `try/catch` alrededor del `await`, `app.js:3683-3695`; el gating del mirror sigue).
- **File:line:** `app.js:3705` — `if (ok) mirror(snap);`.
- **Fix:** llamar `mirror(snap)` incondicionalmente (el mapa `mem` no sobrevive reload; el mirror es el único fallback durable).
- **Scope:** `app.js`.

### S6. [MEDIO-BAJO] Service worker: caché runtime catch-all sin revalidación
- **Reporte:** audit-ui S1.
- **File:line:** `pwa/sw.js:26-31` — toda respuesta same-origin `res.ok` se mete en `cinetika-v1` sin límite ni revalidación; respuesta corrupta una vez queda servida offline indefinidamente.
- **Fix:** cachear solo GETs de assets versionados (los 15 paths de `SHELL` + fuentes) o añadir revalidación (`fetch` en segundo plano + `cache.put` del refresh). No cachear navegación (línea 22-25 ya hace `fetch` + fallback; dejar así).
- **Scope:** `css+html` (pwa/sw.js).

### S7. [BAJO] `example()` deja `project` en proyecto scratch si lanza
- **Reporte:** audit-core B7.
- **File:line:** `app.js:1661` — `let previous = project;` … `app.js:1928` — `project = previous;` sin `try/finally`.
- **Fix:** envolver el cuerpo de `example()` en `try { … } finally { project = previous; }`.
- **Scope:** `app.js`.

### S8. [BAJO] `volume` sin guard NaN desde localStorage
- **Reporte:** audit-core B10.
- **File:line:** `app.js:4133` — `volume = +(pref('volume') ?? 0.25);`.
- **Fix:** `volume = +(pref('volume') ?? 0.25); if (!Number.isFinite(volume)) volume = 0.25;`.
- **Scope:** `app.js`.

### S9. [BAJO] `initAudio()` aborta todo si `pref('sample', raw)` lanza (QuotaExceeded)
- **Reporte:** audit-core B9.
- **File:line:** `app.js:4151-4171` — un único `try {}` cubre fetch + `pref('sample', raw)` (línea 4165) + `decodeAudioData`; el `catch {}` silencioso mata el audio de UI.
- **Fix:** separar: decodificar primero, persistir `pref('sample', raw)` en su propio `try/catch` (o mover la persistencia fuera del camino crítico).
- **Scope:** `app.js`.

### S10. [BAJO] `rmFont` llama `document.fonts.delete(undefined)` si el FontFace no se registró
- **Reporte:** audit-core B13.
- **File:line:** `app.js:5703` — `document.fonts.delete(custom.get(id));`.
- **Fix:** `const f = custom.get(id); if (f) document.fonts.delete(f);`.
- **Scope:** `app.js`.

### S11. [BAJO] CC de MIDI compartido entre canales
- **Reporte:** audit-core B8.
- **File:line:** `app.js:4239` — `cc[id] = value / 127;` (clave = número de control, sin canal).
- **Fix:** clave `channel + ':' + id`, y actualizar el lookup de bindings (~`app.js:4262`, coincide por `channel` + `cc`) acorde.
- **Scope:** `app.js`.

### S12. [BAJO] Undo/redo no resetea el estado de coalescencia
- **Reporte:** audit-core B14.
- **File:line:** `app.js:2003-2013` (`history()`) — no resetea `lastKey`/`lastEdit` (declarados cerca de `app.js:1934`, usados por `push()` en `app.js:1960-1967`).
- **Fix:** al final de `history()` y en `load()`: `lastKey = null; lastEdit = 0;`.
- **Scope:** `app.js`.

### S13. [BAJO] `flushSave()` aborta si `render(true)` lanza en pagehide
- **Reporte:** audit-core B15.
- **File:line:** `app.js:1994-1999` — `if (dirty) render(true); mirror(copy(project)); save();` sin guard.
- **Fix:** `try { if (dirty) render(true); } finally { mirror(copy(project)); save(); }`.
- **Scope:** `app.js`.

### S14. [BAJO] `removeSelected()` borra todos los overrides de caracteres al borrar un nodo
- **Reporte:** audit-core B11.
- **File:line:** `app.js:5225` — `project.charOverrides = {};` dentro de `removeSelected`.
- **Fix:** mínimo impacto: borrar solo los índices >= `count` del GlyphSet resultante (los que quedarían huérfanos), o avisar con `confirm()` antes del wipe. Elegir una; no dejar el wipe silencioso.
- **Scope:** `app.js`.

### S15. [BAJO] `compile('1e999')` rechaza Infinity como "símbolo no reconocido"
- **Reporte:** audit-modules 5.1.
- **File:line:** `src/expresiones.js:79` — `} else if (isFinite(+k)) l = () => +k;` — `isFinite(Infinity)` es false.
- **Fix:** `else if (!Number.isNaN(+k)) l = () => +k;` (acepta Infinity, rechaza lo demás igual).
- **Scope:** `src/`.

### S16. [BAJO] `peso: i === 24 ? …` en grafos.js — rama muerta o typo
- **Reporte:** audit-modules 8.1.
- **File:line:** `src/grafos.js:442` — `peso: i === 24 ? [0, 1, 0.01] : [100, 900, 100],`. El nodo i=24 no recibe peso; Texto (i=0) sí.
- **Fix:** confirmar intención: si el peso restringido era para Texto, cambiar a `i === 0`; si no, eliminar la rama ternaria.
- **Scope:** `src/`.

### S17. [BAJO] GIF frame vacío (n=0) produce stream LZW basura sin error
- **Reporte:** audit-modules 7.3.
- **File:line:** `src/gif.js` `frame(c)` (~línea 25-100): `lut[pixels[0]]` con `n=0` → `undefined`.
- **Fix:** early return en `frame()` si `n === 0` (escribir solo clear+stop o skip).
- **Scope:** `src/`.

### S18. [BAJO] Sin enlace "saltar al contenido"
- **Reporte:** audit-ui A5.
- **File:line:** `index.html:14-46` — `nav` (catálogo, 20+ botones) precede a `main`/canvas.
- **Fix:** primer elemento del body: `<a class="skip" href="#sheet">Saltar al contenido</a>`, oculto visualmente hasta focus (`:focus-visible`).
- **Scope:** `css+html`.

---

## 2. Ganancias de rendimiento seguras y rápidas

La mayor parte del plan de perf de audit-render ya está implementada (ver sección 4). Quedan abiertas:

1. **Escribir DOM de estado solo si cambia** (audit-render R11): `render()` escribe `$('#num')`, `$('#dims')`, `$('#error')` y `updateTime()` cada frame (~`app.js:3156-3170`). Guardar el último string y escribir solo si difiere. Trivial. Scope: `app.js`.
2. **`over.onpointermove` cachea los `find(29)||find(26)`** (audit-render R11): currently 2 scans O(N) por movimiento (~`app.js:3343+`). Cachear en `load()`. Trivial. Scope: `app.js`.
3. **Debounce del buscador del catálogo 100 ms** (audit-render R11, `catalog()` ~`app.js:2200-2268` zona actual). Trivial. Scope: `app.js`.
4. **Opcional, no urgente:** índice `Map<nodeId, edges[]>` por frame en `run()` (audit-render R8) — solo importa con grafos grandes; no hacer salvo que el benchmark lo muestre. Scope: `app.js`.

---

## 3. Tests a agregar (comportamiento que puede romperse en silencio)

Verificado contra `test/` actual (68 tests): las brechas Prioridad 1 y 2 de audit-tests ya están cubiertas (`geometry` smoke, `PathSet.sampleAt`, `2^3^2 = 512`, ops evaluados, `csv count=0`, `ease Desacelerar`). Quedan estas:

1. **`contours` modo `Isolíneas`** + descarte por `longitudMínima` (audit-tests P2): campo 64×32 con `modo:'Isolíneas', niveles:3` → verificar que salen paths en todo el campo y que `longitudMínima` alto descarta todo. También reforzar el test de círculo actual: asserts de `paths.length > 0` y puntos finitos, no solo bounds. Scope: `test/`.
2. **`Gif` extremos `colors: 2` y `colors: 256`** (audit-tests P2 + audit-modules 7.1/7.2): round-trip de LZW decodificado en ambos extremos; verificar que no se lanza y que el header es válido. Scope: `test/`.
3. **`ease` `Rebote` y `Elástica`** (audit-tests P2): los 4 segmentos piecewise de Rebote y los guards `u=0`/`u=1` de Elástica; `Rebote(0)=0`, `Rebote(1)=1`, continuidad en los bordes. Scope: `test/`.
4. **Coherencia zip de grafos** + fallbacks de `range` (audit-tests P3): `types/names/ports/schemas` alineados índice a índice (zip, no solo longitudes); `range('umbral')` → [0,1] y `range('Rot')` → grados vía regex fallback. Scope: `test/`.
5. **`Field2D.sampleBilinear` interpolación intermedia + clamp** (audit-tests matriz): punto central de un campo 2×2 conocido → valor exacto esperado; `x=1.5` → clamp. Scope: `test/`.
6. **`spline` `subdivisiones: 0`** — el guard existe (`src/geometria.js:64`); un assert de que no lanza y devuelve puntos es barato. Scope: `test/`.

---

## 4. EXCLUIDOS (con razón)

**Ya arreglados en el working tree (verificado releyendo el código actual):**
- audit-ui A1 (Tab hijack): el handler `app.js:5790-5800` ya exige `activeElement !== body` y descarta `closest('button,[tabindex]')`; `#sheet` tiene `tabindex="0"`.
- audit-ui A2 (canvas accesible): `index.html:28-31` — `tabindex="0"` + `aria-label` con las herramientas.
- audit-ui A3 (roles de tabs): `index.html:20,39,46` `role="tablist"`; `app.js:2206,2233,2243` `role="tab"` + `aria-selected`.
- audit-ui A4 (dialog): `index.html:59` `aria-labelledby="modalTitle"`.
- audit-ui S2 (CSP): `index.html:6` meta CSP presente.
- audit-ui S3 (thumbnailDataUrl): `app.js:3755` usa `esc(r.thumbnailDataUrl)`.
- audit-ui S4 (restoreMirror): `app.js:5982` valida con `validProject`.
- audit-core B1 (store IDB rejection): `app.js:3683-3695` — `try/await/catch` ahora captura la rechazo; `catch` devuelve `false`.
- audit-render R1 (graph DOM completo por selección): `selectNode` (`app.js:2576-2595`) ahora hace `classList` toggle + `wires()`; `graph()` solo si no hay elemento.
- audit-render R2 (wires 60 Hz innerHTML): `wiresMove()` (`app.js:2798`) setea `d` por path; `tmpWire` reutiliza un elemento.
- audit-render R3 (sync sin throttle): debounce 50 ms presente (~`app.js:1985-1992`).
- audit-render R4 (id 32 sin buffer): `scratch32` reutilizado (`app.js:1472-1475`).
- audit-render R5 (overlay.width por frame): guard presente (`app.js:3057-3058`).
- audit-render R6 (strings por glifo): `hexCache`/`fontQ`/`hexQ` con cache (`app.js:1136-1160`).
- audit-render R7 (spread 65k en dataPanel): ahora un solo loop (`app.js:2921-2930`).
- audit-render R9 (UV del campo): cache `f.uv` (`app.js:575-581`).
- audit-modules 3.1 (hex NaN): guard `Number.isFinite` en `src/color.js:5`.
- audit-modules 6.1 (contours no cuadrado): `src/geometria.js:194-197` usa `h` en lugar de `w`.
- audit-modules 6.2 (spline subdivisiones=0): guard en `src/geometria.js:64`.
- audit-modules 7.1 (bits no entero): `Math.round(Math.log2(...))` en `src/gif.js:44` (el padding de paleta a `1<<bits` entradas lo hace válido).
- audit-modules 8.2 (label('')): guard en `src/grafos.js:432`.
- audit-tests Prioridad 1 (geometry, sampleAt, ops, `^`) y P5 (csv count=0): tests ya existen.

**Speculativos / cosméticos / fuera de alcance:**
- audit-core improvement 1 (undo por bytes): el proyecto ya es lean; sin evidencia de presión real.
- audit-core improvement 2/3 (thumb async / fuera del mirror): optimización; el mirror necesita el thumb para la UI de librería.
- audit-core improvement 6 (evaluación incremental por nodos): refactor grande, beneficio no demostrado.
- audit-core improvement 7 (`add()` `!A && target`): lectura confusa pero sin bug confirmado.
- audit-core improvement 8 (spread en dataPanel): ya reescrito (arriba).
- audit-core improvement 9 (`stroke="undefined"` en wires): cosmético visual.
- audit-core B12 (frame counter con loop off): cosmético (display de reloj); no toca el render.
- audit-modules 2.1 (amplitud fbm): cambiarlo altera toda la salida existente; es el rango conocido actual.
- audit-modules 4.2/4.3 (rad/deg CSV, NaN en CSV): convención a verificar; sin fallo confirmado.
- audit-modules 6.4 (cache SDF sin invalidación): el flujo actual no muta en-place; teórico.
- audit-modules 6.5/6.6 (Chaikin cierre, cuantización 1/16 px): artefactos de esquina/sub-píxel, sin impacto funcional reportado.
- audit-modules 7.2 (colors>256): la UI acota; sin ruta de entrada real.
- audit-modules 7.4 (fps=0): `round(100/0)` → delay 0; la UI no expone fps=0.
- audit-modules 7.5 (orden de median-cut por peso): calidad de paleta, no correctitud.
- audit-modules 1.1/1.2, 5.2/5.3, 6.3, 6.7/6.8, 8.3/8.4 (Info/Trivial): documentados como por-diseño o guard en callers existente.
- audit-ui A6 (drag solo-puntero, .split sin teclado): impacto menor, paneles colapsables vía botones.
- audit-ui A7 (`--fg-3` contraste latente): hoy sin uso como texto normal; vigilar.
- audit-render R10 (inspect por CC): sin hallazgo residual verificable; handler actual ya no llama `inspect()` directo.
- `project.midiBindings` crecimiento (audit-render §3): acotar con dedupe; menor.