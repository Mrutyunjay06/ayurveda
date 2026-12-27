# Corpus Batch 85 — Ashtanga Sangraha Complete Draft (150/150)

Date: 2026-12-25. Branch: `feat/ashtanga-sangraha` (from `main` `b61af86` after merging PR #23).
`APP_VERSION` bumped `3.0.0` → **`3.1.0`** (lazy caching preserved — NO eager install precache).

## Milestone Reached: Full Brihat Trayi + Ashtanga Sangraha Complete as Draft!
- **Charaka Samhita (`CS`)**: 120 / 120 chapters
- **Sushruta Samhita (`SS`)**: 186 / 186 chapters
- **Ashtanga Hridaya (`AH`)**: 120 / 120 chapters
- **Ashtanga Sangraha (`AS`)**: **150 / 150 chapters** (Phase 2 stub `AS.SU.1.1` replaced by real SARIT text)

## Sources & Licensing
- **Sole mula source:** SARIT TEI `astangasangraha.xml` (Copyright 2014–2018 SARIT, **CC BY-SA 3.0**; local gitignored copy in `staging/raw/sarit/`).
- Zero translations invented; all `verification_status: "draft"`.

## Counts Delivered (150 chapters, 9,385 records)
| Sthana | Code | Chapters | Records |
|---|---|---:|---:|
| Sutrasthana | `SU` | 40 / 40 | 2,125 |
| Sharirasthana | `SA` | 12 / 12 | 512 |
| Nidanasthana | `NI` | 16 / 16 | 751 |
| Chikitsasthana | `CI` | 24 / 24 | 1,701 |
| Kalpasthana | `KA` | 8 / 8 | 559 |
| Uttarasthana | `UT` | 50 / 50 | 3,737 |
| **Total** | | **150 / 150** | **9,385** |

## Cleanup & Flags
- Continuation `<p id=None>` units merged into preceding numbered verse.
- `AS.KA.8` trailing `AS.Ka.Paribh.*` appendix retained cleanly as `AS.KA.8.paribh-*` with `xml:id` preserved in `notes`.
- Fixed 2 SARIT anomalies in `AS.UT`:
  - `AS.UT.12.3` / `12.4`: split SARIT typo `"1AS.Utt.12.4"` into standalone `AS.UT.12.4` (flagged for print check).
  - `AS.UT.40.28`: moved inline SARIT cross-reference `"(cṛ.ṣṣ 5.4.39 Cṣ 6.23.7)"` to `notes` (zero text dropped).
- **0 stray Latin/digits** in Devanagari across all 9,385 records after those 2 fixes.

## Validation
- `npm run manifest:update` → **576 chapter files, 34,973 shlokas indexed**; Q-Bank 3 shards, 21 questions.
- `node scripts/validate-corpus.mjs` → **PASS** (0 verified, 34,973 draft).
- `node tests/run-tests.mjs` → **30/30 passed**.
- Next: **Approved PYQ schema PR** (`grantha`/`sthana`/`adhyaya` nullable/`"modern"`, `pyq_occurrences[]`, `disputed`/`retired` default exclusion).
