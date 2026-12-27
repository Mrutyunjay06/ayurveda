# Corpus Batch 92 — Chakradatta (SARIT TEI)

Date: 2026-12-27. Source: SARIT `cakradatta.xml` (github.com/INDOLOGY/SARIT-corpus),
Copyright 2018 SARIT and Dagmar Wujastyk, **CC BY-SA 4.0** (verified verbatim in TEI header),
transcribing Nirnayasagara Press Mumbai 1893 edition; commentary not digitized.
Converter: `scripts/import-sarit-adhikara.py chakradatta`.

- 78/78 adhikaras, **4,708 records**, IDs `CD.AD.<adhikara>.<verse>`, phase 3, other_samhita tier.
- Devanagari-native TEI; IAST deterministic; pada_breaks from TEI `l` lines.
- 935 supplied editorial section digits moved to per-verse notes, not mula.
- 25 lg without trailing verse number: sequence-assigned, flagged in notes.
- 78 TEI adhikaras vs 79 in some modern summaries: recorded, not harmonized.
- Generic adhikara titles (TEI heads are supplied "Adhikara N" only).
- Validator allowlist: added narrow `sarit_cc_by_sa_4` rule.
- Import gate PASS all 78 chapters; validator PASS (878 ch / 48,823 records, 0 verified);
  tests 52 passed. App v3.11.0. Draft everywhere, pending 1893 print verification.
