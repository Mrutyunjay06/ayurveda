# Corpus Batch 95 — Rasa Ratna Samuccaya AYURYOG ch.18-21,23-30 (complete 30/30)

Date: 2026-12-27. Source: SARIT `vagbhata-rasaratnasamuccaya-comms.xml`,
Calcutta 1927 edition. Converter:
`scripts/import-sarit-adhikara.py rasaratnasamuccaya-ayuryog`.

## Licence status (owner decision 2026-12-27)
- TEI header licence wording: Copyright Oliver Hellwig 2013-2017
  (chapters 1-17 and 22), CC BY-SA 3.0. It does not cover these chapters.
- Chapters 17-30 digitised by AYURYOG, funded by the European Research
  Council (ERC) under EU Horizon 2020 grant agreement No 639363; data
  entry Aurorachana, Auroville; TEI encoding Liudmila Olalde.
- Owner decision: email SARIT for licence clarification AND import
  meanwhile; if they reject, remove/correct. Clarification email sent
  2026-12-27. Imported pending reply, takedown-ready. No CC licence is
  claimed for these chapters in data, manifest, or LICENSING.md.
- Validator: narrow allowlist rule `sarit_ayuryog_rrs_pending` requiring
  exact pending-clarification + takedown-ready wording; no general widening.

## Import
- **12 chapters (18-21, 23-30), 1,723 records**: 18:220, 19:111, 20:228,
  21:194, 23:89, 24:144, 25:125, 26:59, 27:144, 28:107, 29:161, 30:141.
- **Rasa Ratna Samuccaya now 30/30 chapters, 3,922 records** (was 18/30, 2,199).
- Base-text quotes only; Bodhini/Tika commentary excluded deterministically
  (AYURYOG divs contain a single base-text quote each; verified).
- IAST-native TEI; Devanagari deterministic; pada_breaks from TEI `l` lines;
  verbatim verse numbers from VRrs references; 8 lg without reference
  sequence-assigned+flagged; 8 duplicate verse numbers verbatim with ID
  `-2` disambiguation (e.g. ch.30 ends at verse_number 138 with 141 records).
- Existing ch.1-17,22 summary/source notes updated from PARTIAL to 30/30.
- Import gate PASS all 12; validator PASS (989 ch / 56,477 records,
  0 verified); tests 52 passed. App v3.14.0. Draft everywhere, pending
  1927 print verification.
