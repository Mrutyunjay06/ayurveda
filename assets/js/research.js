/**
 * Pure Research Layer v1 Helpers (zero DOM dependencies, Node-testable)
 * - Formatted citations
 * - Copyable/downloadable JSON error reports (read-only; never mutates corpus)
 * - Local-first research collection JSON export
 * - Schema declarations for planned commentaries & dravya glossary layers
 */

const GRANTHA_IAST = {
  charaka: 'Caraka Saṃhitā',
  sushruta: 'Suśruta Saṃhitā',
  'ashtanga-hridaya': 'Aṣṭāṅga Hṛdaya',
  'ashtanga-sangraha': 'Aṣṭāṅga Saṅgraha',
  'madhava-nidana': 'Mādhavanidāna',
  sharangadhara: 'Śārṅgadharasaṃhitā',
  bhela: 'Bhela Saṃhitā',
  kashyapa: 'Kāśyapa Saṃhitā (fragmentary)',
  harita: 'Hārīta Saṃhitā',
  bhavaprakasha: 'Bhāvaprakāśa Nighaṇṭu',
  'chakradatta': 'Cakradatta',
  'siddhayoga': 'Siddhayoga',
  'rasa-ratna-samuccaya': 'Rasaratnasamuccaya',
  rasarnava: 'Rasārṇava',
  rasaratnakara: 'Rasaratnākara (Rasāyanakhaṇḍa)',
  'rasa-hridaya-tantra': 'Rasahṛdayatantra',
  kalyanakaraka: 'Kalyāṇakāraka',
  ayurvedasutram: 'Āyurvedasūtram (PARTIAL, chapters 1–5 of 16)',
  'raja-nighantu': 'Rājanighaṇṭu',
  'dhanvantari-nighantu': 'Dhanvantarinighaṇṭu (PARTIAL, vargas 1,2,3,6 of 7)',
  'madanapala-nighantu': 'Madanapālanighaṇṭu (PARTIAL, vargas 1,2,4 of 13)',
};

const STHANA_IAST = {
  sutrasthana: 'Sūtrasthāna',
  nidanasthana: 'Nidānasthāna',
  vimanasthana: 'Vimānasthāna',
  sharirasthana: 'Śārīrasthāna',
  indriyasthana: 'Indriyasthāna',
  chikitsasthana: 'Cikitsāsthāna',
  kalpasthana: 'Kalpasthāna',
  siddhisthana: 'Siddhisthāna',
  uttaratantra: 'Uttaratantra',
  uttarasthana: 'Uttarasthāna',
  patala: 'Paṭala',
  upadesha: 'Upadeśa',
  avabodha: 'Avabodha',
  pariccheda: 'Pariccheda',
  sutra: 'Sūtra',
  prathamasthana: 'Prathamasthāna',
  dvitiyasthana: 'Dvitīyasthāna',
  tritiyasthana: 'Tṛtīyasthāna',
  chaturthasthana: 'Caturthasthāna',
  panchamasthana: 'Pañcamasthāna',
  shashthasthana: 'Ṣaṣṭhasthāna',
  khilasthana: 'Khilasthāna',
};

export const ERROR_CATEGORIES = [
  'OCR / stray glyph',
  'Broken word / avagraha',
  'Numbering mismatch',
  'Translation issue',
  'Source / licence metadata',
  'Other',
];

export const RESEARCH_COLLECTIONS_KEY = 'research_collections';

export function formatVerseCitation(shloka, chapter = {}, grantha = {}) {
  const gId = shloka?.grantha || chapter?.grantha || grantha?.id || '';
  const gName = GRANTHA_IAST[gId] || grantha?.title_en || gId || 'Samhita';
  const sId = shloka?.sthana || chapter?.sthana || '';
  const sName = STHANA_IAST[sId] || sId;
  const adhyaya = shloka?.adhyaya ?? chapter?.adhyaya ?? '?';
  const verse = shloka?.verse_number ?? shloka?.id?.split('.').pop() ?? '?';
  const edition = shloka?.source_edition || chapter?.source_edition || 'Edition unspecified';
  const isVerified = shloka?.verification_status === 'verified';
  const statusText = isVerified
    ? `Verified${shloka?.reviewer ? ` (reviewer: ${shloka.reviewer})` : ''}`
    : 'Draft (pending print verification)';
  return `${gName}, ${sName}.${adhyaya}.${verse} (${shloka?.id || ''}) · ${edition} · ${statusText}`;
}

export function buildErrorReportPayload({
  shloka,
  chapter = {},
  grantha = {},
  category = 'OCR / stray glyph',
  note = '',
  reviewer = '',
  reportedAt = new Date().toISOString(),
}) {
  return {
    schema: 'ayurveda-error-report/v1',
    reported_at: reportedAt,
    verse_id: shloka?.id || null,
    grantha: shloka?.grantha || chapter?.grantha || grantha?.id || null,
    sthana: shloka?.sthana || chapter?.sthana || null,
    adhyaya: shloka?.adhyaya ?? chapter?.adhyaya ?? null,
    edition: shloka?.source_edition || chapter?.source_edition || null,
    verification_status: shloka?.verification_status || 'draft',
    current_devanagari: shloka?.sanskrit_devanagari || '',
    current_transliteration: shloka?.transliteration || null,
    category: String(category || 'Other'),
    note: String(note || '').trim(),
    reported_by: String(reviewer || '').trim() || null,
    corpus_mutated: false,
  };
}

export function exportResearchCollectionPayload(collection, exportedAt = new Date().toISOString()) {
  const items = Array.isArray(collection?.items) ? collection.items : [];
  return {
    schema: 'ayurveda-research-collection/v1',
    exported_at: exportedAt,
    id: collection?.id || 'default',
    title: collection?.title || 'Saved Research Collection',
    description: collection?.description || '',
    item_count: items.length,
    items: items.map((it) => ({
      verse_id: it.verse_id,
      grantha: it.grantha,
      sthana: it.sthana,
      adhyaya: it.adhyaya,
      citation: it.citation || '',
      note: it.note || '',
      added_at: it.added_at || exportedAt,
    })),
  };
}

export const RESEARCH_LAYER_PLACEHOLDERS = [
  {
    id: 'commentaries',
    title: 'Commentaries & Variants',
    status: 'planned',
    detail: 'Commentary layer bundled: Cakrapāṇidatta on all 120 Caraka chapters + Aruṇadatta on all 120 Aṣṭāṅgahṛdaya chapters + Hemādri on 49 (see manifest count). Target: Ḍalhaṇa & pāṭhabheda notes.',
  },
  {
    id: 'glossary',
    title: 'Dravya & Term Glossary',
    status: 'planned',
    detail: '0 glossary entries bundled yet (target schema: Sanskrit term, botanical/clinical tag, linked shloka_refs, source citation).',
  },
];
