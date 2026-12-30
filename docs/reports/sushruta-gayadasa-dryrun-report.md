# Suśruta Saṃhitā — Gayadāsa (*Nyāyacandrikā Pañjikā*) TEI Dry-Run Report

**Date:** 2026-12-30  
**Branch:** `feat/sushruta-gayadasa-dryrun` (from `origin/main` @ `2a6b448ad527264ab6f0deae39b2beba93a29ef3`, `v3.50.15`)  
**Mode:** Strict read-only dry-run audit (`0` mutations to `data/samhita/`, `data/commentary/`, `data/qbank/`, `data/dravya/`, or runtime app files)  
**Verification posture:** `0` `"verified"` items promoted; `APP_VERSION` unchanged at `3.50.15`

---

## 1. Upstream Provenance & Clone Location

| Field | Value |
| --- | --- |
| Upstream Repository | `https://github.com/wujastyk/sushrutaproject` |
| Fetched Commit SHA | `a070d02c3966c5842fb950d4e7ea23032e754c13` (`Update incremental_SS_Translation.bib`) |
| Clone Path | `/tmp/sushrutaproject` (strictly outside repository working tree) |
| Citation File (`CITATION.cff`) | Dominik Wujastyk, *"Sushruta Project Github Repository Files"*, `v1.0.0`, DOI `10.5281/zenodo.6471656` (README also references Zenodo archive `10.5281/zenodo.20091000`, May 9, 2026) |
| Corpus Target Baseline | Suśruta Saṃhitā on disk: `186` chapters / `8,322` draft *mūla* verses (`data/commentary/sushruta/` does **not** exist yet) |

---

## 2. Hard License Gate Findings

### 2.1 Repository-Level License Declarations

- **Root `LICENSE` file:** **Absent** in `/tmp/sushrutaproject/`.
- **`README.md`:** Contains **no** licensing or copyright statement.
- **Explicit CC BY-SA 4.0 statements found in 4 index/readme files:**
  - `start-gayadasa.txt`:
    > `All files in this Github repository are copyrighted (C) Dominik Wujastyk 2020-2026. They are distributed under a [[https://creativecommons.org/licenses/by-sa/4.0/|Creative Commons BY-SA]] licence.`
  - `gayadasa/start.txt`: Identical CC BY-SA 4.0 statement.
  - `start.txt`: Identical CC BY-SA 4.0 statement.
  - `README.md.original.md`:
    > `All files in this Github repository are copyrighted (C) Dominik Wujastyk 2021. They are distributed under a [Creative Commons BY-SA](https://creativecommons.org/licenses/by-sa/4.0/) licence.`
- **Restricted/NC/ND/GRETIL scan inside `gayadasa/` + root `nyayacandrika_sutrasthana.txt`:** `0` matches for `by-nc`, `by-nd`, `non-commercial`, `no-derivs`, `gretil`, `all rights reserved`, `paywall`, or `login`.

### 2.2 Per-File `<teiHeader><availability>` Audit

- **7 of 8** content files in `gayadasa/` (plus root duplicate `nyayacandrika_sutrasthana.txt`) have **no** `<availability>` or `<licence>` element inside `<teiHeader>`.
- **1 of 8** content files (`gayadasa/provisional-edition_nyayacandrika_sarirasthana.txt`) includes an explicit `<availability>` block:

```xml
<availability status="restricted">
    <p>Copyright Notice</p>
    <p>Copyright (C) Dominik Wujastyk</p>
    <p>
        <ref target="http://creativecommons.org/licenses/by-sa/3.0/" type="licence"
            >Distributed by <ref target="http://sarit.indology.info" type="url"
                >SARIT</ref> under a Creative Commons Attribution-ShareAlike 3.0
            Unported License. </ref>
    </p>
    ...
</availability>
```

