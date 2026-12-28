# Stage 1 Audit — Manifest Reconciliation

**Audit date:** 2026-12-28  
**Branch / Base commit:** `audit/stage-1-data-integrity` from `origin/main` @ `e01a1be` (`v3.50.1`, merged PR #98 `fix/wikisource-batch2-corrections`)  
**Mode:** Strictly read-only (no files under `data/`, `assets/`, `scripts/`, `sw.js`, `index.html`, or `package.json` modified; `0` items promoted to `"verified"`).

> Note: `origin/main` advanced past `aa392f3` (`v3.47.3`) to `e01a1be` (`v3.50.1`) prior to this audit. All figures below reflect the actual checked-out disk state at `e01a1be`.

---

## 1. Executive Summary

| Domain | Disk Count | Manifest Count | Parity | Verified Count | Key Issues |
| --- | ---: | ---: | --- | ---: | --- |
| App version (`package.json` / `sw.js` / `db.js` / `README.md`) | `3.50.1` | `3.50.1` | Match | — | None |
| Samhita texts (`granthas`) | `22` | `22` | Match | — | Stale prose in `data/manifest.json` `tiers` (see §5) |
| Samhita chapters (`data/samhita/`) | `1,401` | `1,401` | Match | `0` | `0 / 1,401` chapter JSONs have structured `licence`/`license` key |
| Samhita shlokas (*mūla*) | `86,640` (`86,640` unique IDs) | `86,640` | Match | `0` | `0` duplicates, `0` SHA-256 mismatches |
| Translations (`translations.en`) | `4,217` (Charaka only) | — | — | `0` | `29` flagged `major_drift` (hidden in Reader UI) |
| Commentary files (`data/commentary/`) | `494` | `494` | Match | `0` | `494 / 494` carry structured `licence` key |
| Commentary records (*ṭīkā*) | `15,324` (`14,866` mapped / `458` unmapped) | `15,324` | Match | `0` | Separate layer; excluded from *mūla* totals |
| Q-Bank shards (`data/qbank/`) | `139` | `139` | Match | `0` | `data/qbank/manifest.json` omits top-level `total_questions` |
| Q-Bank questions | `14,991` (`14,991` unique IDs) | `14,991` (sum of `shards[].question_count`) | Match | `0` | `0` duplicates; `21` undated; `0` missing `exam_tracks` |
| Q-Bank Heat Map (`data/qbank/heat-map.json`) | `1,275` linked / `459` chapters | `1,275` linked / `459` chapters | Match | `0` | `sum(chapter.linked_questions) = 1,279` (`+4` cross-chapter overlap) |

---

## 2. Version & Schema Keys Inspection

- **Application version parity:**
  - `package.json`: `"3.50.1"`
  - `sw.js`: `APP_VERSION = '3.50.1'`
  - `assets/js/db.js`: `APP_VERSION = '3.50.1'`
  - `README.md:3`: `v3.50.1`
- **`data/manifest.json` top-level keys:** `['schema_version', 'corpus_version', 'generated_at', 'license', 'notes', 'granthas', 'tiers', 'commentaries']`.
  - Chapter verse count property inside `data/manifest.json` is named `verse_count` (not `shloka_count`).
- **`data/qbank/manifest.json` top-level keys:** `['schema_version', 'qbank_version', 'generated_at', 'notes', 'shards']`.
  - **Missing top-level field:** `total_questions` is **absent**. Consumers must sum `shards[].question_count` (`14,991`).
- **`data/qbank/heat-map.json` top-level keys:** `['schema_version', 'generated_by', 'notes', 'total_questions', 'linked_questions', 'linked_by_exam', 'total_by_exam', 'links_by_method', 'chapters']`.
  - `total_questions`: `14,991`
  - `linked_questions`: `1,275`
  - `chapters`: `459` (matches disk `459`)
  - `sum(chapters[].linked_questions)`: `1,279` (`+4` due to 3 multi-chapter questions; see `PYQ_LINKAGE_AUDIT.md`)
  - `sum(links_by_method.values())`: `1,284` (`+9` extra link entries across 7 multi-link questions)
- **Batch reports (`docs/reports/`):** `121` `CORPUS-BATCH-*.md` files present.

---

## 3. Samhita Corpus Breakdown (Disk = `data/manifest.json`)

| Code | Grantha ID | Chapters | Shlokas (*mūla*) | `en` Draft Translations | `major_drift` | Notes |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `CS` | `charaka` | 120 | 9,540 | 4,217 | 29 | Complete (`120/120`, SARIT TEI `CC BY-SA 3.0`) |
| `SS` | `sushruta` | 186 | 8,322 | 0 | 0 | Complete |
| `AH` | `ashtanga-hridaya` | 120 | 7,726 | 0 | 0 | Complete |
| `AS` | `ashtanga-sangraha` | 150 | 9,385 | 0 | 0 | Complete |
| `MN` | `madhava-nidana` | 70 | 1,579 | 0 | 0 | Complete |
| `SH` | `sharangadhara` | 32 | 2,430 | 0 | 0 | Complete |
| `BH` | `bhela` | 98 | 2,819 | 0 | 0 | Partial (`98` of `120` planned chapters) |
| `KS` | `kashyapa` | 76 | 3,571 | 0 | 0 | Fragmentary (Nidāna lost; lacunae preserved) |
| `HA` | `harita` | 103 | 3,407 | 0 | 0 | Complete (`103/103`) |
| `BP` | `bhavaprakasha` | 109 | 10,204 | 0 | 0 | Complete chapter set (`109` files) |
| `CD` | `chakradatta` | 78 | 4,708 | 0 | 0 | Complete |
| `SY` | `siddhayoga` | 81 | 3,732 | 0 | 0 | Complete (`81` divs) |
| `RR` | `rasa-ratna-samuccaya` | 30 | 3,922 | 0 | 0 | Complete (`ch. 18–21, 23–30` AYURYOG licence pending) |
| `RA` | `rasarnava` | 18 | 2,324 | 0 | 0 | Complete |
| `RK` | `rasaratnakara` | 38 | 3,790 | 0 | 0 | **Expanded beyond `README.md:17` & `manifest.json` `tiers` note** |
| `RH` | `rasa-hridaya-tantra` | 19 | 513 | 0 | 0 | Complete |
| `KK` | `kalyanakaraka` | 26 | 2,459 | 0 | 0 | Complete (`25` paricchedas + appendix) |
| `AY` | `ayurvedasutram` | 16 | 1,321 | 0 | 0 | **Expanded beyond `README.md:18` & `manifest.json` `tiers` note** |
| `RN` | `raja-nighantu` | 23 | 3,506 | 0 | 0 | Complete (`23` vargas) |
| `DN` | `dhanvantari-nighantu` | 4 | 513 | 0 | 0 | Partial (`4` of `7` vargas) |
| `MP` | `madanapala-nighantu` | 3 | 461 | 0 | 0 | Partial (`3` of `13` vargas) |
| `AN` | `ashtanga-nighantu` | 1 | 408 | 0 | 0 | Bundled (`408` records on disk; `tiers` prose contradicts itself) |
| **Total** | **22 granthas** | **1,401** | **86,640** | **4,217** | **29** | **`0` verified, `86,640` draft, `0` other status** |

**Integrity invariants verified:**
- Unindexed chapter files on disk: `0`
- Manifest chapters missing from disk: `0`
- Duplicate shloka IDs: `0` (`86,640` unique IDs)
- SHA-256 checksum mismatches: `0`
- Chapter-level licensing schema gap: `1,401 / 1,401` chapter JSONs have `source_edition` prose, while **`0 / 1,401`** have a structured `licence` or `license` field (contrast `data/commentary/`, where `494 / 494` files carry a structured `licence` field).

---

## 4. Commentary (*Ṭīkā*) & Q-Bank Status Reconciliation

### Commentary (`data/commentary/`)
- Files on disk = `data/manifest.json['commentaries']`: **`494`** (`0` unindexed, `0` missing).
- Records: **`15,324`** total — **`14,866`** mapped (`verse_refs` non-empty), **`458`** unmapped, **`0`** verified.
- Structured `licence` field present on **`494 / 494`** files.

### Q-Bank (`data/qbank/`)
- Shards on disk = `data/qbank/manifest.json['shards']`: **`139`** (`0` unindexed, `0` missing).
- Questions: **`14,991`** total, **`14,991`** unique IDs (`0` duplicate IDs).
- `verification_status`: `ai_assisted`: `14,972` | `draft`: `19` | `verified`: `0`.
- `status`: `draft`: `13,476` | `disputed`: `129` | `retired`: `1,386` | `verified`: `0`.
- `origin`: `ai_assisted`: `14,972` | `human`: `19`.
- `exam_tracks` missing: `0`.
- Undated questions (`year` missing/null): `21`.

---

## 5. Stale Documentation & Internal Manifest Prose Drift

Every discrepancy below was confirmed directly against disk at `e01a1be`:

| File & Line(s) | Current Stale / Contradictory Text | Actual Disk State (`e01a1be`) | Severity |
| --- | --- | --- | --- |
| `data/manifest.json` (`tiers[other_samhita].note`) | Says `Rasaratnakara Rasayana-khanda only (8 upadeshas, PARTIAL work)`, `Ayurvedasutram chapters 1-5 of 16 (PARTIAL)`, and **`Ashtanga Nighantu not imported (1973 Sharma edition rights)`** | `RK`: `38` ch / `3,790` records; `AY`: `16` ch / `1,321` records; `AN`: `1` ch / `408` records **IS imported** right below in `tiers[other_samhita].works`! | HIGH |
| `data/manifest.json` (`tiers[other_samhita].works`) | `rasaratnakara` says `8/8 upadeshas, 1,040 records`; `ayurvedasutram` says `chapters 1-5 of 16 only, 460 sutras`; `ashtanga-nighantu` says `407 records` | `RK`: `38` ch / `3,790` records; `AY`: `16` ch / `1,321` records; `AN`: `408` records | HIGH |
| `data/qbank/manifest.json` (top level) | Missing `total_questions` key | Sum of `shards[].question_count` = `14,991` | MEDIUM |
| `README.md:17` | `Rasaratnakara (RK): PARTIAL Rasayana-khanda, 8 upadeshas · 1,040 draft records` | `38` chapters · `3,790` draft records | MEDIUM |
| `README.md:18` | `Ayurvedasutram (AY): PARTIAL — chapters 1–5 of 16 only · 460 draft sutras` | `16` chapters · `1,321` draft sutras | MEDIUM |
| `docs/LICENSING.md:41,83` | `64` shards / `6,491` items (`6,173` draft, `125` disputed, `193` retired, `556` linked) | `139` shards / `14,991` items (`13,476` draft, `129` disputed, `1,386` retired, `1,275` linked) | HIGH |
| `NOTICE:169,177` | `64` Shards, `6,491` Items (`6,173` draft, `125` disputed, `193` retired) | `139` shards, `14,991` items (`13,476` draft, `129` disputed, `1,386` retired) | HIGH |
| `docs/android-corpus-contract.md:306-311` | `PWA v3.43.0`, **`21` texts**, `64` Q-Bank shards / `6,491` questions / `556` linked | `v3.50.1`, **`22` texts**, `139` shards / `14,991` questions / `1,275` linked | HIGH |
| `docs/pyq-verse-linking.md:10-21` | `v3.41.0`, `6,491` questions / `64` shards / `713` linked (`11.0%`), `334` chapters | `v3.50.1`, `14,991` questions / `139` shards / `1,275` linked (`8.5%`), `459` chapters | HIGH |
| `docs/pyq-verse-linking.md:147-148` | **`"Kashyapa Samhita is not in the corpus"`** | `KS` IS in the corpus (`76` chapters / `3,571` draft records) | HIGH |

*(Note: `README.md:12`, `README.md:23–25`, and `README.md:27` match disk accurately.)*

---

## 6. Recommended Stage 2 Follow-Ups (Not Executed Here)

1. Add top-level `total_questions` to `data/qbank/manifest.json` (generated by manifest updater).
2. Refresh `data/manifest.json` `tiers` prose (`RK`, `AY`, `AN`) so it does not contradict `granthas` or `works`.
3. Refresh `README.md:17–18`, `docs/LICENSING.md`, `NOTICE`, `docs/android-corpus-contract.md`, and `docs/pyq-verse-linking.md` from live manifest counts (automated check proposed in `DATA_INTEGRITY_CI_PROPOSAL.md`).
4. Backfill structured `licence` metadata on chapter JSONs (keeping `source_edition` verbatim) in a dedicated provenance PR.
