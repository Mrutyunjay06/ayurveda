# Translation pilot — Charaka Sutrasthana 1 (Dirghanjivitiya), English

Date: 2026-12-25. Status: pilot complete locally, not pushed. All 140 verses.

## Method
- Original English translation + word-by-word (anvaya-order glosses, 6–14 entries/verse)
  generated from the mula, transliteration and pada_breaks already in
  `data/samhita/charaka/sutrasthana/chapter-01.json`. Mula fields untouched (verified
  field-by-field against pre-pilot copy).
- No modern translation copied or consulted (not CSO English, Sharma, or Vidyotini).
  Kaviratna (public domain) was **not** consulted in this pilot; provenance notes say so.
- Technical terms (dosha, rasa, guna, dravya, karma, samavaya, dhatusamya…) retained in
  transliteration with gloss; drug/plant names retained as names; bracketed supplements
  only where the mula is elliptical, marked with [ ].
- Every verse: `translations.en.translation_status: "draft"`,
  `verification_status: "draft"`, `source` + `provenance` stating AI-generated draft,
  unverified, owner spot-check pending.

## Schema changes (backward-compatible, optional fields only)
Existing schema already had `translations.{lang}.{text,source,updated_at,verification_status}`
(reader already renders it; AH.SU.1.1 was the demo). Added optional per-language fields:
- `translation_status` (enum verified|draft|machine_cached)
- `provenance` (string)
- `word_by_word` (array of {term, gloss})
Updated: `data/schema/chapter.schema.json`, `scripts/validate-corpus.mjs` (validation of the
new fields), `assets/js/app.js` (reader renders word-by-word list + provenance under the
translation). No existing file breaks; validation PASS, 28 tests pass after the pilot.

## Quality self-assessment
- Narrative/list verses (transmission story vv.3–40, materia-medica lists vv.68–119,
  physician-ethics vv.120–135): high confidence, literal and complete, lists unabridged.
- Doctrinal/philosophical verses (vv.41–67): faithful but compressed in the mula itself;
  renderings are literal rather than commentarial, so some verses read tersely and a few
  bracketed supplements were needed. This is deliberate for a research database (no silent
  commentary), but students may want an optional explanatory note layer later.
- Known source oddities preserved, not smoothed: v.74 says 20 phalini vs v.86 19 fruits;
  v.94 `aruksham` "not dry"; v.107 `stanyam` glossed "fit for nourishing".
- Word-by-word is key-term glossing in anvaya order, not full morphological analysis
  (no case/tense tagging). Good for study; not a substitute for a tika.

## Hard verses for owner spot-check (10)
1. **SU.1.26** — `anadhikam … anavaseshayan`: scope of "adding nothing" is interpretive.
2. **SU.1.44** — `pravrittir ubhayasya tu`: literal "application is of both"; commentarial
   sense not spelled out in mula.
3. **SU.1.49** — `sarthah` guna enumeration compressed; bracketed supplement used.
4. **SU.1.50** — `na tatraniyato gunah`: `aniyata` ambiguous (inconstant vs non-inherent).
5. **SU.1.54** — deficient (hina) yoga implied by `na`, not named.
6. **SU.1.81–85** — phalini list/classification spans verses; verb arrives only at v.84.
7. **SU.1.94** — `aruksham` rendered "not dry (slightly unctuous)".
8. **SU.1.101** — `samyagdosodare hitam` construal uncertain.
9. **SU.1.121** — `param praptim` rendered literally "supreme attainment".
10. **SU.1.136–140** — summary list highly compressed; translated word-for-word without
    commentary expansion (`sapratyayadravyah`, `vaidyapavado yatrasthah`).

## Extrapolation to full Charaka EN/HI/MR
- Pilot unit: 140 verses EN + word-by-word in one evening session (two parallel halves).
- Charaka total ≈ 8,000+ verse units (corpus already 6,206 indexed and growing; final
  count after Kalpa/Siddhi). At pilot rate ≈ 55–60 chapter-equivalents of this size,
  i.e. roughly 4–8 weeks of background batches for English alone if run daily alongside
  corpus work; list-heavy Chikitsa chapters are slower per verse, narrative faster.
- Hindi: same pipeline, similar rate; terminology choices (retain Sanskrit terms vs Hindi
  equivalents) need owner convention first.
- Marathi: same pipeline but draft quality needs closer owner review; budget extra
  spot-check time per chapter. Recommend EN complete → HI → MR, chapter by chapter in
  syllabus order (Sutra, Nidana, Vimana, Sharira, Indriya, Chikitsa, Kalpa, Siddhi),
  landing with the existing mega-batch rhythm.
- Verification tier: owner (or contributors) flip draft → verified per verse/chapter;
  schema already supports it. Until then every translation stays visibly draft.

## Validation
`npm run manifest:update` OK; `npm run validate` PASS; `node tests/run-tests.mjs` 28 passed.
Not pushed — parent lands with next mega-batch.
