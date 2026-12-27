# Corpus Batch 64 — Ashtanga Hridaya Nidanasthana 1–8

Date: 2026-12-25. Local only, **not pushed** (held for mega-landing).
Brihat Trayi only. Charaka and AH Sutra/Sharirasthana files untouched;
`manifest:update` re-run at end. Pipeline: `docs/tei-import-pipeline.md`
(batch 58). Sthana code `NI` per manifest catalog (IDs `AH.NI.<ch>.<verse>`).

## Sources actually retrieved

1. **Primary: SARIT TEI** `astangahrdayasamhita.xml` from
   github.com/sarit/SARIT-corpus (Das & Emmerick e-text 1997 / print
   1998, TEI by Mahoney/SARIT, **CC BY-SA 3.0**), retrieved 2026-12-25
   (HTTP 200, 2,995,470 bytes). Part 3 = Nidanasthana, 16 chapters,
   `lg[@type=stanza]/l` half-verse markup, labels `Ah.3.<ch>.NNNa/c`,
   printed verse numbers, compound hyphens, variant notes.
2. **Cross-check: Sushruta Project eTexts**
   `sushrutaproject.github.io/eTexts/eHrdaya/assets/tei/astangahrdaya-mula.xml`
   (**CC0**, vedotpatti.in/NIIMH-derived, Kunte et al. 1939), retrieved
   2026-12-25 (HTTP 200, 1,968,727 bytes) — chapter titles/main
   sequence only (known flaw: commentary phrases interleaved in mula
   file; see pipeline doc). Heads agree for NI.1–5,7; NI.6 SARIT
   `madātyayanidāna` vs eTexts `madātyayādinidāna`; NI.8 SARIT
   `atīsāragrahaṇīrogayor nidāna` vs eTexts `atīsāragrahaṇiroganidāna`
   (title_en follows eTexts form; both noted in summary_note).

Converter verified before use: regenerating AH Sutra+Sharirasthana
from the same TEI reproduced existing transliteration, Devanagari,
pada_breaks and verse numbers exactly for all 2,261 records
(0 mismatches), after applying the SU/SA precedents for internal
pada markers (`|| 58ab ||` → `||`), multi-line main verses ending
in pada letters (`58ef` → verse 58), `34and1` → `34+1`, and
combining candrabindu (`l̐` → ल्ँ).

## Chapters delivered (complete drafts, new files)

| Ch | Title | Records | Main 1..N | SARIT extra/half |
|---|---|---|---|---|
| NI.1 | Sarvaroganidanadhyaya | 24 | 23 | 23ū̆ab |
| NI.2 | Jvaranidanadhyaya | 81 | 79 | 33+1, 33+2ab |
| NI.3 | Raktapittakasanidanadhyaya | 38 | 38 | — |
| NI.4 | Shvasahidmanidanadhyaya | 31 | 31 | — |
| NI.5 | Rajayakshmadinidanadhyaya | 59 | 57 | 23+1, 57ū̆ab |
| NI.6 | Madatyayanidanadhyaya | 41 | 41 | — |
| NI.7 | Arshonidanadhyaya | 59 | 59 | — |
| NI.8 | Atisaragrahaniroganidanadhyaya | 30 | 30 | — |

Total **363 records (358 main + 5 extra/half)**. Main sequence 1..N
gapless in every chapter. Extra/half verses retained in sequence,
`verse_number` verbatim, ID suffix `+`→`plus`, `ū̆`→`u` (e.g.
`AH.NI.2.33plus2ab`, `AH.NI.1.23uab`), each flagged in `notes`
pending NSP 1939 print confirmation — not renumbered into the
canonical sequence.

Devanagari by deterministic IAST transliteration (hyphens joined,
avagraha joined), `pada_breaks` = TEI half-verse lines,
transliteration keeps SARIT hyphens, variant notes preserved in
per-verse `notes` (101 variant notes across NI.1–8), meter generic
`Padya` (not individually scanned), `verification_status: draft`
throughout, provenance + licensing flag in every file. No translation
copied or added.

## Ashtanga Hridaya progress

Sutrasthana 30/30 (1,691 records) + Sharirasthana 6/6 (570) +
Nidanasthana 8/16 (363) = **44/120 chapters, 2,624 records**, all
draft pending NSP 1939 print verification.

## Flagged

- Gadya opening/closing formulae and colophons are absent from SARIT
  stanza markup — not supplied from memory (same as batches 58–63).
- NI.1.23ū̆ab and NI.5.57ū̆ab are closing half-verses as sourced.
- NI.8.30 is a 3-line main verse (maharoga list) ending the chapter;
  verse number 30 as printed.
- Title variants NI.6/NI.8 above; word spacing as sourced, print
  may join — flagged in pipeline doc, not emended.

## Validation

- QA: lg units = records per chapter; main 1..N gapless; no
  Latin/digits in Devanagari; no duplicate IDs (363 unique, ID
  pattern `AH.NI.<ch>.[A-Za-z0-9-]+`); pada_breaks = Devanagari
  lines = transliteration lines; first/last/extra verses
  spot-checked against TEI raw (NI.1.1, NI.2.33+1/33+2ab, NI.8.30).
- `npm run manifest:update` → 167 chapter files, **12,170 shlokas**
  indexed (11,807 + 363) at time of run; re-run at end for
  concurrent work.
- `npm run validate` → **PASS** (all draft, Q-Bank 21).
- `node tests/run-tests.mjs` → **28 passed**.

## Files for landing

`data/samhita/ashtanga-hridaya/nidanasthana/chapter-01..08.json`,
`data/manifest.json`, `data/qbank/manifest.json`, this report.
Next: AH Nidanasthana 9–16 in same pipeline.
