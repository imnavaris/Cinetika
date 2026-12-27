import test from 'node:test';
import assert from 'node:assert/strict';

function createMockCtx(canvasObj) {
  const state = {
    canvas: canvasObj,
    font: '16px Arial',
    fillStyle: '#000000',
    strokeStyle: '#000000',
    globalAlpha: 1,
    globalCompositeOperation: 'source-over',
    filter: 'none',
    lineWidth: 1,
    lineJoin: 'miter',
    lineCap: 'butt',
    textAlign: 'left',
    textBaseline: 'alphabetic',
    imageSmoothingEnabled: true,
    imageSmoothingQuality: 'low',
    calls: [],
    transforms: [],
  };
  const stack = [];
  return Object.assign(state, {
    save() {
      stack.push({
        globalAlpha: state.globalAlpha,
        globalCompositeOperation: state.globalCompositeOperation,
        filter: state.filter,
        fillStyle: state.fillStyle,
        strokeStyle: state.strokeStyle,
        font: state.font,
      });
    },
    restore() {
      const s = stack.pop();
      if (s) Object.assign(state, s);
    },
    setTransform(a, b, c, d, e, f) {
      state.transforms.push([a, b, c, d, e, f]);
    },
    transform(a, b, c, d, e, f) {
      state.transforms.push(['mul', a, b, c, d, e, f]);
    },
    resetTransform() {},
    translate() {},
    rotate() {},
    scale() {},
    clearRect() {
      state.calls.length = 0;
    },
    fillRect() {
      state.calls.push('fillRect');
    },
    strokeRect() {
      state.calls.push('strokeRect');
    },
    beginPath() {},
    closePath() {},
    moveTo() {},
    lineTo() {},
    arc() {},
    rect() {},
    clip() {},
    fill() {
      state.calls.push('fill');
    },
    stroke() {
      state.calls.push('stroke');
    },
    fillText() {
      state.calls.push('fillText');
    },
    strokeText() {
      state.calls.push('strokeText');
    },
    drawImage(src) {
      if (!src || typeof src.width !== 'number')
        throw new TypeError('drawImage requiere canvas o imagen');
      state.calls.push('drawImage');
    },
    measureText(str) {
      return { width: String(str || '').length * 10 };
    },
    createLinearGradient() {
      return { addColorStop() {} };
    },
    createRadialGradient() {
      return { addColorStop() {} };
    },
    createPattern() {
      return {};
    },
    createImageData(w, h) {
      return { width: w, height: h, data: new Uint8ClampedArray(w * h * 4) };
    },
    getImageData(x, y, w, h) {
      const data = new Uint8ClampedArray(w * h * 4);
      for (let i = 0; i < data.length; i += 4) {
        data[i] = 128;
        data[i + 1] = 64;
        data[i + 2] = 32;
        data[i + 3] = 255;
      }
      return { width: w, height: h, data };
    },
    putImageData() {},
  });
}

function makeMockCanvas(w = 100, h = 100) {
  const c = {
    width: w,
    height: h,
    style: { setProperty() {} },
    classList: { toggle() {}, add() {}, remove() {} },
    _ctx: null,
    getContext() {
      return (c._ctx ??= createMockCtx(c));
    },
  };
  return c;
}

if (!globalThis.location) {
  globalThis.location = { hash: '', search: '' };
}
if (!globalThis.devicePixelRatio) {
  globalThis.devicePixelRatio = 1;
}
if (!globalThis.getComputedStyle) {
  globalThis.getComputedStyle = () => ({ getPropertyValue: () => '#60e4cc' });
}
const mockEls = new Map();
if (!globalThis.document) {
  globalThis.document = {
    documentElement: {},
    createElement(tag) {
      return tag === 'canvas'
        ? makeMockCanvas(1, 1)
        : {
            style: {},
            classList: { toggle() {} },
            querySelector: () => null,
            querySelectorAll: () => [],
          };
    },
    querySelector(sel) {
      if (!mockEls.has(sel)) {
        const el = makeMockCanvas(1080, 1350);
        el.textContent = '';
        el.innerHTML = '';
        el.hidden = true;
        el.open = false;
        el.clientWidth = 1080;
        el.clientHeight = 1350;
        el.dataset = {};
        el.setAttribute = () => {};
        mockEls.set(sel, el);
      }
      return mockEls.get(sel);
    },
    getElementById(id) {
      return this.querySelector('#' + id);
    },
    querySelectorAll() {
      return [];
    },
  };
}

const { evaluate } = await import('../src/engine/evaluate.js');
const { run } = await import('../src/engine/render.js');
const { drawGlyphs, glyphBits } = await import('../src/engine/raster.js');
const { layer, paper, paint } = await import('../src/engine/layers.js');
const { GlyphSet, width, metrics } = await import('../src/engine/glyphs.js');
const { Field2D, PathSet, geometry } = await import('../src/geometria.js');
const { analyze } = await import('../src/engine/generate.js');
const { loopFrameBounds, tick } = await import('../src/engine/playback.js');
const { session } = await import('../src/session.js');
const { example } = await import('../src/editor/examples.js');

