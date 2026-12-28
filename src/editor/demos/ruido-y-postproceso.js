export const ruidoYPostprocesoDemos = [
  {
    title: 'Tramado Bayer',
    category: 'Ruido y postproceso',
    build(api) {
      const m = api.addNode(1, 0, 0, {
        texto: 'BAYER 04 ',
        filas: 18,
        columnas: 22,
        llenarLienzo: true,
        tamaño: 44,
        peso: 800,
        tracking: 2,
        interlineado: 68,
        color: '#f5f5f2',
      });
      const f = api.addNode(4, 0, 180, {
        algoritmo: 'Simplex',
        escalaX: 2.6,
        escalaY: 2.6,
        octavas: 3,
        velocidad: 1.8,
        contraste: 1.35,
      });
      const disp = api.addNode(16, 260, 0, {
        fuerzaX: 46,
        fuerzaY: 38,
        modoVector: 'Gradiente',
        escalarPorCampo: 0.55,
      });
      const col = api.addNode(19, 520, 0, {
        modo: 'Por campo',
        paradas: ['#1e1b2e', '#6f42c1', '#ffffff'],
      });
      const lfo = api.addNode(27, 520, 220, {
        forma: 'Seno',
        frecuencia: 1.2,
        amplitud: 0.18,
        offset: 0.48,
      });
      const bg = api.addNode(31, 780, 0, {
        colorFondo: '#201e2b',
        gradiente: 'Radial',
        colorSecundario: '#07060b',
        viñeta: 0.45,
      });
      const fx = api.addNode(32, 1040, 0, {
        ditheringBayer: true,
        resplandor: 0.45,
        aberraciónCromática: 6,
        nivel: 0.48,
      });
      api.connect(m.id, disp.id, 0);
      api.connect(f.id, disp.id, 1);
      api.connect(disp.id, col.id, 0);
      api.connect(f.id, col.id, 1);
      api.connect(col.id, bg.id, 0);
      api.connect(bg.id, fx.id, 0);
      api.mapParam(lfo.id, fx.id, 'nivel', { amount: 1, offset: 0 });
      api.setKey(fx.id, 'aberraciónCromática', 0, 4);
      api.setKey(fx.id, 'aberraciónCromática', 0.5, 14);
      api.setKey(fx.id, 'aberraciónCromática', 2, 6);
      return fx.id;
    },
  },
  {
    title: 'Caleidoscopio en torsión',
    category: 'Ruido y postproceso',
    build(api) {
      const m = api.addNode(1, 0, 0, {
        texto: 'PRISMA·OX ',
        filas: 12,
        columnas: 14,
        llenarLienzo: false,
        tamaño: 46,
        peso: 800,
        tracking: 4,
        interlineado: 64,
        color: '#ffffff',
      });
      const wave = api.addNode(13, 260, 0, {
        objetivo: 'Posición Y',
        forma: 'Seno',
        amplitud: 34,
        frecuencia: 0.45,
        velocidad: 4.5,
        variableEje: 'col',
      });
      const col = api.addNode(19, 520, 0, {
        modo: 'Por índice u',
        paradas: ['#ff2e63', '#ffd166', '#00f5d4', '#5f4bff'],
      });
      const kal = api.addNode(42, 780, 0, {
        sectores: 8,
        reflejarAlternos: true,
        torsión: 24,
        radioOffset: 28,
        centroX: 0.5,
        centroY: 0.5,
      });
      const lfo = api.addNode(27, 520, 220, {
        forma: 'Seno',
        frecuencia: 0.9,
        amplitud: 95,
        offset: 0,
      });
      const bg = api.addNode(31, 1040, 0, {
        colorFondo: '#090914',
        gradiente: 'Radial',
        colorSecundario: '#1a1130',
        viñeta: 0.55,
      });
      const fx = api.addNode(32, 1300, 0, {
        resplandor: 0.85,
        aberraciónCromática: 12,
      });
      api.connect(m.id, wave.id, 0);
      api.connect(wave.id, col.id, 0);
      api.connect(col.id, kal.id, 0);
      api.connect(kal.id, bg.id, 0);
      api.connect(bg.id, fx.id, 0);
      api.mapParam(lfo.id, kal.id, 'torsión', { amount: 1, offset: 0 });
      api.setKey(kal.id, 'radioOffset', 0, 10);
      api.setKey(kal.id, 'radioOffset', 1.2, 110);
      api.setKey(kal.id, 'radioOffset', 2.4, 10);
      return fx.id;
    },
  },
  {
    title: 'Mosaico y espejo en bandas',
    category: 'Ruido y postproceso',
    build(api) {
      const m = api.addNode(1, 0, 0, {
        texto: 'BANDAS 08 ',
        filas: 14,
        columnas: 16,
        llenarLienzo: true,
        tamaño: 58,
        peso: 900,
        tracking: 2,
        interlineado: 74,
        color: '#f5f0e6',
      });
      const wave = api.addNode(13, 260, 0, {
        objetivo: 'Posición X',
        forma: 'Triángulo',
        amplitud: 32,
        frecuencia: 0.5,
        velocidad: 4.8,
        variableEje: 'row',
      });
      const col = api.addNode(19, 520, 0, {
        modo: 'Por fila',
        paradas: ['#ff4d2e', '#f5f0e6', '#21e6c1'],
      });
      const bg = api.addNode(31, 780, 0, {
        colorFondo: '#11121a',
        textura: 'Moiré fino',
        opacidadTextura: 0.22,
        escalaTextura: 1.2,
      });
      const tile = api.addNode(46, 1040, 0, {
        modo: 'Bandas',
        repeticionesX: 2,
        repeticionesY: 6,
        rotación: 0,
        desfase: 0.15,
      });
      const lfo = api.addNode(27, 780, 220, {
        forma: 'Seno',
        frecuencia: 0.85,
        amplitud: 0.45,
        offset: 0,
      });
      const fx = api.addNode(32, 1300, 0, {
        resplandor: 0.35,
        aberraciónCromática: 9,
      });
      api.connect(m.id, wave.id, 0);
      api.connect(wave.id, col.id, 0);
      api.connect(col.id, bg.id, 0);
      api.connect(bg.id, tile.id, 0);
      api.connect(tile.id, fx.id, 0);
      api.mapParam(lfo.id, tile.id, 'desfase', { amount: 1, offset: 0 });
      api.setKey(tile.id, 'rotación', 0, -4);
      api.setKey(tile.id, 'rotación', 1.5, 4);
      return fx.id;
    },
  },
  {
    title: 'Inversión de umbral en grilla',
    category: 'Ruido y postproceso',
    build(api) {
      const m = api.addNode(1, 0, 0, {
        texto: 'UMBRAL 01 ',
        filas: 16,
        columnas: 20,
        llenarLienzo: true,
        tamaño: 48,
        peso: 800,
        tracking: 1,
        interlineado: 72,
        color: '#ffffff',
      });
      const f = api.addNode(4, 0, 200, {
        algoritmo: 'Anillos',
        escalaX: 3.4,
        escalaY: 3.4,
        velocidad: 3.2,
        contraste: 1.4,
      });
      const disp = api.addNode(16, 260, 0, {
        fuerzaX: 28,
        fuerzaY: 28,
        modoVector: 'Escalar',
        escalarPorCampo: 0.8,
      });
      const col = api.addNode(19, 520, 0, {
        modo: 'Por campo',
        paradas: ['#000000', '#888888', '#ffffff'],
      });
      const bg = api.addNode(31, 780, 0, {
        colorFondo: '#d9d9d9',
        gradiente: 'Radial',
        colorSecundario: '#111111',
      });
      const fx = api.addNode(32, 1040, 0, {
        umbralBinario: true,
        invertir: true,
        nivel: 0.48,
      });
      const lfo = api.addNode(27, 780, 220, {
        forma: 'Seno',
        frecuencia: 1.15,
        amplitud: 0.24,
        offset: 0.5,
      });
      const frame = api.addNode(49, 1300, 0, {
        forma: 'Marco',
        margen: 48,
        grosorBorde: 2,
        colorMarco: '#0a0a0d',
        colorBorde: '#f5f5f2',
        marcasRegistro: true,
      });
      api.connect(m.id, disp.id, 0);
      api.connect(f.id, disp.id, 1);
      api.connect(disp.id, col.id, 0);
      api.connect(f.id, col.id, 1);
      api.connect(col.id, bg.id, 0);
      api.connect(bg.id, fx.id, 0);
      api.connect(fx.id, frame.id, 0);
      api.mapParam(lfo.id, fx.id, 'nivel', { amount: 1, offset: 0 });
      return frame.id;
    },
  },
  {
    title: 'Aberración radial CRT',
    category: 'Ruido y postproceso',
    build(api) {
      const txt = api.addNode(0, 0, 0, {
        texto: 'SEÑAL',
        tamaño: 180,
        peso: 900,
        color: '#f2f7ff',
        mayúsculas: true,
      });
      const cl = api.addNode(15, 260, 0, {
        copias: 5,
        distribución: 'Lineal',
        dx: 0,
        dy: 175,
        dEscala: -0.08,
        dOpacidad: -0.1,
      });
      const wave = api.addNode(13, 520, 0, {
        objetivo: 'Posición X',
        forma: 'Sierra',
        amplitud: 26,
        frecuencia: 0.45,
        velocidad: 5.5,
        variableEje: 'i',
      });
      const bg = api.addNode(31, 780, 0, {
        colorFondo: '#090b12',
        textura: 'Líneas CRT',
        opacidadTextura: 0.42,
        escalaTextura: 1.0,
        viñeta: 0.55,
      });
      const fx = api.addNode(32, 1040, 0, {
        resplandor: 1.1,
        aberraciónCromática: 36,
        ángulo: 0,
      });
      const lfo = api.addNode(27, 780, 220, {
        forma: 'Seno',
        frecuencia: 1.4,
        amplitud: 18,
        offset: 38,
      });
      api.connect(txt.id, cl.id, 0);
      api.connect(cl.id, wave.id, 0);
      api.connect(wave.id, bg.id, 0);
      api.connect(bg.id, fx.id, 0);
      api.mapParam(lfo.id, fx.id, 'aberraciónCromática', {
        amount: 1,
        offset: 0,
      });
      api.setKey(fx.id, 'ángulo', 0, 0);
      api.setKey(fx.id, 'ángulo', 2, 180);
      return fx.id;
    },
  },
  {
    title: 'Terminal fósforo verde',
    category: 'Ruido y postproceso',
    build(api) {
      const m = api.addNode(1, 0, 0, {
        texto: 'SYS//OK 0xFF ',
        filas: 22,
        columnas: 26,
        llenarLienzo: true,
        fuente: 'Space Mono',
        tamaño: 30,
        peso: 700,
        tracking: 1,
        interlineado: 54,
        color: '#5cff92',
      });
      const wave = api.addNode(13, 260, 0, {
        objetivo: 'Posición X',
        forma: 'Seno',
        amplitud: 38,
        frecuencia: 0.55,
        velocidad: 7.0,
        variableEje: 'row',
      });
      const col = api.addNode(19, 520, 0, {
        modo: 'Por fila',
        paradas: ['#0f4d26', '#5cff92', '#b8ffd0'],
      });
      const bg = api.addNode(31, 780, 0, {
        colorFondo: '#031208',
        textura: 'Fósforo verde',
        opacidadTextura: 0.48,
        escalaTextura: 1.0,
        viñeta: 0.65,
      });
      const fb = api.addNode(25, 1040, 0, {
        decaimiento: 0.78,
        zoom: 1.018,
        rotación: 0.6,
        modoFusión: 'Aclarar',
      });
      const fx = api.addNode(32, 1300, 0, {
        resplandor: 1.15,
        aberraciónCromática: 16,
      });
      const lfo = api.addNode(27, 1040, 220, {
        forma: 'Seno',
        frecuencia: 1.6,
        amplitud: 14,
        offset: 18,
      });
      api.connect(m.id, wave.id, 0);
      api.connect(wave.id, col.id, 0);
      api.connect(col.id, bg.id, 0);
      api.connect(bg.id, fb.id, 0);
      api.connect(fb.id, fx.id, 0);
      api.mapParam(lfo.id, fx.id, 'aberraciónCromática', {
        amount: 1,
        offset: 0,
      });
      api.setKey(wave.id, 'fase', 0, 0);
      api.setKey(wave.id, 'fase', 1, 6.28);
      api.setKey(fb.id, 'dy', 0, -14);
      api.setKey(fb.id, 'dy', 1, 14);
      return fx.id;
    },
  },
  {
    title: 'Cianotipo de ruido FBM',
    category: 'Ruido y postproceso',
    build(api) {
      const m = api.addNode(1, 0, 0, {
        texto: 'PLANO·AZUL ',
        filas: 20,
        columnas: 22,
        llenarLienzo: true,
        tamaño: 40,
        peso: 700,
        tracking: 2,
        interlineado: 62,
        color: '#eaf4ff',
      });
      const f1 = api.addNode(4, 0, 180, {
        algoritmo: 'FBM',
        escalaX: 3.0,
        escalaY: 3.0,
        octavas: 4,
        velocidad: 1.6,
        contraste: 1.2,
      });
      const f2 = api.addNode(4, 0, 340, {
        algoritmo: 'Anillos',
        escalaX: 2.8,
        escalaY: 2.8,
        velocidad: 2.8,
        contraste: 1.15,
      });
      const logic = api.addNode(24, 260, 260, {
        operación: 'MULTIPLY',
        recortar01: true,
      });
      const fill = api.addNode(11, 520, 0, {
        modo: 'Densidad por luminancia',
        escalaMin: 0.25,
        escalaMax: 1.65,
        granularidad: 'Carácter',
      });
      const col = api.addNode(19, 780, 0, {
        modo: 'Por campo',
        paradas: ['#4d88cf', '#cbe4ff', '#ffffff'],
      });
      const bg = api.addNode(31, 1040, 0, {
        colorFondo: '#0b2f6a',
        textura: 'Cianotipo',
        opacidadTextura: 0.38,
        escalaTextura: 1.1,
        viñeta: 0.35,
      });
      const frame = api.addNode(49, 1300, 0, {
        forma: 'Marco',
        margen: 54,
        grosorBorde: 2,
        colorMarco: '#071f47',
        colorBorde: '#a9d2ff',
        marcasRegistro: true,
      });
      api.connect(f1.id, logic.id, 0);
      api.connect(f2.id, logic.id, 1);
      api.connect(m.id, fill.id, 0);
      api.connect(logic.id, fill.id, 1);
      api.connect(fill.id, col.id, 0);
      api.connect(logic.id, col.id, 1);
      api.connect(col.id, bg.id, 0);
      api.connect(bg.id, frame.id, 0);
      return frame.id;
    },
  },
  {
    title: 'Diario viejo y grietas',
    category: 'Ruido y postproceso',
    build(api) {
      const m = api.addNode(1, 0, 0, {
        texto: 'EDICIÓN·1924 ',
        filas: 22,
        columnas: 26,
        llenarLienzo: true,
        fuente: 'Space Mono',
        tamaño: 34,
        peso: 700,
        tracking: 1,
        interlineado: 58,
        color: '#221a12',
      });
      const f1 = api.addNode(4, 0, 180, {
        algoritmo: 'Bandas con grietas',
        escalaX: 2.8,
        escalaY: 3.2,
        octavas: 4,
        velocidad: 1.4,
        contraste: 1.3,
      });
      const f2 = api.addNode(4, 0, 340, {
        algoritmo: 'Ondas seno',
        escalaX: 2.2,
        escalaY: 2.2,
        velocidad: 2.6,
      });
      const logic = api.addNode(24, 260, 260, {
        operación: 'DIFF (XOR)',
        recortar01: true,
      });
      const mask = api.addNode(23, 520, 0, {
        operador: 'UMBRAL >',
        umbralMin: 0.34,
        granularidad: 'Carácter',
        acciónOcultar: 'Escala 0',
      });
      const bg = api.addNode(31, 780, 0, {
        colorFondo: '#d9ccb2',
        textura: 'Diario viejo',
        opacidadTextura: 0.42,
        escalaTextura: 1.2,
        viñeta: 0.48,
      });
      const fx = api.addNode(32, 1040, 0, {
        resplandor: 0.12,
        aberraciónCromática: 5,
      });
      api.connect(f1.id, logic.id, 0);
      api.connect(f2.id, logic.id, 1);
      api.connect(m.id, mask.id, 0);
      api.connect(logic.id, mask.id, 1);
      api.connect(mask.id, bg.id, 0);
      api.connect(bg.id, fx.id, 0);
      api.setKey(mask.id, 'umbralMin', 0, 0.2);
      api.setKey(mask.id, 'umbralMin', 0.8, 0.56);
      api.setKey(mask.id, 'umbralMin', 1.6, 0.2);
      return fx.id;
    },
  },
  {
    title: 'Risografía desfasada',
    category: 'Ruido y postproceso',
    build(api) {
      const txt = api.addNode(0, 0, 0, {
        texto: 'TINTA·RISO',
        tamaño: 150,
        peso: 900,
        color: '#0047d6',
        mayúsculas: true,
      });
      const wave = api.addNode(13, 260, 0, {
        objetivo: 'Posición Y',
        forma: 'Seno',
        amplitud: 28,
        frecuencia: 0.5,
        velocidad: 5.2,
        variableEje: 'i',
      });
      const echo = api.addNode(41, 520, 0, {
        copias: 10,
        pasoPx: 14,
        ángulo: 32,
        escalaPaso: -0.02,
        opacidadInicio: 0.78,
        opacidadFin: 0.18,
        colorFinal: '#ff2f6e',
      });
      const bg = api.addNode(31, 780, 0, {
        colorFondo: '#f4efe6',
        textura: 'Risografía',
        opacidadTextura: 0.35,
        escalaTextura: 1.0,
      });
      const fx = api.addNode(32, 1040, 0, {
        aberraciónCromática: 24,
        ángulo: 28,
      });
      const lfo = api.addNode(27, 780, 220, {
        forma: 'Seno',
        frecuencia: 1.2,
        amplitud: 14,
        offset: 22,
      });
      api.connect(txt.id, wave.id, 0);
      api.connect(wave.id, echo.id, 0);
      api.connect(echo.id, bg.id, 0);
      api.connect(bg.id, fx.id, 0);
      api.mapParam(lfo.id, fx.id, 'aberraciónCromática', {
        amount: 1,
        offset: 0,
      });
      api.setKey(echo.id, 'ángulo', 0, 15);
      api.setKey(echo.id, 'ángulo', 1.5, 145);
      return fx.id;
    },
  },
  {
    title: 'Estampado en papel kraft',
    category: 'Ruido y postproceso',
    build(api) {
      const txt = api.addNode(0, 0, 0, {
        texto: 'SELLO',
        tamaño: 120,
        peso: 900,
        color: '#1b140d',
      });
      const cl = api.addNode(15, 260, 0, {
        copias: 6,
        distribución: 'Circular',
        dx: 250,
        dy: 250,
        dRot: 60,
      });
      const wave = api.addNode(13, 520, 0, {
        objetivo: 'Rotación',
        forma: 'Seno',
        amplitud: 24,
        frecuencia: 0.4,
        velocidad: 4.5,
        variableEje: 'i',
      });
      const bg = api.addNode(31, 780, 0, {
        colorFondo: '#b8946b',
        textura: 'Papel kraft',
        opacidadTextura: 0.38,
        escalaTextura: 1.15,
      });
      const ht = api.addNode(45, 1040, 0, {
        modo: 'Trama cruzada',
        tamañoCelda: 10,
        ángulo: 30,
        colorClaro: '#d8be98',
        colorOscuro: '#1f160f',
        contraste: 1.35,
      });
      const lfo = api.addNode(27, 780, 220, {
        forma: 'Seno',
        frecuencia: 0.7,
        amplitud: 45,
        offset: 30,
      });
      api.connect(txt.id, cl.id, 0);
      api.connect(cl.id, wave.id, 0);
      api.connect(wave.id, bg.id, 0);
      api.connect(bg.id, ht.id, 0);
      api.mapParam(lfo.id, ht.id, 'ángulo', { amount: 1, offset: 0 });
      return ht.id;
    },
  },
  {
    title: 'Interferencia moiré fino',
    category: 'Ruido y postproceso',
    build(api) {
      const dial = api.addNode(2, 0, 0, {
        inicioGrados: 0,
        finGrados: 360,
        pasoGrados: 10,
        radio: 340,
        formato: 'numérico',
        orientación: 'radial',
        tamaño: 30,
        peso: 800,
        color: '#111111',
      });
      const cl = api.addNode(15, 260, 0, {
        copias: 4,
        distribución: 'Circular',
        dx: 60,
        dy: 60,
        dEscala: -0.18,
      });
      const tr = api.addNode(12, 520, 0, {
        rotación: 0,
        pivote: 'Centro del lienzo',
      });
      const bg = api.addNode(31, 780, 0, {
        colorFondo: '#f2f2ee',
        textura: 'Moiré fino',
        opacidadTextura: 0.34,
        escalaTextura: 1.0,
      });
      const tile = api.addNode(46, 1040, 0, {
        modo: 'Mosaico',
        repeticionesX: 2,
        repeticionesY: 2,
        rotación: 0,
        desfase: 0.25,
      });
      const lfo = api.addNode(27, 780, 220, {
        forma: 'Seno',
        frecuencia: 0.75,
        amplitud: 18,
        offset: 0,
      });
      api.connect(dial.id, cl.id, 0);
      api.connect(cl.id, tr.id, 0);
      api.connect(tr.id, bg.id, 0);
      api.connect(bg.id, tile.id, 0);
      api.mapParam(lfo.id, tile.id, 'rotación', { amount: 1, offset: 0 });
      api.setKey(tr.id, 'rotación', 0, 0);
      api.setKey(tr.id, 'rotación', 2, 120);
      return tile.id;
    },
  },
  {
    title: 'Halftone grueso retro',
    category: 'Ruido y postproceso',
    build(api) {
      const txt = api.addNode(0, 0, 0, {
        texto: 'POP·DOT',
        tamaño: 180,
        peso: 900,
        color: '#151520',
      });
      const wave = api.addNode(13, 260, 0, {
        objetivo: 'Escala',
        forma: 'Seno',
        amplitud: 0.35,
        frecuencia: 0.6,
        velocidad: 5.4,
        variableEje: 'i',
      });
      const echo = api.addNode(41, 520, 0, {
        copias: 8,
        pasoPx: 22,
        ángulo: 135,
        escalaPaso: -0.05,
        opacidadInicio: 0.85,
        opacidadFin: 0.22,
        colorFinal: '#ff5a1f',
      });
      const bg = api.addNode(31, 780, 0, {
        colorFondo: '#f8f0dc',
        textura: 'Halftone grueso',
        opacidadTextura: 0.28,
        escalaTextura: 1.0,
      });
      const ht = api.addNode(45, 1040, 0, {
        modo: 'Puntos',
        tamañoCelda: 16,
        ángulo: 25,
        colorClaro: '#f8f0dc',
        colorOscuro: '#151520',
        contraste: 1.45,
      });
      const lfo = api.addNode(27, 780, 220, {
        forma: 'Seno',
        frecuencia: 0.9,
        amplitud: 35,
        offset: 25,
      });
      api.connect(txt.id, wave.id, 0);
      api.connect(wave.id, echo.id, 0);
      api.connect(echo.id, bg.id, 0);
      api.connect(bg.id, ht.id, 0);
      api.mapParam(lfo.id, ht.id, 'ángulo', { amount: 1, offset: 0 });
      return ht.id;
    },
  },
  {
    title: 'Voronoi vivo',
    category: 'Ruido y postproceso',
    build(api) {
      const f = api.addNode(4, 0, 0, {
        algoritmo: 'Voronoi',
        escalaX: 4.0,
        escalaY: 4.0,
        velocidad: 2.2,
        contraste: 1.35,
      });
      const vt = api.addNode(37, 260, 0, {
        texto: 'CÉLULA·V ',
        patrón: 'Muestreo por campo',
        cantidad: 180,
        radio: 460,
        umbral: 0.24,
        tamaño: 40,
        peso: 800,
      });
      const col = api.addNode(19, 520, 0, {
        modo: 'Por campo',
        paradas: ['#00f5d4', '#ff2e63', '#ffe66d'],
      });
      const bg = api.addNode(31, 780, 0, {
        colorFondo: '#0c0c14',
        gradiente: 'Radial',
        colorSecundario: '#1f1636',
        viñeta: 0.5,
      });
      const fx = api.addNode(32, 1040, 0, {
        resplandor: 0.75,
        aberraciónCromática: 10,
      });
      api.connect(f.id, vt.id, 0);
      api.connect(vt.id, col.id, 0);
      api.connect(f.id, col.id, 1);
      api.connect(col.id, bg.id, 0);
      api.connect(bg.id, fx.id, 0);
      api.setKey(vt.id, 'umbral', 0, 0.18);
      api.setKey(vt.id, 'umbral', 0.9, 0.42);
      api.setKey(vt.id, 'umbral', 1.8, 0.18);
      return fx.id;
    },
  },
  {
    title: 'Celdas Voronoi en duotono',
    category: 'Ruido y postproceso',
    build(api) {
      const f = api.addNode(4, 0, 0, {
        algoritmo: 'Voronoi',
        escalaX: 3.6,
        escalaY: 3.6,
        velocidad: 2.5,
        contraste: 1.5,
      });
      const grid = api.addNode(1, 0, 180, {
        texto: '■',
        filas: 28,
        columnas: 28,
        llenarLienzo: true,
        tamaño: 48,
        peso: 900,
        tracking: 0,
        interlineado: 48,
        color: '#ffffff',
      });
      const col = api.addNode(19, 260, 100, {
        modo: 'Por campo',
        paradas: ['#000000', '#909090', '#ffffff'],
      });
      const txt = api.addNode(0, 0, 360, {
        texto: 'VORONOI',
        tamaño: 185,
        peso: 900,
        color: '#ffffff',
      });
      const wave = api.addNode(13, 260, 360, {
        objetivo: 'Posición Y',
        forma: 'Seno',
        amplitud: 36,
        frecuencia: 0.45,
        velocidad: 5.0,
        variableEje: 'i',
      });
      const blend = api.addNode(22, 520, 200, {
        modo: 'Diferencia',
        opacidadB: 1,
      });
      const duo = api.addNode(45, 780, 200, {
        modo: 'Duotono',
        colorClaro: '#ffe66d',
        colorOscuro: '#1a237e',
        contraste: 1.4,
      });
      const lfo = api.addNode(27, 520, 420, {
        forma: 'Seno',
        frecuencia: 1.1,
        amplitud: 0.7,
        offset: 1.45,
      });
      api.connect(grid.id, col.id, 0);
      api.connect(f.id, col.id, 1);
      api.connect(txt.id, wave.id, 0);
      api.connect(col.id, blend.id, 0);
      api.connect(wave.id, blend.id, 1);
      api.connect(blend.id, duo.id, 0);
      api.mapParam(lfo.id, duo.id, 'contraste', { amount: 1, offset: 0 });
      return duo.id;
    },
  },
  {
    title: 'Feedback en vórtice',
    category: 'Ruido y postproceso',
    build(api) {
      const txt = api.addNode(0, 0, 0, {
        texto: 'ESPIRAL·99',
        tamaño: 112,
        peso: 900,
        color: '#ff007f',
      });
      const lfo = api.addNode(27, 0, 220, {
        forma: 'Seno',
        frecuencia: 1.35,
        amplitud: 0.45,
        offset: 0.7,
      });
      const att = api.addNode(43, 260, 0, {
        modo: 'Vórtice',
        radio: 460,
        fuerza: 0.7,
        rotarTangente: 68,
        escalarProximidad: 0.35,
      });
      const col = api.addNode(19, 520, 0, {
        modo: 'Por índice u',
        paradas: ['#ff007f', '#7b2ff7', '#00f0ff'],
      });
      const bg = api.addNode(31, 780, 0, {
        colorFondo: '#06060b',
      });
      const fb = api.addNode(25, 1040, 0, {
        decaimiento: 0.9,
        zoom: 1.028,
        rotación: 4,
        modoFusión: 'Añadir',
      });
      const fx = api.addNode(32, 1300, 0, {
        resplandor: 0.95,
        aberraciónCromática: 18,
      });
      api.connect(txt.id, att.id, 0);
      api.connect(lfo.id, att.id, 1);
      api.connect(att.id, col.id, 0);
      api.connect(col.id, bg.id, 0);
      api.connect(bg.id, fb.id, 0);
      api.connect(fb.id, fx.id, 0);
      api.setKey(fb.id, 'rotación', 0, 3);
      api.setKey(fb.id, 'rotación', 1.5, -5);
      return fx.id;
    },
  },
  {
    title: 'Estela prismática',
    category: 'Ruido y postproceso',
    build(api) {
      const txt = api.addNode(0, 0, 0, {
        texto: 'PRISMA',
        tamaño: 180,
        peso: 900,
        color: '#ffffff',
      });
      const wave = api.addNode(13, 260, 0, {
        objetivo: 'Posición Y',
        forma: 'Seno',
        amplitud: 52,
        frecuencia: 0.5,
        velocidad: 7.0,
        variableEje: 'i',
      });
      const echo = api.addNode(41, 520, 0, {
        copias: 16,
        pasoPx: 15,
        ángulo: 120,
        escalaPaso: -0.04,
        opacidadInicio: 0.85,
        opacidadFin: 0.08,
        colorFinal: '#47f3ff',
      });
      const lfo = api.addNode(27, 260, 220, {
        forma: 'Seno',
        frecuencia: 1.0,
        amplitud: 90,
        offset: 135,
      });
      const bg = api.addNode(31, 780, 0, {
        colorFondo: '#0b0a14',
        textura: 'Grano fílmico',
        opacidadTextura: 0.16,
      });
      const fx = api.addNode(32, 1040, 0, {
        aberraciónCromática: 44,
        resplandor: 0.85,
      });
      api.connect(txt.id, wave.id, 0);
      api.connect(wave.id, echo.id, 0);
      api.connect(echo.id, bg.id, 0);
      api.connect(bg.id, fx.id, 0);
      api.mapParam(lfo.id, echo.id, 'ángulo', { amount: 1, offset: 0 });
      return fx.id;
    },
  },
  {
    title: 'Lógica FBM: SUB y escala',
    category: 'Ruido y postproceso',
    build(api) {
      const m = api.addNode(1, 0, 0, {
        texto: 'FBM·SUB ',
        filas: 20,
        columnas: 22,
        llenarLienzo: true,
        tamaño: 40,
        peso: 800,
        tracking: 1,
        interlineado: 62,
        color: '#111111',
      });
      const f1 = api.addNode(4, 0, 180, {
        algoritmo: 'FBM',
        escalaX: 3.0,
        escalaY: 3.0,
        octavas: 4,
        velocidad: 2.0,
      });
      const f2 = api.addNode(4, 0, 340, {
        algoritmo: 'Simplex',
        escalaX: 2.4,
        escalaY: 2.4,
        velocidad: -1.8,
      });
      const logic = api.addNode(24, 260, 260, {
        operación: 'SUB',
        recortar01: true,
      });
      const expr = api.addNode(26, 520, 0, {
        size: 'size * (0.35 + 1.45 * luma)',
        rot: 'rot + (luma - 0.5) * 2.2 * sin(t * 4)',
        alpha: 'clamp(0.2 + luma * 0.9, 0, 1)',
      });
      const col = api.addNode(19, 780, 0, {
        modo: 'Por campo',
        paradas: ['#1b1f3b', '#e63946', '#f4a261'],
      });
      const bg = api.addNode(31, 1040, 0, {
        colorFondo: '#f4efe6',
        textura: 'Papel algodón',
        opacidadTextura: 0.25,
      });
      const fx = api.addNode(32, 1300, 0, {
        aberraciónCromática: 9,
      });
      api.connect(f1.id, logic.id, 0);
      api.connect(f2.id, logic.id, 1);
      api.connect(m.id, expr.id, 0);
      api.connect(logic.id, expr.id, 2);
      api.connect(expr.id, col.id, 0);
      api.connect(logic.id, col.id, 1);
      api.connect(col.id, bg.id, 0);
      api.connect(bg.id, fx.id, 0);
      return fx.id;
    },
  },
  {
    title: 'Ondas de campo en expresión',
    category: 'Ruido y postproceso',
    build(api) {
      const m = api.addNode(1, 0, 0, {
        texto: 'ONDA·MATH ',
        filas: 18,
        columnas: 20,
        llenarLienzo: true,
        tamaño: 42,
        peso: 700,
        tracking: 2,
        interlineado: 66,
        color: '#a8dadc',
      });
      const f1 = api.addNode(4, 0, 180, {
        algoritmo: 'FBM',
        escalaX: 2.8,
        escalaY: 2.8,
        octavas: 3,
        velocidad: 1.8,
      });
      const f2 = api.addNode(4, 0, 340, {
        algoritmo: 'Anillos',
        escalaX: 3.0,
        escalaY: 3.0,
        velocidad: 3.2,
      });
      const logic = api.addNode(24, 260, 260, {
        operación: 'LERP',
        peso: 0.5,
        recortar01: true,
      });
      const expr = api.addNode(26, 520, 0, {
        y: 'y + sin(nx * 10 + t * 8) * 32 * luma',
        scaleX: '0.5 + 1.2 * luma',
        scaleY: '0.5 + 1.2 * (1 - luma)',
        alpha: '0.35 + 0.65 * abs(sin(r * 0.02 - t * 6))',
      });
      const bg = api.addNode(31, 780, 0, {
        colorFondo: '#0e101c',
      });
      const fx = api.addNode(32, 1040, 0, {
        resplandor: 0.65,
        aberraciónCromática: 22,
      });
      api.connect(f1.id, logic.id, 0);
      api.connect(f2.id, logic.id, 1);
      api.connect(m.id, expr.id, 0);
      api.connect(logic.id, expr.id, 2);
      api.connect(expr.id, bg.id, 0);
      api.connect(bg.id, fx.id, 0);
      return fx.id;
    },
  },
  {
    title: 'Duotono de ruido líquido',
    category: 'Ruido y postproceso',
    build(api) {
      const m = api.addNode(1, 0, 0, {
        texto: 'LÍQUIDO ',
        filas: 20,
        columnas: 22,
        llenarLienzo: true,
        tamaño: 44,
        peso: 900,
        tracking: 1,
        interlineado: 62,
        color: '#f5f5f2',
      });
      const f1 = api.addNode(4, 0, 180, {
        algoritmo: 'FBM',
        escalaX: 3.0,
        escalaY: 3.0,
        octavas: 3,
        velocidad: 2.2,
      });
      const f2 = api.addNode(4, 0, 340, {
        algoritmo: 'Ondas seno',
        escalaX: 2.5,
        escalaY: 2.5,
        velocidad: -2.4,
      });
      const logic = api.addNode(24, 260, 260, {
        operación: 'SCREEN',
        recortar01: true,
      });
      const disp = api.addNode(16, 520, 0, {
        fuerzaX: 90,
        fuerzaY: 90,
        modoVector: 'Curl',
        rotarPorCampo: 18,
      });
      const bg = api.addNode(31, 780, 0, {
        colorFondo: '#141414',
      });
      const duo = api.addNode(45, 1040, 0, {
        modo: 'Duotono',
        colorClaro: '#ff6b35',
        colorOscuro: '#102542',
        contraste: 1.5,
      });
      api.connect(f1.id, logic.id, 0);
      api.connect(f2.id, logic.id, 1);
      api.connect(m.id, disp.id, 0);
      api.connect(logic.id, disp.id, 1);
      api.connect(disp.id, bg.id, 0);
      api.connect(bg.id, duo.id, 0);
      return duo.id;
    },
  },
  {
    title: 'Líneas de grabado en movimiento',
    category: 'Ruido y postproceso',
    build(api) {
      const txt = api.addNode(0, 0, 0, {
        texto: 'GRABADO',
        tamaño: 160,
        peso: 900,
        color: '#181410',
      });
      const wave = api.addNode(13, 260, 0, {
        objetivo: 'Escala',
        forma: 'Seno',
        amplitud: 0.4,
        frecuencia: 0.55,
        velocidad: 6.0,
        variableEje: 'i',
      });
      const cl = api.addNode(15, 520, 0, {
        copias: 5,
        distribución: 'Lineal',
        dx: 0,
        dy: 120,
        dEscala: -0.05,
      });
      const bg = api.addNode(31, 780, 0, {
        colorFondo: '#f5f0e6',
        gradiente: 'Lineal',
        colorSecundario: '#d8cbb8',
      });
      const ht = api.addNode(45, 1040, 0, {
        modo: 'Líneas',
        tamañoCelda: 9,
        ángulo: 20,
        colorClaro: '#f5f0e6',
        colorOscuro: '#181410',
        contraste: 1.35,
      });
      const lfo = api.addNode(27, 780, 220, {
        forma: 'Seno',
        frecuencia: 0.85,
        amplitud: 40,
        offset: 15,
      });
      api.connect(txt.id, wave.id, 0);
      api.connect(wave.id, cl.id, 0);
      api.connect(cl.id, bg.id, 0);
      api.connect(bg.id, ht.id, 0);
      api.mapParam(lfo.id, ht.id, 'ángulo', { amount: 1, offset: 0 });
      return ht.id;
    },
  },
  {
    title: 'Máscara de ruido y permutación',
    category: 'Ruido y postproceso',
    build(api) {
      const m = api.addNode(1, 0, 0, {
        texto: 'PERMUTA·07 ',
        filas: 18,
        columnas: 20,
        llenarLienzo: true,
        fuente: 'Space Mono',
        tamaño: 40,
        peso: 700,
        tracking: 2,
        interlineado: 64,
        color: '#ffd54f',
      });
      const lfo = api.addNode(27, 0, 200, {
        forma: 'Seno',
        frecuencia: 1.1,
        amplitud: 0.42,
        offset: 0.45,
      });
      const mut = api.addNode(30, 260, 0, {
        operación: 'Permutación por semilla',
        progreso: 0.45,
        semilla: 1337,
      });
      const f = api.addNode(4, 260, 220, {
        algoritmo: 'FBM',
        escalaX: 2.6,
        escalaY: 2.6,
        octavas: 3,
        velocidad: 2.1,
      });
      const mask = api.addNode(23, 520, 0, {
        operador: 'EN RANGO',
        umbralMin: 0.25,
        umbralMax: 0.78,
        granularidad: 'Carácter',
        acciónOcultar: 'Alfa',
      });
      const col = api.addNode(19, 780, 0, {
        modo: 'Por campo',
        paradas: ['#ff5e3a', '#ffd54f', '#ffffff'],
      });
      const bg = api.addNode(31, 1040, 0, {
        colorFondo: '#111216',
        textura: 'Grano fílmico',
        opacidadTextura: 0.22,
      });
      const fx = api.addNode(32, 1300, 0, {
        resplandor: 0.55,
        aberraciónCromática: 15,
      });
      api.connect(m.id, mut.id, 0);
      api.connect(lfo.id, mut.id, 1);
      api.connect(mut.id, mask.id, 0);
      api.connect(f.id, mask.id, 1);
      api.connect(mask.id, col.id, 0);
      api.connect(f.id, col.id, 1);
      api.connect(col.id, bg.id, 0);
      api.connect(bg.id, fx.id, 0);
      return fx.id;
    },
  },
  {
    title: 'Eco radial con desenfoque',
    category: 'Ruido y postproceso',
    build(api) {
      const txt = api.addNode(0, 0, 0, {
        texto: 'ECO',
        tamaño: 110,
        peso: 900,
        color: '#ffffff',
      });
      const cl = api.addNode(15, 260, 0, {
        copias: 6,
        distribución: 'Circular',
        dx: 240,
        dy: 240,
        dRot: 60,
      });
      const tr = api.addNode(12, 520, 0, {
        rotación: 0,
        pivote: 'Centro del lienzo',
      });
      const echo = api.addNode(41, 780, 0, {
        copias: 12,
        pasoPx: 12,
        ángulo: 90,
        escalaPaso: -0.04,
        opacidadInicio: 0.72,
        opacidadFin: 0.06,
        colorFinal: '#c77dff',
      });
      const bg = api.addNode(31, 1040, 0, {
        colorFondo: '#090710',
      });
      const fx = api.addNode(32, 1300, 0, {
        desenfoqueDireccional: 3,
        resplandor: 1.0,
        aberraciónCromática: 32,
      });
      const frame = api.addNode(49, 1560, 0, {
        forma: 'Círculo',
        margen: 80,
        grosorBorde: 2,
        colorMarco: '#050408',
        colorBorde: '#c77dff',
        marcasRegistro: true,
      });
      api.connect(txt.id, cl.id, 0);
      api.connect(cl.id, tr.id, 0);
      api.connect(tr.id, echo.id, 0);
      api.connect(echo.id, bg.id, 0);
      api.connect(bg.id, fx.id, 0);
      api.connect(fx.id, frame.id, 0);
      api.setKey(tr.id, 'rotación', 0, 0);
      api.setKey(tr.id, 'rotación', 1.8, 180);
      return frame.id;
    },
  },
  {
    title: 'Retroalimentación en máscara FBM',
    category: 'Ruido y postproceso',
    build(api) {
      const txt = api.addNode(0, 0, 0, {
        texto: 'LOOP·FB',
        tamaño: 165,
        peso: 900,
        color: '#f2f7ff',
      });
      const f1 = api.addNode(4, 0, 180, {
        algoritmo: 'FBM',
        escalaX: 2.8,
        escalaY: 2.8,
        octavas: 3,
        velocidad: 1.8,
      });
      const f2 = api.addNode(4, 0, 340, {
        algoritmo: 'Voronoi',
        escalaX: 3.2,
        escalaY: 3.2,
        velocidad: 2.2,
      });
      const logic = api.addNode(24, 260, 260, {
        operación: 'MIN (AND)',
        recortar01: true,
      });
      const disp = api.addNode(16, 520, 0, {
        fuerzaX: 70,
        fuerzaY: 70,
        modoVector: 'Gradiente',
        rotarPorCampo: 12,
      });
      const bg = api.addNode(31, 780, 0, {
        colorFondo: '#05070e',
      });
      const fb = api.addNode(25, 1040, 0, {
        decaimiento: 0.88,
        zoom: 1.02,
        dx: 6,
        dy: -4,
        modoFusión: 'Exclusión',
      });
      const fx = api.addNode(32, 1300, 0, {
        aberraciónCromática: 50,
        resplandor: 0.6,
      });
      api.connect(f1.id, logic.id, 0);
      api.connect(f2.id, logic.id, 1);
      api.connect(txt.id, disp.id, 0);
      api.connect(logic.id, disp.id, 1);
      api.connect(disp.id, bg.id, 0);
      api.connect(bg.id, fb.id, 0);
      api.connect(fb.id, fx.id, 0);
      api.setKey(fb.id, 'dx', 0, -10);
      api.setKey(fb.id, 'dx', 1, 10);
      api.setKey(fb.id, 'dy', 0, 6);
      api.setKey(fb.id, 'dy', 1, -6);
      return fx.id;
    },
  },
  {
    title: 'Espectro prismático total',
    category: 'Ruido y postproceso',
    build(api) {
      const m = api.addNode(1, 0, 0, {
        texto: 'RGB·60PX ',
        filas: 16,
        columnas: 18,
        llenarLienzo: true,
        tamaño: 50,
        peso: 900,
        tracking: 2,
        interlineado: 68,
        color: '#ffffff',
      });
      const f1 = api.addNode(4, 0, 180, {
        algoritmo: 'Ondas seno',
        escalaX: 2.8,
        escalaY: 2.8,
        velocidad: 3.4,
      });
      const f2 = api.addNode(4, 0, 340, {
        algoritmo: 'Anillos',
        escalaX: 3.0,
        escalaY: 3.0,
        velocidad: 4.0,
      });
      const logic = api.addNode(24, 260, 260, {
        operación: 'MAX (OR)',
        recortar01: true,
      });
      const col = api.addNode(19, 520, 0, {
        modo: 'Por campo',
        paradas: ['#ff206e', '#fbff12', '#41ead4'],
      });
      const lfo = api.addNode(27, 520, 220, {
        forma: 'Seno',
        frecuencia: 1.0,
        amplitud: 0.45,
        offset: 0.55,
      });
      const stag = api.addNode(44, 780, 0, {
        progreso: 0.7,
        ventana: 0.45,
        curva: 'Elástica',
        orden: 'Centro',
        desplazamientoY: 38,
        escalaInicial: 0.35,
        rotaciónInicial: 18,
        opacidadInicial: 0.3,
      });
      const bg = api.addNode(31, 1040, 0, {
        colorFondo: '#07070c',
        viñeta: 0.5,
      });
      const fx = api.addNode(32, 1300, 0, {
        aberraciónCromática: 60,
        resplandor: 0.9,
        ángulo: 0,
      });
      const frame = api.addNode(49, 1560, 0, {
        forma: 'Franjas',
        margen: 90,
        grosorBorde: 2,
        colorMarco: '#050508',
        colorBorde: '#41ead4',
        marcasRegistro: true,
      });
      api.connect(f1.id, logic.id, 0);
      api.connect(f2.id, logic.id, 1);
      api.connect(m.id, col.id, 0);
      api.connect(logic.id, col.id, 1);
      api.connect(col.id, stag.id, 0);
      api.mapParam(lfo.id, stag.id, 'progreso', { amount: 1, offset: 0 });
      api.connect(stag.id, bg.id, 0);
      api.connect(bg.id, fx.id, 0);
      api.connect(fx.id, frame.id, 0);
      api.setKey(fx.id, 'ángulo', 0, 0);
      api.setKey(fx.id, 'ángulo', 2, 180);
      return frame.id;
    },
  },
];
