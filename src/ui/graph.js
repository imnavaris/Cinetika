import {
  def,
  idx,
  outputsOf,
  inputsOf,
  portId,
  colors,
  names,
  outType,
  outIndex,
  inputIndex,
  fam,
  registry,
} from '../grafos.js';
import { ptype, pc, color, symbols, cssv } from '../engine/fonts.js';
import { html, esc, $, round, ctx, msg } from './base.js';
import { nodes, edges, node } from '../engine/graph.js';
import { portY, cardHeight, cardWidth } from '../components/node.js';
import { session } from '../session.js';
import { ic, btn } from '../components/controls.js';
import { minis } from './previews.js';
import { leerLink } from '../automatizacion.js';
import { signalOrigin } from './mapping.js';
import { graphEl } from './canvas.js';
import { clamp } from '../primitivas.js';
import { layout } from '../editor/examples.js';
import { push, changed } from '../editor/persistence.js';
import { gesture } from '../editor/gestures.js';

const FAM_FALLBACK = {
  GEN: '#38bdf8',
  GEO: '#a78bfa',
  MOD: '#fbbf24',
  COMP: '#fb7185',
  EXPR: '#34d399',
  OUT: '#f472b6',
};

const signature = (n) => {
  const ins = [...def(n).inputs].map((k) => ptype[k]);
  const outs = [...def(n).outputs].map((k) => ptype[k]);
  if (!ins.length && !outs.length) return 'Anotación visual';
  if (!ins.length) return 'Genera: ' + outs.join(' + ');
  if (!outs.length) return 'Recibe: ' + ins.join(' + ');
  return ins.join(' + ') + ' → ' + outs.join(' + ');
};

function graph() {
  html(
    '#nodes',
    nodes()
      .map((n) => {
        const i = idx(n),
          out = outputsOf(n),
          inp = inputsOf(n),
          ports = (s, o) =>
            [...s]
              .map(
                (k, j) =>
                  `<button title="${o ? 'Salida' : 'Entrada'}: ${ptype[k]}${s.length > 1 ? ' ' + (j + 1) : ''}" aria-label="${o ? 'Salida' : 'Entrada'} ${ptype[k]} ${j + 1}" class="port ${k} ${s.length > 1 ? 'multi' : ''} ${j === 1 ? 'second' : j === 2 ? 'third' : ''}" data-${o ? 'out' : 'in'}="${j}" data-index="${j}" data-port="${portId(s, j)}" data-kind="${k}" style="--p:${colors[pc[k]]};${o ? 'right' : 'left'}:-7px;top:${portY(n, s, j) - 7}px"></button>`,
              )
              .join('');
        return `<div class="node ${session.selected === n.id || session.graphSel.has(n.id) ? 'sel' : ''} ${n.bypass ? 'bypass' : ''}" data-node="${n.id}" tabindex="0" aria-label="${names[i]}" style="width:${cardWidth(n)}px;height:${cardHeight(n)}px;--c:${i === 35 ? esc(n.params.colorBorde) : color(i)};left:${n.x}px;top:${n.y}px" title="${signature(n)}"><div class="nh">${ic(symbols[i])}<span class="cut">${i === 35 ? esc(n.params.título) : names[i]}</span><small class="end"></small>${btn('nodeInfo:' + n.id, 'info', 'Valores en vivo', n.info ? 'on' : '')}</div>${i === 35 ? '<div class="noteText">' + esc(n.params.cuerpo) + '</div>' : '<canvas width="260" height="176"></canvas>'}${n.info ? '<div class="nodeInfo"></div>' : ''}<button class="grip" aria-label="Redimensionar nodo"></button><div class="flags">${['B', 'L', 'D'].map((v, j) => btn(['bypass', 'lock', 'display'][j] + ':' + n.id, '', ['Omitir', 'Bloquear', 'Visualizar aquí'][j], [n.bypass, n.locked, session.project.graph.displayNodeId === n.id][j] ? 'on' : '', v)).join('')}</div>${ports(inp, false)}${ports(out, true)}</div>`;
      })
      .join(''),
  );
  wires();
  minis(true);
  renderMinimap();
}

const bez = (x, y, a, b) =>
  `M${x} ${y} C${x + Math.max(42, (a - x) * 0.5)} ${y} ${a - Math.max(42, (a - x) * 0.5)} ${b} ${a} ${b}`;

