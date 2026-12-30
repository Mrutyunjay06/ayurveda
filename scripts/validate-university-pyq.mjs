#!/usr/bin/env node
/**
 * Read-Only Validator for University PYQ Index & Papers (data/university-pyq/)
 *
 * Checks:
 *   1. data/university-pyq/manifest.json and per-university university.json indexes.
 *   2. Zero bundled PDFs anywhere inside data/university-pyq/.
 *   3. Strict conformance of any listed paper JSON against data/schema/university-pyq.schema.json.
 *   4. Canonical subject_id membership & topic_tags alignment against data/schema/topic-taxonomy.json.
 *   5. Pointer-only samhita_refs pattern & dravya_slugs check against data/dravya/index.json.
 *   6. Independent source_verification_status & transcription_status with 0 "verified" items.
 *   7. Blocks verbatim questions inside indexed_only / restricted papers.
 *
 * Usage:
 *   node scripts/validate-university-pyq.mjs
 *   node scripts/validate-university-pyq.mjs --check
 *   node scripts/validate-university-pyq.mjs --json
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DEFAULT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const REUSE_STATUSES = new Set(['indexed_only', 'permitted_bundle', 'restricted']);
const REVIEW_STATUSES = new Set(['draft', 'reviewed', 'disputed', 'verified']);
const QUESTION_TYPES = new Set(['long_answer', 'short_answer', 'short_note', 'objective']);
const PAPER_ID_RE = /^UPYQ\.[A-Z0-9-]+\.[A-Z0-9._-]+$/;
const KEBAB_RE = /^[a-z0-9-]+$/;
const SEMVER_RE = /^\d+\.\d+\.\d+$/;
const SHLOKA_REF_RE = /^(CS|SS|AH|AS|MN|SH|BH|KS|HA|BP|CD|SY|RR|RA|RK|RH|KK|AY|RN|DN|MP|AN)\.[A-Z]{2,3}\.\d+\.[A-Za-z0-9-]+$/;

const PAPER_REQUIRED = [
  'schema_version',
  'paper_id',
  'university_id',
  'course',
  'professional_year',
  'curriculum_scheme',
  'subject_id',
  'session',
  'year',
  'paper_no',
  'source_url_or_ref',
  'reuse_status',
  'source_verification_status',
  'transcription_status',
  'questions',
];

const PAPER_ALLOWED = new Set([
  ...PAPER_REQUIRED,
  'qp_code','paper_title','exam_date','source_kind','licence_basis','total_marks',
  'duration_minutes',
  'language',
  'notes',
]);

const Q_REQUIRED = [
  'q_no',
  'section',
  'choice_group',
  'prompt_text',
  'marks',
  'question_type',
  'source_page',
  'topic_tags',
  'samhita_refs',
  'dravya_slugs',
];

const Q_ALLOWED = new Set([...Q_REQUIRED, 'notes','prompt_text_i18n','options']);

function walkFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full));
    else out.push(full);
  }
  return out;
}

export function validatePaperObject(paper, label, { validSubjects, validTopics, validDravyaSlugs }) {
  const errors = [];
  const warnings = [];
  let verifiedCount = 0;

  if (!paper || typeof paper !== 'object' || Array.isArray(paper)) {
    return { errors: [`${label}: paper must be a JSON object`], warnings, verifiedCount };
  }

  for (const k of PAPER_REQUIRED) {
    if (!(k in paper)) errors.push(`${label}: missing required field "${k}"`);
  }
  for (const k of Object.keys(paper)) {
    if (!PAPER_ALLOWED.has(k)) errors.push(`${label}: unexpected field "${k}" (additionalProperties=false)`);
    if (k === 'occurrences') errors.push(`${label}: forbidden duplicate field "occurrences"`);
  }

  if (paper.schema_version && !SEMVER_RE.test(String(paper.schema_version))) {
    errors.push(`${label}: invalid schema_version "${paper.schema_version}"`);
  }
  if (paper.paper_id && !PAPER_ID_RE.test(String(paper.paper_id))) {
    errors.push(`${label}: invalid paper_id "${paper.paper_id}"`);
  }
  if (paper.university_id && !KEBAB_RE.test(String(paper.university_id))) {
    errors.push(`${label}: invalid university_id "${paper.university_id}"`);
  }
  if (paper.subject_id) {
    if (!validSubjects.has(paper.subject_id)) {
      errors.push(`${label}: subject_id "${paper.subject_id}" is not defined in data/schema/topic-taxonomy.json families`);
    }
  }
  if (!Number.isInteger(paper.year) || paper.year < 1950 || paper.year > 2100) {
    errors.push(`${label}: year must be an integer in [1950, 2100]`);
  }
  if (!REUSE_STATUSES.has(paper.reuse_status)) {
    errors.push(`${label}: invalid reuse_status "${paper.reuse_status}"`);
  }
  for (const statusField of ['source_verification_status', 'transcription_status']) {
    const val = paper[statusField];
    if (!REVIEW_STATUSES.has(val)) {
      errors.push(`${label}: invalid ${statusField} "${val}"`);
    } else if (val === 'verified') {
      verifiedCount += 1;
      errors.push(`${label}: ${statusField} must remain non-verified ("draft"|"reviewed"|"disputed") in this phase`);
    }
  }

  if (!Array.isArray(paper.questions)) {
    errors.push(`${label}: questions must be an array`);
    return { errors, warnings, verifiedCount };
  }

  if ((paper.reuse_status === 'indexed_only' || paper.reuse_status === 'restricted') && paper.questions.length > 0) {
    errors.push(`${label}: reuse_status "${paper.reuse_status}" must not bundle question bodies (questions must be [])`);
  }

  for (let i = 0; i < paper.questions.length; i++) {
    const q = paper.questions[i];
    const qLabel = `${label}.questions[${i}]`;
    if (!q || typeof q !== 'object' || Array.isArray(q)) {
      errors.push(`${qLabel}: must be an object`);
      continue;
    }
    for (const k of Q_REQUIRED) {
      if (!(k in q)) errors.push(`${qLabel}: missing required field "${k}"`);
    }
    for (const k of Object.keys(q)) {
      if (!Q_ALLOWED.has(k)) errors.push(`${qLabel}: unexpected field "${k}" (additionalProperties=false)`);
      if (k === 'sanskrit_devanagari' || k === 'text_devanagari' || k === 'mcq_options') {
        errors.push(`${qLabel}: forbidden duplicated body/MCQ field "${k}"`);
      }
    }
    if (!QUESTION_TYPES.has(q.question_type)) {
      errors.push(`${qLabel}: invalid question_type "${q.question_type}"`);
    }
    if (typeof q.prompt_text !== 'string' || !q.prompt_text.trim()) {
      errors.push(`${qLabel}: prompt_text must be a non-empty string`);
    }
    if (q.marks !== null && (typeof q.marks !== 'number' || Number.isNaN(q.marks) || q.marks < 0)) {
      errors.push(`${qLabel}: marks must be null or a non-negative number`);
    }
    if (q.source_page !== null && (!Number.isInteger(q.source_page) || q.source_page < 1)) {
      errors.push(`${qLabel}: source_page must be null or integer >= 1`);
    }
    if (!Array.isArray(q.topic_tags)) {
      errors.push(`${qLabel}: topic_tags must be an array`);
    } else {
      for (const tag of q.topic_tags) {
        if (!KEBAB_RE.test(String(tag))) errors.push(`${qLabel}: invalid topic_tag "${tag}"`);
        else if (!validTopics.has(tag)) warnings.push(`${qLabel}: topic_tag "${tag}" not yet in topic-taxonomy.json`);
      }
    }
    if (!Array.isArray(q.samhita_refs)) {
      errors.push(`${qLabel}: samhita_refs must be an array`);
    } else {
      for (const ref of q.samhita_refs) {
        if (!SHLOKA_REF_RE.test(String(ref))) errors.push(`${qLabel}: invalid samhita_ref "${ref}"`);
      }
    }
    if (!Array.isArray(q.dravya_slugs)) {
      errors.push(`${qLabel}: dravya_slugs must be an array`);
    } else {
      for (const slug of q.dravya_slugs) {
        if (!KEBAB_RE.test(String(slug))) errors.push(`${qLabel}: invalid dravya_slug "${slug}"`);
        else if (validDravyaSlugs.size > 0 && !validDravyaSlugs.has(slug)) {
          warnings.push(`${qLabel}: dravya_slug "${slug}" not yet in data/dravya/index.json`);
        }
      }
    }
  }

  return { errors, warnings, verifiedCount };
}

export function validateUniversityPyq({ rootDir = ROOT_DEFAULT } = {}) {
  const errors = [];
  const warnings = [];
  const baseDir = path.join(rootDir, 'data/university-pyq');
  const schemaPath = path.join(rootDir, 'data/schema/university-pyq.schema.json');
  const taxonomyPath = path.join(rootDir, 'data/schema/topic-taxonomy.json');
  const dravyaIndexPath = path.join(rootDir, 'data/dravya/index.json');

  if (!fs.existsSync(schemaPath)) errors.push('Missing data/schema/university-pyq.schema.json');
  else {
    try {
      JSON.parse(fs.readFileSync(schemaPath, 'utf8'));
    } catch (err) {
      errors.push(`Invalid JSON in data/schema/university-pyq.schema.json: ${err.message}`);
    }
  }

  const taxonomy = JSON.parse(fs.readFileSync(taxonomyPath, 'utf8'));
  const validSubjects = new Set(Object.keys(taxonomy.families || {}));
  const validTopics = new Set();
  for (const tags of Object.values(taxonomy.families || {})) {
    for (const t of tags || []) validTopics.add(t);
  }

  const validDravyaSlugs = new Set();
  if (fs.existsSync(dravyaIndexPath)) {
    const dravyaIdx = JSON.parse(fs.readFileSync(dravyaIndexPath, 'utf8'));
    for (const e of dravyaIdx.entities || []) validDravyaSlugs.add(e.slug);
  }

  // Zero bundled PDFs allowed inside data/university-pyq/
  for (const f of walkFiles(baseDir)) {
    if (f.toLowerCase().endsWith('.pdf')) {
      errors.push(`Forbidden bundled PDF found inside data/university-pyq/: ${path.relative(rootDir, f)}`);
    }
  }

  const manifestPath = path.join(baseDir, 'manifest.json');
  if (!fs.existsSync(manifestPath)) {
    return {
      ok: false,
      errors: [...errors, 'Missing data/university-pyq/manifest.json'],
      warnings,
      totals: { universities: 0, papers: 0, questions: 0, verified: 0 },
    };
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  if (!Array.isArray(manifest.universities)) {
    errors.push('data/university-pyq/manifest.json: universities must be an array');
  }
  if (manifest.schema_version && !SEMVER_RE.test(String(manifest.schema_version))) {
    errors.push(`manifest.json: invalid schema_version "${manifest.schema_version}"`);
  }
  if (!REUSE_STATUSES.has(manifest.default_reuse_status)) {
    errors.push(`manifest.json: invalid default_reuse_status "${manifest.default_reuse_status}"`);
  }

  let uniCount = 0;
  let paperCount = 0;
  let questionCount = 0;
  let verifiedCount = 0;

  for (const entry of manifest.universities || []) {
    uniCount += 1;
    if (!entry?.university_id || !KEBAB_RE.test(String(entry.university_id))) {
      errors.push(`manifest.json: invalid university_id "${entry?.university_id}"`);
      continue;
    }
    const uniPath = path.join(baseDir, entry.path || '');
    if (!entry.path || !fs.existsSync(uniPath)) {
      errors.push(`manifest.json: missing university index file "${entry.path}"`);
      continue;
    }
    const uni = JSON.parse(fs.readFileSync(uniPath, 'utf8'));
    if (uni.university_id !== entry.university_id) {
      errors.push(`${entry.path}: university_id mismatch (${uni.university_id} != ${entry.university_id})`);
    }
    if (!REUSE_STATUSES.has(uni.reuse_status)) {
      errors.push(`${entry.path}: invalid reuse_status "${uni.reuse_status}"`);
    }
    if (!REVIEW_STATUSES.has(uni.source_verification_status)) {
      errors.push(`${entry.path}: invalid source_verification_status "${uni.source_verification_status}"`);
    } else if (uni.source_verification_status === 'verified') {
      verifiedCount += 1;
      errors.push(`${entry.path}: source_verification_status cannot be "verified"`);
    }
    if (!Array.isArray(uni.papers)) {
      errors.push(`${entry.path}: papers must be an array`);
      continue;
    }

    for (const pEntry of uni.papers) {
      paperCount += 1;
      const pPath = typeof pEntry === 'string' ? path.join(path.dirname(uniPath), pEntry) : path.join(baseDir, pEntry?.path || '');
      if (!fs.existsSync(pPath)) {
        errors.push(`${entry.path}: missing paper JSON "${typeof pEntry === 'string' ? pEntry : pEntry?.path}"`);
        continue;
      }
      const paper = JSON.parse(fs.readFileSync(pPath, 'utf8'));
      const res = validatePaperObject(paper, path.relative(rootDir, pPath), {
        validSubjects,
        validTopics,
        validDravyaSlugs,
      });
      errors.push(...res.errors);
      warnings.push(...res.warnings);
      verifiedCount += res.verifiedCount;
      questionCount += Array.isArray(paper.questions) ? paper.questions.length : 0;
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    totals: {
      universities: uniCount,
      papers: paperCount,
      questions: questionCount,
      verified: verifiedCount,
      valid_subjects: validSubjects.size,
      valid_topics: validTopics.size,
    },
  };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const args = process.argv.slice(2);
  const asJson = args.includes('--json');
  const result = validateUniversityPyq({ rootDir: ROOT_DEFAULT });

  if (asJson) {
    process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
  } else {
    for (const w of result.warnings) console.warn(`WARN: ${w}`);
    for (const e of result.errors) console.error(`ERROR: ${e}`);
    if (result.ok) {
      console.log(
        `PASS: University PYQ valid (${result.totals.universities} universities, ${result.totals.papers} papers, ${result.totals.questions} questions, ${result.totals.verified} verified, ${result.totals.valid_subjects} taxonomy subject_ids, 0 bundled PDFs).`
      );
    } else {
      console.error(`FAIL: University PYQ validation failed with ${result.errors.length} error(s).`);
    }
  }
  if (!result.ok) process.exit(1);
}
