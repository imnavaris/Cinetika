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

const fmtCoord = (n) => {
  const v = Number(n);
  return Number.isFinite(v) ? Number(v.toFixed(2)) : 0;
};

function svg(g = session.finalG, paths = false) {
  let { width: w, height: h } = session.project.canvas,
    paperNode = find(31),
    pp = paperNode?.params,
    defs = '',
    bgRect = '';
  if (pp && !session.transparent) {
    if (pp.gradiente === 'Lineal') {
      const c1 = esc(pp.colorFondo || '#ffffff'),
        c2 = esc(pp.colorSecundario || pp.colorFondo || '#999999');
      defs = `<defs><linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs>`;
      bgRect = `<rect width="100%" height="100%" fill="url(#bgGrad)"/>`;
    } else if (pp.gradiente === 'Radial') {
      const c1 = esc(pp.colorFondo || '#ffffff'),
        c2 = esc(pp.colorSecundario || pp.colorFondo || '#999999');
      defs = `<defs><radialGradient id="bgGrad" cx="50%" cy="50%" r="70%"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></radialGradient></defs>`;
      bgRect = `<rect width="100%" height="100%" fill="url(#bgGrad)"/>`;
    } else if (pp.colorFondo) {
      bgRect = `<rect width="100%" height="100%" fill="${esc(pp.colorFondo)}"/>`;
    }
  }
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${defs}${bgRect}`;
  if (paths)
    for (let c of session.cache.values())
      for (let p of c.P?.paths || []) {
        if (!p.points || p.points.length < 4) continue;
        const cmd = [`M ${fmtCoord(p.points[0])} ${fmtCoord(p.points[1])}`];
        for (let i = 2; i < p.points.length; i += 2)
          cmd.push(`L ${fmtCoord(p.points[i])} ${fmtCoord(p.points[i + 1])}`);
        if (p.closed) cmd.push('Z');
        s += `<path fill="none" stroke="#555" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" d="${cmd.join(' ')}"/>`;
      }
  if (g)
    for (let i = 0; i < g.count; i++)
      if (g.visible[i])
        s += `<text text-anchor="middle" dominant-baseline="central" stroke-linejoin="round" stroke-linecap="round" transform="translate(${fmtCoord(g.x[i])} ${fmtCoord(g.y[i])}) rotate(${fmtCoord(g.rot[i] / R)}) scale(${fmtCoord(g.scaleX[i])} ${fmtCoord(g.scaleY[i])}) skewX(${fmtCoord(Math.atan(g.skewX[i]) / R)}) skewY(${fmtCoord(Math.atan(g.skewY[i]) / R)})" font-family="${esc(fonts[g.fontIdx[i]])}" font-weight="${g.weight[i]}" font-size="${g.size[i]}" opacity="${g.alpha[i]}" fill="${g.outline[i] ? 'none' : hex(g, i)}" stroke="${hex(g, i, 's')}" stroke-width="${g.strokeWidth[i]}">${esc(g.char(i))}</text>`;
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
