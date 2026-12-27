# DESIGN.md — Cinetika

## Overview

Estudio tipográfico cinético nodal con estética neo-brutalista arquitectónica.
Un solo HTML servido, sin build, sin dependencias. Superficies abiertas,
reglas estructurales de 1 px únicamente en los límites de zona, gradiente mesh
atmosférico con tramado ordenado Bayer (dithering) y acento azul cobalto
eléctrico (`#001AFF`) sobre concreto claro (`#EBEBE7`), más contraparte oscura
`Beton` (`#0A0A0D` + `#C8FF00`).

## Principios

1. **Menos contenedores, más estructura.** Bordes solo en límites de zona;
   nada de cajas dentro de cajas ni relleno decorativo.
2. **Brutalismo con textura real.** Gradient mesh suave + dithering ordenado
   Bayer 4×4 en el escenario, el grafo, los encabezados del manual y la galería.
3. **Escala tipográfica estricta (4 niveles).** Display en `Syne` / `Bebas Neue`
   para titulares y familias; cuerpo legible en `Archivo` (`14px`, `tabular-nums`,
   cero `monospace`).
4. **Movimiento fluido y táctil.** Transiciones suaves de 160–240 ms con curva
   `cubic-bezier(0.22, 1, 0.36, 1)`, anuladas automáticamente bajo `.no-motion`
   y `prefers-reduced-motion: reduce`.
5. **Lenguaje claro y visual.** Manual con vistas previas renderizadas en vivo,
   presets clicables con títulos cromáticos y cero símbolos crípticos (`∅ → ∅`).

## Temas

- **`Brut` (predeterminado)**: `#EBEBE7` base, `#F5F5F2` panel, `#0B0B0D` tinta, `#001AFF` acento cobalto.
- **`Beton`**: `#0A0A0D` base, `#111115` panel, `#F3F3EE` tinta, `#C8FF00` acento ácido.
- **`Patch`, `Orbit`, `Carbon`, `Studio`**: variantes oscuras actualizadas con los mismos tokens de mesh y dithering.

## Escala tipográfica

- `--fs-xs`: `12px` (telemetría, contadores, leyendas)
- `--fs-sm`: `var(--ui, 14px)` (cuerpo, controles, botones, campos)
- `--fs-md`: `18px` (títulos de diálogo, encabezados de familia y tutorial)
- `--fs-lg`: `clamp(26px, 3.2vw, 38px)` (titulares del manual y galería)
