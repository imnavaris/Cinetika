const CAT = 'Imagen y siluetas';

export const imagenYSiluetasDemos = [
  {
    title: 'Retrato de densidad circular',
    category: CAT,
    canvas: { width: 1080, height: 1080, preset: '1:1' },
    bg: {
      colorFondo: '#f4efe6',
      textura: 'Papel algodón',
      opacidadTextura: 0.1,
    },
    build(api) {
      const img = api.addNode(3, 0, -120, {
        recursoId: 'Círculo',
        escala: 0.85,
        desenfoque: 10,
        contraste: 1.4,
      });
      const mat = api.addNode(1, 0, 120, {
        texto: 'LUZ ',
        filas: 30,
        columnas: 36,
        llenarLienzo: false,
        tracking: 1,
        interlineado: 30,
        tamaño: 22,
        peso: 700,
        color: '#161616',
      });
      const fill = api.addNode(11, 320, 0, {
        modo: 'Densidad por luminancia',
        umbral: 0.45,
        escalaMin: 0.25,
        escalaMax: 1.95,
        granularidad: 'Carácter',
      });
      const lfo = api.addNode(27, 0, -320, {
        forma: 'Seno',
        frecuencia: 0.8,
        amplitud: 0.28,
        offset: 0.85,
      });
      api.connect(mat.id, fill.id, 0);
      api.connect(img.id, fill.id, 1);
      api.mapParam(lfo.id, img.id, 'escala');
      return fill.id;
    },
  },
  {
    title: 'Rombo en negativo óptico',
    category: CAT,
    canvas: { width: 1080, height: 1350, preset: '4:5' },
    bg: {
      colorFondo: '#e8ddc5',
      textura: 'Papel prensa',
      opacidadTextura: 0.14,
    },
    build(api) {
      const img = api.addNode(3, 0, -140, {
        recursoId: 'Rombo',
        escala: 0.9,
        invertir: true,
        desenfoque: 6,
        contraste: 1.5,
      });
      const mat = api.addNode(1, 0, 120, {
        texto: 'SOMBRA ',
        filas: 36,
        columnas: 34,
        interlineado: 32,
        tamaño: 24,
        peso: 800,
        mayúsculas: true,
        color: '#191717',
      });
      const fill = api.addNode(11, 320, 0, {
        modo: 'Rellenar forma',
        umbral: 0.42,
        granularidad: 'Carácter',
      });
      const col = api.addNode(19, 640, 0, {
        modo: 'Gradiente lineal',
        paradas: ['#1e3a8a', '#c92a2a'],
        ángulo: 35,
      });
      const lfoEsc = api.addNode(27, 0, -320, {
        forma: 'Seno',
        frecuencia: 0.85,
        amplitud: 0.28,
        offset: 0.9,
      });
      const lfoAng = api.addNode(27, 640, -220, {
        forma: 'Sierra',
        frecuencia: 0.6,
        amplitud: 180,
        offset: 0,
      });
      api.connect(mat.id, fill.id, 0);
      api.connect(img.id, fill.id, 1);
      api.connect(fill.id, col.id, 0);
      api.mapParam(lfoEsc.id, img.id, 'escala');
      api.mapParam(lfoAng.id, col.id, 'ángulo');
      return col.id;
    },
  },
  {
    title: 'Cinturón tipográfico alrededor del círculo',
    category: CAT,
    canvas: { width: 1080, height: 1080, preset: '1:1' },
    bg: {
      colorFondo: '#efe7d6',
      textura: 'Diario envejecido',
      opacidadTextura: 0.12,
    },
    build(api) {
      const img = api.addNode(3, 0, -120, {
        recursoId: 'Círculo',
        escala: 0.68,
      });
      const mat = api.addNode(1, 0, 120, {
        texto: 'ÓRBITA ',
        filas: 30,
        columnas: 32,
        interlineado: 31,
        tamaño: 22,
        peso: 700,
        color: '#231c14',
      });
      const fill = api.addNode(11, 320, 0, {
        modo: 'Envolver alrededor',
        umbral: 0.5,
        margenEnvoltura: 24,
        granularidad: 'Carácter',
      });
      const col = api.addNode(19, 640, 0, {
        modo: 'Gradiente radial',
        paradas: ['#8c3b2b', '#231c14'],
      });
      const lfoEsc = api.addNode(27, 0, -320, {
        forma: 'Seno',
        frecuencia: 0.8,
        amplitud: 0.22,
        offset: 0.68,
      });
      const lfoMargen = api.addNode(27, 320, -220, {
        forma: 'Seno',
        frecuencia: 1.1,
        amplitud: 34,
        offset: 40,
      });
      api.connect(mat.id, fill.id, 0);
      api.connect(img.id, fill.id, 1);
      api.connect(fill.id, col.id, 0);
      api.mapParam(lfoEsc.id, img.id, 'escala');
      api.mapParam(lfoMargen.id, fill.id, 'margenEnvoltura');
      return col.id;
    },
  },
  {
    title: 'Silueta de mariposa en isolíneas',
    category: CAT,
    canvas: { width: 1080, height: 1080, preset: '1:1' },
    bg: {
      colorFondo: '#f5f2eb',
      textura: 'Papel algodón',
      opacidadTextura: 0.1,
    },
    build(api) {
      const shape = api.addNode(5, 0, -120, {
        primitiva: 'Mariposa',
        radio: 410,
        resolución: 512,
      });
      const iso = api.addNode(10, 300, -120, {
        modo: 'Isolíneas',
        niveles: 5,
        simplificación: 1.5,
        iteracionesSuavizado: 2,
        longitudMínima: 60,
      });
      const txt = api.addNode(0, 300, 140, {
        texto: 'METAMORFOSIS • ',
        repetir: true,
        copias: 42,
        separador: ' ',
        tamaño: 18,
        peso: 600,
        color: '#1b1a18',
      });
      const onP = api.addNode(8, 620, 0, {
        inicioPorc: 0,
        espaciado: 1,
        alinearTangente: true,
        compensarCurvatura: 0.4,
        bucle: true,
      });
      const col = api.addNode(19, 920, 0, {
        modo: 'Por índice u',
        paradas: ['#0f766e', '#e11d48', '#1e293b'],
      });
      const lfo = api.addNode(27, 620, -240, {
        forma: 'Sierra',
        frecuencia: 0.45,
        amplitud: 100,
        offset: 0,
      });
      api.connect(shape.id, iso.id, 0);
      api.connect(txt.id, onP.id, 0);
      api.connect(iso.id, onP.id, 1);
      api.connect(onP.id, col.id, 0);
      api.mapParam(lfo.id, onP.id, 'inicioPorc');
      return col.id;
    },
  },
  {
    title: 'Cianotipo de ave en vuelo',
    category: CAT,
    canvas: { width: 1080, height: 1350, preset: '4:5' },
    build(api) {
      const shape = api.addNode(5, 0, -100, {
        primitiva: 'Ave',
        radio: 370,
        resolución: 512,
      });
      const warp = api.addNode(39, 300, -100, {
        modo: 'Onda',
        amplitud: 26,
        frecuencia: 0.018,
        velocidad: 3.5,
      });
      const raster = api.addNode(38, 620, -160, {
        colorRelleno: '#163d6e',
        colorTrazo: '#d9eeff',
        grosorTrazo: 5,
        rellenar: true,
        cerrar: true,
      });
      const txt = api.addNode(0, 300, 160, {
        texto: 'VUELO TÉCNICO • ',
        repetir: true,
        copias: 26,
        tamaño: 22,
        peso: 700,
        color: '#f0f6fc',
      });
      const onP = api.addNode(8, 620, 120, {
        inicioPorc: 0,
        offsetNormal: 24,
        alinearTangente: true,
        bucle: true,
      });
      const paper = api.addNode(31, 920, -160, {
        colorFondo: '#0d2b52',
        textura: 'Cianotipo',
        opacidadTextura: 0.24,
        escalaTextura: 1.2,
      });
      const blend = api.addNode(22, 1220, 0, {
        modo: 'Pantalla',
        opacidadB: 0.95,
      });
      api.connect(shape.id, warp.id, 0);
      api.connect(warp.id, raster.id, 0);
      api.connect(txt.id, onP.id, 0);
      api.connect(warp.id, onP.id, 1);
      api.connect(raster.id, paper.id, 0);
      api.connect(paper.id, blend.id, 0);
      api.connect(onP.id, blend.id, 1);
      api.setKey(onP.id, 'inicioPorc', 0, 0);
      api.setKey(onP.id, 'inicioPorc', 2.0, 90);
      return blend.id;
    },
  },
  {
    title: 'Gato tipográfico por máscara booleana AND',
    category: CAT,
    canvas: { width: 1080, height: 1080, preset: '1:1' },
    bg: {
      colorFondo: '#d2b48c',
      textura: 'Papel kraft',
      opacidadTextura: 0.16,
    },
    build(api) {
      const shape = api.addNode(5, 0, -220, {
        primitiva: 'Gato',
        radio: 390,
        resolución: 512,
      });
      const noise = api.addNode(4, 0, -20, {
        algoritmo: 'Voronoi',
        escalaX: 4,
        escalaY: 4,
        velocidad: 1.2,
        contraste: 1.3,
      });
      const logic = api.addNode(24, 300, -120, {
        operación: 'MIN (AND)',
        recortar01: true,
      });
      const mat = api.addNode(1, 300, 140, {
        texto: 'MIAU ',
        filas: 34,
        columnas: 36,
        interlineado: 28,
        tamaño: 24,
        peso: 800,
        color: '#21170e',
      });
      const mask = api.addNode(23, 620, 0, {
        operador: 'EN RANGO',
        umbralMin: 0.25,
        umbralMax: 0.85,
        granularidad: 'Carácter',
        deshilachadoBorde: 0.04,
        acciónOcultar: 'Escala 0',
      });
      api.connect(shape.id, logic.id, 0);
      api.connect(noise.id, logic.id, 1);
      api.connect(mat.id, mask.id, 0);
      api.connect(logic.id, mask.id, 1);
      return mask.id;
    },
  },
  {
    title: 'Pez en máscara XOR de interferencia',
    category: CAT,
    canvas: { width: 1080, height: 1080, preset: '1:1' },
    bg: {
      colorFondo: '#f4f7f9',
      textura: 'Papel algodón',
      opacidadTextura: 0.1,
    },
    build(api) {
      const shape = api.addNode(5, 0, -220, {
        primitiva: 'Pez',
        radio: 410,
        resolución: 512,
      });
      const noise = api.addNode(4, 0, -20, {
        algoritmo: 'Ondas seno',
        escalaX: 5,
        escalaY: 5,
        velocidad: 1.4,
        contraste: 1.2,
      });
      const logic = api.addNode(24, 300, -120, {
        operación: 'DIFF (XOR)',
        recortar01: true,
      });
      const mat = api.addNode(1, 300, 140, {
        texto: 'AGUA ',
        filas: 34,
        columnas: 36,
        interlineado: 28,
        tamaño: 22,
        peso: 700,
      });
      const mask = api.addNode(23, 620, 0, {
        operador: 'UMBRAL >',
        umbralMin: 0.45,
        deshilachadoBorde: 0.08,
        acciónOcultar: 'Ocultar',
      });
      const col = api.addNode(19, 920, 0, {
        modo: 'Por campo',
        paradas: ['#0c4a6e', '#06b6d4'],
      });
      api.connect(shape.id, logic.id, 0);
      api.connect(noise.id, logic.id, 1);
      api.connect(mat.id, mask.id, 0);
      api.connect(logic.id, mask.id, 1);
      api.connect(mask.id, col.id, 0);
      api.connect(logic.id, col.id, 1);
      return col.id;
    },
  },
  {
    title: 'Serpiente rasterizada con trama halftone',
    category: CAT,
    canvas: { width: 1080, height: 1080, preset: '1:1' },
    build(api) {
      const shape = api.addNode(5, 0, 0, {
        primitiva: 'Serpiente',
        radio: 420,
        resolución: 512,
      });
      const warp = api.addNode(39, 300, 0, {
        modo: 'Onda',
        amplitud: 34,
        frecuencia: 0.025,
        velocidad: 4.2,
      });
      const raster = api.addNode(38, 600, 0, {
        colorRelleno: '#111111',
        suavizadoBorde: 16,
        rellenar: true,
        cerrar: true,
      });
      const ht = api.addNode(45, 920, 0, {
        modo: 'Puntos',
        tamañoCelda: 14,
        ángulo: 28,
        colorClaro: '#f4efe6',
        colorOscuro: '#14213d',
        contraste: 1.5,
      });
      const lfoRad = api.addNode(27, 0, -220, {
        forma: 'Seno',
        frecuencia: 0.9,
        amplitud: 80,
        offset: 400,
      });
      const lfoAng = api.addNode(27, 920, -220, {
        forma: 'Sierra',
        frecuencia: 0.7,
        amplitud: 90,
        offset: 18,
      });
      api.connect(shape.id, warp.id, 0);
      api.connect(warp.id, raster.id, 0);
      api.connect(raster.id, ht.id, 0);
      api.mapParam(lfoRad.id, shape.id, 'radio');
      api.mapParam(lfoAng.id, ht.id, 'ángulo');
      return ht.id;
    },
  },
  {
    title: 'Estrella duotono en líneas grabadas',
    category: CAT,
    canvas: { width: 1080, height: 1350, preset: '4:5' },
    build(api) {
      const shape = api.addNode(5, 0, 0, {
        primitiva: 'Estrella',
        lados: 7,
        radio: 390,
      });
      const raster = api.addNode(38, 320, 0, {
        colorRelleno: '#0a0a0a',
        suavizadoBorde: 14,
        cerrar: true,
      });
      const ht = api.addNode(45, 640, 0, {
        modo: 'Líneas',
        tamañoCelda: 10,
        ángulo: 15,
        colorClaro: '#f5f0e1',
        colorOscuro: '#c92a2a',
        contraste: 1.4,
      });
      const lfoRad = api.addNode(27, 0, -220, {
        forma: 'Seno',
        frecuencia: 0.85,
        amplitud: 75,
        offset: 380,
      });
      const lfoAng = api.addNode(27, 640, -220, {
        forma: 'Sierra',
        frecuencia: 0.65,
        amplitud: 95,
        offset: 0,
      });
      const lfoCell = api.addNode(27, 640, 220, {
        forma: 'Seno',
        frecuencia: 1.0,
        amplitud: 5,
        offset: 13,
      });
      api.connect(shape.id, raster.id, 0);
      api.connect(raster.id, ht.id, 0);
      api.mapParam(lfoRad.id, shape.id, 'radio');
      api.mapParam(lfoAng.id, ht.id, 'ángulo');
      api.mapParam(lfoCell.id, ht.id, 'tamañoCelda');
      return ht.id;
    },
  },
  {
    title: 'Risografía superpuesta de superelipse',
    category: CAT,
    canvas: { width: 1080, height: 1080, preset: '1:1' },
    build(api) {
      const s1 = api.addNode(5, 0, -160, {
        primitiva: 'Superelipse',
        paramA: 3,
        paramB: 5,
        radio: 350,
      });
      const r1 = api.addNode(38, 300, -160, {
        colorRelleno: '#0035c8',
        cerrar: true,
      });
      const s2 = api.addNode(5, 0, 140, {
        primitiva: 'Superelipse',
        paramA: 5,
        paramB: 3,
        radio: 310,
      });
      const warp = api.addNode(39, 300, 140, {
        modo: 'Torsión',
        amplitud: 38,
        frecuencia: 0.015,
        velocidad: 3.4,
      });
      const r2 = api.addNode(38, 600, 140, {
        colorRelleno: '#ff2d55',
        cerrar: true,
      });
      const paper = api.addNode(31, 600, -160, {
        colorFondo: '#faf5eb',
        textura: 'Risografía',
        opacidadTextura: 0.22,
        escalaTextura: 1.1,
      });
      const blend = api.addNode(22, 920, 0, {
        modo: 'Multiplicar',
        opacidadB: 0.92,
      });
      const lfoA = api.addNode(27, 0, -340, {
        forma: 'Seno',
        frecuencia: 0.85,
        amplitud: 70,
        offset: 340,
      });
      const lfoB = api.addNode(27, 0, 340, {
        forma: 'Coseno',
        frecuencia: 1.05,
        amplitud: 65,
        offset: 300,
      });
      api.connect(s1.id, r1.id, 0);
      api.connect(s2.id, warp.id, 0);
      api.connect(warp.id, r2.id, 0);
      api.connect(r1.id, paper.id, 0);
      api.connect(paper.id, blend.id, 0);
      api.connect(r2.id, blend.id, 1);
      api.mapParam(lfoA.id, s1.id, 'radio');
      api.mapParam(lfoB.id, s2.id, 'radio');
      return blend.id;
    },
  },
  {
    title: 'Sello emblema concéntrico de cuatro anillos',
    category: CAT,
    canvas: { width: 1080, height: 1080, preset: '1:1' },
    build(api) {
      const rings = api.addNode(9, 0, -140, {
        anillos: [
          {
            texto: 'ARCHIVO VISUAL • LABORATORIO DE SILUETAS • ',
            radio: 340,
            ánguloInicio: -90,
            invertirLectura: false,
            tamaño: 22,
            peso: 700,
            tracking: 1,
          },
          {
            texto: 'TRAZADO VECTORIAL • 1080×1080 • ',
            radio: 295,
            ánguloInicio: -45,
            invertirLectura: false,
            tamaño: 18,
            peso: 600,
            tracking: 1.5,
          },
          {
            texto: 'SERIE IV • IMAGEN Y FORMA • ',
            radio: 250,
            ánguloInicio: 30,
            invertirLectura: true,
            tamaño: 18,
            peso: 700,
            tracking: 1,
          },
          {
            texto: 'CINETIKA • EDICIÓN 2026 • ',
            radio: 205,
            ánguloInicio: 120,
            invertirLectura: false,
            tamaño: 16,
            peso: 600,
            tracking: 1.2,
          },
        ],
        centroX: 0.5,
        centroY: 0.5,
        rotaciónGlobal: 0,
        fuente: 'Archivo',
        color: '#111111',
      });
      const star = api.addNode(5, 0, 140, {
        primitiva: 'Estrella',
        lados: 12,
        radio: 155,
      });
      const raster = api.addNode(38, 300, 140, {
        colorRelleno: '#c92a2a',
        cerrar: true,
      });
      const paper = api.addNode(31, 300, -140, {
        colorFondo: '#f4efe6',
        textura: 'Papel algodón',
        opacidadTextura: 0.14,
      });
      const blend = api.addNode(22, 620, 0, {
        modo: 'Multiplicar',
        opacidadB: 1,
      });
      const frame = api.addNode(49, 920, 0, {
        forma: 'Círculo',
        margen: 60,
        grosorBorde: 3,
        colorMarco: '#f4efe6',
        colorBorde: '#111111',
        marcasRegistro: true,
      });
      api.connect(rings.id, paper.id, 0);
      api.connect(star.id, raster.id, 0);
      api.connect(paper.id, blend.id, 0);
      api.connect(raster.id, blend.id, 1);
      api.connect(blend.id, frame.id, 0);
      api.setKey(rings.id, 'rotaciónGlobal', 0, 0);
      api.setKey(rings.id, 'rotaciónGlobal', 2.0, 90);
      return frame.id;
    },
  },
  {
    title: 'Lissajous morphing hacia Infinito',
    category: CAT,
    canvas: { width: 1080, height: 1080, preset: '1:1' },
    bg: {
      colorFondo: '#0e1116',
      textura: 'Grano fílmico',
      opacidadTextura: 0.1,
    },
    build(api) {
      const a = api.addNode(5, 0, -160, {
        primitiva: 'Lissajous',
        paramA: 3,
        paramB: 4,
        radio: 350,
      });
      const b = api.addNode(5, 0, 40, {
        primitiva: 'Infinito',
        radio: 390,
      });
      const morph = api.addNode(40, 320, -60, {
        progreso: 0.5,
        cerrar: true,
        muestras: 320,
      });
      const txt = api.addNode(0, 320, 180, {
        texto: 'TRAZO CONTINUO • ',
        repetir: true,
        copias: 24,
        tamaño: 22,
        peso: 700,
      });
      const onP = api.addNode(8, 640, 0, {
        inicioPorc: 0,
        alinearTangente: true,
        bucle: true,
      });
      const col = api.addNode(19, 940, 0, {
        modo: 'Gradiente radial',
        paradas: ['#60e4cc', '#f472b6'],
      });
      const lfo = api.addNode(27, 0, -340, {
        forma: 'Seno',
        frecuencia: 0.7,
        amplitud: 0.5,
        offset: 0.5,
      });
      api.connect(a.id, morph.id, 0);
      api.connect(b.id, morph.id, 1);
      api.connect(txt.id, onP.id, 0);
      api.connect(morph.id, onP.id, 1);
      api.connect(onP.id, col.id, 0);
      api.mapParam(lfo.id, morph.id, 'progreso');
      return col.id;
    },
  },
  {
    title: 'Morphing de estrella a círculo con contorno',
    category: CAT,
    canvas: { width: 1080, height: 1350, preset: '4:5' },
    build(api) {
      const a = api.addNode(5, 0, -120, {
        primitiva: 'Estrella',
        lados: 5,
        radio: 380,
      });
      const b = api.addNode(5, 0, 120, {
        primitiva: 'Círculo',
        radio: 320,
      });
      const morph = api.addNode(40, 320, 0, {
        progreso: 0.35,
        cerrar: true,
        muestras: 280,
      });
      const raster = api.addNode(38, 640, 0, {
        colorRelleno: '#18181b',
        colorTrazo: '#ff5a5f',
        grosorTrazo: 10,
        cerrar: true,
      });
      const frame = api.addNode(49, 960, 0, {
        forma: 'Marco',
        margen: 56,
        grosorBorde: 2,
        colorMarco: '#f7f3e9',
        colorBorde: '#ff5a5f',
        marcasRegistro: true,
      });
      const lfo = api.addNode(27, 320, -220, {
        forma: 'Seno',
        frecuencia: 0.9,
        amplitud: 0.5,
        offset: 0.5,
      });
      api.connect(a.id, morph.id, 0);
      api.connect(b.id, morph.id, 1);
      api.connect(morph.id, raster.id, 0);
      api.connect(raster.id, frame.id, 0);
      api.mapParam(lfo.id, morph.id, 'progreso');
      return frame.id;
    },
  },
  {
    title: 'Morphing orgánico de ave a mariposa',
    category: CAT,
    canvas: { width: 1080, height: 1080, preset: '1:1' },
    bg: {
      colorFondo: '#f6f1e7',
      textura: 'Papel algodón',
      opacidadTextura: 0.1,
    },
    build(api) {
      const a = api.addNode(5, 0, -180, {
        primitiva: 'Ave',
        radio: 360,
      });
      const b = api.addNode(5, 0, 20, {
        primitiva: 'Mariposa',
        radio: 360,
      });
      const morph = api.addNode(40, 300, -80, {
        progreso: 0.5,
        cerrar: true,
        muestras: 256,
      });
      const warp = api.addNode(39, 580, -80, {
        modo: 'Ruido',
        amplitud: 16,
        frecuencia: 0.015,
        velocidad: 2.6,
      });
      const txt = api.addNode(0, 300, 180, {
        texto: 'ALAS ',
        repetir: true,
        copias: 34,
        tamaño: 22,
        peso: 700,
        color: '#231f20',
      });
      const onP = api.addNode(8, 860, 0, {
        inicioPorc: 0,
        alinearTangente: true,
        bucle: true,
      });
      const echo = api.addNode(41, 1140, 0, {
        copias: 6,
        pasoPx: 14,
        ángulo: 135,
        escalaPaso: -0.04,
        opacidadInicio: 0.65,
        opacidadFin: 0.1,
        colorFinal: '#d96b43',
      });
      const lfo = api.addNode(27, 0, -340, {
        forma: 'Seno',
        frecuencia: 0.75,
        amplitud: 0.5,
        offset: 0.5,
      });
      api.connect(a.id, morph.id, 0);
      api.connect(b.id, morph.id, 1);
      api.connect(morph.id, warp.id, 0);
      api.connect(txt.id, onP.id, 0);
      api.connect(warp.id, onP.id, 1);
      api.connect(onP.id, echo.id, 0);
      api.mapParam(lfo.id, morph.id, 'progreso');
      return echo.id;
    },
  },
  {
    title: 'Muestreo Voronoi por silueta de polígono',
    category: CAT,
    canvas: { width: 1080, height: 1080, preset: '1:1' },
    bg: {
      colorFondo: '#111827',
      textura: 'Cuadrícula',
      opacidadTextura: 0.08,
    },
    build(api) {
      const shape = api.addNode(5, 0, 0, {
        primitiva: 'Polígono',
        lados: 6,
        radio: 410,
      });
      const vor = api.addNode(37, 320, 0, {
        texto: 'HEX ',
        patrón: 'Muestreo por campo',
        cantidad: 280,
        radio: 440,
        umbral: 0.4,
        tamaño: 22,
        peso: 700,
        color: '#e5e7eb',
      });
      const wave = api.addNode(13, 640, 0, {
        objetivo: 'Posición Y',
        forma: 'Seno',
        amplitud: 26,
        frecuencia: 0.025,
        velocidad: 6,
        variableEje: 'r',
      });
      const col = api.addNode(19, 940, 0, {
        modo: 'Gradiente lineal',
        paradas: ['#38bdf8', '#facc15'],
        ángulo: 45,
      });
      const lfo = api.addNode(27, 0, -220, {
        forma: 'Seno',
        frecuencia: 0.85,
        amplitud: 80,
        offset: 390,
      });
      api.connect(shape.id, vor.id, 0);
      api.connect(vor.id, wave.id, 0);
      api.connect(wave.id, col.id, 0);
      api.mapParam(lfo.id, shape.id, 'radio');
      return col.id;
    },
  },
  {
    title: 'Filotaxis con máscara de campo de anillos',
    category: CAT,
    canvas: { width: 1080, height: 1080, preset: '1:1' },
    bg: {
      colorFondo: '#10291d',
      textura: 'Grano fílmico',
      opacidadTextura: 0.1,
    },
    build(api) {
      const field = api.addNode(4, 0, 0, {
        algoritmo: 'Anillos',
        escalaX: 3.5,
        escalaY: 3.5,
        velocidad: 1.5,
        contraste: 1.3,
      });
      const vor = api.addNode(37, 320, -80, {
        texto: 'SEMILLA ',
        patrón: 'Filotaxis',
        cantidad: 360,
        radio: 430,
        tamaño: 18,
        peso: 600,
        color: '#cdf357',
      });
      const fill = api.addNode(11, 640, 0, {
        modo: 'Densidad por luminancia',
        escalaMin: 0.35,
        escalaMax: 1.9,
      });
      const col = api.addNode(19, 940, 0, {
        modo: 'Por campo',
        paradas: ['#1d4e36', '#cdf357'],
      });
      api.connect(field.id, vor.id, 0);
      api.connect(vor.id, fill.id, 0);
      api.connect(field.id, fill.id, 1);
      api.connect(fill.id, col.id, 0);
      api.connect(field.id, col.id, 1);
      return col.id;
    },
  },
  {
    title: 'Contorno topográfico de campo FBM',
    category: CAT,
    canvas: { width: 1080, height: 1350, preset: '4:5' },
    bg: {
      colorFondo: '#e8ddc5',
      textura: 'Diario envejecido',
      opacidadTextura: 0.14,
    },
    build(api) {
      const field = api.addNode(4, 0, -100, {
        algoritmo: 'FBM',
        escalaX: 2.2,
        escalaY: 2.2,
        octavas: 4,
        velocidad: 0.9,
        semilla: 19,
      });
      const iso = api.addNode(10, 320, -100, {
        modo: 'Isolíneas',
        niveles: 6,
        simplificación: 2,
        iteracionesSuavizado: 2,
        longitudMínima: 60,
      });
      const txt = api.addNode(0, 320, 140, {
        texto: 'COTA 400 • ',
        repetir: true,
        copias: 60,
        tamaño: 18,
        peso: 600,
        color: '#3a2d1f',
      });
      const onP = api.addNode(8, 640, 0, {
        inicioPorc: 0,
        alinearTangente: true,
        bucle: true,
      });
      const col = api.addNode(19, 940, 0, {
        modo: 'Gradiente lineal',
        paradas: ['#8c3b2b', '#1e293b'],
        ángulo: 90,
      });
      api.connect(field.id, iso.id, 0);
      api.connect(txt.id, onP.id, 0);
      api.connect(iso.id, onP.id, 1);
      api.connect(onP.id, col.id, 0);
      api.setKey(onP.id, 'inicioPorc', 0, 0);
      api.setKey(onP.id, 'inicioPorc', 2.0, 60);
      return col.id;
    },
  },
  {
    title: 'Silueta en trama cruzada grabada',
    category: CAT,
    canvas: { width: 1080, height: 1080, preset: '1:1' },
    build(api) {
      const shape = api.addNode(5, 0, 0, {
        primitiva: 'Polígono',
        lados: 8,
        radio: 390,
      });
      const raster = api.addNode(38, 320, 0, {
        colorRelleno: '#111111',
        suavizadoBorde: 28,
        cerrar: true,
      });
      const ht = api.addNode(45, 640, 0, {
        modo: 'Trama cruzada',
        tamañoCelda: 12,
        ángulo: 45,
        colorClaro: '#f4efe6',
        colorOscuro: '#1f2937',
        contraste: 1.4,
      });
      const lfoRad = api.addNode(27, 0, -220, {
        forma: 'Seno',
        frecuencia: 0.9,
        amplitud: 75,
        offset: 380,
      });
      const lfoAng = api.addNode(27, 640, -220, {
        forma: 'Sierra',
        frecuencia: 0.7,
        amplitud: 90,
        offset: 15,
      });
      const lfoCell = api.addNode(27, 640, 220, {
        forma: 'Seno',
        frecuencia: 1.0,
        amplitud: 6,
        offset: 14,
      });
      api.connect(shape.id, raster.id, 0);
      api.connect(raster.id, ht.id, 0);
      api.mapParam(lfoRad.id, shape.id, 'radio');
      api.mapParam(lfoAng.id, ht.id, 'ángulo');
      api.mapParam(lfoCell.id, ht.id, 'tamañoCelda');
      return ht.id;
    },
  },
  {
    title: 'Mosaico reflejado de silueta aviar',
    category: CAT,
    canvas: { width: 1080, height: 1080, preset: '1:1' },
    build(api) {
      const shape = api.addNode(5, 0, 0, {
        primitiva: 'Ave',
        radio: 340,
      });
      const raster = api.addNode(38, 300, 0, {
        colorRelleno: '#1e3a8a',
        colorTrazo: '#ff5a5f',
        grosorTrazo: 12,
        cerrar: true,
      });
      const tile = api.addNode(46, 620, 0, {
        modo: 'Espejo XY',
        repeticionesX: 2,
        repeticionesY: 2,
        rotación: 0,
        desfase: 0,
      });
      const lfo = api.addNode(27, 300, -220, {
        forma: 'Seno',
        frecuencia: 0.7,
        amplitud: 18,
        offset: 0,
      });
      api.connect(shape.id, raster.id, 0);
      api.connect(raster.id, tile.id, 0);
      api.mapParam(lfo.id, tile.id, 'rotación');
      api.setKey(tile.id, 'desfase', 0, -0.2);
      api.setKey(tile.id, 'desfase', 1.5, 0.45);
      return tile.id;
    },
  },
  {
    title: 'Bandas cinéticas de rombo duotono',
    category: CAT,
    canvas: { width: 1080, height: 1350, preset: '4:5' },
    build(api) {
      const img = api.addNode(3, 0, 0, {
        recursoId: 'Rombo',
        escala: 0.85,
      });
      const duo = api.addNode(45, 320, 0, {
        modo: 'Duotono',
        colorClaro: '#faf5eb',
        colorOscuro: '#0035c8',
        contraste: 2.2,
      });
      const bands = api.addNode(46, 640, 0, {
        modo: 'Bandas',
        repeticionesY: 8,
        desfase: 0,
      });
      const lfoEsc = api.addNode(27, 0, -220, {
        forma: 'Seno',
        frecuencia: 0.9,
        amplitud: 0.25,
        offset: 0.85,
      });
      const lfoDes = api.addNode(27, 640, -220, {
        forma: 'Sierra',
        frecuencia: 0.8,
        amplitud: 0.7,
        offset: 0,
      });
      api.connect(img.id, duo.id, 0);
      api.connect(duo.id, bands.id, 0);
      api.mapParam(lfoEsc.id, img.id, 'escala');
      api.mapParam(lfoDes.id, bands.id, 'desfase');
      return bands.id;
    },
  },
  {
    title: 'Contorno de mariposa con respiración',
    category: CAT,
    canvas: { width: 1080, height: 1080, preset: '1:1' },
    bg: {
      colorFondo: '#09090b',
      textura: 'Líneas CRT',
      opacidadTextura: 0.12,
    },
    build(api) {
      const shape = api.addNode(5, 0, -120, {
        primitiva: 'Mariposa',
        radio: 390,
      });
      const txt = api.addNode(0, 0, 120, {
        texto: 'FORMA ',
        repetir: true,
        copias: 45,
        tamaño: 20,
        peso: 700,
        color: '#facc15',
      });
      const contour = api.addNode(11, 320, 0, {
        modo: 'Solo contorno',
        umbral: 0.45,
      });
      const expr = api.addNode(26, 640, 0, {
        scaleX: '1 + 0.45 * sin(t * 5 + u * TAU * 3)',
        scaleY: '1 + 0.45 * sin(t * 5 + u * TAU * 3)',
        rot: 'rot + 0.35 * cos(t * 4 + u * TAU)',
      });
      api.connect(txt.id, contour.id, 0);
      api.connect(shape.id, contour.id, 1);
      api.connect(contour.id, expr.id, 0);
      return expr.id;
    },
  },
  {
    title: 'Constelación infinita con desplazamiento curl',
    category: CAT,
    canvas: { width: 1080, height: 1080, preset: '1:1' },
    bg: {
      colorFondo: '#07145c',
      textura: 'Papel algodón',
      opacidadTextura: 0.08,
    },
    build(api) {
      const shape = api.addNode(5, 0, -180, {
        primitiva: 'Infinito',
        radio: 410,
      });
      const mat = api.addNode(1, 0, 40, {
        texto: 'ECO ',
        filas: 28,
        columnas: 36,
        interlineado: 30,
        tamaño: 22,
        peso: 700,
        color: '#c4deff',
      });
      const fill = api.addNode(11, 320, -60, {
        modo: 'Rellenar forma',
        umbral: 0.5,
      });
      const field = api.addNode(4, 320, 180, {
        algoritmo: 'Simplex',
        escalaX: 2.5,
        escalaY: 2.5,
        velocidad: 1.3,
      });
      const disp = api.addNode(16, 640, 0, {
        fuerzaX: 48,
        fuerzaY: 48,
        modoVector: 'Curl',
        rotarPorCampo: 60,
        escalarPorCampo: 0.3,
      });
      api.connect(mat.id, fill.id, 0);
      api.connect(shape.id, fill.id, 1);
      api.connect(fill.id, disp.id, 0);
      api.connect(field.id, disp.id, 1);
      return disp.id;
    },
  },
  {
    title: 'Estela de silueta poligonal torsionada',
    category: CAT,
    canvas: { width: 1080, height: 1080, preset: '1:1' },
    build(api) {
      const shape = api.addNode(5, 0, -120, {
        primitiva: 'Polígono',
        lados: 5,
        radio: 340,
      });
      const warp = api.addNode(39, 300, -120, {
        modo: 'Torsión',
        amplitud: 28,
        frecuencia: 0.015,
        velocidad: 4.5,
      });
      const txt = api.addNode(0, 300, 120, {
        texto: 'SILUETA • ',
        repetir: true,
        copias: 22,
        tamaño: 24,
        peso: 700,
        color: '#ff3419',
      });
      const onP = api.addNode(8, 600, 0, {
        inicioPorc: 0,
        alinearTangente: true,
        bucle: true,
      });
      const paper = api.addNode(31, 880, 0, {
        colorFondo: '#0e1116',
        textura: 'Ninguna',
        opacidadTextura: 0,
      });
      const fb = api.addNode(25, 1160, 0, {
        decaimiento: 0.86,
        zoom: 1.015,
        rotación: 3,
        modoFusión: 'Normal',
      });
      api.connect(shape.id, warp.id, 0);
      api.connect(txt.id, onP.id, 0);
      api.connect(warp.id, onP.id, 1);
      api.connect(onP.id, paper.id, 0);
      api.connect(paper.id, fb.id, 0);
      return fb.id;
    },
  },
  {
    title: 'Registro editorial con estrella en arco',
    category: CAT,
    canvas: { width: 1080, height: 1350, preset: '4:5' },
    build(api) {
      const shape = api.addNode(5, 0, -120, {
        primitiva: 'Estrella',
        lados: 16,
        radio: 380,
      });
      const contour = api.addNode(10, 300, -120, {
        modo: 'Borde exterior',
        simplificación: 2,
      });
      const txt = api.addNode(0, 300, 120, {
        texto: 'EDICIÓN•01 ',
        repetir: true,
        copias: 32,
        tamaño: 22,
        peso: 700,
        color: '#cdf357',
      });
      const onP = api.addNode(8, 600, 0, {
        inicioPorc: 0,
        alinearTangente: true,
        bucle: true,
      });
      const paper = api.addNode(31, 900, 0, {
        colorFondo: '#10291d',
        textura: 'Trama halftone',
        opacidadTextura: 0.14,
      });
      const fx = api.addNode(32, 1180, 0, {
        aberraciónCromática: 4,
        resplandor: 0.3,
      });
      const frame = api.addNode(49, 1460, 0, {
        forma: 'Arco',
        margen: 68,
        grosorBorde: 2,
        colorMarco: '#10291d',
        colorBorde: '#cdf357',
        marcasRegistro: true,
      });
      const lfoRad = api.addNode(27, 0, -300, {
        forma: 'Seno',
        frecuencia: 0.85,
        amplitud: 60,
        offset: 365,
      });
      const lfoPos = api.addNode(27, 600, -220, {
        forma: 'Sierra',
        frecuencia: 0.65,
        amplitud: 100,
        offset: 0,
      });
      api.connect(shape.id, contour.id, 0);
      api.connect(txt.id, onP.id, 0);
      api.connect(contour.id, onP.id, 1);
      api.connect(onP.id, paper.id, 0);
      api.connect(paper.id, fx.id, 0);
      api.connect(fx.id, frame.id, 0);
      api.mapParam(lfoRad.id, shape.id, 'radio');
      api.mapParam(lfoPos.id, onP.id, 'inicioPorc');
      return frame.id;
    },
  },
];
