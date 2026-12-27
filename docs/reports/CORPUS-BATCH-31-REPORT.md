# Corpus Batch 31 Report — Charaka Indriyasthana Ch. 5–6

Date: 2026-12-25. Status: complete drafts, held locally for Indriyasthana mega-batch landing (not pushed).

## Chapters added
- `data/samhita/charaka/indriyasthana/chapter-05.json` — Purvarupiyamindriyadhyaya, **47/47** (Gadya vv.1–2, Padya vv.3–47), IDs CS.IN.5.x
- `data/samhita/charaka/indriyasthana/chapter-06.json` — Katamanishaririyamindriyadhyaya, **25/25** (Gadya vv.1–2, Padya vv.3–25), IDs CS.IN.6.x

Manifest: indriyasthana (code IN, 12 chapters) now 6/12. Corpus **3,074 → 3,146 shlokas**, 65 chapter files. Charaka 60/120 chapters.

## Provenance
- Mula only from caraka.net API `/api/v1/chapter/5/5` (16 grouped entries) and `/5/6` (12 grouped), live HTTP 200, 2026-12-25. Translations/commentary not copied.
- Counts 47/25 per SARIT TEI NSP 1941 via nighantu.ageayurveda.com (live, "runs to 47/25 verses").
- CSO cross-check **live direct retrieval for both** (Purvarupeeyam Indriyam Adhyaya and Katamanisharireeyam Indriyam Adhyaya, HTTP 200) — verse markers 1–47 and 1–25 confirm numbering; no mula copied from CSO.
- Licensing flag in both files (CSO CC BY-NC-SA vs repo CC-BY-SA-4.0; SARIT CC BY-SA 3.0; re-verify NSP/SARIT before verified/public).
- No truncated verses; no SARIT supply needed.

## Boundary decisions
- Ch.5: grouped entries 3-5, 6-9, 10-11, 12-13, 14-15, 16-17, 18-23, 24-25, 27-40, 41-42, 44-46 split at `//` boundaries → 47 verses.
- Ch.6: grouped entries 3-6, 11-14, 15-19, 21-24 split at `//` boundaries → 25 verses.
- Rubrics (`tatra ślokaḥ` IN.5.47, IN.6.25) retained in Devanagari with ` --- `, stripped from IAST, uncounted.
- No colophon in either caraka.net API entry; noted in final-verse notes, colophon excluded if present in print, to verify vs NSP 1941.
- Fidelity: Devanagari word multiset source = output both chapters (421 / 229 words, zero diff).

## Flagged readings (source retained, none emended)
- IN.5: 20 verses noted. E.g. v.6 `rohānanubadhvanti` (expected rogān anubadhnanti), v.14 `subhṛśaṃ`, v.16 `saṃsparṇaṃ`, v.21 `lokamataḥ`, v.28 `maiṇḍyamiyācca` (expected mauṇḍyam), v.38 `daraśanam`, v.41 `doṣauratibalaistribhiḥ`, v.47 Devanagari replacement characters in भिषक् (IAST intact), recurring no-avagraha joins (vakṣyāmoanyān, śoṣoantāya-, kharairvāapi, kāyealpamapi, gātreapi, soalpaphalo, etc.).
- IN.6: 7 verses noted. E.g. v.3 `mahāmune!` exclamation retained, v.5 `vaibhāṣamāṇasya`, v.7 `ātreyaśāsnama` without final danda, v.15 `dūrātaṃ`, v.19 `ḍambarī` + no-avagraha joins, v.20 `balahrāsoatimātrayā`.
- Generic Padya meter (unscanned), as in earlier batches.

## Validation
- `npm run manifest:update` → 65 chapter files, 3,146 shlokas indexed; indriyasthana 6/12.
- `npm run validate` → **PASS: Corpus valid (65 chapters, 3146 shlokas: 0 verified, 3146 draft) · Q-Bank valid (3 shards, 21 questions).**
- `node tests/run-tests.mjs` → **28 passed.**

## Gaps / next
- Draft only, no NSP print verification, generic meters, no translation.
- Held locally for Indriyasthana mega-batch landing (parent pushes + merges; suggest APP_VERSION bump then). Files: chapter-05.json, chapter-06.json, data/manifest.json, data/qbank/manifest.json, this report.
- Next: IN.7 Pannarupiya + IN.8 Avakshirasiya, accumulating to Indriyasthana 12/12.
