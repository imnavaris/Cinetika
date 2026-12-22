export function validProject(p, idx = (n) => n) {
  return (
    !!p &&
    !!p.schemaVersion &&
    Number.isInteger(p.canvas?.width) &&
    Number.isInteger(p.canvas.height) &&
    Math.min(p.canvas.width, p.canvas.height) >= 1 &&
    Math.max(p.canvas.width, p.canvas.height) <= 5000 &&
    Number.isFinite(p.canvas.fps) &&
    p.canvas.fps > 0 &&
    Number.isFinite(p.canvas.loopDuration) &&
    p.canvas.loopDuration > 0 &&
    Array.isArray(p.graph?.nodes) &&
    Array.isArray(p.graph?.connections) &&
    p.graph.nodes.every(
      (n) =>
        idx(n) >= 0 &&
        /^[\w-]+$/.test(n.id) &&
        Number.isFinite(n.x) &&
        Number.isFinite(n.y),
    ) &&
    p.graph.connections.every(
      (e) =>
        p.graph.nodes.some((n) => n.id === e.fromNode) &&
        p.graph.nodes.some((n) => n.id === e.toNode),
    ) &&
    p.graph.nodes.every((n) =>
      Object.values(n.links || {}).every((id) =>
        p.graph.nodes.some((v) => v.id === id),
      ),
    ) &&
    Array.isArray(p.timeline?.tracks) &&
    p.timeline.tracks.every(
      (t) =>
        Array.isArray(t.keys) &&
        t.keys.every((k) => Number.isFinite(k.t) && Number.isFinite(k.v)),
    ) &&
    !!p.charOverrides &&
    Object.keys(p.charOverrides).every((k) => /^[\w-]+$/.test(k)) &&
    Array.isArray(p.projection?.corners) &&
    p.projection.corners.every(
      (a) => Array.isArray(a) && a.length === 2 && a.every(Number.isFinite),
    ) &&
    (p.projection.fadeSec === undefined || Number.isFinite(p.projection.fadeSec)) &&
    p.graph.nodes.every(
      (n) => !n.params?.colorBorde || /^#[a-f0-9]{6}$/i.test(n.params.colorBorde),
    )
  );
}