const CACHE_NAME = 'mishuk-pwa-v3.6';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/styles.css',
  './js/data.js',
  './js/store.js',
  './js/notifications.js',
  './js/ui-storefront.js',
  './js/ui-checkout.js',
  './js/ui-lookup.js',
  './js/ui-admin.js',
  './js/app.js',
  './assets/logo-mishuk.png',
  './assets/mishuk-cat-loader.png',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/hero-banner.webp',
  './assets/mesas-eventos.webp',
  './assets/pastel-coquette.jpg',
  './assets/cuchareable-chocomoka.jpg',
  './assets/pastel-cerezas.jpg',
  './assets/pastel-cumple.jpg',
  './assets/tartaleta-fresa.jpg',
  './assets/vasitos-frutos-rojos.jpg',
  './assets/cheesecake-frutos-rojos.jpg',
  './assets/bombas-chocolate.jpg',
  './assets/cuchareable-fresas.jpg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  const isCodeOrDoc =
    event.request.mode === 'navigate' ||
    url.pathname.endsWith('.html') ||
    url.pathname.endsWith('.js') ||
    url.pathname.endsWith('.css') ||
    url.pathname.endsWith('.webmanifest');

  if (isCodeOrDoc) {
    // Network-first para evitar mezclar módulos JS de versiones distintas
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }

  // Cache-first para imágenes/assets estáticos
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        if (response && response.status === 200) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      });
    })
  );
});
