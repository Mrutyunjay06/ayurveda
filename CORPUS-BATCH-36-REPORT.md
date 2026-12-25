# Corpus Batch 36 Report — Charaka Chikitsasthana Ch. 2 (Vajikarana) + Ch. 3 (Jwara)

Date: 2026-12-25. Status: complete drafts, held locally for Chikitsasthana first-half landing (CH.1–15; not pushed).

## Chapters added
- `data/samhita/charaka/chikitsasthana/chapter-02.json` — Vajikaranadhyaya, **169/169** (13 Gadya, 156 Padya), IDs `CS.CI.2.<pada>-<verse>`, verse_number `<pada>.<verse>`. Pada sizes: 1 Samyoga Sharamuliya 53, 2 Asiktakshirika 32, 3 Mashaparnabhritiya 31, 4 Pumanjata Baladika 53.
- `data/samhita/charaka/chikitsasthana/chapter-03.json` — Jvarachikitsitadhyaya, **346/346** (8 Gadya, 338 Padya), IDs `CS.CI.3.<verse>`.

Manifest: chikitsasthana (code **CI**, 30 chapters) now **3/30**. Corpus **3,603 → 4,118 shlokas**, 74 chapter files. Charaka 69/120 chapters.

## Method (parent decision applied)
CH.2 caraka.net API `/api/v1/chapter/6/2` returns 60 grouped pada-numbered entries with **no verse delimiters**. Per parent decision: verse boundaries/numbering from SARIT TEI NSP 1941 per-verse records (vedicsamhita.in `/ayurveda/caraka/6/2`, 169 records, retrieved live 2026-12-25), mula from caraka.net, caraka.net token stream aligned to SARIT boundaries (sequence alignment per pada; alignment ratios 0.88–0.93). **Word-multiset fidelity exact: 1,576/1,576 Devanagari words, none added/dropped; no verse was empty, so no SARIT supply was needed.** 87 verses carry per-verse SARIT-divergence notes (caraka.net retained).

CH.3 included as reliably completable: caraka.net `/6/3` 118 grouped entries, SARIT 346 records (`/ayurveda/caraka/6/3`, live); same alignment (ratio 0.96), fidelity exact 2,936/2,936 words, no SARIT supply, 64 divergence-noted verses. Translations/commentary not copied in either chapter.

## Boundary / rubric decisions
- Pada headings retained in pada-opening verses as sourced (CH.2 vv.1.1/2.1/3.1/4.1, CH.3 v.1), divergence-noted vs SARIT.
- Rubrics (`tatra ślokaḥ/ślokau` etc.) retained in Devanagari with ` --- `, stripped from transliteration, uncounted.
- No pada/chapter colophons in caraka.net entries for CH.2/CH.3; none supplied.
- Meter from SARIT prose/verse class (generic Padya otherwise, not individually scanned); note CH.2 summary verses (e.g. 1.50, 1.52, 2.32, 3.31, 4.52) carry SARIT prose class.
- CSO cross-check not performed this batch (SARIT used as boundary source); live re-check queued, stated in files.
- Licensing flag in both files (CSO CC BY-NC-SA vs repo CC-BY-SA-4.0; SARIT CC BY-SA 3.0; re-verify NSP/SARIT before verified/public).

## Validation
- `npm run manifest:update` → 74 chapter files, 4,118 shlokas indexed; chikitsasthana 3/30.
- `npm run validate` → **PASS: Corpus valid (74 chapters, 4118 shlokas: 0 verified, 4118 draft) · Q-Bank valid (3 shards, 21 questions).**
- `node tests/run-tests.mjs` → **28 passed.**

## Gaps / next
- Draft only, no NSP print verification, generic Padya meters, no translation. Alignment-derived boundaries in CH.2 should be spot-checked against NSP print at verification pass, especially divergence-noted verses.
- Held locally for CH.1–15 landing. Files: chapter-02.json, chapter-03.json, data/manifest.json, data/qbank/manifest.json, this report.
- Next: CH.4 Raktapitta + CH.5 Gulma onwards.
