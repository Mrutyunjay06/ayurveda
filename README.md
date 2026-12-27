# Ayurveda — Samhita Reader & Exam Prep Engine (PWA)

A zero-login, ad-free, offline-capable Progressive Web App (**v3.36.0**) designed for **iOS Safari Add-to-Home-Screen** and **GitHub Pages**, backed by a shared, repo-first chapterwise Sanskrit corpus and Q-Bank ready for a parallel **Android (Kotlin + Jetpack Compose + Room)** app.

## Core Philosophy ("Original Text First" + Tiered Corpus)
- **Tier 1 — `brihat_trayi` (`active` — 576 chapters / 34,973 draft shlokas):**
  - **Charaka Samhita (`CS`):** 120 chapters · 9,540 shlokas (`4,217` AI-generated draft English translations with word-by-word glosses across `SU`, `NI`, `VI`, `SA`, `IN`, `CI.1–4`)
  - **Sushruta Samhita (`SS`):** 186 chapters · 8,322 shlokas (SARIT TEI `CC BY-SA 3.0`)
  - **Ashtanga Hridaya (`AH`):** 120 chapters · 7,726 shlokas (SARIT TEI `CC BY-SA 3.0`; legacy `AH.SU.1.1` demo translation removed when full chapter landed)
  - **Ashtanga Sangraha (`AS`):** 150 chapters · 9,385 shlokas (SARIT TEI `CC BY-SA 3.0`)
  - **Verification status:** All **34,973 shlokas** remain honestly marked `"draft"` pending manual print-edition checks (only a human reviewer can promote status to `"verified"`).
- **Tier 2 — `laghu_trayi` (`active` for Madhava Nidana, Sharangadhara & Bhavaprakasha Nighantu):** **Madhava Nidana (`MN`):** 70 chapters · 1,579 draft records (Sushruta Project eTexts TEI mula `CC0 1.0`, NIIMH/CCRAS digitization of Acharya 1955 edition; no sthana division, filed under pseudo-sthana `nidanasthana/NI`; ch. 70 is the visayanukramanika index). **Sharangadhara Samhita (`SH`):** 32 chapters · 2,430 draft records (Sushruta Project eTexts TEI mula `CC0 1.0`, CCRAS digitization, no print editor/year in TEI header; 3 khandas Purva 7 / Madhyama 12 / Uttara 13, per-khanda adhyaya numbering). **Bhavaprakasha Nighantu (`BP`):** 24 varga · 2,314 draft records (Sanskrit Wikisource `CC BY-SA 4.0`, 1969 Brahmashankar Mishra edition transcription, no scan backing; Nighantu only, rest of Bhavaprakasha not bundled).
- **Tier 3 — `other_samhita` (`active` for Bhela):** **Bhela Samhita (`BH`):** 98 of 120 planned chapters · 2,819 draft shlokas (SARIT TEI `CC BY-SA 3.0`, 1977 Sastri & Sarma edition, single Thanjavur manuscript; missing chapters/lacunae flagged, never renumbered). Kashyapa, Harita, Yogaratnakara, Bhaishajya Ratnavali, Nighantus (*Planned / Not yet bundled*).
  - **Ayurvedasutram (`AY`):** PARTIAL — chapters 1–5 of 16 only · 460 draft sutras (SARIT TEI `CC BY-SA 3.0`, Shamasastry Mysore 1922; commentary not digitized, numbering gaps/corrupt readings flagged verbatim).
  - **Raja Nighantu (`RN`):** 23 vargas · 3,506 draft records (DCS CoNLL-U, CC BY 4.0 dump / CC BY 3.0 impressum flagged; edition unknown, DCS numbering, gaps flagged).
  - **Dhanvantari Nighantu (`DN`):** PARTIAL vargas 1,2,3,6 of 7 · 513 draft records (DCS CoNLL-U; edition unknown).
  - **Madanapala Nighantu (`MP`):** PARTIAL vargas 1,2,4 of 13 · 461 draft records (DCS CoNLL-U; edition unknown).
  - **Corpus total:** 1,095 chapters / 67,753 draft shlokas, 0 verified.
  - **Commentary (tika) layer:** Chakrapanidatta (Ayurvedadipika) on all 120 Charaka chapters, 3,440 draft records (9,533/9,540 CS verses covered; 7 recap verses have no tika in the source) + Arunadatta (Sarvangasundara) on all 120 Ashtanga Hridaya chapters, 5,797 draft records + Hemadri (Ayurvedarasayana) on 49 chapters (Sutra + Kalpa-Siddhi complete, Nidana 1-6, Chikitsa 1-7), 2,226 draft records + Adhamalla (Dipika) 934 + Kashirama (Gudharthadipika) 884 + 2 unattributed on all 32 Sharangadhara chapters + Madhukosha 1,031 (70 chapters) + Atankadarpana 1,010 (69 chapters) on Madhava Nidana (eTexts `CC0 1.0`), verse drawer Tika tab; separate layer, not counted in mula totals. See `CORPUS-BATCH-102-REPORT.md`, `CORPUS-BATCH-103-REPORT.md`, `CORPUS-BATCH-104-REPORT.md`, `CORPUS-BATCH-105-REPORT.md`.
