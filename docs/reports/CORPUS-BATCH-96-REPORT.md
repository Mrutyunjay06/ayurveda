# Corpus Batch 96 — Rasarnava (SARIT TEI)

Date: 2026-12-27. Source: SARIT `rasarnava.xml`, Copyright Oliver Hellwig and
SARIT, **CC BY-SA 4.0** (verified verbatim in TEI header, 2021), transcribing
Rasarnava ed. Praphulla Chandra Ray & Harishchandra Kaviratna, Asiatic Society
of Bengal, Calcutta 1910; machine-readable version by Oliver Hellwig.
Converter: `scripts/import-sarit-adhikara.py rasarnava` (extended; explicit
topic-note excision table in converter).

- **18/18 patalas, 2,324 records**, IDs `RA.PA.<patala>.<verse>`, phase 3,
  other_samhita tier. Per patala: 1:60, 2:133, 3:33, 4:65, 5:45, 6:139,
  7:154, 8:88, 9:19, 10:62, 11:221, 12:387, 13:31, 14:174, 15:207, 16:110,
  17:166, 18:230.
- 2,318 distinct verse numbers + 6 sub-numbered extra records (10.8:1/8:2;
  12.50, 119, 162, 223, 228 each :1/:2; verse_number verbatim with colon,
  ID hyphenated, e.g. `RA.PA.10.8-1`). 9 verses numbered only by embedded
  `Ras_<patala>.<verse>` markers (2.68, 4.58, 7.15, 11.11, 12.364-368),
  retained verbatim and flagged; 7.15 `/*` comment markers stripped, flagged.
- IAST-native bare `l` lines (no `lg`); Devanagari deterministic
  transliteration (avagraha `'` → ऽ), pada_breaks from TEI `l` lines.
  Speaker rubrics moved to per-verse notes, patala headings to chapter
  summary, patala 6 colophon excluded from mula and quoted in summary.
  Unnumbered mantra/prose lines grouped with a verse in TEI (e.g. 2.98,
  15 lines) retained verbatim in mula and flagged, not split/renumbered.
- **Topic notes, patalas 13-18: 117 excisions** (13:9, 14:30, 15:39, 16:17,
  17:20, 18:2), each preserved verbatim in the verse notes, never deleted.
  64 marked (German/English, arrows, `::`, `(?)`, `???`, `=`), 53 unmarked
  Sanskrit topic prefixes. Identification by metre: excision leaves a
  complete 16-syllable ardha (16.68.1 leaves 30 syllables, matching 68.2;
  15.72.1 `???` is zero-syllable). Checked and NOT excised: mantra bijas
  14.22.2/14.23, other-metre verses 16.67, 17.46, 18.14, 18.177-178, mula
  `ā` 18.39. Uncertain excisions flagged in notes pending 1910 print check:
  14.9.1 `saṃkalikā`, 14.15.1 `vedhitva`, 15.146.1 `vedha`, 15.178.1 `nigala`.
- No new validator allowlist rule needed: existing narrow `sarit_cc_by_sa_4`
  rule covers the licence; source strings avoid blocked-source names.
- App: validator VALID_GRANTHAS/ID regex, chapter/manifest/qbank schema
  enums, app.js cross-search filter (RA), research.js name maps, manifest
  grantha + other_samhita tier work, LICENSING.md row, README totals.
- Import gate PASS all 18 chapters (dry-run + land); manifest regenerated
  (1,007 chapters / 58,801 records); validator PASS (0 verified);
  tests 52 passed; node --check PASS. App v3.15.0. Draft everywhere,
  pending 1910 print verification.
