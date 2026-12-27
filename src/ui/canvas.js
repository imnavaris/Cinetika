import { $, stage, round, ctx, abs, now, setText } from './base.js';
import { session } from '../session.js';
import { cssv } from '../engine/fonts.js';
import { T } from '../primitivas.js';
import { find, sel, time } from '../engine/graph.js';
import { trace } from '../engine/generate.js';
import { idx } from '../grafos.js';
import { run } from '../engine/render.js';
import { GlyphSet } from '../engine/glyphs.js';
import { paper, paint } from '../engine/layers.js';
import { stageStyle } from '../media/projection.js';
import { minis } from './previews.js';
import { dataPanel } from './data.js';
import { updateTime } from './toolbar.js';
import { drawReferenceGrid } from './reference-grid.js';

const sheet = $('#sheet'),
  over = $('#overlay'),
  main = $('main'),
  graphEl = $('#graph');

function effectiveDpr() {
  const nativeDpr =
    typeof devicePixelRatio === 'number' && Number.isFinite(devicePixelRatio)
      ? devicePixelRatio
      : 1;
  if (session.renderDpr === '1' || session.renderDpr === 1) return 1;
  if (session.renderDpr === '2' || session.renderDpr === 2) return 2;
  return Math.min(Math.max(1, nativeDpr), 2);
}

function position() {
  if (!session.project || stage) return;
  let w = main.clientWidth,
    h = main.clientHeight,
    vw = typeof innerWidth === 'number' ? innerWidth : 1280,
    { width: W, height: H } = session.project.canvas,
    verticalTools = w <= 580 || vw <= 960,
    toolsEl = $('#tools'),
    toolsRight =
      verticalTools && toolsEl?.offsetWidth
        ? toolsEl.offsetLeft + toolsEl.offsetWidth + 8
        : 56,
    leftPad = verticalTools ? Math.max(56, toolsRight) : 20,
    rightPad = 20,
    topPad = 52,
    bottomPad = 52,
    availW = Math.max(32, w - leftPad - rightPad),
    availH = Math.max(32, h - topPad - bottomPad);
  session.scale = Math.min(availW / W, availH / H) * session.zoom;
  session.scale = Math.max(0.01, session.scale);
  session.ox = leftPad + (availW - W * session.scale) / 2 + session.panX;
  session.oy = topPad + (availH - H * session.scale) / 2 + session.panY;
  Object.assign(sheet.style, {
    left: session.ox + 'px',
    top: session.oy + 'px',
    width: W * session.scale + 'px',
    height: H * session.scale + 'px',
  });
  if ($('#zl')) $('#zl').textContent = round(session.scale * 100) + '%';
  overlay();
}

