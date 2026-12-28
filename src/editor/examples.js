import { uid, copy, PI } from '../ui/base.js';
import { corners, def, formats } from '../grafos.js';
import { nodes, order, edges, make } from '../engine/graph.js';
import { cardHeight } from '../components/node.js';
import { session } from '../session.js';
import { getPref } from './preferences.js';

const categories = [
  'Cinética',
  'Geometría',
  'Editorial',
  'Grillas y tramas',
  'Física y partículas',
  'Pulso y ondas',
  'Óptica y distorsión',
  'Experimental',
];

const BASE_DEMOS = [
  ['Cinta en curva', 'Cinética'],
  ['Grilla en onda', 'Cinética'],
  ['Toroide', 'Geometría'],
  ['Nudo armónico', 'Geometría'],
  ['Falla tectónica', 'Grillas y tramas'],
  ['Doble hélice', 'Geometría'],
  ['Pez tipográfico', 'Geometría'],
  ['Sinusoide vertical', 'Cinética'],
  ['Bloques en diferencia', 'Experimental'],
  ['Lluvia tipográfica', 'Física y partículas'],
  ['Fuente de partículas', 'Física y partículas'],
  ['Constelación Voronoi', 'Física y partículas'],
  ['Pulso en cascada', 'Pulso y ondas'],
  ['Morfología en onda', 'Cinética'],
  ['Prisma de ocho lados', 'Óptica y distorsión'],
  ['Afiche duotono', 'Editorial'],
  ['Túnel espiral', 'Óptica y distorsión'],
  ['Ruido en la señal', 'Experimental'],
  ['Anillos en órbita', 'Geometría'],
  ['Mosaico de espejos', 'Óptica y distorsión'],
  ['Isolíneas topográficas', 'Grillas y tramas'],
  ['Trama líquida', 'Óptica y distorsión'],
  ['Campos en fase', 'Pulso y ondas'],
  ['Siluetas en transición', 'Geometría'],
  ['Franjas brutalistas', 'Editorial'],
  ['Órbita en tres tiempos', 'Experimental'],
  ['Trama de puntos', 'Grillas y tramas'],
  ['Regla fluida', 'Óptica y distorsión'],
  ['Explosión simétrica', 'Física y partículas'],
  ['Sismógrafo tipográfico', 'Pulso y ondas'],
  ['Mosaico de líneas', 'Grillas y tramas'],
  ['Capas en contrafase', 'Editorial'],
  ['Órbita en duotono', 'Grillas y tramas'],
  ['Simetría radial', 'Editorial'],
];

