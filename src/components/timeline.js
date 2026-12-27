import { clamp } from '../primitivas.js';
import { handles } from '../engine/bezier.js';
import { session } from '../session.js';
import { ponerClave } from '../automatizacion.js';
import { esc } from '../ui/base.js';

const EPS = 1e-9;
let factor = 1;
const selection = new Set();
let song,
  peaks,
  filename = '';

const keyId = (nodeId, key, t) => `${nodeId}\0${key}\0${Math.round(t * 1e9)}`;

export function snapTime(t, duration = 10, fps = 60, playhead = null) {
  if (!session.timelineSnap) return clamp(t, 0, duration);
  if (
    playhead != null &&
    Math.abs(t - playhead) <= Math.max(0.05, 1.5 / Math.max(1, fps))
  )
    return clamp(playhead, 0, duration);
  const step = fps > 0 ? 1 / fps : 0.1;
  return clamp(Math.round(t / step) * step, 0, duration);
}

export function loopRangePct(duration = 10, loopIn = null, loopOut = null) {
  if (loopIn == null && loopOut == null)
    return { active: false, left: 0, width: 0, start: 0, end: duration };
  const start = clamp(loopIn ?? 0, 0, duration);
  const end = clamp(loopOut ?? duration, 0, duration);
  if (end <= start)
    return { active: false, left: 0, width: 0, start: 0, end: duration };
  return {
    active: true,
    start,
    end,
    left: (start / Math.max(1e-6, duration)) * 100,
    width: ((end - start) / Math.max(1e-6, duration)) * 100,
  };
}

export function copySelectedKeys(tracks) {
  const picked = [];
  for (const tr of tracks || []) {
    for (const k of tr.keys || []) {
      if (selection.has(keyId(tr.nodeId, tr.key, k.t))) picked.push({ tr, k });
    }
  }
  if (!picked.length) return 0;
  const originT = Math.min(...picked.map((x) => x.k.t));
  session.timelineClip = {
    originT,
    items: picked.map(({ tr, k }) => ({
      nodeId: tr.nodeId,
      key: tr.key,
      curve: tr.curve || 'Lineal',
      dt: k.t - originT,
      v: k.v,
    })),
  };
  return picked.length;
}

export function pasteKeys(tracks, targetTime, duration = 10, fps = 60, nodeFn) {
  const items = session.timelineClip?.items;
  if (!items?.length) return 0;
  const baseT = snapTime(targetTime, duration, fps);
  let count = 0;
  const nextSel = new Set();
  for (const item of items) {
    const owner = nodeFn ? nodeFn(item.nodeId) : true;
    if (!owner) continue;
    let tr = tracks.find((x) => x.nodeId === item.nodeId && x.key === item.key);
    if (!tr) {
      tr = {
        nodeId: item.nodeId,
        key: item.key,
        curve: item.curve || 'Lineal',
        keys: [],
      };
      tracks.push(tr);
    }
    const t = clamp(baseT + item.dt, 0, duration);
    tr.keys = ponerClave(tr.keys, t, item.v, duration);
    nextSel.add(keyId(tr.nodeId, tr.key, t));
    count++;
  }
  if (count) {
    selection.clear();
    for (const id of nextSel) selection.add(id);
  }
  return count;
}

export function seekRow(
  duration = 10,
  currentTime = 0,
  fps = 60,
  loopIn = session.timelineLoopIn,
  loopOut = session.timelineLoopOut,
) {
  const dur = duration > 0 ? duration : 10,
    startSec =
      loopIn != null && Number.isFinite(loopIn) ? clamp(loopIn, 0, dur) : 0,
    hasOut = loopOut != null && Number.isFinite(loopOut) && loopOut > startSec,
    endSec = hasOut ? clamp(loopOut, 0, dur) : dur,
    endLabel = hasOut ? 'Fin' : 'Duración';
  return `<div class="row timeline-seek-row"><span class="nowrap dim">Inicio ${startSec.toFixed(2)} s · Cursor <span id="seekTime">${clamp(currentTime, 0, dur).toFixed(2)} s</span></span><input type="range" id="seek" class="grow" min="0" max="${dur}" step="${1 / Math.max(1, fps)}" value="${clamp(currentTime, 0, dur)}" style="--fill:0%" aria-label="Tiempo"><span id="seekEnd" class="nowrap dim">${endLabel} ${endSec.toFixed(2)} s</span></div>`;
}

