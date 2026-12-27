# Corpus Batch 37 Report — Charaka Chikitsasthana Ch. 4 (Raktapitta) + Ch. 5 (Gulma)

Date: 2026-12-25. Status: complete drafts, held locally for Chikitsasthana first-half landing (CH.1–15; not pushed).

## Chapters added
- `data/samhita/charaka/chikitsasthana/chapter-04.json` — Raktapittachikitsitadhyaya, **111/111** (3 Gadya, 108 Padya), IDs `CS.CI.4.<verse>`.
- `data/samhita/charaka/chikitsasthana/chapter-05.json` — Gulmachikitsitadhyaya, **189/189** (2 Gadya, 187 Padya), IDs `CS.CI.5.<verse>`.

Manifest: chikitsasthana (code **CI**, 30 chapters) now **5/30**. Corpus **4,118 → 4,418 shlokas**, 76 chapter files. Charaka 71/120 chapters.

## Method (SARIT-boundary alignment, as batch 36)
CH.4 caraka.net API `/api/v1/chapter/6/4` returns 34 grouped entries with **no verse delimiters** (note overlapping group labels 97–101 / 101–109); CH.5 `/6/5` returns 65 grouped entries with `//` delimiters. Both resolved by the batch-36 method for consistency: verse boundaries/numbering from SARIT TEI NSP 1941 per-verse records (vedicsamhita.in `/ayurveda/caraka/6/4` 111 records, `/6/5` 188 records, retrieved live 2026-12-25), mula from caraka.net, caraka.net Devanagari and IAST token streams sequence-aligned to SARIT boundaries (alignment ratios CH.4 0.95, CH.5 0.97). **Word-multiset fidelity exact: CH.4 1,039/1,039 and CH.5 1,639/1,639 Devanagari words, none added/dropped; no verse empty, no SARIT supply needed.** 41 (CH.4) and 30 (CH.5) verses carry per-verse SARIT-divergence notes (caraka.net retained). Translations/commentary not copied.

## Boundary / rubric decisions
- CH.5 SARIT final record 188 contains vv.188–189 joined (internal double danda, no closing danda); split at that danda to match caraka.net numbering (189 total), noted on both verses.
- Summary rubrics retained in Devanagari with ` --- `, stripped from transliteration, uncounted: CH.4 v.110 `tatra ślokau` (SARIT classes the verse prose; meter kept Gadya per SARIT), CH.5 v.183 `tatra ślokāḥ`.
- Pada breaks from SARIT mid-danda positions mapped onto caraka.net tokens; IAST pada slash likewise (vv.5.69/5.71 slash placed after first token, single-compound half-verses).
- No chapter colophons in caraka.net entries for CH.4/CH.5; none supplied.
- Meter from SARIT prose/verse class (generic Padya otherwise, not individually scanned).
- CSO cross-check not performed this batch (SARIT used as boundary source); live re-check queued, stated in files.
- Licensing flag in both files (CSO CC BY-NC-SA vs repo CC-BY-SA-4.0; SARIT CC BY-SA 3.0; re-verify NSP/SARIT before verified/public).

## Validation
- `npm run manifest:update` → 76 chapter files, 4,418 shlokas indexed; chikitsasthana 5/30.
- `npm run validate` → **PASS: Corpus valid (76 chapters, 4418 shlokas: 0 verified, 4418 draft) · Q-Bank valid (3 shards, 21 questions).**
- `node tests/run-tests.mjs` → **28 passed.**

## Gaps / next
- Draft only, no NSP print verification, generic Padya meters, no translation. Alignment-derived boundaries (esp. CH.4, no source delimiters) should be spot-checked against NSP print at verification pass, especially divergence-noted verses.
- Held locally for CH.1–15 landing. Files: chapter-04.json, chapter-05.json, data/manifest.json, data/qbank/manifest.json, this report.
- Next: CH.6 Prameha + CH.7 Kushtha onwards.
