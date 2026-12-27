# Corpus Batch 18 Report — Charaka Nidanasthana Ch.3–4

Date: 25 Dec 2026. Held locally for mega-batch landing of whole Nidanasthana (not pushed; parent lands).

## Chapters added
- `data/samhita/charaka/nidanasthana/chapter-03.json` — Gulmanidanadhyaya, **18/18**, draft. Gadya prose vv.1–16, Padya vv.17–18 (generic meter). Five gulmas, distinguishing framework, vata/pitta/shleshma gulma hetu-samprapti-rupa, sannipatika incurable, shonita-gulma in women, common purvarupa, chikitsa sutra (vata-first), summary.
- `data/samhita/charaka/nidanasthana/chapter-04.json` — Pramehanidanadhyaya, **55/55**, draft. Gadya prose vv.1–12, 23–28, 35–40, 45–49; Padya vv.13–22, 29–34, 41–44, 50–55. Twenty pramehas, vikara-vighata principle, shleshma (10, sadhya) / pitta (6, yapya) / vata (4, asadhya) groups with defining verses, purvarupa, upadrava, summary.

Devanagari + IAST + line-level pada_breaks, IDs CS.NI.3.x / CS.NI.4.x, schema/key order matching chapter-02.json, no translations copied. Corpus **2,037 → 2,110 shlokas** (+73), 39 chapter files. Nidanasthana now 4/8 available in manifest.

## Provenance
- Mula: caraka.net API `/api/v1/chapter/2/3` (18 entries) and `/2/4` (20 grouped entries, split at `//` into 55 segments), retrieved live 25 Dec 2026, HTTP 200. Counts 18/55 match SARIT TEI NSP 1941 via nighantu.ageayurveda.com nidanasthana/3/ and /4/.
- CSO cross-check: Ch.4 Prameha Nidana fetched live (179 KB) — confirms numbering 1–55 including rubric verses 12/28/40 and closing prose units 23/35/45/46. Ch.3 Gulma Nidana direct fetch failed repeatedly; cross-checked via cached text fetch (crawled 2026-12-25) confirming numbering 1–18 and variants. No mula copied from CSO.
- Licensing flag in both files: mula public domain; CSO CC BY-NC-SA vs repo CC-BY-SA-4.0; re-verify vs NSP 1941 print / SARIT (CC BY-SA 3.0) before verified/public release.

## Boundary decisions
- NI.4 rubrics at vv.12, 28, 40 are **numbered verses** in CSO/SARIT numbering, retained as numbered prose units (unlike attached rubrics in NI.1–2). Closing prose units vv.23, 35, 45, 46 likewise numbered.
- Attached rubrics `bhavati cātra` (NI.3.17), `tatra ślokaḥ` (NI.3.18), `bhavanti cātra` (NI.4.50), `tatra ślokāḥ` (NI.4.53): retained in Devanagari with ` --- `, stripped from transliteration, excluded from count.
- Colophons excluded, noted on final verses. Internal single dandas in prose retained.

## Flagged readings
Caraka.net retained throughout, none emended; expected/CSO forms in per-verse notes. NI.3: 11 verses noted (v.6 darśanena/udīrṇan/viṣamasana-, v.7 aviyatavupulāṇu-, v.10 haritakātipraṇanayād, v.12 triḍoṣadetu-, v.15 prāgabhinievṛtteḥ, v.17 bidhivad/gyavajite, avagraha-as-a instances). NI.4: 19 verses noted (v.11 samānaguṇamehaḥ-, v.18 mururmehati, v.36–37 splits/lasīkātibagutvād, rubric-verse notes, avagraha-as-a).

## Validation
- `npm run manifest:update` → 39 chapter files, 2,110 shlokas indexed.
- `npm run validate` → **PASS: Corpus valid (39 chapters, 2110 shlokas: 0 verified, 2110 draft) · Q-Bank valid (3 shards, 21 questions).**
- `node tests/run-tests.mjs` → **28 passed.**

## Gaps / next
- Draft only, no NSP print verification, generic meters, no translation. CSO Ch.3 live re-check queued (cached crawl used).
- Next: NI.5 Kushtha + NI.6 Shosha, continuing mega-batch until Nidanasthana 8/8, then single landing.
