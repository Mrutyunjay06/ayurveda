# Corpus Batch 23 Report — Charaka Vimanasthana Ch.5–6

Date: 25 Dec 2026. Held locally for mega-batch landing of Vimanasthana (not pushed; parent lands).

## Chapters added
- `data/samhita/charaka/vimanasthana/chapter-05.json` — Srotovimanadhyaya, **31/31**, draft. Gadya prose vv.1–9; Padya vv.10–31. Srotas: as many kinds as corporeal entities, definition as passages conveying transforming dhatus, rejection of person-as-srotas-aggregate, countable vs innumerable, thirteen gross srotas (prana/udaka/anna/rasa/rudhira/mamsa/meda/asthi/majja/shukra/mutra/purisha/sveda) with roots and vitiation signs, synonyms (sira/dhamani/rasayani/nadi/pantha/marga etc.), mutual provocation and dosha as vitiator, per-srotas causes vv.10–22, general cause, four vitiation signs, form/colour, treatment by analogy (shvasa/trishna/ama, Vividhashitapitiya remedies, mutrakricchra/atisara/jvara).
- `data/samhita/charaka/vimanasthana/chapter-06.json` — Roganikavimanadhyaya, **22/22**, draft. Gadya prose vv.1–18; Padya vv.19–22. Disease-groups by five paired criteria (prognosis/strength/seat/cause/origin), one vs ten vs countable/uncountable, classification-principle defence and 'roga' polysemy, uncountable diseases vs countable doshas, mental (rajas/tamas) and bodily doshas with disorder lists, threefold provocation, combination/anubandhya-anubandha/sannipata-samsarga, four agnis and four person-kinds, refutation of dosha-prakriti as natural, four regimens, vatala/pittala/shleshmala counteraction in detail, royal-physician verse.

Devanagari + IAST + line-level pada_breaks, IDs CS.VI.5.x / CS.VI.6.x, schema/key order matching vimanasthana ch.1–4, no translations copied. Corpus **2,324 → 2,377 shlokas** (+53), 49 chapter files. Manifest: sutrasthana 30/30, nidanasthana 8/8, vimanasthana 6/8.

## Provenance
- Mula: caraka.net API `/api/v1/chapter/3/5` (13 grouped entries → 31) and `/3/6` (20 grouped entries → 22), retrieved live 25 Dec 2026 (HTTP 200).
- Counts 31/22 match SARIT TEI NSP 1941 via nighantu.ageayurveda.com vimanasthana/5/ and /6/ (both live, "runs to 31/22 verses").
- CSO cross-check: Sroto Vimana and Roganika Vimana pages cross-checked via cached text fetch (crawled 25 Dec 2026 and 24 Dec 2026 respectively); direct curl retrieval failed for both — live CSO re-check queued, stated in both files. Numbering confirmed incl. ch.5 vv.4–5 / 6–7 splits. No mula copied from CSO.
- Licensing flag in both files: mula public domain; CSO CC BY-NC-SA vs repo CC-BY-SA-4.0; re-verify vs NSP 1941 print / SARIT (CC BY-SA 3.0) before verified/public release.
- Fidelity: Devanagari word count identical to caraka.net source (ch.5: 440 words; ch.6: 536 words; only rubric `---` separator spacing differs).

## Boundary decisions
- Ch.5 grouped entry "4" split into vv.4–5 (`api caike…tadanyattebhyaḥ` / `atibahutvāt…punranye`) and entry "7" into vv.6–7 (`teṣāṃ tu khalu…ajñānavatām` / `tadyathā---prāṇodaka…śarīram`) per CSO numbering; entries 10–22, 26–28, 29–31 split at `//`.
- Ch.6 grouped entry 20–22 split at `//`; all other entries single verses.
- Attached rubrics `bhavanti cātra` (VI.5.10), `bhavati cātra` (VI.6.19), `tatra ślokāḥ` (VI.5.29, VI.6.20): retained in Devanagari with ` --- `, stripped from transliteration, uncounted.
- Colophons excluded, noted on final verses (VI.5.31, VI.6.22).

## Flagged readings (source retained, none emended)
- VI.5.3 `vāapyabhigacchanti`; VI.5.4 `sarvagatarvāt` (CSO sarvagatatvāt); VI.5.5 `parisaṅkhyāni` (CSO parisaṅkhyeyāni); VI.5.8 `niśeṣavijñānaṃ` (CSO viśeṣa-), `midovahānāṃ`, Devanagari replacement characters in `atigrathita-`; VI.5.9 spacing `śarīracchidr āṇi`, `itareśāṃ`; VI.5.10 `raukṣyāhvyāyāmāt` (CSO raukṣyādvyāyāmāt); VI.5.16 `midovāhīni`; VI.5.22 Devanagari replacement characters in `svedavāhīni`; VI.5.24 `granthayoapi`; VI.5.28 `mautrakṛcchrikī`, `tathāatisārikī`.
- VI.6.3 `prabhāvalādhiṣṭhāna-` (CSO prabhāvabala-); VI.6.4 `tādbhinnaṃ` (CSO purastādbhinnaṃ), spacing `santihyarthāntarāṇi`; VI.6.5 `citto(to)dvega-` (CSO citto(nto)-); VI.6.10 parenthetical `(prāyaḥ)`; VI.6.12 avagraha-less `tīkṣṇoagniḥ` etc.; VI.6.13 Devanagari replacement characters in `manuṣyāṇāṃ`; VI.6.14 `anu(nna)praṇidhānāni`; VI.6.15 `putuṣā` (expected puruṣā), `tantrānatarīyāṇāṃ`; VI.6.16 spacing `vismā panavismāraṇāni`; VI.6.17 `caiṣadha-`, `kṣaṇeagrya-`, spacing `saugandhik apadmānugataiśca`, `manoanugānāṃ`, Devanagari replacement characters in `abhiprokṣaṇaṃ`; VI.6.18 `doṣauḥ`, `balavarśa-`, spacing `utsāda nāni`; VI.6.22 `vimāneasmin`.
- Generic Padya meter (unscanned), as in earlier batches.

## Validation
- `npm run manifest:update` → 49 chapter files, 2,377 shlokas indexed.
- `npm run validate` → **PASS: Corpus valid (49 chapters, 2377 shlokas: 0 verified, 2377 draft) · Q-Bank valid (3 shards, 21 questions).**
- `node tests/run-tests.mjs` → **28 passed.**

## Gaps / next
- Draft only, no NSP print verification, generic meters, no translation. CSO live re-check queued for both chapters (cached fetch used).
- Next: Vimanasthana Ch.7 Vyadhitarupiya + Ch.8 Rogabhishagjitiya completes Vimanasthana 8/8 for single mega-batch landing.
