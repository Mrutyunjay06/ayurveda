# PYQ Batch 4 Human Triage Log (`v3.50.13`)

- **Branch:** `feat/pyq-batch4-overrides-triage` (from `origin/main` @ `546c8a0`)
- **Date:** 2026-12-30
- **Source Sheet:** Part 1 quarantine check (`Q.AIAPGET.2017.244::KS.SI.4.2-1`) + next `50` unique `AIAPGET` / `UPSC MO` items (`Q.AIAPGET.2017.257` – `Q.AIAPGET.2018.17` from `docs/reports/pyq-candidates-priority.json`, excluding all `57` Batch 3 questions)
- **Guardrails honored:**
  - Zero edits to `data/samhita/`
  - Zero edits to `data/qbank/*/*.json` shards (no automated relinking; no shard key/status edits)
  - Zero runtime app edits (`APP_VERSION` retained at `3.50.13`)
  - `0` `"verified"` items across corpus, commentary, translations, and Q-Bank
  - `pyq_occurrences` reused exclusively (`0` duplicate `occurrences` keys)
  - All `478` prior `deny` entries (legacy + Batch 3) and `203` prior `force` entries preserved intact

---

## 1. Summary Counts

| Category | Part 1 (Quarantine) | Part 2 (`50` AIAPGET) | Total |
| --- | ---: | ---: | ---: |
| Accepted (`force`) | 0 | 8 | **8** |
| Rejected (`deny` as `Q.ID::REF`) | 1 | 12\* | **13** |
| Deferred | 0 | 31 | **31** |

\*`Q.AIAPGET.2017.259` has both an accepted target (`KS.KA.6.38` -> `force`) and a rejected competing target (`KS.KA.6.8` -> `deny`), so `50 = 8 (force) + 11 (deny-only) + 31 (defer)`.

Overrides file (`scripts/pyq-verse-link-overrides.json`):
- `deny`: `478` -> **`491`** (`+13` `(qid, ref)` pairs; all `478` prior entries preserved)
- `force`: `203` -> **`211`** (`+8` `curated_override` entries, incl. `KS.KA.6.38`)

---

## 2. Accepted (`force`, 8 items)

All 8 target IDs were verified present in `data/samhita/` and all 8 question IDs were verified `status: "draft"` with no prior `shloka_refs` or override collisions.

| Sheet | `Q.ID` | Forced Ref | Confidence | Rationale |
| --- | --- | --- | --- | --- |
| 4.3 | `Q.AIAPGET.2017.259` | `KS.KA.6.38` | `high` | *durdharā nāma sā jñeyā sughorā jātahāriṇī* (competing `KS.KA.6.8` denied) |
| 4.10 | `Q.AIAPGET.2017.268` | `SS.SU.21.3` | `high` | *vātapittaśleṣmāṇa eva ... tristhūṇam āhureke* |
| 4.12 | `Q.AIAPGET.2017.270` | `AH.SU.12.13` | `high` | *āmāśayāśrayaṃ pittaṃ rañjakaṃ rasarañjanāt* (Vagbhata) |
| 4.17 | `Q.AIAPGET.2017.276` | `AN.VA.1.31` | `high` | *pippalī māgadhī kṛṣṇā ... upakulyā* synonym verse |
| 4.22 | `Q.AIAPGET.2017.281` | `RR.AD.9.24` | `high` | *yantraṃ vidyādharaṃ jñeyaṃ sthālīdvitayasampuṭāt* (RRS) |
| 4.25 | `Q.AIAPGET.2017.285` | `RR.AD.3.155` | `high` | *sadalaṃ pītavarṇaṃ ca bhaved gurjaramaṇḍale* -> Mriddarashringaka (RRS) |
| 4.26 | `Q.AIAPGET.2017.287` | `BP.PA.2.41` | `high` | *sthiratvaṃ pīḍite mudrā gandhavarṇarasodbhavaḥ* (avaleha siddhi) |
| 4.41 | `Q.AIAPGET.2018.7` | `CS.SU.30.44` | `high` | *auṣadha-svastha-nirdeśa-kalpanā-roga-yojanāḥ* chatushka enumeration |

