# Corpus Batch 89 — Sharangadhara Samhita (Sushruta Project eTexts TEI import)

Date: 2026-12-27. Status: all draft, 0 verified.

## Source & licence (inspected before import)
- Sushruta Project eTexts `sarngadharasamhita-mula.xml` — https://sushrutaproject.github.io/eTexts/eSharngadhara/assets/tei/sarngadharasamhita-mula.xml (retrieved 2026-12-27)
- TEI header: root text (mula) only, derived from the CCRAS (Central Council for Research in Ayurvedic Sciences, Ministry of Ayush) e-Sharngadhara digitization; licence **CC0 1.0 Universal (public domain dedication)** verbatim in header. **The header names no print editor or year** — provenance in every file says exactly that (open item, not a blocker). No commentary interleaved except the embedded-prose cases flagged below.
- Structure: 32 adhyaya divs in 3 khandas (`sd.1.1`–`sd.3.13`; Purva 7, Madhyama 12, Uttara 13), all heads present; `ab[@type=mula]` 959; `seg[@type=unit]` 2,408; editorial notes 118, kept separate from mula. Adhyaya numbering is per-khanda in the TEI and is followed here (`SH.PU/MA/UT.<adhyaya>.<verse>`).

## Counts (32/32 chapters, 2,430 records)
- Purvakhanda 451 (62/34/27/26/74/29/199), Madhyamakhanda 1,289 (43/177/13/9/29/165/105/48/212/92/103/293), Uttarakhanda 690 (34/36/33/49/51/34/16/63/25/21/154/45/129).
- Breakdown: 2,393 numbered seg records (2,408 segs − 15 colophon segs) + 6 standalone numbered verses standing outside their seg (PU.1.44, PU.5.18, MA.1.30, MA.2.62, MA.8.44, MA.11.60) + 31 standalone unnumbered records (concluding/additional half-verses and prose fragments retained as sourced; `verse_number <prev>-1` is an editorial locator, flagged in notes; incl. a stray half-line after the Purva 3 colophon duplicating Purva 4's opening).
- Filed as grantha `sharangadhara` / code `SH`, sthanas `purvakhanda/PU`, `madhyamakhanda/MA`, `uttarakhanda/UT`, phase 2, tier `laghu_trayi`. Planned manifest id `sharangdhara` renamed to `sharangadhara` deliberately on import (correct transliteration; no data path or app reference existed under the old spelling — only the tier work id and one test assertion, both updated).

## Conversion & QA
- Converter: `scripts/import-sharangadhara-etexts.py` (companion to the Madhava converter, reusing its transliteration helpers; Madhava script untouched). Devanagari deterministic from IAST; pada_breaks from TEI lines.
- Split verses joined: 468 pending fragments (`lg[@part=I]` 441 + `lg[@part=M]` 5 first/middle halves outside the seg, plus prose headings) joined into their numbered record. 730 prose recipe headings (seg direct text / ab text, incl. 54 with `--`) kept as the record's first line with the trailing separator stripped.
- 118 TEI editorial notes moved to per-verse notes (inline variant readings in this TEI already live in those notes; 0 further inline extractions). Colophons (final seg, seg/lg tail, or after a concluding half-verse) excluded from verse count and quoted in `summary_note`.
- Source numbering retained verbatim, never renumbered: print typos `||458||` (for 58) and `||364||` (for 86) in MA.10, `||911||`/`||982||` in MA.12, 168 for 138 and duplicate 118 in PU.7, 225 for 125 and range seg 40-44 in UT.11, range seg 195-197 in MA.9, plus further gaps/duplicates/out-of-order numbers (67 numbering anomalies flagged in per-verse notes; 18 duplicate verse_numbers keep verbatim `verse_number` with an ID occurrence suffix `-2`, …).
- Commentary leaks flagged, not copied as mula: UT.11 seg 40-44 is embedded commentary prose (glosses) — mula heading kept as text, prose moved to notes; MA.9 seg 195-197 editorial variant prose moved to notes; 2 commentary siglum leaks (`dī.`/`gū.`) at headings moved to notes; UT.13 duplicate seg 104 (`gū. - sarpir ghṛtam`) retained as a flagged record.
- Every chapter passed `scripts/import-samhita.mjs` gate; manifest regenerated.
- Validator PASS: 776 chapters, 41,801 shlokas, 0 verified / 41,801 draft; Q-Bank 21 draft. Tests: 52 passed (browser-e2e not run locally — Playwright not installed in VM; CI runs it). App v3.8.0 (APP_VERSION bump for SW cache rotation).
- Code: `sharangadhara`/`SH` added to validator (VALID_GRANTHAS, ID regex, cited-ref regex; existing `sushruta_project_cc0` allowlist passes, no widening), chapter/manifest schema enums, cross-Samhita search filter, research citation map; manifest tier `laghu_trayi` with Sharangadhara optional/phase 2.

## Caveats
Draft transcription of a single TEI source; pending verification against a print edition (none named in the TEI header — identifying the CCRAS source edition is an open item). Source numbering anomalies, parenthetical additional verses, and concluding half-verses are retained as sourced. No translation added.
