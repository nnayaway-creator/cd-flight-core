const CACHE_NAME = "cd-flight-core-v1";
const AD_SDK_HOSTS = [
  "ad.gigapub.tech",
  "giga.pub",
  "gigapub",
  "js.onclckvd.com",
  "onclicka",
  "libtl.com",
  "adsgram.ai",
  "monetag",
  "richads",
];

function isAdSdkUrl(urlStr) {
  const lower = String(urlStr || "").toLowerCase();
  return AD_SDK_HOSTS.some((h) => lower.includes(h));
}

self.addEventListener("install", (event) => {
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
  const url = new URL(event.request.url);

  if (url.hostname.includes("supabase.co") || url.hostname.includes("deno.net")) {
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
    url.hostname.includes("starknet") ||
    isAdSdkUrl(event.request.url)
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
            if (isAdSdkUrl(event.request.url)) {
              return new Response("/* Ad SDK offline fallback */", {
                headers: { "Content-Type": "application/javascript" },
              });
            }
            if (
              event.request.url.includes("starknet") ||
              event.request.url.includes("esm.sh") ||
              event.request.url.includes("telegram.org")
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
