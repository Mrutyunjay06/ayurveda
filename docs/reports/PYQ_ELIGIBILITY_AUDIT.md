# PYQ Eligibility Audit (Read-Only, `v3.50.13`)

- **Branch / Base:** `feat/pyq-eligibility-and-candidate-engine` from `origin/main` @ `d354926` (`v3.50.13`)
- **Mode:** Strictly read-only — `0` edits to `data/samhita/`, `data/qbank/*/*.json` shards, `data/qbank/manifest.json`, `data/qbank/heat-map.json`, or `scripts/pyq-verse-link-overrides.json`
- **Schema contract:** Reuses `pyq_occurrences` (`0` duplicate `occurrences` keys); `0` `"verified"` items across all `139` shards

---

## 1. Corpus & Q-Bank Baseline Snapshot

| Metric | Count | Notes |
| :--- | ---: | :--- |
| Q-Bank shards | `139` | `10` `aiapget`, `31` `bhu-ret`, `94` `state-psc`, `2` `ugc-net`, `2` `upsc` |
| Total questions (unique IDs) | **`13,579`** | Post-PR #118 safe dedup (`14,991` -> `13,579`, `1,412` duplicates merged with `pyq_occurrences` preserved) |
| `"verified"` items | **`0`** | `verification_status`: `13,560` `ai_assisted`, `19` `draft` (`human` placeholder) |
| `status` breakdown | `12,452` `draft` · `129` `disputed` · `998` `retired` | Disputed & retired excluded by default in exam engine / mock builder |
| Existing linked questions | **`1,274`** (`9.38%` of raw `13,579`) | **`1,283`** total `shloka_links` (`613` `high`, `670` `medium`) |
| `shloka_links` by method | `lexical_distinctive`: `466`, `unique_cooccurrence`: `385`, `curated_override`: `192`, `quoted_text`: `125`, `curated_rule`: `90`, `manual_existing`: `25` | `0` `KS.*` links; `6` `AH.KS.*` links |
| `scripts/pyq-verse-link-overrides.json` | `deny`: `462` · `force`: `189` | **`0` orphaned `deny` IDs, `0` orphaned `force` IDs** after PR #118 dedup |

---

## 2. Exclusive Eligibility Waterfall (`13,579` Total Questions)

Priority order prevents double-counting when a question carries both an excluded `status` and one or more `audit_flags`:

`retired` -> `disputed` -> `draft:key_conflict` -> `draft:image_missing` -> `draft:repeated_option` -> `draft:ocr_artifact` -> `draft:false_positive_ref_quarantined` -> `eligible:linked` / `eligible:unlinked`.

| Exam | Raw Total | Eligible Linked | Eligible Unlinked | `draft` FP-Ref Quarantined | `draft` `key_conflict` | `draft` `repeated_option` | `disputed` | `retired` | Eligible % Linked |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `aiapget` | `1,030` | `211` | `692` | `0` | `0` | `1` | `113` | `13` | **`23.4%`** (`211/903`) |
| `upsc` | `156` | `42` | `114` | `0` | `0` | `0` | `0` | `0` | **`26.9%`** (`42/156`) |
| `ugc-net` | `200` | `32` | `166` | `0` | `0` | `0` | `1` | `1` | `16.2%` (`32/198`) |
| `bhu-ret` | `1,980` | `144` | `1,801` | `14` | `0` | `1` | `0` | `20` | `7.4%` (`144/1,945`) |
| `state-psc` | `10,213` | `780` | `8,448` | `0` | `2` | `4` | `15` | `964` | `8.5%` (`780/9,228`) |
| **Total** | **`13,579`** | **`1,209`** | **`11,221`** | **`14`** | **`2`** | **`6`** | **`129`** | **`998`** | **`9.7%`** (`1,209/12,430`) |

> **Key check on `draft:image_missing` & `draft:ocr_artifact`:** All `21` `image_missing` rows live inside `retired` (`20` `state-psc`) or `disputed` (`1` `aiapget` `Q.AIAPGET.2018.18`), so `0` additional `draft` rows fall into `draft:image_missing`. All `3` `ocr_artifact` rows overlap `repeated_option` (`Q.AIAPGET.2018.22`, `Q.KERALAPSC.AP.RACHANA.2024.NCA.61`, `Q.OPSC.LECT.2023.P1.31`), so they are counted under `draft:repeated_option` in the exclusive waterfall above.

*(Note: Defining "eligible" without quarantining the `14` `draft` `false_positive_ref` rows gives `12,444` = `1,223` linked + `11,221` unlinked; quarantining those `14` false-positive `DN.VA.1.175` rows produces the cleaner **`12,430` active eligible** denominator: **`1,209` linked + `11,221` unlinked**.)*

---

## 3. Non-Exclusive `audit_flags` & Linkage Leakage

### 3.1 `audit_flags` Totals Across All `139` Shards

