import { graphEl } from '../ui/canvas.js';
import {
  graphZoom,
  wires,
  tmpWire,
  bez,
  graph,
  gTransform,
} from '../ui/graph.js';
import { local, gesture, worldPos } from './gestures.js';
import { quick } from '../components/dialog.js';
import { node, edges, connect, nodes } from '../engine/graph.js';
import {
  resizeCard,
  cardWidth,
  portY,
  cardHeight,
} from '../components/node.js';
import { session } from '../session.js';
import { push, changed } from './persistence.js';
import { selectNode } from './selection.js';
import { dataPanel } from '../ui/data.js';
import { outputsOf, inputsOf, inputIndex } from '../grafos.js';
import { all, msg } from '../ui/base.js';
import { sound } from '../media/audio.js';
import { inspect } from '../ui/inspector.js';

function bindNetworkInput() {
  graphEl.onwheel = (e) => {
    e.preventDefault();
    graphZoom(Math.exp(-e.deltaY * 0.0015), ...local(e, graphEl));
  };
  graphEl.ondblclick = (e) => {
    if (!e.target.closest('.node')) quick();
  };
  graphEl.onpointerdown = (e) => {
    if (e.button === 2) return;
    let card = e.target.closest('.node'),
      port = e.target.closest('.port'),
      edge = e.target.dataset.edge,
      n = node(card?.dataset.node);
    if (n && e.target.closest('.grip')) {
      resizeCard(e, n, card, session.gz, { gesture, push, wires, changed });
      return;
    }
    if (edge) {
      let a = edges().find((x) => x.id === edge);
      if (!a) return;
      selectNode(a.fromNode, true);
      session.wire = edge;
      wires();
      dataPanel();
      return;
    }
    if (port) {
      if (!n) return;
      e.preventDefault();
      let o = port.dataset.out != null,
        j = +(port.dataset.out ?? port.dataset.in),
        x = n.x + (o ? cardWidth(n) : 0),
        y = n.y + portY(n, o ? outputsOf(n) : inputsOf(n), j);
      all(o ? '.port[data-in]' : '.port[data-out]').forEach((el) =>
        el.classList.add('valid'),
      );
      gesture(
        e,
        (_, __, ev) => {
          let [a, b] = worldPos(ev);
          tmpWire(true, o ? bez(x, y, a, b) : bez(a, b, x, y));
        },
        (ev) => {
          tmpWire(false);
          let q = document
              .elementFromPoint(ev.clientX, ev.clientY)
              ?.closest('.port.valid'),
            m = node(q?.closest('.node')?.dataset.node);
          if (ev.type === 'pointercancel') {
            graph();
            return;
          }
          if (q) {
            push();
            if (
              o
                ? connect(
                    n,
                    m,
                    +q.dataset.in,
                    j,
                    false,
                    session.multiEntradas || ev.shiftKey,
                  )
                : connect(
                    m,
                    n,
                    j,
                    +q.dataset.out,
                    false,
                    session.multiEntradas || ev.shiftKey,
                  )
            )
              changed();
            else msg('No se encontró el puerto');
          } else if (!o) {
            push();
            session.project.graph.connections = edges().filter(
              (a) => a.toNode !== n.id || inputIndex(n, a) !== j,
            );
            changed();
          } else {
            sound('error_soft');
            msg('Soltá sobre un puerto de entrada');
          }
          graph();
        },
      );
      return;
    }
    if (e.target.closest('button')) return;
    if (
      (!n && e.button === 0 && !session.space) ||
      (n && e.button === 0 && !session.space && e.altKey)
    ) {
      let x0 = e.clientX,
        y0 = e.clientY,
        moved = false,
        base = e.shiftKey ? new Set(session.graphSel) : new Set(),
        marq = document.createElement('div');
      marq.className = 'marquee';
      marq.style.display = 'none';
      document.body.appendChild(marq);
      gesture(
        e,
        (x, y, ev) => {
          let dx = ev.clientX - x0,
            dy = ev.clientY - y0;
          if (!moved && Math.hypot(dx, dy) < 4) return;
          moved = true;
          let left = Math.min(x0, ev.clientX),
            top = Math.min(y0, ev.clientY),
            w = Math.abs(dx),
            h = Math.abs(dy),
            gr = graphEl.getBoundingClientRect();
          marq.style.display = 'block';
          Object.assign(marq.style, {
            left: left + 'px',
            top: top + 'px',
            width: w + 'px',
            height: h + 'px',
          });
          let wx = (left - gr.left - session.gx) / session.gz,
            wy = (top - gr.top - session.gy) / session.gz,
            ww = w / session.gz,
            wh = h / session.gz;
          let next = new Set(base);
          for (let v of nodes())
            if (
              v.x < wx + ww &&
              v.x + cardWidth(v) > wx &&
              v.y < wy + wh &&
              v.y + cardHeight(v) > wy
            )
              next.add(v.id);
          session.graphSel = next;
          all('#nodes .node').forEach((el) =>
            el.classList.toggle(
              'sel',
              session.graphSel.has(el.dataset.node) ||
                el.dataset.node === session.selected,
            ),
          );
        },
        () => {
          marq.remove();
          if (!moved) {
            if (!e.shiftKey) session.graphSel.clear();
          } else if (session.graphSel.size)
            session.selected = [...session.graphSel][0];
          all('#nodes .node').forEach((el) =>
            el.classList.toggle(
              'sel',
              session.graphSel.has(el.dataset.node) ||
                el.dataset.node === session.selected,
            ),
          );
          inspect();
          wires();
        },
      );
      return;
    }
    if (!n || e.button === 1 || session.space) {
      let a = session.gx,
        b = session.gy;
      session.wire = null;
      wires();
      gesture(e, (x, y) => {
        session.gx = a + x;
        session.gy = b + y;
        gTransform();
      });
      return;
    }
    e.preventDefault();
    if (e.shiftKey) {
      session.graphSel.has(n.id)
        ? session.graphSel.delete(n.id)
        : session.graphSel.add(n.id);
      all('#nodes .node').forEach((el) =>
        el.classList.toggle(
          'sel',
          session.graphSel.has(el.dataset.node) ||
            el.dataset.node === session.selected,
        ),
      );
      return;
    }
    if (!(session.graphSel.has(n.id) && session.graphSel.size > 1)) {
      session.graphSel.clear();
      selectNode(n.id);
    } else {
      session.selected = n.id;
      inspect();
    }
    let ids = session.graphSel.size ? [...session.graphSel] : [n.id],
      starts = ids
        .map((id) => {
          let v = node(id);
          return v && [v, v.x, v.y];
        })
        .filter(Boolean),
      moved = false;
    gesture(
      e,
      (x, y) => {
        if (!moved) push();
        moved = true;
        for (let [v, a, b] of starts) {
          v.x = a + x / session.gz;
          v.y = b + y / session.gz;
          let el = document.querySelector(`.node[data-node="${v.id}"]`);
          if (el) {
            el.style.left = v.x + 'px';
            el.style.top = v.y + 'px';
          }
        }
        wires();
      },
      (ev) => {
        if (!moved) return;
        if (ids.length === 1) {
          let hit = document
              .elementsFromPoint(ev.clientX, ev.clientY)
              .find((x) => x.dataset.edge),
            edge = edges().find((x) => x.id === hit?.dataset.edge);
          if (edge && ![edge.fromNode, edge.toNode].includes(n.id)) {
            let old = edges(),
              b = node(edge.toNode);
            if (
              !(
                connect(node(edge.fromNode), n, 0) &&
                connect(n, b, inputIndex(b, edge))
              )
            )
              session.project.graph.connections = old;
          }
        }
        changed();
        wires();
      },
    );
  };
}

export { bindNetworkInput };
