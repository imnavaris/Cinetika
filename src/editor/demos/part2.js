// Catálogo de 72 demos (Parte 2): Geometría vectorial, Grillas y sistemas, Física y partículas.
// 24 demos por categoría, cada una con título único, concepto distinto y animación activa.

const CANVAS_BASE = {
  width: 1080,
  height: 1350,
  preset: '4:5',
  fps: 60,
  bpm: 120,
  loopDuration: 10,
};

function makeCanvas(seed, extra = {}) {
  return { ...CANVAS_BASE, seed, ...extra };
}

// --- Categoría 1: Geometría vectorial (24) ---
const vectorDemos = [
  {
    title: 'Curva Bézier en órbita',
    category: 'Geometría vectorial',
    canvas: makeCanvas(101),
    bg: {
      colorFondo: '#f4f1ea',
      textura: 'Papel algodón',
      opacidadTextura: 0.08,
    },
    build(api) {
      const txt = api.addNode(0, 0, -80, {
        texto: 'CURVA BÉZIER EN MOVIMIENTO • ',
        repetir: true,
        copias: 2,
        fuente: 'Inter',
        tamaño: 28,
        peso: 700,
        color: '#111111',
      }).id;
      const curve = api.addNode(6, 0, 120, {
        puntosControl: [
          [0.08, 0.72],
          [0.24, 0.18],
          [0.5, 0.84],
          [0.76, 0.18],
          [0.92, 0.72],
        ],
        cerrada: false,
        suavizado: 0.9,
        tensión: 0.55,
      }).id;
      const onPath = api.addNode(8, 320, 0, {
        inicioPorc: 0,
        espaciado: 2,
        alinearTangente: true,
        compensarCurvatura: 0.6,
        bucle: true,
      }).id;
      const lfo = api.addNode(27, 0, 280, {
        forma: 'Seno',
        modoFrecuencia: 'Hz',
        frecuencia: 0.35,
        amplitud: 1,
        offset: 0,
      }).id;
      const color = api.addNode(19, 640, 0, {
        modo: 'Por índice u',
        paradas: ['#0f172a', '#1d4ed8', '#e11d48'],
      }).id;
      api.connect(txt, onPath, 0);
      api.connect(curve, onPath, 1);
      api.mapParam(lfo, onPath, 'inicioPorc', {
        amount: 42,
        offset: 0,
        mode: 'set',
      });
      api.connect(onPath, color, 0);
      return color;
    },
  },
  {
    title: 'Rama Bézier de doble flujo',
    category: 'Geometría vectorial',
    canvas: makeCanvas(102),
    bg: {
      colorFondo: '#0e1116',
      gradiente: 'Radial',
      colorSecundario: '#1c2433',
    },
    build(api) {
      const tA = api.addNode(0, 0, -220, {
        texto: 'EJE PRINCIPAL • TRAZO VECTORIAL • ',
        repetir: true,
        copias: 2,
        fuente: 'Archivo',
        tamaño: 24,
        peso: 700,
        color: '#f8fafc',
      }).id;
      const tB = api.addNode(0, 0, 200, {
        texto: 'RAMA SECUNDARIA • FLUJO INVERSO • ',
        repetir: true,
        copias: 2,
        fuente: 'Space Mono',
        tamaño: 20,
        peso: 400,
        color: '#38bdf8',
      }).id;
      const cA = api.addNode(6, 0, -60, {
        puntosControl: [
          [0.12, 0.85],
          [0.32, 0.52],
          [0.48, 0.34],
          [0.72, 0.22],
          [0.9, 0.14],
        ],
        suavizado: 0.85,
        tensión: 0.4,
      }).id;
      const cB = api.addNode(6, 0, 60, {
        puntosControl: [
          [0.14, 0.2],
          [0.36, 0.38],
          [0.52, 0.56],
          [0.76, 0.72],
          [0.9, 0.84],
        ],
        suavizado: 0.85,
        tensión: 0.4,
      }).id;
      const pA = api.addNode(8, 320, -120, {
        inicioPorc: 0,
        alinearTangente: true,
        bucle: true,
      }).id;
      const pB = api.addNode(8, 320, 120, {
        inicioPorc: 50,
        alinearTangente: true,
        invertirLado: true,
        bucle: true,
      }).id;
      const merge = api.addNode(21, 640, 0, {
        orden: 'A sobre B',
        opacidadA: 1,
        opacidadB: 0.9,
      }).id;
      api.connect(tA, pA, 0);
      api.connect(cA, pA, 1);
      api.connect(tB, pB, 0);
      api.connect(cB, pB, 1);
      api.connect(pA, merge, 0);
      api.connect(pB, merge, 1);
      api.setKey(pA, 'inicioPorc', 0, 0, 'lineal');
      api.setKey(pA, 'inicioPorc', 10, 100, 'lineal');
      api.setKey(pB, 'inicioPorc', 0, 100, 'lineal');
      api.setKey(pB, 'inicioPorc', 10, 0, 'lineal');
      return merge;
    },
  },
  {
    title: 'Espiral de Arquímedes cinética',
    category: 'Geometría vectorial',
    canvas: makeCanvas(103),
    bg: {
      colorFondo: '#f5f2eb',
      textura: 'Papel prensa',
      opacidadTextura: 0.06,
    },
    build(api) {
      const txt = api.addNode(0, 0, -80, {
        texto: 'ARQUÍMEDES • PASO CONSTANTE • ',
        repetir: true,
        copias: 4,
        fuente: 'Inter',
        tamaño: 24,
        peso: 600,
        color: '#111111',
      }).id;
      const spiral = api.addNode(7, 0, 100, {
        tipo: 'Arquímedes',
        vueltas: 3.5,
        radioInicio: 40,
        radioFin: 430,
        sentido: 'horario',
      }).id;
      const onPath = api.addNode(8, 320, 0, {
        inicioPorc: 0,
        espaciado: 1,
        alinearTangente: true,
        bucle: true,
      }).id;
      const xform = api.addNode(12, 640, 0, {
        rotación: 0,
        pivote: 'Centro del lienzo',
      }).id;
      api.connect(txt, onPath, 0);
      api.connect(spiral, onPath, 1);
      api.connect(onPath, xform, 0);
      api.setKey(xform, 'rotación', 0, 0, 'lineal');
      api.setKey(xform, 'rotación', 10, 360, 'lineal');
      return xform;
    },
  },
  {
    title: 'Espiral logarítmica con escala',
    category: 'Geometría vectorial',
    canvas: makeCanvas(104),
    bg: { colorFondo: '#111318', viñeta: 0.3 },
    build(api) {
      const txt = api.addNode(0, 0, -80, {
        texto: 'CRECIMIENTO LOGARÍTMICO • ',
        repetir: true,
        copias: 3,
        fuente: 'Archivo',
        tamaño: 28,
        peso: 700,
        color: '#f4f4f0',
      }).id;
      const spiral = api.addNode(7, 0, 100, {
        tipo: 'Logarítmica',
        vueltas: 3,
        radioInicio: 24,
        radioFin: 440,
        sentido: 'antihorario',
      }).id;
      const onPath = api.addNode(8, 320, 0, {
        inicioPorc: 0,
        alinearTangente: true,
        escalaPorCurvatura: 0.45,
        bucle: true,
      }).id;
      const lfo = api.addNode(27, 0, 260, {
        forma: 'Sierra',
        modoFrecuencia: 'Hz',
        frecuencia: 0.25,
        amplitud: 1,
      }).id;
      api.connect(txt, onPath, 0);
      api.connect(spiral, onPath, 1);
      api.mapParam(lfo, onPath, 'inicioPorc', {
        amount: 100,
        offset: 0,
        mode: 'set',
      });
      return onPath;
    },
  },
  {
    title: 'Espiral áurea de Fibonacci',
    category: 'Geometría vectorial',
    canvas: makeCanvas(105),
    bg: { colorFondo: '#faf6ee' },
    build(api) {
      const txt = api.addNode(0, 0, -80, {
        texto: '1.618 • PROPORCIÓN ÁUREA • ',
        repetir: true,
        copias: 3,
        fuente: 'Space Mono',
        tamaño: 24,
        peso: 700,
        color: '#1b1a17',
      }).id;
      const spiral = api.addNode(7, 0, 100, {
        tipo: 'Áurea',
        vueltas: 2.75,
        radioInicio: 28,
        radioFin: 430,
        sentido: 'horario',
      }).id;
      const onPath = api.addNode(8, 320, 0, {
        inicioPorc: 0,
        espaciado: 2,
        alinearTangente: true,
        bucle: true,
      }).id;
      const color = api.addNode(19, 640, 0, {
        modo: 'Por índice u',
        paradas: ['#b45309', '#d97706', '#1b1a17'],
      }).id;
      api.connect(txt, onPath, 0);
      api.connect(spiral, onPath, 1);
      api.connect(onPath, color, 0);
      api.setKey(onPath, 'inicioPorc', 0, 0, 'lineal');
      api.setKey(onPath, 'inicioPorc', 10, 100, 'lineal');
      return color;
    },
  },
  {
    title: 'Doble S caligráfica',
    category: 'Geometría vectorial',
    canvas: makeCanvas(106),
    bg: {
      colorFondo: '#efeae1',
      textura: 'Papel algodón',
      opacidadTextura: 0.07,
    },
    build(api) {
      const txt = api.addNode(0, 0, -80, {
        texto: 'INFLEXIÓN CONTINUA • ',
        repetir: true,
        copias: 4,
        fuente: 'Playfair Display',
        tamaño: 30,
        peso: 600,
        color: '#1f1d1a',
      }).id;
      const spiral = api.addNode(7, 0, 100, {
        tipo: 'Doble S',
        vueltas: 2.2,
        radioInicio: 30,
        radioFin: 400,
        sentido: 'alternado',
      }).id;
      const onPath = api.addNode(8, 320, 0, {
        alinearTangente: true,
        bucle: true,
      }).id;
      const wave = api.addNode(13, 640, 0, {
        objetivo: 'Escala',
        forma: 'Seno',
        amplitud: 0.45,
        frecuencia: 0.45,
        velocidad: 3,
        variableEje: 'i',
      }).id;
      api.connect(txt, onPath, 0);
      api.connect(spiral, onPath, 1);
      api.connect(onPath, wave, 0);
      return wave;
    },
  },
  {
    title: 'Cadena de volutas tipográficas',
    category: 'Geometría vectorial',
    canvas: makeCanvas(107),
    bg: { colorFondo: '#0b0e14' },
    build(api) {
      const txt = api.addNode(0, 0, -80, {
        texto: 'VOLUTA • ',
        repetir: true,
        copias: 7,
        fuente: 'Inter',
        tamaño: 24,
        peso: 700,
        color: '#e2e8f0',
      }).id;
      const spiral = api.addNode(7, 0, 100, {
        tipo: 'Cadena de volutas',
        vueltas: 1.8,
        radioInicio: 20,
        radioFin: 340,
        segmentosCadena: 4,
      }).id;
      const onPath = api.addNode(8, 320, 0, {
        alinearTangente: true,
        bucle: true,
      }).id;
      const echo = api.addNode(41, 640, 0, {
        copias: 4,
        pasoPx: 14,
        ángulo: 135,
        escalaPaso: -0.04,
        opacidadInicio: 0.65,
        opacidadFin: 0.1,
        colorFinal: '#38bdf8',
      }).id;
      api.connect(txt, onPath, 0);
      api.connect(spiral, onPath, 1);
      api.connect(onPath, echo, 0);
      api.setKey(onPath, 'inicioPorc', 0, 0, 'lineal');
      api.setKey(onPath, 'inicioPorc', 10, 100, 'lineal');
      return echo;
    },
  },
  {
    title: 'Clotoide acelerada',
    category: 'Geometría vectorial',
    canvas: makeCanvas(108),
    bg: { colorFondo: '#f4f4f1' },
    build(api) {
      const txt = api.addNode(0, 0, -80, {
        texto: 'CURVATURA LINEAL • CLOTOIDE • ',
        repetir: true,
        copias: 3,
        fuente: 'Archivo',
        tamaño: 24,
        peso: 700,
        color: '#111111',
      }).id;
      const spiral = api.addNode(7, 0, 100, {
        tipo: 'Clotoide',
        vueltas: 2.5,
        radioInicio: 30,
        radioFin: 400,
        sentido: 'horario',
      }).id;
      const onPath = api.addNode(8, 320, 0, {
        alinearTangente: true,
        offsetNormal: 0,
        bucle: true,
      }).id;
      const color = api.addNode(19, 640, 0, {
        modo: 'Gradiente lineal',
        paradas: ['#111827', '#2563eb'],
        ángulo: 35,
      }).id;
      api.connect(txt, onPath, 0);
      api.connect(spiral, onPath, 1);
      api.connect(onPath, color, 0);
      api.setKey(onPath, 'offsetNormal', 0, -32, 'suave');
      api.setKey(onPath, 'offsetNormal', 5, 32, 'suave');
      api.setKey(onPath, 'offsetNormal', 10, -32, 'suave');
      return color;
    },
  },
  {
    title: 'Dial polar en grados',
    category: 'Geometría vectorial',
    canvas: makeCanvas(109),
    bg: { colorFondo: '#0e0f12' },
    build(api) {
      const outer = api.addNode(2, 0, -100, {
        inicioGrados: 0,
        finGrados: 360,
        pasoGrados: 15,
        radio: 360,
        formato: 'grados',
        orientación: 'tangente',
        fuente: 'Space Mono',
        tamaño: 18,
        peso: 700,
        color: '#f8fafc',
      }).id;
      const inner = api.addNode(2, 0, 100, {
        inicioGrados: 0,
        finGrados: 360,
        pasoGrados: 30,
        radio: 250,
        formato: 'numérico',
        orientación: 'radial',
        fuente: 'Space Mono',
        tamaño: 22,
        peso: 400,
        color: '#60e4cc',
      }).id;
      const xOut = api.addNode(12, 320, -100, {
        rotación: 0,
        pivote: 'Centro del lienzo',
      }).id;
      const xIn = api.addNode(12, 320, 100, {
        rotación: 0,
        pivote: 'Centro del lienzo',
      }).id;
      const merge = api.addNode(21, 640, 0, { orden: 'A sobre B' }).id;
      api.connect(outer, xOut, 0);
      api.connect(inner, xIn, 0);
      api.connect(xOut, merge, 0);
      api.connect(xIn, merge, 1);
      api.setKey(xOut, 'rotación', 0, 0, 'lineal');
      api.setKey(xOut, 'rotación', 10, 180, 'lineal');
      api.setKey(xIn, 'rotación', 0, 0, 'lineal');
      api.setKey(xIn, 'rotación', 10, -360, 'lineal');
      return merge;
    },
  },
  {
    title: 'Brújula radial en radianes',
    category: 'Geometría vectorial',
    canvas: makeCanvas(110),
    bg: { colorFondo: '#f4f0e8', textura: 'Cuadrícula', opacidadTextura: 0.08 },
    build(api) {
      const dial = api.addNode(2, 0, 0, {
        inicioGrados: 0,
        finGrados: 360,
        pasoGrados: 20,
        radio: 320,
        formato: 'radianes',
        orientación: 'radial',
        fuente: 'Space Mono',
        tamaño: 22,
        peso: 700,
        color: '#111111',
      }).id;
      const wave = api.addNode(13, 320, 0, {
        objetivo: 'Opacidad',
        forma: 'Seno',
        amplitud: 0.95,
        frecuencia: 1.5,
        velocidad: 6.0,
        variableEje: 'theta',
      }).id;
      const xform = api.addNode(12, 560, 0, {
        rotación: 0,
        pivote: 'Centro del lienzo',
      }).id;
      const color = api.addNode(19, 820, 0, {
        modo: 'Gradiente radial',
        paradas: ['#b91c1c', '#111111'],
      }).id;
      api.connect(dial, wave, 0);
      api.connect(wave, xform, 0);
      api.connect(xform, color, 0);
      api.setKey(xform, 'rotación', 0, 0, 'lineal');
      api.setKey(xform, 'rotación', 10, 360, 'lineal');
      return color;
    },
  },
  {
    title: 'Regla angular alfabética',
    category: 'Geometría vectorial',
    canvas: makeCanvas(111),
    bg: { colorFondo: '#141414' },
    build(api) {
      const dial = api.addNode(2, 0, 0, {
        inicioGrados: 0,
        finGrados: 360,
        pasoGrados: 30,
        radio: 230,
        formato: 'alfabético',
        orientación: 'horizontal',
        fuente: 'Inter',
        tamaño: 28,
        peso: 800,
        color: '#f5f5f4',
      }).id;
      const clone = api.addNode(15, 320, 0, {
        copias: 4,
        distribución: 'Circular',
        dx: 120,
        dy: 0,
        dRot: 15,
        dEscala: -0.08,
        dOpacidad: -0.18,
      }).id;
      const xform = api.addNode(12, 640, 0, {
        rotación: 0,
        pivote: 'Centro del lienzo',
      }).id;
      api.connect(dial, clone, 0);
      api.connect(clone, xform, 0);
      api.setKey(xform, 'rotación', 0, 0, 'lineal');
      api.setKey(xform, 'rotación', 10, -360, 'lineal');
      return xform;
    },
  },
  {
    title: 'Corona de anillos polares',
    category: 'Geometría vectorial',
    canvas: makeCanvas(112),
    bg: { colorFondo: '#f2f0eb' },
    build(api) {
      const rings = api.addNode(9, 0, 0, {
        anillos: [
          {
            texto: 'SISTEMA VECTORIAL DE PRECISIÓN • ',
            radio: 380,
            ánguloInicio: -90,
            invertirLectura: false,
            tamaño: 22,
            peso: 700,
            tracking: 2,
          },
          {
            texto: 'COORDENADAS POLARES ACTIVAS • ',
            radio: 310,
            ánguloInicio: 0,
            invertirLectura: false,
            tamaño: 20,
            peso: 600,
            tracking: 1,
          },
          {
            texto: 'CALIBRACIÓN ANGULAR 360° • ',
            radio: 240,
            ánguloInicio: 120,
            invertirLectura: true,
            tamaño: 18,
            peso: 500,
            tracking: 1,
          },
          {
            texto: 'CINETIKA CORE • ',
            radio: 170,
            ánguloInicio: -30,
            invertirLectura: false,
            tamaño: 18,
            peso: 800,
            tracking: 2,
          },
        ],
        centroX: 0.5,
        centroY: 0.5,
        rotaciónGlobal: 0,
        fuente: 'Archivo',
        color: '#111111',
      }).id;
      api.setKey(rings, 'rotaciónGlobal', 0, 0, 'lineal');
      api.setKey(rings, 'rotaciónGlobal', 10, 360, 'lineal');
      return rings;
    },
  },
  {
    title: 'Anillos polares con inversión',
    category: 'Geometría vectorial',
    canvas: makeCanvas(113),
    bg: { colorFondo: '#0d1117' },
    build(api) {
      const rings = api.addNode(9, 0, 0, {
        anillos: [
          {
            texto: 'ÓRBITA EXTERNA • LECTURA DIRECTA • ',
            radio: 360,
            ánguloInicio: -45,
            invertirLectura: false,
            tamaño: 24,
            peso: 700,
            tracking: 1,
          },
          {
            texto: 'ÓRBITA MEDIA • LECTURA INVERSA • ',
            radio: 260,
            ánguloInicio: 90,
            invertirLectura: true,
            tamaño: 22,
            peso: 600,
            tracking: 2,
          },
          {
            texto: 'NÚCLEO RADIAL • ',
            radio: 160,
            ánguloInicio: 180,
            invertirLectura: false,
            tamaño: 20,
            peso: 700,
            tracking: 2,
          },
        ],
        centroX: 0.5,
        centroY: 0.5,
        rotaciónGlobal: 0,
        fuente: 'Space Mono',
        color: '#e6edf3',
      }).id;
      const wave = api.addNode(13, 320, 0, {
        objetivo: 'Escala',
        forma: 'Seno',
        amplitud: 0.35,
        frecuencia: 0.015,
        velocidad: 3.5,
        variableEje: 'r',
      }).id;
      api.connect(rings, wave, 0);
      api.setKey(rings, 'rotaciónGlobal', 0, 0, 'lineal');
      api.setKey(rings, 'rotaciónGlobal', 10, -180, 'lineal');
      return wave;
    },
  },
  {
    title: 'Lissajous armónico 3:4',
    category: 'Geometría vectorial',
    canvas: makeCanvas(114),
    bg: { colorFondo: '#111114' },
    build(api) {
      const txt = api.addNode(0, 0, -100, {
        texto: 'LISSAJOUS 3:4 • ',
        repetir: true,
        copias: 4,
        fuente: 'Inter',
        tamaño: 24,
        peso: 700,
        color: '#ffffff',
      }).id;
      const shape = api.addNode(5, 0, 100, {
        primitiva: 'Lissajous',
        radio: 370,
        paramA: 3,
        paramB: 4,
        resolución: 512,
      }).id;
      const onPath = api.addNode(8, 320, 0, {
        alinearTangente: true,
        bucle: true,
      }).id;
      const xform = api.addNode(12, 560, 0, {
        rotación: 0,
        pivote: 'Centro del lienzo',
      }).id;
      const color = api.addNode(19, 820, 0, {
        modo: 'Por índice u',
        paradas: ['#22d3ee', '#a78bfa', '#fb7185'],
      }).id;
      api.connect(txt, onPath, 0);
      api.connect(shape, onPath, 1);
      api.connect(onPath, xform, 0);
      api.connect(xform, color, 0);
      api.setKey(onPath, 'inicioPorc', 0, 0, 'lineal');
      api.setKey(onPath, 'inicioPorc', 2.5, 100, 'lineal');
      api.setKey(onPath, 'inicioPorc', 10, 400, 'lineal');
      api.setKey(xform, 'rotación', 0, 0, 'lineal');
      api.setKey(xform, 'rotación', 10, 180, 'lineal');
      return color;
    },
  },
  {
    title: 'Estrella poligonal pulsante',
    category: 'Geometría vectorial',
    canvas: makeCanvas(115),
    bg: { colorFondo: '#f7f3eb' },
    build(api) {
      const txt = api.addNode(0, 0, -100, {
        texto: '★ VÉRTICE ',
        repetir: true,
        copias: 6,
        fuente: 'Archivo',
        tamaño: 22,
        peso: 800,
        color: '#111111',
      }).id;
      const star = api.addNode(5, 0, 100, {
        primitiva: 'Estrella',
        radio: 340,
        lados: 7,
        resolución: 384,
      }).id;
      const onPath = api.addNode(8, 320, 0, {
        alinearTangente: true,
        bucle: true,
      }).id;
      const xform = api.addNode(12, 640, 0, {
        escalaX: 1,
        escalaY: 1,
        rotación: 0,
        pivote: 'Centro del lienzo',
      }).id;
      const lfo = api.addNode(27, 320, 220, {
        forma: 'Seno',
        modoFrecuencia: 'Hz',
        frecuencia: 0.7,
        amplitud: 1,
      }).id;
      api.connect(txt, onPath, 0);
      api.connect(star, onPath, 1);
      api.connect(onPath, xform, 0);
      api.mapParam(lfo, xform, 'escalaX', {
        amount: 0.22,
        offset: 1,
        mode: 'set',
      });
      api.mapParam(lfo, xform, 'escalaY', {
        amount: 0.22,
        offset: 1,
        mode: 'set',
      });
      api.setKey(xform, 'rotación', 0, 0, 'lineal');
      api.setKey(xform, 'rotación', 10, 180, 'lineal');
      return xform;
    },
  },
  {
    title: 'Superelipse de Lamé',
    category: 'Geometría vectorial',
    canvas: makeCanvas(116),
    bg: { colorFondo: '#101418' },
    build(api) {
      const txt = api.addNode(0, 0, -120, {
        texto: 'CURVA DE LAMÉ • ',
        repetir: true,
        copias: 4,
        fuente: 'Space Mono',
        tamaño: 24,
        peso: 700,
        color: '#e2e8f0',
      }).id;
      const shape = api.addNode(5, 0, 80, {
        primitiva: 'Superelipse',
        radio: 350,
        paramA: 4,
        paramB: 4,
        resolución: 384,
      }).id;
      const warp = api.addNode(39, 280, 80, {
        modo: 'Onda',
        amplitud: 55,
        frecuencia: 0.035,
        velocidad: 5.0,
      }).id;
      const onPath = api.addNode(8, 560, 0, {
        alinearTangente: true,
        bucle: true,
      }).id;
      const xform = api.addNode(12, 820, 0, {
        rotación: 0,
        pivote: 'Centro del lienzo',
      }).id;
      api.connect(shape, warp, 0);
      api.connect(txt, onPath, 0);
      api.connect(warp, onPath, 1);
      api.connect(onPath, xform, 0);
      api.setKey(onPath, 'inicioPorc', 0, 0, 'lineal');
      api.setKey(onPath, 'inicioPorc', 2, 100, 'lineal');
      api.setKey(onPath, 'inicioPorc', 10, 500, 'lineal');
      api.setKey(xform, 'rotación', 0, 0, 'lineal');
      api.setKey(xform, 'rotación', 10, 180, 'lineal');
      return xform;
    },
  },
  {
    title: 'Lazo infinito en ocho',
    category: 'Geometría vectorial',
    canvas: makeCanvas(117),
    bg: { colorFondo: '#090b0f' },
    build(api) {
      const txt = api.addNode(0, 0, -80, {
        texto: 'LEMNISCATA ∞ CONTINUA • ',
        repetir: true,
        copias: 3,
        fuente: 'Inter',
        tamaño: 26,
        peso: 700,
        color: '#f8fafc',
      }).id;
      const shape = api.addNode(5, 0, 100, {
        primitiva: 'Infinito',
        radio: 410,
        resolución: 384,
      }).id;
      const onPath = api.addNode(8, 320, 0, {
        alinearTangente: true,
        bucle: true,
      }).id;
      const echo = api.addNode(41, 640, 0, {
        copias: 5,
        pasoPx: 12,
        ángulo: 90,
        escalaPaso: -0.02,
        opacidadInicio: 0.7,
        opacidadFin: 0.08,
        colorFinal: '#60e4cc',
      }).id;
      const xform = api.addNode(12, 900, 0, {
        rotación: 0,
        pivote: 'Centro del lienzo',
      }).id;
      api.connect(txt, onPath, 0);
      api.connect(shape, onPath, 1);
      api.connect(onPath, echo, 0);
      api.connect(echo, xform, 0);
      api.setKey(onPath, 'inicioPorc', 0, 0, 'lineal');
      api.setKey(onPath, 'inicioPorc', 2, 100, 'lineal');
      api.setKey(onPath, 'inicioPorc', 10, 500, 'lineal');
      api.setKey(xform, 'rotación', 0, 0, 'lineal');
      api.setKey(xform, 'rotación', 10, 180, 'lineal');
      return xform;
    },
  },
  {
    title: 'Silueta vectorial de ave',
    category: 'Geometría vectorial',
    canvas: makeCanvas(118),
    bg: {
      colorFondo: '#f4f1ea',
      textura: 'Papel algodón',
      opacidadTextura: 0.06,
    },
    build(api) {
      const txt = api.addNode(0, 0, -100, {
        texto: 'VUELO • CONTORNO • ',
        repetir: true,
        copias: 4,
        fuente: 'Inter',
        tamaño: 22,
        peso: 700,
        color: '#111111',
      }).id;
      const bird = api.addNode(5, 0, 100, {
        primitiva: 'Ave',
        radio: 360,
        resolución: 384,
      }).id;
      const warp = api.addNode(39, 280, 100, {
        modo: 'Ruido',
        amplitud: 48,
        frecuencia: 0.025,
        velocidad: 5.0,
      }).id;
      const onPath = api.addNode(8, 560, 0, {
        alinearTangente: true,
        bucle: true,
      }).id;
      const xform = api.addNode(12, 820, 0, {
        rotación: 0,
        pivote: 'Centro del lienzo',
      }).id;
      const color = api.addNode(19, 1060, 0, {
        modo: 'Por índice u',
        paradas: ['#0f766e', '#111827'],
      }).id;
      api.connect(bird, warp, 0);
      api.connect(txt, onPath, 0);
      api.connect(warp, onPath, 1);
      api.connect(onPath, xform, 0);
      api.connect(xform, color, 0);
      api.setKey(onPath, 'inicioPorc', 0, 0, 'lineal');
      api.setKey(onPath, 'inicioPorc', 2, 100, 'lineal');
      api.setKey(onPath, 'inicioPorc', 10, 500, 'lineal');
      api.setKey(xform, 'rotación', 0, 0, 'lineal');
      api.setKey(xform, 'rotación', 10, 120, 'lineal');
      return color;
    },
  },
  {
    title: 'Isolíneas de campo Simplex',
    category: 'Geometría vectorial',
    canvas: makeCanvas(119),
    bg: { colorFondo: '#0e1116' },
    build(api) {
      const txt = api.addNode(0, 0, -120, {
        texto: 'COTA TOPOGRÁFICA • ',
        repetir: true,
        copias: 4,
        fuente: 'Space Mono',
        tamaño: 18,
        peso: 700,
        color: '#f1f5f9',
      }).id;
      const field = api.addNode(4, 0, 80, {
        algoritmo: 'Simplex',
        escalaX: 2.2,
        escalaY: 2.2,
        octavas: 2,
        velocidad: 0.45,
        semilla: 19,
      }).id;
      const contour = api.addNode(10, 280, 80, {
        umbral: 0.5,
        modo: 'Isolíneas',
        niveles: 4,
        simplificación: 3,
        longitudMínima: 60,
      }).id;
      const onPath = api.addNode(8, 560, 0, {
        alinearTangente: true,
        bucle: true,
      }).id;
      api.connect(field, contour, 0);
      api.connect(txt, onPath, 0);
      api.connect(contour, onPath, 1);
      return onPath;
    },
  },
  {
    title: 'Contorno de anillos dinámicos',
    category: 'Geometría vectorial',
    canvas: makeCanvas(120),
    bg: { colorFondo: '#f5f2eb' },
    build(api) {
      const txt = api.addNode(0, 0, -120, {
        texto: 'ISOCURVA • ',
        repetir: true,
        copias: 5,
        fuente: 'Archivo',
        tamaño: 20,
        peso: 700,
        color: '#111111',
      }).id;
      const field = api.addNode(4, 0, 80, {
        algoritmo: 'Anillos',
        escalaX: 2.5,
        escalaY: 2.5,
        velocidad: 0.8,
        semilla: 21,
      }).id;
      const contour = api.addNode(10, 280, 80, {
        umbral: 0.55,
        modo: 'Todos',
        niveles: 3,
        simplificación: 2.5,
        longitudMínima: 55,
      }).id;
      const onPath = api.addNode(8, 560, 0, {
        alinearTangente: true,
        bucle: true,
      }).id;
      const color = api.addNode(19, 820, 0, {
        modo: 'Gradiente radial',
        paradas: ['#dc2626', '#111111'],
      }).id;
      api.connect(field, contour, 0);
      api.connect(txt, onPath, 0);
      api.connect(contour, onPath, 1);
      api.connect(onPath, color, 0);
      return color;
    },
  },
  {
    title: 'Torsión de trazo cerrado',
    category: 'Geometría vectorial',
    canvas: makeCanvas(121),
    bg: { colorFondo: '#13151a' },
    build(api) {
      const txt = api.addNode(0, 0, -120, {
        texto: 'HEXÁGONO TORSIONADO • ',
        repetir: true,
        copias: 3,
        fuente: 'Inter',
        tamaño: 24,
        peso: 700,
        color: '#e5e7eb',
      }).id;
      const poly = api.addNode(5, 0, 80, {
        primitiva: 'Polígono',
        radio: 330,
        lados: 6,
        resolución: 320,
      }).id;
      const warp = api.addNode(39, 280, 80, {
        modo: 'Torsión',
        amplitud: 55,
        frecuencia: 0.025,
        velocidad: 2.4,
      }).id;
      const onPath = api.addNode(8, 560, 0, {
        alinearTangente: true,
        bucle: true,
      }).id;
      const wave = api.addNode(13, 820, 0, {
        objetivo: 'Rotación',
        forma: 'Seno',
        amplitud: 25,
        frecuencia: 0.35,
        velocidad: 3,
      }).id;
      api.connect(poly, warp, 0);
      api.connect(txt, onPath, 0);
      api.connect(warp, onPath, 1);
      api.connect(onPath, wave, 0);
      return wave;
    },
  },
  {
    title: 'Morfología círculo a estrella',
    category: 'Geometría vectorial',
    canvas: makeCanvas(122),
    bg: { colorFondo: '#f4f2ec' },
    build(api) {
      const txt = api.addNode(0, 0, -160, {
        texto: 'TRANSICIÓN MORFOLÓGICA • ',
        repetir: true,
        copias: 3,
        fuente: 'Archivo',
        tamaño: 24,
        peso: 700,
        color: '#111111',
      }).id;
      const cA = api.addNode(5, 0, 0, {
        primitiva: 'Círculo',
        radio: 320,
        resolución: 256,
      }).id;
      const cB = api.addNode(5, 0, 180, {
        primitiva: 'Estrella',
        radio: 360,
        lados: 5,
        resolución: 256,
      }).id;
      const morph = api.addNode(40, 300, 90, {
        progreso: 0.5,
        cerrar: true,
        muestras: 256,
      }).id;
      const lfo = api.addNode(27, 0, 340, {
        forma: 'Seno',
        modoFrecuencia: 'Hz',
        frecuencia: 0.45,
        amplitud: 1,
      }).id;
      const onPath = api.addNode(8, 600, 0, {
        alinearTangente: true,
        bucle: true,
      }).id;
      api.connect(cA, morph, 0);
      api.connect(cB, morph, 1);
      api.mapParam(lfo, morph, 'progreso', {
        amount: 0.5,
        offset: 0.5,
        mode: 'set',
      });
      api.connect(txt, onPath, 0);
      api.connect(morph, onPath, 1);
      return onPath;
    },
  },
  {
    title: 'Morfología Lissajous a infinito',
    category: 'Geometría vectorial',
    canvas: makeCanvas(123),
    bg: { colorFondo: '#0c1017' },
    build(api) {
      const txt = api.addNode(0, 0, -160, {
        texto: 'INTERPOLACIÓN • ',
        repetir: true,
        copias: 4,
        fuente: 'Space Mono',
        tamaño: 22,
        peso: 700,
        color: '#f8fafc',
      }).id;
      const pA = api.addNode(5, 0, 0, {
        primitiva: 'Lissajous',
        radio: 340,
        paramA: 2,
        paramB: 3,
        resolución: 256,
      }).id;
      const pB = api.addNode(5, 0, 180, {
        primitiva: 'Infinito',
        radio: 380,
        resolución: 256,
      }).id;
      const morph = api.addNode(40, 300, 90, {
        progreso: 0,
        cerrar: true,
        muestras: 256,
      }).id;
      const onPath = api.addNode(8, 600, 0, {
        alinearTangente: true,
        bucle: true,
      }).id;
      const color = api.addNode(19, 860, 0, {
        modo: 'Por índice u',
        paradas: ['#38bdf8', '#c084fc'],
      }).id;
      api.connect(pA, morph, 0);
      api.connect(pB, morph, 1);
      api.connect(txt, onPath, 0);
      api.connect(morph, onPath, 1);
      api.connect(onPath, color, 0);
      api.setKey(morph, 'progreso', 0, 0, 'lineal');
      api.setKey(morph, 'progreso', 1.2, 1, 'lineal');
      api.setKey(morph, 'progreso', 2.4, 0, 'lineal');
      api.setKey(morph, 'progreso', 5, 1, 'lineal');
      api.setKey(morph, 'progreso', 10, 0, 'lineal');
      api.setKey(onPath, 'inicioPorc', 0, 0, 'lineal');
      api.setKey(onPath, 'inicioPorc', 2, 100, 'lineal');
      api.setKey(onPath, 'inicioPorc', 10, 500, 'lineal');
      return color;
    },
  },
  {
    title: 'Relleno tipográfico de forma',
    category: 'Geometría vectorial',
    canvas: makeCanvas(124),
    bg: { colorFondo: '#f4f0e7' },
    build(api) {
      const matrix = api.addNode(1, 0, -100, {
        texto: 'FORMA ',
        filas: 18,
        columnas: 20,
        tracking: 2,
        interlineado: 36,
        fuente: 'Archivo',
        tamaño: 22,
        peso: 700,
        color: '#111111',
      }).id;
      const shape = api.addNode(5, 0, 100, {
        primitiva: 'Mariposa',
        radio: 390,
        resolución: 256,
      }).id;
      const raster = api.addNode(38, 280, 100, {
        colorRelleno: '#111111',
        rellenar: true,
        cerrar: true,
        suavizadoBorde: 6,
      }).id;
      const fill = api.addNode(11, 560, 0, {
        modo: 'Rellenar forma',
        umbral: 0.4,
        escalaMin: 0.5,
        escalaMax: 1.35,
        granularidad: 'Carácter',
      }).id;
      const lfo = api.addNode(27, 280, 260, {
        forma: 'Seno',
        modoFrecuencia: 'Hz',
        frecuencia: 0.65,
        amplitud: 1,
      }).id;
      api.connect(shape, raster, 0);
      api.connect(matrix, fill, 0);
      api.connect(raster, fill, 1);
      api.mapParam(lfo, fill, 'escalaMax', {
        amount: 0.4,
        offset: 1.35,
        mode: 'set',
      });
      return fill;
    },
  },
];

