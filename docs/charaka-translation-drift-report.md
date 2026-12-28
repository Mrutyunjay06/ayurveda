# Charaka Translation Drift Report (`d447494` vs. SARIT TEI Re-import)

Generated on branch `chore/charaka-notes-and-drift-flags` (baseline `main` @ `385eed9`, `v3.28.0`).
All `4,217` Charaka `translations.en` draft entries across `70` chapters remain preserved in the corpus JSON (`0` deleted, `0` marked `verified`).

## Normalization & Classification Rule

- Normalize both `d447494` and current `sanskrit_devanagari` to Unicode `NFC`.
- Retain only Devanagari block characters (`U+0900..U+097F`) and strip `।`, `॥`, and `ऽ` (avagraha).
- **Identical:** normalized strings match exactly.
- **Major drift:** `|len(new) - len(old)| >= 40` OR `|len(new) - len(old)| / max(len(old), len(new), 1) >= 0.25`.
- **Minor drift:** normalized strings differ, below major-drift threshold.

## Summary Counts

| Category | Pre-extraction (`385eed9`) | Post-extraction (current branch) | UI Behavior |
| --- | ---: | ---: | --- |
| Identical (ignoring dandas/avagraha) | 3,551 | 3,554 | Shown normally (draft) |
| Minor drift | 589 | 587 | Shown normally (draft, queued for eventual review) |
| Major drift | 77 | 76 | Flagged `drift_status: "major_drift"` & hidden in Reader UI pending recheck |
| **Total `translations.en` entries** | **4,217** | **4,217** | **0 deleted, 0 verified** |

## Cured by Inline Editorial Marker Extraction

- **`CS.CI.3.188`** (`major` → `identical`): extracted transliterated English commentary note `("अग्निवेशसंहिता" इन् चक्रपानिदत्त'स् चोम्मेन्तर्य्)` / `("agniveśasaṃhitā" in cakrapānidatta's commentary)` into `notes`. Remaining *mūla* matches `d447494` identically.
- **`CS.SA.2.8`** (`minor` → `identical`): extracted inline SARIT variant note `['विबद्धं इति पा+]` / `['vibaddhaṃ'iti pā+]` into `notes`.
- **`CS.SU.27.249`** (`minor` → `identical`): extracted inline SARIT cross-reference `(=सू.सू.45.142च्द्)` / `(=Sū.sū.45.142cd)` into `notes` (`वर्गोऽयं` preserved).
- Verified cured IDs: `CS.CI.3.188`, `CS.SA.2.8`, `CS.SU.27.249`.

## Retained Verbatim & Flagged in `notes` (Uncertain Readings)

- **Charaka `(...?)` tokens (8 verses, unchanged *mūla*):** `CS.CI.6.41`, `CS.CI.7.13`, `CS.SA.8.5`, `CS.SA.8.38`, `CS.SA.8.47`, `CS.SA.8.51`, `CS.SA.8.55`, `CS.VI.8.87`.
- **Sushruta `{??}` token (1 verse, untouched):** `SS.SU.39.10` (`data/samhita/sushruta/sutrasthana/chapter-39.json`, already flagged in `notes` pending NSP 1938 print).
- **General Charaka `(...)` tokens (240 remaining):** retained verbatim because they contain Sanskrit variant words, lines, or enumerations requiring print collation.

## Pre-Extraction Major Drift Entries (77 total: 76 flagged/hidden + 1 cured)

| # | Verse ID | File | Old chars | New chars | Δ | Ratio | Status |
| ---: | --- | --- | ---: | ---: | ---: | ---: | --- |
| 1 | `CS.NI.6.7` | `data/samhita/charaka/nidanasthana/chapter-06.json` | 75 | 370 | 295 | 0.797 | Flagged `major_drift` (hidden in UI) |
| 2 | `CS.SU.7.35` | `data/samhita/charaka/sutrasthana/chapter-07.json` | 68 | 218 | 150 | 0.688 | Flagged `major_drift` (hidden in UI) |
| 3 | `CS.CI.1.4-53` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 85 | 269 | 184 | 0.684 | Flagged `major_drift` (hidden in UI) |
| 4 | `CS.CI.1.4-55` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 78 | 242 | 164 | 0.678 | Flagged `major_drift` (hidden in UI) |
| 5 | `CS.CI.1.3-52` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 228 | 76 | 152 | 0.667 | Flagged `major_drift` (hidden in UI) |
| 6 | `CS.CI.1.4-56` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 222 | 77 | 145 | 0.653 | Flagged `major_drift` (hidden in UI) |
| 7 | `CS.CI.4.77` | `data/samhita/charaka/chikitsasthana/chapter-04.json` | 92 | 215 | 123 | 0.572 | Flagged `major_drift` (hidden in UI) |
| 8 | `CS.SU.30.32` | `data/samhita/charaka/sutrasthana/chapter-30.json` | 170 | 394 | 224 | 0.569 | Flagged `major_drift` (hidden in UI) |
| 9 | `CS.VI.8.157` | `data/samhita/charaka/vimanasthana/chapter-08.json` | 72 | 155 | 83 | 0.535 | Flagged `major_drift` (hidden in UI) |
| 10 | `CS.CI.1.1-8` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 39 | 83 | 44 | 0.530 | Flagged `major_drift` (hidden in UI) |
| 11 | `CS.CI.1.3-51` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 111 | 230 | 119 | 0.517 | Flagged `major_drift` (hidden in UI) |
| 12 | `CS.SU.28.12` | `data/samhita/charaka/sutrasthana/chapter-28.json` | 37 | 76 | 39 | 0.513 | Flagged `major_drift` (hidden in UI) |
| 13 | `CS.SU.13.90` | `data/samhita/charaka/sutrasthana/chapter-13.json` | 73 | 147 | 74 | 0.503 | Flagged `major_drift` (hidden in UI) |
| 14 | `CS.SU.13.12` | `data/samhita/charaka/sutrasthana/chapter-13.json` | 71 | 143 | 72 | 0.503 | Flagged `major_drift` (hidden in UI) |
| 15 | `CS.SU.5.11` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 74 | 37 | 37 | 0.500 | Flagged `major_drift` (hidden in UI) |
| 16 | `CS.SU.7.33` | `data/samhita/charaka/sutrasthana/chapter-07.json` | 75 | 147 | 72 | 0.490 | Flagged `major_drift` (hidden in UI) |
| 17 | `CS.SU.5.49` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 40 | 77 | 37 | 0.481 | Flagged `major_drift` (hidden in UI) |
| 18 | `CS.SU.1.66` | `data/samhita/charaka/sutrasthana/chapter-01.json` | 74 | 141 | 67 | 0.475 | Flagged `major_drift` (hidden in UI) |
| 19 | `CS.CI.1.3-46` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 63 | 119 | 56 | 0.471 | Flagged `major_drift` (hidden in UI) |
| 20 | `CS.CI.2.1-1` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 81 | 43 | 38 | 0.469 | Flagged `major_drift` (hidden in UI) |
| 21 | `CS.CI.1.3-55` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 38 | 71 | 33 | 0.465 | Flagged `major_drift` (hidden in UI) |
| 22 | `CS.CI.3.290` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 72 | 134 | 62 | 0.463 | Flagged `major_drift` (hidden in UI) |
| 23 | `CS.SU.5.40` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 45 | 80 | 35 | 0.438 | Flagged `major_drift` (hidden in UI) |
| 24 | `CS.CI.3.261` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 69 | 117 | 48 | 0.410 | Flagged `major_drift` (hidden in UI) |
| 25 | `CS.SU.5.45` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 99 | 60 | 39 | 0.394 | Flagged `major_drift` (hidden in UI) |
| 26 | `CS.CI.1.1-11` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 67 | 108 | 41 | 0.380 | Flagged `major_drift` (hidden in UI) |
| 27 | `CS.CI.2.2-3` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 72 | 116 | 44 | 0.379 | Flagged `major_drift` (hidden in UI) |
| 28 | `CS.CI.2.2-1` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 69 | 43 | 26 | 0.377 | Flagged `major_drift` (hidden in UI) |
| 29 | `CS.CI.1.1-12` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 109 | 68 | 41 | 0.376 | Flagged `major_drift` (hidden in UI) |
| 30 | `CS.SU.28.11` | `data/samhita/charaka/sutrasthana/chapter-28.json` | 106 | 67 | 39 | 0.368 | Flagged `major_drift` (hidden in UI) |
| 31 | `CS.CI.1.3-1` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 61 | 39 | 22 | 0.361 | Flagged `major_drift` (hidden in UI) |
| 32 | `CS.CI.2.3-19` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 89 | 139 | 50 | 0.360 | Flagged `major_drift` (hidden in UI) |
| 33 | `CS.CI.3.188` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 79 | 123 | 44 | 0.358 | Cured (`identical` after note extraction) |
| 34 | `CS.CI.2.3-1` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 67 | 43 | 24 | 0.358 | Flagged `major_drift` (hidden in UI) |
| 35 | `CS.CI.2.4-1` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 71 | 46 | 25 | 0.352 | Flagged `major_drift` (hidden in UI) |
| 36 | `CS.CI.3.148` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 71 | 109 | 38 | 0.349 | Flagged `major_drift` (hidden in UI) |
| 37 | `CS.SU.22.12` | `data/samhita/charaka/sutrasthana/chapter-22.json` | 118 | 77 | 41 | 0.347 | Flagged `major_drift` (hidden in UI) |
| 38 | `CS.CI.3.141` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 72 | 110 | 38 | 0.345 | Flagged `major_drift` (hidden in UI) |
| 39 | `CS.SU.5.17` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 122 | 81 | 41 | 0.336 | Flagged `major_drift` (hidden in UI) |
| 40 | `CS.SU.27.122` | `data/samhita/charaka/sutrasthana/chapter-27.json` | 77 | 116 | 39 | 0.336 | Flagged `major_drift` (hidden in UI) |
| 41 | `CS.CI.1.4-1` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 69 | 46 | 23 | 0.333 | Flagged `major_drift` (hidden in UI) |
| 42 | `CS.CI.3.167` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 69 | 103 | 34 | 0.330 | Flagged `major_drift` (hidden in UI) |
| 43 | `CS.CI.1.3-39` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 76 | 112 | 36 | 0.321 | Flagged `major_drift` (hidden in UI) |
| 44 | `CS.CI.4.28` | `data/samhita/charaka/chikitsasthana/chapter-04.json` | 72 | 106 | 34 | 0.321 | Flagged `major_drift` (hidden in UI) |
| 45 | `CS.SU.22.15` | `data/samhita/charaka/sutrasthana/chapter-22.json` | 82 | 120 | 38 | 0.317 | Flagged `major_drift` (hidden in UI) |
| 46 | `CS.SU.5.50` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 118 | 81 | 37 | 0.314 | Flagged `major_drift` (hidden in UI) |
| 47 | `CS.CI.2.2-26` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 93 | 135 | 42 | 0.311 | Flagged `major_drift` (hidden in UI) |
| 48 | `CS.CI.3.85` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 82 | 119 | 37 | 0.311 | Flagged `major_drift` (hidden in UI) |
| 49 | `CS.SU.27.123` | `data/samhita/charaka/sutrasthana/chapter-27.json` | 127 | 88 | 39 | 0.307 | Flagged `major_drift` (hidden in UI) |
| 50 | `CS.CI.1.3-16` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 71 | 102 | 31 | 0.304 | Flagged `major_drift` (hidden in UI) |
| 51 | `CS.CI.2.4-28` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 79 | 113 | 34 | 0.301 | Flagged `major_drift` (hidden in UI) |
| 52 | `CS.CI.2.2-5` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 74 | 105 | 31 | 0.295 | Flagged `major_drift` (hidden in UI) |
| 53 | `CS.CI.3.154` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 74 | 105 | 31 | 0.295 | Flagged `major_drift` (hidden in UI) |
| 54 | `CS.CI.3.327` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 74 | 105 | 31 | 0.295 | Flagged `major_drift` (hidden in UI) |
| 55 | `CS.SU.5.77` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 70 | 99 | 29 | 0.293 | Flagged `major_drift` (hidden in UI) |
| 56 | `CS.CI.1.4-46` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 84 | 118 | 34 | 0.288 | Flagged `major_drift` (hidden in UI) |
| 57 | `CS.CI.3.45` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 68 | 95 | 27 | 0.284 | Flagged `major_drift` (hidden in UI) |
| 58 | `CS.CI.3.292` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 71 | 98 | 27 | 0.276 | Flagged `major_drift` (hidden in UI) |
| 59 | `CS.CI.4.60` | `data/samhita/charaka/chikitsasthana/chapter-04.json` | 58 | 80 | 22 | 0.275 | Flagged `major_drift` (hidden in UI) |
| 60 | `CS.CI.3.245` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 61 | 84 | 23 | 0.274 | Flagged `major_drift` (hidden in UI) |
| 61 | `CS.CI.2.3-17` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 100 | 137 | 37 | 0.270 | Flagged `major_drift` (hidden in UI) |
| 62 | `CS.CI.3.1` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 45 | 33 | 12 | 0.267 | Flagged `major_drift` (hidden in UI) |
| 63 | `CS.CI.2.1-26` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 77 | 104 | 27 | 0.260 | Flagged `major_drift` (hidden in UI) |
| 64 | `CS.CI.3.57` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 74 | 100 | 26 | 0.260 | Flagged `major_drift` (hidden in UI) |
| 65 | `CS.CI.3.11` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 65 | 87 | 22 | 0.253 | Flagged `major_drift` (hidden in UI) |
| 66 | `CS.CI.1.1-36` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 103 | 77 | 26 | 0.252 | Flagged `major_drift` (hidden in UI) |
| 67 | `CS.CI.2.1-48` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 102 | 136 | 34 | 0.250 | Flagged `major_drift` (hidden in UI) |
| 68 | `CS.CI.3.153` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 78 | 104 | 26 | 0.250 | Flagged `major_drift` (hidden in UI) |
| 69 | `CS.CI.1.4-3` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 444 | 580 | 136 | 0.234 | Flagged `major_drift` (hidden in UI) |
| 70 | `CS.NI.6.8` | `data/samhita/charaka/nidanasthana/chapter-06.json` | 1290 | 995 | 295 | 0.229 | Flagged `major_drift` (hidden in UI) |
| 71 | `CS.CI.1.2-12` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 176 | 227 | 51 | 0.225 | Flagged `major_drift` (hidden in UI) |
| 72 | `CS.SU.30.33` | `data/samhita/charaka/sutrasthana/chapter-30.json` | 224 | 268 | 44 | 0.164 | Flagged `major_drift` (hidden in UI) |
| 73 | `CS.CI.1.2-11` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 597 | 713 | 116 | 0.163 | Flagged `major_drift` (hidden in UI) |
| 74 | `CS.CI.1.1-76` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 351 | 409 | 58 | 0.142 | Flagged `major_drift` (hidden in UI) |
| 75 | `CS.CI.1.4-6` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 385 | 425 | 40 | 0.094 | Flagged `major_drift` (hidden in UI) |
| 76 | `CS.CI.3.267` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 1023 | 1119 | 96 | 0.086 | Flagged `major_drift` (hidden in UI) |
| 77 | `CS.SU.19.4` | `data/samhita/charaka/sutrasthana/chapter-19.json` | 2810 | 2770 | 40 | 0.014 | Flagged `major_drift` (hidden in UI) |