function resetSessionProject(W = 400, H = 400) {
  session.project = {
    schemaVersion: '1.0.0',
    id: 'test',
    title: 'Test',
    canvas: {
      width: W,
      height: H,
      preset: '1:1',
      fps: 60,
      bpm: 120,
      loopDuration: 10,
      seed: 42,
    },
    graph: { nodes: [], connections: [] },
    charOverrides: {},
    timeline: { tracks: [] },
    projection: { corners: [], softEdge: 0, invert: false, fadeSec: 0.4 },
    midiBindings: [],
  };
  session.cache = new Map();
  session.frame = 0;
  session.scratch32 = null;
}

function makeSampleGlyphs(text = 'CINETIKA', count = 1) {
  const g = new GlyphSet();
  const p = { fuente: 'Inter', tamaño: 24, peso: 500, color: '#111111' };
  for (let r = 0; r < count; r++) {
    let col = 0;
    for (const ch of text) {
      g.add(ch, p, 80 + col * 24, 100 + r * 30, r, col, r);
      col++;
    }
  }
  return g;
}

test('operadores 36..49: evaluación completa y casos límite', () => {
  resetSessionProject(400, 400);
  const W = 400,
    H = 400;

  // 36: gen_particles
  for (const patrón of ['Fuente', 'Explosión', 'Órbita', 'Lluvia']) {
    const res = evaluate(
      { id: 'p36', type: 'gen_particles', params: {} },
      {},
      {
        texto: 'AB',
        cantidad: 20,
        patrón,
        ángulo: -90,
        dispersión: 60,
        velocidad: 180,
        gravedad: 120,
        vida: 3,
        semilla: 42,
        fuente: 'Inter',
        tamaño: 18,
        peso: 500,
        color: '#ffffff',
        mayúsculas: false,
      },
      [0.5, null],
      1.2,
      W,
      H,
    );
    assert.ok(res.G instanceof GlyphSet);
    assert.equal(res.G.count, 20);
    for (let i = 0; i < res.G.count; i++) {
      assert.ok(Number.isFinite(res.G.x[i]) && Number.isFinite(res.G.y[i]));
    }
  }
  const emptyParticles = evaluate(
    { id: 'p36e', type: 'gen_particles' },
    {},
    { cantidad: 0, texto: '', vida: 0 },
    [],
    0,
    W,
    H,
  );
  assert.equal(emptyParticles.G.count, 0);

  // 37: gen_voronoi_type
  const fGrad = new Field2D(32, 32);
  fGrad.data.fill(0.8);
  for (const patrón of [
    'Filotaxis',
    'Hexagonal',
    'Halton',
    'Muestreo por campo',
  ]) {
    const res = evaluate(
      { id: 'p37', type: 'gen_voronoi_type' },
      {},
      {
        texto: 'VORONOI',
        patrón,
        cantidad: 36,
        radio: 150,
        umbral: 0.35,
        semilla: 42,
        fuente: 'Inter',
        tamaño: 16,
        peso: 500,
        color: '#111111',
      },
      [fGrad],
      0,
      W,
      H,
    );
    assert.ok(res.G instanceof GlyphSet);
    assert.ok(res.G.count > 0);
    for (let i = 0; i < res.G.count; i++) {
      assert.ok(Number.isFinite(res.G.x[i]) && Number.isFinite(res.G.y[i]));
    }
  }

  // 38: gen_shape_raster
  const circle = geometry(
    5,
    { primitiva: 'Círculo', radio: 100, resolución: 32 },
    W,
    H,
  );
  const c38 = {};
  const r38 = evaluate(
    { id: 'p38', type: 'gen_shape_raster' },
    c38,
    {
      colorRelleno: '#111111',
      colorTrazo: '#60e4cc',
      grosorTrazo: 2,
      rellenar: true,
      suavizadoBorde: 0,
      cerrar: true,
    },
    [circle],
    0,
    W,
    H,
  );
  assert.ok(r38.I && r38.I.width === W);
  assert.ok(r38.F instanceof Field2D);
  assert.equal(c38.F, r38.F);

  // 39: geo_warp_path
  for (const modo of ['Onda', 'Ruido', 'Campo', 'Torsión']) {
    const r39 = evaluate(
      { id: 'p39', type: 'geo_warp_path' },
      {},
      { modo, amplitud: 25, frecuencia: 0.02, velocidad: 1.5, semilla: 42 },
      [circle, fGrad],
      0.5,
      W,
      H,
    );
    assert.ok(r39.P instanceof PathSet);
    assert.equal(r39.P.paths.length, 1);
    for (const v of r39.P.paths[0].points) assert.ok(Number.isFinite(v));
  }
  assert.equal(
    evaluate(
      { id: 'p39e', type: 'geo_warp_path' },
      {},
      { modo: 'Onda' },
      [null],
      0,
      W,
      H,
    ).P.paths.length,
    0,
  );

  // 40: geo_morph_paths
  const sq = new PathSet().add(
    [
      [100, 100],
      [300, 100],
      [300, 300],
      [100, 300],
    ],
    true,
  );
  const r40 = evaluate(
    { id: 'p40', type: 'geo_morph_paths' },
    {},
    { progreso: 0.5, cerrar: true, muestras: 64 },
    [circle, sq],
    0,
    W,
    H,
  );
  assert.ok(r40.P instanceof PathSet);
  assert.equal(r40.P.paths.length, 1);
  assert.ok(r40.P.length > 0);
  const r40Single = evaluate(
    { id: 'p40s', type: 'geo_morph_paths' },
    {},
    { progreso: 0.5, cerrar: false, muestras: 32 },
    [sq, null],
    0,
    W,
    H,
  );
  assert.equal(r40Single.P.paths.length, 1);

  const gBase = makeSampleGlyphs('ABCD', 2);

  // 41: mod_time_echo
  const r41 = evaluate(
    { id: 'p41', type: 'mod_time_echo' },
    {},
    {
      copias: 4,
      pasoPx: 12,
      ángulo: 135,
      escalaPaso: -0.05,
      opacidadInicio: 0.7,
      opacidadFin: 0.1,
      colorFinal: '#60e4cc',
    },
    [gBase],
    0,
    W,
    H,
  );
  assert.equal(r41.G.count, gBase.count * 4);

  // 42: mod_kaleidoscope
  const r42 = evaluate(
    { id: 'p42', type: 'mod_kaleidoscope' },
    {},
    {
      sectores: 6,
      reflejarAlternos: true,
      torsión: 15,
      radioOffset: 10,
      centroX: 0.5,
      centroY: 0.5,
    },
    [gBase],
    0,
    W,
    H,
  );
  assert.equal(r42.G.count, gBase.count * 6);

  // 43: mod_attractor
  for (const modo of ['Atraer', 'Repeler', 'Vórtice', 'Lente']) {
    const r43 = evaluate(
      { id: 'p43', type: 'mod_attractor' },
      {},
      {
        modo,
        centroX: 0.5,
        centroY: 0.5,
        radio: 360,
        fuerza: 0.65,
        rotarTangente: 25,
        escalarProximidad: 0.4,
      },
      [gBase, 1],
      0,
      W,
      H,
    );
    assert.equal(r43.G.count, gBase.count);
  }

  // 44: mod_stagger
  for (const orden of ['Índice', 'Inverso', 'Centro', 'Aleatorio', 'Palabra']) {
    const r44 = evaluate(
      { id: 'p44', type: 'mod_stagger' },
      {},
      {
        progreso: 0.5,
        ventana: 0.35,
        curva: 'Suave',
        orden,
        desplazamientoY: 48,
        escalaInicial: 0.2,
        rotaciónInicial: 25,
        opacidadInicial: 0,
      },
      [gBase],
      0,
      W,
      H,
    );
    assert.equal(r44.G.count, gBase.count);
  }

  // 45: comp_halftone
  for (const modo of ['Puntos', 'Líneas', 'Trama cruzada', 'Duotono']) {
    const r45 = evaluate(
      { id: 'p45', type: 'comp_halftone' },
      {},
      {
        modo,
        tamañoCelda: 16,
        ángulo: 30,
        colorClaro: '#f4efe6',
        colorOscuro: '#111111',
        contraste: 1.2,
      },
      [gBase],
      0,
      W,
      H,
    );
    assert.equal(r45.I.width, W);
  }

  // 46: comp_mirror_tile
  for (const modo of ['Mosaico', 'Espejo XY', 'Caleidoscopio', 'Bandas']) {
    const r46 = evaluate(
      { id: 'p46', type: 'comp_mirror_tile' },
      {},
      {
        modo,
        repeticionesX: 3,
        repeticionesY: 3,
        rotación: 10,
        desfase: 0.25,
      },
      [r38.I],
      0,
      W,
      H,
    );
    assert.equal(r46.I.width, W);
  }

  // 47: expr_envelope
  const c47 = {};
  const p47 = {
    ataque: 0.1,
    decaimiento: 0.2,
    sostenido: 0.5,
    liberación: 0.3,
    cicloBPM: false,
    división: '1',
    umbralDisparo: 0.5,
    amplitud: 2,
  };
  assert.equal(
    evaluate({ id: 'p47', type: 'expr_envelope' }, c47, p47, [0], 0, W, H).S,
    0,
  );
  // Disparo en t=0.05 (ataque inicia en 0) y subida en t=0.10
  assert.equal(
    evaluate({ id: 'p47', type: 'expr_envelope' }, c47, p47, [1], 0.05, W, H).S,
    0,
  );
  const atkVal = evaluate(
    { id: 'p47', type: 'expr_envelope' },
    c47,
    p47,
    [1],
    0.1,
    W,
    H,
  ).S;
  assert.ok(atkVal > 0 && atkVal < 2);
  // Liberación al caer la señal a 0
  const relVal = evaluate(
    { id: 'p47', type: 'expr_envelope' },
    c47,
    p47,
    [0],
    0.4,
    W,
    H,
  ).S;
  assert.ok(relVal > 0);
  const relDecay = evaluate(
    { id: 'p47', type: 'expr_envelope' },
    c47,
    p47,
    [0],
    0.5,
    W,
    H,
  ).S;
  assert.ok(relDecay < relVal);
  const bpmVal = evaluate(
    { id: 'p47b', type: 'expr_envelope' },
    {},
    { ...p47, cicloBPM: true },
    [],
    0.05,
    W,
    H,
  ).S;
  assert.ok(bpmVal > 0);

  // 48: expr_smooth_range
  const c48 = {};
  const p48 = {
    entradaMin: 0,
    entradaMax: 1,
    salidaMin: 10,
    salidaMax: 20,
    suavizadoSubida: 0.5,
    suavizadoBajada: 0.9,
    cuantizarPasos: 0,
    modoFuera: 'Rebotar',
  };
  const s48a = evaluate(
    { id: 'p48', type: 'expr_smooth_range' },
    c48,
    p48,
    [0],
    0,
    W,
    H,
  ).S;
  c48.S = s48a;
  const s48b = evaluate(
    { id: 'p48', type: 'expr_smooth_range' },
    c48,
    p48,
    [1],
    0.1,
    W,
    H,
  ).S;
  assert.equal(s48a, 10);
  assert.equal(s48b, 15);
  const s48bounce = evaluate(
    { id: 'p48b', type: 'expr_smooth_range' },
    {},
    p48,
    [1.25],
    0,
    W,
    H,
  ).S;
  assert.ok(Math.abs(s48bounce - 17.5) < 1e-6);

  // 49: out_frame_matte
  for (const forma of ['Marco', 'Círculo', 'Arco', 'Franjas']) {
    const r49 = evaluate(
      { id: 'p49', type: 'out_frame_matte' },
      {},
      {
        forma,
        margen: 32,
        grosorBorde: 2,
        colorMarco: '#111111',
        colorBorde: '#60e4cc',
        marcasRegistro: true,
        opacidad: 1,
      },
      [r38.I],
      0,
      W,
      H,
    );
    assert.equal(r49.I.width, W);
  }
});

