// Service worker: permite usar Areté sin conexión.
const CACHE = 'arete-v17';
const ASSETS = ['./', 'index.html', 'styles.css', 'js/app.js', 'js/data.js', 'js/store.js', 'js/icons.js', 'js/fx.js', 'js/eudaimonia.js', 'js/journal.js', 'js/guides.js', 'js/culture.js', 'js/culture-a.js', 'js/culture-b.js', 'js/culture-c.js', 'js/tools.js', 'js/ai.js', 'js/meditations.js', 'js/oral.js', 'js/progress.js', 'js/crypto.js', 'js/cloud.js', 'js/firebase-config.js', 'icons/apple-touch-icon.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icon.svg', 'manifest.webmanifest'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Red primero (para recibir mejoras), caché si no hay conexión.
// Los archivos propios siempre se revalidan para no mezclar versiones antiguas y nuevas.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const own = new URL(e.request.url).origin === location.origin;
  e.respondWith(
    fetch(e.request, own ? { cache: 'no-cache' } : undefined)
      .then(res => {
        if (res.ok && new URL(e.request.url).origin === location.origin) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request).then(r => r || caches.match('index.html')))
  );
});
