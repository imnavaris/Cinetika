import test from 'node:test';
import assert from 'node:assert/strict';

const lsStore = new Map();
Object.defineProperty(globalThis, 'localStorage', {
  value: {
    getItem: (k) => (lsStore.has(k) ? lsStore.get(k) : null),
    setItem: (k, v) => lsStore.set(k, String(v)),
    removeItem: (k) => lsStore.delete(k),
    clear: () => lsStore.clear(),
  },
  configurable: true,
});
globalThis.location ??= { hash: '', search: '' };
globalThis.devicePixelRatio ??= 1;
globalThis.innerWidth = 1440;
globalThis.innerHeight = 900;
globalThis.getComputedStyle ??= () => ({
  getPropertyValue: () => '#60e4cc',
});

const mockEls = new Map();
function makeEl(tag = 'div') {
  const el = {
    tagName: tag.toUpperCase(),
    style: {
      setProperty(k, v) {
        this[k] = v;
      },
      removeProperty(k) {
        delete this[k];
      },
    },
    dataset: {},
    value: '',
    textContent: '',
    innerHTML: '',
    options: [],
    clientWidth: 800,
    clientHeight: 600,
    width: 800,
    height: 600,
    children: [],
    classList: {
      _set: new Set(),
      add(...a) {
        a.forEach((x) => this._set.add(x));
      },
      remove(...a) {
        a.forEach((x) => this._set.delete(x));
      },
      toggle(x, f) {
        if (f === undefined)
          this._set.has(x) ? this._set.delete(x) : this._set.add(x);
        else f ? this._set.add(x) : this._set.delete(x);
      },
      contains(x) {
        return this._set.has(x);
      },
    },
    setAttribute(k, v) {
      this[k] = String(v);
    },
    getAttribute(k) {
      return this[k] ?? null;
    },
    addEventListener() {},
    removeEventListener() {},
    focus() {},
    blur() {},
    select() {},
    close() {
      this.open = false;
    },
    showModal() {
      this.open = true;
    },
    closest() {
      return null;
    },
    querySelector(s) {
      return querySel(s);
    },
    querySelectorAll() {
      return [];
    },
    toDataURL() {
      return 'data:image/png;base64,';
    },
    getContext() {
      return {
        canvas: el,
        save() {},
        restore() {},
        scale() {},
        translate() {},
        rotate() {},
        setTransform() {},
        resetTransform() {},
        transform() {},
        clearRect() {},
        fillRect() {},
        strokeRect() {},
        beginPath() {},
        closePath() {},
        moveTo() {},
        lineTo() {},
        stroke() {},
        fill() {},
        arc() {},
        rect() {},
        clip() {},
        drawImage() {},
        fillText() {},
        setLineDash() {},
        measureText: (t) => ({ width: String(t).length * 8 }),
        createLinearGradient: () => ({ addColorStop() {} }),
        createRadialGradient: () => ({ addColorStop() {} }),
        getImageData: (x, y, w, h) => ({
          width: w,
          height: h,
          data: new Uint8ClampedArray(w * h * 4),
        }),
        putImageData() {},
      };
    },
    getBoundingClientRect() {
      return {
        left: 0,
        top: 0,
        width: 800,
        height: 600,
        right: 800,
        bottom: 600,
      };
    },
  };
  return el;
}
function querySel(s) {
  if (!mockEls.has(s)) mockEls.set(s, makeEl());
  return mockEls.get(s);
}
if (!globalThis.document) {
  globalThis.document = {
    documentElement: makeEl('html'),
    body: makeEl('body'),
    activeElement: null,
    fonts: { load: async () => [], add() {}, delete() {} },
    getElementById: (id) => querySel('#' + id),
    querySelector: querySel,
    querySelectorAll: () => [],
    createElement: (t) => makeEl(t),
    createElementNS: () => makeEl('svg'),
    addEventListener() {},
  };
}
globalThis.window ??= {
  innerWidth: 1440,
  innerHeight: 900,
  addEventListener() {},
  removeEventListener() {},
};

const { session } = await import('../src/session.js');
const { blank, finish } = await import('../src/editor/examples.js');
const { make, connect, edges, nodes } = await import('../src/engine/graph.js');
const { add, stackMove } = await import('../src/editor/operators.js');
const { act } = await import('../src/editor/actions.js');
const { seek } = await import('../src/editor/transport.js');
const { setPref, resetPrefs } = await import('../src/editor/preferences.js');
const { applyPreferences } = await import('../src/components/workspace.js');
const { load } = await import('../src/editor/project.js');
const { editorCurva } = await import('../src/ui/keyframe.js');
const { copiarSeleccion, pegar } = await import('../src/editor/clipboard.js');
const { removeSelected } = await import('../src/editor/delete.js');

