#!/usr/bin/env node
/**
 * Zero-dependency staging-to-draft normalizer & pre-flight checker.
 * Accepts intermediate parsed JSON / CSV / TSV (plus a lightweight XML tag
 * extraction stub for TEI/generic <lg>/<verse> blocks), normalizes Unicode NFC,
 * audits Devanagari conjuncts/OCR artifacts/numbering mismatches, ALWAYS forces
 * `verification_status: "draft"`, refuses to overwrite verified chapters, and
 * supports `--dry-run` and `--strict-paths=<csv>`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { updateManifest } from './update-manifest.mjs';
import { validateCorpus, validateChapterObject } from './validate-corpus.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function parseArgs(argv) {
  const args = {};
  for (let i = 2; i < argv.length; i++) {
    const token = argv[i];
    if (token.startsWith('--')) {
      const eq = token.indexOf('=');
      if (eq !== -1) {
        args[token.slice(2, eq)] = token.slice(eq + 1);
      } else {
        const key = token.slice(2);
        const next = argv[i + 1];
        if (!next || next.startsWith('--')) args[key] = true;
        else {
          args[key] = next;
          i += 1;
        }
      }
    }
  }
  return args;
}

export function normalizeDevanagariText(raw) {
  return String(raw ?? '')
    .replace(/\uFEFF/g, '')
    .replace(/\r\n?/g, '\n')
    .normalize('NFC')
    .split('\n')
    .map((line) => line.replace(/[ \t]+$/g, '').replace(/^[ \t]+/g, ''))
    .join('\n')
    .trim();
}

function parseDelimited(text, delimiter) {
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;
  const clean = text.replace(/\uFEFF/g, '');
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (ch === '"') {
      if (inQuotes && clean[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else inQuotes = !inQuotes;
    } else if (ch === delimiter && !inQuotes) {
      row.push(cell);
      cell = '';
    } else if ((ch === '\n' || ch === '\r') && !inQuotes) {
      if (ch === '\r' && clean[i + 1] === '\n') i += 1;
      row.push(cell);
      if (row.some((c) => c.trim().length > 0)) rows.push(row);
      row = [];
      cell = '';
    } else cell += ch;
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

/**
 * Lightweight zero-dependency stub for extracting <lg n="..."> / <verse n="...">
 * blocks from staged TEI or generic Sanskrit XML files. Complex nested
 * commentaries should be pre-parsed into intermediate JSON/CSV before staging.
 */
export function extractXmlVersesStub(xmlText) {
  const rows = [];
  const re = /<(lg|verse|shloka)\b([^>]*)>([\s\S]*?)<\/\1>/gi;
  let idx = 0;
  for (const m of String(xmlText).matchAll(re)) {
    idx += 1;
    const attrs = m[2] || '';
    const nMatch = attrs.match(/\b(?:n|num|id)=["']([^"']+)["']/i);
    const body = m[3]
      .replace(/<l[^>]*>/gi, '')
      .replace(/<\/l>/gi, '\n')
      .replace(/<lb\s*\/?>/gi, '\n')
      .replace(/<[^>]+>/g, '')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"');
    rows.push({
      verse_number: nMatch ? nMatch[1].trim() : String(idx),
      sanskrit_devanagari: normalizeDevanagariText(body),
      notes: 'Extracted via XML stub — human philology review required.',
    });
  }
  return rows;
}

export function auditStagedVerse(row, idx, seenVerseNums, prevNumeric) {
  const warnings = [];
  const vNum = String(row.verse_number ?? idx + 1).trim();
  const text = normalizeDevanagariText(row.sanskrit_devanagari);

  if (!text) warnings.push('empty sanskrit_devanagari');
  if (text.includes('\uFFFD')) warnings.push('contains replacement char U+FFFD (possible OCR/encoding corruption)');
  if (/\?{2,}/.test(text)) warnings.push('contains repeated "?" (uncertain OCR segment)');
  if (/[\u0900-\u097F]/.test(text) && /[A-Za-z]/.test(text)) {
    warnings.push('mixed Latin characters inside Devanagari text');
  }
  // Combining vowel sign / anusvara / visarga / virama at line start indicates broken conjunct split
  if (text.split('\n').some((ln) => /^[\u0900-\u0903\u093A-\u094F\u0951-\u0957]/.test(ln.trim()))) {
    warnings.push('leading combining matra/virama at start of line (check conjunct split)');
  }
  if (/[\u0900-\u097F]/.test(text) && !/[।॥|]/.test(text)) {
    warnings.push('missing danda (। / ॥) punctuation');
  }
  if (seenVerseNums.has(vNum)) {
    warnings.push(`duplicate verse_number "${vNum}"`);
  } else {
    seenVerseNums.add(vNum);
  }

  let nextNumeric = prevNumeric;
  const parsedNum = Number.parseInt(vNum, 10);
  if (/^\d+$/.test(vNum) && Number.isInteger(parsedNum)) {
    if (prevNumeric !== null && parsedNum <= prevNumeric) {
      warnings.push(`out-of-order verse_number "${vNum}" after "${prevNumeric}"`);
    } else if (prevNumeric !== null && parsedNum > prevNumeric + 1) {
      warnings.push(`numbering gap from "${prevNumeric}" to "${vNum}"`);
    }
    nextNumeric = parsedNum;
  }

  return { warnings, nextNumeric };
}

