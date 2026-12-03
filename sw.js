// Service worker: permite usar Areté sin conexión.
const CACHE = 'arete-v21';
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
  const url = new URL(e.request.url);
  const own = url.origin === location.origin;
  // Las páginas internas de Firebase (inicio de sesión) nunca pasan por la caché
  if (own && url.pathname.startsWith('/__/')) return;
  e.respondWith(
    fetch(e.request, own ? { cache: 'no-cache' } : undefined)
      .then(res => {
        if (res.ok && own) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy));
        }
        return res;
      })
      // Sin conexión: lo guardado; si es una página que no está, la app (nunca HTML en lugar de un script)
      .catch(() => caches.match(e.request).then(r => r || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error())))
  );
});
