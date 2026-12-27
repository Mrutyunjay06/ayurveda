# Corpus Batch 67 — Ashtanga Hridaya Chikitsasthana 7–12

Date: 2026-12-25. Local only, **not pushed** (held for mega-landing).
Brihat Trayi only. Charaka files untouched; `manifest:update` re-run at
end. Pipeline: `docs/tei-import-pipeline.md` (batch 58), following
batch 66 (CI.1–6). Sthana code `CI` (IDs `AH.CI.<ch>.<verse>`).

## Sources actually retrieved

1. **Primary: SARIT TEI** `astangahrdayasamhita.xml` from
   github.com/sarit/SARIT-corpus (Das & Emmerick e-text 1997 / print
   1998, TEI by Mahoney/SARIT, **CC BY-SA 3.0**), retrieved 2026-12-25
   (HTTP 200, 2,995,470 bytes; identical to batch 66 copy). Part 4 =
   Chikitsasthana, 22 chapters, `lg[@type=stanza]/l` half-verse markup,
   labels `Ah.4.<ch>.NNNa/c`, printed verse numbers, compound hyphens,
   variant notes.
2. **Cross-check: Sushruta Project eTexts**
   `sushrutaproject.github.io/eTexts/eHrdaya/assets/tei/astangahrdaya-mula.xml`
   (**CC0**, vedotpatti.in/NIIMH-derived, Kunte et al. 1939), retrieved
   2026-12-25 (HTTP 200, 1,968,727 bytes; identical to batch 66 copy) —
   chapter titles/main sequence only (known flaw: commentary phrases
   interleaved and dashed redactions in mula file; see pipeline doc).
   Fuller eTexts head preferred for CI.7: SARIT
   `madātyayacikitsitādhyāya` vs eTexts `madātyayādicikitsitādhyāya`
   (title follows eTexts). Heads agree for CI.8–12.

Converter verified before use: regenerating existing AH Chikitsasthana
1–6, Nidanasthana and Sharirasthana from the same TEI reproduced
existing transliteration, Devanagari and verse numbers exactly for all
2,014 records (0 mismatches, CI.6.25 `sic` special case accounted).

## Chapters delivered (complete drafts, new files)

| Ch | Title | Records | Main sequence | SARIT extra/half |
|---|---|---|---|---|
| CI.7 | Madatyayadichikitsitadhyaya | 115 | 1..115 | — |
| CI.8 | Arshashchikitsitadhyaya | 167 | 1..164 | 16-1+(1), 16-1+(2), 16-1+(3) |
| CI.9 | Atisarachikitsitadhyaya | 135 | 1..124 (48 as 48ab half) | 36-1+1, 46ū̆ab, 64+1, 64+2, 64+3, 76+1, 76+2, 76+3, 117+1, 117+2, 117+3 |
| CI.10 | Grahanidoshachikitsitadhyaya | 93 | 1..93 | — |
| CI.11 | Mutraghatachikitsitadhyaya | 64 | 1..63 | 0+1 |
| CI.12 | Pramehachikitsitadhyaya | 47 | 1..43 (9 as 9ab half) | 36-1+1, 36-1+2, 36-1+3, 43ū̆ab |

Total **621 records (602 main-sequence positions + 19 extra/half)**.
Main sequence gapless 1..N in every chapter, counting the two
main-position half-verses (CI.9.48ab, CI.12.9ab — same treatment as
CI.1.48ab / CI.3.59ab precedents). Extra/half verses retained in
sequence, `verse_number` verbatim, ID suffix `+`→`plus`, parentheses
dropped, `ū̆`→`u` (e.g. `AH.CI.8.16-1plus1`, `AH.CI.11.0plus1`,
`AH.CI.12.43uab`), each flagged in `notes` pending NSP 1939 print
confirmation — not renumbered into the canonical sequence.

Devanagari by deterministic IAST transliteration (hyphens joined,
avagraha joined), `pada_breaks` = TEI half-verse lines,
transliteration keeps SARIT hyphens, variant notes preserved in
per-verse `notes` (173 variant notes across CI.7–12), meter generic
`Padya` (not individually scanned), `verification_status: draft`
throughout, provenance + licensing flag in every file. No translation
copied or added.

## Ashtanga Hridaya progress

Sutrasthana 30/30 (1,691 records) + Sharirasthana 6/6 (570) +
Nidanasthana 16/16 (796) + Chikitsasthana 12/22 (1,269) =
**64/120 chapters, 4,326 records**, all draft pending NSP 1939 print
verification.

## Flagged

- Gadya opening/closing formulae and colophons are absent from SARIT
  stanza markup — not supplied from memory (same as batches 58–66).
- **CI.11.0+1** sits before verse 1 in SARIT (labels
  Ah.4.11.000and1a/c, karpura uttara-basti half-verses); retained
  verbatim as the first record, flagged, not counted in main
  numbering — confirm placement against NSP 1939 print.
- CI.9.48ab and CI.12.9ab are single-line half-verses sitting in the
  main sequence at positions 48 and 9 (no 48cd/9cd unit follows);
  retained verbatim and flagged.
- Multi-line verses retained as one record each with TEI-line
  pada_breaks, flagged in `notes`: CI.7.78, 86, 87, 88 (4 lines);
  CI.8.144 (5 lines, labels 144ab–144f), CI.8.149 (4 lines);
  CI.12.7 (3 lines, labels 007a/007c/007e).
- CI.9.1 SARIT prints `tasmil` with combining candrabindu (`tasmil̐`);
  retained as sourced in transliteration and Devanagari, flagged in
  `notes`.
- Title variant CI.7 above; word spacing as sourced, print may join —
  flagged in pipeline doc, not emended.

## Validation

- QA: lg units = records per chapter; main 1..N gapless (incl.
  48ab/9ab half positions); no Latin/digits in Devanagari; no
  duplicate IDs (621 unique, ID pattern `AH.CI.<ch>.[A-Za-z0-9-]+`);
  pada_breaks = Devanagari lines = transliteration lines; first/last/
  extra verses spot-checked against TEI raw (CI.7.1, CI.7.115,
  CI.8.16-1+(1), CI.9.48ab, CI.11.0+1, CI.12.43ū̆ab).
- `npm run manifest:update` → 187 chapter files, **13,872 shlokas**
  indexed (13,251 + 621).
- `npm run validate` → **PASS** (all draft, Q-Bank 21).
- `node tests/run-tests.mjs` → **28 passed**.

## Files for landing

`data/samhita/ashtanga-hridaya/chikitsasthana/chapter-07..12.json`,
`data/manifest.json`, `data/qbank/manifest.json`, this report.
Next: AH Chikitsasthana 13–22 in same pipeline.
