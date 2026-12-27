import { clamp, lerp, mod, T } from './primitivas.js';
import { noise } from './ruido.js';
const { floor, hypot, atan2, cos, sin, abs, round, PI } = Math;
export class PathSet {
  constructor() {
    this.paths = [];
    this.length = 0;
  }
  add(a, closed = false) {
    if (a.length < 2) return this;
    if (closed && a.length > 1) {
      const first = a[0],
        last = a.at(-1);
      if (first[0] !== last[0] || first[1] !== last[1]) a = a.concat([first]);
    }
    let points = new Float32Array(a.flat()),
      cumLen = new Float32Array(a.length);
    for (let i = 1; i < a.length; i++)
      cumLen[i] =
        cumLen[i - 1] + hypot(a[i][0] - a[i - 1][0], a[i][1] - a[i - 1][1]);
    let totalLen = cumLen.at(-1);
    if (totalLen > 0) {
      this.paths.push({ points, cumLen, totalLen, closed });
      this.length += totalLen;
    }
    return this;
  }
  sampleAt(j, s, out = {}) {
    let { points: p, cumLen: c, totalLen: L } = this.paths[j];
    function pos(d) {
      d = clamp(d, 0, L);
      let a = 0,
        b = c.length - 1;
      while (b - a > 1) {
        let m = (a + b) >> 1;
        if (c[m] < d) a = m;
        else b = m;
      }
      let u = (d - c[a]) / (c[b] - c[a] || 1);
      return [lerp(p[a * 2], p[b * 2], u), lerp(p[a * 2 + 1], p[b * 2 + 1], u)];
    }
    let [x, y] = pos(s),
      a = pos(s - 3),
      b = pos(s + 3),
      angle = atan2(b[1] - a[1], b[0] - a[0]),
      tx = cos(angle),
      ty = sin(angle),
      curvature =
        abs(
          mod(atan2(b[1] - y, b[0] - x) - atan2(y - a[1], x - a[0]) + PI, T) -
            PI,
        ) / 3;
    return Object.assign(out, {
      x,
      y,
      tx,
      ty,
      nx: -ty,
      ny: tx,
      angle,
      curvature,
    });
  }
}
export function spline(a, p, W, H) {
  let r = [],
    n = a.length - 1 + +p.cerrada;
  if (n < 1 || !(p.subdivisiones > 0)) return r;
  let get = (i) => a[p.cerrada ? mod(i, a.length) : clamp(i, 0, n)],
    s = p.suavizado * (1 - p.tensión) * 1.18;
  for (let k = 0; k <= p.subdivisiones; k++) {
    let u = (k * n) / p.subdivisiones,
      i = Math.min(n - 1, floor(u)),
      t = u - i,
      l = t * t,
      h = l * t;
    r.push(
      [W, H].map(
        (m, j) =>
          m *
          ((2 * h - 3 * l + 1) * get(i)[j] +
            (3 * l - 2 * h) * get(i + 1)[j] +
            s *
              ((h - 2 * l + t) * (get(i + 1)[j] - get(i - 1)[j]) +
                (h - l) * (get(i + 2)[j] - get(i)[j]))),
      ),
    );
  }
  return r;
}
export function simplify(a, e) {
  if (a.length < 3) return a;
  let [x, y] = a[0],
    [u, v] = a.at(-1),
    dx = u - x,
    dy = v - y,
    max = e,
    j;
  for (let i = 1; i < a.length - 1; i++) {
    let [b, c] = a[i],
      t = clamp(((b - x) * dx + (c - y) * dy) / (dx * dx + dy * dy || 1)),
      d = hypot(x + dx * t - b, y + dy * t - c);
    if (d > max) {
      max = d;
      j = i;
    }
  }
  return j
    ? [
        ...simplify(a.slice(0, j + 1), e).slice(0, -1),
        ...simplify(a.slice(j), e),
      ]
    : [a[0], a.at(-1)];
}
export class Field2D {
  constructor(width = 256, height = 256) {
    this.width = width;
    this.height = height;
    this.data = new Float32Array(width * height);
  }
  sampleBilinear(x, y, d = this.data) {
    if (this.width < 2 || this.height < 2) return 0;
    let w = this.width,
      h = this.height;
    x = clamp(x) * (w - 1);
    y = clamp(y) * (h - 1);
    let i = Math.min(floor(x), w - 2),
      j = Math.min(floor(y), h - 2),
      k = i + j * w;
    return lerp(
      lerp(d[k], d[k + 1], x - i),
      lerp(d[k + w], d[k + w + 1], x - i),
      y - j,
    );
  }
  distance(th) {
    const previous = this._sdfSource,
      unchanged =
        previous &&
        previous.length === this.data.length &&
        previous.every((v, i) => v === this.data[i]);
    if (this.sdf && this.th === th && unchanged) return this.sdf;
    let w = this.width,
      v = new Int32Array(w),
      z = new Float64Array(w + 1),
      f = new Float64Array(w);
    function edt(d, b, s) {
      for (let i = 0; i < w; i++) f[i] = d[b + i * s];
      let k = 0;
      z[0] = -Infinity;
      z[1] = Infinity;
      v[0] = 0;
      for (let i = 1; i < w; i++) {
        let a;
        do {
          let j = v[k];
          a = (f[i] + i * i - f[j] - j * j) / (2 * (i - j));
          if (a > z[k]) break;
          k--;
        } while (k >= 0);
        v[++k] = i;
        z[k] = a;
        z[k + 1] = Infinity;
      }
      k = 0;
      for (let i = 0; i < w; i++) {
        while (z[k + 1] < i) k++;
        d[b + i * s] = (i - v[k]) ** 2 + f[v[k]];
      }
    }
    let run = (q) => {
        let d = this.data.map((x) => (x > th === q ? 0 : 1e7));
        for (let i = 0; i < w; i++) edt(d, i * w, 1);
        for (let i = 0; i < w; i++) edt(d, i, w);
        return d;
      },
      a = run(true),
      b = run(false);
    this.th = th;
    this._sdfSource = this.data.slice();
    return (this.sdf = a.map((x, i) => Math.sqrt(x) - Math.sqrt(b[i])));
  }
}
export function contours(f, p, W, H) {
  let res = new PathSet(),
    w = f.width,
    h = f.height,
    d = f.data;
  for (let k = 0; k < (p.modo === 'Isolíneas' ? p.niveles : 1); k++) {
    let th = p.modo === 'Isolíneas' ? (k + 1) / (p.niveles + 1) : p.umbral,
      map = new Map(),
      edges = [],
      key = (a) => round(a[0] * 16) + ',' + round(a[1] * 16);
    function add(a, b) {
      let e = { a, b };
      edges.push(e);
      for (let q of [a, b]) {
        let h = key(q);
        if (!map.has(h)) map.set(h, []);
        map.get(h).push(e);
      }
    }
    for (let y = 0; y < h - 1; y++)
      for (let x = 0; x < w - 1; x++) {
        let i = y * w + x,
          v = [d[i], d[i + 1], d[i + w + 1], d[i + w]],
          q = [],
          X = [0, 1, 1, 0],
          Y = [0, 0, 1, 1];
        for (let j = 0; j < 4; j++) {
          let l = (j + 1) % 4;
          if (v[j] > th !== v[l] > th) {
            let t = (th - v[j]) / (v[l] - v[j]);
            q.push([
              ((x + lerp(X[j], X[l], t)) * W) / (w - 1),
              ((y + lerp(Y[j], Y[l], t)) * H) / (h - 1),
            ]);
          }
        }
        if (q.length === 4) {
          if (v.reduce((a, b) => a + b) / 4 > th !== v[0] > th)
            q.unshift(q.pop());
          add(q[2], q[3]);
        }
        if (q.length) add(q[0], q[1]);
      }
    for (let e of edges) {
      if (e.used) continue;
      e.used = true;
      let a = [e.a, e.b];
      for (let j = 0; j < 2; j++) {
        a.reverse();
        while (true) {
          let h = key(a.at(-1)),
            r = map.get(h).find((s) => !s.used);
          if (!r) break;
          r.used = true;
          a.push(key(r.a) === h ? r.b : r.a);
        }
      }
      const closed = key(a[0]) === key(a.at(-1));
      a = simplify(a, p.simplificación);
      for (let j = 0; j < p.iteracionesSuavizado; j++)
        a = a
          .slice(1)
          .flatMap((pt, i) =>
            [0.25, 0.75].map((t) => pt.map((x, l) => lerp(a[i][l], x, t))),
          );
      let l = res.paths.length;
      res.add(a, closed);
      if (res.paths.length > l && res.paths.at(-1).totalLen < p.longitudMínima)
        res.length -= res.paths.pop().totalLen;
    }
  }
  res.paths.sort((a, b) => b.totalLen - a.totalLen);
  if (p.modo === 'Borde exterior' && res.paths.length) {
    res.paths.length = 1;
    res.length = res.paths[0].totalLen;
  }
  return res;
}
function sampleCubic(a, b, c, d, steps = 16) {
  const out = [];
  for (let j = 1; j <= steps; j++) {
    const t = j / steps,
      u = 1 - t;
    out.push([
      u * u * u * a[0] +
        3 * u * u * t * b[0] +
        3 * u * t * t * c[0] +
        t * t * t * d[0],
      u * u * u * a[1] +
        3 * u * u * t * b[1] +
        3 * u * t * t * c[1] +
        t * t * t * d[1],
    ]);
  }
  return out;
}
function sampleQuadratic(a, b, c, steps = 16) {
  const out = [];
  for (let j = 1; j <= steps; j++) {
    const t = j / steps,
      u = 1 - t;
    out.push([
      u * u * a[0] + 2 * u * t * b[0] + t * t * c[0],
      u * u * a[1] + 2 * u * t * b[1] + t * t * c[1],
    ]);
  }
  return out;
}
function sampleArc(a, rx, ry, rotation, largeArc, sweep, b) {
  rx = abs(rx);
  ry = abs(ry);
  if (!rx || !ry) return [b];
  const phi = rotation * (PI / 180),
    cosPhi = cos(phi),
    sinPhi = sin(phi),
    dx = (a[0] - b[0]) / 2,
    dy = (a[1] - b[1]) / 2,
    x1 = cosPhi * dx + sinPhi * dy,
    y1 = -sinPhi * dx + cosPhi * dy;
  let lambda = (x1 * x1) / (rx * rx) + (y1 * y1) / (ry * ry);
  if (lambda > 1) {
    const scale = Math.sqrt(lambda);
    rx *= scale;
    ry *= scale;
  }
  const numerator = rx * rx * ry * ry - rx * rx * y1 * y1 - ry * ry * x1 * x1,
    denominator = rx * rx * y1 * y1 + ry * ry * x1 * x1,
    sign = largeArc === sweep ? -1 : 1,
    coefficient = sign * Math.sqrt(Math.max(0, numerator / denominator)),
    cx1 = coefficient * ((rx * y1) / ry),
    cy1 = coefficient * ((-ry * x1) / rx),
    cx = cosPhi * cx1 - sinPhi * cy1 + (a[0] + b[0]) / 2,
    cy = sinPhi * cx1 + cosPhi * cy1 + (a[1] + b[1]) / 2,
    ux = (x1 - cx1) / rx,
    uy = (y1 - cy1) / ry,
    vx = (-x1 - cx1) / rx,
    vy = (-y1 - cy1) / ry,
    theta = atan2(uy, ux);
  let delta = atan2(ux * vy - uy * vx, ux * vx + uy * vy);
  if (!sweep && delta > 0) delta -= T;
  if (sweep && delta < 0) delta += T;
  const steps = Math.max(4, Math.ceil(abs(delta) / (PI / 16))),
    out = [];
  for (let j = 1; j <= steps; j++) {
    const angle = theta + (delta * j) / steps;
    out.push([
      cx + rx * cosPhi * cos(angle) - ry * sinPhi * sin(angle),
      cy + rx * sinPhi * cos(angle) + ry * cosPhi * sin(angle),
    ]);
  }
  return out;
}
export function svgPath(d, W, H) {
  const tokens =
    String(d).match(
      /[MmLlHhVvCcSsQqTtAaZz]|[-+]?\d*\.?\d+(?:[eE][-+]?\d+)?/g,
    ) || [];
  let i = 0,
    x = 0,
    y = 0,
    sx = 0,
    sy = 0,
    res = [],
    cur = [],
    closed = [],
    previousCommand = '',
    previousCubic = null,
    previousQuadratic = null;
  const num = () => {
      const value = Number(tokens[i++]);
      if (!Number.isFinite(value)) throw Error('Parámetro SVG inválido');
      return value;
    },
    flush = (close = false) => {
      if (cur.length > 1) {
        res.push(cur);
        closed.push(close);
      }
      cur = [];
    },
    ensure = () => {
      if (!cur.length) cur.push([x, y]);
    },
    resetControls = () => {
      previousCubic = null;
      previousQuadratic = null;
    };
  while (i < tokens.length) {
    const token = tokens[i++];
    if (!/^[A-Za-z]$/.test(token)) throw Error('Se esperaba un comando SVG');
    const upper = token.toUpperCase(),
      relative = token === token.toLowerCase();
    if (upper === 'Z') {
      flush(true);
      x = sx;
      y = sy;
      previousCommand = 'Z';
      resetControls();
      continue;
    }
    if (!'MLHVCSQTA'.includes(upper))
      throw Error('Comando SVG no soportado: ' + token);
    const readPoint = () => [
      relative ? x + num() : num(),
      relative ? y + num() : num(),
    ];
    let command = upper,
      first = true;
    do {
      const active = command === 'M' && !first ? 'L' : command;
      if (active === 'M') {
        flush(false);
        const point = readPoint();
        x = sx = point[0];
        y = sy = point[1];
        cur.push([x, y]);
        resetControls();
      } else if (active === 'L') {
        ensure();
        const point = readPoint();
        x = point[0];
        y = point[1];
        cur.push([x, y]);
        resetControls();
      } else if (active === 'H' || active === 'V') {
        ensure();
        if (active === 'H') x = relative ? x + num() : num();
        else y = relative ? y + num() : num();
        cur.push([x, y]);
        resetControls();
      } else if (active === 'C' || active === 'S') {
        ensure();
        let control1, control2, end;
        if (active === 'C') {
          control1 = readPoint();
          control2 = readPoint();
        } else {
          control1 =
            (previousCommand === 'C' || previousCommand === 'S') &&
            previousCubic
              ? [2 * x - previousCubic[0], 2 * y - previousCubic[1]]
              : [x, y];
          control2 = readPoint();
        }
        end = readPoint();
        cur.push(...sampleCubic([x, y], control1, control2, end));
        previousCubic = control2;
        previousQuadratic = null;
        x = end[0];
        y = end[1];
      } else if (active === 'Q' || active === 'T') {
        ensure();
        let control, end;
        if (active === 'Q') {
          control = readPoint();
        } else {
          control =
            (previousCommand === 'Q' || previousCommand === 'T') &&
            previousQuadratic
              ? [2 * x - previousQuadratic[0], 2 * y - previousQuadratic[1]]
              : [x, y];
        }
        end = readPoint();
        cur.push(...sampleQuadratic([x, y], control, end));
        previousQuadratic = control;
        previousCubic = null;
        x = end[0];
        y = end[1];
      } else if (active === 'A') {
        ensure();
        const rx = num(),
          ry = num(),
          rotation = num(),
          largeArc = !!num(),
          sweep = !!num(),
          end = readPoint();
        if (x !== end[0] || y !== end[1])
          cur.push(
            ...sampleArc([x, y], rx, ry, rotation, largeArc, sweep, end),
          );
        x = end[0];
        y = end[1];
        resetControls();
      }
      previousCommand = active;
      first = false;
    } while (i < tokens.length && !/^[A-Za-z]$/.test(tokens[i]));
  }
  flush(false);
  const ps = new PathSet();
  for (let j = 0; j < res.length; j++)
    ps.add(
      res[j].map(([a, b]) => [a * W, b * H]),
      closed[j],
    );
  return ps;
}
export function geometry(id, p, W, H) {
  let path = new PathSet(),
    a = [],
    X = W / 2,
    Y = H / 2;
  if (id === 6) {
    path.add(spline(p.puntosControl, p, W, H), p.cerrada);
    if (p.rama.length) path.add(spline(p.rama, p, W, H));
    return path;
  }
  if (id === 7) {
    let chain = p.tipo === 'Cadena de volutas',
      cnt = chain ? p.segmentosCadena : 1;
    for (let j = 0; j < cnt; j++)
      for (let i = 0; i <= 1024; i++) {
        let u = i / 1024,
          r = lerp(p.radioInicio, p.radioFin, u),
          t =
            u *
            T *
            p.vueltas *
            (p.sentido === 'antihorario' || (p.sentido === 'alternado' && j % 2)
              ? -1
              : 1);
        if (p.tipo === 'Logarítmica' || p.tipo === 'Áurea')
          r = lerp(
            p.radioInicio,
            p.radioFin,
            (Math.exp(u * 3) - 1) / (Math.exp(3) - 1),
          );
        if (p.tipo === 'Clotoide') t *= u;
        if (p.tipo === 'Doble S') a.push([X + r * sin(t), H * u]);
        else
          a.push([
            (chain ? W * (j % 2 ? 0.34 : 0.17) : X) + r * cos(t),
            (chain ? (H * (j + 0.65)) / (2 * cnt) : Y) + r * sin(t),
          ]);
      }
    return path.add(a);
  }
  if (p.primitiva === 'SVG' && p.trazoD) return svgPath(p.trazoD, W, H);
  let n =
    p.primitiva === 'Polígono'
      ? p.lados
      : p.primitiva === 'Estrella'
        ? 2 * p.lados
        : p.resolución;
  for (let i = 0; i <= n; i++) {
    let t = (i * T) / n,
      x = cos(t),
      y = sin(t),
      r = p.radio;
    switch (p.primitiva) {
      case 'Estrella':
        if (i % 2) r *= 0.48;
        break;
      case 'Lissajous':
        x = sin(t * p.paramA);
        y = sin(t * p.paramB + 0.7);
        break;
      case 'Infinito':
        y *= x;
        break;
      case 'Superelipse':
        x = Math.sign(x) * abs(x) ** (2 / p.paramA);
        y = Math.sign(y) * abs(y) ** (2 / p.paramB);
        break;
      case 'Mariposa':
        r *= 0.25 * (Math.exp(cos(t)) - 2 * cos(4 * t) + sin(t / 12) ** 5);
        x = sin(t);
        y = -cos(t);
        break;
      case 'Pez':
        y *= 0.55 * (x + 0.65);
        break;
      case 'Ave':
        y = 0.34 * y - 0.7 * abs(x) + 0.3 * sin(4 * t);
        break;
      case 'Gato':
        y -= 0.48 * Math.max(0, 1 - abs(abs(x) - 0.7) * 5) * +(y < 0);
        break;
      case 'Serpiente':
        y = y * 0.12 + sin(x * 8) * 0.4;
    }
    a.push([X + r * x, Y + r * y]);
  }
  return path.add(a, true);
}
export function ease(u, m) {
  switch (m) {
    case 'Suave':
      return u * u * (3 - 2 * u);
    case 'Acelerar':
      return u ** 3;
    case 'Desacelerar':
      return 1 - (1 - u) ** 3;
    case 'Elástica':
      return !u || u === 1
        ? u
        : 2 ** (-10 * u) * sin(((u * 10 - 0.75) * T) / 3) + 1;
    case 'Rebote':
      return u < 1 / 2.75
        ? 7.5625 * u * u
        : u < 2 / 2.75
          ? 7.5625 * (u - 1.5 / 2.75) ** 2 + 0.75
          : u < 2.5 / 2.75
            ? 7.5625 * (u - 2.25 / 2.75) ** 2 + 0.9375
            : 7.5625 * (u - 2.625 / 2.75) ** 2 + 0.984375;
    case 'Escalón':
      return +(u === 1);
    default:
      return u;
  }
}
export function warpPath(pathSet, p, f, W, H, t = 0) {
  const res = new PathSet();
  if (!(pathSet instanceof PathSet) || !pathSet.paths.length) return res;
  const amp = Number.isFinite(p.amplitud) ? p.amplitud : 40,
    freq = Number.isFinite(p.frecuencia) ? p.frecuencia : 0.02,
    vel = Number.isFinite(p.velocidad) ? p.velocidad : 1.5,
    sem = Number.isFinite(p.semilla) ? p.semilla : 42,
    modo = p.modo || 'Onda',
    cx = W / 2,
    cy = H / 2,
    hasField = f && typeof f.sampleBilinear === 'function';

  for (const path of pathSet.paths) {
    const pts = path.points,
      cum = path.cumLen,
      n = pts.length >> 1;
    if (n < 2) continue;
    const out = [];
    for (let k = 0; k < n; k++) {
      const x = pts[k * 2],
        y = pts[k * 2 + 1];
      let nx = 0,
        ny = 0;
      if (modo === 'Onda' || (modo === 'Campo' && !hasField)) {
        const kp = k > 0 ? k - 1 : path.closed && n > 2 ? n - 2 : 0,
          kn = k < n - 1 ? k + 1 : path.closed && n > 2 ? 1 : n - 1,
          tx = pts[kn * 2] - pts[kp * 2],
          ty = pts[kn * 2 + 1] - pts[kp * 2 + 1],
          len = hypot(tx, ty) || 1;
        nx = -ty / len;
        ny = tx / len;
      }
      let ox = x,
        oy = y;
      if (modo === 'Ruido') {
        ox = x + noise(x * freq + sem, y * freq, t * vel) * amp;
        oy = y + noise(x * freq + 31.7, y * freq + sem, t * vel) * amp;
      } else if (modo === 'Campo' && hasField) {
        const v = f.sampleBilinear(x / (W || 1), y / (H || 1)),
          gx = (f.sampleBilinear((x + 4) / (W || 1), y / (H || 1)) - v) * 20,
          gy = (f.sampleBilinear(x / (W || 1), (y + 4) / (H || 1)) - v) * 20;
        ox = x + gx * amp;
        oy = y + gy * amp;
      } else if (modo === 'Torsión') {
        const dx = x - cx,
          dy = y - cy,
          r = hypot(dx, dy),
          ang = (r * freq * 0.25 + t * vel * 0.2) * (amp / 40),
          ca = cos(ang),
          sa = sin(ang);
        ox = cx + dx * ca - dy * sa;
        oy = cy + dx * sa + dy * ca;
      } else {
        const off = amp * sin(cum[k] * freq + t * vel + sem);
        ox = x + nx * off;
        oy = y + ny * off;
      }
      if (Number.isFinite(ox) && Number.isFinite(oy)) out.push([ox, oy]);
    }
    res.add(out, path.closed);
  }
  return res;
}

