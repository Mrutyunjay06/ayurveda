#!/usr/bin/env node
/**
 * Idempotent Suśruta Saṃhitā Ṭīkā TEI Importer — Dry-Run Only
 *
 * Targets reusable TEI XML sources (e.g. Sushruta Project eTexts, CC0 1.0) for:
 *   - Ḍalhaṇa (Nibandhasaṅgraha)       -> commentator_id: "dalhana", code: "DAL"
 *   - Gayadāsa (Nyāyacandrikā Pañjikā) -> commentator_id: "gayadasa", code: "GAY"
 *
 * Safety & Compliance Guardrails:
 *   - Strictly defaults to --dry-run (emits preview/alignment report to stdout
 *     or a path outside data/ such as /tmp/).
 *   - Explicitly REFUSES --apply / --write or any output path inside data/commentary/
 *     or data/samhita/ (or anywhere under data/).
 *   - Zero network downloads (reads only local TEI XML passed via --input).
 *   - Strict license gate: rejects GRETIL, login-gated/restricted sources, NC/ND
 *     clauses, and missing licenses. Allows only explicit CC0 / PD / CC BY / CC BY-SA.
 *   - Validates chapter/verse alignment against all 186 existing Suśruta chapters
 *     (8,322 draft mūla verses) without forcing unmapped prefaces or colophons.
 *   - Deterministic, idempotent output (stable record IDs + SHA-256 content hashes).
 *   - Every staged record remains strictly "draft" (0 "verified").
 *
 * Usage:
 *   node scripts/import-commentary-tei.mjs --commentator dalhana --input /path/to/file.xml --dry-run
 *   node scripts/import-commentary-tei.mjs --commentator gayadasa --input /path/to/file.xml --report /tmp/gayadasa-preview.json
 *   node scripts/import-commentary-tei.mjs --self-test
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DEFAULT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export const SUSHRUTA_COMMENTATORS = Object.freeze({
  dalhana: Object.freeze({
    commentator_id: 'dalhana',
    commentator: 'Ḍalhaṇa',
    work: 'Nibandhasaṅgraha',
    code: 'DAL',
    expected_scope: 'All 6 sthānas (186 chapters, extant sections)',
  }),
  gayadasa: Object.freeze({
    commentator_id: 'gayadasa',
    commentator: 'Gayadāsa',
    work: 'Nyāyacandrikā Pañjikā',
    code: 'GAY',
    expected_scope: 'Nidānasthāna (16 chapters, extant)',
  }),
});

export const SUSHRUTA_STHANAS = Object.freeze({
  sutrasthana: Object.freeze({ code: 'SU', chapters: 46 }),
  nidanasthana: Object.freeze({ code: 'NI', chapters: 16 }),
  sharirasthana: Object.freeze({ code: 'SA', chapters: 10 }),
  chikitsasthana: Object.freeze({ code: 'CI', chapters: 40 }),
  kalpasthana: Object.freeze({ code: 'KA', chapters: 8 }),
  uttaratantra: Object.freeze({ code: 'UT', chapters: 66 }),
});

const BLOCKED_SOURCE_RE = /\b(gretil|sub\.uni-goettingen\.de|login[- ]?required|paywall|all rights reserved|restricted|non[- ]?commercial|no[- ]?derivs?|cc[- ]by[- ]nc|cc[- ]by[- ]nd)\b/i;
const ALLOWED_LICENCE_RE = /\b(cc0(?:\s+1\.0)?|public domain(?:\s+dedication)?|cc[- ]by(?:[- ]sa)?(?:\s+\d(?:\.\d)?)?)\b/i;

export function decodeXmlEntities(str) {
  return String(str ?? '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&amp;/g, '&');
}

export function cleanText(str) {
  return decodeXmlEntities(String(str ?? '').replace(/<note\b[^>]*>[\s\S]*?<\/note>/gi, ' ').replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

export function extractTeiLicence(xml) {
  const headerMatch = String(xml ?? '').match(/<teiHeader\b[^>]*>([\s\S]*?)<\/teiHeader>/i);
  const header = headerMatch ? headerMatch[1] : '';
  const availMatch = header.match(/<availability\b[^>]*>([\s\S]*?)<\/availability>/i);
  const licMatch = (availMatch ? availMatch[1] : header).match(/<licence\b[^>]*>([\s\S]*?)<\/licence>/i);
  const text = cleanText(licMatch ? licMatch[1] : availMatch ? availMatch[1] : '');
  const targetAttr = licMatch ? (licMatch[0].match(/\btarget\s*=\s*["']([^"']+)["']/i)?.[1] || null) : null;
  const sourceDescMatch = header.match(/<sourceDesc\b[^>]*>([\s\S]*?)<\/sourceDesc>/i);
  const sourceDesc = cleanText(sourceDescMatch ? sourceDescMatch[1] : '');
  return {
    header_found: Boolean(headerMatch),
    licence_text: text,
    licence_url: targetAttr,
    source_desc: sourceDesc,
  };
}

export function checkLicenseGate({ licenceText = '', licenceUrl = '', sourceUrl = '', sourceDesc = '' } = {}) {
  const combined = [licenceText, licenceUrl, sourceUrl, sourceDesc].filter(Boolean).join(' | ');
  if (!String(licenceText || '').trim()) {
    return { allowed: false, reason: 'Missing explicit <licence>/<availability> statement in TEI header.' };
  }
  const blocked = combined.match(BLOCKED_SOURCE_RE);
  if (blocked) {
    return { allowed: false, reason: `Restricted/disallowed source or licence token detected: "${blocked[0]}".` };
  }
  if (!ALLOWED_LICENCE_RE.test(licenceText)) {
    return {
      allowed: false,
      reason: `Licence "${licenceText}" does not match explicit reusable open-licence allowlist (CC0 / Public Domain / CC BY / CC BY-SA).`,
    };
  }
  return { allowed: true, reason: `Explicit reusable licence verified: "${licenceText}".` };
}

export function assertSafeOutputPath(outPath, { rootDir = ROOT_DEFAULT } = {}) {
  if (!outPath) return { safe: true };
  const resolved = path.resolve(outPath);
  const dataDir = path.resolve(rootDir, 'data');
  const relToData = path.relative(dataDir, resolved);
  if (relToData === '' || (!relToData.startsWith('..') && !path.isAbsolute(relToData))) {
    return {
      safe: false,
      reason: `Refusing to write inside data/ (${resolved}). Dry-run preview reports may only go to stdout or a non-data path such as /tmp/.`,
    };
  }
  return { safe: true, resolved };
}

export function loadSushrutaIndex({ rootDir = ROOT_DEFAULT } = {}) {
  const manifest = JSON.parse(fs.readFileSync(path.join(rootDir, 'data/manifest.json'), 'utf8'));
  const ss = (manifest.granthas || []).find((g) => g.id === 'sushruta');
  if (!ss) throw new Error('Suśruta Saṃhitā (id="sushruta") missing from data/manifest.json');

  const chapters = new Map();
  let totalChapters = 0;
  let totalVerses = 0;

  for (const st of ss.sthanas || []) {
    for (const ch of st.chapters || []) {
      const fullPath = path.join(rootDir, 'data', ch.path);
      const chData = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
      const verseIds = new Set((chData.shlokas || []).map((s) => s.id));
      const key = `${st.id}::${ch.adhyaya}`;
      chapters.set(key, {
        sthana: st.id,
        sthana_code: st.code,
        adhyaya: ch.adhyaya,
        path: ch.path,
        verse_count: verseIds.size,
        verse_ids: verseIds,
      });
      totalChapters += 1;
      totalVerses += verseIds.size;
    }
  }

  return {
    grantha: 'sushruta',
    grantha_code: ss.code || 'SS',
    total_chapters: totalChapters,
    total_verses: totalVerses,
    chapters,
  };
}

function normalizeSthanaName(raw) {
  const s = String(raw || '').trim().toLowerCase().replace(/[^a-z]/g, '');
  if (s.startsWith('sutra')) return 'sutrasthana';
  if (s.startsWith('nidana')) return 'nidanasthana';
  if (s.startsWith('sarira') || s.startsWith('sharira')) return 'sharirasthana';
  if (s.startsWith('cikitsa') || s.startsWith('chikitsa')) return 'chikitsasthana';
  if (s.startsWith('kalpa')) return 'kalpasthana';
  if (s.startsWith('uttara')) return 'uttaratantra';
  return null;
}

function sha256Hex(text) {
  return crypto.createHash('sha256').update(String(text || ''), 'utf8').digest('hex');
}

function parseAttr(attrStr, name) {
  const re = new RegExp(`\\b${name}\\s*=\\s*["']([^"']+)["']`, 'i');
  return attrStr.match(re)?.[1] || null;
}

/**
 * Deterministic, minimal TEI chapter/ab parser supporting:
 *   <div type="chapter" n="1" subtype="sutrasthana"> (or sthana="..." / data-sthana="...")
 *     <ab type="mula"><seg type="unit" n="1">...</seg></ab>
 *     <ab type="commentary" corresp="#dalhana" n="1">...</ab>
 *   </div>
 */
