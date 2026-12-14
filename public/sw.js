// Minimal, hand-written service worker for Workout Timer.
//
// Strategy (deliberately conservative — see Phase 7 notes):
// - Navigations (HTML documents): network-first. This guarantees a new
//   deployment is always picked up the moment the user is online, and only
//   falls back to a cached copy (or the offline fallback page) when the
//   network request genuinely fails.
// - Same-origin static assets (Next's hashed /_next/static chunks, icons,
//   etc.): cache-first, populating the cache on first fetch. Safe because
//   Next.js content-hashes these filenames per build, so a new deploy's
//   assets never collide with old cached ones.
// - Everything else (cross-origin requests, non-GET requests, API-style
//   calls): left untouched, straight to the network. This app has no
//   backend calls today, but this keeps the service worker from ever
//   interfering with one if that changes later.
//
// Deliberately NOT attempting full offline-first precaching of every route:
// several routes (workout detail/session, quick-timer session) are
// server-rendered per request with dynamic params/search params, and
// aggressively caching those has real potential to serve stale or wrong
// workout data. Only pages the user has actually visited while online end
// up available offline.

// Most app updates don't need this bumped: navigations are network-first
// (so new HTML always wins when online) and Next's static assets are
// content-hashed (so old and new builds never collide in the same cache).
// Bump this when: offline.html itself changes (it's only fetched once, at
// install time, so a stale cached copy would otherwise persist indefinitely
// for existing installs), or the caching strategy in this file changes.
const CACHE_VERSION = "v2";
const STATIC_CACHE = `workout-timer-static-${CACHE_VERSION}`;
const PAGES_CACHE = `workout-timer-pages-${CACHE_VERSION}`;
const OFFLINE_URL = "/offline.html";
const CURRENT_CACHES = [STATIC_CACHE, PAGES_CACHE];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      try {
        const cache = await caches.open(STATIC_CACHE);
        await cache.add(OFFLINE_URL);
      } catch {
        // Best-effort — an install-time caching failure shouldn't block
        // the service worker from activating.
      }
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names.filter((name) => !CURRENT_CACHES.includes(name)).map((name) => caches.delete(name))
      );
      await self.clients.claim();
    })()
  );
});

function isStaticAsset(url) {
  return (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname === "/manifest.webmanifest" ||
    /\.(png|jpg|jpeg|svg|ico|webp|woff2?)$/.test(url.pathname)
  );
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(request);
          // Only keep successful pages for offline use, so a 404 or a server
          // error is never served later as if it were the real page.
          if (response.ok) {
            const cache = await caches.open(PAGES_CACHE);
            cache.put(request, response.clone());
          }
          return response;
        } catch {
          const cached = await caches.match(request);
          if (cached) return cached;
          const offline = await caches.match(OFFLINE_URL);
          if (offline) return offline;
          return new Response("You're offline and this page hasn't been visited before.", {
            status: 503,
            headers: { "Content-Type": "text/plain" },
          });
        }
      })()
    );
    return;
  }

  if (isStaticAsset(url)) {
    event.respondWith(
      (async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        try {
          const response = await fetch(request);
          if (response.ok) {
            const cache = await caches.open(STATIC_CACHE);
            cache.put(request, response.clone());
          }
          return response;
        } catch {
          return cached || Response.error();
        }
      })()
    );
  }
});
