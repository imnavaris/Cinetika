import { canvas, ctx } from '../ui/base.js';
import { safeMeasure } from '../medidas.js';
import { fonts } from './fonts.js';
import { clamp } from '../primitivas.js';

const hexCache = new Map(),
  fontCache = new Map(),
  glyphBits = new Map();

const supportsNumWeight = (() => {
  if (typeof document === 'undefined') return true;
  try {
    const c = canvas(24, 24),
      q = ctx(c);
    if (!q || typeof q.getImageData !== 'function') return true;
    q.font = '500 16px sans-serif';
    q.fillStyle = '#000';
    q.textAlign = 'center';
    q.textBaseline = 'middle';
    q.fillText('H', 12, 12);
    const { data } = q.getImageData(0, 0, 24, 24);
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] > 0) return true;
    }
    return false;
  } catch {
    return true;
  }
})();

let measureCtx;
function getMeasureCtx() {
  if (!measureCtx && typeof document !== 'undefined') {
    measureCtx = ctx(canvas(1, 1));
  }
  return measureCtx || null;
}

function evictLRU(map, limit) {
  if (map.size < limit) return;
  const n = Math.ceil(limit * 0.1),
    it = map.keys();
  for (let i = 0; i < n; i++) {
    const k = it.next().value;
    if (k === undefined) break;
    map.delete(k);
  }
}

function hexQ(g, i, s = '') {
  const r = Math.max(0, Math.min(255, Math.round(g[s + 'r'][i]) || 0)),
    gg = Math.max(0, Math.min(255, Math.round(g[s + 'g'][i]) || 0)),
    b = Math.max(0, Math.min(255, Math.round(g[s + 'b'][i]) || 0)),
    key = (s ? 16777216 : 0) | (r << 16) | (gg << 8) | b;
  let v = hexCache.get(key);
  if (!v) {
    evictLRU(hexCache, 4096);
    v = '#' + ((1 << 24) | (r << 16) | (gg << 8) | b).toString(16).slice(1);
    hexCache.set(key, v);
  }
  return v;
}

function fontQ(f, w, sz) {
  const k = f + '|' + w + '|' + sz;
  let v = fontCache.get(k);
  if (!v) {
    evictLRU(fontCache, 512);
    v = supportsNumWeight
      ? `${w} ${sz}px "${f}",Arial,sans-serif`
      : `${w >= 650 ? 'bold ' : ''}${sz}px "${f}",Arial,sans-serif`;
    fontCache.set(k, v);
  }
  return v;
}

// Cuantiza tamaño en pasos de 0.5 px y sobresampling 2× al escalar; expulsa el 10 % más antiguo
function glyphBit(
  char,
  fontName,
  weight,
  color,
  qSize,
  ss,
  qStroke,
  strokeColor,
  outline,
) {
  const bitSize = qSize * ss,
    key =
      char +
      '|' +
      fontName +
      '|' +
      weight +
      '|' +
      color +
      '|' +
      bitSize +
      '|' +
      qStroke +
      '|' +
      strokeColor +
      '|' +
      outline;
  let v = glyphBits.get(key);
  if (v) {
    if (glyphBits.size > 4096) {
      glyphBits.delete(key);
      glyphBits.set(key, v);
    }
    return v;
  }
  const font = fontQ(fontName, weight, bitSize),
    mq = getMeasureCtx();
  let measured = bitSize * 0.6;
  if (mq) {
    mq.font = font;
    measured = safeMeasure(mq, char, bitSize);
  }
  const pad = Math.ceil(Math.max(bitSize * 1.25, measured + 16 * ss)),
    c = canvas(pad, pad),
    q = ctx(c);
  if (!q) return null;
  evictLRU(glyphBits, 8192);
  q.textAlign = 'center';
  q.textBaseline = 'middle';
  q.font = font;
  if (!outline) {
    q.fillStyle = color;
    q.fillText(char, pad / 2, pad / 2);
  }
  if (qStroke) {
    q.lineWidth = qStroke * ss;
    q.strokeStyle = strokeColor;
    q.strokeText(char, pad / 2, pad / 2);
  }
  v = { c, pad, bitSize };
  glyphBits.set(key, v);
  return v;
}

function drawGlyphs(q, g, mini = false) {
  if (!q || !g) return;
  q.textAlign = 'center';
  q.textBaseline = 'middle';
  q.imageSmoothingEnabled = true;
  if ('imageSmoothingQuality' in q) q.imageSmoothingQuality = 'high';
  let last = '',
    W = q.canvas.width,
    H = q.canvas.height,
    base = q.globalAlpha;
  for (let i = 0; i < g.count; i++) {
    if (
      !g.visible[i] ||
      !g.alpha[i] ||
      g.charCodes[i] === 32 ||
      !g.scaleX[i] ||
      !g.scaleY[i]
    )
      continue;
    const x = g.x[i],
      y = g.y[i],
      sz = Math.max(0.1, g.size[i]),
      sx = g.scaleX[i],
      sy = g.scaleY[i],
      m = Math.max(sz * Math.max(Math.abs(sx), Math.abs(sy)), 40);
    if (!mini && (x < -m || x > W + m || y < -m || y > H + m)) continue;
    const rot = g.rot[i],
      cos = Math.cos(rot),
      sin = Math.sin(rot),
      kx = g.skewX[i],
      ky = g.skewY[i],
      transformA = cos * sx - sin * ky,
      transformB = sin * sx + cos * ky,
      transformC = cos * kx - sin * sy,
      transformD = sin * kx + cos * sy,
      a = g.char(i),
      fontName = fonts[g.fontIdx[i]] || fonts[0],
      weight = g.weight[i];
    if (mini) {
      const font = fontQ(fontName, weight, sz);
      if (last !== font) {
        last = font;
        q.font = font;
      }
      q.save();
      q.transform(transformA, transformB, transformC, transformD, x, y);
      q.globalAlpha = base * clamp(g.alpha[i]);
      q.fillStyle = hexQ(g, i);
      if (!g.outline[i]) q.fillText(a, 0, 0);
      if (g.strokeWidth[i]) {
        q.lineWidth = g.strokeWidth[i];
        q.strokeStyle = hexQ(g, i, 's');
        q.strokeText(a, 0, 0);
      }
      q.restore();
    } else {
      const qSize = Math.max(0.5, Math.round(sz * 2) / 2),
        ss = Math.max(Math.abs(sx), Math.abs(sy)) > 1.05 ? 2 : 1,
        sw = g.strokeWidth[i],
        qStroke = sw ? Math.round(sw * 4) / 4 : 0,
        bit = glyphBit(
          a,
          fontName,
          weight,
          hexQ(g, i),
          qSize,
          ss,
          qStroke,
          sw ? hexQ(g, i, 's') : '',
          g.outline[i],
        );
      if (!bit) continue;
      const ratio = sz / bit.bitSize,
        aS = transformA * ratio,
        bS = transformB * ratio,
        cS = transformC * ratio,
        dS = transformD * ratio;
      q.globalAlpha = base * clamp(g.alpha[i]);
      q.setTransform(
        aS,
        bS,
        cS,
        dS,
        x - ((aS + cS) * bit.pad) / 2,
        y - ((bS + dS) * bit.pad) / 2,
      );
      q.drawImage(bit.c, 0, 0);
    }
  }
  q.globalAlpha = base;
  if (!mini && typeof q.setTransform === 'function')
    q.setTransform(1, 0, 0, 1, 0, 0);
}

export { drawGlyphs, glyphBits };
