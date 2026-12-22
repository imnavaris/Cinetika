import test from 'node:test';
import assert from 'node:assert';
import { clamp, lerp, mod, T, R, bayer } from '../src/primitivas.js';
test('clamp bounds', () => {
  assert.equal(clamp(5, 0, 1), 1);
  assert.equal(clamp(-5, 0, 1), 0);
  assert.equal(clamp(0.5), 0.5);
});
test('lerp', () => {
  assert.equal(lerp(0, 10, 0.5), 5);
  assert.equal(lerp(0, 10, 0), 0);
  assert.equal(lerp(0, 10, 1), 10);
});
test('mod negative', () => {
  assert.equal(mod(-1, 3), 2);
  assert.equal(mod(7, 3), 1);
});
test('T and R', () => {
  assert.equal(T, 2 * Math.PI);
  assert.equal(R, Math.PI / 180);
});
test('bayer', () => {
  assert.equal(bayer.length, 16);
  assert.equal(bayer[0], 0);
  assert.equal(bayer[1], 8);
});
