import test from 'node:test';
import assert from 'node:assert';
import {
  spline,
  simplify,
  PathSet,
  Field2D,
  contours,
  wave,
  ease,
} from '../src/geometria.js';
test('spline abierta', () => {
  const pts = spline(
    [
      [0, 0],
      [1, 1],
    ],
    { cerrada: false, suavizado: 0.5, tensión: 0.5, subdivisiones: 8 },
    100,
    100,
  );
  assert.equal(pts.length, 9);
  assert.deepEqual(pts[0], [0, 0]);
  assert.deepEqual(pts.at(-1), [100, 100]);
});
test('spline cerrada', () => {
  const pts = spline(
    [
      [0, 0],
      [1, 1],
    ],
    { cerrada: true, suavizado: 0.5, tensión: 0.5, subdivisiones: 8 },
    100,
    100,
  );
  assert.equal(pts.length, 9);
  assert.ok(pts.every((p) => p.every(Number.isFinite)));
});
test('simplify colineal', () => {
  assert.deepEqual(
    simplify(
      [
        [0, 0],
        [10, 0],
        [20, 0],
      ],
      1,
    ),
    [
      [0, 0],
      [20, 0],
    ],
  );
});
test('simplify conserva desvio', () => {
  assert.deepEqual(
    simplify(
      [
        [0, 0],
        [5, 5],
        [10, 0],
      ],
      1,
    ),
    [
      [0, 0],
      [5, 5],
      [10, 0],
    ],
  );
});
test('PathSet longitud abierta vs cerrada', () => {
  assert.equal(
    new PathSet().add([
      [0, 0],
      [10, 0],
    ]).length,
    10,
  );
  assert.equal(
    new PathSet().add(
      [
        [0, 0],
        [10, 0],
      ],
      true,
    ).length,
    20,
  );
});
test('PathSet ignora <2 puntos', () => {
  const p = new PathSet();
  p.add([[0, 0]]);
  assert.equal(p.length, 0);
});
test('Field2D sampleBilinear', () => {
  const f = new Field2D(2, 2);
  f.data[0] = 0;
  f.data[1] = 1;
  f.data[2] = 2;
  f.data[3] = 3;
  assert.equal(f.sampleBilinear(0, 0), 0);
  assert.equal(f.sampleBilinear(1, 1), 3);
});
test('Field2D distance signo', () => {
  const f = new Field2D(8, 8);
  for (let y = 2; y < 6; y++) for (let x = 2; x < 6; x++) f.data[y * 8 + x] = 1;
  const sdf = f.distance(0.5);
  assert.ok(sdf[4 * 8 + 4] < 0);
  assert.ok(sdf[0] > 0);
  assert.equal(f.distance(0.5), sdf);
});
test('contours circulo dentro de bounds', () => {
  const f = new Field2D(64, 64);
  for (let y = 0; y < 64; y++)
    for (let x = 0; x < 64; x++) {
      const dx = (x - 32) / 32,
        dy = (y - 32) / 32;
      f.data[y * 64 + x] = 1 - (dx * dx + dy * dy);
    }
  const res = contours(
    f,
    {
      modo: 'Borde exterior',
      umbral: 0.5,
      simplificación: 2,
      iteracionesSuavizado: 2,
      longitudMínima: 40,
    },
    200,
    200,
  );
  assert.ok(res.paths.length >= 1);
  for (const p of res.paths)
    for (let i = 0; i < p.points.length; i += 2) {
      assert.ok(p.points[i] >= -1 && p.points[i] <= 201);
      assert.ok(p.points[i + 1] >= -1 && p.points[i + 1] <= 201);
    }
});
test('wave valores', () => {
  assert.equal(wave(0, 'Seno'), 0);
  assert.equal(wave(0, 'Coseno'), 1);
  assert.equal(wave(0, 'Triángulo'), -1);
  assert.equal(wave(0, 'Sierra'), -1);
  assert.equal(wave(0, 'Pulso'), 1);
  assert.equal(wave(0, 'Cuadrada'), 1);
  assert.ok(Number.isFinite(wave(0, 'Ruido suave')));
});
test('ease valores', () => {
  assert.equal(ease(0.5, 'Suave'), 0.5);
  assert.equal(ease(0, 'Acelerar'), 0);
  assert.equal(ease(1, 'Acelerar'), 1);
  assert.equal(ease(0.5, 'Lineal'), 0.5);
  assert.equal(ease(1, 'Escalón'), 1);
  assert.equal(ease(0.5, 'Escalón'), 0);
});
