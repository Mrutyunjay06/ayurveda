# Corpus Batch 9 Report — 25 Dec 2026

Branch: `data/corpus-batch-1` (PR #1; parent agent pushes — this batch not pushed by worker).

## What was completed
- **`data/samhita/charaka/sutrasthana/chapter-16.json`** — Chikitsaprabhritiyadhyaya, **complete 41/41**, `is_sample_subset: false`, draft. 2 Gadya prose vv.1–2; 39 Padya (generic meter, not scanned). Closes Kalpana Chatushka.
- **`data/samhita/charaka/sutrasthana/chapter-17.json`** — Kiyantahshirasiyadhyaya, **complete 121/121**, `is_sample_subset: false`, draft. 5 Gadya prose vv.1–2, 101–103; 116 Padya (generic meter). Opens Roga Chatushka.

Charaka Sutrasthana Ch.1–17 now complete as drafts. Corpus: **839 → 1,001 shlokas**, 22 chapter files.

## Source provenance
- Charaka Samhita Online was **retried this batch and still unreachable** (connection failures on both chapter pages and homepage, as in batch 8), so **no CSO cross-check** — flagged in both files' `source_edition`.
- Mula (Devanagari + IAST) transcribed from caraka.net chapter API: https://www.caraka.net/api/v1/chapter/1/16 and /1/17 (retrieved 25 Dec 2026). caraka.net translations were **not** copied; mula only.
- Verse counts 41 and 121 per SARIT TEI e-text of NSP 1941 via nighantu.ageayurveda.com/text/charaka-samhita/sutrasthana/16/ and /17/.
- Licensing flag: mula ancient/public-domain; re-verify against NSP 1941 print / SARIT (CC BY-SA 3.0) before verified status or public release, as in earlier chapters.

## Numbering / boundary decisions
- caraka.net groups verse runs; split into individual numbered verses by pada-line pairs (2 lines/verse), counts matching SARIT totals exactly. Some groups (17.78–100) use single `/` between verses in source; line-pair splitting handles this.
- Rubrics excluded from count, noted per-verse: `tatra ślokāḥ` before 16.39, `bhavanti cātra` before 17.104, `tatra ślokau` before 17.120. Colophons excluded (noted 16.41, 17.121).
- Parenthetical material retained within its verse, noted: extra half-verse at 17.36, extra ojas verse at 17.75.

## Validation
- `npm run manifest:update` → `Updated data/manifest.json: 22 chapter files, 1001 shlokas indexed.` (qbank manifest regenerated, 21 questions)
- `npm run validate` → `PASS: Corpus valid (22 chapters, 1001 shlokas: 0 verified, 1001 draft) · Q-Bank valid (3 shards, 21 questions: 0 verified, 21 draft, 2 ai_assisted).`
- Warnings expected: all draft pending manual edition verification.

## Uncertain readings flagged (per-verse notes, retained as sourced)
- Ch.16: v.3 cikisa- (expected cikitsa-), v.4 avudho (abudho), v.22 bheṣajakṣapitte, v.29 cikitsārpābhṛtasya, v.31 ticchiṣya.
- Ch.17: v.5 hutāśaveśasya (expected āgniveśasya), v.6 ḍṛṣṭāḥ, v.25 ślṣmā (śleṣmā), v.35 kaphahd roge, v.61 pitta-śelṣma, v.70 mārutah, v.71 pīāsā (pipāsā), v.75 sdaṃbhiryate, v.107 a pramehī (sa pramehī).
- Single-source (caraka.net) readings throughout — owner spot-check against NSP print recommended, especially prose 17.101–103 and the 62-combination section 17.41–61.

## Known gaps
- Sushruta / Ashtanga Hridaya / Ashtanga Sangraha chapters still subsets; nothing verified anywhere; no translations/word-by-word; pada_breaks line-level; meters generic.
- Ch.14–17 lack CSO cross-check (site unreachable batches 8–9).
- Q-bank unchanged (21 questions).

## Recommended next batch
1. Charaka Sutrasthana Ch.18 Trishothiyadhyaya + Ch.19 Ashtodariyadhyaya (Roga Chatushka continues).
2. Re-cross-check ch.14–17 against Charaka Samhita Online when reachable.
3. Owner spot-check flagged readings; decide licensing/verification path before public release.
