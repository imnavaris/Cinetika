import { session } from '../session.js';
import { msg, copy } from '../ui/base.js';
import { node, edges, make, connect } from '../engine/graph.js';
import { push, changed } from './persistence.js';
import { idx, inputIndex, outType } from '../grafos.js';
import { sound } from '../media/audio.js';
import { refresh } from './selection.js';

function copiarSeleccion() {
  if (!session.selection.length) return msg('Seleccioná nodos primero');
  session.portapapeles = {
    nodos: session.selection.map((id) => copy(node(id))).filter(Boolean),
    aristas: edges()
      .filter(
        (e) =>
          session.selection.includes(e.fromNode) &&
          session.selection.includes(e.toNode),
      )
      .map((e) => ({
        fromNode: e.fromNode,
        fromPort: e.fromPort,
        fromIndex: e.fromIndex,
        toNode: e.toNode,
        toPort: e.toPort,
        toIndex: e.toIndex,
      })),
  };
  msg(session.selection.length + ' nodos copiados');
}

function pegar() {
  if (!session.portapapeles?.nodos.length) return msg('Portapapeles vacío');
  push();
  let mapa = {},
    nuevos = [];
  for (let v of session.portapapeles.nodos) {
    let n = make(idx(v), v.params);
    n.x = v.x + 40;
    n.y = v.y + 40;
    mapa[v.id] = n.id;
    nuevos.push(n);
  }
  for (let e of session.portapapeles.aristas) {
    let original = node(e.fromNode),
      destino = node(mapa[e.toNode]);
    if (!original || !destino) continue;
    connect(
      node(mapa[e.fromNode]),
      destino,
      inputIndex(destino, e),
      outType(original, e),
      true,
      true,
    );
  }
  session.selected = nuevos[0].id;
  session.selection = nuevos.map((n) => n.id);
  sound('node_add');
  refresh();
  changed();
}

export { copiarSeleccion, pegar };
