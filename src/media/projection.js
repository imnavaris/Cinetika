import { corners } from '../grafos.js';
import { abs, ctx, stage, msg, $, html, all } from '../ui/base.js';
import { session } from '../session.js';
import { sheet } from '../ui/canvas.js';
import { T, clamp } from '../primitivas.js';
import { time, node } from '../engine/graph.js';
import { refresh } from '../editor/selection.js';
import { modal } from '../components/dialog.js';
import { btn } from '../components/controls.js';
import { push, changed } from '../editor/persistence.js';
import { gesture, local } from '../editor/gestures.js';
import { checkTutorial } from '../editor/tutorial.js';

function homography(c, w, h) {
  let A = [];
  for (let i = 0; i < 4; i++) {
    let x = corners[i][0] * w,
      y = corners[i][1] * h,
      u = c[i][0] * w,
      v = c[i][1] * h;
    A.push(
      [x, y, 1, 0, 0, 0, -x * u, -y * u, u],
      [0, 0, 0, x, y, 1, -x * v, -y * v, v],
    );
  }
  for (let i = 0; i < 8; i++) {
    let k = i;
    for (let j = i + 1; j < 8; j++) if (abs(A[j][i]) > abs(A[k][i])) k = j;
    [A[i], A[k]] = [A[k], A[i]];
    let r = A[i][i];
    if (abs(r) < 1e-10) return 'none';
    for (let j = i; j < 9; j++) A[i][j] /= r;
    for (let j = 0; j < 8; j++)
      if (j !== i) {
        let a = A[j][i];
        for (let l = i; l < 9; l++) A[j][l] -= a * A[i][l];
      }
  }
  let [a, b, d, e, f, g, u, v] = A.map((r) => r[8]);
  return `matrix3d(${a},${e},0,${u},${b},${f},0,${v},0,0,1,0,${d},${g},0,1)`;
}

function stageStyle() {
  let p = session.project.projection,
    w = innerWidth,
    h = innerHeight,
    z = (p.softEdge || 0) * 100;
  Object.assign(sheet.style, {
    position: 'fixed',
    inset: '0',
    width: '100vw',
    height: '100vh',
    transformOrigin: '0 0',
    transform:
      homography(p.corners, w, h) +
      (p.mirrorX ? ' translateX(100%) scaleX(-1)' : ''),
    filter: p.invert ? 'invert(1)' : 'none',
    transition: `opacity ${p.fadeSec || 0}s`,
    opacity: p.blackout ? 0 : 1,
    maskImage: z
      ? `radial-gradient(ellipse,black ${100 - z * 2}%,transparent)`
      : 'none',
  });
  if (p.calibrationPattern) {
    let q = ctx(sheet),
      W = sheet.width,
      H = sheet.height;
    q.fillStyle = 'black';
    q.fillRect(0, 0, W, H);
    q.strokeStyle = 'white';
    q.beginPath();
    for (let i = 0; i <= 12; i++) {
      q.moveTo((i * W) / 12, 0);
      q.lineTo((i * W) / 12, H);
      q.moveTo(0, (i * H) / 12);
      q.lineTo(W, (i * H) / 12);
    }
    q.moveTo(0, 0);
    q.lineTo(W, H);
    q.moveTo(W, 0);
    q.lineTo(0, H);
    q.stroke();
    q.beginPath();
    q.arc(W / 2, H / 2, Math.min(W, H) / 3, 0, T);
    q.stroke();
  }
}

function sync(type, payload) {
  if (
    !session.channel ||
    (stage && type !== 'STAGE_READY' && type !== 'HEARTBEAT')
  )
    return;
  try {
    session.channel.postMessage({
      type,
      payload:
        payload ??
        (type === 'FULL_STATE'
          ? {
              projectJson: session.project,
              playing: session.playing,
              t: time(),
              frame: session.frame,
              projection: session.project.projection,
            }
          : type === 'STAGE_FLAGS'
            ? session.project.projection
            : {
                playing: session.playing,
                t: time(),
                frame: session.frame,
                bpm: session.project.canvas.bpm,
              }),
    });
  } catch {
    msg('No se pudo sincronizar la proyección');
  }
}