const EXTRA_DEMOS = [
  // Cinética (10 → total 14)
  {
    title: 'Deslizamiento horizontal',
    cat: 'Cinética',
    kind: 'wave',
    texto: 'MOVIMIENTO ',
    modo: 'matrix',
    objetivo: 'Posición X',
    forma: 'Seno',
    eje: 'row',
    amp: 95,
    freq: 0.22,
    vel: 1.8,
    filas: 18,
    cols: 16,
    size: 28,
    lead: 54,
    font: 'Archivo Black',
    bg: '#ebebe7',
    fg: '#0b0b0d',
  },
  {
    title: 'Escala en cadena',
    cat: 'Cinética',
    kind: 'wave',
    texto: 'RITMO · ',
    modo: 'text',
    objetivo: 'Escala',
    forma: 'Triángulo',
    eje: 'i',
    amp: 0.52,
    freq: 0.28,
    vel: 2.2,
    copias: 16,
    size: 42,
    font: 'Syne',
    bg: '#0a0a0d',
    fg: '#c8ff00',
  },
  {
    title: 'Rotación por columna',
    cat: 'Cinética',
    kind: 'wave',
    texto: 'EJE ',
    modo: 'matrix',
    objetivo: 'Rotación',
    forma: 'Coseno',
    eje: 'col',
    amp: 0.9,
    freq: 0.3,
    vel: 1.9,
    filas: 16,
    cols: 14,
    size: 34,
    lead: 62,
    font: 'Archivo Black',
    bg: '#f5f5f2',
    fg: '#001aff',
  },
  {
    title: 'Tracking alterno',
    cat: 'Cinética',
    kind: 'wave',
    texto: 'ESPACIO Y FORMA',
    modo: 'matrix',
    objetivo: 'Tracking por fila',
    forma: 'Seno',
    eje: 'row',
    amp: 34,
    freq: 0.32,
    vel: 1.6,
    filas: 26,
    cols: 24,
    size: 18,
    lead: 36,
    font: 'Space Mono',
    bg: '#0b0b0d',
    fg: '#f3f3ee',
  },
  {
    title: 'Relevo diagonal',
    cat: 'Cinética',
    kind: 'expr',
    texto: 'RELEVO ',
    copias: 24,
    size: 32,
    font: 'Archivo Black',
    x: '110 + 860 * mod(u + t * 0.14, 1)',
    y: '140 + 1070 * (0.5 + 0.42 * sin(u * TAU * 2 - t * 1.9))',
    rot: '0.28 * cos(u * TAU * 2 - t * 1.9)',
    bg: '#ebebe7',
    fg: '#e01e00',
    stops: ['#e01e00', '#0b0b0d', '#001aff'],
  },
  {
    title: 'Cinta circular rápida',
    cat: 'Cinética',
    kind: 'path',
    texto: 'GIRO CONTINUO · ',
    shape: 'Círculo',
    radio: 380,
    copias: 20,
    size: 28,
    font: 'Bebas Neue',
    lfoFreq: 0.16,
    spacing: 1.8,
    bg: '#0a0a0d',
    fg: '#f3f3ee',
    echo: true,
    echoColor: '#001aff',
  },
  {
    title: 'Bucle en infinito',
    cat: 'Cinética',
    kind: 'path',
    texto: 'INFINITO · ',
    shape: 'Infinito',
    radio: 420,
    copias: 22,
    size: 26,
    font: 'Syne',
    lfoFreq: 0.12,
    spacing: 1.7,
    bg: '#f5f5f2',
    fg: '#0b0b0d',
    stops: ['#001aff', '#e01e00'],
  },
  {
    title: 'Péndulo de columnas',
    cat: 'Cinética',
    kind: 'expr',
    texto: 'COLUMNA ',
    copias: 20,
    size: 34,
    font: 'Bebas Neue',
    x: '140 + 800 * u',
    y: '675 + 360 * sin(u * TAU + t * 2.1)',
    scaleY: '1 + 0.55 * abs(cos(u * TAU + t * 2.1))',
    bg: '#ebebe7',
    fg: '#0b0b0d',
  },
  {
    title: 'Pulso de opacidad',
    cat: 'Cinética',
    kind: 'wave',
    texto: 'SEÑAL ',
    modo: 'matrix',
    objetivo: 'Opacidad',
    forma: 'Sierra',
    eje: 'r',
    amp: 0.85,
    freq: 0.24,
    vel: 2.0,
    filas: 20,
    cols: 16,
    size: 30,
    lead: 52,
    font: 'Archivo Black',
    bg: '#0a0a0d',
    fg: '#f3f3ee',
  },
  {
    title: 'Deriva vertical',
    cat: 'Cinética',
    kind: 'expr',
    texto: 'DERIVA · ',
    copias: 18,
    size: 42,
    font: 'Archivo Black',
    x: '540 + 300 * cos(u * TAU * 3 + t * 1.1)',
    y: 'mod(u * 1350 + t * 180, 1350)',
    rot: '0.18 * sin(t * 2 + u * 8)',
    bg: '#0b0b0d',
    fg: '#c8ff00',
    echo: true,
    echoColor: '#001aff',
  },

  // Geometría (8 → total 14)
  {
    title: 'Polígono hexagonal',
    cat: 'Geometría',
    kind: 'path',
    texto: 'HEXÁGONO · ',
    shape: 'Polígono',
    lados: 6,
    radio: 400,
    copias: 24,
    size: 24,
    font: 'Space Mono',
    lfoFreq: 0.1,
    spacing: 1.7,
    bg: '#f5f5f2',
    fg: '#001aff',
  },
  {
    title: 'Superelipse en rotación',
    cat: 'Geometría',
    kind: 'path',
    texto: 'CURVA LAME · ',
    shape: 'Superelipse',
    radio: 410,
    paramA: 3,
    paramB: 3,
    copias: 22,
    size: 24,
    font: 'Archivo Black',
    lfoFreq: 0.11,
    spacing: 1.9,
    bg: '#0a0a0d',
    fg: '#f3f3ee',
    raster: true,
    stroke: '#c8ff00',
  },
  {
    title: 'Estrella de cinco puntas',
    cat: 'Geometría',
    kind: 'path',
    texto: 'ESTRELLA · ',
    shape: 'Estrella',
    lados: 5,
    radio: 430,
    copias: 22,
    size: 24,
    font: 'Syne',
    lfoFreq: 0.13,
    spacing: 1.8,
    bg: '#ebebe7',
    fg: '#e01e00',
  },
  {
    title: 'Nudo de trébol',
    cat: 'Geometría',
    kind: 'path',
    texto: 'TRÉBOL · ',
    shape: 'Lissajous',
    paramA: 2,
    paramB: 3,
    radio: 420,
    copias: 24,
    size: 24,
    font: 'Archivo',
    lfoFreq: 0.12,
    spacing: 1.7,
    bg: '#0b0b0d',
    fg: '#c8ff00',
  },
  {
    title: 'Silueta de gato',
    cat: 'Geometría',
    kind: 'path',
    texto: 'FELINO · ',
    shape: 'Gato',
    radio: 430,
    copias: 22,
    size: 24,
    font: 'Syne',
    lfoFreq: 0.11,
    spacing: 1.8,
    bg: '#ebebe7',
    fg: '#0b0b0d',
    stops: ['#0b0b0d', '#001aff'],
  },
  {
    title: 'Mariposa vectorial',
    cat: 'Geometría',
    kind: 'path',
    texto: 'MARIPOSA · ',
    shape: 'Mariposa',
    radio: 440,
    copias: 24,
    size: 22,
    font: 'Syne',
    lfoFreq: 0.1,
    spacing: 1.7,
    bg: '#f5f5f2',
    fg: '#6d00ff',
  },
  {
    title: 'Reloj polar',
    cat: 'Geometría',
    kind: 'dial',
    radio: 390,
    paso: 12,
    formato: 'numérico',
    orient: 'radial',
    size: 30,
    font: 'Bebas Neue',
    bg: '#0a0a0d',
    fg: '#f3f3ee',
    accent: '#c8ff00',
    lfoFreq: 0.08,
  },
  {
    title: 'Espiral de Arquímedes',
    cat: 'Geometría',
    kind: 'spiral',
    texto: 'ARQUÍMEDES · ',
    spiral: 'Arquímedes',
    vueltas: 4.2,
    r0: 36,
    r1: 455,
    copias: 28,
    size: 24,
    font: 'Archivo Black',
    bg: '#ebebe7',
    fg: '#001aff',
    lfoFreq: 0.11,
  },

  // Editorial (10 → total 14)
  {
    title: 'Titular con eco',
    cat: 'Editorial',
    kind: 'wave',
    texto: 'PRENSA\nVIVA',
    modo: 'text',
    objetivo: 'Posición X',
    forma: 'Seno',
    eje: 'i',
    amp: 48,
    freq: 0.25,
    vel: 1.5,
    copias: 1,
    size: 170,
    font: 'Archivo Black',
    bg: '#ebebe7',
    fg: '#0b0b0d',
    echo: true,
    echoColor: '#e01e00',
    frame: 'Marco',
    border: '#0b0b0d',
  },
  {
    title: 'Cartel con arco',
    cat: 'Editorial',
    kind: 'stagger',
    texto: 'EDICIÓN ',
    patron: 'Hexagonal',
    cant: 78,
    radio: 420,
    size: 42,
    font: 'Bebas Neue',
    curva: 'Elástica',
    orden: 'Centro',
    bg: '#f5f5f2',
    fg: '#0b0b0d',
    frame: 'Arco',
    border: '#001aff',
  },
  {
    title: 'Díptico de contraste',
    cat: 'Editorial',
    kind: 'blend',
    textoA: 'LUZ ',
    textoB: 'SOMBRA ',
    modo: 'Diferencia',
    size: 64,
    filas: 16,
    cols: 10,
    lead: 72,
    font: 'Archivo Black',
    bg: '#f5f5f2',
    colorA: '#001aff',
    colorB: '#e01e00',
    frame: 'Marco',
    border: '#0b0b0d',
  },
  {
    title: 'Columna suiza',
    cat: 'Editorial',
    kind: 'wave',
    texto: 'SISTEMA TIPOGRÁFICO · ',
    modo: 'matrix',
    objetivo: 'Posición X',
    forma: 'Coseno',
    eje: 'row',
    amp: 40,
    freq: 0.18,
    vel: 1.3,
    filas: 20,
    cols: 22,
    size: 22,
    lead: 54,
    font: 'IBM Plex Sans Condensed',
    bg: '#ebebe7',
    fg: '#0b0b0d',
    frame: 'Marco',
    border: '#e01e00',
  },
  {
    title: 'Portada en franjas',
    cat: 'Editorial',
    kind: 'blend',
    textoA: 'FORMA ',
    textoB: 'RITMO ',
    modo: 'Exclusión',
    size: 58,
    filas: 18,
    cols: 12,
    lead: 64,
    font: 'Archivo Black',
    bg: '#0a0a0d',
    colorA: '#c8ff00',
    colorB: '#f3f3ee',
    frame: 'Franjas',
    border: '#c8ff00',
  },
  {
    title: 'Afiche en círculo',
    cat: 'Editorial',
    kind: 'path',
    texto: 'TIPOGRAFÍA EXPERIMENTAL · ',
    shape: 'Círculo',
    radio: 340,
    copias: 16,
    size: 26,
    font: 'Syne',
    lfoFreq: 0.09,
    spacing: 1.8,
    bg: '#0a0a0d',
    fg: '#f3f3ee',
    frame: 'Círculo',
    border: '#c8ff00',
  },
  {
    title: 'Márgenes de registro',
    cat: 'Editorial',
    kind: 'wave',
    texto: 'ARCHIVO 01 · ',
    modo: 'matrix',
    objetivo: 'Escala',
    forma: 'Seno',
    eje: 'row',
    amp: 0.35,
    freq: 0.2,
    vel: 1.6,
    filas: 16,
    cols: 14,
    size: 28,
    lead: 60,
    font: 'Space Mono',
    bg: '#f5f5f2',
    fg: '#001aff',
    frame: 'Marco',
    border: '#001aff',
  },
  {
    title: 'Duotono carmesí',
    cat: 'Editorial',
    kind: 'halftone',
    texto: 'IMPRESIÓN ',
    modo: 'Duotono',
    cell: 9,
    angle: 15,
    light: '#f5f5f2',
    dark: '#b8001f',
    bg: '#0b0b0d',
    fg: '#f5f5f2',
    size: 46,
    filas: 16,
    cols: 12,
    lead: 64,
    font: 'Archivo Black',
    frame: 'Marco',
    border: '#b8001f',
  },
  {
    title: 'Bloques editoriales',
    cat: 'Editorial',
    kind: 'stagger',
    texto: 'FOLIO ',
    patron: 'Filotaxis',
    cant: 96,
    radio: 430,
    size: 32,
    font: 'Archivo Black',
    curva: 'Rebote',
    orden: 'Índice',
    bg: '#0b0b0d',
    fg: '#f3f3ee',
    frame: 'Marco',
    border: '#f3f3ee',
  },
  {
    title: 'Sello concéntrico',
    cat: 'Editorial',
    kind: 'dial',
    radio: 350,
    paso: 15,
    formato: 'alfabético',
    orient: 'tangente',
    size: 34,
    font: 'Archivo Black',
    bg: '#ebebe7',
    fg: '#0b0b0d',
    accent: '#e01e00',
    lfoFreq: 0.07,
    frame: 'Círculo',
    border: '#0b0b0d',
  },

  // Grillas y tramas (9 → total 14)
  {
    title: 'Trama cruzada densa',
    cat: 'Grillas y tramas',
    kind: 'halftone',
    texto: 'TRAMA ',
    modo: 'Trama cruzada',
    cell: 10,
    angle: 45,
    light: '#f5f5f2',
    dark: '#0b0b0d',
    bg: '#ebebe7',
    fg: '#0b0b0d',
    size: 40,
    filas: 18,
    cols: 14,
    lead: 54,
    font: 'Archivo Black',
  },
  {
    title: 'Líneas inclinadas',
    cat: 'Grillas y tramas',
    kind: 'halftone',
    texto: 'LÍNEA ',
    modo: 'Líneas',
    cell: 11,
    angle: 30,
    light: '#0a0a0d',
    dark: '#c8ff00',
    bg: '#0a0a0d',
    fg: '#f3f3ee',
    size: 44,
    filas: 16,
    cols: 12,
    lead: 58,
    font: 'Bebas Neue',
  },
  {
    title: 'Puntos cobalto',
    cat: 'Grillas y tramas',
    kind: 'halftone',
    texto: 'PUNTO ',
    modo: 'Puntos',
    cell: 12,
    angle: 20,
    light: '#ebebe7',
    dark: '#001aff',
    bg: '#ebebe7',
    fg: '#0b0b0d',
    size: 44,
    filas: 16,
    cols: 12,
    lead: 58,
    font: 'Archivo Black',
  },
  {
    title: 'Grilla con umbral',
    cat: 'Grillas y tramas',
    kind: 'mask',
    texto: 'SÍ / NO ',
    algo: 'Simplex',
    escala: 2.8,
    vel: 0.45,
    granularidad: 'Palabra',
    umbral: 0.48,
    size: 28,
    lead: 36,
    font: 'Archivo Black',
    bg: '#0a0a0d',
    fg: '#c8ff00',
  },
  {
    title: 'Bandas celulares',
    cat: 'Grillas y tramas',
    kind: 'mask',
    texto: 'CELDA ',
    algo: 'Voronoi',
    escala: 3.6,
    vel: 0.5,
    granularidad: 'Carácter',
    umbral: 0.48,
    lfoUmbral: true,
    size: 26,
    lead: 34,
    font: 'Space Mono',
    bg: '#f5f5f2',
    fg: '#001aff',
  },
  {
    title: 'Anillos de densidad',
    cat: 'Grillas y tramas',
    kind: 'mask',
    texto: 'DENSIDAD ',
    algo: 'Anillos',
    escala: 3.8,
    vel: 0.6,
    granularidad: 'Palabra',
    umbral: 0.46,
    size: 24,
    lead: 34,
    font: 'Archivo Black',
    bg: '#ebebe7',
    fg: '#0b0b0d',
  },
  {
    title: 'Isolíneas FBM',
    cat: 'Grillas y tramas',
    kind: 'contour',
    texto: 'COTA · ',
    algo: 'FBM',
    niveles: 6,
    escala: 2.3,
    vel: 0.42,
    bg: '#0a0a0d',
    fg: '#f3f3ee',
    stops: ['#001aff', '#c8ff00', '#f3f3ee'],
  },
  {
    title: 'Contornos radiales',
    cat: 'Grillas y tramas',
    kind: 'contour',
    texto: 'RELIEVE · ',
    algo: 'Anillos',
    niveles: 5,
    escala: 2.8,
    vel: 0.5,
    bg: '#f5f5f2',
    fg: '#0b0b0d',
    stops: ['#0b0b0d', '#e01e00', '#001aff'],
  },
  {
    title: 'Mosaico regular',
    cat: 'Grillas y tramas',
    kind: 'kaleido',
    texto: 'MOD ',
    tileMode: 'Mosaico',
    rx: 3,
    ry: 3,
    sectores: 4,
    size: 44,
    font: 'Archivo Black',
    bg: '#ebebe7',
    fg: '#0b0b0d',
  },

  // Física y partículas (10 → total 14)
  {
    title: 'Rebote lateral',
    cat: 'Física y partículas',
    kind: 'physics',
    texto: 'IMPACTO ',
    filas: 7,
    cols: 12,
    lead: 118,
    size: 42,
    font: 'Archivo Black',
    gx: 140,
    gy: 90,
    wind: 45,
    turb: 32,
    spring: 32,
    collide: true,
    bg: '#ebebe7',
    fg: '#001aff',
  },
  {
    title: 'Resorte en calma',
    cat: 'Física y partículas',
    kind: 'physics',
    texto: 'ELÁSTICO ',
    filas: 8,
    cols: 14,
    lead: 108,
    size: 38,
    font: 'Syne',
    gx: 0,
    gy: 60,
    wind: -25,
    turb: 40,
    spring: 54,
    collide: true,
    bg: '#0a0a0d',
    fg: '#f3f3ee',
  },
  {
    title: 'Viento cruzado',
    cat: 'Física y partículas',
    kind: 'physics',
    texto: 'VIENTO ',
    filas: 8,
    cols: 14,
    lead: 108,
    size: 38,
    font: 'Bebas Neue',
    gx: 60,
    gy: 120,
    wind: 95,
    turb: 55,
    spring: 28,
    collide: false,
    bg: '#f5f5f2',
    fg: '#0b0b0d',
  },
  {
    title: 'Tormenta de lluvia',
    cat: 'Física y partículas',
    kind: 'particles',
    texto: 'GOTA ',
    patron: 'Lluvia',
    cant: 90,
    vel: 240,
    grav: 190,
    disp: 26,
    vida: 3.0,
    size: 28,
    font: 'Space Mono',
    bg: '#0a0a0d',
    fg: '#60e4cc',
    echo: true,
    echoColor: '#001aff',
  },
  {
    title: 'Órbita de chispas',
    cat: 'Física y partículas',
    kind: 'particles',
    texto: 'ÓRBITA ',
    patron: 'Órbita',
    cant: 96,
    vel: 190,
    grav: 0,
    disp: 50,
    vida: 4.0,
    size: 30,
    font: 'Archivo Black',
    bg: '#0b0b0d',
    fg: '#c8ff00',
    echo: true,
    echoColor: '#d9006c',
  },
  {
    title: 'Estallido central',
    cat: 'Física y partículas',
    kind: 'particles',
    texto: 'PULSO ',
    patron: 'Explosión',
    cant: 84,
    vel: 250,
    grav: 60,
    disp: 360,
    vida: 2.6,
    size: 28,
    font: 'Archivo Black',
    bg: '#ebebe7',
    fg: '#e01e00',
  },
  {
    title: 'Fuente en vórtice',
    cat: 'Física y partículas',
    kind: 'particles',
    texto: 'REMOLINO ',
    patron: 'Fuente',
    cant: 80,
    vel: 220,
    grav: 80,
    disp: 65,
    vida: 3.2,
    size: 24,
    font: 'Syne',
    bg: '#0a0a0d',
    fg: '#f3f3ee',
    attractor: 'Vórtice',
  },
  {
    title: 'Filotaxis en lente',
    cat: 'Física y partículas',
    kind: 'voronoi',
    texto: 'SEMILLA ',
    patron: 'Filotaxis',
    cant: 130,
    radio: 430,
    size: 24,
    font: 'Archivo',
    attr: 'Lente',
    bg: '#f5f5f2',
    fg: '#0b0b0d',
  },
  {
    title: 'Hexágonos repelidos',
    cat: 'Física y partículas',
    kind: 'voronoi',
    texto: 'REPULSIÓN ',
    patron: 'Hexagonal',
    cant: 100,
    radio: 430,
    size: 26,
    font: 'Bebas Neue',
    attr: 'Repeler',
    bg: '#0b0b0d',
    fg: '#c8ff00',
  },
  {
    title: 'Muestreo Halton',
    cat: 'Física y partículas',
    kind: 'voronoi',
    texto: 'CAMPO ',
    patron: 'Halton',
    cant: 120,
    radio: 420,
    size: 26,
    font: 'Space Mono',
    attr: 'Atraer',
    bg: '#ebebe7',
    fg: '#001aff',
  },

  // Pulso y ondas (11 → total 14)
  {
    title: 'Seno armónico',
    cat: 'Pulso y ondas',
    kind: 'wave',
    texto: 'SENO · ',
    modo: 'matrix',
    objetivo: 'Posición Y',
    forma: 'Seno',
    eje: 'col',
    amp: 52,
    freq: 0.34,
    vel: 2.1,
    filas: 18,
    cols: 18,
    size: 24,
    lead: 52,
    font: 'Archivo Black',
    bg: '#f5f5f2',
    fg: '#001aff',
  },
  {
    title: 'Onda cuadrada',
    cat: 'Pulso y ondas',
    kind: 'wave',
    texto: 'PULSO ',
    modo: 'matrix',
    objetivo: 'Posición Y',
    forma: 'Cuadrada',
    eje: 'col',
    amp: 46,
    freq: 0.44,
    vel: 4.6,
    filas: 18,
    cols: 16,
    size: 24,
    lead: 56,
    font: 'Space Mono',
    bg: '#0a0a0d',
    fg: '#c8ff00',
  },
  {
    title: 'Diente de sierra',
    cat: 'Pulso y ondas',
    kind: 'wave',
    texto: 'SIERRA ',
    modo: 'matrix',
    objetivo: 'Posición X',
    forma: 'Sierra',
    eje: 'row',
    amp: 78,
    freq: 0.32,
    vel: 2.4,
    filas: 18,
    cols: 16,
    size: 24,
    lead: 56,
    font: 'Archivo Black',
    bg: '#ebebe7',
    fg: '#e01e00',
  },
  {
    title: 'Interferencia doble',
    cat: 'Pulso y ondas',
    kind: 'field',
    texto: 'INTERFERENCIA ',
    algoA: 'Ondas seno',
    algoB: 'Ondas seno',
    op: 'ADD',
    modoVec: 'Gradiente',
    fx: 72,
    fy: 72,
    size: 22,
    lead: 36,
    font: 'Archivo Black',
    bg: '#0b0b0d',
    fg: '#f3f3ee',
    stops: ['#001aff', '#60e4cc', '#f3f3ee'],
  },
  {
    title: 'Anillos en suma',
    cat: 'Pulso y ondas',
    kind: 'field',
    texto: 'ONDA ',
    algoA: 'Anillos',
    algoB: 'Simplex',
    op: 'MULTIPLY',
    modoVec: 'Escalar',
    fx: 68,
    fy: 68,
    size: 26,
    lead: 38,
    font: 'Syne',
    bg: '#f5f5f2',
    fg: '#0b0b0d',
    stops: ['#0b0b0d', '#001aff'],
  },
  {
    title: 'Cascada inversa',
    cat: 'Pulso y ondas',
    kind: 'stagger',
    texto: 'RETORNO ',
    patron: 'Hexagonal',
    cant: 92,
    radio: 430,
    size: 32,
    font: 'Archivo Black',
    curva: 'Desacelerar',
    orden: 'Inverso',
    bg: '#0a0a0d',
    fg: '#f3f3ee',
  },
  {
    title: 'Cascada aleatoria',
    cat: 'Pulso y ondas',
    kind: 'stagger',
    texto: 'AZAR ',
    patron: 'Filotaxis',
    cant: 108,
    radio: 440,
    size: 28,
    font: 'Space Mono',
    curva: 'Rebote',
    orden: 'Aleatorio',
    bg: '#ebebe7',
    fg: '#001aff',
  },
  {
    title: 'Pulso por palabra',
    cat: 'Pulso y ondas',
    kind: 'stagger',
    texto: 'TIEMPO COMPÁS ',
    patron: 'Halton',
    cant: 88,
    radio: 420,
    size: 30,
    font: 'Bebas Neue',
    curva: 'Suave',
    orden: 'Palabra',
    bg: '#f5f5f2',
    fg: '#e01e00',
  },
  {
    title: 'Gradiente en fase',
    cat: 'Pulso y ondas',
    kind: 'field',
    texto: 'FASE ',
    algoA: 'Ondas seno',
    algoB: 'Anillos',
    op: 'LERP',
    modoVec: 'Curl',
    fx: 80,
    fy: 60,
    size: 24,
    lead: 36,
    font: 'Archivo Black',
    bg: '#0a0a0d',
    fg: '#c8ff00',
    stops: ['#c8ff00', '#001aff', '#e01e00'],
  },
  {
    title: 'Marea de ruido suave',
    cat: 'Pulso y ondas',
    kind: 'wave',
    texto: 'MAREA ',
    modo: 'matrix',
    objetivo: 'Posición Y',
    forma: 'Ruido suave',
    eje: 'col',
    amp: 60,
    freq: 0.2,
    vel: 1.5,
    filas: 20,
    cols: 16,
    size: 24,
    lead: 50,
    font: 'Syne',
    bg: '#ebebe7',
    fg: '#0b0b0d',
  },
  {
    title: 'Expansión radial',
    cat: 'Pulso y ondas',
    kind: 'wave',
    texto: 'RADIAL ',
    modo: 'matrix',
    objetivo: 'Escala',
    forma: 'Coseno',
    eje: 'r',
    amp: 0.55,
    freq: 0.3,
    vel: 2.2,
    filas: 18,
    cols: 16,
    size: 26,
    lead: 52,
    font: 'Archivo Black',
    bg: '#0b0b0d',
    fg: '#60e4cc',
  },

  // Óptica y distorsión (9 → total 14)
  {
    title: 'Caleidoscopio séxtuple',
    cat: 'Óptica y distorsión',
    kind: 'kaleido',
    texto: 'ÓPTICA · ',
    sectores: 6,
    torsion: 35,
    tileMode: 'Espejo XY',
    rx: 2,
    ry: 2,
    size: 38,
    font: 'Syne',
    bg: '#0a0a0d',
    fg: '#f3f3ee',
  },
  {
    title: 'Caleidoscopio doce',
    cat: 'Óptica y distorsión',
    kind: 'kaleido',
    texto: 'PRISMA ',
    sectores: 12,
    torsion: 50,
    tileMode: 'Caleidoscopio',
    rx: 2,
    ry: 2,
    size: 32,
    font: 'Archivo Black',
    bg: '#ebebe7',
    fg: '#001aff',
  },
  {
    title: 'Espejo vertical',
    cat: 'Óptica y distorsión',
    kind: 'kaleido',
    texto: 'REFLEJO ',
    sectores: 4,
    torsion: 18,
    tileMode: 'Bandas',
    rx: 3,
    ry: 2,
    size: 42,
    font: 'Bebas Neue',
    bg: '#0b0b0d',
    fg: '#c8ff00',
  },
  {
    title: 'Espiral logarítmica',
    cat: 'Óptica y distorsión',
    kind: 'spiral',
    texto: 'LOGARITMO · ',
    spiral: 'Logarítmica',
    vueltas: 5.0,
    r0: 28,
    r1: 465,
    copias: 30,
    size: 22,
    font: 'Space Mono',
    bg: '#0a0a0d',
    fg: '#f3f3ee',
    lfoFreq: 0.14,
    echo: true,
    echoColor: '#d9006c',
  },
  {
    title: 'Espiral doble S',
    cat: 'Óptica y distorsión',
    kind: 'spiral',
    texto: 'CURVA S · ',
    spiral: 'Doble S',
    vueltas: 3.5,
    r0: 36,
    r1: 440,
    copias: 24,
    size: 24,
    font: 'Archivo Black',
    bg: '#f5f5f2',
    fg: '#0b0b0d',
    lfoFreq: 0.13,
  },
  {
    title: 'Cadena de volutas',
    cat: 'Óptica y distorsión',
    kind: 'spiral',
    texto: 'VOLUTA · ',
    spiral: 'Cadena de volutas',
    vueltas: 3.0,
    r0: 40,
    r1: 420,
    copias: 26,
    size: 22,
    font: 'Syne',
    bg: '#ebebe7',
    fg: '#e01e00',
    lfoFreq: 0.12,
  },
  {
    title: 'Distorsión Curl',
    cat: 'Óptica y distorsión',
    kind: 'field',
    texto: 'CURL ',
    algoA: 'Simplex',
    algoB: 'FBM',
    op: 'LERP',
    modoVec: 'Curl',
    fx: 95,
    fy: 95,
    size: 26,
    lead: 40,
    font: 'Archivo Black',
    bg: '#0a0a0d',
    fg: '#60e4cc',
    stops: ['#60e4cc', '#001aff'],
  },
  {
    title: 'Lente gravitatoria',
    cat: 'Óptica y distorsión',
    kind: 'voronoi',
    texto: 'LENTE ',
    patron: 'Hexagonal',
    cant: 112,
    radio: 440,
    size: 28,
    font: 'Archivo Black',
    attr: 'Lente',
    bg: '#0b0b0d',
    fg: '#f3f3ee',
  },
  {
    title: 'Deformación en cruz',
    cat: 'Óptica y distorsión',
    kind: 'morph',
    shapeA: 'Estrella',
    shapeB: 'Polígono',
    texto: 'TORSIÓN · ',
    size: 24,
    font: 'Archivo Black',
    bg: '#f5f5f2',
    fg: '#0b0b0d',
    stroke: '#e01e00',
  },

  // Experimental (11 → total 14)
  {
    title: 'Cifrado César',
    cat: 'Experimental',
    kind: 'mutate',
    texto: 'MENSAJE CODIFICADO ',
    op: 'Desplazamiento César',
    filas: 18,
    cols: 20,
    size: 28,
    lead: 52,
    font: 'Space Mono',
    bg: '#0a0a0d',
    fg: '#c8ff00',
    postfx: 'bayer',
  },
  {
    title: 'Permutación semilla',
    cat: 'Experimental',
    kind: 'mutate',
    texto: 'ORDEN Y AZAR ',
    op: 'Permutación por semilla',
    filas: 16,
    cols: 16,
    size: 32,
    lead: 58,
    font: 'Archivo Black',
    bg: '#ebebe7',
    fg: '#0b0b0d',
    scatter: true,
  },
  {
    title: 'Revelado progresivo',
    cat: 'Experimental',
    kind: 'mutate',
    texto: 'REVELADO EN CURSO ',
    op: 'Revelado progresivo',
    filas: 18,
    cols: 18,
    size: 28,
    lead: 52,
    font: 'IBM Plex Sans Condensed',
    bg: '#0b0b0d',
    fg: '#f3f3ee',
    postfx: 'glow',
  },
  {
    title: 'Sustitución puntual',
    cat: 'Experimental',
    kind: 'mutate',
    texto: 'CARÁCTER OCULTO ',
    op: 'Sustitución condicional',
    filas: 16,
    cols: 16,
    size: 32,
    lead: 58,
    font: 'Syne',
    bg: '#f5f5f2',
    fg: '#001aff',
    scatter: true,
  },
  {
    title: 'Inversión de orden',
    cat: 'Experimental',
    kind: 'mutate',
    texto: 'ESPEJO LEXICO ',
    op: 'Inversión de orden',
    filas: 18,
    cols: 16,
    size: 30,
    lead: 54,
    font: 'Bebas Neue',
    bg: '#0a0a0d',
    fg: '#e01e00',
  },
  {
    title: 'Mezcla por exclusión',
    cat: 'Experimental',
    kind: 'blend',
    textoA: 'ALFA ',
    textoB: 'BETA ',
    modo: 'Exclusión',
    size: 62,
    filas: 16,
    cols: 10,
    lead: 70,
    font: 'Archivo Black',
    bg: '#0b0b0d',
    colorA: '#001aff',
    colorB: '#c8ff00',
    feedback: true,
  },
  {
    title: 'Mezcla XOR',
    cat: 'Experimental',
    kind: 'blend',
    textoA: 'BINARIO ',
    textoB: 'VECTOR ',
    modo: 'XOR',
    size: 54,
    filas: 16,
    cols: 12,
    lead: 68,
    font: 'Archivo Black',
    bg: '#f5f5f2',
    colorA: '#0b0b0d',
    colorB: '#e01e00',
    feedback: true,
  },
  {
    title: 'Interferencia paramétrica',
    cat: 'Experimental',
    kind: 'expr',
    texto: 'VECTOR ',
    copias: 30,
    size: 28,
    font: 'Space Mono',
    x: '540 + 380 * sin(u * TAU * 3 + t * 1.2) * cos(u * TAU * 2 - t * 0.7)',
    y: '675 + 420 * cos(u * TAU * 4 + t * 0.9)',
    rot: 'u * TAU + t',
    bg: '#0a0a0d',
    fg: '#60e4cc',
    stops: ['#60e4cc', '#d9006c', '#c8ff00'],
    feedback: true,
  },
  {
    title: 'Morfología ave a pez',
    cat: 'Experimental',
    kind: 'morph',
    shapeA: 'Ave',
    shapeB: 'Pez',
    texto: 'TRANSICIÓN · ',
    size: 22,
    font: 'Syne',
    bg: '#ebebe7',
    fg: '#0b0b0d',
    stroke: '#001aff',
  },
  {
    title: 'Morfología gato a infinito',
    cat: 'Experimental',
    kind: 'morph',
    shapeA: 'Gato',
    shapeB: 'Infinito',
    texto: 'CAMBIO · ',
    size: 22,
    font: 'Archivo',
    bg: '#0a0a0d',
    fg: '#f3f3ee',
    stroke: '#c8ff00',
  },
  {
    title: 'Cruce en espiral',
    cat: 'Experimental',
    kind: 'expr',
    texto: 'CRUCE ',
    copias: 24,
    size: 32,
    font: 'Archivo Black',
    x: '540 + 340 * cos(u * TAU * 5 + t * 1.3)',
    y: '675 + 340 * sin(u * TAU * 5 + t * 1.3)',
    sizeExpr: '18 + 26 * (0.5 + 0.5 * sin(u * TAU * 4 - t * 2.1))',
    bg: '#0b0b0d',
    fg: '#f3f3ee',
    stops: ['#001aff', '#c8ff00'],
    echo: true,
    echoColor: '#001aff',
  },
];

