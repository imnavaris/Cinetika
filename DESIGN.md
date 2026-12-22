# DESIGN.md — Cinetika

## Overview

Editor tipográfico cinético nodal para profesionales del diseño. Un solo
HTML servido, sin build, sin dependencias. La tipografía del lienzo es la
protagonista; el chrome existe para servirlo.

Oscuro por decisión: el lienzo es trabajo de luz sobre superficie neutra, las
sesiones son largas, y el acento necesita un fondo que lo deje resaltar. La
jerarquía de planos sigue la gramática de las herramientas de edición
profesional (Final Cut, CapCut, Houdini): la ventana es lo más oscuro, los
paneles un paso arriba, el lienzo el más brillante.

Referentes de carácter: Houdini, TouchDesigner, Ableton. Referentes de
gramática de layout: Nuzky (CapCut-like), Morphic Studio, Retool.

**Design read**: instrumento técnico oscuro, denso y preciso; un acento
menta deliberado; nada decorativo que no marque un estado real.

## Principios

1. **El lienzo gana.** Nada del chrome compite con la tipografía: chrome
   graphite, color solo con significado.
2. **Jerarquía por peso, espacio y borde**, no por badges ni color.
3. **Un acento por vista.** Máximo dos, nunca peleando.
4. **Estados explícitos.** Todo control existe en hover, focus, active,
   disabled, loading.
5. **Nada que no comunique.** Decoración que no comunica se saca.
6. **Precisión.** Bordes alineados, radios concéntricos, números
   tabulares.

## Colors

Fuente de verdad: `app.css`, `:root`. Tokens, no swatches.

### Tokens base

| Rol | Token | Valor |
|---|---|---|
| Fondo base | `--bg-base` | `#0E0F11` |
| Panel | `--bg-panel` | `#15171A` |
| Superficie | `--bg-surface` | `#1D2025` |
| Control | `--bg-control` | `#111316` |
| Borde fino | `--border-1` | `#262A32` |
| Borde fuerte | `--border-2` | `#3A404D` |
| Texto 1 | `--fg-1` | `#F0F1F2` |
| Texto 2 | `--fg-2` | `#9AA1AD` |
| Texto 3 (disabled) | `--fg-3` | `#666D7A` |
| Focus ring | `--focus-ring` | `#4CC9F0` |
| Acento (menta) | `--mint` | `#60e4cc` |
| Dots del lienzo | `--dots` | `#25282e` |

### Colores de familia (tipos de nodo)

| Familia | Token | Valor |
|---|---|---|
| Generativa | `--fam-gen` | `#38BDF8` |
| Geométrica | `--fam-geo` | `#A78BFA` |
| Modificadora | `--fam-mod` | `#34D399` |
| Composición | `--fam-comp` | `#F59E0B` |
| Expresión | `--fam-expr` | `#F472B6` |
| Salida | `--fam-out` | `#FB7185` |

El color de familia (`--c`) pinta el header del nodo, el ícono del operador
y el borde de selección. Es información, no adorno: cada nodo se lee por
color.

### Contrastes verificados

Todos con `contrast-check.py` (WCAG):

| Par | Ratio | Veredicto |
|---|---|---|
| `--fg-1` sobre `--bg-base` | 16.96:1 | AAA |
| `--fg-2` sobre `--bg-panel` | 6.91:1 | AA |
| `--fg-2` sobre `--bg-surface` | 6.28:1 | AA |
| `--mint` sobre `--bg-panel` | 11.52:1 | AAA |
| texto primario `#0a2420` sobre `#64e3cb` | 10.41:1 | AA |
| `--focus-ring` sobre `--bg-base` | 9.97:1 | AA |
| `--fg-3` sobre `--bg-panel` | 3.45:1 | solo disabled/no-texte |

`--fg-3` no se usa para texto informativo: es disabled. Para texto normal
siempre `--fg-1` o `--fg-2`.

### Acento

El acento es el token `--mint` (`#60e4cc`). Es un solo valor: cambiarlo
re-theme toda la app (selección, ON, play, tabs, keyframes, target). Elección
del operator para la marca: violeta; el token lo hace configurable sin tocar
ninguna regla. Hoy el valor en código es menta.

