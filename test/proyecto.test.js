import test from 'node:test';
import assert from 'node:assert';
import { validProject } from '../src/proyecto.js';
const idx = (n) =>
  n?.type === 'gen_text' ? 0 : n?.type === 'geo_spiral' ? 7 : -1;
const base = () => ({
  schemaVersion: 1,
  canvas: { width: 1080, height: 1080, fps: 30, loopDuration: 5 },
  graph: {
    nodes: [{ id: 'n1', type: 'gen_text', x: 0, y: 0 }],
    connections: [],
  },
  timeline: { tracks: [] },
  charOverrides: {},
  projection: {
    corners: [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ],
  },
});
test('validProject acepta proyecto base', () => {
  assert.ok(validProject(base(), idx));
});
test('validProject rechaza canvas inválido', () => {
  let p = base();
  p.canvas.width = 0;
  assert.ok(!validProject(p));
});
test('validProject rechaza id con inyección', () => {
  let p = base();
  p.graph.nodes[0].id = 'n1"><script>';
  assert.ok(!validProject(p));
});
test('validProject rechaza colorBorde inválido', () => {
  let p = base();
  p.graph.nodes[0].params = { colorBorde: 'red;onerror=1' };
  assert.ok(!validProject(p));
});
test('validProject acepta colorBorde hex', () => {
  let p = base();
  p.graph.nodes[0].params = { colorBorde: '#A1B2C3' };
  assert.ok(validProject(p, idx));
});
test('validProject rechaza conexión a nodo inexistente', () => {
  let p = base();
  p.graph.connections.push({ fromNode: 'n1', toNode: 'fantasma' });
  assert.ok(!validProject(p, idx));
});
test('validProject usa idx para tipos', () => {
  let p = base();
  p.graph.nodes[0].type = 'noexiste';
  assert.ok(!validProject(p, () => -1));
});

test('validProject acepta por defecto un proyecto válido', () => {
  assert.ok(validProject(base()));
});

test('validProject rechaza nodos nulos sin lanzar', () => {
  const p = base();
  p.graph.nodes = [null];
  assert.equal(validProject(p), false);
});

test('validProject rechaza IDs duplicados', () => {
  const p = base();
  p.graph.nodes.push({ ...p.graph.nodes[0] });
  assert.equal(validProject(p, idx), false);
});

test('validProject rechaza ciclos', async () => {
  const { types } = await import('../src/grafos.js');
  const realIdx = (n) => types.indexOf(n?.type);
  const p = base();
  p.graph.nodes = [
    { id: 'a', type: 'geo_text_on_path', x: 0, y: 0 },
    { id: 'b', type: 'mod_transform', x: 1, y: 1 },
  ];
  p.graph.connections = [
    { fromNode: 'a', toNode: 'b', fromPort: 'glyphs', toPort: 'glyphs' },
    { fromNode: 'b', toNode: 'a', fromPort: 'glyphs', toPort: 'glyphs' },
  ];
  assert.equal(validProject(p, realIdx), false);
});

test('validProject rechaza conexiones de tipos incompatibles', async () => {
  const { types } = await import('../src/grafos.js');
  const realIdx = (n) => types.indexOf(n?.type);
  const p = base();
  p.graph.nodes = [
    { id: 'a', type: 'geo_freehand', x: 0, y: 0 },
    { id: 'b', type: 'mod_transform', x: 1, y: 1 },
  ];
  p.graph.connections = [
    { fromNode: 'a', toNode: 'b', fromPort: 'path', toPort: 'glyphs' },
  ];
  assert.equal(validProject(p, realIdx), false);
});

test('validProject acepta varias entradas con índices numéricos', async () => {
  const { types } = await import('../src/grafos.js');
  const p = base();
  p.graph.nodes = [
    { id: 'a', type: 'gen_text', x: 0, y: 0 },
    { id: 'b', type: 'gen_text', x: 0, y: 1 },
    { id: 'c', type: 'mod_transform', x: 1, y: 0 },
  ];
  p.graph.connections = ['a', 'b'].map((fromNode) => ({
    fromNode,
    fromPort: 'glyphs',
    fromIndex: 0,
    toNode: 'c',
    toPort: 'glyphs',
    toIndex: 0,
  }));
  assert.ok(validProject(p, (n) => types.indexOf(n?.type)));
});

test('validProject rechaza un índice de entrada fuera de rango', async () => {
  const { types } = await import('../src/grafos.js');
  const p = base();
  p.graph.nodes.push({ id: 'n2', type: 'mod_transform', x: 1, y: 1 });
  p.graph.connections.push({
    fromNode: 'n1',
    fromPort: 'glyphs',
    fromIndex: 0,
    toNode: 'n2',
    toPort: 'glyphs',
    toIndex: 4,
  });
  assert.equal(
    validProject(p, (n) => types.indexOf(n?.type)),
    false,
  );
});

test('validProject acepta enlaces de parámetro en formato legado y objeto', () => {
  const p = base();
  p.graph.nodes.push({ id: 'n2', type: 'geo_spiral', x: 1, y: 0 });
  p.graph.nodes[0].links = {
    rotación: 'n2',
    escala: { source: 'n2', amount: 2, offset: 1, mode: 'set', enabled: true },
  };
  assert.ok(validProject(p, idx));
});

test('validProject rechaza enlaces de parámetro inválidos o con origen inexistente', () => {
  const p = base();
  p.graph.nodes[0].links = { rotación: { source: 'n1', amount: 1 } };
  assert.equal(validProject(p, idx), false);
  p.graph.nodes[0].links = { rotación: { source: 'n1', amount: NaN } };
  assert.equal(validProject(p, idx), false);
  p.graph.nodes[0].links = { rotación: { source: 'n1', mode: 'otro' } };
  assert.equal(validProject(p, idx), false);
  p.graph.nodes[0].links = { rotación: { amount: 1 } };
  assert.equal(validProject(p, idx), false);
  p.graph.nodes[0].links = { rotación: 12 };
  assert.equal(validProject(p, idx), false);
});

test('validProject rechaza un ciclo formado por enlaces de parámetro', () => {
  const p = base();
  p.graph.nodes.push({ id: 'n2', type: 'geo_spiral', x: 1, y: 0 });
  p.graph.nodes[0].links = { rotación: 'n2' };
  p.graph.nodes[1].links = { rotación: 'n1' };
  assert.equal(validProject(p, idx), false);
});
