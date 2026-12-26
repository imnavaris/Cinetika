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
  geometry,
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
test('spline subdivisones 0 no lanza', () => {
  const pts = spline(
    [
      [0, 0],
      [1, 1],
    ],
    { cerrada: false, suavizado: 0.5, tensión: 0.5, subdivisiones: 0 },
    100,
    100,
  );
  assert.deepEqual(pts, []);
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
  assert.equal(f.sampleBilinear(0.5, 0.5), 1.5);
  assert.equal(f.sampleBilinear(1.5, 0.5), 2);
  assert.equal(f.sampleBilinear(-1, 0.5), 1);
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
test('ease ramas restantes', () => {
  assert.equal(ease(0, 'Desacelerar'), 0);
  assert.equal(ease(1, 'Desacelerar'), 1);
  assert.equal(ease(0.5, 'Desacelerar'), 1 - 0.5 ** 3);
  assert.equal(ease(0, 'Elástica'), 0);
  assert.equal(ease(1, 'Elástica'), 1);
  assert.ok(Math.abs(ease(0.5, 'Elástica') - 1) < 0.1);
  assert.equal(ease(0, 'Rebote'), 0);
  assert.equal(ease(1, 'Rebote'), 1);
  assert.ok(ease(0.5, 'Rebote') > 0);
});
const baseGeom = {
  primitiva: 'Círculo',
  radio: 300,
  lados: 6,
  paramA: 3,
  paramB: 4,
  resolución: 64,
};
test('geometry círculo: puntos finitos y count', () => {
  const path = geometry(0, baseGeom, 500, 500);
  assert.ok(path.length > 0);
  const pts = path.paths[0].points;
  assert.equal(pts.length, (baseGeom.resolución + 2) * 2);
  for (let i = 0; i < pts.length; i++) assert.ok(Number.isFinite(pts[i]));
  assert.ok(Math.abs(pts[0] - 550) < 1e-6);
  assert.ok(Math.abs(pts[1] - 250) < 1e-6);
});
test('geometry todas las primitivas generan puntos finitos', () => {
  for (const primitiva of [
    'Círculo',
    'Polígono',
    'Estrella',
    'Lissajous',
    'Superelipse',
    'Infinito',
    'Ave',
    'Pez',
    'Mariposa',
    'Gato',
    'Serpiente',
  ])
    for (const p of [
      { ...baseGeom, primitiva },
      { ...baseGeom, primitiva, lados: 5, paramA: 5, paramB: 2 },
    ]) {
      const path = geometry(0, p, 500, 500);
      assert.ok(path.length > 0, primitiva);
      for (const q of path.paths[0].points)
        assert.ok(Number.isFinite(q), primitiva);
    }
});
test('geometry espirales (id 7)', () => {
  for (const tipo of [
    'Arquímedes',
    'Logarítmica',
    'Áurea',
    'Doble S',
    'Cadena de volutas',
    'Clotoide',
  ])
    for (const sentido of ['horario', 'antihorario', 'alternado']) {
      const path = geometry(
        7,
        {
          tipo,
          vueltas: 3,
          radioInicio: 15,
          radioFin: 450,
          sentido,
          segmentosCadena: 3,
        },
        500,
        500,
      );
      assert.ok(path.length > 0, tipo + '/' + sentido);
      for (const q of path.paths[0].points) assert.ok(Number.isFinite(q));
    }
});
test('geometry spline con rama (id 6)', () => {
  const path = geometry(
    6,
    {
      puntosControl: [
        [0, 0.1],
        [0.5, 0.5],
        [1, 0.2],
      ],
      rama: [
        [0.5, 0.5],
        [0.9, 0.9],
      ],
      cerrada: false,
      suavizado: 0.8,
      tensión: 0.5,
      subdivisiones: 32,
    },
    500,
    500,
  );
  assert.equal(path.paths.length, 2);
  assert.ok(path.paths[0].totalLen > 0);
  assert.ok(path.paths[1].totalLen > 0);
});
test('PathSet.sampleAt extremos, clamp y tangente', () => {
  const ps = new PathSet().add([
    [0, 0],
    [10, 0],
    [10, 10],
  ]);
  const a = ps.sampleAt(0, 0),
    b = ps.sampleAt(0, ps.paths[0].totalLen),
    out = ps.sampleAt(0, -5),
    mid = ps.sampleAt(0, 10);
  assert.equal(a.x, 0);
  assert.equal(a.y, 0);
  assert.equal(b.x, 10);
  assert.equal(b.y, 10);
  assert.equal(out.x, 0);
  assert.equal(out.y, 0);
  assert.equal(mid.x, 10);
  assert.ok(Math.abs(Math.hypot(mid.tx, mid.ty) - 1) < 1e-6);
  assert.ok(Number.isFinite(a.curvature));
});
test('contours isolíneas: varios niveles', () => {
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
      modo: 'Isolíneas',
      niveles: 3,
      umbral: 0.5,
      simplificación: 2,
      iteracionesSuavizado: 1,
      longitudMínima: 10,
    },
    200,
    200,
  );
  assert.ok(res.paths.length >= 2);
  for (const p of res.paths) assert.ok(p.totalLen >= 10);
});
test('contours campo no cuadrado cubre toda la altura', () => {
  const f = new Field2D(64, 32);
  for (let y = 0; y < 32; y++)
    for (let x = 0; x < 64; x++) {
      const dx = (x - 32) / 32,
        dy = (y - 16) / 16;
      f.data[y * 64 + x] = 1 - (dx * dx + dy * dy);
    }
  const res = contours(
    f,
    {
      modo: 'Borde exterior',
      umbral: 0.5,
      simplificación: 2,
      iteracionesSuavizado: 1,
      longitudMínima: 10,
    },
    400,
    200,
  );
  assert.ok(res.paths.length >= 1);
  let maxY = 0;
  for (const p of res.paths)
    for (let i = 1; i < p.points.length; i += 2)
      maxY = Math.max(maxY, p.points[i]);
  assert.ok(maxY > 150, 'maxY = ' + maxY);
});

