# Q-Bank Dry-Run Deduplication & `audit_flags` Plan (`v3.50.13`)

- **Mode:** **DRY-RUN ONLY** (`0` mutations to `data/samhita/` or `data/qbank/*/*.json` shards)
- **Generator:** `node scripts/qbank-dedup-dry-run.mjs --write-report docs/reports/qbank-dedup-dry-run-v3.50.13.md`
- **Schema strategy:** Uses additive optional `audit_flags` in `data/schema/qbank.schema.json` (`additionalProperties: false`) and **reuses `pyq_occurrences`** (no duplicate `occurrences` key).
- **Snapshot totals:** `139` shards / `14991` questions / `0` `"verified"`
- **Exact `(prompt_norm, opts_set)` clusters:** `188` clusters (`1637` rows, `1449` removable extra rows)
- **Preservation guarantee:** `1637 / 1637` unique `pyq_occurrences` preserved; `3` clusters carry `shloka_refs` (`3` unique refs, `2` false positives quarantined)
- **Answer-key conflicts:** `5` raw (`1` non-image — *Trikatu*)
- **Repeated-option rows:** `8` (`3` affect `correct_index`)

---

## 1. Dry-Run Cluster Breakdown (Exact `prompt_norm, opts_set`)

| Sub-bucket | Clusters | Rows | Extra Rows | Preserved `pyq_occurrences` | `shloka_refs` Hits | Conflicts | Action Policy |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :--- |
| `bhu-ret-clinical-repeat` | 10 | 20 | 10 | 20 | 1 | 0 | Merge candidate — union `pyq_occurrences[]` & keep `SH.UT.3.16` |
| `bhu-ret-section-a-research` | 118 | 1240 | 1122 | 1240 | 1 | 0 | Merge candidate — union `pyq_occurrences[]` (quarantine `DN.VA.1.175`) |
| `cross-exam-exact` | 2 | 4 | 2 | 4 | 0 | 0 | Merge candidate — union `pyq_occurrences[]` (review `subject` mismatch) |
| `state-psc-cross-state-exact` | 1 | 2 | 1 | 2 | 0 | 1 | QUARANTINE — `key_conflict` (*Trikatu*) pending official key review |
| `state-psc-image-placeholder` | 4 | 20 | 16 | 20 | 0 | 4 | DO NOT MERGE — tag `image_missing` (distinct missing-image Qs) |
| `state-psc-rpsc-gk-retired` | 53 | 351 | 298 | 351 | 1 | 0 | Merge candidate (`retired`) — union `pyq_occurrences[]` (quarantine `CS.SU.5.42`) |

---

## 2. Quarantined *Trikatu* Answer-Key Conflict (`2` rows)

Do **not** merge until the official OPSC 2023 final key PDF is checked manually (`docs/reports/qbank-key-review-v3.50.13.md`).

| Question ID | Shard | Year | Status | `correct_index` | Current Answer | Preserved `pyq_occurrences` | Proposed `audit_flags` |
| :--- | :--- | :---: | :---: | :---: | :--- | ---: | :--- |
| `Q.MIZORAM.GRADE3.P1.2023.71` | `data/qbank/state-psc/mizoram-grade3-ayurveda-paper1-2023.json` | 2023 | `draft` | `0` | Ela | 1 | `["duplicate_candidate", "key_conflict"]` |
| `Q.OPSC.LECT.2023.P1.68` | `data/qbank/state-psc/opsc-lecturer-ayurveda-2023-paper1.json` | 2023 | `draft` | `2` | Marich | 1 | `["duplicate_candidate", "key_conflict"]` |

---

## 3. Cross-Exam Exact Clusters & Clusters Carrying `shloka_refs`

