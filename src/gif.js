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
    this.prev = null;
    this.lastGce = 0;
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
      w = this.w,
      h = this.h,
      n = w * h;
    if (!n || d.length < n * 4) return;
    let bits = Math.max(2, Math.round(Math.log2(this.colors))),
      paletteSize = 1 << bits,
      transparentIndex = paletteSize - 1,
      pixelTransparente = 32768,
      colorLimit = Math.min(this.colors, transparentIndex),
      hist = new Uint32Array(32768),
      keys = new Uint32Array(n),
      opaque = new Uint8Array(n),
      hasAlpha = false;
    for (let i = 0; i < n; i++) {
      let q = this.dither
          ? bayer[(i % w) + 4 * (floor(i / w) % 4)] - 8
          : 0,
        j = i * 4;
      if (d[j + 3] < 128) {
        hasAlpha = true;
        keys[i] = pixelTransparente;
        continue;
      }
      opaque[i] = 1;
      let k =
        ((clamp(d[j] + q, 0, 255) >> 3) << 10) |
        ((clamp(d[j + 1] + q, 0, 255) >> 3) << 5) |
        (clamp(d[j + 2] + q, 0, 255) >> 3);
      hist[k]++;
      keys[i] = k;
    }
    let prev = this.prev,
      full = !prev,
      needsClear = false,
      identical = !!prev,
      draw = prev ? new Uint8Array(n) : null,
      minX = w,
      minY = h,
      maxX = -1,
      maxY = -1;
    if (prev) {
      for (let i = 0; i < n; i++) {
        let j = i * 4,
          pa = prev[j + 3] >= 128,
          ca = opaque[i] === 1;
        if (pa && !ca) needsClear = true;
        if (pa !== ca) {
          identical = false;
        } else if (pa) {
          if (
            d[j] !== prev[j] ||
            d[j + 1] !== prev[j + 1] ||
            d[j + 2] !== prev[j + 2]
          ) {
            identical = false;
            draw[i] = 1;
          }
        }
        if (ca && (!pa || draw[i])) {
          let x = i % w,
            y = floor(i / w);
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
      if (needsClear) {
        identical = false;
        full = true;
      }
      if (identical) {
        let last = this.parts.at(-1),
          gce = this.lastGce;
        if (last) {
          let delay = Math.min(
            65535,
            (last[gce + 4] | (last[gce + 5] << 8)) +
              Math.max(1, round(100 / this.fps)),
          );
          last[gce + 4] = delay & 255;
          last[gce + 5] = delay >> 8;
        }
        return;
      }
      if (!full && maxX < 0) return;
    }
    let boxes = [Array.from(hist.keys()).filter((i) => hist[i])],
      lut = new Uint16Array(pixelTransparente + 1);
    while (boxes.length < colorLimit) {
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
    let palette = new Uint8Array(paletteSize * 3);
    for (let j = 0; j < paletteSize; j++) {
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
      palette[j * 3] = round((r * 255) / (31 * c || 1));
      palette[j * 3 + 1] = round((g * 255) / (31 * c || 1));
      palette[j * 3 + 2] = round((b * 255) / (31 * c || 1));
    }
    let useTrans = full ? hasAlpha : true,
      left = full ? 0 : minX,
      top = full ? 0 : minY,
      rw = full ? w : maxX - minX + 1,
      rh = full ? h : maxY - minY + 1,
      indices = new Uint8Array(rw * rh),
      p = 0;
    for (let y = top; y < top + rh; y++)
      for (let x = left; x < left + rw; x++) {
        let i = y * w + x;
        indices[p++] = full
          ? opaque[i]
            ? lut[keys[i]]
            : transparentIndex
          : draw[i]
            ? lut[keys[i]]
            : transparentIndex;
      }
    let disposal = full && hasAlpha ? 2 : 1,
      packed = (disposal << 2) | (useTrans ? 1 : 0),
      delay = Math.min(65535, Math.max(1, round(100 / this.fps)));
    this.lastGce = this.b.length;
    this.b.push(33, 249, 4, packed);
    this.word(delay);
    this.b.push(useTrans ? transparentIndex : 0, 0);
    this.b.push(
      44,
      left & 255,
      left >> 8,
      top & 255,
      top >> 8,
      rw & 255,
      rw >> 8,
      rh & 255,
      rh >> 8,
      128 | (bits - 1),
    );
    for (let j = 0; j < palette.length; j++) this.b.push(palette[j]);
    this.b.push(bits);
    let clear = paletteSize,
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
    let prefix = indices[0];
    for (let i = 1; i < indices.length; i++) {
      let v = indices[i],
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
    this.prev = new Uint8ClampedArray(d);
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