export function parseTeiBlocks(xml) {
  const chapters = [];
  const divRe = /<div\b([^>]*)>([\s\S]*?)<\/div>/gi;
  let m;
  while ((m = divRe.exec(String(xml ?? ''))) !== null) {
    const attrs = m[1];
    const body = m[2];
    const type = (parseAttr(attrs, 'type') || '').toLowerCase();
    if (type && type !== 'chapter' && type !== 'adhyaya') continue;
    const rawSthana = parseAttr(attrs, 'subtype') || parseAttr(attrs, 'sthana') || parseAttr(attrs, 'ana') || '';
    const sthana = normalizeSthanaName(rawSthana);
    const nRaw = parseAttr(attrs, 'n') || '';
    const adhyaya = Number.parseInt(nRaw, 10);
    if (!sthana || !Number.isInteger(adhyaya) || adhyaya < 1) continue;

    const abRe = /<ab\b([^>]*)>([\s\S]*?)<\/ab>/gi;
    const blocks = [];
    let ab;
    while ((ab = abRe.exec(body)) !== null) {
      const abAttrs = ab[1];
      const abInner = ab[2];
      const abType = (parseAttr(abAttrs, 'type') || '').toLowerCase();
      const segs = [];
      const segRe = /<seg\b([^>]*)>([\s\S]*?)<\/seg>/gi;
      let seg;
      while ((seg = segRe.exec(abInner)) !== null) {
        segs.push({
          type: parseAttr(seg[1], 'type'),
          n: parseAttr(seg[1], 'n'),
          text: cleanText(seg[2]),
        });
      }
      const noteCount = (abInner.match(/<note\b/gi) || []).length;
      blocks.push({
        type: abType,
        subtype: parseAttr(abAttrs, 'subtype'),
        corresp: parseAttr(abAttrs, 'corresp'),
        n: parseAttr(abAttrs, 'n'),
        segs,
        note_count: noteCount,
        text: cleanText(abInner),
      });
    }
    chapters.push({ sthana, adhyaya, blocks });
  }
  chapters.sort((a, b) => a.sthana.localeCompare(b.sthana) || a.adhyaya - b.adhyaya);
  return chapters;
}

