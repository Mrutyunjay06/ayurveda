# Corpus Batch 11 Report — Charaka Sutrasthana Ch.20–21

Date: 25 Dec 2026. Branch for parent push: `data/corpus-batch-11` (not pushed by this agent; parent pushes and merges per user's standing authorization).

## Chapters added, both complete drafts
- `data/samhita/charaka/sutrasthana/chapter-20.json` — Maharogadhyaya, **25/25**, `is_sample_subset: false`, draft throughout. 19 Gadya prose vv.1–19 (80-vata / 40-pitta / 20-kapha catalogues as single prose verses 11, 14, 17); 6 Padya vv.20–25 (generic meter, not scanned). Closes Roga Chatushka (colophon `samāpto rogacatuṣkaḥ` excluded, noted at v.25).
- `data/samhita/charaka/sutrasthana/chapter-21.json` — Ashtauninditiyadhyaya, **62/62**, `is_sample_subset: false`, draft throughout. Gadya prose vv.1–4; Padya vv.5–62 (generic meter).

Devanagari + IAST + line-level pada_breaks, schema/key order matching chapter-19.json. Charaka Sutrasthana Ch.1–21 now complete as drafts. Corpus **1,066 → 1,153 shlokas** (+87), 26 chapter files.

## Provenance
- Mula: caraka.net API `https://www.caraka.net/api/v1/chapter/1/20` and `/1/21` (retrieved 25 Dec 2026). Grouped runs split by pada-line pairs into individual verses. Translations/commentary not copied.
- CSO retry: Charaka Samhita Online pages retrieved only as **cached crawls** (Ch.20 crawl 2026-12-18; Ch.21 crawl 2026-12-25 07:51 UTC), not confirmed live — used as mula cross-check only, flagged honestly in both files' `source_edition`.
- Verse counts 25 / 62 per SARIT TEI e-text of NSP 1941 via nighantu.ageayurveda.com (`/text/charaka-samhita/sutrasthana/20/` and `/21/`), agreeing with caraka.net numbering.
- Licensing flag in both files: mula public domain; CSO CC BY-NC-SA vs repo CC-BY-SA-4.0; re-verify vs NSP 1941 print / SARIT (CC BY-SA 3.0) before verified/public release.

## Boundary decisions
- Rubrics excluded/stripped, noted per-verse: `bhavanti cātra` (20.20, 21.5), `tatra ślokāḥ` (20.23, 21.60). Colophons excluded, noted.
- Ch.20 parenthetical variants retained as sourced in both sources: v.14 (aṅgasvedaśca), (māṃsadāhaśca), kakṣā(kṣyā); v.17 dhamanīprati(vi)cayaśca.
- Ch.21 v.23 material restoration: caraka.net duplicates v.24's first pada as v.23's second pada, omitting `prayogaḥ śreṣṭha ucyate`; second pada restored from CSO mula cross-check, explicitly noted in v.23 and `source_edition` (ch.19 v.4 precedent). Owner may want to confirm.
- Ch.21 CSO splits v.10 across sections with ellipsis; full text kept from caraka.net, noted.

## Flagged readings (per-verse notes; caraka.net retained as sourced, expected form in note, nothing silently restored except 21.23 above)
- Ch.20 (20 noted verses): material corruptions v.4 `sukhāni tu svalvāgantor-`, v.12 `aruṇavareṇa-`, v.13 `palāśāīnāṃ`, v.14 `aprisaṃkhyeyānām`, v.15 `pitasyedam-`, v.17 `śelṣmavikārāḥ`, v.18 `mādhuryashtairya-`/`karṃaṇaḥ`, v.19 `praviśyorogatā`/`praśoṣamāpadyane`, v.23 `asandehoanubandhaṃśca`; minor no-avagraha/anusvara forms. Catalogue anomalies (both sources agree, likely transmitted): v.11 names 81 items vs stated eighty; v.17 names 21 vs stated twenty; v.14 names forty excluding parenthetical alternatives.
- Ch.21 (43 noted verses): corrupt/split forms incl. v.4 `sngidha-` + Devanagari replacement chars, v.8 `medasytīva`, v.12 `kruvanty-`, v.24 `ṣagnimantha-`, v.34 `kaṛyāṇāṃ`, v.48 `.dha` artifact, v.62 `aṣtāunindita-`/`vyājahāara`; no-avagraha forms vv.1, 9, 14, 15, 33, 37, 39, 46, 53, 56. Full list in per-verse notes.

## Validation (repo scripts, run by parent agent)
- `npm run manifest:update` → 26 chapter files, 1,153 shlokas indexed; qbank 3 shards, 21 questions.
- `npm run validate` → **PASS: Corpus valid (26 chapters, 1153 shlokas: 0 verified, 1153 draft) · Q-Bank valid (3 shards, 21 questions: 0 verified, 21 draft, 2 ai_assisted).**
- `node tests/run-tests.mjs` → **28 passed.**

## Gaps / next
- Draft only; no NSP 1941 print verification; CSO cross-check cached-crawl only; meters generic; no translation/word-by-word. Owner spot-check recommended: Ch.20 vv.4, 13, 18, 19; Ch.21 v.23 restoration.
- Next recommended: Ch.22 Langhanabrimhaniyadhyaya + Ch.23 Santarpaniyadhyaya (Yojana Chatushka), continuing Sutrasthana to Ch.30.
- Files for parent to push: chapter-20.json, chapter-21.json, data/manifest.json, data/qbank/manifest.json, CORPUS-BATCH-11-REPORT.md.
