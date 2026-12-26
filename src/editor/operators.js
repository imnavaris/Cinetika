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
    oldTarget = node(session.project.graph.displayNodeId);
  if (!dup && i !== 35) {
    let downstream = edges().find(
      (e) => e.fromNode === prev?.id && idx(node(e.toNode)) === 8,
    );
    if (downstream && A[0] === 'G' && i >= 12) prev = node(downstream.toNode);
    let inserted = false;
    for (let j = 0; j < A.length; j++) {
      let a = [prev, ...nodes().slice().reverse()].find(
        (a) =>
          a &&
          a !== n &&
          [...def(a).outputs].some((t) => fits(t, A[j])) &&
          !edges().some((e) => e.fromNode === a.id && e.toNode === n.id),
      );
      if (!a) continue;
      let old = edges().filter((e) => e.fromNode === a.id);
      connect(a, n, j, null, true);
      if (!j)
        for (let e of old) {
          let b = node(e.toNode);
          if (connect(n, b, inputIndex(b, e), null, true)) inserted = true;
        }
    }
    if (!inserted && i !== 33 && i !== 34) {
      let target =
        prev &&
        edges().find(
          (e) =>
            e.fromNode === prev.id &&
            fits(
              def(n).outputs[0],
              def(node(e.toNode)).inputs[inputIndex(node(e.toNode), e)],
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
      else if (def(n).outputs === 'G' && paperNode)
        inserted = connect(n, paperNode, 0, null, true);
      else if (['I', 'G'].includes(def(n).outputs) && end)
        inserted = connect(n, end, 0, null, true);
      else if (def(n).outputs.includes('P') && find(8))
        inserted = connect(n, find(8), 1, 'P', true);
      else if (def(n).outputs === 'F') {
        let consumer = nodes().find(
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
      (!oldTarget || !['G', 'I'].includes(def(oldTarget).outputs))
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
  let before = copy(session.project.graph),
    list = order(),
    start = list.indexOf(n),
    index = list.indexOf(dest);
  if (start < 0 || index < 0) return;
  push();
  list.splice(start, 1);
  list.splice(index, 0, n);
  session.project.graph.nodes = list;
  let paths = list.filter(
    (v) => def(v).outputs === 'G' || def(v).outputs === 'I' || idx(v) === 33,
  );
  let rewired = new Set(
    paths
      .filter((v) => ['G', 'I', 'A'].includes(def(v).inputs[0]))
      .map((v) => v.id),
  );
  session.project.graph.connections = edges().filter(
    (e) => !rewired.has(e.toNode) || inputIndex(node(e.toNode), e) !== 0,
  );
  let prev;
  for (let v of paths) {
    if (rewired.has(v.id) && (!prev || !connect(prev, v, 0, null, true))) {
      session.project.graph = before;
      msg('Orden incompatible con los tipos de entrada');
      return;
    }
    prev = v;
  }
  if (!order()) {
    session.project.graph = before;
    msg('Se rechazó un ciclo');
    return;
  }
  layout();
  refresh();
  fitGraph();
  changed();
}

export { add, stackMove };
