const CACHE_NAME = 'cd-flight-core-v3.61-libtl-adstack';
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/app.js',
  '/manifest.json',
  '/icon-180.png',
  '/icon-192.png',
  '/icon-512.png'
];

// Instantly captures and pins core game files into local machine memory channels
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('💾 Hardening local device asset dependencies across network layers...');
      return cache.addAll(ASSETS_TO_CACHE);
    }).then(() => self.skipWaiting())
  );
});

// Cleans up stale cache profiles automatically during engine updates
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            console.log('♻️ Purging stale storage cache channels:', key);
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Dual-Tier Traffic Request Interceptor Framework
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // STRATEGY TIER 1: CRITICAL FINTECH REVENUE OPERATIONS (STRICT NETWORK-ONLY WITH TIMEOUT BYPASS)
  // Webhooks, geolocation data, database updates, and payout transactions must bypass cache
  if (
    url.pathname.includes('/api/') ||
    url.hostname.includes('supabase.co') ||
    url.hostname.includes('deno.net') ||
    url.hostname.includes('ipapi.co')
  ) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);

    event.respondWith(
      fetch(event.request, { signal: controller.signal })
        .then((response) => {
          clearTimeout(timeoutId);
          return response;
        })
        .catch((err) => {
          clearTimeout(timeoutId);
          console.error('🚨 Network connection offline or timed out. Financial telemetry buffer drop:', err);
          return new Response(
            JSON.stringify({
              success: false,
              error: "Network disconnected or latency cap exceeded. Reconnecting to CD Flight Core node..."
            }),
            { status: 503, headers: { "Content-Type": "application/json" } }
          );
        })
    );
    return;
  }

  // STRATEGY TIER 2: PUBLIC THIRD-PARTY CONTENT, AD SDKS & CDNs (STALE-WHILE-REVALIDATE WITH FAST ESCAPE)
  if (
    url.hostname.includes('telegram.org') ||
    url.hostname.includes('tailwindcss.com') ||
    url.hostname.includes('jsdelivr.net') ||
    url.hostname.includes('googlesyndication.com') ||
    url.hostname.includes('doubleclick.net') ||
    url.hostname.includes('esm.sh') ||
    url.hostname.includes('starknet') ||
    url.hostname.includes('libtl.com') ||
    url.hostname.includes('alwingulla.com') ||
    url.hostname.includes('whephiwums.com') ||
    url.hostname.includes('monetag') ||
    url.hostname.includes('adsgram.ai') ||
    url.hostname.includes('highperformanceformat.com') ||
    url.hostname.includes('effectivegatecpm.com')
  ) {
    event.respondWith(
      caches.match(event.request).then((cachedResponse) => {
        const fetchPromise = fetch(event.request).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const cacheCopy = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, cacheCopy));
          }
          return networkResponse;
        }).catch(() => {
          if (
            event.request.url.includes('googlesyndication') ||
            event.request.url.includes('doubleclick') ||
            event.request.url.includes('libtl') ||
            event.request.url.includes('alwingulla') ||
            event.request.url.includes('whephiwums') ||
            event.request.url.includes('monetag') ||
            event.request.url.includes('adsgram') ||
            event.request.url.includes('highperformanceformat') ||
            event.request.url.includes('effectivegatecpm')
          ) {
            return new Response('/* Ads Connection Offline Matrix Buffering */', {
              headers: { 'Content-Type': 'text/javascript' }
            });
          }
          if (
            event.request.url.includes('starknet') ||
            event.request.url.includes('esm.sh') ||
            event.request.url.includes('telegram.org')
          ) {
            return new Response('/* Web3/TMA Framework Network Offline Node State Buffer */', {
              headers: { 'Content-Type': 'text/javascript' }
            });
          }
          return new Response('', { status: 204 });
        });

        return cachedResponse || fetchPromise;
      })
    );
    return;
  }

  // DEFAULT CORE INTERFACE CORES (CACHE-FIRST WITH NETWORK FALLBACK)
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
      if (event.request.mode === 'navigate' && !url.pathname.startsWith('/api/')) {
        return caches.match('/index.html');
      }
    })
  );
});

// Hardware Background Communication Link
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SYNC_OFFLINE_FUEL_MARKER') {
    console.log('⚡ Offline service hardware channel successfully timestamped.');
  }
});

