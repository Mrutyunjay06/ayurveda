# CORPUS-BATCH-112 — GPSC Gujarat PYQs

Q-Bank: 6,191 → 6,391 questions, 62 → 63 shards. App v3.37.0.

## Landed
- **GPSC MO/RMO (Ayurved), Gujarat Ayurved Services Class-2, Advt. 18/2025-26**
  (exam 07-12-2025, Series M): 200 Q = 195 draft + 4 retired (cancelled
  Q19, Q91, Q168, Q192) + 1 disputed (Q55 multi-answer B,C,D in final key).
  Official paper `QSMP-_18-2025-26.pdf` is bilingual Gujarati/English on
  alternating pages; English pages parsed verbatim from text layer, joined
  to official final key `FAK-18-202526.pdf` Series M table. Subject tags
  keyword-assigned (AI, draft; 87/200 fell back to samhita-siddhanta).
  Converter: `scripts/import-pyq-gpsc.py`. Raw PDFs staging only.
- Verse-linking rerun: 514/6,391 linked (GPSC 34/200), heat map updated.

## Inspected, not imported
- **CGPSC AMO 2022 amended model answer** (06-07-2023): 1-page key-only
  table (Sets A–D, Q1–150), no paper embedded. Stopped — needs official
  paper PDF before import.
- **HPSC Haryana AMO 16/2024**: host unreachable from VM and live browser;
  not imported.

All draft/ai_assisted, 0 verified, explanations pending, retired/disputed
excluded from default practice. Validator PASS, 57 tests passed.
