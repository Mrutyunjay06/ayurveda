# Corpus Batch 103 — Charaka Commentary: Chakrapanidatta (Ayurvedadipika, all 120 ch)

Date: 2026-12-27 · App v3.24.0 · Draft everywhere, 0 verified.

## Source & licence
- Sushruta Project eTexts `carakasamhita-full.xml`
  (https://sushrutaproject.github.io/eTexts/eCaraka/assets/tei/carakasamhita-full.xml,
  retrieved 2026-12-27). TEI header licence verified verbatim by converter
  assertion: "CC0 1.0 Universal (public domain dedication) -- see LICENSE
  in the repository."
- Header provenance asserted: Cakrapanidatta (Ayurvedadipika) as
  commentator author; TEI derived from e-Caraka (NIIMH e-Samhita, CCRAS);
  print source Yadavasarman Trivikrama Acharya 1941 (same NSP edition the
  SARIT-based corpus mula follows); extent 120 adhyayas / 8 sthanas.
- Structure asserted: 3,440 mula blocks strictly alternating with 3,440
  commentary blocks, every commentary block
  `subtype="ayurvedadipika" resp="#cakrapanidatta"`; mula units are
  `seg[@type='unit']` (9,685 segs), commentary segs carry plain/range
  labels (e.g. `8-14`). Cikitsa 1–2 are divided into 4 padas each in the
  TEI; corpus IDs there are `CS.CI.<ch>.<pada>-<verse>`.

## Editor notes excluded (not Chakrapani)
`note[@place='foot'][@type='variant']` pathantara of the printed edition:
1,514 inside commentary blocks (904 records) are excluded from
`text_iast`/`text_devanagari` and counted per record in `notes`; mula
editor notes (2,507) are likewise excluded from alignment text. Never
silently mixed into the tika.

## Pilot (CS.SU.1, run internally first, then scaled in same landing)
57 records: 31 exact, 25 range, 1 unmapped (chapter colophon);
140/140 corpus verses covered; 145 mula units, 144 matched (colophon
unit unmatched); 118 editor notes excluded across 28 records; 9 trailing
half-verse lead-ins; bracketed extra verse after 66 text-matched inside
corpus CS.SU.1.66; mangala verses 1–6 + long introduction sit in the
first block, mapped exact to CS.SU.1.1 and flagged. Pilot clean, so all
120 chapters landed in the same batch.

## Data model
- `data/commentary/charaka/chakrapani/<sthana>/chapter-XX.json` (120 files),
  schema `data/schema/commentary.schema.json`, manifest index
  `manifest.commentaries` rebuilt by `scripts/update-manifest.mjs`
  (289 files total). Separate layer: mula totals unchanged
  (1,065 chapters / 63,273 records), excluded from default search.
  Converter: `scripts/import-commentary-charaka.py` (`--only SU.1` pilot).
- Records: `verse_refs[]` (range-capable), `text_iast` + deterministic
  `text_devanagari`, `alignment_confidence` exact/range/unmapped,
  provenance, licence, draft. IDs `COM.CAK.CS.<sthana>.<ch>.<seq>`.

## Mapping (all 120 chapters)
Commentary block -> corpus verses of the preceding mula block. Mula
units (segs; seg-less blocks split at |N| markers; prose sub-sections
sharing one TEI number, e.g. NI.1.12 / VI.1.22 / VI.1.25, map to the one
corpus record that merges them) aligned by sequence-constrained DP
maximising IAST 4-gram text containment + TEI-number bonus (pada-aware
for CI.1/CI.2). Text wins over number; drift explicit in notes.
Trailing half-verse lead-ins (397, e.g. `…|15|` after segs 8–14) do not
add a ref to that block's record — the commentary seg label confirms
this — and are flagged. Chapter/pada colophon and catuska-closing units
never match a verse. Commentary seg labels are a cross-check only:
13 disagreements flagged, mula text/sequence followed (e.g. CI.4 label
72-84 for mula 82-84; CI.13 label 85-88 for mula 75-88, with seg "74"
between 83 and 85 text-matched to verse 84; CI.23 label 95-122 for mula
105-122; SU.26 label 74-79 for mula 73-79).

| Sthana | Chapters | Records | Exact | Range | Unmapped |
|---|---|---|---|---|---|
| SU | 30 | 783 | 377 | 376 | 30 |
| NI | 8 | 153 | 90 | 55 | 8 |
| VI | 8 | 261 | 193 | 60 | 8 |
| SA | 8 | 278 | 190 | 80 | 8 |
| IN | 12 | 134 | 45 | 77 | 12 |
| CI | 30 | 1,314 | 352 | 926 | 36 |
| KA | 12 | 212 | 111 | 89 | 12 |
| SI | 12 | 305 | 125 | 168 | 12 |
| Total | 120 | 3,440 | 1,483 | 1,831 | 126 |

All 126 unmapped are colophon-only blocks (120 chapter + 6 pada
colophons), never forced. Corpus coverage: 9,533 of 9,540 Charaka
verses have a tika ref; the 7 uncovered are recap verses with no tika
in the source (CS.SU.19.8, CS.SU.19.9, CS.SU.22.44, CS.SU.23.40,
CS.SU.24.59, CS.SU.24.60, CS.SU.25.51) — their blocks carry only the
chapter colophon. Units: 9,615/9,751 matched (unmatched = colophon/
catuska closings). No source glyph defects found; no Latin letters in
generated Devanagari. Range sizes up to 50 verses (CI.30) as chunked by
the source.

## UI
No UI change needed: verse-drawer Tika tab and Research Layer panel are
manifest-driven (commentary summarised by commentator/work/grantha).
Research placeholder text updated (Dalhana now the remaining target).
Version bump v3.24.0 (package.json, sw.js, db.js, README, tests) so
installed PWAs drop the old cache/manifest.

## QA
- Converter: licence verbatim + header provenance + alternation/resp
  asserts PASS; pilot CS.SU.1 stats above.
- `npm run manifest:update`: 289 commentary files, 11,463 records indexed
  (3,440 new Chakrapani + 8,023 Hridaya).
- Validator: PASS (1065 chapters, 63273 shlokas draft; Commentary valid
  289 files, 11463 tika records: 11143 mapped, 320 unmapped, 0 verified;
  Q-Bank 141). Pre-existing draft-baseline warnings only.
- Tests: see PR (commentary test derives expectations from manifest;
  asserts Chakrapani 120 ch, CS.SU.1 covers 140/140 with 1 unmapped,
  Arunadatta 120 ch, Hemadri 49 ch, mula total unchanged).
