# Handoff — Cinetika, verificación visual del diseño

Para retomar el trabajo en una sesión nueva. Pegar este archivo como contexto.

## Proyecto
- Repo: `~/Proyectos/Cinetika`, rama `main`, remote `github.com/imnavaris/Cinetika` (privado).
- App servida con `python3 servidor.py` en `http://localhost:8000`.
- Tests: `node --test test/` → 46/46.

## Dirección de diseño (ya aplicada, NO rediseñar de cero)
Vivir en `TASTE.md` y `DESIGN.md`. "Instrumento de estudio":
- Mundo cuadrado: `border-radius:0` en contenedores/controles. Puertos y dot conservan forma (vocabulario de tipo).
- Chrome: Archivo. Display: Bebas Neue (la palabra del lienzo es contenido, no chrome).
- Acento: `--mint #60e4cc`. Tema oscuro. Densidad como feature. Color = estado.

## Tarea
Loop de verificación visual: capturar la UI, leer la imagen, refinar contra la dirección.

## Herramientas que funcionan
- Obscura (headless, Rust, renderiza canvas): `/tmp/opencode/obscura/obscura`. Captura: `obscura fetch http://localhost:8000 --allow-private-network --screenshot out.png --wait 5 --timeout 25 --quiet`. Ojo: el tema oscuro renderiza dark-on-dark (poco confiable); el truco de fondo blanco (`--eval "document.body.style.background='#fff'"`) revela la estructura. Colores/radios salen del CSS, no de la captura oscura.
- impeccable (skill en `.opencode/skills/impeccable`): `detect --json <file>` para anti-patterns.
- contrast-check: `~/Proyectos/NavarisOS/skills/antislop/contrast-check.py "#FG" "#BG"`.
- ImageMagick (`magick`/`convert`) para píxeles/radios.

## Blockers (no re-caer)
- Zen headless NO composa (capturas negras/vacías). No usar Zen headless.
- Las imágenes se podan si el contexto del request es enorme ("removed to reduce the request size"). Sesión nueva con contexto chico = OK.
- `pkill -f` con pattern que matchee el propio comando mata el shell. Matar por PID.

## Próximos pasos
1. Levantar `servidor.py` (puerto 8000).
2. Capturar la app (Obscura; fondo blanco para estructura + CSS para colores).
3. Verificar contra la dirección: esquinas cuadradas, Archivo en chrome, Bebas en display, C de nodos, acento menta.
4. Refinar lo que falle; commitear (conventional, type en inglés, body en español).
5. `impeccable detect` + `node --test test/` antes de cerrar.

## Reglas del repo
- Responder en español, caveman, ponytail full.
- Conventional commits, type en inglés, body en español. Sin `--no-verify`.
- Sin comments nuevos en código. Nombres en español. No borrar `old/index.html`.