test('regresiones: bypass multi-salida, postfx GlyphSet/resplandor, feedback secuencial y raster sin getTransform', () => {
  resetSessionProject(200, 200);
  const W = 200,
    H = 200;

  // 1. Multi-output bypass (gen_image)
  const bypassedImg = evaluate(
    { id: 'img', type: 'gen_image', bypass: true },
    {},
    {},
    [],
    0,
    W,
    H,
  );
  assert.deepEqual(bypassedImg, { F: null, I: null });

  // 2. comp_blend bypass with GlyphSet -> out_postfx with resplandor
  const g = makeSampleGlyphs('HI', 1);
  const bypassedBlend = evaluate(
    { id: 'bl', type: 'comp_blend', bypass: true },
    {},
    {},
    [g, null],
    0,
    W,
    H,
  );
  assert.ok(bypassedBlend.I && bypassedBlend.I.width === W);

  // Direct GlyphSet into out_postfx with resplandor > 0 & aberraciónCromática === 0
  const cPost = {};
  const postRes = evaluate(
    { id: 'pf', type: 'out_postfx' },
    cPost,
    {
      resplandor: 1.2,
      aberraciónCromática: 0,
      ángulo: 0,
      desenfoqueDireccional: 4,
      umbralBinario: false,
      nivel: 0.5,
      ditheringBayer: false,
      invertir: false,
    },
    [g],
    0,
    W,
    H,
  );
  assert.ok(postRes.I && postRes.I.width === W);
  assert.equal(postRes.I.getContext('2d').filter, 'none');
  assert.equal(session.scratch32, null);

  // 3. Feedback sequential frame continuity
  const cFb = {};
  const frameCanvas = makeMockCanvas(W, H);
  const pFb = {
    decaimiento: 0.85,
    zoom: 1,
    rotación: 0,
    dx: 0,
    dy: 0,
    modoFusión: 'Normal',
  };
  session.frame = 0;
  evaluate(
    { id: 'fb', type: 'comp_feedback' },
    cFb,
    pFb,
    [frameCanvas],
    0,
    W,
    H,
  );
  assert.equal(cFb.lastFrame, 0);

  session.frame = 1;
  const f1 = evaluate(
    { id: 'fb', type: 'comp_feedback' },
    cFb,
    pFb,
    [frameCanvas],
    0.016,
    W,
    H,
  );
  // 2 drawImages: previous frame + current input
  assert.equal(
    f1.I.getContext('2d').calls.filter((x) => x === 'drawImage').length,
    2,
  );

  // Jump backwards to frame 1 again or scrub 5 -> 2: should NOT composite stale prev
  session.frame = 5;
  const fJump = evaluate(
    { id: 'fb', type: 'comp_feedback' },
    cFb,
    pFb,
    [frameCanvas],
    0.08,
    W,
    H,
  );
  assert.equal(
    fJump.I.getContext('2d').calls.filter((x) => x === 'drawImage').length,
    1,
  );

  // 4. raster.js drawGlyphs mini mode without q.getTransform (obscura)
  const miniCanvas = makeMockCanvas(120, 120);
  const miniCtx = miniCanvas.getContext('2d');
  assert.equal(miniCtx.getTransform, undefined);
  assert.doesNotThrow(() => drawGlyphs(miniCtx, g, true));
  assert.ok(miniCtx.calls.includes('fillText'));
});

