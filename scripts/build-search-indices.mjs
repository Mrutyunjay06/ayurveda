#!/usr/bin/env node
/**
 * Build-time per-text MiniSearch index generator (read-only over data/).
 * Emits one compact serialized MiniSearch JSON index per grantha under
 * assets/data/search/<granthaId>.json plus assets/data/search/manifest.json
 * so mobile Safari loads only the requested text(s) on demand.
 *
 * Uses vendored MIT minisearch + sanscript (zero WASM, zero external fetches).
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import MiniSearch from '../assets/js/vendor/minisearch.js';
import Sanscript from '../assets/js/vendor/sanscript.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MANIFEST_PATH = path.join(ROOT, 'data/manifest.json');
const OUT_DIR = path.join(ROOT, 'assets/data/search');

function foldDiacritics(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function toAsciiSearch(deva, translit) {
  let iast = String(translit || '').trim();
  if (!iast && deva) {
    try {
      iast = Sanscript.t(String(deva).normalize('NFC'), 'devanagari', 'iast');
    } catch {
      iast = '';
    }
  }
  return foldDiacritics(iast.replace(/[।॥,.;:!?()[\]{}"“”'’|/\\-]+/g, ' '));
}

function cleanDeva(deva) {
  return String(deva || '')
    .replace(/[।॥]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function main() {
  const checkOnly = process.argv.includes('--check');
  const manifestOutPath = path.join(OUT_DIR, 'manifest.json');

  if (checkOnly) {
    if (!fs.existsSync(manifestOutPath)) {
      console.error(`Missing search index manifest: ${manifestOutPath}`);
      process.exit(1);
    }
    const sm = JSON.parse(fs.readFileSync(manifestOutPath, 'utf8'));
    if (sm.schema_version !== 1 || !Array.isArray(sm.indices) || sm.indices.length === 0) {
      console.error('Invalid search index manifest structure');
      process.exit(1);
    }
    for (const entry of sm.indices) {
      const full = path.join(ROOT, entry.path);
      if (!fs.existsSync(full)) {
        console.error(`Missing search index shard: ${entry.path}`);
        process.exit(1);
      }
      const bytes = fs.statSync(full).size;
      if (bytes !== entry.bytes) {
        console.error(`Byte mismatch for ${entry.path}: got ${bytes}, expected ${entry.bytes}`);
        process.exit(1);
      }
    }
    console.log(`OK  ${sm.indices.length} per-text MiniSearch indices (${sm.total_docs} docs, ${(sm.total_bytes / 1024).toFixed(1)} KB)`);
    return;
  }

  const corpusManifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const indices = [];
  let totalDocs = 0;
  let totalBytes = 0;

  for (const g of corpusManifest.granthas || []) {
    const ms = new MiniSearch({
      fields: ['t'],
      storeFields: ['s', 'a', 'd'],
      searchOptions: {
        prefix: true,
      },
      tokenize: (text) =>
        String(text || '')
          .split(/[\s।॥,.;:!?()[\]{}"“”'’|/\\-]+/)
          .filter((tok) => tok.length >= 2),
      processTerm: (term) => foldDiacritics(term),
    });

    const docs = [];
    for (const st of g.sthanas || []) {
      for (const chMeta of st.chapters || []) {
        const chPath = path.join(ROOT, 'data', chMeta.path);
        if (!fs.existsSync(chPath)) continue;
        const ch = JSON.parse(fs.readFileSync(chPath, 'utf8'));
        for (const sh of ch.shlokas || []) {
          const devaFull = cleanDeva(sh.sanskrit_devanagari);
          const snippet = devaFull.length > 56 ? `${devaFull.slice(0, 56)}…` : devaFull;
          const asciiTerms = toAsciiSearch(devaFull, sh.transliteration);
          docs.push({
            id: sh.id,
            s: st.id,
            a: Number(sh.adhyaya || ch.adhyaya || 0),
            d: snippet,
            t: asciiTerms.length > 140 ? asciiTerms.slice(0, 140) : asciiTerms,
          });
        }
      }
    }

    if (docs.length === 0) continue;
    ms.addAll(docs);

    const payload = JSON.stringify(ms.toJSON());
    const relPath = `assets/data/search/${g.id}.json`;
    const outPath = path.join(ROOT, relPath);
    fs.writeFileSync(outPath, payload, 'utf8');
    const bytes = Buffer.byteLength(payload, 'utf8');
    const sha256 = crypto.createHash('sha256').update(payload).digest('hex');

    indices.push({
      id: g.id,
      code: g.code,
      title_en: g.title_en,
      path: relPath,
      docs: docs.length,
      bytes,
      sha256,
    });
    totalDocs += docs.length;
    totalBytes += bytes;
    console.log(`  built ${relPath}: ${docs.length} docs, ${(bytes / 1024).toFixed(1)} KB`);
  }

  const outManifest = {
    schema_version: 1,
    engine: 'minisearch@7.3.0',
    verification_status: 'draft',
    verified_count: 0,
    total_docs: totalDocs,
    total_bytes: totalBytes,
    indices,
  };
  fs.writeFileSync(manifestOutPath, JSON.stringify(outManifest, null, 2) + '\n', 'utf8');
  console.log(`Wrote assets/data/search/manifest.json (${indices.length} indices, ${totalDocs} docs, ${(totalBytes / 1024 / 1024).toFixed(2)} MB)`);
}

main();
