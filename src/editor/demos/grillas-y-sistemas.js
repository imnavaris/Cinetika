export const grillasYSistemasDemos = [
  {
    title: 'Red hexagonal dinámica',
    category: 'Grillas y sistemas',
    canvas: { width: 1080, height: 1080, preset: '1:1', fps: 60, bpm: 120 },
    build(api) {
      const lfoX = api.addNode(27, 0, -180, {
        forma: 'Seno',
        frecuencia: 0.7,
        amplitud: 0.24,
        offset: 0.5,
      }).id;
      const lfoY = api.addNode(27, 0, 0, {
        forma: 'Coseno',
        frecuencia: 0.55,
        amplitud: 0.22,
        offset: 0.5,
      }).id;
      const field = api.addNode(4, 240, 140, {
        algoritmo: 'Voronoi',
        escalaX: 3.4,
        escalaY: 3.4,
        octavas: 3,
        velocidad: 1.6,
        semilla: 17,
        contraste: 1.4,
      }).id;
      const hex = api.addNode(37, 480, 0, {
        texto: 'HEX·01·SYS·',
        patrón: 'Hexagonal',
        cantidad: 220,
        radio: 430,
        umbral: 0.28,
        semilla: 17,
        fuente: 'Archivo Black',
        tamaño: 24,
        peso: 900,
        mayúsculas: true,
        color: '#e8f7f5',
      }).id;
      const vort = api.addNode(43, 720, 0, {
        modo: 'Vórtice',
        centroX: 0.5,
        centroY: 0.5,
        radio: 390,
        fuerza: 0.85,
        rotarTangente: 52,
        escalarProximidad: 0.65,
      }).id;
      const col = api.addNode(19, 960, 0, {
        modo: 'Por campo',
        paradas: ['#203848', '#38e8c8', '#f6fffd'],
      }).id;
      const echo = api.addNode(41, 1200, 0, {
        copias: 3,
        pasoPx: 7,
        ángulo: 135,
        escalaPaso: -0.04,
        opacidadInicio: 0.45,
        opacidadFin: 0.06,
        colorFinal: '#38e8c8',
      }).id;
      const paper = api.addNode(31, 1440, 0, {
        colorFondo: '#07111a',
        gradiente: 'Radial',
        colorSecundario: '#112536',
        textura: 'Cuadrícula',
        opacidadTextura: 0.14,
        escalaTextura: 1.2,
        viñeta: 0.28,
      }).id;
      const frame = api.addNode(49, 1680, 0, {
        forma: 'Marco',
        margen: 42,
        grosorBorde: 2,
        colorMarco: '#07111a',
        colorBorde: '#38e8c8',
        marcasRegistro: true,
        opacidad: 1,
      }).id;
      api.connect(field, hex, 0);
      api.connect(hex, vort, 0);
      api.connect(vort, col, 0);
      api.connect(field, col, 1);
      api.connect(col, echo, 0);
      api.connect(echo, paper, 0);
      api.connect(paper, frame, 0);
      api.mapParam(lfoX, vort, 'centroX', { amount: 1, offset: 0 });
      api.mapParam(lfoY, vort, 'centroY', { amount: 1, offset: 0 });
      api.setKey(vort, 'rotarTangente', 0, 28, 'suave');
      api.setKey(vort, 'rotarTangente', 2, 118, 'suave');
      api.setKey(vort, 'rotarTangente', 4, 28, 'suave');
      return frame;
    },
  },
  {
    title: 'Cartel suizo 3×5',
    category: 'Grillas y sistemas',
    canvas: { width: 1080, height: 1350, preset: '4:5', fps: 60, bpm: 120 },
    build(api) {
      const head = api.addNode(1, 0, -140, {
        texto: 'ORDEN ',
        filas: 3,
        columnas: 5,
        llenarLienzo: false,
        tracking: 8,
        interlineado: 155,
        alineación: 'izquierda',
        desfaseFila: 0,
        fuente: 'Archivo Black',
        tamaño: 118,
        peso: 900,
        mayúsculas: true,
        color: '#111111',
      }).id;
      const headCol = api.addNode(19, 260, -140, {
        modo: 'Por fila',
        paradas: ['#111111', '#d92b2b', '#111111'],
      }).id;
      const body = api.addNode(1, 0, 140, {
        texto: '01·MOD·02·SIS·03·RET ',
        filas: 18,
        columnas: 24,
        llenarLienzo: false,
        tracking: 3,
        interlineado: 36,
        alineación: 'justificada',
        desfaseFila: 18,
        fuente: 'Space Mono',
        tamaño: 16,
        peso: 400,
        color: '#1d1d1d',
      }).id;
      const bodyTx = api.addNode(12, 260, 140, {
        tx: 0,
        ty: 250,
        rotación: 0,
        escalaX: 1,
        escalaY: 1,
        pivote: 'Centro del lienzo',
      }).id;
      const merge = api.addNode(21, 520, 0, {
        orden: 'A sobre B',
        opacidadA: 1,
        opacidadB: 0.9,
      }).id;
      const stagger = api.addNode(44, 780, 0, {
        progreso: 0.35,
        ventana: 0.45,
        curva: 'Desacelerar',
        orden: 'Índice',
        desplazamientoY: 64,
        escalaInicial: 0.6,
        rotaciónInicial: 8,
        opacidadInicial: 0.15,
      }).id;
      const paper = api.addNode(31, 1040, 0, {
        colorFondo: '#f4f0e8',
        gradiente: 'Ninguno',
        textura: 'Papel algodón',
        opacidadTextura: 0.16,
        escalaTextura: 1,
        viñeta: 0.08,
      }).id;
      api.connect(head, headCol, 0);
      api.connect(body, bodyTx, 0);
      api.connect(headCol, merge, 0);
      api.connect(bodyTx, merge, 1);
      api.connect(merge, stagger, 0);
      api.connect(stagger, paper, 0);
      api.setKey(stagger, 'progreso', 0, 0.08, 'suave');
      api.setKey(stagger, 'progreso', 1.5, 0.95, 'suave');
      api.setKey(stagger, 'progreso', 3, 0.08, 'suave');
      return paper;
    },
  },
  {
    title: 'Columnas de periódico',
    category: 'Grillas y sistemas',
    canvas: { width: 1080, height: 1350, preset: '4:5', fps: 60, bpm: 120 },
    build(api) {
      const colL = api.addNode(1, 0, -140, {
        texto: 'CRÓNICA TIPOGRÁFICA DEL SISTEMA ',
        filas: 28,
        columnas: 18,
        llenarLienzo: false,
        tracking: 0.5,
        interlineado: 26,
        alineación: 'justificada',
        fuente: 'IBM Plex Sans Condensed',
        tamaño: 18,
        peso: 500,
        color: '#1b1815',
      }).id;
      const txL = api.addNode(12, 260, -140, {
        tx: -215,
        ty: 40,
        escalaX: 0.95,
        escalaY: 1,
      }).id;
      const colR = api.addNode(1, 0, 140, {
        texto: 'EDICIÓN · RETÍCULA · COLUMNA · ',
        filas: 28,
        columnas: 18,
        llenarLienzo: false,
        tracking: 0.5,
        interlineado: 26,
        alineación: 'izquierda',
        fuente: 'Space Mono',
        tamaño: 15,
        peso: 400,
        color: '#2b241d',
      }).id;
      const txR = api.addNode(12, 260, 140, {
        tx: 215,
        ty: 40,
        escalaX: 0.95,
        escalaY: 1,
      }).id;
      const merge = api.addNode(21, 520, 0, {
        orden: 'A sobre B',
        opacidadA: 1,
        opacidadB: 0.88,
      }).id;
      const wave = api.addNode(13, 660, 0, {
        objetivo: 'Posición Y',
        forma: 'Seno',
        amplitud: 26,
        frecuencia: 0.45,
        velocidad: 3.6,
        variableEje: 'col',
      }).id;
      const mut = api.addNode(30, 820, 0, {
        operación: 'Revelado progresivo',
        progreso: 0.35,
        semilla: 12,
        sustituto: '·',
      }).id;
      const lfoCol = api.addNode(27, 0, -280, {
        forma: 'Seno',
        frecuencia: 1.8,
        amplitud: 48,
        offset: 40,
      }).id;
      const paper = api.addNode(31, 1080, 0, {
        colorFondo: '#e6dcc5',
        gradiente: 'Radial',
        colorSecundario: '#cbbda0',
        textura: 'Diario viejo',
        opacidadTextura: 0.24,
        escalaTextura: 1.1,
        viñeta: 0.22,
      }).id;
      const matte = api.addNode(49, 1340, 0, {
        forma: 'Franjas',
        margen: 68,
        grosorBorde: 2,
        colorMarco: '#1b1815',
        colorBorde: '#7a2c22',
        marcasRegistro: true,
        opacidad: 1,
      }).id;
      api.connect(colL, txL, 0);
      api.connect(colR, txR, 0);
      api.connect(txL, merge, 0);
      api.connect(txR, merge, 1);
      api.connect(merge, wave, 0);
      api.connect(wave, mut, 0);
      api.connect(mut, paper, 0);
      api.connect(paper, matte, 0);
      api.mapParam(lfoCol, txL, 'ty', { amount: 1, offset: 0 });
      api.mapParam(lfoCol, txR, 'ty', { amount: -1, offset: 80 });
      api.setKey(mut, 'progreso', 0, 0.25, 'lineal');
      api.setKey(mut, 'progreso', 2.2, 1, 'lineal');
      api.setKey(mut, 'progreso', 4, 0.25, 'lineal');
      return matte;
    },
  },
  {
    title: 'Pliego de pruebas de registro',
    category: 'Grillas y sistemas',
    canvas: { width: 1080, height: 1350, preset: '4:5', fps: 60, bpm: 120 },
    build(api) {
      const lfo = api.addNode(27, 0, -240, {
        forma: 'Seno',
        frecuencia: 1.4,
        amplitud: 26,
        offset: 0,
      }).id;
      const cyan = api.addNode(1, 0, -60, {
        texto: 'REGISTRO CMYK + ',
        filas: 16,
        columnas: 16,
        llenarLienzo: false,
        tracking: 4,
        interlineado: 64,
        alineación: 'centro',
        fuente: 'Archivo Black',
        tamaño: 44,
        peso: 900,
        color: '#00a8e8',
      }).id;
      const mag = api.addNode(1, 0, 140, {
        texto: 'REGISTRO CMYK + ',
        filas: 16,
        columnas: 16,
        llenarLienzo: false,
        tracking: 4,
        interlineado: 64,
        alineación: 'centro',
        fuente: 'Archivo Black',
        tamaño: 44,
        peso: 900,
        color: '#e5006e',
      }).id;
      const txM = api.addNode(12, 260, 140, {
        tx: 10,
        ty: 6,
        rotación: 0.6,
      }).id;
      const blend = api.addNode(22, 520, 40, {
        modo: 'Multiplicar',
        opacidadB: 0.92,
      }).id;
      const paper = api.addNode(31, 780, 40, {
        colorFondo: '#f5f2ea',
        gradiente: 'Ninguno',
        textura: 'Papel prensa',
        opacidadTextura: 0.14,
        escalaTextura: 1,
        viñeta: 0.05,
      }).id;
      const frame = api.addNode(49, 1040, 40, {
        forma: 'Marco',
        margen: 56,
        grosorBorde: 2.5,
        colorMarco: '#111111',
        colorBorde: '#111111',
        marcasRegistro: true,
        opacidad: 1,
      }).id;
      api.connect(mag, txM, 0);
      api.connect(cyan, blend, 0);
      api.connect(txM, blend, 1);
      api.connect(blend, paper, 0);
      api.connect(paper, frame, 0);
      api.mapParam(lfo, txM, 'tx', { amount: 1, offset: 0 });
      api.setKey(txM, 'ty', 0, -14, 'suave');
      api.setKey(txM, 'ty', 1.6, 14, 'suave');
      api.setKey(txM, 'ty', 3.2, -14, 'suave');
      return frame;
    },
  },
  {
    title: 'Plano cianotipo modular',
    category: 'Grillas y sistemas',
    canvas: { width: 1080, height: 1080, preset: '1:1', fps: 60, bpm: 120 },
    build(api) {
      const dial = api.addNode(2, 0, -180, {
        inicioGrados: 0,
        finGrados: 360,
        pasoGrados: 15,
        radio: 340,
        formato: 'grados',
        orientación: 'radial',
        fuente: 'Space Mono',
        tamaño: 18,
        peso: 700,
        color: '#e8f4ff',
      }).id;
      const dRot = api.addNode(12, 260, -180, {
        rotación: 0,
      }).id;
      const poly = api.addNode(5, 0, 20, {
        primitiva: 'Polígono',
        radio: 300,
        lados: 6,
        resolución: 256,
      }).id;
      const rast = api.addNode(38, 260, 20, {
        colorRelleno: '#0d356e',
        colorTrazo: '#b8e1ff',
        grosorTrazo: 3,
        rellenar: false,
        cerrar: true,
      }).id;
      const coords = api.addNode(1, 0, 220, {
        texto: 'A1 B2 C3 D4 E5 ',
        filas: 24,
        columnas: 28,
        llenarLienzo: true,
        tracking: 6,
        interlineado: 42,
        alineación: 'centro',
        fuente: 'Space Mono',
        tamaño: 12,
        color: '#88c7ff',
      }).id;
      const merge = api.addNode(21, 520, 20, {
        orden: 'A sobre B',
        opacidadA: 1,
        opacidadB: 0.38,
      }).id;
      const blend = api.addNode(22, 780, 20, {
        modo: 'Pantalla',
        opacidadB: 0.9,
      }).id;
      const paper = api.addNode(31, 1040, 20, {
        colorFondo: '#0d356e',
        gradiente: 'Radial',
        colorSecundario: '#08234a',
        textura: 'Cianotipo',
        opacidadTextura: 0.25,
        escalaTextura: 1,
        viñeta: 0.2,
      }).id;
      const frame = api.addNode(49, 1300, 20, {
        forma: 'Marco',
        margen: 46,
        grosorBorde: 2,
        colorMarco: '#08234a',
        colorBorde: '#d4ecff',
        marcasRegistro: true,
        opacidad: 1,
      }).id;
      api.connect(dial, dRot, 0);
      api.connect(poly, rast, 0);
      api.connect(dRot, merge, 0);
      api.connect(coords, merge, 1);
      api.connect(merge, blend, 0);
      api.connect(rast, blend, 1);
      api.connect(blend, paper, 0);
      api.connect(paper, frame, 0);
      api.setKey(dRot, 'rotación', 0, 0, 'lineal');
      api.setKey(dRot, 'rotación', 4, 180, 'lineal');
      api.setKey(dRot, 'rotación', 8, 360, 'lineal');
      return frame;
    },
  },
  {
    title: 'Tabla índice tabular',
    category: 'Grillas y sistemas',
    canvas: { width: 1080, height: 1350, preset: '4:5', fps: 60, bpm: 120 },
    build(api) {
      const grid = api.addNode(1, 0, 0, {
        texto: '001·GRILLA·ACTIVA   ',
        filas: 30,
        columnas: 22,
        llenarLienzo: false,
        tracking: 2,
        interlineado: 38,
        alineación: 'izquierda',
        fuente: 'Space Mono',
        tamaño: 20,
        peso: 700,
        color: '#111111',
      }).id;
      const expr = api.addNode(26, 280, 0, {
        x: 'x + sin(t * 5 + row * 0.45) * 18',
        y: 'y',
        rot: '0',
        scaleX: '1',
        scaleY: '0.85 + 0.3 * sin(t * 4 + row * 0.5)',
        size: 'size',
        alpha: '0.3 + 0.7 * step(0.1, sin(t * 3.5 + row * 0.35 + col * 0.08))',
        visible: '1',
      }).id;
      const col = api.addNode(19, 560, 0, {
        modo: 'Por fila',
        paradas: ['#111111', '#ff4d00', '#111111', '#1a1a1a'],
      }).id;
      const paper = api.addNode(31, 840, 0, {
        colorFondo: '#f8f6f0',
        gradiente: 'Ninguno',
        textura: 'Cuadrícula',
        opacidadTextura: 0.08,
        escalaTextura: 1,
        viñeta: 0.04,
      }).id;
      api.connect(grid, expr, 0);
      api.connect(expr, col, 0);
      api.connect(col, paper, 0);
      return paper;
    },
  },
  {
    title: 'Tracking en ola escalonada',
    category: 'Grillas y sistemas',
    canvas: { width: 1080, height: 1350, preset: '4:5', fps: 60, bpm: 120 },
    build(api) {
      const grid = api.addNode(1, 0, 0, {
        texto: 'FRECUENCIA ',
        filas: 22,
        columnas: 14,
        llenarLienzo: true,
        tracking: 4,
        interlineado: 58,
        alineación: 'centro',
        fuente: 'Archivo Black',
        tamaño: 42,
        peso: 900,
        mayúsculas: true,
        color: '#f2f2ee',
      }).id;
      const waveTrack = api.addNode(13, 260, 0, {
        objetivo: 'Tracking por fila',
        forma: 'Seno',
        amplitud: 38,
        frecuencia: 0.32,
        fase: 0,
        velocidad: 3.4,
        variableEje: 'row',
      }).id;
      const waveX = api.addNode(13, 520, 0, {
        objetivo: 'Posición X',
        forma: 'Triángulo',
        amplitud: 48,
        frecuencia: 0.22,
        fase: 1.2,
        velocidad: 2.6,
        variableEje: 'row',
      }).id;
      const col = api.addNode(19, 780, 0, {
        modo: 'Gradiente lineal',
        paradas: ['#c7ff38', '#f5f5f0', '#38ffd6'],
        ángulo: 90,
      }).id;
      const paper = api.addNode(31, 1040, 0, {
        colorFondo: '#111216',
        gradiente: 'Lineal',
        colorSecundario: '#1a1e24',
        textura: 'Ninguna',
        opacidadTextura: 0,
        viñeta: 0.25,
      }).id;
      api.connect(grid, waveTrack, 0);
      api.connect(waveTrack, waveX, 0);
      api.connect(waveX, col, 0);
      api.connect(col, paper, 0);
      return paper;
    },
  },
  {
    title: 'Matriz damero invertida',
    category: 'Grillas y sistemas',
    canvas: { width: 1080, height: 1080, preset: '1:1', fps: 60, bpm: 120 },
    build(api) {
      const grid = api.addNode(1, 0, 0, {
        texto: '■▲●◆',
        filas: 12,
        columnas: 12,
        llenarLienzo: false,
        tracking: 44,
        interlineado: 74,
        alineación: 'centro',
        fuente: 'Archivo Black',
        tamaño: 48,
        peso: 900,
        color: '#111111',
      }).id;
      const expr = api.addNode(26, 280, 0, {
        x: 'x',
        y: 'y',
        rot: 'if((row + col) % 2, sin(t * 3.2 + row * 0.3) * 1.4, -cos(t * 3.2 + col * 0.3) * 1.4)',
        scaleX:
          'if((row + col) % 2, 0.55 + 0.55 * abs(sin(t * 2.8 + row * 0.25)), 0.55 + 0.55 * abs(cos(t * 2.8 + col * 0.25)))',
        scaleY:
          'if((row + col) % 2, 0.55 + 0.55 * abs(sin(t * 2.8 + row * 0.25)), 0.55 + 0.55 * abs(cos(t * 2.8 + col * 0.25)))',
        size: 'size',
        alpha:
          'if((row + col) % 2, 1, 0.35 + 0.65 * abs(sin(t * 2.2 + col * 0.4)))',
        visible: '1',
      }).id;
      const col = api.addNode(19, 560, 0, {
        modo: 'Por índice u',
        paradas: ['#0e0e0e', '#e63946', '#0e0e0e'],
      }).id;
      const paper = api.addNode(31, 840, 0, {
        colorFondo: '#f1ede3',
        gradiente: 'Ninguno',
        textura: 'Papel algodón',
        opacidadTextura: 0.12,
        viñeta: 0.05,
      }).id;
      const frame = api.addNode(49, 1100, 0, {
        forma: 'Marco',
        margen: 48,
        grosorBorde: 3,
        colorMarco: '#0e0e0e',
        colorBorde: '#0e0e0e',
        marcasRegistro: true,
        opacidad: 1,
      }).id;
      api.connect(grid, expr, 0);
      api.connect(expr, col, 0);
      api.connect(col, paper, 0);
      api.connect(paper, frame, 0);
      return frame;
    },
  },
  {
    title: 'Cruces cinéticas ortogonales',
    category: 'Grillas y sistemas',
    canvas: { width: 1080, height: 1080, preset: '1:1', fps: 60, bpm: 120 },
    build(api) {
      const horiz = api.addNode(1, 0, -140, {
        texto: 'EJE·X·',
        filas: 3,
        columnas: 24,
        llenarLienzo: false,
        tracking: 8,
        interlineado: 64,
        alineación: 'centro',
        fuente: 'Archivo Black',
        tamaño: 42,
        peso: 900,
        color: '#0e0e0e',
      }).id;
      const hWave = api.addNode(13, 260, -140, {
        objetivo: 'Posición X',
        forma: 'Seno',
        amplitud: 90,
        frecuencia: 0.28,
        velocidad: 3.2,
        variableEje: 'row',
      }).id;
      const vert = api.addNode(1, 0, 140, {
        texto: 'EJE·Y·',
        filas: 3,
        columnas: 24,
        llenarLienzo: false,
        tracking: 8,
        interlineado: 64,
        alineación: 'centro',
        fuente: 'Archivo Black',
        tamaño: 42,
        peso: 900,
        color: '#0047ff',
      }).id;
      const vRot = api.addNode(12, 260, 140, {
        rotación: 90,
      }).id;
      const vWave = api.addNode(13, 520, 140, {
        objetivo: 'Posición Y',
        forma: 'Coseno',
        amplitud: 75,
        frecuencia: 0.35,
        velocidad: 4.1,
        variableEje: 'col',
      }).id;
      const merge = api.addNode(21, 780, 0, {
        orden: 'Intercalado',
        opacidadA: 1,
        opacidadB: 0.9,
      }).id;
      const paper = api.addNode(31, 1040, 0, {
        colorFondo: '#f4f4f2',
        gradiente: 'Ninguno',
        textura: 'Cuadrícula',
        opacidadTextura: 0.08,
        viñeta: 0.04,
      }).id;
      api.connect(horiz, hWave, 0);
      api.connect(vert, vRot, 0);
      api.connect(vRot, vWave, 0);
      api.connect(hWave, merge, 0);
      api.connect(vWave, merge, 1);
      api.connect(merge, paper, 0);
      return paper;
    },
  },
  {
    title: 'Dial polar concéntrico',
    category: 'Grillas y sistemas',
    canvas: { width: 1080, height: 1080, preset: '1:1', fps: 60, bpm: 120 },
    build(api) {
      const outer = api.addNode(2, 0, -140, {
        inicioGrados: 0,
        finGrados: 360,
        pasoGrados: 15,
        radio: 410,
        formato: 'grados',
        orientación: 'tangente',
        fuente: 'Space Mono',
        tamaño: 20,
        peso: 700,
        color: '#f5b841',
      }).id;
      const outerRot = api.addNode(12, 260, -140, { rotación: 0 }).id;
      const inner = api.addNode(2, 0, 140, {
        inicioGrados: 0,
        finGrados: 360,
        pasoGrados: 30,
        radio: 265,
        formato: 'alfabético',
        orientación: 'radial',
        fuente: 'Archivo Black',
        tamaño: 32,
        peso: 900,
        color: '#f4f1ea',
      }).id;
      const innerRot = api.addNode(12, 260, 140, { rotación: 0 }).id;
      const rings = api.addNode(9, 520, -140, {
        centroX: 0.5,
        centroY: 0.5,
        rotaciónGlobal: 0,
        fuente: 'Archivo',
        color: '#f5b841',
      }).id;
      const merge = api.addNode(21, 780, 0, {
        orden: 'A sobre B',
        opacidadA: 1,
        opacidadB: 0.95,
      }).id;
      const paper = api.addNode(31, 1040, 0, {
        colorFondo: '#0c0e12',
        gradiente: 'Radial',
        colorSecundario: '#1a1f29',
        textura: 'Ninguna',
        viñeta: 0.3,
      }).id;
      api.connect(outer, outerRot, 0);
      api.connect(outerRot, rings, 0);
      api.connect(inner, innerRot, 0);
      api.connect(rings, merge, 0);
      api.connect(innerRot, merge, 1);
      api.connect(merge, paper, 0);
      api.setKey(outerRot, 'rotación', 0, 0, 'lineal');
      api.setKey(outerRot, 'rotación', 4, 180, 'lineal');
      api.setKey(outerRot, 'rotación', 8, 360, 'lineal');
      api.setKey(innerRot, 'rotación', 0, 0, 'lineal');
      api.setKey(innerRot, 'rotación', 4, -240, 'lineal');
      api.setKey(innerRot, 'rotación', 8, -480, 'lineal');
      return paper;
    },
  },
  {
    title: 'Teselado isométrico',
    category: 'Grillas y sistemas',
    canvas: { width: 1080, height: 1080, preset: '1:1', fps: 60, bpm: 120 },
    build(api) {
      const base = api.addNode(1, 0, 0, {
        texto: 'ISO·MOD·',
        filas: 12,
        columnas: 14,
        llenarLienzo: false,
        tracking: 8,
        interlineado: 58,
        alineación: 'centro',
        desfaseFila: 28,
        fuente: 'Archivo Black',
        tamaño: 30,
        peso: 900,
        color: '#1b1d21',
      }).id;
      const iso = api.addNode(12, 260, 0, {
        sesgoX: 0.58,
        sesgoY: -0.26,
        escalaY: 0.86,
        pivote: 'Centro del lienzo',
      }).id;
      const wave = api.addNode(13, 520, 0, {
        objetivo: 'Posición Y',
        forma: 'Seno',
        amplitud: 34,
        frecuencia: 0.45,
        velocidad: 3.5,
        variableEje: 'col',
      }).id;
      const clone = api.addNode(15, 780, 0, {
        copias: 3,
        distribución: 'Lineal',
        dx: 0,
        dy: -38,
        dRot: 0,
        dEscala: -0.04,
        dOpacidad: -0.22,
        dFase: 0.6,
      }).id;
      const col = api.addNode(19, 1040, 0, {
        modo: 'Por índice u',
        paradas: ['#1b1d21', '#d95d39', '#2b59c3'],
      }).id;
      const paper = api.addNode(31, 1300, 0, {
        colorFondo: '#dfd3be',
        gradiente: 'Lineal',
        colorSecundario: '#cec0a8',
        textura: 'Papel kraft',
        opacidadTextura: 0.16,
        viñeta: 0.14,
      }).id;
      api.connect(base, iso, 0);
      api.connect(iso, wave, 0);
      api.connect(wave, clone, 0);
      api.connect(clone, col, 0);
      api.connect(col, paper, 0);
      return paper;
    },
  },
  {
    title: 'Grilla de líneas de corte',
    category: 'Grillas y sistemas',
    canvas: { width: 1080, height: 1350, preset: '4:5', fps: 60, bpm: 120 },
    build(api) {
      const grid = api.addNode(1, 0, -80, {
        texto: 'CORTE+00 ',
        filas: 26,
        columnas: 22,
        llenarLienzo: false,
        tracking: 4,
        interlineado: 42,
        alineación: 'centro',
        fuente: 'Space Mono',
        tamaño: 18,
        peso: 700,
        color: '#111111',
      }).id;
      const field = api.addNode(4, 0, 140, {
        algoritmo: 'Gradiente lineal',
        escalaX: 2.2,
        escalaY: 1.5,
        velocidad: 1.4,
        semilla: 3,
        contraste: 1.6,
      }).id;
      const waveX = api.addNode(13, 180, -80, {
        objetivo: 'Posición X',
        forma: 'Triángulo',
        amplitud: 36,
        frecuencia: 0.38,
        velocidad: 3.8,
        variableEje: 'row',
      }).id;
      const lfoMask = api.addNode(27, 0, -240, {
        forma: 'Seno',
        frecuencia: 1.6,
        amplitud: 0.25,
        offset: 0.42,
      }).id;
      const mask = api.addNode(23, 380, 0, {
        operador: 'EN RANGO',
        umbralMin: 0.28,
        umbralMax: 0.78,
        granularidad: 'Carácter',
        acciónOcultar: 'Alfa',
      }).id;
      const paper = api.addNode(31, 640, 0, {
        colorFondo: '#f4f1ea',
        gradiente: 'Ninguno',
        textura: 'Papel algodón',
        opacidadTextura: 0.15,
        viñeta: 0.08,
      }).id;
      const frame = api.addNode(49, 900, 0, {
        forma: 'Arco',
        margen: 64,
        grosorBorde: 3,
        colorMarco: '#111111',
        colorBorde: '#c62828',
        marcasRegistro: true,
        opacidad: 1,
      }).id;
      api.connect(grid, waveX, 0);
      api.connect(waveX, mask, 0);
      api.connect(field, mask, 1);
      api.connect(mask, paper, 0);
      api.connect(paper, frame, 0);
      api.mapParam(lfoMask, mask, 'umbralMin', { amount: 1, offset: 0 });
      api.setKey(mask, 'umbralMin', 0, 0.15, 'suave');
      api.setKey(mask, 'umbralMin', 1.8, 0.48, 'suave');
      api.setKey(mask, 'umbralMin', 3.6, 0.15, 'suave');
      return frame;
    },
  },
  {
    title: 'Módulo fibonacci en espiral',
    category: 'Grillas y sistemas',
    canvas: { width: 1080, height: 1080, preset: '1:1', fps: 60, bpm: 120 },
    build(api) {
      const txt = api.addNode(0, 0, -180, {
        texto: '1·1·2·3·5·8·13·21·34·',
        repetir: true,
        copias: 12,
        separador: '',
        unidad: 'Carácter',
        fuente: 'Archivo Black',
        tamaño: 26,
        peso: 900,
        color: '#1c1917',
      }).id;
      const spiral = api.addNode(7, 0, 0, {
        tipo: 'Áurea',
        vueltas: 4,
        radioInicio: 24,
        radioFin: 450,
        sentido: 'horario',
      }).id;
      const onPath = api.addNode(8, 280, -90, {
        inicioPorc: 0,
        espaciado: 2,
        alinearTangente: true,
        bucle: true,
      }).id;
      const phylo = api.addNode(37, 280, 140, {
        texto: 'Φ',
        patrón: 'Filotaxis',
        cantidad: 90,
        radio: 410,
        umbral: 0.2,
        fuente: 'Cormorant Garamond',
        tamaño: 28,
        peso: 700,
        color: '#c84b31',
      }).id;
      const merge = api.addNode(21, 560, 20, {
        orden: 'A sobre B',
        opacidadA: 1,
        opacidadB: 0.75,
      }).id;
      const col = api.addNode(19, 820, 20, {
        modo: 'Por índice u',
        paradas: ['#1c1917', '#c84b31', '#2d4263'],
      }).id;
      const paper = api.addNode(31, 1080, 20, {
        colorFondo: '#f5f0e6',
        gradiente: 'Radial',
        colorSecundario: '#e8dec8',
        textura: 'Papel algodón',
        opacidadTextura: 0.14,
        viñeta: 0.12,
      }).id;
      api.connect(txt, onPath, 0);
      api.connect(spiral, onPath, 1);
      api.connect(onPath, merge, 0);
      api.connect(phylo, merge, 1);
      api.connect(merge, col, 0);
      api.connect(col, paper, 0);
      api.setKey(onPath, 'inicioPorc', 0, 0, 'lineal');
      api.setKey(onPath, 'inicioPorc', 4, 100, 'lineal');
      return paper;
    },
  },
  {
    title: 'Celdas por umbral moiré',
    category: 'Grillas y sistemas',
    canvas: { width: 1080, height: 1080, preset: '1:1', fps: 60, bpm: 120 },
    build(api) {
      const lfo = api.addNode(27, 0, -240, {
        forma: 'Seno',
        frecuencia: 0.45,
        amplitud: 16,
        offset: 4,
      }).id;
      const gA = api.addNode(1, 0, -60, {
        texto: '///|||',
        filas: 30,
        columnas: 36,
        llenarLienzo: true,
        tracking: 4,
        interlineado: 34,
        alineación: 'centro',
        fuente: 'Space Mono',
        tamaño: 30,
        peso: 700,
        color: '#111111',
      }).id;
      const gB = api.addNode(1, 0, 140, {
        texto: '///|||',
        filas: 30,
        columnas: 36,
        llenarLienzo: true,
        tracking: 4,
        interlineado: 34,
        alineación: 'centro',
        fuente: 'Space Mono',
        tamaño: 30,
        peso: 700,
        color: '#111111',
      }).id;
      const rotB = api.addNode(12, 260, 140, {
        rotación: 6,
        escalaX: 1.06,
        escalaY: 1.06,
      }).id;
      const blend = api.addNode(22, 520, 40, {
        modo: 'Diferencia',
        opacidadB: 1,
      }).id;
      const paper = api.addNode(31, 780, 40, {
        colorFondo: '#f6f6f2',
        gradiente: 'Ninguno',
        textura: 'Moiré fino',
        opacidadTextura: 0.14,
        escalaTextura: 1.2,
        viñeta: 0.08,
      }).id;
      api.connect(gB, rotB, 0);
      api.connect(gA, blend, 0);
      api.connect(rotB, blend, 1);
      api.connect(blend, paper, 0);
      api.mapParam(lfo, rotB, 'rotación', { amount: 1, offset: 0 });
      return paper;
    },
  },
  {
    title: 'Partitura tipográfica',
    category: 'Grillas y sistemas',
    canvas: { width: 1920, height: 1080, preset: '16:9', fps: 60, bpm: 120 },
    build(api) {
      const lfo = api.addNode(27, 0, -220, {
        forma: 'Sierra',
        modoFrecuencia: 'División BPM',
        división: '1/2',
        amplitud: 180,
        offset: -90,
      }).id;
      const staff = api.addNode(1, 0, -40, {
        texto: '— • — ○ — ● — ',
        filas: 12,
        columnas: 36,
        llenarLienzo: false,
        tracking: 8,
        interlineado: 68,
        alineación: 'centro',
        fuente: 'IBM Plex Sans Condensed',
        tamaño: 32,
        peso: 700,
        color: '#1b1a17',
      }).id;
      const pulse = api.addNode(13, 260, -40, {
        objetivo: 'Posición Y',
        forma: 'Pulso',
        amplitud: 28,
        frecuencia: 0.35,
        velocidad: 3.8,
        variableEje: 'col',
      }).id;
      const head = api.addNode(12, 520, -40, {
        tx: 0,
        ty: 0,
      }).id;
      const paper = api.addNode(31, 780, -40, {
        colorFondo: '#f6f1e6',
        gradiente: 'Lineal',
        colorSecundario: '#ebe2cf',
        textura: 'Papel prensa',
        opacidadTextura: 0.12,
        viñeta: 0.14,
      }).id;
      api.connect(staff, pulse, 0);
      api.connect(pulse, head, 0);
      api.connect(head, paper, 0);
      api.mapParam(lfo, head, 'tx', { amount: 0.5, offset: 0 });
      return paper;
    },
  },
  {
    title: 'Mosaico de espejos rotativos',
    category: 'Grillas y sistemas',
    canvas: { width: 1080, height: 1080, preset: '1:1', fps: 60, bpm: 120 },
    build(api) {
      const txt = api.addNode(0, 0, 0, {
        texto: 'ESPEJO·',
        repetir: true,
        copias: 4,
        separador: '',
        unidad: 'Carácter',
        fuente: 'Archivo Black',
        tamaño: 84,
        peso: 900,
        color: '#111111',
      }).id;
      const sym = api.addNode(14, 240, 0, {
        modo: 'Cuádruple XY',
        segmentos: 6,
        ejeX: 0.5,
        ejeY: 0.5,
        espejarGlifos: true,
        ánguloBase: 0,
      }).id;
      const rot = api.addNode(12, 480, 0, {
        rotación: 0,
        escalaX: 0.72,
        escalaY: 0.72,
      }).id;
      const paper = api.addNode(31, 720, 0, {
        colorFondo: '#f4f0e8',
        gradiente: 'Ninguno',
        textura: 'Ninguna',
        viñeta: 0.05,
      }).id;
      const tile = api.addNode(46, 960, 0, {
        modo: 'Mosaico',
        repeticionesX: 4,
        repeticionesY: 4,
        rotación: 0,
        desfase: 0,
      }).id;
      api.connect(txt, sym, 0);
      api.connect(sym, rot, 0);
      api.connect(rot, paper, 0);
      api.connect(paper, tile, 0);
      api.setKey(rot, 'rotación', 0, 0, 'lineal');
      api.setKey(rot, 'rotación', 4, 180, 'lineal');
      api.setKey(rot, 'rotación', 8, 360, 'lineal');
      api.setKey(tile, 'desfase', 0, 0, 'lineal');
      api.setKey(tile, 'desfase', 4, 0.8, 'lineal');
      return tile;
    },
  },
  {
    title: 'Lattices de Voronoi reactivo',
    category: 'Grillas y sistemas',
    canvas: { width: 1080, height: 1350, preset: '4:5', fps: 60, bpm: 120 },
    build(api) {
      const field = api.addNode(4, 0, 100, {
        algoritmo: 'Voronoi',
        escalaX: 4,
        escalaY: 4,
        octavas: 3,
        velocidad: 1.8,
        semilla: 88,
        contraste: 1.5,
      }).id;
      const lattice = api.addNode(37, 260, 0, {
        texto: 'CEL·NODE·',
        patrón: 'Muestreo por campo',
        cantidad: 220,
        radio: 500,
        umbral: 0.25,
        semilla: 88,
        fuente: 'Space Mono',
        tamaño: 22,
        peso: 700,
        color: '#3ae8c2',
      }).id;
      const disp = api.addNode(16, 520, 0, {
        fuerzaX: 54,
        fuerzaY: 54,
        modoVector: 'Curl',
        rotarPorCampo: 45,
        escalarPorCampo: 0.5,
      }).id;
      const col = api.addNode(19, 780, 0, {
        modo: 'Por campo',
        paradas: ['#1d3557', '#3ae8c2', '#f1faee'],
      }).id;
      const paper = api.addNode(31, 1040, 0, {
        colorFondo: '#10151c',
        gradiente: 'Radial',
        colorSecundario: '#1a2533',
        textura: 'Ninguna',
        viñeta: 0.28,
      }).id;
      api.connect(field, lattice, 0);
      api.connect(lattice, disp, 0);
      api.connect(field, disp, 1);
      api.connect(disp, col, 0);
      api.connect(field, col, 1);
      api.connect(col, paper, 0);
      return paper;
    },
  },
  {
    title: 'Calendario perpetuo cinético',
    category: 'Grillas y sistemas',
    canvas: { width: 1080, height: 1350, preset: '4:5', fps: 60, bpm: 120 },
    build(api) {
      const grid = api.addNode(1, 0, -60, {
        texto: 'LU MA MI JU VI SA DO ',
        filas: 16,
        columnas: 21,
        llenarLienzo: false,
        tracking: 6,
        interlineado: 64,
        alineación: 'centro',
        fuente: 'Archivo',
        tamaño: 28,
        peso: 700,
        color: '#0052ff',
      }).id;
      const rings = api.addNode(4, 0, 160, {
        algoritmo: 'Anillos',
        escalaX: 2.5,
        escalaY: 2.5,
        velocidad: 1.6,
        semilla: 5,
        contraste: 1.4,
      }).id;
      const mask = api.addNode(23, 280, 0, {
        operador: 'UMBRAL >',
        umbralMin: 0.35,
        umbralMax: 0.9,
        granularidad: 'Palabra',
        acciónOcultar: 'Alfa',
      }).id;
      const stag = api.addNode(44, 560, 0, {
        progreso: 0.4,
        ventana: 0.4,
        curva: 'Elástica',
        orden: 'Centro',
        desplazamientoY: 36,
        escalaInicial: 0.3,
        rotaciónInicial: 18,
        opacidadInicial: 0.2,
      }).id;
      const paper = api.addNode(31, 840, 0, {
        colorFondo: '#fafafa',
        gradiente: 'Ninguno',
        textura: 'Cuadrícula',
        opacidadTextura: 0.06,
        viñeta: 0.03,
      }).id;
      api.connect(grid, mask, 0);
      api.connect(rings, mask, 1);
      api.connect(mask, stag, 0);
      api.connect(stag, paper, 0);
      api.setKey(stag, 'progreso', 0, 0.15, 'suave');
      api.setKey(stag, 'progreso', 2, 0.95, 'suave');
      api.setKey(stag, 'progreso', 4, 0.15, 'suave');
      return paper;
    },
  },
  {
    title: 'Trama de puntos duotono',
    category: 'Grillas y sistemas',
    canvas: { width: 1080, height: 1350, preset: '4:5', fps: 60, bpm: 120 },
    build(api) {
      const grid = api.addNode(1, 0, 0, {
        texto: 'TRAMA ',
        filas: 14,
        columnas: 10,
        llenarLienzo: true,
        tracking: 6,
        interlineado: 94,
        alineación: 'centro',
        fuente: 'Archivo Black',
        tamaño: 72,
        peso: 900,
        color: '#111111',
      }).id;
      const wave = api.addNode(13, 260, 0, {
        objetivo: 'Escala',
        forma: 'Seno',
        amplitud: 0.85,
        frecuencia: 0.35,
        velocidad: 3.6,
        variableEje: 'r',
      }).id;
      const paper = api.addNode(31, 520, 0, {
        colorFondo: '#f4efe6',
        gradiente: 'Ninguno',
        textura: 'Risografía',
        opacidadTextura: 0.12,
        viñeta: 0.05,
      }).id;
      const half = api.addNode(45, 780, 0, {
        modo: 'Puntos',
        tamañoCelda: 10,
        ángulo: 28,
        colorClaro: '#f4efe6',
        colorOscuro: '#1628b8',
        contraste: 1.35,
      }).id;
      api.connect(grid, wave, 0);
      api.connect(wave, paper, 0);
      api.connect(paper, half, 0);
      api.setKey(half, 'ángulo', 0, 15, 'lineal');
      api.setKey(half, 'ángulo', 4, 75, 'lineal');
      return half;
    },
  },
  {
    title: 'Bandas de cizallamiento',
    category: 'Grillas y sistemas',
    canvas: { width: 1080, height: 1350, preset: '4:5', fps: 60, bpm: 120 },
    build(api) {
      const grid = api.addNode(1, 0, 0, {
        texto: 'CORTE·BANDA·',
        filas: 18,
        columnas: 14,
        llenarLienzo: true,
        tracking: 4,
        interlineado: 74,
        alineación: 'centro',
        fuente: 'Archivo Black',
        tamaño: 54,
        peso: 900,
        color: '#d4ff3b',
      }).id;
      const expr = api.addNode(26, 260, 0, {
        x: 'x + if(row % 2, 1, -1) * sin(t * 3.8 + row * 0.4) * 90',
        y: 'y',
        rot: '0',
        scaleX: '0.8 + 0.45 * abs(cos(t * 2.5 + row * 0.3))',
        scaleY: '1',
        size: 'size',
        alpha: '1',
        visible: '1',
      }).id;
      const paper = api.addNode(31, 520, 0, {
        colorFondo: '#0e0e0e',
        gradiente: 'Ninguno',
        textura: 'Ninguna',
        viñeta: 0.12,
      }).id;
      const bands = api.addNode(46, 780, 0, {
        modo: 'Bandas',
        repeticionesX: 1,
        repeticionesY: 5,
        rotación: 0,
        desfase: 0,
      }).id;
      api.connect(grid, expr, 0);
      api.connect(expr, paper, 0);
      api.connect(paper, bands, 0);
      api.setKey(bands, 'desfase', 0, -0.3, 'suave');
      api.setKey(bands, 'desfase', 2, 0.3, 'suave');
      api.setKey(bands, 'desfase', 4, -0.3, 'suave');
      return bands;
    },
  },
  {
    title: 'Coordenadas de cartografía',
    category: 'Grillas y sistemas',
    canvas: { width: 1080, height: 1080, preset: '1:1', fps: 60, bpm: 120 },
    build(api) {
      const fbm = api.addNode(4, 0, -120, {
        algoritmo: 'FBM',
        escalaX: 3.1,
        escalaY: 3.1,
        octavas: 4,
        velocidad: 1.2,
        semilla: 31,
        contraste: 1.2,
      }).id;
      const cont = api.addNode(10, 260, -120, {
        umbral: 0.45,
        modo: 'Isolíneas',
        niveles: 6,
        simplificación: 2,
        iteracionesSuavizado: 2,
        longitudMínima: 32,
      }).id;
      const rast = api.addNode(38, 520, -120, {
        colorRelleno: '#efe9dc',
        colorTrazo: '#1f5e4d',
        grosorTrazo: 2,
        rellenar: false,
        cerrar: false,
      }).id;
      const grid = api.addNode(1, 0, 140, {
        texto: '34°S 58°O + ',
        filas: 20,
        columnas: 18,
        llenarLienzo: true,
        tracking: 8,
        interlineado: 54,
        alineación: 'centro',
        fuente: 'Space Mono',
        tamaño: 14,
        color: '#6b6557',
      }).id;
      const blend = api.addNode(22, 780, 0, {
        modo: 'Multiplicar',
        opacidadB: 0.85,
      }).id;
      const paper = api.addNode(31, 1040, 0, {
        colorFondo: '#efe9dc',
        gradiente: 'Radial',
        colorSecundario: '#dfd5be',
        textura: 'Papel algodón',
        opacidadTextura: 0.14,
        viñeta: 0.16,
      }).id;
      api.connect(fbm, cont, 0);
      api.connect(cont, rast, 0);
      api.connect(rast, blend, 0);
      api.connect(grid, blend, 1);
      api.connect(blend, paper, 0);
      return paper;
    },
  },
  {
    title: 'Sistema de persianas venecianas',
    category: 'Grillas y sistemas',
    canvas: { width: 1080, height: 1350, preset: '4:5', fps: 60, bpm: 120 },
    build(api) {
      const grid = api.addNode(1, 0, 0, {
        texto: 'LUZ·SOMBRA·',
        filas: 20,
        columnas: 16,
        llenarLienzo: true,
        tracking: 3,
        interlineado: 64,
        alineación: 'centro',
        fuente: 'Archivo Black',
        tamaño: 44,
        peso: 900,
        color: '#111111',
      }).id;
      const expr = api.addNode(26, 260, 0, {
        x: 'x',
        y: 'y + sin(t * 2.8 + row * 0.35) * 14',
        rot: '0',
        scaleX: '1',
        scaleY: '0.18 + 0.95 * abs(sin(t * 2.2 + row * 0.32))',
        size: 'size',
        alpha: '0.35 + 0.65 * abs(sin(t * 2.2 + row * 0.32))',
        visible: '1',
      }).id;
      const col = api.addNode(19, 520, 0, {
        modo: 'Gradiente radial',
        paradas: ['#ff7b00', '#1e1b18'],
      }).id;
      const paper = api.addNode(31, 780, 0, {
        colorFondo: '#f4efe4',
        gradiente: 'Ninguno',
        textura: 'Ninguna',
        viñeta: 0.08,
      }).id;
      const matte = api.addNode(49, 1040, 0, {
        forma: 'Franjas',
        margen: 52,
        grosorBorde: 3,
        colorMarco: '#1e1b18',
        colorBorde: '#ff7b00',
        marcasRegistro: true,
        opacidad: 1,
      }).id;
      api.connect(grid, expr, 0);
      api.connect(expr, col, 0);
      api.connect(col, paper, 0);
      api.connect(paper, matte, 0);
      return matte;
    },
  },
  {
    title: 'Caleidoscopio tipográfico 8×',
    category: 'Grillas y sistemas',
    canvas: { width: 1080, height: 1080, preset: '1:1', fps: 60, bpm: 120 },
    build(api) {
      const grid = api.addNode(1, 0, 0, {
        texto: '◆AX·BY◆',
        filas: 8,
        columnas: 12,
        llenarLienzo: false,
        tracking: 6,
        interlineado: 58,
        alineación: 'centro',
        fuente: 'Archivo Black',
        tamaño: 32,
        peso: 900,
        color: '#f2d7ff',
      }).id;
      const kalei = api.addNode(42, 260, 0, {
        sectores: 8,
        reflejarAlternos: true,
        torsión: 0,
        radioOffset: 40,
        centroX: 0.5,
        centroY: 0.5,
      }).id;
      const echo = api.addNode(41, 520, 0, {
        copias: 4,
        pasoPx: 10,
        ángulo: 90,
        escalaPaso: -0.05,
        opacidadInicio: 0.55,
        opacidadFin: 0.08,
        colorFinal: '#ff48b0',
      }).id;
      const col = api.addNode(19, 780, 0, {
        modo: 'Por índice u',
        paradas: ['#ff48b0', '#f4f0ff', '#5eead4'],
      }).id;
      const paper = api.addNode(31, 1040, 0, {
        colorFondo: '#140b1f',
        gradiente: 'Radial',
        colorSecundario: '#26133b',
        textura: 'Ninguna',
        viñeta: 0.25,
      }).id;
      api.connect(grid, kalei, 0);
      api.connect(kalei, echo, 0);
      api.connect(echo, col, 0);
      api.connect(col, paper, 0);
      api.setKey(kalei, 'torsión', 0, 0, 'suave');
      api.setKey(kalei, 'torsión', 2, 120, 'suave');
      api.setKey(kalei, 'torsión', 4, 0, 'suave');
      return paper;
    },
  },
  {
    title: 'Estación de telemetría modular',
    category: 'Grillas y sistemas',
    canvas: { width: 1920, height: 1080, preset: '16:9', fps: 60, bpm: 120 },
    build(api) {
      const grid = api.addNode(1, 0, -120, {
        texto: 'SYS·01·OK  ',
        filas: 16,
        columnas: 28,
        llenarLienzo: false,
        tracking: 4,
        interlineado: 48,
        alineación: 'izquierda',
        fuente: 'Space Mono',
        tamaño: 18,
        peso: 700,
        color: '#3dff87',
      }).id;
      const dial = api.addNode(2, 0, 120, {
        inicioGrados: 0,
        finGrados: 360,
        pasoGrados: 20,
        radio: 320,
        formato: 'numérico',
        orientación: 'tangente',
        fuente: 'Space Mono',
        tamaño: 20,
        color: '#b8ffd0',
      }).id;
      const dRot = api.addNode(12, 260, 120, { rotación: 0 }).id;
      const merge = api.addNode(21, 520, 0, {
        orden: 'A sobre B',
        opacidadA: 0.9,
        opacidadB: 1,
      }).id;
      const field = api.addNode(4, 260, -240, {
        algoritmo: 'Ondas seno',
        escalaX: 3.5,
        escalaY: 2.5,
        velocidad: 2.2,
        semilla: 9,
        contraste: 1.2,
      }).id;
      const disp = api.addNode(16, 780, 0, {
        fuerzaX: 28,
        fuerzaY: 18,
        modoVector: 'Escalar',
        rotarPorCampo: 12,
        escalarPorCampo: 0.25,
      }).id;
      const paper = api.addNode(31, 1040, 0, {
        colorFondo: '#05130b',
        gradiente: 'Radial',
        colorSecundario: '#0b2917',
        textura: 'Fósforo verde',
        opacidadTextura: 0.22,
        viñeta: 0.3,
      }).id;
      const frame = api.addNode(49, 1300, 0, {
        forma: 'Marco',
        margen: 46,
        grosorBorde: 2,
        colorMarco: '#05130b',
        colorBorde: '#3dff87',
        marcasRegistro: true,
        opacidad: 1,
      }).id;
      const post = api.addNode(32, 1560, 0, {
        resplandor: 0.35,
        aberraciónCromática: 2,
        ángulo: 0,
        desenfoqueDireccional: 0,
      }).id;
      api.connect(dial, dRot, 0);
      api.connect(grid, merge, 0);
      api.connect(dRot, merge, 1);
      api.connect(merge, disp, 0);
      api.connect(field, disp, 1);
      api.connect(disp, paper, 0);
      api.connect(paper, frame, 0);
      api.connect(frame, post, 0);
      api.setKey(dRot, 'rotación', 0, 0, 'lineal');
      api.setKey(dRot, 'rotación', 4, 240, 'lineal');
      return post;
    },
  },
];