## Pre-Extraction Minor Drift Entries (589 total: 587 remaining + 2 cured)

| # | Verse ID | File | Old chars | New chars | Δ | Ratio | Status |
| ---: | --- | --- | ---: | ---: | ---: | ---: | --- |
| 1 | `CS.CI.1.3-22` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 70 | 93 | 23 | 0.247 | Minor drift (visible draft) |
| 2 | `CS.CI.3.37` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 70 | 93 | 23 | 0.247 | Minor drift (visible draft) |
| 3 | `CS.CI.3.44` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 67 | 89 | 22 | 0.247 | Minor drift (visible draft) |
| 4 | `CS.CI.4.38` | `data/samhita/charaka/chikitsasthana/chapter-04.json` | 67 | 89 | 22 | 0.247 | Minor drift (visible draft) |
| 5 | `CS.CI.3.13` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 86 | 114 | 28 | 0.246 | Minor drift (visible draft) |
| 6 | `CS.CI.1.1-35` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 82 | 108 | 26 | 0.241 | Minor drift (visible draft) |
| 7 | `CS.CI.2.1-44` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 57 | 75 | 18 | 0.240 | Minor drift (visible draft) |
| 8 | `CS.CI.3.313` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 77 | 101 | 24 | 0.238 | Minor drift (visible draft) |
| 9 | `CS.CI.3.169` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 64 | 84 | 20 | 0.238 | Minor drift (visible draft) |
| 10 | `CS.CI.2.4-7` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 78 | 102 | 24 | 0.235 | Minor drift (visible draft) |
| 11 | `CS.CI.3.166` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 69 | 90 | 21 | 0.233 | Minor drift (visible draft) |
| 12 | `CS.CI.2.4-9` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 76 | 99 | 23 | 0.232 | Minor drift (visible draft) |
| 13 | `CS.CI.2.1-41` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 117 | 152 | 35 | 0.230 | Minor drift (visible draft) |
| 14 | `CS.CI.3.16` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 77 | 100 | 23 | 0.230 | Minor drift (visible draft) |
| 15 | `CS.CI.3.27` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 78 | 101 | 23 | 0.228 | Minor drift (visible draft) |
| 16 | `CS.CI.3.60` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 72 | 93 | 21 | 0.226 | Minor drift (visible draft) |
| 17 | `CS.CI.3.152` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 80 | 103 | 23 | 0.223 | Minor drift (visible draft) |
| 18 | `CS.CI.1.1-4` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 64 | 82 | 18 | 0.220 | Minor drift (visible draft) |
| 19 | `CS.CI.4.19` | `data/samhita/charaka/chikitsasthana/chapter-04.json` | 79 | 101 | 22 | 0.218 | Minor drift (visible draft) |
| 20 | `CS.CI.1.4-32` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 68 | 87 | 19 | 0.218 | Minor drift (visible draft) |
| 21 | `CS.CI.3.302` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 61 | 78 | 17 | 0.218 | Minor drift (visible draft) |
| 22 | `CS.CI.3.149` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 65 | 83 | 18 | 0.217 | Minor drift (visible draft) |
| 23 | `CS.CI.3.263` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 82 | 104 | 22 | 0.212 | Minor drift (visible draft) |
| 24 | `CS.CI.1.3-40` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 97 | 123 | 26 | 0.211 | Minor drift (visible draft) |
| 25 | `CS.CI.2.4-12` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 76 | 96 | 20 | 0.208 | Minor drift (visible draft) |
| 26 | `CS.CI.3.262` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 73 | 92 | 19 | 0.207 | Minor drift (visible draft) |
| 27 | `CS.CI.4.50` | `data/samhita/charaka/chikitsasthana/chapter-04.json` | 73 | 92 | 19 | 0.207 | Minor drift (visible draft) |
| 28 | `CS.CI.3.336` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 72 | 90 | 18 | 0.200 | Minor drift (visible draft) |
| 29 | `CS.CI.1.1-3` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 91 | 73 | 18 | 0.198 | Minor drift (visible draft) |
| 30 | `CS.CI.1.4-52` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 74 | 92 | 18 | 0.196 | Minor drift (visible draft) |
| 31 | `CS.CI.4.51` | `data/samhita/charaka/chikitsasthana/chapter-04.json` | 74 | 92 | 18 | 0.196 | Minor drift (visible draft) |
| 32 | `CS.CI.3.189` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 70 | 87 | 17 | 0.195 | Minor drift (visible draft) |
| 33 | `CS.CI.2.3-31` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 79 | 98 | 19 | 0.194 | Minor drift (visible draft) |
| 34 | `CS.CI.1.1-24` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 71 | 88 | 17 | 0.193 | Minor drift (visible draft) |
| 35 | `CS.CI.3.217` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 67 | 83 | 16 | 0.193 | Minor drift (visible draft) |
| 36 | `CS.CI.4.52` | `data/samhita/charaka/chikitsasthana/chapter-04.json` | 63 | 78 | 15 | 0.192 | Minor drift (visible draft) |
| 37 | `CS.CI.3.130` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 76 | 94 | 18 | 0.191 | Minor drift (visible draft) |
| 38 | `CS.CI.1.3-36` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 68 | 84 | 16 | 0.190 | Minor drift (visible draft) |
| 39 | `CS.CI.3.335` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 60 | 74 | 14 | 0.189 | Minor drift (visible draft) |
| 40 | `CS.CI.1.4-57` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 78 | 96 | 18 | 0.188 | Minor drift (visible draft) |
| 41 | `CS.CI.1.1-80` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 100 | 123 | 23 | 0.187 | Minor drift (visible draft) |
| 42 | `CS.CI.3.303` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 74 | 91 | 17 | 0.187 | Minor drift (visible draft) |
| 43 | `CS.CI.2.2-11` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 70 | 86 | 16 | 0.186 | Minor drift (visible draft) |
| 44 | `CS.CI.3.143` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 70 | 86 | 16 | 0.186 | Minor drift (visible draft) |
| 45 | `CS.CI.3.111` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 75 | 92 | 17 | 0.185 | Minor drift (visible draft) |
| 46 | `CS.CI.1.1-40` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 76 | 93 | 17 | 0.183 | Minor drift (visible draft) |
| 47 | `CS.CI.2.1-50` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 81 | 99 | 18 | 0.182 | Minor drift (visible draft) |
| 48 | `CS.SU.5.76` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 69 | 84 | 15 | 0.179 | Minor drift (visible draft) |
| 49 | `CS.CI.2.4-51` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 64 | 78 | 14 | 0.179 | Minor drift (visible draft) |
| 50 | `CS.CI.3.88` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 84 | 102 | 18 | 0.176 | Minor drift (visible draft) |
| 51 | `CS.CI.1.2-19` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 70 | 85 | 15 | 0.176 | Minor drift (visible draft) |
| 52 | `CS.CI.1.2-20` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 85 | 70 | 15 | 0.176 | Minor drift (visible draft) |
| 53 | `CS.CI.4.21` | `data/samhita/charaka/chikitsasthana/chapter-04.json` | 86 | 104 | 18 | 0.173 | Minor drift (visible draft) |
| 54 | `CS.CI.3.161` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 74 | 89 | 15 | 0.169 | Minor drift (visible draft) |
| 55 | `CS.CI.4.76` | `data/samhita/charaka/chikitsasthana/chapter-04.json` | 84 | 101 | 17 | 0.168 | Minor drift (visible draft) |
| 56 | `CS.CI.3.163` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 75 | 90 | 15 | 0.167 | Minor drift (visible draft) |
| 57 | `CS.CI.3.175` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 75 | 90 | 15 | 0.167 | Minor drift (visible draft) |
| 58 | `CS.CI.1.1-53` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 70 | 84 | 14 | 0.167 | Minor drift (visible draft) |
| 59 | `CS.CI.3.226` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 70 | 84 | 14 | 0.167 | Minor drift (visible draft) |
| 60 | `CS.CI.3.6` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 72 | 86 | 14 | 0.163 | Minor drift (visible draft) |
| 61 | `CS.CI.2.1-49` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 111 | 93 | 18 | 0.162 | Minor drift (visible draft) |
| 62 | `CS.CI.4.35` | `data/samhita/charaka/chikitsasthana/chapter-04.json` | 79 | 94 | 15 | 0.160 | Minor drift (visible draft) |
| 63 | `CS.CI.1.4-27` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 68 | 81 | 13 | 0.160 | Minor drift (visible draft) |
| 64 | `CS.CI.1.1-54` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 64 | 76 | 12 | 0.158 | Minor drift (visible draft) |
| 65 | `CS.CI.3.319` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 75 | 89 | 14 | 0.157 | Minor drift (visible draft) |
| 66 | `CS.CI.3.121` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 70 | 83 | 13 | 0.157 | Minor drift (visible draft) |
| 67 | `CS.CI.3.20` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 81 | 96 | 15 | 0.156 | Minor drift (visible draft) |
| 68 | `CS.CI.4.81` | `data/samhita/charaka/chikitsasthana/chapter-04.json` | 98 | 116 | 18 | 0.155 | Minor drift (visible draft) |
| 69 | `CS.SU.15.23` | `data/samhita/charaka/sutrasthana/chapter-15.json` | 60 | 71 | 11 | 0.155 | Minor drift (visible draft) |
| 70 | `CS.CI.2.4-5` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 78 | 92 | 14 | 0.152 | Minor drift (visible draft) |
| 71 | `CS.CI.2.2-19` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 67 | 79 | 12 | 0.152 | Minor drift (visible draft) |
| 72 | `CS.CI.1.4-38` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 73 | 86 | 13 | 0.151 | Minor drift (visible draft) |
| 73 | `CS.SU.15.18` | `data/samhita/charaka/sutrasthana/chapter-15.json` | 62 | 73 | 11 | 0.151 | Minor drift (visible draft) |
| 74 | `CS.SU.5.68` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 88 | 75 | 13 | 0.148 | Minor drift (visible draft) |
| 75 | `CS.CI.1.3-62` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 69 | 81 | 12 | 0.148 | Minor drift (visible draft) |
| 76 | `CS.CI.3.318` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 69 | 81 | 12 | 0.148 | Minor drift (visible draft) |
| 77 | `CS.CI.1.3-38` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 81 | 95 | 14 | 0.147 | Minor drift (visible draft) |
| 78 | `CS.CI.1.1-51` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 82 | 96 | 14 | 0.146 | Minor drift (visible draft) |
| 79 | `CS.CI.2.3-9` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 76 | 89 | 13 | 0.146 | Minor drift (visible draft) |
| 80 | `CS.CI.2.4-11` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 76 | 89 | 13 | 0.146 | Minor drift (visible draft) |
| 81 | `CS.CI.2.4-19` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 76 | 89 | 13 | 0.146 | Minor drift (visible draft) |
| 82 | `CS.SU.5.22` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 65 | 76 | 11 | 0.145 | Minor drift (visible draft) |
| 83 | `CS.CI.3.281` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 77 | 90 | 13 | 0.144 | Minor drift (visible draft) |
| 84 | `CS.CI.3.102` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 78 | 91 | 13 | 0.143 | Minor drift (visible draft) |
| 85 | `CS.CI.4.98` | `data/samhita/charaka/chikitsasthana/chapter-04.json` | 103 | 120 | 17 | 0.142 | Minor drift (visible draft) |
| 86 | `CS.CI.1.4-51` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 85 | 99 | 14 | 0.141 | Minor drift (visible draft) |
| 87 | `CS.CI.3.155` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 73 | 85 | 12 | 0.141 | Minor drift (visible draft) |
| 88 | `CS.SU.20.20` | `data/samhita/charaka/sutrasthana/chapter-20.json` | 67 | 78 | 11 | 0.141 | Minor drift (visible draft) |
| 89 | `CS.SU.11.64` | `data/samhita/charaka/sutrasthana/chapter-11.json` | 62 | 72 | 10 | 0.139 | Minor drift (visible draft) |
| 90 | `CS.CI.3.325` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 75 | 87 | 12 | 0.138 | Minor drift (visible draft) |
| 91 | `CS.CI.2.1-32` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 69 | 80 | 11 | 0.138 | Minor drift (visible draft) |
| 92 | `CS.CI.2.3-28` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 70 | 81 | 11 | 0.136 | Minor drift (visible draft) |
| 93 | `CS.SU.20.23` | `data/samhita/charaka/sutrasthana/chapter-20.json` | 70 | 81 | 11 | 0.136 | Minor drift (visible draft) |
| 94 | `CS.SU.14.68` | `data/samhita/charaka/sutrasthana/chapter-14.json` | 71 | 82 | 11 | 0.134 | Minor drift (visible draft) |
| 95 | `CS.SU.8.30` | `data/samhita/charaka/sutrasthana/chapter-08.json` | 71 | 82 | 11 | 0.134 | Minor drift (visible draft) |
| 96 | `CS.CI.2.2-30` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 111 | 128 | 17 | 0.133 | Minor drift (visible draft) |
| 97 | `CS.SU.1.136` | `data/samhita/charaka/sutrasthana/chapter-01.json` | 72 | 83 | 11 | 0.133 | Minor drift (visible draft) |
| 98 | `CS.SU.11.56` | `data/samhita/charaka/sutrasthana/chapter-11.json` | 72 | 83 | 11 | 0.133 | Minor drift (visible draft) |
| 99 | `CS.SU.21.5` | `data/samhita/charaka/sutrasthana/chapter-21.json` | 72 | 83 | 11 | 0.133 | Minor drift (visible draft) |
| 100 | `CS.SU.10.23` | `data/samhita/charaka/sutrasthana/chapter-10.json` | 65 | 75 | 10 | 0.133 | Minor drift (visible draft) |
| 101 | `CS.SU.12.15` | `data/samhita/charaka/sutrasthana/chapter-12.json` | 66 | 76 | 10 | 0.132 | Minor drift (visible draft) |
| 102 | `CS.SU.10.7` | `data/samhita/charaka/sutrasthana/chapter-10.json` | 73 | 84 | 11 | 0.131 | Minor drift (visible draft) |
| 103 | `CS.SU.16.39` | `data/samhita/charaka/sutrasthana/chapter-16.json` | 73 | 84 | 11 | 0.131 | Minor drift (visible draft) |
| 104 | `CS.SU.17.104` | `data/samhita/charaka/sutrasthana/chapter-17.json` | 73 | 84 | 11 | 0.131 | Minor drift (visible draft) |
| 105 | `CS.SU.7.63` | `data/samhita/charaka/sutrasthana/chapter-07.json` | 73 | 84 | 11 | 0.131 | Minor drift (visible draft) |
| 106 | `CS.CI.1.4-11` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 74 | 85 | 11 | 0.129 | Minor drift (visible draft) |
| 107 | `CS.CI.1.2-21` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 75 | 86 | 11 | 0.128 | Minor drift (visible draft) |
| 108 | `CS.CI.3.250` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 75 | 86 | 11 | 0.128 | Minor drift (visible draft) |
| 109 | `CS.SU.18.9` | `data/samhita/charaka/sutrasthana/chapter-18.json` | 75 | 86 | 11 | 0.128 | Minor drift (visible draft) |
| 110 | `CS.SU.13.99` | `data/samhita/charaka/sutrasthana/chapter-13.json` | 68 | 78 | 10 | 0.128 | Minor drift (visible draft) |
| 111 | `CS.SU.17.120` | `data/samhita/charaka/sutrasthana/chapter-17.json` | 68 | 78 | 10 | 0.128 | Minor drift (visible draft) |
| 112 | `CS.SU.24.59` | `data/samhita/charaka/sutrasthana/chapter-24.json` | 68 | 78 | 10 | 0.128 | Minor drift (visible draft) |
| 113 | `CS.SU.21.60` | `data/samhita/charaka/sutrasthana/chapter-21.json` | 76 | 87 | 11 | 0.126 | Minor drift (visible draft) |
| 114 | `CS.CI.1.1-81` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 80 | 70 | 10 | 0.125 | Minor drift (visible draft) |
| 115 | `CS.IN.12.88` | `data/samhita/charaka/indriyasthana/chapter-12.json` | 70 | 80 | 10 | 0.125 | Minor drift (visible draft) |
| 116 | `CS.CI.3.135` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 78 | 89 | 11 | 0.124 | Minor drift (visible draft) |
| 117 | `CS.SU.5.25` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 78 | 89 | 11 | 0.124 | Minor drift (visible draft) |
| 118 | `CS.CI.3.104` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 71 | 81 | 10 | 0.123 | Minor drift (visible draft) |
| 119 | `CS.SU.5.63` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 81 | 71 | 10 | 0.123 | Minor drift (visible draft) |
| 120 | `CS.SU.9.27` | `data/samhita/charaka/sutrasthana/chapter-09.json` | 79 | 90 | 11 | 0.122 | Minor drift (visible draft) |
| 121 | `CS.CI.2.1-21` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 72 | 82 | 10 | 0.122 | Minor drift (visible draft) |
| 122 | `CS.SU.4.23` | `data/samhita/charaka/sutrasthana/chapter-04.json` | 72 | 82 | 10 | 0.122 | Minor drift (visible draft) |
| 123 | `CS.SU.5.9` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 80 | 91 | 11 | 0.121 | Minor drift (visible draft) |
| 124 | `CS.SU.12.16` | `data/samhita/charaka/sutrasthana/chapter-12.json` | 74 | 84 | 10 | 0.119 | Minor drift (visible draft) |
| 125 | `CS.CI.2.2-25` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 82 | 93 | 11 | 0.118 | Minor drift (visible draft) |
| 126 | `CS.CI.3.56` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 75 | 85 | 10 | 0.118 | Minor drift (visible draft) |
| 127 | `CS.IN.12.89` | `data/samhita/charaka/indriyasthana/chapter-12.json` | 85 | 75 | 10 | 0.118 | Minor drift (visible draft) |
| 128 | `CS.SU.18.54` | `data/samhita/charaka/sutrasthana/chapter-18.json` | 84 | 95 | 11 | 0.116 | Minor drift (visible draft) |
| 129 | `CS.SU.5.69` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 77 | 87 | 10 | 0.115 | Minor drift (visible draft) |
| 130 | `CS.SU.5.104` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 69 | 78 | 9 | 0.115 | Minor drift (visible draft) |
| 131 | `CS.CI.3.65` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 149 | 168 | 19 | 0.113 | Minor drift (visible draft) |
| 132 | `CS.CI.1.3-64` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 105 | 118 | 13 | 0.110 | Minor drift (visible draft) |
| 133 | `CS.SU.6.51` | `data/samhita/charaka/sutrasthana/chapter-06.json` | 73 | 82 | 9 | 0.110 | Minor drift (visible draft) |
| 134 | `CS.SU.5.105` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 82 | 92 | 10 | 0.109 | Minor drift (visible draft) |
| 135 | `CS.SU.5.24` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 93 | 83 | 10 | 0.108 | Minor drift (visible draft) |
| 136 | `CS.SA.2.8` | `data/samhita/charaka/sharirasthana/chapter-02.json` | 100 | 112 | 12 | 0.107 | Cured (`identical` after note extraction) |
| 137 | `CS.SU.19.8` | `data/samhita/charaka/sutrasthana/chapter-19.json` | 84 | 94 | 10 | 0.106 | Minor drift (visible draft) |
| 138 | `CS.CI.1.1-20` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 76 | 85 | 9 | 0.106 | Minor drift (visible draft) |
| 139 | `CS.SU.5.23` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 85 | 76 | 9 | 0.106 | Minor drift (visible draft) |
| 140 | `CS.SU.11.47` | `data/samhita/charaka/sutrasthana/chapter-11.json` | 77 | 86 | 9 | 0.105 | Minor drift (visible draft) |
| 141 | `CS.SU.27.249` | `data/samhita/charaka/sutrasthana/chapter-27.json` | 68 | 76 | 8 | 0.105 | Cured (`identical` after note extraction) |
| 142 | `CS.CI.3.296` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 69 | 77 | 8 | 0.104 | Minor drift (visible draft) |
| 143 | `CS.SU.5.56` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 69 | 77 | 8 | 0.104 | Minor drift (visible draft) |
| 144 | `CS.SU.2.34` | `data/samhita/charaka/sutrasthana/chapter-02.json` | 80 | 89 | 9 | 0.101 | Minor drift (visible draft) |
| 145 | `CS.SU.6.8` | `data/samhita/charaka/sutrasthana/chapter-06.json` | 80 | 89 | 9 | 0.101 | Minor drift (visible draft) |
| 146 | `CS.SU.19.6` | `data/samhita/charaka/sutrasthana/chapter-19.json` | 90 | 100 | 10 | 0.100 | Minor drift (visible draft) |
| 147 | `CS.CI.2.2-31` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 112 | 124 | 12 | 0.097 | Minor drift (visible draft) |
| 148 | `CS.SU.5.35` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 83 | 75 | 8 | 0.096 | Minor drift (visible draft) |
| 149 | `CS.CI.1.3-49` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 76 | 84 | 8 | 0.095 | Minor drift (visible draft) |
| 150 | `CS.SU.30.81` | `data/samhita/charaka/sutrasthana/chapter-30.json` | 75 | 68 | 7 | 0.093 | Minor drift (visible draft) |
| 151 | `CS.SU.3.30` | `data/samhita/charaka/sutrasthana/chapter-03.json` | 100 | 110 | 10 | 0.091 | Minor drift (visible draft) |
| 152 | `CS.CI.2.2-23` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 88 | 80 | 8 | 0.091 | Minor drift (visible draft) |
| 153 | `CS.SU.5.21` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 80 | 73 | 7 | 0.087 | Minor drift (visible draft) |
| 154 | `CS.SU.5.29` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 80 | 73 | 7 | 0.087 | Minor drift (visible draft) |
| 155 | `CS.SU.5.37` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 77 | 84 | 7 | 0.083 | Minor drift (visible draft) |
| 156 | `CS.SU.22.14` | `data/samhita/charaka/sutrasthana/chapter-22.json` | 78 | 85 | 7 | 0.082 | Minor drift (visible draft) |
| 157 | `CS.SU.5.64` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 78 | 85 | 7 | 0.082 | Minor drift (visible draft) |
| 158 | `CS.SU.5.31` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 70 | 76 | 6 | 0.079 | Minor drift (visible draft) |
| 159 | `CS.SU.5.66` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 59 | 64 | 5 | 0.078 | Minor drift (visible draft) |
| 160 | `CS.SU.5.33` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 80 | 74 | 6 | 0.075 | Minor drift (visible draft) |
| 161 | `CS.SU.5.18` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 69 | 74 | 5 | 0.068 | Minor drift (visible draft) |
| 162 | `CS.SU.5.55` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 80 | 75 | 5 | 0.062 | Minor drift (visible draft) |
| 163 | `CS.NI.7.17` | `data/samhita/charaka/nidanasthana/chapter-07.json` | 31 | 33 | 2 | 0.061 | Minor drift (visible draft) |
| 164 | `CS.CI.2.1-45` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 103 | 97 | 6 | 0.058 | Minor drift (visible draft) |
| 165 | `CS.SU.5.71` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 68 | 72 | 4 | 0.056 | Minor drift (visible draft) |
| 166 | `CS.SU.5.62` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 72 | 76 | 4 | 0.053 | Minor drift (visible draft) |
| 167 | `CS.SU.5.75` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 76 | 72 | 4 | 0.053 | Minor drift (visible draft) |
| 168 | `CS.SU.7.28` | `data/samhita/charaka/sutrasthana/chapter-07.json` | 72 | 76 | 4 | 0.053 | Minor drift (visible draft) |
| 169 | `CS.SU.5.67` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 61 | 58 | 3 | 0.049 | Minor drift (visible draft) |
| 170 | `CS.SU.22.13` | `data/samhita/charaka/sutrasthana/chapter-22.json` | 83 | 79 | 4 | 0.048 | Minor drift (visible draft) |
| 171 | `CS.CI.1.4-7` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 722 | 757 | 35 | 0.046 | Minor drift (visible draft) |
| 172 | `CS.CI.1.4-4` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 660 | 692 | 32 | 0.046 | Minor drift (visible draft) |
| 173 | `CS.SU.11.42` | `data/samhita/charaka/sutrasthana/chapter-11.json` | 177 | 169 | 8 | 0.045 | Minor drift (visible draft) |
| 174 | `CS.SU.5.57` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 67 | 64 | 3 | 0.045 | Minor drift (visible draft) |
| 175 | `CS.SU.5.89` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 70 | 67 | 3 | 0.043 | Minor drift (visible draft) |
| 176 | `CS.SU.5.60` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 72 | 69 | 3 | 0.042 | Minor drift (visible draft) |
| 177 | `CS.CI.2.4-39` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 70 | 73 | 3 | 0.041 | Minor drift (visible draft) |
| 178 | `CS.SU.13.74` | `data/samhita/charaka/sutrasthana/chapter-13.json` | 73 | 70 | 3 | 0.041 | Minor drift (visible draft) |
| 179 | `CS.SU.5.74` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 74 | 71 | 3 | 0.041 | Minor drift (visible draft) |
| 180 | `CS.SU.11.37` | `data/samhita/charaka/sutrasthana/chapter-11.json` | 753 | 784 | 31 | 0.040 | Minor drift (visible draft) |
| 181 | `CS.SU.5.70` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 77 | 74 | 3 | 0.039 | Minor drift (visible draft) |
| 182 | `CS.SU.5.72` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 76 | 73 | 3 | 0.039 | Minor drift (visible draft) |
| 183 | `CS.SU.13.3` | `data/samhita/charaka/sutrasthana/chapter-13.json` | 81 | 78 | 3 | 0.037 | Minor drift (visible draft) |
| 184 | `CS.SU.5.28` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 77 | 80 | 3 | 0.037 | Minor drift (visible draft) |
| 185 | `CS.SU.7.24` | `data/samhita/charaka/sutrasthana/chapter-07.json` | 80 | 77 | 3 | 0.037 | Minor drift (visible draft) |
| 186 | `CS.NI.7.10` | `data/samhita/charaka/nidanasthana/chapter-07.json` | 387 | 373 | 14 | 0.036 | Minor drift (visible draft) |
| 187 | `CS.SU.1.67` | `data/samhita/charaka/sutrasthana/chapter-01.json` | 83 | 80 | 3 | 0.036 | Minor drift (visible draft) |
| 188 | `CS.SU.5.48` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 80 | 83 | 3 | 0.036 | Minor drift (visible draft) |
| 189 | `CS.SU.5.36` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 82 | 85 | 3 | 0.035 | Minor drift (visible draft) |
| 190 | `CS.CI.4.86` | `data/samhita/charaka/chikitsasthana/chapter-04.json` | 88 | 91 | 3 | 0.033 | Minor drift (visible draft) |
| 191 | `CS.SU.5.34` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 87 | 90 | 3 | 0.033 | Minor drift (visible draft) |
| 192 | `CS.SA.8.13` | `data/samhita/charaka/sharirasthana/chapter-08.json` | 61 | 59 | 2 | 0.033 | Minor drift (visible draft) |
| 193 | `CS.SU.1.26` | `data/samhita/charaka/sutrasthana/chapter-01.json` | 63 | 65 | 2 | 0.031 | Minor drift (visible draft) |
| 194 | `CS.SU.12.11` | `data/samhita/charaka/sutrasthana/chapter-12.json` | 196 | 202 | 6 | 0.030 | Minor drift (visible draft) |
| 195 | `CS.SA.1.145` | `data/samhita/charaka/sharirasthana/chapter-01.json` | 67 | 65 | 2 | 0.030 | Minor drift (visible draft) |
| 196 | `CS.SA.6.34` | `data/samhita/charaka/sharirasthana/chapter-06.json` | 66 | 64 | 2 | 0.030 | Minor drift (visible draft) |
| 197 | `CS.CI.2.4-38` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 66 | 68 | 2 | 0.029 | Minor drift (visible draft) |
| 198 | `CS.SU.1.137` | `data/samhita/charaka/sutrasthana/chapter-01.json` | 68 | 66 | 2 | 0.029 | Minor drift (visible draft) |
| 199 | `CS.SU.2.14` | `data/samhita/charaka/sutrasthana/chapter-02.json` | 70 | 68 | 2 | 0.029 | Minor drift (visible draft) |
| 200 | `CS.SU.5.53` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 68 | 70 | 2 | 0.029 | Minor drift (visible draft) |
| 201 | `CS.SU.5.54` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 70 | 68 | 2 | 0.029 | Minor drift (visible draft) |
| 202 | `CS.SA.1.50` | `data/samhita/charaka/sharirasthana/chapter-01.json` | 71 | 69 | 2 | 0.028 | Minor drift (visible draft) |
| 203 | `CS.SU.1.4` | `data/samhita/charaka/sutrasthana/chapter-01.json` | 72 | 70 | 2 | 0.028 | Minor drift (visible draft) |
| 204 | `CS.SU.11.23` | `data/samhita/charaka/sutrasthana/chapter-11.json` | 72 | 70 | 2 | 0.028 | Minor drift (visible draft) |
| 205 | `CS.SU.6.35` | `data/samhita/charaka/sutrasthana/chapter-06.json` | 70 | 72 | 2 | 0.028 | Minor drift (visible draft) |
| 206 | `CS.CI.2.1-40` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 73 | 75 | 2 | 0.027 | Minor drift (visible draft) |
| 207 | `CS.SA.1.131` | `data/samhita/charaka/sharirasthana/chapter-01.json` | 75 | 73 | 2 | 0.027 | Minor drift (visible draft) |
| 208 | `CS.SU.1.28` | `data/samhita/charaka/sutrasthana/chapter-01.json` | 71 | 73 | 2 | 0.027 | Minor drift (visible draft) |
| 209 | `CS.SU.28.42` | `data/samhita/charaka/sutrasthana/chapter-28.json` | 72 | 74 | 2 | 0.027 | Minor drift (visible draft) |
| 210 | `CS.SU.4.27` | `data/samhita/charaka/sutrasthana/chapter-04.json` | 73 | 71 | 2 | 0.027 | Minor drift (visible draft) |
| 211 | `CS.SU.5.20` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 73 | 75 | 2 | 0.027 | Minor drift (visible draft) |
| 212 | `CS.SU.7.48` | `data/samhita/charaka/sutrasthana/chapter-07.json` | 71 | 73 | 2 | 0.027 | Minor drift (visible draft) |
| 213 | `CS.SU.7.51` | `data/samhita/charaka/sutrasthana/chapter-07.json` | 73 | 71 | 2 | 0.027 | Minor drift (visible draft) |
| 214 | `CS.CI.2.1-11` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 75 | 77 | 2 | 0.026 | Minor drift (visible draft) |
| 215 | `CS.CI.2.1-19` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 78 | 76 | 2 | 0.026 | Minor drift (visible draft) |
| 216 | `CS.CI.2.4-13` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 74 | 76 | 2 | 0.026 | Minor drift (visible draft) |
| 217 | `CS.SA.1.60` | `data/samhita/charaka/sharirasthana/chapter-01.json` | 76 | 74 | 2 | 0.026 | Minor drift (visible draft) |
| 218 | `CS.SU.11.16` | `data/samhita/charaka/sutrasthana/chapter-11.json` | 76 | 78 | 2 | 0.026 | Minor drift (visible draft) |
| 219 | `CS.SU.5.19` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 78 | 76 | 2 | 0.026 | Minor drift (visible draft) |
| 220 | `CS.SU.5.47` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 76 | 74 | 2 | 0.026 | Minor drift (visible draft) |
| 221 | `CS.SU.6.30` | `data/samhita/charaka/sutrasthana/chapter-06.json` | 76 | 74 | 2 | 0.026 | Minor drift (visible draft) |
| 222 | `CS.SU.7.26` | `data/samhita/charaka/sutrasthana/chapter-07.json` | 74 | 76 | 2 | 0.026 | Minor drift (visible draft) |
| 223 | `CS.SU.7.4` | `data/samhita/charaka/sutrasthana/chapter-07.json` | 76 | 78 | 2 | 0.026 | Minor drift (visible draft) |
| 224 | `CS.SU.7.45` | `data/samhita/charaka/sutrasthana/chapter-07.json` | 74 | 76 | 2 | 0.026 | Minor drift (visible draft) |
| 225 | `CS.CI.1.2-3` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 1073 | 1100 | 27 | 0.025 | Minor drift (visible draft) |
| 226 | `CS.CI.2.2-8` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 77 | 79 | 2 | 0.025 | Minor drift (visible draft) |
| 227 | `CS.SU.2.36` | `data/samhita/charaka/sutrasthana/chapter-02.json` | 81 | 79 | 2 | 0.025 | Minor drift (visible draft) |
| 228 | `CS.CI.2.3-4` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 83 | 81 | 2 | 0.024 | Minor drift (visible draft) |
| 229 | `CS.CI.2.4-25` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 84 | 82 | 2 | 0.024 | Minor drift (visible draft) |
| 230 | `CS.SU.11.18` | `data/samhita/charaka/sutrasthana/chapter-11.json` | 82 | 80 | 2 | 0.024 | Minor drift (visible draft) |
| 231 | `CS.SU.4.15` | `data/samhita/charaka/sutrasthana/chapter-04.json` | 518 | 506 | 12 | 0.023 | Minor drift (visible draft) |
| 232 | `CS.CI.2.1-7` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 84 | 86 | 2 | 0.023 | Minor drift (visible draft) |
| 233 | `CS.CI.2.3-8` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 87 | 85 | 2 | 0.023 | Minor drift (visible draft) |
| 234 | `CS.SU.7.20` | `data/samhita/charaka/sutrasthana/chapter-07.json` | 86 | 84 | 2 | 0.023 | Minor drift (visible draft) |
| 235 | `CS.SU.4.16` | `data/samhita/charaka/sutrasthana/chapter-04.json` | 464 | 454 | 10 | 0.022 | Minor drift (visible draft) |
| 236 | `CS.SU.11.45` | `data/samhita/charaka/sutrasthana/chapter-11.json` | 137 | 134 | 3 | 0.022 | Minor drift (visible draft) |
| 237 | `CS.CI.2.4-32` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 89 | 91 | 2 | 0.022 | Minor drift (visible draft) |
| 238 | `CS.SU.3.13` | `data/samhita/charaka/sutrasthana/chapter-03.json` | 90 | 88 | 2 | 0.022 | Minor drift (visible draft) |
| 239 | `CS.SU.7.44` | `data/samhita/charaka/sutrasthana/chapter-07.json` | 87 | 89 | 2 | 0.022 | Minor drift (visible draft) |
| 240 | `CS.SU.4.11` | `data/samhita/charaka/sutrasthana/chapter-04.json` | 563 | 551 | 12 | 0.021 | Minor drift (visible draft) |
| 241 | `CS.CI.1.1-77` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | 416 | 425 | 9 | 0.021 | Minor drift (visible draft) |
| 242 | `CS.SU.20.4` | `data/samhita/charaka/sutrasthana/chapter-20.json` | 145 | 142 | 3 | 0.021 | Minor drift (visible draft) |
| 243 | `CS.CI.4.107` | `data/samhita/charaka/chikitsasthana/chapter-04.json` | 94 | 96 | 2 | 0.021 | Minor drift (visible draft) |
| 244 | `CS.SU.4.12` | `data/samhita/charaka/sutrasthana/chapter-04.json` | 404 | 396 | 8 | 0.020 | Minor drift (visible draft) |
| 245 | `CS.CI.2.1-43` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 96 | 98 | 2 | 0.020 | Minor drift (visible draft) |
| 246 | `CS.CI.2.2-13` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 100 | 102 | 2 | 0.020 | Minor drift (visible draft) |
| 247 | `CS.CI.4.109` | `data/samhita/charaka/chikitsasthana/chapter-04.json` | 96 | 98 | 2 | 0.020 | Minor drift (visible draft) |
| 248 | `CS.SA.2.11` | `data/samhita/charaka/sharirasthana/chapter-02.json` | 96 | 98 | 2 | 0.020 | Minor drift (visible draft) |
| 249 | `CS.SA.2.47` | `data/samhita/charaka/sharirasthana/chapter-02.json` | 99 | 97 | 2 | 0.020 | Minor drift (visible draft) |
| 250 | `CS.CI.3.258` | `data/samhita/charaka/chikitsasthana/chapter-03.json` | 916 | 934 | 18 | 0.019 | Minor drift (visible draft) |
| 251 | `CS.SU.4.13` | `data/samhita/charaka/sutrasthana/chapter-04.json` | 673 | 660 | 13 | 0.019 | Minor drift (visible draft) |
| 252 | `CS.SA.7.18` | `data/samhita/charaka/sharirasthana/chapter-07.json` | 108 | 106 | 2 | 0.019 | Minor drift (visible draft) |
| 253 | `CS.SU.8.4` | `data/samhita/charaka/sutrasthana/chapter-08.json` | 103 | 101 | 2 | 0.019 | Minor drift (visible draft) |
| 254 | `CS.SU.11.8` | `data/samhita/charaka/sutrasthana/chapter-11.json` | 177 | 174 | 3 | 0.017 | Minor drift (visible draft) |
| 255 | `CS.SU.6.21` | `data/samhita/charaka/sutrasthana/chapter-06.json` | 58 | 57 | 1 | 0.017 | Minor drift (visible draft) |
| 256 | `CS.SU.29.9` | `data/samhita/charaka/sutrasthana/chapter-29.json` | 832 | 819 | 13 | 0.016 | Minor drift (visible draft) |
| 257 | `CS.SU.4.18` | `data/samhita/charaka/sutrasthana/chapter-04.json` | 487 | 479 | 8 | 0.016 | Minor drift (visible draft) |
| 258 | `CS.SU.4.14` | `data/samhita/charaka/sutrasthana/chapter-04.json` | 311 | 306 | 5 | 0.016 | Minor drift (visible draft) |
| 259 | `CS.NI.7.8` | `data/samhita/charaka/nidanasthana/chapter-07.json` | 254 | 258 | 4 | 0.016 | Minor drift (visible draft) |
| 260 | `CS.NI.4.36` | `data/samhita/charaka/nidanasthana/chapter-04.json` | 182 | 179 | 3 | 0.016 | Minor drift (visible draft) |
| 261 | `CS.SU.12.5` | `data/samhita/charaka/sutrasthana/chapter-12.json` | 185 | 182 | 3 | 0.016 | Minor drift (visible draft) |
| 262 | `CS.SU.1.124` | `data/samhita/charaka/sutrasthana/chapter-01.json` | 62 | 63 | 1 | 0.016 | Minor drift (visible draft) |
| 263 | `CS.SU.11.14` | `data/samhita/charaka/sutrasthana/chapter-11.json` | 62 | 63 | 1 | 0.016 | Minor drift (visible draft) |
| 264 | `CS.SU.13.84` | `data/samhita/charaka/sutrasthana/chapter-13.json` | 64 | 63 | 1 | 0.016 | Minor drift (visible draft) |
| 265 | `CS.SU.6.47` | `data/samhita/charaka/sutrasthana/chapter-06.json` | 62 | 63 | 1 | 0.016 | Minor drift (visible draft) |
| 266 | `CS.SU.8.32` | `data/samhita/charaka/sutrasthana/chapter-08.json` | 63 | 62 | 1 | 0.016 | Minor drift (visible draft) |
| 267 | `CS.SU.12.12` | `data/samhita/charaka/sutrasthana/chapter-12.json` | 194 | 191 | 3 | 0.015 | Minor drift (visible draft) |
| 268 | `CS.CI.4.64` | `data/samhita/charaka/chikitsasthana/chapter-04.json` | 67 | 68 | 1 | 0.015 | Minor drift (visible draft) |
| 269 | `CS.SA.1.38` | `data/samhita/charaka/sharirasthana/chapter-01.json` | 67 | 66 | 1 | 0.015 | Minor drift (visible draft) |
| 270 | `CS.SU.1.65` | `data/samhita/charaka/sutrasthana/chapter-01.json` | 67 | 66 | 1 | 0.015 | Minor drift (visible draft) |
| 271 | `CS.SU.2.24` | `data/samhita/charaka/sutrasthana/chapter-02.json` | 66 | 65 | 1 | 0.015 | Minor drift (visible draft) |
| 272 | `CS.SU.4.24` | `data/samhita/charaka/sutrasthana/chapter-04.json` | 68 | 67 | 1 | 0.015 | Minor drift (visible draft) |
| 273 | `CS.SU.7.43` | `data/samhita/charaka/sutrasthana/chapter-07.json` | 67 | 66 | 1 | 0.015 | Minor drift (visible draft) |
| 274 | `CS.SU.9.7` | `data/samhita/charaka/sutrasthana/chapter-09.json` | 68 | 67 | 1 | 0.015 | Minor drift (visible draft) |
| 275 | `CS.SU.4.10` | `data/samhita/charaka/sutrasthana/chapter-04.json` | 364 | 359 | 5 | 0.014 | Minor drift (visible draft) |
| 276 | `CS.CI.2.1-14` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 71 | 72 | 1 | 0.014 | Minor drift (visible draft) |
| 277 | `CS.CI.2.1-8` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 73 | 74 | 1 | 0.014 | Minor drift (visible draft) |
| 278 | `CS.CI.2.3-16` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 68 | 69 | 1 | 0.014 | Minor drift (visible draft) |
| 279 | `CS.CI.2.3-23` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 72 | 73 | 1 | 0.014 | Minor drift (visible draft) |
| 280 | `CS.CI.2.3-6` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 71 | 72 | 1 | 0.014 | Minor drift (visible draft) |
| 281 | `CS.CI.4.4` | `data/samhita/charaka/chikitsasthana/chapter-04.json` | 69 | 70 | 1 | 0.014 | Minor drift (visible draft) |
| 282 | `CS.CI.4.62` | `data/samhita/charaka/chikitsasthana/chapter-04.json` | 70 | 71 | 1 | 0.014 | Minor drift (visible draft) |
| 283 | `CS.IN.11.16` | `data/samhita/charaka/indriyasthana/chapter-11.json` | 68 | 69 | 1 | 0.014 | Minor drift (visible draft) |
| 284 | `CS.NI.7.5` | `data/samhita/charaka/nidanasthana/chapter-07.json` | 71 | 70 | 1 | 0.014 | Minor drift (visible draft) |
| 285 | `CS.SU.1.109` | `data/samhita/charaka/sutrasthana/chapter-01.json` | 73 | 74 | 1 | 0.014 | Minor drift (visible draft) |
| 286 | `CS.SU.1.130` | `data/samhita/charaka/sutrasthana/chapter-01.json` | 70 | 69 | 1 | 0.014 | Minor drift (visible draft) |
| 287 | `CS.SU.1.131` | `data/samhita/charaka/sutrasthana/chapter-01.json` | 68 | 69 | 1 | 0.014 | Minor drift (visible draft) |
| 288 | `CS.SU.1.41` | `data/samhita/charaka/sutrasthana/chapter-01.json` | 69 | 68 | 1 | 0.014 | Minor drift (visible draft) |
| 289 | `CS.SU.1.47` | `data/samhita/charaka/sutrasthana/chapter-01.json` | 71 | 70 | 1 | 0.014 | Minor drift (visible draft) |
| 290 | `CS.SU.1.55` | `data/samhita/charaka/sutrasthana/chapter-01.json` | 69 | 68 | 1 | 0.014 | Minor drift (visible draft) |
| 291 | `CS.SU.1.62` | `data/samhita/charaka/sutrasthana/chapter-01.json` | 71 | 70 | 1 | 0.014 | Minor drift (visible draft) |
| 292 | `CS.SU.1.75` | `data/samhita/charaka/sutrasthana/chapter-01.json` | 71 | 70 | 1 | 0.014 | Minor drift (visible draft) |
| 293 | `CS.SU.10.17` | `data/samhita/charaka/sutrasthana/chapter-10.json` | 69 | 70 | 1 | 0.014 | Minor drift (visible draft) |
| 294 | `CS.SU.10.20` | `data/samhita/charaka/sutrasthana/chapter-10.json` | 72 | 71 | 1 | 0.014 | Minor drift (visible draft) |
| 295 | `CS.SU.11.59` | `data/samhita/charaka/sutrasthana/chapter-11.json` | 74 | 73 | 1 | 0.014 | Minor drift (visible draft) |
| 296 | `CS.SU.12.17` | `data/samhita/charaka/sutrasthana/chapter-12.json` | 69 | 68 | 1 | 0.014 | Minor drift (visible draft) |
| 297 | `CS.SU.13.20` | `data/samhita/charaka/sutrasthana/chapter-13.json` | 74 | 73 | 1 | 0.014 | Minor drift (visible draft) |
| 298 | `CS.SU.13.35` | `data/samhita/charaka/sutrasthana/chapter-13.json` | 71 | 70 | 1 | 0.014 | Minor drift (visible draft) |
| 299 | `CS.SU.13.5` | `data/samhita/charaka/sutrasthana/chapter-13.json` | 72 | 71 | 1 | 0.014 | Minor drift (visible draft) |
| 300 | `CS.SU.13.53` | `data/samhita/charaka/sutrasthana/chapter-13.json` | 71 | 70 | 1 | 0.014 | Minor drift (visible draft) |
| 301 | `CS.SU.13.69` | `data/samhita/charaka/sutrasthana/chapter-13.json` | 73 | 74 | 1 | 0.014 | Minor drift (visible draft) |
| 302 | `CS.SU.24.11` | `data/samhita/charaka/sutrasthana/chapter-24.json` | 72 | 73 | 1 | 0.014 | Minor drift (visible draft) |
| 303 | `CS.SU.5.102` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 70 | 69 | 1 | 0.014 | Minor drift (visible draft) |
| 304 | `CS.SU.5.32` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 72 | 71 | 1 | 0.014 | Minor drift (visible draft) |
| 305 | `CS.SU.5.59` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 70 | 71 | 1 | 0.014 | Minor drift (visible draft) |
| 306 | `CS.SU.5.65` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 72 | 73 | 1 | 0.014 | Minor drift (visible draft) |
| 307 | `CS.SU.5.92` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 70 | 69 | 1 | 0.014 | Minor drift (visible draft) |
| 308 | `CS.SU.5.99` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 72 | 71 | 1 | 0.014 | Minor drift (visible draft) |
| 309 | `CS.SU.6.16` | `data/samhita/charaka/sutrasthana/chapter-06.json` | 69 | 70 | 1 | 0.014 | Minor drift (visible draft) |
| 310 | `CS.SU.6.24` | `data/samhita/charaka/sutrasthana/chapter-06.json` | 68 | 69 | 1 | 0.014 | Minor drift (visible draft) |
| 311 | `CS.SU.6.37` | `data/samhita/charaka/sutrasthana/chapter-06.json` | 70 | 69 | 1 | 0.014 | Minor drift (visible draft) |
| 312 | `CS.SU.6.38` | `data/samhita/charaka/sutrasthana/chapter-06.json` | 71 | 72 | 1 | 0.014 | Minor drift (visible draft) |
| 313 | `CS.SU.7.25` | `data/samhita/charaka/sutrasthana/chapter-07.json` | 71 | 72 | 1 | 0.014 | Minor drift (visible draft) |
| 314 | `CS.SU.7.41` | `data/samhita/charaka/sutrasthana/chapter-07.json` | 73 | 72 | 1 | 0.014 | Minor drift (visible draft) |
| 315 | `CS.SU.8.34` | `data/samhita/charaka/sutrasthana/chapter-08.json` | 73 | 72 | 1 | 0.014 | Minor drift (visible draft) |
| 316 | `CS.SU.9.16` | `data/samhita/charaka/sutrasthana/chapter-09.json` | 69 | 70 | 1 | 0.014 | Minor drift (visible draft) |
| 317 | `CS.SU.9.4` | `data/samhita/charaka/sutrasthana/chapter-09.json` | 69 | 68 | 1 | 0.014 | Minor drift (visible draft) |
| 318 | `CS.SU.19.3` | `data/samhita/charaka/sutrasthana/chapter-19.json` | 704 | 713 | 9 | 0.013 | Minor drift (visible draft) |
| 319 | `CS.CI.2.1-31` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 77 | 76 | 1 | 0.013 | Minor drift (visible draft) |
| 320 | `CS.CI.2.2-16` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 76 | 75 | 1 | 0.013 | Minor drift (visible draft) |
| 321 | `CS.CI.2.2-28` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 75 | 76 | 1 | 0.013 | Minor drift (visible draft) |
| 322 | `CS.CI.2.3-5` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 77 | 78 | 1 | 0.013 | Minor drift (visible draft) |
| 323 | `CS.SA.1.15` | `data/samhita/charaka/sharirasthana/chapter-01.json` | 76 | 75 | 1 | 0.013 | Minor drift (visible draft) |
| 324 | `CS.SA.1.82` | `data/samhita/charaka/sharirasthana/chapter-01.json` | 79 | 78 | 1 | 0.013 | Minor drift (visible draft) |
| 325 | `CS.SU.1.101` | `data/samhita/charaka/sutrasthana/chapter-01.json` | 76 | 75 | 1 | 0.013 | Minor drift (visible draft) |
| 326 | `CS.SU.1.126` | `data/samhita/charaka/sutrasthana/chapter-01.json` | 76 | 75 | 1 | 0.013 | Minor drift (visible draft) |
| 327 | `CS.SU.1.127` | `data/samhita/charaka/sutrasthana/chapter-01.json` | 76 | 75 | 1 | 0.013 | Minor drift (visible draft) |
| 328 | `CS.SU.1.138` | `data/samhita/charaka/sutrasthana/chapter-01.json` | 78 | 77 | 1 | 0.013 | Minor drift (visible draft) |
| 329 | `CS.SU.1.36` | `data/samhita/charaka/sutrasthana/chapter-01.json` | 77 | 76 | 1 | 0.013 | Minor drift (visible draft) |
| 330 | `CS.SU.1.48` | `data/samhita/charaka/sutrasthana/chapter-01.json` | 79 | 78 | 1 | 0.013 | Minor drift (visible draft) |
| 331 | `CS.SU.1.59` | `data/samhita/charaka/sutrasthana/chapter-01.json` | 75 | 74 | 1 | 0.013 | Minor drift (visible draft) |
| 332 | `CS.SU.1.68` | `data/samhita/charaka/sutrasthana/chapter-01.json` | 78 | 79 | 1 | 0.013 | Minor drift (visible draft) |
| 333 | `CS.SU.1.82` | `data/samhita/charaka/sutrasthana/chapter-01.json` | 76 | 77 | 1 | 0.013 | Minor drift (visible draft) |
| 334 | `CS.SU.1.92` | `data/samhita/charaka/sutrasthana/chapter-01.json` | 76 | 75 | 1 | 0.013 | Minor drift (visible draft) |
| 335 | `CS.SU.1.99` | `data/samhita/charaka/sutrasthana/chapter-01.json` | 80 | 79 | 1 | 0.013 | Minor drift (visible draft) |
| 336 | `CS.SU.10.8` | `data/samhita/charaka/sutrasthana/chapter-10.json` | 76 | 75 | 1 | 0.013 | Minor drift (visible draft) |
| 337 | `CS.SU.11.10` | `data/samhita/charaka/sutrasthana/chapter-11.json` | 78 | 77 | 1 | 0.013 | Minor drift (visible draft) |
| 338 | `CS.SU.11.40` | `data/samhita/charaka/sutrasthana/chapter-11.json` | 80 | 79 | 1 | 0.013 | Minor drift (visible draft) |
| 339 | `CS.SU.11.52` | `data/samhita/charaka/sutrasthana/chapter-11.json` | 78 | 79 | 1 | 0.013 | Minor drift (visible draft) |
| 340 | `CS.SU.13.33` | `data/samhita/charaka/sutrasthana/chapter-13.json` | 80 | 79 | 1 | 0.013 | Minor drift (visible draft) |
| 341 | `CS.SU.13.41` | `data/samhita/charaka/sutrasthana/chapter-13.json` | 74 | 75 | 1 | 0.013 | Minor drift (visible draft) |
| 342 | `CS.SU.13.60` | `data/samhita/charaka/sutrasthana/chapter-13.json` | 79 | 78 | 1 | 0.013 | Minor drift (visible draft) |
| 343 | `CS.SU.13.61` | `data/samhita/charaka/sutrasthana/chapter-13.json` | 77 | 76 | 1 | 0.013 | Minor drift (visible draft) |
| 344 | `CS.SU.13.77` | `data/samhita/charaka/sutrasthana/chapter-13.json` | 78 | 77 | 1 | 0.013 | Minor drift (visible draft) |
| 345 | `CS.SU.13.97` | `data/samhita/charaka/sutrasthana/chapter-13.json` | 74 | 75 | 1 | 0.013 | Minor drift (visible draft) |
| 346 | `CS.SU.18.37` | `data/samhita/charaka/sutrasthana/chapter-18.json` | 74 | 75 | 1 | 0.013 | Minor drift (visible draft) |
| 347 | `CS.SU.21.48` | `data/samhita/charaka/sutrasthana/chapter-21.json` | 78 | 77 | 1 | 0.013 | Minor drift (visible draft) |
| 348 | `CS.SU.30.86` | `data/samhita/charaka/sutrasthana/chapter-30.json` | 79 | 80 | 1 | 0.013 | Minor drift (visible draft) |
| 349 | `CS.SU.4.6` | `data/samhita/charaka/sutrasthana/chapter-04.json` | 79 | 78 | 1 | 0.013 | Minor drift (visible draft) |
| 350 | `CS.SU.5.110` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 75 | 76 | 1 | 0.013 | Minor drift (visible draft) |
| 351 | `CS.SU.5.12` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 78 | 79 | 1 | 0.013 | Minor drift (visible draft) |
| 352 | `CS.SU.5.14` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 78 | 77 | 1 | 0.013 | Minor drift (visible draft) |
| 353 | `CS.SU.5.30` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 74 | 75 | 1 | 0.013 | Minor drift (visible draft) |
| 354 | `CS.SU.5.38` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 76 | 77 | 1 | 0.013 | Minor drift (visible draft) |
| 355 | `CS.SU.5.46` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 78 | 79 | 1 | 0.013 | Minor drift (visible draft) |
| 356 | `CS.SU.5.51` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 74 | 75 | 1 | 0.013 | Minor drift (visible draft) |
| 357 | `CS.SU.5.58` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 74 | 75 | 1 | 0.013 | Minor drift (visible draft) |
| 358 | `CS.SU.5.61` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 78 | 77 | 1 | 0.013 | Minor drift (visible draft) |
| 359 | `CS.SU.5.96` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 78 | 77 | 1 | 0.013 | Minor drift (visible draft) |
| 360 | `CS.SU.6.23` | `data/samhita/charaka/sutrasthana/chapter-06.json` | 75 | 76 | 1 | 0.013 | Minor drift (visible draft) |
| 361 | `CS.SU.6.43` | `data/samhita/charaka/sutrasthana/chapter-06.json` | 75 | 76 | 1 | 0.013 | Minor drift (visible draft) |
| 362 | `CS.SU.6.46` | `data/samhita/charaka/sutrasthana/chapter-06.json` | 77 | 76 | 1 | 0.013 | Minor drift (visible draft) |
| 363 | `CS.SU.7.12` | `data/samhita/charaka/sutrasthana/chapter-07.json` | 78 | 79 | 1 | 0.013 | Minor drift (visible draft) |
| 364 | `CS.SU.7.19` | `data/samhita/charaka/sutrasthana/chapter-07.json` | 78 | 77 | 1 | 0.013 | Minor drift (visible draft) |
| 365 | `CS.SU.7.23` | `data/samhita/charaka/sutrasthana/chapter-07.json` | 77 | 78 | 1 | 0.013 | Minor drift (visible draft) |
| 366 | `CS.SU.7.31` | `data/samhita/charaka/sutrasthana/chapter-07.json` | 76 | 75 | 1 | 0.013 | Minor drift (visible draft) |
| 367 | `CS.SU.7.6` | `data/samhita/charaka/sutrasthana/chapter-07.json` | 79 | 78 | 1 | 0.013 | Minor drift (visible draft) |
| 368 | `CS.SU.7.65` | `data/samhita/charaka/sutrasthana/chapter-07.json` | 74 | 75 | 1 | 0.013 | Minor drift (visible draft) |
| 369 | `CS.SU.9.12` | `data/samhita/charaka/sutrasthana/chapter-09.json` | 79 | 78 | 1 | 0.013 | Minor drift (visible draft) |
| 370 | `CS.SA.8.37` | `data/samhita/charaka/sharirasthana/chapter-08.json` | 169 | 167 | 2 | 0.012 | Minor drift (visible draft) |
| 371 | `CS.CI.2.1-30` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 84 | 83 | 1 | 0.012 | Minor drift (visible draft) |
| 372 | `CS.CI.2.2-12` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 83 | 82 | 1 | 0.012 | Minor drift (visible draft) |
| 373 | `CS.CI.2.4-37` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 83 | 84 | 1 | 0.012 | Minor drift (visible draft) |
| 374 | `CS.IN.4.26` | `data/samhita/charaka/indriyasthana/chapter-04.json` | 82 | 83 | 1 | 0.012 | Minor drift (visible draft) |
| 375 | `CS.IN.5.45` | `data/samhita/charaka/indriyasthana/chapter-05.json` | 80 | 81 | 1 | 0.012 | Minor drift (visible draft) |
| 376 | `CS.SA.2.32` | `data/samhita/charaka/sharirasthana/chapter-02.json` | 86 | 85 | 1 | 0.012 | Minor drift (visible draft) |
| 377 | `CS.SU.1.54` | `data/samhita/charaka/sutrasthana/chapter-01.json` | 82 | 81 | 1 | 0.012 | Minor drift (visible draft) |
| 378 | `CS.SU.13.27` | `data/samhita/charaka/sutrasthana/chapter-13.json` | 81 | 80 | 1 | 0.012 | Minor drift (visible draft) |
| 379 | `CS.SU.13.6` | `data/samhita/charaka/sutrasthana/chapter-13.json` | 86 | 85 | 1 | 0.012 | Minor drift (visible draft) |
| 380 | `CS.SU.13.92` | `data/samhita/charaka/sutrasthana/chapter-13.json` | 82 | 83 | 1 | 0.012 | Minor drift (visible draft) |
| 381 | `CS.SU.5.84` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 82 | 81 | 1 | 0.012 | Minor drift (visible draft) |
| 382 | `CS.SU.7.22` | `data/samhita/charaka/sutrasthana/chapter-07.json` | 85 | 84 | 1 | 0.012 | Minor drift (visible draft) |
| 383 | `CS.SU.9.25` | `data/samhita/charaka/sutrasthana/chapter-09.json` | 82 | 81 | 1 | 0.012 | Minor drift (visible draft) |
| 384 | `CS.SU.9.28` | `data/samhita/charaka/sutrasthana/chapter-09.json` | 83 | 82 | 1 | 0.012 | Minor drift (visible draft) |
| 385 | `CS.SU.11.29` | `data/samhita/charaka/sutrasthana/chapter-11.json` | 177 | 175 | 2 | 0.011 | Minor drift (visible draft) |
| 386 | `CS.SU.6.7` | `data/samhita/charaka/sutrasthana/chapter-06.json` | 178 | 180 | 2 | 0.011 | Minor drift (visible draft) |
| 387 | `CS.CI.2.1-46` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 90 | 89 | 1 | 0.011 | Minor drift (visible draft) |
| 388 | `CS.CI.4.103` | `data/samhita/charaka/chikitsasthana/chapter-04.json` | 94 | 93 | 1 | 0.011 | Minor drift (visible draft) |
| 389 | `CS.CI.4.87` | `data/samhita/charaka/chikitsasthana/chapter-04.json` | 90 | 91 | 1 | 0.011 | Minor drift (visible draft) |
| 390 | `CS.CI.4.94` | `data/samhita/charaka/chikitsasthana/chapter-04.json` | 89 | 90 | 1 | 0.011 | Minor drift (visible draft) |
| 391 | `CS.CI.4.99` | `data/samhita/charaka/chikitsasthana/chapter-04.json` | 91 | 92 | 1 | 0.011 | Minor drift (visible draft) |
| 392 | `CS.NI.7.24` | `data/samhita/charaka/nidanasthana/chapter-07.json` | 90 | 91 | 1 | 0.011 | Minor drift (visible draft) |
| 393 | `CS.SA.1.33` | `data/samhita/charaka/sharirasthana/chapter-01.json` | 90 | 89 | 1 | 0.011 | Minor drift (visible draft) |
| 394 | `CS.SU.11.20` | `data/samhita/charaka/sutrasthana/chapter-11.json` | 86 | 87 | 1 | 0.011 | Minor drift (visible draft) |
| 395 | `CS.SU.13.75` | `data/samhita/charaka/sutrasthana/chapter-13.json` | 89 | 88 | 1 | 0.011 | Minor drift (visible draft) |
| 396 | `CS.SU.3.16` | `data/samhita/charaka/sutrasthana/chapter-03.json` | 88 | 87 | 1 | 0.011 | Minor drift (visible draft) |
| 397 | `CS.SU.3.18` | `data/samhita/charaka/sutrasthana/chapter-03.json` | 93 | 92 | 1 | 0.011 | Minor drift (visible draft) |
| 398 | `CS.SU.8.16` | `data/samhita/charaka/sutrasthana/chapter-08.json` | 87 | 88 | 1 | 0.011 | Minor drift (visible draft) |
| 399 | `CS.SU.4.9` | `data/samhita/charaka/sutrasthana/chapter-04.json` | 623 | 617 | 6 | 0.010 | Minor drift (visible draft) |
| 400 | `CS.SU.4.20` | `data/samhita/charaka/sutrasthana/chapter-04.json` | 206 | 204 | 2 | 0.010 | Minor drift (visible draft) |
| 401 | `CS.SU.5.5` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 191 | 189 | 2 | 0.010 | Minor drift (visible draft) |
| 402 | `CS.VI.8.50` | `data/samhita/charaka/vimanasthana/chapter-08.json` | 192 | 194 | 2 | 0.010 | Minor drift (visible draft) |
| 403 | `CS.CI.2.3-13` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 103 | 102 | 1 | 0.010 | Minor drift (visible draft) |
| 404 | `CS.CI.2.4-35` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 96 | 97 | 1 | 0.010 | Minor drift (visible draft) |
| 405 | `CS.CI.4.104` | `data/samhita/charaka/chikitsasthana/chapter-04.json` | 97 | 98 | 1 | 0.010 | Minor drift (visible draft) |
| 406 | `CS.CI.4.105` | `data/samhita/charaka/chikitsasthana/chapter-04.json` | 101 | 102 | 1 | 0.010 | Minor drift (visible draft) |
| 407 | `CS.CI.4.82` | `data/samhita/charaka/chikitsasthana/chapter-04.json` | 104 | 105 | 1 | 0.010 | Minor drift (visible draft) |
| 408 | `CS.CI.4.85` | `data/samhita/charaka/chikitsasthana/chapter-04.json` | 99 | 100 | 1 | 0.010 | Minor drift (visible draft) |
| 409 | `CS.CI.4.97` | `data/samhita/charaka/chikitsasthana/chapter-04.json` | 100 | 99 | 1 | 0.010 | Minor drift (visible draft) |
| 410 | `CS.SA.2.16` | `data/samhita/charaka/sharirasthana/chapter-02.json` | 103 | 102 | 1 | 0.010 | Minor drift (visible draft) |
| 411 | `CS.SU.11.9` | `data/samhita/charaka/sutrasthana/chapter-11.json` | 104 | 103 | 1 | 0.010 | Minor drift (visible draft) |
| 412 | `CS.SU.13.11` | `data/samhita/charaka/sutrasthana/chapter-13.json` | 110 | 109 | 1 | 0.009 | Minor drift (visible draft) |
| 413 | `CS.SU.4.3` | `data/samhita/charaka/sutrasthana/chapter-04.json` | 113 | 112 | 1 | 0.009 | Minor drift (visible draft) |
| 414 | `CS.SU.8.13` | `data/samhita/charaka/sutrasthana/chapter-08.json` | 116 | 115 | 1 | 0.009 | Minor drift (visible draft) |
| 415 | `CS.SU.4.22` | `data/samhita/charaka/sutrasthana/chapter-04.json` | 371 | 368 | 3 | 0.008 | Minor drift (visible draft) |
| 416 | `CS.NI.7.11` | `data/samhita/charaka/nidanasthana/chapter-07.json` | 238 | 240 | 2 | 0.008 | Minor drift (visible draft) |
| 417 | `CS.SU.8.24` | `data/samhita/charaka/sutrasthana/chapter-08.json` | 257 | 255 | 2 | 0.008 | Minor drift (visible draft) |
| 418 | `CS.VI.4.6` | `data/samhita/charaka/vimanasthana/chapter-04.json` | 264 | 262 | 2 | 0.008 | Minor drift (visible draft) |
| 419 | `CS.SU.4.21` | `data/samhita/charaka/sutrasthana/chapter-04.json` | 120 | 119 | 1 | 0.008 | Minor drift (visible draft) |
| 420 | `CS.SU.10.5` | `data/samhita/charaka/sutrasthana/chapter-10.json` | 844 | 838 | 6 | 0.007 | Minor drift (visible draft) |
| 421 | `CS.SA.8.49` | `data/samhita/charaka/sharirasthana/chapter-08.json` | 307 | 305 | 2 | 0.007 | Minor drift (visible draft) |
| 422 | `CS.SU.11.39` | `data/samhita/charaka/sutrasthana/chapter-11.json` | 292 | 290 | 2 | 0.007 | Minor drift (visible draft) |
| 423 | `CS.SU.12.3` | `data/samhita/charaka/sutrasthana/chapter-12.json` | 267 | 265 | 2 | 0.007 | Minor drift (visible draft) |
| 424 | `CS.SA.8.15` | `data/samhita/charaka/sharirasthana/chapter-08.json` | 151 | 150 | 1 | 0.007 | Minor drift (visible draft) |
| 425 | `CS.SU.11.3` | `data/samhita/charaka/sutrasthana/chapter-11.json` | 136 | 137 | 1 | 0.007 | Minor drift (visible draft) |
| 426 | `CS.SU.12.9` | `data/samhita/charaka/sutrasthana/chapter-12.json` | 137 | 136 | 1 | 0.007 | Minor drift (visible draft) |
| 427 | `CS.SU.8.15` | `data/samhita/charaka/sutrasthana/chapter-08.json` | 147 | 146 | 1 | 0.007 | Minor drift (visible draft) |
| 428 | `CS.VI.3.7` | `data/samhita/charaka/vimanasthana/chapter-03.json` | 928 | 922 | 6 | 0.006 | Minor drift (visible draft) |
| 429 | `CS.SA.8.34` | `data/samhita/charaka/sharirasthana/chapter-08.json` | 619 | 615 | 4 | 0.006 | Minor drift (visible draft) |
| 430 | `CS.VI.8.142` | `data/samhita/charaka/vimanasthana/chapter-08.json` | 473 | 470 | 3 | 0.006 | Minor drift (visible draft) |
| 431 | `CS.SA.3.12` | `data/samhita/charaka/sharirasthana/chapter-03.json` | 341 | 339 | 2 | 0.006 | Minor drift (visible draft) |
| 432 | `CS.SA.7.14` | `data/samhita/charaka/sharirasthana/chapter-07.json` | 318 | 316 | 2 | 0.006 | Minor drift (visible draft) |
| 433 | `CS.SU.25.36` | `data/samhita/charaka/sutrasthana/chapter-25.json` | 333 | 331 | 2 | 0.006 | Minor drift (visible draft) |
| 434 | `CS.VI.6.5` | `data/samhita/charaka/vimanasthana/chapter-06.json` | 345 | 347 | 2 | 0.006 | Minor drift (visible draft) |
| 435 | `CS.SU.12.8` | `data/samhita/charaka/sutrasthana/chapter-12.json` | 1654 | 1662 | 8 | 0.005 | Minor drift (visible draft) |
| 436 | `CS.NI.1.28` | `data/samhita/charaka/nidanasthana/chapter-01.json` | 382 | 380 | 2 | 0.005 | Minor drift (visible draft) |
| 437 | `CS.SU.11.27` | `data/samhita/charaka/sutrasthana/chapter-11.json` | 196 | 197 | 1 | 0.005 | Minor drift (visible draft) |
| 438 | `CS.SU.8.21` | `data/samhita/charaka/sutrasthana/chapter-08.json` | 207 | 208 | 1 | 0.005 | Minor drift (visible draft) |
| 439 | `CS.SA.5.10` | `data/samhita/charaka/sharirasthana/chapter-05.json` | 948 | 944 | 4 | 0.004 | Minor drift (visible draft) |
| 440 | `CS.VI.8.136` | `data/samhita/charaka/vimanasthana/chapter-08.json` | 760 | 757 | 3 | 0.004 | Minor drift (visible draft) |
| 441 | `CS.SA.4.15` | `data/samhita/charaka/sharirasthana/chapter-04.json` | 459 | 457 | 2 | 0.004 | Minor drift (visible draft) |
| 442 | `CS.SA.8.40` | `data/samhita/charaka/sharirasthana/chapter-08.json` | 561 | 559 | 2 | 0.004 | Minor drift (visible draft) |
| 443 | `CS.SA.8.50` | `data/samhita/charaka/sharirasthana/chapter-08.json` | 490 | 488 | 2 | 0.004 | Minor drift (visible draft) |
| 444 | `CS.SU.20.12` | `data/samhita/charaka/sutrasthana/chapter-20.json` | 479 | 477 | 2 | 0.004 | Minor drift (visible draft) |
| 445 | `CS.SU.4.17` | `data/samhita/charaka/sutrasthana/chapter-04.json` | 484 | 482 | 2 | 0.004 | Minor drift (visible draft) |
| 446 | `CS.VI.8.140` | `data/samhita/charaka/vimanasthana/chapter-08.json` | 570 | 568 | 2 | 0.004 | Minor drift (visible draft) |
| 447 | `CS.SA.4.31` | `data/samhita/charaka/sharirasthana/chapter-04.json` | 251 | 250 | 1 | 0.004 | Minor drift (visible draft) |
| 448 | `CS.SA.8.12` | `data/samhita/charaka/sharirasthana/chapter-08.json` | 223 | 222 | 1 | 0.004 | Minor drift (visible draft) |
| 449 | `CS.SU.11.48` | `data/samhita/charaka/sutrasthana/chapter-11.json` | 283 | 284 | 1 | 0.004 | Minor drift (visible draft) |
| 450 | `CS.SU.12.10` | `data/samhita/charaka/sutrasthana/chapter-12.json` | 240 | 241 | 1 | 0.004 | Minor drift (visible draft) |
| 451 | `CS.SU.8.17` | `data/samhita/charaka/sutrasthana/chapter-08.json` | 264 | 263 | 1 | 0.004 | Minor drift (visible draft) |
| 452 | `CS.VI.8.141` | `data/samhita/charaka/vimanasthana/chapter-08.json` | 226 | 225 | 1 | 0.004 | Minor drift (visible draft) |
| 453 | `CS.SU.25.49` | `data/samhita/charaka/sutrasthana/chapter-25.json` | 1175 | 1172 | 3 | 0.003 | Minor drift (visible draft) |
| 454 | `CS.SU.4.8` | `data/samhita/charaka/sutrasthana/chapter-04.json` | 864 | 861 | 3 | 0.003 | Minor drift (visible draft) |
| 455 | `CS.SU.8.18` | `data/samhita/charaka/sutrasthana/chapter-08.json` | 970 | 967 | 3 | 0.003 | Minor drift (visible draft) |
| 456 | `CS.NI.3.7` | `data/samhita/charaka/nidanasthana/chapter-03.json` | 661 | 659 | 2 | 0.003 | Minor drift (visible draft) |
| 457 | `CS.VI.2.7` | `data/samhita/charaka/vimanasthana/chapter-02.json` | 770 | 768 | 2 | 0.003 | Minor drift (visible draft) |
| 458 | `CS.VI.6.17` | `data/samhita/charaka/vimanasthana/chapter-06.json` | 766 | 764 | 2 | 0.003 | Minor drift (visible draft) |
| 459 | `CS.VI.7.21` | `data/samhita/charaka/vimanasthana/chapter-07.json` | 642 | 640 | 2 | 0.003 | Minor drift (visible draft) |
| 460 | `CS.VI.8.144` | `data/samhita/charaka/vimanasthana/chapter-08.json` | 668 | 666 | 2 | 0.003 | Minor drift (visible draft) |
| 461 | `CS.VI.8.151` | `data/samhita/charaka/vimanasthana/chapter-08.json` | 643 | 641 | 2 | 0.003 | Minor drift (visible draft) |
| 462 | `CS.VI.8.87` | `data/samhita/charaka/vimanasthana/chapter-08.json` | 777 | 775 | 2 | 0.003 | Minor drift (visible draft) |
| 463 | `CS.IN.1.9` | `data/samhita/charaka/indriyasthana/chapter-01.json` | 385 | 386 | 1 | 0.003 | Minor drift (visible draft) |
| 464 | `CS.SA.4.16` | `data/samhita/charaka/sharirasthana/chapter-04.json` | 382 | 381 | 1 | 0.003 | Minor drift (visible draft) |
| 465 | `CS.SA.6.20` | `data/samhita/charaka/sharirasthana/chapter-06.json` | 381 | 380 | 1 | 0.003 | Minor drift (visible draft) |
| 466 | `CS.SA.8.44` | `data/samhita/charaka/sharirasthana/chapter-08.json` | 372 | 371 | 1 | 0.003 | Minor drift (visible draft) |
| 467 | `CS.SU.11.49` | `data/samhita/charaka/sutrasthana/chapter-11.json` | 373 | 374 | 1 | 0.003 | Minor drift (visible draft) |
| 468 | `CS.SU.11.5` | `data/samhita/charaka/sutrasthana/chapter-11.json` | 357 | 356 | 1 | 0.003 | Minor drift (visible draft) |
| 469 | `CS.SU.12.13` | `data/samhita/charaka/sutrasthana/chapter-12.json` | 328 | 327 | 1 | 0.003 | Minor drift (visible draft) |
| 470 | `CS.VI.5.9` | `data/samhita/charaka/vimanasthana/chapter-05.json` | 370 | 369 | 1 | 0.003 | Minor drift (visible draft) |
| 471 | `CS.NI.7.7` | `data/samhita/charaka/nidanasthana/chapter-07.json` | 929 | 927 | 2 | 0.002 | Minor drift (visible draft) |
| 472 | `CS.SA.3.13` | `data/samhita/charaka/sharirasthana/chapter-03.json` | 827 | 825 | 2 | 0.002 | Minor drift (visible draft) |
| 473 | `CS.SA.8.24` | `data/samhita/charaka/sharirasthana/chapter-08.json` | 1118 | 1116 | 2 | 0.002 | Minor drift (visible draft) |
| 474 | `CS.VI.3.36` | `data/samhita/charaka/vimanasthana/chapter-03.json` | 1316 | 1314 | 2 | 0.002 | Minor drift (visible draft) |
| 475 | `CS.VI.8.135` | `data/samhita/charaka/vimanasthana/chapter-08.json` | 949 | 947 | 2 | 0.002 | Minor drift (visible draft) |
| 476 | `CS.IN.1.7` | `data/samhita/charaka/indriyasthana/chapter-01.json` | 496 | 497 | 1 | 0.002 | Minor drift (visible draft) |
| 477 | `CS.NI.3.9` | `data/samhita/charaka/nidanasthana/chapter-03.json` | 410 | 411 | 1 | 0.002 | Minor drift (visible draft) |
| 478 | `CS.NI.7.14` | `data/samhita/charaka/nidanasthana/chapter-07.json` | 658 | 659 | 1 | 0.002 | Minor drift (visible draft) |
| 479 | `CS.NI.7.4` | `data/samhita/charaka/nidanasthana/chapter-07.json` | 463 | 464 | 1 | 0.002 | Minor drift (visible draft) |
| 480 | `CS.SA.4.14` | `data/samhita/charaka/sharirasthana/chapter-04.json` | 569 | 568 | 1 | 0.002 | Minor drift (visible draft) |
| 481 | `CS.SA.4.38` | `data/samhita/charaka/sharirasthana/chapter-04.json` | 539 | 538 | 1 | 0.002 | Minor drift (visible draft) |
| 482 | `CS.SA.8.11` | `data/samhita/charaka/sharirasthana/chapter-08.json` | 571 | 570 | 1 | 0.002 | Minor drift (visible draft) |
| 483 | `CS.SU.10.4` | `data/samhita/charaka/sutrasthana/chapter-10.json` | 502 | 501 | 1 | 0.002 | Minor drift (visible draft) |
| 484 | `CS.SU.11.33` | `data/samhita/charaka/sutrasthana/chapter-11.json` | 412 | 411 | 1 | 0.002 | Minor drift (visible draft) |
| 485 | `CS.SU.12.7` | `data/samhita/charaka/sutrasthana/chapter-12.json` | 401 | 400 | 1 | 0.002 | Minor drift (visible draft) |
| 486 | `CS.SU.15.13` | `data/samhita/charaka/sutrasthana/chapter-15.json` | 439 | 440 | 1 | 0.002 | Minor drift (visible draft) |
| 487 | `CS.SU.18.6` | `data/samhita/charaka/sutrasthana/chapter-18.json` | 502 | 501 | 1 | 0.002 | Minor drift (visible draft) |
| 488 | `CS.SU.4.4` | `data/samhita/charaka/sutrasthana/chapter-04.json` | 459 | 458 | 1 | 0.002 | Minor drift (visible draft) |
| 489 | `CS.SU.8.20` | `data/samhita/charaka/sutrasthana/chapter-08.json` | 545 | 546 | 1 | 0.002 | Minor drift (visible draft) |
| 490 | `CS.VI.3.38` | `data/samhita/charaka/vimanasthana/chapter-03.json` | 614 | 613 | 1 | 0.002 | Minor drift (visible draft) |
| 491 | `CS.SU.26.43` | `data/samhita/charaka/sutrasthana/chapter-26.json` | 3028 | 3025 | 3 | 0.001 | Minor drift (visible draft) |
| 492 | `CS.IN.3.6` | `data/samhita/charaka/indriyasthana/chapter-03.json` | 935 | 934 | 1 | 0.001 | Minor drift (visible draft) |
| 493 | `CS.SA.3.4` | `data/samhita/charaka/sharirasthana/chapter-03.json` | 1369 | 1368 | 1 | 0.001 | Minor drift (visible draft) |
| 494 | `CS.SA.4.37` | `data/samhita/charaka/sharirasthana/chapter-04.json` | 891 | 890 | 1 | 0.001 | Minor drift (visible draft) |
| 495 | `CS.SA.8.21` | `data/samhita/charaka/sharirasthana/chapter-08.json` | 1323 | 1322 | 1 | 0.001 | Minor drift (visible draft) |
| 496 | `CS.SA.8.47` | `data/samhita/charaka/sharirasthana/chapter-08.json` | 771 | 770 | 1 | 0.001 | Minor drift (visible draft) |
| 497 | `CS.SU.21.4` | `data/samhita/charaka/sutrasthana/chapter-21.json` | 682 | 683 | 1 | 0.001 | Minor drift (visible draft) |
| 498 | `CS.SU.26.9` | `data/samhita/charaka/sutrasthana/chapter-26.json` | 828 | 829 | 1 | 0.001 | Minor drift (visible draft) |
| 499 | `CS.SU.8.19` | `data/samhita/charaka/sutrasthana/chapter-08.json` | 1328 | 1329 | 1 | 0.001 | Minor drift (visible draft) |
| 500 | `CS.VI.4.7` | `data/samhita/charaka/vimanasthana/chapter-04.json` | 785 | 786 | 1 | 0.001 | Minor drift (visible draft) |
| 501 | `CS.VI.8.122` | `data/samhita/charaka/vimanasthana/chapter-08.json` | 680 | 679 | 1 | 0.001 | Minor drift (visible draft) |
| 502 | `CS.VI.8.94` | `data/samhita/charaka/vimanasthana/chapter-08.json` | 766 | 765 | 1 | 0.001 | Minor drift (visible draft) |
| 503 | `CS.CI.2.1-29` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 72 | 72 | 0 | 0.000 | Minor drift (visible draft) |
| 504 | `CS.CI.2.1-33` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 84 | 84 | 0 | 0.000 | Minor drift (visible draft) |
| 505 | `CS.CI.2.1-39` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 76 | 76 | 0 | 0.000 | Minor drift (visible draft) |
| 506 | `CS.CI.2.1-42` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 71 | 71 | 0 | 0.000 | Minor drift (visible draft) |
| 507 | `CS.CI.2.1-5` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 127 | 127 | 0 | 0.000 | Minor drift (visible draft) |
| 508 | `CS.CI.2.1-52` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 83 | 83 | 0 | 0.000 | Minor drift (visible draft) |
| 509 | `CS.CI.2.1-9` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 66 | 66 | 0 | 0.000 | Minor drift (visible draft) |
| 510 | `CS.CI.2.2-14` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 77 | 77 | 0 | 0.000 | Minor drift (visible draft) |
| 511 | `CS.CI.2.2-17` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 77 | 77 | 0 | 0.000 | Minor drift (visible draft) |
| 512 | `CS.CI.2.2-29` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 89 | 89 | 0 | 0.000 | Minor drift (visible draft) |
| 513 | `CS.CI.2.3-14` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 91 | 91 | 0 | 0.000 | Minor drift (visible draft) |
| 514 | `CS.CI.2.3-20` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 80 | 80 | 0 | 0.000 | Minor drift (visible draft) |
| 515 | `CS.CI.2.3-25` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 77 | 77 | 0 | 0.000 | Minor drift (visible draft) |
| 516 | `CS.CI.2.3-3` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 79 | 79 | 0 | 0.000 | Minor drift (visible draft) |
| 517 | `CS.CI.2.4-18` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 104 | 104 | 0 | 0.000 | Minor drift (visible draft) |
| 518 | `CS.CI.2.4-46` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 69 | 69 | 0 | 0.000 | Minor drift (visible draft) |
| 519 | `CS.CI.2.4-48` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 78 | 78 | 0 | 0.000 | Minor drift (visible draft) |
| 520 | `CS.CI.2.4-52` | `data/samhita/charaka/chikitsasthana/chapter-02.json` | 86 | 86 | 0 | 0.000 | Minor drift (visible draft) |
| 521 | `CS.CI.4.106` | `data/samhita/charaka/chikitsasthana/chapter-04.json` | 94 | 94 | 0 | 0.000 | Minor drift (visible draft) |
| 522 | `CS.CI.4.31` | `data/samhita/charaka/chikitsasthana/chapter-04.json` | 66 | 66 | 0 | 0.000 | Minor drift (visible draft) |
| 523 | `CS.CI.4.49` | `data/samhita/charaka/chikitsasthana/chapter-04.json` | 75 | 75 | 0 | 0.000 | Minor drift (visible draft) |
| 524 | `CS.CI.4.69` | `data/samhita/charaka/chikitsasthana/chapter-04.json` | 86 | 86 | 0 | 0.000 | Minor drift (visible draft) |
| 525 | `CS.CI.4.75` | `data/samhita/charaka/chikitsasthana/chapter-04.json` | 88 | 88 | 0 | 0.000 | Minor drift (visible draft) |
| 526 | `CS.CI.4.80` | `data/samhita/charaka/chikitsasthana/chapter-04.json` | 92 | 92 | 0 | 0.000 | Minor drift (visible draft) |
| 527 | `CS.CI.4.88` | `data/samhita/charaka/chikitsasthana/chapter-04.json` | 112 | 112 | 0 | 0.000 | Minor drift (visible draft) |
| 528 | `CS.CI.4.89` | `data/samhita/charaka/chikitsasthana/chapter-04.json` | 98 | 98 | 0 | 0.000 | Minor drift (visible draft) |
| 529 | `CS.CI.4.92` | `data/samhita/charaka/chikitsasthana/chapter-04.json` | 104 | 104 | 0 | 0.000 | Minor drift (visible draft) |
| 530 | `CS.NI.7.15` | `data/samhita/charaka/nidanasthana/chapter-07.json` | 314 | 314 | 0 | 0.000 | Minor drift (visible draft) |
| 531 | `CS.NI.7.18` | `data/samhita/charaka/nidanasthana/chapter-07.json` | 266 | 266 | 0 | 0.000 | Minor drift (visible draft) |
| 532 | `CS.NI.7.20` | `data/samhita/charaka/nidanasthana/chapter-07.json` | 73 | 73 | 0 | 0.000 | Minor drift (visible draft) |
| 533 | `CS.NI.7.21` | `data/samhita/charaka/nidanasthana/chapter-07.json` | 77 | 77 | 0 | 0.000 | Minor drift (visible draft) |
| 534 | `CS.NI.7.6` | `data/samhita/charaka/nidanasthana/chapter-07.json` | 438 | 438 | 0 | 0.000 | Minor drift (visible draft) |
| 535 | `CS.SA.4.7` | `data/samhita/charaka/sharirasthana/chapter-04.json` | 368 | 368 | 0 | 0.000 | Minor drift (visible draft) |
| 536 | `CS.SA.5.17` | `data/samhita/charaka/sharirasthana/chapter-05.json` | 64 | 64 | 0 | 0.000 | Minor drift (visible draft) |
| 537 | `CS.SA.6.22` | `data/samhita/charaka/sharirasthana/chapter-06.json` | 70 | 70 | 0 | 0.000 | Minor drift (visible draft) |
| 538 | `CS.SA.7.5` | `data/samhita/charaka/sharirasthana/chapter-07.json` | 84 | 84 | 0 | 0.000 | Minor drift (visible draft) |
| 539 | `CS.SA.8.22` | `data/samhita/charaka/sharirasthana/chapter-08.json` | 326 | 326 | 0 | 0.000 | Minor drift (visible draft) |
| 540 | `CS.SA.8.3` | `data/samhita/charaka/sharirasthana/chapter-08.json` | 100 | 100 | 0 | 0.000 | Minor drift (visible draft) |
| 541 | `CS.SA.8.30` | `data/samhita/charaka/sharirasthana/chapter-08.json` | 455 | 455 | 0 | 0.000 | Minor drift (visible draft) |
| 542 | `CS.SA.8.38` | `data/samhita/charaka/sharirasthana/chapter-08.json` | 707 | 707 | 0 | 0.000 | Minor drift (visible draft) |
| 543 | `CS.SA.8.39` | `data/samhita/charaka/sharirasthana/chapter-08.json` | 352 | 352 | 0 | 0.000 | Minor drift (visible draft) |
| 544 | `CS.SA.8.46` | `data/samhita/charaka/sharirasthana/chapter-08.json` | 197 | 197 | 0 | 0.000 | Minor drift (visible draft) |
| 545 | `CS.SA.8.52` | `data/samhita/charaka/sharirasthana/chapter-08.json` | 291 | 291 | 0 | 0.000 | Minor drift (visible draft) |
| 546 | `CS.SU.1.117` | `data/samhita/charaka/sutrasthana/chapter-01.json` | 75 | 75 | 0 | 0.000 | Minor drift (visible draft) |
| 547 | `CS.SU.1.21` | `data/samhita/charaka/sutrasthana/chapter-01.json` | 74 | 74 | 0 | 0.000 | Minor drift (visible draft) |
| 548 | `CS.SU.1.29` | `data/samhita/charaka/sutrasthana/chapter-01.json` | 75 | 75 | 0 | 0.000 | Minor drift (visible draft) |
| 549 | `CS.SU.1.34` | `data/samhita/charaka/sutrasthana/chapter-01.json` | 77 | 77 | 0 | 0.000 | Minor drift (visible draft) |
| 550 | `CS.SU.1.81` | `data/samhita/charaka/sutrasthana/chapter-01.json` | 102 | 102 | 0 | 0.000 | Minor drift (visible draft) |
| 551 | `CS.SU.1.89` | `data/samhita/charaka/sutrasthana/chapter-01.json` | 73 | 73 | 0 | 0.000 | Minor drift (visible draft) |
| 552 | `CS.SU.1.91` | `data/samhita/charaka/sutrasthana/chapter-01.json` | 69 | 69 | 0 | 0.000 | Minor drift (visible draft) |
| 553 | `CS.SU.1.98` | `data/samhita/charaka/sutrasthana/chapter-01.json` | 74 | 74 | 0 | 0.000 | Minor drift (visible draft) |
| 554 | `CS.SU.10.3` | `data/samhita/charaka/sutrasthana/chapter-10.json` | 121 | 121 | 0 | 0.000 | Minor drift (visible draft) |
| 555 | `CS.SU.11.1` | `data/samhita/charaka/sutrasthana/chapter-11.json` | 37 | 37 | 0 | 0.000 | Minor drift (visible draft) |
| 556 | `CS.SU.11.12` | `data/samhita/charaka/sutrasthana/chapter-11.json` | 75 | 75 | 0 | 0.000 | Minor drift (visible draft) |
| 557 | `CS.SU.11.17` | `data/samhita/charaka/sutrasthana/chapter-11.json` | 87 | 87 | 0 | 0.000 | Minor drift (visible draft) |
| 558 | `CS.SU.11.21` | `data/samhita/charaka/sutrasthana/chapter-11.json` | 76 | 76 | 0 | 0.000 | Minor drift (visible draft) |
| 559 | `CS.SU.11.24` | `data/samhita/charaka/sutrasthana/chapter-11.json` | 73 | 73 | 0 | 0.000 | Minor drift (visible draft) |
| 560 | `CS.SU.11.30` | `data/samhita/charaka/sutrasthana/chapter-11.json` | 340 | 340 | 0 | 0.000 | Minor drift (visible draft) |
| 561 | `CS.SU.11.31` | `data/samhita/charaka/sutrasthana/chapter-11.json` | 131 | 131 | 0 | 0.000 | Minor drift (visible draft) |
| 562 | `CS.SU.11.32` | `data/samhita/charaka/sutrasthana/chapter-11.json` | 155 | 155 | 0 | 0.000 | Minor drift (visible draft) |
| 563 | `CS.SU.11.4` | `data/samhita/charaka/sutrasthana/chapter-11.json` | 249 | 249 | 0 | 0.000 | Minor drift (visible draft) |
| 564 | `CS.SU.11.46` | `data/samhita/charaka/sutrasthana/chapter-11.json` | 269 | 269 | 0 | 0.000 | Minor drift (visible draft) |
| 565 | `CS.SU.11.55` | `data/samhita/charaka/sutrasthana/chapter-11.json` | 355 | 355 | 0 | 0.000 | Minor drift (visible draft) |
| 566 | `CS.SU.11.65` | `data/samhita/charaka/sutrasthana/chapter-11.json` | 82 | 82 | 0 | 0.000 | Minor drift (visible draft) |
| 567 | `CS.SU.11.7` | `data/samhita/charaka/sutrasthana/chapter-11.json` | 185 | 185 | 0 | 0.000 | Minor drift (visible draft) |
| 568 | `CS.SU.13.82` | `data/samhita/charaka/sutrasthana/chapter-13.json` | 79 | 79 | 0 | 0.000 | Minor drift (visible draft) |
| 569 | `CS.SU.13.83` | `data/samhita/charaka/sutrasthana/chapter-13.json` | 76 | 76 | 0 | 0.000 | Minor drift (visible draft) |
| 570 | `CS.SU.15.7` | `data/samhita/charaka/sutrasthana/chapter-15.json` | 1192 | 1192 | 0 | 0.000 | Minor drift (visible draft) |
| 571 | `CS.SU.2.20` | `data/samhita/charaka/sutrasthana/chapter-02.json` | 79 | 79 | 0 | 0.000 | Minor drift (visible draft) |
| 572 | `CS.SU.2.26` | `data/samhita/charaka/sutrasthana/chapter-02.json` | 69 | 69 | 0 | 0.000 | Minor drift (visible draft) |
| 573 | `CS.SU.21.23` | `data/samhita/charaka/sutrasthana/chapter-21.json` | 63 | 63 | 0 | 0.000 | Minor drift (visible draft) |
| 574 | `CS.SU.5.100` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 71 | 71 | 0 | 0.000 | Minor drift (visible draft) |
| 575 | `CS.SU.5.108` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 66 | 66 | 0 | 0.000 | Minor drift (visible draft) |
| 576 | `CS.SU.5.26` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 72 | 72 | 0 | 0.000 | Minor drift (visible draft) |
| 577 | `CS.SU.5.27` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 67 | 67 | 0 | 0.000 | Minor drift (visible draft) |
| 578 | `CS.SU.5.39` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 71 | 71 | 0 | 0.000 | Minor drift (visible draft) |
| 579 | `CS.SU.5.52` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 71 | 71 | 0 | 0.000 | Minor drift (visible draft) |
| 580 | `CS.SU.5.73` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 65 | 65 | 0 | 0.000 | Minor drift (visible draft) |
| 581 | `CS.SU.5.90` | `data/samhita/charaka/sutrasthana/chapter-05.json` | 78 | 78 | 0 | 0.000 | Minor drift (visible draft) |
| 582 | `CS.SU.6.29` | `data/samhita/charaka/sutrasthana/chapter-06.json` | 63 | 63 | 0 | 0.000 | Minor drift (visible draft) |
| 583 | `CS.SU.6.40` | `data/samhita/charaka/sutrasthana/chapter-06.json` | 76 | 76 | 0 | 0.000 | Minor drift (visible draft) |
| 584 | `CS.SU.6.50` | `data/samhita/charaka/sutrasthana/chapter-06.json` | 76 | 76 | 0 | 0.000 | Minor drift (visible draft) |
| 585 | `CS.SU.6.9` | `data/samhita/charaka/sutrasthana/chapter-06.json` | 71 | 71 | 0 | 0.000 | Minor drift (visible draft) |
| 586 | `CS.SU.7.17` | `data/samhita/charaka/sutrasthana/chapter-07.json` | 75 | 75 | 0 | 0.000 | Minor drift (visible draft) |
| 587 | `CS.SU.7.46` | `data/samhita/charaka/sutrasthana/chapter-07.json` | 60 | 60 | 0 | 0.000 | Minor drift (visible draft) |
| 588 | `CS.SU.8.25` | `data/samhita/charaka/sutrasthana/chapter-08.json` | 393 | 393 | 0 | 0.000 | Minor drift (visible draft) |
| 589 | `CS.SU.8.7` | `data/samhita/charaka/sutrasthana/chapter-08.json` | 45 | 45 | 0 | 0.000 | Minor drift (visible draft) |

