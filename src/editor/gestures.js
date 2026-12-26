import { session } from '../session.js';
import { graphEl, main } from '../ui/canvas.js';

function gesture(e, move, end) {
  const x = e.clientX,
    y = e.clientY;
  let pending,
    raf = 0;
  session.drag = true;
  const flush = () => {
    raf = 0;
    if (pending) move(pending.clientX - x, pending.clientY - y, pending);
    pending = null;
  };
  const onMove = (v) => {
    if (v.pointerId !== e.pointerId) return;
    pending = v;
    if (!raf) raf = requestAnimationFrame(flush);
  };
  const finish = (v) => {
    if (v.pointerId !== e.pointerId) return;
    cancelAnimationFrame(raf);
    flush();
    session.drag = false;
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', finish);
    window.removeEventListener('pointercancel', finish);
    end?.(v);
  };
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', finish);
  window.addEventListener('pointercancel', finish);
}

const local = (e, el) => [
    e.clientX - el.getBoundingClientRect().left,
    e.clientY - el.getBoundingClientRect().top,
  ],
  worldPos = (e) =>
    local(e, graphEl).map(
      (x, j) => (x - (j ? session.gy : session.gx)) / session.gz,
    ),
  canvasPos = (e) =>
    local(e, main).map(
      (x, j) => (x - (j ? session.oy : session.ox)) / session.scale,
    );

export { gesture, local, canvasPos, worldPos };