test('regresión: guardarKey y editorCurva convierten índice c a número y no duplican cuadros clave', async () => {
  const p = blank('keyframe-modal-edit');
  session.project = p;
  const txt = make(0);
  finish(txt);
  session.selected = txt.id;
  p.timeline.tracks = [
    {
      nodeId: txt.id,
      key: 'tamaño',
      curve: 'Lineal',
      keys: [
        { t: 1, v: 20 },
        { t: 5, v: 80 },
      ],
    },
  ];

  // Simula el argumento string proveniente de data-act="editKey:0:0"
  editorCurva(0, '0');
  const html = querySel('#content').innerHTML;
  const pathMatch = html.match(/<path d="([^"]*)"/);
  assert.ok(
    pathMatch && pathMatch[1].length > 0,
    'editorCurva(0, "0") debe dibujar el segmento hacia el cuadro clave siguiente',
  );

  querySel('#keytime').value = '2.5';
  querySel('#keyval').value = '40';
  querySel('#keyCurve').value = 'Lineal';
  await act('guardarKey', '0', '0');

  assert.equal(
    p.timeline.tracks[0].keys.length,
    2,
    'guardarKey debe actualizar el cuadro clave 0 sin duplicarlo',
  );
  assert.deepEqual(p.timeline.tracks[0].keys, [
    { t: 2.5, v: 40 },
    { t: 5, v: 80 },
  ]);
});

test('regresión: stackMove rechaza reordenamientos incompatibles y hace rollback limpio', () => {
  const p = blank('stack-incompatible');
  session.project = p;
  const txt = make(0);
  const tr = make(12); // G:G
  const paper = make(31); // A:I
  const out = make(33); // A:
  connect(txt, tr, 0);
  connect(tr, paper, 0);
  connect(paper, out, 0);

  const beforeTypes = nodes().map((n) => n.type);
  const beforeEdges = edges().map((e) => ({
    from: e.fromNode,
    to: e.toNode,
    patch: !!e.patch,
  }));

  // Intentar mover mod_transform (G:G) después de out_canvas (A:) es incompatible
  stackMove(tr, out);

  assert.deepEqual(
    nodes().map((n) => n.type),
    beforeTypes,
    'stackMove debe revertir el orden cuando el tipo de entrada es incompatible',
  );
  assert.deepEqual(
    edges().map((e) => ({
      from: e.fromNode,
      to: e.toNode,
      patch: !!e.patch,
    })),
    beforeEdges,
    'stackMove no debe crear conexiones patch inválidas al revertir',
  );
});

test('regresión: add(38) multi-salida FI no sobrescribe una conexión P->P existente con patch F->P', () => {
  const p = blank('add-fi-downstream');
  session.project = p;
  const txt = make(0);
  const shape = make(5); // :PF
  const onPath = make(8); // GP:G
  const out = make(33); // A:
  connect(txt, onPath, 0);
  connect(shape, onPath, 1);
  connect(onPath, out, 0);
  session.selected = shape.id;

  add(38); // gen_shape_raster P:FI

  const edgeToPathIn = edges().find(
    (e) => e.toNode === onPath.id && e.toIndex === 1,
  );
  assert.equal(
    edgeToPathIn?.fromNode,
    shape.id,
    'add(38) no debe romper la conexión P->P de gen_svg_shape hacia geo_text_on_path',
  );
  assert.equal(Boolean(edgeToPathIn?.patch), false);
});

test('regresión: seek() permite mover el cabezal fuera de [loopIn, loopOut] para editar o ampliar el rango', async () => {
  const p = blank('loop-seek');
  p.canvas.loopIn = 3;
  p.canvas.loopOut = 6;
  load(p);

  seek(60); // 1.0 s (antes de loopIn = 3.0 s)
  assert.equal(
    session.frame,
    60,
    'seek() debe permitir posicionar el cabezal antes de loopIn para editar o mover el inicio del bucle',
  );
  await act('setLoopIn');
  assert.equal(session.project.canvas.loopIn, 1);
});

test('regresión: case "new" / blankProject respeta defaultFormat, defaultFps y defaultBpm', async () => {
  try {
    setPref('defaultFormat', '16:9');
    setPref('defaultFps', 24);
    setPref('defaultBpm', 140);
    applyPreferences();

    await act('new');
    assert.equal(session.project.canvas.preset, '16:9');
    assert.equal(session.project.canvas.width, 1920);
    assert.equal(session.project.canvas.height, 1080);
    assert.equal(session.project.canvas.fps, 24);
    assert.equal(session.project.canvas.bpm, 140);
  } finally {
    resetPrefs();
    applyPreferences();
  }
});

test('regresión: acciones sobre grafo vacío (more, resetSignal) no lanzan TypeError', async () => {
  session.project = blank('empty-graph');
  session.selected = undefined;
  session.selection = [];
  session.graphSel.clear();
  session.cache.clear();

  await assert.doesNotReject(() => act('more'));
  await assert.doesNotReject(() => act('resetSignal'));
});

test('regresión: clipboard y delete manejan selección múltiple sin corrupción con session.selection', () => {
  const p = blank('clip-del');
  session.project = p;
  const a = make(0);
  const b = make(12);
  connect(a, b, 0);
  finish(b);

  session.selection = [0];
  session.graphSel = new Set([a.id, b.id]);
  copiarSeleccion();
  assert.equal(session.portapapeles?.nodos?.length, 2);

  const before = nodes().length;
  pegar();
  assert.equal(nodes().length, before + 2);
  assert.deepEqual(session.selection, []);
  assert.equal(session.graphSel.size, 2);

  removeSelected();
  assert.equal(nodes().length, before);
  assert.equal(session.graphSel.size, 0);
});