export function stageCommentaryDryRun({
  xml,
  commentatorKey,
  sourceUrl = '',
  sushrutaIndex,
  retrievalDate = new Date().toISOString().slice(0, 10),
} = {}) {
  const comm = SUSHRUTA_COMMENTATORS[commentatorKey];
  if (!comm) {
    throw new Error(`Unsupported commentator "${commentatorKey}". Expected one of: ${Object.keys(SUSHRUTA_COMMENTATORS).join(', ')}`);
  }

  const lic = extractTeiLicence(xml);
  const gate = checkLicenseGate({
    licenceText: lic.licence_text,
    licenceUrl: lic.licence_url || '',
    sourceUrl,
    sourceDesc: lic.source_desc,
  });

  if (!gate.allowed) {
    return {
      ok: false,
      mode: 'dry-run',
      blocked_reason: gate.reason,
      license_gate: { ...gate, ...lic },
      commentator: comm,
      mutated_files: [],
      chapters: [],
      totals: { chapters_seen: 0, chapters_aligned: 0, chapters_missing_in_corpus: 0, records: 0, mapped: 0, unmapped: 0, verified: 0 },
    };
  }

  const parsedChapters = parseTeiBlocks(xml);
  const stagedChapters = [];
  let totalRecords = 0;
  let totalMapped = 0;
  let totalUnmapped = 0;
  let missingInCorpus = 0;

  for (const ch of parsedChapters) {
    const corpusCh = sushrutaIndex.chapters.get(`${ch.sthana}::${ch.adhyaya}`) || null;
    if (!corpusCh) {
      missingInCorpus += 1;
      stagedChapters.push({
        sthana: ch.sthana,
        adhyaya: ch.adhyaya,
        status: 'missing_in_corpus',
        records: [],
      });
      continue;
    }

    let lastMulaNums = [];
    const records = [];
    let seq = 0;

    for (const blk of ch.blocks) {
      if (blk.type === 'mula') {
        const nums = [];
        for (const s of blk.segs) {
          if (s.type === 'unit' && s.n) {
            const mNum = s.n.match(/^(\d+)(?:\s*-\s*(\d+))?$/);
            if (mNum) {
              const start = Number.parseInt(mNum[1], 10);
              const end = mNum[2] ? Number.parseInt(mNum[2], 10) : start;
              for (let v = start; v <= end && v - start < 40; v++) nums.push(v);
            }
          }
        }
        lastMulaNums = nums;
        continue;
      }

      if (blk.type !== 'commentary') continue;
      // If corresp/subtype labels a different commentator, skip it deterministically
      const tag = `${blk.corresp || ''} ${blk.subtype || ''}`.toLowerCase();
      if (tag.trim() && !tag.includes(comm.commentator_id) && !tag.includes(comm.code.toLowerCase())) {
        continue;
      }
      if (!blk.text) continue;

      seq += 1;
      const validRefs = [];
      for (const vn of lastMulaNums) {
        const candidateId = `SS.${corpusCh.sthana_code}.${ch.adhyaya}.${vn}`;
        if (corpusCh.verse_ids.has(candidateId) && !validRefs.includes(candidateId)) {
          validRefs.push(candidateId);
        }
      }

      const alignmentConfidence = validRefs.length === 0 ? 'unmapped' : validRefs.length === 1 ? 'exact' : 'range';
      const id = `COM.${comm.code}.SS.${corpusCh.sthana_code}.${ch.adhyaya}.${seq}`;
      const contentHash = sha256Hex(`${id}|${validRefs.join(',')}|${blk.text}`);

      records.push({
        id,
        verse_refs: validRefs,
        commentator: comm.commentator,
        work: comm.work,
        text_iast: blk.text,
        text_devanagari: '', // Populated only during approved deterministic transliteration step
        alignment_confidence: alignmentConfidence,
        source_edition: lic.source_desc || sourceUrl || 'TEI source (dry-run preview)',
        licence: lic.licence_text,
        attribution: lic.source_desc || sourceUrl || 'pending attribution check',
        verification_status: 'draft',
        review_status: 'draft',
        notes:
          validRefs.length === 0
            ? 'Dry-run staged unmapped block (no matching corpus mūla verse in preceding block); never forced.'
            : `Dry-run staged against existing Suśruta chapter (${corpusCh.path}).${blk.note_count ? ` ${blk.note_count} editor note(s) excluded.` : ''}`,
        content_sha256: contentHash,
      });

      totalRecords += 1;
      if (validRefs.length > 0) totalMapped += 1;
      else totalUnmapped += 1;
    }

    stagedChapters.push({
      sthana: ch.sthana,
      sthana_code: corpusCh.sthana_code,
      adhyaya: ch.adhyaya,
      corpus_path: corpusCh.path,
      corpus_verse_count: corpusCh.verse_count,
      status: 'aligned_dry_run',
      record_count: records.length,
      mapped_count: records.filter((r) => r.verse_refs.length > 0).length,
      unmapped_count: records.filter((r) => r.verse_refs.length === 0).length,
      records,
    });
  }

  const canonicalHash = sha256Hex(JSON.stringify(stagedChapters));
  return {
    ok: true,
    mode: 'dry-run',
    generated_by: 'scripts/import-commentary-tei.mjs',
    retrieval_date: retrievalDate,
    mutated_files: [],
    schema_note: 'Preview payload carries extra staging fields (review_status, attribution, content_sha256); strip/map to data/schema/commentary.schema.json only during an approved import PR.',
    license_gate: { ...gate, ...lic },
    commentator: comm,
    corpus_baseline: {
      grantha: 'sushruta',
      total_chapters: sushrutaIndex.total_chapters,
      total_verses: sushrutaIndex.total_verses,
    },
    idempotency_sha256: canonicalHash,
    totals: {
      chapters_seen: parsedChapters.length,
      chapters_aligned: parsedChapters.length - missingInCorpus,
      chapters_missing_in_corpus: missingInCorpus,
      records: totalRecords,
      mapped: totalMapped,
      unmapped: totalUnmapped,
      verified: 0,
    },
    chapters: stagedChapters,
  };
}

