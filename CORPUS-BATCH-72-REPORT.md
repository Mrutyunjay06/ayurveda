# Corpus Batch 72 — Ashtanga Hridaya Uttarasthana 9–16

Date: 2026-12-25. Local only, **not pushed** (held for mega-landing).
Brihat Trayi only. Charaka files untouched; `manifest:update` re-run at
end. Pipeline: `docs/tei-import-pipeline.md` (batch 58), following
batch 71 (Uttarasthana 1–8). Manifest sthana id `uttarasthana`, code
`UT` (IDs `AH.UT.<ch>.<verse>`); SARIT Part 6 = Uttarasthana,
40 chapters.

## Sources actually retrieved

1. **Primary: SARIT TEI** `astangahrdayasamhita.xml` from
   github.com/sarit/SARIT-corpus (Das & Emmerick e-text 1997 / print
   1998, TEI by Mahoney/SARIT, **CC BY-SA 3.0**), retrieved 2026-12-25
   (identical copy to batches 66–71). Part 6 = Uttarasthana,
   `lg[@type=stanza]/l` half-verse markup, labels `Ah.6.<ch>.NNNa/c`,
   printed verse numbers, compound hyphens, variant notes.
2. **Cross-check: Sushruta Project eTexts**
   `sushrutaproject.github.io/eTexts/eHrdaya/assets/tei/astangahrdaya-mula.xml`
   (**CC0**, vedotpatti.in/NIIMH-derived, Kunte et al. 1939),
   retrieved 2026-12-25 (identical copy to batches 66–71) — chapter
   titles/main sequence only (known flaw: commentary phrases
   interleaved and dashed redactions in mula file; see pipeline doc).

Converter is the batch-70-verified converter. No stray Latin/digits in
generated Devanagari for UT.9–16.

## Chapters delivered (complete drafts, new files)

| Ch | Title | Records | Main sequence | SARIT extra/half |
|---|---|---|---|---|
| UT.9 | Vartmarogapratisedhadhyaya | 42 | 1..41 | 24-1+(1) |
| UT.10 | Sandhisitasitarogavijnaniyadhyaya | 32 | 1..31 | 31ū̆ab |
| UT.11 | Sandhisitasitarogapratisedhadhyaya | 59 | 1..58 | 57ū̆ab |
| UT.12 | Drishtirogavijnaniyadhyaya | 34 | 1..33 | 33ū̆ab |
| UT.13 | Timirapratisedhadhyaya | 110 | 1..100 (33 as 33f, 5 lines; 48 as 48ab, 1 line) | 25+(1), 25+(2), 33+1, 33+2, 38+1, 38+2, 38+3, 73+1, 73+2, 73+3 |
| UT.14 | Linganasapratisedhadhyaya | 32 | 1..32 | — |
| UT.15 | Sarvakshirogavijnaniyadhyaya | 24 | 1..24 | — |
| UT.16 | Sarvakshirogapratisedhadhyaya | 76 | 1..67 (5 as 5ef, 3 lines; 36 as 36ab, 58 as 58ab, 1 line each) | 3-1+1, 5-1(1)+1ab, 5-1(2)+1, 12+1, 33+1ab, 33ū̆ab, 37-1+1, 37-1+2, 55ū̆ab |

Total **409 records (386 main-sequence + 23 extra/half)**. Main
sequence gapless 1..N in every chapter. Extra/half verses retained in
sequence, `verse_number` verbatim, ID suffix `+`→`plus`, parentheses
dropped, `ū̆`→`u` (e.g. `AH.UT.9.24-1plus1`, `AH.UT.10.31uab`,
`AH.UT.13.25plus1`, `AH.UT.16.5-11plus1ab` for 5-1(1)+1ab,
`AH.UT.16.5-12plus1` for 5-1(2)+1, `AH.UT.16.33uab`), each flagged in
`notes` pending NSP 1939 print confirmation — not renumbered into the
canonical sequence.

Devanagari by deterministic IAST transliteration (hyphens joined,
avagraha joined), `pada_breaks` = TEI half-verse lines,
transliteration keeps SARIT hyphens, variant notes preserved in
per-verse `notes` (193 variant notes across UT.9–16:
13/16/27/17/51/17/13/39 per chapter), meter generic `Padya` (not
individually scanned), `verification_status: draft` throughout,
provenance + licensing flag in every file. No translation copied or
added.

## Ashtanga Hridaya progress

Sutrasthana 30/30 (1,691 records) + Sharirasthana 6/6 (570) +
Nidanasthana 16/16 (796) + Chikitsasthana 22/22 (2,048) +
Kalpasiddhisthana 6/6 (314) + Uttarasthana 16/40 (823) =
**96/120 chapters, 6,242 records**, all draft pending NSP 1939 print
verification. Remaining: Uttarasthana 24 chapters (17–40).

## Flagged

- Gadya opening/closing formulae and colophons are absent from
  SARIT stanza markup — not supplied from memory (same as batches
  58–71).
- **Title divergences (title follows eTexts/received, noted in
  `summary_note`):** UT.10 SARIT head
  `sandhisitāsitarogavijñānādhyāyaḥ` vs eTexts
  `sandhisitāsitarogavijñānīyādhyāyaḥ`; UT.15 SARIT head
  `sarvākṣirogavijñānādhyāyaḥ` vs eTexts
  `sarvākṣirogavijñāniyādhyāyaḥ`. UT.11 eTexts head spells
  `sandhisita-` (short i) where SARIT has `sandhisitā-`, and UT.13
  eTexts spells `pratiśedha` (ś) where SARIT has `pratiṣedha` —
  SARIT spelling kept in those titles. UT.12 heads agree
  (`dṛṣṭirogavijñānīya`).
- **Main-sequence suffix verses retained verbatim and flagged:**
  UT.13.33f (5 TEI lines, labels 033ab/c/d/e/f — tuttha collyrium
  verse), UT.13.48ab (1 line), UT.16.5ef (3 TEI lines, labels
  005a/c/e), UT.16.36ab and UT.16.58ab (1 line each). Pada_breaks
  are the TEI lines; confirm line division against NSP 1939 print.
- Extra/half verses (incl. closing halves UT.10.31ū̆ab,
  UT.12.33ū̆ab; UT.11.57ū̆ab; UT.13's ten `+` verses; UT.16's nine
  extra/half verses incl. 33+1ab/33ū̆ab pair) retained verbatim and
  flagged — confirm against NSP 1939 print whether any belong in
  the main text.
- Word spacing as sourced, print may join — flagged in pipeline
  doc, not emended.

## Validation

- QA: lg units = records per chapter; main 1..N gapless; no
  Latin/digits in Devanagari; no duplicate IDs (409 new unique;
  ID pattern `AH.UT.<ch>.[A-Za-z0-9-]+`); pada_breaks = Devanagari
  lines = transliteration lines; first/last/extra verses
  spot-checked against TEI raw (UT.9.1, UT.9.24-1+(1),
  UT.10.31ū̆ab, UT.13.33f, UT.13.48ab, UT.16.5ef,
  UT.16.5-1(1)+1ab, UT.16.67).
- `npm run manifest:update` → 219 chapter files, **15,788 shlokas**
  indexed (15,379 + 409).
- `npm run validate` → **PASS** (all draft, Q-Bank 21).
- `node tests/run-tests.mjs` → **28 passed**.

## Files for landing

`data/samhita/ashtanga-hridaya/uttarasthana/chapter-09..16.json`,
`data/manifest.json`, `data/qbank/manifest.json`, this report.
Next: AH Uttarasthana 17–…, same pipeline.
