# Q-Bank Deduplication, Key-Integrity & Metadata Audit (Read-Only)

- **Branch / Base:** `docs/qbank-dedup-key-audit` from `origin/main` @ `eed1d39571324058ae40218b2a39c82912fc419a` (`v3.50.13`)
- **Mode:** Strictly read-only — zero mutations to `data/samhita/`, `data/qbank/`, `data/schema/`, `assets/`, `scripts/`, `sw.js`, or `tests/`.
- **APP_VERSION Parity:** `package.json` = `3.50.13`, `sw.js` = `3.50.13`, `assets/js/db.js` = `3.50.13`.
- **External Font Fix Status:** **Already merged on `main`** via PR #114 (`eed1d39`, `fix/hind-reader-v35013`, `v3.50.13`). `Hind` (400/600, `SIL OFL 1.1`, `assets/fonts/licenses/Hind-OFL.txt`) is embedded as a base64 WOFF2 data URI inside `assets/css/fonts.css` and set first in `--font-deva-serif` (`assets/css/tokens.css:33`) — zero external font network requests. Direct read-only Playwright check on `AH.SU.4.2` (light & dark, `1280×800` desktop & `390×844` mobile, reduced motion) confirmed `Hind:400` loaded, **`0` `U+25CC`**, `0` `\u00A0`, `0` `\u200C`, `0` `\u200D`, `0` `.skt-visarga`/`.skt-word-stem` splits, and `2` `.skt-danda` nodes. *(Note: `python3 tests/browser-e2e.py` fails pre-existing on `origin/main` line `348` because PR #111 `9d49bab` injects `10` display `\u2009` thin spaces into `AH.SU.4.2` while the assertion expects no `\u2009`; untouched on this read-only docs branch.)*

---

## 1. Corpus & Q-Bank Baseline Snapshot

| Exam | Shards | Questions | Linked (`shloka_refs`) | `draft` | `disputed` | `retired` | `verified` | `origin: ai_assisted` | `origin: human` | `pyq_kind: official` | `pyq_kind: null` |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `aiapget` | 10 | 1,030 | 232 | 904 | 113 | 13 | 0 | 1,020 | 10 | 1,020 | 10 |
| `bhu-ret` | 31 | 3,100 | 161 | 2,983 | 0 | 117 | 0 | 3,100 | 0 | 3,100 | 0 |
| `state-psc` | 94 | 10,505 | 808 | 9,235 | 15 | 1,255 | 0 | 10,502 | 3 | 10,500 | 5 |
| `ugc-net` | 2 | 200 | 32 | 198 | 1 | 1 | 0 | 200 | 0 | 200 | 0 |
| `upsc` | 2 | 156 | 42 | 156 | 0 | 0 | 0 | 150 | 6 | 150 | 6 |
| **Total** | **139** | **14,991** | **1,275** | **13,476** | **129** | **1,386** | **0** | **14,972** | **19** | **14,970** | **21** |

- **Unique question IDs:** `14,991 / 14,991` (`0` duplicate IDs).
- **`verification_status`:** `14,972` `ai_assisted`, `19` `draft`, **`0` `verified`**.
- **`pyq_occurrences` coverage:** `14,970 / 14,991` populated (`21` starter items omit it).
- **`grantha` values:** `grantha: null` = `12,952`, `grantha: "modern"` = `778`, canonical classical granthas = `1,261`.
- **Empty prompts / empty explanations:** `0` empty prompts, `0` empty explanations. However, **`14,970 / 14,991` (`99.9%`)** contain the boilerplate string `"explanation pending review"`.

---

## 2. Exact & Loose Duplicate Clusters

Normalisation used (read-only): `prompt_norm` = Unicode NFC + lowercase + collapsed whitespace; `opts_set` = unordered set of normalised 4 options; `prompt_loose` = `prompt_norm` with leading numbering and punctuation stripped.

### 2.1 Overview by Matching Rule

| Rule | Clusters | Rows in Clusters | Removable Extra Rows | BHU-RET-only Clusters (Extra) | State-PSC-only Clusters (Extra) | AIAPGET-only Clusters | Cross-Exam Clusters (Extra) | Conflicting `ans_text` | Mixed `status` |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Exact `(prompt_norm, opts_set)` | **188** | **1,637** | **1,449** | **128** (1,132) | **58** (315) | 0 | **2** (2) | **5** (1 non-image) | 0 |
| Exact `(prompt_norm, ordered opts)` | 188 | 1,637 | 1,449 | 128 (1,132) | 58 (315) | 0 | 2 (2) | 5 (1 non-image) | 0 |
| Loose `(prompt_loose, opts_set)` | 196 | 1,654 | 1,458 | 131 (1,135) | 63 (321) | 0 | 2 (2) | 6 | 0 |
| Exact `prompt_norm` only | 214 | 1,704 | 1,490 | 138 (1,142) | 71 (343) | 1 | 4 (4) | 20 | 0 |

