import test from 'node:test';
import assert from 'node:assert';
import { validProject } from '../src/proyecto.js';
const idx = (n) => (n?.type === 'gen_text' ? 0 : n?.type === 'geo_spiral' ? 7 : -1);
const base = () => ({
  schemaVersion: 1,
  canvas: { width: 1080, height: 1080, fps: 30, loopDuration: 5 },
  graph: { nodes: [{ id: 'n1', type: 'gen_text', x: 0, y: 0 }], connections: [] },
  timeline: { tracks: [] },
  charOverrides: {},
  projection: { corners: [[0, 0], [1, 0], [1, 1], [0, 1]] },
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
