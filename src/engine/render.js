import { GlyphSet, fontStr } from './glyphs.js';
import { PathSet, Field2D } from '../geometria.js';
import { floor, canvas, ctx, now } from '../ui/base.js';
import { paint, layer } from './layers.js';
import { session } from '../session.js';
import { time, edges, order, resolve, find } from './graph.js';
import { beginFrame } from './memory.js';
import { idx, inputIndex, outType, def } from '../grafos.js';
import { leerLink } from '../automatizacion.js';
import { evaluate } from './evaluate.js';
import { override } from './physics.js';
import { lerp } from '../primitivas.js';
import { cssv } from './fonts.js';
import { scope } from '../ui/previews.js';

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

const IN_BY_ID = {
  36: 'SF',
  37: 'F',
  38: 'P',
  39: 'PF',
  40: 'PP',
  41: 'G',
  42: 'G',
  43: 'GS',
  44: 'G',
  45: 'I',
  46: 'I',
  47: 'S',
  48: 'S',
  49: 'I',
};

function opId(n) {
  const i = idx(n);
  return i >= 0 ? i : (NEW_IDS[n?.type] ?? -1);
}

function combinarValores(valores, tipo, W, H, cache, slot = 0) {
  let list = valores.filter((v) => v != null);
  if (list.length < 2) return list[0];
  if (tipo === 'G' && list.every((v) => v instanceof GlyphSet)) {
    let g = new GlyphSet();
    for (let v of list) g.append(v);
    return g;
  }
  if (tipo === 'P' && list.every((v) => v instanceof PathSet)) {
    let p = new PathSet();
    for (let v of list)
      for (let path of v.paths) {
        p.paths.push(path);
        p.length += path.totalLen;
      }
    return p;
  }
  if (tipo === 'F' && list.every((v) => v instanceof Field2D)) {
    let f = new Field2D(list[0].width, list[0].height);
    for (let i = 0; i < f.data.length; i++) {
      let sum = 0;
      for (let v of list) {
        if (v.width === f.width && v.height === f.height) sum += v.data[i];
        else
          sum += v.sampleBilinear(
            (i % f.width) / Math.max(1, f.width - 1),
            floor(i / f.width) / Math.max(1, f.height - 1),
          );
      }
      f.data[i] = sum / list.length;
    }
    return f;
  }
  if (
    (tipo === 'I' || tipo === 'A') &&
    list.every(
      (v) => v instanceof GlyphSet || typeof v?.getContext === 'function',
    )
  ) {
    const rz = Math.max(1, session.exportScale || 1),
      RW = Math.round(W * rz),
      RH = Math.round(H * rz);
    const q = cache
      ? layer(cache, RW, RH, slot === 0 ? 'combineBuf' : 'combineBuf_' + slot)
      : ctx(canvas(RW, RH));
    if (!q) return null;
    q.imageSmoothingEnabled = true;
    if ('imageSmoothingQuality' in q) q.imageSmoothingQuality = 'high';
    for (let v of list) {
      if (v instanceof GlyphSet) paint(q, v, W, H);
      else q.drawImage(v, 0, 0, RW, RH);
    }
    return q.canvas;
  }
  if (tipo === 'S') return list.reduce((a, v) => a + (+v || 0), 0);
  return list.at(-1);
}

