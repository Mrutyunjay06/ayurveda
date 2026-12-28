# Stage 1 Audit — PYQ Linkage Audit

**Audit date:** 2026-12-28  
**Branch / Base commit:** `audit/stage-1-data-integrity` from `origin/main` @ `e01a1be` (`v3.50.1`)  
**Mode:** Strictly read-only (zero relinking, zero edits to `data/qbank/` or `data/samhita/`; `0` items promoted to `"verified"`).

---

## 1. Executive Summary

- **Q-Bank shards audited:** **`139`** (`0` missing, `0` unindexed).
- **Total questions:** **`14,991`** (`14,991` unique IDs, `0` duplicates).
- **Unique linked questions (`shloka_refs` non-empty):** **`1,275` (`8.5%`)**.
- **Unlinked questions:** **`13,716` (`91.5%`)**.
- **Total `shloka_links` entries:** **`1,284`** (`+9` extra link entries across **`7` multi-link questions**; **`3` cross-method overlaps**; **`+4` cross-chapter entries** yielding `sum(heat-map chapters[].linked_questions) = 1,279`).
- **Orphaned refs (pointing to missing chapters/shlokas):** **`0`** (`100%` of linked refs resolve on disk).
- **Non-strict-4-numeric refs:** **`23`** (`22` hyphenated range/sub-verse IDs + `1` alpha-suffix ID `AH.SU.25.42u`) — **all `23` exist on disk**.
- **Undated questions (`year` missing/null):** **`21`** (`10` AIAPGET, `5` State PSC, `6` UPSC).
- **Missing `exam_tracks`:** **`0`**.
- **Status breakdown:** `draft`: `13,476` | `disputed`: `129` | `retired`: `1,386` | `verified`: `0`.

---

## 2. Per-Exam Summary

| Exam | Shards | Total | Linked (%) | Unlinked | Links | Multi-Link | Multi-Method | Undated | Orphaned | Non-Strict Ref | Disputed | Retired |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `aiapget` | 10 | 1,030 | 232 (22.5%) | 798 | 240 | 6 | 2 | 10 | 0 | 4 | 113 | 13 |
| `bhu-ret` | 31 | 3,100 | 161 (5.2%) | 2,939 | 161 | 0 | 0 | 0 | 0 | 1 | 0 | 117 |
| `state-psc` | 94 | 10,505 | 808 (7.7%) | 9,697 | 809 | 1 | 1 | 5 | 0 | 17 | 15 | 1,255 |
| `ugc-net` | 2 | 200 | 32 (16.0%) | 168 | 32 | 0 | 0 | 0 | 0 | 1 | 1 | 1 |
| `upsc` | 2 | 156 | 42 (26.9%) | 114 | 42 | 0 | 0 | 6 | 0 | 0 | 0 | 0 |
| **Total** | **139** | **14,991** | **1,275 (8.5%)** | **13,716** | **1,284** | **7** | **3** | **21** | **0** | **23** | **129** | **1,386** |

---

## 3. Linkage Methods (`data/qbank/heat-map.json` = Disk)

| Method | `shloka_links` Count | Share |
| --- | ---: | ---: |
| `lexical_distinctive` | `467` | `36.4%` |
| `unique_cooccurrence` | `385` | `30.0%` |
| `curated_override` | `192` | `15.0%` |
| `quoted_text` | `125` | `9.7%` |
| `curated_rule` | `90` | `7.0%` |
| `manual_existing` | `25` | `1.9%` |
| **Total** | **`1,284`** | **`100.0%`** |

---

## 4. Multi-Link & Cross-Method Questions (`7` Total)

| Shard | Question ID | Linked Refs & Methods | Multi-Method | Cross-Chapter |
| --- | --- | --- | :---: | :---: |
| `qbank/aiapget/pyq-2020.json` | `Q.AIAPGET.2020.201` | `AH.NI.16.18` (`quoted_text`), `CS.CI.29.35` (`curated_override`) | Yes | Yes (`+1`) |
| `qbank/aiapget/pyq-2021.json` | `Q.AIAPGET.2021.763` | `MN.NI.2.32` (`curated_override`), `MN.NI.2.33` (`curated_override`) | No | No |
| `qbank/aiapget/pyq-2021.json` | `Q.AIAPGET.2021.795` | `CS.CI.13.129`, `CS.CI.13.130`, `CS.CI.13.131` (all `curated_override`) | No | No |
| `qbank/aiapget/pyq-2023.json` | `Q.AIAPGET.2023.479548521` | `CS.CI.16.10` (`quoted_text`), `CS.CI.16.11` (`quoted_text`) | No | No |
| `qbank/aiapget/samhita-siddhanta.json` | `Q.AIAPGET.CS.SU.1.005` | `BH.VI.5.7` (`quoted_text`), `CS.SU.1.2` (`manual_existing`), `SS.SU.1.2` (`manual_existing`) | Yes | Yes (`+2`) |
| `qbank/aiapget/samhita-siddhanta.json` | `Q.AIAPGET.AH.SU.1.003` | `AH.SU.1.14` (`manual_existing`), `AH.SU.1.15` (`manual_existing`) | No | No |
| `qbank/state-psc/kerala-pyq-2024.json` | `Q.KERALAPSC.2024.42` | `CD.AD.20.16` (`curated_override`), `CS.CI.9.31` (`quoted_text`) | Yes | Yes (`+1`) |

