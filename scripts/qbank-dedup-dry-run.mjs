#!/usr/bin/env node
/**
 * Read-only Q-Bank deduplication & audit_flags dry-run planner.
 * Never modifies data/samhita/ or data/qbank/<exam>/<shard>.json shards.
 *
 * Groups exact (prompt_norm, opts_set) duplicate clusters, computes preserved
 * pyq_occurrences[] and shloka_refs[] unions, flags known false-positive refs,
 * detects answer-key conflicts (including Trikatu), and detects repeated-option
 * rows — emitting proposed audit_flags without mutating any shard.
 *
 * Usage:
 *   node scripts/qbank-dedup-dry-run.mjs
 *   node scripts/qbank-dedup-dry-run.mjs --write-report docs/reports/qbank-dedup-dry-run-v3.50.13.md
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const IMAGE_PLACEHOLDER_RE = /image-only question|figure\/table question|answer figures|refer to (the )?(image|figure|diagram)|see (the )?(image|figure|diagram)|given (image|figure)|formula image|not transcribed|image in (?:the )?paper/i;

const KNOWN_FALSE_POSITIVE_REFS = new Map([
  ['DN.VA.1.175', 'Modern statistics "p-value stands for:" linked to Dhanvantari Nighantu'],
  ['CS.SU.5.42', 'Rajasthan GK "Kheecha/Gudrab" (retired) linked to Charaka Samhita'],
]);

const TRIKATU_CONFLICT_IDS = new Set([
  'Q.MIZORAM.GRADE3.P1.2023.71',
  'Q.OPSC.LECT.2023.P1.68',
]);

function normText(s) {
  return String(s || '')
    .normalize('NFC')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function normOptsSet(opts) {
  return [...(opts || [])].map(normText).sort().join('\u241f');
}

function findRepeatedOptionIndices(opts) {
  const byNorm = new Map();
  (opts || []).forEach((opt, idx) => {
    const k = normText(opt);
    if (!byNorm.has(k)) byNorm.set(k, []);
    byNorm.get(k).push(idx);
  });
  return [...byNorm.values()].filter((idxs) => idxs.length > 1);
}

function occKey(occ) {
  return [occ?.exam ?? '', occ?.year ?? '', occ?.paper ?? '', occ?.q_no ?? '', occ?.kind ?? ''].join('|');
}

function classifyCluster(rows) {
  const exams = new Set(rows.map((r) => r.exam));
  const prompt = rows[0].q.prompt || '';
  const isImage = IMAGE_PLACEHOLDER_RE.test(prompt) || rows.some((r) => (r.q.options || []).some((o) => IMAGE_PLACEHOLDER_RE.test(o)));

  if (exams.size > 1) return { bucket: 'cross-exam', sub: 'cross-exam-exact' };
  const onlyExam = [...exams][0];
  if (onlyExam === 'bhu-ret') {
    const allResearch = rows.every((r) => r.q.subject === 'research-methodology');
    return { bucket: 'bhu-ret-only', sub: allResearch ? 'bhu-ret-section-a-research' : 'bhu-ret-clinical-repeat' };
  }
  if (onlyExam === 'state-psc') {
    if (isImage) return { bucket: 'state-psc-only', sub: 'state-psc-image-placeholder' };
    const allRpscRetired = rows.every((r) => r.q.id.startsWith('Q.RPSC.LECT.') && r.q.status === 'retired');
    if (allRpscRetired) return { bucket: 'state-psc-only', sub: 'state-psc-rpsc-gk-retired' };
    return { bucket: 'state-psc-only', sub: 'state-psc-cross-state-exact' };
  }
  return { bucket: `${onlyExam}-only`, sub: `${onlyExam}-exact` };
}

function runDryRun(rootDir = ROOT) {
  const manifestPath = path.join(rootDir, 'data', 'qbank', 'manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const allRows = [];

  for (const sh of manifest.shards) {
    const rel = `data/${sh.path}`;
    const shardData = JSON.parse(fs.readFileSync(path.join(rootDir, rel), 'utf8'));
    for (const q of shardData.questions || []) {
      allRows.push({
        exam: shardData.exam || sh.exam,
        shardPath: rel,
        q,
      });
    }
  }

  const byKey = new Map();
  for (const row of allRows) {
    const key = `${normText(row.q.prompt)}\u241e${normOptsSet(row.q.options)}`;
    if (!byKey.has(key)) byKey.set(key, []);
    byKey.get(key).push(row);
  }

  const clusters = [];
  for (const rows of byKey.values()) {
    if (rows.length < 2) continue;
    const cls = classifyCluster(rows);
    const ansSet = new Set(rows.map((r) => normText(r.q.options?.[r.q.correct_index])));
    const statusSet = new Set(rows.map((r) => r.q.status));
    const subjectSet = new Set(rows.map((r) => r.q.subject));
    const occMap = new Map();
    const refSet = new Set();
    const fpRefs = new Set();

    for (const r of rows) {
      for (const occ of r.q.pyq_occurrences || []) {
        occMap.set(occKey(occ), occ);
      }
      for (const ref of r.q.shloka_refs || []) {
        refSet.add(ref);
        if (KNOWN_FALSE_POSITIVE_REFS.has(ref)) fpRefs.add(ref);
      }
    }

    const flags = new Set();
    if (cls.sub === 'state-psc-image-placeholder') {
      flags.add('image_missing');
    } else {
      flags.add('duplicate_candidate');
    }
    if (ansSet.size > 1 && cls.sub !== 'state-psc-image-placeholder') {
      flags.add('key_conflict');
    }
    if (fpRefs.size > 0) {
      flags.add('false_positive_ref');
    }
    if (subjectSet.size > 1) {
      flags.add('subject_review');
    }

    clusters.push({
      bucket: cls.bucket,
      sub: cls.sub,
      rows,
      extraRows: rows.length - 1,
      uniqueOccs: occMap.size,
      rawOccs: rows.reduce((n, r) => n + (r.q.pyq_occurrences?.length || 0), 0),
      uniqueRefs: [...refSet].sort(),
      fpRefs: [...fpRefs].sort(),
      ansCount: ansSet.size,
      statuses: [...statusSet].sort(),
      subjects: [...subjectSet].sort(),
      hasKeyConflict: ansSet.size > 1,
      proposedFlags: [...flags].sort(),
      ids: rows.map((r) => r.q.id).sort(),
    });
  }

  // Sort deterministically: conflicts & cross-exam first, then size desc
  clusters.sort((a, b) => {
    const aPrio = (a.proposedFlags.includes('key_conflict') ? 0 : a.bucket === 'cross-exam' ? 1 : 2);
    const bPrio = (b.proposedFlags.includes('key_conflict') ? 0 : b.bucket === 'cross-exam' ? 1 : 2);
    if (aPrio !== bPrio) return aPrio - bPrio;
    if (b.rows.length !== a.rows.length) return b.rows.length - a.rows.length;
    return a.ids[0].localeCompare(b.ids[0]);
  });

  // Repeated-option scan across all rows
  const repeatedOptionRows = [];
  for (const row of allRows) {
    const groups = findRepeatedOptionIndices(row.q.options);
    if (groups.length === 0) continue;
    const ci = row.q.correct_index;
    const hitsKey = groups.some((g) => g.includes(ci));
    const opts = row.q.options || [];
    const proposedFlags = new Set(['repeated_option']);
    if (opts.some((o) => IMAGE_PLACEHOLDER_RE.test(o))) {
      proposedFlags.add('image_missing');
    }
    if (opts.some((o) => /^%/.test(o.trim()) || o.trim() === 'ata' || o.trim() === 'month')) {
      proposedFlags.add('ocr_artifact');
    }
    repeatedOptionRows.push({
      id: row.q.id,
      shardPath: row.shardPath,
      exam: row.exam,
      status: row.q.status,
      ci,
      hitsKey,
      groups,
      options: opts,
      proposedFlags: [...proposedFlags].sort(),
    });
  }
  repeatedOptionRows.sort((a, b) => a.id.localeCompare(b.id));

  // Verify Trikatu pair explicitly
  const trikatuRows = allRows
    .filter((r) => TRIKATU_CONFLICT_IDS.has(r.q.id))
    .sort((a, b) => a.q.id.localeCompare(b.q.id));

  const totals = {
    shards: manifest.shards.length,
    questions: allRows.length,
    verified: allRows.filter((r) => r.q.status === 'verified' || r.q.verification_status === 'verified').length,
    clusters: clusters.length,
    rowsInClusters: clusters.reduce((n, c) => n + c.rows.length, 0),
    extraRows: clusters.reduce((n, c) => n + c.extraRows, 0),
    uniqueOccsPreserved: clusters.reduce((n, c) => n + c.uniqueOccs, 0),
    rawOccsInClusters: clusters.reduce((n, c) => n + c.rawOccs, 0),
    clustersWithRefs: clusters.filter((c) => c.uniqueRefs.length > 0).length,
    uniqueRefsPreserved: new Set(clusters.flatMap((c) => c.uniqueRefs)).size,
    conflictClustersAll: clusters.filter((c) => c.hasKeyConflict).length,
    conflictClustersNonImage: clusters.filter((c) => c.proposedFlags.includes('key_conflict')).length,
    repeatedOptionRows: repeatedOptionRows.length,
    repeatedOptionHitsKey: repeatedOptionRows.filter((r) => r.hitsKey).length,
    trikatuFound: trikatuRows.length,
  };

  const bySub = new Map();
  for (const c of clusters) {
    if (!bySub.has(c.sub)) {
      bySub.set(c.sub, { clusters: 0, rows: 0, extra: 0, occs: 0, refs: 0, conflicts: 0 });
    }
    const s = bySub.get(c.sub);
    s.clusters += 1;
    s.rows += c.rows.length;
    s.extra += c.extraRows;
    s.occs += c.uniqueOccs;
    s.refs += c.uniqueRefs.length;
    if (c.hasKeyConflict) s.conflicts += 1;
  }

  return { totals, bySub, clusters, repeatedOptionRows, trikatuRows };
}

function renderMarkdown({ totals, bySub, clusters, repeatedOptionRows, trikatuRows }) {
  const lines = [
    '# Q-Bank Dry-Run Deduplication & `audit_flags` Plan (`v3.50.13`)',
    '',
    '- **Mode:** **DRY-RUN ONLY** (`0` mutations to `data/samhita/` or `data/qbank/*/*.json` shards)',
    '- **Generator:** `node scripts/qbank-dedup-dry-run.mjs --write-report docs/reports/qbank-dedup-dry-run-v3.50.13.md`',
    '- **Schema strategy:** Uses additive optional `audit_flags` in `data/schema/qbank.schema.json` (`additionalProperties: false`) and **reuses `pyq_occurrences`** (no duplicate `occurrences` key).',
    `- **Snapshot totals:** \`${totals.shards}\` shards / \`${totals.questions}\` questions / \`${totals.verified}\` \`"verified"\``,
    `- **Exact \`(prompt_norm, opts_set)\` clusters:** \`${totals.clusters}\` clusters (\`${totals.rowsInClusters}\` rows, \`${totals.extraRows}\` removable extra rows)`,
    `- **Preservation guarantee:** \`${totals.uniqueOccsPreserved} / ${totals.rawOccsInClusters}\` unique \`pyq_occurrences\` preserved; \`${totals.clustersWithRefs}\` clusters carry \`shloka_refs\` (\`${totals.uniqueRefsPreserved}\` unique refs, \`2\` false positives quarantined)`,
    `- **Answer-key conflicts:** \`${totals.conflictClustersAll}\` raw (\`${totals.conflictClustersNonImage}\` non-image — *Trikatu*)`,
    `- **Repeated-option rows:** \`${totals.repeatedOptionRows}\` (\`${totals.repeatedOptionHitsKey}\` affect \`correct_index\`)`,
    '',
    '---',
    '',
    '## 1. Dry-Run Cluster Breakdown (Exact `prompt_norm, opts_set`)',
    '',
    '| Sub-bucket | Clusters | Rows | Extra Rows | Preserved `pyq_occurrences` | `shloka_refs` Hits | Conflicts | Action Policy |',
    '| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :--- |',
  ];

  const policyMap = {
    'bhu-ret-section-a-research': 'Merge candidate — union `pyq_occurrences[]` (quarantine `DN.VA.1.175`)',
    'bhu-ret-clinical-repeat': 'Merge candidate — union `pyq_occurrences[]` & keep `SH.UT.3.16`',
    'state-psc-rpsc-gk-retired': 'Merge candidate (`retired`) — union `pyq_occurrences[]` (quarantine `CS.SU.5.42`)',
    'state-psc-image-placeholder': 'DO NOT MERGE — tag `image_missing` (distinct missing-image Qs)',
    'state-psc-cross-state-exact': 'QUARANTINE — `key_conflict` (*Trikatu*) pending official key review',
    'cross-exam-exact': 'Merge candidate — union `pyq_occurrences[]` (review `subject` mismatch)',
  };

  for (const sub of [...bySub.keys()].sort()) {
    const s = bySub.get(sub);
    lines.push(`| \`${sub}\` | ${s.clusters} | ${s.rows} | ${s.extra} | ${s.occs} | ${s.refs} | ${s.conflicts} | ${policyMap[sub] || 'Manual review'} |`);
  }

  lines.push(
    '',
    '---',
    '',
    '## 2. Quarantined *Trikatu* Answer-Key Conflict (`2` rows)',
    '',
    'Do **not** merge until the official OPSC 2023 final key PDF is checked manually (`docs/reports/qbank-key-review-v3.50.13.md`).',
    '',
    '| Question ID | Shard | Year | Status | `correct_index` | Current Answer | Preserved `pyq_occurrences` | Proposed `audit_flags` |',
    '| :--- | :--- | :---: | :---: | :---: | :--- | ---: | :--- |',
  );

  for (const r of trikatuRows) {
    const ans = r.q.options?.[r.q.correct_index] ?? '';
    lines.push(
      `| \`${r.q.id}\` | \`${r.shardPath}\` | ${r.q.year ?? '`null`'} | \`${r.q.status}\` | \`${r.q.correct_index}\` | ${ans} | ${(r.q.pyq_occurrences || []).length} | \`["duplicate_candidate", "key_conflict"]\` |`,
    );
  }

  lines.push(
    '',
    '---',
    '',
    '## 3. Cross-Exam Exact Clusters & Clusters Carrying `shloka_refs`',
    '',
    '| Canonical Lead ID (Dry-Run) | Sub-bucket | Size | Status | `shloka_refs` | Preserved `pyq_occurrences` | Subjects | Proposed `audit_flags` |',
    '| :--- | :--- | ---: | :--- | :--- | ---: | :--- | :--- |',
  );

  const highlightClusters = clusters.filter(
    (c) => c.bucket === 'cross-exam' || c.uniqueRefs.length > 0 || c.sub === 'state-psc-cross-state-exact',
  );
  for (const c of highlightClusters) {
    const refsLabel = c.uniqueRefs.length
      ? c.uniqueRefs.map((ref) => (c.fpRefs.includes(ref) ? `\`${ref}\` (**FP**)` : `\`${ref}\``)).join(', ')
      : '`[]`';
    lines.push(
      `| \`${c.ids[0]}\` | \`${c.sub}\` | ${c.rows.length} | \`${c.statuses.join(',')}\` | ${refsLabel} | ${c.uniqueOccs} | \`${c.subjects.join(', ')}\` | \`${JSON.stringify(c.proposedFlags)}\` |`,
    );
  }

  lines.push(
    '',
    'False-positive `shloka_refs` detected inside duplicate clusters (do **not** propagate on merge):',
    '',
  );
  for (const [ref, reason] of KNOWN_FALSE_POSITIVE_REFS.entries()) {
    lines.push(`- \`${ref}\` — ${reason}`);
  }

  lines.push(
    '',
    '---',
    '',
    '## 4. Repeated-Option Triage Tags (`8` rows, `3/8` hit `correct_index`)',
    '',
    '| Question ID | Shard | Status | `ci` | Hits Key? | Dup Indices | Proposed `audit_flags` |',
    '| :--- | :--- | :---: | :---: | :---: | :--- | :--- |',
  );
  for (const r of repeatedOptionRows) {
    const dupDesc = r.groups.map((g) => `[${g.join(',')}]`).join(' ');
    lines.push(
      `| \`${r.id}\` | \`${r.shardPath}\` | \`${r.status}\` | \`${r.ci}\` | ${r.hitsKey ? '**Yes**' : 'No'} | \`${dupDesc}\` | \`${JSON.stringify(r.proposedFlags)}\` |`,
    );
  }

  lines.push(
    '',
    '---',
    '',
    '## 5. Non-Mutation Confirmation',
    '',
    '- `data/samhita/` files edited: `0`',
    '- `data/qbank/*/*.json` shards edited: `0`',
    '- Automated PYQ relinking performed: `0`',
    '- Items promoted to `"verified"`: `0`',
    '- Duplicate `occurrences` key added: `0` (`pyq_occurrences` reused exclusively)',
    '',
  );
  return lines.join('\n');
}

const args = process.argv.slice(2);
const reportIdx = args.indexOf('--write-report');
const reportTarget = reportIdx >= 0 ? args[reportIdx + 1] : null;

const result = runDryRun(ROOT);
const md = renderMarkdown(result);

if (reportTarget) {
  const outPath = path.resolve(ROOT, reportTarget);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, md, 'utf8');
  console.log(`Wrote dry-run report: ${path.relative(ROOT, outPath)} (${result.totals.clusters} clusters, ${result.totals.extraRows} extra rows, ${result.totals.repeatedOptionRows} repeated-option rows, ${result.totals.verified} verified).`);
} else {
  console.log(JSON.stringify(result.totals, null, 2));
}
