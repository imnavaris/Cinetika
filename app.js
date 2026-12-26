import { clamp, lerp, mod, T, R, bayer } from './src/primitivas.js';
import { rng, hash, noise, fbm } from './src/ruido.js';
import { compile, funcs, ops, vars } from './src/expresiones.js';
import {
  simplify,
  PathSet,
  Field2D,
  contours,
  geometry,
  wave,
} from './src/geometria.js';
import { Gif } from './src/gif.js';
import { construirMp4 } from './src/mp4.js';
import {
  CURVAS,
  normalizarTimeline,
  normalizarEnlaces,
  evaluarPista,
  evaluarParametros,
  valorBaseEn,
  ponerClave,
  leerLink,
  escribirLink,
} from './src/automatizacion.js';
import {
  types,
  names,
  schemas,
  registry,
  portNames,
  def,
  idx,
  portId,
  inputIndex,
  outIndex,
  outType,
  fits,
  ordenar,
  linkSource,
  defaults,
  range,
  label,
  fam,
  colors,
  font,
  points,
  corners,
  rings,
  modes,
  formats,
  blends,
} from './src/grafos.js';
import { hex } from './src/color.js';
import { safeMeasure } from './src/medidas.js';
import { csv as csvBase } from './src/exportacion.js';
import { validProject as validProjectBase } from './src/proyecto.js';
const validProject = (p) => validProjectBase(p, idx);
const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)],
  html = (s, v) => ($(s).innerHTML = v),
  esc = (s) =>
    String(s ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;'),
  copy = structuredClone,
  { sin, cos, PI, hypot, atan2, abs, floor, round } = Math,
  now = () => performance.now(),
  stage = location.hash === '#stage' || location.search.includes('stage=1'),
  canvas = (w, h) =>
    Object.assign(document.createElement('canvas'), { width: w, height: h }),
  ctx = (c) => c.getContext('2d'),
  show = (s, v) => $(s).classList.toggle('hide', !v),
  uid = () => `n${Date.now()}_${++serial}`;
let serial = 0,
  timer,
  stageTimer;
function msg(s) {
  $('#toast').hidden = false;
  $('#toast').textContent = s;
  clearTimeout(timer);
  timer = setTimeout(() => ($('#toast').hidden = true), 2600);
}
const setText = (s, v) => {
  let el = $(s);
  if (el && el.textContent !== v) el.textContent = v;
};
const icons = {
  logo: 'M16.5 5.5A8 8 0 1 0 16.5 18.5 M14.9 5.5a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0-3.2 0 M14.9 18.5a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0-3.2 0',
  lib: 'M3 5v14M7 4v15M11 5v14M15 5l5 14',
  down: 'M6 9l6 6 6-6',
  right: 'M9 6l6 6-6 6',
  save: 'M6 18a5 5 0 0 1-1-10A7 7 0 0 1 18 9a4.5 4.5 0 1 1 0 9M9 14l3 3 5-6',
  prev: 'M5 5v14M18 5L8 12l10 7z',
  next: 'M19 5v14M6 5l10 7-10 7z',
  play: 'M6 4l13 8-13 8z',
  pause: 'M7 5h3v14H7zM14 5h3v14h-3z',
  reset: 'M3 11a9 9 0 1 1 2 7M3 4v7h7',
  loop: 'M3 10V8q0-3 3-3h14l-3-3M21 14v2q0 3-3 3H4l3 3M20 5l-3 3M4 19l3-3',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  screen: 'M2 4h20v13H2zM12 17v4M8 21h8',
  export: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  audio: 'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14',
  mute: 'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
  sun: 'M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  search: 'M18 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
  panel: 'M3 4h18v16H3zM9 4v16',
  panelR: 'M3 4h18v16H3zM15 4v16',
  stack: 'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  nodes: 'M2 4h6v6H2zM16 14h6v6h-6zM8 7c7 0 1 10 8 10M16 4h6v6h-6zM8 7h8',
  time: 'M3 6h18M3 12h18M3 18h18M8 4v4m8 2v4m-6 2v4',
  undo: 'M8 5l-6 6 6 6M3 11h11q7 0 7 8',
  redo: 'M16 5l6 6-6 6M21 11H10q-7 0-7 8',
  cursor: 'M4 3l16 9-7 2-3 7z',
  pen: 'M3 21l4-14 9 9zM7 7l4-4 10 10-5 3M4 20l7-7M9 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  text: 'M4 7V4h16v3M12 4v16M9 20h6',
  force: 'M12 12c-3 3-6-2-2-5s10 0 9 6S9 23 4 16 5 2 13 2q8 0 9 9',
  hand: 'M7 13V6a1.6 1.6 0 0 1 3 0v5-7a1.6 1.6 0 0 1 3 0v7-6a1.6 1.6 0 0 1 3 0v7-4a1.6 1.6 0 0 1 3 0v7q0 7-6 7-4 0-6-3l-5-7q0-3 3-1l2 2',
  guide: 'M3 7h18M3 17h18M7 3v18M17 3v18',
  ruler: 'M2 16L16 2l6 6L8 22zM6 12l3 3m0-6 2 2m1-5 3 3',
  plus: 'M5 12h14M12 5v14',
  minus: 'M5 12h14',
  fit: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  dial: 'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M12 3v3m9 6h-3m-6 9v-3M3 12h3m6 0 4-4',
  img: 'M3 3h18v18H3zM3 17l5-5 4 4 4-6 5 6M7 8h1',
  wave: 'M2 12C6-5 8 29 12 12S18 29 22 12',
  shape: 'M12 2l9 5v10l-9 5-9-5V7z',
  curve: 'M4 18C4 1 20 23 20 6M2 17h4v4H2zM18 3h4v4h-4z',
  path: 'M2 18Q12 8 22 18M7 7V4h10v3m-5-3v8',
  rings:
    'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M6 12a6 6 0 1 0 12 0 6 6 0 1 0-12 0M10 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  move: 'M3 12h18m-3-3 3 3-3 3M6 9l-3 3 3 3M12 3v18m-3-3 3 3 3-3M9 6l3-3 3 3',
  sym: 'M12 2v20M3 6l6 6-6 6zM21 6l-6 6 6 6z',
  more: 'M4 12h.1m7.9 0h.1m7.9 0h.1',
  paper: 'M3 4h18v16H3zM3 16l5-5 4 4 3-3 6 6M15 8h1',
  data: 'M4 20v-7m6 7V4m6 16V8m5 12V6',
  help: 'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M9 9a3 3 0 1 1 5 2l-2 2v1m0 3h.1',
  copy: 'M8 8h13v13H8zM4 16H3V3h13v1',
  trash: 'M3 6h18M9 6V3h6v3m-10 0 1 15h12l1-15M10 10v7m4-7v7',
  eye: 'M2 12q10-15 20 0-10 15-20 0M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
  dots: 'M4 4h.1M12 4h.1M20 4h.1M4 12h.1M12 12h.1M20 12h.1M4 20h.1M12 20h.1M20 20h.1',
};
const ic = (k, c = '') =>
    `<svg class="${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${['dots', 'more'].includes(k) ? 3 : 1.7}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[k] || icons.shape}"/></svg>`,
  btn = (a, i, label, cls = '', txt = '') =>
    `<button data-act="${a}" title="${esc(label)}" aria-label="${esc(label)}" class="${!txt && i ? 'ico ' : ''}${cls}">${i ? ic(i) : ''}${txt || (!i ? label : '')}</button>`,
  sep = '<i class="sep"></i>',
  opts = (list, v) =>
    list
      .map((x) => `<option ${x === v ? 'selected' : ''}>${esc(x)}</option>`)
      .join('');
const fonts = [
    'Inter',
    'Space Grotesk',
    'Archivo',
    'Archivo Black',
    'IBM Plex Sans Condensed',
    'Syne',
    'Bebas Neue',
    'Playfair Display',
    'Cormorant Garamond',
    'Fraunces',
    'Cinzel',
    'Georgia',
    'Space Mono',
    'Courier Prime',
  ],
  families = [
    'Generadores',
    'Geometría',
    'Modificadores',
    'Composición y lógica',
    'Expresiones y señales',
    'Salida y render',
  ],
  ptype = {
    G: 'Glifos',
    P: 'Trazo',
    F: 'Campo',
    S: 'Señal',
    I: 'Imagen',
    A: 'Imagen / Glifos',
  },
  pc = { G: 0, P: 1, F: 3, S: 4, I: 5, A: 5 },
  symbols =
    'text grid dial img dots shape curve force path rings fit paper move wave sym copy curve force dots sun pen nodes stack shape grid loop text wave nodes audio text paper sun screen screen book'.split(
      ' ',
    ),
  blendOps =
    'source-over multiply screen lighter overlay difference exclusion darken lighten color-dodge color-burn hard-light soft-light xor'.split(
      ' ',
    ),
  blend = (s) => blendOps[blends.split('|').indexOf(s)] || 'source-over';
const color = (i) => colors[fam.indexOf(registry[i].family)];
const cssv = (k) =>
  getComputedStyle(document.documentElement).getPropertyValue(k).trim();
const fields =
    'charCodes wordIds lineIds colIds x y baseX baseY vx vy rot scaleX scaleY skewX skewY size alpha strokeWidth r g b sr sg sb fontIdx weight visible pinned advance outline'.split(
      ' ',
    ),
  metrics = new Map(),
  measure = ctx(canvas(1, 1)),
  fontStr = (f, w, s) => `${w} ${s}px "${f}",Arial,sans-serif`;
function width(c, p) {
  let k = fontStr(p.fuente, p.peso, p.tamaño),
    id = k + c;
  if (!metrics.has(id)) {
    measure.font = k;
    if (metrics.size >= 8192) metrics.delete(metrics.keys().next().value);
    metrics.set(
      id,
      p.fuente === 'Space Mono'
        ? p.tamaño * 0.6
        : safeMeasure(measure, c, p.tamaño),
    );
  }
  return metrics.get(id);
}
class GlyphSet {
  constructor(capacity = 4096) {
    this.count = 0;
    this.allocate(capacity);
  }
  allocate(capacity) {
    this.cap = capacity;
    for (let k of fields)
      this[k] = new (
        k === 'charCodes'
          ? Uint32Array
          : ['wordIds', 'lineIds', 'colIds', 'weight'].includes(k)
            ? Uint16Array
            : 'r g b sr sg sb fontIdx visible pinned outline'
                  .split(' ')
                  .includes(k)
              ? Uint8Array
              : Float32Array
      )(capacity);
  }
  resize(n) {
    let old = { ...this };
    this.allocate(Math.min(n, 24000));
    this.copyFrom(old);
  }
  clear() {
    this.count = 0;
    return this;
  }
  copyFrom(g) {
    this.clear();
    if (g) this.append(g);
    return this;
  }
  append(g) {
    let n = Math.min(g.count, 24000 - this.count);
    if (this.count + n > this.cap)
      this.resize(Math.max(this.cap * 2, this.count + n));
    for (let k of fields) this[k].set(g[k].subarray(0, n), this.count);
    this.count += n;
  }
  add(c, p, x, y, line, col, word, angle = 0) {
    if (this.count >= 24000) return;
    if (this.count === this.cap) this.resize(this.cap * 2);
    let i = this.count++;
    this.charCodes[i] = c.codePointAt(0);
    this.x[i] = this.baseX[i] = x;
    this.y[i] = this.baseY[i] = y;
    this.lineIds[i] = line;
    this.colIds[i] = col;
    this.wordIds[i] = word;
    this.scaleX[i] = this.scaleY[i] = this.visible[i] = this.alpha[i] = 1;
    this.rot[i] = angle;
    this.size[i] = p.tamaño;
    this.weight[i] = p.peso;
    this.fontIdx[i] = Math.max(0, fonts.indexOf(p.fuente));
    this.advance[i] = width(c, p);
    ink(this, i, p.color);
  }
  char(i) {
    return i < this.count ? String.fromCodePoint(this.charCodes[i] || 32) : '';
  }
}
function ink(g, i, c, s = '') {
  let v = parseInt(c.slice(1), 16);
  g[s + 'r'][i] = v >> 16;
  g[s + 'g'][i] = v >> 8;
  g[s + 'b'][i] = v;
}
const images = new Map(),
  custom = new Map();
function analyze(c, p) {
  let f = new Field2D(),
    b = canvas(256, 256),
    g = ctx(b);
  g.filter = `blur(${p.desenfoque || 0}px)`;
  g.drawImage(c, 0, 0, 256, 256);
  let d = g.getImageData(0, 0, 256, 256).data;
  for (let i = 0; i < f.data.length; i++) {
    let j = i * 4,
      v =
        ((0.2126 * d[j] + 0.7152 * d[j + 1] + 0.0722 * d[j + 2]) * d[j + 3]) /
        65025;
    f.data[i] = clamp(
      ((p.invertir ? 1 - v : v) - 0.5) * (p.contraste ?? 1) +
        0.5 +
        (p.brillo || 0),
    );
  }
  let a = f.data,
    at = (x, y) => a[clamp(y, 0, 255) * 256 + clamp(x, 0, 255)];
  f.gradX = new Float32Array(a.length);
  f.gradY = new Float32Array(a.length);
  f.edgeMap = new Float32Array(a.length);
  for (let y = 0; y < 256; y++)
    for (let x = 0; x < 256; x++) {
      const i = y * 256 + x,
        tl = at(x - 1, y - 1),
        t = at(x, y - 1),
        tr = at(x + 1, y - 1),
        l = at(x - 1, y),
        r = at(x + 1, y),
        bl = at(x - 1, y + 1),
        b = at(x, y + 1),
        br = at(x + 1, y + 1);
      f.gradX[i] = tr + 2 * r + br - tl - 2 * l - bl;
      f.gradY[i] = bl + 2 * b + br - tl - 2 * t - tr;
      f.edgeMap[i] = hypot(f.gradX[i], f.gradY[i]);
    }
  return f;
}
function trace(c, path) {
  c.beginPath();
  for (let { points: a } of path.paths) {
    c.moveTo(a[0], a[1]);
    for (let i = 2; i < a.length; i += 2) c.lineTo(a[i], a[i + 1]);
  }
}
function onPath(g, path, p) {
  if (!path?.length) return g;
  let j = 0,
    s = (path.length * p.inicioPorc) / 100;
  if (p.bucle) s = mod(s, path.length);
  let out = {};
  for (let i = 0; i < g.count; i++) {
    while (j < path.paths.length && s > path.paths[j].totalLen)
      s -= path.paths[j++].totalLen;
    if (j >= path.paths.length) {
      if (!p.bucle) {
        g.count = i;
        break;
      }
      j = 0;
      s = mod(s, path.length);
    }
    path.sampleAt(j, s, out);
    let k = Math.min(out.curvature * g.size[i], 1);
    g.x[i] = out.x + out.nx * p.offsetNormal;
    g.y[i] = out.y + out.ny * p.offsetNormal;
    g.rot[i] = (p.alinearTangente ? out.angle : 0) + (p.invertirLado ? PI : 0);
    g.scaleX[i] = g.scaleY[i] = 1 + k * p.escalaPorCurvatura;
    s +=
      (g.advance[i] + (g.advance[i + 1] || 0)) * 0.5 +
      p.espaciado +
      p.compensarCurvatura *
        Math.min(out.curvature * g.size[i] ** 2 * 0.35, g.size[i] * 0.6);
  }
  return g;
}
function generate(id, p, g, W, H, src) {
  let word = 0,
    X = W / 2,
    Y = H / 2;
  if (id === 2 || id === 9) {
    let rows = id === 9 ? p.anillos : [],
      list = p.lista?.split(',');
    if (id === 2)
      for (
        let a = p.inicioGrados, j = 0;
        a < p.finGrados && j < 720;
        a += Math.max(1, p.pasoGrados), j++
      )
        rows.push({
          ...p,
          ánguloInicio: a - 90,
          texto:
            p.formato === 'alfabético'
              ? String.fromCharCode(65 + (j % 26))
              : p.formato === 'lista'
                ? list[j % list.length]
                : p.formato === 'radianes'
                  ? (a * R).toFixed(2)
                  : String(a),
        });
    else {
      X = W * p.centroX;
      Y = H * p.centroY;
    }
    rows.forEach((row, j) => {
      let q = { ...p, ...row },
        chars = [
          ...(src?.count
            ? Array.from(src.charCodes.subarray(0, src.count), (x) =>
                String.fromCodePoint(x),
              ).join('')
            : row.texto),
        ],
        r = q.radio,
        d = q.invertirLectura ? -1 : 1,
        t = (q.ánguloInicio + (p.rotaciónGlobal || 0)) * R;
      if (id === 2) t -= chars.reduce((a, c) => a + width(c, q), 0) / r / 2;
      chars.forEach((c, i) => {
        let w = (width(c, q) / r) * d;
        t += w / 2;
        g.add(
          c,
          q,
          X + r * cos(t),
          Y + r * sin(t),
          j,
          i,
          word,
          q.orientación === 'horizontal'
            ? 0
            : q.orientación === 'radial'
              ? t
              : t + (d * PI) / 2,
        );
        t += w / 2 + (q.tracking || 0) / r;
        if (c === ' ') word++;
      });
      word++;
    });
    return g;
  }
  let text = p.mayúsculas ? p.texto.toUpperCase() : p.texto;
  if (!text) return g;
  if (id === 0 && p.repetir)
    text = Array(clamp(round(p.copias), 1, 300))
      .fill(text)
      .join(text.endsWith(' ') && p.separador === ' ' ? '' : p.separador);
  let lines = text.split('\n'),
    rows =
      id === 0
        ? lines.length
        : p.llenarLienzo
          ? Math.ceil(H / p.interlineado) + 1
          : p.filas,
    h = p.interlineado || p.tamaño * 1.25;
  for (let j = 0; j < rows && g.count < 24000; j++) {
    let a = [...lines[j % lines.length]].slice(
        0,
        id === 1 ? p.columnas : 24000,
      ),
      tracking = p.tracking || 0;
    if (p.llenarLienzo && a.length)
      a = Array.from(
        { length: Math.min(500, Math.ceil((W * 3) / p.tamaño)) },
        (_, i) => a[i % a.length],
      );
    let ws = a.map((c) => width(c, p)),
      l = ws.reduce((x, y) => x + y, 0) + tracking * (a.length - 1),
      x = p.llenarLienzo
        ? -mod(j * p.desfaseFila, Math.max(1, p.tamaño * text.length))
        : p.alineación === 'izquierda'
          ? 0
          : p.alineación === 'derecha'
            ? W - l
            : X - l / 2;
    if (p.alineación === 'justificada') {
      x = 0;
      tracking += (W - l) / Math.max(1, a.length - 1);
    }
    if (!p.llenarLienzo) x += (p.desfaseFila || 0) * j;
    for (let i = 0; i < a.length && g.count < 24000; i++) {
      let c = a[i];
      g.add(c, p, x + ws[i] / 2, Y + (j - (rows - 1) / 2) * h, j, i, word);
      x += ws[i] + tracking;
      if (/\s/.test(c)) word++;
      if (p.llenarLienzo && x > W + 20) break;
    }
    word++;
  }
  return g;
}
let project,
  selected,
  wire,
  selection = [],
  playing = false,
  loop = true,
  frame = 0,
  dirty = true,
  tool = 'V',
  mouse = { x: 0, y: 0, v: 0, down: false },
  cache = new Map(),
  finalG,
  output,
  view = 'Nodos',
  tab = 'Operadores',
  right = 'Parámetros',
  bottom = 'Grafo nodal',
  prof = false,
  muted = false,
  volume = 0.25,
  ac,
  sample,
  analyser,
  midi,
  midiPush = 0,
  midiInspect = 0,
  learn,
  cc = {},
  tutorial,
  preview = false,
  transparent = false,
  multiEntradas = true;
const nodes = () => project.graph.nodes,
  edges = () => project.graph.connections,
  node = (id) => nodes().find((n) => n.id === id),
  sel = () => node(selected),
  find = (i) => nodes().find((n) => idx(n) === i),
  time = () => frame / project.canvas.fps;
function order() {
  return ordenar(nodes(), edges());
}
function connect(a, b, i = 0, type, silent = false, multiple = false) {
  if (!a || !b || a === b) return false;
  let input = def(b).inputs,
    outputs = [...def(a).outputs],
    fromIndex =
      typeof type === 'number'
        ? type
        : type
          ? outputs.indexOf(type)
          : outputs.findIndex((x) => fits(x, input[i]));
  if (
    i < 0 ||
    i >= input.length ||
    fromIndex < 0 ||
    fromIndex >= outputs.length ||
    !fits(outputs[fromIndex], input[i])
  )
    return false;
  let old = edges(),
    edge = {
      id: uid(),
      fromNode: a.id,
      fromPort: portId(outputs, fromIndex),
      fromIndex,
      toNode: b.id,
      toPort: portId(input, i),
      toIndex: i,
    };
  project.graph.connections = [
    ...old.filter((e) => {
      if (e.toNode !== b.id || inputIndex(b, e) !== i) return true;
      return multiple
        ? e.fromNode !== a.id || outIndex(node(e.fromNode), e) !== fromIndex
        : false;
    }),
    edge,
  ];
  if (!order()) {
    project.graph.connections = old;
    return false;
  }
  if (!silent) sound('node_connect');
  return true;
}
function make(i, params = {}, inputs = []) {
  let n = {
    id: uid(),
    type: types[i],
    x: 0,
    y: 0,
    bypass: false,
    locked: false,
    params: { ...defaults(i), ...copy(params) },
  };
  nodes().push(n);
  inputs.forEach((a, j) => connect(a, n, j, null, true));
  return n;
}
const curves = CURVAS;
function resolve(n, t) {
  return evaluarParametros(n, t, project.timeline.tracks, (id) => cache.get(id)?.S);
}
function pistaDe(nodeId, key) {
  return project.timeline.tracks.find(
    (tr) => tr.nodeId === nodeId && tr.key === key,
  );
}
function valorBaseEnProyecto(n, key, t) {
  return valorBaseEn(n, key, t, project.timeline.tracks);
}
const duracion = () => project.canvas.loopDuration || 10;
function limpiarPistasVacias() {
  project.timeline.tracks = project.timeline.tracks.filter(
    (tr) => tr.keys.length,
  );
}
function field(p, t, f) {
  let d = f.data;
  if (!f.uv) {
    f.uv = new Float32Array(d.length * 2);
    for (let i = 0; i < d.length; i++) {
      f.uv[2 * i] = (i % 256) / 255;
      f.uv[2 * i + 1] = floor(i / 256) / 255;
    }
  }
  for (let i = 0; i < d.length; i++) {
    let u = f.uv[2 * i],
      v = f.uv[2 * i + 1],
      x = u * p.escalaX,
      y = v * p.escalaY,
      z = t * p.velocidad + p.semilla,
      a;
    switch (p.algoritmo) {
      case 'Bandas con grietas':
        a =
          0.5 +
          0.35 *
            cos(
              T * y +
                0.94 * sin(x * 2 + z) +
                0.45 * sin(x * 5 - z) +
                0.23 * sin(x * 10),
            ) +
          fbm(x * 4, y * 6 + z, p.octavas) * 0.35;
        break;
      case 'Anillos':
        a =
          0.5 + 0.5 * cos(15 * hypot(x - p.escalaX / 2, y - p.escalaY / 2) + z);
        break;
      case 'Ondas seno':
        a = 0.5 + 0.5 * sin(T * x + z + sin(T * y));
        break;
      case 'Gradiente lineal':
        a = u;
        break;
      case 'Voronoi':
        a = 2;
        for (let j = -1; j < 2; j++)
          for (let k = -1; k < 2; k++) {
            let h = (floor(x) + j) * 100 + floor(y) + k + p.semilla;
            a = Math.min(
              a,
              hypot(
                x - floor(x) - j - hash(h),
                y - floor(y) - k - hash(h + 999),
              ),
            );
          }
        break;
      case 'FBM':
        a = 0.5 + fbm(x + z, y, p.octavas);
        break;
      default:
        a = 0.5 + noise(x + z, y) * 0.6;
    }
    d[i] = clamp((a - 0.5) * p.contraste + 0.5);
  }
  f.sdf = null;
  f.picDirty = true;
  return f;
}
function override(g, amount = 1) {
  for (let [k, v] of Object.entries(project.charOverrides)) {
    let i = +k;
    if (i >= g.count) continue;
    g.x[i] += (v.dx || 0) * amount;
    g.y[i] += (v.dy || 0) * amount;
    g.rot[i] += (v.dRot || 0) * R * amount;
    g.scaleX[i] *= lerp(1, v.dScaleX ?? 1, amount);
    g.scaleY[i] *= lerp(1, v.dScaleY ?? 1, amount);
    if (v.color) ink(g, i, v.color);
    if (v.trazoColor) ink(g, i, v.trazoColor, 's');
    if (v.fuente) {
      let fi = fonts.indexOf(v.fuente);
      if (fi >= 0) g.fontIdx[i] = fi;
    }
    if (v.char) g.charCodes[i] = v.char.codePointAt(0);
    for (let a of ['size', 'alpha', 'pinned', 'strokeWidth'])
      if (v[a] != null) g[a][i] = v[a];
  }
  return g;
}
function physics(g, p, c, f, W, H, dt, t) {
  let a = c.sim;
  if (!a || a.count !== g.count || frame === 0)
    a = c.sim = new GlyphSet().copyFrom(g);
  let cells = new Map(),
    cell = Math.max(
      16,
      (g.size.subarray(0, g.count).reduce((s, v) => s + v, 0) * 1.1) /
        (g.count || 1),
    ),
    key = (x, y) => ((x + 32768) << 16) | ((y + 32768) & 65535);
  for (let i = 0; i < g.count; i++) {
    if (project.charOverrides[i]?.pinned) continue;
    let x = a.x[i],
      y = a.y[i],
      dx = x - mouse.x,
      dy = y - mouse.y,
      d = hypot(dx, dy) || 1,
      k =
        mouse.down && tool === 'F' && p.punteroModo !== 'inactivo'
          ? ((p.punteroFuerza * Math.max(0, 1 - d / p.punteroRadio)) / d) *
            (p.punteroModo === 'atraer' ? -1 : 1)
          : 0;
    if (p.punteroModo === 'vórtice') [dx, dy] = [-dy, dx];
    let fx = p.gravedadX + p.viento + dx * k + (g.x[i] - x) * p.retornoOrigen,
      fy = p.gravedadY + dy * k + (g.y[i] - y) * p.retornoOrigen;
    if (p.turbulencia || f) {
      let m = (x, y) =>
        f ? f.sampleBilinear(x / W, y / H) : noise(x * 0.005, y * 0.005, t);
      fx += (m(x, y + 2) - m(x, y - 2)) * (p.turbulencia || 400) * 30;
      fy -= (m(x + 2, y) - m(x - 2, y)) * (p.turbulencia || 400) * 30;
    }
    if (p.rigidezResortes)
      for (let j of [i - 1, i + 1])
        if (g.lineIds[i] === g.lineIds[j]) {
          let u = a.x[j] - x,
            v = a.y[j] - y,
            l = hypot(u, v) || 1,
            r =
              ((l - hypot(g.x[j] - g.x[i], g.y[j] - g.y[i])) *
                p.rigidezResortes) /
              l;
          fx += r * u;
          fy += r * v;
        }
    a.vx[i] = (a.vx[i] + fx * dt) * p.amortiguación;
    a.vy[i] = (a.vy[i] + fy * dt) * p.amortiguación;
    a.x[i] += dt * a.vx[i];
    a.y[i] += dt * a.vy[i];
    for (let axis of ['x', 'y']) {
      let l = axis === 'x' ? W : H;
      if (a[axis][i] < 0 || a[axis][i] > l) {
        if (p.límitesLienzo === 'rebote') {
          a[axis][i] = clamp(a[axis][i], 0, l);
          a['v' + axis][i] *= -p.restitución;
        } else if (p.límitesLienzo === 'envolver')
          a[axis][i] = mod(a[axis][i], l);
      }
    }
    if (p.colisiónGlifos && g.visible[i]) {
      let h = key(floor(a.x[i] / cell), floor(a.y[i] / cell));
      if (!cells.has(h)) cells.set(h, []);
      cells.get(h).push(i);
    }
  }
  if (cells.size)
    for (let i = 0; i < g.count; i++) {
      if (!g.visible[i] || project.charOverrides[i]?.pinned) continue;
      let x = floor(a.x[i] / cell),
        y = floor(a.y[i] / cell);
      for (let u = x - 1; u <= x + 1; u++)
        for (let v = y - 1; v <= y + 1; v++)
          for (let j of cells.get(key(u, v)) || []) {
            if (j <= i) continue;
            let dx = a.x[j] - a.x[i],
              dy = a.y[j] - a.y[i],
              d = hypot(dx, dy) || 0.01,
              m = (g.size[i] + g.size[j]) * 0.42;
            if (d < m) {
              let q = ((m - d) * 0.5) / d,
                b =
                  (Math.min(
                    0,
                    (a.vx[j] - a.vx[i]) * dx + (a.vy[j] - a.vy[i]) * dy,
                  ) *
                    (1 + p.restitución) *
                    0.5) /
                  (d * d);
              a.x[i] -= dx * q;
              a.x[j] += dx * q;
              a.y[i] -= dy * q;
              a.y[j] += dy * q;
              a.vx[i] += dx * b;
              a.vx[j] -= dx * b;
              a.vy[i] += dy * b;
              a.vy[j] -= dy * b;
            }
          }
    }
  for (let k of ['x', 'y', 'vx', 'vy']) g[k].set(a[k].subarray(0, g.count));
}
function bbox(g) {
  let minX = Infinity,
    minY = Infinity,
    maxX = -Infinity,
    maxY = -Infinity;
  for (let i = 0; i < g.count; i++)
    if (g.visible[i]) {
      let w = (g.advance[i] * abs(g.scaleX[i])) / 2,
        h = (g.size[i] * abs(g.scaleY[i])) / 2;
      minX = Math.min(minX, g.x[i] - w);
      maxX = Math.max(maxX, g.x[i] + w);
      minY = Math.min(minY, g.y[i] - h);
      maxY = Math.max(maxY, g.y[i] + h);
    }
  return { minX, minY, maxX, maxY, ancho: maxX - minX, alto: maxY - minY };
}
function modify(id, p, g, src, b, f, s, c, W, H, t) {
  let X = W / 2,
    Y = H / 2,
    n = g.count,
    dt = 1 / project.canvas.fps,
    pr = rng(p.semilla + (p.animarSemilla ? frame : 0)),
    rand = () =>
      p.distribución === 'Gaussiana' ? pr() + pr() + pr() - 1.5 : pr() * 2 - 1;
  if (id === 17) {
    physics(g, p, c, f, W, H, dt, t);
    return;
  }
  if (id === 11 && p.modo === 'Solo contorno' && f) {
    onPath(
      g,
      contours(f, { ...defaults(10), umbral: p.umbral }, W, H),
      defaults(8),
    );
    return;
  }
  if (id === 21) {
    let a = p.orden === 'A sobre B' ? b : src,
      d = a === src ? b : src;
    g.clear();
    for (let h of [a, d])
      if (h) {
        let start = g.count;
        g.append(h);
        for (let i = start; i < g.count; i++)
          g.alpha[i] *= h === src ? p.opacidadA : p.opacidadB;
      }
    if (p.orden === 'Intercalado' && a && b) {
      let j = 0;
      for (let i = 0; i < Math.max(src.count, b.count); i++)
        for (let h of [src, b])
          if (i < h.count && j < g.count) {
            for (let k of fields) g[k][j] = h[k][i];
            g.alpha[j++] *= h === src ? p.opacidadA : p.opacidadB;
          }
    }
    return;
  }
  if (id === 12 && p.pivote === 'Centro de límites') {
    let r = bbox(g);
    if (Number.isFinite(r.ancho) && r.ancho > 0) {
      X = r.minX + r.ancho / 2;
      Y = r.minY + r.alto / 2;
    }
  }
  if (id === 14 || id === 15) {
    let m =
      id === 15
        ? p.copias
        : p.modo === 'Radial'
          ? p.segmentos
          : p.modo === 'Cuádruple XY'
            ? 4
            : 2;
    for (let j = 1; j < m && g.count < 24000; j++) g.append(src);
    if (id === 14) {
      X = W * p.ejeX;
      Y = H * p.ejeY;
    }
  }
  let formulas =
      id === 26
        ? Object.entries(p)
            .filter(([k, v]) => k !== v)
            .map(([k, v]) => [k, compile(v)])
        : [],
    env = {
      t,
      dt,
      frame,
      n,
      beat: (t * project.canvas.bpm) / 60,
      mx: mouse.x / X - 1,
      my: mouse.y / Y - 1,
      sig: s || 0,
    },
    group,
    luma = 0,
    wrappedSdf =
      id === 11 && p.modo === 'Envolver alrededor' && f
        ? f.distance(p.umbral)
        : null;
  for (let i = 0; i < g.count; i++) {
    let x = g.x[i],
      y = g.y[i],
      a = x - X,
      d = y - Y,
      u = i / Math.max(1, n - 1),
      row = g.lineIds[i],
      col = g.colIds[i],
      word = g.wordIds[i],
      j = floor(i / n),
      r = hypot(a, d),
      theta = atan2(d, a),
      v = f?.sampleBilinear(x / W, y / H) ?? 0,
      h =
        p.granularidad === 'Palabra'
          ? word
          : p.granularidad === 'Línea'
            ? row
            : i;
    if (h !== group) {
      luma = v;
      group = h;
    }
    let angle = 0,
      sx = 1,
      sy = 1,
      dx = 0,
      dy = 0;
    switch (id) {
      case 11:
        if (p.modo === 'Densidad por luminancia') {
          g.size[i] *= lerp(p.escalaMin, p.escalaMax, luma);
          g.alpha[i] *= luma;
          g.weight[i] = round(200 + 700 * luma);
        } else if (p.modo === 'Envolver alrededor' && f) {
          let D = (x, y) =>
              (f.sampleBilinear(x / W, y / H, wrappedSdf) * W) / 256,
            k = p.margenEnvoltura - D(x, y);
          if (k > 0) {
            let l = D(x + 3, y) - D(x - 3, y),
              m = D(x, y + 3) - D(x, y - 3),
              z = hypot(l, m) || 1;
            dx = (k * l) / z;
            dy = (k * m) / z;
          }
        } else
          g.visible[i] &= +(p.modo === 'Solo fondo'
            ? luma <= p.umbral
            : luma > p.umbral);
        break;
      case 12:
        angle = p.rotación * R;
        sx = p.escalaX;
        sy = p.escalaY;
        dx = p.tx;
        dy = p.ty;
        g.skewX[i] = p.sesgoX;
        g.skewY[i] = p.sesgoY;
        if (p.pivote === 'Por carácter') {
          g.rot[i] += angle;
          angle = 0;
          g.scaleX[i] *= sx;
          g.scaleY[i] *= sy;
          sx = sy = 1;
        }
        break;
      case 13: {
        let q = wave(
            { i, row, col, r, theta }[p.variableEje] * p.frecuencia +
              p.fase +
              t * p.velocidad,
            p.forma,
          ),
          z = q * p.amplitud;
        switch (p.objetivo) {
          case 'Posición X':
            dx = z;
            break;
          case 'Posición Y':
            dy = z;
            break;
          case 'Tracking por fila': {
            let m = c.cols?.[row] ?? 0;
            dx = (col - m / 2) * p.amplitud * (0.5 + 0.5 * q);
            break;
          }
          case 'Rotación':
            g.rot[i] += z * R;
            break;
          case 'Escala':
            g.scaleX[i] *= 1 + z;
            g.scaleY[i] *= 1 + z;
            break;
          default:
            g.alpha[i] = clamp(0.5 + z);
        }
        break;
      }
      case 14:
        if (p.modo === 'Radial')
          angle = p.ánguloBase * R + (j * T) / p.segmentos;
        else {
          sx = p.modo !== 'Espejo Y' && j % 2 ? -1 : 1;
          sy = (p.modo === 'Espejo Y' && j) || j > 1 ? -1 : 1;
          if (p.espejarGlifos) g.rot[i] *= sx * sy;
        }
        break;
      case 15: {
        let m = Math.ceil(Math.sqrt(p.copias)),
          q = (T * j) / p.copias + p.dFase,
          l = p.distribución === 'Espiral' ? j : 1;
        angle = j * p.dRot * R;
        dx =
          p.origenX +
          p.dx *
            (p.distribución === 'Lineal'
              ? j
              : p.distribución === 'Grilla'
                ? j % m
                : l * cos(q));
        dy =
          p.origenY +
          p.dy *
            (p.distribución === 'Lineal'
              ? j
              : p.distribución === 'Grilla'
                ? floor(j / m)
                : l * sin(q));
        sx = sy = 1 + j * p.dEscala;
        g.alpha[i] = clamp(g.alpha[i] + j * p.dOpacidad);
        break;
      }
      case 16:
        if (f) {
          let l = (f.sampleBilinear((x + 4) / W, y / H) - v) * 20,
            m = (f.sampleBilinear(x / W, (y + 4) / H) - v) * 20;
          dx =
            p.fuerzaX *
            (p.modoVector === 'Escalar'
              ? v - 0.5
              : p.modoVector === 'Curl'
                ? m
                : l);
          dy =
            p.fuerzaY *
            (p.modoVector === 'Escalar'
              ? v - 0.5
              : p.modoVector === 'Curl'
                ? -l
                : m);
          g.rot[i] += v * R * p.rotarPorCampo;
          g.scaleX[i] *= 1 + p.escalarPorCampo * v;
          g.scaleY[i] *= 1 + p.escalarPorCampo * v;
          if (p.opacidadPorCampo) g.alpha[i] *= v;
        }
        break;
      case 18:
        dx = rand() * p.varX;
        dy = rand() * p.varY;
        g.rot[i] += R * rand() * p.varRot;
        g.scaleX[i] *= 1 + rand() * p.varEscala;
        g.scaleY[i] = g.scaleX[i];
        break;
      case 19: {
        let z =
            clamp(
              {
                Sólido: 0,
                'Gradiente lineal':
                  0.5 + (a * cos(p.ángulo * R) + d * sin(p.ángulo * R)) / W,
                'Gradiente radial': r / X,
                'Por índice u': u,
                'Por palabra': hash(word),
                'Por fila': hash(row),
                'Por campo': v,
              }[p.modo],
            ) *
            (p.paradas.length - 1),
          m = Math.min(floor(z), p.paradas.length - 2);
        ink(g, i, p.paradas[m]);
        for (let [l, k] of ['r', 'g', 'b'].entries())
          g[k][i] = lerp(
            g[k][i],
            parseInt(p.paradas[m + 1].slice(1 + l * 2, 3 + l * 2), 16),
            z - m,
          );
        ink(g, i, p.trazoColor, 's');
        g.strokeWidth[i] = p.trazoGrosor;
        g.outline[i] = p.soloContorno;
        break;
      }
      case 23: {
        let e = p.deshilachadoBorde,
          q =
            luma +
            e * (hash(h) - 0.5) +
            (abs(v - p.umbralMin) < e * 0.2 ? e * (hash(i) - 0.5) : 0),
          l = q > p.umbralMin,
          m = q < p.umbralMax,
          ok =
            p.operador === 'XOR'
              ? l !== m
              : p.operador === 'AND' || p.operador === 'EN RANGO'
                ? l && m
                : ['NOT', 'UMBRAL <'].includes(p.operador)
                  ? !l
                  : l;
        if (!ok)
          g[
            p.acciónOcultar === 'Alfa'
              ? 'alpha'
              : p.acciónOcultar === 'Ocultar'
                ? 'visible'
                : 'scaleX'
          ][i] = 0;
        break;
      }
      case 26:
        Object.assign(env, {
          i,
          x,
          y,
          u,
          row,
          col,
          word,
          nx: a / X,
          ny: d / Y,
          r,
          theta,
          luma: v,
          charCode: g.charCodes[i],
          rot: g.rot[i],
          scaleX: g.scaleX[i],
          scaleY: g.scaleY[i],
          alpha: g.alpha[i],
          size: g.size[i],
          visible: g.visible[i],
        });
        for (let [key, fn] of formulas) {
          let val = fn(env);
          if (Number.isFinite(val)) g[key][i] = val;
        }
        continue;
      case 30: {
        let q = s ?? p.progreso;
        if (p.operación === 'Revelado progresivo') g.visible[i] = +(u <= q);
        else if (p.operación === 'Inversión de orden')
          g.charCodes[i] = src.charCodes[n - i - 1];
        else if (p.operación === 'Desplazamiento César')
          g.charCodes[i] = mod(g.charCodes[i] + round(26 * q), 0x110000);
        else if (pr() < q) {
          if (p.operación === 'Permutación por semilla') {
            let k = floor(n * pr());
            [g.charCodes[i], g.charCodes[k]] = [g.charCodes[k], g.charCodes[i]];
          } else
            g.charCodes[i] =
              p.operación === 'Ruido alfabético'
                ? 65 + floor(pr() * 26)
                : p.sustituto.codePointAt(0);
        }
        break;
      }
    }
    if (angle || sx !== 1 || sy !== 1) {
      g.x[i] = X + a * sx * cos(angle) - d * sy * sin(angle);
      g.y[i] = Y + a * sx * sin(angle) + d * sy * cos(angle);
      g.rot[i] += angle;
      if (id !== 14 || p.espejarGlifos) {
        g.scaleX[i] *= sx;
        g.scaleY[i] *= sy;
      }
    }
    g.x[i] += dx;
    g.y[i] += dy;
  }
}
const hexCache = new Map(),
  fontCache = new Map();
function hexQ(g, i, s = '') {
  const r = Math.max(0, Math.min(255, Math.round(g[s + 'r'][i]) || 0)),
    gg = Math.max(0, Math.min(255, Math.round(g[s + 'g'][i]) || 0)),
    b = Math.max(0, Math.min(255, Math.round(g[s + 'b'][i]) || 0)),
    key = (s ? 16777216 : 0) | (r << 16) | (gg << 8) | b;
  let v = hexCache.get(key);
  if (!v) {
    if (hexCache.size > 4096) hexCache.clear();
    v = '#' + ((1 << 24) | (r << 16) | (gg << 8) | b).toString(16).slice(1);
    hexCache.set(key, v);
  }
  return v;
}
function fontQ(f, w, sz) {
  const k = f + '|' + w + '|' + sz;
  let v = fontCache.get(k);
  if (!v) {
    if (fontCache.size > 512) fontCache.clear();
    v = `${w} ${sz}px "${f}",Arial,sans-serif`;
    fontCache.set(k, v);
  }
  return v;
}
const glyphBits = new Map();
function glyphBit(char, font, color, size, strokeW, strokeColor, outline) {
  let key =
    char +
    '|' +
    font +
    '|' +
    color +
    '|' +
    size +
    '|' +
    strokeW +
    '|' +
    strokeColor +
    '|' +
    outline;
  let v = glyphBits.get(key);
  if (!v) {
    if (glyphBits.size > 8192) glyphBits.clear();
    let c = canvas(1, 1),
      q = ctx(c);
    q.font = font;
    const pad = Math.ceil(
      Math.max(size * 1.25, safeMeasure(q, char, size) + 16),
    );
    c.width = c.height = pad;
    q.textAlign = 'center';
    q.textBaseline = 'middle';
    q.font = font;
    if (!outline) {
      q.fillStyle = color;
      q.fillText(char, pad / 2, pad / 2);
    }
    if (strokeW) {
      q.lineWidth = strokeW;
      q.strokeStyle = strokeColor;
      q.strokeText(char, pad / 2, pad / 2);
    }
    v = { c, pad };
    glyphBits.set(key, v);
  }
  return v;
}
function drawGlyphs(q, g, mini = false) {
  q.textAlign = 'center';
  q.textBaseline = 'middle';
  let last = '',
    W = q.canvas.width,
    H = q.canvas.height,
    base = q.globalAlpha,
    cos,
    sin;
  for (let i = 0; i < g.count; i++) {
    if (
      !g.visible[i] ||
      !g.alpha[i] ||
      g.charCodes[i] === 32 ||
      !g.scaleX[i] ||
      !g.scaleY[i]
    )
      continue;
    let x = g.x[i],
      y = g.y[i],
      m = Math.max(
        g.size[i] * Math.max(Math.abs(g.scaleX[i]), Math.abs(g.scaleY[i])),
        40,
      );
    if (x < -m || x > W + m || y < -m || y > H + m) continue;
    let font = fontQ(
      fonts[g.fontIdx[i]],
      g.weight[i],
      Math.max(0.1, g.size[i]),
    );
    if (last !== font) {
      last = font;
      q.font = font;
    }
    let rot = g.rot[i];
    cos = Math.cos(rot);
    sin = Math.sin(rot);
    let sx = g.scaleX[i],
      sy = g.scaleY[i],
      kx = g.skewX[i],
      ky = g.skewY[i],
      transformA = cos * sx - sin * ky,
      transformB = sin * sx + cos * ky,
      transformC = cos * kx - sin * sy,
      transformD = sin * kx + cos * sy;
    q.setTransform(transformA, transformB, transformC, transformD, x, y);
    q.globalAlpha = mini ? base : base * clamp(g.alpha[i]);
    q.fillStyle = mini ? '#d9e0ec' : hexQ(g, i);
    let a = g.char(i);
    if (mini) q.fillText(a, 0, 0);
    else {
      let bit = glyphBit(
        a,
        font,
        hexQ(g, i),
        Math.max(0.1, g.size[i]),
        g.strokeWidth[i],
        g.strokeWidth[i] ? hexQ(g, i, 's') : '',
        g.outline[i],
      );
      q.setTransform(
        transformA,
        transformB,
        transformC,
        transformD,
        x - ((transformA + transformC) * bit.pad) / 2,
        y - ((transformB + transformD) * bit.pad) / 2,
      );
      q.drawImage(bit.c, 0, 0);
    }
    if (g.strokeWidth[i] && mini) {
      q.lineWidth = g.strokeWidth[i];
      q.strokeStyle = hexQ(g, i, 's');
      q.strokeText(a, 0, 0);
    }
  }
  q.globalAlpha = base;
  q.setTransform(1, 0, 0, 1, 0, 0);
}
const tiles = new Map();
function paper(q, p, W, H, t) {
  if (transparent || find(33)?.params.transparente) return;
  let grad =
    p.gradiente === 'Lineal'
      ? q.createLinearGradient(0, 0, W, H)
      : p.gradiente === 'Radial'
        ? q.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, H * 0.7)
        : null;
  if (grad) {
    grad.addColorStop(0, p.colorFondo);
    grad.addColorStop(1, p.colorSecundario);
  }
  q.fillStyle = grad || p.colorFondo;
  q.fillRect(0, 0, W, H);
  if (p.textura !== 'Ninguna') {
    let k = p.textura;
    if (!tiles.has(k)) {
      let c = canvas(256, 256),
        a = ctx(c),
        rand = rng(77);
      if (k === 'Cuadrícula' || k === 'Líneas CRT' || k === 'Trama halftone') {
        for (let i = 0; i < 256; i += k === 'Líneas CRT' ? 3 : 16) {
          if (k === 'Trama halftone') {
            for (let j = 0; j < 256; j += 8) {
              a.beginPath();
              a.arc(i + (j % 16), j, 2, 0, T);
              a.fill();
            }
          } else {
            a.fillRect(0, i, 256, 1);
            if (k === 'Cuadrícula') a.fillRect(i, 0, 1, 256);
          }
        }
      } else {
        // una pasada por píxel sobre ImageData evita 65k llamadas a fillRect
        let im = a.createImageData(256, 256),
          d = im.data;
        for (let i = 0; i < 65536; i++) {
          let j = i * 4;
          if (rand() > 0.5) d[j] = d[j + 1] = d[j + 2] = 255;
          else if (k === 'Papel prensa') {
            d[j] = 117;
            d[j + 1] = 76;
            d[j + 2] = 44;
          }
          d[j + 3] = rand() * 255;
        }
        a.putImageData(im, 0, 0);
        if (k === 'Papel algodón')
          for (let i = 0; i < 700; i++) {
            a.globalAlpha = 0.3;
            a.fillRect(rand() * 256, rand() * 256, rand() * 7, 1);
          }
      }
      tiles.set(k, c);
    }
    q.save();
    q.scale(p.escalaTextura, p.escalaTextura);
    if (k === 'Grano fílmico') q.translate(-hash(floor(t * 24)) * 256, 0);
    q.fillStyle = q.createPattern(tiles.get(k), 'repeat');
    q.globalAlpha = p.opacidadTextura;
    q.fillRect(0, 0, W / p.escalaTextura + 256, H / p.escalaTextura);
    q.restore();
  }
  if (p.viñeta) {
    let z = q.createRadialGradient(
      W / 2,
      H / 2,
      0,
      W / 2,
      H / 2,
      hypot(W, H) / 2,
    );
    z.addColorStop(0, 'transparent');
    z.addColorStop(1, `rgba(0,0,0,${p.viñeta})`);
    q.fillStyle = z;
    q.fillRect(0, 0, W, H);
  }
}
function paint(q, value, W, H, mini = false) {
  if (value instanceof GlyphSet) drawGlyphs(q, value, mini);
  else if (value instanceof PathSet) {
    trace(q, value);
    q.strokeStyle = '#b299ff';
    q.lineWidth = mini ? 26 : 4;
    q.stroke();
  } else if (value instanceof Field2D) {
    if (!value.pic) {
      value.pic = canvas(256, 256);
      value.picData = ctx(value.pic).createImageData(256, 256);
      value.picDirty = true;
    }
    if (value.picDirty) {
      let d = value.picData;
      for (let i = 0; i < value.data.length; i++) {
        let j = 4 * i,
          v = 255 * value.data[i];
        d.data[j] = d.data[j + 1] = d.data[j + 2] = v;
        d.data[j + 3] = 255;
      }
      ctx(value.pic).putImageData(d, 0, 0);
      value.picDirty = false;
    }
    q.drawImage(value.pic, 0, 0, W, H);
  } else if (value?.width) q.drawImage(value, 0, 0, W, H);
}
function layer(c, W, H, k = 'buf') {
  if (c[k]?.width !== W || c[k]?.height !== H) c[k] = canvas(W, H);
  let q = ctx(c[k]);
  q.resetTransform();
  q.globalAlpha = 1;
  q.globalCompositeOperation = 'source-over';
  q.filter = 'none';
  q.clearRect(0, 0, W, H);
  return q;
}
function evaluate(n, c, p, A, t, W, H) {
  let id = idx(n),
    [a, b, d] = A,
    src = a instanceof GlyphSet ? a : null,
    f = b instanceof Field2D ? b : d instanceof Field2D ? d : null;
  if (n.bypass) return { [def(n).outputs[0] || 'I']: a };
  if ([0, 1, 2, 9].includes(id))
    return {
      G: generate(id, p, (c.pool ??= new GlyphSet()).clear(), W, H, src),
    };
  if (id === 3) {
    let q = layer(c, W, H),
      img = images.get(p.recursoId);
    q.translate(W / 2, H / 2);
    q.scale(p.escala, p.escala);
    if (img) {
      let z = (p.ajuste === 'cubrir' ? Math.max : Math.min)(
          W / img.width,
          H / img.height,
        ),
        w = p.ajuste === 'estirar' ? W : img.width * z,
        h = p.ajuste === 'estirar' ? H : img.height * z;
      q.drawImage(img, -w / 2, -h / 2, w, h);
    } else {
      q.fillStyle = 'white';
      if (p.recursoId === 'Rombo') {
        q.rotate(PI / 4);
        q.fillRect(-W * 0.28, -W * 0.28, W * 0.56, W * 0.56);
      } else {
        q.arc(0, 0, W * 0.4, 0, T);
        q.fill();
      }
    }
    return { I: q.canvas, F: analyze(q.canvas, p) };
  }
  if (id === 4) return { F: field(p, t + (a || 0), c.F || new Field2D()) };
  if (id >= 5 && id <= 7) {
    let P = geometry(id, p, W, H);
    if (id === 5) {
      let q = layer(c, 256, 256);
      q.scale(256 / W, 256 / H);
      trace(q, P);
      q.fillStyle = 'white';
      q.fill();
      return { P, F: analyze(q.canvas, {}) };
    }
    return { P };
  }
  if (id === 10) return { P: a ? contours(a, p, W, H) : new PathSet() };
  if (id === 24) {
    let F = c.F || new Field2D();
    for (let i = 0; i < F.data.length; i++) {
      let x = a?.data[i] ?? 0,
        y = b?.data[i] ?? 0,
        z = [
          x + y,
          x - y,
          x * y,
          Math.min(x, y),
          Math.max(x, y),
          abs(x - y),
          1 - (1 - x) * (1 - y),
          1 - x,
          lerp(x, y, p.peso),
        ][schemas[id].operación.split('|').indexOf(p.operación)];
      F.data[i] = p.recortar01 ? clamp(z) : z;
    }
    F.sdf = null;
    F.picDirty = true;
    return { F };
  }
  if (id >= 27 && id <= 29) {
    let v = 0;
    if (id === 27) {
      let div = p.división.split('/').map(Number);
      v =
        p.offset +
        p.amplitud *
          wave(
            T *
              (p.fase +
                t *
                  (p.modoFrecuencia === 'Hz'
                    ? p.frecuencia
                    : ((project.canvas.bpm / 240) * (div[1] || 1)) / div[0])),
            p.forma,
          );
    } else if (id === 28) {
      let x = a ?? 0,
        y = b ?? 0;
      v =
        (ops[p.operador]?.(x, y) ??
        { AND: x && y, OR: x || y, XOR: !!x !== !!y, NOT: !x }[p.operador])
          ? p.salidaVerdadera
          : p.salidaFalsa;
    } else {
      v =
        p.fuente === 'Cursor X'
          ? mouse.x / W
          : p.fuente === 'Cursor Y'
            ? mouse.y / H
            : p.fuente === 'Velocidad cursor'
              ? mouse.v
              : p.fuente === 'Web MIDI CC'
                ? cc[p.canalCC] || 0
                : fft(p.fuente);
      v = lerp(p.rangoMin, p.rangoMax, clamp(v * p.ganancia));
    }
    v = lerp(v, c.S ?? v, p.suavizado || 0);
    (c.history ??= []).push(v);
    if (c.history.length > 300) c.history.shift();
    return { S: v };
  }
  if (def(n).outputs === 'G') {
    let g = (c.pool ??= new GlyphSet()).copyFrom(src);
    if (id === 8 && b) onPath(g, b, p);
    else if (id === 13) {
      c.cols = [];
      for (let i = 0; i < g.count; i++) c.cols[g.lineIds[i]] = g.colIds[i];
    }
    if (id !== 8)
      modify(id, p, g, src, b, f, b instanceof Field2D ? 0 : b, c, W, H, t);
    return { G: g };
  }
  if (id === 35) return {};
  if (id === 33 || id === 34)
    return a instanceof GlyphSet ? { G: a } : { I: a };
  let q = layer(c, W, H);
  if (id === 31) paper(q, p, W, H, t);
  if (id === 32)
    q.filter = `blur(${p.desenfoqueDireccional}px) invert(${+p.invertir})`;
  if (id === 25 && c.prev && frame) {
    q.save();
    q.globalAlpha = p.decaimiento;
    q.translate(W / 2 + p.dx, H / 2 + p.dy);
    q.rotate(p.rotación * R);
    q.scale(p.zoom, p.zoom);
    q.drawImage(c.prev, -W / 2, -H / 2);
    q.restore();
    q.globalCompositeOperation = blend(p.modoFusión);
  }
  paint(q, a, W, H);
  if (id === 22) {
    let r = layer(c, W, H, 'other');
    paint(r, b, W, H);
    q.globalCompositeOperation = blend(p.modo);
    q.globalAlpha = p.opacidadB;
    q.drawImage(r.canvas, 0, 0);
  }
  if (id === 25) {
    let old = c.prev;
    c.prev = q.canvas;
    c.buf = old;
  }
  if (id === 32 && a) {
    if (p.resplandor) {
      q.globalCompositeOperation = 'screen';
      q.globalAlpha = p.resplandor / 2;
      q.filter = 'blur(12px)';
      q.drawImage(a, 0, 0);
    }
    if (p.aberraciónCromática || p.umbralBinario || p.ditheringBayer) {
      let img = q.getImageData(0, 0, W, H),
        v = img.data,
        xOffset = round(p.aberraciónCromática * cos(p.ángulo * R)),
        yOffset = round(p.aberraciónCromática * sin(p.ángulo * R));
      if (!scratch32 || scratch32.length < v.length)
        scratch32 = new Uint8ClampedArray(v.length);
      let orig = scratch32;
      orig.set(v);
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) {
          const i = y * W + x,
            redX = clamp(x + xOffset, 0, W - 1),
            redY = clamp(y + yOffset, 0, H - 1),
            blueX = clamp(x - xOffset, 0, W - 1),
            blueY = clamp(y - yOffset, 0, H - 1),
            redIndex = 4 * (redY * W + redX),
            blueIndex = 4 * (blueY * W + blueX);
          v[i * 4] = orig[redIndex];
          v[i * 4 + 2] = orig[blueIndex + 2];
          if (p.umbralBinario || p.ditheringBayer) {
            let z = (v[4 * i] + v[4 * i + 1] + v[4 * i + 2]) / 765;
            v[i * 4] =
              v[i * 4 + 1] =
              v[i * 4 + 2] =
                z >
                (p.ditheringBayer
                  ? bayer[(i % 4) + 4 * (floor(i / W) % 4)] / 16
                  : p.nivel)
                  ? 255
                  : 0;
          }
        }
      q.putImageData(img, 0, 0);
    }
  }
  return { I: q.canvas };
}
function combinarValores(valores, tipo, W, H) {
  let list = valores.filter((v) => v != null);
  if (list.length < 2) return list[0];
  if (tipo === 'G' && list.every((v) => v instanceof GlyphSet)) {
    let g = new GlyphSet();
    for (let v of list) g.append(v);
    return g;
  }
  if (tipo === 'P' && list.every((v) => v instanceof PathSet)) {
    let p = new PathSet();
    for (let v of list)
      for (let path of v.paths) {
        p.paths.push(path);
        p.length += path.totalLen;
      }
    return p;
  }
  if (tipo === 'F' && list.every((v) => v instanceof Field2D)) {
    let f = new Field2D(list[0].width, list[0].height);
    for (let i = 0; i < f.data.length; i++) {
      let sum = 0;
      for (let v of list) {
        if (v.width === f.width && v.height === f.height) sum += v.data[i];
        else
          sum += v.sampleBilinear(
            (i % f.width) / Math.max(1, f.width - 1),
            floor(i / f.width) / Math.max(1, f.height - 1),
          );
      }
      f.data[i] = sum / list.length;
    }
    return f;
  }
  if (
    (tipo === 'I' || tipo === 'A') &&
    list.every(
      (v) => v instanceof GlyphSet || typeof v?.getContext === 'function',
    )
  ) {
    let c = canvas(W, H),
      q = ctx(c);
    for (let v of list) {
      if (v instanceof GlyphSet) paint(q, v, W, H);
      else q.drawImage(v, 0, 0, W, H);
    }
    return c;
  }
  if (tipo === 'S') return list.reduce((a, v) => a + (+v || 0), 0);
  return list.at(-1);
}
function run(force = false) {
  let { width: W, height: H, loopDuration } = project.canvas,
    t = time(),
    changed = new Set(),
    list = order() || [],
    target = project.graph.displayNodeId;
  for (let n of list) {
    let i = idx(n),
      c = cache.get(n.id) || {},
      ins = edges().filter((e) => e.toNode === n.id),
      p = resolve(n, t % loopDuration),
      dynamic =
        [13, 17, 25, 26, 27, 28, 29].includes(i) ||
        (i === 4 && p.velocidad) ||
        p.animarSemilla ||
        p.textura === 'Grano fílmico' ||
        project.timeline.tracks.some((a) => a.nodeId === n.id) ||
        n.links;
    if (
      c.ready &&
      (n.locked ||
        (!force && !dynamic && !ins.some((e) => changed.has(e.fromNode))))
    )
      continue;
    let st = now(),
      A = [],
      source,
      entradas = new Map();
    for (let e of ins) {
      let h = cache.get(e.fromNode),
        k = inputIndex(n, e);
      if (k < 0) continue;
      if (!entradas.has(k)) entradas.set(k, []);
      entradas.get(k).push(h?.[outType(node(e.fromNode), e)]);
      if (k === 0 && !source) source = h?.glyphs;
    }
    for (let [k, valores] of entradas)
      A[k] = combinarValores(valores, def(n).inputs[k], W, H);
    try {
      let result = evaluate(n, c, p, A, t, W, H);
      if (result.G && i === 20 && Object.keys(project.charOverrides).length)
        override(result.G, p.factorGlobal);
      Object.assign(c, { G: null, I: null, F: null, P: null, S: null }, result);
      c.glyphs = result.G || source;
      c.ready = true;
      c.error = '';
    } catch (err) {
      c.error = err.message;
      console.warn(err);
    }
    c.ms = now() - st;
    c.avg = lerp(c.avg ?? c.ms, c.ms, 2 / 16);
    cache.set(n.id, c);
    changed.add(n.id);
  }
  let r =
    cache.get(target) ||
    cache.get(find(33)?.id) ||
    cache.get(list.at(-1)?.id) ||
    {};
  finalG = r.glyphs || new GlyphSet();
  if (!find(20) && Object.keys(project.charOverrides).length)
    override(finalG, 1);
  output = r.I || r.G || r.P || r.F || r.S;
  if (r.S != null) {
    let q = layer(r, W, H, 'signalPreview');
    q.fillStyle = cssv('--bg-panel');
    q.fillRect(0, 0, W, H);
    q.save();
    q.translate(0, H * 0.22);
    q.scale(W / 720, (H * 0.48) / 256);
    let plot = (r.plot ??= canvas(720, 256));
    scope(ctx(plot), r.history || [r.S]);
    q.drawImage(plot, 0, 0);
    q.restore();
    q.fillStyle = cssv('--fam-expr');
    q.textAlign = 'center';
    q.font = fontStr('Inter', 500, W * 0.065);
    q.fillText(r.S.toFixed(4), W / 2, H * 0.83);
    output = q.canvas;
  }
  return output;
}
const titles = [
  'Ref. 1 — Curva continua con bucle',
  'Ref. 2 — Anillos concéntricos con dial 360°',
  'Ref. 3 — Espirales en simetría cuádruple',
  'Ref. 4 — Grilla con tracking sinusoidal',
  'Ref. 5 — Campo denso con máscara de umbral',
  'Curva de Lissajous (3:4)',
  'Proyección de toroide',
  'Polígonos concéntricos (9 niveles)',
  'Espiral logarítmica áurea',
  'Doble hélice de dos cadenas',
  'Espiral de 5 brazos',
  'Silueta de ave (relleno y contorno)',
  'Silueta de pez con campo Curl',
  'Simetría bilateral de mariposa',
  'Curva sinusoidal con estrechamiento',
  'Tres capas en modo Multiplicar',
  'Dos bloques en modo Diferencia con feedback',
  'Simulación de gravedad, resortes y retorno elástico',
];
function blank(title) {
  return {
    schemaVersion: '1.0.0',
    id: uid(),
    title,
    author: '',
    notes: '',
    tags: [],
    createdAt: new Date().toISOString(),
    canvas: {
      width: 1080,
      height: 1350,
      preset: '4:5',
      fps: 60,
      bpm: 120,
      loopDuration: 10,
      seed: 42,
    },
    graph: { nodes: [], connections: [] },
    charOverrides: {},
    timeline: { tracks: [] },
    projection: {
      corners: copy(corners),
      softEdge: 0,
      invert: false,
      fadeSec: 0.4,
    },
    midiBindings: [],
  };
}
function layout() {
  let depth = {},
    groups = [],
    h = clamp(floor((graphEl.clientHeight - 34) / 2), 82, 108) + 15;
  for (let n of order() || []) {
    let d = (depth[n.id] = Math.max(
      0,
      ...edges()
        .filter((e) => e.toNode === n.id)
        .map((e) => depth[e.fromNode] + 1),
    ));
    (groups[d] ??= []).push(n);
  }
  groups.forEach((a, j) =>
    a.forEach((n, i) => {
      n.x = j * 330;
      n.y = (i - (a.length - 1) / 2) * h;
    }),
  );
}
function finish(a, p = {}) {
  if (!def(a).outputs.includes('I') || Object.keys(p).length)
    a = make(31, p, [a]);
  let { width: ancho, height: alto, preset: formato } = project.canvas;
  project.graph.displayNodeId = make(33, { ancho, alto, formato }, [a]).id;
  layout();
}
function example(j) {
  let previous = project;
  project = blank(titles[j]);
  let p = project,
    q = {},
    a,
    b,
    c,
    d,
    txt = (texto = 'TIPOGRAFÍA · ', tamaño = 21, params = {}) =>
      make(0, { texto, tamaño, repetir: true, copias: 60, ...params }),
    grid = (texto = 'FORMA Y ESPACIO ', params = {}) =>
      make(1, {
        texto,
        llenarLienzo: true,
        tamaño: 18,
        interlineado: 22,
        ...params,
      }),
    path = (a, b, params = {}) => make(8, params, [a, b]);
  try {
    if (j >= 2 && j <= 4) {
      p.canvas.height = j === 2 ? 1500 : 1400;
      p.canvas.preset = 'Personalizado';
    }
    switch (j) {
      case 0:
        a = path(
          txt('LOVE YOU ', 18, {
            fuente: 'Archivo Black',
            copias: 46,
            color: '#161616',
            mayúsculas: true,
          }),
          make(6, { suavizado: 0.85, subdivisiones: 1024 }),
          { espaciado: 1.2, compensarCurvatura: 0.65 },
        );
        q = {
          colorFondo: '#F4EFE6',
          textura: 'Papel algodón',
          opacidadTextura: 0.07,
          viñeta: 0.04,
        };
        break;
      case 1:
        a = make(
          15,
          {
            copias: 2,
            dx: 410,
            dy: 380,
            dRot: 12,
            origenX: -270,
            origenY: -265,
          },
          [
            make(21, {}, [
              make(2, { radio: 330, tamaño: 22, fuente: 'Archivo', peso: 700 }),
              make(9),
            ]),
          ],
        );
        break;
      case 2:
        a = make(14, { modo: 'Cuádruple XY' }, [
          path(
            txt(
              'YO SÍ QUE ME ALEGRO DE HABER CONOCIDO · LA ARMONÍA, EL TEMPO, EL ADAGIO · CON LA MÚSICA DE VIVALDI · LA TOCATA Y FUGA EN RE MENOR · ',
              14,
              {
                copias: 4,
                fuente: 'IBM Plex Sans Condensed',
                mayúsculas: true,
                color: '#1A1A1A',
              },
            ),
            make(7, {
              tipo: 'Cadena de volutas',
              vueltas: 1.65,
              radioInicio: 135,
              radioFin: 26,
              sentido: 'alternado',
            }),
            { compensarCurvatura: 0.75, escalaPorCurvatura: -0.12 },
          ),
        ]);
        break;
      case 3:
        a = make(
          13,
          {
            objetivo: 'Tracking por fila',
            variableEje: 'row',
            amplitud: 26,
            frecuencia: 0.24,
            velocidad: 1.2,
          },
          [
            make(1, {
              texto: 'A SORT OF TYPOGRAPHIC PRACTICE.',
              filas: 48,
              tamaño: 13,
              fuente: 'Space Mono',
              color: '#181818',
            }),
          ],
        );
        break;
      case 4:
        a = make(
          23,
          { umbralMin: 0.46, granularidad: 'Palabra', deshilachadoBorde: 0.22 },
          [
            grid('YES OR NO ', {
              filas: 46,
              tracking: 1.5,
              interlineado: 29,
              desfaseFila: 38,
              fuente: 'Archivo Black',
              tamaño: 26,
              peso: 900,
              mayúsculas: true,
              color: '#FFFFFF',
            }),
            make(4, {
              algoritmo: 'Bandas con grietas',
              escalaX: 3.2,
              velocidad: 0.35,
              contraste: 1.8,
            }),
          ],
        );
        q = { colorFondo: '#000000' };
        break;
      case 5:
        a = make(26, { scaleY: '1+0.4*sin(u*TAU*8+t)' }, [
          path(txt(), make(5, { primitiva: 'Lissajous', radio: 460 })),
        ]);
        break;
      case 6:
        a = make(
          26,
          {
            x: '540+(350+120*cos(row*TAU/24+t))*cos(col*TAU/48)',
            y: '675+(350+120*cos(row*TAU/24+t))*sin(col*TAU/48)*0.6+120*sin(row*TAU/24+t)',
            rot: 'col*TAU/48+PI/2',
          },
          [
            make(1, {
              texto: 'TOROIDE '.repeat(6),
              columnas: 48,
              filas: 24,
              tamaño: 15,
            }),
          ],
        );
        break;
      case 7:
        for (let k = 0; k < 9; k++) {
          b = make(12, { rotación: (k % 2) * 15 }, [
            path(
              txt('HEXÁGONO ', 18, { peso: 100 + k * 100 }),
              make(5, { primitiva: 'Polígono', radio: 80 + 51 * k }),
            ),
          ]);
          a = a ? make(21, {}, [a, b]) : b;
        }
        break;
      case 8:
        a = make(26, { size: '12+u*28' }, [
          path(txt(), make(7, { tipo: 'Áurea', vueltas: 5 })),
        ]);
        break;
      case 9:
        a = make(
          21,
          {},
          [0, 1].map((i) =>
            make(
              26,
              {
                x: `540+340*sin(18*u+t+${i}*PI)`,
                y: '80+1190*u',
                rot: 'atan2(1190,6120*cos(18*u+t+' + i + '*PI))',
              },
              [
                txt('HÉLICE · ', 22, {
                  copias: 26,
                  color: i ? '#164cde' : '#e54040',
                }),
              ],
            ),
          ),
        );
        break;
      case 10:
        a = make(18, { varX: 3, varY: 4 }, [
          make(14, { modo: 'Radial', segmentos: 5 }, [
            path(txt(), make(7, { vueltas: 1.4 })),
          ]),
        ]);
        break;
      case 11:
        b = make(5, { primitiva: 'Ave', radio: 475 });
        a = make(21, {}, [
          path(
            txt('AVE ', 25, { color: '#ed312a' }),
            make(10, { modo: 'Todos' }, [b]),
          ),
          make(11, {}, [grid('AVE '), b]),
        ]);
        break;
      case 12:
        a = make(16, { modoVector: 'Curl', fuerzaX: 16, fuerzaY: 16 }, [
          make(11, {}, [
            grid('PEZ ', { color: '#034ca4' }),
            make(5, { primitiva: 'Pez', radio: 495 }),
          ]),
          make(4),
        ]);
        break;
      case 13:
        a = make(14, {}, [
          path(
            txt('MARIPOSA ', 24, { fuente: 'Georgia' }),
            make(5, { primitiva: 'Mariposa', radio: 464 }),
          ),
        ]);
        break;
      case 14:
        a = make(
          26,
          {
            x: '540+360*sin(u*18+t)',
            y: '70+1210*u',
            scaleX: '1.4-1.1*u',
            scaleY: '1.4-1.1*u',
          },
          [txt('SINUSOIDE ', 33, { copias: 15 })],
        );
        break;
      case 15:
      case 16:
        for (let k = 0; k < (j === 15 ? 3 : 2); k++) {
          b = make(12, { rotación: k * 25 - 18, ty: 140 * (k - 1) }, [
            make(0, {
              texto: 'TIPO\nGRA\nFÍA',
              peso: 900,
              tamaño: 342,
              color: ['#1E3A8A', '#FF5A5F', '#D97706'][k],
            }),
          ]);
          if (j === 16)
            b = make(13, { fase: k * PI, frecuencia: 0, amplitud: 200 }, [b]);
          a = a
            ? make(22, { modo: j === 15 ? 'Multiplicar' : 'Diferencia' }, [
                a,
                b,
              ])
            : b;
        }
        if (j === 16) a = make(25, { decaimiento: 0.82, dx: 3 }, [a]);
        q = { textura: 'Papel prensa' };
        break;
      case 17:
        a = make(17, { colisiónGlifos: true, rigidezResortes: 50 }, [
          make(1, {
            texto: 'GRAVEDAD Y RETORNO',
            filas: 16,
            interlineado: 62,
            tamaño: 63,
            peso: 700,
          }),
        ]);
        break;
      default:
        a = make(0);
    }
    finish(a, q);
  } finally {
    project = previous;
  }
  return p;
}
const undo = [],
  redo = [],
  historiaT = [];
