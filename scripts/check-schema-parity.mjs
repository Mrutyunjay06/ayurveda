#!/usr/bin/env node
/**
 * Independent Schema, Manifest & Loader Parity Guard (Stage 2B)
 *
 * Verifies consistency across:
 *   - data/schema/{qbank,chapter,manifest,qbank-manifest}.schema.json
 *   - data/manifest.json (granthas, sthanas, chapters, commentaries vs. disk)
 *   - data/qbank/manifest.json (shards, total_questions vs. disk)
 *   - scripts/validate-corpus.mjs (VALID_GRANTHAS, Q_TRACK_ENUM)
 *   - assets/js/qbank.js (CANONICAL_GRANTHA_ORDER, CANONICAL_STHANA_ORDER, GRANTHA_LABELS)
 *   - scripts/link-pyq-verses.py (non-blocking WARN if Stage 2C codes are not synced yet)
 *
 * Legitimate partial/fragmentary texts (e.g. Bhela 98/120, Kashyapa fragmentary,
 * Dhanvantari 4/7, Madanapala 3/13) are reported as WARN/INFO, never FAIL.
 *
 * Usage:
 *   node scripts/check-schema-parity.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const CHAPTER_FILE_RE = /^chapter-\d{2,3}\.json$/;

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function findDuplicates(arr) {
  const seen = new Set();
  const dups = [];
  for (const item of arr) {
    const key = JSON.stringify(item);
    if (seen.has(key)) dups.push(item);
    seen.add(key);
  }
  return dups;
}

function setDiff(a, b) {
  const sb = new Set(b);
  return [...new Set(a)].filter((x) => !sb.has(x));
}

function walkFiles(dir, predicate, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, predicate, out);
    else if (predicate(entry.name, full)) out.push(full);
  }
  return out;
}

function extractValidatorEnums(validateSrc) {
  const granthaBlock = validateSrc.match(/const\s+VALID_GRANTHAS\s*=\s*new\s+Map\(\[([\s\S]*?)\]\);/);
  const granthas = granthaBlock
    ? [...granthaBlock[1].matchAll(/\['([a-z0-9-]+)',\s*'([A-Z]{2,3})'\]/g)].map((m) => [m[1], m[2]])
    : [];
  const trackBlock = validateSrc.match(/const\s+Q_TRACK_ENUM\s*=\s*new\s+Set\(\[([\s\S]*?)\]\);/);
  const tracks = trackBlock
    ? [...trackBlock[1].matchAll(/'([A-Z0-9_]+)'/g)].map((m) => m[1])
    : [];
  return { granthas, tracks };
}

function checkEnumParity(errors, label, actual, expected) {
  if (!Array.isArray(actual)) {
    errors.push(`${label}: expected enum array`);
    return;
  }
  const dups = findDuplicates(actual);
  if (dups.length > 0) {
    errors.push(`${label}: duplicate enum entries: ${dups.join(', ')}`);
  }
  const missing = setDiff(expected, actual);
  const extra = setDiff(actual, expected);
  if (missing.length > 0) {
    errors.push(`${label}: missing enum entries: ${missing.join(', ')}`);
  }
  if (extra.length > 0) {
    errors.push(`${label}: unexpected extra enum entries: ${extra.join(', ')}`);
  }
}

function checkCodeRegex(errors, label, pattern, expectedCodes) {
  if (typeof pattern !== 'string' || !pattern) {
    errors.push(`${label}: missing regex pattern`);
    return;
  }
  let re;
  try {
    re = new RegExp(pattern);
  } catch (err) {
    errors.push(`${label}: invalid regex "${pattern}": ${err.message}`);
    return;
  }
  const missing = expectedCodes.filter((code) => !re.test(`${code}.SU.1.1`));
  if (missing.length > 0) {
    errors.push(`${label}: regex does not match grantha code(s): ${missing.join(', ')}`);
  }
  if (!re.test('AH.KS.1.1')) {
    errors.push(`${label}: regex does not match Ashtanga Hridaya Kalpasiddhisthana ref AH.KS.1.1`);
  }
  if (!re.test('KS.KH.1.1')) {
    errors.push(`${label}: regex does not match Kashyapa Khilasthana ref KS.KH.1.1`);
  }
}

function isDeclaredPartial(grantha, tierWork) {
  const blob = [
    grantha?.description || '',
    grantha?.edition_provenance?.verification_note || '',
    grantha?.edition_provenance?.primary_edition || '',
    tierWork?.note || '',
  ].join(' ');
  return /partial|fragmentary|lacun|lost|incomplete|missing|only/i.test(blob);
}

export async function checkSchemaParity({ rootDir = ROOT } = {}) {
  const errors = [];
  const warnings = [];
  const stats = {
    granthas: 0,
    chapters: 0,
    shlokas: 0,
    verifiedShlokas: 0,
    commentaryFiles: 0,
    commentaryRecords: 0,
    qbankShards: 0,
    qbankQuestions: 0,
    partialSthanas: 0,
  };

  const manifestPath = path.join(rootDir, 'data', 'manifest.json');
  const qManifestPath = path.join(rootDir, 'data', 'qbank', 'manifest.json');
  const qbankSchemaPath = path.join(rootDir, 'data', 'schema', 'qbank.schema.json');
  const chapterSchemaPath = path.join(rootDir, 'data', 'schema', 'chapter.schema.json');
  const manifestSchemaPath = path.join(rootDir, 'data', 'schema', 'manifest.schema.json');
  const qbankManifestSchemaPath = path.join(rootDir, 'data', 'schema', 'qbank-manifest.schema.json');

  for (const p of [manifestPath, qManifestPath, qbankSchemaPath, chapterSchemaPath, manifestSchemaPath, qbankManifestSchemaPath]) {
    if (!fs.existsSync(p)) {
      errors.push(`Missing required file: ${path.relative(rootDir, p)}`);
    }
  }
  if (errors.length > 0) return { ok: false, errors, warnings, stats };

  const manifest = readJson(manifestPath);
  const qManifest = readJson(qManifestPath);
  const qbSchema = readJson(qbankSchemaPath);
  const chSchema = readJson(chapterSchemaPath);
  const mfSchema = readJson(manifestSchemaPath);
  const qmSchema = readJson(qbankManifestSchemaPath);

  const granthas = Array.isArray(manifest.granthas) ? manifest.granthas : [];
  const manifestIds = granthas.map((g) => g.id);
  const manifestCodes = granthas.map((g) => g.code);
  stats.granthas = granthas.length;

  const idDups = findDuplicates(manifestIds);
  const codeDups = findDuplicates(manifestCodes);
  if (idDups.length) errors.push(`data/manifest.json: duplicate grantha id(s): ${idDups.join(', ')}`);
  if (codeDups.length) errors.push(`data/manifest.json: duplicate grantha code(s): ${codeDups.join(', ')}`);

  // Tier work lookup (to recognize declared partial/fragmentary texts)
  const tierWorkMap = new Map();
  for (const tier of manifest.tiers || []) {
    for (const w of tier.works || []) tierWorkMap.set(w.id, w);
  }

  // 1) Cross-check validator enums if scripts/validate-corpus.mjs exists
  const validatorPath = path.join(rootDir, 'scripts', 'validate-corpus.mjs');
  let expectedTracks = ['AIAPGET', 'UPSC', 'STATE_PSC', 'UGC_NET', 'BHU_RET'];
  if (fs.existsSync(validatorPath)) {
    const valEnums = extractValidatorEnums(fs.readFileSync(validatorPath, 'utf8'));
    if (valEnums.granthas.length > 0) {
      checkEnumParity(errors, 'validate-corpus.mjs VALID_GRANTHAS ids', valEnums.granthas.map((p) => p[0]), manifestIds);
      checkEnumParity(errors, 'validate-corpus.mjs VALID_GRANTHAS codes', valEnums.granthas.map((p) => p[1]), manifestCodes);
    }
    if (valEnums.tracks.length > 0) expectedTracks = valEnums.tracks;
  }

  // 2) Cross-check all 4 JSON schemas
  const qProps = qbSchema?.properties?.questions?.items?.properties || {};
  checkEnumParity(errors, 'qbank.schema.json exam_tracks', qProps.exam_tracks?.items?.enum, expectedTracks);
  checkEnumParity(errors, 'qbank.schema.json pyq_occurrences[].exam', qProps.pyq_occurrences?.items?.properties?.exam?.enum, expectedTracks);
  checkEnumParity(errors, 'qbank.schema.json grantha.enum', qProps.grantha?.enum, [...manifestIds, 'modern', null]);
  checkCodeRegex(errors, 'qbank.schema.json shloka_refs pattern', qProps.shloka_refs?.items?.pattern, manifestCodes);
  checkCodeRegex(errors, 'qbank.schema.json shloka_links[].ref pattern', qProps.shloka_links?.items?.properties?.ref?.pattern, manifestCodes);
  if (qProps.chapter_ref?.pattern) {
    const chRefRe = new RegExp(qProps.chapter_ref.pattern);
    const missingChCodes = manifestCodes.filter((c) => !chRefRe.test(`${c}.SU.1`));
    if (missingChCodes.length > 0) {
      errors.push(`qbank.schema.json chapter_ref pattern: regex does not match grantha code(s): ${missingChCodes.join(', ')}`);
    }
    if (!chRefRe.test('AH.KS.1')) {
      errors.push('qbank.schema.json chapter_ref pattern: regex does not match AH.KS.1');
    }
    if (!chRefRe.test('KS.KH.1')) {
      errors.push('qbank.schema.json chapter_ref pattern: regex does not match KS.KH.1');
    }
  }

  checkEnumParity(errors, 'chapter.schema.json grantha.enum', chSchema?.properties?.grantha?.enum, manifestIds);
  checkEnumParity(errors, 'chapter.schema.json grantha_code.enum', chSchema?.properties?.grantha_code?.enum, manifestCodes);
  const shlokaSchema = chSchema?.properties?.shlokas?.items || {};
  checkEnumParity(errors, 'chapter.schema.json shlokas[].grantha.enum', shlokaSchema?.properties?.grantha?.enum, manifestIds);
  checkCodeRegex(errors, 'chapter.schema.json shlokas[].id pattern', shlokaSchema?.properties?.id?.pattern, manifestCodes);
  if ((shlokaSchema.required || []).includes('relationships')) {
    errors.push('chapter.schema.json: relationships must remain optional (not in required)');
  }
  const relProps = shlokaSchema?.properties?.relationships?.items?.properties;
  if (relProps) {
    checkCodeRegex(errors, 'chapter.schema.json relationships[].target_ref pattern', relProps.target_ref?.pattern, manifestCodes);
  }

  const mfGranthaProps = mfSchema?.properties?.granthas?.items?.properties || {};
  checkEnumParity(errors, 'manifest.schema.json granthas[].id.enum', mfGranthaProps.id?.enum, manifestIds);
  checkEnumParity(errors, 'manifest.schema.json granthas[].code.enum', mfGranthaProps.code?.enum, manifestCodes);

  if (qmSchema?.properties?.total_questions?.type !== 'integer') {
    errors.push('qbank-manifest.schema.json: top-level total_questions must be declared with type "integer"');
  }

  // 3) Cross-check assets/js/qbank.js if present
  const qbankJsPath = path.join(rootDir, 'assets', 'js', 'qbank.js');
  if (fs.existsSync(qbankJsPath)) {
    const qbMod = await import(pathToFileURL(qbankJsPath).href);
    checkEnumParity(errors, 'assets/js/qbank.js CANONICAL_GRANTHA_ORDER', qbMod.CANONICAL_GRANTHA_ORDER, manifestCodes);
    checkEnumParity(errors, 'assets/js/qbank.js CANONICAL_STHANA_ORDER keys', Object.keys(qbMod.CANONICAL_STHANA_ORDER || {}), manifestCodes);
    for (const c of manifestCodes) {
      if (qbMod.getGranthaDisplayTitle(c) === c) {
        errors.push(`assets/js/qbank.js GRANTHA_LABELS missing display label for code "${c}"`);
      }
    }
  }

  // 4) Independent disk-vs-manifest parity (chapters)
  const dataDir = path.join(rootDir, 'data');
  const indexedChapterPaths = new Set();
  for (const g of granthas) {
    const tierWork = tierWorkMap.get(g.id);
    const partialOk = isDeclaredPartial(g, tierWork);
    let gExpected = 0;
    for (const st of g.sthanas || []) {
      const chList = Array.isArray(st.chapters) ? st.chapters : [];
      gExpected += Number(st.chapter_count || 0);
      if (chList.length !== Number(st.available_chapters || 0)) {
        errors.push(`data/manifest.json: ${g.id}/${st.id} available_chapters (${st.available_chapters}) != chapters.length (${chList.length})`);
      }
      if (chList.length < Number(st.chapter_count || 0)) {
        stats.partialSthanas += 1;
        const msg = `${g.id}/${st.id}: ${chList.length}/${st.chapter_count} chapters bundled`;
        if (partialOk) warnings.push(`partial/fragmentary text (declared): ${msg}`);
        else errors.push(`data/manifest.json: undeclared missing chapters in ${msg}`);
      }
      for (const ch of chList) {
        indexedChapterPaths.add(ch.path);
        const abs = path.join(dataDir, ch.path);
        if (!fs.existsSync(abs)) {
          errors.push(`data/manifest.json: missing chapter file on disk: ${ch.path}`);
          continue;
        }
        const doc = readJson(abs);
        const shlokas = Array.isArray(doc.shlokas) ? doc.shlokas : [];
        if (shlokas.length !== ch.verse_count) {
          errors.push(`data/manifest.json: ${ch.path} verse_count (${ch.verse_count}) != disk shlokas.length (${shlokas.length})`);
        }
        stats.chapters += 1;
        stats.shlokas += shlokas.length;
        stats.verifiedShlokas += shlokas.filter((s) => s.verification_status === 'verified').length;
      }
    }
    if (gExpected !== Number(g.total_chapters || 0)) {
      errors.push(`data/manifest.json: ${g.id} total_chapters (${g.total_chapters}) != sum of sthana chapter_count (${gExpected})`);
    }
  }
  const diskChapters = walkFiles(path.join(dataDir, 'samhita'), (name) => CHAPTER_FILE_RE.test(name))
    .map((abs) => path.relative(dataDir, abs).split(path.sep).join('/'));
  for (const rel of diskChapters) {
    if (!indexedChapterPaths.has(rel)) {
      errors.push(`data/samhita: unindexed chapter file on disk: ${rel}`);
    }
  }

  // 5) Independent disk-vs-manifest parity (commentary)
  const indexedCommPaths = new Set();
  for (const c of manifest.commentaries || []) {
    indexedCommPaths.add(c.path);
    const abs = path.join(dataDir, c.path);
    if (!fs.existsSync(abs)) {
      errors.push(`data/manifest.json: missing commentary file on disk: ${c.path}`);
      continue;
    }
    const doc = readJson(abs);
    const recs = Array.isArray(doc.records) ? doc.records : [];
    if (recs.length !== c.record_count) {
      errors.push(`data/manifest.json: ${c.path} record_count (${c.record_count}) != disk records.length (${recs.length})`);
    }
    stats.commentaryFiles += 1;
    stats.commentaryRecords += recs.length;
  }
  const diskComm = walkFiles(path.join(dataDir, 'commentary'), (name) => CHAPTER_FILE_RE.test(name))
    .map((abs) => path.relative(dataDir, abs).split(path.sep).join('/'));
  for (const rel of diskComm) {
    if (!indexedCommPaths.has(rel)) {
      errors.push(`data/commentary: unindexed commentary file on disk: ${rel}`);
    }
  }

  // 6) Independent disk-vs-manifest parity (Q-Bank + total_questions)
  const shards = Array.isArray(qManifest.shards) ? qManifest.shards : [];
  const indexedShardPaths = new Set();
  let shardSum = 0;
  for (const s of shards) {
    indexedShardPaths.add(s.path);
    const abs = path.join(dataDir, s.path);
    if (!fs.existsSync(abs)) {
      errors.push(`data/qbank/manifest.json: missing shard on disk: ${s.path}`);
      continue;
    }
    const doc = readJson(abs);
    const qs = Array.isArray(doc.questions) ? doc.questions : [];
    if (qs.length !== s.question_count) {
      errors.push(`data/qbank/manifest.json: ${s.path} question_count (${s.question_count}) != disk questions.length (${qs.length})`);
    }
    shardSum += qs.length;
    stats.qbankShards += 1;
  }
  stats.qbankQuestions = shardSum;

  if (!Number.isInteger(qManifest.total_questions)) {
    errors.push('data/qbank/manifest.json: missing or non-integer top-level total_questions');
  } else if (qManifest.total_questions !== shardSum) {
    errors.push(`data/qbank/manifest.json: total_questions (${qManifest.total_questions}) != sum of disk shard counts (${shardSum})`);
  }

  const diskShards = walkFiles(
    path.join(dataDir, 'qbank'),
    (name, full) => name.endsWith('.json') && path.dirname(full) !== path.join(dataDir, 'qbank'),
  ).map((abs) => path.relative(dataDir, abs).split(path.sep).join('/'));
  for (const rel of diskShards) {
    if (!indexedShardPaths.has(rel)) {
      errors.push(`data/qbank: unindexed shard file on disk: ${rel}`);
    }
  }

  // 7) Non-blocking check on scripts/link-pyq-verses.py (Stage 2C tracks full KS sync)
  const linkerPath = path.join(rootDir, 'scripts', 'link-pyq-verses.py');
  if (fs.existsSync(linkerPath)) {
    const py = fs.readFileSync(linkerPath, 'utf8');
    if (!/['"]kashyapa['"]\s*:\s*['"]KS['"]/.test(py)) {
      warnings.push('scripts/link-pyq-verses.py: GRAN_CODE missing kashyapa: KS (queued for Stage 2C)');
    }
    if (!/['"]khila(?:sthana)?['"]\s*:\s*['"]KH['"]/.test(py)) {
      warnings.push('scripts/link-pyq-verses.py: STHANA_CODE missing khila/khilasthana: KH (queued for Stage 2C)');
    }
  }

  return { ok: errors.length === 0, errors, warnings, stats };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const res = await checkSchemaParity();
  for (const w of res.warnings) console.log(`WARN: ${w}`);
  for (const e of res.errors) console.error(`ERROR: ${e}`);
  if (!res.ok) {
    console.error(`FAIL: Schema/manifest parity failed with ${res.errors.length} error(s).`);
    process.exit(1);
  }
  console.log(
    `PASS: Schema & manifest parity valid (${res.stats.granthas} granthas, ${res.stats.chapters} chapters, ` +
    `${res.stats.shlokas} shlokas [${res.stats.verifiedShlokas} verified], ` +
    `${res.stats.commentaryFiles} commentary files / ${res.stats.commentaryRecords} records, ` +
    `${res.stats.qbankShards} Q-Bank shards / ${res.stats.qbankQuestions} questions).`
  );
}
