import { session } from '../session.js';
import { R, lerp, clamp, mod } from '../primitivas.js';
import { ink, GlyphSet } from './glyphs.js';
import { fonts } from './fonts.js';
import { hypot, floor } from '../ui/base.js';
import { noise } from '../ruido.js';

function override(g, amount = 1) {
  for (let [k, v] of Object.entries(session.project.charOverrides || {})) {
    let i = +k;
    if (i >= g.count) continue;
    g.x[i] += (v.dx || 0) * amount;
    g.y[i] += (v.dy || 0) * amount;
    g.rot[i] += (v.dRot || 0) * R * amount;
    g.scaleX[i] *= lerp(1, v.dScaleX ?? 1, amount);
    g.scaleY[i] *= lerp(1, v.dScaleY ?? 1, amount);
    if (v.color) ink(g, i, v.color);
    if (v.trazoColor) ink(g, i, v.trazoColor, 's');
    if (v.fuente) {
      let fi = fonts.indexOf(v.fuente);
      if (fi >= 0) g.fontIdx[i] = fi;
    }
    if (v.char) g.charCodes[i] = v.char.codePointAt(0);
    for (let a of ['size', 'alpha', 'pinned', 'strokeWidth'])
      if (v[a] != null) g[a][i] = v[a];
  }
  return g;
}

function physics(g, p, c, f, W, H, dt, t) {
  const safeDt = Number.isFinite(dt) && dt > 0 ? dt : 1 / 60;
  let a = c.sim;
  if (!a || a.count !== g.count || session.frame === 0)
    a = c.sim = new GlyphSet().copyFrom(g);
  let cells = new Map(),
    cell = Math.max(
      16,
      (g.size.subarray(0, g.count).reduce((s, v) => s + v, 0) * 1.1) /
        (g.count || 1),
    ),
    key = (x, y) => ((x + 32768) << 16) | ((y + 32768) & 65535);
  for (let i = 0; i < g.count; i++) {
    if (session.project.charOverrides?.[i]?.pinned) continue;
    let x = a.x[i],
      y = a.y[i],
      dx = x - session.mouse.x,
      dy = y - session.mouse.y,
      d = hypot(dx, dy) || 1,
      k =
        session.mouse.down &&
        session.tool === 'F' &&
        p.punteroModo !== 'inactivo'
          ? ((p.punteroFuerza * Math.max(0, 1 - d / p.punteroRadio)) / d) *
            (p.punteroModo === 'atraer' ? -1 : 1)
          : 0;
    if (p.punteroModo === 'vórtice') [dx, dy] = [-dy, dx];
    let fx = p.gravedadX + p.viento + dx * k + (g.x[i] - x) * p.retornoOrigen,
      fy = p.gravedadY + dy * k + (g.y[i] - y) * p.retornoOrigen;
    if (p.turbulencia || f) {
      let m = (x, y) =>
        f
          ? f.sampleBilinear(x / (W || 1), y / (H || 1))
          : noise(x * 0.005, y * 0.005, t);
      fx += (m(x, y + 2) - m(x, y - 2)) * (p.turbulencia || 400) * 30;
      fy -= (m(x + 2, y) - m(x - 2, y)) * (p.turbulencia || 400) * 30;
    }
    if (p.rigidezResortes)
      for (let j of [i - 1, i + 1])
        if (j >= 0 && j < g.count && g.lineIds[i] === g.lineIds[j]) {
          let u = a.x[j] - x,
            v = a.y[j] - y,
            l = hypot(u, v) || 1,
            r =
              ((l - hypot(g.x[j] - g.x[i], g.y[j] - g.y[i])) *
                p.rigidezResortes) /
              l;
          fx += r * u;
          fy += r * v;
        }
    a.vx[i] = (a.vx[i] + fx * safeDt) * p.amortiguación;
    a.vy[i] = (a.vy[i] + fy * safeDt) * p.amortiguación;
    a.x[i] += safeDt * a.vx[i];
    a.y[i] += safeDt * a.vy[i];
    for (let axis of ['x', 'y']) {
      let l = axis === 'x' ? W : H;
      if (a[axis][i] < 0 || a[axis][i] > l) {
        if (p.límitesLienzo === 'rebote') {
          a[axis][i] = l > 0 ? clamp(a[axis][i], 0, l) : 0;
          a['v' + axis][i] *= -p.restitución;
        } else if (p.límitesLienzo === 'envolver')
          a[axis][i] = l > 0 ? mod(a[axis][i], l) : 0;
      }
    }
    if (p.colisiónGlifos && g.visible[i]) {
      let h = key(floor(a.x[i] / cell), floor(a.y[i] / cell));
      if (!cells.has(h)) cells.set(h, []);
      cells.get(h).push(i);
    }
  }
  if (cells.size)
    for (let i = 0; i < g.count; i++) {
      if (!g.visible[i] || session.project.charOverrides?.[i]?.pinned) continue;
      let x = floor(a.x[i] / cell),
        y = floor(a.y[i] / cell);
      for (let u = x - 1; u <= x + 1; u++)
        for (let v = y - 1; v <= y + 1; v++)
          for (let j of cells.get(key(u, v)) || []) {
            if (j <= i) continue;
            let dx = a.x[j] - a.x[i],
              dy = a.y[j] - a.y[i],
              d = hypot(dx, dy) || 0.01,
              m = (g.size[i] + g.size[j]) * 0.42;
            if (d < m) {
              let q = ((m - d) * 0.5) / d,
                b =
                  (Math.min(
                    0,
                    (a.vx[j] - a.vx[i]) * dx + (a.vy[j] - a.vy[i]) * dy,
                  ) *
                    (1 + p.restitución) *
                    0.5) /
                  (d * d);
              a.x[i] -= dx * q;
              a.x[j] += dx * q;
              a.y[i] -= dy * q;
              a.y[j] += dy * q;
              a.vx[i] += dx * b;
              a.vx[j] -= dx * b;
              a.vy[i] += dy * b;
              a.vy[j] -= dy * b;
            }
          }
    }
  for (let k of ['x', 'y', 'vx', 'vy']) g[k].set(a[k].subarray(0, g.count));
}

export { physics, override };
