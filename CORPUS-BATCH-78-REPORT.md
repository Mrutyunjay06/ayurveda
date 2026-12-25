# Corpus Batch 78 — Sushruta Sutrasthana 13–18

Date: 2026-12-25. Local only, **not pushed** (held for mega-landing).
Brihat Trayi only. Charaka/Ashtanga Hridaya files untouched;
`manifest:update` re-run at end. IDs `SS.SU.<ch>.<n>`. No sample
files existed for these chapters; nothing replaced.

## Sources

SARIT TEI primary, per docs/tei-import-pipeline.md Sushruta section
(batch 76): `https://raw.githubusercontent.com/sarit/SARIT-corpus/master/susrutasamhita.xml`
(Yamashita & Muroya, Acharya NSP 1931/1938, CC BY-SA 3.0; retrieved
2026-12-25). Sushruta Project eTexts mula
(`https://sushrutaproject.github.io/eTexts/eSushruta/assets/tei/susrutasamhita-mula.xml`,
NIIMH-derived) cross-check only for titles/numbering — commentary
glosses interleaved inline, licence not stated in TEI header, no
eTexts text copied. Titles agree. Numbering differs by edition in
places (eTexts seg maxima SU.13 24, SU.14 45, SU.15 41, SU.16 32
main + bracketed 26(1)–(19), SU.17 18, SU.18 45) — records follow
SARIT print numbering throughout. Licensing flag in every file;
mula public domain, SARIT CC BY-SA 3.0 compatible with repo
CC-BY-SA-4.0 with attribution/share-alike.

## Chapters delivered (complete drafts)

| Ch | Title | Records | Padya | Gadya |
|---|---|---|---|---|
| SU.13 | Jalaukavacaraniyadhyaya | 23 | 6 | 17 |
| SU.14 | Shonitavarnaniyadhyaya | 45 | 20 | 25 |
| SU.15 | Doshadhatumalakshayavriddhivijnaniyadhyaya | 43 | 17 | 26 |
| SU.16 | Karnavyadhabandhavidhyadhyaya | 52 | 39 | 13 |
| SU.17 | Amapakvaishaniyadhyaya | 19 | 12 | 7 |
| SU.18 | Vranalepanabandhavidhyadhyaya | 45 | 23 | 22 |

Total **227 records**. SU.15: 43 records covering numbering 1..44
(26-27 combined prose unit = one record `SS.SU.15.26-27`; sub-units
4.1–4.3 merged into no. 4; three-line units 25, 28, 43). SU.16:
32 main + 20 bracketed extra verses retained, never dropped —
`16+1` (amataila-parisheka, absent from eTexts) and karna-pali-roga
series `26+1`…`26+19` (eTexts seg 26(1)–(19)), IDs
`SS.SU.16.16plus1`, `SS.SU.16.26plus1`…`26plus19`. One record per
print number otherwise: verse halves merged (`pada_breaks` = TEI
half-verse lines), prose `pada_breaks` = danda segments,
`bhavati/bhavanti/bhavataś cātra` rubrics (SU.13.5/14/17/23,
14.5/15/31, 15.23/28/38, 16.11/16, 17.7/11) in per-verse notes not
counted, colophons not counted. Meter generic `Padya`/`Gadya
(Prose)`, not individually scanned. Devanagari by deterministic
IAST transliteration (`+a/+ā` → avagraha; SU.14/17 ṁ mapped to ं,
transliteration as sourced); no translation copied or added;
`verification_status: draft` throughout.

Sushruta Sutrasthana now 18/46 chapters, 550 records (323 + 227).

## Flagged (retained as sourced, per-verse notes; none emended)

