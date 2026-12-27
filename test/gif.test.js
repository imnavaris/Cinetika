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
  assert.equal(b[10] & 0x80, 0);
  assert.equal(b[10], 0);
  assert.equal(b[11], 0);
  assert.equal(b[12], 112);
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

test('reset de diccionario LZW con imagen grande', () => {
  const data = pixels(100, 100);
  const g = new Gif(100, 100, 12, COLORS);
  g.frame(fakeCanvas(100, 100, data));
  assert.equal(g.parts.length, 1);
  assert.equal(g.parts[0].at(-1), 0);
});

test('mismo color de origen → mismo índice decodificado', () => {
  const data = pixels(W, H);
  const g = new Gif(W, H, 12, COLORS);
  g.frame(fakeCanvas(W, H, data));
  const b = g.parts[0];
  const bits = Math.log2(COLORS);
  let i = 51 + 3 * COLORS,
    bytes = [];
  while (b[i] !== 0) {
    const len = b[i];
    for (let j = 1; j <= len; j++) bytes.push(b[i + j]);
    i += len + 1;
  }
  const decoded = lzwDecode(new Uint8Array(bytes), bits);
  const first = new Map();
  decoded.forEach((v, p) => {
    const k = `${data[p * 4]},${data[p * 4 + 1]},${data[p * 4 + 2]}`;
    if (first.has(k)) assert.equal(v, first.get(k));
    else first.set(k, v);
  });
});

function decodeLaterPart(b, bits, colors = 1 << bits) {
  let i = 18 + colors * 3 + 1,
    bytes = [];
  while (b[i] !== 0) {
    const len = b[i];
    for (let j = 1; j <= len; j++) bytes.push(b[i + j]);
    i += len + 1;
  }
  return lzwDecode(new Uint8Array(bytes), bits);
}

test('multiframe idéntico extiende el retardo del cuadro previo', () => {
  const data = pixels(W, H);
  const g = new Gif(W, H, 12, COLORS);
  g.frame(fakeCanvas(W, H, data));
  const firstDelay = g.parts[0][36] | (g.parts[0][37] << 8);
  g.frame(fakeCanvas(W, H, data));
  assert.equal(g.parts.length, 1);
  assert.equal(g.parts[0][36] | (g.parts[0][37] << 8), firstDelay * 2);
});

test('cuadro con un píxel cambiado se recorta al área modificada', () => {
  const data = pixels(W, H),
    next = new Uint8ClampedArray(data),
    g = new Gif(W, H, 12, COLORS);
  next[(4 * W + 3) * 4] = 250;
  next[(4 * W + 3) * 4 + 1] = 10;
  next[(4 * W + 3) * 4 + 2] = 20;
  g.frame(fakeCanvas(W, H, data));
  g.frame(fakeCanvas(W, H, next));
  assert.equal(g.parts.length, 2);
  const b = g.parts[1],
    bits = Math.log2(COLORS);
  assert.equal(b[0], 33);
  assert.equal(b[3] & 1, 1);
  assert.equal((b[3] >> 2) & 7, 1);
  assert.equal(b[9] | (b[10] << 8), 3);
  assert.equal(b[11] | (b[12] << 8), 4);
  assert.equal(b[13] | (b[14] << 8), 1);
  assert.equal(b[15] | (b[16] << 8), 1);
  const decoded = decodeLaterPart(b, bits, 1 << bits);
  assert.equal(decoded.length, 1);
  assert.notEqual(decoded[0], (1 << bits) - 1);
});

test('volver transparente un píxel fuerza redibujado con limpieza', () => {
  const data = pixels(W, H),
    next = new Uint8ClampedArray(data),
    g = new Gif(W, H, 12, COLORS);
  next[3] = 0;
  g.frame(fakeCanvas(W, H, data));
  g.frame(fakeCanvas(W, H, next));
  assert.equal(g.parts.length, 2);
  const b = g.parts[1],
    bits = Math.log2(COLORS);
  assert.equal((b[3] >> 2) & 7, 2);
  assert.equal(b[3] & 1, 1);
  const decoded = decodeLaterPart(b, bits, 1 << bits);
  assert.equal(decoded.length, W * H);
  assert.equal(decoded[0], (1 << bits) - 1);
});

