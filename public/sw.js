/* Aether Chess — performance-oriented offline shell */
const CACHE = "aether-shell-v8";
const PRECACHE = [
  "/",
  "/play",
  "/train",
  "/review",
  "/analyze",
  "/scout",
  "/manifest.webmanifest",
  "/favicon.ico",
  "/icons/icon-48.png",
  "/icons/icon-96.png",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/brand/aether-logo.jpeg",
  "/og/default.jpg",
  "/pieces/cburnett/wK.svg",
  "/pieces/cburnett/wQ.svg",
  "/pieces/cburnett/wR.svg",
  "/pieces/cburnett/wB.svg",
  "/pieces/cburnett/wN.svg",
  "/pieces/cburnett/wP.svg",
  "/pieces/cburnett/bK.svg",
  "/pieces/cburnett/bQ.svg",
  "/pieces/cburnett/bR.svg",
  "/pieces/cburnett/bB.svg",
  "/pieces/cburnett/bN.svg",
  "/pieces/cburnett/bP.svg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) =>
        Promise.all(
          PRECACHE.map((url) =>
            cache.add(url).catch(() => {
              /* ignore individual miss */
            }),
          ),
        ),
      )
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Never cache engine WASM / API (large + dynamic)
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/engine/")) return;

  // Network-first for navigations; cache fallback offline
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match("/"))),
    );
    return;
  }

  // Cache-first for static shell assets (pieces, icons, hashed next static is browser-cached)
  if (
    url.pathname.startsWith("/pieces/") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname.startsWith("/og/") ||
    url.pathname.endsWith(".svg") ||
    url.pathname.endsWith(".woff2")
  ) {
    event.respondWith(
      caches.match(req).then(
        (cached) =>
          cached ||
          fetch(req).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(CACHE).then((c) => c.put(req, copy));
            }
            return res;
          }),
      ),
    );
  }
});