function fmtHist(v) {
  if (v === undefined) return '∅';
  if (typeof v === 'number') return String(Math.round(v * 1000) / 1000);
  if (typeof v === 'string') return v.length > 28 ? v.slice(0, 28) + '…' : v;
  if (Array.isArray(v)) return '[' + v.length + ' elementos]';
  if (v && typeof v === 'object') return '{}';
  return String(v);
}
function diffProyecto(a, b) {
  let out = [],
    na = new Map(a.graph.nodes.map((n) => [n.id, n])),
    nb = new Map(b.graph.nodes.map((n) => [n.id, n]));
  if (a.title !== b.title) out.push(`Título: «${a.title}» → «${b.title}»`);
  for (let [id, n] of na)
    if (!nb.has(id)) out.push('Eliminar nodo ' + names[idx(n)]);
  for (let [id, n] of nb)
    if (!na.has(id)) out.push('Añadir nodo ' + names[idx(n)]);
  for (let [id, n] of na) {
    let m = nb.get(id);
    if (!m) continue;
    let keys = new Set([
      ...Object.keys(n.params || {}),
      ...Object.keys(m.params || {}),
    ]);
    for (let k of keys) {
      let x = n.params?.[k],
        y = m.params?.[k];
      if (JSON.stringify(x) !== JSON.stringify(y))
        out.push(
          `${names[idx(n)]} · ${label(k)}: ${fmtHist(x)} → ${fmtHist(y)}`,
        );
    }
    for (let k of ['bypass', 'locked'])
      if (!!n[k] !== !!m[k])
        out.push(`${names[idx(n)]} · ${k === 'bypass' ? 'omitir' : 'bloquear'} ${m[k] ? 'activado' : 'desactivado'}`);
    if (JSON.stringify(n.links || {}) !== JSON.stringify(m.links || {}))
      out.push(`${names[idx(n)]} · mapeos actualizados`);
  }
  if (
    JSON.stringify(a.graph.connections) !== JSON.stringify(b.graph.connections)
  )
    out.push('Conexiones del grafo actualizadas');
  if (a.graph.displayNodeId !== b.graph.displayNodeId)
    out.push('Nodo visualizado cambiado');
  if (JSON.stringify(a.canvas) !== JSON.stringify(b.canvas))
    out.push('Lienzo actualizado');
  if (JSON.stringify(a.timeline) !== JSON.stringify(b.timeline))
    out.push('Línea de tiempo actualizada');
  if (JSON.stringify(a.projection) !== JSON.stringify(b.projection))
    out.push('Proyección actualizada');
  if (JSON.stringify(a.charOverrides) !== JSON.stringify(b.charOverrides))
    out.push('Modificaciones de caracteres actualizadas');
  return out;
}
function historial() {
  modal(
    'Historia de cambios',
    `<div class="col" style="gap:4px;max-height:60vh;overflow:auto">${undo
      .map((a, i) => {
        let cambio = diffProyecto(a, undo[i + 1] || project),
          txt = cambio.length
            ? cambio.slice(0, 3).join(' · ') +
              (cambio.length > 3 ? ` (+${cambio.length - 3})` : '')
            : 'Cambio de estado';
        return `<button class="border" data-act="saltar:${i}" style="text-align:left;height:auto;padding:6px 8px;white-space:normal"><span class="dim">${i + 1}. ${new Date(historiaT[i] || Date.now()).toLocaleTimeString()}</span><br>${esc(txt)}</button>`;
      })
      .join('')}${undo.length ? '' : '<p>Sin cambios todavía.</p>'}</div>`,
    560,
  );
}
function saltarHistoria(k) {
  if (k >= undo.length) return close();
  let states = [...undo, project],
    target = copy(states[k + 1]),
    snapshots = states.slice(0, k + 1).map(copy),
    times = historiaT.slice(0, k + 1);
  project = target;
  undo.length = 0;
  undo.push(...snapshots);
  historiaT.length = 0;
  historiaT.push(...times);
  redo.length = 0;
  if (!sel()) selected = nodes()[0]?.id;
  selection = [];
  graphSel.clear();
  wire = null;
  cache.clear();
  close();
  refresh();
  changed();
  lastKey = null;
  lastEdit = 0;
}
let portapapeles = null;
function copiarSeleccion() {
  if (!selection.length) return msg('Seleccioná nodos primero');
  portapapeles = {
    nodos: selection.map((id) => copy(node(id))).filter(Boolean),
    aristas: edges()
      .filter(
        (e) => selection.includes(e.fromNode) && selection.includes(e.toNode),
      )
      .map((e) => ({
        fromNode: e.fromNode,
        fromPort: e.fromPort,
        fromIndex: e.fromIndex,
        toNode: e.toNode,
        toPort: e.toPort,
        toIndex: e.toIndex,
      })),
  };
  msg(selection.length + ' nodos copiados');
}
function pegar() {
  if (!portapapeles?.nodos.length) return msg('Portapapeles vacío');
  push();
  let mapa = {},
    nuevos = [];
  for (let v of portapapeles.nodos) {
    let n = make(idx(v), v.params);
    n.x = v.x + 40;
    n.y = v.y + 40;
    mapa[v.id] = n.id;
    nuevos.push(n);
  }
  for (let e of portapapeles.aristas) {
    let original = node(e.fromNode),
      destino = node(mapa[e.toNode]);
    if (!original || !destino) continue;
    connect(
      node(mapa[e.fromNode]),
      destino,
      inputIndex(destino, e),
      outType(original, e),
      true,
      true,
    );
  }
  selected = nuevos[0].id;
  selection = nuevos.map((n) => n.id);
  sound('node_add');
  refresh();
  changed();
}
let lastEdit = 0,
  lastKey,
  auto,
  zoom = 1,
  panX = 0,
  panY = 0,
  scale = 1,
  ox = 0,
  oy = 0,
  gz = 1,
  gx = 0,
  gy = 0,
  guide = false,
  rules = false,
  normals = false,
  box,
  drag,
  space = false,
  panMoved = false,
  miniIndex = 0,
  lastData = 0,
  lastMs = 0,
  collapsed = new Set(),
  folded = new Set(),
  graphSel = new Set(),
  pixelView = false,
  fullMode = null,
  dialogDelete = null,
  modalOk = null,
  modalCancel = null,
  pixelBuf,
  stageWin,
  channel,
  connected = 0,
  exporting = false;
