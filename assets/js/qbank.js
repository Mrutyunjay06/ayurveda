/**
 * Q-Bank Manifest & Atomic SHA-Versioned Shard Loader with Offline Caching
 * Uses relative ./data/qbank/ paths with ?sha=<sha256> keys so a new manifest
 * never mixes with stale cached shards.
 */

const QBANK_CACHE_RE = /^ayurveda-qbank-v/;
const QBANK_CACHE = 'ayurveda-qbank-v1';
let qManifestCache = null;
const shardMemCache = new Map();
const questionShardMeta = new WeakMap();

export const CANONICAL_GRANTHA_ORDER = Object.freeze([
  'CS', 'SS', 'AH', 'AS', 'MN', 'SH', 'BH', 'BP',
  'CD', 'SY', 'RR', 'RA', 'RK', 'RH', 'KK', 'AY', 'RN', 'DN', 'MP',
]);

export const CANONICAL_STHANA_ORDER = Object.freeze({
  CS: ['SU', 'NI', 'VI', 'SA', 'IN', 'CI', 'KA', 'SI'],
  SS: ['SU', 'NI', 'SA', 'CI', 'KA', 'UT'],
  AH: ['SU', 'SA', 'NI', 'CI', 'KS', 'UT'],
  AS: ['SU', 'SA', 'NI', 'CI', 'KA', 'UT'],
  MN: ['NI'],
  SH: ['PU', 'MA', 'UT'],
  BH: ['SU', 'NI', 'VI', 'SA', 'IN', 'CI', 'KA', 'SI'],
  BP: ['NI'],
  CD: ['AD'],
  SY: ['AD'],
  RR: ['AD'],
  RA: ['PA'],
  RK: ['UP'],
  RH: ['AV'],
  KK: ['PA'],
  AY: ['SU'],
  RN: ['VA'],
  DN: ['VA'],
  MP: ['VA'],
});

const GRANTHA_LABELS = Object.freeze({
  CS: 'Charaka Saṃhitā',
  SS: 'Suśruta Saṃhitā',
  AH: 'Aṣṭāṅga Hṛdaya',
  AS: 'Aṣṭāṅga Saṅgraha',
  MN: 'Mādhava Nidāna',
  SH: 'Śārṅgadhara Saṃhitā',
  BH: 'Bhela Saṃhitā',
  BP: 'Bhāvaprakāśa Nighaṇṭu',
  CD: 'Cakradatta',
  SY: 'Siddhayoga',
  RR: 'Rasa Ratna Samuccaya',
  RA: 'Rasārṇava',
  RK: 'Rasaratnākara',
  RH: 'Rasa Hṛdaya Tantra',
  KK: 'Kalyāṇakāraka',
  AY: 'Āyurvedasūtram',
  RN: 'Rāja Nighaṇṭu',
  DN: 'Dhanvantari Nighaṇṭu',
  MP: 'Madanapāla Nighaṇṭu',
});

const EXAM_LABELS = Object.freeze({
  aiapget: 'AIAPGET',
  'bhu-ret': 'BHU RET',
  'state-psc': 'State PSC',
  'ugc-net': 'UGC NET',
  upsc: 'UPSC MO',
});

export function versionedShardUrl(shardPath, sha256) {
  const base = `./data/${shardPath}`;
  return sha256 ? `${base}?sha=${encodeURIComponent(sha256)}` : base;
}

export function getQuestionShardMeta(question) {
  return question && typeof question === 'object' ? questionShardMeta.get(question) || null : null;
}

export function getPrimaryShlokaRef(question) {
  const refs = question?.shloka_refs;
  if (!Array.isArray(refs)) return null;
  for (const item of refs) {
    const raw = typeof item === 'string' ? item : item?.ref || item?.id || item?.shloka_ref;
    if (typeof raw === 'string' && raw.trim()) return raw.trim();
  }
  return null;
}

export function isQuestionLinked(question) {
  return Boolean(getPrimaryShlokaRef(question));
}