- **Exam Prep Engine (AIAPGET / UPSC MO / State PSC):**
  - Shloka-linked Q-Bank (starter prototype: **3 shards / 21 draft questions**; **PYQ schema v2** supports nullable/`"modern"` `grantha`, nullable `sthana`/`adhyaya`, `pyq_occurrences[]`, and default exclusion of `disputed`/`retired` items).
  - Practice modes with **shuffled options** (preserving `original_correct_index` for stable SM-2 signatures), **Clear Response**, **in-app Submit / Replace / Discard confirmation sheets**, **Mistake Bank** (single lucky guess keeps mistakes active; `Wrong (2)` / `Correct guess (3)` post-answer ratings revert mastery to active), **single-event SM-2 replacement** (`replaceReviewLogQuality`), and **write-before-clear** idempotent mock commits.
- **Wave A & Wave B UI (v3.4.0):**
  - **Locked header:** `Ayurveda` / `आयुर्वेदोऽमृतानाम्` with calm `#FAF8F5` / `#121212` / `#E86A33` theming (`#B84718` light-mode AA accent text, `#1C1917` dark ink on coral buttons, `#69625B` AA muted text on `--surface`).
  - **Locally bundled fonts:** Variable WOFF2 **Lora** and **JetBrains Mono** (+ SIL OFL 1.1 texts) served from `./assets/fonts/` — zero external Google Fonts requests.
  - **3-tab primary navigation:** `Library` (grouped texts only, with an **ⓘ About this text** sheet per grantha), `Practice` (with **Study-next strip**: `Continue Reading`, `Daily Set`, `Weak / Revision Queue`), and consolidated **`You` hub** (`Saved Study`, `Offline Packs`, `Research` with cross-Samhita search + research collections, with selective per-*sthana* cache/remove and exact MB from `manifest.json`, `Defaults`, and `Backup & Data`).
  - **Reader drawer:** Per-verse collapsible drawer with **Translation** (draft + local BYO cache), **Tika** (commentary layer), and **Linked Qs** (`Open Chapter Micro-Quiz`); source/edition/provenance lives behind the verse **ⓘ** sheet, with one quiet draft note per chapter.
- **Zero accounts · Zero ads · Zero trackers:** All study data lives exclusively in IndexedDB (`ayurveda_db` v3, 11 stores) with LWW timestamp merge on **all 11 stores** and portable `v1`/`v2`/`v3` JSON export/import backup.

## Repository Structure

