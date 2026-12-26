import test from 'node:test';
import assert from 'node:assert';
import { csv } from '../src/exportacion.js';
const g = {
  count: 2,
  charCodes: [65, 34],
  wordIds: [0, 1],
  lineIds: [0, 0],
  x: [1, 2],
  y: [3, 4],
  rot: [0, Math.PI],
  scaleX: [1, 1],
  scaleY: [1, 1],
  size: [10, 10],
  alpha: [1, 1],
  r: [255, 0],
  g: [0, 255],
  b: [0, 0],
  char(i) {
    return String.fromCodePoint(this.charCodes[i]);
  },
};
test('csv header', () => {
  assert.equal(
    csv(g).split('\r\n')[0],
    'index,char,wordId,lineId,x,y,rotDeg,scaleX,scaleY,size,alpha,hexColor',
  );
});
test('csv filas', () => {
  const lines = csv(g).split('\r\n');
  assert.equal(lines.length, 3);
  assert.equal(lines[1], '0,"A",0,0,1,3,0,1,1,10,1,#ff0000');
});
test('csv quoting', () => {
  const lines = csv(g).split('\r\n');
  assert.equal(lines[2], '1,"""",1,0,2,4,180,1,1,10,1,#00ff00');
});
test('csv count=0 solo header', () => {
  assert.equal(csv({ ...g, count: 0 }), csv(g).split('\r\n')[0]);
});

test('csv conserva saltos de línea dentro del campo', () => {
  const newline = {
    ...g,
    count: 1,
    charCodes: [10],
    char(i) {
      return String.fromCodePoint(this.charCodes[i]);
    },
  };
  const row = csv(newline).split('\r\n')[1];
  assert.equal(row, '0,"\n",0,0,1,3,0,1,1,10,1,#ff0000');
});
