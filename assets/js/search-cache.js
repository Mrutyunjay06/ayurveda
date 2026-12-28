/**
 * Bounded Lazy Shard-Scoped Search Cache (LRU + Byte Budget)
 *
 * Indexes individual grantha/sthana shards strictly on demand instead of
 * eagerly indexing all 86,640 shlokas into IndexedDB on startup. Explicit
 * shard-count and estimated UTF-16 byte bounds keep mid-range Android devices
 * well within memory and storage budgets. Zero external dependencies.
 */

export const DEFAULT_MAX_SEARCH_SHARDS = 6;
export const DEFAULT_MAX_SEARCH_BYTES = 6 * 1024 * 1024; // 6 MiB

const STRING_FIELDS = [
  'id',
  'idNorm',
  'idFolded',
  'grantha',
  'sthana',
  'verse_number',
  'title_en',
  'titleEnNorm',
  'titleEnFolded',
  'title_sanskrit',
  'devanagari',
  'devNorm',
  'translit',
  'translitNorm',
  'translitFolded',
  'notesNorm',
  'notesFolded',
];

const PER_ENTRY_OVERHEAD_BYTES = 192;

/**
 * Fast deterministic byte estimate for a built shard index array without
 * paying JSON.stringify allocation cost on every shard build.
 */
export function estimateIndexBytes(entries) {
  if (!Array.isArray(entries) || entries.length === 0) return 0;
  let total = 0;
  for (let i = 0; i < entries.length; i++) {
    const item = entries[i];
    if (!item || typeof item !== 'object') {
      total += 32;
      continue;
    }
    let chars = 0;
    for (let j = 0; j < STRING_FIELDS.length; j++) {
      const val = item[STRING_FIELDS[j]];
      if (typeof val === 'string') chars += val.length;
    }
    // UTF-16 code units (2 bytes) plus fixed per-entry JS object overhead
    total += chars * 2 + PER_ENTRY_OVERHEAD_BYTES;
  }
  return total;
}

/**
 * Create an in-memory LRU cache bounded by both `maxShards` and `maxBytes`.
 * Keys are promoted to MRU on `get()` and `set()`, and evicted strictly oldest-first.
 */
export function createShardSearchCache({
  maxShards = DEFAULT_MAX_SEARCH_SHARDS,
  maxBytes = DEFAULT_MAX_SEARCH_BYTES,
} = {}) {
  const shardLimit = Math.max(1, Number.isFinite(maxShards) ? Math.floor(maxShards) : DEFAULT_MAX_SEARCH_SHARDS);
  const byteLimit = Math.max(0, Number.isFinite(maxBytes) ? Math.floor(maxBytes) : DEFAULT_MAX_SEARCH_BYTES);

  const map = new Map(); // key -> { entries, bytes, builtAt }
  const inFlight = new Map(); // key -> Promise
  let totalBytes = 0;
  let hits = 0;
  let misses = 0;
  let evictions = 0;
  let oversizedSkips = 0;
  let generation = 0;

  const evictOldest = () => {
    const oldestKey = map.keys().next().value;
    if (oldestKey === undefined) return false;
    const old = map.get(oldestKey);
    map.delete(oldestKey);
    totalBytes = Math.max(0, totalBytes - (old?.bytes || 0));
    evictions += 1;
    return true;
  };

  const evictToFit = (incomingBytes = 0) => {
    while (map.size > 0 && (map.size >= shardLimit || (byteLimit > 0 && totalBytes + incomingBytes > byteLimit))) {
      if (!evictOldest()) break;
    }
  };

  function has(key) {
    return map.has(String(key));
  }

  function get(key) {
    const k = String(key);
    const rec = map.get(k);
    if (!rec) {
      misses += 1;
      return null;
    }
    // Promote to MRU by re-inserting at the tail of the Map
    map.delete(k);
    map.set(k, rec);
    hits += 1;
    return rec.entries;
  }

  function set(key, entries, byteSize) {
    const k = String(key);
    const list = Array.isArray(entries) ? entries : [];
    const bytes = Number.isFinite(byteSize) && byteSize >= 0
      ? Math.floor(byteSize)
      : estimateIndexBytes(list);

    if (map.has(k)) {
      const prev = map.get(k);
      map.delete(k);
      totalBytes = Math.max(0, totalBytes - (prev?.bytes || 0));
    }

    if (byteLimit > 0 && bytes > byteLimit) {
      // Do not pin an oversized single shard that would blow the memory budget.
      // Still return false so callers know it was skipped rather than cached.
      oversizedSkips += 1;
      return false;
    }

    evictToFit(bytes);
    map.set(k, { entries: list, bytes, builtAt: Date.now() });
    totalBytes += bytes;
    return true;
  }

  async function getOrBuild(key, buildFn, { byteSize } = {}) {
    const k = String(key);
    const cached = get(k);
    if (cached !== null) return cached;

    if (inFlight.has(k)) return inFlight.get(k);

    const startGen = generation;
    const promise = Promise.resolve()
      .then(() => buildFn())
      .then((entries) => {
        const list = Array.isArray(entries) ? entries : [];
        // Only cache if clear() was not called while the build was in flight
        if (generation === startGen) {
          set(k, list, byteSize);
        }
        return list;
      })
      .finally(() => {
        if (inFlight.get(k) === promise) {
          inFlight.delete(k);
        }
      });

    inFlight.set(k, promise);
    return promise;
  }

  function remove(key) {
    const k = String(key);
    const rec = map.get(k);
    if (!rec) return false;
    map.delete(k);
    totalBytes = Math.max(0, totalBytes - (rec.bytes || 0));
    return true;
  }

  function clear() {
    map.clear();
    inFlight.clear();
    totalBytes = 0;
    generation += 1;
  }

  function keys() {
    return Array.from(map.keys());
  }

  function stats() {
    let entryCount = 0;
    for (const rec of map.values()) {
      entryCount += rec.entries.length;
    }
    return {
      shardCount: map.size,
      entryCount,
      approxBytes: totalBytes,
      maxShards: shardLimit,
      maxBytes: byteLimit,
      hits,
      misses,
      evictions,
      oversizedSkips,
    };
  }

  return {
    has,
    get,
    set,
    getOrBuild,
    delete: remove,
    clear,
    keys,
    stats,
  };
}
