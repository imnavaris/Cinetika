import { session } from '../session.js';
import { find } from './graph.js';
import { canvas, ctx, floor, hypot } from '../ui/base.js';
import { rng, hash } from '../ruido.js';
import { T } from '../primitivas.js';
import { GlyphSet } from './glyphs.js';
import { drawGlyphs } from './raster.js';
import { PathSet, Field2D } from '../geometria.js';
import { trace } from './generate.js';

const tiles = new Map();

function paper(q, p, W, H, t) {
  if (!q) return;
  if (session.transparent || find(33)?.params.transparente) return;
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
      if (a) {
        if (
          k === 'Cuadrícula' ||
          k === 'Líneas CRT' ||
          k === 'Fósforo verde' ||
          k === 'Trama halftone' ||
          k === 'Halftone grueso' ||
          k === 'Moiré fino' ||
          k === 'Risografía'
        ) {
          if (k === 'Líneas CRT' || k === 'Fósforo verde') {
            for (let i = 0; i < 256; i += 3) {
              a.fillStyle =
                k === 'Fósforo verde'
                  ? 'rgba(0, 32, 12, 0.72)'
                  : 'rgba(0, 0, 0, 0.58)';
              a.fillRect(0, i, 256, 1.5);
            }
            for (let x = 0; x < 256; x += 6) {
              a.fillStyle =
                k === 'Fósforo verde'
                  ? 'rgba(32, 255, 110, 0.08)'
                  : 'rgba(255, 70, 70, 0.06)';
              a.fillRect(x, 0, 1, 256);
              a.fillStyle =
                k === 'Fósforo verde'
                  ? 'rgba(0, 180, 60, 0.05)'
                  : 'rgba(70, 255, 110, 0.05)';
              a.fillRect(x + 2, 0, 1, 256);
              a.fillStyle =
                k === 'Fósforo verde'
                  ? 'rgba(0, 90, 30, 0.05)'
                  : 'rgba(70, 120, 255, 0.06)';
              a.fillRect(x + 4, 0, 1, 256);
            }
          } else if (k === 'Trama halftone' || k === 'Halftone grueso') {
            let step = k === 'Halftone grueso' ? 18 : 8,
              rad = k === 'Halftone grueso' ? 5 : 2;
            for (let i = 0; i < 256; i += step) {
              for (let j = 0; j < 256; j += step) {
                a.beginPath();
                a.arc(i + ((j / step) % 2) * (step / 2), j, rad, 0, T);
                a.fill();
              }
            }
          } else if (k === 'Moiré fino') {
            a.strokeStyle = 'rgba(0,0,0,0.45)';
            a.lineWidth = 1;
            for (let i = -256; i < 512; i += 6) {
              a.beginPath();
              a.moveTo(i, 0);
              a.lineTo(i + 256, 256);
              a.stroke();
              a.beginPath();
              a.moveTo(i + 1, 0);
              a.lineTo(i + 140, 256);
              a.stroke();
            }
          } else if (k === 'Risografía') {
            for (let i = 0; i < 256; i += 8) {
              for (let j = 0; j < 256; j += 8) {
                a.fillStyle = 'rgba(0, 75, 220, 0.35)';
                a.fillRect(i, j, 3, 3);
                a.fillStyle = 'rgba(255, 55, 95, 0.3)';
                a.fillRect((i + 3) % 256, (j + 2) % 256, 2, 2);
              }
            }
          } else {
            for (let i = 0; i < 256; i += 16) {
              a.fillRect(0, i, 256, 1);
              a.fillRect(i, 0, 1, 256);
            }
          }
        } else {
          // una pasada por píxel sobre ImageData evita 65k llamadas a fillRect
          let im = a.createImageData(256, 256),
            d = im.data;
          for (let i = 0; i < 65536; i++) {
            let j = i * 4,
              r = rand();
            if (k === 'Cianotipo') {
              d[j] = r > 0.72 ? 215 : 18;
              d[j + 1] = r > 0.72 ? 235 : 64;
              d[j + 2] = r > 0.72 ? 255 : 140;
              d[j + 3] = 45 + r * 120;
            } else if (k === 'Diario viejo') {
              d[j] = r > 0.45 ? 196 : 112;
              d[j + 1] = r > 0.45 ? 174 : 84;
              d[j + 2] = r > 0.45 ? 132 : 52;
              d[j + 3] = r * 200;
            } else if (k === 'Papel kraft') {
              d[j] = 138 + r * 42;
              d[j + 1] = 104 + r * 30;
              d[j + 2] = 68 + r * 20;
              d[j + 3] = 60 + r * 150;
            } else if (r > 0.5) {
              d[j] = d[j + 1] = d[j + 2] = 255;
              d[j + 3] = r * 255;
            } else if (k === 'Papel prensa') {
              d[j] = 117;
              d[j + 1] = 76;
              d[j + 2] = 44;
              d[j + 3] = r * 255;
            } else {
              d[j + 3] = r * 255;
            }
          }
          a.putImageData(im, 0, 0);
          if (
            k === 'Papel algodón' ||
            k === 'Papel kraft' ||
            k === 'Cianotipo'
          ) {
            a.fillStyle =
              k === 'Cianotipo'
                ? 'rgba(220,240,255,0.45)'
                : k === 'Papel kraft'
                  ? 'rgba(92,64,34,0.4)'
                  : 'rgba(255,255,255,0.35)';
            for (let i = 0; i < 850; i++) {
              a.fillRect(rand() * 256, rand() * 256, rand() * 9 + 1, 1);
            }
          }
          if (k === 'Diario viejo') {
            for (let i = 0; i < 18; i++) {
              a.fillStyle = `rgba(98, 66, 30, ${0.08 + rand() * 0.14})`;
              a.beginPath();
              a.arc(rand() * 256, rand() * 256, 8 + rand() * 26, 0, T);
              a.fill();
            }
          }
        }
        tiles.set(k, c);
      }
    }
    if (tiles.has(k)) {
      q.save();
      q.scale(p.escalaTextura, p.escalaTextura);
      if (k === 'Grano fílmico') q.translate(-hash(floor(t * 24)) * 256, 0);
      q.fillStyle = q.createPattern(tiles.get(k), 'repeat');
      q.globalAlpha = p.opacidadTextura;
      q.fillRect(0, 0, W / p.escalaTextura + 256, H / p.escalaTextura);
      q.restore();
    }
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

