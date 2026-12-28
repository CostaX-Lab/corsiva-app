/* Corsiva Offline PWA Service Worker — auto-generated at build time */
const CACHE_NAME = 'corsiva-pwa-baf011c75a80';
const PRECACHE_ASSETS = [
  "./",
  "./assets/engineWeb-CUsrgDUI.js",
  "./assets/index-0HKoCuJY.css",
  "./assets/index-59PQtCnV.js",
  "./assets/web-BmK-m9f1.js",
  "./assets/web-CDjWEBll.js",
  "./assets/web-DmpX7hRj.js",
  "./guide/step-1-prompt.png",
  "./guide/step-2-antigravity.png",
  "./guide/step-3-import.png",
  "./icons/apple-touch-icon.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-192.png",
  "./icons/icon-maskable-512.png",
  "./index.html",
  "./manifest.webmanifest",
  "./opfs-writer.worker.js",
  "./sql-wasm-browser.wasm"
];

function toScopedUrl(rel) {
  return new URL(rel, self.registration.scope).href;
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      cache.addAll(PRECACHE_ASSETS.map((p) => new Request(toScopedUrl(p), { cache: 'reload' })))
    )
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith('corsiva-pwa-') && k !== CACHE_NAME)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const clone = res.clone();
            void caches.open(CACHE_NAME).then((c) => c.put(toScopedUrl('./index.html'), clone));
          }
          return res;
        })
        .catch(async () => {
          const cache = await caches.open(CACHE_NAME);
          return (
            (await cache.match(toScopedUrl('./index.html'))) ||
            (await cache.match(toScopedUrl('./'))) ||
            Response.error()
          );
        })
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          void caches.open(CACHE_NAME).then((c) => c.put(req, clone));
        }
        return res;
      });
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = toScopedUrl('./?page=calendar');
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ('focus' in client) return client.focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow(targetUrl);
      return undefined;
    })
  );
});
