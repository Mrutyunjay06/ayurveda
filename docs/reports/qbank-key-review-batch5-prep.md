# Q-Bank Key-Review Sidecar Summary — Batch 5 Prep (`v3.50.13`)

- **Base:** `origin/main` @ `e1bfbb2` (`v3.50.13`)
- **Mode:** Read-only side-by-side verification table (`0` edits to `data/qbank/*/*.json` shards, `0` edits to `data/samhita/`, nothing marked `disputed` or `verified`, `pyq_occurrences` untouched)
- **Source:** `docs/reports/qbank-key-review-v3.50.13.md` cross-checked against live shard JSONs (including PR #118 `audit_flags`)

---

## 1. *Trikatu* Answer-Key Conflict Pair (`2` records — side-by-side)

Prompt (identical on both rows): *"Which dravya is not included in Trikatu?"*  
Classical *Trikatu* = *Śuṇṭhī*, *Marica*, *Pippalī* (*Elā* is excluded).

| Field | `Q.MIZORAM.GRADE3.P1.2023.71` | `Q.OPSC.LECT.2023.P1.68` |
| :--- | :--- | :--- |
| **Shard** | `data/qbank/state-psc/mizoram-grade3-ayurveda-paper1-2023.json` | `data/qbank/state-psc/opsc-lecturer-ayurveda-2023-paper1.json` |
| **Exam / Year / Subject** | `STATE_PSC` (Mizoram) · `2023` · `dravyaguna` | `STATE_PSC` (Odisha) · `2023` · `dravyaguna` |
| **Status / Verification** | `draft` / `ai_assisted` (`origin: ai_assisted`) | `draft` / `ai_assisted` (`origin: ai_assisted`) |
| **Live `audit_flags`** | `["duplicate_candidate", "key_conflict"]` | `["duplicate_candidate", "key_conflict"]` |
| **Options (`0`–`3`)** | `0:` Ela · `1:` Shunthi · `2:` Marich · `3:` Pippali | `0:` Ela · `1:` Shunthi · `2:` Marich · `3:` Pippali |
| **Current `correct_index`** | **`0` (`Ela`)** | **`2` (`Marich`)** |
| **Official source ref** | MPSC Mizoram final key `14-11-2023`, corrigendum `21-12-2023` (`https://mpsc.mizoram.gov.in`) | OPSC paper `Lect.-inAyurveda-P_II.pdf` (Series A); final key `10-Jul-2024` notice PDF (`opsc.gov.in`) |
| **`shloka_refs` / `pyq_occurrences`** | `[]` / `1` | `[]` / `1` |
| **Prior logged note (Batch 3)** | `keep` (`correct_index=0`) — pending shard PR | `mark disputed` pending official OPSC PDF check — pending shard PR |
| **Manual check** | `[ ]` PDF verified · Decision: `_____________` | `[ ]` PDF verified · Decision: `_____________` |

---

## 2. Repeated-Option Rows (`8` records — side-by-side)

| # | `Q.ID` | Exam / Year / Subject | Shard | Live `status` | Live `audit_flags` | Current Key (`ci`) | Repeated Indices & Text | Hits Key? | `shloka_refs` | Likely Cause to Verify | Decision |
| :---: | :--- | :--- | :--- | :---: | :--- | :--- | :--- | :---: | :--- | :--- | :---: |
| 1 | `Q.AIAPGET.2018.18` | `aiapget` · `2018` · `samhita-siddhanta` | `data/qbank/aiapget/pyq-2018.json` | `disputed` | `["image_missing", "repeated_option"]` | `0` — `(formula image in source printout - not transcribed)` | `[0, 1, 2, 3]` (all 4 formula-image placeholders) | **YES** | `[]` | Un-transcribed BMI formula image options | `[ ]` |
| 2 | `Q.AIAPGET.2018.22` | `aiapget` · `2018` · `kriya-sharira` | `data/qbank/aiapget/pyq-2018.json` | `draft` | `["ocr_artifact", "repeated_option"]` | `0` — `ata` | `[1, 3]` (`Kapha`) | No | `["MN.NI.33.4"]` | OCR truncation (`ata` vs `Vata`) + duplicate `Kapha` | `[ ]` |
| 3 | `Q.AIAPGET.2020.194` | `aiapget` · `2020` · `samhita-siddhanta` | `data/qbank/aiapget/pyq-2020.json` | `retired` | `["repeated_option"]` | `0` — `Both A and R are true and R is the correct explanation of A` | `[0, 1]` (identical A/R option text) | **YES** | `[]` | Transcription typo (`0` vs `1` should differ on "NOT the correct explanation") — already `retired` | `[ ]` |
| 4 | `Q.BHU.RET.2020.KRIYASHARIR.87` | `bhu-ret` · `2020` · `kriya-sharira` | `data/qbank/bhu-ret/bhu-ret-2020-kriya-sharir.json` | `draft` | `["repeated_option"]` | `3` — `10-30 mg/dl` | `[1, 2]` (`2.5-3.5 mg/dl`) | No | `[]` | Check BHU RET 2020 PDF whether option `2` is a range typo | `[ ]` |
| 5 | `Q.KERALAPSC.AP.RACHANA.2024.NCA.61` | `state-psc` (Kerala) · `2024` · `rachana-sharira` | `data/qbank/state-psc/kerala-ap-rachana-2024-nca.json` | `draft` | `["ocr_artifact", "repeated_option"]` | `0` — `month` | `[0, 1, 2, 3]` (all 4 stripped to `month`) | **YES** | `[]` | OCR/extraction dropped ordinal numbers before `month` | `[ ]` |
| 6 | `Q.KERALAPSC.AP.RACHANA.2025.1` | `state-psc` (Kerala) · `2025` · `rachana-sharira` | `data/qbank/state-psc/kerala-ap-rachana-2025.json` | `draft` | `["repeated_option"]` | `3` — `all the above` | `[1, 2]` (`paraspara anugrahath`) | No | `[]` | Check Kerala 60/2025/OL PDF (expected third distinct term e.g. `paraspara anupraveshath` or upstream typo) | `[ ]` |
| 7 | `Q.KERALAPSC.AP.SHALYA.2022.87` | `state-psc` (Kerala) · `2022` · `shalya-tantra` | `data/qbank/state-psc/kerala-ap-shalya-2022.json` | `draft` | `["repeated_option"]` | `3` — `Thunnaseevani and Gobhanabandha` | `[0, 2]` (`Vellithaka and Gobhanabandha`) | No | `[]` | Check Kerala 10/2022/OL PDF (likely `Koshabandha` vs `Gobhanabandha` or upstream repeat) | `[ ]` |
| 8 | `Q.OPSC.LECT.2023.P1.31` | `state-psc` (Odisha) · `2023` · `shalakya-tantra` | `data/qbank/state-psc/opsc-lecturer-ayurveda-2023-paper1.json` | `draft` | `["ocr_artifact", "repeated_option"]` | `1` — `1 pala` | `[0, 2]` (`% pala`) | No | `[]` | OCR glyph corruption (`%` likely `½` / `¼` / `¾` fraction glyphs) | `[ ]` |

---

## 3. Triage Priority Summary (Read-Only)

- **Active `draft` + hits `correct_index` (`2` rows):** `Q.MIZORAM.GRADE3.P1.2023.71` / `Q.OPSC.LECT.2023.P1.68` (*Trikatu* conflict) and `Q.KERALAPSC.AP.RACHANA.2024.NCA.61` (`month` x4).
- **Already quarantined via `status` (`2` rows):** `Q.AIAPGET.2018.18` (`disputed`, `image_missing`), `Q.AIAPGET.2020.194` (`retired`).
- **Active `draft` + OCR/text repair candidates (`5` rows, key option unique):** `Q.AIAPGET.2018.22` (note existing `shloka_refs: ["MN.NI.33.4"]`), `Q.BHU.RET.2020.KRIYASHARIR.87`, `Q.KERALAPSC.AP.RACHANA.2025.1`, `Q.KERALAPSC.AP.SHALYA.2022.87`, `Q.OPSC.LECT.2023.P1.31`.
- **Mutations performed in this PR:** `0`.