function edgePathD(e) {
  const a = node(e.fromNode),
    b = node(e.toNode);
  if (!a || !b) return '';
  return bez(
    a.x + cardWidth(a),
    a.y + portY(a, outputsOf(a), outIndex(a, e)),
    b.x,
    b.y + portY(b, inputsOf(b), inputIndex(b, e)),
  );
}

function wires(tmp = '') {
  const wiresEl = $('#wires');
  if (wiresEl && !wiresEl.getAttribute?.('viewBox')) {
    wiresEl.setAttribute?.('viewBox', '-2000 -2000 6000 6000');
  }
  const strokeCache = new Map();
  const resolveColor = (raw, fallback = '#60e4cc') => {
    if (!raw) return fallback;
    if (!raw.startsWith('var(')) return raw;
    if (strokeCache.has(raw)) return strokeCache.get(raw);
    const m = raw.match(/var\((--[^,)]+)/);
    const resolved =
      (m && typeof document !== 'undefined' ? cssv(m[1]) : '') || fallback;
    strokeCache.set(raw, resolved);
    return resolved;
  };
  html(
    '#wires',
    edges()
      .map((e) => {
        const a = node(e.fromNode),
          i = idx(a),
          k = outType(a, e),
          d = edgePathD(e),
          famFallback = FAM_FALLBACK[registry[i]?.family || 'OUT'] || '#60e4cc',
          stroke =
            session.wire === e.id
              ? resolveColor('var(--mint)', '#60e4cc')
              : resolveColor(color(i), famFallback);
        return `<path class="${e.delayed ? 'delayed' : e.patch ? 'patch' : ''}" data-edge="${e.id}" stroke="${stroke}" d="${d}"><title>${e.delayed ? 'Memoria · un fotograma' : e.patch ? 'Conexión libre sin conversión' : ptype[k]}</title></path>`;
      })
      .join('') +
      nodes()
        .flatMap((b) =>
          Object.entries(b.links || {}).map(([k, raw]) => {
            const link = leerLink(raw),
              a = node(link?.source);
            if (!a || link.enabled === false) return '';
            const d = bez(
                a.x + cardWidth(a),
                a.y + cardHeight(a) / 2,
                b.x,
                b.y + 19,
              ),
              lk = esc(b.id + ':' + k);
            return (
              '<path class="mapping" data-link="' +
              lk +
              '" d="' +
              d +
              '"><title>' +
              esc(signalOrigin(a) + ' → ' + def(b).name + ' · ' + k) +
              '</title></path>'
            );
          }),
        )
        .join('') +
      tmp,
  );
}

function updateWiresFor(ids) {
  const wiresEl = $('#wires');
  if (!wiresEl) return;
  const moved = ids instanceof Set ? ids : new Set(ids);
  if (!moved.size) return;

  const edgeEls = new Map();
  const linkEls = new Map();
  for (const el of wiresEl.children) {
    const eid = el.dataset?.edge;
    if (eid) edgeEls.set(eid, el);
    const lid = el.dataset?.link;
    if (lid) linkEls.set(lid, el);
  }

  for (const e of edges()) {
    if (!moved.has(e.fromNode) && !moved.has(e.toNode)) continue;
    const el = edgeEls.get(e.id);
    if (!el) continue;
    const d = edgePathD(e);
    if (d) el.setAttribute('d', d);
  }

  for (const b of nodes()) {
    if (!b.links) continue;
    for (const [k, raw] of Object.entries(b.links)) {
      const link = leerLink(raw);
      if (!link || link.enabled === false) continue;
      if (!moved.has(b.id) && !moved.has(link.source)) continue;
      const a = node(link.source);
      if (!a) continue;
      const lk = b.id + ':' + k,
        d = bez(a.x + cardWidth(a), a.y + cardHeight(a) / 2, b.x, b.y + 19);
      linkEls.get(lk)?.setAttribute('d', d);
    }
  }

  renderMinimap();
}

function tmpWire(on, d) {
  if (on && !session.wtmpEl) {
    session.wtmpEl = document.createElementNS(
      'http://www.w3.org/2000/svg',
      'path',
    );
    session.wtmpEl.setAttribute(
      'stroke',
      (typeof document !== 'undefined' ? cssv('--mint') : '') || '#60e4cc',
    );
    session.wtmpEl.style.pointerEvents = 'none';
    session.wtmpEl.classList.add('pendingWire');
    $('#wires').appendChild(session.wtmpEl);
  } else if (!on && session.wtmpEl) {
    session.wtmpEl.remove();
    session.wtmpEl = null;
  }
  if (session.wtmpEl && d) session.wtmpEl.setAttribute('d', d);
}

