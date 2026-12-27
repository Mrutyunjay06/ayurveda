# Corpus Batch 29 Report — Charaka Indriyasthana Ch. 1–2

Date: 2026-12-25. Status: complete drafts, held locally for Indriyasthana mega-batch landing (not pushed).

## Chapters added
- `data/samhita/charaka/indriyasthana/chapter-01.json` — Varnasvariyamindriyadhyaya, **26/26** (Gadya vv.1–16, Padya vv.17–26), IDs CS.IN.1.x
- `data/samhita/charaka/indriyasthana/chapter-02.json` — Pushpitakamindriyadhyaya, **23/23** (Gadya vv.1–2, Padya vv.3–23), IDs CS.IN.2.x

Manifest: indriyasthana (code IN, 12 chapters) now 2/12. Corpus **2,991 → 3,040 shlokas**, 61 chapter files. Charaka 56/120 chapters.

## Provenance
- Mula only from caraka.net API `/api/v1/chapter/5/1` (19 grouped entries) and `/5/2` (9 grouped), live HTTP 200, 2026-12-25. Translations/commentary not copied.
- Counts 26/23 per SARIT TEI NSP 1941 via nighantu.ageayurveda.com (live, "runs to 26/23 verses").
- CSO cross-check via cached crawls (Ch.1 crawled 2026-12-24, Ch.2 crawled 2026-12-25; direct live fetch failed) — numbering/readings only, no mula copied.
- Licensing flag in both files (CSO CC BY-NC-SA vs repo CC-BY-SA-4.0; SARIT CC BY-SA 3.0; re-verify NSP/SARIT before verified/public).
- No truncated verses; no SARIT supply needed.

## Boundary decisions
- **Ch.1 numbering variance (key call):** caraka.net labels run to 27, but SARIT/NSP + CSO number 26. CSO merges caraka.net entries 9+10 into one verse ||9|| (vaikarika varnas + half-body demarcation); adopted NSP numbering, so recap entry "18-26" = vv.17–25 and summary entry 27 = v.26. Noted in v.9 and `source_edition`; owner may revert to caraka.net labels.
- Ch.1 v.7: three internal `//` segment closures (lakshana-/lakshya-/nimitta-anurupa) retained within one prose verse (CSO ||7|| thrice), rendered single danda.
- Ch.2: grouped entries 4-5, 8-16, 17-22 split at `//`; v.7 source lacks closing `//`, double danda supplied, noted.
- Rubrics (`bhavanti cātra` IN.1.17; `tatra ślokaḥ` IN.1.26, IN.2.23) retained in Devanagari with ` --- `, stripped from IAST, uncounted. Colophons excluded, quoted in final-verse notes (Ch.1 colophon source reads `agviceśa` for agniveśa).
- Fidelity: Devanagari word multiset source = output both chapters (378 / 192 words, zero diff).

## Flagged readings (source retained, none emended)
- IN.1: 16 verses noted. E.g. v.1 `varṇasvarīyamindiyaṃ`, v.2 `hasmāha`, v.6 `lakṣyannimittā`, v.9 `maryādānibhaktau`, v.10 `glāviharṣa-`, v.14 `eḍakakalagrastānyaktagadgada-…-anukīrṇāḥ` / `virdiśyamānāṃstajjñaiḥ`, v.18 `varaṇo` / `mukhārdheariṣṭamucyate`, recurring no-avagraha joins.
- IN.2: 7 verses noted. E.g. v.1 `vyākhyāsyāmaḥ` (CSO -maha), v.5 `nāśoasti`, v.7 `jñānasaṃbodhanārthaṃ` (CSO saṃbodhanārthaṃ) + missing closure, v.9 `sa nā saṃvatsarāddehaṃ` + Devanagari replacement characters, v.23 `rasagandhayīḥ` (expected rasagandhayoḥ).
- Generic Padya meter (unscanned), as in earlier batches.

## Validation
- `npm run manifest:update` → 61 chapter files, 3,040 shlokas indexed; indriyasthana 2/12.
- `npm run validate` → **PASS: Corpus valid (61 chapters, 3040 shlokas: 0 verified, 3040 draft) · Q-Bank valid (3 shards, 21 questions).**
- `node tests/run-tests.mjs` → **28 passed.**

## Gaps / next
- Draft only, no NSP print verification, generic meters, no translation.
- Held locally for Indriyasthana mega-batch landing (parent pushes + merges; suggest APP_VERSION bump then). Files: chapter-01.json, chapter-02.json, data/manifest.json, data/qbank/manifest.json, this report.
- Next: IN.3 Parimarshaniya + IN.4 Indriyanika, accumulating to Indriyasthana 12/12.