function push(key) {
  if (!key || lastKey !== key || now() - lastEdit > 500) {
    undo.push(copy(project));
    historiaT.push(now());
    if (undo.length > 100) {
      undo.shift();
      historiaT.shift();
    }
    redo.length = 0;
  }
  lastKey = key;
  lastEdit = now();
}
function changed() {
  dirty = true;
  clearTimeout(auto);
  if (!tutorial && !stage) {
    $('#save').title = 'Sin guardar';
    $('#save').style.color = 'var(--fam-comp)';
    auto = setTimeout(() => save(), 1500);
  }
  syncFullThrottled();
  checkTutorial();
}
let syncAt = 0,
  syncTimer = 0;
function syncFullThrottled() {
  clearTimeout(syncTimer);
  let n = Date.now();
  if (n - syncAt >= 50) {
    syncAt = n;
    sync('FULL_STATE');
  } else
    syncTimer = setTimeout(() => {
      syncAt = Date.now();
      sync('FULL_STATE');
    }, 50);
}
function flushSave() {
  if (!tutorial && $('#save')?.title === 'Sin guardar') {
    try {
      if (dirty) render(true);
    } finally {
      mirror(copy(project));
      save();
    }
  }
}
window.addEventListener('pagehide', flushSave);
function history(back) {
  let a = back ? undo : redo,
    b = back ? redo : undo;
  if (!a.length) return;
  b.push(copy(project));
  if (back) historiaT.pop();
  else historiaT.push(now());
  project = a.pop();
  if (!sel()) selected = nodes()[0]?.id;
  selection = [];
  graphSel.clear();
  wire = null;
  cache.clear();
  refresh();
  changed();
  lastKey = null;
  lastEdit = 0;
}
function load(p) {
  if (p !== project) flushSave();
  clearTimeout(auto);
  project = p;
  project.timeline = normalizarTimeline(
    project.timeline,
    project.canvas.loopDuration,
  );
  project.timeline.tracks = project.timeline.tracks.filter((tr) => {
    let n = project.graph.nodes.find((v) => v.id === tr.nodeId);
    return n && typeof n.params?.[tr.key] === 'number';
  });
  project.midiBindings = Array.isArray(project.midiBindings)
    ? project.midiBindings
    : [];
  for (const n of nodes()) {
    if (!n.links) continue;
    const links = normalizarEnlaces(n);
    if (Object.keys(links).length) n.links = links;
    else delete n.links;
  }
  let fixed = 0;
  project.graph.connections = project.graph.connections
    .map((e) => {
      if (!e || typeof e !== 'object') {
        fixed++;
        return null;
      }
      const a = node(e.fromNode),
        b = node(e.toNode);
      if (!a || !b || !def(a) || !def(b)) {
        fixed++;
        return null;
      }
      let j = inputIndex(b, e),
        fromIndex = outIndex(a, e),
        repaired = false;
      if (j < 0) {
        j = def(b).inputs.findIndex(
          (x, i) =>
            portNames[x] === e.toPort || portId(def(b).inputs, i) === e.toPort,
        );
        repaired = true;
      }
      let k = fromIndex >= 0 ? def(a).outputs[fromIndex] : null;
      if (j < 0 || !k || !fits(k, def(b).inputs[j])) {
        fromIndex =
          j >= 0
            ? def(a).outputs.findIndex((t) => fits(t, def(b).inputs[j]))
            : -1;
        k = fromIndex >= 0 ? def(a).outputs[fromIndex] : null;
        repaired = true;
      }
      if (j < 0 || fromIndex < 0 || !k) {
        fixed++;
        return null;
      }
      if (repaired) fixed++;
      return {
        ...e,
        fromIndex,
        fromPort: portId(def(a).outputs, fromIndex),
        toIndex: j,
        toPort: portId(def(b).inputs, j),
      };
    })
    .filter(Boolean);
  if (fixed) msg(fixed + ' conexiones obsoletas reparadas');
  if (!order()) msg('El grafo cargado es cíclico o está incompleto');
  playing = false;
  frame = 0;
  cache.clear();
  undo.length = redo.length = historiaT.length = 0;
  selection = [];
  wire = null;
  graphSel.clear();
  selected = nodes()[0]?.id;
  view = 'Nodos';
  tab = 'Operadores';
  right = 'Parámetros';
  bottom = 'Grafo nodal';
  tool = 'V';
  zoom = 1;
  panX = panY = 0;
  dirty = true;
  refresh();
  fitGraph();
  render(true);
  sync('FULL_STATE');
  lastKey = null;
  lastEdit = 0;
}
function head() {
  html(
    'header',
    ic('logo', 'logo') +
      btn(
        'library',
        'lib',
        'Biblioteca',
        '',
        '<span class="wide">Biblioteca</span>' + ic('down'),
      ) +
      sep +
      '<div class="row grow"><input aria-label="Título de composición" id="title" value="' +
      esc(project.title) +
      '">' +
      btn('save', 'save', 'Guardado · Ctrl+S') +
      '</div><div id="transport" class="row">' +
      btn('zero', 'reset', 'Ir a t=0', 'optional') +
      btn('prev', 'prev', 'Cuadro −1 (,)') +
      btn('play', 'play', 'Reproducir / Pausar (Espacio)') +
      btn('next', 'next', 'Cuadro +1 (.)') +
      btn('loop', 'loop', 'Bucle', loop ? 'on' : '') +
      '<span id="clock">00:00.00</span><small id="frame">F 0000</small></div>' +
      sep +
      btn(
        'gallery',
        'grid',
        'Galería',
        '',
        '<span class="wide">Galería</span>',
      ) +
      btn('reference', 'book', 'Referencia (F1)') +
      btn(
        'fullCanvas',
        'screen',
        'Pantalla completa de composición',
        fullMode === 'comp' ? 'on' : '',
      ) +
      btn(
        'fullGraph',
        'nodes',
        'Pantalla completa de nodos',
        fullMode === 'graph' ? 'on' : '',
      ) +
      sep +
      btn('export', 'export', 'Exportar', 'primary', '<span class="wide">Exportar</span>') +
      btn('audio', muted ? 'mute' : 'audio', 'Audio (M)') +
      btn('theme', 'sun', 'Tema'),
  );
  $('#title').oninput = (e) => {
    push('title');
    project.title = e.target.value;
    changed();
  };
  $('[data-act=save]').id = 'save';
  $('[data-act=play]').id = 'play';
  html(
    '#history',
    btn('undo', 'undo', 'Deshacer · Ctrl+Z') +
      btn('redo', 'redo', 'Rehacer · Ctrl+Shift+Z') +
      btn('historial', 'data', 'Historia de cambios'),
  );
  html(
    '#filter',
    ic('search') +
      '<input aria-label="Buscar operador" id="query" placeholder="Buscar operador…"><small>⌕</small>',
  );
  let queryT = 0;
  $('#query').oninput = () => {
    clearTimeout(queryT);
    queryT = setTimeout(catalog, 100);
  };
  html(
    'footer',
    '<span><i class="dot"></i>Motor activo</span>' +
      sep +
      '<span id="num"></span><span id="dims"></span><span id="coord" class="optional"></span><span class="grow"></span><span id="connection"></span>' +
      btn('prof', 'data', 'Perfilador', '', '<span id="perf">60 FPS</span>') +
      sep +
      btn(
        'reference',
        'help',
        'Referencia (F1)',
        '',
        'Referencia <small>F1</small>',
      ),
  );
  updateTime();
}
function updateTime() {
  let t = time(),
    pad = (n) => String(floor(n)).padStart(2, '0');
  setText(
    '#clock',
    pad(t / 60) + ':' + pad(t % 60) + '.' + pad((t * 100) % 100),
  );
  setText('#frame', 'F ' + String(frame).padStart(4, '0'));
  let seek = $('#seek'),
    dur = project.canvas.loopDuration || 10;
  if (seek) {
    seek.value = t;
    seek.style.setProperty('--fill', (100 * clamp(t, 0, dur)) / dur + '%');
  }
  if ($('#seekTime')) $('#seekTime').textContent = t.toFixed(2) + ' s';
}
async function toggleFull(mode) {
  let same = fullMode === mode;
  document.body.classList.remove('full-comp', 'full-graph');
  fullMode = same ? null : mode;
  if (!same) document.body.classList.add(mode === 'comp' ? 'full-comp' : 'full-graph');
  try {
    if (same && document.fullscreenElement) await document.exitFullscreen();
    else if (!same && document.documentElement.requestFullscreen && !document.fullscreenElement)
      await document.documentElement.requestFullscreen();
  } catch {}
  if (same || mode === 'graph') fitGraph();
  position();
  bars();
  dirty = true;
}
function bars() {
  html(
    '#views',
    btn('left', 'panel', 'Operadores', 'mobile') +
      btn(
        'pixel',
        'grid',
        'Vista de cuadrícula de píxeles',
        pixelView ? 'active on' : '',
      ) +
      btn('right', 'panelR', 'Parámetros', 'mobile'),
  );
  html(
    '#tools',
    [
      'Selección de carácter',
      'Pluma / Trazo',
      'Texto directo',
      'Campo de fuerza',
      'Paneo',
    ]
      .map(
        (s, i) =>
          (i === 3 ? '<hr>' : '') +
          btn(
            'tool:' + 'VPTFH'[i],
            ['cursor', 'pen', 'text', 'force', 'hand'][i],
            s + ' (' + 'VPTFH'[i] + ')',
            tool === 'VPTFH'[i] ? 'on' : '',
          ),
      )
      .join(''),
  );
  html(
    '#guides',
    btn('guide', 'guide', 'Guías (G)', guide ? 'on' : '') +
      btn('rules', 'ruler', 'Reglas', rules ? 'on' : ''),
  );
  html(
    '#zoom',
    btn('minus', 'minus', 'Reducir') +
      '<button data-act="fit" id="zl"></button>' +
      btn('plus', 'plus', 'Ampliar') +
      sep +
      btn('fit', 'fit', 'Encuadrar · Mayús+1'),
  );
  $('#overlay').style.cursor = {
    V: 'default',
    P: 'crosshair',
    T: 'text',
    F: 'crosshair',
    H: 'grab',
  }[tool];
  for (let b of all('#tools button,#guides button'))
    b.setAttribute('aria-pressed', String(b.classList.contains('on')));
  let tabs = (a, arr, v) =>
    arr
      .map((s) =>
        btn(a + ':' + s, '', s, v === s ? 'selected' : '').replace(
          '<button ',
          `<button role="tab" aria-selected="${v === s}" `,
        ),
      )
      .join('');
  html(
    '#leftTabs',
    tabs(
      'tab',
      view === 'Nodos' ? ['Operadores', 'Recursos'] : ['Pila', 'Recursos'],
      tab,
    ) + btn('left', 'panel', 'Contraer panel'),
  );
  html(
    '#rightTabs',
    tabs('rightTab', ['Parámetros', 'Datos'], right) +
      btn('right', 'panelR', 'Contraer panel'),
  );
  html(
    '#bottomTabs',
    btn(
      'graph',
      'nodes',
      'Grafo nodal',
      bottom === 'Grafo nodal' ? 'selected' : '',
      'Grafo nodal',
    ).replace(
      '<button ',
      `<button role="tab" aria-selected="${bottom === 'Grafo nodal'}" `,
    ) +
      btn(
        'timeline',
        'time',
        'Línea de tiempo',
        bottom === 'Línea de tiempo' ? 'selected' : '',
        'Línea de tiempo',
      ).replace(
        '<button ',
        `<button role="tab" aria-selected="${bottom === 'Línea de tiempo'}" `,
      ) +
      '<div class="bar end">' +
      (bottom === 'Grafo nodal'
        ? btn('gminus', 'minus', 'Reducir grafo') +
          '<button id="gz" data-act="gfit" title="Zoom del grafo · clic para encuadrar" aria-label="Zoom del grafo, encuadrar"></button>' +
          btn('gplus', 'plus', 'Ampliar grafo') +
          btn('gfit', 'fit', 'Encuadrar grafo') +
          sep +
          btn(
            'multiEntradas',
            'nodes',
            'Acumular conexiones en una entrada · Mayús al soltar',
            multiEntradas ? 'on' : '',
            'Múltiples',
          ) +
          btn(
            'quick',
            'plus',
            'Añadir operador (Mayús+A)',
            'border',
            'Operador',
          )
        : '') +
      btn('collapse', 'down', 'Contraer panel') +
      '</div>',
  );
  show('#graph', bottom === 'Grafo nodal');
  show('#timeline', bottom !== 'Grafo nodal');
  if (bottom !== 'Grafo nodal') timeline();
  $('#app').style.setProperty('--b', bottomHeight || '');
  gTransform();
  position();
}
let bottomHeight = '',
  sizes = {};
