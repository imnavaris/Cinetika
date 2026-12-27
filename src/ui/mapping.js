import { inputsOf, inputIndex, def, label, idx } from '../grafos.js';
import { section } from './fields.js';
import { edges, node, order, nodes } from '../engine/graph.js';
import { ptype } from '../engine/fonts.js';
import { esc, copy, $ } from './base.js';
import { session } from '../session.js';
import { leerLink, escribirLink } from '../automatizacion.js';
import { btn } from '../components/controls.js';

function connectionPanel(n) {
  let inputs = inputsOf(n);
  if (!inputs.length) return '';
  return section(
    'Entradas',
    [...inputs]
      .map((k, j) => {
        let list = edges().filter(
          (e) => e.toNode === n.id && inputIndex(n, e) === j,
        );
        return `<div class="field"><span>${ptype[k]}${inputs.length > 1 ? ' ' + (j + 1) : ''}</span><div class="row grow">${
          list.length
            ? list
                .map((e) => {
                  let a = node(e.fromNode);
                  return `<button data-act="sel:${e.fromNode}" title="Seleccionar ${esc(def(a)?.name || 'origen')}">${esc(def(a)?.name || 'Origen')}</button><button class="ico" data-act="disconnect:${e.id}" aria-label="Quitar conexión" title="Quitar conexión">×</button>`;
                })
                .join('')
            : '<small>Sin conexión</small>'
        }<button class="ico" data-act="connectInput:${n.id}:${j}" aria-label="Añadir entrada ${j + 1}" title="Añadir entrada compatible">+</button></div></div>`;
      })
      .join(''),
  );
}

function signalOrigin(v) {
  if (!v) return 'Señal eliminada';
  let i = idx(v),
    f = v.params?.fuente || '';
  if (i === 29) {
    if (f === 'Web MIDI CC') return `Web MIDI · CC ${v.params.canalCC}`;
    if (f.includes('Cursor')) return f;
    return `Micrófono · ${f.replace(/^Micrófono\s*/, '')} (${
      session.micStream ? 'en vivo' : 'sin activar'
    })`;
  }
  if (i === 27) return `LFO · ${v.params?.forma || 'Seno'}`;
  if (i === 28) return 'Puerta lógica';
  return def(v).name;
}

function resumenLink(raw) {
  let l = leerLink(raw);
  if (!l) return '';
  let name = signalOrigin(node(l.source)),
    n = (x) => (+x.toFixed(3)).toString();
  if (!l.enabled) return name + ' · desactivado';
  let amount = l.amount === 1 ? '' : n(l.amount) + ' × ',
    offset = l.offset
      ? (l.offset > 0 ? ' + ' : ' − ') + n(Math.abs(l.offset))
      : '';
  return (
    name +
    ' → ' +
    (l.mode === 'set' ? 'reemplaza' : 'suma') +
    ' ' +
    amount +
    'señal' +
    offset
  );
}

function aplicarLink(target, key, raw) {
  let l = escribirLink(raw);
  if (
    !target ||
    !l ||
    !node(l.source) ||
    l.source === target.id ||
    typeof target.params?.[key] !== 'number'
  )
    return false;
  let prev = target.links ? copy(target.links) : null;
  (target.links ??= {})[key] = l;
  if (!order()) {
    l.delayed = true;
    if (!order()) {
      if (prev) target.links = prev;
      else delete target.links;
      return false;
    }
  }
  return true;
}

function camposAjustesLink(link = null) {
  let l = leerLink(link) || {
    amount: 1,
    offset: 0,
    mode: 'sum',
    enabled: true,
  };
  return (
    `<div class="row"><label class="field grow"><span>Cantidad</span><input id="mapAmount" type="number" step="any" value="${l.amount}"></label><label class="field grow"><span>Desplazamiento</span><input id="mapOffset" type="number" step="any" value="${l.offset}"></label></div>` +
    `<label class="field"><span>Modo</span><select id="mapMode"><option value="sum"${l.mode === 'sum' ? ' selected' : ''}>Sumar al valor del parámetro</option><option value="set"${l.mode === 'set' ? ' selected' : ''}>Reemplazar el valor del parámetro</option></select></label>` +
    `<label class="field"><span>Activo</span><input id="mapEnabled" type="checkbox"${l.enabled ? ' checked' : ''}></label>` +
    '<small>Sumar: parámetro + desplazamiento + señal × cantidad. Reemplazar: desplazamiento + señal × cantidad. Se recalcula en cada cuadro.</small>'
  );
}

function camposFuenteParam(target, selectedKey = '', selectedSource = '') {
  let srcs = nodes().filter(
      (v) => v.id !== target.id && [...def(v).outputs].includes('S'),
    ),
    numeric = Object.keys(target.params || {}).filter(
      (k) => typeof target.params[k] === 'number',
    );
  if (!selectedKey || !numeric.includes(selectedKey))
    selectedKey = numeric[0] || '';
  if (!selectedSource || !srcs.some((v) => v.id === selectedSource))
    selectedSource = srcs[0]?.id || '';
  return (
    `<label class="field"><span>Señal origen</span><select id="mapSrc">${
      srcs
        .map(
          (v) =>
            `<option value="${esc(v.id)}"${v.id === selectedSource ? ' selected' : ''}>${esc(def(v).name)} · ${esc(signalOrigin(v))}</option>`,
        )
        .join('') || '<option value="">Sin señales disponibles</option>'
    }</select></label>` +
    `<label class="field"><span>Parámetro destino</span><select id="mapDst">${
      numeric
        .map(
          (k) =>
            `<option value="${esc(k)}"${k === selectedKey ? ' selected' : ''}>${label(k)}</option>`,
        )
        .join('') || '<option value="">Sin parámetros numéricos</option>'
    }</select></label>`
  );
}

function leerAjustesLink() {
  let amount = +$('#mapAmount')?.value,
    offset = +$('#mapOffset')?.value;
  if (!Number.isFinite(amount) || !Number.isFinite(offset)) return null;
  return {
    amount,
    offset,
    mode: $('#mapMode')?.value === 'set' ? 'set' : 'sum',
    enabled: !!$('#mapEnabled')?.checked,
  };
}

function mappingPanel(n) {
  let p = n.params,
    sigs = nodes().filter(
      (v) => v.id !== n.id && [...def(v).outputs].includes('S'),
    ),
    numeric = Object.keys(p).filter((k) => typeof p[k] === 'number'),
    links = Object.entries(n.links || {}),
    rows = links
      .map(([k, raw]) => {
        let l = leerLink(raw),
          activo = l?.enabled !== false;
        return `<div class="map-row${activo ? '' : ' off'}"><div class="grow"><strong>${esc(label(k))}</strong><small class="cut">${esc(resumenLink(raw) || 'Mapeo inválido')}</small></div>${btn('editMap:' + k, 'mapping', 'Editar mapeo')}${btn('unlink:' + k, 'trash', 'Quitar mapeo')}</div>`;
      })
      .join('');
  return section(
    'Mapeo de parámetros',
    (rows || '<small>Sin mapeos activos</small>') +
      (numeric.length && sigs.length
        ? btn('mapParam', 'plus', 'Mapear desde señal…', 'border')
        : '') +
      (def(n).outputs.includes('S')
        ? btn('mapFromSignal', 'plus', 'Mapear a otro operador…', 'border')
        : ''),
  );
}

export {
  signalOrigin,
  resumenLink,
  connectionPanel,
  mappingPanel,
  camposFuenteParam,
  camposAjustesLink,
  leerAjustesLink,
  aplicarLink,
};
