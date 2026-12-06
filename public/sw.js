const CACHE_NAME = "cd-flight-core-v4";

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

  if (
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
              error: "Edge telemetry network offline or timed out. Reconnecting...",
            }),
            { status: 503, headers: { "Content-Type": "application/json" } }
          );
        })
    );
    return;
  }

  if (
    url.hostname.includes("telegram.org") ||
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
            if (
              url.hostname.includes("starknet") ||
              url.hostname.includes("esm.sh") ||
              url.hostname.includes("telegram.org")
            ) {
              return new Response("/* TMA / Starknet SDK offline fallback */", {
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