function familyColor(i) {
  const f = registry[i]?.family || 'OUT';
  const idxFam = fam.indexOf(f);
  const v = idxFam >= 0 ? cssv(`--fam-${f.toLowerCase()}`) : '';
  return v || FAM_FALLBACK[f] || '#60e4cc';
}

function ensureMinimap() {
  if (!graphEl || typeof document === 'undefined') return null;
  let el = document.getElementById?.('graphMinimap');
  if (!el) {
    if (typeof graphEl.appendChild !== 'function') return null;
    el = document.createElement('canvas');
    el.id = 'graphMinimap';
    el.className = 'minimap';
    el.width = 160;
    el.height = 100;
    el.setAttribute?.('aria-label', 'Minimapa del grafo');
    el.title = 'Minimapa · clic o arrastrar para navegar';
    graphEl.appendChild(el);
  }
  el.dataset ??= {};
  if (!el.dataset.bound && typeof el.addEventListener === 'function') {
    el.dataset.bound = '1';
    const panTo = (ev) => {
      const m = el._mapTransform;
      if (!m || !graphEl) return;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const mx = ((ev.clientX - r.left) / r.width) * el.width;
      const my = ((ev.clientY - r.top) / r.height) * el.height;
      const wx = m.bx + (mx - m.ox) / m.s;
      const wy = m.by + (my - m.oy) / m.s;
      session.gx = graphEl.clientWidth / 2 - wx * session.gz;
      session.gy = graphEl.clientHeight / 2 - wy * session.gz;
      gTransform();
    };
    el.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      e.preventDefault();
      panTo(e);
      gesture(e, (_x, _y, ev) => panTo(ev));
    });
  }
  return el;
}

function renderMinimap() {
  if (!graphEl || !graphEl.clientWidth || !graphEl.clientHeight) return;
  const el = ensureMinimap();
  if (!el || typeof el.getContext !== 'function') return;
  const cw = el.width || 160,
    ch = el.height || 100,
    q = ctx(el);
  if (!q || typeof q.fillRect !== 'function') return;
  q.setTransform(1, 0, 0, 1, 0, 0);
  q.clearRect(0, 0, cw, ch);
  q.fillStyle = cssv('--bg-base') || '#0c0e12';
  q.fillRect(0, 0, cw, ch);

  const list = nodes();
  const vx = -session.gx / session.gz,
    vy = -session.gy / session.gz,
    vw = graphEl.clientWidth / session.gz,
    vh = graphEl.clientHeight / session.gz;

  let minX = vx,
    minY = vy,
    maxX = vx + vw,
    maxY = vy + vh;
  for (const n of list) {
    if (n.x < minX) minX = n.x;
    if (n.y < minY) minY = n.y;
    const rx = n.x + cardWidth(n),
      by = n.y + cardHeight(n);
    if (rx > maxX) maxX = rx;
    if (by > maxY) maxY = by;
  }
  const pad = 48;
  const bx = minX - pad,
    by = minY - pad,
    bw = Math.max(1, maxX - minX + pad * 2),
    bh = Math.max(1, maxY - minY + pad * 2);
  const s = Math.min((cw - 8) / bw, (ch - 8) / bh),
    ox = (cw - bw * s) / 2,
    oy = (ch - bh * s) / 2;

  el._mapTransform = { bx, by, ox, oy, s };

  const mint = cssv('--mint') || '#60e4cc';
  for (const n of list) {
    const i = idx(n);
    const nx = ox + (n.x - bx) * s,
      ny = oy + (n.y - by) * s,
      nw = Math.max(4, cardWidth(n) * s),
      nh = Math.max(3, cardHeight(n) * s);
    q.fillStyle =
      i === 35 && n.params?.colorBorde ? n.params.colorBorde : familyColor(i);
    q.globalAlpha = n.bypass ? 0.35 : 0.85;
    q.fillRect(nx, ny, nw, nh);
    if (n.id === session.selected || session.graphSel.has(n.id)) {
      q.globalAlpha = 1;
      q.strokeStyle = mint;
      q.lineWidth = 1;
      q.strokeRect(nx - 0.5, ny - 0.5, nw + 1, nh + 1);
    }
  }

  q.globalAlpha = 1;
  const rx = ox + (vx - bx) * s,
    ry = oy + (vy - by) * s,
    rw = Math.max(4, vw * s),
    rh = Math.max(4, vh * s);
  q.fillStyle = 'rgba(96, 228, 204, 0.08)';
  q.fillRect(rx, ry, rw, rh);
  q.strokeStyle = mint;
  q.lineWidth = 1;
  q.strokeRect(rx, ry, rw, rh);
}

