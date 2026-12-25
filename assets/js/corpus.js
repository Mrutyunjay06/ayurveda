/**
 * Corpus Loader & Offline Sthana Cache Manager
 * Reads canonical JSONs from ./data/ (same structure shared with Android Room app).
 */

const CORPUS_CACHE_PREFIX = 'ayurveda-corpus-';
const RUNTIME_CORPUS_CACHE = 'ayurveda-corpus-v1';

const chapterMemCache = new Map();
let manifestCache = null;

export async function loadManifest({ forceRefresh = false } = {}) {
  if (manifestCache && !forceRefresh) return manifestCache;
  const res = await fetch('./data/manifest.json', {
    cache: forceRefresh ? 'no-cache' : 'default',
  });
  if (!res.ok) throw new Error(`Failed to load manifest.json (HTTP ${res.status})`);
  manifestCache = await res.json();
  return manifestCache;
}

export async function loadChapter(chapterPath) {
  const url = `./data/${chapterPath}`;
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
      const ch = await loadChapter(meta.path);
      loaded.push(ch);
    } catch {
      // Gracefully skip uncached chapters while offline
    }
    if (onProgress) onProgress(i + 1, sthanaMeta.chapters.length);
  }
  return loaded;
}

export async function cacheSthanaOffline(sthanaMeta, onProgress) {
  const urls = sthanaMeta.chapters.map((c) => `./data/${c.path}`);
  if (urls.length === 0) return { cached: 0, total: 0 };

  let cache = null;
  if ('caches' in window) {
    cache = await caches.open(RUNTIME_CORPUS_CACHE);
  }

  let cached = 0;
  for (let i = 0; i < urls.length; i++) {
    const url = urls[i];
    try {
      const res = await fetch(url, { cache: 'no-cache' });
      if (res.ok) {
        if (cache) await cache.put(url, res.clone());
        const json = await res.json();
        chapterMemCache.set(url, json);
        cached += 1;
      }
    } catch {
      // Keep going for other chapters
    }
    if (onProgress) onProgress(i + 1, urls.length);
  }
  return { cached, total: urls.length };
}

export async function getCachedChapterSet() {
  const set = new Set();
  if (!('caches' in window)) return set;
  const names = await caches.keys();
  for (const name of names) {
    if (!name.startsWith('ayurveda-')) continue;
    const cache = await caches.open(name);
    const keys = await cache.keys();
    for (const req of keys) {
      const idx = req.url.indexOf('/data/samhita/');
      if (idx !== -1) {
        set.add(req.url.slice(idx + 6)); // "samhita/..."
      }
    }
  }
  return set;
}

export async function clearCorpusCaches() {
  chapterMemCache.clear();
  if (!('caches' in window)) return 0;
  const names = await caches.keys();
  let removed = 0;
  for (const name of names) {
    if (name.startsWith(CORPUS_CACHE_PREFIX)) {
      await caches.delete(name);
      removed += 1;
    }
  }
  return removed;
}
