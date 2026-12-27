# Corpus Batch 8 Report — 25 Dec 2026

Branch: `data/corpus-batch-1` (PR #1; parent agent pushes — this batch not pushed by worker).

## What was completed
- **`data/samhita/charaka/sutrasthana/chapter-14.json`** — Svedadhyaya, **complete 71/71**, `is_sample_subset: false`, draft. 8 Gadya prose vv.1–2, 41–46; 63 Padya (generic meter, not scanned).
- **`data/samhita/charaka/sutrasthana/chapter-15.json`** — Upakalpaniyadhyaya, **complete 25/25**, `is_sample_subset: false`, draft. 17 Gadya prose vv.1–17; 8 Padya vv.18–25 (generic meter).

Charaka Sutrasthana Ch.1–15 now complete as drafts. Corpus: **743 → 839 shlokas**, 20 chapter files.

## Source provenance
- Charaka Samhita Online was **unreachable at retrieval time** (connection failures on both chapter pages), so this batch has **no CSO cross-check** — flagged in both files' `source_edition`.
- Mula (Devanagari + IAST) transcribed from caraka.net chapter API: https://www.caraka.net/api/v1/chapter/1/14 and /1/15 (retrieved 25 Dec 2026). caraka.net translations were **not** copied; mula only.
- Verse counts 71 and 25 per SARIT TEI e-text of NSP 1941 via nighantu.ageayurveda.com/text/charaka-samhita/sutrasthana/14/ and /15/.
- Licensing flag: mula ancient/public-domain; re-verify against NSP 1941 print / SARIT (CC BY-SA 3.0) before verified status or public release, as in earlier chapters.

## Numbering / boundary decisions
- caraka.net groups verse runs (e.g. 14.3–5, 15.19–21); split into individual numbered verses at danda boundaries, counts matching SARIT totals exactly.
- Rubrics excluded from count, noted per-verse: `tatra ślokāḥ-` before 14.68 and 15.23, `bhavanti cātra-` before 15.18. Colophons excluded (noted 14.71, 15.25).
- CS.SU.14.46: source marks lacuna `---` after parīkṣeta; retained as sourced, noted per-verse.

## Validation
- `npm run manifest:update` → `Updated data/manifest.json: 20 chapter files, 839 shlokas indexed.` (qbank manifest regenerated, 21 questions)
- `npm run validate` → `PASS: Corpus valid (20 chapters, 839 shlokas: 0 verified, 839 draft) · Q-Bank valid (3 shards, 21 questions: 0 verified, 21 draft, 2 ai_assisted).`
- Warnings expected: all draft pending manual edition verification.

## Uncertain readings flagged
- No variant apparatus in source this batch; only flagged item is the 14.46 lacuna. Single-source (caraka.net) readings throughout — owner spot-check against NSP print recommended, especially long prose 14.43, 14.46, 15.7, 15.16–17.

## Known gaps
- Sushruta / Ashtanga Hridaya / Ashtanga Sangraha chapters still subsets; nothing verified anywhere; no translations/word-by-word; pada_breaks line-level; meters generic.
- Q-bank unchanged (21 questions).

## Recommended next batch
1. Charaka Sutrasthana Ch.16 Chikitsaprabhritiyadhyaya + Ch.17 Kiyantahshirasiyadhyaya (closes Kalpana Chatushka, opens Roga Chatushka).
2. Re-cross-check ch.14–15 against Charaka Samhita Online when reachable.
3. Owner spot-check flagged readings from earlier batches; decide licensing/verification path before public release.