export function morphPaths(p1, p2, p = {}) {
  const res = new PathSet(),
    has1 = p1 instanceof PathSet && p1.paths.length > 0,
    has2 = p2 instanceof PathSet && p2.paths.length > 0;
  if (!has1 && !has2) return res;
  if (!has1 || !has2) {
    const src = has1 ? p1 : p2;
    for (const path of src.paths) {
      const pts = [];
      for (let i = 0; i < path.points.length; i += 2)
        pts.push([path.points[i], path.points[i + 1]]);
      res.add(pts, !!(p.cerrar || path.closed));
    }
    return res;
  }
  const u = clamp(Number.isFinite(p.progreso) ? p.progreso : 0.5, 0, 1),
    samples = clamp(
      round(Number.isFinite(p.muestras) ? p.muestras : 256),
      2,
      2048,
    ),
    total = Math.max(p1.paths.length, p2.paths.length),
    out1 = {},
    out2 = {};
  for (let j = 0; j < total; j++) {
    const ia = j % p1.paths.length,
      ib = j % p2.paths.length,
      pa = p1.paths[ia],
      pb = p2.paths[ib],
      pts = [];
    for (let k = 0; k <= samples; k++) {
      const frac = k / samples;
      p1.sampleAt(ia, frac * pa.totalLen, out1);
      p2.sampleAt(ib, frac * pb.totalLen, out2);
      const x = lerp(out1.x, out2.x, u),
        y = lerp(out1.y, out2.y, u);
      if (Number.isFinite(x) && Number.isFinite(y)) pts.push([x, y]);
    }
    res.add(pts, !!(p.cerrar || (pa.closed && pb.closed)));
  }
  return res;
}

export function wave(a, form) {
  let q = mod(a / T, 1);
  return form === 'Coseno'
    ? cos(a)
    : form === 'Triángulo'
      ? 1 - 4 * abs(q - 0.5)
      : form === 'Sierra'
        ? q * 2 - 1
        : form === 'Pulso'
          ? +(q < 0.25)
          : form === 'Cuadrada'
            ? q < 0.5
              ? 1
              : -1
            : form === 'Ruido suave'
              ? noise(a, 2)
              : sin(a);
}
