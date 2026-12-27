# Corpus Batch 77 — Sushruta Sutrasthana 7–12

Date: 2026-12-25. Local only, **not pushed** (held for mega-landing).
Brihat Trayi only. Charaka/Ashtanga Hridaya files untouched;
`manifest:update` re-run at end. IDs `SS.SU.<ch>.<n>`. No sample
files existed for these chapters; nothing replaced.

## Sources

SARIT TEI primary, per docs/tei-import-pipeline.md Sushruta section
(batch 76): `https://raw.githubusercontent.com/sarit/SARIT-corpus/master/susrutasamhita.xml`
(Yamashita & Muroya, Acharya NSP 1931/1938, CC BY-SA 3.0; retrieved
2026-12-25). Sushruta Project eTexts mula
(`susrutasamhita-mula.xml`, NIIMH-derived) cross-check only for
titles/numbering — commentary glosses interleaved inline, licence
not stated in TEI header, no eTexts text copied. eTexts seg totals
(minus colophon seg) 22/20/6/9/31/39 agree exactly with SARIT
print numbering; titles agree with SARIT trailers. Licensing flag
in every file; mula public domain, SARIT CC BY-SA 3.0 compatible
with repo CC-BY-SA-4.0 with attribution/share-alike.

## Chapters delivered (complete drafts)

| Ch | Title | Records | Padya | Gadya |
|---|---|---|---|---|
| SU.7 | Yantravidhyadhyaya | 22 | 6 | 16 |
| SU.8 | Shastravacaraniyadhyaya | 20 | 6 | 14 |
| SU.9 | Yogyasutriyaadhyaya | 6 | 2 | 4 |
| SU.10 | Vishikhanupraveshaniyadhyaya | 9 | 2 | 7 |
| SU.11 | Ksharapakavidhyadhyaya | 31 | 10 | 21 |
| SU.12 | Agnikarmavidhyadhyaya | 39 | 24 | 15 |

Total **127 records**, print numbering 1..N gapless in every
chapter, no empty/shifted SARIT units in this range. One record
per print number: verse halves merged (`pada_breaks` = TEI
half-verse lines, SU.8.19 three lines ab/cd/ef), prose
`pada_breaks` = danda segments, `bhavati/bhavataś cātra` rubrics
(SU.8.14, 9.5, 10.6, 10.9, 11.16, 11.31, 12.12, 12.17) in
per-verse notes not counted, colophons not counted. Meter generic
`Padya`/`Gadya (Prose)`, not individually scanned. Devanagari by
deterministic IAST transliteration (`+a/+ā` → ऽ, apostrophe in
transliteration; SU.12 ṁ mapped to ं, transliteration as sourced);
no translation copied or added; `verification_status: draft`
throughout.

Sushruta Sutrasthana now 12/46 chapters, 323 records (196 + 127).

## Flagged (retained as sourced, per-verse notes; none emended)

- Bracketed/uncertain: SU.7.3 `(?.kiṃ kāraṇaṃ…)`, SU.8.7
  `(? pradeśinyagraparva…/)`, SU.8.11 `(? gaṇḍūpadākāramukhī ca)`,
  SU.12.6 `(? karma kurvīta)`, SU.12.9 `(? dahet)`.
- Variant readings `(ā.…)` retained: SU.7.10 nandi(ā.ndī)mukha,
  7.21 śa(ā.śā)stra, 7.22 ni(ā.vi)vartate / adhi(ā.vi)kāri,
  9.4 trapusa i(ā.so)rvāru, 11.5 pa(ā.pā)cana, 11.9
  raktapitta(ā.tti), 12.16 (ā.naṁ).
- SARIT sic: SU.7.6 panñcaviṃśatiḥ, 7.11 bhvataḥ + svaṅnāṃsa,
  7.13 coprariṣṭād, 7.14 ubhuyato; SU.8.3 śāstrāṇi +
  śarārimaukha, 8.4 ānulobhye + vyākkhyātaḥ, 8.5 kṛhṇīyāt,
  8.12 kśārodaka, 8.15 jalaukogni; SU.9.4 udakapūṇa +
  puruśāṅga; SU.10.3 niśikhā + ṣucinā; SU.11.11 svaṇḍaśaḥ /
  nilanālair / aprmattaś (long kshara-paka prose), 11.12 sṛduḥ,
  11.20 kṣāradagdhaṃ ca śīryate (sense expects na), 11.25
  mādhuyaṃ, 11.27 yathādoṣaṃ duplicated; SU.12.7 api va, 12.9
  kṛvā, 12.10 tvaṅnāṃsa, 12.15 va+āśritya, 12.16 taddrudagdhaṃ
  + samyagdgdham, 12.28 cadanaṁ, 12.39 kathaṁcan +
  indravajrāgnidaghe; SU.12 colophon agnikarmavidhair.
  Confirm against NSP 1938 print.
- SU.11.26 internal `//` separators retained; SU.7.15 hyphen
  upayantrāṇyapi-rajju- retained.

## Validation

- QA: records = print numbers 1..N gapless; IDs unique;
  pada_breaks = transliteration lines = Devanagari lines; no
  Latin/digits in Devanagari; first/last verses spot-checked
  against TEI raw (SU.7.1/7.22, 12.1 avagraha, 12.39).
- `npm run manifest:update` → 253 chapter files, **17,590
  shlokas** indexed (17,463 + 127).
- `npm run validate` → **PASS** (all draft, Q-Bank 21).
- `node tests/run-tests.mjs` → **28 passed**.

## Files for landing

`data/samhita/sushruta/sutrasthana/chapter-07..12.json`,
`data/manifest.json`, `data/qbank/manifest.json`, this report.
Next: Sushruta Sutrasthana 13–18, same SARIT-primary pipeline.
