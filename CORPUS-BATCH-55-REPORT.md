# Corpus Batch 55 Report — Charaka Siddhisthana Ch. 1–4 (Kalpana, Panchakarmiya, Basti Sutriya, Sneha Vyapat Siddhi)

Date: 2026-12-25. Status: complete drafts, held locally (not pushed). Brihat Trayi only tonight per owner.

## Chapters added
- `data/samhita/charaka/siddhisthana/chapter-01.json` — Kalpanasiddhyadhyaya, **61/61** (Gadya vv.1–2; Padya vv.3–61), IDs `CS.SI.1.<verse>`.
- `data/samhita/charaka/siddhisthana/chapter-02.json` — Panchakarmiyasiddhyadhyaya, **28/28** (Gadya vv.1–2, 8–23; Padya vv.3–7, 24–28), IDs `CS.SI.2.<verse>`.
- `data/samhita/charaka/siddhisthana/chapter-03.json` — Bastisutriyasiddhyadhyaya, **71/71** (Gadya vv.1–2; Padya vv.3–71), IDs `CS.SI.3.<verse>`.
- `data/samhita/charaka/siddhisthana/chapter-04.json` — Snehavyapatsiddhyadhyaya, **56/56** (Gadya vv.1–2; Padya vv.3–56), IDs `CS.SI.4.<verse>`.

Manifest: siddhisthana (code **SI**, order 8, 12 chapters) now **4/12**. Corpus **8,851 → 9,067 shlokas** (+216), 117 chapter files. Charaka 112/120 chapters (Siddhisthana 5–12 remains).

## Method (SARIT-boundary alignment, as batches 36–54)
Mula from caraka.net API `/api/v1/chapter/8/1` (45 grouped entries), `/8/2` (19), `/8/3` (25), `/8/4` (22), retrieved live 2026-12-25 (HTTP 200); verse boundaries/numbering cross-checked against SARIT TEI NSP 1941 per-verse records via vedicsamhita.in `/ayurveda/caraka/8/1` (61 records), `/8/2` (28), `/8/3` (71), `/8/4` (56), retrieved live 2026-12-25. Normalized token streams (avagraha expanded to *a*/अ, punctuation stripped) are identical between the two sources for SI.1, SI.3 and SI.4 in both Devanagari and IAST; caraka.net tokens assigned to SARIT verse boundaries by normalized character offset, pada breaks at danda positions. Translations/commentary not copied.

