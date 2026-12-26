import { abs, floor, hypot, atan2, round, cos, sin } from '../ui/base.js';
import { session } from '../session.js';
import { rng, hash } from '../ruido.js';
import { physics } from './physics.js';
import { onPath } from './generate.js';
import { contours, wave } from '../geometria.js';
import { defaults } from '../grafos.js';
import { fields, ink } from './glyphs.js';
import { compile } from '../expresiones.js';
import { lerp, R, clamp, T, mod } from '../primitivas.js';

function bbox(g) {
  let minX = Infinity,
    minY = Infinity,
    maxX = -Infinity,
    maxY = -Infinity;
  for (let i = 0; i < g.count; i++)
    if (g.visible[i]) {
      let w = (g.advance[i] * abs(g.scaleX[i])) / 2,
        h = (g.size[i] * abs(g.scaleY[i])) / 2;
      minX = Math.min(minX, g.x[i] - w);
      maxX = Math.max(maxX, g.x[i] + w);
      minY = Math.min(minY, g.y[i] - h);
      maxY = Math.max(maxY, g.y[i] + h);
    }
  return { minX, minY, maxX, maxY, ancho: maxX - minX, alto: maxY - minY };
}

function modify(id, p, g, src, b, f, s, c, W, H, t) {
  let X = W / 2,
    Y = H / 2,
    n = g.count,
    dt = 1 / session.project.canvas.fps,
    pr = rng(p.semilla + (p.animarSemilla ? session.frame : 0)),
    rand = () =>
      p.distribución === 'Gaussiana' ? pr() + pr() + pr() - 1.5 : pr() * 2 - 1;
  if (id === 17) {
    physics(g, p, c, f, W, H, dt, t);
    return;
  }
  if (id === 11 && p.modo === 'Solo contorno' && f) {
    onPath(
      g,
      contours(f, { ...defaults(10), umbral: p.umbral }, W, H),
      defaults(8),
    );
    return;
  }
  if (id === 21) {
    let a = p.orden === 'A sobre B' ? b : src,
      d = a === src ? b : src;
    g.clear();
    for (let h of [a, d])
      if (h) {
        let start = g.count;
        g.append(h);
        for (let i = start; i < g.count; i++)
          g.alpha[i] *= h === src ? p.opacidadA : p.opacidadB;
      }
    if (p.orden === 'Intercalado' && a && b) {
      let j = 0;
      for (let i = 0; i < Math.max(src.count, b.count); i++)
        for (let h of [src, b])
          if (i < h.count && j < g.count) {
            for (let k of fields) g[k][j] = h[k][i];
            g.alpha[j++] *= h === src ? p.opacidadA : p.opacidadB;
          }
    }
    return;
  }
  if (id === 12 && p.pivote === 'Centro de límites') {
    let r = bbox(g);
    if (Number.isFinite(r.ancho) && r.ancho > 0) {
      X = r.minX + r.ancho / 2;
      Y = r.minY + r.alto / 2;
    }
  }
  if (id === 14 || id === 15) {
    let m =
      id === 15
        ? p.copias
        : p.modo === 'Radial'
          ? p.segmentos
          : p.modo === 'Cuádruple XY'
            ? 4
            : 2;
    for (let j = 1; j < m && g.count < 24000; j++) g.append(src);
    if (id === 14) {
      X = W * p.ejeX;
      Y = H * p.ejeY;
    }
  }
  let formulas =
      id === 26
        ? Object.entries(p)
            .filter(([k, v]) => k !== v)
            .map(([k, v]) => [k, compile(v)])
        : [],
    env = {
      t,
      dt,
      frame: session.frame,
      n,
      beat: (t * session.project.canvas.bpm) / 60,
      mx: session.mouse.x / X - 1,
      my: session.mouse.y / Y - 1,
      sig: s || 0,
    },
    group,
    luma = 0,
    wrappedSdf =
      id === 11 && p.modo === 'Envolver alrededor' && f
        ? f.distance(p.umbral)
        : null;
  for (let i = 0; i < g.count; i++) {
    let x = g.x[i],
      y = g.y[i],
      a = x - X,
      d = y - Y,
      u = i / Math.max(1, n - 1),
      row = g.lineIds[i],
      col = g.colIds[i],
      word = g.wordIds[i],
      j = floor(i / n),
      r = hypot(a, d),
      theta = atan2(d, a),
      v = f?.sampleBilinear(x / W, y / H) ?? 0,
      h =
        p.granularidad === 'Palabra'
          ? word
          : p.granularidad === 'Línea'
            ? row
            : i;
    if (h !== group) {
      luma = v;
      group = h;
    }
    let angle = 0,
      sx = 1,
      sy = 1,
      dx = 0,
      dy = 0;
    switch (id) {
      case 11:
        if (p.modo === 'Densidad por luminancia') {
          g.size[i] *= lerp(p.escalaMin, p.escalaMax, luma);
          g.alpha[i] *= luma;
          g.weight[i] = round(200 + 700 * luma);
        } else if (p.modo === 'Envolver alrededor' && f) {
          let D = (x, y) =>
              (f.sampleBilinear(x / W, y / H, wrappedSdf) * W) / 256,
            k = p.margenEnvoltura - D(x, y);
          if (k > 0) {
            let l = D(x + 3, y) - D(x - 3, y),
              m = D(x, y + 3) - D(x, y - 3),
              z = hypot(l, m) || 1;
            dx = (k * l) / z;
            dy = (k * m) / z;
          }
        } else
          g.visible[i] &= +(p.modo === 'Solo fondo'
            ? luma <= p.umbral
            : luma > p.umbral);
        break;
      case 12:
        angle = p.rotación * R;
        sx = p.escalaX;
        sy = p.escalaY;
        dx = p.tx;
        dy = p.ty;
        g.skewX[i] = p.sesgoX;
        g.skewY[i] = p.sesgoY;
        if (p.pivote === 'Por carácter') {
          g.rot[i] += angle;
          angle = 0;
          g.scaleX[i] *= sx;
          g.scaleY[i] *= sy;
          sx = sy = 1;
        }
        break;
      case 13: {
        let q = wave(
            { i, row, col, r, theta }[p.variableEje] * p.frecuencia +
              p.fase +
              t * p.velocidad,
            p.forma,
          ),
          z = q * p.amplitud;
        switch (p.objetivo) {
          case 'Posición X':
            dx = z;
            break;
          case 'Posición Y':
            dy = z;
            break;
          case 'Tracking por fila': {
            let m = c.cols?.[row] ?? 0;
            dx = (col - m / 2) * p.amplitud * (0.5 + 0.5 * q);
            break;
          }
          case 'Rotación':
            g.rot[i] += z * R;
            break;
          case 'Escala':
            g.scaleX[i] *= 1 + z;
            g.scaleY[i] *= 1 + z;
            break;
          default:
            g.alpha[i] = clamp(0.5 + z);
        }
        break;
      }
      case 14:
        if (p.modo === 'Radial')
          angle = p.ánguloBase * R + (j * T) / p.segmentos;
        else {
          sx = p.modo !== 'Espejo Y' && j % 2 ? -1 : 1;
          sy = (p.modo === 'Espejo Y' && j) || j > 1 ? -1 : 1;
          if (p.espejarGlifos) g.rot[i] *= sx * sy;
        }
        break;
      case 15: {
        let m = Math.ceil(Math.sqrt(p.copias)),
          q = (T * j) / p.copias + p.dFase,
          l = p.distribución === 'Espiral' ? j : 1;
        angle = j * p.dRot * R;
        dx =
          p.origenX +
          p.dx *
            (p.distribución === 'Lineal'
              ? j
              : p.distribución === 'Grilla'
                ? j % m
                : l * cos(q));
        dy =
          p.origenY +
          p.dy *
            (p.distribución === 'Lineal'
              ? j
              : p.distribución === 'Grilla'
                ? floor(j / m)
                : l * sin(q));
        sx = sy = 1 + j * p.dEscala;
        g.alpha[i] = clamp(g.alpha[i] + j * p.dOpacidad);
        break;
      }
      case 16:
        if (f) {
          let l = (f.sampleBilinear((x + 4) / W, y / H) - v) * 20,
            m = (f.sampleBilinear(x / W, (y + 4) / H) - v) * 20;
          dx =
            p.fuerzaX *
            (p.modoVector === 'Escalar'
              ? v - 0.5
              : p.modoVector === 'Curl'
                ? m
                : l);
          dy =
            p.fuerzaY *
            (p.modoVector === 'Escalar'
              ? v - 0.5
              : p.modoVector === 'Curl'
                ? -l
                : m);
          g.rot[i] += v * R * p.rotarPorCampo;
          g.scaleX[i] *= 1 + p.escalarPorCampo * v;
          g.scaleY[i] *= 1 + p.escalarPorCampo * v;
          if (p.opacidadPorCampo) g.alpha[i] *= v;
        }
        break;
      case 18:
        dx = rand() * p.varX;
        dy = rand() * p.varY;
        g.rot[i] += R * rand() * p.varRot;
        g.scaleX[i] *= 1 + rand() * p.varEscala;
        g.scaleY[i] = g.scaleX[i];
        break;
      case 19: {
        let z =
            clamp(
              {
                Sólido: 0,
                'Gradiente lineal':
                  0.5 + (a * cos(p.ángulo * R) + d * sin(p.ángulo * R)) / W,
                'Gradiente radial': r / X,
                'Por índice u': u,
                'Por palabra': hash(word),
                'Por fila': hash(row),
                'Por campo': v,
              }[p.modo],
            ) *
            (p.paradas.length - 1),
          m = Math.min(floor(z), p.paradas.length - 2);
        ink(g, i, p.paradas[m]);
        for (let [l, k] of ['r', 'g', 'b'].entries())
          g[k][i] = lerp(
            g[k][i],
            parseInt(p.paradas[m + 1].slice(1 + l * 2, 3 + l * 2), 16),
            z - m,
          );
        ink(g, i, p.trazoColor, 's');
        g.strokeWidth[i] = p.trazoGrosor;
        g.outline[i] = p.soloContorno;
        break;
      }
      case 23: {
        let e = p.deshilachadoBorde,
          q =
            luma +
            e * (hash(h) - 0.5) +
            (abs(v - p.umbralMin) < e * 0.2 ? e * (hash(i) - 0.5) : 0),
          l = q > p.umbralMin,
          m = q < p.umbralMax,
          ok =
            p.operador === 'XOR'
              ? l !== m
              : p.operador === 'AND' || p.operador === 'EN RANGO'
                ? l && m
                : ['NOT', 'UMBRAL <'].includes(p.operador)
                  ? !l
                  : l;
        if (!ok)
          g[
            p.acciónOcultar === 'Alfa'
              ? 'alpha'
              : p.acciónOcultar === 'Ocultar'
                ? 'visible'
                : 'scaleX'
          ][i] = 0;
        break;
      }
      case 26:
        Object.assign(env, {
          i,
          x,
          y,
          u,
          row,
          col,
          word,
          nx: a / X,
          ny: d / Y,
          r,
          theta,
          luma: v,
          charCode: g.charCodes[i],
          rot: g.rot[i],
          scaleX: g.scaleX[i],
          scaleY: g.scaleY[i],
          alpha: g.alpha[i],
          size: g.size[i],
          visible: g.visible[i],
        });
        for (let [key, fn] of formulas) {
          let val = fn(env);
          if (Number.isFinite(val)) g[key][i] = val;
        }
        continue;
      case 30: {
        let q = s ?? p.progreso;
        if (p.operación === 'Revelado progresivo') g.visible[i] = +(u <= q);
        else if (p.operación === 'Inversión de orden')
          g.charCodes[i] = src.charCodes[n - i - 1];
        else if (p.operación === 'Desplazamiento César')
          g.charCodes[i] = mod(g.charCodes[i] + round(26 * q), 0x110000);
        else if (pr() < q) {
          if (p.operación === 'Permutación por semilla') {
            let k = floor(n * pr());
            [g.charCodes[i], g.charCodes[k]] = [g.charCodes[k], g.charCodes[i]];
          } else
            g.charCodes[i] =
              p.operación === 'Ruido alfabético'
                ? 65 + floor(pr() * 26)
                : p.sustituto.codePointAt(0);
        }
        break;
      }
    }
    if (angle || sx !== 1 || sy !== 1) {
      g.x[i] = X + a * sx * cos(angle) - d * sy * sin(angle);
      g.y[i] = Y + a * sx * sin(angle) + d * sy * cos(angle);
      g.rot[i] += angle;
      if (id !== 14 || p.espejarGlifos) {
        g.scaleX[i] *= sx;
        g.scaleY[i] *= sy;
      }
    }
    g.x[i] += dx;
    g.y[i] += dy;
  }
}

export { modify, bbox };