### Tema claro

`app.css` define `.light` con su propia paleta. La dirección del producto es
oscuro; el modo claro existe en el CSS pero no es la dirección. No se
diseña nada nuevo sobre él.## Typography

Fuente base: Inter, 12px, `tabular-nums` global (`font-variant-numeric` en
`*`). Sin monoespaciación en toda la app (decisión del operator).

Escala real (del CSS):

| Nivel | Selector | Size | Weight | Uso |
|---|---|---|---|---|
| Display | `dialog h2` | 14px | 600 | Título de modal |
| Title | `h2` | 14px | 600 | Headers |
| Subtitle | `h3` | 12px | 600 | Títulos de sección |
| Body | `body` | 12px | 400 | Todo lo default |
| Small | `small, .small` | 11px | 400, `--fg-2` | Hints, contadores, footer |

Reglas reales del CSS:
- `#clock` y `#views button` a 13px/11px con `letter-spacing:.35px` (único
  tracking de la app, para el reloj y los botones de vista).
- `#content p` (body de modal) 13px, `line-height:1.55`, `--fg-2`.
- `textarea` 13px, `line-height:1.5`.
- Números tabulares heredados de `*`: cualquier valor que cambia en vivo
  (reloj, cuadro, señal) no salta.
- Sin uppercase como marca de identidad.

## Layout

`#app` es un grid fijo:

```
grid-template-columns: var(--l) minmax(0,1fr) var(--r)
grid-template-rows: 48px minmax(0,1fr) var(--b) 25px
```

- Header: 48px, `--bg-panel`, borde inferior.
- Nav izquierda: `--l` = 240px.
- Main (lienzo): el resto, `--bg-base` + dots.
- Bottom (grafo/timeline): `--b` = `clamp(232px,30vh,310px)`.
- Footer: 25px, `--bg-panel`, borde superior, 11px `--fg-2`.

Responsive real (breakpoints del CSS):

| Breakpoint | Cambio |
|---|---|
| ≤1250px | `--l:218px`, `--r:254px`; `.optional` oculto; tabs gap 14px |
| ≤980px | `--l:193px`, `--r:226px`; `.wide`, `#frame` ocultos |
| ≤760px | `--l:0`, `--r:0`; nav/aside colapsan, `.mobile` visible, drawer overlay 250px |
| ≤820px alto | inspector gap 7px, padding 10px 14px; inputs 27px; `.nh` 31px |
| ≤760px alto | `--b:210px`; tools gap 1px, botones 26px |

Modo limpio: `.clean #app` lleva columnas y filas a 0, todo menos `main`
queda `visibility:hidden`. Se activa con Tab (el atajo existe y está en el
manejo de teclas).

## Spacing

Valores reales del CSS, no una escala inventada:

- Gap default de flex: 8px (`button, .row, header, footer, .tabs, .bar, .portrow`).
- `.col`: gap 10px.
- `.section`: padding 13px 16px, gap 12px.
- `.field`: min-height 24px, gap 10px, `justify-content:space-between`.
- `header`: padding 0 12px, gap 5px.
- `footer`: padding 0 14px, gap 15px.
- `.tabs`: padding 0 14px, gap 20px (bottom: 0 17px, gap 24px).
- `#content` (modal): padding 18px.
- `.pad`: padding 14px.

No hay una escala global: cada componente trae su padding real. La doc
describe los reales, no una escala ficticia.

## Shapes

Radios reales del CSS:

| Elemento | Radio |
|---|---|
| Botones, inputs, textarea, select | 5px |
| `.tile`, `.float`, `#toast`, `#tutorial` | 8px |
| `.node` | 9px |
| `dialog` | 11px |
| `.badge` | 6px |
| `.node .nh` (header) | 8px 8px 0 0 |
| `.node canvas` (preview) | 4px |
| `.flags button` | 4px |

Puertos por tipo (forma real, no inventada):

