# Q-Bank Multi-Axis Index & Coverage Report (`v3.50.13`, Read-Only)

- **Generator:** `node scripts/build-qbank-axis-index.mjs --write-report docs/reports/qbank-axis-coverage-v3.50.13.md`
- **Mode:** Read-only (`0` shard mutations, `0` bulk `topic` tags applied, `0` `"verified"` items)
- **Taxonomy Reference:** `data/schema/topic-taxonomy.json` (`20` subject families locked)
- **Occurrences Contract:** `pyq_occurrences` reused exclusively (`14970` total occurrence rows; **`0` duplicate `occurrences` keys**)

## 1. Snapshot Totals

| Metric | Count |
| :--- | ---: |
| Shards | `139` |
| Total questions | `13579` |
| Verified items | `0` |
| Clean linked (in verse buckets) | `1252` |
| Excluded from verse buckets (`false_positive_ref`) | `22` |
| Unlinked (general / non-verse) | `12305` |
| Distinct Samhitas / Sthanas / Chapters / Verses | `18` / `45` / `459` / `996` |
| Distinct `source_ref` host buckets | `19` |

## 2. Linked vs. Unlinked per Exam

| Exam | Total | Linked (Clean) | FP Quarantined | Unlinked | `disputed` | `retired` | `pyq_occurrences` | Clean % Linked |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `aiapget` | 1030 | 232 | 0 | 798 | 113 | 13 | 1020 | 22.5% |
| `bhu-ret` | 1980 | 146 | 14 | 1820 | 0 | 20 | 3100 | 7.4% |
| `state-psc` | 10213 | 800 | 8 | 9405 | 15 | 964 | 10500 | 7.8% |
| `ugc-net` | 200 | 32 | 0 | 168 | 1 | 1 | 200 | 16.0% |
| `upsc` | 156 | 42 | 0 | 114 | 0 | 0 | 150 | 26.9% |

## 3. Top Unmapped Subjects (by Unlinked Count)

| Subject | Total | Linked (Clean) | FP Quarantined | Unlinked | % Unlinked | In `topic-taxonomy.json`? |
| :--- | ---: | ---: | ---: | ---: | ---: | :---: |
| `samhita-siddhanta` | 2791 | 277 | 0 | 2514 | 90.1% | Yes |
| `rasashastra-bhaishajya` | 1016 | 71 | 0 | 945 | 93.0% | Yes |
| `kayachikitsa` | 1118 | 178 | 0 | 940 | 84.1% | Yes |
| `rachana-sharira` | 956 | 71 | 0 | 885 | 92.6% | Yes |
| `shalya-tantra` | 978 | 128 | 0 | 850 | 86.9% | Yes |
| `agada-tantra` | 850 | 32 | 0 | 818 | 96.2% | Yes |
| `shalakya-tantra` | 869 | 65 | 0 | 804 | 92.5% | Yes |
| `panchakarma` | 779 | 116 | 0 | 663 | 85.1% | Yes |
| `prasuti-tantra` | 711 | 51 | 0 | 660 | 92.8% | Yes |
| `dravyaguna` | 677 | 78 | 0 | 599 | 88.5% | Yes |
| `kriya-sharira` | 630 | 62 | 0 | 568 | 90.2% | Yes |
| `swasthavritta` | 585 | 41 | 0 | 544 | 93.0% | Yes |
| `modern-psm-research` | 494 | 5 | 8 | 481 | 97.4% | Yes |
| `kaumarabhritya` | 435 | 13 | 0 | 422 | 97.0% | Yes |
| `roga-nidana` | 248 | 32 | 0 | 216 | 87.1% | Yes |
| `research-methodology` | 131 | 0 | 14 | 117 | 89.3% | Yes |
| `sangyaharan` | 120 | 3 | 0 | 117 | 97.5% | Yes |
| `vikriti-vigyan` | 120 | 8 | 0 | 112 | 93.3% | Yes |
| `siddhanta-darshan` | 60 | 10 | 0 | 50 | 83.3% | Yes |
| `brihat-trayi-core` | 5 | 5 | 0 | 0 | 0.0% | No |
| `swasthavritta-clinical` | 6 | 6 | 0 | 0 | 0.0% | Yes |

## 4. Clean Verse-Bucket Distribution by Samhita (Excluding `false_positive_ref`)

| Grantha Code | Unique Linked Questions |
| :--- | ---: |
| `CS` | 411 |
| `SS` | 346 |
| `AH` | 179 |
| `AS` | 120 |
| `SH` | 50 |
| `MN` | 32 |
| `RR` | 29 |
| `BP` | 26 |
| `CD` | 14 |
| `BH` | 13 |
| `SY` | 9 |
| `RN` | 8 |
| `KK` | 6 |
| `DN` | 4 |
| `MP` | 4 |
| `RA` | 3 |
| `AY` | 1 |
| `RH` | 1 |

## 5. Top 10 Chapters (Clean Verse Buckets)

| Chapter Ref | Unique Linked Questions |
| :--- | ---: |
| `CS.SU.4` | 28 |
| `CS.VI.8` | 25 |
| `CS.SU.1` | 20 |
| `CS.CI.1` | 16 |
| `CS.VI.5` | 16 |
| `CS.SU.26` | 15 |
| `CS.SU.25` | 14 |
| `SS.SA.6` | 13 |
| `SS.SU.15` | 13 |
| `SH.MA.2` | 12 |

## 6. Unlinked / General Breakdown & `source_ref` Coverage

| Bucket | Count |
| :--- | ---: |
| `eligible_classical_unlinked` | 10909 |
| `retired` | 967 |
| `grantha:modern` | 182 |
| `disputed` | 110 |
| `non_classical:research-methodology` | 109 |
| `non_classical:modern-psm-research` | 28 |
| `quarantined_fp:draft` | 14 |
| `quarantined_fp:retired` | 8 |

### Top 12 `source_ref` Host Buckets

| Source Bucket | Questions |
| :--- | ---: |
| `keralapsc.gov.in` | 5600 |
| `bhuonline.in` | 1980 |
| `rpsc.rajasthan.gov.in` | 1659 |
| `opsc.gov.in` | 1100 |
| `psc.ap.gov.in` | 600 |
| `mpsc.mizoram.gov.in` | 399 |
| `nta.ac.in` | 360 |
| `ntaexampapers.com` | 360 |
| `dsssb.delhi.gov.in` | 200 |
| `gpsc.gujarat.gov.in` | 200 |
| `mpsc.gov.in` | 200 |
| `nta.gov.in` | 200 |
