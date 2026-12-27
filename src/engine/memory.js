// El historial se limita a cada caché de render, de modo que miniaturas, exportación y reproducción
// en vivo no se contaminen entre sí. Solo se puede muestrear el cuadro completo anterior.
const history = new WeakMap();
export function beginFrame(cache, frame, connections) {
  const delayed = connections.filter((e) => e.delayed && !e.patch);
  if (!delayed.length) {
    history.delete(cache);
    return null;
  }
  const last = history.get(cache);
  const previous =
    last?.frame === frame
      ? last.previous
      : last?.frame === frame - 1
        ? last.current
        : new Map();
  const current = new Map();
  history.set(cache, { frame, previous, current });
  return {
    read: (e) => previous.get(e.fromNode),
    capture(copy) {
      for (const e of delayed) {
        if (current.has(e.fromNode)) continue;
        const data = cache.get(e.fromNode);
        if (data) current.set(e.fromNode, copy(data));
      }
    },
  };
}

export function previousSignal(cache, id) {
  return history.get(cache)?.previous.get(id)?.S;
}
