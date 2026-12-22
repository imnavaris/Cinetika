import test from 'node:test';
import assert from 'node:assert';
import { hex } from '../src/color.js';
test('hex round-trip', () => {
  assert.equal(hex({ r: [255], g: [0], b: [0] }, 0), '#ff0000');
  assert.equal(hex({ r: [0], g: [255], b: [0] }, 0), '#00ff00');
  assert.equal(hex({ r: [0], g: [0], b: [0] }, 0), '#000000');
  assert.equal(hex({ r: [18], g: [52], b: [222] }, 0), '#1234de');
  assert.equal(hex({ sr: [1], sg: [2], sb: [3] }, 0, 's'), '#010203');
});
test('hex clampa y redondea canales', () => {
  assert.equal(hex({ r: [128.4], g: [64.2], b: [32.1] }, 0), '#804020');
  assert.equal(hex({ r: [256], g: [0], b: [0] }, 0), '#ff0000');
  assert.equal(hex({ r: [-5], g: [0], b: [0] }, 0), '#000000');
});
test('hex NaN → #000000', () => {
  assert.equal(hex({ r: [NaN], g: [undefined], b: [NaN] }, 0), '#000000');
});