---

## 3. Rejected (`deny` `(qid, ref)` pairs, 13 items)

All 13 pairs were added in `"Q.ID::REF"` format while preserving all `478` prior `deny` entries unchanged.

| Sheet | Deny Pair (`Q.ID::REF`) | Note |
| --- | --- | --- |
| Q1 | `Q.AIAPGET.2017.244::KS.SI.4.2-1` | Dry-run leak under `unique_cooccurrence` (verse is about *nasya*, not *plīhavṛddhi*); confirmed **removed** in post-Batch-4 dry-run |
| 4.3 | `Q.AIAPGET.2017.259::KS.KA.6.8` | Competing general intro verse denied; `KS.KA.6.38` forced |
| 4.4 | `Q.AIAPGET.2017.260::KS.CI.16.9` | Key-only hit on `yonibhrams` unrelated to *Asrigdara* complications |
| 4.9 | `Q.AIAPGET.2017.267::SS.SU.46.530` | Key-only false match on `bhanumat` (*yo'numatam*) |
| 4.11 | `Q.AIAPGET.2017.269::BP.NI.2.54` | Key-only hit on `anusn` (*pippalī*, not *rakta*) |
| 4.13 | `Q.AIAPGET.2017.271::BH.CI.23.8` | False match on `sarvatman` (*na vātmanaḥ*) |
| 4.14 | `Q.AIAPGET.2017.272::AH.CI.1.144` | Generic `agni` match |
| 4.19 | `Q.AIAPGET.2017.278::CS.SU.5.42` | False lexical hit on English token `name` |
| 4.27 | `Q.AIAPGET.2017.288::RH.AV.17.1` | Rasashastra `kriyayog` false match for Patanjali Yoga Sutra |
| 4.33 | `Q.AIAPGET.2017.295::AH.NI.15.49` | False match on `vistabdhajirn` (verse describes *ūrustambha*) |
| 4.47 | `Q.AIAPGET.2018.13::CS.SU.5.42` | False lexical hit on English token `name` |
| 4.49 | `Q.AIAPGET.2018.15::AH.CI.6.50` | Truncated prompt (`________Rasa is I`) generic `lavan`/`rasa` hit |
| 4.50 | `Q.AIAPGET.2018.17::KS.SU.28.6-22` | Wrong sense (`vānaspatya` *sattva* vs botanical *vānaspatya*) |

---

## 4. Deferred Items (31 items — all Part 2)

| Sheet | `Q.ID` | Exam / Year | Subject | Top-1 Candidate / Note |
| --- | --- | --- | --- | --- |
| 4.1 | `Q.AIAPGET.2017.257` | `aiapget 2017` | `prasuti-tantra` | `AH.SU.29.67` (`lexical_similarity`, `12.15`, `['dust', 'varn']`) |
| 4.2 | `Q.AIAPGET.2017.258` | `aiapget 2017` | `rachana-sharira` | `CS.SU.19.4` (`lexical_similarity`, `18.71`, `['antarmukh', 'yonivyapad']`) |
| 4.5 | `Q.AIAPGET.2017.261` | `aiapget 2017` | `kaumarabhritya` | `CS.CI.26.92` (`lexical_similarity`, `9.07`, `['ksiras']`) |
| 4.6 | `Q.AIAPGET.2017.262` | `aiapget 2017` | `dravyaguna` | `CS.SU.25.38` (`lexical_similarity`, `14.77`, `['dravy', 'pathyat']`) |
| 4.7 | `Q.AIAPGET.2017.263` | `aiapget 2017` | `samhita-siddhanta` | `CS.SU.25.40` (`lexical_similarity`, `18.15`, `['ausadh', 'cikits']`) |
| 4.8 | `Q.AIAPGET.2017.265` | `aiapget 2017` | `kriya-sharira` | `CS.VI.8.84` (`lexical_similarity`, `18.36`, `['dasavidh', 'pariks']`) |
| 4.15 | `Q.AIAPGET.2017.274` | `aiapget 2017` | `dravyaguna` | `CS.VI.8.139` (`lexical_similarity`, `19.63`, `['mahamed', 'meda', 'satavar']`) |
| 4.16 | `Q.AIAPGET.2017.275` | `aiapget 2017` | `kriya-sharira` | `KS.SA.1.0-2` (`lexical_similarity`, `16.21`, `['dravyas', 'mahabhutas']`) |
| 4.18 | `Q.AIAPGET.2017.277` | `aiapget 2017` | `samhita-siddhanta` | _none (`no_candidate`)_ |
| 4.20 | `Q.AIAPGET.2017.279` | `aiapget 2017` | `dravyaguna` | `AH.CI.1.46` (`lexical_similarity`, `6.37`, `['guduc']`) |
| 4.21 | `Q.AIAPGET.2017.280` | `aiapget 2017` | `samhita-siddhanta` | _none (`no_candidate`)_ |
| 4.23 | `Q.AIAPGET.2017.283` | `aiapget 2017` | `samhita-siddhanta` | `SH.MA.6.51` (`lexical_similarity`, `9.07`, `['tandul']`) |
| 4.24 | `Q.AIAPGET.2017.284` | `aiapget 2017` | `agada-tantra` | _none (`no_candidate`)_ |
| 4.28 | `Q.AIAPGET.2017.289` | `aiapget 2017` | `panchakarma` | `BP.PA.5.231` (`lexical_similarity`, `10.01`, `['nasy', 'pratimars']`) |
| 4.29 | `Q.AIAPGET.2017.290` | `aiapget 2017` | `kayachikitsa` | _none (`no_candidate`)_ |
| 4.30 | `Q.AIAPGET.2017.291` | `aiapget 2017` | `samhita-siddhanta` | _none (`no_candidate`)_ |
| 4.31 | `Q.AIAPGET.2017.292` | `aiapget 2017` | `samhita-siddhanta` | _none (`no_candidate`)_ |
| 4.32 | `Q.AIAPGET.2017.293` | `aiapget 2017` | `kayachikitsa` | `CS.CI.3.229` (`lexical_similarity`, `6.49`, `['santarpanajany']`) |
| 4.34 | `Q.AIAPGET.2017.296` | `aiapget 2017` | `kriya-sharira` | `RR.AD.26.49` (`lexical_similarity`, `9.07`, `['halimak']`) |
| 4.35 | `Q.AIAPGET.2017.298` | `aiapget 2017` | `samhita-siddhanta` | `CS.CI.3.272` (`lexical_similarity`, `4.75`, `['vataj']`) |
| 4.36 | `Q.AIAPGET.2018.1` | `aiapget 2018` | `agada-tantra` | _none (`no_candidate`)_ |
| 4.37 | `Q.AIAPGET.2018.2` | `aiapget 2018` | `agada-tantra` | `CS.VI.8.27` (`lexical_similarity`, `13.06`, `['karm', 'sangyasthapan']`) |
| 4.38 | `Q.AIAPGET.2018.3` | `aiapget 2018` | `kriya-sharira` | `AH.CI.5.74` (`lexical_similarity`, `7.42`, `['dhat']`) |
| 4.39 | `Q.AIAPGET.2018.5` | `aiapget 2018` | `swasthavritta` | `AH.CI.3.120` (`lexical_similarity`, `7.5`, `['jala']`) |
| 4.40 | `Q.AIAPGET.2018.6` | `aiapget 2018` | `samhita-siddhanta` | `CS.CI.28.3` (`lexical_similarity`, `6.35`, `['visvamid']`; truncated prompt stem) |
| 4.42 | `Q.AIAPGET.2018.8` | `aiapget 2018` | `samhita-siddhanta` | **Exact candidate `CS.SU.16.27`** (`lexical_similarity`, `7.19`, `['svabhavoparam']`) — **deferred pending stem restoration** |
| 4.43 | `Q.AIAPGET.2018.9` | `aiapget 2018` | `samhita-siddhanta` | `CS.CI.28.216` (`lexical_similarity`, `7.47`, `['avaran']`) |
| 4.44 | `Q.AIAPGET.2018.10` | `aiapget 2018` | `samhita-siddhanta` | `CD.AD.37.15` (`lexical_similarity`, `6.35`, `['maksik']`; truncated prompt stem) |
| 4.45 | `Q.AIAPGET.2018.11` | `aiapget 2018` | `dravyaguna` | `RK.VA.4.28` (`lexical_similarity`, `7.47`, `['karpurad']`) |
| 4.46 | `Q.AIAPGET.2018.12` | `aiapget 2018` | `dravyaguna` | `AH.KS.4.7` (`lexical_similarity`, `6.35`, `['asvagandh']`) |
| 4.48 | `Q.AIAPGET.2018.14` | `aiapget 2018` | `shalya-tantra` | _none (`no_candidate`)_ |

---

## 5. `Track A` Real-Device QA Note (`v3.50.13`)

Recorded in `docs/reports/device-qa-v3.50.13.md`: owner-reported **Track A real-device QA (`v3.50.13`) PASSED** with zero runtime app code changes. Per-device hardware/OS fields and platform-specific checkboxes remain unmarked until individual device logs are recorded.

---

## 6. `python3 scripts/link-pyq-verses.py --dry-run` Before vs. After Delta

| Metric | Before (`546c8a0`) | After (Batch 4 overrides) | Delta |
| --- | ---: | ---: | ---: |
| `active_eligible` | `12,430` | `12,430` | `0` |
| `active_linked` | `1,257` (`10.1%`) | `1,263` (`10.2%`) | **`+6`** |
| `raw_total` | `13,579` | `13,579` | `0` |
| `raw_linked` | `1,266` (`9.3%`) | `1,272` (`9.4%`) | **`+6`** |
| `aiapget` active linked | `224/903` | `230/903` | **`+6`** |
| `bhu-ret` active linked | `153/1945` | `153/1945` | `0` |
| `state-psc` active linked | `802/9228` | `802/9228` | `0` |
| `ugc-net` active linked | `36/198` | `36/198` | `0` |
| `upsc` active linked | `42/156` | `42/156` | `0` |
| Method: `curated_override` | `206` | `214` | **`+8`** |
| Method: `lexical_distinctive` | `480` | `479` | **`-1`** |
| Method: `unique_cooccurrence` | `373` | `372` | **`-1`** |
| Method: `quoted_text` | `110` | `110` | `0` |
| Method: `curated_rule` | `82` | `82` | `0` |
| Method: `manual_existing` | `25` | `25` | `0` |
| `KS.*` linked Qs | `55` | `55` | `0` (`+2017.259`, `-2017.244`) |
| `AH.KS.*` linked Qs | `6` | `6` | `0` |

- **Added (`7`):** `Q.AIAPGET.2017.259` (`KS.KA.6.38`), `Q.AIAPGET.2017.268` (`SS.SU.21.3`), `Q.AIAPGET.2017.270` (`AH.SU.12.13`), `Q.AIAPGET.2017.276` (`AN.VA.1.31`), `Q.AIAPGET.2017.281` (`RR.AD.9.24`), `Q.AIAPGET.2017.285` (`RR.AD.3.155`), `Q.AIAPGET.2018.7` (`CS.SU.30.44`).
- **Removed (`1`):** `Q.AIAPGET.2017.244` (`KS.SI.4.2-1`, `unique_cooccurrence` -> **confirmed blocked / no longer leaks**).
- **Changed (`1` — promoted `lexical_distinctive` -> `curated_override`):** `Q.AIAPGET.2017.287` (`BP.PA.2.41`).
- **Remaining leaks across all `13` newly denied `(qid, ref)` pairs:** `0` (`Q.AIAPGET.2017.259` resolves strictly to forced `KS.KA.6.38`).
