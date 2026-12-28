const CACHE = 'cinetika-studio-v13';
const SHELL = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/icon.svg',
  '/app.css',
  '/app.js',
  '/fonts/fonts.css',
  '/assets/icons/studio.svg',
  '/assets/ui_click.ogg',
  '/src/automatizacion.js',
  '/src/color.js',
  '/src/exportacion.js',
  '/src/expresiones.js',
  '/src/geometria.js',
  '/src/gif.js',
  '/src/grafos.js',
  '/src/medidas.js',
  '/src/mp4.js',
  '/src/primitivas.js',
  '/src/proyecto.js',
  '/src/ruido.js',
  '/src/session.js',
  '/src/components/commands.js',
  '/src/components/controls.js',
  '/src/components/dialog.js',
  '/src/components/node.js',
  '/src/components/timeline.js',
  '/src/components/workspace.js',
  '/src/editor/actions.js',
  '/src/editor/api.js',
  '/src/editor/blank.js',
  '/src/editor/canvas-input.js',
  '/src/editor/clipboard.js',
  '/src/editor/delete.js',
  '/src/editor/demo-catalog.js',
  '/src/editor/demos/3d-y-proyecciones.js',
  '/src/editor/demos/algoritmicas-y-audio.js',
  '/src/editor/demos/ascii-y-codigo.js',
  '/src/editor/demos/basicas.js',
  '/src/editor/demos/fisica-y-flujo.js',
  '/src/editor/demos/grillas-y-sistemas.js',
  '/src/editor/demos/imagen-y-siluetas.js',
  '/src/editor/demos/narrativa-y-escenas.js',
  '/src/editor/demos/ruido-y-postproceso.js',
  '/src/editor/diagnostics.js',
  '/src/editor/drop.js',
  '/src/editor/examples.js',
  '/src/editor/gestures.js',
  '/src/editor/history.js',
  '/src/editor/network-input.js',
  '/src/editor/operators.js',
  '/src/editor/persistence.js',
  '/src/editor/preferences.js',
  '/src/editor/presets.js',
  '/src/editor/project.js',
  '/src/editor/resources.js',
  '/src/editor/selection.js',
  '/src/editor/shortcuts.js',
  '/src/editor/storage.js',
  '/src/editor/timeline.js',
  '/src/editor/transport.js',
  '/src/editor/tutorial.js',
  '/src/engine/bezier.js',
  '/src/engine/evaluate.js',
  '/src/engine/fields.js',
  '/src/engine/fonts.js',
  '/src/engine/generate.js',
  '/src/engine/glyphs.js',
  '/src/engine/graph.js',
  '/src/engine/layers.js',
  '/src/engine/memory.js',
  '/src/engine/modifiers.js',
  '/src/engine/physics.js',
  '/src/engine/playback.js',
  '/src/engine/raster.js',
  '/src/engine/render.js',
  '/src/media/audio.js',
  '/src/media/encode.js',
  '/src/media/export.js',
  '/src/media/files.js',
  '/src/media/midi.js',
  '/src/media/projection.js',
  '/src/media/video.js',
  '/src/ui/base.js',
  '/src/ui/canvas.js',
  '/src/ui/catalogue.js',
  '/src/ui/data.js',
  '/src/ui/dividers.js',
  '/src/ui/encyclopedia.js',
  '/src/ui/fields.js',
  '/src/ui/gallery.js',
  '/src/ui/graph.js',
  '/src/ui/inspector.js',
  '/src/ui/keyframe.js',
  '/src/ui/library.js',
  '/src/ui/mapping.js',
  '/src/ui/parameter-guide.js',
  '/src/ui/parameter-menu.js',
  '/src/ui/previews.js',
  '/src/ui/reference-grid.js',
  '/src/ui/toolbar.js',
  '/styles/tokens.css',
  '/styles/layout.css',
  '/styles/components.css',
  '/styles/graph-time.css',
  '/styles/dialogs.css',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(SHELL))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((ks) =>
        Promise.all(
          ks
            .filter((k) => k.startsWith('cinetika-studio-') && k !== CACHE)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin)
    return;
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).catch(() =>
        caches.match('/index.html').then((r) => r || Response.error()),
      ),
    );
    return;
  }
  const path = new URL(req.url).pathname;
  if (!SHELL.includes(path) && !path.startsWith('/fonts/')) return;
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const c = res.clone();
          caches.open(CACHE).then((x) => x.put(req, c));
        }
        return res;
      })
      .catch(() => caches.match(req).then((r) => r || Response.error())),
  );
});
