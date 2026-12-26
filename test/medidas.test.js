import assert from 'node:assert';
import { test } from 'node:test';
import { safeMeasure } from '../src/medidas.js';

const context = (width, space = width) => ({
  measureText: (c) => ({ width: c === ' ' ? space : width }),
});

test('safeMeasure conserva una medida tipográfica válida', () => {
  assert.equal(safeMeasure(context(10, 4), 'A', 18), 10);
});

test('safeMeasure rechaza la medida constante de Obscura', () => {
  assert.equal(safeMeasure(context(300, 300), 'A', 18), 18 * 0.6);
});

test('safeMeasure rechaza medidas no finitas o fuera de rango', () => {
  assert.equal(safeMeasure(context(Number.NaN, 4), 'A', 18), 18 * 0.6);
  assert.equal(safeMeasure(context(100, 4), 'A', 18), 18 * 0.6);
});