### 2.2 Separation: BHU-RET Per-Subject Repeats vs. State-PSC vs. Cross-Exam (Exact `prompt_norm, opts_set`)

#### A. BHU-RET-Only Repeats — `128` clusters (`1,260` rows, `1,132` removable extra rows)
- **Shared Section A (`research-methodology`):** `118` clusters across subject papers (`120` total BHU clusters are `draft`, `8` are `retired`):
  - `2021` size `14`: `39` clusters
  - `2021` size `2`: `39` clusters
  - `2020` size `15`: `38` clusters
  - `2020–2021` size `17`: `1` cluster
  - `2020–2021` size `29`: `1` cluster
- **Genuine 2020 ↔ 2021 Clinical Repeats (size `2`, `draft`):** `10` clusters (`7` `shalya-tantra`, `3` `panchakarma`). Example:
  - `Q.BHU.RET.2020.PANCHAKARMA.43` ↔ `Q.BHU.RET.2021.PANCHAKARMA.79` (`"Number of vegas in madhyama shuddhi of Vamana karma:"`, both linked to `SH.UT.3.16`).
  - `Q.BHU.RET.2020.SHALYATANTRA.56` ↔ `Q.BHU.RET.2021.SHALYATANTRA.51` (`"Which bandh (bandage) is applied in Gudbhransh?"`).
- **Plus `3` loose-only 2020 ↔ 2021 Panchakarma pairs** differing only in quotes/punctuation (e.g., `Q.BHU.RET.2020.PANCHAKARMA.55` ↔ `2021.63`, `2020.57` ↔ `2021.71`, `2020.58` ↔ `2021.72`).

#### B. State-PSC-Only Repeats — `58` clusters (`373` rows, `315` removable extra rows)
- **Image/figure placeholder collisions (`retired`):** `4` clusters (`20` rows, `16` extra rows) — not true duplicates; distinct missing-image questions sharing placeholder text.
- **RPSC Lecturer shared Rajasthan GK section (`retired`):** `53` clusters (`351` rows, `298` extra rows):
  - `2025` size `8` papers: `40` clusters (e.g., `Q.RPSC.LECT.*.2025.1`–`40`)
  - `2021` size `2` papers: `8` clusters
  - `2021` size `3` papers: `5` clusters
- **Genuine Cross-State Duplicate (`draft`, `KEY CONFLICT`):** `1` cluster (`2` rows, `1` extra row):
  - `Q.MIZORAM.GRADE3.P1.2023.71` ↔ `Q.OPSC.LECT.2023.P1.68` (`"Which dravya is not included in Trikatu?"`).

#### C. Cross-Exam Duplicates
- **Exact `(prompt_norm, opts_set)` — `2` clusters (`4` rows, `2` extra rows, both `draft`, keys agree):**
  1. `Q.BHU.RET.2020.RACHANASHARIR.86` ↔ `Q.APPSC.LECTURERRACHANA.2023.52` — `"Trapezius is not attached to:"` (both key = `first rib`, `rachana-sharira`).
  2. `Q.BHU.RET.2021.KAYACHIKITSA.82` ↔ `Q.MIZORAM.GRADE3.P2.2023.39` — `"What is cause of acromegaly?"` (both key = `ghrh excess`; **subject mismatch:** `kayachikitsa` vs. `samhita-siddhanta`).
- **Prompt-only cross-exam (`opts_set` differs slightly, keys conceptually agree) — `2` additional clusters:**
  1. `Q.AIAPGET.2017.225` (`samhita-siddhanta`, `ci=1`, `"presbyopia"`) ↔ `Q.BHU.RET.2020.SHALAKYATANTRA.83` (`shalakya-tantra`, `ci=0`, `"presbiopia"`) — `"Which of the following is not a refractive error?"`.
  2. `Q.BHU.RET.2021.RACHANASHARIR.93` (`ci=1`, `"spleen"`) ↔ `Q.KERALAPSC.LECTURER.RACHANA.2017.91` (`ci=3`, `"spleen"`) — `"Which of the following is not a retroperitoneal organ?"`.

### 2.3 Preservation Impact if Exact Clusters Were Merged

| Scope | Clusters | Source Rows | Unique `pyq_occurrences` Preserved | Clusters w/ `shloka_refs` | Unique `shloka_refs` Preserved | Mixed `status` | Conflicts (Non-Image) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| All exact `(prompt_norm, opts_set)` | 188 | 1,637 | 1,637 | 3 | 3 | 0 | 5 (1) |
| BHU-RET-only exact | 128 | 1,260 | 1,260 | 2 | 2 | 0 | 0 (0) |
| State-PSC-only exact | 58 | 373 | 373 | 1 | 1 | 0 | 5 (1) |
| Cross-exam exact | 2 | 4 | 4 | 0 | 0 | 0 | 0 (0) |

