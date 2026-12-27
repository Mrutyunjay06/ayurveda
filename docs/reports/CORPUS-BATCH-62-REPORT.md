# Corpus Batch 62 — Ashtanga Hridaya Sutrasthana 25–30 (Sutrasthana closed)

Date: 2026-12-25. Local only, **not pushed** (held for mega-landing).
Brihat Trayi only. Charaka files untouched;
`manifest:update` re-run at end. Pipeline: `docs/tei-import-pipeline.md`
(batch 58).

## Sources actually retrieved

1. **Primary: SARIT TEI** `astangahrdayasamhita.xml` from
   github.com/sarit/SARIT-corpus (Das & Emmerick e-text 1997 / print
   1998, TEI by Mahoney/SARIT, **CC BY-SA 3.0**), retrieved 2026-12-25
   (HTTP 200).
   `lg[@type=stanza]/l` half-verse markup, labels `Ah.1.<ch>.NNNa/c`,
   printed verse numbers, compound hyphens, variant notes.
2. **Cross-check: Sushruta Project eTexts**
   `sushrutaproject.github.io/eTexts/eHrdaya/assets/tei/astangahrdaya-mula.xml`
   (**CC0**, vedotpatti.in/NIIMH-derived, Kunte et al. 1939), retrieved
   2026-12-25 (HTTP 200) — chapter titles/main sequence only (known
   flaw: commentary phrases interleaved in mula file; see pipeline doc).
   SARIT and eTexts heads agree for SU.25–30
   (yantra, śastra, sirāvyadha, śalyāharaṇa, śastrakarma,
   kṣārāgnikarma vidhi).

Converter verified before use: regenerating AH SU.1–24 from the same
TEI reproduced existing transliteration, Devanagari and pada_breaks
exactly for all 1,341 records (0 mismatches; includes the
`l` + combining candrabindu U+0310 case, cf. SU.29.49
`medo-jāl̐` → मेदोजाल्ँ).

## Chapters delivered (complete drafts, new files)

| Ch | Title | Records | Main 1..N | SARIT extra/half |
|---|---|---|---|---|
| SU.25 | Yantravidhyadhyaya | 43 | 40 | 40ū̆ab, 41ū̆, 42ū̆ |
| SU.26 | Shastravidhyadhyaya | 61 | 55 | 4+(1), 4+(2), 4+(3), 4+(4)ab, 42+(1), 55ū̆ab |
| SU.27 | Siravyadhavidhyadhyaya | 57 | 53 | 40+1, 40+2ab, 53+1, 53+2 |
| SU.28 | Shalyaharanavidhyadhyaya | 48 | 47 | 47ū̆ab |
| SU.29 | Shastrakarmavidhyadhyaya | 86 | 80 | 33+(1), 61-1+(1)…61-1+(5) |
| SU.30 | Ksharagnikarmavidhyadhyaya | 55 | 53 | 39+(1), 52+(1) |

Total **350 records (328 main + 22 extra/half)**. Main sequence 1..N
gapless in every chapter. Extra/half verses retained in sequence,
`verse_number` verbatim, ID suffix `+`→`plus`, parentheses dropped,
`ū̆`→`u` (e.g. `AH.SU.25.40uab`, `AH.SU.26.4plus4ab`,
`AH.SU.29.61-1plus1`), each flagged in `notes` pending NSP 1939 print
confirmation — not renumbered into the canonical sequence.

Devanagari by deterministic IAST transliteration (hyphens joined,
avagraha joined), `pada_breaks` = TEI half-verse lines,
transliteration keeps SARIT hyphens, variant notes preserved in
per-verse `notes` (158 variant notes across SU.25–30), meter generic
`Padya` (not individually scanned), `verification_status: draft`
throughout, provenance + licensing flag in every file. No translation
copied or added.

## Ashtanga Hridaya Sutrasthana totals (closed 30/30)

**30/30 chapters, 1,691 records** (1,341 from batches 58–61 + 350):
SU.1 50, SU.2 51, SU.3 59, SU.4 37, SU.5 90, SU.6 186, SU.7 80,
SU.8 56, SU.9 29, SU.10 49, SU.11 46, SU.12 78, SU.13 54, SU.14 37,
SU.15 47, SU.16 47, SU.17 31, SU.18 66, SU.19 88, SU.20 43,
SU.21 24, SU.22 37, SU.23 33, SU.24 23, SU.25 43, SU.26 61,
SU.27 57, SU.28 48, SU.29 86, SU.30 55.
Of these, 100 records carry non-plain SARIT verse numbers
(extra/half forms, including SU.22.13ab which sits in the main
sequence); the rest are plain-numbered main verses. All draft,
pending NSP 1939 print verification.

## Flagged

- Gadya opening/closing formulae and colophons are absent from SARIT
  stanza markup — not supplied from memory (same as batches 58–61).
  SU.30.53 (`samāpyate sthānam idaṃ hṛdayasya rahasya-vat…`) is the
  closing verse of the sthana as sourced.
- SU.29.49 `medo-jāl̐` combining candrabindu rendered मेदोजाल्ँ
  (same handling as SU.6.42 in the existing corpus).
- Word spacing as sourced; print may join — flagged in pipeline doc,
  not emended.

## Validation

- QA: lg units = records per chapter; main 1..N gapless; no
  Latin/digits in Devanagari; no duplicate IDs (350 unique, ID pattern
  `AH.SU.<ch>.[A-Za-z0-9-]+`); pada_breaks = Devanagari lines =
  transliteration lines; first/last/extra verses spot-checked against
  TEI raw.
- `npm run manifest:update` → 153 chapter files, **11,237 shlokas**
  indexed (10,887 + 350) at time of run; re-run at end for
  concurrent work.
- `npm run validate` → **PASS** (all draft, Q-Bank 21).
- `node tests/run-tests.mjs` → **28 passed**.

## Files for landing

`data/samhita/ashtanga-hridaya/sutrasthana/chapter-25..30.json`,
`data/manifest.json`, `data/qbank/manifest.json`, this report.
Next: AH Sharirasthana in same pipeline.
