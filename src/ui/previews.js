import { all, round, ctx } from './base.js';
import { session } from '../session.js';
import { node, resolve, time, find } from '../engine/graph.js';
import { infoRows } from '../components/node.js';
import { label } from '../grafos.js';
import { paint } from '../engine/layers.js';
import { cssv } from '../engine/fonts.js';

function minis(full = false) {
  let cards = all('.node'),
    W = session.project.canvas.width,
    H = session.project.canvas.height;
  for (let j = 0; j < (full ? cards.length : Math.min(2, cards.length)); j++) {
    let el = cards[session.miniIndex++ % cards.length],
      n = node(el.dataset.node),
      c = session.cache.get(n?.id),
      pic = el.querySelector('canvas');
    if (!c || !pic) continue;
    el.classList.toggle('err', !!c.error);
    let sm = el.querySelector('small');
    sm.textContent =
      (session.prof ? c.avg : c.ms).toFixed(1) +
      ' ms' +
      (session.prof ? ' · ' + round(c.avg * 6) + '%' : '');
    sm.classList.toggle('warn', c.avg > 6);
    let q = ctx(pic);
    q.resetTransform();
    q.clearRect(0, 0, pic.width, pic.height);
    if (n.info) {
      const box = el.querySelector('.nodeInfo');
      const active = new Set([
        ...Object.keys(n.links || {}),
        ...session.project.timeline.tracks
          .filter((t) => t.nodeId === n.id)
          .map((t) => t.key),
      ]);
      if (box) infoRows(box, resolve(n, time()), active, label);
    }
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
  }
}

function scope(q, a) {
  let w = q.canvas.width,
    h = q.canvas.height,
    m = Math.min(-0.01, ...a),
    M = Math.max(0.01, ...a);
  q.clearRect(0, 0, w, h);
  q.beginPath();
  a.slice(-180).forEach((v, i) =>
    q.lineTo((i * w) / 180, h - 3 - ((v - m) / (M - m)) * (h - 6)),
  );
  q.strokeStyle = cssv('--fam-expr');
  q.lineWidth = 2;
  q.stroke();
}

export { scope, minis };
