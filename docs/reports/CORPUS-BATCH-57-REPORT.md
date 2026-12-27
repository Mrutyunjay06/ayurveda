# Corpus Batch 57 Report — Charaka Siddhisthana Ch. 9–12 (Trimarmiya, Basti, Phalamatrasiddhi, Uttarabasti Siddhi) — Charaka complete 120/120

Date: 2026-12-25. Status: complete drafts, held locally (not pushed). Brihat Trayi only tonight per owner.

## Chapters added
- `data/samhita/charaka/siddhisthana/chapter-09.json` — Trimarmiyasiddhyadhyaya, **119/119** (Gadya vv.1–8; Padya vv.9–119), IDs `CS.SI.9.<verse>`.
- `data/samhita/charaka/siddhisthana/chapter-10.json` — Bastisiddhyadhyaya, **48/48** (Gadya vv.1–2; Padya vv.3–48), IDs `CS.SI.10.<verse>`.
- `data/samhita/charaka/siddhisthana/chapter-11.json` — Phalamatrasiddhyadhyaya, **37/37** (Gadya vv.1–2; Padya vv.3–37), IDs `CS.SI.11.<verse>`.
- `data/samhita/charaka/siddhisthana/chapter-12.json` — Uttarabastisiddhyadhyaya, **55/55** (Gadya vv.1–2, 14–19; Padya vv.3–13, 20–55), IDs `CS.SI.12.<verse>`.

Manifest: siddhisthana (code **SI**, order 8, 12 chapters) now **12/12**. Corpus **9,293 → 9,552 shlokas** (+259), 125 chapter files.

## Siddhisthana and Charaka totals
- Siddhisthana: **12/12 chapters, 701 verses** (61+28+71+56+19+95+66+46+119+48+37+55).
- Charaka Samhita: **120/120 chapters, 9,540 verses** — Sutrasthana 30/1,952; Nidanasthana 8/247; Vimanasthana 8/355; Sharirasthana 8/425; Indriyasthana 12/378; Chikitsasthana 30/5,104; Kalpasthana 12/378; Siddhisthana 12/701. (Corpus total 9,552 includes 12 sample verses of other granthas.)
- All 9,540 Charaka verses remain `verification_status: draft`; nothing is print-verified.

## Method (SARIT-boundary alignment, as batches 36–56)
Mula from caraka.net API `/api/v1/chapter/8/9` (33 grouped entries), `/8/10` (22), `/8/11` (9), `/8/12` (28), retrieved live 2026-12-25 (HTTP 200); verse boundaries/numbering cross-checked against SARIT TEI NSP 1941 (`carakasamhita.xml`, Ca.8.9.1–119, Ca.8.10.1–48, Ca.8.11.1–37, Ca.8.12.1–55, retrieved live 2026-12-25 via github.com/sarit/SARIT-corpus; vedicsamhita.in `/ayurveda/caraka/8/9`–`/8/12` also retrieved). Caraka.net pada segments (234/95/72/112) assigned sequentially to SARIT verse segment counts (234/95/72/114); pada breaks at danda positions. Translations/commentary not copied.