test('render.js dirty check ignora links deshabilitados y playback.js respeta loopIn/loopOut', () => {
  resetSessionProject(400, 400);
  session.project.graph.nodes = [
    {
      id: 's0',
      type: 'expr_logic_gate',
      params: {
        operador: '>',
        salidaVerdadera: 1,
        salidaFalsa: 0,
        suavizado: 0,
      },
    },
    {
      id: 't1',
      type: 'gen_text',
      params: {
        texto: 'OK',
        repetir: false,
        copias: 1,
        separador: ' ',
        unidad: 'Carácter',
        fuente: 'Inter',
        tamaño: 24,
        peso: 500,
        color: '#111111',
        mayúsculas: false,
      },
      links: {
        tamaño: {
          source: 's0',
          amount: 1,
          offset: 0,
          mode: 'sum',
          enabled: false,
        },
      },
    },
  ];
  session.project.graph.displayNodeId = 't1';
  run(false);
  const firstMs = session.cache.get('t1').ms;
  assert.equal(session.cache.get('t1').ready, true);
  // Modify cache marker to verify disabled link does NOT re-evaluate
  session.cache.get('t1')._sentinel = 123;
  session.frame = 1;
  run(false);
  assert.equal(session.cache.get('t1')._sentinel, 123);
  assert.ok(firstMs >= 0);

  // loopFrameBounds & tick()
  const bounds = loopFrameBounds({ fps: 60, loopDuration: 10 }, 2, 5);
  assert.deepEqual(bounds, { start: 120, end: 300 });
  assert.deepEqual(loopFrameBounds({ fps: 60, loopDuration: 10 }, 7, 2), {
    start: 0,
    end: 600,
  });

  session.playing = true;
  session.loop = true;
  session.timelineLoopIn = 2;
  session.timelineLoopOut = 5;
  session.frame = 299;
  session.accum = 0;
  session.lastFrame = 1000;
  session.lastForce = 0;
  tick(1020);
  assert.equal(session.frame, 120);
  assert.equal(session.playing, true);
  session.playing = false;

  // Con loop=false debe detenerse en end - 1 (299), alineado con maxFrame de transport.js
  session.playing = true;
  session.loop = false;
  session.timelineLoopIn = 2;
  session.timelineLoopOut = 5;
  session.frame = 299;
  session.accum = 0;
  session.lastFrame = 1000;
  session.lastForce = 0;
  tick(1020);
  assert.equal(session.frame, 299);
  assert.equal(session.playing, false);
  session.loop = true;

  // Dynamic check para nuevos ops 36, 39 (velocidad !== 0 vs 0), 47
  resetSessionProject(400, 400);
  session.project.graph.nodes = [
    {
      id: 'p36',
      type: 'gen_particles',
      params: {
        texto: 'X',
        cantidad: 5,
        patrón: 'Fuente',
        ángulo: -90,
        dispersión: 60,
        velocidad: 180,
        gravedad: 120,
        vida: 3,
        semilla: 42,
        fuente: 'Inter',
        tamaño: 16,
        peso: 500,
        color: '#111111',
        mayúsculas: false,
      },
    },
    {
      id: 'w39s',
      type: 'geo_warp_path',
      params: {
        modo: 'Onda',
        amplitud: 10,
        frecuencia: 0.02,
        velocidad: 0,
        semilla: 42,
      },
    },
    {
      id: 'w39d',
      type: 'geo_warp_path',
      params: {
        modo: 'Onda',
        amplitud: 10,
        frecuencia: 0.02,
        velocidad: 1.5,
        semilla: 42,
      },
    },
    {
      id: 'e47',
      type: 'expr_envelope',
      params: {
        ataque: 0.1,
        decaimiento: 0.2,
        sostenido: 0.5,
        liberación: 0.3,
        cicloBPM: true,
        división: '1',
        umbralDisparo: 0.5,
        amplitud: 1,
      },
    },
  ];
  session.project.graph.displayNodeId = 'e47';
  run(false);
  session.cache.get('p36')._mark = 1;
  session.cache.get('w39s')._mark = 1;
  session.cache.get('w39d')._mark = 1;
  session.cache.get('e47')._mark = 1;
  session.frame = 1;
  run(false);
  assert.equal(session.cache.get('w39s')._mark, 1); // velocidad=0 no re-evalúa
  assert.notEqual(session.cache.get('p36').G, null);
  assert.equal(session.cache.get('e47').ready, true);
});

