# TASTE.md — Cinetika

**La frase**: Ableton (color = estado, densidad como feature) + Houdini
(nodo = tipo de un vistazo) + el lienzo como obra.

El taste no se inventa: se saca de las herramientas que la gente ya domina.
Cinetika habla la gramática de un instrumento de estudio, no la de una app
consumer.

## Principios

### 1. Color = estado, nunca adorno

Un acento para lo que está pasando (ON, selección, play, keyframes,
señal). Colores de familia para el tipo de nodo. Todo lo demás graphite
neutro. Una pantalla sin nada activo se ve casi monocroma.

- Acento de estado: `--mint #60e4cc` (valor actual en código).
- Colores de familia: `--fam-gen/geo/mod/comp/expr/out`.
- Elección del operator para la marca: violeta. Es el token `--mint`; se
  cambia el valor y re-theme toda la app. Decisión del operator, no del
  taste.

*Evidencia — Ableton: "a screen with no active elements looks almost
monochrome, and one in the middle of a set glows".*

### 2. La densidad es la feature

12px, tight, alineado. La repetición organiza. No suavizar con spacing,
sombras ni radios grandes. Si algo tiene que ceder, se saca contenido, no
la grilla.

- Base 12px Inter, `tabular-nums`.
- Celdas iguales, alineación exacta.

*Evidencia — Ableton: "density is a feature… remove content, not the grid".*

### 3. El lienzo es el héroe

Herramientas a la izquierda, selección marcada en el lugar (grafo) y en el
texto (inspector). El lienzo es lo más brillante de la pantalla.

- Layout `worktop`: "Fill the screen with the work. Align tools left. Mark
  selection in place and in text."
- La app ya hace esto: no rediseñar el layout.

*Evidencia — taste-skill, layout worktop.*

### 4. Type chica y tight

Jerarquía por posición, peso y color, no por headings grandes. El texto
existe para nombrar cosas.

- 12px base, 11px hints, 14px títulos de modal. Nada de display grande.
- Números tabulares en todo valor vivo.

*Evidencia — Ableton: "hierarchy comes from position, case and colour rather
than from large headings".*

### 5. Nodo = tipo de un vistazo

Color + forma + ícono. Valor vivo en hover. Socket vacío = sin conectar,
lleno = conectado.

- Forma por tipo ya en el CSS: círculo (A), rombo (P), cuadrado (F),
  hexágono (I), triángulo (S).
- Color de familia en header del nodo.

*Evidencia — Blender: socket vacío vs lleno; Houdini: node color por tipo.*

### 6. Cero decoración

Sin glass, glow, badges, gradient, emoji. Hairline frames, superficies
planas, depth por luz de superficie.

- Radios duros: botón 5px, nodo 9px, dialog 11px.
- Sombras solo donde algo flota (lienzo, dialog, toast, float).
- Sin pulse infinito, sin breathing glow.

*Evidencia — Ableton: "thin hairline frames, no glass, blur or bevel".*

### 7. Manipulación directa

Drag, scrub, hover-inspect. Sin cambiar de modo. La herramienta desaparece
detrás de la acción.

- Scrub sobre valores, drag sobre nodos, hover sobre wires.
- Modo limpio con Tab.

*Evidencia — Ableton: "toollessness", direct manipulation.*

## Lo que NO es

- No es una app consumer: sin onboarding con ilustraciones, sin cards
  trío, sin badges, sin gradientes.
- No es un dashboard genérico: la jerarquía la pone el trabajo, no una
  plantilla.
- No es Houdini: Houdini es funcional pero inconsistente (foros de SideFX).
  Tomamos su gramática nodal, no su desorden.

## Referencias

- Ableton Live design guide (Curio): color = estado, densidad, type tight.
- Houdini Network Editor (Matt Chaput): nodo = tipo, estados legibles.
- Blender Node Editor: socket lleno/vacío, wire por tipo.
- Ben Bashford, "Node Based Tool Design": canvas infinito, connector fijo.
- Nuzky / Morphic / Retool: gramática dark de herramientas.