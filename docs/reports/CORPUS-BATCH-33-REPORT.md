# Corpus Batch 33 Report — Charaka Indriyasthana Ch. 9–10

Date: 2026-12-25. Status: complete drafts, held locally for Indriyasthana mega-batch landing (not pushed).

## Chapters added
- `data/samhita/charaka/indriyasthana/chapter-09.json` — Yasyashyavanimittiyamindriyadhyaya, **24/24** (Gadya vv.1–2, Padya vv.3–24), IDs CS.IN.9.x
- `data/samhita/charaka/indriyasthana/chapter-10.json` — Sadyomaraniyamindriyadhyaya, **21/21** (Gadya vv.1–2, Padya vv.3–21), IDs CS.IN.10.x

Manifest: indriyasthana (code IN, 12 chapters) now 10/12. Corpus **3,205 → 3,250 shlokas**, 69 chapter files. Charaka 64/120 chapters.

## Provenance
- Mula only from caraka.net API `/api/v1/chapter/5/9` (6 grouped entries) and `/5/10` (4 grouped), live HTTP 200, 2026-12-25. Translations/commentary not copied.
- Counts 24/21 per SARIT TEI NSP 1941 via nighantu.ageayurveda.com (live, "24 verses" / "21 verses").
- CSO cross-check **live direct retrieval for both** (Yasyashyavanimittiyam Indriyam Adhyaya and Sadyomaraneeyam Indriyam Adhyaya, HTTP 200) — verse markers 1–24 and 1–21 confirm numbering; no mula copied from CSO.
- Licensing flag in both files (CSO CC BY-NC-SA vs repo CC-BY-SA-4.0; SARIT CC BY-SA 3.0; re-verify NSP/SARIT before verified/public).
- No truncated verses; no SARIT supply needed.

## Boundary decisions
- Ch.9: grouped entries 3-13, 14-17, 18-22, 23-24 split at `//` boundaries → 24 verses.
- Ch.10: grouped entry 3-20 split at `//` boundaries → 21 verses (v.21 standalone).
- Rubrics (`tatra ślokau` IN.9.23, `tatra ślokaḥ` IN.10.21) retained in Devanagari with ` --- `, stripped from IAST, uncounted.
- Colophons present in both caraka.net API entries; excluded from count, quoted in final-verse notes.
- Fidelity: Devanagari word multiset source = output both chapters (218 / 209 words, zero diff).

## Flagged readings (source retained, none emended)
- IN.9: 5 verses noted. v.5 no-avagraha `soamlābhilāṣī`; v.14 `bhāpamāṇaṃ` (expected bhāṣamāṇaṃ); v.18 `niṣṭhyūtaṃ` vs v.19 `niṣṭyūte` spelling inconsistency; v.20 `śaṅgau` (expected śaṅkhau).
- IN.10: 5 verses noted. v.3 editorial parenthetical `(anunāsika)` retained verbatim in both scripts + `agniveśa!` exclamation; v.4 `tṛṣṇayāabhiparītasya`, v.8 `sahasāanilaḥ` no-avagraha joins; v.18 `pakvāśayamadhiṣṭhāyaṃ` (expected -adhiṣṭhāya); v.19 `siprāyante` reading uncertain.
- Generic Padya meter (unscanned), as in earlier batches.

## Validation
- `npm run manifest:update` → 69 chapter files, 3,250 shlokas indexed; indriyasthana 10/12.
- `npm run validate` → **PASS: Corpus valid (69 chapters, 3250 shlokas: 0 verified, 3250 draft) · Q-Bank valid (3 shards, 21 questions).**
- `node tests/run-tests.mjs` → **28 passed.**

## Gaps / next
- Draft only, no NSP print verification, generic meters, no translation.
- Held locally for Indriyasthana mega-batch landing (parent pushes + merges; suggest APP_VERSION bump then). Files: chapter-09.json, chapter-10.json, data/manifest.json, data/qbank/manifest.json, this report.
- Next: IN.11 Anujyotiya + IN.12 Gomayachurniya completes Indriyasthana 12/12 for single landing.