| Tipo | Forma |
|---|---|
| `A` (default) | círculo (`border-radius:50%`) |
| `P` | rombo (`rotate(45deg)`, radius 2px) |
| `F` | cuadrado (radius 1px) |
| `I` | hexágono (`clip-path`) |
| `S` | triángulo (`clip-path`) |

Checkbox: pill real (`border-radius:15px`, 28×16, thumb 12px círculo). Es la
única pill de la app; el resto es duro.

## Elevation & Depth

Sombras reales del CSS, usadas con propósito:

| Elemento | Sombra | Por qué |
|---|---|---|
| `#sheet` (lienzo) | `0 5px 22px #0004` | el lienzo flota sobre el fondo |
| `.float` (views/tools/zoom) | `0 2px 7px #0002` | controles flotan |
| `.node` | `0 3px 8px #0003` | nodos sobre el grafo |
| `dialog` | `0 15px 65px #0006` | modal sobre todo |
| `#toast`, `#tutorial` | `0 4px 26px #0005` | overlays flotan |

Depth también por luz de superficie: `--bg-base` (ventana) < `--bg-panel`
(paneles) < `--bg-surface` (controles). Nada más.

## Motion

Instantáneo. El CSS no define transiciones ni animations en el chrome. La
velocidad es parte de la herramienta. El único movimiento es la animación
del lienzo, que es contenido.

Reglas:
- Hover cambia color en un frame (`.active`, `:hover` → `--surface`).
- `.target` (resalte de tutorial) es outline estático, no pulso.
- Prohibido: pulso infinito, glow que respira, slide de modal.

## Voice & Content

Voz técnica seca. Frases cortas, verbo directo, sin adjetivos.

- Botones: `Exportar`, `Cancelar`, `Duplicar`, `Omitir`.
- Mensajes: `Se rechazó un ciclo`, `Formato no válido`, `Cuadro 12 de 60`.
- Errores: causa y paso: `Códec no disponible. Pruebe otro formato de vídeo.`

Prohibido:
- Emoji en UI.
- Badges decorativos, eyebrows, uppercase-etiquetas.
- Labels que repiten lo que la pantalla ya dice.
- Tono motivacional, exclamaciones, "¡Listo!".
- Texto de error que solo dice "error".## Components

Cada spec sale del CSS real. El acento (`--mint`) aparece solo en:
selección, ON, play, tabs selected, keyframes, target, primary.

### Button

Real del CSS:
- `height:29px`, `padding:0 8px`, `border-radius:5px`, `background:none`,
  `border:1px solid transparent`.
- Hover / `.active`: `background:var(--surface)`, `color:var(--fg-1)`.
- `button:focus-visible`: `outline:1px solid var(--focus-ring)`.
- `.ico`: `width:29px`, `padding:0`, `color:var(--dim)`; hover `--fg-1`.
- `.primary`: `background:#64e3cb`, `color:#0a2420`, `font-weight:600`,
  `padding:0 13px`; hover `filter:brightness(1.1)`.
- `.on`: `background:color-mix(--mint 12%, transparent)`, `color:var(--mint)`.
- `svg` dentro: 16×16.

Estados: default, hover (`--surface`), focus-visible (ring `--focus-ring`),
active, on (menta), primary (menta fill). Disabled: `--fg-3`.

### Input / textarea / select

Real del CSS:
- `background:var(--bg-control)`, `border:1px solid var(--border-1)`,
  `height:30px`, `padding:5px 8px`, `border-radius:5px`.
- Focus: `outline:1px solid var(--focus-ring)`.
- `textarea`: `height:65px`, `resize:vertical`, 13px.
- `input[type=number]`: `appearance:textfield`, `text-align:right`,
  `max-width:62px`.
- `input[type=color]`: `width:30px`, `padding:2px`.
- `.field select/input`: `width:58%`; `input[type=number]` `max-width:62px`;
  `input[type=range]` `flex:1`.

### Checkbox

Real del CSS (la única pill):
- `width:28px`, `height:16px`, `border-radius:15px`, `background:var(--border-2)`.
- `:after`: 12×12 círculo `#d7dbe1`.
- `:checked`: `background:var(--mint)`, `:after` `margin-left:auto`,
  `background:#102724`.