const demoMeta = [
  ...BASE_DEMOS.map(([title, category]) => ({ title, category })),
  ...EXTRA_DEMOS.map((d) => ({ title: d.title, category: d.cat })),
];

const titles = demoMeta.map((d) => d.title);

function exampleCategory(j) {
  return demoMeta[j]?.category || categories[0];
}

function blank(title) {
  return {
    schemaVersion: '1.0.0',
    id: uid(),
    title,
    author: '',
    notes: '',
    tags: [],
    createdAt: new Date().toISOString(),
    canvas: {
      width: 1080,
      height: 1350,
      preset: '4:5',
      fps: 60,
      bpm: 120,
      loopDuration: 10,
      seed: 42,
    },
    graph: { nodes: [], connections: [] },
    charOverrides: {},
    timeline: { tracks: [] },
    projection: {
      corners: copy(corners),
      softEdge: 0,
      invert: false,
      fadeSec: 0.4,
    },
    midiBindings: [],
  };
}

function layout() {
  let depth = {},
    groups = [],
    h = Math.max(142, ...nodes().map(cardHeight)) + 32;
  for (let n of order() || []) {
    let d = (depth[n.id] = Math.max(
      0,
      ...edges()
        .filter((e) => !e.delayed && e.toNode === n.id)
        .map((e) => depth[e.fromNode] + 1),
    ));
    (groups[d] ??= []).push(n);
  }
  groups.forEach((a, j) =>
    a.forEach((n, i) => {
      n.x = j * 330;
      n.y = (i - (a.length - 1) / 2) * h;
    }),
  );
}