> **Note:** In TEI P5, `status="restricted"` indicates the file is copyrighted with share-alike/attribution conditions (not unconditionally public domain). Both the repository-level **CC BY-SA 4.0** statement and the provisional edition's **CC BY-SA 3.0** statement are open share-alike licenses compatible with attribution + ShareAlike distribution, **not** NC/ND/GRETIL. However, before any **live** import PR, per-file provenance should record whether each diplomatic witness inherits the repository-level CC BY-SA 4.0 notice or the provisional edition's CC BY-SA 3.0 notice, and `docs/LICENSING.md` / `NOTICE` must include CC BY-SA ShareAlike terms and Dominik Wujastyk / Suśruta Project attribution.

---

## 3. Inventory of Upstream Gayadāsa Files Inspected

All files under `gayadasa/` use the `.txt` extension (for DokuWiki / Saktumiva compatibility) but are **valid, well-formed TEI P5 XML** (`xml.etree.ElementTree.fromstring()` passed on `9/9` content files). All commentary text is in **IAST / Latin script** (`devanagari = 0` across every file).

| File (relative to `/tmp/sushrutaproject`) | Bytes | SHA-256 (12) | XML Valid | `<availability>` | Content Role |
| --- | ---: | --- | :---: | :---: | --- |
| `gayadasa/anup-4389_nyayacandrika_sutrasthana-1.txt` | 8,985 | `ac1fbe033ecf` | Yes | Missing | MS Bīkāner Anup 4389, SU 1 (16 untagged `<l>` blocks, `0` `xml:id`s) |
| `gayadasa/anup-4389_nyayacandrika_sutrasthana-2.txt` | 26,822 | `20432e96a344` | Yes | Missing | MS Bīkāner Anup 4389, SU 2 (`8` `G.1.2.*` `<l>` blocks) |
| `gayadasa/anup-4389_nyayacandrika_sutrasthana-6.txt` | 51,844 | `66f4b8e066c3` | Yes | Missing | MS Bīkāner Anup 4389, SU 6 (`21` `G.1.6.*` `<l>` blocks + `1` trailer) |
| `gayadasa/cul-add-2491_nyayacandrika_sarirasthana-1.txt` | 17,579 | `b2b21935be0b` | Yes | Missing | MS Cambridge CUL Add. 2491, SA 1 (`2` `G.3.1.*` `<l>` blocks + `1` editorial note) |
| `gayadasa/cul-add-2491_nyayacandrika_sarirasthana-4.txt` | 60,732 | `d5c25a37415f` | Yes | Missing | MS Cambridge CUL Add. 2491, SA 4 (`50` `NC.3.4.*` blocks: `4` `<lg>`, `1` `<p>`, `45` `<l>`) |
| `gayadasa/provisional-edition_nyayacandrika_sarirasthana.txt` | 10,906 | `9ae64f6b4e38` | Yes | CC BY-SA 3.0 | Provisional edition, SA 4 (`3` `NC.3.4.*` `<lg>` blocks + `6` `<anchor>` note markers; overlaps CUL Add. 2491) |
| `gayadasa/rori-bikaner-5157_kalpasthana-1.txt` | 12,119 | `efd1eac7f778` | Yes | Missing | **Mūla only** — rough transcription of `SS.5.1.*` verses separate from commentary (`66` `<l>` blocks, `0` commentary) |
| `gayadasa/rori-jaipur-6838_nyayacandrika_sarirasthana-4.txt` | 18,278 | `620fc9222219` | Yes | Missing | MS Jaipur RORI 6838, SA 4 (`23` `SS.3.4.*` *mūla* `<lg>` + `1` `NC.3.4.81-99` commentary `<lg>`; overlaps CUL Add. 2491) |
| `gayadasa/start.txt` | 2,287 | `5d00e5c245d6` | N/A | CC BY-SA 4.0 | DokuWiki index page |
| `nyayacandrika_sutrasthana.txt` *(root)* | 25,864 | `a7404c2feafc` | Yes | Missing | Older draft duplicating `anup-4389_nyayacandrika_sutrasthana-2.txt` (`8` identical `G.1.2.*` IDs, SU 1 commented out) — excluded from unique totals |

> **Other non-TEI file noted:** `docs/Gayadasa text and comparisons for 3.4.81-99 - Klebanov.xlsx` (spreadsheet comparison; not passed to the TEI importer).

---

## 4. Actual `scripts/import-commentary-tei.mjs` Dry-Run Results

