#!/usr/bin/env node
/**
 * Reusable Samhita Chapter Import Gate Wrapper
 * Validates a staged chapter JSON against ALL hard schema, licensing, and
 * Sanskrit text-integrity gates in scripts/validate-corpus.mjs BEFORE
 * allowing it into data/samhita/.
 *
 * Usage:
 *   node scripts/import-samhita.mjs --input staging/drafts/chapter-01.json [--dry-run] [--allow-overwrite] [--update-manifest]
 *
 * Guardrails:
 *   - Refuses to land any chapter or shloka pre-marked "verified" (draft-only import).
 *   - Refuses any new replacement_char, broken_word, latin_letter, orphan_vowel_sign,
 *     or missing_licence_tag error.
 *   - Refuses to overwrite an existing chapter file unless --allow-overwrite is passed.
 *   - Never writes outside data/samhita/<grantha>/<sthana>/chapter-XX.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateChapterObject } from './validate-corpus.mjs';
import { updateManifest } from './update-manifest.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function parseArgs(argv) {
  const opts = {
    input: null,
    dryRun: false,
    allowOverwrite: false,
    updateManifestAfter: false,
    rootDir: ROOT,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--input' && argv[i + 1]) opts.input = argv[++i];
    else if (a.startsWith('--input=')) opts.input = a.slice('--input='.length);
    else if (a === '--dry-run') opts.dryRun = true;
    else if (a === '--allow-overwrite') opts.allowOverwrite = true;
    else if (a === '--update-manifest') opts.updateManifestAfter = true;
    else if (a === '--root' && argv[i + 1]) opts.rootDir = path.resolve(argv[++i]);
  }
  return opts;
}

function collectExistingIds(dataDir, excludeAbsPath = null) {
  const seen = new Map();
  const samhitaDir = path.join(dataDir, 'samhita');
  if (!fs.existsSync(samhitaDir)) return seen;

  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (/^chapter-\d{2,3}\.json$/.test(entry.name)) {
        if (excludeAbsPath && path.normalize(full) === path.normalize(excludeAbsPath)) continue;
        try {
          const j = JSON.parse(fs.readFileSync(full, 'utf8'));
          for (const s of j.shlokas || []) {
            if (s?.id) seen.set(s.id, path.relative(dataDir, full));
          }
        } catch {
          // Existing invalid JSON will be caught by validate-corpus.mjs
        }
      }
    }
  };
  walk(samhitaDir);
  return seen;
}

export function importSamhitaChapter({
  inputPath,
  rootDir = ROOT,
  dryRun = false,
  allowOverwrite = false,
  updateManifestAfter = false,
} = {}) {
  const errors = [];
  const warnings = [];
  if (!inputPath) {
    return { ok: false, errors: ['Missing required --input <path-to-chapter.json>'], warnings, targetPath: null };
  }
  const absInput = path.resolve(inputPath);
  if (!fs.existsSync(absInput)) {
    return { ok: false, errors: [`Input file not found: ${absInput}`], warnings, targetPath: null };
  }

  let chapter;
  try {
    chapter = JSON.parse(fs.readFileSync(absInput, 'utf8'));
  } catch (err) {
    return { ok: false, errors: [`Invalid JSON in ${absInput}: ${err.message}`], warnings, targetPath: null };
  }

  // Enforce draft-only landing (only human reviewers can promote to "verified")
  if (chapter.verification_status === 'verified') {
    errors.push('import-samhita: incoming chapter cannot be pre-marked "verified" (must land as "draft")');
  }
  for (const s of Array.isArray(chapter.shlokas) ? chapter.shlokas : []) {
    if (s?.verification_status === 'verified') {
      errors.push(`import-samhita: shloka ${s.id || '(unknown)'} cannot be pre-marked "verified" (must land as "draft")`);
    }
  }

  const dataDir = path.join(rootDir, 'data');
  const adhyayaNum = Number.isInteger(chapter.adhyaya) ? String(chapter.adhyaya).padStart(2, '0') : '00';
  const relTarget =
    chapter.grantha && chapter.sthana && adhyayaNum !== '00'
      ? path.join('samhita', String(chapter.grantha), String(chapter.sthana), `chapter-${adhyayaNum}.json`)
      : null;
  const absTarget = relTarget ? path.resolve(dataDir, relTarget) : null;

  // Path containment check: never allow escaping data/samhita/
  const samhitaRoot = path.resolve(dataDir, 'samhita');
  if (!absTarget || !absTarget.startsWith(samhitaRoot + path.sep)) {
    errors.push(`import-samhita: unsafe or incomplete target path derived from grantha/sthana/adhyaya`);
  }

  const seenGlobalIds = collectExistingIds(dataDir, allowOverwrite ? absTarget : null);
  validateChapterObject(chapter, path.basename(absInput), errors, seenGlobalIds, warnings, {
    allowLegacyDraft: false,
    strictSourceAllowlist: true,
    enforceZeroVerified: true,
    relPath: relTarget || path.basename(absInput),
  });

  if (absTarget && fs.existsSync(absTarget) && !allowOverwrite) {
    errors.push(`import-samhita: target already exists (${path.relative(rootDir, absTarget)}); pass --allow-overwrite to replace`);
  }

  if (errors.length > 0) {
    return { ok: false, errors, warnings, targetPath: absTarget };
  }

  if (!dryRun) {
    fs.mkdirSync(path.dirname(absTarget), { recursive: true });
    fs.writeFileSync(absTarget, JSON.stringify(chapter, null, 2) + '\n', 'utf8');
    if (updateManifestAfter) {
      updateManifest({ rootDir, write: true });
    }
  }

  return {
    ok: true,
    errors,
    warnings,
    targetPath: absTarget,
    relTarget: path.relative(rootDir, absTarget),
    verseCount: chapter.shlokas.length,
    dryRun,
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const opts = parseArgs(process.argv.slice(2));
  const res = importSamhitaChapter({
    inputPath: opts.input,
    rootDir: opts.rootDir,
    dryRun: opts.dryRun,
    allowOverwrite: opts.allowOverwrite,
    updateManifestAfter: opts.updateManifestAfter,
  });
  for (const w of res.warnings) console.warn(`WARN: ${w}`);
  for (const e of res.errors) console.error(`ERROR: ${e}`);
  if (res.ok) {
    console.log(
      `PASS: ${res.dryRun ? '[dry-run] Would import' : 'Imported'} ${res.relTarget} (${res.verseCount} draft shlokas).`
    );
    process.exit(0);
  }
  console.error(`FAIL: Import rejected (${res.errors.length} error(s)).`);
  process.exit(1);
}
