# Corpus Batch 25 Report — Charaka Sharirasthana Ch.1–2

Date: 25 Dec 2026. Held locally for mega-batch landing of Sharirasthana (not pushed; parent lands).

## Chapters added
- `data/samhita/charaka/sharirasthana/chapter-01.json` — Katidhapurushiyashariradhyaya, **156/156**, draft. Gadya vv.1–2; Padya vv.3–156. Agnivesha's 23 questions on purusha (3–15); purusha as six dhatus and as 24-tattva aggregate, manas/buddhi/indriyas/mahabhutas (16–35); conjunction with rajas-tamas, purusha as karta/karana argued against no-agent views (36–52); beginningless paramatman vs rashi-purusha, knower through instruments (53–58); nitya/anitya, avyakta/vyakta, ashta-prakriti + shodasha-vikara, kshetra/kshetrajna, evolution and dissolution (59–69); signs of living atma, panchatva (70–74); atma as agent/witness/all-pervading (75–85); treating past/present/future vedana, naishthiki chikitsa, upadha/trishna (86–97); three duhkha-hetus — prajnaparadha, kala-parinama (svabhavika/karmaja rogas), asatmyarthasamyoga (98–129); fourfold yoga, vedana seats (130–136); yoga/moksha, eight powers, smriti causes (137–151); final renunciation and summary (152–156).
- `data/samhita/charaka/sharirasthana/chapter-02.json` — Atulyagotriyashariradhyaya, **48/48**, draft. Gadya vv.1–2; Padya vv.3–48. Shukra defined (3–4); conditions for complete/timely/easy birth and delayed conception (5–7); retained blood mistaken for pregnancy / bhuta-hrita, ojo-ashana reply (8–10); sex, twins, multiples, delayed and unequal twins (11–16); eight vikriti-prakaras and causes (17–21); signs of conception and of sex, resemblance via sixteen bhutas (22–27); deformed offspring causes (28–30); atma transmigrating with four subtle bhutas (31–38); disease origins, daiva/paurusha, seasonal dosha clearing, conduct of the disease-free person (39–47); summary (48).

Devanagari + IAST + line-level pada_breaks, IDs CS.SA.1.x / CS.SA.2.x (manifest: sharirasthana, code **SA**, 8 chapters, was 0 available, now 2/8), schema/key order matching vimanasthana chapters, no translations copied. Corpus **2,566 → 2,770 shlokas** (+204), 53 chapter files. Charaka so far 48/120 chapters (Sutra 30/30, Nidana 8/8, Vimana 8/8, Sharira 2/8).

## Provenance
- Mula: caraka.net API `/api/v1/chapter/4/1` (80 grouped entries → 156) and `/4/2` (24 grouped entries → 48), retrieved live 25 Dec 2026 (HTTP 200).
- Counts 156/48 match SARIT TEI NSP 1941 via nighantu.ageayurveda.com sarirasthana/1/ and /2/ ("runs to 156/48 verses").
- CSO cross-check: Katidhapurusha Sharira page retrieved via cached crawl of 25 Dec 2026 (numbering 1–156 confirmed, incl. all straddle/split decisions below); Atulyagotriya Sharira via cached crawl (oldid=18084, 8 Dec 2026; numbering 1–48 and v.8 reading confirmed). No mula copied from CSO. Live re-check queued.
- **⚠️ SA.2.8 completed from SARIT:** caraka.net grouped entry 6-10 gives v.8 truncated — first pāda `asṛṅniruddhaṃ pavanena nāryā garbhaṃ` missing, verse begins `vyavasyantyabudhāḥ kadācit/`. The missing pāda (Devanagari + IAST only) was supplied from the SARIT TEI e-text of NSP 1941 (CC BY-SA 3.0) via vedicsamhita.in `/ayurveda/caraka/4/2`, agreeing with CSO v.8; flagged in verse note and `source_edition`. Second such completion after VI.7.8; re-verify vs NSP print.
- Licensing flag in both files: mula public domain; CSO CC BY-NC-SA vs repo CC-BY-SA-4.0; SARIT CC BY-SA 3.0; re-verify vs NSP 1941 print / SARIT before verified/public release.
- Fidelity: ch.1 Devanagari word multiset source = output = 1,377 words, zero diff (rubric `---` separator excepted). Ch.2 source 551 words, output 555 — exactly the 4 supplied SARIT words, nothing else added or lost.

