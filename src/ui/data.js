import { $, esc, html, floor, ctx, abs } from './base.js';
import { session } from '../session.js';
import { sel, edges } from '../engine/graph.js';
import { outType, def } from '../grafos.js';
import { GlyphSet } from '../engine/glyphs.js';
import { section } from './fields.js';
import { bbox } from '../engine/modifiers.js';
import { clamp, R } from '../primitivas.js';
import { PathSet, Field2D } from '../geometria.js';
import { btn } from '../components/controls.js';
import { ptype } from '../engine/fonts.js';
import { scope } from './previews.js';
import { paint } from '../engine/layers.js';

function dataPanel() {
  if (!$('#stats')) return;
  let c = session.cache.get(session.selected),
    n = sel();
  if (!c) return;
  let e = edges().find((e) => e.id === session.wire),
    k = e ? outType(n, e) : def(n).outputs[0] || 'I',
    v = c[k] || c.G || c.I,
    body = '',
    row = (s, v) =>
      `<div class="row spread"><span class="dim">${s}</span>${v}</div>`,
    stats = row('Tiempo de cálculo', c.ms.toFixed(3) + ' ms');
  if (c.error) stats += `<p class="warn">${esc(c.error)}</p>`;
  if (v instanceof GlyphSet) {
    let g = v;
    stats +=
      row('Glifos', g.count) +
      row(
        'Visibles',
        g.visible.subarray(0, g.count).reduce((a, b) => a + b, 0),
      ) +
      row('Palabras', Math.max(-1, ...g.wordIds.subarray(0, g.count)) + 1) +
      row('Líneas', Math.max(-1, ...g.lineIds.subarray(0, g.count)) + 1);
    body =
      section(
        'Límites',
        Object.entries(bbox(g))
          .map(([s, v]) => row(s, v.toFixed(2) + ' px'))
          .join(''),
      ) +
      `<div class="row pad">Desde índice <input id="di" type="number" value="${session.dataIndex}"></div><div class="scroll" style="max-height:260px"><table><tr><th>i</th><th>Car.</th><th>X</th><th>Y</th><th>Grados</th><th>Escala X</th><th>Tamaño</th><th>Alfa</th><th>Visible</th></tr>${Array.from(
        { length: clamp(g.count - session.dataIndex, 0, 200) },
        (_, l) => {
          let j = l + session.dataIndex;
          return `<tr data-act="glyph:${j}">${[j, esc(g.char(j)), g.x[j], g.y[j], g.rot[j] / R, g.scaleX[j], g.size[j], g.alpha[j], g.visible[j]].map((x) => `<td>${typeof x === 'number' ? +x.toFixed(2) : x}</td>`).join('')}</tr>`;
        },
      ).join('')}</table></div>`;
  } else if (v instanceof PathSet) {
    let max = 0;
    v.paths.forEach((a, j) => {
      for (let s = 4; s < a.totalLen - 4; s += 8)
        max = Math.max(max, v.sampleAt(j, s).curvature);
    });
    stats +=
      row('Subtrazos', v.paths.length) +
      row(
        'Vértices',
        v.paths.reduce((s, a) => s + a.cumLen.length, 0),
      ) +
      row('Longitud', v.length.toFixed(2) + ' px') +
      row('Curvatura máxima', max.toFixed(4)) +
      row('Estado', v.paths[0]?.closed ? 'Cerrada' : 'Abierta') +
      btn('normals', '', 'Trazo y normales', session.normals ? 'on' : 'border');
  } else if (v instanceof Field2D) {
    let d = v.data,
      mn = Infinity,
      mx = -Infinity,
      sm = 0,
      over = 0,
      th = n.params.umbral ?? 0.5;
    for (let i = 0; i < d.length; i++) {
      let x = d[i];
      if (x < mn) mn = x;
      if (x > mx) mx = x;
      sm += x;
      if (x > th) over++;
    }
    stats +=
      row('Resolución', v.width + ' × ' + v.height) +
      row('Mínimo', mn.toFixed(3)) +
      row('Máximo', mx.toFixed(3)) +
      row('Media', (sm / d.length).toFixed(3)) +
      row('Sobre umbral', ((100 * over) / d.length).toFixed(1) + ' %') +
      '<canvas id="fieldPic" width="160" height="160"></canvas><canvas id="hist" width="160" height="64"></canvas>' +
      btn('heat', '', 'Mapa de calor', session.heat ? 'on' : 'border');
  } else if (c.S != null) {
    const hist = Array.isArray(c.history) ? c.history : [];
    stats +=
      row('Señal', c.S.toFixed(4)) +
      row('Mínimo', (hist.length ? Math.min(...hist) : 0).toFixed(4)) +
      row('Máximo', (hist.length ? Math.max(...hist) : 0).toFixed(4)) +
      '<canvas id="scope" width="160" height="64"></canvas>' +
      btn('resetSignal', '', 'Borrar historial de señal', 'border');
  } else if (v)
    stats +=
      row('Dimensiones', v.width + ' × ' + v.height + ' px') +
      row('Modo de fusión', n.params.modo || 'Normal');
  if (document.activeElement?.id === 'di') return;
  html('#stats', section(ptype[k] || 'Datos', stats) + body);
  if ($('#di'))
    $('#di').onchange = (e) => {
      session.dataIndex = Math.max(0, floor(+e.target.value));
      e.target.blur();
      dataPanel();
    };
  if ($('#scope')) {
    const q = ctx($('#scope'));
    if (q) scope(q, c.history);
  }
  if ($('#fieldPic')) {
    let q = ctx($('#fieldPic'));
    if (q) {
      paint(q, v, 160, 160);
      if (session.heat) {
        let a = q.getImageData(0, 0, 160, 160);
        for (let i = 0; i < a.data.length; i += 4) {
          let x = a.data[i];
          a.data[i] = 2 * x;
          a.data[i + 1] = 255 - abs(x - 128) * 2;
          a.data[i + 2] = 255 - x;
        }
        q.putImageData(a, 0, 0);
      }
    }
    q = ctx($('#hist'));
    if (q) {
      let bars = new Uint32Array(32);
      v.data.forEach((x) => bars[clamp(floor(x * 32), 0, 31)]++);
      const maxBar = Math.max(1, ...bars);
      q.fillStyle = '#f59e0b';
      bars.forEach((x, j) => q.fillRect(5 * j, 64, 4, (-64 * x) / maxBar));
    }
  }
}

export { dataPanel };