export function buildDraftChapter({
  rows,
  grantha,
  granthaCode,
  sthana,
  sthanaCode,
  adhyaya,
  titleEn,
  titleSanskrit,
  sourceEdition,
}) {
  const seenVerseNums = new Set();
  let prevNumeric = null;
  const flagReport = [];

  const shlokas = rows.map((row, idx) => {
    const verseNum = String(row.verse_number ?? idx + 1).trim();
    const { warnings, nextNumeric } = auditStagedVerse(row, idx, seenVerseNums, prevNumeric);
    prevNumeric = nextNumeric;
    const id = `${granthaCode}.${sthanaCode}.${adhyaya}.${verseNum}`;
    if (warnings.length > 0) flagReport.push({ id, verse_number: verseNum, warnings });

    const entry = {
      id,
      grantha,
      sthana,
      adhyaya,
      verse_number: verseNum,
      sort_order: idx + 1,
      sanskrit_devanagari: normalizeDevanagariText(row.sanskrit_devanagari),
      source_edition: normalizeDevanagariText(sourceEdition),
      // Non-negotiable guardrail: staging pipeline NEVER marks content "verified"
      verification_status: 'draft',
    };
    if (row.meter) entry.meter = normalizeDevanagariText(row.meter);
    if (row.transliteration) entry.transliteration = normalizeDevanagariText(row.transliteration);
    if (Array.isArray(row.pada_breaks) && row.pada_breaks.length > 0) {
      entry.pada_breaks = row.pada_breaks.map(normalizeDevanagariText);
    }
    if (row.notes) entry.notes = normalizeDevanagariText(row.notes);
    return entry;
  });

  const chapter = {
    schema_version: '1.0.0',
    grantha,
    grantha_code: granthaCode,
    sthana,
    sthana_code: sthanaCode,
    adhyaya,
    title_en: normalizeDevanagariText(titleEn),
    title_sanskrit: normalizeDevanagariText(titleSanskrit),
    source_edition: normalizeDevanagariText(sourceEdition),
    verification_status: 'draft',
    updated_at: new Date().toISOString().replace(/\.\d{3}Z$/, 'Z'),
    shlokas,
  };

  return { chapter, flagReport };
}

export function existingChapterHasVerified(filePath) {
  if (!fs.existsSync(filePath)) return false;
  try {
    const existing = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    if (existing.verification_status === 'verified') return true;
    return Array.isArray(existing.shlokas) && existing.shlokas.some((s) => s.verification_status === 'verified');
  } catch {
    return false;
  }
}

