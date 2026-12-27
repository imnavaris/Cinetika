import { $ } from '../ui/base.js';
import { asset } from './resources.js';
import { session } from '../session.js';
import { node } from '../engine/graph.js';
import { stackMove, add } from './operators.js';
import { graphEl } from '../ui/canvas.js';
import { worldPos } from './gestures.js';

function bindDrop() {
  $('#file').onchange = async (e) => {
    for (const f of e.target.files) await asset(f);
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
      for (const f of e.dataTransfer.files) await asset(f);
    } else if (session.dragging != null) {
      const n = node(session.dragging),
        dest = node(e.target.closest('[data-stack]')?.dataset.stack);
      if (n && dest && n !== dest) {
        stackMove(n, dest);
      } else if (!n && graphEl.contains(e.target)) {
        const opIndex = +session.dragging;
        if (Number.isInteger(opIndex) && opIndex >= 0) {
          let [x, y] = worldPos(e);
          x -= 100;
          y -= 54;
          if (session.graphSnap && !e.altKey) {
            const step = Math.max(4, session.graphGridSize || 20);
            x = Math.round(x / step) * step;
            y = Math.round(y / step) * step;
          }
          add(opIndex, x, y);
        }
      }
    }
    session.dragging = null;
  };
}

export { bindDrop };
