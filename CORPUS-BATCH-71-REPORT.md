# Corpus Batch 71 — Ashtanga Hridaya Uttarasthana 1–8

Date: 2026-12-25. Local only, **not pushed** (held for mega-landing).
Brihat Trayi only. Charaka files untouched; `manifest:update` re-run at
end. Pipeline: `docs/tei-import-pipeline.md` (batch 58), following
batch 70 (Kalpasiddhisthana 1–6, sthana closed). Manifest sthana id
`uttarasthana`, code `UT` (IDs `AH.UT.<ch>.<verse>`); SARIT Part 6 =
Uttarasthana, 40 chapters.

## Sources actually retrieved

1. **Primary: SARIT TEI** `astangahrdayasamhita.xml` from
   github.com/sarit/SARIT-corpus (Das & Emmerick e-text 1997 / print
   1998, TEI by Mahoney/SARIT, **CC BY-SA 3.0**), retrieved 2026-12-25
   (identical copy to batches 66–70). Part 6 = Uttarasthana,
   `lg[@type=stanza]/l` half-verse markup, labels `Ah.6.<ch>.NNNa/c`,
   printed verse numbers, compound hyphens, variant notes.
2. **Cross-check: Sushruta Project eTexts**
   `sushrutaproject.github.io/eTexts/eHrdaya/assets/tei/astangahrdaya-mula.xml`
   (**CC0**, vedotpatti.in/NIIMH-derived, Kunte et al. 1939),
   retrieved 2026-12-25 (identical copy to batches 66–70) — chapter
   titles/main sequence only (known flaw: commentary phrases
   interleaved and dashed redactions in mula file; see pipeline doc).

Converter is the batch-70-verified converter (regenerating AH Parts
1–4 reproduced 5,069/5,105 records; mismatches were known special
cases). No stray Latin/digits in generated Devanagari for UT.1–8.

## Chapters delivered (complete drafts, new files)

| Ch | Title | Records | Main sequence | SARIT extra/half |
|---|---|---|---|---|
| UT.1 | Balopacaraniyadhyaya | 50 | 1..49 | 49ū̆ab |
| UT.2 | Balamayapratisedhadhyaya | 79 | 1..77 (77 as 77ef, 3 lines) | 61+(1), 61+(2) |
| UT.3 | Balagrahapratisedhadhyaya | 62 | 1..60 | 29+1ab, 60ū̆ab |
| UT.4 | Bhutavijnaniyadhyaya | 44 | 1..44 | — |
| UT.5 | Bhutapratisedhadhyaya | 53 | 1..53 (18/19/20 as 18d/19d/20d, 4 lines) | — |
| UT.6 | Unmadapratisedhadhyaya | 61 | 1..60 | 50+(1)ab |
| UT.7 | Apasmarapratisedhadhyaya | 37 | 1..37 | — |
| UT.8 | Vartmarogavijnaniyadhyaya | 28 | 1..27 | 27ū̆ab |

Total **414 records (407 main-sequence + 7 extra/half)**. Main
sequence gapless 1..N in every chapter. Extra/half verses retained in
sequence, `verse_number` verbatim, ID suffix `+`→`plus`, parentheses
dropped, `ū̆`→`u` (e.g. `AH.UT.1.49uab`, `AH.UT.2.61plus1`,
`AH.UT.3.29plus1ab`, `AH.UT.6.50plus1ab`, `AH.UT.8.27uab`), each
flagged in `notes` pending NSP 1939 print confirmation — not
renumbered into the canonical sequence.

Devanagari by deterministic IAST transliteration (hyphens joined,
avagraha joined), `pada_breaks` = TEI half-verse lines,
transliteration keeps SARIT hyphens, variant notes preserved in
per-verse `notes` (234 variant notes across UT.1–8:
28/32/41/31/33/41/17/11 per chapter), meter generic `Padya` (not
individually scanned), `verification_status: draft` throughout,
provenance + licensing flag in every file. No translation copied or
added.

## Ashtanga Hridaya progress

Sutrasthana 30/30 (1,691 records) + Sharirasthana 6/6 (570) +
Nidanasthana 16/16 (796) + Chikitsasthana 22/22 (2,048) +
Kalpasiddhisthana 6/6 (314) + Uttarasthana 8/40 (414) =
**88/120 chapters, 5,833 records**, all draft pending NSP 1939 print
verification. Remaining: Uttarasthana 32 chapters (9–40).

## Flagged

- Gadya opening/closing formulae and colophons are absent from
  SARIT stanza markup — not supplied from memory (same as batches
  58–70).
- **Title divergence (title follows eTexts/received, noted in
  `summary_note`):** UT.4 SARIT head `bhūta-vidyā-jñānādhyāyaḥ` vs
  eTexts `bhūta-vijñānīyādhyāyaḥ`. UT.2/UT.3 eTexts heads spell
  `pratiśedha` (ś) where SARIT has `pratiṣedha` — SARIT spelling kept
  in titles.
- **Main-sequence suffix verses retained verbatim and flagged:**
  UT.2.77ef (3 TEI lines, labels 077a/c/e — closing verse on
  earth-eating disorders), UT.5.18d/19d/20d (4 TEI lines each —
  long-metre dhupa/ghrita verses: bhutarava and mahabhutarava
  formulations). Pada_breaks are the TEI lines; confirm line
  division against NSP 1939 print.
- Extra/half verses (UT.1.49ū̆ab closing half on speech clarity,
  UT.2.61+(1)/(2) dentition verses, UT.3.29+1ab, UT.3.60ū̆ab
  closing half, UT.6.50+(1)ab fright-therapy half, UT.8.27ū̆ab
  closing half) retained verbatim and flagged — confirm against
  NSP 1939 print whether any belong in the main text.
- Word spacing as sourced, print may join — flagged in pipeline
  doc, not emended.

## Validation

- QA: lg units = records per chapter; main 1..N gapless; no
  Latin/digits in Devanagari; no duplicate IDs (414 new unique;
  ID pattern `AH.UT.<ch>.[A-Za-z0-9-]+`); pada_breaks = Devanagari
  lines = transliteration lines; first/last/extra verses
  spot-checked against TEI raw (UT.1.1, UT.1.49ū̆ab, UT.2.61+(1),
  UT.2.77ef, UT.3.29+1ab, UT.5.18d, UT.6.50+(1)ab, UT.8.27ū̆ab).
- `npm run manifest:update` → 211 chapter files, **15,379 shlokas**
  indexed (14,965 + 414).
- `npm run validate` → **PASS** (all draft, Q-Bank 21).
- `node tests/run-tests.mjs` → **28 passed**.

## Files for landing

`data/samhita/ashtanga-hridaya/uttarasthana/chapter-01..08.json`,
`data/manifest.json`, `data/qbank/manifest.json`, this report.
Next: AH Uttarasthana 9–…, same pipeline.
