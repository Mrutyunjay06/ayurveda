# Corpus Batch 21 Report — Charaka Vimanasthana Ch.1–2

Date: 25 Dec 2026. Held locally for mega-batch landing of Vimanasthana (not pushed; parent lands).

## Chapters added
- `data/samhita/charaka/vimanasthana/chapter-01.json` — Rasavimanadhyaya, **28/28**, draft. Gadya prose vv.1–25; Padya vv.26–28. Six rasas and dosha generation/pacification, prabhava doctrine, taila/ghrita/madhu, pippali/kshara/lavana excess, satmya, eight aharavidhivisheshayatana, aharavidhi-vidhana.
- `data/samhita/charaka/vimanasthana/chapter-02.json` — Trividhakukshiyavimanadhyaya, **19/19**, draft. Gadya prose vv.1–8, 10–13; Padya vv.9, 14–19. Threefold stomach division, matra/amātra signs, ama-pradosha (visuchika/alasaka/ama-visha) and treatment, amashaya digestion verses.

Devanagari + IAST + line-level pada_breaks, IDs CS.VI.1.x / CS.VI.2.x (manifest vimanasthana code VI, 8 chapters), schema/key order matching nidanasthana chapters, no translations copied. Corpus **2,211 → 2,258 shlokas** (+47), 45 chapter files. Manifest: sutrasthana 30/30, nidanasthana 8/8, vimanasthana 2/8.

## Provenance
- Mula: caraka.net API `/api/v1/chapter/3/1` (27 grouped entries → 28; grouped 27–28 split at `//`) and `/3/2` (16 grouped entries → 19; grouped 15–18 split at `//`), retrieved live 25 Dec 2026 (HTTP 200).
- Counts 28/19 match SARIT TEI NSP 1941 via nighantu.ageayurveda.com vimanasthana/1/ and /2/ (both live, "runs to 28/19 verses").
- CSO cross-check: Rasa Vimana and Trividhakukshiya Vimana pages both retrieved live by curl (HTTP 200) 25 Dec 2026; confirm numbering 1–28 and 1–19 respectively. No mula copied from CSO.
- Licensing flag in both files: mula public domain; CSO CC BY-NC-SA vs repo CC-BY-SA-4.0; re-verify vs NSP 1941 print / SARIT (CC BY-SA 3.0) before verified/public release.

## Boundary decisions
- Attached rubrics `bhavati cātra` (VI.1.26, VI.2.9, VI.2.14), `tatra ślokau` (VI.1.27), `tatra ślokaḥ` (VI.2.19): retained in Devanagari with ` --- `, stripped from transliteration, excluded from count.
- Colophons excluded, noted on final verses (VI.1.28, VI.2.19) per CSO.

## Flagged readings
No corrupt glyphs, variants, or textual notes in caraka.net API entries for either chapter; caraka.net retained throughout, none emended. Generic Padya meter (unscanned), as in earlier batches.

## Validation
- `npm run manifest:update` → 45 chapter files, 2,258 shlokas indexed.
- `npm run validate` → **PASS: Corpus valid (45 chapters, 2258 shlokas: 0 verified, 2258 draft) · Q-Bank valid (3 shards, 21 questions).**
- `node tests/run-tests.mjs` → **28 passed.**

## Gaps / next
- Draft only, no NSP print verification, generic meters, no translation.
- Next: Vimanasthana Ch.3 Janapadoddhvansaniya + Ch.4 Trividharogavisheshavijnaniya, accumulating locally for mega-batch landing.
