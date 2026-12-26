import { session } from '../session.js';
import { csv as csvBase } from '../exportacion.js';
import { find } from '../engine/graph.js';
import { esc } from '../ui/base.js';
import { R } from '../primitivas.js';
import { fonts } from '../engine/fonts.js';
import { hex } from '../color.js';

function download(data, ext, title = session.project.title) {
  let a = document.createElement('a');
  a.href = URL.createObjectURL(data instanceof Blob ? data : new Blob([data]));
  a.download =
    (title || 'Composición').normalize().replace(/[^\p{L}\d ._-]/gu, '-') +
    '.' +
    ext;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}

function csv(g = session.finalG) {
  return csvBase(g);
}

function svg(g = session.finalG, paths = false) {
  let { width: w, height: h } = session.project.canvas,
    bg = find(31)?.params.colorFondo,
    s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">`;
  if (bg && !session.transparent)
    s += `<rect width="100%" height="100%" fill="${esc(bg)}"/>`;
  if (paths)
    for (let c of session.cache.values())
      for (let p of c.P?.paths || [])
        s += `<path fill="none" stroke="#555" d="M${p.points.join(' ')}"/>`;
  for (let i = 0; i < g.count; i++)
    if (g.visible[i])
      s += `<text text-anchor="middle" dominant-baseline="central" transform="translate(${g.x[i]} ${g.y[i]}) rotate(${g.rot[i] / R}) scale(${g.scaleX[i]} ${g.scaleY[i]}) skewX(${Math.atan(g.skewX[i]) / R}) skewY(${Math.atan(g.skewY[i]) / R})" font-family="${esc(fonts[g.fontIdx[i]])}" font-weight="${g.weight[i]}" font-size="${g.size[i]}" opacity="${g.alpha[i]}" fill="${g.outline[i] ? 'none' : hex(g, i)}" stroke="${hex(g, i, 's')}" stroke-width="${g.strokeWidth[i]}">${esc(g.char(i))}</text>`;
  return s + '</svg>';
}

const exportFormats = [
  'PNG',
  'JPEG',
  'WebP',
  'SVG',
  'WebM',
  'MP4',
  'GIF',
  'CSV',
  'JSON',
];

export { download, exportFormats, csv, svg };
