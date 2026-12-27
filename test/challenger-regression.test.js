import test from 'node:test';
import assert from 'node:assert/strict';

function createMockCtx(canvasObj) {
  return {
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
    imageSmoothingQuality: 'high',
    save() {},
    restore() {},
    setTransform() {},
    transform() {},
    resetTransform() {},
    translate() {},
    rotate() {},
    scale() {},
    clearRect() {},
    fillRect() {},
    strokeRect() {},
    beginPath() {},
    closePath() {},
    moveTo() {},
    lineTo() {},
    arc() {},
    rect() {},
    clip() {},
    fill() {},
    stroke() {},
    fillText() {},
    strokeText() {},
    setLineDash() {},
    drawImage() {},
    measureText(str) {
      return { width: String(str || '').length * 8 };
    },
    createLinearGradient: () => ({ addColorStop() {} }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createPattern: () => ({}),
    createImageData: (w, h) => ({
      width: Math.max(0, w | 0),
      height: Math.max(0, h | 0),
      data: new Uint8ClampedArray(Math.max(0, w | 0) * Math.max(0, h | 0) * 4),
    }),
    getImageData: (x, y, w, h) => ({
      width: Math.max(0, w | 0),
      height: Math.max(0, h | 0),
      data: new Uint8ClampedArray(Math.max(0, w | 0) * Math.max(0, h | 0) * 4),
    }),
    putImageData() {},
  };
}

function makeMockCanvas(w = 100, h = 100) {
  const c = {
    width: w,
    height: h,
    style: { setProperty() {} },
    classList: { toggle() {}, add() {}, remove() {}, contains: () => false },
    append() {},
    prepend() {},
    remove() {},
    closest: () => null,
    querySelector: () => null,
    querySelectorAll: () => [],
    getBoundingClientRect: () => ({
      left: 0,
      top: 0,
      width: w,
      height: h,
      right: w,
      bottom: h,
    }),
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

const { defaults } = await import('../src/grafos.js');
const { evaluate } = await import('../src/engine/evaluate.js');
const { session } = await import('../src/session.js');
const { blank } = await import('../src/editor/examples.js');
const { make } = await import('../src/engine/graph.js');
const { GlyphSet } = await import('../src/engine/glyphs.js');
const { Field2D } = await import('../src/geometria.js');
const { validProject } = await import('../src/proyecto.js');
const { getPref, setPref } = await import('../src/editor/preferences.js');
const { load } = await import('../src/editor/project.js');

test('regresión: gen_dial y gen_polar_rings con radio 0 no producen NaN', () => {
  session.project = blank('radio-cero');
  const dial = make(2, { radio: 0 });
  const rDial = evaluate(dial, {}, dial.params, [], 0, 1080, 1350);
  for (let i = 0; i < rDial.G.count; i++) {
    assert.ok(Number.isFinite(rDial.G.x[i]), `gen_dial x[${i}] es NaN`);
    assert.ok(Number.isFinite(rDial.G.y[i]), `gen_dial y[${i}] es NaN`);
    assert.ok(Number.isFinite(rDial.G.rot[i]), `gen_dial rot[${i}] es NaN`);
  }

  const polar = make(9, {
    anillos: [
      {
        texto: 'ABC',
        radio: 0,
        ánguloInicio: 0,
        invertirLectura: false,
        tamaño: 24,
        peso: 700,
        tracking: 0,
      },
    ],
  });
  const rPolar = evaluate(polar, {}, polar.params, [], 0, 1080, 1350);
  for (let i = 0; i < rPolar.G.count; i++) {
    assert.ok(Number.isFinite(rPolar.G.x[i]), `gen_polar_rings x[${i}] es NaN`);
    assert.ok(Number.isFinite(rPolar.G.y[i]), `gen_polar_rings y[${i}] es NaN`);
  }
});

test('regresión: mod_color con menos de 2 paradas no lanza TypeError', () => {
  session.project = blank('color-una-parada');
  const g = new GlyphSet();
  g.add('A', defaults(0), 500, 500, 0, 0, 0, 0);
  const colorNode = make(19, { paradas: ['#112233'] });
  assert.doesNotThrow(() => {
    const res = evaluate(colorNode, {}, colorNode.params, [g], 0, 1080, 1350);
    assert.equal(res.G.count, 1);
  });
});

test('regresión: lienzo 0x0 en expr_audio_midi y gen_voronoi_type con campo no produce NaN', () => {
  session.project = blank('lienzo-cero');
  session.project.canvas.width = 0;
  session.project.canvas.height = 0;

  const midiNode = make(29, { fuente: 'Cursor X' });
  const rMidi = evaluate(midiNode, {}, midiNode.params, [], 0, 0, 0);
  assert.ok(
    Number.isFinite(rMidi.S),
    `expr_audio_midi S=${rMidi.S} en lienzo 0x0`,
  );

  const voronoi = make(37, { cantidad: 8 });
  const f = new Field2D(16, 16);
  const rVor = evaluate(voronoi, {}, voronoi.params, [f], 0, 0, 0);
  for (let i = 0; i < rVor.G.count; i++) {
    assert.ok(
      Number.isFinite(rVor.G.scaleX[i]),
      `gen_voronoi_type scaleX[${i}] es NaN en lienzo 0x0`,
    );
  }
});

test('regresión: expr_lfo con división 0/0 no produce NaN', () => {
  session.project = blank('lfo-div-cero');
  const lfo = make(27, { modoFrecuencia: 'División BPM', división: '0/0' });
  const res = evaluate(lfo, {}, lfo.params, [], 1, 1080, 1350);
  assert.ok(Number.isFinite(res.S), `expr_lfo S=${res.S} con división 0/0`);
});

test('regresión: mod_physics con fps=0 o lienzo 0x0 en modo envolver no produce NaN', () => {
  session.project = blank('fisica-limites');
  const g = new GlyphSet();
  g.add('A', defaults(0), 100, 100, 0, 0, 0, 0);

  const prevFps = session.project.canvas.fps;
  session.project.canvas.fps = 0;
  try {
    const physFps0 = make(17, { límitesLienzo: 'rebote' });
    const rFps0 = evaluate(physFps0, {}, physFps0.params, [g], 0.5, 1080, 1350);
    assert.ok(
      Number.isFinite(rFps0.G.x[0]) && Number.isFinite(rFps0.G.y[0]),
      `mod_physics fps=0 produjo x=${rFps0.G.x[0]}, y=${rFps0.G.y[0]}`,
    );
  } finally {
    session.project.canvas.fps = prevFps;
  }

  session.project.canvas.width = 0;
  session.project.canvas.height = 0;
  const physWrap0 = make(17, { límitesLienzo: 'envolver' });
  const rWrap0 = evaluate(physWrap0, {}, physWrap0.params, [g], 0.5, 0, 0);
  assert.ok(
    Number.isFinite(rWrap0.G.x[0]) && Number.isFinite(rWrap0.G.y[0]),
    `mod_physics 0x0 envolver produjo x=${rWrap0.G.x[0]}, y=${rWrap0.G.y[0]}`,
  );
});

test('regresión: preferences usa memPrefs cuando localStorage.setItem falla por cuota', () => {
  const prevStorage = globalThis.localStorage;
  const backing = new Map([
    ['etn_grid', 'false'],
    ['ck:grid', 'false'],
  ]);
  globalThis.localStorage = {
    getItem: (k) => (backing.has(k) ? backing.get(k) : null),
    setItem() {
      const err = new Error('QuotaExceededError');
      err.name = 'QuotaExceededError';
      throw err;
    },
    removeItem: (k) => backing.delete(k),
  };
  try {
    setPref('grid', true);
    assert.equal(getPref('grid'), true);
  } finally {
    globalThis.localStorage = prevStorage;
  }
});

test('regresión: load() tolera proyectos parciales sin charOverrides ni color explícito', () => {
  const partial = {
    schemaVersion: '1.0.0',
    id: 'parcial-1',
    title: 'Parcial',
    canvas: { width: 400, height: 400, fps: 30, loopDuration: 5 },
    graph: {
      nodes: [
        {
          id: 'n1',
          type: 'gen_text',
          x: 0,
          y: 0,
          params: { texto: 'HI', tamaño: 24 },
        },
        { id: 'n2', type: 'out_canvas', x: 200, y: 0, params: {} },
      ],
      connections: [
        {
          id: 'c1',
          fromNode: 'n1',
          fromIndex: 0,
          toNode: 'n2',
          toIndex: 0,
        },
      ],
    },
  };
  assert.doesNotThrow(() => load(partial));
});

test('regresión: validProject rechaza canvas.bpm inválido y tracks sin key string', () => {
  const base = blank('valid-bpm-track');
  base.graph.nodes.push({
    id: 'n1',
    type: 'gen_text',
    x: 0,
    y: 0,
    params: defaults(0),
  });
  for (const badBpm of [0, -10, NaN]) {
    const p = structuredClone(base);
    p.canvas.bpm = badBpm;
    assert.equal(
      validProject(p),
      false,
      `validProject aceptó canvas.bpm=${badBpm}`,
    );
  }
  const pBadTrack = structuredClone(base);
  pBadTrack.timeline.tracks.push({
    nodeId: 'n1',
    key: 123,
    keys: [{ t: 0, v: 24 }],
  });
  assert.equal(
    validProject(pBadTrack),
    false,
    'validProject aceptó track con key numérico',
  );
});
