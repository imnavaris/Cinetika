import { GlyphSet, fontStr } from './glyphs.js';
import { PathSet, Field2D } from '../geometria.js';
import { floor, canvas, ctx, now, copy } from '../ui/base.js';
import { paint, layer } from './layers.js';
import { session } from '../session.js';
import { time, edges, order, resolve, find } from './graph.js';
import { beginFrame } from './memory.js';
import { idx, inputIndex, outType, def } from '../grafos.js';
import { evaluate } from './evaluate.js';
import { override } from './physics.js';
import { lerp } from '../primitivas.js';
import { cssv } from './fonts.js';
import { scope } from '../ui/previews.js';

function combinarValores(valores, tipo, W, H) {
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
    let c = canvas(W, H),
      q = ctx(c);
    for (let v of list) {
      if (v instanceof GlyphSet) paint(q, v, W, H);
      else q.drawImage(v, 0, 0, W, H);
    }
    return c;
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
    let i = idx(n),
      c = session.cache.get(n.id) || {},
      ins = incoming.get(n.id),
      p = resolve(n, t % loopDuration),
      dynamic =
        ins.some((e) => e.delayed) ||
        [13, 17, 25, 26, 27, 28, 29].includes(i) ||
        (i === 4 && p.velocidad) ||
        p.animarSemilla ||
        p.textura === 'Grano fílmico' ||
        session.project.timeline.tracks.some((a) => a.nodeId === n.id) ||
        n.links;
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
    for (let [k, valores] of entradas)
      A[k] = combinarValores(valores, def(n).inputs[k], W, H);

    try {
      let result = evaluate(n, c, p, A, t, W, H);
      if (
        result.G &&
        i === 20 &&
        Object.keys(session.project.charOverrides).length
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
    for (const k of ['G', 'F', 'P']) {
      if (data[k])
        frozen[k] = Object.assign(
          Object.create(Object.getPrototypeOf(data[k])),
          copy(data[k]),
        );
    }
    frozen.glyphs = frozen.G;
    if (data.I) {
      const image = canvas(data.I.width, data.I.height);
      ctx(image).drawImage(data.I, 0, 0);
      frozen.I = image;
    }
    return frozen;
  });
  let r =
    session.cache.get(target) ||
    session.cache.get(find(33)?.id) ||
    session.cache.get(list.at(-1)?.id) ||
    {};
  session.finalG = r.glyphs || new GlyphSet();
  if (!find(20) && Object.keys(session.project.charOverrides).length)
    override(session.finalG, 1);
  session.output = r.I || r.G || r.P || r.F || r.S;
  if (r.S != null) {
    let q = layer(r, W, H, 'signalPreview');
    q.fillStyle = cssv('--bg-panel');
    q.fillRect(0, 0, W, H);
    q.save();
    q.translate(0, H * 0.22);
    q.scale(W / 720, (H * 0.48) / 256);
    let plot = (r.plot ??= canvas(720, 256));
    scope(ctx(plot), r.history || [r.S]);
    q.drawImage(plot, 0, 0);
    q.restore();
    q.fillStyle = cssv('--fam-expr');
    q.textAlign = 'center';
    q.font = fontStr('Inter', 500, W * 0.065);
    q.fillText(r.S.toFixed(4), W / 2, H * 0.83);
    session.output = q.canvas;
  }
  return session.output;
}

export { run };
