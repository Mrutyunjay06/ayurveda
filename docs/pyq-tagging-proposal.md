# PYQ Tagging Audit & Proposal — Corpus Batch 1 (25 Dec 2026)

## Audit of current qbank (data/qbank/)

| Shard | Questions | Types | With year | verification_status |
|---|---|---|---|---|
| aiapget/samhita-siddhanta.json | 10 | 7 direct_ref, 1 assertion_reason, 1 match_pairs, 1 pyq | 3/10 | all draft |
| state-psc/brihat-trayi-core.json | 5 | 4 direct_ref, 1 pyq | 3/5 | 3 draft, 2 ai_assisted |
| upsc/swasthavritta-clinical.json | 6 | 2 clinical_case, 2 direct_ref, 1 assertion_reason, 1 pyq | 1/6 | all draft |
| **Total** | **21** | only **3** are `question_type: "pyq"` | **7/21** | **0 verified** |

What already works:
- Every question has non-empty `shloka_refs`, and **all 22 refs resolve** to verses present in the corpus (checked 25 Dec 2026, before and after adding CS.SU.3). No dangling links.
- `exam_tracks`, `grantha/sthana/adhyaya`, `subject`, `state_psc_tag` are populated.
- Schema already defines `year`, `pyq_kind` (official/recalled), `source_ref`, `origin`, `status`, `reviewer`, `reviewed_at`, `language`, `revision` — see `data/templates/pyq-tika-template.json`.

Gaps:
1. **Provenance fields are unused in live shards**: `pyq_kind`, `source_ref`, `origin`, `status`, `reviewer`, `reviewed_at`, `language` are absent on all 21 questions. A question with a year (e.g. `Q.AIAPGET.CS.SU.1.002`, 2021) does not say whether it is an official paper question or recalled, or where it was sourced. **Do not present these as verified PYQs** until sourced.
2. **Year without source**: 4 questions carry a year but `question_type` is not `pyq` — ambiguous whether the year is a real paper year or a placeholder.
3. **No topic/concept tags**: filtering is only by exam/subject/chapter. Students revise by concept (e.g. `yukti`, `tridosha`, `dinacharya`, `kushtha-lepa`).
4. **No difficulty / repeat-frequency**: PYQ value is largely "asked N times" — currently unrecorded.
5. **Scale mismatch**: app UI claims a 1,200-question bank; corpus has 21. Either grow the bank or soften the claim before public release.
6. **Subject taxonomy is shard-level only** (`samhita-siddhanta`, `brihat-trayi-core`, `swasthavritta-clinical`) — no controlled vocabulary per question.

## Proposed tagging scheme (additive, backward-compatible)

Add optional fields to `qbank.schema.json` question items (all optional so existing shards stay valid):

```jsonc
"topic_tags": ["yukti", "matra-kala"],        // controlled vocab, lowercase kebab-case, 1-4 per question
"concept_tags": ["samanya-vishesha"],          // optional, finer than topic
"difficulty": "easy|medium|hard",              // editorial, set at review
"pyq_occurrences": [                            // only for real PYQs; one entry per paper appearance
  { "exam": "AIAPGET", "year": 2021, "paper": "AIAPGET-2021", "q_no": null,
    "kind": "official|recalled", "source_ref": "official paper URL / recall source" }
],
"answer_key_source": "official|editorial|disputed",
"linked_chapter_path": "samhita/charaka/sutrasthana/chapter-03.json" // derivable; only if UI needs it
```

Rules:
- `question_type: "pyq"` **requires** at least one `pyq_occurrences` entry with `source_ref`; otherwise downgrade to `direct_ref`.
- `year` (legacy) should mirror the earliest occurrence year; new imports set occurrences only.
- `topic_tags` from a controlled list kept in `docs/topic-vocabulary.md` (create when tags exceed ~30); free tags allowed in draft, normalized at review.
- Validator additions (future, app-code change — owner's call): warn on `pyq` without occurrence, warn on dangling `shloka_refs` (currently none), warn on year-without-source.

## Sample

`docs/pyq-tagging-sample-draft.json` shows the proposed fields applied to 6 existing questions (draft only, not a live shard, not counted by the manifest). Their `shloka_refs` already exist in the corpus; no PYQ provenance is asserted — occurrences are left empty pending sourcing.
