/**
 * Narrativa y escenas — 24 composiciones no cíclicas con principio, nudo y desenlace.
 * Cada demo usa claves multipunto (api.setKey) para coreografiar arcos de entrada,
 * desarrollo, clímax y resolución desde el cuadro 0.
 */

const CAT = 'Narrativa y escenas';

function keys(api, nodeId, param, points, easing = 'suave') {
  for (const [t, v] of points) {
    api.setKey(nodeId, param, t, v, easing);
  }
}

export const narrativaYEscenasDemos = [
  // 1. Fábrica de simetría radial con estelas (favorita del operador)
  {
    title: 'Fábrica de simetría radial con estelas',
    category: CAT,
    canvas: { width: 1080, height: 1080, preset: '1:1', loopDuration: 12 },
    build(api) {
      const txt = api.addNode(0, 0, 0, {
        texto: 'SIMETRÍA · LUZ · ',
        repetir: true,
        copias: 2,
        fuente: 'Space Grotesk',
        tamaño: 38,
        peso: 700,
        mayúsculas: true,
        color: '#60e4cc',
      }).id;

      const stag = api.addNode(44, 240, 0, {
        progreso: 0.14,
        ventana: 0.42,
        curva: 'Desacelerar',
        orden: 'Centro',
        desplazamientoY: 85,
        escalaInicial: 0.15,
        rotaciónInicial: 60,
        opacidadInicial: 0,
      }).id;

      const col = api.addNode(19, 480, 0, {
        modo: 'Por índice u',
        paradas: ['#60e4cc', '#f97316', '#f43f5e', '#38bdf8'],
        trazoColor: '#e2e8f0',
        trazoGrosor: 0.4,
      }).id;

      const xf = api.addNode(12, 720, 0, {
        tx: 0,
        ty: -160,
        rotación: 0,
        escalaX: 0.85,
        escalaY: 0.85,
        pivote: 'Centro del lienzo',
      }).id;

      const kal = api.addNode(42, 960, 0, {
        sectores: 6,
        reflejarAlternos: true,
        torsión: 0,
        radioOffset: 20,
        centroX: 0.5,
        centroY: 0.5,
      }).id;

      const echo = api.addNode(41, 1200, 0, {
        copias: 8,
        pasoPx: 14,
        ángulo: 35,
        escalaPaso: -0.04,
        opacidadInicio: 0.85,
        opacidadFin: 0.05,
        colorFinal: '#7c3aed',
      }).id;

      const bg = api.addNode(31, 1440, 0, {
        colorFondo: '#07090f',
        gradiente: 'Radial',
        colorSecundario: '#111827',
        textura: 'Grano fílmico',
        opacidadTextura: 0.07,
        viñeta: 0.45,
      }).id;

      const fb = api.addNode(25, 1680, 0, {
        decaimiento: 0.88,
        zoom: 1.008,
        rotación: 1.1,
        dx: 0,
        dy: 0,
        modoFusión: 'Añadir',
      }).id;

      const fx = api.addNode(32, 1920, 0, {
        resplandor: 0.55,
        aberraciónCromática: 3,
        ángulo: 18,
        desenfoqueDireccional: 0,
      }).id;

      api.connect(txt, stag);
      api.connect(stag, col);
      api.connect(col, xf);
      api.connect(xf, kal);
      api.connect(kal, echo);
      api.connect(echo, bg);
      api.connect(bg, fb);
      api.connect(fb, fx);

      keys(api, stag, 'progreso', [
        [0, 0.14],
        [1.8, 0.92],
        [3.2, 1],
        [9.4, 1],
        [12, 0.06],
      ]);
      keys(api, xf, 'ty', [
        [0, -110],
        [2.5, -210],
        [6.0, -290],
        [9.0, -195],
        [12, -90],
      ]);
      keys(api, xf, 'rotación', [
        [0, 0],
        [3.0, 95],
        [6.5, 290],
        [9.5, 340],
        [12, 360],
      ]);
      keys(api, xf, 'escalaX', [
        [0, 0.55],
        [2.2, 1.0],
        [6.0, 1.28],
        [9.5, 0.92],
        [12, 0.35],
      ]);
      keys(api, xf, 'escalaY', [
        [0, 0.55],
        [2.2, 1.0],
        [6.0, 1.28],
        [9.5, 0.92],
        [12, 0.35],
      ]);
      keys(api, kal, 'sectores', [
        [0, 6],
        [3.5, 8],
        [6.5, 12],
        [9.5, 8],
        [12, 4],
      ]);
      keys(api, kal, 'torsión', [
        [0, 0],
        [3.0, 48],
        [6.5, 165],
        [9.5, 22],
        [12, 0],
      ]);
      keys(api, kal, 'radioOffset', [
        [0, 10],
        [3.0, 75],
        [6.0, 130],
        [9.5, 40],
        [12, -20],
      ]);
      keys(api, echo, 'ángulo', [
        [0, 20],
        [3.5, 110],
        [7.0, 260],
        [12, 360],
      ]);
      keys(api, fb, 'decaimiento', [
        [0, 0.82],
        [5.5, 0.92],
        [9.5, 0.85],
        [12, 0.62],
      ]);
      keys(api, fb, 'rotación', [
        [0, 0.6],
        [5.5, 2.4],
        [9.0, 0.8],
        [12, 0.1],
      ]);
      keys(api, fx, 'resplandor', [
        [0, 0.2],
        [5.8, 1.05],
        [10.0, 0.45],
        [12, 0.08],
      ]);
      keys(api, fx, 'aberraciónCromática', [
        [0, 1],
        [5.8, 10],
        [9.5, 2],
        [12, 0],
      ]);

      return fx;
    },
  },

  // 2. Prólogo, clímax y epílogo (crossfade de 3 escenas)
  {
    title: 'Prólogo, clímax y epílogo',
    category: CAT,
    canvas: { width: 1920, height: 1080, preset: '16:9', loopDuration: 12 },
    build(api) {
      const a1 = api.addNode(0, 0, -180, {
        texto: 'ACTO I · EL UMBRAL',
        fuente: 'Cormorant Garamond',
        tamaño: 112,
        peso: 600,
        color: '#f5efe6',
      }).id;
      const a1s = api.addNode(44, 240, -180, {
        progreso: 0.18,
        ventana: 0.45,
        curva: 'Desacelerar',
        orden: 'Índice',
        desplazamientoY: 50,
        escalaInicial: 0.85,
        rotaciónInicial: 0,
        opacidadInicial: 0,
      }).id;
      const a1bg = api.addNode(31, 480, -180, {
        colorFondo: '#14110f',
        gradiente: 'Radial',
        colorSecundario: '#261f1a',
        textura: 'Papel prensa',
        opacidadTextura: 0.09,
        viñeta: 0.35,
      }).id;

      const a2 = api.addNode(0, 0, 40, {
        texto: 'FRACTURA',
        fuente: 'Archivo Black',
        tamaño: 185,
        peso: 900,
        mayúsculas: true,
        color: '#ff4d2e',
      }).id;
      const a2w = api.addNode(13, 240, 40, {
        objetivo: 'Posición Y',
        forma: 'Seno',
        amplitud: 18,
        frecuencia: 0.45,
        velocidad: 3.2,
        variableEje: 'i',
      }).id;
      const a2x = api.addNode(12, 480, 40, {
        tx: 0,
        ty: 0,
        escalaX: 0.9,
        escalaY: 0.9,
        rotación: -3,
      }).id;
      const a2bg = api.addNode(31, 720, 40, {
        colorFondo: '#f4efe6',
        gradiente: 'Ninguno',
        textura: 'Risografía',
        opacidadTextura: 0.11,
        viñeta: 0.12,
      }).id;

      const a3 = api.addNode(0, 0, 260, {
        texto: 'silencio.',
        fuente: 'Cormorant Garamond',
        tamaño: 128,
        peso: 400,
        color: '#93c5fd',
      }).id;
      const a3s = api.addNode(44, 240, 260, {
        progreso: 0.1,
        ventana: 0.6,
        curva: 'Suave',
        orden: 'Centro',
        desplazamientoY: 36,
        escalaInicial: 0.9,
        rotaciónInicial: 0,
        opacidadInicial: 0,
      }).id;
      const a3bg = api.addNode(31, 480, 260, {
        colorFondo: '#0b1220',
        gradiente: 'Radial',
        colorSecundario: '#172554',
        textura: 'Grano fílmico',
        opacidadTextura: 0.08,
        viñeta: 0.5,
      }).id;

      const b12 = api.addNode(22, 960, -60, {
        modo: 'Normal',
        opacidadB: 0,
      }).id;
      const b23 = api.addNode(22, 1200, 80, {
        modo: 'Normal',
        opacidadB: 0,
      }).id;
      const frame = api.addNode(49, 1440, 80, {
        forma: 'Franjas',
        margen: 84,
        grosorBorde: 2,
        colorMarco: '#050507',
        colorBorde: '#f5efe6',
        marcasRegistro: true,
        opacidad: 0.92,
      }).id;

      api.connect(a1, a1s);
      api.connect(a1s, a1bg);
      api.connect(a2, a2w);
      api.connect(a2w, a2x);
      api.connect(a2x, a2bg);
      api.connect(a3, a3s);
      api.connect(a3s, a3bg);
      api.connect(a1bg, b12, 0);
      api.connect(a2bg, b12, 1);
      api.connect(b12, b23, 0);
      api.connect(a3bg, b23, 1);
      api.connect(b23, frame);

      keys(api, a1s, 'progreso', [
        [0, 0.18],
        [1.8, 1],
        [4.2, 1],
      ]);
      keys(api, b12, 'opacidadB', [
        [0, 0],
        [3.4, 0],
        [4.6, 1],
        [12, 1],
      ]);
      keys(api, a2x, 'escalaX', [
        [0, 0.85],
        [4.2, 0.92],
        [6.2, 1.18],
        [8.0, 1.04],
      ]);
      keys(api, a2x, 'escalaY', [
        [0, 0.85],
        [4.2, 0.92],
        [6.2, 1.18],
        [8.0, 1.04],
      ]);
      keys(api, a2x, 'rotación', [
        [0, -4],
        [5.0, 3],
        [7.0, -1],
        [8.5, 0],
      ]);
      keys(api, a2w, 'amplitud', [
        [0, 10],
        [4.8, 62],
        [6.5, 16],
        [8.5, 4],
      ]);
      keys(api, b23, 'opacidadB', [
        [0, 0],
        [7.2, 0],
        [8.4, 1],
        [12, 1],
      ]);
      keys(api, a3s, 'progreso', [
        [0, 0.05],
        [7.4, 0.1],
        [9.8, 1],
        [12, 0.15],
      ]);

      return frame;
    },
  },

  // 3. Cuenta regresiva de lanzamiento
  {
    title: 'Cuenta regresiva de lanzamiento',
    category: CAT,
    canvas: { width: 1080, height: 1080, preset: '1:1', loopDuration: 10 },
    build(api) {
      const dial = api.addNode(2, 0, -120, {
        inicioGrados: -90,
        finGrados: 270,
        pasoGrados: 30,
        radio: 340,
        formato: 'numérico',
        orientación: 'radial',
        fuente: 'Space Mono',
        tamaño: 30,
        peso: 700,
        color: '#facc15',
      }).id;
      const dxf = api.addNode(12, 240, -120, {
        rotación: 0,
        escalaX: 1,
        escalaY: 1,
        pivote: 'Centro del lienzo',
      }).id;

      const hero = api.addNode(0, 0, 120, {
        texto: 'DESPEGUE',
        fuente: 'Bebas Neue',
        tamaño: 156,
        peso: 700,
        color: '#ffffff',
      }).id;
      const hxf = api.addNode(12, 240, 120, {
        escalaX: 0.4,
        escalaY: 0.4,
        ty: 40,
        pivote: 'Centro del lienzo',
      }).id;
      const echo = api.addNode(41, 480, 120, {
        copias: 6,
        pasoPx: 14,
        ángulo: -90,
        escalaPaso: -0.05,
        opacidadInicio: 0.72,
        opacidadFin: 0.04,
        colorFinal: '#f97316',
      }).id;

      const merge = api.addNode(21, 720, 0, {
        orden: 'B sobre A',
        opacidadA: 1,
        opacidadB: 1,
      }).id;
      const att = api.addNode(43, 960, 0, {
        modo: 'Repeler',
        centroX: 0.5,
        centroY: 0.5,
        radio: 480,
        fuerza: 0,
        rotarTangente: 0,
        escalarProximidad: 0,
      }).id;
      const bg = api.addNode(31, 1200, 0, {
        colorFondo: '#09090b',
        gradiente: 'Radial',
        colorSecundario: '#1f160d',
        textura: 'Cuadrícula',
        opacidadTextura: 0.14,
        viñeta: 0.4,
      }).id;
      const frame = api.addNode(49, 1440, 0, {
        forma: 'Círculo',
        margen: 60,
        grosorBorde: 3,
        colorMarco: '#09090b',
        colorBorde: '#facc15',
        marcasRegistro: true,
        opacidad: 1,
      }).id;

      api.connect(dial, dxf);
      api.connect(hero, hxf);
      api.connect(hxf, echo);
      api.connect(dxf, merge, 0);
      api.connect(echo, merge, 1);
      api.connect(merge, att);
      api.connect(att, bg);
      api.connect(bg, frame);

      keys(api, dxf, 'rotación', [
        [0, 0],
        [1.5, -36],
        [3.0, -90],
        [4.5, -180],
        [5.5, -320],
        [6.5, -540],
        [10, -720],
      ]);
      keys(api, dxf, 'escalaX', [
        [0, 0.9],
        [2.0, 1.05],
        [5.5, 1.15],
        [6.8, 1.6],
        [10, 0.7],
      ]);
      keys(api, dxf, 'escalaY', [
        [0, 0.9],
        [2.0, 1.05],
        [5.5, 1.15],
        [6.8, 1.6],
        [10, 0.7],
      ]);
      keys(api, hxf, 'escalaX', [
        [0, 0.25],
        [5.0, 0.55],
        [6.2, 1.25],
        [7.4, 1.05],
        [10, 0.6],
      ]);
      keys(api, hxf, 'escalaY', [
        [0, 0.25],
        [5.0, 0.55],
        [6.2, 1.25],
        [7.4, 1.05],
        [10, 0.6],
      ]);
      keys(api, hxf, 'ty', [
        [0, 120],
        [5.2, 15],
        [6.5, -30],
        [10, -340],
      ]);
      keys(api, echo, 'pasoPx', [
        [0, 6],
        [5.5, 18],
        [6.8, 42],
        [10, 12],
      ]);
      keys(api, att, 'fuerza', [
        [0, 0],
        [5.6, 0.05],
        [6.6, 0.95],
        [8.4, 0.3],
        [10, 0],
      ]);
      keys(api, att, 'rotarTangente', [
        [0, 0],
        [6.6, 65],
        [10, 0],
      ]);

      return frame;
    },
  },

  // 4. Poema en tres estrofas
  {
    title: 'Poema en tres estrofas',
    category: CAT,
    canvas: { width: 1080, height: 1350, preset: '4:5', loopDuration: 14 },
    build(api) {
      const v1 = api.addNode(0, 0, -220, {
        texto: 'La luz cae despacio',
        unidad: 'Palabra',
        fuente: 'Cormorant Garamond',
        tamaño: 68,
        peso: 500,
        color: '#2b2118',
      }).id;
      const v1s = api.addNode(44, 240, -220, {
        progreso: 0.2,
        ventana: 0.5,
        curva: 'Suave',
        orden: 'Palabra',
        desplazamientoY: 42,
        escalaInicial: 0.9,
        rotaciónInicial: -4,
        opacidadInicial: 0,
      }).id;
      const v1bg = api.addNode(31, 480, -220, {
        colorFondo: '#f4ede1',
        gradiente: 'Radial',
        colorSecundario: '#e6d8c3',
        textura: 'Papel algodón',
        opacidadTextura: 0.12,
        viñeta: 0.18,
      }).id;

      const v2 = api.addNode(0, 0, 0, {
        texto: 'el viento escribe curvas',
        unidad: 'Palabra',
        fuente: 'Cormorant Garamond',
        tamaño: 66,
        peso: 600,
        color: '#1e3a5f',
      }).id;
      const v2w = api.addNode(13, 240, 0, {
        objetivo: 'Posición Y',
        forma: 'Seno',
        amplitud: 16,
        frecuencia: 0.35,
        velocidad: 1.8,
        variableEje: 'i',
      }).id;
      const v2bg = api.addNode(31, 480, 0, {
        colorFondo: '#eaf1f6',
        gradiente: 'Lineal',
        colorSecundario: '#d2e2ee',
        textura: 'Papel algodón',
        opacidadTextura: 0.1,
        viñeta: 0.15,
      }).id;

      const v3 = api.addNode(0, 0, 220, {
        texto: 'y el silencio queda',
        unidad: 'Palabra',
        fuente: 'Cormorant Garamond',
        tamaño: 72,
        peso: 500,
        color: '#e7e2d9',
      }).id;
      const v3s = api.addNode(44, 240, 220, {
        progreso: 0.1,
        ventana: 0.65,
        curva: 'Desacelerar',
        orden: 'Centro',
        desplazamientoY: 28,
        escalaInicial: 0.88,
        rotaciónInicial: 0,
        opacidadInicial: 0,
      }).id;
      const v3bg = api.addNode(31, 480, 220, {
        colorFondo: '#1b1d24',
        gradiente: 'Radial',
        colorSecundario: '#2c303b',
        textura: 'Grano fílmico',
        opacidadTextura: 0.08,
        viñeta: 0.42,
      }).id;

      const b12 = api.addNode(22, 760, -80, {
        modo: 'Normal',
        opacidadB: 0,
      }).id;
      const b23 = api.addNode(22, 1020, 60, {
        modo: 'Normal',
        opacidadB: 0,
      }).id;

      api.connect(v1, v1s);
      api.connect(v1s, v1bg);
      api.connect(v2, v2w);
      api.connect(v2w, v2bg);
      api.connect(v3, v3s);
      api.connect(v3s, v3bg);
      api.connect(v1bg, b12, 0);
      api.connect(v2bg, b12, 1);
      api.connect(b12, b23, 0);
      api.connect(v3bg, b23, 1);

      keys(api, v1s, 'progreso', [
        [0, 0.2],
        [2.4, 1],
        [4.8, 1],
      ]);
      keys(api, b12, 'opacidadB', [
        [0, 0],
        [4.0, 0],
        [5.4, 1],
        [14, 1],
      ]);
      keys(api, v2w, 'amplitud', [
        [0, 12],
        [6.5, 42],
        [9.0, 10],
      ]);
      keys(api, b23, 'opacidadB', [
        [0, 0],
        [8.6, 0],
        [10.2, 1],
        [14, 1],
      ]);
      keys(api, v3s, 'progreso', [
        [0, 0.05],
        [9.0, 0.12],
        [11.8, 1],
        [14, 0.25],
      ]);

      return b23;
    },
  },

  // 5. Secuencia de títulos de crédito
  {
    title: 'Secuencia de títulos de crédito',
    category: CAT,
    canvas: { width: 2560, height: 1080, preset: '21:9', loopDuration: 12 },
    build(api) {
      const txt = api.addNode(0, 0, 0, {
        texto:
          'CINETIKA\nUNA PELÍCULA DE CÓDIGO\nFORMA · TIEMPO · MEMORIA\nFIN',
        unidad: 'Línea',
        fuente: 'Archivo',
        tamaño: 72,
        peso: 700,
        mayúsculas: true,
        color: '#f4f0e8',
      }).id;
      const xf = api.addNode(12, 240, 0, {
        ty: 420,
        escalaX: 1,
        escalaY: 1,
        pivote: 'Centro del lienzo',
      }).id;
      const expr = api.addNode(26, 480, 0, {
        alpha: 'clamp(1 - abs(y - 540) / 560, 0.15, 1)',
      }).id;
      const bg = api.addNode(31, 720, 0, {
        colorFondo: '#06070a',
        gradiente: 'Radial',
        colorSecundario: '#151821',
        textura: 'Líneas CRT',
        opacidadTextura: 0.08,
        viñeta: 0.55,
      }).id;
      const fx = api.addNode(32, 960, 0, {
        resplandor: 0.22,
        aberraciónCromática: 2,
        desenfoqueDireccional: 0,
      }).id;
      const frame = api.addNode(49, 1200, 0, {
        forma: 'Franjas',
        margen: 118,
        grosorBorde: 1.5,
        colorMarco: '#020203',
        colorBorde: '#f4f0e8',
        marcasRegistro: false,
        opacidad: 1,
      }).id;

      api.connect(txt, xf);
      api.connect(xf, expr);
      api.connect(expr, bg);
      api.connect(bg, fx);
      api.connect(fx, frame);

      keys(api, xf, 'ty', [
        [0, 390],
        [4.5, 40],
        [7.5, -95],
        [12, -520],
      ]);
      keys(api, xf, 'escalaX', [
        [0, 0.92],
        [6.0, 1.08],
        [12, 0.95],
      ]);
      keys(api, xf, 'escalaY', [
        [0, 0.92],
        [6.0, 1.08],
        [12, 0.95],
      ]);
      keys(api, fx, 'resplandor', [
        [0, 0.12],
        [5.8, 0.72],
        [9.0, 0.25],
        [12, 0.05],
      ]);
      keys(api, fx, 'aberraciónCromática', [
        [0, 1],
        [6.0, 9],
        [8.5, 2],
        [12, 0],
      ]);

      return frame;
    },
  },

  // 6. Revelado por ecos temporales
  {
    title: 'Revelado por ecos temporales',
    category: CAT,
    canvas: { width: 1920, height: 1080, preset: '16:9', loopDuration: 10 },
    bg: {
      colorFondo: '#0e1116',
      gradiente: 'Radial',
      colorSecundario: '#1a2230',
      textura: 'Grano fílmico',
      opacidadTextura: 0.08,
      viñeta: 0.4,
    },
    build(api) {
      const txt = api.addNode(0, 0, 0, {
        texto: 'PRESENCIA',
        fuente: 'Syne',
        tamaño: 168,
        peso: 800,
        mayúsculas: true,
        color: '#f8fafc',
      }).id;
      const echo = api.addNode(41, 240, 0, {
        copias: 12,
        pasoPx: 46,
        ángulo: 20,
        escalaPaso: -0.03,
        opacidadInicio: 0.8,
        opacidadFin: 0.04,
        colorFinal: '#38bdf8',
      }).id;
      const xf = api.addNode(12, 480, 0, {
        tx: -240,
        ty: 0,
        rotación: -6,
        pivote: 'Centro del lienzo',
      }).id;
      const expr = api.addNode(26, 720, 0, {
        alpha:
          'clamp(0.2 + 0.8 * smoothstep(0, 1.5, t) - 0.85 * smoothstep(8.0, 10, t), 0, 1)',
      }).id;

      api.connect(txt, echo);
      api.connect(echo, xf);
      api.connect(xf, expr);

      keys(api, echo, 'pasoPx', [
        [0, 56],
        [3.2, 6],
        [6.4, 2],
        [8.4, 34],
        [10, 72],
      ]);
      keys(api, echo, 'ángulo', [
        [0, 18],
        [3.5, 135],
        [6.5, 180],
        [10, 320],
      ]);
      keys(api, xf, 'tx', [
        [0, -260],
        [3.0, 0],
        [7.0, 0],
        [10, 260],
      ]);
      keys(api, xf, 'rotación', [
        [0, -7],
        [3.2, 0],
        [7.0, 0],
        [10, 8],
      ]);

      return expr;
    },
  },

  // 7. Floritura caligráfica
  {
    title: 'Floritura caligráfica',
    category: CAT,
    canvas: { width: 1920, height: 1080, preset: '16:9', loopDuration: 11 },
    bg: {
      colorFondo: '#f7f1e3',
      gradiente: 'Radial',
      colorSecundario: '#ebe0c9',
      textura: 'Papel algodón',
      opacidadTextura: 0.12,
      viñeta: 0.16,
    },
    build(api) {
      const path = api.addNode(6, 0, -100, {
        cerrada: false,
        suavizado: 0.9,
        tensión: 0.55,
        subdivisiones: 512,
      }).id;
      const warp = api.addNode(39, 240, -100, {
        modo: 'Onda',
        amplitud: 32,
        frecuencia: 0.014,
        velocidad: 1.4,
      }).id;
      const txt = api.addNode(0, 0, 100, {
        texto:
          'Trazos que respiran en el aire y dibujan la memoria del gesto · ',
        fuente: 'Cormorant Garamond',
        tamaño: 58,
        peso: 600,
        color: '#2c1d18',
      }).id;
      const onp = api.addNode(8, 480, 0, {
        inicioPorc: -20,
        espaciado: 2,
        alinearTangente: true,
        compensarCurvatura: 0.65,
        escalaPorCurvatura: 0.25,
        bucle: false,
      }).id;
      const col = api.addNode(19, 720, 0, {
        modo: 'Por índice u',
        paradas: ['#7c2d12', '#1e293b', '#9a3412'],
        trazoColor: '#2c1d18',
        trazoGrosor: 0,
      }).id;

      api.connect(path, warp);
      api.connect(txt, onp, 0);
      api.connect(warp, onp, 1);
      api.connect(onp, col);

      keys(api, onp, 'inicioPorc', [
        [0, -25],
        [4.5, 22],
        [7.0, 35],
        [11, 118],
      ]);
      keys(api, warp, 'amplitud', [
        [0, 18],
        [3.5, 68],
        [7.5, 42],
        [11, 12],
      ]);
      keys(api, onp, 'espaciado', [
        [0, 12],
        [4.5, 2],
        [8.0, 5],
        [11, 22],
      ]);

      return col;
    },
  },

  // 8. Eclipse en tres actos
  {
    title: 'Eclipse en tres actos',
    category: CAT,
    canvas: { width: 1080, height: 1080, preset: '1:1', loopDuration: 12 },
    build(api) {
      const dial = api.addNode(2, 0, -140, {
        inicioGrados: 0,
        finGrados: 360,
        pasoGrados: 15,
        radio: 320,
        formato: 'grados',
        orientación: 'tangente',
        fuente: 'Space Mono',
        tamaño: 18,
        peso: 700,
        color: '#fde68a',
      }).id;
      const ring = api.addNode(9, 240, -140, {
        centroX: 0.5,
        centroY: 0.5,
        rotaciónGlobal: 0,
        fuente: 'Archivo',
        color: '#fef3c7',
      }).id;
      const shape = api.addNode(5, 0, 120, {
        primitiva: 'Círculo',
        radio: 245,
        resolución: 256,
      }).id;
      const raster = api.addNode(38, 240, 120, {
        colorRelleno: '#09090d',
        colorTrazo: '#f59e0b',
        grosorTrazo: 5,
        rellenar: true,
        suavizadoBorde: 2,
        cerrar: true,
      }).id;
      const sunBg = api.addNode(31, 480, -140, {
        colorFondo: '#1c1917',
        gradiente: 'Radial',
        colorSecundario: '#78350f',
        textura: 'Grano fílmico',
        opacidadTextura: 0.08,
        viñeta: 0.5,
      }).id;
      const blend = api.addNode(22, 720, 0, {
        modo: 'Normal',
        opacidadB: 0.15,
      }).id;
      const fx = api.addNode(32, 960, 0, {
        resplandor: 0.25,
        aberraciónCromática: 2,
      }).id;

      api.connect(dial, ring);
      api.connect(ring, sunBg);
      api.connect(shape, raster);
      api.connect(sunBg, blend, 0);
      api.connect(raster, blend, 1);
      api.connect(blend, fx);

      keys(api, ring, 'rotaciónGlobal', [
        [0, 0],
        [6.0, 90],
        [12, 180],
      ]);
      keys(api, blend, 'opacidadB', [
        [0, 0.12],
        [4.2, 0.85],
        [6.0, 1],
        [8.2, 0.82],
        [12, 0.1],
      ]);
      keys(api, shape, 'radio', [
        [0, 90],
        [4.5, 240],
        [6.0, 268],
        [8.5, 230],
        [12, 70],
      ]);
      keys(api, fx, 'resplandor', [
        [0, 0.2],
        [5.8, 1.35],
        [7.2, 0.9],
        [12, 0.18],
      ]);
      keys(api, fx, 'aberraciónCromática', [
        [0, 1],
        [6.0, 12],
        [12, 1],
      ]);

      return fx;
    },
  },

  // 9. Despertar de la partícula
  {
    title: 'Despertar de la partícula',
    category: CAT,
    canvas: { width: 1080, height: 1350, preset: '4:5', loopDuration: 12 },
    build(api) {
      const p = api.addNode(36, 0, 0, {
        texto: '✦ · * +',
        cantidad: 220,
        patrón: 'Explosión',
        ángulo: -90,
        dispersión: 360,
        velocidad: 180,
        gravedad: 18,
        vida: 6,
        semilla: 19,
        fuente: 'Space Grotesk',
        tamaño: 30,
        peso: 700,
        color: '#a7f3d0',
      }).id;
      const att = api.addNode(43, 240, 0, {
        modo: 'Vórtice',
        centroX: 0.5,
        centroY: 0.48,
        radio: 520,
        fuerza: 0.15,
        rotarTangente: 40,
        escalarProximidad: 0.5,
      }).id;
      const col = api.addNode(19, 480, 0, {
        modo: 'Por índice u',
        paradas: ['#a7f3d0', '#38bdf8', '#c084fc'],
      }).id;
      const echo = api.addNode(41, 720, 0, {
        copias: 5,
        pasoPx: 10,
        ángulo: 60,
        escalaPaso: -0.08,
        opacidadInicio: 0.65,
        opacidadFin: 0.04,
        colorFinal: '#38bdf8',
      }).id;
      const bg = api.addNode(31, 960, 0, {
        colorFondo: '#050811',
        gradiente: 'Radial',
        colorSecundario: '#111b33',
        textura: 'Grano fílmico',
        opacidadTextura: 0.07,
        viñeta: 0.45,
      }).id;

      api.connect(p, att);
      api.connect(att, col);
      api.connect(col, echo);
      api.connect(echo, bg);

      keys(api, p, 'velocidad', [
        [0, 120],
        [3.0, 340],
        [7.5, 220],
        [12, 85],
      ]);
      keys(api, att, 'fuerza', [
        [0, 0.15],
        [4.0, 1.35],
        [8.5, 0.7],
        [12, -0.3],
      ]);
      keys(api, att, 'rotarTangente', [
        [0, 20],
        [5.0, 120],
        [12, 10],
      ]);
      keys(api, echo, 'ángulo', [
        [0, 20],
        [6.0, 200],
        [12, 340],
      ]);

      return bg;
    },
  },

  // 10. Capítulo I: Geometría del aire
  {
    title: 'Capítulo I: Geometría del aire',
    category: CAT,
    canvas: { width: 1080, height: 1350, preset: '4:5', loopDuration: 10 },
    build(api) {
      const s1 = api.addNode(5, 0, -180, {
        primitiva: 'Círculo',
        radio: 290,
        resolución: 256,
      }).id;
      const s2 = api.addNode(7, 0, 0, {
        tipo: 'Arquímedes',
        vueltas: 2.5,
        radioInicio: 45,
        radioFin: 360,
        sentido: 'horario',
      }).id;
      const morph = api.addNode(40, 240, -90, {
        progreso: 0.08,
        cerrar: false,
        muestras: 256,
      }).id;
      const ringTxt = api.addNode(0, 0, 180, {
        texto: 'CAPÍTULO I · GEOMETRÍA DEL AIRE · ',
        repetir: true,
        copias: 2,
        fuente: 'Archivo',
        tamaño: 30,
        peso: 700,
        mayúsculas: true,
        color: '#111827',
      }).id;
      const onp = api.addNode(8, 480, 0, {
        inicioPorc: 0,
        espaciado: 1,
        alinearTangente: true,
        compensarCurvatura: 0.5,
        bucle: true,
      }).id;
      const bg = api.addNode(31, 720, 0, {
        colorFondo: '#efeae0',
        gradiente: 'Ninguno',
        textura: 'Papel prensa',
        opacidadTextura: 0.14,
        viñeta: 0.12,
      }).id;
      const frame = api.addNode(49, 960, 0, {
        forma: 'Marco',
        margen: 68,
        grosorBorde: 2,
        colorMarco: '#111827',
        colorBorde: '#b45309',
        marcasRegistro: true,
        opacidad: 1,
      }).id;

      api.connect(s1, morph, 0);
      api.connect(s2, morph, 1);
      api.connect(ringTxt, onp, 0);
      api.connect(morph, onp, 1);
      api.connect(onp, bg);
      api.connect(bg, frame);

      keys(api, morph, 'progreso', [
        [0, 0.08],
        [4.5, 0.96],
        [6.5, 0.96],
        [10, 0.12],
      ]);
      keys(api, onp, 'inicioPorc', [
        [0, 0],
        [5.0, 55],
        [10, 115],
      ]);
      keys(api, s2, 'vueltas', [
        [0, 1.8],
        [5.5, 4.2],
        [10, 2.0],
      ]);

      return frame;
    },
  },

  // 11. Onda que nace y muere
  {
    title: 'Onda que nace y muere',
    category: CAT,
    canvas: { width: 2560, height: 1080, preset: '21:9', loopDuration: 11 },
    bg: {
      colorFondo: '#07131e',
      gradiente: 'Lineal',
      colorSecundario: '#0f2b40',
      textura: 'Moiré fino',
      opacidadTextura: 0.08,
      viñeta: 0.35,
    },
    build(api) {
      const txt = api.addNode(0, 0, 0, {
        texto: 'HORIZONTE EN CALMA · MAREA · SILENCIO',
        fuente: 'Space Grotesk',
        tamaño: 92,
        peso: 700,
        mayúsculas: true,
        color: '#bae6fd',
      }).id;
      const wave = api.addNode(13, 240, 0, {
        objetivo: 'Posición Y',
        forma: 'Seno',
        amplitud: 6,
        frecuencia: 0.14,
        velocidad: 2.8,
        variableEje: 'i',
      }).id;
      const col = api.addNode(19, 480, 0, {
        modo: 'Gradiente lineal',
        paradas: ['#bae6fd', '#38bdf8', '#0ea5e9', '#f0f9ff'],
        ángulo: 0,
      }).id;
      const echo = api.addNode(41, 720, 0, {
        copias: 5,
        pasoPx: 14,
        ángulo: 90,
        escalaPaso: -0.02,
        opacidadInicio: 0.55,
        opacidadFin: 0.03,
        colorFinal: '#0284c7',
      }).id;

      api.connect(txt, wave);
      api.connect(wave, col);
      api.connect(col, echo);

      keys(api, wave, 'amplitud', [
        [0, 6],
        [3.8, 155],
        [6.2, 130],
        [9.0, 28],
        [11, 2],
      ]);
      keys(api, wave, 'frecuencia', [
        [0, 0.12],
        [4.8, 0.62],
        [8.5, 0.2],
        [11, 0.08],
      ]);
      keys(api, col, 'ángulo', [
        [0, 0],
        [5.5, 160],
        [11, 360],
      ]);

      return echo;
    },
  },

  // 12. Metamorfosis de texto cifrado
  {
    title: 'Metamorfosis de texto cifrado',
    category: CAT,
    canvas: { width: 1920, height: 1080, preset: '16:9', loopDuration: 10 },
    bg: {
      colorFondo: '#040b09',
      gradiente: 'Radial',
      colorSecundario: '#0b221a',
      textura: 'Fósforo verde',
      opacidadTextura: 0.12,
      viñeta: 0.45,
    },
    build(api) {
      const txt = api.addNode(0, 0, 0, {
        texto: 'TRANSMISIÓN DESCIFRADA · 04:17',
        fuente: 'Space Mono',
        tamaño: 72,
        peso: 700,
        mayúsculas: true,
        color: '#4ade80',
      }).id;
      const mut = api.addNode(30, 240, 0, {
        operación: 'Ruido alfabético',
        progreso: 0.85,
        semilla: 107,
        sustituto: '█',
      }).id;
      const mut2 = api.addNode(30, 480, 0, {
        operación: 'Desplazamiento César',
        progreso: 0.35,
        semilla: 42,
      }).id;
      const stag = api.addNode(44, 720, 0, {
        progreso: 0.22,
        ventana: 0.38,
        curva: 'Lineal',
        orden: 'Índice',
        desplazamientoY: 32,
        escalaInicial: 0.9,
        rotaciónInicial: 0,
        opacidadInicial: 0,
      }).id;

      api.connect(txt, mut);
      api.connect(mut, mut2);
      api.connect(mut2, stag);

      keys(api, mut, 'progreso', [
        [0, 0.88],
        [3.2, 0.18],
        [4.5, 0],
        [7.6, 0],
        [10, 0.92],
      ]);
      keys(api, mut2, 'progreso', [
        [0, 0.4],
        [2.8, 0.08],
        [4.0, 0],
        [8.0, 0],
        [10, 0.55],
      ]);
      keys(api, stag, 'progreso', [
        [0, 0.22],
        [2.2, 1],
        [8.2, 1],
        [10, 0.2],
      ]);

      return stag;
    },
  },

  // 13. Diálogo en dos voces
  {
    title: 'Diálogo en dos voces',
    category: CAT,
    canvas: { width: 1080, height: 1350, preset: '4:5', loopDuration: 12 },
    bg: {
      colorFondo: '#f8f6f1',
      gradiente: 'Ninguno',
      textura: 'Papel algodón',
      opacidadTextura: 0.1,
      viñeta: 0.12,
    },
    build(api) {
      const a = api.addNode(0, 0, -120, {
        texto: '¿ESCUCHAS?',
        fuente: 'Cormorant Garamond',
        tamaño: 108,
        peso: 700,
        color: '#e11d48',
      }).id;
      const ax = api.addNode(12, 240, -120, {
        tx: -280,
        ty: -120,
        rotación: -6,
        pivote: 'Centro del lienzo',
      }).id;

      const b = api.addNode(0, 0, 120, {
        texto: 'SIEMPRE',
        fuente: 'Archivo Black',
        tamaño: 112,
        peso: 900,
        color: '#0284c7',
      }).id;
      const bx = api.addNode(12, 240, 120, {
        tx: 280,
        ty: 120,
        rotación: 6,
        pivote: 'Centro del lienzo',
      }).id;

      const merge = api.addNode(21, 520, 0, {
        orden: 'Intercalado',
        opacidadA: 0.92,
        opacidadB: 0.92,
      }).id;

      api.connect(a, ax);
      api.connect(b, bx);
      api.connect(ax, merge, 0);
      api.connect(bx, merge, 1);

      keys(api, ax, 'tx', [
        [0, -290],
        [3.6, -20],
        [6.6, 0],
        [12, 260],
      ]);
      keys(api, ax, 'ty', [
        [0, -180],
        [4.5, -24],
        [7.2, 0],
        [12, -240],
      ]);
      keys(api, ax, 'rotación', [
        [0, -12],
        [5.0, 0],
        [12, 10],
      ]);
      keys(api, bx, 'tx', [
        [0, 290],
        [3.6, 20],
        [6.6, 0],
        [12, -260],
      ]);
      keys(api, bx, 'ty', [
        [0, 180],
        [4.5, 24],
        [7.2, 0],
        [12, 240],
      ]);
      keys(api, bx, 'rotación', [
        [0, 12],
        [5.0, 0],
        [12, -10],
      ]);

      return merge;
    },
  },

  // 14. Ascenso y caída de la espiral
  {
    title: 'Ascenso y caída de la espiral',
    category: CAT,
    canvas: { width: 1080, height: 1080, preset: '1:1', loopDuration: 11 },
    bg: {
      colorFondo: '#111827',
      gradiente: 'Radial',
      colorSecundario: '#1f2937',
      textura: 'Grano fílmico',
      opacidadTextura: 0.08,
      viñeta: 0.4,
    },
    build(api) {
      const sp = api.addNode(7, 0, -100, {
        tipo: 'Arquímedes',
        vueltas: 1.6,
        radioInicio: 25,
        radioFin: 410,
        sentido: 'antihorario',
      }).id;
      const txt = api.addNode(0, 0, 100, {
        texto: 'sube la idea y luego vuelve al origen · ',
        repetir: true,
        copias: 4,
        fuente: 'Space Grotesk',
        tamaño: 30,
        peso: 600,
        color: '#fde047',
      }).id;
      const onp = api.addNode(8, 280, 0, {
        inicioPorc: 0,
        espaciado: 1,
        alinearTangente: true,
        compensarCurvatura: 0.7,
        escalaPorCurvatura: 0.2,
        bucle: true,
      }).id;
      const col = api.addNode(19, 540, 0, {
        modo: 'Por índice u',
        paradas: ['#fde047', '#fb923c', '#f43f5e'],
      }).id;

      api.connect(txt, onp, 0);
      api.connect(sp, onp, 1);
      api.connect(onp, col);

      keys(api, sp, 'vueltas', [
        [0, 1.4],
        [5.2, 6.2],
        [7.0, 5.8],
        [11, 1.8],
      ]);
      keys(api, sp, 'radioFin', [
        [0, 260],
        [5.2, 460],
        [11, 210],
      ]);
      keys(api, onp, 'inicioPorc', [
        [0, 0],
        [5.5, 95],
        [11, 190],
      ]);

      return col;
    },
  },

  // 15. Lluvia que se detiene
  {
    title: 'Lluvia que se detiene',
    category: CAT,
    canvas: { width: 1080, height: 1920, preset: '9:16', loopDuration: 12 },
    build(api) {
      const mat = api.addNode(1, 0, 0, {
        texto: '|  :  .  ¡  ',
        filas: 28,
        columnas: 18,
        llenarLienzo: false,
        tracking: 8,
        interlineado: 62,
        alineación: 'centro',
        fuente: 'Space Mono',
        tamaño: 34,
        peso: 700,
        color: '#93c5fd',
      }).id;
      const expr = api.addNode(26, 240, 0, {
        y: 'y + ((t * (1 + sin(t * 0.45) * 0.7)) * (160 + (col % 5) * 35)) % 1920 - 960',
        alpha:
          'clamp((0.35 + 0.65 * abs(sin(i * 0.7 + t))) * (1 - smoothstep(9.2, 12, t)), 0, 1)',
      }).id;
      const col = api.addNode(19, 480, 0, {
        modo: 'Por fila',
        paradas: ['#93c5fd', '#bae6fd', '#fde68a'],
      }).id;
      const bg = api.addNode(31, 720, 0, {
        colorFondo: '#0b1320',
        gradiente: 'Lineal',
        colorSecundario: '#17253b',
        textura: 'Líneas CRT',
        opacidadTextura: 0.06,
        viñeta: 0.4,
      }).id;
      const fx = api.addNode(32, 960, 0, {
        resplandor: 0.25,
        desenfoqueDireccional: 0,
      }).id;

      api.connect(mat, expr);
      api.connect(expr, col);
      api.connect(col, bg);
      api.connect(bg, fx);

      keys(api, fx, 'resplandor', [
        [0, 0.12],
        [5.5, 0.68],
        [8.5, 0.3],
        [12, 0.04],
      ]);
      keys(api, col, 'ángulo', [
        [0, 0],
        [6.0, 90],
        [12, 180],
      ]);

      return fx;
    },
  },

  // 16. Respiración editorial
  {
    title: 'Respiración editorial',
    category: CAT,
    canvas: { width: 1080, height: 1350, preset: '4:5', loopDuration: 11 },
    build(api) {
      const txt = api.addNode(0, 0, 0, {
        texto: 'INHALA\nSOSTÉN\nEXHALA',
        unidad: 'Línea',
        fuente: 'Archivo',
        tamaño: 110,
        peso: 800,
        color: '#1f2937',
      }).id;
      const xf = api.addNode(12, 240, 0, {
        escalaX: 0.72,
        escalaY: 0.72,
        ty: 20,
        pivote: 'Centro del lienzo',
      }).id;
      const wave = api.addNode(13, 480, 0, {
        objetivo: 'Tracking por fila',
        forma: 'Seno',
        amplitud: 12,
        frecuencia: 0.2,
        velocidad: 0.9,
        variableEje: 'row',
      }).id;
      const bg = api.addNode(31, 720, 0, {
        colorFondo: '#f4efe6',
        gradiente: 'Radial',
        colorSecundario: '#dfd7c8',
        textura: 'Papel kraft',
        opacidadTextura: 0.1,
        viñeta: 0.18,
      }).id;
      const frame = api.addNode(49, 960, 0, {
        forma: 'Arco',
        margen: 72,
        grosorBorde: 2.5,
        colorMarco: '#1f2937',
        colorBorde: '#7c2d12',
        marcasRegistro: true,
        opacidad: 0.95,
      }).id;

      api.connect(txt, xf);
      api.connect(xf, wave);
      api.connect(wave, bg);
      api.connect(bg, frame);

      keys(api, xf, 'escalaX', [
        [0, 0.72],
        [4.8, 1.18],
        [6.8, 1.18],
        [11, 0.68],
      ]);
      keys(api, xf, 'escalaY', [
        [0, 0.72],
        [4.8, 1.18],
        [6.8, 1.18],
        [11, 0.68],
      ]);
      keys(api, wave, 'amplitud', [
        [0, 8],
        [4.8, 56],
        [6.8, 54],
        [11, 4],
      ]);
      keys(api, xf, 'ty', [
        [0, 30],
        [5.0, -24],
        [11, 36],
      ]);

      return frame;
    },
  },

  // 17. Espejo que se abre
  {
    title: 'Espejo que se abre',
    category: CAT,
    canvas: { width: 1080, height: 1080, preset: '1:1', loopDuration: 10 },
    build(api) {
      const txt = api.addNode(0, 0, 0, {
        texto: 'REFLEJO',
        fuente: 'Syne',
        tamaño: 104,
        peso: 800,
        color: '#111827',
      }).id;
      const xf = api.addNode(12, 240, 0, {
        tx: 0,
        ty: 0,
        rotación: 0,
        pivote: 'Centro del lienzo',
      }).id;
      const sym = api.addNode(14, 480, 0, {
        modo: 'Cuádruple XY',
        segmentos: 4,
        ejeX: 0.5,
        ejeY: 0.5,
        espejarGlifos: true,
      }).id;
      const bg = api.addNode(31, 720, 0, {
        colorFondo: '#f5f3ef',
        gradiente: 'Ninguno',
        textura: 'Risografía',
        opacidadTextura: 0.1,
        viñeta: 0.14,
      }).id;
      const tile = api.addNode(46, 960, 0, {
        modo: 'Espejo XY',
        repeticionesX: 2,
        repeticionesY: 2,
        rotación: 0,
        desfase: 0,
      }).id;

      api.connect(txt, xf);
      api.connect(xf, sym);
      api.connect(sym, bg);
      api.connect(bg, tile);

      keys(api, xf, 'tx', [
        [0, 12],
        [3.8, 175],
        [6.2, 210],
        [10, 0],
      ]);
      keys(api, xf, 'ty', [
        [0, 18],
        [4.0, 165],
        [6.5, 195],
        [10, 0],
      ]);
      keys(api, xf, 'rotación', [
        [0, 0],
        [5.0, 48],
        [10, 0],
      ]);
      keys(api, tile, 'rotación', [
        [0, 0],
        [5.0, 18],
        [10, 0],
      ]);

      return tile;
    },
  },

  // 18. Travesía de constelación
  {
    title: 'Travesía de constelación',
    category: CAT,
    canvas: { width: 1920, height: 1080, preset: '16:9', loopDuration: 12 },
    bg: {
      colorFondo: '#060814',
      gradiente: 'Radial',
      colorSecundario: '#111936',
      textura: 'Grano fílmico',
      opacidadTextura: 0.08,
      viñeta: 0.5,
    },
    build(api) {
      const nf = api.addNode(4, 0, -100, {
        algoritmo: 'Simplex',
        escalaX: 2.2,
        escalaY: 2.2,
        octavas: 3,
        velocidad: 0.35,
        semilla: 31,
      }).id;
      const vt = api.addNode(37, 240, 0, {
        texto: 'CONSTELACIÓN ',
        patrón: 'Filotaxis',
        cantidad: 180,
        radio: 520,
        umbral: 0.25,
        semilla: 31,
        fuente: 'Space Grotesk',
        tamaño: 24,
        peso: 700,
        color: '#e0f2fe',
      }).id;
      const att = api.addNode(43, 480, 0, {
        modo: 'Lente',
        centroX: 0.5,
        centroY: 0.5,
        radio: 560,
        fuerza: 0.2,
        rotarTangente: 15,
        escalarProximidad: 0.85,
      }).id;
      const col = api.addNode(19, 720, 0, {
        modo: 'Por índice u',
        paradas: ['#e0f2fe', '#60a5fa', '#a78bfa'],
      }).id;

      api.connect(nf, vt, 0);
      api.connect(vt, att);
      api.connect(att, col);

      keys(api, vt, 'radio', [
        [0, 220],
        [4.5, 580],
        [8.0, 680],
        [12, 180],
      ]);
      keys(api, att, 'fuerza', [
        [0, 0.2],
        [4.8, 1.4],
        [8.5, -0.5],
        [12, 0.1],
      ]);
      keys(api, att, 'rotarTangente', [
        [0, 10],
        [6.0, 95],
        [12, 0],
      ]);

      return col;
    },
  },

  // 19. Telón de bandas
  {
    title: 'Telón de bandas',
    category: CAT,
    canvas: { width: 1920, height: 1080, preset: '16:9', loopDuration: 10 },
    build(api) {
      const txt = api.addNode(0, 0, 0, {
        texto: 'ESTRENO',
        fuente: 'Archivo Black',
        tamaño: 220,
        peso: 900,
        color: '#fef08a',
      }).id;
      const xf = api.addNode(12, 220, 0, {
        tx: -240,
        ty: 0,
        escalaX: 0.72,
        escalaY: 0.72,
        rotación: -6,
        pivote: 'Centro del lienzo',
      }).id;
      const col = api.addNode(19, 440, 0, {
        modo: 'Gradiente lineal',
        paradas: ['#fef08a', '#fb923c', '#f43f5e'],
        ángulo: 25,
      }).id;
      const bg = api.addNode(31, 660, 0, {
        colorFondo: '#141419',
        gradiente: 'Ninguno',
        textura: 'Ninguna',
      }).id;
      const ht = api.addNode(45, 880, 0, {
        modo: 'Trama cruzada',
        tamañoCelda: 10,
        ángulo: 28,
        colorClaro: '#fef08a',
        colorOscuro: '#0f0f14',
        contraste: 1.6,
      }).id;
      const bands = api.addNode(46, 1100, 0, {
        modo: 'Bandas',
        repeticionesX: 1,
        repeticionesY: 6,
        rotación: -12,
        desfase: -0.82,
      }).id;

      api.connect(txt, xf);
      api.connect(xf, col);
      api.connect(col, bg);
      api.connect(bg, ht);
      api.connect(ht, bands);

      keys(api, xf, 'tx', [
        [0, -240],
        [0.6, 20],
        [3.4, 0],
        [6.8, 0],
        [10, 280],
      ]);
      keys(api, xf, 'escalaX', [
        [0, 0.72],
        [0.6, 1.08],
        [3.4, 1.0],
        [6.8, 1.12],
        [10, 0.7],
      ]);
      keys(api, xf, 'escalaY', [
        [0, 0.72],
        [0.6, 1.08],
        [3.4, 1.0],
        [6.8, 1.12],
        [10, 0.7],
      ]);
      keys(api, xf, 'rotación', [
        [0, -6],
        [0.8, 0],
        [6.8, 0],
        [10, 8],
      ]);
      keys(api, bands, 'desfase', [
        [0, -0.82],
        [0.5, -0.18],
        [3.2, 0],
        [6.6, 0],
        [10, 0.9],
      ]);
      keys(api, bands, 'rotación', [
        [0, -12],
        [0.6, -4],
        [3.2, 0],
        [6.6, 0],
        [10, 14],
      ]);
      keys(api, bands, 'repeticionesY', [
        [0, 6],
        [3.6, 2],
        [6.6, 2],
        [10, 8],
      ]);

      return bands;
    },
  },

  // 20. Anotación del tiempo
  {
    title: 'Anotación del tiempo',
    category: CAT,
    canvas: { width: 1080, height: 1350, preset: '4:5', loopDuration: 12 },
    build(api) {
      const sp = api.addNode(7, 0, -100, {
        tipo: 'Clotoide',
        vueltas: 2.2,
        radioInicio: 30,
        radioFin: 390,
        sentido: 'horario',
      }).id;
      const txt = api.addNode(0, 0, 100, {
        texto: 'archivo vivo · registro de movimiento · ',
        repetir: true,
        copias: 3,
        fuente: 'Cormorant Garamond',
        tamaño: 34,
        peso: 600,
        color: '#3b2b1e',
      }).id;
      const onp = api.addNode(8, 260, 0, {
        inicioPorc: 0,
        espaciado: 1.5,
        alinearTangente: true,
        compensarCurvatura: 0.6,
        bucle: true,
      }).id;
      const bg = api.addNode(31, 520, 0, {
        colorFondo: '#ece3d2',
        gradiente: 'Radial',
        colorSecundario: '#d8cbb4',
        textura: 'Diario viejo',
        opacidadTextura: 0.16,
        viñeta: 0.25,
      }).id;
      const fb = api.addNode(25, 780, 0, {
        decaimiento: 0.8,
        zoom: 1.001,
        rotación: 0.18,
        dx: 0,
        dy: 0,
        modoFusión: 'Multiplicar',
      }).id;
      const frame = api.addNode(49, 1040, 0, {
        forma: 'Marco',
        margen: 62,
        grosorBorde: 2,
        colorMarco: '#3b2b1e',
        colorBorde: '#7c2d12',
        marcasRegistro: true,
        opacidad: 1,
      }).id;

      api.connect(txt, onp, 0);
      api.connect(sp, onp, 1);
      api.connect(onp, bg);
      api.connect(bg, fb);
      api.connect(fb, frame);

      keys(api, onp, 'inicioPorc', [
        [0, 0],
        [6.0, 68],
        [12, 130],
      ]);
      keys(api, sp, 'vueltas', [
        [0, 1.5],
        [6.0, 3.8],
        [12, 1.7],
      ]);
      keys(api, fb, 'decaimiento', [
        [0, 0.72],
        [6.0, 0.86],
        [12, 0.55],
      ]);

      return frame;
    },
  },

  // 21. Erupción y ceniza
  {
    title: 'Erupción y ceniza',
    category: CAT,
    canvas: { width: 1080, height: 1350, preset: '4:5', loopDuration: 11 },
    build(api) {
      const txt = api.addNode(0, 0, 0, {
        texto: 'CENIZA',
        fuente: 'Bebas Neue',
        tamaño: 116,
        peso: 700,
        color: '#ff6b35',
      }).id;
      const cl = api.addNode(15, 240, 0, {
        copias: 6,
        distribución: 'Circular',
        dx: 60,
        dy: 60,
        dRot: 18,
        dEscala: -0.05,
        dOpacidad: -0.08,
      }).id;
      const sc = api.addNode(18, 480, 0, {
        varX: 10,
        varY: 10,
        varRot: 15,
        varEscala: 0.1,
        distribución: 'Gaussiana',
        semilla: 91,
        animarSemilla: false,
      }).id;
      const col = api.addNode(19, 720, 0, {
        modo: 'Gradiente radial',
        paradas: ['#fef08a', '#f97316', '#7f1d1d', '#52525b'],
      }).id;
      const bg = api.addNode(31, 960, 0, {
        colorFondo: '#110d0c',
        gradiente: 'Radial',
        colorSecundario: '#2c120d',
        textura: 'Grano fílmico',
        opacidadTextura: 0.1,
        viñeta: 0.45,
      }).id;
      const fx = api.addNode(32, 1200, 0, {
        resplandor: 0.35,
        aberraciónCromática: 2,
      }).id;

      api.connect(txt, cl);
      api.connect(cl, sc);
      api.connect(sc, col);
      api.connect(col, bg);
      api.connect(bg, fx);

      keys(api, cl, 'dx', [
        [0, 35],
        [3.6, 260],
        [7.0, 290],
        [11, 140],
      ]);
      keys(api, cl, 'dy', [
        [0, 35],
        [3.6, 260],
        [7.0, 320],
        [11, 210],
      ]);
      keys(api, sc, 'varX', [
        [0, 6],
        [3.8, 125],
        [7.5, 65],
        [11, 22],
      ]);
      keys(api, sc, 'varY', [
        [0, 6],
        [3.8, 140],
        [7.5, 90],
        [11, 35],
      ]);
      keys(api, sc, 'varRot', [
        [0, 8],
        [4.0, 145],
        [11, 40],
      ]);
      keys(api, fx, 'resplandor', [
        [0, 0.25],
        [3.6, 1.2],
        [7.5, 0.45],
        [11, 0.1],
      ]);
      keys(api, fx, 'aberraciónCromática', [
        [0, 1],
        [3.8, 14],
        [8.0, 3],
        [11, 0],
      ]);

      return fx;
    },
  },

  // 22. Cruce de caminos
  {
    title: 'Cruce de caminos',
    category: CAT,
    canvas: { width: 1080, height: 1080, preset: '1:1', loopDuration: 12 },
    bg: {
      colorFondo: '#f4f4f0',
      gradiente: 'Radial',
      colorSecundario: '#e4e4dc',
      textura: 'Cianotipo',
      opacidadTextura: 0.08,
      viñeta: 0.14,
    },
    build(api) {
      const p1 = api.addNode(5, 0, -180, {
        primitiva: 'Infinito',
        radio: 340,
        resolución: 256,
      }).id;
      const p2 = api.addNode(5, 0, 0, {
        primitiva: 'Estrella',
        radio: 360,
        lados: 7,
        resolución: 256,
      }).id;
      const morph = api.addNode(40, 240, -90, {
        progreso: 0.05,
        cerrar: true,
        muestras: 256,
      }).id;
      const txt = api.addNode(0, 0, 180, {
        texto: 'CRUCE DE CAMINOS · FORMA EN TRÁNSITO · ',
        repetir: true,
        copias: 2,
        fuente: 'Space Grotesk',
        tamaño: 30,
        peso: 700,
        color: '#0f172a',
      }).id;
      const onp = api.addNode(8, 480, 0, {
        inicioPorc: 0,
        espaciado: 1,
        alinearTangente: true,
        compensarCurvatura: 0.6,
        bucle: true,
      }).id;
      const col = api.addNode(19, 720, 0, {
        modo: 'Por índice u',
        paradas: ['#0f172a', '#2563eb', '#db2777'],
      }).id;

      api.connect(p1, morph, 0);
      api.connect(p2, morph, 1);
      api.connect(txt, onp, 0);
      api.connect(morph, onp, 1);
      api.connect(onp, col);

      keys(api, morph, 'progreso', [
        [0, 0.05],
        [4.5, 0.98],
        [7.2, 0.98],
        [12, 0.08],
      ]);
      keys(api, onp, 'inicioPorc', [
        [0, 0],
        [6.0, 58],
        [12, 118],
      ]);

      return col;
    },
  },

  // 23. Epílogo en duotono
  {
    title: 'Epílogo en duotono',
    category: CAT,
    canvas: { width: 1920, height: 1080, preset: '16:9', loopDuration: 12 },
    build(api) {
      const txt = api.addNode(0, 0, 0, {
        texto: 'HASTA LUEGO',
        fuente: 'Archivo Black',
        tamaño: 168,
        peso: 900,
        color: '#111111',
      }).id;
      const wave = api.addNode(13, 240, 0, {
        objetivo: 'Posición Y',
        forma: 'Seno',
        amplitud: 14,
        frecuencia: 0.28,
        velocidad: 2.0,
        variableEje: 'i',
      }).id;
      const echo = api.addNode(41, 480, 0, {
        copias: 6,
        pasoPx: 14,
        ángulo: 135,
        escalaPaso: -0.04,
        opacidadInicio: 0.72,
        opacidadFin: 0.06,
        colorFinal: '#78350f',
      }).id;
      const bg = api.addNode(31, 720, 0, {
        colorFondo: '#f5efe6',
        gradiente: 'Radial',
        colorSecundario: '#d6c3a5',
        textura: 'Papel prensa',
        opacidadTextura: 0.1,
      }).id;
      const duo = api.addNode(45, 960, 0, {
        modo: 'Duotono',
        tamañoCelda: 10,
        ángulo: 30,
        colorClaro: '#fde68a',
        colorOscuro: '#1e1b4b',
        contraste: 1.4,
      }).id;
      const fx = api.addNode(32, 1200, 0, {
        resplandor: 0.25,
        desenfoqueDireccional: 0,
      }).id;

      api.connect(txt, wave);
      api.connect(wave, echo);
      api.connect(echo, bg);
      api.connect(bg, duo);
      api.connect(duo, fx);

      keys(api, wave, 'amplitud', [
        [0, 12],
        [4.5, 48],
        [8.5, 18],
        [12, 4],
      ]);
      keys(api, echo, 'pasoPx', [
        [0, 8],
        [5.5, 36],
        [12, 6],
      ]);
      keys(api, duo, 'contraste', [
        [0, 1.2],
        [5.5, 2.2],
        [9.5, 1.3],
        [12, 0.8],
      ]);
      keys(api, fx, 'desenfoqueDireccional', [
        [0, 0],
        [9.0, 0],
        [12, 6],
      ]);

      return fx;
    },
  },

  // 24. Orquesta de tres capas
  {
    title: 'Orquesta de tres capas',
    category: CAT,
    canvas: { width: 1080, height: 1350, preset: '4:5', loopDuration: 14 },
    build(api) {
      const dial = api.addNode(2, 0, -220, {
        inicioGrados: 0,
        finGrados: 360,
        pasoGrados: 20,
        radio: 410,
        formato: 'grados',
        orientación: 'tangente',
        fuente: 'Space Mono',
        tamaño: 18,
        peso: 700,
        color: '#64748b',
      }).id;
      const dxf = api.addNode(12, 240, -220, {
        rotación: 0,
        escalaX: 0.85,
        escalaY: 0.85,
        pivote: 'Centro del lienzo',
      }).id;

      const mat = api.addNode(1, 0, 0, {
        texto: '· + ',
        filas: 14,
        columnas: 14,
        llenarLienzo: false,
        tracking: 22,
        interlineado: 68,
        alineación: 'centro',
        fuente: 'Space Mono',
        tamaño: 24,
        peso: 500,
        color: '#38bdf8',
      }).id;
      const mw = api.addNode(13, 240, 0, {
        objetivo: 'Escala',
        forma: 'Seno',
        amplitud: 0.3,
        frecuencia: 0.35,
        velocidad: 2.2,
        variableEje: 'r',
      }).id;

      const hero = api.addNode(0, 0, 220, {
        texto: 'CINETIKA',
        fuente: 'Syne',
        tamaño: 126,
        peso: 800,
        color: '#f8fafc',
      }).id;
      const hs = api.addNode(44, 240, 220, {
        progreso: 0.16,
        ventana: 0.42,
        curva: 'Elástica',
        orden: 'Centro',
        desplazamientoY: 72,
        escalaInicial: 0.3,
        rotaciónInicial: 18,
        opacidadInicial: 0,
      }).id;
      const he = api.addNode(41, 480, 220, {
        copias: 6,
        pasoPx: 14,
        ángulo: 135,
        escalaPaso: -0.05,
        opacidadInicio: 0.7,
        opacidadFin: 0.04,
        colorFinal: '#f43f5e',
      }).id;

      const m12 = api.addNode(21, 560, -110, {
        orden: 'B sobre A',
        opacidadA: 0.7,
        opacidadB: 0.65,
      }).id;
      const mAll = api.addNode(21, 820, 40, {
        orden: 'B sobre A',
        opacidadA: 0.9,
        opacidadB: 1,
      }).id;
      const bg = api.addNode(31, 1080, 40, {
        colorFondo: '#070b14',
        gradiente: 'Radial',
        colorSecundario: '#172038',
        textura: 'Grano fílmico',
        opacidadTextura: 0.08,
        viñeta: 0.46,
      }).id;
      const fx = api.addNode(32, 1320, 40, {
        resplandor: 0.35,
        aberraciónCromática: 2,
      }).id;

      api.connect(dial, dxf);
      api.connect(mat, mw);
      api.connect(hero, hs);
      api.connect(hs, he);
      api.connect(dxf, m12, 0);
      api.connect(mw, m12, 1);
      api.connect(m12, mAll, 0);
      api.connect(he, mAll, 1);
      api.connect(mAll, bg);
      api.connect(bg, fx);

      keys(api, dxf, 'rotación', [
        [0, 0],
        [7.0, 120],
        [14, 240],
      ]);
      keys(api, dxf, 'escalaX', [
        [0, 0.8],
        [7.0, 1.15],
        [14, 0.85],
      ]);
      keys(api, dxf, 'escalaY', [
        [0, 0.8],
        [7.0, 1.15],
        [14, 0.85],
      ]);
      keys(api, mw, 'amplitud', [
        [0, 0.15],
        [6.5, 0.95],
        [14, 0.12],
      ]);
      keys(api, hs, 'progreso', [
        [0, 0.16],
        [2.6, 1],
        [10.8, 1],
        [14, 0.08],
      ]);
      keys(api, he, 'pasoPx', [
        [0, 8],
        [7.0, 32],
        [14, 6],
      ]);
      keys(api, fx, 'resplandor', [
        [0, 0.2],
        [7.0, 0.9],
        [14, 0.12],
      ]);

      return fx;
    },
  },
];
