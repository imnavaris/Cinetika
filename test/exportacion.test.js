import test from 'node:test';
import assert from 'node:assert/strict';
import { csv } from '../src/exportacion.js';

function makeMockCtx(canvas) {
  const calls = [],
    draws = [];
  let transform = [1, 0, 0, 1, 0, 0];
  return {
    canvas,
    calls,
    draws,
    imageSmoothingEnabled: false,
    imageSmoothingQuality: 'low',
    globalAlpha: 1,
    globalCompositeOperation: 'source-over',
    filter: 'none',
    fillStyle: '#000',
    strokeStyle: '#000',
    lineWidth: 1,
    font: '16px Archivo',
    textAlign: 'center',
    textBaseline: 'middle',
    save() {
      calls.push(['save']);
    },
    restore() {
      calls.push(['restore']);
    },
    scale(x, y) {
      calls.push(['scale', x, y]);
    },
    translate(x, y) {
      calls.push(['translate', x, y]);
    },
    setTransform(...args) {
      transform = args.slice(0, 6);
    },
    resetTransform() {
      transform = [1, 0, 0, 1, 0, 0];
    },
    transform() {},
    clearRect() {},
    fillRect(x, y, w, h) {
      calls.push(['fillRect', x, y, w, h]);
    },
    drawImage(...args) {
      calls.push(['drawImage', ...args.slice(1)]);
      draws.push({
        img: args[0],
        args: args.slice(1),
        transform: [...transform],
      });
    },
    fillText(text, x, y) {
      calls.push(['fillText', text, x, y]);
    },
    strokeText(text, x, y) {
      calls.push(['strokeText', text, x, y]);
    },
    measureText(t) {
      return { width: String(t).length * 8 };
    },
    beginPath() {},
    moveTo() {},
    lineTo() {},
    stroke() {},
    arc() {},
    fill() {},
    setLineDash() {},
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
      return { data: new Uint8ClampedArray(w * h * 4) };
    },
    putImageData() {},
    getImageData(x, y, w, h) {
      return { data: new Uint8ClampedArray(w * h * 4) };
    },
  };
}

function makeMockCanvas(w = 100, h = 100) {
  const c = {
    width: w,
    height: h,
    style: {},
    clientWidth: w,
    clientHeight: h,
    _ctx: null,
    getContext() {
      return (this._ctx ??= makeMockCtx(this));
    },
    toDataURL() {
      return 'data:image/png;base64,AA==';
    },
    toBlob(cb, type) {
      cb(new Blob([new Uint8Array([1, 2, 3])], { type }));
    },
  };
  return c;
}

if (typeof globalThis.location === 'undefined') {
  globalThis.location = { hash: '', search: '' };
}
if (typeof globalThis.devicePixelRatio === 'undefined') {
  globalThis.devicePixelRatio = 1;
}
if (typeof globalThis.document === 'undefined') {
  const memLS = new Map();
  Object.defineProperty(globalThis, 'localStorage', {
    value: {
      getItem: (k) => (memLS.has(k) ? memLS.get(k) : null),
      setItem: (k, v) => memLS.set(k, String(v)),
      removeItem: (k) => memLS.delete(k),
      clear: () => memLS.clear(),
    },
    configurable: true,
  });
  const sheet = makeMockCanvas(400, 500);
  const el = {
    style: {},
    dataset: {},
    textContent: '',
    innerHTML: '',
    clientWidth: 800,
    clientHeight: 600,
    classList: { toggle() {}, add() {}, remove() {}, contains: () => false },
    querySelector: () => null,
    querySelectorAll: () => [],
    getBoundingClientRect: () => ({ width: 400, height: 300 }),
  };
  globalThis.document = {
    documentElement: { style: { setProperty() {} } },
    body: { ...el },
    createElement(tag) {
      if (tag === 'canvas') return makeMockCanvas(100, 100);
      return { ...el, click() {} };
    },
    getElementById() {
      return { ...el };
    },
    querySelector(s) {
      if (s === '#sheet') return sheet;
      if (s === '#overlay') return makeMockCanvas(800, 600);
      return { ...el };
    },
    querySelectorAll: () => [],
    addEventListener: () => {},
  };
  globalThis.window = globalThis;
}

