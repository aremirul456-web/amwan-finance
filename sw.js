const CACHE_NAME = 'amwan-finance-v1';
const APP_FILES = [
  '/amwan-finance/',
  '/amwan-finance/index.html',
  '/amwan-finance/manifest.json',
  '/amwan-finance/icon-192.png',
  '/amwan-finance/icon-512.png'
];
const FIREBASE_FILES = [
  'https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js',
  'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js',
  'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js'
];
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(APP_FILES);
    await Promise.all(FIREBASE_FILES.map(url => cache.add(url).catch(() => {})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('amwan-finance-') && key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === self.location.origin && url.pathname.startsWith('/amwan-finance/')) {
    event.respondWith((async () => {
      const cached = await caches.match(req);
      if (cached) return cached;
      try {
        const fresh = await fetch(req);
        if (fresh.ok) (await caches.open(CACHE_NAME)).put(req, fresh.clone());
        return fresh;
      } catch (e) {
        return (await caches.match('/amwan-finance/index.html')) || Response.error();
      }
    })());
  } else if (url.origin === 'https://www.gstatic.com' && url.pathname.startsWith('/firebasejs/10.12.2/')) {
    event.respondWith((async () => {
      const cached = await caches.match(req);
      if (cached) return cached;
      const fresh = await fetch(req);
      if (fresh.ok || fresh.type === 'opaque') (await caches.open(CACHE_NAME)).put(req, fresh.clone());
      return fresh;
    })());
  }
});