Command executed **twice** per content file (outputs written solely to `/tmp/gayadasa-runs/`):

```bash
node scripts/import-commentary-tei.mjs \
  --commentator gayadasa \
  --input <file> \
  --source-url "https://github.com/wujastyk/sushrutaproject" \
  --dry-run \
  --report /tmp/gayadasa-runs/<name>-{1,2}.json
```

| File | Exit (run 1, 2) | Idempotent SHA-256 (identical?) | Importer Parsed / Mapped / Unmapped / Verified | Blocked Reason |
| --- | :---: | --- | :---: | --- |
| `anup-4389_nyayacandrika_sutrasthana-1.txt` | `(1, 1)` | `a20d1a8dfea9e95b8b5720033e0cb5101ed882de73b5bc630d4b20624dcba7a7` (IDENTICAL) | `0 / 0 / 0 / 0` | Missing explicit `<licence>/<availability>` statement in TEI header. |
| `anup-4389_nyayacandrika_sutrasthana-2.txt` | `(1, 1)` | `c8dacb022044e79e8c61f431df25c904cc195e43e233fd23b56f22f5ceb187cd` (IDENTICAL) | `0 / 0 / 0 / 0` | Missing explicit `<licence>/<availability>` statement in TEI header. |
| `anup-4389_nyayacandrika_sutrasthana-6.txt` | `(1, 1)` | `ae693cc17eb8a138027d0cee9ba801ab0aea20a137cdd16dda0d92de9e5032b3` (IDENTICAL) | `0 / 0 / 0 / 0` | Missing explicit `<licence>/<availability>` statement in TEI header. |
| `cul-add-2491_nyayacandrika_sarirasthana-1.txt` | `(1, 1)` | `0a0be463e6286c2c939bf85b190f516ed7009a37a29267cafb93007ffa5d0a79` (IDENTICAL) | `0 / 0 / 0 / 0` | Missing explicit `<licence>/<availability>` statement in TEI header. |
| `cul-add-2491_nyayacandrika_sarirasthana-4.txt` | `(1, 1)` | `97d74f31347415362988925fde5636026d8ce9780f94678947dae74139b7edcc` (IDENTICAL) | `0 / 0 / 0 / 0` | Missing explicit `<licence>/<availability>` statement in TEI header. |
| `provisional-edition_nyayacandrika_sarirasthana.txt` | `(1, 1)` | `845ea7360df544b20670ebfcfee64cb6bd03f5106342c4eff3651e60ad427110` (IDENTICAL) | `0 / 0 / 0 / 0` | Licence text `"Creative Commons Attribution-ShareAlike 3.0 Unported License."` did not match abbreviated regex `ALLOWED_LICENCE_RE`. |
| `rori-bikaner-5157_kalpasthana-1.txt` | `(1, 1)` | `992f5428298ecf11761b96e9e4ab8dc2fc0e6115abc7a7ee3cdf4163c374c298` (IDENTICAL) | `0 / 0 / 0 / 0` | Missing explicit `<licence>/<availability>` statement in TEI header. |
| `rori-jaipur-6838_nyayacandrika_sarirasthana-4.txt` | `(1, 1)` | `5f87ad1633290f6652ade57b233be08ad8049119f9e431ac4bfd8602a3d56807` (IDENTICAL) | `0 / 0 / 0 / 0` | Missing explicit `<licence>/<availability>` statement in TEI header. |
| `nyayacandrika_sutrasthana.txt` *(root dup)* | `(1, 1)` | `7f1b0a59dbf1be20b732dbadc341434a898ba637b6ceee07a42938e2386860c5` (IDENTICAL) | `0 / 0 / 0 / 0` | Missing explicit `<licence>/<availability>` statement in TEI header. |

All 9 double-runs produced **byte-identical** JSON output (`IDENTICAL` SHA-256) with `0` mutations to `data/` and `verified: 0`.

---

## 5. Independent Alignment Audit Against `186` Suśruta Chapters (`8,322` Draft *Mūla* Verses)

To measure true importable coverage without modifying `scripts/import-commentary-tei.mjs`, we independently extracted every active `xml:id` (stripping XML comments) and checked target IDs against `data/manifest.json` + chapter JSONs.

