const C = (overrides = {}) => ({
  width: 1080,
  height: 1350,
  preset: '4:5',
  fps: 60,
  bpm: 120,
  loopDuration: 10,
  seed: 42,
  ...overrides,
});

const add = (api, type, x, y, params = {}) =>
  api.addNode(type, x, y, params).id;

const link = (api, from, to, slot = 0, delayed = false) =>
  api.connect(from, to, slot, delayed);

const map = (api, from, to, param, amount = 1, offset = 0, mode = 'set') =>
  api.mapParam(from, to, param, { amount, offset, mode });

const keys = (api, nodeId, param, pts, easing = 'Suave') => {
  for (const [t, v] of pts) api.setKey(nodeId, param, t, v, easing);
};

// ============================================================================
// 1. RUIDO Y GLITCH (24 demos)
// ============================================================================
const ruidoYGlitch = [
  {
    title: 'Deriva Simplex por gradiente',
    category: 'Ruido y glitch',
    canvas: C({ seed: 101 }),
    bg: {
      colorFondo: '#f4f2ec',
      textura: 'Papel algodón',
      opacidadTextura: 0.08,
    },
    build(api) {
      const g = add(api, 1, 0, 0, {
        texto: 'DERIVA ',
        filas: 14,
        columnas: 16,
        tracking: 2,
        interlineado: 64,
        fuente: 'Archivo Black',
        tamaño: 32,
        peso: 800,
        color: '#111114',
      });
      const f = add(api, 4, 0, 220, {
        algoritmo: 'Simplex',
        escalaX: 2.8,
        escalaY: 2.4,
        octavas: 3,
        velocidad: 0.35,
        semilla: 101,
        contraste: 1.25,
      });
      const d = add(api, 16, 300, 0, {
        fuerzaX: 46,
        fuerzaY: 54,
        modoVector: 'Gradiente',
        rotarPorCampo: 0.35,
        escalarPorCampo: 0.28,
      });
      const col = add(api, 19, 600, 0, {
        modo: 'Por campo',
        paradas: ['#0d1b2a', '#2563eb', '#e11d48'],
      });
      link(api, g, d, 0);
      link(api, f, d, 1);
      link(api, d, col, 0);
      link(api, f, col, 1);
      return col;
    },
  },
  {
    title: 'Falla Voronoi con grietas',
    category: 'Ruido y glitch',
    canvas: C({ seed: 102 }),
    build(api) {
      const g = add(api, 1, 0, -120, {
        texto: 'FRACTURA ',
        filas: 12,
        columnas: 14,
        tracking: 4,
        interlineado: 76,
        fuente: 'Space Grotesk',
        tamaño: 34,
        peso: 700,
        color: '#f2f2f0',
      });
      const f1 = add(api, 4, 0, 140, {
        algoritmo: 'Voronoi',
        escalaX: 3.5,
        escalaY: 3.5,
        octavas: 2,
        velocidad: 0.22,
        semilla: 204,
        contraste: 1.3,
      });
      const f2 = add(api, 4, 0, 340, {
        algoritmo: 'Bandas con grietas',
        escalaX: 2.2,
        escalaY: 6.5,
        octavas: 3,
        velocidad: 0.3,
        semilla: 309,
        contraste: 1.4,
      });
      const fl = add(api, 24, 300, 220, {
        operación: 'DIFF (XOR)',
        peso: 0.55,
        recortar01: true,
      });
      const d = add(api, 16, 600, 0, {
        fuerzaX: 62,
        fuerzaY: 18,
        modoVector: 'Escalar',
        rotarPorCampo: 0.15,
      });
      const p = add(api, 31, 900, 0, {
        colorFondo: '#0e0f13',
        textura: 'Grano fílmico',
        opacidadTextura: 0.12,
        viñeta: 0.35,
      });
      const fx = add(api, 32, 1200, 0, {
        aberraciónCromática: 5,
        ángulo: 8,
        resplandor: 0.22,
      });
      link(api, f1, fl, 0);
      link(api, f2, fl, 1);
      link(api, g, d, 0);
      link(api, fl, d, 1);
      link(api, d, p, 0);
      link(api, p, fx, 0);
      return fx;
    },
  },
  {
    title: 'Aberración cromática diagonal',
    category: 'Ruido y glitch',
    canvas: C({ seed: 103 }),
    build(api) {
      const g = add(api, 0, 0, 0, {
        texto: 'SEÑAL DESFASADA',
        repetir: true,
        copias: 6,
        separador: ' · ',
        unidad: 'Línea',
        fuente: 'Archivo Black',
        tamaño: 84,
        peso: 900,
        color: '#f7f5f0',
      });
      const w = add(api, 13, 300, 0, {
        objetivo: 'Posición X',
        forma: 'Triángulo',
        amplitud: 38,
        frecuencia: 0.35,
        velocidad: 1.4,
        variableEje: 'row',
      });
      const lfo = add(api, 27, 300, 220, {
        forma: 'Seno',
        modoFrecuencia: 'Hz',
        frecuencia: 0.25,
        amplitud: 5,
        offset: 7,
      });
      const p = add(api, 31, 600, 0, {
        colorFondo: '#111216',
        textura: 'Líneas CRT',
        opacidadTextura: 0.14,
        viñeta: 0.4,
      });
      const fx = add(api, 32, 900, 0, {
        aberraciónCromática: 7,
        ángulo: 35,
        desenfoqueDireccional: 2,
        resplandor: 0.35,
      });
      link(api, g, w, 0);
      link(api, w, p, 0);
      link(api, p, fx, 0);
      map(api, lfo, fx, 'aberraciónCromática', 1, 0, 'set');
      keys(api, fx, 'ángulo', [
        [0, 20],
        [5, 65],
        [10, 20],
      ]);
      return fx;
    },
  },
  {
    title: 'Tramado Bayer editorial',
    category: 'Ruido y glitch',
    canvas: C({ seed: 104 }),
    build(api) {
      const g = add(api, 1, 0, 0, {
        texto: 'BIT ',
        filas: 10,
        columnas: 12,
        tracking: 8,
        interlineado: 94,
        fuente: 'Archivo Black',
        tamaño: 64,
        peso: 900,
        color: '#ffffff',
      });
      const f = add(api, 4, 0, 220, {
        algoritmo: 'FBM',
        escalaX: 2.0,
        escalaY: 2.0,
        octavas: 4,
        velocidad: 0.28,
        semilla: 404,
        contraste: 1.5,
      });
      const col = add(api, 19, 300, 0, {
        modo: 'Por campo',
        paradas: ['#1c1c1e', '#9ca3af', '#ffffff'],
      });
      const p = add(api, 31, 600, 0, {
        colorFondo: '#141418',
        gradiente: 'Radial',
        colorSecundario: '#2f323b',
      });
      const fx = add(api, 32, 900, 0, {
        ditheringBayer: true,
        umbralBinario: true,
        nivel: 0.48,
      });
      link(api, g, col, 0);
      link(api, f, col, 1);
      link(api, col, p, 0);
      link(api, p, fx, 0);
      keys(api, fx, 'nivel', [
        [0, 0.36],
        [5, 0.62],
        [10, 0.36],
      ]);
      return fx;
    },
  },
  {
    title: 'Caleidoscopio FBM en torsión',
    category: 'Ruido y glitch',
    canvas: C({ seed: 105 }),
    bg: {
      colorFondo: '#0d0e14',
      textura: 'Grano fílmico',
      opacidadTextura: 0.08,
    },
    build(api) {
      const g = add(api, 0, 0, 0, {
        texto: 'PRISMA·ÓPTICO ',
        repetir: true,
        copias: 4,
        separador: ' ',
        fuente: 'Syne',
        tamaño: 54,
        peso: 800,
        color: '#f4f4f5',
      });
      const w = add(api, 13, 280, 0, {
        objetivo: 'Posición Y',
        forma: 'Seno',
        amplitud: 64,
        frecuencia: 0.32,
        velocidad: 1.5,
        variableEje: 'i',
      });
      const k = add(api, 42, 580, 0, {
        sectores: 6,
        reflejarAlternos: true,
        torsión: 28,
        radioOffset: 45,
      });
      const lfo = add(api, 27, 280, 220, {
        forma: 'Seno',
        modoFrecuencia: 'Hz',
        frecuencia: 0.15,
        amplitud: 90,
        offset: 0,
      });
      const col = add(api, 19, 880, 0, {
        modo: 'Gradiente radial',
        paradas: ['#60e4cc', '#3b82f6', '#f43f5e'],
      });
      link(api, g, w, 0);
      link(api, w, k, 0);
      link(api, k, col, 0);
      map(api, lfo, k, 'torsión', 1, 0, 'set');
      return col;
    },
  },
  {
    title: 'Mosaico espejo en bandas',
    category: 'Ruido y glitch',
    canvas: C({ seed: 106 }),
    build(api) {
      const g = add(api, 1, 0, 0, {
        texto: 'BANDAS ',
        filas: 12,
        columnas: 10,
        tracking: 4,
        interlineado: 78,
        fuente: 'Archivo Black',
        tamaño: 42,
        peso: 800,
        color: '#111111',
      });
      const f = add(api, 4, 0, 220, {
        algoritmo: 'Ondas seno',
        escalaX: 3.0,
        escalaY: 1.8,
        octavas: 2,
        velocidad: 0.4,
        semilla: 106,
      });
      const d = add(api, 16, 300, 0, {
        fuerzaX: 36,
        fuerzaY: 28,
        modoVector: 'Curl',
        rotarPorCampo: 0.25,
      });
      const p = add(api, 31, 600, 0, {
        colorFondo: '#f0eee8',
        textura: 'Papel prensa',
        opacidadTextura: 0.1,
      });
      const m = add(api, 46, 900, 0, {
        modo: 'Bandas',
        repeticionesX: 4,
        repeticionesY: 6,
        rotación: 0,
        desfase: 0.2,
      });
      link(api, g, d, 0);
      link(api, f, d, 1);
      link(api, d, p, 0);
      link(api, p, m, 0);
      keys(api, m, 'desfase', [
        [0, -0.45],
        [5, 0.45],
        [10, -0.45],
      ]);
      return m;
    },
  },
  {
    title: 'Eco de desplazamiento retro',
    category: 'Ruido y glitch',
    canvas: C({ seed: 107 }),
    build(api) {
      const g = add(api, 0, 0, -100, {
        texto: 'BUCLE·MEMORIA·',
        repetir: true,
        copias: 2,
        separador: '',
        fuente: 'Archivo Black',
        tamaño: 42,
        peso: 800,
        color: '#60e4cc',
      });
      const geo = add(api, 5, 0, 120, {
        primitiva: 'Círculo',
        radio: 290,
        resolución: 256,
      });
      const top = add(api, 8, 300, 0, {
        inicioPorc: 0,
        espaciado: 2,
        alinearTangente: true,
        bucle: true,
      });
      const p = add(api, 31, 600, 0, {
        colorFondo: '#090b10',
        viñeta: 0.35,
      });
      const lfo = add(api, 27, 0, 260, {
        forma: 'Sierra',
        modoFrecuencia: 'Hz',
        frecuencia: 0.25,
        amplitud: 100,
        offset: 50,
      });
      const fb = add(api, 25, 900, 0, {
        decaimiento: 0.86,
        zoom: 1.008,
        rotación: 0.65,
        dx: 2,
        dy: -1,
        modoFusión: 'Pantalla',
      });
      link(api, g, top, 0);
      link(api, geo, top, 1);
      link(api, top, p, 0);
      link(api, p, fb, 0);
      map(api, lfo, top, 'inicioPorc', 1, 0, 'set');
      keys(
        api,
        top,
        'inicioPorc',
        [
          [0, 0],
          [10, 100],
        ],
        'Lineal',
      );
      return fb;
    },
  },
  {
    title: 'Estela tipográfica cruzada',
    category: 'Ruido y glitch',
    canvas: C({ seed: 108 }),
    bg: { colorFondo: '#101015', viñeta: 0.3 },
    build(api) {
      const a = add(api, 0, 0, -140, {
        texto: 'EJE A',
        fuente: 'Archivo Black',
        tamaño: 118,
        peso: 900,
        color: '#ff4d6d',
      });
      const b = add(api, 0, 0, 140, {
        texto: 'EJE B',
        fuente: 'Archivo Black',
        tamaño: 118,
        peso: 900,
        color: '#60e4cc',
      });
      const ta = add(api, 41, 280, -140, {
        copias: 8,
        pasoPx: 22,
        ángulo: 35,
        escalaPaso: -0.05,
        opacidadInicio: 0.72,
        opacidadFin: 0.08,
        colorFinal: '#3a0ca3',
      });
      const tb = add(api, 41, 280, 140, {
        copias: 8,
        pasoPx: 22,
        ángulo: -145,
        escalaPaso: -0.05,
        opacidadInicio: 0.72,
        opacidadFin: 0.08,
        colorFinal: '#00b4d8',
      });
      const m = add(api, 21, 600, 0, {
        orden: 'Intercalado',
        opacidadA: 0.95,
        opacidadB: 0.95,
      });
      const sc = add(api, 18, 900, 0, {
        varX: 4,
        varY: 4,
        varRot: 2,
        varEscala: 0.02,
        distribución: 'Gaussiana',
        semilla: 108,
        animarSemilla: false,
      });
      link(api, a, ta, 0);
      link(api, b, tb, 0);
      link(api, ta, m, 0);
      link(api, tb, m, 1);
      link(api, m, sc, 0);
      keys(api, ta, 'ángulo', [
        [0, 20],
        [5, 75],
        [10, 20],
      ]);
      keys(api, tb, 'ángulo', [
        [0, -160],
        [5, -105],
        [10, -160],
      ]);
      return sc;
    },
  },
  {
    title: 'Cifrado César progresivo',
    category: 'Ruido y glitch',
    canvas: C({ seed: 109 }),
    build(api) {
      const g = add(api, 1, 0, -60, {
        texto: 'SISTEMA ACTIVO ',
        filas: 11,
        columnas: 15,
        tracking: 3,
        interlineado: 74,
        fuente: 'IBM Plex Mono',
        tamaño: 32,
        peso: 600,
        color: '#22c55e',
      });
      const lfo = add(api, 27, 0, 180, {
        forma: 'Triángulo',
        modoFrecuencia: 'Hz',
        frecuencia: 0.12,
        amplitud: 0.45,
        offset: 0.5,
      });
      const mut = add(api, 30, 320, 0, {
        operación: 'Desplazamiento César',
        progreso: 0.3,
        semilla: 109,
        sustituto: '·',
      });
      const p = add(api, 31, 620, 0, {
        colorFondo: '#07110b',
        textura: 'Líneas CRT',
        opacidadTextura: 0.12,
        viñeta: 0.38,
      });
      const fx = add(api, 32, 920, 0, {
        resplandor: 0.4,
        aberraciónCromática: 2,
      });
      link(api, g, mut, 0);
      link(api, lfo, mut, 1);
      link(api, mut, p, 0);
      link(api, p, fx, 0);
      map(api, lfo, mut, 'progreso', 1, 0, 'set');
      return fx;
    },
  },
  {
    title: 'Revelado por ruido alfabético',
    category: 'Ruido y glitch',
    canvas: C({ seed: 110 }),
    bg: {
      colorFondo: '#f5f3ee',
      textura: 'Cuadrícula',
      opacidadTextura: 0.08,
    },
    build(api) {
      const g = add(api, 0, 0, 0, {
        texto: 'DECISIÓN',
        repetir: true,
        copias: 5,
        separador: '\n',
        unidad: 'Línea',
        fuente: 'Archivo Black',
        tamaño: 112,
        peso: 900,
        color: '#111111',
      });
      const mut = add(api, 30, 320, 0, {
        operación: 'Ruido alfabético',
        progreso: 0.4,
        semilla: 110,
        sustituto: '#',
      });
      const col = add(api, 19, 640, 0, {
        modo: 'Por índice u',
        paradas: ['#111111', '#dc2626', '#1d4ed8'],
      });
      link(api, g, mut, 0);
      link(api, mut, col, 0);
      keys(api, mut, 'progreso', [
        [0, 0.05],
        [3.5, 0.72],
        [6.5, 0.72],
        [10, 0.05],
      ]);
      return col;
    },
  },
  {
    title: 'Permutación semántica con máscara',
    category: 'Ruido y glitch',
    canvas: C({ seed: 111 }),
    build(api) {
      const g = add(api, 1, 0, -100, {
        texto: 'ORDEN ',
        filas: 14,
        columnas: 14,
        tracking: 4,
        interlineado: 68,
        fuente: 'Space Grotesk',
        tamaño: 30,
        peso: 700,
        color: '#151518',
      });
      const f = add(api, 4, 0, 140, {
        algoritmo: 'Ondas seno',
        escalaX: 2.5,
        escalaY: 2.5,
        octavas: 2,
        velocidad: 0.3,
        semilla: 111,
      });
      const mask = add(api, 23, 300, 0, {
        operador: 'EN RANGO',
        umbralMin: 0.28,
        umbralMax: 0.78,
        granularidad: 'Carácter',
        acciónOcultar: 'Escala 0',
      });
      const mut = add(api, 30, 600, 0, {
        operación: 'Permutación por semilla',
        progreso: 0.45,
        semilla: 42,
      });
      const p = add(api, 31, 900, 0, {
        colorFondo: '#eae6dc',
        textura: 'Papel prensa',
        opacidadTextura: 0.14,
      });
      link(api, g, mask, 0);
      link(api, f, mask, 1);
      link(api, mask, mut, 0);
      link(api, mut, p, 0);
      keys(api, mut, 'progreso', [
        [0, 0],
        [5, 0.85],
        [10, 0],
      ]);
      return p;
    },
  },
  {
    title: 'Duotono halftone oscilante',
    category: 'Ruido y glitch',
    canvas: C({ seed: 112 }),
    build(api) {
      const g = add(api, 0, 0, 0, {
        texto: 'TRAMA',
        repetir: true,
        copias: 4,
        separador: ' ',
        fuente: 'Archivo Black',
        tamaño: 168,
        peso: 900,
        color: '#111111',
      });
      const w = add(api, 13, 280, 0, {
        objetivo: 'Escala',
        forma: 'Seno',
        amplitud: 0.32,
        frecuencia: 0.35,
        velocidad: 1.2,
        variableEje: 'i',
      });
      const p = add(api, 31, 560, 0, {
        colorFondo: '#f4efe6',
      });
      const ht = add(api, 45, 860, 0, {
        modo: 'Puntos',
        tamañoCelda: 14,
        ángulo: 28,
        colorClaro: '#f4efe6',
        colorOscuro: '#1b263b',
        contraste: 1.35,
      });
      const lfo = add(api, 27, 560, 220, {
        forma: 'Seno',
        modoFrecuencia: 'Hz',
        frecuencia: 0.12,
        amplitud: 25,
        offset: 30,
      });
      link(api, g, w, 0);
      link(api, w, p, 0);
      link(api, p, ht, 0);
      map(api, lfo, ht, 'ángulo', 1, 0, 'set');
      return ht;
    },
  },
  {
    title: 'Trama cruzada con aberración',
    category: 'Ruido y glitch',
    canvas: C({ seed: 113 }),
    build(api) {
      const g = add(api, 2, 0, -80, {
        inicioGrados: 0,
        finGrados: 360,
        pasoGrados: 15,
        radio: 340,
        formato: 'grados',
        orientación: 'radial',
        fuente: 'IBM Plex Mono',
        tamaño: 26,
        peso: 700,
        color: '#111111',
      });
      const f = add(api, 4, 0, 160, {
        algoritmo: 'Simplex',
        escalaX: 2.2,
        escalaY: 2.2,
        octavas: 3,
        velocidad: 0.35,
        semilla: 113,
      });
      const d = add(api, 16, 280, 0, {
        fuerzaX: 48,
        fuerzaY: 48,
        modoVector: 'Curl',
      });
      const p = add(api, 31, 560, 0, {
        colorFondo: '#f6f1e7',
      });
      const ht = add(api, 45, 840, 0, {
        modo: 'Trama cruzada',
        tamañoCelda: 10,
        ángulo: 36,
        colorClaro: '#f6f1e7',
        colorOscuro: '#1f1a1c',
        contraste: 1.3,
      });
      const fx = add(api, 32, 1120, 0, {
        aberraciónCromática: 4,
        ángulo: 15,
      });
      link(api, g, d, 0);
      link(api, f, d, 1);
      link(api, d, p, 0);
      link(api, p, ht, 0);
      link(api, ht, fx, 0);
      keys(api, ht, 'ángulo', [
        [0, 15],
        [5, 75],
        [10, 15],
      ]);
      return fx;
    },
  },
  {
    title: 'Máscara booleana XOR en campos',
    category: 'Ruido y glitch',
    canvas: C({ seed: 114 }),
    bg: {
      colorFondo: '#0d1016',
      textura: 'Cuadrícula',
      opacidadTextura: 0.08,
    },
    build(api) {
      const g = add(api, 1, 0, -140, {
        texto: 'LOGIC ',
        filas: 16,
        columnas: 16,
        tracking: 2,
        interlineado: 62,
        fuente: 'IBM Plex Mono',
        tamaño: 26,
        peso: 700,
        color: '#60e4cc',
      });
      const f1 = add(api, 4, 0, 120, {
        algoritmo: 'Anillos',
        escalaX: 2.5,
        escalaY: 2.5,
        octavas: 2,
        velocidad: 0.35,
        semilla: 114,
      });
      const f2 = add(api, 4, 0, 320, {
        algoritmo: 'Ondas seno',
        escalaX: 3.2,
        escalaY: 1.6,
        octavas: 2,
        velocidad: -0.28,
        semilla: 214,
      });
      const fl = add(api, 24, 300, 220, {
        operación: 'MIN (AND)',
        peso: 0.5,
        recortar01: true,
      });
      const mask = add(api, 23, 600, 0, {
        operador: 'XOR',
        umbralMin: 0.32,
        umbralMax: 0.68,
        granularidad: 'Carácter',
        acciónOcultar: 'Alfa',
      });
      const col = add(api, 19, 900, 0, {
        modo: 'Por campo',
        paradas: ['#0ea5e9', '#60e4cc', '#facc15'],
      });
      link(api, f1, fl, 0);
      link(api, f2, fl, 1);
      link(api, g, mask, 0);
      link(api, fl, mask, 1);
      link(api, mask, col, 0);
      link(api, fl, col, 1);
      return col;
    },
  },
  {
    title: 'Bandas con grietas y curl',
    category: 'Ruido y glitch',
    canvas: C({ seed: 115 }),
    build(api) {
      const g = add(api, 1, 0, -60, {
        texto: 'GRIETA ',
        filas: 13,
        columnas: 14,
        tracking: 4,
        interlineado: 70,
        fuente: 'Syne',
        tamaño: 34,
        peso: 800,
        color: '#ffffff',
      });
      const f = add(api, 4, 0, 180, {
        algoritmo: 'Bandas con grietas',
        escalaX: 1.8,
        escalaY: 5.0,
        octavas: 4,
        velocidad: 0.24,
        semilla: 115,
        contraste: 1.45,
      });
      const d = add(api, 16, 300, 0, {
        fuerzaX: 54,
        fuerzaY: 38,
        modoVector: 'Curl',
        rotarPorCampo: 0.22,
      });
      const col = add(api, 19, 600, 0, {
        modo: 'Por campo',
        paradas: ['#1e1b4b', '#ec4899', '#fde047'],
      });
      const p = add(api, 31, 900, 0, {
        colorFondo: '#0b0a14',
        viñeta: 0.35,
      });
      const fx = add(api, 32, 1180, 0, {
        resplandor: 0.38,
      });
      link(api, g, d, 0);
      link(api, f, d, 1);
      link(api, d, col, 0);
      link(api, f, col, 1);
      link(api, col, p, 0);
      link(api, p, fx, 0);
      return fx;
    },
  },
  {
    title: 'Micro-jitter gaussiano contenido',
    category: 'Ruido y glitch',
    canvas: C({ seed: 116 }),
    bg: {
      colorFondo: '#f4f2ee',
      textura: 'Papel algodón',
      opacidadTextura: 0.08,
    },
    build(api) {
      const g = add(api, 0, 0, 0, {
        texto: 'TEMBLOR',
        fuente: 'Archivo Black',
        tamaño: 118,
        peso: 900,
        color: '#111111',
      });
      const cl = add(api, 15, 280, 0, {
        copias: 7,
        distribución: 'Lineal',
        dx: 0,
        dy: 110,
        dOpacidad: -0.06,
        origenY: -330,
      });
      const sc = add(api, 18, 560, 0, {
        varX: 6,
        varY: 4,
        varRot: 3,
        varEscala: 0.04,
        distribución: 'Gaussiana',
        semilla: 116,
        animarSemilla: false,
      });
      const lfo = add(api, 27, 280, 220, {
        forma: 'Ruido suave',
        modoFrecuencia: 'Hz',
        frecuencia: 0.8,
        amplitud: 5,
        offset: 6,
      });
      link(api, g, cl, 0);
      link(api, cl, sc, 0);
      map(api, lfo, sc, 'varRot', 1, 0, 'set');
      map(api, lfo, sc, 'varX', 1.4, 2, 'set');
      return sc;
    },
  },
  {
    title: 'Líneas halftone en duotono',
    category: 'Ruido y glitch',
    canvas: C({ seed: 117 }),
    build(api) {
      const g = add(api, 0, 0, -100, {
        texto: 'LINEA·TRAMA·',
        repetir: true,
        copias: 4,
        separador: ' ',
        fuente: 'Archivo Black',
        tamaño: 44,
        peso: 800,
        color: '#111111',
      });
      const sp = add(api, 7, 0, 120, {
        tipo: 'Arquímedes',
        vueltas: 4.5,
        radioInicio: 45,
        radioFin: 430,
      });
      const top = add(api, 8, 300, 0, {
        inicioPorc: 0,
        espaciado: 1,
        alinearTangente: true,
        bucle: true,
      });
      const p = add(api, 31, 600, 0, {
        colorFondo: '#f7f2e8',
      });
      const ht = add(api, 45, 900, 0, {
        modo: 'Líneas',
        tamañoCelda: 12,
        ángulo: 20,
        colorClaro: '#f7f2e8',
        colorOscuro: '#b91c1c',
        contraste: 1.4,
      });
      link(api, g, top, 0);
      link(api, sp, top, 1);
      link(api, top, p, 0);
      link(api, p, ht, 0);
      keys(
        api,
        top,
        'inicioPorc',
        [
          [0, 0],
          [10, 100],
        ],
        'Lineal',
      );
      keys(api, ht, 'ángulo', [
        [0, 12],
        [5, 48],
        [10, 12],
      ]);
      return ht;
    },
  },
  {
    title: 'Inversión de umbral en grilla',
    category: 'Ruido y glitch',
    canvas: C({ seed: 118 }),
    build(api) {
      const g = add(api, 1, 0, -100, {
        texto: '┼─■ ',
        filas: 14,
        columnas: 14,
        tracking: 4,
        interlineado: 68,
        fuente: 'IBM Plex Mono',
        tamaño: 42,
        peso: 700,
        color: '#ffffff',
      });
      const f1 = add(api, 4, 0, 140, {
        algoritmo: 'FBM',
        escalaX: 2.5,
        escalaY: 2.5,
        octavas: 3,
        velocidad: 0.25,
        semilla: 118,
      });
      const inv = add(api, 24, 280, 140, {
        operación: 'INVERT A',
        recortar01: true,
      });
      const mask = add(api, 23, 560, 0, {
        operador: 'UMBRAL >',
        umbralMin: 0.42,
        granularidad: 'Carácter',
        acciónOcultar: 'Ocultar',
      });
      const p = add(api, 31, 840, 0, {
        colorFondo: '#101014',
      });
      const fx = add(api, 32, 1120, 0, {
        umbralBinario: true,
        nivel: 0.45,
        invertir: false,
      });
      link(api, f1, inv, 0);
      link(api, g, mask, 0);
      link(api, inv, mask, 1);
      link(api, mask, p, 0);
      link(api, p, fx, 0);
      keys(api, mask, 'umbralMin', [
        [0, 0.3],
        [5, 0.62],
        [10, 0.3],
      ]);
      return fx;
    },
  },
  {
    title: 'Caleidoscopio de espejo XY',
    category: 'Ruido y glitch',
    canvas: C({ seed: 119 }),
    build(api) {
      const g = add(api, 0, 0, 0, {
        texto: 'SIMETRÍA',
        fuente: 'Syne',
        tamaño: 78,
        peso: 800,
        color: '#f8fafc',
      });
      const cl = add(api, 15, 280, 0, {
        copias: 6,
        distribución: 'Circular',
        dx: 220,
        dy: 0,
        dRot: 60,
      });
      const p = add(api, 31, 560, 0, {
        colorFondo: '#0f172a',
        gradiente: 'Radial',
        colorSecundario: '#1e3a8a',
      });
      const lfo = add(api, 27, 280, 220, {
        forma: 'Seno',
        modoFrecuencia: 'Hz',
        frecuencia: 0.35,
        amplitud: 38,
        offset: 0,
      });
      const m = add(api, 46, 860, 0, {
        modo: 'Espejo XY',
        repeticionesX: 3,
        repeticionesY: 3,
        rotación: 0,
        desfase: 0,
      });
      link(api, g, cl, 0);
      link(api, cl, p, 0);
      link(api, p, m, 0);
      map(api, lfo, m, 'rotación', 1, 0, 'set');
      map(api, lfo, cl, 'dRot', 0.4, 60, 'set');
      keys(api, m, 'rotación', [
        [0, 0],
        [5, 45],
        [10, 0],
      ]);
      keys(api, cl, 'dRot', [
        [0, 45],
        [5, 75],
        [10, 45],
      ]);
      return m;
    },
  },
  {
    title: 'Feedback orbital en diferencia',
    category: 'Ruido y glitch',
    canvas: C({ seed: 120 }),
    build(api) {
      const g = add(api, 2, 0, 0, {
        inicioGrados: 0,
        finGrados: 360,
        pasoGrados: 20,
        radio: 290,
        formato: 'alfabético',
        orientación: 'tangente',
        fuente: 'Archivo Black',
        tamaño: 44,
        peso: 800,
        color: '#e2e8f0',
      });
      const w = add(api, 13, 280, 0, {
        objetivo: 'Rotación',
        forma: 'Seno',
        amplitud: 0.45,
        frecuencia: 0.25,
        velocidad: 1.1,
        variableEje: 'i',
      });
      const p = add(api, 31, 560, 0, {
        colorFondo: '#0b0c12',
      });
      const fb = add(api, 25, 860, 0, {
        decaimiento: 0.82,
        zoom: 1.012,
        rotación: 0.9,
        modoFusión: 'Diferencia',
      });
      link(api, g, w, 0);
      link(api, w, p, 0);
      link(api, p, fb, 0);
      keys(api, fb, 'rotación', [
        [0, 0.5],
        [5, 1.4],
        [10, 0.5],
      ]);
      return fb;
    },
  },
  {
    title: 'Sustitución condicional en onda',
    category: 'Ruido y glitch',
    canvas: C({ seed: 121 }),
    bg: { colorFondo: '#141418', viñeta: 0.28 },
    build(api) {
      const g = add(api, 0, 0, -60, {
        texto: 'BLOQUE·SEÑAL ',
        repetir: true,
        copias: 6,
        separador: ' ',
        unidad: 'Carácter',
        fuente: 'IBM Plex Mono',
        tamaño: 44,
        peso: 700,
        color: '#facc15',
      });
      const lfo = add(api, 27, 0, 160, {
        forma: 'Seno',
        modoFrecuencia: 'Hz',
        frecuencia: 0.14,
        amplitud: 0.4,
        offset: 0.45,
      });
      const mut = add(api, 30, 300, 0, {
        operación: 'Sustitución condicional',
        progreso: 0.35,
        semilla: 121,
        sustituto: '░',
      });
      const w = add(api, 13, 600, 0, {
        objetivo: 'Posición Y',
        forma: 'Seno',
        amplitud: 56,
        frecuencia: 0.24,
        velocidad: 1.2,
        variableEje: 'i',
      });
      link(api, g, mut, 0);
      link(api, lfo, mut, 1);
      link(api, mut, w, 0);
      map(api, lfo, mut, 'progreso', 1, 0, 'set');
      return w;
    },
  },
  {
    title: 'Interferencia LERP de dos campos',
    category: 'Ruido y glitch',
    canvas: C({ seed: 122 }),
    bg: { colorFondo: '#f5f4f0' },
    build(api) {
      const g = add(api, 1, 0, -140, {
        texto: 'LERP ',
        filas: 14,
        columnas: 14,
        tracking: 4,
        interlineado: 68,
        fuente: 'Space Grotesk',
        tamaño: 30,
        peso: 700,
        color: '#111111',
      });
      const f1 = add(api, 4, 0, 100, {
        algoritmo: 'Voronoi',
        escalaX: 3.2,
        escalaY: 3.2,
        octavas: 2,
        velocidad: 0.2,
        semilla: 122,
      });
      const f2 = add(api, 4, 0, 300, {
        algoritmo: 'Anillos',
        escalaX: 2.2,
        escalaY: 2.2,
        octavas: 2,
        velocidad: 0.28,
        semilla: 222,
      });
      const fl = add(api, 24, 300, 200, {
        operación: 'LERP',
        peso: 0.5,
        recortar01: true,
      });
      const d = add(api, 16, 600, 0, {
        fuerzaX: 52,
        fuerzaY: 52,
        modoVector: 'Gradiente',
        escalarPorCampo: 0.35,
      });
      const col = add(api, 19, 900, 0, {
        modo: 'Por campo',
        paradas: ['#0f172a', '#0284c7', '#f97316'],
      });
      link(api, f1, fl, 0);
      link(api, f2, fl, 1);
      link(api, g, d, 0);
      link(api, fl, d, 1);
      link(api, d, col, 0);
      link(api, fl, col, 1);
      keys(api, fl, 'peso', [
        [0, 0.1],
        [5, 0.9],
        [10, 0.1],
      ]);
      return col;
    },
  },
  {
    title: 'Doble aberración con estela',
    category: 'Ruido y glitch',
    canvas: C({ seed: 123 }),
    build(api) {
      const g = add(api, 0, 0, 0, {
        texto: 'ECO/RUIDO',
        fuente: 'Archivo Black',
        tamaño: 112,
        peso: 900,
        color: '#ffffff',
      });
      const te = add(api, 41, 280, 0, {
        copias: 7,
        pasoPx: 26,
        ángulo: 135,
        escalaPaso: -0.04,
        opacidadInicio: 0.78,
        opacidadFin: 0.1,
        colorFinal: '#60e4cc',
      });
      const p = add(api, 31, 560, 0, {
        colorFondo: '#09090d',
        textura: 'Grano fílmico',
        opacidadTextura: 0.14,
        viñeta: 0.4,
      });
      const fx = add(api, 32, 860, 0, {
        resplandor: 0.6,
        aberraciónCromática: 6,
        ángulo: 12,
      });
      link(api, g, te, 0);
      link(api, te, p, 0);
      link(api, p, fx, 0);
      keys(api, te, 'pasoPx', [
        [0, 14],
        [5, 42],
        [10, 14],
      ]);
      keys(api, fx, 'aberraciónCromática', [
        [0, 3],
        [5, 9],
        [10, 3],
      ]);
      return fx;
    },
  },
  {
    title: 'Deformación de trazo con ruido',
    category: 'Ruido y glitch',
    canvas: C({ seed: 124 }),
    build(api) {
      const g = add(api, 0, 0, -140, {
        texto: 'CONTORNO·DEFORMADO·',
        repetir: true,
        copias: 2,
        separador: '',
        fuente: 'Archivo Black',
        tamaño: 36,
        peso: 800,
        color: '#111111',
      });
      const sh = add(api, 5, 0, 60, {
        primitiva: 'Estrella',
        radio: 320,
        lados: 6,
        resolución: 256,
      });
      const f = add(api, 4, 0, 260, {
        algoritmo: 'FBM',
        escalaX: 2.0,
        escalaY: 2.0,
        octavas: 3,
        velocidad: 0.25,
        semilla: 124,
      });
      const wp = add(api, 39, 300, 120, {
        modo: 'Ruido',
        amplitud: 52,
        frecuencia: 0.025,
        velocidad: 1.2,
        semilla: 124,
      });
      const top = add(api, 8, 600, 0, {
        inicioPorc: 0,
        espaciado: 1,
        alinearTangente: true,
        bucle: true,
      });
      const p = add(api, 31, 900, 0, {
        colorFondo: '#f5f0e6',
      });
      const ht = add(api, 45, 1180, 0, {
        modo: 'Duotono',
        tamañoCelda: 8,
        colorClaro: '#f5f0e6',
        colorOscuro: '#1f2937',
        contraste: 1.3,
      });
      link(api, sh, wp, 0);
      link(api, f, wp, 1);
      link(api, g, top, 0);
      link(api, wp, top, 1);
      link(api, top, p, 0);
      link(api, p, ht, 0);
      keys(
        api,
        top,
        'inicioPorc',
        [
          [0, 0],
          [10, 100],
        ],
        'Lineal',
      );
      return ht;
    },
  },
];

