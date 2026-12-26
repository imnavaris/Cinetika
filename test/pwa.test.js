import test from 'node:test';
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

test('service worker precaches todos los módulos de la app', async () => {
  const listeners = {},
    cached = [],
    context = {
      self: {
        addEventListener: (name, fn) => (listeners[name] = fn),
        skipWaiting: () => {},
        clients: { claim: () => {} },
      },
      caches: {
        open: async () => ({
          addAll: async (paths) => cached.push(...paths),
          put: async () => {},
        }),
        keys: async () => [],
        delete: async () => {},
      },
      fetch: async () => {
        throw Error('no network');
      },
      URL,
      Response: { error: () => null },
      location: { origin: 'http://localhost' },
    };
  vm.runInNewContext(
    readFileSync(new URL('../pwa/sw.js', import.meta.url), 'utf8'),
    context,
  );
  let pending;
  listeners.install({ waitUntil: (promise) => (pending = promise) });
  await pending;
  for (const path of ['/app.js', '/src/proyecto.js', '/src/medidas.js', '/src/automatizacion.js', '/src/mp4.js'])
    assert.ok(cached.includes(path), path);
});
