import test from 'node:test';
import assert from 'node:assert/strict';
import { drawReferenceGrid } from '../src/ui/reference-grid.js';

function spy() {
  const segs = [];
  const texts = [];
  return {
    segs,
    texts,
    globalAlpha: 1,
    save() {},
    restore() {},
    beginPath() {},
    stroke() {},
    moveTo(x, y) {
      this._x = x;
      this._y = y;
    },
    lineTo(x, y) {
      segs.push([this._x, this._y, x, y, this.globalAlpha]);
    },
    fillText(t) {
      texts.push(t);
    },
  };
}

test('retícula de referencia traza líneas espaciadas sin tocar la imagen', () => {
  const q = spy();
  drawReferenceGrid(q, 1080, 1350, 64, 0.5, '#ff977e');
  const vertical = q.segs.filter(([x1, y1, x2, y2]) => x1 === x2 && y1 === 0);
  const horizontal = q.segs.filter(([x1, y1, x2, y2]) => y1 === y2 && x1 === 0);
  assert.equal(vertical.length, Math.floor(1080 / 64) + 1);
  assert.equal(horizontal.length, Math.floor(1350 / 64) + 1);
  assert.equal(vertical[0][4], 0.5);
  assert.equal(vertical[1][4], 0.2);
  assert.equal(vertical[4][0], 256);
  assert.match(q.texts.at(-1), /RETÍCULA 64 px/);
  assert.doesNotMatch(q.font, /monospace/i);
  assert.match(q.font, /Archivo/);
});
