/**
 * Lightweight Client-Side Search Index per Loaded Sthana
 * Supports canonical verse refs (CS.SU.1.41), Devanagari substring matching
 * (including Sanskrit sandhi leading-vowel → matra matching, e.g. आयुर्वेदः matching यत्रोक्तमायुर्वेदः),
 * and offline IAST/ASCII transliteration matching via vendored MIT Sanscript.
 */
import Sanscript from './vendor/sanscript.js';
import MiniSearch from './vendor/minisearch.js';

const DEVA_LEADING_VOWEL_TO_MATRA = new Map([
  ['आ', 'ा'],
  ['इ', 'ि'],
  ['ई', 'ी'],
  ['उ', 'ु'],
  ['ऊ', 'ू'],
  ['ऋ', 'ृ'],
  ['ए', 'े'],
  ['ऐ', 'ै'],
  ['ओ', 'ो'],
  ['औ', 'ौ'],
]);

export function normalizeQuery(str) {
  return String(str || '')
    .normalize('NFC')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Strips Latin combining diacritics (U+0300-U+036F) so plain ASCII queries
 * like "dirgha", "susruta", "ayurveda" match IAST text like "dīrgha",
 * "suśruta", "āyurveda". Leaves Devanagari vowel signs/virama untouched.
 */
export function foldDiacritics(str) {
  return normalizeQuery(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .normalize('NFC');
}

/**
 * Produces an optional sandhi-relaxed variant for a Devanagari query starting
 * with an independent vowel (e.g. "आयुर्वेदः" -> "ायुर्वेदः") so compound/sandhi
 * words like "यत्रोक्तमायुर्वेदः" still match cleanly.
 */
function sandhiVariant(q) {
  if (!q || q.length < 2) return null;
  const first = q[0];
  if (DEVA_LEADING_VOWEL_TO_MATRA.has(first)) {
    return DEVA_LEADING_VOWEL_TO_MATRA.get(first) + q.slice(1);
  }
  return null;
}

const DEVA_VOWELS_SIMPLE = {
  अ: 'a', आ: 'ā', इ: 'i', ई: 'ī', उ: 'u', ऊ: 'ū',
  ऋ: 'ṛ', ॠ: 'ṝ', ऌ: 'ḷ', ॡ: 'ḹ', ए: 'e', ऐ: 'ai',
  ओ: 'o', औ: 'au',
};

const DEVA_MATRAS_SIMPLE = {
  'ा': 'ā', 'ि': 'i', 'ी': 'ī', 'ु': 'u', 'ू': 'ū',
  'ृ': 'ṛ', 'ॄ': 'ṝ', 'ॢ': 'ḷ', 'ॣ': 'ḹ', 'े': 'e',
  'ै': 'ai', 'ो': 'o', 'ौ': 'au',
};

const DEVA_CONSONANTS_SIMPLE = {
  क: 'k', ख: 'kh', ग: 'g', घ: 'gh', ङ: 'ṅ',
  च: 'c', छ: 'ch', ज: 'j', झ: 'jh', ञ: 'ñ',
  ट: 'ṭ', ठ: 'ṭh', ड: 'ḍ', ढ: 'ḍh', ण: 'ṇ',
  त: 't', थ: 'th', द: 'd', ध: 'dh', न: 'n',
  प: 'p', फ: 'ph', ब: 'b', भ: 'bh', म: 'm',
  य: 'y', र: 'r', ल: 'l', ळ: 'ḷ', व: 'v',
  श: 'ś', ष: 'ṣ', स: 's', ह: 'h',
};

const DEVA_MODIFIERS_SIMPLE = {
  'ं': 'ṃ', 'ः': 'ḥ', 'ँ': 'ṃ', 'ऽ': "'",
};

function devanagariToIastSimple(input) {
  const s = String(input || '').normalize('NFC');
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch in DEVA_CONSONANTS_SIMPLE) {
      out += DEVA_CONSONANTS_SIMPLE[ch];
      const next = s[i + 1];
      if (next === '्') {
        i += 1;
      } else if (next && next in DEVA_MATRAS_SIMPLE) {
        out += DEVA_MATRAS_SIMPLE[next];
        i += 1;
      } else {
        out += 'a';
      }
    } else if (ch in DEVA_VOWELS_SIMPLE) {
      out += DEVA_VOWELS_SIMPLE[ch];
    } else if (ch in DEVA_MATRAS_SIMPLE) {
      out += DEVA_MATRAS_SIMPLE[ch];
    } else if (ch in DEVA_MODIFIERS_SIMPLE) {
      out += DEVA_MODIFIERS_SIMPLE[ch];
    } else if (ch === '।' || ch === '॥') {
      out += ' ';
    } else if (ch === '्' || ch === '\u200c' || ch === '\u200d') {
      continue;
    } else {
      out += ch;
    }
  }
  return out.replace(/\s+/g, ' ').trim();
}

