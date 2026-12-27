# Corpus Batch 20 Report — Charaka Nidanasthana Ch.7–8 (Nidanasthana complete)

Date: 25 Dec 2026. Held locally for mega-batch landing of whole Nidanasthana (not pushed; parent lands).

## Chapters added
- `data/samhita/charaka/nidanasthana/chapter-07.json` — Unmadanidanadhyaya, **24/24**, draft. Gadya prose vv.1–8, 10–18; Padya vv.9, 19–24. Note: 24 verses, not ~22 as initially expected — SARIT/NSP 1941 (live) and CSO numbering 1–24 agree; caraka.net 21 grouped entries (singles 1–18, 24; grouped 19-20, 21-23 split at anustubh boundaries, no `//` markers in this chapter's API entries). Five unmadas (vata, pitta, kapha, sannipata, agantuja), purvarupa, dosha-wise lakshana, agantuja causes/forms, sadhya-asadhya, summary.
- `data/samhita/charaka/nidanasthana/chapter-08.json` — Apasmaranidanadhyaya, **44/44**, draft. Gadya prose vv.1–11; Padya vv.12–44. Note: 44 verses, not ~19 — apasmara material ends v.15; vv.16–44 are the general nidana-theory appendix (nidanarthakara-roga, hetu/linga/shanti one-many, sadhyata, avastha) closing Nidanasthana. SARIT (live) confirms Ca Ni 8.1–8.44.

Devanagari + IAST + line-level pada_breaks, IDs CS.NI.7.x / CS.NI.8.x, schema/key order matching chapter-06.json, no translations copied. Corpus **2,143 → 2,211 shlokas** (+68), 43 chapter files.

## Nidanasthana totals (8/8 complete, all draft)
| Ch | Title | Verses |
|---|---|---|
| 1 | Jvaranidanadhyaya | 44 |
| 2 | Raktapittanidanadhyaya | 29 |
| 3 | Gulmanidanadhyaya | 18 |
| 4 | Pramehanidanadhyaya | 55 |
| 5 | Kushthanidanadhyaya | 16 |
| 6 | Shoshanidanadhyaya | 17 |
| 7 | Unmadanidanadhyaya | 24 |
| 8 | Apasmaranidanadhyaya | 44 |
| | **Total** | **247** |

Manifest: sutrasthana 30/30, nidanasthana 8/8; remaining Charaka sthanas 0 (vimana 8, sharira 8, indriya 12, chikitsa 30, kalpa 12, siddhi 12).

## Provenance
- Mula: caraka.net API `/api/v1/chapter/2/7` (21 grouped entries → 24) and `/2/8` (27 grouped entries → 44), retrieved live 25 Dec 2026. Counts 24/44 match SARIT TEI NSP 1941 via nighantu.ageayurveda.com nidanasthana/7/ and /8/ (both live).
- CSO cross-check: Ch.7 Unmada Nidana via cached crawl of 2026-12-25 only (direct curl failed; stated as cached in file, not claimed live), confirms numbering 1–24 incl. rubric verses 9, 19, 24. Ch.8 Apasmara Nidana retrieved live by curl (HTTP 200); confirms 1–44. No mula copied from CSO.
- Licensing flag in both files: mula public domain; CSO CC BY-NC-SA vs repo CC-BY-SA-4.0; re-verify vs NSP 1941 print / SARIT (CC BY-SA 3.0) before verified/public release.

## Boundary decisions
- Attached rubrics `bhavati cātra` (NI.7.9), `bhavanti cātra` (NI.7.19, NI.8.12), `tadyathā` (NI.8.17), `tatra ślokaḥ`/`tatra ślokāḥ` (NI.7.24, NI.8.42): retained in Devanagari with ` --- `, stripped from transliteration, excluded from count.
- NI.8.8 kept as one verse despite five internal `//` closures (dosha subsections (1)–(4) + closing line, per CSO `||8||`); internal dandas retained, pada_breaks 5 lines.
- NI.8.16 composite: half-verse `ityetadakhilenoktaṃ nidānasthānamuttamam` appended to v.15 in source joined to first segment of grouped 16–19 as one verse 16 (CSO numbers both halves 16); noted on vv.15–16.
- Colophons excluded, noted on final verses; NI.8.44 note includes sthana-closing `nidānasthānaṃ samāptam`.

## Flagged readings
Caraka.net retained throughout, none emended; expected/CSO forms in per-verse notes. NI.7: vv.4–8, 10, 11, 14–17, 20, 21, 24 noted (kṣigra-/kṣipra-, vīṇāveṃśa-, garbled Devanagari in vātonmādaliṅgāni v.7 with IAST intact, IAST encoding corruption v.14 with Devanagari intact, pañonmādā/pañconmādā, śleśo/kleśo, prāgrapaṃ/prāgrūpaṃ). NI.8: vv.4, 8, 9, 11, 13, 20, 22 (Latin Y in nYṇāṃ), 23, 34 noted, plus avagraha-as-a instances vv.1, 3, 6, 7, 8, 21, 24, 34.

## Validation
- `npm run manifest:update` → 43 chapter files, 2,211 shlokas indexed.
- `npm run validate` → **PASS: Corpus valid (43 chapters, 2211 shlokas: 0 verified, 2211 draft) · Q-Bank valid (3 shards, 21 questions).**
- `node tests/run-tests.mjs` → **28 passed.**

## Gaps / next
- Draft only, no NSP print verification, generic meters, no translation. CSO Ch.7 live re-check queued (cached crawl used).
- Nidanasthana complete 8/8 locally; ready for single mega-batch landing with batches 16–19. Next sthana: Vimanasthana (8 chapters).
