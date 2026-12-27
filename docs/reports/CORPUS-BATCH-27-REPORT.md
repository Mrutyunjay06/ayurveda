# Corpus Batch 27 Report — Charaka Sharirasthana Ch.5–6

Date: 25 Dec 2026. Held locally for mega-batch landing of Sharirasthana (not pushed; parent lands).

## Chapters added
- `data/samhita/charaka/sharirasthana/chapter-05.json` — Purushavichayashariradhyaya, **26/26**, draft. Gadya vv.1–12; Padya vv.13–26. Purusha as lokasammita (3); innumerable loka/purusha avayavas, shad-dhatu aggregate called loka and purusha (4); loka-purusha correspondences — murti/kleda/abhisantapa/prana/sushira/antar-atma, prajapati/sattva, indra/ahankara, aditya/adana, rudra/rosha, soma/prasada, vasu/sukha, ashvin/kanti, marut/utsaha, vishvedeva/indriyas, tamas/moha, jyotis/jnana, sarga/garbhadhana, yugas vs balya/yauvana/sthavirya/aturya, yuganta/marana (5); purpose of samanya teaching (6–8); pravritti rooted in moha/iccha/dvesha/karma, ahankara–anupaya defined (9–10); nivritti = apavarga/brahma/moksha (11); mumukshu udayana path (12); sattva purification similes (13–15); shuddha satya buddhi (16–19); para-vara-darshi shanti (20), brahma-bhuta (21), mukta (22), shanti paryayas (23), munis' vijnana (24); summary (25–26).
- `data/samhita/charaka/sharirasthana/chapter-06.json` — Shariravichayashariradhyaya, **34/34**, draft. Gadya vv.1–18, 20–30; Padya vv.19, 31–34. Purpose of sharira-vichaya (3); sharira definition, dhatu-vaishamya (4); simultaneous vriddhi-hrasa of opposite dhatus (5), one bheshaja restoring samya (6); dhatu-samya as fruit of bhaishajya/svastha-vritta (7–8); samanya-vishesha, twenty guna pairs, like-by-like nourishment (9–10); substitutes in shukra/mutra/purisha/vata/pitta/shleshma-kshaya (11); sharira-vriddhikara (12), bala-vriddhikara (13), ahara-parinamakara bhavas and karmas (14–15); ahara-guna → sharira-guna (16); mala/prasada-bhuta (17); doshas as dushayitaras, arogya (18); bhishak verse (19); Agnivesha's nine garbha questions (20); first-anga debate, Dhanvantari's sarvanga-yugapad upheld (21); garbha posture (22), nourishment via nabhi-nadi/apara, threefold rasa (23); birth (24); jatisutriya ahara-upachara, vishama-sevana harm (25–26); devadi-prakopa vikaras (27); kala-akala-mrityu debate (28); paramayu 100 years (29) and nimittas (30); summary (31–34).

Devanagari + IAST + line-level pada_breaks, IDs CS.SA.5.x / CS.SA.6.x, schema/key order matching chapter-03/04, no translations copied. Corpus **2,842 → 2,902 shlokas** (+60), 57 chapter files. Charaka so far 52/120 chapters (Sutra 30/30, Nidana 8/8, Vimana 8/8, Sharira 6/8).

## Provenance
- Mula: caraka.net API `/api/v1/chapter/4/5` (19 grouped entries → 26) and `/4/6` (30 grouped entries → 34), retrieved live 25 Dec 2026 (HTTP 200). No truncated verses; no SARIT supply needed this batch.
- Counts 26/34 match SARIT TEI NSP 1941 via nighantu.ageayurveda.com sarirasthana/5/ and /6/ ("runs to 26/34 verses", retrieved live).
- CSO cross-check: Purusha Vichaya Sharira page via cached crawl of 25 Dec 2026 (numbering 1–26 incl. summary vv.25–26 confirmed); Sharira Vichaya Sharira page via cached crawl (numbering incl. vv.4, 17 confirmed). No mula copied from CSO. Direct live fetch still pending; live re-check queued.
- Licensing flag in both files: mula public domain; CSO CC BY-NC-SA vs repo CC-BY-SA-4.0; SARIT CC BY-SA 3.0; re-verify vs NSP 1941/SARIT before verified/public release.
- Fidelity: Devanagari word multiset source = output for both chapters (491 and 696 source words; only difference is `---` separator tokens splitting joined words in the output count).