function gTransform() {
  graphEl.dataset.detail =
    session.gz < 0.52 ? 'small' : session.gz < 0.76 ? 'medium' : 'large';
  if ($('#gz')) $('#gz').textContent = round(session.gz * 100) + '%';
  $('#world').style.transform =
    `translate(${session.gx}px,${session.gy}px) scale(${session.gz})`;
  const step = Math.max(8, (session.graphGridSize || 20) * session.gz);
  const major = step * 4;
  $('#graph').style.backgroundSize =
    `${major}px ${major}px, ${major}px ${major}px, ${step}px ${step}px, ${step}px ${step}px`;
  $('#graph').style.backgroundPosition = `${session.gx}px ${session.gy}px`;
  renderMinimap();
}

function fitGraph() {
  if (!nodes().length || !$('#graph').clientHeight) return;
  const W = graphEl.clientWidth,
    H = graphEl.clientHeight;

  const a = nodes().map((n) => n.x),
    b = nodes().map((n) => n.y),
    x = Math.min(...a),
    y = Math.min(...b),
    w = Math.max(...nodes().map((n) => n.x + cardWidth(n))) - x,
    h = Math.max(...nodes().map((n) => n.y + cardHeight(n))) - y;

  session.gz = clamp(Math.min((W - 80) / w, (H - 20) / h), 0.13, 1.07);
  session.gx = (W - w * session.gz) / 2 - x * session.gz;
  session.gy = (H - h * session.gz) / 2 - y * session.gz;
  gTransform();
  wires();
}

function graphZoom(
  f,
  x = graphEl.clientWidth / 2,
  y = graphEl.clientHeight / 2,
) {
  const prev = session.gz;
  const z = clamp(prev * f, 0.12, 3);
  if (Math.abs(z - prev) < 1e-6) return;
  const wx = (x - session.gx) / prev;
  const wy = (y - session.gy) / prev;
  session.gx = x - wx * z;
  session.gy = y - wy * z;
  session.gz = z;
  gTransform();
}

function autoLayoutGraph() {
  if (!nodes().length) return;
  push();
  layout();
  graph();
  fitGraph();
  changed();
  msg('Grafo ordenado');
}

function alignSelectedNodes(axis = 'x') {
  const ids = session.graphSel.size
    ? [...session.graphSel]
    : session.selected
      ? [session.selected]
      : [];
  const list = ids.map((id) => node(id)).filter(Boolean);
  if (list.length < 2) {
    msg('Seleccioná 2 o más nodos para alinear');
    return;
  }
  push();
  const step = Math.max(4, session.graphGridSize || 20);
  if (axis === 'x') {
    const avgCx =
      list.reduce((s, n) => s + n.x + cardWidth(n) / 2, 0) / list.length;
    for (const n of list) {
      let nx = Math.round(avgCx - cardWidth(n) / 2);
      if (session.graphSnap) nx = Math.round(nx / step) * step;
      n.x = nx;
      const el = document.querySelector(`.node[data-node="${n.id}"]`);
      if (el) el.style.left = n.x + 'px';
    }
  } else {
    const avgCy =
      list.reduce((s, n) => s + n.y + cardHeight(n) / 2, 0) / list.length;
    for (const n of list) {
      let ny = Math.round(avgCy - cardHeight(n) / 2);
      if (session.graphSnap) ny = Math.round(ny / step) * step;
      n.y = ny;
      const el = document.querySelector(`.node[data-node="${n.id}"]`);
      if (el) el.style.top = n.y + 'px';
    }
  }
  updateWiresFor(list.map((n) => n.id));
  changed();
  msg(axis === 'x' ? 'Nodos alineados en X' : 'Nodos alineados en Y');
}

export {
  fitGraph,
  gTransform,
  graph,
  wires,
  signature,
  graphZoom,
  tmpWire,
  bez,
  updateWiresFor,
  autoLayoutGraph,
  alignSelectedNodes,
  renderMinimap,
};