function run(force = false) {
  let { width: W, height: H, loopDuration } = session.project.canvas,
    t = time(),
    changed = new Set(),
    list = order() || [],
    target = session.project.graph.displayNodeId;
  const incoming = new Map(),
    byId = new Map(),
    history = [];
  for (const n of list) {
    byId.set(n.id, n);
    incoming.set(n.id, []);
    for (const l of Object.values(n.links || {}))
      if (l?.delayed) history.push({ delayed: true, fromNode: l.source });
  }
  for (const edge of edges()) {
    if (edge.patch) continue;
    incoming.get(edge.toNode)?.push(edge);
    if (edge.delayed) history.push(edge);
  }
  const memory = beginFrame(session.cache, session.frame, history);
  for (let n of list) {
    let i = opId(n),
      c = session.cache.get(n.id) || {},
      ins = incoming.get(n.id),
      p = resolve(n, t % loopDuration),
      hasActiveLinks = Object.values(n.links || {}).some(
        (raw) => leerLink(raw)?.enabled,
      ),
      hasActiveTracks = session.project.timeline.tracks.some(
        (a) => a.nodeId === n.id && !a.muted,
      ),
      dynamic =
        ins.some((e) => e.delayed) ||
        [13, 17, 25, 26, 27, 28, 29, 36, 47, 48].includes(i) ||
        (i === 4 && p.velocidad) ||
        (i === 39 && p.velocidad) ||
        p.animarSemilla ||
        p.textura === 'Grano fílmico' ||
        hasActiveTracks ||
        hasActiveLinks;
    if (
      c.ready &&
      (n.locked ||
        (!force && !dynamic && !ins.some((e) => changed.has(e.fromNode))))
    )
      continue;
    let st = now(),
      A = [],
      source,
      entradas = new Map();
    for (let e of ins) {
      let h = e.delayed ? memory?.read(e) : session.cache.get(e.fromNode),
        k = inputIndex(n, e);
      if (k < 0) continue;
      if (!entradas.has(k)) entradas.set(k, []);
      entradas.get(k).push(h?.[outType(byId.get(e.fromNode), e)]);
      if (k === 0 && !source) source = h?.glyphs;
    }
    const inTypes = def(n)?.inputs ?? IN_BY_ID[i] ?? '';
    for (let [k, valores] of entradas)
      A[k] = combinarValores(valores, inTypes[k], W, H, c, k);

    try {
      let result = evaluate(n, c, p, A, t, W, H);
      if (
        result.G &&
        i === 20 &&
        Object.keys(session.project.charOverrides || {}).length
      )
        override(result.G, p.factorGlobal);
      Object.assign(c, { G: null, I: null, F: null, P: null, S: null }, result);
      c.glyphs = result.G || source;
      c.ready = true;
      c.error = '';
    } catch (err) {
      c.error = err.message;
      console.warn(err);
    }
    c.ms = now() - st;
    c.avg = lerp(c.avg ?? c.ms, c.ms, 2 / 16);
    session.cache.set(n.id, c);
    changed.add(n.id);
  }
  memory?.capture((data) => {
    const frozen = { S: data.S };
    if (data.G)
      frozen.G = new GlyphSet(Math.max(16, data.G.count)).copyFrom(data.G);
    if (data.F) {
      const f = new Field2D(data.F.width, data.F.height);
      f.data.set(data.F.data);
      frozen.F = f;
    }
    if (data.P) {
      const p = new PathSet();
      p.length = data.P.length;
      p.paths = data.P.paths.map((path) => ({
        points: path.points.slice(),
        cumLen: path.cumLen.slice(),
        totalLen: path.totalLen,
        closed: path.closed,
      }));
      frozen.P = p;
    }
    frozen.glyphs = frozen.G;
    if (data.I) {
      const image = canvas(data.I.width, data.I.height),
        iq = ctx(image);
      if (iq) {
        iq.drawImage(data.I, 0, 0);
        frozen.I = image;
      }
    }
    return frozen;
  });
  let r =
    session.cache.get(target) ||
    session.cache.get(find(33)?.id) ||
    session.cache.get(list.at(-1)?.id) ||
    {};
  session.finalG = r.glyphs || new GlyphSet();
  if (!find(20) && Object.keys(session.project.charOverrides || {}).length)
    override(session.finalG, 1);
  session.output = r.I || r.G || r.P || r.F || r.S;
  if (r.S != null) {
    let q = layer(r, W, H, 'signalPreview');
    if (q) {
      q.fillStyle = cssv('--bg-panel');
      q.fillRect(0, 0, W, H);
      q.save();
      q.translate(0, H * 0.22);
      q.scale(W / 720, (H * 0.48) / 256);
      let plot = (r.plot ??= canvas(720, 256));
      const pq = ctx(plot);
      if (pq) scope(pq, r.history || [r.S]);
      q.drawImage(plot, 0, 0);
      q.restore();
      q.fillStyle = cssv('--fam-expr');
      q.textAlign = 'center';
      q.font = fontStr('Inter', 500, W * 0.065);
      q.fillText(r.S.toFixed(4), W / 2, H * 0.83);
      session.output = q.canvas;
    }
  }
  return session.output;
}

export { run };
