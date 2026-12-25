# Corpus Batch 7 Report — 25 Dec 2026

Branch: `data/corpus-batch-1` (PR #1; parent agent pushes — this batch not pushed by worker).

## What was completed
- **`data/samhita/charaka/sutrasthana/chapter-12.json`** — Vatakalakaliyadhyaya, **complete 17/17**, `is_sample_subset: false`, draft. 14 Gadya prose vv.1–14, 3 Padya vv.15–17 (generic meter, not scanned). Closes Nirdesha Chatushka (ch.9–12).
- **`data/samhita/charaka/sutrasthana/chapter-13.json`** — Snehadhyaya, **complete 100/100**, `is_sample_subset: false`, draft. 2 Gadya prose vv.1–2, 98 Padya vv.3–100 (generic meter; v.72 three-line, vv.10–11 long non-anustubh lines kept as sourced). Opens Kalpana Chatushka.

Charaka Sutrasthana Ch.1–13 now complete as drafts. Corpus: **626 → 743 shlokas**, 18 chapter files.

## Source provenance
- Ch.12: Charaka Samhita Online, Vatakalakaliya Adhyaya (https://www.carakasamhitaonline.com/index.php/Vatakalakaliya_Adhyaya, complete 1–17), IAST cross-check caraka.net/ch/1/12 (boundaries agree), verse count 17 per SARIT TEI NSP 1941 via nighantu.ageayurveda.com/text/charaka-samhita/sutrasthana/12/.
- Ch.13: Charaka Samhita Online, Sneha Adhyaya (https://www.carakasamhitaonline.com/index.php/Sneha_Adhyaya, complete 1–100), IAST cross-check caraka.net/ch/1/13 (boundaries agree; groups some runs as single records), verse count 100 per SARIT TEI NSP 1941 via nighantu.ageayurveda.com/text/charaka-samhita/sutrasthana/13/.
- Classical mula public domain; no modern translation/commentary copied. Licensing flag in both files: CSO CC BY-NC-SA vs repo CC-BY-SA-4.0 — re-verify against NSP 1941 print / SARIT (CC BY-SA) before verified status or public release. SARIT TEI not fetched directly; counts via nighantu pages citing it.

## Numbering / boundary decisions
- Ch.12: rubrics `bhavati cātra-` (v.15) and `tatra ślokau-` (vv.16–17) and colophon (incl. `iti nirdeśacatuṣkaḥ`) excluded from count, noted per-verse. Long prose v.8 single numbered unit as in both sources; caraka.net groups 16–17 as one record.
- Ch.13: parenthetical interpolated verses after v.12 (kaṭūṣṇaṃ tailamairaṇḍaṃ…) and after v.90 (śaukaro vā rasaḥ…), present in both sources and numbered "||1||", excluded from count and quoted in notes on vv.12/90 — status to confirm against NSP print. v.51 two CSO half-verses combined, matching caraka.net 1.13.51. `tatra ślokaḥ-` rubric and colophon excluded (noted v.100); footnote markers omitted (vv.74, 75, 99).

## Validation
- `npm run manifest:update` → `Updated data/manifest.json: 18 chapter files, 743 shlokas indexed.` (qbank manifest regenerated, 21 questions)
- `npm run validate` → `PASS: Corpus valid (18 chapters, 743 shlokas: 0 verified, 743 draft) · Q-Bank valid (3 shards, 21 questions: 0 verified, 21 draft, 2 ai_assisted).`
- Warnings expected: all draft pending manual edition verification.

## Uncertain readings flagged (per-verse notes in files)
- Ch.12 (12 verses noted): priority v.7 CSO `anavasthipratam-` retained but apparently corrupt vs caraka.net `anavasthitam-`; v.10 `sahasā` vs `asahasā` genuine variant. Other variants vv.3, 12, 13; caraka.net apparent typos noted vv.7–9, 11, 15; orthographic vv.5, 17. CSO retained throughout.
- Ch.13 (32 verses noted): genuine variants vs caraka.net vv.20, 33, 35, 74, 77, 82 (`snehanityā` vs `snehavityā`), 83 (`gavyājaurabhra-` vs `gavyājairabhra-`), 97. CSO corrupt-glyph restorations vv.25, 41, 50, 61. Retained as printed though suspect: v.65 `krūrakroṣṭha-` (expected krūrakoṣṭha-), v.28, v.8, v.90. Rest orthographic. CSO retained throughout.

## Known gaps
- Sushruta / Ashtanga Hridaya / Ashtanga Sangraha chapters still subsets; nothing verified anywhere; no translations/word-by-word; pada_breaks line-level; meters generic.
- Q-bank unchanged (21 questions).

## Recommended next batch
1. Charaka Sutrasthana Ch.14 Svedadhyaya + Ch.15 Upakalpaniyadhyaya (Kalpana Chatushka continues).
2. Or Ashtanga Hridaya Sutrasthana 3–4 for dinacharya/ritucharya PYQ density.
3. Owner spot-check flagged readings (esp. CS.SU.12.7, CS.SU.12.10, CS.SU.13.65, CS.SU.13.74, CS.SU.13.82–83, parenthetical verses after 13.12/13.90); decide licensing/verification path before public release.