## Numbering / boundary decisions
- SARIT/NSP numbering adopted: SI.9 **119**, SI.10 **48**, SI.11 **37**, SI.12 **55** verses.
- **SI.12.55 SARIT supply (1 verse):** absent from caraka.net, whose numbering ends at 54. Supplied from SARIT TEI Ca.8.12.55, the parenthetical closing verse (*siddhisthāne 'aṣṭame prāpte tasmin dṛḍhabalena tu/ siddhisthānaṃ svasiddhyarthaṃ samāsena samāpitam//)*, Dridhabala completing Siddhisthana), Devanagari as in the SARIT-derived vedicsamhita.in record; flagged per-verse and in `source_edition`. No other verse absent from caraka.net; no other SARIT supply needed.
- **SI.12.14:** SARIT TEI splits the prose as subrecords Ca.8.12.14-1 to 14-9 with no plain Ca.8.12.14 record (likewise 15/16/18/19 carry subrecords); text taken from caraka.net entry 13-14 and retained as verse 14 per NSP numbering, noted on the verse.
- SARIT assigns the summary-rubric `<p>` the first summary verse's number (Ca.8.9.9 *bhavanti cātra ślokāḥ*, Ca.8.9.118 *tatra ślokau*, Ca.8.10.46 *tatra ślokāḥ*, Ca.8.12.20 *bhavanti cātra*, Ca.8.12.24 *tatra ślokāḥ*) with the following unnumbered `<lg>` as that verse; SI.11 rubric *tatra ślokaḥ* is an unnumbered `<p>` before v.37. Rubrics retained in Devanagari with `---`, stripped from transliteration, uncounted (rubric verses classed Padya).
- **Boundary shifts vs caraka.net grouping:** grouped-entry boundaries frequently fall half a verse later than SARIT boundaries (e.g. SI.9 entry 49 carries the second line of SARIT v.49 plus the first line of v.50; SI.10 entry 6-7 carries the first line of v.8, entry 37 the first line of v.38; SI.12 entries 29/30/33/34/45/46/51 each straddle SARIT verses). Verses rejoined/split per SARIT pada segments; apart from SI.12.55 no text absent.
- Three-pada-line verses retained as sourced in both sources: SI.9.13 (parenthetical half-verse between main lines), SI.10.43, SI.12.48. Parenthetical second lines SI.10.27, SI.10.35 retained. SI.9.96 parenthesis placement differs by segment (caraka.net closes `)` at end of first line, SARIT opens second line with `)`); caraka.net retained, noted.
- Noted verses: SI.9 59, SI.10 24, SI.11 24, SI.12 21 — SARIT-divergence notes (caraka.net retained, none emended; almost all avagraha-spacing, e.g. SI.9.14 `soapatantrakaḥ` vs SARIT `so 'apatantrakaḥ`, SI.10.19 `bilvoagnimanthaḥ` vs SARIT `bilvo 'agnimanthaḥ`, SI.11.3 `munayoabhyupāgaman` vs SARIT `munayo 'abhyupāgaman`, SI.12.52 `soarthajñaḥ` vs SARIT `so 'arthajñaḥ`) plus rubric/marker/supply notes. SARIT `&` marker divergences throughout; `++` at SI.11.22 (`tathā++āḍhakadvayaṃ`), SI.11.30 (`sadā++āturāśca`). Retained as sourced (caraka.net form) and noted per verse. Normalized streams (avagraha expanded, `&`/`+` markers removed) are otherwise identical between the two sources in all four chapters.
- `!` markers at SI.9.3 and SI.10.3 are present in **both** caraka.net and SARIT; retained as sourced and noted.
- Meter Gadya for prose records (SI.9 vv.1–8; SI.10/11 vv.1–2; SI.12 vv.1–2, 14–19), generic Padya otherwise (not individually scanned).
- Fidelity: output IAST stream = caraka.net IAST stream exactly minus stripped rubric tokens (SI.9 1,106 = 1,111−5; SI.10 349 = 351−2; SI.11 350 = 352−2; SI.12 826 = 822−4 rubric +8 supplied v.55 tokens); output Devanagari stream = caraka.net Devanagari exactly with `/`→`।`, `//`→`॥` (1,111/351/352 tokens; SI.12 832 = 822 +10 supplied v.55 tokens). No caraka.net token dropped or added otherwise.
- CSO cross-check not performed this batch (SARIT used as boundary source); live re-check queued, stated in files.
- Licensing flag in all four files (CSO CC BY-NC-SA vs repo CC-BY-SA-4.0; SARIT CC BY-SA 3.0; re-verify NSP/SARIT before verified/public).

## Validation
- `npm run manifest:update` (re-run at end) → 125 chapter files, 9,552 shlokas indexed; siddhisthana 12/12, charaka 120/120.
- `npm run validate` → **PASS: Corpus valid (125 chapters, 9552 shlokas: 0 verified, 9552 draft) · Q-Bank valid (3 shards, 21 questions).**
- `node tests/run-tests.mjs` → **28 passed.**

## Gaps / next
- Draft only, no NSP print verification, generic Padya meters, no translation in these chapters. SI.12.55 SARIT-supplied verse, SI.12.14 prose numbering, three-line/parenthetical verses (SI.9.13/96, SI.10.27/35/43, SI.12.48), `++` readings, and divergence-noted verses to spot-check against NSP print at verification pass.
- Held locally for Siddhisthana mega-landing. Files: chapter-09.json, chapter-10.json, chapter-11.json, chapter-12.json, data/manifest.json, data/qbank/manifest.json, this report (plus batches 55–56 chapter files/reports if not yet landed).
- **Charaka Samhita corpus complete: 120/120 chapters, 9,540 draft verses.** Next in Brihat Trayi order per resources audit: Ashtanga Hridaya via SARIT TEI, then Sushruta.
