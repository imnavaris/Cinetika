import { panelMode } from '../components/workspace.js';
import { session } from '../session.js';
import { bars, head } from '../ui/toolbar.js';
import { catalog } from '../ui/catalogue.js';
import { inspect } from '../ui/inspector.js';
import { graph, wires } from '../ui/graph.js';
import { overlay, position } from '../ui/canvas.js';
import { $ } from '../ui/base.js';

function selectNode(id, data = false) {
  let prev = session.selected;
  session.selected = id;
  session.selection = [];
  session.graphSel.clear();
  session.wire = null;
  if (data) session.right = 'Datos';
  else session.right = 'Parámetros';
  bars();
  catalog();
  inspect();
  let oldEl = prev && document.querySelector(`.node[data-node="${prev}"]`),
    newEl = id && document.querySelector(`.node[data-node="${id}"]`);
  if (!newEl) graph();
  else {
    oldEl?.classList.remove('sel');
    newEl.classList.add('sel');
    wires();
  }
  overlay();
  if (innerWidth <= 760) {
    panelMode(false);
    $('aside')?.classList.add('open');
  }
}

function refresh() {
  head();
  bars();
  catalog();
  inspect();
  graph();
  position();
}

export { refresh, selectNode };
