---
version: 1
slug: "taste-skill-start-worktop-opening-html"
primary_target: ".taste-skill/start/worktop/opening.html"
related_targets: []
---

# Surface brief: prueba de taste (opening.html)

Mode: Operate. Audience: operator designing the app's visual identity.

## Scope

Rediseño de la prueba visual de taste (`/.taste-skill/start/worktop/opening.html`) dentro del mundo ya fijado por TASTE.md. Reemplaza el look actual (cajas redondeadas, subtítulo) por el mundo cuadrado del operator.

## Direction contract

**THESIS:** Un instrumento cuadrado donde la única voz display es la palabra del lienzo. Rehusa el look SaaS de cards redondeadas.

**OWN-WORLD:** Neutros graphite (`#0E0F11`/`#15171A`/`#1D2025`) + acento menta `#60e4cc`. Display: Bebas Neue. Identidad: la C de nodos. Esquinas 0px, hairlines `--border`, números tabulares.

**STORY:** El operador ve la palabra como obra, herramientas planas bajo el header, y la señal viva. Sabe que el lienzo es el héroe y las tools son planas, sin cajas.

**FIRST VIEWPORT:** Header con C de nodos + "Cinetika" (sin subtítulo). Debajo, fila de herramientas planas. Lienzo con la palabra en Bebas + traza de señal. Hints de teclado al pie.

**FORM:** worktop (layout elegido con style.mjs). seed: none (pinned). Pinned por el operator: "logo y título me gustan", "quitar el editor tipográfico cinético", "bordes redondeados = slop de IA".

**FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

## Constraints

- Cero border-radius en contenedores y controles.
- Sin subtítulo "editor tipográfico cinético".
- Conservar C de nodos + título.
- Fuente display: Bebas Neue (ya en `fonts/`), no Inter chrome.