function channelInit() {
  try {
    session.channel = new BroadcastChannel('etn_projection_v1');
    session.channel.onmessage = ({ data: { type, payload: d } }) => {
      if (!stage) {
        if (type === 'PROJECT_SAVED') {
          if (d.id !== session.project.id) return;
          if (session.dirty)
            return msg(
              'Otra pestaña guardó esta composición; tus cambios no guardados quedan solo aquí',
            );
          session.project = d.snap;
          session.cache.clear();
          refresh();
          return;
        }
        if (type === 'STAGE_READY') sync('FULL_STATE');
        if (type === 'HEARTBEAT' || type === 'STAGE_READY')
          session.connected = Date.now();
        return;
      }
      if (type === 'FULL_STATE') {
        session.project = d.projectJson;
        session.frame = d.frame;
        session.playing = d.playing;
        session.cache.clear();
        session.dirty = true;
      } else if (type === 'STAGE_FLAGS') {
        session.project.projection = d;
        stageStyle();
        session.dirty = true;
      } else if (type === 'PARAM_PATCH' && node(d.nodeId)) {
        node(d.nodeId).params[d.key] = d.value;
        session.dirty = true;
      } else if (type === 'TRANSPORT_SYNC') {
        session.frame = d.frame;
        session.playing = d.playing;
        session.dirty = true;
      }
    };
    if (stage)
      sync('STAGE_READY', {
        width: innerWidth,
        height: innerHeight,
        dpr: devicePixelRatio,
      });
    setInterval(() => {
      if (stage) sync('HEARTBEAT', { ts: Date.now() });
      else {
        let active = Date.now() - session.connected < 4600;
        $('#connection').textContent = active
          ? 'Proyección conectada'
          : session.stageWin
            ? 'Proyección desconectada'
            : '';
        if (active) sync('TRANSPORT_SYNC');
      }
    }, 2000);
  } catch {
    msg('Proyección no disponible en este origen');
  }
}

function projection() {
  let p = session.project.projection;
  modal(
    'Proyección',
    btn(
      'openStage',
      'screen',
      'Abrir ventana de proyección',
      'primary',
      'Abrir ventana de proyección',
    ) +
      '<div id="quad" style="position:relative;height:210px;margin:14px;background:var(--bg-control);border:var(--line)"></div>' +
      Object.entries({
        blackout: 'Apagón · Mayús+B',
        freeze: 'Congelar · Mayús+F',
        invert: 'Invertir · Mayús+I',
        mirrorX: 'Espejo horizontal',
        calibrationPattern: 'Patrón de calibración',
      })
        .map(
          ([k, l]) =>
            `<label class="field">${l}<input type="checkbox" data-flag="${k}" ${p[k] ? 'checked' : ''}></label>`,
        )
        .join('') +
      `<label class="field">Fundido (s)<input type="number" id="fade" min="0" max="3" step="0.1" value="${Number.isFinite(p.fadeSec) ? p.fadeSec : 0}"></label>` +
      btn('resetCorners', '', 'Restablecer esquinas', 'border'),
  );
  let update = () => {
    html(
      '#quad',
      `<svg style="width:100%;height:100%" viewBox="0 0 1 1" preserveAspectRatio="none"><polygon fill="var(--mint)" fill-opacity=".13" stroke="var(--mint)" stroke-width=".006" points="${p.corners.map((a) => a.join(',')).join(' ')}"/></svg>` +
        p.corners
          .map(
            ([x, y], i) =>
              `<button style="position:absolute;top:${y * 100}%;left:${x * 100}%;transform:translate(-50%,-50%);height:22px;width:22px" class="primary" data-corner="${i}">${i + 1}</button>`,
          )
          .join(''),
    );
    all('[data-corner]').forEach(
      (el) =>
        (el.onpointerdown = (e) => {
          push();
          gesture(
            e,
            (x, y, ev) => {
              let q = $('#quad'),
                [u, v] = local(ev, q);
              p.corners[el.dataset.corner] = [
                clamp(u / q.clientWidth),
                clamp(v / q.clientHeight),
              ];
              update();
              sync('STAGE_FLAGS');
            },
            changed,
          );
        }),
    );
  };
  update();
  all('[data-flag]').forEach(
    (el) =>
      (el.onchange = () => {
        p[el.dataset.flag] = el.checked;
        sync('STAGE_FLAGS');
        checkTutorial();
      }),
  );
  $('#fade').oninput = (e) => {
    p.fadeSec = clamp(+e.target.value, 0, 3);
    sync('STAGE_FLAGS');
  };
}

export { sync, stageStyle, channelInit, projection };
