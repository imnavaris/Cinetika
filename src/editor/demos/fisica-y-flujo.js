// 24 demos distintas de Física y flujo para Cinetika.
// Cada demo usa un mecanismo físico o de campo diferente y anima entre los cuadros 0..25.

export const fisicaYFlujoDemos = [
  {
    title: 'Campo rotacional de flujo',
    category: 'Física y flujo',
    bg: {
      colorFondo: '#090d14',
      textura: 'Grano fílmico',
      opacidadTextura: 0.06,
    },
    build(api) {
      const m = api.addNode(1, 0, -90, {
        texto: '→ ',
        filas: 28,
        columnas: 22,
        tracking: 16,
        interlineado: 42,
        tamaño: 28,
        peso: 700,
        fuente: 'JetBrains Mono',
        color: '#60e4cc',
      }).id;
      const n = api.addNode(4, 0, 120, {
        algoritmo: 'FBM',
        escalaX: 2.4,
        escalaY: 2.4,
        octavas: 3,
        velocidad: 1.4,
        semilla: 17,
        contraste: 1.35,
      }).id;
      const d = api.addNode(16, 330, 0, {
        fuerzaX: 95,
        fuerzaY: 95,
        modoVector: 'Curl',
        rotarPorCampo: 180,
        escalarPorCampo: 0.55,
        opacidadPorCampo: true,
      }).id;
      const col = api.addNode(19, 660, 0, {
        modo: 'Por campo',
        paradas: ['#1e3a8a', '#38bdf8', '#60e4cc', '#fef08a'],
      }).id;
      api.connect(m, d, 0);
      api.connect(n, d, 1);
      api.connect(d, col, 0);
      api.connect(n, col, 1);
      return col;
    },
  },
  {
    title: 'Vórtice radial tangencial',
    category: 'Física y flujo',
    bg: { colorFondo: '#070912', viñeta: 0.35 },
    build(api) {
      const v = api.addNode(37, 0, -90, {
        texto: 'VORTEX·',
        patrón: 'Hexagonal',
        cantidad: 220,
        radio: 450,
        tamaño: 28,
        peso: 700,
        fuente: 'Space Grotesk',
        color: '#7dd3fc',
      }).id;
      const lfo = api.addNode(27, 0, 130, {
        forma: 'Seno',
        modoFrecuencia: 'Hz',
        frecuencia: 1.2,
        amplitud: 0.85,
        offset: 0.75,
      }).id;
      const att = api.addNode(43, 330, 0, {
        modo: 'Vórtice',
        centroX: 0.5,
        centroY: 0.5,
        radio: 470,
        fuerza: 0.9,
        rotarTangente: 110,
        escalarProximidad: 0.55,
      }).id;
      const echo = api.addNode(41, 660, 0, {
        copias: 5,
        pasoPx: 12,
        ángulo: 35,
        escalaPaso: -0.05,
        opacidadInicio: 0.65,
        opacidadFin: 0.06,
        colorFinal: '#312e81',
      }).id;
      const col = api.addNode(19, 990, 0, {
        modo: 'Gradiente radial',
        paradas: ['#fef08a', '#38bdf8', '#4f46e5'],
      }).id;
      api.connect(v, att, 0);
      api.connect(lfo, att, 1);
      api.connect(att, echo, 0);
      api.connect(echo, col, 0);
      return col;
    },
  },
  {
    title: 'Cadena de péndulos',
    category: 'Física y flujo',
    bg: {
      colorFondo: '#f4efe6',
      textura: 'Papel algodón',
      opacidadTextura: 0.14,
    },
    build(api) {
      const t = api.addNode(0, 0, 0, {
        texto: Array.from({ length: 14 }, (_, i) =>
          i === 13 ? '●' : '│',
        ).join('\n'),
        tamaño: 44,
        peso: 700,
        fuente: 'Archivo',
        color: '#18181b',
      }).id;
      const expr = api.addNode(26, 330, 0, {
        x: '540 + sin(t * 2.8 - row * 0.22) * (row * 34)',
        y: '140 + cos(t * 2.8 - row * 0.22) * (row * 68)',
        rot: 'sin(t * 2.8 - row * 0.22) * -0.9',
        size: 'row == 13 ? 88 : 44',
      }).id;
      const echo = api.addNode(41, 660, 0, {
        copias: 7,
        pasoPx: 14,
        ángulo: 0,
        escalaPaso: -0.04,
        opacidadInicio: 0.45,
        opacidadFin: 0.04,
        colorFinal: '#d97706',
      }).id;
      const col = api.addNode(19, 990, 0, {
        modo: 'Por índice u',
        paradas: ['#18181b', '#b45309', '#dc2626'],
      }).id;
      api.connect(t, expr, 0);
      api.connect(expr, echo, 0);
      api.connect(echo, col, 0);
      return col;
    },
  },
  {
    title: 'Resortes elásticos en línea',
    category: 'Física y flujo',
    bg: {
      colorFondo: '#f8fafc',
      textura: 'Cuadrícula',
      opacidadTextura: 0.08,
    },
    build(api) {
      const t = api.addNode(0, 0, -90, {
        texto: 'TENSIÓN\nELÁSTICA\nRESORTE',
        tamaño: 112,
        peso: 800,
        fuente: 'Syne',
        color: '#0f172a',
      }).id;
      const n = api.addNode(4, 0, 120, {
        algoritmo: 'Simplex',
        escalaX: 3,
        escalaY: 3,
        velocidad: 1.8,
        semilla: 31,
        contraste: 1.2,
      }).id;
      const ph = api.addNode(17, 330, 0, {
        gravedadX: 0,
        gravedadY: 140,
        viento: 60,
        turbulencia: 85,
        amortiguación: 0.93,
        rigidezResortes: 120,
        retornoOrigen: 16,
        colisiónGlifos: false,
        restitución: 0.65,
        límitesLienzo: 'rebote',
      }).id;
      const col = api.addNode(19, 660, 0, {
        modo: 'Por índice u',
        paradas: ['#0f172a', '#2563eb', '#06b6d4'],
      }).id;
      api.connect(t, ph, 0);
      api.connect(n, ph, 1);
      api.connect(ph, col, 0);
      return col;
    },
  },
  {
    title: 'Colisiones amortiguadas',
    category: 'Física y flujo',
    bg: { colorFondo: '#111111' },
    build(api) {
      const v = api.addNode(37, 0, 0, {
        texto: '●○◆■▲',
        patrón: 'Halton',
        cantidad: 68,
        radio: 390,
        tamaño: 58,
        peso: 700,
        fuente: 'Inter',
        color: '#f4f4f5',
        semilla: 19,
      }).id;
      const ph = api.addNode(17, 330, 0, {
        gravedadX: 40,
        gravedadY: 680,
        viento: 0,
        turbulencia: 0,
        amortiguación: 0.985,
        rigidezResortes: 0,
        retornoOrigen: 0,
        colisiónGlifos: true,
        restitución: 0.78,
        límitesLienzo: 'rebote',
      }).id;
      const col = api.addNode(19, 660, 0, {
        modo: 'Por palabra',
        paradas: ['#fb7185', '#fbbf24', '#34d399', '#60a5fa'],
      }).id;
      api.connect(v, ph, 0);
      api.connect(ph, col, 0);
      return col;
    },
  },
  {
    title: 'Gravedad orbital',
    category: 'Física y flujo',
    bg: { colorFondo: '#04060d', viñeta: 0.45 },
    build(api) {
      const n = api.addNode(4, 0, 120, {
        algoritmo: 'Anillos',
        escalaX: 2.2,
        escalaY: 2.2,
        velocidad: 1.5,
        semilla: 9,
        contraste: 1.25,
      }).id;
      const pt = api.addNode(36, 0, -90, {
        texto: '·•◦○◎*',
        cantidad: 180,
        patrón: 'Órbita',
        ángulo: -90,
        dispersión: 38,
        velocidad: 360,
        gravedad: 0,
        vida: 4.0,
        semilla: 24,
        tamaño: 32,
        peso: 600,
        fuente: 'JetBrains Mono',
        color: '#e0f2fe',
      }).id;
      const echo = api.addNode(41, 330, 0, {
        copias: 8,
        pasoPx: 11,
        ángulo: 135,
        escalaPaso: -0.04,
        opacidadInicio: 0.6,
        opacidadFin: 0.04,
        colorFinal: '#1d4ed8',
      }).id;
      const col = api.addNode(19, 660, 0, {
        modo: 'Gradiente radial',
        paradas: ['#fef9c3', '#38bdf8', '#1e1b4b'],
      }).id;
      api.connect(n, pt, 1);
      api.connect(pt, echo, 0);
      api.connect(echo, col, 0);
      return col;
    },
  },
  {
    title: 'Deriva boyante',
    category: 'Física y flujo',
    bg: {
      colorFondo: '#06202a',
      gradiente: 'Lineal',
      colorSecundario: '#0f4c5c',
    },
    build(api) {
      const pt = api.addNode(36, 0, -90, {
        texto: '○◯°•·',
        cantidad: 150,
        patrón: 'Fuente',
        ángulo: -90,
        dispersión: 120,
        velocidad: 150,
        gravedad: -260,
        vida: 3.6,
        semilla: 55,
        tamaño: 38,
        peso: 500,
        fuente: 'Inter',
        color: '#a5f3fc',
      }).id;
      const n = api.addNode(4, 0, 120, {
        algoritmo: 'Simplex',
        escalaX: 2.5,
        escalaY: 2.0,
        velocidad: 1.3,
        semilla: 88,
        contraste: 1.3,
      }).id;
      const d = api.addNode(16, 330, 0, {
        fuerzaX: 110,
        fuerzaY: 40,
        modoVector: 'Escalar',
        rotarPorCampo: 45,
        escalarPorCampo: 0.6,
        opacidadPorCampo: true,
      }).id;
      const col = api.addNode(19, 660, 0, {
        modo: 'Por campo',
        paradas: ['#0891b2', '#67e8f9', '#ecfeff'],
      }).id;
      api.connect(pt, d, 0);
      api.connect(n, d, 1);
      api.connect(d, col, 0);
      api.connect(n, col, 1);
      return col;
    },
  },
  {
    title: 'Interferencia de ondas',
    category: 'Física y flujo',
    bg: { colorFondo: '#f4f4f1' },
    build(api) {
      const m = api.addNode(1, 0, 0, {
        texto: '●',
        filas: 30,
        columnas: 26,
        tracking: 22,
        interlineado: 38,
        tamaño: 24,
        peso: 700,
        fuente: 'Inter',
        color: '#111111',
      }).id;
      const expr = api.addNode(26, 330, 0, {
        size: '6 + 15 * abs(sin(hypot(nx + 0.42, ny - 0.12) * 14 - t * 6.5) + sin(hypot(nx - 0.42, ny + 0.12) * 14 - t * 6.5))',
        alpha:
          '0.2 + 0.8 * clamp(abs(sin(hypot(nx + 0.42, ny - 0.12) * 14 - t * 6.5) + sin(hypot(nx - 0.42, ny + 0.12) * 14 - t * 6.5)) * 0.5, 0, 1)',
        y: 'y + 10 * sin(hypot(nx, ny) * 16 - t * 6.5)',
      }).id;
      const col = api.addNode(19, 660, 0, {
        modo: 'Gradiente lineal',
        ángulo: 35,
        paradas: ['#09090b', '#2563eb', '#09090b'],
      }).id;
      api.connect(m, expr, 0);
      api.connect(expr, col, 0);
      return col;
    },
  },
  {
    title: 'Cizalladura de viento',
    category: 'Física y flujo',
    bg: {
      colorFondo: '#ede9e3',
      textura: 'Papel prensa',
      opacidadTextura: 0.12,
    },
    build(api) {
      const m = api.addNode(1, 0, -90, {
        texto: 'VIENTO·CORTE·',
        filas: 18,
        columnas: 22,
        tracking: 4,
        interlineado: 64,
        tamaño: 40,
        peso: 800,
        fuente: 'Archivo',
        color: '#1c1917',
      }).id;
      const n = api.addNode(4, 0, 120, {
        algoritmo: 'Bandas con grietas',
        escalaX: 2.0,
        escalaY: 3.5,
        velocidad: 1.6,
        semilla: 12,
        contraste: 1.4,
      }).id;
      const ph = api.addNode(17, 330, 0, {
        gravedadX: 0,
        gravedadY: 0,
        viento: 360,
        turbulencia: 30,
        amortiguación: 0.92,
        rigidezResortes: 0,
        retornoOrigen: 8,
        colisiónGlifos: false,
        restitución: 0.4,
        límitesLienzo: 'envolver',
      }).id;
      const col = api.addNode(19, 660, 0, {
        modo: 'Por fila',
        paradas: ['#1c1917', '#57534e', '#dc2626'],
      }).id;
      api.connect(m, ph, 0);
      api.connect(n, ph, 1);
      api.connect(ph, col, 0);
      return col;
    },
  },
  {
    title: 'Arco balístico',
    category: 'Física y flujo',
    bg: { colorFondo: '#0c0c0f' },
    build(api) {
      const pt = api.addNode(36, 0, 0, {
        texto: '▲▸•',
        cantidad: 95,
        patrón: 'Fuente',
        ángulo: -52,
        dispersión: 14,
        velocidad: 680,
        gravedad: 560,
        vida: 2.6,
        semilla: 77,
        tamaño: 36,
        peso: 700,
        fuente: 'Space Grotesk',
        color: '#fb923c',
      }).id;
      const echo = api.addNode(41, 330, 0, {
        copias: 6,
        pasoPx: 16,
        ángulo: 158,
        escalaPaso: -0.05,
        opacidadInicio: 0.72,
        opacidadFin: 0.06,
        colorFinal: '#dc2626',
      }).id;
      const col = api.addNode(19, 660, 0, {
        modo: 'Por índice u',
        paradas: ['#fef08a', '#fb923c', '#ef4444'],
      }).id;
      const bg = api.addNode(31, 990, 0, { colorFondo: '#0c0c0f' }).id;
      const fx = api.addNode(32, 1320, 0, {
        resplandor: 0.35,
        aberraciónCromática: 2,
      }).id;
      api.connect(pt, echo, 0);
      api.connect(echo, col, 0);
      api.connect(col, bg, 0);
      api.connect(bg, fx, 0);
      return fx;
    },
  },
  {
    title: 'Oscilador armónico acoplado',
    category: 'Física y flujo',
    bg: { colorFondo: '#0f172a' },
    build(api) {
      const dial = api.addNode(2, 0, 0, {
        inicioGrados: 0,
        finGrados: 360,
        pasoGrados: 9,
        radio: 340,
        formato: 'numérico',
        orientación: 'radial',
        tamaño: 24,
        peso: 600,
        fuente: 'JetBrains Mono',
        color: '#e2e8f0',
      }).id;
      const w1 = api.addNode(13, 330, 0, {
        objetivo: 'Posición Y',
        forma: 'Seno',
        amplitud: 95,
        frecuencia: 3.0,
        fase: 0,
        velocidad: 4.2,
        variableEje: 'theta',
      }).id;
      const w2 = api.addNode(13, 660, 0, {
        objetivo: 'Rotación',
        forma: 'Coseno',
        amplitud: 55,
        frecuencia: 0.25,
        fase: 0.8,
        velocidad: 3.6,
        variableEje: 'i',
      }).id;
      const col = api.addNode(19, 990, 0, {
        modo: 'Por índice u',
        paradas: ['#38bdf8', '#a78bfa', '#f472b6', '#38bdf8'],
      }).id;
      api.connect(dial, w1, 0);
      api.connect(w1, w2, 0);
      api.connect(w2, col, 0);
      return col;
    },
  },
  {
    title: 'Tinta browniana',
    category: 'Física y flujo',
    bg: {
      colorFondo: '#f5f0e6',
      textura: 'Papel algodón',
      opacidadTextura: 0.16,
    },
    build(api) {
      const pt = api.addNode(36, 0, 0, {
        texto: '•·',
        cantidad: 220,
        patrón: 'Explosión',
        ángulo: 0,
        dispersión: 360,
        velocidad: 110,
        gravedad: 0,
        vida: 3.5,
        semilla: 103,
        tamaño: 28,
        peso: 700,
        fuente: 'Inter',
        color: '#1e293b',
      }).id;
      const sc = api.addNode(18, 330, 0, {
        varX: 22,
        varY: 22,
        varRot: 25,
        varEscala: 0.35,
        distribución: 'Gaussiana',
        semilla: 41,
        animarSemilla: true,
      }).id;
      const paper = api.addNode(31, 660, 0, {
        colorFondo: '#f5f0e6',
        textura: 'Papel algodón',
        opacidadTextura: 0.14,
      }).id;
      const fb = api.addNode(25, 990, 0, {
        decaimiento: 0.91,
        zoom: 1.005,
        rotación: 0.2,
        dx: 0,
        dy: 0,
        modoFusión: 'Normal',
      }).id;
      api.connect(pt, sc, 0);
      api.connect(sc, paper, 0);
      api.connect(paper, fb, 0);
      return fb;
    },
  },
  {
    title: 'Dipolos magnéticos',
    category: 'Física y flujo',
    bg: { colorFondo: '#f8f5ee' },
    build(api) {
      const m = api.addNode(1, 0, 0, {
        texto: '── ',
        filas: 28,
        columnas: 20,
        tracking: 12,
        interlineado: 42,
        tamaño: 26,
        peso: 800,
        fuente: 'JetBrains Mono',
        color: '#111827',
      }).id;
      const expr = api.addNode(26, 330, 0, {
        rot: 'atan2((ny - 0.18 * sin(t * 3.0)) / pow(hypot(nx + 0.42, ny - 0.18 * sin(t * 3.0)) + 0.12, 3) - (ny + 0.18 * sin(t * 3.0)) / pow(hypot(nx - 0.42, ny + 0.18 * sin(t * 3.0)) + 0.12, 3), (nx + 0.42) / pow(hypot(nx + 0.42, ny - 0.18 * sin(t * 3.0)) + 0.12, 3) - (nx - 0.42) / pow(hypot(nx - 0.42, ny + 0.18 * sin(t * 3.0)) + 0.12, 3))',
        scaleX:
          '0.7 + 0.65 * clamp(1 / (hypot(nx + 0.42, ny) + 0.35), 0.2, 1.5)',
      }).id;
      const col = api.addNode(19, 660, 0, {
        modo: 'Gradiente lineal',
        ángulo: 0,
        paradas: ['#b91c1c', '#111827', '#1d4ed8'],
      }).id;
      api.connect(m, expr, 0);
      api.connect(expr, col, 0);
      return col;
    },
  },
  {
    title: 'Compresión de embudo',
    category: 'Física y flujo',
    bg: { colorFondo: '#0a0f18' },
    build(api) {
      const m = api.addNode(1, 0, 0, {
        texto: 'FLUJO·',
        filas: 16,
        columnas: 20,
        tracking: 8,
        interlineado: 72,
        tamaño: 30,
        peso: 700,
        fuente: 'Archivo',
        color: '#e2e8f0',
      }).id;
      const expr = api.addNode(26, 330, 0, {
        x: 'mod(x + t * 280, 1080)',
        y: '675 + (y - 675) * (0.28 + 0.72 * pow(abs((mod(x + t * 280, 1080) - 540) / 540), 1.35))',
        scaleX: '1.0 + 0.85 * (1 - abs((mod(x + t * 280, 1080) - 540) / 540))',
        scaleY: '0.55 + 0.45 * abs((mod(x + t * 280, 1080) - 540) / 540)',
      }).id;
      const col = api.addNode(19, 660, 0, {
        modo: 'Gradiente lineal',
        ángulo: 0,
        paradas: ['#38bdf8', '#f59e0b', '#38bdf8'],
      }).id;
      api.connect(m, expr, 0);
      api.connect(expr, col, 0);
      return col;
    },
  },
  {
    title: 'Onda de lente focal',
    category: 'Física y flujo',
    bg: { colorFondo: '#ffffff' },
    build(api) {
      const m = api.addNode(1, 0, -90, {
        texto: 'ÓPTICA·LUZ·',
        filas: 26,
        columnas: 24,
        tracking: 4,
        interlineado: 48,
        tamaño: 32,
        peso: 700,
        fuente: 'Space Grotesk',
        color: '#0f172a',
      }).id;
      const lfo = api.addNode(27, 0, 120, {
        forma: 'Triángulo',
        modoFrecuencia: 'Hz',
        frecuencia: 1.3,
        amplitud: 0.75,
        offset: 0.45,
      }).id;
      const lens = api.addNode(43, 330, 0, {
        modo: 'Lente',
        centroX: 0.5,
        centroY: 0.5,
        radio: 450,
        fuerza: 1.05,
        rotarTangente: 0,
        escalarProximidad: 0.85,
      }).id;
      const col = api.addNode(19, 660, 0, {
        modo: 'Gradiente radial',
        paradas: ['#0284c7', '#0f172a'],
      }).id;
      api.connect(m, lens, 0);
      api.connect(lfo, lens, 1);
      api.connect(lens, col, 0);
      return col;
    },
  },
  {
    title: 'Onda estacionaria acústica',
    category: 'Física y flujo',
    bg: { colorFondo: '#101014' },
    build(api) {
      const t = api.addNode(0, 0, 0, {
        texto: '║',
        repetir: true,
        copias: 42,
        separador: ' ',
        tamaño: 92,
        peso: 700,
        fuente: 'JetBrains Mono',
        color: '#e4e4e7',
      }).id;
      const w = api.addNode(13, 330, 0, {
        objetivo: 'Escala',
        forma: 'Seno',
        amplitud: 0.55,
        frecuencia: 0.3,
        fase: 0,
        velocidad: 4.5,
        variableEje: 'i',
      }).id;
      const expr = api.addNode(26, 660, 0, {
        scaleY: '0.25 + 4.8 * abs(sin(nx * PI * 3.0) * cos(t * 5.2))',
        alpha: '0.28 + 0.72 * abs(sin(nx * PI * 3.0))',
      }).id;
      const col = api.addNode(19, 990, 0, {
        modo: 'Por índice u',
        paradas: ['#60e4cc', '#facc15', '#f43f5e', '#60e4cc'],
      }).id;
      api.connect(t, w, 0);
      api.connect(w, expr, 0);
      api.connect(expr, col, 0);
      return col;
    },
  },
  {
    title: 'Respiración de filotaxis',
    category: 'Física y flujo',
    bg: { colorFondo: '#0c1610' },
    build(api) {
      const v = api.addNode(37, 0, 0, {
        texto: '◆',
        patrón: 'Filotaxis',
        cantidad: 280,
        radio: 410,
        tamaño: 26,
        peso: 700,
        fuente: 'Inter',
        color: '#bbf7d0',
      }).id;
      const expr = api.addNode(26, 330, 0, {
        x: '540 + cos(theta) * r * (0.82 + 0.28 * sin(r * 0.018 - t * 4.5))',
        y: '675 + sin(theta) * r * (0.82 + 0.28 * sin(r * 0.018 - t * 4.5))',
        size: '16 + 18 * (0.5 + 0.5 * sin(r * 0.018 - t * 4.5))',
        rot: 'theta + t * 0.7',
      }).id;
      const col = api.addNode(19, 660, 0, {
        modo: 'Gradiente radial',
        paradas: ['#fde047', '#4ade80', '#166534'],
      }).id;
      api.connect(v, expr, 0);
      api.connect(expr, col, 0);
      return col;
    },
  },
  {
    title: 'Lluvia de trazos con viento',
    category: 'Física y flujo',
    bg: { colorFondo: '#0b0e14' },
    build(api) {
      const pt = api.addNode(36, 0, 0, {
        texto: '/|│',
        cantidad: 240,
        patrón: 'Lluvia',
        ángulo: 76,
        dispersión: 10,
        velocidad: 620,
        gravedad: 420,
        vida: 2.0,
        semilla: 309,
        tamaño: 32,
        peso: 600,
        fuente: 'JetBrains Mono',
        color: '#bae6fd',
      }).id;
      const echo = api.addNode(41, 330, 0, {
        copias: 4,
        pasoPx: 22,
        ángulo: 76,
        escalaPaso: -0.04,
        opacidadInicio: 0.65,
        opacidadFin: 0.08,
        colorFinal: '#334155',
      }).id;
      const bg = api.addNode(31, 660, 0, {
        colorFondo: '#0b0e14',
        textura: 'Grano fílmico',
        opacidadTextura: 0.08,
      }).id;
      const fx = api.addNode(32, 990, 0, {
        aberraciónCromática: 3,
        resplandor: 0.15,
      }).id;
      api.connect(pt, echo, 0);
      api.connect(echo, bg, 0);
      api.connect(bg, fx, 0);
      return fx;
    },
  },
  {
    title: 'Meandro de curva elástica',
    category: 'Física y flujo',
    bg: { colorFondo: '#f4efe6' },
    build(api) {
      const sp = api.addNode(7, 0, -140, {
        tipo: 'Doble S',
        vueltas: 2.5,
        radioInicio: 30,
        radioFin: 450,
      }).id;
      const n = api.addNode(4, 0, 120, {
        algoritmo: 'Simplex',
        escalaX: 2.2,
        escalaY: 2.2,
        velocidad: 1.2,
        semilla: 47,
      }).id;
      const warp = api.addNode(39, 330, -40, {
        modo: 'Onda',
        amplitud: 75,
        frecuencia: 0.018,
        velocidad: 3.4,
        semilla: 42,
      }).id;
      const tx = api.addNode(0, 330, 170, {
        texto: 'CORRIENTE · ELÁSTICA · ',
        repetir: true,
        copias: 6,
        tamaño: 34,
        peso: 700,
        fuente: 'Archivo',
        color: '#0f172a',
      }).id;
      const onp = api.addNode(8, 660, 0, {
        inicioPorc: 0,
        espaciado: 2,
        alinearTangente: true,
        bucle: true,
      }).id;
      const col = api.addNode(19, 990, 0, {
        modo: 'Por índice u',
        paradas: ['#0284c7', '#0f172a', '#0d9488'],
      }).id;
      api.setKey(onp, 'inicioPorc', 0, 0, 'lineal');
      api.setKey(onp, 'inicioPorc', 4, 100, 'lineal');
      api.connect(sp, warp, 0);
      api.connect(n, warp, 1);
      api.connect(tx, onp, 0);
      api.connect(warp, onp, 1);
      api.connect(onp, col, 0);
      return col;
    },
  },
  {
    title: 'Doble atractor respiratorio',
    category: 'Física y flujo',
    bg: { colorFondo: '#0e0b14' },
    build(api) {
      const v = api.addNode(37, 0, -140, {
        texto: '◉●○',
        patrón: 'Halton',
        cantidad: 210,
        radio: 450,
        tamaño: 28,
        peso: 600,
        fuente: 'Inter',
        color: '#f5f3ff',
        semilla: 61,
      }).id;
      const l1 = api.addNode(27, 0, 70, {
        forma: 'Seno',
        modoFrecuencia: 'Hz',
        frecuencia: 1.1,
        amplitud: 0.9,
        offset: 0.5,
      }).id;
      const l2 = api.addNode(27, 0, 260, {
        forma: 'Coseno',
        modoFrecuencia: 'Hz',
        frecuencia: 1.1,
        amplitud: 0.9,
        offset: 0.5,
      }).id;
      const a1 = api.addNode(43, 330, -40, {
        modo: 'Atraer',
        centroX: 0.34,
        centroY: 0.44,
        radio: 370,
        fuerza: 0.85,
        rotarTangente: 35,
        escalarProximidad: 0.45,
      }).id;
      const a2 = api.addNode(43, 660, 0, {
        modo: 'Repeler',
        centroX: 0.66,
        centroY: 0.56,
        radio: 370,
        fuerza: 0.85,
        rotarTangente: -35,
        escalarProximidad: -0.25,
      }).id;
      const col = api.addNode(19, 990, 0, {
        modo: 'Gradiente lineal',
        ángulo: 30,
        paradas: ['#c084fc', '#fb7185', '#fde047'],
      }).id;
      api.connect(v, a1, 0);
      api.connect(l1, a1, 1);
      api.connect(a1, a2, 0);
      api.connect(l2, a2, 1);
      api.connect(a2, col, 0);
      return col;
    },
  },
  {
    title: 'Turbulencia de contorno',
    category: 'Física y flujo',
    bg: { colorFondo: '#080b10' },
    build(api) {
      const sh = api.addNode(5, 0, -140, {
        primitiva: 'Lissajous',
        radio: 390,
        paramA: 3,
        paramB: 5,
        resolución: 512,
      }).id;
      const n = api.addNode(4, 0, 120, {
        algoritmo: 'FBM',
        escalaX: 2.0,
        escalaY: 2.0,
        octavas: 3,
        velocidad: 1.5,
        semilla: 66,
      }).id;
      const warp = api.addNode(39, 330, -40, {
        modo: 'Torsión',
        amplitud: 80,
        frecuencia: 0.02,
        velocidad: 3.2,
        semilla: 66,
      }).id;
      const tx = api.addNode(0, 330, 170, {
        texto: 'TORSIÓN · FLUJO · ',
        repetir: true,
        copias: 9,
        tamaño: 26,
        peso: 700,
        fuente: 'Space Grotesk',
        color: '#60e4cc',
      }).id;
      const onp = api.addNode(8, 660, 0, {
        inicioPorc: 0,
        espaciado: 1,
        alinearTangente: true,
        bucle: true,
      }).id;
      const echo = api.addNode(41, 990, 0, {
        copias: 5,
        pasoPx: 11,
        ángulo: 45,
        escalaPaso: -0.04,
        opacidadInicio: 0.6,
        opacidadFin: 0.05,
        colorFinal: '#0ea5e9',
      }).id;
      api.setKey(onp, 'inicioPorc', 0, 0, 'lineal');
      api.setKey(onp, 'inicioPorc', 4, 80, 'lineal');
      api.connect(sh, warp, 0);
      api.connect(n, warp, 1);
      api.connect(tx, onp, 0);
      api.connect(warp, onp, 1);
      api.connect(onp, echo, 0);
      return echo;
    },
  },
  {
    title: 'Cascada elástica de gravedad',
    category: 'Física y flujo',
    bg: { colorFondo: '#f4f4f1' },
    build(api) {
      const t = api.addNode(0, 0, 0, {
        texto: 'CAÍDA\nLIBRE\nELÁSTICA',
        tamaño: 110,
        peso: 800,
        fuente: 'Syne',
        color: '#111111',
      }).id;
      const st = api.addNode(44, 330, 0, {
        progreso: 0.48,
        ventana: 0.55,
        curva: 'Rebote',
        orden: 'Centro',
        desplazamientoY: -220,
        escalaInicial: 0.45,
        rotaciónInicial: 35,
        opacidadInicial: 0.25,
      }).id;
      const grav = api.addNode(26, 660, 0, {
        y: 'y - 190 * abs(sin(t * 4.2 - u * 1.6))',
        rot: 'rot + 0.28 * sin(t * 4.2 - u * 1.6)',
        scaleY: 'scaleY * (0.85 + 0.25 * abs(sin(t * 4.2 - u * 1.6)))',
      }).id;
      const echo = api.addNode(41, 990, 0, {
        copias: 5,
        pasoPx: 18,
        ángulo: 90,
        escalaPaso: -0.04,
        opacidadInicio: 0.5,
        opacidadFin: 0.05,
        colorFinal: '#f97316',
      }).id;
      api.setKey(st, 'progreso', 0, 0.25, 'lineal');
      api.setKey(st, 'progreso', 0.9, 1, 'lineal');
      api.connect(t, st, 0);
      api.connect(st, grav, 0);
      api.connect(grav, echo, 0);
      return echo;
    },
  },
  {
    title: 'Erosión por ondas de choque',
    category: 'Física y flujo',
    bg: { colorFondo: '#09090b' },
    build(api) {
      const m = api.addNode(1, 0, -90, {
        texto: '█▓▒░',
        filas: 26,
        columnas: 22,
        tracking: 8,
        interlineado: 44,
        tamaño: 34,
        peso: 700,
        fuente: 'JetBrains Mono',
        color: '#fafafa',
      }).id;
      const n = api.addNode(4, 0, 120, {
        algoritmo: 'Anillos',
        escalaX: 3.4,
        escalaY: 3.4,
        velocidad: 3.2,
        semilla: 5,
        contraste: 1.5,
      }).id;
      const mask = api.addNode(23, 330, -40, {
        operador: 'EN RANGO',
        umbralMin: 0.32,
        umbralMax: 0.82,
        granularidad: 'Carácter',
        deshilachadoBorde: 0.12,
        acciónOcultar: 'Alfa',
      }).id;
      const d = api.addNode(16, 660, 0, {
        fuerzaX: 70,
        fuerzaY: 70,
        modoVector: 'Gradiente',
        rotarPorCampo: 55,
        escalarPorCampo: 0.35,
        opacidadPorCampo: false,
      }).id;
      const col = api.addNode(19, 990, 0, {
        modo: 'Por campo',
        paradas: ['#ef4444', '#f59e0b', '#fef08a'],
      }).id;
      api.connect(m, mask, 0);
      api.connect(n, mask, 1);
      api.connect(mask, d, 0);
      api.connect(n, d, 1);
      api.connect(d, col, 0);
      api.connect(n, col, 1);
      return col;
    },
  },
  {
    title: 'Flujo espiral de Arquímedes',
    category: 'Física y flujo',
    bg: { colorFondo: '#0d1117' },
    build(api) {
      const sp = api.addNode(7, 0, -140, {
        tipo: 'Arquímedes',
        vueltas: 4.5,
        radioInicio: 36,
        radioFin: 480,
        sentido: 'horario',
      }).id;
      const tx = api.addNode(0, 0, 70, {
        texto: 'ESPIRAL · DINÁMICA · ',
        repetir: true,
        copias: 9,
        tamaño: 26,
        peso: 700,
        fuente: 'Archivo',
        color: '#f0f6fc',
      }).id;
      const n = api.addNode(4, 0, 260, {
        algoritmo: 'Voronoi',
        escalaX: 3.0,
        escalaY: 3.0,
        velocidad: 1.8,
        semilla: 91,
        contraste: 1.35,
      }).id;
      const onp = api.addNode(8, 330, -40, {
        inicioPorc: 0,
        espaciado: 1.5,
        alinearTangente: true,
        bucle: true,
      }).id;
      const d = api.addNode(16, 660, 0, {
        fuerzaX: 52,
        fuerzaY: 52,
        modoVector: 'Curl',
        rotarPorCampo: 35,
        escalarPorCampo: 0.45,
        opacidadPorCampo: false,
      }).id;
      const col = api.addNode(19, 990, 0, {
        modo: 'Por campo',
        paradas: ['#2dd4bf', '#60a5fa', '#f472b6'],
      }).id;
      api.setKey(onp, 'inicioPorc', 0, 0, 'lineal');
      api.setKey(onp, 'inicioPorc', 4, 100, 'lineal');
      api.connect(tx, onp, 0);
      api.connect(sp, onp, 1);
      api.connect(onp, d, 0);
      api.connect(n, d, 1);
      api.connect(d, col, 0);
      api.connect(n, col, 1);
      return col;
    },
  },
];