function scaleGlyphSet(g, z) {
  const scaled = new GlyphSet(Math.max(16, g.count)).copyFrom(g);
  if (z !== 1) {
    for (let i = 0; i < scaled.count; i++) {
      scaled.x[i] *= z;
      scaled.y[i] *= z;
      scaled.size[i] *= z;
      scaled.strokeWidth[i] *= z;
    }
  }
  return scaled;
}

function paint(q, value, W, H, mini = false) {
  if (!q) return;
  q.imageSmoothingEnabled = true;
  if ('imageSmoothingQuality' in q) q.imageSmoothingQuality = 'high';
  const z = !mini && W > 0 && q.canvas?.width ? q.canvas.width / W : 1;
  const scaled = Math.abs(z - 1) > 1e-4;
  if (value instanceof GlyphSet)
    drawGlyphs(q, scaled ? scaleGlyphSet(value, z) : value, mini);
  else if (value instanceof PathSet) {
    if (scaled) {
      q.save();
      q.scale(z, z);
    }
    trace(q, value);
    q.strokeStyle = '#b299ff';
    q.lineWidth = mini ? 26 : 4;
    q.lineJoin = 'round';
    q.lineCap = 'round';
    q.stroke();
    if (scaled) q.restore();
  } else if (value instanceof Field2D) {
    const fw = value.width,
      fh = value.height;
    let lq;
    if (
      !value.pic ||
      !value.picData ||
      value.pic.width !== fw ||
      value.pic.height !== fh
    ) {
      value.pic = canvas(fw, fh);
      lq = ctx(value.pic);
      if (!lq) {
        value.pic = null;
        return;
      }
      value.picData = lq.createImageData(fw, fh);
      value.picDirty = true;
    }
    if (value.picDirty) {
      lq ||= ctx(value.pic);
      if (!lq) return;
      let d = value.picData;
      for (let i = 0; i < value.data.length; i++) {
        let j = 4 * i,
          v = 255 * value.data[i];
        d.data[j] = d.data[j + 1] = d.data[j + 2] = v;
        d.data[j + 3] = 255;
      }
      lq.putImageData(d, 0, 0);
      value.picDirty = false;
    }
    q.drawImage(
      value.pic,
      0,
      0,
      scaled ? q.canvas.width : W,
      scaled ? q.canvas.height : H,
    );
  } else if (value?.width)
    q.drawImage(
      value,
      0,
      0,
      scaled ? q.canvas.width : W,
      scaled ? q.canvas.height : H,
    );
}

function layer(c, W, H, k = 'buf') {
  if (c[k]?.width !== W || c[k]?.height !== H) c[k] = canvas(W, H);
  let q = ctx(c[k]);
  if (!q) {
    c[k] = null;
    return null;
  }
  q.resetTransform();
  q.globalAlpha = 1;
  q.globalCompositeOperation = 'source-over';
  q.filter = 'none';
  q.imageSmoothingEnabled = true;
  if ('imageSmoothingQuality' in q) q.imageSmoothingQuality = 'high';
  q.clearRect(0, 0, W, H);
  return q;
}

export { layer, paper, paint, scaleGlyphSet };