function catalog() {
  let q = $('#query').value.toLowerCase();
  show('#filter', tab === 'Operadores');
  if (tab === 'Recursos') {
    resources();
    return;
  }
  if (tab === 'Pila') {
    html(
      '#catalog',
      '<div class="col pad">' +
        (order() || [])
          .map(
            (n) =>
              `<div draggable="true" data-stack="${n.id}" class="row border" style="padding:4px"><button data-act="sel:${n.id}" class="grow cut ${n.id === selected ? 'on' : ''}">${ic(symbols[idx(n)])}${def(n).name}</button>${btn('bypass:' + n.id, 'eye', 'Omitir', n.bypass ? 'warn' : '')}</div>`,
          )
          .join('') +
        btn('quick', 'plus', 'Operador', 'border', 'Operador') +
        '</div>',
    );
    return;
  }
  html(
    '#catalog',
    families
      .map((s, j) => {
        let list = registry
          .map((d, i) => ({ ...d, i }))
          .filter(
            (d) =>
              d.family === fam[j] &&
              [d.name, d.type, s].join(' ').toLowerCase().includes(q),
          );
        return list.length
          ? `<div class="family" style="--c:${colors[j]}"><button class="cat" data-act="fold:${j}">${ic(collapsed.has(j) && !q ? 'right' : 'down')}${s}<small class="end">${list.length}</small></button>${collapsed.has(j) && !q ? '' : list.map((d) => `<button class="op ${idx(sel()) === d.i ? 'current' : ''}" draggable="true" data-op="${d.i}" data-act="add:${d.i}" title="Añadir ${d.name}">${ic(symbols[d.i])}${d.name}<span class="end">+</span></button>`).join('')}</div>`
          : '';
      })
      .join(''),
  );
}
function control(k, v, i, schema = schemas[i]?.[k]) {
  let attr = `data-key="${esc(k)}" aria-label="${label(k)}"`,
    field = '',
    l = label(k),
    marca = '',
    special =
      k === 'fuente' && i !== 29
        ? fonts
        : k === 'recursoId'
          ? ['Círculo', 'Rombo', ...images.keys()]
          : null;
  if (typeof v === 'boolean')
    field = `<input type="checkbox" ${attr} ${v ? 'checked' : ''}>`;
  else if (typeof v === 'number') {
    let [min, max, step, unit] = range(k, i),
      attrs = `min="${min}" max="${max}" step="${step}" value="${v}" ${attr}`,
      n = sel(),
      tr = n && pistaDe(n.id, k),
      link = n && leerLink(n.links?.[k]);
    marca =
      (tr ? ' <small class="param-mark" title="Pista de cuadros clave activa">◆</small>' : '') +
      (link
        ? ` <small class="param-mark${link.enabled ? '' : ' off'}" title="${esc(resumenLink(link))}">↯</small>`
        : '');
    field = `<input type="range" ${attrs} style="--fill:${clamp((v - min) / (max - min)) * 100}%"><input type="number" ${attrs}>${unit ? `<small>${unit}</small>` : ''}`;
  } else if (special || (typeof schema === 'string' && schema.includes('|')))
    field = `<select ${attr}>${opts(special || schema.split('|'), v)}</select>`;
  else if (/^#[a-f0-9]{6}$/i.test(v))
    field = `<div class="row" style="width:58%"><input type="color" ${attr} value="${v}"><input class="grow" ${attr} value="${v.toUpperCase()}" maxlength="7"></div>`;
  else if (['texto', 'cuerpo'].includes(k) || Array.isArray(v)) {
    if (k === 'anillos' || k === 'paradas')
      return `<div class="col"><div class="row spread">${l}${btn('extra:' + k, 'plus', 'Añadir')}</div>${v.map((x, j) => `<div class="row">${k === 'anillos' ? btn('ring:' + j, 'rings', 'Anillo ' + (j + 1), 'border grow', 'Anillo ' + (j + 1) + ' · ' + x.radio + ' px') : `<input type="color" data-stop="${j}" value="${x}">`}${btn('remove:' + k + ':' + j, 'trash', 'Eliminar')}</div>`).join('')}</div>`;
    return `<div class="col" style="gap:7px"><span class="lbl">${l}</span><textarea spellcheck="false" ${attr}>${esc(Array.isArray(v) ? JSON.stringify(v) : v)}</textarea></div>`;
  } else
    field = `<input ${attr} value="${esc(v)}" ${k === 'separador' ? 'placeholder="Espacio"' : ''}>`;
  return `<div class="field"><span class="${typeof v === 'number' ? 'scrub' : ''}" title="${esc(l)}">${esc(l)}${marca}</span>${field}</div>`;
}
const section = (title, body, key = title) => {
  let open = !folded.has(key);
  return `<div class="section${open ? '' : ' folded'}">${
    title
      ? `<button class="sec-head" data-act="foldSec:${esc(key)}" aria-expanded="${open}">${ic(open ? 'down' : 'right')}${title}</button>`
      : ''
  }<div class="sec-body">${body}</div></div>`;
};
function connectionPanel(n) {
  let inputs = def(n).inputs;
  if (!inputs.length) return '';
  return section(
    'Entradas',
    [...inputs]
      .map((k, j) => {
        let list = edges().filter(
          (e) => e.toNode === n.id && inputIndex(n, e) === j,
        );
        return `<div class="field"><span>${ptype[k]}${inputs.length > 1 ? ' ' + (j + 1) : ''}</span><div class="row grow">${
          list.length
            ? list
                .map((e) => {
                  let a = node(e.fromNode);
                  return `<button data-act="sel:${e.fromNode}" title="Seleccionar ${esc(def(a)?.name || 'origen')}">${esc(def(a)?.name || 'Origen')}</button><button class="ico" data-act="disconnect:${e.id}" aria-label="Quitar conexión" title="Quitar conexión">×</button>`;
                })
                .join('')
            : '<small>Sin conexión</small>'
        }<button class="ico" data-act="connectInput:${n.id}:${j}" aria-label="Añadir entrada ${j + 1}" title="Añadir entrada compatible">+</button></div></div>`;
      })
      .join(''),
  );
}
function resumenLink(raw) {
  let l = leerLink(raw);
  if (!l) return '';
  let src = node(l.source),
    name = src ? def(src).name : 'Señal eliminada',
    n = (x) => (+x.toFixed(3)).toString();
  if (!l.enabled) return name + ' · desactivado';
  let amount = l.amount === 1 ? '' : n(l.amount) + ' × ',
    offset = l.offset
      ? (l.offset > 0 ? ' + ' : ' − ') + n(Math.abs(l.offset))
      : '';
  return (
    name +
    ' → ' +
    (l.mode === 'set' ? 'reemplaza' : 'suma') +
    ' ' +
    amount +
    'señal' +
    offset
  );
}
function aplicarLink(target, key, raw) {
  let l = escribirLink(raw);
  if (
    !target ||
    !l ||
    !node(l.source) ||
    l.source === target.id ||
    typeof target.params?.[key] !== 'number'
  )
    return false;
  let prev = target.links ? copy(target.links) : null;
  (target.links ??= {})[key] = l;
  if (!order()) {
    if (prev) target.links = prev;
    else delete target.links;
    return false;
  }
  return true;
}
function camposAjustesLink(link = null) {
  let l = leerLink(link) || {
    amount: 1,
    offset: 0,
    mode: 'sum',
    enabled: true,
  };
  return (
    `<div class="row"><label class="field grow"><span>Cantidad</span><input id="mapAmount" type="number" step="any" value="${l.amount}"></label><label class="field grow"><span>Desplazamiento</span><input id="mapOffset" type="number" step="any" value="${l.offset}"></label></div>` +
    `<label class="field"><span>Modo</span><select id="mapMode"><option value="sum"${l.mode === 'sum' ? ' selected' : ''}>Sumar al valor del parámetro</option><option value="set"${l.mode === 'set' ? ' selected' : ''}>Reemplazar el valor del parámetro</option></select></label>` +
    `<label class="field"><span>Activo</span><input id="mapEnabled" type="checkbox"${l.enabled ? ' checked' : ''}></label>` +
    '<small>Sumar: parámetro + desplazamiento + señal × cantidad. Reemplazar: desplazamiento + señal × cantidad. Se recalcula en cada cuadro.</small>'
  );
}
function camposFuenteParam(target, selectedKey = '', selectedSource = '') {
  let srcs = nodes().filter(
      (v) => v.id !== target.id && [...def(v).outputs].includes('S'),
    ),
    numeric = Object.keys(target.params || {}).filter(
      (k) => typeof target.params[k] === 'number',
    );
  if (!selectedKey || !numeric.includes(selectedKey))
    selectedKey = numeric[0] || '';
  if (!selectedSource || !srcs.some((v) => v.id === selectedSource))
    selectedSource = srcs[0]?.id || '';
  return (
    `<label class="field"><span>Señal origen</span><select id="mapSrc">${srcs
      .map(
        (v) =>
          `<option value="${esc(v.id)}"${v.id === selectedSource ? ' selected' : ''}>${esc(def(v).name)}</option>`,
      )
      .join('') || '<option value="">Sin señales disponibles</option>'}</select></label>` +
    `<label class="field"><span>Parámetro destino</span><select id="mapDst">${numeric
      .map(
        (k) =>
          `<option value="${esc(k)}"${k === selectedKey ? ' selected' : ''}>${label(k)}</option>`,
      )
      .join('') || '<option value="">Sin parámetros numéricos</option>'}</select></label>`
  );
}
function leerAjustesLink() {
  let amount = +$('#mapAmount')?.value,
    offset = +$('#mapOffset')?.value;
  if (!Number.isFinite(amount) || !Number.isFinite(offset)) return null;
  return {
    amount,
    offset,
    mode: $('#mapMode')?.value === 'set' ? 'set' : 'sum',
    enabled: !!$('#mapEnabled')?.checked,
  };
}
function mappingPanel(n) {
  let p = n.params,
    sigs = nodes().filter(
      (v) => v.id !== n.id && [...def(v).outputs].includes('S'),
    ),
    numeric = Object.keys(p).filter((k) => typeof p[k] === 'number'),
    links = Object.entries(n.links || {}),
    rows = links
      .map(([k, raw]) => {
        let l = leerLink(raw),
          activo = l?.enabled !== false;
        return `<div class="map-row${activo ? '' : ' off'}"><div class="grow"><strong>${esc(label(k))}</strong><small class="cut">${esc(resumenLink(raw) || 'Mapeo inválido')}</small></div>${btn('editMap:' + k, 'sym', 'Editar mapeo')}${btn('unlink:' + k, 'trash', 'Quitar mapeo')}</div>`;
      })
      .join('');
  return section(
    'Mapeo de parámetros',
    (rows || '<small>Sin mapeos activos</small>') +
      (numeric.length && sigs.length
        ? btn('mapParam', 'plus', 'Mapear desde señal…', 'border')
        : '') +
      (def(n).outputs.includes('S')
        ? btn('mapFromSignal', 'plus', 'Mapear a otro operador…', 'border')
        : ''),
  );
}
function inspect() {
  let n = sel();
  if (!n) {
    html('#inspector', '');
    html('#help', '');
    return;
  }
  let i = idx(n),
    p = n.params,
    chars = selection.length && right === 'Parámetros';
  html(
    '#help',
    btn('doc', 'help', 'Documentación', 'docs', 'Documentación ' + ic('right')),
  );
  let title = `<div class="row pad" style="--c:${color(i)};border-bottom:var(--line)"><span class="badge">${ic(chars ? 'cursor' : symbols[i])}</span><h2 class="grow">${chars ? 'Caracteres (' + selection.length + ')' : names[i]}</h2>${btn(chars ? 'deselect' : 'more', chars ? 'right' : 'more', chars ? 'Volver' : 'Opciones del nodo')}</div>`;
  if (right === 'Datos') {
    html('#inspector', title + '<div id="stats"></div>');
    dataPanel();
    return;
  }
  if (chars) {
    let j = selection[0],
      g = finalG;
    p = {
      char: g?.char(j) || '',
      dx: 0,
      dy: 0,
      dRot: 0,
      dScaleX: 1,
      dScaleY: 1,
      color: hex(g, j),
      alpha: g.alpha[j],
      size: g.size[j],
      fuente: fonts[g.fontIdx[j]],
      trazoColor: '#000000',
      strokeWidth: 0,
      pinned: false,
      ...project.charOverrides[j],
    };
    i = -1;
  }
  let keys = Object.keys(p),
    renderKeys = (list) => list.map((k) => control(k, p[k], i)).join(''),
    typeKeys = Object.keys(font),
    body = [0, 1].includes(i)
      ? section(
          'Contenido',
          renderKeys(keys.filter((k) => !typeKeys.includes(k))),
        ) + section('Tipografía', renderKeys(typeKeys))
      : section(
          chars
            ? 'Edición por carácter'
            : i === 26
              ? 'Expresiones'
              : 'Configuración',
          renderKeys(keys),
        );
  if (!chars) body += connectionPanel(n) + mappingPanel(n);
  if (i === 29)
    body += section(
      '',
      btn('mic', '', 'Activar micrófono', 'border') +
        btn('midi', '', 'Conectar MIDI', 'border'),
    );
  if (i === 34)
    body += section('', btn('projection', '', 'Proyección', 'border'));
  if (i === 3)
    body += section('', btn('uploadImage', '', 'Cargar imagen', 'border'));
  if (i === 20 || chars)
    body += section('', btn('clear', '', 'Restablecer selección', 'border'));
  html(
    '#inspector',
    title + body + '<div class="pad warn" id="error" aria-live="polite"></div>',
  );
  all('#inspector [data-key]').forEach((el) => {
    let k = el.dataset.key;
    el.oninput = () => {
      let v = el.type === 'checkbox' ? el.checked : el.value;
      if (typeof p[k] === 'number') {
        if (el.value === '') return;
        v = clamp(+v, +el.min, +el.max);
        if (+el.step === 1) v = round(v);
      }
      if (Array.isArray(p[k])) {
        try {
          v = JSON.parse(v);
          if (!Array.isArray(v)) throw 1;
        } catch {
          return;
        }
      }
      if (el.maxLength === 7 && !/^#[a-f0-9]{6}$/i.test(v)) return;
      setParam(k, v, el);
    };
    if (typeof p[k] === 'number') {
      el.ondblclick = () =>
        setParam(k, schemas[i]?.[k] ?? (k.includes('Scale') ? 1 : 0));
      el.oncontextmenu = (e) => {
        e.preventDefault();
        paramMenu(k);
      };
      if (el.type === 'number') {
        let target = el.closest('.field').firstElementChild;
        el.addEventListener('pointerdown', (e) => {
          if (e.button !== 0) return;
          let x0 = e.clientX,
            v0 = +el.value,
            editing = false;
          gesture(e, (x, y, ev) => {
            if (!editing && Math.abs(ev.clientX - x0) < 4) return;
            if (!editing) {
              editing = true;
              push();
              el.blur();
            }
            setParam(
              k,
              clamp(
                +(
                  v0 +
                  x * +el.step * (ev.shiftKey ? 0.1 : ev.altKey ? 10 : 1)
                ).toFixed(4),
                +el.min,
                +el.max,
              ),
              null,
              true,
            );
          });
        });
        target.onpointerdown = (e) => {
          e.preventDefault();
          push();
          let init = +el.value;
          gesture(e, (x, y, ev) =>
            setParam(
              k,
              clamp(
                +(
                  init +
                  x * +el.step * (ev.shiftKey ? 0.1 : ev.altKey ? 10 : 1)
                ).toFixed(4),
                +el.min,
                +el.max,
              ),
              null,
              true,
            ),
          );
        };
        target.oncontextmenu = el.oncontextmenu;
        target.ondblclick = el.ondblclick;
      }
    }
  });
  all('[data-stop]').forEach(
    (el) =>
      (el.oninput = () => {
        push('stop');
        n.params.paradas[el.dataset.stop] = el.value;
        changed();
      }),
  );
}
function refocus(f) {
  let s = f?.dataset?.key
    ? `#inspector [data-key="${f.dataset.key}"]`
    : f?.dataset?.act
      ? `[data-act="${f.dataset.act}"]`
      : null;
  if (s) $(s)?.focus();
}
function setParam(k, v, el, skip = false) {
  let n = sel(),
    i = idx(n);
  if (!skip) push(n.id + k);
  if (selection.length) {
    for (let j of selection) (project.charOverrides[j] ??= {})[k] = v;
  } else {
    n.params[k] = v;
    if (typeof v === 'number') {
      let tr = pistaDe(n.id, k);
      if (tr) {
        let t = clamp(time() % duracion(), 0, duracion());
        tr.keys = ponerClave(tr.keys, t, v, duracion());
        if (bottom === 'Línea de tiempo') timeline();
      }
    }
    if (
      [
        'texto',
        'copias',
        'separador',
        'mayúsculas',
        'filas',
        'columnas',
      ].includes(k)
    )
      project.charOverrides = {};
  }
  all(`#inspector [data-key="${k}"]`).forEach((a) => {
    if (a !== el) {
      if (a.type === 'checkbox') a.checked = v;
      else a.value = Array.isArray(v) ? JSON.stringify(v) : v;
    }
    if (a.type === 'range')
      a.style.setProperty(
        '--fill',
        (100 * (v - a.min)) / (a.max - a.min) + '%',
      );
  });
  if (i === 33 && ['formato', 'ancho', 'alto'].includes(k)) {
    let p = n.params;
    if (k === 'formato' && formats[v]) [p.ancho, p.alto] = formats[v];
    else p.formato = 'Personalizado';
    Object.assign(project.canvas, {
      width: p.ancho,
      height: p.alto,
      preset: p.formato,
    });
    if (k === 'formato') {
      let f = document.activeElement;
      inspect();
      refocus(f);
    }
    position();
  }
  if (i === 34) {
    let p = n.params;
    Object.assign(project.projection, {
      corners: p.esquinas,
      calibrationPattern: p.patrónCalibración,
      blackout: p.blackout,
      fadeSec: p.fundidoSeg,
      mirrorX: p.espejoHorizontal,
      softEdge: p.suavizadoBordes,
    });
  }
  sound(
    typeof v === 'boolean' ? (v ? 'ui_toggle_on' : 'ui_toggle_off') : 'ui_tick',
  );
  changed();
}
function selectNode(id, data = false) {
  let prev = selected;
  selected = id;
  selection = [];
  graphSel.clear();
  wire = null;
  if (data) right = 'Datos';
  else right = 'Parámetros';
  bars();
  catalog();
  inspect();
  let oldEl = prev && document.querySelector(`.node[data-node="${prev}"]`),
    newEl = id && document.querySelector(`.node[data-node="${id}"]`);
  if (!newEl) graph();
  else {
    oldEl?.classList.remove('sel');
    newEl.classList.add('sel');
    wires();
  }
  overlay();
  if (innerWidth <= 760) {
    $('nav')?.classList.remove('open');
    $('aside')?.classList.add('open');
  }
}
function refresh() {
  head();
  bars();
  catalog();
  inspect();
  graph();
  position();
}
function add(i, x, y, dup) {
  push();
  let prev = sel(),
    end = find(33),
    paperNode = find(31),
    n = make(i, dup ? dup.params : {}),
    A = def(n).inputs,
    oldTarget = node(project.graph.displayNodeId);
  if (!dup && i !== 35) {
    let downstream = edges().find(
      (e) => e.fromNode === prev?.id && idx(node(e.toNode)) === 8,
    );
    if (downstream && A[0] === 'G' && i >= 12) prev = node(downstream.toNode);
    let inserted = false;
    for (let j = 0; j < A.length; j++) {
      let a = [prev, ...nodes().slice().reverse()].find(
        (a) =>
          a &&
          a !== n &&
          [...def(a).outputs].some((t) => fits(t, A[j])) &&
          !edges().some((e) => e.fromNode === a.id && e.toNode === n.id),
      );
      if (!a) continue;
      let old = edges().filter((e) => e.fromNode === a.id);
      connect(a, n, j, null, true);
      if (!j)
        for (let e of old) {
          let b = node(e.toNode);
          if (connect(n, b, inputIndex(b, e), null, true)) inserted = true;
        }
    }
    if (!inserted && i !== 33 && i !== 34) {
      let target =
        prev &&
        edges().find(
          (e) =>
            e.fromNode === prev.id &&
            fits(
              def(n).outputs[0],
              def(node(e.toNode)).inputs[inputIndex(node(e.toNode), e)],
            ),
        );
      if (!A && target)
        inserted = connect(
          n,
          node(target.toNode),
          inputIndex(node(target.toNode), target),
          null,
          true,
        );
      else if (def(n).outputs === 'G' && paperNode)
        inserted = connect(n, paperNode, 0, null, true);
      else if (['I', 'G'].includes(def(n).outputs) && end)
        inserted = connect(n, end, 0, null, true);
      else if (def(n).outputs.includes('P') && find(8))
        inserted = connect(n, find(8), 1, 'P', true);
      else if (def(n).outputs === 'F') {
        let consumer = nodes().find(
          (v) => def(v).inputs.includes('F') && v !== n,
        );
        if (consumer)
          inserted = connect(
            n,
            consumer,
            def(consumer).inputs.indexOf('F'),
            'F',
            true,
          );
      }
    }
    if (
      inserted &&
      end &&
      (!oldTarget || !['G', 'I'].includes(def(oldTarget).outputs))
    )
      project.graph.displayNodeId = end.id;
    else if (!inserted || i === 33) project.graph.displayNodeId = n.id;
    if (i === 33) {
      n.params.ancho = project.canvas.width;
      n.params.alto = project.canvas.height;
      n.params.formato = project.canvas.preset;
    }
  }
  if (x != null) {
    n.x = x;
    n.y = y;
  } else if (dup) {
    n.x = dup.x + 30;
    n.y = dup.y + 120;
  } else layout();
  selectNode(n.id);
  if (x == null) fitGraph();
  changed();
  sound('node_add');
  return n;
}
function stackMove(n, dest) {
  let before = copy(project.graph),
    list = order(),
    start = list.indexOf(n),
    index = list.indexOf(dest);
  if (start < 0 || index < 0) return;
  push();
  list.splice(start, 1);
  list.splice(index, 0, n);
  project.graph.nodes = list;
  let paths = list.filter(
    (v) => def(v).outputs === 'G' || def(v).outputs === 'I' || idx(v) === 33,
  );
  let rewired = new Set(
    paths
      .filter((v) => ['G', 'I', 'A'].includes(def(v).inputs[0]))
      .map((v) => v.id),
  );
  project.graph.connections = edges().filter(
    (e) => !rewired.has(e.toNode) || inputIndex(node(e.toNode), e) !== 0,
  );
  let prev;
  for (let v of paths) {
    if (rewired.has(v.id) && (!prev || !connect(prev, v, 0, null, true))) {
      project.graph = before;
      msg('Orden incompatible con los tipos de entrada');
      return;
    }
    prev = v;
  }
  if (!order()) {
    project.graph = before;
    msg('Se rechazó un ciclo');
    return;
  }
  layout();
  refresh();
  fitGraph();
  changed();
}
let nodeHeight = 108,
  scratch32 = null;
const py = (s, i) => nodeHeight / 2 + (s.length > 1 ? -11 + 24 * i : 0),
  signature = (n) =>
    [def(n).inputs, def(n).outputs]
      .map((s) => [...s].map((k) => ptype[k]).join(' + ') || '∅')
      .join(' → ');
function graph() {
  html(
    '#nodes',
    nodes()
      .map((n) => {
        let i = idx(n),
          d = def(n),
          out = d.outputs,
          inp = d.inputs,
          ports = (s, o) =>
            [...s]
              .map(
                (k, j) =>
                  `<button title="${o ? 'Salida' : 'Entrada'}: ${ptype[k]}${s.length > 1 ? ' ' + (j + 1) : ''}" aria-label="${o ? 'Salida' : 'Entrada'} ${ptype[k]} ${j + 1}" class="port ${k} ${s.length > 1 ? 'multi' : ''} ${j === 1 ? 'second' : j === 2 ? 'third' : ''}" data-${o ? 'out' : 'in'}="${j}" data-index="${j}" data-port="${portId(s, j)}" data-kind="${k}" style="--p:${colors[pc[k]]};${o ? 'right' : 'left'}:-7px;top:${py(s, j) - 7}px"></button>`,
              )
              .join('');
        return `<div class="node ${selected === n.id || graphSel.has(n.id) ? 'sel' : ''} ${n.bypass ? 'bypass' : ''}" data-node="${n.id}" style="--c:${i === 35 ? esc(n.params.colorBorde) : color(i)};left:${n.x}px;top:${n.y}px" title="${signature(n)}"><div class="nh">${ic(symbols[i])}<span class="cut">${i === 35 ? esc(n.params.título) : names[i]}</span><small class="end"></small></div><div class="meta cut" style="max-width:${i === 35 ? 177 : 102}px">${i === 35 ? esc(n.params.cuerpo) : [...(out || inp)].map((k) => ptype[k]).join(' · ')}</div>${i === 35 ? '' : '<canvas width="130" height="88"></canvas>'}<div class="flags">${['B', 'L', 'D'].map((v, j) => btn(['bypass', 'lock', 'display'][j] + ':' + n.id, '', ['Omitir', 'Bloquear', 'Visualizar aquí'][j], [n.bypass, n.locked, project.graph.displayNodeId === n.id][j] ? 'on' : '', v)).join('')}</div>${ports(inp, false)}${ports(out, true)}</div>`;
      })
      .join(''),
  );
  wires();
  minis(true);
}
const bez = (x, y, a, b) =>
  `M${x} ${y} C${x + Math.max(42, (a - x) * 0.5)} ${y} ${a - Math.max(42, (a - x) * 0.5)} ${b} ${a} ${b}`;
function wires(tmp = '') {
  html(
    '#wires',
    edges()
      .map((e) => {
        let a = node(e.fromNode),
          b = node(e.toNode),
          k = outType(a, e);
        return `<path data-edge="${e.id}" stroke="${wire === e.id ? 'var(--mint)' : colors[pc[k]] || color(idx(a))}" d="${bez(a.x + 200, a.y + py(def(a).outputs, outIndex(a, e)), b.x, b.y + py(def(b).inputs, inputIndex(b, e)))}"/>`;
      })
      .join('') + tmp,
  );
}
let wtmpEl = null;
function tmpWire(on, d) {
  if (on && !wtmpEl) {
    wtmpEl = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    wtmpEl.setAttribute('stroke', 'var(--mint)');
    wtmpEl.style.pointerEvents = 'none';
    $('#wires').appendChild(wtmpEl);
  } else if (!on && wtmpEl) {
    wtmpEl.remove();
    wtmpEl = null;
  }
  if (wtmpEl && d) wtmpEl.setAttribute('d', d);
}
function wiresMove(n) {
  for (let e of edges()) {
    if (e.fromNode !== n.id && e.toNode !== n.id) continue;
    let el = document.querySelector(`#wires path[data-edge="${e.id}"]`);
    if (!el) continue;
    let a = node(e.fromNode),
      b = node(e.toNode),
      k = outType(a, e);
    el.setAttribute(
      'd',
      bez(
        a.x + 200,
        a.y + py(def(a).outputs, outIndex(a, e)),
        b.x,
        b.y + py(def(b).inputs, inputIndex(b, e)),
      ),
    );
  }
}
function gTransform() {
  if ($('#gz')) $('#gz').textContent = round(gz * 100) + '%';
  $('#world').style.transform = `translate(${gx}px,${gy}px) scale(${gz})`;
  $('#graph').style.backgroundPosition = `${gx}px ${gy}px`;
}
function fitGraph() {
  if (!nodes().length || !$('#graph').clientHeight) return;
  let W = graphEl.clientWidth,
    H = graphEl.clientHeight;
  nodeHeight = clamp(floor((H - 34) / 2), 82, 108);
  document.documentElement.style.setProperty('--nh', nodeHeight + 'px');
  let a = nodes().map((n) => n.x),
    b = nodes().map((n) => n.y),
    x = Math.min(...a),
    y = Math.min(...b),
    w = Math.max(...a) + 200 - x,
    h = Math.max(...b) + nodeHeight - y;
  gz = clamp(Math.min((W - 80) / w, (H - 20) / h), 0.13, 1.07);
  gx = (W - w * gz) / 2 - x * gz;
  gy = (H - h * gz) / 2 - y * gz;
  gTransform();
  wires();
}
function graphZoom(
  f,
  x = $('#graph').clientWidth / 2,
  y = $('#graph').clientHeight / 2,
) {
  let z = clamp(gz * f, 0.12, 3);
  gx = x - ((x - gx) * z) / gz;
  gy = y - ((y - gy) * z) / gz;
  gz = z;
  gTransform();
}
function minis(full = false) {
  let cards = all('.node'),
    W = project.canvas.width,
    H = project.canvas.height;
  for (let j = 0; j < (full ? cards.length : Math.min(2, cards.length)); j++) {
    let el = cards[miniIndex++ % cards.length],
      n = node(el.dataset.node),
      c = cache.get(n?.id),
      pic = el.querySelector('canvas');
    if (!c || !pic) continue;
    el.classList.toggle('err', !!c.error);
    let sm = el.querySelector('small');
    sm.textContent =
      (prof ? c.avg : c.ms).toFixed(1) +
      ' ms' +
      (prof ? ' · ' + round(c.avg * 6) + '%' : '');
    sm.classList.toggle('warn', c.avg > 6);
    let q = ctx(pic);
    q.resetTransform();
    q.clearRect(0, 0, 130, 88);
    let v = c.I || c.G || c.P || c.F;
    if (idx(n) === 0) {
      q.fillStyle = '#e5e8ee';
      q.font = '500 18px Arial';
      q.textAlign = 'center';
      q.fillText(n.params.texto.trim(), 65, 50, 116);
    } else if (c.S != null) scope(q, c.history);
    else if (v) {
      if (v instanceof GlyphSet) {
        q.save();
        q.scale(122 / W, 80 / H);
        q.translate(30, 65);
        q.fillStyle = '#d7dee8';
        for (let i = 0; i < v.count; i++)
          if (v.visible[i]) q.fillRect(v.x[i], v.y[i], 13, 22);
        q.restore();
      } else {
        let z = Math.min(130 / W, 88 / H);
        q.translate((130 - W * z) / 2, 0);
        q.scale(z, z);
        paint(q, v, W, H, true);
      }
    }
  }
}
function scope(q, a) {
  let w = q.canvas.width,
    h = q.canvas.height,
    m = Math.min(-0.01, ...a),
    M = Math.max(0.01, ...a);
  q.clearRect(0, 0, w, h);
  q.beginPath();
  a.slice(-180).forEach((v, i) =>
    q.lineTo((i * w) / 180, h - 3 - ((v - m) / (M - m)) * (h - 6)),
  );
  q.strokeStyle = cssv('--fam-expr');
  q.lineWidth = 2;
  q.stroke();
}
let dataIndex = 0,
  heat = false;
function dataPanel() {
  if (!$('#stats')) return;
  let c = cache.get(selected),
    n = sel();
  if (!c) return;
  let e = edges().find((e) => e.id === wire),
    k = e ? outType(n, e) : def(n).outputs[0] || 'I',
    v = c[k] || c.G || c.I,
    body = '',
    row = (s, v) =>
      `<div class="row spread"><span class="dim">${s}</span>${v}</div>`,
    stats = row('Tiempo de cálculo', c.ms.toFixed(3) + ' ms');
  if (c.error) stats += `<p class="warn">${esc(c.error)}</p>`;
  if (v instanceof GlyphSet) {
    let g = v;
    stats +=
      row('Glifos', g.count) +
      row(
        'Visibles',
        g.visible.subarray(0, g.count).reduce((a, b) => a + b, 0),
      ) +
      row('Palabras', Math.max(-1, ...g.wordIds.subarray(0, g.count)) + 1) +
      row('Líneas', Math.max(-1, ...g.lineIds.subarray(0, g.count)) + 1);
    body =
      section(
        'Límites',
        Object.entries(bbox(g))
          .map(([s, v]) => row(s, v.toFixed(2) + ' px'))
          .join(''),
      ) +
      `<div class="row pad">Desde índice <input id="di" type="number" value="${dataIndex}"></div><div class="scroll" style="max-height:260px"><table><tr><th>i</th><th>Car.</th><th>X</th><th>Y</th><th>Grados</th><th>Escala X</th><th>Tamaño</th><th>Alfa</th><th>Visible</th></tr>${Array.from(
        { length: clamp(g.count - dataIndex, 0, 200) },
        (_, l) => {
          let j = l + dataIndex;
          return `<tr data-act="glyph:${j}">${[j, esc(g.char(j)), g.x[j], g.y[j], g.rot[j] / R, g.scaleX[j], g.size[j], g.alpha[j], g.visible[j]].map((x) => `<td>${typeof x === 'number' ? +x.toFixed(2) : x}</td>`).join('')}</tr>`;
        },
      ).join('')}</table></div>`;
  } else if (v instanceof PathSet) {
    let max = 0;
    v.paths.forEach((a, j) => {
      for (let s = 4; s < a.totalLen - 4; s += 8)
        max = Math.max(max, v.sampleAt(j, s).curvature);
    });
    stats +=
      row('Subtrazos', v.paths.length) +
      row(
        'Vértices',
        v.paths.reduce((s, a) => s + a.cumLen.length, 0),
      ) +
      row('Longitud', v.length.toFixed(2) + ' px') +
      row('Curvatura máxima', max.toFixed(4)) +
      row('Estado', v.paths[0]?.closed ? 'Cerrada' : 'Abierta') +
      btn('normals', '', 'Trazo y normales', normals ? 'on' : 'border');
  } else if (v instanceof Field2D) {
    let d = v.data,
      mn = Infinity,
      mx = -Infinity,
      sm = 0,
      over = 0,
      th = n.params.umbral ?? 0.5;
    for (let i = 0; i < d.length; i++) {
      let x = d[i];
      if (x < mn) mn = x;
      if (x > mx) mx = x;
      sm += x;
      if (x > th) over++;
    }
    stats +=
      row('Resolución', v.width + ' × ' + v.height) +
      row('Mínimo', mn.toFixed(3)) +
      row('Máximo', mx.toFixed(3)) +
      row('Media', (sm / d.length).toFixed(3)) +
      row('Sobre umbral', ((100 * over) / d.length).toFixed(1) + ' %') +
      '<canvas id="fieldPic" width="160" height="160"></canvas><canvas id="hist" width="160" height="64"></canvas>' +
      btn('heat', '', 'Mapa de calor', heat ? 'on' : 'border');
  } else if (c.S != null)
    stats +=
      row('Señal', c.S.toFixed(4)) +
      row('Mínimo', Math.min(...c.history).toFixed(4)) +
      row('Máximo', Math.max(...c.history).toFixed(4)) +
      '<canvas id="scope" width="160" height="64"></canvas>' +
      btn('resetSignal', '', 'Restablecer rango', 'border');
  else if (v)
    stats +=
      row('Dimensiones', v.width + ' × ' + v.height + ' px') +
      row('Modo de fusión', n.params.modo || 'Normal');
  if (document.activeElement?.id === 'di') return;
  html('#stats', section(ptype[k] || 'Datos', stats) + body);
  if ($('#di'))
    $('#di').onchange = (e) => {
      dataIndex = Math.max(0, floor(+e.target.value));
      e.target.blur();
      dataPanel();
    };
  if ($('#scope')) scope(ctx($('#scope')), c.history);
  if ($('#fieldPic')) {
    let q = ctx($('#fieldPic'));
    paint(q, v, 160, 160);
    if (heat) {
      let a = q.getImageData(0, 0, 160, 160);
      for (let i = 0; i < a.data.length; i += 4) {
        let x = a.data[i];
        a.data[i] = 2 * x;
        a.data[i + 1] = 255 - abs(x - 128) * 2;
        a.data[i + 2] = 255 - x;
      }
      q.putImageData(a, 0, 0);
    }
    q = ctx($('#hist'));
    let bars = new Uint32Array(32);
    v.data.forEach((x) => bars[clamp(floor(x * 32), 0, 31)]++);
    q.fillStyle = '#f59e0b';
    bars.forEach((x, j) =>
      q.fillRect(5 * j, 64, 4, (-64 * x) / Math.max(...bars)),
    );
  }
}
const sheet = $('#sheet'),
  over = $('#overlay'),
  main = $('main'),
  graphEl = $('#graph');
function position() {
  if (!project || stage) return;
  let w = main.clientWidth,
    h = main.clientHeight,
    { width: W, height: H } = project.canvas;
  scale = Math.min((w - 40) / W, (h - 48) / H) * zoom;
  scale = Math.max(0.01, scale);
  ox = (w - W * scale) / 2 + panX;
  oy = (h - H * scale) / 2 + panY;
  Object.assign(sheet.style, {
    left: ox + 'px',
    top: oy + 'px',
    width: W * scale + 'px',
    height: H * scale + 'px',
  });
  if ($('#zl')) $('#zl').textContent = round(scale * 100) + '%';
  overlay();
}
function overlay() {
  if (!project || stage) return;
  let w = main.clientWidth,
    h = main.clientHeight,
    dpr = Math.min(devicePixelRatio, 2),
    { width: W, height: H } = project.canvas;
  if (over.width !== w * dpr || over.height !== h * dpr) {
    over.width = w * dpr;
    over.height = h * dpr;
  }
  over.style.width = w + 'px';
  over.style.height = h + 'px';
  let q = ctx(over);
  q.setTransform(1, 0, 0, 1, 0, 0);
  q.clearRect(0, 0, over.width, over.height);
  q.setTransform(dpr, 0, 0, dpr, 0, 0);
  q.translate(ox, oy);
  q.scale(scale, scale);
  q.strokeStyle = cssv('--mint');
  q.lineWidth = 1 / scale;
  let line = (x, y, u, v) => {
      q.beginPath();
      q.moveTo(x, y);
      q.lineTo(u, v);
      q.stroke();
    },
    dot = (x, y, r = 3) => {
      q.beginPath();
      q.fillStyle = cssv('--bg-panel');
      q.arc(x, y, r / scale, 0, T);
      q.fill();
      q.stroke();
    };
  let mode = find(33)?.params.guías;
  if (guide || (mode && mode !== 'Ninguna')) {
    q.globalAlpha = 0.7;
    q.setLineDash([5 / scale, 4 / scale]);
    for (let u of guide
      ? [0.05, 1 / 3, 0.5, 2 / 3, 0.95]
      : mode === 'Centro'
        ? [0.5]
        : mode === 'Tercios'
          ? [1 / 3, 2 / 3]
          : [0.05, 0.95]) {
      line(W * u, 0, W * u, H);
      line(0, H * u, W, H * u);
    }
    q.setLineDash([]);
    q.globalAlpha = 1;
  }
  if (rules) {
    q.font = `${11 / scale}px Arial`;
    q.fillStyle = '#909ba9';
    for (let x = 0; x < W; x += 100) q.fillText(x, x, -6 / scale);
    for (let y = 0; y < H; y += 100) q.fillText(y, -30 / scale, y);
  }
  let n = tool === 'P' ? find(6) : sel(),
    P = cache.get(n?.id)?.P;
  if (P && (tool === 'P' || normals)) {
    trace(q, P);
    q.stroke();
    if (normals)
      P.paths.forEach((a, j) => {
        for (let s = 0; s < a.totalLen; s += 40) {
          let r = P.sampleAt(j, s);
          line(r.x, r.y, r.x + r.nx * 25, r.y + r.ny * 25);
        }
      });
    if (idx(n) === 6)
      for (let v of [...n.params.puntosControl, ...n.params.rama])
        dot(v[0] * W, v[1] * H, 4);
  }
  if (finalG)
    for (let i of selection) {
      let g = finalG,
        x = g.x[i],
        y = g.y[i],
        r = Math.max(7 / scale, g.size[i] * 0.6 * abs(g.scaleY[i]));
      q.strokeRect(x - r, y - r, 2 * r, 2 * r);
      if (selection.length === 1) {
        line(x, y - r, x, y - r - 14 / scale);
        dot(x, y - r - 14 / scale);
        dot(x + r, y + r);
      }
    }
  if (box) q.strokeRect(...box);
}
function render(force) {
  let start = now(),
    v = run(force),
    { width: W, height: H } = project.canvas;
  if (sheet.width !== W || sheet.height !== H) {
    sheet.width = W;
    sheet.height = H;
    position();
  }
  let q = ctx(sheet);
  q.clearRect(0, 0, W, H);
  if (v instanceof GlyphSet && !transparent) {
    const paperNode = find(31);
    if (paperNode) paper(q, paperNode.params, W, H, time());
    else {
      q.fillStyle = '#ffffff';
      q.fillRect(0, 0, W, H);
    }
  }
  paint(q, v, W, H);
  if (pixelView && !stage) {
    let k = Math.min(96 / W, 96 / H),
      pw = Math.max(1, round(W * k)),
      ph = Math.max(1, round(H * k));
    pixelBuf ??= canvas(pw, ph);
    if (pixelBuf.width !== pw || pixelBuf.height !== ph) {
      pixelBuf.width = pw;
      pixelBuf.height = ph;
    }
    let bq = ctx(pixelBuf);
    bq.clearRect(0, 0, pw, ph);
    bq.drawImage(sheet, 0, 0, pw, ph);
    q.imageSmoothingEnabled = false;
    q.clearRect(0, 0, W, H);
    q.drawImage(pixelBuf, 0, 0, W, H);
    q.imageSmoothingEnabled = true;
  }
  if (stage) {
    stageStyle();
    dirty = false;
    return;
  }
  overlay();
  minis(force);
  lastMs = now() - start;
  setText('#num', finalG.count + ' glifos');
  setText('#dims', W + ' × ' + H + ' px');
  setText('#error', cache.get(selected)?.error || '');
  if (force || now() - lastData > 220) {
    lastData = now();
    if (right === 'Datos') dataPanel();
    $('#perf').textContent =
      (playing
        ? Math.min(60, round(actualFPS))
        : lastMs
          ? round(1000 / lastMs)
          : project.canvas.fps) +
      ' FPS · ' +
      lastMs.toFixed(1) +
      ' ms';
  }
  updateTime();
  dirty = false;
}
function gesture(e, move, end) {
  let x = e.clientX,
    y = e.clientY;
  drag = true;
  function m(a) {
    move(a.clientX - x, a.clientY - y, a);
  }
  function u(a) {
    drag = false;
    window.removeEventListener('pointermove', m);
    window.removeEventListener('pointerup', u);
    window.removeEventListener('pointercancel', u);
    end?.(a);
  }
  window.addEventListener('pointermove', m);
  window.addEventListener('pointerup', u);
  window.addEventListener('pointercancel', u);
}
const local = (e, el) => [
    e.clientX - el.getBoundingClientRect().left,
    e.clientY - el.getBoundingClientRect().top,
  ],
  worldPos = (e) => local(e, graphEl).map((x, j) => (x - (j ? gy : gx)) / gz),
  canvasPos = (e) => local(e, main).map((x, j) => (x - (j ? oy : ox)) / scale);
graphEl.onwheel = (e) => {
  e.preventDefault();
  graphZoom(Math.exp(-e.deltaY * 0.0015), ...local(e, graphEl));
};
graphEl.ondblclick = (e) => {
  if (!e.target.closest('.node')) quick();
};
graphEl.onpointerdown = (e) => {
  let card = e.target.closest('.node'),
    port = e.target.closest('.port'),
    edge = e.target.dataset.edge,
    n = node(card?.dataset.node);
  if (edge) {
    let a = edges().find((x) => x.id === edge);
    if (!a) return;
    selectNode(a.fromNode, true);
    wire = edge;
    wires();
    dataPanel();
    return;
  }
  if (port) {
    if (!n) return;
    e.preventDefault();
    let o = port.dataset.out != null,
      j = +(port.dataset.out ?? port.dataset.in),
      k = port.dataset.kind,
      x = n.x + (o ? 200 : 0),
      y = n.y + py(o ? def(n).outputs : def(n).inputs, j);
    all(o ? '.port[data-in]' : '.port[data-out]').forEach((el) =>
      el.classList.toggle(
        'valid',
        o ? fits(k, el.dataset.kind) : fits(el.dataset.kind, k),
      ),
    );
    gesture(
      e,
      (_, __, ev) => {
        let [a, b] = worldPos(ev);
        tmpWire(true, o ? bez(x, y, a, b) : bez(a, b, x, y));
      },
      (ev) => {
        tmpWire(false);
        let q = ev.target.closest('.port.valid'),
          m = node(q?.closest('.node')?.dataset.node);
        if (q) {
          push();
          if (
            o
              ? connect(
                  n,
                  m,
                  +q.dataset.in,
                  k,
                  false,
                  multiEntradas || ev.shiftKey,
                )
              : connect(
                  m,
                  n,
                  j,
                  q.dataset.kind,
                  false,
                  multiEntradas || ev.shiftKey,
                )
          )
            changed();
          else msg('Conexión cíclica o incompatible');
        } else if (!o) {
          push();
          project.graph.connections = edges().filter(
            (a) => a.toNode !== n.id || inputIndex(n, a) !== j,
          );
          changed();
        } else {
          sound('error_soft');
          msg('Seleccione una entrada compatible');
        }
        graph();
      },
    );
    return;
  }
  if (e.target.closest('button')) return;
  if ((!n && e.button === 0 && !space) || (n && e.button === 0 && !space && e.altKey)) {
    let x0 = e.clientX,
      y0 = e.clientY,
      moved = false,
      base = e.shiftKey ? new Set(graphSel) : new Set(),
      marq = document.createElement('div');
    marq.className = 'marquee';
    marq.style.display = 'none';
    document.body.appendChild(marq);
    gesture(
      e,
      (x, y, ev) => {
        let dx = ev.clientX - x0,
          dy = ev.clientY - y0;
        if (!moved && Math.hypot(dx, dy) < 4) return;
        moved = true;
        let left = Math.min(x0, ev.clientX),
          top = Math.min(y0, ev.clientY),
          w = Math.abs(dx),
          h = Math.abs(dy),
          gr = graphEl.getBoundingClientRect();
        marq.style.display = 'block';
        Object.assign(marq.style, {
          left: left + 'px',
          top: top + 'px',
          width: w + 'px',
          height: h + 'px',
        });
        let wx = (left - gr.left - gx) / gz,
          wy = (top - gr.top - gy) / gz,
          ww = w / gz,
          wh = h / gz;
        let next = new Set(base);
        for (let v of nodes())
          if (
            v.x < wx + ww &&
            v.x + 200 > wx &&
            v.y < wy + wh &&
            v.y + nodeHeight > wy
          )
            next.add(v.id);
        graphSel = next;
        all('#nodes .node').forEach((el) =>
          el.classList.toggle(
            'sel',
            graphSel.has(el.dataset.node) || el.dataset.node === selected,
          ),
        );
      },
      () => {
        marq.remove();
        if (!moved) {
          if (!e.shiftKey) graphSel.clear();
        } else if (graphSel.size) selected = [...graphSel][0];
        all('#nodes .node').forEach((el) =>
          el.classList.toggle(
            'sel',
            graphSel.has(el.dataset.node) || el.dataset.node === selected,
          ),
        );
        inspect();
        wires();
      },
    );
    return;
  }
  if (!n || e.button === 1 || space) {
    let a = gx,
      b = gy;
    wire = null;
    wires();
    gesture(e, (x, y) => {
      gx = a + x;
      gy = b + y;
      gTransform();
    });
    return;
  }
  e.preventDefault();
  if (e.shiftKey) {
    graphSel.has(n.id) ? graphSel.delete(n.id) : graphSel.add(n.id);
    all('#nodes .node').forEach((el) =>
      el.classList.toggle(
        'sel',
        graphSel.has(el.dataset.node) || el.dataset.node === selected,
      ),
    );
    return;
  }
  if (!(graphSel.has(n.id) && graphSel.size > 1)) {
    graphSel.clear();
    selectNode(n.id);
  } else {
    selected = n.id;
    inspect();
  }
  let ids = graphSel.size ? [...graphSel] : [n.id],
    starts = ids
      .map((id) => {
        let v = node(id);
        return v && [v, v.x, v.y];
      })
      .filter(Boolean),
    moved = false;
  gesture(
    e,
    (x, y) => {
      if (!moved) push();
      moved = true;
      for (let [v, a, b] of starts) {
        v.x = a + x / gz;
        v.y = b + y / gz;
        let el = document.querySelector(`.node[data-node="${v.id}"]`);
        if (el) {
          el.style.left = v.x + 'px';
          el.style.top = v.y + 'px';
        }
        wiresMove(v);
      }
    },
    (ev) => {
      if (!moved) return;
      if (ids.length === 1) {
        let hit = document
            .elementsFromPoint(ev.clientX, ev.clientY)
            .find((x) => x.dataset.edge),
          edge = edges().find((x) => x.id === hit?.dataset.edge);
        if (edge && ![edge.fromNode, edge.toNode].includes(n.id)) {
          let old = edges(),
            b = node(edge.toNode);
          if (
            !(
              connect(node(edge.fromNode), n, 0) &&
              connect(n, b, inputIndex(b, edge))
            )
          )
            project.graph.connections = old;
        }
      }
      changed();
      wires();
    },
  );
};
function canvasZoom(f, x = main.clientWidth / 2, y = main.clientHeight / 2) {
  let z = clamp(scale * f, 0.1, 10) / scale;
  panX = (panX - x + main.clientWidth / 2) * z + x - main.clientWidth / 2;
  panY = (panY - y + main.clientHeight / 2) * z + y - main.clientHeight / 2;
  zoom *= z;
  position();
}
over.onwheel = (e) => {
  e.preventDefault();
  canvasZoom(Math.exp(-e.deltaY * 0.0015), ...local(e, main));
};
let fieldScan = 0,
  fieldDirty = false;
over.onpointermove = (e) => {
  let [x, y] = canvasPos(e);
  mouse.v = clamp(hypot(x - mouse.x, y - mouse.y) / 65);
  mouse.x = x;
  mouse.y = y;
  setText('#coord', `X ${round(x)}   Y ${round(y)}`);
  if (!playing) {
    if (now() - fieldScan > 100) {
      fieldScan = now();
      fieldDirty = !!(find(29) || find(26));
    }
    if (fieldDirty) dirty = true;
  }
};
over.onpointerdown = (e) => {
  let [x, y] = canvasPos(e),
    { width: W, height: H } = project.canvas;
  if (space || tool === 'H' || e.button === 1) {
    let a = panX,
      b = panY;
    gesture(e, (dx, dy) => {
      panMoved = true;
      panX = a + dx;
      panY = b + dy;
      position();
    });
    return;
  }
  if (tool === 'T') {
    let n = find(0) || find(1) || add(0);
    selectNode(n.id);
    let el = $('[data-key=texto]');
    el?.focus();
    el?.select();
    return;
  }
  if (tool === 'F') {
    if (!find(17)) add(17);
    mouse.down = true;
    mouse.x = x;
    mouse.y = y;
    if (!playing) play(true);
    gesture(
      e,
      () => {},
      () => {
        mouse.down = false;
        checkTutorial();
      },
    );
    return;
  }
  if (tool === 'P') {
    let n = find(6) || add(6);
    selectNode(n.id);
    push();
    let p = n.params,
      hit = [...p.puntosControl, ...p.rama].find(
        (a) => hypot(a[0] * W - x, a[1] * H - y) * scale < 8,
      );
    if (!hit) {
      p.rama = [];
      p.puntosControl = [[x / W, y / H]];
    }
    gesture(
      e,
      (u, v, ev) => {
        let [a, b] = canvasPos(ev);
        if (hit) {
          hit[0] = a / W;
          hit[1] = b / H;
        } else p.puntosControl.push([a / W, b / H]);
        dirty = true;
      },
      () => {
        if (!hit) p.puntosControl = simplify(p.puntosControl, 0.003);
        inspect();
        changed();
      },
    );
    return;
  }
  let g = finalG,
    hit = -1,
    min = Infinity,
    handle = '',
    j = selection[0];
  if (selection.length === 1) {
    let r = Math.max(7 / scale, g.size[j] * 0.6 * abs(g.scaleY[j]));
    if (hypot(x - g.x[j], y - g.y[j] + r + 14 / scale) * scale < 7)
      handle = 'rot';
    if (hypot(x - g.x[j] - r, y - g.y[j] - r) * scale < 7) handle = 'scale';
  }
  for (let i = 0; i < g.count; i++) {
    let d = hypot(x - g.x[i], y - g.y[i]);
    if (
      g.visible[i] &&
      d < min &&
      d < Math.max(8 / scale, g.size[i] * abs(g.scaleY[i]) * 0.7)
    ) {
      min = d;
      hit = i;
    }
  }
  if (handle) hit = j;
  box = null;
  let original = selection.slice(),
    moved = false;
  if (hit !== -1) {
    let count = e.detail || 1;
    if (now() - (mouse.click || 0) < 360 && mouse.hit === hit)
      count = mouse.count + 1;
    mouse.click = now();
    mouse.hit = hit;
    mouse.count = count;
    if (e.shiftKey)
      selection = selection.includes(hit)
        ? selection.filter((i) => i !== hit)
        : [...selection, hit];
    else if (count >= 2) {
      let k = count === 2 ? 'wordIds' : 'lineIds';
      selection = Array.from({ length: g.count }, (_, i) => i).filter(
        (i) => g[k][i] === g[k][hit],
      );
    } else if (!selection.includes(hit)) selection = [hit];
    sound('canvas_select');
  } else if (!e.shiftKey) {
    selection = [];
    box = null;
  }
  right = 'Parámetros';
  bars();
  inspect();
  overlay();
  let initial = copy(project.charOverrides),
    cx = g.x[hit],
    cy = g.y[hit];
  gesture(
    e,
    (u, v) => {
      if (!moved && hypot(u, v) < 2) return;
      if (!moved && hit >= 0) push();
      moved = true;
      let dx = u / scale,
        dy = v / scale;
      if (hit < 0) {
        box = [x, y, dx, dy];
        selection = e.shiftKey ? original.slice() : [];
        for (let i = 0; i < g.count; i++)
          if (
            (g.x[i] - x) * (g.x[i] - x - dx) <= 0 &&
            (g.y[i] - y) * (g.y[i] - y - dy) <= 0
          )
            selection.push(i);
        overlay();
      } else {
        for (let i of selection) {
          let o = (project.charOverrides[i] ??= {}),
            a = initial[i] || {};
          if (handle === 'rot')
            o.dRot =
              (a.dRot || 0) + (atan2(y + dy - cy, x + dx - cx) + PI / 2) / R;
          else if (handle === 'scale')
            o.dScaleX = o.dScaleY =
              ((a.dScaleX || 1) * hypot(x + dx - cx, y + dy - cy)) /
              hypot(x - cx, y - cy);
          else {
            o.dx = (a.dx || 0) + dx;
            o.dy = (a.dy || 0) + dy;
          }
        }
        dirty = true;
      }
    },
    () => {
      box = null;
      if (moved && hit >= 0) changed();
      inspect();
      overlay();
      checkTutorial();
    },
  );
};
function resizePanel(k, v) {
  let val = Math.max(k === 'b' ? 40 : 0, v) + 'px';
  document.documentElement.style.setProperty('--' + k, val);
  if (k === 'b') {
    bottomHeight = val;
    $('#app').style.setProperty('--b', val);
  } else {
    let el = $(k === 'l' ? 'nav' : 'aside');
    el.style.overflow = v ? 'visible' : 'hidden';
  }
  position();
  fitGraph();
}
all('.split').forEach((el) => {
  let k = el.dataset.size;
  el.onpointerdown = (e) => {
    let a = k === 'b' ? el.parentNode.clientHeight : el.parentNode.clientWidth;
    gesture(e, (x, y) =>
      resizePanel(
        k,
        clamp(
          a + (k === 'l' ? x : k === 'r' ? -x : -y),
          k === 'b' ? 40 : 165,
          k === 'b' ? innerHeight - 255 : innerWidth * 0.42,
        ),
      ),
    );
  };
  el.ondblclick = () => togglePanel(k);
});
function togglePanel(k) {
  let el = $(k === 'l' ? 'nav' : k === 'r' ? 'aside' : '#lower');
  if (innerWidth <= 760 && k !== 'b') {
    const other = $(k === 'l' ? 'aside' : 'nav');
    const opening = !el.classList.contains('open');
    other.classList.remove('open');
    el.classList.toggle('open', opening);
    return;
  }
  let a = k === 'b' ? el.clientHeight : el.clientWidth;
  if (a > 42) {
    sizes[k] = a;
    resizePanel(k, k === 'b' ? 40 : 0);
    if (k !== 'b')
      $('#views').insertAdjacentHTML(
        k === 'l' ? 'afterbegin' : 'beforeend',
        btn(
          k === 'l' ? 'left' : 'right',
          k === 'l' ? 'panel' : 'panelR',
          'Expandir panel',
          'restore' + k,
        ),
      );
  } else {
    resizePanel(k, sizes[k] || 240);
    $('.restore' + k)?.remove();
  }
}
const dialog = $('dialog');
function modal(title, body, w = 480) {
  dialogDelete = null;
  modalOk = modalCancel = null;
  $('#modalTitle').textContent = title;
  html('#content', body);
  dialog.style.width = `min(94vw,${w}px)`;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
function close() {
  galleryToken++;
  dialogDelete = null;
  modalOk = modalCancel = null;
  let cb = dialog.onclose;
  dialog.onclose = null;
  if (dialog.open) dialog.close();
  cb?.();
}
function ask({ title, label = '', value = '', ok = 'Aceptar', cancel = 'Cancelar', html: body = '' }) {
  return new Promise((resolve) => {
    let settled = false;
    const done = (v) => {
      if (settled) return;
      settled = true;
      modalOk = modalCancel = null;
      dialog.onclose = null;
      if (dialog.open) dialog.close();
      resolve(v);
    };
    let field = body || `<label class="field"><span>${esc(label)}</span><input id="modalInput" value="${esc(value)}" autocomplete="off" spellcheck="false"></label>`;
    modal(title, field + `<div class="row end">${btn('modalCancel', '', cancel, 'border')}${btn('modalOk', '', ok, 'primary')}</div>`, 400);
    let input = $('#modalInput');
    dialog.onclose = () => {
      if (settled || dialog.open) return;
      settled = true;
      modalOk = modalCancel = null;
      resolve(null);
    };
    modalOk = () => done(input ? input.value : true);
    modalCancel = () => done(null);
    $('#content [data-act="modalOk"]').onclick = modalOk;
    $('#content [data-act="modalCancel"]').onclick = modalCancel;
    if (input) {
      input.focus();
      input.select?.();
    }
  });
}
const askText = (title, label, value = '', ok = 'Aceptar') => ask({ title, label, value, ok });
const confirmar = (title, message, ok = 'Aceptar') => ask({ title, html: `<p>${esc(message)}</p>`, ok }).then((v) => v !== null);
dialog.onclick = (e) => {
  if (e.target === dialog) {
    let r = dialog.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      close();
  }
};
function searchList(title, items, action) {
  modal(
    title,
    '<input id="filterList" placeholder="Buscar…" aria-label="Buscar"><div class="list" id="list"></div>',
  );
  let input = $('#filterList'),
    filter = () =>
      html(
        '#list',
        items
          .map((s, i) =>
            s.toLowerCase().includes(input.value.toLowerCase())
              ? btn(action + ':' + i, symbols[i], s, '', s)
              : '',
          )
          .join(''),
      );
  input.oninput = filter;
  input.onkeydown = (e) => {
    if (e.key === 'Enter') $('#list button')?.click();
  };
  filter();
  input.focus();
}
function quick() {
  searchList('Añadir operador', names, 'add');
}
function thumb(c = sheet) {
  let w = 225,
    h = round((w * c.height) / c.width),
    a = canvas(w, h);
  ctx(a).drawImage(c, 0, 0, w, h);
  return a.toDataURL('image/png');
}
function isolated(p, fn) {
  let old = [project, frame, cache, finalG, output, preview];
  project = p;
  frame = 0;
  cache = new Map();
  preview = true;
  try {
    return fn();
  } finally {
    [project, frame, cache, finalG, output, preview] = old;
  }
}
const galleryFrames = new Map(),
  PREVIEW_W = 180,
  PREVIEW_H = 154,
  PREVIEW_FRAMES = 3;
let galleryToken = 0;
function drawPreviewTile(tile, frame) {
  if (!tile || !frame?.width || !frame?.height) return;
  if (tile.width !== frame.width || tile.height !== frame.height) {
    tile.width = frame.width;
    tile.height = frame.height;
  }
  let q = ctx(tile);
  q.clearRect(0, 0, tile.width, tile.height);
  q.drawImage(frame, 0, 0);
}
async function previewFrames(
  j,
  count = PREVIEW_FRAMES,
  token = galleryToken,
  onFrame,
) {
  let p = example(j),
    W = p.canvas.width,
    H = p.canvas.height,
    z = Math.min(PREVIEW_W / W, PREVIEW_H / H),
    ow = Math.max(1, round(W * z)),
    oh = Math.max(1, round(H * z)),
    frames = [],
    old = [project, frame, cache, finalG, output, preview];
  project = p;
  frame = 0;
  cache = new Map();
  preview = true;
  try {
    for (let f = 0; f < count; f++) {
      frame = floor((f / count) * p.canvas.loopDuration * p.canvas.fps);
      let v = run(f === 0),
        source = canvas(W, H),
        q = ctx(source),
        paperNode = find(31);
      if (paperNode) paper(q, paperNode.params, W, H, time());
      else {
        q.fillStyle = '#ffffff';
        q.fillRect(0, 0, W, H);
      }
      paint(q, v, W, H);
      let small = canvas(ow, oh);
      ctx(small).drawImage(source, 0, 0, ow, oh);
      frames.push(small);
      onFrame?.(small, f);
      await wait(0);
      if (token !== galleryToken || !dialog.open || !$('#ex0')) break;
    }
  } finally {
    [project, frame, cache, finalG, output, preview] = old;
  }
  return frames;
}
async function gallery() {
  modal(
    'Galería animada · 18 composiciones',
    '<div class="grid">' +
      titles
        .map(
          (s, j) =>
            `<button class="col tile" data-act="example:${j}"><canvas id="ex${j}" width="${PREVIEW_W}" height="${PREVIEW_H}" aria-label="${s}"></canvas><span>${s}</span></button>`,
        )
        .join('') +
      '</div>',
    1080,
  );
  let token = ++galleryToken,
    f = 0,
    visible = new Set();
  let io =
    'IntersectionObserver' in window
      ? new IntersectionObserver(
          (entries) => {
            for (let e of entries) {
              let j = +e.target.dataset.j;
              e.isIntersecting ? visible.add(j) : visible.delete(j);
            }
          },
          { root: dialog, rootMargin: '120px' },
        )
      : null;
  for (let j = 0; j < titles.length; j++) {
    let id = `ex${j}`,
      tile = $('#' + id);
    if (tile) {
      tile.dataset.j = j;
      io?.observe(tile);
    }
    let cached = galleryFrames.get(j);
    if (cached?.length) drawPreviewTile(tile, cached[0]);
  }
  let animating = false,
    last = 0;
  const animate = (ts) => {
    if (token !== galleryToken || !dialog.open || !$('#ex0')) {
      io?.disconnect();
      animating = false;
      return;
    }
    if (!animating) return;
    requestAnimationFrame(animate);
    if (ts - last < 125) return;
    last = ts;
    let list = visible.size ? visible : null;
    for (let j = 0; j < titles.length; j++) {
      if (list && !list.has(j)) continue;
      let frames = galleryFrames.get(j);
      if (frames?.length) drawPreviewTile($('#ex' + j), frames[f % frames.length]);
    }
    f++;
  };
  animating = true;
  requestAnimationFrame(animate);
  for (let j = 0; j < titles.length && token === galleryToken; j++) {
    if (galleryFrames.has(j)) continue;
    if (token !== galleryToken || !dialog.open || !$('#ex0')) return;
    let frames = await previewFrames(j, PREVIEW_FRAMES, token, (c, n) => {
      if (n === 0) drawPreviewTile($('#ex' + j), c);
    });
    if (token !== galleryToken || !dialog.open || !$('#ex0')) return;
    if (frames.length) galleryFrames.set(j, frames);
  }
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let db,
  mem = {},
  stores = ['compositions', 'node_presets', 'custom_fonts', 'custom_images'];
const dbReady = new Promise((resolve) => {
  try {
    let r = indexedDB.open('EditorTipograficoDB', 1);
    r.onupgradeneeded = () => {
      for (let k of stores)
        if (!r.result.objectStoreNames.contains(k))
          r.result.createObjectStore(k, { keyPath: 'id' });
    };
    r.onsuccess = () => {
      db = r.result;
      resolve();
    };
    r.onerror = () => resolve();
  } catch {
    resolve();
  }
});
async function store(i, method = 'getAll', v) {
  await dbReady;
  let name = stores[i],
    m = (mem[i] ??= new Map());
  if (method === 'put') m.set(v.id, copy(v));
  if (method === 'delete') m.delete(v);
  if (db)
    try {
      let r = await new Promise((ok) => {
        let s = db.transaction(name, 'readwrite').objectStore(name),
          q = method === 'getAll' ? s.getAll() : s[method](v);
        q.onsuccess = () => ok({ v: method === 'put' ? true : q.result });
        q.onerror = () => ok(null);
      });
      if (r) return r.v;
      msg('No se pudo acceder al almacenamiento local');
      if (method === 'put') return false;
    } catch {
      msg('No se pudo acceder al almacenamiento local');
      if (method === 'put') return false;
    }
  return method === 'getAll' ? [...m.values()] : m.get(v);
}
async function save(explicit = false) {
  if (tutorial || stage) return;
  clearTimeout(auto);
  project.updatedAt = new Date().toISOString();
  let snap = copy(project);
  snap.thumbnailDataUrl = thumb();
  let ok = await store(0, 'put', snap);
  mirror(snap);
  if ($('#save')) {
    $('#save').title = ok && db ? 'Guardado' : 'Guardado en memoria';
    $('#save').style.color = 'var(--mint)';
  }
  if (explicit) {
    sound('save_ok');
    msg(
      ok && db
        ? 'Composición guardada'
        : 'Almacenamiento restringido: solo en memoria',
    );
  }
  sync('PROJECT_SAVED', { id: project.id, snap });
}
const MIRROR = 'cinetika:last';
function mirror(s) {
  try {
    localStorage.setItem(MIRROR, JSON.stringify(s));
  } catch {}
}
function restoreMirror() {
  try {
    let s = localStorage.getItem(MIRROR),
      p = s && JSON.parse(s);
    if (p?.graph?.nodes && p?.canvas) return p;
  } catch {}
  return null;
}
let records = [];
async function library(preset = false) {
  records = (await store(+preset))
    .filter((p) => !preset || p.nodeType === sel()?.type)
    .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
  modal(
    preset ? 'Presets · ' + (def(sel())?.name ?? 'Nodo') : 'Biblioteca',
    `<div class="row"><input class="grow" id="libq" placeholder="Buscar por nombre o etiqueta" aria-label="Buscar">${preset ? btn('newPreset', 'plus', 'Guardar preset', 'primary', 'Guardar preset') : btn('new', 'plus', 'Nueva composición', 'border', 'Nueva') + btn('import', '', 'Importar JSON', 'border') + btn('saveNow', '', 'Guardar', 'primary')}</div><div class="${preset ? 'col' : 'grid'}" id="records"></div>`,
    preset ? 510 : 900,
  );
  let libSel = new Set(),
    suppressClick = false;
  const reflect = () =>
    all('#records .tile[data-rec]').forEach((el) =>
      el.classList.toggle('sel', libSel.has(el.dataset.rec)),
    );
  let list = () => {
    html(
      '#records',
      records
        .map((r, j) => {
          let name = preset ? r.name : r.title,
            s = ':' + j + ':' + +preset;
          return [name, ...(r.tags || [])]
            .join(' ')
            .toLowerCase()
            .includes($('#libq')?.value.toLowerCase() || '')
            ? `<div class="tile col" data-rec="${esc(r.id)}">${preset ? '' : `<img alt="${esc(name)}" src="${esc(r.thumbnailDataUrl || '')}" data-act="open${s}">`}<button class="cut" data-act="open${s}">${esc(name)}</button><div class="row spread">${btn('rename' + s, 'pen', 'Renombrar') + btn('duplicate' + s, 'copy', 'Duplicar') + (preset ? btn('overwrite' + s, 'save', 'Sobrescribir') : btn('download' + s, 'export', 'Exportar JSON') + btn('slot' + s, 'screen', 'Asignar escena rápida')) + btn('delRecord' + s, 'trash', 'Eliminar')}</div></div>`
            : '';
        })
        .join('') || '<p>No hay elementos guardados con estos criterios.</p>',
    );
    reflect();
    let box = $('#records');
    if (!box) return;
    box.onpointerdown = (e) => {
      if (e.button !== 0 || e.target.closest('button, input, textarea')) return;
      e.preventDefault();
      let x0 = e.clientX,
        y0 = e.clientY,
        moved = false,
        base = e.shiftKey ? new Set(libSel) : new Set(),
        marq = document.createElement('div');
      marq.className = 'marquee';
      document.body.appendChild(marq);
      let move = (ev) => {
        let dx = ev.clientX - x0,
          dy = ev.clientY - y0;
        if (!moved && Math.hypot(dx, dy) < 4) return;
        moved = true;
        suppressClick = true;
        let x = Math.min(x0, ev.clientX),
          y = Math.min(y0, ev.clientY),
          w = Math.abs(dx),
          h = Math.abs(dy);
        Object.assign(marq.style, {
          left: x + 'px',
          top: y + 'px',
          width: w + 'px',
          height: h + 'px',
        });
        let next = new Set(base);
        for (let el of all('#records .tile[data-rec]')) {
          let r = el.getBoundingClientRect();
          if (r.left < x + w && r.right > x && r.top < y + h && r.bottom > y)
            next.add(el.dataset.rec);
        }
        libSel = next;
        reflect();
      };
      let up = () => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', up);
        marq.remove();
        if (!moved && !e.shiftKey) {
          libSel.clear();
          reflect();
        }
        if (moved) setTimeout(() => (suppressClick = false), 0);
      };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
      window.addEventListener('pointercancel', up);
    };
  };
  $('#libq').oninput = list;
  list();
  $('#records').addEventListener(
    'click',
    (e) => {
      if (!suppressClick) return;
      e.stopPropagation();
      e.preventDefault();
      suppressClick = false;
    },
    true,
  );
  dialogDelete = async () => {
    let ids = [...libSel];
    if (!ids.length) return msg('Seleccioná elementos para eliminar');
    if (!(await confirmar('Eliminar', `¿Eliminar ${ids.length} elemento${ids.length > 1 ? 's' : ''}?`)))
      return;
    for (let id of ids) await store(+preset, 'delete', id);
    libSel.clear();
    await library(preset);
  };
}
async function recordAct(action, j, preset) {
  let p = copy(records[j]),
    k = preset ? 'name' : 'title';
  if (action === 'open') {
    close();
    if (preset) {
      push();
      sel().params = p.params;
      inspect();
      changed();
    } else {
      delete p.thumbnailDataUrl;
      if (!validProject(p)) return msg('Composición inválida');
      load(p);
    }
    return;
  }
  if (action === 'delRecord') {
    if (await confirmar('Eliminar', '¿Eliminar «' + p[k] + '»?'))
      await store(preset, 'delete', p.id);
  } else if (action === 'download')
    download(JSON.stringify(p), 'json', p.title);
  else if (action === 'slot') {
    let raw = await askText('Ranura rápida', 'Número de ranura (1–9)', '1');
    if (raw === null) return library(!!preset);
    let n = +raw;
    if (n >= 1 && n <= 9) {
      pref('slot' + n, p.id);
      msg('Ranura ' + n + ' asignada');
    }
  } else {
    if (action === 'rename') {
      let s = await askText('Renombrar', preset ? 'Nombre' : 'Título', p[k]);
      if (!s) return library(!!preset);
      p[k] = s;
      if (!preset) {
        let tags = await askText('Etiquetas', 'Etiquetas separadas por comas', p.tags?.join(', ') || '');
        if (tags === null) return library(!!preset);
        p.tags = tags.split(',').map((t) => t.trim()).filter(Boolean);
      }
      if (p.id === project.id) {
        push('rename');
        project.title = s;
        project.tags = p.tags;
        $('#title').value = s;
        changed();
      }
    }
    if (action === 'duplicate') {
      p.id = uid();
      p[k] += ' · Copia';
    }
    if (action === 'overwrite') {
      if (!(await confirmar('Sobrescribir preset', '¿Sobrescribir «' + p[k] + '» con los parámetros actuales?'))) return library(!!preset);
      p.params = copy(sel().params);
    }
    await store(preset, 'put', p);
  }
  library(!!preset);
}
const palettes = [
  'Negro sobre blanco|ffffff|111111|e63946',
  'Negro sobre papel crema|f4efe6|161616|8c3b2b',
  'Blanco sobre negro|000000|ffffff|9ca3af',
  'Blanco sobre azul cianotipo|0d2b52|f0f6fc|7fb3d5',
  'Azul y rojo|f7f3e9|1e3a8a|ff5a5f',
  'Marrón sobre papel sepia|eae0cc|2b2118|7a5c43',
  'Gris técnico|e5e7eb|111827|2563eb',
  'Negro sobre amarillo|facc15|09090b|ffffff',
  'Claro sobre grafito|18181b|f4f4f5|38bdf8',
  'Crema sobre carbón|231f20|e8d8c3|d96b43',
].map((x) => x.split('|'));
function resources() {
  html(
    '#catalog',
    section(
      'Tipografías',
      btn(
        'uploadFont',
        'plus',
        'Cargar tipografía',
        'border',
        'Cargar tipografía',
      ) +
        fonts
          .map(
            (f, j) =>
              `<div class="row spread"><button data-act="font:${j}">${esc(f)}</button>${custom.has(f) ? btn('rmFont:' + j, 'trash', 'Eliminar') : ''}</div>`,
          )
          .join(''),
    ) +
      section(
        'Imágenes',
        btn('uploadImage', 'plus', 'Cargar imagen', 'border', 'Cargar imagen') +
          [...images.keys()]
            .map(
              (k, j) =>
                `<div class="row spread"><button data-act="img:${j}">${esc(k)}</button>${btn('rmImage:' + j, 'trash', 'Eliminar')}</div>`,
            )
            .join(''),
      ) +
      section(
        'Paletas',
        palettes
          .map(
            ([s, a, b, c], j) =>
              `<button data-act="palette:${j}" class="spread" style="font-size:11px">${s}<span>${[a, b, c].map((x) => `<i style="background:#${x};display:inline-block;width:11px;height:14px"></i>`).join('')}</span></button>`,
          )
          .join(''),
      ),
  );
}
function targetFont() {
  return sel()?.params.fuente && idx(sel()) !== 29
    ? sel()
    : find(0) || find(1) || find(9);
}
async function register(r, i) {
  if (i === 2) {
    let face = await new FontFace(r.id, r.dataArrayBuffer).load();
    document.fonts.add(face);
    if (!fonts.includes(r.id)) fonts.push(r.id);
    custom.set(r.id, face);
    metrics.clear();
    glyphBits.clear();
  } else {
    let img = new Image(),
      url = URL.createObjectURL(r.dataBlob);
    img.src = url;
    try {
      await img.decode();
      images.set(r.id, img);
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  dirty = true;
}
async function asset(file) {
  let id = file.name.replace(/\.[^.]+$/, '').replace(/[^\p{L}\d _-]/gu, ''),
    ext = file.name.split('.').at(-1).toLowerCase();
  try {
    if (ext === 'csv' || ext === 'txt') {
      let texto = (await file.text()).trim();
      if (!texto) throw 1;
      let n = sel() && idx(sel()) === 0 ? sel() : find(0) || add(0);
      push();
      n.params.texto = texto;
      selected = n.id;
      selection = [];
      inspect();
      refresh();
      changed();
      msg('Texto importado · ' + id);
      return;
    }
    if (ext === 'json') {
      let p = JSON.parse(await file.text());
      if (!p.schemaVersion) {
        if (Array.isArray(p) && p.every((v) => typeof v === 'string')) {
          let n = sel() && idx(sel()) === 0 ? sel() : find(0) || add(0);
          push();
          n.params.texto = p.join('\n');
          selected = n.id;
          selection = [n.id];
          inspect();
          refresh();
          changed();
          msg('Texto importado · ' + id);
          return;
        }
        throw 1;
      }
      let base = blank(p.title);
      p = {
        ...base,
        ...p,
        canvas: { ...base.canvas, ...p.canvas },
        projection: { ...base.projection, ...p.projection },
      };
      for (let n of p.graph.nodes) {
        let d = defaults(idx(n));
        n.params = Object.fromEntries(
          Object.entries(d).map(([k, v]) => [
            k,
            typeof n.params?.[k] === typeof v ? n.params[k] : v,
          ]),
        );
      }
      let old = project,
        arr = p.graph.connections;
      p.graph.connections = [];
      project = p;
      try {
        for (let e of arr) {
          let a = node(e.fromNode),
            b = node(e.toNode);
          if (a && b && outType(a, e) && inputIndex(b, e) >= 0)
            connect(a, b, inputIndex(b, e), outType(a, e), true);
        }
      } finally {
        project = old;
      }
      if (!validProject(p)) throw 1;
      for (let i of [2, 3])
        for (let item of (i === 2 ? p.embeddedFonts : p.embeddedImages) || []) {
          let raw = Uint8Array.from(atob(item.data), (c) => c.charCodeAt(0)),
            r =
              i === 2
                ? { id: item.id, dataArrayBuffer: raw.buffer }
                : {
                    id: item.id,
                    dataBlob: new Blob([raw], { type: item.mimeType }),
                  };
          await register(r, i);
          await store(i, 'put', r);
        }
      delete p.embeddedFonts;
      delete p.embeddedImages;
      load(p);
      msg(
        'Proyecto importado · ' +
          (arr.length - edges().length) +
          ' conexiones descartadas',
      );
      return;
    }
    let i = ['woff', 'woff2', 'ttf', 'otf'].includes(ext) ? 2 : 3,
      r =
        i === 2
          ? { id, dataArrayBuffer: await file.arrayBuffer() }
          : { id, dataBlob: file };
    await register(r, i);
    await store(i, 'put', r);
    if (i === 2) {
      let n = targetFont();
      if (n && (await confirmar('Aplicar tipografía', '¿Aplicar ' + id + ' a ' + def(n).name + '?'))) {
        push();
        n.params.fuente = id;
        changed();
      }
    } else {
      let n = add(3);
      n.params.recursoId = id;
      modal(
        'Texto sobre imagen',
        modes
          .split('|')
          .map((s, j) => btn('imgMode:' + j, '', s, 'border'))
          .join('') + btn('close', '', 'Mantener imagen sin conectar'),
      );
    }
    inspect();
    catalog();
  } catch {
    msg('Formato de archivo no válido o no compatible');
  }
}
$('#file').onchange = async (e) => {
  for (let f of e.target.files) await asset(f);
  e.target.value = '';
};
document.ondragover = (e) => e.preventDefault();
let dragging, paramClip;
document.ondragstart = (e) => {
  dragging = e.target.dataset.op ?? e.target.dataset.stack;
  e.dataTransfer.setData('text/plain', dragging || '');
};
document.ondrop = async (e) => {
  e.preventDefault();
  if (e.dataTransfer.files.length) {
    for (let f of e.dataTransfer.files) await asset(f);
  } else if (dragging != null) {
    let n = node(dragging),
      dest = node(e.target.closest('[data-stack]')?.dataset.stack);
    if (n && dest && n !== dest) {
      stackMove(n, dest);
    } else if (!n && graphEl.contains(e.target)) {
      let [x, y] = worldPos(e);
      add(+dragging, x - 100, y - 54);
    }
  }
  dragging = null;
};
function paramMenu(k) {
  let n = sel();
  if (!n) return;
  let l = leerLink(n.links?.[k]),
    tr = pistaDe(n.id, k),
    ti = tr ? project.timeline.tracks.indexOf(tr) : -1,
    midi = project.midiBindings.some(
      (m) => m.nodeId === n.id && m.key === k,
    );
  let body =
    `<small><strong>${esc(label(k))}</strong> · ${esc(def(n).name)}</small>` +
    (l
      ? `<div class="map-row"><div class="grow"><strong>Señal vinculada</strong><small>${esc(resumenLink(l))}</small></div>${btn('editMap:' + k, 'sym', 'Editar mapeo')}${btn('unlink:' + k, 'trash', 'Quitar vínculo')}</div>`
      : '') +
    (tr
      ? `<div class="map-row"><div class="grow"><strong>Pista de cuadros clave</strong><small>${tr.keys.length} cuadros · curva ${esc(tr.curve)}</small></div>${btn('delTrack:' + ti, 'trash', 'Eliminar pista')}</div>`
      : '') +
    btn(
      'key:' + k,
      'plus',
      tr ? 'Añadir cuadro clave en el tiempo actual' : 'Crear pista y añadir cuadro clave',
      'border',
      tr ? 'Añadir cuadro clave' : 'Crear pista',
    ) +
    `<div class="row">${btn('paramCopy:' + k, 'copy', 'Copiar valor', 'border grow', 'Copiar')}${btn('paramPaste:' + k, '', 'Pegar valor', 'border grow', 'Pegar')}${btn('paramReset:' + k, 'reset', 'Restablecer valor', 'border grow', 'Restablecer')}</div>` +
    btn('learn:' + k, '', 'Asignar control MIDI', 'border') +
    ((l || midi) &&
      btn('unlink:' + k, '', 'Desvincular señal y MIDI', 'border'));
  let sigs = nodes().filter(
    (v) =>
      v.id !== n.id &&
      [...def(v).outputs].includes('S') &&
      v.id !== l?.source,
  );
  if (sigs.length)
    body +=
      '<small>Vincular a una señal</small>' +
      sigs
        .map((v) =>
          btn(
            'link:' + k + ':' + v.id,
            '',
            'Vincular · ' + def(v).name,
            'border',
          ),
        )
        .join('');
  modal(label(k) + ' · ' + def(n).name, body);
}
function keyframe(k, v = null) {
  let n = sel(),
    dur = duracion(),
    t = clamp(time() % dur, 0, dur);
  if (!n || typeof n.params?.[k] !== 'number') return false;
  let tr = pistaDe(n.id, k);
  if (!tr) {
    tr = { nodeId: n.id, key: k, curve: 'Lineal', keys: [] };
    project.timeline.tracks.push(tr);
  }
  let valor = Number.isFinite(v) ? v : valorBaseEnProyecto(n, k, t);
  tr.keys = ponerClave(tr.keys, t, valor, dur);
  bottom = 'Línea de tiempo';
  bars();
  changed();
  return true;
}
function timeline() {
  let c = project.canvas,
    n = sel(),
    params = Object.keys(n?.params || {}).filter(
      (k) => typeof n.params[k] === 'number',
    ),
    chosen = $('#trackParam')?.value;
  if (!params.includes(chosen)) chosen = params[0] || '';
  let options = params
      .map(
        (k) =>
          `<option value="${esc(k)}"${k === chosen ? ' selected' : ''}>${label(k)}</option>`,
      )
      .join(''),
    rows = project.timeline.tracks
      .map((tr, i) => {
        let src = node(tr.nodeId);
        return `<div class="row"><button data-act="sel:${esc(tr.nodeId)}" title="${src ? 'Seleccionar ' + esc(def(src).name) : 'Nodo eliminado'}">${src ? esc(def(src).name) : 'Nodo eliminado'} · ${label(tr.key)}</button><select data-curve="${i}" style="width:125px" aria-label="Curva de ${esc(label(tr.key))}">${opts(curves, tr.curve)}</select><div class="track grow" data-track="${i}" title="Clic para mover el tiempo · Doble clic para añadir un cuadro clave">${tr.keys
          .map(
            (k, j) =>
              `<button class="key" aria-label="Cuadro clave ${j + 1}" title="${k.t.toFixed(2)} s · ${k.v}" style="left:${clamp((k.t / c.loopDuration) * 100, 0, 100)}%" data-act="editKey:${i}:${j}"></button>`,
          )
          .join('')}</div>${btn('delTrack:' + i, 'trash', 'Eliminar pista')}</div>`;
      })
      .join('');
  html(
    '#timeline',
    `<div class="col"><div class="row"><span class="nowrap">Duración (s)</span><input id="duration" style="width:75px" type="number" min="1" max="600" value="${c.loopDuration}" aria-label="Duración de la composición en segundos"><span class="nowrap">BPM</span><input id="bpm" type="number" style="width:70px" value="${c.bpm}" aria-label="BPM"><select id="trackParam" style="width:165px" aria-label="Parámetro para nuevo cuadro clave"${params.length ? '' : ' disabled'}>${options || '<option value="">Sin parámetros numéricos</option>'}</select>${btn('addkey', 'plus', 'Añadir cuadro clave en el tiempo actual', 'border', 'Cuadro clave')}</div><div class="row"><span class="nowrap">0 s</span><input type="range" id="seek" min="0" max="${c.loopDuration}" step="${1 / c.fps}" value="${time()}" style="--fill:0%" aria-label="Tiempo"><span id="seekTime" class="nowrap">${time().toFixed(2)} s</span></div>${rows || '<small>Sin pistas. Elegí un parámetro numérico del nodo y pulsá «Cuadro clave» para animarlo.</small>'}</div>`,
  );
  let setSeek = (t) => {
    let v = clamp(t, 0, c.loopDuration);
    $('#seek').value = v;
    $('#seekTime').textContent = v.toFixed(2) + ' s';
    $('#seek').style.setProperty('--fill', (100 * v) / c.loopDuration + '%');
  };
  setSeek(time());
  $('#seek').oninput = (e) => {
    seek(round(+e.target.value * c.fps));
    setSeek(time());
  };
  $('#duration').onchange = (e) => {
    push();
    let v = +e.target.value;
    c.loopDuration = Number.isFinite(v) ? clamp(v, 1, 600) : c.loopDuration;
    project.timeline = normalizarTimeline(
      project.timeline,
      c.loopDuration,
    );
    timeline();
    changed();
  };
  $('#bpm').onchange = (e) => {
    push();
    c.bpm = clamp(+e.target.value, 1, 999);
    changed();
  };
  all('[data-curve]').forEach(
    (el) =>
      (el.onchange = () => {
        push();
        project.timeline.tracks[el.dataset.curve].curve = el.value;
        changed();
      }),
  );
  all('[data-track]').forEach((el) => {
    let i = +el.dataset.track,
      at = (e) => {
        let r = el.getBoundingClientRect();
        return clamp((e.clientX - r.left) / Math.max(1, r.width), 0, 1) * c.loopDuration;
      };
    el.onclick = (e) => {
      if (e.target.closest('.key')) return;
      seek(round(at(e) * c.fps));
      setSeek(time());
    };
    el.ondblclick = (e) => {
      if (e.target.closest('.key')) return;
      let tr = project.timeline.tracks[i],
        src = node(tr?.nodeId),
        t = at(e);
      if (!src || typeof src.params?.[tr.key] !== 'number') return;
      push();
      tr.keys = ponerClave(
        tr.keys,
        t,
        valorBaseEnProyecto(src, tr.key, t),
        c.loopDuration,
      );
      timeline();
      changed();
    };
  });
}
function pref(k, v) {
  try {
    if (v != null) localStorage.setItem('etn_' + k, v);
    return localStorage.getItem('etn_' + k);
  } catch {
    return null;
  }
}
muted = pref('mute') === 'true';
let vol = +(pref('volume') ?? 0.25);
volume = Number.isFinite(vol) ? vol : 0.25;
let audioReady,
  master,
  lastSoundTick = 0,
  soundNo = 0;
const sounds = {
  ui_click: 0.65,
  ui_toggle_on: 0.7,
  ui_toggle_off: 0.6,
  ui_tick: 0.28,
  node_connect: 0.8,
  node_disconnect: 0.55,
  node_add: 0.72,
  canvas_select: 0.45,
  save_ok: 0.7,
  export_done: 0.8,
  error_soft: 0.55,
};
async function initAudio() {
  try {
    ac = new AudioContext();
    master = ac.createGain();
    master.connect(ac.destination);
    master.gain.value = muted ? 0 : volume;
    let raw = pref('sample');
    if (!raw) {
      let r = await fetch('assets/ui_click.ogg', {
        signal: AbortSignal.timeout(1500),
      });
      if (!r.ok) return;
      raw = btoa(String.fromCharCode(...new Uint8Array(await r.arrayBuffer())));
    }
    sample = await ac.decodeAudioData(
      Uint8Array.from(atob(raw), (x) => x.charCodeAt(0)).buffer,
    );
  } catch {}
}
function sound(k = 'ui_click') {
  if (!sample || muted || !ac || (k === 'ui_tick' && now() - lastSoundTick < 55))
    return;
  if (k === 'ui_tick') lastSoundTick = now();
  try {
    let src = ac.createBufferSource(),
      gain = ac.createGain?.();
    if (!src) return;
    src.buffer = sample;
    if (src.playbackRate)
      src.playbackRate.value =
        (k === 'error_soft' ? 0.72 : 1) * (0.97 + 0.06 * hash(++soundNo));
    if (gain?.gain) gain.gain.value = sounds[k] ?? 0.65;
    if (gain) {
      src.connect(gain);
      gain.connect(master);
    } else src.connect(master);
    src.onended = () => {
      try {
        src.disconnect();
        gain?.disconnect();
      } catch {}
    };
    src.start();
  } catch {}
}
function initGesture() {
  audioReady ??= initAudio();
  ac?.resume().catch(() => {});
}
document.addEventListener('pointerdown', initGesture, { once: true });
document.addEventListener('keydown', initGesture, { once: true });
function audioUpdate() {
  pref('volume', volume);
  pref('mute', muted);
  if (master) master.gain.value = muted ? 0 : volume;
  html('[data-act=audio]', ic(muted ? 'mute' : 'audio'));
}
let micStream = null;
async function microphone() {
  if (micStream) {
    micStream.getTracks().forEach((t) => t.stop());
    micStream = null;
    analyser = null;
    msg('Micrófono apagado');
    return;
  }
  try {
    initGesture();
    let stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    analyser = ac.createAnalyser();
    analyser.fftSize = 2048;
    ac.createMediaStreamSource(stream).connect(analyser);
    micStream = stream;
    msg('Micrófono activo');
  } catch {
    msg('Acceso al micrófono restringido');
  }
}
function fft(s) {
  if (!analyser) return 0;
  let a = new Uint8Array(1024);
  if (s === 'RMS') {
    analyser.getByteTimeDomainData(a);
    return Math.sqrt(
      a.reduce((z, x) => z + ((x - 128) / 128) ** 2, 0) / a.length,
    );
  }
  analyser.getByteFrequencyData(a);
  let [l, h] =
      s === 'Medios' ? [250, 2000] : s === 'Agudos' ? [2000, 12000] : [20, 250],
    b = a.slice(
      round((l * 2048) / ac.sampleRate),
      round((h * 2048) / ac.sampleRate),
    );
  return b.length ? b.reduce((s, x) => s + x, 0) / b.length / 255 : 0;
}
async function midiStart() {
  try {
    midi = await navigator.requestMIDIAccess();
    let bind = () => {
      for (let input of midi.inputs.values())
        input.onmidimessage = ({ data: [status, id, value] }) => {
          if ((status & 240) !== 176) return;
          cc[id] = Number.isFinite(value) ? value / 127 : 0;
          let ch = status & 15;
          if (learn) {
            let [min, max] = range(learn.key, idx(node(learn.nodeId))),
              b = { ...learn, channel: ch, cc: id, min, max },
              ex = project.midiBindings.findIndex(
                (m) => m.channel === ch && m.cc === id && m.key === b.key,
              );
            if (ex >= 0) project.midiBindings[ex] = b;
            else project.midiBindings.push(b);
            learn = null;
            msg('Control MIDI asignado');
          }
          let hit = false;
          for (let m of project.midiBindings)
            if (m.cc === id && ch === m.channel && node(m.nodeId)) {
              hit = true;
              let n = node(m.nodeId);
              n.params[m.key] = lerp(m.min, m.max, cc[id]);
              sync('PARAM_PATCH', {
                nodeId: m.nodeId,
                key: m.key,
                value: n.params[m.key],
              });
              if (n === sel() && now() - midiInspect > 60) {
                midiInspect = now();
                inspect();
              }
            }
          if (hit) {
            if (now() - midiPush > 1000) {
              push('midi');
              midiPush = now();
            }
            changed();
          }
          dirty = true;
        };
    };
    bind();
    midi.onstatechange = bind;
    msg(learn ? 'Mueva un controlador MIDI' : 'MIDI conectado');
  } catch {
    learn = null;
    msg('Web MIDI no disponible o permiso denegado');
  }
}
function download(data, ext, title = project.title) {
  let a = document.createElement('a');
  a.href = URL.createObjectURL(data instanceof Blob ? data : new Blob([data]));
  a.download =
    (title || 'Composición').normalize().replace(/[^\p{L}\d ._-]/gu, '-') +
    '.' +
    ext;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
function csv(g = finalG) {
  return csvBase(g);
}
function svg(g = finalG, paths = false) {
  let { width: w, height: h } = project.canvas,
    bg = find(31)?.params.colorFondo,
    s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">`;
  if (bg && !transparent)
    s += `<rect width="100%" height="100%" fill="${esc(bg)}"/>`;
  if (paths)
    for (let c of cache.values())
      for (let p of c.P?.paths || [])
        s += `<path fill="none" stroke="#555" d="M${p.points.join(' ')}"/>`;
  for (let i = 0; i < g.count; i++)
    if (g.visible[i])
      s += `<text text-anchor="middle" dominant-baseline="central" transform="translate(${g.x[i]} ${g.y[i]}) rotate(${g.rot[i] / R}) scale(${g.scaleX[i]} ${g.scaleY[i]}) skewX(${Math.atan(g.skewX[i]) / R}) skewY(${Math.atan(g.skewY[i]) / R})" font-family="${esc(fonts[g.fontIdx[i]])}" font-weight="${g.weight[i]}" font-size="${g.size[i]}" opacity="${g.alpha[i]}" fill="${g.outline[i] ? 'none' : hex(g, i)}" stroke="${hex(g, i, 's')}" stroke-width="${g.strokeWidth[i]}">${esc(g.char(i))}</text>`;
  return s + '</svg>';
}
const exportFormats = [
  'PNG',
  'JPEG',
  'WebP',
  'SVG',
  'WebM',
  'MP4',
  'GIF',
  'CSV',
  'JSON',
];
function editorCurva(i, c) {
  let t = project.timeline.tracks[i],
    k = t.keys[c],
    a = t.keys[c - 1],
    b = t.keys[c + 1];
  if (!k) return;
  let min = Math.min(k.v, a?.v ?? k.v, b?.v ?? k.v),
    max = Math.max(k.v, a?.v ?? k.v, b?.v ?? k.v),
    span = max - min || 1,
    Y = (v) => 60 - ((v - min) / span) * 50,
    curva = (k0, k1, x0, x1) => {
      let d = '';
      for (let s = 0; s <= 40; s++) {
        let u = s / 40,
          tt = lerp(k0.t, k1.t, u),
          v = evaluarPista(
            { keys: [k0, k1], curve: t.curve },
            tt,
            k0.v,
          );
        d +=
          (s ? 'L' : 'M') +
          (x0 + (x1 - x0) * u).toFixed(1) +
          ' ' +
          Y(v).toFixed(1);
      }
      return d;
    },
    path = (a ? curva(a, k, 10, 110) : '') + (b ? curva(k, b, 110, 210) : '');
  modal(
    'Cuadro clave · ' + label(t.key) + ' · ' + k.t.toFixed(2) + ' s',
    `<svg viewBox="0 0 220 70" style="width:100%;height:90px;background:var(--bg);border:1px solid var(--line)"><path d="${path}" fill="none" stroke="var(--mint)" stroke-width="1.5"/><circle cx="110" cy="${Y(k.v).toFixed(1)}" r="3" fill="var(--mint)"/></svg><div class="row"><label class="field grow"><span>Tiempo (s)</span><input id="keytime" type="number" step="any" min="0" max="${duracion()}" value="${k.t}"></label><label class="field grow"><span>Valor</span><input id="keyval" type="number" step="any" value="${k.v}"></label></div><label class="field"><span>Curva de la pista</span><select id="keyCurve">${opts(curves, t.curve)}</select></label><div class="row end"><button data-act="borrarKey:${i}:${c}">${ic('trash')}Borrar</button><button class="primary" data-act="guardarKey:${i}:${c}">Guardar</button></div>`,
    440,
  );
}
function exportMenu() {
  modal(
    'Exportar composición',
    `<label class="field"><span>Formato</span><select id="ext">${opts(exportFormats)}</select></label><div id="exportOptions" class="col"></div><div class="row"><small id="exportInfo" aria-live="polite" class="grow"></small>${btn('doExport', 'export', 'Exportar archivo', 'primary', 'Exportar archivo')}</div><progress hidden id="progress" style="width:100%" max="1"></progress>`,
  );
  let update = () => {
    let i = $('#ext').selectedIndex,
      field = (l, id, v) =>
        `<label class="field"><span>${l}</span>${Array.isArray(v) ? `<select id="${id}">${opts(v)}</select>` : typeof v === 'number' ? `<input id="${id}" type="number" value="${v}">` : `<input type="checkbox" id="${id}">`}</label>`;
    html(
      '#exportOptions',
      (i < 3 ? field('Escala', 'factor', ['1×', '2×', '3×']) : '') +
        ([0, 2, 3, 6].includes(i) ? field('Transparente', 'trans') : '') +
        ([1, 2].includes(i) ? field('Calidad (%)', 'quality', 95) : '') +
        (i === 3 ? field('Incluir trazos', 'paths') : '') +
        (i >= 4 && i <= 6
          ? field(
              'Cuadros por segundo',
              'rate',
              i === 6 ? ['12', '24', '30', '60'] : ['30', '24', '60'],
            ) +
            field('Duración (s)', 'seconds', project.canvas.loopDuration) +
            (i === 6
              ? field('Colores', 'colors', ['128', '256', '64']) +
                field('Tramado Bayer', 'dither') +
                field('Ancho máximo', 'gifW', 360)
              : field('Tasa (Mbps)', 'mbps', 8))
          : '') +
        (i === 8 ? field('Incluir recursos', 'pack') : ''),
    );
    $('#exportInfo').textContent =
      project.canvas.width + ' × ' + project.canvas.height + ' px';
  };
  $('#ext').onchange = update;
  update();
}
async function portable(pack) {
  let p = copy(project);
  if (pack)
    for (let i of [2, 3]) {
      let list = (p[i === 2 ? 'embeddedFonts' : 'embeddedImages'] = []);
      for (let item of await store(i)) {
        let raw = new Uint8Array(
            i === 2 ? item.dataArrayBuffer : await item.dataBlob.arrayBuffer(),
          ),
          s = '';
        for (let j = 0; j < raw.length; j += 8192)
          s += String.fromCharCode(...raw.subarray(j, j + 8192));
        list.push({
          id: item.id,
          data: btoa(s),
          mimeType: item.dataBlob?.type,
        });
      }
    }
  return JSON.stringify(p, null, 2);
}
const codecsMp4 = [
  'avc1.420033',
  'avc1.420028',
  'avc1.42001f',
  'avc1.640033',
  'avc1.640028',
  'avc1.4d0028',
];
async function elegirCodecMp4(width, height, fps, bitrate) {
  if (typeof VideoEncoder === 'undefined') return null;
  for (let codec of codecsMp4) {
    let config = {
      codec,
      width,
      height,
      bitrate,
      framerate: fps,
      avc: { format: 'avc' },
    };
    try {
      let r = await VideoEncoder.isConfigSupported(config);
      if (r?.supported) return r.config || config;
    } catch {}
  }
  return null;
}
async function exportarMp4(c, fps, frames, bitrate, preparar, avanzar) {
  let config = await elegirCodecMp4(c.width, c.height, fps, bitrate);
  if (!config) return null;
  let chunks = [],
    avcC = null,
    fallo = null,
    encoder = new VideoEncoder({
      output(chunk, meta) {
        if (!avcC && meta?.decoderConfig?.description) {
          let d = meta.decoderConfig.description,
            u =
              d instanceof ArrayBuffer
                ? new Uint8Array(d.slice(0))
                : d.buffer
                  ? new Uint8Array(
                      d.buffer.slice(d.byteOffset, d.byteOffset + d.byteLength),
                    )
                  : new Uint8Array(d);
          if (u.length) avcC = u;
        }
        let data = new Uint8Array(chunk.byteLength);
        chunk.copyTo(data);
        chunks.push({ data, type: chunk.type });
      },
      error(e) {
        fallo = e;
      },
    });
  try {
    encoder.configure(config);
    let keyEvery = Math.max(1, round(fps * 2)),
      us = (x) => Math.max(1, round(x * 1e6));
    for (let i = 0; i < frames; i++) {
      await preparar(i);
      if (fallo) throw fallo;
      let vf = new VideoFrame(c, {
        timestamp: us(i / fps),
        duration: us(1 / fps),
      });
      encoder.encode(vf, { keyFrame: i % keyEvery === 0 });
      vf.close();
      avanzar?.(i);
      if (encoder.encodeQueueSize > 6) await encoder.flush();
      if (fallo) throw fallo;
    }
    await encoder.flush();
    if (fallo) throw fallo;
    if (!avcC) throw Error('El codificador H.264 no entregó la configuración avcC');
    if (!chunks.length) throw Error('El codificador H.264 no produjo cuadros');
    return new Blob(
      [
        construirMp4({
          width: c.width,
          height: c.height,
          fps,
          avcC,
          samples: chunks,
        }),
      ],
      { type: 'video/mp4' },
    );
  } finally {
    try {
      if (encoder.state !== 'closed') encoder.close();
    } catch {}
  }
}
async function grabarMediaRecorder(c, fps, frames, mime, bitrate, preparar, avanzar) {
  let stream = c.captureStream(0),
    pista = stream.getVideoTracks()[0],
    chunks = [],
    rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: bitrate }),
    done = new Promise(
      (ok, bad) => {
        rec.onstop = () => ok(new Blob(chunks, { type: mime }));
        rec.onerror = (e) => bad(e.error || Error('MediaRecorder falló'));
      },
    );
  try {
    rec.ondataavailable = (e) => {
      if (e.data?.size) chunks.push(e.data);
    };
    rec.start();
    let start = now(),
      stopped = false;
    for (let i = 0; i < frames; i++) {
      await preparar(i);
      pista.requestFrame();
      avanzar?.(i);
      await wait(Math.max(0, start + ((i + 1) * 1000) / fps - now()));
    }
    rec.stop();
    stopped = true;
    return await done;
  } finally {
    stream.getTracks().forEach((t) => t.stop());
    if (!stopped && rec.state !== 'inactive') {
      try {
        rec.stop();
      } catch {}
    }
  }
}
async function doExport() {
  if (exporting) return;
  let ext = $('#ext').value.toLowerCase(),
    { width: W, height: H, fps: rate } = project.canvas,
    old = frame,
    was = playing,
    blob,
    outExt = ext;
  playing = false;
  exporting = true;
  let go = $('[data-act=doExport]');
  if (go) go.disabled = true;
  try {
    transparent = !!$('#trans')?.checked;
    render(true);
    if (ext === 'json') blob = await portable($('#pack').checked);
    else if (ext === 'csv') blob = csv();
    else if (ext === 'svg') blob = svg(finalG, $('#paths').checked);
    else if (['png', 'jpeg', 'webp'].includes(ext)) {
      let z = Math.min(parseInt($('#factor').value), 4096 / Math.max(W, H)),
        c = canvas(round(W * z), round(H * z));
      ctx(c).drawImage(sheet, 0, 0, c.width, c.height);
      blob = await new Promise((r) =>
        c.toBlob(
          r,
          'image/' + ext,
          clamp(+$('#quality')?.value / 100 || 0.95, 0.6, 1),
        ),
      );
    } else {
      let fps = +$('#rate').value,
        frames = round(clamp(+$('#seconds').value, 1, 60) * fps),
        progress = $('#progress'),
        gif = ext === 'gif',
        cw,
        ch;
      if (gif) {
        let z = clamp(+$('#gifW').value, 64, W) / W;
        cw = Math.max(1, round(W * z));
        ch = Math.max(1, round(H * z));
      } else {
        // H.264 4:2:0 exige dimensiones pares; redondear abajo evita deformar.
        cw = Math.max(2, W - (W & 1));
        ch = Math.max(2, H - (H & 1));
      }
      let c = canvas(cw, ch),
        enc = gif
          ? new Gif(cw, ch, fps, +$('#colors').value, $('#dither').checked)
          : null;
      progress.hidden = false;
      progress.value = 0;
      project.canvas.fps = fps;
      cache.clear();
      let preparar = async (i) => {
          if (!dialog.open) throw Error('Exportación cancelada');
          frame = i;
          render(i === 0);
          ctx(c).drawImage(sheet, 0, 0, cw, ch);
        },
        avanzar = (i) => {
          progress.value = (i + 1) / frames;
          $('#exportInfo').textContent = `Cuadro ${i + 1} de ${frames}`;
        };
      if (gif) {
        for (let i = 0; i < frames; i++) {
          await preparar(i);
          enc.frame(c);
          avanzar(i);
        }
        blob = enc.blob();
      } else {
        let bitrate = clamp(+$('#mbps').value, 4, 24) * 1e6,
          listo = false,
          mimes =
            ext === 'mp4'
              ? [
                  'video/mp4;codecs=avc1.42E01E',
                  'video/mp4;codecs=avc1.42001E',
                  'video/mp4;codecs=avc1',
                  'video/mp4;codecs=h264',
                  'video/mp4',
                ]
              : ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
        if (ext === 'mp4') {
          try {
            let mp4 = await exportarMp4(
              c,
              fps,
              frames,
              bitrate,
              preparar,
              avanzar,
            );
            if (mp4) {
              blob = mp4;
              listo = true;
            }
          } catch (err) {
            if (/cancelada/i.test(err?.message || '')) throw err;
            if ($('#exportInfo'))
              $('#exportInfo').textContent =
                'MP4 directo no disponible; probando grabador…';
            cache.clear();
          }
        }
        if (!listo) {
          let mime = mimes.find(
            (v) => window.MediaRecorder && MediaRecorder.isTypeSupported(v),
          );
          if (!mime && ext === 'mp4') {
            mime = [
              'video/webm;codecs=vp9',
              'video/webm;codecs=vp8',
              'video/webm',
            ].find(
              (v) => window.MediaRecorder && MediaRecorder.isTypeSupported(v),
            );
            if (mime) outExt = 'webm';
          }
          if (!mime) throw Error('Códec no disponible. Pruebe GIF o WebM.');
          blob = await grabarMediaRecorder(
            c,
            fps,
            frames,
            mime,
            bitrate,
            preparar,
            avanzar,
          );
        }
      }
    }
    if (!blob) throw Error('No se pudo codificar el archivo');
    download(blob, outExt);
    sound('export_done');
    let aviso = ext === 'mp4' && outExt !== 'mp4';
    close();
    msg(
      aviso
        ? 'MP4 no disponible en este navegador; se guardó WebM'
        : 'Exportación terminada',
    );
  } catch (err) {
    if ($('#exportInfo')) $('#exportInfo').textContent = err.message;
    else msg(err.message);
  } finally {
    transparent = false;
    project.canvas.fps = rate;
    frame = old;
    playing = was;
    cache.clear();
    dirty = true;
    exporting = false;
    if (go) go.disabled = false;
    lastFrame = now();
  }
}
function homography(c, w, h) {
  let A = [];
  for (let i = 0; i < 4; i++) {
    let x = corners[i][0] * w,
      y = corners[i][1] * h,
      u = c[i][0] * w,
      v = c[i][1] * h;
    A.push(
      [x, y, 1, 0, 0, 0, -x * u, -y * u, u],
      [0, 0, 0, x, y, 1, -x * v, -y * v, v],
    );
  }
  for (let i = 0; i < 8; i++) {
    let k = i;
    for (let j = i + 1; j < 8; j++) if (abs(A[j][i]) > abs(A[k][i])) k = j;
    [A[i], A[k]] = [A[k], A[i]];
    let r = A[i][i];
    if (abs(r) < 1e-10) return 'none';
    for (let j = i; j < 9; j++) A[i][j] /= r;
    for (let j = 0; j < 8; j++)
      if (j !== i) {
        let a = A[j][i];
        for (let l = i; l < 9; l++) A[j][l] -= a * A[i][l];
      }
  }
  let [a, b, d, e, f, g, u, v] = A.map((r) => r[8]);
  return `matrix3d(${a},${e},0,${u},${b},${f},0,${v},0,0,1,0,${d},${g},0,1)`;
}
function stageStyle() {
  let p = project.projection,
    w = innerWidth,
    h = innerHeight,
    z = (p.softEdge || 0) * 100;
  Object.assign(sheet.style, {
    position: 'fixed',
    inset: '0',
    width: '100vw',
    height: '100vh',
    transformOrigin: '0 0',
    transform:
      homography(p.corners, w, h) +
      (p.mirrorX ? ' translateX(100%) scaleX(-1)' : ''),
    filter: p.invert ? 'invert(1)' : 'none',
    transition: `opacity ${p.fadeSec || 0}s`,
    opacity: p.blackout ? 0 : 1,
    maskImage: z
      ? `radial-gradient(ellipse,black ${100 - z * 2}%,transparent)`
      : 'none',
  });
  if (p.calibrationPattern) {
    let q = ctx(sheet),
      W = sheet.width,
      H = sheet.height;
    q.fillStyle = 'black';
    q.fillRect(0, 0, W, H);
    q.strokeStyle = 'white';
    q.beginPath();
    for (let i = 0; i <= 12; i++) {
      q.moveTo((i * W) / 12, 0);
      q.lineTo((i * W) / 12, H);
      q.moveTo(0, (i * H) / 12);
      q.lineTo(W, (i * H) / 12);
    }
    q.moveTo(0, 0);
    q.lineTo(W, H);
    q.moveTo(W, 0);
    q.lineTo(0, H);
    q.stroke();
    q.beginPath();
    q.arc(W / 2, H / 2, Math.min(W, H) / 3, 0, T);
    q.stroke();
  }
}
function sync(type, payload) {
  if (!channel || (stage && type !== 'STAGE_READY' && type !== 'HEARTBEAT'))
    return;
  try {
    channel.postMessage({
      type,
      payload:
        payload ??
        (type === 'FULL_STATE'
          ? {
              projectJson: project,
              playing,
              t: time(),
              frame,
              projection: project.projection,
            }
          : type === 'STAGE_FLAGS'
            ? project.projection
            : { playing, t: time(), frame, bpm: project.canvas.bpm }),
    });
  } catch {
    msg('No se pudo sincronizar la proyección');
  }
}
function channelInit() {
  try {
    channel = new BroadcastChannel('etn_projection_v1');
    channel.onmessage = ({ data: { type, payload: d } }) => {
      if (!stage) {
        if (type === 'PROJECT_SAVED') {
          if (d.id !== project.id) return;
          if (dirty)
            return msg(
              'Otra pestaña guardó esta composición; tus cambios no guardados quedan solo aquí',
            );
          project = d.snap;
          cache.clear();
          refresh();
          return;
        }
        if (type === 'STAGE_READY') sync('FULL_STATE');
        if (type === 'HEARTBEAT' || type === 'STAGE_READY')
          connected = Date.now();
        return;
      }
      if (type === 'FULL_STATE') {
        project = d.projectJson;
        frame = d.frame;
        playing = d.playing;
        cache.clear();
        dirty = true;
      } else if (type === 'STAGE_FLAGS') {
        project.projection = d;
        stageStyle();
        dirty = true;
      } else if (type === 'PARAM_PATCH' && node(d.nodeId)) {
        node(d.nodeId).params[d.key] = d.value;
        dirty = true;
      } else if (type === 'TRANSPORT_SYNC') {
        frame = d.frame;
        playing = d.playing;
        dirty = true;
      }
    };
    if (stage)
      sync('STAGE_READY', {
        width: innerWidth,
        height: innerHeight,
        dpr: devicePixelRatio,
      });
    setInterval(() => {
      if (stage) sync('HEARTBEAT', { ts: Date.now() });
      else {
        let active = Date.now() - connected < 4600;
        $('#connection').textContent = active
          ? 'Proyección conectada'
          : stageWin
            ? 'Proyección desconectada'
            : '';
        if (active) sync('TRANSPORT_SYNC');
      }
    }, 2000);
  } catch {
    msg('Proyección no disponible en este origen');
  }
}
function projection() {
  let p = project.projection;
  modal(
    'Proyección',
    btn(
      'openStage',
      'screen',
      'Abrir ventana de proyección',
      'primary',
      'Abrir ventana de proyección',
    ) +
      '<div id="quad" style="position:relative;height:210px;margin:14px;background:var(--bg-control);border:var(--line)"></div>' +
      Object.entries({
        blackout: 'Apagón · Mayús+B',
        freeze: 'Congelar · Mayús+F',
        invert: 'Invertir · Mayús+I',
        mirrorX: 'Espejo horizontal',
        calibrationPattern: 'Patrón de calibración',
      })
        .map(
          ([k, l]) =>
            `<label class="field">${l}<input type="checkbox" data-flag="${k}" ${p[k] ? 'checked' : ''}></label>`,
        )
        .join('') +
      `<label class="field">Fundido (s)<input type="number" id="fade" min="0" max="3" step="0.1" value="${Number.isFinite(p.fadeSec) ? p.fadeSec : 0}"></label>` +
      btn('resetCorners', '', 'Restablecer esquinas', 'border'),
  );
  let update = () => {
    html(
      '#quad',
      `<svg style="width:100%;height:100%" viewBox="0 0 1 1" preserveAspectRatio="none"><polygon fill="var(--mint)" fill-opacity=".13" stroke="var(--mint)" stroke-width=".006" points="${p.corners.map((a) => a.join(',')).join(' ')}"/></svg>` +
        p.corners
          .map(
            ([x, y], i) =>
              `<button style="position:absolute;top:${y * 100}%;left:${x * 100}%;transform:translate(-50%,-50%);height:22px;width:22px" class="primary" data-corner="${i}">${i + 1}</button>`,
          )
          .join(''),
    );
    all('[data-corner]').forEach(
      (el) =>
        (el.onpointerdown = (e) => {
          push();
          gesture(
            e,
            (x, y, ev) => {
              let q = $('#quad'),
                [u, v] = local(ev, q);
              p.corners[el.dataset.corner] = [
                clamp(u / q.clientWidth),
                clamp(v / q.clientHeight),
              ];
              update();
              sync('STAGE_FLAGS');
            },
            changed,
          );
        }),
    );
  };
  update();
  all('[data-flag]').forEach(
    (el) =>
      (el.onchange = () => {
        p[el.dataset.flag] = el.checked;
        sync('STAGE_FLAGS');
        checkTutorial();
      }),
  );
  $('#fade').oninput = (e) => {
    p.fadeSec = clamp(+e.target.value, 0, 3);
    sync('STAGE_FLAGS');
  };
}
const descriptions = [
  'Convierte el texto en glifos Unicode y mide su avance con la fuente seleccionada. Las copias se concatenan antes de distribuir los caracteres.',
  'Distribuye líneas a intervalos verticales constantes. El ancho de cada fila suma los avances y el espaciado.',
  'Sitúa etiquetas con coordenadas polares (r cos θ, r sin θ) y un paso angular en grados.',
  'Rasteriza el recurso y calcula la luminancia ponderada por alfa: 0,2126 R + 0,7152 G + 0,0722 B.',
  'Genera muestras escalares normalizadas. La semilla desplaza el dominio del ruido y la velocidad controla la fase.',
  'Muestrea una silueta paramétrica y rasteriza su interior para obtener un segundo puerto de campo.',
  'Interpola puntos normalizados con tangentes de Catmull-Rom. Use P para dibujar o mover puntos de control.',
  'Calcula un radio variable en función del ángulo acumulado. La cadena alterna la dirección de las volutas.',
  'Busca cada avance mediante longitud de arco acumulada. La curvatura aumenta el espaciado en radios cerrados.',
  'Distribuye cadenas por ángulo acumulado: incremento = avance / radio. La inversión cambia el sentido de lectura.',
  'Interpola cruces de umbral en cada celda, encadena segmentos, simplifica y suaviza las isolíneas.',
  'Muestrea un campo en el centro de cada glifo. La envoltura desplaza según el gradiente de distancia con signo.',
  'Aplica escala, rotación y traslación respecto al pivote seleccionado. Una escala negativa refleja el eje.',
  'Modula un atributo con fase = variable × frecuencia + fase inicial + tiempo × velocidad.',
  'Refleja las posiciones en uno o dos ejes o genera copias separadas por 360° / segmentos.',
  'Repite un conjunto aplicando incrementos de posición, rotación, escala y opacidad por copia.',
  'Muestrea el campo en la posición actual. El modo Curl gira el gradiente 90 grados.',
  'Integra velocidad y posición mediante Euler semiimplícito. Las celdas espaciales limitan los pares de colisión.',
  'Perturba cada glifo con una secuencia pseudoaleatoria reproducible por semilla.',
  'Interpola canales RGB entre paradas. El índice normalizado u recorre toda la cadena.',
  'Aplica las modificaciones por índice sin alterar el texto de origen. Seleccione un carácter con V y arrástrelo.',
  'Concatena o intercala las ramas de glifos conservando posición, orientación y color.',
  'Rasteriza dos ramas por separado. El modo de composición determina cómo se combinan los canales de B sobre A.',
  'Compara la intensidad del campo con uno o dos umbrales. La granularidad comparte la decisión por grupo.',
  'Combina dos campos píxel a píxel. LERP interpola entre A y B mediante el peso.',
  'Conserva el cuadro anterior y lo transforma antes de superponer la imagen actual. El decaimiento multiplica el alfa anterior.',
  'Evalúa una fórmula independiente por atributo. Los resultados no finitos conservan el valor anterior.',
  'Genera una onda periódica de amplitud y fase configurables en Hz o sincronizada con el tempo.',
  'Compara dos señales y emite un valor configurable. El suavizado mezcla con el resultado anterior.',
  'Mapea el cursor, un control MIDI o una banda del espectro del micrófono a un intervalo numérico.',
  'Reordena, sustituye o revela caracteres según progreso, semilla o señal de entrada.',
  'Compone una capa de fondo, un mosaico repetible y una viñeta bajo la entrada.',
  'Modifica la imagen rasterizada mediante filtros, desplazamiento de canales y tramado ordenado.',
  'Define la resolución maestra, la transparencia y las guías de composición.',
  'Envía la composición a una ventana independiente con homografía de cuatro esquinas y controles en directo.',
  'Documenta una zona del grafo con título, cuerpo y color. No interviene en la evaluación visual.',
];
const examplesExpr = [
  '1 + 0.35 * sin(t * 2.2 - u * TAU)',
  'x + (col - 15) * (14 * (0.5 + 0.5 * sin(row * 0.26 + t * 1.5)))',
  '540 + (u * 420) * cos(u * TAU * 6 + t)',
  'map(cos(u * TAU * 2 + t * 1.8), -1, 1, 0.35, 1.4)',
  '0.45 * sin(t * 2.5 + word * 0.8)',
  'mod(y + t * (90 + hash(col) * 140), 1350)',
  'x + (mx * 540 + 540 - x) * smoothstep(260, 0, hypot(x - (mx*540+540), y - (my*675+675))) * 0.35',
  'if((row + col) % 2 == 0, 1, 0)',
  'lerp(8, 38, pow(luma, 1.3))',
  'noise(nx * 2.5, ny * 2.5 + t * 0.3) * TAU',
  '1 + 0.8 * pow(1 - fract(beat), 3)',
  'smoothstep(520, 120, r)',
];
function reference() {
  modal(
    'Referencia y tutoriales',
    '<input id="refq" aria-label="Buscar en la referencia" placeholder="Buscar operador, parámetro o función…">' +
      btn(
        'gallery',
        'play',
        'Abrir galería animada',
        'primary',
        'Galería animada',
      ) +
      '<div id="refList" class="list"></div>',
    660,
  );
  let input = $('#refq'),
    filter = () => {
      let q = input.value.toLowerCase(),
        a = [
          'Arquitectura del grafo y tipos de datos',
          'Expresiones matemáticas',
          'Modos de fusión y lógica',
          'Proyección, MIDI, audio y exportación',
          'Atajos de teclado',
        ];
      html(
        '#refList',
        a
          .map((s, i) =>
            [s, i === 1 ? Object.keys(funcs).join(' ') : i === 2 ? blends : '']
              .join(' ')
              .toLowerCase()
              .includes(q)
              ? btn('manual:' + i, 'book', s, '', s)
              : '',
          )
          .join('') +
          families
            .map((s, j) => {
              let list = registry
                .map((d, i) =>
                  d.family === fam[j] &&
                  [
                    d.name,
                    d.type,
                    d.family,
                    s,
                    descriptions[i],
                    ...Object.keys(d.params),
                    ...Object.values(d.params),
                  ]
                    .join(' ')
                    .toLowerCase()
                    .includes(q)
                    ? btn(
                        'doc:' + i,
                        symbols[i],
                        d.name,
                        '',
                        d.name + '<small class="end">' + d.type + '</small>',
                      )
                    : '',
                )
                .join('');
              return list
                ? `<h3 style="color:${colors[j]};margin:16px 6px 4px">${s}</h3>` +
                    list
                : '';
            })
            .join(''),
      );
    };
  input.oninput = filter;
  filter();
  input.focus();
}
function doc(i) {
  let d = registry[i],
    v = defaults(i);
  modal(
    names[i],
    `<div class="row spread">${btn('reference', 'book', 'Índice', 'border', 'Índice')}<small>${d.family} · ${d.type}</small></div><h3>${signature({ type: types[i] })}</h3><p>${descriptions[i]}</p>${btn('lab:' + i, 'play', 'Abrir tutorial interactivo', 'primary', 'Abrir tutorial interactivo')}<table><tr><th>Parámetro</th><th>Tipo o intervalo</th><th>Inicial</th></tr>${Object.entries(
      v,
    )
      .map(([k, x]) => {
        let [a, b, s, u] = range(k, i);
        return `<tr><td>${label(k)}</td><td>${typeof x === 'boolean' ? 'Lógico' : typeof x === 'number' ? `${a} … ${b} ${u || ''}` : Array.isArray(x) ? 'Lista' : String(schemas[i][k]).includes('|') ? esc(schemas[i][k].replaceAll('|', ' · ')) : i === 26 ? 'Expresión' : 'Texto'}</td><td>${Array.isArray(x) ? x.length : typeof x === 'boolean' ? (x ? 'Sí' : 'No') : esc(x)}</td></tr>`;
      })
      .join('')}</table>`,
    645,
  );
}
function manual(i) {
  let text = [
    'Los nodos forman un grafo dirigido sin ciclos. Arrastre desde una salida derecha hasta una entrada izquierda o use el botón + del inspector para elegir un origen compatible. La opción Múltiples acumula varias conexiones en una entrada; Mayús al soltar también la acumula. Glifos se concatenan, trazos se unen, campos se promedian, imágenes se componen y señales se suman. Círculo: glifos; rombo: trazo; cuadrado: campo; triángulo: señal; hexágono: imagen. B omite el operador, D visualiza la salida y L congela su cálculo. El inspector enumera cada entrada y permite quitar una conexión individual. El panel Datos muestra el resultado del nodo o cable seleccionado.',
    `Precedencia creciente: condicional ?:, ||, &&, igualdad, comparaciones, + −, * / %, potencia ^, operadores unarios y paréntesis. Constantes: PI, TAU, E, PHI.<br>Variables: ${vars.join(', ')}.<br>Funciones: ${Object.keys(funcs).join(', ')}.<br>u = i / max(1, n − 1). t se mide en segundos, rot en radianes. beat = t × BPM / 60.`,
    blends
      .split('|')
      .map((s, j) => s + ' (' + blendOps[j] + ')')
      .join('<br>') +
      '<br>AND exige ambas condiciones. NOT invierte la condición. XOR exige una sola condición verdadera.',
    'Abra Proyección y arrastre las cuatro esquinas. Haga doble clic en la ventana secundaria para entrar en pantalla completa. Use el menú contextual de un número para aprender un controlador MIDI. En Entrada Audio / MIDI active el micrófono y seleccione graves, medios, agudos o RMS. El navegador debe permitir el dispositivo. Exporte el proyecto como JSON para mantener nodos y pistas.',
    'Espacio: reproducir o pausar. Mayús+Espacio: reiniciar. Coma y punto: cuadro anterior y siguiente. V: carácter. P: pluma. T: texto. F: fuerza. H: paneo. G: guías. Mayús+1: encuadrar. Tab: ocultar paneles. Mayús+A: añadir operador. Ctrl+S: guardar. Ctrl+E: exportar. Ctrl+D: duplicar. Ctrl+C/V: copiar y pegar nodos. Ctrl+Z: deshacer. Ctrl+Mayús+Z: rehacer. M: silencio. Mayús+B/F/I: apagón, congelación e inversión. Alt+1–9: escenas rápidas. Mayús al soltar una conexión: acumular entrada.',
  ][i];
  modal(
    'Referencia técnica',
    btn('reference', 'book', 'Índice', 'border', 'Índice') +
      '<p>' +
      text +
      '</p>' +
      (i === 1
        ? examplesExpr
            .map(
              (s, j) =>
                `<div class="row"><p class="grow">${esc(s)}</p>${btn('formula:' + j, 'copy', 'Copiar fórmula')}</div>`,
            )
            .join('')
        : ''),
    640,
  );
}
const labSteps = [
  { texto: 'TIPOGRAFÍA', repetir: true, fuente: 'Archivo', tamaño: 46 },
  { filas: 30, alineación: 'centro', interlineado: 34 },
  { pasoGrados: 15, radio: 360, orientación: 'radial' },
  { recursoId: 'Rombo', contraste: 2, umbral: 0.7 },
  { algoritmo: ['Ondas seno', 'Bandas con grietas'], escalaX: 4, velocidad: 1 },
  { primitiva: 'Lissajous', radio: 425, paramA: 5 },
  { pluma: true, trazo: true, suavizado: 0.55 },
  { tipo: 'Cadena de volutas', vueltas: 2, radioFin: 30 },
  { conectar: 0, conectarB: 1, compensarCurvatura: 0.8, inicioPorc: 12 },
  { anillo: true, ánguloAnillo: true, invertirAnillo: true },
  { modo: 'Isolíneas', niveles: 4, conectarSalida: true },
  { modo: modes.split('|') },
  { rotación: 45, pivote: 'Por carácter' },
  { objetivo: 'Tracking por fila', amplitud: 26 },
  { modo: 'Cuádruple XY', espejarGlifos: [false, true] },
  { copias: 6, distribución: 'Circular', dRot: 30, dOpacidad: -0.1 },
  { conectarB: 1, modoVector: 'Curl', fuerzaX: 75, fuerzaY: 75 },
  { colisiónGlifos: true, rigidezResortes: 40, reproducir: true, fuerza: true },
  { varX: 35, varRot: 50, distribución: 'Gaussiana', semilla: 99 },
  { modo: 'Por índice u', parada: true, trazoGrosor: 2 },
  {
    reproducir: true,
    carácter: true,
    desplazar: true,
    tinta: true,
    fijar: true,
  },
  { conectar: 0, conectarB: 1, orden: 'B sobre A', opacidadB: 0.5 },
  { modo: ['Multiplicar', 'Pantalla', 'Añadir', 'Diferencia'] },
  { operador: 'XOR', umbralMin: 0.3, umbralMax: 0.7, granularidad: 'Palabra' },
  { operación: ['MULTIPLY', 'SUB'] },
  { decaimiento: 0.88, zoom: 1.01, reproducir: true },
  { y: 'y + sin(i * 0.4 + t * 3) * 30', reproducir: true },
  { forma: 'Triángulo', conectarSalida: true, frecuencia: 1 },
  { operador: '>', reproducir: true, datos: true },
  { fuente: 'Velocidad cursor', ganancia: 2, datos: true },
  {
    operación: ['Revelado progresivo', 'Desplazamiento César'],
    progreso: [0, 1],
  },
  { colorFondo: '#F4EFE6', textura: 'Papel algodón', opacidadTextura: 0.16 },
  { aberraciónCromática: 8, resplandor: 1, ditheringBayer: true },
  { formato: '16:9', guías: 'Tercios' },
  { patrónCalibración: true, esquina: true, restablecer: true },
  { título: 'Geometría', cuerpo: 'Área de control', colorBorde: '#38bdf8' },
];
function lab(i) {
  close();
  let snapshot = tutorial?.snapshot || copy(project),
    old = project;
  project = blank('Tutorial · ' + names[i]);
  let a = [],
    n,
    out,
    p = {};
  if (i === 1) p = { filas: 15, alineación: 'izquierda' };
  if (i === 10) p.niveles = 2;
  if (i === 11) p.modo = 'Solo fondo';
  if (i === 13) p = { variableEje: 'row', amplitud: 5 };
  if (i === 28) p.operador = '<';
  if (i === 7) p.radioInicio = 130;
  if (i === 15) p = { dx: 200, dy: 200 };
  if (i === 6)
    p = {
      rama: [],
      puntosControl: [
        [0.2, 0.3],
        [0.8, 0.7],
      ],
    };
  for (let [j, k] of [...registry[i].inputs].entries()) {
    if (
      i === 9 ||
      (k === 'S' && i !== 28) ||
      (k === 'F' && [17, 19, 26].includes(i))
    )
      continue;
    if (k === 'G' || k === 'A')
      a[j] = [11, 13, 16, 17, 23].includes(i)
        ? make(1, {
            filas: 30,
            texto: 'COMPOSICIÓN TIPOGRÁFICA',
            tamaño: 28,
            interlineado: 35,
          })
        : make(0, {
            texto: j ? 'FORMA' : 'TEXTO',
            tamaño: 154,
            peso: 800,
            color: j ? '#ed4646' : '#214dc8',
          });
    if (k === 'P') a[j] = make(6);
    if (k === 'I')
      a[j] = make(31, {}, [
        make(13, {}, [make(0, { texto: 'TEXTO', tamaño: 150 })]),
      ]);
    if (k === 'F')
      a[j] =
        i === 11
          ? make(5)
          : make(4, { algoritmo: j && i === 24 ? 'Anillos' : 'Simplex' });
    if (k === 'S') a[j] = make(27, j ? { amplitud: 0, offset: 0.25 } : {});
  }
  n = make(i, p, [8, 21].includes(i) ? [] : i === 16 ? [a[0]] : a);
  if (i === 10)
    out = make(8, {}, [
      make(0, { texto: 'CONTORNO ', repetir: true, copias: 100 }),
    ]);
  if (i === 27)
    out = make(26, { y: 'y + sig * 200' }, [
      make(0, { texto: 'SEÑAL', tamaño: 130 }),
    ]);
  if (i === 24) out = make(23, {}, [make(1, { llenarLienzo: true }), n]);
  if (i === 35) out = make(0, { texto: 'NOTA', tamaño: 120 });
  if (i === 33 || i === 34) {
    project.graph.displayNodeId = n.id;
    layout();
  } else if (out || def(n).outputs === 'G' || def(n).outputs === 'I')
    finish(out || n);
  else {
    project.graph.displayNodeId = n.id;
    layout();
  }
  let labProject = project;
  project = old;
  tutorial = {
    snapshot,
    i,
    id: n.id,
    a: a.map((v) => v?.id),
    out: out?.id,
    steps: Object.entries(labSteps[i]).flatMap(([k, v]) =>
      (Array.isArray(v) ? v : [v]).map((x) => [k, x]),
    ),
    step: 0,
  };
  load(labProject);
  selectNode(n.id);
  play(true);
  showStep();
}
function stepInfo() {
  let s = tutorial;
  if (!s || s.step >= s.steps.length) return;
  let [k, v] = s.steps[s.step],
    n = node(s.id);
  if (!n) return;
  let p = n.params,
    j = selection[0] ?? 0,
    o = project.charOverrides[j] ?? {},
    ring = p.anillos?.at(-1),
    a = node(s.a[v]),
    b = node(s.out),
    port = s.i === 27 ? 1 : 1,
    custom = {
      pluma: [
        'Active la herramienta Pluma (P).',
        tool === 'P',
        () => setTool('P'),
      ],
      trazo: [
        'Dibuje un bucle sobre el lienzo.',
        p.puntosControl?.length > 4,
        () => (p.puntosControl = copy(points)),
      ],
      conectar: [
        'Conecte la primera entrada de ' + names[s.i] + '.',
        edges().some((e) => e.fromNode === a?.id && e.toNode === n.id),
        () => connect(a, n, 0),
      ],
      conectarB: [
        'Conecte la segunda entrada de ' + names[s.i] + '.',
        edges().some((e) => e.fromNode === a?.id && e.toNode === n.id),
        () => connect(a, n, 1),
      ],
      conectarSalida: [
        'Conecte la salida a ' + (b ? def(b).name : 'la entrada') + '.',
        edges().some((e) => e.fromNode === n.id && e.toNode === b?.id),
        () => connect(n, b, port),
      ],
      reproducir: ['Inicie la reproducción.', playing, () => play(true)],
      fuerza: [
        'Seleccione F y pulse sobre los caracteres.',
        tool === 'F' && mouse.down,
        () => {
          tool = 'F';
          mouse.x = 540;
          mouse.y = 675;
          mouse.down = true;
          setTimeout(() => (mouse.down = false), 600);
        },
      ],
      datos: [
        'Abra la pestaña Datos.',
        right === 'Datos',
        () => (right = 'Datos'),
      ],
      carácter: [
        'Seleccione un carácter con V.',
        selection.length > 0,
        () => (selection = [0]),
      ],
      desplazar: [
        'Desplace el carácter en el lienzo.',
        !!(o.dx || o.dy),
        () => (project.charOverrides[j] = { dx: 60 }),
      ],
      tinta: [
        'Cambie el color del carácter.',
        !!o.color,
        () => (o.color = '#fc3545'),
      ],
      fijar: ['Active Fijar en física.', o.pinned, () => (o.pinned = true)],
      anillo: [
        'Añada un quinto anillo.',
        p.anillos?.length > 4,
        () => p.anillos.push({ ...rings[0], radio: 190 }),
      ],
      ánguloAnillo: [
        'Establezca el ángulo inicial del último anillo en 90°.',
        ring?.ánguloInicio === 90,
        () => (ring.ánguloInicio = 90),
      ],
      invertirAnillo: [
        'Invierta la lectura del último anillo.',
        ring?.invertirLectura,
        () => (ring.invertirLectura = true),
      ],
      parada: [
        'Añada una parada de color.',
        p.paradas?.length > 2,
        () => p.paradas.push('#16ae72'),
      ],
      esquina: [
        'Desplace la esquina superior izquierda en Proyección.',
        project.projection.corners[0].some(Boolean),
        () => (project.projection.corners[0] = [0.1, 0.1]),
      ],
      restablecer: [
        'Restablezca las esquinas.',
        !project.projection.corners[0].some(Boolean),
        () => (project.projection.corners = copy(corners)),
      ],
    };
  return (
    custom[k] || [
      `Ajuste «${label(k)}» a ${typeof v === 'boolean' ? (v ? 'activado' : 'desactivado') : v}.`,
      String(p[k]).toLowerCase() === String(v).toLowerCase(),
      () => {
        selected = s.id;
        selection = [];
        setParam(k, v);
      },
    ]
  );
}
function showStep() {
  let s = tutorial,
    info = stepInfo();
  show('#tutorial', true);
  html(
    '#tutorial',
    `<h2>${names[s.i]}</h2><small>${info ? 'Paso ' + (s.step + 1) + ' de ' + s.steps.length : 'Tutorial completado'}</small><p>${esc(info?.[0] || 'Se verificaron todos los pasos.')}</p><div class="row">${info ? btn('step', '', 'Ejecutar paso', 'primary') : ''}${btn('tutorialPlay', playing ? 'pause' : 'play', playing ? 'Pausar ejemplo' : 'Reproducir ejemplo', 'border')}${btn('return', '', 'Volver al proyecto', 'border')}</div>`,
  );
  all('.target').forEach((el) => el.classList.remove('target'));
  if (info) {
    let el = $(`#inspector [data-key="${s.steps[s.step][0]}"]`);
    el?.classList.add('target');
    el?.scrollIntoView({ block: 'nearest' });
  }
  $('#tutorial h2').onpointerdown = (e) => {
    let a = $('#tutorial'),
      l = a.offsetLeft,
      t = a.offsetTop;
    gesture(e, (x, y) =>
      Object.assign(a.style, {
        left: clamp(l + x, 0, innerWidth - 300) + 'px',
        top: clamp(t + y, 0, innerHeight - 160) + 'px',
        bottom: 'auto',
      }),
    );
  };
}
function checkTutorial() {
  if (!tutorial) return;
  let info = stepInfo();
  if (info?.[1]) {
    tutorial.step++;
    sound('save_ok');
    showStep();
  }
}
function play(value = !playing) {
  playing = value;
  lastFrame = now();
  html('#play', ic(playing ? 'pause' : 'play'));
  sync('TRANSPORT_SYNC');
  checkTutorial();
}
function seek(v) {
  play(false);
  frame = Math.max(0, v);
  dirty = true;
  updateTime();
  sync('TRANSPORT_SYNC');
}
function setTool(v) {
  tool = v;
  bars();
  overlay();
  checkTutorial();
}
function removeSelected() {
  if (selection.length) {
    clearOverrides();
    return;
  }
  if (graphSel.size) {
    let ids = new Set(graphSel);
    push();
    project.graph.nodes = nodes().filter((v) => !ids.has(v.id));
    project.graph.connections = edges().filter(
      (e) => !ids.has(e.fromNode) && !ids.has(e.toNode),
    );
    for (let v of nodes())
      if (v.links)
        for (let k in v.links)
          if (ids.has(linkSource(v.links[k]))) delete v.links[k];
    project.timeline.tracks = project.timeline.tracks.filter(
      (t) => !ids.has(t.nodeId),
    );
    for (let id of ids) cache.delete(id);
    if (ids.has(project.graph.displayNodeId))
      project.graph.displayNodeId = find(33)?.id || nodes().at(-1)?.id;
    graphSel.clear();
    wire = null;
    selected = nodes()[0]?.id;
    sound('node_disconnect');
    refresh();
    changed();
    return;
  }
  push();
  if (wire) {
    project.graph.connections = edges().filter((e) => e.id !== wire);
    wire = null;
  } else if (sel()) {
    let n = sel(),
      prev = node(edges().find((e) => e.toNode === n.id)?.fromNode),
      targets = edges().filter((e) => e.fromNode === n.id);
    project.graph.nodes = nodes().filter((v) => v !== n);
    project.graph.connections = edges().filter(
      (e) => e.fromNode !== n.id && e.toNode !== n.id,
    );
    for (let e of targets)
      connect(prev, node(e.toNode), inputIndex(node(e.toNode), e), null, true);
    for (let v of nodes())
      for (let k in v.links)
        if (linkSource(v.links[k]) === n.id) delete v.links[k];
    project.timeline.tracks = project.timeline.tracks.filter(
      (t) => t.nodeId !== n.id,
    );
    cache.delete(n.id);
    if (project.graph.displayNodeId === n.id)
      project.graph.displayNodeId = find(33)?.id || nodes().at(-1)?.id;
    selected = prev?.id || nodes()[0]?.id;
  }
  sound('node_disconnect');
  refresh();
  changed();
}
async function clearOverrides() {
  if (await confirmar('Restablecer caracteres', '¿Restablecer las modificaciones de caracteres?')) {
    push();
    if (selection.length)
      for (let j of selection) delete project.charOverrides[j];
    else project.charOverrides = {};
    selection = [];
    inspect();
    changed();
  }
}
async function act(a, b, c, d) {
  let i = +b,
    n = sel(),
    p = n?.params;
  if (
    [
      'open',
      'duplicate',
      'delRecord',
      'download',
      'slot',
      'rename',
      'overwrite',
    ].includes(a)
  )
    return recordAct(a, i, +c);
  switch (a) {
    case 'close':
      close();
      break;
    case 'new':
      close();
      load(example(18));
      project.title = 'Sin título';
      $('#title').value = project.title;
      break;
    case 'library':
      library();
      break;
    case 'save':
      save(true);
      break;
    case 'saveNow':
      await save(true);
      library();
      break;
    case 'presets':
      library(true);
      break;
    case 'newPreset': {
      let name = await askText('Guardar preset', 'Nombre del preset', '', 'Guardar');
      if (name) {
        await store(1, 'put', {
          id: uid(),
          name,
          nodeType: n.type,
          params: p,
          createdAt: new Date().toISOString(),
        });
        library(true);
      }
      break;
    }
    case 'gallery':
      gallery();
      break;
    case 'example':
      close();
      load(example(i));
      break;
    case 'reference':
      reference();
      break;
    case 'manual':
      manual(i);
      break;
    case 'formula':
      try {
        await navigator.clipboard.writeText(examplesExpr[i]);
        msg('Fórmula copiada');
      } catch {
        await askText('Copiar fórmula', 'Fórmula', examplesExpr[i], 'Cerrar');
      }
      break;
    case 'doc':
      doc(b == null ? idx(n) : i);
      break;
    case 'lab':
      lab(i);
      break;
    case 'tutorialPlay':
      play();
      showStep();
      break;
    case 'step': {
      let s = tutorial.step;
      stepInfo()?.[2]();
      if (tutorial.step === s) checkTutorial();
      refresh();
      showStep();
      dirty = true;
      break;
    }
    case 'return': {
      let back = tutorial.snapshot;
      tutorial = null;
      show('#tutorial', false);
      load(back);
      break;
    }
    case 'theme':
      document.documentElement.classList.toggle('light');
      pref(
        'theme',
        document.documentElement.classList.contains('light') ? 'light' : 'dark',
      );
      break;
    case 'audio':
      modal(
        'Audio de interfaz',
        `<label class="field">Volumen <input id="vol" type="range" min="0" max="100" value="${volume * 100}" style="--fill:${volume * 100}%"><span id="volValue">${round(volume * 100)}%</span></label><label class="field">Silencio (M)<input type="checkbox" id="mute" ${muted ? 'checked' : ''}></label><small>Muestra: Kenney · Interface Sounds · CC0</small>`,
      );
      $('#vol').oninput = (e) => {
        volume = e.target.value / 100;
        $('#volValue').textContent = e.target.value + '%';
        e.target.style.setProperty('--fill', e.target.value + '%');
        audioUpdate();
        sound('ui_tick');
      };
      $('#mute').onchange = (e) => {
        muted = e.target.checked;
        audioUpdate();
      };
      break;
    case 'export':
      exportMenu();
      break;
    case 'doExport':
      doExport();
      break;
    case 'projection':
      projection();
      break;
    case 'openStage':
      stageWin = window.open(
        location.href.split('#')[0] + '#stage',
        'etn_stage',
        'popup,width=1100,height=750',
      );
      if (!stageWin) msg('Ventana bloqueada por el navegador');
      else sync('FULL_STATE');
      break;
    case 'resetCorners':
      project.projection.corners = copy(corners);
      sync('STAGE_FLAGS');
      projection();
      checkTutorial();
      break;
    case 'prof':
      prof = !prof;
      minis(true);
      break;
    case 'play':
      play();
      break;
    case 'prev':
      seek(frame - 1);
      break;
    case 'next':
      seek(frame + 1);
      break;
    case 'zero':
      seek(0);
      break;
    case 'loop':
      loop = !loop;
      $('[data-act=loop]').classList.toggle('on', loop);
      break;
    case 'tool':
      setTool(b);
      break;
    case 'undo':
      history(true);
      break;
    case 'historial':
      historial();
      break;
    case 'saltar':
      saltarHistoria(+b);
      break;
    case 'redo':
      history(false);
      break;
    case 'view':
      view = 'Nodos';
      tab = 'Operadores';
      bars();
      catalog();
      fitGraph();
      break;
    case 'foldSec':
      folded.has(b) ? folded.delete(b) : folded.add(b);
      catalog();
      inspect();
      break;
    case 'pixel':
      pixelView = !pixelView;
      $('#sheet').classList.toggle('pixel', pixelView);
      bars();
      dirty = true;
      render(true);
      break;
    case 'fullCanvas':
    case 'fullGraph':
      toggleFull(a === 'fullCanvas' ? 'comp' : 'graph');
      break;
    case 'fullExit':
      if (fullMode) toggleFull(fullMode);
      break;
    case 'mapParam': {
      if (!n) break;
      let sigs = nodes().filter(
          (v) => v.id !== n.id && [...def(v).outputs].includes('S'),
        ),
        numeric = Object.keys(p).filter((k) => typeof p[k] === 'number');
      if (!sigs.length || !numeric.length) {
        msg('Hace falta un operador con salida de señal y un parámetro numérico');
        break;
      }
      modal(
        'Nuevo mapeo · ' + def(n).name,
        camposFuenteParam(n) +
          camposAjustesLink() +
          `<div class="row end">${btn('close', '', 'Cancelar', 'border')}${btn('saveMap', '', 'Crear mapeo', 'primary')}</div>`,
      );
      break;
    }
    case 'editMap': {
      if (!n) break;
      let l = leerLink(n.links?.[b]);
      if (!l) {
        msg('Mapeo no encontrado');
        break;
      }
      modal(
        'Editar mapeo · ' + label(b) + ' · ' + def(n).name,
        camposFuenteParam(n, b, l.source) +
          camposAjustesLink(l) +
          `<div class="row end">${btn('close', '', 'Cancelar', 'border')}${btn('saveMap:' + b, '', 'Guardar mapeo', 'primary')}</div>`,
      );
      break;
    }
    case 'saveMap': {
      let oldKey = b || '',
        target = n,
        srcId = $('#mapSrc')?.value,
        dst = $('#mapDst')?.value,
        ajustes = leerAjustesLink();
      close();
      if (!target || !srcId || !dst || !ajustes) break;
      push();
      let prev = target.links ? copy(target.links) : null,
        ok = aplicarLink(target, dst, { source: srcId, ...ajustes });
      if (ok && oldKey && oldKey !== dst) delete target.links[oldKey];
      if (!ok) {
        if (prev) target.links = prev;
        else delete target.links;
        msg('Se rechazó el mapeo: formaría un ciclo');
      } else {
        if (!Object.keys(target.links || {}).length) delete target.links;
        msg(
          'Mapeo guardado: ' +
            def(node(srcId)).name +
            ' → ' +
            label(dst),
        );
      }
      changed();
      inspect();
      break;
    }
    case 'mapFromSignal': {
      if (!n || !def(n).outputs.includes('S')) break;
      let sourceNode = n,
        targets = nodes().filter(
          (v) =>
            v.id !== sourceNode.id &&
            Object.keys(v.params).some(
              (k) => typeof v.params[k] === 'number',
            ),
        );
      if (!targets.length) {
        msg('No hay operadores con parámetros numéricos');
        break;
      }
      modal(
        'Mapear señal · ' + def(sourceNode).name,
        `<small>Señal origen: <strong>${esc(def(sourceNode).name)}</strong></small>` +
          `<label class="field"><span>Operador destino</span><select id="mapDstNode">${targets.map((v) => `<option value="${esc(v.id)}">${esc(def(v).name)}</option>`).join('')}</select></label>` +
          '<label class="field"><span>Parámetro destino</span><select id="mapDstParam"></select></label>' +
          camposAjustesLink() +
          `<div class="row end">${btn('close', '', 'Cancelar', 'border')}${btn('addMapTo', '', 'Crear mapeo', 'primary')}</div>`,
      );
      let nodeSel = $('#mapDstNode'),
        paramSel = $('#mapDstParam'),
        fill = () => {
          let t = node(nodeSel.value);
          paramSel.innerHTML = t
            ? Object.keys(t.params)
                .filter((k) => typeof t.params[k] === 'number')
                .map((k) => `<option value="${esc(k)}">${label(k)}</option>`)
                .join('')
            : '';
        };
      nodeSel.onchange = fill;
      fill();
      break;
    }
    case 'addMapTo': {
      let src = n,
        target = node($('#mapDstNode')?.value),
        dst = $('#mapDstParam')?.value,
        ajustes = leerAjustesLink();
      close();
      if (!src || !target || !dst || !ajustes) break;
      push();
      if (aplicarLink(target, dst, { source: src.id, ...ajustes }))
        msg('Mapeo creado: ' + def(src).name + ' → ' + label(dst));
      else msg('Se rechazó el mapeo: formaría un ciclo');
      changed();
      inspect();
      break;
    }
    case 'tab':
      tab = b;
      bars();
      catalog();
      break;
    case 'rightTab':
      right = b;
      bars();
      inspect();
      checkTutorial();
      break;
    case 'left':
    case 'right':
      togglePanel(a[0]);
      break;
    case 'collapse':
      togglePanel('b');
      break;
    case 'fold':
      collapsed.has(i) ? collapsed.delete(i) : collapsed.add(i);
      catalog();
      break;
    case 'fit':
      zoom = 1;
      panX = panY = 0;
      position();
      break;
    case 'plus':
    case 'minus':
      canvasZoom(a === 'plus' ? 1.2 : 1 / 1.2);
      break;
    case 'guide':
      guide = !guide;
      bars();
      break;
    case 'rules':
      rules = !rules;
      bars();
      break;
    case 'graph':
    case 'timeline':
      if (view === 'Pila') view = 'Dividida';
      bottom = a === 'graph' ? 'Grafo nodal' : 'Línea de tiempo';
      if (bottomHeight === '40px') togglePanel('b');
      bars();
      fitGraph();
      break;
    case 'gfit':
      fitGraph();
      break;
    case 'gplus':
    case 'gminus':
      graphZoom(a === 'gplus' ? 1.15 : 1 / 1.15);
      break;
    case 'quick':
      quick();
      break;
    case 'multiEntradas':
      multiEntradas = !multiEntradas;
      bars();
      msg(
        multiEntradas
          ? 'Entradas múltiples activadas'
          : 'Cada conexión reemplaza la anterior',
      );
      break;
    case 'add':
      close();
      add(i);
      break;
    case 'sel':
      selectNode(b);
      break;
    case 'disconnect':
      push();
      project.graph.connections = edges().filter((e) => e.id !== b);
      if (wire === b) wire = null;
      refresh();
      changed();
      close();
      break;
    case 'connectInput': {
      let target = node(b),
        j = +c;
      if (!target || j < 0 || j >= def(target).inputs.length) break;
      let options = nodes().filter(
        (v) =>
          v.id !== target.id &&
          [...def(v).outputs].some((t) => fits(t, def(target).inputs[j])),
      );
      modal(
        'Conectar · ' + def(target).name + ' · entrada ' + (j + 1),
        options.length
          ? options
              .map((v) =>
                btn(
                  'connectNodes:' + v.id + ':' + target.id + ':' + j,
                  symbols[idx(v)],
                  def(v).name,
                  'border grow',
                  def(v).name,
                ),
              )
              .join('')
          : '<p>No hay orígenes compatibles.</p>',
      );
      break;
    }
    case 'connectNodes': {
      let source = node(b),
        target = node(c),
        j = +d;
      if (!source || !target) break;
      push();
      if (connect(source, target, j, null, false, true)) {
        close();
        refresh();
        changed();
      } else msg('Conexión cíclica o incompatible');
      break;
    }
    case 'copy':
      close();
      if (n) add(idx(n), null, null, n);
      break;
    case 'delete':
      close();
      removeSelected();
      break;
    case 'more':
      modal(
        def(n).name,
        btn('presets', '', 'Presets del nodo', 'border') +
          btn('copy', '', 'Duplicar nodo · Ctrl+D', 'border') +
          btn('bypass:' + n.id, '', 'Omitir · B', 'border') +
          btn('display:' + n.id, '', 'Visualizar aquí · D', 'border') +
          btn('lock:' + n.id, '', 'Bloquear · L', 'border') +
          btn('delete', '', 'Eliminar nodo', 'border'),
      );
      break;
    case 'bypass':
    case 'display':
    case 'lock': {
      close();
      let v = node(b || selected);
      if (!v) return;
      push();
      if (a === 'display') project.graph.displayNodeId = v.id;
      else {
        let k = a === 'lock' ? 'locked' : 'bypass';
        v[k] = !v[k];
      }
      catalog();
      graph();
      changed();
      break;
    }
    case 'glyph':
      selection = [i];
      overlay();
      inspect();
      break;
    case 'deselect':
      selection = [];
      box = null;
      inspect();
      overlay();
      break;
    case 'normals':
      normals = !normals;
      overlay();
      dataPanel();
      break;
    case 'heat':
      heat = !heat;
      dataPanel();
      break;
    case 'resetSignal':
      cache.get(selected).history = [];
      dirty = true;
      break;
    case 'clear':
      clearOverrides();
      break;
    case 'paramCopy':
      if (p && b in p) {
        paramClip = copy(p[b]);
        close();
        msg('Valor copiado');
      } else msg('Este parámetro no se puede copiar');
      break;
    case 'paramPaste':
      if (paramClip === undefined) msg('No hay valor copiado');
      else if (p && b in p) {
        close();
        push();
        setParam(b, copy(paramClip));
        inspect();
      }
      break;
    case 'paramReset':
      if (p && b in p) {
        let dv = defaults(idx(n))?.[b];
        close();
        if (dv !== undefined) {
          push();
          setParam(b, copy(dv));
          inspect();
        }
      }
      break;
    case 'extra':
      push();
      if (b === 'paradas') {
        if (p.paradas.length < 8) p.paradas.push('#12ceab');
      } else p.anillos.push({ ...rings[0], radio: 200 });
      inspect();
      changed();
      break;
    case 'remove':
      if (p[b].length > (b === 'paradas' ? 2 : 1)) {
        push();
        p[b].splice(+c, 1);
        inspect();
        changed();
      }
      break;
    case 'ring': {
      let r = p.anillos[i];
      modal(
        'Anillo ' + (i + 1),
        Object.entries(r)
          .map(([k, x]) => control(k, x, 9))
          .join(''),
      );
      all('#content [data-key]').forEach(
        (el) =>
          (el.oninput = () => {
            push('ring');
            r[el.dataset.key] =
              el.type === 'checkbox'
                ? el.checked
                : el.type === 'number' || el.type === 'range'
                  ? +el.value
                  : el.value;
            changed();
            inspect();
          }),
      );
      break;
    }
    case 'addkey': {
      if (!p) {
        msg('Seleccioná un nodo primero');
        break;
      }
      let k = $('#trackParam')?.value;
      if (!k || typeof p[k] !== 'number') {
        msg('El nodo no tiene parámetros numéricos');
        break;
      }
      push();
      keyframe(k);
      break;
    }
    case 'key':
      close();
      push();
      keyframe(b);
      break;
    case 'editKey':
      editorCurva(i, c);
      break;
    case 'guardarKey': {
      let t = project.timeline.tracks[i],
        k = t?.keys[c],
        v = +$('#keyval').value,
        nt = +$('#keytime').value;
      if (!k) return close();
      if (!Number.isFinite(v) || !Number.isFinite(nt))
        return msg('Tiempo o valor inválido');
      push();
      let curve = $('#keyCurve')?.value;
      if (curves.includes(curve)) t.curve = curve;
      t.keys = ponerClave(
        t.keys.filter((_, j) => j !== c),
        clamp(nt, 0, duracion()),
        v,
        duracion(),
      );
      close();
      timeline();
      changed();
      break;
    }
    case 'borrarKey': {
      let t = project.timeline.tracks[i];
      if (!t) return close();
      push();
      t.keys.splice(c, 1);
      limpiarPistasVacias();
      close();
      timeline();
      changed();
      break;
    }
    case 'delTrack':
      close();
      push();
      project.timeline.tracks.splice(i, 1);
      timeline();
      changed();
      break;
    case 'link': {
      close();
      if (!n) break;
      push();
      let prev = n.links ? copy(n.links) : null;
      if (aplicarLink(n, b, { source: c }))
        msg('Mapeo creado: ' + def(node(c)).name + ' → ' + label(b));
      else {
        if (prev) n.links = prev;
        else delete n.links;
        msg('Se rechazó el mapeo: formaría un ciclo');
      }
      changed();
      inspect();
      break;
    }
    case 'unlink':
      close();
      if (!n) break;
      push();
      if (n.links) delete n.links[b];
      if (n.links && !Object.keys(n.links).length) delete n.links;
      project.midiBindings = project.midiBindings.filter(
        (m) => m.nodeId !== n.id || m.key !== b,
      );
      changed();
      inspect();
      break;
    case 'learn':
      close();
      learn = { nodeId: selected, key: b };
      midiStart();
      break;
    case 'midi':
      midiStart();
      break;
    case 'mic':
      microphone();
      break;
    case 'import':
    case 'uploadFont':
    case 'uploadImage':
      close();
      $('#file').accept =
        a === 'import'
          ? '.json,.csv,.txt'
          : a === 'uploadFont'
            ? '.woff,.woff2,.ttf,.otf'
            : '.png,.jpg,.jpeg,.webp,.svg';
      $('#file').click();
      break;
    case 'imgMode': {
      close();
      let src = find(1) || add(1),
        image = find(3),
        v = add(11);
      v.params.modo = modes.split('|')[i];
      connect(src, v, 0);
      connect(image, v, 1);
      if (find(31)) connect(v, find(31));
      project.graph.displayNodeId = find(33)?.id || v.id;
      layout();
      refresh();
      fitGraph();
      changed();
      break;
    }
    case 'font': {
      let v = targetFont();
      if (v) {
        push();
        v.params.fuente = fonts[i];
        inspect();
        changed();
      }
      break;
    }
    case 'img': {
      let v = add(3);
      v.params.recursoId = [...images.keys()][i];
      inspect();
      changed();
      break;
    }
    case 'rmFont':
    case 'rmImage': {
      let font = a === 'rmFont',
        id = font ? fonts[i] : [...images.keys()][i];
      if (!(await confirmar('Eliminar recurso', '¿Eliminar ' + id + '?'))) break;
      if (font) {
        let f = custom.get(id);
        if (f) document.fonts.delete(f);
        fonts.splice(i, 1);
        custom.delete(id);
        metrics.clear();
        glyphBits.clear();
      } else images.delete(id);
      await store(font ? 2 : 3, 'delete', id);
      inspect();
      catalog();
      changed();
      break;
    }
    case 'palette': {
      push();
      let [, bg, fg, accent] = palettes[i],
        z = 0;
      for (let v of nodes()) {
        if (idx(v) === 31) v.params.colorFondo = '#' + bg;
        if (v.params.color) v.params.color = '#' + (z++ ? accent : fg);
      }
      inspect();
      changed();
      break;
    }
  }
}
document.addEventListener('click', (e) => {
  let el = e.target.closest('[data-act]');
  if (el) {
    sound();
    act(...el.dataset.act.split(':'));
  }
});
window.onkeydown = (e) => {
  if (stage || exporting) return;
  let k = e.key.toLowerCase(),
    ctrl = e.ctrlKey || e.metaKey;
  if (
    !dialog.open &&
    (k === 'arrowleft' || k === 'arrowright') &&
    e.target?.getAttribute?.('role') === 'tab'
  ) {
    let list = [...(e.target.closest('[role="tablist"]')?.querySelectorAll('[role="tab"]') || [])];
    let idx = list.indexOf(e.target);
    if (idx >= 0 && list.length > 1) {
      e.preventDefault();
      let next = list[(idx + (k === 'arrowright' ? 1 : -1) + list.length) % list.length];
      next.focus();
      next.click();
      return;
    }
  }
  if (k === 'f1') {
    e.preventDefault();
    dialog.open ? close() : reference();
    return;
  }
  if (dialog.open) {
    if (k === 'enter' && modalOk) {
      e.preventDefault();
      modalOk();
      return;
    }
    if (k === 'escape') {
      e.preventDefault();
      modalCancel ? modalCancel() : close();
      return;
    }
    if (
      (k === 'delete' || k === 'backspace') &&
      dialogDelete &&
      !e.target?.matches?.('input,textarea,select')
    ) {
      e.preventDefault();
      dialogDelete();
    }
    return;
  }
  if (e.target?.matches?.('input,textarea,select') && !ctrl) return;
  let action;
  if (ctrl && (k === 'c' || k === 'v')) {
    if (e.target?.matches?.('input,textarea,select')) return;
    e.preventDefault();
    k === 'c' ? copiarSeleccion() : pegar();
    return;
  }
  if (ctrl)
    action = {
      z: e.shiftKey ? 'redo' : 'undo',
      y: 'redo',
      d: 'copy',
      s: 'save',
      e: 'export',
    }[k];
  else if (e.altKey && +k) {
    store(0, 'get', pref('slot' + k)).then((p) => {
      if (!p) return msg('Ranura sin composición asignada');
      if (!validProject(p)) return msg('Ranura con datos inválidos');
      load(p);
    });
    e.preventDefault();
    return;
  } else if (e.shiftKey && ['b', 'f', 'i'].includes(k)) {
    let prop = { b: 'blackout', f: 'freeze', i: 'invert' }[k];
    project.projection[prop] = !project.projection[prop];
    sync('STAGE_FLAGS');
    msg(
      { b: 'Apagón', f: 'Congelación', i: 'Inversión' }[k] +
        (project.projection[prop] ? ' activado' : ' desactivado'),
    );
    return;
  } else if (e.shiftKey && e.code === 'Digit1') action = 'fit';
  else if (e.shiftKey && k === 'a') action = 'quick';
  else if (k === ' ') {
    if (e.target.closest('button')) return;
    e.preventDefault();
    if (!space) {
      space = true;
      panMoved = false;
      if (e.shiftKey) {
        seek(0);
        play(true);
        panMoved = true;
      }
    }
    return;
  } else if (k === 'tab' && !e.shiftKey) {
    if (document.body.classList.contains('clean')) {
      e.preventDefault();
      document.body.classList.remove('clean');
      position();
    } else if (
      document.activeElement !== document.body &&
      !e.target.closest('button,[tabindex]')
    ) {
      e.preventDefault();
      document.body.classList.add('clean');
      sheet.focus();
      position();
    }
    return;
  } else if (k === 'escape') {
    if (fullMode) {
      toggleFull(fullMode);
      return;
    }
    let f = document.activeElement;
    selection = [];
    graphSel.clear();
    wire = null;
    box = null;
    setTool('V');
    graph();
    inspect();
    refocus(f);
    $('nav').classList.remove('open');
    $('aside').classList.remove('open');
    return;
  } else if (
    selection.length &&
    k.length === 1 &&
    !'mvptfhbldg,.'.includes(k)
  ) {
    setParam('char', e.key);
    inspect();
    return;
  } else if (k === 'm') {
    muted = !muted;
    audioUpdate();
    return;
  } else if ('vptfh'.includes(k) && k.length === 1) {
    setTool(k.toUpperCase());
    return;
  } else
    action = {
      '.': 'next',
      ',': 'prev',
      g: 'guide',
      b: 'bypass',
      d: 'display',
      l: 'lock',
      delete: 'delete',
      backspace: 'delete',
    }[k];
  if (action) {
    e.preventDefault();
    act(action);
  }
};
window.onkeyup = (e) => {
  if (e.code === 'Space' && space) {
    space = false;
    if (!panMoved) play();
  }
};
let lastFrame = now(),
  actualFPS = 60,
  accum = 0,
  lastForce = 0,
  warmed = false;
function tick(ts) {
  requestAnimationFrame(tick);
  if (dialog.open) return;
  if (exporting || (stage && project.projection.freeze)) return;
  let elapsed = ts - lastFrame;
  lastFrame = ts;
  if (!playing && !dirty) return;
  let step = 1000 / project.canvas.fps;
  if (playing) {
    accum += Math.max(0, Math.min(250, elapsed));
    if (accum < step - 0.15 && !dirty) return;
    let frames = Math.max(0, floor((accum + 0.15) / step));
    accum -= frames * step;
    frame += frames;
    let end = round(project.canvas.loopDuration * project.canvas.fps);
    if (frame >= end)
      if (loop) frame %= end;
      else {
        frame = end;
        play(false);
      }
    if (ts > lastForce)
      actualFPS = lerp(actualFPS, 1000 / (ts - lastForce), 0.08);
    lastForce = ts;
  }
  try {
    render(dirty);
    if (!playing && !warmed) {
      // segundo pase en reposo: mide el coste real sin la textura de arranque
      warmed = true;
      render(false);
    }
    if (tutorial) checkTutorial();
  } catch (err) {
    dirty = false;
    playing = false;
    msg('Error de evaluación: ' + err.message);
    console.error(err);
  }
}
function fontLoad() {
  for (let f of fonts.slice(0, 14)) {
    if (f === 'Georgia') continue;
    document.fonts
      .load(`500 18px "${f}"`)
      .then(() => {
        metrics.clear();
        glyphBits.clear();
        dirty = true;
      })
      .catch(() => {});
  }
}
window.__ETN_DIAG__ = {
  runSmokeTests() {
    let references = [];
    for (let i = 0; i < 5; i++)
      references.push(
        isolated(example(i), () => {
          run(true);
          return {
            glyphCount: finalG.count,
            ok:
              finalG.count > 0 &&
              ['x', 'y', 'rot', 'size'].every((k) =>
                finalG[k].subarray(0, finalG.count).every(Number.isFinite),
              ) &&
              [...cache.values()].every((c) => !c.error),
          };
        }),
      );
    let formulas = examplesExpr.map((s) => {
      try {
        return typeof compile(s) === 'function';
      } catch {
        return false;
      }
    });
    return {
      operators: registry.length,
      docs: descriptions.length,
      tutorials: labSteps.length,
      examples: titles.length,
      formulas,
      references,
      ok:
        registry.length === 36 &&
        descriptions.length === 36 &&
        labSteps.length === 36 &&
        titles.length === 18 &&
        formulas.every(Boolean) &&
        references.every((r) => r.ok),
    };
  },
  profile(glyphCount = 3000) {
    return isolated(example(17), () => {
      let p = find(1).params;
      p.texto = 'TIPOGRAFÍA'.repeat(5);
      p.columnas = 50;
      p.filas = Math.ceil(glyphCount / 50);
      p.tamaño = 17;
      p.interlineado = 21;
      run(true);
      let out = [];
      for (let n of nodes()) {
        let c = cache.get(n.id);
        out.push({
          nombre: names[idx(n)],
          ms: round(c?.avg ?? 0),
          glifos: c?.count ?? 0,
        });
      }
      return out.sort((a, b) => b.ms - a.ms).slice(0, 8);
    });
  },
  benchmark(glyphCount = 3000, frames = 60) {
    return isolated(example(17), () => {
      let p = find(1).params;
      p.texto = 'TIPOGRAFÍA'.repeat(5);
      p.columnas = 50;
      p.filas = Math.ceil(glyphCount / 50);
      p.tamaño = 17;
      p.interlineado = 21;
      let times = [];
      for (frame = 0; frame < frames; frame++) {
        let a = now();
        run(frame === 0);
        times.push(now() - a);
      }
      times.sort((a, b) => a - b);
      let avgMs = times.reduce((a, b) => a + b, 0) / frames;
      return {
        avgMs,
        p95Ms: times[floor(frames * 0.95)],
        estimatedFps: 1000 / avgMs,
      };
    });
  },
  async verifyAudioNoOscillators() {
    await audioReady;
    return {
      source: 'AudioBufferSourceNode',
      keys: Object.keys(sounds).length,
      decoded: !!sample?.length,
    };
  },
  async exportAllFormatsCheck() {
    let a = new Gif(16, 16, 12, 64),
      c = canvas(16, 16);
    a.frame(c);
    a.frame(c);
    let gif = a.blob();
    return {
      SVG: svg().startsWith('<svg'),
      CSV: csv().startsWith('index,char,wordId,lineId'),
      JSON: !!JSON.parse(JSON.stringify(project)).graph,
      GIF:
        (await gif.slice(0, 6).text()) === 'GIF89a' &&
        new Uint8Array(await gif.slice(-1).arrayBuffer())[0] === 59,
    };
  },
};
window.grafo = {
  listar() {
    return nodes().map((v) => ({
      id: v.id,
      tipo: v.type,
      nombre: def(v)?.name,
      x: v.x,
      y: v.y,
    }));
  },
  crear(nombre, params = {}) {
    let i = types.indexOf(nombre);
    if (i < 0) return msg('Tipo desconocido: ' + nombre);
    let v = make(i, params);
    v.x = 60 + nodes().length * 12;
    v.y = 60;
    selected = v.id;
    selection = [];
    refresh();
    changed();
    return v.id;
  },
  conectar(de, a, entrada = 0, tipo = null, multiple = true) {
    let x = node(de),
      y = node(a);
    if (!x || !y) return msg('Nodo inexistente');
    return connect(x, y, +entrada, tipo, false, multiple)
      ? 'conectado'
      : 'tipos incompatibles';
  },
  borrar(id) {
    selected = id;
    selection = [];
    removeSelected();
    return 'borrado';
  },
  seleccionar(id) {
    if (!node(id)) return msg('Nodo inexistente');
    selected = id;
    selection = [];
    refresh();
  },
  params(id) {
    return node(id)?.params;
  },
  proyecto() {
    return copy(project);
  },
};
project = ((p) => (p && validProject(p) ? p : example(0)))(restoreMirror());
if (stage) {
  document.body.replaceChildren(sheet);
  document.body.style.background = '#000';
  document.body.ondblclick = () =>
    document.documentElement.requestFullscreen?.();
  document.body.onmousemove = () => {
    document.body.style.cursor = 'auto';
    clearTimeout(stageTimer);
    stageTimer = setTimeout(() => (document.body.style.cursor = 'none'), 2000);
  };
  window.onresize = stageStyle;
} else {
  try {
    load(project);
  } catch {
    project = example(0);
    load(project);
  }
  new ResizeObserver(position).observe(main);
  window.onresize = () => {
    position();
    fitGraph();
  };
}
document.addEventListener('fullscreenchange', () => {
  if (document.fullscreenElement || !fullMode) return;
  document.body.classList.remove('full-comp', 'full-graph');
  fullMode = null;
  fitGraph();
  position();
  bars();
  dirty = true;
});
if (pref('theme') === 'light') document.documentElement.classList.add('light');
channelInit();
fontLoad();
if ('serviceWorker' in navigator)
  navigator.serviceWorker
    .register('./pwa/sw.js', { scope: '/' })
    .catch(() => {});
for (let i of [2, 3])
  store(i)
    .then((list) => Promise.all(list.map((r) => register(r, i))))
    .catch(() => {});
requestAnimationFrame(tick);
