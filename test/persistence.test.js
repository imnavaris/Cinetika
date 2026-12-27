import test from 'node:test';
import assert from 'node:assert/strict';

const storeMap = new Map();
Object.defineProperty(globalThis, 'localStorage', {
  value: {
    getItem: (k) => (storeMap.has(k) ? storeMap.get(k) : null),
    setItem: (k, v) => storeMap.set(k, String(v)),
    removeItem: (k) => storeMap.delete(k),
    clear: () => storeMap.clear(),
  },
  configurable: true,
});

if (typeof globalThis.location === 'undefined') {
  globalThis.location = { hash: '', search: '' };
}
if (typeof globalThis.devicePixelRatio === 'undefined') {
  globalThis.devicePixelRatio = 1;
}
if (typeof globalThis.document === 'undefined') {
  const makeCtx = (canvas) => ({
    canvas,
    imageSmoothingEnabled: true,
    imageSmoothingQuality: 'high',
    globalAlpha: 1,
    globalCompositeOperation: 'source-over',
    filter: 'none',
    fillStyle: '#000',
    strokeStyle: '#000',
    lineWidth: 1,
    font: '16px Archivo',
    textAlign: 'center',
    textBaseline: 'middle',
    save() {},
    restore() {},
    scale() {},
    translate() {},
    setTransform() {},
    resetTransform() {},
    transform() {},
    clearRect() {},
    fillRect() {},
    strokeRect() {},
    drawImage() {},
    fillText() {},
    strokeText() {},
    measureText: (t) => ({ width: String(t).length * 8 }),
    beginPath() {},
    moveTo() {},
    lineTo() {},
    stroke() {},
    arc() {},
    fill() {},
    setLineDash() {},
    createLinearGradient: () => ({ addColorStop() {} }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createPattern: () => ({}),
    createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
    putImageData() {},
    getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
  });
  const makeCanvas = (w = 400, h = 400) => ({
    width: w,
    height: h,
    style: {},
    clientWidth: w,
    clientHeight: h,
    getContext() {
      return (this._c ??= makeCtx(this));
    },
    toDataURL: () => 'data:image/png;base64,AA==',
  });
  const el = () => ({
    style: { setProperty() {}, removeProperty() {} },
    dataset: {},
    value: '',
    textContent: '',
    innerHTML: '',
    clientWidth: 800,
    clientHeight: 600,
    classList: { toggle() {}, add() {}, remove() {}, contains: () => false },
    setAttribute() {},
    getAttribute: () => null,
    closest: () => null,
    replaceChildren() {},
    appendChild() {},
    querySelector: () => null,
    querySelectorAll: () => [],
    getBoundingClientRect: () => ({ width: 400, height: 300 }),
  });
  const sheet = makeCanvas(400, 400);
  globalThis.document = {
    documentElement: { style: { setProperty() {} } },
    body: el(),
    createElement(tag) {
      return tag === 'canvas' ? makeCanvas(100, 100) : el();
    },
    getElementById() {
      return el();
    },
    querySelector(s) {
      if (s === '#sheet') return sheet;
      if (s === '#overlay') return makeCanvas(800, 600);
      return el();
    },
    querySelectorAll: () => [],
    addEventListener: () => {},
  };
  globalThis.getComputedStyle = () => ({
    getPropertyValue: () => '#60e4cc',
  });
  globalThis.window = globalThis;
}

const { PREF_DEFAULTS, pref, getPref, setPref, resetPrefs } = await import(
  '../src/editor/preferences.js'
);
const { session } = await import('../src/session.js');
const { mirror, restoreMirror } = await import('../src/editor/storage.js');
const { load } = await import('../src/editor/project.js');
const { seek, play, loopFrameBounds } = await import(
  '../src/editor/transport.js'
);
const { blank, blankProject } = await import('../src/editor/examples.js');
const { sound, audioUpdate } = await import('../src/media/audio.js');
const { validProject } = await import('../src/proyecto.js');

test('preferences.js persiste y restaura tipos booleanos, numéricos y cadenas', () => {
  localStorage.clear();
  assert.equal(getPref('theme'), PREF_DEFAULTS.theme);
  assert.equal(getPref('graphSnap'), false);
  assert.equal(getPref('graphGridSize'), 20);
  assert.equal(getPref('autoSaveMs'), 1500);

  setPref('theme', 'Swiss');
  setPref('accent', '#ff5500');
  setPref('graphSnap', true);
  setPref('graphGridSize', 40);
  setPref('autoSave', false);
  setPref('autoSaveMs', 5000);
  setPref('renderDpr', '2x');
  setPref('timelineSnap', true);
  setPref('uiSound', false);
  setPref('uiVolume', 0.6);
  setPref('defaultFormat', '16:9');
  setPref('defaultFps', 24);
  setPref('defaultBpm', 140);

  assert.equal(getPref('theme'), 'Swiss');
  assert.equal(getPref('accent'), '#ff5500');
  assert.equal(getPref('graphSnap'), true);
  assert.equal(getPref('graphGridSize'), 40);
  assert.equal(getPref('autoSave'), false);
  assert.equal(getPref('autoSaveMs'), 5000);
  assert.equal(getPref('renderDpr'), '2x');
  assert.equal(getPref('timelineSnap'), true);
  assert.equal(getPref('uiSound'), false);
  assert.equal(getPref('uiVolume'), 0.6);
  assert.equal(getPref('defaultFormat'), '16:9');
  assert.equal(getPref('defaultFps'), 24);
  assert.equal(getPref('defaultBpm'), 140);

  pref('slot1', 'comp_123');
  assert.equal(pref('slot1'), 'comp_123');

  resetPrefs();
  assert.equal(getPref('theme'), 'Orbit');
  assert.equal(getPref('graphSnap'), false);
  assert.equal(getPref('defaultFps'), 60);
});

test('preferences.js usa memPrefs como respaldo ante QuotaExceededError con datos obsoletos y resetPrefs() lo limpia', () => {
  localStorage.clear();
  setPref('grid', false);
  assert.equal(getPref('grid'), false);

  const origSetItem = localStorage.setItem;
  localStorage.setItem = () => {
    const err = new Error('QuotaExceededError');
    err.name = 'QuotaExceededError';
    throw err;
  };
  try {
    setPref('grid', true);
    assert.equal(getPref('grid'), true);
    resetPrefs();
    assert.equal(getPref('grid'), false);
  } finally {
    localStorage.setItem = origSetItem;
    resetPrefs();
  }
});

test('blankProject() respeta defaultFormat, defaultFps y defaultBpm mientras blank() es determinista', () => {
  localStorage.clear();
  try {
    setPref('defaultFormat', '16:9');
    setPref('defaultFps', 24);
    setPref('defaultBpm', 140);

    const p = blankProject('Estudio');
    assert.equal(p.canvas.preset, '16:9');
    assert.equal(p.canvas.width, 1920);
    assert.equal(p.canvas.height, 1080);
    assert.equal(p.canvas.fps, 24);
    assert.equal(p.canvas.bpm, 140);

    const det = blank('Determinista');
    assert.equal(det.canvas.preset, '4:5');
    assert.equal(det.canvas.width, 1080);
    assert.equal(det.canvas.height, 1350);
    assert.equal(det.canvas.fps, 60);
    assert.equal(det.canvas.bpm, 120);
  } finally {
    resetPrefs();
  }
});

test('session.js incluye las nuevas claves de estudio y configuración', () => {
  for (const key of [
    'grid',
    'gridSize',
    'graphSnap',
    'graphGridSize',
    'accent',
    'renderDpr',
    'autoSave',
    'autoSaveMs',
    'timelineSnap',
    'defaultFormat',
    'defaultFps',
    'defaultBpm',
    'timelineLoopIn',
    'timelineLoopOut',
    'timelineClip',
  ]) {
    assert.ok(key in session, `falta session.${key}`);
  }
});

test('mirror() omite thumbnailDataUrl al escribir localStorage["cinetika:last"]', () => {
  localStorage.clear();
  const snap = {
    schemaVersion: '1.0.0',
    id: 'p1',
    title: 'Proyecto espejo',
    thumbnailDataUrl: 'data:image/png;base64,' + 'A'.repeat(20000),
    canvas: { width: 1080, height: 1350, fps: 30, loopDuration: 5 },
    graph: {
      nodes: [
        { id: 'n1', type: 'gen_text', x: 0, y: 0, params: { tamaño: 24 } },
      ],
      connections: [],
    },
    timeline: { tracks: [] },
    charOverrides: {},
    projection: {
      corners: [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ],
    },
  };
  mirror(snap);
  const raw = localStorage.getItem('cinetika:last');
  assert.ok(raw, 'debe guardar espejo en localStorage');
  assert.equal(raw.includes('thumbnailDataUrl'), false);
  const restored = restoreMirror();
  assert.equal(restored.id, 'p1');
  assert.equal(restored.thumbnailDataUrl, undefined);
  assert.ok(snap.thumbnailDataUrl.startsWith('data:image/png'));
});

test('round-trip de proyecto sincroniza loopIn/loopOut, pistas muted y límites en seek()', () => {
  const project = {
    schemaVersion: '1.0.0',
    id: 'p_loop',
    title: 'Prueba Bucle',
    canvas: {
      width: 400,
      height: 400,
      fps: 30,
      loopDuration: 6,
      loopIn: 1,
      loopOut: 4,
    },
    graph: {
      nodes: [
        {
          id: 'n1',
          type: 'gen_text',
          x: 0,
          y: 0,
          params: {
            texto: 'Hola',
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
      ],
      connections: [],
    },
    timeline: {
      tracks: [
        {
          nodeId: 'n1',
          key: 'tamaño',
          curve: 'Lineal',
          muted: true,
          keys: [
            { t: 0, v: 20 },
            { t: 6, v: 80 },
          ],
        },
      ],
    },
    charOverrides: {},
    projection: {
      corners: [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ],
    },
  };

  assert.ok(validProject(project));
  load(project);

  assert.equal(session.timelineLoopIn, 1);
  assert.equal(session.timelineLoopOut, 4);
  assert.equal(session.project.timeline.tracks[0].muted, true);
  assert.equal(session.frame, 30);

  seek(0);
  assert.equal(session.frame, 0);

  seek(-10);
  assert.equal(session.frame, 0);

  seek(999);
  assert.equal(session.frame, 179);

  seek(75);
  assert.equal(session.frame, 75);

  seek(0);
  play(true);
  assert.equal(session.frame, 30);
  play(false);

  session.timelineLoopIn = null;
  session.timelineLoopOut = null;
  assert.deepEqual(loopFrameBounds(), { minFrame: 30, maxFrame: 119 });

  session.timelineLoopIn = 4;
  session.timelineLoopOut = 2;
  assert.deepEqual(loopFrameBounds(), { minFrame: 0, maxFrame: 179 });
});

test('load() tolera proyectos parciales sin charOverrides/timeline y completa defaults de node.params', () => {
  const partial = {
    schemaVersion: '1.0.0',
    id: 'p_partial',
    title: 'Parcial',
    canvas: {
      width: 400,
      height: 400,
      fps: 30,
      loopDuration: 4,
    },
    graph: {
      nodes: [
        { id: 'n1', type: 'gen_text', x: 0, y: 0, params: { tamaño: 42 } },
      ],
      connections: [],
    },
    projection: {
      corners: [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ],
    },
  };
  load(partial);
  assert.deepEqual(session.project.charOverrides, {});
  assert.deepEqual(session.project.timeline, { tracks: [] });
  assert.equal(session.project.graph.nodes[0].params.tamaño, 42);
  assert.equal(session.project.graph.nodes[0].params.color, '#111111');
  assert.equal(session.project.graph.nodes[0].params.texto, 'Texto');
});

test('audio.js opera sin errores en modo headless y respeta uiSound/uiVolume', () => {
  localStorage.clear();
  session.volume = 0.4;
  session.muted = true;
  audioUpdate();
  assert.equal(getPref('uiVolume'), 0.4);
  assert.equal(getPref('uiSound'), false);
  assert.doesNotThrow(() => sound('ui_click'));
});
