# Corpus Batch 80 — Sushruta Sutrasthana 19–46 (Complete 46/46)

Date: 2026-12-25. Branch: `feat/sushruta-su-19-46` (from `origin/main` `74ba928`).
Brihat Trayi only. Charaka and Ashtanga Hridaya files untouched; `manifest:update` re-run at end.
IDs `SS.SU.<ch>.<n>`. `APP_VERSION` bumped to `2.7.0` in `sw.js`.

## Sources & Licensing

- **Primary (sole mula source):** SARIT TEI `susrutasamhita.xml` (`https://raw.githubusercontent.com/sarit/SARIT-corpus/master/susrutasamhita.xml`, Yamashita & Muroya transcription of Y. T. Acharya Bombay NSP 1931/1938 editions, **CC BY-SA 3.0**; local gitignored copy in `staging/raw/sarit/`).
- **NO Sushruta Project eTexts mula text copied** (per Batch 76 finding: commentary glosses interleaved inline and no licence stated in TEI header).
- No translations copied or generated. `verification_status: "draft"` on every chapter and verse.
- Mula is public domain; SARIT transcription CC BY-SA 3.0 is compatible with repo CC-BY-SA-4.0 with attribution and share-alike.

## Chapters Delivered (28 chapters, 1,565 records)

| Ch | Title | Records | Padya | Gadya |
|---|---|---:|---:|---:|
| SU.19 | Vranitopasaniyadhyaya | 37 | 22 | 15 |
| SU.20 | Hitahitiyadhyaya | 30 | 17 | 13 |
| SU.21 | Vranaprashnadhyaya | 40 | 17 | 23 |
| SU.22 | Vranasravavijnaniyadhyaya | 13 | 3 | 10 |
| SU.23 | Krityakrityavidhyadhyaya | 21 | 13 | 8 |
| SU.24 | Vyadhisamuddeshiyadhyaya | 12 | 2 | 10 |
| SU.25 | Ashtavidhashastrakarmiyadhyaya | 46 | 44 | 2 |
| SU.26 | Pranashtashalyavijnaniyadhyaya | 23 | 10 | 13 |
| SU.27 | Shalyapanayaniyadhyaya | 26 | 5 | 21 |
| SU.28 | Viparitaviparitavranavijnaniyadhyaya | 21 | 19 | 2 |
| SU.29 | Viparitaviparitasvapnanidarshaniyadhyaya | 81 | 79 | 2 |
| SU.30 | Panchendriyarthavipratipattyadhyaya | 23 | 21 | 2 |
| SU.31 | Chayavipratipattyadhyaya | 32 | 30 | 2 |
| SU.32 | Svabhavavipratipattyadhyaya | 7 | 3 | 4 |
| SU.33 | Avaraniyadhyaya | 26 | 24 | 2 |
| SU.34 | Yuktaseniyadhyaya | 24 | 22 | 2 |
| SU.35 | Aturopakramaniyadhyaya | 50 | 33 | 17 |
| SU.36 | Bhumipravibhagiyadhyaya | 16 | 9 | 7 |
| SU.37 | Mishrakadhyaya | 34 | 32 | 2 |
| SU.38 | Dravyasangrahaniyadhyaya | 82 | 39 | 43 |
| SU.39 | Samshodhanasamshamaniyadhyaya | 14 | 4 | 10 |
| SU.40 | Dravyarasagunaviryavipakavijnaniyadhyaya | 21 | 14 | 7 |
| SU.41 | Dravyavisheshavijnaniyadhyaya | 12 | 5 | 7 |
| SU.42 | Rasavisheshavijnaniyadhyaya | 13 | 1 | 12 |
| SU.43 | Vamanadravyavikalpavijnaniyadhyaya | 11 | 3 | 8 |
| SU.44 | Virecanadravyavikalpavijnaniyadhyaya | 91 | 89 | 2 |
| SU.45 | Dravadravyavijnaniyadhyaya | 229 | 181 | 48 |
| SU.46 | Annapanavidhyadhyaya | 530 | 480 | 50 |
| **Total** | **28 chapters** | **1,565** | **1,221** | **344** |

Sushruta Sutrasthana is now **46/46 chapters complete** (550 + 1,565 = **2,115 records**).

## Dialect Handling & Flags

