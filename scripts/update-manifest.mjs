#!/usr/bin/env node
/**
 * Recomputes chapter entries, verse counts, verification statuses, byte sizes,
 * and SHA-256 checksums inside data/manifest.json AND sharded Q-Bank entries
 * inside data/qbank/manifest.json.
 *
 * Usage:
 *   node scripts/update-manifest.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

export function sha256File(filePath) {
  const buf = fs.readFileSync(filePath);
  return {
    sha256: crypto.createHash('sha256').update(buf).digest('hex'),
    bytes: buf.length,
    raw: buf.toString('utf8'),
  };
}

export function deriveVerificationStatus(records) {
  if (!Array.isArray(records) || records.length === 0) return 'draft';
  const statuses = new Set(records.map((s) => s.verification_status));
  if (statuses.size === 1) return [...statuses][0];
  return 'mixed';
}

export function updateQBankManifest({ rootDir = ROOT, write = true } = {}) {
  const dataDir = path.join(rootDir, 'data');
  const qbankDir = path.join(dataDir, 'qbank');
  const qManifestPath = path.join(qbankDir, 'manifest.json');
  if (!fs.existsSync(qManifestPath)) {
    return { qManifest: null, totalShards: 0, totalQuestions: 0 };
  }

  const qManifest = JSON.parse(fs.readFileSync(qManifestPath, 'utf8'));
  const shards = [];
  let totalQuestions = 0;

  const examDirs = fs
    .readdirSync(qbankDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .sort((a, b) => a.name.localeCompare(b.name));

  for (const examDir of examDirs) {
    const absExam = path.join(qbankDir, examDir.name);
    const files = fs
      .readdirSync(absExam)
      .filter((f) => f.endsWith('.json'))
      .sort((a, b) => a.localeCompare(b));

    for (const file of files) {
      const absPath = path.join(absExam, file);
      const relPath = `qbank/${examDir.name}/${file}`;
      const { sha256, bytes, raw } = sha256File(absPath);
      const shard = JSON.parse(raw);
      const count = Array.isArray(shard.questions) ? shard.questions.length : 0;

      shards.push({
        exam: shard.exam,
        subject: shard.subject,
        title: shard.title,
        path: relPath,
        question_count: count,
        verification_status: deriveVerificationStatus(shard.questions),
        sha256,
        bytes,
      });
      totalQuestions += count;
    }
  }

  qManifest.shards = shards;
  qManifest.generated_at = new Date().toISOString();

  if (write) {
    fs.writeFileSync(qManifestPath, JSON.stringify(qManifest, null, 2) + '\n', 'utf8');
  }

  return { qManifest, totalShards: shards.length, totalQuestions };
}

export function updateManifest({ rootDir = ROOT, write = true } = {}) {
  const dataDir = path.join(rootDir, 'data');
  const manifestPath = path.join(dataDir, 'manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

  let totalFiles = 0;
  let totalVerses = 0;

  for (const grantha of manifest.granthas) {
    for (const sthana of grantha.sthanas) {
      const sthanaDir = path.join(dataDir, 'samhita', grantha.id, sthana.id);
      const entries = [];

      if (fs.existsSync(sthanaDir)) {
        const files = fs
          .readdirSync(sthanaDir)
          .filter((f) => /^chapter-\d{2,3}\.json$/.test(f))
          .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));

        for (const file of files) {
          const absPath = path.join(sthanaDir, file);
          const relPath = `samhita/${grantha.id}/${sthana.id}/${file}`;
          const { sha256, bytes, raw } = sha256File(absPath);
          const chapter = JSON.parse(raw);

          entries.push({
            adhyaya: chapter.adhyaya,
            title_en: chapter.title_en,
            title_sanskrit: chapter.title_sanskrit,
            path: relPath,
            verse_count: Array.isArray(chapter.shlokas) ? chapter.shlokas.length : 0,
            verification_status: deriveVerificationStatus(chapter.shlokas),
            sha256,
            bytes,
          });

          totalFiles += 1;
          totalVerses += Array.isArray(chapter.shlokas) ? chapter.shlokas.length : 0;
        }
      }

      entries.sort((a, b) => a.adhyaya - b.adhyaya);
      sthana.chapters = entries;
      sthana.available_chapters = entries.length;
    }
  }

  manifest.generated_at = new Date().toISOString();

  if (write) {
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  }

  const qbank = updateQBankManifest({ rootDir, write });
  return { manifest, totalFiles, totalVerses, qbank };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { totalFiles, totalVerses, qbank } = updateManifest({ write: true });
  console.log(`Updated data/manifest.json: ${totalFiles} chapter files, ${totalVerses} shlokas indexed.`);
  console.log(`Updated data/qbank/manifest.json: ${qbank.totalShards} shard files, ${qbank.totalQuestions} questions indexed.`);
}
