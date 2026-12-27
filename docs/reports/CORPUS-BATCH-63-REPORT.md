# Corpus Batch 63 — Ashtanga Hridaya Sharirasthana 1–6 (Sharirasthana closed)

Date: 2026-12-25. Local only, **not pushed** (held for mega-landing).
Brihat Trayi only. Charaka and AH Sutrasthana files untouched;
`manifest:update` re-run at end. Pipeline: `docs/tei-import-pipeline.md`
(batch 58). Sthana code `SA` per manifest catalog (IDs `AH.SA.<ch>.<verse>`).

## Sources actually retrieved

1. **Primary: SARIT TEI** `astangahrdayasamhita.xml` from
   github.com/sarit/SARIT-corpus (Das & Emmerick e-text 1997 / print
   1998, TEI by Mahoney/SARIT, **CC BY-SA 3.0**), retrieved 2026-12-25
   (HTTP 200, 2,995,470 bytes). Part 2 = Sharirasthana, 6 chapters,
   `lg[@type=stanza]/l` half-verse markup, labels `Ah.2.<ch>.NNNa/c`,
   printed verse numbers, compound hyphens, variant notes.
2. **Cross-check: Sushruta Project eTexts**
   `sushrutaproject.github.io/eTexts/eHrdaya/assets/tei/astangahrdaya-mula.xml`
   (**CC0**, vedotpatti.in/NIIMH-derived, Kunte et al. 1939), retrieved
   2026-12-25 (HTTP 200) — chapter titles/main sequence only (known
   flaw: commentary phrases interleaved in mula file; see pipeline doc).
   SARIT and eTexts heads agree for SA.1–6 (garbhāvakrānti,
   garbhavyāpadvidhi, aṅgavibhāgaśārīra, marmavibhāgaśārīra,
   vikṛtivijñānīya, dūtādivijñānīya).

Converter verified before use: regenerating AH SU.1–30 from the same
TEI reproduced existing transliteration, Devanagari, pada_breaks and
verse numbers exactly for all 1,691 records (0 mismatches), after
applying the SU precedents for internal pada markers
(`|| 58ab ||` → `||`), multi-line main verses ending in pada letters
(`58ef` → verse 58, cf. SU.8.55f → 55), and `34and1` → `34+1`.

## Chapters delivered (complete drafts, new files)

| Ch | Title | Records | Main 1..N | SARIT extra/half |
|---|---|---|---|---|
| SA.1 | Garbhavakrantyadhyaya | 103 | 100 | 14+1, 32+1c, 100ū̆ab |
| SA.2 | Garbhavyapadvidhyadhyaya | 62 | 62 | — |
| SA.3 | Angavibhagashariradhyaya | 123 | 120 | 49+1, 49+2ab, 76+1 (82ab in main sequence) |
| SA.4 | Marmavibhagashariradhyaya | 70 | 70 | — |
| SA.5 | Vikritivijnaniyadhyaya | 138 | 132 | 1+(1), 1+(2), 1+(3), 62-1+(1), 114-1+(1), 114-1+(2)ab |
| SA.6 | Dutadivijnaniyadhyaya | 74 | 73 | 73ū̆ab |

Total **570 records (557 main + 13 extra/half)**. Main sequence 1..N
gapless in every chapter (SA.1.58 is the 3-line verse SARIT prints
58ab/58cd/58ef; SA.3.82ab is a half-verse sitting in the main
sequence at 82, cf. AH.SU.22.13ab — retained verbatim and flagged).
Extra/half verses retained in sequence, `verse_number` verbatim, ID
suffix `+`→`plus`, parentheses dropped, `ū̆`→`u` (e.g.
`AH.SA.1.32plus1c`, `AH.SA.5.114-1plus2ab`, `AH.SA.6.73uab`), each
flagged in `notes` pending NSP 1939 print confirmation — not
renumbered into the canonical sequence.

Devanagari by deterministic IAST transliteration (hyphens joined,
avagraha joined), `pada_breaks` = TEI half-verse lines,
transliteration keeps SARIT hyphens, variant notes preserved in
per-verse `notes` (222 variant notes across SA.1–6), meter generic
`Padya` (not individually scanned), `verification_status: draft`
throughout, provenance + licensing flag in every file. No translation
copied or added.

## Ashtanga Hridaya progress

Sutrasthana 30/30 (1,691 records, batches 58–62) + Sharirasthana
6/6 (570) = **36/120 chapters, 2,261 records**, all draft pending
NSP 1939 print verification.

## Flagged

- Gadya opening/closing formulae and colophons are absent from SARIT
  stanza markup — not supplied from memory (same as batches 58–62).
  SA.6.73ū̆ab (`śarīrasya tataḥ sthānaṃ śārīram idam ucyate`) is the
  closing half-verse of the sthana as sourced.
- SA.1.32+1c is a 3-line extra (putra-kāmanā mantra lines, internal
  markers 32+1a/32+1b stripped to `||`); verse number kept verbatim
  as SARIT prints it.
- Word spacing as sourced; print may join — flagged in pipeline doc,
  not emended.

## Validation

- QA: lg units = records per chapter; main 1..N gapless; no
  Latin/digits in Devanagari; no duplicate IDs (570 unique, ID pattern
  `AH.SA.<ch>.[A-Za-z0-9-]+`); pada_breaks = Devanagari lines =
  transliteration lines; first/last/extra verses spot-checked against
  TEI raw (SA.1.1, SA.1.100ū̆ab).
- `npm run manifest:update` → 159 chapter files, **11,807 shlokas**
  indexed (11,237 + 570) at time of run; re-run at end for
  concurrent work.
- `npm run validate` → **PASS** (all draft, Q-Bank 21).
- `node tests/run-tests.mjs` → **28 passed**.

## Files for landing

`data/samhita/ashtanga-hridaya/sharirasthana/chapter-01..06.json`,
`data/manifest.json`, `data/qbank/manifest.json`, this report.
Next: AH Nidanasthana in same pipeline.
