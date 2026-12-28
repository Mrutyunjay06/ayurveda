/**
 * Pure Study Tools: SM-2 Shloka Recall Cloze Masking + Charaka Tap-a-Word Gloss Index.
 * Zero DOM or external dependencies so Node unit tests exercise all logic directly.
 * Never mutates source shloka JSON records and never invents definitions.
 */
import { foldDiacritics } from './search.js';

export const SHLOKA_SR_PREFIX = 'shloka::';

export function makeShlokaSrKey(shlokaId) {
  const id = String(shlokaId || '').trim();
  return id.startsWith(SHLOKA_SR_PREFIX) ? id : `${SHLOKA_SR_PREFIX}${id}`;
}

/**
 * Build tap-to-reveal cloze segments for a shloka WITHOUT mutating its stored text.
 * - Multi-line / multi-pada verses: keeps line 0 visible as cue, masks lines 1..N-1.
 * - Single-line aphorisms (e.g. CS.SU.1.1): keeps first half of words visible, masks the rest.
 */
export function buildClozeSegments(shloka, { usePadaBreaks = false } = {}) {
  const padas = Array.isArray(shloka?.pada_breaks)
    ? shloka.pada_breaks.map((p) => String(p || '').trim()).filter(Boolean)
    : [];
  const rawLines = String(shloka?.sanskrit_devanagari || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const lines = usePadaBreaks && padas.length > 0 ? padas : rawLines.length > 0 ? rawLines : padas;

  if (lines.length >= 2) {
    return {
      mode: 'lines',
      segments: lines.map((text, index) => ({
        index,
        text,
        masked: index > 0,
      })),
    };
  }

  // Single-line sutra: split on whitespace so the second half can be recalled
  const single = lines[0] || '';
  const words = single.split(/\s+/).filter(Boolean);
  if (words.length <= 1) {
    return {
      mode: 'words',
      segments: single ? [{ index: 0, text: single, masked: true }] : [],
    };
  }
  const cueCount = Math.max(1, Math.floor(words.length / 2));
  return {
    mode: 'words',
    segments: words.map((text, index) => ({
      index,
      text,
      masked: index >= cueCount,
    })),
  };
}

/* ---- Pure Devanagari -> IAST transliteration for word-gloss lookup ---- */
const DEVA_VOWELS = {
  अ: 'a', आ: 'ā', इ: 'i', ई: 'ī', उ: 'u', ऊ: 'ū',
  ऋ: 'ṛ', ॠ: 'ṝ', ऌ: 'ḷ', ॡ: 'ḹ', ए: 'e', ऐ: 'ai',
  ओ: 'o', औ: 'au',
};

const DEVA_MATRAS = {
  'ा': 'ā', 'ि': 'i', 'ी': 'ī', 'ु': 'u', 'ू': 'ū',
  'ृ': 'ṛ', 'ॄ': 'ṝ', 'ॢ': 'ḷ', 'ॣ': 'ḹ', 'े': 'e',
  'ै': 'ai', 'ो': 'o', 'ौ': 'au',
};

const DEVA_CONSONANTS = {
  क: 'k', ख: 'kh', ग: 'g', घ: 'gh', ङ: 'ṅ',
  च: 'c', छ: 'ch', ज: 'j', झ: 'jh', ञ: 'ñ',
  ट: 'ṭ', ठ: 'ṭh', ड: 'ḍ', ढ: 'ḍh', ण: 'ṇ',
  त: 't', थ: 'th', द: 'd', ध: 'dh', न: 'n',
  प: 'p', फ: 'ph', ब: 'b', भ: 'bh', म: 'm',
  य: 'y', र: 'r', ल: 'l', ळ: 'ḷ', व: 'v',
  श: 'ś', ष: 'ṣ', स: 's', ह: 'h',
};

const DEVA_MODIFIERS = {
  'ं': 'ṃ', 'ः': 'ḥ', 'ँ': 'ṃ', 'ऽ': "'",
};

const VIRAMA = '्';

export function devanagariToIast(input) {
  const s = String(input || '').normalize('NFC');
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch in DEVA_CONSONANTS) {
      out += DEVA_CONSONANTS[ch];
      const next = s[i + 1];
      if (next === VIRAMA) {
        i += 1;
      } else if (next && next in DEVA_MATRAS) {
        out += DEVA_MATRAS[next];
        i += 1;
      } else {
        out += 'a';
      }
    } else if (ch in DEVA_VOWELS) {
      out += DEVA_VOWELS[ch];
    } else if (ch in DEVA_MATRAS) {
      out += DEVA_MATRAS[ch];
    } else if (ch in DEVA_MODIFIERS) {
      out += DEVA_MODIFIERS[ch];
    } else if (ch === '।' || ch === '॥') {
      out += ' ';
    } else if (ch === VIRAMA || ch === '\u200c' || ch === '\u200d') {
      continue;
    } else {
      out += ch;
    }
  }
  return out.replace(/\s+/g, ' ').trim();
}

