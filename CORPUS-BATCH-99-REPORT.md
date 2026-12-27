# Corpus Batch 99 — Kalyanakaraka (SARIT TEI)

Date: 2026-12-27. Source: SARIT `ugraditya-kalyanakaraka.xml`,
Copyright 2018 SARIT and Dagmar Wujastyk, **CC BY-SA 4.0** (verified verbatim
in TEI header: "Distributed by SARIT under a Creative Commons
Attribution-ShareAlike 4.0 International License"), transcribing
Kalyāṇakāraka of Ugrāditya, ed. Vardhamāna Pārśvanātha Śāstrī, Seṭha Govindajī
Rāvajī Dośī, Solāpura (Sholapur) 1940 (Sakhārāma Nemacaṃda Graṃthamālā);
transcription funded by EU Horizon 2020 grant agreement No. 639363, data
entry Aurorachana (Auroville), prepared for SARIT by Liudmila Olalde. Hindi
commentary in the source edition was not digitized (TEI encodingDesc).
Converter: `scripts/import-sarit-adhikara.py kalyanakaraka` (extended).

- **25 paricchedas + appendix = 26 chapters, 2,459 records**, IDs
  `KK.PA.<pariccheda>.<verse>`, phase 3, other_samhita tier. Per chapter:
  1:49, 2:60, 3:69, 4:48, 5:45, 6:67, 7:63, 8:73, 9:103, 10:28, 11:178,
  12:136, 13:91, 14:68, 15:290, 16:101, 17:120, 18:137, 19:148, 20:92,
  21:66, 22:169, 23:108, 24:56, 25:57, 26 (appendix):37.
- **Appendix handling:** the Pariśiṣṭa Riṣṭādhyāya is nested inside TEI div 25
  after pariccheda 25 v.57 under its own head `अथ परिशिष्टरिष्टाध्यायः`, with
  verse numbering restarting at 1 (1–38, 37 records: duplicate 25, no 26/37).
  It is mūla verse, so it is imported as a separate flagged chapter 26
  (title "Appendix: Parishishta Rishtadhyaya") rather than merged into
  pariccheda 25 (which would collide IDs) or dropped.
- Count reconciliation: 3,487 TEI `lg` (3 inside footnotes, excluded) →
  3,484 mūla `lg` grouped into 2,459 numbered verses; unnumbered `lg` are
  earlier ardhas of the verse whose number ends the group, rejoined and
  flagged. The text's own closing claim (25.56: 2,500 + 83 = 2,583 verses)
  exceeds the TEI numbered records by 124; numbering gaps are retained
  verbatim and flagged per verse, never renumbered — notably pariccheda 14
  jumps 67 → 91 (final refrain verse), pariccheda 23 has 908 between 107 and
  109 (likely print/TEI error for 108), and duplicates 13.42, 21.2, 25.34,
  26.25 are ID-suffixed (`-2`) with verbatim verse_number.
- Devanagari-native mūla; IAST by deterministic transliteration
  (round-trip spot checks exact except danda spacing), pada_breaks from TEI
  `l` lines. Pada counts vary as sourced (2-line ardha verses in several
  paricchedas, 6/8-line grouped verses flagged). Source uncertainty markers
  `?`/`{??}` (46 verses) and `+` sandhi markers (10 verses) retained
  verbatim and flagged; print line-break `--` retained as transcribed.
- 2,085 Hindi section headings, 110 print footnotes/variant readings and
  2,156 Hindi-commentary placeholders ("The Hindi commentary was not
  digitized", non-भावार्थ labels preserved) moved to per-verse notes, never
  mūla; 114 footnote anchors (`ref`) excised from mūla with target recorded;
  4 prose colophons excluded from mūla and quoted verbatim in chapter
  summaries. The numbered refrain verse closing each pariccheda is retained
  as a verse.
- Narrow validator allowlist addition only: `KK.PA.3.60` and `KK.PA.14.39`
  added to `orphan_vowel_sign` known-draft baseline — the SARIT `{??}`
  uncertainty marker leaves a detached visarga/anusvara in both; retained
  verbatim, draft, visible as WARN. Existing `sarit_cc_by_sa_4` rule covers
  the licence; no new source rule needed.
- App: validator VALID_GRANTHAS/ID regex, chapter/manifest/qbank schema
  enums, app.js cross-search filter (KK), research.js name maps
  (kalyanakaraka/pariccheda), manifest grantha + other_samhita tier work,
  LICENSING.md row, README totals.
- Import gate PASS all 26 chapters (dry-run + land); manifest regenerated
  (1,060 chapters / 62,813 records); validator PASS (0 verified);
  tests 52 passed; node --check PASS. App v3.18.0. Draft everywhere,
  pending 1940 print verification.
