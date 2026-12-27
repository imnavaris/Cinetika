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
          k === 'Trama halftone'
        ) {
          for (let i = 0; i < 256; i += k === 'Líneas CRT' ? 3 : 16) {
            if (k === 'Trama halftone') {
              for (let j = 0; j < 256; j += 8) {
                a.beginPath();
                a.arc(i + (j % 16), j, 2, 0, T);
                a.fill();
              }
            } else {
              a.fillRect(0, i, 256, 1);
              if (k === 'Cuadrícula') a.fillRect(i, 0, 1, 256);
            }
          }
        } else {
          // una pasada por píxel sobre ImageData evita 65k llamadas a fillRect
          let im = a.createImageData(256, 256),
            d = im.data;
          for (let i = 0; i < 65536; i++) {
            let j = i * 4;
            if (rand() > 0.5) d[j] = d[j + 1] = d[j + 2] = 255;
            else if (k === 'Papel prensa') {
              d[j] = 117;
              d[j + 1] = 76;
              d[j + 2] = 44;
            }
            d[j + 3] = rand() * 255;
          }
          a.putImageData(im, 0, 0);
          if (k === 'Papel algodón')
            for (let i = 0; i < 700; i++) {
              a.globalAlpha = 0.3;
              a.fillRect(rand() * 256, rand() * 256, rand() * 7, 1);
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
