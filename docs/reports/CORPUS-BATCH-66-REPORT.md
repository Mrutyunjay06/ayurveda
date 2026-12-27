# Corpus Batch 66 — Ashtanga Hridaya Chikitsasthana 1–6

Date: 2026-12-25. Local only, **not pushed** (held for mega-landing).
Brihat Trayi only. Charaka files untouched; `manifest:update` re-run at
end. Pipeline: `docs/tei-import-pipeline.md` (batch 58), following
batch 65 (NI.9–16, Nidanasthana closed). Sthana code `CI`
(IDs `AH.CI.<ch>.<verse>`).

## Sources actually retrieved

1. **Primary: SARIT TEI** `astangahrdayasamhita.xml` from
   github.com/sarit/SARIT-corpus (Das & Emmerick e-text 1997 / print
   1998, TEI by Mahoney/SARIT, **CC BY-SA 3.0**), retrieved 2026-12-25
   (HTTP 200, 2,995,470 bytes). Part 4 = Chikitsasthana, 22 chapters,
   `lg[@type=stanza]/l` half-verse markup, labels `Ah.4.<ch>.NNNa/c`,
   printed verse numbers, compound hyphens, variant notes.
2. **Cross-check: Sushruta Project eTexts**
   `sushrutaproject.github.io/eTexts/eHrdaya/assets/tei/astangahrdaya-mula.xml`
   (**CC0**, vedotpatti.in/NIIMH-derived, Kunte et al. 1939), retrieved
   2026-12-25 (HTTP 200, 1,968,727 bytes) — chapter titles/main
   sequence only (known flaw: commentary phrases interleaved and
   dashed redactions in mula file; see pipeline doc). Fuller eTexts
   heads preferred, both noted in `summary_note`: CI.1 SARIT
   `jvaracikitsādhyāya` vs eTexts `jvaracikitsitādhyāya`; CI.5 SARIT
   `rājayakṣmacikitsitādhyāya` vs eTexts
   `rājayakṣmādicikitsitādhyāya`; CI.6 SARIT
   `chardyādicikitsitādhyāya` vs eTexts
   `cardihṛdrogatṛṣṇācikitsitādhyāya` (title follows eTexts, `cardi`
   normalised to `chhardi`). Heads agree for CI.2, CI.3, CI.4.

Converter verified before use: regenerating AH Nidanasthana (796
records) and Sharirasthana (570) from the same TEI reproduced existing
transliteration, Devanagari and verse numbers exactly for all 1,366
records (0 mismatches after the fix below). One converter fix this batch: printed verse
tokens (`|| N ||`) are now stripped on **every** TEI line, not only
the last — required for multi-line verses (CI.3.58, tokens
58a/58b/58c/58d) and the CI.6.25 `sic` unit; this also removed the
6 multi-line mismatches seen in the first verification pass, after
which verification was 1,366/1,366 exact.

## Chapters delivered (complete drafts, new files)

| Ch | Title | Records | Main sequence | SARIT extra/half |
|---|---|---|---|---|
| CI.1 | Jvarachikitsitadhyaya | 180 | 1..177 (48 as 48ab half) | 100-1+1ab, 148+1, 148+2ab |
| CI.2 | Raktapittachikitsitadhyaya | 53 | 1..50 | 9-1+1, 9-1+2, 49-1+1 |
| CI.3 | Kasachikitsitadhyaya | 181 | 1..180 (59 as 59ab half) | 57ū̆ab |
| CI.4 | Shvasahidhmachikitsitadhyaya | 60 | 1..59 | 59ū̆ab |
| CI.5 | Rajayakshmadichikitsitadhyaya | 85 | 1..83 | 5+(1)ab, 83ū̆ab |
| CI.6 | Chhardihridrogatrishnachikitsitadhyaya | 89 | 1..84 | 22ū̆ab, 24+1, 33+(1), 33+(1ū̆)ab, 84ū̆ab |

Total **648 records (633 main-sequence positions + 15 extra/half)**.
Main sequence gapless 1..N in every chapter, counting the two
main-position half-verses (CI.1.48ab, CI.3.59ab — same treatment as
AH.SA.3.82ab / AH.SU.22.13ab precedents). Extra/half verses retained
in sequence, `verse_number` verbatim, ID suffix `+`→`plus`,
parentheses dropped, `ū̆`→`u` (e.g. `AH.CI.1.100-1plus1ab`,
`AH.CI.6.33plus1uab`), each flagged in `notes` pending NSP 1939 print
confirmation — not renumbered into the canonical sequence.

Devanagari by deterministic IAST transliteration (hyphens joined,
avagraha joined), `pada_breaks` = TEI half-verse lines,
transliteration keeps SARIT hyphens, variant notes preserved in
per-verse `notes` (192 variant notes across CI.1–6), meter generic
`Padya` (not individually scanned), `verification_status: draft`
throughout, provenance + licensing flag in every file. No translation
copied or added.

## Ashtanga Hridaya progress

Sutrasthana 30/30 (1,691 records) + Sharirasthana 6/6 (570) +
Nidanasthana 16/16 (796) + Chikitsasthana 6/22 (648) =
**58/120 chapters, 3,705 records**, all draft pending NSP 1939 print
verification.

## Flagged

- Gadya opening/closing formulae and colophons are absent from SARIT
  stanza markup — not supplied from memory (same as batches 58–65).
- **CI.6.25 `sic` unit:** SARIT prints `|| 25 sic ? ||` on the first
  half-verse and `|| 26 sic ? ||` on the second (labels
  Ah.4.6.025a/c), and the second half-verse
  (`tailaṃ ca lavaṇaiḥ siddhaṃ…`) is duplicated as 26cd in the next
  record (CI.6.26). eTexts units 25 and 26 are each a single
  half-verse with commentary redactions. Retained verbatim as verse
  25 in the main sequence (restoring 1..84 gapless), flagged in
  `notes`, not emended — confirm verse division against NSP 1939
  print.
- CI.1.48ab and CI.3.59ab are single-line half-verses sitting in the
  main sequence at positions 48 and 59 (no 48cd/59cd unit follows);
  retained verbatim and flagged.
- CI.3.58 is a four-line verse (labels Ah.4.3.058a–d, printed
  58a–58d), retained as one record `AH.CI.3.58` with four pada_breaks.
- CI.6.24+1 is the rubric line `iti chardi-cikitsitam atha
  hṛd-roga-cikitsitam` as sourced — retained and flagged, not counted
  in main numbering.
- Title variants CI.1/5/6 above; word spacing as sourced, print may
  join — flagged in pipeline doc, not emended.

## Validation

- QA: lg units = records per chapter; main 1..N gapless (incl.
  48ab/59ab half positions, CI.6.25 as 25); no Latin/digits in
  Devanagari; no duplicate IDs (648 unique, ID pattern
  `AH.CI.<ch>.[A-Za-z0-9-]+`); pada_breaks = Devanagari lines =
  transliteration lines; first/last/extra verses spot-checked
  against TEI raw (CI.1.1, CI.1.177, CI.2.49-1+1, CI.3.58, CI.6.25/26,
  CI.6.84ū̆ab).
- `npm run manifest:update` → 181 chapter files, **13,251 shlokas**
  indexed (12,603 + 648).
- `npm run validate` → **PASS** (all draft, Q-Bank 21).
- `node tests/run-tests.mjs` → **28 passed**.

## Files for landing

`data/samhita/ashtanga-hridaya/chikitsasthana/chapter-01..06.json`,
`data/manifest.json`, `data/qbank/manifest.json`, this report.
Next: AH Chikitsasthana 7–22 in same pipeline.