const g = {
  count: 2,
  charCodes: [65, 34],
  wordIds: [0, 1],
  lineIds: [0, 0],
  x: [1, 2],
  y: [3, 4],
  rot: [0, Math.PI],
  scaleX: [1, 1],
  scaleY: [1, 1],
  size: [10, 10],
  alpha: [1, 1],
  r: [255, 0],
  g: [0, 255],
  b: [0, 0],
  char(i) {
    return String.fromCodePoint(this.charCodes[i]);
  },
};

test('csv header', () => {
  assert.equal(
    csv(g).split('\r\n')[0],
    'index,char,wordId,lineId,x,y,rotDeg,scaleX,scaleY,size,alpha,hexColor',
  );
});

test('csv filas', () => {
  const lines = csv(g).split('\r\n');
  assert.equal(lines.length, 3);
  assert.equal(lines[1], '0,"A",0,0,1,3,0,1,1,10,1,#ff0000');
});

test('csv quoting', () => {
  const lines = csv(g).split('\r\n');
  assert.equal(lines[2], '1,"""",1,0,2,4,180,1,1,10,1,#00ff00');
});

test('csv count=0 solo header', () => {
  assert.equal(csv({ ...g, count: 0 }), csv(g).split('\r\n')[0]);
});

test('csv conserva saltos de línea dentro del campo', () => {
  const newline = {
    ...g,
    count: 1,
    charCodes: [10],
    char(i) {
      return String.fromCodePoint(this.charCodes[i]);
    },
  };
  const row = csv(newline).split('\r\n')[1];
  assert.equal(row, '0,"\n",0,0,1,3,0,1,1,10,1,#ff0000');
});

test('svg() emite stroke-linejoin="round", PathSet M/L/Z y gradientes en <defs>', async () => {
  const { svg } = await import('../src/media/files.js');
  const { session } = await import('../src/session.js');
  const { GlyphSet } = await import('../src/engine/glyphs.js');
  const { PathSet } = await import('../src/geometria.js');

  const gs = new GlyphSet(8);
  gs.add(
    'A',
    { fuente: 'Inter', peso: 600, tamaño: 40, color: '#112233' },
    50,
    60,
    0,
    0,
    0,
  );
  gs.strokeWidth[0] = 2;

  const ps = new PathSet().add(
    [
      [10, 20],
      [110, 20],
      [110, 120],
    ],
    true,
  );

  session.transparent = false;
  session.cache = new Map([['p1', { P: ps }]]);
  session.project = {
    title: 'Prueba SVG',
    canvas: { width: 400, height: 500, fps: 30, loopDuration: 5 },
    graph: {
      nodes: [
        {
          id: 'bg',
          type: 'out_paper',
          params: {
            colorFondo: '#111111',
            gradiente: 'Lineal',
            colorSecundario: '#eeeeee',
          },
        },
      ],
      connections: [],
    },
  };

  const outLinear = svg(gs, true);
  assert.match(outLinear, /<defs><linearGradient id="bgGrad"/);
  assert.match(outLinear, /fill="url\(#bgGrad\)"/);
  assert.match(outLinear, /stroke-linejoin="round"/);
  assert.match(outLinear, /stroke-linecap="round"/);
  assert.match(outLinear, /d="M 10 20 L 110 20 L 110 120 L 10 20 Z"/);

  session.project.graph.nodes[0].params.gradiente = 'Radial';
  const outRadial = svg(gs, false);
  assert.match(outRadial, /<defs><radialGradient id="bgGrad"/);
});

test('renderRasterScaled renderiza GlyphSet 2× de forma nítida con imageSmoothingQuality high', async () => {
  const { renderRasterScaled } = await import('../src/media/encode.js');
  const { session } = await import('../src/session.js');
  const { GlyphSet } = await import('../src/engine/glyphs.js');

  const gs = new GlyphSet(4);
  gs.add(
    'K',
    { fuente: 'Inter', peso: 700, tamaño: 50, color: '#111111' },
    100,
    120,
    0,
    0,
    0,
  );

  session.transparent = false;
  session.output = gs;
  session.finalG = gs;
  session.cache = new Map();
  session.project = {
    canvas: { width: 400, height: 500, fps: 30, loopDuration: 5 },
    graph: { nodes: [], connections: [] },
  };

  const target = makeMockCanvas(800, 1000);
  const cq = target.getContext('2d');
  renderRasterScaled(cq, 2, 400, 500, 800, 1000);

  assert.equal(cq.imageSmoothingEnabled, true);
  assert.equal(cq.imageSmoothingQuality, 'high');
  assert.ok(
    cq.calls.some((c) => c[0] === 'fillRect' && c[3] === 800 && c[4] === 1000),
  );
  assert.ok(
    cq.calls.some((c) => c[0] === 'drawImage'),
    'debe rasterizar los glifos escalados 2× en lugar de escalar #sheet',
  );
});

