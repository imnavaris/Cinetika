# Reglas del repo

## Tooling

- SIEMPRE usar `rg` (ripgrep) y alternativas Rust ultrarrápidas (`fd`, `sd`, `jq`, `eza`, `bat`) antes que tools genéricas (`grep`, `find`, `sed`, `cat`, `ls`, Python ad-hoc).
- Excepción: scripts commiteados que deban correr en máquinas sin esas herramientas pueden usar `grep`/`find` portables.