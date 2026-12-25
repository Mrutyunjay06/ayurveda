# Corpus Batch 28 Report — Charaka Sharirasthana Ch.7–8 (Sharirasthana complete)

Date: 25 Dec 2026. Held locally for mega-batch landing of Sharirasthana (not pushed; parent lands).

## Chapters added
- `data/samhita/charaka/sharirasthana/chapter-07.json` — Sharirasankhyashariradhyaya, **20/20**, draft. Gadya vv.1–18; Padya vv.19–20. Agnivesha's request for avayava-wise sankhya-pramana (3); six tvachas (4); shadanga (5); 360 asthis enumerated (6); indriya-adhishthana/buddhindriya/karmendriya (7), hridaya chetana-adhishthana (8); ten pranayatanas (9); fifteen koshthangas (10); fifty-six pratyangas (11); nine chidras (12); drishya limit (13); tarkya counts — snayu 900, sira 700, dhamani 200, peshi 400, marma 107, sandhi 200, sira-dhamani-mukhagra 29,956 and kesha-shmashru-loma as many (14); anjali pramanas udaka 10 → majja 1, mastishka/shukra/ojas ardhanjali (15); panchabhautika avayavas, prayoktru pradhana (16); paramanu aparisaṅkhyeyatva (17); ekatva sanga / prithaktva apavarga (18); summary (19–20).
- `data/samhita/charaka/sharirasthana/chapter-08.json` — Jatisutriyashariradhyaya, **69/69**, draft. Gadya vv.1–67 (incl. embedded mantra verses in v.39); Padya vv.68–69. Shreyasi-praja karma (3); couple's shodhana and diet (4); ritukala conduct (5), posture/contraindications (6), maithuna vidhi (7), mantras (8); putra-ashi vidhi (9–14); varna- (15) and sattva-vaisheshya (16); garbha-nirvritti, stri-purusha hetu (17–18); pumsavana (19); garbhasthapana (20); garbhopaghatakara bhavas (21); pregnancy treatment principles (22); pushpa-darshana months 2–3 (23) and 4+ (24), ama-anvaya (25), upavishtaka/nagodara (26–27), prasupta garbha (28), udavarta month 8 (29), mrita-garbha (30–31); month-by-month garbhini karma, kikkisa, month-8/9 regimen (32); sutikagara (33–35); prajanana lingas (36), labour conduct (37–40); apara-prapatana (41); newborn revival (42), mukha-pramarjana (43), nabhi-nadi kalpana (44–45), jatakarma (46), raksha-vidhana (47); sutika regimen (48–49); nama-karma day 10 (50); dirghayu lakshanas (51); dhatri-pariksha (52), stana- (53) / stanya-sampat (54), dushta-kshira (55), kshira-vishodhana (56), kshira-janana (57), dhatri-karma (58); kumaragara (59–64), childhood chikitsa/arogya-vritta (65–66); summary (67), closing verses incl. why Sharirasthana (68–69).

Devanagari + IAST + line-level pada_breaks, IDs CS.SA.7.x / CS.SA.8.x, schema/key order matching chapter-05/06, no translations copied. Corpus **2,902 → 2,991 shlokas** (+89), 59 chapter files. Charaka so far 54/120 chapters (Sutra 30/30, Nidana 8/8, Vimana 8/8, Sharira 8/8).

## Sharirasthana totals
Ch.1 Katidha Purushiya 156, Ch.2 Atulyagotriya 48, Ch.3 Khuddika Garbhavakranti 27, Ch.4 Mahati Garbhavakranti 45, Ch.5 Purusha Vichaya 26, Ch.6 Sharira Vichaya 34, Ch.7 Sharira Sankhya 20, Ch.8 Jatisutriya 69 — **425 verses, 8/8 complete drafts**. Manifest: sutrasthana 30/30, nidanasthana 8/8, vimanasthana 8/8, sharirasthana 8/8.