- Bracketed/uncertain: SU.13.4 `(? snigdhaśītarūkṣatvāt )`,
  SU.14.11 `(? sarva )`, SU.14.18 `(? ca)sti` + unclosed
  `(? rajasi … bhavati`, SU.14.19 `(? jarā)`, SU.14.21
  `(? pittavadraktenātikṛṣṇaṁ ca)` / `(? jīvaśoṇitamanyatra
  vakṣyāmaḥ )`, SU.16.16+1 and SU.16.26+1…+19 bracketed extra
  series, SU.18.10 bracketed verse in sequence.
- Variant readings `(ā.…)` retained: SU.13.21 (ā.raktamado),
  SU.14.18 naivā(ā.naiva cā)stīti / kṛ(ā.jñā)tvā, SU.15.9
  niṣprabhatvaṃ(ā.tā), SU.17.10 avadā(ā.dī)rya, SU.17.17
  vāte(ā.yvī)ritaḥ, SU.18.12 pravṛtti(ā.ddhi)riti, SU.18.17
  pra(ā.mu)tolī; SU.15.26-27 inline editorial `(O.kriyā)`.
- SARIT sic (confirm against NSP 1938 print): SU.13.7
  tasmāccleṣma-, 13.8 śrṅgeṇa, 13.11 daśe, 13.12 pṛṭṣhe/dirgha-,
  13.13 bhvanti/sabiṣāḥ, 13.18 tābhī, 13.21 patiatāṃ, 13.22
  pradihyādit; SU.14.6 dvyādaśād, 14.12/37 prayatnaḥ, 14.20
  śrīra-, 14.24 pāṇdurogyarśa-, 14.27 skandatvāc, 14.30
  vasrāvitam, 14.35 lavanātaila-, 14.36 meṣaśṛnṅga-; SU.15.11
  pradeke, 15.17 daugandhyaṃ, 15.20 tasamād, 15.23 utttamam,
  15.30 māṃsakṣāyo, 15.32 balakṣīṇi+api, 15.35 mārgartvāc;
  SU.16.2 dhanavatariaḥ, 16.3 prśasteṣu/nakṣatreṣe, 16.10
  hrsva-/bhāhya-/itārā-, 16.12 bhāhyasandhiḥ, 16.15
  shtitaraktaṃ, 16.16 rubric bhvati, 16.20 ataḥnupadravaḥ,
  16.26 ttathā, 16.26+1 nnṇnāṃ/prakupaitā, 26+3 visphiṭa-,
  26+4 parīṣekaiḥ, 26+6 atpāṭakaḥ, 26+7 śṛṇveṣāṃ, 26+9
  godāmedo, 26+18 ma madhukaṃ; SU.17.5 tasyāmsya, 17.14 nṇṇāṃ;
  SU.18.3 ālipa, 18.6 madhaymo, 18.9 togā/nṛām, 18.10
  catrubhāgaṃ, 18.21 durnyāsāhraṇa-, 18.24 śithila ti, 18.27
  paṭṭasaṃcārāhraṇa-, 18.38 durnyastā. Trailers: SU.15
  doṣaghatu-…-vijñānīyao, SU.17 āmapakvaiṣaṇīyo+anāma (sic).

## Validation

- QA: records = SARIT print numbers (SU.15 26-27 combined,
  SU.16 extras as plus-IDs); IDs unique; pada_breaks =
  transliteration lines = Devanagari lines; no Latin/digits in
  Devanagari except retained editorial `(O.` marker (SU.15.26-27);
  first/last verses spot-checked against TEI raw (SU.13.1/13.23,
  15.44 samadoṣaḥ, 16.26+1, 18.10, 18.45).
- `npm run manifest:update` → 259 chapter files, **17,817
  shlokas** indexed (17,590 + 227).
- `npm run validate` → **PASS** (all draft, Q-Bank 21).
- `node tests/run-tests.mjs` → **28 passed**.

## Files for landing

`data/samhita/sushruta/sutrasthana/chapter-13..18.json`,
`data/manifest.json`, `data/qbank/manifest.json`, this report.
Next: Sushruta Sutrasthana 19–24, same SARIT-primary pipeline.
