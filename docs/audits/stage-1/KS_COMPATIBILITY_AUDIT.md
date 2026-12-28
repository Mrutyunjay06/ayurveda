# Stage 1 Audit — Kashyapa Saṃhitā (`KS`) Compatibility Audit

**Audit date:** 2026-12-28  
**Branch / Base commit:** `audit/stage-1-data-integrity` from `origin/main` @ `e01a1be` (`v3.50.1`)  
**Mode:** Strictly read-only (zero edits to schemas, scripts, UI, or corpus data).

---

## 1. Current State on Disk

- **Present in `data/samhita/kashyapa/` and `data/manifest.json`:**
  - `code`: `KS`
  - `chapters`: **`76`** across **`8` sthānas**:
    - `sutrasthana` (`SU`): `11`
    - `vimanasthana` (`VI`): `2`
    - `sharirasthana` (`SA`): `5`
    - `indriyasthana` (`IN`): `1`
    - `chikitsasthana` (`CI`): `18`
    - `siddhisthana` (`SI`): `8`
    - `kalpasthana` (`KA`): `9`
    - `khilasthana` (`KH`): `22`
  - `shlokas`: **`3,571`** (`0` verified, `3,571` draft).
  - Source / provenance: Sanskrit Wikisource `CC BY-SA 4.0`, edition unstated; Nidānasthāna lost; lacunae preserved. Includes hyphenated sub-verse IDs (e.g. `KS.CI.2.0-1`).
- **Q-Bank coverage gap:**
  - Questions mentioning Kashyapa in prompt + options:
    - Narrow regex (`kashyapa|kāśyapa`, case-insensitive): **`109`** questions.
    - Broad regex (`kashyap|kasyap|kāśyap|काश्यप`, case-insensitive): **`163`** questions (including `2` Devanagari `काश्यप`).
  - Questions with `grantha: "kashyapa"`: **`0`**.
  - Questions with `KS.*` `shloka_refs`: **`0`**.

---

## 2. Critical Code Collision Warning (`KS` Grantha vs. `AH.KS` Sthāna)

- In `ashtanga-hridaya` (`AH`), the sthāna code **`KS`** is used for `kalpasiddhisthana` (`6` chapters; e.g., `AH.KS.1.*` — see `assets/js/qbank.js:21`).
- In `kashyapa` (`KS`), **`KS`** is the **grantha** code in segment 0 (`KS.<STHANA>.<ADHYAYA>.<VERSE>`).
- **Safety rule for Stage 2 fixes:**
  - Positional parsing (`parts[0]` for grantha, `parts[1]` for sthāna) and anchored regexes (`^KS\.[A-Z]{2,3}\.`) are **safe**.
  - Unanchored substring checks (`ref.includes('KS')` or `/\bKS\b/`) are **unsafe** and will misclassify `AH.KS.*` verses as Kashyapa Saṃhitā.

---

## 3. Gap Matrix (Every File & Line Verified at `e01a1be`)

