import { hex } from './color.js';
import { R } from './primitivas.js';
export function csv(g) {
  let a = [
    'index,char,wordId,lineId,x,y,rotDeg,scaleX,scaleY,size,alpha,hexColor',
  ];
  for (let i = 0; i < g.count; i++)
    a.push(
      [
        i,
        '"' +
          g
            .char(i)
            .replaceAll('"', '""')
            .replace(/[\r\n]+/g, '\\n') +
          '"',
        g.wordIds[i],
        g.lineIds[i],
        g.x[i],
        g.y[i],
        g.rot[i] / R,
        g.scaleX[i],
        g.scaleY[i],
        g.size[i],
        g.alpha[i],
        hex(g, i),
      ].join(','),
    );
  return a.join('\r\n');
}
