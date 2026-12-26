import { bayer, clamp } from './primitivas.js';
const { floor, round } = Math;
export class Gif {
  constructor(w, h, fps, colors = 256, dither = false) {
    this.w = w;
    this.h = h;
    this.fps = fps;
    this.colors = Math.min(256, Math.max(2, colors | 0));
    this.dither = dither;
    this.parts = [];
    this.b = [];
    this.str('GIF89a');
    this.word(w);
    this.word(h);
    this.b.push(0, 0, 112, 33, 255, 11);
    this.str('NETSCAPE2.0');
    this.b.push(3, 1, 0, 0, 0);
  }
  str(s) {
    for (let a of s) this.b.push(a.charCodeAt(0));
  }
  word(x) {
    this.b.push(x & 255, x >> 8);
  }
  frame(c) {
    let d = c.getContext('2d').getImageData(0, 0, this.w, this.h).data,
      n = d.length / 4;
    if (!n) return;
    let bits = Math.max(2, Math.round(Math.log2(this.colors))),
      transparentIndex = (1 << bits) - 1,
      pixelTransparente = 32768,
      colorLimit = Math.min(this.colors, transparentIndex),
      hist = new Uint32Array(32768),
      pixels = new Uint16Array(n),
      hasAlpha = false;
    for (let i = 0; i < n; i++) {
      let q = this.dither
          ? bayer[(i % 4) + 4 * (floor(i / this.w) % 4)] - 8
          : 0,
        j = i * 4;
      if (d[j + 3] < 128) {
        hasAlpha = true;
        pixels[i] = pixelTransparente;
        continue;
      }
      let k =
        ((clamp(d[j] + q, 0, 255) >> 3) << 10) |
        ((clamp(d[j + 1] + q, 0, 255) >> 3) << 5) |
        (clamp(d[j + 2] + q, 0, 255) >> 3);
      hist[k]++;
      pixels[i] = k;
    }
    let boxes = [Array.from(hist.keys()).filter((i) => hist[i])],
      lut = new Uint16Array(pixelTransparente + 1),
      maxColors = hasAlpha ? colorLimit : this.colors;
    while (boxes.length < maxColors) {
      boxes.sort((a, b) => b.length - a.length);
      if (!boxes.length || boxes[0].length < 2) break;
      let a = boxes.shift(),
        m = -1,
        axis = 0;
      for (let s of [0, 5, 10]) {
        let l = 31,
          r = 0;
        for (let k of a) {
          let v = (k >> s) & 31;
          l = Math.min(l, v);
          r = Math.max(r, v);
        }
        if (r - l > m) {
          m = r - l;
          axis = s;
        }
      }
      a.sort((i, j) => ((i >> axis) & 31) - ((j >> axis) & 31));
      let total = a.reduce((s, k) => s + hist[k], 0),
        j = 0;
      while (j < a.length - 1 && total > 0) total -= 2 * hist[a[j++]];
      boxes.push(a.slice(0, j), a.slice(j));
    }
    this.b.push(33, 249, 4, hasAlpha ? 5 : 4);
    this.word(round(100 / this.fps));
    this.b.push(hasAlpha ? transparentIndex : 0, 0, 44, 0, 0, 0, 0);
    this.word(this.w);
    this.word(this.h);
    this.b.push(128 | (bits - 1));
    const paletteStart = this.b.length;
    for (let j = 0; j < 1 << bits; j++) {
      let r = 0,
        g = 0,
        b = 0,
        c = 0;
      for (let k of boxes[j] || []) {
        lut[k] = j;
        let z = hist[k];
        c += z;
        r += (k >> 10) * z;
        g += ((k >> 5) & 31) * z;
        b += (k & 31) * z;
      }
      for (let x of [r, g, b]) this.b.push(round((x * 255) / (31 * c || 1)));
    }
    if (hasAlpha) lut[pixelTransparente] = transparentIndex;
    while (this.b.length - paletteStart < (1 << bits) * 3) this.b.push(0, 0, 0);
    this.b.push(bits);
    let clear = 1 << bits,
      stop = clear + 1,
      code = stop + 1,
      len = bits + 1,
      dict = new Map(),
      acc = 0,
      size = 0,
      bytes = [],
      write = (x) => {
        acc |= x << size;
        size += len;
        while (size >= 8) {
          bytes.push(acc & 255);
          acc >>>= 8;
          size -= 8;
        }
      };
    write(clear);
    let prefix = lut[pixels[0]];
    for (let i = 1; i < n; i++) {
      let v = lut[pixels[i]],
        k = prefix * 256 + v;
      if (dict.has(k)) {
        prefix = dict.get(k);
        continue;
      }
      write(prefix);
      if (code === 1 << len && len < 12) len++;
      if (code < 4096) dict.set(k, code++);
      else {
        write(clear);
        dict.clear();
        len = bits + 1;
        code = stop + 1;
      }
      prefix = v;
    }
    write(prefix);
    if (code === 1 << len && len < 12) len++;
    write(stop);
    if (size) bytes.push(acc & 255);
    for (let i = 0; i < bytes.length; i += 255)
      this.b.push(Math.min(bytes.length - i, 255), ...bytes.slice(i, i + 255));
    this.b.push(0);
    this.parts.push(new Uint8Array(this.b));
    this.b = [];
  }
  blob() {
    if (this.b.length) {
      this.parts.push(new Uint8Array(this.b));
      this.b = [];
    }
    return new Blob([...this.parts, new Uint8Array([59])], {
      type: 'image/gif',
    });
  }
}
