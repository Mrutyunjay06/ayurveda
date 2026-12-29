# PYQ Exam Coverage & Priority Roadmap (`v3.50.13`, Read-Only)

- **Baseline:** `origin/main` @ `d354926` (`139` shards, `13,579` unique questions, `1,274` raw linked / `1,209` active eligible linked, `0` `"verified"`)
- **Mode:** Read-only analysis — zero shard mutations, zero relinking.

---

## 1. Priority Order: Exam-by-Exam Coverage

### Priority 1 — `AIAPGET` (`232/1,030` raw · `211/903` active eligible = `23.4%`)
- **Why first:** National postgraduate entrance exam; highest density of direct classical *Saṃhitā* citations and recurring high-yield verses across all `22` texts.
- **Year breakdown (linked / total):**
  - `2017`: `14/100` (`14.0%`) · `2018`: `12/100` (`12.0%`) · `2019`: `16/100` (`16.0%` — **all `100` marked `disputed`, provisional key only**)
  - `2020`: `30/120` (`25.0%`) · `2021`: `50/120` (`41.7%`) · `2022`: `30/120` (`25.0%`)
  - `2023`: `22/120` (`18.3%`) · `2024`: `24/120` (`20.0%`) · `2025`: `24/120` (`20.0%`) · `undated` starter: `10/10` (`100%`)
- **Excluded / quarantined:** `113` `disputed`, `13` `retired`, `1` `draft` `repeated_option`+`ocr_artifact` (`Q.AIAPGET.2018.22`).
- **Classical vs. Research/Modern:** `975` classical-subject rows (`231` linked = `23.7%`) vs. `55` `modern-psm-research` rows (`1` linked).
- **Actionable unlinked review queue:** **`692`** eligible unlinked rows (minus `modern-psm-research` when targeting *mūla* verses).

### Priority 2 — `UPSC MO` (`42/156` raw · `42/156` active eligible = `26.9%`)
- **Why second:** Cleanest dataset (`0` `disputed`, `0` `retired`, `0` blocking `audit_flags`), strong official key provenance, high classical focus.
- **Year breakdown (linked / total):** `2024`: `36/150` (`24.0%`) · `undated` starter: `6/6` (`100%`).
- **Classical vs. Research/Modern:** `148` classical-subject rows (`42` linked = `28.4%`) vs. `8` `modern-psm-research` rows (`0` linked).
- **Actionable unlinked review queue:** **`114`** eligible unlinked rows (`106` excluding `modern-psm-research`).

### Priority 3 — `UGC NET` (`32/200` raw · `32/198` active eligible = `16.2%`)
- **Year breakdown:** `2025`: `32/200` (`16.0%`; `1` `disputed`, `1` `retired`).
- **Classical vs. Research/Modern:** `194` classical-subject rows (`31` linked) vs. `6` `modern-psm-research` rows (`1` linked).
- **Actionable unlinked review queue:** **`166`** eligible unlinked rows.

### Priority 4 — `BHU RET` (`160/1,980` raw · `144/1,945` active eligible = `7.4%`)
- **Why lower priority / requires split:** Contains a large shared Section A (`research-methodology`: `131` rows — note **all `14` links in `research-methodology` are the quarantined `DN.VA.1.175` false positives!**) and PhD-level modern clinical/lab items (e.g. CSF albumin, statistics).
- **Year breakdown (linked / total):** `2020`: `70/939` (`7.5%`) · `2021`: `90/1,041` (`8.6%`).
- **Classical vs. Research/Modern:** `1,849` classical-subject rows (`146` linked = `7.9%`) vs. `131` `research-methodology` rows (`14` linked — **100% false positives**, quarantined).
- **Actionable unlinked review queue:** **`1,801`** eligible unlinked rows (prioritize `samhita-sanskrit`, `siddhanta-darshan`, `panchakarma`, `kayachikitsa`, `dravyaguna`).

### Priority 5 — `State PSC` (`808/10,213` raw · `780/9,228` active eligible = `8.5%`)
- **Why last (bulk tail):** Largest pool (`94` shards, `2014–2026`), mixed official/key formats, contains **`964` `retired`** rows (mainly Rajasthan GK / image placeholders), `15` `disputed`, `2` `key_conflict` (*Trikatu*), and `4` `draft` `repeated_option` rows.
- **Classical vs. Research/Modern/GK:**
  - `9,743` classical-subject rows (`797` linked = `8.2%`)
  - `425` `modern-psm-research` rows (`11` linked — includes `8` `retired` `CS.SU.5.42` FPs)
  - `45` explicitly tagged `grantha: "modern"` (`0` linked)
