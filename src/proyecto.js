import { types, def, outType, inputIndex, fits, ordenar } from './grafos.js';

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
        idx(n) < 0 ||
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
      if (n.params?.colorBorde && !/^#[a-f0-9]{6}$/i.test(n.params.colorBorde))
        return false;
      if (n.links != null) {
        if (typeof n.links !== 'object' || Array.isArray(n.links)) return false;
        for (const id of Object.values(n.links))
          if (typeof id !== 'string') return false;
      }
    }
    for (const n of nodes)
      for (const id of Object.values(n.links || {}))
        if (!ids.has(id)) return false;
    for (const e of connections) {
      if (!e || typeof e !== 'object') return false;
      const a = nodes.find((n) => n.id === e.fromNode),
        b = nodes.find((n) => n.id === e.toNode);
      if (!a || !b) return false;
      const output = outType(a, e),
        input = inputIndex(b, e);
      if (!output || input < 0 || !fits(output, def(b).inputs[input]))
        return false;
    }
    if (!ordenar(nodes, connections)) return false;
    if (!timeline || !Array.isArray(timeline.tracks)) return false;
    for (const t of timeline.tracks) {
      if (!t || typeof t !== 'object' || !Array.isArray(t.keys)) return false;
      if (t.nodeId !== undefined && !ids.has(t.nodeId)) return false;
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
