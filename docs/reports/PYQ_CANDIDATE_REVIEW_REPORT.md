# PYQ Candidate Review Engine Report (`v3.50.13`, Read-Only)

- **Script:** `scripts/report-pyq-candidates.py` (strictly read-only — zero writes to `data/samhita/`, `data/qbank/`, or `scripts/pyq-verse-link-overrides.json`)
- **Priority Review Queue Exported:**
  - JSON: `docs/reports/pyq-candidates-priority.json` (`3.4 MB`, structured queue with `summary` + `items[]`)
  - CSV: `docs/reports/pyq-candidates-priority.csv` (`2.1 MB`, flat 1-row-per-candidate sheet with blank `review_decision` / `review_notes` columns for human `accept` / `reject` / `defer`)
- **Command used:**
  ```bash
  python3 scripts/report-pyq-candidates.py \
    --exam aiapget,upsc --exclude-research --top-k 5 \
    --out-json docs/reports/pyq-candidates-priority.json \
    --out-csv docs/reports/pyq-candidates-priority.csv
  ```

---

## 1. Priority Queue Summary (`AIAPGET` + `UPSC MO`, Classical Only)

| Metric | Count | Notes |
| :--- | ---: | :--- |
| Questions queued | **`748`** | Eligible `draft` unlinked classical items across `AIAPGET` & `UPSC MO` |
| Skipped: `already_linked` | `274` | `232` `aiapget` (incl. `Q.AIAPGET.2018.22` → `MN.NI.33.4`) + `42` `upsc` |
| Skipped: `status:disputed` | `95` | Unlinked `disputed` items (`AIAPGET 2019` provisional key etc.) |
| Skipped: `status:retired` | `11` | Unlinked `retired` items |
| Skipped: `non_classical_subject` | `58` | `modern-psm-research` (filtered out via `--exclude-research`) |
| Top-1: `direct_quoted_devanagari` | **`5`** | Verbatim Devanagari substring match in *mūla* |
| Top-1: `direct_quoted_roman` | **`2`** | Contiguous stemmed Roman Sanskrit quote in *mūla* |
| Top-1: `lexical_similarity` | **`612`** | IDF-weighted token overlap (prompt + `correct_index` option) |
| Top-1: `no_candidate` | **`129`** | No matching tokens above DF threshold (`<= 700`) |
| Items with a `KS.*` candidate | **`80`** | *Kāśyapa Saṃhitā* (`KS.*`) strictly separated from `AH.KS.*` |
| Items with an `AH.KS.*` candidate | **`20`** | *Aṣṭāṅga Hṛdaya Kalpasiddhisthāna* (`AH.KS.*`) |
| Flagged `in_deny_list: true` | **`104`** | Preserved visibly so reviewers know a prior candidate was rejected |

> **Direct evidence vs. lexical similarity:** `report-pyq-candidates.py` always ranks `direct_*` evidence (`direct_explicit_ref`, `direct_quoted_devanagari`, `direct_quoted_roman`, `direct_unquoted_phrase`) above `lexical_similarity`, records `score_source` (`direct` / `prompt+key` / `prompt_only` / `key_only`), supports `--ignore-correct-option` for key-blind sensitivity checks, and lists `competing_parallels` (token Jaccard `>= 0.45`) so humans can choose the authoritative *Saṃhitā*.

---

## 2. Sample Candidate Records

### 2.1 Direct Roman Quotation (`KS.*` Bullseye!) — `Q.AIAPGET.2023.479548548`
- **Meta:** `aiapget` `2023` · `kaumarabhritya` · `status: draft` · `in_deny_list: false`
- **Prompt:** `According to Kashyapa, “Pangumookashrutijada Yujyante Chashu Karmabhih” This is mentioned for which of the following formulation ?`
- **Current Key:** `Samvardhana Ghrita`

| Rank | Ref | Score | Evidence Type | Source | Competing Parallels | Devanagari & IAST Snippet |
| :---: | :--- | ---: | :--- | :--- | :--- | :--- |
| `#1` | **`KS.SU.18.0-36`** | `34.87` | `direct_quoted_roman` | `direct` | `[]` | `निर्व्याधिर्वर्धते शीघ्रं संसर्पत्याशु गच्छति। पङ्गुमूकाश्रुतिजडा युज्यन्ते चाशु कर्मभिः॥` / `nirvyādhirvardhate śīghraṃ saṃsarpatyāśu gacchati\| paṅgumūkāśrutijaḍā yujyante cāśu karmabhiḥ\|\|` |
| `#2` | `KS.CI.1.3` | `15.59` | `lexical_similarity` | `prompt_only` | `[]` | `प्रजापतिं समासीनमृषिभिः पुण्यकर्मभिः। पप्रच्छ विनयाद्विद्वान् कश्यपं वृद्धजीवकः॥` |
| `#3` | `KS.KH.7.84` | `9.07` | `lexical_similarity` | `prompt_only` | `[]` | `दीप्ताग्नयः कर्मनित्या ये नरा रूक्षभोजिनः। शश्वद्दोषाः क्षयं यान्ति तेषां वाय्वग्निकर्मभिः॥` |

