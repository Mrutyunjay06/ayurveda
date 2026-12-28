# Stage 1 Audit — Data Integrity CI Proposal

**Audit date:** 2026-12-28  
**Branch / Base commit:** `audit/stage-1-data-integrity` from `origin/main` @ `e01a1be` (`v3.50.1`)  
**Mode:** Proposal only (zero workflow or script edits made in Stage 1).

---

## 1. Current CI Coverage (`.github/workflows/validate-corpus.yml`)

Currently runs on `push` to `main` and `pull_request` to `main` matching:
`data/**`, `scripts/**`, `assets/**`, `tests/**`, `index.html`, `sw.js`, `manifest.webmanifest`.

Steps executed today:
1. Per-file `node --check` over `assets/js/*.js scripts/*.mjs sw.js tests/run-tests.mjs`.
2. `node scripts/validate-corpus.mjs`.
3. `node tests/run-tests.mjs`.

**Observed blind spots exposed by Stage 1:**
- `data/schema/*.json` drifted silently behind `scripts/validate-corpus.mjs` (missing `KS`, `HA`, `AN`, `RN`, `DN`, `MP`, `UGC_NET`, `BHU_RET`, duplicate `"sharangadhara"`).
- `data/qbank/manifest.json` omits top-level `total_questions`.
- `data/manifest.json` `tiers` prose contradicts its own `granthas` and `works` entries (`RK`, `AY`, `AN`).
- `0 / 1,401` chapter JSONs have a structured `licence` key (unlike `494 / 494` commentary files).
- Docs-only PRs (such as `docs/LICENSING.md`, `NOTICE`, `README.md`, `docs/audits/stage-1/*.md`) do not trigger `validate-corpus.yml` because `docs/**`, `README.md`, and `NOTICE` are absent from the `pull_request.paths` filter.
- No automated check verifies `scripts/link-pyq-verses.py` code/sthāna maps against `data/manifest.json`.

---

## 2. Proposed CI Checks (Fail vs. Warn Severity)

