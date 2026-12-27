import test from 'node:test';
import assert from 'node:assert';
import {
  CURVAS,
  normalizarPista,
  normalizarTimeline,
  ponerClave,
  evaluarPista,
  leerLink,
  escribirLink,
  normalizarEnlaces,
  evaluarLink,
  evaluarParametros,
  valorBaseEn,
} from '../src/automatizacion.js';

const approx = (a, b, eps = 1e-6) =>
  assert.ok(Math.abs(a - b) <= eps, `${a} !== ${b}`);

test('evaluarPista interpola, mantiene extremos y respeta la curva', () => {
  const tr = {
    curve: 'Lineal',
    keys: [
      { t: 0, v: 0 },
      { t: 10, v: 100 },
    ],
  };
  assert.equal(evaluarPista(tr, -5), 0);
  assert.equal(evaluarPista(tr, 0), 0);
  approx(evaluarPista(tr, 5), 50);
  assert.equal(evaluarPista(tr, 10), 100);
  assert.equal(evaluarPista(tr, 50), 100);
  approx(evaluarPista({ ...tr, curve: 'Suave' }, 2.5), 15.625);
  approx(evaluarPista({ ...tr, curve: 'Acelerar' }, 5), 12.5);
});

test('evaluarPista sin datos devuelve el valor base', () => {
  assert.equal(evaluarPista(null, 3, 42), 42);
  assert.equal(evaluarPista({ keys: [] }, 3, 42), 42);
});

test('normalizarPista ordena, clampea, deduplica y valida la curva', () => {
  const tr = normalizarPista(
    {
      nodeId: 'n1',
      key: 'radio',
      curve: 'Inventada',
      keys: [
        { t: 12, v: 8 },
        { t: -3, v: 1 },
        { t: 4, v: 2 },
        { t: 4, v: 3 },
        { t: NaN, v: 9 },
      ],
    },
    10,
  );
  assert.equal(tr.curve, 'Lineal');
  assert.deepEqual(tr.keys, [
    { t: 0, v: 1 },
    { t: 4, v: 3 },
    { t: 10, v: 8 },
  ]);
  assert.equal(
    normalizarPista({ nodeId: 'n1', key: 'x', keys: [] }, 10).keys.length,
    0,
  );
  assert.equal(normalizarPista({ nodeId: '', key: 'x', keys: [] }, 10), null);
});

test('normalizarTimeline fusiona pistas duplicadas y descarta vacías', () => {
  const out = normalizarTimeline(
    {
      tracks: [
        { nodeId: 'n1', key: 'x', curve: 'Lineal', keys: [{ t: 5, v: 2 }] },
        {
          nodeId: 'n1',
          key: 'x',
          curve: 'Suave',
          keys: [
            { t: 1, v: 1 },
            { t: 5, v: 3 },
          ],
        },
        { nodeId: 'n2', key: 'y', keys: [] },
      ],
    },
    10,
  );
  assert.equal(out.tracks.length, 1);
  assert.equal(out.tracks[0].curve, 'Suave');
  assert.deepEqual(out.tracks[0].keys, [
    { t: 1, v: 1 },
    { t: 5, v: 3 },
  ]);
});

test('ponerClave reemplaza en el mismo tiempo y clampa el rango', () => {
  let keys = ponerClave([], 2, 10, 10);
  keys = ponerClave(keys, 8, 80, 10);
  keys = ponerClave(keys, 2, 20, 10);
  keys = ponerClave(keys, 99, 5, 10);
  assert.deepEqual(keys, [
    { t: 2, v: 20 },
    { t: 8, v: 80 },
    { t: 10, v: 5 },
  ]);
});

test('leerLink acepta formato legado y objeto con valores por defecto', () => {
  assert.deepEqual(leerLink('src1'), {
    source: 'src1',
    amount: 1,
    offset: 0,
    mode: 'sum',
    enabled: true,
  });
  assert.deepEqual(leerLink({ source: 'src1', amount: 2, mode: 'set' }), {
    source: 'src1',
    amount: 2,
    offset: 0,
    mode: 'set',
    enabled: true,
  });
  assert.equal(leerLink({}), null);
  assert.equal(leerLink(null), null);
  assert.deepEqual(escribirLink({ source: 's', enabled: false }), {
    source: 's',
    amount: 1,
    offset: 0,
    mode: 'sum',
    enabled: false,
  });
});

