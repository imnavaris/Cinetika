import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.localStorage = {
  _data: new Map(),
  getItem(k) {
    return this._data.get(k) ?? null;
  },
  setItem(k, v) {
    this._data.set(k, String(v));
  },
  removeItem(k) {
    this._data.delete(k);
  },
};
globalThis.location = { hash: '', search: '', pathname: '/' };
globalThis.document = {
  documentElement: { classList: { contains: () => false } },
  getElementById: () => null,
  querySelector: () => null,
  querySelectorAll: () => [],
};

const { createCinetikaAPI, ingestOSCMessage, randomizeParamsForNode } =
  await import('../src/editor/api.js');

test('cinetikaAPI ejecuta ciclo completo de nodos, conexiones, mapeos y keyframes', () => {
  const api = createCinetikaAPI();
  const r0 = api.resetProject('Prueba API');
  assert.equal(r0.ok, true);

  api.setCanvas({ width: 1080, height: 1080, fps: 60, bpm: 128 });
  assert.equal(api.getState().canvas.bpm, 128);

  const ops = api.listOperators();
  assert.equal(ops.length, 50);

  const txt = api.addNode(0, 0, 0, { texto: 'HOLA' });
  const lfo = api.addNode(27, 0, 200, { frecuencia: 0.5 });
  const wave = api.addNode(13, 300, 0);
  assert.equal(txt.ok && lfo.ok && wave.ok, true);

  const conn = api.connect(txt.id, wave.id, 0);
  assert.equal(conn.ok, true);
  assert.equal(api.getState().connectionCount, 1);

  const map = api.mapParam(lfo.id, wave.id, 'amplitud', {
    amount: 0.8,
    offset: 10,
  });
  assert.equal(map.ok, true);
  assert.equal(map.link.source, lfo.id);

  const kf = api.setKey(wave.id, 'frecuencia', 1.5, 2.25);
  assert.equal(kf.ok, true);
  assert.equal(kf.track.keyframes.length, 1);

  const rk = api.removeKey(wave.id, 'frecuencia', 1.5);
  assert.equal(rk.removed, 1);

  const dup = api.duplicateNode(txt.id, 40, 40);
  assert.equal(dup.ok, true);
  assert.equal(api.listNodes().length, 4);

  const rem = api.removeNode(lfo.id);
  assert.equal(rem.ok, true);
  assert.equal(api.listNodes().length, 3);
  const waveNode = api.listNodes().find((n) => n.id === wave.id);
  assert.equal(waveNode.links.amplitud, undefined);

  const disc = api.disconnect(txt.id, wave.id, 0);
  assert.equal(disc.removed, 1);
});

test('randomizeParamsForNode y ingestOSCMessage operan de forma determinista', () => {
  const api = createCinetikaAPI();
  api.resetProject('OSC Test');
  const txt = api.addNode(0, 0, 0, { texto: 'CINETIKA', tamaño: 24 });
  const n = api.listNodes()[0];
  const p1 = randomizeParamsForNode(n, 12345);
  assert.equal(p1.texto, 'CINETIKA');

  const r1 = api.randomizeNode(txt.id, 12345);
  assert.equal(r1.ok, true);
  assert.equal(r1.params.texto, 'CINETIKA');

  const bpmRes = ingestOSCMessage({ address: '/cinetika/bpm', args: [142] });
  assert.equal(bpmRes.ok, true);
  assert.equal(bpmRes.value, 142);

  const paramRes = ingestOSCMessage({
    address: `/cinetika/param/${txt.id}/tamaño`,
    args: [48],
  });
  assert.equal(paramRes.ok, true);
  assert.equal(paramRes.value, 48);

  const timeRes = ingestOSCMessage({ address: '/cinetika/time', args: [2] });
  assert.equal(timeRes.ok, true);
  assert.equal(timeRes.frame, 120);

  const badRes = ingestOSCMessage({ address: '/otro/canal', args: [1] });
  assert.equal(badRes.ok, false);
});
