# Corpus Batch 56 Report — Charaka Siddhisthana Ch. 5–8 (Netrabasti, Vamana-Virechana, Basti Vyapat, Prasrita Yogiya Siddhi)

Date: 2026-12-25. Status: complete drafts, held locally (not pushed). Brihat Trayi only tonight per owner.

## Chapters added
- `data/samhita/charaka/siddhisthana/chapter-05.json` — Netrabastivyapatsiddhyadhyaya, **19/19** (Gadya vv.1–2; Padya vv.3–19), IDs `CS.SI.5.<verse>`.
- `data/samhita/charaka/siddhisthana/chapter-06.json` — Vamanavirecanavyapatsiddhyadhyaya, **95/95** (Gadya vv.1–2; Padya vv.3–95), IDs `CS.SI.6.<verse>`.
- `data/samhita/charaka/siddhisthana/chapter-07.json` — Bastivyapatsiddhyadhyaya, **66/66** (Gadya vv.1–2; Padya vv.3–66), IDs `CS.SI.7.<verse>`.
- `data/samhita/charaka/siddhisthana/chapter-08.json` — Prasritayogiyasiddhyadhyaya, **46/46** (Gadya vv.1–2; Padya vv.3–46), IDs `CS.SI.8.<verse>`.

Manifest: siddhisthana (code **SI**, order 8, 12 chapters) now **8/12**. Corpus **9,067 → 9,293 shlokas** (+226), 121 chapter files. Charaka 116/120 chapters (Siddhisthana 9–12 remains).

## Method (SARIT-boundary alignment, as batches 36–55)
Mula from caraka.net API `/api/v1/chapter/8/5` (13 grouped entries), `/8/6` (42), `/8/7` (19), `/8/8` (25), retrieved live 2026-12-25 (HTTP 200); verse boundaries/numbering cross-checked against SARIT TEI NSP 1941 per-verse records (`carakasamhita.xml`, Ca.8.5.1–19, Ca.8.6.1–95, Ca.8.7.1–66, Ca.8.8.1–46, retrieved live 2026-12-25). Caraka.net pada segments (36/188/130/89) assigned sequentially to SARIT verse line counts; pada breaks at danda positions. Translations/commentary not copied.

## Numbering / boundary decisions
- SARIT/NSP numbering adopted: SI.5 **19**, SI.6 **95**, SI.7 **66**, SI.8 **46** verses.
- **Boundary shifts vs caraka.net grouping:** caraka.net grouped-entry boundaries frequently fall half a verse later than SARIT boundaries (e.g. SI.5 entry 9 carries the first line of SARIT v.10, entry 10-11 the second line of v.10 plus v.11 lines; similarly throughout SI.6–8). Verses rejoined/split per SARIT pada segments; no text absent, **no SARIT supply needed** in any of the four chapters — normalized streams are identical apart from avagraha spacing, SARIT `&`/`+`/`++` markers, and rubrics.
- SARIT assigns the summary-rubric `<p>` the first summary verse's number (Ca.8.6.94 *tatra ślokau*, Ca.8.7.66 *tatra ślokaḥ*, Ca.8.8.43 *bhavanti cātra ślokāḥ*, Ca.8.8.46 *tatra ślokaḥ*) with the following unnumbered `<lg>` as that verse; SI.5 rubric unnumbered before v.19. Rubrics retained in Devanagari with ` --- `, stripped from transliteration, uncounted (summary verses classed Padya).
- SI.8.44 is a single SARIT `<l>` line (arya summary verse), retained as one pada line, noted.
- Noted verses: SI.5 10, SI.6 48, SI.7 34, SI.8 27 — SARIT-divergence notes (caraka.net retained, none emended; avagraha-spacing, e.g. SI.5.12 `vāapi` vs SARIT `vā 'api`, SI.6.1 `athāato` vs SARIT `athā 'ato`, SI.7.7 `śītoalpa-` vs SARIT `śīto+&alpa-`, SI.8.26 `vāāme` vs SARIT `vā++āme`) plus rubric/marker notes. SARIT `&` marker divergences throughout (e.g. SI.5.1 `&netrabasti-`, SI.6.95 `&etā`/`ārogyārthī&`, SI.7.44 `&mārgair`/`mūrdhni&`, SI.8.1 `&prāsṛta-`); `++` at SI.6.45/90, SI.8.26/28; `+&` at SI.7.7/55. Retained as sourced (caraka.net form) and noted per verse.
- `!` markers at SI.6.4, 6, 7, 8, 9, 13 are present in **both** caraka.net and SARIT; retained as sourced and noted.
- Readings shared by both sources retained unemended, e.g. SI.6.9 `nātisnighda-`, SI.6.16 `nidyāt`, SI.6.22 `ālāghavāt-`, SI.6.51 `maghurai-`, SI.6.63 `tatahā`, SI.6.70 `tīkṣaṇaṃ`, SI.7.65 `nirūko`, SI.8.12 `amedanaḥ`, SI.8.14 `ete salavaṇāḥ koṣṇā nirūhāḥ prasṛtairnava` (nine prasrita). SARIT SI.5.15 has replacement characters in `kaṣ��ya-`; caraka.net `kaṣāya-` retained.
- Meter Gadya vv.1–2, generic Padya otherwise (not individually scanned).
- Fidelity: output IAST stream = caraka.net IAST stream exactly minus stripped rubric tokens (SI.5 149, SI.6 789, SI.7 496, SI.8 333 tokens); output Devanagari stream = caraka.net Devanagari exactly with `/`→`।`, `//`→`॥` (151/791/498/338 tokens incl. rubric tokens). No caraka.net token dropped or added otherwise.
- CSO cross-check not performed this batch (SARIT used as boundary source); live re-check queued, stated in files.
- Licensing flag in all four files (CSO CC BY-NC-SA vs repo CC-BY-SA-4.0; SARIT CC BY-SA 3.0; re-verify NSP/SARIT before verified/public).

## Validation
- `npm run manifest:update` (re-run at end) → 121 chapter files, 9,293 shlokas indexed; siddhisthana 8/12.
- `npm run validate` → **PASS: Corpus valid (121 chapters, 9293 shlokas: 0 verified, 9293 draft) · Q-Bank valid (3 shards, 21 questions).**
- `node tests/run-tests.mjs` → **28 passed.**

## Gaps / next
- Draft only, no NSP print verification, generic Padya meters, no translation in these chapters. Divergence-noted verses, SI.6 `!`-marker verses, SI.8.44 single-line shape, and boundary-shift verses to spot-check against NSP print at verification pass.
- Held locally for Siddhisthana mega-landing. Files: chapter-05.json, chapter-06.json, chapter-07.json, chapter-08.json, data/manifest.json, data/qbank/manifest.json, this report (plus batches 55 chapter files/report if not yet landed).
- Next: SI.9 Trimarmiya, SI.10 Basti Siddhi, SI.11 Phala Matra, SI.12 Uttara Basti Siddhi closes Charaka Samhita 120/120.
