#!/usr/bin/env node
/**
 * Doc & Count Drift Guard (Stage 2B)
 *
 * - FAIL (exit 1): Version mismatch between package.json, sw.js, assets/js/db.js,
 *   and README.md headline (**vX.Y.Z**).
 * - WARN (exit 0): Stale numeric counts or outdated prose in data/manifest.json "notes",
 *   README.md per-text notes, docs/LICENSING.md, NOTICE, docs/android-corpus-contract.md,
 *   and docs/pyq-verse-linking.md (non-blocking so unrelated doc edits are never blocked).
 *
 * Usage:
 *   node scripts/check-doc-counts.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function fmt(n) {
  return Number(n).toLocaleString('en-US');
}

export function checkDocCounts({ rootDir = ROOT } = {}) {
  const errors = [];
  const warnings = [];

  const read = (rel) => fs.readFileSync(path.join(rootDir, rel), 'utf8');
  const exists = (rel) => fs.existsSync(path.join(rootDir, rel));

  // 1) Hard check: version alignment
  const pkgVer = exists('package.json') ? JSON.parse(read('package.json')).version : null;
  const swVer = exists('sw.js') ? read('sw.js').match(/const\s+APP_VERSION\s*=\s*['"]([^'"]+)['"]/)?.[1] : null;
  const dbVer = exists('assets/js/db.js') ? read('assets/js/db.js').match(/export\s+const\s+APP_VERSION\s*=\s*['"]([^'"]+)['"]/)?.[1] : null;
  const readme = exists('README.md') ? read('README.md') : '';
  const readmeVer = readme.match(/\(\*\*v(\d+\.\d+\.\d+)\*\*\)/)?.[1] || null;

  if (!pkgVer) errors.push('package.json: missing version');
  if (swVer !== pkgVer) errors.push(`sw.js APP_VERSION (${swVer}) != package.json version (${pkgVer})`);
  if (dbVer !== pkgVer) errors.push(`assets/js/db.js APP_VERSION (${dbVer}) != package.json version (${pkgVer})`);
  if (readme && readmeVer !== pkgVer) {
    errors.push(`README.md headline version (v${readmeVer}) != package.json version (v${pkgVer})`);
  }

  // 2) Live counts from manifests
  const manifest = exists('data/manifest.json') ? JSON.parse(read('data/manifest.json')) : null;
  const qManifest = exists('data/qbank/manifest.json') ? JSON.parse(read('data/qbank/manifest.json')) : null;
  const stats = {
    version: pkgVer,
    granthas: 0,
    chapters: 0,
    shlokas: 0,
    qbankShards: 0,
    qbankQuestions: 0,
  };

  if (manifest && Array.isArray(manifest.granthas)) {
    stats.granthas = manifest.granthas.length;
    for (const g of manifest.granthas) {
      for (const st of g.sthanas || []) {
        const chs = st.chapters || [];
        stats.chapters += chs.length;
        for (const ch of chs) stats.shlokas += Number(ch.verse_count || 0);
      }
    }
  }
  if (qManifest && Array.isArray(qManifest.shards)) {
    stats.qbankShards = qManifest.shards.length;
    stats.qbankQuestions = Number.isInteger(qManifest.total_questions)
      ? qManifest.total_questions
      : qManifest.shards.reduce((acc, s) => acc + Number(s.question_count || 0), 0);
  }

  const hasKS = Boolean(manifest?.granthas?.some((g) => g.id === 'kashyapa'));

  // 3) Non-blocking drift warnings
  if (manifest?.notes) {
    const chStr = fmt(stats.chapters);
    const shStr = fmt(stats.shlokas);
    const gStr = `${stats.granthas} texts`;
    if (!manifest.notes.includes(chStr) || !manifest.notes.includes(shStr) || !manifest.notes.includes(gStr)) {
      warnings.push(`data/manifest.json notes: counts look stale (live: ${gStr}, ${chStr} chapters, ${shStr} shlokas)`);
    }
  }

  if (readme) {
    if (!readme.includes(`${fmt(stats.chapters)} chapters`) || !readme.includes(fmt(stats.shlokas))) {
      warnings.push(`README.md: corpus totals may be stale (live: ${fmt(stats.chapters)} chapters, ${fmt(stats.shlokas)} shlokas)`);
    }
    if (!readme.includes(`${stats.qbankShards} shards / ${fmt(stats.qbankQuestions)} questions`)) {
      warnings.push(`README.md: Q-Bank totals may be stale (live: ${stats.qbankShards} shards / ${fmt(stats.qbankQuestions)} questions)`);
    }
    if (/Rasaratnakara\s*\(`RK`\):\*{0,2}\s*PARTIAL.*8\s+upadeshas/i.test(readme)) {
      warnings.push('README.md: Rasaratnakara line still describes partial 8 upadeshas (live: 38 chapters / 3,790 records)');
    }
    if (/Ayurvedasutram\s*\(`AY`\):\*{0,2}\s*PARTIAL.*1[–—-]5\s+of\s+16/i.test(readme)) {
      warnings.push('README.md: Ayurvedasutram line still describes chapters 1–5 of 16 (live: 16/16 chapters / 1,321 sutras)');
    }
  }

  const staleQbankChecks = [
    ['docs/LICENSING.md', /64\s+shards|6,491\s+items/i],
    ['NOTICE', /64\s+Shards|6,491\s+Items/i],
    ['docs/android-corpus-contract.md', /`21`\s+texts|\b64\s+Q-Bank shards|\b6,491\b/i],
    ['docs/pyq-verse-linking.md', /6,491\s+questions|64\s+shards/i],
  ];
  for (const [rel, re] of staleQbankChecks) {
    if (!exists(rel)) continue;
    const text = read(rel);
    if (stats.qbankShards !== 64 && re.test(text)) {
      warnings.push(`${rel}: contains stale historical snapshot counts (live: ${stats.granthas} texts, ${stats.qbankShards} shards / ${fmt(stats.qbankQuestions)} questions)`);
    }
  }

  if (hasKS && exists('docs/pyq-verse-linking.md')) {
    const pv = read('docs/pyq-verse-linking.md');
    if (/Kashyapa Samhita is not in the corpus/i.test(pv)) {
      warnings.push('docs/pyq-verse-linking.md: falsely states "Kashyapa Samhita is not in the corpus" (live: KS is bundled)');
    }
  }

  return { ok: errors.length === 0, errors, warnings, stats };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const res = checkDocCounts();
  for (const w of res.warnings) console.log(`WARN: ${w}`);
  for (const e of res.errors) console.error(`ERROR: ${e}`);
  if (!res.ok) {
    console.error(`FAIL: Doc version check failed with ${res.errors.length} error(s).`);
    process.exit(1);
  }
  console.log(
    `PASS: Version claims aligned (v${res.stats.version}; ` +
    `${res.stats.granthas} texts, ${res.stats.chapters} chapters, ${res.stats.shlokas} shlokas, ` +
    `${res.stats.qbankShards} Q-Bank shards / ${res.stats.qbankQuestions} questions; ` +
    `${res.warnings.length} doc drift warning(s)).`
  );
}
