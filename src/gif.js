import { bayer } from './primitivas.js';

const { round } = Math;
const IS_LE = new Uint8Array(new Uint32Array([1]).buffer)[0] === 1;

export class Gif {
  constructor(w, h, fps, colors = 256, dither = false) {
    this.w = w;
    this.h = h;
    this.fps = fps;
    this.colors = Math.min(256, Math.max(2, colors | 0));
    this.dither = dither;
    this.parts = [];
    this.prev = null;
    this.prev32 = null;
    this.lastGce = 0;

    // Buffers preasignados reutilizables entre cuadros
    this.hist = new Uint32Array(32768);
    this.active = new Uint16Array(32768);
    this.lut = new Uint16Array(32769);
    this.lzwKeys = new Int32Array(16384);
    this.lzwVals = new Uint16Array(16384);
    this.lzwEpoch = 0;
    this.bCR = new Int32Array(32);
    this.bCG = new Int32Array(32);
    this.bCB = new Int32Array(32);
    this.bWR = new Int32Array(32);
    this.bWG = new Int32Array(32);
    this.bWB = new Int32Array(32);
    this.boxStarts = new Int32Array(256);
    this.boxEnds = new Int32Array(256);
    this.keys = null;
    this.draw = null;
    this.indices = null;
    this.outBuf = new Uint8Array(Math.max(4096, w * h * 2 + 2048));
  }

  _writeHeader(buf, pos) {
    const w = this.w,
      h = this.h;
    buf[pos++] = 71;
    buf[pos++] = 73;
    buf[pos++] = 70;
    buf[pos++] = 56;
    buf[pos++] = 57;
    buf[pos++] = 97;
    buf[pos++] = w & 255;
    buf[pos++] = w >> 8;
    buf[pos++] = h & 255;
    buf[pos++] = h >> 8;
    buf[pos++] = 0;
    buf[pos++] = 0;
    buf[pos++] = 112;
    buf[pos++] = 33;
    buf[pos++] = 255;
    buf[pos++] = 11;
    const net = 'NETSCAPE2.0';
    for (let i = 0; i < 11; i++) buf[pos++] = net.charCodeAt(i);
    buf[pos++] = 3;
    buf[pos++] = 1;
    buf[pos++] = 0;
    buf[pos++] = 0;
    buf[pos++] = 0;
    return pos;
  }

  _ensureOut(needed) {
    if (needed <= this.outBuf.length) return this.outBuf;
    let cap = this.outBuf.length;
    while (cap < needed) cap *= 2;
    const next = new Uint8Array(cap);
    next.set(this.outBuf);
    this.outBuf = next;
    return next;
  }