export function runSelfTest({ rootDir = ROOT_DEFAULT } = {}) {
  const idx = loadSushrutaIndex({ rootDir });
  if (idx.total_chapters !== 186) {
    throw new Error(`Expected 186 Suśruta chapters on disk, found ${idx.total_chapters}`);
  }

  const sampleTei = `<?xml version="1.0" encoding="UTF-8"?>
<TEI xmlns="http://www.tei-c.org/ns/1.0">
  <teiHeader>
    <fileDesc>
      <sourceDesc><p>Synthetic dry-run test fixture modeled on Sushruta Project eTexts structure (no bundled text)</p></sourceDesc>
      <publicationStmt><availability><licence>CC0 1.0 Universal (public domain dedication)</licence></availability></publicationStmt>
    </fileDesc>
  </teiHeader>
  <text><body>
    <div type="chapter" subtype="sutrasthana" n="1">
      <ab type="commentary" corresp="#dalhana">preface note before first mula unit</ab>
      <ab type="mula"><seg type="unit" n="1">athāto vedotpattiṃ vyākhyāsyāmaḥ</seg></ab>
      <ab type="commentary" corresp="#dalhana">vedotpattim adhyāyaṃ vyākhyātuṃ <note>variant</note> āha</ab>
      <ab type="mula"><seg type="unit" n="2-3">sample range unit</seg></ab>
      <ab type="commentary" corresp="#dalhana">range commentary block</ab>
      <ab type="commentary" corresp="#gayadasa">other commentator skipped for dalhana</ab>
    </div>
  </body></text>
</TEI>`;

  const run1 = stageCommentaryDryRun({
    xml: sampleTei,
    commentatorKey: 'dalhana',
    sourceUrl: 'https://sushrutaproject.github.io/eTexts/',
    sushrutaIndex: idx,
    retrievalDate: '2026-12-30',
  });
  const run2 = stageCommentaryDryRun({
    xml: sampleTei,
    commentatorKey: 'dalhana',
    sourceUrl: 'https://sushrutaproject.github.io/eTexts/',
    sushrutaIndex: idx,
    retrievalDate: '2026-12-30',
  });

  if (!run1.ok) throw new Error(`Self-test run1 failed: ${run1.blocked_reason}`);
  if (run1.idempotency_sha256 !== run2.idempotency_sha256) throw new Error('Non-idempotent output hash!');
  if (run1.totals.records !== 3 || run1.totals.mapped !== 2 || run1.totals.unmapped !== 1 || run1.totals.verified !== 0) {
    throw new Error(`Unexpected self-test totals: ${JSON.stringify(run1.totals)}`);
  }

  // Verify license gate blocks GRETIL / NC / missing license
  const gretil = checkLicenseGate({ licenceText: 'CC BY-NC-SA 3.0', sourceUrl: 'https://gretil.sub.uni-goettingen.de/' });
  if (gretil.allowed) throw new Error('License gate failed to block GRETIL/NC source');
  const missingLic = checkLicenseGate({ licenceText: '' });
  if (missingLic.allowed) throw new Error('License gate failed to block missing license');
  const unsafePath = assertSafeOutputPath(path.join(rootDir, 'data/commentary/sushruta/dalhana/sutrasthana/chapter-01.json'), { rootDir });
  if (unsafePath.safe) throw new Error('Output guard failed to block write into data/commentary/');
  const unsafeSamhita = assertSafeOutputPath(path.join(rootDir, 'data/samhita/sushruta/sutrasthana/chapter-01.json'), { rootDir });
  if (unsafeSamhita.safe) throw new Error('Output guard failed to block write into data/samhita/');

  return {
    ok: true,
    sushruta_chapters: idx.total_chapters,
    sushruta_verses: idx.total_verses,
    idempotency_sha256: run1.idempotency_sha256,
    totals: run1.totals,
    license_gate_blocks_gretil_nc: !gretil.allowed,
    license_gate_blocks_missing: !missingLic.allowed,
    blocks_data_writes: !unsafePath.safe && !unsafeSamhita.safe,
  };
}