test('renderRasterScaled re-renderiza pipelines HTMLCanvasElement a cw×ch y respeta out_paper en bypass', async () => {
  const { renderRasterScaled } = await import('../src/media/encode.js');
  const { run } = await import('../src/engine/render.js');
  const { session } = await import('../src/session.js');
  const { defaults } = await import('../src/grafos.js');
  const { GlyphSet } = await import('../src/engine/glyphs.js');

  // 1. Pipeline con salida canvas (out_postfx) a 2× debe re-evaluar a 800×1000 y restaurar 400×500
  session.transparent = false;
  session.frame = 0;
  session.cache = new Map();
  session.project = {
    schemaVersion: '1.0.0',
    canvas: {
      width: 400,
      height: 500,
      fps: 30,
      bpm: 120,
      loopDuration: 5,
    },
    graph: {
      nodes: [
        {
          id: 'g1',
          type: 'gen_text',
          x: 0,
          y: 0,
          params: { ...defaults(0), texto: 'HI', tamaño: 40 },
        },
        {
          id: 'pf',
          type: 'out_postfx',
          x: 100,
          y: 0,
          params: { ...defaults(32), resplandor: 0 },
        },
        {
          id: 'out',
          type: 'out_canvas',
          x: 200,
          y: 0,
          params: defaults(33),
        },
      ],
      connections: [
        { fromNode: 'g1', fromIndex: 0, toNode: 'pf', toIndex: 0 },
        { fromNode: 'pf', fromIndex: 0, toNode: 'out', toIndex: 0 },
      ],
      displayNodeId: 'out',
    },
    charOverrides: {},
    timeline: { tracks: [] },
    projection: { corners: [] },
  };
  run(true);
  const draws1x = session.output.getContext('2d').draws.slice();
  const sheetRef = document.querySelector('#sheet');
  const target = makeMockCanvas(800, 1000);
  const cq = target.getContext('2d');
  renderRasterScaled(cq, 2, 400, 500, 800, 1000);

  assert.equal(session.exportScale, 1);
  assert.equal(session.project.canvas.width, 400);
  assert.equal(session.project.canvas.height, 500);
  assert.equal(session.output.width, 400);
  assert.equal(session.output.height, 500);
  const drawCalls = cq.calls.filter((c) => c[0] === 'drawImage');
  assert.equal(drawCalls.length, 1);
  assert.deepEqual(drawCalls[0], ['drawImage', 0, 0, 800, 1000]);
  const out2x = cq.draws[0].img;
  assert.equal(out2x.width, 800);
  assert.equal(out2x.height, 1000);
  const draws2x = out2x.getContext('2d').draws;
  assert.equal(draws2x.length, draws1x.length);
  for (let i = 0; i < draws1x.length; i++) {
    assert.equal(draws2x[i].img.width, draws1x[i].img.width * 2);
    assert.equal(draws2x[i].img.height, draws1x[i].img.height * 2);
    const cx1 = draws1x[i].transform[4] + draws1x[i].img.width / 2;
    const cy1 = draws1x[i].transform[5] + draws1x[i].img.height / 2;
    const cx2 = draws2x[i].transform[4] + draws2x[i].img.width / 2;
    const cy2 = draws2x[i].transform[5] + draws2x[i].img.height / 2;
    assert.ok(Math.abs(cx2 - cx1 * 2) < 1e-4);
    assert.ok(Math.abs(cy2 - cy1 * 2) < 1e-4);
  }
  assert.notEqual(sheetRef.width, 800);

  // 2. out_paper con bypass=true no debe dibujar textura/fondo de papel y debe escalar glifos 2×
  session.cache = new Map();
  session.project.graph.nodes = [
    {
      id: 'g1',
      type: 'gen_text',
      x: 0,
      y: 0,
      params: { ...defaults(0), texto: 'HI', tamaño: 40 },
    },
    {
      id: 'pp',
      type: 'out_paper',
      x: 100,
      y: 0,
      bypass: true,
      params: { ...defaults(31), colorFondo: '#ff0055' },
    },
    {
      id: 'out',
      type: 'out_canvas',
      x: 200,
      y: 0,
      params: defaults(33),
    },
  ];
  session.project.graph.connections = [
    { fromNode: 'g1', fromIndex: 0, toNode: 'pp', toIndex: 0 },
    { fromNode: 'pp', fromIndex: 0, toNode: 'out', toIndex: 0 },
  ];
  run(true);
  const bypassDraws1x = session.output.getContext('2d').draws.slice();
  const targetBypass = makeMockCanvas(800, 1000);
  const cqb = targetBypass.getContext('2d');
  renderRasterScaled(cqb, 2, 400, 500, 800, 1000);
  assert.equal(session.exportScale, 1);
  assert.equal(
    cqb.calls.some((c) => c[0] === 'fillRect'),
    false,
    'out_paper en bypass conectado no debe pintar fondo',
  );
  const bypassOut2x = cqb.draws[0].img;
  assert.equal(bypassOut2x.width, 800);
  assert.equal(bypassOut2x.height, 1000);
  const bypassDraws2x = bypassOut2x.getContext('2d').draws;
  assert.equal(bypassDraws2x.length, bypassDraws1x.length);
  for (let i = 0; i < bypassDraws1x.length; i++) {
    assert.equal(bypassDraws2x[i].img.width, bypassDraws1x[i].img.width * 2);
    assert.equal(bypassDraws2x[i].img.height, bypassDraws1x[i].img.height * 2);
    const cx1 = bypassDraws1x[i].transform[4] + bypassDraws1x[i].img.width / 2;
    const cy1 = bypassDraws1x[i].transform[5] + bypassDraws1x[i].img.height / 2;
    const cx2 = bypassDraws2x[i].transform[4] + bypassDraws2x[i].img.width / 2;
    const cy2 = bypassDraws2x[i].transform[5] + bypassDraws2x[i].img.height / 2;
    assert.ok(Math.abs(cx2 - cx1 * 2) < 1e-4);
    assert.ok(Math.abs(cy2 - cy1 * 2) < 1e-4);
  }

  // 3. out_paper desconectado con bypass=true tampoco debe invocar paper() sobre GlyphSet
  const gs = new GlyphSet(4);
  gs.add('K', defaults(0), 100, 120, 0, 0, 0);
  session.output = gs;
  session.finalG = gs;
  session.project.graph.connections = [];
  const targetGsBypass = makeMockCanvas(800, 1000);
  const cqgb = targetGsBypass.getContext('2d');
  renderRasterScaled(cqgb, 2, 400, 500, 800, 1000);
  assert.equal(cqgb.fillStyle, '#ffffff');
});