// ============================================================================
// 2. AUDIO, PULSO Y KEYFRAMES (24 demos)
// ============================================================================
const audioPulsoKeyframes = [
  {
    title: 'Pulso senoidal BPM 1/4',
    category: 'Audio, pulso y keyframes',
    canvas: C({ bpm: 120, seed: 201 }),
    bg: {
      colorFondo: '#0e0f14',
      textura: 'Cuadrícula',
      opacidadTextura: 0.08,
    },
    build(api) {
      const g = add(api, 0, 0, 0, {
        texto: 'PULSO',
        fuente: 'Archivo Black',
        tamaño: 150,
        peso: 900,
        color: '#60e4cc',
      });
      const lfo = add(api, 27, 0, 220, {
        forma: 'Seno',
        modoFrecuencia: 'División BPM',
        división: '1/4',
        amplitud: 0.25,
        offset: 1.0,
      });
      const tr = add(api, 12, 320, 0, {
        escalaX: 1,
        escalaY: 1,
        pivote: 'Centro de límites',
      });
      link(api, g, tr, 0);
      map(api, lfo, tr, 'escalaX', 1, 0, 'set');
      map(api, lfo, tr, 'escalaY', 1, 0, 'set');
      keys(api, tr, 'rotación', [
        [0, -6],
        [5, 6],
        [10, -6],
      ]);
      return tr;
    },
  },
  {
    title: 'Sierra de barrido horizontal',
    category: 'Audio, pulso y keyframes',
    canvas: C({ bpm: 120, seed: 202 }),
    bg: { colorFondo: '#f4f2ec' },
    build(api) {
      const g = add(api, 1, 0, 0, {
        texto: 'BARRIDO ',
        filas: 11,
        columnas: 10,
        tracking: 4,
        interlineado: 82,
        fuente: 'Archivo Black',
        tamaño: 42,
        peso: 800,
        color: '#111111',
      });
      const lfo = add(api, 27, 0, 220, {
        forma: 'Sierra',
        modoFrecuencia: 'División BPM',
        división: '1/2',
        amplitud: 140,
        offset: 0,
      });
      const tr = add(api, 12, 320, 0, {
        pivote: 'Centro del lienzo',
      });
      const col = add(api, 19, 640, 0, {
        modo: 'Por fila',
        paradas: ['#111111', '#2563eb', '#111111'],
      });
      link(api, g, tr, 0);
      link(api, tr, col, 0);
      map(api, lfo, tr, 'tx', 1, 0, 'set');
      return col;
    },
  },
  {
    title: 'Triángulo de respiración tipográfica',
    category: 'Audio, pulso y keyframes',
    canvas: C({ bpm: 100, seed: 203 }),
    bg: {
      colorFondo: '#111216',
      textura: 'Grano fílmico',
      opacidadTextura: 0.08,
    },
    build(api) {
      const g = add(api, 0, 0, 0, {
        texto: 'RESPIRO',
        fuente: 'Syne',
        tamaño: 92,
        peso: 800,
        color: '#f8fafc',
      });
      const cl = add(api, 15, 280, 0, {
        copias: 6,
        distribución: 'Lineal',
        dy: 96,
        dOpacidad: -0.08,
        origenY: -240,
      });
      const w = add(api, 13, 560, 0, {
        objetivo: 'Posición Y',
        forma: 'Triángulo',
        amplitud: 24,
        frecuencia: 0.25,
        velocidad: 1.4,
        variableEje: 'i',
      });
      const lfo = add(api, 27, 280, 220, {
        forma: 'Triángulo',
        modoFrecuencia: 'Hz',
        frecuencia: 0.35,
        amplitud: 28,
        offset: 36,
      });
      link(api, g, cl, 0);
      link(api, cl, w, 0);
      map(api, lfo, w, 'amplitud', 1, 0, 'set');
      keys(api, cl, 'dEscala', [
        [0, -0.06],
        [5, 0.04],
        [10, -0.06],
      ]);
      return w;
    },
  },
  {
    title: 'Pulso cuadrado en rotación',
    category: 'Audio, pulso y keyframes',
    canvas: C({ bpm: 120, seed: 204 }),
    bg: { colorFondo: '#0c0d12' },
    build(api) {
      const g = add(api, 2, 0, 0, {
        inicioGrados: 0,
        finGrados: 360,
        pasoGrados: 15,
        radio: 320,
        formato: 'grados',
        orientación: 'radial',
        fuente: 'IBM Plex Mono',
        tamaño: 26,
        peso: 700,
        color: '#facc15',
      });
      const lfo = add(api, 27, 0, 220, {
        forma: 'Seno',
        modoFrecuencia: 'Hz',
        frecuencia: 0.9,
        amplitud: 1,
        offset: 0,
      });
      const sm = add(api, 48, 280, 220, {
        entradaMin: -1,
        entradaMax: 1,
        salidaMin: -45,
        salidaMax: 45,
        suavizadoSubida: 0.35,
        suavizadoBajada: 0.45,
        cuantizarPasos: 4,
      });
      const tr = add(api, 12, 560, 0, {
        pivote: 'Centro del lienzo',
      });
      link(api, g, tr, 0);
      link(api, lfo, sm, 0);
      map(api, sm, tr, 'rotación', 1, 0, 'set');
      return tr;
    },
  },
  {
    title: 'Compuerta lógica AND rítmica',
    category: 'Audio, pulso y keyframes',
    canvas: C({ bpm: 120, seed: 205 }),
    bg: { colorFondo: '#141418' },
    build(api) {
      const g = add(api, 0, 0, 0, {
        texto: 'AND GATE',
        fuente: 'Archivo Black',
        tamaño: 124,
        peso: 900,
        color: '#ffffff',
      });
      const l1 = add(api, 27, 0, 180, {
        forma: 'Pulso',
        modoFrecuencia: 'División BPM',
        división: '1/4',
        amplitud: 1,
      });
      const l2 = add(api, 27, 0, 340, {
        forma: 'Cuadrada',
        modoFrecuencia: 'División BPM',
        división: '1/2',
        amplitud: 1,
      });
      const gate = add(api, 28, 300, 240, {
        operador: 'AND',
        salidaVerdadera: 1.32,
        salidaFalsa: 0.86,
        suavizado: 0.28,
      });
      const tr = add(api, 12, 600, 0, {
        pivote: 'Centro de límites',
      });
      link(api, l1, gate, 0);
      link(api, l2, gate, 1);
      link(api, g, tr, 0);
      map(api, gate, tr, 'escalaX', 1, 0, 'set');
      map(api, gate, tr, 'escalaY', 1, 0, 'set');
      return tr;
    },
  },
  {
    title: 'Compuerta XOR en desplazamiento',
    category: 'Audio, pulso y keyframes',
    canvas: C({ bpm: 128, seed: 206 }),
    bg: { colorFondo: '#f4f0e8' },
    build(api) {
      const g = add(api, 1, 0, 0, {
        texto: 'XOR ',
        filas: 12,
        columnas: 12,
        tracking: 6,
        interlineado: 74,
        fuente: 'Archivo Black',
        tamaño: 42,
        peso: 900,
        color: '#dc2626',
      });
      const l1 = add(api, 27, 0, 180, {
        forma: 'Pulso',
        modoFrecuencia: 'División BPM',
        división: '1/2',
        amplitud: 1,
      });
      const l2 = add(api, 27, 0, 340, {
        forma: 'Triángulo',
        modoFrecuencia: 'División BPM',
        división: '1',
        amplitud: 1,
      });
      const gate = add(api, 28, 300, 240, {
        operador: 'XOR',
        salidaVerdadera: 68,
        salidaFalsa: 12,
        suavizado: 0.35,
      });
      const w = add(api, 13, 600, 0, {
        objetivo: 'Posición X',
        forma: 'Seno',
        amplitud: 40,
        frecuencia: 0.3,
        velocidad: 1.5,
        variableEje: 'row',
      });
      link(api, l1, gate, 0);
      link(api, l2, gate, 1);
      link(api, g, w, 0);
      map(api, gate, w, 'amplitud', 1, 0, 'set');
      return w;
    },
  },
  {
    title: 'Envolvente ADSR de ataque seco',
    category: 'Audio, pulso y keyframes',
    canvas: C({ bpm: 120, seed: 207 }),
    bg: { colorFondo: '#09090d' },
    build(api) {
      const g = add(api, 0, 0, 0, {
        texto: 'ATAQUE',
        fuente: 'Archivo Black',
        tamaño: 148,
        peso: 900,
        color: '#fb7185',
      });
      const lfo = add(api, 27, 0, 220, {
        forma: 'Pulso',
        modoFrecuencia: 'División BPM',
        división: '1/2',
        amplitud: 1,
      });
      const env = add(api, 47, 280, 220, {
        ataque: 0.04,
        decaimiento: 0.22,
        sostenido: 0.2,
        liberación: 0.35,
        cicloBPM: true,
        división: '1/2',
        umbralDisparo: 0.4,
        amplitud: 1,
      });
      const tr = add(api, 12, 560, 0, {
        pivote: 'Centro de límites',
      });
      link(api, lfo, env, 0);
      link(api, g, tr, 0);
      map(api, env, tr, 'escalaX', 0.45, 0.85, 'set');
      map(api, env, tr, 'escalaY', 0.45, 0.85, 'set');
      return tr;
    },
  },
  {
    title: 'ADSR sostenido con cascada',
    category: 'Audio, pulso y keyframes',
    canvas: C({ bpm: 110, seed: 208 }),
    bg: { colorFondo: '#10141c' },
    build(api) {
      const g = add(api, 0, 0, 0, {
        texto: 'CASCADA\nRÍTMICA',
        fuente: 'Archivo Black',
        tamaño: 120,
        peso: 900,
        color: '#60e4cc',
      });
      const lfo = add(api, 27, 0, 220, {
        forma: 'Pulso',
        modoFrecuencia: 'División BPM',
        división: '1/4',
        amplitud: 1,
      });
      const env = add(api, 47, 280, 220, {
        ataque: 0.18,
        decaimiento: 0.2,
        sostenido: 0.65,
        liberación: 0.45,
        cicloBPM: true,
        división: '1',
        umbralDisparo: 0.3,
        amplitud: 1,
      });
      const st = add(api, 44, 560, 0, {
        progreso: 0.5,
        ventana: 0.4,
        curva: 'Suave',
        orden: 'Centro',
        desplazamientoY: 64,
        escalaInicial: 0.3,
        rotaciónInicial: 18,
        opacidadInicial: 0.2,
      });
      link(api, lfo, env, 0);
      link(api, g, st, 0);
      map(api, env, st, 'progreso', 1, 0, 'set');
      return st;
    },
  },
  {
    title: 'Cuantización escalonada de señal',
    category: 'Audio, pulso y keyframes',
    canvas: C({ seed: 209 }),
    bg: { colorFondo: '#f5f4f0' },
    build(api) {
      const g = add(api, 0, 0, 0, {
        texto: 'PASO',
        fuente: 'Archivo Black',
        tamaño: 118,
        peso: 900,
        color: '#111111',
      });
      const cl = add(api, 15, 280, 0, {
        copias: 5,
        distribución: 'Circular',
        dx: 210,
        dRot: 72,
      });
      const lfo = add(api, 27, 0, 220, {
        forma: 'Seno',
        modoFrecuencia: 'Hz',
        frecuencia: 0.22,
        amplitud: 1,
      });
      const sm = add(api, 48, 280, 220, {
        entradaMin: -1,
        entradaMax: 1,
        salidaMin: -90,
        salidaMax: 90,
        cuantizarPasos: 6,
        suavizadoSubida: 0.3,
        suavizadoBajada: 0.3,
      });
      const tr = add(api, 12, 560, 0, {
        pivote: 'Centro del lienzo',
      });
      link(api, g, cl, 0);
      link(api, lfo, sm, 0);
      link(api, cl, tr, 0);
      map(api, sm, tr, 'rotación', 1, 0, 'set');
      return tr;
    },
  },
  {
    title: 'Rebote de rango fuera de límites',
    category: 'Audio, pulso y keyframes',
    canvas: C({ seed: 210 }),
    bg: { colorFondo: '#111216' },
    build(api) {
      const g = add(api, 0, 0, 0, {
        texto: 'REBOTE',
        fuente: 'Archivo Black',
        tamaño: 142,
        peso: 900,
        color: '#facc15',
      });
      const lfo = add(api, 27, 0, 220, {
        forma: 'Sierra',
        modoFrecuencia: 'Hz',
        frecuencia: 0.45,
        amplitud: 1,
        offset: 0.5,
      });
      const sm = add(api, 48, 280, 220, {
        entradaMin: 0,
        entradaMax: 0.7,
        salidaMin: 0.65,
        salidaMax: 1.48,
        modoFuera: 'Rebotar',
        suavizadoSubida: 0.5,
        suavizadoBajada: 0.5,
      });
      const tr = add(api, 12, 560, 0, {
        pivote: 'Centro de límites',
      });
      link(api, lfo, sm, 0);
      link(api, g, tr, 0);
      map(api, sm, tr, 'escalaX', 1, 0, 'set');
      map(api, sm, tr, 'escalaY', 1, 0, 'set');
      return tr;
    },
  },
  {
    title: 'Coreografía de keyframes 5 puntos',
    category: 'Audio, pulso y keyframes',
    canvas: C({ seed: 211 }),
    bg: {
      colorFondo: '#f4f2ec',
      textura: 'Cuadrícula',
      opacidadTextura: 0.08,
    },
    build(api) {
      const g = add(api, 0, 0, 0, {
        texto: 'CURVA',
        fuente: 'Archivo Black',
        tamaño: 152,
        peso: 900,
        color: '#0f172a',
      });
      const tr = add(api, 12, 320, 0, {
        pivote: 'Centro de límites',
      });
      link(api, g, tr, 0);
      keys(api, tr, 'tx', [
        [0, 0],
        [2, -180],
        [4, 160],
        [6, -120],
        [8, 120],
        [10, 0],
      ]);
      keys(api, tr, 'ty', [
        [0, 0],
        [2, -220],
        [4, -80],
        [6, 180],
        [8, -140],
        [10, 0],
      ]);
      keys(api, tr, 'rotación', [
        [0, 0],
        [2.5, -18],
        [5, 22],
        [7.5, -12],
        [10, 0],
      ]);
      keys(api, tr, 'escalaX', [
        [0, 1],
        [2, 0.72],
        [5, 1.32],
        [8, 0.84],
        [10, 1],
      ]);
      return tr;
    },
  },
  {
    title: 'Sesgo elástico en línea de tiempo',
    category: 'Audio, pulso y keyframes',
    canvas: C({ seed: 212 }),
    bg: { colorFondo: '#0f0f15' },
    build(api) {
      const g = add(api, 0, 0, 0, {
        texto: 'ELÁSTICO',
        repetir: true,
        copias: 4,
        separador: '\n',
        unidad: 'Línea',
        fuente: 'Archivo Black',
        tamaño: 112,
        peso: 900,
        color: '#38bdf8',
      });
      const lfo = add(api, 27, 0, 220, {
        forma: 'Seno',
        modoFrecuencia: 'Hz',
        frecuencia: 0.45,
        amplitud: 0.35,
        offset: 0,
      });
      const tr = add(api, 12, 300, 0, {
        pivote: 'Centro de límites',
      });
      const w = add(api, 13, 600, 0, {
        objetivo: 'Opacidad',
        forma: 'Seno',
        amplitud: 0.38,
        frecuencia: 0.45,
        velocidad: 2.2,
        variableEje: 'row',
      });
      link(api, g, tr, 0);
      link(api, tr, w, 0);
      map(api, lfo, tr, 'sesgoX', 1, 0, 'set');
      keys(
        api,
        tr,
        'sesgoX',
        [
          [0, 0],
          [2.5, 0.45],
          [5, -0.45],
          [7.5, 0.25],
          [10, 0],
        ],
        'Elástica',
      );
      keys(
        api,
        tr,
        'sesgoY',
        [
          [0, 0],
          [5, 0.2],
          [10, 0],
        ],
        'Suave',
      );
      return w;
    },
  },
  {
    title: 'Cascada con keyframes de ida y vuelta',
    category: 'Audio, pulso y keyframes',
    canvas: C({ seed: 213 }),
    bg: { colorFondo: '#111114' },
    build(api) {
      const g = add(api, 1, 0, 0, {
        texto: 'FLOW ',
        filas: 10,
        columnas: 10,
        tracking: 6,
        interlineado: 84,
        fuente: 'Archivo Black',
        tamaño: 38,
        peso: 800,
        color: '#f8fafc',
      });
      const st = add(api, 44, 300, 0, {
        progreso: 0.5,
        ventana: 0.35,
        curva: 'Desacelerar',
        orden: 'Índice',
        desplazamientoY: 56,
        escalaInicial: 0.25,
        rotaciónInicial: 35,
        opacidadInicial: 0.12,
      });
      const col = add(api, 19, 600, 0, {
        modo: 'Gradiente lineal',
        paradas: ['#ec4899', '#8b5cf6', '#38bdf8'],
        ángulo: 30,
      });
      link(api, g, st, 0);
      link(api, st, col, 0);
      keys(
        api,
        st,
        'progreso',
        [
          [0, 0.05],
          [4.5, 0.98],
          [5.5, 0.98],
          [10, 0.05],
        ],
        'Desacelerar',
      );
      return col;
    },
  },
  {
    title: 'Morphing de trayectorias por clave',
    category: 'Audio, pulso y keyframes',
    canvas: C({ seed: 214 }),
    bg: { colorFondo: '#f5f2eb' },
    build(api) {
      const s1 = add(api, 5, 0, -140, {
        primitiva: 'Polígono',
        radio: 320,
        lados: 4,
        resolución: 256,
      });
      const s2 = add(api, 5, 0, 140, {
        primitiva: 'Estrella',
        radio: 320,
        lados: 6,
        resolución: 256,
      });
      const mp = add(api, 40, 300, 0, {
        progreso: 0.5,
        cerrar: true,
        muestras: 256,
      });
      const g = add(api, 0, 300, -200, {
        texto: 'MORFOLOGÍA·GEOMÉTRICA·',
        repetir: true,
        copias: 2,
        separador: '',
        fuente: 'Archivo Black',
        tamaño: 34,
        peso: 800,
        color: '#111111',
      });
      const l1 = add(api, 27, 300, 220, {
        forma: 'Seno',
        modoFrecuencia: 'Hz',
        frecuencia: 0.35,
        amplitud: 0.48,
        offset: 0.5,
      });
      const l2 = add(api, 27, 620, 220, {
        forma: 'Sierra',
        modoFrecuencia: 'Hz',
        frecuencia: 0.25,
        amplitud: 100,
        offset: 50,
      });
      const top = add(api, 8, 620, 0, {
        inicioPorc: 0,
        espaciado: 1,
        alinearTangente: true,
        bucle: true,
      });
      link(api, s1, mp, 0);
      link(api, s2, mp, 1);
      link(api, g, top, 0);
      link(api, mp, top, 1);
      map(api, l1, mp, 'progreso', 1, 0, 'set');
      map(api, l2, top, 'inicioPorc', 1, 0, 'set');
      keys(api, mp, 'progreso', [
        [0, 0],
        [5, 1],
        [10, 0],
      ]);
      keys(
        api,
        top,
        'inicioPorc',
        [
          [0, 0],
          [10, 100],
        ],
        'Lineal',
      );
      return top;
    },
  },
  {
    title: 'Ruido suave en LFO orgánico',
    category: 'Audio, pulso y keyframes',
    canvas: C({ seed: 215 }),
    bg: { colorFondo: '#0b0d14' },
    build(api) {
      const f = add(api, 4, 0, -80, {
        algoritmo: 'Simplex',
        escalaX: 2.2,
        escalaY: 2.2,
        octavas: 3,
        velocidad: 0.2,
        semilla: 215,
      });
      const vt = add(api, 37, 280, -80, {
        texto: 'ORGANISMO ',
        patrón: 'Filotaxis',
        cantidad: 96,
        radio: 420,
        semilla: 215,
        fuente: 'Space Grotesk',
        tamaño: 24,
        peso: 700,
        color: '#60e4cc',
      });
      const lfo = add(api, 27, 0, 160, {
        forma: 'Ruido suave',
        modoFrecuencia: 'Hz',
        frecuencia: 0.55,
        amplitud: 1,
      });
      const sm = add(api, 48, 280, 160, {
        entradaMin: -1,
        entradaMax: 1,
        salidaMin: -0.9,
        salidaMax: 1.1,
        suavizadoSubida: 0.78,
        suavizadoBajada: 0.85,
      });
      const att = add(api, 43, 580, 0, {
        modo: 'Vórtice',
        radio: 380,
        fuerza: 0.55,
        rotarTangente: 35,
        escalarProximidad: 0.45,
      });
      link(api, f, vt, 0);
      link(api, lfo, sm, 0);
      link(api, vt, att, 0);
      link(api, sm, att, 1);
      map(api, sm, att, 'fuerza', 1, 0, 'set');
      return att;
    },
  },
  {
    title: 'Coseno en fase doble BPM',
    category: 'Audio, pulso y keyframes',
    canvas: C({ bpm: 120, seed: 216 }),
    bg: { colorFondo: '#141418' },
    build(api) {
      const g = add(api, 0, 0, 0, {
        texto: 'FASE II',
        fuente: 'Archivo Black',
        tamaño: 112,
        peso: 900,
        color: '#f8fafc',
      });
      const t1 = add(api, 12, 300, -110, {
        ty: -140,
        pivote: 'Centro de límites',
      });
      const t2 = add(api, 12, 300, 110, {
        ty: 140,
        pivote: 'Centro de límites',
      });
      const l1 = add(api, 27, 0, -220, {
        forma: 'Coseno',
        modoFrecuencia: 'División BPM',
        división: '1',
        amplitud: 130,
        fase: 0,
      });
      const l2 = add(api, 27, 0, 220, {
        forma: 'Coseno',
        modoFrecuencia: 'División BPM',
        división: '1',
        amplitud: 130,
        fase: 3.14,
      });
      const mg = add(api, 21, 620, 0, { orden: 'A sobre B' });
      link(api, g, t1, 0);
      link(api, g, t2, 0);
      link(api, t1, mg, 0);
      link(api, t2, mg, 1);
      map(api, l1, t1, 'tx', 1, 0, 'set');
      map(api, l2, t2, 'tx', 1, 0, 'set');
      map(api, l1, t1, 'rotación', 0.12, 0, 'set');
      map(api, l2, t2, 'rotación', -0.12, 0, 'set');
      return mg;
    },
  },
  {
    title: 'Comparador > con puerta suave',
    category: 'Audio, pulso y keyframes',
    canvas: C({ bpm: 120, seed: 217 }),
    bg: { colorFondo: '#0e1018' },
    build(api) {
      const g = add(api, 0, 0, -120, {
        texto: 'UMBRAL',
        fuente: 'Archivo Black',
        tamaño: 128,
        peso: 900,
        color: '#a78bfa',
      });
      const l1 = add(api, 27, 0, 120, {
        forma: 'Seno',
        modoFrecuencia: 'Hz',
        frecuencia: 0.4,
        amplitud: 1,
      });
      const l2 = add(api, 27, 0, 300, {
        forma: 'Triángulo',
        modoFrecuencia: 'Hz',
        frecuencia: 0.18,
        amplitud: 1,
      });
      const gate = add(api, 28, 280, 200, {
        operador: '>',
        salidaVerdadera: 1,
        salidaFalsa: 0,
        suavizado: 0.4,
      });
      const env = add(api, 47, 540, 200, {
        ataque: 0.12,
        decaimiento: 0.3,
        sostenido: 0.4,
        liberación: 0.5,
        cicloBPM: false,
      });
      const te = add(api, 41, 820, 0, {
        copias: 6,
        pasoPx: 20,
        ángulo: 135,
        opacidadInicio: 0.75,
        opacidadFin: 0.08,
        colorFinal: '#38bdf8',
      });
      link(api, l1, gate, 0);
      link(api, l2, gate, 1);
      link(api, gate, env, 0);
      link(api, g, te, 0);
      map(api, env, te, 'pasoPx', 38, 6, 'set');
      return te;
    },
  },
  {
    title: 'División BPM polirrítmica 1/8 y 1/4',
    category: 'Audio, pulso y keyframes',
    canvas: C({ bpm: 120, seed: 218 }),
    bg: { colorFondo: '#f4f2ec' },
    build(api) {
      const g = add(api, 2, 0, 0, {
        inicioGrados: 0,
        finGrados: 360,
        pasoGrados: 30,
        radio: 150,
        formato: 'numérico',
        orientación: 'tangente',
        fuente: 'Archivo Black',
        tamaño: 26,
        peso: 800,
        color: '#111111',
      });
      const cl = add(api, 15, 300, 0, {
        copias: 6,
        distribución: 'Circular',
        dx: 220,
        dRot: 60,
        dEscala: 0.08,
      });
      const l1 = add(api, 27, 0, 180, {
        forma: 'Seno',
        modoFrecuencia: 'División BPM',
        división: '1/8',
        amplitud: 0.14,
        offset: 0.05,
      });
      const l2 = add(api, 27, 0, 340, {
        forma: 'Triángulo',
        modoFrecuencia: 'División BPM',
        división: '1/4',
        amplitud: 25,
        offset: 60,
      });
      link(api, g, cl, 0);
      map(api, l1, cl, 'dEscala', 1, 0, 'set');
      map(api, l2, cl, 'dRot', 1, 0, 'set');
      return cl;
    },
  },
  {
    title: 'Keyframes de escala con rebote',
    category: 'Audio, pulso y keyframes',
    canvas: C({ seed: 219 }),
    build(api) {
      const g = add(api, 0, 0, 0, {
        texto: 'IMPACTO',
        fuente: 'Archivo Black',
        tamaño: 138,
        peso: 900,
        color: '#ffffff',
      });
      const tr = add(api, 12, 300, 0, {
        pivote: 'Centro de límites',
      });
      const p = add(api, 31, 600, 0, {
        colorFondo: '#111216',
      });
      const fr = add(api, 49, 900, 0, {
        forma: 'Marco',
        margen: 68,
        grosorBorde: 2,
        colorMarco: '#09090b',
        colorBorde: '#60e4cc',
        marcasRegistro: true,
      });
      link(api, g, tr, 0);
      link(api, tr, p, 0);
      link(api, p, fr, 0);
      keys(
        api,
        tr,
        'escalaX',
        [
          [0, 0.45],
          [3, 1.25],
          [6.5, 0.85],
          [10, 0.45],
        ],
        'Rebote',
      );
      keys(
        api,
        tr,
        'escalaY',
        [
          [0, 0.45],
          [3, 1.25],
          [6.5, 0.85],
          [10, 0.45],
        ],
        'Rebote',
      );
      keys(
        api,
        tr,
        'ty',
        [
          [0, -140],
          [3, 40],
          [6.5, -40],
          [10, -140],
        ],
        'Rebote',
      );
      return fr;
    },
  },
  {
    title: 'ADSR modulando deformación de curva',
    category: 'Audio, pulso y keyframes',
    canvas: C({ bpm: 120, seed: 220 }),
    bg: { colorFondo: '#0b0c12' },
    build(api) {
      const sp = add(api, 7, 0, -80, {
        tipo: 'Logarítmica',
        vueltas: 4,
        radioInicio: 30,
        radioFin: 410,
      });
      const g = add(api, 0, 300, -240, {
        texto: 'ONDA·ENVOLVENTE·',
        repetir: true,
        copias: 3,
        separador: ' ',
        fuente: 'Syne',
        tamaño: 32,
        peso: 700,
        color: '#60e4cc',
      });
      const lfo = add(api, 27, 0, 160, {
        forma: 'Pulso',
        modoFrecuencia: 'División BPM',
        división: '1/2',
        amplitud: 1,
      });
      const env = add(api, 47, 280, 160, {
        ataque: 0.08,
        decaimiento: 0.28,
        sostenido: 0.35,
        liberación: 0.4,
        cicloBPM: true,
        división: '1/2',
      });
      const wp = add(api, 39, 300, -60, {
        modo: 'Onda',
        amplitud: 45,
        frecuencia: 0.02,
        velocidad: 1.5,
      });
      const top = add(api, 8, 620, 0, {
        inicioPorc: 0,
        espaciado: 1,
        alinearTangente: true,
        bucle: true,
      });
      link(api, lfo, env, 0);
      link(api, sp, wp, 0);
      link(api, g, top, 0);
      link(api, wp, top, 1);
      map(api, env, wp, 'amplitud', 65, 18, 'set');
      keys(
        api,
        top,
        'inicioPorc',
        [
          [0, 0],
          [10, 100],
        ],
        'Lineal',
      );
      return top;
    },
  },
  {
    title: 'Modulación dual audio-simulada y LFO',
    category: 'Audio, pulso y keyframes',
    canvas: C({ seed: 221 }),
    bg: { colorFondo: '#090b10' },
    build(api) {
      const lfo = add(api, 27, 0, -140, {
        forma: 'Seno',
        modoFrecuencia: 'División BPM',
        división: '1/2',
        amplitud: 1,
      });
      const sm = add(api, 48, 280, -140, {
        entradaMin: -1,
        entradaMax: 1,
        salidaMin: 0.25,
        salidaMax: 1.25,
        suavizadoSubida: 0.72,
        suavizadoBajada: 0.84,
      });
      const part = add(api, 36, 280, 100, {
        texto: '•○+',
        cantidad: 72,
        patrón: 'Órbita',
        velocidad: 160,
        gravedad: 0,
        vida: 6,
        semilla: 221,
        fuente: 'IBM Plex Mono',
        tamaño: 32,
        peso: 700,
        color: '#f472b6',
      });
      const att = add(api, 43, 600, 0, {
        modo: 'Vórtice',
        radio: 420,
        fuerza: 0.7,
        rotarTangente: 45,
        escalarProximidad: 0.5,
      });
      link(api, lfo, sm, 0);
      link(api, lfo, part, 0);
      link(api, part, att, 0);
      link(api, sm, att, 1);
      map(api, sm, att, 'fuerza', 1, 0, 'set');
      keys(api, att, 'centroX', [
        [0, 0.3],
        [5, 0.7],
        [10, 0.3],
      ]);
      keys(api, att, 'centroY', [
        [0, 0.35],
        [5, 0.65],
        [10, 0.35],
      ]);
      return att;
    },
  },
  {
    title: 'Acondicionador de envoltura con curva',
    category: 'Audio, pulso y keyframes',
    canvas: C({ bpm: 120, seed: 222 }),
    bg: { colorFondo: '#f4f0e8' },
    build(api) {
      const g = add(api, 0, 0, -140, {
        texto: 'CICLO·CONTINUO·',
        repetir: true,
        copias: 2,
        separador: '',
        fuente: 'Archivo Black',
        tamaño: 38,
        peso: 800,
        color: '#111111',
      });
      const sh = add(api, 5, 0, 60, {
        primitiva: 'Círculo',
        radio: 320,
        resolución: 256,
      });
      const lfo = add(api, 27, 0, 260, {
        forma: 'Pulso',
        modoFrecuencia: 'División BPM',
        división: '1/2',
        amplitud: 1,
      });
      const env = add(api, 47, 260, 260, {
        ataque: 0.1,
        decaimiento: 0.25,
        sostenido: 0.45,
        liberación: 0.35,
      });
      const sm = add(api, 48, 520, 260, {
        entradaMin: 0,
        entradaMax: 1,
        salidaMin: 0,
        salidaMax: 14,
        suavizadoSubida: 0.7,
        suavizadoBajada: 0.85,
      });
      const top = add(api, 8, 600, 0, {
        inicioPorc: 0,
        espaciado: 2,
        alinearTangente: true,
        bucle: true,
      });
      link(api, lfo, env, 0);
      link(api, env, sm, 0);
      link(api, g, top, 0);
      link(api, sh, top, 1);
      map(api, sm, top, 'espaciado', 1, 0, 'set');
      keys(
        api,
        top,
        'inicioPorc',
        [
          [0, 0],
          [10, 100],
        ],
        'Lineal',
      );
      return top;
    },
  },
  {
    title: 'Compuerta OR en estela tipográfica',
    category: 'Audio, pulso y keyframes',
    canvas: C({ bpm: 120, seed: 223 }),
    bg: { colorFondo: '#0e0f15' },
    build(api) {
      const g = add(api, 0, 0, -100, {
        texto: 'OR/ECHO',
        fuente: 'Archivo Black',
        tamaño: 126,
        peso: 900,
        color: '#f8fafc',
      });
      const l1 = add(api, 27, 0, 120, {
        forma: 'Pulso',
        modoFrecuencia: 'División BPM',
        división: '1/4',
        amplitud: 1,
      });
      const l2 = add(api, 27, 0, 280, {
        forma: 'Pulso',
        modoFrecuencia: 'División BPM',
        división: '1/2',
        amplitud: 1,
        fase: 1.57,
      });
      const gate = add(api, 28, 280, 200, {
        operador: 'OR',
        salidaVerdadera: 36,
        salidaFalsa: 10,
        suavizado: 0.25,
      });
      const te = add(api, 41, 580, 0, {
        copias: 8,
        pasoPx: 20,
        ángulo: 90,
        escalaPaso: -0.04,
        opacidadInicio: 0.78,
        opacidadFin: 0.1,
        colorFinal: '#a855f7',
      });
      const tr = add(api, 12, 860, 0, { pivote: 'Centro de límites' });
      link(api, l1, gate, 0);
      link(api, l2, gate, 1);
      link(api, g, te, 0);
      link(api, te, tr, 0);
      map(api, gate, te, 'pasoPx', 1, 0, 'set');
      keys(api, tr, 'rotación', [
        [0, -10],
        [5, 10],
        [10, -10],
      ]);
      return tr;
    },
  },
  {
    title: 'Secuencia escalón de cuatro estados',
    category: 'Audio, pulso y keyframes',
    canvas: C({ seed: 224 }),
    bg: {
      colorFondo: '#f4f2ed',
      textura: 'Papel algodón',
      opacidadTextura: 0.08,
    },
    build(api) {
      const g = add(api, 0, 0, 0, {
        texto: 'I · II\nIII · IV',
        fuente: 'Archivo Black',
        tamaño: 124,
        peso: 900,
        color: '#111111',
      });
      const tr = add(api, 12, 300, 0, { pivote: 'Centro de límites' });
      const col = add(api, 19, 600, 0, {
        modo: 'Gradiente lineal',
        paradas: ['#111111', '#dc2626'],
        ángulo: 0,
      });
      link(api, g, tr, 0);
      link(api, tr, col, 0);
      keys(
        api,
        tr,
        'rotación',
        [
          [0, 0],
          [2.5, 90],
          [5, 180],
          [7.5, 270],
          [10, 360],
        ],
        'Escalón',
      );
      keys(
        api,
        tr,
        'tx',
        [
          [0, -40],
          [2.5, 40],
          [5, -40],
          [7.5, 40],
          [10, -40],
        ],
        'Escalón',
      );
      keys(
        api,
        col,
        'ángulo',
        [
          [0, 0],
          [10, 360],
        ],
        'Lineal',
      );
      return col;
    },
  },
];

