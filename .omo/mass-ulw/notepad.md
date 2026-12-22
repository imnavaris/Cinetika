# Ultrawork Notepad — Auditar y mejorar Cinetika a fondo (bugs, perf, persistencia, lógica, a11y, seguridad, tests)
Started: 2026-12-22

## Tier
HEAVY — multi-file, security, auditoría completa, usuario pidió exhaustividad.

## Skills
- mass-ulw (r3): orquestación DAG de este trabajo
- programming (r3): tests/specs del repo
- debugging (r3): bugs
- a11y-critic / a11y-code-review (r0): accesibilidad
- security-audit (r0): seguridad
- performance-profiling (r0): perf

## Plan (discovery run)
1. Baseline: npm run check antes de editar.
2. Run discovery (5 audit nodes read-only + 1 síntesis) -> .omo/mass-ulw/discovery/*.md
3. Leer plan priorizado; run 2: lanes de fix con write scopes disjuntos (app.js | src/ | test/ | css+html).
4. QA por surface real (browser via omowright) + tests.
5. Limpieza + commit por incremento.

## Success criteria + QA scenarios
(From goal: baseline check verde; fixes con tests roto-verde; app carga sin errores de consola; suite+check verdes; sin recursos huérfanos.)

## Now
Bootstrap: goal registrado, notepad creado, lanzo run de discovery.

## Todo
Discovery nodes -> síntesis -> run de fixes -> QA -> cierre.

## Findings
- Repo: vanilla JS PWA, sin bundler. Tests: node:test en test/.
- npm run check = prettier --check + node --check + node --test test/

## Learnings
(más abajo)
