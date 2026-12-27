# Corpus Batch 75 — Ashtanga Hridaya Uttarasthana 33–40 (AH complete)

Date: 2026-12-25. Local only, **not pushed** (held for mega-landing).
Brihat Trayi only. Charaka files untouched; `manifest:update` re-run at
end. Pipeline: `docs/tei-import-pipeline.md` (batch 58), following
batch 74 (Uttarasthana 25–32). Manifest sthana id `uttarasthana`, code
`UT` (IDs `AH.UT.<ch>.<verse>`); SARIT Part 6 = Uttarasthana,
40 chapters. **This batch closes Ashtanga Hridaya 120/120.**

## Sources actually retrieved

1. **Primary: SARIT TEI** `astangahrdayasamhita.xml` from
   github.com/sarit/SARIT-corpus (Das & Emmerick e-text 1997 / print
   1998, TEI by Mahoney/SARIT, **CC BY-SA 3.0**), retrieved 2026-12-25
   (identical copy to batches 66–74; one transient 503 on first fetch,
   retry returned the identical file). Part 6 = Uttarasthana,
   `lg[@type=stanza]/l` half-verse markup, labels `Ah.6.<ch>.NNNa/c`,
   printed verse numbers, compound hyphens, variant notes.
2. **Cross-check: Sushruta Project eTexts**
   `sushrutaproject.github.io/eTexts/eHrdaya/assets/tei/astangahrdaya-mula.xml`
   (**CC0**, vedotpatti.in/NIIMH-derived, Kunte et al. 1939),
   retrieved 2026-12-25 (identical copy to batches 66–74) — chapter
   titles/main sequence only (known flaw: commentary phrases
   interleaved and dashed redactions in mula file; see pipeline doc).

Converter is the batch-70-verified converter (re-checked this batch
against all 14,029 existing AH pada lines: 3 mismatches, all in
earlier sthanas — `pāṭḥā` visarga and `l̐` candrabindu cases, neither
occurring in UT.33–40). No stray Latin/digits in generated Devanagari
for UT.33–40.

## Chapters delivered (complete drafts, new files)

| Ch | Title | Records | Main sequence | SARIT extra/half |
|---|---|---|---|---|
| UT.33 | Guhyarogavijnaniyadhyaya | 53 | 1..52 | 52ū̆ab |
| UT.34 | Guhyarogapratisedhadhyaya | 76 | 1..67 | 45-1and1, 45-1+2, 45-1+3, 61-1+1, 61-1+2, 61-1+3, 61-1+4, 61-1+5ab, 63-1+1 |
| UT.35 | Visapratisedhadhyaya | 80 | 1..70 (30 as 30c, 2 lines) | 32+(1)ab, 59+1, 59+2, 59+3, 59+4, 59+5, 70ū̆ab, 70ū̆+1, 70ū̆+2, 70ū̆+3ab |
| UT.36 | Sarpavisapratisedhadhyaya | 94 | 1..93 | 93+1 |
| UT.37 | Kitalutadivisapratisedhadhyaya | 87 | 1..86 (39 as 39ef, 3 lines) | 74+1 |
| UT.38 | Musikalarkavisapratisedhadhyaya | 40 | 1..40 | — |
| UT.39 | Rasayanadhyaya | 185 | 1..181 (41 as 41ef, 3 lines; 80/169/172 as 80d/169d/172d, 4 lines) | 93-1+(1)ab, 95-1+(1)ab, 100+(1)ab, 110+(1) |
| UT.40 | Vajikaranadhyaya | 89 | 1..89 (48 as 48d, 4 lines) | — |

Total **704 records (678 main-sequence + 26 extra/half)**. Main
sequence gapless 1..N in every chapter. Extra/half verses retained in
sequence, `verse_number` verbatim, ID suffix `+`→`plus`, parentheses
dropped, `ū̆`→`u` (e.g. `AH.UT.33.52uab`, `AH.UT.34.45-1and1`,
`AH.UT.34.61-1plus5ab`, `AH.UT.35.32plus1ab`, `AH.UT.35.70uplus3ab`,
`AH.UT.36.93plus1`, `AH.UT.39.110plus1`), each flagged in `notes`
pending NSP 1939 print confirmation — not renumbered into the
canonical sequence.

Devanagari by deterministic IAST transliteration (hyphens joined,
avagraha joined), `pada_breaks` = TEI half-verse lines,
transliteration keeps SARIT hyphens, variant notes preserved in
per-verse `notes` (374 variant notes across UT.33–40:
24/37/35/57/43/22/97/59 per chapter), meter generic `Padya` (not
individually scanned), `verification_status: draft` throughout,
provenance + licensing flag in every file. No translation copied or
added.

## Uttarasthana and Ashtanga Hridaya totals

Uttarasthana **40/40 chapters, 2,307 records** (1,603 through UT.32 +
704 in this batch).

