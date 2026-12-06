// =========================================================================
// VOCAFLOW PWA CACHE & OFFLINE ENGINE (v1.0-4)
// =========================================================================
const CACHE_NAME = 'vocaflow-pwa-v1.0-4';
const ASSETS = [
  './',
  './index.html',
  './vocaflow.html',
  './manifest.json',
  './xlsx.full.min.js',
  './audio/sfx_fireworks.mp3',
  './audio/sfx_correct.mp3',
  './audio/sfx_wrong.mp3',
  './audio/sfx_skip.mp3',
  './audio/sfx_purchase.mp3',
  './audio/VocaSoundtrack.mp3',
  './icons/flow.png',
  './icons/Icon-192.png',
  './icons/Icon-512.png',
  './icons/Icon-maskable-192.png',
  './icons/Icon-maskable-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS).catch((err) => {
        console.log('Cache addAll non-fatal warning:', err);
      });
    })
  );
  self.skipWaiting();
});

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
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  // Direct pass-through for external APIs (Firebase, Gemini AI, Google Translate TTS)
  if (!event.request.url.startsWith(self.location.origin)) {
    return;
  }

  // Strictly enforce SW scope: never intercept URLs outside self.registration.scope (e.g. sibling repos)
  const rawScope = (self.registration && self.registration.scope) ? self.registration.scope : '';
  const normalizedScope = rawScope ? (rawScope.endsWith('/') ? rawScope : (rawScope + '/')) : '';
  if (normalizedScope && !event.request.url.startsWith(normalizedScope)) {
    return;
  }

  // Defense-in-depth on *.github.io: only handle /VocaFlow/... paths
  try {
    const reqUrl = new URL(event.request.url);
    const host = (reqUrl.hostname || '').toLowerCase();
    if ((host === 'github.io' || host.endsWith('.github.io')) && !/^\/vocaflow(\/|$)/i.test(reqUrl.pathname)) {
      return;
    }
  } catch (e) {}

  // Fast Navigation / SPA Shell response: serve cached index.html immediately with background revalidation
  if (event.request.mode === 'navigate' || event.request.headers.get('accept')?.includes('text/html')) {
    event.respondWith(
      caches.match('./index.html').then((cachedIndex) => {
        const networkFetch = fetch(event.request)
          .then((response) => {
            if (response && response.status === 200) {
              const copy = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
              return response;
            }
            return cachedIndex || caches.match('./vocaflow.html') || response;
          })
          .catch(() => cachedIndex || caches.match('./vocaflow.html') || caches.match('./'));

        return cachedIndex || networkFetch;
      })
    );
    return;
  }

  // Stale-While-Revalidate for static assets
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      const fetchPromise = fetch(event.request).then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const copy = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return networkResponse;
      }).catch(() => {});

      return cachedResponse || fetchPromise;
    })
  );
});
