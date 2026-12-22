# Auditoría UI/UX — Accesibilidad y Seguridad — Cinetika

Fecha: 2026-12-22 · Auditor: modo solo-lectura. Cada hallazgo verificado releyendo `file:line`.

Resumen: la base es sólida (landmarks con `aria-label`, diálogos nativos, `lang="es"`, `aria-live` en toast/error/export, evaluador de expresiones propio sin `eval`). Los problemas reales: hijacking de la tecla Tab que oculta toda la UI, canvas sin alternativa accesible ni foco, tabs sin roles ARIA, service worker que cachea cualquier respuesta same-origin, y ausencia de CSP.

---

## Hallazgos de accesibilidad

### A1. Tecla Tab secuestrada: oculta toda la interfaz (ALTO)
`app.js:5664-5675` (handler `window.onkeydown`, rama `k === 'tab'`) + `app.css:816-822` (`.clean #app > :not(main) { visibility: hidden }`).
- Si el foco no está en un `button` ni `[tabindex]` (p. ej. tras hacer clic en el canvas o en el fondo), pulsar Tab no navega: activa la clase `clean` y oculta header, nav, aside, tabs y floats.
- Consecuencia: un usuario de teclado pierde el orden de tabulación y el foco queda en elementos ocultos (`visibility:hidden` los saca del orden de foco); la app parece "rotas". WCAG 2.1.1 (Keyboard), 2.4.3 (Focus Order), colisión con 4.1.2.
- Fix: no interceptar Tab para entrar en modo limpio, o usar una tecla no-navegación (p. ej. `\`` o Ctrl+.) y no consumir el evento cuando el foco esté en `body`. Alternativa: `e.target.closest('button,[tabindex],a,[contenteditable]')` antes de decidir.

### A2. Canvas sin alternativa accesible ni foco (ALTO)
`index.html:22` (`<canvas id="sheet"></canvas><canvas id="overlay"></canvas>`), sin `role`, `tabindex` ni `aria-label`. `app.js:3073-3075` (interacción solo `pointermove/up/cancel`).
- La selección de caracteres, la pluma, el campo de fuerza y el paneo son solo-puntero. WCAG 1.1.1 (Non-text Content), 2.1.1 (Keyboard Operable).
- Fix mínimo: `tabindex="0"` + `aria-label` descriptivo en `#sheet`/`#overlay` y operaciones de teclado ya existentes (V/P/T/F/H, escritura sobre selección) documentadas en el label. Mejor: anunciar el estado del lienzo vía `aria-live` al cambiar de herramienta.

### A3. Tabs sin roles ARIA ni estado announced (MEDIO)
`index.html:16-17,33-34` (`.tabs` sin `role`), `app.js:2139-2161` (función `tabs`: solo class `selected`), `app.css:376-378` (estado pintado con `box-shadow: inset 0 -2px`).
- Botones "Pila/Nodos/Recursos", "Parámetros/Datos", "Grafo/Línea" sin `role="tablist"/"tab"` ni `aria-selected`. Un lector de pantalla no sabe qué pestaña está activa. WCAG 4.1.2, 1.3.1.
- Fix: `role="tablist"` en el contenedor, `role="tab" aria-selected` en cada botón (el estado ya existe como clase; mapearlo a atributo).

### A4. `<dialog>` sin nombre accesible (MEDIO)
`index.html:50-56`: `<dialog>` con `<h2 id="modalTitle">` (línea 52) pero sin `aria-labelledby`. El `showModal` nativo da trampa de foco (bien) pero el diálogo se anuncia sin nombre. WCAG 4.1.2 / 2.4.6.
- Fix: `<dialog aria-labelledby="modalTitle">`.

### A5. Sin enlace "saltar al contenido" (BAJO)
`index.html:14-46`: `nav` (catálogo) precede a `main`. Con 20+ botones de catálogo antes del lienzo, el usuario de teclado debe tabular todo. WCAG 2.4.1 (Bypass Blocks).
- Fix: skip-link inicial enfocado a `#sheet` o a `nav`.

### A6. Interacciones solo-puntero en controles auxiliares (BAJO)
- `app.js:5035-5036`: arrastre de `#tutorial h2` solo con `onpointerdown` (WCAG 2.1.1).
- `.split` (resize de paneles, `app.css:693-710`): sin rol ni teclado (WCAG 2.1.1). Los paneles colapsan con botones dedicado, así que el impacto es menor.