export function parseShlokaRef(ref) {
  if (typeof ref !== 'string') return null;
  const trimmed = ref.trim();
  if (!trimmed) return null;
  const parts = trimmed.split('.');
  if (parts.length < 3) return null;
  const granthaCode = parts[0].toUpperCase();
  const sthanaCode = parts[1].toUpperCase();
  const adhyayaMatch = String(parts[2]).match(/^(\d+)(?:-(.+))?$/);
  const adhyaya = adhyayaMatch ? Number.parseInt(adhyayaMatch[1], 10) : Number.POSITIVE_INFINITY;
  const rawVerse = parts[3] ? String(parts[3]) : '';
  const verseMatch = rawVerse.match(/^(\d+)(?:[-–.](.+))?$/);
  const verseNum = verseMatch ? Number.parseInt(verseMatch[1], 10) : Number.POSITIVE_INFINITY;
  const verseSubRaw = verseMatch?.[2] || adhyayaMatch?.[2] || '';
  const verseSubNum = /^\d+$/.test(verseSubRaw) ? Number.parseInt(verseSubRaw, 10) : null;
  return { ref: trimmed, granthaCode, sthanaCode, adhyaya, verseNum, verseSub: verseSubRaw, verseSubNum };
}

function getGranthaRank(code, manifest = null) {
  if (manifest?.granthas) {
    const idx = manifest.granthas.findIndex((g) => g.code === code);
    if (idx >= 0) return idx;
  }
  const fallbackIdx = CANONICAL_GRANTHA_ORDER.indexOf(code);
  return fallbackIdx >= 0 ? fallbackIdx : CANONICAL_GRANTHA_ORDER.length + 100;
}

function getSthanaRank(granthaCode, sthanaCode, manifest = null) {
  if (manifest?.granthas) {
    const g = manifest.granthas.find((item) => item.code === granthaCode);
    if (g?.sthanas) {
      const idx = g.sthanas.findIndex((s) => s.code === sthanaCode);
      if (idx >= 0) return idx;
    }
  }
  const order = CANONICAL_STHANA_ORDER[granthaCode] || [];
  const fallbackIdx = order.indexOf(sthanaCode);
  return fallbackIdx >= 0 ? fallbackIdx : order.length + 100;
}

export function getGranthaDisplayTitle(code, manifest = null) {
  if (manifest?.granthas) {
    const g = manifest.granthas.find((item) => item.code === code);
    if (g?.title_en) return g.title_en.replace(/\s*\(PARTIAL:.*\)$/i, '');
  }
  return GRANTHA_LABELS[code] || code;
}

function normalizeExamKey(question) {
  const meta = getQuestionShardMeta(question);
  const raw = meta?.exam || question?.exam || question?.exam_tracks?.[0] || 'general';
  const k = String(raw).toLowerCase().replace(/[_\s]+/g, '-');
  if (k === 'upsc-mo') return 'upsc';
  if (k === 'ugcnet') return 'ugc-net';
  return k;
}

export function getExamDisplayLabel(examKey) {
  return EXAM_LABELS[examKey] || String(examKey || 'General').toUpperCase();
}

function getShardSortKey(question) {
  const meta = getQuestionShardMeta(question);
  return String(meta?.title || meta?.subject || meta?.path || question?.state_psc_tag || question?.subject || '');
}

/** Pure deterministic comparator: grantha -> canonical sthana -> numeric adhyaya -> verse; unlinked last. */
export function compareBySamhita(a, b, manifest = null) {
  const pa = parseShlokaRef(getPrimaryShlokaRef(a));
  const pb = parseShlokaRef(getPrimaryShlokaRef(b));
  if (pa && !pb) return -1;
  if (!pa && pb) return 1;
  if (pa && pb) {
    const ga = getGranthaRank(pa.granthaCode, manifest);
    const gb = getGranthaRank(pb.granthaCode, manifest);
    if (ga !== gb) return ga - gb;
    if (pa.granthaCode !== pb.granthaCode) return pa.granthaCode.localeCompare(pb.granthaCode);

    const sa = getSthanaRank(pa.granthaCode, pa.sthanaCode, manifest);
    const sb = getSthanaRank(pb.granthaCode, pb.sthanaCode, manifest);
    if (sa !== sb) return sa - sb;
    if (pa.sthanaCode !== pb.sthanaCode) return pa.sthanaCode.localeCompare(pb.sthanaCode);

    if (pa.adhyaya !== pb.adhyaya) return pa.adhyaya - pb.adhyaya;
    if (pa.verseNum !== pb.verseNum) return pa.verseNum - pb.verseNum;

    if (pa.verseSubNum !== null && pb.verseSubNum !== null && pa.verseSubNum !== pb.verseSubNum) {
      return pa.verseSubNum - pb.verseSubNum;
    }
    if (pa.verseSub !== pb.verseSub) return pa.verseSub.localeCompare(pb.verseSub);
  }
  return String(a?.id || '').localeCompare(String(b?.id || ''));
}