test('glyphs width() escala linealmente desde 64px y glyphBit cache LRU 10%', () => {
  metrics.clear();
  const w24 = width('A', { fuente: 'Archivo', peso: 500, tamaño: 24 });
  const sizeAfter24 = metrics.size;
  const w48 = width('A', { fuente: 'Archivo', peso: 500, tamaño: 48 });
  assert.equal(metrics.size, sizeAfter24);
  assert.ok(Math.abs(w48 - w24 * 2) < 1e-6);

  glyphBits.clear();
  const g = new GlyphSet(3000);
  const p = { fuente: 'Inter', tamaño: 24, peso: 500, color: '#111111' };
  for (let i = 0; i < 3000; i++) {
    g.add(
      String.fromCharCode(65 + (i % 26)),
      p,
      (i % 50) * 20,
      Math.floor(i / 50) * 20,
      0,
      i,
      i,
    );
  }
  const canvasOut = makeMockCanvas(1200, 1400);
  const q = canvasOut.getContext('2d');
  const t0 = performance.now();
  for (let f = 0; f < 40; f++) {
    const sz = 20 + Math.sin(f * 0.25) * 6;
    for (let i = 0; i < g.count; i++) {
      g.size[i] = sz + (i % 5) * 0.08;
      g.scaleX[i] = g.scaleY[i] = 1 + 0.3 * Math.sin(f * 0.2);
    }
    drawGlyphs(q, g, false);
  }
  const elapsed = performance.now() - t0;
  console.log(
    `[BENCH glyphBit 3000x40] total=${elapsed.toFixed(2)}ms avg=${(elapsed / 40).toFixed(3)}ms cacheSize=${glyphBits.size}`,
  );
  assert.ok(glyphBits.size > 0 && glyphBits.size <= 8192);

  // Verificar expulsión LRU del 10 % sin vaciado completo (.clear()) al superar 8192
  const gEvict = new GlyphSet(9000);
  for (let i = 0; i < 8500; i++) {
    gEvict.add(
      String.fromCodePoint(0x100 + i),
      { fuente: 'Inter', tamaño: 20, peso: 500, color: '#111111' },
      100,
      100,
      0,
      i,
      i,
    );
  }
  drawGlyphs(q, gEvict, false);
  assert.ok(glyphBits.size > 7000 && glyphBits.size <= 8192);
});