| Flag | `aiapget` | `bhu-ret` | `state-psc` | `ugc-net` | `upsc` | Total | Triage Status |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :--- |
| `duplicate_candidate` | `0` | `14` | `10` | `0` | `0` | **`24`** | Quarantined unmerged (`2` *Trikatu* + `14` `DN.VA.1.175` + `8` `CS.SU.5.42`) |
| `false_positive_ref` | `0` | `14` | `8` | `0` | `0` | **`22`** | `14` `draft` (`DN.VA.1.175`) + `8` `retired` (`CS.SU.5.42`) — remove links only in human-approved PR |
| `image_missing` | `1` | `0` | `20` | `0` | `0` | **`21`** | `1` `disputed` (`AIAPGET 2018.18`) + `20` `retired` (`state-psc` placeholders) |
| `key_conflict` | `0` | `0` | `2` | `0` | `0` | **`2`** | `Q.MIZORAM.GRADE3.P1.2023.71` (`Ela`) vs `Q.OPSC.LECT.2023.P1.68` (`Marich`) |
| `ocr_artifact` | `1` | `0` | `2` | `0` | `0` | **`3`** | Overlaps `repeated_option` (`ata`, `month`×4, `% pala`) |
| `repeated_option` | `3` | `1` | `4` | `0` | `0` | **`8`** | `3/8` affect `correct_index`; `6` `draft`, `1` `disputed`, `1` `retired` |
| `subject_review` | `0` | `1` | `0` | `0` | `0` | **`1`** | `Q.BHU.RET.2021.KAYACHIKITSA.82` (cross-exam merge) |

### 3.2 Existing Links on Non-Eligible Questions (`65` rows)

| Bucket | Linked Questions | Example IDs & Refs |
| :--- | ---: | :--- |
| `disputed` (mostly `AIAPGET 2019` provisional key) | **`19`** | `Q.AIAPGET.2019.44925616584` (`SS.CI.1.24`), `Q.AIAPGET.2019.44925616604` (`CS.CI.10.65`) |
| `retired` (incl. `8` `CS.SU.5.42` FPs) | **`31`** | `Q.AIAPGET.2020.621` (`CS.CI.3.201`), `Q.BHU.RET.2020.RACHANASHARIR.47` (`SS.SA.9.12`), `Q.RPSC.LECT.*.2025.2` (`CS.SU.5.42`) |
| `draft` + `false_positive_ref` (`DN.VA.1.175`) | **`14`** | `Q.BHU.RET.2021.*.8` (`DN.VA.1.175` — modern statistics `"p-value stands for:"`) |
| `draft` + `repeated_option` / `ocr_artifact` | **`1`** | `Q.AIAPGET.2018.22` (`MN.NI.33.4` — option `"ata"` / dup `"Kapha"`) |

### 3.3 The `8` `draft` Blocking-Flag Rows (Keep Out of Automated Candidate Linking)

1. `Q.AIAPGET.2018.22` — `['ocr_artifact', 'repeated_option']`
2. `Q.BHU.RET.2020.KRIYASHARIR.87` — `['repeated_option']`
3. `Q.KERALAPSC.AP.RACHANA.2024.NCA.61` — `['ocr_artifact', 'repeated_option']`
4. `Q.KERALAPSC.AP.RACHANA.2025.1` — `['repeated_option']`
5. `Q.KERALAPSC.AP.SHALYA.2022.87` — `['repeated_option']`
6. `Q.MIZORAM.GRADE3.P1.2023.71` — `['duplicate_candidate', 'key_conflict']`
7. `Q.OPSC.LECT.2023.P1.31` — `['ocr_artifact', 'repeated_option']`
8. `Q.OPSC.LECT.2023.P1.68` — `['duplicate_candidate', 'key_conflict']`

---

## 4. `verification_status` by Exam

| Exam | `ai_assisted` | `draft` (`human` placeholder) | `verified` |
| :--- | ---: | ---: | ---: |
| `aiapget` | `1,020` | `10` | **`0`** |
| `bhu-ret` | `1,980` | `0` | **`0`** |
| `state-psc` | `10,210` | `3` | **`0`** |
| `ugc-net` | `200` | `0` | **`0`** |
| `upsc` | `150` | `6` | **`0`** |
| **Total** | **`13,560`** | **`19`** | **`0`** |

---

## 5. Summary Recommendation

- **Exclude** all `1,135` non-eligible rows (`129` `disputed`, `998` `retired`, `8` `draft` blocking-flag rows) + `14` `draft` `false_positive_ref` rows from **both** automated candidate generation and active-coverage denominators.
- **Target `11,221` active eligible unlinked rows** starting with the highest-value clinical/exam cohorts: **`AIAPGET` (`692`)** and **`UPSC MO` (`114`)** (see `docs/reports/PYQ_EXAM_COVERAGE.md`).
