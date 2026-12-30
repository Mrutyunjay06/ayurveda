#!/usr/bin/env node
/**
 * Read-Only Corpus & Commentary Gap / Drift Audit (Batch 0)
 *
 * Strictly read-only: never writes to data/samhita/, data/commentary/, data/qbank/,
 * data/dravya/, or scripts/pyq-verse-link-overrides.json.
 *
 * Walks actual files and manifests across data/samhita/ and data/commentary/,
 * reconciles README.md and docs/LICENSING.md, reports exact chapter/fragment
 * gaps and unmapped commentary counts, and catalogues missing major tikas and
 * reuse tiers (reusable_tei, public_domain_scan, restricted_or_unclear).
 *
 * Usage:
 *   node scripts/audit-corpus-gaps.mjs           # Markdown report to stdout
 *   node scripts/audit-corpus-gaps.mjs --json    # Structured JSON to stdout
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_ROOT = path.resolve(__dirname, '..');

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

function findMissingIntegers(present, maxExpected) {
  const set = new Set(present);
  const missing = [];
  for (let i = 1; i <= maxExpected; i += 1) {
    if (!set.has(i)) missing.push(i);
  }
  return missing;
}

function compressRanges(nums) {
  if (!nums.length) return 'none';
  const sorted = [...nums].sort((a, b) => a - b);
  const parts = [];
  let start = sorted[0];
  let prev = sorted[0];
  for (let i = 1; i < sorted.length; i += 1) {
    const n = sorted[i];
    if (n === prev + 1) {
      prev = n;
    } else {
      parts.push(start === prev ? String(start) : `${start}–${prev}`);
      start = n;
      prev = n;
    }
  }
  parts.push(start === prev ? String(start) : `${start}–${prev}`);
  return parts.join(', ');
}

function scanSamhita(rootDir, manifest) {
  const byGrantha = new Map();
  let totalFiles = 0;
  let totalShlokas = 0;
  let totalVerified = 0;

  for (const file of walkJsonFiles(path.join(rootDir, 'data/samhita'))) {
    const doc = JSON.parse(fs.readFileSync(file, 'utf8'));
    const gId = doc.grantha;
    const sId = doc.sthana;
    const adhyaya = Number(doc.adhyaya);
    const shlokas = Array.isArray(doc.shlokas) ? doc.shlokas : [];
    const verified = shlokas.filter((s) => s.verification_status === 'verified').length;

    totalFiles += 1;
    totalShlokas += shlokas.length;
    totalVerified += verified;

    let g = byGrantha.get(gId);
    if (!g) {
      g = { id: gId, code: doc.grantha_code || '', files: 0, shlokas: 0, verified: 0, sthanas: new Map(), licences: new Set() };
      byGrantha.set(gId, g);
    }
    g.files += 1;
    g.shlokas += shlokas.length;
    g.verified += verified;
    if (doc.licence) g.licences.add(doc.licence);

    let s = g.sthanas.get(sId);
    if (!s) {
      s = { id: sId, code: doc.sthana_code || '', files: 0, shlokas: 0, adhyayas: [] };
      g.sthanas.set(sId, s);
    }
    s.files += 1;
    s.shlokas += shlokas.length;
    s.adhyayas.push(adhyaya);
  }

  const granthaRows = [];
  const partialSthanas = [];
  for (const mg of manifest.granthas || []) {
    const dg = byGrantha.get(mg.id) || { files: 0, shlokas: 0, verified: 0, sthanas: new Map(), licences: new Set() };
    let plannedChapters = 0;
    const sthanaDetails = [];
    for (const ms of mg.sthanas || []) {
      const ds = dg.sthanas.get(ms.id) || { files: 0, shlokas: 0, adhyayas: [] };
      const planned = Number(ms.chapter_count || 0);
      plannedChapters += planned;
      const minAdh = ds.adhyayas.length ? Math.min(...ds.adhyayas) : 1;
      const maxAdh = ds.adhyayas.length ? Math.max(...ds.adhyayas) : 0;
      const isContinuousOffset = planned > 0 && ds.files === planned && minAdh > 1 && maxAdh - minAdh + 1 === planned;
      const missing = planned > 0 && !isContinuousOffset ? findMissingIntegers(ds.adhyayas, planned) : [];
      const manifestAvail = Number(ms.available_chapters || (ms.chapters || []).length);
      const isPartial = (planned > 0 && ds.files < planned) || missing.length > 0;
      const detail = {
        grantha: mg.id,
        code: mg.code,
        sthana: ms.id,
        sthana_code: ms.code,
        planned,
        manifest_available: manifestAvail,
        disk_files: ds.files,
        disk_shlokas: ds.shlokas,
        missing_numbers: missing,
        missing_ranges: compressRanges(missing),
        present_ranges: compressRanges(ds.adhyayas),
        is_partial: isPartial,
      };
      sthanaDetails.push(detail);
      if (isPartial || ds.files !== manifestAvail) partialSthanas.push(detail);
    }
    granthaRows.push({
      id: mg.id,
      code: mg.code,
      title_en: mg.title_en,
      phase: mg.phase,
      planned_chapters: plannedChapters,
      disk_files: dg.files,
      disk_shlokas: dg.shlokas,
      verified: dg.verified,
      sthanas: sthanaDetails,
    });
  }

  return {
    total_granthas: granthaRows.length,
    total_files: totalFiles,
    total_shlokas: totalShlokas,
    total_verified: totalVerified,
    granthas: granthaRows,
    partial_sthanas: partialSthanas,
  };
}

function scanCommentary(rootDir) {
  const byCommentator = new Map();
  let totalFiles = 0;
  let totalRecords = 0;
  let totalMapped = 0;
  let totalUnmapped = 0;
  let totalVerified = 0;

  for (const file of walkJsonFiles(path.join(rootDir, 'data/commentary'))) {
    const doc = JSON.parse(fs.readFileSync(file, 'utf8'));
    const recs = Array.isArray(doc.records) ? doc.records : [];
    const key = `${doc.grantha}::${doc.commentator_id || doc.commentator || 'unknown'}`;
    let entry = byCommentator.get(key);
    if (!entry) {
      entry = {
        grantha: doc.grantha,
        grantha_code: doc.grantha_code || '',
        commentator_id: doc.commentator_id || 'unknown',
        commentator: doc.commentator || 'unknown',
        work: doc.work || '',
        files: 0,
        records: 0,
        mapped: 0,
        unmapped: 0,
        verified: 0,
        sthanas: new Map(),
      };
      byCommentator.set(key, entry);
    }
    entry.files += 1;
    totalFiles += 1;
    const sCount = (entry.sthanas.get(doc.sthana) || 0) + 1;
    entry.sthanas.set(doc.sthana, sCount);

    for (const r of recs) {
      entry.records += 1;
      totalRecords += 1;
      if (Array.isArray(r.verse_refs) && r.verse_refs.length > 0) {
        entry.mapped += 1;
        totalMapped += 1;
      } else {
        entry.unmapped += 1;
        totalUnmapped += 1;
      }
      if (r.verification_status === 'verified') {
        entry.verified += 1;
        totalVerified += 1;
      }
    }
  }

  const rows = [...byCommentator.values()]
    .map((e) => ({
      ...e,
      sthanas: Object.fromEntries([...e.sthanas.entries()].sort()),
    }))
    .sort((a, b) => a.grantha.localeCompare(b.grantha) || a.commentator_id.localeCompare(b.commentator_id));

  return {
    total_files: totalFiles,
    total_records: totalRecords,
    total_mapped: totalMapped,
    total_unmapped: totalUnmapped,
    total_verified: totalVerified,
    rows,
  };
}

function checkDocDrift(rootDir, samhita, commentary) {
  const readme = fs.readFileSync(path.join(rootDir, 'README.md'), 'utf8');
  const licensing = fs.readFileSync(path.join(rootDir, 'docs/LICENSING.md'), 'utf8');
  const drif = [];

  const checkPair = (docName, regex, actual, label) => {
    const m = (docName === 'README.md' ? readme : licensing).match(regex);
    if (!m) {
      drif.push({ doc: docName, item: label, doc_value: '(not matched)', disk_value: String(actual), status: 'missing_pattern' });
      return;
    }
    const found = m[1].replace(/,/g, '');
    if (found !== String(actual)) {
      drif.push({ doc: docName, item: label, doc_value: m[1], disk_value: String(actual), status: 'drift' });
    }
  };

  // Global totals
  checkPair('README.md', /(\d[\d,]*)\s+chapters\s*·\s*[\d,]+\s+draft shlokas/, samhita.total_files, 'total chapters');
  checkPair('README.md', /·\s*(\d[\d,]*)\s+draft shlokas,\s*0 verified/, samhita.total_shlokas, 'total shlokas');
  checkPair('README.md', /\*\*(\d+)\s+files\s*\/\s*[\d,]+\s+draft records\*\*/, commentary.total_files, 'commentary files');
  checkPair('README.md', /\*\*\d+\s+files\s*\/\s*(\d[\d,]*)\s+draft records\*\*/, commentary.total_records, 'commentary records');
  checkPair('docs/LICENSING.md', /across\s+`([\d,]+)`\s+chapters/, samhita.total_files, 'total chapters');
  checkPair('docs/LICENSING.md', /All\s+`([\d,]+)`\s+shlokas\/records/, samhita.total_shlokas, 'total shlokas');
  checkPair('docs/LICENSING.md', /All\s+`([\d,]+)`\s+commentary records/, commentary.total_records, 'commentary records');

  // Specific Bhavaprakasha & Nighantu reconciliations
  const bp = samhita.granthas.find((g) => g.id === 'bhavaprakasha');
  if (bp) {
    checkPair('README.md', /Bhavaprakasha \(`BP`\):\*\*\s*(\d+)\s+chapter files/, bp.disk_files, 'Bhavaprakasha chapter files');
    checkPair('README.md', /Bhavaprakasha \(`BP`\):\*\*\s*\d+\s+chapter files\s*·\s*([\d,]+)\s+draft records/, bp.disk_shlokas, 'Bhavaprakasha records');
    checkPair('docs/LICENSING.md', /`data\/samhita\/bhavaprakasha\/`\s*\((\d+)\s+varga/, bp.disk_files, 'Bhavaprakasha file/varga count');
    checkPair('docs/LICENSING.md', /`data\/samhita\/bhavaprakasha\/`\s*\(\d+\s+varga,\s*([\d,]+)\s+records/, bp.disk_shlokas, 'Bhavaprakasha records');
  }

  const nighantus = [
    ['raja-nighantu', /`data\/samhita\/raja-nighantu\/`\s*\((\d+)\s+vargas,\s*([\d,]+)\s+records/],
    ['dhanvantari-nighantu', /`data\/samhita\/dhanvantari-nighantu\/`\s*\((\d+)\s+of \d+ vargas,\s*([\d,]+)\s+records/],
    ['madanapala-nighantu', /`data\/samhita\/madanapala-nighantu\/`\s*\((\d+)\s+of \d+ vargas,\s*([\d,]+)\s+records/],
    ['ashtanga-nighantu', /`data\/samhita\/ashtanga-nighantu\/`\s*\((\d+)\s+chapter file,\s*([\d,]+)\s+records/],
  ];
  for (const [id, re] of nighantus) {
    const g = samhita.granthas.find((r) => r.id === id);
    if (!g) continue;
    const m = licensing.match(re);
    if (m) {
      if (Number(m[1]) !== g.disk_files) {
        drif.push({ doc: 'docs/LICENSING.md', item: `${id} files`, doc_value: m[1], disk_value: String(g.disk_files), status: 'drift' });
      }
      if (Number(m[2].replace(/,/g, '')) !== g.disk_shlokas) {
        drif.push({ doc: 'docs/LICENSING.md', item: `${id} records`, doc_value: m[2], disk_value: String(g.disk_shlokas), status: 'drift' });
      }
    }
  }

  // Known stale prose checks in docs/LICENSING.md
  if (/`76`\s+flagged\s+`major_drift`/.test(licensing)) {
    drif.push({
      doc: 'docs/LICENSING.md',
      item: 'Section 4 #3 Charaka major_drift count',
      doc_value: '76 flagged major_drift',
      disk_value: '29 retained (47 of 76 cleared; Section 1 line 23 already updated)',
      status: 'drift',
    });
  }
  if (/All four classical corpus datasets \(`CS`, `SS`, `AH`, `AS`\)/.test(licensing)) {
    drif.push({
      doc: 'docs/LICENSING.md',
      item: 'Section 5 SARIT CC BY-SA 3.0 scope line',
      doc_value: 'All four classical corpus datasets (CS, SS, AH, AS)',
      disk_value: 'Also includes Bhela (BH), Ayurvedasutram prashnas 1–5, RRS ch. 1–17 & 22',
      status: 'drift',
    });
  }
  if (/docs\/reports\/CORPUS-BATCH-102-REPORT\.md/.test(readme) === false) {
    drif.push({ doc: 'README.md', item: 'commentary batch report reference', doc_value: 'missing', disk_value: 'expected', status: 'info' });
  }
  if (/khanda 5 Mantra missing/.test(licensing)) {
    drif.push({
      doc: 'docs/LICENSING.md',
      item: 'Rasaratnakara missing khandas wording',
      doc_value: 'khanda 5 Mantra missing',
      disk_value: 'data/manifest.json title notes Rasendra + Mantra khandas missing (3 khandas bundled: RA 10, VA 20, UP 8)',
      status: 'info',
    });
  }
  const sy = samhita.granthas.find((g) => g.id === 'siddhayoga');
  if (sy && sy.disk_files < sy.planned_chapters) {
    const missing = sy.sthanas.map((s) => `${s.sthana_code}: missing ${s.missing_ranges}`).join('; ');
    drif.push({
      doc: 'data/manifest.json',
      item: 'Siddhayoga (SY) declared partial',
      doc_value: `${sy.disk_files}/${sy.planned_chapters} chapters`,
      disk_value: `${missing} (check source gap before sourcing)`,
      status: 'info',
    });
  }
  if (/data\/dravya\//.test(readme) === false) {
    drif.push({
      doc: 'README.md',
      item: 'Repository Structure tree (data/dravya/, dravya-view.js)',
      doc_value: 'not yet listed',
      disk_value: 'added in PR #125 (3 Triphala pilot draft shards)',
      status: 'info',
    });
  }

  return drif;
}

const MISSING_TIKAS = [
  { grantha: 'sushruta', tika: 'Nibandhasaṅgraha', commentator: 'Ḍalhaṇa', status: 'missing', notes: 'Primary classical commentary on Suśruta Saṃhitā; not bundled in data/commentary/.' },
  { grantha: 'sushruta', tika: 'Nyāyacandrikā Pañjikā', commentator: 'Gayadāsa', status: 'missing', notes: 'Extant on Nidānasthāna; not bundled in data/commentary/.' },
  { grantha: 'sushruta', tika: 'Bhānumatī', commentator: 'Cakrapāṇidatta', status: 'missing', notes: 'Extant fragmentarily on Sūtrasthāna; not bundled in data/commentary/.' },
  { grantha: 'ashtanga-sangraha', tika: 'Śaśilekhā', commentator: 'Indu', status: 'missing', notes: 'Major commentary on Aṣṭāṅga Saṅgraha; not bundled in data/commentary/.' },
  { grantha: 'ashtanga-hridaya', tika: 'Āyurvedarasāyana (remaining chapters)', commentator: 'Hemādri', status: 'partial (49/120)', notes: '49 extant chapters bundled (2,226 records); 71 chapters absent/unextant in e-Vāgbhaṭa source.' },
  { grantha: 'charaka', tika: 'Jalpakalpataru', commentator: 'Gaṅgādhara Rāya', status: 'missing', notes: '19th-century major commentary; not bundled.' },
  { grantha: 'charaka', tika: 'Carakopaskāra', commentator: 'Yogīndranātha Sena', status: 'missing', notes: 'Modern-era commentary (verify copyright/edition term before considering).' },
  { grantha: 'madhava-nidana', tika: 'Ātaṅkadarpaṇa (1 chapter gap)', commentator: 'Vācaspati Vaidya', status: 'partial (69/70)', notes: '69 chapters bundled (1,010 records); ch. 70 (viṣayānukramaṇikā index) has no commentary.' },
  { grantha: 'chakradatta', tika: 'Tattvacandrikā', commentator: 'Śivadāsasena', status: 'missing', notes: 'Not digitized in current SARIT XML source.' },
  { grantha: 'siddhayoga', tika: 'Kusumāvalī', commentator: 'Śrīkaṇṭhadatta / Nārāyaṇa', status: 'missing', notes: 'Not digitized in current SARIT XML source.' },
  { grantha: 'rasa-hridaya-tantra', tika: 'Mugdhāvabodhinī', commentator: 'Caturbhuja Miśra', status: 'missing', notes: 'Interleaved in SARIT TEI source but excluded during base-text import.' },
  { grantha: 'ayurvedasutram', tika: 'Yoganandanātha Bhāṣya', commentator: 'Yoganandanātha', status: 'missing', notes: 'Not digitized in current corpus.' },
  { grantha: 'kalyanakaraka', tika: 'Hindi ṭīkā', commentator: 'ed. Shastri (1940)', status: 'missing', notes: 'Excluded during SARIT base-text import; verify modern commentary rights.' },
];

const SOURCE_REUSE_CATALOGUE = [
  {
    tier: 'reusable_tei',
    source: 'SARIT TEI corpus (CC BY-SA 3.0 / 4.0)',
    scope: 'CS, SS, AH, AS, BH (CC BY-SA 3.0); CD, SY, RA, RH, KK, RK khanda 4 (CC BY-SA 4.0); AY prashnas 1–5 (CC BY-SA 3.0)',
    constraints: 'Attribution + ShareAlike required. RRS ch. 18–21 & 23–30 excluded from CC claim pending SARIT reply.',
  },
  {
    tier: 'reusable_tei',
    source: 'Sushruta Project eTexts (CC0 1.0 Universal)',
    scope: 'MN mula, SH mula, commentary layer (Cakrapāṇi, Aruṇadatta, Hemādri, Āḍhamalla, Kāśīrāma, Madhukośa, Ātaṅkadarpaṇa); AH cross-check',
    constraints: 'Public domain dedication per TEI headers. SH TEI omits print editor/year (flagged).',
  },
  {
    tier: 'reusable_tei',
    source: 'Sanskrit Wikisource (CC BY-SA 4.0 — edition check needed)',
    scope: 'BP (109 files), RK khandas 1–3, AY prashnas 6–16, HA, KS, AN',
    constraints: 'Wikisource text is CC BY-SA 4.0, but scan backing is missing on HA/KS/BP/AN; verify underlying print edition term (e.g., BP 1969, AN probable 1973) before claiming clear PD mūla.',
  },
  {
    tier: 'public_domain_scan',
    source: 'Pre-1960 / verified PD print editions (NSP 1931/1938/1939/1941, Mysore 1922, Calcutta 1910, Anandashrama 1894, Bombay 1895)',
    scope: 'Proofreading baseline for CS, SS, AH, CD, SY, RA, AY, HA, KS',
    constraints: 'Use for manual collation / OCR proofing only; do not introduce unproofed OCR into verified status.',
  },
  {
    tier: 'restricted_or_unclear',
    source: 'Rasa Ratna Samuccaya ch. 18–21, 23–30 (AYURYOG/ERC 639363)',
    scope: '8 chapters already imported in draft pending SARIT licence clarification email (sent 2026-12-27)',
    constraints: 'Takedown-ready; no CC licence claimed until SARIT replies.',
  },
  {
    tier: 'restricted_or_unclear',
    source: 'DCS CoNLL-U dump (RN, DN, MP)',
    scope: 'Licence version discrepancy: GitHub readme CC BY 4.0 vs. DCS impressum CC BY 3.0; print editions unstated',
    constraints: 'Keep both versions recorded; DN/MP remain partial until PD source editions identified.',
  },
  {
    tier: 'restricted_or_unclear',
    source: 'e-Samhita / NIIMH / MIU web copies, CSO/caraka.net (CC BY-NC-SA), GRETIL, modern copyrighted commentaries & API monographs',
    scope: 'Explicitly blocked by APPROVED_SOURCE_RULES / BLOCKED_SOURCE_PATTERNS in validate-corpus.mjs',
    constraints: 'Do NOT download, scrape, or bundle. Never copy commercial translations or commentaries.',
  },
];

export function runAudit(rootDir = DEFAULT_ROOT) {
  const manifest = JSON.parse(fs.readFileSync(path.join(rootDir, 'data/manifest.json'), 'utf8'));
  const samhita = scanSamhita(rootDir, manifest);
  const commentary = scanCommentary(rootDir);
  const drift = checkDocDrift(rootDir, samhita, commentary);

  const focusIds = new Set([
    'bhela',
    'kashyapa',
    'rasaratnakara',
    'dhanvantari-nighantu',
    'madanapala-nighantu',
    'ashtanga-nighantu',
  ]);
  const focusGaps = samhita.granthas.filter((g) => focusIds.has(g.id));

  return {
    generated_from_manifest: manifest.corpus_version || null,
    samhita,
    commentary,
    drift,
    focus_gaps: focusGaps,
    missing_tikas: MISSING_TIKAS,
    source_reuse_catalogue: SOURCE_REUSE_CATALOGUE,
  };
}

function formatMarkdown(report) {
  const { samhita, commentary, drift, focus_gaps: focusGaps, missing_tikas: tikas, source_reuse_catalogue: catalogue } = report;
  const lines = [];
  lines.push('# Corpus Batch 0 — Read-Only Gap & Drift Audit (`v3.50.13`)');
  lines.push('');
  lines.push('- **Generated by:** `node scripts/audit-corpus-gaps.mjs` (strictly read-only; `0` edits to `data/samhita/`, `data/commentary/`, `data/qbank/`, `data/dravya/`, or overrides)');
  lines.push(`- **Corpus totals on disk:** \`${samhita.total_granthas}\` granthas · \`${samhita.total_files}\` chapter files · \`${samhita.total_shlokas.toLocaleString('en-US')}\` *mūla* records · \`${samhita.total_verified}\` verified`);
  lines.push(`- **Commentary totals on disk:** \`${commentary.total_files}\` files · \`${commentary.total_records.toLocaleString('en-US')}\` *ṭīkā* records (\`${commentary.total_mapped.toLocaleString('en-US')}\` mapped, \`${commentary.total_unmapped.toLocaleString('en-US')}\` unmapped, \`${commentary.total_verified}\` verified)`);
  lines.push('');
  lines.push('---');
  lines.push('');
  lines.push('## 1. Full Corpus Inventory vs. Manifest (`data/samhita/`)');
  lines.push('');
  lines.push('| Code | Grantha | Planned Ch | Disk Files | Disk Shlokas | Verified | Partial Sthānas |');
  lines.push('| :---: | :--- | ---: | ---: | ---: | ---: | :--- |');
  for (const g of samhita.granthas) {
    const partials = g.sthanas.filter((s) => s.is_partial);
    const pStr = partials.length ? partials.map((p) => `${p.sthana_code} (${p.disk_files}/${p.planned})`).join(', ') : 'complete';
    lines.push(`| \`${g.code}\` | ${g.title_en} (\`${g.id}\`) | ${g.planned_chapters} | ${g.disk_files} | ${g.disk_shlokas.toLocaleString('en-US')} | ${g.verified} | ${pStr} |`);
  }
  lines.push('');
  lines.push('---');
  lines.push('');
  lines.push('## 2. Doc & Licensing Drift Findings (`README.md` & `docs/LICENSING.md`)');
  lines.push('');
  if (drift.length === 0) {
    lines.push('- No discrepancies detected.');
  } else {
    lines.push('| Document | Item | Document Claim | Live Disk / Current State | Kind |');
    lines.push('| :--- | :--- | :--- | :--- | :---: |');
    for (const d of drift) {
      lines.push(`| \`${d.doc}\` | ${d.item} | ${d.doc_value} | ${d.disk_value} | \`${d.status}\` |`);
    }
  }
  lines.push('');
  lines.push('---');
  lines.push('');
  lines.push('## 3. Exact Chapter & Fragment Gaps (6 Focus Texts)');
  lines.push('');
  for (const g of focusGaps) {
    lines.push(`### \`${g.code}\` — ${g.title_en} (\`${g.disk_files}/${g.planned_chapters}\` planned chapters · \`${g.disk_shlokas.toLocaleString('en-US')}\` records)`);
    lines.push('');
    lines.push('| Sthāna | Code | Planned | Manifest | Disk Files | Records | Present | Missing Chapter #s |');
    lines.push('| :--- | :---: | ---: | ---: | ---: | ---: | :--- | :--- |');
    for (const s of g.sthanas) {
      lines.push(`| \`${s.sthana}\` | \`${s.sthana_code}\` | ${s.planned} | ${s.manifest_available} | ${s.disk_files} | ${s.disk_shlokas.toLocaleString('en-US')} | ${s.present_ranges} | ${s.missing_ranges} |`);
    }
    lines.push('');
  }
  lines.push('---');
  lines.push('');
  lines.push('## 4. Commentary (*Ṭīkā*) Coverage & Unmapped Counts (`data/commentary/`)');
  lines.push('');
  lines.push('| Grantha | Commentator | Work | Files | Records | Mapped | Unmapped | Verified |');
  lines.push('| :--- | :--- | :--- | ---: | ---: | ---: | ---: | ---: |');
  for (const c of commentary.rows) {
    lines.push(`| \`${c.grantha_code}\` (\`${c.grantha}\`) | ${c.commentator} (\`${c.commentator_id}\`) | ${c.work || '—'} | ${c.files} | ${c.records.toLocaleString('en-US')} | ${c.mapped.toLocaleString('en-US')} | ${c.unmapped.toLocaleString('en-US')} | ${c.verified} |`);
  }
  lines.push(`| **Total** | | | **${commentary.total_files}** | **${commentary.total_records.toLocaleString('en-US')}** | **${commentary.total_mapped.toLocaleString('en-US')}** | **${commentary.total_unmapped.toLocaleString('en-US')}** | **${commentary.total_verified}** |`);
  lines.push('');
  lines.push('### Missing / Partial Major *Ṭīkās*');
  lines.push('');
  lines.push('| Grantha | *Ṭīkā* | Commentator | Status | Notes |');
  lines.push('| :--- | :--- | :--- | :---: | :--- |');
  for (const t of tikas) {
    lines.push(`| \`${t.grantha}\` | ${t.tika} | ${t.commentator} | \`${t.status}\` | ${t.notes} |`);
  }
  lines.push('');
  lines.push('---');
  lines.push('');
  lines.push('## 5. Candidate Source Reuse Tiers (No Downloads / No Restricted Material Bundled)');
  lines.push('');
  lines.push('| Reuse Tier | Source | Scope | Constraints |');
  lines.push('| :--- | :--- | :--- | :--- |');
  for (const r of catalogue) {
    lines.push(`| \`${r.tier}\` | ${r.source} | ${r.scope} | ${r.constraints} |`);
  }
  lines.push('');
  return `${lines.join('\n')}`;
}

if (path.resolve(process.argv[1] || '') === __filename) {
  const report = runAudit();
  if (process.argv.includes('--json')) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    process.stdout.write(formatMarkdown(report));
  }
}
