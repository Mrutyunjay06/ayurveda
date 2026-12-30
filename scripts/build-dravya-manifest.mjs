#!/usr/bin/env node
/**
 * Dravya Foundation Validator & Manifest Generator
 *
 * Strictly read-only against data/samhita/, data/commentary/, and data/qbank/.
 * Validates:
 *   - data/dravya/sources.json (schema, unique IDs, redistribution_allowed boolean)
 *   - data/dravya/shards/*.json against data/schema/dravya.schema.json contract
 *   - all source_ids against sources.json
 *   - all references[].ref and verse_refs[] against live data/samhita/ IDs
 *   - all pyq_ids[] against live data/qbank/ IDs
 *   - data/dravya/taxonomy/*.json, aliases.json, media/manifest.json, mentions/manifest.json
 *   - no monolithic data/dravya/mentions/mentions.json
 *
 * Usage:
 *   node scripts/build-dravya-manifest.mjs          # validate & write manifest.json + index.json
 *   node scripts/build-dravya-manifest.mjs --check  # validate & fail on manifest/index drift
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_ROOT = path.resolve(__dirname, '..');

const VALID_REVIEW_STATUSES = new Set(['draft', 'reviewed', 'disputed', 'verified']);
const VALID_ENTITY_TYPES = new Set(['plant', 'mineral', 'metal', 'animal', 'formulation_ingredient', 'other']);
const VALID_RECORD_KINDS = new Set(['dravya_seed', 'dravya_entry']);
const VALID_SOURCE_TYPES = new Set([
  'classical_text',
  'pharmacopoeia',
  'modern_flora',
  'commentary',
  'institutional_database',
  'internal_corpus',
  'other',
]);
const VALID_REF_ROLES = new Set(['primary', 'parallel', 'commentary', 'mention', 'other']);
const VALID_BOTANICAL_RANKS = new Set(['primary', 'alternative', 'historical', 'disputed', null]);
const DRAVYA_GUNA_KEYS = ['rasa', 'dominant_rasa', 'guna', 'virya', 'vipaka', 'karma', 'prayojya_anga'];
const NAME_KEYS = ['sanskrit_synonyms', 'regional_names', 'english_names', 'pharmacological_synonyms'];
const REQUIRED_TOP_KEYS = [
  'schema_version',
  'identity',
  'names',
  'botanical_identifications',
  'dravya_guna',
  'review',
  'references',
  'pyq_ids',
];
const ALLOWED_TOP_KEYS = new Set([...REQUIRED_TOP_KEYS, 'media_ref', 'taxonomy_ref', 'notes']);
const FORBIDDEN_BODY_KEYS = new Set([
  'sanskrit_devanagari',
  'transliteration',
  'translations',
  'prompt',
  'options',
  'explanation',
  'tika_text',
]);

const SOURCE_ID_RE = /^SRC\.[A-Z0-9._-]+$/;
const DRAVYA_ID_RE = /^DR\.[A-Z0-9-]+$/;
const SLUG_RE = /^[a-z0-9-]+$/;
const SEMVER_RE = /^\d+\.\d+\.\d+$/;
const SHLOKA_REF_RE = /^[A-Z]{2}\.[A-Z0-9]{2}\.\d+\.\d+(?:-\d+)?$/;
const PYQ_ID_RE = /^Q\.[A-Z0-9-]+\.[A-Z0-9.-]+$/;

function sha256Hex(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function walkJsonFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkJsonFiles(full));
    else if (entry.isFile() && entry.name.endsWith('.json')) out.push(full);
  }
  return out.sort();
}

function loadCorpusIds(rootDir) {
  const ids = new Set();
  for (const file of walkJsonFiles(path.join(rootDir, 'data/samhita'))) {
    const doc = JSON.parse(fs.readFileSync(file, 'utf8'));
    for (const s of doc.shlokas || []) {
      if (typeof s?.id === 'string') ids.add(s.id);
    }
  }
  return ids;
}

function loadQBankIds(rootDir) {
  const ids = new Set();
  for (const file of walkJsonFiles(path.join(rootDir, 'data/qbank'))) {
    if (file.endsWith('manifest.json') || file.endsWith('heat-map.json')) continue;
    const doc = JSON.parse(fs.readFileSync(file, 'utf8'));
    for (const q of doc.questions || []) {
      if (typeof q?.id === 'string') ids.add(q.id);
    }
  }
  return ids;
}

function validateReviewState(review, label, errors) {
  if (!review || typeof review !== 'object' || Array.isArray(review)) {
    errors.push(`${label}.review must be an object`);
    return;
  }
  const req = ['status', 'reviewer', 'reviewed_at', 'notes'];
  for (const k of req) {
    if (!(k in review)) errors.push(`${label}.review missing required key "${k}"`);
  }
  for (const k of Object.keys(review)) {
    if (!req.includes(k)) errors.push(`${label}.review has unexpected key "${k}"`);
  }
  if (!VALID_REVIEW_STATUSES.has(review.status)) {
    errors.push(`${label}.review.status invalid: "${review.status}"`);
  }
}

function checkNoForbiddenKeys(obj, label, errors) {
  if (!obj || typeof obj !== 'object') return;
  if (Array.isArray(obj)) {
    obj.forEach((item, i) => checkNoForbiddenKeys(item, `${label}[${i}]`, errors));
    return;
  }
  for (const [k, v] of Object.entries(obj)) {
    if (FORBIDDEN_BODY_KEYS.has(k)) {
      errors.push(`${label}.${k}: duplicated corpus/Q-Bank body field is forbidden`);
    }
    checkNoForbiddenKeys(v, `${label}.${k}`, errors);
  }
}

function validateSourceIds(list, label, sourceIds, errors) {
  if (!Array.isArray(list) || list.length === 0) {
    errors.push(`${label} must be a non-empty array`);
    return;
  }
  const seen = new Set();
  for (const sid of list) {
    if (typeof sid !== 'string' || !SOURCE_ID_RE.test(sid)) {
      errors.push(`${label} has invalid source ID "${sid}"`);
      continue;
    }
    if (seen.has(sid)) errors.push(`${label} contains duplicate source ID "${sid}"`);
    seen.add(sid);
    if (!sourceIds.has(sid)) errors.push(`${label} references unknown source ID "${sid}"`);
  }
}

function validateVerseRefs(list, label, knownShlokaIds, errors) {
  if (!Array.isArray(list)) {
    errors.push(`${label} must be an array`);
    return;
  }
  const seen = new Set();
  for (const ref of list) {
    if (typeof ref !== 'string' || !SHLOKA_REF_RE.test(ref)) {
      errors.push(`${label} has invalid shloka ref "${ref}"`);
      continue;
    }
    if (seen.has(ref)) errors.push(`${label} contains duplicate shloka ref "${ref}"`);
    seen.add(ref);
    if (knownShlokaIds && !knownShlokaIds.has(ref)) {
      errors.push(`${label} references unknown shloka ID "${ref}"`);
    }
  }
}

export function validateAndBuildDravya({ rootDir = DEFAULT_ROOT, checkOnly = false, knownShlokaIds = null, knownQBankIds = null } = {}) {
  const errors = [];
  const dravyaDir = path.join(rootDir, 'data/dravya');
  const schemaPath = path.join(rootDir, 'data/schema/dravya.schema.json');
  const sourcesPath = path.join(dravyaDir, 'sources.json');
  const aliasesPath = path.join(dravyaDir, 'aliases.json');
  const mediaManifestPath = path.join(dravyaDir, 'media/manifest.json');
  const mentionsDir = path.join(dravyaDir, 'mentions');
  const mentionsManifestPath = path.join(mentionsDir, 'manifest.json');
  const shardsDir = path.join(dravyaDir, 'shards');
  const taxonomyDir = path.join(dravyaDir, 'taxonomy');
  const manifestPath = path.join(dravyaDir, 'manifest.json');
  const indexPath = path.join(dravyaDir, 'index.json');

  if (!fs.existsSync(schemaPath)) errors.push('Missing data/schema/dravya.schema.json');
  else JSON.parse(fs.readFileSync(schemaPath, 'utf8'));

  if (fs.existsSync(path.join(mentionsDir, 'mentions.json'))) {
    errors.push('Forbidden monolithic data/dravya/mentions/mentions.json found; use sharded mentions/');
  }

  // Load & validate sources.json
  const sourceIds = new Set();
  let sourcesDoc = { sources: [] };
  if (!fs.existsSync(sourcesPath)) {
    errors.push('Missing data/dravya/sources.json');
  } else {
    sourcesDoc = JSON.parse(fs.readFileSync(sourcesPath, 'utf8'));
    if (!SEMVER_RE.test(sourcesDoc.schema_version || '')) errors.push('sources.json invalid schema_version');
    if (!Array.isArray(sourcesDoc.sources)) {
      errors.push('sources.json.sources must be an array');
    } else {
      const reqSrc = [
        'id',
        'publisher_or_author',
        'title_edition',
        'year',
        'monograph_page_chapter_ref',
        'source_type',
        'licence_attribution',
        'url_or_doi',
        'retrieval_date',
        'redistribution_allowed',
      ];
      sourcesDoc.sources.forEach((src, i) => {
        const lbl = `sources.json[${i}]`;
        for (const k of reqSrc) {
          if (!(k in src)) errors.push(`${lbl} missing required key "${k}"`);
        }
        if (typeof src.id !== 'string' || !SOURCE_ID_RE.test(src.id)) {
          errors.push(`${lbl}.id invalid: "${src.id}"`);
        } else if (sourceIds.has(src.id)) {
          errors.push(`${lbl}.id duplicate: "${src.id}"`);
        } else {
          sourceIds.add(src.id);
        }
        if (!VALID_SOURCE_TYPES.has(src.source_type)) {
          errors.push(`${lbl}.source_type invalid: "${src.source_type}"`);
        }
        if (typeof src.redistribution_allowed !== 'boolean') {
          errors.push(`${lbl}.redistribution_allowed must be boolean`);
        }
      });
    }
  }

  // Load & validate media/manifest.json
  const mediaItemsById = new Map();
  let mediaDoc = { items: [] };
  if (!fs.existsSync(mediaManifestPath)) {
    errors.push('Missing data/dravya/media/manifest.json');
  } else {
    mediaDoc = JSON.parse(fs.readFileSync(mediaManifestPath, 'utf8'));
    if (mediaDoc?.policy?.default_precache !== false) {
      errors.push('media/manifest.json policy.default_precache must be false');
    }
    if (!Array.isArray(mediaDoc.items)) {
      errors.push('media/manifest.json items must be an array');
    } else {
      for (const item of mediaDoc.items) {
        if (!item?.id || !item?.attribution || !item?.licence) {
          errors.push('media/manifest.json item missing id/attribution/licence');
        } else {
          mediaItemsById.set(item.id, item);
        }
      }
    }
  }

  // Load & validate mentions/manifest.json
  let mentionsDoc = { shards: [] };
  if (!fs.existsSync(mentionsManifestPath)) {
    errors.push('Missing data/dravya/mentions/manifest.json');
  } else {
    mentionsDoc = JSON.parse(fs.readFileSync(mentionsManifestPath, 'utf8'));
    if (mentionsDoc.auto_linked !== false) {
      errors.push('mentions/manifest.json auto_linked must remain false in foundation phase');
    }
    if (!Array.isArray(mentionsDoc.shards)) {
      errors.push('mentions/manifest.json shards must be an array');
    }
  }

  const shlokaIds = knownShlokaIds || loadCorpusIds(rootDir);
  const qbankIds = knownQBankIds || loadQBankIds(rootDir);

  // Validate shards
  const shardFiles = walkJsonFiles(shardsDir);
  const seenIds = new Set();
  const seenSlugs = new Set();
  const manifestShards = [];
  const indexEntities = [];
  const statusCounts = { draft: 0, reviewed: 0, disputed: 0, verified: 0 };

  for (const file of shardFiles) {
    const rel = path.relative(dravyaDir, file).replace(/\\/g, '/');
    const buf = fs.readFileSync(file);
    const sha256 = sha256Hex(buf);
    const doc = JSON.parse(buf.toString('utf8'));
    const lbl = `data/dravya/${rel}`;

    checkNoForbiddenKeys(doc, lbl, errors);

    for (const k of REQUIRED_TOP_KEYS) {
      if (!(k in doc)) errors.push(`${lbl} missing required key "${k}"`);
    }
    for (const k of Object.keys(doc)) {
      if (!ALLOWED_TOP_KEYS.has(k)) errors.push(`${lbl} unexpected top-level key "${k}"`);
    }
    if (!SEMVER_RE.test(doc.schema_version || '')) errors.push(`${lbl}.schema_version invalid`);

    // identity
    const idn = doc.identity;
    if (!idn || typeof idn !== 'object') {
      errors.push(`${lbl}.identity must be an object`);
      continue;
    }
    const reqIdn = [
      'id',
      'slug',
      'canonical_name_sa_deva',
      'canonical_name_iast',
      'common_name_en',
      'entity_type',
      'record_kind',
    ];
    for (const k of reqIdn) {
      if (!(k in idn)) errors.push(`${lbl}.identity missing "${k}"`);
    }
    for (const k of Object.keys(idn)) {
      if (!reqIdn.includes(k)) errors.push(`${lbl}.identity unexpected key "${k}"`);
    }
    if (!DRAVYA_ID_RE.test(idn.id || '')) errors.push(`${lbl}.identity.id invalid: "${idn.id}"`);
    if (!SLUG_RE.test(idn.slug || '')) errors.push(`${lbl}.identity.slug invalid: "${idn.slug}"`);
    if (seenIds.has(idn.id)) errors.push(`${lbl}: duplicate identity.id "${idn.id}"`);
    if (seenSlugs.has(idn.slug)) errors.push(`${lbl}: duplicate identity.slug "${idn.slug}"`);
    seenIds.add(idn.id);
    seenSlugs.add(idn.slug);
    if (!VALID_ENTITY_TYPES.has(idn.entity_type)) errors.push(`${lbl}.identity.entity_type invalid`);
    if (!VALID_RECORD_KINDS.has(idn.record_kind)) errors.push(`${lbl}.identity.record_kind invalid`);

    // names
    if (!doc.names || typeof doc.names !== 'object') {
      errors.push(`${lbl}.names must be an object`);
    } else {
      for (const k of NAME_KEYS) {
        if (!Array.isArray(doc.names[k])) {
          errors.push(`${lbl}.names.${k} must be an array`);
          continue;
        }
        doc.names[k].forEach((entry, idx) => {
          if (!entry?.value || typeof entry.value !== 'string') {
            errors.push(`${lbl}.names.${k}[${idx}].value required`);
          }
          validateSourceIds(entry?.source_ids, `${lbl}.names.${k}[${idx}].source_ids`, sourceIds, errors);
        });
      }
      for (const k of Object.keys(doc.names)) {
        if (!NAME_KEYS.includes(k)) errors.push(`${lbl}.names unexpected key "${k}"`);
      }
    }

    // botanical_identifications
    if (!Array.isArray(doc.botanical_identifications)) {
      errors.push(`${lbl}.botanical_identifications must be an array`);
    } else {
      doc.botanical_identifications.forEach((b, idx) => {
        const bl = `${lbl}.botanical_identifications[${idx}]`;
        if (!b?.latin_name || typeof b.latin_name !== 'string') errors.push(`${bl}.latin_name required`);
        if ('rank' in b && !VALID_BOTANICAL_RANKS.has(b.rank)) errors.push(`${bl}.rank invalid`);
        validateSourceIds(b?.source_ids, `${bl}.source_ids`, sourceIds, errors);
        if ('verse_refs' in b) validateVerseRefs(b.verse_refs, `${bl}.verse_refs`, shlokaIds, errors);
        validateReviewState(b?.review, bl, errors);
      });
    }

    // dravya_guna
    let gunaEntriesCount = 0;
    if (!doc.dravya_guna || typeof doc.dravya_guna !== 'object') {
      errors.push(`${lbl}.dravya_guna must be an object`);
    } else {
      for (const k of DRAVYA_GUNA_KEYS) {
        if (!Array.isArray(doc.dravya_guna[k])) {
          errors.push(`${lbl}.dravya_guna.${k} must be an array`);
          continue;
        }
        gunaEntriesCount += doc.dravya_guna[k].length;
        doc.dravya_guna[k].forEach((entry, idx) => {
          const pl = `${lbl}.dravya_guna.${k}[${idx}]`;
          if (!entry?.value || typeof entry.value !== 'string') errors.push(`${pl}.value required`);
          validateSourceIds(entry?.source_ids, `${pl}.source_ids`, sourceIds, errors);
          validateVerseRefs(entry?.verse_refs, `${pl}.verse_refs`, shlokaIds, errors);
          validateReviewState(entry?.review, pl, errors);
        });
      }
      for (const k of Object.keys(doc.dravya_guna)) {
        if (!DRAVYA_GUNA_KEYS.includes(k)) errors.push(`${lbl}.dravya_guna unexpected key "${k}"`);
      }
    }

    // review
    validateReviewState(doc.review, lbl, errors);
    if (doc.review?.status in statusCounts) statusCounts[doc.review.status] += 1;

    // references (canonical verse IDs only)
    if (!Array.isArray(doc.references)) {
      errors.push(`${lbl}.references must be an array`);
    } else {
      doc.references.forEach((r, idx) => {
        const rl = `${lbl}.references[${idx}]`;
        if (!r || typeof r !== 'object') {
          errors.push(`${rl} must be an object`);
          return;
        }
        if (typeof r.ref !== 'string' || !SHLOKA_REF_RE.test(r.ref)) {
          errors.push(`${rl}.ref invalid: "${r.ref}"`);
        } else if (!shlokaIds.has(r.ref)) {
          errors.push(`${rl}.ref not found in data/samhita/: "${r.ref}"`);
        }
        if ('role' in r && !VALID_REF_ROLES.has(r.role)) errors.push(`${rl}.role invalid`);
        if ('source_ids' in r && Array.isArray(r.source_ids) && r.source_ids.length > 0) {
          validateSourceIds(r.source_ids, `${rl}.source_ids`, sourceIds, errors);
        }
      });
    }

    // pyq_ids (canonical Q-Bank IDs only)
    if (!Array.isArray(doc.pyq_ids)) {
      errors.push(`${lbl}.pyq_ids must be an array`);
    } else {
      const seenPyq = new Set();
      for (const qid of doc.pyq_ids) {
        if (typeof qid !== 'string' || !PYQ_ID_RE.test(qid)) {
          errors.push(`${lbl}.pyq_ids invalid ID "${qid}"`);
          continue;
        }
        if (seenPyq.has(qid)) errors.push(`${lbl}.pyq_ids duplicate "${qid}"`);
        seenPyq.add(qid);
        if (!qbankIds.has(qid)) errors.push(`${lbl}.pyq_ids not found in data/qbank/: "${qid}"`);
      }
    }

    if (doc.media_ref && !mediaItemsById.has(doc.media_ref)) {
      errors.push(`${lbl}.media_ref "${doc.media_ref}" not found in media/manifest.json`);
    }
    if (doc.taxonomy_ref && !fs.existsSync(path.join(dravyaDir, doc.taxonomy_ref))) {
      errors.push(`${lbl}.taxonomy_ref "${doc.taxonomy_ref}" not found on disk`);
    }

    manifestShards.push({
      id: idn.id,
      slug: idn.slug,
      path: rel,
      sha256,
      bytes: buf.length,
      review_status: doc.review?.status || 'draft',
      record_kind: idn.record_kind,
      property_count: gunaEntriesCount,
      reference_count: Array.isArray(doc.references) ? doc.references.length : 0,
      pyq_count: Array.isArray(doc.pyq_ids) ? doc.pyq_ids.length : 0,
    });

    indexEntities.push({
      id: idn.id,
      slug: idn.slug,
      canonical_name_sa_deva: idn.canonical_name_sa_deva,
      canonical_name_iast: idn.canonical_name_iast,
      common_name_en: idn.common_name_en,
      entity_type: idn.entity_type,
      review_status: doc.review?.status || 'draft',
      shard: rel,
      sha256,
      bytes: buf.length,
      has_media: Boolean(doc.media_ref),
      reference_count: Array.isArray(doc.references) ? doc.references.length : 0,
      pyq_count: Array.isArray(doc.pyq_ids) ? doc.pyq_ids.length : 0,
    });
  }

  // Validate taxonomy files
  for (const file of walkJsonFiles(taxonomyDir)) {
    const doc = JSON.parse(fs.readFileSync(file, 'utf8'));
    const lbl = `data/dravya/${path.relative(dravyaDir, file).replace(/\\/g, '/')}`;
    if (!seenIds.has(doc.dravya_id)) errors.push(`${lbl}.dravya_id "${doc.dravya_id}" has no matching shard`);
    if (!seenSlugs.has(doc.slug)) errors.push(`${lbl}.slug "${doc.slug}" has no matching shard`);
    validateReviewState(doc.review, lbl, errors);
  }

  // Validate aliases.json
  if (!fs.existsSync(aliasesPath)) {
    errors.push('Missing data/dravya/aliases.json');
  } else {
    const aliasesDoc = JSON.parse(fs.readFileSync(aliasesPath, 'utf8'));
    for (const [alias, slug] of Object.entries(aliasesDoc.aliases || {})) {
      if (!seenSlugs.has(slug)) errors.push(`aliases.json "${alias}" points to unknown slug "${slug}"`);
    }
  }

  manifestShards.sort((a, b) => a.slug.localeCompare(b.slug));
  indexEntities.sort((a, b) => a.slug.localeCompare(b.slug));

  const manifestObj = {
    schema_version: '1.0.0',
    generated_by: 'scripts/build-dravya-manifest.mjs',
    notes: 'Dravya foundation manifest (Triphala pilot). Images are excluded from default SW precache; mentions remain sharded placeholders.',
    totals: {
      entities: manifestShards.length,
      sources: sourceIds.size,
      media_items: mediaItemsById.size,
      mentions_shards: Array.isArray(mentionsDoc.shards) ? mentionsDoc.shards.length : 0,
      ...statusCounts,
    },
    files: {
      sources: 'sources.json',
      index: 'index.json',
      aliases: 'aliases.json',
      media_manifest: 'media/manifest.json',
      mentions_manifest: 'mentions/manifest.json',
    },
    shards: manifestShards,
  };

  const indexObj = {
    schema_version: '1.0.0',
    generated_by: 'scripts/build-dravya-manifest.mjs',
    entity_count: indexEntities.length,
    entities: indexEntities,
  };

  const manifestText = `${JSON.stringify(manifestObj, null, 2)}\n`;
  const indexText = `${JSON.stringify(indexObj, null, 2)}\n`;

  if (errors.length > 0) {
    return { ok: false, errors, manifestObj, indexObj };
  }

  if (checkOnly) {
    if (!fs.existsSync(manifestPath) || fs.readFileSync(manifestPath, 'utf8') !== manifestText) {
      errors.push('data/dravya/manifest.json is out of sync; run node scripts/build-dravya-manifest.mjs');
    }
    if (!fs.existsSync(indexPath) || fs.readFileSync(indexPath, 'utf8') !== indexText) {
      errors.push('data/dravya/index.json is out of sync; run node scripts/build-dravya-manifest.mjs');
    }
    return { ok: errors.length === 0, errors, manifestObj, indexObj };
  }

  fs.writeFileSync(manifestPath, manifestText, 'utf8');
  fs.writeFileSync(indexPath, indexText, 'utf8');
  return { ok: true, errors: [], manifestObj, indexObj };
}

if (path.resolve(process.argv[1] || '') === __filename) {
  const checkOnly = process.argv.includes('--check');
  const res = validateAndBuildDravya({ checkOnly });
  if (!res.ok) {
    for (const err of res.errors) console.error(`ERROR: ${err}`);
    process.exit(1);
  }
  const t = res.manifestObj.totals;
  console.log(
    `PASS: Dravya ${checkOnly ? 'check' : 'build'} valid (${t.entities} entities: ${t.verified} verified, ${t.draft} draft, ${t.sources} sources, ${t.media_items} media items, ${t.mentions_shards} mentions shards).`
  );
}
