# PYQ Batch 3 Human Triage Log (`v3.50.13`)

- **Branch:** `feat/pyq-batch3-overrides-triage` (from `origin/main` @ `07d8b12`)
- **Date:** 2026-12-30
- **Source Sheet:** 57 reviewed items (`7` `direct_*` hits from Part 1 + first `50` unique `AIAPGET` / `UPSC MO` items from Part 2 of `docs/reports/pyq-candidates-priority.json`) + Part 3 (*Trikatu* conflict reminder)
- **Guardrails honored:**
  - Zero edits to `data/samhita/`
  - Zero edits to `data/qbank/*/*.json` shards (no automated relinking; no key/status edits yet)
  - `APP_VERSION` retained at `3.50.13`
  - `0` `"verified"` items across corpus, commentary, translations, and Q-Bank
  - `pyq_occurrences` reused exclusively (`0` duplicate `occurrences` keys)
  - All `462` legacy bare `qid` entries in `scripts/pyq-verse-link-overrides.json` preserved untouched

---

## 1. Summary Counts

| Category | Part 1 (`7` direct) | Part 2 (`50` AIAPGET/UPSC) | Total |
| --- | ---: | ---: | ---: |
| Accepted (`force`) | 6 | 8 | **14** |
| Rejected (`deny` as `Q.ID::REF`) | 1 | 15 | **16** |
| Deferred | 0 | 27 | **27** |
| **Total reviewed** | **7** | **50** | **57** |

Overrides file (`scripts/pyq-verse-link-overrides.json`):
- `deny`: `462` -> **`478`** (`+16` `(qid, ref)` pairs; all `462` legacy bare `qid` entries preserved)
- `force`: `189` -> **`203`** (`+14` `curated_override` entries, including `3` `KS.*` verbatim quote matches)

---

## 2. Accepted (`force`, 14 items)

All 14 target IDs were verified present in `data/samhita/` and all 14 question IDs were verified `status: "draft"` with no prior `shloka_refs` or `force` collisions.

