import { push, changed } from './persistence.js';
import {
  sel,
  find,
  make,
  node,
  edges,
  nodes,
  connect,
  order,
} from '../engine/graph.js';
import { def, idx, fits, inputIndex } from '../grafos.js';
import { session } from '../session.js';
import { layout } from './examples.js';
import { selectNode, refresh } from './selection.js';
import { fitGraph } from '../ui/graph.js';
import { sound } from '../media/audio.js';
import { copy, msg } from '../ui/base.js';

function add(i, x, y, dup) {
  push();
  let prev = sel(),
    end = find(33),
    paperNode = find(31),
    n = make(i, dup ? dup.params : {}),
    A = def(n).inputs,
    outs = [...def(n).outputs],
    oldTarget = node(session.project.graph.displayNodeId);
  if (!dup && i !== 35) {
    const downstream = edges().find(
      (e) => e.fromNode === prev?.id && idx(node(e.toNode)) === 8,
    );
    if (downstream && A[0] === 'G' && i >= 12) prev = node(downstream.toNode);
    let inserted = false;
    for (let j = 0; j < A.length; j++) {
      const a = [prev, ...nodes().slice().reverse()].find(
        (v) =>
          v &&
          v !== n &&
          [...def(v).outputs].some((t) => fits(t, A[j])) &&
          !edges().some((e) => e.fromNode === v.id && e.toNode === n.id),
      );
      if (!a) continue;
      const old = edges().filter((e) => e.fromNode === a.id);
      connect(a, n, j, null, true);
      if (!j)
        for (const e of old) {
          const b = node(e.toNode);
          const inp = b ? inputIndex(b, e) : -1;
          const inType = b && inp >= 0 ? def(b).inputs[inp] : '';
          if (
            inType &&
            outs.some((t) => fits(t, inType)) &&
            connect(n, b, inp, null, true)
          )
            inserted = true;
        }
    }
    if (!inserted && i !== 33 && i !== 34) {
      const target =
        prev &&
        edges().find(
          (e) =>
            e.fromNode === prev.id &&
            outs.some((t) =>
              fits(
                t,
                def(node(e.toNode)).inputs[inputIndex(node(e.toNode), e)],
              ),
            ),
        );
      if (!A && target)
        inserted = connect(
          n,
          node(target.toNode),
          inputIndex(node(target.toNode), target),
          null,
          true,
        );
      else if (outs.includes('G') && paperNode)
        inserted = connect(n, paperNode, 0, 'G', true);
      else if (outs.some((t) => t === 'G' || t === 'I') && end)
        inserted = connect(n, end, 0, null, true);
      else if (outs.some((t) => t === 'G' || t === 'I') && paperNode)
        inserted = connect(n, paperNode, 0, null, true);
      else if (outs.includes('P') && find(8))
        inserted = connect(n, find(8), 1, 'P', true);
      else if (outs.includes('F')) {
        const consumer = nodes().find(
          (v) => def(v).inputs.includes('F') && v !== n,
        );
        if (consumer)
          inserted = connect(
            n,
            consumer,
            def(consumer).inputs.indexOf('F'),
            'F',
            true,
          );
      }
    }
    if (
      inserted &&
      end &&
      (!oldTarget ||
        ![...def(oldTarget).outputs].some((t) => t === 'G' || t === 'I'))
    )
      session.project.graph.displayNodeId = end.id;
    else if (!inserted || i === 33) session.project.graph.displayNodeId = n.id;
    if (i === 33) {
      n.params.ancho = session.project.canvas.width;
      n.params.alto = session.project.canvas.height;
      n.params.formato = session.project.canvas.preset;
    }
  }
  if (x != null) {
    n.x = x;
    n.y = y;
  } else if (dup) {
    n.x = dup.x + 30;
    n.y = dup.y + 120;
  } else layout();
  selectNode(n.id);
  if (x == null) fitGraph();
  changed();
  sound('node_add');
  return n;
}

function stackMove(n, dest) {
  const before = copy(session.project.graph),
    list = order(),
    start = list ? list.indexOf(n) : -1,
    index = list ? list.indexOf(dest) : -1;
  if (start < 0 || index < 0) return;
  list.splice(start, 1);
  list.splice(index, 0, n);
  session.project.graph.nodes = list;
  const paths = list.filter(
    (v) =>
      [...def(v).outputs].some((t) => t === 'G' || t === 'I') || idx(v) === 33,
  );
  const rewired = new Set(
    paths
      .filter((v) => ['G', 'I', 'A'].includes(def(v).inputs[0]))
      .map((v) => v.id),
  );
  session.project.graph.connections = edges().filter(
    (e) => !rewired.has(e.toNode) || inputIndex(node(e.toNode), e) !== 0,
  );
  let prev;
  for (const v of paths) {
    if (rewired.has(v.id)) {
      const inType = def(v).inputs[0];
      const compatible =
        prev && inType && [...def(prev).outputs].some((t) => fits(t, inType));
      if (!compatible || !connect(prev, v, 0, null, true)) {
        session.project.graph = before;
        msg('Orden incompatible con los tipos de entrada');
        return;
      }
    }
    prev = v;
  }
  if (!order()) {
    session.project.graph = before;
    msg('Se rechazó un ciclo');
    return;
  }
  const after = session.project.graph;
  session.project.graph = before;
  push();
  session.project.graph = after;
  layout();
  refresh();
  fitGraph();
  changed();
}

export { add, stackMove };
