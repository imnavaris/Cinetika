import {
  types,
  def,
  outType,
  inputIndex,
  fits,
  ordenar,
  linkSource,
} from './grafos.js';

export function validProject(p, idx = (n) => types.indexOf(n?.type)) {
  try {
    if (!p || typeof p !== 'object' || !p.schemaVersion) return false;
    const { canvas, graph, timeline, charOverrides, projection } = p;
    if (
      !canvas ||
      !Number.isInteger(canvas.width) ||
      !Number.isInteger(canvas.height) ||
      Math.min(canvas.width, canvas.height) < 1 ||
      Math.max(canvas.width, canvas.height) > 5000 ||
      !Number.isFinite(canvas.fps) ||
      canvas.fps <= 0 ||
      !Number.isFinite(canvas.loopDuration) ||
      canvas.loopDuration <= 0 ||
      !graph ||
      !Array.isArray(graph.nodes) ||
      !Array.isArray(graph.connections)
    )
      return false;
    if (
      canvas.bpm !== undefined &&
      (typeof canvas.bpm !== 'number' ||
        !Number.isFinite(canvas.bpm) ||
        canvas.bpm <= 0)
    )
      return false;
    if (
      canvas.loopIn != null &&
      (!Number.isFinite(canvas.loopIn) ||
        canvas.loopIn < 0 ||
        canvas.loopIn >= canvas.loopDuration)
    )
      return false;
    if (
      canvas.loopOut != null &&
      (!Number.isFinite(canvas.loopOut) ||
        canvas.loopOut <= 0 ||
        canvas.loopOut > canvas.loopDuration)
    )
      return false;
    if (
      canvas.loopIn != null &&
      canvas.loopOut != null &&
      canvas.loopIn >= canvas.loopOut
    )
      return false;

    const resolveIdx = (n) => {
      const v = typeof idx === 'function' ? idx(n) : idx?.[n?.type];
      return Number.isInteger(v) && v >= 0 ? v : -1;
    };

    const nodes = graph.nodes,
      connections = graph.connections,
      ids = new Set();
    for (const n of nodes) {
      if (
        !n ||
        typeof n !== 'object' ||
        typeof n.id !== 'string' ||
        !/^[\w-]+$/.test(n.id) ||
        ids.has(n.id) ||
        resolveIdx(n) < 0 ||
        !Number.isFinite(n.x) ||
        !Number.isFinite(n.y)
      )
        return false;
      ids.add(n.id);
      if (
        n.params != null &&
        (typeof n.params !== 'object' || Array.isArray(n.params))
      )
        return false;
      if (
        n.width != null &&
        (!Number.isFinite(n.width) || n.width < 164 || n.width > 560)
      )
        return false;
      if (
        n.height != null &&
        (!Number.isFinite(n.height) || n.height < 112 || n.height > 420)
      )
        return false;
      if (n.params?.colorBorde && !/^#[a-f0-9]{6}$/i.test(n.params.colorBorde))
        return false;
      if (n.links != null) {
        if (typeof n.links !== 'object' || Array.isArray(n.links)) return false;
        for (const v of Object.values(n.links)) {
          if (typeof v === 'string') continue;
          if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
          if (typeof v.source !== 'string') return false;
          for (const f of ['amount', 'offset'])
            if (v[f] !== undefined && !Number.isFinite(v[f])) return false;
          if (v.mode !== undefined && v.mode !== 'sum' && v.mode !== 'set')
            return false;
          if (v.delayed !== undefined && typeof v.delayed !== 'boolean')
            return false;
          if (v.enabled !== undefined && typeof v.enabled !== 'boolean')
            return false;
        }
      }
    }
    for (const n of nodes)
      for (const raw of Object.values(n.links || {})) {
        const id = linkSource(raw);
        if (!id || !ids.has(id)) return false;
      }
    for (const e of connections) {
      if (!e || typeof e !== 'object') return false;
      const a = nodes.find((n) => n.id === e.fromNode),
        b = nodes.find((n) => n.id === e.toNode);
      if (!a || !b) return false;
      const bDef = def(b),
        output = outType(a, e),
        input = inputIndex(b, e);
      if (e.delayed !== undefined && typeof e.delayed !== 'boolean')
        return false;
      if (
        !bDef ||
        !output ||
        input < 0 ||
        (!fits(output, bDef.inputs[input]) && e.patch !== true)
      )
        return false;
    }
    if (!ordenar(nodes, connections)) return false;
    if (!timeline || !Array.isArray(timeline.tracks)) return false;
    for (const t of timeline.tracks) {
      if (
        !t ||
        typeof t !== 'object' ||
        !Array.isArray(t.keys) ||
        typeof t.key !== 'string' ||
        t.key.length === 0
      )
        return false;
      if (t.nodeId !== undefined && !ids.has(t.nodeId)) return false;
      if (t.muted !== undefined && typeof t.muted !== 'boolean') return false;
      for (const k of t.keys)
        if (
          !k ||
          typeof k !== 'object' ||
          !Number.isFinite(k.t) ||
          !Number.isFinite(k.v)
        )
          return false;
    }
    if (
      !charOverrides ||
      typeof charOverrides !== 'object' ||
      Array.isArray(charOverrides)
    )
      return false;
    for (const [k, v] of Object.entries(charOverrides))
      if (
        !/^[\w-]+$/.test(k) ||
        !v ||
        typeof v !== 'object' ||
        Array.isArray(v)
      )
        return false;
    if (!projection || !Array.isArray(projection.corners)) return false;
    for (const a of projection.corners)
      if (
        !Array.isArray(a) ||
        a.length !== 2 ||
        !a.every((v) => Number.isFinite(v))
      )
        return false;
    if (
      projection.fadeSec !== undefined &&
      !Number.isFinite(projection.fadeSec)
    )
      return false;
    return true;
  } catch {
    return false;
  }
}