  _diffAndScanLE(d32, w, h) {
    const p32 = this.prev32,
      hist = this.hist,
      active = this.active,
      keys = this.keys,
      draw = this.draw,
      dither = this.dither;

    let activeCount = 0,
      hasAlpha = false,
      needsClear = false,
      identical = true,
      minX = w,
      minY = h,
      maxX = -1,
      maxY = -1;

    if (dither) {
      for (let y = 0, i = 0; y < h; y++) {
        const by = (y & 3) << 2;
        for (let x = 0; x < w; x++, i++) {
          const px = d32[i],
            ppx = p32[i];
          if (px === ppx) {
            draw[i] = 0;
            continue;
          }
          const pa = ppx >>> 24 >= 128,
            ca = px >>> 24 >= 128;
          if (!ca) hasAlpha = true;
          if (pa && !ca) needsClear = true;
          if (pa !== ca) {
            identical = false;
            draw[i] = 0;
          } else if (pa && (px & 0xffffff) !== (ppx & 0xffffff)) {
            identical = false;
            draw[i] = 1;
          } else {
            draw[i] = 0;
          }
          if (ca && (!pa || draw[i])) {
            draw[i] = 1;
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
            const q = bayer[(x & 3) + by] - 8;
            let r = (px & 255) + q,
              g = ((px >>> 8) & 255) + q,
              b = ((px >>> 16) & 255) + q;
            r = r < 0 ? 0 : r > 255 ? 255 : r;
            g = g < 0 ? 0 : g > 255 ? 255 : g;
            b = b < 0 ? 0 : b > 255 ? 255 : b;
            const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
            if (hist[k] === 0) active[activeCount++] = k;
            hist[k]++;
            keys[i] = k;
          }
        }
      }
    } else {
      for (let y = 0, i = 0; y < h; y++) {
        for (let x = 0; x < w; x++, i++) {
          const px = d32[i],
            ppx = p32[i];
          if (px === ppx) {
            draw[i] = 0;
            continue;
          }
          const pa = ppx >>> 24 >= 128,
            ca = px >>> 24 >= 128;
          if (!ca) hasAlpha = true;
          if (pa && !ca) needsClear = true;
          if (pa !== ca) {
            identical = false;
            draw[i] = 0;
          } else if (pa && (px & 0xffffff) !== (ppx & 0xffffff)) {
            identical = false;
            draw[i] = 1;
          } else {
            draw[i] = 0;
          }
          if (ca && (!pa || draw[i])) {
            draw[i] = 1;
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
            const k =
              (((px >>> 3) & 31) << 10) |
              (((px >>> 11) & 31) << 5) |
              ((px >>> 19) & 31);
            if (hist[k] === 0) active[activeCount++] = k;
            hist[k]++;
            keys[i] = k;
          }
        }
      }
    }

    return {
      activeCount,
      hasAlpha,
      needsClear,
      identical,
      minX,
      minY,
      maxX,
      maxY,
    };
  }

