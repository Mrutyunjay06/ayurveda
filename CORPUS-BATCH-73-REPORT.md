# Corpus Batch 73 — Ashtanga Hridaya Uttarasthana 17–24

Date: 2026-12-25. Local only, **not pushed** (held for mega-landing).
Brihat Trayi only. Charaka files untouched; `manifest:update` re-run at
end. Pipeline: `docs/tei-import-pipeline.md` (batch 58), following
batch 72 (Uttarasthana 9–16). Manifest sthana id `uttarasthana`, code
`UT` (IDs `AH.UT.<ch>.<verse>`); SARIT Part 6 = Uttarasthana,
40 chapters.

## Sources actually retrieved

1. **Primary: SARIT TEI** `astangahrdayasamhita.xml` from
   github.com/sarit/SARIT-corpus (Das & Emmerick e-text 1997 / print
   1998, TEI by Mahoney/SARIT, **CC BY-SA 3.0**), retrieved 2026-12-25
   (identical copy to batches 66–72). Part 6 = Uttarasthana,
   `lg[@type=stanza]/l` half-verse markup, labels `Ah.6.<ch>.NNNa/c`,
   printed verse numbers, compound hyphens, variant notes.
2. **Cross-check: Sushruta Project eTexts**
   `sushrutaproject.github.io/eTexts/eHrdaya/assets/tei/astangahrdaya-mula.xml`
   (**CC0**, vedotpatti.in/NIIMH-derived, Kunte et al. 1939),
   retrieved 2026-12-25 (identical copy to batches 66–72) — chapter
   titles/main sequence only (known flaw: commentary phrases
   interleaved and dashed redactions in mula file; see pipeline doc).

Converter is the batch-70-verified converter. No stray Latin/digits in
generated Devanagari for UT.17–24.

## Chapters delivered (complete drafts, new files)

| Ch | Title | Records | Main sequence | SARIT extra/half |
|---|---|---|---|---|
| UT.17 | Karnarogavijnaniyadhyaya | 26 | 1..26 | — |
| UT.18 | Karnarogapratisedhadhyaya | 66 | 1..66 | — |
| UT.19 | Nasarogavijnaniyadhyaya | 27 | 1..27 | — |
| UT.20 | Nasarogapratisedhadhyaya | 27 | 1..25 | 5-1+1, 5-1+2ab |
| UT.21 | Mukharogavijnaniyadhyaya | 69 | 1..69 (53 as 53ef, 3 lines) | — |
| UT.22 | Mukharogapratisedhadhyaya | 113 | 1..111 (81 as 81ef, 3 lines) | 21+1, 21+2 |
| UT.23 | Shirorogavijnaniyadhyaya | 32 | 1..32 | — |
| UT.24 | Shirorogapratisedhadhyaya | 63 | 1..59 | 18-1+1ab, 44-1and1, 45+1, 59+1 |

Total **423 records (415 main-sequence + 8 extra/half)**. Main
sequence gapless 1..N in every chapter. Extra/half verses retained in
sequence, `verse_number` verbatim, ID suffix `+`→`plus`, parentheses
dropped, `ū̆`→`u` (e.g. `AH.UT.20.5-1plus1`, `AH.UT.20.5-1plus2ab`,
`AH.UT.22.21plus1`, `AH.UT.24.18-1plus1ab`, `AH.UT.24.44-1and1`,
`AH.UT.24.59plus1`), each flagged in `notes` pending NSP 1939 print
confirmation — not renumbered into the canonical sequence.

Devanagari by deterministic IAST transliteration (hyphens joined,
avagraha joined), `pada_breaks` = TEI half-verse lines,
transliteration keeps SARIT hyphens, variant notes preserved in
per-verse `notes` (196 variant notes across UT.17–24:
11/31/15/10/32/51/12/34 per chapter), meter generic `Padya` (not
individually scanned), `verification_status: draft` throughout,
provenance + licensing flag in every file. No translation copied or
added.

## Ashtanga Hridaya progress

Sutrasthana 30/30 (1,691 records) + Sharirasthana 6/6 (570) +
Nidanasthana 16/16 (796) + Chikitsasthana 22/22 (2,048) +
Kalpasiddhisthana 6/6 (314) + Uttarasthana 24/40 (1,246) =
**104/120 chapters, 6,665 records**, all draft pending NSP 1939 print
verification. Remaining: Uttarasthana 16 chapters (25–40).

## Flagged

- Gadya opening/closing formulae and colophons are absent from
  SARIT stanza markup — not supplied from memory (same as batches
  58–72).
- **Title divergences (title follows eTexts/received, noted in
  `summary_note`):** UT.19 SARIT head `nāsārogavijñānādhyāyaḥ` vs
  eTexts `nāsārogavijñānīyādhyāyaḥ`; UT.21 SARIT head
  `mukharogavijñānādhyāyaḥ` vs eTexts `mukharogavijñānīyādhyāyaḥ`;
  UT.23 SARIT head `śirorogavijñānādhyāyaḥ` vs eTexts
  `śirorogavijñānīyādhyāyaḥ`. UT.17 heads agree
  (`karṇarogavijñānīya`).
- **Main-sequence suffix verses retained verbatim and flagged:**
  UT.21.53ef (3 TEI lines, labels 053a/c/e — gala-arbuda/gala-ganda
  verses) and UT.22.81ef (3 TEI lines, labels 081a/c/e — khadiradi
  formulation). Pada_breaks are the TEI lines; confirm line division
  against NSP 1939 print.
- Extra/half verses (UT.20's 5-1+1/5-1+2ab pair, the latter 1 TEI
  line; UT.22's 21+1/21+2; UT.24's 18-1+1ab (1 line), 44-1and1,
  45+1 and closing 59+1) retained verbatim and flagged — confirm
  against NSP 1939 print whether any belong in the main text.
  Note UT.24.44-1and1 is printed without `+` in SARIT; treated as
  extra (it sits between 44 and 45, outside the 1..59 main
  sequence) and flagged as such.
- Word spacing as sourced, print may join — flagged in pipeline
  doc, not emended.

## Validation

- QA: lg units = records per chapter; main 1..N gapless; no
  Latin/digits in Devanagari; no duplicate IDs (423 new unique;
  ID pattern `AH.UT.<ch>.[A-Za-z0-9-]+`); pada_breaks = Devanagari
  lines = transliteration lines; first/last/extra verses
  spot-checked against TEI raw (UT.17.1, UT.17.26, UT.20.5-1+2ab,
  UT.21.53ef, UT.22.81ef, UT.24.44-1and1, UT.24.59+1).
- `npm run manifest:update` → 227 chapter files, **16,211 shlokas**
  indexed (15,788 + 423).
- `npm run validate` → **PASS** (all draft, Q-Bank 21).
- `node tests/run-tests.mjs` → **28 passed**.

## Files for landing

`data/samhita/ashtanga-hridaya/uttarasthana/chapter-17..24.json`,
`data/manifest.json`, `data/qbank/manifest.json`, this report.
Next: AH Uttarasthana 25–…, same pipeline.
