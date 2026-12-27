# Corpus Batch 26 Report — Charaka Sharirasthana Ch.3–4

Date: 25 Dec 2026. Held locally for mega-batch landing of Sharirasthana (not pushed; parent lands).

## Chapters added
- `data/samhita/charaka/sharirasthana/chapter-03.json` — Khuddikagarbhavakrantishariradhyaya, **27/27**, draft. Gadya vv.1–18; Padya vv.19–27. Atreya's six-factor thesis (matrija, pitrija, atmaja, satmyaja, rasaja, sattva aupapaduka) (3); Bharadvaja's objections (4); Atreya's reply (5); matrija parts (6), pitrija parts (7), atmaja and beginningless atma (8–10), satmyaja (11), rasaja (12), sattva aupapaduka, threefold (13), kutagara/ratha similes (14); Bharadvaja's further questions (15); fourfold yoni, bija-bhaga upatapa, daiva (16–17); atma, indriyas and sattva (18); verses on karta/karana, adhyatma-jnana, dream cognition, atma as jna/prakriti/drashta/karana (19–25); summary (26–27).
- `data/samhita/charaka/sharirasthana/chapter-04.json` — Mahatigarbhavakrantishariradhyaya, **45/45**, draft. Gadya vv.1–41; Padya vv.42–45. Eight questions (3); six-bhava origin (4), garbha definition (5), panchamahabhuta composition, chetana sixth dhatu (6); conception (7), chetana-dhatu taking up bhutas (8), month-by-month development months 1–3 (9–11), parts by mahabhuta (12), loka-purusha (13), nitya/anitya bhavas and sex (14), dvaihridaya (15), pregnancy signs (16), desires and garbhopaghatakara bhavas (17–19), months 4–8 and ojas (20–24), delivery period (25); growth factors (26–27), ajanma (28), vinasha (29), vikriti and bija-bhaga dosha — vandhya, putipraja, trinaputrika (30–32); atma nirvikara (33), doshas (34), fourfold sharira (35), threefold sattva with 7 shuddha / 6 rajasa / 3 tamasa types (36–40), uddesha note (41); summary verses, five shubha + three ashubha bhavas (42–45).

Devanagari + IAST + line-level pada_breaks, IDs CS.SA.3.x / CS.SA.4.x, schema/key order matching chapter-01/02, no translations copied. Corpus **2,770 → 2,842 shlokas** (+72), 55 chapter files. Charaka so far 50/120 chapters (Sutra 30/30, Nidana 8/8, Vimana 8/8, Sharira 4/8).

## Provenance
- Mula: caraka.net API `/api/v1/chapter/4/3` (23 grouped entries → 27) and `/4/4` (42 grouped entries → 45), retrieved live 25 Dec 2026 (HTTP 200). No truncated verses; no SARIT supply needed this batch.
- Counts 27/45 match SARIT TEI NSP 1941 via nighantu.ageayurveda.com sarirasthana/3/ and /4/ ("runs to 27/45 verses", retrieved live).
- CSO cross-check: Khuddika Garbhavakranti Sharira and Mahatigarbhavakranti Sharira pages via cached crawls of 25 Dec 2026 (numbering 1–27 / 1–45 confirmed, incl. SA.3 v.4 as one verse with subparts (1)–(6) and the vv.20/22 straddle joins). No mula copied from CSO. Direct live fetch was still pending at build time; live re-check queued.
- Licensing flag in both files: mula public domain; CSO CC BY-NC-SA vs repo CC-BY-SA-4.0; SARIT CC BY-SA 3.0; re-verify vs NSP 1941/SARIT before verified/public release.
- Fidelity: Devanagari word multiset source = output for both chapters (920 and 910 source words; only difference is `---` separator tokens splitting joined words in the output count).

## Boundary decisions
- SA.3 straddle joins: v.20 (first half ends entry 19, second half begins entry 20-21) and v.22 (first half ends entry 20-21, second half begins entry 22-24) — both confirmed by CSO ||20|| / ||22||.
- SA.3 v.4: Bharadvaja's six objections kept as one numbered prose verse, internal `//` retained as ॥ (CSO subparts (1)–(6)|4|).
- SA.4 vv.37–39: shuddha (7 types), rajasa (6) and tamasa (3) sattva catalogues each one numbered prose verse, internal `//` retained as ॥.
- Rubrics `bhavanti cātra` (SA.3.19), `tatra ślokau` (SA.3.26), `tatra ślokāḥ` (SA.4.42): retained in Devanagari with ` --- `, stripped from transliteration, uncounted. Colophons excluded, quoted in SA.3.26 / SA.4.45 notes.

## Flagged readings (source retained, none emended)
- SA.3: 19 verses noted, incl. v.1 `vyādhyāsyāmaḥ` (expected vyākhyāsyāmaḥ), v.4 `duhitYrvā` (capital Y), `va cājāto`, `janayedāyamānam`, `rasānnopayuḍkte`, v.9 `atoavyathā` (expected ato'nyathā), v.11 `nati kevalaṃ`, v.12 `nna caivā-`, v.13 `nyajjīvaṃ`, `spṛkśarīreṇa` (also v.16), v.15 `sam garbho`; recurring no-avagraha forms (vv.3, 5, 20, 23).
- SA.4: 21 verses noted, incl. v.6 `ścotanādhiṣṭhāna-` (expected ścetana-), v.7 `ātmanaodīritaśca-nadhiṣṭhitaśca`, `abhiviṣpattyocitena`, v.14 `evamasyevdriyāṇi`, `punaratoavyathā`, v.16 `nijñānārthaṃ`, `nupacārasādhanaṃ`, v.18 `bhavantiḥ`, v.29 `athavāapyavcirajātaḥ`, v.30 `tadnuvyākhyāsyāmaḥ`, v.33 `virniśeṣaḥ` (expected nirviśeṣaḥ), v.36 `klyāṇāṃśatvāt`, v.37 `pratibhāvacanavijṣāno-`, v.38 `aiśvaryavantam-naupadhikaṃ`, v.39 `vid yāt`, `sattvasṛya`; API chapter-name/colophon misspellings noted in v.45.
- Generic Padya meter (unscanned), as in earlier batches.

## Validation
- `npm run manifest:update` → 55 chapter files, 2,842 shlokas indexed; sharirasthana 4/8.
- `npm run validate` → **PASS: Corpus valid (55 chapters, 2842 shlokas: 0 verified, 2842 draft) · Q-Bank valid (3 shards, 21 questions).**
- `node tests/run-tests.mjs` → **28 passed.**

## Gaps / next
- Draft only, no NSP print verification, generic meters, no translation.
- Held locally for Sharirasthana mega-batch landing (parent pushes + merges when 8/8; suggest APP_VERSION bump then).
- Next: SA.5 Purusha Vichaya + SA.6 Sharira Vichaya.
