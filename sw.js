/* ==========================================================================
   Ayurveda PWA Service Worker
   Strict own-cache prefixing, atomic ?sha= versioned chapter & Q-Bank shard
   caching (never mixes old shards with a new manifest), and offline fallback.
   ========================================================================== */

const APP_VERSION = '3.50.38';
const SHELL_CACHE = `ayurveda-shell-v${APP_VERSION}`;
const CORPUS_CACHE = 'ayurveda-corpus-v1';
const COMMENTARY_CACHE = 'ayurveda-commentary-v1';
const QBANK_CACHE = 'ayurveda-qbank-v1';
const DRAVYA_CACHE = 'ayurveda-dravya-v1';
const FONT_CACHE = 'ayurveda-fonts-v1';

// Strict allowlist regex so sibling apps on a shared GitHub Pages origin are never touched
const OWN_CACHE_RE = /^ayurveda-(shell|corpus|commentary|qbank|dravya|fonts)-v/;

const APP_SHELL_ASSETS = [
  './',
  './index.html',
  './offline.html',
  './manifest.webmanifest',
  './assets/css/fonts.css',
  './assets/css/tokens.css',
  './assets/css/app.css',
  './assets/css/reading.css',
  './assets/css/practice.css',
  './assets/fonts/lora-latin.woff2',
  './assets/fonts/lora-latin-ext.woff2',
  './assets/fonts/lora-italic-latin.woff2',
  './assets/fonts/lora-italic-latin-ext.woff2',
  './assets/fonts/jetbrains-mono-latin.woff2',
  './assets/fonts/jetbrains-mono-latin-ext.woff2',
  './assets/fonts/noto-serif-devanagari-devanagari.woff2',
  './assets/fonts/noto-serif-devanagari-latin.woff2',
  './assets/fonts/noto-serif-devanagari-latin-ext.woff2',
  './assets/fonts/noto-sans-devanagari-devanagari.woff2',
  './assets/fonts/noto-sans-devanagari-latin.woff2',
  './assets/fonts/noto-sans-devanagari-latin-ext.woff2',
  './assets/fonts/tiro-devanagari-sanskrit-devanagari.woff2',
  './assets/fonts/tiro-devanagari-sanskrit-latin.woff2',
  './assets/fonts/tiro-devanagari-sanskrit-latin-ext.woff2',
  './assets/fonts/tiro-devanagari-sanskrit-extra.woff2',
  './assets/data/sanskrit-glossary.json',
  './assets/data/dravya-catalog.json',
  './assets/data/bhashabench/manifest.json',
  './assets/data/search/manifest.json',
  './assets/js/app.js',
  './assets/js/corpus.js',
  './assets/js/db.js',
  './assets/js/search.js',
  './assets/js/fsrs-scheduler.js',
  './assets/js/vendor/sanscript.js',
  './assets/js/vendor/ts-fsrs.js',
  './assets/js/vendor/minisearch.js',
  './assets/js/ui-icons.js',
  './assets/js/sw-register.js',
  './assets/js/exam-engine.js',
  './assets/js/qbank.js',
  './assets/js/practice-ui.js',
  './assets/js/practise-extras.js',
  './assets/js/bhashabench-view.js',
  './assets/js/research.js',
  './assets/js/study-tools.js',
  './assets/js/reader-drawer.js',
  './assets/js/dravya-view.js',
  './assets/js/dravya-catalog.js',
  './assets/js/about-view.js',
  './assets/js/university-pyq-view.js',
  './assets/js/you-hub.js',
  './assets/js/share-flag.js',
  './assets/js/search-cache.js',
  './assets/icons/favicon-32.png',
  './assets/icons/favicon-16.png',
  './assets/icons/favicon.ico',
  './assets/icons/brand-mark-64.png',
  './assets/icons/icon-192-maskable.png',
  './assets/icons/apple-touch-icon.png',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/icon-512-maskable.png',
  './data/manifest.json',
  './data/qbank/manifest.json',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) =>
      Promise.all(
        APP_SHELL_ASSETS.map(async (assetUrl) => {
          // Bypass HTTP cache on install so new HTML never mixes with stale JS/CSS.
          const res = await fetch(new Request(assetUrl, { cache: 'reload' }));
          if (!res.ok) throw new Error(`Failed to precache ${assetUrl} (HTTP ${res.status})`);
          await cache.put(assetUrl, res);
        })
      )
    )
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => {
            if (!OWN_CACHE_RE.test(key)) return false;
            return (
              key !== SHELL_CACHE &&
              key !== CORPUS_CACHE &&
              key !== COMMENTARY_CACHE &&
              key !== QBANK_CACHE &&
              key !== DRAVYA_CACHE &&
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

async function pruneSupersededVersionedEntries(cache, request) {
  try {
    const reqUrl = new URL(request.url);
    const keys = await cache.keys();
    await Promise.all(
      keys
        .filter((existing) => {
          const exUrl = new URL(existing.url);
          return exUrl.origin === reqUrl.origin && exUrl.pathname === reqUrl.pathname && existing.url !== request.url;
        })
        .map((staleReq) => cache.delete(staleReq))
    );
  } catch {
    // Non-fatal; keep newly cached versioned shard intact.
  }
}

function matchAndFetchVersioned(cacheName, request) {
  return caches.open(cacheName).then(async (cache) => {
    // Exact URL match (including ?sha=<sha256>) ensures atomic manifest+shard pairing
    // while keeping the full 800-chapter corpus lazy/on-demand.
    const cached = await cache.match(request, { ignoreSearch: false });
    if (cached) return cached;
    try {
      const res = await fetch(request);
      if (res.ok) {
        await cache.put(request, res.clone());
        // Prune only superseded ?sha= entries for this exact file path
        pruneSupersededVersionedEntries(cache, request);
      }
      return res;
    } catch {
      return new Response(JSON.stringify({ error: 'offline_uncached' }), {
        status: 503,
        headers: { 'Content-Type': 'application/json' },
      });
    }
  });
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Only handle same-origin requests below
  if (url.origin !== self.location.origin) return;

  // 2. Navigation requests: network-first (no-cache), fall back to current SHELL_CACHE
  if (request.mode === 'navigate') {
    event.respondWith(
      caches.open(SHELL_CACHE).then(async (shellCache) => {
        try {
          const res = await fetch(request, { cache: 'no-cache' });
          if (res.ok) {
            await shellCache.put('./index.html', res.clone());
          }
          return res;
        } catch {
          return (
            (await shellCache.match('./index.html')) ||
            (await shellCache.match('./offline.html')) ||
            (await caches.match('./offline.html'))
          );
        }
      })
    );
    return;
  }

  // 3. Manifests (corpus & Q-Bank): network-first (no-store) with cached fallback
  if (url.pathname.endsWith('/data/manifest.json') || url.pathname.endsWith('/data/qbank/manifest.json')) {
    event.respondWith(
      caches.open(SHELL_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        const networkPromise = fetch(request, { cache: 'no-store' })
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

  // 4. Corpus chapter JSONs: strict ?sha=-keyed immutable cache-first (lazy/on-demand)
  if (url.pathname.includes('/data/samhita/')) {
    event.respondWith(matchAndFetchVersioned(CORPUS_CACHE, request));
    return;
  }

  // 5. Commentary (tika) shard JSONs: strict ?sha=-keyed immutable cache-first (separate from SHELL_CACHE)
  if (url.pathname.includes('/data/commentary/')) {
    event.respondWith(matchAndFetchVersioned(COMMENTARY_CACHE, request));
    return;
  }

  // 6. Q-Bank shard JSONs: strict ?sha=-keyed immutable cache-first
  if (url.pathname.includes('/data/qbank/')) {
    event.respondWith(matchAndFetchVersioned(QBANK_CACHE, request));
    return;
  }

  // 6b. Dravya JSON shards: strict ?sha=-keyed cache-first (images never auto-cached)
  if (url.pathname.includes('/data/dravya/') && url.pathname.endsWith('.json')) {
    if (
      url.pathname.endsWith('/data/dravya/manifest.json') ||
      url.pathname.endsWith('/data/dravya/index.json') ||
      url.pathname.endsWith('/data/dravya/mentions/manifest.json')
    ) {
      event.respondWith(
        caches.open(DRAVYA_CACHE).then(async (cache) => {
          const cached = await cache.match(request);
          const networkPromise = fetch(request, { cache: 'no-store' })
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
    event.respondWith(matchAndFetchVersioned(DRAVYA_CACHE, request));
    return;
  }
  if (url.pathname.includes('/data/dravya/media/')) {
    // Pass media image requests straight to network unless an explicit media pack is installed.
    return;
  }

  // 6c. University PYQ JSON index/papers: network-first (no-store) with cached fallback (no PDFs cached)
  if (url.pathname.includes('/data/university-pyq/') && url.pathname.endsWith('.json')) {
    event.respondWith(
      caches.open(SHELL_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        const networkPromise = fetch(request, { cache: 'no-store' })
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

  // 7. App shell static assets: SHELL_CACHE-scoped cache-first so old versions never mix
  event.respondWith(
    caches.open(SHELL_CACHE).then(async (shellCache) => {
      const cached = await shellCache.match(request);
      if (cached) return cached;
      try {
        const res = await fetch(request);
        if (res.ok) {
          shellCache.put(request, res.clone());
        }
        return res;
      } catch {
        return (await shellCache.match('./offline.html')) || (await caches.match('./offline.html'));
      }
    })
  );
});
