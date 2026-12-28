const CANVAS_45 = {
  width: 1080,
  height: 1350,
  preset: '4:5',
  fps: 60,
  bpm: 120,
  loopDuration: 10,
  seed: 42,
};

const canvas = (seed = 42, extra = {}) => ({
  ...CANVAS_45,
  seed,
  ...extra,
});

const add = (api, typeIdx, x, y, params = {}) =>
  api.addNode(typeIdx, x, y, params).id;

export const part1Demos = [
  // =========================================================================
  // 1. PLANTILLAS BÁSICAS (24)
  // =========================================================================
  {
    title: 'Pulso de escala en texto',
    category: 'Plantillas básicas',
    canvas: canvas(101),
    bg: {
      colorFondo: '#f4f2ec',
      textura: 'Papel algodón',
      opacidadTextura: 0.07,
    },
    build(api) {
      const txt = add(api, 0, 80, 120, {
        texto: 'CINETIKA',
        fuente: 'Archivo',
        tamaño: 128,
        peso: 800,
        color: '#111318',
      });
      const tr = add(api, 12, 340, 120, { pivote: 'Centro de límites' });
      const lfo = add(api, 27, 80, 320, {
        forma: 'Seno',
        frecuencia: 0.6,
        amplitud: 1,
        offset: 0,
      });
      api.connect(txt, tr, 0);
      api.mapParam(lfo, tr, 'escalaX', {
        amount: 0.14,
        offset: 1,
        mode: 'set',
      });
      api.mapParam(lfo, tr, 'escalaY', {
        amount: 0.14,
        offset: 1,
        mode: 'set',
      });
      return tr;
    },
  },
  {
    title: 'Onda senoidal vertical',
    category: 'Plantillas básicas',
    canvas: canvas(102),
    bg: {
      colorFondo: '#0e1116',
      textura: 'Grano fílmico',
      opacidadTextura: 0.08,
    },
    build(api) {
      const txt = add(api, 0, 80, 120, {
        texto: 'FRECUENCIA',
        fuente: 'Space Grotesk',
        tamaño: 96,
        peso: 700,
        color: '#e8eef5',
      });
      const wave = add(api, 13, 340, 120, {
        objetivo: 'Posición Y',
        forma: 'Seno',
        amplitud: 48,
        frecuencia: 0.45,
        velocidad: 2.6,
        variableEje: 'i',
      });
      api.connect(txt, wave, 0);
      return wave;
    },
  },
  {
    title: 'Grilla con desfase de tracking',
    category: 'Plantillas básicas',
    canvas: canvas(103),
    bg: { colorFondo: '#eceae2', textura: 'Cuadrícula', opacidadTextura: 0.06 },
    build(api) {
      const grid = add(api, 1, 80, 120, {
        texto: 'MODULAR ',
        filas: 12,
        columnas: 12,
        tracking: 8,
        interlineado: 68,
        fuente: 'IBM Plex Mono',
        tamaño: 36,
        peso: 600,
        color: '#1b1f24',
      });
      const wave = add(api, 13, 360, 120, {
        objetivo: 'Tracking por fila',
        forma: 'Seno',
        amplitud: 22,
        frecuencia: 0.35,
        velocidad: 2.2,
        variableEje: 'row',
      });
      api.connect(grid, wave, 0);
      return wave;
    },
  },
  {
    title: 'Dial horario con rotación LFO',
    category: 'Plantillas básicas',
    canvas: canvas(104),
    bg: {
      colorFondo: '#14171d',
      gradiente: 'Radial',
      colorSecundario: '#232a36',
    },
    build(api) {
      const dial = add(api, 2, 80, 120, {
        inicioGrados: 0,
        finGrados: 360,
        pasoGrados: 15,
        radio: 320,
        formato: 'numérico',
        orientación: 'radial',
        fuente: 'JetBrains Mono',
        tamaño: 26,
        peso: 600,
        color: '#f0f4f8',
      });
      const tr = add(api, 12, 340, 120, { pivote: 'Centro del lienzo' });
      const lfo = add(api, 27, 80, 320, {
        forma: 'Triángulo',
        frecuencia: 0.25,
        amplitud: 1,
      });
      api.connect(dial, tr, 0);
      api.mapParam(lfo, tr, 'rotación', { amount: 45, offset: 0, mode: 'set' });
      return tr;
    },
  },
  {
    title: 'Espiral de Arquímedes animada',
    category: 'Plantillas básicas',
    canvas: canvas(105),
    bg: {
      colorFondo: '#f6f3ea',
      textura: 'Papel prensa',
      opacidadTextura: 0.08,
    },
    build(api) {
      const txt = add(api, 0, 80, 100, {
        texto: 'SISTEMA TIPOGRAFICO • ',
        repetir: true,
        copias: 4,
        fuente: 'Inter',
        tamaño: 28,
        peso: 700,
        color: '#192231',
      });
      const sp = add(api, 7, 80, 280, {
        tipo: 'Arquímedes',
        vueltas: 3.2,
        radioInicio: 45,
        radioFin: 410,
      });
      const onPath = add(api, 8, 360, 180, {
        espaciado: 3,
        alinearTangente: true,
        bucle: true,
      });
      api.connect(txt, onPath, 0);
      api.connect(sp, onPath, 1);
      api.setKey(onPath, 'inicioPorc', 0, 0, 'lineal');
      api.setKey(onPath, 'inicioPorc', 5, 100, 'lineal');
      api.setKey(onPath, 'inicioPorc', 10, 200, 'lineal');
      return onPath;
    },
  },
  {
    title: 'Anillos polares concéntricos',
    category: 'Plantillas básicas',
    canvas: canvas(106),
    bg: { colorFondo: '#0c0f14', viñeta: 0.28 },
    build(api) {
      const txt = add(api, 0, 80, 120, {
        texto: 'BASE',
        fuente: 'Archivo',
        tamaño: 24,
        peso: 600,
        color: '#dce4ef',
      });
      const rings = add(api, 9, 340, 120, {
        anillos: [
          {
            texto: 'ORBITA INTERIOR • 01 • ',
            radio: 170,
            ánguloInicio: 0,
            invertirLectura: false,
            tamaño: 24,
            peso: 700,
            tracking: 2,
          },
          {
            texto: 'EJE INTERMEDIO • 02 • ',
            radio: 265,
            ánguloInicio: 60,
            invertirLectura: true,
            tamaño: 26,
            peso: 600,
            tracking: 3,
          },
          {
            texto: 'ANILLO EXTERIOR • 03 • ',
            radio: 360,
            ánguloInicio: 120,
            invertirLectura: false,
            tamaño: 28,
            peso: 700,
            tracking: 2,
          },
        ],
        fuente: 'Archivo',
        color: '#dce4ef',
      });
      api.connect(txt, rings, 0);
      api.setKey(rings, 'rotaciónGlobal', 0, 0, 'lineal');
      api.setKey(rings, 'rotaciónGlobal', 10, 360, 'lineal');
      return rings;
    },
  },
  {
    title: 'Clonación circular con giro',
    category: 'Plantillas básicas',
    canvas: canvas(107),
    bg: { colorFondo: '#f2f0eb' },
    build(api) {
      const txt = add(api, 0, 80, 120, {
        texto: 'EJE',
        fuente: 'Space Grotesk',
        tamaño: 54,
        peso: 700,
        color: '#164cde',
      });
      const cl = add(api, 15, 320, 120, {
        copias: 12,
        distribución: 'Circular',
        dx: 240,
        dy: 0,
        dRot: 30,
        dOpacidad: -0.02,
      });
      const tr = add(api, 12, 560, 120, { pivote: 'Centro del lienzo' });
      api.connect(txt, cl, 0);
      api.connect(cl, tr, 0);
      api.setKey(tr, 'rotación', 0, 0, 'lineal');
      api.setKey(tr, 'rotación', 10, 180, 'lineal');
      return tr;
    },
  },
  {
    title: 'Simetría radial de seis ejes',
    category: 'Plantillas básicas',
    canvas: canvas(108),
    bg: { colorFondo: '#111419', textura: 'Líneas CRT', opacidadTextura: 0.06 },
    build(api) {
      const txt = add(api, 0, 80, 120, {
        texto: 'SIMETRIA',
        fuente: 'Archivo',
        tamaño: 62,
        peso: 700,
        color: '#60e4cc',
      });
      const sym = add(api, 14, 340, 120, {
        modo: 'Radial',
        segmentos: 6,
        espejarGlifos: true,
      });
      const lfo = add(api, 27, 80, 310, {
        forma: 'Seno',
        frecuencia: 0.25,
        amplitud: 1,
      });
      api.connect(txt, sym, 0);
      api.mapParam(lfo, sym, 'ánguloBase', {
        amount: 60,
        offset: 0,
        mode: 'set',
      });
      return sym;
    },
  },
  {
    title: 'Desplazamiento por campo Simplex',
    category: 'Plantillas básicas',
    canvas: canvas(109),
    bg: {
      colorFondo: '#f5f4f0',
      textura: 'Papel algodón',
      opacidadTextura: 0.06,
    },
    build(api) {
      const txt = add(api, 0, 80, 100, {
        texto: 'CAMPO VECTORIAL',
        fuente: 'Inter',
        tamaño: 82,
        peso: 800,
        color: '#1b1d21',
      });
      const fld = add(api, 4, 80, 280, {
        algoritmo: 'Simplex',
        escalaX: 2.2,
        escalaY: 2.2,
        octavas: 3,
        velocidad: 0.35,
        semilla: 109,
      });
      const disp = add(api, 16, 360, 180, {
        fuerzaX: 46,
        fuerzaY: 54,
        modoVector: 'Gradiente',
        rotarPorCampo: 18,
      });
      api.connect(txt, disp, 0);
      api.connect(fld, disp, 1);
      return disp;
    },
  },
  {
    title: 'Estela tipográfica diagonal',
    category: 'Plantillas básicas',
    canvas: canvas(110),
    bg: { colorFondo: '#0e1318' },
    build(api) {
      const txt = add(api, 0, 80, 120, {
        texto: 'TRAZO',
        fuente: 'Archivo',
        tamaño: 132,
        peso: 800,
        color: '#f4efe6',
      });
      const tr = add(api, 12, 320, 120, { pivote: 'Centro de límites' });
      const echo = add(api, 41, 560, 120, {
        copias: 9,
        pasoPx: 22,
        ángulo: 135,
        escalaPaso: -0.04,
        opacidadInicio: 0.72,
        opacidadFin: 0.08,
        colorFinal: '#60e4cc',
      });
      api.connect(txt, tr, 0);
      api.connect(tr, echo, 0);
      api.setKey(tr, 'tx', 0, -90, 'suave');
      api.setKey(tr, 'tx', 5, 90, 'suave');
      api.setKey(tr, 'tx', 10, -90, 'suave');
      api.setKey(tr, 'ty', 0, -60, 'suave');
      api.setKey(tr, 'ty', 5, 60, 'suave');
      api.setKey(tr, 'ty', 10, -60, 'suave');
      return echo;
    },
  },
  {
    title: 'Cascada de entrada por carácter',
    category: 'Plantillas básicas',
    canvas: canvas(111),
    bg: {
      colorFondo: '#efeae1',
      textura: 'Papel prensa',
      opacidadTextura: 0.07,
    },
    build(api) {
      const txt = add(api, 0, 80, 120, {
        texto: 'ENTRADA ESCALONADA',
        fuente: 'Space Grotesk',
        tamaño: 78,
        peso: 700,
        color: '#191c22',
      });
      const stag = add(api, 44, 340, 120, {
        progreso: 0,
        ventana: 0.4,
        curva: 'Suave',
        orden: 'Índice',
        desplazamientoY: 70,
        escalaInicial: 0.35,
        rotaciónInicial: 18,
        opacidadInicial: 0,
      });
      api.connect(txt, stag, 0);
      api.setKey(stag, 'progreso', 0, 0, 'lineal');
      api.setKey(stag, 'progreso', 4, 1, 'suave');
      api.setKey(stag, 'progreso', 7, 1, 'suave');
      api.setKey(stag, 'progreso', 10, 0, 'suave');
      return stag;
    },
  },
  {
    title: 'Degradado lineal animado',
    category: 'Plantillas básicas',
    canvas: canvas(112),
    bg: { colorFondo: '#121316' },
    build(api) {
      const grid = add(api, 1, 80, 120, {
        texto: 'COLOR ',
        filas: 10,
        columnas: 10,
        tracking: 6,
        interlineado: 82,
        fuente: 'Archivo',
        tamaño: 46,
        peso: 800,
        color: '#ffffff',
      });
      const col = add(api, 19, 340, 120, {
        modo: 'Gradiente lineal',
        paradas: ['#ff5e3a', '#60e4cc'],
        ángulo: 0,
      });
      const lfo = add(api, 27, 80, 320, {
        forma: 'Sierra',
        frecuencia: 0.25,
        amplitud: 1,
      });
      api.connect(grid, col, 0);
      api.mapParam(lfo, col, 'ángulo', { amount: 180, offset: 0, mode: 'set' });
      return col;
    },
  },
  {
    title: 'Partículas en órbita central',
    category: 'Plantillas básicas',
    canvas: canvas(113),
    bg: {
      colorFondo: '#0b0e12',
      gradiente: 'Radial',
      colorSecundario: '#1a2230',
    },
    build(api) {
      const part = add(api, 36, 300, 120, {
        texto: 'ORBITA ',
        cantidad: 72,
        patrón: 'Órbita',
        dispersión: 60,
        velocidad: 150,
        gravedad: 0,
        vida: 4,
        semilla: 113,
        fuente: 'IBM Plex Mono',
        tamaño: 24,
        peso: 600,
        color: '#d8e9ff',
      });
      const lfo = add(api, 27, 80, 300, {
        forma: 'Seno',
        frecuencia: 0.35,
        amplitud: 1,
      });
      api.mapParam(lfo, part, 'dispersión', {
        amount: 30,
        offset: 65,
        mode: 'set',
      });
      return part;
    },
  },
  {
    title: 'Constelación en filotaxis',
    category: 'Plantillas básicas',
    canvas: canvas(114),
    bg: { colorFondo: '#f5f2e9' },
    build(api) {
      const fld = add(api, 4, 80, 120, {
        algoritmo: 'Anillos',
        escalaX: 2.5,
        escalaY: 2.5,
        velocidad: 0.3,
        semilla: 114,
      });
      const vor = add(api, 37, 340, 120, {
        texto: 'FILOTAXIS ',
        patrón: 'Filotaxis',
        cantidad: 90,
        radio: 380,
        umbral: 0.2,
        semilla: 114,
        fuente: 'Inter',
        tamaño: 22,
        peso: 700,
        color: '#1b2029',
      });
      const tr = add(api, 12, 600, 120, { pivote: 'Centro del lienzo' });
      api.connect(fld, vor, 0);
      api.connect(vor, tr, 0);
      api.setKey(tr, 'rotación', 0, 0, 'lineal');
      api.setKey(tr, 'rotación', 10, 120, 'lineal');
      return tr;
    },
  },
  {
    title: 'Caleidoscopio tipográfico base',
    category: 'Plantillas básicas',
    canvas: canvas(115),
    bg: { colorFondo: '#0e1015', viñeta: 0.22 },
    build(api) {
      const txt = add(api, 0, 80, 120, {
        texto: 'PRISMA',
        fuente: 'Archivo',
        tamaño: 92,
        peso: 800,
        color: '#ffcf5c',
      });
      const wave = add(api, 13, 320, 120, {
        objetivo: 'Posición Y',
        forma: 'Seno',
        amplitud: 60,
        frecuencia: 0.3,
        velocidad: 2,
      });
      const kale = add(api, 42, 560, 120, {
        sectores: 8,
        reflejarAlternos: true,
        torsión: 12,
        radioOffset: 40,
      });
      api.connect(txt, wave, 0);
      api.connect(wave, kale, 0);
      return kale;
    },
  },
  {
    title: 'Atractor gravitatorio suave',
    category: 'Plantillas básicas',
    canvas: canvas(116),
    bg: { colorFondo: '#f0efe9', textura: 'Cuadrícula', opacidadTextura: 0.05 },
    build(api) {
      const grid = add(api, 1, 80, 120, {
        texto: 'NODO ',
        filas: 10,
        columnas: 10,
        tracking: 10,
        interlineado: 72,
        fuente: 'IBM Plex Mono',
        tamaño: 26,
        peso: 600,
        color: '#1e2633',
      });
      const att = add(api, 43, 360, 120, {
        modo: 'Atraer',
        centroX: 0.5,
        centroY: 0.5,
        radio: 380,
        fuerza: 0.5,
        rotarTangente: 18,
        escalarProximidad: 0.35,
      });
      const lfo = add(api, 27, 80, 320, {
        forma: 'Seno',
        frecuencia: 0.4,
        amplitud: 1,
      });
      api.connect(grid, att, 0);
      api.mapParam(lfo, att, 'fuerza', {
        amount: 0.6,
        offset: 0.3,
        mode: 'set',
      });
      return att;
    },
  },
  {
    title: 'Curva Bézier con texto en bucle',
    category: 'Plantillas básicas',
    canvas: canvas(117),
    bg: { colorFondo: '#13161b' },
    build(api) {
      const txt = add(api, 0, 80, 100, {
        texto: 'CURVA LIBRE • ',
        repetir: true,
        copias: 4,
        fuente: 'Space Grotesk',
        tamaño: 32,
        peso: 600,
        color: '#f2f5f9',
      });
      const bez = add(api, 6, 80, 280, {
        cerrada: true,
        suavizado: 0.85,
        tensión: 0.5,
      });
      const onPath = add(api, 8, 360, 180, {
        espaciado: 4,
        alinearTangente: true,
        bucle: true,
      });
      api.connect(txt, onPath, 0);
      api.connect(bez, onPath, 1);
      api.setKey(onPath, 'inicioPorc', 0, 0, 'lineal');
      api.setKey(onPath, 'inicioPorc', 5, 100, 'lineal');
      api.setKey(onPath, 'inicioPorc', 10, 200, 'lineal');
      return onPath;
    },
  },
  {
    title: 'Doble copia con unión intercalada',
    category: 'Plantillas básicas',
    canvas: canvas(118),
    bg: { colorFondo: '#f4f1ea' },
    build(api) {
      const a = add(api, 0, 80, 80, {
        texto: 'CAPA UNO',
        fuente: 'Archivo',
        tamaño: 108,
        peso: 800,
        color: '#111418',
      });
      const b = add(api, 0, 80, 260, {
        texto: 'CAPA DOS',
        fuente: 'Archivo',
        tamaño: 108,
        peso: 800,
        color: '#e04832',
      });
      const ta = add(api, 12, 320, 80, {});
      const tb = add(api, 12, 320, 260, {});
      const merge = add(api, 21, 560, 170, { orden: 'Intercalado' });
      api.connect(a, ta, 0);
      api.connect(b, tb, 0);
      api.connect(ta, merge, 0);
      api.connect(tb, merge, 1);
      api.setKey(ta, 'ty', 0, -90, 'suave');
      api.setKey(ta, 'ty', 5, 90, 'suave');
      api.setKey(ta, 'ty', 10, -90, 'suave');
      api.setKey(tb, 'ty', 0, 90, 'suave');
      api.setKey(tb, 'ty', 5, -90, 'suave');
      api.setKey(tb, 'ty', 10, 90, 'suave');
      return merge;
    },
  },
  {
    title: 'Máscara de campo sobre grilla',
    category: 'Plantillas básicas',
    canvas: canvas(119),
    bg: {
      colorFondo: '#0d1015',
      textura: 'Grano fílmico',
      opacidadTextura: 0.06,
    },
    build(api) {
      const grid = add(api, 1, 80, 100, {
        texto: 'MASCARA ',
        filas: 12,
        columnas: 10,
        tracking: 4,
        interlineado: 68,
        fuente: 'Archivo',
        tamaño: 34,
        peso: 700,
        color: '#eef2f6',
      });
      const fld = add(api, 4, 80, 280, {
        algoritmo: 'Ondas seno',
        escalaX: 2.2,
        escalaY: 2.2,
        velocidad: 0.4,
        semilla: 119,
      });
      const mask = add(api, 23, 360, 180, {
        operador: 'UMBRAL >',
        umbralMin: 0.45,
        granularidad: 'Carácter',
        acciónOcultar: 'Alfa',
      });
      api.connect(grid, mask, 0);
      api.connect(fld, mask, 1);
      return mask;
    },
  },
  {
    title: 'Expresión senoidal por índice',
    category: 'Plantillas básicas',
    canvas: canvas(120),
    bg: { colorFondo: '#f5f3ee' },
    build(api) {
      const txt = add(api, 0, 80, 120, {
        texto: 'ALGORITMO',
        fuente: 'IBM Plex Mono',
        tamaño: 88,
        peso: 700,
        color: '#111827',
      });
      const expr = add(api, 26, 340, 120, {
        y: 'y + sin(u * 6.283 + t * 3) * 52',
        rot: 'cos(u * 6.283 + t * 3) * 14',
      });
      api.connect(txt, expr, 0);
      return expr;
    },
  },
  {
    title: 'Envolvente ADSR sobre escala',
    category: 'Plantillas básicas',
    canvas: canvas(121),
    bg: { colorFondo: '#14161b' },
    build(api) {
      const txt = add(api, 0, 80, 120, {
        texto: 'PULSO',
        fuente: 'Archivo',
        tamaño: 152,
        peso: 800,
        color: '#ff6b4a',
      });
      const tr = add(api, 12, 340, 120, { pivote: 'Centro de límites' });
      const lfo = add(api, 27, 80, 320, {
        forma: 'Cuadrada',
        frecuencia: 0.8,
        amplitud: 1,
      });
      const env = add(api, 47, 320, 320, {
        ataque: 0.12,
        decaimiento: 0.25,
        sostenido: 0.45,
        liberación: 0.35,
        cicloBPM: true,
        división: '1',
      });
      api.connect(txt, tr, 0);
      api.connect(lfo, env, 0);
      api.mapParam(env, tr, 'escalaX', {
        amount: 0.35,
        offset: 0.85,
        mode: 'set',
      });
      api.mapParam(env, tr, 'escalaY', {
        amount: 0.35,
        offset: 0.85,
        mode: 'set',
      });
      return tr;
    },
  },
  {
    title: 'Señal suavizada en rotación',
    category: 'Plantillas básicas',
    canvas: canvas(122),
    bg: {
      colorFondo: '#edeae0',
      textura: 'Papel algodón',
      opacidadTextura: 0.06,
    },
    build(api) {
      const dial = add(api, 2, 80, 120, {
        inicioGrados: 0,
        finGrados: 360,
        pasoGrados: 30,
        radio: 290,
        formato: 'grados',
        orientación: 'tangente',
        fuente: 'JetBrains Mono',
        tamaño: 24,
        peso: 600,
        color: '#1b1d22',
      });
      const tr = add(api, 12, 340, 120, { pivote: 'Centro del lienzo' });
      const lfo = add(api, 27, 80, 320, {
        forma: 'Sierra',
        frecuencia: 0.5,
        amplitud: 1,
      });
      const smooth = add(api, 48, 320, 320, {
        entradaMin: -1,
        entradaMax: 1,
        salidaMin: -90,
        salidaMax: 90,
        suavizadoSubida: 0.78,
        suavizadoBajada: 0.86,
      });
      api.connect(dial, tr, 0);
      api.connect(lfo, smooth, 0);
      api.mapParam(smooth, tr, 'rotación', {
        amount: 1,
        offset: 0,
        mode: 'set',
      });
      return tr;
    },
  },
  {
    title: 'Marco editorial con texto en pie',
    category: 'Plantillas básicas',
    canvas: canvas(123),
    bg: {
      colorFondo: '#f5f1e8',
      textura: 'Papel prensa',
      opacidadTextura: 0.08,
    },
    build(api) {
      const txt = add(api, 0, 80, 120, {
        texto: 'EDICIÓN 01',
        fuente: 'Archivo',
        tamaño: 112,
        peso: 800,
        color: '#141518',
      });
      const wave = add(api, 13, 320, 120, {
        objetivo: 'Posición Y',
        forma: 'Seno',
        amplitud: 18,
        frecuencia: 0.35,
        velocidad: 2.2,
      });
      const paper = add(api, 31, 560, 120, {
        colorFondo: '#f5f1e8',
        textura: 'Papel prensa',
        opacidadTextura: 0.08,
      });
      const frame = add(api, 49, 800, 120, {
        forma: 'Marco',
        margen: 68,
        grosorBorde: 3,
        colorMarco: '#141518',
        colorBorde: '#164cde',
        marcasRegistro: true,
      });
      api.connect(txt, wave, 0);
      api.connect(wave, paper, 0);
      api.connect(paper, frame, 0);
      return frame;
    },
  },
  {
    title: 'Trama de puntos sobre tipografía',
    category: 'Plantillas básicas',
    canvas: canvas(124),
    bg: { colorFondo: '#f4efe6' },
    build(api) {
      const txt = add(api, 0, 80, 120, {
        texto: 'TRAMA',
        fuente: 'Archivo',
        tamaño: 186,
        peso: 900,
        color: '#111111',
      });
      const tr = add(api, 12, 320, 120, { pivote: 'Centro de límites' });
      const paper = add(api, 31, 560, 120, { colorFondo: '#f4efe6' });
      const half = add(api, 45, 800, 120, {
        modo: 'Puntos',
        tamañoCelda: 12,
        ángulo: 32,
        colorClaro: '#f4efe6',
        colorOscuro: '#141923',
        contraste: 1.25,
      });
      api.connect(txt, tr, 0);
      api.connect(tr, paper, 0);
      api.connect(paper, half, 0);
      api.setKey(tr, 'rotación', 0, -14, 'suave');
      api.setKey(tr, 'rotación', 5, 14, 'suave');
      api.setKey(tr, 'rotación', 10, -14, 'suave');
      return half;
    },
  },

  // =========================================================================
  // 2. POESÍA CINÉTICA (24)
  // =========================================================================
  {
    title: 'Verso que respira',
    category: 'Poesía cinética',
    canvas: canvas(201),
    bg: {
      colorFondo: '#101318',
      gradiente: 'Radial',
      colorSecundario: '#1d2430',
    },
    build(api) {
      const txt = add(api, 0, 80, 120, {
        texto: 'el tiempo\nrespira\ndespacio',
        fuente: 'Space Grotesk',
        tamaño: 88,
        peso: 500,
        color: '#eef1f4',
      });
      const tr = add(api, 12, 340, 120, { pivote: 'Centro de límites' });
      const col = add(api, 19, 580, 120, {
        modo: 'Por fila',
        paradas: ['#eef1f4', '#8fb8de'],
      });
      const lfo = add(api, 27, 80, 320, {
        forma: 'Seno',
        frecuencia: 0.25,
        amplitud: 1,
      });
      api.connect(txt, tr, 0);
      api.connect(tr, col, 0);
      api.mapParam(lfo, tr, 'escalaX', {
        amount: 0.08,
        offset: 1,
        mode: 'set',
      });
      api.mapParam(lfo, tr, 'escalaY', {
        amount: 0.08,
        offset: 1,
        mode: 'set',
      });
      return col;
    },
  },
  {
    title: 'Lectura escalonada por palabra',
    category: 'Poesía cinética',
    canvas: canvas(202),
    bg: {
      colorFondo: '#f5f1e8',
      textura: 'Papel algodón',
      opacidadTextura: 0.08,
    },
    build(api) {
      const txt = add(api, 0, 80, 120, {
        texto: 'lo que calla el agua',
        unidad: 'Palabra',
        fuente: 'Inter',
        tamaño: 72,
        peso: 600,
        color: '#1b2430',
      });
      const stag = add(api, 44, 340, 120, {
        progreso: 0,
        ventana: 0.38,
        curva: 'Suave',
        orden: 'Palabra',
        desplazamientoY: 42,
        escalaInicial: 0.82,
        rotaciónInicial: 4,
        opacidadInicial: 0,
      });
      api.connect(txt, stag, 0);
      api.setKey(stag, 'progreso', 0, 0, 'suave');
      api.setKey(stag, 'progreso', 4.5, 1, 'suave');
      api.setKey(stag, 'progreso', 8, 1, 'suave');
      api.setKey(stag, 'progreso', 10, 0, 'suave');
      return stag;
    },
  },
  {
    title: 'Contrapunto en dos líneas',
    category: 'Poesía cinética',
    canvas: canvas(203),
    bg: { colorFondo: '#141312' },
    build(api) {
      const a = add(api, 0, 80, 80, {
        texto: 'antes de partir',
        fuente: 'Archivo',
        tamaño: 76,
        peso: 700,
        color: '#f4efe6',
      });
      const b = add(api, 0, 80, 260, {
        texto: 'después de volver',
        fuente: 'Archivo',
        tamaño: 76,
        peso: 400,
        color: '#d98a6c',
      });
      const ta = add(api, 12, 320, 80, { ty: -80 });
      const tb = add(api, 12, 320, 260, { ty: 80 });
      const merge = add(api, 21, 560, 170, { orden: 'A sobre B' });
      api.connect(a, ta, 0);
      api.connect(b, tb, 0);
      api.connect(ta, merge, 0);
      api.connect(tb, merge, 1);
      api.setKey(ta, 'tx', 0, -140, 'suave');
      api.setKey(ta, 'tx', 5, 140, 'suave');
      api.setKey(ta, 'tx', 10, -140, 'suave');
      api.setKey(tb, 'tx', 0, 140, 'suave');
      api.setKey(tb, 'tx', 5, -140, 'suave');
      api.setKey(tb, 'tx', 10, 140, 'suave');
      return merge;
    },
  },
  {
    title: 'Silencio en cascada central',
    category: 'Poesía cinética',
    canvas: canvas(204),
    bg: {
      colorFondo: '#ece8df',
      textura: 'Papel prensa',
      opacidadTextura: 0.06,
    },
    build(api) {
      const txt = add(api, 0, 80, 120, {
        texto: 'silencio que abre',
        fuente: 'Space Grotesk',
        tamaño: 74,
        peso: 600,
        color: '#1e1f24',
      });
      const stag = add(api, 44, 340, 120, {
        progreso: 0.5,
        ventana: 0.45,
        curva: 'Desacelerar',
        orden: 'Centro',
        desplazamientoY: 56,
        escalaInicial: 0.6,
        rotaciónInicial: 8,
        opacidadInicial: 0.1,
      });
      const lfo = add(api, 27, 80, 320, {
        forma: 'Triángulo',
        frecuencia: 0.2,
        amplitud: 1,
      });
      api.connect(txt, stag, 0);
      api.mapParam(lfo, stag, 'progreso', {
        amount: 0.45,
        offset: 0.52,
        mode: 'set',
      });
      return stag;
    },
  },
  {
    title: 'Eco de una palabra breve',
    category: 'Poesía cinética',
    canvas: canvas(205),
    bg: { colorFondo: '#0e1116' },
    build(api) {
      const txt = add(api, 0, 80, 120, {
        texto: 'queda',
        fuente: 'Archivo',
        tamaño: 146,
        peso: 800,
        color: '#f2f0ea',
      });
      const wave = add(api, 13, 320, 120, {
        objetivo: 'Posición Y',
        forma: 'Seno',
        amplitud: 26,
        frecuencia: 0.4,
        velocidad: 1.8,
      });
      const echo = add(api, 41, 560, 120, {
        copias: 10,
        pasoPx: 26,
        ángulo: 90,
        escalaPaso: -0.025,
        opacidadInicio: 0.62,
        opacidadFin: 0.05,
        colorFinal: '#6b9ac4',
      });
      api.connect(txt, wave, 0);
      api.connect(wave, echo, 0);
      return echo;
    },
  },
  {
    title: 'Poema circular en marea',
    category: 'Poesía cinética',
    canvas: canvas(206),
    bg: {
      colorFondo: '#f2f0ea',
      textura: 'Papel algodón',
      opacidadTextura: 0.05,
    },
    build(api) {
      const txt = add(api, 0, 80, 100, {
        texto: 'marea que vuelve sin prisa • ',
        repetir: true,
        copias: 2,
        fuente: 'Inter',
        tamaño: 36,
        peso: 600,
        color: '#18364a',
      });
      const circ = add(api, 5, 80, 280, {
        primitiva: 'Círculo',
        radio: 320,
      });
      const onPath = add(api, 8, 360, 180, {
        espaciado: 3,
        alinearTangente: true,
        bucle: true,
      });
      api.connect(txt, onPath, 0);
      api.connect(circ, onPath, 1);
      api.setKey(onPath, 'inicioPorc', 0, 0, 'lineal');
      api.setKey(onPath, 'inicioPorc', 5, 100, 'lineal');
      api.setKey(onPath, 'inicioPorc', 10, 200, 'lineal');
      return onPath;
    },
  },
  {
    title: 'Lluvia de sílabas lentas',
    category: 'Poesía cinética',
    canvas: canvas(207),
    bg: {
      colorFondo: '#11161d',
      gradiente: 'Lineal',
      colorSecundario: '#1d2733',
    },
    build(api) {
      const part = add(api, 36, 200, 120, {
        texto: 'lluvia cae ',
        cantidad: 55,
        patrón: 'Lluvia',
        dispersión: 18,
        velocidad: 90,
        gravedad: 50,
        vida: 4.5,
        semilla: 207,
        fuente: 'IBM Plex Mono',
        tamaño: 28,
        peso: 500,
        color: '#c9dceb',
      });
      const col = add(api, 19, 460, 120, {
        modo: 'Por índice u',
        paradas: ['#c9dceb', '#698fa8'],
      });
      api.connect(part, col, 0);
      return col;
    },
  },
  {
    title: 'Frase en doble espejo vertical',
    category: 'Poesía cinética',
    canvas: canvas(208),
    bg: { colorFondo: '#f4f2ec' },
    build(api) {
      const txt = add(api, 0, 80, 120, {
        texto: 'cielo / espejo',
        fuente: 'Space Grotesk',
        tamaño: 72,
        peso: 600,
        color: '#1b2028',
      });
      const wave = add(api, 13, 320, 120, {
        objetivo: 'Posición Y',
        forma: 'Seno',
        amplitud: 18,
        frecuencia: 0.3,
        velocidad: 1.4,
      });
      const sym = add(api, 14, 560, 120, {
        modo: 'Espejo Y',
        ejeY: 0.5,
        espejarGlifos: true,
      });
      api.connect(txt, wave, 0);
      api.connect(wave, sym, 0);
      return sym;
    },
  },
  {
    title: 'Sombra tipográfica que se abre',
    category: 'Poesía cinética',
    canvas: canvas(209),
    bg: { colorFondo: '#141517' },
    build(api) {
      const txt = add(api, 0, 80, 120, {
        texto: 'abrir la voz',
        fuente: 'Archivo',
        tamaño: 92,
        peso: 700,
        color: '#f2ece1',
      });
      const cl = add(api, 15, 340, 120, {
        copias: 6,
        distribución: 'Lineal',
        dx: 0,
        dy: 18,
        dOpacidad: -0.14,
      });
      const lfo = add(api, 27, 80, 320, {
        forma: 'Seno',
        frecuencia: 0.25,
        amplitud: 1,
      });
      api.connect(txt, cl, 0);
      api.mapParam(lfo, cl, 'dy', { amount: 22, offset: 28, mode: 'set' });
      return cl;
    },
  },
  {
    title: 'Verso sobre curva ascendente',
    category: 'Poesía cinética',
    canvas: canvas(210),
    bg: {
      colorFondo: '#f6f3ec',
      textura: 'Papel algodón',
      opacidadTextura: 0.06,
    },
    build(api) {
      const txt = add(api, 0, 80, 100, {
        texto: 'todo peso se vuelve aire • ',
        repetir: true,
        copias: 2,
        fuente: 'Inter',
        tamaño: 34,
        peso: 600,
        color: '#22262d',
      });
      const bez = add(api, 6, 80, 280, {
        cerrada: false,
        suavizado: 0.9,
        tensión: 0.45,
      });
      const onPath = add(api, 8, 360, 180, {
        espaciado: 3,
        alinearTangente: true,
        bucle: true,
      });
      api.connect(txt, onPath, 0);
      api.connect(bez, onPath, 1);
      api.setKey(onPath, 'inicioPorc', 0, 0, 'lineal');
      api.setKey(onPath, 'inicioPorc', 5, 100, 'lineal');
      api.setKey(onPath, 'inicioPorc', 10, 200, 'lineal');
      return onPath;
    },
  },
  {
    title: 'Cadencia por carácter en seno',
    category: 'Poesía cinética',
    canvas: canvas(211),
    bg: { colorFondo: '#0e1116' },
    build(api) {
      const txt = add(api, 0, 80, 120, {
        texto: 'cada letra espera',
        fuente: 'Space Grotesk',
        tamaño: 68,
        peso: 600,
        color: '#f0e7d8',
      });
      const expr = add(api, 26, 340, 120, {
        y: 'y + sin(u * 12 + t * 2.2) * 32',
        rot: 'cos(u * 12 + t * 2.2) * 10',
      });
      api.connect(txt, expr, 0);
      return expr;
    },
  },
  {
    title: 'Pausa y acento con envolvente',
    category: 'Poesía cinética',
    canvas: canvas(212),
    bg: { colorFondo: '#f4efe6' },
    build(api) {
      const txt = add(api, 0, 80, 120, {
        texto: 'latido',
        fuente: 'Archivo',
        tamaño: 148,
        peso: 800,
        color: '#b83227',
      });
      const tr = add(api, 12, 340, 120, { pivote: 'Centro de límites' });
      const lfo = add(api, 27, 80, 320, {
        forma: 'Pulso',
        frecuencia: 0.75,
        amplitud: 1,
      });
      const env = add(api, 47, 320, 320, {
        ataque: 0.08,
        decaimiento: 0.3,
        sostenido: 0.25,
        liberación: 0.45,
        cicloBPM: true,
        división: '1',
      });
      api.connect(txt, tr, 0);
      api.connect(lfo, env, 0);
      api.mapParam(env, tr, 'escalaY', {
        amount: 0.38,
        offset: 0.9,
        mode: 'set',
      });
      return tr;
    },
  },
  {
    title: 'Dos versos cruzados en fusión',
    category: 'Poesía cinética',
    canvas: canvas(213),
    bg: { colorFondo: '#101216' },
    build(api) {
      const a = add(api, 1, 80, 80, {
        texto: 'sombra ',
        filas: 8,
        columnas: 6,
        interlineado: 90,
        fuente: 'Archivo',
        tamaño: 54,
        peso: 700,
        color: '#f2f2f2',
      });
      const b = add(api, 1, 80, 260, {
        texto: 'claridad ',
        filas: 8,
        columnas: 6,
        interlineado: 90,
        fuente: 'Archivo',
        tamaño: 54,
        peso: 700,
        color: '#73b3ff',
      });
      const wa = add(api, 13, 320, 80, {
        objetivo: 'Posición X',
        amplitud: 38,
        frecuencia: 0.3,
        velocidad: 1.5,
      });
      const wb = add(api, 13, 320, 260, {
        objetivo: 'Posición X',
        amplitud: -38,
        frecuencia: 0.3,
        velocidad: 1.5,
      });
      const bl = add(api, 22, 560, 170, { modo: 'Diferencia', opacidadB: 0.9 });
      api.connect(a, wa, 0);
      api.connect(b, wb, 0);
      api.connect(wa, bl, 0);
      api.connect(wb, bl, 1);
      return bl;
    },
  },
  {
    title: 'Anillos de memoria concéntrica',
    category: 'Poesía cinética',
    canvas: canvas(214),
    bg: { colorFondo: '#f5f1e8', viñeta: 0.14 },
    build(api) {
      const txt = add(api, 0, 80, 120, {
        texto: 'eco',
        fuente: 'Inter',
        tamaño: 24,
        peso: 600,
        color: '#20242c',
      });
      const rings = add(api, 9, 340, 120, {
        anillos: [
          {
            texto: 'todo nombre guarda un eco • ',
            radio: 180,
            ánguloInicio: -90,
            invertirLectura: false,
            tamaño: 24,
            peso: 600,
            tracking: 2,
          },
          {
            texto: 'toda pausa abre otro tiempo • ',
            radio: 275,
            ánguloInicio: 40,
            invertirLectura: true,
            tamaño: 26,
            peso: 600,
            tracking: 2,
          },
          {
            texto: 'la memoria vuelve en círculos • ',
            radio: 370,
            ánguloInicio: 160,
            invertirLectura: false,
            tamaño: 28,
            peso: 700,
            tracking: 2,
          },
        ],
        fuente: 'Inter',
        color: '#20242c',
      });
      api.connect(txt, rings, 0);
      api.setKey(rings, 'rotaciónGlobal', 0, 0, 'lineal');
      api.setKey(rings, 'rotaciónGlobal', 10, -180, 'lineal');
      return rings;
    },
  },
  {
    title: 'Grilla de mantra en oleaje',
    category: 'Poesía cinética',
    canvas: canvas(215),
    bg: {
      colorFondo: '#13161b',
      textura: 'Grano fílmico',
      opacidadTextura: 0.06,
    },
    build(api) {
      const grid = add(api, 1, 80, 120, {
        texto: 'calma ',
        filas: 12,
        columnas: 14,
        tracking: 4,
        interlineado: 68,
        fuente: 'Space Grotesk',
        tamaño: 34,
        peso: 500,
        color: '#dce6f0',
      });
      const wave = add(api, 13, 340, 120, {
        objetivo: 'Tracking por fila',
        forma: 'Seno',
        amplitud: 24,
        frecuencia: 0.28,
        velocidad: 1.6,
        variableEje: 'row',
      });
      api.connect(grid, wave, 0);
      return wave;
    },
  },
  {
    title: 'Aparición por umbral de niebla',
    category: 'Poesía cinética',
    canvas: canvas(216),
    bg: { colorFondo: '#0e1114' },
    build(api) {
      const txt = add(api, 0, 80, 100, {
        texto: 'entre la niebla\nnace un nombre',
        fuente: 'Inter',
        tamaño: 72,
        peso: 600,
        color: '#edf2f7',
      });
      const fld = add(api, 4, 80, 280, {
        algoritmo: 'FBM',
        escalaX: 2.0,
        escalaY: 2.0,
        octavas: 3,
        velocidad: 0.2,
        semilla: 216,
      });
      const mask = add(api, 23, 360, 180, {
        operador: 'UMBRAL >',
        umbralMin: 0.35,
        granularidad: 'Carácter',
        acciónOcultar: 'Alfa',
      });
      api.connect(txt, mask, 0);
      api.connect(fld, mask, 1);
      api.setKey(mask, 'umbralMin', 0, 0.72, 'suave');
      api.setKey(mask, 'umbralMin', 5, 0.12, 'suave');
      api.setKey(mask, 'umbralMin', 10, 0.72, 'suave');
      return mask;
    },
  },
  {
    title: 'Línea de horizonte en deriva',
    category: 'Poesía cinética',
    canvas: canvas(217),
    bg: {
      colorFondo: '#f4efe6',
      textura: 'Papel prensa',
      opacidadTextura: 0.06,
    },
    build(api) {
      const txt = add(api, 0, 80, 100, {
        texto: 'horizonte lento',
        fuente: 'Archivo',
        tamaño: 84,
        peso: 600,
        color: '#20262e',
      });
      const fld = add(api, 4, 80, 280, {
        algoritmo: 'Ondas seno',
        escalaX: 1.8,
        escalaY: 1.8,
        velocidad: 0.25,
        semilla: 217,
      });
      const disp = add(api, 16, 360, 180, {
        fuerzaX: 24,
        fuerzaY: 36,
        modoVector: 'Escalar',
        rotarPorCampo: 8,
      });
      api.connect(txt, disp, 0);
      api.connect(fld, disp, 1);
      return disp;
    },
  },
  {
    title: 'Verso que gira sobre su eje',
    category: 'Poesía cinética',
    canvas: canvas(218),
    bg: { colorFondo: '#111419' },
    build(api) {
      const txt = add(api, 0, 80, 120, {
        texto: 'volver al centro',
        fuente: 'Space Grotesk',
        tamaño: 82,
        peso: 700,
        color: '#f2e8d5',
      });
      const tr = add(api, 12, 320, 120, { pivote: 'Por carácter' });
      const wave = add(api, 13, 560, 120, {
        objetivo: 'Rotación',
        forma: 'Seno',
        amplitud: 28,
        frecuencia: 0.35,
        velocidad: 1.8,
      });
      api.connect(txt, tr, 0);
      api.connect(tr, wave, 0);
      return wave;
    },
  },
  {
    title: 'Palabra en cascada elástica',
    category: 'Poesía cinética',
    canvas: canvas(219),
    bg: { colorFondo: '#f5f2eb' },
    build(api) {
      const txt = add(api, 0, 80, 120, {
        texto: 'despertar',
        fuente: 'Archivo',
        tamaño: 118,
        peso: 800,
        color: '#183a37',
      });
      const stag = add(api, 44, 340, 120, {
        progreso: 0,
        ventana: 0.35,
        curva: 'Elástica',
        orden: 'Lineal',
        desplazamientoY: 64,
        escalaInicial: 0.3,
        rotaciónInicial: -22,
        opacidadInicial: 0,
      });
      api.connect(txt, stag, 0);
      api.setKey(stag, 'progreso', 0, 0.25, 'lineal');
      api.setKey(stag, 'progreso', 2.2, 1, 'lineal');
      api.setKey(stag, 'progreso', 7.5, 1, 'lineal');
      api.setKey(stag, 'progreso', 10, 0.25, 'lineal');
      return stag;
    },
  },
  {
    title: 'Estrofa revelada por compuerta',
    category: 'Poesía cinética',
    canvas: canvas(220),
    bg: { colorFondo: '#101319' },
    build(api) {
      const txt = add(api, 0, 80, 120, {
        texto: 'noche clara',
        fuente: 'Inter',
        tamaño: 108,
        peso: 600,
        color: '#e5ecf5',
      });
      const stag = add(api, 44, 340, 120, {
        progreso: 0.5,
        ventana: 0.4,
        curva: 'Suave',
        orden: 'Aleatorio',
        desplazamientoY: 36,
        escalaInicial: 0.7,
        rotaciónInicial: 10,
        opacidadInicial: 0,
      });
      const lfo = add(api, 27, 80, 320, {
        forma: 'Seno',
        frecuencia: 0.2,
        amplitud: 1,
      });
      const smooth = add(api, 48, 320, 320, {
        entradaMin: -1,
        entradaMax: 1,
        salidaMin: 0.08,
        salidaMax: 0.98,
        suavizadoSubida: 0.8,
        suavizadoBajada: 0.85,
      });
      api.connect(txt, stag, 0);
      api.connect(lfo, smooth, 0);
      api.mapParam(smooth, stag, 'progreso', {
        amount: 1,
        offset: 0,
        mode: 'set',
      });
      return stag;
    },
  },
  {
    title: 'Poema orbital en tres tiempos',
    category: 'Poesía cinética',
    canvas: canvas(221),
    bg: { colorFondo: '#f4f0e6' },
    build(api) {
      const txt = add(api, 0, 80, 100, {
        texto: 'luna • agua • piedra • ',
        repetir: true,
        copias: 4,
        fuente: 'Space Grotesk',
        tamaño: 28,
        peso: 600,
        color: '#1b1d24',
      });
      const sp = add(api, 7, 80, 280, {
        tipo: 'Arquímedes',
        vueltas: 2.5,
        radioInicio: 70,
        radioFin: 390,
      });
      const onPath = add(api, 8, 360, 180, {
        espaciado: 4,
        alinearTangente: true,
        bucle: true,
      });
      api.connect(txt, onPath, 0);
      api.connect(sp, onPath, 1);
      api.setKey(onPath, 'inicioPorc', 0, 0, 'lineal');
      api.setKey(onPath, 'inicioPorc', 5, 100, 'lineal');
      api.setKey(onPath, 'inicioPorc', 10, 200, 'lineal');
      return onPath;
    },
  },
  {
    title: 'Vórtice de lectura serena',
    category: 'Poesía cinética',
    canvas: canvas(222),
    bg: { colorFondo: '#0d1016' },
    build(api) {
      const grid = add(api, 1, 80, 120, {
        texto: 'aire ',
        filas: 10,
        columnas: 12,
        tracking: 8,
        interlineado: 68,
        fuente: 'IBM Plex Mono',
        tamaño: 28,
        peso: 500,
        color: '#d8e4ef',
      });
      const att = add(api, 43, 340, 120, {
        modo: 'Vórtice',
        radio: 420,
        fuerza: 0.4,
        rotarTangente: 22,
        escalarProximidad: 0.25,
      });
      const lfo = add(api, 27, 80, 320, {
        forma: 'Seno',
        frecuencia: 0.25,
        amplitud: 1,
      });
      api.connect(grid, att, 0);
      api.mapParam(lfo, att, 'rotarTangente', {
        amount: 28,
        offset: 18,
        mode: 'set',
      });
      return att;
    },
  },
  {
    title: 'Verso tipográfico con halo suave',
    category: 'Poesía cinética',
    canvas: canvas(223),
    bg: { colorFondo: '#0c0e12' },
    build(api) {
      const txt = add(api, 0, 80, 120, {
        texto: 'luz mínima',
        fuente: 'Archivo',
        tamaño: 122,
        peso: 700,
        color: '#fff7e6',
      });
      const wave = add(api, 13, 320, 120, {
        objetivo: 'Posición Y',
        forma: 'Seno',
        amplitud: 20,
        frecuencia: 0.35,
        velocidad: 2.0,
      });
      const paper = add(api, 31, 560, 120, {
        colorFondo: '#0c0e12',
        viñeta: 0.25,
      });
      const fx = add(api, 32, 800, 120, {
        resplandor: 0.55,
        aberraciónCromática: 2,
      });
      api.connect(txt, wave, 0);
      api.connect(wave, paper, 0);
      api.connect(paper, fx, 0);
      return fx;
    },
  },
  {
    title: 'Estampa de verso con marco',
    category: 'Poesía cinética',
    canvas: canvas(224),
    bg: {
      colorFondo: '#f5efe4',
      textura: 'Papel algodón',
      opacidadTextura: 0.08,
    },
    build(api) {
      const txt = add(api, 0, 80, 120, {
        texto: 'todo lo breve\npermanece',
        unidad: 'Palabra',
        fuente: 'Inter',
        tamaño: 72,
        peso: 600,
        color: '#181a1f',
      });
      const stag = add(api, 44, 320, 120, {
        progreso: 0,
        ventana: 0.45,
        curva: 'Suave',
        orden: 'Palabra',
        desplazamientoY: 32,
        escalaInicial: 0.9,
        rotaciónInicial: 0,
        opacidadInicial: 0,
      });
      const paper = add(api, 31, 560, 120, {
        colorFondo: '#f5efe4',
        textura: 'Papel algodón',
        opacidadTextura: 0.08,
      });
      const frame = add(api, 49, 800, 120, {
        forma: 'Arco',
        margen: 64,
        grosorBorde: 2,
        colorMarco: '#181a1f',
        colorBorde: '#a84a2d',
        marcasRegistro: true,
      });
      api.connect(txt, stag, 0);
      api.connect(stag, paper, 0);
      api.connect(paper, frame, 0);
      api.setKey(stag, 'progreso', 0, 0, 'suave');
      api.setKey(stag, 'progreso', 4, 1, 'suave');
      api.setKey(stag, 'progreso', 8, 1, 'suave');
      api.setKey(stag, 'progreso', 10, 0, 'suave');
      return frame;
    },
  },

  // =========================================================================
  // 3. MUTACIONES Y MORPHING (24)
  // =========================================================================
  {
    title: 'Morphing círculo a estrella',
    category: 'Mutaciones y morphing',
    canvas: canvas(301),
    bg: { colorFondo: '#0e1116' },
    build(api) {
      const txt = add(api, 0, 80, 80, {
        texto: 'FORMA • ',
        repetir: true,
        copias: 4,
        fuente: 'Archivo',
        tamaño: 32,
        peso: 700,
        color: '#f2f5f9',
      });
      const s1 = add(api, 5, 80, 240, { primitiva: 'Círculo', radio: 310 });
      const s2 = add(api, 5, 80, 400, {
        primitiva: 'Estrella',
        radio: 340,
        lados: 6,
      });
      const morph = add(api, 40, 320, 320, { progreso: 0.5, cerrar: true });
      const lfo = add(api, 27, 80, 560, {
        forma: 'Seno',
        frecuencia: 0.25,
        amplitud: 1,
      });
      const onPath = add(api, 8, 560, 180, {
        espaciado: 6,
        alinearTangente: true,
        bucle: true,
      });
      api.connect(s1, morph, 0);
      api.connect(s2, morph, 1);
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
    title: 'Morphing polígono a infinito',
    category: 'Mutaciones y morphing',
    canvas: canvas(302),
    bg: { colorFondo: '#f4f1ea' },
    build(api) {
      const txt = add(api, 0, 80, 80, {
        texto: 'BUCLE • ',
        repetir: true,
        copias: 4,
        fuente: 'Space Grotesk',
        tamaño: 30,
        peso: 700,
        color: '#181e28',
      });
      const s1 = add(api, 5, 80, 240, {
        primitiva: 'Polígono',
        radio: 310,
        lados: 6,
      });
      const s2 = add(api, 5, 80, 400, { primitiva: 'Infinito', radio: 340 });
      const morph = add(api, 40, 320, 320, { progreso: 0, cerrar: true });
      const onPath = add(api, 8, 560, 180, {
        espaciado: 5,
        alinearTangente: true,
        bucle: true,
      });
      api.connect(s1, morph, 0);
      api.connect(s2, morph, 1);
      api.connect(txt, onPath, 0);
      api.connect(morph, onPath, 1);
      api.setKey(morph, 'progreso', 0, 0, 'lineal');
      api.setKey(morph, 'progreso', 2.5, 1, 'lineal');
      api.setKey(morph, 'progreso', 5, 0, 'lineal');
      api.setKey(morph, 'progreso', 7.5, 1, 'lineal');
      api.setKey(morph, 'progreso', 10, 0, 'lineal');
      return onPath;
    },
  },
  {
    title: 'Morphing ave a pez',
    category: 'Mutaciones y morphing',
    canvas: canvas(303),
    bg: {
      colorFondo: '#11161f',
      gradiente: 'Radial',
      colorSecundario: '#1f2b3a',
    },
    build(api) {
      const txt = add(api, 0, 80, 80, {
        texto: 'VUELO • ',
        repetir: true,
        copias: 4,
        fuente: 'Inter',
        tamaño: 28,
        peso: 700,
        color: '#60e4cc',
      });
      const s1 = add(api, 5, 80, 240, { primitiva: 'Ave', radio: 320 });
      const s2 = add(api, 5, 80, 400, { primitiva: 'Pez', radio: 320 });
      const morph = add(api, 40, 320, 320, { progreso: 0.5, cerrar: true });
      const lfo = add(api, 27, 80, 560, {
        forma: 'Triángulo',
        frecuencia: 0.2,
        amplitud: 1,
      });
      const onPath = add(api, 8, 560, 180, {
        espaciado: 4,
        alinearTangente: true,
        bucle: true,
      });
      api.connect(s1, morph, 0);
      api.connect(s2, morph, 1);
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
    title: 'Morphing Lissajous a superelipse',
    category: 'Mutaciones y morphing',
    canvas: canvas(304),
    bg: { colorFondo: '#f5f2e9' },
    build(api) {
      const txt = add(api, 0, 80, 80, {
        texto: 'CURVA • ',
        repetir: true,
        copias: 4,
        fuente: 'Archivo',
        tamaño: 30,
        peso: 700,
        color: '#1b1d21',
      });
      const s1 = add(api, 5, 80, 240, {
        primitiva: 'Lissajous',
        radio: 310,
        paramA: 3,
        paramB: 4,
      });
      const s2 = add(api, 5, 80, 400, { primitiva: 'Superelipse', radio: 310 });
      const morph = add(api, 40, 320, 320, { progreso: 0.5, cerrar: true });
      const lfo = add(api, 27, 80, 560, {
        forma: 'Seno',
        frecuencia: 0.3,
        amplitud: 1,
      });
      const onPath = add(api, 8, 560, 180, {
        espaciado: 5,
        alinearTangente: true,
        bucle: true,
      });
      api.connect(s1, morph, 0);
      api.connect(s2, morph, 1);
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
    title: 'Morphing espiral a círculo',
    category: 'Mutaciones y morphing',
    canvas: canvas(305),
    bg: { colorFondo: '#0e1014' },
    build(api) {
      const txt = add(api, 0, 80, 80, {
        texto: 'EJE • ',
        repetir: true,
        copias: 5,
        fuente: 'IBM Plex Mono',
        tamaño: 28,
        peso: 600,
        color: '#ffcf5c',
      });
      const sp = add(api, 7, 80, 240, {
        tipo: 'Arquímedes',
        vueltas: 2,
        radioInicio: 40,
        radioFin: 340,
      });
      const c = add(api, 5, 80, 400, { primitiva: 'Círculo', radio: 300 });
      const morph = add(api, 40, 320, 320, { progreso: 0.5, cerrar: false });
      const lfo = add(api, 27, 80, 560, {
        forma: 'Seno',
        frecuencia: 0.25,
        amplitud: 1,
      });
      const onPath = add(api, 8, 560, 180, {
        espaciado: 5,
        alinearTangente: true,
        bucle: true,
      });
      api.connect(sp, morph, 0);
      api.connect(c, morph, 1);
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
    title: 'Morphing mariposa a serpiente',
    category: 'Mutaciones y morphing',
    canvas: canvas(306),
    bg: {
      colorFondo: '#f4efe6',
      textura: 'Papel algodón',
      opacidadTextura: 0.06,
    },
    build(api) {
      const txt = add(api, 0, 80, 80, {
        texto: 'MUTA • ',
        repetir: true,
        copias: 5,
        fuente: 'Space Grotesk',
        tamaño: 28,
        peso: 700,
        color: '#2c1e26',
      });
      const s1 = add(api, 5, 80, 240, { primitiva: 'Mariposa', radio: 300 });
      const s2 = add(api, 5, 80, 400, { primitiva: 'Serpiente', radio: 310 });
      const morph = add(api, 40, 320, 320, { progreso: 0, cerrar: false });
      const onPath = add(api, 8, 560, 180, {
        espaciado: 6,
        alinearTangente: true,
        bucle: true,
      });
      api.connect(s1, morph, 0);
      api.connect(s2, morph, 1);
      api.connect(txt, onPath, 0);
      api.connect(morph, onPath, 1);
      api.setKey(morph, 'progreso', 0, 0, 'lineal');
      api.setKey(morph, 'progreso', 2.5, 1, 'lineal');
      api.setKey(morph, 'progreso', 5, 0, 'lineal');
      api.setKey(morph, 'progreso', 7.5, 1, 'lineal');
      api.setKey(morph, 'progreso', 10, 0, 'lineal');
      return onPath;
    },
  },
  {
    title: 'Silueta circular con onda',
    category: 'Mutaciones y morphing',
    canvas: canvas(307),
    bg: { colorFondo: '#101318' },
    build(api) {
      const txt = add(api, 0, 80, 80, {
        texto: 'ONDA • ',
        repetir: true,
        copias: 4,
        fuente: 'Archivo',
        tamaño: 32,
        peso: 700,
        color: '#e8eef5',
      });
      const circ = add(api, 5, 80, 240, { primitiva: 'Círculo', radio: 300 });
      const fld = add(api, 4, 80, 400, {
        algoritmo: 'Simplex',
        velocidad: 0.3,
        semilla: 307,
      });
      const warp = add(api, 39, 320, 320, {
        modo: 'Onda',
        amplitud: 44,
        frecuencia: 0.02,
        velocidad: 1.4,
        semilla: 307,
      });
      const onPath = add(api, 8, 560, 180, {
        espaciado: 5,
        alinearTangente: true,
        bucle: true,
      });
      api.connect(circ, warp, 0);
      api.connect(fld, warp, 1);
      api.connect(txt, onPath, 0);
      api.connect(warp, onPath, 1);
      return onPath;
    },
  },
  {
    title: 'Silueta poligonal con torsión',
    category: 'Mutaciones y morphing',
    canvas: canvas(308),
    bg: { colorFondo: '#f4f0e8' },
    build(api) {
      const txt = add(api, 0, 80, 80, {
        texto: 'GIRO • ',
        repetir: true,
        copias: 4,
        fuente: 'Space Grotesk',
        tamaño: 30,
        peso: 700,
        color: '#1b2029',
      });
      const poly = add(api, 5, 80, 240, {
        primitiva: 'Polígono',
        radio: 310,
        lados: 5,
      });
      const fld = add(api, 4, 80, 400, {
        algoritmo: 'Anillos',
        velocidad: 0.25,
        semilla: 308,
      });
      const warp = add(api, 39, 320, 320, {
        modo: 'Torsión',
        amplitud: 58,
        frecuencia: 0.015,
        velocidad: 1.2,
        semilla: 308,
      });
      const onPath = add(api, 8, 560, 180, {
        espaciado: 5,
        alinearTangente: true,
        bucle: true,
      });
      api.connect(poly, warp, 0);
      api.connect(fld, warp, 1);
      api.connect(txt, onPath, 0);
      api.connect(warp, onPath, 1);
      return onPath;
    },
  },
  {
    title: 'Silueta estrella deformada por campo',
    category: 'Mutaciones y morphing',
    canvas: canvas(309),
    bg: { colorFondo: '#13161b' },
    build(api) {
      const txt = add(api, 0, 80, 80, {
        texto: 'CAMPO ',
        repetir: true,
        copias: 4,
        fuente: 'Archivo',
        tamaño: 30,
        peso: 700,
        color: '#ff6b4a',
      });
      const st = add(api, 5, 80, 240, {
        primitiva: 'Estrella',
        radio: 330,
        lados: 5,
      });
      const fld = add(api, 4, 80, 400, {
        algoritmo: 'FBM',
        velocidad: 0.3,
        semilla: 309,
      });
      const warp = add(api, 39, 320, 320, {
        modo: 'Campo',
        amplitud: 52,
        frecuencia: 0.018,
        velocidad: 1.3,
        semilla: 309,
      });
      const onPath = add(api, 8, 560, 180, {
        espaciado: 4,
        alinearTangente: true,
        bucle: true,
      });
      api.connect(st, warp, 0);
      api.connect(fld, warp, 1);
      api.connect(txt, onPath, 0);
      api.connect(warp, onPath, 1);
      return onPath;
    },
  },
  {
    title: 'Silueta infinito con ruido suave',
    category: 'Mutaciones y morphing',
    canvas: canvas(310),
    bg: { colorFondo: '#f4f2ec' },
    build(api) {
      const txt = add(api, 0, 80, 80, {
        texto: 'FLUJO ',
        repetir: true,
        copias: 4,
        fuente: 'Inter',
        tamaño: 30,
        peso: 700,
        color: '#164cde',
      });
      const inf = add(api, 5, 80, 240, { primitiva: 'Infinito', radio: 340 });
      const fld = add(api, 4, 80, 400, {
        algoritmo: 'Simplex',
        velocidad: 0.2,
        semilla: 310,
      });
      const warp = add(api, 39, 320, 320, {
        modo: 'Ruido',
        amplitud: 38,
        frecuencia: 0.02,
        velocidad: 1.1,
        semilla: 310,
      });
      const onPath = add(api, 8, 560, 180, {
        espaciado: 5,
        alinearTangente: true,
        bucle: true,
      });
      api.connect(inf, warp, 0);
      api.connect(fld, warp, 1);
      api.connect(txt, onPath, 0);
      api.connect(warp, onPath, 1);
      return onPath;
    },
  },
  {
    title: 'Decodificación por desplazamiento César',
    category: 'Mutaciones y morphing',
    canvas: canvas(311),
    bg: { colorFondo: '#0e1116', textura: 'Líneas CRT', opacidadTextura: 0.06 },
    build(api) {
      const txt = add(api, 0, 80, 120, {
        texto: 'SISTEMA VIVO',
        fuente: 'IBM Plex Mono',
        tamaño: 88,
        peso: 700,
        color: '#60e4cc',
      });
      const mut = add(api, 30, 340, 120, {
        operación: 'Desplazamiento César',
        progreso: 0.5,
        semilla: 311,
      });
      const lfo = add(api, 27, 80, 320, {
        forma: 'Triángulo',
        frecuencia: 0.25,
        amplitud: 1,
      });
      api.connect(txt, mut, 0);
      api.connect(lfo, mut, 1);
      api.mapParam(lfo, mut, 'progreso', {
        amount: 0.48,
        offset: 0.5,
        mode: 'set',
      });
      return mut;
    },
  },
  {
    title: 'Permutación progresiva por semilla',
    category: 'Mutaciones y morphing',
    canvas: canvas(312),
    bg: { colorFondo: '#f4f0e8' },
    build(api) {
      const txt = add(api, 0, 80, 120, {
        texto: 'ORDEN / CAOS',
        fuente: 'Archivo',
        tamaño: 92,
        peso: 800,
        color: '#191d24',
      });
      const mut = add(api, 30, 340, 120, {
        operación: 'Permutación por semilla',
        progreso: 0.5,
        semilla: 312,
      });
      const lfo = add(api, 27, 80, 320, {
        forma: 'Seno',
        frecuencia: 0.22,
        amplitud: 1,
      });
      api.connect(txt, mut, 0);
      api.connect(lfo, mut, 1);
      api.mapParam(lfo, mut, 'progreso', {
        amount: 0.48,
        offset: 0.5,
        mode: 'set',
      });
      return mut;
    },
  },
  {
    title: 'Revelado progresivo de cadena',
    category: 'Mutaciones y morphing',
    canvas: canvas(313),
    bg: { colorFondo: '#111419' },
    build(api) {
      const txt = add(api, 0, 80, 120, {
        texto: 'CÓDIGO ABIERTO',
        fuente: 'JetBrains Mono',
        tamaño: 82,
        peso: 700,
        color: '#f2f5f9',
      });
      const mut = add(api, 30, 340, 120, {
        operación: 'Revelado progresivo',
        progreso: 0.5,
        semilla: 313,
        sustituto: '·',
      });
      const lfo = add(api, 27, 80, 320, {
        forma: 'Sierra',
        frecuencia: 0.28,
        amplitud: 1,
      });
      api.connect(txt, mut, 0);
      api.connect(lfo, mut, 1);
      api.mapParam(lfo, mut, 'progreso', {
        amount: 0.5,
        offset: 0.5,
        mode: 'set',
      });
      return mut;
    },
  },
  {
    title: 'Sustitución condicional de glifos',
    category: 'Mutaciones y morphing',
    canvas: canvas(314),
    bg: { colorFondo: '#f5f2e9' },
    build(api) {
      const grid = add(api, 1, 80, 120, {
        texto: 'SEÑAL ',
        filas: 10,
        columnas: 12,
        tracking: 6,
        interlineado: 70,
        fuente: 'IBM Plex Mono',
        tamaño: 32,
        peso: 700,
        color: '#1b1d22',
      });
      const mut = add(api, 30, 340, 120, {
        operación: 'Sustitución condicional',
        progreso: 0.4,
        semilla: 314,
        sustituto: '▪',
      });
      const lfo = add(api, 27, 80, 320, {
        forma: 'Seno',
        frecuencia: 0.3,
        amplitud: 1,
      });
      api.connect(grid, mut, 0);
      api.connect(lfo, mut, 1);
      api.mapParam(lfo, mut, 'progreso', {
        amount: 0.4,
        offset: 0.45,
        mode: 'set',
      });
      return mut;
    },
  },
  {
    title: 'Inversión gradual de orden',
    category: 'Mutaciones y morphing',
    canvas: canvas(315),
    bg: { colorFondo: '#0d1015' },
    build(api) {
      const txt = add(api, 0, 80, 120, {
        texto: 'REFLEJO INVERSO',
        fuente: 'Space Grotesk',
        tamaño: 76,
        peso: 700,
        color: '#f2e8d5',
      });
      const mut = add(api, 30, 340, 120, {
        operación: 'Inversión de orden',
        progreso: 0.5,
        semilla: 315,
      });
      const lfo = add(api, 27, 80, 320, {
        forma: 'Triángulo',
        frecuencia: 0.2,
        amplitud: 1,
      });
      api.connect(txt, mut, 0);
      api.connect(lfo, mut, 1);
      api.mapParam(lfo, mut, 'progreso', {
        amount: 0.5,
        offset: 0.5,
        mode: 'set',
      });
      return mut;
    },
  },
  {
    title: 'Ruido alfabético con suavizado',
    category: 'Mutaciones y morphing',
    canvas: canvas(316),
    bg: { colorFondo: '#14171d' },
    build(api) {
      const txt = add(api, 0, 80, 120, {
        texto: 'MUTACIÓN',
        fuente: 'Archivo',
        tamaño: 112,
        peso: 800,
        color: '#ff6b4a',
      });
      const lfo = add(api, 27, 80, 320, {
        forma: 'Seno',
        frecuencia: 0.65,
        amplitud: 1,
      });
      const smooth = add(api, 48, 300, 320, {
        entradaMin: -1,
        entradaMax: 1,
        salidaMin: 0,
        salidaMax: 0.9,
        suavizadoSubida: 0.8,
        suavizadoBajada: 0.86,
      });
      const mut = add(api, 30, 520, 160, {
        operación: 'Ruido alfabético',
        progreso: 0.4,
        semilla: 316,
      });
      api.connect(txt, mut, 0);
      api.connect(lfo, smooth, 0);
      api.connect(smooth, mut, 1);
      api.mapParam(smooth, mut, 'progreso', {
        amount: 1,
        offset: 0,
        mode: 'set',
      });
      return mut;
    },
  },
  {
    title: 'Contorno de campo Simplex con texto',
    category: 'Mutaciones y morphing',
    canvas: canvas(317),
    bg: { colorFondo: '#f4efe6' },
    build(api) {
      const txt = add(api, 0, 80, 80, {
        texto: 'BORDE ',
        repetir: true,
        copias: 4,
        fuente: 'Archivo',
        tamaño: 28,
        peso: 700,
        color: '#1b1d22',
      });
      const fld = add(api, 4, 80, 260, {
        algoritmo: 'Simplex',
        escalaX: 2.0,
        escalaY: 2.0,
        velocidad: 0.22,
        semilla: 317,
      });
      const cont = add(api, 10, 320, 260, {
        umbral: 0.5,
        modo: 'Borde exterior',
        simplificación: 2.5,
        iteracionesSuavizado: 2,
      });
      const onPath = add(api, 8, 560, 160, {
        espaciado: 5,
        alinearTangente: true,
        bucle: true,
      });
      api.connect(fld, cont, 0);
      api.connect(txt, onPath, 0);
      api.connect(cont, onPath, 1);
      return onPath;
    },
  },
  {
    title: 'Isolíneas tipográficas de anillos',
    category: 'Mutaciones y morphing',
    canvas: canvas(318),
    bg: { colorFondo: '#0e1116' },
    build(api) {
      const txt = add(api, 0, 80, 80, {
        texto: 'NIVEL ',
        repetir: true,
        copias: 5,
        fuente: 'IBM Plex Mono',
        tamaño: 26,
        peso: 600,
        color: '#60e4cc',
      });
      const fld = add(api, 4, 80, 260, {
        algoritmo: 'Anillos',
        escalaX: 2.0,
        escalaY: 2.0,
        velocidad: 0.25,
        semilla: 318,
      });
      const cont = add(api, 10, 320, 260, {
        modo: 'Isolíneas',
        niveles: 3,
        simplificación: 2.5,
        iteracionesSuavizado: 2,
      });
      const onPath = add(api, 8, 560, 160, {
        espaciado: 6,
        alinearTangente: true,
        bucle: true,
      });
      api.connect(fld, cont, 0);
      api.connect(txt, onPath, 0);
      api.connect(cont, onPath, 1);
      return onPath;
    },
  },
  {
    title: 'Relleno tipográfico de forma en círculo',
    category: 'Mutaciones y morphing',
    canvas: canvas(319),
    bg: { colorFondo: '#f5f2e9' },
    build(api) {
      const grid = add(api, 1, 80, 80, {
        texto: 'MALLA ',
        filas: 16,
        columnas: 16,
        tracking: 2,
        interlineado: 36,
        fuente: 'Inter',
        tamaño: 22,
        peso: 700,
        color: '#1b2029',
      });
      const circ = add(api, 5, 80, 260, { primitiva: 'Círculo', radio: 330 });
      const rast = add(api, 38, 300, 260, { rellenar: true });
      const fill = add(api, 11, 540, 170, {
        modo: 'Rellenar forma',
        umbral: 0.5,
        granularidad: 'Carácter',
      });
      const lfo = add(api, 27, 80, 460, {
        forma: 'Seno',
        frecuencia: 0.3,
        amplitud: 1,
      });
      api.connect(circ, rast, 0);
      api.connect(grid, fill, 0);
      api.connect(rast, fill, 1);
      api.mapParam(lfo, fill, 'umbral', {
        amount: 0.25,
        offset: 0.5,
        mode: 'set',
      });
      return fill;
    },
  },
  {
    title: 'Envoltura tipográfica sobre silueta',
    category: 'Mutaciones y morphing',
    canvas: canvas(320),
    bg: { colorFondo: '#111419' },
    build(api) {
      const txt = add(api, 0, 80, 80, {
        texto: 'CONTORNO VIVO ',
        repetir: true,
        copias: 6,
        fuente: 'Space Grotesk',
        tamaño: 28,
        peso: 600,
        color: '#f2f5f9',
      });
      const shape = add(api, 5, 80, 260, {
        primitiva: 'Superelipse',
        radio: 300,
      });
      const rast = add(api, 38, 300, 260, { rellenar: true });
      const fill = add(api, 11, 540, 170, {
        modo: 'Envolver alrededor',
        margenEnvoltura: 24,
        umbral: 0.45,
      });
      const tr = add(api, 12, 780, 170, { pivote: 'Centro del lienzo' });
      api.connect(shape, rast, 0);
      api.connect(txt, fill, 0);
      api.connect(rast, fill, 1);
      api.connect(fill, tr, 0);
      api.setKey(tr, 'rotación', 0, -12, 'suave');
      api.setKey(tr, 'rotación', 5, 12, 'suave');
      api.setKey(tr, 'rotación', 10, -12, 'suave');
      return tr;
    },
  },
  {
    title: 'Densidad tipográfica por luminancia',
    category: 'Mutaciones y morphing',
    canvas: canvas(321),
    bg: { colorFondo: '#f5f1e8' },
    build(api) {
      const grid = add(api, 1, 80, 80, {
        texto: 'LUZ ',
        filas: 16,
        columnas: 16,
        tracking: 4,
        interlineado: 42,
        fuente: 'Archivo',
        tamaño: 22,
        peso: 700,
        color: '#191d22',
      });
      const fld = add(api, 4, 80, 260, {
        algoritmo: 'FBM',
        escalaX: 2.0,
        escalaY: 2.0,
        octavas: 3,
        velocidad: 0.25,
        semilla: 321,
      });
      const fill = add(api, 11, 360, 170, {
        modo: 'Densidad por luminancia',
        escalaMin: 0.45,
        escalaMax: 1.75,
      });
      api.connect(grid, fill, 0);
      api.connect(fld, fill, 1);
      return fill;
    },
  },
  {
    title: 'Morphing de dos trazos deformados',
    category: 'Mutaciones y morphing',
    canvas: canvas(322),
    bg: { colorFondo: '#0d1016' },
    build(api) {
      const txt = add(api, 0, 80, 80, {
        texto: 'TRAMA ',
        repetir: true,
        copias: 4,
        fuente: 'Archivo',
        tamaño: 30,
        peso: 700,
        color: '#d8e4ef',
      });
      const s1 = add(api, 5, 80, 220, { primitiva: 'Círculo', radio: 300 });
      const s2 = add(api, 5, 80, 360, {
        primitiva: 'Polígono',
        radio: 310,
        lados: 4,
      });
      const morph = add(api, 40, 280, 290, { progreso: 0.5, cerrar: true });
      const fld = add(api, 4, 280, 440, {
        algoritmo: 'Simplex',
        velocidad: 0.25,
        semilla: 322,
      });
      const warp = add(api, 39, 500, 340, {
        modo: 'Onda',
        amplitud: 28,
        velocidad: 1.2,
      });
      const lfo = add(api, 27, 80, 520, {
        forma: 'Seno',
        frecuencia: 0.25,
        amplitud: 1,
      });
      const onPath = add(api, 8, 740, 180, {
        espaciado: 6,
        alinearTangente: true,
        bucle: true,
      });
      api.connect(s1, morph, 0);
      api.connect(s2, morph, 1);
      api.mapParam(lfo, morph, 'progreso', {
        amount: 0.5,
        offset: 0.5,
        mode: 'set',
      });
      api.connect(morph, warp, 0);
      api.connect(fld, warp, 1);
      api.connect(txt, onPath, 0);
      api.connect(warp, onPath, 1);
      return onPath;
    },
  },
  {
    title: 'Rasterizado de morphing a trama',
    category: 'Mutaciones y morphing',
    canvas: canvas(323),
    bg: { colorFondo: '#f4efe6' },
    build(api) {
      const s1 = add(api, 5, 80, 120, {
        primitiva: 'Estrella',
        radio: 320,
        lados: 5,
      });
      const s2 = add(api, 5, 80, 280, { primitiva: 'Círculo', radio: 290 });
      const morph = add(api, 40, 300, 200, { progreso: 0, cerrar: true });
      const rast = add(api, 38, 520, 200, {
        colorRelleno: '#14171c',
        rellenar: true,
      });
      const paper = add(api, 31, 740, 200, { colorFondo: '#f4efe6' });
      const half = add(api, 45, 960, 200, {
        modo: 'Líneas',
        tamañoCelda: 14,
        ángulo: 25,
        colorClaro: '#f4efe6',
        colorOscuro: '#14171c',
        contraste: 1.3,
      });
      const lfo = add(api, 27, 80, 420, {
        forma: 'Seno',
        modoFrecuencia: 'Hz',
        frecuencia: 0.45,
        amplitud: 0.5,
        offset: 0.5,
      });
      api.connect(s1, morph, 0);
      api.connect(s2, morph, 1);
      api.connect(morph, rast, 0);
      api.connect(rast, paper, 0);
      api.connect(paper, half, 0);
      api.mapParam(lfo, morph, 'progreso', { amount: 1, offset: 0 });
      api.mapParam(lfo, half, 'ángulo', { amount: 45, offset: 15 });
      return half;
    },
  },
  {
    title: 'Fusión de mutación César con eco',
    category: 'Mutaciones y morphing',
    canvas: canvas(324),
    bg: {
      colorFondo: '#101216',
      gradiente: 'Radial',
      colorSecundario: '#1f232c',
    },
    build(api) {
      const txt = add(api, 0, 80, 120, {
        texto: 'METAMORFOSIS',
        fuente: 'Archivo',
        tamaño: 82,
        peso: 800,
        color: '#f2f0ea',
      });
      const lfo = add(api, 27, 80, 320, {
        forma: 'Seno',
        frecuencia: 0.25,
        amplitud: 1,
      });
      const mut = add(api, 30, 320, 120, {
        operación: 'Desplazamiento César',
        progreso: 0.4,
        semilla: 324,
      });
      const echo = add(api, 41, 560, 120, {
        copias: 6,
        pasoPx: 14,
        ángulo: 120,
        escalaPaso: -0.03,
        opacidadInicio: 0.65,
        opacidadFin: 0.08,
        colorFinal: '#60e4cc',
      });
      api.connect(txt, mut, 0);
      api.connect(lfo, mut, 1);
      api.mapParam(lfo, mut, 'progreso', {
        amount: 0.45,
        offset: 0.48,
        mode: 'set',
      });
      api.connect(mut, echo, 0);
      return echo;
    },
  },
];
