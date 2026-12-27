# Corpus Batch 68 — Ashtanga Hridaya Chikitsasthana 13–17

Date: 2026-12-25. Local only, **not pushed** (held for mega-landing).
Brihat Trayi only. Charaka files untouched; `manifest:update` re-run at
end. Pipeline: `docs/tei-import-pipeline.md` (batch 58), following
batch 67 (CI.7–12). Sthana code `CI` (IDs `AH.CI.<ch>.<verse>`).

## Sources actually retrieved

1. **Primary: SARIT TEI** `astangahrdayasamhita.xml` from
   github.com/sarit/SARIT-corpus (Das & Emmerick e-text 1997 / print
   1998, TEI by Mahoney/SARIT, **CC BY-SA 3.0**), retrieved 2026-12-25
   (HTTP 200, 2,995,470 bytes; identical to batch 66/67 copy). Part 4 =
   Chikitsasthana, 22 chapters, `lg[@type=stanza]/l` half-verse markup,
   labels `Ah.4.<ch>.NNNa/c`, printed verse numbers, compound hyphens,
   variant notes.
2. **Cross-check: Sushruta Project eTexts**
   `sushrutaproject.github.io/eTexts/eHrdaya/assets/tei/astangahrdaya-mula.xml`
   (**CC0**, vedotpatti.in/NIIMH-derived, Kunte et al. 1939), retrieved
   2026-12-25 (HTTP 200, 1,968,727 bytes; identical to batch 66/67 copy) —
   chapter titles/main sequence only (known flaw: commentary phrases
   interleaved and dashed redactions in mula file; see pipeline doc).
   Heads agree for CI.13–17 (eTexts CI.13 head spells
   `vidradhivṛddhicikitśita`; SARIT/received `…cikitsita` followed).

Converter verified before use: regenerating existing AH Chikitsasthana
1–12 from the same TEI reproduced existing transliteration, Devanagari
and verse numbers for 1,268/1,269 records (sole mismatch the known
CI.6.25 `sic` special case).

## Chapters delivered (complete drafts, new files)

| Ch | Title | Records | Main sequence | SARIT extra/half |
|---|---|---|---|---|
| CI.13 | Vidradhivriddhichikitsitadhyaya | 65 | 1..51 | 27+1..27+6, 27+7d, 27+8d, 27+9, 47+1, 51+1d, 51+2, 51+3, 51+4 |
| CI.14 | Gulmachikitsitadhyaya | 130 | 1..129 (39 as 39ab half) | 129ū̆ab |
| CI.15 | Udarachikitsitadhyaya | 132 | 1..131 | 131ū̆ab |
| CI.16 | Pandurogachikitsitadhyaya | 58 | 1..57 | 57+1 |
| CI.17 | Shvayathuchikitsitadhyaya | 45 | 1..42 (17 as 17ab half) | 8+1, 8+2, 37+1 |

Total **430 records (410 main-sequence positions + 20 extra/half)**.
Main sequence gapless 1..N in every chapter, counting the two
main-position half-verses (CI.14.39ab, CI.17.17ab — same treatment as
CI.1.48ab / CI.9.48ab precedents). Extra/half verses retained in
sequence, `verse_number` verbatim, ID suffix `+`→`plus`, parentheses
dropped, `ū̆`→`u` (e.g. `AH.CI.13.27plus7d`, `AH.CI.14.129uab`,
`AH.CI.16.57plus1`), each flagged in `notes` pending NSP 1939 print
confirmation — not renumbered into the canonical sequence.

Devanagari by deterministic IAST transliteration (hyphens joined,
avagraha joined), `pada_breaks` = TEI half-verse lines,
transliteration keeps SARIT hyphens, variant notes preserved in
per-verse `notes` (82 variant notes across CI.13–17), meter generic
`Padya` (not individually scanned), `verification_status: draft`
throughout, provenance + licensing flag in every file. No translation
copied or added.

## Ashtanga Hridaya progress

Sutrasthana 30/30 (1,691 records) + Sharirasthana 6/6 (570) +
Nidanasthana 16/16 (796) + Chikitsasthana 17/22 (1,699) =
**69/120 chapters, 4,756 records**, all draft pending NSP 1939 print
verification.

## Flagged

- Gadya opening/closing formulae and colophons are absent from SARIT
  stanza markup — not supplied from memory (same as batches 58–67).
- **CI.13 extra block is large** (14 records after vv.27/47/51,
  including the 27+9 "na putrāya na ca bhrātre" secrecy verse and
  vardhma lepa verses after 51); all retained verbatim and flagged —
  confirm against NSP 1939 print whether any belong in the main text.
- CI.13.51+1d SARIT line contains a dashed gap
  (`kāñjika-toya-----mathitaiś`); retained verbatim in transliteration
  and Devanagari, flagged in `notes` — missing syllables not supplied.
- CI.14.39ab and CI.17.17ab are single-line half-verses sitting in the
  main sequence at positions 39 and 17 (no cd unit follows); retained
  verbatim and flagged.
- Multi-line verses retained as one record each with TEI-line
  pada_breaks, flagged in `notes`: CI.13.27+7d, 27+8d, 51+1d
  (4 lines each); CI.14.31 (3 lines), CI.14.35–38 (4 lines);
  CI.17.16 (3 lines), CI.17.42 (4 lines).
- Title spelling CI.13 above; word spacing as sourced, print may join —
  flagged in pipeline doc, not emended.

## Validation

- QA: lg units = records per chapter; main 1..N gapless (incl.
  39ab/17ab half positions); no Latin/digits in Devanagari; no
  duplicate IDs (430 unique, ID pattern `AH.CI.<ch>.[A-Za-z0-9-]+`);
  pada_breaks = Devanagari lines = transliteration lines; first/last/
  extra verses spot-checked against TEI raw (CI.13.1, CI.13.51+4,
  CI.14.39ab, CI.15.131ū̆ab, CI.16.57+1, CI.17.42).
- `npm run manifest:update` → 192 chapter files, **14,302 shlokas**
  indexed (13,872 + 430).
- `npm run validate` → **PASS** (all draft, Q-Bank 21).
- `node tests/run-tests.mjs` → **28 passed**.

## Files for landing

`data/samhita/ashtanga-hridaya/chikitsasthana/chapter-13..17.json`,
`data/manifest.json`, `data/qbank/manifest.json`, this report.
Next: AH Chikitsasthana 18–22 closes the sthana, same pipeline.