- Estado ON cambia forma (thumb a la derecha) y color: no es solo color.

### Range (slider)

Real del CSS:
- `height:3px`, `appearance:none`.
- Track: `linear-gradient(to right, var(--mint) var(--fill), var(--border-2) var(--fill))`.
- Thumb: `::-webkit-slider-thumb` 10×10 círculo `var(--mint)`.
- El fill se pinta por la variable `--fill` (porcentaje), seteada desde JS.

### Tabs

Real del CSS:
- `.tabs`: `height:41px`, `border-bottom:var(--line)`, `padding:0 14px`,
  `gap:20px`.
- `.tabs > button`: `height:100%`, `border-radius:0`, `font-weight:500`.
- `.selected`: `box-shadow:inset 0 -2px var(--mint)`, `color:var(--fg-1)`;
  `svg` `color:var(--mint)`.
- Tabs del bottom: `height:39px`, `padding:0 17px`, `gap:24px`.

### Field / Section (inspector)

Real del CSS:
- `.field`: `min-height:24px`, `gap:10px`, `justify-content:space-between`;
  `span`/`.lbl` `color:var(--dim)`, `max-width:47%`.
- `.section`: `padding:13px 16px`, `border-bottom:var(--line)`, `gap:12px`;
  `h3` `gap:7px`.
- `.scrub`: `cursor:ew-resize` (drag para cambiar valor).
- `.badge`: `color-mix(--c 12%)`, `color:var(--c)`, `padding:6px`,
  `border-radius:6px`.

### Node (grafo)

Real del CSS:
- `.node`: `width:200px`, `height:108px`, `background:var(--surface)`,
  `border:1px solid var(--border-2)`, `border-radius:9px`,
  `box-shadow:0 3px 8px #0003`, `cursor:grab`.
- `.sel`: `border-color:var(--c)`, `box-shadow:0 0 0 1px var(--c), 0 4px 12px #0003`;
  `.sel .nh` `color-mix(--c 17%)`.
- `.err`: `border-color:#ff5151`.
- `.bypass`: `opacity:.52`.
- `.nh` (header): `height:34px`, `color-mix(--c 9%)`, `border-radius:8px 8px 0 0`,
  `font-weight:600`, `svg` `color:var(--c)`.
- `.meta`: `left:12px`, `top:47px`, `--dim`, 11px.
- `.node canvas` (preview): `65×44`, `right:12px`, `bottom:18px`,
  `border-radius:4px`, `--bg-control`, `outline:1px solid #ffffff08`.
- `.flags`: botones 18×19, `border-radius:4px`, `--dim`; `.on`/hover `--mint`,
  `background:#24554d`.

### Port

Real del CSS:
- `.port`: `13×13`, `border:2px solid var(--bg-base)`, `background:var(--p)`,
  `border-radius:50%`.
- Formas por tipo: `P` rombo, `F` cuadrado, `I` hexágono, `S` triángulo
  (clip-path).
- `.port:hover`, `.port.valid`: `background:white`, `box-shadow:0 0 0 2px var(--p)`.
- Multi: apiladas vía `top` calc (`.multi`, `.second`, `.third`).

### Wire

Real del CSS:
- `#wires path`: `fill:none`, `stroke-width:2.2`, `pointer-events:stroke`,
  `cursor:pointer`.
- Hover: `stroke-width:6`.
- Color por tipo (`stroke` desde el registro del grafo).

### Dialog

Real del CSS:
- `dialog`: `width:min(92vw,510px)`, `max-height:87vh`, `border-radius:11px`,
  `background:var(--panel)`, `box-shadow:0 15px 65px #0006`.
- `::backdrop`: `#050609aa`.
- `#content`: `padding:18px`, `line-height:1.55`; `p` 13px `--fg-2`.
- `.tabs` sticky dentro del dialog.

### Tile / grid (gallery)

Real del CSS:
- `.grid`: `repeat(auto-fit,minmax(185px,1fr))`, `gap:13px`.
- `.tile`: `--surface`, `padding:12px`, `border-radius:8px`, `border:var(--line)`;
  hover `border-color:var(--mint)`.
