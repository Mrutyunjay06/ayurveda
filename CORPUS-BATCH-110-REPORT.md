# Batch 110 — Kerala PSC AP/MO embedded-key PYQs + AIAPGET 2019 provisional

Owner decisions 2026-12-27: verbatim + attribution, takedown-ready;
provisional keys acceptable flagged where final unavailable. Official
sources only, no coaching. Raw PDFs in gitignored staging only, never
shipped. All draft/ai_assisted, 0 verified, placeholder explanations,
subject tag = paper subject (AI-assigned, draft) except mixed papers
keyword-tagged, state_psc_tag "Kerala", no forced shloka links.
Cancelled = retired, excluded from default practice.

## Kerala PSC — 32 papers, 3,200 Q (3,123 draft + 77 retired)

Kerala PSC online-exam FINAL ANSWER KEY PDFs embed questions, options
A–D and correct answers in one official keralapsc.gov.in document
(Alphacode A), so paper and key are the same source file. 28 papers
parsed from the PDF text layer (`scripts/import-pyq-kerala-embedded.py`);
the 4 AP (DA Reservation) 2023 finals are scanned-image PDFs and were
vision-transcribed (`scripts/import-pyq-transcribed.py`). Every paper
asserted 100 questions, Q1–100, 4 non-empty options, header code/cat/
date verified against the importer table. Shalakya 2022 and Kriya 2022
were first found as provisional, then final keys were located and used
instead — zero provisional Kerala papers in this batch.

| Group | Papers | Qs | Draft | Retired |
|---|---|---|---|---|
| AP Ayurveda 2022 (13 subjects) | Kaumarabhritya, Roganidan, Shalakya, Shalya, Prasuti, Agada, Dravyaguna, Swastha, Kayachikitsa, Kriya, Panchakarma (NCA-SC), Rasashastra, Rachana | 1,300 | 1,262 | 38 |
| AP Ayurveda 2023 | Agada, Shalakya, Rasashastra, Prasuti | 400 | 399 | 1 |
| AP (DA Reservation) 2023, vision-transcribed | Shalya, Dravyaguna, Swastha, Kayachikitsa | 400 | 400 | 0 |
| 2024 | MO Visha, MO Panchakarma, AP Panchakarma, AP Rachana (NCA-LC/AI), Research Officer Ayurveda, AP Samhita | 600 | 578 | 22 |
| 2025–2026 | AP Dravyaguna 2025, AP Rachana 2025, MO NETRA 2025, MO Marma 2023, MO Marma 2026 | 500 | 484 | 16 |

Per-paper draft/retired counts and official URLs are in each shard's
source_note/source_ref. Known quality flags: superscript "th" glyphs
detach in pdftotext and were reattached by rule (spot-checked; two
vision-verified fixes hardcoded: Samhita 2024 Q50 options 5th/8th/10th/
6th, Dravyaguna 2022 Q14 14th Century); 4 duplicate-prompt groups kept
as separate occurrences (IDs include subject+year); Research Officer
2024 keyword subject tags are weak for a research/pharma paper;
modern-medicine questions inside AP syllabi stay under the paper
subject. Older Kerala Lecturer papers (2016/2017, GK-heavy) skipped —
needs a GK-handling decision. Assistant Insurance MO Ayurveda 02/2025
final key is key-only (no questions) — stopped. CMD Kerala / KASRS AP
2025 finals (Shalya Cat.402/2024, Agadatantra Cat.403/2024) are 1-page
key-only tables with no paper — stopped.

## AIAPGET 2019 — 100 Q, ALL disputed (excluded)

Hard search 2026-12-27: no publicly archived official final answer key
for AIAPGET 2019 (or 2018) Ayurveda, and no official public paper PDF;
NTA served key+responses only via candidate login 18–20 Jul 2019
(challenge notice https://nta.ac.in/Download/Notice/20190719100900.pdf).
Paper vision-transcribed (English only) from a mirror of the NTA print
(Shift 2 SET A, 14 Jul 2019, Question Ids 44925616579–44925616678).
Owner decision: import provisional as-is flagged. BUT the only
circulating provisional letter key mismatches this printed set on
~51/100 questions (e.g. Q5 Murphy's sign keyed Intestinal Obstruction,
Q10 galactokinetic hormone keyed Oestrogen) — NTA CBT keys are by
Option ID and letters do not transfer across sets. Landing those as
draft answers would poison practice, so all 100 are status=disputed,
excluded from default practice, correct_index = provisional letter
as-is with per-question provisional provenance and mismatch notes.
Do not trust correct_index until a verifiable final key is found.
AIAPGET 2018/2017 and 2026: no clean official paper+key pair publicly
archived (candidate-login only / coaching reconstructions) — stopped.

## Totals

Q-Bank: 1,391 → 4,691 questions, 15 → 48 shards
(4,449 draft + 131 retired + 111 disputed overall; 0 verified).
App v3.32.0. Validator PASS (48 shards, 4,691 questions); tests 54 passed.
Converters: scripts/import-pyq-kerala-embedded.py,
scripts/import-pyq-transcribed.py.
