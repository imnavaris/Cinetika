import { sheet } from './canvas.js';
import { round, canvas, ctx, floor, $, esc, all } from './base.js';
import { session } from '../session.js';
import { example, titles } from '../editor/examples.js';
import { run } from '../engine/render.js';
import { find, time } from '../engine/graph.js';
import { paper, paint } from '../engine/layers.js';
import { wait } from '../editor/storage.js';
import { dialog, modal } from '../components/dialog.js';
import { btn } from '../components/controls.js';

function thumb(c = sheet) {
  let w = 225,
    h = round((w * c.height) / c.width),
    a = canvas(w, h),
    q = ctx(a);
  if (!q) return '';
  q.drawImage(c, 0, 0, w, h);
  let url = a.toDataURL('image/png');
  a.width = 0;
  a.height = 0;
  return url;
}

function releaseCacheCanvases() {
  for (const c of session.cache.values()) {
    if (!c || typeof c !== 'object') continue;
    for (const val of Object.values(c)) {
      if (val && typeof val.getContext === 'function' && 'width' in val) {
        val.width = 0;
        val.height = 0;
      }
      if (val?.pic && typeof val.pic.getContext === 'function') {
        val.pic.width = 0;
        val.pic.height = 0;
      }
    }
  }
  session.cache.clear();
}

function isolated(p, fn) {
  let old = [
    session.project,
    session.frame,
    session.cache,
    session.finalG,
    session.output,
    session.preview,
    session.timelineLoopIn,
    session.timelineLoopOut,
  ];
  session.project = p;
  session.frame = 0;
  session.cache = new Map();
  session.preview = true;
  session.timelineLoopIn = null;
  session.timelineLoopOut = null;
  try {
    return fn();
  } finally {
    [
      session.project,
      session.frame,
      session.cache,
      session.finalG,
      session.output,
      session.preview,
      session.timelineLoopIn,
      session.timelineLoopOut,
    ] = old;
  }
}

const galleryFrames = new Map(),
  PREVIEW_W = 200,
  PREVIEW_H = 164,
  PREVIEW_FRAMES = 6;

function drawPreviewTile(tile, frame) {
  if (!tile || !frame?.width || !frame?.height) return;
  if (tile.width !== frame.width || tile.height !== frame.height) {
    tile.width = frame.width;
    tile.height = frame.height;
  }
  let q = ctx(tile);
  if (!q) return;
  q.clearRect(0, 0, tile.width, tile.height);
  q.drawImage(frame, 0, 0);
}

async function previewFrames(
  j,
  count = PREVIEW_FRAMES,
  token = session.galleryToken,
  onFrame,
) {
  let p = example(j),
    W = p.canvas.width,
    H = p.canvas.height,
    z = Math.min(PREVIEW_W / W, PREVIEW_H / H),
    ow = Math.max(1, round(W * z)),
    oh = Math.max(1, round(H * z)),
    frames = [],
    source = canvas(W, H),
    q = ctx(source),
    old = [
      session.project,
      session.frame,
      session.cache,
      session.finalG,
      session.output,
      session.preview,
      session.timelineLoopIn,
      session.timelineLoopOut,
    ];
  session.project = p;
  session.frame = 0;
  session.cache = new Map();
  session.preview = true;
  session.timelineLoopIn = null;
  session.timelineLoopOut = null;
  try {
    if (q) {
      for (let f = 0; f < count; f++) {
        session.frame = floor(
          (f / count) * p.canvas.loopDuration * p.canvas.fps,
        );
        let v = run(f === 0),
          paperNode = find(31);
        q.clearRect(0, 0, W, H);
        if (paperNode) paper(q, paperNode.params, W, H, time());
        else {
          q.fillStyle = '#ebebe7';
          q.fillRect(0, 0, W, H);
        }
        paint(q, v, W, H);
        let small = canvas(ow, oh),
          sq = ctx(small);
        if (!sq) break;
        sq.drawImage(source, 0, 0, ow, oh);
        frames.push(small);
        onFrame?.(small, f);
        await wait(0);
        if (token !== session.galleryToken || !dialog.open || !$('#ex0')) break;
      }
    }
  } finally {
    source.width = 0;
    source.height = 0;
    releaseCacheCanvases();
    [
      session.project,
      session.frame,
      session.cache,
      session.finalG,
      session.output,
      session.preview,
      session.timelineLoopIn,
      session.timelineLoopOut,
    ] = old;
  }
  return frames;
}