## Numbering / boundary decisions
- SARIT/NSP numbering adopted: SI.1 **61**, SI.2 **28**, SI.3 **71**, SI.4 **56** verses.
- **SI.1 numbering shift:** caraka.net labels run to 60, SARIT records 61. From v.59 the SARIT boundaries fall half a verse later than caraka.net entry boundaries: SI.1.59 = second half of caraka.net entry 57-58 + first half of entry 59; SI.1.60 = second half of entry 59 (*mithyopacārācca...*) + rubric + first half of entry 60 (*praśnānimān...*); SI.1.61 = final half-verse alone (single pada line, single closing danda as sourced). Noted on vv.59–61. No text absent; no SARIT supply needed for SI.1.
- **SI.2 SARIT supply (3 verses):** caraka.net entries 8, 14 and 17 are truncated mid-compound. Continuations supplied from SARIT TEI NSP 1941 and flagged per-verse with the supplied IAST suffix: v.8 `koṣṭhaduśchardanordhvaraktapittaprasaktacchardirūrdhvavātāsthāpitānuvāsitahṛdrogodāvartamūtrāghātaplīhagulmodarāṣṭhīlāsvaropaghātatimiraśiraḥśaṅkhakarṇākṣiśūlārtāḥ//`, v.14 `rasaktacchardiniṣṭhīvikāśvāsakāsahikkābaddhacchidrodakodarādhmānālasakavisūcikāmaprajātāmātisāramadhumehakuṣṭhārtāḥ//` (caraka.net already carries the initial *p* of *prasakta*), v.17 `yandagurukoṣṭhaślīpadagalagaṇḍāpacikrimikoṣṭhinaḥ//`. Devanagari supplied likewise. Apart from these three continuations the normalized streams are identical; no other verse absent from caraka.net.
- SI.3 and SI.4: caraka.net labels agree with SARIT counts; no SARIT supply needed.
- Rubrics retained in Devanagari with ` --- `, stripped from transliteration, uncounted: *tatra ślokaḥ* SI.1.60 (mid-verse), *tatra ślokāḥ* SI.2.24, *tatra ślokau* SI.4.55 (summary verses classed Padya).
- Noted verses: SI.1 20, SI.2 9, SI.3 24, SI.4 11 — SARIT-divergence notes (caraka.net retained, none emended; avagraha-spacing, e.g. SI.1.7 `snehoanilaṃ` vs SARIT `sneho 'nilaṃ`, SI.3.31 `kapheaṣṭabhāgaḥ` vs SARIT `kaphe 'ṣṭabhāgaḥ`, SI.4.56 `yearhāstryāhācca` vs SARIT `ye 'rhāstryāhācca`) plus rubric/boundary/supply notes. SARIT `++` marker divergences: SI.1.49 `vāāhuścaturoatha` vs SARIT `vā++āhuścaturo 'tha`, SI.2.12 `sahasāānāhaṃ` vs SARIT `sahasā++ānāhaṃ`, SI.3.60 `bastestathāāṭopamadhāpi` vs SARIT `bastestathā++āṭopamadhāpi`, SI.4.41 `vāāvṛto` vs SARIT `vā++āvṛto`; retained as sourced and noted.
- Readings shared by both sources retained unemended, e.g. SI.1.33 `bstiriṣṭaḥ`, SI.1.34 `nṛhṇanti`, SI.3.11 `retreṣu`, SI.3.12 `bsteralābhe`, SI.4.9 `jībantīṃ`, SI.2.9 duplicated `karmabhārādhvahatopavāsamaithunādhyayanavyā-` sequence.
- Meter Gadya for prose records (SI.1 vv.1–2; SI.2 vv.1–2, 8–23; SI.3 vv.1–2; SI.4 vv.1–2), generic Padya otherwise (not individually scanned).
- Fidelity: output Devanagari token counts = caraka.net token counts (SI.1 692, SI.2 480 incl. supplied continuations within existing tokens, SI.3 683, SI.4 401); output IAST = same minus 2 stripped rubric tokens where a rubric occurs (SI.1 690, SI.2 478, SI.3 683, SI.4 399). No caraka.net token dropped or added otherwise.
- CSO cross-check not performed this batch (SARIT used as boundary source); live re-check queued, stated in files.
- Licensing flag in all four files (CSO CC BY-NC-SA vs repo CC-BY-SA-4.0; SARIT CC BY-SA 3.0; re-verify NSP/SARIT before verified/public).

## Validation
- `npm run manifest:update` (re-run at end) → 117 chapter files, 9,067 shlokas indexed; siddhisthana 4/12.
- `npm run validate` → **PASS: Corpus valid (117 chapters, 9067 shlokas: 0 verified, 9067 draft) · Q-Bank valid (3 shards, 21 questions).**
- `node tests/run-tests.mjs` → **28 passed.**

## Gaps / next
- Draft only, no NSP print verification, generic Padya meters, no translation in these chapters. SI.1.59–61 numbering shift, SI.2.8/14/17 SARIT-supplied continuations, `++` readings, and divergence-noted verses to spot-check against NSP print at verification pass.
- Held locally, not pushed. Files: siddhisthana chapter-01/02/03/04.json, data/manifest.json, data/qbank/manifest.json, this report.
- Next: Siddhisthana 5–12 closes Charaka Samhita 120/120.
