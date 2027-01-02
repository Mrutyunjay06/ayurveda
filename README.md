# Ayurveda — Samhita Reader & Exam Prep Engine (PWA)

A zero-login, ad-free, offline-capable Progressive Web App (**v3.50.40**) designed for **iOS Safari Add-to-Home-Screen** and **GitHub Pages**, backed by a shared, repo-first chapterwise Sanskrit corpus and Q-Bank ready for a parallel **Android (Kotlin + Jetpack Compose + Room)** app.

## Core Philosophy ("Original Text First" + Tiered Corpus)
- **Tier 1 — `brihat_trayi` (`active` — 576 chapters / 34,973 draft shlokas):**
  - **Charaka Samhita (`CS`):** 120 chapters · 9,540 shlokas (`4,217` AI-generated draft English translations with word-by-word glosses across `SU`, `NI`, `VI`, `SA`, `IN`, `CI.1–4`; `29` retained `major_drift` hidden in Reader UI pending re-translation/collation after `47` of `76` cleared on manual recheck per [`docs/charaka-translation-drift-report.md`](docs/charaka-translation-drift-report.md))
  - **Sushruta Samhita (`SS`):** 186 chapters · 8,322 shlokas (SARIT TEI `CC BY-SA 3.0`)
  - **Ashtanga Hridaya (`AH`):** 120 chapters · 7,726 shlokas (SARIT TEI `CC BY-SA 3.0`; legacy `AH.SU.1.1` demo translation removed when full chapter landed; Hindi pilot `AH.SU.1` 50/50 verses `translations.hi`, Gemini Neon draft from mula, Bob proofread, draft, 0 verified; 119 chapters remain)
  - **Ashtanga Sangraha (`AS`):** 150 chapters · 9,385 shlokas (SARIT TEI `CC BY-SA 3.0`)
  - **Tier 1 status:** All **34,973** Brihat Trayi shlokas remain `"draft"` pending manual print-edition checks.
