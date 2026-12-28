# Batch PYQ linker: dry run (2026-12-28, base v3.48.0)

Nothing under `data/` was changed. Approve the list below before running with `--write`.

| Exam | Total | Linked before | New auto | After approval | Candidates | Hints only | No match | Retired/disputed skipped |
|---|---|---|---|---|---|---|---|---|
| aiapget | 1030 | 232 | 1 | 233 | 141 | 183 | 367 | 106 |
| bhu-ret | 3100 | 161 | 2 | 163 | 224 | 219 | 2379 | 115 |
| state-psc | 10505 | 808 | 5 | 813 | 932 | 1287 | 6231 | 1242 |
| ugcnet | 200 | 32 | 0 | 32 | 41 | 3 | 122 | 2 |
| upsc | 156 | 42 | 3 | 45 | 44 | 11 | 56 | 0 |

## Proposed new links (needs expert review)

| Question | Prompt | Keyed answer | Verse |
|---|---|---|---|
| `Q.AIAPGET.2024.133327314` | ‘Mahagadam Mahavegamagnivachhighrakari’ is described by Charaka for in which of the following context. | Rakta pitta | `CS.CI.4.5` |
| `Q.BHU.RET.2021.RASASHASTRABHAISHJYAKALPANE.44` | "Murchhavyapattinashanam" is phalashruti of which samskara? | Utthapan | `RR.AD.8.65` |
| `Q.UPSC.2024.107` | According to Ācārya Caraka, “Satata Sandhi Śabdagāminaḥ”, is the characteristic of Vāta Prakṛti Puruṣa, due to | Viśada | `CS.VI.8.98` |
| `Q.MPPSC.SPECIALIST.2024.138` | आचार्य चरक के अनुसार, दिनचर्या प्रकरण में, ‘गुप्त्यावरणशंकरम्’ किसका लाभ है? | छत्र धारण | `CS.SU.5.101` |
| `Q.UPSC.2024.47` | Ācārya Vāgbhaṭṭa has mentioned “Buddhihṛdayendriyacittadhṛk”, as function of which one of the following Vāyu? | Prāṇa | `AH.SU.12.4` |
| `Q.RPSC.LECT.SHALYA.2021.52` | 'क्षाराद ................ गर्हीयान् क्रियासु व्याख्यातः, ................ रोगाणामपुनर्भावा ................' T | Agni | `SS.SU.12.3` |
| `Q.RPSC.LECT.SAMHITA.2025.123` | According to Sushruta, in fetus ' वीर्यमारोग्‍यं बलवर्णौ मेधा ...' are which type of factors (bhava)? | Satmyaja | `SS.SA.3.33` |
| `Q.BHU.RET.2021.VIKRITVIGYAN.41` | "Shubhovapyashubhobhaavah" is said in context of which Parikshyavishaya? | Anubandha | `CS.VI.8.74` |
| `Q.UPSC.2024.98` | In Suśruta Saṃhitā, “Ābhyantaragataiḥ Sāraiḥ” has been mentioned for which one of the following ? | Asthi | `SS.SA.5.21` |
| `Q.APPSC.MOAYURVEDA.2023.139` | Which Anushashtra is used in ‘Aaharyachhedyabhedyeshu’? | Nakha | `SS.SU.8.17` |
| `Q.GPSC.MOAYURVED.2025.18` | According to Charak Samhita,"Na Manyahanusangraha" is the benefit of which of the following Karma? | Karnatarpana | `CS.SU.5.84` |

## Limits
- Candidate ranking is weak: on already-linked questions the known verse was in the top 3 for 47 of 124 predictions. Never promote candidates without review.
- The automatic tiers predicted only 3 of the 302 benchmark questions (all correct), too few to estimate precision.
- Candidates and hints are reported only (`--report file.json`), not stored; storing them needs a schema and validator change.
- After `--write`, `tests/run-tests.mjs` expects exactly 1275 links and must be updated to 1286.
- Local embeddings (Tier 3 of the proposal) are not implemented.
