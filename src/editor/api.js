import { session } from '../session.js';
import {
  nodes,
  node,
  edges,
  make,
  connect as graphConnect,
  find,
  pistaDe,
  time,
  duracion,
} from '../engine/graph.js';
import {
  idx,
  names,
  defaults,
  schemas,
  range,
  def,
  registry,
  fam,
} from '../grafos.js';
import { presetsFor } from './presets.js';
import { load } from './project.js';
import { push, changed } from './persistence.js';
import { validProject, uid, copy } from '../ui/base.js';
import { clamp } from '../primitivas.js';
import { ponerClave, leerLink } from '../automatizacion.js';
import { blank } from './blank.js';
import { refresh } from './selection.js';
import { sheet, render } from '../ui/canvas.js';

function registerExampleProvider(fn) {
  globalThis.__cinetikaExampleProvider = fn;
}
const getExampleProvider = () => globalThis.__cinetikaExampleProvider || null;

/**
 * Normaliza un objeto de entrada de mensaje OSC/externo y lo aplica al
 * proyecto actual. Soporta direcciones:
 * - /cinetika/bpm (args: [bpm])
 * - /cinetika/time (args: [segundos])
 * - /cinetika/param/<nodeId>/<key> (args: [valor])
 * - /cinetika/cc/<ccNum> (args: [0..127] o [0..1], mapeado vía midiBindings)
 */
function ingestOSCMessage(msg = {}) {
  const address = String(msg.address || '').trim();
  const args = Array.isArray(msg.args) ? msg.args : [msg.args];
  if (!address) return { ok: false, error: 'Falta address OSC' };

  const num = Number(args[0]);
  if (address === '/cinetika/bpm' && Number.isFinite(num)) {
    session.project.canvas.bpm = clamp(num, 20, 320);
    session.dirty = true;
    return { ok: true, kind: 'bpm', value: session.project.canvas.bpm };
  }
  if (address === '/cinetika/time' && Number.isFinite(num)) {
    const fps = session.project.canvas.fps || 60;
    const total = Math.max(1, Math.round(duracion() * fps));
    session.frame = ((Math.round(num * fps) % total) + total) % total;
    session.dirty = true;
    return { ok: true, kind: 'time', frame: session.frame, t: time() };
  }
  const paramMatch = address.match(/^\/cinetika\/param\/([^/]+)\/([^/]+)$/);
  if (paramMatch) {
    const [, nodeId, key] = paramMatch;
    const n = node(nodeId);
    if (!n) return { ok: false, error: `Nodo no encontrado: ${nodeId}` };
    if (!(key in n.params))
      return { ok: false, error: `Parámetro desconocido: ${key}` };
    const nextVal = args[0];
    n.params[key] =
      typeof n.params[key] === 'number' && Number.isFinite(Number(nextVal))
        ? Number(nextVal)
        : nextVal;
    session.dirty = true;
    return { ok: true, kind: 'param', nodeId, key, value: n.params[key] };
  }
  const ccMatch = address.match(/^\/cinetika\/cc\/(\d+)$/);
  if (ccMatch && Number.isFinite(num)) {
    const cc = Number(ccMatch[1]);
    const norm = num > 1 ? clamp(num / 127, 0, 1) : clamp(num, 0, 1);
    const bindings = (session.project.midiBindings || []).filter(
      (b) => Number(b.cc) === cc,
    );
    let applied = 0;
    for (const b of bindings) {
      const target = node(b.nodeId);
      if (!target || !(b.param in target.params)) continue;
      const [min, max] = range(b.param, idx(target));
      target.params[b.param] = min + (max - min) * norm;
      applied++;
    }
    if (applied) session.dirty = true;
    return { ok: true, kind: 'cc', cc, value: norm, applied };
  }
  return { ok: false, error: `Dirección OSC no soportada: ${address}` };
}