export function normalizeGlossTerm(term) {
  return String(term || '')
    .toLowerCase()
    .normalize('NFC')
    .replace(/[।॥,.;:!?()[\]{}"“”‘’]/g, '')
    .replace(/['’]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Split a Devanagari line into tokens preserving punctuation and whitespace.
 * Word tokens (`isWord: true`) contain at least one Devanagari letter.
 */
export function tokenizeSanskritLine(line) {
  const text = String(line || '');
  const parts = text.split(/(\s+|[।॥,.;:!?()[\]{}"“”]+|[0-9०-९]+)/);
  return parts
    .filter((p) => p.length > 0)
    .map((part) => ({
      text: part,
      isWord: /[\u0905-\u0939\u0958-\u0961]/.test(part),
    }));
}

/**
 * Build an in-memory lookup index from chapter JSON objects containing
 * `translations.en.word_by_word` (excluding `major_drift` drafts).
 */
export function buildWordGlossIndex(chapters) {
  const exact = new Map();
  const folded = new Map();
  const entries = [];
  const list = Array.isArray(chapters) ? chapters : chapters ? [chapters] : [];

  const pushMap = (map, key, entry) => {
    if (!key) return;
    let bucket = map.get(key);
    if (!bucket) {
      bucket = [];
      map.set(key, bucket);
    }
    bucket.push(entry);
  };

  for (const ch of list) {
    if (!ch || !Array.isArray(ch.shlokas)) continue;
    const chTitle = ch.title_en || `Adhyāya ${ch.adhyaya}`;
    for (const s of ch.shlokas) {
      const en = s?.translations?.en;
      if (!en || en.drift_status === 'major_drift') continue;
      const wbw = en.word_by_word;
      if (!Array.isArray(wbw) || wbw.length === 0) continue;

      for (const item of wbw) {
        const term = String(item?.term || '').trim();
        const gloss = String(item?.gloss || '').trim();
        if (!term || !gloss) continue;
        const norm = normalizeGlossTerm(term);
        const fold = foldDiacritics(norm);
        const entry = {
          term,
          norm,
          fold,
          gloss,
          sourceRef: s.id,
          grantha: s.grantha || ch.grantha || '',
          sthana: s.sthana || ch.sthana || '',
          adhyaya: s.adhyaya ?? ch.adhyaya ?? null,
          chapterTitle: chTitle,
          verificationStatus: en.verification_status || 'draft',
        };
        pushMap(exact, norm, entry);
        pushMap(folded, fold, entry);
        entries.push(entry);
      }
    }
  }

  // Sort entries longest-first for greedy compound/sandhi matching
  entries.sort((a, b) => b.fold.length - a.fold.length);
  return { exact, folded, entries, size: entries.length };
}

function rankGlossMatches(matches, preferredRef) {
  const seen = new Set();
  const unique = [];
  for (const m of matches) {
    const key = `${m.sourceRef}::${m.norm}::${m.gloss}`;
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(m);
  }
  if (preferredRef) {
    unique.sort((a, b) => {
      const ap = a.sourceRef === preferredRef ? 0 : 1;
      const bp = b.sourceRef === preferredRef ? 0 : 1;
      return ap - bp;
    });
  }
  return unique;
}

/**
 * Look up a tapped Sanskrit word against the Charaka `word_by_word` index.
 * Never invents definitions: returns explicit `Draft / Unlisted gloss` when absent.
 */
export function lookupWordGloss(word, index, { preferredRef = null, maxMatches = 6 } = {}) {
  const rawWord = String(word || '').trim();
  const isDeva = /[\u0900-\u097F]/.test(rawWord);
  const queryIast = isDeva ? devanagariToIast(rawWord) : rawWord;
  const norm = normalizeGlossTerm(queryIast);
  const fold = foldDiacritics(norm);

  if (!index || !norm) {
    return {
      found: false,
      matchType: 'none',
      queryWord: rawWord,
      queryIast,
      matches: [],
      status: 'unlisted',
      label: 'Draft / Unlisted gloss',
    };
  }

  // Pass 1: exact normalized IAST match
  const exactHits = index.exact.get(norm);
  if (exactHits && exactHits.length > 0) {
    return {
      found: true,
      matchType: 'exact',
      queryWord: rawWord,
      queryIast,
      matches: rankGlossMatches(exactHits, preferredRef).slice(0, maxMatches),
      status: 'draft',
      label: 'Draft gloss',
    };
  }

  // Pass 2: diacritic-folded match (e.g. m/ṃ, s/ś/ṣ, ā/a)
  const foldedHits = index.folded.get(fold);
  if (foldedHits && foldedHits.length > 0) {
    return {
      found: true,
      matchType: 'folded',
      queryWord: rawWord,
      queryIast,
      matches: rankGlossMatches(foldedHits, preferredRef).slice(0, maxMatches),
      status: 'draft',
      label: 'Draft gloss',
    };
  }

  // Pass 3: compound / sandhi substring match (preferring active verse entries, term len >= 3)
  if (fold.length >= 4) {
    const pool = preferredRef
      ? [
          ...index.entries.filter((e) => e.sourceRef === preferredRef),
          ...index.entries.filter((e) => e.sourceRef !== preferredRef),
        ]
      : index.entries;
    const compoundHits = [];
    const seenTerms = new Set();
    for (const entry of pool) {
      if (entry.fold.length < 3 || entry.fold.includes(' ')) continue;
      if (entry.fold.length > fold.length) continue;
      if (fold.includes(entry.fold) && !seenTerms.has(entry.fold)) {
        seenTerms.add(entry.fold);
        compoundHits.push(entry);
        if (compoundHits.length >= maxMatches) break;
      }
    }
    if (compoundHits.length > 0) {
      return {
        found: true,
        matchType: 'compound',
        queryWord: rawWord,
        queryIast,
        matches: compoundHits,
        status: 'draft',
        label: 'Draft compound match',
      };
    }
  }

  return {
    found: false,
    matchType: 'none',
    queryWord: rawWord,
    queryIast,
    matches: [],
    status: 'unlisted',
    label: 'Draft / Unlisted gloss',
  };
}
