export const basicasDemos = [
  {
    category: 'Básicas',
    title: 'Onda senoidal sobre texto',
    build(api) {
      const texto = api.addNode(0, 0, 0, {
        texto: 'ONDA SENOIDAL ',
        repetir: true,
        copias: 2,
        fuente: 'Archivo',
        tamaño: 74,
        peso: 800,
        color: '#1b1a17',
        mayúsculas: true,
      }).id;
      const onda = api.addNode(13, 330, 0, {
        objetivo: 'Posición Y',
        forma: 'Seno',
        amplitud: 95,
        frecuencia: 0.42,
        fase: 0,
        velocidad: 2.6,
        variableEje: 'i',
      }).id;
      const papel = api.addNode(31, 660, 0, {
        colorFondo: '#e6d8be',
        gradiente: 'Radial',
        colorSecundario: '#c9b38c',
        textura: 'Papel kraft',
        opacidadTextura: 0.28,
        escalaTextura: 1.1,
        viñeta: 0.16,
      }).id;
      api.connect(texto, onda, 0, false);
      api.connect(onda, papel, 0, false);
      api.setKey(onda, 'amplitud', 0, 60, 'suave');
      api.setKey(onda, 'amplitud', 1.2, 130, 'suave');
      api.setKey(onda, 'amplitud', 4, 60, 'suave');
      return papel;
    },
  },
  {
    category: 'Básicas',
    title: 'Texto sobre espiral de Arquímedes',
    build(api) {
      const texto = api.addNode(0, 0, -90, {
        texto: 'TRAZO CONTINUO • ',
        repetir: true,
        copias: 10,
        fuente: 'Space Mono',
        tamaño: 26,
        peso: 700,
        color: '#f2f7ff',
        mayúsculas: true,
      }).id;
      const espiral = api.addNode(7, 0, 90, {
        tipo: 'Arquímedes',
        vueltas: 4.5,
        radioInicio: 45,
        radioFin: 430,
        sentido: 'horario',
      }).id;
      const ruta = api.addNode(8, 330, 0, {
        inicioPorc: 0,
        espaciado: 2,
        alinearTangente: true,
        offsetNormal: 0,
        compensarCurvatura: 0.6,
        bucle: true,
      }).id;
      const papel = api.addNode(31, 660, 0, {
        colorFondo: '#134284',
        gradiente: 'Radial',
        colorSecundario: '#0b254d',
        textura: 'Cianotipo',
        opacidadTextura: 0.3,
        escalaTextura: 1,
        viñeta: 0.24,
      }).id;
      api.connect(texto, ruta, 0, false);
      api.connect(espiral, ruta, 1, false);
      api.connect(ruta, papel, 0, false);
      api.setKey(ruta, 'inicioPorc', 0, 0, 'lineal');
      api.setKey(ruta, 'inicioPorc', 4, 100, 'lineal');
      return papel;
    },
  },
  {
    category: 'Básicas',
    title: 'Duplicado radial con desfase',
    build(api) {
      const texto = api.addNode(0, 0, -80, {
        texto: 'MÓDULO',
        fuente: 'Archivo',
        tamaño: 64,
        peso: 900,
        color: '#e63946',
        mayúsculas: true,
      }).id;
      const lfo = api.addNode(27, 0, 100, {
        forma: 'Seno',
        modoFrecuencia: 'Hz',
        frecuencia: 0.9,
        amplitud: 1,
        offset: 0,
        fase: 0,
      }).id;
      const duplicar = api.addNode(15, 330, 0, {
        copias: 12,
        distribución: 'Circular',
        dx: 220,
        dy: 0,
        dRot: 30,
        dEscala: -0.025,
        dOpacidad: -0.04,
        dFase: 0.4,
      }).id;
      const papel = api.addNode(31, 660, 0, {
        colorFondo: '#f4efe6',
        gradiente: 'Ninguno',
        textura: 'Risografía',
        opacidadTextura: 0.26,
        escalaTextura: 1.2,
        viñeta: 0.1,
      }).id;
      api.connect(texto, duplicar, 0, false);
      api.connect(duplicar, papel, 0, false);
      api.mapParam(lfo, duplicar, 'dFase', {
        amount: 2.5,
        offset: 0.4,
        mode: 'add',
      });
      api.setKey(duplicar, 'dRot', 0, 20, 'suave');
      api.setKey(duplicar, 'dRot', 2, 48, 'suave');
      api.setKey(duplicar, 'dRot', 4, 20, 'suave');
      return papel;
    },
  },
  {
    category: 'Básicas',
    title: 'Simetría radial de seis ejes',
    build(api) {
      const texto = api.addNode(0, 0, 0, {
        texto: 'EJE / 06',
        fuente: 'Archivo',
        tamaño: 62,
        peso: 800,
        color: '#111111',
        mayúsculas: true,
      }).id;
      const mover = api.addNode(12, 300, 0, {
        tx: 165,
        ty: 0,
        rotación: 0,
        escalaX: 0.9,
        escalaY: 0.9,
        pivote: 'Centro del lienzo',
      }).id;
      const simetria = api.addNode(14, 600, 0, {
        modo: 'Radial',
        segmentos: 6,
        ejeX: 0.5,
        ejeY: 0.5,
        espejarGlifos: true,
        ánguloBase: 0,
      }).id;
      const papel = api.addNode(31, 900, 0, {
        colorFondo: '#f5f5f2',
        gradiente: 'Radial',
        colorSecundario: '#d8d8d0',
        textura: 'Moiré fino',
        opacidadTextura: 0.22,
        escalaTextura: 1,
        viñeta: 0.12,
      }).id;
      api.connect(texto, mover, 0, false);
      api.connect(mover, simetria, 0, false);
      api.connect(simetria, papel, 0, false);
      api.setKey(mover, 'rotación', 0, 0, 'lineal');
      api.setKey(mover, 'rotación', 4, 360, 'lineal');
      api.setKey(simetria, 'ánguloBase', 0, 0, 'suave');
      api.setKey(simetria, 'ánguloBase', 4, 60, 'suave');
      return papel;
    },
  },
  {
    category: 'Básicas',
    title: 'Grilla de texto con gradiente por índice',
    build(api) {
      const grilla = api.addNode(1, 0, -70, {
        texto: 'GRILLA·',
        filas: 16,
        columnas: 20,
        llenarLienzo: true,
        tracking: 2,
        interlineado: 64,
        alineación: 'centro',
        desfaseFila: 0,
        fuente: 'Space Mono',
        tamaño: 32,
        peso: 700,
        color: '#1b1b1b',
        mayúsculas: true,
      }).id;
      const lfo = api.addNode(27, 0, 110, {
        forma: 'Seno',
        modoFrecuencia: 'Hz',
        frecuencia: 0.8,
        amplitud: 1,
        offset: 0,
        fase: 0,
      }).id;
      const color = api.addNode(19, 330, 0, {
        modo: 'Por índice u',
        paradas: ['#1d3557', '#d62828'],
        ángulo: 25,
        trazoGrosor: 0,
      }).id;
      const papel = api.addNode(31, 660, 0, {
        colorFondo: '#dfd3b5',
        gradiente: 'Radial',
        colorSecundario: '#bfb08d',
        textura: 'Diario viejo',
        opacidadTextura: 0.32,
        escalaTextura: 1,
        viñeta: 0.22,
      }).id;
      api.connect(grilla, color, 0, false);
      api.connect(color, papel, 0, false);
      api.mapParam(lfo, grilla, 'desfaseFila', {
        amount: 140,
        offset: 0,
        mode: 'set',
      });
      api.setKey(color, 'ángulo', 0, 0, 'lineal');
      api.setKey(color, 'ángulo', 4, 180, 'lineal');
      return papel;
    },
  },
  {
    category: 'Básicas',
    title: 'Regla angular giratoria',
    build(api) {
      const regla = api.addNode(2, 0, -70, {
        inicioGrados: 0,
        finGrados: 360,
        pasoGrados: 15,
        radio: 310,
        formato: 'grados',
        orientación: 'radial',
        fuente: 'Space Mono',
        tamaño: 24,
        peso: 700,
        color: '#e8f3ff',
      }).id;
      const lfo = api.addNode(27, 0, 110, {
        forma: 'Seno',
        modoFrecuencia: 'Hz',
        frecuencia: 1.0,
        amplitud: 1,
        offset: 0,
        fase: 0,
      }).id;
      const girar = api.addNode(12, 330, 0, {
        tx: 0,
        ty: 0,
        rotación: 0,
        escalaX: 1,
        escalaY: 1,
        pivote: 'Centro del lienzo',
      }).id;
      const papel = api.addNode(31, 660, 0, {
        colorFondo: '#0e3c78',
        gradiente: 'Radial',
        colorSecundario: '#081f3f',
        textura: 'Cianotipo',
        opacidadTextura: 0.25,
        escalaTextura: 1,
        viñeta: 0.2,
      }).id;
      api.connect(regla, girar, 0, false);
      api.connect(girar, papel, 0, false);
      api.mapParam(lfo, regla, 'radio', {
        amount: 75,
        offset: 310,
        mode: 'set',
      });
      api.setKey(girar, 'rotación', 0, 0, 'lineal');
      api.setKey(girar, 'rotación', 4, 360, 'lineal');
      return papel;
    },
  },
  {
    category: 'Básicas',
    title: 'Deformación por campo Simplex',
    build(api) {
      const grilla = api.addNode(1, 0, -90, {
        texto: 'CAMPO',
        filas: 15,
        columnas: 16,
        llenarLienzo: true,
        tracking: 0,
        interlineado: 68,
        alineación: 'centro',
        fuente: 'Archivo',
        tamaño: 30,
        peso: 700,
        color: '#e8f1ff',
        mayúsculas: true,
      }).id;
      const campo = api.addNode(4, 0, 90, {
        algoritmo: 'Simplex',
        escalaX: 2.8,
        escalaY: 2.8,
        octavas: 3,
        velocidad: 1.4,
        semilla: 19,
        contraste: 1.3,
      }).id;
      const desplazar = api.addNode(16, 330, 0, {
        fuerzaX: 90,
        fuerzaY: 90,
        modoVector: 'Curl',
        rotarPorCampo: 45,
        escalarPorCampo: 0.35,
        opacidadPorCampo: false,
      }).id;
      const papel = api.addNode(31, 660, 0, {
        colorFondo: '#0b0f17',
        gradiente: 'Radial',
        colorSecundario: '#1a2335',
        textura: 'Líneas CRT',
        opacidadTextura: 0.3,
        escalaTextura: 1,
        viñeta: 0.25,
      }).id;
      api.connect(grilla, desplazar, 0, false);
      api.connect(campo, desplazar, 1, false);
      api.connect(desplazar, papel, 0, false);
      api.setKey(desplazar, 'fuerzaX', 0, 40, 'suave');
      api.setKey(desplazar, 'fuerzaX', 1.5, 130, 'suave');
      api.setKey(desplazar, 'fuerzaX', 4, 40, 'suave');
      return papel;
    },
  },
  {
    category: 'Básicas',
    title: 'Máscara booleana sobre grilla',
    build(api) {
      const grilla = api.addNode(1, 0, -90, {
        texto: '01█',
        filas: 22,
        columnas: 26,
        llenarLienzo: true,
        tracking: 4,
        interlineado: 48,
        alineación: 'centro',
        fuente: 'Space Mono',
        tamaño: 24,
        peso: 700,
        color: '#6dff96',
      }).id;
      const anillos = api.addNode(4, 0, 90, {
        algoritmo: 'Anillos',
        escalaX: 4.5,
        escalaY: 4.5,
        octavas: 2,
        velocidad: 1.6,
        semilla: 7,
        contraste: 1.4,
      }).id;
      const mascara = api.addNode(23, 330, 0, {
        operador: 'UMBRAL >',
        umbralMin: 0.45,
        umbralMax: 0.85,
        granularidad: 'Carácter',
        deshilachadoBorde: 0.1,
        acciónOcultar: 'Alfa',
      }).id;
      const papel = api.addNode(31, 660, 0, {
        colorFondo: '#04140a',
        gradiente: 'Radial',
        colorSecundario: '#0b2b15',
        textura: 'Fósforo verde',
        opacidadTextura: 0.32,
        escalaTextura: 1,
        viñeta: 0.28,
      }).id;
      api.connect(grilla, mascara, 0, false);
      api.connect(anillos, mascara, 1, false);
      api.connect(mascara, papel, 0, false);
      api.setKey(mascara, 'umbralMin', 0, 0.2, 'suave');
      api.setKey(mascara, 'umbralMin', 1.2, 0.72, 'suave');
      api.setKey(mascara, 'umbralMin', 4, 0.2, 'suave');
      return papel;
    },
  },
  {
    category: 'Básicas',
    title: 'Oscilador LFO sobre escala tipográfica',
    build(api) {
      const texto = api.addNode(0, 0, -80, {
        texto: 'PULSO',
        fuente: 'Archivo',
        tamaño: 150,
        peso: 900,
        color: '#111111',
        mayúsculas: true,
      }).id;
      const lfo = api.addNode(27, 0, 100, {
        forma: 'Seno',
        modoFrecuencia: 'Hz',
        frecuencia: 1.25,
        amplitud: 1,
        offset: 0,
        fase: 0,
      }).id;
      const transformar = api.addNode(12, 330, 0, {
        tx: 0,
        ty: 0,
        rotación: 0,
        escalaX: 1,
        escalaY: 1,
        sesgoX: 0,
        sesgoY: 0,
        pivote: 'Centro del lienzo',
      }).id;
      const papel = api.addNode(31, 660, 0, {
        colorFondo: '#f4efe6',
        gradiente: 'Ninguno',
        textura: 'Halftone grueso',
        opacidadTextura: 0.24,
        escalaTextura: 1.1,
        viñeta: 0.12,
      }).id;
      api.connect(texto, transformar, 0, false);
      api.connect(transformar, papel, 0, false);
      api.mapParam(lfo, transformar, 'escalaX', {
        amount: 0.45,
        offset: 1.05,
        mode: 'set',
      });
      api.mapParam(lfo, transformar, 'escalaY', {
        amount: -0.35,
        offset: 1.05,
        mode: 'set',
      });
      api.mapParam(lfo, transformar, 'sesgoX', {
        amount: 0.35,
        offset: 0,
        mode: 'set',
      });
      return papel;
    },
  },
  {
    category: 'Básicas',
    title: 'Expresión matemática senoidal en glifos',
    build(api) {
      const texto = api.addNode(0, 0, 0, {
        texto: 'FÓRMULA ',
        repetir: true,
        copias: 3,
        fuente: 'Archivo',
        tamaño: 58,
        peso: 800,
        color: '#80f5ff',
        mayúsculas: true,
      }).id;
      const expr = api.addNode(26, 330, 0, {
        x: 'x',
        y: 'y + sin(u * TAU * 2 + t * 5) * 110',
        rot: 'cos(u * TAU * 2 + t * 4) * 32',
        scaleX: '0.75 + 0.55 * abs(sin(t * 3.5 + i * 0.45))',
        scaleY: '0.75 + 0.55 * abs(cos(t * 3.5 + i * 0.45))',
        size: 'size',
        alpha: '0.55 + 0.45 * abs(sin(u * PI * 2 + t * 2.5))',
        visible: 'visible',
      }).id;
      const papel = api.addNode(31, 660, 0, {
        colorFondo: '#0c1018',
        gradiente: 'Radial',
        colorSecundario: '#1c2638',
        textura: 'Líneas CRT',
        opacidadTextura: 0.28,
        escalaTextura: 1,
        viñeta: 0.22,
      }).id;
      api.connect(texto, expr, 0, false);
      api.connect(expr, papel, 0, false);
      return papel;
    },
  },
  {
    category: 'Básicas',
    title: 'Transformación de cadena progresiva',
    build(api) {
      const texto = api.addNode(0, 0, -90, {
        texto: 'CIFRADO\nDE TEXTO\nEN VIVO',
        fuente: 'Space Mono',
        tamaño: 84,
        peso: 700,
        color: '#8aff9e',
        mayúsculas: true,
      }).id;
      const lfo = api.addNode(27, 0, 90, {
        forma: 'Sierra',
        modoFrecuencia: 'Hz',
        frecuencia: 0.75,
        amplitud: 1,
        offset: 0.5,
        fase: 0,
      }).id;
      const mutar = api.addNode(30, 330, 0, {
        operación: 'Desplazamiento César',
        progreso: 0.5,
        semilla: 42,
        sustituto: '█',
      }).id;
      const papel = api.addNode(31, 660, 0, {
        colorFondo: '#06140a',
        gradiente: 'Radial',
        colorSecundario: '#0f2d18',
        textura: 'Fósforo verde',
        opacidadTextura: 0.34,
        escalaTextura: 1,
        viñeta: 0.25,
      }).id;
      api.connect(texto, mutar, 0, false);
      api.connect(lfo, mutar, 1, false);
      api.connect(mutar, papel, 0, false);
      api.setKey(mutar, 'progreso', 0, 0, 'lineal');
      api.setKey(mutar, 'progreso', 4, 1, 'lineal');
      return papel;
    },
  },
  {
    category: 'Básicas',
    title: 'Cascada temporal de entrada',
    build(api) {
      const texto = api.addNode(0, 0, -80, {
        texto: 'ENTRADA ESCALONADA',
        unidad: 'Carácter',
        fuente: 'Archivo',
        tamaño: 64,
        peso: 800,
        color: '#1f2937',
        mayúsculas: true,
      }).id;
      const lfo = api.addNode(27, 0, 100, {
        forma: 'Triángulo',
        modoFrecuencia: 'Hz',
        frecuencia: 0.6,
        amplitud: 0.5,
        offset: 0.5,
        fase: 0,
      }).id;
      const cascada = api.addNode(44, 330, 0, {
        progreso: 0.5,
        ventana: 0.38,
        curva: 'Elástica',
        orden: 'Centro',
        desplazamientoY: 140,
        escalaInicial: 0.25,
        rotaciónInicial: 35,
        opacidadInicial: 0,
      }).id;
      const papel = api.addNode(31, 660, 0, {
        colorFondo: '#f5f0e6',
        gradiente: 'Ninguno',
        textura: 'Risografía',
        opacidadTextura: 0.25,
        escalaTextura: 1.1,
        viñeta: 0.1,
      }).id;
      api.connect(texto, cascada, 0, false);
      api.connect(cascada, papel, 0, false);
      api.mapParam(lfo, cascada, 'progreso', {
        amount: 1,
        offset: 0,
        mode: 'set',
      });
      api.setKey(cascada, 'rotaciónInicial', 0, 20, 'suave');
      api.setKey(cascada, 'rotaciónInicial', 2, 75, 'suave');
      api.setKey(cascada, 'rotaciónInicial', 4, 20, 'suave');
      return papel;
    },
  },
  {
    category: 'Básicas',
    title: 'Estela tipográfica con desplazamiento',
    build(api) {
      const texto = api.addNode(0, 0, 0, {
        texto: 'ESTELA',
        fuente: 'Archivo',
        tamaño: 120,
        peso: 900,
        color: '#ffffff',
        mayúsculas: true,
      }).id;
      const mover = api.addNode(12, 300, 0, {
        tx: 0,
        ty: 0,
        rotación: 0,
        escalaX: 1,
        escalaY: 1,
      }).id;
      const estela = api.addNode(41, 600, 0, {
        copias: 10,
        pasoPx: 26,
        ángulo: 135,
        escalaPaso: -0.04,
        opacidadInicio: 0.78,
        opacidadFin: 0.08,
        colorFinal: '#60e4cc',
      }).id;
      const papel = api.addNode(31, 900, 0, {
        colorFondo: '#103b75',
        gradiente: 'Radial',
        colorSecundario: '#081d3b',
        textura: 'Cianotipo',
        opacidadTextura: 0.28,
        escalaTextura: 1,
        viñeta: 0.2,
      }).id;
      api.connect(texto, mover, 0, false);
      api.connect(mover, estela, 0, false);
      api.connect(estela, papel, 0, false);
      api.setKey(mover, 'tx', 0, -90, 'suave');
      api.setKey(mover, 'tx', 2, 90, 'suave');
      api.setKey(mover, 'tx', 4, -90, 'suave');
      api.setKey(estela, 'ángulo', 0, 120, 'lineal');
      api.setKey(estela, 'ángulo', 4, 480, 'lineal');
      return papel;
    },
  },
  {
    category: 'Básicas',
    title: 'Caleidoscopio de glifos',
    build(api) {
      const texto = api.addNode(0, 0, 0, {
        texto: 'ÓPTICA',
        fuente: 'Archivo',
        tamaño: 78,
        peso: 900,
        color: '#111111',
        mayúsculas: true,
      }).id;
      const mover = api.addNode(12, 300, 0, {
        tx: 120,
        ty: 40,
        rotación: 0,
        escalaX: 0.95,
        escalaY: 0.95,
      }).id;
      const caleido = api.addNode(42, 600, 0, {
        sectores: 8,
        reflejarAlternos: true,
        torsión: 0,
        radioOffset: 30,
        centroX: 0.5,
        centroY: 0.5,
      }).id;
      const papel = api.addNode(31, 900, 0, {
        colorFondo: '#f4f3ef',
        gradiente: 'Radial',
        colorSecundario: '#d9d6cc',
        textura: 'Moiré fino',
        opacidadTextura: 0.24,
        escalaTextura: 1,
        viñeta: 0.14,
      }).id;
      api.connect(texto, mover, 0, false);
      api.connect(mover, caleido, 0, false);
      api.connect(caleido, papel, 0, false);
      api.setKey(mover, 'rotación', 0, 0, 'lineal');
      api.setKey(mover, 'rotación', 4, 360, 'lineal');
      api.setKey(caleido, 'torsión', 0, -45, 'suave');
      api.setKey(caleido, 'torsión', 2, 45, 'suave');
      api.setKey(caleido, 'torsión', 4, -45, 'suave');
      return papel;
    },
  },
  {
    category: 'Básicas',
    title: 'Atractor radial tipo vórtice',
    build(api) {
      const grilla = api.addNode(1, 0, -90, {
        texto: 'VÓRTICE·',
        filas: 16,
        columnas: 18,
        llenarLienzo: true,
        tracking: 0,
        interlineado: 62,
        alineación: 'centro',
        fuente: 'Space Mono',
        tamaño: 26,
        peso: 700,
        color: '#211c16',
        mayúsculas: true,
      }).id;
      const lfo = api.addNode(27, 0, 90, {
        forma: 'Seno',
        modoFrecuencia: 'Hz',
        frecuencia: 1.0,
        amplitud: 0.5,
        offset: 0.5,
        fase: 0,
      }).id;
      const atractor = api.addNode(43, 330, 0, {
        modo: 'Vórtice',
        centroX: 0.5,
        centroY: 0.5,
        radio: 420,
        fuerza: 0.9,
        rotarTangente: 45,
        escalarProximidad: 0.55,
      }).id;
      const papel = api.addNode(31, 660, 0, {
        colorFondo: '#e6d7bb',
        gradiente: 'Radial',
        colorSecundario: '#cab38b',
        textura: 'Papel kraft',
        opacidadTextura: 0.28,
        escalaTextura: 1.05,
        viñeta: 0.16,
      }).id;
      api.connect(grilla, atractor, 0, false);
      api.connect(lfo, atractor, 1, false);
      api.connect(atractor, papel, 0, false);
      api.setKey(atractor, 'centroX', 0, 0.28, 'suave');
      api.setKey(atractor, 'centroX', 2, 0.72, 'suave');
      api.setKey(atractor, 'centroX', 4, 0.28, 'suave');
      return papel;
    },
  },
  {
    category: 'Básicas',
    title: 'Trama de semitono sobre onda tipográfica',
    build(api) {
      const texto = api.addNode(0, 0, 0, {
        texto: 'TRAMA\nHALFTONE\nDENSIDAD',
        fuente: 'Archivo',
        tamaño: 118,
        peso: 900,
        color: '#111111',
        mayúsculas: true,
      }).id;
      const onda = api.addNode(13, 300, 0, {
        objetivo: 'Escala',
        forma: 'Seno',
        amplitud: 0.55,
        frecuencia: 0.55,
        fase: 0,
        velocidad: 2.8,
        variableEje: 'i',
      }).id;
      const papel = api.addNode(31, 600, 0, {
        colorFondo: '#f5f0e6',
        gradiente: 'Radial',
        colorSecundario: '#d8cfc0',
        textura: 'Halftone grueso',
        opacidadTextura: 0.22,
        escalaTextura: 1,
        viñeta: 0.1,
      }).id;
      const halftone = api.addNode(45, 900, 0, {
        modo: 'Puntos',
        tamañoCelda: 10,
        ángulo: 25,
        colorClaro: '#f4efe6',
        colorOscuro: '#111111',
        contraste: 1.4,
      }).id;
      api.connect(texto, onda, 0, false);
      api.connect(onda, papel, 0, false);
      api.connect(papel, halftone, 0, false);
      api.setKey(halftone, 'ángulo', 0, 15, 'lineal');
      api.setKey(halftone, 'ángulo', 4, 105, 'lineal');
      return halftone;
    },
  },
  {
    category: 'Básicas',
    title: 'Dispersión aleatoria con semilla animada',
    build(api) {
      const grilla = api.addNode(1, 0, 0, {
        texto: 'AZAR ',
        filas: 12,
        columnas: 14,
        llenarLienzo: true,
        tracking: 4,
        interlineado: 72,
        alineación: 'centro',
        fuente: 'Archivo',
        tamaño: 34,
        peso: 700,
        color: '#201e1a',
        mayúsculas: true,
      }).id;
      const dispersion = api.addNode(18, 330, 0, {
        varX: 28,
        varY: 28,
        varRot: 38,
        varEscala: 0.28,
        distribución: 'Gaussiana',
        semilla: 42,
        animarSemilla: true,
      }).id;
      const papel = api.addNode(31, 660, 0, {
        colorFondo: '#dfd3b5',
        gradiente: 'Radial',
        colorSecundario: '#c2b28f',
        textura: 'Diario viejo',
        opacidadTextura: 0.3,
        escalaTextura: 1,
        viñeta: 0.2,
      }).id;
      api.connect(grilla, dispersion, 0, false);
      api.connect(dispersion, papel, 0, false);
      api.setKey(dispersion, 'varX', 0, 10, 'suave');
      api.setKey(dispersion, 'varX', 1.5, 48, 'suave');
      api.setKey(dispersion, 'varX', 4, 10, 'suave');
      api.setKey(dispersion, 'varRot', 0, 12, 'suave');
      api.setKey(dispersion, 'varRot', 1.5, 70, 'suave');
      api.setKey(dispersion, 'varRot', 4, 12, 'suave');
      return papel;
    },
  },
  {
    category: 'Básicas',
    title: 'Unión intercalada de dos capas de texto',
    build(api) {
      const capaA = api.addNode(0, 0, -90, {
        texto: 'CAPA UNO',
        fuente: 'Archivo',
        tamaño: 112,
        peso: 900,
        color: '#1d4ed8',
        mayúsculas: true,
      }).id;
      const capaB = api.addNode(0, 0, 90, {
        texto: 'CAPA DOS',
        fuente: 'Space Mono',
        tamaño: 96,
        peso: 700,
        color: '#e11d48',
        mayúsculas: true,
      }).id;
      const desplazarB = api.addNode(12, 300, 90, {
        tx: 0,
        ty: 24,
        rotación: -6,
        escalaX: 1,
        escalaY: 1,
      }).id;
      const unir = api.addNode(21, 600, 0, {
        orden: 'Intercalado',
        opacidadA: 0.92,
        opacidadB: 0.88,
      }).id;
      const papel = api.addNode(31, 900, 0, {
        colorFondo: '#f4efe6',
        gradiente: 'Ninguno',
        textura: 'Risografía',
        opacidadTextura: 0.24,
        escalaTextura: 1.15,
        viñeta: 0.1,
      }).id;
      api.connect(capaB, desplazarB, 0, false);
      api.connect(capaA, unir, 0, false);
      api.connect(desplazarB, unir, 1, false);
      api.connect(unir, papel, 0, false);
      api.setKey(desplazarB, 'tx', 0, -110, 'suave');
      api.setKey(desplazarB, 'tx', 2, 110, 'suave');
      api.setKey(desplazarB, 'tx', 4, -110, 'suave');
      api.setKey(desplazarB, 'rotación', 0, -14, 'suave');
      api.setKey(desplazarB, 'rotación', 2, 14, 'suave');
      api.setKey(desplazarB, 'rotación', 4, -14, 'suave');
      return papel;
    },
  },
];