test('cuadro totalmente transparente no se confunde con el anterior', () => {
  const data = pixels(W, H),
    clear = new Uint8ClampedArray(W * H * 4),
    g = new Gif(W, H, 12, COLORS);
  g.frame(fakeCanvas(W, H, data));
  g.frame(fakeCanvas(W, H, clear));
  assert.equal(g.parts.length, 2);
  assert.equal((g.parts[1][3] >> 2) & 7, 2);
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
test('colors=2: LZW min code size >= 2 (spec GIF)', () => {
  const g = new Gif(W, H, 12, 2);
  g.frame(fakeCanvas(W, H, pixels(W, H)));
  const b = g.parts[0];
  assert.equal(b[50 + (1 << 2) * 3], 2);
});
test('colors=256: extremos del rango', () => {
  const g = new Gif(W, H, 12, 256);
  g.frame(fakeCanvas(W, H, pixels(W, H)));
  const b = g.parts[0];
  assert.equal(b[50 + 3 * 256], 8);
});
test('colors no potencia de 2 → bits redondeado, GIF válido', () => {
  const g = new Gif(W, H, 12, 100);
  g.frame(fakeCanvas(W, H, pixels(W, H)));
  const b = g.parts[0];
  assert.equal(g.colors, 100);
  assert.equal(b[50 + (1 << 7) * 3], 7);
});

test('GIF vacío conserva header y trailer', async () => {
  const g = new Gif(W, H, 12);
  const bytes = new Uint8Array(await g.blob().arrayBuffer());
  assert.equal(String.fromCharCode(...bytes.slice(0, 6)), 'GIF89a');
  assert.equal(bytes.at(-1), 59);
});

test('GIF marca el índice de transparencia', () => {
  const data = pixels(W, H);
  data[3] = 0;
  const g = new Gif(W, H, 12, COLORS);
  g.frame(fakeCanvas(W, H, data));
  const b = g.parts[0];
  assert.equal(b[35] & 1, 1);
  assert.equal(b[38], (1 << Math.log2(COLORS)) - 1);
});

test('GIF completamente transparente no lanza', () => {
  const data = new Uint8ClampedArray(W * H * 4);
  const g = new Gif(W, H, 12, COLORS);
  g.frame(fakeCanvas(W, H, data));
  assert.equal(g.parts.length, 1);
  assert.equal(g.parts[0][35] & 1, 1);
});

test('GIF no confunde un color opaco con el índice transparente', () => {
  const data = new Uint8ClampedArray(W * H * 4);
  for (let i = 0; i < W * H; i++) data[i * 4 + 3] = 255;
  data[0] = 0;
  data[1] = 8;
  data[2] = 248;
  data[4 + 3] = 0;
  const g = new Gif(W, H, 12, COLORS);
  g.frame(fakeCanvas(W, H, data));
  const b = g.parts[0],
    bits = Math.log2(COLORS);
  let i = 51 + 3 * COLORS,
    bytes = [];
  while (b[i] !== 0) {
    const len = b[i];
    for (let j = 1; j <= len; j++) bytes.push(b[i + j]);
    i += len + 1;
  }
  const decoded = lzwDecode(new Uint8Array(bytes), bits),
    transparent = (1 << bits) - 1;
  assert.notEqual(decoded[0], transparent);
  assert.equal(decoded[1], transparent);
});

test('múltiples cuadros animados con cambio parcial se decodifican correctamente', async () => {
  const w = 64,
    h = 48,
    bits = 6,
    colors = 1 << bits,
    g = new Gif(w, h, 24, colors, false);
  const f0 = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    f0[i * 4] = 240;
    f0[i * 4 + 1] = 240;
    f0[i * 4 + 2] = 240;
    f0[i * 4 + 3] = 255;
  }
  const f1 = new Uint8ClampedArray(f0);
  for (let y = 10; y < 20; y++) {
    for (let x = 12; x < 28; x++) {
      const idx = (y * w + x) * 4;
      f1[idx] = 20;
      f1[idx + 1] = 180;
      f1[idx + 2] = 90;
    }
  }
  g.frame(fakeCanvas(w, h, f0));
  g.frame(fakeCanvas(w, h, f1));
  g.frame(fakeCanvas(w, h, f1));
  assert.equal(g.parts.length, 2);
  const decoded = decodeLaterPart(g.parts[1], bits, colors);
  assert.equal(decoded.length, 16 * 10);
  const bytes = new Uint8Array(await g.blob().arrayBuffer());
  assert.equal(String.fromCharCode(...bytes.slice(0, 6)), 'GIF89a');
  assert.equal(bytes.at(-1), 59);
});

test('LE diff: cambio de RGB oculto en píxel transparente no escribe índice opaco/cero', () => {
  const w = 8,
    h = 8,
    bits = 4,
    colors = 1 << bits,
    transparentIndex = colors - 1;

  for (const dither of [false, true]) {
    const g = new Gif(w, h, 12, colors, dither);
    const f0 = new Uint8ClampedArray(w * h * 4);
    for (let i = 0; i < w * h; i++) {
      f0[i * 4] = 40;
      f0[i * 4 + 1] = 120;
      f0[i * 4 + 2] = 200;
      f0[i * 4 + 3] = 255;
    }
    // Píxel transparente en (1, 1) con RGB oculto inicial
    const ti = (1 * w + 1) * 4;
    f0[ti] = 10;
    f0[ti + 1] = 20;
    f0[ti + 2] = 30;
    f0[ti + 3] = 0;

    // Solo cambia RGB oculto del píxel transparente: debe considerarse idéntico
    const fSame = new Uint8ClampedArray(f0);
    fSame[ti] = 250;
    fSame[ti + 1] = 240;
    fSame[ti + 2] = 230;

    // Cambian RGB oculto de (1, 1) Y píxeles opacos en (0, 0) y (2, 2)
    const f1 = new Uint8ClampedArray(fSame);
    f1[0] = 220;
    f1[1] = 30;
    f1[2] = 30;
    const p22 = (2 * w + 2) * 4;
    f1[p22] = 30;
    f1[p22 + 1] = 220;
    f1[p22 + 2] = 30;

    g.frame(fakeCanvas(w, h, f0));
    g.frame(fakeCanvas(w, h, fSame));
    assert.equal(g.parts.length, 1);

    g.frame(fakeCanvas(w, h, f1));
    assert.equal(g.parts.length, 2);

    const decoded = decodeLaterPart(g.parts[1], bits, colors);
    assert.equal(decoded.length, 9);
    assert.equal(decoded[1 * 3 + 1], transparentIndex);
  }
});
