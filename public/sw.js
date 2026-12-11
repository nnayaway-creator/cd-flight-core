const CACHE_NAME = "cd-flight-core-v5";
const AD_HOSTS = [
  "giga.pub",
  "gigapub.tech",
  "onclckvd.com",
  "libtl.com",
  "monetag",
];
self.addEventListener("install", (event) => {
  self.skipWaiting();
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  let url;
  try {
    url = new URL(event.request.url);
  } catch (_) {
    return;
  }
  // Never cache or intercept live ad SDK/network calls so fresh ads/postbacks always run cleanly
  if (AD_HOSTS.some((host) => url.hostname.includes(host))) {
    return;
  }
  // CHANGED (v5): Telegram, Supabase and Deno are no longer intercepted at all.
  // The old code answered with a fake 503 for Supabase/Deno and an empty script for Telegram when the
  // network failed. That hid real errors and could make Telegram look missing.
  if (
    url.hostname.includes("telegram.org") ||
    url.hostname.includes("supabase.co") ||
    url.hostname.includes("deno.net")
  ) {
    return;
  }
  if (
    url.hostname.includes("tailwindcss.com") ||
    url.hostname.includes("jsdelivr.net") ||
    url.hostname.includes("esm.sh") ||
    url.hostname.includes("starknet")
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
            if (url.hostname.includes("starknet") || url.hostname.includes("esm.sh")) {
              return new Response("/* Starknet SDK offline fallback */", {
                headers: { "Content-Type": "application/javascript" },
              });
            }
            return new Response("", { status: 204 });
          });
        return cachedResponse || fetchPromise;
      })
    );
    return;
  }
  // NEW (v5): the website's own /api calls always go straight to the server.
  if (url.pathname.startsWith("/api/")) {
    return;
  }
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