| Part | `Q.ID` | Forced Ref | Confidence | Rationale |
| --- | --- | --- | --- | --- |
| 1.1 | `Q.AIAPGET.2023.479548520` | `CS.NI.1.20` | `high` | Jvara samprapti sequence (`amashaya` -> `rasadhatu` -> `srotas` obstruction -> `agni` -> `ushma`) |
| 1.2 | `Q.AIAPGET.2023.479548526` | `MN.NI.35.20` | `high` | *hṛnnābhimadhye parivṛddhim eti* — Baddhaguda udara lakshana |
| 1.3 | `Q.AIAPGET.2023.479548548` | `KS.SU.18.0-36` | `high` | Verbatim Kashyapa quote (*paṅgumūkāśrutijaḍā yujyante cāśu karmabhiḥ*) |
| 1.4 | `Q.AIAPGET.2025.4037` | `BP.MA.6.13` | `high` | Verbatim quote (*anātmavantaḥ paśuvad bhuñjate ye'pramāṇataḥ* -> Ajirna) |
| 1.5 | `Q.AIAPGET.2025.4055` | `KS.KA.2.97` | `high` | Verbatim Kashyapa quote (*klībabandhyātivṛddhānāmapi vīryaprajāpradam*) |
| 1.7 | `Q.UPSC.2024.23` | `KS.SU.25.34` | `high` | Verbatim Kashyapa quote (*nābhyāṃ samantataḥ śothaḥ śvetākṣinakhavakratā* -> Panduroga) |
| 2.5 | `Q.AIAPGET.2017.207` | `CS.CI.24.148` | `high` | Anutarsha described in Charaka Madatyaya chikitsa |
| 2.19 | `Q.AIAPGET.2017.224` | `SS.UT.6.29` | `high` | Sirotpata defined in Sushruta Uttaratantra (Shuklagata roga context) |
| 2.25 | `Q.AIAPGET.2017.230` | `AS.SU.31.13` | `high` | Doshaghna mukhalepa thickness (`caturbhāga`/`tribhāga`/`ardhāṅgula`) |
| 2.26 | `Q.AIAPGET.2017.232` | `SS.SU.22.9` | `high` | *pakvāśayādasādhyastu pulākodakasannibhaḥ* discharge |
| 2.27 | `Q.AIAPGET.2017.233` | `BP.MA.50.9` | `high` | Asadhya bhagandara: tridoshottha and kshataja |
| 2.29 | `Q.AIAPGET.2017.236` | `SS.SU.16.10` | `high` | Vyayojima among the 15 karnabandha shapes |
| 2.31 | `Q.AIAPGET.2017.239` | `SS.UT.59.3` | `high` | Eight types of mutropaghata in Sushruta Uttaratantra |
| 2.43 | `Q.AIAPGET.2017.249` | `AH.UT.2.23` | `high` | Ksheeralasaka described in AH Uttaratantra Balaroga |

---

## 3. Rejected (`deny` `(qid, ref)` pairs, 16 items)

All 16 entries were added in `"Q.ID::REF"` format while preserving all `462` legacy bare `qid` entries unchanged.

| Part | Deny Pair (`Q.ID::REF`) | Candidate Pattern / Note |
| --- | --- | --- |
| 1.6 | `Q.AIAPGET.2025.4102::AH.UT.25.49` | Also present as a legacy bare `qid` deny entry (`Q.AIAPGET.2025.4102`); kept both intact |
| 2.1 | `Q.AIAPGET.2017.201::KS.SI.7.3` | Competing `KS.*` candidate rejected (Raktapitta asadhya question) |
| 2.6 | `Q.AIAPGET.2017.209::CS.SU.5.42` | False lexical hit on English token `name` |
| 2.8 | `Q.AIAPGET.2017.211::KS.SI.4.2-1` | Spurious `KS.SI.4.2-1` lexical match (`sneh`/`vyapad`) |
| 2.14 | `Q.AIAPGET.2017.218::KS.SI.4.2-1` | Spurious `KS.SI.4.2-1` lexical match (`tiksn`/`vyapad`) |
| 2.21 | `Q.AIAPGET.2017.226::KS.SI.4.2-1` | Spurious `KS.SI.4.2-1` lexical match (`karm`/`sirorog`) |
| 2.30 | `Q.AIAPGET.2017.235::BP.NI.4.153` | Low-score single-token match (`ksarakarm`) |
| 2.33 | `Q.AIAPGET.2017.237::AH.NI.4.16` | Low-score single-token match (`srot`) |
| 2.34 | `Q.AIAPGET.2017.240::RK.RA.7.11` | Low-score single-token match (`mutrakricchr`) |
| 2.35 | `Q.AIAPGET.2017.241::SY.AD.65.13` | Low-score single-token match (`sthiramul`) |
| 2.38 | `Q.AIAPGET.2017.244::KS.KH.25.3` | Generic `kasyap` token match (see dry-run note below on `KS.SI.4.2-1`) |
| 2.39 | `Q.AIAPGET.2017.245::KS.KA.6.80` | Generic `kasyap` token match (`garbh`, `kasyap`) |
| 2.42 | `Q.AIAPGET.2017.248::KS.KH.13.20` | Generic `kasyap` token match |
| 2.46 | `Q.AIAPGET.2017.252::KS.VI.2.9-1` | Generic `kasyap` token match (`karm`, `kasyap`) |
| 2.48 | `Q.AIAPGET.2017.254::KS.KH.13.20` | Generic `kasyap` token match |
| 2.49 | `Q.AIAPGET.2017.255::KS.KH.13.20` | Generic `kasyap` token match |

> **Follow-up observation from dry-run:** `Q.AIAPGET.2017.244` is now denied for `KS.KH.25.3`, but `scripts/link-pyq-verses.py --dry-run` still emits `KS.SI.4.2-1` via `unique_cooccurrence` (not auto-applied). Consider reviewing `Q.AIAPGET.2017.244::KS.SI.4.2-1` in Batch 4 before running any linker write pass.

---

## 4. Deferred Items (27 items — all Part 2)

| Part | `Q.ID` | Exam / Year | Subject | Top-1 Candidate (if any) |
| --- | --- | --- | --- | --- |
| 2.2 | `Q.AIAPGET.2017.204` | `aiapget 2017` | `samhita-siddhanta` | `BP.NI.2.191` (`lexical_similarity`, `9.07`, `['visarp']`) |
| 2.3 | `Q.AIAPGET.2017.205` | `aiapget 2017` | `kayachikitsa` | `HA.TR.11.64` (`lexical_similarity`, `9.07`, `['agasty']`) |
| 2.4 | `Q.AIAPGET.2017.206` | `aiapget 2017` | `panchakarma` | `SS.CI.15.3` (`lexical_similarity`, `6.35`, `['apakarsan']`) |
| 2.7 | `Q.AIAPGET.2017.210` | `aiapget 2017` | `samhita-siddhanta` | _none (`no_candidate`)_ |
| 2.9 | `Q.AIAPGET.2017.212` | `aiapget 2017` | `samhita-siddhanta` | `AS.SU.26.17` (`lexical_similarity`, `17.81`, `['ruksapurvak', 'snehapurvak']`) |
| 2.10 | `Q.AIAPGET.2017.214` | `aiapget 2017` | `panchakarma` | `SH.UT.4.12` (`lexical_similarity`, `18.36`, `['durvirecy', 'virecan']`) |
| 2.11 | `Q.AIAPGET.2017.215` | `aiapget 2017` | `dravyaguna` | `CS.KA.12.33` (`lexical_similarity`, `10.68`, `['sukhavirecan']`) |
| 2.12 | `Q.AIAPGET.2017.216` | `aiapget 2017` | `panchakarma` | `CS.SU.8.22` (`lexical_similarity`, `18.15`, `['abhukt', 'pranit']`) |
| 2.13 | `Q.AIAPGET.2017.217` | `aiapget 2017` | `panchakarma` | `AH.UT.16.54` (`lexical_similarity`, `16.78`, `['bast', 'sneh']`) |
| 2.15 | `Q.AIAPGET.2017.220` | `aiapget 2017` | `panchakarma` | `AH.UT.7.32` (`lexical_similarity`, `15.9`, `['bast', 'nasy']`) |
| 2.16 | `Q.AIAPGET.2017.221` | `aiapget 2017` | `roga-nidana` | `AH.CI.11.13` (`lexical_similarity`, `6.52`, `['patal']`) |
| 2.17 | `Q.AIAPGET.2017.222` | `aiapget 2017` | `kriya-sharira` | `AH.UT.16.28` (`lexical_similarity`, `8.73`, `['suskaksipak']`) |
| 2.18 | `Q.AIAPGET.2017.223` | `aiapget 2017` | `samhita-siddhanta` | `AH.CI.7.11` (`lexical_similarity`, `8.43`, `['rogas']`) |
| 2.20 | `Q.AIAPGET.2017.225` | `aiapget 2017` | `samhita-siddhanta` | _none (`no_candidate`)_ |
| 2.22 | `Q.AIAPGET.2017.227` | `aiapget 2017` | `samhita-siddhanta` | _none (`no_candidate`)_ |
| 2.23 | `Q.AIAPGET.2017.228` | `aiapget 2017` | `shalakya-tantra` | `SS.UT.1.34` (`lexical_similarity`, `10.68`, `['slesmavidagdh']`) |
| 2.24 | `Q.AIAPGET.2017.229` | `aiapget 2017` | `shalakya-tantra` | `SS.UT.15.20` (`lexical_similarity`, `6.35`, `['mandal']`) |
| 2.28 | `Q.AIAPGET.2017.234` | `aiapget 2017` | `samhita-siddhanta` | _none (`no_candidate`)_ |
| 2.32 | `Q.AIAPGET.2017.238` | `aiapget 2017` | `rachana-sharira` | `KK.PA.20.81` (`lexical_similarity`, `20.49`, `['marm', 'pranahar', 'sady']`) |
| 2.36 | `Q.AIAPGET.2017.242` | `aiapget 2017` | `samhita-siddhanta` | `AH.UT.3.23` (`lexical_similarity`, `11.18`, `['andh', 'putan']`) |
| 2.37 | `Q.AIAPGET.2017.243` | `aiapget 2017` | `kriya-sharira` | _none (`no_candidate`)_ |
| 2.40 | `Q.AIAPGET.2017.246` | `aiapget 2017` | `samhita-siddhanta` | _none (`no_candidate`)_ |
| 2.41 | `Q.AIAPGET.2017.247` | `aiapget 2017` | `samhita-siddhanta` | _none (`no_candidate`)_ |
| 2.44 | `Q.AIAPGET.2017.250` | `aiapget 2017` | `kaumarabhritya` | `AH.CI.9.117` (`lexical_similarity`, `10.27`, `['laksad']`) |
| 2.45 | `Q.AIAPGET.2017.251` | `aiapget 2017` | `prasuti-tantra` | `AH.CI.6.35` (`lexical_similarity`, `18.24`, `['sved', 'yoni']`) |
| 2.47 | `Q.AIAPGET.2017.253` | `aiapget 2017` | `prasuti-tantra` | `AH.NI.11.33` (`lexical_similarity`, `8.43`, `['artav']`) |
| 2.50 | `Q.AIAPGET.2017.256` | `aiapget 2017` | `shalya-tantra` | `AH.CI.18.31` (`lexical_similarity`, `13.76`, `['bhedan', 'gulm']`) |

---

## 5. *Trikatu* Key-Conflict Status (Shard Edits Deferred)

No edits were made to `data/qbank/*/*.json` shards in this PR. Pending shard-level follow-up:

| `Q.ID` | Shard | Current State | Decision Logged | Next Action |
| --- | --- | --- | --- | --- |
| `Q.MIZORAM.GRADE3.P1.2023.71` | `data/qbank/state-psc/mizoram-grade3-ayurveda-paper1-2023.json` | `status: "draft"`, `correct_index: 0` (`"Ela"`), `audit_flags: ["duplicate_candidate", "key_conflict"]` | **keep** (`correct_index=0`, `"Ela"` is not in *Trikatu*) | Confirm clearing `key_conflict` in a dedicated shard-fix PR once OPSC PDF is verified |
| `Q.OPSC.LECT.2023.P1.68` | `data/qbank/state-psc/opsc-lecturer-ayurveda-2023-paper1.json` | `status: "draft"`, `correct_index: 2` (`"Marich"`), `audit_flags: ["duplicate_candidate", "key_conflict"]` | **mark `disputed`** pending official OPSC final key PDF check | Do not alter shard until official PDF check is approved |

The `8` repeated-option rows in `docs/reports/qbank-key-review-v3.50.13.md` remain `_pending_` unchanged.

---

## 6. `python3 scripts/link-pyq-verses.py --dry-run` Before vs. After Delta

| Metric | Before (`07d8b12`) | After (Batch 3 overrides) | Delta |
| --- | ---: | ---: | ---: |
| `active_eligible` | `12,430` | `12,430` | `0` |
| `active_linked` | `1,246` (`10.0%`) | `1,257` (`10.1%`) | **`+11`** |
| `raw_total` | `13,579` | `13,579` | `0` |
| `raw_linked` | `1,255` (`9.2%`) | `1,266` (`9.3%`) | **`+11`** |
| `aiapget` active linked | `213/903` | `224/903` | **`+11`** |
| `bhu-ret` active linked | `153/1945` | `153/1945` | `0` |
| `state-psc` active linked | `802/9228` | `802/9228` | `0` |
| `ugc-net` active linked | `36/198` | `36/198` | `0` |
| `upsc` active linked | `42/156` | `42/156` | `0` |
| Method: `curated_override` | `192` | `206` | **`+14`** |
| Method: `quoted_text` | `113` | `110` | **`-3`** |
| Method: `lexical_distinctive` | `480` | `480` | `0` |
| Method: `unique_cooccurrence` | `373` | `373` | `0` |
| Method: `curated_rule` | `82` | `82` | `0` |
| Method: `manual_existing` | `25` | `25` | `0` |
| `KS.*` linked Qs | `55` | `55` | `0` (`3` promoted to `curated_override`) |
| `AH.KS.*` linked Qs | `6` | `6` | `0` |

- **Added in dry-run (`11`):** `Q.AIAPGET.2017.207` (`CS.CI.24.148`), `Q.AIAPGET.2017.224` (`SS.UT.6.29`), `Q.AIAPGET.2017.230` (`AS.SU.31.13`), `Q.AIAPGET.2017.232` (`SS.SU.22.9`), `Q.AIAPGET.2017.233` (`BP.MA.50.9`), `Q.AIAPGET.2017.236` (`SS.SU.16.10`), `Q.AIAPGET.2017.239` (`SS.UT.59.3`), `Q.AIAPGET.2017.249` (`AH.UT.2.23`), `Q.AIAPGET.2023.479548520` (`CS.NI.1.20`), `Q.AIAPGET.2023.479548526` (`MN.NI.35.20`), `Q.AIAPGET.2025.4037` (`BP.MA.6.13`).
- **Removed in dry-run (`0`):** none.
- **Changed in dry-run (`3` — upgraded from `quoted_text` to `curated_override`):** `Q.AIAPGET.2023.479548548` (`KS.SU.18.0-36`), `Q.AIAPGET.2025.4055` (`KS.KA.2.97`), `Q.UPSC.2024.23` (`KS.SU.25.34`).
