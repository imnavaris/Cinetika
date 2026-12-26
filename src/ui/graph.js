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
} from '../grafos.js';
import { ptype, pc, color, symbols } from '../engine/fonts.js';
import { html, esc, $, round } from './base.js';
import { nodes, edges, node } from '../engine/graph.js';
import { portY, cardHeight, cardWidth } from '../components/node.js';
import { session } from '../session.js';
import { ic, btn } from '../components/controls.js';
import { minis } from './previews.js';
import { leerLink } from '../automatizacion.js';
import { graphEl } from './canvas.js';
import { clamp } from '../primitivas.js';

const signature = (n) =>
  [def(n).inputs, def(n).outputs]
    .map((s) => [...s].map((k) => ptype[k]).join(' + ') || '∅')
    .join(' → ');

function graph() {
  html(
    '#nodes',
    nodes()
      .map((n) => {
        let i = idx(n),
          out = outputsOf(n),
          inp = inputsOf(n),
          ports = (s, o) =>
            [...s]
              .map(
                (k, j) =>
                  `<button title="${o ? 'Salida' : 'Entrada'}: ${ptype[k]}${s.length > 1 ? ' ' + (j + 1) : ''}" aria-label="${o ? 'Salida' : 'Entrada'} ${ptype[k]} ${j + 1}" class="port ${k} ${s.length > 1 ? 'multi' : ''} ${j === 1 ? 'second' : j === 2 ? 'third' : ''}" data-${o ? 'out' : 'in'}="${j}" data-index="${j}" data-port="${portId(s, j)}" data-kind="${k}" style="--p:${colors[pc[k]]};${o ? 'right' : 'left'}:-7px;top:calc(50% + ${portY(n, s, j) - cardHeight(n) / 2 - 7}px)"></button>`,
              )
              .join('');
        return `<div class="node ${session.selected === n.id || session.graphSel.has(n.id) ? 'sel' : ''} ${n.bypass ? 'bypass' : ''}" data-node="${n.id}" tabindex="0" aria-label="${names[i]}" style="width:${cardWidth(n)}px;height:${cardHeight(n)}px;--c:${i === 35 ? esc(n.params.colorBorde) : color(i)};left:${n.x}px;top:${n.y}px" title="${signature(n)}"><div class="nh">${ic(symbols[i])}<span class="cut">${i === 35 ? esc(n.params.título) : names[i]}</span><small class="end"></small>${btn('nodeInfo:' + n.id, 'info', 'Valores en vivo', n.info ? 'on' : '')}</div>${i === 35 ? '<div class="noteText">' + esc(n.params.cuerpo) + '</div>' : '<canvas width="260" height="176"></canvas>'}${n.info ? '<div class="nodeInfo"></div>' : ''}<button class="grip" aria-label="Redimensionar nodo"></button><div class="flags">${['B', 'L', 'D'].map((v, j) => btn(['bypass', 'lock', 'display'][j] + ':' + n.id, '', ['Omitir', 'Bloquear', 'Visualizar aquí'][j], [n.bypass, n.locked, session.project.graph.displayNodeId === n.id][j] ? 'on' : '', v)).join('')}</div>${ports(inp, false)}${ports(out, true)}</div>`;
      })
      .join(''),
  );
  wires();
  minis(true);
}

const bez = (x, y, a, b) =>
  `M${x} ${y} C${x + Math.max(42, (a - x) * 0.5)} ${y} ${a - Math.max(42, (a - x) * 0.5)} ${b} ${a} ${b}`;

function wires(tmp = '') {
  html(
    '#wires',
    edges()
      .map((e) => {
        let a = node(e.fromNode),
          b = node(e.toNode),
          k = outType(a, e);
        return `<path class="${e.delayed ? 'delayed' : e.patch ? 'patch' : ''}" data-edge="${e.id}" stroke="${session.wire === e.id ? 'var(--mint)' : color(idx(a))}" d="${bez(a.x + cardWidth(a), a.y + portY(a, outputsOf(a), outIndex(a, e)), b.x, b.y + portY(b, inputsOf(b), inputIndex(b, e)))}"><title>${e.delayed ? 'Memoria · un fotograma' : e.patch ? 'Conexión libre sin conversión' : ptype[k]}</title></path>`;
      })
      .join('') +
      nodes()
        .flatMap((b) =>
          Object.values(b.links || {}).map((raw) => {
            const link = leerLink(raw),
              a = node(link?.source);
            if (!a || link.enabled === false) return '';
            const d = bez(
              a.x + cardWidth(a),
              a.y + cardHeight(a) / 2,
              b.x,
              b.y + 19,
            );
            return (
              '<path class="mapping" d="' +
              d +
              '"/><circle class="pulse" r="3" style="offset-path:path(&quot;' +
              d +
              '&quot;)"/>'
            );
          }),
        )
        .join('') +
      tmp,
  );
}

function tmpWire(on, d) {
  if (on && !session.wtmpEl) {
    session.wtmpEl = document.createElementNS(
      'http://www.w3.org/2000/svg',
      'path',
    );
    session.wtmpEl.setAttribute('stroke', 'var(--mint)');
    session.wtmpEl.style.pointerEvents = 'none';
    session.wtmpEl.classList.add('pendingWire');
    $('#wires').appendChild(session.wtmpEl);
  } else if (!on && session.wtmpEl) {
    session.wtmpEl.remove();
    session.wtmpEl = null;
  }
  if (session.wtmpEl && d) session.wtmpEl.setAttribute('d', d);
}

function gTransform() {
  graphEl.dataset.detail =
    session.gz < 0.52 ? 'small' : session.gz < 0.76 ? 'medium' : 'large';
  if ($('#gz')) $('#gz').textContent = round(session.gz * 100) + '%';
  $('#world').style.transform =
    `translate(${session.gx}px,${session.gy}px) scale(${session.gz})`;
  $('#graph').style.backgroundPosition = `${session.gx}px ${session.gy}px`;
}

function fitGraph() {
  if (!nodes().length || !$('#graph').clientHeight) return;
  let W = graphEl.clientWidth,
    H = graphEl.clientHeight;

  let a = nodes().map((n) => n.x),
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
  x = $('#graph').clientWidth / 2,
  y = $('#graph').clientHeight / 2,
) {
  let z = clamp(session.gz * f, 0.12, 3);
  session.gx = x - ((x - session.gx) * z) / session.gz;
  session.gy = y - ((y - session.gy) * z) / session.gz;
  session.gz = z;
  gTransform();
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
};