### 5.1 Sthāna-wise Coverage Breakdown

| Sthāna | Code | Corpus Chapters | Corpus Draft *Mūla* Verses | Chapters Present in `gayadasa/` | Commentary Units (`G.*` / `NC.*`) | Unique Corpus Verses Referenced |
| --- | :---: | ---: | ---: | --- | ---: | ---: |
| Sūtrasthāna | `SU` | 46 | 2,115 | SU 1 (untagged), SU 2, SU 6 | `29` (`SU 2: 8`, `SU 6: 21`) + `1` trailer | `44` (`SU 2: 8/10`, `SU 6: 36/38`) |
| Nidānasthāna | `NI` | 16 | 528 | **None** | `0` | `0` |
| Śārīrasthāna | `SA` | 10 | 441 | SA 1, SA 4 | `56` (`SA 1: 2`, `SA 4: 50 + 3 prov. + 1 J`) + `1` note | `96` (`SA 1: 2/22`, `SA 4: 94/99`) |
| Cikitsāsthāna | `CI` | 40 | 2,032 | **None** | `0` | `0` |
| Kalpasthāna | `KA` | 8 | 555 | KA 1 *(mūla only, no commentary)* | `0` | `0` |
| Uttaratantra | `UT` | 66 | 2,651 | **None** | `0` | `0` |
| **Total** | **SS** | **186** | **8,322** | **5 chapters w/ commentary (+1 mūla-only)** | **`85` block instances** (+ `2` structural) | **`140 / 8,322` (`1.68%`)** |

> **Scope mismatch noted:** `SUSHRUTA_COMMENTATORS.gayadasa.expected_scope` in `scripts/import-commentary-tei.mjs` currently states `'Nidānasthāna (16 chapters, extant)'`, whereas this upstream repository holds fragments of **Sūtrasthāna** and **Śārīrasthāna** (zero `Nidānasthāna` files).

### 5.2 Per-File Alignment Detail (Independent Read-Only Pass)

| File | Exact Targets | Range Targets | Structural (`note`/`trailer`) | *Mūla*-only (`SS.*`) | Unmatched IDs | Unique Corpus Verses |
| --- | ---: | ---: | ---: | ---: | --- | ---: |
| `anup-4389_nyayacandrika_sutrasthana-1.txt` | 0 | 0 | 0 | 0 | 0 (`16` untagged `<l>` blocks) | 0 |
| `anup-4389_nyayacandrika_sutrasthana-2.txt` | 8 | 0 | 0 | 0 | 0 | 8 (`SS.SU.2.1`, `3–9`) |
| `anup-4389_nyayacandrika_sutrasthana-6.txt` | 20 | 1 (`21-36`) | 1 (`G.1.6.38.trailer`) | 0 | 0 | 36 (`SS.SU.6.1`, `3–37`) |
| `cul-add-2491_nyayacandrika_sarirasthana-1.txt` | 2 | 0 | 1 (`G.3.1.1.note`) | 0 | 0 | 2 (`SS.SA.1.2–3`) |
| `cul-add-2491_nyayacandrika_sarirasthana-4.txt` | 33 | 17 | 0 | 0 | 0 | 94 (`SS.SA.4.1`, `3–76`, `81–99`) |
| `provisional-edition_nyayacandrika_sarirasthana.txt` | 3 | 0 | 6 (`<anchor>` note markers) | 0 | 0 | 2 (`SS.SA.4.1`, `3`; overlaps CUL Add. 2491) |
| `rori-bikaner-5157_kalpasthana-1.txt` | 0 | 0 | 0 | 66 | 5 (`16ab.1`, `17.ab.1`, `28ab-bis`, `34cd-bis`, `35ab-bis`) | 0 |
| `rori-jaipur-6838_nyayacandrika_sarirasthana-4.txt` | 0 | 1 (`81-99`) | 0 | 23 | 0 | 19 (`SS.SA.4.81–99`; overlaps CUL Add. 2491) |

