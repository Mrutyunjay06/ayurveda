# University PYQ Architecture Audit — Separation, Taxonomy, Reuse Tiers & Pilots (`v3.50.14`)

- **Branch:** `feat/university-pyq-audit-and-schema` (base `3f324b3749f3e964d6fe8b7ae0b0a4fa6eed3ce9`, `v3.50.14`)
- **Mode:** read-only audit + schema/skeleton only (`0` edits to `data/samhita/`, `data/commentary/`, `data/qbank/*/*.json`, `data/dravya/`, `assets/`, `sw.js`, `index.html`, or `scripts/pyq-verse-link-overrides.json`)
- **Verified baseline:** `0` `"verified"` items across all layers; `0` fabricated university exam questions; `0` bundled PDFs.

## 1. Why University PYQs Must Stay Separate From `data/qbank/`

Auditing `data/schema/qbank.schema.json` and `data/qbank/manifest.json` (`139` shards, `13,579` unique questions across `aiapget`, `bhu-ret`, `state-psc`, `ugc-net`, `upsc`):

| Dimension | Competitive MCQ Q-Bank (`data/qbank/`) | University Descriptive PYQs (`data/university-pyq/`) |
| --- | --- | --- |
| Primary shape | 4-option MCQ (`options[4]`, `correct_index: 0..3`, required `explanation`) | Structured exam papers (`section`, `choice_group`, `marks`, `long_answer` / `short_answer` / `short_note` / `objective`) |
| Scoring / practice engine | SM-2, `+4/-1` / `-1/3`, shuffled options, Mistake Bank | Blueprint & paper-wise revision, mark-weightage analysis, attempt checklists (no forced 4-option MCQ hack) |
| Metadata keys | `exam_tracks`, `grantha`, `sthana`, `adhyaya`, `pyq_occurrences[]` (reused exclusively; never duplicate as `occurrences`) | `university_id`, `course`, `professional_year`, `curriculum_scheme`, `subject_id`, `session`, `year`, `paper_no` |
| Provenance / review | Single `verification_status` + `status` | Independent **`source_verification_status`** (paper authenticity/citation) vs. **`transcription_status`** (text fidelity) |
| File storage / PDFs | Local JSON shards cached in `ayurveda-qbank-v1` | **No bundled PDFs**; `reuse_status` strictly distinguishes `indexed_only` vs. `permitted_bundle` vs. `restricted` |

Keeping University PYQs under `data/university-pyq/` avoids breaking `qbank.schema.json`'s `additionalProperties: false`, avoids polluting competitive MCQ denominators (`13,579`), and prevents bundling unlicensed university question-paper scans into the PWA or GitHub Pages artifact.

## 2. Shared Canonical Keys & Pointer-Only Conventions

Even while stored separately, University PYQs reuse the exact canonical identifiers already established in this repository:

- **`subject_id` (shared with `data/schema/topic-taxonomy.json`):**
  - Must match one of the `21` canonical family keys in `topic-taxonomy.json` (`samhita-siddhanta`, `siddhanta-darshan`, `brihat-trayi-core`, `kriya-sharira`, `rachana-sharira`, `dravyaguna`, `rasashastra-bhaishajya`, `roga-nidana`, `vikriti-vigyan`, `kayachikitsa`, `panchakarma`, `shalya-tantra`, `shalakya-tantra`, `prasuti-tantra`, `kaumarabhritya`, `agada-tantra`, `swasthavritta`, `swasthavritta-clinical`, `modern-psm-research`, `research-methodology`, `sangyaharan`).
  - Note: Existing `data/qbank/` shard `subject` slugs are often paper-specific (e.g. `pyq-2017`, `kerala-ap-dravyaguna-2022`). University PYQ papers should **always** use clean canonical `subject_id` values from `topic-taxonomy.json` rather than embedding year/university names inside `subject_id`.
- **`topic_tags` (shared kebab-case vocabulary):**
  - Every optional tag in `topic_tags[]` aligns with the controlled kebab-case lists under `topic-taxonomy.json` `families.*` (e.g. `vrana-vidradhi`, `rasa-guna-virya-vipaka`, `nidana-panchaka`).
- **`samhita_refs` (pointer-only):**
  - Canonical verse IDs matching `^(CS|SS|AH|AS|MN|SH|BH|KS|HA|BP|CD|SY|RR|RA|RK|RH|KK|AY|RN|DN|MP|AN)\.[A-Z]{2,3}\.\d+\.[A-Za-z0-9-]+$` (e.g. `CS.SU.1.1`, `SS.SU.21.3`).
  - Zero duplicated Sanskrit *mūla* or *ṭīkā* bodies inside University PYQ files.
- **`dravya_slugs` (pointer-only):**
  - Canonical lowercase slugs matching `data/dravya/index.json` (currently pilot set: `amalaki`, `haritaki`, `vibhitaki`).
  - Zero duplicated Dravya properties or botanical assertions inside University PYQ files.
- **No `occurrences` duplication:**
  - Where competitive Q-Bank items reference repeats, `pyq_occurrences` remains the sole field name. University PYQs represent each distinct exam sitting by `(university_id, course, professional_year, curriculum_scheme, subject_id, session, year, paper_no)`.

## 3. Existing Navigation Hooks (Zero UI Changes in This PR)

