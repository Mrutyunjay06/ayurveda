/**
 * Q-Bank Manifest & Atomic SHA-Versioned Shard Loader with Offline Caching
 * Uses relative ./data/qbank/ paths with ?sha=<sha256> keys so a new manifest
 * never mixes with stale cached shards.
 */

const QBANK_CACHE_RE = /^ayurveda-qbank-v/;
const QBANK_CACHE = 'ayurveda-qbank-v1';
let qManifestCache = null;
const shardMemCache = new Map();

export function versionedShardUrl(shardPath, sha256) {
  const base = `./data/${shardPath}`;
  return sha256 ? `${base}?sha=${encodeURIComponent(sha256)}` : base;
}

export async function loadQBankManifest({ forceRefresh = false } = {}) {
  if (qManifestCache && !forceRefresh) return qManifestCache;
  const res = await fetch('./data/qbank/manifest.json', {
    cache: forceRefresh ? 'no-cache' : 'default',
  });
  if (!res.ok) throw new Error(`Failed to load Q-Bank manifest (HTTP ${res.status})`);
  qManifestCache = await res.json();
  return qManifestCache;
}

export async function loadQBankShard(shardPath, sha256 = null) {
  const url = versionedShardUrl(shardPath, sha256);
  if (shardMemCache.has(url)) return shardMemCache.get(url);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Q-Bank shard unavailable (${res.status}): ${shardPath}`);
  const data = await res.json();
  shardMemCache.set(url, data);
  return data;
}

export async function loadAllQuestions({ forceRefresh = false, concurrency = 8 } = {}) {
  const manifest = await loadQBankManifest({ forceRefresh });
  const shards = manifest.shards || [];
  const results = new Array(shards.length);
  let loadedShards = 0;
  let nextIdx = 0;
  const workerCount = Math.max(1, Math.min(concurrency, shards.length || 1));

  async function worker() {
    while (nextIdx < shards.length) {
      const i = nextIdx++;
      const shardMeta = shards[i];
      try {
        const shard = await loadQBankShard(shardMeta.path, shardMeta.sha256);
        results[i] = shard.questions || [];
        loadedShards += 1;
      } catch {
        // Skip uncached shards gracefully while offline
        results[i] = [];
      }
    }
  }

  await Promise.all(Array.from({ length: workerCount }, () => worker()));
  const questions = [];
  for (const list of results) {
    if (list) {
      for (const q of list) questions.push(q);
    }
  }
  return {
    manifest,
    questions,
    loadedShards,
    totalShards: shards.length,
    isComplete: loadedShards === shards.length,
  };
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
    const meta = shards[i];
    const url = versionedShardUrl(meta.path, meta.sha256);
    try {
      const res = await fetch(url, { cache: 'no-cache' });
      if (res.ok) {
        if (cache) {
          await cache.put(url, res.clone());
          const baseSuffix = `/data/${meta.path}`;
          const existingKeys = await cache.keys();
          for (const req of existingKeys) {
            const parsed = new URL(req.url);
            if (parsed.pathname.endsWith(baseSuffix) && req.url !== new URL(url, location.href).href) {
              await cache.delete(req);
            }
          }
        }
        shardMemCache.set(url, await res.json());
        cached += 1;
      }
    } catch {
      // Keep going for remaining shards; preserve existing cached copy on failure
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
    if (QBANK_CACHE_RE.test(k)) await caches.delete(k);
  }
}