function randomizeParamsForNode(n, seed = Date.now()) {
  if (!n) return null;
  const i = idx(n);
  const schema = schemas[i] || {};
  let s = Math.floor(seed) >>> 0;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const skip = new Set([
    'texto',
    'cuerpo',
    'fuente',
    'recursoId',
    'ancho',
    'alto',
    'formato',
    'fondoTransparente',
    'anillos',
    'paradas',
  ]);
  for (const [k, v] of Object.entries(n.params || {})) {
    if (skip.has(k)) continue;
    if (typeof v === 'number') {
      const [min, max, step = 0.01] = range(k, i);
      if (!Number.isFinite(min) || !Number.isFinite(max) || max <= min)
        continue;
      const raw = min + rand() * (max - min);
      const q = step > 0 ? Math.round(raw / step) * step : raw;
      const dec =
        step >= 1 ? 0 : Math.min(4, (String(step).split('.')[1] || '').length);
      n.params[k] = Number(clamp(q, min, max).toFixed(dec));
    } else if (typeof v === 'boolean') {
      n.params[k] = rand() > 0.5;
    } else if (typeof schema[k] === 'string' && schema[k].includes('|')) {
      const opts = schema[k].split('|');
      n.params[k] = opts[Math.floor(rand() * opts.length)];
    }
  }
  return copy(n.params);
}

let realtimeSocket = null;
const externalListeners = new Set();

/**
 * API pública para agentes, scripts, futuro servidor MCP y puentes OSC/Ableton.
 * Disponible en el navegador como `window.cinetikaAPI`.
 */
