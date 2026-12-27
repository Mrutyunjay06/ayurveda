# Corpus Batch 22 Report — Charaka Vimanasthana Ch.3–4

Date: 25 Dec 2026. Held locally for mega-batch landing of Vimanasthana (not pushed; parent lands).

## Chapters added
- `data/samhita/charaka/vimanasthana/chapter-03.json` — Janapadoddhvansaniyavimanadhyaya, **52/52**, draft. Gadya prose vv.1–8, 19–24, 27, 28, 36–40, 42–45; Padya vv.9–18, 25, 26, 29–35, 41, 46–52. Janapadoddhvansa: four common factors (vayu/udaka/desha/kala) and their vitiation, gravity ranking, protective measures (panchakarma/rasayana/sadvritta), adharma/prajnaparadha root, yuga decline and first origin of disease, daiva vs purushakara and lifespan, kala/akala-mrityu (axle simile), hot water in jwara, cause-opposed treatment, threefold apatarpana, patients not to treat, jangala/anupa/sadharana desha.
- `data/samhita/charaka/vimanasthana/chapter-04.json` — Trividharogavisheshavijnaniyavimanadhyaya, **14/14**, draft. Gadya prose vv.1–8; Padya vv.9–14. Threefold disease knowledge: aptopadesha, pratyaksha (sense-by-sense examination, rasa by inference/questioning), anumana (long inference catalogue: agni by digestion, bala by exercise, manas, rajas, moha, krodha, shoka, harsha, priti, bhaya, dhairya, virya, shraddha, medha, smriti, shila, dvesha, dhriti, dosha measure, arishta, etc.).

Devanagari + IAST + line-level pada_breaks, IDs CS.VI.3.x / CS.VI.4.x, schema/key order matching vimanasthana ch.1–2, no translations copied. Corpus **2,258 → 2,324 shlokas** (+66), 47 chapter files. Manifest: sutrasthana 30/30, nidanasthana 8/8, vimanasthana 4/8.

## Provenance
- Mula: caraka.net API `/api/v1/chapter/3/3` (32 grouped entries → 52) and `/3/4` (10 grouped entries → 14), retrieved live 25 Dec 2026 (HTTP 200).
- Counts 52/14 match SARIT TEI NSP 1941 via nighantu.ageayurveda.com vimanasthana/3/ and /4/ (both live, "runs to 52/14 verses").
- CSO cross-check: Trividha Roga Vishesha Vijnaniya Vimana page retrieved live by curl (HTTP 200) 25 Dec 2026, numbering 1–14 confirmed. Janapadodhvansaniya Vimana page: direct curl failed; cross-checked via cached text fetch (page crawled 25 Dec 2026) — numbering 1–52 confirmed incl. v.33 join and parenthetical vv.47–48. Live CSO re-check for ch.3 queued. No mula copied from CSO.
- Licensing flag in both files: mula public domain; CSO CC BY-NC-SA vs repo CC-BY-SA-4.0; re-verify vs NSP 1941 print / SARIT (CC BY-SA 3.0) before verified/public release.
- Fidelity: Devanagari word multiset of each chapter JSON identical to caraka.net source (ch.3: 865 words; ch.4: 260 words).

## Boundary decisions
- Grouped entries split at `//`: ch.3 entries 9–11, 12–18, 25–27, 29–32, 33–35, 46–48, 49–52; ch.4 entries 9–12, 13–14.
- **VI.3.33 straddle join:** first half `madhyamā madhyamasyeṣṭā kāraṇaṃ śṛṇu cāparam/` ends grouped entry 29–32, second half `daivaṃ puruṣakāreṇa durbalaṃ hyupahanyate//` begins grouped entry 33–35; joined as v.33 (CSO marks both halves 33), remaining 33–35 segments are vv.34–35.
- VI.3.27 is a prose closing sentence (`iti vikārāṇāṃ prāgutpattiheturukto bhavati`) numbered in source/SARIT count.
- VI.3.47–48 parenthetical in source and CSO (jangala/anupa/sadharana desha); retained numbered, parentheses preserved.
- Attached rubrics `bhavanti cātra` (VI.3.9, VI.4.9), `bhavataścātra` (VI.3.25), `bhavati cātra` (VI.3.41, VI.3.46), `tatra ślokāḥ` (VI.3.49), `tatra ślokau` (VI.4.13), and narrative intro `taṃ bhagavānuvāca` (VI.3.29): retained in Devanagari with ` --- `, stripped from transliteration, excluded from count.
- Colophons excluded, noted on final verses (VI.3.52, VI.4.14).

## Flagged readings (source retained, none emended)
- VI.3.7 spacing artifacts (`upav anavantaṃ`, `saty alajjā`), `apūrvavadavapatita-`; VI.3.11 `nidyāt` (expected vidyāt); VI.3.14 `pūrṛvam-`; VI.3.20 `vāasatkarma`; VI.3.24 `tsyāntardhānāt`, `prajāśarīrāśi`, `parig rahāśca`; VI.3.36 `namantrauṣadhi-`, `ārigyānuvṛtto`; VI.3.38 `aṇi mokṣād` (CSO aṇimokṣād); VI.3.42 `vidānaviparītaṃ` (CSO nidānaviparītaṃ); VI.3.44 `palvalāprasekoasti`; VI.3.45 `pāpīyasāayaśasā`.
- VI.4.1 `vyākhyāmaḥ` (CSO vyākhyāsyāmaḥ); VI.4.7 parenthetical `(s)` in `syu(s)tāñchrotreṇa`; VI.4.8 `dharmaviṣādena` (CSO dhairyamaviṣādena).
- Generic Padya meter (unscanned), as in earlier batches.

## Validation
- `npm run manifest:update` → 47 chapter files, 2,324 shlokas indexed.
- `npm run validate` → **PASS: Corpus valid (47 chapters, 2324 shlokas: 0 verified, 2324 draft) · Q-Bank valid (3 shards, 21 questions).**
- `node tests/run-tests.mjs` → **28 passed.**

## Gaps / next
- Draft only, no NSP print verification, generic meters, no translation. CSO ch.3 live re-check queued (cached fetch used).
- Next: Vimanasthana Ch.5 Sroto Vimana + Ch.6 Roganikavimanadhyaya, accumulating locally for mega-batch landing (vimanasthana 4/8 → 8/8).
