import { $ } from '../ui/base.js';
import { asset } from './resources.js';
import { session } from '../session.js';
import { node } from '../engine/graph.js';
import { stackMove, add } from './operators.js';
import { graphEl } from '../ui/canvas.js';
import { worldPos } from './gestures.js';

function bindDrop() {
  $('#file').onchange = async (e) => {
    for (let f of e.target.files) await asset(f);
    e.target.value = '';
  };
  document.ondragover = (e) => e.preventDefault();
  document.ondragstart = (e) => {
    session.dragging = e.target.dataset.op ?? e.target.dataset.stack;
    e.dataTransfer.setData('text/plain', session.dragging || '');
  };
  document.ondrop = async (e) => {
    e.preventDefault();
    if (e.dataTransfer.files.length) {
      for (let f of e.dataTransfer.files) await asset(f);
    } else if (session.dragging != null) {
      let n = node(session.dragging),
        dest = node(e.target.closest('[data-stack]')?.dataset.stack);
      if (n && dest && n !== dest) {
        stackMove(n, dest);
      } else if (!n && graphEl.contains(e.target)) {
        let [x, y] = worldPos(e);
        add(+session.dragging, x - 100, y - 54);
      }
    }
    session.dragging = null;
  };
}

export { bindDrop };
