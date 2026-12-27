# Corpus Batch 100 — Ayurvedasutram, PARTIAL chapters 1–5 of 16 (SARIT TEI)

Date: 2026-12-27. Source: SARIT `ayurvedasutram.xml`
(github.com/INDOLOGY/SARIT-corpus, retrieved 2026-12-27), machine-readable
version copyright (C) Zoe Slatoff, 2010, **CC BY-SA 3.0 Unported** verified
verbatim in TEI header ("Distributed by SARIT under a Creative Commons
Attribution-ShareAlike 3.0 Unported License"); e-text by Slatoff from
Shamasastry 1922, TEI encoding by D. Wujastyk and Patrick McAllister.
Print edition: Āyurvedasūtram with Yogānandanātha commentary, ed.
Rudrapatnam Shamasastry, University of Mysore, Mysore 1922 (three
manuscripts per header: Mysore palm-leaf with commentary in five praśnas;
Tanjore and Madras copies of the sūtra text in sixteen praśnas without
commentary). Converter: `scripts/import-sarit-adhikara.py ayurvedasutram`
(extended).

- **PARTIAL everywhere:** header subtitle is "A SARIT edition of chapters
  1–5"; the work has 16 chapters. Only chapters 1–5 are in the source and
  imported; chapters 6–16 are absent and flagged in the grantha title,
  description, tier note, every chapter title/summary/source string and
  every sutra note. Manifest `total_chapters`/`chapter_count` = 16,
  available = 5.
- **5 chapters, 460 prose sutras**, IDs `AY.SU.<chapter>.<sutra>`, phase 3,
  other_samhita tier. Per chapter: 1:87, 2:97, 3:97, 4:64, 5:115.
  TEI body is a label/item sutra list only — mūla separable by
  construction; Yogānandanātha commentary is not digitized in the TEI body,
  no commentary/translation copied, no colophons in source body.
- Numbering verbatim with source gaps retained, never renumbered:
  ch.1 missing 34, 70 (1–89); ch.2 missing 18, 60 (1–99); ch.3 missing
  2, 82 (1–99); ch.4 missing 22, 48 (1–66); ch.5 missing 18 (1–116).
  Gap-adjacent sutras flagged in notes.
- IAST-native prose: meter `Gadya (Prose)`; pada_breaks is a single pada
  (the whole sutra) because the source gives no pāda division and
  splitting the long compounds would be editorial segmentation, not
  transcription. Devanagari by deterministic transliteration.
- Corrupt/suspect readings retained verbatim, flagged, never emended:
  avagraha marker U+2018 (26 occurrences, elided initial a after e/o)
  normalised to `'` in IAST / avagraha sign in Devanagari; anusvara variant
  ṁ (2.9, 3.19); internal danda `|` (15 sutras); hyphens (10); comma
  lists; parenthetical passage 3.68; doubled vowel 5.27
  (`ekamekaadhātu…`); isolated vowel list 4.35. No new validator
  allowlist entries needed (no orphan/latin/broken defects); existing
  `sarit_cc_by_sa_3` source rule covers the licence.
- App: validator VALID_GRANTHAS/ID regex, chapter/manifest/qbank schema
  enums, app.js cross-search filter (AY), research.js name maps
  (ayurvedasutram/sutra), manifest grantha + other_samhita tier work,
  LICENSING.md row, README totals.
- Import gate PASS all 5 chapters (dry-run + land); manifest regenerated
  (1,065 chapters / 63,273 records); validator PASS (0 verified);
  tests 52 passed; node --check PASS. App v3.19.0. Draft everywhere,
  pending 1922 print verification.
