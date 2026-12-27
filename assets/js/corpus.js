/**
 * Corpus Loader & Atomic SHA-Versioned Offline Sthana Cache Manager
 * Reads canonical JSONs from ./data/ with ?sha=<sha256> cache keys so a new
 * manifest never mixes with stale cached chapters.
 */

const OWN_CACHE_RE = /^ayurveda-(shell|corpus|commentary|qbank|fonts)-v/;
const CORPUS_CACHE_RE = /^ayurveda-corpus-v/;
const RUNTIME_CORPUS_CACHE = 'ayurveda-corpus-v1';

const chapterMemCache = new Map();
let manifestCache = null;

export function versionedDataUrl(relPath, sha256) {
  const base = `./data/${relPath}`;
  return sha256 ? `${base}?sha=${encodeURIComponent(sha256)}` : base;
}

export async function loadManifest({ forceRefresh = false } = {}) {
  if (manifestCache && !forceRefresh) return manifestCache;
  const res = await fetch('./data/manifest.json', {
    cache: forceRefresh ? 'no-cache' : 'default',
  });
  if (!res.ok) throw new Error(`Failed to load manifest.json (HTTP ${res.status})`);
  manifestCache = await res.json();
  return manifestCache;
}

export async function loadChapter(chapterPath, sha256 = null) {
  const url = versionedDataUrl(chapterPath, sha256);
  if (chapterMemCache.has(url)) return chapterMemCache.get(url);

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Chapter unavailable (${res.status}): ${chapterPath}`);
  }
  const data = await res.json();
  chapterMemCache.set(url, data);
  return data;
}

export async function loadSthanaChapters(sthanaMeta, { onProgress } = {}) {
  const loaded = [];
  for (let i = 0; i < sthanaMeta.chapters.length; i++) {
    const meta = sthanaMeta.chapters[i];
    try {
      const ch = await loadChapter(meta.path, meta.sha256);
      loaded.push(ch);
    } catch {
      // Gracefully skip uncached chapters while offline
    }
    if (onProgress) onProgress(i + 1, sthanaMeta.chapters.length);
  }
  return loaded;
}

export async function cacheSthanaOffline(sthanaMeta, onProgress) {
  const metas = sthanaMeta.chapters || [];
  if (metas.length === 0) return { cached: 0, total: 0 };

  let cache = null;
  if ('caches' in window) {
    cache = await caches.open(RUNTIME_CORPUS_CACHE);
  }

  let cached = 0;
  for (let i = 0; i < metas.length; i++) {
    const meta = metas[i];
    const url = versionedDataUrl(meta.path, meta.sha256);
    try {
      const res = await fetch(url, { cache: 'no-cache' });
      if (res.ok) {
        if (cache) {
          await cache.put(url, res.clone());
          // Remove only superseded ?sha= entries for this exact chapter path
          const baseSuffix = `/data/${meta.path}`;
          const existingKeys = await cache.keys();
          for (const req of existingKeys) {
            const parsed = new URL(req.url);
            if (parsed.pathname.endsWith(baseSuffix) && req.url !== new URL(url, location.href).href) {
              await cache.delete(req);
            }
          }
        }
        const json = await res.json();
        chapterMemCache.set(url, json);
        cached += 1;
      }
    } catch {
      // Keep going for other chapters; do not evict existing valid copy on failure
    }
    if (onProgress) onProgress(i + 1, metas.length);
  }
  return { cached, total: metas.length };
}

export async function getCachedChapterSet() {
  const set = new Set();
  if (!('caches' in window)) return set;
  const names = await caches.keys();
  for (const name of names) {
    if (!OWN_CACHE_RE.test(name)) continue;
    const cache = await caches.open(name);
    const keys = await cache.keys();
    for (const req of keys) {
      const parsed = new URL(req.url);
      const idx = parsed.pathname.indexOf('/data/samhita/');
      if (idx !== -1) {
        set.add(parsed.pathname.slice(idx + 6)); // "samhita/..."
      }
    }
  }
  return set;
}

/**
 * Compute chapter count, cached count, and approximate MB for a single sthana
 * from manifest metadata bytes (zero eager fetching).
 */
export function computeSthanaPackStats(sthanaMeta, cachedChapterSet = new Set()) {
  const metas = Array.isArray(sthanaMeta?.chapters) ? sthanaMeta.chapters : [];
  let cachedCount = 0;
  let totalBytes = 0;
  let cachedBytes = 0;
  for (const ch of metas) {
    const b = Number.isFinite(ch?.bytes) ? ch.bytes : 0;
    totalBytes += b;
    if (cachedChapterSet.has(ch.path)) {
      cachedCount += 1;
      cachedBytes += b;
    }
  }
  return {
    totalChapters: metas.length,
    cachedChapters: cachedCount,
    totalBytes,
    cachedBytes,
    approxMb: Number((totalBytes / (1024 * 1024)).toFixed(2)),
    cachedMb: Number((cachedBytes / (1024 * 1024)).toFixed(2)),
  };
}

/**
 * Remove only the cached chapters belonging to one sthana from our own corpus
 * cache(s) and in-memory map, leaving other sthanas and app shell untouched.
 */
export async function removeSthanaCache(sthanaMeta) {
  const metas = Array.isArray(sthanaMeta?.chapters) ? sthanaMeta.chapters : [];
  if (metas.length === 0) return { removed: 0 };
  const suffixes = metas.map((ch) => `/data/${ch.path}`);

  for (const key of [...chapterMemCache.keys()]) {
    const pathPart = key.split('?')[0];
    if (metas.some((ch) => pathPart.endsWith(`/${ch.path}`))) {
      chapterMemCache.delete(key);
    }
  }

  let removed = 0;
  if ('caches' in window) {
    const names = await caches.keys();
    for (const name of names) {
      if (!CORPUS_CACHE_RE.test(name)) continue;
      const cache = await caches.open(name);
      const keys = await cache.keys();
      for (const req of keys) {
        const parsed = new URL(req.url);
        if (suffixes.some((suf) => parsed.pathname.endsWith(suf))) {
          if (await cache.delete(req)) removed += 1;
        }
      }
    }
  }
  return { removed };
}

export async function clearCorpusCaches() {
  chapterMemCache.clear();
  if (!('caches' in window)) return 0;
  const names = await caches.keys();
  let removed = 0;
  for (const name of names) {
    if (CORPUS_CACHE_RE.test(name)) {
      await caches.delete(name);
      removed += 1;
    }
  }
  return removed;
}
