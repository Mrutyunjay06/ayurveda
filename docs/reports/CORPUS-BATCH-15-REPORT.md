# Corpus Batch 15 Report — Charaka Sutrasthana Ch.28–29

Date: 25 Dec 2026. Held locally for mega-batch landing SU.26–30 together (not pushed; parent lands per user's standing authorization, fewer approval taps).

## Chapters added, both complete drafts
- `data/samhita/charaka/sutrasthana/chapter-28.json` — Vividhashitapitiyadhyaya, **48/48**, `is_sample_subset: false`, draft throughout. Gadya prose vv.1–8; Padya vv.9–48 (generic meter, not scanned). Digestion and prasada–kitta division, Agnivesha's objection and Atreya's reply, dhatu-pradoshaja disorders (rasa to shukra), their management, koshtha↔shakha movement of doshas, parikshaka vs laukika, closing summary.
- `data/samhita/charaka/sutrasthana/chapter-29.json` — Dashapranayataniyadhyaya, **14/14**, `is_sample_subset: false`, draft throughout. Gadya vv.1, 2, 5–9 (7); Padya vv.3, 4, 10–14 (7). Ten pranayatana, two classes of physicians (pranabhisara vs rogabhisara), qualities of the royal physician.

Devanagari + IAST + line-level pada_breaks, schema/key order matching chapter-27.json. Charaka Sutrasthana Ch.1–29 now complete as drafts. Corpus **1,813 → 1,875 shlokas** (+62), 34 chapter files.

## Provenance
- Mula: caraka.net API `https://www.caraka.net/api/v1/chapter/1/28` and `/1/29` (retrieved live 25 Dec 2026, HTTP 200; 28 and grouped entries respectively). Grouped runs split into individual verses. Translations/commentary not copied; summary notes original.
- CSO cross-check: **succeeded for both chapters** via text fetch (Ch.28 `Vividhashitapitiya_Adhyaya`, crawled 2026-12-25; Ch.29 correct title `Dashapranayataneeya_Adhyaya`, cached crawl 2026-12-18). Used only to flag divergent readings in per-verse notes; nothing copied. Direct curl to CSO was inconsistent (timeouts/404 on wrong title variants), recorded honestly in each `source_edition`.
- Verse counts 48 / 14 per SARIT TEI e-text of NSP 1941 via nighantu.ageayurveda.com (`/text/charaka-samhita/sutrasthana/28/` and `/29/`, retrieved live 2026-12-25, HTTP 200), agreeing with caraka.net numbering.
- Licensing flag in both files: mula public domain; CSO CC BY-NC-SA vs repo CC-BY-SA-4.0; re-verify vs NSP 1941 print / SARIT (CC BY-SA 3.0) before verified/public release.

## Boundary decisions
- Ch.28: grouped entries split by pada lines ending `//`; trailing fragments carried into next verse at vv.11, 13, 15, 18, each noted as straddling. **11–12 anomaly:** source `//` appears shifted one pada later than CSO numbering (three-line v.11, one-line v.12); retained as sourced, flagged prominently in per-verse notes and `source_edition` for NSP 1941 verification — owner may re-split to print numbering. v.33 source ends single `/`; verse-final ॥ supplied by convention, noted. Rubric `tatra ślokāḥ` (v.45) retained in Devanagari with ` --- `, stripped from transliteration, excluded from count. Colophon excluded, noted on v.48.
- Ch.29: grouped entries 3–4 and 10–13 split by `//`; no straddling verses. Rubrics `bhavanti cātra` (v.10) and `tatra ślokaḥ` (v.14) retained in Devanagari, stripped from transliteration, excluded from count. Colophon excluded, noted on v.14.
- Fidelity: Ch.28 Devanagari word multiset identical to source (516 words; 111 source pada segments → 107 output lines via 4 straddle joins), IAST identical except stripped rubric. Ch.29 Devanagari pada segments 21/21 exactly once in order; IAST diff only stripped rubrics/danda.

## Flagged readings (per-verse notes; caraka.net retained as sourced, none invented/emended; CSO reading given where it differs)
- Ch.28: 26 verses noted. Examples: v.3 `sarvadhātupakam`, `śrīram`; v.7 `apathayṃ`; v.11 `gulmoatha` + boundary; v.25 `vidhiśoṇitikeadhyāye`; v.33 `srotomukhaviśothanāt`; v.42 `hetusājñakāḥ`; v.46 `duḥkhānāmṃ`.
- Ch.29: vv.4, 5, 7, 9, 10, 13, 14 noted. Examples: v.4 `jānīye` (CSO `jānīte`); v.5 `dvividhaṣtu`, `hatāraḥ`; v.7 `kelave`, `bavantyagniveśa`, IAST replacement characters in `vy��dhisaṃgrahasya` (Devanagari intact); v.13 IAST replacement characters in `karmako��idāḥ` (Devanagari intact).

## Validation (repo scripts)
- `npm run manifest:update` → 34 chapter files, 1,875 shlokas indexed; qbank 3 shards, 21 questions.
- `npm run validate` → **PASS: Corpus valid (34 chapters, 1875 shlokas: 0 verified, 1875 draft) · Q-Bank valid (3 shards, 21 questions: 0 verified, 21 draft, 2 ai_assisted).**
- `node tests/run-tests.mjs` → **28 passed.**

## Gaps / next
- Draft only; no NSP 1941 print verification; meters generic; no translation/word-by-word.
- Next: Ch.30 Arthadashamahamuliyadhyaya to close Sutrasthana, then mega-batch landing SU.26–30 together (one push + PR + merge).
- Files held locally for parent landing: chapter-26.json, chapter-27.json, chapter-28.json, chapter-29.json (+ chapter-30 when done), data/manifest.json, data/qbank/manifest.json, CORPUS-BATCH-14/15 reports.
