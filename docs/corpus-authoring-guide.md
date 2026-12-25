# Corpus Authoring & Drop-In Guide

You can add complete, curated chapters across **Charaka Samhita**, **Sushruta Samhita**, **Ashtanga Hridaya**, and **Ashtanga Sangraha** without modifying any UI code.

## Option A: Drop in a canonical JSON file

1. Place your file at:
   ```text
   data/samhita/<grantha>/<sthana>/chapter-XX.json
   ```
   (Use zero-padded 2 digits for chapters 1–99, e.g. `chapter-03.json`, or 3 digits for 100+.)
2. Recompute checksums and index into `data/manifest.json`:
   ```bash
   npm run manifest:update
   ```
3. Validate schema, ID uniqueness, and SHA-256 hashes:
   ```bash
   npm run validate
   ```

## Option B: Convert from CSV, TSV, or bare JSON array

Create a TSV/CSV with header row:
```text
verse_number	sanskrit_devanagari	transliteration	meter	notes
```

Then run:
```bash
node scripts/import-chapter.mjs \
  --input ./curated/cs-su-03.tsv \
  --grantha charaka \
  --sthana sutrasthana \
  --adhyaya 3 \
  --title-en "Aragvadhiyadhyaya" \
  --title-sanskrit "आरग्वधीयः अध्यायः" \
  --source "Vaidya Jadavji Trikamji Acharya (ed.), NSP 1941" \
  --status draft
```

The importer writes the canonical JSON, updates `data/manifest.json` with SHA-256 checksums, and automatically runs `scripts/validate-corpus.mjs`.

## Option C: Staging-Only PDF / XML Normalization Pipeline

Keep raw PDFs, XMLs, and OCR dumps under `staging/raw/` (gitignored and excluded from GitHub Pages). See [`staging/README.md`](../staging/README.md) for full instructions. Always run a `--dry-run` pre-flight first:

```bash
npm run stage:draft -- \
  --input staging/intermediate/cs-su-03.tsv \
  --grantha charaka \
  --sthana sutrasthana \
  --adhyaya 3 \
  --title-en "Aragvadhiyadhyaya" \
  --title-sanskrit "आरग्वधीयः अध्यायः" \
  --source "Nirnaya Sagar Press, 1941 — OCR draft" \
  --dry-run \
  --report staging/reports/cs-su-03-preflight.json
```

`scripts/stage-to-draft.mjs` normalizes Unicode to **NFC**, flags suspicious OCR/conjunct/numbering mismatches, refuses to overwrite any existing `"verified"` chapter, and **always forces `verification_status: "draft"`**.

