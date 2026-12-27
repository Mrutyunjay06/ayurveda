# CORPUS-BATCH-113 — HPSC Haryana PYQs

Q-Bank: 6,391 → 6,491 questions, 63 → 64 shards. App v3.38.0.

## Landed
- **HPSC Ayurvedic Medical Officer, Advt. 16/2024** (exam 18-10-2024,
  Master Set): 100 Q = 93 draft + 7 retired (deleted X in final key:
  Q1, Q15, Q25, Q55, Q60, Q78, Q99). Official combined master paper +
  final key PDF `Master_QP_Answer_Key_AMO_18_10_2024.pdf` (hpsc.gov.in,
  fetched via live browser; VM egress blocked). English text of bilingual
  English/Hindi paper parsed verbatim from text layer; final key is a
  scanned table on the last page, vision-transcribed and cross-checked
  against embedded OCR. Subject tags keyword-assigned (AI, draft;
  49/100 fell back to samhita-siddhanta).
  Converter: `scripts/import-pyq-hpsc.py`. Raw PDF staging only.
- **5-option handling (schema decision):** 99 questions print (A)–(D) plus
  (E) "Question not attempted", a Haryana OMR not-attempted marker never
  keyed correct — dropped on import. Q24 alone prints five substantive
  options (A)–(E) plus (F) not-attempted marker; its option E
  ("All of the above") is preserved. Validator now accepts 4 or 5 options
  with correct_index within bounds; practice UI OPT_LETTERS extended to E.
- Verse-linking rerun: 525/6,491 linked (HPSC 11/100), heat map updated.

All draft/ai_assisted, 0 verified, explanations pending, retired excluded
from default practice.