// --- Categoría 2: Grillas y sistemas (24) ---
const gridDemos = [
  {
    title: 'Grilla suiza de pulso vertical',
    category: 'Grillas y sistemas',
    canvas: makeCanvas(201),
    bg: { colorFondo: '#f4f3ef' },
    build(api) {
      const m = api.addNode(1, 0, 0, {
        texto: 'SISTEMA ',
        filas: 12,
        columnas: 14,
        tracking: 4,
        interlineado: 64,
        fuente: 'Inter',
        tamaño: 32,
        peso: 700,
        color: '#111111',
      }).id;
      const wave = api.addNode(13, 320, 0, {
        objetivo: 'Posición Y',
        forma: 'Seno',
        amplitud: 28,
        frecuencia: 0.45,
        velocidad: 3.2,
        variableEje: 'col',
      }).id;
      api.connect(m, wave, 0);
      return wave;
    },
  },
  {
    title: 'Tracking elástico por fila',
    category: 'Grillas y sistemas',
    canvas: makeCanvas(202),
    bg: { colorFondo: '#111111' },
    build(api) {
      const m = api.addNode(1, 0, 0, {
        texto: 'RETÍCULA ',
        filas: 10,
        columnas: 10,
        tracking: 2,
        interlineado: 78,
        fuente: 'Archivo',
        tamaño: 36,
        peso: 800,
        color: '#f5f5f4',
      }).id;
      const wave = api.addNode(13, 320, 0, {
        objetivo: 'Tracking por fila',
        forma: 'Coseno',
        amplitud: 18,
        frecuencia: 0.55,
        velocidad: 2.8,
        variableEje: 'row',
      }).id;
      api.connect(m, wave, 0);
      return wave;
    },
  },
  {
    title: 'Onda triangular en matriz',
    category: 'Grillas y sistemas',
    canvas: makeCanvas(203),
    bg: {
      colorFondo: '#f5f2eb',
      textura: 'Papel algodón',
      opacidadTextura: 0.07,
    },
    build(api) {
      const m = api.addNode(1, 0, 0, {
        texto: 'MODULO ',
        filas: 11,
        columnas: 12,
        tracking: 3,
        interlineado: 72,
        fuente: 'Space Mono',
        tamaño: 30,
        peso: 700,
        color: '#1b1917',
      }).id;
      const wave = api.addNode(13, 320, 0, {
        objetivo: 'Rotación',
        forma: 'Triángulo',
        amplitud: 38,
        frecuencia: 0.2,
        velocidad: 3.0,
        variableEje: 'i',
      }).id;
      api.connect(m, wave, 0);
      return wave;
    },
  },
  {
    title: 'Barrido de escala en sierra',
    category: 'Grillas y sistemas',
    canvas: makeCanvas(204),
    bg: { colorFondo: '#0e1116' },
    build(api) {
      const m = api.addNode(1, 0, 0, {
        texto: '■ ',
        filas: 14,
        columnas: 12,
        tracking: 16,
        interlineado: 64,
        fuente: 'Inter',
        tamaño: 34,
        peso: 700,
        color: '#60e4cc',
      }).id;
      const wave = api.addNode(13, 320, 0, {
        objetivo: 'Escala',
        forma: 'Sierra',
        amplitud: 0.55,
        frecuencia: 0.012,
        velocidad: 2.5,
        variableEje: 'r',
      }).id;
      api.connect(m, wave, 0);
      return wave;
    },
  },
  {
    title: 'Modulación de opacidad angular',
    category: 'Grillas y sistemas',
    canvas: makeCanvas(205),
    bg: { colorFondo: '#f2f1ed' },
    build(api) {
      const m = api.addNode(1, 0, 0, {
        texto: 'ORDEN ',
        filas: 13,
        columnas: 12,
        tracking: 4,
        interlineado: 68,
        fuente: 'Archivo',
        tamaño: 32,
        peso: 800,
        color: '#1d4ed8',
      }).id;
      const wave = api.addNode(13, 320, 0, {
        objetivo: 'Opacidad',
        forma: 'Seno',
        amplitud: 0.95,
        frecuencia: 2.0,
        velocidad: 6.0,
        variableEje: 'theta',
      }).id;
      const xform = api.addNode(12, 600, 0, {
        rotación: 0,
        pivote: 'Centro del lienzo',
      }).id;
      api.connect(m, wave, 0);
      api.connect(wave, xform, 0);
      api.setKey(xform, 'rotación', 0, 0, 'lineal');
      api.setKey(xform, 'rotación', 10, 180, 'lineal');
      return xform;
    },
  },
  {
    title: 'Desfase rítmico de renglones',
    category: 'Grillas y sistemas',
    canvas: makeCanvas(206),
    bg: { colorFondo: '#141312' },
    build(api) {
      const m = api.addNode(1, 0, 0, {
        texto: 'DESFASE LINEAL • ',
        filas: 10,
        columnas: 18,
        alineación: 'izquierda',
        desfaseFila: 24,
        tracking: 2,
        interlineado: 82,
        fuente: 'Inter',
        tamaño: 38,
        peso: 700,
        color: '#f8fafc',
      }).id;
      const lfo = api.addNode(27, 0, 200, {
        forma: 'Seno',
        modoFrecuencia: 'Hz',
        frecuencia: 0.45,
        amplitud: 1,
      }).id;
      const color = api.addNode(19, 320, 0, {
        modo: 'Por fila',
        paradas: ['#f8fafc', '#fb923c'],
      }).id;
      api.mapParam(lfo, m, 'desfaseFila', {
        amount: 90,
        offset: 0,
        mode: 'set',
      });
      api.connect(m, color, 0);
      return color;
    },
  },
  {
    title: 'Clonación lineal en cascada',
    category: 'Grillas y sistemas',
    canvas: makeCanvas(207),
    bg: { colorFondo: '#f4f2ec' },
    build(api) {
      const txt = api.addNode(0, 0, 0, {
        texto: 'CASCADA',
        fuente: 'Archivo',
        tamaño: 92,
        peso: 900,
        color: '#111111',
        mayúsculas: true,
      }).id;
      const clone = api.addNode(15, 320, 0, {
        copias: 7,
        distribución: 'Lineal',
        dx: 0,
        dy: 48,
        dEscala: -0.06,
        dOpacidad: -0.11,
      }).id;
      const lfo = api.addNode(27, 0, 200, {
        forma: 'Seno',
        modoFrecuencia: 'Hz',
        frecuencia: 0.5,
        amplitud: 1,
      }).id;
      api.connect(txt, clone, 0);
      api.mapParam(lfo, clone, 'dy', { amount: 34, offset: 48, mode: 'set' });
      return clone;
    },
  },
  {
    title: 'Clonación circular de módulo',
    category: 'Grillas y sistemas',
    canvas: makeCanvas(208),
    bg: { colorFondo: '#0d0f13' },
    build(api) {
      const txt = api.addNode(0, 0, 0, {
        texto: 'EJE',
        fuente: 'Space Mono',
        tamaño: 44,
        peso: 700,
        color: '#f8fafc',
      }).id;
      const clone = api.addNode(15, 320, 0, {
        copias: 10,
        distribución: 'Circular',
        dx: 220,
        dy: 0,
        dRot: 36,
      }).id;
      const xform = api.addNode(12, 640, 0, {
        rotación: 0,
        pivote: 'Centro del lienzo',
      }).id;
      api.connect(txt, clone, 0);
      api.connect(clone, xform, 0);
      api.setKey(xform, 'rotación', 0, 0, 'lineal');
      api.setKey(xform, 'rotación', 10, 360, 'lineal');
      return xform;
    },
  },
  {
    title: 'Matriz de clones en grilla',
    category: 'Grillas y sistemas',
    canvas: makeCanvas(209),
    bg: { colorFondo: '#faf7f0' },
    build(api) {
      const txt = api.addNode(0, 0, 0, {
        texto: 'M3',
        fuente: 'Archivo',
        tamaño: 54,
        peso: 800,
        color: '#111111',
      }).id;
      const clone = api.addNode(15, 320, 0, {
        copias: 9,
        distribución: 'Grilla',
        dx: 160,
        dy: 160,
      }).id;
      const wave = api.addNode(13, 640, 0, {
        objetivo: 'Rotación',
        forma: 'Seno',
        amplitud: 32,
        frecuencia: 0.4,
        velocidad: 3.2,
      }).id;
      api.connect(txt, clone, 0);
      api.connect(clone, wave, 0);
      return wave;
    },
  },
  {
    title: 'Clonación espiral de glifos',
    category: 'Grillas y sistemas',
    canvas: makeCanvas(210),
    bg: { colorFondo: '#0e1116' },
    build(api) {
      const txt = api.addNode(0, 0, 0, {
        texto: 'NÚCLEO',
        fuente: 'Inter',
        tamaño: 38,
        peso: 700,
        color: '#38bdf8',
      }).id;
      const clone = api.addNode(15, 320, 0, {
        copias: 12,
        distribución: 'Espiral',
        dx: 32,
        dy: 32,
        dRot: 28,
        dEscala: -0.04,
        dOpacidad: -0.06,
      }).id;
      const xform = api.addNode(12, 640, 0, {
        rotación: 0,
        pivote: 'Centro del lienzo',
      }).id;
      api.connect(txt, clone, 0);
      api.connect(clone, xform, 0);
      api.setKey(clone, 'dRot', 0, 12, 'lineal');
      api.setKey(clone, 'dRot', 1.2, 64, 'lineal');
      api.setKey(clone, 'dRot', 2.4, 12, 'lineal');
      api.setKey(clone, 'dRot', 5, 64, 'lineal');
      api.setKey(clone, 'dRot', 10, 12, 'lineal');
      api.setKey(xform, 'rotación', 0, 0, 'lineal');
      api.setKey(xform, 'rotación', 10, 360, 'lineal');
      return xform;
    },
  },
  {
    title: 'Simetría axial espejo X',
    category: 'Grillas y sistemas',
    canvas: makeCanvas(211),
    bg: { colorFondo: '#f4f1ea' },
    build(api) {
      const m = api.addNode(1, 0, 0, {
        texto: 'AXIAL ',
        filas: 10,
        columnas: 8,
        tracking: 4,
        interlineado: 74,
        fuente: 'Archivo',
        tamaño: 34,
        peso: 800,
        color: '#111111',
      }).id;
      const wave = api.addNode(13, 320, 0, {
        objetivo: 'Posición X',
        forma: 'Seno',
        amplitud: 34,
        frecuencia: 0.5,
        velocidad: 3.0,
        variableEje: 'row',
      }).id;
      const sym = api.addNode(14, 640, 0, {
        modo: 'Espejo X',
        ejeX: 0.5,
        espejarGlifos: true,
      }).id;
      api.connect(m, wave, 0);
      api.connect(wave, sym, 0);
      return sym;
    },
  },
  {
    title: 'Simetría espejo Y reflejada',
    category: 'Grillas y sistemas',
    canvas: makeCanvas(212),
    bg: { colorFondo: '#101214' },
    build(api) {
      const txt = api.addNode(0, 0, 0, {
        texto: 'REFLEJO',
        fuente: 'Archivo',
        tamaño: 112,
        peso: 900,
        color: '#f8fafc',
        mayúsculas: true,
      }).id;
      const wave = api.addNode(13, 320, 0, {
        objetivo: 'Posición Y',
        forma: 'Coseno',
        amplitud: 45,
        frecuencia: 0.45,
        velocidad: 3.2,
      }).id;
      const sym = api.addNode(14, 640, 0, {
        modo: 'Espejo Y',
        ejeY: 0.5,
        espejarGlifos: true,
      }).id;
      api.connect(txt, wave, 0);
      api.connect(wave, sym, 0);
      return sym;
    },
  },
  {
    title: 'Cuadrante cuádruple XY',
    category: 'Grillas y sistemas',
    canvas: makeCanvas(213),
    bg: { colorFondo: '#f7f4ee' },
    build(api) {
      const txt = api.addNode(0, 0, 0, {
        texto: 'SIGNO',
        fuente: 'Inter',
        tamaño: 64,
        peso: 800,
        color: '#111111',
      }).id;
      const xform = api.addNode(12, 320, 0, {
        tx: -160,
        ty: -160,
        rotación: 0,
        pivote: 'Centro de límites',
      }).id;
      const sym = api.addNode(14, 640, 0, {
        modo: 'Cuádruple XY',
        ejeX: 0.5,
        ejeY: 0.5,
        espejarGlifos: true,
      }).id;
      api.connect(txt, xform, 0);
      api.connect(xform, sym, 0);
      api.setKey(xform, 'rotación', 0, 0, 'lineal');
      api.setKey(xform, 'rotación', 10, 360, 'lineal');
      return sym;
    },
  },
  {
    title: 'Grilla con simetría hexagonal',
    category: 'Grillas y sistemas',
    canvas: makeCanvas(214),
    bg: { colorFondo: '#0b0d12' },
    build(api) {
      const txt = api.addNode(0, 0, 0, {
        texto: 'RADIO',
        fuente: 'Space Mono',
        tamaño: 42,
        peso: 700,
        color: '#f8fafc',
      }).id;
      const xform = api.addNode(12, 300, 0, {
        tx: 160,
        ty: 0,
        rotación: 0,
        pivote: 'Centro de límites',
      }).id;
      const sym = api.addNode(14, 580, 0, {
        modo: 'Radial',
        segmentos: 6,
        ejeX: 0.5,
        ejeY: 0.5,
        espejarGlifos: true,
      }).id;
      const color = api.addNode(19, 840, 0, {
        modo: 'Gradiente radial',
        paradas: ['#60e4cc', '#3b82f6'],
      }).id;
      api.connect(txt, xform, 0);
      api.connect(xform, sym, 0);
      api.connect(sym, color, 0);
      api.setKey(xform, 'rotación', 0, 0, 'lineal');
      api.setKey(xform, 'rotación', 10, 360, 'lineal');
      return color;
    },
  },
  {
    title: 'Máscara booleana por umbral',
    category: 'Grillas y sistemas',
    canvas: makeCanvas(215),
    bg: { colorFondo: '#f4f1ea' },
    build(api) {
      const m = api.addNode(1, 0, -100, {
        texto: 'MÁSCARA ',
        filas: 16,
        columnas: 16,
        tracking: 2,
        interlineado: 50,
        fuente: 'Archivo',
        tamaño: 26,
        peso: 800,
        color: '#111111',
      }).id;
      const field = api.addNode(4, 0, 100, {
        algoritmo: 'Ondas seno',
        escalaX: 3.0,
        escalaY: 3.0,
        velocidad: 0.9,
      }).id;
      const mask = api.addNode(23, 320, 0, {
        operador: 'UMBRAL >',
        umbralMin: 0.45,
        granularidad: 'Carácter',
        acciónOcultar: 'Escala 0',
      }).id;
      api.connect(m, mask, 0);
      api.connect(field, mask, 1);
      return mask;
    },
  },
  {
    title: 'Recorte XOR de campos lógicos',
    category: 'Grillas y sistemas',
    canvas: makeCanvas(216),
    bg: { colorFondo: '#111216' },
    build(api) {
      const m = api.addNode(1, 0, -160, {
        texto: 'XOR ',
        filas: 16,
        columnas: 18,
        tracking: 6,
        interlineado: 52,
        fuente: 'Space Mono',
        tamaño: 24,
        peso: 700,
        color: '#f8fafc',
      }).id;
      const fA = api.addNode(4, 0, 20, {
        algoritmo: 'Anillos',
        escalaX: 2.5,
        escalaY: 2.5,
        velocidad: 0.7,
      }).id;
      const fB = api.addNode(4, 0, 180, {
        algoritmo: 'Gradiente lineal',
        escalaX: 2,
        escalaY: 2,
        velocidad: 0.5,
      }).id;
      const logic = api.addNode(24, 300, 100, {
        operación: 'DIFF (XOR)',
        recortar01: true,
      }).id;
      const mask = api.addNode(23, 600, 0, {
        operador: 'UMBRAL >',
        umbralMin: 0.4,
        acciónOcultar: 'Alfa',
      }).id;
      api.connect(fA, logic, 0);
      api.connect(fB, logic, 1);
      api.connect(m, mask, 0);
      api.connect(logic, mask, 1);
      return mask;
    },
  },
  {
    title: 'Máscara en rango de banda',
    category: 'Grillas y sistemas',
    canvas: makeCanvas(217),
    bg: { colorFondo: '#efeae0' },
    build(api) {
      const m = api.addNode(1, 0, -100, {
        texto: 'BANDA ',
        filas: 16,
        columnas: 16,
        tracking: 4,
        interlineado: 52,
        fuente: 'Inter',
        tamaño: 24,
        peso: 700,
        color: '#b91c1c',
      }).id;
      const field = api.addNode(4, 0, 100, {
        algoritmo: 'FBM',
        escalaX: 2.0,
        escalaY: 2.0,
        octavas: 3,
        velocidad: 0.6,
      }).id;
      const mask = api.addNode(23, 320, 0, {
        operador: 'EN RANGO',
        umbralMin: 0.35,
        umbralMax: 0.72,
        acciónOcultar: 'Alfa',
      }).id;
      api.connect(m, mask, 0);
      api.connect(field, mask, 1);
      return mask;
    },
  },
  {
    title: 'Trama de puntos halftone',
    category: 'Grillas y sistemas',
    canvas: makeCanvas(218),
    build(api) {
      const m = api.addNode(1, 0, 0, {
        texto: 'TRAMA ',
        filas: 10,
        columnas: 10,
        tracking: 4,
        interlineado: 82,
        fuente: 'Archivo',
        tamaño: 44,
        peso: 900,
        color: '#111111',
      }).id;
      const wave = api.addNode(13, 280, 0, {
        objetivo: 'Escala',
        forma: 'Seno',
        amplitud: 0.45,
        frecuencia: 0.4,
        velocidad: 3.0,
      }).id;
      const paper = api.addNode(31, 560, 0, { colorFondo: '#f4efe6' }).id;
      const ht = api.addNode(45, 820, 0, {
        modo: 'Puntos',
        tamañoCelda: 14,
        ángulo: 30,
        colorClaro: '#f4efe6',
        colorOscuro: '#111111',
        contraste: 1.3,
      }).id;
      api.connect(m, wave, 0);
      api.connect(wave, paper, 0);
      api.connect(paper, ht, 0);
      return ht;
    },
  },
  {
    title: 'Trama de líneas inclinadas',
    category: 'Grillas y sistemas',
    canvas: makeCanvas(219),
    build(api) {
      const txt = api.addNode(0, 0, 0, {
        texto: 'LÍNEA',
        fuente: 'Archivo',
        tamaño: 168,
        peso: 900,
        color: '#111111',
        mayúsculas: true,
      }).id;
      const clone = api.addNode(15, 280, 0, {
        copias: 4,
        distribución: 'Lineal',
        dx: 0,
        dy: 140,
        dOpacidad: -0.15,
      }).id;
      const lfo = api.addNode(27, 0, 200, {
        forma: 'Seno',
        modoFrecuencia: 'Hz',
        frecuencia: 0.5,
        amplitud: 1,
      }).id;
      const paper = api.addNode(31, 560, 0, { colorFondo: '#f3efe6' }).id;
      const ht = api.addNode(45, 820, 0, {
        modo: 'Líneas',
        tamañoCelda: 12,
        ángulo: 18,
        colorClaro: '#f3efe6',
        colorOscuro: '#1d4ed8',
        contraste: 1.2,
      }).id;
      api.connect(txt, clone, 0);
      api.mapParam(lfo, clone, 'dy', { amount: 40, offset: 140, mode: 'set' });
      api.connect(clone, paper, 0);
      api.connect(paper, ht, 0);
      return ht;
    },
  },
  {
    title: 'Trama cruzada editorial',
    category: 'Grillas y sistemas',
    canvas: makeCanvas(220),
    build(api) {
      const m = api.addNode(1, 0, 0, {
        texto: 'CRUCE ',
        filas: 9,
        columnas: 9,
        tracking: 4,
        interlineado: 90,
        fuente: 'Inter',
        tamaño: 40,
        peso: 800,
        color: '#111111',
      }).id;
      const wave = api.addNode(13, 280, 0, {
        objetivo: 'Rotación',
        forma: 'Seno',
        amplitud: 25,
        frecuencia: 0.35,
        velocidad: 3.0,
      }).id;
      const paper = api.addNode(31, 560, 0, { colorFondo: '#faf6ee' }).id;
      const ht = api.addNode(45, 820, 0, {
        modo: 'Trama cruzada',
        tamañoCelda: 14,
        ángulo: 45,
        colorClaro: '#faf6ee',
        colorOscuro: '#1f2937',
        contraste: 1.25,
      }).id;
      api.connect(m, wave, 0);
      api.connect(wave, paper, 0);
      api.connect(paper, ht, 0);
      return ht;
    },
  },
  {
    title: 'Impresión duotono de contraste',
    category: 'Grillas y sistemas',
    canvas: makeCanvas(221),
    build(api) {
      const m = api.addNode(1, 0, 0, {
        texto: 'DUOTONO ',
        filas: 10,
        columnas: 9,
        tracking: 3,
        interlineado: 82,
        fuente: 'Archivo',
        tamaño: 42,
        peso: 900,
        color: '#111111',
      }).id;
      const wave = api.addNode(13, 280, 0, {
        objetivo: 'Posición Y',
        forma: 'Seno',
        amplitud: 32,
        frecuencia: 0.5,
        velocidad: 3.2,
      }).id;
      const paper = api.addNode(31, 560, 0, { colorFondo: '#f4efe6' }).id;
      const ht = api.addNode(45, 820, 0, {
        modo: 'Duotono',
        tamañoCelda: 10,
        colorClaro: '#fde68a',
        colorOscuro: '#1e1b4b',
        contraste: 1.4,
      }).id;
      api.connect(m, wave, 0);
      api.connect(wave, paper, 0);
      api.connect(paper, ht, 0);
      return ht;
    },
  },
  {
    title: 'Marco editorial con registro',
    category: 'Grillas y sistemas',
    canvas: makeCanvas(222),
    build(api) {
      const m = api.addNode(1, 0, 0, {
        texto: 'REGISTRO ',
        filas: 12,
        columnas: 12,
        tracking: 2,
        interlineado: 70,
        fuente: 'Space Mono',
        tamaño: 26,
        peso: 700,
        color: '#111111',
      }).id;
      const wave = api.addNode(13, 280, 0, {
        objetivo: 'Tracking por fila',
        forma: 'Seno',
        amplitud: 14,
        frecuencia: 0.5,
        velocidad: 2.8,
        variableEje: 'row',
      }).id;
      const paper = api.addNode(31, 560, 0, { colorFondo: '#f2f0eb' }).id;
      const frame = api.addNode(49, 820, 0, {
        forma: 'Marco',
        margen: 72,
        grosorBorde: 3,
        colorMarco: '#111111',
        colorBorde: '#60e4cc',
        marcasRegistro: true,
        opacidad: 1,
      }).id;
      api.connect(m, wave, 0);
      api.connect(wave, paper, 0);
      api.connect(paper, frame, 0);
      return frame;
    },
  },
  {
    title: 'Ventana circular con máscara',
    category: 'Grillas y sistemas',
    canvas: makeCanvas(223),
    build(api) {
      const m = api.addNode(1, 0, 0, {
        texto: 'ÓPTICA ',
        filas: 12,
        columnas: 12,
        tracking: 4,
        interlineado: 68,
        fuente: 'Archivo',
        tamaño: 32,
        peso: 800,
        color: '#f8fafc',
      }).id;
      const xform = api.addNode(12, 280, 0, {
        rotación: 0,
        pivote: 'Centro del lienzo',
      }).id;
      const paper = api.addNode(31, 560, 0, { colorFondo: '#111827' }).id;
      const frame = api.addNode(49, 820, 0, {
        forma: 'Círculo',
        margen: 90,
        grosorBorde: 4,
        colorMarco: '#f4f1ea',
        colorBorde: '#111827',
        marcasRegistro: true,
        opacidad: 1,
      }).id;
      api.connect(m, xform, 0);
      api.connect(xform, paper, 0);
      api.connect(paper, frame, 0);
      api.setKey(xform, 'rotación', 0, 0, 'lineal');
      api.setKey(xform, 'rotación', 10, 180, 'lineal');
      return frame;
    },
  },
  {
    title: 'Cascada temporal escalonada',
    category: 'Grillas y sistemas',
    canvas: makeCanvas(224),
    bg: { colorFondo: '#0e1116' },
    build(api) {
      const txt = api.addNode(0, 0, 0, {
        texto: 'ENTRADA ESCALONADA EN CADENCIA',
        unidad: 'Palabra',
        fuente: 'Archivo',
        tamaño: 64,
        peso: 800,
        color: '#f8fafc',
      }).id;
      const stagger = api.addNode(44, 320, 0, {
        progreso: 0.5,
        ventana: 0.35,
        curva: 'Elástica',
        orden: 'Centro',
        desplazamientoY: 72,
        escalaInicial: 0.2,
        rotaciónInicial: 18,
        opacidadInicial: 0.1,
      }).id;
      const lfo = api.addNode(27, 0, 200, {
        forma: 'Triángulo',
        modoFrecuencia: 'Hz',
        frecuencia: 0.45,
        amplitud: 1,
      }).id;
      api.connect(txt, stagger, 0);
      api.mapParam(lfo, stagger, 'progreso', {
        amount: 0.5,
        offset: 0.5,
        mode: 'set',
      });
      return stagger;
    },
  },
];

