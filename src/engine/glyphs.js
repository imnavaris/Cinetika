import { ctx, canvas } from '../ui/base.js';
import { safeMeasure } from '../medidas.js';
import { fonts } from './fonts.js';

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

export { width, ink, GlyphSet, fields, fontStr, metrics };