test('benchmark Ex4 (campo animado + 3902 glifos) y analyze() reuse', () => {
  session.cache = new Map();
  session.frame = 0;
  session.project = example(4);
  // Warm frame 0
  run(false);

  const times = [];
  for (let f = 1; f <= 40; f++) {
    session.frame = f;
    const st = performance.now();
    run(false);
    times.push(performance.now() - st);
  }
  times.sort((a, b) => a - b);
  const mean = times.reduce((a, b) => a + b, 0) / times.length;
  const p95 = times[Math.floor(times.length * 0.95)];
  console.log(
    `[BENCH Ex4 40f] mean=${mean.toFixed(3)}ms p95=${p95.toFixed(3)}ms fps_eq=${(1000 / mean).toFixed(1)} (baseline mean=65.206ms p95=67.410ms)`,
  );
  // Exigimos mejora >= 2.5x respecto al baseline (65.2ms -> <26ms)
  assert.ok(mean < 26, `Ex4 mean=${mean.toFixed(2)}ms debe ser < 26ms`);

  // analyze() buffer reuse check
  const srcC = makeMockCanvas(256, 256);
  const cacheObj = {};
  const f1 = analyze(srcC, {}, cacheObj);
  const f2 = analyze(srcC, {}, cacheObj);
  assert.equal(f1, f2);
  assert.equal(f1.gradX, f2.gradX);
});

test('regresiones: null ctx en layers.js y raster.js, y fallback fontQ sin soporte de peso numérico', async () => {
  const outCanvas = makeMockCanvas(200, 200);
  const outCtx = outCanvas.getContext('2d');
  const origCreateElement = document.createElement;

  try {
    document.createElement = (tag) =>
      tag === 'canvas'
        ? {
            width: 1,
            height: 1,
            getContext: () => null,
          }
        : origCreateElement.call(document, tag);

    // 1. layers.js: Field2D paint, layer y paper con ctx() === null
    const fieldFresh = new Field2D(16, 16);
    assert.doesNotThrow(() => paint(outCtx, fieldFresh, 200, 200));
    assert.equal(fieldFresh.pic, null);

    const fieldDirty = new Field2D(8, 8);
    fieldDirty.pic = { width: 8, height: 8, getContext: () => null };
    fieldDirty.picData = { data: new Uint8ClampedArray(8 * 8 * 4) };
    fieldDirty.picDirty = true;
    assert.doesNotThrow(() => paint(outCtx, fieldDirty, 200, 200));

    assert.equal(layer({}, 100, 100), null);
    assert.doesNotThrow(() =>
      paper(
        outCtx,
        {
          gradiente: 'Ninguno',
          colorFondo: '#111111',
          colorSecundario: '#222222',
          textura: 'Cuadrícula',
          escalaTextura: 1,
          opacidadTextura: 0.5,
          viñeta: 0,
        },
        200,
        200,
        0,
      ),
    );

    // 2. raster.js: glyphBit / drawGlyphs con ctx() === null y q === null
    glyphBits.clear();
    const gNull = makeSampleGlyphs('Z', 1);
    assert.doesNotThrow(() => drawGlyphs(outCtx, gNull, false));
    assert.doesNotThrow(() => drawGlyphs(null, gNull, false));
    assert.equal(glyphBits.size, 0);

    // 3. raster.js: fallback fontQ cuando fillText('500 16px sans-serif') dibuja 0 píxeles
    document.createElement = (tag) => {
      if (tag !== 'canvas') return origCreateElement.call(document, tag);
      const c = makeMockCanvas(1, 1);
      c.getContext = () => {
        const q = createMockCtx(c);
        q.getImageData = (x, y, w, h) => ({
          width: w,
          height: h,
          data: new Uint8ClampedArray(w * h * 4),
        });
        return q;
      };
      return c;
    };

    const { drawGlyphs: drawNoNum } = await import(
      '../src/engine/raster.js?noNumWeight=1'
    );
    const gFonts = new GlyphSet(2);
    gFonts.add(
      'A',
      { fuente: 'Inter', tamaño: 18, peso: 500, color: '#111111' },
      40,
      40,
      0,
      0,
      0,
    );
    gFonts.add(
      'B',
      { fuente: 'Inter', tamaño: 18, peso: 700, color: '#111111' },
      80,
      40,
      0,
      1,
      0,
    );

    const seenFonts = [];
    const probeCtx = makeMockCanvas(200, 200).getContext('2d');
    const origFillText = probeCtx.fillText;
    probeCtx.fillText = function (...args) {
      seenFonts.push(this.font);
      return origFillText.apply(this, args);
    };
    drawNoNum(probeCtx, gFonts, true);
    assert.deepEqual(seenFonts, [
      '18px "Inter",Arial,sans-serif',
      'bold 18px "Inter",Arial,sans-serif',
    ]);
  } finally {
    document.createElement = origCreateElement;
  }
});

