# Corpus Batch 86 — Approved PYQ Schema v2 & Pilot Staging Readiness

Date: 2026-12-25. Branch: `feat/pyq-schema-v2` (from `main` `de6829d` after merging PR #24).
`APP_VERSION` bumped `3.1.0` → **`3.2.0`**. No corpus or live Q-Bank shards altered; all 34,973 shlokas and 21 Q-Bank items remain `draft`.

## 1. Schema, Validator & Engine Changes
- **`data/schema/qbank.schema.json`**:
  - `grantha`: now allows `"modern"` and `null` alongside classical treatises (`charaka`, `sushruta`, `ashtanga-hridaya`, `ashtanga-sangraha`).
  - `sthana` and `adhyaya`: now nullable for modern/PSM/non-Samhita PYQs (still strictly required whenever `grantha` is a classical treatise).
  - `pyq_occurrences[]`: added optional array of `{ exam, year, paper?, q_no?, kind, source_ref? }` (`additionalProperties: false`) for tracking repeat appearances across exams/years.
- **`scripts/validate-corpus.mjs`**:
  - Mirrors all nullable/`"modern"` and `pyq_occurrences[]` rules; strictly rejects missing `sthana`/`adhyaya` for classical treatises and invalid `exam`/`year`/`kind` values in `pyq_occurrences[]`.
- **`assets/js/exam-engine.js`**:
  - Confirmed `disputed` and `retired` questions remain excluded **by default** in both `filterQuestions()` and `selectMockQuestions()`.
  - Extended `examTrack`, `onlyPyq`, and `year` filters in `filterQuestions()` to match `pyq_occurrences[]` as well as legacy top-level fields.

## 2. AIAPGET 2021 & UPSC 2024 Pilot Status (Honest Staging Check)
- Checked local `staging/pyq-raw/`: **directory is not present in this VM.**
- Per non-negotiable guardrails (**zero invented PYQs, keys, or papers**), no live pilot Q-Bank shards were fabricated.
- Ready to ingest the moment the owner places:
  - AIAPGET 2021 Ayurveda paper PDF + `aiapget-2021-final-answer-key-nta.pdf`
  - UPSC MO Ayurveda 2024 official booklet PDF + official archived answer key PDF
  into `staging/pyq-raw/` (gitignored, excluded from GitHub Pages).

## 3. Charaka Translations Queue (Next)
- Ready to run in dedicated per-batch PRs (never altering `verification_status: "draft"`):
  1. Charaka **Chikitsa CH.5–30** (English draft + `word_by_word` glosses, preserving mula verbatim)
  2. Charaka **Kalpasthana (12 ch)**
  3. Charaka **Siddhisthana (12 ch)**
  4. Charaka **SU.27** (~1,139-gloss redo)

## 4. Verification
- Per-file `node --check`: **OK**
- `node scripts/validate-corpus.mjs`: **PASS** (576 chapters, 34,973 draft shlokas · Q-Bank 3 shards, 21 draft questions)
- `node tests/run-tests.mjs`: **31/31 passed** (including new `v3.2.0 PYQ schema v2` test).
