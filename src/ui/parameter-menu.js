import { sel, pistaDe, nodes } from '../engine/graph.js';
import { leerLink } from '../automatizacion.js';
import { session } from '../session.js';
import { esc } from './base.js';
import { label, def } from '../grafos.js';
import { resumenLink, signalOrigin } from './mapping.js';
import { btn } from '../components/controls.js';
import { modal } from '../components/dialog.js';

function paramMenu(k) {
  let n = sel();
  if (!n) return;
  let l = leerLink(n.links?.[k]),
    tr = pistaDe(n.id, k),
    ti = tr ? session.project.timeline.tracks.indexOf(tr) : -1,
    midi = session.project.midiBindings.some(
      (m) => m.nodeId === n.id && m.key === k,
    );
  let body =
    `<small><strong>${esc(label(k))}</strong> · ${esc(def(n).name)}</small>` +
    (l
      ? `<div class="map-row"><div class="grow"><strong>Señal vinculada</strong><small>${esc(resumenLink(l))}</small></div>${btn('editMap:' + k, 'sym', 'Editar mapeo')}${btn('unlink:' + k, 'trash', 'Quitar vínculo')}</div>`
      : '') +
    (tr
      ? `<div class="map-row"><div class="grow"><strong>Pista de cuadros clave</strong><small>${tr.keys.length} cuadros · curva ${esc(tr.curve)}</small></div>${btn('delTrack:' + ti, 'trash', 'Eliminar pista')}</div>`
      : '') +
    btn(
      'key:' + k,
      'plus',
      tr
        ? 'Añadir cuadro clave en el tiempo actual'
        : 'Crear pista y añadir cuadro clave',
      'border',
      tr ? 'Añadir cuadro clave' : 'Crear pista',
    ) +
    `<div class="row">${btn('paramCopy:' + k, 'copy', 'Copiar valor', 'border grow', 'Copiar')}${btn('paramPaste:' + k, '', 'Pegar valor', 'border grow', 'Pegar')}${btn('paramReset:' + k, 'reset', 'Restablecer valor', 'border grow', 'Restablecer')}</div>` +
    btn('learn:' + k, '', 'Asignar control MIDI', 'border');
  if (l || midi)
    body += btn('unlink:' + k, '', 'Desvincular señal y MIDI', 'border');
  let sigs = nodes().filter(
    (v) =>
      v.id !== n.id && [...def(v).outputs].includes('S') && v.id !== l?.source,
  );
  if (sigs.length)
    body +=
      '<small>Vincular a una señal</small>' +
      sigs
        .map((v) =>
          btn(
            'link:' + k + ':' + v.id,
            '',
            'Vincular · ' + def(v).name + ' · ' + signalOrigin(v),
            'border',
          ),
        )
        .join('');
  modal(label(k) + ' · ' + def(n).name, body);
}

export { paramMenu };