test('svg() convierte coordenadas no finitas a 0 mediante fmtCoord', async () => {
  const { svg } = await import('../src/media/files.js');
  const { session } = await import('../src/session.js');
  const { GlyphSet } = await import('../src/engine/glyphs.js');

  session.transparent = true;
  session.cache = new Map();
  session.project = {
    title: 'SVG NaN',
    canvas: { width: 200, height: 200, fps: 30, loopDuration: 5 },
    graph: { nodes: [], connections: [] },
  };
  const gs = new GlyphSet(2);
  gs.add(
    'A',
    { fuente: 'Inter', peso: 500, tamaño: 20, color: '#111111' },
    NaN,
    Infinity,
    0,
    0,
    0,
  );
  const out = svg(gs, false);
  assert.ok(!out.includes('NaN'), 'SVG no debe contener NaN');
  assert.ok(!out.includes('Infinity'), 'SVG no debe contener Infinity');
  assert.match(out, /translate\(0 0\)/);
});

test('exportarMp4 y grabarMediaRecorder reportan ausencia de códecs en entorno headless', async () => {
  const { exportarMp4, grabarMediaRecorder } = await import(
    '../src/media/video.js'
  );
  const c = makeMockCanvas(320, 240);
  const mp4 = await exportarMp4(c, 30, 5, 4e6, async () => {});
  assert.equal(mp4, null);
  await assert.rejects(
    () => grabarMediaRecorder(c, 30, 5, 'video/webm', 4e6, async () => {}),
    /WebM no disponible/i,
  );
});