// --- Categoría 3: Física y partículas (24) ---
const physicsDemos = [
  {
    title: 'Fuente ascendente de glifos',
    category: 'Física y partículas',
    canvas: makeCanvas(301),
    bg: { colorFondo: '#0b0e14' },
    build(api) {
      const p = api.addNode(36, 0, 0, {
        texto: 'CINETIKA ',
        cantidad: 55,
        patrón: 'Fuente',
        ángulo: -90,
        dispersión: 48,
        velocidad: 210,
        gravedad: 130,
        vida: 3.2,
        semilla: 11,
        fuente: 'Inter',
        tamaño: 26,
        peso: 700,
        color: '#f8fafc',
      }).id;
      const color = api.addNode(19, 320, 0, {
        modo: 'Por índice u',
        paradas: ['#60e4cc', '#3b82f6', '#f43f5e'],
      }).id;
      api.connect(p, color, 0);
      return color;
    },
  },
  {
    title: 'Explosión radial calibrada',
    category: 'Física y partículas',
    canvas: makeCanvas(302),
    bg: { colorFondo: '#111216' },
    build(api) {
      const p = api.addNode(36, 0, 0, {
        texto: 'PULSO ',
        cantidad: 60,
        patrón: 'Explosión',
        dispersión: 360,
        velocidad: 165,
        gravedad: 30,
        vida: 2.8,
        semilla: 17,
        fuente: 'Archivo',
        tamaño: 24,
        peso: 800,
        color: '#f8fafc',
      }).id;
      const color = api.addNode(19, 320, 0, {
        modo: 'Gradiente radial',
        paradas: ['#fde047', '#f97316', '#ef4444'],
      }).id;
      api.connect(p, color, 0);
      return color;
    },
  },
  {
    title: 'Órbita gravitacional continua',
    category: 'Física y partículas',
    canvas: makeCanvas(303),
    bg: { colorFondo: '#090b10' },
    build(api) {
      const p = api.addNode(36, 0, 0, {
        texto: 'ÓRBITA ',
        cantidad: 48,
        patrón: 'Órbita',
        dispersión: 180,
        velocidad: 120,
        gravedad: 0,
        vida: 5.0,
        semilla: 23,
        fuente: 'Space Mono',
        tamaño: 22,
        peso: 700,
        color: '#e2e8f0',
      }).id;
      const echo = api.addNode(41, 320, 0, {
        copias: 4,
        pasoPx: 10,
        ángulo: 45,
        escalaPaso: -0.04,
        opacidadInicio: 0.7,
        opacidadFin: 0.1,
        colorFinal: '#38bdf8',
      }).id;
      api.connect(p, echo, 0);
      return echo;
    },
  },
  {
    title: 'Lluvia tipográfica de letras',
    category: 'Física y partículas',
    canvas: makeCanvas(304),
    bg: {
      colorFondo: '#f4f1ea',
      textura: 'Papel prensa',
      opacidadTextura: 0.06,
    },
    build(api) {
      const p = api.addNode(36, 0, 0, {
        texto: '0123456789ABCDEF',
        cantidad: 65,
        patrón: 'Lluvia',
        ángulo: 90,
        dispersión: 16,
        velocidad: 200,
        gravedad: 90,
        vida: 4.0,
        semilla: 29,
        fuente: 'Space Mono',
        tamaño: 24,
        peso: 700,
        color: '#111111',
      }).id;
      const color = api.addNode(19, 320, 0, {
        modo: 'Por fila',
        paradas: ['#111111', '#1d4ed8'],
      }).id;
      api.connect(p, color, 0);
      return color;
    },
  },
  {
    title: 'Fuente modulada por campo',
    category: 'Física y partículas',
    canvas: makeCanvas(305),
    bg: { colorFondo: '#101419' },
    build(api) {
      const lfo = api.addNode(27, 0, -100, {
        forma: 'Seno',
        modoFrecuencia: 'Hz',
        frecuencia: 0.8,
        amplitud: 1,
      }).id;
      const field = api.addNode(4, 0, 100, {
        algoritmo: 'Simplex',
        escalaX: 2.5,
        escalaY: 2.5,
        velocidad: 0.5,
        semilla: 31,
      }).id;
      const p = api.addNode(36, 320, 0, {
        texto: 'FLUJO ',
        cantidad: 55,
        patrón: 'Fuente',
        ángulo: -90,
        dispersión: 70,
        velocidad: 190,
        gravedad: 80,
        vida: 3.4,
        semilla: 31,
        fuente: 'Inter',
        tamaño: 26,
        peso: 700,
        color: '#60e4cc',
      }).id;
      api.connect(lfo, p, 0);
      api.connect(field, p, 1);
      return p;
    },
  },
  {
    title: 'Constelación filotáctica',
    category: 'Física y partículas',
    canvas: makeCanvas(306),
    bg: { colorFondo: '#0e1014' },
    build(api) {
      const v = api.addNode(37, 0, 0, {
        texto: 'FILOTAXIS ',
        patrón: 'Filotaxis',
        cantidad: 96,
        radio: 410,
        semilla: 41,
        fuente: 'Inter',
        tamaño: 22,
        peso: 700,
        color: '#f8fafc',
      }).id;
      const xform = api.addNode(12, 320, 0, {
        rotación: 0,
        pivote: 'Centro del lienzo',
      }).id;
      const color = api.addNode(19, 640, 0, {
        modo: 'Gradiente radial',
        paradas: ['#fde047', '#38bdf8'],
      }).id;
      api.connect(v, xform, 0);
      api.connect(xform, color, 0);
      api.setKey(xform, 'rotación', 0, 0, 'lineal');
      api.setKey(xform, 'rotación', 10, 180, 'lineal');
      return color;
    },
  },
  {
    title: 'Red hexagonal dinámica',
    category: 'Física y partículas',
    canvas: makeCanvas(307),
    bg: { colorFondo: '#f4f2ec' },
    build(api) {
      const v = api.addNode(37, 0, 0, {
        texto: 'HEX ',
        patrón: 'Hexagonal',
        cantidad: 84,
        radio: 390,
        semilla: 43,
        fuente: 'Space Mono',
        tamaño: 24,
        peso: 700,
        color: '#111111',
      }).id;
      const wave = api.addNode(13, 320, 0, {
        objetivo: 'Escala',
        forma: 'Seno',
        amplitud: 0.45,
        frecuencia: 0.015,
        velocidad: 3.4,
        variableEje: 'r',
      }).id;
      api.connect(v, wave, 0);
      return wave;
    },
  },
  {
    title: 'Muestreo de Halton disperso',
    category: 'Física y partículas',
    canvas: makeCanvas(308),
    bg: { colorFondo: '#131418' },
    build(api) {
      const v = api.addNode(37, 0, 0, {
        texto: 'HALTON ',
        patrón: 'Halton',
        cantidad: 80,
        radio: 400,
        semilla: 47,
        fuente: 'Archivo',
        tamaño: 24,
        peso: 700,
        color: '#e5e7eb',
      }).id;
      const wave = api.addNode(13, 320, 0, {
        objetivo: 'Rotación',
        forma: 'Coseno',
        amplitud: 45,
        frecuencia: 1.5,
        velocidad: 3.2,
        variableEje: 'theta',
      }).id;
      api.connect(v, wave, 0);
      return wave;
    },
  },
  {
    title: 'Constelación guiada por campo',
    category: 'Física y partículas',
    canvas: makeCanvas(309),
    bg: { colorFondo: '#0d1117' },
    build(api) {
      const field = api.addNode(4, 0, 0, {
        algoritmo: 'Voronoi',
        escalaX: 2.8,
        escalaY: 2.8,
        velocidad: 0.5,
        semilla: 53,
      }).id;
      const v = api.addNode(37, 320, 0, {
        texto: '•A•B•C',
        patrón: 'Muestreo por campo',
        cantidad: 96,
        radio: 410,
        umbral: 0.35,
        semilla: 53,
        fuente: 'Space Mono',
        tamaño: 22,
        peso: 700,
        color: '#f8fafc',
      }).id;
      const color = api.addNode(19, 640, 0, {
        modo: 'Por índice u',
        paradas: ['#22d3ee', '#f472b6'],
      }).id;
      api.connect(field, v, 0);
      api.connect(v, color, 0);
      return color;
    },
  },
  {
    title: 'Resortes con retorno suave',
    category: 'Física y partículas',
    canvas: makeCanvas(310),
    bg: { colorFondo: '#f4f1ea' },
    build(api) {
      const txt = api.addNode(0, 0, 0, {
        texto: 'RESORTE',
        fuente: 'Archivo',
        tamaño: 118,
        peso: 900,
        color: '#111111',
        mayúsculas: true,
      }).id;
      const phys = api.addNode(17, 320, 0, {
        gravedadX: 0,
        gravedadY: 0,
        turbulencia: 140,
        amortiguación: 0.94,
        rigidezResortes: 36,
        retornoOrigen: 55,
        límitesLienzo: 'rebote',
        punteroModo: 'repeler',
      }).id;
      api.connect(txt, phys, 0);
      return phys;
    },
  },
  {
    title: 'Rebote gravitacional contenido',
    category: 'Física y partículas',
    canvas: makeCanvas(311),
    bg: { colorFondo: '#111111' },
    build(api) {
      const txt = api.addNode(0, 0, 0, {
        texto: 'REBOTE',
        fuente: 'Archivo',
        tamaño: 124,
        peso: 900,
        color: '#f8fafc',
        mayúsculas: true,
      }).id;
      const phys = api.addNode(17, 320, 0, {
        gravedadX: 0,
        gravedadY: 220,
        turbulencia: 60,
        amortiguación: 0.95,
        rigidezResortes: 0,
        retornoOrigen: 32,
        colisiónGlifos: true,
        restitución: 0.72,
        límitesLienzo: 'rebote',
      }).id;
      api.connect(txt, phys, 0);
      return phys;
    },
  },
  {
    title: 'Viento lateral y amortiguación',
    category: 'Física y partículas',
    canvas: makeCanvas(312),
    bg: {
      colorFondo: '#f5f2eb',
      textura: 'Papel algodón',
      opacidadTextura: 0.06,
    },
    build(api) {
      const m = api.addNode(1, 0, 0, {
        texto: 'VIENTO ',
        filas: 5,
        columnas: 8,
        tracking: 8,
        interlineado: 92,
        fuente: 'Inter',
        tamaño: 36,
        peso: 700,
        color: '#111111',
      }).id;
      const phys = api.addNode(17, 320, 0, {
        gravedadX: 0,
        gravedadY: 0,
        viento: 180,
        turbulencia: 90,
        amortiguación: 0.92,
        retornoOrigen: 42,
        límitesLienzo: 'envolver',
      }).id;
      api.connect(m, phys, 0);
      return phys;
    },
  },
  {
    title: 'Flujo curl por campo Simplex',
    category: 'Física y partículas',
    canvas: makeCanvas(313),
    bg: { colorFondo: '#0e1116' },
    build(api) {
      const m = api.addNode(1, 0, -100, {
        texto: 'CURL ',
        filas: 12,
        columnas: 12,
        tracking: 6,
        interlineado: 68,
        fuente: 'Space Mono',
        tamaño: 26,
        peso: 700,
        color: '#f8fafc',
      }).id;
      const field = api.addNode(4, 0, 100, {
        algoritmo: 'Simplex',
        escalaX: 2.2,
        escalaY: 2.2,
        velocidad: 0.65,
        semilla: 61,
      }).id;
      const disp = api.addNode(16, 320, 0, {
        fuerzaX: 48,
        fuerzaY: 48,
        modoVector: 'Curl',
        rotarPorCampo: 20,
      }).id;
      api.connect(m, disp, 0);
      api.connect(field, disp, 1);
      return disp;
    },
  },
  {
    title: 'Desplazamiento por gradiente FBM',
    category: 'Física y partículas',
    canvas: makeCanvas(314),
    bg: { colorFondo: '#f4f0e7' },
    build(api) {
      const m = api.addNode(1, 0, -100, {
        texto: 'CAMPO ',
        filas: 12,
        columnas: 12,
        tracking: 4,
        interlineado: 68,
        fuente: 'Archivo',
        tamaño: 28,
        peso: 700,
        color: '#111111',
      }).id;
      const field = api.addNode(4, 0, 100, {
        algoritmo: 'FBM',
        escalaX: 2.0,
        escalaY: 2.0,
        octavas: 3,
        velocidad: 0.55,
        semilla: 67,
      }).id;
      const disp = api.addNode(16, 320, 0, {
        fuerzaX: 42,
        fuerzaY: 42,
        modoVector: 'Gradiente',
        rotarPorCampo: 45,
      }).id;
      api.connect(m, disp, 0);
      api.connect(field, disp, 1);
      return disp;
    },
  },
  {
    title: 'Flujo escalar de bandas grietas',
    category: 'Física y partículas',
    canvas: makeCanvas(315),
    bg: { colorFondo: '#101216' },
    build(api) {
      const m = api.addNode(1, 0, -100, {
        texto: 'GRIETA ',
        filas: 12,
        columnas: 10,
        tracking: 4,
        interlineado: 68,
        fuente: 'Inter',
        tamaño: 26,
        peso: 700,
        color: '#60e4cc',
      }).id;
      const field = api.addNode(4, 0, 100, {
        algoritmo: 'Bandas con grietas',
        escalaX: 2.4,
        escalaY: 2.4,
        velocidad: 0.6,
        semilla: 71,
      }).id;
      const disp = api.addNode(16, 320, 0, {
        fuerzaX: 36,
        fuerzaY: 36,
        modoVector: 'Escalar',
        escalarPorCampo: 0.6,
      }).id;
      api.connect(m, disp, 0);
      api.connect(field, disp, 1);
      return disp;
    },
  },
  {
    title: 'Desplazamiento Voronoi con opacidad',
    category: 'Física y partículas',
    canvas: makeCanvas(316),
    bg: { colorFondo: '#f4f2ec' },
    build(api) {
      const m = api.addNode(1, 0, -100, {
        texto: 'CELDA ',
        filas: 12,
        columnas: 12,
        tracking: 4,
        interlineado: 68,
        fuente: 'Space Mono',
        tamaño: 24,
        peso: 700,
        color: '#111111',
      }).id;
      const field = api.addNode(4, 0, 100, {
        algoritmo: 'Voronoi',
        escalaX: 3.0,
        escalaY: 3.0,
        velocidad: 0.65,
        semilla: 73,
      }).id;
      const disp = api.addNode(16, 320, 0, {
        fuerzaX: 38,
        fuerzaY: 38,
        modoVector: 'Curl',
        opacidadPorCampo: true,
      }).id;
      api.connect(m, disp, 0);
      api.connect(field, disp, 1);
      return disp;
    },
  },
  {
    title: 'Atractor gravitatorio central',
    category: 'Física y partículas',
    canvas: makeCanvas(317),
    bg: { colorFondo: '#0b0d12' },
    build(api) {
      const m = api.addNode(1, 0, -100, {
        texto: 'ATRACCIÓN ',
        filas: 12,
        columnas: 10,
        tracking: 4,
        interlineado: 70,
        fuente: 'Archivo',
        tamaño: 26,
        peso: 700,
        color: '#f8fafc',
      }).id;
      const lfo = api.addNode(27, 0, 100, {
        forma: 'Seno',
        modoFrecuencia: 'Hz',
        frecuencia: 0.65,
        amplitud: 1,
      }).id;
      const att = api.addNode(43, 320, 0, {
        modo: 'Atraer',
        centroX: 0.5,
        centroY: 0.5,
        radio: 380,
        fuerza: 0.75,
        rotarTangente: 15,
        escalarProximidad: 0.4,
      }).id;
      api.connect(m, att, 0);
      api.connect(lfo, att, 1);
      return att;
    },
  },
  {
    title: 'Repulsor radial pulsante',
    category: 'Física y partículas',
    canvas: makeCanvas(318),
    bg: { colorFondo: '#f4f1ea' },
    build(api) {
      const m = api.addNode(1, 0, -100, {
        texto: 'REPULSIÓN ',
        filas: 12,
        columnas: 10,
        tracking: 4,
        interlineado: 70,
        fuente: 'Inter',
        tamaño: 26,
        peso: 700,
        color: '#111111',
      }).id;
      const lfo = api.addNode(27, 0, 100, {
        forma: 'Seno',
        modoFrecuencia: 'Hz',
        frecuencia: 0.75,
        amplitud: 1,
      }).id;
      const att = api.addNode(43, 320, 0, {
        modo: 'Repeler',
        centroX: 0.5,
        centroY: 0.5,
        radio: 360,
        fuerza: 0.8,
        escalarProximidad: 0.3,
      }).id;
      api.connect(m, att, 0);
      api.connect(lfo, att, 1);
      return att;
    },
  },
  {
    title: 'Vórtice tangencial en espiral',
    category: 'Física y partículas',
    canvas: makeCanvas(319),
    bg: { colorFondo: '#0e1116' },
    build(api) {
      const m = api.addNode(1, 0, -100, {
        texto: 'VÓRTICE ',
        filas: 12,
        columnas: 12,
        tracking: 4,
        interlineado: 68,
        fuente: 'Space Mono',
        tamaño: 24,
        peso: 700,
        color: '#38bdf8',
      }).id;
      const lfo = api.addNode(27, 0, 100, {
        forma: 'Triángulo',
        modoFrecuencia: 'Hz',
        frecuencia: 0.5,
        amplitud: 1,
      }).id;
      const att = api.addNode(43, 320, 0, {
        modo: 'Vórtice',
        centroX: 0.5,
        centroY: 0.5,
        radio: 420,
        fuerza: 0.85,
        rotarTangente: 55,
        escalarProximidad: 0.35,
      }).id;
      api.connect(m, att, 0);
      api.connect(lfo, att, 1);
      return att;
    },
  },
  {
    title: 'Lente óptica de refracción',
    category: 'Física y partículas',
    canvas: makeCanvas(320),
    bg: { colorFondo: '#f4f0e7' },
    build(api) {
      const m = api.addNode(1, 0, -100, {
        texto: 'LENTE ',
        filas: 12,
        columnas: 12,
        tracking: 6,
        interlineado: 68,
        fuente: 'Archivo',
        tamaño: 28,
        peso: 800,
        color: '#111111',
      }).id;
      const lfo = api.addNode(27, 0, 100, {
        forma: 'Seno',
        modoFrecuencia: 'Hz',
        frecuencia: 0.6,
        amplitud: 1,
      }).id;
      const att = api.addNode(43, 320, 0, {
        modo: 'Lente',
        centroX: 0.5,
        centroY: 0.5,
        radio: 340,
        fuerza: 0.9,
        escalarProximidad: 0.75,
      }).id;
      api.connect(m, att, 0);
      api.connect(lfo, att, 1);
      return att;
    },
  },
  {
    title: 'Vórtice orbital con envolvente',
    category: 'Física y partículas',
    canvas: makeCanvas(321),
    bg: { colorFondo: '#111318' },
    build(api) {
      const m = api.addNode(1, 0, -140, {
        texto: 'ADSR ',
        filas: 10,
        columnas: 12,
        tracking: 6,
        interlineado: 74,
        fuente: 'Space Mono',
        tamaño: 26,
        peso: 700,
        color: '#f8fafc',
      }).id;
      const lfo = api.addNode(27, 0, 60, {
        forma: 'Pulso',
        modoFrecuencia: 'División BPM',
        división: '1',
        amplitud: 1,
      }).id;
      const env = api.addNode(47, 260, 60, {
        ataque: 0.12,
        decaimiento: 0.28,
        sostenido: 0.4,
        liberación: 0.35,
        cicloBPM: true,
        división: '1',
        amplitud: 1,
      }).id;
      const att = api.addNode(43, 560, 0, {
        modo: 'Vórtice',
        radio: 380,
        fuerza: 0.85,
        rotarTangente: 45,
      }).id;
      const color = api.addNode(19, 820, 0, {
        modo: 'Gradiente radial',
        paradas: ['#fb7185', '#f8fafc'],
      }).id;
      api.connect(lfo, env, 0);
      api.connect(m, att, 0);
      api.connect(env, att, 1);
      api.connect(att, color, 0);
      return color;
    },
  },
  {
    title: 'Expresión sinusoidal de gravedad',
    category: 'Física y partículas',
    canvas: makeCanvas(322),
    bg: { colorFondo: '#f4f3ef' },
    build(api) {
      const m = api.addNode(1, 0, 0, {
        texto: 'OSCILA ',
        filas: 10,
        columnas: 10,
        tracking: 4,
        interlineado: 78,
        fuente: 'Inter',
        tamaño: 30,
        peso: 700,
        color: '#111111',
      }).id;
      const expr = api.addNode(26, 320, 0, {
        x: 'x + sin(t * 2.5 + row * 0.5) * 28',
        y: 'y + cos(t * 2.2 + col * 0.6) * 24',
        rot: 'rot + sin(t * 2.0 + i * 0.2) * 0.25',
      }).id;
      api.connect(m, expr, 0);
      return expr;
    },
  },
  {
    title: 'Física con campo de atracción',
    category: 'Física y partículas',
    canvas: makeCanvas(323),
    bg: { colorFondo: '#0d1015' },
    build(api) {
      const txt = api.addNode(0, 0, -100, {
        texto: 'INERCIA',
        fuente: 'Archivo',
        tamaño: 118,
        peso: 900,
        color: '#f8fafc',
        mayúsculas: true,
      }).id;
      const field = api.addNode(4, 0, 100, {
        algoritmo: 'Anillos',
        escalaX: 2.0,
        escalaY: 2.0,
        velocidad: 0.7,
        semilla: 83,
      }).id;
      const phys = api.addNode(17, 320, 0, {
        gravedadX: 0,
        gravedadY: 0,
        turbulencia: 85,
        amortiguación: 0.94,
        retornoOrigen: 50,
        límitesLienzo: 'rebote',
      }).id;
      api.connect(txt, phys, 0);
      api.connect(field, phys, 1);
      return phys;
    },
  },
  {
    title: 'Atractor móvil con eco temporal',
    category: 'Física y partículas',
    canvas: makeCanvas(324),
    bg: { colorFondo: '#090b10' },
    build(api) {
      const m = api.addNode(1, 0, 0, {
        texto: 'ÓPTICA ',
        filas: 10,
        columnas: 10,
        tracking: 4,
        interlineado: 78,
        fuente: 'Space Mono',
        tamaño: 26,
        peso: 700,
        color: '#f8fafc',
      }).id;
      const lfo = api.addNode(27, 0, 200, {
        forma: 'Seno',
        modoFrecuencia: 'Hz',
        frecuencia: 0.45,
        amplitud: 1,
      }).id;
      const att = api.addNode(43, 320, 0, {
        modo: 'Lente',
        centroX: 0.5,
        centroY: 0.5,
        radio: 320,
        fuerza: 0.85,
        escalarProximidad: 0.65,
      }).id;
      const echo = api.addNode(41, 640, 0, {
        copias: 4,
        pasoPx: 14,
        ángulo: 135,
        escalaPaso: -0.04,
        opacidadInicio: 0.65,
        opacidadFin: 0.08,
        colorFinal: '#60e4cc',
      }).id;
      api.connect(m, att, 0);
      api.mapParam(lfo, att, 'centroX', {
        amount: 0.28,
        offset: 0.5,
        mode: 'set',
      });
      api.connect(att, echo, 0);
      return echo;
    },
  },
];

export const part2Demos = [...vectorDemos, ...gridDemos, ...physicsDemos];
