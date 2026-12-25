#!/usr/bin/env node
/**
 * Zero-dependency strict Q-Bank importer for PYQs and tika notes.
 * Validates against canonical Q-Bank rules and loaded corpus shloka_refs
 * before writing under data/qbank/<exam>/<subject>.json.
 *
 * Usage:
 *   node scripts/import-qbank.mjs --input data/templates/pyq-tika-template.csv \
 *     --exam aiapget --subject samhita-siddhanta --title "Charaka Su.1 PYQs" \
 *     --source "Reviewer citation" [--dry-run]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { updateManifest } from './update-manifest.mjs';
import { validateQBankShard, validateCorpus } from './validate-corpus.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function parseArgs(argv) {
  const args = {};
  for (let i = 2; i < argv.length; i++) {
    const token = argv[i];
    if (token.startsWith('--')) {
      const key = token.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        args[key] = true;
      } else {
        args[key] = next;
        i += 1;
      }
    }
  }
  return args;
}

export function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '"') {
      if (inQuotes && text[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      row.push(cell);
      cell = '';
    } else if ((ch === '\n' || ch === '\r') && !inQuotes) {
      if (ch === '\r' && text[i + 1] === '\n') i += 1;
      row.push(cell);
      if (row.some((c) => c.trim().length > 0)) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  row.push(cell);
  if (row.some((c) => c.trim().length > 0)) rows.push(row);
  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.trim());
  return rows.slice(1).map((r) => {
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = (r[idx] ?? '').trim();
    });
    return obj;
  });
}

export function csvRowToQuestion(row) {
  const splitList = (s) =>
    String(s || '')
      .split('|')
      .map((x) => x.trim())
      .filter(Boolean);

  const status = row.status || 'draft';
  const origin = row.origin || 'human';
  const legacyStatus =
    status === 'verified' ? 'verified' : origin === 'ai_assisted' ? 'ai_assisted' : 'draft';

  return {
    id: row.id,
    exam_tracks: splitList(row.exam_tracks),
    grantha: row.grantha,
    sthana: row.sthana,
    adhyaya: Number.parseInt(row.adhyaya, 10),
    subject: row.subject,
    question_type: row.question_type,
    year: row.year ? Number.parseInt(row.year, 10) : null,
    pyq_kind: row.pyq_kind || null,
    state_psc_tag: row.state_psc_tag || null,
    shloka_refs: splitList(row.shloka_refs),
    prompt: row.prompt,
    options: [row.option_a, row.option_b, row.option_c, row.option_d],
    correct_index: Number.parseInt(row.correct_index, 10),
    explanation: row.explanation,
    tika_note: row.tika_note || null,
    source_ref: row.source_ref || null,
    language: row.language || 'en',
    revision: row.revision ? Number.parseInt(row.revision, 10) : 1,
    origin,
    status,
    reviewer: row.reviewer || null,
    reviewed_at: row.reviewed_at || null,
    verification_status: legacyStatus,
  };
}

function collectCorpusRefs(rootDir) {
  const knownShlokaIds = new Set();
  const loadedChapterKeys = new Set();
  const manifestPath = path.join(rootDir, 'data', 'manifest.json');
  if (!fs.existsSync(manifestPath)) return { knownShlokaIds, loadedChapterKeys };
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  for (const g of manifest.granthas || []) {
    for (const st of g.sthanas || []) {
      for (const ch of st.chapters || []) {
        const abs = path.join(rootDir, 'data', ch.path);
        if (!fs.existsSync(abs)) continue;
        const json = JSON.parse(fs.readFileSync(abs, 'utf8'));
        loadedChapterKeys.add(`${json.grantha_code}.${json.sthana_code}.${json.adhyaya}`);
        for (const s of json.shlokas || []) knownShlokaIds.add(s.id);
      }
    }
  }
  return { knownShlokaIds, loadedChapterKeys };
}

function main() {
  const args = parseArgs(process.argv);
  if (args.help || !args.input) {
    console.log(`Usage:
  node scripts/import-qbank.mjs \\
    --input <file.json|file.csv> \\
    [--exam <aiapget|upsc|state-psc>] \\
    [--subject <slug>] \\
    [--title "<Shard Title>"] \\
    [--source "<Source Note>"] \\
    [--dry-run]`);
    process.exit(args.help ? 0 : 1);
  }

  const inputPath = path.resolve(process.cwd(), args.input);
  if (!fs.existsSync(inputPath)) {
    console.error(`Input file not found: ${inputPath}`);
    process.exit(1);
  }
  const raw = fs.readFileSync(inputPath, 'utf8');
  let shard;
  if (inputPath.toLowerCase().endsWith('.csv')) {
    const rows = parseCsv(raw);
    const questions = rows.map(csvRowToQuestion);
    const exam = args.exam || 'aiapget';
    const subject = args.subject || questions[0]?.subject || 'imported';
    shard = {
      schema_version: '1.0.0',
      exam,
      subject,
      title: args.title || `Imported ${subject}`,
      source_note: args.source || 'Imported via scripts/import-qbank.mjs',
      verification_status: 'draft',
      updated_at: new Date().toISOString().replace(/\.\d{3}Z$/, 'Z'),
      questions,
    };
  } else {
    const parsed = JSON.parse(raw);
    shard = Array.isArray(parsed)
      ? {
          schema_version: '1.0.0',
          exam: args.exam || 'aiapget',
          subject: args.subject || parsed[0]?.subject || 'imported',
          title: args.title || 'Imported Q-Bank Shard',
          source_note: args.source || 'Imported via scripts/import-qbank.mjs',
          verification_status: 'draft',
          updated_at: new Date().toISOString().replace(/\.\d{3}Z$/, 'Z'),
          questions: parsed,
        }
      : parsed;
  }

  const { knownShlokaIds, loadedChapterKeys } = collectCorpusRefs(ROOT);
  const errors = [];
  validateQBankShard(shard, path.basename(inputPath), errors, new Map(), knownShlokaIds, loadedChapterKeys);
  if (errors.length > 0) {
    for (const e of errors) console.error(`ERROR: ${e}`);
    console.error(`FAIL: ${errors.length} validation error(s). Nothing written.`);
    process.exit(1);
  }

  const outRel = path.join('data', 'qbank', shard.exam, `${shard.subject}.json`);
  const outAbs = path.join(ROOT, outRel);
  if (args['dry-run']) {
    console.log(`DRY RUN PASS: ${shard.questions.length} question(s) validated for ${outRel}.`);
    process.exit(0);
  }

  fs.mkdirSync(path.dirname(outAbs), { recursive: true });
  fs.writeFileSync(outAbs, JSON.stringify(shard, null, 2) + '\n', 'utf8');
  updateManifest();
  const res = validateCorpus({ rootDir: ROOT });
  if (!res.ok) {
    for (const e of res.errors) console.error(`ERROR: ${e}`);
    process.exit(1);
  }
  console.log(`IMPORTED: ${shard.questions.length} question(s) -> ${outRel}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main();
}
