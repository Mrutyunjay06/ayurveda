# Corpus Batch 102 — Hridaya Commentaries Scale-Up: Arunadatta (all 120 ch) + Hemadri (49 ch)

Date: 2026-12-27 · App v3.23.0 · Draft everywhere, 0 verified.
Scale-up of batch 101 pilot (AH.SU.1, kept byte-identical, sha256-verified
by the converter; not duplicated).

## Source & licence
- Sushruta Project eTexts `astangahrdaya-full.xml`
  (https://sushrutaproject.github.io/eTexts/eHrdaya/assets/tei/astangahrdaya-full.xml,
  retrieved 2026-12-27). TEI header licence verified verbatim by converter
  assertion: "CC0 1.0 Universal (public domain dedication) -- see LICENSE
  in the repository."
- Derived from e-Vagbhata (vedotpatti.in IAIM/FRLHT, NIIMH e-Samhita
  software); print source Kunte et al. 1939. No SARIT text copied.

## Source defect found and excluded (not landed)
The SA.4 and SA.5 adhyaya divs append Ashtangasangraha chapters
(SA.4 garbhavyapada; SA.5 angavibhaga + SA.6 siravibhaga) with Indu's
commentary, mislabelled subtype `sarvangasundara`. 199 mula + 199
commentary blocks truncated at the Hridaya colophon and excluded, never
landed as Arunadatta on the Hridaya. That is why the landed total
(8,023) is below the raw TEI chunk count (8,222): genuine Arunadatta
5,797 + Hemadri 2,226. The excluded material is a future Indu/Sangraha
batch candidate.

## Data model
- `data/commentary/ashtanga-hridaya/<commentator>/<sthana>/chapter-XX.json`,
  schema `data/schema/commentary.schema.json`, manifest index
  `manifest.commentaries` rebuilt by `scripts/update-manifest.mjs`
  (169 files). Separate layer: mula totals unchanged
  (1,065 chapters / 63,273 records), excluded from default search.
- Converter generalised: `scripts/import-commentary-hridaya.py`
  (all sthanas/chapters, skips SU.1 pilot).

## Mapping
Commentary block -> corpus verses of the preceding TEI mula block.
Mula block split into units (seg[@type=unit], or seg-less split at
|N| / ||N|| / |N 1/2| markers); units aligned to the chapter's corpus
IDs (including extra/half verses) by sequence-constrained DP maximising
IAST 4-gram text containment + TEI-number bonus. Text wins over number:
drift is explicit in record notes, never forced. Gadya (athata) and
colophon units must prove verse content by text alone, else unmapped.
Examples: KS.6 seg numbers run +1 (seg 2 = verse 1, extra mantra =
4plus1/4plus2ab text-matched); CI.7 segs 14-17 after 93 are verses
94-97; extra verses restart seg numbering at 1 and text-match corpus
extra records; redacted mula (dash runs) assigned by TEI number in
sequence with a note (131 records); numbering-drift notes on 203
records; glyph defects (non-IAST Latin, e.g. vyavāYī, kafāt) retained
verbatim + flagged on 109 new records.

| Commentator | Chapters | Records | Exact | Range | Unmapped |
|---|---|---|---|---|---|
| Arunadatta | 120 (SU 30, SA 6, NI 16, CI 22, KS 6, UT 40) | 5,797 | 4,032 | 1,607 | 158 |
| Hemadri | 49 (SU 30, NI 6, CI 7, KS 6) | 2,226 | 1,620 | 570 | 36 |
| Total | 169 files | 8,023 | 5,652 | 2,177 | 194 |

New in this batch: 167 files, 7,916 records (Arunadatta 5,743 / 119 ch,
Hemadri 2,173 / 48 ch). Hemadri absent Sharira/Uttara and partial in
NI.5-6, CI.4-5, CI.7, KS.1 per the eTexts edition (as-is, not filled).
Unmapped = chapter prefaces (88), athata gadya (97), intro prose (9)
— never forced onto a neighbouring verse.
Corpus coverage: 7,520 of 7,726 AH verses (excl. SU.1 pilot chapter
counted in the 7,726) have at least one tika ref; 206 uncovered are
193 SARIT extra/half verses absent from the eTexts mula sequence plus
13 main verses absent/duplicated in TEI (e.g. AH.UT.4.1 missing,
AH.SU.7.19-20 in a duplicated block) — listed in converter QA, draft.

## UI
Research Layer panel now summarises commentary by commentator/work
(records + chapters from live manifest) instead of listing every file;
Tika-tab empty state updated (no longer pilot wording). Version bump
v3.23.0 (package.json, sw.js, db.js, README, tests) so installed PWAs
drop the old cache/manifest.

## QA
- Converter: licence verbatim assert PASS; pilot sha256 unchanged;
  excluded tail counted (199+199); unit alignment 8,372/8,634 units
  matched (rest gadya/colophon/intro).
- `npm run manifest:update`: 169 commentary files, 8,023 records indexed.
- Validator: PASS (1065 chapters, 63273 shlokas draft; Commentary valid
  169 files, 8023 tika records: 7829 mapped, 194 unmapped, 0 verified;
  Q-Bank 141). Pre-existing draft-baseline warnings only.
- Tests: see PR (commentary test derives expectations from manifest;
  asserts Arunadatta 120 ch, Hemadri 49 ch, mula total unchanged).