function main() {
  const args = parseArgs(process.argv);
  if (args.help || !args.input || !args.grantha || !args.sthana || !args.adhyaya) {
    console.log(`Usage:
  node scripts/stage-to-draft.mjs \\
    --input <staging/intermediate/file.{json,csv,tsv}|staging/raw/xml/file.xml> \\
    --grantha <charaka|sushruta|ashtanga-hridaya|ashtanga-sangraha> \\
    --sthana <sthana-id> \\
    --adhyaya <number> \\
    --title-en "<English Title>" \\
    --title-sanskrit "<Devanagari Title>" \\
    --source "<Edition Citation>" \\
    [--dry-run] [--report <staging/reports/out.json>] [--strict-paths=<csv>]`);
    process.exit(args.help ? 0 : 1);
  }

  const inputPath = path.resolve(process.cwd(), args.input);
  if (!fs.existsSync(inputPath)) {
    console.error(`ERROR: Input file not found: ${inputPath}`);
    process.exit(1);
  }
  if (/\.pdf$/i.test(inputPath)) {
    console.error('ERROR: Raw PDF cannot be ingested directly. Extract OCR/text into staging/intermediate/ (JSON/CSV/TSV) first.');
    process.exit(1);
  }

  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'manifest.json'), 'utf8'));
  const gMeta = manifest.granthas.find((g) => g.id === args.grantha);
  if (!gMeta) {
    console.error(`ERROR: Unknown active grantha "${args.grantha}". Planned tiers must be added to manifest.json before staging.`);
    process.exit(1);
  }
  const sMeta = gMeta.sthanas.find((s) => s.id === args.sthana);
  if (!sMeta) {
    console.error(`ERROR: Unknown sthana "${args.sthana}" for ${args.grantha}`);
    process.exit(1);
  }
  const adhyaya = Number.parseInt(args.adhyaya, 10);
  if (!Number.isInteger(adhyaya) || adhyaya < 1 || adhyaya > sMeta.chapter_count) {
    console.error(`ERROR: adhyaya must be 1..${sMeta.chapter_count} for ${args.grantha}/${args.sthana}`);
    process.exit(1);
  }

  const raw = fs.readFileSync(inputPath, 'utf8');
  const lower = inputPath.toLowerCase();
  let rows = [];
  if (lower.endsWith('.xml')) rows = extractXmlVersesStub(raw);
  else if (lower.endsWith('.tsv')) rows = parseDelimited(raw, '\t');
  else if (lower.endsWith('.csv')) rows = parseDelimited(raw, ',');
  else {
    const parsed = JSON.parse(raw);
    rows = Array.isArray(parsed) ? parsed : Array.isArray(parsed.shlokas) ? parsed.shlokas : [];
  }

  if (rows.length === 0) {
    console.error('ERROR: No verse rows extracted from input.');
    process.exit(1);
  }

  const { chapter, flagReport } = buildDraftChapter({
    rows,
    grantha: gMeta.id,
    granthaCode: gMeta.code,
    sthana: sMeta.id,
    sthanaCode: sMeta.code,
    adhyaya,
    titleEn: args['title-en'] || `Adhyaya ${adhyaya}`,
    titleSanskrit: args['title-sanskrit'] || `अध्यायः ${adhyaya}`,
    sourceEdition: args.source || 'Staged draft — edition citation required before review',
  });

  const schemaErrors = [];
  validateChapterObject(chapter, path.basename(inputPath), schemaErrors, new Map());

  const padded = String(adhyaya).padStart(adhyaya >= 100 ? 3 : 2, '0');
  const outRel = path.join('data', 'samhita', gMeta.id, sMeta.id, `chapter-${padded}.json`);
  const outAbs = path.join(ROOT, outRel);
  const protectedVerified = existingChapterHasVerified(outAbs);

  if (args.report) {
    const reportAbs = path.resolve(process.cwd(), args.report);
    fs.mkdirSync(path.dirname(reportAbs), { recursive: true });
    fs.writeFileSync(
      reportAbs,
      JSON.stringify(
        {
          input: path.relative(ROOT, inputPath),
          target: outRel,
          dry_run: Boolean(args['dry-run']),
          verse_count: chapter.shlokas.length,
          forced_status: 'draft',
          protected_verified_target: protectedVerified,
          schema_errors: schemaErrors,
          flagged_verses: flagReport,
        },
        null,
        2
      ) + '\n',
      'utf8'
    );
  }

  if (schemaErrors.length > 0) {
    for (const e of schemaErrors) console.error(`ERROR: ${e}`);
    console.error(`FAIL: ${schemaErrors.length} schema error(s). Nothing written.`);
    process.exit(1);
  }
  if (protectedVerified) {
    console.error(`ERROR: Refusing to overwrite verified chapter at ${outRel}. Use manual human review.`);
    process.exit(1);
  }

  const strictPaths = args['strict-paths']
    ? String(args['strict-paths']).split(',').map((s) => s.trim()).filter(Boolean)
    : [];
  if (strictPaths.length > 0) {
    const strictCheck = validateCorpus({ rootDir: ROOT, strictVerified: true, strictPaths });
    if (!strictCheck.ok) {
      for (const e of strictCheck.errors) console.error(`ERROR: ${e}`);
      process.exit(1);
    }
  }

  console.log(`PREFLIGHT: ${chapter.shlokas.length} verse(s) normalized (NFC, forced status="draft"), ${flagReport.length} flagged for human review -> ${outRel}`);
  for (const f of flagReport.slice(0, 10)) {
    console.warn(`  FLAG ${f.id}: ${f.warnings.join('; ')}`);
  }

  if (args['dry-run']) {
    console.log('DRY RUN PASS: No chapter files or manifests were modified.');
    process.exit(0);
  }

  fs.mkdirSync(path.dirname(outAbs), { recursive: true });
  fs.writeFileSync(outAbs, JSON.stringify(chapter, null, 2) + '\n', 'utf8');
  updateManifest();
  console.log(`STAGED DRAFT: Wrote ${outRel} and refreshed data/manifest.json.`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main();
}
