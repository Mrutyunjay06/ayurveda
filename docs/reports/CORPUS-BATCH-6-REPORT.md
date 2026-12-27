# Corpus Batch 6 Report — 25 Dec 2026

Branch: `data/corpus-batch-1` (PR #1; parent agent pushes — this batch not pushed by worker).

## What was completed
- **`data/samhita/charaka/sutrasthana/chapter-10.json`** — Mahachatushpadadhyaya, **complete 24/24**, `is_sample_subset: false`, draft. Gadya prose vv.1–6, Padya vv.7–24 (generic meter, not scanned). Fourfold prognosis (sukha-sadhya, krichra-sadhya, yapya, pratyakhyeya) and criteria.
- **`data/samhita/charaka/sutrasthana/chapter-11.json`** — Tisraishaniyadhyaya, **complete 65/65**, `is_sample_subset: false`, draft. 33 Gadya prose units (1–8, 17, 27–46, 48–49, 54–55), 32 Padya (9–16, 18–26, 47, 50–53, 56–65). Three eshanas, pramanas/rebirth, eight triads.

Charaka Sutrasthana Ch.1–11 now complete as drafts. Corpus: **537 → 626 shlokas**, 16 chapter files.

## Source provenance
- Ch.10: Charaka Samhita Online, Mahachatushpada Adhyaya (https://www.carakasamhitaonline.com//index.php/Mahachatushpada_Adhyaya, complete 1–24), IAST cross-check caraka.net/ch/1/10 (full chapter, boundaries agree), vedicsamhita.in/ayurveda/caraka/1/10 structure, verse count 24 per SARIT TEI NSP 1941 via nighantu.ageayurveda.com/text/charaka-samhita/sutrasthana/10/.
- Ch.11: Charaka Samhita Online, Tistraishaniya Adhyaya (https://www.carakasamhitaonline.com/index.php/Tistraishaniya_Adhyaya, complete 1–65), IAST cross-check caraka.net/ch/1/11 (full chapter, boundaries agree; groups some verse pairs as single records), vedicsamhita.in/ayurveda/caraka/1/11 structure, verse count 65 per SARIT TEI NSP 1941 via nighantu.ageayurveda.com/text/charaka-samhita/sutrasthana/11/.
- Classical mula public domain; no modern translation/commentary copied. Licensing flag in both files: CSO CC BY-NC-SA vs repo CC-BY-SA-4.0 — re-verify against NSP 1941 print / SARIT (CC BY-SA) before verified status or public release. SARIT TEI not fetched directly; counts via nighantu pages citing it.

## Numbering / boundary decisions
- Ch.10: rubrics `bhavanti cātra-` (before vv.7–8) and `tatra ślokau-` (before vv.23–24) and colophon excluded from count (noted on vv.7, 23). v.19 split across two CSO headings combined as one verse, matching caraka.net 1.10.19-20 and Vedic Samhita — flagged per-verse. Long prose vv.4–5 single lines, word-spacing normalized, readings retained.
- Ch.11: long prose (esp. v.37 sense-contact catalogue, vv.30, 33, 39, 48–49, 54–55) single numbered units; quoted verse inside v.6 kept inside prose unit; prose leads kept as first line of numbered unit (vv.9, 18, 50). Rubrics `bhavati cātra-` (v.47), `bhavanti cātra-` (vv.56–63), `tatra ślokau-` (vv.64–65) and colophon excluded (noted per-verse).

## Validation
- `npm run manifest:update` → `Updated data/manifest.json: 16 chapter files, 626 shlokas indexed.` (qbank manifest regenerated, 21 questions)
- `npm run validate` → `PASS: Corpus valid (16 chapters, 626 shlokas: 0 verified, 626 draft) · Q-Bank valid (3 shards, 21 questions: 0 verified, 21 draft, 2 ai_assisted).`
- Warnings expected: all draft pending manual edition verification.

## Uncertain readings flagged (per-verse notes in files)
- Ch.10 (9 verses noted): substantive v.3 `bhiṣajo bhāṣante` (CSO) vs caraka.net `bheṣajo bhāṣante`; v.5 CSO corrupt glyphs at `tadanupapannaṃ` restored from CSO transliteration + caraka.net, `sampūrṇa-` vs `saṃ-` forms; v.17 avagraha variant; orthographic anusvara/homorganic-nasal vv.4, 8, 20; boundary notes vv.7, 19, 23. CSO retained throughout.
- Ch.11 (27 verses noted): genuine variants vs caraka.net — v.3 prāṇaiṣaṇā/°ṇāḥ, v.12 dhātūnāṃ/dhātūṇāṃ, v.14 narṣayaḥ/narṣayāḥ, v.18 trikālam-/vikālam-, v.20 sa/sā nirucyate, v.24 parenthetical mathyamanthana(ka)manthāna-, v.30 iha kṛtasyāvāptiḥ/akṛtasyāvāptiḥ, v.31 phaladbījam/phalādbījam, v.37 rāśivarjyeṣu/rāśivarjyoṣu, v.42 parenthetical (kālaḥ)×2, v.48 rogamārgaḥ/°mārgāḥ. Rest orthographic anusvara variants (vv.9, 23, 24, 31, 39, 40, 45, 59), CSO corrupt-glyph restorations (vv.8, 17, 37, 44, 56), v.27 footnote marker omitted, v.41 single-danda normalised. CSO retained throughout.

## Known gaps
- Sushruta / Ashtanga Hridaya / Ashtanga Sangraha chapters still subsets; nothing verified anywhere; no translations/word-by-word; pada_breaks line-level; meters generic.
- Q-bank unchanged (21 questions).

## Recommended next batch
1. Charaka Sutrasthana Ch.12 Vatakalakaliyadhyaya + Ch.13 Snehadhyaya (closes Nirdesha Chatushka ch.9–12, opens Kalpana Chatushka).
2. Or Ashtanga Hridaya Sutrasthana 3–4 for dinacharya/ritucharya PYQ density.
3. Owner spot-check flagged readings (esp. CS.SU.10.3, CS.SU.10.19, CS.SU.11.18, CS.SU.11.30); decide licensing/verification path before public release.
