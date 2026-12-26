import { session } from '../session.js';
import { lerp } from '../primitivas.js';
import { evaluarPista } from '../automatizacion.js';
import { modal } from '../components/dialog.js';
import { label } from '../grafos.js';
import { duracion, curves } from '../engine/graph.js';
import { opts, ic } from '../components/controls.js';

function editorCurva(i, c) {
  let t = session.project.timeline.tracks[i],
    k = t.keys[c],
    a = t.keys[c - 1],
    b = t.keys[c + 1];
  if (!k) return;
  let min = Math.min(k.v, a?.v ?? k.v, b?.v ?? k.v),
    max = Math.max(k.v, a?.v ?? k.v, b?.v ?? k.v),
    span = max - min || 1,
    Y = (v) => 60 - ((v - min) / span) * 50,
    curva = (k0, k1, x0, x1) => {
      let d = '';
      for (let s = 0; s <= 40; s++) {
        let u = s / 40,
          tt = lerp(k0.t, k1.t, u),
          v = evaluarPista(
            { keys: [k0, k1], curve: t.curve, handles: t.handles },
            tt,
            k0.v,
          );
        d +=
          (s ? 'L' : 'M') +
          (x0 + (x1 - x0) * u).toFixed(1) +
          ' ' +
          Y(v).toFixed(1);
      }
      return d;
    },
    path = (a ? curva(a, k, 10, 110) : '') + (b ? curva(k, b, 110, 210) : '');
  modal(
    'Cuadro clave · ' + label(t.key) + ' · ' + k.t.toFixed(2) + ' s',
    `<svg viewBox="0 0 220 70" style="width:100%;height:90px;background:var(--bg);border:1px solid var(--line)"><path d="${path}" fill="none" stroke="var(--mint)" stroke-width="1.5"/><circle cx="110" cy="${Y(k.v).toFixed(1)}" r="3" fill="var(--mint)"/></svg><div class="row"><label class="field grow"><span>Tiempo (s)</span><input id="keytime" type="number" step="any" min="0" max="${duracion()}" value="${k.t}"></label><label class="field grow"><span>Valor</span><input id="keyval" type="number" step="any" value="${k.v}"></label></div><label class="field"><span>Curva de la pista</span><select id="keyCurve">${opts(curves, t.curve)}</select></label><div class="row end"><button data-act="borrarKey:${i}:${c}">${ic('trash')}Borrar</button><button class="primary" data-act="guardarKey:${i}:${c}">Guardar</button></div>`,
    440,
  );
}

export { editorCurva };
