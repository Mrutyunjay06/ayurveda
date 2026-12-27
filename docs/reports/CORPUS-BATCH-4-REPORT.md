# Corpus Batch 4 Report — 25 Dec 2026

Branch: `data/corpus-batch-1` (PR #1; parent agent pushes — this batch not pushed by worker).

## What was completed
- **`data/samhita/charaka/sutrasthana/chapter-06.json`** — Tasyashitiyadhyaya, **complete 51/51**, `is_sample_subset: false`, draft. Meter: Gadya prose vv.1, 2, 4–7; Padya vv.3, 8–51 (generic, not scanned).
- **`data/samhita/charaka/sutrasthana/chapter-07.json`** — Na Vegandharaniyadhyaya, **complete 66/66**, `is_sample_subset: false`, draft. Meter: Gadya prose vv.1–2; Padya vv.3–66 (generic, not scanned).

Charaka Sutrasthana Ch.1–7 now complete as drafts (Swastha Chatushka 5–8: Ch.5–7 done, Ch.8 remaining). Corpus: **358 → 475 shlokas**, 12 chapter files.

## Source provenance
- Ch.6: Charaka Samhita Online, Tasyashiteeya Adhyaya (https://www.carakasamhitaonline.com//index.php/Tasyashiteeya_Adhyaya, vv.6–51 mula; vv.1–5 mula from older revision oldid=30249), IAST cross-check caraka.net/ch/1/6 (full chapter, boundaries agree), verse count 51 per SARIT TEI NSP 1941 via nighantu.ageayurveda.com/text/charaka-samhita/sutrasthana/6/.
- Ch.7: Charaka Samhita Online, Naveganadharaniya Adhyaya (https://www.carakasamhitaonline.com//index.php/Naveganadharaniya_Adhyaya, complete 1–66), cross-check vedicsamhita.in/ayurveda/caraka/1/7 (states Sanskrit from SARIT; typo-prone, CSO retained where differing), verse count 66 per SARIT TEI NSP 1941 via nighantu.ageayurveda.com/text/charaka-samhita/sutrasthana/7/. caraka.net/ch/1/7 not retrieved — not claimed in source_edition.
- Classical mula public domain; no modern translation/commentary copied. Licensing flag in both files: CSO CC BY-NC-SA vs repo CC-BY-SA-4.0 — re-verify against NSP 1941 print / SARIT (CC BY-SA) before verified status or public release. SARIT TEI itself not fetched directly in either chapter; counts via nighantu pages citing it.

## Numbering / boundary decisions
- Ch.6: prefatory bhavanti catra (v.8; caraka.net bhavati catra) and tatra ślokaḥ (v.51) excluded from mula; colophon excluded.
- Ch.7: three parenthetical verses source marks as later additions (svedāgamaḥ… after v.33; ativyavāya… and bālavṛddha… after v.35) recorded in notes, not counted (chapter-01.66 precedent), keeping SARIT total 66 — flag for NSP/SARIT kṣepaka check. tatra ślokaḥ rubric at v.63 not counted; summary vv.63–66.

## Validation
- `npm run manifest:update` → `Updated data/manifest.json: 12 chapter files, 475 shlokas indexed.` (qbank manifest regenerated, 21 questions)
- `npm run validate` → `PASS: Corpus valid (12 chapters, 475 shlokas: 0 verified, 475 draft) · Q-Bank valid (3 shards, 21 questions: 0 verified, 21 draft, 2 ai_assisted).`
- Warnings expected: all draft pending manual edition verification.

## Uncertain readings flagged (per-verse notes in files)
- Ch.6 (17 verses noted): mostly caraka.net apparent typos where CSO adopted (vv.7, 21, 23, 29, 35, 38, 40, 43, 50) and CSO garbles resolved via IAST/caraka.net (vv.21, 35, 49). Genuine variants for NSP 1941 check: v.9 saṃruddho/saṃrūddho, v.24 śaucavidhiṃ/śaucāvidhiṃ, v.30 caraka.net line duplicates v.31 (CSO adopted), v.37 anilaśāntaye/analaśāntaye, v.46 santaptaṃ/saṃtaptaṃ.
- Ch.7 (10 verses noted): v.8 stray Latin 's' in CSO Devanagari corrected per cross-check; variants v.4 na/nā, v.17 ādyaṃ/ādhyaṃ, v.43 malavṛddhiṃ/malabuddhiṃ, v.46 mādhavaprathame/mādhvaprathame, v.65 double avagraha, v.45 spacing normalised.

## Known gaps
- Sushruta / Ashtanga Hridaya / Ashtanga Sangraha chapters still subsets; nothing verified anywhere; no translations/word-by-word; pada_breaks line-level; meters generic.
- Q-bank unchanged (21 questions).

## Recommended next batch
1. Charaka Sutrasthana Ch.8 Indriyopakramaniyadhyaya (closes Swastha Chatushka), then Ch.9–10 (Nirdesha Chatushka).
2. Or Ashtanga Hridaya Sutrasthana 3–4 for dinacharya/ritucharya PYQ density.
3. Owner spot-check flagged readings; decide licensing/verification path before public release.