- **Print numbering:** 100% gapless `1..N` in all 28 chapters (`gaps: []` verified).
- **Special XML structures handled cleanly:**
  - `SU.22`: includes 2 `<lg>` stanzas (`Su.1.22.9ab/cd`, `Su.1.22.10ab/cd`) alongside `<ab>` units.
  - `ef` third half-verse lines merged into parent verse as 3-line `pada_breaks` (`SU.19.35`, `29.15`, `29.36`, `34.5`, `35.11`, `37.10`, `44.4`, `44.86`, `45.48`, `45.82`, `46.49`, `46.60`, `46.116`, `46.136`, etc.); trailing SARIT `^` continuation marker stripped into `notes`.
  - Sub-units merged into parent print numbers: `SU.41.4` (`4.1`–`4.5`), `SU.42.8` (`8.1`–`8.3` + `8`), `SU.42.10` (`10.1`–`10.6`), `SU.43.3` (`3` + `3.1`–`3.2`).
  - Varga headers/colophons (`<label>`, `<p>`, `SU.45.132`, `148v`, `217v`, `SU.46.281v`) and `bhavati/ślokau cātra` rubrics stored in per-verse `notes`, not counted as verses.
  - `SU.45.65a` (`dadhi tu...`) and `SU.45.132v` (`madhu tu...`) mapped cleanly to print nos. `65` and `132`.
  - Leading editorial markers `{ṃ.4}` (`SU.42.8`) and `{ṃ.6}` (`SU.42.10`) moved into `notes`.
  - Missing `<trailer>` elements noted in `SU.22` and `SU.36` `summary_note`.
- **39 verses flagged for NSP 1938 print verification** (bracketed/uncertain `(?…)`/`[…]` or inline editorial/variant `(ā.…)`/`{…}` markers retained verbatim):
  `SS.SU.19.29, SS.SU.23.12, SS.SU.25.1, SS.SU.27.5, SS.SU.27.12, SS.SU.27.16, SS.SU.29.63, SS.SU.35.12, SS.SU.36.7, SS.SU.38.6, SS.SU.38.24, SS.SU.39.8, SS.SU.39.10, SS.SU.40.10, SS.SU.40.20, SS.SU.41.4, SS.SU.41.6, SS.SU.42.5, SS.SU.42.8, SS.SU.42.9, SS.SU.42.10, SS.SU.44.38, SS.SU.45.160, SS.SU.45.181, SS.SU.46.21, SS.SU.46.42, SS.SU.46.191, SS.SU.46.196, SS.SU.46.249, SS.SU.46.290, SS.SU.46.313, SS.SU.46.378, SS.SU.46.428, SS.SU.46.445, SS.SU.46.452, SS.SU.46.471, SS.SU.46.491, SS.SU.46.501, SS.SU.46.510`.
- **Zero stray Latin/digits** in Devanagari across all 1,565 records outside retained `{…}` / `(ā.…)` / `(O.…)` markers.

## Sharirasthana Reconciliation Finding (Ready for Step 3)

Inspected `div` #3 (`Sharirasthana`) in `staging/raw/sarit/susrutasamhita.xml`:
- SARIT has **11 `<div>` elements**, NOT 11 chapters:
  - `div n="1"` .. `div n="9"`: normal canonical chapters 1–9.
  - `div n="10"` (`type="level2"`): contains **only** `<head>daśamo 'dhyāyaḥ |</head>` (0 units).
  - 11th unnumbered `<div>` (no `n`/`type` attribute): contains **Chapter 10** (`Garbhiṇīvyākaraṇaśārīra`, 70 `<l>` + 1 `<ab>` + 2 `<p>`, `Su.3.10.1` .. `trailer3`).
- **Conclusion:** Canonical Sharirasthana is **10 chapters**, matching `data/manifest.json` (`10`). Merging the 10th `<head>` with its unnumbered sibling `<div>` resolves the discrepancy cleanly with zero lost text.

## Validation

- `npm run manifest:update` → **287 chapter files, 19,382 shlokas indexed** (17,817 + 1,565); Q-Bank 3 shards, 21 questions.
- `node scripts/validate-corpus.mjs` → **PASS** (0 verified, 19,382 draft; 0 verified, 21 draft, 2 ai_assisted Q-Bank).
- `node tests/run-tests.mjs` → **28 passed**.
- Per-file `node --check` → verified prior to push.
