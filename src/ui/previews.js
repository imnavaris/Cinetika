import { all, round, ctx } from './base.js';
import { session } from '../session.js';
import { node, resolve, time, find } from '../engine/graph.js';
import { infoRows } from '../components/node.js';
import { label } from '../grafos.js';
import { paint } from '../engine/layers.js';
import { cssv } from '../engine/fonts.js';

const cardCache = new WeakMap();

function glyphSig(g, bg) {
  const n = g.count || 0;
  if (!n) return `G0:${bg}`;
  let h = n * 2654435761;
  const step = Math.max(1, (n / 8) | 0);
  for (let i = 0; i < n; i += step) {
    h =
      (h * 31 +
        ((g.x[i] * 10) | 0) +
        ((g.y[i] * 10) | 0) * 7 +
        ((g.size[i] * 10) | 0) * 13 +
        ((g.rot[i] * 100) | 0) * 17 +
        ((g.alpha[i] * 100) | 0) * 23 +
        (g.visible[i] ? 1 : 0) * 29 +
        g.r[i] * 37 +
        g.g[i] * 41 +
        g.b[i] * 43 +
        (g.charCode?.[i] || 0) * 47) |
      0;
  }
  const last = n - 1;
  h =
    (h * 31 +
      ((g.x[last] * 10) | 0) +
      ((g.y[last] * 10) | 0) * 7 +
      (g.charCode?.[last] || 0) * 47) |
    0;
  return `G:${n}:${h}:${bg}`;
}

function outputSignature(c, W, H) {
  if (c.S != null) {
    const hist = c.history || [c.S];
    return `S:${W}x${H}:${c.S}:${hist.length}:${hist[0]}:${hist[hist.length - 1]}`;
  }
  const v = c.I || c.G || c.P || c.F;
  if (!v) return `E:${W}x${H}:${c.error || ''}`;
  if (v === c.G)
    return `${W}x${H}:${glyphSig(v, find(31)?.params.colorFondo || '#ffffff')}:${c.error || ''}`;
  if (v === c.P)
    return `P:${W}x${H}:${v.paths.length}:${v.length}:${v.paths[0]?.totalLen || 0}:${c.error || ''}`;
  if (v === c.F)
    return `F:${W}x${H}:${v.width}x${v.height}:${v.data[0]}:${v.data[v.data.length >> 1]}:${c.error || ''}`;
  return `I:${W}x${H}:${v.width}x${v.height}:${c.ms}:${c.avg}:${c.error || ''}`;
}

function minis(full = false) {
  const cards = all('.node'),
    W = session.project.canvas.width,
    H = session.project.canvas.height;
  for (let j = 0; j < (full ? cards.length : Math.min(2, cards.length)); j++) {
    const el = cards[session.miniIndex++ % cards.length],
      n = node(el.dataset.node),
      c = session.cache.get(n?.id),
      pic = el.querySelector('canvas');
    if (!c || !pic) continue;
    el.classList.toggle('err', !!c.error);
    const sm = el.querySelector('small');
    const msText =
      (session.prof ? c.avg : c.ms).toFixed(1) +
      ' ms' +
      (session.prof ? ' · ' + round(c.avg * 6) + '%' : '');
    if (sm && sm.textContent !== msText) sm.textContent = msText;
    sm?.classList.toggle('warn', c.avg > 6);

    const prev = cardCache.get(pic);
    const sig = outputSignature(c, W, H);
    const unchanged =
      prev && prev.sig === sig && prev.ms === c.ms && prev.avg === c.avg;

    if (
      n.info &&
      (!prev || prev.ms !== c.ms || prev.avg !== c.avg || !prev.hadInfo)
    ) {
      const box = el.querySelector('.nodeInfo');
      const active = new Set([
        ...Object.keys(n.links || {}),
        ...session.project.timeline.tracks
          .filter((t) => t.nodeId === n.id)
          .map((t) => t.key),
      ]);
      if (box) infoRows(box, resolve(n, time()), active, label);
    }

    if (unchanged) {
      if (prev.hadInfo !== !!n.info) prev.hadInfo = !!n.info;
      continue;
    }

    const q = ctx(pic);
    if (!q || !q.canvas) continue;
    q.resetTransform?.();
    q.clearRect(0, 0, pic.width, pic.height);
    const v = c.I || c.G || c.P || c.F;
    if (c.S != null) scope(q, c.history || [c.S]);
    else if (v) {
      const z = Math.min(pic.width / W, pic.height / H);
      q.translate((pic.width - W * z) / 2, (pic.height - H * z) / 2);
      q.scale(z, z);
      if (v === c.G) {
        q.fillStyle = find(31)?.params.colorFondo || '#ffffff';
        q.fillRect(0, 0, W, H);
      }
      paint(q, v, W, H, true);
    }
    cardCache.set(pic, { sig, ms: c.ms, avg: c.avg, hadInfo: !!n.info });
  }
}

function scope(q, a) {
  if (!q || !q.canvas) return;
  const arr = Array.isArray(a) && a.length ? a : [0];
  const w = q.canvas.width,
    h = q.canvas.height,
    m = Math.min(-0.01, ...arr),
    M = Math.max(0.01, ...arr);
  q.clearRect(0, 0, w, h);
  q.beginPath();
  arr
    .slice(-180)
    .forEach((v, i) =>
      q.lineTo((i * w) / 180, h - 3 - ((v - m) / (M - m)) * (h - 6)),
    );
  q.strokeStyle = cssv('--fam-expr') || '#34d399';
  q.lineWidth = 2;
  q.stroke();
}

export { scope, minis };