- **Tier 2 — `laghu_trayi` (`active` for Madhava Nidana, Sharangadhara & Bhavaprakasha):** **Madhava Nidana (`MN`):** 70 chapters · 1,579 draft records (Sushruta Project eTexts TEI mula `CC0 1.0`, NIIMH/CCRAS digitization of Acharya 1955 edition; no sthana division, filed under pseudo-sthana `nidanasthana/NI`; ch. 70 is the visayanukramanika index). **Sharangadhara Samhita (`SH`):** 32 chapters · 2,430 draft records (Sushruta Project eTexts TEI mula `CC0 1.0`, CCRAS digitization, no print editor/year in TEI header; 3 khandas Purva 7 / Madhyama 12 / Uttara 13, per-khanda adhyaya numbering). **Bhavaprakasha (`BP`):** 109 chapter files · 10,204 draft records — Purva prakarana 1–5, Nighantu 24 varga (deduped), Paribhasha 7, Madhya adhikara 1–71, Uttara 72–73 (Sanskrit Wikisource `CC BY-SA 4.0`, 1969 Brahmashankar Mishra edition transcription, no scan backing, edition-rights flagged).
- **Tier 3 — `other_samhita` (12 texts bundled as draft):**
  - **Bhela Samhita (`BH`):** 98 of 120 planned chapters · 2,819 draft shlokas (SARIT TEI `CC BY-SA 3.0`, 1977 Sastri & Sarma edition, single Thanjavur manuscript; missing chapters/lacunae flagged, never renumbered).
  - **Chakradatta (`CD`):** 78 adhikaras · 4,708 draft records (`CC BY-SA 4.0`). **Siddhayoga (`SY`):** 81 divs · 3,732 draft records (`CC BY-SA 4.0`).
  - **Rasa Ratna Samuccaya (`RR`):** 30 chapters · 3,922 draft records (ch. 1–17, 22 `CC BY-SA 3.0`; ch. 18–21, 23–30 AYURYOG `CC BY-SA 4.0` cleared 2026-12-29, ERC grant 639363).
  - **Rasarnava (`RA`):** 18 patalas · 2,324 draft records (`CC BY-SA 4.0`). **Rasaratnakara (`RK`):** 38 chapters (Rasakhanda 10, Vadakhanda 20, Rasayana-khanda 8 upadeshas; Mantra-khanda missing) · 3,790 draft records (khandas 1–3 Wikisource `CC BY-SA 4.0`; khanda 4 SARIT TEI `CC BY-SA 4.0`). **Rasa Hridaya Tantra (`RH`):** 19 avabodhas · 513 draft records (`CC BY-SA 4.0`). **Kalyanakaraka (`KK`):** 26 divs (25 paricchedas + appendix) · 2,459 draft records (`CC BY-SA 4.0`).
  - **Ayurvedasutram (`AY`):** 16/16 chapters · 1,321 draft sutras (Shamasastry Mysore 1922; prashnas 1–5 SARIT TEI `CC BY-SA 3.0`, 6–16 Sanskrit Wikisource `CC BY-SA 4.0`; commentary not digitized, numbering gaps/corrupt readings flagged verbatim).
  - **Raja Nighantu (`RN`):** 23 vargas · 3,506 draft records (DCS CoNLL-U, CC BY 4.0 dump / CC BY 3.0 impressum flagged; edition unknown).
  - **Dhanvantari Nighantu (`DN`):** PARTIAL vargas 1,2,3,6 of 7 · 513 draft records (DCS CoNLL-U; edition unknown).
  - **Madanapala Nighantu (`MP`):** PARTIAL vargas 1,2,4 of 13 · 461 draft records (DCS CoNLL-U; edition unknown).
  - **Harita Samhita (`HA`):** 103/103 chapters · 3,407 draft records (Sanskrit Wikisource `CC BY-SA 4.0`, edition unstated, no scan backing; Tritiya triplicated in source, first copy only). Hindi pilot: `HA.PR.1` 36/36 verses `translations.hi` from 1895 Bombay bhasha-tika (IA `b30094951`, Public Domain Mark), draft, 0 verified; 102 chapters remain.
  - **Kashyapa Samhita (`KS`):** fragmentary, 76 chapter files · 3,571 draft records (Sanskrit Wikisource `CC BY-SA 4.0`, edition unstated; Nidana lost, lacunae preserved).
  - **Corpus total:** **22 texts · 1,401 chapters · 86,640 draft shlokas, 0 verified** (only a human reviewer can promote status to `"verified"`).
  - **Commentary (tika) layer:** **500 files / 15,459 draft records** (`14,983` mapped, `476` unmapped, `0` verified; eTexts `CC0 1.0` + Suśruta Gayadāsa `CC BY-SA 3.0 / 4.0` + `Public Domain` scan `dli.ministry.30779`, cached independently in `ayurveda-commentary-v1`): Chakrapanidatta (Ayurvedadipika) on all 120 Charaka chapters (`3,440` records), Arunadatta (Sarvangasundara) on all 120 Ashtanga Hridaya chapters (`5,797` records) + Hemadri (Ayurvedarasayana) on 49 chapters (`2,226` records), Adhamalla (Dipika, `934`) + Kashirama (Gudharthadipika, `884`) + 2 unattributed on all 32 Sharangadhara chapters (`1,820` records), Madhukosha (`1,031`, 70 chapters) + Atankadarpana (`1,010`, 69 chapters) on Madhava Nidana (`2,041` records), and **Gayadāsa (*Nyāyacandrikā Pañjikā*) on 6 Sushruta chapters (`SU 1, 2, 6`, `SA 1, 4`, `NI 1`: `135` records — `117` mapped, `18` unmapped)**. Separate layer, not counted in *mūla* totals. See `docs/reports/CORPUS-BATCH-102-REPORT.md`–`105-REPORT.md` and `docs/reports/sushruta-gayadasa-dryrun-report.md`.
- **Exam Prep Engine (AIAPGET / UPSC MO / State PSC):**
  - Shloka-linked Q-Bank (**139 shards / 13,579 questions: 0 verified, 12,452 draft, 129 disputed, 998 retired, 1,274 linked to `shloka_refs`** — aiapget 1,030, state-psc 10,213, upsc 156, ugc-net 200, bhu-ret 1,980; includes `data/qbank/heat-map.json`)).
  - Practice modes with **shuffled options** (preserving `original_correct_index` for stable SM-2 signatures), **Clear Response**, **in-app Submit / Replace / Discard confirmation sheets**, **Mistake Bank** (single lucky guess keeps mistakes active; `Wrong (2)` / `Correct guess (3)` post-answer ratings revert mastery to active), **single-event SM-2 replacement** (`replaceReviewLogQuality`), **pre-log SM-2 state preservation** on backup import/re-rating, **source-shloka linking**, and **write-before-clear** idempotent mock commits.
