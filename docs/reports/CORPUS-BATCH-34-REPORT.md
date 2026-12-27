# Corpus Batch 34 Report — Charaka Indriyasthana Ch. 11–12 (Indriyasthana complete)

Date: 2026-12-25. Status: complete drafts, held locally for Indriyasthana mega-batch landing (not pushed).

## Chapters added
- `data/samhita/charaka/indriyasthana/chapter-11.json` — Anujyotiyamindriyadhyaya, **29/29** (Gadya vv.1–2, Padya vv.3–29), IDs CS.IN.11.x
- `data/samhita/charaka/indriyasthana/chapter-12.json` — Gomayachurniyamindriyadhyaya, **90/90** (Gadya vv.1–2, Padya vv.3–90), IDs CS.IN.12.x

Manifest: indriyasthana (code IN, 12 chapters) now **12/12**. Corpus **3,250 → 3,369 shlokas**, 71 chapter files. Charaka 66/120 chapters.

## Indriyasthana totals
Ch.1 Varnasvariya 26, Ch.2 Pushpitaka 23, Ch.3 Parimarshaniya 7, Ch.4 Indriyanika 27, Ch.5 Purvarupiya 47, Ch.6 Katamanishaririya 25, Ch.7 Pannarupiya 32, Ch.8 Avakshirasiya 27, Ch.9 Yasyashyavanimittiya 24, Ch.10 Sadyomaraniya 21, Ch.11 Anujyotiya 29, Ch.12 Gomayachurniya 90 — **378 verses total, 12/12**. Manifest: Sutra 30/30, Nidana 8/8, Vimana 8/8, Sharira 8/8, Indriya 12/12.

## Provenance
- Mula only from caraka.net API `/api/v1/chapter/5/11` (15 grouped entries → 28 verses) and `/5/12` (15 grouped → 90), live HTTP 200, 2026-12-25. Translations/commentary not copied.
- Counts 29/90 per SARIT TEI NSP 1941 via nighantu.ageayurveda.com (live, "29 verses" / "90 verses").
- **Deviation, flagged:** IN.11.29 summary verse sits in caraka.net API's colophons field (IAST only, rubric `tatra ślokaḥ---`). Devanagari supplied from SARIT TEI NSP 1941 via vedicsamhita.in `/ayurveda/caraka/5/11` (CC BY-SA 3.0, retrieved 2026-12-25), IAST agreeing with caraka.net; noted in verse + `source_edition`. Same treatment as VI.7.8 / SA.2.8.
- CSO cross-check via cached crawls (Anujyoti crawled 2026-12-07, Gomayachurniyam Indriyam Adhyaya crawled 2026-12-24; direct live fetch failed 2026-12-25) — verse markers 1–29 and 1–90 confirm numbering; no mula copied from CSO; live re-check queued.
- Licensing flag in both files (CSO CC BY-NC-SA vs repo CC-BY-SA-4.0; SARIT CC BY-SA 3.0; re-verify NSP/SARIT before verified/public).

## Boundary decisions
- Grouped entries split at `//` boundaries; segment counts match verse ranges exactly both chapters.
- Rubrics (`tatra ślokaḥ` IN.11.29, `bhavanti cātra` IN.12.40, `tatra ślokau` IN.12.89) retained in Devanagari with ` --- `, stripped from IAST, uncounted.
- IN.12.25 half-verse closure in source/CSO; IN.12.71 half-verse only (genitive catalogue vv.71–79 completed by `darśanam` v.77); IN.12.86 three pada lines — all retained as sourced/numbered, noted.
- Colophons excluded, quoted in final-verse notes, incl. sthana-closing `indriyasthānaṃ saṃpūrṇaṃ` (IN.12.90 note).
- Fidelity: Devanagari word multiset source = output both chapters (244 / 757 words, zero diff; IN.11 includes SARIT-supplied v.29).

## Flagged readings (source retained, none emended)
- IN.11: 5 verses noted. v.1/v.16/v.18/v.24 no-avagraha joins; v.24 `varṇasvarāvannibalaṃ` (expected -āvagnibalaṃ, CSO).
- IN.12: 30 verses noted. Mostly no-avagraha joins (vv.4, 5, 10, 15, 23–25, 31, 37, 38, 44, 51, 52, 55, 62, 63); v.10 `muktakeśo-` vs CSO `muktakeśe-`; v.11 `chindatyapi`; v.18 `dṛdṣṭvā` (expected dṛṣṭvā); v.42 `atyarthaṃ punareṛveyaṃ` corrupt; v.46 `nijñānam-` (expected vijñānam-); v.49 `bhīrāviśatyapi`, v.50 `hrīśriyau` uncertain; v.56 `niparyāsena` (expected viparyāsena); v.61 editorial `(ni)` retained; v.70 `aśastautpātika-` uncertain; v.73 `tasthā` (expected tathā).
- Generic Padya meter (unscanned), as in earlier batches.

## Validation
- `npm run manifest:update` → 71 chapter files, 3,369 shlokas indexed; indriyasthana 12/12.
- `npm run validate` → **PASS: Corpus valid (71 chapters, 3369 shlokas: 0 verified, 3369 draft) · Q-Bank valid (3 shards, 21 questions).**
- `node tests/run-tests.mjs` → **28 passed.**

## Gaps / next
- Draft only, no NSP print verification, generic meters, no translation.
- Held locally for Indriyasthana mega-batch landing (parent pushes + merges; suggest APP_VERSION bump then). Files: chapter-11.json, chapter-12.json, data/manifest.json, data/qbank/manifest.json, this report (plus batches 29–33 files for the sthana landing).
- Next sthana: Chikitsasthana (30 chapters).
