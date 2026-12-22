# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Diseñadores tipográficos cinéticos y motion designers. Trabajan sesiones largas, teclado primero, en oscuro. Usan la app para editar tipografía animada nodo a nodo.

## Product Purpose

Editor tipográfico cinético nodal. La tipografía del lienzo es la protagonista; el chrome existe para servirla. Éxito: el operador anima tipo de precisión sin fricción, y la palabra se ve como obra.

## Positioning

Grafo de nodos + tipografía dirigida por señal, en un solo HTML sin build ni dependencias. El grafo es la mesa de mezcla; el lienzo es la obra.

## Operating Context

Sesión larga en oscuro, served locally (`servidor.py`, puerto 8000). Teclado-first (space, flechas, Tab, B/L/D). El lienzo domina; el chrome se pliega con Tab.

## Capabilities and Constraints

- Native ES modules, sin build, sin bundler, sin dependencias.
- 13 familias de fuentes servidas localmente (`fonts/`, 77 woff2), sin CDN.
- Cero monoespaciación en toda la app (decisión del operator).
- Acento configurable: hoy `--mint #60e4cc`; el operator eligió violeta como marca (es un token).
- Íconos thin-line, un trazo, peso constante.
- Contenedores sin bordes redondeados (decisión del operator: redondear = slop de IA).
- Terminología en español; voz técnica seca.

## Brand Commitments

- Nombre: Cinetika.
- Logo: una "C" construida con nodos (puntos sobre un arco, dos en acento).
- Voz: seca, técnica, un verbo por label, en español.

## Evidence on Hand

- `app.css`: tokens reales (`--bg-base #0E0F11`, `--mint #60e4cc`, radios, sombras, breakpoints).
- `TASTE.md`: dirección "instrumento de estudio" con evidencia de peers (Ableton, Houdini, Blender).
- `DESIGN.md`: sistema visual grounded en el CSS.
- `fonts/`: 13 familias woff2 locales.
- Tests: 46/46 (`node --test test/`).

## Product Principles

1. El lienzo gana; el chrome sirve a la palabra.
2. Color = estado, nunca adorno.
3. La densidad es la feature; si cede algo, cede contenido, no la grilla.
4. Manipulación directa: drag, scrub, hover; sin cambiar de modo.
5. Cero decoración: nada que no comunique un estado real.

## Accessibility & Inclusion

WCAG AA: 4.5:1 texto normal, 3:1 grande. Foco visible siempre. Keyboard-first. Contrastes medidos con `contrast-check.py`.