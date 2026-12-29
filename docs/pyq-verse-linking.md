# PYQ–verse linking

Links previous-year questions (PYQs) in `data/qbank/` to the source shloka(s)
in the samhita corpus, so a question can be traced back to the mula text it
tests. Precision over recall: a question is linked only when a specific verse
can be identified with confidence as containing the asked fact. Unlinked
questions are left unlinked deliberately — unlinked does **not** mean
unimportant.

## Current state (2026-12-29, on deduplicated qbank 13,579 questions / 139 shards, v3.50.13)

- **1,274 / 13,579 unique questions linked (9.4%)**, 1,283 links total
  (613 high confidence, 670 medium).
- Per exam: AIAPGET 232/1,030, BHU RET 160/1,980, State PSC 808/10,213,
  UGC NET 32/200, UPSC MO 42/156.
- Links by method: `lexical_distinctive` 466, `unique_cooccurrence` 385,
  `curated_override` 192, `quoted_text` 125, `curated_rule` 90,
  `manual_existing` 25.
- Hottest chapters (linked questions): CS.SU.4 (28), CS.VI.8 (25), CS.SU.1 (20),
  DN.VA.1 (17), CS.CI.1 (16), CS.VI.5 (16), CS.SU.26 (15), CS.SU.25 (14),
  SS.SA.6 (13), SS.SU.15 (13). Full table: `data/qbank/heat-map.json`
  (459 chapters with at least one linked question).
- 2026-12-28 expansion: 470 lexical/commentary-retrieved candidates were
  manually reviewed against the mula; 156 accepted (recorded as `force`
  overrides with basis), 314 rejected (added to `deny`). The linker also
  gained unquoted Sanskrit-phrase matching and a duplicate-aware effective
  margin (parallel passages no longer tie the margin to zero).

Links are draft/ai-assisted quality, like the rest of the qbank
(0 verified). Medium-confidence links in particular should be spot-checked
before being presented as verified.

## Schema

Each linked question gains a `shloka_links` array; the pre-existing
`shloka_refs` array (which the UI reads) is kept in exact sync with the
link refs:

```json
"shloka_refs": ["CS.SU.2.18"],
"shloka_links": [
  { "ref": "CS.SU.2.18", "confidence": "high",
    "method": "quoted_text", "basis": "quoted Sanskrit phrase (5 contiguous words) in mula" }
]
```

- `ref` — canonical verse id, must exist in the corpus.
- `confidence` — `high` | `medium`.
- `method` — one of the methods below.
- `basis` — human-readable note on why this verse was chosen.

When all of a question's links fall in one chapter and `grantha` was null,
`grantha`/`sthana`/`adhyaya` are filled from that chapter.

`scripts/validate-corpus.mjs` enforces: link object shape, ref format and
existence in the loaded chapter (`[wrong_verse_link]`), confidence/method
enums, non-empty basis, no duplicate refs, and `shloka_links` refs exactly
equal to `shloka_refs` (`[link_ref_mismatch]`). It also validates
`data/qbank/heat-map.json` (totals consistent with the qbank, per-chapter
`by_exam`/`by_year` sums, chapters sorted by linked count descending).
The JSON schema in `data/schema/qbank.schema.json` mirrors this.

## Methods (priority order)

Implemented in `scripts/link-pyq-verses.py`, deterministic and idempotent:
automatic links are regenerated each run, manual links are preserved.

1. `manual_existing` / `curated_override` — pre-existing `shloka_refs`, plus
   hand-verified links from `scripts/pyq-verse-link-overrides.json` (`force`).
2. `explicit_ref` — a canonical verse id, or a "Grantha + Sthana C.V"
   citation, appears in the prompt and resolves to a real verse.
3. `quoted_text` — quoted Sanskrit matched in the mula: a Devanagari segment
   verbatim in the verse, a roman quoted phrase with ≥3–4 contiguous
   stemmed tokens in the verse transliteration, or (since 2026-12-28) an
   unquoted distinctive 3-token contiguous run in the prompt occurring in
   exactly one verse. Grantha-constrained when the prompt names a grantha.
4. `curated_rule` — hand-written rules for named concepts/formulations whose
   locus is fixed (e.g. agrya-sangraha → CS.SU.25.40, Sitopaladi →
   CS.CI.8.103, Shadanga paniya → SH.MA.2.158). A rule fires only if the
   target verse's mula actually contains the rule keywords, and not when the
   prompt names a different grantha. Chapter-opening/topic-only rules were
   removed after review: the verse must contain the asked fact, not merely
   be about the topic.
5. `unique_cooccurrence` (medium) — exactly one verse (in the named grantha
   if one is named) contains both a rare prompt term and a rare
   correct-answer term.
