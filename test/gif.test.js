import test from 'node:test';
import assert from 'node:assert';
import { Gif } from '../src/gif.js';

function fakeCanvas(w, h, data) {
  return {
    width: w,
    height: h,
    getContext: () => ({ getImageData: (x, y, ww, hh) => ({ data }) }),
  };
}
function pixels(w, h) {
  const d = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    d[i * 4] = i % 256;
    d[i * 4 + 1] = (i * 7) % 256;
    d[i * 4 + 2] = (i * 13) % 256;
    d[i * 4 + 3] = 255;
  }
  return d;
}

function lzwDecode(lzw, minCode) {
  const clear = 1 << minCode,
    eoi = clear + 1;
  let size = minCode + 1,
    avail = eoi + 1,
    prev = -1;
  const table = [];
  for (let i = 0; i < clear; i++) table[i] = [i];
  const out = [];
  let bitPos = 0;
  const read = () => {
    let v = 0;
    for (let i = 0; i < size; i++) {
      v |= ((lzw[bitPos >> 3] >> (bitPos & 7)) & 1) << i;
      bitPos++;
    }
    return v;
  };
  for (;;) {
    const c = read();
    if (c === clear) {
      size = minCode + 1;
      avail = eoi + 1;
      prev = -1;
      table.length = clear;
      continue;
    }
    if (c === eoi) break;
    let entry;
    if (c < avail) entry = table[c];
    else if (c === avail)
      entry = table[prev] ? table[prev].concat([table[prev][0]]) : null;
    else throw Error('código LZW inválido: ' + c);
    if (!entry) throw Error('kwkwk nulo');
    if (prev !== -1) {
      if (avail < 4096) {
        table[avail++] = table[prev].concat([entry[0]]);
        if (avail === 1 << size && size < 12) size++;
      }
    }
    out.push(...entry);
    prev = c;
  }
  return out;
}

const W = 16,
  H = 16,
  COLORS = 64;

test('estructura GIF header/LSD/app ext/GCE/frames/trailer', async () => {
  const data = pixels(W, H);
  const g = new Gif(W, H, 12, COLORS);
  g.frame(fakeCanvas(W, H, data));
  assert.equal(g.parts.length, 1);
  const b = g.parts[0];
  assert.equal(String.fromCharCode(...b.slice(0, 6)), 'GIF89a');
  assert.equal(b[6] | (b[7] << 8), W);
  assert.equal(b[8] | (b[9] << 8), H);
  assert.equal(String.fromCharCode(...b.slice(16, 27)), 'NETSCAPE2.0');
  assert.equal(b[32], 33);
  assert.equal(b[33], 249);
  assert.equal(b[34], 4);
  assert.equal(b[35], 4);
  assert.equal(b[40], 44);
  assert.equal(b[49], 133);
  const u = new Uint8Array(await g.blob().arrayBuffer());
  assert.equal(u[0], 71);
  assert.equal(u.at(-1), 59);
});

test('round-trip LZW con decodificador estándar', async () => {
  const data = pixels(W, H);
  const g = new Gif(W, H, 12, COLORS);
  g.frame(fakeCanvas(W, H, data));
  const b = g.parts[0];
  const bits = Math.log2(COLORS);
  assert.equal(b[50 + 3 * COLORS], bits);
  let i = 51 + 3 * COLORS,
    bytes = [];
  while (b[i] !== 0) {
    const len = b[i];
    for (let j = 1; j <= len; j++) bytes.push(b[i + j]);
    i += len + 1;
  }
  const decoded = lzwDecode(new Uint8Array(bytes), bits);
  assert.equal(decoded.length, W * H);
  assert.ok(decoded.every((v) => v >= 0 && v < COLORS));
});

test('lut respeta el orden de cajas emitido', () => {
  const cols = [
    [255, 0, 0],
    [0, 255, 0],
    [0, 0, 255],
    [255, 255, 255],
  ];
  const data = new Uint8ClampedArray(16 * 4 * 4);
  for (let i = 0; i < 16; i++) {
    const c = cols[i % 4];
    data[i * 4] = c[0];
    data[i * 4 + 1] = c[1];
    data[i * 4 + 2] = c[2];
    data[i * 4 + 3] = 255;
  }
  const g = new Gif(16, 4, 12, 64);
  g.frame(fakeCanvas(16, 4, data));
  const b = g.parts[0];
  const pal = b.slice(50, 50 + 3 * 64);
  const exact = cols.map((c) => {
    for (let j = 0; j < 64; j++)
      if (
        Math.abs(pal[j * 3] - c[0]) <= 2 &&
        Math.abs(pal[j * 3 + 1] - c[1]) <= 2 &&
        Math.abs(pal[j * 3 + 2] - c[2]) <= 2
      )
        return j;
    return -1;
  });
  const bits = 6;
  let i = 51 + 3 * 64,
    bytes = [];
  while (b[i] !== 0) {
    const len = b[i];
    for (let j = 1; j <= len; j++) bytes.push(b[i + j]);
    i += len + 1;
  }
  const decoded = lzwDecode(new Uint8Array(bytes), bits);
  decoded.forEach((v, p) => {
    const e = exact[p % 4];
    if (e >= 0) assert.equal(v, e);
    else assert.ok(v >= 0 && v < 64);
  });
});

test('reset de diccionario LZW con imagen grande', () => {
  const data = pixels(100, 100);
  const g = new Gif(100, 100, 12, COLORS);
  g.frame(fakeCanvas(100, 100, data));
  assert.equal(g.parts.length, 1);
  assert.equal(g.parts[0].at(-1), 0);
});

test('multiframe', () => {
  const data = pixels(W, H);
  const g = new Gif(W, H, 12, COLORS);
  g.frame(fakeCanvas(W, H, data));
  g.frame(fakeCanvas(W, H, data));
  assert.equal(g.parts.length, 2);
});

test('dither off por defecto y cambia la salida', () => {
  const data = pixels(W, H);
  const off = new Gif(W, H, 12, COLORS, false);
  assert.equal(off.dither, false);
  off.frame(fakeCanvas(W, H, data));
  const on = new Gif(W, H, 12, COLORS, true);
  on.frame(fakeCanvas(W, H, data));
  assert.notDeepEqual(Array.from(off.parts[0]), Array.from(on.parts[0]));
});
