import { clamp } from '../primitivas.js';
import { handles } from '../engine/bezier.js';

let factor = 1;
const selection = new Set();
let song,
  peaks,
  filename = '';
export function timeTools() {
  return (
    '<div class="row timeline-tools"><button id="lessTime" aria-label="Alejar tiempo">−</button><output id="factor">' +
    factor +
    '×</output><button id="moreTime" aria-label="Ampliar tiempo">+</button><button id="openWave">Onda de audio</button><input id="waveFile" type="file" accept="audio/*" hidden><button id="removeWave" ' +
    (song ? '' : 'hidden') +
    '>Quitar audio</button><button id="eraseKeys">Borrar selección</button><small>Mayús + clic · seleccionar varias</small></div><div id="lanes"><div id="laneInner"><div id="waveRow"><span id="clipName"></span><canvas id="waveform" height="66" width="2000"></canvas></div>'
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
  if (!peaks) return;
  root.querySelector('#clipName').textContent = filename;
  const q = wave.getContext('2d');
  q.fillStyle = getComputedStyle(root).getPropertyValue('--mint');
  const width = (wave.width * song.seconds) / duration;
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
  { push, changed, redraw, gesture, msg },
) {
  const get = (id) => root.querySelector('#' + id);
  const inner = get('laneInner');
  const update = () => {
    inner.style.width = factor * 100 + '%';
    get('factor').textContent = factor + '×';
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
  const entries = [...root.querySelectorAll('.key')].map((el) => {
    const [, i, j] = el.dataset.act.split(':');
    return { el, k: tracks[i].keys[j] };
  });
  const valid = new Set(entries.map((x) => x.k));
  for (const k of selection) if (!valid.has(k)) selection.delete(k);
  const reflect = () => {
    for (const { el, k } of entries)
      el.classList.toggle('picked', selection.has(k));
    get('eraseKeys').disabled = !selection.size;
  };
  reflect();
  get('eraseKeys').onclick = () => {
    push();
    for (const tr of tracks) tr.keys = tr.keys.filter((k) => !selection.has(k));
    selection.clear();
    changed();
    redraw();
  };
  for (const { el, k } of entries) {
    let skip = false;
    el.onpointerdown = (e) => {
      if (e.button !== 0) return;
      skip = false;
      if (e.shiftKey || e.ctrlKey || e.metaKey) {
        if (selection.has(k)) selection.delete(k);
        else selection.add(k);
        reflect();
        skip = true;
        return;
      }
      if (!selection.has(k)) {
        selection.clear();
        selection.add(k);
        reflect();
      }
      const group = entries
        .filter((item) => selection.has(item.k))
        .map((item) => ({ ...item, start: item.k.t }));
      const min = -Math.min(...group.map((i) => i.start)),
        max = duration - Math.max(...group.map((i) => i.start));
      const width = el.parentElement.getBoundingClientRect().width;
      gesture(
        e,
        (x) => {
          if (!skip && Math.abs(x) < 3) return;
          if (!skip) push();
          skip = true;
          const dt = clamp((x * duration) / width, min, max);
          for (const item of group) {
            item.k.t = item.start + dt;
            item.el.style.left = (item.k.t / duration) * 100 + '%';
          }
        },
        () => {
          if (!skip) return;
          for (const tr of tracks) {
            const times = new Map();
            for (const key of tr.keys)
              if (!times.has(key.t) || selection.has(key))
                times.set(key.t, key);
            tr.keys = [...times.values()].sort((a, b) => a.t - b.t);
          }
          changed();
          redraw();
        },
      );
    };
    el.onclick = (e) => {
      if (skip || e.shiftKey) {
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
      const inverse = svg.getScreenCTM().inverse();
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
