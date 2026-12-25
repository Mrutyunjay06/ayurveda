# Corpus Batch 58 — Ashtanga Hridaya TEI pipeline pilot, Sutrasthana 1–6

Date: 2026-12-25. Local only, **not pushed** (held for mega-landing).
Brihat Trayi only. Charaka files untouched (concurrent Nidanasthana
translation); `manifest:update` re-run at end.

## What existed / replaced

- `data/samhita/ashtanga-hridaya/sutrasthana/chapter-01.json`: sample
  subset, 4 verses (AH.SU.1.1, 1.2, 1.6, 1.14), `is_sample_subset: true`,
  incl. a Phase-2 placeholder translation on 1.1.
- `chapter-02.json`: sample subset, 2 verses (AH.SU.2.1–2).
- Both replaced with complete chapters; curated `exam_tags` /
  `high_yield_hooks` preserved by ID; placeholder translation dropped
  (no modern translation copied or added anywhere in this batch).
- Chapters 3–6 are new files. Manifest codes already correct:
  grantha `ashtanga-hridaya` / `AH`, sthana `sutrasthana` / `SU`.

## Sources actually retrieved

1. **Primary: SARIT TEI** `astangahrdayasamhita.xml` from
   github.com/sarit/SARIT-corpus (Das & Emmerick e-text 1997 / print
   1998, TEI by Mahoney/SARIT, **CC BY-SA 3.0**). Clean
   `lg[@type=stanza]/l` half-verse markup with labels `Ah.1.<ch>.NNNa/c`,
   printed verse numbers, compound hyphens, variant notes.
2. **Cross-check: Sushruta Project eTexts**
   `sushrutaproject.github.io/eTexts/eHrdaya/assets/tei/astangahrdaya-mula.xml`
   (**CC0**, vedotpatti.in/NIIMH-derived, print Kunte et al. 1939).
   Finding: its mula file interleaves commentary introduction phrases
   and dashed redactions where commentary interrupted verses, and seg
   numbering restarts at varga headings — so SARIT is primary, eTexts
   used for chapter titles/main-sequence sanity check only. Re-inspect
   eTexts Sushruta/AS files for the same flaw before reuse.

Pipeline documented for Sushruta/AS reuse in
`docs/tei-import-pipeline.md` (source choice, numbering of extras,
IAST→Devanagari rules, QA checklist).

## Chapters delivered (complete drafts)

| Ch | Title | Records | Main 1..N | SARIT extra/half |
|---|---|---|---|---|
| SU.1 | Ayuskamiyadhyaya | 50 | 48 | 29+(1), 48ū̆ |
| SU.2 | Dinacharyadhyaya | 51 | 48 | 5-1+1, 38+1, 47+1 |
| SU.3 | Ritucharyadhyaya | 59 | 58 | 58ū̆ |
| SU.4 | Roganutpadaniyadhyaya | 37 | 36 | 2+1 |
| SU.5 | Dravadravyavijnaniyadhyaya | 90 | 84 | 12+1, 28+1ab, 53-1+1, 61-1+1, 65-1+1, 80-1+1 |
| SU.6 | Annasvarupavijnaniyadhyaya | 186 | 172 | 16+1, 18-1+1, 26-1+1, 33+1, 40+1, 54-1+1, 67-1+1, 98-1+1, 129-1+1, 133+1, 139-1+1, 140-1+1, 140-1+2, 160-1+1 |

Total **473 records (446 main + 27 extra/half)**. Extra/half verses
retained in sequence, `verse_number` verbatim, ID suffix `+`→`plus`,
`ū̆`→`u` (e.g. `AH.SU.1.29plus1`, `AH.SU.6.140-1plus2`, `AH.SU.1.48u`),
each flagged in `notes` pending NSP 1939 print confirmation — not
silently renumbered into the canonical sequence.

Devanagari by deterministic IAST transliteration (hyphens joined,
avagraha joined: नमोऽस्तु), `pada_breaks` = TEI half-verse lines,
transliteration keeps SARIT hyphens, variant notes preserved in
per-verse `notes` (127 variant notes across SU.1–6), meter generic
`Padya` (not individually scanned), `verification_status: draft`
throughout, provenance + licensing flag in every file.

## Flagged

- Gadya opening/closing formulae and colophons are absent from SARIT
  stanza markup — stated in SU.1 `summary_note`, not supplied from memory.
- AH.SU.1.2 SARIT `āyuḥ-kāmayamānena` vs sample/print
  `āyuḥ kāmayamānena`; AH.SU.1.14 `te ca` vs `te tu` — noted per-verse.
- SU.5 SARIT head `Dravyavijñānīya` vs received
  `Dravadravyavijñānīya` (eTexts head agrees with received) — noted.
- Word spacing as sourced (`ity adhyāya` → इत्य् अध्याय,
  `param ādaraḥ`); print may join — flagged in pipeline doc, not emended.
- `tests/run-tests.mjs`: two tests hardcoded the old AH.SU.1.1 sample
  placeholder translation; updated to assert the complete draft chapter
  instead (disclosed app-test change, same pattern as earlier batches).

## Validation

- `npm run manifest:update` → 129 chapter files, **10,019 shlokas**
  indexed (Charaka 120 ch/9,540; AH 6 ch/473; Sushruta sample 2/5;
  Sangraha stub 1/1) at time of run; re-run at end for concurrent work.
- `npm run validate` → **PASS** (all draft, Q-Bank 21).
- `node tests/run-tests.mjs` → **28 passed**.

## Files for landing

`data/samhita/ashtanga-hridaya/sutrasthana/chapter-01..06.json`,
`docs/tei-import-pipeline.md`, `tests/run-tests.mjs`,
`data/manifest.json`, `data/qbank/manifest.json`, this report.
Next: AH SU.7–12 in same pipeline.
