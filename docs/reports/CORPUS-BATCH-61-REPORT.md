# Corpus Batch 61 — Ashtanga Hridaya Sutrasthana 19–24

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

Converter verified before use: regenerating AH SU.1–18 from the same
TEI reproduced existing transliteration, Devanagari and pada_breaks
exactly for all 1,093 records (0 mismatches).

## Chapters delivered (complete drafts, new files)

| Ch | Title | Records | Main 1..N | SARIT extra/half |
|---|---|---|---|---|
| SU.19 | Bastividhyadhyaya | 88 | 87 | 34+1 |
| SU.20 | Nasyavidhyadhyaya | 43 | 39 | 2-1+1, 3-1+1, 36+1, 36+2 |
| SU.21 | Dhumapanavidhyadhyaya | 24 | 21 | 21ū̆ab, 22ū̆, 22ū̆+1 |
| SU.22 | Gandushadividhyadhyaya | 37 | 34 | 11ū̆ab, 14-1+1, 14-1+2 |
| SU.23 | Ashchotananjanavidhyadhyaya | 33 | 30 | 14+1, 14+2, 30ū̆ab |
| SU.24 | Tarpanaputapakavidhyadhyaya | 23 | 21 | 21ū̆ab, 22ū̆ |

Total **248 records (232 main + 16 extra/half)**; AH Sutrasthana now
**24/30 chapters, 1,341 records** (1,093 from batches 58–60 + 248).
Extra/half verses retained in sequence, `verse_number` verbatim
(except SU.19.34+1, below), ID suffix `+`→`plus`, parentheses dropped,
`ū̆`→`u` (e.g. `AH.SU.19.34plus1`, `AH.SU.20.2-1plus1`,
`AH.SU.21.22uplus1`, `AH.SU.22.11uab`), each flagged in `notes`
pending NSP 1939 print confirmation — not renumbered into the
canonical sequence. Main sequence 1..N gapless in every chapter
(SU.22 main 13 is represented by the single half-verse 13ab, below).

Devanagari by deterministic IAST transliteration (hyphens joined,
avagraha joined), `pada_breaks` = TEI half-verse lines,
transliteration keeps SARIT hyphens, variant notes preserved in
per-verse `notes` (103 variant notes across SU.19–24), meter generic
`Padya` (not individually scanned), `verification_status: draft`
throughout, provenance + licensing flag in every file. No translation
copied or added.

## Flagged

- **SU.19.34+1** TEI printed token reads `34and1` (encoding leak of
  the `and1` label form) while its variant note is labelled `34+1`.
  `verse_number` normalised to `34+1` per pipeline, ID
  `AH.SU.19.34plus1`, mula unchanged, normalisation stated in `notes`.
- **SU.20.37** (anu-taila drug list) is a single TEI `lg` unit with
  four pada lines (printed 37a–37d). Kept as one record
  `AH.SU.20.37`, `verse_number` 37, four `pada_breaks`, per-line
  numbers reduced to `||`, division flagged in `notes` (same handling
  as SU.15.43/45).
- **SU.22.13ab** is a single TEI line (label `Ah.1.22.013ab`, printed
  13ab) with no 13cd unit following (next unit is 14a, which completes
  the pratisarana statement before mukhalepa). Retained as
  `AH.SU.22.13ab` in the main sequence, half-verse not supplied,
  flagged in `notes` for NSP 1939 verse-division confirmation.
- **Chapter-title discrepancies:** SU.21 eTexts head reads
  `dhumapanavidhir adhyāyaḥ` (short u, apparent typo) vs SARIT
  `Athadhūmapānavidhir` — received Dhumapana retained; SU.23 eTexts
  head reads `āścātanāñjanavidhir` (apparent typo) vs SARIT
  `Athāścotanāñjanavidhir` — received Ashchotana retained. SU.19
  SARIT and eTexts heads agree on the `basti` spelling
  (`Athabastividhir` / `bastividhir`); title follows received
  Bastividhi. All noted in `summary_note`.
- Gadya opening/closing formulae and colophons are absent from SARIT
  stanza markup — not supplied from memory (same as batches 58–60).
- Word spacing as sourced; print may join — flagged in pipeline doc,
  not emended.

## Validation

- QA: lg units = records per chapter; main 1..N gapless; no
  Latin/digits in Devanagari; no duplicate IDs (248 unique, ID pattern
  `AH.SU.<ch>.[A-Za-z0-9-]+`); pada_breaks = Devanagari lines =
  transliteration lines; first/last/extra verses spot-checked against
  TEI raw.
- `npm run manifest:update` → 147 chapter files, **10,887 shlokas**
  indexed (10,639 + 248) at time of run; re-run at end for
  concurrent work.
- `npm run validate` → **PASS** (all draft, Q-Bank 21).
- `node tests/run-tests.mjs` → **28 passed**.

## Files for landing

`data/samhita/ashtanga-hridaya/sutrasthana/chapter-19..24.json`,
`data/manifest.json`, `data/qbank/manifest.json`, this report.
Next: AH SU.25–30 closes Sutrasthana 30/30 in same pipeline.
