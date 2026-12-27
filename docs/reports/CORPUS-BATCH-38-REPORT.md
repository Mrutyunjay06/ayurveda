# Corpus Batch 38 Report — Charaka Chikitsasthana Ch. 6 (Prameha) + Ch. 7 (Kushtha)

Date: 2026-12-25. Status: complete drafts, held locally for Chikitsasthana first-half landing (CH.1–15; not pushed).

## Chapters added
- `data/samhita/charaka/chikitsasthana/chapter-06.json` — Pramehachikitsitadhyaya, **61/61** (3 Gadya vv.1, 2, 59; 58 Padya), IDs `CS.CI.6.<verse>`.
- `data/samhita/charaka/chikitsasthana/chapter-07.json` — Kushthachikitsitadhyaya, **180/180** (4 Gadya vv.1, 2, 3, 178; 176 Padya), IDs `CS.CI.7.<verse>`.

Manifest: chikitsasthana (code **CI**, 30 chapters) now **7/30**. Corpus **4,418 → 4,659 shlokas**, 78 chapter files. Charaka 73/120 chapters.

## Method (SARIT-boundary alignment, as batches 36–37)
Mula from caraka.net API `/api/v1/chapter/6/6` (29 grouped entries, vv.1–60, `//` delimiters) and `/6/7` (48 grouped entries), retrieved live 2026-12-25; verse boundaries/numbering cross-checked against SARIT TEI NSP 1941 per-verse records (vedicsamhita.in `/ayurveda/caraka/6/6` 61 records, `/6/7` 180 records, retrieved live 2026-12-25), caraka.net Devanagari/IAST token streams aligned to SARIT boundaries. **Word-multiset fidelity exact: CH.6 682/682 and CH.7 1,551/1,551 Devanagari words (CH.7 deduplicated stream, colophon excluded), none added/dropped.** 14 (CH.6) and 24 (CH.7) verses carry per-verse SARIT-divergence notes (caraka.net retained). Translations/commentary not copied.

## Boundary / rubric decisions
- **⚠️ Deviation CH.6:** caraka.net chapter ends at v.60; SARIT/NSP v.61 (*vyāyāmavidhirvividhaḥ…*) absent from caraka.net, supplied from SARIT TEI NSP 1941 (Devanagari + IAST), flagged in verse notes + `source_edition`, same treatment as VI.7.8 / SA.2.8. Stray *dvividhaṃ* at caraka.net v.60 start (variant reading) retained as sourced, noted.
- **CH.7 source anomaly:** caraka.net entry 14–20 contains vv.14–180 plus colophon; all later grouped entries duplicate that text. Deduplicated stream used (entries 1–13 + entry 14–20 = 180 verses); duplicates discarded, noted in `source_edition`. Chapter colophon (*ityagniveśakṛte tantre… kuṣṭhacikitsitaṃ nāma saptamoadhyāyaḥ //7//*) excluded.
- *Iti* formula-name rubrics: CH.6 *iti madhvāsavaḥ* (rubric-only segment after v.44) and 15 CH.7 rubrics (vv.20, 26, 67, 75, 79, 96, 105, 107, 110, 116, 118, 121, 143, 150, 156; caraka.net prefixes them to the following verse) moved to previous verse end per SARIT boundaries, retained in parentheses, uncounted.
- Summary rubrics retained in Devanagari with ` --- `, stripped from transliteration, uncounted: CH.6 v.59 and CH.7 v.178 `tatra ślokāḥ` (SARIT classes both prose; meter kept Gadya per SARIT, as CH.4 v.110).
- Pada breaks from caraka.net mid-danda (`/`) positions; meter from SARIT prose/verse class (generic Padya otherwise, not individually scanned; CH.7 v.3 verse-like but SARIT prose, kept Gadya).
- CSO cross-check not performed this batch (SARIT used as boundary source); live re-check queued, stated in files.
- Licensing flag in both files (CSO CC BY-NC-SA vs repo CC-BY-SA-4.0; SARIT CC BY-SA 3.0; re-verify NSP/SARIT before verified/public).

## Validation
- `npm run manifest:update` → 78 chapter files, 4,659 shlokas indexed; chikitsasthana 7/30.
- `npm run validate` → **PASS: Corpus valid (78 chapters, 4659 shlokas: 0 verified, 4659 draft) · Q-Bank valid (3 shards, 21 questions).**
- `node tests/run-tests.mjs` → **28 passed.**

## Gaps / next
- Draft only, no NSP print verification, generic Padya meters, no translation. CH.6 v.61 SARIT supply and divergence-noted verses to spot-check against NSP print at verification pass.
- Held locally for CH.1–15 landing. Files: chapter-06.json, chapter-07.json, data/manifest.json, data/qbank/manifest.json, this report.
- Next: CH.8 Rajayakshma + CH.9 Unmada onwards.
