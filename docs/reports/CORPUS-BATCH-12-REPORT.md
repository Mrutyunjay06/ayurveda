# Corpus Batch 12 Report — Charaka Sutrasthana Ch.22–23

Date: 25 Dec 2026. Branch for parent push: `data/corpus-batch-12` (not pushed by this agent; parent pushes and merges per user's standing authorization).

## Chapters added, both complete drafts
- `data/samhita/charaka/sutrasthana/chapter-22.json` — Langhanabrimhaniyadhyaya, **44/44**, `is_sample_subset: false`, draft throughout. Gadya prose vv.1–2; Padya vv.3–44 (generic meter, not scanned; v.5 half-verse, v.12 three pada lines in caraka.net grouping). Shadupakrama chapter of Yojana Chatushka.
- `data/samhita/charaka/sutrasthana/chapter-23.json` — Santarpaniyadhyaya, **40/40**, `is_sample_subset: false`, draft throughout. Gadya prose vv.1–2; Padya vv.3–40 (generic meter).

Devanagari + IAST + line-level pada_breaks, schema/key order matching chapter-21.json. Charaka Sutrasthana Ch.1–23 now complete as drafts. Corpus **1,153 → 1,237 shlokas** (+84), 28 chapter files.

## Provenance
- Mula: caraka.net API `https://www.caraka.net/api/v1/chapter/1/22` and `/1/23` (retrieved 25 Dec 2026). Grouped runs split by pada-line pairs into individual verses (exceptions: 22.5 half-verse, 22.12 three lines). Translations/commentary not copied.
- CSO retry: Charaka Samhita Online **retrieved live this batch** (HTTP 200, Langhanabrimhaniya and Santarpaniya pages, 25 Dec 2026) — first confirmed-live CSO cross-check since batch 7. Used as mula cross-check only.
- Verse counts 44 / 40 per SARIT TEI e-text of NSP 1941 via nighantu.ageayurveda.com (`/text/charaka-samhita/sutrasthana/22/` and `/23/`), agreeing with caraka.net numbering.
- Licensing flag in both files: mula public domain; CSO CC BY-NC-SA vs repo CC-BY-SA-4.0; re-verify vs NSP 1941 print / SARIT (CC BY-SA 3.0) before verified/public release.

## Boundary decisions
- Rubrics excluded/stripped, noted per-verse: `bhavanti cātra` (22.43), `tatra ślokāḥ` (22.44), `tatra ślokaḥ` (23.40). Colophons excluded, noted.
- Ch.22 vv.12–15 boundary variance: caraka.net groups the guna lists with v.12 as three lines (stambhana definition + opening langhana guna), shifting subsequent boundaries; CSO groups more conventionally (langhana guna vv.12–13, brimhana vv.13–14, rukshana vv.14–15, snehana v.15). Caraka.net/SARIT numbering retained, flagged in vv.12–15 notes — owner may prefer CSO grouping on print verification.

## Flagged readings (per-verse notes; caraka.net retained as sourced)
- Ch.22: v.5 half-verse; v.7 exclamation mark retained; vv.12–15 boundary variance (above); v.25 `adigdha-`; v.29 `khalipinyaka-` vs CSO khali-pinyaka-; v.34 CSO corrupt glyphs.
- Ch.23: v.1 title `saṃtarpaṇīya` vs CSO santarpaṇīya spelling. Otherwise clean against live CSO cross-check.

## Validation (repo scripts)
- `npm run manifest:update` → 28 chapter files, 1,237 shlokas indexed; qbank 3 shards, 21 questions.
- `npm run validate` → **PASS: Corpus valid (28 chapters, 1237 shlokas: 0 verified, 1237 draft) · Q-Bank valid (3 shards, 21 questions: 0 verified, 21 draft, 2 ai_assisted).**
- `node tests/run-tests.mjs` → **28 passed.**

## Gaps / next
- Draft only; no NSP 1941 print verification; meters generic; no translation/word-by-word. Owner spot-check recommended: Ch.22 vv.12–15 grouping decision.
- Next recommended: Ch.24 Vidhishonitiyadhyaya + Ch.25 Yajjahpurushiyadhyaya, continuing Sutrasthana to Ch.30.
- Files for parent to push: chapter-22.json, chapter-23.json, data/manifest.json, data/qbank/manifest.json, CORPUS-BATCH-12-REPORT.md.