function finish(a, p = {}) {
  if (!def(a).outputs.includes('I') || Object.keys(p).length)
    a = make(31, p, [a]);
  let { width: ancho, height: alto, preset: formato } = session.project.canvas;
  session.project.graph.displayNodeId = make(33, { ancho, alto, formato }, [
    a,
  ]).id;
  layout();
}

function example(j) {
  let previous = session.project;
  session.project = blank(titles[j] || titles[0]);
  let p = session.project,
    q = {},
    a,
    b,
    txt = (texto = 'CINETIKA · ', tamaño = 22, params = {}) =>
      make(0, { texto, tamaño, repetir: true, copias: 52, ...params }),
    grid = (texto = 'FORMA Y ESPACIO ', params = {}) =>
      make(1, {
        texto,
        llenarLienzo: true,
        tamaño: 18,
        interlineado: 22,
        ...params,
      }),
    path = (x, y, params = {}) => make(8, params, [x, y]);
  try {
    if (j === 4) {
      p.canvas.height = 1400;
      p.canvas.preset = 'Personalizado';
    }
    switch (j) {
      case 0: {
        // Cinta viva en curva Bézier serpentina (legible y fluida)
        let lfo = make(27, {
          forma: 'Sierra',
          modoFrecuencia: 'Hz',
          frecuencia: 0.12,
          amplitud: 100,
          offset: 0,
        });
        let curve = make(6, {
          puntosControl: [
            [0.08, 0.14],
            [0.86, 0.24],
            [0.14, 0.42],
            [0.88, 0.6],
            [0.16, 0.78],
            [0.84, 0.88],
          ],
          rama: [],
          cerrada: false,
          suavizado: 0.92,
          tensión: 0.45,
          subdivisiones: 1024,
        });
        let onPath = path(
          txt('CINETIKA · ', 42, {
            fuente: 'Archivo Black',
            copias: 6,
            color: '#001aff',
            mayúsculas: true,
          }),
          curve,
          {
            espaciado: 3.4,
            compensarCurvatura: 0.65,
            bucle: true,
          },
        );
        onPath.links = {
          inicioPorc: {
            source: lfo.id,
            amount: 1,
            offset: 0,
            mode: 'set',
            enabled: true,
          },
        };
        a = make(
          13,
          {
            objetivo: 'Escala',
            forma: 'Seno',
            amplitud: 0.18,
            frecuencia: 0.18,
            velocidad: 1.8,
            variableEje: 'i',
          },
          [onPath],
        );
        q = {
          colorFondo: '#ebebe7',
          textura: 'Papel algodón',
          opacidadTextura: 0.07,
          viñeta: 0.04,
        };
        break;
      }
      case 1:
        // Grilla respirante · Tracking sinusoidal
        a = make(
          13,
          {
            objetivo: 'Tracking por fila',
            variableEje: 'row',
            amplitud: 28,
            frecuencia: 0.24,
            velocidad: 1.45,
          },
          [
            make(1, {
              texto: 'A SORT OF TYPOGRAPHIC PRACTICE.',
              filas: 48,
              tamaño: 14,
              fuente: 'Space Mono',
              color: '#0b0b0d',
            }),
          ],
        );
        q = { colorFondo: '#f5f5f2' };
        break;
      case 2:
        // Toroide 3D en rotación
        a = make(
          26,
          {
            x: '540+(350+120*cos(row*TAU/24+t))*cos(col*TAU/48)',
            y: '675+(350+120*cos(row*TAU/24+t))*sin(col*TAU/48)*0.6+120*sin(row*TAU/24+t)',
            rot: 'col*TAU/48+PI/2',
          },
          [
            make(1, {
              texto: 'TOROIDE '.repeat(6),
              columnas: 48,
              filas: 24,
              tamaño: 15,
              color: '#001aff',
            }),
          ],
        );
        q = { colorFondo: '#ebebe7' };
        break;
      case 3: {
        // Nudo armónico Lissajous (3:4) con recorrido continuo y pulso suave
        let lfo = make(27, {
          forma: 'Sierra',
          modoFrecuencia: 'Hz',
          frecuencia: 0.09,
          amplitud: 100,
          offset: 0,
        });
        let onLiss = path(
          txt('ARMÓNICO · ', 24, {
            copias: 28,
            color: '#0b0b0d',
            fuente: 'Archivo Black',
          }),
          make(5, {
            primitiva: 'Lissajous',
            radio: 430,
            paramA: 3,
            paramB: 4,
            resolución: 512,
          }),
          { espaciado: 2.2, compensarCurvatura: 0.65, bucle: true },
        );
        onLiss.links = {
          inicioPorc: {
            source: lfo.id,
            amount: 1,
            offset: 0,
            mode: 'set',
            enabled: true,
          },
        };
        a = make(
          26,
          {
            scaleY: '1 + 0.28 * sin(u * TAU * 6 + t * 2.2)',
            rot: 'rot + 0.14 * sin(t * 1.4 + u * TAU)',
          },
          [onLiss],
        );
        q = { colorFondo: '#f5f5f2' };
        break;
      }
      case 4:
        // Grietas tectónicas en vivo (mantiene benchmark rápido en índice 4)
        a = make(
          23,
          { umbralMin: 0.46, granularidad: 'Palabra', deshilachadoBorde: 0.22 },
          [
            grid('YES OR NO ', {
              filas: 46,
              tracking: 1.5,
              interlineado: 29,
              desfaseFila: 38,
              fuente: 'Archivo Black',
              tamaño: 26,
              peso: 900,
              mayúsculas: true,
              color: '#FFFFFF',
            }),
            make(4, {
              algoritmo: 'Bandas con grietas',
              escalaX: 3.2,
              velocidad: 0.35,
              contraste: 1.8,
            }),
          ],
        );
        q = { colorFondo: '#000000' };
        break;
      case 5:
        // Doble hélice cromática
        a = make(
          21,
          {},
          [0, 1].map((i) =>
            make(
              26,
              {
                x: `540+340*sin(18*u+t*1.8+${i}*PI)`,
                y: '80+1190*u',
                rot: 'atan2(1190,6120*cos(18*u+t*1.8+' + i + '*PI))',
              },
              [
                txt('HÉLICE · ', 22, {
                  copias: 26,
                  fuente: 'Archivo Black',
                  color: i ? '#001aff' : '#e01e00',
                }),
              ],
            ),
          ),
        );
        q = { colorFondo: '#ebebe7' };
        break;
      case 6:
        // Cardumen en corriente Curl
        a = make(
          16,
          { modoVector: 'Curl', fuerzaX: 28, fuerzaY: 28, rotarPorCampo: 18 },
          [
            make(11, {}, [
              grid('PEZ ', { color: '#001aff', fuente: 'Archivo Black' }),
              make(5, { primitiva: 'Pez', radio: 495 }),
            ]),
            make(4, {
              algoritmo: 'Simplex',
              velocidad: 0.45,
              escalaX: 2.6,
              escalaY: 2.6,
            }),
          ],
        );
        q = { colorFondo: '#f5f5f2' };
        break;
      case 7:
        // Sinusoide líquida en fuga
        a = make(
          26,
          {
            x: '540+360*sin(u*18+t*2.4)',
            y: '70+1210*u',
            scaleX: '1.4-1.05*u',
            scaleY: '1.4-1.05*u',
          },
          [
            txt('SINUSOIDE ', 33, {
              copias: 15,
              fuente: 'Archivo Black',
              color: '#0b0b0d',
            }),
          ],
        );
        q = { colorFondo: '#ebebe7' };
        break;
      case 8:
        // Colisión Diferencia con feedback
        for (let k = 0; k < 2; k++) {
          b = make(12, { rotación: k * 25 - 18, ty: 140 * (k - 1) }, [
            make(0, {
              texto: 'TIPO\nGRA\nFÍA',
              peso: 900,
              fuente: 'Archivo Black',
              tamaño: 342,
              color: ['#001aff', '#e01e00'][k],
            }),
          ]);
          b = make(
            13,
            { fase: k * PI, frecuencia: 0, amplitud: 210, velocidad: 1.9 },
            [b],
          );
          a = a ? make(22, { modo: 'Diferencia' }, [a, b]) : b;
        }
        a = make(25, { decaimiento: 0.84, dx: 4, rotación: 0.5 }, [a]);
        q = { colorFondo: '#f5f5f2', textura: 'Papel prensa' };
        break;
      case 9:
        // Lluvia tipográfica ordenada: gravedad suave, colisión limpia y retorno elástico
        a = make(
          17,
          {
            gravedadY: 160,
            viento: 18,
            turbulencia: 24,
            amortiguación: 0.94,
            colisiónGlifos: true,
            rigidezResortes: 36,
            retornoOrigen: 28,
            restitución: 0.45,
            límitesLienzo: 'rebote',
          },
          [
            make(1, {
              texto: 'LLUVIA · ',
              filas: 8,
              columnas: 16,
              interlineado: 112,
              tamaño: 44,
              alineación: 'centro',
              fuente: 'Archivo Black',
              color: '#0b0b0d',
            }),
          ],
        );
        q = { colorFondo: '#ebebe7' };
        break;
      case 10: {
        // Fuente de partículas limpia y legible con estela acotada
        let lfo = make(27, {
          forma: 'Pulso',
          modoFrecuencia: 'División BPM',
          división: '1',
          amplitud: 1,
          offset: 0.25,
        });
        let noise = make(4, {
          algoritmo: 'Simplex',
          escalaX: 2.2,
          escalaY: 2.2,
          velocidad: 0.32,
        });
        let particles = make(
          36,
          {
            texto: 'CHISPA ',
            patrón: 'Fuente',
            cantidad: 56,
            velocidad: 210,
            gravedad: 120,
            dispersión: 48,
            vida: 3.4,
            fuente: 'Archivo Black',
            tamaño: 30,
            color: '#f3f3ee',
          },
          [lfo, noise],
        );
        let echo = make(
          41,
          {
            copias: 4,
            pasoPx: 12,
            ángulo: 105,
            escalaPaso: -0.06,
            opacidadInicio: 0.72,
            opacidadFin: 0.12,
            colorFinal: '#c8ff00',
          },
          [particles],
        );
        let paperNode = make(
          31,
          {
            colorFondo: '#0a0a0d',
            textura: 'Grano fílmico',
            opacidadTextura: 0.08,
          },
          [echo],
        );
        a = make(
          49,
          {
            forma: 'Marco',
            margen: 56,
            grosorBorde: 2,
            colorMarco: '#0a0a0d',
            colorBorde: '#c8ff00',
            marcasRegistro: true,
          },
          [paperNode],
        );
        break;
      }
      case 11: {
        // Constelación Voronoi en vórtice
        let noise = make(4, {
          algoritmo: 'Voronoi',
          escalaX: 3.4,
          escalaY: 3.4,
          velocidad: 0.3,
          contraste: 1.5,
        });
        let voronoi = make(
          37,
          {
            texto: 'CONSTELACIÓN ',
            patrón: 'Filotaxis',
            cantidad: 140,
            radio: 440,
            umbral: 0.35,
            fuente: 'Space Grotesk',
            tamaño: 22,
            peso: 700,
            color: '#0b0b0d',
          },
          [noise],
        );
        let lfo = make(27, {
          forma: 'Seno',
          modoFrecuencia: 'Hz',
          frecuencia: 0.45,
          amplitud: 0.9,
          offset: 0.15,
        });
        let attractor = make(
          43,
          {
            modo: 'Vórtice',
            radio: 390,
            fuerza: 0.85,
            rotarTangente: 52,
            escalarProximidad: 0.5,
          },
          [voronoi, lfo],
        );
        let paperNode = make(
          31,
          {
            colorFondo: '#ebebe7',
            textura: 'Papel algodón',
            opacidadTextura: 0.06,
          },
          [attractor],
        );
        a = make(
          45,
          {
            modo: 'Puntos',
            tamañoCelda: 10,
            ángulo: 30,
            colorClaro: '#ebebe7',
            colorOscuro: '#001aff',
            contraste: 1.35,
          },
          [paperNode],
        );
        break;
      }
      case 12: {
        // Cascada ADSR sincronizada al BPM
        let env = make(47, {
          ataque: 0.08,
          decaimiento: 0.28,
          sostenido: 0.55,
          liberación: 0.35,
          cicloBPM: true,
          división: '2',
          amplitud: 1,
        });
        let cond = make(
          48,
          {
            entradaMin: 0,
            entradaMax: 1,
            salidaMin: 0,
            salidaMax: 1,
            suavizadoSubida: 0.35,
            suavizadoBajada: 0.78,
            cuantizarPasos: 0,
            modoFuera: 'Recortar',
          },
          [env],
        );
        let matrix = make(1, {
          texto: 'PULSO CINÉTICO ',
          filas: 14,
          columnas: 18,
          tamaño: 24,
          interlineado: 38,
          alineación: 'centro',
          fuente: 'Archivo Black',
          color: '#f3f3ee',
        });
        a = make(
          44,
          {
            progreso: 0.5,
            ventana: 0.35,
            curva: 'Elástica',
            orden: 'Centro',
            desplazamientoY: 56,
            escalaInicial: 0.2,
            rotaciónInicial: 20,
            opacidadInicial: 0,
          },
          [matrix],
        );
        a.links = {
          progreso: {
            source: cond.id,
            amount: 1,
            offset: 0,
            mode: 'set',
            enabled: true,
          },
        };
        q = {
          colorFondo: '#0a0a0d',
          textura: 'Líneas CRT',
          opacidadTextura: 0.08,
        };
        break;
      }
      case 13: {
        // Morfología Lissajous ↔ Estrella con texto legible sobre la curva
        let shapeA = make(5, {
          primitiva: 'Lissajous',
          radio: 400,
          paramA: 3,
          paramB: 4,
          resolución: 512,
        });
        let shapeB = make(5, {
          primitiva: 'Estrella',
          radio: 390,
          lados: 8,
          paramA: 2,
          resolución: 512,
        });
        let noise = make(4, {
          algoritmo: 'Simplex',
          escalaX: 2,
          escalaY: 2,
          velocidad: 0.4,
        });
        let lfo = make(27, {
          forma: 'Seno',
          modoFrecuencia: 'Hz',
          frecuencia: 0.25,
          amplitud: 0.5,
          offset: 0.5,
        });
        let warped = make(
          39,
          {
            modo: 'Onda',
            amplitud: 26,
            frecuencia: 0.018,
            velocidad: 1.8,
          },
          [shapeA, noise],
        );
        let morph = make(40, { progreso: 0.5, cerrar: true, muestras: 256 }, [
          warped,
          shapeB,
        ]);
        morph.links = {
          progreso: {
            source: lfo.id,
            amount: 1,
            offset: 0,
            mode: 'set',
            enabled: true,
          },
        };
        let raster = make(
          38,
          {
            colorRelleno: '#111115',
            colorTrazo: '#001aff',
            grosorTrazo: 2,
            rellenar: true,
            suavizadoBorde: 2,
            cerrar: true,
          },
          [morph],
        );
        let tNode = txt('ONDA · ', 28, {
          copias: 24,
          fuente: 'Archivo Black',
          peso: 700,
          color: '#f3f3ee',
        });
        let onPath = path(tNode, morph, {
          espaciado: 2.6,
          alinearTangente: true,
          compensarCurvatura: 0.45,
          escalaPorCurvatura: 0,
          bucle: true,
        });
        a = make(22, { modo: 'Normal', opacidadB: 1 }, [raster, onPath]);
        q = { colorFondo: '#0a0a0d' };
        break;
      }
      case 14: {
        // Caleidoscopio óptico en torsión (100% animado con LFO + onda)
        let lfo = make(27, {
          forma: 'Seno',
          modoFrecuencia: 'Hz',
          frecuencia: 0.22,
          amplitud: 90,
          offset: 0,
        });
        let tNode = make(
          13,
          {
            objetivo: 'Posición Y',
            amplitud: 64,
            frecuencia: 0.35,
            velocidad: 2.2,
          },
          [
            txt('ESPEJO · ÓPTICA · ', 42, {
              copias: 12,
              fuente: 'Syne',
              color: '#c8ff00',
              mayúsculas: true,
            }),
          ],
        );
        let kaleido = make(
          42,
          {
            sectores: 8,
            reflejarAlternos: true,
            torsión: 24,
            radioOffset: 90,
          },
          [tNode],
        );
        kaleido.links = {
          torsión: {
            source: lfo.id,
            amount: 1,
            offset: 24,
            mode: 'set',
            enabled: true,
          },
        };
        let paperNode = make(
          31,
          { colorFondo: '#0a0a0d', textura: 'Ninguna' },
          [kaleido],
        );
        let tile = make(
          46,
          {
            modo: 'Espejo XY',
            repeticionesX: 2,
            repeticionesY: 2,
            rotación: 0,
            desfase: 0,
          },
          [paperNode],
        );
        a = make(
          49,
          {
            forma: 'Círculo',
            margen: 68,
            grosorBorde: 3,
            colorMarco: '#0a0a0d',
            colorBorde: '#c8ff00',
            marcasRegistro: true,
          },
          [tile],
        );
        break;
      }
      case 15: {
        // Cartel brutalista duotono cinético
        let voronoi = make(37, {
          texto: 'BRUTAL ',
          patrón: 'Hexagonal',
          cantidad: 96,
          radio: 430,
          fuente: 'Bebas Neue',
          tamaño: 52,
          color: '#f5f5f2',
        });
        let wave = make(
          13,
          {
            objetivo: 'Escala',
            amplitud: 0.45,
            frecuencia: 0.18,
            velocidad: 2.4,
            variableEje: 'r',
          },
          [voronoi],
        );
        let echo = make(
          41,
          {
            copias: 5,
            pasoPx: 18,
            ángulo: 45,
            escalaPaso: -0.05,
            opacidadInicio: 0.8,
            opacidadFin: 0.12,
            colorFinal: '#001aff',
          },
          [wave],
        );
        let paperNode = make(
          31,
          {
            colorFondo: '#0b0b0d',
            gradiente: 'Radial',
            colorSecundario: '#1f2338',
          },
          [echo],
        );
        let halftone = make(
          45,
          {
            modo: 'Duotono',
            tamañoCelda: 8,
            colorClaro: '#001aff',
            colorOscuro: '#ebebe7',
            contraste: 1.45,
          },
          [paperNode],
        );
        a = make(
          49,
          {
            forma: 'Marco',
            margen: 56,
            grosorBorde: 2,
            colorMarco: '#0b0b0d',
            colorBorde: '#ebebe7',
            marcasRegistro: true,
            opacidad: 1,
          },
          [halftone],
        );
        break;
      }
      case 16: {
        // Túnel espiral psicodélico con feedback
        let lfo = make(27, {
          forma: 'Sierra',
          modoFrecuencia: 'Hz',
          frecuencia: 0.18,
          amplitud: 100,
          offset: 0,
        });
        let spiral = make(7, {
          tipo: 'Áurea',
          vueltas: 4.5,
          radioInicio: 24,
          radioFin: 480,
          sentido: 'horario',
        });
        let onSpiral = path(
          txt('HIPNOSIS · ESPIRAL · ', 26, {
            copias: 34,
            fuente: 'Archivo Black',
            color: '#f3f3ee',
          }),
          spiral,
          { bucle: true, compensarCurvatura: 0.7 },
        );
        onSpiral.links = {
          inicioPorc: {
            source: lfo.id,
            amount: 1,
            offset: 0,
            mode: 'set',
            enabled: true,
          },
        };
        let colored = make(
          19,
          {
            modo: 'Por índice u',
            paradas: ['#001aff', '#d9006c', '#c8ff00'],
          },
          [onSpiral],
        );
        let echo = make(
          41,
          {
            copias: 5,
            pasoPx: 10,
            ángulo: 90,
            escalaPaso: -0.04,
            opacidadInicio: 0.7,
            opacidadFin: 0.08,
            colorFinal: '#d9006c',
          },
          [colored],
        );
        let paperNode = make(31, { colorFondo: '#0a0a0d' }, [echo]);
        a = make(
          25,
          {
            decaimiento: 0.86,
            zoom: 1.018,
            rotación: 1.4,
            modoFusión: 'Pantalla',
          },
          [paperNode],
        );
        break;
      }
      case 17: {
        // Glitch cromático y tramado Bayer
        let lfo = make(27, {
          forma: 'Triángulo',
          modoFrecuencia: 'División BPM',
          división: '1',
          amplitud: 0.5,
          offset: 0.5,
        });
        let mat = make(1, {
          texto: 'SEÑAL BRUTA // 01 ',
          filas: 22,
          columnas: 20,
          tamaño: 36,
          interlineado: 48,
          fuente: 'Archivo Black',
          alineación: 'centro',
          color: '#f3f3ee',
        });
        let mut = make(
          30,
          {
            operación: 'Ruido alfabético',
            progreso: 0.4,
            semilla: 19,
          },
          [mat],
        );
        mut.links = {
          progreso: {
            source: lfo.id,
            amount: 0.85,
            offset: 0.08,
            mode: 'set',
            enabled: true,
          },
        };
        let scat = make(
          18,
          {
            varX: 16,
            varY: 6,
            varRot: 5,
            varEscala: 0.14,
            animarSemilla: true,
          },
          [mut],
        );
        let paperNode = make(
          31,
          {
            colorFondo: '#0a0a0d',
            textura: 'Líneas CRT',
            opacidadTextura: 0.14,
          },
          [scat],
        );
        a = make(
          32,
          {
            aberraciónCromática: 0,
            resplandor: 0,
            ditheringBayer: true,
          },
          [paperNode],
        );
        break;
      }
      case 18: {
        // Órbita gravitatoria de anillos polares
        let lfoRot = make(27, {
          forma: 'Sierra',
          modoFrecuencia: 'Hz',
          frecuencia: 0.1,
          amplitud: 360,
          offset: 0,
        });
        let lfoLens = make(27, {
          forma: 'Seno',
          modoFrecuencia: 'Hz',
          frecuencia: 0.5,
          amplitud: 0.7,
          offset: 0.3,
        });
        let ringsNode = make(9, {
          rotaciónGlobal: 0,
          fuente: 'Archivo Black',
          color: '#0b0b0d',
        });
        ringsNode.links = {
          rotaciónGlobal: {
            source: lfoRot.id,
            amount: 1,
            offset: 0,
            mode: 'set',
            enabled: true,
          },
        };
        let dial = make(2, {
          radio: 410,
          pasoGrados: 15,
          tamaño: 24,
          fuente: 'Bebas Neue',
          color: '#001aff',
        });
        let merged = make(21, {}, [dial, ringsNode]);
        a = make(
          43,
          {
            modo: 'Lente',
            radio: 340,
            fuerza: 0.75,
            escalarProximidad: 0.75,
          },
          [merged, lfoLens],
        );
        q = {
          colorFondo: '#ebebe7',
          textura: 'Cuadrícula',
          opacidadTextura: 0.08,
        };
        break;
      }
      case 19: {
        // Mosaico de espejos líquidos
        let tNode = txt('LIQUIDO · REFLEJO · ', 48, {
          copias: 10,
          fuente: 'Syne',
          color: '#001aff',
          mayúsculas: true,
        });
        let wave = make(
          13,
          {
            objetivo: 'Rotación',
            amplitud: 1.2,
            frecuencia: 0.3,
            velocidad: 2.0,
          },
          [tNode],
        );
        let kaleido = make(
          42,
          {
            sectores: 6,
            reflejarAlternos: true,
            torsión: 40,
            radioOffset: 110,
          },
          [wave],
        );
        let paperNode = make(
          31,
          {
            colorFondo: '#ebebe7',
            gradiente: 'Radial',
            colorSecundario: '#d8def8',
          },
          [kaleido],
        );
        let tile = make(
          46,
          {
            modo: 'Caleidoscopio',
            repeticionesX: 3,
            repeticionesY: 3,
            rotación: 15,
            desfase: 0.25,
          },
          [paperNode],
        );
        a = make(
          25,
          {
            decaimiento: 0.76,
            zoom: 0.992,
            rotación: 0.6,
            modoFusión: 'Multiplicar',
          },
          [tile],
        );
        break;
      }
      case 20: {
        // Mapa topográfico mutante en isolíneas
        let field = make(4, {
          algoritmo: 'FBM',
          escalaX: 2.4,
          escalaY: 2.4,
          octavas: 3,
          velocidad: 0.45,
          contraste: 1.5,
        });
        let contour = make(
          10,
          {
            modo: 'Isolíneas',
            niveles: 5,
            simplificación: 2.5,
            iteracionesSuavizado: 2,
          },
          [field],
        );
        let onIso = path(
          txt('TOPOGRAFÍA VIVA · ', 18, {
            copias: 80,
            fuente: 'IBM Plex Sans Condensed',
            peso: 700,
            color: '#0b0b0d',
          }),
          contour,
          { espaciado: 1.2, compensarCurvatura: 0.65 },
        );
        a = make(
          19,
          {
            modo: 'Por índice u',
            paradas: ['#001aff', '#0b0b0d', '#e01e00'],
          },
          [onIso],
        );
        q = {
          colorFondo: '#f5f5f2',
          textura: 'Papel algodón',
          opacidadTextura: 0.08,
        };
        break;
      }
      case 21: {
        // Tipografía líquida metaball
        let shape = make(5, {
          primitiva: 'Estrella',
          radio: 420,
          lados: 10,
          resolución: 512,
        });
        let noise = make(4, {
          algoritmo: 'Simplex',
          escalaX: 2.2,
          escalaY: 2.2,
          velocidad: 0.55,
        });
        let warped = make(
          39,
          {
            modo: 'Ruido',
            amplitud: 72,
            frecuencia: 0.025,
            velocidad: 2.0,
          },
          [shape, noise],
        );
        let raster = make(
          38,
          {
            colorRelleno: '#001aff',
            colorTrazo: '#0b0b0d',
            grosorTrazo: 4,
            rellenar: true,
            cerrar: true,
          },
          [warped],
        );
        let mat = make(1, {
          texto: 'METABALL ',
          filas: 20,
          columnas: 14,
          tamaño: 44,
          interlineado: 58,
          fuente: 'Archivo Black',
          color: '#f5f5f2',
        });
        let blended = make(22, { modo: 'Exclusión', opacidadB: 1 }, [
          raster,
          mat,
        ]);
        a = make(
          45,
          {
            modo: 'Trama cruzada',
            tamañoCelda: 9,
            ángulo: 45,
            colorClaro: '#f5f5f2',
            colorOscuro: '#0b0b0d',
            contraste: 1.5,
          },
          [blended],
        );
        break;
      }
      case 22: {
        // Interferencia de campos en fase
        let fA = make(4, {
          algoritmo: 'Ondas seno',
          escalaX: 4.5,
          escalaY: 2.5,
          velocidad: 0.7,
        });
        let fB = make(4, {
          algoritmo: 'Anillos',
          escalaX: 4.0,
          escalaY: 4.0,
          velocidad: 0.55,
        });
        let mathF = make(24, { operación: 'DIFF (XOR)', recortar01: true }, [
          fA,
          fB,
        ]);
        let mat = grid('FASE ', {
          filas: 34,
          tamaño: 24,
          interlineado: 36,
          fuente: 'Archivo Black',
          color: '#0b0b0d',
        });
        let disp = make(
          16,
          {
            modoVector: 'Gradiente',
            fuerzaX: 75,
            fuerzaY: 75,
            escalarPorCampo: 0.9,
            rotarPorCampo: 30,
          },
          [mat, mathF],
        );
        a = make(
          19,
          {
            modo: 'Por campo',
            paradas: ['#0b0b0d', '#001aff', '#e01e00'],
          },
          [disp, mathF],
        );
        q = { colorFondo: '#ebebe7' };
        break;
      }
      case 23: {
        // Metamorfosis de siluetas con inercia
        let ave = make(5, { primitiva: 'Ave', radio: 450, resolución: 512 });
        let mariposa = make(5, {
          primitiva: 'Mariposa',
          radio: 450,
          resolución: 512,
        });
        let lfo = make(27, {
          forma: 'Seno',
          modoFrecuencia: 'Hz',
          frecuencia: 0.45,
          amplitud: 0.5,
          offset: 0.5,
        });
        let smooth = make(
          48,
          {
            entradaMin: 0,
            entradaMax: 1,
            salidaMin: 0,
            salidaMax: 1,
            suavizadoSubida: 0.45,
            suavizadoBajada: 0.72,
          },
          [lfo],
        );
        let morph = make(40, { progreso: 0.5, cerrar: true, muestras: 320 }, [
          ave,
          mariposa,
        ]);
        morph.links = {
          progreso: {
            source: smooth.id,
            amount: 1,
            offset: 0,
            mode: 'set',
            enabled: true,
          },
        };
        let onMorph = path(
          txt('METAMORFOSIS · ', 22, {
            copias: 42,
            fuente: 'Syne',
            color: '#0b0b0d',
          }),
          morph,
          { bucle: true, compensarCurvatura: 0.7 },
        );
        a = make(
          19,
          {
            modo: 'Por índice u',
            paradas: ['#001aff', '#6d00ff', '#e01e00'],
          },
          [onMorph],
        );
        q = { colorFondo: '#f5f5f2' };
        break;
      }
      case 24: {
        // Latido de matriz brutalista en franjas
        let env = make(47, {
          ataque: 0.05,
          decaimiento: 0.22,
          sostenido: 0.45,
          liberación: 0.3,
          cicloBPM: true,
          división: '1',
          amplitud: 1,
        });
        let vor = make(37, {
          texto: 'BETON ',
          patrón: 'Hexagonal',
          cantidad: 110,
          radio: 460,
          fuente: 'Archivo Black',
          tamaño: 46,
          color: '#0b0b0d',
        });
        let stag = make(
          44,
          {
            progreso: 0.5,
            ventana: 0.4,
            curva: 'Rebote',
            orden: 'Aleatorio',
            desplazamientoY: 72,
            escalaInicial: 0.15,
            rotaciónInicial: -35,
            opacidadInicial: 0.1,
          },
          [vor],
        );
        stag.links = {
          progreso: {
            source: env.id,
            amount: 1,
            offset: 0,
            mode: 'set',
            enabled: true,
          },
        };
        let hollow = make(
          19,
          {
            modo: 'Sólido',
            paradas: ['#001aff', '#001aff'],
            trazoColor: '#001aff',
            trazoGrosor: 2.4,
            soloContorno: true,
          },
          [stag],
        );
        let paperNode = make(31, { colorFondo: '#ebebe7' }, [hollow]);
        a = make(
          49,
          {
            forma: 'Franjas',
            margen: 48,
            grosorBorde: 2,
            colorMarco: '#0b0b0d',
            colorBorde: '#001aff',
            marcasRegistro: true,
          },
          [paperNode],
        );
        break;
      }
      case 25: {
        // Ecos hiperdimensionales 3D
        let tNode = txt('HIPERESPACIO ', 38, {
          copias: 12,
          fuente: 'Archivo Black',
          color: '#f3f3ee',
          mayúsculas: true,
        });
        let orbit = make(
          26,
          {
            x: '540 + 360 * cos(u * TAU * 2 + t * 1.4) / (1.4 + 0.5 * sin(u * TAU + t))',
            y: '675 + 420 * sin(u * TAU * 3 + t * 1.1) / (1.4 + 0.5 * cos(u * TAU - t))',
            size: '20 + 28 * (0.5 + 0.5 * cos(u * TAU + t * 1.8))',
            rot: 'sin(u * TAU + t * 1.6) * 0.8',
          },
          [tNode],
        );
        let cloned = make(
          15,
          {
            copias: 4,
            distribución: 'Espiral',
            dx: 24,
            dy: 24,
            dRot: 28,
            dEscala: -0.06,
            dOpacidad: -0.14,
          },
          [orbit],
        );
        let echo = make(
          41,
          {
            copias: 6,
            pasoPx: 14,
            ángulo: 135,
            escalaPaso: -0.05,
            opacidadInicio: 0.72,
            opacidadFin: 0.08,
            colorFinal: '#d9006c',
          },
          [cloned],
        );
        let paperNode = make(
          31,
          {
            colorFondo: '#0a0a0d',
            gradiente: 'Radial',
            colorSecundario: '#1a1038',
          },
          [echo],
        );
        a = make(
          32,
          {
            resplandor: 0.45,
            aberraciónCromática: 8,
            ditheringBayer: false,
          },
          [paperNode],
        );
        break;
      }
      case 26: {
        // Respiro de puntos — constelación Filotaxis + trama de puntos
        let lfo = make(27, {
          forma: 'Seno',
          modoFrecuencia: 'Hz',
          frecuencia: 0.38,
          amplitud: 0.85,
          offset: 0.15,
        });
        let field = make(4, {
          algoritmo: 'Anillos',
          escalaX: 3.2,
          escalaY: 3.2,
          velocidad: 0.55,
        });
        let vor = make(
          37,
          {
            texto: 'RESPIRO ',
            patrón: 'Filotaxis',
            cantidad: 180,
            radio: 450,
            umbral: 0.25,
            fuente: 'Archivo Black',
            tamaño: 28,
            color: '#0b0b0d',
          },
          [field],
        );
        let disp = make(
          43,
          {
            modo: 'Repeler',
            radio: 420,
            fuerza: 0.72,
            escalarProximidad: 0.65,
          },
          [vor, lfo],
        );
        let paperNode = make(31, { colorFondo: '#ebebe7' }, [disp]);
        a = make(
          45,
          {
            modo: 'Puntos',
            tamañoCelda: 12,
            ángulo: 25,
            colorClaro: '#ebebe7',
            colorOscuro: '#0b0b0d',
            contraste: 1.4,
          },
          [paperNode],
        );
        break;
      }
      case 27: {
        // Reloj que se derrite — regla angular con desplazamiento Curl
        let dial = make(2, {
          radio: 360,
          pasoGrados: 10,
          tamaño: 32,
          fuente: 'Bebas Neue',
          color: '#0b0b0d',
          orientación: 'radial',
        });
        let noise = make(4, {
          algoritmo: 'FBM',
          escalaX: 2.2,
          escalaY: 2.2,
          velocidad: 0.6,
          octavas: 3,
        });
        let warp = make(
          16,
          {
            modoVector: 'Curl',
            fuerzaX: 68,
            fuerzaY: 96,
            rotarPorCampo: 45,
          },
          [dial, noise],
        );
        a = make(
          41,
          {
            copias: 4,
            pasoPx: 14,
            ángulo: 90,
            escalaPaso: -0.04,
            opacidadInicio: 0.65,
            opacidadFin: 0.1,
            colorFinal: '#001aff',
          },
          [warp],
        );
        q = { colorFondo: '#f5f5f2' };
        break;
      }
      case 28: {
        // Eco de medianoche — explosión de partículas con espejo XY
        let lfo = make(27, {
          forma: 'Pulso',
          modoFrecuencia: 'División BPM',
          división: '1/2',
          amplitud: 1,
          offset: 0.3,
        });
        let burst = make(
          36,
          {
            texto: 'NOCHE ',
            patrón: 'Explosión',
            cantidad: 80,
            velocidad: 210,
            gravedad: 40,
            vida: 2.8,
            fuente: 'Syne',
            tamaño: 30,
            color: '#f3f3ee',
          },
          [lfo],
        );
        let paperNode = make(31, { colorFondo: '#0a0a0d' }, [burst]);
        a = make(
          46,
          {
            modo: 'Espejo XY',
            repeticionesX: 2,
            repeticionesY: 2,
          },
          [paperNode],
        );
        break;
      }
      case 29: {
        // Sismógrafo de palabras — onda de alta frecuencia en filas
        let lines = make(1, {
          texto: 'TEMBLOR · ',
          filas: 28,
          columnas: 22,
          tamaño: 18,
          interlineado: 36,
          fuente: 'IBM Plex Sans Condensed',
          peso: 700,
          color: '#0b0b0d',
        });
        let waveY = make(
          13,
          {
            objetivo: 'Posición Y',
            forma: 'Triángulo',
            amplitud: 34,
            frecuencia: 0.42,
            velocidad: 3.1,
            variableEje: 'col',
          },
          [lines],
        );
        a = make(
          13,
          {
            objetivo: 'Rotación',
            forma: 'Seno',
            amplitud: 0.25,
            frecuencia: 0.18,
            velocidad: 1.7,
            variableEje: 'row',
          },
          [waveY],
        );
        q = { colorFondo: '#ebebe7' };
        break;
      }
      case 30: {
        // Mosaico de ceniza — ruido + dispersión + líneas
        let mat = make(1, {
          texto: 'CENIZA ',
          filas: 20,
          columnas: 14,
          tamaño: 36,
          interlineado: 52,
          fuente: 'Archivo Black',
          color: '#0b0b0d',
        });
        let scat = make(
          18,
          {
            varX: 22,
            varY: 22,
            varRot: 28,
            varEscala: 0.25,
            animarSemilla: true,
          },
          [mat],
        );
        let paperNode = make(31, { colorFondo: '#f5f5f2' }, [scat]);
        a = make(
          45,
          {
            modo: 'Líneas',
            tamañoCelda: 10,
            ángulo: 45,
            colorClaro: '#f5f5f2',
            colorOscuro: '#0b0b0d',
            contraste: 1.5,
          },
          [paperNode],
        );
        break;
      }
      case 31: {
        // Humo en contracorriente — dos capas en Diferencia con ondas opuestas
        let aTxt = make(
          13,
          {
            objetivo: 'Posición X',
            amplitud: 120,
            frecuencia: 0.25,
            velocidad: 1.4,
            variableEje: 'row',
          },
          [
            make(1, {
              texto: 'HUMO ',
              filas: 20,
              columnas: 12,
              tamaño: 58,
              interlineado: 64,
              fuente: 'Archivo Black',
              color: '#001aff',
            }),
          ],
        );
        let bTxt = make(
          13,
          {
            objetivo: 'Posición X',
            amplitud: -120,
            frecuencia: 0.25,
            velocidad: 1.4,
            variableEje: 'row',
            fase: PI,
          },
          [
            make(1, {
              texto: 'AGUA ',
              filas: 20,
              columnas: 12,
              tamaño: 58,
              interlineado: 64,
              fuente: 'Archivo Black',
              color: '#e01e00',
            }),
          ],
        );
        let blend = make(22, { modo: 'Diferencia', opacidadB: 1 }, [
          aTxt,
          bTxt,
        ]);
        let paperNode = make(31, { colorFondo: '#ebebe7' }, [blend]);
        a = make(
          49,
          {
            forma: 'Arco',
            margen: 64,
            grosorBorde: 2,
            colorMarco: '#0b0b0d',
            colorBorde: '#001aff',
            marcasRegistro: true,
          },
          [paperNode],
        );
        break;
      }
      case 32: {
        // Lámpara de trama — órbita de partículas + duotono editorial
        let orbit = make(36, {
          texto: 'LUZ ',
          patrón: 'Órbita',
          cantidad: 110,
          velocidad: 160,
          dispersión: 48,
          vida: 4.5,
          fuente: 'Bebas Neue',
          tamaño: 52,
          color: '#f5f5f2',
        });
        let paperNode = make(31, { colorFondo: '#0a0a0d' }, [orbit]);
        a = make(
          45,
          {
            modo: 'Duotono',
            tamañoCelda: 8,
            colorClaro: '#c8ff00',
            colorOscuro: '#0a0a0d',
            contraste: 1.5,
          },
          [paperNode],
        );
        break;
      }
      case 33: {
        // Catedral de ecos — simetría radial con escala pulsante y feedback
        let lfo = make(27, {
          forma: 'Seno',
          modoFrecuencia: 'Hz',
          frecuencia: 0.25,
          amplitud: 0.5,
          offset: 0.85,
        });
        let base = make(12, { rotación: 0, escalaX: 1, escalaY: 1 }, [
          txt('CATEDRAL ', 40, {
            copias: 6,
            fuente: 'Syne',
            color: '#0b0b0d',
          }),
        ]);
        base.links = {
          escalaX: {
            source: lfo.id,
            amount: 1,
            offset: 0,
            mode: 'set',
            enabled: true,
          },
          escalaY: {
            source: lfo.id,
            amount: 1,
            offset: 0,
            mode: 'set',
            enabled: true,
          },
        };
        let sym = make(
          14,
          { modo: 'Radial', segmentos: 6, espejarGlifos: true },
          [base],
        );
        let echo = make(
          41,
          {
            copias: 5,
            pasoPx: 16,
            ángulo: 45,
            escalaPaso: -0.06,
            opacidadInicio: 0.72,
            opacidadFin: 0.08,
            colorFinal: '#001aff',
          },
          [sym],
        );
        let paperNode = make(31, { colorFondo: '#f5f5f2' }, [echo]);
        a = make(
          25,
          {
            decaimiento: 0.78,
            zoom: 1.012,
            rotación: 0.5,
            modoFusión: 'Multiplicar',
          },
          [paperNode],
        );
        break;
      }
      default: {
        let extra = EXTRA_DEMOS[j - BASE_DEMOS.length];
        if (extra) {
          ({ node: a, paper: q } = buildExtraDemo(extra, { txt, grid, path }));
        } else {
          a = make(0);
        }
      }
    }
    finish(a, q);
  } finally {
    session.project = previous;
  }
  return p;
}

