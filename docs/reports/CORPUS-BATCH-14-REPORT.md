# Corpus Batch 14 Report — Charaka Sutrasthana Ch.26–27

Date: 25 Dec 2026. Branch for parent push: `data/corpus-batch-14` (not pushed by this agent; parent pushes and merges per user's standing authorization).

## Chapters added, both complete drafts
- `data/samhita/charaka/sutrasthana/chapter-26.json` — Atreyabhadrakapiyadhyaya, **113/113**, `is_sample_subset: false`, draft throughout. Gadya prose vv.1, 2, 8–14, 39–44, 80–84, 104 (21); Padya 92 (generic meter, not scanned). Rasa debate: sages' views on number of rasas, Atreya's six rasas, dravya and 63 rasa combinations, para-adi guna, rasa guna-karma, virya/vipaka/prabhava, rasa-lakshana, viruddha ahara types/diseases/pratikara.
- `data/samhita/charaka/sutrasthana/chapter-27.json` — Annapana Vidhiyadhyaya (title flag below), **352/352**, `is_sample_subset: false`, draft throughout. Gadya vv.1–5, 325 (6); Padya 346 (344 two-line, three-line vv.123, 200). Twelve vargas of food/drink with guna, anupana, guru-laghava.

Devanagari + IAST + line-level pada_breaks, schema/key order matching chapter-25.json. Charaka Sutrasthana Ch.1–27 now complete as drafts. Corpus **1,348 → 1,813 shlokas** (+465), 32 chapter files.

## Provenance
- Mula: caraka.net API `https://www.caraka.net/api/v1/chapter/1/26` and `/1/27` (retrieved live 25 Dec 2026, HTTP 200; 51 and 83 grouped entries). Grouped runs split into individual verses (see boundary decisions). Translations/commentary not copied; summary notes original.
- CSO cross-check: **not possible for either chapter** — Ch.26 title URL returned HTTP 404 (likely wrong title variant; site responded) and text fetch failed; Ch.27 fetch failed with network error. Stated honestly in each `source_edition`; re-cross-check when reachable / correct title found.
- Verse counts 113 / 352 per SARIT TEI e-text of NSP 1941 via nighantu.ageayurveda.com (`/text/charaka-samhita/sutrasthana/26/` and `/27/`), agreeing with caraka.net numbering.
- Licensing flag in both files: mula public domain; CSO CC BY-NC-SA vs repo CC-BY-SA-4.0; re-verify vs NSP 1941 print / SARIT (CC BY-SA 3.0) before verified/public release.

## Boundary decisions
- Ch.26 vv.57 and 73 straddle grouped-entry boundaries (entry ends mid-verse with single `/`, next opens with second line); rejoined as single two-line verses, noted — this makes grouped entries sum to exactly 113. Three-line verses 99, 101 as sourced. Rubrics `bhavanti cātra` (45, 85), `bhavataścātra` (105), `tatra ślokāḥ` (107) retained in Devanagari with ` --- `, stripped from transliteration, excluded from count. Colophon excluded, noted on v.113.
- Ch.27 split by pada lines ending `//` across the whole chapter, not entry-internally: 11 verses straddle entry boundaries (53, 56, 61, 63, 88, 234, 238, 257, 260, 312, 351), each noted; entry-internal pairing would misnumber them. Anomaly: source `//` after both halves of v.44; merged as one verse, first danda normalised, noted (sole extra `//`, 353 → 352). Fidelity check: all 701 Devanagari pada segments from source present exactly once.
- Ch.27 rubrics: 11 varga rubrics (shuka 8, shami 23, mamsa 35, shaka 88, phala 125, harita 166, madya 178, jala 196, gorasa 217, ikshu 237 as *athokṣuvargaḥ*, kritanna 250) + `bhavati cātra` (326) + `tatra ślokaḥ` (351); no rubric for ahara-yogi varga (286) in source, noted. Parentheticals retained as sourced (vv.34, 51, 53, 123, 142, 249 editorial cross-ref, 277 whole verse). Colophon excluded, noted on v.352.
- Title flag (owner decision): chapter-27 `title_en` "Annapana Vidhiyadhyaya" kept per instruction, but colophon reads *annapānavidhirnāma saptaviṃśo'dhyāyaḥ* and nighantu/CSO title is "Annapana Vidhi Adhyaya" — recorded in `source_edition`.

## Flagged readings (per-verse notes; caraka.net retained as sourced, none invented/emended)
- Ch.26: 34 verses noted. Examples: v.9 `ṣaṣṇāṃ`, `veśeṣān`; v.11 `snighda`, `sgneha`; v.13 `ṭaṃ tāṃ`, `kuvanti`; v.31 second line repeats v.29; v.40 `vāyvaguni`, `mahābhūyānāṃ`; v.43 many (repeated `bhaktaṃ rocayati`, `bhukam`, `bagna`, `mṛtra`, `pīḍayti` etc.); v.52 दृष्तं; v.84 `matsyānn apayasā`, `maiṇmiṇya`; v.107 `guṇakramabhyāṃ`.
- Ch.27: 107 verses noted (rubrics/boundaries/parentheticals + corrupt readings). Material: v.4 `udaktaṃ/prāyastikaṃ/vegāgrā-`, v.197 शोतोष्ण, v.233 `mūrcchsāya-`, v.251 `ladhvī`, v.293 चिशेषेण, v.300 `triḍoṣaghnaṃ`, v.309 शूलधान्यं, v.336 मुगा, v.339 `saṃskrārāt`, v.352 `anupāanāni`.

## Validation (repo scripts)
- `npm run manifest:update` → 32 chapter files, 1,813 shlokas indexed; qbank 3 shards, 21 questions.
- `npm run validate` → **PASS: Corpus valid (32 chapters, 1813 shlokas: 0 verified, 1813 draft) · Q-Bank valid (3 shards, 21 questions: 0 verified, 21 draft, 2 ai_assisted).**
- `node tests/run-tests.mjs` → **28 passed.**

## Gaps / next
- Draft only; no NSP 1941 print verification; meters generic; no translation/word-by-word. Neither chapter has CSO cross-check.
- Next recommended: Ch.28 Vividhashitapitiya + Ch.29 Dashapranayataniya, then Ch.30 Arthadashamahamuliya to close Sutrasthana.
- Files for parent to push: chapter-26.json, chapter-27.json, data/manifest.json, data/qbank/manifest.json, CORPUS-BATCH-14-REPORT.md.