function createCinetikaAPI() {
  const safeRefresh = () => {
    try {
      if (typeof document !== 'undefined') refresh();
    } catch {
      // En modo headless/Node no hay DOM
    }
  };
  const commit = (withHistory = true) => {
    if (withHistory) {
      try {
        push();
      } catch {
        // Sin historial en Node
      }
    }
    session.dirty = true;
    try {
      if (typeof window !== 'undefined' && typeof document !== 'undefined')
        changed();
    } catch {
      // Sin DOM
    }
    safeRefresh();
  };

  return {
    version: '1.0.0',

    // --- Proyecto y lienzo ---
    getState() {
      return {
        title: session.project.title,
        canvas: copy(session.project.canvas),
        displayNodeId: session.project.graph.displayNodeId,
        frame: session.frame,
        time: time(),
        playing: Boolean(session.playing),
        nodeCount: nodes().length,
        connectionCount: edges().length,
        project: copy(session.project),
      };
    },
    loadProject(project) {
      if (!validProject(project))
        return { ok: false, error: 'Proyecto inválido según esquema' };
      try {
        load(copy(project));
      } catch {
        session.project = copy(project);
        session.dirty = true;
      }
      safeRefresh();
      return { ok: true, title: session.project.title };
    },
    resetProject(title = 'Nueva composición') {
      const p = blank(title);
      session.project = p;
      session.dirty = true;
      safeRefresh();
      return { ok: true, id: p.id };
    },
    setTitle(title) {
      session.project.title = String(title || '').slice(0, 120);
      commit(false);
      return { ok: true, title: session.project.title };
    },
    setCanvas(patch = {}) {
      const c = session.project.canvas;
      for (const k of ['width', 'height', 'fps', 'bpm', 'loopDuration', 'seed'])
        if (patch[k] !== undefined && Number.isFinite(Number(patch[k])))
          c[k] = Number(patch[k]);
      if (patch.preset) c.preset = String(patch.preset);
      commit(true);
      return { ok: true, canvas: copy(c) };
    },

    // --- Catálogo y nodos ---
    listOperators() {
      return names.map((name, i) => ({
        index: i,
        type: registry[i]?.type || String(i),
        name,
        family: fam[i],
        inputs: def(i)?.inputs || [],
        outputs: def(i)?.outputs || [],
        defaults: copy(defaults(i) || {}),
        presets: copy(presetsFor(registry[i]?.type || i) || []),
      }));
    },
    listNodes() {
      return nodes().map((n) => ({
        id: n.id,
        type: n.type,
        index: idx(n),
        name: names[idx(n)],
        x: n.x,
        y: n.y,
        bypass: Boolean(n.bypass),
        locked: Boolean(n.locked),
        params: copy(n.params),
        links: copy(n.links || {}),
      }));
    },
    addNode(typeIdx, x = 0, y = 0, params = {}) {
      const i = Number(typeIdx);
      if (!Number.isInteger(i) || i < 0 || i >= names.length)
        return { ok: false, error: `Operador inválido: ${typeIdx}` };
      const n = make(i, params);
      n.x = Number(x) || 0;
      n.y = Number(y) || 0;
      commit(true);
      return { ok: true, id: n.id, node: copy(n) };
    },
    removeNode(id) {
      const list = session.project.graph.nodes;
      const pos = list.findIndex((n) => n.id === id);
      if (pos < 0) return { ok: false, error: `Nodo no encontrado: ${id}` };
      list.splice(pos, 1);
      session.project.graph.connections =
        session.project.graph.connections.filter(
          (e) => e.fromNode !== id && e.toNode !== id,
        );
      for (const other of list) {
        if (!other.links) continue;
        for (const [k, lk] of Object.entries(other.links)) {
          const parsed = leerLink(lk);
          if (parsed?.source === id) delete other.links[k];
        }
      }
      if (session.project.graph.displayNodeId === id) {
        const out = find(33) || list[list.length - 1];
        session.project.graph.displayNodeId = out?.id || null;
      }
      commit(true);
      return { ok: true, removed: id };
    },
    duplicateNode(id, dx = 48, dy = 48) {
      const orig = node(id);
      if (!orig) return { ok: false, error: `Nodo no encontrado: ${id}` };
      const dup = make(idx(orig), copy(orig.params));
      dup.x = (orig.x || 0) + dx;
      dup.y = (orig.y || 0) + dy;
      commit(true);
      return { ok: true, id: dup.id, node: copy(dup) };
    },
    updateNode(id, patch = {}) {
      const n = node(id);
      if (!n) return { ok: false, error: `Nodo no encontrado: ${id}` };
      if (patch.params && typeof patch.params === 'object') {
        Object.assign(n.params, patch.params);
      }
      for (const k of ['x', 'y'])
        if (patch[k] !== undefined && Number.isFinite(Number(patch[k])))
          n[k] = Number(patch[k]);
      for (const k of ['bypass', 'locked'])
        if (patch[k] !== undefined) n[k] = Boolean(patch[k]);
      if (patch.display) session.project.graph.displayNodeId = n.id;
      commit(true);
      return { ok: true, node: copy(n) };
    },
    randomizeNode(id, seed = Date.now()) {
      const n = node(id);
      if (!n) return { ok: false, error: `Nodo no encontrado: ${id}` };
      const params = randomizeParamsForNode(n, seed);
      commit(true);
      return { ok: true, id, params };
    },
    applyPreset(id, presetIdx) {
      const n = node(id);
      if (!n) return { ok: false, error: `Nodo no encontrado: ${id}` };
      const list = presetsFor(n.type);
      const pr = list[Number(presetIdx)];
      if (!pr) return { ok: false, error: `Preset inválido: ${presetIdx}` };
      Object.assign(n.params, copy(pr.params || {}));
      commit(true);
      return { ok: true, id, preset: pr.nombre, params: copy(n.params) };
    },

    // --- Conexiones y mapeo de parámetros ---
    connect(fromId, toId, slot = 0, delayed = false) {
      const from = node(fromId);
      const to = node(toId);
      if (!from || !to)
        return { ok: false, error: 'Origen o destino inválido' };
      const ok = graphConnect(from, to, Number(slot) || 0, Boolean(delayed));
      commit(ok);
      return { ok, connections: copy(session.project.graph.connections) };
    },
    disconnect(fromId, toId, slot = null) {
      const before = session.project.graph.connections.length;
      const to = node(toId);
      const toInputs = to ? def(to)?.inputs || [] : [];
      session.project.graph.connections =
        session.project.graph.connections.filter((e) => {
          if (e.fromNode !== fromId || e.toNode !== toId) return true;
          if (slot === null) return false;
          if (e.toPort === slot || String(e.toPort) === String(slot))
            return false;
          if (typeof slot === 'number' && slot === 0 && toInputs.length <= 1)
            return false;
          const m = String(e.toPort || '').match(/(\d+)$/);
          if (m && Number(m[1]) === Number(slot)) return false;
          return true;
        });
      const removed = before - session.project.graph.connections.length;
      commit(removed > 0);
      return { ok: true, removed };
    },
    mapParam(fromId, toId, param, opts = {}) {
      const from = node(fromId);
      const to = node(toId);
      if (!from || !to)
        return { ok: false, error: 'Origen o destino inválido' };
      to.links ||= {};
      to.links[param] = {
        source: fromId,
        amount: opts.amount ?? 1,
        offset: opts.offset ?? 0,
        mode: opts.mode === 'sum' || opts.mode === 'add' ? 'sum' : 'set',
        enabled: opts.enabled !== false,
      };
      commit(true);
      return { ok: true, link: copy(to.links[param]) };
    },
    unmapParam(toId, param) {
      const to = node(toId);
      if (!to) return { ok: false, error: `Nodo no encontrado: ${toId}` };
      if (to.links) delete to.links[param];
      commit(true);
      return { ok: true, unmapped: param };
    },

    // --- Tiempo y cuadros clave ---
    setTime(seconds) {
      const fps = session.project.canvas.fps || 60;
      session.frame = Math.max(0, Math.round(Number(seconds) * fps));
      session.dirty = true;
      safeRefresh();
      return { ok: true, frame: session.frame, t: time() };
    },
    play() {
      session.playing = true;
      safeRefresh();
      return { ok: true, playing: true };
    },
    pause() {
      session.playing = false;
      safeRefresh();
      return { ok: true, playing: false };
    },
    setKey(nodeId, param, seconds, value, easing = 'lineal') {
      const n = node(nodeId);
      if (!n) return { ok: false, error: `Nodo no encontrado: ${nodeId}` };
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
      commit(true);
      return { ok: true, track: copy(tr) };
    },
    removeKey(nodeId, param, seconds) {
      const tr = pistaDe(nodeId, param);
      if (!tr) return { ok: false, error: 'Pista no encontrada' };
      const t = Number(seconds);
      const before = tr.keys.length;
      tr.keys = tr.keys.filter((k) => Math.abs(k.t - t) > 1e-3);
      commit(tr.keys.length !== before);
      return { ok: true, removed: before - tr.keys.length };
    },

    // --- Demos, exportación y diagnóstico ---
    listExamples() {
      const prov = getExampleProvider()?.();
      if (!prov) return [];
      return prov.titles.map((title, index) => ({
        index,
        title,
        category: prov.categoryOf(index),
      }));
    },
    loadExample(index) {
      const prov = getExampleProvider()?.();
      if (!prov) return { ok: false, error: 'Catálogo no inicializado' };
      const i = Number(index);
      if (!Number.isInteger(i) || i < 0 || i >= prov.titles.length)
        return { ok: false, error: `Demo inválido: ${index}` };
      const p = prov.build(i);
      try {
        load(p);
      } catch {
        session.project = p;
        session.dirty = true;
      }
      safeRefresh();
      return { ok: true, index: i, title: prov.titles[i] };
    },
    renderFrame(seconds = null, mime = 'image/png') {
      if (seconds !== null) this.setTime(seconds);
      try {
        if (typeof render === 'function') render(true);
        const url = sheet?.toDataURL?.(mime) || '';
        return {
          ok: true,
          t: time(),
          frame: session.frame,
          width: sheet?.width || session.project.canvas.width,
          height: sheet?.height || session.project.canvas.height,
          dataUrl: url,
        };
      } catch (err) {
        return { ok: false, error: String(err?.message || err) };
      }
    },
    getDiagnostics() {
      try {
        if (typeof globalThis.window?.__cinetikaDiag === 'function')
          return { ok: true, report: globalThis.window.__cinetikaDiag() };
        return {
          ok: true,
          report: {
            nodes: nodes().length,
            connections: edges().length,
            displayNodeId: session.project.graph.displayNodeId,
            valid: validProject(session.project),
          },
        };
      } catch (err) {
        return { ok: false, error: String(err?.message || err) };
      }
    },

    // --- Puente en tiempo real (OSC / Ableton / Wi-Fi WebSocket) ---
    ingestOSCMessage,
    onExternalEvent(fn) {
      if (typeof fn !== 'function') return () => {};
      externalListeners.add(fn);
      return () => externalListeners.delete(fn);
    },
    connectRealtimeSocket(url) {
      if (typeof WebSocket === 'undefined')
        return { ok: false, error: 'WebSocket no disponible en este entorno' };
      this.disconnectRealtimeSocket();
      try {
        realtimeSocket = new WebSocket(url);
        realtimeSocket.onmessage = (ev) => {
          try {
            const msg = JSON.parse(ev.data);
            const res = ingestOSCMessage(msg);
            for (const fn of externalListeners) fn(msg, res);
          } catch {
            // Ignora paquetes malformados
          }
        };
        return { ok: true, url };
      } catch (err) {
        return { ok: false, error: String(err?.message || err) };
      }
    },
    disconnectRealtimeSocket() {
      if (realtimeSocket) {
        try {
          realtimeSocket.close();
        } catch {
          // noop
        }
        realtimeSocket = null;
      }
      return { ok: true };
    },
  };
}

function installAgentAPI() {
  const api = createCinetikaAPI();
  if (typeof window !== 'undefined') window.cinetikaAPI = api;
  return api;
}

export {
  createCinetikaAPI,
  installAgentAPI,
  registerExampleProvider,
  ingestOSCMessage,
  randomizeParamsForNode,
};
