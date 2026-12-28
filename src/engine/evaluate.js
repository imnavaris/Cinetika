import { idx, def, schemas } from '../grafos.js';
import { GlyphSet } from './glyphs.js';
import {
  Field2D,
  geometry,
  contours,
  PathSet,
  wave,
  warpPath,
  morphPaths,
} from '../geometria.js';
import { generate, images, analyze, trace, onPath } from './generate.js';
import { layer, paper, paint } from './layers.js';
import { PI, abs, round, cos, sin, floor, hypot } from '../ui/base.js';
import { T, lerp, clamp, R, bayer, mod } from '../primitivas.js';
import { field } from './fields.js';
import { session } from '../session.js';
import { ops } from '../expresiones.js';
import { fft } from '../media/audio.js';
import { modify } from './modifiers.js';
import { blend } from './fonts.js';
import { hash, rng } from '../ruido.js';

const NEW_IDS = {
  gen_particles: 36,
  gen_voronoi_type: 37,
  gen_shape_raster: 38,
  geo_warp_path: 39,
  geo_morph_paths: 40,
  mod_time_echo: 41,
  mod_kaleidoscope: 42,
  mod_attractor: 43,
  mod_stagger: 44,
  comp_halftone: 45,
  comp_mirror_tile: 46,
  expr_envelope: 47,
  expr_smooth_range: 48,
  out_frame_matte: 49,
};

const OUT_BY_ID = {
  36: 'G',
  37: 'G',
  38: 'FI',
  39: 'P',
  40: 'P',
  41: 'G',
  42: 'G',
  43: 'G',
  44: 'G',
  45: 'I',
  46: 'I',
  47: 'S',
  48: 'S',
  49: 'I',
};

const MOD_G_IDS = new Set([
  8, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 23, 26, 30, 41, 42, 43, 44,
]);

function opId(n) {
  const i = idx(n);
  return i >= 0 ? i : (NEW_IDS[n?.type] ?? -1);
}