function overlay() {
  if (!session.project || stage) return;
  let w = main.clientWidth,
    h = main.clientHeight,
    dpr = effectiveDpr(),
    { width: W, height: H } = session.project.canvas;
  if (over.width !== w * dpr || over.height !== h * dpr) {
    over.width = w * dpr;
    over.height = h * dpr;
  }
  over.style.width = w + 'px';
  over.style.height = h + 'px';
  let q = ctx(over);
  q.setTransform(1, 0, 0, 1, 0, 0);
  q.clearRect(0, 0, over.width, over.height);
  q.setTransform(dpr, 0, 0, dpr, 0, 0);
  q.imageSmoothingEnabled = true;
  q.imageSmoothingQuality = 'high';
  q.translate(session.ox, session.oy);
  q.scale(session.scale, session.scale);
  q.strokeStyle = cssv('--mint');
  q.lineWidth = 1 / session.scale;
  let line = (x, y, u, v) => {
      q.beginPath();
      q.moveTo(x, y);
      q.lineTo(u, v);
      q.stroke();
    },
    dot = (x, y, r = 3) => {
      q.beginPath();
      q.fillStyle = cssv('--bg-panel');
      q.arc(x, y, r / session.scale, 0, T);
      q.fill();
      q.stroke();
    };
  let mode = find(33)?.params.guías;
  if (session.guide || (mode && mode !== 'Ninguna')) {
    q.globalAlpha = 0.7;
    q.setLineDash([5 / session.scale, 4 / session.scale]);
    for (let u of session.guide
      ? [0.05, 1 / 3, 0.5, 2 / 3, 0.95]
      : mode === 'Centro'
        ? [0.5]
        : mode === 'Tercios'
          ? [1 / 3, 2 / 3]
          : [0.05, 0.95]) {
      line(W * u, 0, W * u, H);
      line(0, H * u, W, H * u);
    }
    q.setLineDash([]);
    q.globalAlpha = 1;
  }
  if (session.rules) {
    q.font = `${11 / session.scale}px Arial`;
    q.fillStyle = '#909ba9';
    for (let x = 0; x < W; x += 100) q.fillText(x, x, -6 / session.scale);
    for (let y = 0; y < H; y += 100) q.fillText(y, -30 / session.scale, y);
  }
  if (session.grid)
    drawReferenceGrid(q, W, H, session.gridSize, session.scale, cssv('--mint'));
  let n = session.tool === 'P' ? find(6) : sel(),
    P = session.cache.get(n?.id)?.P;
  if (P && (session.tool === 'P' || session.normals)) {
    trace(q, P);
    q.stroke();
    if (session.normals)
      P.paths.forEach((a, j) => {
        for (let s = 0; s < a.totalLen; s += 40) {
          let r = P.sampleAt(j, s);
          line(r.x, r.y, r.x + r.nx * 25, r.y + r.ny * 25);
        }
      });
    if (idx(n) === 6)
      for (let v of [...n.params.puntosControl, ...n.params.rama])
        dot(v[0] * W, v[1] * H, 4);
  }
  if (session.finalG)
    for (let i of session.selection) {
      let g = session.finalG,
        x = g.x[i],
        y = g.y[i],
        r = Math.max(7 / session.scale, g.size[i] * 0.6 * abs(g.scaleY[i]));
      q.strokeRect(x - r, y - r, 2 * r, 2 * r);
      if (session.selection.length === 1) {
        line(x, y - r, x, y - r - 14 / session.scale);
        dot(x, y - r - 14 / session.scale);
        dot(x + r, y + r);
      }
    }
  if (session.box) q.strokeRect(...session.box);
}

function render(force) {
  let start = now(),
    v = run(force),
    { width: W, height: H } = session.project.canvas;
  if (sheet.width !== W || sheet.height !== H) {
    sheet.width = W;
    sheet.height = H;
    position();
  }
  let q = ctx(sheet);
  q.imageSmoothingEnabled = true;
  q.imageSmoothingQuality = 'high';
  if (sheet.dataset) sheet.dataset.dpr = String(effectiveDpr());
  q.clearRect(0, 0, W, H);
  if (v instanceof GlyphSet && !session.transparent) {
    const paperNode = find(31);
    if (paperNode) paper(q, paperNode.params, W, H, time());
    else {
      q.fillStyle = '#ffffff';
      q.fillRect(0, 0, W, H);
    }
  }
  paint(q, v, W, H);
  if (stage) {
    stageStyle();
    session.dirty = false;
    return;
  }
  overlay();
  minis(force);
  session.lastMs = now() - start;
  setText('#num', session.finalG.count + ' glifos');
  setText('#dims', W + ' × ' + H + ' px');
  setText('#error', session.cache.get(session.selected)?.error || '');
  if (force || now() - session.lastData > 220) {
    session.lastData = now();
    if (session.right === 'Datos') dataPanel();
    $('#perf').textContent = Math.round(session.actualFPS) + ' fps';
  }
  updateTime();
  session.dirty = false;
}

export { render, position, overlay, graphEl, main, over, sheet };