- **Exact corpus alignment on tagged commentary:** `85 / 85` tagged `G.*` / `NC.*` commentary block instances map cleanly to existing `SS.*` *mūla* IDs (`0` unmapped commentary records outside the 2 explicit structural trailer/note blocks and the 16 untagged `<l>` blocks in `anup-4389_nyayacandrika_sutrasthana-1.txt`).
- **Parallel witness overlap:** `provisional-edition_nyayacandrika_sarirasthana.txt` (`3` blocks) and `rori-jaipur-6838_nyayacandrika_sarirasthana-4.txt` (`1` block covering `81-99`) both overlap `cul-add-2491_nyayacandrika_sarirasthana-4.txt`, which must be deduplicated or stored as separate witness IDs before any live import.

---

## 6. Concrete Parser & Mapping Gaps to Fix Before Any Live Import PR

`scripts/import-commentary-tei.mjs` was modeled on a simplified `<div type="chapter" subtype="sutrasthana"><ab type="mula">...<ab type="commentary">` schema. Real `wujastyk/sushrutaproject` Gayadāsa files differ in **six** specific ways:

1. **License Gate — Full-Form CC Name & `<ref type="licence">`:**
   - `ALLOWED_LICENCE_RE` rejects `"Creative Commons Attribution-ShareAlike 3.0 Unported License."` because it only checks the abbreviated token `CC BY-SA`.
   - `extractTeiLicence()` only reads `<licence target="...">`, ignoring SARIT's `<ref target="..." type="licence">` element.
   - Add an explicit, opt-in repo-manifest override flag (e.g. `--repo-licence-file`) only for files inheriting the upstream repo-level `start-gayadasa.txt` CC BY-SA 4.0 declaration, with verbatim citation recorded in provenance.
2. **Chapter Container Nesting (`<div>`):**
   - Upstream nests **two** `<div>` levels: `<div n="1" type="sthāna">` (or `type="level1" subtype="sthāna"`) wrapping `<div n="2" type="adhyāya">` (or `type="level6" subtype="adhyāya"`).
   - `parseTeiBlocks()` uses a non-nested regex `/<div\b([^>]*)>([\s\S]*?)<\/div>/` and expects `subtype` to name the sthāna directly, so it fails to detect nested sthāna/adhyāya pairs.
3. **Commentary Element Tags (`<l>`, `<lg>`, `<p>` instead of `<ab type="commentary">`):**
   - Zero `<ab>` tags exist in any of the 9 files. Commentary units appear on `<l xml:id="G.*">`, `<l xml:id="NC.*">`, `<lg xml:id="NC.*">`, and `<p xml:id="NC.*">`.
   - Commentary target verses are encoded directly in **`xml:id`** (`G.<sthana>.<adhyaya>.<verse[-end]>`, `NC.<sthana>.<adhyaya>.<verse[a-c|-end]>`) rather than via a preceding `<ab type="mula">` element.
4. **Diplomatic Transcription Elements Inside Text:**
   - Files contain `<pb/>`, `<lb/>`, `<label>`, `<unclear>`, `<subst><del>...</del><add>...</add></subst>`, `<gap/>`, `<space unit="akṣara" quantity="..."/>`, `<choice><sic>...</sic><corr>...</corr></choice>`, and `<anchor/>`.
   - Naive `cleanText()` strips tags without choosing `<add>` over `<del>` (or `<corr>` over `<sic>`) and drops `<space>`/`<gap>` lacuna markers — producing corrupted Sanskrit unless diplomatic-to-readable rules are defined explicitly.
5. **Witness Separation & Deduplication:**
   - Skip `rori-bikaner-5157_kalpasthana-1.txt` (*mūla*-only) and root `nyayacandrika_sutrasthana.txt` (duplicate of SU 2) from commentary ingestion.
   - Distinguish witness sigla (`B` = Anup 4389, `C` = CUL Add. 2491, `J` = RORI Jaipur 6838, `NC-prov` = provisional edition) so overlapping passages on `SA.4` do not collide on `COM.GAY.SS.SA.4.<seq>`.
   - Exclude `G.1.6.38.trailer` and `G.3.1.1.note` (or route them to `alignment_confidence: "unmapped"` with `notes`), and leave `anup-4389_nyayacandrika_sutrasthana-1.txt` untagged blocks unmapped until manually aligned.