| Canonical Lead ID (Dry-Run) | Sub-bucket | Size | Status | `shloka_refs` | Preserved `pyq_occurrences` | Subjects | Proposed `audit_flags` |
| :--- | :--- | ---: | :--- | :--- | ---: | :--- | :--- |
| `Q.MIZORAM.GRADE3.P1.2023.71` | `state-psc-cross-state-exact` | 2 | `draft` | `[]` | 2 | `dravyaguna` | `["duplicate_candidate","key_conflict"]` |
| `Q.APPSC.LECTURERRACHANA.2023.52` | `cross-exam-exact` | 2 | `draft` | `[]` | 2 | `rachana-sharira` | `["duplicate_candidate"]` |
| `Q.BHU.RET.2021.KAYACHIKITSA.82` | `cross-exam-exact` | 2 | `draft` | `[]` | 2 | `kayachikitsa, samhita-siddhanta` | `["duplicate_candidate","subject_review"]` |
| `Q.BHU.RET.2021.AGADTANTRA.8` | `bhu-ret-section-a-research` | 14 | `draft` | `DN.VA.1.175` (**FP**) | 14 | `research-methodology` | `["duplicate_candidate","false_positive_ref"]` |
| `Q.RPSC.LECT.AGAD.2025.2` | `state-psc-rpsc-gk-retired` | 8 | `retired` | `CS.SU.5.42` (**FP**) | 8 | `modern-psm-research` | `["duplicate_candidate","false_positive_ref"]` |
| `Q.BHU.RET.2020.PANCHAKARMA.43` | `bhu-ret-clinical-repeat` | 2 | `draft` | `SH.UT.3.16` | 2 | `panchakarma` | `["duplicate_candidate"]` |

False-positive `shloka_refs` detected inside duplicate clusters (do **not** propagate on merge):

- `DN.VA.1.175` — Modern statistics "p-value stands for:" linked to Dhanvantari Nighantu
- `CS.SU.5.42` — Rajasthan GK "Kheecha/Gudrab" (retired) linked to Charaka Samhita

---

## 4. Repeated-Option Triage Tags (`8` rows, `3/8` hit `correct_index`)

| Question ID | Shard | Status | `ci` | Hits Key? | Dup Indices | Proposed `audit_flags` |
| :--- | :--- | :---: | :---: | :---: | :--- | :--- |
| `Q.AIAPGET.2018.18` | `data/qbank/aiapget/pyq-2018.json` | `disputed` | `0` | **Yes** | `[0,1,2,3]` | `["image_missing","repeated_option"]` |
| `Q.AIAPGET.2018.22` | `data/qbank/aiapget/pyq-2018.json` | `draft` | `0` | No | `[1,3]` | `["ocr_artifact","repeated_option"]` |
| `Q.AIAPGET.2020.194` | `data/qbank/aiapget/pyq-2020.json` | `retired` | `0` | **Yes** | `[0,1]` | `["repeated_option"]` |
| `Q.BHU.RET.2020.KRIYASHARIR.87` | `data/qbank/bhu-ret/bhu-ret-2020-kriya-sharir.json` | `draft` | `3` | No | `[1,2]` | `["repeated_option"]` |
| `Q.KERALAPSC.AP.RACHANA.2024.NCA.61` | `data/qbank/state-psc/kerala-ap-rachana-2024-nca.json` | `draft` | `0` | **Yes** | `[0,1,2,3]` | `["ocr_artifact","repeated_option"]` |
| `Q.KERALAPSC.AP.RACHANA.2025.1` | `data/qbank/state-psc/kerala-ap-rachana-2025.json` | `draft` | `3` | No | `[1,2]` | `["repeated_option"]` |
| `Q.KERALAPSC.AP.SHALYA.2022.87` | `data/qbank/state-psc/kerala-ap-shalya-2022.json` | `draft` | `3` | No | `[0,2]` | `["repeated_option"]` |
| `Q.OPSC.LECT.2023.P1.31` | `data/qbank/state-psc/opsc-lecturer-ayurveda-2023-paper1.json` | `draft` | `1` | No | `[0,2]` | `["ocr_artifact","repeated_option"]` |

---

## 5. Non-Mutation Confirmation

- `data/samhita/` files edited: `0`
- `data/qbank/*/*.json` shards edited: `0`
- Automated PYQ relinking performed: `0`
- Items promoted to `"verified"`: `0`
- Duplicate `occurrences` key added: `0` (`pyq_occurrences` reused exclusively)
