#!/usr/bin/env node
/**
 * Read-only multi-axis Q-Bank indexer & coverage reporter.
 * Never mutates data/samhita/ or data/qbank/<exam>/<shard>.json shards.
 *
 * Groups all questions by:
 *   1. subject
 *   2. samhita / sthana / chapter / verse (excluding quarantined false_positive_ref
 *      items from verse buckets!)
 *   3. source_ref (normalized provenance domain / host bucket)
 *   4. unlinked_general (active unlinked vs quarantined/modern/excluded)
 *
 * Reuses pyq_occurrences exclusively (asserts 0 duplicate occurrences keys).
 *
 * Usage:
 *   node scripts/build-qbank-axis-index.mjs
 *   node scripts/build-qbank-axis-index.mjs --write-report docs/reports/qbank-axis-coverage-v3.50.13.md
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function inc(map, key, n = 1) {
  map.set(key, (map.get(key) || 0) + n);
}

function normalizeSourceBucket(sourceRef) {
  if (!sourceRef) return 'missing';
  const s = String(sourceRef);
  const m = s.match(/https?:\/\/([^/\s;,]+)/i);
  if (m) return m[1].toLowerCase().replace(/^www\./, '');
  if (/starter|draft/i.test(s)) return 'starter-draft';
  return 'other-text-ref';
}

function buildAxisIndex(rootDir = ROOT) {
  const qManifest = JSON.parse(fs.readFileSync(path.join(rootDir, 'data/qbank/manifest.json'), 'utf8'));
  const taxonomyPath = path.join(rootDir, 'data/schema/topic-taxonomy.json');
  const taxonomy = fs.existsSync(taxonomyPath)
    ? JSON.parse(fs.readFileSync(taxonomyPath, 'utf8'))
    : { families: {} };
  const knownSubjects = new Set(Object.keys(taxonomy.families || {}));

  const totals = {
    shards: qManifest.shards.length,
    questions: 0,
    verified: 0,
    linkedRaw: 0,
    linkedClean: 0,
    unlinked: 0,
    excludedFromVerseBuckets: 0,
    occurrencesTotal: 0,
    duplicateOccurrencesKeyCount: 0,
  };

  const byExam = new Map();
  const bySubject = new Map();
  const bySamhita = new Map();
  const bySthana = new Map();
  const byChapter = new Map();
  const byVerse = new Map();
  const bySource = new Map();
  const unlinkedGeneral = new Map();
  const quarantinedFpRefs = [];

  for (const sh of qManifest.shards) {
    const rel = `data/${sh.path}`;
    const shard = JSON.parse(fs.readFileSync(path.join(rootDir, rel), 'utf8'));
    const exam = sh.exam;
    if (!byExam.has(exam)) {
      byExam.set(exam, { total: 0, linkedClean: 0, linkedFp: 0, unlinked: 0, disputed: 0, retired: 0, occurrences: 0 });
    }
    const ex = byExam.get(exam);

    for (const q of shard.questions || []) {
      totals.questions++;
      if (q.status === 'verified' || q.verification_status === 'verified') totals.verified++;
      if ('occurrences' in q) totals.duplicateOccurrencesKeyCount++;

      const occCount = Array.isArray(q.pyq_occurrences) ? q.pyq_occurrences.length : 0;
      totals.occurrencesTotal += occCount;
      ex.total++;
      ex.occurrences += occCount;

      const flags = new Set(q.audit_flags || []);
      const isFp = flags.has('false_positive_ref');
      const refs = Array.isArray(q.shloka_refs) ? q.shloka_refs : [];
      const hasRefs = refs.length > 0;
      if (q.status === 'disputed') ex.disputed++;
      if (q.status === 'retired') ex.retired++;

      const subj = q.subject || 'missing';
      if (!bySubject.has(subj)) {
        bySubject.set(subj, {
          total: 0,
          linkedClean: 0,
          unlinked: 0,
          fpQuarantined: 0,
          inTaxonomy: knownSubjects.has(subj),
        });
      }
      const sb = bySubject.get(subj);
      sb.total++;

      inc(bySource, normalizeSourceBucket(q.source_ref));

      if (hasRefs && isFp) {
        totals.linkedRaw++;
        totals.excludedFromVerseBuckets++;
        ex.linkedFp++;
        sb.fpQuarantined++;
        quarantinedFpRefs.push({ id: q.id, exam, status: q.status, refs });
        inc(unlinkedGeneral, `quarantined_fp:${q.status}`);
        continue;
      }

      if (hasRefs) {
        totals.linkedRaw++;
        totals.linkedClean++;
        ex.linkedClean++;
        sb.linkedClean++;

        const seenG = new Set();
        const seenSt = new Set();
        const seenCh = new Set();
        for (const ref of refs) {
          const [gCode, sCode, adhyaya] = String(ref).split('.');
          if (!gCode || !sCode || !adhyaya) continue;
          const stKey = `${gCode}.${sCode}`;
          const chKey = `${gCode}.${sCode}.${adhyaya}`;
          if (!seenG.has(gCode)) { seenG.add(gCode); inc(bySamhita, gCode); }
          if (!seenSt.has(stKey)) { seenSt.add(stKey); inc(bySthana, stKey); }
          if (!seenCh.has(chKey)) { seenCh.add(chKey); inc(byChapter, chKey); }
          inc(byVerse, ref);
        }
      } else {
        totals.unlinked++;
        ex.unlinked++;
        sb.unlinked++;
        if (q.status === 'retired') inc(unlinkedGeneral, 'retired');
        else if (q.status === 'disputed') inc(unlinkedGeneral, 'disputed');
        else if (q.grantha === 'modern') inc(unlinkedGeneral, 'grantha:modern');
        else if (subj === 'research-methodology' || subj === 'modern-psm-research') inc(unlinkedGeneral, `non_classical:${subj}`);
        else inc(unlinkedGeneral, 'eligible_classical_unlinked');
      }
    }
  }

  return {
    totals,
    byExam,
    bySubject,
    bySamhita,
    bySthana,
    byChapter,
    byVerse,
    bySource,
    unlinkedGeneral,
    quarantinedFpRefs,
    taxonomyFamilies: knownSubjects.size,
  };
}

function renderReport(idx) {
  const { totals, byExam, bySubject, bySamhita, byChapter, byVerse, bySource, unlinkedGeneral, taxonomyFamilies } = idx;
  const sortDesc = (m) => [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));

  const lines = [
    '# Q-Bank Multi-Axis Index & Coverage Report (`v3.50.13`, Read-Only)',
    '',
    '- **Generator:** `node scripts/build-qbank-axis-index.mjs --write-report docs/reports/qbank-axis-coverage-v3.50.13.md`',
    '- **Mode:** Read-only (`0` shard mutations, `0` bulk `topic` tags applied, `0` `"verified"` items)',
    '- **Taxonomy Reference:** `data/schema/topic-taxonomy.json` (`' + taxonomyFamilies + '` subject families locked)',
    '- **Occurrences Contract:** `pyq_occurrences` reused exclusively (`' + totals.occurrencesTotal + '` total occurrence rows; **`' + totals.duplicateOccurrencesKeyCount + '` duplicate `occurrences` keys**)',
    '',
    '## 1. Snapshot Totals',
    '',
    '| Metric | Count |',
    '| :--- | ---: |',
    `| Shards | \`${totals.shards}\` |`,
    `| Total questions | \`${totals.questions}\` |`,
    `| Verified items | \`${totals.verified}\` |`,
    `| Clean linked (in verse buckets) | \`${totals.linkedClean}\` |`,
    `| Excluded from verse buckets (\`false_positive_ref\`) | \`${totals.excludedFromVerseBuckets}\` |`,
    `| Unlinked (general / non-verse) | \`${totals.unlinked}\` |`,
    `| Distinct Samhitas / Sthanas / Chapters / Verses | \`${bySamhita.size}\` / \`${idx.bySthana.size}\` / \`${byChapter.size}\` / \`${byVerse.size}\` |`,
    `| Distinct \`source_ref\` host buckets | \`${bySource.size}\` |`,
    '',
    '## 2. Linked vs. Unlinked per Exam',
    '',
    '| Exam | Total | Linked (Clean) | FP Quarantined | Unlinked | `disputed` | `retired` | `pyq_occurrences` | Clean % Linked |',
    '| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
  ];

  for (const exam of [...byExam.keys()].sort()) {
    const e = byExam.get(exam);
    const pct = e.total ? ((e.linkedClean / e.total) * 100).toFixed(1) : '0.0';
    lines.push(`| \`${exam}\` | ${e.total} | ${e.linkedClean} | ${e.linkedFp} | ${e.unlinked} | ${e.disputed} | ${e.retired} | ${e.occurrences} | ${pct}% |`);
  }

  lines.push(
    '',
    '## 3. Top Unmapped Subjects (by Unlinked Count)',
    '',
    '| Subject | Total | Linked (Clean) | FP Quarantined | Unlinked | % Unlinked | In `topic-taxonomy.json`? |',
    '| :--- | ---: | ---: | ---: | ---: | ---: | :---: |',
  );

  const subjRows = [...bySubject.entries()].sort((a, b) => b[1].unlinked - a[1].unlinked || a[0].localeCompare(b[0]));
  for (const [subj, s] of subjRows) {
    const pctU = s.total ? ((s.unlinked / s.total) * 100).toFixed(1) : '0.0';
    lines.push(`| \`${subj}\` | ${s.total} | ${s.linkedClean} | ${s.fpQuarantined} | ${s.unlinked} | ${pctU}% | ${s.inTaxonomy ? 'Yes' : 'No'} |`);
  }

  lines.push(
    '',
    '## 4. Clean Verse-Bucket Distribution by Samhita (Excluding `false_positive_ref`)',
    '',
    '| Grantha Code | Unique Linked Questions |',
    '| :--- | ---: |',
  );
  for (const [code, count] of sortDesc(bySamhita)) {
    lines.push(`| \`${code}\` | ${count} |`);
  }

  lines.push(
    '',
    '## 5. Top 10 Chapters (Clean Verse Buckets)',
    '',
    '| Chapter Ref | Unique Linked Questions |',
    '| :--- | ---: |',
  );
  for (const [ch, count] of sortDesc(byChapter).slice(0, 10)) {
    lines.push(`| \`${ch}\` | ${count} |`);
  }

  lines.push(
    '',
    '## 6. Unlinked / General Breakdown & `source_ref` Coverage',
    '',
    '| Bucket | Count |',
    '| :--- | ---: |',
  );
  for (const [k, v] of sortDesc(unlinkedGeneral)) {
    lines.push(`| \`${k}\` | ${v} |`);
  }

  lines.push(
    '',
    '### Top 12 `source_ref` Host Buckets',
    '',
    '| Source Bucket | Questions |',
    '| :--- | ---: |',
  );
  for (const [k, v] of sortDesc(bySource).slice(0, 12)) {
    lines.push(`| \`${k}\` | ${v} |`);
  }
  lines.push('');
  return lines.join('\n');
}

const args = process.argv.slice(2);
const reportIdx = args.indexOf('--write-report');
const reportTarget = reportIdx >= 0 ? args[reportIdx + 1] : null;
const idx = buildAxisIndex(ROOT);

if (idx.totals.duplicateOccurrencesKeyCount > 0) {
  throw new Error(`Unexpected duplicate occurrences key on ${idx.totals.duplicateOccurrencesKeyCount} question(s)`);
}

if (reportTarget) {
  const outPath = path.resolve(ROOT, reportTarget);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, renderReport(idx), 'utf8');
  console.log(`Wrote axis coverage report: ${path.relative(ROOT, outPath)} (${idx.totals.questions} Qs, ${idx.totals.linkedClean} clean linked, ${idx.totals.excludedFromVerseBuckets} FP excluded, ${idx.totals.verified} verified).`);
} else {
  console.log(JSON.stringify({
    ...idx.totals,
    samhitas: idx.bySamhita.size,
    sthanas: idx.bySthana.size,
    chapters: idx.byChapter.size,
    verses: idx.byVerse.size,
    sources: idx.bySource.size,
    taxonomyFamilies: idx.taxonomyFamilies,
  }, null, 2));
}