Ashtanga Hridaya **120/120 chapters, 7,726 records**, all draft
pending NSP 1939 print verification:

| Sthana | Chapters | Records |
|---|---|---|
| Sutrasthana | 30/30 | 1,691 |
| Sharirasthana | 6/6 | 570 |
| Nidanasthana | 16/16 | 796 |
| Chikitsasthana | 22/22 | 2,048 |
| Kalpasiddhisthana | 6/6 | 314 |
| Uttarasthana | 40/40 | 2,307 |
| **Total** | **120/120** | **7,726** |

Brihat Trayi status after this batch: Charaka 120/120 (9,540 records),
Ashtanga Hridaya 120/120 (7,726), Sushruta 2/186 sample chapters
(5 records) — Sushruta is the remaining Brihat Trayi text.

## Flagged

- Gadya opening/closing formulae and colophons are absent from
  SARIT stanza markup — not supplied from memory (same as batches
  58–74). UT.40 closes at v.89, the tantra's closing benediction.
- **Title divergences (title follows eTexts/received, noted here):**
  UT.33 SARIT head `Atha guhyarogavijñānādhyāyaḥ` vs eTexts
  `guhyarogavijñānīyādhyāyaḥ` — received Guhyarogavijnaniya used;
  UT.37 SARIT head `kīṭalatādiviṣapratiṣedhādhyāyaḥ` (lata) vs
  eTexts `kīṭālūtādiviṣapratiṣedhādhyāyaḥ` (luta) — Kitalutadi used;
  UT.38 SARIT head `Athamūṣikālarkaviṣapratiṣedhādhyāyaḥ`
  (atha joined); UT.39 SARIT head `Atharasāyanādhyāyaḥ` vs eTexts
  `rasāyanavidhir adhyāyaḥ` — Rasayanadhyaya used; UT.40 SARIT head
  `Atha vājīkaraṇādhyāyaḥ` vs eTexts `vājīkaraṇavidhir adhyāyaḥ` —
  Vajikaranadhyaya used. UT.34/35/36 heads agree in substance.
- **Main-sequence suffix verses retained verbatim and flagged:**
  UT.35.30c (chandrodaya mantra, 2 TEI lines numbered 30ab/30c),
  UT.37.39ef and UT.39.41ef (3 TEI lines, labels a/c/e),
  UT.39.80d, UT.39.169d, UT.39.172d and UT.40.48d (agrya-aushadha
  catalogue opening; each 4 TEI lines, labels a/b/c/d). Pada_breaks
  are the TEI lines; confirm line division against NSP 1939 print.
- Extra/half verses (UT.33's closing 52ū̆ab; UT.34's nine extras —
  kalyanaka-ghrita group after v.45, asrigdara-churna group after
  v.61, shirisha prayoga after v.63, note SARIT prints the first as
  `45-1and1` with literal "and", retained verbatim; UT.35's ten
  extras — 32+(1)ab, go-vishana agada group 59+1..59+5, closing
  70ū̆ab + dhupa group 70ū̆+1..70ū̆+3ab; UT.36's closing garuda
  anjana 93+1; UT.37's 74+1; UT.39's four extras, three of them
  1-line half-verses) retained verbatim and flagged — confirm
  against NSP 1939 print whether any belong in the main text.
- **UT.39.150 line 2 reads `bījaka-sāra-k pte`** in SARIT
  (apparently for `bījaka-sāra-kḷpte`; variant note has `-lipte` /
  `-kṣāra-k pte`) — retained as sourced in transliteration and
  Devanagari (बीजकसारक् प्ते), flagged in per-verse `notes`, not
  emended.
- Word spacing as sourced, print may join — flagged in pipeline
  doc, not emended.

## Validation

- QA: lg units = records per chapter; main 1..N gapless; no
  Latin/digits in Devanagari; no duplicate IDs (704 new unique;
  ID pattern `AH.UT.<ch>.[A-Za-z0-9-]+`); pada_breaks = Devanagari
  lines = transliteration lines; first/last/extra verses
  spot-checked against TEI raw (UT.33.1, UT.33.52ū̆ab,
  UT.34.45-1and1, UT.35.30c, UT.35.70ū̆+3ab, UT.36.93+1,
  UT.37.39ef, UT.38.40, UT.39.150, UT.39.181, UT.40.48d, UT.40.89).
- `npm run manifest:update` → 243 chapter files, **17,272 shlokas**
  indexed (16,568 + 704).
- `npm run validate` → **PASS** (all draft, Q-Bank 21).
- `node tests/run-tests.mjs` → **28 passed**.

## Files for landing

`data/samhita/ashtanga-hridaya/uttarasthana/chapter-33..40.json`,
`data/manifest.json`, `data/qbank/manifest.json`, this report.
Next: Sushruta Samhita via SARIT TEI (`susrutasamhita.xml`), same
pipeline — the last Brihat Trayi text; inspect its TEI dialect first
(prose handling will differ from AH).
