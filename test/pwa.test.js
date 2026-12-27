import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

function listFiles(dir, ext) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listFiles(full, ext));
    else if (entry.name.endsWith(ext)) out.push(full);
  }
  return out.sort();
}

test('service worker precaches todos los módulos, estilos y recursos de la app', async () => {
  const root = path.resolve(
    path.dirname(new URL(import.meta.url).pathname),
    '..',
  );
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

  const coreAssets = [
    '/',
    '/index.html',
    '/manifest.webmanifest',
    '/icon.svg',
    '/app.css',
    '/app.js',
    '/fonts/fonts.css',
    '/assets/icons/studio.svg',
    '/assets/ui_click.ogg',
  ];
  const diskJs = listFiles(path.join(root, 'src'), '.js').map(
    (f) => '/' + path.relative(root, f).replaceAll(path.sep, '/'),
  );
  const diskCss = listFiles(path.join(root, 'styles'), '.css').map(
    (f) => '/' + path.relative(root, f).replaceAll(path.sep, '/'),
  );
  const expected = [...coreAssets, ...diskJs, ...diskCss];

  for (const p of expected) {
    assert.ok(cached.includes(p), `Falta en SHELL de pwa/sw.js: ${p}`);
  }
  const expectedSet = new Set(expected);
  const stale = cached.filter(
    (p) =>
      (p.startsWith('/src/') || p.startsWith('/styles/')) &&
      !expectedSet.has(p),
  );
  assert.deepEqual(stale, [], `Rutas obsoletas en SHELL: ${stale.join(', ')}`);
});
