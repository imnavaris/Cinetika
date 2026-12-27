import test from 'node:test';
import assert from 'node:assert/strict';
import { beginFrame, previousSignal } from '../src/engine/memory.js';
import { bezierAt } from '../src/engine/bezier.js';
import {
  evaluarPista,
  normalizarPista,
  leerLink,
} from '../src/automatizacion.js';
import {
  types,
  inputsOf,
  outputsOf,
  ordenar,
  schemas,
  portId,
  inputIndex,
  outIndex,
  range,
  defaults,
} from '../src/grafos.js';
import { describeParameter } from '../src/ui/parameter-guide.js';
import { validProject } from '../src/proyecto.js';
import { portY, cardWidth, cardHeight } from '../src/components/node.js';
import { nodePresets, presetsFor } from '../src/editor/presets.js';
import { compile } from '../src/expresiones.js';
import { readFileSync } from 'node:fs';

test('Los puertos reales y virtuales se resuelven en todas las familias', () => {
  for (const type of types) {
    const n = { type };
    assert(inputsOf(n).length && outputsOf(n).length);
    assert.equal(inputIndex(n, { toPort: portId(inputsOf(n), 0) }), 0);
    assert.equal(outIndex(n, { fromPort: portId(outputsOf(n), 0) }), 0);
  }
});

test('Una conexión explícitamente libre y un retorno con memoria sobreviven a la carga', () => {
  const a = { id: 'a', type: types[0], x: 2, y: 3 },
    b = { ...a, id: 'b', type: types[12] };
  const edge = (fromNode, toNode) => ({
    fromNode,
    toNode,
    fromIndex: 0,
    toIndex: 0,
  });
  const p = {
    schemaVersion: '1',
    canvas: { width: 100, height: 100, fps: 60, loopDuration: 10 },
    timeline: { tracks: [] },
    charOverrides: {},
    projection: { corners: [] },
    graph: {
      nodes: [a, b],
      connections: [
        edge('a', 'b'),
        { ...edge('b', 'a'), patch: true, delayed: true },
      ],
    },
  };
  assert(validProject(structuredClone(p)));
  p.graph.connections[1].delayed = false;
  assert.equal(validProject(p), false);
  p.graph.connections[1].delayed = true;
  p.graph.connections[1].toIndex = 500;
  assert.equal(validProject(p), false);
});

test('La memoria se congela por fotograma y se vacía al saltar en el tiempo', () => {
  const source = { S: 2 },
    cache = new Map([['n', source]]),
    e = { fromNode: 'n', delayed: true };
  const frame = (i) => beginFrame(cache, i, [e]);
  frame(0).capture(structuredClone);
  source.S = 4;
  assert.equal(frame(1).read(e).S, 2);
  frame(1).capture(structuredClone);
  assert.equal(previousSignal(cache, 'n'), 2);
  assert.equal(frame(2).read(e).S, 4);
  assert.equal(frame(9).read(e), undefined);
  assert.equal(beginFrame(cache, 10, [{ ...e, patch: true }]), null);
});

test('Mapeos circulares con memoria y fan-out ordenados sin recursión', () => {
  const link = leerLink({ source: 'b', delayed: true });
  const list = [
    { id: 'a', links: { x: link } },
    { id: 'b', links: { x: 'a' } },
    { id: 'c' },
  ];
  assert.deepEqual(
    ordenar(list, [{ fromNode: 'a', toNode: 'c' }]).map((n) => n.id),
    ['a', 'b', 'c'],
  );
  delete link.delayed;
  assert.equal(ordenar(list, []), null);
});

test('Los manejadores Bézier guardados controlan el tiempo, incluso con extremos planos', () => {
  assert.equal(bezierAt(0), 0);
  assert.equal(bezierAt(1), 1);
  assert(Math.abs(bezierAt(0.5, [0, 0, 1, 1]) - 0.5) < 0.00001);
  const tr = normalizarPista({
    nodeId: 'test',
    key: 'x',
    curve: 'Bézier',
    handles: [0.1, 0.9, 0.2, 1],
    keys: [
      { t: 0, v: 0 },
      { t: 2, v: 100 },
    ],
  });
  assert(evaluarPista(tr, 1) > 85);
  assert(Number.isFinite(bezierAt(0.5, [0, NaN, 1, 0])));
});