**Accounting check:**
- Extra `shloka_links` entries: `1 + 1 + 2 + 1 + 2 + 1 + 1 = +9` → `1,275 + 9 = 1,284`.
- Extra chapter appearances in `heat-map.json`: `1 + 2 + 1 = +4` → `1,275 + 4 = 1,279`.

---

## 5. Top 10 Chapters in `data/qbank/heat-map.json`

| Rank | Chapter (`grantha.sthana.adhyaya`) | Linked Questions (Unique per Chapter) |
| ---: | --- | ---: |
| 1 | `charaka.sutrasthana.4` | `28` |
| 2 | `charaka.vimanasthana.8` | `25` |
| 3 | `charaka.sutrasthana.1` | `20` |
| 4 | `dhanvantari-nighantu.nighantu.1` | `17` |
| 5 | `charaka.chikitsasthana.1` | `16` |
| 6 | `charaka.vimanasthana.5` | `16` |
| 7 | `charaka.sutrasthana.26` | `15` |
| 8 | `charaka.sutrasthana.25` | `14` |
| 9 | `sushruta.sharirasthana.6` | `13` |
| 10 | `sushruta.sutrasthana.15` | `13` |

---

## 6. Why `13,716` Questions Remain Unlinked (Precision-First Breakdown)

### Mutually exclusive breakdown (sums to `13,716`)

| Category | Count | Share of Unlinked | Explanation |
| --- | ---: | ---: | --- |
| `no_grantha_assigned` (`draft` status) | `12,069` | `88.0%` | Active draft items without an assigned classical source verse; kept unlinked rather than forcing low-confidence matches. |
| `disputed_or_retired` status | `1,465` | `10.7%` | Excluded by default in active drills/mocks (includes modern and classical items marked `disputed` or `retired`; note `1,465` of `1,515` disputed/retired items are unlinked). |
| `grantha == "modern"` (`draft` status) | `182` | `1.3%` | Modern medicine / PSM / research methodology / allied items with no classical Sanskrit verse locus (`766` unlinked `modern` items total when counting disputed/retired). |
| `grantha` assigned (non-modern, `draft`) | `0` | `0.0%` | Classical treatise assigned at metadata level without a high-confidence single-verse match. |
| **Total Unlinked** | **`13,716`** | **`100.0%`** | **No forced verse links.** |

*(By status across unlinked items: `draft`: `12,251`, `disputed`: `110`, `retired`: `1,355`.)*

### Q-Bank `grantha` Distribution (All `14,991` Questions)

| Grantha | Count |
| --- | ---: |
| `null` (unassigned) | `12,952` |
| `modern` | `778` |
| `charaka` | `407` |
| `sushruta` | `344` |
| `ashtanga-hridaya` | `179` |
| `ashtanga-sangraha` | `119` |
| `sharangadhara` | `51` |
| `madhava-nidana` | `32` |
| `rasa-ratna-samuccaya` | `28` |
| `bhavaprakasha` | `26` |
| `dhanvantari-nighantu` | `18` |
| `bhela` | `13` |
| `chakradatta` | `13` |
| `siddhayoga` | `9` |
| `raja-nighantu` | `7` |
| `kalyanakaraka` | `6` |
| `madanapala-nighantu` | `4` |
| `rasarnava` | `3` |
| `ayurvedasutram` | `1` |
| `rasa-hridaya-tantra` | `1` |
| `kashyapa` | **`0`** *(see `KS_COMPATIBILITY_AUDIT.md`)* |
| `harita` | `0` |
| `ashtanga-nighantu` | `0` |

---

## 7. Non-Strict-4-Numeric `shloka_refs` (`23` Total — All Resolve on Disk)

All `23` refs below deviate from strict `^[A-Z]{2}\.[A-Z]{2}\.\d+\.\d+$` (`22` hyphenated range/sub-verse refs + `1` alpha-suffix ref `AH.SU.25.42u`), and **all `23` exist verbatim** in `data/samhita/` (accepted by `scripts/validate-corpus.mjs:62` `SHLOKA_ID_RE`):

