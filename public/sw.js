// GradeForge Service Worker
const CACHE_NAME = 'gradeforge-v2.2.0-BUILD_HASH';
const PRECACHE_ASSETS = [
  '/',
  '/index.html',
  '/calculator.html',
  '/about.html',
  '/docs.html',
  '/contact.html',
  '/manifest.webmanifest',
  '/favicon.png',
  '/favicon.svg',
  '/apple-touch-icon.png',
  '/logo-mark.svg',
  '/og.png',
  '/poorvith.webp',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  /* INJECT_PRECACHE_ASSETS */
];

const CANONICAL_FALLBACK = '/calculator.html';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(PRECACHE_ASSETS).catch((err) => {
        console.warn('GradeForge SW precache partial failure:', err);
      });
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME && key.startsWith('gradeforge-')) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // 1. Cross-origin requests (e.g. fonts.googleapis.com, fonts.gstatic.com) -> network only, never cached
  if (url.origin !== self.location.origin) {
    return;
  }

  // 2. Product demo loops (multi-MB WebPs) -> network only; the browser's HTTP cache keeps them.
  if (url.pathname.startsWith('/media/') && url.pathname.endsWith('-60fps.webp')) {
    return;
  }

  // 3. Pages -> network first, so site modes, edited text and messages from the admin show at once.
  //    The cached copy is used only when offline. A 503 (maintenance) is shown as is.
  if (event.request.mode === 'navigate' || event.request.destination === 'document') {
    event.respondWith(
      fetch(event.request).then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return res;
      }).catch(() => caches.match(event.request).then((cached) => cached || caches.match(CANONICAL_FALLBACK)))
    );
    return;
  }

  // 4. Same-origin assets -> Stale-While-Revalidate
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const fetchPromise = fetch(event.request).then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const clone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return networkResponse;
      }).catch(() => null);

      return cached || fetchPromise;
    })
  );
});
