/* everydaytally.org — Offline-Ready Service Worker */
const CACHE_NAME = 'et-cache-v1';

const PRECACHE_ASSETS = [
  '/',
  '/styles.css',
  '/theme.js',
  '/favicon.svg',
  '/manifest.webmanifest',
  '/index.html',
  '/savings-goal.html',
  '/freelance-rate.html',
  '/roi-calculator.html',
  '/loan-payoff.html',
  '/salary-to-hourly.html',
  '/fuel-cost.html',
  '/grade-calculator.html',
  '/epf-calculator.html',
  '/calculator.html',
  '/age-calculator.html',
  '/unit-converter.html',
  '/bmi-calculator.html',
  '/tip-calculator.html',
  '/date-difference.html',
  '/about.html',
  '/privacy.html',
  '/contact.html'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try {
    url = new URL(req.url);
  } catch (e) {
    return;
  }
  if (url.origin !== self.location.origin) return;

  const isHtml = req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html');

  if (isHtml) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req).then((hit) => hit || caches.match('/index.html') || caches.match('/')))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      const fetchPromise = fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || fetchPromise;
    })
  );
});