test('regresiones: null ctx y layer en render.js (run) y evaluate.js', () => {
  const origCreateElement = document.createElement;
  try {
    // 1. Signal preview (layer === null y ctx(plot) === null)
    resetSessionProject(200, 200);
    session.project.graph.nodes = [
      {
        id: 'lfo1',
        type: 'expr_lfo',
        params: {
          forma: 'Seno',
          modoFrecuencia: 'Hz',
          frecuencia: 1,
          división: '1/1',
          fase: 0,
          amplitud: 1,
          offset: 0,
          suavizado: 0,
        },
      },
    ];
    session.project.graph.displayNodeId = 'lfo1';

    document.createElement = (tag) =>
      tag === 'canvas'
        ? { width: 1, height: 1, getContext: () => null }
        : origCreateElement.call(document, tag);

    assert.doesNotThrow(() => run(true));
    assert.equal(typeof session.output, 'number');

    // signalPreview válido con r.plot teniendo getContext: () => null
    document.createElement = origCreateElement;
    const sigCache = session.cache.get('lfo1');
    sigCache.plot = { width: 720, height: 256, getContext: () => null };
    assert.doesNotThrow(() => run(true));
    assert.equal(session.output, sigCache.signalPreview);

    // 2. memory.capture(data.I) y combinarValores(I) cuando ctx() === null
    resetSessionProject(200, 200);
    session.project.graph.nodes = [
      {
        id: 'g1',
        type: 'gen_text',
        params: {
          texto: 'A',
          repetir: false,
          copias: 1,
          separador: ' ',
          unidad: 'Carácter',
          fuente: 'Inter',
          tamaño: 24,
          peso: 500,
          color: '#111111',
          mayúsculas: false,
        },
      },
      {
        id: 'g2',
        type: 'gen_text',
        params: {
          texto: 'B',
          repetir: false,
          copias: 1,
          separador: ' ',
          unidad: 'Carácter',
          fuente: 'Inter',
          tamaño: 24,
          peso: 500,
          color: '#111111',
          mayúsculas: false,
        },
      },
      {
        id: 'p1',
        type: 'out_paper',
        params: {
          colorFondo: '#ffffff',
          colorSecundario: '#ffffff',
          gradiente: 'Ninguno',
          textura: 'Ninguna',
          escalaTextura: 1,
          opacidadTextura: 0,
          viñeta: 0,
        },
      },
      {
        id: 'bl1',
        type: 'comp_blend',
        params: { modo: 'Normal', opacidadB: 0.5 },
      },
    ];
    session.project.graph.connections = [
      { fromNode: 'g1', toNode: 'p1', toPort: 0 },
      { fromNode: 'p1', toNode: 'bl1', toPort: 0, delayed: true },
      { fromNode: 'g1', toNode: 'bl1', toPort: 0 },
      { fromNode: 'g2', toNode: 'bl1', toPort: 1 },
    ];
    session.project.graph.displayNodeId = 'bl1';

    // Frame 0 con ctx válido para producir data.I en p1, luego ctx() === null en capture / combinarValores
    run(true);
    session.frame = 1;
    document.createElement = (tag) =>
      tag === 'canvas'
        ? { width: 1, height: 1, getContext: () => null }
        : origCreateElement.call(document, tag);
    assert.doesNotThrow(() => run(true));
  } finally {
    document.createElement = origCreateElement;
  }
});