export function timeTools(
  duration = 10,
  fps = 60,
  loopIn = null,
  loopOut = null,
) {
  const loop = loopRangePct(duration, loopIn, loopOut);
  const hasClip = Boolean(session.timelineClip?.items?.length);
  const hasLoop = loopIn != null || loopOut != null;
  return (
    '<div class="row timeline-tools"><button id="lessTime" aria-label="Alejar tiempo">−</button><output id="factor">' +
    factor +
    '×</output><button id="moreTime" aria-label="Ampliar tiempo">+</button>' +
    `<button data-act="timelineSnap" class="${session.timelineSnap ? 'on' : ''}" aria-pressed="${Boolean(session.timelineSnap)}" title="Ajustar al cuadro o cabezal">Ajuste</button>` +
    '<button data-act="copyKeys" id="copyKeys" title="Copiar cuadros clave seleccionados">Copiar</button>' +
    `<button data-act="pasteKeys" id="pasteKeys" title="Pegar cuadros clave en el tiempo actual"${hasClip ? '' : ' disabled'}>Pegar</button>` +
    '<button data-act="setLoopIn" title="Marcar inicio de bucle en el tiempo actual">[</button>' +
    '<button data-act="setLoopOut" title="Marcar fin de bucle en el tiempo actual">]</button>' +
    `<button data-act="clearLoopRange" title="Limpiar rango de bucle"${hasLoop ? '' : ' disabled'}>Limpiar rango</button>` +
    '<button id="openWave">Onda de audio</button><input id="waveFile" type="file" accept="audio/*" hidden><button id="removeWave" ' +
    (song ? '' : 'hidden') +
    '>Quitar audio</button><button id="eraseKeys">Borrar selección</button><small>Mayús / Ctrl + clic · seleccionar varias</small></div><div id="lanes"><div id="laneInner">' +
    `<div class="row timeline-ruler-row"><span class="dim">${loop.active ? `Bucle ${loop.start.toFixed(2)}–${loop.end.toFixed(2)} s` : 'Regla'}</span><small class="dim">${fps} fps</small><div id="timeRuler" class="timeline-ruler" style="position:relative;height:20px;cursor:pointer">${loop.active ? `<div class="timeline-loop" style="position:absolute;top:0;bottom:0;left:${loop.left}%;width:${loop.width}%;pointer-events:none"></div>` : ''}</div><span></span></div>` +
    '<div id="waveRow"><span id="clipName"></span><canvas id="waveform" height="66" width="2000"></canvas></div>'
  );
}
export function syncTrack(t, playing) {
  if (!song) return;
  if (t >= song.duration || !playing) {
    if (!song.paused) song.pause();
    return;
  }
  if (Math.abs(song.currentTime - t) > 0.12) song.currentTime = t;
  if (song.paused && !song.failed)
    song.play().catch(() => {
      if (song) song.failed = true;
    });
}
function detach() {
  if (song) {
    song.pause();
    URL.revokeObjectURL(song.src);
  }
  song = null;
  peaks = null;
  filename = '';
}
let audioToken = 0;
export function resetTracks() {
  audioToken++;
  detach();
  selection.clear();
  factor = 1;
}
async function attach(file) {
  if (!file || file.size > 50 * 1024 * 1024)
    throw Error('Archivo de audio inválido');
  const request = ++audioToken;
  const ctx = new AudioContext();
  try {
    const buf = await ctx.decodeAudioData(await file.arrayBuffer());
    if (request !== audioToken) return;
    const channel = buf.getChannelData(0);
    const samples = new Float32Array(2000);
    for (
      let j = 0;
      j < channel.length;
      j += Math.max(1, Math.floor(channel.length / 2000000))
    ) {
      const i = Math.floor((j * 2000) / channel.length);
      samples[i] = Math.max(samples[i], Math.abs(channel[j]));
    }
    detach();
    peaks = samples;
    filename = file.name;
    song = new Audio(URL.createObjectURL(file));
    song.seconds = buf.duration;
  } finally {
    await ctx.close();
  }
}
function drawWave(root, duration) {
  const wave = root.querySelector('#waveform');
  root.querySelector('#waveRow').hidden = !peaks;
  const q = wave?.getContext('2d');
  if (!q) return;
  q.clearRect(0, 0, wave.width, wave.height);
  if (!peaks || !song) return;
  root.querySelector('#clipName').textContent = filename;
  q.fillStyle = getComputedStyle(root).getPropertyValue('--mint');
  const width = (wave.width * (song.seconds || duration)) / duration;
  for (let i = 0; i < peaks.length; i++) {
    const h = peaks[i] * 32;
    q.fillRect(
      (i * width) / peaks.length,
      33 - h,
      Math.ceil(width / peaks.length),
      2 * h + 1,
    );
  }
}

