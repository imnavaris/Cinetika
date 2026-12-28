import { main, position, over, overlay } from '../ui/canvas.js';
import { clamp, R } from '../primitivas.js';
import { session } from '../session.js';
import { local, canvasPos, gesture } from './gestures.js';
import {
  hypot,
  setText,
  round,
  now,
  $,
  abs,
  copy,
  atan2,
  PI,
} from '../ui/base.js';
import { find } from '../engine/graph.js';
import { add } from './operators.js';
import { selectNode } from './selection.js';
import { play } from './transport.js';
import { checkTutorial } from './tutorial.js';
import { push, changed } from './persistence.js';
import { simplify } from '../geometria.js';
import { inspect } from '../ui/inspector.js';
import { sound } from '../media/audio.js';
import { bars } from '../ui/toolbar.js';

function canvasZoom(f, x = main.clientWidth / 2, y = main.clientHeight / 2) {
  let z = clamp(session.scale * f, 0.1, 10) / session.scale;
  session.panX =
    (session.panX - x + main.clientWidth / 2) * z + x - main.clientWidth / 2;
  session.panY =
    (session.panY - y + main.clientHeight / 2) * z + y - main.clientHeight / 2;
  session.zoom *= z;
  position();
}

function bindCanvasInput() {
  over.onwheel = (e) => {
    e.preventDefault();
    canvasZoom(Math.exp(-e.deltaY * 0.0015), ...local(e, main));
  };
  over.onpointermove = (e) => {
    let [x, y] = canvasPos(e);
    session.mouse.v = clamp(
      hypot(x - session.mouse.x, y - session.mouse.y) / 65,
    );
    session.mouse.x = x;
    session.mouse.y = y;
    setText('#coord', `X ${round(x)}   Y ${round(y)}`);
    if (!session.playing) {
      if (now() - session.fieldScan > 100) {
        session.fieldScan = now();
        session.fieldDirty = !!(find(29) || find(26));
      }
      if (session.fieldDirty) session.dirty = true;
    }
  };
  over.onpointerdown = (e) => {
    let [x, y] = canvasPos(e),
      { width: W, height: H } = session.project.canvas;
    // Clic derecho en lienzo: arrastrar selecciona glifos, clic simple abre menú contextual
    if (e.button === 2) {
      let g = session.finalG;
      if (!g) return;
      let original = session.selection.slice(),
        moved = false;
      gesture(
        e,
        (u, v) => {
          if (!moved && hypot(u, v) < 5) return;
          moved = true;
          let dx = u / session.scale,
            dy = v / session.scale;
          session.box = [x, y, dx, dy];
          session.selection = e.shiftKey ? original.slice() : [];
          for (let i = 0; i < g.count; i++)
            if (
              (g.x[i] - x) * (g.x[i] - x - dx) <= 0 &&
              (g.y[i] - y) * (g.y[i] - y - dy) <= 0
            )
              session.selection.push(i);
          overlay();
        },
        (ev) => {
          session.box = null;
          if (!moved) {
            window.__openContextMenu?.(over, ev.clientX, ev.clientY);
            return;
          }
          session.right = 'Parámetros';
          bars();
          inspect();
          overlay();
          checkTutorial();
        },
      );
      return;
    }
    if (session.space || e.button === 1) {
      let a = session.panX,
        b = session.panY;
      gesture(e, (dx, dy) => {
        session.panMoved = true;
        session.panX = a + dx;
        session.panY = b + dy;
        position();
      });
      return;
    }
    if (session.tool === 'T') {
      let n = find(0) || find(1) || add(0);
      selectNode(n.id);
      let el = $('[data-key=texto]');
      el?.focus();
      el?.select();
      return;
    }
    if (session.tool === 'P') {
      let n = find(6) || add(6);
      selectNode(n.id);
      push();
      let p = n.params,
        hit = [...p.puntosControl, ...p.rama].find(
          (a) => hypot(a[0] * W - x, a[1] * H - y) * session.scale < 8,
        );
      if (!hit) {
        p.rama = [];
        p.puntosControl = [[x / W, y / H]];
      }
      gesture(
        e,
        (u, v, ev) => {
          let [a, b] = canvasPos(ev);
          if (hit) {
            hit[0] = a / W;
            hit[1] = b / H;
          } else p.puntosControl.push([a / W, b / H]);
          session.dirty = true;
        },
        () => {
          if (!hit) p.puntosControl = simplify(p.puntosControl, 0.003);
          inspect();
          changed();
        },
      );
      return;
    }
    let g = session.finalG;
    if (!g) return;
    session.selection = session.selection.filter(
      (idx) => Number.isInteger(idx) && idx >= 0 && idx < g.count,
    );
    let hit = -1,
      min = Infinity,
      handle = '',
      j = session.selection[0];
    if (session.selection.length === 1) {
      let r = Math.max(7 / session.scale, g.size[j] * 0.6 * abs(g.scaleY[j]));
      if (
        hypot(x - g.x[j], y - g.y[j] + r + 14 / session.scale) * session.scale <
        7
      )
        handle = 'rot';
      if (hypot(x - g.x[j] - r, y - g.y[j] - r) * session.scale < 7)
        handle = 'scale';
    }
    for (let i = 0; i < g.count; i++) {
      let d = hypot(x - g.x[i], y - g.y[i]);
      if (
        g.visible[i] &&
        d < min &&
        d < Math.max(8 / session.scale, g.size[i] * abs(g.scaleY[i]) * 0.7)
      ) {
        min = d;
        hit = i;
      }
    }
    if (handle) hit = j;
    // Clic izquierdo sobre el fondo del lienzo (o sin hit en glifo) = paneo natural
    if (hit === -1 && !handle) {
      let a = session.panX,
        b = session.panY,
        panned = false;
      over.style.cursor = 'grabbing';
      gesture(
        e,
        (dx, dy) => {
          if (!panned && hypot(dx, dy) >= 3) panned = true;
          session.panMoved = true;
          session.panX = a + dx;
          session.panY = b + dy;
          position();
        },
        () => {
          over.style.cursor = 'grab';
          if (!panned && !e.shiftKey) {
            session.selection = [];
            session.box = null;
            bars();
            inspect();
            overlay();
          }
        },
      );
      return;
    }
    session.box = null;
    let original = session.selection.slice(),
      moved = false;
    if (hit !== -1) {
      let count = e.detail || 1;
      if (now() - (session.mouse.click || 0) < 360 && session.mouse.hit === hit)
        count = session.mouse.count + 1;
      session.mouse.click = now();
      session.mouse.hit = hit;
      session.mouse.count = count;
      if (e.shiftKey)
        session.selection = session.selection.includes(hit)
          ? session.selection.filter((i) => i !== hit)
          : [...session.selection, hit];
      else if (count >= 2) {
        let k = count === 2 ? 'wordIds' : 'lineIds';
        session.selection = Array.from({ length: g.count }, (_, i) => i).filter(
          (i) => g[k][i] === g[k][hit],
        );
      } else if (!session.selection.includes(hit)) session.selection = [hit];
      sound('canvas_select');
    } else if (!e.shiftKey) {
      session.selection = [];
      session.box = null;
    }
    session.right = 'Parámetros';
    bars();
    inspect();
    overlay();
    let initial = copy(session.project.charOverrides),
      cx = g.x[hit],
      cy = g.y[hit];
    gesture(
      e,
      (u, v) => {
        if (!moved && hypot(u, v) < 2) return;
        if (!moved && hit >= 0) push();
        moved = true;
        let dx = u / session.scale,
          dy = v / session.scale;
        if (hit < 0) {
          session.box = [x, y, dx, dy];
          session.selection = e.shiftKey ? original.slice() : [];
          for (let i = 0; i < g.count; i++)
            if (
              (g.x[i] - x) * (g.x[i] - x - dx) <= 0 &&
              (g.y[i] - y) * (g.y[i] - y - dy) <= 0
            )
              session.selection.push(i);
          overlay();
        } else {
          for (let i of session.selection) {
            let o = (session.project.charOverrides[i] ??= {}),
              a = initial[i] || {};
            if (handle === 'rot')
              o.dRot =
                (a.dRot || 0) + (atan2(y + dy - cy, x + dx - cx) + PI / 2) / R;
            else if (handle === 'scale')
              o.dScaleX = o.dScaleY =
                ((a.dScaleX || 1) * hypot(x + dx - cx, y + dy - cy)) /
                Math.max(1e-3, hypot(x - cx, y - cy));
            else {
              o.dx = (a.dx || 0) + dx;
              o.dy = (a.dy || 0) + dy;
            }
          }
          session.dirty = true;
        }
      },
      () => {
        session.box = null;
        if (moved && hit >= 0) changed();
        inspect();
        overlay();
        checkTutorial();
      },
    );
  };
}

export { bindCanvasInput, canvasZoom };