import { svgPath } from '../src/geometria.js';
test('svgPath rectángulo', () => {
  const ps = svgPath('M0 0 L1 0 L1 1 L0 1 Z', 100, 100);
  assert.equal(ps.paths.length, 1);
  assert.equal(ps.paths[0].closed, true);
  assert.equal(ps.paths[0].totalLen, 400);
});
test('svgPath relativo y múltiple', () => {
  const ps = svgPath('M10 10 l20 0 l0 20 m30 -30 l10 10', 1, 1);
  assert.equal(ps.paths.length, 2);
});
test('svgPath curvas C y Q', () => {
  const ps = svgPath('M0 0 C10 20 30 20 40 0 Q50 20 60 0', 1, 1);
  assert.equal(ps.paths.length, 1);
  assert.ok(ps.paths[0].totalLen > 0);
});
test('geometry con primitiva SVG', () => {
  const ps = geometry(
    5,
    { primitiva: 'SVG', trazoD: 'M0 0 L100 0 L100 100 Z' },
    200,
    200,
  );
  assert.ok(ps.length > 0);
});

test('svgPath conserva coordenadas implicitas', () => {
  const ps = svgPath('M0 0 .1 .1 L.2 .2 .3 .3', 100, 100);
  const points = ps.paths[0].points;
  assert.equal(points.length, 8);
  assert.ok(Math.abs(points[2] - 10) < 1e-6);
  assert.ok(Math.abs(points[4] - 20) < 1e-6);
  assert.ok(Math.abs(points[6] - 30) < 1e-6);
});

test('svgPath muestrea curvas en vez de puntos de control', () => {
  const ps = svgPath('M0 0 C0 1 1 1 1 0', 1, 1);
  const points = ps.paths[0].points;
  assert.ok(points.length > 8);
  const maxY = Math.max(
    ...Array.from({ length: points.length / 2 }, (_, i) => points[i * 2 + 1]),
  );
  assert.ok(maxY < 0.9);
});

test('svgPath soporta arcos elípticos', () => {
  const ps = svgPath('M0 0 A.5 .5 0 0 1 1 0', 1, 1);
  assert.ok(ps.paths.length > 0);
  assert.ok(ps.length > 0);
});

test('contours no cierra caminos abiertos', () => {
  const f = new Field2D(8, 8);
  for (let y = 0; y < 8; y++)
    for (let x = 0; x < 8; x++) f.data[y * 8 + x] = x < 4 ? 1 : 0;
  const res = contours(
    f,
    {
      modo: 'Todos',
      umbral: 0.5,
      simplificación: 0,
      iteracionesSuavizado: 0,
      longitudMínima: 0,
    },
    80,
    80,
  );
  assert.ok(res.paths.length > 0);
  assert.ok(res.paths.every((p) => !p.closed));
});

test('Field2D distance no reutiliza SDF tras mutar data', () => {
  const f = new Field2D(2, 2);
  f.data.fill(0);
  const before = f.distance(0.5);
  f.data.fill(1);
  const after = f.distance(0.5);
  assert.notDeepEqual(after, before);
  assert.ok(after.every((v) => v < 0));
});

test('PathSet add devuelve la propia instancia incluso con.paths vacíos', () => {
  const p = new PathSet();
  assert.equal(p.add([[0, 0]]), p);
});