  _diffFrameBytes(d, w, h) {
    const prev = this.prev,
      draw = this.draw;
    draw.fill(0);
    let hasAlpha = false,
      needsClear = false,
      identical = true,
      minX = w,
      minY = h,
      maxX = -1,
      maxY = -1;

    for (let y = 0, i = 0; y < h; y++) {
      for (let x = 0; x < w; x++, i++) {
        const j = i << 2,
          pa = prev[j + 3] >= 128,
          ca = d[j + 3] >= 128;
        if (!ca) hasAlpha = true;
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
          draw[i] = 1;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    return { hasAlpha, needsClear, identical, minX, minY, maxX, maxY };
  }

  _scanFull(d, w, h, n) {
    const hist = this.hist,
      active = this.active,
      keys = this.keys;
    let activeCount = 0,
      hasAlpha = false;
    if (this.dither) {
      for (let y = 0, i = 0; y < h; y++) {
        const by = (y & 3) << 2;
        for (let x = 0; x < w; x++, i++) {
          const j = i << 2;
          if (d[j + 3] < 128) {
            hasAlpha = true;
            keys[i] = 32768;
            continue;
          }
          const q = bayer[(x & 3) + by] - 8;
          let r = d[j] + q,
            g = d[j + 1] + q,
            b = d[j + 2] + q;
          r = r < 0 ? 0 : r > 255 ? 255 : r;
          g = g < 0 ? 0 : g > 255 ? 255 : g;
          b = b < 0 ? 0 : b > 255 ? 255 : b;
          const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
          if (hist[k] === 0) active[activeCount++] = k;
          hist[k]++;
          keys[i] = k;
        }
      }
    } else if (IS_LE && (d.byteOffset & 3) === 0) {
      const d32 = new Uint32Array(d.buffer, d.byteOffset, n);
      for (let i = 0; i < n; i++) {
        const px = d32[i];
        if (px >>> 24 < 128) {
          hasAlpha = true;
          keys[i] = 32768;
          continue;
        }
        const k =
          (((px >>> 3) & 31) << 10) |
          (((px >>> 11) & 31) << 5) |
          ((px >>> 19) & 31);
        if (hist[k] === 0) active[activeCount++] = k;
        hist[k]++;
        keys[i] = k;
      }
    } else {
      for (let i = 0; i < n; i++) {
        const j = i << 2;
        if (d[j + 3] < 128) {
          hasAlpha = true;
          keys[i] = 32768;
          continue;
        }
        const k =
          ((d[j] >> 3) << 10) | ((d[j + 1] >> 3) << 5) | (d[j + 2] >> 3);
        if (hist[k] === 0) active[activeCount++] = k;
        hist[k]++;
        keys[i] = k;
      }
    }
    return { activeCount, hasAlpha };
  }

  _scanCrop(d, w, minX, minY, maxX, maxY) {
    const hist = this.hist,
      active = this.active,
      keys = this.keys,
      draw = this.draw;
    let activeCount = 0;
    if (this.dither) {
      for (let y = minY; y <= maxY; y++) {
        const by = (y & 3) << 2;
        let i = y * w + minX;
        for (let x = minX; x <= maxX; x++, i++) {
          if (!draw[i]) continue;
          const j = i << 2,
            q = bayer[(x & 3) + by] - 8;
          let r = d[j] + q,
            g = d[j + 1] + q,
            b = d[j + 2] + q;
          r = r < 0 ? 0 : r > 255 ? 255 : r;
          g = g < 0 ? 0 : g > 255 ? 255 : g;
          b = b < 0 ? 0 : b > 255 ? 255 : b;
          const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
          if (hist[k] === 0) active[activeCount++] = k;
          hist[k]++;
          keys[i] = k;
        }
      }
    } else {
      for (let y = minY; y <= maxY; y++) {
        let i = y * w + minX;
        for (let x = minX; x <= maxX; x++, i++) {
          if (!draw[i]) continue;
          const j = i << 2;
          const k =
            ((d[j] >> 3) << 10) | ((d[j + 1] >> 3) << 5) | (d[j + 2] >> 3);
          if (hist[k] === 0) active[activeCount++] = k;
          hist[k]++;
          keys[i] = k;
        }
      }
    }
    return activeCount;
  }

  _quantize(activeCount, colorLimit) {
    const boxStarts = this.boxStarts,
      boxEnds = this.boxEnds,
      active = this.active,
      hist = this.hist;
    if (activeCount <= colorLimit) {
      for (let m = 0; m < activeCount; m++) {
        boxStarts[m] = m;
        boxEnds[m] = m + 1;
      }
      return activeCount;
    }
    let boxCount = 1;
    boxStarts[0] = 0;
    boxEnds[0] = activeCount;
    const bCR = this.bCR,
      bCG = this.bCG,
      bCB = this.bCB,
      bWR = this.bWR,
      bWG = this.bWG,
      bWB = this.bWB;

    while (boxCount < colorLimit) {
      let bestIdx = -1,
        bestLen = 1;
      for (let bi = 0; bi < boxCount; bi++) {
        const len = boxEnds[bi] - boxStarts[bi];
        if (len > bestLen) {
          bestLen = len;
          bestIdx = bi;
        }
      }
      if (bestIdx < 0) break;

      const start = boxStarts[bestIdx],
        end = boxEnds[bestIdx];
      bCR.fill(0);
      bCG.fill(0);
      bCB.fill(0);
      bWR.fill(0);
      bWG.fill(0);
      bWB.fill(0);

      let totalWeight = 0;
      for (let m = start; m < end; m++) {
        const k = active[m],
          wgt = hist[k],
          r = k >> 10,
          g = (k >> 5) & 31,
          b = k & 31;
        bCR[r]++;
        bCG[g]++;
        bCB[b]++;
        bWR[r] += wgt;
        bWG[g] += wgt;
        bWB[b] += wgt;
        totalWeight += wgt;
      }

      let minR = 0,
        maxR = 31,
        minG = 0,
        maxG = 31,
        minB = 0,
        maxB = 31;
      while (minR < 31 && !bCR[minR]) minR++;
      while (maxR > minR && !bCR[maxR]) maxR--;
      while (minG < 31 && !bCG[minG]) minG++;
      while (maxG > minG && !bCG[maxG]) maxG--;
      while (minB < 31 && !bCB[minB]) minB++;
      while (maxB > minB && !bCB[maxB]) maxB--;

      const dR = maxR - minR,
        dG = maxG - minG,
        dB = maxB - minB;
      let shift = 0,
        bCounts = bCB,
        bWeights = bWB;
      if (dR >= dG && dR >= dB) {
        shift = 10;
        bCounts = bCR;
        bWeights = bWR;
      } else if (dG >= dB) {
        shift = 5;
        bCounts = bCG;
        bWeights = bWG;
      }

      let accWeight = 0,
        accCount = 0,
        splitVal = 0;
      for (let v = 0; v < 32; v++) {
        if (!bCounts[v]) continue;
        if (accCount > 0 && accWeight * 2 >= totalWeight) break;
        accWeight += bWeights[v];
        accCount += bCounts[v];
        splitVal = v;
      }
      if (accCount >= end - start) {
        for (let v = splitVal; v >= 0; v--) {
          if (bCounts[v]) {
            splitVal = v - 1;
            break;
          }
        }
      }

      let lo = start,
        hi = end - 1;
      while (lo <= hi) {
        while (lo <= hi && ((active[lo] >> shift) & 31) <= splitVal) lo++;
        while (lo <= hi && ((active[hi] >> shift) & 31) > splitVal) hi--;
        if (lo < hi) {
          const tmp = active[lo];
          active[lo] = active[hi];
          active[hi] = tmp;
          lo++;
          hi--;
        }
      }
      const mid = lo > start && lo < end ? lo : start + ((end - start) >> 1);
      boxEnds[bestIdx] = mid;
      boxStarts[boxCount] = mid;
      boxEnds[boxCount] = end;
      boxCount++;
    }
    return boxCount;
  }

  _encodeLzw(out, pos, bits, paletteSize, indexLen) {
    const clear = paletteSize,
      stop = clear + 1,
      lzwKeys = this.lzwKeys,
      lzwVals = this.lzwVals,
      indices = this.indices;

    if (++this.lzwEpoch >= 2047) {
      lzwKeys.fill(0);
      this.lzwEpoch = 1;
    }
    let epochTag = this.lzwEpoch << 20,
      code = stop + 1,
      len = bits + 1,
      limit = 1 << len,
      acc = clear,
      size = len,
      subLenPos = pos++,
      subCount = 0;

    while (size >= 8) {
      out[pos++] = acc & 255;
      acc >>>= 8;
      size -= 8;
      subCount++;
    }

    let prefix = indices[0];
    for (let i = 1; i < indexLen; i++) {
      const v = indices[i],
        k = (prefix << 8) | v,
        tagged = epochTag | k;
      let slot = (Math.imul(k, -1640531527) >>> 18) & 16383,
        hk = lzwKeys[slot];
      if (hk === tagged) {
        prefix = lzwVals[slot];
        continue;
      }
      while ((hk & 0xfff00000) === epochTag) {
        slot = (slot + 1) & 16383;
        hk = lzwKeys[slot];
        if (hk === tagged) break;
      }
      if (hk === tagged) {
        prefix = lzwVals[slot];
        continue;
      }

      acc |= prefix << size;
      size += len;
      while (size >= 8) {
        out[pos++] = acc & 255;
        acc >>>= 8;
        size -= 8;
        if (++subCount === 255) {
          out[subLenPos] = 255;
          subLenPos = pos++;
          subCount = 0;
        }
      }

      if (code === limit && len < 12) {
        len++;
        limit <<= 1;
      }
      if (code < 4096) {
        lzwKeys[slot] = tagged;
        lzwVals[slot] = code++;
      } else {
        acc |= clear << size;
        size += len;
        while (size >= 8) {
          out[pos++] = acc & 255;
          acc >>>= 8;
          size -= 8;
          if (++subCount === 255) {
            out[subLenPos] = 255;
            subLenPos = pos++;
            subCount = 0;
          }
        }
        if (++this.lzwEpoch >= 2047) {
          lzwKeys.fill(0);
          this.lzwEpoch = 1;
        }
        epochTag = this.lzwEpoch << 20;
        len = bits + 1;
        limit = 1 << len;
        code = stop + 1;
      }
      prefix = v;
    }

    acc |= prefix << size;
    size += len;
    while (size >= 8) {
      out[pos++] = acc & 255;
      acc >>>= 8;
      size -= 8;
      if (++subCount === 255) {
        out[subLenPos] = 255;
        subLenPos = pos++;
        subCount = 0;
      }
    }
    if (code === limit && len < 12) len++;
    acc |= stop << size;
    size += len;
    while (size >= 8) {
      out[pos++] = acc & 255;
      acc >>>= 8;
      size -= 8;
      if (++subCount === 255) {
        out[subLenPos] = 255;
        subLenPos = pos++;
        subCount = 0;
      }
    }
    if (size) {
      out[pos++] = acc & 255;
      if (++subCount === 255) {
        out[subLenPos] = 255;
        subLenPos = pos++;
        subCount = 0;
      }
    }
    if (subCount > 0) out[subLenPos] = subCount;
    else pos = subLenPos;
    out[pos++] = 0;
    return pos;
  }

  frame(c) {
    const d = c.getContext('2d').getImageData(0, 0, this.w, this.h).data,
      w = this.w,
      h = this.h,
      n = w * h;
    if (!n || d.length < n * 4) return;

    if (!this.keys || this.keys.length < n) {
      this.keys = new Uint16Array(n);
      this.draw = new Uint8Array(n);
      this.indices = new Uint8Array(n);
    }

    const bits = Math.max(2, round(Math.log2(this.colors))),
      paletteSize = 1 << bits,
      transparentIndex = paletteSize - 1,
      colorLimit = Math.min(this.colors, transparentIndex),
      aligned = (d.byteOffset & 3) === 0;

    let full = !this.prev,
      hasAlpha = false,
      activeCount = 0,
      minX = 0,
      minY = 0,
      maxX = w - 1,
      maxY = h - 1,
      scanned = false;

    if (this.prev) {
      if (IS_LE && aligned && this.prev32) {
        const d32 = new Uint32Array(d.buffer, d.byteOffset, n),
          res = this._diffAndScanLE(d32, w, h);
        hasAlpha = res.hasAlpha;
        activeCount = res.activeCount;
        if (res.needsClear) {
          for (let m = 0; m < activeCount; m++) this.hist[this.active[m]] = 0;
          full = true;
        } else if (res.identical) {
          const last = this.parts.at(-1),
            gce = this.lastGce;
          if (last) {
            const delay = Math.min(
              65535,
              (last[gce + 4] | (last[gce + 5] << 8)) +
                Math.max(1, round(100 / this.fps)),
            );
            last[gce + 4] = delay & 255;
            last[gce + 5] = delay >> 8;
          }
          return;
        } else if (res.maxX < 0) {
          return;
        } else {
          minX = res.minX;
          minY = res.minY;
          maxX = res.maxX;
          maxY = res.maxY;
          scanned = true;
        }
      } else {
        const diff = this._diffFrameBytes(d, w, h);
        hasAlpha = diff.hasAlpha;
        if (diff.needsClear) {
          full = true;
        } else if (diff.identical) {
          const last = this.parts.at(-1),
            gce = this.lastGce;
          if (last) {
            const delay = Math.min(
              65535,
              (last[gce + 4] | (last[gce + 5] << 8)) +
                Math.max(1, round(100 / this.fps)),
            );
            last[gce + 4] = delay & 255;
            last[gce + 5] = delay >> 8;
          }
          return;
        } else if (diff.maxX < 0) {
          return;
        } else {
          minX = diff.minX;
          minY = diff.minY;
          maxX = diff.maxX;
          maxY = diff.maxY;
        }
      }
    }

    if (!scanned) {
      if (full) {
        const scan = this._scanFull(d, w, h, n);
        activeCount = scan.activeCount;
        hasAlpha = scan.hasAlpha;
      } else {
        activeCount = this._scanCrop(d, w, minX, minY, maxX, maxY);
      }
    }

    const boxCount = this._quantize(activeCount, colorLimit);

    const lut = this.lut,
      hist = this.hist,
      active = this.active,
      boxStarts = this.boxStarts,
      boxEnds = this.boxEnds,
      useTrans = full ? hasAlpha : true,
      left = full ? 0 : minX,
      top = full ? 0 : minY,
      rw = full ? w : maxX - minX + 1,
      rh = full ? h : maxY - minY + 1,
      indexLen = rw * rh,
      indices = this.indices;

    const prefixLen = this.parts.length === 0 ? 32 : 0,
      headerBytes = prefixLen + 18 + paletteSize * 3 + 1,
      maxLzwBytes = indexLen * 2 + 1024 + Math.ceil(indexLen / 128);
    const out = this._ensureOut(headerBytes + maxLzwBytes);
    let pos = 0;

    if (prefixLen) pos = this._writeHeader(out, pos);

    const disposal = full && hasAlpha ? 2 : 1,
      packed = (disposal << 2) | (useTrans ? 1 : 0),
      delay = Math.min(65535, Math.max(1, round(100 / this.fps)));
    this.lastGce = pos;
    out[pos++] = 33;
    out[pos++] = 249;
    out[pos++] = 4;
    out[pos++] = packed;
    out[pos++] = delay & 255;
    out[pos++] = delay >> 8;
    out[pos++] = useTrans ? transparentIndex : 0;
    out[pos++] = 0;
    out[pos++] = 44;
    out[pos++] = left & 255;
    out[pos++] = left >> 8;
    out[pos++] = top & 255;
    out[pos++] = top >> 8;
    out[pos++] = rw & 255;
    out[pos++] = rw >> 8;
    out[pos++] = rh & 255;
    out[pos++] = rh >> 8;
    out[pos++] = 128 | (bits - 1);

    for (let j = 0; j < paletteSize; j++) {
      let r = 0,
        g = 0,
        b = 0,
        cnt = 0;
      if (j < boxCount) {
        const s = boxStarts[j],
          e = boxEnds[j];
        for (let m = s; m < e; m++) {
          const k = active[m],
            z = hist[k];
          lut[k] = j;
          hist[k] = 0;
          cnt += z;
          r += (k >> 10) * z;
          g += ((k >> 5) & 31) * z;
          b += (k & 31) * z;
        }
      }
      const denom = 31 * cnt || 1;
      out[pos++] = round((r * 255) / denom);
      out[pos++] = round((g * 255) / denom);
      out[pos++] = round((b * 255) / denom);
    }
    for (let m = 0; m < activeCount; m++) hist[active[m]] = 0;

    const keys = this.keys,
      draw = this.draw;
    if (full) {
      if (hasAlpha) {
        for (let i = 0; i < n; i++) {
          const k = keys[i];
          indices[i] = k === 32768 ? transparentIndex : lut[k];
        }
      } else {
        for (let i = 0; i < n; i++) indices[i] = lut[keys[i]];
      }
    } else {
      let p = 0;
      for (let y = top; y < top + rh; y++) {
        let i = y * w + left;
        for (let x = 0; x < rw; x++, i++)
          indices[p++] = draw[i] ? lut[keys[i]] : transparentIndex;
      }
    }

    out[pos++] = bits;
    pos = this._encodeLzw(out, pos, bits, paletteSize, indexLen);

    this.parts.push(out.slice(0, pos));
    if (!this.prev || this.prev.length < d.length) {
      this.prev = new Uint8ClampedArray(d);
      this.prev32 =
        (this.prev.byteOffset & 3) === 0
          ? new Uint32Array(this.prev.buffer, this.prev.byteOffset, n)
          : null;
    } else if (aligned && this.prev32) {
      this.prev32.set(new Uint32Array(d.buffer, d.byteOffset, n));
    } else {
      this.prev.set(d);
    }
  }

  blob() {
    if (this.parts.length === 0) {
      const hdr = new Uint8Array(32);
      this._writeHeader(hdr, 0);
      return new Blob([hdr, new Uint8Array([59])], { type: 'image/gif' });
    }
    return new Blob([...this.parts, new Uint8Array([59])], {
      type: 'image/gif',
    });
  }
}
