# Corpus Batch 46 Report — Charaka Chikitsasthana Ch. 22 (Trishna) + Ch. 23 (Visha)

Date: 2026-12-25. Status: complete drafts, held locally for Chikitsasthana second-half landing (CH.16–30; not pushed).

## Chapters added
- `data/samhita/charaka/chikitsasthana/chapter-22.json` — Trishnachikitsitadhyaya, **63/63** (3 Gadya vv.1, 2, 63; 60 Padya), IDs `CS.CI.22.<verse>`.
- `data/samhita/charaka/chikitsasthana/chapter-23.json` — Vishachikitsitadhyaya, **254/254** (4 Gadya vv.1, 2, 250, 254; 250 Padya), IDs `CS.CI.23.<verse>`.

Manifest: chikitsasthana (code **CI**, 30 chapters) now **23/30**. Corpus **6,714 → 7,031 shlokas**, 94 chapter files. Charaka 89/120 chapters.

## Method (SARIT-boundary alignment, as batches 36–45)
Mula from caraka.net API `/api/v1/chapter/6/22` (22 grouped verse entries + 1 colophons entry) and `/6/23` (49 grouped entries), retrieved live 2026-12-25; verse boundaries/numbering cross-checked against SARIT TEI NSP 1941 per-verse records (vedicsamhita.in `/ayurveda/caraka/6/22` 63 records, `/6/23` 254 records, retrieved live 2026-12-25). Caraka.net token stream aligned to SARIT boundaries. Translations/commentary not copied.

## Boundary / rubric decisions
- **CH.22 v.63 supplied in part:** absent from caraka.net verse entries; IAST from caraka.net colophons entry `6.22.END22` (IAST only), Devanagari supplied from SARIT TEI NSP 1941, flagged in verse notes and `source_edition`, same treatment as VI.7.8/SA.2.8/CH.6.61/CH.20.5. Summary rubric *tatra ślokaḥ* retained in Devanagari with `---`, stripped from transliteration, uncounted. Final iti colophon excluded, uncounted, noted at v.63.
- **CH.23 duplicate excluded:** caraka.net entry 6.23.229-241 repeats first half of v.242 twice before entry 6.23.242-249 gives its second half; one occurrence excluded per SARIT, noted at v.242 and in `source_edition`. No verses supplied in CH.23.
- CH.23 iti rubrics parenthesised at previous verse end, uncounted, noted: vv.60 (mṛtasaṃjīvana), 76 (gandhahastī), 94 (mahāgandhahastī), 104 (kṣārāgada), 122 (mūlaviṣaviśeṣāḥ proktāḥ — caraka.net after v.122, SARIT at head of v.123; noted at both), 218 (pañcaśirīṣa), 249 (ityamṛtaghṛtam). Summary rubrics retained in Devanagari with ` --- `, stripped from transliteration, uncounted: v.250 (*bhavanti cātra*), v.254 (*tatra ślokaḥ*), both Gadya per SARIT.
- Noted verses: CH.22 20 verses, CH.23 66 verses carry notes — SARIT-divergence notes (caraka.net retained; almost all avagraha/`++` spacing) plus supply/rubric/duplicate notes. No readings emended.
- Pada breaks from caraka.net danda positions; meter from SARIT prose/verse class (generic Padya otherwise, not individually scanned).
- Fidelity: CH.22 IAST token multiset exact (480/480, minus stripped rubric tokens), Devanagari exact (482/482 incl. supplied v.63 tokens, danda conversion excepted). CH.23 exact in both scripts modulo excluded duplicate half-verse (4 tokens), stripped summary-rubric tokens, and rubric parentheses.
- CSO cross-check not performed this batch (SARIT used as boundary source); live re-check queued, stated in files.
- Licensing flag in both files (CSO CC BY-NC-SA vs repo CC-BY-SA-4.0; SARIT CC BY-SA 3.0; re-verify NSP/SARIT before verified/public).

## Validation
- `npm run manifest:update` → 94 chapter files, 7,031 shlokas indexed; chikitsasthana 23/30.
- `npm run validate` → **PASS: Corpus valid (94 chapters, 7031 shlokas: 0 verified, 7031 draft) · Q-Bank valid (3 shards, 21 questions).**
- `node tests/run-tests.mjs` → **28 passed.**

## Gaps / next
- Draft only, no NSP print verification, generic Padya meters, no translation. Divergence-noted verses, supplied CH.22 v.63, and CH.23 v.242 duplicate decision to spot-check against NSP print at verification pass.
- Held locally for CH.16–30 landing. Files: chapter-22.json, chapter-23.json, data/manifest.json, data/qbank/manifest.json, this report.
- Next: CH.24 Madatyaya + CH.25 Dvivraniya onwards (second half CH.16–30).
