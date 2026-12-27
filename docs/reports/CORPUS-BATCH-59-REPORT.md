# Corpus Batch 59 — Ashtanga Hridaya Sutrasthana 7–12

Date: 2026-12-25. Local only, **not pushed** (held for mega-landing).
Brihat Trayi only. Charaka files untouched (concurrent translation);
`manifest:update` re-run at end. Pipeline: `docs/tei-import-pipeline.md`
(batch 58).

## Sources actually retrieved

1. **Primary: SARIT TEI** `astangahrdayasamhita.xml` from
   github.com/sarit/SARIT-corpus (Das & Emmerick e-text 1997 / print
   1998, TEI by Mahoney/SARIT, **CC BY-SA 3.0**), retrieved 2026-12-25.
   `lg[@type=stanza]/l` half-verse markup, labels `Ah.1.<ch>.NNNa/c`,
   printed verse numbers, compound hyphens, variant notes.
2. **Cross-check: Sushruta Project eTexts**
   `sushrutaproject.github.io/eTexts/eHrdaya/assets/tei/astangahrdaya-mula.xml`
   (**CC0**, vedotpatti.in/NIIMH-derived, Kunte et al. 1939), retrieved
   2026-12-25 — chapter titles/main sequence only (known flaw:
   commentary phrases interleaved in mula file; see pipeline doc).

Converter verified before use: regenerating AH SU.1–6 from the same
TEI reproduced existing IDs, verse numbers, transliteration,
Devanagari and pada_breaks exactly, except one candrabindu
combining-mark rendering in SU.6 (existing file kept).

## Chapters delivered (complete drafts, new files)

| Ch | Title | Records | Main 1..N | SARIT extra/half |
|---|---|---|---|---|
| SU.7 | Annarakshadhyaya | 80 | 77 | 64+1, 64+2, 64+3ab |
| SU.8 | Matrashitiyadhyaya | 56 | 55 | 16-1+1 |
| SU.9 | Dravyadivijnaniyadhyaya | 29 | 28 | 28ū̆ |
| SU.10 | Rasabhediyadhyaya | 49 | 44 | 26+1, 39-1+1, 39-1+2, 39-1+3, 40+1 |
| SU.11 | Doshadivijnaniyadhyaya | 46 | 45 | 31+1 |
| SU.12 | Doshabhediyadhyaya | 78 | 78 | — |

Total **338 records (326 main + 12 extra/half)**; AH Sutrasthana now
**12/30 chapters, 811 records** (473 from batch 58 + 338). Extra/half
verses retained in sequence, `verse_number` verbatim, ID suffix
`+`→`plus`, `ū̆`→`u` (e.g. `AH.SU.7.64plus3ab`, `AH.SU.9.28u`,
`AH.SU.10.39-1plus2`), each flagged in `notes` pending NSP 1939 print
confirmation — not renumbered into the canonical sequence. Main
sequence 1..N gapless in every chapter.

Devanagari by deterministic IAST transliteration (hyphens joined,
avagraha joined), `pada_breaks` = TEI half-verse lines,
transliteration keeps SARIT hyphens, variant notes preserved in
per-verse `notes` (119 variant notes across SU.7–12), meter generic
`Padya` (not individually scanned), `verification_status: draft`
throughout, provenance + licensing flag in every file. No translation
copied or added.

## Flagged

- **Closing verses SU.8.55 and SU.12.78** are single TEI `lg` units
  with five pada lines (labels 55ab/55c/55d/55e/55f and
  78ab/78c/78d/78e/78f, each line printed with its own `|| N ||`).
  Kept as one record each (`AH.SU.8.55`, `AH.SU.12.78`),
  `verse_number` 55/78, five `pada_breaks`, per-line numbers reduced
  to `||`, division flagged in `notes` for NSP 1939 confirmation.
- **Chapter-title discrepancies (eTexts):** SU.9 head reads
  `dravyādhivijñānīya` and SU.11 head reads `dośāhivijñānīya`
  (apparent typos) vs SARIT/received `dravyādi-` / `doṣādi-`;
  received titles retained, noted in `summary_note`.
- Gadya opening/closing formulae and colophons are absent from SARIT
  stanza markup — not supplied from memory (same as batch 58).
- Word spacing as sourced (e.g. `bhavaty evaṃ` → भवत्य् एवं,
  `dravyam eva` → द्रव्यम् एव); print may join — flagged in pipeline
  doc, not emended.

## Validation

- QA: lg units = records per chapter; main 1..N gapless; no
  Latin/digits in Devanagari; no duplicate IDs (338 unique);
  first/last/extra verses spot-checked against TEI raw.
- `npm run manifest:update` → 135 chapter files, **10,357 shlokas**
  indexed (10,019 + 338) at time of run; re-run at end for
  concurrent Charaka translation work.
- `npm run validate` → **PASS** (all draft, Q-Bank 21).
- `node tests/run-tests.mjs` → **28 passed**.

## Files for landing

`data/samhita/ashtanga-hridaya/sutrasthana/chapter-07..12.json`,
`data/manifest.json`, `data/qbank/manifest.json`, this report.
Next: AH SU.13–18 in same pipeline.
