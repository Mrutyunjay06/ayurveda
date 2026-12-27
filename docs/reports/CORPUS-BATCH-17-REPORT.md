# Corpus Batch 17 Report — Charaka Nidanasthana Ch.1–2

Date: 25 Dec 2026. Held locally for mega-batch landing of whole Nidanasthana (not pushed; parent lands).

## Manifest structure check
Manifest already defined charaka `nidanasthana` (code **NI**, 8 chapters, 0 available, no chapter entries). New files mirror Sutrasthana conventions: `data/samhita/charaka/nidanasthana/chapter-XX.json`, IDs `CS.NI.x.y`, sthana_code NI. After manifest:update: nidanasthana 2/8 available.

## Chapters added
- `chapter-01.json` — Jvaranidanadhyaya, **44/44**, draft. Gadya prose vv.1–37, Padya vv.38–44 (generic meter). Fivefold nidana framework (hetu synonyms, trividha hetu), jwara samanya/specific nidana, samprapti, purvarupa, rupa by dosha, upadrava, chikitsa sutra incl. ghrita in jirna jvara, summary.
- `chapter-02.json` — Raktapittanidanadhyaya, **29/29**, draft. Gadya vv.1–11, Padya vv.12–29. Raktapitta nirukti, hetu, samprapti, purvarupa, marga (urdhva/adho/ubhaya), dosha anubandha, sadhya-yapya-asadhya, chikitsa sutra, summary.

Devanagari + IAST + line-level pada_breaks, schema/key order matching sutrasthana/chapter-30.json, no translations copied. Corpus **1,964 → 2,037 shlokas** (+73), 37 chapter files.

## Provenance
- Mula: caraka.net API `/api/v1/chapter/2/1` and `/2/2` (retrieved live 25 Dec 2026, HTTP 200; 40 + 18 grouped entries). Sequential segment counts match totals 44/29 per SARIT TEI NSP 1941 via nighantu.ageayurveda.com nidanasthana/1/ and /2/.
- CSO cross-check: **succeeded for both chapters** (Jwara Nidana and Raktapitta Nidana pages text-fetched 2026-12-25); numbering/readings compared, no mula copied from CSO.
- Licensing flag in both files: mula public domain; CSO CC BY-NC-SA vs repo CC-BY-SA-4.0; re-verify vs NSP 1941 print / SARIT (CC BY-SA 3.0) before verified/public release.

## Boundary decisions
- Ch.1 v.12 kept as one numbered prose unit (6 internal `//` rendered line-final single danda) matching source ref, CSO 12.1–12.5 sub-numbering, and 44 total; naive splitting would give 49.
- Ch.2 v.1 source lacks trailing `//`; final ॥ supplied, noted. Straddles vv.21/23 across grouped entries, noted.
- Rubrics (bhavanti catra, tatra shlokah/shlokau) retained Devanagari, stripped transliteration, excluded count. Colophons excluded, noted.

## Flagged readings
Ch.1: 15 verses noted (e.g. v.3 tantrividham, v.21 paraṣāruṇa-/kṣavathūdnāra-, v.27 chirdiḥ/niparītopaśaya, v.44 agneveśāya; Devanagari replacement chars vv.17/24, IAST intact). Ch.2: 11 verses noted (v.4 parentheticals/avagraha, v.6 siṅgāṇaka vs CSO siṅghāṇaka, v.22 double-ā, v.28 replacement chars). Caraka.net retained throughout, none emended; CSO forms in notes.

## Validation
- `npm run manifest:update` → 37 chapter files, 2,037 shlokas indexed.
- `npm run validate` → **PASS: Corpus valid (37 chapters, 2037 shlokas: 0 verified, 2037 draft) · Q-Bank valid (3 shards, 21 questions).**
- `node tests/run-tests.mjs` → **28 passed.**

## Gaps / next
- Draft only, no NSP print verification, generic meters, no translation.
- Next: NI.3 Gulma + NI.4 Prameha, continuing mega-batch until Nidanasthana 8/8, then single landing.