| # | File & Line(s) | Status | Exact Finding |
| --- | --- | --- | --- |
| 1 | `data/schema/qbank.schema.json:51` | Missing | `exam_tracks.items.enum` has `["AIAPGET", "UPSC", "STATE_PSC"]` — missing `"UGC_NET"`, `"BHU_RET"` (contrast `scripts/validate-corpus.mjs:53`). |
| 2 | `data/schema/qbank.schema.json:55` | Missing | `grantha.enum` missing `"kashyapa"`, `"harita"`, `"ashtanga-nighantu"`. |
| 3 | `data/schema/qbank.schema.json:70,81` | Missing | `shloka_refs` and `shloka_links[].ref` regex omit `KS`, `HA`, `AN`. |
| 4 | `data/schema/chapter.schema.json:35,145` | Missing | `grantha.enum` (both top-level and `shlokas[].grantha`) missing `"kashyapa"`, `"harita"`, `"ashtanga-nighantu"`. Also contains duplicate `"sharangadhara"` entry at lines `143–144`. |
| 5 | `data/schema/chapter.schema.json:47-66` | Missing | `grantha_code.enum` stops at `"AY"` — missing `"KS"`, `"HA"`, `"RN"`, `"DN"`, `"MP"`, `"AN"`. |
| 6 | `data/schema/manifest.schema.json:113,117` | Missing | `id.enum` missing `"kashyapa"`, `"harita"`, `"ashtanga-nighantu"`; `code.enum` stops at `"AY"` (missing `"KS"`, `"HA"`, `"RN"`, `"DN"`, `"MP"`, `"AN"`). |
| 7 | `scripts/link-pyq-verses.py:97-103` | Missing | `GRAN` list omits `(r'kashyap|kasyap', 'kashyapa')` (as well as `harita`, `siddhayoga`, `rasarnava`, `rasaratnakara`, `rasa-hridaya-tantra`, `kalyanakaraka`, `ayurvedasutram`, `dhanvantari-nighantu`, `madanapala-nighantu`, `ashtanga-nighantu`). |
| 8 | `scripts/link-pyq-verses.py:222-226` | Missing | `STHANA_CODE` omits `'khila': 'KH'` and `'khilasthana': 'KH'` (needed for `KS` Khilasthāna, `22` chapters). |
| 9 | `scripts/link-pyq-verses.py:227-229` | Missing | `GRAN_CODE` omits `'kashyapa': 'KS'` (and `HA`, `SY`, `RR`, `RA`, `RK`, `RH`, `KK`, `AY`, `RN`, `DN`, `MP`, `AN`). |
| 10 | `scripts/link-pyq-verses.py:232` | Missing | `explicit_refs()` regex hardcodes `(CS|SS|AH|AS|MN|SH|BH|BP|CD)` — omits `KS` and the other 12 bundled texts. |
| 11 | `assets/js/practice-ui.js:1029-1035` | Missing | `#f-grantha` Practice drill filter dropdown only offers `charaka`, `sushruta`, `ashtanga-hridaya` (cannot filter drills to `kashyapa` or the other 18 texts). |
| 12 | `assets/js/app.js:547-549` | Misclassified | `LIBRARY_GROUPS` places `bhela`, `kashyapa`, and `harita` under `'Brihat Trayi'` (classic Bṛhat Trayī is `CS`/`SS`/`AH`, optionally `+AS`; `KS` belongs under Other Saṃhitās). |
| 13 | `assets/js/qbank.js:14-15,26,50,62-64` | `KS` OK / `AN` Missing | `KS` **is** properly configured in `CANONICAL_GRANTHA_ORDER`, `CANONICAL_STHANA_ORDER` (`['SU','VI','SA','IN','CI','SI','KA','KH']`), and `GRANTHA_LABELS`. However, **`AN` (`ashtanga-nighantu`) is missing** from all three. |
| 14 | `docs/pyq-verse-linking.md:147-148` | Stale / False | Falsely asserts `"Kashyapa Samhita is not in the corpus, so Kashyapa-only questions cannot be linked and are left unlinked."` |
| 15 | `data/manifest.json` (`tiers`) | Stale / Minor | Lists `kashyapa` accurately as bundled/fragmentary, though `other_samhita` contains stale prose for `RK`, `AY`, and `AN` (see `MANIFEST_RECONCILIATION.md` §5). |

---

## 4. Components Already Supporting `KS` Correctly

- `scripts/validate-corpus.mjs:31` — `['kashyapa', 'KS']` present in `VALID_GRANTHAS`.
- `scripts/validate-corpus.mjs:62` — `SHLOKA_ID_RE` includes `KS` (and `HA`, `AN`, all 22 codes) plus `[A-Za-z0-9-]+` suffix for hyphenated/alpha IDs (`KS.CI.2.0-1`, `AH.SU.25.42u`).
- `scripts/validate-corpus.mjs:53` — `Q_TRACK_ENUM` already includes `UGC_NET` and `BHU_RET`.
- `assets/js/app.js:407` — `PARTIAL_GRANTHA_IDS` includes `'kashyapa'`.
- `assets/js/research.js:17,55` — displays `'Kāśyapa Saṃhitā (fragmentary)'` and `'Khilasthāna'`.
- `assets/js/qbank.js:14,26,50` — `KS` canonical order, 8-sthāna order (including `KH`), and label already wired.

---

## 5. Recommended Stage 2 Remediation Sequence

1. **Schema parity PR:** Sync `qbank.schema.json`, `chapter.schema.json` (also removing duplicate `"sharangadhara"` line 144), and `manifest.schema.json` to match `scripts/validate-corpus.mjs` (all 22 granthas/codes and all 5 `exam_tracks`). Add `AN` to `assets/js/qbank.js`.
2. **Linker compatibility PR (without auto-relinking):** Update `GRAN`, `STHANA_CODE` (`khila`/`khilasthana` -> `KH`), `GRAN_CODE`, and `explicit_refs()` in `scripts/link-pyq-verses.py` using anchored positional matching so `AH.KS.*` can never collide with `KS.*`.
3. **UI grouping & filter PR:** Expand `#f-grantha` in `assets/js/practice-ui.js:1030-1035` dynamically from loaded manifest/Q-Bank granthas; review `LIBRARY_GROUPS` in `assets/js/app.js:548` so `kashyapa` (and `bhela`, `harita`) sit in an accurate group rather than `'Brihat Trayi'`.
4. **Docs PR:** Remove the false claim in `docs/pyq-verse-linking.md:147-148`.
5. **Opt-in Stage 3 linking review:** Only after items 1–4 land, evaluate candidate Kashyapa matches among the `109`–`163` mentions with human-reviewed precision-first rules (no forced links).