function devanagariToIast(input) {
  const s = String(input || '').normalize('NFC');
  try {
    return Sanscript.t(s, 'devanagari', 'iast').replace(/[।॥]/g, ' ').replace(/\s+/g, ' ').trim();
  } catch {
    return devanagariToIastSimple(s);
  }
}

function translitToDevanagari(input, { hasDiacritics = false } = {}) {
  const s = String(input || '').normalize('NFC').trim();
  if (!s || /[\u0900-\u097F]/.test(s)) return '';
  try {
    const out = Sanscript.t(s, hasDiacritics ? 'iast' : 'itrans', 'devanagari');
    return /[\u0900-\u097F]/.test(out) ? normalizeQuery(out) : '';
  } catch {
    return '';
  }
}

/**
 * Sanskrit-aware normalisation producing Devanagari, sandhi-relaxed, IAST,
 * stripped-diacritic ASCII, and tokenised search variants without mutating
 * source text. Powered by vendored MIT @indic-transliteration/sanscript.
 */
export function normalizeSanskritVariants(str) {
  const raw = String(str ?? '');
  const normalized = normalizeQuery(raw);
  const hasDevanagari = /[\u0900-\u097F]/.test(normalized);
  const folded = foldDiacritics(normalized);
  const hasDiacritics = normalized !== folded;
  const devanagari = hasDevanagari ? normalized : translitToDevanagari(normalized, { hasDiacritics });
  const sandhi = hasDevanagari ? sandhiVariant(normalized) : (devanagari ? sandhiVariant(devanagari) : null);
  const iast = hasDevanagari ? normalizeQuery(devanagariToIast(normalized)) : normalized;
  const iastFolded = foldDiacritics(iast);
  const sibilantFolded = iastFolded.includes('sh') ? iastFolded.replace(/sh/g, 's') : '';
  const variants = Array.from(
    new Set([normalized, folded, devanagari, sandhi, iast, iastFolded, sibilantFolded].filter(Boolean))
  );
  const tokens = Array.from(
    new Set(
      iastFolded
        .replace(/[।॥,.;:!?()[\]{}"“”'’|/\\-]+/g, ' ')
        .split(/\s+/)
        .filter(Boolean)
    )
  );
  return {
    raw,
    normalized,
    folded,
    devanagari,
    sandhi,
    iast,
    iastFolded,
    sibilantFolded,
    variants,
    tokens,
    hasDevanagari,
    hasDiacritics,
  };
}


export function buildSthanaIndex(chapters) {
  const entries = [];
  for (const ch of chapters) {
    const titleEnNorm = normalizeQuery(ch.title_en);
    const titleEnFolded = foldDiacritics(ch.title_en);
    for (const s of ch.shlokas || []) {
      const translit = s.transliteration || '';
      const notes = s.notes || '';
      entries.push({
        id: s.id,
        idNorm: normalizeQuery(s.id),
        idFolded: foldDiacritics(s.id),
        grantha: s.grantha,
        sthana: s.sthana,
        adhyaya: s.adhyaya,
        verse_number: String(s.verse_number),
        title_en: ch.title_en,
        titleEnNorm,
        titleEnFolded,
        title_sanskrit: ch.title_sanskrit,
        devanagari: s.sanskrit_devanagari,
        devNorm: normalizeQuery(s.sanskrit_devanagari),
        translit,
        translitNorm: normalizeQuery(translit),
        translitFolded: foldDiacritics(translit),
        notesNorm: normalizeQuery(notes),
        notesFolded: foldDiacritics(notes),
      });
    }
  }
  return entries;
}

export function searchSthanaIndex(index, rawQuery, { limit = 40 } = {}) {
  const qv = normalizeSanskritVariants(rawQuery);
  const q = qv.normalized;
  if (!q) return [];
  const qFolded = qv.folded;
  const qDeva = !qv.hasDevanagari ? qv.devanagari : '';
  const qSandhi = qv.sandhi;
  const qIastFolded = qv.hasDevanagari ? qv.iastFolded : '';
  const qSibilant = qv.sibilantFolded;

  const results = [];
  for (const item of index) {
    let score = 0;
    if (item.idNorm === q || item.idFolded === qFolded) score = 100;
    else if (item.idNorm.startsWith(q) || item.idFolded.startsWith(qFolded)) score = 80;
    else if (item.idNorm.includes(q) || item.idFolded.includes(qFolded)) score = 60;
    else if (item.devNorm.includes(q)) score = 50;
    else if (qDeva && item.devNorm.includes(qDeva)) score = 47;
    else if (qSandhi && item.devNorm.includes(qSandhi)) score = 45;
    else if (item.translitNorm.includes(q)) score = 38;
    else if (qFolded && item.translitFolded.includes(qFolded)) score = 35;
    else if (qIastFolded && item.translitFolded.includes(qIastFolded)) score = 32;
    else if (qSibilant && item.translitFolded.includes(qSibilant)) score = 30;
    else if (
      item.titleEnNorm?.includes(q) ||
      (qFolded && item.titleEnFolded?.includes(qFolded)) ||
      (qSibilant && item.titleEnFolded?.includes(qSibilant))
    ) score = 25;
    else if (item.notesNorm.includes(q) || (qFolded && item.notesFolded.includes(qFolded))) score = 20;

    if (score > 0) {
      results.push({ ...item, score });
    }
  }

  results.sort((a, b) => b.score - a.score || a.adhyaya - b.adhyaya);
  return results.slice(0, limit);
}

export function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function buildFoldedWithMap(rawText) {
  let folded = '';
  const starts = [];
  const ends = [];
  let offset = 0;
  for (const ch of rawText) {
    const chLen = ch.length;
    const stripped = ch
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
    for (let i = 0; i < stripped.length; i++) {
      folded += stripped[i];
      starts.push(offset);
      ends.push(offset + chLen);
    }
    offset += chLen;
  }
  return { folded, starts, ends };
}

export function highlightMatch(text, rawQuery) {
  const raw = String(text ?? '');
  const q = normalizeQuery(rawQuery);
  if (!q) return escapeHtml(raw);

  const qFolded = foldDiacritics(q);
  const qSandhi = sandhiVariant(q);

  // Collect raw character ranges to wrap in <mark>, then HTML-escape each slice.
  const ranges = [];
  const collectSubstringRanges = (haystack, needle, starts = null, ends = null) => {
    if (!needle) return;
    let from = 0;
    while (from < haystack.length) {
      const idx = haystack.indexOf(needle, from);
      if (idx === -1) break;
      const start = starts ? starts[idx] : idx;
      const end = ends ? ends[idx + needle.length - 1] : idx + needle.length;
      if (end > start) ranges.push([start, end]);
      from = idx + needle.length;
    }
  };

  if (qSandhi) {
    const rawLower = raw.toLowerCase();
    collectSubstringRanges(rawLower, q);
    collectSubstringRanges(rawLower, qSandhi);
  }
  if (ranges.length === 0 && qFolded) {
    const { folded, starts, ends } = buildFoldedWithMap(raw);
    collectSubstringRanges(folded, qFolded, starts, ends);
  }
  if (ranges.length === 0) return escapeHtml(raw);

  ranges.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  const merged = [];
  for (const [s, e] of ranges) {
    if (merged.length && s <= merged[merged.length - 1][1]) {
      merged[merged.length - 1][1] = Math.max(merged[merged.length - 1][1], e);
    } else {
      merged.push([s, e]);
    }
  }

  let out = '';
  let cursor = 0;
  for (const [s, e] of merged) {
    if (s > cursor) out += escapeHtml(raw.slice(cursor, s));
    out += `<mark>${escapeHtml(raw.slice(s, e))}</mark>`;
    cursor = e;
  }
  if (cursor < raw.length) out += escapeHtml(raw.slice(cursor));
  return out;
}

/* ---- Per-text MiniSearch Offline Index (lazy, LRU-bounded) ---- */
const MAX_MINISEARCH_SHARDS = 4;
const miniSearchCache = new Map(); // granthaId -> { ms, docs }
let searchManifestCache = null;

function createMiniSearchOptions() {
  return {
    fields: ['t'],
    storeFields: ['s', 'a', 'd'],
    tokenize: (text) =>
      String(text || '')
        .split(/[\s।॥,.;:!?()[\]{}"“”'’|/\\-]+/)
        .filter((tok) => tok.length >= 2),
    processTerm: (term) => foldDiacritics(term),
  };
}

export async function loadSearchIndexManifest({ fetchFn = globalThis.fetch } = {}) {
  if (searchManifestCache) return searchManifestCache;
  const res = await fetchFn('./assets/data/search/manifest.json');
  if (!res.ok) throw new Error(`Failed to load search manifest (HTTP ${res.status})`);
  searchManifestCache = await res.json();
  return searchManifestCache;
}

export async function loadGranthaSearchIndex(granthaId, { fetchFn = globalThis.fetch } = {}) {
  const key = String(granthaId || '').trim();
  if (!key) return null;
  if (miniSearchCache.has(key)) {
    const hit = miniSearchCache.get(key);
    miniSearchCache.delete(key);
    miniSearchCache.set(key, hit);
    return hit;
  }
  const manifest = await loadSearchIndexManifest({ fetchFn });
  const meta = (manifest?.indices || []).find((i) => i.id === key);
  if (!meta) return null;
  const res = await fetchFn(`./${meta.path}`);
  if (!res.ok) throw new Error(`Failed to load search index for ${key} (HTTP ${res.status})`);
  const json = await res.json();
  const ms = MiniSearch.loadJS(json, createMiniSearchOptions());
  const entry = { id: key, meta, ms };
  miniSearchCache.set(key, entry);
  while (miniSearchCache.size > MAX_MINISEARCH_SHARDS) {
    const oldest = miniSearchCache.keys().next().value;
    miniSearchCache.delete(oldest);
  }
  return entry;
}

export function searchGranthaMiniSearch(indexEntry, rawQuery, { limit = 30 } = {}) {
  if (!indexEntry?.ms) return [];
  const qv = normalizeSanskritVariants(rawQuery);
  if (!qv.normalized) return [];
  const queries = Array.from(
    new Set([qv.iastFolded, qv.folded, qv.sibilantFolded].filter(Boolean))
  );
  const seen = new Map();
  for (const q of queries) {
    const hits = indexEntry.ms.search(q, { prefix: true });
    for (const h of hits) {
      const prev = seen.get(h.id);
      if (!prev || h.score > prev.score) {
        seen.set(h.id, {
          id: h.id,
          grantha: indexEntry.id,
          sthana: h.s,
          adhyaya: h.a,
          devanagari: h.d || '',
          score: h.score,
        });
      }
    }
  }
  return [...seen.values()].sort((a, b) => b.score - a.score || a.adhyaya - b.adhyaya).slice(0, limit);
}

export function clearMiniSearchCache() {
  miniSearchCache.clear();
  searchManifestCache = null;
}

