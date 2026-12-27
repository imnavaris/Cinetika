import { session } from '../session.js';
import { msg, copy } from '../ui/base.js';
import { node, edges, make, connect } from '../engine/graph.js';
import { idx, inputIndex, outType } from '../grafos.js';
import { push, changed } from './persistence.js';
import { sound } from '../media/audio.js';
import { refresh } from './selection.js';

function copiarSeleccion() {
  const ids = session.graphSel.size
    ? [...session.graphSel]
    : session.selected
      ? [session.selected]
      : [];
  const nodos = ids.map((id) => copy(node(id))).filter(Boolean);
  if (!nodos.length) return msg('Seleccioná nodos primero');
  const idSet = new Set(nodos.map((n) => n.id));
  session.portapapeles = {
    nodos,
    aristas: edges()
      .filter((e) => idSet.has(e.fromNode) && idSet.has(e.toNode))
      .map((e) => ({
        fromNode: e.fromNode,
        fromPort: e.fromPort,
        fromIndex: e.fromIndex,
        toNode: e.toNode,
        toPort: e.toPort,
        toIndex: e.toIndex,
        patch: !!e.patch,
        delayed: !!e.delayed,
      })),
  };
  msg(
    nodos.length + (nodos.length === 1 ? ' nodo copiado' : ' nodos copiados'),
  );
}

function pegar() {
  if (!session.portapapeles?.nodos.length) return msg('Portapapeles vacío');
  push();
  const mapa = {},
    nuevos = [],
    origenes = new Map();
  for (const v of session.portapapeles.nodos) {
    const op = idx(v);
    if (op < 0) continue;
    const n = make(op, v.params);
    n.x = (v.x ?? 0) + 40;
    n.y = (v.y ?? 0) + 40;
    if (v.bypass) n.bypass = true;
    if (v.locked) n.locked = true;
    if (v.width) n.width = v.width;
    if (v.height) n.height = v.height;
    mapa[v.id] = n.id;
    origenes.set(v.id, v);
    nuevos.push(n);
  }
  if (!nuevos.length) return msg('Portapapeles vacío');
  for (const e of session.portapapeles.aristas) {
    const original = node(e.fromNode) || origenes.get(e.fromNode),
      origen = node(mapa[e.fromNode]),
      destino = node(mapa[e.toNode]);
    if (!original || !origen || !destino) continue;
    connect(
      origen,
      destino,
      inputIndex(destino, e),
      outType(original, e),
      true,
      true,
    );
  }
  session.selected = nuevos[0].id;
  session.selection = [];
  session.graphSel = new Set(nuevos.map((n) => n.id));
  sound('node_add');
  refresh();
  changed();
}

export { copiarSeleccion, pegar };
