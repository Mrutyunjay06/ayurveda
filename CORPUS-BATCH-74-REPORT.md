# Corpus Batch 74 — Ashtanga Hridaya Uttarasthana 25–32

Date: 2026-12-25. Local only, **not pushed** (held for mega-landing).
Brihat Trayi only. Charaka files untouched; `manifest:update` re-run at
end. Pipeline: `docs/tei-import-pipeline.md` (batch 58), following
batch 73 (Uttarasthana 17–24). Manifest sthana id `uttarasthana`, code
`UT` (IDs `AH.UT.<ch>.<verse>`); SARIT Part 6 = Uttarasthana,
40 chapters.

## Sources actually retrieved

1. **Primary: SARIT TEI** `astangahrdayasamhita.xml` from
   github.com/sarit/SARIT-corpus (Das & Emmerick e-text 1997 / print
   1998, TEI by Mahoney/SARIT, **CC BY-SA 3.0**), retrieved 2026-12-25
   (identical copy to batches 66–73). Part 6 = Uttarasthana,
   `lg[@type=stanza]/l` half-verse markup, labels `Ah.6.<ch>.NNNa/c`,
   printed verse numbers, compound hyphens, variant notes.
2. **Cross-check: Sushruta Project eTexts**
   `sushrutaproject.github.io/eTexts/eHrdaya/assets/tei/astangahrdaya-mula.xml`
   (**CC0**, vedotpatti.in/NIIMH-derived, Kunte et al. 1939),
   retrieved 2026-12-25 (identical copy to batches 66–73) — chapter
   titles/main sequence only (known flaw: commentary phrases
   interleaved and dashed redactions in mula file; see pipeline doc).

Converter is the batch-70-verified converter (re-checked this batch
against all 13,312 existing AH pada lines: 3 mismatches, all in
earlier sthanas — `pāṭḥā` visarga and `l̐` candrabindu cases, neither
occurring in UT.25–32). No stray Latin/digits in generated Devanagari
for UT.25–32.

## Chapters delivered (complete drafts, new files)

| Ch | Title | Records | Main sequence | SARIT extra/half |
|---|---|---|---|---|
| UT.25 | Vranapratisedhadhyaya | 68 | 1..67 (67 as 67d, 4 lines) | 67+1 |
| UT.26 | Sadyovranapratisedhadhyaya | 59 | 1..57 | 48-1+1, 57ū̆ab |
| UT.27 | Bhangapratisedhadhyaya | 41 | 1..41 (35 as 35ef, 3 lines) | — |
| UT.28 | Bhagandarapratisedhadhyaya | 44 | 1..44 | — |
| UT.29 | Granthyarbudashlipadapachinadivijnaniyadhyaya | 31 | 1..31 (31 as 31ef, 3 lines) | — |
| UT.30 | Granthyarbudashlipadapachinadipratisedhadhyaya | 46 | 1..40 (31 as 31ef, 3 lines) | 8-1+(1)ab, 8-1+(2), 8-1+(3), 14+(1), 16+(1), 16+(2)ab |
| UT.31 | Kshudrarogavijnaniyadhyaya | 34 | 1..33 | 33+(1)ab |
| UT.32 | Kshudrarogapratisedhadhyaya | 34 | 1..33 (5 as 5ef, 3 lines; 31 as 31d, 4 lines) | 33ū̆ab |

Total **357 records (346 main-sequence + 11 extra/half)**. Main
sequence gapless 1..N in every chapter. Extra/half verses retained in
sequence, `verse_number` verbatim, ID suffix `+`→`plus`, parentheses
dropped, `ū̆`→`u` (e.g. `AH.UT.25.67plus1`, `AH.UT.26.48-1plus1`,
`AH.UT.26.57uab`, `AH.UT.30.8-1plus1ab`, `AH.UT.30.14plus1`,
`AH.UT.30.16plus2ab`, `AH.UT.31.33plus1ab`, `AH.UT.32.33uab`), each
flagged in `notes` pending NSP 1939 print confirmation — not
renumbered into the canonical sequence.

Devanagari by deterministic IAST transliteration (hyphens joined,
avagraha joined), `pada_breaks` = TEI half-verse lines,
transliteration keeps SARIT hyphens, variant notes preserved in
per-verse `notes` (206 variant notes across UT.25–32:
41/36/28/29/17/24/16/15 per chapter), meter generic `Padya` (not
individually scanned), `verification_status: draft` throughout,
provenance + licensing flag in every file. No translation copied or
added.

