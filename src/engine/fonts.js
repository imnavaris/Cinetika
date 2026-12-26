import { types, blends, colors, fam, registry } from '../grafos.js';

const fonts = [
    'Inter',
    'Space Grotesk',
    'Archivo',
    'Archivo Black',
    'IBM Plex Sans Condensed',
    'Syne',
    'Bebas Neue',
    'Playfair Display',
    'Cormorant Garamond',
    'Fraunces',
    'Cinzel',
    'Georgia',
    'Space Mono',
    'Courier Prime',
  ],
  families = [
    'Generadores',
    'Geometría',
    'Modificadores',
    'Composición y lógica',
    'Expresiones y señales',
    'Salida y render',
  ],
  ptype = {
    G: 'Glifos',
    P: 'Trazo',
    X: 'Conexión libre',
    F: 'Campo',
    S: 'Señal',
    I: 'Imagen',
    A: 'Imagen / Glifos',
  },
  pc = { X: 2, G: 0, P: 1, F: 3, S: 4, I: 5, A: 5 },
  symbols = types.map((_, i) => 'op' + i),
  blendOps =
    'source-over multiply screen lighter overlay difference exclusion darken lighten color-dodge color-burn hard-light soft-light xor'.split(
      ' ',
    ),
  blend = (s) => blendOps[blends.split('|').indexOf(s)] || 'source-over';

const color = (i) => colors[fam.indexOf(registry[i].family)];

const cssv = (k) =>
  getComputedStyle(document.documentElement).getPropertyValue(k).trim();

export { fonts, blend, cssv, symbols, families, ptype, color, pc, blendOps };