| # | Check | Severity | Target Script / Location | Rule & Rationale |
| --- | --- | --- | --- | --- |
| 1 | **Manifest-vs-disk parity** | `FAIL` | `scripts/validate-corpus.mjs` (existing, keep hard-fail) | Fail on any missing file, unindexed chapter/commentary/shard file, `verse_count`/`question_count` drift, or SHA-256 mismatch. |
| 2 | **Partial / fragmentary text guard** | `WARN` (never `FAIL` when declared) | `scripts/validate-corpus.mjs` | Distinguish **broken manifests** (`FAIL`) from **legitimately partial or fragmentary texts** (`BH` 98/120, `KS` 76 ch / Nidāna lost, `DN` 4/7, `MP` 3/13) via explicit `completeness: "partial" \| "fragmentary" \| "complete"` + `expected_chapters` metadata. Fail only if a text marked `"complete"` loses a chapter unexpectedly. |
| 3 | **Unique IDs (shlokas, commentary, Q-Bank)** | `FAIL` | `scripts/validate-corpus.mjs` | Fail on any duplicate shloka ID across all `1,401` chapters, duplicate commentary record ID across `494` files, or duplicate question ID across `139` shards. |
| 4 | **`shloka_refs` & `shloka_links` parity + target resolution** | `FAIL` | `scripts/validate-corpus.mjs` | Fail on any orphaned ref (missing chapter or shloka ID), malformed ref, or divergence between `shloka_refs` and unique `shloka_links[].ref` values. Explicitly permit valid documented sub-verse/alpha IDs (`KS.CI.2.0-1`, `CS.CI.1.3-32`, `AH.SU.25.42u`) by resolving against on-disk IDs rather than a rigid 4-numeric regex. |
| 5 | **Q-Bank manifest & heat-map parity** | `FAIL` | `scripts/validate-corpus.mjs` | Require `data/qbank/manifest.json` top-level `total_questions` once added; verify `heat-map.json` `total_questions`, `linked_questions`, `total_by_exam`, `linked_by_exam`, `links_by_method`, and `chapters.length` match disk verbatim. Document cross-chapter sum (`1,279` vs `1,275`) as an expected invariant (`sum >= linked_questions`). |
| 6 | **Schema-vs-validator & linker enum sync** | `FAIL` | New lightweight `scripts/check-schema-parity.mjs` (invoked in `validate-corpus.yml`) | Assert exact equality of grantha IDs, grantha codes, and `exam_tracks` across `scripts/validate-corpus.mjs`, `data/schema/manifest.schema.json`, `data/schema/chapter.schema.json` (plus no duplicate enum entries), `data/schema/qbank.schema.json`, and `assets/js/qbank.js` (`CANONICAL_GRANTHA_ORDER`, `GRANTHA_LABELS`). Parse `scripts/link-pyq-verses.py` (`GRAN_CODE`, `STHANA_CODE`, `explicit_refs`) and `WARN` -> promote to `FAIL` after Stage 2 KS PR lands. |
| 7 | **Zero-collision prefix check (`AH.KS` vs `KS.*`)** | `FAIL` | `tests/run-tests.mjs` + `scripts/check-schema-parity.mjs` | Add unit tests confirming `AH.KS.1.1` always parses as `grantha='ashtanga-hridaya', sthana='KS'` and `KS.KH.1.1` always parses as `grantha='kashyapa', sthana='KH'`. |
| 8 | **Optional additive `relationships` field validation** | `FAIL` only when present | `data/schema/chapter.schema.json` + `scripts/validate-corpus.mjs` | Backward-compatible (optional field; omitted on existing records). When present, validate strict enum (`parallel`, `citation`, `commentary`, `variant`), valid target ID resolution on disk, and `verification_status: "draft"` (no invented or auto-verified edges). |
| 9 | **Licensing-metadata presence gate** | `FAIL` (blocked sources / missing `source_edition`) · `WARN` (missing structured `licence`) | `scripts/validate-corpus.mjs` | Keep `FAIL` for missing `source_edition` or any `BLOCKED_SOURCE_PATTERNS` match. Emit `WARN` during Stage 2 backfill for chapter JSONs lacking structured `licence` (`1,401/1,401` today) and for RRS `ch. 18–21, 23–30` (`AYURYOG` pending). Promote structured `licence` presence to `FAIL` once backfilled. |
| 10 | **Doc-snapshot drift guard** | `WARN` (non-blocking initially) | New `scripts/check-doc-counts.mjs` | Extract live counts from `data/manifest.json` and `data/qbank/manifest.json` and warn when `README.md`, `NOTICE`, `docs/LICENSING.md`, `docs/android-corpus-contract.md`, `docs/pyq-verse-linking.md`, or `data/manifest.json` `tiers` prose cite outdated totals or falsely state an existing grantha is missing. |
| 11 | **Human-only `"verified"` guardrail** | `FAIL` (on unreviewed promotion) | `scripts/validate-corpus.mjs` (existing) | Keep requiring explicit reviewer metadata for any `"verified"` item; preserve `0` verified baseline until human print-edition review. |

---

## 3. Proposed Workflow Path-Filter Update

Add these paths to `.github/workflows/validate-corpus.yml` `on.pull_request.paths` once Stage 2 checks are added:

```yaml
      - 'README.md'
      - 'NOTICE'
      - 'docs/LICENSING.md'
      - 'docs/android-corpus-contract.md'
      - 'docs/pyq-verse-linking.md'
```

*(Note: Keep `docs/audits/**` and `docs/reports/**` excluded or run only the fast doc-count script so pure historical report PRs remain fast.)*

---

## 4. Recommended Implementation Order (Stage 2)

1. **PR A — Schema & Manifest Metadata Parity:** Sync `data/schema/*.json` (fix `KS`/`HA`/`AN`/`RN`/`DN`/`MP`, `UGC_NET`/`BHU_RET`, duplicate `"sharangadhara"`), add `AN` to `assets/js/qbank.js`, add `total_questions` to `data/qbank/manifest.json`, and fix stale `tiers` prose (`RK`, `AY`, `AN`) in `data/manifest.json`.
2. **PR B — CI Parity Scripts & Tests:** Add `scripts/check-schema-parity.mjs` (`FAIL`), `scripts/check-doc-counts.mjs` (`WARN`), and `AH.KS` vs `KS.*` regression tests.
3. **PR C — Linker & UI Compatibility for `KS`:** Update `scripts/link-pyq-verses.py` (`KS`, `KH`, anchored regexes), `assets/js/practice-ui.js` (`#f-grantha`), `assets/js/app.js` (`LIBRARY_GROUPS`), and `docs/pyq-verse-linking.md`.
4. **PR D — Docs & Structured Chapter `licence` Backfill:** Sync `README.md`, `NOTICE`, `docs/LICENSING.md`, `docs/android-corpus-contract.md`, and optionally backfill structured `licence` on chapter JSONs.
