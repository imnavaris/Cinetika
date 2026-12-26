import { Field2D } from '../geometria.js';
import { canvas, ctx, hypot, PI, cos, sin, round } from '../ui/base.js';
import { clamp, mod, R } from '../primitivas.js';
import { width } from './glyphs.js';

const images = new Map(),
  custom = new Map();

function analyze(c, p) {
  let f = new Field2D(),
    b = canvas(256, 256),
    g = ctx(b);
  g.filter = `blur(${p.desenfoque || 0}px)`;
  g.drawImage(c, 0, 0, 256, 256);
  let d = g.getImageData(0, 0, 256, 256).data;
  for (let i = 0; i < f.data.length; i++) {
    let j = i * 4,
      v =
        ((0.2126 * d[j] + 0.7152 * d[j + 1] + 0.0722 * d[j + 2]) * d[j + 3]) /
        65025;
    f.data[i] = clamp(
      ((p.invertir ? 1 - v : v) - 0.5) * (p.contraste ?? 1) +
        0.5 +
        (p.brillo || 0),
    );
  }
  let a = f.data,
    at = (x, y) => a[clamp(y, 0, 255) * 256 + clamp(x, 0, 255)];
  f.gradX = new Float32Array(a.length);
  f.gradY = new Float32Array(a.length);
  f.edgeMap = new Float32Array(a.length);
  for (let y = 0; y < 256; y++)
    for (let x = 0; x < 256; x++) {
      const i = y * 256 + x,
        tl = at(x - 1, y - 1),
        t = at(x, y - 1),
        tr = at(x + 1, y - 1),
        l = at(x - 1, y),
        r = at(x + 1, y),
        bl = at(x - 1, y + 1),
        b = at(x, y + 1),
        br = at(x + 1, y + 1);
      f.gradX[i] = tr + 2 * r + br - tl - 2 * l - bl;
      f.gradY[i] = bl + 2 * b + br - tl - 2 * t - tr;
      f.edgeMap[i] = hypot(f.gradX[i], f.gradY[i]);
    }
  return f;
}

function trace(c, path) {
  c.beginPath();
  for (let { points: a } of path.paths) {
    c.moveTo(a[0], a[1]);
    for (let i = 2; i < a.length; i += 2) c.lineTo(a[i], a[i + 1]);
  }
}

function onPath(g, path, p) {
  if (!path?.length) return g;
  let j = 0,
    s = (path.length * p.inicioPorc) / 100;
  if (p.bucle) s = mod(s, path.length);
  let out = {};
  for (let i = 0; i < g.count; i++) {
    while (j < path.paths.length && s > path.paths[j].totalLen)
      s -= path.paths[j++].totalLen;
    if (j >= path.paths.length) {
      if (!p.bucle) {
        g.count = i;
        break;
      }
      j = 0;
      s = mod(s, path.length);
    }
    path.sampleAt(j, s, out);
    let k = Math.min(out.curvature * g.size[i], 1);
    g.x[i] = out.x + out.nx * p.offsetNormal;
    g.y[i] = out.y + out.ny * p.offsetNormal;
    g.rot[i] = (p.alinearTangente ? out.angle : 0) + (p.invertirLado ? PI : 0);
    g.scaleX[i] = g.scaleY[i] = 1 + k * p.escalaPorCurvatura;
    s +=
      (g.advance[i] + (g.advance[i + 1] || 0)) * 0.5 +
      p.espaciado +
      p.compensarCurvatura *
        Math.min(out.curvature * g.size[i] ** 2 * 0.35, g.size[i] * 0.6);
  }
  return g;
}

function generate(id, p, g, W, H, src) {
  let word = 0,
    X = W / 2,
    Y = H / 2;
  if (id === 2 || id === 9) {
    let rows = id === 9 ? p.anillos : [],
      list = p.lista?.split(',');
    if (id === 2)
      for (
        let a = p.inicioGrados, j = 0;
        a < p.finGrados && j < 720;
        a += Math.max(1, p.pasoGrados), j++
      )
        rows.push({
          ...p,
          ánguloInicio: a - 90,
          texto:
            p.formato === 'alfabético'
              ? String.fromCharCode(65 + (j % 26))
              : p.formato === 'lista'
                ? list[j % list.length]
                : p.formato === 'radianes'
                  ? (a * R).toFixed(2)
                  : String(a),
        });
    else {
      X = W * p.centroX;
      Y = H * p.centroY;
    }
    rows.forEach((row, j) => {
      let q = { ...p, ...row },
        chars = [
          ...(src?.count
            ? Array.from(src.charCodes.subarray(0, src.count), (x) =>
                String.fromCodePoint(x),
              ).join('')
            : row.texto),
        ],
        r = q.radio,
        d = q.invertirLectura ? -1 : 1,
        t = (q.ánguloInicio + (p.rotaciónGlobal || 0)) * R;
      if (id === 2) t -= chars.reduce((a, c) => a + width(c, q), 0) / r / 2;
      chars.forEach((c, i) => {
        let w = (width(c, q) / r) * d;
        t += w / 2;
        g.add(
          c,
          q,
          X + r * cos(t),
          Y + r * sin(t),
          j,
          i,
          word,
          q.orientación === 'horizontal'
            ? 0
            : q.orientación === 'radial'
              ? t
              : t + (d * PI) / 2,
        );
        t += w / 2 + (q.tracking || 0) / r;
        if (c === ' ') word++;
      });
      word++;
    });
    return g;
  }
  let text = p.mayúsculas ? p.texto.toUpperCase() : p.texto;
  if (!text) return g;
  if (id === 0 && p.repetir)
    text = Array(clamp(round(p.copias), 1, 300))
      .fill(text)
      .join(text.endsWith(' ') && p.separador === ' ' ? '' : p.separador);
  let lines = text.split('\n'),
    rows =
      id === 0
        ? lines.length
        : p.llenarLienzo
          ? Math.ceil(H / p.interlineado) + 1
          : p.filas,
    h = p.interlineado || p.tamaño * 1.25;
  for (let j = 0; j < rows && g.count < 24000; j++) {
    let a = [...lines[j % lines.length]].slice(
        0,
        id === 1 ? p.columnas : 24000,
      ),
      tracking = p.tracking || 0;
    if (p.llenarLienzo && a.length)
      a = Array.from(
        { length: Math.min(500, Math.ceil((W * 3) / p.tamaño)) },
        (_, i) => a[i % a.length],
      );
    let ws = a.map((c) => width(c, p)),
      l = ws.reduce((x, y) => x + y, 0) + tracking * (a.length - 1),
      x = p.llenarLienzo
        ? -mod(j * p.desfaseFila, Math.max(1, p.tamaño * text.length))
        : p.alineación === 'izquierda'
          ? 0
          : p.alineación === 'derecha'
            ? W - l
            : X - l / 2;
    if (p.alineación === 'justificada') {
      x = 0;
      tracking += (W - l) / Math.max(1, a.length - 1);
    }
    if (!p.llenarLienzo) x += (p.desfaseFila || 0) * j;
    for (let i = 0; i < a.length && g.count < 24000; i++) {
      let c = a[i];
      g.add(c, p, x + ws[i] / 2, Y + (j - (rows - 1) / 2) * h, j, i, word);
      x += ws[i] + tracking;
      if (/\s/.test(c)) word++;
      if (p.llenarLienzo && x > W + 20) break;
    }
    word++;
  }
  return g;
}

export { onPath, trace, generate, images, analyze, custom };