Current PWA navigation structure audited in `index.html`, `assets/js/app.js`, and `assets/js/reader-drawer.js`:

- **Primary bottom/side nav (`index.html:69-83`):** strictly 3 tabs (`Library`, `Practice`, `You`) — do **not** add a 4th primary tab.
- **Context Drawer footer (`assets/js/reader-drawer.js:474`):** preserves exact 4 tabs (`commentary`, `pyqs`, `gloss`, `recall`) with lightweight footer links (`About & Contact` -> `#about`, `Dravya Index` -> `#dravya`).
- **Hash routing pattern (`assets/js/app.js:204-228`):** supports standalone lazy routes (`#dravya` / `#dravya/<slug>`, `#about` / `#/about`).
- **Recommended future hook (separate UI PR):** add `#university-pyq` and `#university-pyq/<university_id>` (mirroring `dravya-view.js`), linked cleanly from `Practice` or a single secondary link without altering `qbank.js` loaders or expanding the 3-tab primary nav.
- **Offline caching hook (separate SW PR):** add an optional `data/university-pyq/` JSON route only once `permitted_bundle` papers exist; never precache PDFs or external exam scans in `APP_SHELL_ASSETS`.

## 4. Source & Reuse Tiers Policy

Every university record and paper must declare an explicit `reuse_status`:

| Tier | Allowed in Repo? | What May Be Stored | Notes |
| --- | --- | --- | --- |
| `indexed_only` | Yes (default for pilots) | Paper metadata, session/year, `source_url_or_ref`, paper structure counts — **zero copied full-paper prose/PDFs** | Safe default until university reuse permission or fair-dealing assessment is explicitly documented. |
| `permitted_bundle` | Yes (with explicit citation & licence/permission) | Full structured `questions[]` JSON with `source_url_or_ref`, `source_page`, independent verification/transcription statuses | Requires recorded licence/permission basis in `source_url_or_ref` / notes; still starts `draft`. |
| `restricted` | **No** (metadata blocklist / link-out only) | No PDFs, no verbatim paper dumps, no mirrored scans | Marks sources behind login gates, paid portals, or explicit non-reproduction notices. |

## 5. Pilot Universities & Curriculum-Scheme Considerations

Indian BAMS examinations span both legacy **CCIM (pre-NCISM)** and modern **NCISM (CBDC / 2021+)** schemes, which changes professional-year splits, paper counts, and mark distributions (`100`-mark descriptive vs. newer `MCQ + SAQ + LAQ` blueprints):

| University | `university_id` | State / Region | Curriculum Considerations | Default Pilot `reuse_status` |
| --- | --- | --- | --- | --- |
| **Maharashtra University of Health Sciences (MUHS)** | `muhs` | Maharashtra (Nashik) | Pre-NCISM (4.5 yr, 1st/2nd/3rd/4th Prof, typically Paper I/II LAQ+SAQ) vs. NCISM (3 Prof × 18 mo, `20`-mark objective/MCQ + SAQ + LAQ). First skeleton stub added in `data/university-pyq/universities/muhs/university.json`. | `indexed_only` |
| **Rajiv Gandhi University of Health Sciences (RGUHS)** | `rguhs` | Karnataka (Bengaluru) | RS-4 / RS-5 pre-NCISM schemes vs. NCISM; different `section` groupings (Long Essay / Short Essay / Short Answer). | `indexed_only` |
| **Kerala University of Health Sciences (KUHS)** | `kuhs` | Kerala (Thrissur) | 2010 / 2012 / 2016 CCIM schemes vs. NCISM; bilingual/Sanskrit-term variation in `prompt_text` and session tags (`Regular` / `Supplementary`). | `indexed_only` |
| **Gujarat Ayurved University (Jamnagar)** | `gau-jamnagar` | Gujarat (Jamnagar) | ITRA / GAU legacy BAMS & MD/MS (*Āyurveda Vācaspati*) schemes vs. NCISM; preserve `course` (`BAMS` vs. `MD_MS_AYURVEDA`) and scheme string distinctly so question weightages never merge silently. | `indexed_only` |

### Key Schema Safeguards Against Scheme Drift
1. Never flatten pre-NCISM and NCISM papers into one undifferentiated year list — always carry `curriculum_scheme` (e.g. `CCIM-2016`, `NCISM-2021`, `unknown`) and `professional_year` (`1st`, `2nd`, `3rd`, `4th`).
2. Model optional questions explicitly with `section` (e.g. `"Part A"`, `"Section B"`) and `choice_group` (e.g. `"any-5-of-6"`, `"internal-or-1a-1b"`) so `marks` sums reflect attempted marks rather than raw printed marks.
3. Track **`source_verification_status`** (was the paper/session citation confirmed?) independently from **`transcription_status`** (was the wording proofread?) — both default to `draft`, keeping `0` `"verified"` items until formal review.
4. Keep `source_page` optional (`integer | null`) so future transcription audits can point back to the exact page number of a cited official PDF without bundling the PDF itself.

## 6. Recommended Next Steps (Separate Approved PRs)

1. Verify official MUHS public archive URLs and reuse terms manually before changing any paper from `indexed_only` to `permitted_bundle`.
2. Add stub `university.json` indexes for `rguhs`, `kuhs`, and `gau-jamnagar` only after confirming official archive URLs.
3. Wire a read-only `#university-pyq` UI view only after real pilot metadata papers exist.