## Boundary decisions
- Ch.1 straddle joins: v.31 (first half ends grouped entry 29-30, second half is entry 31), v.94 (first half ends entry 86-93, second half begins entry 94-97), v.127 (first half ends entry 118-126, second half is entry 127) — all confirmed by CSO numbering.
- Ch.1 internal splits (verses run together in one `//` segment in source): vv.91/92 (split at `pāraṃparyānubandhastu`), vv.94/95 (split at `upadhā hi`), vv.121/122 (split at `rūpāṇāṃ bhāsvatāṃ`), vv.123/124 (split at `atyādānamanādānam`) — per CSO ||91||/||92||, ||94||/||95||, ||121||/||122||, ||123||/||124||.
- Ch.1 v.45: source puts `//` after the first line; joined as one verse (CSO ||45||), line break restored in pada_breaks. Three-line v.155 joined across source `//`; middle line parenthetical in source incl. editorial tag `(by gaṅgādhara ed.)` / `(ब्य् गङ्गाधर एद्.)`, retained verbatim (CSO prints the line without the tag, omits it from transliteration).
- Ch.1 vv.101, 115, 117, 147: no closing `//` in source; final double danda supplied, noted per verse.
- Rubrics `tatra ślokaḥ` (SA.1.156, SA.2.48): retained in Devanagari with ` --- `, stripped from transliteration, uncounted. Colophon: none in API for ch.1 (CSO likewise ends at summary verse); ch.2 colophon excluded, quoted in v.48 note.
- Ch.2 v.12 has no internal `/` in source; pada_breaks kept as one line as sourced, noted.

## Flagged readings (source retained, none emended)
- SA.1: 51 verses noted, incl. v.2 `bhagavānātryaḥ` (expected ātreyaḥ), v.15 `nityagniveśasya` (expected ityagniveśasya), v.16 `cetanāṣaṣṭā`, v.36 `nirvartate`, v.37 `nevaṃ`, v.42 `bhādayaḥ` (expected khādayaḥ), v.50 `nna`, v.60 `nnityatva`, v.82 `nādirnāstyātmanaḥ`, v.92 `pāraṃparyānubandhastu` (CSO pāramparyānabandhastu), v.131 `yogo nna ca`, v.144 `darmaśāstrāṇāṃ`, v.145 `nnaiṣkramyam`; recurring no-avagraha forms (vv.22, 26, 55, 62, 63, 66, 67, 69, 77, 79, 84, 90, 96, 102, 120, 142, 156).
- SA.2: 26 verses noted, incl. v.1 API chapter-name misspelling `atulyagatrīyaṃ` (title follows mula/CSO), v.11 `tanayāṃ` (CSO tanayān), v.14 `yathāvibhāhaṃ` (expected -vibhāgaṃ), v.16 `dvitīya nevaṃ`, v.18 `pavanendriyatvan`, v.19 `vighṭṭanena` (expected vighaṭṭanena), v.21 `upalakṣaṇīyaḥ`, v.32 `sa neva`, v.35 repeated `yāti yāti`, v.47 `nnānupatanti`, v.48 `nirṇītanām` (expected nirṇītavān); recurring no-avagraha forms.
- Generic Padya meter (unscanned), as in earlier batches.

## Validation
- `npm run manifest:update` → 53 chapter files, 2,770 shlokas indexed; sharirasthana 2/8.
- `npm run validate` → **PASS: Corpus valid (53 chapters, 2770 shlokas: 0 verified, 2770 draft) · Q-Bank valid (3 shards, 21 questions).**
- `node tests/run-tests.mjs` → **28 passed.**

## Gaps / next
- Draft only, no NSP print verification, generic meters, no translation. SA.2.8 first pāda SARIT-supplied, flagged.
- Held locally for Sharirasthana mega-batch landing (parent pushes + merges when 8/8; suggest APP_VERSION bump then).
- Next: SA.3 Khuddika Garbhavakranti + SA.4 Mahati Garbhavakranti.
