export const asciiYCodigoDemos = [
  // 1. Lluvia de código Matrix
  {
    title: 'Lluvia de código Matrix',
    category: 'ASCII y código',
    build(api) {
      const m = api.addNode(1, 0, 0, {
        texto: 'ｱｲｳｴｵｶｷｸｹｺ0123456789ABCDEF',
        filas: 36,
        columnas: 38,
        tamaño: 22,
        interlineado: 36,
        tracking: 3,
        alineación: 'centro',
        fuente: 'Space Mono',
        peso: 700,
        color: '#22ff66',
      }).id;
      const expr = api.addNode(26, 330, 0, {
        y: 'y + mod(t * (140 + 180 * hash(col * 3.17)) + hash(col * 1.73) * 1400, 1450) - 720',
        alpha:
          'pow(clamp(1 - fract((y * 0.0008 + t * (0.28 + 0.35 * hash(col * 3.17)) + hash(col * 5.91))), 0, 1), 2.2)',
        scaleY:
          '0.85 + 0.35 * step(0.92, fract((row / 36) - t * (0.4 + 0.4 * hash(col * 2.13))))',
        size: 'size * (0.9 + 0.25 * hash(col * 7.1 + floor(t * 8)))',
      }).id;
      const col = api.addNode(19, 660, 0, {
        modo: 'Por fila',
        paradas: ['#0a5f26', '#22ff66', '#b8ffd0'],
        ángulo: 90,
      }).id;
      const bg = api.addNode(31, 990, 0, {
        colorFondo: '#030b05',
        gradiente: 'Radial',
        colorSecundario: '#071f0e',
        textura: 'Fósforo verde',
        opacidadTextura: 0.26,
        escalaTextura: 1,
        viñeta: 0.55,
      }).id;
      const fx = api.addNode(32, 1320, 0, {
        resplandor: 0.42,
        aberraciónCromática: 1,
        ángulo: 0,
      }).id;
      api.connect(m, expr, 0);
      api.connect(expr, col, 0);
      api.connect(col, bg, 0);
      api.connect(bg, fx, 0);
      return fx;
    },
  },

  // 2. Código Morse animado
  {
    title: 'Código Morse animado',
    category: 'ASCII y código',
    build(api) {
      const m = api.addNode(1, 0, 0, {
        texto: '·—  —···  —·—·  ·—··  —  ··—  ·——·  ',
        filas: 18,
        columnas: 26,
        tamaño: 34,
        interlineado: 66,
        tracking: 4,
        alineación: 'centro',
        fuente: 'Space Mono',
        peso: 700,
        color: '#ffb000',
      }).id;
      const lfo = api.addNode(27, 0, 260, {
        forma: 'Pulso',
        modoFrecuencia: 'Hz',
        frecuencia: 1.8,
        amplitud: 1,
        offset: 0,
      }).id;
      const expr = api.addNode(26, 330, 0, {
        alpha:
          '0.18 + 0.82 * smoothstep(0.15, 0.85, sin(col * 0.72 + row * 1.15 - t * 6.5) * 0.5 + 0.5)',
        scaleX: '0.9 + 0.28 * step(0.4, sin(col * 0.8 + row * 0.9 - t * 5.2))',
        y: 'y + sin(t * 2.5 + row * 0.4) * 6',
      }).id;
      const bg = api.addNode(31, 660, 0, {
        colorFondo: '#100b04',
        gradiente: 'Radial',
        colorSecundario: '#241706',
        textura: 'Líneas CRT',
        opacidadTextura: 0.28,
        escalaTextura: 1,
        viñeta: 0.5,
      }).id;
      const fx = api.addNode(32, 990, 0, {
        resplandor: 0.35,
        aberraciónCromática: 2,
      }).id;
      api.connect(m, expr, 0);
      api.connect(expr, bg, 0);
      api.connect(bg, fx, 0);
      api.mapParam(lfo, fx, 'resplandor', { amount: 0.22, offset: 0.22 });
      return fx;
    },
  },

  // 3. Matriz binaria 0/1
  {
    title: 'Matriz binaria 0/1',
    category: 'ASCII y código',
    build(api) {
      const m = api.addNode(1, 0, 0, {
        texto: '01011010 ',
        filas: 30,
        columnas: 34,
        tamaño: 24,
        interlineado: 38,
        tracking: 4,
        alineación: 'centro',
        fuente: 'Courier Prime',
        peso: 700,
        color: '#00e5ff',
      }).id;
      const field = api.addNode(4, 0, 260, {
        algoritmo: 'Anillos',
        escalaX: 4,
        escalaY: 4,
        velocidad: 1.6,
        semilla: 11,
        contraste: 1.4,
      }).id;
      const col = api.addNode(19, 330, 0, {
        modo: 'Por campo',
        paradas: ['#09253a', '#00b4d8', '#ccf9ff'],
      }).id;
      const expr = api.addNode(26, 660, 0, {
        size: 'size * (0.68 + 0.62 * luma)',
        alpha: '0.28 + 0.72 * luma',
        rot: '(step(0.55, luma) * 0.12) * sin(t * 4 + i * 0.1)',
      }).id;
      api.connect(m, col, 0);
      api.connect(field, col, 1);
      api.connect(col, expr, 0);
      api.connect(field, expr, 2);
      return expr;
    },
    bg: {
      colorFondo: '#04101a',
      gradiente: 'Radial',
      colorSecundario: '#0a2236',
      textura: 'Moiré fino',
      opacidadTextura: 0.16,
      escalaTextura: 1.1,
      viñeta: 0.48,
    },
  },

  // 4. Trama Braille en relieve
  {
    title: 'Trama Braille en relieve',
    category: 'ASCII y código',
    build(api) {
      const m = api.addNode(1, 0, 0, {
        texto: '⠀⠁⠃⠇⠏⠟⠿⣿⠿⠟⠏⠇⠃⠁',
        filas: 28,
        columnas: 30,
        tamaño: 30,
        interlineado: 42,
        tracking: 2,
        alineación: 'centro',
        fuente: 'Space Mono',
        peso: 400,
        color: '#c4b5fd',
      }).id;
      const field = api.addNode(4, 0, 260, {
        algoritmo: 'FBM',
        escalaX: 2.8,
        escalaY: 2.8,
        octavas: 3,
        velocidad: 1.2,
        semilla: 37,
        contraste: 1.35,
      }).id;
      const disp = api.addNode(16, 330, 0, {
        fuerzaX: 28,
        fuerzaY: 28,
        modoVector: 'Curl',
        rotarPorCampo: 18,
        escalarPorCampo: 0.45,
        opacidadPorCampo: false,
      }).id;
      const col = api.addNode(19, 660, 0, {
        modo: 'Por campo',
        paradas: ['#2e1065', '#7c3aed', '#5eead4'],
      }).id;
      api.connect(m, disp, 0);
      api.connect(field, disp, 1);
      api.connect(disp, col, 0);
      api.connect(field, col, 1);
      return col;
    },
    bg: {
      colorFondo: '#0b0818',
      gradiente: 'Lineal',
      colorSecundario: '#15102d',
      textura: 'Moiré fino',
      opacidadTextura: 0.14,
      escalaTextura: 0.9,
      viñeta: 0.42,
    },
  },

  // 5. Bloques Unicode en barrido
  {
    title: 'Bloques Unicode en barrido',
    category: 'ASCII y código',
    build(api) {
      const m = api.addNode(1, 0, 0, {
        texto: '░▒▓█▓▒░',
        filas: 26,
        columnas: 28,
        tamaño: 36,
        interlineado: 44,
        tracking: 0,
        alineación: 'centro',
        fuente: 'Space Mono',
        peso: 700,
        color: '#171412',
      }).id;
      const expr = api.addNode(26, 330, 0, {
        alpha: '0.2 + 0.8 * (sin((nx + ny) * 4.5 - t * 4.2) * 0.5 + 0.5)',
        scaleX: '0.78 + 0.42 * (sin((nx - ny) * 3.8 + t * 3.4) * 0.5 + 0.5)',
        scaleY: '0.88 + 0.24 * (cos(ny * 5.0 - t * 4.0) * 0.5 + 0.5)',
      }).id;
      const bg = api.addNode(31, 660, 0, {
        colorFondo: '#e9e2d3',
        gradiente: 'Lineal',
        colorSecundario: '#d8ceb8',
        textura: 'Papel prensa',
        opacidadTextura: 0.24,
        escalaTextura: 1,
        viñeta: 0.22,
      }).id;
      const frame = api.addNode(49, 990, 0, {
        forma: 'Marco',
        margen: 58,
        grosorBorde: 3,
        colorMarco: '#171412',
        colorBorde: '#d9381e',
        marcasRegistro: true,
        opacidad: 1,
      }).id;
      api.connect(m, expr, 0);
      api.connect(expr, bg, 0);
      api.connect(bg, frame, 0);
      return frame;
    },
  },

  // 6. Volcado hexadecimal (Hex Dump)
  {
    title: 'Volcado hexadecimal',
    category: 'ASCII y código',
    build(api) {
      const m = api.addNode(1, 0, 0, {
        texto: '00F0 4A 7C E1 9B 20 8F 33 D4 ',
        filas: 34,
        columnas: 30,
        tamaño: 20,
        interlineado: 36,
        tracking: 1.5,
        alineación: 'izquierda',
        fuente: 'Courier Prime',
        peso: 700,
        color: '#4ade80',
      }).id;
      const expr = api.addNode(26, 330, 0, {
        y: 'y - mod(t * 95, 130) + 65',
        alpha:
          '0.28 + 0.72 * smoothstep(0.0, 0.25, 1 - abs(ny - sin(t * 2.2) * 0.68))',
        x: 'x + sin(row * 0.25 + t * 3.1) * 8',
      }).id;
      const col = api.addNode(19, 660, 0, {
        modo: 'Por fila',
        paradas: ['#15803d', '#4ade80', '#dcfce7'],
      }).id;
      const bg = api.addNode(31, 990, 0, {
        colorFondo: '#040d07',
        gradiente: 'Radial',
        colorSecundario: '#081d0f',
        textura: 'Fósforo verde',
        opacidadTextura: 0.24,
        escalaTextura: 1,
        viñeta: 0.52,
      }).id;
      api.connect(m, expr, 0);
      api.connect(expr, col, 0);
      api.connect(col, bg, 0);
      return bg;
    },
  },

  // 7. Radar de telemetría
  {
    title: 'Radar de telemetría',
    category: 'ASCII y código',
    build(api) {
      const dial = api.addNode(2, 0, 0, {
        inicioGrados: 0,
        finGrados: 360,
        pasoGrados: 15,
        radio: 410,
        formato: 'grados',
        orientación: 'radial',
        fuente: 'Space Mono',
        tamaño: 18,
        peso: 700,
        color: '#34d399',
      }).id;
      const inner = api.addNode(2, 0, 260, {
        inicioGrados: 0,
        finGrados: 360,
        pasoGrados: 30,
        radio: 255,
        formato: 'lista',
        lista: '⊕,×,○,┼,◈,×',
        orientación: 'horizontal',
        fuente: 'Space Mono',
        tamaño: 26,
        peso: 700,
        color: '#a7f3d0',
      }).id;
      const spin = api.addNode(12, 330, 260, {
        rotación: 0,
        pivote: 'Centro del lienzo',
      }).id;
      const merge = api.addNode(21, 660, 120, {
        orden: 'A sobre B',
        opacidadA: 0.9,
        opacidadB: 1,
      }).id;
      const expr = api.addNode(26, 990, 120, {
        alpha:
          '0.22 + 0.78 * pow(clamp(cos(theta - t * 3.4) * 0.5 + 0.5, 0, 1), 3.0)',
      }).id;
      const bg = api.addNode(31, 1320, 120, {
        colorFondo: '#02120b',
        gradiente: 'Radial',
        colorSecundario: '#052e1c',
        textura: 'Fósforo verde',
        opacidadTextura: 0.25,
        escalaTextura: 1,
        viñeta: 0.56,
      }).id;
      const fx = api.addNode(32, 1650, 120, {
        resplandor: 0.45,
        aberraciónCromática: 1,
      }).id;
      api.connect(inner, spin, 0);
      api.connect(dial, merge, 0);
      api.connect(spin, merge, 1);
      api.connect(merge, expr, 0);
      api.connect(expr, bg, 0);
      api.connect(bg, fx, 0);
      api.setKey(spin, 'rotación', 0, 0, 'lineal');
      api.setKey(spin, 'rotación', 10, 360, 'lineal');
      return fx;
    },
  },

  // 8. Código de barras tipográfico
  {
    title: 'Código de barras tipográfico',
    category: 'ASCII y código',
    build(api) {
      const m = api.addNode(1, 0, 0, {
        texto: '│┃║▌█▏▎▍',
        filas: 7,
        columnas: 52,
        tamaño: 112,
        interlineado: 158,
        tracking: -6,
        alineación: 'centro',
        fuente: 'Space Mono',
        peso: 700,
        color: '#111111',
      }).id;
      const wave = api.addNode(13, 330, 0, {
        objetivo: 'Escala',
        forma: 'Seno',
        amplitud: 0.32,
        frecuencia: 0.32,
        velocidad: 3.6,
        variableEje: 'col',
      }).id;
      const expr = api.addNode(26, 660, 0, {
        scaleX: '0.45 + 1.15 * abs(sin(col * 0.62 + row * 1.3 + t * 3.8))',
        alpha: '0.55 + 0.45 * step(0.25, hash(col + row * 17))',
      }).id;
      const bg = api.addNode(31, 990, 0, {
        colorFondo: '#f0ece1',
        gradiente: 'Ninguno',
        textura: 'Papel prensa',
        opacidadTextura: 0.22,
        escalaTextura: 1,
        viñeta: 0.18,
      }).id;
      const frame = api.addNode(49, 1320, 0, {
        forma: 'Marco',
        margen: 52,
        grosorBorde: 2,
        colorMarco: '#111111',
        colorBorde: '#111111',
        marcasRegistro: true,
        opacidad: 1,
      }).id;
      api.connect(m, wave, 0);
      api.connect(wave, expr, 0);
      api.connect(expr, bg, 0);
      api.connect(bg, frame, 0);
      return frame;
    },
  },

  // 9. Osciloscopio ASCII
  {
    title: 'Osciloscopio ASCII',
    category: 'ASCII y código',
    build(api) {
      const m = api.addNode(1, 0, 0, {
        texto: '·•+×*',
        filas: 6,
        columnas: 64,
        tamaño: 24,
        interlineado: 110,
        tracking: -2,
        alineación: 'centro',
        fuente: 'Space Mono',
        peso: 700,
        color: '#22d3ee',
      }).id;
      const expr = api.addNode(26, 330, 0, {
        y: 'y + sin(col * 0.26 + row * 0.9 - t * 5.6) * (95 + row * 16) + cos(col * 0.13 + t * 2.8) * 38',
        size: 'size * (0.7 + 0.55 * abs(cos(col * 0.26 - t * 5.6)))',
        alpha: '0.42 + 0.58 * (sin(col * 0.26 + row - t * 5.6) * 0.5 + 0.5)',
      }).id;
      const col = api.addNode(19, 660, 0, {
        modo: 'Por fila',
        paradas: ['#0891b2', '#22d3ee', '#e0f2fe'],
      }).id;
      const bg = api.addNode(31, 990, 0, {
        colorFondo: '#041218',
        gradiente: 'Radial',
        colorSecundario: '#082532',
        textura: 'Líneas CRT',
        opacidadTextura: 0.3,
        escalaTextura: 1,
        viñeta: 0.5,
      }).id;
      const fx = api.addNode(32, 1320, 0, {
        resplandor: 0.52,
        aberraciónCromática: 2,
      }).id;
      api.connect(m, expr, 0);
      api.connect(expr, col, 0);
      api.connect(col, bg, 0);
      api.connect(bg, fx, 0);
      return fx;
    },
  },

  // 10. Espectro de audio ASCII
  {
    title: 'Espectro de audio ASCII',
    category: 'ASCII y código',
    build(api) {
      const m = api.addNode(1, 0, 0, {
        texto: '█',
        filas: 28,
        columnas: 30,
        tamaño: 26,
        interlineado: 36,
        tracking: 8,
        alineación: 'centro',
        fuente: 'Space Mono',
        peso: 700,
        color: '#f59e0b',
      }).id;
      const expr = api.addNode(26, 330, 0, {
        visible:
          'step(1 - (row / 28), 0.22 + 0.72 * (abs(sin(col * 0.42 + t * 5.2)) * 0.6 + abs(cos(col * 0.19 - t * 3.1)) * 0.4))',
        scaleX: '0.88 + 0.2 * sin(t * 6 + col * 0.5)',
        alpha: '0.55 + 0.45 * (1 - row / 28)',
      }).id;
      const col = api.addNode(19, 660, 0, {
        modo: 'Por fila',
        paradas: ['#ef4444', '#f59e0b', '#22c55e'],
      }).id;
      const bg = api.addNode(31, 990, 0, {
        colorFondo: '#0d0d10',
        gradiente: 'Lineal',
        colorSecundario: '#1a1510',
        textura: 'Líneas CRT',
        opacidadTextura: 0.2,
        escalaTextura: 1,
        viñeta: 0.45,
      }).id;
      api.connect(m, expr, 0);
      api.connect(expr, col, 0);
      api.connect(col, bg, 0);
      return bg;
    },
  },

  // 11. Mapa topográfico ASCII
  {
    title: 'Mapa topográfico ASCII',
    category: 'ASCII y código',
    build(api) {
      const field = api.addNode(4, 0, 0, {
        algoritmo: 'Simplex',
        escalaX: 2.6,
        escalaY: 2.6,
        octavas: 3,
        velocidad: 0.45,
        semilla: 53,
        contraste: 1.25,
      }).id;
      const contour = api.addNode(10, 330, 0, {
        umbral: 0.48,
        modo: 'Isolíneas',
        niveles: 7,
        simplificación: 2,
        iteracionesSuavizado: 2,
        longitudMínima: 50,
      }).id;
      const txt = api.addNode(0, 330, 260, {
        texto: '.-:=+*#%@ ',
        repetir: true,
        copias: 42,
        separador: '',
        unidad: 'Carácter',
        fuente: 'Space Mono',
        tamaño: 18,
        peso: 700,
        color: '#2f2419',
      }).id;
      const onPath = api.addNode(8, 660, 120, {
        inicioPorc: 0,
        espaciado: 1,
        alinearTangente: true,
        bucle: true,
      }).id;
      api.connect(field, contour, 0);
      api.connect(txt, onPath, 0);
      api.connect(contour, onPath, 1);
      api.setKey(onPath, 'inicioPorc', 0, 0, 'lineal');
      api.setKey(onPath, 'inicioPorc', 10, 100, 'lineal');
      return onPath;
    },
    bg: {
      colorFondo: '#dfd3bc',
      gradiente: 'Radial',
      colorSecundario: '#c5b293',
      textura: 'Diario viejo',
      opacidadTextura: 0.34,
      escalaTextura: 1,
      viñeta: 0.35,
    },
  },

  // 12. Terminal de comandos en vivo
  {
    title: 'Terminal de comandos',
    category: 'ASCII y código',
    build(api) {
      const m = api.addNode(1, 0, 0, {
        texto: '$ navaris scan --deep > OK  ',
        filas: 22,
        columnas: 28,
        tamaño: 24,
        interlineado: 48,
        tracking: 1,
        alineación: 'izquierda',
        fuente: 'Courier Prime',
        peso: 700,
        color: '#86efac',
      }).id;
      const stag = api.addNode(44, 330, 0, {
        progreso: 0.45,
        ventana: 0.25,
        curva: 'Lineal',
        orden: 'Índice',
        desplazamientoY: 16,
        escalaInicial: 0.85,
        rotaciónInicial: 0,
        opacidadInicial: 0.12,
      }).id;
      const bg = api.addNode(31, 660, 0, {
        colorFondo: '#050c07',
        gradiente: 'Radial',
        colorSecundario: '#091a0f',
        textura: 'Fósforo verde',
        opacidadTextura: 0.28,
        escalaTextura: 1,
        viñeta: 0.55,
      }).id;
      const fx = api.addNode(32, 990, 0, {
        resplandor: 0.28,
        aberraciónCromática: 2,
      }).id;
      api.connect(m, stag, 0);
      api.connect(stag, bg, 0);
      api.connect(bg, fx, 0);
      api.setKey(stag, 'progreso', 0, 0.1, 'lineal');
      api.setKey(stag, 'progreso', 10, 1, 'lineal');
      return fx;
    },
  },

  // 13. Cifrado por sustitución (ONLY expr_text_mutate demo in this file)
  {
    title: 'Cifrado por sustitución',
    category: 'ASCII y código',
    build(api) {
      const m = api.addNode(1, 0, 0, {
        texto: 'CLAVE SECRETA 0481 · ',
        filas: 20,
        columnas: 22,
        tamaño: 30,
        interlineado: 54,
        tracking: 2,
        alineación: 'centro',
        fuente: 'Courier Prime',
        peso: 700,
        color: '#1e1612',
      }).id;
      const lfo = api.addNode(27, 0, 260, {
        forma: 'Triángulo',
        modoFrecuencia: 'Hz',
        frecuencia: 0.45,
        amplitud: 0.5,
        offset: 0.5,
      }).id;
      const mut = api.addNode(30, 330, 0, {
        operación: 'Desplazamiento César',
        progreso: 0.5,
        semilla: 91,
        sustituto: '█',
      }).id;
      const col = api.addNode(19, 660, 0, {
        modo: 'Por fila',
        paradas: ['#1e1612', '#8f1d1d', '#1e1612'],
      }).id;
      api.connect(m, mut, 0);
      api.connect(lfo, mut, 1);
      api.connect(mut, col, 0);
      return col;
    },
    bg: {
      colorFondo: '#dfd5c3',
      gradiente: 'Radial',
      colorSecundario: '#cabca4',
      textura: 'Diario viejo',
      opacidadTextura: 0.36,
      escalaTextura: 1,
      viñeta: 0.38,
    },
  },

  // 14. Tabla periódica en órbita
  {
    title: 'Tabla periódica en órbita',
    category: 'ASCII y código',
    build(api) {
      const m = api.addNode(1, 0, 0, {
        texto: 'H  He Li Be B  C  N  O  F  Ne ',
        filas: 16,
        columnas: 30,
        tamaño: 24,
        interlineado: 64,
        tracking: 4,
        alineación: 'centro',
        fuente: 'Space Mono',
        peso: 700,
        color: '#93c5fd',
      }).id;
      const lfo = api.addNode(27, 0, 260, {
        forma: 'Seno',
        modoFrecuencia: 'Hz',
        frecuencia: 0.65,
        amplitud: 0.45,
        offset: 0.55,
      }).id;
      const att = api.addNode(43, 330, 0, {
        modo: 'Vórtice',
        centroX: 0.5,
        centroY: 0.5,
        radio: 460,
        fuerza: 0.65,
        rotarTangente: 35,
        escalarProximidad: 0.55,
      }).id;
      const col = api.addNode(19, 660, 0, {
        modo: 'Gradiente radial',
        paradas: ['#eff6ff', '#3b82f6', '#1e3a8a'],
      }).id;
      api.connect(m, att, 0);
      api.connect(lfo, att, 1);
      api.connect(att, col, 0);
      return col;
    },
    bg: {
      colorFondo: '#0a1628',
      gradiente: 'Radial',
      colorSecundario: '#112647',
      textura: 'Cuadrícula',
      opacidadTextura: 0.16,
      escalaTextura: 1.5,
      viñeta: 0.45,
    },
  },

  // 15. Reloj digital ASCII
  {
    title: 'Reloj digital ASCII',
    category: 'ASCII y código',
    build(api) {
      const top = api.addNode(1, 0, 0, {
        texto: '██▀▀██  ██▀▀██  ██  ██▀▀██  ██▀▀██',
        filas: 5,
        columnas: 34,
        tamaño: 24,
        interlineado: 64,
        tracking: 1,
        alineación: 'centro',
        fuente: 'Space Mono',
        peso: 700,
        color: '#f43f5e',
      }).id;
      const bot = api.addNode(1, 0, 260, {
        texto: '00:00:00 · UTC · SYNC',
        filas: 12,
        columnas: 21,
        tamaño: 28,
        interlineado: 94,
        tracking: 6,
        alineación: 'centro',
        fuente: 'Courier Prime',
        peso: 700,
        color: '#fda4af',
      }).id;
      const merge = api.addNode(21, 330, 120, {
        orden: 'A sobre B',
        opacidadA: 1,
        opacidadB: 0.55,
      }).id;
      const expr = api.addNode(26, 660, 120, {
        alpha:
          '0.35 + 0.65 * step(0.18, sin(t * 6.283 + row * 0.65) * 0.5 + 0.5)',
        y: 'y + sin(t * 2.5 + col * 0.12) * 5',
      }).id;
      const bg = api.addNode(31, 990, 120, {
        colorFondo: '#100408',
        gradiente: 'Radial',
        colorSecundario: '#260812',
        textura: 'Líneas CRT',
        opacidadTextura: 0.3,
        escalaTextura: 1,
        viñeta: 0.52,
      }).id;
      const fx = api.addNode(32, 1320, 120, {
        resplandor: 0.48,
        aberraciónCromática: 3,
      }).id;
      api.connect(top, merge, 0);
      api.connect(bot, merge, 1);
      api.connect(merge, expr, 0);
      api.connect(expr, bg, 0);
      api.connect(bg, fx, 0);
      return fx;
    },
  },

  // 16. Laberinto ASCII mutante
  {
    title: 'Laberinto ASCII mutante',
    category: 'ASCII y código',
    build(api) {
      const m = api.addNode(1, 0, 0, {
        texto: '╱╲╔╗╚╝═║╋',
        filas: 22,
        columnas: 22,
        tamaño: 46,
        interlineado: 54,
        tracking: 0,
        alineación: 'centro',
        fuente: 'Space Mono',
        peso: 700,
        color: '#1b1d20',
      }).id;
      const expr = api.addNode(26, 330, 0, {
        rot: 'floor(hash(row * 13.7 + col * 7.3 + floor(t * 2.5)) * 4) * (PI / 2)',
        alpha: '0.45 + 0.55 * step(0.15, hash(row * 5.1 + col * 9.7))',
      }).id;
      const col = api.addNode(19, 660, 0, {
        modo: 'Por índice u',
        paradas: ['#1b1d20', '#0f766e', '#1b1d20'],
      }).id;
      api.connect(m, expr, 0);
      api.connect(expr, col, 0);
      return col;
    },
    bg: {
      colorFondo: '#ece8df',
      gradiente: 'Ninguno',
      textura: 'Papel prensa',
      opacidadTextura: 0.25,
      escalaTextura: 1,
      viñeta: 0.24,
    },
  },

  // 17. Diagrama de circuitos lógicos
  {
    title: 'Diagrama de circuitos lógicos',
    category: 'ASCII y código',
    build(api) {
      const m = api.addNode(1, 0, 0, {
        texto: '─│┌┐└┘├┤┬┴┼●○',
        filas: 24,
        columnas: 28,
        tamaño: 30,
        interlineado: 48,
        tracking: 4,
        alineación: 'centro',
        fuente: 'Space Mono',
        peso: 700,
        color: '#2dd4bf',
      }).id;
      const lfo = api.addNode(27, 0, 260, {
        forma: 'Seno',
        modoFrecuencia: 'Hz',
        frecuencia: 1.4,
        amplitud: 180,
        offset: 0,
      }).id;
      const wave = api.addNode(13, 330, 0, {
        objetivo: 'Escala',
        forma: 'Seno',
        amplitud: 0.28,
        frecuencia: 0.42,
        velocidad: 4.6,
        variableEje: 'row',
      }).id;
      const expr = api.addNode(26, 660, 0, {
        alpha:
          '0.2 + 0.8 * max(sin(nx * 6.283 - t * 6.2 + row * 0.55) * 0.5 + 0.5, sin(ny * 6.283 + t * 5.0 + col * 0.45) * 0.5 + 0.5)',
        y: 'y + sin(col * 0.35 + t * 5.4) * 10',
        size: 'size * (0.78 + 0.48 * (sin(nx * 5.5 - t * 6.0 + row * 0.6) * 0.5 + 0.5))',
      }).id;
      const col = api.addNode(19, 990, 0, {
        modo: 'Gradiente lineal',
        paradas: ['#0d9488', '#2dd4bf', '#fde047'],
        ángulo: 35,
      }).id;
      const bg = api.addNode(31, 1320, 0, {
        colorFondo: '#041614',
        gradiente: 'Radial',
        colorSecundario: '#082c28',
        textura: 'Líneas CRT',
        opacidadTextura: 0.22,
        escalaTextura: 1,
        viñeta: 0.45,
      }).id;
      api.connect(m, wave, 0);
      api.connect(wave, expr, 0);
      api.connect(expr, col, 0);
      api.connect(col, bg, 0);
      api.mapParam(lfo, col, 'ángulo', { amount: 1, offset: 35 });
      return bg;
    },
  },

  // 18. Coordenadas polares en rotación
  {
    title: 'Coordenadas polares en rotación',
    category: 'ASCII y código',
    build(api) {
      const rings = api.addNode(9, 0, 0, {
        anillos: [
          {
            texto: '34°36′S 58°22′W • ALT 0025M • ',
            radio: 410,
            ánguloInicio: 0,
            invertirLectura: false,
            tamaño: 24,
            peso: 700,
            tracking: 2,
          },
          {
            texto: '0.000 RAD • 1.571 RAD • 3.142 RAD • 4.712 RAD • ',
            radio: 325,
            ánguloInicio: 90,
            invertirLectura: true,
            tamaño: 20,
            peso: 600,
            tracking: 2,
          },
          {
            texto: 'N · NE · E · SE · S · SW · W · NW · ',
            radio: 235,
            ánguloInicio: 45,
            invertirLectura: false,
            tamaño: 22,
            peso: 700,
            tracking: 4,
          },
        ],
        centroX: 0.5,
        centroY: 0.5,
        rotaciónGlobal: 0,
        fuente: 'Space Mono',
        color: '#e2e8f0',
      }).id;
      const dial = api.addNode(2, 0, 260, {
        inicioGrados: 0,
        finGrados: 360,
        pasoGrados: 20,
        radio: 150,
        formato: 'radianes',
        orientación: 'tangente',
        fuente: 'Space Mono',
        tamaño: 16,
        peso: 700,
        color: '#38bdf8',
      }).id;
      const spin = api.addNode(12, 330, 260, {
        rotación: 0,
        pivote: 'Centro del lienzo',
      }).id;
      const merge = api.addNode(21, 660, 120, {
        orden: 'A sobre B',
        opacidadA: 1,
        opacidadB: 0.9,
      }).id;
      api.connect(dial, spin, 0);
      api.connect(rings, merge, 0);
      api.connect(spin, merge, 1);
      api.setKey(rings, 'rotaciónGlobal', 0, 0, 'lineal');
      api.setKey(rings, 'rotaciónGlobal', 10, 360, 'lineal');
      api.setKey(spin, 'rotación', 0, 0, 'lineal');
      api.setKey(spin, 'rotación', 10, -360, 'lineal');
      return merge;
    },
    bg: {
      colorFondo: '#0f172a',
      gradiente: 'Radial',
      colorSecundario: '#1e293b',
      textura: 'Moiré fino',
      opacidadTextura: 0.2,
      escalaTextura: 1,
      viñeta: 0.45,
    },
  },

  // 19. Estelas de paquetes de red
  {
    title: 'Estelas de paquetes de red',
    category: 'ASCII y código',
    build(api) {
      const part = api.addNode(36, 0, 0, {
        texto: '0xFF >> [OK] 200 SYN ACK ',
        cantidad: 95,
        patrón: 'Lluvia',
        ángulo: 0,
        dispersión: 18,
        velocidad: 360,
        gravedad: 0,
        vida: 4,
        semilla: 29,
        fuente: 'Space Mono',
        tamaño: 22,
        peso: 700,
        color: '#60a5fa',
      }).id;
      const echo = api.addNode(41, 330, 0, {
        copias: 6,
        pasoPx: 26,
        ángulo: 180,
        escalaPaso: -0.05,
        opacidadInicio: 0.8,
        opacidadFin: 0.08,
        colorFinal: '#1e3a8a',
      }).id;
      const bg = api.addNode(31, 660, 0, {
        colorFondo: '#050814',
        gradiente: 'Lineal',
        colorSecundario: '#0b1530',
        textura: 'Líneas CRT',
        opacidadTextura: 0.24,
        escalaTextura: 1,
        viñeta: 0.5,
      }).id;
      api.connect(part, echo, 0);
      api.connect(echo, bg, 0);
      return bg;
    },
  },

  // 20. Glifos de estado en simetría
  {
    title: 'Glifos de estado en simetría',
    category: 'ASCII y código',
    build(api) {
      const m = api.addNode(1, 0, 0, {
        texto: '▲▼◄►◆◇●○',
        filas: 12,
        columnas: 12,
        tamaño: 36,
        interlineado: 52,
        tracking: 8,
        alineación: 'centro',
        fuente: 'Space Mono',
        peso: 700,
        color: '#dc2626',
      }).id;
      const expr = api.addNode(26, 330, 0, {
        rot: 'floor((t * 3 + row * 0.25 + col * 0.25)) * (PI / 2)',
        scaleX: '0.65 + 0.55 * abs(sin(t * 4.2 + (row + col) * 0.5))',
        scaleY: '0.65 + 0.55 * abs(sin(t * 4.2 + (row + col) * 0.5))',
      }).id;
      const sym = api.addNode(14, 660, 0, {
        modo: 'Cuádruple XY',
        ejeX: 0.5,
        ejeY: 0.5,
        espejarGlifos: true,
      }).id;
      const col = api.addNode(19, 990, 0, {
        modo: 'Por fila',
        paradas: ['#171717', '#dc2626', '#171717'],
      }).id;
      api.connect(m, expr, 0);
      api.connect(expr, sym, 0);
      api.connect(sym, col, 0);
      return col;
    },
    bg: {
      colorFondo: '#f4efe6',
      gradiente: 'Ninguno',
      textura: 'Papel prensa',
      opacidadTextura: 0.22,
      escalaTextura: 1,
      viñeta: 0.2,
    },
  },

  // 21. Caleidoscopio de operadores
  {
    title: 'Caleidoscopio de operadores',
    category: 'ASCII y código',
    build(api) {
      const m = api.addNode(1, 0, 0, {
        texto: '{}[]()<>/*+=&|!?;:',
        filas: 14,
        columnas: 18,
        tamaño: 34,
        interlineado: 54,
        tracking: 4,
        alineación: 'centro',
        fuente: 'Space Mono',
        peso: 700,
        color: '#e879f9',
      }).id;
      const spin = api.addNode(12, 330, 0, {
        rotación: 0,
        pivote: 'Centro del lienzo',
      }).id;
      const kal = api.addNode(42, 660, 0, {
        sectores: 8,
        reflejarAlternos: true,
        torsión: 24,
        radioOffset: 40,
      }).id;
      const col = api.addNode(19, 990, 0, {
        modo: 'Gradiente radial',
        paradas: ['#22d3ee', '#e879f9', '#312e81'],
      }).id;
      api.connect(m, spin, 0);
      api.connect(spin, kal, 0);
      api.connect(kal, col, 0);
      api.setKey(spin, 'rotación', 0, 0, 'lineal');
      api.setKey(spin, 'rotación', 10, 180, 'lineal');
      return col;
    },
    bg: {
      colorFondo: '#0d0719',
      gradiente: 'Radial',
      colorSecundario: '#1f103d',
      textura: 'Moiré fino',
      opacidadTextura: 0.2,
      escalaTextura: 1,
      viñeta: 0.48,
    },
  },

  // 22. Constelación de símbolos Voronoi
  {
    title: 'Constelación de símbolos Voronoi',
    category: 'ASCII y código',
    build(api) {
      const field = api.addNode(4, 0, 0, {
        algoritmo: 'Simplex',
        escalaX: 2.5,
        escalaY: 2.5,
        velocidad: 1.1,
        semilla: 67,
        contraste: 1.3,
      }).id;
      const vor = api.addNode(37, 330, 0, {
        texto: 'λΣΔΩπ∞≈≠≤≥∈∀∃',
        patrón: 'Filotaxis',
        cantidad: 180,
        radio: 440,
        umbral: 0.2,
        semilla: 67,
        fuente: 'Space Mono',
        tamaño: 30,
        peso: 700,
        color: '#1e1b4b',
      }).id;
      const wave = api.addNode(13, 660, 0, {
        objetivo: 'Escala',
        forma: 'Seno',
        amplitud: 0.28,
        frecuencia: 0.04,
        velocidad: 3.4,
        variableEje: 'r',
      }).id;
      const col = api.addNode(19, 990, 0, {
        modo: 'Por campo',
        paradas: ['#1e1b4b', '#4338ca', '#b45309'],
      }).id;
      api.connect(field, vor, 0);
      api.connect(vor, wave, 0);
      api.connect(wave, col, 0);
      api.connect(field, col, 1);
      return col;
    },
    bg: {
      colorFondo: '#e6dcc8',
      gradiente: 'Radial',
      colorSecundario: '#d2c2a3',
      textura: 'Diario viejo',
      opacidadTextura: 0.32,
      escalaTextura: 1,
      viñeta: 0.32,
    },
  },

  // 23. Halftone tipográfico ASCII
  {
    title: 'Halftone tipográfico ASCII',
    category: 'ASCII y código',
    build(api) {
      const m = api.addNode(1, 0, 0, {
        texto: '@#W$9876543210?!abc;:+=-,._ ',
        filas: 26,
        columnas: 26,
        tamaño: 38,
        interlineado: 46,
        tracking: -2,
        alineación: 'centro',
        fuente: 'Space Mono',
        peso: 700,
        color: '#111111',
      }).id;
      const wave = api.addNode(13, 330, 0, {
        objetivo: 'Escala',
        forma: 'Seno',
        amplitud: 0.45,
        frecuencia: 0.28,
        velocidad: 3.2,
        variableEje: 'row',
      }).id;
      const bg = api.addNode(31, 660, 0, {
        colorFondo: '#f4efe6',
        gradiente: 'Lineal',
        colorSecundario: '#d8d0c0',
        textura: 'Papel prensa',
        opacidadTextura: 0.2,
        escalaTextura: 1,
        viñeta: 0.15,
      }).id;
      const ht = api.addNode(45, 990, 0, {
        modo: 'Líneas',
        tamañoCelda: 10,
        ángulo: 28,
        colorClaro: '#f4efe6',
        colorOscuro: '#111111',
        contraste: 1.5,
      }).id;
      api.connect(m, wave, 0);
      api.connect(wave, bg, 0);
      api.connect(bg, ht, 0);
      return ht;
    },
  },

  // 24. Matriz en vórtice y espejo
  {
    title: 'Matriz en vórtice y espejo',
    category: 'ASCII y código',
    build(api) {
      const m = api.addNode(1, 0, 0, {
        texto: 'A0 F3 C9 7E 1B 4D ',
        filas: 22,
        columnas: 22,
        tamaño: 26,
        interlineado: 44,
        tracking: 2,
        alineación: 'centro',
        fuente: 'Space Mono',
        peso: 700,
        color: '#34d399',
      }).id;
      const lfo = api.addNode(27, 0, 260, {
        forma: 'Seno',
        modoFrecuencia: 'Hz',
        frecuencia: 0.7,
        amplitud: 0.55,
        offset: 0.65,
      }).id;
      const att = api.addNode(43, 330, 0, {
        modo: 'Vórtice',
        centroX: 0.5,
        centroY: 0.5,
        radio: 420,
        fuerza: 0.75,
        rotarTangente: 55,
        escalarProximidad: 0.45,
      }).id;
      const bg = api.addNode(31, 660, 0, {
        colorFondo: '#031209',
        gradiente: 'Radial',
        colorSecundario: '#072a15',
        textura: 'Fósforo verde',
        opacidadTextura: 0.28,
        escalaTextura: 1,
        viñeta: 0.5,
      }).id;
      const tile = api.addNode(46, 990, 0, {
        modo: 'Espejo XY',
        repeticionesX: 2,
        repeticionesY: 2,
        rotación: 0,
        desfase: 0,
      }).id;
      api.connect(m, att, 0);
      api.connect(lfo, att, 1);
      api.connect(att, bg, 0);
      api.connect(bg, tile, 0);
      api.setKey(tile, 'rotación', 0, 0, 'lineal');
      api.setKey(tile, 'rotación', 10, 90, 'lineal');
      return tile;
    },
  },
];