## Ashtanga Hridaya progress

Sutrasthana 30/30 (1,691 records) + Sharirasthana 6/6 (570) +
Nidanasthana 16/16 (796) + Chikitsasthana 22/22 (2,048) +
Kalpasiddhisthana 6/6 (314) + Uttarasthana 32/40 (1,603) =
**112/120 chapters, 7,022 records**, all draft pending NSP 1939 print
verification. Remaining: Uttarasthana 8 chapters (33–40).

## Flagged

- Gadya opening/closing formulae and colophons are absent from
  SARIT stanza markup — not supplied from memory (same as batches
  58–73).
- **Title divergences (title follows eTexts/received, noted in
  `summary_note`):** UT.25 SARIT head
  `vraṇavijñanīyapratiṣedhādhyāyaḥ` vs eTexts
  `vranapratiśedhādhyāyaḥ` (n/ś spellings) — received Vranapratisedha
  used; UT.27 SARIT head `Athabhaṅgapratiṣedhādhyāyaḥ` (atha joined);
  UT.28 SARIT head `bhaṅgadarapratiṣedhādhyāyaḥ` (apparently for
  bhagandara) vs eTexts `bhagandarapratiṣedhādhyāyaḥ`; UT.29 SARIT
  head `...nāḍīvijñānādhyāyaḥ` vs eTexts `...nāḍīvijñānīyādhyāyaḥ`;
  UT.31 SARIT head `kṣudrarogavijñānādhyāyaḥ` vs eTexts
  `kṣudrarogavijñānīyādhyāyaḥ`. UT.26/30/32 heads agree in substance
  (eTexts n/ś spellings aside).
- **Main-sequence suffix verses retained verbatim and flagged:**
  UT.25.67d (4 TEI lines, labels 067a/b/c/d — jatyadi-type ghrita),
  UT.27.35ef, UT.29.31ef, UT.30.31ef, UT.32.5ef (each 3 TEI lines,
  labels a/c/e), UT.32.31d (4 TEI lines — kumkuma-based complexion
  preparation). Pada_breaks are the TEI lines; confirm line division
  against NSP 1939 print.
- Extra/half verses (UT.25's closing 67+1; UT.26's 48-1+1 and
  closing half-verse 57ū̆ab, 1 line; UT.30's six extras, two of them
  1-line half-verses 8-1+(1)ab and 16+(2)ab; UT.31's closing
  33+(1)ab, 1 line; UT.32's closing 33ū̆ab, 1 line) retained
  verbatim and flagged — confirm against NSP 1939 print whether any
  belong in the main text.
- **UT.30.16+(1) line 1 reads `k ptair`** in SARIT (apparently for
  `kḷptair bhallātakaiḥ`) — retained as sourced in transliteration
  and Devanagari (क् प्तैर्), flagged in per-verse `notes`, not
  emended.
- Word spacing as sourced, print may join — flagged in pipeline
  doc, not emended.

## Validation

- QA: lg units = records per chapter; main 1..N gapless; no
  Latin/digits in Devanagari; no duplicate IDs (357 new unique;
  ID pattern `AH.UT.<ch>.[A-Za-z0-9-]+`); pada_breaks = Devanagari
  lines = transliteration lines; first/last/extra verses
  spot-checked against TEI raw (UT.25.1, UT.25.67d, UT.25.67+1,
  UT.26.57ū̆ab, UT.28.44, UT.30.8-1+(1)ab, UT.30.16+(1),
  UT.31.33+(1)ab, UT.32.31d, UT.32.33ū̆ab).
- `npm run manifest:update` → 235 chapter files, **16,568 shlokas**
  indexed (16,211 + 357).
- `npm run validate` → **PASS** (all draft, Q-Bank 21).
- `node tests/run-tests.mjs` → **28 passed**.

## Files for landing

`data/samhita/ashtanga-hridaya/uttarasthana/chapter-25..32.json`,
`data/manifest.json`, `data/qbank/manifest.json`, this report.
Next: AH Uttarasthana 33–40, same pipeline — closes Ashtanga Hridaya
120/120.