- Every single row inside the `188` exact clusters carries a distinct `pyq_occurrences` entry (`1,637 / 1,637`), so merging **must** union `pyq_occurrences[]` and `shloka_refs[]` (`0` data loss).
- **Important false-positive `shloka_refs` spotted inside duplicate clusters (do NOT propagate without review):**
  1. `Q.BHU.RET.2021.*.8` (`"p-value stands for:"`, modern statistics, `14` rows) is erroneously linked to **`DN.VA.1.175`** (Dhanvantari Nighantu).
  2. `Q.RPSC.LECT.*.2025.2` (`"What is the name of 'Kheecha' and 'Gudrab' of seven cereals made for (Surya Puja)..."`, `retired` Rajasthan GK, `8` rows) is erroneously linked to **`CS.SU.5.42`** (Charaka Samhita).
  - Genuine link preserved: `Q.BHU.RET.2020.PANCHAKARMA.43` / `2021.79` → `SH.UT.3.16`.

---

## 3. Key Integrity & Option Defects

### 3.1 Repeated-Option Questions — `8` rows (`3` affect `correct_index`)

| Question ID | Exam / Subject | `ci` | Hits Correct? | Options |
| --- | --- | ---: | :---: | --- |
| `Q.AIAPGET.2018.18` | `aiapget` / `samhita-siddhanta` | 0 | Yes | All 4 identical: `"(formula image in source printout - not transcribed)"` |
| `Q.AIAPGET.2018.22` | `aiapget` / `kriya-sharira` | 0 | No | `['ata', 'Kapha', 'Pitta', 'Kapha']` (OCR/transcription dup) |
| `Q.AIAPGET.2020.194` | `aiapget` / `samhita-siddhanta` | 0 | Yes | Option 0 & Option 1 identical A/R statement |
| `Q.BHU.RET.2020.KRIYASHARIR.87` | `bhu-ret` / `kriya-sharira` | 3 | No | `['1.5-2.5 mg/dl', '2.5-3.5 mg/dl', '2.5-3.5 mg/dl', '10-30 mg/dl']` |
| `Q.KERALAPSC.AP.RACHANA.2024.NCA.61` | `state-psc` / `rachana-sharira` | 0 | Yes | `['month', 'month', 'month', 'month']` (truncated OCR/source) |
| `Q.KERALAPSC.AP.RACHANA.2025.1` | `state-psc` / `rachana-sharira` | 3 | No | `['paraspara upakaraath', 'paraspara anugrahath', 'paraspara anugrahath', 'all the above']` |
| `Q.KERALAPSC.AP.SHALYA.2022.87` | `state-psc` / `shalya-tantra` | 3 | No | Pairs duplicated (0=2, 1=3) |
| `Q.OPSC.LECT.2023.P1.31` | `state-psc` / `shalakya-tantra` | 1 | No | `['% pala', '1 pala', '% pala', '2 pala']` (OCR `½` → `%`) |

### 3.2 Conflicting Answer-Key Pairs
- **Exact `(prompt_norm, opts_set)` — `5` clusters (`4` image/figure placeholders + `1` REAL key conflict):**
  - **Real conflict (`draft`):** `"Which dravya is not included in Trikatu?"` with identical options `["Ela", "Shunthi", "Marich", "Pippali"]`:
    - `Q.MIZORAM.GRADE3.P1.2023.71` (`2023`, `draft`, `dravyaguna`): `correct_index = 0` (`"Ela"`) — **matches classical Trikatu (Pippali, Maricha, Shunthi)**; cites MPSC final key `14-11-2023` + corrigendum `21-12-2023`.
    - `Q.OPSC.LECT.2023.P1.68` (`2023`, `draft`, `dravyaguna`): `correct_index = 2` (`"Marich"`) — **conflicts with classical Trikatu**; cites OPSC final key notice (needs human print/PDF re-check before flagging `disputed`).
  - **4 image/figure placeholders (`retired`):** `APPSC 2023` (`11` rows), `DSSSB 2022` (`4` rows & `3` rows), `Mizoram Grade-III P3 2023` (`2` rows) — distinct questions sharing placeholder prompts, **not** true key conflicts.
- **Prompt-only (different `options`) — `15` additional clusters:**
  - `12` are generic stems (`"Which statement is true?"`, `"Match List I with List II"`, `"Which of the following statement is correct?"`, etc.) or image placeholders.
  - `3` are OCR/spelling variants with matching conceptual answers: `Q.BHU.RET.2020.PANCHAKARMA.42` (`ajirana`) ↔ `2021.78` (`ajirna`); `Q.BHU.RET.2020.PANCHAKARMA.61` (`snehajeeryamana lakshana`) ↔ `2021.75` (`jeeryamana lakshana`); `Q.BHU.RET.2020.SHALYATANTRA.60` (`cl. tetani`) ↔ `2021.55` (`c1. tetani`).

