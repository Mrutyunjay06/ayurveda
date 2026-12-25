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
    for (const s of ch.shlokas || []) {
      entries.push({
        id: s.id,
        idNorm: normalizeQuery(s.id),
        grantha: s.grantha,
        sthana: s.sthana,
        adhyaya: s.adhyaya,
        verse_number: String(s.verse_number),
        title_en: ch.title_en,
        title_sanskrit: ch.title_sanskrit,
        devanagari: s.sanskrit_devanagari,
        devNorm: normalizeQuery(s.sanskrit_devanagari),
        translit: s.transliteration || '',
        translitNorm: normalizeQuery(s.transliteration || ''),
        notesNorm: normalizeQuery(s.notes || ''),
      });
    }
  }
  return entries;
}

export function searchSthanaIndex(index, rawQuery, { limit = 40 } = {}) {
  const q = normalizeQuery(rawQuery);
  if (!q) return [];
  const qSandhi = sandhiVariant(q);

  const results = [];
  for (const item of index) {
    let score = 0;
    if (item.idNorm === q) score = 100;
    else if (item.idNorm.startsWith(q)) score = 80;
    else if (item.idNorm.includes(q)) score = 60;
    else if (item.devNorm.includes(q)) score = 50;
    else if (qSandhi && item.devNorm.includes(qSandhi)) score = 45;
    else if (item.translitNorm.includes(q)) score = 35;
    else if (item.notesNorm.includes(q)) score = 20;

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

export function highlightMatch(text, rawQuery) {
  const safe = escapeHtml(text);
  const q = String(rawQuery || '').trim();
  if (!q) return safe;
  const escapedQ = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const qSandhi = sandhiVariant(q);
  const pattern = qSandhi
    ? `(${escapedQ}|${qSandhi.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`
    : `(${escapedQ})`;
  try {
    return safe.replace(new RegExp(pattern, 'gi'), '<mark>$1</mark>');
  } catch {
    return safe;
  }
}
