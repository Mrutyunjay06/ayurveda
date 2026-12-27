# Corpus Batch 30 Report — Charaka Indriyasthana Ch. 3–4

Date: 2026-12-25. Status: complete drafts, held locally for Indriyasthana mega-batch landing (not pushed).

## Chapters added
- `data/samhita/charaka/indriyasthana/chapter-03.json` — Parimarshaniyamindriyadhyaya, **7/7** (Gadya vv.1–2, 4–6; Padya vv.3, 7), IDs CS.IN.3.x
- `data/samhita/charaka/indriyasthana/chapter-04.json` — Indriyanikamindriyadhyaya, **27/27** (Gadya vv.1–2, Padya vv.3–27), IDs CS.IN.4.x

Manifest: indriyasthana (code IN, 12 chapters) now 4/12. Corpus **3,040 → 3,074 shlokas**, 63 chapter files. Charaka 58/120 chapters.

## Provenance
- Mula only from caraka.net API `/api/v1/chapter/5/3` (7 grouped entries) and `/5/4` (18 grouped), live HTTP 200, 2026-12-25. Translations/commentary not copied.
- Counts 7/27 per SARIT TEI NSP 1941 via nighantu.ageayurveda.com (live, "runs to 7/27 verses").
- CSO cross-check via cached crawls (Ch.3 Parimarshaneeyamindriyam Adhyaya crawled 2026-12-23, Ch.4 Indriyaneeka crawled 2026-12-24) — numbering/readings only, no mula copied.
- Licensing flag in both files (CSO CC BY-NC-SA vs repo CC-BY-SA-4.0; SARIT CC BY-SA 3.0; re-verify NSP/SARIT before verified/public).
- No truncated verses; no SARIT supply needed.

## Boundary decisions
- Ch.3: 7 grouped entries = 7 verses, no splits; vv.4–6 are long prose units with internal single-danda sentence breaks retained (CSO ||4||, ||6||).
- Ch.4: grouped entries 3-4, 5-6, 13-18, 19-20, 24-25 split at `//` boundaries → 27 verses.
- Rubrics (`tatra ślokaḥ` IN.3.7, IN.4.27) retained in Devanagari with ` --- `, stripped from IAST, uncounted.
- No colophon in either caraka.net API entry; noted in final-verse notes, colophon excluded if present in print, to verify vs NSP 1941.
- Fidelity: Devanagari word multiset source = output both chapters (190 / 239 words, zero diff).

## Flagged readings (source retained, none emended)
- IN.3: 5 verses noted. E.g. v.3 `sparśoṣvapi` (CSO sparśeṣvapi), v.4 `parimarśayedvāanyena` / `sraṃsabharaṃśa-` (CSO -vā'nyena / sraṃsabhraṃśa-), v.5 `tadvyāsatoanu-` / `puruṣoacirāt` (CSO avagraha forms), v.6 split `dṛṣṭi ke` and `śy āvatāmra-`, v.7 `saṃmoham` (CSO sammoham).
- IN.4: 13 verses noted. E.g. v.3 `bhiṣaṅnānam-` (CSO bhiṣaṅmānam), v.6 `vibodhata` (CSO nibodhata), v.12 `marīvcīna-` (CSO marīcīna-), v.17 `visaṃkhya-` (CSO visaṅkhya-), v.20 `parivārjayet` (CSO parivarjayet), v.21 Devanagari replacement characters in गन्धानां (IAST intact), v.24 `indiyaiḥ` (expected indriyaiḥ), v.26 `svasthāḥ` / `indiyārtheṣu` / `yeasadvbahuśaḥ` (CSO asvasthāḥ / indriyārtheṣu / ye'sadbahuśaḥ), recurring no-avagraha joins.
- Generic Padya meter (unscanned), as in earlier batches.

## Validation
- `npm run manifest:update` → 63 chapter files, 3,074 shlokas indexed; indriyasthana 4/12.
- `npm run validate` → **PASS: Corpus valid (63 chapters, 3074 shlokas: 0 verified, 3074 draft) · Q-Bank valid (3 shards, 21 questions).**
- `node tests/run-tests.mjs` → **28 passed.**

## Gaps / next
- Draft only, no NSP print verification, generic meters, no translation.
- Held locally for Indriyasthana mega-batch landing (parent pushes + merges; suggest APP_VERSION bump then). Files: chapter-03.json, chapter-04.json, data/manifest.json, data/qbank/manifest.json, this report.
- Next: IN.5 Purvarupiya + IN.6 Katamanishaririya, accumulating to Indriyasthana 12/12.