## Provenance
- Mula: caraka.net API `/api/v1/chapter/4/7` (18 grouped entries → 20) and `/4/8` (68 grouped entries → 69), retrieved live 25 Dec 2026 (HTTP 200). No truncated/null verses; no SARIT supply needed this batch.
- Counts 20/69 match SARIT TEI NSP 1941 via nighantu.ageayurveda.com sarirasthana/7/ and /8/ ("runs to 20/69 verses", retrieved live).
- CSO cross-check: Sharira Sankhya Sharira and Jatisutriya Sharira pages via cached crawls (crawled 1 day prior, confirming chapter identity/numbering incl. vv.1–2); direct live fetch timed out — live re-check queued, stated in files. No mula copied from CSO.
- Licensing flag in both files: mula public domain; CSO CC BY-NC-SA vs repo CC-BY-SA-4.0; SARIT CC BY-SA 3.0; re-verify vs NSP/SARIT before verified/public release.
- Fidelity: Devanagari word multiset source = output for both chapters (379 and 2,276 words, zero diff).

## Boundary decisions
- Grouped entries split at `//`: SA.7 entries 7-8 and 19-20; SA.8 entry 68-69. Embedded mantra `//` in SA.8.39 retained within the prose unit (not a verse boundary).
- Rubrics `tatra ślokau` (SA.7.19, SA.8.68): retained in Devanagari with ` --- ` separator, excluded from count, stripped from transliteration. No colophon entries in API for either chapter; none supplied (noted on SA.7.20 / SA.8.69).

## Flagged readings (source retained, none emended)
- SA.7: 15 verses noted. E.g. v.2 `smāaha` (expected smāha); v.4 `catuethī` (expected caturthī); v.5 `tatranayaṃ`, `antarāadhiḥ`; v.6 `paṅcacatvāriṃśat`, `datolūkhalanakhenaiti`; v.7 `asṣiṇī` (expected akṣiṇī), `upsthaḥ` (expected upasthaḥ); v.11 `vaṅghaṇau` (expected vaṅkṣaṇau); v.14 `nekonatriṃśat-`, `netadubhayamapi`; v.15 `yaccaoṣmaṇā-`; v.18 `sarvansattānivṛttau`.
- SA.8: 54 verses noted. Editorial markers retained: v.5 `āsīta(?)`, v.13 `n(devāgni…)`, v.30 `viṣamāśa(sa)na-`, v.33 `vāra(ru)ṇānāṃ`, v.34 `ku(ca)ṇḍamusale`, v.38 `avamṛd(n?)gīyāt`, v.43 `kārpāsa?sapicumatyā`, v.47 `anuścānujāgṛyur(anujāgṛyur?)`, v.51 `svapr(n?)ajāgaraṇa-`, v.55 `avasīdach(cch?)leṣma-`; parentheticals vv.42, 53, 54, 57. Corrupt/joined forms e.g. v.6 `avatiṣṭante`, v.21 `nutkaṭa-`, `nabhidhyātrī`, v.24 `kṣīrasarpoṣoḥ`, v.37 `vāgbhirngrāhiṇīyābhiḥ`, v.40 `nyā hyanāgatāvīḥ`, v.46 `nathātaḥ`, v.50 `nākṣātrikaṃ`/`nnakṣatra-`, v.51 `bhuvau` (expected bhruvau); recurring no-avagraha joins (vv.5, 6, 9, 20, 26, 32, 35, 48, 67, 68) and word splits (vv.34, 47, 49, 56, 61, 63).
- Generic Padya meter (unscanned), as in earlier batches.

## Validation
- `npm run manifest:update` → 59 chapter files, 2,991 shlokas indexed; sharirasthana 8/8.
- `npm run validate` → **PASS: Corpus valid (59 chapters, 2991 shlokas: 0 verified, 2991 draft) · Q-Bank valid (3 shards, 21 questions).**
- `node tests/run-tests.mjs` → **28 passed.**

## Gaps / next
- Draft only, no NSP print verification, generic meters, no translation.
- Held locally for Sharirasthana mega-batch landing (parent pushes + merges; suggest APP_VERSION bump then). Files: chapter-07.json, chapter-08.json, data/manifest.json, data/qbank/manifest.json, CORPUS-BATCH-25/26/27/28 reports (earlier held chapters 01–06 already local).
- Next sthana: Indriyasthana (12 chapters).