- **Year breakdown (linked / total):** `2014`: `12/100` · `2015`: `6/100` · `2016`: `46/800` · `2017`: `57/700` · `2018`: `14/200` · `2019`: `27/300` · `2021`: `84/1,032` · `2022`: `78/1,500` · `2023`: `183/2,399` · `2024`: `81/1,050` · `2025`: `206/1,927` · `2026`: `9/100` · `undated` starter: `5/5`.
- **Actionable unlinked review queue:** **`8,448`** eligible unlinked rows.

---

## 2. Subject Distribution Across Exams (Top Buckets)

| Subject | `aiapget` | `upsc` | `ugc-net` | `bhu-ret` | `state-psc` | Total | Track Type |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :--- |
| `samhita-siddhanta` | `371` | `96` | `51` | `120` | `2,153` | **`2,791`** | Classical *(also default fallback bucket — see audit)* |
| `kayachikitsa` | `87` | `3` | `0` | `120` | `908` | **`1,118`** | Classical / Clinical |
| `rasashastra-bhaishajya` | `67` | `12` | `15` | `120` | `802` | **`1,016`** | Classical / Pharmacy |
| `shalya-tantra` | `60` | `2` | `6` | `113` | `797` | **`978`** | Classical / Surgery |
| `rachana-sharira` | `34` | `6` | `8` | `119` | `789` | **`956`** | Classical / Anatomy |
| `agada-tantra` | `12` | `1` | `6` | `120` | `711` | **`850`** | Classical / Toxicology |
| `shalakya-tantra` | `44` | `4` | `23` | `120` | `678` | **`869`** | Classical / ENT-Ophth |
| `panchakarma` | `62` | `4` | `7` | `117` | `589` | **`779`** | Classical / Therapy |
| `prasuti-tantra` | `40` | `3` | `3` | `120` | `545` | **`711`** | Classical / OB-GYN |
| `dravyaguna` | `47` | `6` | `18` | `120` | `486` | **`677`** | Classical / Materia Medica |
| `kriya-sharira` | `46` | `2` | `10` | `120` | `452` | **`630`** | Classical / Physiology |
| `swasthavritta` (+ `-clinical`) | `37` | `6` | `11` | `120` | `417` | **`591`** | Classical / Preventive |
| `kaumarabhritya` | `37` | `3` | `5` | `120` | `270` | **`435`** | Classical / Pediatrics |
| `roga-nidana` / `vikriti-vigyan` | `31` | `0` | `31` | `120` | `186` | **`368`** | Classical / Pathology |
| `sangyaharan` | `0` | `0` | `0` | `120` | `0` | **`120`** | Specialist PhD (Anaesthesia) |
| `siddhanta-darshan` | `0` | `0` | `0` | `60` | `0` | **`60`** | Classical / Darshana |
| `brihat-trayi-core` | `0` | `0` | `0` | `0` | `5` | **`5`** | Classical starter |
| `modern-psm-research` | `55` | `8` | `6` | `0` | `425` | **`494`** | **Non-classical (Modern/PSM/GK)** |
| `research-methodology` | `0` | `0` | `0` | `131` | `0` | **`131`** | **Non-classical (Research/Stats)** |

---

## 3. Recommended Review Sequence

1. **Wave 1 (this PR's candidate queue):** `AIAPGET` (`692` eligible unlinked minus `modern-psm-research`) + `UPSC MO` (`114` eligible unlinked minus `modern-psm-research`) — highest signal-to-effort ratio for human `accept`/`reject`/`defer`.
2. **Wave 2:** `UGC NET` (`166` eligible unlinked) + classical `BHU RET` specialist papers (`samhita-sanskrit`, `panchakarma`, `kayachikitsa`, `dravyaguna`).
3. **Wave 3:** High-confidence `State PSC` subsets (Kerala PSC, OPSC, APPSC, MPPSC) after filtering out `modern-psm-research` and `grantha: "modern"` items.
4. **Deferred / Manual Only:** Resolve `AIAPGET 2019` provisional key (`100` `disputed`), *Trikatu* key conflict (`2`), `8` `repeated_option` rows, and `22` `false_positive_ref` rows before touching them in the linker.
