import { names, idx, label } from '../grafos.js';
import { modal, close } from '../components/dialog.js';
import { session } from '../session.js';
import { esc, copy } from '../ui/base.js';
import { sel, nodes } from '../engine/graph.js';
import { refresh } from './selection.js';
import { changed } from './persistence.js';

const undo = [],
  redo = [],
  historiaT = [];

function fmtHist(v) {
  if (v === undefined) return '∅';
  if (typeof v === 'number') return String(Math.round(v * 1000) / 1000);
  if (typeof v === 'string') return v.length > 28 ? v.slice(0, 28) + '…' : v;
  if (Array.isArray(v)) return '[' + v.length + ' elementos]';
  if (v && typeof v === 'object') return '{}';
  return String(v);
}

function diffProyecto(a, b) {
  let out = [],
    na = new Map(a.graph.nodes.map((n) => [n.id, n])),
    nb = new Map(b.graph.nodes.map((n) => [n.id, n]));
  if (a.title !== b.title) out.push(`Título: «${a.title}» → «${b.title}»`);
  for (const [id, n] of na)
    if (!nb.has(id)) out.push('Eliminar nodo ' + (names[idx(n)] || n.type));
  for (const [id, n] of nb)
    if (!na.has(id)) out.push('Añadir nodo ' + (names[idx(n)] || n.type));
  for (let [id, n] of na) {
    let m = nb.get(id);
    if (!m) continue;
    let keys = new Set([
      ...Object.keys(n.params || {}),
      ...Object.keys(m.params || {}),
    ]);
    for (let k of keys) {
      let x = n.params?.[k],
        y = m.params?.[k];
      if (JSON.stringify(x) !== JSON.stringify(y))
        out.push(
          `${names[idx(n)]} · ${label(k)}: ${fmtHist(x)} → ${fmtHist(y)}`,
        );
    }
    for (let k of ['bypass', 'locked'])
      if (!!n[k] !== !!m[k])
        out.push(
          `${names[idx(n)]} · ${k === 'bypass' ? 'omitir' : 'bloquear'} ${m[k] ? 'activado' : 'desactivado'}`,
        );
    if (JSON.stringify(n.links || {}) !== JSON.stringify(m.links || {}))
      out.push(`${names[idx(n)]} · mapeos actualizados`);
  }
  if (
    JSON.stringify(a.graph.connections) !== JSON.stringify(b.graph.connections)
  )
    out.push('Conexiones del grafo actualizadas');
  if (a.graph.displayNodeId !== b.graph.displayNodeId)
    out.push('Nodo visualizado cambiado');
  if (JSON.stringify(a.canvas) !== JSON.stringify(b.canvas))
    out.push('Lienzo actualizado');
  if (JSON.stringify(a.timeline) !== JSON.stringify(b.timeline))
    out.push('Línea de tiempo actualizada');
  if (JSON.stringify(a.projection) !== JSON.stringify(b.projection))
    out.push('Proyección actualizada');
  if (JSON.stringify(a.charOverrides) !== JSON.stringify(b.charOverrides))
    out.push('Modificaciones de caracteres actualizadas');
  return out;
}

function historial() {
  modal(
    'Historia de cambios',
    `<div class="col" style="gap:4px;max-height:60vh;overflow:auto">${undo
      .map((a, i) => {
        let cambio = diffProyecto(a, undo[i + 1] || session.project),
          txt = cambio.length
            ? cambio.slice(0, 3).join(' · ') +
              (cambio.length > 3 ? ` (+${cambio.length - 3})` : '')
            : 'Cambio de estado';
        return `<button class="border" data-act="saltar:${i}" style="text-align:left;height:auto;padding:6px 8px;white-space:normal"><span class="dim">${i + 1}. ${new Date(historiaT[i] || Date.now()).toLocaleTimeString()}</span><br>${esc(txt)}</button>`;
      })
      .join('')}${undo.length ? '' : '<p>Sin cambios todavía.</p>'}</div>`,
    560,
  );
}

function saltarHistoria(k) {
  if (k >= undo.length) return close();
  let states = [...undo, session.project],
    target = copy(states[k + 1]),
    snapshots = states.slice(0, k + 1).map(copy),
    times = historiaT.slice(0, k + 1);
  session.project = target;
  const dur = target?.canvas?.loopDuration || 10;
  const rawIn = target?.canvas?.loopIn;
  const rawOut = target?.canvas?.loopOut;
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
  undo.length = 0;
  undo.push(...snapshots);
  historiaT.length = 0;
  historiaT.push(...times);
  redo.length = 0;
  if (!sel()) session.selected = nodes()[0]?.id;
  session.selection = [];
  session.graphSel.clear();
  session.wire = null;
  session.cache.clear();
  close();
  refresh();
  changed();
  session.lastKey = null;
  session.lastEdit = 0;
}

export { undo, historiaT, redo, historial, saltarHistoria };
