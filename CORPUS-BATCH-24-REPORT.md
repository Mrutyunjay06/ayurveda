# Corpus Batch 24 Report — Charaka Vimanasthana Ch.7–8 (Vimanasthana complete)

Date: 25 Dec 2026. Held locally for mega-batch landing of Vimanasthana (not pushed; parent lands).

## Chapters added
- `data/samhita/charaka/vimanasthana/chapter-07.json` — Vyadhitarupiyavimanadhyaya, **32/32**, draft. Gadya prose 24 vv.; Padya vv.5–7, 28–30, 31–32. Two diseased appearances — gravely ill looking mild through sattva/bala/body excellence and vice versa; unskilled physicians judging by appearance alone err, giving mild shodhana to the grave (provoking doshas) and sharp shodhana to the mild (wasting the body); part-knowledge ≠ whole-knowledge (vv.3–7). Agnivesha then asks on krimi (v.8): 20 kinds apart from sahaja, fourfold by source — purishaja, shleshmaja, shonitaja, malaja (v.9) — each with origin, seat, form, colour, names, effects (malaja yuka/pipilika; shonitaja keshada etc., kushtha-like; shleshmaja antrada…mahaguda; purishaja kakeruka…sausurada) (vv.10–13). Treatment: apakarshana → prakriti-vighata → nidana-varjana (vv.14–15); detailed shodhana protocol (6–7 nights snehana/svedana, krimi-exciting diet, asthapana decoctions, vamana/virechana, shaikharika sprinkling, yavagu sequence, vidanga-oil anuvasana, shirovirechana for head-krimi) (vv.16–20); prakriti-vighata foods and medicated oils incl. bhallataka (vv.21–26); dose/route distinction purishaja vs shleshmaja (v.27). Closing verses generalize the threefold method to all disorders (vv.28–30); summary vv.31–32.
- `data/samhita/charaka/vimanasthana/chapter-08.json` — Rogabhishagjitiyavimanadhyaya, **157/157**, draft. Gadya prose 146 vv.; Padya vv.22–23, 145–147, 152–157. Examination of treatise (3), teacher (4) and pupil (8), study/teaching rules and initiation oath (5–14); friendly vs contentious discussion, opponent/assembly assessment, debate tactics (15–26); 44 vadamarga-padas defined (27–66); debate confined to Ayurveda (67); dashavidha parikshya — karana, karana, karyayoni, karya, karyaphala, anubandha, desha, kala, pravritti, upaya (68–79), nine questions on vamana etc. (80–82), pratyaksha/anumana (+upadesha) as pariksha (83), mapping onto physician/medicine/dhatu-vaishamya/dhatu-samya/sukha/ayu/land-and-patient/year-and-state/activity/means (84–85), each examined in turn (86–132) incl. prakriti (95–100), vikriti (101), ashta-sara (102–115), samhanana (116), anguli-pramana totalling 84 (117), satmya (118), sattva (119), ahara-/vyayama-shakti (120–121), vayas (122), strength/dosha/medicine grading (123), ritu and patient-state kala rules (125–128); pravritti/nivritti by guru-laghava (133–134); vamana (135) and virechana (136) drug lists; six asthapana-skandhas by rasa — madhura (139), amla (140), lavana (141), katu (142), tikta (143), kashaya (144) — preparation/application, universal-use verses (145–148), intelligent addition/removal/combination (149); anuvasana snehas (150); shirovirechana drugs by seven ashrayas (151); summary/closing vv.152–157.

Devanagari + IAST + line-level pada_breaks, IDs CS.VI.7.x / CS.VI.8.x, schema/key order matching vimanasthana ch.1–6, no translations copied. Corpus **2,377 → 2,566 shlokas** (+189), 51 chapter files.

## Vimanasthana totals (complete 8/8)
| Ch. | Title | Verses |
|---|---|---|
| 1 | Rasavimanadhyaya | 28 |
| 2 | Trividhakukshiyavimanadhyaya | 19 |
| 3 | Janapadoddhvansaniyavimanadhyaya | 52 |
| 4 | Trividharogavisheshavijnaniyavimanadhyaya | 14 |
| 5 | Srotovimanadhyaya | 31 |
| 6 | Roganikavimanadhyaya | 22 |
| 7 | Vyadhitarupiyavimanadhyaya | 32 |
| 8 | Rogabhishagjitiyavimanadhyaya | 157 |
| | **Vimanasthana total** | **355** |

Manifest: sutrasthana 30/30, nidanasthana 8/8, vimanasthana **8/8**. Charaka so far 46/120 chapters.

