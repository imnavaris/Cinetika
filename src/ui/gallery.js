import { sheet } from './canvas.js';
import { round, canvas, ctx, floor, $ } from './base.js';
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
    a = canvas(w, h);
  ctx(a).drawImage(c, 0, 0, w, h);
  return a.toDataURL('image/png');
}

function isolated(p, fn) {
  let old = [
    session.project,
    session.frame,
    session.cache,
    session.finalG,
    session.output,
    session.preview,
  ];
  session.project = p;
  session.frame = 0;
  session.cache = new Map();
  session.preview = true;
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
    ] = old;
  }
}

const galleryFrames = new Map(),
  PREVIEW_W = 180,
  PREVIEW_H = 154,
  PREVIEW_FRAMES = 3;

function drawPreviewTile(tile, frame) {
  if (!tile || !frame?.width || !frame?.height) return;
  if (tile.width !== frame.width || tile.height !== frame.height) {
    tile.width = frame.width;
    tile.height = frame.height;
  }
  let q = ctx(tile);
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
    old = [
      session.project,
      session.frame,
      session.cache,
      session.finalG,
      session.output,
      session.preview,
    ];
  session.project = p;
  session.frame = 0;
  session.cache = new Map();
  session.preview = true;
  try {
    for (let f = 0; f < count; f++) {
      session.frame = floor((f / count) * p.canvas.loopDuration * p.canvas.fps);
      let v = run(f === 0),
        source = canvas(W, H),
        q = ctx(source),
        paperNode = find(31);
      if (paperNode) paper(q, paperNode.params, W, H, time());
      else {
        q.fillStyle = '#ffffff';
        q.fillRect(0, 0, W, H);
      }
      paint(q, v, W, H);
      let small = canvas(ow, oh);
      ctx(small).drawImage(source, 0, 0, ow, oh);
      frames.push(small);
      onFrame?.(small, f);
      await wait(0);
      if (token !== session.galleryToken || !dialog.open || !$('#ex0')) break;
    }
  } finally {
    [
      session.project,
      session.frame,
      session.cache,
      session.finalG,
      session.output,
      session.preview,
    ] = old;
  }
  return frames;
}

function libraryTabs(demos) {
  return (
    '<div class="row libraryTabs">' +
    btn('library', 'lib', 'Mis archivos', demos ? '' : 'on', 'Mis archivos') +
    btn('gallery', 'grid', 'Demos', demos ? 'on' : '', 'Demos') +
    '</div>'
  );
}

async function gallery() {
  modal(
    'Biblioteca',
    libraryTabs(true) +
      '<div class="grid">' +
      titles
        .map(
          (s, j) =>
            `<button class="col tile" data-act="example:${j}"><canvas id="ex${j}" width="${PREVIEW_W}" height="${PREVIEW_H}" aria-label="${s}"></canvas><span>${s}</span></button>`,
        )
        .join('') +
      '</div>',
    1080,
  );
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
    if (ts - last < 125) return;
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
  animating = true;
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