function parseCliArgs(argv) {
  const args = { commentator: null, input: null, sourceUrl: '', report: null, dryRun: true, apply: false, selfTest: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--commentator' && argv[i + 1]) args.commentator = argv[++i].toLowerCase();
    else if (a === '--input' && argv[i + 1]) args.input = argv[++i];
    else if (a === '--source-url' && argv[i + 1]) args.sourceUrl = argv[++i];
    else if (a === '--report' && argv[i + 1]) args.report = argv[++i];
    else if (a === '--dry-run') args.dryRun = true;
    else if (a === '--apply' || a === '--write') args.apply = true;
    else if (a === '--self-test') args.selfTest = true;
  }
  return args;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const args = parseCliArgs(process.argv.slice(2));
  if (args.apply) {
    console.error(
      'ERROR: Refusing write/--apply into data/commentary/ or data/samhita/. Use --dry-run (default) with optional --report /tmp/<name>.json.'
    );
    process.exit(1);
  }
  if (args.selfTest) {
    const res = runSelfTest({ rootDir: ROOT_DEFAULT });
    console.log(`PASS: import-commentary-tei.mjs self-test ok (${res.sushruta_chapters} Suśruta chapters / ${res.sushruta_verses} verses, idempotent sha256=${res.idempotency_sha256.slice(0, 12)}, license/path gates enforced).`);
    process.exit(0);
  }
  if (!args.commentator || !args.input) {
    console.error(
      'Usage: node scripts/import-commentary-tei.mjs --commentator dalhana|gayadasa --input <local.xml> [--dry-run] [--report /tmp/preview.json]\n       node scripts/import-commentary-tei.mjs --self-test'
    );
    process.exit(1);
  }
  if (args.report) {
    const guard = assertSafeOutputPath(args.report, { rootDir: ROOT_DEFAULT });
    if (!guard.safe) {
      console.error(`ERROR: ${guard.reason}`);
      process.exit(1);
    }
  }

  const xml = fs.readFileSync(path.resolve(args.input), 'utf8');
  const sushrutaIndex = loadSushrutaIndex({ rootDir: ROOT_DEFAULT });
  const result = stageCommentaryDryRun({
    xml,
    commentatorKey: args.commentator,
    sourceUrl: args.sourceUrl,
    sushrutaIndex,
  });

  const outJson = `${JSON.stringify(result, null, 2)}\n`;
  if (args.report) {
    const target = path.resolve(args.report);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, outJson, 'utf8');
    console.log(
      `${result.ok ? 'DRY-RUN preview written' : 'BLOCKED report written'} to ${args.report} (0 mutations to data/).`
    );
  } else {
    process.stdout.write(outJson);
  }
  if (!result.ok) process.exit(1);
}
