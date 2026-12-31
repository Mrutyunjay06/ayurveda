# AGENTS.md — Repository Rules

Read this first before changing any file in `Mrutyunjay06/ayurveda`.

## Git & Releases
- Branch + PR only; never push directly to `main` and never merge without explicit user approval.
- `merged != live`: GitHub Pages deploys asynchronously after merge (verify live with cache-busting query params when requested).
- Do not inspect, rebase, merge, or alter unrelated remote `origin/feat/*` branches.

## Protected Paths (0 edits unless explicitly scoped)
- `data/samhita/`, `data/commentary/`, `data/qbank/*/*.json`, `data/dravya/`, `data/university-pyq/` (incl. 24 unreferenced JSONs), `scripts/pyq-verse-link-overrides.json`.

## Academic Integrity
- Keep `0` `"verified"` items across corpus, commentary, Q-Bank, and University PYQs (`draft` only).
- Reuse `pyq_occurrences` exclusively (never introduce duplicate `occurrences`).
- Never invent URLs, questions, readings, glosses, or answers; preserve printed typos verbatim and flag doubtful spans `uncertain`.

## Data Ingestion Rules
- **University PYQs:** Prompts only (no solved answers/keys/notes); honour `permitted_bundle` vs `indexed_only`; official university attribution + takedown-ready; flag third-party aggregators; zero PDFs/PNGs in Git (`/tmp/` only); conform to `data/schema/university-pyq.schema.json`; preserve existing `paper_id`/filename; OCR + vision-proof every scanned page; recompute manifest totals from actual files.
- **Commentary scans:** Direct scan → JSON via `scripts/build-commentary-json.mjs` (no TEI round-trip); keep PDFs/PNGs/proof HTML in `/tmp/` only; gated `--apply --confirm-live-write`; write only under `data/commentary/`.

## PWA / UI Invariants
- Zero external fonts, CDN assets, trackers, runtime network fetches, or native dialogs (`alert`/`confirm`/`prompt`).
- Exclude `/data/dravya/media/` from default `APP_SHELL_ASSETS` precache in `sw.js`.
- Keep `assets/js/university-pyq-view.js` fetch `concurrency = 16`.
- Keep the 4-tab Reader Context Drawer invariant: `['commentary', 'pyqs', 'gloss', 'recall']`.

## Version Parity, Verification & Token Budget
- When code/data changes, bump version across: `package.json`, `sw.js`, `assets/js/db.js`, `README.md`, `tests/run-tests.mjs`, `tests/browser-e2e.py` (`flag_href`).
- Standard verify: `node scripts/validate-university-pyq.mjs --check && node scripts/check-schema-parity.mjs && node scripts/check-doc-counts.mjs && npm run validate && npm test && python3 tests/browser-e2e.py`
- Low-token defaults: no screenshots/vision reads unless asked, no CI/Pages polling loops, chain shell checks with `&&`, reply in max 10 lines.