### 2.2 Direct Devanagari Quotation (Multiple Parallel Passages) — `Q.AIAPGET.2023.479548520`
- **Meta:** `aiapget` `2023` · `samhita-siddhanta` · `status: draft` · `in_deny_list: false`
- **Prompt:** `Identify the correct sequence of event occurring in the pathogenesis of jvara from events mentioned below : (A) प्रविश्यामाशयमूष्मणा (B) अग्निमुपहत्य (C) पक्तिस्थ…`
- **Current Key:** `(A)-(D)-(E)-(B)-(C)`

| Rank | Ref | Score | Evidence Type | Competing Parallels | Devanagari Snippet |
| :---: | :--- | ---: | :--- | :--- | :--- |
| `#1` | **`AS.NI.2.3`** | `0.0` | `direct_quoted_devanagari` | `[]` | `तत्र यथोक्तैः प्रकोपणविशेषैः प्रकुपिता दोषाः प्रविश्यामाशयमूष्मणा मिश्रीभूयाममनुगम्य रसस्वेदवाहीनि स्रोतांसि पिधाय पित्त…` |
| `#2` | **`CS.NI.1.20`** | `0.0` | `direct_quoted_devanagari` | `CS.NI.1.26 (0.82)`, `CS.NI.1.23 (0.45)` | `स यदा प्रकुपितः प्रविश्यामाशयमूष्मणा सह मिश्रीभूयाद्यमाहारपरिणामधातुं रसनामानमन्ववेत्य रसस्वेदवाहानि स्रोतांसि पिधायाग्न…` |
| `#3` | **`CS.NI.1.26`** | `0.0` | `direct_quoted_devanagari` | `CS.NI.1.20 (0.82)` | `स यदा प्रकुपितः प्रविश्यामाशयमूष्मणा सह मिश्रीभूयाद्यमाहारपरिणामधातुं रसनामानमन्बवेत्य रसस्वेदवहानि स्रोतांसि पिधायाग्नि…` |

*(Note: `score=0.0` on `direct_quoted_devanagari` reflects that lexical IDF runs on Roman stems — Devanagari quote hits bypass lexical scoring and rank first directly.)*

### 2.3 Lexical Similarity with Competing Parallel Passages — `Q.AIAPGET.2017.233`
- **Meta:** `aiapget` `2017` · `shalya-tantra` · `status: draft` · `in_deny_list: false`
- **Prompt:** `Which Bhagandara is Asadhya?`
- **Current Key:** `Kshataja`

| Rank | Ref | Score | Evidence Type | Source | Competing Parallels | Devanagari Snippet |
| :---: | :--- | ---: | :--- | :--- | :--- | :--- |
| `#1` | `BP.MA.50.9` | `21.39` | `lexical_similarity` | `prompt+key` | `SS.NI.4.13 (0.78)`, `MN.NI.46.8 (0.46)` | `घोराः साधयितुं दुःखाः सर्व एव भगन्दराः। तेष्वसाध्यस्त्रिदोषोत्थः क्षतजश्चविशेषतः॥` |
| `#2` | `SS.NI.4.13` | `21.15` | `lexical_similarity` | `prompt+key` | `BP.MA.50.9 (0.78)`, `MN.NI.46.8 (0.46)` | `घोराः साधयितुं दुःखाः सर्व एव भगन्दराः। तेष्वसाध्यस्त्रिदोषोत्थः क्षतजश्च भगन्दरः॥` |
| `#3` | `MN.NI.46.8` | `21.15` | `lexical_similarity` | `prompt+key` | `BP.MA.50.9 (0.46)`, `SS.NI.4.13 (0.46)` | `घोराः साधयितुं दुःखाः सर्व एव भगन्दराः। तेष्व् असाध्यस् त्रिदोषोत्थः क्षतजश् च विशेषतः॥` |

### 2.4 Lexical False-Positive Illustrating Why Human Review Is Mandatory — `Q.AIAPGET.2017.201`
- **Meta:** `aiapget` `2017` · `roga-nidana` · `status: draft` · `in_deny_list: false`
- **Prompt:** `Which of the following type of 'Raktapitta is supposed to be 'Asadhya'?`
- **Current Key:** `Mandagnerati vegatah`
- **Candidates:** `#1 CS.NI.2.24` (`18.15`, `prompt_only`) vs. **`#2 KS.SI.7.3` (`18.15`, `prompt_only` — generic prose mentioning `sādhyā`, NOT *Raktapitta*!)** vs. `#3 AS.SU.27.8` (`17.56`).

---

## 3. Recommended Human Review Workflow

1. Open `docs/reports/pyq-candidates-priority.csv` in a spreadsheet (sort by `evidence_type` first, then `score` descending).
2. Review the `7` `direct_*` hits first (`KS.SU.18.0-36` is an immediate candidate for `accept`).
3. Fill `review_decision` (`accept` / `reject` / `defer`) and `review_notes`.
4. Only **after** human sign-off, promote accepted decisions into `scripts/pyq-verse-link-overrides.json` (`force` / `deny`) in a dedicated approved PR.
