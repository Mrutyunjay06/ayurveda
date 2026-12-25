# Corpus Batch 70 — Ashtanga Hridaya Kalpasiddhisthana 1–6 (sthana closed)

Date: 2026-12-25. Local only, **not pushed** (held for mega-landing).
Brihat Trayi only. Charaka files untouched; `manifest:update` re-run at
end. Pipeline: `docs/tei-import-pipeline.md` (batch 58), following
batch 69 (CI.18–22). Manifest sthana id `kalpasiddhisthana`, code `KS`
(IDs `AH.KS.<ch>.<verse>`); SARIT Part 5 head is `Kalpasthānam`,
eTexts head `Kalpasiddhisthāna` — manifest id/code kept as declared.

## Sources actually retrieved

1. **Primary: SARIT TEI** `astangahrdayasamhita.xml` from
   github.com/sarit/SARIT-corpus (Das & Emmerick e-text 1997 / print
   1998, TEI by Mahoney/SARIT, **CC BY-SA 3.0**), retrieved 2026-12-25
   (2,995,470 bytes; identical copy to batches 66–69). Part 5 =
   Kalpasthana, 6 chapters, `lg[@type=stanza]/l` half-verse markup,
   labels `Ah.5.<ch>.NNNa/c`, printed verse numbers, compound
   hyphens, variant notes.
2. **Cross-check: Sushruta Project eTexts**
   `sushrutaproject.github.io/eTexts/eHrdaya/assets/tei/astangahrdaya-mula.xml`
   (**CC0**, vedotpatti.in/NIIMH-derived, Kunte et al. 1939),
   retrieved 2026-12-25 (1,968,727 bytes; identical copy to batches
   66–69) — chapter titles/main sequence only (known flaw: commentary
   phrases interleaved and dashed redactions in mula file; see
   pipeline doc).

Converter verified before use: regenerating existing AH Parts 1–4
(Sutra/Shariras/Nidana/Chikitsa, 5,105 records) from the same TEI
reproduced existing transliteration, Devanagari and verse numbers for
5,069/5,105 records; the 36 mismatches are known special cases absent
from Kalpasiddhisthana (multi-line verses with pada-letter verse
suffixes, `l̐` candrabindu, the CI.6.25 `sic` unit, one single-line
extra without `|| N ||`).

## Chapters delivered (complete drafts, new files)

| Ch | Title | Records | Main sequence | SARIT extra/half |
|---|---|---|---|---|
| KS.1 | Vamanakalpadhyaya | 47 | 1..47 | — |
| KS.2 | Virecanakalpadhyaya | 66 | 1..62 | 19+1ab, 22-1+1ab, 30-1+1, 61ū̆ab |
| KS.3 | Vamanavirecanavyapatsiddhyadhyaya | 39 | 1..39 | — |
| KS.4 | Bastikalpadhyaya | 73 | 1..73 | — |
| KS.5 | Bastivyapatsiddhyadhyaya | 54 | 1..54 | — |
| KS.6 | Dravyakalpadhyaya | 35 | 1..29 | 4+(1), 4+(2)ab, 17-1+1, 25-1+(1), 25-1+(2)ab, 29ū̆ab |

Total **314 records (304 main-sequence + 10 extra/half)**. Main
sequence gapless 1..N in every chapter. Extra/half verses retained in
sequence, `verse_number` verbatim, ID suffix `+`→`plus`, parentheses
dropped, `ū̆`→`u` (e.g. `AH.KS.2.19plus1ab`, `AH.KS.2.61uab`,
`AH.KS.6.4plus1`, `AH.KS.6.25-1plus2ab`, `AH.KS.6.29uab`), each
flagged in `notes` pending NSP 1939 print confirmation — not
renumbered into the canonical sequence. Note KS.6 main sequence ends
at 29 with the extra half-verse 29ū̆ab as the closing record; there is
no main v.30 in SARIT.

Devanagari by deterministic IAST transliteration (hyphens joined,
avagraha joined), `pada_breaks` = TEI half-verse lines,
transliteration keeps SARIT hyphens, variant notes preserved in
per-verse `notes` (199 variant notes across KS.1–6: 33/31/27/47/35/26
per chapter), meter generic `Padya` (not individually scanned),
`verification_status: draft` throughout, provenance + licensing flag
in every file. No translation copied or added.

## Kalpasiddhisthana totals (closed 6/6)

**6/6 chapters, 314 records** (47+66+39+73+54+35), all draft pending
NSP 1939 print verification.

## Ashtanga Hridaya progress

Sutrasthana 30/30 (1,691 records) + Sharirasthana 6/6 (570) +
Nidanasthana 16/16 (796) + Chikitsasthana 22/22 (2,048) +
Kalpasiddhisthana 6/6 (314) = **80/120 chapters, 5,419 records**, all
draft pending NSP 1939 print verification. Remaining: Uttarasthana 40.

## Flagged

- Gadya opening/closing formulae and colophons are absent from
  SARIT stanza markup — not supplied from memory (same as batches
  58–69).
- **Title divergences (title follows eTexts/received, noted in
  `summary_note`):** KS.4 SARIT head
  `doṣa-haraṇa-sākalya-basti-kalpādhyāyaḥ` vs eTexts
  `basti-kalpādhyāyaḥ`; KS.6 SARIT head `bheṣaja-kalpādhyāyaḥ` vs
  eTexts `dravya-kalpādhyāyaḥ`. KS.5 SARIT spells `basti`, eTexts
  head `vasti` — SARIT spelling kept.
- KS.2 extra/half verses (19+1ab, 22-1+1ab single-line halves,
  30-1+1 saindhava-pippalimula churna verse, 61ū̆ab) and KS.6
  extra/half verses (4+(1) mantra verse + 4+(2)ab, 17-1+1
  dry-drug doubling verse, 25-1+(1)/(2)ab mana verses, 29ū̆ab
  closing half) retained verbatim and flagged — confirm against
  NSP 1939 print whether any belong in the main text.
- Word spacing as sourced, print may join — flagged in pipeline
  doc, not emended.

## Validation

- QA: lg units = records per chapter; main 1..N gapless; no
  Latin/digits in Devanagari; no duplicate IDs (314 new unique;
  ID pattern `AH.KS.<ch>.[A-Za-z0-9-]+`); pada_breaks = Devanagari
  lines = transliteration lines; first/last/extra verses
  spot-checked against TEI raw (KS.1.1, KS.1.47, KS.2.19+1ab,
  KS.2.61ū̆ab, KS.2.62, KS.4.1, KS.4.73, KS.6.4+(1), KS.6.29ū̆ab).
- `npm run manifest:update` → 203 chapter files, **14,965 shlokas**
  indexed (14,651 + 314).
- `npm run validate` → **PASS** (all draft, Q-Bank 21).
- `node tests/run-tests.mjs` → **28 passed**.

## Files for landing

`data/samhita/ashtanga-hridaya/kalpasiddhisthana/chapter-01..06.json`,
`data/manifest.json`, `data/qbank/manifest.json`, this report.
Next: AH Uttarasthana 1–…, same pipeline.
