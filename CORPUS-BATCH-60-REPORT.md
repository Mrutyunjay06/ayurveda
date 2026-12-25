# Corpus Batch 60 — Ashtanga Hridaya Sutrasthana 13–18

Date: 2026-12-25. Local only, **not pushed** (held for mega-landing).
Brihat Trayi only. Charaka files untouched;
`manifest:update` re-run at end. Pipeline: `docs/tei-import-pipeline.md`
(batch 58).

## Sources actually retrieved

1. **Primary: SARIT TEI** `astangahrdayasamhita.xml` from
   github.com/sarit/SARIT-corpus (Das & Emmerick e-text 1997 / print
   1998, TEI by Mahoney/SARIT, **CC BY-SA 3.0**), retrieved 2026-12-25
   (first fetch returned HTTP 503, retry succeeded).
   `lg[@type=stanza]/l` half-verse markup, labels `Ah.1.<ch>.NNNa/c`,
   printed verse numbers, compound hyphens, variant notes.
2. **Cross-check: Sushruta Project eTexts**
   `sushrutaproject.github.io/eTexts/eHrdaya/assets/tei/astangahrdaya-mula.xml`
   (**CC0**, vedotpatti.in/NIIMH-derived, Kunte et al. 1939), retrieved
   2026-12-25 — chapter titles/main sequence only (known flaw:
   commentary phrases interleaved in mula file; see pipeline doc).

Converter verified before use: regenerating AH SU.1–12 from the same
TEI reproduced existing transliteration, Devanagari and pada_breaks
exactly, except the one known candrabindu combining-mark rendering in
SU.6.42 (existing file kept).

## Chapters delivered (complete drafts, new files)

| Ch | Title | Records | Main 1..N | SARIT extra/half |
|---|---|---|---|---|
| SU.13 | Doshopakramaniyadhyaya | 54 | 41 | 21-1+1, 24-1+1, 24-1+2, 27+1…27+7, 33+1, 35-1+1, 35-1+2 |
| SU.14 | Dvividhopakramaniyadhyaya | 37 | 37 | — |
| SU.15 | Shodhanadiganasangrahadhyaya | 47 | 47 | — |
| SU.16 | Snehavidhyadhyaya | 47 | 46 | 23+1 |
| SU.17 | Svedavidhyadhyaya | 31 | 29 | 28ū̆, 28ū̆+1 |
| SU.18 | Vamanavirecanavidhyadhyaya | 66 | 59 | 17+1…17+4, 25-1+(1), 59ū̆ab, 60ū̆ |

Total **282 records (259 main + 23 extra/half)**; AH Sutrasthana now
**18/30 chapters, 1,093 records** (811 from batches 58–59 + 282).
Extra/half verses retained in sequence, `verse_number` verbatim, ID
suffix `+`→`plus`, parentheses dropped, `ū̆`→`u` (e.g.
`AH.SU.13.27plus7`, `AH.SU.17.28uplus1`, `AH.SU.18.25-1plus1`,
`AH.SU.18.59uab`), each flagged in `notes` pending NSP 1939 print
confirmation — not renumbered into the canonical sequence. Main
sequence 1..N gapless in every chapter. Notable extras: SU.13
27+1…27+7 are the sama/nirama dosha signs; SU.17 28ū̆/28ū̆+1 are the
ten niragni-sveda measures; SU.18 17+1…17+4 are the Bhaisajyaguru
mantra lines.

Devanagari by deterministic IAST transliteration (hyphens joined,
avagraha joined), `pada_breaks` = TEI half-verse lines,
transliteration keeps SARIT hyphens, variant notes preserved in
per-verse `notes` (99 variant notes across SU.13–18), meter generic
`Padya` (not individually scanned), `verification_status: draft`
throughout, provenance + licensing flag in every file. No translation
copied or added.

## Flagged

- **SU.15.17** is a single TEI line (label `Ah.1.15.017c`); the
  preceding half-verse (āragvadhendrayava-pāṭalī-kākatiktā-nimbāmṛtā-
  madhurasā-sruva-vṛkṣa-pāṭhāḥ) appears only inside the SARIT variant
  note on 15.16. Retained as one-line record `AH.SU.15.17`, half-verse
  not supplied as mula, flagged in `notes` for NSP 1939 confirmation.
- **SU.15.43 and SU.15.45** are single TEI `lg` units with four pada
  lines each (printed 43a–43d / 45a–45d). Kept as one record each
  (`AH.SU.15.43`, `AH.SU.15.45`), `verse_number` 43/45, four
  `pada_breaks`, per-line numbers reduced to `||`, division flagged
  in `notes`.
- **Chapter-title discrepancies:** SU.15 eTexts head reads
  `śodhanādigaṇasaṅgrahodhyāyaḥ` (apparent typo) vs SARIT/received
  `śodhanādigaṇasaṅgraha-`; SU.16 SARIT head is corrupt
  (`Athasnehādhy��yaḥ`, replacement characters) vs received
  Snehavidhi (eTexts `snehavidhir adhyāyaḥ`). Received titles
  retained, noted in `summary_note`.
- Gadya opening/closing formulae and colophons are absent from SARIT
  stanza markup — not supplied from memory (same as batches 58–59).
- Word spacing as sourced (e.g. `bhojyāny abhyaṅga-` → भोज्यान्य्
  अभ्यङ्ग-); print may join — flagged in pipeline doc, not emended.

## Validation

- QA: lg units = records per chapter; main 1..N gapless; no
  Latin/digits in Devanagari; no duplicate IDs (282 unique);
  first/last/extra verses spot-checked against TEI raw.
- `npm run manifest:update` → 141 chapter files, **10,639 shlokas**
  indexed (10,357 + 282) at time of run; re-run at end for
  concurrent work.
- `npm run validate` → **PASS** (all draft, Q-Bank 21).
- `node tests/run-tests.mjs` → **28 passed**.

## Files for landing

`data/samhita/ashtanga-hridaya/sutrasthana/chapter-13..18.json`,
`data/manifest.json`, `data/qbank/manifest.json`, this report.
Next: AH SU.19–24 in same pipeline.