### A7. Contraste: tokens y detalles
Medido con fórmulas WCAG (sRGB):
- `--fg-2` (#9aa1ad) sobre panel/surface/control: 6.9 / 6.3 / 7.2 — pasa AA ✓.
- `--fg-1` sobre fondo: 17.0 ✓. `--mint` sobre surface: alto ✓. `--fam-comp` (warn) sobre panel: 8.0 ✓.
- `--fg-3` (#666d7a) sobre base: 3.68; modo claro #848a94 sobre base: 3.13 — **falla 4.5:1** si se usa como texto normal. Verificado: hoy solo se define (`app.css:11,39`) y `--dim` apunta a `--fg-2`; riesgo latente. WCAG 1.4.3.
- `.node.bypass { opacity: 0.52 }` (`app.css:711-713`): reduce el contraste efectivo del nodo ~2:1; texto interior puede bajar de 4.5:1. WCAG 1.4.3 (borderline).
- Fuentes de 11px en footer/tabs (no es violación WCAG, pero bajo el mínimo recomendado; nota de calidad).

### A8. Aciertos (para no romper)
- Landmarks con `aria-label`: header/nav/main/aside/footer (`index.html:15-45`) ✓.
- `#toast` `role="status" aria-live="polite"` (`index.html:49`), `#error` y `#exportInfo` con `aria-live` (`app.js:2341,4205`) ✓.
- `lang="es"` ✓; `aria-pressed` en herramientas (`app.js:2138`) ✓; `aria-label` en inputs de búsqueda/título ✓; `esc()` en `title`/`aria-label` de botones (`app.js:127`) ✓.
- `refocus()` (`app.js:2433-2440`) reubica foco tras re-render ✓.

---

## Hallazgos de seguridad

### S1. Service worker: catch-all runtime cache sin validación (MEDIO)
`pwa/sw.js:21-30`: todo GET same-origin se cachea con `caches.put` y se sirve del cache offline sin revalidación ni límite de tamaño; la clave es la URL cruda.
- Escenario: una respuesta transitoriamente corrupta o envenenada (hosting comprometido, proxy, `res.ok` con HTML de error servido con 200) queda pegada en `cinetika-v1` y se sirve indefinidamente offline. Además la clave única `cinetika-v1` + `activate` que borra otros caches no permite invalidez selectiva.
- Fix: precachear solo el shell (lista `SHELL` ya existe) y servir runtime-caché solo para assets versionados/hashed; o añadir revalidación (`fetch` + `cache.update`) y límite de entradas. No cachear el HTML de navegación (solo el fallback offline).

### S2. Sin Content-Security-Policy (MEDIO)
`index.html:1-10`: sin `<meta http-equiv="Content-Security-Policy">` ni cabeceras (el SW no las añade).
- Impacto: cualquier XSS (ver S3) ejecuta código y carga recursos arbitrarios sin restricción.
- Fix: CSP estricta: `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'` (los estilos inline vía `style=""` son habituales en el código); `img-src 'self' data: blob:; connect-src 'self'`.

### S3. `innerHTML` con atributo sin escapar: `src="${r.thumbnailDataUrl}"` (BAJO, hardening)
`app.js:3634`: `thumbnailDataUrl` se interpola crudo en el atributo `src`. El resto de rutas escapan (`esc()` en `app.js:46-51`, usado en `btn` 127, `opts` 130, título 2019, texto/nodo 2286/2685, tutorial 5027).
- Escenario real: hoy el único escritor es `app.js:3582` (`snap.thumbnailDataUrl = thumb()`, data-URL generado por canvas), así que no hay ruta de ataque práctica salvo manipulación del almacén IndexedDB. Pero el import de JSON (`app.js:3815-3847`) y `load()` aceptan el campo; un registro manipulado bastaría para `src="x" onerror="..."`.
- Fix: validar formato (`/^data:image\//`) o `esc()` al interpolar.

### S4. `restoreMirror()` confía en localStorage sin `validProject` (BAJO)
`app.js:3605-3611` + `app.js:5858` (`project = restoreMirror() ?? example(0)`): solo comprueba `p?.graph?.nodes && p?.canvas`. Un mirror corrupto/envenenado carga un proyecto inválido (render roto, no ejecución).
- Nota: `validProject` (`app.js:3769-3809`) sí valida IDs (`/^[\w-]+$/`) y conexiones; el import de JSON lo aplica, el mirror no.
- Fix: `project = (p => p && validProject(p) ? p : example(0))(restoreMirror())`.

### S5. Evaluador de expresiones: sin `eval`/`new Function` (SIN HALLAZGO)
Verificado `src/expresiones.js:50-127` (`compile`): parser recursivo-descentivo propio, caché de 512 entradas, símbolos validados contra listas blancas (`vars`, `funcs`, `ops`, constantes). No hay `eval`, `new Function`, `Function()` ni `document.write` en `app.js` ni en `src/` (búsqueda exhaustiva). El riesgo de inyección de código vía expresiones del usuario: nulo por construcción.

### S6. Superficie restante (sin hallazgos)
- `btn()` (`app.js:126-128`): `label` escapado en `title`/`aria-label`; `txt`/`cls` crudos pero solo reciben literales del bundle (verificado en usos).
- `localStorage` `etn_*` (`app.js:4005-4006`): preferencias plano; sin consumo peligroso verificado.
- Service worker registrado con ruta relativa `./pwa/sw.js` (`app.js:5886`): scope limitado ✓.
- `URL.createObjectURL` revocado (`app.js:3765` `finally`) ✓.
- Sin terceros scripts, sin SRI necesario.

---

## Prioridades sugeridas

1. A1 (Tab hijack) — UX roto para teclado, trivial de arreglar.
2. S2 (CSP) — una línea, contiene todo lo demás.
3. A2 (canvas: tabindex + aria-label) y A3 (roles de tabs).
4. S1 (política del SW), A4 (`aria-labelledby`), S3/S4 (hardening defensivo).