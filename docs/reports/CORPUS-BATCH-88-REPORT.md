# Corpus Batch 88 — Madhava Nidana (Sushruta Project eTexts TEI import)

Date: 2026-12-27. Status: all draft, 0 verified.

## Source & licence (inspected before import)
- Sushruta Project eTexts `madhavanidana-mula.xml` — https://sushrutaproject.github.io/eTexts/eMadhava/assets/tei/madhavanidana-mula.xml (retrieved 2026-12-27)
- TEI header: root text (mula) only, derived from NIIMH/CCRAS e-Madhavanidana digitization; print edition ed. Yadavasarman Trivikrama Acharya (1955); author Madhavakara; licence **CC0 1.0 Universal (public domain dedication)** verbatim in header. No commentary interleaved (commentary blocks omitted in this file).
- Structure: 70 adhyaya divs `mn.1`–`mn.70`, no sthana division, all heads present; `ab[@type=mula]` 1,031; `seg[@type=unit]` 1,638 (incl. 71 colophon segs); variant notes 324, kept separate from mula.

## Counts (70/70 chapters, 1,579 records)
- 1,567 numbered seg records (1,638 segs − 71 colophon segs; ch. 20 has a second empty `||20||` colophon seg) + 3 standalone numbered verses standing outside their seg (ch. 2 inserted vv. 1–2 before v. 25; ch. 31 v. 24 before v. 23) + 9 standalone unnumbered parenthetical additional verses (after 3.19, 8.23, 9.3, 12.15, 13.1, 17.19, 22.43, 22.46, 59.54; verse_number `<prev>-1` is an editorial locator, flagged in notes).
- Filed as grantha `madhava-nidana` / code `MN`, pseudo-sthana `nidanasthana`/`NI` (work has no sthana division; keeps canonical `MN.NI.<adhyaya>.<verse>` IDs and path schema), phase 2, tier `laghu_trayi` planned → active.
- Chapter 70 is the visayanukramanika (index/table of contents): imported and flagged in `summary_note`.

## Conversion & QA
- Converter: `scripts/import-madhava-etexts.py` (stream parser designed for reuse with Sharangadhara eTexts TEI; reuses Charaka SARIT IAST→Devanagari transliteration). Devanagari deterministic from IAST; pada_breaks from TEI lines.
- Split verses joined: 202 pending fragments (lg / lg[@part=I] first halves outside the seg, incl. 111 part-I / 111 part-F halves and 8 l[@part=F]) joined into their numbered record by matching `|N|` marker or bare part-I; 24 `...` split markers stripped on join.
- 324 TEI variant notes and 803 editorial source citations (e.g. `(va. ni. a. 1)`, incl. citations inside seg lines and one split across lg part I/F) moved to per-verse notes; colophons excluded from verse count and quoted in `summary_note`.
- Source numbering retained verbatim, never renumbered: inserted parenthetical verses restart numbering (ch. 2 vv. 1–5 after 25 and further restarts; ch. 3, 4, 26, 59), ch. 48 prints 11 before 10 then 11 again, ch. 2 seg 2 also completes v. 32, ch. 4 seg 2 contains inserted vv. 1–2. 18 duplicate verse_numbers keep verbatim `verse_number` with an ID occurrence suffix (`-2`, …) and an explanatory note.
- Ch. 21 spot-check: TEI header warns of an untransliterated Atankadarpana passage in adhyaya 21 of the full edition; in this mula-only file there is no `seg[@type=untransliterated]` (commentary omitted) — all 9 verses are clean IAST mula. Flagged in chapter `summary_note`.
- Every chapter passed `scripts/import-samhita.mjs` gate; manifest regenerated.
- Validator PASS: 744 chapters, 39,371 shlokas, 0 verified / 39,371 draft; Q-Bank 21 draft. Tests: 52 passed (browser-e2e not run locally — Playwright not installed in VM; CI runs it). App v3.7.0 (APP_VERSION bump for SW cache rotation).
- Code: `madhava-nidana`/`MN` added to validator (VALID_GRANTHAS, ID regex, cited-ref regex; existing `sushruta_project_cc0` allowlist passes, no widening), chapter/manifest schema enums, cross-Samhita search filter, research citation map; manifest tier `laghu_trayi` active with Madhava optional/phase 2.

## Caveats
Draft transcription of a single TEI source; pending verification against the 1955 print. Parenthetical additional verses and restarted numbering are retained as sourced. No translation added.