test('normalizarEnlaces conserva solo enlaces válidos', () => {
  const out = normalizarEnlaces({
    links: {
      a: 'src',
      b: { source: 's2', amount: 3, offset: -1, mode: 'set', enabled: false },
      c: { amount: 2 },
      d: 12,
    },
  });
  assert.deepEqual(Object.keys(out), ['a', 'b']);
  assert.equal(out.b.amount, 3);
  assert.equal(out.b.mode, 'set');
  assert.equal(out.b.enabled, false);
  assert.deepEqual(normalizarEnlaces(null), {});
});

test('evaluarLink suma, reemplaza y respeta enabled', () => {
  assert.equal(evaluarLink({ source: 's', amount: 2, offset: 3 }, 4, 10), 21);
  assert.equal(
    evaluarLink({ source: 's', amount: 2, offset: 3, mode: 'set' }, 4, 10),
    11,
  );
  assert.equal(
    evaluarLink({ source: 's', amount: 5, enabled: false }, 4, 10),
    10,
  );
  assert.equal(evaluarLink({ source: 's', amount: 2 }, NaN, 10), 10);
});

test('evaluarParametros aplica pista y luego enlace señal', () => {
  const nodo = { id: 'n1', params: { x: 10, y: 5, texto: 'hola' } },
    tracks = [
      {
        nodeId: 'n1',
        key: 'x',
        curve: 'Lineal',
        keys: [
          { t: 0, v: 0 },
          { t: 10, v: 20 },
        ],
      },
      { nodeId: 'n2', key: 'x', curve: 'Lineal', keys: [{ t: 0, v: 99 }] },
    ],
    links = {
      x: { source: 's1', amount: 2, offset: 3, mode: 'sum' },
      y: { source: 's1', amount: 0.5, offset: 1, mode: 'set' },
      texto: { source: 's1', amount: 1 },
    };
  const p = evaluarParametros({ ...nodo, links }, 5, tracks, () => 4);
  assert.equal(p.x, 21);
  assert.equal(p.y, 3);
  assert.equal(p.texto, 'hola');
  const off = evaluarParametros(
    { ...nodo, links: { x: { source: 's1', amount: 2, enabled: false } } },
    5,
    tracks,
    () => 4,
  );
  assert.equal(off.x, 10);
});

test('valorBaseEn usa la pista activa o el parámetro base', () => {
  const nodo = { id: 'n1', params: { x: 10 } },
    tracks = [
      {
        nodeId: 'n1',
        key: 'x',
        curve: 'Lineal',
        keys: [
          { t: 0, v: 0 },
          { t: 10, v: 20 },
        ],
      },
    ];
  assert.equal(valorBaseEn(nodo, 'x', 5, tracks), 10);
  assert.equal(valorBaseEn(nodo, 'x', 5, []), 10);
  assert.equal(valorBaseEn(nodo, 'y', 5, tracks), 0);
  assert.ok(CURVAS.includes('Rebote'));
});

test('evaluarParametros y valorBaseEn omiten pistas silenciadas (muted)', () => {
  const nodo = { id: 'n1', params: { x: 42, y: 7 } },
    tracks = [
      {
        nodeId: 'n1',
        key: 'x',
        muted: true,
        curve: 'Lineal',
        keys: [
          { t: 0, v: 0 },
          { t: 10, v: 100 },
        ],
      },
      {
        nodeId: 'n1',
        key: 'y',
        muted: false,
        curve: 'Lineal',
        keys: [
          { t: 0, v: 10 },
          { t: 10, v: 20 },
        ],
      },
    ];
  const out = evaluarParametros(nodo, 5, tracks);
  assert.equal(out.x, 42);
  approx(out.y, 15);
  assert.equal(valorBaseEn(nodo, 'x', 5, tracks), 42);
  approx(valorBaseEn(nodo, 'y', 5, tracks), 15);
});

test('normalizarPista y normalizarTimeline preservan tr.muted', () => {
  const tr = normalizarPista(
    {
      nodeId: 'n1',
      key: 'x',
      muted: true,
      keys: [{ t: 1, v: 5 }],
    },
    10,
  );
  assert.equal(tr.muted, true);
  const tl = normalizarTimeline(
    {
      tracks: [{ nodeId: 'n1', key: 'x', muted: true, keys: [{ t: 1, v: 5 }] }],
    },
    10,
  );
  assert.equal(tl.tracks[0].muted, true);
});
