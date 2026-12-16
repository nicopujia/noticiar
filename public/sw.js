// Network first, so the news is always fresh. The saved copy is used only when offline.
const CACHE = 'news';
const FILES = ['/', '/news.json', '/manifest.json', '/icon.svg', '/feed-192.png', '/style.css', '/app.js', '/archivo.woff2'];

self.addEventListener('install', event => event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== location.origin) return;
  event.respondWith(fetch(event.request).then(response => {
    const copy = response.clone();
    if (response.ok) event.waitUntil(caches.open(CACHE).then(cache => cache.put(event.request, copy)));
    return response;
  }).catch(async () => await caches.match(event.request) || Response.error()));
});