/** Pure deterministic comparator: source/exam -> descending year (undated last) -> shard/paper -> id. */
export function compareByExamYear(a, b) {
  const ea = normalizeExamKey(a);
  const eb = normalizeExamKey(b);
  const la = getExamDisplayLabel(ea);
  const lb = getExamDisplayLabel(eb);
  if (la !== lb) return la.localeCompare(lb);

  const ya = Number.isFinite(Number(a?.year)) && a?.year ? Number(a.year) : -1;
  const yb = Number.isFinite(Number(b?.year)) && b?.year ? Number(b.year) : -1;
  if (ya !== yb) return yb - ya;

  const pa = getShardSortKey(a);
  const pb = getShardSortKey(b);
  if (pa !== pb) return pa.localeCompare(pb);

  return String(a?.id || '').localeCompare(String(b?.id || ''));
}

/** Pure deterministic comparator: subject -> Samhita order -> id. */
export function compareBySubject(a, b, manifest = null) {
  const sa = String(a?.subject || 'general').toLowerCase();
  const sb = String(b?.subject || 'general').toLowerCase();
  if (sa !== sb) return sa.localeCompare(sb);
  return compareBySamhita(a, b, manifest);
}

export function filterQuestionsByLinkStatus(questions, linkFilter = 'all') {
  if (!Array.isArray(questions)) return [];
  if (linkFilter === 'linked') return questions.filter((q) => isQuestionLinked(q));
  if (linkFilter === 'unlinked') return questions.filter((q) => !isQuestionLinked(q));
  return questions.slice();
}

function formatSubjectTitle(subject) {
  const raw = String(subject || 'general').trim();
  if (!raw) return 'General';
  return raw
    .split(/[-_]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function groupQuestions(questions, { groupBy = 'samhita', linkFilter = 'all', manifest = null } = {}) {
  const filtered = filterQuestionsByLinkStatus(questions, linkFilter);
  const sorted =
    groupBy === 'exam'
      ? filtered.sort(compareByExamYear)
      : groupBy === 'subject'
        ? filtered.sort((a, b) => compareBySubject(a, b, manifest))
        : filtered.sort((a, b) => compareBySamhita(a, b, manifest));

  const map = new Map();
  const ensureGroup = (key, title, subtitle = '') => {
    let g = map.get(key);
    if (!g) {
      g = { key, title, subtitle, count: 0, linkedCount: 0, items: [] };
      map.set(key, g);
    }
    return g;
  };

  for (const q of sorted) {
    const linked = isQuestionLinked(q);
    let grp;
    if (groupBy === 'exam') {
      const ek = normalizeExamKey(q);
      const yr = Number.isFinite(Number(q?.year)) && q?.year ? String(q.year) : 'Undated';
      const label = getExamDisplayLabel(ek);
      grp = ensureGroup(`exam::${ek}::${yr}`, `${label} · ${yr}`, yr === 'Undated' ? 'No official year' : label);
    } else if (groupBy === 'subject') {
      const sk = String(q?.subject || 'general').toLowerCase();
      grp = ensureGroup(`subject::${sk}`, formatSubjectTitle(sk), 'By subject');
    } else {
      const parsed = parseShlokaRef(getPrimaryShlokaRef(q));
      if (parsed) {
        grp = ensureGroup(
          `samhita::${parsed.granthaCode}`,
          getGranthaDisplayTitle(parsed.granthaCode, manifest),
          parsed.granthaCode
        );
      } else {
        grp = ensureGroup('samhita::unlinked', 'Unlinked / General', 'No linked verse');
      }
    }
    grp.items.push(q);
    grp.count += 1;
    if (linked) grp.linkedCount += 1;
  }

  return Array.from(map.values());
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
        const list = shard.questions || [];
        for (const q of list) {
          if (q && typeof q === 'object') {
            questionShardMeta.set(q, {
              exam: shardMeta.exam,
              subject: shardMeta.subject,
              title: shardMeta.title,
              path: shardMeta.path,
            });
          }
        }
        results[i] = list;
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
