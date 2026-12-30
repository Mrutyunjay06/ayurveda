#!/usr/bin/env node
/**
 * Reusable builder & strict validator for direct-transcribed commentary JSON shards
 * (bypasses TEI XML when transcribing/proofing straight from Public Domain print scans).
 *
 * Default mode is --dry-run. Writes strictly inside data/commentary/ only when both
 * --apply and --confirm-live-write are passed. Never touches data/samhita/.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const COM_ID_RE = /^COM\.[A-Z]{3}\.[A-Z]{2,3}\.[A-Z]{2,3}\.\d+\.\d+$/;
const SHLOKA_ID_RE = /^[A-Z]{2,3}\.[A-Z]{2,3}\.\d+\.[0-9a-zA-Z]+$/;
const ROOT_REQUIRED = [
  'schema_version', 'layer', 'grantha', 'grantha_code', 'sthana', 'sthana_code',
  'adhyaya', 'commentator', 'commentator_id', 'work', 'source_edition',
  'licence', 'verification_status', 'records',
];
const ROOT_ALLOWED = new Set([...ROOT_REQUIRED, 'updated_at']);
const REC_REQUIRED = [
  'id', 'verse_refs', 'commentator', 'work', 'text_iast', 'text_devanagari',
  'alignment_confidence', 'source_edition', 'licence', 'verification_status', 'notes',
];
const REC_ALLOWED = new Set(REC_REQUIRED);

const VOWELS = {
  'अ': 'a', 'आ': 'ā', 'इ': 'i', 'ई': 'ī', 'उ': 'u', 'ऊ': 'ū',
  'ऋ': 'ṛ', 'ॠ': 'ṝ', 'ऌ': 'ḷ', 'ॡ': 'ḹ',
  'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au',
  'ऍ': 'ê', 'ऑ': 'ô',
};
const MATRAS = {
  'ा': 'ā', 'ि': 'i', 'ी': 'ī', 'ु': 'u', 'ू': 'ū',
  'ृ': 'ṛ', 'ॄ': 'ṝ', 'ॢ': 'ḷ', 'ॣ': 'ḹ',
  'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au',
  'ॅ': 'ê', 'ॉ': 'ô',
};
const CONSONANTS = {
  'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'ṅ',
  'च': 'c', 'छ': 'ch', 'ज': 'j', 'झ': 'jh', 'ञ': 'ñ',
  'ट': 'ṭ', 'ठ': 'ṭh', 'ड': 'ḍ', 'ढ': 'ḍh', 'ण': 'ṇ',
  'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n',
  'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm',
  'य': 'y', 'र': 'r', 'ल': 'l', 'ळ': 'ḷ', 'व': 'v',
  'श': 'ś', 'ष': 'ṣ', 'स': 's', 'ह': 'h',
};
const DIGITS = {
  '०': '0', '१': '1', '२': '2', '३': '3', '४': '4',
  '५': '5', '६': '6', '७': '7', '८': '8', '९': '9',
};

/**
 * Deterministic Devanagari -> IAST transliteration suitable for commentary draft layer.
 * Preserves punctuation, quotation marks, dandas (| / ||), avagrahas ('), and brackets.
 */
export function devanagariToIast(input) {
  const s = String(input || '').normalize('NFC');
  let out = '';
  for (let i = 0; i < s.length; i += 1) {
    const ch = s[i];
    const next = s[i + 1];
    if (ch in CONSONANTS) {
      out += CONSONANTS[ch];
      if (next === '्') {
        i += 1; // virama suppresses inherent 'a'
      } else if (next && next in MATRAS) {
        out += MATRAS[next];
        i += 1;
      } else {
        out += 'a';
      }
    } else if (ch in VOWELS) {
      out += VOWELS[ch];
    } else if (ch === 'ं') {
      out += 'ṃ';
    } else if (ch === 'ँ') {
      out += 'm̐';
    } else if (ch === 'ः') {
      out += 'ḥ';
    } else if (ch === 'ऽ') {
      out += '’';
    } else if (ch === '्') {
      // orphan virama
    } else if (ch === '।') {
      out += '|';
    } else if (ch === '॥') {
      out += '||';
    } else if (ch === '०' && i > 0 && /[\u0900-\u097F]/.test(s[i - 1])) {
      // Devanagari abbreviation sign (e.g., न्या० च०)
      out += '.';
    } else if (ch in DIGITS) {
      out += DIGITS[ch];
    } else if (ch === '॰') {
      out += '.';
    } else {
      out += ch;
    }
  }
  return out.replace(/[ \t]+/g, ' ').trim();
}

