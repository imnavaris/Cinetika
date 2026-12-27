import { ctx, canvas } from '../ui/base.js';
import { safeMeasure } from '../medidas.js';
import { fonts } from './fonts.js';

const fields =
    'charCodes wordIds lineIds colIds x y baseX baseY vx vy rot scaleX scaleY skewX skewY size alpha strokeWidth r g b sr sg sb fontIdx weight visible pinned advance outline'.split(
      ' ',
    ),
  metrics = new Map(),
  CANONICAL_SIZE = 64,
  fontStr = (f, w, s) => `${w} ${s}px "${f}",Arial,sans-serif`;

let measure;
const getMeasure = () => (measure ??= ctx(canvas(1, 1)));

function evictOldest(map, maxSize) {
  if (map.size < maxSize) return;
  const evict = Math.ceil(maxSize * 0.1);
  const it = map.keys();
  for (let i = 0; i < evict; i++) {
    const k = it.next().value;
    if (k === undefined) break;
    map.delete(k);
  }
}

function width(c, p) {
  if (p.fuente === 'Space Mono') return p.tamaño * 0.6;
  const id = `${p.fuente}|${p.peso}|${c}`;
  let unit = metrics.get(id);
  if (unit === undefined) {
    evictOldest(metrics, 8192);
    const q = getMeasure();
    q.font = fontStr(p.fuente, p.peso, CANONICAL_SIZE);
    unit = safeMeasure(q, c, CANONICAL_SIZE) / CANONICAL_SIZE;
    metrics.set(id, unit);
  }
  return unit * p.tamaño;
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
  const str = typeof c === 'string' && c ? c : '#000000';
  let v = parseInt(str.startsWith('#') ? str.slice(1) : str, 16) || 0;
  g[s + 'r'][i] = v >> 16;
  g[s + 'g'][i] = v >> 8;
  g[s + 'b'][i] = v;
}

export { width, ink, GlyphSet, fields, fontStr, metrics };
