# Corpus Batch 97 — Rasaratnakara, Rasayana-khanda only (SARIT TEI)

Date: 2026-12-27. Source: SARIT `nityanatha-rasaratnakara-rasayanakhanda.xml`,
Copyright 2017-2018 SARIT and Dagmar Wujastyk, **CC BY-SA 4.0** (verified
verbatim in TEI header), transcribing Rasaratnakara of Nityanatha Siddha,
fourth **Rasayana-khanda only — PARTIAL work** (other khandas are not in this
source and are not imported), ed. Yadavasharma Trivikrama Acharya &
Ramachandrashastri Panashikara, Chaukhamba Sanskrit Pustakalaya, Banaras 1939;
machine-readable version by Dagmar Wujastyk / AyurYog Project (digitized at
Aurochana, TEI conversion Liudmila Oalde). Converter:
`scripts/import-sarit-adhikara.py rasaratnakara` (extended).

- **8/8 upadeshas, 1,040 records**, IDs `RK.UP.<upadesha>.<verse>`, phase 3,
  other_samhita tier. Per upadesha: 1:63, 2:154, 3:239, 4:128, 5:84, 6:99,
  7:86, 8:187.
- Count reconciliation: **950 numbered** (948 numbered `lg` + mantra verse
  3.194, number embedded before `svāhā`, tail retained + prose verse 8.185 in
  a TEI `p` element) **+ 74 unnumbered `lg` + 16 unnumbered prose
  mantra/passage `p` elements** (upadeshas 4:11, 7:4, 8:1) = 1,040. Prose
  passages retained as standalone `Gadya (Prose)` records, never dropped.
- Unnumbered records retained in sequence with editorial locator
  `verse_number <prev>-<k>` (e.g. `RK.UP.6.88-1` concluding unnumbered verse,
  `RK.UP.8.184-1` before 8.185), flagged in notes as not a source number.
  No duplicate/missing numbered verses within any upadesha.
- IAST-native `lg`/`l`; Devanagari deterministic transliteration (avagraha
  `'` → ऽ), pada_breaks from TEI `l` lines (prose = single pada). Print
  line-break hyphen+space in prose joined deterministically and flagged with
  TEI verbatim in notes; ASCII digit `2` in 7.69-1 mantra retained in
  transliteration, rendered २ in Devanagari, flagged.
- 169 section headings and 74 print footnotes (variant readings, ka./kha.)
  moved to per-verse notes, never mula; epigraph label `maṅgalācaraṇam` in
  1.1 notes; 8 upadesha colophons + closing trailer + post-colophon footnote
  excluded from mula and quoted in chapter summaries. PARTIAL-work flag in
  every chapter summary, source strings, manifest grantha/tier, LICENSING.md.
- No new validator allowlist rule needed: existing narrow `sarit_cc_by_sa_4`
  rule covers the licence.
- App: validator VALID_GRANTHAS/ID regex, chapter/manifest/qbank schema
  enums, app.js cross-search filter (RK), research.js name maps
  (rasaratnakara/upadesha), manifest grantha + other_samhita tier work,
  LICENSING.md row, README totals.
- Import gate PASS all 8 chapters (dry-run + land); manifest regenerated
  (1,015 chapters / 59,841 records); validator PASS (0 verified);
  tests 52 passed; node --check PASS. App v3.16.0. Draft everywhere,
  pending 1939 print verification.
