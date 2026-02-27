// Hafidh AI – Service Worker
// Imetengenezwa na HAFIDH OMAR OTHMAN

const CACHE_NAME = 'hafidh-ai-v1';

// Faili za kuhifadhi kwa matumizi ya offline
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  'https://fonts.googleapis.com/css2?family=Dela+Gothic+One&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap'
];

// ── Install: hifadhi faili muhimu ──────────────────────
self.addEventListener('install', (event) => {
  console.log('[SW] Installing Hafidh AI...');
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS).catch(err => {
        console.log('[SW] Cache error (non-fatal):', err);
      });
    })
  );
  self.skipWaiting();
});

// ── Activate: futa cache za zamani ─────────────────────
self.addEventListener('activate', (event) => {
  console.log('[SW] Activating Hafidh AI...');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter(name => name !== CACHE_NAME)
          .map(name => {
            console.log('[SW] Deleting old cache:', name);
            return caches.delete(name);
          })
      );
    })
  );
  self.clients.claim();
});

// ── Fetch: tumia cache kwanza, kisha network ───────────
self.addEventListener('fetch', (event) => {
  // Skip API calls — zinahitaji network
  if (event.request.url.includes('api.anthropic.com')) {
    return;
  }

  // Skip cross-origin requests isipokuwa fonts
  if (!event.request.url.startsWith(self.location.origin) &&
      !event.request.url.includes('fonts.googleapis.com') &&
      !event.request.url.includes('fonts.gstatic.com')) {
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(event.request).then((networkResponse) => {
        // Hifadhi faili mpya kwenye cache
        if (networkResponse && networkResponse.status === 200) {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then(cache => {
            cache.put(event.request, responseClone);
          });
        }
        return networkResponse;
      }).catch(() => {
        // Offline fallback — rudisha index.html
        if (event.request.destination === 'document') {
          return caches.match('./index.html');
        }
      });
    })
  );
});