test('Los puertos conservan su separación al cambiar el tamaño de la tarjeta', () => {
  const n = { height: 320, width: 310 };
  assert.equal(cardWidth(n), 310);
  assert.equal(cardHeight(n), 320);
  assert.equal(portY(n, 'GSF', 2) - portY(n, 'GSF', 0), 52);
  assert.equal(portY(n, 'GSF', 1), portY(n, 'G', 0));
});

test('Cada operador tiene un símbolo propio y una guía para cada campo', () => {
  const sprite = readFileSync(
    new URL('../assets/icons/studio.svg', import.meta.url),
    'utf8',
  );
  const symbols = [...sprite.matchAll(/id="op(\d+)".*?<path d="([^"]+)"/g)];
  assert.equal(symbols.length, 50);
  assert.equal(new Set(symbols.map((x) => x[2])).size, types.length);
  for (const [i, s] of schemas.entries()) {
    assert.equal(+symbols[i][1], i);
    for (const k of Object.keys(s))
      assert(describeParameter(i, k)?.length > 18, `${i}.${k}`);
  }
});

test('Todos los 50 operadores tienen al menos 3 presets curados y válidos', () => {
  assert.equal(Object.keys(nodePresets).length, 50);
  for (let i = 0; i < 50; i++) {
    const list = presetsFor(i);
    assert(list.length >= 3, `${types[i]} tiene ${list.length} presets`);
    assert.deepEqual(presetsFor(types[i]), list);
    for (const preset of list) {
      assert(
        typeof preset.nombre === 'string' && preset.nombre.trim().length > 0,
        `${types[i]} sin nombre`,
      );
      assert(
        typeof preset.nota === 'string' && preset.nota.trim().length > 10,
        `${types[i]}.${preset.nombre} sin nota`,
      );
      for (const [k, v] of Object.entries(preset.params)) {
        assert(
          k in schemas[i],
          `clave desconocida ${types[i]}.${preset.nombre}.${k}`,
        );
        const defVal = defaults(i)[k];
        if (typeof defVal === 'number') {
          assert.equal(typeof v, 'number', `${types[i]}.${k}`);
          const [min, max] = range(k, i);
          assert(
            v >= min && v <= max,
            `${types[i]}.${preset.nombre}.${k}=${v} fuera de [${min}, ${max}]`,
          );
        } else if (typeof defVal === 'boolean') {
          assert.equal(typeof v, 'boolean', `${types[i]}.${k}`);
        } else if (
          typeof schemas[i][k] === 'string' &&
          schemas[i][k].includes('|')
        ) {
          assert(
            schemas[i][k].split('|').includes(v),
            `opción inválida ${types[i]}.${k}=${v}`,
          );
        }
      }
    }
  }
});

test('examples.js ofrece blankProject y 24 plantillas válidas; encyclopedia.js cubre 50 operadores', async () => {
  const prevLoc = globalThis.location;
  const prevDoc = globalThis.document;
  globalThis.location ??= { hash: '', search: '' };
  globalThis.document ??= {
    getElementById: () => null,
    querySelector: () => ({ classList: { add() {}, remove() {} } }),
    createElement: () => ({ style: {}, classList: { add() {}, remove() {} } }),
  };
  try {
    const { titles, example, blankProject } = await import(
      '../src/editor/examples.js'
    );
    const { descriptions, examplesExpr } = await import(
      '../src/ui/encyclopedia.js'
    );
    assert.equal(descriptions.length, 50);
    for (const d of descriptions) assert(d.length > 30);
    for (const s of examplesExpr) assert.equal(typeof compile(s), 'function');

    const blank = blankProject('Nuevo');
    assert.equal(blank.title, 'Nuevo');
    assert(validProject(blank));

    assert.equal(titles.length, 24);
    const usedNewTypes = new Set();
    for (let j = 0; j < 24; j++) {
      const p = example(j);
      assert(validProject(p), `ejemplo ${j} inválido`);
      for (const n of p.graph.nodes) {
        if (types.indexOf(n.type) >= 36) usedNewTypes.add(n.type);
      }
    }
    for (let i = 36; i < 50; i++) {
      assert(usedNewTypes.has(types[i]), `operador ${types[i]} sin plantilla`);
    }
  } finally {
    if (prevLoc === undefined) delete globalThis.location;
    if (prevDoc === undefined) delete globalThis.document;
  }
});
