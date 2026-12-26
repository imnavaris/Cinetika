import { previousSignal } from './memory.js';
import { session } from '../session.js';
import {
  idx,
  ordenar,
  inputsOf,
  outputsOf,
  fits,
  portId,
  inputIndex,
  outIndex,
  types,
  defaults,
} from '../grafos.js';
import { uid, copy } from '../ui/base.js';
import { sound } from '../media/audio.js';
import { CURVAS, evaluarParametros, valorBaseEn } from '../automatizacion.js';

const nodes = () => session.project.graph.nodes,
  edges = () => session.project.graph.connections,
  node = (id) => nodes().find((n) => n.id === id),
  sel = () => node(session.selected),
  find = (i) => nodes().find((n) => idx(n) === i),
  time = () => session.frame / session.project.canvas.fps;

function order() {
  return ordenar(nodes(), edges());
}

function connect(a, b, i = 0, type, silent = false, multiple = false) {
  if (!a || !b) return false;
  let input = inputsOf(b),
    outputs = [...outputsOf(a)],
    fromIndex =
      typeof type === 'number'
        ? type
        : type
          ? outputs.indexOf(type)
          : Math.max(
              0,
              outputs.findIndex((x) => fits(x, input[i])),
            );
  if (
    !Number.isInteger(i) ||
    !Number.isInteger(fromIndex) ||
    i < 0 ||
    i >= input.length ||
    fromIndex < 0 ||
    fromIndex >= outputs.length
  )
    return false;
  let old = edges(),
    edge = {
      id: uid(),
      patch: !fits(outputs[fromIndex], input[i]),
      fromNode: a.id,
      fromPort: portId(outputs, fromIndex),
      fromIndex,

      toNode: b.id,
      toPort: portId(input, i),
      toIndex: i,
    };
  session.project.graph.connections = [
    ...old.filter((e) => {
      if (e.toNode !== b.id || inputIndex(b, e) !== i) return true;
      return multiple
        ? e.fromNode !== a.id || outIndex(node(e.fromNode), e) !== fromIndex
        : false;
    }),
    edge,
  ];
  if (!order()) {
    edge.delayed = true;
    if (!order()) {
      session.project.graph.connections = old;
      return false;
    }
  }

  if (!silent) sound('node_connect');
  return true;
}

function make(i, params = {}, inputs = []) {
  let n = {
    id: uid(),
    type: types[i],
    x: 0,
    y: 0,
    bypass: false,
    locked: false,
    params: { ...defaults(i), ...copy(params) },
  };
  nodes().push(n);
  inputs.forEach((a, j) => connect(a, n, j, null, true));
  return n;
}

const curves = CURVAS;

function resolve(n, t) {
  return evaluarParametros(
    n,
    t,
    session.project.timeline.tracks,
    (id, delayed) =>
      delayed ? previousSignal(session.cache, id) : session.cache.get(id)?.S,
  );
}

function pistaDe(nodeId, key) {
  return session.project.timeline.tracks.find(
    (tr) => tr.nodeId === nodeId && tr.key === key,
  );
}

function valorBaseEnProyecto(n, key, t) {
  return valorBaseEn(n, key, t, session.project.timeline.tracks);
}

const duracion = () => session.project.canvas.loopDuration || 10;

function limpiarPistasVacias() {
  session.project.timeline.tracks = session.project.timeline.tracks.filter(
    (tr) => tr.keys.length,
  );
}

export {
  find,
  time,
  edges,
  order,
  resolve,
  node,
  nodes,
  make,
  sel,
  connect,
  duracion,
  pistaDe,
  valorBaseEnProyecto,
  curves,
  limpiarPistasVacias,
};
