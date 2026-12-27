import { modal } from '../components/dialog.js';
import { opts, btn } from '../components/controls.js';
import { exportFormats } from './files.js';
import { $, html, copy } from '../ui/base.js';
import { session } from '../session.js';
import { store } from '../editor/storage.js';

function exportMenu() {
  modal(
    'Exportar composición',
    `<label class="field"><span>Formato</span><select id="ext">${opts(exportFormats)}</select></label><div id="exportOptions" class="col"></div><div class="row"><small id="exportInfo" aria-live="polite" class="grow"></small>${btn('doExport', 'export', 'Exportar archivo', 'primary', 'Exportar archivo')}</div><progress hidden id="progress" style="width:100%" max="1"></progress>`,
  );
  let update = () => {
    let i = $('#ext').selectedIndex,
      hasLoop =
        session.timelineLoopIn != null || session.timelineLoopOut != null,
      dur = session.project.canvas.loopDuration,
      rangeDur = hasLoop
        ? Math.max(
            0.1,
            (session.timelineLoopOut ?? dur) - (session.timelineLoopIn ?? 0),
          )
        : dur,
      field = (l, id, v, sel) =>
        `<label class="field"><span>${l}</span>${Array.isArray(v) ? `<select id="${id}">${opts(v, sel)}</select>` : typeof v === 'number' ? `<input id="${id}" type="number" value="${v}">` : `<input type="checkbox" id="${id}">`}</label>`;
    html(
      '#exportOptions',
      (i < 3 ? field('Escala', 'factor', ['1×', '2×', '3×']) : '') +
        ([0, 2, 3, 6].includes(i) ? field('Transparente', 'trans') : '') +
        ([1, 2].includes(i) ? field('Calidad (%)', 'quality', 95) : '') +
        (i === 3 ? field('Incluir trazos', 'paths') : '') +
        (i >= 4 && i <= 6
          ? field(
              'Cuadros por segundo',
              'rate',
              i === 6 ? ['12', '24', '30', '60'] : ['30', '24', '60'],
            ) +
            field(
              'Rango',
              'exportRange',
              ['Todo el bucle', 'Rango de bucle'],
              hasLoop ? 'Rango de bucle' : 'Todo el bucle',
            ) +
            field('Duración (s)', 'seconds', hasLoop ? rangeDur : dur) +
            (i === 6
              ? field('Colores', 'colors', ['128', '256', '64']) +
                field('Tramado Bayer', 'dither') +
                field('Ancho máximo', 'gifW', 360)
              : field('Tasa (Mbps)', 'mbps', 8))
          : '') +
        (i === 8 ? field('Incluir recursos', 'pack') : ''),
    );
    const rangeSel = $('#exportRange');
    if (rangeSel) {
      rangeSel.onchange = () => {
        const sec = $('#seconds');
        if (!sec) return;
        const useLoop = rangeSel.value === 'Rango de bucle' && hasLoop;
        sec.value = useLoop ? rangeDur : dur;
        sec.disabled = useLoop;
      };
      if (hasLoop && rangeSel.value === 'Rango de bucle' && $('#seconds'))
        $('#seconds').disabled = true;
    }
    $('#exportInfo').textContent =
      session.project.canvas.width +
      ' × ' +
      session.project.canvas.height +
      ' px';
  };
  $('#ext').onchange = update;
  update();
}

async function portable(pack) {
  let p = copy(session.project);
  if (pack)
    for (let i of [2, 3]) {
      let list = (p[i === 2 ? 'embeddedFonts' : 'embeddedImages'] = []);
      for (let item of await store(i)) {
        let raw = new Uint8Array(
            i === 2 ? item.dataArrayBuffer : await item.dataBlob.arrayBuffer(),
          ),
          s = '';
        for (let j = 0; j < raw.length; j += 8192)
          s += String.fromCharCode(...raw.subarray(j, j + 8192));
        list.push({
          id: item.id,
          data: btoa(s),
          mimeType: item.dataBlob?.type,
        });
      }
    }
  return JSON.stringify(p, null, 2);
}

export { portable, exportMenu };
