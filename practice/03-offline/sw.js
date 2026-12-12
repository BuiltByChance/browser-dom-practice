const CACHE = 'shelf-public-v1';
const FILES = ['/', '/app.js', '/app.webmanifest','/192.png','/512.png'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(names => Promise.all(names
    .filter(name => name.startsWith('shelf-public-') && name !== CACHE)
    .map(name => caches.delete(name)))));
});
self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || url.search ||
      !FILES.includes(url.pathname)) return;
  event.respondWith(caches.open(CACHE).then(async c => (await c.match(req)) || fetch(req)));
});
