# Corpus Batch 84 — Sushruta Uttaratantra (66/66 — Sushruta 186/186 Complete!)

Date: 2026-12-25. Branch: `feat/sushruta-uttara` (from `main` `5bb5eeb` after merging PR #22).
Brihat Trayi only. `APP_VERSION` bumped `2.9.0` → **`3.0.0`**.

## Milestone Reached
All three core Brihat Trayi treatises are now **100% ingested as draft**:
- **Charaka Samhita (`CS`)**: 120 / 120 chapters
- **Sushruta Samhita (`SS`)**: **186 / 186 chapters** (SU 46 + NI 16 + SA 10 + CI 40 + KA 8 + **UT 66**)
- **Ashtanga Hridaya (`AH`)**: 120 / 120 chapters
- Plus **Ashtanga Sangraha (`AS`)**: 1 / 150 (next PR!)

## Sources & Licensing
- **Sole mula source:** SARIT TEI `susrutasamhita.xml` (Yamashita & Muroya, Acharya NSP 1931/1938, **CC BY-SA 3.0**).
- **NO Sushruta Project eTexts mula copied.** Zero translations invented. All `verification_status: "draft"`.

## Counts Delivered
- **Uttaratantra (`SS.UT.1..66`)**: **66/66 chapters, 2,651 records**
- **0 gaps**, **0 duplicate IDs**, **0 stray Latin/digits** in Devanagari across all 2,651 records.
- Inline `[†…]` / TEI `<note>` variant notes extracted to per-verse `notes`; dagger (`†`) loci flagged without emending readings.

## Validation
- Per-file `node --check`: **OK**
- `npm run manifest:update` → **427 chapter files, 25,589 shlokas indexed** (22,938 + 2,651); Q-Bank 3 shards, 21 questions.
- `node scripts/validate-corpus.mjs` → **PASS** (0 verified, 25,589 draft).
- `node tests/run-tests.mjs` → **30/30 passed**.
- Next: **Ashtanga Sangraha (150 chapters, SARIT TEI)**, then **approved PYQ schema PR**.
