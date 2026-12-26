import { idx, def, schemas } from '../grafos.js';
import { GlyphSet } from './glyphs.js';
import { Field2D, geometry, contours, PathSet, wave } from '../geometria.js';
import { generate, images, analyze, trace, onPath } from './generate.js';
import { layer, paper, paint } from './layers.js';
import { PI, abs, round, cos, sin, floor } from '../ui/base.js';
import { T, lerp, clamp, R, bayer } from '../primitivas.js';
import { field } from './fields.js';
import { session } from '../session.js';
import { ops } from '../expresiones.js';
import { fft } from '../media/audio.js';
import { modify } from './modifiers.js';
import { blend } from './fonts.js';

function evaluate(n, c, p, A, t, W, H) {
  let id = idx(n),
    [a, b, d] = A,
    src = a instanceof GlyphSet ? a : null,
    f = b instanceof Field2D ? b : d instanceof Field2D ? d : null;
  if (n.bypass) return { [def(n).outputs[0] || 'I']: a };
  if ([0, 1, 2, 9].includes(id))
    return {
      G: generate(id, p, (c.pool ??= new GlyphSet()).clear(), W, H, src),
    };
  if (id === 3) {
    let q = layer(c, W, H),
      img = images.get(p.recursoId);
    q.translate(W / 2, H / 2);
    q.scale(p.escala, p.escala);
    if (img) {
      let z = (p.ajuste === 'cubrir' ? Math.max : Math.min)(
          W / img.width,
          H / img.height,
        ),
        w = p.ajuste === 'estirar' ? W : img.width * z,
        h = p.ajuste === 'estirar' ? H : img.height * z;
      q.drawImage(img, -w / 2, -h / 2, w, h);
    } else {
      q.fillStyle = 'white';
      if (p.recursoId === 'Rombo') {
        q.rotate(PI / 4);
        q.fillRect(-W * 0.28, -W * 0.28, W * 0.56, W * 0.56);
      } else {
        q.arc(0, 0, W * 0.4, 0, T);
        q.fill();
      }
    }
    return { I: q.canvas, F: analyze(q.canvas, p) };
  }
  if (id === 4) return { F: field(p, t + (a || 0), c.F || new Field2D()) };
  if (id >= 5 && id <= 7) {
    let P = geometry(id, p, W, H);
    if (id === 5) {
      let q = layer(c, 256, 256);
      q.scale(256 / W, 256 / H);
      trace(q, P);
      q.fillStyle = 'white';
      q.fill();
      return { P, F: analyze(q.canvas, {}) };
    }
    return { P };
  }
  if (id === 10) return { P: a ? contours(a, p, W, H) : new PathSet() };
  if (id === 24) {
    let F = c.F || new Field2D();
    for (let i = 0; i < F.data.length; i++) {
      let x = a?.data[i] ?? 0,
        y = b?.data[i] ?? 0,
        z = [
          x + y,
          x - y,
          x * y,
          Math.min(x, y),
          Math.max(x, y),
          abs(x - y),
          1 - (1 - x) * (1 - y),
          1 - x,
          lerp(x, y, p.peso),
        ][schemas[id].operación.split('|').indexOf(p.operación)];
      F.data[i] = p.recortar01 ? clamp(z) : z;
    }
    F.sdf = null;
    F.picDirty = true;
    return { F };
  }
  if (id >= 27 && id <= 29) {
    let v = 0;
    if (id === 27) {
      let div = p.división.split('/').map(Number);
      v =
        p.offset +
        p.amplitud *
          wave(
            T *
              (p.fase +
                t *
                  (p.modoFrecuencia === 'Hz'
                    ? p.frecuencia
                    : ((session.project.canvas.bpm / 240) * (div[1] || 1)) /
                      div[0])),
            p.forma,
          );
    } else if (id === 28) {
      let x = a ?? 0,
        y = b ?? 0;
      v =
        (ops[p.operador]?.(x, y) ??
        { AND: x && y, OR: x || y, XOR: !!x !== !!y, NOT: !x }[p.operador])
          ? p.salidaVerdadera
          : p.salidaFalsa;
    } else {
      v =
        p.fuente === 'Cursor X'
          ? session.mouse.x / W
          : p.fuente === 'Cursor Y'
            ? session.mouse.y / H
            : p.fuente === 'Velocidad cursor'
              ? session.mouse.v
              : p.fuente === 'Web MIDI CC'
                ? session.cc[p.canalCC] || 0
                : fft(p.fuente);
      v = lerp(p.rangoMin, p.rangoMax, clamp(v * p.ganancia));
    }
    v = lerp(v, c.S ?? v, p.suavizado || 0);
    (c.history ??= []).push(v);
    if (c.history.length > 300) c.history.shift();
    return { S: v };
  }
  if (def(n).outputs === 'G') {
    let g = (c.pool ??= new GlyphSet()).copyFrom(src);
    if (id === 8 && b) onPath(g, b, p);
    else if (id === 13) {
      c.cols = [];
      for (let i = 0; i < g.count; i++) c.cols[g.lineIds[i]] = g.colIds[i];
    }
    if (id !== 8)
      modify(id, p, g, src, b, f, b instanceof Field2D ? 0 : b, c, W, H, t);
    return { G: g };
  }
  if (id === 35) return {};
  if (id === 33 || id === 34)
    return a instanceof GlyphSet ? { G: a } : { I: a };
  let q = layer(c, W, H);
  if (id === 31) paper(q, p, W, H, t);
  if (id === 32)
    q.filter = `blur(${p.desenfoqueDireccional}px) invert(${+p.invertir})`;
  if (id === 25 && c.prev && session.frame) {
    q.save();
    q.globalAlpha = p.decaimiento;
    q.translate(W / 2 + p.dx, H / 2 + p.dy);
    q.rotate(p.rotación * R);
    q.scale(p.zoom, p.zoom);
    q.drawImage(c.prev, -W / 2, -H / 2);
    q.restore();
    q.globalCompositeOperation = blend(p.modoFusión);
  }
  paint(q, a, W, H);
  if (id === 22) {
    let r = layer(c, W, H, 'other');
    paint(r, b, W, H);
    q.globalCompositeOperation = blend(p.modo);
    q.globalAlpha = p.opacidadB;
    q.drawImage(r.canvas, 0, 0);
  }
  if (id === 25) {
    let old = c.prev;
    c.prev = q.canvas;
    c.buf = old;
  }
  if (id === 32 && a) {
    if (p.resplandor) {
      q.globalCompositeOperation = 'screen';
      q.globalAlpha = p.resplandor / 2;
      q.filter = 'blur(12px)';
      q.drawImage(a, 0, 0);
    }
    if (p.aberraciónCromática || p.umbralBinario || p.ditheringBayer) {
      let img = q.getImageData(0, 0, W, H),
        v = img.data,
        xOffset = round(p.aberraciónCromática * cos(p.ángulo * R)),
        yOffset = round(p.aberraciónCromática * sin(p.ángulo * R));
      if (!session.scratch32 || session.scratch32.length < v.length)
        session.scratch32 = new Uint8ClampedArray(v.length);
      let orig = session.scratch32;
      orig.set(v);
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) {
          const i = y * W + x,
            redX = clamp(x + xOffset, 0, W - 1),
            redY = clamp(y + yOffset, 0, H - 1),
            blueX = clamp(x - xOffset, 0, W - 1),
            blueY = clamp(y - yOffset, 0, H - 1),
            redIndex = 4 * (redY * W + redX),
            blueIndex = 4 * (blueY * W + blueX);
          v[i * 4] = orig[redIndex];
          v[i * 4 + 2] = orig[blueIndex + 2];
          if (p.umbralBinario || p.ditheringBayer) {
            let z = (v[4 * i] + v[4 * i + 1] + v[4 * i + 2]) / 765;
            v[i * 4] =
              v[i * 4 + 1] =
              v[i * 4 + 2] =
                z >
                (p.ditheringBayer
                  ? bayer[(i % 4) + 4 * (floor(i / W) % 4)] / 16
                  : p.nivel)
                  ? 255
                  : 0;
          }
        }
      q.putImageData(img, 0, 0);
    }
  }
  return { I: q.canvas };
}

export { evaluate };