## Boundary decisions
- Grouped entries split at `//`: SA.5 entries 13-15, 16-19, 23-24, 25-26; SA.6 entries 25-26, 31-34. No straddle joins needed.
- Rubrics `bhavanti cātra` (SA.5.13), `tatra ślokau` (SA.5.25), `bhavati cātra` (SA.6.19), `tatra ślokāḥ` (SA.6.31): retained in Devanagari with ` --- `, stripped from transliteration, uncounted. Colophons excluded, quoted in SA.5.26 / SA.6.34 notes (API writes `pañcamo+adhyāyaḥ` / `ṣaṣṭho+adhyāyaḥ`).

## Flagged readings (source retained, none emended)
- SA.5: 17 verses noted. Systematic **p→l corruption** in vv.15, 17, 18, 20–23, 25, 26 (e.g. v.15 `jnalatyātmani`, `dīlo dīlāśaye`; v.20 `laśyataḥ`, `larāvaradṛśaḥ`; v.23 `vilālaṃ`, `laryāyaiḥ`; v.26 `luruṣasyoktā`, `laramarṣiṇā`). Also v.3 `lokasaṃnitaḥ` (expected lokasammitaḥ), `(bhūrtimanto )` (expected mūrtimanto); v.4 ''puruṣa' iti' repeated for both aggregates (first expected ''loka' iti'); v.8 Devanagari replacement characters in `sarvopaplavānāṃ`; v.10 `ahaṅkār aḥ`, `praveśād ayaḥ` splits; v.12 `aprār thanam-`, `śaucādhānahe tor-` splits; v.13 `śuddhyulāyair-` (expected śuddhupāyair-); v.22 `nātamanaḥ`, `liṅgamalyulalabhyate`; recurring no-avagraha forms (vv.3, 5, 7).
- SA.6: 20 verses noted, incl. v.6 `avacāryāmāṇaṃ`; v.7 `āhārivikārāṃśca`, `sātmyasamājñātān`; v.10 `saṃkhyāsāmarthyakarāḥ`, `sū kṣma-` split, `laghavaśca grasanti` (expected hrasanti), `lihitaṃ lihitena` (expected lohitaṃ lohitena), `śuktaṃ śukreṇa` (expected śukraṃ); vv.11, 18, 23 Devanagari replacement characters (IAST intact); v.18 `duṣṭadoṣagātaryāvat`; v.20 `nevaṃvādinaṃ` (expected evamvādinaṃ), `kairavyādhirabhivardhate`; v.21 `buddyadhiṣṭhānāni`; v.22 `āstenantaḥkukṣau`; v.28 `yaḥ kaścin sa`, `anyathāarthagrahaṇam`; v.32 `balavṛddhikarāśacaye`; vv.33–34 p→l corruption (`lariṇāmakarā`, `lṛthak`, `laramarṣiṇā`), v.34 `nnavako` (expected navako).
- Generic Padya meter (unscanned), as in earlier batches.

## Validation
- `npm run manifest:update` → 57 chapter files, 2,902 shlokas indexed; sharirasthana 6/8.
- `npm run validate` → **PASS: Corpus valid (57 chapters, 2902 shlokas: 0 verified, 2902 draft) · Q-Bank valid (3 shards, 21 questions).**
- `node tests/run-tests.mjs` → **28 passed.**

## Gaps / next
- Draft only, no NSP print verification, generic meters, no translation. SA.5 vv.15–26 and SA.6 vv.33–34 p→l corruption especially needs NSP print check.
- Held locally for Sharirasthana mega-batch landing (parent pushes + merges when 8/8; suggest APP_VERSION bump then).
- Next: SA.7 Sharira Sankhya + SA.8 Jatisutriya closes Sharirasthana 8/8.