function parseArgs(argv) {
  const args = { dryRun: true, apply: false, confirmLiveWrite: false };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--input') args.input = argv[++i];
    else if (a === '--output') args.output = argv[++i];
    else if (a === '--proof') args.proof = argv[++i];
    else if (a === '--apply') { args.apply = true; args.dryRun = false; }
    else if (a === '--dry-run') { args.dryRun = true; args.apply = false; }
    else if (a === '--confirm-live-write') args.confirmLiveWrite = true;
    else if (a === '--help' || a === '-h') args.help = true;
    else throw new Error(`Unknown flag: ${a}`);
  }
  return args;
}

function assertAllowedKeys(obj, required, allowed, ctx) {
  for (const k of required) {
    if (!(k in obj)) throw new Error(`${ctx}: missing required key "${k}"`);
  }
  for (const k of Object.keys(obj)) {
    if (!allowed.has(k)) throw new Error(`${ctx}: unexpected key "${k}" (additionalProperties: false)`);
  }
}

export function buildCommentaryShard(raw, { corpusChapterPath }) {
  const ch = JSON.parse(fs.readFileSync(corpusChapterPath, 'utf8'));
  const validVerseIds = new Set((ch.shlokas || []).map((s) => s.id));
  const paddedAdhyaya = String(raw.adhyaya).padStart(2, '0');
  const idPrefix = `COM.${raw.commentator_prefix}.${raw.grantha_code}.${raw.sthana_code}.${paddedAdhyaya}`;
  const seenIds = new Set();
  const coveredVerses = new Set();
  const proofRows = [];

  const records = raw.blocks.map((b, idx) => {
    const seq = idx + 1;
    const id = `${idPrefix}.${seq}`;
    if (!COM_ID_RE.test(id)) throw new Error(`Invalid commentary ID generated: ${id}`);
    if (seenIds.has(id)) throw new Error(`Duplicate commentary ID: ${id}`);
    seenIds.add(id);

    const verseRefs = Array.isArray(b.verse_refs) ? [...b.verse_refs] : [];
    for (const ref of verseRefs) {
      if (!SHLOKA_ID_RE.test(ref)) throw new Error(`${id}: invalid verse_ref "${ref}"`);
      if (!validVerseIds.has(ref)) throw new Error(`${id}: verse_ref "${ref}" not found in ${path.relative(ROOT, corpusChapterPath)}`);
      coveredVerses.add(ref);
    }

    const textDeva = String(b.text_devanagari || '').normalize('NFC').replace(/\s+/g, ' ').trim();
    if (!textDeva) throw new Error(`${id}: empty text_devanagari`);
    if (textDeva.includes('\uFFFD') || textDeva.includes('\u25CC')) {
      throw new Error(`${id}: replacement or dotted-circle character found`);
    }

    const textIast = String(b.text_iast || devanagariToIast(textDeva)).normalize('NFC').replace(/\s+/g, ' ').trim();
    if (!textIast) throw new Error(`${id}: empty text_iast`);

    const alignment = verseRefs.length === 1 ? 'exact' : verseRefs.length > 1 ? 'range' : 'unmapped';
    const parts = [
      `review_status: draft`,
      `source_id: ${raw.source_id}`,
      `printed_pages: ${b.printed_pages}`,
      `pdf_pages: ${b.pdf_pages}`,
      `print_label: ${b.print_label}`,
    ];
    if (b.kind) parts.push(`kind: ${b.kind}`);
    if (Array.isArray(b.uncertain) && b.uncertain.length > 0) {
      parts.push(`uncertain: ${b.uncertain.join('; ')}`);
    }
    if (b.notes) parts.push(String(b.notes).trim());
    const notes = parts.join('; ');

    proofRows.push({
      seq,
      id,
      printed_pages: b.printed_pages,
      pdf_pages: b.pdf_pages,
      print_label: b.print_label,
      verse_refs: verseRefs,
      alignment_confidence: alignment,
      uncertain: b.uncertain || [],
      excerpt: textDeva.length > 140 ? `${textDeva.slice(0, 140)}…` : textDeva,
    });

    const rec = {
      id,
      verse_refs: verseRefs,
      commentator: raw.commentator,
      work: raw.work,
      text_iast: textIast,
      text_devanagari: textDeva,
      alignment_confidence: alignment,
      source_edition: raw.source_edition,
      licence: raw.licence,
      verification_status: 'draft',
      notes,
    };
    assertAllowedKeys(rec, REC_REQUIRED, REC_ALLOWED, id);
    return rec;
  });

  const shard = {
    schema_version: '1.0.0',
    layer: 'commentary',
    grantha: raw.grantha,
    grantha_code: raw.grantha_code,
    sthana: raw.sthana,
    sthana_code: raw.sthana_code,
    adhyaya: raw.adhyaya,
    commentator: raw.commentator,
    commentator_id: raw.commentator_id,
    work: raw.work,
    source_edition: raw.source_edition,
    licence: raw.licence,
    verification_status: 'draft',
    updated_at: raw.updated_at || '2026-12-30',
    records,
  };
  assertAllowedKeys(shard, ROOT_REQUIRED, ROOT_ALLOWED, 'root');

  const jsonText = `${JSON.stringify(shard, null, 2)}\n`;
  const sha256 = crypto.createHash('sha256').update(jsonText).digest('hex');

  return {
    shard,
    jsonText,
    sha256,
    stats: {
      total_records: records.length,
      mapped_records: records.filter((r) => r.verse_refs.length > 0).length,
      unmapped_records: records.filter((r) => r.verse_refs.length === 0).length,
      exact_records: records.filter((r) => r.alignment_confidence === 'exact').length,
      range_records: records.filter((r) => r.alignment_confidence === 'range').length,
      covered_verses: coveredVerses.size,
      total_chapter_verses: validVerseIds.size,
      uncertain_blocks: raw.blocks.filter((b) => Array.isArray(b.uncertain) && b.uncertain.length > 0).length,
    },
    proofRows,
  };
}