6. **IAST-to-Devanāgarī Transliteration & Attribution Metadata:**
   - All upstream text is in IAST (`sa-Latn`). A deterministic transliteration step is required before populating `text_devanagari` (keeping `text_iast` verbatim).
   - Update `SUSHRUTA_COMMENTATORS.gayadasa.expected_scope` to reflect actual extant sources (note `Nidānasthāna` is historically famous for Gayadāsa, while `wujastyk/sushrutaproject` currently hosts `SU`/`SA` fragments).

---

## 7. Scope & Safety Verification

- Zero edits made to `data/samhita/`, `data/commentary/`, `data/qbank/`, `data/dravya/`, `assets/`, `sw.js`, `index.html`, or `scripts/pyq-verse-link-overrides.json`.
- Zero downloads from GRETIL or login-gated portals.
- `/tmp/sushrutaproject`, `/tmp/gayadasa-runs/`, and `/tmp/gayadasa-v2/` reside strictly outside the repository working tree.
- `pyq_occurrences` untouched; `0` `"verified"` items; `APP_VERSION` remains `3.50.15`.

---

## 8. Post-Upgrade Dry-Run Results (`feat/sushruta-tei-parser-upgrades`)

All **6** parser adjustments from Section 6 are now implemented in `scripts/import-commentary-tei.mjs` (strict `--dry-run` only; `--apply`/`--write` and writes under `data/` remain hard-refused).

### 8.1 License Gate & Safety Checks Verified Live
- `provisional-edition_nyayacandrika_sarirasthana.txt` **PASSES with zero `--repo-license` flag** (nested `<ref type="licence" target="http://creativecommons.org/licenses/by-sa/3.0/">` + full-form `"Creative Commons Attribution-ShareAlike 3.0 Unported License."`).
- `anup-4389_nyayacandrika_sutrasthana-2.txt` (no per-file `<availability>`) is **hard-BLOCKED** without `--repo-license`, and **PASSES** with explicit opt-in `--repo-license "Creative Commons BY-SA 4.0" --repo-license-source "start-gayadasa.txt"`.
- `node scripts/import-commentary-tei.mjs --apply` is **refused** (exit code `1`).

### 8.2 Double-Pass Dry-Run Table (`/tmp/gayadasa-v2/`)

| File | Role | Witness / Siglum | License Origin | Records (comm / struct) | Mapped / Unmapped | Unique Verses | *Mūla* Skipped | Verified | Idempotency SHA-256 (12) | File SHA-256 (12, identical x2) |
| --- | --- | :---: | :---: | :---: | :---: | ---: | ---: | ---: | :---: | :---: |
| `anup-4389_nyayacandrika_sutrasthana-1.txt` | `untagged_commentary_draft` | `B` / `B1-1` | `repo_opt_in` | `16` (`0 / 16`) | `0 / 16` | 0 | 0 | 0 | `57f6751d68ca` | `1352d9a93f32` |
| `anup-4389_nyayacandrika_sutrasthana-2.txt` | `commentary` | `B` / `B1-2` | `repo_opt_in` | `8` (`8 / 0`) | `8 / 0` | 8 | 0 | 0 | `10a46af2aa41` | `8125eda95f99` |
| `anup-4389_nyayacandrika_sutrasthana-6.txt` | `commentary` | `B` / `C1.6` | `repo_opt_in` | `19` (`18 / 1`) | `18 / 1` | 18 | 0 | 0 | `3a8aff672bda` | `14a718f2e8e6` |
| `cul-add-2491_nyayacandrika_sarirasthana-1.txt` | `commentary` | `C` / `C31` | `repo_opt_in` | `3` (`2 / 1`) | `2 / 1` | 2 | 0 | 0 | `40d505defb07` | `67c27ed974db` |
| `cul-add-2491_nyayacandrika_sarirasthana-4.txt` | `commentary` | `C` / `C3.4` | `repo_opt_in` | `39` (`39 / 0`) | `39 / 0` | 83 | 0 | 0 | `19b4dec0239a` | `86f39b687360` |
| `provisional-edition_nyayacandrika_sarirasthana.txt` | `commentary` | `NC-prov` / `NC` | `tei_header` | `3` (`3 / 0`) | `3 / 0` | 2 *(overlap)* | 0 | 0 | `6d3513aa70d9` | `bbcab9478f1c` |
| `rori-bikaner-5157_kalpasthana-1.txt` | `mula_only` | `BR` / `BR` | `repo_opt_in` | `0` (`0 / 0`) | `0 / 0` | 0 | 63 *(+3 empty)* | 0 | `9fb370c450e5` | `22ffa2258444` |
| `rori-jaipur-6838_nyayacandrika_sarirasthana-4.txt` | `mixed_mula_and_commentary` | `J` / `J` | `repo_opt_in` | `1` (`1 / 0`) | `1 / 0` | 19 *(overlap)* | 23 | 0 | `3d4f5e2d64f6` | `87bd675d754e` |
| `nyayacandrika_sutrasthana.txt` *(root dup)* | `commentary` | `B` / `B` | `repo_opt_in` | `8` (`8 / 0`) | `8 / 0` | 8 *(dup SU 2)* | 0 | 0 | `f1a2dc01a9db` | `8ad22eb9efe0` |

