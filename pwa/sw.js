const CACHE = 'cinetika-v4';
const SHELL = [
  '/', '/index.html', '/manifest.webmanifest', '/icon.svg',
  '/app.css', '/app.js', '/fonts/fonts.css',
  '/src/primitivas.js', '/src/ruido.js', '/src/expresiones.js',
  '/src/geometria.js', '/src/gif.js', '/src/grafos.js', '/src/medidas.js',
  '/src/color.js', '/src/exportacion.js', '/src/proyecto.js',
  '/src/automatizacion.js', '/src/mp4.js',
  '/assets/ui_click.ogg',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).catch(() => caches.match('/index.html').then(r => r || Response.error())));
    return;
  }
  const path = new URL(req.url).pathname;
  if (!SHELL.includes(path) && !path.startsWith('/fonts/')) return;
  e.respondWith(fetch(req).then(res => {
    if (res.ok) { const c = res.clone(); caches.open(CACHE).then(x => x.put(req, c)); }
    return res;
  }).catch(() => caches.match(req).then(r => r || Response.error())));
});