test('regresiones: lienzo 0x0 en gen_svg_shape/comp_halftone/out_postfx, comp_field_logic desconocido, generate interlineado 0 y halftone sin save/restore por celda', () => {
  resetSessionProject(200, 200);

  // gen_svg_shape 0x0
  const rShape0 = evaluate(
    { id: 's0', type: 'gen_svg_shape' },
    {},
    { primitiva: 'Círculo', radio: 50, resolución: 16 },
    [],
    0,
    0,
    0,
  );
  assert.ok(rShape0.F instanceof Field2D);

  // comp_halftone y out_postfx 0x0 (sin llamar getImageData(0, 0, 0, 0))
  const g0 = makeSampleGlyphs('A', 1);
  const c0 = makeMockCanvas(0, 0);
  c0.getContext().getImageData = () => {
    throw new Error('no debe llamar getImageData en 0x0');
  };
  assert.doesNotThrow(() =>
    evaluate(
      { id: 'ht0', type: 'comp_halftone' },
      { buf: c0 },
      { modo: 'Puntos' },
      [g0],
      0,
      0,
      0,
    ),
  );
  assert.doesNotThrow(() =>
    evaluate(
      { id: 'pf0', type: 'out_postfx' },
      { buf: c0 },
      { umbralBinario: true, nivel: 0.5 },
      [g0],
      0,
      0,
      0,
    ),
  );

  // comp_field_logic operación desconocida no produce NaN
  const fA = new Field2D(16, 16);
  fA.data.fill(0.75);
  const rLogic = evaluate(
    { id: 'fl', type: 'comp_field_logic' },
    {},
    { operación: 'DESCONOCIDA', recortar01: false },
    [fA, fA],
    0,
    200,
    200,
  );
  assert.equal(rLogic.F.data[0], 0.75);

  // gen_matrix con llenarLienzo=true e interlineado=0 no lanza ni cuelga
  const rMat = evaluate(
    { id: 'm0', type: 'gen_matrix' },
    {},
    {
      texto: 'AB',
      llenarLienzo: true,
      interlineado: 0,
      columnas: 10,
      filas: 5,
      tamaño: 20,
      peso: 500,
      fuente: 'Inter',
      color: '#111111',
      desfaseFila: 0,
    },
    [],
    0,
    200,
    200,
  );
  assert.ok(rMat.G.count > 0);

  // comp_halftone Líneas/Trama cruzada hace 1 save/restore por pasada en lugar de por celda
  const htCanvas = makeMockCanvas(200, 200);
  let saveCalls = 0;
  const origSave = htCanvas.getContext().save;
  htCanvas.getContext().save = function () {
    saveCalls++;
    return origSave.call(this);
  };
  evaluate(
    { id: 'ht1', type: 'comp_halftone' },
    { buf: htCanvas },
    {
      modo: 'Trama cruzada',
      tamañoCelda: 10,
      ángulo: 30,
      colorClaro: '#ffffff',
      colorOscuro: '#111111',
      contraste: 1.2,
    },
    [g0],
    0,
    200,
    200,
  );
  assert.equal(saveCalls, 2);

  // gen_image, gen_shape_raster y comp_mirror_tile en 0x0 no deben invocar analyze ni drawImage
  const cImg0 = { buf: makeMockCanvas(0, 0) };
  cImg0.buf.getContext().drawImage = () => {
    throw new Error('no debe llamar drawImage en 0x0');
  };
  const rImg0 = evaluate(
    { id: 'img0', type: 'gen_image' },
    cImg0,
    { recursoId: 'Círculo', escala: 1 },
    [],
    0,
    0,
    0,
  );
  assert.ok(rImg0.I && rImg0.I.width === 0);
  assert.ok(rImg0.F instanceof Field2D);

  const rSr0 = evaluate(
    { id: 'sr0', type: 'gen_shape_raster' },
    cImg0,
    { rellenar: true, colorRelleno: '#111111' },
    [
      new PathSet().add(
        [
          [0, 0],
          [10, 10],
        ],
        false,
      ),
    ],
    0,
    0,
    0,
  );
  assert.ok(rSr0.I && rSr0.I.width === 0);
  assert.ok(rSr0.F instanceof Field2D);

  const rMt0 = evaluate(
    { id: 'mt0', type: 'comp_mirror_tile' },
    cImg0,
    { modo: 'Mosaico', repeticionesX: 2, repeticionesY: 2 },
    [makeMockCanvas(0, 0)],
    0,
    0,
    0,
  );
  assert.ok(rMt0.I && rMt0.I.width === 0);
});

test('regresión: memory.capture clona Field2D sin DataCloneError aunque tenga pic/picData adjuntos', () => {
  resetSessionProject(200, 200);
  session.project.graph.nodes = [
    {
      id: 'nf1',
      type: 'gen_noise_field',
      params: {
        algoritmo: 'Ondas seno',
        escalaX: 2,
        escalaY: 2,
        octavas: 2,
        velocidad: 0,
        semilla: 42,
        contraste: 1,
      },
    },
    {
      id: 'fl1',
      type: 'comp_field_logic',
      params: { operación: 'LERP', peso: 0.5, recortar01: true },
    },
    {
      id: 'pp1',
      type: 'out_paper',
      params: {
        colorFondo: '#ffffff',
        colorSecundario: '#ffffff',
        gradiente: 'Ninguno',
        textura: 'Ninguna',
        escalaTextura: 1,
        opacidadTextura: 0,
        viñeta: 0,
      },
    },
  ];
  session.project.graph.connections = [
    { fromNode: 'nf1', fromIndex: 0, toNode: 'fl1', toIndex: 0 },
    { fromNode: 'fl1', fromIndex: 0, toNode: 'fl1', toIndex: 1, delayed: true },
    { fromNode: 'fl1', fromIndex: 0, toNode: 'pp1', toIndex: 0 },
  ];
  session.project.graph.displayNodeId = 'pp1';

  assert.doesNotThrow(() => run(true));
  const field0 = session.cache.get('fl1').F;
  assert.ok(field0 instanceof Field2D);
  assert.ok(field0.pic, 'paint() en out_paper debe haber adjuntado field.pic');
  assert.throws(() => structuredClone(field0), { name: 'DataCloneError' });

  session.frame = 1;
  assert.doesNotThrow(() => run(true));
  const field1 = session.cache.get('fl1').F;
  assert.ok(field1 instanceof Field2D);
  assert.ok(Number.isFinite(field1.data[0]));
});
