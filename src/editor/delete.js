import { session } from '../session.js';
import { push, changed } from './persistence.js';
import { nodes, edges, find, sel, node, connect } from '../engine/graph.js';
import { linkSource, inputIndex } from '../grafos.js';
import { sound } from '../media/audio.js';
import { refresh } from './selection.js';
import { confirmar } from '../components/dialog.js';
import { inspect } from '../ui/inspector.js';

function removeSelected() {
  const graphFocused = !!document.activeElement?.closest?.('#graph');
  if (session.wire) {
    push();
    session.project.graph.connections = edges().filter(
      (e) => e.id !== session.wire,
    );
    session.wire = null;
    sound('node_disconnect');
    refresh();
    changed();
    return;
  }
  if (session.graphSel.size) {
    const ids = new Set(session.graphSel);
    push();
    session.project.graph.nodes = nodes().filter((v) => !ids.has(v.id));
    session.project.graph.connections = edges().filter(
      (e) => !ids.has(e.fromNode) && !ids.has(e.toNode),
    );
    for (const v of nodes())
      if (v.links)
        for (const k in v.links)
          if (ids.has(linkSource(v.links[k]))) delete v.links[k];
    session.project.timeline.tracks = session.project.timeline.tracks.filter(
      (t) => !ids.has(t.nodeId),
    );
    for (const id of ids) session.cache.delete(id);
    if (ids.has(session.project.graph.displayNodeId))
      session.project.graph.displayNodeId = find(33)?.id || nodes().at(-1)?.id;
    session.graphSel.clear();
    session.selection = [];
    session.wire = null;
    session.selected = nodes()[0]?.id;
    sound('node_disconnect');
    refresh();
    changed();
    return;
  }
  if (session.selection.length && !graphFocused) {
    clearOverrides();
    return;
  }
  const n = sel();
  if (!n) return;
  push();
  const prev = node(edges().find((e) => e.toNode === n.id)?.fromNode),
    targets = edges().filter((e) => e.fromNode === n.id);
  session.project.graph.nodes = nodes().filter((v) => v !== n);
  session.project.graph.connections = edges().filter(
    (e) => e.fromNode !== n.id && e.toNode !== n.id,
  );
  for (const e of targets)
    connect(prev, node(e.toNode), inputIndex(node(e.toNode), e), null, true);
  for (const v of nodes())
    for (const k in v.links)
      if (linkSource(v.links[k]) === n.id) delete v.links[k];
  session.project.timeline.tracks = session.project.timeline.tracks.filter(
    (t) => t.nodeId !== n.id,
  );
  session.cache.delete(n.id);
  if (session.project.graph.displayNodeId === n.id)
    session.project.graph.displayNodeId = find(33)?.id || nodes().at(-1)?.id;
  session.selection = [];
  session.graphSel.clear();
  session.selected = prev?.id || nodes()[0]?.id;
  sound('node_disconnect');
  refresh();
  changed();
}

async function clearOverrides() {
  if (
    await confirmar(
      'Restablecer caracteres',
      '¿Restablecer las modificaciones de caracteres?',
    )
  ) {
    push();
    if (session.selection.length)
      for (const j of session.selection)
        delete session.project.charOverrides[j];
    else session.project.charOverrides = {};
    session.selection = [];
    inspect();
    changed();
  }
}

export { removeSelected, clearOverrides };
