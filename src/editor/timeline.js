import {
  sel,
  duracion,
  time,
  pistaDe,
  valorBaseEnProyecto,
  node,
  curves,
} from '../engine/graph.js';
import { clamp } from '../primitivas.js';
import { session } from '../session.js';
import { ponerClave, normalizarTimeline } from '../automatizacion.js';
import { bars } from '../ui/toolbar.js';
import { changed, push } from './persistence.js';
import { $, esc, html, round, msg, all } from '../ui/base.js';
import { label, def } from '../grafos.js';
import { opts, btn } from '../components/controls.js';
import {
  seekRow,
  timeTools,
  bindTracks,
  snapTime,
  loopRangePct,
} from '../components/timeline.js';
import { seek } from './transport.js';
import { gesture } from './gestures.js';

function keyframe(k, v = null) {
  let n = sel(),
    dur = duracion(),
    t = clamp(time(), 0, dur);
  if (!n || typeof n.params?.[k] !== 'number') return false;
  let tr = pistaDe(n.id, k);
  if (!tr) {
    tr = { nodeId: n.id, key: k, curve: 'Lineal', keys: [] };
    session.project.timeline.tracks.push(tr);
  }
  let valor = Number.isFinite(v) ? v : valorBaseEnProyecto(n, k, t);
  tr.keys = ponerClave(tr.keys, t, valor, dur);
  session.bottom = 'Línea de tiempo';
  bars();
  changed();
  return true;
}

