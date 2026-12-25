# Ayurveda — Brihat Trayi PWA

A zero-login, ad-free, offline-capable Progressive Web App designed for **iOS Safari Add-to-Home-Screen** and **GitHub Pages**, backed by a shared, repo-first chapterwise Sanskrit corpus ready for a parallel **Android (Kotlin + Jetpack Compose + Room)** app.

## Core Philosophy ("Original Text First")
- **Brihat Trayi v1**: **Charaka Samhita** (`CS`), **Sushruta Samhita** (`SS`), and **Ashtanga Hridaya** (`AH`), plus **Ashtanga Sangraha** (`AS`) wired as a clearly labeled optional **Phase 2** tab.
- **No live full-chapter translation in v1**: Focuses on canonical Devanagari text, optional IAST transliteration, *pāda* break toggle, and calm study ergonomics. Every verse includes a future-ready **Translate Shloka (Phase 2)** panel that displays cached entries if present or a local bring-your-own-cache slot.
- **Zero accounts · Zero ads · Zero trackers**: Bookmarks, study notes, recents, progress, and local translation caches live exclusively in IndexedDB with portable JSON export/import backup.

## Repository Structure

```text
ayurveda/
├── index.html                           # iOS-hardened PWA shell (safe-area, Lora, Devanagari, JetBrains Mono)
├── manifest.webmanifest                 # Standalone manifest (relative paths for GitHub Pages)
├── sw.js                                # Versioned Service Worker + offline chapter cache
├── offline.html                         # Editorial offline fallback page
├── assets/
│   ├── css/{tokens,app,reading}.css     # 3-color palette (#FAF8F5 / #121212 / #E86A33)
│   ├── js/{app,corpus,db,search,...}.js # Zero-dependency ES modules
│   └── icons/                           # Opaque iOS apple-touch-icon, PWA 192/512/maskable
├── data/
│   ├── manifest.json                    # Top-level manifest + edition provenance + SHA-256 checksums
│   ├── schema/                          # JSON Schemas (manifest, chapter, backup)
│   └── samhita/<grantha>/<sthana>/chapter-XX.json
├── scripts/
│   ├── validate-corpus.mjs              # Strict schema, ID uniqueness, and SHA-256 validator
│   ├── update-manifest.mjs              # Rebuilds manifest chapter index & checksums
│   ├── import-chapter.mjs               # CLI importer (JSON/CSV/TSV → canonical chapter JSON)
│   └── generate-icons.py                # Zero-dependency anti-aliased PNG icon generator
├── docs/
│   ├── android-corpus-contract.md       # Exact Kotlin Room/SQLite mapping & Gradle asset sync
│   ├── edition-verification-checklist.md# Manual philological + iOS Safari cache checklist
│   └── corpus-authoring-guide.md        # Drop-in guide for adding curated chapters
├── tests/run-tests.mjs                  # Automated verification suite
└── .github/workflows/
    ├── validate-corpus.yml              # PR validation & tests
    └── deploy-pages.yml                 # GitHub Pages deployment
```

## Local Development & Verification

```bash
# 1. Validate corpus JSONs & SHA-256 checksums
npm run validate

# 2. Run automated tests
npm test

# 3. Serve locally (ES modules + Service Worker require HTTP)
npm run serve
# Open http://localhost:8080
```

## Deploying to GitHub Pages

1. Push this directory to a GitHub repository with default branch `main`.
2. In repository **Settings → Pages**, set **Source** to **GitHub Actions**.
3. Every push to `main` runs `.github/workflows/deploy-pages.yml`: validates the corpus, executes tests, and publishes only static PWA assets + `/data/` to Pages (using relative `./` paths so project subpaths work out of the box).

## Adding Curated Chapters

See [`docs/corpus-authoring-guide.md`](docs/corpus-authoring-guide.md). Drop in `chapter-XX.json` (or convert CSV/TSV with `scripts/import-chapter.mjs`), run `npm run manifest:update && npm run validate`, and commit. No UI changes required.

## Parallel Android App

See [`docs/android-corpus-contract.md`](docs/android-corpus-contract.md) for exact Room `@Entity` definitions, FTS4/NFC search guidance, Gradle asset syncing, and cross-platform JSON backup interoperability.

## Pre-Publish Checklist

See [`docs/edition-verification-checklist.md`](docs/edition-verification-checklist.md) for manual Sanskrit edition verification and physical iOS Safari offline testing.
