# Corpus Batch 54 Report — Charaka Kalpasthana Ch. 11–12 (Saptala-Shankhini, Danti-Dravanti) — Kalpasthana complete

Date: 2026-12-25. Status: complete drafts, held locally for Kalpasthana mega-batch landing (not pushed).

## Chapters added
- `data/samhita/charaka/kalpasthana/chapter-11.json` — Saptalashankhinikalpadhyaya, **19/19** (Gadya vv.1–2; Padya vv.3–19), IDs `CS.KA.11.<verse>`.
- `data/samhita/charaka/kalpasthana/chapter-12.json` — Dantidravantikalpadhyaya, **107/107** (Gadya vv.1–2; Padya vv.3–107), IDs `CS.KA.12.<verse>`.

Manifest: kalpasthana (code **KA**, 12 chapters) now **12/12 — Kalpasthana complete**. Corpus **8,725 → 8,851 shlokas** (+126), 113 chapter files. Charaka 108/120 chapters (Siddhisthana 12 remains).

## Kalpasthana totals
| Ch. | Title | Verses |
|---|---|---|
| 1 | Madanakalpadhyaya | 30 |
| 2 | Jimutakakalpadhyaya | 15 |
| 3 | Ikshvakukalpadhyaya | 23 |
| 4 | Dhamargavakalpadhyaya | 20 |
| 5 | Vatsakakalpadhyaya | 12 |
| 6 | Kritavedhanakalpadhyaya | 14 |
| 7 | Shyamatrivritkalpadhyaya | 80 |
| 8 | Chaturangulakalpadhyaya | 18 |
| 9 | Tilvakakalpadhyaya | 18 |
| 10 | Sudhakalpadhyaya | 22 |
| 11 | Saptalashankhinikalpadhyaya | 19 |
| 12 | Dantidravantikalpadhyaya | 107 |
| **Total** | **12/12 chapters** | **378** |

## Method (SARIT-boundary alignment, as batches 36–53)
Mula from caraka.net API `/api/v1/chapter/7/11` (9 grouped entries) and `/7/12` (50 grouped entries), retrieved live 2026-12-25 (HTTP 200); verse boundaries/numbering cross-checked against SARIT TEI NSP 1941 per-verse records via vedicsamhita.in `/ayurveda/caraka/7/11` (19 records) and `/7/12` (107 records), retrieved live 2026-12-25. Caraka.net token stream (IAST and Devanagari counts identical per chapter: KA.11 142, KA.12 943) aligned token-by-token to SARIT verse boundaries (avagraha-merged tokens counted once); pada breaks at SARIT danda positions. Translations/commentary not copied.

## Numbering / boundary decisions
- SARIT/NSP numbering adopted: KA.11 **19**, KA.12 **107** verses; caraka.net labels agree. No verse absent from caraka.net; **no SARIT supply needed** — normalized token streams of the two sources are identical apart from avagraha spacing and the SARIT `++` marker at KA.12.33.
- KA.12.3 four pada lines under one SARIT number retained as sourced (parenthetical synonym half-verse vv.3c–d). KA.12.36–39 parenthetical summary enumeration retained as sourced, opening at v.36 and closing at v.39.
- KA.12 straddles: caraka.net grouped-entry boundaries fall inside vv.47–49 (entries 47/48/49-50), v.53 (entries 51-52/53-56), and v.98 (entries 87-97/98-99); verses rejoined/split per SARIT, noted on vv.47, 48, 49, 53, 98.
- Rubrics retained in Devanagari with ` --- `, stripped from transliteration, uncounted: *tatra ślokau* KA.11.18 and KA.12.106, *tatra ślokāḥ* KA.12.36, *bhavanti cātra* KA.12.43 (summary verses classed Padya).
- Noted verses: KA.11 5, KA.12 26 — SARIT-divergence notes (caraka.net retained, none emended; all avagraha-spacing, e.g. KA.11.3 `yavatiktāakṣi(kṣa)pīḍakaḥ` vs SARIT `yavatiktā 'kṣi(kṣa)pīḍakaḥ`, KA.11.18 `taileaṣṭau` vs SARIT `taile 'ṣṭau`, KA.12.32 `lipteariṣṭoanilaśleṣma-` vs SARIT `lipte 'riṣṭo 'nilaśleṣma-`, KA.12.61 `vāapi`/`bheṣajeanyat-`, KA.12.69 `durbaloapi`/`bahuśoalpaśaḥ`) plus rubric/boundary notes. Sole non-spacing divergence: KA.12.33 caraka.net `kāryoājaśṛṅgyā` vs SARIT `kāryo++ājaśṛṅgyā` (`++` marker in SARIT), retained as sourced and noted.
- Meter Gadya vv.1–2, generic Padya otherwise (not individually scanned).
- Fidelity: output Devanagari token multiset = caraka.net token multiset exactly (KA.11 142, KA.12 943); output IAST = caraka.net minus stripped rubric tokens only (KA.11 140, KA.12 937; SARIT IAST token counts 147/963 differ by avagraha token splits). No caraka.net token dropped or added otherwise.
- CSO cross-check not performed this batch (SARIT used as boundary source); live re-check queued, stated in files.
- Licensing flag in both files (CSO CC BY-NC-SA vs repo CC-BY-SA-4.0; SARIT CC BY-SA 3.0; re-verify NSP/SARIT before verified/public).

## Validation
- `npm run manifest:update` (re-run at end) → 113 chapter files, 8,851 shlokas indexed; kalpasthana 12/12.
- `npm run validate` → **PASS: Corpus valid (113 chapters, 8851 shlokas: 0 verified, 8851 draft) · Q-Bank valid (3 shards, 21 questions).**
- `node tests/run-tests.mjs` → **28 passed.**

## Gaps / next
- Draft only, no NSP print verification, generic Padya meters, no translation in these chapters. Divergence-noted verses, KA.12.3/KA.12.36–39 parenthetical shapes, KA.12.33 `++` reading, and straddle verses to spot-check against NSP print at verification pass.
- Held locally for Kalpasthana mega-landing. Files: chapter-11.json, chapter-12.json, data/manifest.json, data/qbank/manifest.json, this report (plus batches 51–53 chapter files/reports if not yet landed).
- Next: Siddhisthana (12 chapters) closes Charaka Samhita 120/120.
