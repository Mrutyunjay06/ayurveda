# Corpus Batch 105 — Madhava Commentary: Madhukosha + Atankadarpana (70 ch)

Date: 2026-12-27 · App v3.26.0 · Draft everywhere, 0 verified.

## Source & licence
- Sushruta Project eTexts `madhavanidana-full.xml`
  (https://sushrutaproject.github.io/eTexts/eMadhava/assets/tei/madhavanidana-full.xml,
  retrieved 2026-12-27). TEI header licence verified verbatim by converter
  assertion: "CC0 1.0 Universal (public domain dedication) -- see LICENSE
  in the repository." Explicit CC0, so import proceeded.
- Provenance: TEI derived from e-Madhavanidana (NIIMH, CCRAS, Government
  of India digitization), print source Yadavasarman Trivikrama Acharya
  1955 (same edition the corpus mula follows).
- Structure: 1,031 mula blocks, commentary madhukosa
  (#vijayaraksita #srikanthadatta) 1,031, atankadarpana (#vacaspati)
  1,010. Madhukosha on all 70 chapters; Atankadarpana on 69 (absent
  chapter 70 in source). One Atankadarpana passage in chapter 21 is
  seg[@type='untransliterated'] in source, kept verbatim and flagged.

## Data model
- `data/commentary/madhava-nidana/<commentator>/nidanasthana/chapter-XX.json`
  (139 files), schema `data/schema/commentary.schema.json`, manifest
  index rebuilt by `scripts/update-manifest.mjs`. Separate layer: mula
  totals unchanged (1,065 chapters / 63,273 records), excluded from
  default search. Converter: `scripts/import-commentary-etexts.py madhava`.
- Records: `verse_refs[]`, `text_iast` + deterministic
  `text_devanagari`, `alignment_confidence` exact/range/unmapped,
  provenance, licence, draft. IDs `COM.MAD/VAC.MN.NI.<ch>.<seq>`.
- Editor variant notes (pathantara; 3,682 in TEI, 3,358 inside
  commentary blocks) excluded from tika text, counted per record.

## Mapping
Same model as batches 101-104. Mula units 1,754 (1,634 matched; surplus
units are split verses/citations in source), corpus coverage 1,567 of
1,579 Madhava verses have a tika ref. Unmapped records are
preface/colophon/intro blocks, never forced.

| Commentator | Chapters | Records | Exact | Range | Unmapped | Verses covered |
|---|---|---|---|---|---|---|
| Madhukosha (Vijayarakshita & Shrikanthadatta) | 70 | 1,031 | 623 | 340 | 68 | 1,567 |
| Atankadarpana (Vachaspati) | 69 | 1,010 | 614 | 329 | 67 | 1,526 |
| Total | 139 files | 2,041 | 1,237 | 669 | 135 | — |

## QA
- Validator PASS: commentary 494 files / 15,324 tika records
  (14,866 mapped, 458 unmapped, 0 verified); mula unchanged.
- Tests: see landing PR. Version bump 3.25.0 -> 3.26.0.
- Commentary total: 13,283 -> 15,324.
- Dalhana on Sushruta still not imported (licence unverified).