---

## Manual Recheck Pass (`chore/charaka-drift-recheck-and-pyq-links`, `v3.39.0`)

All `76` `major_drift` entries were individually inspected against current SARIT `sanskrit_devanagari` / `transliteration` and `d447494`. **Zero JSON translation `text` or `word_by_word` entries were deleted; `0` items marked `verified`.**

| Outcome | Count | Reason |
| --- | ---: | --- |
| **Cleared (visible draft)** | **47** | Genuine *mūla* and `en` draft match verbatim (length delta caused strictly by appended SARIT `` `...` `` variant notes, closing rubrics, stripped chapter-title headers, or `old` prose leak fixed in `CS.CI.1.4-56`). |
| **Retained `major_drift` (hidden in UI)** | **29** | Actual line additions/omissions, verse-boundary splits (`CS.CI.1.3-51/52/55`, `CS.NI.6.7/8`, `CS.SU.27.122/123`, `CS.SU.28.11/12`, `CS.SU.30.32/33`), variant verses appended in SARIT, or `CS.SU.19.4` 40-char prameha diff. |
| **Total rechecked** | **76** | — |

### Cleared (47 entries — `drift_status` removed, draft visible in Reader UI)

`CS.CI.1.1-11`, `CS.CI.1.1-76`, `CS.CI.1.2-11`, `CS.CI.1.2-12`, `CS.CI.1.3-1`, `CS.CI.1.3-16`, `CS.CI.1.3-39`, `CS.CI.1.3-46`, `CS.CI.1.4-1`, `CS.CI.1.4-3`, `CS.CI.1.4-46`, `CS.CI.1.4-53`, `CS.CI.1.4-55`, `CS.CI.1.4-56`, `CS.CI.1.4-6`, `CS.CI.2.1-1`, `CS.CI.2.1-26`, `CS.CI.2.1-48`, `CS.CI.2.2-1`, `CS.CI.2.2-26`, `CS.CI.2.2-3`, `CS.CI.2.2-5`, `CS.CI.2.3-1`, `CS.CI.2.3-17`, `CS.CI.2.3-19`, `CS.CI.2.4-1`, `CS.CI.2.4-28`, `CS.CI.3.1`, `CS.CI.3.11`, `CS.CI.3.141`, `CS.CI.3.148`, `CS.CI.3.153`, `CS.CI.3.154`, `CS.CI.3.167`, `CS.CI.3.245`, `CS.CI.3.261`, `CS.CI.3.267`, `CS.CI.3.290`, `CS.CI.3.292`, `CS.CI.3.327`, `CS.CI.3.45`, `CS.CI.3.57`, `CS.CI.3.85`, `CS.CI.4.28`, `CS.CI.4.60`, `CS.CI.4.77`, `CS.VI.8.157`