| Shard | Question ID | `shloka_ref` |
| --- | --- | --- |
| `qbank/aiapget/pyq-2021.json` | `Q.AIAPGET.2021.761` | `SS.SU.15.26-27` |
| `qbank/aiapget/pyq-2025.json` | `Q.AIAPGET.2025.4073` | `CS.CI.1.1-71` |
| `qbank/aiapget/pyq-2025.json` | `Q.AIAPGET.2025.4079` | `CS.CI.2.4-1` |
| `qbank/aiapget/pyq-2025.json` | `Q.AIAPGET.2025.4084` | `CS.CI.1.3-48` |
| `qbank/bhu-ret/bhu-ret-2021-kayachikitsa.json` | `Q.BHU.RET.2021.KAYACHIKITSA.93` | `CS.CI.1.3-32` |
| `qbank/state-psc/appsc-lecturer-samhita-2023.json` | `Q.APPSC.LECTURERSAMHITA.2023.54` | `CS.CI.1.3-31` |
| `qbank/state-psc/appsc-lecturer-samhita-2023.json` | `Q.APPSC.LECTURERSAMHITA.2023.138` | `CS.CI.2.4-49` |
| `qbank/state-psc/appsc-mo-ayurveda-2023.json` | `Q.APPSC.MOAYURVEDA.2023.49` | `SS.SU.15.26-27` |
| `qbank/state-psc/appsc-mo-ayurveda-2023.json` | `Q.APPSC.MOAYURVEDA.2023.61` | `CS.CI.1.1-75` |
| `qbank/state-psc/kerala-ap-kayachikitsa-2023-da.json` | `Q.KERALAPSC.AP.KAYACHIKITSA.2023.DA.12` | `CS.CI.1.2-13` |
| `qbank/state-psc/kerala-ap-roganidan-2022.json` | `Q.KERALAPSC.AP.ROGANIDAN.2022.4` | `MN.NI.4.4-2` |
| `qbank/state-psc/kerala-ap-samhita-2024.json` | `Q.KERALAPSC.AP.SAMHITA.2024.31` | `CS.CI.1.1-5` |
| `qbank/state-psc/kerala-mo-marma-2016.json` | `Q.KERALAPSC.MO.MARMA.2016.33` | `AH.SU.25.42u` |
| `qbank/state-psc/kerala-mo-sicklecell-2016.json` | `Q.KERALAPSC.MO.SICKLECELL.2016.22` | `CS.CI.1.2-19` |
| `qbank/state-psc/kerala-mo-sicklecell-2016.json` | `Q.KERALAPSC.MO.SICKLECELL.2016.24` | `CS.CI.1.3-32` |
| `qbank/state-psc/kerala-nurse-nca-2017.json` | `Q.KERALAPSC.NURSE.NCA.2017.46` | `CS.CI.1.3-32` |
| `qbank/state-psc/kerala-pyq-2018.json` | `Q.KERALAPSC.2018.52` | `CS.CI.1.2-13` |
| `qbank/state-psc/kerala-pyq-2024.json` | `Q.KERALAPSC.2024.58` | `CS.CI.1.3-32` |
| `qbank/state-psc/mppsc-specialist-ayurved-2024.json` | `Q.MPPSC.SPECIALIST.2024.128` | `CS.CI.1.1-35` |
| `qbank/state-psc/opsc-amo-2017-paper2.json` | `Q.OPSC.AMO.2017.P2.27` | `CS.CI.1.3-42` |
| `qbank/state-psc/opsc-lecturer-ayurveda-2023-paper1.json` | `Q.OPSC.LECT.2023.P1.145` | `RN.VA.1.0-8` |
| `qbank/state-psc/rpsc-lecturer-swasthavritta-2025.json` | `Q.RPSC.LECT.SWASTHAVRITTA.2025.89` | `CS.CI.1.2-4` |
| `qbank/ugcnet/ugcnet-ayurveda-biology-dec-2025.json` | `Q.UGCNET.AB.2025DEC.40` | `CS.CI.1.2-11` |

---

## 8. Complete Per-Shard Audit Table (`139` Shards)

*(Column `Non-Strict Ref` counts `shloka_refs` not matching strict 4-part numeric `XX.YY.N.M`; all `23` exist on disk.)*

