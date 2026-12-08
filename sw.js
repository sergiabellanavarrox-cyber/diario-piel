// Diario de piel: funciona sin conexión guardando la app en caché.
// Si cambias index.html, sube también este archivo cambiando la versión.
const CACHE = 'diario-piel-v3';
const ASSETS = ['./', './index.html', './manifest.json', './icon-180.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const isPage = e.request.mode === 'navigate';
  e.respondWith(
    caches.match(isPage ? './index.html' : e.request).then(cached => {
      const net = fetch(e.request).then(res => {
        if (res && res.ok && new URL(e.request.url).origin === location.origin){
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(isPage ? './index.html' : e.request, copy));
        }
        return res;
      }).catch(() => cached);
      return cached || net;
    })
  );
});