```text
ayurveda/
├── index.html                           # iOS-hardened PWA shell (3-tab nav, local fonts, safe-area)
├── manifest.webmanifest                 # Standalone manifest (relative ./ paths for GitHub Pages)
├── sw.js                                # Versioned Service Worker (APP_VERSION 3.4.0, lazy corpus cache)
├── offline.html                         # Editorial offline fallback page (AA contrast)
├── assets/
│   ├── css/{fonts,tokens,app,reading,practice}.css
│   ├── fonts/                           # Bundled Lora & JetBrains Mono WOFF2 + OFL licenses
│   ├── js/{app,corpus,db,search,ui-icons,sw-register,exam-engine,qbank,practice-ui}.js
│   └── icons/                           # Opaque iOS apple-touch-icon, PWA 192/512/maskable
├── data/
│   ├── manifest.json                    # 1,095 chapters, tiered metadata, edition provenance, SHA-256
│   ├── qbank/                           # Q-Bank manifest + sharded question JSONs (3 shards, 21 Qs)
│   ├── schema/                          # JSON Schemas (manifest, chapter, backup, qbank, qbank-manifest)
│   ├── templates/                       # PYQ / tika JSON & CSV authoring templates
│   └── samhita/<grantha>/<sthana>/chapter-XX.json
├── scripts/
│   ├── validate-corpus.mjs              # Strict schema, ID uniqueness, SHA-256 & --strict-verified gate
│   ├── update-manifest.mjs              # Rebuilds corpus & Q-Bank manifest indexes + checksums
│   ├── import-chapter.mjs               # CLI importer (JSON/CSV/TSV → canonical chapter JSON)
│   ├── import-qbank.mjs                 # Q-Bank CSV/JSON importer & validator
│   ├── stage-to-draft.mjs               # Staging-only normalization pipeline (forces draft)
│   └── generate-icons.py                # Zero-dependency anti-aliased PNG icon generator
├── docs/
│   ├── android-corpus-contract.md       # Kotlin Room/SQLite mapping, PYQ v2 & v3.4.0 parity notes
│   ├── edition-verification-checklist.md# Manual philological + iOS Safari cache checklist
│   └── corpus-authoring-guide.md        # Drop-in guide for adding curated chapters
├── tests/
│   ├── run-tests.mjs                    # Offline unit & regression test suite (46+ checks)
│   └── browser-e2e.py                   # Offline-safe Playwright Chromium smoke test
└── .github/workflows/
    ├── validate-corpus.yml              # Per-file node --check, schema validation & unit tests
    ├── playwright-e2e.yml               # Real-browser Playwright E2E smoke test on PRs
    └── deploy-pages.yml                 # GitHub Pages deployment
```

## Local Development & Verification

```bash
# 1. Per-file JS/MJS syntax check
for f in assets/js/*.js scripts/*.mjs sw.js tests/run-tests.mjs; do node --check "$f" || exit 1; done

# 2. Validate corpus & Q-Bank JSONs + SHA-256 checksums
npm run validate

# 3. Run automated unit & regression tests
npm test

# 4. Run offline-safe Playwright Chromium smoke test
python3 tests/browser-e2e.py

# 5. Serve locally (ES modules + Service Worker require HTTP)
npm run serve
# Open http://localhost:8080
```

## Deploying to GitHub Pages

1. Push to branch `main` via PR (never push directly).
2. In repository **Settings → Pages**, set **Source** to **GitHub Actions**.
3. `.github/workflows/deploy-pages.yml` publishes only static PWA assets + `/data/` (excluding `staging/`) using relative `./` paths.

## Adding Curated Chapters

See [`docs/corpus-authoring-guide.md`](docs/corpus-authoring-guide.md). Drop in `chapter-XX.json` (or stage via `scripts/stage-to-draft.mjs` / `scripts/import-chapter.mjs`), run `npm run manifest:update && npm run validate`, and commit. No UI changes required.

## Parallel Android App

See [`docs/android-corpus-contract.md`](docs/android-corpus-contract.md) for exact Room `@Entity` definitions (including PYQ schema v2 & v3 `review_log`), FTS4/NFC search guidance, Gradle asset syncing, and cross-platform JSON backup interoperability.

## Pre-Publish Checklist

See [`docs/edition-verification-checklist.md`](docs/edition-verification-checklist.md) for manual Sanskrit edition verification, licensing review, and physical iOS Safari offline testing.