// ============================================================================
// 3. REDES COMPLEJAS Y GENERATIVAS (24 demos — 10 a 20+ nodos cada una)
// ============================================================================
const redesComplejas = [
  {
    title: 'Arquitectura bicapa con campo dual',
    category: 'Redes complejas y generativas',
    canvas: C({ seed: 301 }),
    build(api) {
      const txt = add(api, 0, 0, -240, {
        texto: 'BICAPA',
        fuente: 'Archivo Black',
        tamaño: 144,
        peso: 900,
        color: '#f8fafc',
      });
      const mtx = add(api, 1, 0, -40, {
        texto: '+ ',
        filas: 12,
        columnas: 12,
        tracking: 8,
        interlineado: 82,
        fuente: 'IBM Plex Mono',
        tamaño: 26,
        peso: 700,
        color: '#60e4cc',
      });
      const f1 = add(api, 4, 0, 180, {
        algoritmo: 'FBM',
        escalaX: 2.2,
        escalaY: 2.2,
        octavas: 3,
        velocidad: 0.25,
        semilla: 301,
      });
      const f2 = add(api, 4, 0, 380, {
        algoritmo: 'Voronoi',
        escalaX: 3.0,
        escalaY: 3.0,
        octavas: 2,
        velocidad: 0.2,
        semilla: 401,
      });
      const fl = add(api, 24, 280, 260, {
        operación: 'LERP',
        peso: 0.5,
        recortar01: true,
      });
      const lfo = add(api, 27, 280, -320, {
        forma: 'Seno',
        modoFrecuencia: 'Hz',
        frecuencia: 0.18,
        amplitud: 0.4,
        offset: 0.5,
      });
      const disp = add(api, 16, 560, -40, {
        fuerzaX: 44,
        fuerzaY: 44,
        modoVector: 'Gradiente',
        rotarPorCampo: 0.25,
      });
      const mask = add(api, 23, 840, -40, {
        operador: 'UMBRAL >',
        umbralMin: 0.34,
        granularidad: 'Carácter',
        acciónOcultar: 'Alfa',
      });
      const mg = add(api, 21, 1120, -140, { orden: 'A sobre B' });
      const col = add(api, 19, 1400, -140, {
        modo: 'Por campo',
        paradas: ['#0ea5e9', '#60e4cc', '#f8fafc'],
      });
      const p = add(api, 31, 1680, -140, {
        colorFondo: '#0a0d14',
        viñeta: 0.32,
      });
      const fx = add(api, 32, 1960, -140, {
        resplandor: 0.3,
        aberraciónCromática: 3,
      });
      link(api, f1, fl, 0);
      link(api, f2, fl, 1);
      link(api, mtx, disp, 0);
      link(api, fl, disp, 1);
      link(api, disp, mask, 0);
      link(api, fl, mask, 1);
      link(api, txt, mg, 0);
      link(api, mask, mg, 1);
      link(api, mg, col, 0);
      link(api, fl, col, 1);
      link(api, col, p, 0);
      link(api, p, fx, 0);
      map(api, lfo, fl, 'peso', 1, 0, 'set');
      return fx;
    },
  },
  {
    title: 'Observatorio orbital de cuatro ramas',
    category: 'Redes complejas y generativas',
    canvas: C({ seed: 302 }),
    build(api) {
      const dial = add(api, 2, 0, -300, {
        inicioGrados: 0,
        finGrados: 360,
        pasoGrados: 20,
        radio: 410,
        formato: 'grados',
        orientación: 'radial',
        fuente: 'IBM Plex Mono',
        tamaño: 18,
        peso: 700,
        color: '#94a3b8',
      });
      const sp = add(api, 7, 0, -120, {
        tipo: 'Arquímedes',
        vueltas: 2.5,
        radioInicio: 80,
        radioFin: 260,
      });
      const st = add(api, 0, 0, 40, {
        texto: 'ÓRBITA·SISTEMA·',
        repetir: true,
        copias: 2,
        separador: '',
        fuente: 'Archivo Black',
        tamaño: 24,
        peso: 800,
        color: '#60e4cc',
      });
      const top1 = add(api, 8, 280, -60, {
        inicioPorc: 0,
        espaciado: 1,
        alinearTangente: true,
        bucle: true,
      });
      const circ = add(api, 5, 0, 220, {
        primitiva: 'Círculo',
        radio: 320,
        resolución: 256,
      });
      const ct = add(api, 0, 0, 380, {
        texto: 'LATITUD 34° · ',
        repetir: true,
        copias: 3,
        separador: '',
        fuente: 'Space Grotesk',
        tamaño: 24,
        peso: 700,
        color: '#f8fafc',
      });
      const top2 = add(api, 8, 280, 260, {
        inicioPorc: 20,
        espaciado: 2,
        alinearTangente: true,
        bucle: true,
      });
      const f = add(api, 4, 280, 460, {
        algoritmo: 'Anillos',
        escalaX: 2.0,
        escalaY: 2.0,
        velocidad: 0.25,
        semilla: 302,
      });
      const vt = add(api, 37, 560, 400, {
        texto: '·•',
        cantidad: 64,
        patrón: 'Filotaxis',
        radio: 380,
        fuente: 'IBM Plex Mono',
        tamaño: 22,
        color: '#38bdf8',
      });
      const m1 = add(api, 21, 580, -180, { orden: 'A sobre B' });
      const m2 = add(api, 21, 860, 120, { orden: 'A sobre B' });
      const m3 = add(api, 21, 1140, 0, { orden: 'A sobre B' });
      const p = add(api, 31, 1420, 0, { colorFondo: '#090c14' });
      const fr = add(api, 49, 1700, 0, {
        forma: 'Círculo',
        margen: 56,
        grosorBorde: 2,
        colorMarco: '#05070c',
        colorBorde: '#60e4cc',
        marcasRegistro: true,
      });
      link(api, st, top1, 0);
      link(api, sp, top1, 1);
      link(api, ct, top2, 0);
      link(api, circ, top2, 1);
      link(api, f, vt, 0);
      link(api, dial, m1, 0);
      link(api, top1, m1, 1);
      link(api, top2, m2, 0);
      link(api, vt, m2, 1);
      link(api, m1, m3, 0);
      link(api, m2, m3, 1);
      link(api, m3, p, 0);
      link(api, p, fr, 0);
      keys(
        api,
        top1,
        'inicioPorc',
        [
          [0, 0],
          [10, 100],
        ],
        'Lineal',
      );
      keys(
        api,
        top2,
        'inicioPorc',
        [
          [0, 100],
          [10, 0],
        ],
        'Lineal',
      );
      return fr;
    },
  },
  {
    title: 'Fusión espectral de geometría y grilla',
    category: 'Redes complejas y generativas',
    canvas: C({ seed: 303 }),
    build(api) {
      const sh = add(api, 5, 0, -240, {
        primitiva: 'Lissajous',
        radio: 330,
        paramA: 3,
        paramB: 5,
        resolución: 256,
      });
      const f1 = add(api, 4, 0, -40, {
        algoritmo: 'Simplex',
        escalaX: 2.0,
        escalaY: 2.0,
        velocidad: 0.25,
        semilla: 303,
      });
      const wp = add(api, 39, 280, -180, {
        modo: 'Onda',
        amplitud: 32,
        frecuencia: 0.02,
        velocidad: 1.2,
      });
      const txt = add(api, 0, 280, -340, {
        texto: 'ESPECTRO·ARMÓNICO·',
        repetir: true,
        copias: 3,
        separador: '',
        fuente: 'Archivo Black',
        tamaño: 26,
        peso: 800,
        color: '#ffffff',
      });
      const top = add(api, 8, 560, -220, {
        inicioPorc: 0,
        alinearTangente: true,
        bucle: true,
      });
      const p1 = add(api, 31, 840, -220, { colorFondo: '#0b0e17' });
      const mtx = add(api, 1, 0, 180, {
        texto: '≡ ',
        filas: 12,
        columnas: 12,
        tracking: 8,
        interlineado: 82,
        fuente: 'IBM Plex Mono',
        tamaño: 36,
        peso: 700,
        color: '#f97316',
      });
      const f2 = add(api, 4, 0, 380, {
        algoritmo: 'Ondas seno',
        escalaX: 2.8,
        escalaY: 2.0,
        velocidad: 0.3,
        semilla: 403,
      });
      const d = add(api, 16, 280, 220, {
        fuerzaX: 48,
        fuerzaY: 36,
        modoVector: 'Curl',
      });
      const p2 = add(api, 31, 560, 220, { colorFondo: '#111827' });
      const ht = add(api, 45, 840, 220, {
        modo: 'Puntos',
        tamañoCelda: 12,
        colorClaro: '#1e293b',
        colorOscuro: '#fb923c',
        contraste: 1.3,
      });
      const bl = add(api, 22, 1140, 0, { modo: 'Diferencia', opacidadB: 0.85 });
      const fx = add(api, 32, 1420, 0, {
        resplandor: 0.35,
        aberraciónCromática: 4,
      });
      link(api, sh, wp, 0);
      link(api, f1, wp, 1);
      link(api, txt, top, 0);
      link(api, wp, top, 1);
      link(api, top, p1, 0);
      link(api, mtx, d, 0);
      link(api, f2, d, 1);
      link(api, d, p2, 0);
      link(api, p2, ht, 0);
      link(api, p1, bl, 0);
      link(api, ht, bl, 1);
      link(api, bl, fx, 0);
      keys(
        api,
        top,
        'inicioPorc',
        [
          [0, 0],
          [10, 100],
        ],
        'Lineal',
      );
      return fx;
    },
  },
  {
    title: 'Matriz matemática con expresión dual',
    category: 'Redes complejas y generativas',
    canvas: C({ seed: 304 }),
    build(api) {
      const mtx = add(api, 1, 0, -140, {
        texto: 'XY ',
        filas: 10,
        columnas: 10,
        tracking: 8,
        interlineado: 88,
        fuente: 'IBM Plex Mono',
        tamaño: 28,
        peso: 700,
        color: '#f8fafc',
      });
      const lfo = add(api, 27, 0, 80, {
        forma: 'Seno',
        modoFrecuencia: 'Hz',
        frecuencia: 0.3,
        amplitud: 1,
      });
      const f = add(api, 4, 0, 260, {
        algoritmo: 'Simplex',
        escalaX: 2.4,
        escalaY: 2.4,
        velocidad: 0.28,
        semilla: 304,
      });
      const ex = add(api, 26, 300, 40, {
        x: 'x + sin(t + i*0.2)*26*sig',
        y: 'y + cos(t + u*6.28)*24',
        rot: 'rot + (luma - 0.5)*1.2',
        scaleX: '0.7 + luma*0.8',
        scaleY: '0.7 + luma*0.8',
        alpha: '0.35 + luma*0.65',
      });
      const cl = add(api, 15, 600, 40, {
        copias: 2,
        distribución: 'Lineal',
        dx: 24,
        dy: 16,
        dOpacidad: -0.35,
      });
      const col = add(api, 19, 900, 40, {
        modo: 'Por campo',
        paradas: ['#0f172a', '#06b6d4', '#facc15'],
      });
      const sm = add(api, 48, 300, 260, {
        entradaMin: -1,
        entradaMax: 1,
        salidaMin: 0.2,
        salidaMax: 0.6,
      });
      const p = add(api, 31, 1180, 40, {
        colorFondo: '#0a0c12',
        textura: 'Grano fílmico',
        opacidadTextura: 0.1,
      });
      const fx = add(api, 32, 1460, 40, { resplandor: 0.35 });
      const fr = add(api, 49, 1740, 40, {
        forma: 'Marco',
        margen: 60,
        grosorBorde: 1.5,
        colorMarco: '#05070a',
        colorBorde: '#06b6d4',
        marcasRegistro: true,
      });
      link(api, mtx, ex, 0);
      link(api, lfo, ex, 1);
      link(api, f, ex, 2);
      link(api, ex, cl, 0);
      link(api, cl, col, 0);
      link(api, f, col, 1);
      link(api, lfo, sm, 0);
      link(api, col, p, 0);
      link(api, p, fx, 0);
      link(api, fx, fr, 0);
      map(api, sm, fx, 'resplandor', 1, 0, 'set');
      return fr;
    },
  },
  {
    title: 'Ecosistema Voronoi y partículas',
    category: 'Redes complejas y generativas',
    canvas: C({ seed: 305 }),
    build(api) {
      const f = add(api, 4, 0, -180, {
        algoritmo: 'FBM',
        escalaX: 2.0,
        escalaY: 2.0,
        velocidad: 0.25,
        semilla: 305,
      });
      const vt = add(api, 37, 280, -180, {
        texto: 'CELDA ',
        patrón: 'Hexagonal',
        cantidad: 64,
        radio: 410,
        fuente: 'IBM Plex Mono',
        tamaño: 20,
        peso: 700,
        color: '#94a3b8',
      });
      const lfo = add(api, 27, 0, 80, {
        forma: 'Pulso',
        modoFrecuencia: 'División BPM',
        división: '1/2',
        amplitud: 1,
      });
      const env = add(api, 47, 280, 80, {
        ataque: 0.1,
        decaimiento: 0.3,
        sostenido: 0.4,
        liberación: 0.4,
      });
      const part = add(api, 36, 280, 280, {
        texto: '●*',
        cantidad: 60,
        patrón: 'Explosión',
        velocidad: 140,
        gravedad: 40,
        vida: 4.5,
        semilla: 305,
        fuente: 'Archivo Black',
        tamaño: 24,
        color: '#fb7185',
      });
      const att = add(api, 43, 560, 220, {
        modo: 'Atraer',
        radio: 360,
        fuerza: 0.65,
        rotarTangente: 30,
      });
      const mg = add(api, 21, 840, 0, { orden: 'A sobre B' });
      const te = add(api, 41, 1120, 0, {
        copias: 4,
        pasoPx: 14,
        ángulo: 90,
        opacidadInicio: 0.68,
        opacidadFin: 0.1,
        colorFinal: '#38bdf8',
      });
      const p = add(api, 31, 1400, 0, { colorFondo: '#090b12', viñeta: 0.35 });
      const fr = add(api, 49, 1680, 0, {
        forma: 'Marco',
        margen: 56,
        grosorBorde: 2,
        colorMarco: '#05070c',
        colorBorde: '#fb7185',
      });
      link(api, f, vt, 0);
      link(api, lfo, env, 0);
      link(api, lfo, part, 0);
      link(api, f, part, 1);
      link(api, part, att, 0);
      link(api, env, att, 1);
      link(api, vt, mg, 0);
      link(api, att, mg, 1);
      link(api, mg, te, 0);
      link(api, te, p, 0);
      link(api, p, fr, 0);
      return fr;
    },
  },
  {
    title: 'Taller de morfología en tres caminos',
    category: 'Redes complejas y generativas',
    canvas: C({ seed: 306 }),
    build(api) {
      const s1 = add(api, 5, 0, -260, {
        primitiva: 'Polígono',
        radio: 290,
        lados: 5,
        resolución: 256,
      });
      const s2 = add(api, 5, 0, -60, {
        primitiva: 'Estrella',
        radio: 320,
        lados: 7,
        resolución: 256,
      });
      const s3 = add(api, 5, 0, 140, {
        primitiva: 'Superelipse',
        radio: 280,
        resolución: 256,
      });
      const m1 = add(api, 40, 280, -160, {
        progreso: 0.5,
        cerrar: true,
        muestras: 256,
      });
      const m2 = add(api, 40, 560, 0, {
        progreso: 0.5,
        cerrar: true,
        muestras: 256,
      });
      const txt = add(api, 0, 560, -220, {
        texto: 'FORMA·TRANSICIÓN·',
        repetir: true,
        copias: 2,
        separador: '',
        fuente: 'Archivo Black',
        tamaño: 28,
        peso: 800,
        color: '#111111',
      });
      const top = add(api, 8, 840, -60, {
        inicioPorc: 0,
        alinearTangente: true,
        bucle: true,
      });
      const dial = add(api, 2, 560, 260, {
        inicioGrados: 0,
        finGrados: 360,
        pasoGrados: 30,
        radio: 390,
        formato: 'numérico',
        orientación: 'tangente',
        fuente: 'IBM Plex Mono',
        tamaño: 20,
        color: '#dc2626',
      });
      const cl = add(api, 15, 840, 260, {
        copias: 2,
        distribución: 'Circular',
        dx: 0,
        dRot: 15,
      });
      const mg = add(api, 21, 1120, 80, { orden: 'A sobre B' });
      const p1 = add(api, 31, 1400, 80, { colorFondo: '#f4f0e8' });
      const fr = add(api, 49, 1680, 80, {
        forma: 'Marco',
        margen: 60,
        grosorBorde: 2,
        colorMarco: '#111111',
        colorBorde: '#dc2626',
      });
      const l1 = add(api, 27, 280, -340, {
        forma: 'Seno',
        modoFrecuencia: 'Hz',
        frecuencia: 0.35,
        amplitud: 0.48,
        offset: 0.5,
      });
      const l2 = add(api, 27, 840, -240, {
        forma: 'Sierra',
        modoFrecuencia: 'Hz',
        frecuencia: 0.25,
        amplitud: 100,
        offset: 50,
      });
      link(api, s1, m1, 0);
      link(api, s2, m1, 1);
      link(api, m1, m2, 0);
      link(api, s3, m2, 1);
      link(api, txt, top, 0);
      link(api, m2, top, 1);
      link(api, dial, cl, 0);
      link(api, top, mg, 0);
      link(api, cl, mg, 1);
      link(api, mg, p1, 0);
      link(api, p1, fr, 0);
      map(api, l1, m1, 'progreso', 1, 0, 'set');
      map(api, l2, top, 'inicioPorc', 1, 0, 'set');
      keys(api, m1, 'progreso', [
        [0, 0],
        [5, 1],
        [10, 0],
      ]);
      keys(api, m2, 'progreso', [
        [0, 1],
        [5, 0],
        [10, 1],
      ]);
      keys(
        api,
        top,
        'inicioPorc',
        [
          [0, 0],
          [10, 100],
        ],
        'Lineal',
      );
      return fr;
    },
  },
  {
    title: 'Catedral caleidoscópica en espejo',
    category: 'Redes complejas y generativas',
    canvas: C({ seed: 307 }),
    build(api) {
      const a = add(api, 0, 0, -180, {
        texto: 'CATEDRAL',
        fuente: 'Syne',
        tamaño: 82,
        peso: 800,
        color: '#60e4cc',
      });
      const kal = add(api, 42, 280, -180, {
        sectores: 8,
        reflejarAlternos: true,
        torsión: 22,
        radioOffset: 40,
      });
      const colA = add(api, 19, 560, -180, {
        modo: 'Gradiente radial',
        paradas: ['#60e4cc', '#3b82f6'],
      });
      const pA = add(api, 31, 840, -180, { colorFondo: '#090b12' });
      const b = add(api, 1, 0, 160, {
        texto: '┼ ',
        filas: 12,
        columnas: 12,
        tracking: 8,
        interlineado: 82,
        fuente: 'IBM Plex Mono',
        tamaño: 30,
        color: '#f43f5e',
      });
      const f = add(api, 4, 0, 360, {
        algoritmo: 'Voronoi',
        escalaX: 2.5,
        escalaY: 2.5,
        velocidad: 0.25,
        semilla: 307,
      });
      const d = add(api, 16, 280, 180, {
        fuerzaX: 44,
        fuerzaY: 44,
        modoVector: 'Gradiente',
      });
      const sym = add(api, 14, 560, 180, { modo: 'Cuádruple XY' });
      const pB = add(api, 31, 840, 180, { colorFondo: '#0f172a' });
      const bl = add(api, 22, 1120, 0, { modo: 'Pantalla', opacidadB: 0.72 });
      const mt = add(api, 46, 1400, 0, {
        modo: 'Espejo XY',
        repeticionesX: 2,
        repeticionesY: 2,
      });
      const fx = add(api, 32, 1680, 0, {
        resplandor: 0.35,
        aberraciónCromática: 3,
      });
      link(api, a, kal, 0);
      link(api, kal, colA, 0);
      link(api, colA, pA, 0);
      link(api, b, d, 0);
      link(api, f, d, 1);
      link(api, d, sym, 0);
      link(api, sym, pB, 0);
      link(api, pA, bl, 0);
      link(api, pB, bl, 1);
      link(api, bl, mt, 0);
      link(api, mt, fx, 0);
      keys(api, kal, 'torsión', [
        [0, -45],
        [5, 45],
        [10, -45],
      ]);
      return fx;
    },
  },
  {
    title: 'Máquina de estados lógicos tipográfica',
    category: 'Redes complejas y generativas',
    canvas: C({ bpm: 120, seed: 308 }),
    build(api) {
      const l1 = add(api, 27, 0, -240, {
        forma: 'Pulso',
        modoFrecuencia: 'División BPM',
        división: '1/4',
      });
      const l2 = add(api, 27, 0, -80, {
        forma: 'Cuadrada',
        modoFrecuencia: 'División BPM',
        división: '1/2',
      });
      const l3 = add(api, 27, 0, 80, {
        forma: 'Triángulo',
        modoFrecuencia: 'División BPM',
        división: '1',
      });
      const g1 = add(api, 28, 280, -160, {
        operador: 'AND',
        salidaVerdadera: 1,
        salidaFalsa: 0,
        suavizado: 0.25,
      });
      const g2 = add(api, 28, 280, 40, {
        operador: 'XOR',
        salidaVerdadera: 1,
        salidaFalsa: 0,
        suavizado: 0.3,
      });
      const env = add(api, 47, 540, -160, {
        ataque: 0.08,
        decaimiento: 0.25,
        sostenido: 0.35,
        liberación: 0.35,
      });
      const sm = add(api, 48, 540, 40, {
        entradaMin: 0,
        entradaMax: 1,
        salidaMin: 0.1,
        salidaMax: 0.75,
        suavizadoSubida: 0.65,
        suavizadoBajada: 0.82,
      });
      const txt = add(api, 0, 540, -340, {
        texto: 'ESTADO\nLÓGICO',
        fuente: 'Archivo Black',
        tamaño: 118,
        peso: 900,
        color: '#f8fafc',
      });
      const mut = add(api, 30, 820, -200, {
        operación: 'Desplazamiento César',
        progreso: 0.2,
      });
      const st = add(api, 44, 1100, -140, {
        progreso: 0.5,
        ventana: 0.4,
        curva: 'Suave',
        desplazamientoY: 42,
      });
      const tr = add(api, 12, 1380, -140, { pivote: 'Centro de límites' });
      const bgTxt = add(api, 1, 820, 220, {
        texto: '01 ',
        filas: 10,
        columnas: 10,
        tracking: 8,
        interlineado: 88,
        fuente: 'IBM Plex Mono',
        tamaño: 24,
        color: '#334155',
      });
      const mg = add(api, 21, 1660, 0, { orden: 'A sobre B' });
      const p = add(api, 31, 1940, 0, { colorFondo: '#090b10' });
      link(api, l1, g1, 0);
      link(api, l2, g1, 1);
      link(api, l2, g2, 0);
      link(api, l3, g2, 1);
      link(api, g1, env, 0);
      link(api, g2, sm, 0);
      link(api, txt, mut, 0);
      link(api, g2, mut, 1);
      link(api, mut, st, 0);
      link(api, st, tr, 0);
      link(api, tr, mg, 0);
      link(api, bgTxt, mg, 1);
      link(api, mg, p, 0);
      map(api, env, tr, 'escalaX', 0.35, 0.9, 'set');
      map(api, env, tr, 'escalaY', 0.35, 0.9, 'set');
      map(api, sm, st, 'progreso', 1, 0, 'set');
      map(api, sm, mut, 'progreso', 0.5, 0, 'set');
      return p;
    },
  },
  {
    title: 'Cartografía de isolíneas y texto',
    category: 'Redes complejas y generativas',
    canvas: C({ seed: 309 }),
    build(api) {
      const f1 = add(api, 4, 0, -140, {
        algoritmo: 'FBM',
        escalaX: 2.0,
        escalaY: 2.0,
        octavas: 3,
        velocidad: 0.18,
        semilla: 309,
      });
      const f2 = add(api, 4, 0, 120, {
        algoritmo: 'Anillos',
        escalaX: 2.2,
        escalaY: 2.2,
        velocidad: 0.22,
        semilla: 409,
      });
      const fl = add(api, 24, 280, 0, {
        operación: 'ADD',
        peso: 0.5,
        recortar01: true,
      });
      const iso = add(api, 10, 560, -120, {
        umbral: 0.5,
        modo: 'Isolíneas',
        niveles: 5,
        simplificación: 2,
        longitudMínima: 60,
      });
      const txt = add(api, 0, 560, -300, {
        texto: 'COTA·MAPA·',
        repetir: true,
        copias: 4,
        separador: '',
        fuente: 'IBM Plex Mono',
        tamaño: 18,
        peso: 700,
        color: '#111111',
      });
      const top = add(api, 8, 840, -140, {
        inicioPorc: 0,
        alinearTangente: true,
        bucle: true,
      });
      const vt = add(api, 37, 560, 180, {
        texto: '+•',
        cantidad: 60,
        patrón: 'Muestreo por campo',
        radio: 420,
        umbral: 0.42,
        fuente: 'IBM Plex Mono',
        tamaño: 24,
        color: '#dc2626',
      });
      const mg = add(api, 21, 1120, 0, { orden: 'A sobre B' });
      const p = add(api, 31, 1400, 0, {
        colorFondo: '#f4efe6',
        textura: 'Papel algodón',
        opacidadTextura: 0.1,
      });
      const fr = add(api, 49, 1680, 0, {
        forma: 'Marco',
        margen: 56,
        grosorBorde: 2,
        colorMarco: '#111111',
        colorBorde: '#dc2626',
        marcasRegistro: true,
      });
      link(api, f1, fl, 0);
      link(api, f2, fl, 1);
      link(api, fl, iso, 0);
      link(api, txt, top, 0);
      link(api, iso, top, 1);
      link(api, fl, vt, 0);
      link(api, top, mg, 0);
      link(api, vt, mg, 1);
      link(api, mg, p, 0);
      link(api, p, fr, 0);
      keys(
        api,
        top,
        'inicioPorc',
        [
          [0, 0],
          [10, 100],
        ],
        'Lineal',
      );
      return fr;
    },
  },
  {
    title: 'Red de feedback cromático en ramas',
    category: 'Redes complejas y generativas',
    canvas: C({ seed: 310 }),
    build(api) {
      const dial = add(api, 2, 0, -140, {
        inicioGrados: 0,
        finGrados: 360,
        pasoGrados: 24,
        radio: 290,
        formato: 'alfabético',
        orientación: 'tangente',
        fuente: 'Archivo Black',
        tamaño: 34,
        color: '#60e4cc',
      });
      const lfo = add(api, 27, 0, 120, {
        forma: 'Seno',
        modoFrecuencia: 'Hz',
        frecuencia: 0.2,
        amplitud: 1,
      });
      const part = add(api, 36, 280, 120, {
        texto: '·°',
        cantidad: 54,
        patrón: 'Órbita',
        velocidad: 140,
        gravedad: 0,
        vida: 5,
        fuente: 'IBM Plex Mono',
        tamaño: 32,
        color: '#f472b6',
      });
      const w = add(api, 13, 280, -140, {
        objetivo: 'Rotación',
        forma: 'Seno',
        amplitud: 0.4,
        frecuencia: 0.25,
        velocidad: 1.2,
        variableEje: 'i',
      });
      const mg = add(api, 21, 560, 0, { orden: 'A sobre B' });
      const p1 = add(api, 31, 840, -120, { colorFondo: '#090b10' });
      const fb = add(api, 25, 1120, -120, {
        decaimiento: 0.85,
        zoom: 1.01,
        rotación: 0.7,
        modoFusión: 'Pantalla',
      });
      const sharp = add(api, 0, 560, 200, {
        texto: 'NÚCLEO',
        fuente: 'Archivo Black',
        tamaño: 112,
        peso: 900,
        color: '#ffffff',
      });
      const p2 = add(api, 31, 1120, 200, { colorFondo: '#090b10' });
      const bl = add(api, 22, 1400, 40, { modo: 'Añadir', opacidadB: 0.85 });
      const fx = add(api, 32, 1680, 40, {
        resplandor: 0.42,
        aberraciónCromática: 3,
      });
      link(api, dial, w, 0);
      link(api, lfo, part, 0);
      link(api, w, mg, 0);
      link(api, part, mg, 1);
      link(api, mg, p1, 0);
      link(api, p1, fb, 0);
      link(api, sharp, p2, 0);
      link(api, fb, bl, 0);
      link(api, p2, bl, 1);
      link(api, bl, fx, 0);
      return fx;
    },
  },
  {
    title: 'Atractor gravitacional de doble polo',
    category: 'Redes complejas y generativas',
    canvas: C({ seed: 311 }),
    build(api) {
      const m = add(api, 1, 0, 0, {
        texto: '·O ',
        filas: 11,
        columnas: 11,
        tracking: 10,
        interlineado: 82,
        fuente: 'IBM Plex Mono',
        tamaño: 26,
        peso: 700,
        color: '#f8fafc',
      });
      const l1 = add(api, 27, 0, -220, {
        forma: 'Seno',
        modoFrecuencia: 'Hz',
        frecuencia: 0.2,
        amplitud: 0.18,
        offset: 0.35,
      });
      const l2 = add(api, 27, 0, 220, {
        forma: 'Coseno',
        modoFrecuencia: 'Hz',
        frecuencia: 0.2,
        amplitud: 0.18,
        offset: 0.65,
      });
      const a1 = add(api, 43, 300, -140, {
        modo: 'Atraer',
        centroX: 0.35,
        centroY: 0.4,
        radio: 340,
        fuerza: 0.72,
        escalarProximidad: 0.45,
      });
      const a2 = add(api, 43, 300, 140, {
        modo: 'Repeler',
        centroX: 0.65,
        centroY: 0.6,
        radio: 340,
        fuerza: 0.72,
        escalarProximidad: 0.35,
      });
      const c1 = add(api, 19, 600, -140, {
        modo: 'Sólido',
        paradas: ['#60e4cc'],
      });
      const c2 = add(api, 19, 600, 140, {
        modo: 'Sólido',
        paradas: ['#f43f5e'],
      });
      const mg = add(api, 21, 900, 0, { orden: 'Intercalado' });
      const p = add(api, 31, 1180, 0, { colorFondo: '#0a0d14' });
      const fr = add(api, 49, 1460, 0, {
        forma: 'Marco',
        margen: 56,
        grosorBorde: 2,
        colorMarco: '#05070c',
        colorBorde: '#60e4cc',
        marcasRegistro: true,
      });
      link(api, m, a1, 0);
      link(api, l1, a1, 1);
      link(api, m, a2, 0);
      link(api, l2, a2, 1);
      link(api, a1, c1, 0);
      link(api, a2, c2, 0);
      link(api, c1, mg, 0);
      link(api, c2, mg, 1);
      link(api, mg, p, 0);
      link(api, p, fr, 0);
      map(api, l1, a1, 'centroX', 1, 0, 'set');
      map(api, l2, a2, 'centroX', 1, 0, 'set');
      return fr;
    },
  },
  {
    title: 'Sintetizador editorial de cuatro canales',
    category: 'Redes complejas y generativas',
    canvas: C({ seed: 312 }),
    build(api) {
      const ch1 = add(api, 0, 0, -320, {
        texto: 'CANAL 04',
        fuente: 'Archivo Black',
        tamaño: 122,
        peso: 900,
        color: '#f8fafc',
      });
      const ch2 = add(api, 2, 0, -140, {
        inicioGrados: 0,
        finGrados: 360,
        pasoGrados: 30,
        radio: 390,
        formato: 'grados',
        orientación: 'radial',
        fuente: 'IBM Plex Mono',
        tamaño: 18,
        color: '#60e4cc',
      });
      const ch3 = add(api, 1, 0, 60, {
        texto: '· ',
        filas: 12,
        columnas: 12,
        tracking: 16,
        interlineado: 82,
        fuente: 'IBM Plex Mono',
        tamaño: 24,
        color: '#475569',
      });
      const sh = add(api, 5, 0, 260, {
        primitiva: 'Círculo',
        radio: 260,
        resolución: 256,
      });
      const ch4t = add(api, 0, 0, 420, {
        texto: 'MODULAR·SYNTH·',
        repetir: true,
        copias: 2,
        separador: '',
        fuente: 'Space Grotesk',
        tamaño: 22,
        color: '#facc15',
      });
      const top = add(api, 8, 280, 320, {
        inicioPorc: 0,
        alinearTangente: true,
        bucle: true,
      });
      const w1 = add(api, 13, 280, -320, {
        objetivo: 'Posición Y',
        forma: 'Seno',
        amplitud: 16,
        frecuencia: 0.4,
        velocidad: 1.5,
      });
      const tr2 = add(api, 12, 280, -140, { pivote: 'Centro del lienzo' });
      const mg1 = add(api, 21, 560, -220, { orden: 'A sobre B' });
      const mg2 = add(api, 21, 560, 180, { orden: 'A sobre B' });
      const p1 = add(api, 31, 840, -220, { colorFondo: '#090c14' });
      const p2 = add(api, 31, 840, 180, { colorFondo: '#090c14' });
      const bl = add(api, 22, 1120, 0, { modo: 'Pantalla', opacidadB: 0.85 });
      const fx = add(api, 32, 1400, 0, {
        resplandor: 0.25,
        aberraciónCromática: 2,
      });
      link(api, ch1, w1, 0);
      link(api, ch2, tr2, 0);
      link(api, ch4t, top, 0);
      link(api, sh, top, 1);
      link(api, w1, mg1, 0);
      link(api, tr2, mg1, 1);
      link(api, ch3, mg2, 0);
      link(api, top, mg2, 1);
      link(api, mg1, p1, 0);
      link(api, mg2, p2, 0);
      link(api, p1, bl, 0);
      link(api, p2, bl, 1);
      link(api, bl, fx, 0);
      keys(
        api,
        tr2,
        'rotación',
        [
          [0, 0],
          [10, 180],
        ],
        'Lineal',
      );
      keys(
        api,
        top,
        'inicioPorc',
        [
          [0, 0],
          [10, 100],
        ],
        'Lineal',
      );
      return fx;
    },
  },
  {
    title: 'Tejido de curvas Lissajous con ruido',
    category: 'Redes complejas y generativas',
    canvas: C({ seed: 313 }),
    build(api) {
      const s1 = add(api, 5, 0, -200, {
        primitiva: 'Lissajous',
        radio: 330,
        paramA: 2,
        paramB: 3,
        resolución: 256,
      });
      const s2 = add(api, 5, 0, 0, {
        primitiva: 'Lissajous',
        radio: 330,
        paramA: 3,
        paramB: 4,
        resolución: 256,
      });
      const f = add(api, 4, 0, 220, {
        algoritmo: 'FBM',
        escalaX: 2.0,
        escalaY: 2.0,
        velocidad: 0.2,
        semilla: 313,
      });
      const mp = add(api, 40, 280, -100, {
        progreso: 0.5,
        cerrar: true,
        muestras: 256,
      });
      const wp = add(api, 39, 560, 0, {
        modo: 'Ruido',
        amplitud: 34,
        frecuencia: 0.02,
        velocidad: 1.0,
      });
      const txt = add(api, 0, 560, -240, {
        texto: 'TEJIDO·ARMÓNICO·',
        repetir: true,
        copias: 3,
        separador: '',
        fuente: 'Archivo Black',
        tamaño: 24,
        color: '#60e4cc',
      });
      const top = add(api, 8, 840, -60, {
        inicioPorc: 0,
        alinearTangente: true,
        bucle: true,
      });
      const te = add(api, 41, 1120, -60, {
        copias: 5,
        pasoPx: 14,
        ángulo: 90,
        opacidadInicio: 0.72,
        opacidadFin: 0.12,
        colorFinal: '#3b82f6',
      });
      const p = add(api, 31, 1400, -60, { colorFondo: '#090c14' });
      const fx = add(api, 32, 1680, -60, { resplandor: 0.35 });
      link(api, s1, mp, 0);
      link(api, s2, mp, 1);
      link(api, mp, wp, 0);
      link(api, f, wp, 1);
      link(api, txt, top, 0);
      link(api, wp, top, 1);
      link(api, top, te, 0);
      link(api, te, p, 0);
      link(api, p, fx, 0);
      keys(api, mp, 'progreso', [
        [0, 0],
        [5, 1],
        [10, 0],
      ]);
      keys(
        api,
        top,
        'inicioPorc',
        [
          [0, 0],
          [10, 100],
        ],
        'Lineal',
      );
      return fx;
    },
  },
  {
    title: 'Motor generativo con expresión trig',
    category: 'Redes complejas y generativas',
    canvas: C({ seed: 314 }),
    build(api) {
      const m = add(api, 1, 0, -180, {
        texto: 'Δ ',
        filas: 10,
        columnas: 10,
        tracking: 8,
        interlineado: 88,
        fuente: 'Archivo Black',
        tamaño: 34,
        color: '#111111',
      });
      const l1 = add(api, 27, 0, 40, {
        forma: 'Seno',
        modoFrecuencia: 'Hz',
        frecuencia: 0.25,
        amplitud: 1,
      });
      const l2 = add(api, 27, 0, 220, {
        forma: 'Coseno',
        modoFrecuencia: 'Hz',
        frecuencia: 0.25,
        amplitud: 1,
      });
      const sm = add(api, 48, 280, 120, {
        entradaMin: -1,
        entradaMax: 1,
        salidaMin: 0.4,
        salidaMax: 1.5,
      });
      const f = add(api, 4, 280, 320, {
        algoritmo: 'Ondas seno',
        escalaX: 2.5,
        escalaY: 2.5,
        velocidad: 0.3,
        semilla: 314,
      });
      const ex = add(api, 26, 560, 0, {
        x: 'x + sin(i*0.35 + t)*28*sig',
        y: 'y + cos(u*6.28 + t)*24*sig',
        rot: 'rot + sin(t + i*0.2)*0.9',
        scaleX: '0.65 + luma*0.75',
        scaleY: '0.65 + luma*0.75',
      });
      const sym = add(api, 14, 840, 0, { modo: 'Cuádruple XY' });
      const p = add(api, 31, 1120, 0, { colorFondo: '#f4efe6' });
      const ht = add(api, 45, 1400, 0, {
        modo: 'Puntos',
        tamañoCelda: 10,
        colorClaro: '#f4efe6',
        colorOscuro: '#1e3a8a',
        contraste: 1.35,
      });
      const fr = add(api, 49, 1680, 0, {
        forma: 'Marco',
        margen: 56,
        grosorBorde: 2,
        colorMarco: '#1e3a8a',
        colorBorde: '#f4efe6',
      });
      link(api, l1, sm, 0);
      link(api, m, ex, 0);
      link(api, sm, ex, 1);
      link(api, f, ex, 2);
      link(api, ex, sym, 0);
      link(api, sym, p, 0);
      link(api, p, ht, 0);
      link(api, ht, fr, 0);
      map(api, l2, sym, 'ánguloBase', 15, 0, 'set');
      return fr;
    },
  },
  {
    title: 'Reloj astral de engranajes lógicos',
    category: 'Redes complejas y generativas',
    canvas: C({ bpm: 120, seed: 315 }),
    build(api) {
      const d1 = add(api, 2, 0, -240, {
        inicioGrados: 0,
        finGrados: 360,
        pasoGrados: 15,
        radio: 410,
        formato: 'grados',
        orientación: 'radial',
        fuente: 'IBM Plex Mono',
        tamaño: 18,
        color: '#94a3b8',
      });
      const d2 = add(api, 2, 0, -60, {
        inicioGrados: 0,
        finGrados: 360,
        pasoGrados: 30,
        radio: 290,
        formato: 'numérico',
        orientación: 'tangente',
        fuente: 'Archivo Black',
        tamaño: 26,
        color: '#60e4cc',
      });
      const d3 = add(api, 2, 0, 120, {
        inicioGrados: 0,
        finGrados: 360,
        pasoGrados: 45,
        radio: 170,
        formato: 'alfabético',
        orientación: 'horizontal',
        fuente: 'Archivo Black',
        tamaño: 28,
        color: '#facc15',
      });
      const l1 = add(api, 27, 0, 300, {
        forma: 'Pulso',
        modoFrecuencia: 'División BPM',
        división: '1/4',
      });
      const l2 = add(api, 27, 0, 440, {
        forma: 'Cuadrada',
        modoFrecuencia: 'División BPM',
        división: '1/2',
      });
      const gate = add(api, 28, 280, 360, {
        operador: 'AND',
        salidaVerdadera: 1,
        salidaFalsa: 0,
        suavizado: 0.25,
      });
      const env = add(api, 47, 540, 360, {
        ataque: 0.08,
        decaimiento: 0.2,
        sostenido: 0.3,
        liberación: 0.3,
      });
      const t1 = add(api, 12, 280, -240, { pivote: 'Centro del lienzo' });
      const t2 = add(api, 12, 280, -60, { pivote: 'Centro del lienzo' });
      const t3 = add(api, 12, 280, 120, { pivote: 'Centro del lienzo' });
      const m1 = add(api, 21, 560, -140, { orden: 'A sobre B' });
      const m2 = add(api, 21, 840, 0, { orden: 'A sobre B' });
      const p = add(api, 31, 1120, 0, { colorFondo: '#090c14' });
      const fr = add(api, 49, 1400, 0, {
        forma: 'Círculo',
        margen: 56,
        grosorBorde: 2,
        colorMarco: '#04060a',
        colorBorde: '#facc15',
        marcasRegistro: true,
      });
      link(api, l1, gate, 0);
      link(api, l2, gate, 1);
      link(api, gate, env, 0);
      link(api, d1, t1, 0);
      link(api, d2, t2, 0);
      link(api, d3, t3, 0);
      link(api, t1, m1, 0);
      link(api, t2, m1, 1);
      link(api, m1, m2, 0);
      link(api, t3, m2, 1);
      link(api, m2, p, 0);
      link(api, p, fr, 0);
      keys(
        api,
        t1,
        'rotación',
        [
          [0, 0],
          [10, 360],
        ],
        'Lineal',
      );
      keys(
        api,
        t2,
        'rotación',
        [
          [0, 0],
          [10, -360],
        ],
        'Lineal',
      );
      map(api, env, t3, 'escalaX', 0.28, 0.92, 'set');
      map(api, env, t3, 'escalaY', 0.28, 0.92, 'set');
      return fr;
    },
  },
  {
    title: 'Tormenta controlada de glifos y campos',
    category: 'Redes complejas y generativas',
    canvas: C({ seed: 316 }),
    build(api) {
      const f1 = add(api, 4, 0, -180, {
        algoritmo: 'Voronoi',
        escalaX: 3.0,
        escalaY: 3.0,
        velocidad: 0.25,
        semilla: 316,
      });
      const f2 = add(api, 4, 0, 20, {
        algoritmo: 'Bandas con grietas',
        escalaX: 2.2,
        escalaY: 4.0,
        velocidad: 0.3,
        semilla: 416,
      });
      const fl = add(api, 24, 280, -80, {
        operación: 'MAX (OR)',
        peso: 0.5,
        recortar01: true,
      });
      const lfo = add(api, 27, 0, 240, {
        forma: 'Seno',
        modoFrecuencia: 'Hz',
        frecuencia: 0.25,
        amplitud: 1,
      });
      const part = add(api, 36, 280, 200, {
        texto: '•+*X',
        cantidad: 64,
        patrón: 'Órbita',
        velocidad: 150,
        gravedad: 0,
        vida: 5,
        fuente: 'IBM Plex Mono',
        tamaño: 26,
        color: '#38bdf8',
      });
      const vt = add(api, 37, 560, -140, {
        texto: '·°',
        cantidad: 64,
        patrón: 'Filotaxis',
        radio: 410,
        fuente: 'IBM Plex Mono',
        tamaño: 24,
        color: '#f472b6',
      });
      const disp = add(api, 16, 840, -140, {
        fuerzaX: 48,
        fuerzaY: 48,
        modoVector: 'Curl',
      });
      const att = add(api, 43, 560, 200, {
        modo: 'Vórtice',
        radio: 380,
        fuerza: 0.72,
        rotarTangente: 40,
      });
      const mg = add(api, 21, 1120, 0, { orden: 'A sobre B' });
      const p = add(api, 31, 1400, 0, { colorFondo: '#090b12' });
      const fx = add(api, 32, 1680, 0, {
        resplandor: 0.42,
        aberraciónCromática: 3,
      });
      link(api, f1, fl, 0);
      link(api, f2, fl, 1);
      link(api, fl, vt, 0);
      link(api, vt, disp, 0);
      link(api, fl, disp, 1);
      link(api, lfo, part, 0);
      link(api, fl, part, 1);
      link(api, part, att, 0);
      link(api, lfo, att, 1);
      link(api, disp, mg, 0);
      link(api, att, mg, 1);
      link(api, mg, p, 0);
      link(api, p, fx, 0);
      return fx;
    },
  },
  {
    title: 'Póster modular de doble trama',
    category: 'Redes complejas y generativas',
    canvas: C({ seed: 317 }),
    build(api) {
      const a = add(api, 0, 0, -180, {
        texto: 'MODULO\nUNO',
        fuente: 'Archivo Black',
        tamaño: 128,
        peso: 900,
        color: '#111111',
      });
      const wa = add(api, 13, 280, -180, {
        objetivo: 'Posición X',
        forma: 'Seno',
        amplitud: 36,
        frecuencia: 0.25,
        velocidad: 1.2,
        variableEje: 'row',
      });
      const pa = add(api, 31, 560, -180, { colorFondo: '#f5f0e6' });
      const hta = add(api, 45, 840, -180, {
        modo: 'Puntos',
        tamañoCelda: 12,
        ángulo: 30,
        colorClaro: '#f5f0e6',
        colorOscuro: '#1d4ed8',
        contraste: 1.3,
      });
      const b = add(api, 1, 0, 160, {
        texto: '═ ',
        filas: 12,
        columnas: 12,
        tracking: 8,
        interlineado: 82,
        fuente: 'IBM Plex Mono',
        tamaño: 32,
        color: '#111111',
      });
      const wb = add(api, 13, 280, 160, {
        objetivo: 'Posición Y',
        forma: 'Triángulo',
        amplitud: 42,
        frecuencia: 0.28,
        velocidad: 1.1,
        variableEje: 'col',
      });
      const pb = add(api, 31, 560, 160, { colorFondo: '#f5f0e6' });
      const htb = add(api, 45, 840, 160, {
        modo: 'Líneas',
        tamañoCelda: 10,
        ángulo: -25,
        colorClaro: '#f5f0e6',
        colorOscuro: '#dc2626',
        contraste: 1.3,
      });
      const bl = add(api, 22, 1120, 0, {
        modo: 'Multiplicar',
        opacidadB: 0.85,
      });
      const fr = add(api, 49, 1400, 0, {
        forma: 'Marco',
        margen: 60,
        grosorBorde: 3,
        colorMarco: '#111111',
        colorBorde: '#f5f0e6',
        marcasRegistro: true,
      });
      link(api, a, wa, 0);
      link(api, wa, pa, 0);
      link(api, pa, hta, 0);
      link(api, b, wb, 0);
      link(api, wb, pb, 0);
      link(api, pb, htb, 0);
      link(api, hta, bl, 0);
      link(api, htb, bl, 1);
      link(api, bl, fr, 0);
      keys(api, hta, 'ángulo', [
        [0, 15],
        [5, 60],
        [10, 15],
      ]);
      keys(api, htb, 'ángulo', [
        [0, -45],
        [5, -10],
        [10, -45],
      ]);
      return fr;
    },
  },
  {
    title: 'Sistema de cifrado en capas paralelas',
    category: 'Redes complejas y generativas',
    canvas: C({ seed: 318 }),
    build(api) {
      const t1 = add(api, 0, 0, -240, {
        texto: 'CLAVE ALFA',
        fuente: 'Archivo Black',
        tamaño: 104,
        peso: 900,
        color: '#22c55e',
      });
      const t2 = add(api, 1, 0, -40, {
        texto: 'SECUENCIA ',
        filas: 8,
        columnas: 10,
        tracking: 6,
        interlineado: 84,
        fuente: 'IBM Plex Mono',
        tamaño: 24,
        color: '#64748b',
      });
      const t3 = add(api, 2, 0, 160, {
        inicioGrados: 0,
        finGrados: 360,
        pasoGrados: 20,
        radio: 370,
        formato: 'alfabético',
        orientación: 'tangente',
        fuente: 'IBM Plex Mono',
        tamaño: 22,
        color: '#38bdf8',
      });
      const lfo = add(api, 27, 0, 360, {
        forma: 'Triángulo',
        modoFrecuencia: 'Hz',
        frecuencia: 0.14,
        amplitud: 0.45,
        offset: 0.5,
      });
      const sm = add(api, 48, 280, 360, {
        entradaMin: 0,
        entradaMax: 1,
        salidaMin: 0.05,
        salidaMax: 0.85,
      });
      const m1 = add(api, 30, 300, -240, {
        operación: 'Desplazamiento César',
        progreso: 0.25,
      });
      const m2 = add(api, 30, 300, -40, {
        operación: 'Ruido alfabético',
        progreso: 0.4,
      });
      const m3 = add(api, 30, 300, 160, {
        operación: 'Permutación por semilla',
        progreso: 0.3,
      });
      const mg1 = add(api, 21, 600, -140, { orden: 'A sobre B' });
      const mg2 = add(api, 21, 880, 0, { orden: 'A sobre B' });
      const p = add(api, 31, 1160, 0, {
        colorFondo: '#07100c',
        textura: 'Líneas CRT',
        opacidadTextura: 0.1,
      });
      const fx = add(api, 32, 1440, 0, {
        resplandor: 0.36,
        aberraciónCromática: 2,
      });
      link(api, t1, m1, 0);
      link(api, lfo, m1, 1);
      link(api, t2, m2, 0);
      link(api, sm, m2, 1);
      link(api, t3, m3, 0);
      link(api, lfo, m3, 1);
      link(api, lfo, sm, 0);
      link(api, m1, mg1, 0);
      link(api, m2, mg1, 1);
      link(api, mg1, mg2, 0);
      link(api, m3, mg2, 1);
      link(api, mg2, p, 0);
      link(api, p, fx, 0);
      map(api, sm, m1, 'progreso', 0.6, 0, 'set');
      map(api, sm, m2, 'progreso', 1, 0, 'set');
      map(api, sm, m3, 'progreso', 0.8, 0, 'set');
      return fx;
    },
  },
  {
    title: 'Resonancia armónica de cuatro ondas',
    category: 'Redes complejas y generativas',
    canvas: C({ seed: 319 }),
    build(api) {
      const m = add(api, 1, 0, 0, {
        texto: 'ONDA ',
        filas: 11,
        columnas: 11,
        tracking: 6,
        interlineado: 82,
        fuente: 'Archivo Black',
        tamaño: 30,
        peso: 800,
        color: '#f8fafc',
      });
      const w1 = add(api, 13, 280, -180, {
        objetivo: 'Posición Y',
        forma: 'Seno',
        amplitud: 34,
        frecuencia: 0.25,
        velocidad: 1.4,
        variableEje: 'col',
      });
      const w2 = add(api, 13, 280, 0, {
        objetivo: 'Rotación',
        forma: 'Coseno',
        amplitud: 0.6,
        frecuencia: 0.22,
        velocidad: 1.1,
        variableEje: 'row',
      });
      const w3 = add(api, 13, 280, 180, {
        objetivo: 'Escala',
        forma: 'Triángulo',
        amplitud: 0.28,
        frecuencia: 0.3,
        velocidad: 1.2,
        variableEje: 'r',
      });
      const w4 = add(api, 13, 560, 0, {
        objetivo: 'Opacidad',
        forma: 'Seno',
        amplitud: 0.3,
        frecuencia: 0.35,
        velocidad: 1.3,
        variableEje: 'theta',
      });
      const mg1 = add(api, 21, 560, -180, { orden: 'A sobre B' });
      const mg2 = add(api, 21, 840, -60, { orden: 'A sobre B' });
      const col = add(api, 19, 1120, -60, {
        modo: 'Gradiente lineal',
        paradas: ['#0ea5e9', '#a855f7', '#f43f5e'],
        ángulo: 35,
      });
      const lfo = add(api, 27, 840, 220, {
        forma: 'Seno',
        modoFrecuencia: 'Hz',
        frecuencia: 0.12,
        amplitud: 90,
        offset: 45,
      });
      const p = add(api, 31, 1400, -60, {
        colorFondo: '#0a0c14',
        viñeta: 0.35,
      });
      const fx = add(api, 32, 1680, -60, { resplandor: 0.32 });
      link(api, m, w1, 0);
      link(api, m, w2, 0);
      link(api, m, w3, 0);
      link(api, w2, w4, 0);
      link(api, w1, mg1, 0);
      link(api, w3, mg1, 1);
      link(api, mg1, mg2, 0);
      link(api, w4, mg2, 1);
      link(api, mg2, col, 0);
      link(api, col, p, 0);
      link(api, p, fx, 0);
      map(api, lfo, col, 'ángulo', 1, 0, 'set');
      return fx;
    },
  },
  {
    title: 'Fábrica de simetría radial con estelas',
    category: 'Redes complejas y generativas',
    canvas: C({ seed: 320 }),
    build(api) {
      const sh = add(api, 5, 0, -180, {
        primitiva: 'Mariposa',
        radio: 280,
        resolución: 256,
      });
      const f = add(api, 4, 0, 40, {
        algoritmo: 'Simplex',
        escalaX: 2.0,
        escalaY: 2.0,
        velocidad: 0.25,
        semilla: 320,
      });
      const wp = add(api, 39, 280, -80, {
        modo: 'Onda',
        amplitud: 26,
        frecuencia: 0.025,
        velocidad: 1.2,
      });
      const txt = add(api, 0, 280, -280, {
        texto: 'SIMETRÍA·VIVA·',
        repetir: true,
        copias: 2,
        separador: '',
        fuente: 'Syne',
        tamaño: 24,
        color: '#60e4cc',
      });
      const top = add(api, 8, 560, -120, {
        inicioPorc: 0,
        alinearTangente: true,
        bucle: true,
      });
      const te = add(api, 41, 840, -120, {
        copias: 5,
        pasoPx: 14,
        ángulo: 90,
        opacidadInicio: 0.72,
        opacidadFin: 0.1,
        colorFinal: '#3b82f6',
      });
      const kal = add(api, 42, 1120, -120, {
        sectores: 6,
        reflejarAlternos: true,
        torsión: 18,
      });
      const p1 = add(api, 31, 1400, -120, { colorFondo: '#090b12' });
      const bg = add(api, 1, 840, 200, {
        texto: '· ',
        filas: 12,
        columnas: 12,
        tracking: 16,
        interlineado: 82,
        fuente: 'IBM Plex Mono',
        tamaño: 24,
        color: '#334155',
      });
      const p2 = add(api, 31, 1400, 200, { colorFondo: '#090b12' });
      const bl = add(api, 22, 1680, 40, { modo: 'Pantalla', opacidadB: 0.7 });
      const fx = add(api, 32, 1960, 40, { resplandor: 0.35 });
      link(api, sh, wp, 0);
      link(api, f, wp, 1);
      link(api, txt, top, 0);
      link(api, wp, top, 1);
      link(api, top, te, 0);
      link(api, te, kal, 0);
      link(api, kal, p1, 0);
      link(api, bg, p2, 0);
      link(api, p1, bl, 0);
      link(api, p2, bl, 1);
      link(api, bl, fx, 0);
      keys(
        api,
        top,
        'inicioPorc',
        [
          [0, 0],
          [10, 100],
        ],
        'Lineal',
      );
      keys(api, kal, 'torsión', [
        [0, -30],
        [5, 30],
        [10, -30],
      ]);
      return fx;
    },
  },
  {
    title: 'Núcleo tipográfico con máscara triple',
    category: 'Redes complejas y generativas',
    canvas: C({ seed: 321 }),
    build(api) {
      const f1 = add(api, 4, 0, -240, {
        algoritmo: 'Simplex',
        escalaX: 2.2,
        escalaY: 2.2,
        velocidad: 0.25,
        semilla: 321,
      });
      const f2 = add(api, 4, 0, -40, {
        algoritmo: 'Anillos',
        escalaX: 2.5,
        escalaY: 2.5,
        velocidad: 0.3,
        semilla: 421,
      });
      const f3 = add(api, 4, 0, 160, {
        algoritmo: 'Voronoi',
        escalaX: 3.0,
        escalaY: 3.0,
        velocidad: 0.22,
        semilla: 521,
      });
      const fl1 = add(api, 24, 280, -140, {
        operación: 'MULTIPLY',
        peso: 0.5,
        recortar01: true,
      });
      const fl2 = add(api, 24, 560, 0, {
        operación: 'DIFF (XOR)',
        peso: 0.5,
        recortar01: true,
      });
      const m1 = add(api, 1, 280, -340, {
        texto: 'TRIPLE ',
        filas: 12,
        columnas: 12,
        tracking: 4,
        interlineado: 82,
        fuente: 'Archivo Black',
        tamaño: 26,
        color: '#60e4cc',
      });
      const mask = add(api, 23, 840, -160, {
        operador: 'EN RANGO',
        umbralMin: 0.22,
        umbralMax: 0.78,
        granularidad: 'Carácter',
        acciónOcultar: 'Alfa',
      });
      const disp = add(api, 16, 840, 120, {
        fuerzaX: 52,
        fuerzaY: 52,
        modoVector: 'Gradiente',
      });
      const col = add(api, 19, 1120, 120, {
        modo: 'Por campo',
        paradas: ['#ec4899', '#8b5cf6', '#38bdf8'],
      });
      const mg = add(api, 21, 1400, 0, { orden: 'Intercalado' });
      const p = add(api, 31, 1680, 0, { colorFondo: '#090b10' });
      const fr = add(api, 49, 1960, 0, {
        forma: 'Marco',
        margen: 56,
        grosorBorde: 2,
        colorMarco: '#05070c',
        colorBorde: '#8b5cf6',
        marcasRegistro: true,
      });
      link(api, f1, fl1, 0);
      link(api, f2, fl1, 1);
      link(api, fl1, fl2, 0);
      link(api, f3, fl2, 1);
      link(api, m1, mask, 0);
      link(api, fl2, mask, 1);
      link(api, m1, disp, 0);
      link(api, fl2, disp, 1);
      link(api, disp, col, 0);
      link(api, fl2, col, 1);
      link(api, mask, mg, 0);
      link(api, col, mg, 1);
      link(api, mg, p, 0);
      link(api, p, fr, 0);
      return fr;
    },
  },
  {
    title: 'Orquesta de keyframes y ADSR',
    category: 'Redes complejas y generativas',
    canvas: C({ bpm: 120, seed: 322 }),
    build(api) {
      const g1 = add(api, 0, 0, -280, {
        texto: 'ORQUESTA',
        fuente: 'Archivo Black',
        tamaño: 124,
        peso: 900,
        color: '#f8fafc',
      });
      const g2 = add(api, 2, 0, -80, {
        inicioGrados: 0,
        finGrados: 360,
        pasoGrados: 24,
        radio: 360,
        formato: 'numérico',
        orientación: 'radial',
        fuente: 'IBM Plex Mono',
        tamaño: 20,
        color: '#60e4cc',
      });
      const g3 = add(api, 1, 0, 120, {
        texto: '· ',
        filas: 10,
        columnas: 10,
        tracking: 16,
        interlineado: 88,
        fuente: 'IBM Plex Mono',
        tamaño: 26,
        color: '#f472b6',
      });
      const l1 = add(api, 27, 0, 320, {
        forma: 'Pulso',
        modoFrecuencia: 'División BPM',
        división: '1/2',
      });
      const l2 = add(api, 27, 0, 460, {
        forma: 'Triángulo',
        modoFrecuencia: 'División BPM',
        división: '1',
      });
      const gate = add(api, 28, 280, 380, {
        operador: 'OR',
        salidaVerdadera: 1,
        salidaFalsa: 0,
        suavizado: 0.3,
      });
      const env = add(api, 47, 540, 380, {
        ataque: 0.08,
        decaimiento: 0.22,
        sostenido: 0.4,
        liberación: 0.35,
      });
      const tr1 = add(api, 12, 280, -280, { pivote: 'Centro de límites' });
      const st1 = add(api, 44, 560, -280, {
        progreso: 0.5,
        ventana: 0.4,
        curva: 'Suave',
        desplazamientoY: 36,
      });
      const tr2 = add(api, 12, 280, -80, { pivote: 'Centro del lienzo' });
      const te = add(api, 41, 840, -200, {
        copias: 5,
        pasoPx: 14,
        ángulo: 90,
        opacidadInicio: 0.72,
        opacidadFin: 0.1,
        colorFinal: '#38bdf8',
      });
      const m1 = add(api, 21, 1120, -100, { orden: 'A sobre B' });
      const m2 = add(api, 21, 1400, 0, { orden: 'A sobre B' });
      const p = add(api, 31, 1680, 0, { colorFondo: '#090b12' });
      const fr = add(api, 49, 1960, 0, {
        forma: 'Marco',
        margen: 60,
        grosorBorde: 2,
        colorMarco: '#05070c',
        colorBorde: '#f472b6',
        marcasRegistro: true,
      });
      link(api, l1, gate, 0);
      link(api, l2, gate, 1);
      link(api, gate, env, 0);
      link(api, g1, tr1, 0);
      link(api, tr1, st1, 0);
      link(api, st1, te, 0);
      link(api, g2, tr2, 0);
      link(api, te, m1, 0);
      link(api, tr2, m1, 1);
      link(api, m1, m2, 0);
      link(api, g3, m2, 1);
      link(api, m2, p, 0);
      link(api, p, fr, 0);
      keys(api, tr1, 'tx', [
        [0, -40],
        [5, 40],
        [10, -40],
      ]);
      keys(
        api,
        tr2,
        'rotación',
        [
          [0, 0],
          [10, 360],
        ],
        'Lineal',
      );
      map(api, env, st1, 'progreso', 0.8, 0.2, 'set');
      map(api, env, te, 'pasoPx', 24, 6, 'set');
      return fr;
    },
  },
  {
    title: 'Paisaje tipográfico de contorno e imagen',
    category: 'Redes complejas y generativas',
    canvas: C({ seed: 323 }),
    build(api) {
      const sh = add(api, 5, 0, -140, {
        primitiva: 'Infinito',
        radio: 340,
        resolución: 256,
      });
      const rast = add(api, 38, 280, -140, {
        colorRelleno: '#111111',
        rellenar: true,
        suavizadoBorde: 6,
      });
      const iso = add(api, 10, 560, -240, {
        umbral: 0.45,
        modo: 'Isolíneas',
        niveles: 3,
        simplificación: 2,
        longitudMínima: 60,
      });
      const txt1 = add(api, 0, 560, -380, {
        texto: 'INFINITO·TRAZO·',
        repetir: true,
        copias: 2,
        separador: '',
        fuente: 'Archivo Black',
        tamaño: 24,
        color: '#60e4cc',
      });
      const top = add(api, 8, 840, -240, {
        inicioPorc: 0,
        alinearTangente: true,
        bucle: true,
      });
      const mtx = add(api, 1, 280, 120, {
        texto: '·O ',
        filas: 12,
        columnas: 12,
        tracking: 8,
        interlineado: 82,
        fuente: 'IBM Plex Mono',
        tamaño: 22,
        color: '#f8fafc',
      });
      const fill = add(api, 11, 560, 80, {
        modo: 'Densidad por luminancia',
        umbral: 0.4,
        escalaMin: 0.4,
        escalaMax: 1.5,
      });
      const w = add(api, 13, 840, 80, {
        objetivo: 'Posición Y',
        forma: 'Seno',
        amplitud: 18,
        frecuencia: 0.28,
        velocidad: 1.2,
      });
      const mg = add(api, 21, 1120, -60, { orden: 'A sobre B' });
      const p = add(api, 31, 1400, -60, {
        colorFondo: '#0a0c12',
        viñeta: 0.35,
      });
      const fx = add(api, 32, 1680, -60, {
        resplandor: 0.35,
        aberraciónCromática: 3,
      });
      link(api, sh, rast, 0);
      link(api, rast, iso, 0);
      link(api, txt1, top, 0);
      link(api, iso, top, 1);
      link(api, mtx, fill, 0);
      link(api, rast, fill, 1);
      link(api, fill, w, 0);
      link(api, top, mg, 0);
      link(api, w, mg, 1);
      link(api, mg, p, 0);
      link(api, p, fx, 0);
      keys(
        api,
        top,
        'inicioPorc',
        [
          [0, 0],
          [10, 100],
        ],
        'Lineal',
      );
      return fx;
    },
  },
  {
    title: 'Grafo maestro evolutivo de seis etapas',
    category: 'Redes complejas y generativas',
    canvas: C({ bpm: 120, seed: 324 }),
    build(api) {
      // Etapa 1: 3 generadores + 3 campos + 2 LFOs
      const gTxt = add(api, 0, 0, -400, {
        texto: 'MAESTRO',
        fuente: 'Archivo Black',
        tamaño: 132,
        peso: 900,
        color: '#f8fafc',
      });
      const gMtx = add(api, 1, 0, -220, {
        texto: '┼· ',
        filas: 10,
        columnas: 10,
        tracking: 12,
        interlineado: 88,
        fuente: 'IBM Plex Mono',
        tamaño: 24,
        color: '#60e4cc',
      });
      const gDial = add(api, 2, 0, -40, {
        inicioGrados: 0,
        finGrados: 360,
        pasoGrados: 30,
        radio: 370,
        formato: 'grados',
        orientación: 'radial',
        fuente: 'IBM Plex Mono',
        tamaño: 18,
        color: '#facc15',
      });
      const f1 = add(api, 4, 0, 140, {
        algoritmo: 'FBM',
        escalaX: 2.2,
        escalaY: 2.2,
        velocidad: 0.25,
        semilla: 324,
      });
      const f2 = add(api, 4, 0, 300, {
        algoritmo: 'Voronoi',
        escalaX: 3.0,
        escalaY: 3.0,
        velocidad: 0.22,
        semilla: 424,
      });
      const f3 = add(api, 4, 0, 460, {
        algoritmo: 'Anillos',
        escalaX: 2.4,
        escalaY: 2.4,
        velocidad: 0.28,
        semilla: 524,
      });
      const l1 = add(api, 27, 0, 620, {
        forma: 'Pulso',
        modoFrecuencia: 'División BPM',
        división: '1/2',
      });
      const l2 = add(api, 27, 0, 760, {
        forma: 'Seno',
        modoFrecuencia: 'Hz',
        frecuencia: 0.22,
        amplitud: 1,
      });
      // Etapa 2: Lógica de campos y señales
      const fl1 = add(api, 24, 280, 220, {
        operación: 'LERP',
        peso: 0.5,
        recortar01: true,
      });
      const fl2 = add(api, 24, 560, 300, {
        operación: 'MAX (OR)',
        peso: 0.5,
        recortar01: true,
      });
      const gate = add(api, 28, 280, 680, {
        operador: 'OR',
        salidaVerdadera: 1,
        salidaFalsa: 0,
        suavizado: 0.3,
      });
      const env = add(api, 47, 560, 680, {
        ataque: 0.08,
        decaimiento: 0.22,
        sostenido: 0.4,
        liberación: 0.35,
      });
      // Etapa 3: Expresión matemática, atractor y estela
      const ex = add(api, 26, 840, -180, {
        x: 'x + sin(t + i*0.2)*20*sig',
        y: 'y + cos(t + u*6.28)*16',
        rot: 'rot + (luma - 0.5)*0.6',
        scaleX: '0.8 + luma*0.4',
        scaleY: '0.8 + luma*0.4',
      });
      const att = add(api, 43, 840, -380, {
        modo: 'Lente',
        radio: 360,
        fuerza: 0.45,
        escalarProximidad: 0.35,
      });
      const te = add(api, 41, 1120, -380, {
        copias: 4,
        pasoPx: 14,
        ángulo: 135,
        opacidadInicio: 0.72,
        opacidadFin: 0.1,
        colorFinal: '#38bdf8',
      });
      // Etapa 4: Unión tipográfica
      const m1 = add(api, 21, 1120, -120, { orden: 'A sobre B' });
      const m2 = add(api, 21, 1400, -180, { orden: 'A sobre B' });
      // Etapa 5: Dos ramas de imagen (halftone + directa) y fusión
      const p1 = add(api, 31, 1680, -260, { colorFondo: '#090b12' });
      const ht = add(api, 45, 1960, -260, {
        modo: 'Puntos',
        tamañoCelda: 12,
        colorClaro: '#090b12',
        colorOscuro: '#38bdf8',
        contraste: 1.35,
      });
      const p2 = add(api, 31, 1680, 0, { colorFondo: '#090b12' });
      const bl = add(api, 22, 2240, -120, { modo: 'Pantalla', opacidadB: 0.8 });
      // Etapa 6: Post-proceso y marco editorial
      const fx = add(api, 32, 2520, -120, {
        resplandor: 0.32,
        aberraciónCromática: 2,
      });
      const fr = add(api, 49, 2800, -120, {
        forma: 'Marco',
        margen: 56,
        grosorBorde: 2,
        colorMarco: '#05070c',
        colorBorde: '#60e4cc',
        marcasRegistro: true,
      });

      link(api, f1, fl1, 0);
      link(api, f2, fl1, 1);
      link(api, fl1, fl2, 0);
      link(api, f3, fl2, 1);
      link(api, l1, gate, 0);
      link(api, l2, gate, 1);
      link(api, gate, env, 0);
      link(api, gTxt, att, 0);
      link(api, env, att, 1);
      link(api, att, te, 0);
      link(api, gMtx, ex, 0);
      link(api, l2, ex, 1);
      link(api, fl2, ex, 2);
      link(api, ex, m1, 0);
      link(api, gDial, m1, 1);
      link(api, te, m2, 0);
      link(api, m1, m2, 1);
      link(api, m2, p1, 0);
      link(api, p1, ht, 0);
      link(api, m2, p2, 0);
      link(api, ht, bl, 0);
      link(api, p2, bl, 1);
      link(api, bl, fx, 0);
      link(api, fx, fr, 0);

      keys(api, fl1, 'peso', [
        [0, 0.15],
        [5, 0.85],
        [10, 0.15],
      ]);
      map(api, env, te, 'pasoPx', 22, 8, 'set');
      return fr;
    },
  },
];

export const part3Demos = [
  ...ruidoYGlitch,
  ...audioPulsoKeyframes,
  ...redesComplejas,
];