function renderProofMarkdown(raw, result) {
  const lines = [
    `# Local Proof Sheet — ${raw.grantha} ${raw.sthana_code}.${raw.adhyaya} (${raw.commentator})`,
    '',
    `- **Source:** ${raw.source_edition}`,
    `- **Licence:** ${raw.licence}`,
    `- **Verification status:** draft (0 verified)`,
    `- **SHA-256:** \`${result.sha256}\``,
    `- **Stats:** ${result.stats.total_records} records (${result.stats.mapped_records} mapped: ${result.stats.exact_records} exact, ${result.stats.range_records} range; ${result.stats.unmapped_records} unmapped) covering **${result.stats.covered_verses} / ${result.stats.total_chapter_verses}** corpus verses; **${result.stats.uncertain_blocks}** block(s) with uncertain/print-anomaly notes.`,
    '',
    '| # | ID | Printed p. | PDF p. | Print label | Corpus `verse_refs` | Align | Uncertain notes | Devanāgarī opening |',
    '| --- | --- | --- | --- | --- | --- | --- | --- | --- |',
  ];
  for (const r of result.proofRows) {
    const refs = r.verse_refs.length ? r.verse_refs.join(', ') : '_(unmapped)_';
    const unc = r.uncertain.length ? r.uncertain.join('; ').replace(/\|/g, '/') : '—';
    const exc = r.excerpt.replace(/\|/g, '/');
    lines.push(`| ${r.seq} | \`${r.id}\` | ${r.printed_pages} | ${r.pdf_pages} | ${r.print_label} | ${refs} | ${r.alignment_confidence} | ${unc} | ${exc} |`);
  }
  lines.push('');
  return lines.join('\n');
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help || !args.input) {
    console.log('Usage: node scripts/build-commentary-json.mjs --input <raw.json> [--output data/commentary/...] [--proof /tmp/proof.md] [--dry-run | --apply --confirm-live-write]');
    process.exit(args.help ? 0 : 1);
  }
  if (args.apply && !args.confirmLiveWrite) {
    throw new Error('Refusing live write: pass both --apply and --confirm-live-write.');
  }

  const raw = JSON.parse(fs.readFileSync(path.resolve(args.input), 'utf8'));
  const chFile = `chapter-${String(raw.adhyaya).padStart(2, '0')}.json`;
  const corpusChapterPath = path.join(ROOT, 'data', 'samhita', raw.grantha, raw.sthana, chFile);
  if (!fs.existsSync(corpusChapterPath)) {
    throw new Error(`Target corpus chapter not found: ${corpusChapterPath}`);
  }

  const result = buildCommentaryShard(raw, { corpusChapterPath });

  if (args.proof) {
    const proofAbs = path.resolve(args.proof);
    const relToRepo = path.relative(ROOT, proofAbs);
    if (!relToRepo.startsWith('..') && !path.isAbsolute(relToRepo)) {
      throw new Error(`Refusing to write proof sheet inside repository: ${proofAbs}`);
    }
    fs.mkdirSync(path.dirname(proofAbs), { recursive: true });
    fs.writeFileSync(proofAbs, renderProofMarkdown(raw, result), 'utf8');
  }

  if (args.apply) {
    if (!args.output) throw new Error('--output is required with --apply');
    const outAbs = path.resolve(args.output);
    const allowedDir = path.join(ROOT, 'data', 'commentary') + path.sep;
    if (!outAbs.startsWith(allowedDir)) {
      throw new Error(`Refusing write outside data/commentary/: ${outAbs}`);
    }
    fs.mkdirSync(path.dirname(outAbs), { recursive: true });
    fs.writeFileSync(outAbs, result.jsonText, 'utf8');
  }

  console.log(JSON.stringify({
    mode: args.apply ? 'apply' : 'dry-run',
    output: args.apply ? path.relative(ROOT, path.resolve(args.output)) : null,
    proof: args.proof || null,
    sha256: result.sha256,
    stats: result.stats,
  }, null, 2));
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main();
}
