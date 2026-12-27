# Corpus Batch 32 Report — Charaka Indriyasthana Ch. 7–8

Date: 2026-12-25. Status: complete drafts, held locally for Indriyasthana mega-batch landing (not pushed).

## Chapters added
- `data/samhita/charaka/indriyasthana/chapter-07.json` — Pannarupiyamindriyadhyaya, **32/32** (Gadya vv.1–2, Padya vv.3–32), IDs CS.IN.7.x
- `data/samhita/charaka/indriyasthana/chapter-08.json` — Avakshirasiyamindriyadhyaya, **27/27** (Gadya vv.1–2, Padya vv.3–27), IDs CS.IN.8.x

Manifest: indriyasthana (code IN, 12 chapters) now 8/12. Corpus **3,146 → 3,205 shlokas**, 67 chapter files. Charaka 62/120 chapters.

## Provenance
- Mula only from caraka.net API `/api/v1/chapter/5/7` (15 grouped entries) and `/5/8` (9 grouped), live HTTP 200, 2026-12-25. Translations/commentary not copied.
- Counts 32/27 per SARIT TEI NSP 1941 via nighantu.ageayurveda.com (live, "runs to 32/27 verses").
- CSO cross-check **live direct retrieval for both** (Pannarupiyam Indriyam Adhyaya and Avakshiraseeyam Indriyam Adhyaya, HTTP 200) — verse markers 1–32 and 1–27 confirm numbering; no mula copied from CSO.
- Licensing flag in both files (CSO CC BY-NC-SA vs repo CC-BY-SA-4.0; SARIT CC BY-SA 3.0; re-verify NSP/SARIT before verified/public).
- No truncated verses; no SARIT supply needed.

## Boundary decisions
- Ch.7: grouped entries 5-6, 10-13, 14-15, 16-17, 18-20, 21-26, 27-31 split at `//` boundaries → 32 verses.
- Ch.8: grouped entries 4-7, 8-9, 10-12, 13-20, 21-26 split at `//` boundaries → 27 verses.
- Rubrics (`tatra ślokaḥ` IN.7.32, IN.8.27) retained in Devanagari with ` --- `, stripped from IAST, uncounted.
- Colophons present in both caraka.net API entries; excluded from count, quoted in final-verse notes.
- Fidelity: Devanagari word multiset source = output both chapters (312 / 256 words, zero diff).

## Flagged readings (source retained, none emended)
- IN.7: 11 verses noted. E.g. v.5 `bhinnāākulā`/`vāapyadhikāapi`, v.7 `svasthoapi`, v.10 `svādīnāṃ` (expected khādīnāṃ) + `nilā`, v.13 `vimāśāyā` (expected vināśāya), v.14 `pāṇḍurāasitā`, v.18 `kāmalāakṣṇo-`, v.19 `vikatthanaḥ`, v.20 `soardhamāsaṃ`, v.27 `ūrdhvāgne nayane`, v.30 `utsiktaṃ`, v.32 `ariṣṭāakhya-`.
- IN.8: 10 verses noted. E.g. v.1 `athātoavākśirasīyam-` + API name/colophon spelling `avākṇirasīya-` (ṇ for ś, title normalized), v.9 `dṛśyanteabhyakta-`, v.12 `śabdaśravāvoṣṭhau`, v.14 `śuṣkāathavā`, v.16 `atidītalam` (expected atiśītalam), v.17 `yoapāsyati`, v.18 `dantaiśchindannakhāgrāṇi nakhaicchindañchiroruhān`, v.19 `asāmnā`, v.26 `muñcayitvā`/`lalāṭasrupratasvedo`, v.27 Devanagari replacement characters in किञ्चन (IAST intact).
- Generic Padya meter (unscanned), as in earlier batches.

## Validation
- `npm run manifest:update` → 67 chapter files, 3,205 shlokas indexed; indriyasthana 8/12.
- `npm run validate` → **PASS: Corpus valid (67 chapters, 3205 shlokas: 0 verified, 3205 draft) · Q-Bank valid (3 shards, 21 questions).**
- `node tests/run-tests.mjs` → **28 passed.**

## Gaps / next
- Draft only, no NSP print verification, generic meters, no translation.
- Held locally for Indriyasthana mega-batch landing (parent pushes + merges; suggest APP_VERSION bump then). Files: chapter-07.json, chapter-08.json, data/manifest.json, data/qbank/manifest.json, this report.
- Next: IN.9 Yasyashyavanimitta + IN.10 Sadyomarana, accumulating to Indriyasthana 12/12.
