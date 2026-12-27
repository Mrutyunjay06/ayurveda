# Corpus Batch 104 — Sharangadhara Commentary: Adhamalla + Kashirama (all 32 ch)

Date: 2026-12-27 · App v3.25.0 · Draft everywhere, 0 verified.

## Source & licence
- Sushruta Project eTexts `sarngadharasamhita-full.xml`
  (https://sushrutaproject.github.io/eTexts/eSharngadhara/assets/tei/sarngadharasamhita-full.xml,
  retrieved 2026-12-27). TEI header licence verified verbatim by converter
  assertion: "CC0 1.0 Universal (public domain dedication) -- see LICENSE
  in the repository."
- Provenance: TEI derived from e-Sharangadhara (CCRAS, Ministry of Ayush,
  Government of India digitization); header names no print editor/year
  (open provenance item, recorded in every file, as with mula import).
- Structure: 959 mula blocks, commentary dipika/#adhamalla 934,
  gudharthadipika/#kasirama 884, unattributed 2 (Uttarakhanda 3-4, no
  siglum in source, attribution uncertain per header — filed
  unattributed, never guessed).

## Data model
- `data/commentary/sharangadhara/<commentator>/<khanda>/chapter-XX.json`
  (66 files), schema `data/schema/commentary.schema.json`, manifest index
  rebuilt by `scripts/update-manifest.mjs`. Separate layer: mula totals
  unchanged (1,065 chapters / 63,273 records), excluded from default
  search. Converter: `scripts/import-commentary-etexts.py sharangadhara`.
- Records: `verse_refs[]` (range-capable), `text_iast` + deterministic
  `text_devanagari`, `alignment_confidence` exact/range/unmapped,
  provenance, licence, draft. IDs `COM.ADH/KAS/UNA.SH.<khanda>.<ch>.<seq>`.
- Editor foot notes (419 in TEI; 301 inside commentary blocks) excluded
  from tika text, counted per record in `notes`. Siglum labels stripped.

## Mapping
Same model as batches 101-103: commentary block -> corpus verses of
preceding mula block; mula units (2,451; 2,445 matched) aligned by
sequence DP, IAST 4-gram containment + TEI number bonus, drift flagged.
Two mula segs carry range numbers (195-197, 40-44), flagged in notes.
Corpus coverage 2,412 of 2,430 Sharangadhara verses have a tika ref.

| Commentator | Chapters | Records | Exact | Range | Unmapped | Verses covered |
|---|---|---|---|---|---|---|
| Adhamalla (Dipika) | 32 | 934 | 449 | 483 | 2 | 2,335 |
| Kashirama (Gudharthadipika) | 32 | 884 | 411 | 473 | 0 | 2,254 |
| Unattributed | 2 | 2 | 1 | 0 | 1 | 1 |
| Total | 66 files | 1,820 | 861 | 956 | 3 | — |

## QA
- Validator PASS: commentary 355 files / 13,283 tika records
  (12,960 mapped, 323 unmapped, 0 verified); mula unchanged.
- Tests: see landing PR. Version bump 3.24.0 -> 3.25.0
  (package.json, sw.js, assets/js/db.js, README).
- Commentary total: 11,463 -> 13,283.