- **Dravya Explorer:** offline search/filter across 500 draft herbs, single-herb property details with source doses and lazy AFI-formulation cross-links, and side-by-side comparison; all entries remain unverified.
- **Wave A & Wave B UI (v3.50.40):**
  - **Locked header:** `Ayurveda` / `आयुर्वेदोऽमृतानाम्` with calm `#FAF8F5` / `#121212` / `#E86A33` theming (`#B84718` light-mode AA accent text, `#1C1917` dark ink on coral buttons, `#69625B` AA muted text on `--surface`).
  - **Locally bundled fonts:** Variable WOFF2 **Lora**, **JetBrains Mono**, **Noto Serif Devanagari**, and **Noto Sans Devanagari** (+ SIL OFL 1.1 texts) served from `./assets/fonts/` — zero external requests.
  - **3-tab primary navigation (side menu on `>= 1024px` desktop):** `Library` (home search, Continue reading, collapsed book groups, **⋯ About this text** sheet per grantha), `Practice` (with **Study-next strip**: `Continue Reading`, `Daily Set`, `Weak / Revision Queue`), and consolidated **5-tab `You` hub** (`Saved Study`, `Offline Packs` with selective per-*sthana* cache/remove and exact MB from `manifest.json`, `Defaults`, `Research` with cross-Samhita search + research collections, and `Backup & Data`).
  - **Compact Reader + persistent IAST toggle + desktop split-pane:** Devanagari-only by default with persistent `IAST: On/Off` toolbar/sticky toggle; always-visible **Translation** (`29` retained `major_drift` Charaka EN drafts hidden pending recheck without deleting JSON), **Tika**, and **Linked questions** buttons opening a side-by-side pane on desktop (`>= 1024px`); source/edition/provenance lives behind the verse **⋯** sheet.
- **Zero accounts · Zero ads · Zero trackers:** All study data lives exclusively in IndexedDB (`ayurveda_db` v3, 11 stores) with LWW timestamp merge on **all 11 stores** and portable `v1`/`v2`/`v3` JSON export/import backup.

## Repository Structure

```text
ayurveda/
├── index.html                           # iOS-hardened PWA shell (3-tab nav, local fonts, safe-area)
├── manifest.webmanifest                 # Standalone manifest (relative ./ paths for GitHub Pages)
├── sw.js                                # Versioned Service Worker (APP_VERSION 3.50.40, separate corpus/commentary/qbank ?sha= caches)
├── offline.html                         # Editorial offline fallback page (AA contrast)
├── assets/
│   ├── css/{fonts,tokens,app,reading,practice}.css
│   ├── fonts/                           # Bundled Lora, JetBrains Mono & Noto Devanagari WOFF2 + OFL licenses
│   ├── js/{app,corpus,db,search,ui-icons,sw-register,exam-engine,qbank,practice-ui,research}.js
│   └── icons/                           # Opaque iOS apple-touch-icon, PWA 192/512/maskable
├── data/
│   ├── manifest.json                    # 1,401 chapters, 500 commentary shards, provenance, SHA-256
│   ├── commentary/                      # Separate tika layer (500 files, 15,459 draft records, CC0 1.0 + CC BY-SA 3.0/4.0 + Public Domain)
│   ├── qbank/                           # Q-Bank manifest, heat-map.json & 139 sharded JSONs (13,579 Qs)
│   ├── schema/                          # JSON Schemas (manifest, chapter, commentary, backup, qbank, qbank-manifest)
│   ├── templates/                       # PYQ / tika JSON & CSV authoring templates
│   └── samhita/<grantha>/<sthana>/chapter-XX.json
├── scripts/
│   ├── validate-corpus.mjs              # Strict schema, ID uniqueness, source allowlist, SHA-256 & --strict-verified gate
│   ├── update-manifest.mjs              # Rebuilds corpus, commentary & Q-Bank manifest indexes + checksums
│   ├── import-chapter.mjs               # CLI importer (JSON/CSV/TSV → canonical chapter JSON)
│   ├── import-samhita.mjs               # Reusable staging-to-corpus CLI validation gate
│   ├── import-qbank.mjs                 # Q-Bank CSV/JSON importer & validator
│   ├── link-pyq-verses.py               # PYQ → canonical shloka_refs linker + heat map generator
│   ├── stage-to-draft.mjs               # Staging-only normalization pipeline (forces draft)
│   └── generate-icons.py                # Promo artwork renderer (app icons are static files)
├── docs/
│   ├── LICENSING.md                     # Split licensing matrix, RRS/DCS flags & PYQ owner decision
│   ├── android-corpus-contract.md       # Kotlin Room/SQLite mapping, PYQ v2 & v3.50.9 parity notes
│   ├── charaka-translation-drift-report.md # Exact d447494 vs SARIT drift report (76 major_drift, 587 minor)
│   ├── pyq-verse-linking.md             # PYQ-to-shloka linking notes & heat-map contract
│   ├── edition-verification-checklist.md# Manual philological + iOS Safari cache checklist
│   ├── corpus-authoring-guide.md        # Drop-in guide for adding curated chapters
│   └── reports/                         # Archived CORPUS-BATCH-*.md ingestion reports (121 files)
├── tests/
│   ├── run-tests.mjs                    # Offline unit & regression test suite (73 passed)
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