---

## 4. Subject Filing & Metadata Coverage

- **`topic` field:** `0 / 14,991` populated (`100%` absent).
- **`difficulty` field:** `0 / 14,991` populated (`100%` absent).
- **Shard-slug vs. `question.subject` checks:**
  - **BHU-RET (`31` shards / `3,100` rows):** `0` wrong specialist assignments; the `1,240` non-matching rows are all correctly labelled `research-methodology` (shared Section A across subject papers).
  - **State-PSC (`94` shards):** `430` rows in `12` RPSC Lecturer specialist shards (`2021` & `2025`) carry `subject: "modern-psm-research"` — these are the `retired` Rajasthan GK section (`30`–`40` Qs per paper), correctly separated from the specialist Ayurveda subject.
- **Real misfiled-subject signals (`samhita-siddhanta` acting as default fallback bucket):**
  - `19` `draft` rows filed under `samhita-siddhanta` contain explicit modern clinical/anatomy keywords (e.g., `Q.AIAPGET.2017.225` refractive error → `shalakya-tantra`, `Q.AIAPGET.2018.88` myopia → `shalakya-tantra`, `Q.AIAPGET.2022.6` vitamin/Ca → `kriya-sharira`, `Q.AIAPGET.2023.479548519` metaplasia → `roga-nidana`, `Q.MIZORAM.GRADE3.P2.2023.39` acromegaly → `kayachikitsa`, `Q.KERALAPSC.NURSE.2016.37` cervical vertebra → `rachana-sharira`).
- **Existing `subject` taxonomy fragmentation (`21` values):**
  - Minor duplicate/overlapping tags exist: `swasthavritta` (`585`) vs. `swasthavritta-clinical` (`6`); `samhita-siddhanta` (`2,792`) vs. `siddhanta-darshan` (`60`) vs. `brihat-trayi-core` (`5`); `roga-nidana` (`248`) vs. `vikriti-vigyan` (`120`).

---

## 5. `data/schema/qbank.schema.json` Compatibility Check

`data/schema/qbank.schema.json:45` sets **`"additionalProperties": false`** on `questions.items`:

| Proposed Field | Current Schema Status | Compatibility & Recommendation |
| --- | --- | --- |
| `occurrences` | **Rejected** (`additionalProperties: false`) | **Do NOT add a second key.** `pyq_occurrences` already exists (`qbank.schema.json:107-122`) and is populated on `14,970 / 14,991` rows. Widen `pyq_occurrences.items.properties.year` (or keep non-PYQ starter items omitting it) if needed rather than duplicating `occurrences`. |
| `audit_flags` | **Rejected** (`additionalProperties: false`) | Safe to add later as an optional array (e.g., `items: { type: "string", enum: ["repeated_option", "key_conflict", "false_positive_ref", "ocr_artifact", "subject_review", "image_missing"] }`), keeping existing records valid without migration. |
| `chapter_ref` | **Rejected** (`additionalProperties: false`) | Safe to add as optional `["string", "null"]` if a single key is desired, though note `grantha`, `sthana`, and `adhyaya` (`lines 53-58`) already encode it structurally — prefer deriving `chapter_ref` in code to avoid dual-source drift. |
| `topic` / `difficulty` | **Rejected** (`additionalProperties: false`) | Currently `0 / 14,991` populated. Add as optional properties only when an approved taxonomy / calibration rubric is ready. |

---

## 6. Recommended Next Steps (Human-Approved PRs Only)
1. **Key-conflict manual review:** Verify `Q.OPSC.LECT.2023.P1.68` against the official OPSC 2023 PDF/key notice and compare with `Q.MIZORAM.GRADE3.P1.2023.71` (`Ela` vs. `Marich`).
2. **False-positive `shloka_refs` cleanup:** Manually review `Q.BHU.RET.2021.*.8` (`DN.VA.1.175` on `"p-value stands for:"`) and `Q.RPSC.LECT.*.2025.2` (`CS.SU.5.42` on `"Kheecha/Gudrab"`).
3. **Deduplication strategy (separate approved PR):** Keep all `1,637` `pyq_occurrences` intact if consolidating `118` BHU-RET Section A clusters (`1,122` extra rows) and `53` retired RPSC GK clusters (`298` extra rows); keep `4` image-placeholder clusters unmerged.
4. **Schema evolution (additive, backward-compatible):** Add optional `audit_flags` (reusing `pyq_occurrences` instead of adding `occurrences`) before flagging the `8` repeated-option rows and `19+` `samhita-siddhanta` fallback rows for human triage.
