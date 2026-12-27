# Corpus Batch 101 — Commentary Pilot: Arunadatta + Hemadri on AH.SU.1

Date: 2026-12-27 · App v3.20.0 · Draft everywhere, 0 verified.

## Source & licence
- Sushruta Project eTexts `astangahrdaya-full.xml`
  (https://sushrutaproject.github.io/eTexts/eHrdaya/assets/tei/astangahrdaya-full.xml,
  retrieved 2026-12-27). TEI header licence verbatim: "CC0 1.0 Universal
  (public domain dedication) -- see LICENSE in the repository."
- Derived from e-Vagbhata (vedotpatti.in IAIM/FRLHT, NIIMH e-Samhita
  software); print source Kunte et al. 1939.
- Cross-check counts only vs SARIT `arunadatta-sarvangasundara.xml`
  (CC BY-SA 3.0, AVP Research Foundation 2013): SU.1 there has 53 base-text,
  59 commentary1 (Arunadatta), 47 commentary2 (Hemadri) divs vs eTexts
  53 mula, 54 Arunadatta, 53 Hemadri blocks — chunking differs between
  editions; no SARIT text copied, sources not mixed.

## Data model
- `data/commentary/ashtanga-hridaya/<commentator>/sutrasthana/chapter-01.json`
  (sthana segment included so scale-up cannot collide across sthanas).
- Schema `data/schema/commentary.schema.json`; manifest index
  `manifest.commentaries` rebuilt by `scripts/update-manifest.mjs`;
  validator enforces verse_refs exist, confidence matches ref count,
  licence tag, approved source, 0-verified gate, unindexed-file check.
- Records: `verse_refs[]` (range-capable), commentator, work,
  `text_iast` + deterministic `text_devanagari`,
  `alignment_confidence` exact/range/unmapped, provenance, licence, draft.
- Separate layer: never counted in mula totals (still 1,065 chapters /
  63,273 records), excluded from default search (search indexes mula
  chapters only).

## Mapping (AH.SU.1)
Alignment rule: commentary block -> verse(s) ending in preceding TEI mula
block (seg[@type=unit] @n). No-seg mula block = first half of next verse
(trailing |N|), flagged partial-half. Drift handled explicitly: mangala
unnumbered -> AH.SU.1.1; athata gadya seg 1 -> unmapped (no corpus verse);
parenthetical seg 1 -> AH.SU.1.29plus1; colophon seg 1 (48 1/2) ->
AH.SU.1.48u; Arunadatta preface before mula -> unmapped.

| Commentator | Records | Exact | Range | Unmapped | Corpus verses covered |
|---|---|---|---|---|---|
| Arunadatta | 54 | 46 | 6 | 2 | 50/50 |
| Hemadri | 53 | 46 | 6 | 1 | 50/50 |
| Total | 107 | 92 | 12 | 3 | — |

Range chunks: 9-10, 29+(1)-31, 35-38, 40-41, 42-43, 45-48+48u (both).
Known defect retained verbatim + flagged: Hemadri on AH.SU.1.18 source
glyph `vyavāYī` (Latin Y), pending print verification.

## UI
Verse drawer gains a **Tika** tab (Translation / Tika / Source & Edition /
Linked Qs) listing commentators whose verse_refs include the verse, with
alignment badge, Devanagari always, IAST following the reader toggle,
honest empty state "No tika bundled for this verse yet." Research Layer
panel shows live manifest commentary count. Commentary shards load lazily
with the chapter (sha-versioned), offline-missing shard degrades to
empty state.

## QA
- `node --check` all JS: PASS
- Validator: PASS (1065 chapters, 63273 shlokas draft; Commentary valid
  2 files, 107 tika records: 104 mapped, 3 unmapped, 0 verified; Q-Bank 141)
- Tests: 53 passed (new commentary pilot test asserts mula total unchanged)

## Scale-up estimate
- All Hridaya (eTexts full file, counted): Arunadatta 5,996 chunks across
  120 chapters; Hemadri 2,226 chunks (Sutra + Kalpa-Siddhi complete,
  Nidana 1-6, Chikitsa 1-7; absent Sharira/Uttara per TEI header).
  Converter generalisation needed: per-chapter drift rules (mangala/gadya/
  extra verses differ by chapter), prose-heavy chapters, numbering
  restarts. Estimate: Sutrasthana first (30 ch, ~2,949 chunks) as one
  mega-batch after spot-checking this pilot; remaining sthanas similar.
- Charaka/Chakrapani: eTexts full file CC0 with same seg structure
  (per inspection 2026-12-27); expect ~3,400+ chunks (SARIT count 3,447
  divs as proxy) across 120 chapters, prose sutras make alignment
  range-heavier. Pilot CS.SU.1 before committing.
- Dalhana/Sushruta: structure ideal but licence unverified; enquiry first.
