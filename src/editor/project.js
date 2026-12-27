import { undo, redo, historiaT } from './history.js';
import { copy, now, uid, msg } from '../ui/base.js';
import { session } from '../session.js';
import { sel, nodes, node, order } from '../engine/graph.js';
import { refresh } from './selection.js';
import { changed, flushSave } from './persistence.js';
import { resetTracks } from '../components/timeline.js';
import { normalizarTimeline, normalizarEnlaces } from '../automatizacion.js';
import {
  def,
  defaults,
  idx,
  inputIndex,
  outIndex,
  inputsOf,
  portNames,
  portId,
  outputsOf,
  fits,
} from '../grafos.js';
import { fitGraph } from '../ui/graph.js';
import { render } from '../ui/canvas.js';
import { sync } from '../media/projection.js';

function syncLoopBounds(canvas) {
  const dur = canvas?.loopDuration || 10;
  const rawIn = canvas?.loopIn;
  const rawOut = canvas?.loopOut;
  const validIn =
    rawIn != null && Number.isFinite(rawIn) && rawIn >= 0 && rawIn < dur
      ? rawIn
      : null;
  const validOut =
    rawOut != null && Number.isFinite(rawOut) && rawOut > 0 && rawOut <= dur
      ? rawOut
      : null;
  if (validIn != null && validOut != null && validIn >= validOut) {
    session.timelineLoopIn = null;
    session.timelineLoopOut = null;
  } else {
    session.timelineLoopIn = validIn;
    session.timelineLoopOut = validOut;
  }
}

function history(back) {
  let a = back ? undo : redo,
    b = back ? redo : undo;
  if (!a.length) return;
  b.push(copy(session.project));
  if (back) historiaT.pop();
  else historiaT.push(now());
  session.project = a.pop();
  syncLoopBounds(session.project?.canvas);
  if (!sel()) session.selected = nodes()[0]?.id;
  session.selection = [];
  session.graphSel.clear();
  session.wire = null;
  session.cache.clear();
  refresh();
  changed();
  session.lastKey = null;
  session.lastEdit = 0;
}

function load(p) {
  if (p !== session.project) flushSave();
  clearTimeout(session.auto);
  if (!session.tutorial) resetTracks();
  session.project = p;
  p.charOverrides =
    p.charOverrides &&
    typeof p.charOverrides === 'object' &&
    !Array.isArray(p.charOverrides)
      ? p.charOverrides
      : {};
  p.timeline =
    p.timeline && Array.isArray(p.timeline.tracks)
      ? p.timeline
      : { tracks: [] };
  syncLoopBounds(p?.canvas);
  session.project.timeline = normalizarTimeline(
    p.timeline,
    session.project.canvas.loopDuration,
  );
  for (const n of nodes()) {
    const i = idx(n);
    if (i >= 0) {
      const existing =
        n.params && typeof n.params === 'object' && !Array.isArray(n.params)
          ? n.params
          : {};
      n.params = { ...defaults(i), ...existing };
    }
  }
  session.project.timeline.tracks = session.project.timeline.tracks.filter(
    (tr) => {
      let n = session.project.graph.nodes.find((v) => v.id === tr.nodeId);
      return n && typeof n.params?.[tr.key] === 'number';
    },
  );
  session.project.midiBindings = Array.isArray(session.project.midiBindings)
    ? session.project.midiBindings
    : [];
  for (const n of nodes()) {
    if (!n.links) continue;
    const links = normalizarEnlaces(n);
    if (Object.keys(links).length) n.links = links;
    else delete n.links;
  }
  let fixed = 0;
  session.project.graph.connections = session.project.graph.connections
    .map((e) => {
      if (!e || typeof e !== 'object') {
        fixed++;
        return null;
      }
      const a = node(e.fromNode),
        b = node(e.toNode);
      if (!a || !b || !def(a) || !def(b)) {
        fixed++;
        return null;
      }
      let j = inputIndex(b, e),
        fromIndex = outIndex(a, e),
        repaired = false;
      if (j < 0) {
        j = inputsOf(b).findIndex(
          (x, i) =>
            portNames[x] === e.toPort || portId(inputsOf(b), i) === e.toPort,
        );
        repaired = true;
      }
      let k = fromIndex >= 0 ? outputsOf(a)[fromIndex] : null;
      if (j < 0 || !k || (!e.patch && !fits(k, inputsOf(b)[j]))) {
        fromIndex =
          j >= 0 ? outputsOf(a).findIndex((t) => fits(t, inputsOf(b)[j])) : -1;
        k = fromIndex >= 0 ? outputsOf(a)[fromIndex] : null;
        repaired = true;
      }
      if (j < 0 || fromIndex < 0 || !k) {
        fixed++;
        return null;
      }
      if (repaired) fixed++;
      return {
        ...e,
        id: /^[\w-]+$/.test(e.id || '') ? e.id : uid(),
        fromIndex,
        fromPort: portId(outputsOf(a), fromIndex),
        toIndex: j,
        toPort: portId(inputsOf(b), j),
      };
    })

    .filter(Boolean);
  if (fixed) msg(fixed + ' conexiones obsoletas reparadas');
  if (!order()) msg('El grafo cargado es cíclico o está incompleto');
  session.playing = false;
  session.frame =
    session.timelineLoopIn != null
      ? Math.round(session.timelineLoopIn * (p.canvas.fps || 60))
      : 0;
  session.cache.clear();
  undo.length = redo.length = historiaT.length = 0;
  session.selection = [];
  session.wire = null;
  session.graphSel.clear();
  session.selected = nodes()[0]?.id;
  session.view = 'Nodos';
  session.tab = 'Operadores';
  session.right = 'Parámetros';
  session.bottom = 'Grafo nodal';
  session.tool = 'V';
  session.zoom = 1;
  session.panX = session.panY = 0;
  session.dirty = true;
  refresh();
  fitGraph();
  render(true);
  sync('FULL_STATE');
  session.lastKey = null;
  session.lastEdit = 0;
}

export { load, history };
