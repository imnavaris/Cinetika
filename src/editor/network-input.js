import { graphEl } from '../ui/canvas.js';
import {
  graphZoom,
  wires,
  tmpWire,
  bez,
  graph,
  gTransform,
  updateWiresFor,
  renderMinimap,
} from '../ui/graph.js';
import { local, gesture, worldPos } from './gestures.js';
import { quick } from '../components/dialog.js';
import { node, edges, connect, nodes, order } from '../engine/graph.js';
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
import {
  outputsOf,
  inputsOf,
  inputIndex,
  outIndex,
  outType,
  fits,
} from '../grafos.js';
import { all, msg, copy } from '../ui/base.js';
import { sound } from '../media/audio.js';
import { inspect } from '../ui/inspector.js';

function bindNetworkInput() {
  let suppressContext = false;
  graphEl.addEventListener(
    'contextmenu',
    (e) => {
      if (suppressContext) {
        suppressContext = false;
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    },
    true,
  );
  graphEl.onwheel = (e) => {
    e.preventDefault();
    const dy =
      e.deltaMode === 1
        ? e.deltaY * 16
        : e.deltaMode === 2
          ? e.deltaY * 100
          : e.deltaY;
    const factor = Math.pow(1.0014, -clamp(dy, -240, 240));
    graphZoom(factor, ...local(e, graphEl));
  };
  graphEl.ondblclick = (e) => {
    if (!e.target.closest('.node')) {
      const [wx, wy] = worldPos(e);
      quick(wx, wy);
    }
  };
  graphEl.onpointerdown = (e) => {
    const card = e.target.closest('.node'),
      port = e.target.closest('.port'),
      edge = e.target.dataset.edge,
      n = node(card?.dataset.node);
    // Clic derecho arrastrando en el grafo = selección múltiple (marquee)
    if (e.button === 2) {
      if (port || card) return;
      const x0 = e.clientX,
        y0 = e.clientY,
        base = e.shiftKey ? new Set(session.graphSel) : new Set(),
        marq = document.createElement('div');
      let moved = false;
      marq.className = 'marquee';
      marq.style.display = 'none';
      document.body.appendChild(marq);
      gesture(
        e,
        (x, y, ev) => {
          const dx = ev.clientX - x0,
            dy = ev.clientY - y0;
          if (!moved && Math.hypot(dx, dy) < 5) return;
          moved = true;
          const left = Math.min(x0, ev.clientX),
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
          const wx = (left - gr.left - session.gx) / session.gz,
            wy = (top - gr.top - session.gy) / session.gz,
            ww = w / session.gz,
            wh = h / session.gz;
          const next = new Set(base);
          for (const v of nodes())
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
        (ev) => {
          marq.remove();
          if (!moved) {
            window.__openContextMenu?.(graphEl, ev.clientX, ev.clientY);
            return;
          }
          if (session.graphSel.size)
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
          renderMinimap();
        },
      );
      return;
    }
    if (n && e.target.closest('.grip')) {
      resizeCard(e, n, card, session.gz, {
        gesture,
        push,
        wires: () => updateWiresFor([n.id]),
        changed,
      });
      return;
    }
    if (edge) {
      const a = edges().find((x) => x.id === edge);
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
      const o = port.dataset.out != null,
        j = +(port.dataset.out ?? port.dataset.in),
        x = n.x + (o ? cardWidth(n) : 0),
        y = n.y + portY(n, o ? outputsOf(n) : inputsOf(n), j);
      all(o ? '.port[data-in]' : '.port[data-out]').forEach((el) =>
        el.classList.add('valid'),
      );
      gesture(
        e,
        (_, __, ev) => {
          const [a, b] = worldPos(ev);
          tmpWire(true, o ? bez(x, y, a, b) : bez(a, b, x, y));
        },
        (ev) => {
          tmpWire(false);
          if (ev.type === 'pointercancel') {
            graph();
            return;
          }
          const dropEl = document.elementFromPoint(ev.clientX, ev.clientY);
          const q = dropEl?.closest('.port.valid'),
            m = node(q?.closest('.node')?.dataset.node);
          if (q) {
            const prevEdges = copy(edges());
            const ok = o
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
                );
            if (ok) {
              const nextEdges = session.project.graph.connections;
              session.project.graph.connections = prevEdges;
              push();
              session.project.graph.connections = nextEdges;
              changed();
            } else {
              session.project.graph.connections = prevEdges;
              msg('No se encontró el puerto');
            }
          } else if (
            !o &&
            edges().some((a) => a.toNode === n.id && inputIndex(n, a) === j)
          ) {
            push();
            session.project.graph.connections = edges().filter(
              (a) => a.toNode !== n.id || inputIndex(n, a) !== j,
            );
            changed();
          } else if (
            dropEl &&
            graphEl.contains(dropEl) &&
            !dropEl.closest('.node')
          ) {
            const [wx, wy] = worldPos(ev);
            const kind = (o ? outputsOf(n) : inputsOf(n))[j];
            graph();
            quick(wx, wy, {
              x: wx,
              y: wy,
              isOutput: o,
              nodeId: n.id,
              portIndex: j,
              kind,
            });
            return;
          } else {
            sound('error_soft');
            msg('Soltá sobre un puerto compatible o en el grafo');
          }
          graph();
        },
      );
      return;
    }
    if (e.target.closest('button')) return;
    // Clic izquierdo arrastrando sobre el fondo (o con espacio/rueda) = paneo
    if (!n || e.button === 1 || session.space) {
      const a = session.gx,
        b = session.gy,
        x0 = e.clientX,
        y0 = e.clientY;
      let panned = false;
      session.wire = null;
      wires();
      graphEl.style.cursor = 'grabbing';
      gesture(
        e,
        (x, y, ev) => {
          if (!panned && Math.hypot(ev.clientX - x0, ev.clientY - y0) >= 3)
            panned = true;
          session.gx = a + x;
          session.gy = b + y;
          gTransform();
        },
        () => {
          graphEl.style.cursor = '';
          if (!panned && !e.shiftKey && !n) {
            session.graphSel.clear();
            all('#nodes .node').forEach((el) =>
              el.classList.toggle('sel', el.dataset.node === session.selected),
            );
            renderMinimap();
          }
        },
      );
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
      renderMinimap();
      return;
    }
    if (!(session.graphSel.has(n.id) && session.graphSel.size > 1)) {
      session.graphSel.clear();
      selectNode(n.id);
    } else {
      session.selected = n.id;
      inspect();
    }
    const ids = session.graphSel.size ? [...session.graphSel] : [n.id],
      starts = ids
        .map((id) => {
          const v = node(id);
          return v && [v, v.x, v.y];
        })
        .filter(Boolean);
    let moved = false;
    gesture(
      e,
      (x, y, ev) => {
        if (!moved && Math.hypot(x, y) < 3) return;
        if (!moved) push();
        moved = true;
        const snap = session.graphSnap && !ev.altKey;
        const step = Math.max(4, session.graphGridSize || 20);
        for (const [v, a, b] of starts) {
          let nx = a + x / session.gz;
          let ny = b + y / session.gz;
          if (snap) {
            nx = Math.round(nx / step) * step;
            ny = Math.round(ny / step) * step;
          }
          v.x = nx;
          v.y = ny;
          const el = document.querySelector(`.node[data-node="${v.id}"]`);
          if (el) {
            el.style.left = v.x + 'px';
            el.style.top = v.y + 'px';
          }
        }
        updateWiresFor(ids);
      },
      (ev) => {
        if (!moved) return;
        if (ids.length === 1) {
          const hit = document
              .elementsFromPoint(ev.clientX, ev.clientY)
              .find((x) => x.dataset.edge),
            edge = edges().find((x) => x.id === hit?.dataset.edge);
          if (edge && ![edge.fromNode, edge.toNode].includes(n.id)) {
            const fromNode = node(edge.fromNode),
              toNode = node(edge.toNode),
              srcOutIdx = fromNode ? outIndex(fromNode, edge) : -1,
              srcKind = fromNode ? outType(fromNode, edge) : null,
              dstInIdx = toNode ? inputIndex(toNode, edge) : -1,
              dstKind = dstInIdx >= 0 ? inputsOf(toNode)[dstInIdx] : null,
              nInputs = [...inputsOf(n)],
              nOutputs = [...outputsOf(n)],
              nInIdx =
                srcKind && fits(srcKind, nInputs[0])
                  ? 0
                  : nInputs.findIndex((t) => srcKind && fits(srcKind, t)),
              nOutIdx = nOutputs.findIndex((t) => dstKind && fits(t, dstKind));
            if (
              fromNode &&
              toNode &&
              srcOutIdx >= 0 &&
              dstInIdx >= 0 &&
              nInIdx >= 0 &&
              nOutIdx >= 0
            ) {
              const old = copy(edges());
              session.project.graph.connections = old.filter(
                (x) => x.id !== edge.id,
              );
              const ok =
                connect(fromNode, n, nInIdx, srcOutIdx, true, false) &&
                connect(n, toNode, dstInIdx, nOutIdx, true, false) &&
                !!order();
              if (ok) sound('node_connect');
              else session.project.graph.connections = old;
            }
          }
        }
        changed();
        wires();
        renderMinimap();
      },
    );
  };
  graphEl.addEventListener('keydown', (e) => {
    const card = e.target.closest?.('.node');
    if (!card || e.target !== card) return;
    const n = node(card.dataset.node);
    if (!n) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      selectNode(n.id);
      card.focus();
    } else if (e.key.startsWith('Arrow')) {
      e.preventDefault();
      push('nudge' + n.id);
      const d = e.shiftKey ? 20 : 4;
      n.x += e.key === 'ArrowLeft' ? -d : e.key === 'ArrowRight' ? d : 0;
      n.y += e.key === 'ArrowUp' ? -d : e.key === 'ArrowDown' ? d : 0;
      card.style.left = n.x + 'px';
      card.style.top = n.y + 'px';
      updateWiresFor([n.id]);
      changed();
    }
  });
}

export { bindNetworkInput };
