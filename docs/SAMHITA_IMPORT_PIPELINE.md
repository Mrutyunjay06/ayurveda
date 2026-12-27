# Samhita Import Pipeline (Repeatable Draft-Only Workflow)

This guide defines the exact repeatable workflow for adding **new Samhita chapters** (e.g., *Laghu Trayi*: Madhava Nidana, Bhavaprakasha, Sharangdhara Samhita, or other planned Samhitas) into `data/samhita/` without bloating the PWA bundle, corrupting Sanskrit *mūla*, conflating licenses, or auto-marking anything `"verified"`.

```text
Source Acquisition (Open / PD / SARIT / Verified Scans)
        │
        ▼
staging/raw/ Normalization (gitignored — NEVER deployed to Pages)
        │   scripts/stage-to-draft.mjs (NFC, flag defects, force "draft")
        ▼
scripts/import-samhita.mjs Gate
        │   Validates schema, draft-only, licensing tag, path containment,
        │   replacement_char, broken_word, latin_letter, orphan_vowel_sign,
        │   and duplicate global shloka IDs
        ▼
Draft-Only Landing under data/samhita/<grantha>/<sthana>/chapter-XX.json
        │
        ▼
npm run manifest:update (recomputes SHA-256, bytes, counts)
        │
        ▼
node --check (per file) + npm run validate + npm test + python3 tests/browser-e2e.py
```

---

## Step 1 — Source Acquisition & Licensing Check
- Prefer **open, unambiguously licensed** sources (`CC BY-SA`, `CC0`, public-domain scans) such as:
  - **SARIT TEI XML** (`github.com/sarit/SARIT-corpus`, `CC BY-SA 3.0`)
  - **Sanskrit Wikisource** (`CC BY-SA`, where edition is explicitly stated)
  - Verified public-domain print scans (e.g., pre-copyright Nirnaya Sagar Press / Chowkhamba editions)
- **Do NOT copy** `CC BY-NC-SA` editorial translations, commentaries, or apparatus into a `CC BY-SA` / split-licensed corpus dataset.
- Record exact provenance, retrieval date, print-edition target, and license tag inside the chapter's `source_edition` string (see [`docs/LICENSING.md`](LICENSING.md)).

## Step 2 — `staging/` Normalization (Never Committed to `data/samhita/`)
Place raw PDFs, OCR outputs, TEI XMLs, and intermediate CSV/TSV/JSON files inside `staging/raw/` (gitignored and blocked from GitHub Pages deployment by `.github/workflows/deploy-pages.yml`).

Run the staging normalizer with `--dry-run` first:
```bash
node scripts/stage-to-draft.mjs \
  --input staging/raw/my-batch.json \
  --grantha charaka \
  --sthana sutrasthana \
  --adhyaya 1 \
  --dry-run
```
What normalization enforces:
- Unicode **NFC** normalization
- Unambiguous *pūrvarūpa* *avagraha* check (`[ेो]अ` → `[ेो]ऽ` **only** where confirmed; never auto-rewrite dropped-*h* or corrupted stems like `निःस्नेअतां` / `आहिपुषोअं`!)
- Move inline apparatus/cross-reference tags (`{O...}`, `(ā...)`, `{ṃ.-}`, trailing inline verse numbers) verbatim into per-verse `notes`
- Leave OCR/unrecoverable characters flagged for print verification — **never guess missing glyphs**
- Force `verification_status: "draft"` on chapter and every shloka

## Step 3 — Hard Import Gate (`scripts/import-samhita.mjs`)
Validate every staged chapter JSON **before** it enters `data/samhita/`:

```bash
# 1. Dry-run gate check (writes nothing)
node scripts/import-samhita.mjs --input staging/drafts/chapter-01.json --dry-run

# 2. Land draft-only chapter into data/samhita/ and refresh manifests
node scripts/import-samhita.mjs \
  --input staging/drafts/chapter-01.json \
  --update-manifest
```

Optional flags:
- `--allow-overwrite`: permits replacing an existing `chapter-XX.json` (default refuses overwrite)
- `--update-manifest`: runs `updateManifest()` automatically after landing

The gate rejects any chapter that:
- Pre-marks `verification_status: "verified"` on the chapter or any shloka
- Escapes `data/samhita/<grantha>/<sthana>/chapter-XX.json`
- Introduces duplicate global `shloka.id` values
- Fails `[missing_licence_tag]` (word-bounded `CC BY` / `CC0` / `public domain` / `license|licensed|licensing`)
- Introduces any new `[replacement_char]` (`U+FFFD`), `[broken_word]`, `[latin_letter]` (`\p{Script=Latin}`), or `[orphan_vowel_sign]`

## Step 4 — Draft-Only Landing Rules
- Every newly landed shloka **must** remain `verification_status: "draft"` until a human reviewer verifies it against a cited print edition.
- Never promote a batch to `"verified"` via script. When a human reviewer finishes verifying specific files, validate them with scoped strict mode:
  ```bash
  node scripts/validate-corpus.mjs --strict-verified --strict-paths=samhita/<grantha>/<sthana>/chapter-XX.json
  ```
- Any Q-Bank items linked to the chapter must pass `[wrong_verse_link]` and `[incomplete_verse_link]` checks, and keep `year: null` unless `source_ref` cites an official exam notice/PDF.

## Step 5 — Manifest Regeneration
If you did not pass `--update-manifest`, run:
```bash
npm run manifest:update
```
This recomputes `sha256`, `bytes`, `verse_count`, and `available_chapters` in `data/manifest.json` (and shard hashes in `data/qbank/manifest.json`) so Service Worker `?sha=` atomic caching never mixes stale shards with a new manifest.

## Step 6 — Full Pre-PR Verification Gate
Run every check before opening a PR (never push directly to `main`):
```bash
for f in assets/js/*.js scripts/*.mjs sw.js tests/run-tests.mjs; do node --check "$f" || exit 1; done
npm run validate
npm test
python3 tests/browser-e2e.py
git diff --stat
```

## Notes on Known Draft Baseline & Non-Missing Numbering Jumps
- `scripts/validate-corpus.mjs` tracks **known audited draft defects** in `KNOWN_DRAFT_DEFECT_ALLOWLIST` so they emit visible `WARN: known draft baseline ...` lines rather than silently hiding; **any new defect or any defect on a `"verified"` verse fails hard**.
- Always check upstream XML before assuming a numbering gap is missing text (example: `AS.SU.5` jumps `37 → 58` in `staging/raw/sarit/astangasangraha.xml` lines 1137–1141 — continuous sentence, zero missing verses).
