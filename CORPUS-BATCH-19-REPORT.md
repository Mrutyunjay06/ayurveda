# Corpus Batch 19 Report — Charaka Nidanasthana Ch.5–6

Date: 25 Dec 2026. Held locally for mega-batch landing of whole Nidanasthana (not pushed; parent lands).

## Chapters added
- `data/samhita/charaka/nidanasthana/chapter-05.json` — Kushthanidanadhyaya, **16/16**, draft. Gadya prose vv.1–11, Padya vv.12–16. Note: chapter is 16 verses, not ~41 as initially expected — all three sources agree (caraka.net 12 grouped entries → 16 segments; SARIT/NSP 1941 via nighantu "Ca Ni 5.1 to 5.16"; CSO numbering 1–16). Seven major kushthas as one numbered prose unit v.8 (CSO subnumbers (1)–(7) within it), hetu/samprapti, sadhya-asadhya, summary.
- `data/samhita/charaka/nidanasthana/chapter-06.json` — Shoshanidanadhyaya, **17/17**, draft. Gadya prose vv.1–4, 6, 8, 10, 12–16; Padya vv.5, 7, 9, 11, 17. Four causes (sahasa, vegadharana, kshaya, vishamashana), rajayakshma samprapti, purvarupa, upadrava, summary.

Devanagari + IAST + line-level pada_breaks, IDs CS.NI.5.x / CS.NI.6.x, schema/key order matching chapter-04.json, no translations copied. Corpus **2,110 → 2,143 shlokas** (+33), 41 chapter files. Nidanasthana now 6/8 available in manifest.

## Provenance
- Mula: caraka.net API `/api/v1/chapter/2/5` (12 grouped entries → 16) and `/2/6` (15 grouped entries → 17), retrieved live 25 Dec 2026. Counts 16/17 match SARIT TEI NSP 1941 via nighantu.ageayurveda.com nidanasthana/5/ and /6/.
- CSO cross-check: Ch.5 Kushtha Nidana fetched live (105 KB), confirms numbering 1–16. Ch.6 Shosha Nidana via cached crawl (2026-12-25 11:46 UTC, stated as cached in file, not claimed live), confirms numbering 1–17 and rubric verses 5/7/9/11/17. No mula copied from CSO.
- Licensing flag in both files: mula public domain; CSO CC BY-NC-SA vs repo CC-BY-SA-4.0; re-verify vs NSP 1941 print / SARIT (CC BY-SA 3.0) before verified/public release.

## Boundary decisions
- Attached rubrics `bhavanti cātra` (NI.5.12), `bhavati cātra` (NI.6.5/7/9/11), `tatra ślokaḥ` (NI.5.16, NI.6.17): retained in Devanagari with ` --- `, stripped from transliteration, excluded from count. No numbered rubric-only verses in either chapter.
- NI.5.8 seven types retained as single numbered prose unit per CSO/SARIT numbering.
- Colophons excluded, noted on final verses.

## Flagged readings
Caraka.net retained throughout, none emended; expected/CSO forms in per-verse notes. NI.5: 11 verses noted (v.3 latīkā/CSO lasīkā, v.4 upakṣyāmaḥ/CSO upadekṣyāmaḥ, v.6 duplicated -abhyavahāryavahārya- + corrupt glyphs, v.7 śvayathuvīrsarpa-, v.14 taruṇastṣaruḥ, avagraha-as-a instances). NI.6: 13 verses noted (v.6 upaśoṣaśairetair-, v.8 durblaprakṛti-, v.9 śāhārasya, v.10 upadravaiyuñjanto / rājayakṣmāṇamabhivirvartayanti, v.16 asahatvāhvyādhyauṣadha-, avagraha-as-a).

## Validation
- `npm run manifest:update` → 41 chapter files, 2,143 shlokas indexed.
- `npm run validate` → **PASS: Corpus valid (41 chapters, 2143 shlokas: 0 verified, 2143 draft) · Q-Bank valid (3 shards, 21 questions).**
- `node tests/run-tests.mjs` → **28 passed.**

## Gaps / next
- Draft only, no NSP print verification, generic meters, no translation. CSO Ch.6 live re-check queued (cached crawl used).
- Next: NI.7 Unmada + NI.8 Apasmara, completing Nidanasthana 8/8, then single mega-batch landing.
