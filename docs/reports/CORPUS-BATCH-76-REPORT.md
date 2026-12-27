# Corpus Batch 76 — Sushruta pilot, Sutrasthana 1–6

Date: 2026-12-25. Local only, **not pushed** (held for mega-landing).
Brihat Trayi only. Charaka/Ashtanga Hridaya files untouched;
`manifest:update` re-run at end. Manifest grantha `sushruta`, code
`SS`, sthana `sutrasthana`/`SU` (IDs `SS.SU.<ch>.<n>`). Existing
2 sample chapters (SU.1: 3 records, SU.2: 2 records) replaced by
complete drafts; curated `exam_tags`/`high_yield_hooks` on SS.SU.1.14
preserved, placeholder sample text dropped.

## Source-choice findings (inspected 2026-12-25)

### 1. SARIT TEI — chosen primary
`https://raw.githubusercontent.com/sarit/SARIT-corpus/master/susrutasamhita.xml`
(2.8 MB, retrieved 2026-12-25). Header: Yamashita & Muroya
transcription of Y. T. Acharya's 1931 and 1938 Bombay (NSP)
editions, without commentaries, **CC BY-SA 3.0**.
Structure differs from AH dialect: `body/div[@type=level1]` sthanas
(first div type is typo'd `leve1`) → `div[@type=level2][@n]`
chapters → units are mostly `ab` (6,824 in file) with `label`
(xml:id `Su.<sthana>.<ch>.<n>`), some `lg/l` elsewhere in file
(3,064 lg), `head` = "prathamo+adhyāyaḥ" only, `trailer` =
colophon with chapter title. Verse halves are separate `ab` units
`Nab`/`Ncd` (occasionally `Nef`); prose and verse share one print
numbering sequence; sub-units `N.0…N.8` occur (SU.1.8, SU.1.25);
`bhavati cātra` rubrics are plain-number units sharing the following
verse's number. Conventions: `+a/+ā` = avagraha elision
(`athāto+adhyayana-`), inline editorial `{O.…}`, footnote `†`+`note`
(SU.1.3 karavīra), bracketed verses `(? … ?)` / `[ … ]`.
Chapter counts per sthana in file: 46/16/**11**/40/8/66 = 187 —
Sharirasthana has 11 chapter divs vs manifest's 10 (total 186);
**flagged for the Sharirasthana batch**, not resolved here.
Clean mula: no commentary interleaving found in SU.1–6.

### 2. Sushruta Project eTexts mula — cross-check only
`https://sushrutaproject.github.io/eTexts/eSushruta/assets/tei/susrutasamhita-mula.xml`
(2.4 MB, retrieved 2026-12-25; NIIMH e-Samhita derived, Acharya
1938; generated 2026-09-23 per header). Structure:
`div[@type=sthana]/div[@type=adhyaya]/ab[@type=mula]` with
`seg[@type=unit][@n]` numbering 1..N plus a colophon seg, variant
`note`s. **Same flaw as eTexts AH mula, confirmed for Sushruta:**
commentary/variant glosses are interleaved inline in the mula text,
e.g. SU.1.1 "‘vedotpattināmādhyāyaṃ’ iti … pā.", SU.1.4
"Hārāṇacandras tu ‘…’ iti paṭhati", SU.5.1 Cakrapani gloss
"‘karmaṇāmagre upaharaṇaṃ …’ iti cakraḥ", SU.6.3–4 parenthetical
Dalhana/Haranacandra explanations. Not usable as primary without
manual decontamination. Licence is **not stated in the TEI header**
(only "see licence information in the repository"), unlike the CC0
AH file — another reason SARIT is primary; no eTexts text copied.
Useful as numbering/title authority: seg totals SU.1–6 =
41/10/56/9/42/**38**, and it exposed the SARIT SU.6 numbering
defect below. Seg boundaries occasionally shift vs SARIT sub-units
(SU.1.7/8, SU.1.24/25) though totals agree. eTexts has its own
typos (SU.5.42 dhṛtena for ghṛtena, where SARIT is correct).

**Decision: SARIT primary, eTexts numbering/title cross-check** —
same pattern as AH batches, for the same documented reason.

## Chapters delivered (complete drafts)

| Ch | Title | Records | Padya | Gadya |
|---|---|---|---|---|
| SU.1 | Vedotpattiyadhyaya | 41 | 6 | 35 |
| SU.2 | Shishyopanayaniyadhyaya | 10 | 2 | 8 |
| SU.3 | Adhyayanasampradaniyadhyaya | 56 | 51 | 5 |
| SU.4 | Prabhashaniyadhyaya | 9 | 4 | 5 |
| SU.5 | Agropaharaniyadhyaya | 42 | 22 | 20 |
| SU.6 | Ritucaryadhyaya | 38 | 18 | 20 |

Total **196 records**, print numbering 1..N gapless in every
chapter. One record per print number: verse halves merged
(`pada_breaks` = TEI half-verse lines), prose `pada_breaks` =
danda segments, SARIT sub-units merged (SU.1.8 nine padas,
SU.1.25 four padas), rubrics in per-verse `notes` not counted
(Charaka precedent), colophons not counted. Meter generic
`Padya`/`Gadya (Prose)`, not individually scanned. Devanagari by
deterministic IAST transliteration (`+a/+ā` → ऽ, transliteration
renders it as apostrophe); no translation copied or added;
`verification_status: draft` throughout; provenance + licensing
flag in every file.

## Flagged

- **SU.6 numbering defect in SARIT:** unit `Su.1.6.12` is empty
  (label only), shifting SARIT ids +1 thereafter (SARIT last verse
  39ab/cd). Records follow print/eTexts numbering (38 total);
  mapping noted on SS.SU.6.12 and in affected per-verse flags.
  Empty unit dropped, no text lost (eTexts SU.6.11/12 confirm).
- **Bracketed/uncertain units retained verbatim:** SU.5.14 verse
  bracketed "(? … ?)" in SARIT (parentheses in eTexts too);
  SU.5.31 middle line bracketed "[ … ]" with extra ef line;
  SU.5.17 abhimṛdya(ā.jya); SU.1.8.3 {O.atīsāra} and SU.6.33
  channo{O.-t}khāta- inline editorials; SU.1.3 footnote variant
  karavīra.
- **SARIT sic readings retained, flagged per verse:** SU.1.14
  vyādhiparimokaṣaḥ (for -parimokṣaḥ), 1.30 catuvidhāḥ; SU.3.3
  ṣoḍśa/ṣaṭsāṣṭiḥ, 3.5 śastrāvacāaraṇaṃ, 3.14 bhaknāśca, 3.45
  cakitsāsu; SU.4.2 yāthovāca, 4.8 gurumukhodbīrṇam/vaiyaḥ;
  SU.5.4 prākhānyāt, 5.6 cikīrśatā, 5.7 miṣajaś/prāṅnukham, 5.8
  viṣālaḥ (no closing danda), 5.9 rubric bhavatścātra, 5.13 tiyak,
  5.19 kuyāt, 5.23 brāhayā, 5.24 sgnī, 5.28 dehāṃ, 5.29 pauruśaṃ,
  5.33 iṛtyā- (mixed prose "iti svāhā" + verse kept as one record),
  5.37 vedadhyāt; SU.6.1 athāta (no visarga), 6.7 bhaganān, 6.13
  varśā-, 6.16 ṣītoṣṇa-, 6.19 to deśaḥ, 6.22 saviyā. None emended;
  confirm against NSP 1938 print.
- Word spacing as sourced (SARIT joins compounds/sandhi,
  e.g. vedotpattimadhyāyaṃ vs sample's split) — flagged in
  pipeline doc, not emended.
- SARIT Sharirasthana 11 chapter divs vs manifest 10 — resolve
  before that sthana's batch.

## Validation

- QA: records = print numbers 1..N gapless per chapter; IDs
  `SS.SU.<ch>.<n>` unique; pada_breaks = transliteration lines =
  Devanagari lines; no Latin/digits in Devanagari except retained
  `{O.-}` editorial (SU.6.33) and compound hyphen (SU.1.3);
  converter verified on SU.1.1, SU.3.1 (avagraha), SU.6.38;
  first/last verses spot-checked against TEI raw.
- `npm run manifest:update` → 247 chapter files, **17,463
  shlokas** indexed (17,272 + 196 − 5 replaced sample records).
- `npm run validate` → **PASS** (all draft, Q-Bank 21).
- `node tests/run-tests.mjs` → **28 passed**.

## Files for landing

`data/samhita/sushruta/sutrasthana/chapter-01..06.json`,
`data/manifest.json`, `data/qbank/manifest.json`, this report,
`docs/tei-import-pipeline.md` (Sushruta section).
Next: Sushruta Sutrasthana 7–12, same SARIT-primary pipeline;
watch for empty/shifted SARIT units and lg/l units in later
sthanas.
