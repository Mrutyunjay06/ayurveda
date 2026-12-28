# Corpus Batch 116 Report — MPSC Maharashtra PYQs (v3.44.0)

Date: 2026-12-28

## Added

- `data/qbank/state-psc/mpsc-mh-rmo-ayush-2024.json` — MPSC Advt. 395/2023 Residential Medical Officer, Directorate of Ayush Group-B, exam 27.12.2024 Shift 1, Question Ids 562303101-562303200: 100 questions, all retired (see key note), 0 draft, 0 disputed.
- `data/qbank/state-psc/mpsc-mh-prof-asstprof-ayurvedic-2025.json` — MPSC Advt. 079/2023 (and 83-86, 89, 91, 93, 95, 97-110/2023) Professor/Associate/Assistant Professor, Maharashtra Ayurvedic Services combined screening, exam 10.05.2025 Shift 1, Question Ids 562303601-562303700: 100 questions, 96 draft, 4 retired (cancelled # Q6, Q55, Q72, Q73), 0 disputed.

Q-Bank total: 113 shards / 11,491 questions -> 115 shards / 11,691 questions (0 verified, 10,749 draft, 126 disputed, 816 retired, 994 verse-linked; state-psc 7,205 -> 7,405).

## Key verification

- Both official paper PDFs are marked "Actual Answer Key: Yes" but contain no embedded key marking: question/option bodies are grayscale images, zero colour pixels on all paper pages (395: 86 pages; 079 paper pages), no green/bold key signal in content streams. Embedded-vs-final discrepancies therefore do not exist to flag.
- 079 answers from the separate official final key dated 01.07.2025, vision-transcribed and QID-matched 1:1 (562303601-562303700); final key wins. Cancelled (#) retired.
- 395: no separate official final key was in the supplied files and its official content ID could not be verified, so all 100 are retired with placeholder correct_index 0 pending the official final key. No answers invented.

## Method / status

English text of bilingual English/Marathi papers, OCR-transcribed (tesseract; mean confidence 395: 90.1, 079: 90.8), low-confidence items manually checked against page images. Verbatim+attribution, takedown-ready, draft/ai_assisted, 0 verified, placeholder explanations, keyword subject tags (AI draft), OCR noise possible — spot-check before verified. Raw PDFs not shipped. Verse linker not rerun in this batch (no new shloka_links; heat-map totals updated, linked count unchanged at 994).

Official sources: https://mpsc.gov.in/web/api/v1/downloadFileImage/english/9919 (395 paper), https://mpsc.gov.in/web/api/v1/downloadFileImage/english/10649 (079 paper), https://mpsc.gov.in/web/api/v1/downloadFileImage/english/11201 (079 final key).
