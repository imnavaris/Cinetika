import { sel, pistaDe, time, duracion } from '../engine/graph.js';
import { html, all, round, $ } from './base.js';
import { idx, names, font, schemas, formats } from '../grafos.js';
import { session } from '../session.js';
import { btn, ic } from '../components/controls.js';
import { color, symbols, fonts } from '../engine/fonts.js';
import { dataPanel } from './data.js';
import { hex } from '../color.js';
import { control, section } from './fields.js';
import { connectionPanel, mappingPanel } from './mapping.js';
import { clamp } from '../primitivas.js';
import { gesture } from '../editor/gestures.js';
import { push, changed } from '../editor/persistence.js';
import { ponerClave } from '../automatizacion.js';
import { timeline } from '../editor/timeline.js';
import { position } from './canvas.js';
import { sound } from '../media/audio.js';

function inspect() {
  let n = sel();
  if (!n) {
    html('#inspector', '');
    html('#help', '');
    return;
  }
  let i = idx(n),
    p = n.params,
    chars = session.selection.length && session.right === 'Parámetros';
  html(
    '#help',
    btn('doc', 'help', 'Documentación', 'docs', 'Documentación ' + ic('right')),
  );
  let title = `<div class="row pad" style="--c:${color(i)};border-bottom:var(--line)"><span class="badge">${ic(chars ? 'cursor' : symbols[i])}</span><h2 class="grow">${chars ? 'Caracteres (' + session.selection.length + ')' : names[i]}</h2>${btn(chars ? 'deselect' : 'more', chars ? 'right' : 'more', chars ? 'Volver' : 'Opciones del nodo')}</div>`;
  if (session.right === 'Datos') {
    html('#inspector', title + '<div id="stats"></div>');
    dataPanel();
    return;
  }
  if (chars) {
    let j = session.selection[0],
      g = session.finalG;
    p = {
      char: g?.char(j) || '',
      dx: 0,
      dy: 0,
      dRot: 0,
      dScaleX: 1,
      dScaleY: 1,
      color: hex(g, j),
      alpha: g.alpha[j],
      size: g.size[j],
      fuente: fonts[g.fontIdx[j]],
      trazoColor: '#000000',
      strokeWidth: 0,
      pinned: false,
      ...session.project.charOverrides[j],
    };
    i = -1;
  }
  let keys = Object.keys(p),
    renderKeys = (list) => list.map((k) => control(k, p[k], i)).join(''),
    typeKeys = Object.keys(font),
    body = [0, 1].includes(i)
      ? section(
          'Contenido',
          renderKeys(keys.filter((k) => !typeKeys.includes(k))),
        ) + section('Tipografía', renderKeys(typeKeys))
      : section(
          chars
            ? 'Edición por carácter'
            : i === 26
              ? 'Expresiones'
              : 'Configuración',
          renderKeys(keys),
        );
  if (!chars) body += connectionPanel(n) + mappingPanel(n);
  if (i === 29)
    body += section(
      '',
      btn('mic', '', 'Activar micrófono', 'border') +
        btn('midi', '', 'Conectar MIDI', 'border'),
    );
  if (i === 34)
    body += section('', btn('projection', '', 'Proyección', 'border'));
  if (i === 3)
    body += section('', btn('uploadImage', '', 'Cargar imagen', 'border'));
  if (i === 20 || chars)
    body += section('', btn('clear', '', 'Restablecer selección', 'border'));
  html(
    '#inspector',
    title + body + '<div class="pad warn" id="error" aria-live="polite"></div>',
  );
  all('#inspector [data-key]').forEach((el) => {
    let k = el.dataset.key;
    el.oninput = () => {
      let v = el.type === 'checkbox' ? el.checked : el.value;
      if (typeof p[k] === 'number') {
        if (el.value === '') return;
        v = clamp(+v, +el.min, +el.max);
        if (+el.step === 1) v = round(v);
      }
      if (Array.isArray(p[k])) {
        try {
          v = JSON.parse(v);
          if (!Array.isArray(v)) throw 1;
        } catch {
          return;
        }
      }
      if (el.maxLength === 7 && !/^#[a-f0-9]{6}$/i.test(v)) return;
      setParam(k, v, el);
    };
    if (typeof p[k] === 'number') {
      el.ondblclick = () =>
        setParam(k, schemas[i]?.[k] ?? (k.includes('Scale') ? 1 : 0));

      if (el.type === 'number') {
        let target = el.closest('.field').firstElementChild;
        el.addEventListener('pointerdown', (e) => {
          if (e.button !== 0) return;
          let x0 = e.clientX,
            v0 = +el.value,
            editing = false;
          gesture(e, (x, y, ev) => {
            if (!editing && Math.abs(ev.clientX - x0) < 4) return;
            if (!editing) {
              editing = true;
              push();
              el.blur();
            }
            setParam(
              k,
              clamp(
                +(
                  v0 +
                  x * +el.step * (ev.shiftKey ? 0.1 : ev.altKey ? 10 : 1)
                ).toFixed(4),
                +el.min,
                +el.max,
              ),
              null,
              true,
            );
          });
        });
        target.onpointerdown = (e) => {
          e.preventDefault();
          push();
          let init = +el.value;
          gesture(e, (x, y, ev) =>
            setParam(
              k,
              clamp(
                +(
                  init +
                  x * +el.step * (ev.shiftKey ? 0.1 : ev.altKey ? 10 : 1)
                ).toFixed(4),
                +el.min,
                +el.max,
              ),
              null,
              true,
            ),
          );
        };

        target.ondblclick = el.ondblclick;
      }
    }
  });
  all('[data-stop]').forEach(
    (el) =>
      (el.oninput = () => {
        push('stop');
        n.params.paradas[el.dataset.stop] = el.value;
        changed();
      }),
  );
}

function refocus(f) {
  let s = f?.dataset?.key
    ? `#inspector [data-key="${f.dataset.key}"]`
    : f?.dataset?.act
      ? `[data-act="${f.dataset.act}"]`
      : null;
  if (s) $(s)?.focus();
}

function setParam(k, v, el, skip = false) {
  let n = sel(),
    i = idx(n);
  if (!skip) push(n.id + k);
  if (session.selection.length) {
    for (let j of session.selection)
      (session.project.charOverrides[j] ??= {})[k] = v;
  } else {
    n.params[k] = v;
    if (typeof v === 'number') {
      let tr = pistaDe(n.id, k);
      if (tr) {
        let t = clamp(time(), 0, duracion());
        tr.keys = ponerClave(tr.keys, t, v, duracion());
        if (session.bottom === 'Línea de tiempo') timeline();
      }
    }
    if (
      [
        'texto',
        'copias',
        'separador',
        'mayúsculas',
        'filas',
        'columnas',
      ].includes(k)
    )
      session.project.charOverrides = {};
  }
  all(`#inspector [data-key="${k}"]`).forEach((a) => {
    if (a !== el) {
      if (a.type === 'checkbox') a.checked = v;
      else a.value = Array.isArray(v) ? JSON.stringify(v) : v;
    }
    if (a.type === 'range')
      a.style.setProperty(
        '--fill',
        (100 * (v - a.min)) / (a.max - a.min) + '%',
      );
  });
  if (i === 33 && ['formato', 'ancho', 'alto'].includes(k)) {
    let p = n.params;
    if (k === 'formato' && formats[v]) [p.ancho, p.alto] = formats[v];
    else p.formato = 'Personalizado';
    Object.assign(session.project.canvas, {
      width: p.ancho,
      height: p.alto,
      preset: p.formato,
    });
    if (k === 'formato') {
      let f = document.activeElement;
      inspect();
      refocus(f);
    }
    position();
  }
  if (i === 34) {
    let p = n.params;
    Object.assign(session.project.projection, {
      corners: p.esquinas,
      calibrationPattern: p.patrónCalibración,
      blackout: p.blackout,
      fadeSec: p.fundidoSeg,
      mirrorX: p.espejoHorizontal,
      softEdge: p.suavizadoBordes,
    });
  }
  sound(
    typeof v === 'boolean' ? (v ? 'ui_toggle_on' : 'ui_toggle_off') : 'ui_tick',
  );
  changed();
}

export { inspect, setParam, refocus };