### Retained `major_drift` (29 entries — hidden in Reader UI pending re-translation/collation)

| # | Verse ID | File | Specific Reason |
| ---: | --- | --- | --- |
| 1 | `CS.CI.1.1-12` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | en draft translates leaked pre-SARIT variant note moved back to CS.CI.1.1-11. |
| 2 | `CS.CI.1.1-36` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | en draft begins with leaked "[Editorial note in the source...]" absent from SARIT CS.CI.1.1-36. |
| 3 | `CS.CI.1.1-8` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | SARIT adds second half-verse "लाभोपायो हि शस्तानां रसादीनां रसायनम्॥" missing in en draft. |
| 4 | `CS.CI.1.3-51` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | en draft includes "Its dose is considered threefold..." (moved to CS.CI.1.3-55 in SARIT). |
| 5 | `CS.CI.1.3-52` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | Major mismatch: en draft translates Gangadhara commentary note; SARIT CS.CI.1.3-52 is "पूर्वोक्तेन विधानेन लोहैश्चूर्णीकृतैः सह...". |
| 6 | `CS.CI.1.3-55` | `data/samhita/charaka/chikitsasthana/chapter-01.json` | SARIT includes "पलमर्धपलं कर्षो मात्रा तस्य त्रिधा मता।" missing in en draft. |
| 7 | `CS.NI.6.7` | `data/samhita/charaka/nidanasthana/chapter-06.json` | SARIT appends prose paragraph from CS.NI.6.8 ("क्षयः शोषस्यायतनमिति...") missing in en draft. |
| 8 | `CS.NI.6.8` | `data/samhita/charaka/nidanasthana/chapter-06.json` | Structural split: en draft starts with "Now, what was stated — that kṣaya..." moved into CS.NI.6.7 in SARIT. |
| 9 | `CS.SU.1.66` | `data/samhita/charaka/sutrasthana/chapter-01.json` | SARIT appends extra parenthesized variant verse missing in en draft. |
| 10 | `CS.SU.13.12` | `data/samhita/charaka/sutrasthana/chapter-13.json` | SARIT appends parenthesized variant verse ("कटूष्णं तैलमैरण्डं...") missing in en draft. |
| 11 | `CS.SU.13.90` | `data/samhita/charaka/sutrasthana/chapter-13.json` | SARIT appends parenthesized variant verse ("शौकरो वा रसः...") missing in en draft. |
| 12 | `CS.SU.19.4` | `data/samhita/charaka/sutrasthana/chapter-19.json` | 40-char prameha enumeration omission/difference in SARIT vs d447494; retain hidden pending NSP 1941 collation. |
| 13 | `CS.SU.22.12` | `data/samhita/charaka/sutrasthana/chapter-22.json` | en draft translates 3rd line ("कठिनं चैव यद्द्रव्यं...") absent from SARIT CS.SU.22.12. |
| 14 | `CS.SU.22.15` | `data/samhita/charaka/sutrasthana/chapter-22.json` | SARIT adds 1st line ("प्रायशः कठिनं चैव...") missing in en draft. |
| 15 | `CS.SU.27.122` | `data/samhita/charaka/sutrasthana/chapter-27.json` | Structural split: SARIT appends "(तद्वत् स्याद्रक्तनालस्य...)" shifted from CS.SU.27.123 (missing in en draft). |
| 16 | `CS.SU.27.123` | `data/samhita/charaka/sutrasthana/chapter-27.json` | Structural split: en draft still includes "(Likewise [śāka] of raktanāla...)" shifted into CS.SU.27.122. |
| 17 | `CS.SU.28.11` | `data/samhita/charaka/sutrasthana/chapter-28.json` | Structural split: en draft includes "गुदमेढ्रास्यपाकश्च..." shifted into CS.SU.28.12 in SARIT. |
| 18 | `CS.SU.28.12` | `data/samhita/charaka/sutrasthana/chapter-28.json` | Structural split: SARIT prepends "गुदमेढ्रास्यपाकश्च..." missing in en draft. |
| 19 | `CS.SU.30.32` | `data/samhita/charaka/sutrasthana/chapter-30.json` | Structural merge: SARIT appends entire CS.SU.30.33 text ("तन्त्रस्यास्याष्टौ स्थानानि...") missing in en draft. |
| 20 | `CS.SU.30.33` | `data/samhita/charaka/sutrasthana/chapter-30.json` | SARIT text duplicates clause "द्वादशकमिन्द्रियाणां त्रिंशकं चिकित्सितानां"; retain hidden pending NSP 1941 collation. |
| 21 | `CS.SU.5.11` | `data/samhita/charaka/sutrasthana/chapter-05.json` | en draft translates first half-verse ("कूर्चिकांश्च किलाटांश्च...") absent from SARIT CS.SU.5.11. |
| 22 | `CS.SU.5.17` | `data/samhita/charaka/sutrasthana/chapter-05.json` | en draft translates 3rd line ("तस्मात् स्राव्यं निशायां...") absent from SARIT CS.SU.5.17. |
| 23 | `CS.SU.5.40` | `data/samhita/charaka/sutrasthana/chapter-05.json` | SARIT adds 1st line ("स्नैहिकं धूमजे दोषे...") missing in en draft. |
| 24 | `CS.SU.5.45` | `data/samhita/charaka/sutrasthana/chapter-05.json` | en draft translates 3rd line ("रोगास्तस्य प्रवर्धन्ते...") absent from SARIT CS.SU.5.45. |
| 25 | `CS.SU.5.49` | `data/samhita/charaka/sutrasthana/chapter-05.json` | SARIT adds 1st line ("पिबेच्छिद्रं पिधायैकं...") missing in en draft. |
| 26 | `CS.SU.5.50` | `data/samhita/charaka/sutrasthana/chapter-05.json` | en draft translates 3rd line ("बस्तिनेत्रसमद्रव्यं...") absent from SARIT CS.SU.5.50. |
| 27 | `CS.SU.5.77` | `data/samhita/charaka/sutrasthana/chapter-05.json` | SARIT adds 1st line ("जातीकटुकपूगानां...") missing in en draft. |
| 28 | `CS.SU.7.33` | `data/samhita/charaka/sutrasthana/chapter-07.json` | SARIT appends parenthesized variant verse ("स्वेदागमः... व्यायामलक्षणम्॥") missing in en draft. |
| 29 | `CS.SU.7.35` | `data/samhita/charaka/sutrasthana/chapter-07.json` | SARIT appends parenthesized variant lines ("अतिव्यवायभाराध्व...") missing in en draft. |
