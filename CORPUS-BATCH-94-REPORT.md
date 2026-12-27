# Corpus Batch 94 — Rasa Ratna Samuccaya ch.1-17+22 (SARIT TEI, partial)

Date: 2026-12-27. Source: SARIT `vagbhata-rasaratnasamuccaya-comms.xml`,
Copyright Oliver Hellwig 2013-2017 (chapters 1-17 and 22), **CC BY-SA 3.0**
(verified verbatim in TEI header), Calcutta 1927 edition.
Converter: `scripts/import-sarit-adhikara.py rasaratnasamuccaya`.

- **PARTIAL: 18 of 30 chapters (1-17, 22), 2,199 records**, IDs `RR.AD.<adhyaya>.<verse>`, phase 3.
- Base-text quotes only; Bodhini/Tika commentary quotes excluded deterministically.
- Ch.1-16 Hellwig divs; full AYURYOG ch.17/22 used (Hellwig "Parts" divs excluded as duplicates).
- Ch.18-21,23-30 exist in TEI (AYURYOG) but are outside the approved scope and the
  header licence statement (Hellwig ch.1-17,22); NOT imported. Flagged in manifest/summary.
- IAST-native TEI; Devanagari deterministic; pada_breaks from TEI `l` lines;
  verbatim verse numbers from VRrs references; 41 lg without reference sequence-assigned+flagged.
- Import gate PASS all 18; validator PASS (977 ch / 54,754 records, 0 verified);
  tests 52 passed. App v3.13.0. Draft everywhere, pending 1927 print verification.
