import { canvas, ctx } from '../ui/base.js';
import { safeMeasure } from '../medidas.js';
import { fonts } from './fonts.js';
import { clamp } from '../primitivas.js';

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
  const view = mini ? q.getTransform() : null;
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
    if (!mini && (x < -m || x > W + m || y < -m || y > H + m)) continue;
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
    if (view) {
      q.setTransform(view);
      q.transform(transformA, transformB, transformC, transformD, x, y);
    } else q.setTransform(transformA, transformB, transformC, transformD, x, y);
    q.globalAlpha = base * clamp(g.alpha[i]);
    q.fillStyle = hexQ(g, i);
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

export { drawGlyphs, glyphBits };
