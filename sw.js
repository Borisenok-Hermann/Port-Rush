/* Port Rush service worker — (c) 2026 Dennis Hermann. Alle Rechte vorbehalten.
   Netzwerk zuerst: holt beim Start immer die neueste Version, Cache nur offline. */
const CACHE = 'portrush';
self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const ks = await caches.keys();
    await Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('message', e => {
  if (e.data === 'clear') { caches.keys().then(ks => ks.forEach(k => caches.delete(k))); }
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;           // nur eigene Dateien
  if (url.pathname.endsWith('version.json')) return;     // Version immer frisch vom Netz
  e.respondWith((async () => {
    try {
      const net = await fetch(req, { cache: 'no-store' });
      const c = await caches.open(CACHE);
      c.put(req, net.clone());
      return net;
    } catch (err) {
      const cached = await caches.match(req);
      if (cached) return cached;
      throw err;
    }
  })());
});
