# Corpus Batch 10 Report — 25 Dec 2026

Branch: `data/corpus-batch-1` (PR #1; parent agent pushes — this batch not pushed by worker).

## What was completed
- **`data/samhita/charaka/sutrasthana/chapter-18.json`** — Trishothiyadhyaya, **complete 56/56**, `is_sample_subset: false`, draft. 8 Gadya prose vv.1–8; 48 Padya (generic meter, not scanned) vv.9–56.
- **`data/samhita/charaka/sutrasthana/chapter-19.json`** — Ashtodariyadhyaya, **complete 9/9**, `is_sample_subset: false`, draft. 5 Gadya prose vv.1–5 (incl. long catalogue v.3, member-list v.4); 4 Padya vv.6–9.

Charaka Sutrasthana Ch.1–19 now complete as drafts (Roga Chatushka: ch.17–19 done, ch.20 remains). Corpus: **1,001 → 1,066 shlokas**, 24 chapter files.

## Source provenance
- Mula (Devanagari + IAST) transcribed from caraka.net chapter API: https://www.caraka.net/api/v1/chapter/1/18 and /1/19 (retrieved 25 Dec 2026). caraka.net translations were **not** copied; mula only.
- Verse counts 56 and 9 per SARIT TEI e-text of NSP 1941 via nighantu.ageayurveda.com/text/charaka-samhita/sutrasthana/18/ and /19/. (Ch.18 SARIT topic ranges are off by one mid-chapter; caraka.net and CSO agree Rohini 34–36, grading from 37, total 56.)
- **CSO retry this batch — partially back:** Ch.19 page (carakasamhitaonline.com/index.php?title=Ashtodariya_Adhyaya) fetched **live** (HTTP 200) and used as mula cross-check, unlike batches 8–9. Ch.18 page retrieved only as a cached crawl (~11h old) for numbering/boundary cross-check; CSO homepage still failed live (DNS/timeout/connection refused). Both facts flagged in the files' `source_edition`.
- Licensing flag: mula ancient/public-domain; caraka.net and CSO (CC BY-NC-SA) translations/commentary not copied; re-verify against NSP 1941 print / SARIT (CC BY-SA 3.0) before verified status or public release, as in earlier chapters.

## Numbering / boundary decisions
- caraka.net grouped runs split into individual verses by pada-line pairs, counts matching SARIT totals exactly (ch.18 groups 9–15, 16–17, 19–36, 37–41, 42–43, 44–47, 49–51, 54–56; ch.19 group 8–9 split).
- Ch.18 v.7 kept as single prose verse containing vata/pitta/kapha/dvidoshaja/sannipatika sub-sections (CSO numbers them (1)–(3), not split). Ch.19 v.4 retains (1)–(9) subsection markers.
- Rubrics excluded from count, noted per-verse: `bhavanti cātra` before 18.9, `tatra ślokāḥ` before 18.54, `bhavataścātra` before 19.6, `tatra ślokau` before 19.8. Colophons excluded (noted 18.56, 19.9).

## Validation
- `npm run manifest:update` → `Updated data/manifest.json: 24 chapter files, 1066 shlokas indexed.` (qbank manifest regenerated, 21 questions)
- `npm run validate` → `PASS: Corpus valid (24 chapters, 1066 shlokas: 0 verified, 1066 draft) · Q-Bank valid (3 shards, 21 questions: 0 verified, 21 draft, 2 ai_assisted).`
- Warnings expected: all draft pending manual edition verification.

## Uncertain readings flagged (per-verse notes, retained as sourced)
- **Ch.19 v.4 prameha omission (material):** caraka.net drops "ṣaṭ pittanimittāḥ, vasāmehaśca majjāmehaśca" (closing the 6 pitta types, opening the 4 vata types), leaving 8 names under "catvāro vātanimittāḥ". Segment restored from the live CSO mula cross-check (not invented), explicitly noted in v.4 and `source_edition`. Owner may prefer reverting to pure caraka.net + flag if strict single-source policy applies.
- Ch.18 (29 noted verses, caraka.net retained, CSO-expected form in note): v.4 saṃṣṭrā- (daṃṣṭrā-), v.5 hetuvyañjnair, v.6 broken arśovik ārāti- / virūḍhana vaśūka-, mṛtpaṇka-, garbhasāpīḍanād, v.7 leading `.-1` artifact, viśeṣaḥasīta-, prakṛtivaṛno, tudyata iva, abhihbūya, ṃrduḥ, v.8 bhidymāno/caturvidhā, v.9 unnamāntyāśu/vātaśothā, v.11 śvayatuḥ, v.12 pitaśothaḥ, v.13 kaṇdūmān/śvayatuḥ/kaphātmaḥ, v.14 pravatate, v.15 nidānākṛtismāsargāc, v.16 ystu/bhavaet, v.18 śophopadarava-, v.19 saṃjanayecchothā, v.22 saṃjanayechophaṃ, v.23 yasay/prakupitā/sarpapi/sarāgām, v.26 prakupitā/śvaythuḥ, v.28 śaniḥ/paritudana, v.31 kukṣāvduaraṃ, v.32 jāyae, v.34 samucchiritāḥ, v.37 Devanagari replacement characters + doubled vā vā, v.40 yeṣ karema/vālair, v.47 hyetastritayaṃ, v.51 gaurvaṃ, v.53 pakrīkṣyate, v.55 trividhā. Owner spot-check against NSP print recommended, especially prose vv.6–7.
- Ch.19: v.1 athātoaṣṭodarīya- (no avagraha), v.3 mūtrāghātaḥ singular, śophāḥ (CSO śothāḥ), dvididhamāmaṃ (dvividham), no-avagraha catvāroapasmārāḥ/catvāroakṣirogāḥ, opening iha khalva- in caraka.net absent in CSO; v.4 kramijātayaḥ (krimijātayaḥ), kṣudrāannajā; v.5 sarvā divasam (CSO sarvaṃ), nātiartante (nātivartante); v.7 tathāāgantum.

## Known gaps
- Sushruta / Ashtanga Hridaya / Ashtanga Sangraha chapters still subsets; nothing verified anywhere; no translations/word-by-word; pada_breaks line-level; meters generic.
- Ch.14–17 lack CSO cross-check (site unreachable batches 8–9); ch.18 CSO only cached crawl. Re-cross-check when CSO reliably live.
- Q-bank unchanged (21 questions).

## Recommended next batch
1. Charaka Sutrasthana Ch.20 Maharogadhyaya (closes Roga Chatushka) + Ch.21 Ashtauninditiyadhyaya (opens Yojana Chatushka).
2. Re-cross-check ch.14–18 against Charaka Samhita Online when reliably reachable.
3. Owner spot-check flagged readings (esp. 18.6–7, 19.4 restoration); decide licensing/verification path before public release.

## Files for parent to push
`data/samhita/charaka/sutrasthana/chapter-18.json`, `chapter-19.json`, `data/manifest.json`, `data/qbank/manifest.json`, `CORPUS-BATCH-10-REPORT.md`.
