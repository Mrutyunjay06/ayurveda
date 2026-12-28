# CORPUS-BATCH-121 — Wikisource batch 2

Date: 2026-12-28 · App v3.50.0 · Draft, 0 verified

## Imported (Sanskrit Wikisource, CC BY-SA 4.0 transcription, `wikisource_cc_by_sa_4`)

- **Ayurvedasutram prashnas 6–16** (`AY.SU.6–16`): 11 chapters, 858 records, completing
  16/16 (1,318 total with SARIT 1–5). Proofread scan of Shamasastry, Mysore 1922
  (public domain by date); mula only, Yoganandanatha bhashya excluded, footnote
  markers in notes. Numbering gaps/duplicates verbatim (e.g. ch.6 duplicate 83,
  86 absent).
- **Full Bhavaprakasha** (`BP`): Purvakhanda prakarana 1–5 (914), Paribhasha 1–7
  (1,026), Madhyakhanda adhikara 1–71 (5,958), Uttarakhanda 72–73 (96); Nighantu
  24 varga / 2,314 deduped (earlier import, Mishraprakarana not re-imported).
  Total 109 chapter files, 10,308 records. **Edition-rights flag:** 1969
  Brahmashankar Mishra edition transcription, no scan backing; `!`
  font-conversion artefacts retained and flagged per verse. Madhya heading
  mapping: Masurika/Shitala two headings = adhikara 60; Striroga group heading =
  Pradara 68, Soma 69, Yoni 70, Bala 71. Post-colophon blessing verses in 73
  retained as unnumbered/duplicate-numbered records.
- **Ashtanga Nighantu** (`AN.VA.1`): 1 chapter file, 407 records (verse 383
  absent in source, numbering to 408). **Edition-rights flag:** no edition on
  Wikisource page; upstream e-text probably from a 1973 printed edition.
  Systematic प्ह for फ normalised to फ by documented rule, noted per verse
  (94 records). Verse halves numbered (n.1)/(n.2) in source.
- **Rasaratnakara Rasa + Vada khandas** (`RK.RA/RK.VA`): Rasa 10 upadesha/580,
  Vada 20/2,170. **Correction caught in inspection:** Wikisource khanda 2 is
  Rasayana, duplicating the SARIT Rasayana corpus — deduped, not imported.
  Rasendra and Mantra khandas are absent from Wikisource; work still partial.
  Edition unstated upstream e-text conversion (1939 edition tradition), no scan
  backing; `{gloss}` headings in notes; Vada gap 3,18.13–56 retained.
  Tails checked: 1.10.85, 3.20.143.

Converter: `scripts/import-wikisource-batch2.py` (raw staged in `/tmp/ws-batch2`).

## Totals

- Corpus: 21 → 22 texts, 1,274 → 1,401 chapters, 74,731 → 86,740 records,
  0 verified. Commentary and qbank unchanged.
- Library: Ashtanga Nighantu in Nighantus group; Ayurvedasutram no longer
  partial; Rasaratnakara remains partial (Mantra khanda).
- Open PR #94 (PYQ linker, scripts/docs only) untouched, no conflict.
