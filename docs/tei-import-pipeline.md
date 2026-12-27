# TEI → chapter JSON import pipeline

Proven on Ashtanga Hridaya Sutrasthana 1–6 (corpus batch 58, 2026-12-25).
Reuse for Sushruta and Ashtanga Sangraha (Brihat Trayi), inspecting each
file's header/structure first — TEI dialects differ per text.

## Sources (actually retrieved 2026-12-25)

1. **SARIT TEI** — `https://raw.githubusercontent.com/sarit/SARIT-corpus/master/astangahrdayasamhita.xml`
   (repo also has `susrutasamhita.xml`, `astangasangraha.xml`).
   AH file: Das & Emmerick e-text (1997, print Groningen 1998), TEI by
   Mahoney/SARIT, **CC BY-SA 3.0**. Clean stanza markup:
   `body/div[@type=part]/div[@type=chapter]/lg[@type=stanza]/l`,
   each `l` = half-verse with `xml:id`/`label` like `Ah.1.1.001a`,
   compound hyphens (`rāgādi-rogān`), printed verse number at end
   (`|| 1 ||`), variant readings in `note[@type=variants]`.
2. **Sushruta Project eTexts** — `https://sushrutaproject.github.io/eTexts/eHrdaya/assets/tei/astangahrdaya-mula.xml`
   **CC0 1.0**, vedotpatti.in (IAIM/FRLHT, NIIMH e-Samhita software),
   print source Kunte et al. 1939. Structure:
   `div[@type=sthana]/div[@type=adhyaya]/ab[@type=mula]` with
   `seg[@type=unit][@n]`. **Caveat found in pilot:** the mula file
   interleaves commentary introduction phrases (e.g. "idānīm
   iṣṭadevatāṃ namaskṛtya…") and dashed redactions where commentary
   interrupted a verse, and seg numbering restarts for varga headings.
   Use as cross-check (titles, main verse sequence), not primary,
   unless a cleaner file is verified. For Sushruta/AS eTexts files,
   re-inspect for the same flaw before choosing primary source.

Licence rule: mula is public domain; SARIT transcription CC BY-SA 3.0
and eTexts CC0 are compatible with repo CC-BY-SA-4.0 with
attribution/share-alike. Never copy modern translations/commentary
(Srikantha Murthy, Vidyotini, CSO English CC BY-NC-SA, GRETIL
reference-only). Keep provenance + licensing flag in every file.

## Conversion rules (AH pilot)

- One `lg` = one shloka record. `verse_number` = printed number in
  the TEI text (`|| N ||`), not a renumbering.
- **Extra/interpolated units are retained, never dropped or silently
  renumbered:** SARIT prints e.g. `29+(1)`, `5-1+1`, `47+1`,
  half-verses `48ū̆`, `28+1ab`. Keep `verse_number` verbatim;
  ID suffix replaces `+`→`plus`, drops parentheses, `ū̆`→`u`
  (e.g. `AH.SU.1.29plus1`, `AH.SU.2.5-1plus1`, `AH.SU.1.48u` —
  validator ID pattern `AH.SU.<ch>.[A-Za-z0-9-]+`). Flag each in
  `notes` as SARIT extra/half verse pending print confirmation.
  Report main vs extra counts separately (AH SU.1: 48 main + 2 extra).
- `transliteration`: TEI IAST lines as-is (hyphens kept — they show
  compound splits), labels/notes stripped, trailing `|| N ||`
  reduced to `||`, whitespace normalised.
- `sanskrit_devanagari` + `pada_breaks`: deterministic IAST→Devanagari
  transliteration per TEI `l` line (pada_breaks = half-verses; do not
  invent quarter-pada splits). Rules: compound hyphens joined;
  space before avagraha removed (`namo 'stu` → नमोऽस्तु,
  `yo '-pūrva` → योऽपूर्व); `ṃ`→ं, `ḥ`→ः, `'`→ऽ, `|`→।, `||`→॥;
  consonant without following vowel takes virama; `ai/au` and
  aspirates are single tokens; word spacing otherwise as sourced
  (e.g. `ity adhyāya` → इत्य् अध्याय, `param ādaraḥ` — print may join;
  flag, don't emend). Verify converter against known verses first
  (AH.SU.1.1, 1.2, 2.1) and scan output for stray Latin/digits.
- Variant `note[@type=variants]` text goes into per-verse `notes`
  prefixed `SARIT variant note:` — research value, zero invention.
- `meter`: generic `Padya` unless individually scanned (AH is mostly
  Anushtubh with longer metres at chapter ends; do not claim).
- Gadya opening/closing formulae (`athāto … vyākhyāsyāmaḥ`, colophons)
  are absent from SARIT stanza markup: state that in `summary_note`,
  do not supply them from memory. (Sushruta/AS prose will need the
  `p`/`ab` handling Charaka used — check what the TEI actually has.)
- Chapter title: TEI head, but prefer received title where they differ
  and note it (AH SU.5 head `Dravyavijñānīya` vs received
  `Dravadravyavijñānīya`, cf. eTexts head).
- Preserve curated `exam_tags`/`high_yield_hooks` from replaced sample
  files by ID; drop placeholder sample translations.
- `verification_status: draft` everywhere; `is_sample_subset: false`
  only when the full TEI chapter is in; `total_expected_verses` =
  records in file (main + extra), with the split in the batch report.

## QA before landing

1. Counts: lg units = records; main sequence 1..N gapless; extras listed.
2. No Latin/digits in Devanagari; no duplicate IDs; IDs match prefix.
3. Spot-check first/last verse + one extra verse against TEI raw.
4. `npm run manifest:update` (re-run at end if concurrent batches are
   editing other chapters), `npm run validate`, `node tests/run-tests.mjs`.
5. Batch report `docs/reports/CORPUS-BATCH-<n>-REPORT.md`: source URLs, licence,
   per-chapter main/extra counts, flagged readings, what was replaced.

## Sushruta dialect (batch 76, SU.1–6)

SARIT `susrutasamhita.xml` (Yamashita-Muroya, Acharya 1931/1938,
CC BY-SA 3.0) is primary; eTexts `susrutasamhita-mula.xml`
(NIIMH-derived) interleaves Dalhana/Haranacandra/Cakrapani glosses
inline in mula (same flaw as AH) and states no licence in its TEI
header — cross-check numbering/titles only. SARIT structure:
`div level1` sthana (first typo'd `leve1`) / `div level2` chapter /
`ab` units with xml:id `Su.<sthana>.<ch>.<n>`; verse halves are
separate `Nab`/`Ncd`(/`Nef`) units, prose+verse share one print
numbering, sub-units `N.0…`, rubrics share the verse's number
(notes, not counted), `+a/+ā` = avagraha elision, `{O.…}` inline
editorials, bracketed verses retained+flagged. One record per
print number. Watch for empty SARIT units shifting ids (SU.6.12
empty → follow print/eTexts numbering, note mapping) and
Sharirasthana 11 chapter divs vs manifest 10. Details:
docs/reports/CORPUS-BATCH-76-REPORT.md.
