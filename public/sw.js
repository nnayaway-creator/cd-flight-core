const CACHE_NAME = 'cd-flight-core-v3';
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/app.js',
  '/manifest.json',
  '/icon-192.png',
  '/icon-192-maskable.png',
  '/icon-512.png',
  '/icon-512-maskable.png',
  '/icon-180.png'
];

// Instantly captures and pins core game files into local machine memory
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
  self.skipWaiting();
});

// Cleans up old cache layers automatically during engine redeployments
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clientsClaim();
});

// Intercepts network calls: Serves code from local memory, but routes live API calls straight to Deno
self.addEventListener('fetch', (event) => {
  const url = event.request.url;

  // CRITICAL: Live financial webhooks, location requests, and ads MUST bypass storage and hit the web
  if (url.includes('/api/')) {
    return event.respondWith(fetch(event.request));
  }

  // Cache-First Strategy for game interface assets to enable instant offline app boots
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(event.request).then((networkResponse) => {
        if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
          return networkResponse;
        }
        const responseToCache = networkResponse.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, responseToCache);
        });
        return networkResponse;
      });
    }).catch(() => {
      // Offline fallback safety net
      if (event.request.mode === 'navigate') {
        return caches.match('/index.html');
      }
    })
  );
});