## Provenance
- Mula: caraka.net API `/api/v1/chapter/3/7` (26 grouped entries → 32) and `/3/8` (147 grouped entries → 157), retrieved live 25 Dec 2026 (HTTP 200).
- **VI.7.8 gap filled from SARIT:** caraka.net entry 3.7.8 has null Devanagari/IAST (source note: row repeats 3.7.5, 3.7.8 not transcribed). Empty fields failed validation (`sanskrit_devanagari must be non-empty`), so v.8 mula (Devanagari + IAST only) was supplied from the SARIT TEI e-text of NSP 1941 (CC BY-SA 3.0) via vedicsamhita.in `/ayurveda/caraka/3/7` (record ca-3-7-8), flagged in verse notes and `source_edition`. No translation/commentary copied. This is the first verse sourced outside caraka.net; re-verify against NSP 1941 print.
- Counts 32/157 match SARIT TEI NSP 1941 via nighantu.ageayurveda.com vimanasthana/7/ and /8/ (both live, "runs to 32/157 verses").
- CSO cross-check: both chapters retrieved **live by direct curl** 25 Dec 2026 — Vyadhita Rupiya Vimana (variant title; `Vyadhitarupiya_Vimana` is an empty page) confirms numbering [1-2], [3], [4], [5-7], [8], [9]-[22], [23-24], [25], [26], [27], [28-30], [31-32]; Rogabhishagjitiya Vimana confirms 1–157 incl. grouped brackets 22–24, 92–93, 145–146, 147–148, 152–154, 155–157 and vv.112/113 separate. No mula copied from CSO.
- Licensing flag in both files: mula public domain; CSO CC BY-NC-SA vs repo CC-BY-SA-4.0; SARIT CC BY-SA 3.0; re-verify vs NSP 1941 print / SARIT before verified/public release.
- Fidelity: ch.7 Devanagari word multiset source = output = 820 words, zero diff (excl. SARIT-supplied v.8; IAST 814 = 814). Ch.8 per-verse reconstruction exact match, 0 bad verses; source 3,494 words, output 3,497 (3 rubric `---` tokens).

## Boundary decisions
- Ch.7 grouped entries 5-7, 23-24, 28-30, 31-32 split at `//`; 23-24 = long bhallataka-sneha prose procedure (v.23) + short anuvasana sentence (v.24), both Gadya, consistent with CSO [23-24].
- Ch.8: exactly 157 `//` verse-ends in source; no straddle verses, no extra internal `//`. Grouped splits: 22–24 (rubric + 2 Padya + closing prose), 92–93, 112–113 (two prose units), 145–146, 147–148 (Padya + closing prose), 152–154, 155–157.
- Attached rubrics `bhavanti cātra` (VI.7.5, VI.7.28), `tatra ślokau` (VI.7.31), `tatra ślokāḥ` (VI.8.22, VI.8.145, VI.8.152): retained in Devanagari with ` --- `, stripped from transliteration, uncounted.
- Colophons excluded, quoted in final-verse notes, incl. sthana-closing lines on VI.8.157 (`vimānasthānavyākhyā samāptā`).

## Flagged readings (source retained, none emended)
- VI.7: Devanagari replacement characters vv.10/14/18/22/26 (IAST intact); v.12 `pṛthubradhva-`, `prabhāvohṛllāsaḥ`; v.13 `ūrṇaṃśu-`; v.15 `krimīṇaṃ`, `vivirjanaṃ`; v.17 `śirtu-`, `kuṣṭheraka`; v.20 `sveha-` (expected sneha-), `śīrṣādān`; v.25 `saṃpadepetān`; v.26 duplicated phrase (suspect dittography); v.27 `tamannutiṣṭhatā`; v.29 `vikāraṇāṃ`; v.30 `etāvsad-`; recurring no-avagraha forms. All per-verse notes.
- VI.8: 65 verses noted, incl. v.4 `sarvondriya-`; v.8 `anyāpannevdriyaṃ`; v.13 `ārohyāya`; v.21 `patibhāhīnaṃ`; v.22 `kathayedyktyā`; v.32 `ghṭa`; v.35 `upayo` (for upanayo); v.54 `apārhtaka-` etc.; v.56 `vākchalṃ`; v.86 `samarhto`; v.87 `yuktivyaṛpāśrayaṃ`; v.115 `bhiṣaṅnuhyed`; v.126 `bhavatni`; v.129 stray quote; v.146 `sarśo` (for sarvaśo); v.154 `bhiṣagjitīye rogāṇāṃ`; plus spacing-only suspects at 25 verses. No replacement characters in ch.8 source.
- Generic Padya meter (unscanned), as in earlier batches.

## Validation
- `npm run manifest:update` → 51 chapter files, 2,566 shlokas indexed.
- `npm run validate` → **PASS: Corpus valid (51 chapters, 2566 shlokas: 0 verified, 2566 draft) · Q-Bank valid (3 shards, 21 questions).**
- `node tests/run-tests.mjs` → **28 passed.**

## Gaps / next
- Draft only, no NSP print verification, generic meters, no translation. VI.7.8 SARIT-sourced, flagged.
- Vimanasthana 8/8 ready for single mega-batch landing (parent pushes + merges; suggest APP_VERSION bump for cache rotation).
- Next sthana: Sharirasthana (8 chapters).
