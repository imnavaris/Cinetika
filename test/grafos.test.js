import test from 'node:test';
import assert from 'node:assert';
import {
  types,
  names,
  ports,
  schemas,
  registry,
  portNames,
  def,
  idx,
  portId,
  inputIndex,
  outType,
  fits,
  ordenar,
  defaults,
  range,
  label,
  fam,
  colors,
} from '../src/grafos.js';
test('registry 36/36/36', () => {
  assert.equal(registry.length, 36);
  assert.equal(names.length, 36);
  assert.equal(types.length, 36);
  assert.equal(ports.length, 36);
  assert.equal(schemas.length, 36);
});
test('portId sufijo B en duplicados', () => {
  assert.equal(portId('G', 0), 'glyphs');
  assert.equal(portId('GG', 1), 'glyphsB');
  assert.equal(portId('GFG', 2), 'glyphsB');
  assert.equal(portId('GS', 0), 'glyphs');
  assert.equal(portId('GS', 1), 'signal');
});
test('fits matrix', () => {
  assert.ok(fits('G', 'G'));
  assert.ok(fits('G', 'A'));
  assert.ok(fits('I', 'A'));
  assert.ok(!fits('P', 'A'));
  assert.ok(!fits('G', 'F'));
  assert.ok(fits('S', 'S'));
});
test('ordenar topologico', () => {
  const nodes = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
  const edges = [
    { fromNode: 'a', toNode: 'b' },
    { fromNode: 'b', toNode: 'c' },
  ];
  assert.deepEqual(
    ordenar(nodes, edges).map((n) => n.id),
    ['a', 'b', 'c'],
  );
});
test('ordenar rechaza ciclo', () => {
  const nodes = [{ id: 'a' }, { id: 'b' }];
  const edges = [
    { fromNode: 'a', toNode: 'b' },
    { fromNode: 'b', toNode: 'a' },
  ];
  assert.equal(ordenar(nodes, edges), null);
});
test('ordenar considera links', () => {
  const nodes = [{ id: 'a', links: { x: 'b' } }, { id: 'b' }];
  const edges = [{ fromNode: 'a', toNode: 'b' }];
  assert.equal(ordenar(nodes, edges), null);
});
test('defaults/range/label', () => {
  assert.equal(defaults(0).texto, 'Texto');
  assert.equal(defaults(0).copias, 1);
  assert.deepEqual(range('tamaño', 0), [4, 400, 1, 'px']);
  assert.equal(label('texto'), 'Texto');
  assert.equal(label('zzz'), 'Zzz');
});
test('idx/def/portNames', () => {
  assert.equal(idx({ type: 'gen_text' }), 0);
  assert.equal(def({ type: 'gen_text' }).name, 'Texto');
  assert.equal(portNames.G, 'glyphs');
  assert.equal(inputIndex({ type: 'mod_transform' }, { toPort: 'glyphs' }), 0);
  assert.equal(outType({ type: 'gen_text' }, { fromPort: 'glyphs' }), 'G');
});
test('colors/fam', () => {
  assert.equal(colors.length, 6);
  assert.equal(colors[0], 'var(--fam-gen)');
  assert.deepEqual(fam, ['GEN', 'GEO', 'MOD', 'COMP', 'EXPR', 'OUT']);
});
test('zip types/names/ports/schemas alineados', () => {
  for (let i = 0; i < 36; i++) {
    assert.ok(types[i] && names[i] && ports[i] && schemas[i], 'índice ' + i);
    for (let [a, b] of [ports[i].split(':')]) {
      for (let ch of (a || '') + (b || '')) assert.ok(portNames[ch], ports[i]);
    }
  }
});
test('range fallbacks por regex', () => {
  assert.deepEqual(range('umbral', 0), [0, 1, 0.01]);
  assert.deepEqual(range('Rot', 0), [-360, 360, 1, '°']);
});
test('label vacía no lanza', () => {
  assert.equal(label(''), '');
});

test('portId genera identificadores únicos para cualquier repetición', () => {
  assert.deepEqual(
    [0, 1, 2, 3].map((i) => portId('GGGG', i)),
    ['glyphs', 'glyphsB', 'glyphsC', 'glyphsD'],
  );
});

test('inputIndex prioriza el índice numérico de la conexión', () => {
  const n = { type: 'mod_transform' };
  assert.equal(inputIndex(n, { toIndex: 0, toPort: 'obsoleto' }), 0);
});

test('outType prioriza el índice numérico de la conexión', () => {
  const n = { type: 'gen_image' };
  assert.equal(outType(n, { fromIndex: 1, fromPort: 'obsoleto' }), 'I');
});
