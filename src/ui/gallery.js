import { sheet } from './canvas.js';
import { round, canvas, ctx, floor, $, esc, all } from './base.js';
import { session } from '../session.js';
import {
  example,
  titles,
  categories,
  exampleCategory,
} from '../editor/examples.js';
import { run } from '../engine/render.js';
import { find, time } from '../engine/graph.js';
import { paper, paint } from '../engine/layers.js';
import { wait } from '../editor/storage.js';
import { dialog, modal } from '../components/dialog.js';
import { btn } from '../components/controls.js';

function thumb(c = sheet) {
  let w = 320,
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

const posterCache = new Map(),
  PREVIEW_W = 400,
  PREVIEW_H = 500;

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

function renderDemoFrame(p, targetCanvas, frameNum, firstRun = false) {
  let W = p.canvas.width,
    H = p.canvas.height,
    tw = targetCanvas.width,
    th = targetCanvas.height,
    z = Math.min(tw / W, th / H),
    dw = Math.max(1, round(W * z)),
    dh = Math.max(1, round(H * z)),
    ox = round((tw - dw) / 2),
    oy = round((th - dh) / 2),
    src = canvas(W, H),
    sq = ctx(src),
    tq = ctx(targetCanvas);
  if (!sq || !tq) return;
  try {
    session.frame = frameNum;
    let v = run(firstRun),
      paperNode = find(31);
    if (paperNode) paper(sq, paperNode.params, W, H, time());
    else {
      sq.fillStyle = '#f2f1ed';
      sq.fillRect(0, 0, W, H);
    }
    paint(sq, v, W, H);
    tq.fillStyle = paperNode?.params?.colorFondo || '#f2f1ed';
    tq.fillRect(0, 0, tw, th);
    tq.drawImage(src, ox, oy, dw, dh);
  } finally {
    src.width = 0;
    src.height = 0;
  }
}

function renderPoster(j) {
  let p = example(j),
    poster = canvas(PREVIEW_W, PREVIEW_H);
  isolated(p, () => {
    try {
      // Cuadro representativo en t=0.6s (nítido, exacto al lienzo)
      let f = Math.min(
        Math.max(1, floor(0.6 * (p.canvas.fps || 60))),
        floor((p.canvas.loopDuration || 10) * (p.canvas.fps || 60)) - 1,
      );
      renderDemoFrame(p, poster, f, true);
    } finally {
      releaseCacheCanvases();
    }
  });
  return poster;
}

function libraryTabs(demos) {
  return (
    '<div class="row libraryTabs">' +
    btn('library', 'lib', 'Mis archivos', demos ? '' : 'on', 'Mis archivos') +
    btn('gallery', 'grid', 'Demos', demos ? 'on' : '', 'Demos') +
    '</div>'
  );
}

const norm = (s) =>
  String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

async function gallery() {
  const byCategory = new Map();
  for (const cat of categories) byCategory.set(cat, []);
  for (let j = 0; j < titles.length; j++) {
    const cat = exampleCategory(j);
    if (!byCategory.has(cat)) byCategory.set(cat, []);
    byCategory.get(cat).push(j);
  }

  const sectionsHtml = [...byCategory.entries()]
    .map(
      ([cat, indices]) =>
        `<details open class="gallery-section" data-cat="${esc(cat)}">` +
        `<summary class="gallery-summary"><span class="gallery-arrow" aria-hidden="true">▾</span><span class="gallery-cat-title">${esc(cat)}</span><span class="gallery-count" data-count-for="${esc(cat)}">${indices.length}</span></summary>` +
        `<div class="grid gallery-grid">` +
        indices
          .map(
            (j) =>
              `<button class="tile lib-item" data-ex="${j}" data-cat="${esc(cat)}" data-act="example:${j}"><canvas id="ex${j}" width="${PREVIEW_W}" height="${PREVIEW_H}" aria-label="${esc(titles[j])}"></canvas><span class="cut">${esc(titles[j])}</span></button>`,
          )
          .join('') +
        `</div></details>`,
    )
    .join('');

  modal(
    'Biblioteca',
    libraryTabs(true) +
      '<div class="row"><input class="grow" id="galq" placeholder="Buscar por título o categoría…" aria-label="Buscar composición"></div>' +
      `<div id="gallerySections">${sectionsHtml}</div>` +
      '<p id="galEmpty" hidden>Sin composiciones que coincidan.</p>',
    1080,
  );

  let token = ++session.galleryToken;
  let hoveredIdx = -1;
  let activeProj = null;
  let activeCache = null;
  let activeStart = 0;
  let rafId = 0;
  let rendering = false;
  const pendingQueue = [];
  const queuedSet = new Set();

  const stopLive = () => {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    if (activeCache) {
      let prevCache = session.cache;
      session.cache = activeCache;
      releaseCacheCanvases();
      session.cache = prevCache;
      activeCache = null;
    }
    activeProj = null;
    hoveredIdx = -1;
  };

  const pumpQueue = async () => {
    if (rendering) return;
    rendering = true;
    try {
      while (
        pendingQueue.length &&
        token === session.galleryToken &&
        dialog.open
      ) {
        let j = pendingQueue.shift();
        queuedSet.delete(j);
        if (posterCache.has(j)) continue;
        let tile = $('#ex' + j);
        if (!tile) continue;
        let p = renderPoster(j);
        posterCache.set(j, p);
        drawPreviewTile(tile, p);
        await wait(0);
      }
    } finally {
      rendering = false;
    }
  };

  const enqueuePoster = (j) => {
    if (posterCache.has(j) || queuedSet.has(j)) return;
    queuedSet.add(j);
    pendingQueue.push(j);
    pumpQueue();
  };

  const qEl = $('#galq');
  if (qEl) {
    qEl.oninput = () => {
      const q = norm(qEl.value);
      let shown = 0;
      for (const sec of all('#gallerySections .gallery-section')) {
        const cat = sec.dataset.cat || '';
        const catMatch = q.length > 0 && norm(cat).includes(q);
        let secShown = 0;
        for (const el of sec.querySelectorAll('.tile[data-ex]')) {
          const j = +el.dataset.ex;
          const match = !q || catMatch || norm(titles[j]).includes(q);
          el.hidden = !match;
          if (match) {
            secShown++;
            shown++;
            if (sec.open) enqueuePoster(j);
          }
        }
        sec.hidden = secShown === 0;
        if (q && secShown > 0) sec.open = true;
        const badge = sec.querySelector('.gallery-count');
        if (badge) badge.textContent = String(secShown);
      }
      const emptyEl = $('#galEmpty');
      if (emptyEl) emptyEl.hidden = shown > 0;
    };
  }

  for (const sec of all('#gallerySections .gallery-section')) {
    const arrow = sec.querySelector('.gallery-arrow');
    sec.addEventListener('toggle', () => {
      if (arrow) arrow.textContent = sec.open ? '▾' : '▸';
      if (sec.open) {
        for (const el of sec.querySelectorAll('.tile[data-ex]')) {
          if (!el.hidden) enqueuePoster(+el.dataset.ex);
        }
      }
    });
  }

  const liveTick = (ts) => {
    if (
      token !== session.galleryToken ||
      !dialog.open ||
      hoveredIdx < 0 ||
      !activeProj
    ) {
      stopLive();
      return;
    }
    let tile = $('#ex' + hoveredIdx);
    if (!tile) {
      stopLive();
      return;
    }
    let elapsedSec = Math.max(0, (ts - activeStart) / 1000);
    let fps = activeProj.canvas.fps || 60;
    let totalF = Math.max(
      1,
      floor((activeProj.canvas.loopDuration || 10) * fps),
    );
    let frameNum = floor(elapsedSec * fps) % totalF;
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
    session.project = activeProj;
    session.cache = activeCache;
    session.preview = true;
    session.timelineLoopIn = null;
    session.timelineLoopOut = null;
    try {
      renderDemoFrame(activeProj, tile, frameNum, frameNum === 0);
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
    rafId = requestAnimationFrame(liveTick);
  };

  const still =
    document.documentElement.classList.contains('no-motion') ||
    matchMedia('(prefers-reduced-motion: reduce)').matches;

  const observer =
    typeof IntersectionObserver === 'function'
      ? new IntersectionObserver(
          (entries) => {
            if (token !== session.galleryToken || !dialog.open) {
              observer.disconnect();
              return;
            }
            for (const entry of entries) {
              if (!entry.isIntersecting) continue;
              const j = +entry.target.dataset.ex;
              enqueuePoster(j);
              observer.unobserve(entry.target);
            }
          },
          { rootMargin: '240px 0px' },
        )
      : null;

  // Hidratar posters cacheados y conectar preview en vivo 1.0x al pasar el cursor
  for (let j = 0; j < titles.length; j++) {
    let tileBtn = $(`#gallerySections .tile[data-ex="${j}"]`);
    let tile = $('#ex' + j);
    let cached = posterCache.get(j);
    if (cached && tile) drawPreviewTile(tile, cached);
    else if (observer && tileBtn) observer.observe(tileBtn);
    if (tileBtn && !still) {
      tileBtn.onpointerenter = () => {
        if (token !== session.galleryToken || !dialog.open) return;
        stopLive();
        hoveredIdx = j;
        activeProj = example(j);
        activeCache = new Map();
        activeStart = performance.now();
        rafId = requestAnimationFrame(liveTick);
      };
      tileBtn.onpointerleave = () => {
        if (hoveredIdx === j) {
          stopLive();
          let p = posterCache.get(j);
          if (p && tile) drawPreviewTile(tile, p);
        }
      };
    }
  }

  // Fallback si el entorno no dispara IntersectionObserver inmediatamente
  if (!observer) {
    for (let j = 0; j < titles.length && token === session.galleryToken; j++) {
      enqueuePoster(j);
    }
  }
}

export { thumb, libraryTabs, gallery, isolated };
