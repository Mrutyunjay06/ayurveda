# Topic Taxonomy Decision Note — `brihat-trayi-core` (`v3.50.13`)

- **Base:** `origin/main` @ `e1bfbb2` (`v3.50.13`)
- **Mode:** Proposal only (`0` edits to `data/schema/topic-taxonomy.json`, `0` edits to `data/qbank/*/*.json`, `0` bulk-tagging)
- **Context:** `docs/reports/qbank-axis-coverage-v3.50.13.md` flagged `brihat-trayi-core` (`5` items, `5/5` linked) as the **only** `subject` tag across `21` live Q-Bank subjects that is absent from the `20` families in `data/schema/topic-taxonomy.json`.

---

## 1. The `5` Starter Items (`data/qbank/state-psc/brihat-trayi-core.json`)

Shard header note: *"Starter State PSC shard (UPPSC/MPSC/RPSC tags). Includes 2 items tagged verification_status='ai_assisted' so students can test excluding AI-assisted questions in drills."*  
All `5` rows are `status: "draft"`, `year: null`, `source_ref: null`, `topic: null`, `shloka_refs` populated (`100%` linked via `manual_existing`).

| `Q.ID` | `exam_tracks` | `state_psc_tag` | `grantha` / `sthana` / `adhyaya` | `shloka_refs` | `verification_status` / `origin` | `question_type` | Proposed Future `topic` (if tagged) |
| :--- | :--- | :---: | :--- | :--- | :--- | :---: | :--- |
| `Q.STATEPSC.CS.SU.2.001` | `STATE_PSC`, `AIAPGET` | `UPPSC` | `charaka` / `sutrasthana` / `2` | `CS.SU.2.1` | `draft` / `human` | `direct_ref` | `samhita-structure` (under `samhita-siddhanta`) |
| `Q.STATEPSC.SS.SU.1.001` | `STATE_PSC` | `MPSC` | `sushruta` / `sutrasthana` / `1` | `SS.SU.1.1` | `draft` / `human` | `direct_ref` | `samhita-structure` (under `samhita-siddhanta`) |
| `Q.STATEPSC.CS.SU.1.001` | `STATE_PSC`, `UPSC` | `RPSC` | `charaka` / `sutrasthana` / `1` | `CS.SU.1.42` | `draft` / `human` | `pyq` | `maulika-siddhanta` (under `samhita-siddhanta`) |
| `Q.STATEPSC.AH.SU.1.001` | `STATE_PSC`, `AIAPGET` | `GPSC` | `ashtanga-hridaya` / `sutrasthana` / `1` | `AH.SU.1.15` | `ai_assisted` / `ai_assisted` | `direct_ref` | `maulika-siddhanta` (or `rasa-guna-virya-vipaka` if grouped under `dravyaguna`) |
| `Q.STATEPSC.SS.SU.1.002` | `STATE_PSC`, `UPSC` | `UPPSC` | `sushruta` / `sutrasthana` / `1` | `SS.SU.1.14` | `ai_assisted` / `ai_assisted` | `direct_ref` | `maulika-siddhanta` (under `samhita-siddhanta`) |

Notes preserved from `tika_note`:
- `Q.STATEPSC.CS.SU.2.001`: verify exact UPPSC paper reference.
- `Q.STATEPSC.AH.SU.1.001`: tagged `ai_assisted` for filter testing; confirm `'te ca'` vs `'te tu'` reading in NSP 1939.
- `Q.STATEPSC.SS.SU.1.002`: tagged `ai_assisted` for drill-filter verification.

---

## 2. How `data/schema/topic-taxonomy.json` Already Handles Aliases

Existing `families` (`20` keys) already include duplicate-list aliases for every other overlapping department tag:
- `siddhanta-darshan` (`60` Qs) mirrors `samhita-siddhanta` (`2,791` Qs)
- `vikriti-vigyan` (`120` Qs) mirrors `roga-nidana` (`248` Qs)
- `swasthavritta-clinical` (`6` Qs) mirrors `swasthavritta` (`585` Qs)
- `research-methodology` (`131` Qs) mirrors `modern-psm-research` (`494` Qs)

---

## 3. Options Comparison

| Option | Change Needed (in a Future PR) | Pros | Cons |
| :--- | :--- | :--- | :--- |
| **A. Add `brihat-trayi-core` as a family alias mirroring `samhita-siddhanta` (Recommended)** | Add 1 key (`"brihat-trayi-core"`) to `data/schema/topic-taxonomy.json` (same 11 tags as `samhita-siddhanta`) and optionally note it as a legacy starter alias | `0` shard edits; `21/21` live subjects covered; matches existing alias convention (`swasthavritta-clinical`, `siddhanta-darshan`, etc.); preserves the filter-demo shard unchanged | Carries one extra alias key for `5` starter rows |
| **B. Re-tag the `5` rows' `subject` to `samhita-siddhanta` (and/or `dravyaguna`)** | Edit `data/qbank/state-psc/brihat-trayi-core.json` (+ refresh manifest/heat-map if needed) | Eliminates `brihat-trayi-core` as a subject tag cleanly | Touches live Q-Bank shard metadata and diverges from filename `brihat-trayi-core.json`; `Q.STATEPSC.AH.SU.1.001` could plausibly be `samhita-siddhanta` or `dravyaguna` |
| **C. Leave unmapped (current state)** | None | Zero changes | `qbank-axis-coverage` continues reporting `brihat-trayi-core` as `In Taxonomy?: No` (`20/21` coverage) |

## 4. Recommendation

Adopt **Option A** in a dedicated future schema-docs PR (adding `"brihat-trayi-core"` to `data/schema/topic-taxonomy.json` with the same `samhita-siddhanta` topic list, and documenting it as a legacy starter-shard alias). Defer any `subject` or `topic` writes on `data/qbank/state-psc/brihat-trayi-core.json` until human citation verification of those `5` starter items is scheduled.
