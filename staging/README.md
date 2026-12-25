# Staging Directory (Outside GitHub Pages Deployment)

Raw PDFs, XMLs, OCR text dumps, and pre-flight reports live **only here** and are **never committed** (`.gitignore`) or published by `.github/workflows/deploy-pages.yml`.

```text
staging/
├── raw/
│   ├── pdf/            # Original scanned/digital print editions (gitignored)
│   └── xml/            # TEI-XML / GRETIL / digital source XMLs (gitignored)
├── ocr/                # Raw OCR/pdftotext page batches (gitignored)
├── intermediate/       # Parsed JSON / CSV / TSV ready for pre-flight (gitignored)
└── reports/            # Pre-flight NFC/conjunct/numbering warnings (gitignored)
```

## Recommended Batch Workflow

1. **PDF → OCR / text batch (outside this repo or into `staging/ocr/`):**
   ```bash
   pdftotext -layout staging/raw/pdf/charaka-nsp-1941.pdf staging/ocr/cs-su-03.txt
   # Or for scanned pages:
   tesseract page-01.png staging/ocr/cs-su-03-p01 -l san --oem 1
   ```
   Convert cleaned blocks into an intermediate CSV/TSV (`verse_number,sanskrit_devanagari,transliteration,meter,notes`) or JSON array inside `staging/intermediate/`.

2. **XML → intermediate extraction:**
   Place TEI/tagged XML under `staging/raw/xml/` (e.g., `<lg n="1">...</lg>` or `<verse n="1">...</verse>`). `scripts/stage-to-draft.mjs` includes a lightweight built-in XML tag extraction stub for quick dry-runs, or parse complex nested commentaries with your preferred offline XML script into `staging/intermediate/*.json`.

3. **Dry-run pre-flight normalization (safe — writes zero files):**
   ```bash
   npm run stage:draft -- \
     --input staging/intermediate/cs-su-03.tsv \
     --grantha charaka \
     --sthana sutrasthana \
     --adhyaya 3 \
     --title-en "Aragvadhiyadhyaya" \
     --title-sanskrit "आरग्वधीयः अध्यायः" \
     --source "Nirnaya Sagar Press, 1941 — OCR draft pending human proofread" \
     --dry-run \
     --report staging/reports/cs-su-03-preflight.json
   ```

4. **Write draft chapter shard (always forces `verification_status: "draft"`):**
   Drop `--dry-run` only after reviewing the pre-flight report. The script refuses to overwrite any existing chapter that contains `"verified"` shlokas, normalizes Devanagari to Unicode **NFC**, validates via `scripts/validate-corpus.mjs`, and never promotes content to `"verified"`.
