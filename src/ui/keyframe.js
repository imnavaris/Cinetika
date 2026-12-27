import { session } from '../session.js';
import { clamp, lerp } from '../primitivas.js';
import { evaluarPista } from '../automatizacion.js';
import { modal } from '../components/dialog.js';
import { label } from '../grafos.js';
import { duracion, curves } from '../engine/graph.js';
import { opts, ic } from '../components/controls.js';
import { gesture } from '../editor/gestures.js';

function editorCurva(i, c) {
  const trackIdx = Number(i),
    kIdx = Number(c);
  let t = session.project.timeline.tracks[trackIdx],
    k = t?.keys[kIdx],
    a = t?.keys[kIdx - 1],
    b = t?.keys[kIdx + 1];
  if (!k) return;
  let min = Math.min(k.v, a?.v ?? k.v, b?.v ?? k.v),
    max = Math.max(k.v, a?.v ?? k.v, b?.v ?? k.v),
    span = max - min || 1,
    Y = (v) => 60 - ((v - min) / span) * 50,
    curva = (k0, k1, x0, x1, curveName = t.curve) => {
      let d = '';
      for (let s = 0; s <= 40; s++) {
        let u = s / 40,
          tt = lerp(k0.t, k1.t, u),
          v = evaluarPista(
            { keys: [k0, k1], curve: curveName, handles: t.handles },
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
    `<svg viewBox="0 0 220 70" style="width:100%;height:90px;background:var(--bg);border:1px solid var(--line);touch-action:none"><path d="${path}" fill="none" stroke="var(--mint)" stroke-width="1.5"/><circle cx="110" cy="${Y(k.v).toFixed(1)}" r="3" fill="var(--mint)"/></svg><div class="row"><label class="field grow"><span>Tiempo (s)</span><input id="keytime" type="number" step="any" min="0" max="${duracion()}" value="${k.t}"></label><label class="field grow"><span>Valor</span><input id="keyval" type="number" step="any" value="${k.v}"></label></div><label class="field"><span>Curva de la pista</span><select id="keyCurve">${opts(curves, t.curve)}</select></label><div class="row end"><button data-act="borrarKey:${trackIdx}:${kIdx}">${ic('trash')}Borrar</button><button class="primary" data-act="guardarKey:${trackIdx}:${kIdx}">Guardar</button></div>`,
    440,
  );
  const svg = document.querySelector('#content svg'),
    timeIn = document.getElementById('keytime'),
    valIn = document.getElementById('keyval'),
    curveSel = document.getElementById('keyCurve'),
    circle = svg?.querySelector('circle'),
    pathEl = svg?.querySelector('path');
  const redrawPreview = () => {
    const kt = Number(timeIn?.value),
      kv = Number(valIn?.value);
    if (!Number.isFinite(kt) || !Number.isFinite(kv)) return;
    const mn = Math.min(kv, a?.v ?? kv, b?.v ?? kv),
      mx = Math.max(kv, a?.v ?? kv, b?.v ?? kv),
      sp = mx - mn || 1,
      yOf = (v) => 60 - ((v - mn) / sp) * 50,
      tmp = { t: kt, v: kv },
      cName = curveSel?.value || t.curve,
      seg = (k0, k1, x0, x1) => {
        let d = '';
        for (let s = 0; s <= 40; s++) {
          let u = s / 40,
            tt = lerp(k0.t, k1.t, u),
            v = evaluarPista(
              { keys: [k0, k1], curve: cName, handles: t.handles },
              tt,
              k0.v,
            );
          d +=
            (s ? 'L' : 'M') +
            (x0 + (x1 - x0) * u).toFixed(1) +
            ' ' +
            yOf(v).toFixed(1);
        }
        return d;
      };
    if (pathEl)
      pathEl.setAttribute(
        'd',
        (a ? seg(a, tmp, 10, 110) : '') + (b ? seg(tmp, b, 110, 210) : ''),
      );
    if (circle) circle.setAttribute('cy', yOf(kv).toFixed(1));
  };
  if (svg) {
    svg.onpointerdown = (e) => {
      if (e.button !== 0) return;
      const ctm = svg.getScreenCTM();
      if (!ctm) return;
      const inverse = ctm.inverse();
      const applyPt = (ev) => {
        const pt = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(
          inverse,
        );
        const ny = clamp((60 - pt.y) / 50, 0, 1);
        if (valIn) valIn.value = String(+(min + ny * span).toFixed(3));
        redrawPreview();
      };
      applyPt(e);
      gesture(e, (_, __, ev) => applyPt(ev));
    };
  }
  if (timeIn) timeIn.oninput = redrawPreview;
  if (valIn) valIn.oninput = redrawPreview;
  if (curveSel) curveSel.onchange = redrawPreview;
}

export { editorCurva };
