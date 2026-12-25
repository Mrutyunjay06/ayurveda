/* ==========================================================================
   Ayurveda PWA Service Worker
   Explicit versioned cache busting, app shell precache, offline chapter &
   Q-Bank shard caching, and calm editorial offline fallback.
   ========================================================================== */

const APP_VERSION = '1.1.0';
const SHELL_CACHE = `ayurveda-shell-v${APP_VERSION}`;
const CORPUS_CACHE = 'ayurveda-corpus-v1';
const QBANK_CACHE = 'ayurveda-qbank-v1';
const FONT_CACHE = 'ayurveda-fonts-v1';

const APP_SHELL_ASSETS = [
  './',
  './index.html',
  './offline.html',
  './manifest.webmanifest',
  './assets/css/tokens.css',
  './assets/css/app.css',
  './assets/css/reading.css',
  './assets/css/practice.css',
  './assets/js/app.js',
  './assets/js/corpus.js',
  './assets/js/db.js',
  './assets/js/search.js',
  './assets/js/ui-icons.js',
  './assets/js/sw-register.js',
  './assets/js/exam-engine.js',
  './assets/js/qbank.js',
  './assets/js/practice-ui.js',
  './assets/icons/favicon-32.png',
  './assets/icons/apple-touch-icon.png',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/icon-512-maskable.png',
  './data/manifest.json',
  './data/qbank/manifest.json',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => cache.addAll(APP_SHELL_ASSETS))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => {
            if (!key.startsWith('ayurveda-')) return false;
            return (
              key !== SHELL_CACHE &&
              key !== CORPUS_CACHE &&
              key !== QBANK_CACHE &&
              key !== FONT_CACHE
            );
          })
          .map((oldKey) => caches.delete(oldKey))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // 1. Optional Google Fonts: cache-first so fonts stay crisp offline once fetched
  if (url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com') {
    event.respondWith(
      caches.open(FONT_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;
        try {
          const fresh = await fetch(request);
          if (fresh.ok) cache.put(request, fresh.clone());
          return fresh;
        } catch {
          return cached || Response.error();
        }
      })
    );
    return;
  }

  // Only handle same-origin requests below
  if (url.origin !== self.location.origin) return;

  // 2. Navigation requests: network-first, fall back to cached shell then offline.html
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res.ok) {
            caches.open(SHELL_CACHE).then((c) => c.put('./index.html', res.clone()));
          }
          return res;
        })
        .catch(async () => {
          return (await caches.match('./index.html')) || (await caches.match('./offline.html'));
        })
    );
    return;
  }

  // 3. Manifests (corpus & Q-Bank): network-first with cached fallback
  if (url.pathname.endsWith('/data/manifest.json') || url.pathname.endsWith('/data/qbank/manifest.json')) {
    event.respondWith(
      caches.open(SHELL_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        const networkPromise = fetch(request)
          .then((res) => {
            if (res.ok) cache.put(request, res.clone());
            return res;
          })
          .catch(() => null);
        return (await networkPromise) || cached || Response.error();
      })
    );
    return;
  }

  // 4. Corpus chapter JSONs: cache-first with background update (fast offline reading)
  if (url.pathname.includes('/data/samhita/')) {
    event.respondWith(
      caches.open(CORPUS_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        const network = fetch(request)
          .then((res) => {
            if (res.ok) cache.put(request, res.clone());
            return res;
          })
          .catch(() => null);
        if (cached) {
          event.waitUntil(network);
          return cached;
        }
        return (await network) || new Response(JSON.stringify({ error: 'offline_uncached' }), {
          status: 503,
          headers: { 'Content-Type': 'application/json' },
        });
      })
    );
    return;
  }

  // 5. Q-Bank shard JSONs: cache-first with background update
  if (url.pathname.includes('/data/qbank/')) {
    event.respondWith(
      caches.open(QBANK_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        const network = fetch(request)
          .then((res) => {
            if (res.ok) cache.put(request, res.clone());
            return res;
          })
          .catch(() => null);
        if (cached) {
          event.waitUntil(network);
          return cached;
        }
        return (await network) || new Response(JSON.stringify({ error: 'offline_uncached' }), {
          status: 503,
          headers: { 'Content-Type': 'application/json' },
        });
      })
    );
    return;
  }

  // 6. App shell static assets: cache-first
  event.respondWith(
    caches.match(request).then(async (cached) => {
      if (cached) return cached;
      try {
        const res = await fetch(request);
        if (res.ok) {
          caches.open(SHELL_CACHE).then((c) => c.put(request, res.clone()));
        }
        return res;
      } catch {
        return caches.match('./offline.html');
      }
    })
  );
});
