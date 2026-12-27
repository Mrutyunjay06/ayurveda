# Corpus Batch 91 — PYQ Pilot: AIAPGET 2021 Ayurveda (120 questions)

Date: 2026-12-27. App version: 3.10.0.

## Owner decision
Verbatim + attribution, takedown-ready (2026-12-27 19:24 IST), approved to
process the clone and land the pilot (19:26 IST). Recorded in
`docs/LICENSING.md` §3A with removal-by-source procedure. Revisit before
monetisation.

## Sources (both official NTA, better than the planned mirror)
- Paper: `https://nta.ac.in/Download/ExamPaper/Paper_20211222150842.pdf`
  (AIAPGET 2021 Ayurved Set 01, Shift 1, 35 pp., text layer with
  Question/Option IDs). Located via previousyearquestions.app hub; AglaSem
  was Cloudflare-blocked and not needed.
- Final key: `https://nta.ac.in/Download/Notice/Notice_20220113191239.pdf`
  (13 Jan 2022). Same-day revision notice
  `Notice_20220113191147.pdf`: QID 745/752 revised per Kerala HC
  W.P.(C) 26541/2021 — this key is the revised one (Q752 dual 3005/3006).
- Raw PDFs kept only in gitignored `staging/raw/pyq/`, never shipped.

## Conversion
`scripts/import-aiapget-2021.py` (pdftotext -layout input). English
stem/options extracted, Hindi translation lines dropped, Devanagari-only
shloka/option text kept verbatim. Key joined Question ID → Correct
Option ID → correct_index. 120/120 parsed clean, 0 key-join failures,
0 dropped questions.

- Shard: `data/qbank/aiapget/pyq-2021.json`, IDs `Q.AIAPGET.2021.<qid>`,
  `question_type: pyq`, `pyq_kind: official`, `pyq_occurrences` +
  `source_ref` (both URLs) on every question.
- Status: 118 draft + 2 disputed (dual-answer Q32/QID 752 and Q76/QID 796,
  excluded from default practice/mock by exam-engine), all
  `ai_assisted`, 0 verified. Explanations: placeholder pending original
  writing; no coaching material copied.
- Subjects: kayachikitsa 17, modern-psm-research 14, roga-nidana 10,
  prasuti-tantra 10, dravyaguna 9, rasashastra-bhaishajya 9,
  kaumarabhritya 9, swasthavritta 7, shalya-tantra 7,
  samhita-siddhanta 6, kriya-sharira 6, shalakya-tantra 6, agada-tantra 4,
  panchakarma 4, rachana-sharira 2.
- Shloka-linked: 2/120 (1.7%) — only explicit, corpus-verified refs:
  Q50 → CS.SU.2.18 (Deepaniya Shoolaghni yavagu), Q120 → CS.SU.4.13
  (Vamanopaga Mahakashaya). No forced links.
- Schema widened narrowly: grantha enum += bhela, madhava-nidana,
  sharangadhara, bhavaprakasha; shloka_refs pattern += BH|MN|SH|BP
  (validator already allowed these).

## Caveats (draft)
- NTA PDF Devanagari font extraction garbles some matras in
  Devanagari-only stems/options (e.g. Q67 options, Q80 options);
  kept verbatim, needs print/PDF-visual verification.
- Q15 plant image not reproduced (noted in tika_note).
- Some match-list prompts retain extraction fragments; subject tags are
  AI-assigned by paper grouping, pending owner review.

## QA
- `node scripts/update-manifest.mjs`: qbank 4 shards, 141 questions.
- `node scripts/validate-corpus.mjs`: PASS (800 chapters, 44,115 records;
  Q-Bank 141, 0 verified).
- `node tests/run-tests.mjs`: 52 passed (shard/question count assertions
  updated 3→4, 21→141; version parity 3.10.0).
- Spot-check 10 (Q1, 25, 32, 50, 67, 76, 90, 105, 119, 120) against
  paper + key: correct options match official key IDs.
- Reconciliation: 120 = 118 draft + 2 disputed + 0 dropped.
