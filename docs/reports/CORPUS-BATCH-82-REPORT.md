# Corpus Batch 82 — Sushruta Nidanasthana (16/16) & Sharirasthana (10/10)

Date: 2026-12-25. Branch: `feat/sushruta-nidana-sharira` (from `main` `8259439` after merging PRs #18, #19, #20).
Brihat Trayi only. `APP_VERSION` bumped `2.7.1` → **`2.8.0`** (lazy caching preserved).

## Sources & Licensing

- **Sole mula source:** SARIT TEI `susrutasamhita.xml` (`https://raw.githubusercontent.com/sarit/SARIT-corpus/master/susrutasamhita.xml`, Yamashita & Muroya, Acharya NSP 1931/1938, **CC BY-SA 3.0**).
- **NO Sushruta Project eTexts mula text copied.** Zero translations invented. All chapters & verses marked `verification_status: "draft"`.

## Chapters Delivered (26 chapters, 969 records)

### Nidanasthana (16/16 complete — 528 records)
| Ch | Title | Records | Padya | Gadya | Flags |
|---|---|---:|---:|---:|---|
| NI.1 | Vatavyadhinidana | 91 | 89 | 2 | — |
| NI.2 | Arshonidana | 26 | 9 | 17 | — |
| NI.3 | Ashmarinidana | 28 | 18 | 10 | — |
| NI.4 | Bhagandaranidana | 12 | 5 | 7 | **SARIT gap: `Su.2.4.4` absent** (never fabricated) |
| NI.5 | Kushthanidana | 34 | 24 | 10 | — |
| NI.6 | Pramehanidana | 27 | 13 | 14 | — |
| NI.7 | Udaranidana | 25 | 21 | 4 | — |
| NI.8 | Mudhagarbhanidana | 14 | 8 | 6 | — |
| NI.9 | Vidradhinidana | 38 | 36 | 2 | — |
| NI.10 | Visarpanadistanaroganidana | 27 | 25 | 2 | — |
| NI.11 | GranthiApacyArbudaGalagandanidana | 29 | 26 | 3 | — |
| NI.12 | Vriddhyupadamshashlipadanidana | 15 | 5 | 10 | — |
| NI.13 | Kshudraroganidana | 61 | 58 | 3 | — |
| NI.14 | Shukadoshanidana | 18 | 15 | 3 | — |
| NI.15 | Bhagnanidana | 17 | 6 | 11 | — |
| NI.16 | Mukharoganidana | 66 | 56 | 10 | — |

### Sharirasthana (10/10 complete — 441 records)
| Ch | Title | Records | Padya | Gadya | Notes |
|---|---|---:|---:|---:|---|
| SA.1 | Sarvabhutachintasharira | 22 | 8 | 14 | — |
| SA.2 | Shukrashonitashuddhisharira | 58 | 46 | 12 | — |
| SA.3 | Garbhavakrantisharira | 36 | 22 | 14 | — |
| SA.4 | Garbhavyakaranasharira | 99 | 77 | 22 | Inline `[†…]` notes extracted |
| SA.5 | Sharirasankhyavyakaranasharira | 51 | 24 | 27 | Unnumbered `<lg>` attached to `SA.5.50` |
| SA.6 | Pratyekamarmanirdeshasharira | 43 | 26 | 17 | Inline `[†…]` notes extracted |
| SA.7 | Siravarnavibhaktisharira | 23 | 17 | 6 | — |
| SA.8 | Siravyadhavidhisharira | 26 | 15 | 11 | — |
| SA.9 | Dhamanivyakaranasharira | 13 | 5 | 8 | — |
| SA.10 | Garbhinivyakaranasharira | 70 | 69 | 1 | **Merged `div n="10"` `<head>` + unnumbered 11th `<div>`** (`Su.3.10.1..70`, `trailer3.10`) |

## Notable Philological & TEI Flags
- **NI.4 gap:** SARIT jumps from `Su.2.4.3` to `Su.2.4.5` (no `Su.2.4.4`). Preserved honestly with gap note; confirm against NSP 1938 print.
- **SA.10 reconciliation:** `div n="10"` held only `<head>`; unnumbered sibling `<div>` held all 70 units + `trailer3.10` + `trailer3` (`"samāptaṃ cedaṃ sūtrasthānam"` sic for `"śārīrasthānam"`). Zero text lost.
- **SA.5.50:** Unnumbered `<lg>` (`na śakyaścakṣuṣā...`) following `(ślokau cātra bhavataḥ/)` attached cleanly to `SS.SA.5.50`.
- **144 TEI `<note>`s + inline `[†…]` / `iti pā` blocks** extracted to per-verse `notes`; **309 dagger (`†`) loci** flagged without emending readings; `SA.10.26` leading backtick stripped; `î` normalized to `ī` in Devanagari with flag.
- **0 stray Latin/digits** in Devanagari across all 969 records outside retained bracketed editorial markers.

## Validation
- `npm run manifest:update` → **313 chapter files, 20,351 shlokas indexed** (19,382 + 969); Q-Bank 3 shards, 21 questions.
- `node scripts/validate-corpus.mjs` → **PASS** (0 verified, 20,351 draft; Q-Bank 21 draft, 2 ai_assisted).
- `node tests/run-tests.mjs` → **30/30 passed**.
- Sushruta progress: **72/186 chapters** (SU 46/46, NI 16/16, SA 10/10). Next: Chikitsa (40), Kalpa (8), Uttara (66), then Ashtanga Sangraha.