### 8.3 Reconciliation vs. Initial `xml:id` Regex Count (`85 / 140` -> `71 / 111` Non-Empty)
- **Exact accounting:** `71` non-empty commentary units + `14` **empty self-closing `<l xml:id="..."/>` placeholders** = **`85`** `xml:id`s from Section 5:
  - `anup-4389_nyayacandrika_sutrasthana-6.txt`: `3` empty placeholders (`G.1.6.17`, `G.1.6.18`, `G.1.6.21-36` — the empty range accounts for 16 IDs, yielding `18` real commentary units / `18` unique `SU 6` verses).
  - `cul-add-2491_nyayacandrika_sarirasthana-4.txt`: `11` empty placeholders (`NC.3.4.9`, `NC.3.4.11`, `NC.3.4.47`–`NC.3.4.55`, yielding `39` real commentary units / `83` unique `SA 4` verses).
  - `rori-bikaner-5157_kalpasthana-1.txt`: `3` empty self-closing *mūla* placeholders (`SS.5.1.9`, `SS.5.1.10`, `SS.5.1.11`) alongside `63` skipped non-empty *mūla* lines.
- **Total across `gayadasa/` (excluding root duplicate):**
  - **`71`** mapped non-empty commentary units (`8 + 18 + 2 + 39 + 3 + 1`, with `3` `NC-prov` and `1` `J` overlapping `C`)
  - **`18`** unmapped structural draft records (`16` untagged `SU 1` lines + `G.1.6.38.trailer` + `G.3.1.1.note` English editorial note with `text_devanagari: ""`)
  - **`89`** total staged draft records (`0` `"verified"`)
  - **`111`** unique Suśruta *mūla* verses covered (`SU: 26`, `SA: 85`, `NI/CI/KA/UT: 0`)
  - **`86`** *mūla* blocks skipped (`63` in `BR` + `23` in `J`)

### 8.4 Spot-Checked Diplomatic Cleanup & Deterministic Devanāgarī
- `COM.GAY.SS.SA.4.C.NC.3.4.1a` (`<subst><del>ka</del><add>va</add></subst>`, `<mod><del>na</del><add>nā</add></mod>`):
  - IAST: `garbhāvakrāṃtiśārīrānaṃtaraṃ garbhavyākaraṇasyocitatvāt| vyākaraṇaṃ vivaraṇaṃ| tat śukraśoṇitaṃ garbhāśayagataṃ prāṇināṃ garbhaḥ||`
  - DEVA: `गर्भावक्रांतिशारीरानंतरं गर्भव्याकरणस्योचितत्वात्। व्याकरणं विवरणं। तत् शुक्रशोणितं गर्भाशयगतं प्राणिनां गर्भः॥`
- `COM.GAY.SS.SA.4.NC-prov.NC.3.4.1a`: standalone `<sic>tat</sic>` retained verbatim; `<anchor/>` removed cleanly with zero stray spaces.