| # | Exam | Shard Path | Total | Linked | Unlinked | Links | Multi-Link | Multi-Method | Undated | Orphaned | Non-Strict Ref | Disputed | Retired |
| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | `aiapget` | `qbank/aiapget/pyq-2017.json` | 100 | 14 | 86 | 14 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 2 | `aiapget` | `qbank/aiapget/pyq-2018.json` | 100 | 12 | 88 | 12 | 0 | 0 | 0 | 0 | 0 | 2 | 0 |
| 3 | `aiapget` | `qbank/aiapget/pyq-2019.json` | 100 | 16 | 84 | 16 | 0 | 0 | 0 | 0 | 0 | 100 | 0 |
| 4 | `aiapget` | `qbank/aiapget/pyq-2020.json` | 120 | 30 | 90 | 31 | 1 | 1 | 0 | 0 | 0 | 0 | 8 |
| 5 | `aiapget` | `qbank/aiapget/pyq-2021.json` | 120 | 50 | 70 | 53 | 2 | 0 | 0 | 0 | 1 | 2 | 0 |
| 6 | `aiapget` | `qbank/aiapget/pyq-2022.json` | 120 | 30 | 90 | 30 | 0 | 0 | 0 | 0 | 0 | 4 | 2 |
| 7 | `aiapget` | `qbank/aiapget/pyq-2023.json` | 120 | 22 | 98 | 23 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| 8 | `aiapget` | `qbank/aiapget/pyq-2024.json` | 120 | 24 | 96 | 24 | 0 | 0 | 0 | 0 | 0 | 2 | 3 |
| 9 | `aiapget` | `qbank/aiapget/pyq-2025.json` | 120 | 24 | 96 | 24 | 0 | 0 | 0 | 0 | 3 | 3 | 0 |
| 10 | `aiapget` | `qbank/aiapget/samhita-siddhanta.json` | 10 | 10 | 0 | 13 | 2 | 1 | 10 | 0 | 0 | 0 | 0 |
| 11 | `bhu-ret` | `qbank/bhu-ret/bhu-ret-2020-agad-tantra.json` | 100 | 2 | 98 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 5 |
| 12 | `bhu-ret` | `qbank/bhu-ret/bhu-ret-2020-dravyaguna.json` | 100 | 4 | 96 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 5 |
| 13 | `bhu-ret` | `qbank/bhu-ret/bhu-ret-2020-kaumarbhritya-balroga.json` | 100 | 2 | 98 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 5 |
| 14 | `bhu-ret` | `qbank/bhu-ret/bhu-ret-2020-kayachikitsa.json` | 100 | 17 | 83 | 17 | 0 | 0 | 0 | 0 | 0 | 0 | 5 |
| 15 | `bhu-ret` | `qbank/bhu-ret/bhu-ret-2020-kriya-sharir.json` | 100 | 4 | 96 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 5 |
| 16 | `bhu-ret` | `qbank/bhu-ret/bhu-ret-2020-panchakarma.json` | 100 | 4 | 96 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 5 |
| 17 | `bhu-ret` | `qbank/bhu-ret/bhu-ret-2020-prasuti-tantra.json` | 100 | 4 | 96 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 5 |
| 18 | `bhu-ret` | `qbank/bhu-ret/bhu-ret-2020-rachana-sharir.json` | 100 | 3 | 97 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 8 |
| 19 | `bhu-ret` | `qbank/bhu-ret/bhu-ret-2020-rasa-shastra-bhaishjya-kalpane.json` | 100 | 3 | 97 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 5 |
| 20 | `bhu-ret` | `qbank/bhu-ret/bhu-ret-2020-samhita-sanskrit.json` | 100 | 8 | 92 | 8 | 0 | 0 | 0 | 0 | 0 | 0 | 5 |
| 21 | `bhu-ret` | `qbank/bhu-ret/bhu-ret-2020-sangyaharan.json` | 100 | 2 | 98 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 5 |
| 22 | `bhu-ret` | `qbank/bhu-ret/bhu-ret-2020-shalakya-tantra.json` | 100 | 2 | 98 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 5 |
| 23 | `bhu-ret` | `qbank/bhu-ret/bhu-ret-2020-shalya-tantra.json` | 100 | 5 | 95 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 5 |
| 24 | `bhu-ret` | `qbank/bhu-ret/bhu-ret-2020-swasthavritta-yoga.json` | 100 | 8 | 92 | 8 | 0 | 0 | 0 | 0 | 0 | 0 | 5 |
| 25 | `bhu-ret` | `qbank/bhu-ret/bhu-ret-2020-vikrit-vigyan.json` | 100 | 2 | 98 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 5 |
| 26 | `bhu-ret` | `qbank/bhu-ret/bhu-ret-2021-agad-tantra.json` | 100 | 2 | 98 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 3 |
| 27 | `bhu-ret` | `qbank/bhu-ret/bhu-ret-2021-dravyaguna.json` | 100 | 9 | 91 | 9 | 0 | 0 | 0 | 0 | 0 | 0 | 2 |
| 28 | `bhu-ret` | `qbank/bhu-ret/bhu-ret-2021-kaumarbhritya-balroga.json` | 100 | 2 | 98 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 2 |
| 29 | `bhu-ret` | `qbank/bhu-ret/bhu-ret-2021-kayachikitsa.json` | 100 | 10 | 90 | 10 | 0 | 0 | 0 | 0 | 1 | 0 | 4 |
| 30 | `bhu-ret` | `qbank/bhu-ret/bhu-ret-2021-kriya-sharir.json` | 100 | 8 | 92 | 8 | 0 | 0 | 0 | 0 | 0 | 0 | 2 |
| 31 | `bhu-ret` | `qbank/bhu-ret/bhu-ret-2021-panchakarma.json` | 100 | 5 | 95 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 2 |
| 32 | `bhu-ret` | `qbank/bhu-ret/bhu-ret-2021-prasuti-tantra.json` | 100 | 4 | 96 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 2 |
| 33 | `bhu-ret` | `qbank/bhu-ret/bhu-ret-2021-rachana-sharir.json` | 100 | 7 | 93 | 7 | 0 | 0 | 0 | 0 | 0 | 0 | 2 |
| 34 | `bhu-ret` | `qbank/bhu-ret/bhu-ret-2021-rasa-shastra-bhaishjya-kalpane.json` | 100 | 9 | 91 | 9 | 0 | 0 | 0 | 0 | 0 | 0 | 2 |
| 35 | `bhu-ret` | `qbank/bhu-ret/bhu-ret-2021-samhita-sanskrit.json` | 100 | 6 | 94 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 2 |
| 36 | `bhu-ret` | `qbank/bhu-ret/bhu-ret-2021-sangyaharan.json` | 100 | 1 | 99 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 5 |
| 37 | `bhu-ret` | `qbank/bhu-ret/bhu-ret-2021-shalakya-tantra.json` | 100 | 2 | 98 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 2 |
| 38 | `bhu-ret` | `qbank/bhu-ret/bhu-ret-2021-shalya-tantra.json` | 100 | 7 | 93 | 7 | 0 | 0 | 0 | 0 | 0 | 0 | 2 |
| 39 | `bhu-ret` | `qbank/bhu-ret/bhu-ret-2021-siddhanta-darshan.json` | 100 | 11 | 89 | 11 | 0 | 0 | 0 | 0 | 0 | 0 | 2 |
| 40 | `bhu-ret` | `qbank/bhu-ret/bhu-ret-2021-swasthavritta-yoga.json` | 100 | 1 | 99 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 3 |
| 41 | `bhu-ret` | `qbank/bhu-ret/bhu-ret-2021-vikrit-vigyan.json` | 100 | 7 | 93 | 7 | 0 | 0 | 0 | 0 | 0 | 0 | 2 |
| 42 | `state-psc` | `qbank/state-psc/appsc-lecturer-kriya-2023.json` | 150 | 7 | 143 | 7 | 0 | 0 | 0 | 0 | 0 | 0 | 4 |
| 43 | `state-psc` | `qbank/state-psc/appsc-lecturer-rachana-2023.json` | 150 | 8 | 142 | 8 | 0 | 0 | 0 | 0 | 0 | 0 | 3 |
| 44 | `state-psc` | `qbank/state-psc/appsc-lecturer-samhita-2023.json` | 150 | 13 | 137 | 13 | 0 | 0 | 0 | 0 | 2 | 0 | 3 |
| 45 | `state-psc` | `qbank/state-psc/appsc-mo-ayurveda-2023.json` | 150 | 19 | 131 | 19 | 0 | 0 | 0 | 0 | 2 | 0 | 3 |
| 46 | `state-psc` | `qbank/state-psc/brihat-trayi-core.json` | 5 | 5 | 0 | 5 | 0 | 0 | 5 | 0 | 0 | 0 | 0 |
| 47 | `state-psc` | `qbank/state-psc/dsssb-pharmacist-ayurveda-2022.json` | 200 | 9 | 191 | 9 | 0 | 0 | 0 | 0 | 0 | 0 | 100 |
| 48 | `state-psc` | `qbank/state-psc/gpsc-mo-ayurved-2025.json` | 200 | 44 | 156 | 44 | 0 | 0 | 0 | 0 | 0 | 1 | 4 |
| 49 | `state-psc` | `qbank/state-psc/hpsc-amo-2024.json` | 100 | 14 | 86 | 14 | 0 | 0 | 0 | 0 | 0 | 0 | 7 |
| 50 | `state-psc` | `qbank/state-psc/kerala-ap-agada-2022.json` | 100 | 4 | 96 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 51 | `state-psc` | `qbank/state-psc/kerala-ap-agada-2023.json` | 100 | 1 | 99 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 1 |
| 52 | `state-psc` | `qbank/state-psc/kerala-ap-dravyaguna-2022.json` | 100 | 5 | 95 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 3 |
| 53 | `state-psc` | `qbank/state-psc/kerala-ap-dravyaguna-2023-da.json` | 100 | 5 | 95 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 54 | `state-psc` | `qbank/state-psc/kerala-ap-dravyaguna-2025.json` | 100 | 6 | 94 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 5 |
| 55 | `state-psc` | `qbank/state-psc/kerala-ap-kaumarabhritya-2022.json` | 100 | 1 | 99 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 1 |
| 56 | `state-psc` | `qbank/state-psc/kerala-ap-kayachikitsa-2022.json` | 100 | 5 | 95 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 2 |
| 57 | `state-psc` | `qbank/state-psc/kerala-ap-kayachikitsa-2023-da.json` | 100 | 16 | 84 | 16 | 0 | 0 | 0 | 0 | 1 | 0 | 0 |
| 58 | `state-psc` | `qbank/state-psc/kerala-ap-kriya-2022.json` | 100 | 5 | 95 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 2 |
| 59 | `state-psc` | `qbank/state-psc/kerala-ap-panchakarma-2022.json` | 100 | 22 | 78 | 22 | 0 | 0 | 0 | 0 | 0 | 0 | 1 |
| 60 | `state-psc` | `qbank/state-psc/kerala-ap-panchakarma-2024.json` | 100 | 12 | 88 | 12 | 0 | 0 | 0 | 0 | 0 | 0 | 7 |
| 61 | `state-psc` | `qbank/state-psc/kerala-ap-prasuti-2022.json` | 100 | 0 | 100 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 4 |
| 62 | `state-psc` | `qbank/state-psc/kerala-ap-prasuti-2023.json` | 100 | 1 | 99 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 63 | `state-psc` | `qbank/state-psc/kerala-ap-rachana-2022.json` | 100 | 4 | 96 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 2 |
| 64 | `state-psc` | `qbank/state-psc/kerala-ap-rachana-2024-nca.json` | 100 | 4 | 96 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 65 | `state-psc` | `qbank/state-psc/kerala-ap-rachana-2025.json` | 100 | 7 | 93 | 7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 66 | `state-psc` | `qbank/state-psc/kerala-ap-rasashastra-2022.json` | 100 | 7 | 93 | 7 | 0 | 0 | 0 | 0 | 0 | 0 | 7 |
| 67 | `state-psc` | `qbank/state-psc/kerala-ap-rasashastra-2023.json` | 100 | 6 | 94 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 68 | `state-psc` | `qbank/state-psc/kerala-ap-roganidan-2022.json` | 100 | 6 | 94 | 6 | 0 | 0 | 0 | 0 | 1 | 0 | 6 |
| 69 | `state-psc` | `qbank/state-psc/kerala-ap-samhita-2024.json` | 100 | 16 | 84 | 16 | 0 | 0 | 0 | 0 | 1 | 0 | 2 |
| 70 | `state-psc` | `qbank/state-psc/kerala-ap-shalakya-2022.json` | 100 | 4 | 96 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 2 |
| 71 | `state-psc` | `qbank/state-psc/kerala-ap-shalakya-2023.json` | 100 | 2 | 98 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 72 | `state-psc` | `qbank/state-psc/kerala-ap-shalya-2022.json` | 100 | 4 | 96 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 7 |
| 73 | `state-psc` | `qbank/state-psc/kerala-ap-shalya-2023-da.json` | 100 | 23 | 77 | 23 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 74 | `state-psc` | `qbank/state-psc/kerala-ap-swastha-2022.json` | 100 | 2 | 98 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 5 |
| 75 | `state-psc` | `qbank/state-psc/kerala-ap-swastha-2023-da.json` | 100 | 4 | 96 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 76 | `state-psc` | `qbank/state-psc/kerala-asst-insurance-mo-2016.json` | 100 | 6 | 94 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 21 |
| 77 | `state-psc` | `qbank/state-psc/kerala-asst-insurance-mo-2025.json` | 100 | 14 | 86 | 14 | 0 | 0 | 0 | 0 | 0 | 0 | 5 |
| 78 | `state-psc` | `qbank/state-psc/kerala-drugs-inspector-2023.json` | 100 | 0 | 100 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 8 |
| 79 | `state-psc` | `qbank/state-psc/kerala-lecturer-rachana-2017.json` | 100 | 2 | 98 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 23 |
| 80 | `state-psc` | `qbank/state-psc/kerala-lecturer-samhita-2016.json` | 100 | 7 | 93 | 7 | 0 | 0 | 0 | 0 | 0 | 0 | 26 |
| 81 | `state-psc` | `qbank/state-psc/kerala-lecturer-various-nca-2016.json` | 100 | 7 | 93 | 7 | 0 | 0 | 0 | 0 | 0 | 0 | 21 |
| 82 | `state-psc` | `qbank/state-psc/kerala-mo-marma-2016.json` | 100 | 6 | 94 | 6 | 0 | 0 | 0 | 0 | 1 | 0 | 20 |
| 83 | `state-psc` | `qbank/state-psc/kerala-mo-marma-2023.json` | 100 | 14 | 86 | 14 | 0 | 0 | 0 | 0 | 0 | 0 | 4 |
| 84 | `state-psc` | `qbank/state-psc/kerala-mo-marma-2026.json` | 100 | 9 | 91 | 9 | 0 | 0 | 0 | 0 | 0 | 0 | 1 |
| 85 | `state-psc` | `qbank/state-psc/kerala-mo-netra-2019.json` | 100 | 8 | 92 | 8 | 0 | 0 | 0 | 0 | 0 | 0 | 4 |
| 86 | `state-psc` | `qbank/state-psc/kerala-mo-netra-2025.json` | 100 | 3 | 97 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 4 |
| 87 | `state-psc` | `qbank/state-psc/kerala-mo-panchakarma-2024.json` | 100 | 12 | 88 | 12 | 0 | 0 | 0 | 0 | 0 | 0 | 4 |
| 88 | `state-psc` | `qbank/state-psc/kerala-mo-sicklecell-2016.json` | 100 | 13 | 87 | 13 | 0 | 0 | 0 | 0 | 2 | 0 | 21 |
| 89 | `state-psc` | `qbank/state-psc/kerala-mo-visha-2017.json` | 100 | 2 | 98 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 20 |
| 90 | `state-psc` | `qbank/state-psc/kerala-mo-visha-2024.json` | 100 | 3 | 97 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 3 |
| 91 | `state-psc` | `qbank/state-psc/kerala-nurse-2016.json` | 100 | 2 | 98 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 20 |
| 92 | `state-psc` | `qbank/state-psc/kerala-nurse-nca-2017.json` | 100 | 7 | 93 | 7 | 0 | 0 | 0 | 0 | 1 | 0 | 20 |
| 93 | `state-psc` | `qbank/state-psc/kerala-pharmacist-2015.json` | 100 | 6 | 94 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 20 |
| 94 | `state-psc` | `qbank/state-psc/kerala-pharmacist-2016.json` | 100 | 2 | 98 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 20 |
| 95 | `state-psc` | `qbank/state-psc/kerala-pharmacist-2017.json` | 100 | 3 | 97 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 21 |
| 96 | `state-psc` | `qbank/state-psc/kerala-pyq-2014.json` | 100 | 12 | 88 | 12 | 0 | 0 | 0 | 0 | 0 | 0 | 11 |
| 97 | `state-psc` | `qbank/state-psc/kerala-pyq-2018.json` | 100 | 8 | 92 | 8 | 0 | 0 | 0 | 0 | 1 | 0 | 13 |
| 98 | `state-psc` | `qbank/state-psc/kerala-pyq-2021.json` | 100 | 4 | 96 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 6 |
| 99 | `state-psc` | `qbank/state-psc/kerala-pyq-2024.json` | 100 | 14 | 86 | 15 | 1 | 1 | 0 | 0 | 1 | 0 | 11 |
| 100 | `state-psc` | `qbank/state-psc/kerala-pyq-2025.json` | 100 | 12 | 88 | 12 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 101 | `state-psc` | `qbank/state-psc/kerala-research-officer-2024.json` | 100 | 0 | 100 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 4 |
| 102 | `state-psc` | `qbank/state-psc/kerala-specialist-manasika-2018.json` | 100 | 6 | 94 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 23 |
| 103 | `state-psc` | `qbank/state-psc/kerala-specialist-manasika-2025.json` | 100 | 8 | 92 | 8 | 0 | 0 | 0 | 0 | 0 | 0 | 3 |
| 104 | `state-psc` | `qbank/state-psc/kerala-staff-nurse-2016.json` | 100 | 3 | 97 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 21 |
| 105 | `state-psc` | `qbank/state-psc/kerala-therapist-2017.json` | 100 | 5 | 95 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 20 |
| 106 | `state-psc` | `qbank/state-psc/mizoram-grade3-ayurveda-paper1-2023.json` | 100 | 15 | 85 | 15 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 107 | `state-psc` | `qbank/state-psc/mizoram-grade3-ayurveda-paper2-2023.json` | 100 | 9 | 91 | 9 | 0 | 0 | 0 | 0 | 0 | 0 | 1 |
| 108 | `state-psc` | `qbank/state-psc/mizoram-grade3-ayurveda-paper3-2023.json` | 100 | 1 | 99 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 26 |
| 109 | `state-psc` | `qbank/state-psc/mizoram-jr-ayurveda-paper3-2025.json` | 100 | 8 | 92 | 8 | 0 | 0 | 0 | 0 | 0 | 1 | 0 |
| 110 | `state-psc` | `qbank/state-psc/mppsc-specialist-ayurved-2024.json` | 150 | 3 | 147 | 3 | 0 | 0 | 0 | 0 | 1 | 0 | 50 |
| 111 | `state-psc` | `qbank/state-psc/mpsc-mh-prof-asstprof-ayurvedic-2025.json` | 100 | 12 | 88 | 12 | 0 | 0 | 0 | 0 | 0 | 0 | 4 |
| 112 | `state-psc` | `qbank/state-psc/mpsc-mh-rmo-ayush-2024.json` | 100 | 3 | 97 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 100 |
| 113 | `state-psc` | `qbank/state-psc/opsc-amo-2017-paper1.json` | 100 | 21 | 79 | 21 | 0 | 0 | 0 | 0 | 0 | 1 | 1 |
| 114 | `state-psc` | `qbank/state-psc/opsc-amo-2017-paper2.json` | 100 | 17 | 83 | 17 | 0 | 0 | 0 | 0 | 1 | 1 | 1 |
| 115 | `state-psc` | `qbank/state-psc/opsc-amo-2019-paper1.json` | 100 | 8 | 92 | 8 | 0 | 0 | 0 | 0 | 0 | 0 | 2 |
| 116 | `state-psc` | `qbank/state-psc/opsc-amo-2019-paper2.json` | 100 | 11 | 89 | 11 | 0 | 0 | 0 | 0 | 0 | 1 | 4 |
| 117 | `state-psc` | `qbank/state-psc/opsc-amo-2021-paper1.json` | 100 | 12 | 88 | 12 | 0 | 0 | 0 | 0 | 0 | 5 | 1 |
| 118 | `state-psc` | `qbank/state-psc/opsc-amo-2021-paper2.json` | 100 | 3 | 97 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 119 | `state-psc` | `qbank/state-psc/opsc-amo-2023-paper1.json` | 100 | 11 | 89 | 11 | 0 | 0 | 0 | 0 | 0 | 1 | 0 |
| 120 | `state-psc` | `qbank/state-psc/opsc-amo-2023-paper2.json` | 100 | 7 | 93 | 7 | 0 | 0 | 0 | 0 | 0 | 2 | 3 |
| 121 | `state-psc` | `qbank/state-psc/opsc-lecturer-ayurveda-2023-paper1.json` | 150 | 11 | 139 | 11 | 0 | 0 | 0 | 0 | 1 | 0 | 0 |
| 122 | `state-psc` | `qbank/state-psc/opsc-lecturer-ayurveda-2023-paper2.json` | 150 | 10 | 140 | 10 | 0 | 0 | 0 | 0 | 0 | 2 | 3 |
| 123 | `state-psc` | `qbank/state-psc/rpsc-lecturer-agad-2021.json` | 150 | 3 | 147 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 31 |
| 124 | `state-psc` | `qbank/state-psc/rpsc-lecturer-agad-2025.json` | 150 | 3 | 147 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 41 |
| 125 | `state-psc` | `qbank/state-psc/rpsc-lecturer-kaumarbhritya-2025.json` | 150 | 4 | 146 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 40 |
| 126 | `state-psc` | `qbank/state-psc/rpsc-lecturer-kayachikitsa-2021.json` | 150 | 20 | 130 | 20 | 0 | 0 | 0 | 0 | 0 | 0 | 33 |
| 127 | `state-psc` | `qbank/state-psc/rpsc-lecturer-kayachikitsa-2025.json` | 150 | 9 | 141 | 9 | 0 | 0 | 0 | 0 | 0 | 0 | 41 |
| 128 | `state-psc` | `qbank/state-psc/rpsc-lecturer-panchakarma-2025.json` | 150 | 22 | 128 | 22 | 0 | 0 | 0 | 0 | 0 | 0 | 42 |
| 129 | `state-psc` | `qbank/state-psc/rpsc-lecturer-prasuti-2021.json` | 150 | 14 | 136 | 14 | 0 | 0 | 0 | 0 | 0 | 0 | 30 |
| 130 | `state-psc` | `qbank/state-psc/rpsc-lecturer-prasuti-2025.json` | 150 | 13 | 137 | 13 | 0 | 0 | 0 | 0 | 0 | 0 | 40 |
| 131 | `state-psc` | `qbank/state-psc/rpsc-lecturer-rachna-2021.json` | 150 | 7 | 143 | 7 | 0 | 0 | 0 | 0 | 0 | 0 | 31 |
| 132 | `state-psc` | `qbank/state-psc/rpsc-lecturer-samhita-2025.json` | 150 | 21 | 129 | 21 | 0 | 0 | 0 | 0 | 0 | 0 | 40 |
| 133 | `state-psc` | `qbank/state-psc/rpsc-lecturer-shalakya-2025.json` | 150 | 15 | 135 | 15 | 0 | 0 | 0 | 0 | 0 | 0 | 40 |
| 134 | `state-psc` | `qbank/state-psc/rpsc-lecturer-shalya-2021.json` | 150 | 21 | 129 | 21 | 0 | 0 | 0 | 0 | 0 | 0 | 30 |
| 135 | `state-psc` | `qbank/state-psc/rpsc-lecturer-swasthavritta-2025.json` | 150 | 5 | 145 | 5 | 0 | 0 | 0 | 0 | 1 | 0 | 41 |
| 136 | `ugc-net` | `qbank/ugcnet/ugcnet-ayurveda-biology-dec-2025.json` | 100 | 17 | 83 | 17 | 0 | 0 | 0 | 0 | 1 | 0 | 1 |
| 137 | `ugc-net` | `qbank/ugcnet/ugcnet-ayurveda-biology-jun-2025.json` | 100 | 15 | 85 | 15 | 0 | 0 | 0 | 0 | 0 | 1 | 0 |
| 138 | `upsc` | `qbank/upsc/pyq-2024-rt-ayurveda.json` | 150 | 36 | 114 | 36 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 139 | `upsc` | `qbank/upsc/swasthavritta-clinical.json` | 6 | 6 | 0 | 6 | 0 | 0 | 6 | 0 | 0 | 0 | 0 |