export function bindTracks(
  root,
  tracks,
  duration,
  { push, changed, redraw, gesture, msg, fps = 60, playhead = 0, onSeek },
) {
  const get = (id) => root.querySelector('#' + id);
  const inner = get('laneInner');
  const renderRuler = () => {
    const ruler = get('timeRuler');
    if (!ruler) return;
    const loopEl = ruler.querySelector('.timeline-loop')?.outerHTML || '';
    const candidates = [0.1, 0.25, 0.5, 1, 2, 5, 10, 15, 30, 60];
    const target = duration / (8 * Math.min(4, factor));
    const step = candidates.find((s) => s >= target) || 60;
    const ticks = [];
    for (let t = 0; t <= duration + 1e-6; t += step) {
      const clampedT = Math.min(duration, t);
      const pct = (clampedT / Math.max(1e-6, duration)) * 100;
      const f = Math.round(clampedT * fps);
      const txt =
        step < 1 ? clampedT.toFixed(1) + 's' : clampedT.toFixed(0) + 's';
      const align =
        pct > 94
          ? 'transform:translateX(-100%)'
          : pct > 2
            ? 'transform:translateX(-50%)'
            : '';
      ticks.push(
        `<span class="ruler-tick" style="position:absolute;left:${pct}%;top:2px;font-size:10px;line-height:1;color:var(--fg-2);white-space:nowrap;border-left:1px solid var(--border-2);padding-left:3px;${align}">${esc(txt)} · ${f}</span>`,
      );
    }
    ruler.innerHTML = loopEl + ticks.join('');
  };
  const update = () => {
    inner.style.width = factor * 100 + '%';
    get('factor').textContent = factor + '×';
    renderRuler();
  };
  get('moreTime').onclick = () => {
    factor = Math.min(16, factor * 2);
    update();
  };
  get('lessTime').onclick = () => {
    factor = Math.max(1, factor / 2);
    update();
  };
  update();
  const ruler = get('timeRuler');
  if (ruler && onSeek) {
    ruler.onclick = (e) => {
      const r = ruler.getBoundingClientRect();
      const t =
        clamp((e.clientX - r.left) / Math.max(1, r.width), 0, 1) * duration;
      onSeek(snapTime(t, duration, fps, playhead));
    };
  }
  drawWave(root, duration);
  get('openWave').onclick = () => get('waveFile').click();
  get('removeWave').onclick = () => {
    audioToken++;
    detach();
    redraw();
  };
  get('waveFile').onchange = async (e) => {
    try {
      await attach(e.target.files[0]);
      redraw();
    } catch {
      msg('El audio debe ser válido y pesar hasta 50 MB');
    }
  };
  const entries = [...root.querySelectorAll('.key')]
    .map((el) => {
      const [, i, j] = el.dataset.act.split(':');
      const tr = tracks[+i];
      const k = tr?.keys[+j];
      return tr && k ? { el, tr, k, id: keyId(tr.nodeId, tr.key, k.t) } : null;
    })
    .filter(Boolean);
  const valid = new Set(entries.map((x) => x.id));
  for (const id of selection) if (!valid.has(id)) selection.delete(id);
  const reflect = () => {
    for (const { el, id } of entries)
      el.classList.toggle('picked', selection.has(id));
    get('eraseKeys').disabled = !selection.size;
    const copyBtn = get('copyKeys');
    if (copyBtn) copyBtn.disabled = !selection.size;
  };
  reflect();
  get('eraseKeys').onclick = () => {
    push();
    for (const tr of tracks)
      tr.keys = tr.keys.filter(
        (k) => !selection.has(keyId(tr.nodeId, tr.key, k.t)),
      );
    selection.clear();
    changed();
    redraw();
  };
  for (const entry of entries) {
    const { el, k } = entry;
    let skip = false;
    el.onpointerdown = (e) => {
      if (e.button !== 0) return;
      skip = false;
      if (e.shiftKey || e.ctrlKey || e.metaKey) {
        if (selection.has(entry.id)) selection.delete(entry.id);
        else selection.add(entry.id);
        reflect();
        skip = true;
        return;
      }
      if (!selection.has(entry.id)) {
        selection.clear();
        selection.add(entry.id);
        reflect();
      }
      const group = entries
        .filter((item) => selection.has(item.id))
        .map((item) => ({ ...item, start: item.k.t }));
      const draggedKeys = new Set(group.map((item) => item.k));
      const min = -Math.min(...group.map((i) => i.start)),
        max = duration - Math.max(...group.map((i) => i.start));
      const width = el.parentElement.getBoundingClientRect().width;
      gesture(
        e,
        (x) => {
          if (!skip && Math.abs(x) < 3) return;
          if (!skip) push();
          skip = true;
          const rawDt = clamp((x * duration) / Math.max(1, width), min, max);
          const anchorStart = group.find((g) => g.k === k)?.start ?? k.t;
          const snappedAnchor = snapTime(
            anchorStart + rawDt,
            duration,
            fps,
            playhead,
          );
          const dt = clamp(snappedAnchor - anchorStart, min, max);
          for (const item of group) {
            item.k.t = item.start + dt;
            item.el.style.left = (item.k.t / duration) * 100 + '%';
          }
        },
        () => {
          if (!skip) return;
          for (const tr of tracks) {
            const dedup = [];
            const sorted = [...tr.keys].sort((a, b) => a.t - b.t);
            for (const key of sorted) {
              const hit = dedup.findIndex((x) => Math.abs(x.t - key.t) <= EPS);
              if (hit >= 0) {
                if (draggedKeys.has(key)) dedup[hit] = key;
              } else {
                dedup.push(key);
              }
            }
            tr.keys = dedup;
          }
          selection.clear();
          for (const item of group)
            selection.add(keyId(item.tr.nodeId, item.tr.key, item.k.t));
          changed();
          redraw();
        },
      );
    };
    el.onclick = (e) => {
      if (skip || e.shiftKey || e.ctrlKey || e.metaKey) {
        e.stopPropagation();
        skip = false;
      }
    };
  }
  for (const el of root.querySelectorAll('[data-curve]')) {
    const tr = tracks[+el.dataset.curve];
    el.onchange = () => {
      push();
      tr.curve = el.value;
      changed();
      redraw();
    };
    if (tr.curve !== 'Bézier') continue;
    const panel = document.createElement('div');
    panel.className = 'bezier';
    panel.innerHTML =
      '<svg viewBox="0 0 300 120" aria-label="Interpolación Bézier"><path/><path/><circle r="6"/><circle r="6"/></svg><div>' +
      ['X₁', 'Y₁', 'X₂', 'Y₂']
        .map(
          (name, i) =>
            '<label>' +
            name +
            '<input aria-label="' +
            name +
            '" type="number" min="0" max="1" step=".01" value="' +
            handles(tr.handles)[i] +
            '"></label>',
        )
        .join('') +
      '</div>';
    el.parentElement.after(panel);
    const svg = panel.querySelector('svg'),
      fields = [...panel.querySelectorAll('input')];
    let p = handles(tr.handles);
    function draw() {
      const [a, b, c, d] = p,
        x = 10 + a * 280,
        y = 110 - b * 100,
        u = 10 + c * 280,
        v = 110 - d * 100;
      svg.children[0].setAttribute(
        'd',
        'M10 110L' + x + ' ' + y + 'M290 10L' + u + ' ' + v,
      );
      svg.children[1].setAttribute(
        'd',
        'M10 110C' + [x, y, u, v, 290, 10].join(' '),
      );
      [x, u].forEach((cx, i) => {
        svg.children[2 + i].setAttribute('cx', cx);
        svg.children[2 + i].setAttribute('cy', [y, v][i]);
      });
      fields.forEach((field, i) => (field.value = p[i].toFixed(2)));
    }
    draw();
    fields.forEach(
      (input, i) =>
        (input.onchange = () => {
          push();
          p[i] = clamp(+input.value);
          tr.handles = p.slice();
          draw();
          changed();
        }),
    );
    svg.onpointerdown = (e) => {
      if (e.button !== 0) return;
      const ctm = svg.getScreenCTM();
      if (!ctm) return;
      const inverse = ctm.inverse();
      const toLocal = (v) =>
        new DOMPoint(v.clientX, v.clientY).matrixTransform(inverse);
      const { x, y } = toLocal(e);
      const near = (i) =>
        Math.hypot(x - 10 - p[i] * 280, y - 110 + p[i + 1] * 100);
      const index = near(0) < near(2) ? 0 : 2;
      const set = (v) => {
        const pos = toLocal(v);
        p[index] = clamp((pos.x - 10) / 280);
        p[index + 1] = clamp((110 - pos.y) / 100);
        tr.handles = p.slice();
        draw();
        changed();
      };
      push();
      set(e);
      gesture(e, (_, __, ev) => set(ev));
    };
  }
}
