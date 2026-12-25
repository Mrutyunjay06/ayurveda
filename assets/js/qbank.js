/**
 * Q-Bank Manifest & Shard Loader with Offline Caching
 * Uses relative ./data/qbank/ paths for GitHub Pages subpath safety.
 */

const QBANK_CACHE = 'ayurveda-qbank-v1';
let qManifestCache = null;
const shardMemCache = new Map();

export async function loadQBankManifest({ forceRefresh = false } = {}) {
  if (qManifestCache && !forceRefresh) return qManifestCache;
  const res = await fetch('./data/qbank/manifest.json', {
    cache: forceRefresh ? 'no-cache' : 'default',
  });
  if (!res.ok) throw new Error(`Failed to load Q-Bank manifest (HTTP ${res.status})`);
  qManifestCache = await res.json();
  return qManifestCache;
}

export async function loadQBankShard(shardPath) {
  const url = `./data/${shardPath}`;
  if (shardMemCache.has(url)) return shardMemCache.get(url);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Q-Bank shard unavailable (${res.status}): ${shardPath}`);
  const data = await res.json();
  shardMemCache.set(url, data);
  return data;
}

export async function loadAllQuestions({ forceRefresh = false } = {}) {
  const manifest = await loadQBankManifest({ forceRefresh });
  const questions = [];
  for (const shardMeta of manifest.shards || []) {
    try {
      const shard = await loadQBankShard(shardMeta.path);
      for (const q of shard.questions || []) {
        questions.push(q);
      }
    } catch {
      // Skip uncached shards gracefully while offline
    }
  }
  return { manifest, questions };
}

export async function cacheQBankOffline(onProgress) {
  const manifest = await loadQBankManifest();
  const shards = manifest.shards || [];
  let cache = null;
  if ('caches' in window) {
    cache = await caches.open(QBANK_CACHE);
  }
  let cached = 0;
  for (let i = 0; i < shards.length; i++) {
    const url = `./data/${shards[i].path}`;
    try {
      const res = await fetch(url, { cache: 'no-cache' });
      if (res.ok) {
        if (cache) await cache.put(url, res.clone());
        shardMemCache.set(url, await res.json());
        cached += 1;
      }
    } catch {
      // Continue caching remaining shards
    }
    onProgress?.(i + 1, shards.length);
  }
  return { cached, total: shards.length };
}

export async function clearQBankCache() {
  shardMemCache.clear();
  if (!('caches' in window)) return;
  const keys = await caches.keys();
  for (const k of keys) {
    if (k.startsWith('ayurveda-qbank-')) await caches.delete(k);
  }
}