- `img`: `width:100%`, `height:154px`, `object-fit:contain`.

### Table

Real del CSS:
- `font-size:11px`, `td,th` `padding:5px`, `border-bottom:var(--line)`.
- `tr:hover`: `background:var(--surface)`.

### Toast / tutorial

Real del CSS:
- `#toast`: fixed, `bottom:35px`, centrado, `border-radius:8px`,
  `box-shadow:0 4px 26px #0005`, `padding:14px`, `--surface`,
  `pointer-events:none`.
- `#tutorial`: fixed, `bottom:40px`, `left:16px`, `width:300px`,
  `border-radius:8px`, `border:var(--border-2)`, `--surface`.
- `.target`: `outline:1px solid var(--mint)`, `outline-offset:3px`.
- `.warn`: `color:var(--fam-comp)`.

### Float (views/tools/zoom/guides/history)

Real del CSS:
- `.float`: absolute, `gap:2px`, `padding:3px`, `--panel`,
  `border:1px solid var(--border-1)`, `box-shadow:0 2px 7px #0002`,
  `border-radius:8px`, `--dim`.
- Posiciones: `#views` top-left, `#tools` centro-izq (columna, botones
  32×32), `#zoom` bottom-right, `#guides` bottom-left, `#history` top-right.
- `.split` (handles de resize): 6px, hover `#60e4cc55`.

### Clean mode

Real del CSS:
- `.clean #app`: columnas y filas a 0, todo menos `main`
  `visibility:hidden`.
- Se activa con Tab; el manejo de teclas lo dispara.## Keyboard & Accessibility

- Focus visible: `outline:1px solid var(--focus-ring)` (`#4CC9F0`), solo
  `:focus-visible` en buttons/inputs; `input:focus` también. El ring nunca
  se quita.
- Resalte de tutorial: `.target` `outline:1px solid var(--mint)` offset 3px.
- Atajos vigentes (del manejo de teclas real):
  - Space: play/pause. ←/→: cuadro. Tab: clean view. Esc: cerrar.
  - F1: referencia. Ctrl+Z/Y: undo/redo. Ctrl+D: duplicar.
  - B/L/D: bypass/lock/display. V/P/T/F/H: herramientas.
  - M: mute. Shift+B/F/I: blackout/freeze/invert.
- Contraste: todos los pares de la tabla de Colors pasan AA (o son
  disabled/no-texte).
- Nombre accesible en iconos via `aria-label` (el HTML ya los trae).

## Do's and Don'ts

| Do | Don't |
|---|---|
| Marcar estado con `--mint` (selección, ON, play) | Acento en texto corrido o fondos |
| Jerarquía con peso, espacio y `--border` | Sombras en paneles, badges, eyebrows |
| Radios reales del CSS (5/8/9/11px) | Pills fuera del checkbox |
| Labels secos, un verbo | Adjuntos motivacionales, emoji |
| Un primario por vista | Dos acentos peleando |
| Color de familia = información (`--c`) | Color decorativo sin significado |
| Números tabulares en vivo | Proporcional en contadores |
| Hover = tinte (`--surface`) | Hover = elevación |
| Dots del lienzo (`--dots`) como textura | Grids de fondo decorativos |
| Error que dice causa y paso | "Error" pelado |

## Verificación

- Contrastes: tabla de Colors, todos con `contrast-check.py`.
- Estados: hover, focus, active, on, disabled definidos por componente,
  sacados del CSS real.
- Keyboard: Tab/Enter/Space/Escape/arrows en los controles vigentes.
- El chrome pasa la checklist de antislop-ui: sin gradientes, sin glass,
  sin glow, sin badges decorativos, sin mono, sin pills fuera del checkbox,
  sin decorative dots.

## Referencias

- Nuzky DESIGN.md (gramática CapCut-like, dos capas, color con significado).
- Morphic Studio DESIGN.md (frame oscuro tranquilo, un acento).
- Retool DESIGN.md (dark, structural, instrumented).
- Material 3 / Carbon / Spectrum: specs de botón, slider, tokens.