function libraryTabs(demos) {
  return (
    '<div class="row libraryTabs">' +
    btn('library', 'lib', 'Mis archivos', demos ? '' : 'on', 'Mis archivos') +
    btn(
      'gallery',
      'grid',
      'Demos animados',
      demos ? 'on' : '',
      'Demos animados',
    ) +
    '</div>'
  );
}

const norm = (s) =>
  String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

async function gallery() {
  modal(
    'Biblioteca',
    `<div class="gallery-hero"><h3>DEMOS EN MOVIMIENTO</h3><span>${titles.length} PIEZAS EXPERIMENTALES</span></div>` +
      libraryTabs(true) +
      '<div class="row"><input class="grow" id="galq" placeholder="Buscar demo animado…" aria-label="Buscar demo animado"></div>' +
      '<div class="grid" id="galleryGrid">' +
      titles
        .map(
          (s, j) =>
            `<button class="col tile" data-ex="${j}" data-act="example:${j}"><canvas id="ex${j}" width="${PREVIEW_W}" height="${PREVIEW_H}" aria-label="${esc(s)}"></canvas><span>${esc(s)}</span></button>`,
        )
        .join('') +
      '</div><p id="galEmpty" hidden>Sin demos que coincidan.</p>',
    1080,
  );
  const qEl = $('#galq');
  if (qEl) {
    qEl.oninput = () => {
      const q = norm(qEl.value);
      let shown = 0;
      for (const el of all('#galleryGrid .tile[data-ex]')) {
        const match = norm(titles[+el.dataset.ex]).includes(q);
        el.hidden = !match;
        if (match) shown++;
      }
      const emptyEl = $('#galEmpty');
      if (emptyEl) emptyEl.hidden = shown > 0;
    };
  }
  let token = ++session.galleryToken,
    f = 0,
    visible = new Set();
  let io =
    'IntersectionObserver' in window
      ? new IntersectionObserver(
          (entries) => {
            for (let e of entries) {
              let j = +e.target.dataset.j;
              e.isIntersecting ? visible.add(j) : visible.delete(j);
            }
          },
          { root: dialog, rootMargin: '120px' },
        )
      : null;
  for (let j = 0; j < titles.length; j++) {
    let id = `ex${j}`,
      tile = $('#' + id);
    if (tile) {
      tile.dataset.j = j;
      io?.observe(tile);
    }
    let cached = galleryFrames.get(j);
    if (cached?.length) drawPreviewTile(tile, cached[0]);
  }
  let animating = false,
    last = 0;
  const animate = (ts) => {
    if (token !== session.galleryToken || !dialog.open || !$('#ex0')) {
      io?.disconnect();
      animating = false;
      return;
    }
    if (!animating) return;
    requestAnimationFrame(animate);
    if (ts - last < 110) return;
    last = ts;
    let list = visible.size ? visible : null;
    for (let j = 0; j < titles.length; j++) {
      if (list && !list.has(j)) continue;
      let frames = galleryFrames.get(j);
      if (frames?.length)
        drawPreviewTile($('#ex' + j), frames[f % frames.length]);
    }
    f++;
  };
  const still =
    document.documentElement.classList.contains('no-motion') ||
    matchMedia('(prefers-reduced-motion: reduce)').matches;
  animating = !still;
  if (!animating) {
    for (let j = 0; j < titles.length; j++) {
      let frames = galleryFrames.get(j);
      if (frames?.length) drawPreviewTile($('#ex' + j), frames[0]);
    }
  }
  requestAnimationFrame(animate);
  for (let j = 0; j < titles.length && token === session.galleryToken; j++) {
    if (galleryFrames.has(j)) continue;
    if (token !== session.galleryToken || !dialog.open || !$('#ex0')) return;
    let frames = await previewFrames(j, PREVIEW_FRAMES, token, (c, n) => {
      if (n === 0) drawPreviewTile($('#ex' + j), c);
    });
    if (token !== session.galleryToken || !dialog.open || !$('#ex0')) return;
    if (frames.length) galleryFrames.set(j, frames);
  }
}

export { thumb, libraryTabs, gallery, isolated };
