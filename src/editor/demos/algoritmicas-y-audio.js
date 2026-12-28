const CATEGORY = 'Algorítmicas y audio';

const add = (api, op, params = {}, x = 0, y = 0) =>
  api.addNode(op, x, y, params).id;

const link = (api, from, to, slot = 0) => api.connect(from, to, slot);

const outCanvas = (api, sourceId, x = 2100, y = 0) => {
  const out = add(
    api,
    33,
    { formato: '4:5', ancho: 1080, alto: 1350, transparente: false },
    x,
    y,
  );
  link(api, sourceId, out, 0);
  return out;
};

export const algoritmicasYAudioDemos = [
  // 1. Sintetizador Modular Tipográfico (18 nodos)
  {
    title: 'Sintetizador Modular Tipográfico',
    category: CATEGORY,
    canvas: { width: 1080, height: 1350, preset: '4:5', fps: 60, bpm: 124 },
    build(api) {
      const lfoA = add(
        api,
        27,
        {
          forma: 'Seno',
          modoFrecuencia: 'División BPM',
          división: '1/2',
          amplitud: 1,
          offset: 0.5,
        },
        0,
        -340,
      );
      const lfoB = add(
        api,
        27,
        {
          forma: 'Triángulo',
          modoFrecuencia: 'División BPM',
          división: '1/4',
          amplitud: 1,
          offset: 0.5,
          fase: 0.25,
        },
        0,
        -180,
      );
      const gate = add(
        api,
        28,
        {
          operador: '>',
          salidaVerdadera: 1,
          salidaFalsa: 0.15,
          suavizado: 0.2,
        },
        320,
        -260,
      );
      const env = add(
        api,
        47,
        {
          ataque: 0.08,
          decaimiento: 0.22,
          sostenido: 0.45,
          liberación: 0.3,
          cicloBPM: true,
          división: '1/2',
          amplitud: 1,
        },
        320,
        -100,
      );
      const shape = add(
        api,
        48,
        {
          entradaMin: 0,
          entradaMax: 1,
          salidaMin: 0.35,
          salidaMax: 1.45,
          suavizadoSubida: 0.6,
          suavizadoBajada: 0.8,
          cuantizarPasos: 0,
          modoFuera: 'Recortar',
        },
        640,
        -180,
      );
      const mat = add(
        api,
        1,
        {
          texto: 'SINTESIS ',
          filas: 22,
          columnas: 20,
          tamaño: 24,
          interlineado: 42,
          tracking: 2,
          fuente: 'Space Mono',
          peso: 700,
          color: '#34d399',
        },
        0,
        80,
      );
      const dial = add(
        api,
        2,
        {
          inicioGrados: 0,
          finGrados: 360,
          pasoGrados: 15,
          radio: 340,
          formato: 'grados',
          orientación: 'tangente',
          fuente: 'Archivo',
          tamaño: 20,
          peso: 700,
          color: '#f8fafc',
        },
        0,
        280,
      );
      const exprA = add(
        api,
        26,
        {
          x: 'x + sin(t * 2.4 + u * TAU * 3) * (18 + sig * 36)',
          y: 'y + cos(t * 1.8 + i * 0.25) * 22',
          rot: 'rot + sin(t + u * TAU) * 0.35',
          scaleX:
            'clamp(0.55 + sig * 0.55 + sin(t * 3 + u * PI) * 0.2, 0.3, 1.8)',
          scaleY: 'scaleX',
          alpha: 'clamp(0.35 + sig * 0.65, 0.2, 1)',
        },
        640,
        80,
      );
      const colA = add(
        api,
        19,
        {
          modo: 'Gradiente lineal',
          paradas: ['#0ea5e9', '#60e4cc', '#facc15'],
          ángulo: 35,
        },
        960,
        80,
      );
      const exprB = add(
        api,
        26,
        {
          scaleX: 'lerp(0.8, 1.35, abs(sin(t * 2 + u * TAU)))',
          scaleY: 'scaleX',
          rot: 'rot + t * 0.6',
        },
        640,
        280,
      );
      const colB = add(
        api,
        19,
        {
          modo: 'Por índice u',
          paradas: ['#f43f5e', '#fb923c', '#fde047'],
        },
        960,
        280,
      );
      const merge = add(
        api,
        21,
        { orden: 'A sobre B', opacidadA: 0.9, opacidadB: 0.95 },
        1280,
        180,
      );
      const bg = add(
        api,
        31,
        {
          colorFondo: '#070b14',
          gradiente: 'Radial',
          colorSecundario: '#111b33',
          textura: 'Cuadrícula',
          opacidadTextura: 0.14,
        },
        1280,
        -120,
      );
      const blend = add(api, 22, { modo: 'Pantalla', opacidadB: 1 }, 1560, 40);
      const fb = add(
        api,
        25,
        {
          decaimiento: 0.72,
          zoom: 1.008,
          rotación: 0.6,
          modoFusión: 'Añadir',
        },
        1820,
        40,
      );
      const pfx = add(
        api,
        32,
        { resplandor: 0.35, aberraciónCromática: 3 },
        2080,
        40,
      );
      const frame = add(
        api,
        49,
        {
          forma: 'Marco',
          margen: 46,
          grosorBorde: 2,
          colorMarco: '#070b14',
          colorBorde: '#60e4cc',
          marcasRegistro: true,
        },
        2320,
        40,
      );

      link(api, lfoA, gate, 0);
      link(api, lfoB, gate, 1);
      link(api, gate, env, 0);
      link(api, env, shape, 0);
      link(api, mat, exprA, 0);
      link(api, shape, exprA, 1);
      link(api, exprA, colA, 0);
      link(api, dial, exprB, 0);
      link(api, shape, exprB, 1);
      link(api, exprB, colB, 0);
      link(api, colA, merge, 0);
      link(api, colB, merge, 1);
      link(api, bg, blend, 0);
      link(api, merge, blend, 1);
      link(api, blend, fb, 0);
      link(api, fb, pfx, 0);
      link(api, pfx, frame, 0);
      return outCanvas(api, frame, 2560, 40);
    },
  },

  // 2. Compuertas Booleanas de Campo (16 nodos)
  {
    title: 'Compuertas Booleanas de Campo',
    category: CATEGORY,
    canvas: { width: 1080, height: 1350, preset: '4:5', fps: 60, bpm: 120 },
    build(api) {
      const f1 = add(
        api,
        4,
        { algoritmo: 'Simplex', escalaX: 2.8, escalaY: 2.8, velocidad: 0.45 },
        0,
        -260,
      );
      const f2 = add(
        api,
        4,
        { algoritmo: 'Anillos', escalaX: 3.4, escalaY: 3.4, velocidad: 0.65 },
        0,
        -80,
      );
      const f3 = add(
        api,
        4,
        { algoritmo: 'Voronoi', escalaX: 4.2, escalaY: 4.2, velocidad: 0.35 },
        0,
        100,
      );
      const flAnd = add(
        api,
        24,
        { operación: 'MIN (AND)', recortar01: true },
        320,
        -170,
      );
      const flXor = add(
        api,
        24,
        { operación: 'DIFF (XOR)', recortar01: true },
        620,
        -60,
      );
      const flLerp = add(
        api,
        24,
        { operación: 'LERP', peso: 0.55, recortar01: true },
        900,
        -60,
      );
      const lfo = add(
        api,
        27,
        {
          forma: 'Seno',
          modoFrecuencia: 'Hz',
          frecuencia: 0.4,
          amplitud: 0.5,
          offset: 0.5,
        },
        320,
        260,
      );
      const gA = add(
        api,
        1,
        {
          texto: 'BOOLEANO ',
          filas: 28,
          columnas: 22,
          tamaño: 22,
          interlineado: 36,
          fuente: 'Archivo',
          peso: 800,
          color: '#f8fafc',
        },
        620,
        160,
      );
      const maskA = add(
        api,
        23,
        {
          operador: 'UMBRAL >',
          umbralMin: 0.36,
          granularidad: 'Carácter',
          acciónOcultar: 'Escala 0',
        },
        1180,
        100,
      );
      const exprA = add(
        api,
        26,
        {
          size: 'lerp(12, 34, luma)',
          alpha: 'clamp(0.25 + luma * 0.9, 0.1, 1)',
        },
        1440,
        100,
      );
      const gB = add(
        api,
        1,
        {
          texto: '01·XOR·',
          filas: 20,
          columnas: 18,
          tamaño: 28,
          interlineado: 54,
          fuente: 'Space Mono',
          peso: 700,
          color: '#38bdf8',
        },
        620,
        340,
      );
      const maskB = add(
        api,
        23,
        {
          operador: 'EN RANGO',
          umbralMin: 0.18,
          umbralMax: 0.62,
          granularidad: 'Carácter',
          acciónOcultar: 'Alfa',
        },
        1180,
        300,
      );
      const bg = add(
        api,
        31,
        {
          colorFondo: '#0c2340',
          gradiente: 'Lineal',
          colorSecundario: '#123e6b',
          textura: 'Cianotipo',
          opacidadTextura: 0.18,
        },
        1440,
        -160,
      );
      const b1 = add(api, 22, { modo: 'Pantalla', opacidadB: 0.95 }, 1720, 40);
      const b2 = add(
        api,
        22,
        { modo: 'Diferencia', opacidadB: 0.8 },
        1960,
        120,
      );

      link(api, f1, flAnd, 0);
      link(api, f2, flAnd, 1);
      link(api, flAnd, flXor, 0);
      link(api, f3, flXor, 1);
      link(api, flXor, flLerp, 0);
      link(api, f2, flLerp, 1);
      api.mapParam(lfo, flLerp, 'peso', {
        amount: 0.6,
        offset: 0.2,
        mode: 'set',
      });
      link(api, gA, maskA, 0);
      link(api, flLerp, maskA, 1);
      link(api, maskA, exprA, 0);
      link(api, flLerp, exprA, 2);
      link(api, gB, maskB, 0);
      link(api, flXor, maskB, 1);
      link(api, bg, b1, 0);
      link(api, exprA, b1, 1);
      link(api, b1, b2, 0);
      link(api, maskB, b2, 1);
      return outCanvas(api, b2, 2220, 120);
    },
  },

  // 3. Resonancia de Feedback Espectral (15 nodos)
  {
    title: 'Resonancia de Feedback Espectral',
    category: CATEGORY,
    canvas: { width: 1080, height: 1350, preset: '4:5', fps: 60, bpm: 128 },
    build(api) {
      const lfoA = add(
        api,
        27,
        {
          forma: 'Seno',
          modoFrecuencia: 'División BPM',
          división: '1/2',
          amplitud: 1,
          offset: 0,
        },
        0,
        -240,
      );
      const lfoB = add(
        api,
        27,
        {
          forma: 'Coseno',
          modoFrecuencia: 'Hz',
          frecuencia: 0.35,
          amplitud: 1,
          offset: 0.5,
        },
        0,
        -80,
      );
      const shaper = add(
        api,
        48,
        {
          entradaMin: -1,
          entradaMax: 1,
          salidaMin: 0.2,
          salidaMax: 1.5,
          suavizadoSubida: 0.5,
          suavizadoBajada: 0.78,
        },
        320,
        -160,
      );
      const spA = add(
        api,
        7,
        {
          tipo: 'Arquímedes',
          vueltas: 4.5,
          radioInicio: 30,
          radioFin: 430,
          sentido: 'horario',
        },
        0,
        120,
      );
      const spB = add(
        api,
        7,
        {
          tipo: 'Áurea',
          vueltas: 3.5,
          radioInicio: 50,
          radioFin: 460,
          sentido: 'antihorario',
        },
        0,
        300,
      );
      const tA = add(
        api,
        0,
        {
          texto: 'ECO · RESONANCIA · ',
          repetir: true,
          copias: 6,
          tamaño: 24,
          peso: 700,
          fuente: 'Syne',
          color: '#22d3ee',
        },
        320,
        60,
      );
      const tB = add(
        api,
        0,
        {
          texto: 'FASE · ARMÓNICO · ',
          repetir: true,
          copias: 5,
          tamaño: 22,
          peso: 600,
          fuente: 'Archivo',
          color: '#f472b6',
        },
        320,
        240,
      );
      const onA = add(
        api,
        8,
        { inicioPorc: 0, alinearTangente: true, bucle: true },
        640,
        100,
      );
      const onB = add(
        api,
        8,
        { inicioPorc: 30, alinearTangente: true, bucle: true },
        640,
        280,
      );
      const exA = add(
        api,
        26,
        {
          rot: 'rot + sin(t * 2 + u * TAU) * 0.25',
          scaleX: 'clamp(0.6 + sig * 0.55, 0.3, 1.8)',
          scaleY: 'scaleX',
        },
        940,
        100,
      );
      const exB = add(
        api,
        26,
        {
          alpha: 'clamp(0.4 + abs(cos(t * 1.5 + u * TAU * 2)) * 0.6, 0.2, 1)',
          rot: 'rot - t * 0.4',
        },
        940,
        280,
      );
      const bg = add(
        api,
        31,
        {
          colorFondo: '#05040d',
          gradiente: 'Radial',
          colorSecundario: '#1a0b2e',
        },
        940,
        -120,
      );
      const mix = add(api, 22, { modo: 'Pantalla', opacidadB: 0.9 }, 1220, 180);
      const over = add(api, 22, { modo: 'Añadir', opacidadB: 1 }, 1480, 40);
      const fb = add(
        api,
        25,
        {
          decaimiento: 0.84,
          zoom: 1.015,
          rotación: 1.8,
          modoFusión: 'Pantalla',
        },
        1740,
        40,
      );
      const pfx = add(
        api,
        32,
        { resplandor: 0.45, aberraciónCromática: 4 },
        1980,
        40,
      );

      link(api, lfoA, shaper, 0);
      api.mapParam(lfoA, onA, 'inicioPorc', {
        amount: 50,
        offset: 0,
        mode: 'sum',
      });
      api.mapParam(lfoB, onB, 'inicioPorc', {
        amount: -70,
        offset: 0,
        mode: 'sum',
      });
      link(api, tA, onA, 0);
      link(api, spA, onA, 1);
      link(api, tB, onB, 0);
      link(api, spB, onB, 1);
      link(api, onA, exA, 0);
      link(api, shaper, exA, 1);
      link(api, onB, exB, 0);
      link(api, exA, mix, 0);
      link(api, exB, mix, 1);
      link(api, bg, over, 0);
      link(api, mix, over, 1);
      link(api, over, fb, 0);
      link(api, fb, pfx, 0);
      return outCanvas(api, pfx, 2240, 40);
    },
  },

  // 4. Secuenciador ADSR en Cuatro Pistas (22 nodos)
  {
    title: 'Secuenciador ADSR en Cuatro Pistas',
    category: CATEGORY,
    canvas: { width: 1080, height: 1350, preset: '4:5', fps: 60, bpm: 120 },
    build(api) {
      const clk = add(
        api,
        27,
        {
          forma: 'Cuadrada',
          modoFrecuencia: 'División BPM',
          división: '1/4',
          amplitud: 1,
          offset: 0,
        },
        0,
        -380,
      );
      const e1 = add(
        api,
        47,
        {
          ataque: 0.05,
          decaimiento: 0.18,
          sostenido: 0.35,
          liberación: 0.25,
          cicloBPM: true,
          división: '1/4',
          amplitud: 1,
        },
        300,
        -420,
      );
      const e2 = add(
        api,
        47,
        {
          ataque: 0.12,
          decaimiento: 0.24,
          sostenido: 0.5,
          liberación: 0.35,
          cicloBPM: true,
          división: '1/2',
          amplitud: 1,
        },
        300,
        -260,
      );
      const e3 = add(
        api,
        47,
        {
          ataque: 0.2,
          decaimiento: 0.35,
          sostenido: 0.4,
          liberación: 0.5,
          cicloBPM: true,
          división: '1',
          amplitud: 1,
        },
        300,
        -100,
      );
      const e4 = add(
        api,
        47,
        {
          ataque: 0.35,
          decaimiento: 0.4,
          sostenido: 0.6,
          liberación: 0.7,
          cicloBPM: true,
          división: '2',
          amplitud: 1,
        },
        300,
        60,
      );
      const g1 = add(
        api,
        1,
        {
          texto: 'CH1 ',
          filas: 8,
          columnas: 16,
          tamaño: 24,
          interlineado: 36,
          fuente: 'Space Mono',
          peso: 700,
          color: '#fb7185',
        },
        600,
        -360,
      );
      const x1 = add(
        api,
        26,
        {
          y: 'y - 360 + sin(t * 4 + i * 0.4) * (12 + sig * 40)',
          scaleX: 'clamp(0.4 + sig * 1.1, 0.2, 1.8)',
          scaleY: 'scaleX',
        },
        900,
        -360,
      );
      const g2 = add(
        api,
        2,
        {
          inicioGrados: 0,
          finGrados: 360,
          pasoGrados: 20,
          radio: 260,
          formato: 'numérico',
          orientación: 'radial',
          tamaño: 22,
          peso: 700,
          color: '#facc15',
        },
        600,
        -140,
      );
      const x2 = add(
        api,
        26,
        { rot: 'rot + t * 0.7 + sig * 0.6', size: 'lerp(16, 38, sig)' },
        900,
        -140,
      );
      const g3 = add(
        api,
        37,
        {
          texto: 'ADSR·',
          patrón: 'Filotaxis',
          cantidad: 95,
          radio: 380,
          tamaño: 20,
          peso: 700,
          fuente: 'Archivo',
          color: '#38bdf8',
        },
        600,
        80,
      );
      const x3 = add(
        api,
        26,
        {
          scaleX: 'lerp(0.5, 1.4, sig)',
          scaleY: 'scaleX',
          alpha: 'clamp(0.25 + sig * 0.75, 0.15, 1)',
        },
        900,
        80,
      );
      const g4 = add(
        api,
        36,
        {
          texto: 'PULSE ',
          cantidad: 70,
          patrón: 'Órbita',
          velocidad: 190,
          dispersión: 55,
          tamaño: 22,
          peso: 800,
          fuente: 'Syne',
          color: '#a78bfa',
        },
        600,
        300,
      );
      const x4 = add(
        api,
        26,
        {
          alpha: 'clamp(0.25 + sig * 0.75, 0.15, 1)',
          y: 'y + cos(t * 2 + u * TAU) * 30',
        },
        900,
        300,
      );

      const m12 = add(
        api,
        21,
        { orden: 'A sobre B', opacidadA: 0.9, opacidadB: 0.9 },
        1220,
        -240,
      );
      const m34 = add(
        api,
        21,
        { orden: 'Intercalado', opacidadA: 0.9, opacidadB: 0.9 },
        1220,
        180,
      );
      const bg = add(
        api,
        31,
        {
          colorFondo: '#0b0c12',
          gradiente: 'Radial',
          colorSecundario: '#1a1f2e',
          textura: 'Líneas CRT',
          opacidadTextura: 0.1,
        },
        1220,
        -40,
      );
      const bl1 = add(
        api,
        22,
        { modo: 'Pantalla', opacidadB: 0.95 },
        1520,
        -100,
      );
      const bl2 = add(api, 22, { modo: 'Añadir', opacidadB: 0.9 }, 1760, 40);
      const fb = add(
        api,
        25,
        { decaimiento: 0.65, zoom: 1.004, modoFusión: 'Añadir' },
        2000,
        40,
      );
      const pfx = add(
        api,
        32,
        { resplandor: 0.25, aberraciónCromática: 2 },
        2240,
        40,
      );

      link(api, clk, e1, 0);
      link(api, clk, e2, 0);
      link(api, clk, e3, 0);
      link(api, clk, e4, 0);
      link(api, g1, x1, 0);
      link(api, e1, x1, 1);
      link(api, g2, x2, 0);
      link(api, e2, x2, 1);
      link(api, g3, x3, 0);
      link(api, e3, x3, 1);
      link(api, g4, x4, 0);
      link(api, e4, x4, 1);
      link(api, x1, m12, 0);
      link(api, x2, m12, 1);
      link(api, x3, m34, 0);
      link(api, x4, m34, 1);
      link(api, bg, bl1, 0);
      link(api, m12, bl1, 1);
      link(api, bl1, bl2, 0);
      link(api, m34, bl2, 1);
      link(api, bl2, fb, 0);
      link(api, fb, pfx, 0);
      return outCanvas(api, pfx, 2480, 40);
    },
  },

  // 5. Oráculo de Lógica Ternaria (17 nodos)
  {
    title: 'Oráculo de Lógica Ternaria',
    category: CATEGORY,
    canvas: { width: 1080, height: 1350, preset: '4:5', fps: 60, bpm: 120 },
    build(api) {
      const l1 = add(
        api,
        27,
        {
          forma: 'Cuadrada',
          modoFrecuencia: 'Hz',
          frecuencia: 0.23,
          amplitud: 1,
          offset: 0,
        },
        0,
        -300,
      );
      const l2 = add(
        api,
        27,
        {
          forma: 'Pulso',
          modoFrecuencia: 'Hz',
          frecuencia: 0.37,
          amplitud: 1,
          offset: 0,
        },
        0,
        -140,
      );
      const l3 = add(
        api,
        27,
        {
          forma: 'Seno',
          modoFrecuencia: 'Hz',
          frecuencia: 0.59,
          amplitud: 1,
          offset: 0,
        },
        0,
        20,
      );
      const gateXor = add(
        api,
        28,
        {
          operador: 'XOR',
          salidaVerdadera: 1,
          salidaFalsa: 0,
          suavizado: 0.15,
        },
        300,
        -220,
      );
      const gateAnd = add(
        api,
        28,
        {
          operador: '>',
          salidaVerdadera: 1,
          salidaFalsa: 0.1,
          suavizado: 0.25,
        },
        600,
        -100,
      );
      const shaper = add(
        api,
        48,
        {
          entradaMin: 0,
          entradaMax: 1,
          salidaMin: 0,
          salidaMax: 1,
          suavizadoSubida: 0.65,
          suavizadoBajada: 0.85,
        },
        880,
        -100,
      );

      const mA = add(
        api,
        1,
        {
          texto: 'VERDADERO ',
          filas: 20,
          columnas: 16,
          tamaño: 26,
          interlineado: 48,
          fuente: 'Archivo Black',
          peso: 900,
          color: '#111111',
        },
        300,
        140,
      );
      const mutA = add(
        api,
        30,
        { operación: 'Desplazamiento César', progreso: 0.3, semilla: 12 },
        600,
        140,
      );
      const exA = add(
        api,
        26,
        {
          x: 'x + sin(t * 2 + u * TAU) * 18',
          scaleX: 'clamp(0.55 + sig * 0.75, 0.3, 1.7)',
          scaleY: 'scaleX',
        },
        900,
        140,
      );
      const colA = add(
        api,
        19,
        {
          modo: 'Gradiente lineal',
          paradas: ['#111827', '#ef4444', '#f59e0b'],
          ángulo: 90,
        },
        1180,
        140,
      );

      const mB = add(
        api,
        1,
        {
          texto: 'FALSO·01 ',
          filas: 28,
          columnas: 20,
          tamaño: 20,
          interlineado: 36,
          fuente: 'Space Mono',
          peso: 700,
          color: '#0284c7',
        },
        300,
        340,
      );
      const mutB = add(
        api,
        30,
        { operación: 'Permutación por semilla', progreso: 0.4, semilla: 77 },
        600,
        340,
      );
      const exB = add(
        api,
        26,
        {
          y: 'y + cos(t * 2.5 + i * 0.2) * 20',
          alpha: 'clamp(0.35 + (1 - sig) * 0.65, 0.15, 1)',
        },
        900,
        340,
      );

      const bg = add(
        api,
        31,
        {
          colorFondo: '#f4efe6',
          textura: 'Papel prensa',
          opacidadTextura: 0.14,
        },
        1180,
        -100,
      );
      const bl1 = add(
        api,
        22,
        { modo: 'Multiplicar', opacidadB: 0.95 },
        1480,
        40,
      );
      const bl2 = add(
        api,
        22,
        { modo: 'Diferencia', opacidadB: 0.85 },
        1740,
        160,
      );
      const fr = add(
        api,
        49,
        {
          forma: 'Marco',
          margen: 56,
          grosorBorde: 3,
          colorMarco: '#f4efe6',
          colorBorde: '#111827',
          marcasRegistro: true,
        },
        2000,
        160,
      );

      link(api, l1, gateXor, 0);
      link(api, l2, gateXor, 1);
      link(api, gateXor, gateAnd, 0);
      link(api, l3, gateAnd, 1);
      link(api, gateAnd, shaper, 0);
      link(api, mA, mutA, 0);
      link(api, shaper, mutA, 1);
      link(api, mutA, exA, 0);
      link(api, shaper, exA, 1);
      link(api, exA, colA, 0);
      link(api, mB, mutB, 0);
      link(api, gateXor, mutB, 1);
      link(api, mutB, exB, 0);
      link(api, shaper, exB, 1);
      link(api, bg, bl1, 0);
      link(api, colA, bl1, 1);
      link(api, bl1, bl2, 0);
      link(api, exB, bl2, 1);
      link(api, bl2, fr, 0);
      return outCanvas(api, fr, 2240, 160);
    },
  },

  // 6. Vórtice de Atractores Armónicos (16 nodos)
  {
    title: 'Vórtice de Atractores Armónicos',
    category: CATEGORY,
    canvas: { width: 1080, height: 1350, preset: '4:5', fps: 60, bpm: 122 },
    build(api) {
      const lfo = add(
        api,
        27,
        {
          forma: 'Triángulo',
          modoFrecuencia: 'División BPM',
          división: '1',
          amplitud: 1,
          offset: 0,
        },
        0,
        -280,
      );
      const q = add(
        api,
        48,
        {
          entradaMin: -1,
          entradaMax: 1,
          salidaMin: 0.25,
          salidaMax: 0.85,
          cuantizarPasos: 5,
          modoFuera: 'Rebotar',
        },
        300,
        -280,
      );
      const f1 = add(
        api,
        4,
        { algoritmo: 'Simplex', escalaX: 2.2, escalaY: 2.2, velocidad: 0.4 },
        0,
        -80,
      );
      const f2 = add(
        api,
        4,
        { algoritmo: 'Ondas seno', escalaX: 3.1, escalaY: 3.1, velocidad: 0.6 },
        0,
        80,
      );
      const fMix = add(
        api,
        24,
        { operación: 'SCREEN', recortar01: true },
        300,
        0,
      );

      const vor = add(
        api,
        37,
        {
          texto: 'ATRAER ',
          patrón: 'Filotaxis',
          cantidad: 160,
          radio: 420,
          tamaño: 20,
          peso: 700,
          fuente: 'Archivo',
          color: '#60e4cc',
        },
        300,
        200,
      );
      const part = add(
        api,
        36,
        {
          texto: 'VÓRTICE ',
          cantidad: 90,
          patrón: 'Órbita',
          velocidad: 170,
          dispersión: 80,
          tamaño: 18,
          peso: 600,
          fuente: 'Space Mono',
          color: '#f472b6',
        },
        300,
        380,
      );
      const att = add(
        api,
        43,
        {
          modo: 'Vórtice',
          radio: 440,
          fuerza: 0.9,
          rotarTangente: 35,
          escalarProximidad: 0.45,
        },
        620,
        200,
      );
      const echo = add(
        api,
        41,
        {
          copias: 5,
          pasoPx: 14,
          ángulo: 120,
          opacidadInicio: 0.7,
          opacidadFin: 0.1,
          colorFinal: '#38bdf8',
        },
        920,
        200,
      );
      const ex = add(
        api,
        26,
        {
          rot: 'rot + sin(t * 2 + u * TAU) * 0.4',
          scaleX: 'clamp(0.6 + sig * 0.6, 0.3, 1.8)',
          scaleY: 'scaleX',
        },
        920,
        380,
      );
      const merge = add(
        api,
        21,
        { orden: 'A sobre B', opacidadA: 0.9, opacidadB: 0.85 },
        1220,
        280,
      );
      const bg = add(
        api,
        31,
        {
          colorFondo: '#060812',
          gradiente: 'Radial',
          colorSecundario: '#131d38',
        },
        1220,
        -40,
      );
      const blend = add(api, 22, { modo: 'Pantalla', opacidadB: 1 }, 1500, 120);
      const fb = add(
        api,
        25,
        { decaimiento: 0.76, zoom: 1.01, rotación: -1.1, modoFusión: 'Añadir' },
        1760,
        120,
      );
      const pfx = add(
        api,
        32,
        { resplandor: 0.32, aberraciónCromática: 3 },
        2020,
        120,
      );

      link(api, lfo, q, 0);
      link(api, f1, fMix, 0);
      link(api, f2, fMix, 1);
      link(api, fMix, vor, 0);
      link(api, vor, att, 0);
      link(api, q, att, 1);
      link(api, att, echo, 0);
      link(api, part, ex, 0);
      link(api, q, ex, 1);
      link(api, echo, merge, 0);
      link(api, ex, merge, 1);
      link(api, bg, blend, 0);
      link(api, merge, blend, 1);
      link(api, blend, fb, 0);
      link(api, fb, pfx, 0);
      return outCanvas(api, pfx, 2260, 120);
    },
  },

  // 7. Osciloscopio de Lissajous Vivo (15 nodos)
  {
    title: 'Osciloscopio de Lissajous Vivo',
    category: CATEGORY,
    canvas: { width: 1080, height: 1350, preset: '4:5', fps: 60, bpm: 120 },
    build(api) {
      const lfo = add(
        api,
        27,
        {
          forma: 'Seno',
          modoFrecuencia: 'Hz',
          frecuencia: 0.32,
          amplitud: 1,
          offset: 0,
        },
        0,
        -260,
      );
      const liss = add(
        api,
        5,
        {
          primitiva: 'Lissajous',
          radio: 360,
          paramA: 3,
          paramB: 4,
          resolución: 512,
        },
        0,
        -40,
      );
      const warp = add(
        api,
        39,
        { modo: 'Onda', amplitud: 38, frecuencia: 0.018, velocidad: 2.2 },
        300,
        -40,
      );
      const txt = add(
        api,
        0,
        {
          texto: 'LISSAJOUS·XYZ·',
          repetir: true,
          copias: 6,
          tamaño: 22,
          peso: 700,
          fuente: 'Space Mono',
          color: '#4ade80',
        },
        300,
        -200,
      );
      const onP = add(
        api,
        8,
        { inicioPorc: 0, alinearTangente: true, bucle: true },
        600,
        -80,
      );
      const exP = add(
        api,
        26,
        {
          scaleX: 'lerp(0.65, 1.35, abs(sin(t * 2.5 + u * TAU)))',
          scaleY: 'scaleX',
        },
        880,
        -80,
      );

      const grid = add(
        api,
        1,
        {
          texto: '·+·',
          filas: 18,
          columnas: 18,
          tamaño: 18,
          interlineado: 58,
          fuente: 'Space Mono',
          peso: 600,
          color: '#22c55e',
        },
        300,
        180,
      );
      const exG = add(
        api,
        26,
        {
          x: 'x + sin(t * 2 + u * TAU * 3) * 32',
          y: 'y + cos(t * 3 + u * TAU * 2) * 32',
          alpha: 'clamp(0.2 + abs(sin(t + i * 0.15)) * 0.8, 0.15, 1)',
        },
        600,
        180,
      );
      const merge = add(
        api,
        21,
        { orden: 'A sobre B', opacidadA: 1, opacidadB: 0.55 },
        1140,
        40,
      );
      const bg = add(
        api,
        31,
        {
          colorFondo: '#041109',
          gradiente: 'Radial',
          colorSecundario: '#0b2b18',
          textura: 'Fósforo verde',
          opacidadTextura: 0.2,
        },
        1140,
        -220,
      );
      const bl = add(api, 22, { modo: 'Luz fuerte', opacidadB: 1 }, 1420, -40);
      const fb = add(
        api,
        25,
        { decaimiento: 0.78, zoom: 1.005, modoFusión: 'Añadir' },
        1680,
        -40,
      );
      const pfx = add(
        api,
        32,
        { resplandor: 0.5, aberraciónCromática: 3 },
        1920,
        -40,
      );
      const fr = add(
        api,
        49,
        {
          forma: 'Marco',
          margen: 40,
          grosorBorde: 2,
          colorMarco: '#041109',
          colorBorde: '#4ade80',
          marcasRegistro: true,
        },
        2160,
        -40,
      );

      api.mapParam(lfo, onP, 'inicioPorc', {
        amount: 65,
        offset: 0,
        mode: 'sum',
      });
      api.mapParam(lfo, warp, 'amplitud', {
        amount: 28,
        offset: 38,
        mode: 'set',
      });
      link(api, liss, warp, 0);
      link(api, txt, onP, 0);
      link(api, warp, onP, 1);
      link(api, onP, exP, 0);
      link(api, lfo, exP, 1);
      link(api, grid, exG, 0);
      link(api, exP, merge, 0);
      link(api, exG, merge, 1);
      link(api, bg, bl, 0);
      link(api, merge, bl, 1);
      link(api, bl, fb, 0);
      link(api, fb, pfx, 0);
      link(api, pfx, fr, 0);
      return outCanvas(api, fr, 2400, -40);
    },
  },

  // 8. Fusión de Ecos y Cuantización (16 nodos)
  {
    title: 'Fusión de Ecos y Cuantización',
    category: CATEGORY,
    canvas: { width: 1080, height: 1350, preset: '4:5', fps: 60, bpm: 120 },
    build(api) {
      const lfo = add(
        api,
        27,
        {
          forma: 'Sierra',
          modoFrecuencia: 'División BPM',
          división: '1/2',
          amplitud: 2,
          offset: -1,
        },
        0,
        -240,
      );
      const q = add(
        api,
        48,
        {
          entradaMin: -1,
          entradaMax: 1,
          salidaMin: 0,
          salidaMax: 1,
          cuantizarPasos: 6,
          modoFuera: 'Rebotar',
          suavizadoSubida: 0.3,
          suavizadoBajada: 0.65,
        },
        300,
        -240,
      );
      const fA = add(
        api,
        4,
        { algoritmo: 'Anillos', escalaX: 2.5, escalaY: 2.5, velocidad: 0.5 },
        0,
        200,
      );
      const fB = add(
        api,
        4,
        { algoritmo: 'FBM', escalaX: 3.5, escalaY: 3.5, velocidad: 0.3 },
        0,
        360,
      );
      const fOp = add(
        api,
        24,
        { operación: 'MULTIPLY', recortar01: true },
        300,
        280,
      );

      const gA = add(
        api,
        0,
        {
          texto: 'PASO CUÁNTICO',
          unidad: 'Palabra',
          tamaño: 96,
          peso: 900,
          fuente: 'Archivo Black',
          color: '#111111',
        },
        300,
        -40,
      );
      const stag = add(
        api,
        44,
        {
          progreso: 0.5,
          ventana: 0.4,
          curva: 'Elástica',
          orden: 'Índice',
          desplazamientoY: 70,
          escalaInicial: 0.3,
          rotaciónInicial: 18,
        },
        600,
        -40,
      );
      const echo = add(
        api,
        41,
        {
          copias: 7,
          pasoPx: 22,
          ángulo: 135,
          escalaPaso: -0.05,
          opacidadInicio: 0.8,
          opacidadFin: 0.1,
          colorFinal: '#2563eb',
        },
        900,
        -40,
      );
      const expr = add(
        api,
        26,
        {
          x: 'x + sin(t * 2 + i * 0.5) * 14',
          y: 'y + cos(t * 1.6 + u * TAU) * 18',
        },
        1180,
        -40,
      );

      const bgA = add(
        api,
        31,
        {
          colorFondo: '#f4efe6',
          textura: 'Papel prensa',
          opacidadTextura: 0.08,
        },
        1310,
        -160,
      );
      const preHt = add(api, 22, { modo: 'Normal', opacidadB: 1 }, 1380, -40);
      const ht = add(
        api,
        45,
        {
          modo: 'Puntos',
          tamañoCelda: 10,
          ángulo: 28,
          colorClaro: '#f4efe6',
          colorOscuro: '#111827',
          contraste: 1.35,
        },
        1500,
        -40,
      );
      const gB = add(
        api,
        1,
        {
          texto: '012345 ',
          filas: 20,
          columnas: 16,
          tamaño: 24,
          interlineado: 48,
          fuente: 'Space Mono',
          peso: 700,
          color: '#ef4444',
        },
        600,
        240,
      );
      const mask = add(
        api,
        23,
        {
          operador: 'UMBRAL >',
          umbralMin: 0.32,
          granularidad: 'Carácter',
          acciónOcultar: 'Alfa',
        },
        900,
        240,
      );
      const bl = add(
        api,
        22,
        { modo: 'Diferencia', opacidadB: 0.72 },
        1760,
        80,
      );
      const fr = add(
        api,
        49,
        {
          forma: 'Marco',
          margen: 50,
          grosorBorde: 2,
          colorMarco: '#f4efe6',
          colorBorde: '#111827',
          marcasRegistro: true,
        },
        2020,
        80,
      );
      const pfx = add(api, 32, { aberraciónCromática: 2 }, 2260, 80);

      api.mapParam(q, stag, 'progreso', { amount: 1, offset: 0, mode: 'set' });
      link(api, lfo, q, 0);
      link(api, fA, fOp, 0);
      link(api, fB, fOp, 1);
      link(api, gA, stag, 0);
      link(api, stag, echo, 0);
      link(api, echo, expr, 0);
      link(api, q, expr, 1);
      link(api, bgA, preHt, 0);
      link(api, expr, preHt, 1);
      link(api, preHt, ht, 0);
      link(api, gB, mask, 0);
      link(api, fOp, mask, 1);
      link(api, ht, bl, 0);
      link(api, mask, bl, 1);
      link(api, bl, fr, 0);
      link(api, fr, pfx, 0);
      return outCanvas(api, pfx, 2500, 80);
    },
  },

  // 9. Arquitectura de Campos en Cascada (19 nodos)
  {
    title: 'Arquitectura de Campos en Cascada',
    category: CATEGORY,
    canvas: { width: 1080, height: 1350, preset: '4:5', fps: 60, bpm: 120 },
    build(api) {
      const f1 = add(
        api,
        4,
        { algoritmo: 'Simplex', escalaX: 2.2, escalaY: 2.2, velocidad: 0.4 },
        0,
        -320,
      );
      const f2 = add(
        api,
        4,
        { algoritmo: 'FBM', escalaX: 3.1, escalaY: 3.1, velocidad: 0.3 },
        0,
        -160,
      );
      const f3 = add(
        api,
        4,
        {
          algoritmo: 'Ondas seno',
          escalaX: 4.5,
          escalaY: 4.5,
          velocidad: 0.55,
        },
        0,
        0,
      );
      const f4 = add(
        api,
        4,
        {
          algoritmo: 'Bandas con grietas',
          escalaX: 2.8,
          escalaY: 2.8,
          velocidad: 0.35,
        },
        0,
        160,
      );

      const opAdd = add(
        api,
        24,
        { operación: 'ADD', recortar01: true },
        300,
        -240,
      );
      const opMul = add(
        api,
        24,
        { operación: 'MULTIPLY', recortar01: true },
        300,
        80,
      );
      const opSub = add(
        api,
        24,
        { operación: 'SUB', recortar01: true },
        600,
        -80,
      );
      const opMax = add(
        api,
        24,
        { operación: 'MAX (OR)', recortar01: true },
        900,
        -80,
      );

      const matA = add(
        api,
        1,
        {
          texto: 'CAMPO ',
          filas: 28,
          columnas: 24,
          tamaño: 20,
          interlineado: 34,
          fuente: 'Archivo',
          peso: 700,
          color: '#e2e8f0',
        },
        600,
        200,
      );
      const disp = add(
        api,
        16,
        {
          fuerzaX: 52,
          fuerzaY: 52,
          modoVector: 'Curl',
          rotarPorCampo: 0.4,
          escalarPorCampo: 0.35,
        },
        1180,
        120,
      );
      const expr = add(
        api,
        26,
        {
          size: 'lerp(12, 34, luma)',
          alpha: 'clamp(0.2 + luma * 0.85, 0.1, 1)',
        },
        1440,
        120,
      );
      const col = add(
        api,
        19,
        { modo: 'Por campo', paradas: ['#0ea5e9', '#a855f7', '#f43f5e'] },
        1700,
        120,
      );

      const matB = add(
        api,
        1,
        {
          texto: '▓▒░ ',
          filas: 22,
          columnas: 18,
          tamaño: 26,
          interlineado: 48,
          fuente: 'Space Mono',
          peso: 700,
          color: '#38bdf8',
        },
        600,
        380,
      );
      const mask = add(
        api,
        23,
        {
          operador: 'UMBRAL <',
          umbralMin: 0.48,
          granularidad: 'Carácter',
          acciónOcultar: 'Escala 0',
        },
        1180,
        340,
      );

      const bg = add(
        api,
        31,
        {
          colorFondo: '#090914',
          gradiente: 'Radial',
          colorSecundario: '#191430',
        },
        1440,
        -160,
      );
      const b1 = add(api, 22, { modo: 'Pantalla', opacidadB: 0.95 }, 1960, 0);
      const b2 = add(api, 22, { modo: 'Añadir', opacidadB: 0.55 }, 2200, 120);
      const pfx = add(api, 32, { resplandor: 0.25 }, 2440, 120);

      link(api, f1, opAdd, 0);
      link(api, f2, opAdd, 1);
      link(api, f3, opMul, 0);
      link(api, f4, opMul, 1);
      link(api, opAdd, opSub, 0);
      link(api, opMul, opSub, 1);
      link(api, opSub, opMax, 0);
      link(api, f2, opMax, 1);
      link(api, matA, disp, 0);
      link(api, opMax, disp, 1);
      link(api, disp, expr, 0);
      link(api, opMax, expr, 2);
      link(api, expr, col, 0);
      link(api, opMax, col, 1);
      link(api, matB, mask, 0);
      link(api, opSub, mask, 1);
      link(api, bg, b1, 0);
      link(api, col, b1, 1);
      link(api, b1, b2, 0);
      link(api, mask, b2, 1);
      link(api, b2, pfx, 0);
      return outCanvas(api, pfx, 2680, 120);
    },
  },

  // 10. Caleidoscopio de Mutación César (16 nodos)
  {
    title: 'Caleidoscopio de Mutación César',
    category: CATEGORY,
    canvas: { width: 1080, height: 1350, preset: '4:5', fps: 60, bpm: 120 },
    build(api) {
      const l1 = add(
        api,
        27,
        {
          forma: 'Seno',
          modoFrecuencia: 'División BPM',
          división: '1',
          amplitud: 1,
          offset: 0.5,
        },
        0,
        -280,
      );
      const l2 = add(
        api,
        27,
        {
          forma: 'Triángulo',
          modoFrecuencia: 'Hz',
          frecuencia: 0.25,
          amplitud: 1,
          offset: 0.5,
        },
        0,
        -120,
      );
      const gate = add(
        api,
        28,
        {
          operador: '>=',
          salidaVerdadera: 0.85,
          salidaFalsa: 0.2,
          suavizado: 0.35,
        },
        300,
        -200,
      );
      const rings = add(
        api,
        9,
        {
          centroX: 0.5,
          centroY: 0.5,
          rotaciónGlobal: 0,
          fuente: 'Archivo Black',
          color: '#facc15',
        },
        0,
        120,
      );
      const mutA = add(
        api,
        30,
        { operación: 'Desplazamiento César', progreso: 0.5, semilla: 21 },
        320,
        120,
      );
      const kale = add(
        api,
        42,
        { sectores: 6, reflejarAlternos: true, torsión: 18, radioOffset: 24 },
        620,
        120,
      );

      const dial = add(
        api,
        2,
        {
          inicioGrados: 0,
          finGrados: 360,
          pasoGrados: 18,
          radio: 390,
          formato: 'alfabético',
          orientación: 'tangente',
          tamaño: 24,
          peso: 800,
          color: '#22d3ee',
        },
        0,
        320,
      );
      const mutB = add(
        api,
        30,
        { operación: 'Permutación por semilla', progreso: 0.4, semilla: 99 },
        320,
        320,
      );
      const ex = add(
        api,
        26,
        {
          rot: 'rot + t * 0.45',
          scaleX: 'clamp(0.75 + sig * 0.45, 0.4, 1.6)',
          scaleY: 'scaleX',
        },
        620,
        320,
      );

      const merge = add(
        api,
        21,
        { orden: 'A sobre B', opacidadA: 0.9, opacidadB: 0.9 },
        920,
        220,
      );
      const bg = add(
        api,
        31,
        {
          colorFondo: '#090710',
          gradiente: 'Radial',
          colorSecundario: '#26143b',
        },
        920,
        -60,
      );
      const bl = add(api, 22, { modo: 'Pantalla', opacidadB: 1 }, 1220, 80);
      const tile = add(
        api,
        46,
        {
          modo: 'Caleidoscopio',
          repeticionesX: 3,
          repeticionesY: 3,
          rotación: 12,
          desfase: 0.08,
        },
        1480,
        80,
      );
      const fb = add(
        api,
        25,
        { decaimiento: 0.72, zoom: 1.006, rotación: 0.7, modoFusión: 'Añadir' },
        1740,
        80,
      );
      const pfx = add(
        api,
        32,
        { resplandor: 0.3, aberraciónCromática: 3 },
        2000,
        80,
      );

      api.mapParam(l2, rings, 'rotaciónGlobal', {
        amount: 180,
        offset: 0,
        mode: 'sum',
      });
      api.mapParam(l1, tile, 'rotación', {
        amount: 25,
        offset: 0,
        mode: 'sum',
      });
      link(api, l1, gate, 0);
      link(api, l2, gate, 1);
      link(api, rings, mutA, 0);
      link(api, gate, mutA, 1);
      link(api, mutA, kale, 0);
      link(api, dial, mutB, 0);
      link(api, l2, mutB, 1);
      link(api, mutB, ex, 0);
      link(api, gate, ex, 1);
      link(api, kale, merge, 0);
      link(api, ex, merge, 1);
      link(api, bg, bl, 0);
      link(api, merge, bl, 1);
      link(api, bl, tile, 0);
      link(api, tile, fb, 0);
      link(api, fb, pfx, 0);
      return outCanvas(api, pfx, 2260, 80);
    },
  },

  // 11. Modulación Audio-Reactiva Híbrida (18 nodos)
  {
    title: 'Modulación Audio-Reactiva Híbrida',
    category: CATEGORY,
    canvas: { width: 1080, height: 1350, preset: '4:5', fps: 60, bpm: 126 },
    build(api) {
      const micLo = add(
        api,
        29,
        { fuente: 'Micrófono Graves', ganancia: 1.6, suavizado: 0.65 },
        0,
        -360,
      );
      const micMid = add(
        api,
        29,
        { fuente: 'Medios', ganancia: 1.4, suavizado: 0.6 },
        0,
        -220,
      );
      const micHi = add(
        api,
        29,
        { fuente: 'Agudos', ganancia: 1.8, suavizado: 0.55 },
        0,
        -80,
      );
      const lfo = add(
        api,
        27,
        {
          forma: 'Seno',
          modoFrecuencia: 'División BPM',
          división: '1/2',
          amplitud: 1,
          offset: 0.5,
        },
        0,
        80,
      );
      const gate = add(
        api,
        28,
        {
          operador: 'OR',
          salidaVerdadera: 1,
          salidaFalsa: 0.25,
          suavizado: 0.2,
        },
        300,
        -140,
      );
      const env = add(
        api,
        47,
        {
          ataque: 0.06,
          decaimiento: 0.2,
          sostenido: 0.5,
          liberación: 0.3,
          cicloBPM: true,
          división: '1/2',
          amplitud: 1,
        },
        600,
        -140,
      );
      const shaper = add(
        api,
        48,
        {
          entradaMin: 0,
          entradaMax: 1,
          salidaMin: 0.4,
          salidaMax: 1.6,
          suavizadoSubida: 0.55,
          suavizadoBajada: 0.8,
        },
        880,
        -140,
      );

      const title = add(
        api,
        0,
        {
          texto: 'ESPECTRO VIVO',
          unidad: 'Carácter',
          tamaño: 108,
          peso: 900,
          fuente: 'Archivo Black',
          color: '#f8fafc',
        },
        300,
        140,
      );
      const exT = add(
        api,
        26,
        {
          y: 'y + sin(t * 4 + i * 0.55) * (16 + sig * 44)',
          scaleY: 'clamp(0.5 + sig * 0.9, 0.3, 2.2)',
        },
        900,
        140,
      );
      const vor = add(
        api,
        37,
        {
          texto: 'HZ ',
          patrón: 'Halton',
          cantidad: 110,
          radio: 430,
          tamaño: 18,
          peso: 700,
          fuente: 'Space Mono',
          color: '#22d3ee',
        },
        300,
        320,
      );
      const exV = add(
        api,
        26,
        { rot: 'rot + t * 0.7', alpha: 'clamp(0.25 + sig * 0.65, 0.15, 1)' },
        900,
        320,
      );
      const part = add(
        api,
        36,
        {
          texto: '•',
          cantidad: 85,
          patrón: 'Explosión',
          velocidad: 220,
          tamaño: 24,
          peso: 700,
          color: '#f43f5e',
        },
        600,
        460,
      );

      const m1 = add(
        api,
        21,
        { orden: 'A sobre B', opacidadA: 1, opacidadB: 0.75 },
        1180,
        220,
      );
      const m2 = add(
        api,
        21,
        { orden: 'A sobre B', opacidadA: 1, opacidadB: 0.75 },
        1440,
        260,
      );
      const bg = add(
        api,
        31,
        {
          colorFondo: '#060711',
          gradiente: 'Radial',
          colorSecundario: '#1a1130',
        },
        1440,
        -60,
      );
      const bl = add(api, 22, { modo: 'Pantalla', opacidadB: 1 }, 1720, 80);
      const pfx = add(
        api,
        32,
        { resplandor: 0.35, aberraciónCromática: 3 },
        1980,
        80,
      );

      api.mapParam(micMid, title, 'tamaño', {
        amount: 26,
        offset: 104,
        mode: 'set',
      });
      api.mapParam(micHi, part, 'velocidad', {
        amount: 120,
        offset: 220,
        mode: 'set',
      });
      link(api, micLo, gate, 0);
      link(api, lfo, gate, 1);
      link(api, gate, env, 0);
      link(api, env, shaper, 0);
      link(api, title, exT, 0);
      link(api, shaper, exT, 1);
      link(api, vor, exV, 0);
      link(api, shaper, exV, 1);
      link(api, exT, m1, 0);
      link(api, exV, m1, 1);
      link(api, m1, m2, 0);
      link(api, part, m2, 1);
      link(api, bg, bl, 0);
      link(api, m2, bl, 1);
      link(api, bl, pfx, 0);
      return outCanvas(api, pfx, 2240, 80);
    },
  },

  // 12. Partitura de Envolventes Polimétricas (20 nodos)
  {
    title: 'Partitura de Envolventes Polimétricas',
    category: CATEGORY,
    canvas: { width: 1080, height: 1350, preset: '4:5', fps: 60, bpm: 120 },
    build(api) {
      const eA = add(
        api,
        47,
        {
          ataque: 0.08,
          decaimiento: 0.2,
          sostenido: 0.4,
          liberación: 0.25,
          cicloBPM: true,
          división: '1/4',
          amplitud: 1,
        },
        0,
        -280,
      );
      const eB = add(
        api,
        47,
        {
          ataque: 0.14,
          decaimiento: 0.3,
          sostenido: 0.5,
          liberación: 0.4,
          cicloBPM: true,
          división: '1/2',
          amplitud: 1,
        },
        0,
        -100,
      );
      const eC = add(
        api,
        47,
        {
          ataque: 0.25,
          decaimiento: 0.35,
          sostenido: 0.45,
          liberación: 0.55,
          cicloBPM: true,
          división: '1',
          amplitud: 1,
        },
        0,
        80,
      );
      const sA = add(
        api,
        48,
        {
          entradaMin: 0,
          entradaMax: 1,
          salidaMin: 0.1,
          salidaMax: 0.9,
          suavizadoSubida: 0.6,
          suavizadoBajada: 0.7,
        },
        300,
        -280,
      );
      const sB = add(
        api,
        48,
        {
          entradaMin: 0,
          entradaMax: 1,
          salidaMin: 0.15,
          salidaMax: 0.95,
          suavizadoSubida: 0.6,
          suavizadoBajada: 0.7,
        },
        300,
        -100,
      );
      const sC = add(
        api,
        48,
        {
          entradaMin: 0,
          entradaMax: 1,
          salidaMin: 0.1,
          salidaMax: 0.85,
          suavizadoSubida: 0.6,
          suavizadoBajada: 0.7,
        },
        300,
        80,
      );

      const tA = add(
        api,
        0,
        {
          texto: 'COMPÁS 1/4 · POLIMETRÍA ·',
          tamaño: 46,
          peso: 800,
          fuente: 'Archivo',
          color: '#111111',
        },
        300,
        -440,
      );
      const stA = add(
        api,
        44,
        {
          progreso: 0.5,
          ventana: 0.45,
          curva: 'Suave',
          orden: 'Índice',
          desplazamientoY: 50,
          escalaInicial: 0.35,
        },
        600,
        -340,
      );
      const wA = add(
        api,
        13,
        {
          objetivo: 'Posición Y',
          forma: 'Seno',
          amplitud: 24,
          frecuencia: 0.3,
          velocidad: 3,
        },
        900,
        -340,
      );

      const tB = add(
        api,
        0,
        {
          texto: 'COMPÁS 1/2 · ENVOLVENTE ·',
          tamaño: 46,
          peso: 800,
          fuente: 'Syne',
          color: '#2563eb',
        },
        300,
        240,
      );
      const trB = add(api, 12, { ty: -180 }, 600, 240);
      const stB = add(
        api,
        44,
        {
          progreso: 0.5,
          ventana: 0.45,
          curva: 'Elástica',
          orden: 'Centro',
          desplazamientoY: -45,
          escalaInicial: 0.4,
        },
        900,
        240,
      );

      const tC = add(
        api,
        0,
        {
          texto: 'COMPÁS 1/1 · ATAQUE ·',
          tamaño: 46,
          peso: 800,
          fuente: 'Space Mono',
          color: '#ef4444',
        },
        300,
        420,
      );
      const trC = add(api, 12, { ty: 180 }, 600, 420);
      const exC = add(
        api,
        26,
        {
          scaleX: 'clamp(0.45 + sig * 0.9, 0.25, 1.8)',
          scaleY: 'scaleX',
          rot: 'rot + sin(t * 2 + u * TAU) * 0.2',
        },
        900,
        420,
      );

      const m1 = add(
        api,
        21,
        { orden: 'A sobre B', opacidadA: 1, opacidadB: 1 },
        1200,
        -80,
      );
      const m2 = add(
        api,
        21,
        { orden: 'A sobre B', opacidadA: 1, opacidadB: 1 },
        1460,
        100,
      );
      const bg = add(
        api,
        31,
        {
          colorFondo: '#f4efe6',
          textura: 'Papel algodón',
          opacidadTextura: 0.1,
        },
        1460,
        -140,
      );
      const preHt = add(api, 22, { modo: 'Normal', opacidadB: 1 }, 1600, 100);
      const ht = add(
        api,
        45,
        {
          modo: 'Líneas',
          tamañoCelda: 8,
          ángulo: 12,
          colorClaro: '#f4efe6',
          colorOscuro: '#111827',
          contraste: 1.3,
        },
        1780,
        100,
      );
      const bl = add(
        api,
        22,
        { modo: 'Multiplicar', opacidadB: 0.9 },
        2040,
        100,
      );

      api.mapParam(sA, stA, 'progreso', { amount: 1, offset: 0, mode: 'set' });
      api.mapParam(sB, stB, 'progreso', { amount: 1, offset: 0, mode: 'set' });
      link(api, eA, sA, 0);
      link(api, eB, sB, 0);
      link(api, eC, sC, 0);
      link(api, tA, stA, 0);
      link(api, stA, wA, 0);
      link(api, tB, trB, 0);
      link(api, trB, stB, 0);
      link(api, tC, trC, 0);
      link(api, trC, exC, 0);
      link(api, sC, exC, 1);
      link(api, wA, m1, 0);
      link(api, stB, m1, 1);
      link(api, m1, m2, 0);
      link(api, exC, m2, 1);
      link(api, bg, preHt, 0);
      link(api, m2, preHt, 1);
      link(api, preHt, ht, 0);
      link(api, ht, bl, 0);
      link(api, m2, bl, 1);
      return outCanvas(api, bl, 2300, 100);
    },
  },

  // 13. Mosaico Diferencial de Dos Campos (15 nodos)
  {
    title: 'Mosaico Diferencial de Dos Campos',
    category: CATEGORY,
    canvas: { width: 1080, height: 1350, preset: '4:5', fps: 60, bpm: 120 },
    build(api) {
      const fA = add(
        api,
        4,
        { algoritmo: 'Voronoi', escalaX: 3.4, escalaY: 3.4, velocidad: 0.45 },
        0,
        -220,
      );
      const fB = add(
        api,
        4,
        { algoritmo: 'Anillos', escalaX: 4.0, escalaY: 4.0, velocidad: 0.55 },
        0,
        -40,
      );
      const fDiff = add(
        api,
        24,
        { operación: 'DIFF (XOR)', recortar01: true },
        300,
        -130,
      );
      const lfo = add(
        api,
        27,
        {
          forma: 'Seno',
          modoFrecuencia: 'Hz',
          frecuencia: 0.3,
          amplitud: 0.25,
          offset: 0.45,
        },
        300,
        80,
      );

      const cont = add(
        api,
        10,
        {
          umbral: 0.45,
          modo: 'Isolíneas',
          niveles: 5,
          simplificación: 2,
          iteracionesSuavizado: 2,
        },
        600,
        -160,
      );
      const ras = add(
        api,
        38,
        {
          colorRelleno: '#0f172a',
          colorTrazo: '#60e4cc',
          grosorTrazo: 3,
          rellenar: false,
          cerrar: true,
        },
        900,
        -160,
      );

      const mat = add(
        api,
        1,
        {
          texto: 'DIFF ',
          filas: 24,
          columnas: 20,
          tamaño: 22,
          interlineado: 40,
          fuente: 'Space Mono',
          peso: 700,
          color: '#facc15',
        },
        300,
        260,
      );
      const mask = add(
        api,
        23,
        {
          operador: 'UMBRAL >',
          umbralMin: 0.35,
          granularidad: 'Carácter',
          acciónOcultar: 'Alfa',
        },
        600,
        260,
      );
      const ex = add(
        api,
        26,
        {
          rot: 'rot + sin(t * 2 + u * TAU) * 0.4',
          scaleX: 'lerp(0.6, 1.4, luma)',
          scaleY: 'scaleX',
        },
        900,
        260,
      );

      const bg = add(
        api,
        31,
        {
          colorFondo: '#0b1020',
          gradiente: 'Lineal',
          colorSecundario: '#17203d',
        },
        1180,
        -240,
      );
      const b1 = add(
        api,
        22,
        { modo: 'Pantalla', opacidadB: 0.95 },
        1440,
        -120,
      );
      const b2 = add(api, 22, { modo: 'Exclusión', opacidadB: 0.85 }, 1700, 40);
      const tile = add(
        api,
        46,
        { modo: 'Espejo XY', repeticionesX: 2, repeticionesY: 2, rotación: 0 },
        1960,
        40,
      );
      const pfx = add(
        api,
        32,
        { resplandor: 0.25, aberraciónCromática: 2 },
        2200,
        40,
      );

      api.mapParam(lfo, cont, 'umbral', { amount: 1, offset: 0, mode: 'set' });
      link(api, fA, fDiff, 0);
      link(api, fB, fDiff, 1);
      link(api, fDiff, cont, 0);
      link(api, cont, ras, 0);
      link(api, mat, mask, 0);
      link(api, fDiff, mask, 1);
      link(api, mask, ex, 0);
      link(api, fDiff, ex, 2);
      link(api, bg, b1, 0);
      link(api, ras, b1, 1);
      link(api, b1, b2, 0);
      link(api, ex, b2, 1);
      link(api, b2, tile, 0);
      link(api, tile, pfx, 0);
      return outCanvas(api, pfx, 2440, 40);
    },
  },

  // 14. Alquimia de Espirales y Lógica (17 nodos)
  {
    title: 'Alquimia de Espirales y Lógica',
    category: CATEGORY,
    canvas: { width: 1080, height: 1350, preset: '4:5', fps: 60, bpm: 120 },
    build(api) {
      const lfo = add(
        api,
        27,
        {
          forma: 'Seno',
          modoFrecuencia: 'División BPM',
          división: '2',
          amplitud: 0.5,
          offset: 0.5,
        },
        0,
        -280,
      );
      const shaper = add(
        api,
        48,
        {
          entradaMin: 0,
          entradaMax: 1,
          salidaMin: 0,
          salidaMax: 1,
          suavizadoSubida: 0.65,
          suavizadoBajada: 0.65,
        },
        300,
        -280,
      );
      const gate = add(
        api,
        28,
        {
          operador: '>=',
          salidaVerdadera: 1,
          salidaFalsa: 0.2,
          suavizado: 0.2,
        },
        600,
        -280,
      );

      const sp1 = add(
        api,
        7,
        { tipo: 'Arquímedes', vueltas: 4, radioInicio: 20, radioFin: 420 },
        0,
        -40,
      );
      const sp2 = add(
        api,
        7,
        { tipo: 'Logarítmica', vueltas: 3.5, radioInicio: 25, radioFin: 460 },
        0,
        140,
      );
      const morph = add(
        api,
        40,
        { progreso: 0.5, cerrar: false, muestras: 320 },
        300,
        40,
      );

      const txt = add(
        api,
        0,
        {
          texto: 'ALQUIMIA · ESPIRAL · ',
          repetir: true,
          copias: 7,
          tamaño: 24,
          peso: 700,
          fuente: 'Cormorant Garamond',
          color: '#fde68a',
        },
        300,
        -140,
      );
      const onP = add(
        api,
        8,
        { inicioPorc: 0, alinearTangente: true, bucle: true },
        600,
        40,
      );
      const ex = add(
        api,
        26,
        {
          scaleX: 'clamp(0.65 + sin(t * 2 + u * TAU) * 0.35, 0.35, 1.5)',
          scaleY: 'scaleX',
          rot: 'rot + sig * 0.25',
        },
        900,
        40,
      );

      const dial = add(
        api,
        2,
        {
          inicioGrados: 0,
          finGrados: 360,
          pasoGrados: 30,
          radio: 320,
          formato: 'radianes',
          orientación: 'horizontal',
          tamaño: 20,
          peso: 600,
          color: '#a78bfa',
        },
        300,
        280,
      );
      const exD = add(
        api,
        26,
        { alpha: 'clamp(0.2 + sig * 0.8, 0.15, 1)', rot: 'rot - t * 0.35' },
        900,
        280,
      );

      const merge = add(
        api,
        21,
        { orden: 'A sobre B', opacidadA: 0.95, opacidadB: 0.85 },
        1180,
        160,
      );
      const bg = add(
        api,
        31,
        {
          colorFondo: '#0e0a1a',
          gradiente: 'Radial',
          colorSecundario: '#21183c',
        },
        1180,
        -120,
      );
      const bl = add(api, 22, { modo: 'Pantalla', opacidadB: 1 }, 1460, 20);
      const fb = add(
        api,
        25,
        { decaimiento: 0.78, zoom: 1.008, rotación: 0.8, modoFusión: 'Añadir' },
        1720,
        20,
      );
      const pfx = add(
        api,
        32,
        { resplandor: 0.4, aberraciónCromática: 2 },
        1960,
        20,
      );

      api.mapParam(shaper, morph, 'progreso', {
        amount: 1,
        offset: 0,
        mode: 'set',
      });
      api.mapParam(lfo, onP, 'inicioPorc', {
        amount: 80,
        offset: 0,
        mode: 'sum',
      });
      link(api, lfo, shaper, 0);
      link(api, shaper, gate, 0);
      link(api, sp1, morph, 0);
      link(api, sp2, morph, 1);
      link(api, txt, onP, 0);
      link(api, morph, onP, 1);
      link(api, onP, ex, 0);
      link(api, gate, ex, 1);
      link(api, dial, exD, 0);
      link(api, gate, exD, 1);
      link(api, ex, merge, 0);
      link(api, exD, merge, 1);
      link(api, bg, bl, 0);
      link(api, merge, bl, 1);
      link(api, bl, fb, 0);
      link(api, fb, pfx, 0);
      return outCanvas(api, pfx, 2200, 20);
    },
  },

  // 15. Sintetizador de Trama Halftone (16 nodos)
  {
    title: 'Sintetizador de Trama Halftone',
    category: CATEGORY,
    canvas: { width: 1080, height: 1350, preset: '4:5', fps: 60, bpm: 120 },
    build(api) {
      const f1 = add(
        api,
        4,
        { algoritmo: 'Anillos', escalaX: 2.4, escalaY: 2.4, velocidad: 0.4 },
        0,
        -260,
      );
      const f2 = add(
        api,
        4,
        { algoritmo: 'Simplex', escalaX: 3.2, escalaY: 3.2, velocidad: 0.5 },
        0,
        -80,
      );
      const fMul = add(
        api,
        24,
        { operación: 'MULTIPLY', recortar01: true },
        300,
        -170,
      );
      const env = add(
        api,
        47,
        {
          ataque: 0.1,
          decaimiento: 0.25,
          sostenido: 0.45,
          liberación: 0.35,
          cicloBPM: true,
          división: '1/2',
          amplitud: 1,
        },
        300,
        20,
      );

      const mA = add(
        api,
        1,
        {
          texto: 'TRAMA ',
          filas: 18,
          columnas: 14,
          tamaño: 32,
          interlineado: 52,
          fuente: 'Archivo Black',
          peso: 900,
          color: '#111111',
        },
        300,
        200,
      );
      const dispA = add(
        api,
        16,
        {
          fuerzaX: 36,
          fuerzaY: 36,
          modoVector: 'Gradiente',
          escalarPorCampo: 0.45,
        },
        600,
        200,
      );
      const exA = add(
        api,
        26,
        { scaleX: 'clamp(0.6 + sig * 0.65, 0.3, 1.8)', scaleY: 'scaleX' },
        880,
        200,
      );
      const rasA = add(
        api,
        31,
        { colorFondo: '#f6f1e7', textura: 'Ninguna', opacidadTextura: 0 },
        1040,
        100,
      );
      const preA = add(api, 22, { modo: 'Normal', opacidadB: 1 }, 1080, 200);
      const htA = add(
        api,
        45,
        {
          modo: 'Puntos',
          tamañoCelda: 12,
          ángulo: 30,
          colorClaro: '#f6f1e7',
          colorOscuro: '#1e3a8a',
          contraste: 1.3,
        },
        1240,
        200,
      );

      const mB = add(
        api,
        37,
        {
          texto: 'RISO ',
          patrón: 'Filotaxis',
          cantidad: 110,
          radio: 380,
          tamaño: 24,
          peso: 800,
          fuente: 'Syne',
          color: '#111111',
        },
        300,
        380,
      );
      const exB = add(
        api,
        26,
        { rot: 'rot + t * 0.5', y: 'y + sin(t * 2 + u * TAU) * 24' },
        880,
        380,
      );
      const preB = add(api, 22, { modo: 'Normal', opacidadB: 1 }, 1080, 380);
      const htB = add(
        api,
        45,
        {
          modo: 'Trama cruzada',
          tamañoCelda: 14,
          ángulo: -15,
          colorClaro: '#f6f1e7',
          colorOscuro: '#dc2626',
          contraste: 1.25,
        },
        1240,
        380,
      );

      const bg = add(
        api,
        31,
        { colorFondo: '#f6f1e7', textura: 'Risografía', opacidadTextura: 0.16 },
        1240,
        -40,
      );
      const bl1 = add(
        api,
        22,
        { modo: 'Multiplicar', opacidadB: 0.9 },
        1520,
        80,
      );
      const bl2 = add(
        api,
        22,
        { modo: 'Multiplicar', opacidadB: 0.85 },
        1780,
        200,
      );
      const fr = add(
        api,
        49,
        {
          forma: 'Marco',
          margen: 54,
          grosorBorde: 2,
          colorMarco: '#f6f1e7',
          colorBorde: '#1e3a8a',
          marcasRegistro: true,
        },
        2040,
        200,
      );

      link(api, f1, fMul, 0);
      link(api, f2, fMul, 1);
      link(api, mA, dispA, 0);
      link(api, fMul, dispA, 1);
      link(api, dispA, exA, 0);
      link(api, env, exA, 1);
      link(api, rasA, preA, 0);
      link(api, exA, preA, 1);
      link(api, preA, htA, 0);
      link(api, fMul, mB, 0);
      link(api, mB, exB, 0);
      link(api, env, exB, 1);
      link(api, rasA, preB, 0);
      link(api, exB, preB, 1);
      link(api, preB, htB, 0);
      link(api, bg, bl1, 0);
      link(api, htA, bl1, 1);
      link(api, bl1, bl2, 0);
      link(api, htB, bl2, 1);
      link(api, bl2, fr, 0);
      return outCanvas(api, fr, 2300, 200);
    },
  },

  // 16. Interferencia de Ondas Estacionarias (18 nodos)
  {
    title: 'Interferencia de Ondas Estacionarias',
    category: CATEGORY,
    canvas: { width: 1080, height: 1350, preset: '4:5', fps: 60, bpm: 120 },
    build(api) {
      const f1 = add(
        api,
        4,
        { algoritmo: 'Ondas seno', escalaX: 4.5, escalaY: 2.2, velocidad: 0.5 },
        0,
        -280,
      );
      const f2 = add(
        api,
        4,
        { algoritmo: 'Anillos', escalaX: 4.2, escalaY: 4.2, velocidad: 0.65 },
        0,
        -100,
      );
      const f3 = add(
        api,
        4,
        {
          algoritmo: 'Ondas seno',
          escalaX: 2.5,
          escalaY: 5.0,
          velocidad: 0.45,
          semilla: 99,
        },
        0,
        80,
      );
      const opA = add(
        api,
        24,
        { operación: 'ADD', recortar01: true },
        300,
        -190,
      );
      const opB = add(
        api,
        24,
        { operación: 'DIFF (XOR)', recortar01: true },
        600,
        -60,
      );
      const lfo = add(
        api,
        27,
        {
          forma: 'Seno',
          modoFrecuencia: 'Hz',
          frecuencia: 0.4,
          amplitud: 1,
          offset: 0,
        },
        300,
        120,
      );

      const mA = add(
        api,
        1,
        {
          texto: '═╬═',
          filas: 28,
          columnas: 24,
          tamaño: 20,
          interlineado: 36,
          fuente: 'Space Mono',
          peso: 700,
          color: '#38bdf8',
        },
        600,
        180,
      );
      const dA = add(
        api,
        16,
        {
          fuerzaX: 30,
          fuerzaY: 30,
          modoVector: 'Escalar',
          escalarPorCampo: 0.4,
        },
        900,
        180,
      );
      const exA = add(
        api,
        26,
        {
          y: 'y + sin(t * 3 + x * 0.015) * 18',
          alpha: 'clamp(0.25 + luma * 0.85, 0.1, 1)',
        },
        1180,
        180,
      );

      const mB = add(
        api,
        1,
        {
          texto: 'ONDA ',
          filas: 24,
          columnas: 20,
          tamaño: 22,
          interlineado: 42,
          fuente: 'Archivo',
          peso: 700,
          color: '#f472b6',
        },
        600,
        360,
      );
      const dB = add(
        api,
        16,
        { fuerzaX: -32, fuerzaY: 28, modoVector: 'Curl', rotarPorCampo: 0.4 },
        900,
        360,
      );
      const exB = add(
        api,
        26,
        { x: 'x + cos(t * 2.6 + y * 0.012) * 18', rot: 'rot + sig * 0.25' },
        1180,
        360,
      );

      const bg = add(
        api,
        31,
        {
          colorFondo: '#070a14',
          gradiente: 'Lineal',
          colorSecundario: '#111629',
        },
        1180,
        -100,
      );
      const b1 = add(api, 22, { modo: 'Pantalla', opacidadB: 0.95 }, 1460, 40);
      const b2 = add(
        api,
        22,
        { modo: 'Diferencia', opacidadB: 0.9 },
        1720,
        160,
      );
      const pfx = add(
        api,
        32,
        { resplandor: 0.28, aberraciónCromática: 2 },
        1980,
        160,
      );
      const fr = add(
        api,
        49,
        {
          forma: 'Marco',
          margen: 44,
          grosorBorde: 2,
          colorMarco: '#070a14',
          colorBorde: '#38bdf8',
          marcasRegistro: true,
        },
        2220,
        160,
      );

      link(api, f1, opA, 0);
      link(api, f2, opA, 1);
      link(api, opA, opB, 0);
      link(api, f3, opB, 1);
      link(api, mA, dA, 0);
      link(api, opB, dA, 1);
      link(api, dA, exA, 0);
      link(api, lfo, exA, 1);
      link(api, opB, exA, 2);
      link(api, mB, dB, 0);
      link(api, opA, dB, 1);
      link(api, dB, exB, 0);
      link(api, lfo, exB, 1);
      link(api, bg, b1, 0);
      link(api, exA, b1, 1);
      link(api, b1, b2, 0);
      link(api, exB, b2, 1);
      link(api, b2, pfx, 0);
      link(api, pfx, fr, 0);
      return outCanvas(api, fr, 2460, 160);
    },
  },

  // 17. Reloj Algorítmico de Bucle (19 nodos)
  {
    title: 'Reloj Algorítmico de Bucle',
    category: CATEGORY,
    canvas: { width: 1080, height: 1350, preset: '4:5', fps: 60, bpm: 120 },
    build(api) {
      const l1 = add(
        api,
        27,
        {
          forma: 'Sierra',
          modoFrecuencia: 'Hz',
          frecuencia: 0.2,
          amplitud: 1,
          offset: 0,
        },
        0,
        -340,
      );
      const wrap = add(
        api,
        48,
        {
          entradaMin: 0,
          entradaMax: 1,
          salidaMin: 0,
          salidaMax: 360,
          modoFuera: 'Envolver',
          suavizadoSubida: 0.2,
          suavizadoBajada: 0.2,
        },
        300,
        -340,
      );
      const env = add(
        api,
        47,
        {
          ataque: 0.04,
          decaimiento: 0.22,
          sostenido: 0.35,
          liberación: 0.25,
          cicloBPM: true,
          división: '1/4',
          amplitud: 1,
        },
        300,
        -180,
      );
      const l2 = add(
        api,
        27,
        {
          forma: 'Cuadrada',
          modoFrecuencia: 'División BPM',
          división: '1/2',
          amplitud: 1,
          offset: 0,
        },
        0,
        -180,
      );
      const gate = add(
        api,
        28,
        {
          operador: '>',
          salidaVerdadera: 1,
          salidaFalsa: 0.25,
          suavizado: 0.25,
        },
        600,
        -180,
      );

      const d1 = add(
        api,
        2,
        {
          inicioGrados: 0,
          finGrados: 360,
          pasoGrados: 15,
          radio: 410,
          formato: 'grados',
          orientación: 'tangente',
          tamaño: 18,
          peso: 700,
          color: '#e2e8f0',
        },
        300,
        40,
      );
      const tr1 = add(api, 12, { rotación: 0 }, 600, 40);
      const d2 = add(
        api,
        2,
        {
          inicioGrados: 0,
          finGrados: 360,
          pasoGrados: 30,
          radio: 310,
          formato: 'numérico',
          orientación: 'radial',
          tamaño: 24,
          peso: 800,
          color: '#60e4cc',
        },
        300,
        200,
      );
      const tr2 = add(api, 12, { rotación: 0 }, 600, 200);
      const ex2 = add(api, 26, { size: 'lerp(18, 32, sig)' }, 900, 200);
      const d3 = add(
        api,
        2,
        {
          inicioGrados: 0,
          finGrados: 360,
          pasoGrados: 45,
          radio: 205,
          formato: 'radianes',
          orientación: 'horizontal',
          tamaño: 18,
          peso: 600,
          color: '#facc15',
        },
        300,
        360,
      );
      const ex3 = add(
        api,
        26,
        { alpha: 'clamp(0.25 + sig * 0.75, 0.2, 1)', rot: 'rot - t * 0.8' },
        900,
        360,
      );

      const core = add(
        api,
        0,
        {
          texto: 'LOOP·60',
          tamaño: 54,
          peso: 900,
          fuente: 'Space Mono',
          color: '#f43f5e',
        },
        300,
        500,
      );
      const mut = add(
        api,
        30,
        { operación: 'Desplazamiento César', progreso: 0.2, semilla: 8 },
        600,
        500,
      );

      const m1 = add(
        api,
        21,
        { orden: 'A sobre B', opacidadA: 0.9, opacidadB: 1 },
        1180,
        120,
      );
      const m2 = add(
        api,
        21,
        { orden: 'A sobre B', opacidadA: 1, opacidadB: 0.9 },
        1420,
        260,
      );
      const bg = add(
        api,
        31,
        {
          colorFondo: '#090b10',
          gradiente: 'Radial',
          colorSecundario: '#151925',
        },
        1420,
        -60,
      );
      const bl = add(api, 22, { modo: 'Pantalla', opacidadB: 1 }, 1680, 100);
      const fb = add(
        api,
        25,
        {
          decaimiento: 0.65,
          zoom: 1.003,
          rotación: 0.35,
          modoFusión: 'Añadir',
        },
        1920,
        100,
      );

      api.mapParam(wrap, tr1, 'rotación', {
        amount: 1,
        offset: 0,
        mode: 'set',
      });
      api.mapParam(wrap, tr2, 'rotación', {
        amount: -0.5,
        offset: 0,
        mode: 'set',
      });
      link(api, l1, wrap, 0);
      link(api, l2, gate, 0);
      link(api, env, gate, 1);
      link(api, d1, tr1, 0);
      link(api, d2, tr2, 0);
      link(api, tr2, ex2, 0);
      link(api, env, ex2, 1);
      link(api, d3, ex3, 0);
      link(api, gate, ex3, 1);
      link(api, core, mut, 0);
      link(api, env, mut, 1);
      link(api, tr1, m1, 0);
      link(api, ex2, m1, 1);
      link(api, m1, m2, 0);
      link(api, ex3, m2, 1);
      link(api, bg, bl, 0);
      link(api, m2, bl, 1);
      link(api, bl, fb, 0);
      return outCanvas(api, fb, 2160, 100);
    },
  },

  // 18. Ecosistema de Partículas y Lógica (17 nodos)
  {
    title: 'Ecosistema de Partículas y Lógica',
    category: CATEGORY,
    canvas: { width: 1080, height: 1350, preset: '4:5', fps: 60, bpm: 124 },
    build(api) {
      const rms = add(
        api,
        29,
        { fuente: 'RMS', ganancia: 1.5, suavizado: 0.7 },
        0,
        -280,
      );
      const lfo = add(
        api,
        27,
        {
          forma: 'Seno',
          modoFrecuencia: 'División BPM',
          división: '1/2',
          amplitud: 1,
          offset: 0.5,
        },
        0,
        -140,
      );
      const gate = add(
        api,
        28,
        {
          operador: 'OR',
          salidaVerdadera: 1,
          salidaFalsa: 0.25,
          suavizado: 0.25,
        },
        300,
        -210,
      );
      const env = add(
        api,
        47,
        {
          ataque: 0.08,
          decaimiento: 0.25,
          sostenido: 0.45,
          liberación: 0.4,
          cicloBPM: true,
          división: '1/2',
          amplitud: 1,
        },
        600,
        -210,
      );

      const f1 = add(
        api,
        4,
        { algoritmo: 'Simplex', escalaX: 2.5, escalaY: 2.5, velocidad: 0.5 },
        0,
        60,
      );
      const f2 = add(
        api,
        4,
        { algoritmo: 'Voronoi', escalaX: 3.5, escalaY: 3.5, velocidad: 0.4 },
        0,
        220,
      );
      const fOp = add(
        api,
        24,
        { operación: 'LERP', peso: 0.5, recortar01: true },
        300,
        140,
      );

      const pA = add(
        api,
        36,
        {
          texto: 'FLUJO ',
          cantidad: 90,
          patrón: 'Fuente',
          velocidad: 240,
          gravedad: 120,
          dispersión: 85,
          tamaño: 22,
          peso: 700,
          color: '#38bdf8',
        },
        600,
        60,
      );
      const pB = add(
        api,
        36,
        {
          texto: 'ÓRBITA ',
          cantidad: 80,
          patrón: 'Órbita',
          velocidad: 160,
          dispersión: 60,
          tamaño: 20,
          peso: 700,
          color: '#f472b6',
        },
        600,
        240,
      );
      const att = add(
        api,
        43,
        { modo: 'Atraer', radio: 380, fuerza: 0.75, rotarTangente: 28 },
        900,
        60,
      );
      const echo = add(
        api,
        41,
        {
          copias: 4,
          pasoPx: 14,
          ángulo: 90,
          opacidadInicio: 0.65,
          opacidadFin: 0.08,
          colorFinal: '#a78bfa',
        },
        1180,
        60,
      );
      const exB = add(
        api,
        26,
        {
          alpha: 'clamp(0.3 + sig * 0.7, 0.15, 1)',
          scaleX: 'clamp(0.6 + sig * 0.6, 0.35, 1.6)',
          scaleY: 'scaleX',
        },
        900,
        240,
      );
      const merge = add(
        api,
        21,
        { orden: 'A sobre B', opacidadA: 0.9, opacidadB: 0.85 },
        1440,
        150,
      );

      const bg = add(
        api,
        31,
        {
          colorFondo: '#050814',
          gradiente: 'Radial',
          colorSecundario: '#111b36',
        },
        1440,
        -120,
      );
      const bl = add(api, 22, { modo: 'Pantalla', opacidadB: 1 }, 1700, 20);
      const fb = add(
        api,
        25,
        { decaimiento: 0.78, zoom: 1.007, rotación: 0.9, modoFusión: 'Añadir' },
        1960,
        20,
      );

      link(api, rms, gate, 0);
      link(api, lfo, gate, 1);
      link(api, gate, env, 0);
      link(api, f1, fOp, 0);
      link(api, f2, fOp, 1);
      link(api, env, pA, 0);
      link(api, fOp, pA, 1);
      link(api, env, pB, 0);
      link(api, fOp, pB, 1);
      link(api, pA, att, 0);
      link(api, env, att, 1);
      link(api, att, echo, 0);
      link(api, pB, exB, 0);
      link(api, env, exB, 1);
      link(api, echo, merge, 0);
      link(api, exB, merge, 1);
      link(api, bg, bl, 0);
      link(api, merge, bl, 1);
      link(api, bl, fb, 0);
      return outCanvas(api, fb, 2200, 20);
    },
  },

  // 19. Estudio de Curvatura Paramétrica (16 nodos)
  {
    title: 'Estudio de Curvatura Paramétrica',
    category: CATEGORY,
    canvas: { width: 1080, height: 1350, preset: '4:5', fps: 60, bpm: 120 },
    build(api) {
      const lfo = add(
        api,
        27,
        {
          forma: 'Seno',
          modoFrecuencia: 'División BPM',
          división: '2',
          amplitud: 0.5,
          offset: 0.5,
        },
        0,
        -260,
      );
      const f = add(
        api,
        4,
        { algoritmo: 'FBM', escalaX: 2.5, escalaY: 2.5, velocidad: 0.45 },
        0,
        -80,
      );
      const bz = add(
        api,
        6,
        { cerrada: true, suavizado: 0.85, tensión: 0.55 },
        0,
        100,
      );
      const star = add(
        api,
        5,
        { primitiva: 'Estrella', radio: 360, lados: 7 },
        0,
        280,
      );
      const morph = add(
        api,
        40,
        { progreso: 0.5, cerrar: true, muestras: 360 },
        300,
        190,
      );
      const warp = add(
        api,
        39,
        { modo: 'Campo', amplitud: 48, frecuencia: 0.02, velocidad: 1.5 },
        600,
        190,
      );

      const txt = add(
        api,
        0,
        {
          texto: 'CURVATURA · BÉZIER · ',
          repetir: true,
          copias: 6,
          tamaño: 24,
          peso: 700,
          fuente: 'Archivo',
          color: '#facc15',
        },
        600,
        20,
      );
      const onP = add(
        api,
        8,
        {
          inicioPorc: 0,
          alinearTangente: true,
          escalaPorCurvatura: 0.45,
          bucle: true,
        },
        900,
        100,
      );
      const ex = add(
        api,
        26,
        { scaleX: 'clamp(0.6 + sig * 0.65, 0.35, 1.7)', scaleY: 'scaleX' },
        1180,
        100,
      );

      const mat = add(
        api,
        1,
        {
          texto: '·+·',
          filas: 26,
          columnas: 22,
          tamaño: 18,
          interlineado: 38,
          fuente: 'Space Mono',
          peso: 600,
          color: '#38bdf8',
        },
        600,
        360,
      );
      const mask = add(
        api,
        23,
        {
          operador: 'UMBRAL >',
          umbralMin: 0.42,
          granularidad: 'Carácter',
          acciónOcultar: 'Alfa',
        },
        900,
        360,
      );

      const bg = add(
        api,
        31,
        {
          colorFondo: '#0a0f1c',
          gradiente: 'Radial',
          colorSecundario: '#15223d',
        },
        1180,
        -140,
      );
      const b1 = add(api, 22, { modo: 'Pantalla', opacidadB: 0.9 }, 1460, 0);
      const b2 = add(
        api,
        22,
        { modo: 'Sobreexponer', opacidadB: 0.95 },
        1720,
        120,
      );
      const pfx = add(
        api,
        32,
        { resplandor: 0.3, aberraciónCromática: 2 },
        1980,
        120,
      );

      api.mapParam(lfo, morph, 'progreso', {
        amount: 1,
        offset: 0,
        mode: 'set',
      });
      api.mapParam(lfo, onP, 'inicioPorc', {
        amount: 100,
        offset: 0,
        mode: 'sum',
      });
      link(api, bz, morph, 0);
      link(api, star, morph, 1);
      link(api, morph, warp, 0);
      link(api, f, warp, 1);
      link(api, txt, onP, 0);
      link(api, warp, onP, 1);
      link(api, onP, ex, 0);
      link(api, lfo, ex, 1);
      link(api, mat, mask, 0);
      link(api, f, mask, 1);
      link(api, bg, b1, 0);
      link(api, mask, b1, 1);
      link(api, b1, b2, 0);
      link(api, ex, b2, 1);
      link(api, b2, pfx, 0);
      return outCanvas(api, pfx, 2240, 120);
    },
  },

  // 20. Matriz de Palabras en Fase (18 nodos)
  {
    title: 'Matriz de Palabras en Fase',
    category: CATEGORY,
    canvas: { width: 1080, height: 1350, preset: '4:5', fps: 60, bpm: 120 },
    build(api) {
      const l1 = add(
        api,
        27,
        {
          forma: 'Seno',
          modoFrecuencia: 'División BPM',
          división: '1/2',
          amplitud: 1,
          offset: 0,
        },
        0,
        -280,
      );
      const l2 = add(
        api,
        27,
        {
          forma: 'Coseno',
          modoFrecuencia: 'División BPM',
          división: '1/4',
          amplitud: 1,
          offset: 0,
        },
        0,
        -140,
      );
      const gate = add(
        api,
        28,
        {
          operador: 'XOR',
          salidaVerdadera: 1,
          salidaFalsa: 0.15,
          suavizado: 0.25,
        },
        300,
        -210,
      );
      const q = add(
        api,
        48,
        {
          entradaMin: 0,
          entradaMax: 1,
          salidaMin: 0,
          salidaMax: 1,
          cuantizarPasos: 4,
          suavizadoSubida: 0.5,
          suavizadoBajada: 0.7,
        },
        600,
        -210,
      );

      const mA = add(
        api,
        1,
        {
          texto: 'RITMO FORMA ',
          filas: 20,
          columnas: 12,
          tamaño: 24,
          interlineado: 48,
          fuente: 'Archivo',
          peso: 800,
          color: '#111827',
        },
        300,
        40,
      );
      const wA = add(
        api,
        13,
        {
          objetivo: 'Posición X',
          forma: 'Seno',
          amplitud: 32,
          frecuencia: 0.25,
          velocidad: 2.2,
        },
        600,
        40,
      );
      const exA = add(
        api,
        26,
        {
          scaleX: 'lerp(0.65, 1.35, sig)',
          scaleY: 'scaleX',
          rot: 'rot + sin(t * 2 + i * 0.15) * 0.2',
        },
        900,
        40,
      );

      const mB = add(
        api,
        1,
        {
          texto: 'FASE SEÑAL ',
          filas: 18,
          columnas: 12,
          tamaño: 26,
          interlineado: 52,
          fuente: 'Space Mono',
          peso: 700,
          color: '#2563eb',
        },
        300,
        240,
      );
      const wB = add(
        api,
        13,
        {
          objetivo: 'Posición Y',
          forma: 'Triángulo',
          amplitud: 26,
          frecuencia: 0.3,
          velocidad: 2.8,
        },
        600,
        240,
      );
      const exB = add(
        api,
        26,
        { alpha: 'clamp(0.3 + abs(cos(t * 2 + u * TAU)) * 0.7, 0.2, 1)' },
        900,
        240,
      );

      const hd = add(
        api,
        0,
        {
          texto: 'FASE',
          tamaño: 190,
          peso: 900,
          fuente: 'Archivo Black',
          color: '#dc2626',
        },
        600,
        420,
      );
      const exH = add(
        api,
        26,
        {
          y: 'y + sin(t * 3 + i * 0.6) * 28',
          rot: 'rot + cos(t * 2 + i * 0.4) * 0.15',
        },
        900,
        420,
      );

      const m1 = add(
        api,
        21,
        { orden: 'Intercalado', opacidadA: 0.9, opacidadB: 0.85 },
        1180,
        140,
      );
      const m2 = add(
        api,
        21,
        { orden: 'A sobre B', opacidadA: 0.95, opacidadB: 0.9 },
        1440,
        260,
      );
      const bg = add(
        api,
        31,
        {
          colorFondo: '#f4f0e8',
          textura: 'Papel prensa',
          opacidadTextura: 0.15,
        },
        1440,
        -60,
      );
      const bl = add(
        api,
        22,
        { modo: 'Multiplicar', opacidadB: 0.95 },
        1700,
        100,
      );
      const pfx = add(api, 32, { aberraciónCromática: 2 }, 1960, 100);

      link(api, l1, gate, 0);
      link(api, l2, gate, 1);
      link(api, gate, q, 0);
      link(api, mA, wA, 0);
      link(api, wA, exA, 0);
      link(api, q, exA, 1);
      link(api, mB, wB, 0);
      link(api, wB, exB, 0);
      link(api, q, exB, 1);
      link(api, hd, exH, 0);
      link(api, q, exH, 1);
      link(api, exA, m1, 0);
      link(api, exB, m1, 1);
      link(api, exH, m2, 0);
      link(api, m1, m2, 1);
      link(api, bg, bl, 0);
      link(api, m2, bl, 1);
      link(api, bl, pfx, 0);
      return outCanvas(api, pfx, 2200, 100);
    },
  },

  // 21. Cámara de Eco y Simetría (15 nodos)
  {
    title: 'Cámara de Eco y Simetría',
    category: CATEGORY,
    canvas: { width: 1080, height: 1350, preset: '4:5', fps: 60, bpm: 120 },
    build(api) {
      const f1 = add(
        api,
        4,
        { algoritmo: 'Voronoi', escalaX: 3.0, escalaY: 3.0, velocidad: 0.45 },
        0,
        -240,
      );
      const f2 = add(
        api,
        4,
        { algoritmo: 'Anillos', escalaX: 3.2, escalaY: 3.2, velocidad: 0.6 },
        0,
        -80,
      );
      const fLerp = add(
        api,
        24,
        { operación: 'LERP', peso: 0.5, recortar01: true },
        300,
        -160,
      );
      const lfo = add(
        api,
        27,
        {
          forma: 'Seno',
          modoFrecuencia: 'Hz',
          frecuencia: 0.35,
          amplitud: 1,
          offset: 0.5,
        },
        300,
        20,
      );

      const vor = add(
        api,
        37,
        {
          texto: 'SIMETRÍA ',
          patrón: 'Hexagonal',
          cantidad: 95,
          radio: 340,
          tamaño: 24,
          peso: 800,
          fuente: 'Syne',
          color: '#60e4cc',
        },
        300,
        200,
      );
      const sym = add(
        api,
        14,
        { modo: 'Radial', segmentos: 6, espejarGlifos: true },
        600,
        200,
      );
      const echo = add(
        api,
        41,
        {
          copias: 5,
          pasoPx: 16,
          ángulo: 45,
          opacidadInicio: 0.75,
          opacidadFin: 0.1,
          colorFinal: '#a855f7',
        },
        900,
        200,
      );
      const ex = add(
        api,
        26,
        {
          rot: 'rot + t * 0.4',
          scaleX: 'clamp(0.55 + sig * 0.6, 0.3, 1.6)',
          scaleY: 'scaleX',
        },
        1180,
        200,
      );
      const col = add(
        api,
        19,
        { modo: 'Por campo', paradas: ['#22d3ee', '#a855f7', '#fb7185'] },
        1440,
        200,
      );

      const bg = add(
        api,
        31,
        {
          colorFondo: '#070511',
          gradiente: 'Radial',
          colorSecundario: '#1a1030',
        },
        1440,
        -60,
      );
      const bl = add(api, 22, { modo: 'Pantalla', opacidadB: 1 }, 1700, 80);
      const fb = add(
        api,
        25,
        {
          decaimiento: 0.82,
          zoom: 0.985,
          rotación: -2.2,
          modoFusión: 'Añadir',
        },
        1960,
        80,
      );
      const pfx = add(
        api,
        32,
        { resplandor: 0.35, aberraciónCromática: 3 },
        2200,
        80,
      );

      api.mapParam(lfo, fLerp, 'peso', {
        amount: 0.8,
        offset: 0.1,
        mode: 'set',
      });
      api.mapParam(lfo, sym, 'ánguloBase', {
        amount: 120,
        offset: 0,
        mode: 'sum',
      });
      link(api, f1, fLerp, 0);
      link(api, f2, fLerp, 1);
      link(api, fLerp, vor, 0);
      link(api, vor, sym, 0);
      link(api, sym, echo, 0);
      link(api, echo, ex, 0);
      link(api, lfo, ex, 1);
      link(api, ex, col, 0);
      link(api, fLerp, col, 1);
      link(api, bg, bl, 0);
      link(api, col, bl, 1);
      link(api, bl, fb, 0);
      link(api, fb, pfx, 0);
      return outCanvas(api, pfx, 2440, 80);
    },
  },

  // 22. Motor de Decisión Tipográfica (21 nodos)
  {
    title: 'Motor de Decisión Tipográfica',
    category: CATEGORY,
    canvas: { width: 1080, height: 1350, preset: '4:5', fps: 60, bpm: 120 },
    build(api) {
      const l1 = add(
        api,
        27,
        {
          forma: 'Seno',
          modoFrecuencia: 'Hz',
          frecuencia: 0.25,
          amplitud: 1,
          offset: 0,
        },
        0,
        -400,
      );
      const l2 = add(
        api,
        27,
        {
          forma: 'Triángulo',
          modoFrecuencia: 'Hz',
          frecuencia: 0.41,
          amplitud: 1,
          offset: 0,
        },
        0,
        -260,
      );
      const l3 = add(
        api,
        27,
        {
          forma: 'Sierra',
          modoFrecuencia: 'Hz',
          frecuencia: 0.33,
          amplitud: 1,
          offset: 0,
        },
        0,
        -120,
      );
      const l4 = add(
        api,
        27,
        {
          forma: 'Coseno',
          modoFrecuencia: 'Hz',
          frecuencia: 0.52,
          amplitud: 1,
          offset: 0,
        },
        0,
        20,
      );
      const g1 = add(
        api,
        28,
        { operador: '>', salidaVerdadera: 1, salidaFalsa: 0, suavizado: 0.15 },
        300,
        -330,
      );
      const g2 = add(
        api,
        28,
        { operador: '<', salidaVerdadera: 1, salidaFalsa: 0, suavizado: 0.15 },
        300,
        -50,
      );
      const gM = add(
        api,
        28,
        {
          operador: 'AND',
          salidaVerdadera: 1,
          salidaFalsa: 0.2,
          suavizado: 0.25,
        },
        600,
        -190,
      );
      const env = add(
        api,
        47,
        {
          ataque: 0.08,
          decaimiento: 0.22,
          sostenido: 0.45,
          liberación: 0.35,
          cicloBPM: true,
          división: '1/2',
          amplitud: 1,
        },
        900,
        -190,
      );

      const tA = add(
        api,
        0,
        {
          texto: 'DECISIÓN BINARIA',
          unidad: 'Carácter',
          tamaño: 82,
          peso: 900,
          fuente: 'Archivo Black',
          color: '#f8fafc',
        },
        300,
        180,
      );
      const mut = add(
        api,
        30,
        { operación: 'Revelado progresivo', progreso: 0.65, semilla: 5 },
        600,
        180,
      );
      const cl = add(
        api,
        15,
        { copias: 5, distribución: 'Lineal', dx: 0, dy: 82, dOpacidad: -0.14 },
        900,
        180,
      );
      const exA = add(
        api,
        26,
        {
          size: 'lerp(42, 86, sig)',
          alpha: 'clamp(0.25 + sig * 0.75, 0.15, 1)',
          x: 'x + sin(t * 2 + i * 0.25) * 16',
        },
        1180,
        180,
      );

      const mat = add(
        api,
        1,
        {
          texto: 'IF/ELSE ',
          filas: 26,
          columnas: 18,
          tamaño: 18,
          interlineado: 38,
          fuente: 'Space Mono',
          peso: 600,
          color: '#38bdf8',
        },
        600,
        380,
      );
      const exB = add(
        api,
        26,
        { alpha: 'clamp(0.15 + (1 - sig) * 0.55, 0.1, 0.8)' },
        1180,
        380,
      );

      const bg = add(
        api,
        31,
        {
          colorFondo: '#0b0e17',
          gradiente: 'Lineal',
          colorSecundario: '#171f33',
        },
        1180,
        -80,
      );
      const b1 = add(api, 22, { modo: 'Pantalla', opacidadB: 0.9 }, 1460, 80);
      const b2 = add(api, 22, { modo: 'Añadir', opacidadB: 0.95 }, 1720, 200);
      const fr = add(
        api,
        49,
        {
          forma: 'Marco',
          margen: 48,
          grosorBorde: 2,
          colorMarco: '#0b0e17',
          colorBorde: '#facc15',
          marcasRegistro: true,
        },
        1980,
        200,
      );

      link(api, l1, g1, 0);
      link(api, l2, g1, 1);
      link(api, l3, g2, 0);
      link(api, l4, g2, 1);
      link(api, g1, gM, 0);
      link(api, g2, gM, 1);
      link(api, gM, env, 0);
      link(api, tA, mut, 0);
      link(api, env, mut, 1);
      link(api, mut, cl, 0);
      link(api, cl, exA, 0);
      link(api, env, exA, 1);
      link(api, mat, exB, 0);
      link(api, gM, exB, 1);
      link(api, bg, b1, 0);
      link(api, exB, b1, 1);
      link(api, b1, b2, 0);
      link(api, exA, b2, 1);
      link(api, b2, fr, 0);
      return outCanvas(api, fr, 2220, 200);
    },
  },

  // 23. Espectro de Frecuencias Dobles (19 nodos)
  {
    title: 'Espectro de Frecuencias Dobles',
    category: CATEGORY,
    canvas: { width: 1080, height: 1350, preset: '4:5', fps: 60, bpm: 128 },
    build(api) {
      const lLo = add(
        api,
        27,
        {
          forma: 'Seno',
          modoFrecuencia: 'División BPM',
          división: '1',
          amplitud: 1,
          offset: 0.5,
        },
        0,
        -280,
      );
      const lHi = add(
        api,
        27,
        {
          forma: 'Sierra',
          modoFrecuencia: 'División BPM',
          división: '1/4',
          amplitud: 1,
          offset: 0.5,
        },
        0,
        -120,
      );
      const env = add(
        api,
        47,
        {
          ataque: 0.06,
          decaimiento: 0.22,
          sostenido: 0.4,
          liberación: 0.3,
          cicloBPM: true,
          división: '1/2',
          amplitud: 1,
        },
        300,
        -200,
      );
      const shaper = add(
        api,
        48,
        {
          entradaMin: 0,
          entradaMax: 1,
          salidaMin: 0.2,
          salidaMax: 1.5,
          suavizadoSubida: 0.5,
          suavizadoBajada: 0.8,
        },
        600,
        -200,
      );

      const fLo = add(
        api,
        4,
        { algoritmo: 'Simplex', escalaX: 1.8, escalaY: 1.8, velocidad: 0.35 },
        0,
        100,
      );
      const mLo = add(
        api,
        1,
        {
          texto: 'GRAVE ',
          filas: 16,
          columnas: 14,
          tamaño: 30,
          interlineado: 64,
          fuente: 'Archivo Black',
          peso: 900,
          color: '#22d3ee',
        },
        300,
        100,
      );
      const exLo = add(
        api,
        26,
        {
          x: 'x + sin(t * 2 + y * 0.01) * 34',
          scaleX: 'clamp(0.65 + sig * 0.55, 0.35, 1.8)',
          scaleY: 'scaleX',
        },
        900,
        100,
      );
      const colLo = add(
        api,
        19,
        {
          modo: 'Gradiente lineal',
          paradas: ['#0ea5e9', '#60e4cc'],
          ángulo: 45,
        },
        1180,
        100,
      );

      const mHi = add(
        api,
        1,
        {
          texto: 'AGUDO·',
          filas: 28,
          columnas: 24,
          tamaño: 18,
          interlineado: 36,
          fuente: 'Space Mono',
          peso: 700,
          color: '#fb7185',
        },
        300,
        300,
      );
      const wHi = add(
        api,
        13,
        {
          objetivo: 'Posición Y',
          forma: 'Triángulo',
          amplitud: 24,
          frecuencia: 0.5,
          velocidad: 4.5,
        },
        600,
        300,
      );
      const exHi = add(
        api,
        26,
        {
          y: 'y + cos(t * 7 + i * 0.3) * 14',
          alpha: 'clamp(0.25 + sig * 0.65, 0.15, 1)',
        },
        900,
        300,
      );
      const colHi = add(
        api,
        19,
        { modo: 'Por índice u', paradas: ['#fb7185', '#fb923c', '#facc15'] },
        1180,
        300,
      );

      const bg = add(
        api,
        31,
        {
          colorFondo: '#060812',
          gradiente: 'Radial',
          colorSecundario: '#171026',
        },
        1180,
        -140,
      );
      const b1 = add(api, 22, { modo: 'Añadir', opacidadB: 0.9 }, 1460, 0);
      const b2 = add(api, 22, { modo: 'Pantalla', opacidadB: 0.95 }, 1720, 140);
      const fb = add(
        api,
        25,
        { decaimiento: 0.72, zoom: 1.006, modoFusión: 'Añadir' },
        1980,
        140,
      );
      const pfx = add(
        api,
        32,
        { resplandor: 0.35, aberraciónCromática: 3 },
        2220,
        140,
      );

      api.mapParam(lLo, fLo, 'escalaX', {
        amount: 1.4,
        offset: 1.8,
        mode: 'set',
      });
      api.mapParam(lHi, wHi, 'amplitud', {
        amount: 24,
        offset: 16,
        mode: 'set',
      });
      link(api, lLo, env, 0);
      link(api, env, shaper, 0);
      link(api, mLo, exLo, 0);
      link(api, shaper, exLo, 1);
      link(api, fLo, exLo, 2);
      link(api, exLo, colLo, 0);
      link(api, mHi, wHi, 0);
      link(api, wHi, exHi, 0);
      link(api, lHi, exHi, 1);
      link(api, exHi, colHi, 0);
      link(api, bg, b1, 0);
      link(api, colLo, b1, 1);
      link(api, b1, b2, 0);
      link(api, colHi, b2, 1);
      link(api, b2, fb, 0);
      link(api, fb, pfx, 0);
      return outCanvas(api, pfx, 2460, 140);
    },
  },

  // 24. Red Sinfónica Final (27 nodos)
  {
    title: 'Red Sinfónica Final',
    category: CATEGORY,
    canvas: { width: 1080, height: 1350, preset: '4:5', fps: 60, bpm: 124 },
    build(api) {
      // Señales
      const lfoA = add(
        api,
        27,
        {
          forma: 'Seno',
          modoFrecuencia: 'División BPM',
          división: '1/2',
          amplitud: 1,
          offset: 0.5,
        },
        0,
        -480,
      );
      const lfoB = add(
        api,
        27,
        {
          forma: 'Triángulo',
          modoFrecuencia: 'División BPM',
          división: '1/4',
          amplitud: 1,
          offset: 0.5,
        },
        0,
        -340,
      );
      const lfoC = add(
        api,
        27,
        {
          forma: 'Coseno',
          modoFrecuencia: 'Hz',
          frecuencia: 0.28,
          amplitud: 1,
          offset: 0.5,
        },
        0,
        -200,
      );
      const mic = add(
        api,
        29,
        { fuente: 'RMS', ganancia: 1.5, suavizado: 0.65 },
        0,
        -60,
      );
      const gate1 = add(
        api,
        28,
        { operador: '>', salidaVerdadera: 1, salidaFalsa: 0.2, suavizado: 0.2 },
        300,
        -410,
      );
      const gate2 = add(
        api,
        28,
        {
          operador: 'OR',
          salidaVerdadera: 1,
          salidaFalsa: 0.2,
          suavizado: 0.2,
        },
        300,
        -130,
      );
      const env1 = add(
        api,
        47,
        {
          ataque: 0.08,
          decaimiento: 0.22,
          sostenido: 0.45,
          liberación: 0.3,
          cicloBPM: true,
          división: '1/2',
          amplitud: 1,
        },
        600,
        -410,
      );
      const env2 = add(
        api,
        47,
        {
          ataque: 0.14,
          decaimiento: 0.3,
          sostenido: 0.5,
          liberación: 0.4,
          cicloBPM: true,
          división: '1',
          amplitud: 1,
        },
        600,
        -130,
      );
      const shaper = add(
        api,
        48,
        {
          entradaMin: 0,
          entradaMax: 1,
          salidaMin: 0.35,
          salidaMax: 1.45,
          suavizadoSubida: 0.55,
          suavizadoBajada: 0.8,
        },
        900,
        -270,
      );

      // Campos
      const f1 = add(
        api,
        4,
        { algoritmo: 'Simplex', escalaX: 2.6, escalaY: 2.6, velocidad: 0.45 },
        0,
        120,
      );
      const f2 = add(
        api,
        4,
        { algoritmo: 'Anillos', escalaX: 3.4, escalaY: 3.4, velocidad: 0.6 },
        0,
        260,
      );
      const f3 = add(
        api,
        4,
        { algoritmo: 'Voronoi', escalaX: 4.0, escalaY: 4.0, velocidad: 0.4 },
        0,
        400,
      );
      const flA = add(
        api,
        24,
        { operación: 'MIN (AND)', recortar01: true },
        300,
        190,
      );
      const flB = add(
        api,
        24,
        { operación: 'SCREEN', recortar01: true },
        600,
        260,
      );

      // Ramas tipográficas
      const dial = add(
        api,
        2,
        {
          inicioGrados: 0,
          finGrados: 360,
          pasoGrados: 15,
          radio: 380,
          formato: 'grados',
          orientación: 'tangente',
          tamaño: 20,
          peso: 700,
          color: '#60e4cc',
        },
        300,
        480,
      );
      const mut = add(
        api,
        30,
        { operación: 'Desplazamiento César', progreso: 0.25, semilla: 31 },
        600,
        480,
      );
      const vor = add(
        api,
        37,
        {
          texto: 'SINFONÍA ',
          patrón: 'Filotaxis',
          cantidad: 120,
          radio: 310,
          tamaño: 20,
          peso: 700,
          fuente: 'Archivo',
          color: '#facc15',
        },
        600,
        80,
      );
      const mat = add(
        api,
        1,
        {
          texto: 'RED·OS ',
          filas: 24,
          columnas: 20,
          tamaño: 18,
          interlineado: 40,
          fuente: 'Space Mono',
          peso: 600,
          color: '#38bdf8',
        },
        600,
        660,
      );
      const mask = add(
        api,
        23,
        {
          operador: 'UMBRAL >',
          umbralMin: 0.32,
          granularidad: 'Carácter',
          acciónOcultar: 'Alfa',
        },
        900,
        660,
      );
      const att = add(
        api,
        43,
        { modo: 'Vórtice', radio: 420, fuerza: 0.7, rotarTangente: 28 },
        900,
        80,
      );
      const echo = add(
        api,
        41,
        {
          copias: 4,
          pasoPx: 14,
          ángulo: 135,
          opacidadInicio: 0.7,
          opacidadFin: 0.1,
          colorFinal: '#f472b6',
        },
        1180,
        80,
      );
      const ex = add(
        api,
        26,
        {
          x: 'x + sin(t * 2 + u * TAU) * 18',
          y: 'y + cos(t * 1.6 + i * 0.2) * 16',
          scaleX: 'clamp(0.6 + sig * 0.5, 0.35, 1.6)',
          scaleY: 'scaleX',
          rot: 'rot + t * 0.3',
        },
        1180,
        480,
      );

      // Composición
      const m1 = add(
        api,
        21,
        { orden: 'A sobre B', opacidadA: 0.9, opacidadB: 0.9 },
        1460,
        260,
      );
      const m2 = add(
        api,
        21,
        { orden: 'A sobre B', opacidadA: 0.95, opacidadB: 0.65 },
        1720,
        460,
      );
      const bg = add(
        api,
        31,
        {
          colorFondo: '#050712',
          gradiente: 'Radial',
          colorSecundario: '#15102b',
          textura: 'Cuadrícula',
          opacidadTextura: 0.12,
        },
        1720,
        120,
      );
      const bl = add(api, 22, { modo: 'Pantalla', opacidadB: 1 }, 1980, 260);
      const fb = add(
        api,
        25,
        { decaimiento: 0.76, zoom: 1.008, rotación: 0.7, modoFusión: 'Añadir' },
        2220,
        260,
      );
      const pfx = add(
        api,
        32,
        { resplandor: 0.38, aberraciónCromática: 3 },
        2460,
        260,
      );
      const fr = add(
        api,
        49,
        {
          forma: 'Marco',
          margen: 44,
          grosorBorde: 2,
          colorMarco: '#050712',
          colorBorde: '#60e4cc',
          marcasRegistro: true,
        },
        2700,
        260,
      );

      link(api, lfoA, gate1, 0);
      link(api, lfoB, gate1, 1);
      link(api, lfoC, gate2, 0);
      link(api, mic, gate2, 1);
      link(api, gate1, env1, 0);
      link(api, gate2, env2, 0);
      link(api, env1, shaper, 0);
      link(api, f1, flA, 0);
      link(api, f2, flA, 1);
      link(api, flA, flB, 0);
      link(api, f3, flB, 1);
      link(api, dial, mut, 0);
      link(api, env2, mut, 1);
      link(api, mut, ex, 0);
      link(api, shaper, ex, 1);
      link(api, flB, ex, 2);
      link(api, flB, vor, 0);
      link(api, vor, att, 0);
      link(api, shaper, att, 1);
      link(api, att, echo, 0);
      link(api, mat, mask, 0);
      link(api, flA, mask, 1);
      link(api, echo, m1, 0);
      link(api, ex, m1, 1);
      link(api, m1, m2, 0);
      link(api, mask, m2, 1);
      link(api, bg, bl, 0);
      link(api, m2, bl, 1);
      link(api, bl, fb, 0);
      link(api, fb, pfx, 0);
      link(api, pfx, fr, 0);
      return outCanvas(api, fr, 2940, 260);
    },
  },
];
