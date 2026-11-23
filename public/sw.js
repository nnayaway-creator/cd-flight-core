const CACHE_NAME = "cd-flight-core-tma-v4";
const APP_SHELL_ASSETS = [
  "/",
  "/index.html",
  "/Style.css",
  "/style.css",
  "/app.js",
  "/manifest.json",
  "/Hustle-Control-Vault-9284.html",
  "/icon-192.png",
  "/icon-512.png",
  "/icon-180.png",
  "/icon-192-maskable.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL_ASSETS).catch(() => {}))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);

  // Never cache dynamic API, Supabase, or Deno edge traffic
  if (
    url.pathname.includes("/api/") ||
    url.hostname.includes("supabase.co") ||
    url.hostname.includes("deno.net")
  ) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4500);
    event.respondWith(
      fetch(event.request, { signal: controller.signal })
        .then((response) => {
          clearTimeout(timeoutId);
          return response;
        })
        .catch(() => {
          clearTimeout(timeoutId);
          return new Response(
            JSON.stringify({
              success: false,
              error: "Edge telemetry network offline or timed out. Reconnecting..."
            }),
            { status: 503, headers: { "Content-Type": "application/json" } }
          );
        })
    );
    return;
  }

  // Stale-while-revalidate for Telegram WebApp, Starknet & verified ad SDKs
  if (
    url.hostname.includes("telegram.org") ||
    url.hostname.includes("tailwindcss.com") ||
    url.hostname.includes("jsdelivr.net") ||
    url.hostname.includes("esm.sh") ||
    url.hostname.includes("starknet") ||
    url.hostname.includes("libtl.com") ||
    url.hostname.includes("adsgram.ai") ||
    url.hostname.includes("monetag")
  ) {
    event.respondWith(
      caches.match(event.request).then((cachedResponse) => {
        const fetchPromise = fetch(event.request)
          .then((networkResponse) => {
            if (networkResponse && networkResponse.status === 200) {
              const cacheCopy = networkResponse.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(event.request, cacheCopy));
            }
            return networkResponse;
          })
          .catch(() => {
            if (
              event.request.url.includes("libtl") ||
              event.request.url.includes("adsgram") ||
              event.request.url.includes("monetag")
            ) {
              return new Response("/* Ad SDK offline fallback */", {
                headers: { "Content-Type": "application/javascript" }
              });
            }
            if (
              event.request.url.includes("starknet") ||
              event.request.url.includes("esm.sh") ||
              event.request.url.includes("telegram.org")
            ) {
              return new Response("/* TMA / Starknet SDK offline fallback */", {
                headers: { "Content-Type": "application/javascript" }
              });
            }
            return new Response("", { status: 204 });
          });
        return cachedResponse || fetchPromise;
      })
    );
    return;
  }

  // Same-origin static assets
  if (url.origin === self.location.origin) {
    event.respondWith(
      fetch(event.request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const cacheCopy = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, cacheCopy));
          }
          return networkResponse;
        })
        .catch(() => caches.match(event.request))
    );
  }
});