6. `lexical_distinctive` — IDF-weighted distinctive-token overlap between
   prompt + correct option and verse mula, with transliteration
   normalization (diacritic stripping, aa→a, sh→s, ch→c, ph→f, ksh→ks,
   suffix stemming) and compound-substring token expansion. Grantha-
   constrained when the prompt names a grantha, chapter-constrained when it
   names sthana + chapter. Only strict score/margin tiers are accepted;
   mega-list prose verses (e.g. CS.SU.25.40, CS.SU.4.8) need a much higher
   score because they otherwise false-match everything. Since 2026-12-28 an
   effective margin is also computed against the best runner whose verse
   text is genuinely different (token Jaccard < 0.45), so parallel passages
   in another grantha do not tie the margin to zero; duplicate-aware tiers
   (n≥3, score≥20, eff-margin≥4; n≥3, score≥16, eff-margin≥8; n≥2,
   score≥18, eff-margin≥8) were calibrated on the manually reviewed
   candidate pool, with reviewed rejects in the deny list. High confidence
   requires score ≥ 22 and effective margin ≥ 4, otherwise medium.

Acceptance criterion throughout: the verse must actually contain the asked
fact. A parallel-text verse is acceptable as the source unless the prompt
names a specific grantha, in which case matching is grantha-constrained.

## Reviewed overrides

`scripts/pyq-verse-link-overrides.json`:

- `deny` — question ids whose automatic candidate was reviewed against the
  mula and rejected (wrong verse/chapter, or the fact is not in the verse).
  Deny blocks the quoted/lexical/co-occurrence methods, not explicit
  citations, curated rules, or force entries. 462 ids as of 2026-12-28
  (148 from the first pass, +314 reviewed rejects in the expansion pass).
- `force` — hand-verified links the automatic methods miss
  (`{qid: [{ref, confidence, basis}]}`; 189 questions as of 2026-12-28,
  including the 156 manually reviewed expansion accepts).

When reviewing new candidates, add wrong ones to `deny` rather than lowering
thresholds to chase count.

## Heat map

`data/qbank/heat-map.json`, regenerated by the linker: per
grantha/sthana/adhyaya `linked_questions` counts with `by_exam` and
`by_year`, plus `total_questions`, `linked_questions`, `linked_by_exam`,
`total_by_exam`, and `links_by_method`. A question linked to verses in two
chapters counts once in each; multiple links in one chapter count once.
It is not a qbank shard and is not indexed in `data/qbank/manifest.json`.

## Rerunning

```sh
python3 scripts/link-pyq-verses.py --dry-run   # report only, writes nothing
python3 scripts/link-pyq-verses.py             # writes shards + heat-map.json
npm run manifest:update                        # refresh shard sha256/bytes
npm run validate && npm test
```

Rerunning is idempotent (second run produces no diff). After adding new
questions or corpus chapters, rerun and review newly accepted links before
landing; check the manifest still shows the expected shard/question counts
(only sha256/bytes should change for existing shards).

## Known limitations

- Kashyapa Samhita (`KS`) **is** present in the corpus on disk (`76` chapters /
  `3,571` draft shlokas across `SU`, `VI`, `SA`, `IN`, `CI`, `SI`, `KA`, `KH`;
  Nidānasthāna lost, lacunae preserved, Sanskrit Wikisource `CC BY-SA 4.0`).
  Stage 2C adds anchored `KS` / `KH` compatibility in `scripts/link-pyq-verses.py`
  (keeping `AH.KS.*` for Aṣṭāṅga Hṛdaya *Kalpasiddhisthāna* distinct from `KS.*`),
  but automated relinking has **not** been executed yet; existing Kashyapa-only
  questions remain unlinked pending human-reviewed Stage 3 linking.
- Modern/PSM/research-methodology, author/commentator, and pure factoid
  questions often have no single source verse; they stay unlinked.
- Parallel passages across Brihat Trayi texts mean the linked verse may be
  a parallel locus rather than the exact edition the examiner used, unless
  the prompt names the grantha.
- Answer-key oddities in source papers do not block linking when the verse
  is genuinely the quoted/source locus; the link records the source, not an
  endorsement of the key.
- Only ~9.4% of questions are linked (`1,274 / 13,579`). That is the honest confident subset
  under the current thresholds plus manual review, not a coverage target.
  The remaining ~90.6% are mostly questions whose fact is not in a single
  mula verse (modern/PSM, other texts such as API/Bhaishajya Ratnavali,
  author/history, multi-statement composites, or facts spread across a
  passage), plus retired/disputed items.