function buildExtraDemo(d, { txt, grid, path }) {
  let a,
    q = { colorFondo: d.bg || '#f5f5f2' };
  const wrapFrame = (node) =>
    d.frame
      ? make(
          49,
          {
            forma: d.frame,
            margen: 54,
            grosorBorde: 2,
            colorMarco: d.bg || '#0a0a0d',
            colorBorde: d.border || d.fg || '#001aff',
            marcasRegistro: true,
          },
          [def(node).outputs.includes('I') ? node : make(31, q, [node])],
        )
      : node;
  const wrapEcho = (node) =>
    d.echo
      ? make(
          41,
          {
            copias: 5,
            pasoPx: 14,
            ángulo: 115,
            escalaPaso: -0.05,
            opacidadInicio: 0.76,
            opacidadFin: 0.1,
            colorFinal: d.echoColor || '#001aff',
          },
          [node],
        )
      : node;
  const wrapColor = (node) =>
    d.stops
      ? make(19, { modo: 'Por índice u', paradas: d.stops }, [node])
      : node;

  switch (d.kind) {
    case 'wave': {
      let src =
        d.modo === 'text'
          ? make(0, {
              texto: d.texto,
              tamaño: d.size || 42,
              repetir: (d.copias || 1) > 1,
              copias: d.copias || 1,
              fuente: d.font || 'Archivo Black',
              color: d.fg || '#0b0b0d',
            })
          : make(1, {
              texto: d.texto,
              filas: d.filas || 18,
              columnas: d.cols || 16,
              tamaño: d.size || 24,
              interlineado: d.lead || 48,
              alineación: 'centro',
              fuente: d.font || 'Archivo Black',
              color: d.fg || '#0b0b0d',
            });
      a = wrapFrame(
        wrapEcho(
          make(
            13,
            {
              objetivo: d.objetivo || 'Posición Y',
              forma: d.forma || 'Seno',
              amplitud: d.amp ?? 42,
              frecuencia: d.freq ?? 0.25,
              velocidad: d.vel ?? 1.8,
              variableEje: d.eje || 'col',
            },
            [src],
          ),
        ),
      );
      break;
    }
    case 'path': {
      let lfo = make(27, {
        forma: 'Sierra',
        modoFrecuencia: 'Hz',
        frecuencia: d.lfoFreq || 0.11,
        amplitud: 100,
        offset: 0,
      });
      let shape = make(5, {
        primitiva: d.shape || 'Círculo',
        radio: d.radio || 400,
        lados: d.lados || 6,
        paramA: d.paramA || 3,
        paramB: d.paramB || 4,
        resolución: 512,
      });
      let onP = path(
        txt(d.texto, d.size || 24, {
          copias: d.copias || 22,
          fuente: d.font || 'Archivo Black',
          color: d.fg || '#0b0b0d',
        }),
        shape,
        {
          espaciado: d.spacing ?? 1.8,
          compensarCurvatura: 0.55,
          bucle: true,
        },
      );
      onP.links = {
        inicioPorc: {
          source: lfo.id,
          amount: 1,
          offset: 0,
          mode: 'set',
          enabled: true,
        },
      };
      onP = wrapColor(onP);
      if (d.raster) {
        let r = make(
          38,
          {
            colorRelleno: '#111115',
            colorTrazo: d.stroke || '#c8ff00',
            grosorTrazo: 2,
            rellenar: true,
            cerrar: true,
          },
          [shape],
        );
        a = make(22, { modo: 'Normal', opacidadB: 1 }, [r, onP]);
      } else {
        a = wrapFrame(wrapEcho(onP));
      }
      break;
    }
    case 'spiral': {
      let lfo = make(27, {
        forma: 'Sierra',
        modoFrecuencia: 'Hz',
        frecuencia: d.lfoFreq || 0.12,
        amplitud: 100,
        offset: 0,
      });
      let sp = make(7, {
        tipo: d.spiral || 'Arquímedes',
        vueltas: d.vueltas || 4,
        radioInicio: d.r0 || 30,
        radioFin: d.r1 || 450,
        sentido: 'horario',
      });
      let onS = path(
        txt(d.texto, d.size || 24, {
          copias: d.copias || 26,
          fuente: d.font || 'Archivo Black',
          color: d.fg || '#0b0b0d',
        }),
        sp,
        { espaciado: 1.6, compensarCurvatura: 0.65, bucle: true },
      );
      onS.links = {
        inicioPorc: {
          source: lfo.id,
          amount: 1,
          offset: 0,
          mode: 'set',
          enabled: true,
        },
      };
      a = wrapEcho(wrapColor(onS));
      break;
    }
    case 'dial': {
      let lfo = make(27, {
        forma: 'Sierra',
        modoFrecuencia: 'Hz',
        frecuencia: d.lfoFreq || 0.08,
        amplitud: 360,
        offset: 0,
      });
      let dial = make(2, {
        radio: d.radio || 380,
        pasoGrados: d.paso || 12,
        formato: d.formato || 'numérico',
        orientación: d.orient || 'radial',
        tamaño: d.size || 30,
        fuente: d.font || 'Bebas Neue',
        color: d.fg || '#0b0b0d',
      });
      let ringsNode = make(9, {
        rotaciónGlobal: 0,
        fuente: d.font || 'Bebas Neue',
        color: d.accent || '#001aff',
      });
      ringsNode.links = {
        rotaciónGlobal: {
          source: lfo.id,
          amount: 1,
          offset: 0,
          mode: 'set',
          enabled: true,
        },
      };
      a = wrapFrame(make(21, {}, [dial, ringsNode]));
      break;
    }
    case 'expr': {
      let src = txt(d.texto, d.size || 30, {
        copias: d.copias || 22,
        fuente: d.font || 'Archivo Black',
        color: d.fg || '#0b0b0d',
      });
      let expr = make(
        26,
        {
          x: d.x || 'x',
          y: d.y || 'y',
          rot: d.rot || 'rot',
          scaleY: d.scaleY || 'scaleY',
          size: d.sizeExpr || 'size',
        },
        [src],
      );
      let out = wrapEcho(wrapColor(expr));
      a = d.feedback
        ? make(
            25,
            {
              decaimiento: 0.82,
              zoom: 1.008,
              rotación: 0.6,
              modoFusión: 'Pantalla',
            },
            [make(31, q, [out])],
          )
        : wrapFrame(out);
      break;
    }
    case 'particles': {
      let lfo = make(27, {
        forma: 'Pulso',
        modoFrecuencia: 'División BPM',
        división: '1',
        amplitud: 1,
        offset: 0.25,
      });
      let pt = make(
        36,
        {
          texto: d.texto,
          patrón: d.patron || 'Fuente',
          cantidad: d.cant || 80,
          velocidad: d.vel || 220,
          gravedad: d.grav ?? 100,
          dispersión: d.disp ?? 50,
          vida: d.vida || 3.2,
          fuente: d.font || 'Archivo Black',
          tamaño: d.size || 28,
          color: d.fg || '#f3f3ee',
        },
        [lfo],
      );
      if (d.attractor) {
        pt = make(
          43,
          {
            modo: d.attractor,
            radio: 380,
            fuerza: 0.8,
            rotarTangente: 44,
            escalarProximidad: 0.35,
          },
          [pt, lfo],
        );
      }
      a = wrapFrame(wrapEcho(pt));
      break;
    }
    case 'voronoi': {
      let lfo = make(27, {
        forma: 'Seno',
        modoFrecuencia: 'Hz',
        frecuencia: 0.4,
        amplitud: 0.85,
        offset: 0.15,
      });
      let vor = make(37, {
        texto: d.texto,
        patrón: d.patron || 'Filotaxis',
        cantidad: d.cant || 120,
        radio: d.radio || 430,
        fuente: d.font || 'Archivo Black',
        tamaño: d.size || 26,
        color: d.fg || '#0b0b0d',
      });
      a = make(
        43,
        {
          modo: d.attr || 'Vórtice',
          radio: 390,
          fuerza: 0.78,
          rotarTangente: 36,
          escalarProximidad: 0.55,
        },
        [vor, lfo],
      );
      break;
    }
    case 'physics': {
      a = make(
        17,
        {
          gravedadX: d.gx ?? 0,
          gravedadY: d.gy ?? 140,
          viento: d.wind ?? 20,
          turbulencia: d.turb ?? 28,
          amortiguación: 0.94,
          rigidezResortes: d.spring ?? 36,
          retornoOrigen: 26,
          colisiónGlifos: Boolean(d.collide),
          restitución: 0.45,
          límitesLienzo: 'rebote',
        },
        [
          make(1, {
            texto: d.texto,
            filas: d.filas || 8,
            columnas: d.cols || 14,
            interlineado: d.lead || 108,
            tamaño: d.size || 38,
            alineación: 'centro',
            fuente: d.font || 'Archivo Black',
            color: d.fg || '#0b0b0d',
          }),
        ],
      );
      break;
    }
    case 'halftone': {
      let mat = make(
        13,
        {
          objetivo: 'Escala',
          amplitud: 0.42,
          frecuencia: 0.22,
          velocidad: 2.0,
          variableEje: 'r',
        },
        [
          make(1, {
            texto: d.texto,
            filas: d.filas || 16,
            columnas: d.cols || 12,
            tamaño: d.size || 44,
            interlineado: d.lead || 58,
            alineación: 'centro',
            fuente: d.font || 'Archivo Black',
            color: d.fg || '#0b0b0d',
          }),
        ],
      );
      let paperNode = make(31, q, [mat]);
      let ht = make(
        45,
        {
          modo: d.modo || 'Puntos',
          tamañoCelda: d.cell || 10,
          ángulo: d.angle ?? 30,
          colorClaro: d.light || '#f5f5f2',
          colorOscuro: d.dark || '#0b0b0d',
          contraste: 1.45,
        },
        [paperNode],
      );
      a = wrapFrame(ht);
      break;
    }
    case 'mask': {
      let fld = make(4, {
        algoritmo: d.algo || 'Simplex',
        escalaX: d.escala || 3.0,
        escalaY: d.escala || 3.0,
        velocidad: d.vel || 0.42,
        contraste: 1.6,
      });
      a = make(
        23,
        {
          umbralMin: d.umbral ?? 0.48,
          granularidad: d.granularidad || 'Palabra',
          deshilachadoBorde: 0.16,
        },
        [
          grid(d.texto, {
            tamaño: d.size || 26,
            interlineado: d.lead || 34,
            fuente: d.font || 'Archivo Black',
            color: d.fg || '#f3f3ee',
          }),
          fld,
        ],
      );
      if (d.lfoUmbral) {
        let lfo = make(27, {
          forma: 'Seno',
          modoFrecuencia: 'Hz',
          frecuencia: 0.35,
          amplitud: 0.32,
          offset: d.umbral ?? 0.48,
        });
        a.links = {
          umbralMin: {
            source: lfo.id,
            amount: 1,
            offset: 0,
            mode: 'set',
            enabled: true,
          },
        };
      }
      break;
    }
    case 'contour': {
      let fld = make(4, {
        algoritmo: d.algo || 'FBM',
        escalaX: d.escala || 2.4,
        escalaY: d.escala || 2.4,
        octavas: 3,
        velocidad: d.vel || 0.45,
        contraste: 1.5,
      });
      let ct = make(
        10,
        {
          modo: 'Isolíneas',
          niveles: d.niveles || 5,
          simplificación: 2.5,
          iteracionesSuavizado: 2,
        },
        [fld],
      );
      let onC = path(
        txt(d.texto, 20, {
          copias: 60,
          fuente: 'IBM Plex Sans Condensed',
          peso: 700,
          color: d.fg || '#0b0b0d',
        }),
        ct,
        { espaciado: 1.4, compensarCurvatura: 0.55 },
      );
      a = wrapColor(onC);
      break;
    }
    case 'field': {
      let fA = make(4, {
        algoritmo: d.algoA || 'Ondas seno',
        escalaX: 3.8,
        escalaY: 2.8,
        velocidad: 0.6,
      });
      let fB = make(4, {
        algoritmo: d.algoB || 'Anillos',
        escalaX: 3.4,
        escalaY: 3.4,
        velocidad: 0.5,
      });
      let logic = make(24, { operación: d.op || 'ADD', recortar01: true }, [
        fA,
        fB,
      ]);
      let mat = grid(d.texto, {
        filas: 30,
        tamaño: d.size || 24,
        interlineado: d.lead || 36,
        fuente: d.font || 'Archivo Black',
        color: d.fg || '#0b0b0d',
      });
      let disp = make(
        16,
        {
          modoVector: d.modoVec || 'Gradiente',
          fuerzaX: d.fx || 72,
          fuerzaY: d.fy || 72,
          escalarPorCampo: 0.75,
          rotarPorCampo: 26,
        },
        [mat, logic],
      );
      a = d.stops
        ? make(19, { modo: 'Por campo', paradas: d.stops }, [disp, logic])
        : disp;
      break;
    }
    case 'stagger': {
      let env = make(47, {
        ataque: 0.08,
        decaimiento: 0.25,
        sostenido: 0.5,
        liberación: 0.35,
        cicloBPM: true,
        división: '2',
        amplitud: 1,
      });
      let vor = make(37, {
        texto: d.texto,
        patrón: d.patron || 'Hexagonal',
        cantidad: d.cant || 96,
        radio: d.radio || 430,
        fuente: d.font || 'Archivo Black',
        tamaño: d.size || 32,
        color: d.fg || '#0b0b0d',
      });
      let st = make(
        44,
        {
          progreso: 0.5,
          ventana: 0.38,
          curva: d.curva || 'Suave',
          orden: d.orden || 'Centro',
          desplazamientoY: 60,
          escalaInicial: 0.2,
          rotaciónInicial: 24,
          opacidadInicial: 0.05,
        },
        [vor],
      );
      st.links = {
        progreso: {
          source: env.id,
          amount: 1,
          offset: 0,
          mode: 'set',
          enabled: true,
        },
      };
      a = wrapFrame(st);
      break;
    }
    case 'kaleido': {
      let lfo = make(27, {
        forma: 'Seno',
        modoFrecuencia: 'Hz',
        frecuencia: 0.2,
        amplitud: 70,
        offset: 0,
      });
      let t = make(
        13,
        {
          objetivo: 'Posición Y',
          amplitud: 52,
          frecuencia: 0.3,
          velocidad: 2.0,
        },
        [
          txt(d.texto, d.size || 38, {
            copias: 10,
            fuente: d.font || 'Syne',
            color: d.fg || '#f3f3ee',
          }),
        ],
      );
      let kal = make(
        42,
        {
          sectores: d.sectores || 6,
          reflejarAlternos: true,
          torsión: d.torsion || 28,
          radioOffset: 90,
        },
        [t],
      );
      kal.links = {
        torsión: {
          source: lfo.id,
          amount: 1,
          offset: d.torsion || 28,
          mode: 'set',
          enabled: true,
        },
      };
      let pNode = make(31, q, [kal]);
      a = make(
        46,
        {
          modo: d.tileMode || 'Espejo XY',
          repeticionesX: d.rx || 2,
          repeticionesY: d.ry || 2,
        },
        [pNode],
      );
      break;
    }
    case 'morph': {
      let sA = make(5, {
        primitiva: d.shapeA || 'Estrella',
        radio: 395,
        lados: 6,
        resolución: 512,
      });
      let sB = make(5, {
        primitiva: d.shapeB || 'Polígono',
        radio: 395,
        lados: 5,
        resolución: 512,
      });
      let lfo = make(27, {
        forma: 'Seno',
        modoFrecuencia: 'Hz',
        frecuencia: 0.32,
        amplitud: 0.5,
        offset: 0.5,
      });
      let m = make(40, { progreso: 0.5, cerrar: true, muestras: 256 }, [
        sA,
        sB,
      ]);
      m.links = {
        progreso: {
          source: lfo.id,
          amount: 1,
          offset: 0,
          mode: 'set',
          enabled: true,
        },
      };
      let r = make(
        38,
        {
          colorRelleno: d.bg || '#f5f5f2',
          colorTrazo: d.stroke || '#001aff',
          grosorTrazo: 2,
          rellenar: false,
          cerrar: true,
        },
        [m],
      );
      let onM = path(
        txt(d.texto, d.size || 24, {
          copias: 24,
          fuente: d.font || 'Archivo Black',
          color: d.fg || '#0b0b0d',
        }),
        m,
        {
          espaciado: 2.3,
          compensarCurvatura: 0.45,
          escalaPorCurvatura: 0,
          bucle: true,
        },
      );
      a = make(22, { modo: 'Normal', opacidadB: 1 }, [r, onM]);
      break;
    }
    case 'blend': {
      let aTxt = make(
        13,
        {
          objetivo: 'Posición X',
          amplitud: 110,
          frecuencia: 0.24,
          velocidad: 1.4,
          variableEje: 'row',
        },
        [
          make(1, {
            texto: d.textoA,
            filas: d.filas || 16,
            columnas: d.cols || 10,
            tamaño: d.size || 60,
            interlineado: d.lead || 68,
            alineación: 'centro',
            fuente: d.font || 'Archivo Black',
            color: d.colorA || '#001aff',
          }),
        ],
      );
      let bTxt = make(
        13,
        {
          objetivo: 'Posición X',
          amplitud: -110,
          frecuencia: 0.24,
          velocidad: 1.4,
          variableEje: 'row',
          fase: PI,
        },
        [
          make(1, {
            texto: d.textoB,
            filas: d.filas || 16,
            columnas: d.cols || 10,
            tamaño: d.size || 60,
            interlineado: d.lead || 68,
            alineación: 'centro',
            fuente: d.font || 'Archivo Black',
            color: d.colorB || '#e01e00',
          }),
        ],
      );
      let bl = make(22, { modo: d.modo || 'Diferencia', opacidadB: 1 }, [
        aTxt,
        bTxt,
      ]);
      a = d.feedback
        ? make(
            25,
            {
              decaimiento: 0.78,
              zoom: 1.006,
              rotación: 0.4,
              modoFusión: 'Diferencia',
            },
            [make(31, q, [bl])],
          )
        : wrapFrame(bl);
      break;
    }
    case 'mutate': {
      let lfo = make(27, {
        forma: 'Triángulo',
        modoFrecuencia: 'División BPM',
        división: '1',
        amplitud: 0.5,
        offset: 0.5,
      });
      let mat = make(1, {
        texto: d.texto,
        filas: d.filas || 18,
        columnas: d.cols || 18,
        tamaño: d.size || 30,
        interlineado: d.lead || 52,
        alineación: 'centro',
        fuente: d.font || 'Space Mono',
        color: d.fg || '#c8ff00',
      });
      let mut = make(
        30,
        {
          operación: d.op || 'Desplazamiento César',
          progreso: 0.4,
          semilla: 23,
        },
        [mat],
      );
      mut.links = {
        progreso: {
          source: lfo.id,
          amount: 0.9,
          offset: 0.05,
          mode: 'set',
          enabled: true,
        },
      };
      let out = d.scatter
        ? make(
            18,
            {
              varX: 14,
              varY: 8,
              varRot: 8,
              varEscala: 0.12,
              animarSemilla: true,
            },
            [mut],
          )
        : mut;
      a = d.postfx
        ? make(
            32,
            {
              ditheringBayer: d.postfx === 'bayer',
              resplandor: d.postfx === 'glow' ? 0.42 : 0,
            },
            [make(31, q, [out])],
          )
        : out;
      break;
    }
    default:
      a = make(0);
  }
  return { node: a, paper: q };
}

function blankProject(title = 'Sin título') {
  let previous = session.project;
  const p = blank(title);
  const format = getPref('defaultFormat', '4:5');
  const dims = formats[format];
  if (Array.isArray(dims) && dims.length === 2) {
    p.canvas.preset = format;
    p.canvas.width = dims[0];
    p.canvas.height = dims[1];
  }
  const fps = Number(getPref('defaultFps', 60));
  if (Number.isFinite(fps) && fps > 0) p.canvas.fps = fps;
  const bpm = Number(getPref('defaultBpm', 120));
  if (Number.isFinite(bpm) && bpm > 0) p.canvas.bpm = bpm;
  session.project = p;
  try {
    finish(make(0));
  } finally {
    session.project = previous;
  }
  return p;
}

export {
  layout,
  example,
  titles,
  categories,
  exampleCategory,
  demoMeta,
  blank,
  finish,
  blankProject,
};