function parseHexRgb(hex, fallback = [17, 17, 17]) {
  if (typeof hex !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(hex))
    return fallback;
  const v = parseInt(hex.slice(1), 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

function halton(index, base) {
  let result = 0,
    f = 1 / base,
    i = index;
  while (i > 0) {
    result += f * (i % base);
    i = floor(i / base);
    f /= base;
  }
  return result;
}

function adsrValue(elapsed, gateLen, atk, dec, sus, rel) {
  if (elapsed < atk) return elapsed / atk;
  if (elapsed < atk + dec) return lerp(1, sus, (elapsed - atk) / dec);
  if (elapsed < gateLen) return sus;
  if (elapsed < gateLen + rel) return lerp(sus, 0, (elapsed - gateLen) / rel);
  return 0;
}

function evaluate(n, c, p, A, t, W, H) {
  let id = opId(n),
    [a, b, d] = A,
    src = a instanceof GlyphSet ? a : null,
    f = b instanceof Field2D ? b : d instanceof Field2D ? d : null;
  const outs = def(n)?.outputs ?? OUT_BY_ID[id] ?? '',
    rz = Math.max(1, session.exportScale || 1),
    RW = round(W * rz),
    RH = round(H * rz);

  if (n.bypass) {
    if (!outs) return {};
    if (outs.length === 1) {
      const outT = outs[0];
      if (outT === 'I') {
        if (
          a instanceof GlyphSet ||
          a instanceof PathSet ||
          a instanceof Field2D
        ) {
          const q = layer(c, RW, RH);
          if (!q) return { I: null };
          paint(q, a, W, H);
          return { I: q.canvas };
        }
        return { I: a ?? null };
      }
      if (outT === 'G') return { G: src ?? null };
      if (outT === 'P') return { P: a instanceof PathSet ? a : null };
      if (outT === 'F') return { F: a instanceof Field2D ? a : (f ?? null) };
      if (outT === 'S')
        return { S: typeof a === 'number' && Number.isFinite(a) ? a : 0 };
    }
    const res = {};
    for (const ch of outs) {
      if (ch === 'F') res.F = a instanceof Field2D ? a : (f ?? null);
      else if (ch === 'I')
        res.I = a?.width && !(a instanceof Field2D) ? a : null;
      else if (ch === 'P') res.P = a instanceof PathSet ? a : null;
      else if (ch === 'G') res.G = src ?? null;
      else if (ch === 'S')
        res.S = typeof a === 'number' && Number.isFinite(a) ? a : 0;
    }
    return res;
  }

  if ([0, 1, 2, 9].includes(id))
    return {
      G: generate(id, p, (c.pool ??= new GlyphSet()).clear(), W, H, src),
    };

  if (id === 36) {
    const g = (c.pool ??= new GlyphSet()).clear(),
      count = clamp(round(p.cantidad ?? 60), 0, 24000),
      life = Math.max(0.05, p.vida || 3),
      rawText = p.mayúsculas
        ? String(p.texto || '•').toUpperCase()
        : String(p.texto || '•'),
      chars = [...(rawText || '•')],
      sigMod =
        typeof a === 'number' && Number.isFinite(a)
          ? Math.max(0.05, 1 + a * 0.5)
          : 1,
      pat = p.patrón || 'Fuente',
      baseAng = p.ángulo ?? -90,
      disp = p.dispersión ?? 60,
      vel = (p.velocidad ?? 180) * sigMod,
      grav = p.gravedad ?? 120,
      sem = p.semilla ?? 42,
      cx = W / 2,
      cy = H / 2;

    for (let i = 0; i < count; i++) {
      const r0 = hash(sem * 131 + i * 977 + 1),
        r1 = hash(sem * 131 + i * 977 + 2),
        r2 = hash(sem * 131 + i * 977 + 3),
        r3 = hash(sem * 131 + i * 977 + 4),
        phase = (i / Math.max(1, count)) * life + r0 * life * 0.35,
        age = mod(t + phase, life),
        u = age / life;
      let x = cx,
        y = cy,
        rot = 0,
        alpha = Math.min(1, u * 5) * (1 - u);

      if (pat === 'Explosión') {
        const ang = (baseAng + (r1 - 0.5) * Math.max(disp, 360)) * R,
          spd = vel * (0.35 + 0.9 * r2);
        x = cx + cos(ang) * spd * age;
        y = cy + sin(ang) * spd * age + 0.5 * grav * age * age;
      } else if (pat === 'Órbita') {
        const baseR = (0.1 + 0.35 * r1) * Math.min(W, H),
          omega = ((vel || 120) / Math.max(40, baseR)) * (r2 > 0.5 ? 1 : 0.7),
          ang = baseAng * R + r3 * T + omega * t,
          rad = baseR + sin(u * PI) * disp;
        x = cx + cos(ang) * rad;
        y = cy + sin(ang) * rad;
        rot = ang + PI / 2;
        alpha = 0.35 + 0.65 * sin(u * PI);
      } else if (pat === 'Lluvia') {
        const ang =
            (baseAng === -90 ? 90 : baseAng + (r1 - 0.5) * disp * 0.25) * R,
          spd = vel * (0.6 + 0.8 * r2);
        x = mod(r0 * W + cos(ang) * spd * age, W);
        y = mod(r3 * H + sin(ang) * spd * age + 0.5 * grav * age * age, H);
      } else {
        const ang = (baseAng + (r1 - 0.5) * disp) * R,
          spd = vel * (0.65 + 0.7 * r2);
        x = cx + cos(ang) * spd * age;
        y = cy + sin(ang) * spd * age + 0.5 * grav * age * age;
      }
      if (f) {
        const fv = f.sampleBilinear(x / (W || 1), y / (H || 1)) - 0.5;
        x += fv * 120 * u;
        y += fv * 120 * u;
      }
      if (Number.isFinite(x) && Number.isFinite(y)) {
        const idxG = g.count;
        g.add(chars[i % chars.length], p, x, y, 0, i, i, rot);
        g.alpha[idxG] = clamp(alpha);
      }
    }
    return { G: g };
  }

  if (id === 37) {
    const g = (c.pool ??= new GlyphSet()).clear(),
      count = clamp(round(p.cantidad ?? 120), 0, 24000),
      rawText = p.mayúsculas
        ? String(p.texto || 'TEXTO').toUpperCase()
        : String(p.texto || 'TEXTO'),
      chars = [...(rawText || '•')],
      Rmax = Math.max(10, p.radio ?? 420),
      pat = p.patrón || 'Filotaxis',
      umbral = p.umbral ?? 0.35,
      sem = p.semilla ?? 42,
      fieldIn = a instanceof Field2D ? a : f,
      cx = W / 2,
      cy = H / 2;

    if (pat === 'Hexagonal') {
      const cols = Math.max(1, Math.ceil(Math.sqrt(count * 1.15))),
        rows = Math.max(1, Math.ceil(count / cols)),
        step = (2 * Rmax) / Math.max(1, Math.max(cols, rows)),
        rowH = step * 0.8660254;
      for (let r = 0; r < rows * 2 && g.count < count; r++) {
        const y = cy - Rmax + r * rowH;
        if (y < cy - Rmax || y > cy + Rmax) continue;
        for (let col = 0; col < cols * 2 && g.count < count; col++) {
          const x = cx - Rmax + (col + (r % 2 ? 0.5 : 0)) * step;
          if (hypot(x - cx, y - cy) <= Rmax) {
            const idxG = g.count;
            g.add(chars[idxG % chars.length], p, x, y, r, col, idxG, 0);
            if (fieldIn) {
              const v = fieldIn.sampleBilinear(x / (W || 1), y / (H || 1));
              g.alpha[idxG] = v >= umbral ? 1 : 0.15;
              g.scaleX[idxG] = g.scaleY[idxG] = lerp(0.35, 1.35, v);
            }
          }
        }
      }
    } else if (pat === 'Halton') {
      const off = hash(sem) * 97;
      for (let i = 0; i < count; i++) {
        const hx = mod(halton(i + 1, 2) + off, 1),
          hy = mod(halton(i + 1, 3) + off * 1.3, 1),
          x = cx + (hx * 2 - 1) * Rmax,
          y = cy + (hy * 2 - 1) * Rmax;
        const idxG = g.count;
        g.add(chars[i % chars.length], p, x, y, 0, i, i, 0);
        if (fieldIn) {
          const v = fieldIn.sampleBilinear(x / (W || 1), y / (H || 1));
          g.alpha[idxG] = v >= umbral ? 1 : 0.15;
          g.scaleX[idxG] = g.scaleY[idxG] = lerp(0.35, 1.35, v);
        }
      }
    } else if (pat === 'Muestreo por campo') {
      const pr = rng(sem),
        maxTries = Math.max(count * 16, 256);
      for (let tries = 0; tries < maxTries && g.count < count; tries++) {
        const ang = pr() * T,
          rad = Math.sqrt(pr()) * Rmax,
          x = cx + cos(ang) * rad,
          y = cy + sin(ang) * rad;
        if (
          fieldIn &&
          fieldIn.sampleBilinear(x / (W || 1), y / (H || 1)) < umbral
        )
          continue;
        const idxG = g.count;
        g.add(chars[idxG % chars.length], p, x, y, 0, idxG, idxG, 0);
      }
    } else {
      const ga = PI * (3 - Math.sqrt(5));
      for (let i = 0; i < count; i++) {
        const r = Rmax * Math.sqrt((i + 0.5) / Math.max(1, count)),
          theta = i * ga,
          x = cx + r * cos(theta),
          y = cy + r * sin(theta),
          idxG = g.count;
        g.add(chars[i % chars.length], p, x, y, 0, i, i, theta + PI / 2);
        if (fieldIn) {
          const v = fieldIn.sampleBilinear(x / (W || 1), y / (H || 1));
          g.alpha[idxG] = v >= umbral ? 1 : 0.15;
          g.scaleX[idxG] = g.scaleY[idxG] = lerp(0.35, 1.35, v);
        }
      }
    }
    return { G: g };
  }

  if (id === 3) {
    let q = layer(c, RW, RH),
      img = images.get(p.recursoId);
    if (!q) return { I: null, F: c.F instanceof Field2D ? c.F : new Field2D() };
    if (W <= 0 || H <= 0) return { I: q.canvas, F: new Field2D(1, 1) };
    if (rz !== 1) q.scale(rz, rz);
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
    return { I: q.canvas, F: analyze(q.canvas, p, c) };
  }

  if (id === 38) {
    const q = layer(c, RW, RH);
    if (!q) return { I: null, F: c.F instanceof Field2D ? c.F : new Field2D() };
    if (W <= 0 || H <= 0) return { I: q.canvas, F: new Field2D(1, 1) };
    if (a instanceof PathSet && a.paths.length) {
      q.save();
      if (rz !== 1) q.scale(rz, rz);
      if (p.suavizadoBorde > 0) q.filter = `blur(${p.suavizadoBorde * rz}px)`;
      q.beginPath();
      for (const { points: pts, closed } of a.paths) {
        if (pts.length < 4) continue;
        q.moveTo(pts[0], pts[1]);
        for (let i = 2; i < pts.length; i += 2) q.lineTo(pts[i], pts[i + 1]);
        if (p.cerrar || closed) q.closePath();
      }
      if (p.rellenar !== false) {
        q.fillStyle = p.colorRelleno || '#111111';
        q.fill();
      }
      if (p.grosorTrazo > 0) {
        q.lineWidth = p.grosorTrazo;
        q.strokeStyle = p.colorTrazo || '#60e4cc';
        q.lineJoin = 'round';
        q.lineCap = 'round';
        q.stroke();
      }
      q.filter = 'none';
      q.restore();
    }
    return { I: q.canvas, F: analyze(q.canvas, {}, c) };
  }

  if (id === 4) return { F: field(p, t + (a || 0), (c.F ??= new Field2D())) };

  if (id >= 5 && id <= 7) {
    let P = geometry(id, p, W, H);
    if (id === 5) {
      let q = layer(c, 256, 256);
      if (!q) return { P, F: c.F instanceof Field2D ? c.F : new Field2D() };
      if (W <= 0 || H <= 0) return { P, F: analyze(q.canvas, {}, c) };
      q.scale(256 / (W || 1), 256 / (H || 1));
      trace(q, P);
      q.fillStyle = 'white';
      q.fill();
      return { P, F: analyze(q.canvas, {}, c) };
    }
    return { P };
  }
  if (id === 10) return { P: a ? contours(a, p, W, H) : new PathSet() };
  if (id === 39) return { P: warpPath(a, p, f, W, H, t) };
  if (id === 40) return { P: morphPaths(a, b, p) };

  if (id === 24) {
    let F = (c.F ??= new Field2D());
    const op = schemas[id].operación.split('|').indexOf(p.operación),
      peso = p.peso ?? 0.5;
    for (let i = 0; i < F.data.length; i++) {
      let x = a?.data[i] ?? 0,
        y = b?.data[i] ?? 0,
        z;
      switch (op) {
        case 0:
          z = x + y;
          break;
        case 1:
          z = x - y;
          break;
        case 2:
          z = x * y;
          break;
        case 3:
          z = Math.min(x, y);
          break;
        case 4:
          z = Math.max(x, y);
          break;
        case 5:
          z = abs(x - y);
          break;
        case 6:
          z = 1 - (1 - x) * (1 - y);
          break;
        case 7:
          z = 1 - x;
          break;
        case 8:
          z = lerp(x, y, peso);
          break;
        default:
          z = clamp(x);
      }
      F.data[i] = p.recortar01 ? clamp(z) : z;
    }
    F.sdf = null;
    F.picDirty = true;
    return { F };
  }

  if (id >= 27 && id <= 29) {
    let v = 0;
    if (id === 27) {
      let div = String(p.división || '1')
        .split('/')
        .map(Number);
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
                      (div[0] || 1))),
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
          ? session.mouse.x / (W || 1)
          : p.fuente === 'Cursor Y'
            ? session.mouse.y / (H || 1)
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

  if (id === 47) {
    const atk = Math.max(0.001, p.ataque ?? 0.15),
      dec = Math.max(0.001, p.decaimiento ?? 0.25),
      sus = clamp(p.sostenido ?? 0.5, 0, 1),
      rel = Math.max(0.001, p.liberación ?? 0.4),
      amp = p.amplitud ?? 1,
      hasSig = typeof a === 'number' && Number.isFinite(a);
    let env = 0;
    if (p.cicloBPM || !hasSig) {
      const div = String(p.división || '1')
          .split('/')
          .map(Number),
        bpm = session.project?.canvas?.bpm || 120,
        period = Math.max(0.05, (240 / bpm) * ((div[0] || 1) / (div[1] || 1))),
        localT = mod(t, period),
        gateLen = Math.max(atk + dec, period - rel);
      env = adsrValue(localT, gateLen, atk, dec, sus, rel);
    } else {
      if (
        (c.envLastT != null && t < c.envLastT) ||
        (session.frame === 0 && (c.envLastFrame ?? 0) > 0)
      ) {
        c.envGate = false;
        c.envStart = null;
        c.envRelStart = null;
        c.envRelVal = 0;
        c.envLastVal = 0;
      }
      c.envLastT = t;
      c.envLastFrame = session.frame;
      const high = a >= (p.umbralDisparo ?? 0.5);
      if (high) {
        if (!c.envGate) {
          c.envGate = true;
          c.envStart = t;
        }
        env = adsrValue(
          Math.max(0, t - c.envStart),
          Infinity,
          atk,
          dec,
          sus,
          rel,
        );
        c.envLastVal = env;
      } else {
        if (c.envGate) {
          c.envGate = false;
          c.envRelStart = t;
          c.envRelVal = c.envLastVal ?? sus;
        }
        if (c.envRelStart != null) {
          env = lerp(
            c.envRelVal ?? 0,
            0,
            clamp((t - c.envRelStart) / rel, 0, 1),
          );
        }
      }
    }
    const v = env * amp;
    (c.history ??= []).push(v);
    if (c.history.length > 300) c.history.shift();
    return { S: v };
  }

  if (id === 48) {
    const x = Number.isFinite(a) ? a : 0,
      inMin = p.entradaMin ?? 0,
      inMax = p.entradaMax ?? 1,
      spanIn = inMax - inMin || 1;
    let u = (x - inMin) / spanIn;
    if (p.modoFuera === 'Envolver') u = mod(u, 1);
    else if (p.modoFuera === 'Rebotar') {
      const m = mod(u, 2);
      u = m <= 1 ? m : 2 - m;
    } else u = clamp(u, 0, 1);
    if ((p.cuantizarPasos || 0) >= 2) {
      const steps = round(p.cuantizarPasos);
      u = round(u * (steps - 1)) / (steps - 1);
    }
    const target = lerp(p.salidaMin ?? 0, p.salidaMax ?? 1, u);
    let v = target;
    if (c.S != null && Number.isFinite(c.S)) {
      const sm = clamp(
        target >= c.S
          ? (p.suavizadoSubida ?? 0.7)
          : (p.suavizadoBajada ?? 0.85),
        0,
        0.999,
      );
      v = lerp(target, c.S, sm);
    }
    (c.history ??= []).push(v);
    if (c.history.length > 300) c.history.shift();
    return { S: v };
  }

  if (def(n)?.outputs === 'G' || MOD_G_IDS.has(id)) {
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

  let q = layer(c, RW, RH);
  if (!q) return { I: null };
  if (id === 31) {
    if (rz !== 1) {
      q.save();
      q.scale(rz, rz);
      paper(q, p, W, H, t);
      q.restore();
    } else paper(q, p, W, H, t);
  }

  if (id === 45) {
    const modo = p.modo || 'Puntos',
      [lr, lg, lb] = parseHexRgb(p.colorClaro, [244, 239, 230]),
      [dr, dg, db] = parseHexRgb(p.colorOscuro, [17, 17, 17]),
      contraste = p.contraste ?? 1.2;
    q.fillStyle = p.colorClaro || '#f4efe6';
    q.fillRect(0, 0, RW, RH);
    if (!a || W <= 0 || H <= 0) return { I: q.canvas };
    const sLayer = layer(c, RW, RH, 'other');
    if (!sLayer) return { I: q.canvas };
    paint(sLayer, a, W, H);
    const sd = sLayer.getImageData(0, 0, RW, RH).data;
    if (modo === 'Duotono') {
      const outImg = q.getImageData(0, 0, RW, RH),
        od = outImg.data;
      for (let i = 0; i < od.length; i += 4) {
        const al = sd[i + 3] / 255,
          raw =
            ((0.2126 * sd[i] + 0.7152 * sd[i + 1] + 0.0722 * sd[i + 2]) / 255) *
              al +
            (1 - al),
          l = clamp((raw - 0.5) * contraste + 0.5);
        od[i] = round(lerp(dr, lr, l));
        od[i + 1] = round(lerp(dg, lg, l));
        od[i + 2] = round(lerp(db, lb, l));
        od[i + 3] = 255;
      }
      q.putImageData(outImg, 0, 0);
      return { I: q.canvas };
    }
    const cell = Math.max(3, p.tamañoCelda ?? 12) * rz,
      ang = (p.ángulo ?? 30) * R,
      ca = cos(ang),
      sa = sin(ang),
      diag = Math.ceil(hypot(RW, RH) * 0.5) + cell,
      cx = RW * 0.5,
      cy = RH * 0.5,
      sampleDark = (sx, sy) => {
        const ix = round(sx),
          iy = round(sy);
        if (ix < 0 || ix >= RW || iy < 0 || iy >= RH) return 0;
        const j = (iy * RW + ix) * 4,
          al = sd[j + 3] / 255,
          raw =
            ((0.2126 * sd[j] + 0.7152 * sd[j + 1] + 0.0722 * sd[j + 2]) / 255) *
              al +
            (1 - al);
        return 1 - clamp((raw - 0.5) * contraste + 0.5);
      };
    q.fillStyle = p.colorOscuro || '#111111';
    if (modo === 'Puntos') {
      q.beginPath();
      for (let v = -diag; v <= diag; v += cell)
        for (let u = -diag; u <= diag; u += cell) {
          const sx = cx + u * ca - v * sa,
            sy = cy + u * sa + v * ca;
          if (sx < -cell || sx > RW + cell || sy < -cell || sy > RH + cell)
            continue;
          const r = sampleDark(sx, sy) * cell * 0.52;
          if (r > 0.35 * rz) {
            q.moveTo(sx + r, sy);
            q.arc(sx, sy, r, 0, T);
          }
        }
      q.fill();
    } else {
      const passes = modo === 'Trama cruzada' ? [ang, ang + PI / 2] : [ang],
        cellW = cell * 1.04,
        halfW = cell * 0.52;
      for (const passAng of passes) {
        const pca = cos(passAng),
          psa = sin(passAng);
        q.save();
        q.translate(cx, cy);
        q.rotate(passAng);
        for (let v = -diag; v <= diag; v += cell)
          for (let u = -diag; u <= diag; u += cell) {
            const sx = cx + u * pca - v * psa,
              sy = cy + u * psa + v * pca;
            if (sx < -cell || sx > RW + cell || sy < -cell || sy > RH + cell)
              continue;
            const dVal = sampleDark(sx, sy);
            if (dVal < 0.05) continue;
            const thickness = dVal * cell * 0.85;
            q.fillRect(u - halfW, v - thickness * 0.5, cellW, thickness);
          }
        q.restore();
      }
    }
    return { I: q.canvas };
  }

  if (id === 46) {
    if (!a || W <= 0 || H <= 0) return { I: q.canvas };
    const sLayer = layer(c, RW, RH, 'other');
    if (!sLayer) return { I: q.canvas };
    paint(sLayer, a, W, H);
    const srcC = sLayer.canvas,
      modo = p.modo || 'Mosaico',
      nx = Math.max(1, round(p.repeticionesX ?? 3)),
      ny = Math.max(1, round(p.repeticionesY ?? 3)),
      rot = (p.rotación || 0) * R,
      off = p.desfase || 0;
    if (modo === 'Caleidoscopio') {
      const sectors = Math.max(2, nx * 2),
        wedge = T / sectors,
        rad = hypot(RW, RH);
      for (let k = 0; k < sectors; k++) {
        q.save();
        q.translate(RW / 2, RH / 2);
        q.rotate(k * wedge + rot);
        q.beginPath();
        q.moveTo(0, 0);
        q.arc(0, 0, rad, -wedge * 0.52, wedge * 0.52);
        q.closePath();
        q.clip();
        if (k % 2) q.scale(1, -1);
        q.drawImage(srcC, -RW / 2 + off * RW * 0.25, -RH / 2, RW, RH);
        q.restore();
      }
    } else if (modo === 'Bandas') {
      const ch = RH / ny;
      for (let iy = 0; iy < ny; iy++) {
        const shift = mod(
          (iy % 2 ? -1 : 1) * off * RW + iy * 0.15 * RW * +!!off,
          RW,
        );
        q.save();
        q.beginPath();
        q.rect(0, iy * ch, RW, ch + 0.5);
        q.clip();
        q.translate(RW / 2, iy * ch + ch / 2);
        if (rot) q.rotate(rot);
        if (iy % 2) q.scale(-1, 1);
        q.drawImage(srcC, -RW / 2 + shift, -ch / 2, RW, ch);
        q.drawImage(srcC, -RW / 2 + shift - RW, -ch / 2, RW, ch);
        q.restore();
      }
    } else {
      const cw = RW / nx,
        ch = RH / ny,
        mirror = modo === 'Espejo XY';
      for (let iy = 0; iy < ny; iy++) {
        const rowShift = !mirror && iy % 2 ? off * cw : 0;
        for (let ix = -1; ix <= nx; ix++) {
          if (ix < 0 && !rowShift) continue;
          q.save();
          q.translate((ix + 0.5) * cw + rowShift, (iy + 0.5) * ch);
          if (rot) q.rotate(rot);
          if (mirror) q.scale(ix % 2 ? -1 : 1, iy % 2 ? -1 : 1);
          q.drawImage(srcC, -cw / 2, -ch / 2, cw, ch);
          q.restore();
        }
      }
    }
    return { I: q.canvas };
  }

  if (id === 32 && (p.desenfoqueDireccional || p.invertir))
    q.filter = `blur(${p.desenfoqueDireccional * rz}px) invert(${+p.invertir})`;

  if (id === 25 && c.prev && c.lastFrame === session.frame - 1) {
    if (W <= 0 || H <= 0) return { I: q.canvas };
    q.save();
    q.globalAlpha = p.decaimiento;
    q.translate(RW / 2 + p.dx * rz, RH / 2 + p.dy * rz);
    q.rotate(p.rotación * R);
    q.scale(p.zoom, p.zoom);
    q.drawImage(c.prev, -RW / 2, -RH / 2, RW, RH);
    q.restore();
    q.globalCompositeOperation = blend(p.modoFusión);
  }

  paint(q, a, W, H);
  if (id === 32) q.filter = 'none';

  if (id === 22) {
    if (W <= 0 || H <= 0) return { I: q.canvas };
    let r = layer(c, RW, RH, 'other');
    if (r) {
      paint(r, b, W, H);
      q.globalCompositeOperation = blend(p.modo);
      q.globalAlpha = p.opacidadB;
      q.drawImage(r.canvas, 0, 0, RW, RH);
    }
  }

  if (id === 25) {
    let old = c.prev;
    c.prev = q.canvas;
    c.buf = old;
    c.lastFrame = session.frame;
  }

  if (id === 49) {
    if (W <= 0 || H <= 0) return { I: q.canvas };
    const m = clamp(p.margen ?? 64, 0, Math.min(W, H) * 0.45),
      alpha = clamp(p.opacidad ?? 1, 0, 1),
      forma = p.forma || 'Marco',
      bw = p.grosorBorde ?? 2,
      colM = p.colorMarco || '#111111',
      colB = p.colorBorde || '#60e4cc';
    q.save();
    if (rz !== 1) q.scale(rz, rz);
    q.globalAlpha = alpha;
    q.fillStyle = colM;
    q.strokeStyle = colB;
    q.lineWidth = bw;
    if (forma === 'Franjas') {
      q.fillRect(0, 0, W, m);
      q.fillRect(0, H - m, W, m);
      if (bw > 0) {
        q.beginPath();
        q.moveTo(0, m);
        q.lineTo(W, m);
        q.moveTo(0, H - m);
        q.lineTo(W, H - m);
        q.stroke();
      }
    } else if (forma === 'Círculo') {
      const r = Math.max(10, Math.min(W, H) / 2 - m);
      q.beginPath();
      q.rect(0, 0, W, H);
      q.arc(W / 2, H / 2, r, 0, T, true);
      q.fill('evenodd');
      if (bw > 0) {
        q.beginPath();
        q.arc(W / 2, H / 2, r, 0, T);
        q.stroke();
      }
    } else if (forma === 'Arco') {
      const r = Math.max(10, (W - 2 * m) / 2),
        cy = m + r;
      q.beginPath();
      q.rect(0, 0, W, H);
      q.moveTo(m, H - m);
      q.lineTo(m, cy);
      q.arc(W / 2, cy, r, PI, 0, false);
      q.lineTo(W - m, H - m);
      q.closePath();
      q.fill('evenodd');
      if (bw > 0) {
        q.beginPath();
        q.moveTo(m, H - m);
        q.lineTo(m, cy);
        q.arc(W / 2, cy, r, PI, 0, false);
        q.lineTo(W - m, H - m);
        q.closePath();
        q.stroke();
      }
    } else {
      q.beginPath();
      q.rect(0, 0, W, H);
      q.rect(m, m, W - 2 * m, H - 2 * m);
      q.fill('evenodd');
      if (bw > 0) q.strokeRect(m, m, W - 2 * m, H - 2 * m);
    }
    if (p.marcasRegistro) {
      const tick = Math.max(8, m * 0.35),
        gap = 6;
      q.lineWidth = Math.max(1, bw || 1);
      q.strokeStyle = colB;
      q.beginPath();
      for (const [cx, cy, sx, sy] of [
        [m, m, -1, -1],
        [W - m, m, 1, -1],
        [m, H - m, -1, 1],
        [W - m, H - m, 1, 1],
      ]) {
        q.moveTo(cx + sx * gap, cy);
        q.lineTo(cx + sx * (gap + tick), cy);
        q.moveTo(cx, cy + sy * gap);
        q.lineTo(cx, cy + sy * (gap + tick));
      }
      q.moveTo(W / 2 - tick * 0.5, m * 0.5);
      q.lineTo(W / 2 + tick * 0.5, m * 0.5);
      q.moveTo(W / 2, m * 0.5 - tick * 0.5);
      q.lineTo(W / 2, m * 0.5 + tick * 0.5);
      q.moveTo(W / 2 - tick * 0.5, H - m * 0.5);
      q.lineTo(W / 2 + tick * 0.5, H - m * 0.5);
      q.moveTo(W / 2, H - m * 0.5 - tick * 0.5);
      q.lineTo(W / 2, H - m * 0.5 + tick * 0.5);
      q.stroke();
    }
    q.restore();
    return { I: q.canvas };
  }

  if (id === 32 && a) {
    if (W <= 0 || H <= 0) return { I: q.canvas };
    if (p.resplandor) {
      const gLayer = layer(c, RW, RH, 'glow');
      if (gLayer) {
        gLayer.drawImage(q.canvas, 0, 0);
        q.save();
        q.globalCompositeOperation = 'screen';
        q.globalAlpha = clamp(p.resplandor / 2, 0, 1);
        q.filter = `blur(${Math.max(1, round(12 * rz))}px)`;
        q.drawImage(gLayer.canvas, 0, 0);
        q.restore();
        q.filter = 'none';
      }
    }
    if (p.aberraciónCromática || p.umbralBinario || p.ditheringBayer) {
      let img = q.getImageData(0, 0, RW, RH),
        v = img.data,
        xOffset = round(p.aberraciónCromática * rz * cos(p.ángulo * R)),
        yOffset = round(p.aberraciónCromática * rz * sin(p.ángulo * R)),
        doChroma = xOffset !== 0 || yOffset !== 0,
        doThresh = !!(p.umbralBinario || p.ditheringBayer),
        dither = !!p.ditheringBayer,
        nivel = p.nivel;
      const nivelInt = nivel * 765;
      if (doChroma) {
        if (!session.scratch32 || session.scratch32.length < v.length)
          session.scratch32 = new Uint8ClampedArray(v.length);
        let orig = session.scratch32;
        orig.set(v);
        const cx = RW * 0.5,
          cy = RH * 0.5,
          radAmp = p.aberraciónCromática * rz * 0.65,
          dirX = xOffset * 0.55,
          dirY = yOffset * 0.55,
          invCx = cx > 0 ? 1 / cx : 0,
          invCy = cy > 0 ? 1 / cy : 0;
        for (let y = 0; y < RH; y++) {
          const dyN = (y - cy) * invCy,
            yShift = round(dirY + dyN * radAmp),
            ry = y + yShift < 0 ? 0 : y + yShift >= RH ? RH - 1 : y + yShift,
            by = y - yShift < 0 ? 0 : y - yShift >= RH ? RH - 1 : y - yShift,
            rRow = ry * RW,
            bRow = by * RW,
            row = y * RW,
            bayerRow = (y & 3) << 2;
          for (let x = 0; x < RW; x++) {
            const dxN = (x - cx) * invCx,
              xShift = round(dirX + dxN * radAmp),
              i = row + x,
              p4 = i << 2,
              rx = x + xShift < 0 ? 0 : x + xShift >= RW ? RW - 1 : x + xShift,
              bx = x - xShift < 0 ? 0 : x - xShift >= RW ? RW - 1 : x - xShift,
              r = orig[(rRow + rx) << 2],
              bCh = orig[((bRow + bx) << 2) + 2];
            if (doThresh) {
              const th = dither
                  ? bayer[(x & 3) + bayerRow] * 47.8125
                  : nivelInt,
                bin = r + v[p4 + 1] + bCh > th ? 255 : 0;
              v[p4] = v[p4 + 1] = v[p4 + 2] = bin;
            } else {
              v[p4] = r;
              v[p4 + 2] = bCh;
            }
          }
        }
      } else if (doThresh) {
        for (let y = 0; y < RH; y++) {
          const row = y * RW,
            bayerRow = (y & 3) << 2;
          for (let x = 0; x < RW; x++) {
            const p4 = (row + x) << 2,
              th = dither ? bayer[(x & 3) + bayerRow] * 47.8125 : nivelInt,
              bin = v[p4] + v[p4 + 1] + v[p4 + 2] > th ? 255 : 0;
            v[p4] = v[p4 + 1] = v[p4 + 2] = bin;
          }
        }
      }
      q.putImageData(img, 0, 0);
    }
  }
  return { I: q.canvas };
}

export { evaluate };
