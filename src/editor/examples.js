import { def } from '../grafos.js';
import {
  nodes,
  order,
  edges,
  make,
  connect as graphConnect,
  pistaDe,
  duracion,
} from '../engine/graph.js';
import { cardHeight } from '../components/node.js';
import { session } from '../session.js';
import { getPref } from './preferences.js';
import { blank } from './blank.js';
import { DEMO_SPECS } from './demo-catalog.js';
import { registerExampleProvider } from './api.js';
import { uid, copy } from '../ui/base.js';
import { ponerClave } from '../automatizacion.js';

const titles = DEMO_SPECS.map((d) => d.title);
const categories = [...new Set(DEMO_SPECS.map((d) => d.category))];
const demoMeta = DEMO_SPECS.map((d, index) => ({
  index,
  title: d.title,
  category: d.category,
}));

function exampleCategory(j) {
  return DEMO_SPECS[j]?.category || categories[0] || 'General';
}

function layout() {
  let depth = {},
    groups = [],
    h = Math.max(142, ...nodes().map(cardHeight)) + 32;
  for (let n of order() || []) {
    let d = (depth[n.id] = Math.max(
      0,
      ...edges()
        .filter((e) => !e.delayed && e.toNode === n.id)
        .map((e) => (depth[e.fromNode] ?? 0) + 1),
    ));
    (groups[d] ??= []).push(n);
  }
  groups.forEach((a, j) =>
    a.forEach((n, i) => {
      n.x = j * 330;
      n.y = (i - (a.length - 1) / 2) * h;
    }),
  );
}

function finish(a, p = {}) {
  if (!def(a).outputs.includes('I') || Object.keys(p).length)
    a = make(31, p, [a]);
  let { width: ancho, height: alto, preset: formato } = session.project.canvas;
  session.project.graph.displayNodeId = make(33, { ancho, alto, formato }, [
    a,
  ]).id;
  layout();
}

function example(j) {
  const spec = DEMO_SPECS[j] || DEMO_SPECS[0];
  const previous = session.project;
  const previousFrame = session.frame;
  const previousDirty = session.dirty;
  const silentApi = {
    addNode(typeIdx, x = 0, y = 0, params = {}) {
      const n = make(typeIdx, params);
      n.x = Number(x) || 0;
      n.y = Number(y) || 0;
      return { ok: true, id: n.id, node: n };
    },
    connect(fromId, toId, slot = 0, delayed = false) {
      const to = session.project.graph.nodes.find((n) => n.id === toId);
      const from = session.project.graph.nodes.find((n) => n.id === fromId);
      if (!from || !to) return { ok: false };
      return {
        ok: graphConnect(from, to, Number(slot) || 0, Boolean(delayed)),
      };
    },
    disconnect(fromId, toId, slot = null) {
      session.project.graph.connections =
        session.project.graph.connections.filter((e) => {
          if (e.fromNode !== fromId || e.toNode !== toId) return true;
          if (slot !== null && Number(e.toPort) !== Number(slot)) return true;
          return false;
        });
      return { ok: true };
    },
    mapParam(fromId, toId, param, opts = {}) {
      const to = session.project.graph.nodes.find((n) => n.id === toId);
      if (!to) return { ok: false };
      to.links ||= {};
      to.links[param] = {
        source: fromId,
        amount: opts.amount ?? 1,
        offset: opts.offset ?? 0,
        mode: opts.mode === 'sum' || opts.mode === 'add' ? 'sum' : 'set',
        enabled: opts.enabled !== false,
      };
      return { ok: true };
    },
    setKey(nodeId, param, seconds, value, easing = 'lineal') {
      let tr = pistaDe(nodeId, param);
      if (!tr) {
        tr = {
          id: uid(),
          nodeId,
          key: param,
          interp: easing === 'lineal' ? 'Lineal' : 'Suave',
          muted: false,
          keys: [],
        };
        session.project.timeline.tracks.push(tr);
      }
      tr.keys = ponerClave(tr.keys, Number(seconds), Number(value), duracion());
      return { ok: true, track: copy(tr) };
    },
    updateNode(id, patch = {}) {
      const n = session.project.graph.nodes.find((x) => x.id === id);
      if (!n) return { ok: false };
      if (patch.params) Object.assign(n.params, patch.params);
      if (patch.x !== undefined) n.x = Number(patch.x);
      if (patch.y !== undefined) n.y = Number(patch.y);
      if (patch.bypass !== undefined) n.bypass = Boolean(patch.bypass);
      if (patch.locked !== undefined) n.locked = Boolean(patch.locked);
      if (patch.display) session.project.graph.displayNodeId = n.id;
      return { ok: true };
    },
  };
  try {
    session.project = blank(spec.title);
    if (spec.canvas && typeof spec.canvas === 'object') {
      Object.assign(session.project.canvas, spec.canvas);
    }
    const finalId = spec.build(silentApi);
    let finalNode = session.project.graph.nodes.find((n) => n.id === finalId);
    if (!finalNode) {
      const list = session.project.graph.nodes;
      finalNode =
        list.find((n) => n.type === 'out_canvas') || list[list.length - 1];
    }
    if (finalNode && finalNode.type !== 'out_canvas') {
      finish(finalNode, spec.bg || {});
    } else {
      if (finalNode) session.project.graph.displayNodeId = finalNode.id;
      layout();
    }
    return session.project;
  } finally {
    session.project = previous;
    session.frame = previousFrame;
    session.dirty = previousDirty;
  }
}

function blankProject(title = 'Sin título') {
  const format = getPref('defaultFormat', '4:5');
  const fps = getPref('defaultFps', 60);
  const bpm = getPref('defaultBpm', 120);
  const sizes = {
    '1:1': [1080, 1080],
    '4:5': [1080, 1350],
    '9:16': [1080, 1920],
    '16:9': [1920, 1080],
  };
  const [width, height] = sizes[format] || sizes['4:5'];
  const p = blank(title);
  p.canvas = { ...p.canvas, width, height, preset: format, fps, bpm };
  const previous = session.project;
  session.project = p;
  try {
    const t = make(0, { texto: 'CINETIKA', tamaño: 64, color: '#0b0b0d' });
    finish(t, { colorFondo: '#f5f5f2' });
  } finally {
    session.project = previous;
  }
  return p;
}

registerExampleProvider(() => ({
  titles,
  categories,
  categoryOf: exampleCategory,
  build: example,
}));

export {
  layout,
  example,
  titles,
  categories,
  exampleCategory,
  demoMeta,
  blank,
  finish,
  blankProject,
};
