#!/usr/bin/env node
/**
 * Clean CLI importer that converts a curated JSON or CSV/TSV file into a
 * canonical chapter-XX.json file under data/samhita/<grantha>/<sthana>/,
 * updates data/manifest.json checksums, and runs validation.
 *
 * Example (JSON array of verses or canonical chapter object):
 *   node scripts/import-chapter.mjs \
 *     --input ./curated/cs-su-03.json \
 *     --grantha charaka \
 *     --sthana sutrasthana \
 *     --adhyaya 3 \
 *     --title-en "Aragvadhiyadhyaya" \
 *     --title-sanskrit "आरग्वधीयः अध्यायः" \
 *     --source "Nirnaya Sagar Press, 1941" \
 *     --status draft
 *
 * Example (TSV/CSV with header: verse_number,sanskrit_devanagari,transliteration,meter,notes):
 *   node scripts/import-chapter.mjs --input ./curated/ah-su-03.tsv --grantha ashtanga-hridaya ...
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { updateManifest } from './update-manifest.mjs';
import { validateCorpus } from './validate-corpus.mjs';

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

function parseDelimited(text, delimiter) {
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
    } else if (ch === delimiter && !inQuotes) {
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

function main() {
  const args = parseArgs(process.argv);
  if (args.help || !args.input || !args.grantha || !args.sthana || !args.adhyaya) {
    console.log(`Usage:
  node scripts/import-chapter.mjs \\
    --input <file.json|file.csv|file.tsv> \\
    --grantha <charaka|sushruta|ashtanga-hridaya|ashtanga-sangraha> \\
    --sthana <sthana-id> \\
    --adhyaya <number> \\
    --title-en "<English Title>" \\
    --title-sanskrit "<Devanagari Title>" \\
    --source "<Edition Citation>" \\
    [--status <draft|verified>] [--dry-run]`);
    process.exit(args.help ? 0 : 1);
  }

  const manifestPath = path.join(ROOT, 'data', 'manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const granthaMeta = manifest.granthas.find((g) => g.id === args.grantha);
  if (!granthaMeta) {
    console.error(`Unknown grantha: ${args.grantha}`);
    process.exit(1);
  }
  const sthanaMeta = granthaMeta.sthanas.find((s) => s.id === args.sthana);
  if (!sthanaMeta) {
    console.error(`Unknown sthana "${args.sthana}" for ${args.grantha}`);
    process.exit(1);
  }

  const adhyaya = Number.parseInt(args.adhyaya, 10);
  if (!Number.isInteger(adhyaya) || adhyaya < 1 || adhyaya > sthanaMeta.chapter_count) {
    console.error(`Invalid adhyaya ${args.adhyaya} (expected 1..${sthanaMeta.chapter_count})`);
    process.exit(1);
  }

  const inputPath = path.resolve(args.input);
  const raw = fs.readFileSync(inputPath, 'utf8');
  const ext = path.extname(inputPath).toLowerCase();

  let inputVerses;
  let existingMeta = {};
  if (ext === '.json') {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      inputVerses = parsed;
    } else if (Array.isArray(parsed.shlokas)) {
      existingMeta = parsed;
      inputVerses = parsed.shlokas;
    } else {
      console.error('JSON input must be an array of shlokas or a chapter object with "shlokas".');
      process.exit(1);
    }
  } else if (ext === '.csv') {
    inputVerses = parseDelimited(raw, ',');
  } else if (ext === '.tsv') {
    inputVerses = parseDelimited(raw, '\t');
  } else {
    console.error(`Unsupported input extension: ${ext} (use .json, .csv, or .tsv)`);
    process.exit(1);
  }

  const sourceEdition = args.source || existingMeta.source_edition || granthaMeta.edition_provenance.primary_edition;
  const status = args.status || existingMeta.verification_status || 'draft';

  const normalizedShlokas = inputVerses.map((v, idx) => {
    const verseNum = String(v.verse_number ?? idx + 1).trim();
    const rec = {
      id: `${granthaMeta.code}.${sthanaMeta.code}.${adhyaya}.${verseNum}`,
      grantha: granthaMeta.id,
      sthana: sthanaMeta.id,
      adhyaya,
      verse_number: verseNum,
      sort_order: idx + 1,
      sanskrit_devanagari: String(v.sanskrit_devanagari ?? '').trim(),
      source_edition: v.source_edition || sourceEdition,
      verification_status: v.verification_status || (status === 'verified' ? 'verified' : 'draft'),
    };
    if (v.meter) rec.meter = String(v.meter).trim();
    if (v.transliteration) rec.transliteration = String(v.transliteration).trim();
    if (Array.isArray(v.pada_breaks) && v.pada_breaks.length > 0) rec.pada_breaks = v.pada_breaks;
    if (v.notes) rec.notes = String(v.notes).trim();
    if (v.translations && typeof v.translations === 'object') rec.translations = v.translations;
    return rec;
  });

  const chapterObj = {
    schema_version: '1.0.0',
    grantha: granthaMeta.id,
    grantha_code: granthaMeta.code,
    sthana: sthanaMeta.id,
    sthana_code: sthanaMeta.code,
    adhyaya,
    title_en: args['title-en'] || existingMeta.title_en || `Adhyaya ${adhyaya}`,
    title_sanskrit: args['title-sanskrit'] || existingMeta.title_sanskrit || `अध्यायः ${adhyaya}`,
    summary_note: args.summary || existingMeta.summary_note || '',
    source_edition: sourceEdition,
    verification_status: normalizedShlokas.every((s) => s.verification_status === 'verified')
      ? 'verified'
      : normalizedShlokas.some((s) => s.verification_status === 'verified')
        ? 'mixed'
        : 'draft',
    is_sample_subset: Boolean(existingMeta.is_sample_subset ?? false),
    updated_at: new Date().toISOString(),
    shlokas: normalizedShlokas,
  };

  if (!chapterObj.summary_note) delete chapterObj.summary_note;

  const pad = adhyaya < 100 ? String(adhyaya).padStart(2, '0') : String(adhyaya);
  const outDir = path.join(ROOT, 'data', 'samhita', granthaMeta.id, sthanaMeta.id);
  const outPath = path.join(outDir, `chapter-${pad}.json`);

  if (args['dry-run']) {
    console.log(`[dry-run] Would write ${normalizedShlokas.length} shlokas to ${path.relative(ROOT, outPath)}`);
    process.exit(0);
  }

  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(chapterObj, null, 2) + '\n', 'utf8');
  console.log(`Wrote ${normalizedShlokas.length} shlokas to ${path.relative(ROOT, outPath)}`);

  updateManifest({ write: true });
  const validation = validateCorpus();
  if (!validation.ok) {
    console.error('Validation errors after import:');
    validation.errors.forEach((e) => console.error(`  - ${e}`));
    process.exit(1);
  }
  console.log(`Manifest updated and corpus validated (${validation.stats.verseCount} total shlokas).`);
}

main();