function timeline() {
  const scroll = $('#lanes')?.scrollLeft || 0;
  let c = session.project.canvas,
    n = sel(),
    params = Object.keys(n?.params || {}).filter(
      (k) => typeof n.params[k] === 'number',
    ),
    chosen = $('#trackParam')?.value;
  if (!params.includes(chosen)) chosen = params[0] || '';
  const loop = loopRangePct(c.loopDuration, c.loopIn, c.loopOut),
    loopEl = loop.active
      ? `<div class="timeline-loop" style="position:absolute;top:0;bottom:0;left:${loop.left}%;width:${loop.width}%;pointer-events:none"></div>`
      : '';
  let options = params
      .map(
        (k) =>
          `<option value="${esc(k)}"${k === chosen ? ' selected' : ''}>${label(k)}</option>`,
      )
      .join(''),
    rows = session.project.timeline.tracks
      .map((tr, i) => {
        let src = node(tr.nodeId),
          muted = Boolean(tr.muted);
        return `<div class="row${muted ? ' muted' : ''}"><div class="row track-head" style="min-width:0;display:flex;align-items:center;gap:4px;overflow:hidden"><button data-act="toggleTrackMute:${i}" class="track-mute${muted ? ' on' : ''}" aria-pressed="${muted}" title="${muted ? 'Activar pista' : 'Silenciar pista'}" aria-label="${muted ? 'Activar pista' : 'Silenciar pista'}" style="min-width:24px;padding:0 5px">M</button><button class="grow cut" data-act="sel:${esc(tr.nodeId)}" title="${src ? 'Seleccionar ' + esc(def(src).name) : 'Nodo eliminado'}">${src ? esc(def(src).name) : 'Nodo eliminado'} · ${label(tr.key)}</button></div><select data-curve="${i}" style="width:125px" aria-label="Curva de ${esc(label(tr.key))}">${opts(curves, tr.curve)}</select><div class="track grow${muted ? ' muted' : ''}" data-track="${i}" title="Clic para mover el tiempo · Doble clic para añadir un cuadro clave">${loopEl}${tr.keys
          .map(
            (k, j) =>
              `<button class="key" aria-label="Cuadro clave ${j + 1}" title="${k.t.toFixed(2)} s · ${k.v}" style="left:${clamp((k.t / c.loopDuration) * 100, 0, 100)}%" data-act="editKey:${i}:${j}"></button>`,
          )
          .join(
            '',
          )}</div>${btn('delTrack:' + i, 'trash', 'Eliminar pista')}</div>`;
      })
      .join('');
  html(
    '#timeline',
    `<div class="col"><div class="row"><span class="nowrap">Duración (s)</span><input id="duration" style="width:75px" type="number" min="1" max="600" value="${c.loopDuration}" aria-label="Duración de la composición en segundos"><span class="nowrap">BPM</span><input id="bpm" type="number" style="width:70px" value="${c.bpm}" aria-label="BPM"><select id="trackParam" style="width:165px" aria-label="Parámetro para nuevo cuadro clave"${params.length ? '' : ' disabled'}>${options || '<option value="">Sin parámetros numéricos</option>'}</select>${btn('addkey', 'plus', 'Añadir cuadro clave en el tiempo actual', 'border', 'Cuadro clave')}</div>${seekRow(c.loopDuration, time(), c.fps, c.loopIn ?? session.timelineLoopIn, c.loopOut ?? session.timelineLoopOut)}${timeTools(c.loopDuration, c.fps, c.loopIn, c.loopOut)}${rows || '<small>Sin pistas. Elegí un parámetro numérico del nodo y pulsá «Cuadro clave» para animarlo.</small>'}</div></div></div>`,
  );
  let setSeek = (t) => {
    let v = clamp(t, 0, c.loopDuration);
    $('#seek').value = v;
    $('#seekTime').textContent = v.toFixed(2) + ' s';
    $('#seek').style.setProperty('--fill', (100 * v) / c.loopDuration + '%');
  };
  setSeek(time());
  $('#seek').oninput = (e) => {
    seek(round(+e.target.value * c.fps));
    setSeek(time());
  };
  $('#duration').onchange = (e) => {
    push();
    let v = +e.target.value;
    c.loopDuration = Number.isFinite(v) ? clamp(v, 1, 600) : c.loopDuration;
    if (c.loopOut != null) {
      if (!Number.isFinite(c.loopOut) || c.loopOut <= 0) delete c.loopOut;
      else c.loopOut = clamp(c.loopOut, 0, c.loopDuration);
    }
    if (c.loopIn != null) {
      const step = 1 / (c.fps || 60);
      if (
        !Number.isFinite(c.loopIn) ||
        c.loopIn < 0 ||
        c.loopIn >= c.loopDuration
      ) {
        delete c.loopIn;
      } else if (c.loopOut != null && c.loopIn >= c.loopOut) {
        if (c.loopOut > step) c.loopIn = +(c.loopOut - step).toFixed(4);
        else delete c.loopIn;
      }
    }
    session.timelineLoopIn = c.loopIn ?? null;
    session.timelineLoopOut = c.loopOut ?? null;
    session.project.timeline = normalizarTimeline(
      session.project.timeline,
      c.loopDuration,
    );
    timeline();
    changed();
  };
  $('#bpm').onchange = (e) => {
    push();
    c.bpm = clamp(+e.target.value, 1, 999);
    changed();
  };
  bindTracks($('#timeline'), session.project.timeline.tracks, c.loopDuration, {
    push,
    changed,
    redraw: timeline,
    gesture,
    msg,
    fps: c.fps,
    playhead: time(),
    onSeek: (t) => {
      seek(round(t * c.fps));
      setSeek(time());
    },
  });

  $('#lanes').scrollLeft = scroll;
  all('[data-track]').forEach((el) => {
    let i = +el.dataset.track,
      at = (e) => {
        let r = el.getBoundingClientRect();
        return (
          clamp((e.clientX - r.left) / Math.max(1, r.width), 0, 1) *
          c.loopDuration
        );
      };
    el.onclick = (e) => {
      if (e.target.closest('.key')) return;
      seek(round(at(e) * c.fps));
      setSeek(time());
    };
    el.ondblclick = (e) => {
      if (e.target.closest('.key')) return;
      let tr = session.project.timeline.tracks[i],
        src = node(tr?.nodeId),
        t = snapTime(at(e), c.loopDuration, c.fps, time());
      if (!src || typeof src.params?.[tr.key] !== 'number') return;
      push();
      tr.keys = ponerClave(
        tr.keys,
        t,
        valorBaseEnProyecto(src, tr.key, t),
        c.loopDuration,
      );
      timeline();
      changed();
    };
  });
}

export { timeline, keyframe };
