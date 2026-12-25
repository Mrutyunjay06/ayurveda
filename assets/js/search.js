/**
 * Lightweight Client-Side Search Index per Loaded Sthana
 * Supports canonical verse refs (CS.SU.1.41), Devanagari substring matching
 * (including Sanskrit sandhi leading-vowel → matra matching, e.g. आयुर्वेदः matching यत्रोक्तमायुर्वेदः),
 * and optional IAST transliteration matching. Zero external dependencies.
 */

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
  const q = normalizeQuery(rawQuery);
  if (!q) return [];
  const qFolded = foldDiacritics(q);
  const qSandhi = sandhiVariant(q);

  const results = [];
  for (const item of index) {
    let score = 0;
    if (item.idNorm === q || item.idFolded === qFolded) score = 100;
    else if (item.idNorm.startsWith(q) || item.idFolded.startsWith(qFolded)) score = 80;
    else if (item.idNorm.includes(q) || item.idFolded.includes(qFolded)) score = 60;
    else if (item.devNorm.includes(q)) score = 50;
    else if (qSandhi && item.devNorm.includes(qSandhi)) score = 45;
    else if (item.translitNorm.includes(q)) score = 38;
    else if (qFolded && item.translitFolded.includes(qFolded)) score = 35;
    else if (item.titleEnNorm?.includes(q) || (qFolded && item.titleEnFolded?.includes(qFolded))) score = 25;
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
