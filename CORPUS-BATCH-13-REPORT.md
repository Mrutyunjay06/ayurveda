# Corpus Batch 13 Report — Charaka Sutrasthana Ch.24–25

Date: 25 Dec 2026. Branch for parent push: `data/corpus-batch-13` (not pushed by this agent; parent pushes and merges per user's standing authorization).

## Chapters added, both complete drafts
- `data/samhita/charaka/sutrasthana/chapter-24.json` — Vidhishonitiyadhyaya, **60/60**, `is_sample_subset: false`, draft throughout. Gadya prose vv.1–2; Padya vv.3–60 (generic meter, not scanned). Closes Yojana Chatushka (colophon noted on v.60).
- `data/samhita/charaka/sutrasthana/chapter-25.json` — Yajjahpurushiyadhyaya, **51/51**, `is_sample_subset: false`, draft throughout. Gadya vv.1–2, 30–40, 48–49; Padya vv.3–29, 41–47, 50–51 (generic meter). Opens Annapana Chatushka; includes the agrya (best-of-class) list v.40 and asava list v.49.

Devanagari + IAST + line-level pada_breaks, schema/key order matching chapter-23.json. Charaka Sutrasthana Ch.1–25 now complete as drafts. Corpus **1,237 → 1,348 shlokas** (+111), 30 chapter files.

## Provenance
- Mula: caraka.net API `https://www.caraka.net/api/v1/chapter/1/24` and `/1/25` (retrieved live 25 Dec 2026, HTTP 200). Grouped runs split by pada-line pairs into individual verses. Translations/commentary not copied; summary notes original.
- CSO cross-check: Ch.24 page retrieved live (HTTP 200, Vidhishonitiya_Adhyaya) and used as mula cross-check. Ch.25 page **not reachable** this batch (connection failure) — no CSO cross-check for Ch.25, stated in its `source_edition`; re-cross-check when reachable.
- Verse counts 60 / 51 per SARIT TEI e-text of NSP 1941 via nighantu.ageayurveda.com (`/text/charaka-samhita/sutrasthana/24/` and `/25/`), agreeing with caraka.net numbering.
- Licensing flag in both files: mula public domain; CSO CC BY-NC-SA vs repo CC-BY-SA-4.0; re-verify vs NSP 1941 print / SARIT (CC BY-SA 3.0) before verified/public release.

## Boundary decisions
- Ch.24 vv.30–32 split per CSO numbering (caraka.net `//` only after vv.31–32); v.30 final danda normalised, noted. Rubric `tatra ślokau` stripped from v.59; colophon excluded, noted on v.60.
- Ch.25 run 18–19 single `/` between verses; split by pada pairs, danda normalised, noted on v.18. Rubrics `bhavanti cātra` (41), `bhavati cātra` (50), `tatra ślokaḥ` (51) retained in Devanagari with ` --- ` per ch.22/23 convention, stripped from transliteration, excluded from count. Colophon excluded.

## Flagged readings (per-verse notes; caraka.net retained as sourced)
- Ch.24: v.4 short line vs CSO; v.5 `tadvidhraiḥ` vs CSO `tadvidhaiḥ`; v.9 `atyādānāṃ` vs CSO `atyādānaṃ`; v.21 CSO line truncated, fuller caraka.net kept; v.23 `anavastitāsṛg-` vs CSO `anavasthitāsṛg-`; v.24 parenthetical `(puṣṭi-)`, `vandanti` vs CSO `vadanti`; vv.25/52 corrupt Devanagari glyphs restored from IAST agreeing CSO; v.51 `paḍubhir-` vs CSO `paṭubhir-`; v.52 `udgharṣṇais` vs CSO `udgharṣaṇais`; v.58 `praśamyanti` vs CSO `praśāmyanti`.
- Ch.25 (no CSO cross-check): numerous apparent corrupt/orthographic readings retained and noted, esp. vv.3, 13, 19–22, 26, 30, 32, 34–36, 38–40 (agrya list spellings, parenthesised items), 48–49 (asava list split words/spellings). Owner spot-check recommended for vv.40 and 49 against NSP print.

## Validation (repo scripts)
- `npm run manifest:update` → 30 chapter files, 1,348 shlokas indexed; qbank 3 shards, 21 questions.
- `npm run validate` → **PASS: Corpus valid (30 chapters, 1348 shlokas: 0 verified, 1348 draft) · Q-Bank valid (3 shards, 21 questions: 0 verified, 21 draft, 2 ai_assisted).**
- `node tests/run-tests.mjs` → **28 passed.**

## Gaps / next
- Draft only; no NSP 1941 print verification; meters generic; no translation/word-by-word. Ch.25 lacks CSO cross-check.
- Next recommended: Ch.26 Atreyabhadrakapiyadhyaya + Ch.27 Annapana Vidhi, continuing Sutrasthana to Ch.30.
- Files for parent to push: chapter-24.json, chapter-25.json, data/manifest.json, data/qbank/manifest.json, CORPUS-BATCH-13-REPORT.md.
