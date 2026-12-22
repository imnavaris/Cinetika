import test from 'node:test';
import assert from 'node:assert';
import { rng, hash, noise, fbm } from '../src/ruido.js';
test('rng deterministic by seed', () => {
  const a = rng(42),
    b = rng(42);
  assert.equal(a(), b());
  assert.equal(a(), b());
  assert.notEqual(rng(42)(), rng(43)());
});
test('rng range 0..1', () => {
  for (let i = 0; i < 1000; i++) {
    const v = rng(i)();
    assert.ok(v >= 0 && v < 1);
  }
});
test('hash deterministic and in range', () => {
  assert.equal(hash(7), hash(7));
  for (let i = 0; i < 100; i++) {
    const v = hash(i);
    assert.ok(v >= 0 && v < 1);
  }
});
test('noise deterministic and finite', () => {
  assert.equal(noise(1, 2), noise(1, 2));
  assert.ok(Number.isFinite(noise(1, 2, 3)));
});
test('fbm octaves', () => {
  assert.equal(fbm(1, 2), fbm(1, 2, 3));
  assert.notEqual(fbm(1, 2, 1), fbm(1, 2, 3));
  assert.equal(fbm(1, 2, 0), fbm(1, 2, 1));
  assert.equal(fbm(1, 2, 99), fbm(1, 2, 8));
});
