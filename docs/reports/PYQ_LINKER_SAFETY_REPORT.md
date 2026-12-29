# PYQ Linker Safety Audit & Kashyapa Dry-Run (`v3.50.13`, Read-Only)

- **Script audited:** `scripts/link-pyq-verses.py` (`562` lines, **unmodified**)
- **Overrides audited:** `scripts/pyq-verse-link-overrides.json` (`deny`: `462`, `force`: `189`; **`0` orphaned IDs** post-PR #118 dedup)
- **Dry-run executed:** `python3 scripts/link-pyq-verses.py --dry-run` (**read-only; `0` links applied or committed**)

---

## 1. Four-Point Safety Audit of `scripts/link-pyq-verses.py`

### (a) Do `disputed` / `retired` or `key_conflict` Items Enter Matching or Distort Denominators? — **YES (Finding: HIGH)**
- Lines `424–428` iterate `for q in d['questions']:` with **zero filtering** on `status` (`disputed` / `retired`) or `audit_flags` (`key_conflict`, `repeated_option`, `image_missing`, `ocr_artifact`, `false_positive_ref`).
- **Consequences:**
  1. **Denominator distortion:** `total=13579` includes `129` `disputed`, `998` `retired`, and `8` `draft` blocking-flag rows (plus `14` `draft` `false_positive_ref` rows), artificially pulling raw coverage down (`9.38%` raw vs `9.73%` active eligible `1,209/12,430`).
  2. **False-positive leakage:** Retired/disputed items enter `explicit_refs`, `quoted_refs`, `RULES`, `unique_cooccurrence`, and `lexical` identically to clean `draft` items — e.g. `22` `disputed`, `28` `retired`, `22` `false_positive_ref` (`DN.VA.1.175` + `CS.SU.5.42`), and `1` `repeated_option`+`ocr_artifact` (`Q.AIAPGET.2018.22`) are linked in the dry-run, including **`3` brand-new `disputed` AIAPGET 2019 `KS.*` auto-links** (`Q.AIAPGET.2019.44925616592`, `44925616594`, `44925616595`).

### (b) `correct_index` Influence on Candidate Scoring — **YES (Finding: HIGH)**
- `lexical(q)` (line `346`) scores `(q['options'][q['correct_index']], 0.7)` alongside `(q['prompt'], 1.0)`.
- `unique_cooccurrence(q)` (line `399`) intersects rare prompt terms with rare tokens from `q['options'][q['correct_index']]`.
- **Consequences:** Any item with `key_conflict` (*Trikatu* `Marich` vs `Ela`), `repeated_option` hitting `correct_index`, or provisional/disputed key steers matching directly using potentially wrong option text. There is also **no bounds check** on `correct_index`.

### (c) Preservation of `manual_existing`, `force`, and `deny` Overrides — **PARTIAL (Finding: MEDIUM)**
- **`manual_existing` / `curated_override`:** Preserved from existing `shloka_links` (lines `431–433`); legacy `shloka_refs` without `shloka_links` upgrade to `manual_existing` (lines `434–438`).
- **`force` (`189` IDs, `0` orphaned):** Applied before `DENY` (lines `445–447`), **but** `add()` silently ignores a `force` ref if `ref not in by_id` or if `manual_existing` already inserted it.
- **`deny` (`462` IDs, `0` orphaned):**
  - Gates `quoted_refs` (line `450`), `unique_cooccurrence` (line `463`), and `lexical` (line `469`).
  - Does **not** gate `explicit_refs` (line `448`) or `RULES` (lines `454–462`).
  - Keyed only by **`question_id`**, not `(question_id, ref)` — rejecting one bad lexical hit suppresses legitimate `quoted_refs` / `unique_cooccurrence` for the entire question.
- **Additional regex edge case (`GRAN` line `98–99`):** `(r'astanga|vagbhat', 'ashtanga-hridaya')` fires alongside `(r'astanga sangraha', 'ashtanga-sangraha')`, so prompts naming *Aṣṭāṅga Saṃgraha* admit both `AH` and `AS` into `allow`.

### (d) Strict `KS.*` vs `AH.KS.*` Separation — **PASS (Clean)**
- `GRAN_CODE['kashyapa'] = 'KS'` (line `234`); `STHANA_CODE['kalpasiddhi'] = 'KS'`, `STHANA_CODE['khila'] = 'KH'` (lines `228–230`).
- `SHLOKA_REF_RE` and `INLINE_SHLOKA_REF_RE` (lines `243–244`) are anchored and positional: group 1 = `grantha_code`, group 2 = `sthana_code`.
- **Dry-run verification:** All **`6` existing `AH.KS.*` links** remain completely unchanged (`Q.AIAPGET.2017.219 -> AH.KS.4.71`, `Q.KERALAPSC.AP.PANCHAKARMA.2022.63 -> AH.KS.2.1`, `Q.KERALAPSC.MO.PANCHAKARMA.2024.19 -> AH.KS.2.42`, `Q.KERALAPSC.MO.PANCHAKARMA.2024.46 -> AH.KS.3.30`, `Q.KERALAPSC.PHARMACIST.2015.86 -> AH.KS.6.8`, `Q.OPSC.AMO.2019.P2.68 -> AH.KS.6.28`). Zero collisions with `KS.*`.

---

## 2. Exact `--dry-run` Before / After Diff (`0` Changes Applied)

| Metric | Current Disk (`d354926`) | `--dry-run` Output | Delta |
| :--- | ---: | ---: | ---: |
| Total questions scanned | `13,579` | `13,579` | `0` |
| Unique linked questions | `1,274` (`9.38%`) | `1,317` (`9.70%`) | `+43` net |
| Per-exam linked / total | `aiapget 232/1030`, `bhu-ret 160/1980`, `state-psc 808/10213`, `ugc-net 32/200`, `upsc 42/156` | `aiapget 238/1030`, `bhu-ret 169/1980`, `state-psc 830/10213`, `ugc-net 36/200`, `upsc 44/156` | `aiapget +6`, `bhu-ret +9`, `state-psc +22`, `ugc-net +4`, `upsc +2` |
| Methods | `lexical: 466`, `unique_co: 385`, `override: 192`, `quoted: 125`, `rule: 90`, `manual: 25` | `lexical: 499`, `unique_co: 399`, `override: 192`, `quoted: 122`, `rule: 90`, `manual: 25` | `lexical +33`, `unique_co +14`, `quoted -3` |
| **Question-level churn** | — | **`106` added · `63` REMOVED · `17` CHANGED** | **`186` questions touched** |
| **`KS.*` hits** | `0` | **`58` total (`54` added, `4` changed)** | **`+58`** |
| **`AH.KS.*` hits** | `6` | **`6` (identical IDs & refs)** | `0` |
| Non-eligible linked | `disputed: 19`, `retired: 31`, `fp_ref: 22`, `repeated_opt: 1` | `disputed: 22`, `retired: 28`, `fp_ref: 22`, `repeated_opt: 1` | `disputed +3`, `retired -3` |

- **Added by exam:** `aiapget: 13`, `bhu-ret: 16`, `state-psc: 69`, `ugc-net: 5`, `upsc: 3` (`5` of the `106` added carry `status != 'draft'` or `audit_flags`).
- **Added by method:** `lexical_distinctive: 48`, `unique_cooccurrence: 47`, `quoted_text: 11`.
- **Why `63` existing links would be REMOVED if re-run blindly:** Expanding the corpus index with `KS` (*Kāśyapa*), `HA` (*Harita*), `AN`, etc. shifts IDF weights and `df <= 700` cutoffs across the entire corpus (e.g. dropping `Q.AIAPGET.2017.202 -> SS.SU.6.11`, `Q.AIAPGET.2020.143 -> BP.NI.1.155`, `Q.AIAPGET.2022.48 -> BP.NI.16.12`, `Q.AIAPGET.2022.77 -> SS.SA.4.4`, `Q.BHU.RET.2020.KAYACHIKITSA.75 -> CS.NI.8.12`).

---

## 3. Notable `KS.*` Dry-Run Hits (Why Blind Auto-Apply Is Unsafe)

### High-Confidence `KS.*` Candidates (Good for Human `force` Review)
- `Q.UPSC.2024.23` (`upsc`, `draft`) -> **`KS.SU.25.34`** (`quoted_text`) — *“According to Ācārya Kaśyapa, ‘Nābhyāṃ Samantataḥ Śothaḥ Śvetākṣinakhavakratā’…”*
- `Q.MPPSC.SPECIALIST.2024.89` (`state-psc`, `draft`) -> **`KS.CI.11.21-7`** (`quoted_text`) — *“काश्यप संहितानुसार, रिक्त स्थान की पूर्ति करें : अरुंषिकासु सततं _____ हितम्।”*
- `Q.UPSC.2024.24` (`upsc`, `draft`) -> **`KS.KH.3.78`** (`unique_cooccurrence`) — *“According to Ācārya Kaśyapa, the dose of Sarpi for the ‘Jātamātra’ is”*
- `Q.BHU.RET.2021.PRASUTITANTRA.65` (`bhu-ret`, `draft`) -> **`KS.KA.2.20`** (`quoted_text`)

### Clearly Unsafe `KS.*` Auto-Links Caught by Dry-Run
- `Q.RPSC.LECT.SWASTHAVRITTA.2025.54` (*“According to **Yogaratnakar**…”*) -> `KS.KH.6.71` (`lexical_distinctive`)
- `Q.RPSC.LECT.KAUMARBHRITYA.2025.121` (*“According to **Bhaisajya Ratnawali**…”*) -> `KS.SI.8.4-7` (`quoted_text`)
- `Q.KERALAPSC.AP.SHALYA.2023.DA.40` (*Sushruta* quote) -> `KS.CI.11.21-1` (`unique_cooccurrence`)
- `Q.RPSC.LECT.SAMHITA.2025.64` (*“According Aacharya **Chakrapani**…”*) -> `KS.SA.1.0-2` (`lexical_distinctive`)
- `Q.AIAPGET.2019.44925616592` / `44925616594` / `44925616595` — **all `disputed`**

---

## 4. Recommended Safety Verdict: **DO NOT Re-Run `link-pyq-verses.py` Automatically**

Before any future relinking PR:
1. Skip `status in ('disputed', 'retired')` and blocking `audit_flags` (`key_conflict`, `repeated_option`, `image_missing`, `ocr_artifact`, `false_positive_ref`).
2. Add a `correct_index` bounds check and `--ignore-correct-option` mode for uncertain keys.
3. Gate `explicit_refs` / `RULES` behind per-`(qid, ref)` `deny` entries instead of whole-question `deny`.
4. Fix the `astanga sangraha` -> `ashtanga-hridaya` dual-match in `GRAN` (line `99`).
5. Freeze existing accepted auto-links before adding new texts to the corpus index so IDF shifts cannot silently drop `63` prior links.
