# Corpus Batch 98 — Rasa Hridaya Tantra (SARIT TEI)

Date: 2026-12-27. Source: SARIT `govindabhagavatpada-rasahrdayatantra.xml`,
Copyright 2016-2018 SARIT, **CC BY-SA 4.0** (verified verbatim in TEI header:
"Distributed by SARIT under a Creative Commons Attribution-ShareAlike 4.0
International License"), transcribing Rasahridayatantra of
Govindabhagavatpada with Mugdhāvabodhinī commentary of Caturbhuja Miśra,
ed. Tryambaka Gurunatha Kale & Daulatarama Rasashastri, Chaukhamba
Orientalia, Varanasi 1989 (Vidyavilas Ayurveda Series 5); machine-readable
version by Oliver Hellwig. Converter:
`scripts/import-sarit-adhikara.py rasahridayatantra` (extended).

- **19/19 avabodhas, 513 records**, IDs `RH.AV.<avabodha>.<verse>`, phase 3,
  other_samhita tier. Per avabodha: 1:34, 2:20, 3:28, 4:26, 5:58, 6:19,
  7:9, 8:19, 9:16, 10:17, 11:13, 12:12, 13:8, 14:18, 15:16, 16:36, 17:8,
  18:76, 19:80. Verse numbering sequential 1..N in every avabodha, no
  duplicates, gaps, or unnumbered verses.
- Commentary interleaved but deterministically separable: Mugdhāvabodhinī
  is `p` elements outside `quote[@type=base-text]`; mula is only the
  `lg`/`l` lines inside base-text quotes (517 `lg`), segmented by the
  `GRht_<avabodha>.<verse>` references ending mula lines. Commentary never
  enters mula fields.
- Count reconciliation: 517 `lg` → 513 verses. Half-verses split across
  `lg` and marked `ab`/`cd` rejoined (9.5, 9.7, 9.10, 16.10, 18.9, 19.18);
  two `lg` each carry two verses and are split at the reference
  (3.24+3.25, 9.10cd+9.11). All split/merge cases flagged in verse notes.
- IAST-native `lg`/`l`; `+` avagraha marker normalised to `'` in
  transliteration, Devanagari deterministic transliteration (`'` → ऽ),
  pada_breaks from TEI `l` lines. Single-ardha verses retained as sourced
  and flagged (3.24, 6.3, 11.2, 12.10, 13.6, 14.8, 18.57); 18.40 has
  3 ardha lines, retained and flagged; 2 empty TEI `l` elements ignored
  and noted.
- 258 editorial topic/intro labels inside base-text quotes/`lg` moved to
  per-verse notes, never mula (incl. 2 `atha-` intro labels); 4 heading/
  intro `l` lines (`[Auflösung Pflanzen - amaratva]`, `1. svedana>`,
  `2. mardana`, `atha satvanirgamamabhidhāsyate /`) likewise to notes;
  4 avabodha colophons (avabodhas 2, 3, 12, 16) excluded from mula and
  quoted verbatim in chapter summaries.
- No new validator allowlist rule needed: existing narrow
  `sarit_cc_by_sa_4` rule covers the licence.
- App: validator VALID_GRANTHAS/ID regex, chapter/manifest/qbank schema
  enums, app.js cross-search filter (RH), research.js name maps
  (rasa-hridaya-tantra/avabodha), manifest grantha + other_samhita tier
  work, LICENSING.md row, README totals.
- Import gate PASS all 19 chapters (dry-run + land); manifest regenerated
  (1,034 chapters / 60,354 records); validator PASS (0 verified);
  tests 52 passed; node --check PASS. App v3.17.0. Draft everywhere,
  pending 1989 print verification.
