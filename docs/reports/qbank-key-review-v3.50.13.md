# Q-Bank Manual Key & Repeated-Option Review Sheet (`v3.50.13`)

- **Mode:** Read-only manual verification checklist (zero edits made to `data/samhita/` or `data/qbank/` shards)
- **Baseline snapshot:** `origin/main` @ `a851b83` (`APP_VERSION` `3.50.13`)
- **Q-Bank totals:** `139` shards / `14991` questions — `status`: `{'disputed': 129, 'draft': 13476, 'retired': 1386}`, `verification_status`: `{'ai_assisted': 14972, 'draft': 19}`
- **Scope:** `2` *Trikatu* answer-key conflict records + `8` repeated-option records (`10` records total)
- **Follow-up to:** `docs/reports/qbank-dedup-key-audit.md` (PR #115)

---

## 1. Answer-Key Conflict (`2` records — *Trikatu*)

Both records ask which *dravya* is **not** included in *Trikatu* (*Śuṇṭhī*, *Marica*, *Pippalī*) but carry different `correct_index` values in `draft` status.

### 1.1. `Q.MIZORAM.GRADE3.P1.2023.71`

- **Shard path:** `data/qbank/state-psc/mizoram-grade3-ayurveda-paper1-2023.json`
- **Exam tracks:** `["STATE_PSC"]`
- **Subject:** dravyaguna | **Topic:** `null` | **Difficulty:** `null`
- **Year:** 2023 | **State PSC tag:** Mizoram
- **Status:** `draft` | **Verification status:** `ai_assisted` | **Origin:** `ai_assisted`
- **Reviewer:** `null` | **Source ref:** official papers+keys: https://mpsc.mizoram.gov.in (Grade-III MHS AYUSH 2023 Ayurveda Paper-I; final key 14-11-2023, corrigendum 21-12-2023)
- **PYQ occurrences:** STATE_PSC 2023 — paper `Mizoram Grade-III MHS (AYUSH) 2023 Ayurveda Paper-I`, q_no `71`
- **Shloka refs:** `[]`
- **Answer key (`correct_index`):** `0`
- **Prompt:** Which dravya is not included in Trikatu?
- **Explanation:** Answer per official Mizoram MPSC final answer key 14-11-2023 as corrected by corrigendum 21-12-2023; explanation pending review.
- **Review flag:** Conflicting `correct_index` vs paired *Trikatu* question (`Q.MIZORAM.GRADE3.P1.2023.71` has `0` = `Ela` vs `Q.OPSC.LECT.2023.P1.68` has `2` = `Marich`).

| Index | Option | Current Key | Duplicate Group |
| :---: | :--- | :---: | :---: |
| `0` | Ela | YES (`correct_index`) |  |
| `1` | Shunthi |  |  |
| `2` | Marich |  |  |
| `3` | Pippali |  |  |

**Manual verification checklist:**
- [ ] Checked against official exam question paper PDF
- [ ] Checked against official final answer key (including any dropped/revised notice)
- [ ] Confirmed option labels (A/B/C/D) and printed booklet series match the official key table
- [ ] Decided action: `keep` / `update correct_index` / `fix option text` / `mark disputed` / `mark retired`
- [ ] Reviewer notes: _pending_

### 1.2. `Q.OPSC.LECT.2023.P1.68`

- **Shard path:** `data/qbank/state-psc/opsc-lecturer-ayurveda-2023-paper1.json`
- **Exam tracks:** `["STATE_PSC"]`
- **Subject:** dravyaguna | **Topic:** `null` | **Difficulty:** `null`
- **Year:** 2023 | **State PSC tag:** Odisha
- **Status:** `draft` | **Verification status:** `ai_assisted` | **Origin:** `ai_assisted`
- **Reviewer:** `null` | **Source ref:** paper: https://opsc.gov.in/previous_question_papers/ file Lect.-inAyurveda-P_II.pdf (Series A; direct PDF URL not in saved OPSC pages) ; final key: https://opsc.gov.in/wp-content/uploads/2026/09/10-Jul-2024-Notice-relating-to-Cut-Off-Marks-Answer-Key-of-Written-Examination-held-for-Recruitment-to-the-post-of-.pdf
- **PYQ occurrences:** STATE_PSC 2023 — paper `OPSC Lecturer in Ayurveda (Govt. Ayurvedic Medical Colleges), Advt. No. 04 of 2023-24, Paper-I, held 17.12.2023, Test Booklet Series A (T.B.C. LA-1/23); source file misnamed Lect.-inAyurveda-P_II.pdf`, q_no `68`
- **Shloka refs:** `[]`
- **Answer key (`correct_index`):** `2`
- **Prompt:** Which dravya is not included in Trikatu?
- **Explanation:** Answer per official final key (OPSC 2023); explanation pending review.
- **Review flag:** Conflicting `correct_index` vs paired *Trikatu* question (`Q.MIZORAM.GRADE3.P1.2023.71` has `0` = `Ela` vs `Q.OPSC.LECT.2023.P1.68` has `2` = `Marich`).

| Index | Option | Current Key | Duplicate Group |
| :---: | :--- | :---: | :---: |
| `0` | Ela |  |  |
| `1` | Shunthi |  |  |
| `2` | Marich | YES (`correct_index`) |  |
| `3` | Pippali |  |  |

**Manual verification checklist:**
- [ ] Checked against official exam question paper PDF
- [ ] Checked against official final answer key (including any dropped/revised notice)
- [ ] Confirmed option labels (A/B/C/D) and printed booklet series match the official key table
- [ ] Decided action: `keep` / `update correct_index` / `fix option text` / `mark disputed` / `mark retired`
- [ ] Reviewer notes: _pending_

---

## 2. Repeated-Option Questions (`8` records)

Records containing duplicate options after whitespace/case normalization. Check whether each repetition reflects an official exam paper defect or a transcription/extraction error before updating any shard JSON.

### 2.1. `Q.AIAPGET.2018.18`

- **Shard path:** `data/qbank/aiapget/pyq-2018.json`
- **Exam tracks:** `["AIAPGET"]`
- **Subject:** samhita-siddhanta | **Topic:** `null` | **Difficulty:** `null`
- **Year:** 2018 | **State PSC tag:** `null`
- **Status:** `disputed` | **Verification status:** `ai_assisted` | **Origin:** `ai_assisted`
- **Reviewer:** `null` | **Source ref:** paper+embedded grievance-stage key: official AIAPGET 2018 candidate-grievance portal printout (aiiaadmin.com, printed 28/06/2018, Q.1-100), mirror copy at https://www.scribd.com/document/653207223/AIAPGET-2018-QP ; exam by AIIA for Ministry of AYUSH 24/06/2018; final post-grievance key revision unverified (reported 5 questions under grievance, result on 95)
- **PYQ occurrences:** AIAPGET 2018 — paper `AIAPGET-2018 Ayurveda (24 Jun 2018, AIIA/Ministry of AYUSH)`, q_no `18`
- **Shloka refs:** `[]`
- **Answer key (`correct_index`):** `0`
- **Prompt:** How the Body Mass Index (BMI) is Calculated? (BMI)
- **Explanation:** Answer per official grievance-stage key (AIAPGET 2018); final-key revision unverified; explanation pending review.
- **Review flag:** Repeated option(s) at indices `[0, 1, 2, 3]`. **Affects `correct_index`** (current key points to a duplicated option).

| Index | Option | Current Key | Duplicate Group |
| :---: | :--- | :---: | :---: |
| `0` | (formula image in source printout - not transcribed) | YES (`correct_index`) | dup-1 ([0, 1, 2, 3]) |
| `1` | (formula image in source printout - not transcribed) |  | dup-1 ([0, 1, 2, 3]) |
| `2` | (formula image in source printout - not transcribed) |  | dup-1 ([0, 1, 2, 3]) |
| `3` | (formula image in source printout - not transcribed) |  | dup-1 ([0, 1, 2, 3]) |

**Manual verification checklist:**
- [ ] Checked against official exam question paper PDF
- [ ] Checked against official final answer key (including any dropped/revised notice)
- [ ] Verified whether duplicate options are an upstream paper typo or extraction error
- [ ] Decided action: `keep` / `update correct_index` / `fix option text` / `mark disputed` / `mark retired`
- [ ] Reviewer notes: _pending_

### 2.2. `Q.AIAPGET.2018.22`

- **Shard path:** `data/qbank/aiapget/pyq-2018.json`
- **Exam tracks:** `["AIAPGET"]`
- **Subject:** kriya-sharira | **Topic:** `null` | **Difficulty:** `null`
- **Year:** 2018 | **State PSC tag:** `null`
- **Status:** `draft` | **Verification status:** `ai_assisted` | **Origin:** `ai_assisted`
- **Reviewer:** `null` | **Source ref:** paper+embedded grievance-stage key: official AIAPGET 2018 candidate-grievance portal printout (aiiaadmin.com, printed 28/06/2018, Q.1-100), mirror copy at https://www.scribd.com/document/653207223/AIAPGET-2018-QP ; exam by AIIA for Ministry of AYUSH 24/06/2018; final post-grievance key revision unverified (reported 5 questions under grievance, result on 95)
- **PYQ occurrences:** AIAPGET 2018 — paper `AIAPGET-2018 Ayurveda (24 Jun 2018, AIIA/Ministry of AYUSH)`, q_no `22`
- **Shloka refs:** `["MN.NI.33.4"]`
- **Answer key (`correct_index`):** `0`
- **Prompt:** In the context of Prameha ‘Samakriyatvat – Vishamakriyatvat-Mahatyayatvat will have the sequence of Dosha Anubandha as following-
- **Explanation:** Answer per official grievance-stage key (AIAPGET 2018); final-key revision unverified; explanation pending review.
- **Review flag:** Repeated option(s) at indices `[1, 3]`. Does **not** hit `correct_index` directly (current key points to a unique option).

| Index | Option | Current Key | Duplicate Group |
| :---: | :--- | :---: | :---: |
| `0` | ata | YES (`correct_index`) |  |
| `1` | Kapha |  | dup-1 ([1, 3]) |
| `2` | Pitta |  |  |
| `3` | Kapha |  | dup-1 ([1, 3]) |

**Manual verification checklist:**
- [ ] Checked against official exam question paper PDF
- [ ] Checked against official final answer key (including any dropped/revised notice)
- [ ] Verified whether duplicate options are an upstream paper typo or extraction error
- [ ] Decided action: `keep` / `update correct_index` / `fix option text` / `mark disputed` / `mark retired`
- [ ] Reviewer notes: _pending_

### 2.3. `Q.AIAPGET.2020.194`

- **Shard path:** `data/qbank/aiapget/pyq-2020.json`
- **Exam tracks:** `["AIAPGET"]`
- **Subject:** samhita-siddhanta | **Topic:** `null` | **Difficulty:** `null`
- **Year:** 2020 | **State PSC tag:** `null`
- **Status:** `retired` | **Verification status:** `ai_assisted` | **Origin:** `ai_assisted`
- **Reviewer:** `null` | **Source ref:** paper: https://nta.ac.in/Download/ExamPaper/Paper_20201111094927.pdf ; final key: https://nta.ac.in/Download/Notice/Notice_20201103102126.pdf
- **PYQ occurrences:** AIAPGET 2020 — paper `AIAPGET-2020 Ayurveda (28 Sep 2020)`, q_no `62`
- **Shloka refs:** `[]`
- **Answer key (`correct_index`):** `0`
- **Prompt:** Given below are two statements, one is labelled as Assertion A and the other is labelled as Reason R Assertion A: Unilateral pulsating and throbbing headache most likely indicates underlying vascular involvement. Reason R: Most of the time, it is migraine headache. In light of the above statements, choose the correct answer from the options given below:‐
- **Explanation:** Answer per official final key (AIAPGET 2020); explanation pending review.
- **Review flag:** Repeated option(s) at indices `[0, 1]`. **Affects `correct_index`** (current key points to a duplicated option).

| Index | Option | Current Key | Duplicate Group |
| :---: | :--- | :---: | :---: |
| `0` | Both A and R are true and R is the correct explanation of A | YES (`correct_index`) | dup-1 ([0, 1]) |
| `1` | Both A and R are true and R is the correct explanation of A |  | dup-1 ([0, 1]) |
| `2` | A is true but R is false |  |  |
| `3` | A is false but R is true |  |  |

**Manual verification checklist:**
- [ ] Checked against official exam question paper PDF
- [ ] Checked against official final answer key (including any dropped/revised notice)
- [ ] Verified whether duplicate options are an upstream paper typo or extraction error
- [ ] Decided action: `keep` / `update correct_index` / `fix option text` / `mark disputed` / `mark retired`
- [ ] Reviewer notes: _pending_

### 2.4. `Q.BHU.RET.2020.KRIYASHARIR.87`

- **Shard path:** `data/qbank/bhu-ret/bhu-ret-2020-kriya-sharir.json`
- **Exam tracks:** `["BHU_RET"]`
- **Subject:** kriya-sharira | **Topic:** `null` | **Difficulty:** `null`
- **Year:** 2020 | **State PSC tag:** `null`
- **Status:** `draft` | **Verification status:** `ai_assisted` | **Origin:** `ai_assisted`
- **Reviewer:** `null` | **Source ref:** official BHU RET 2020 paper with embedded actual answer key, linked from https://www.bhuonline.in/old-qus-paper-2020.html (PDF host pattern https://d2bpq0k0hmyes4.cloudfront.net/pdfs/RET_2020/<Subject>.pdf)
- **PYQ occurrences:** BHU_RET 2020 — paper `BHU RET 2020 Kriya Sharir (PhD entrance), subject section, Question Id 50939812909`, q_no `87`
- **Shloka refs:** `[]`
- **Answer key (`correct_index`):** `3`
- **Prompt:** Normal quantity of albumin in CSF is:
- **Explanation:** Answer per official BHU RET 2020 embedded actual answer key (green option); explanation pending review.
- **Review flag:** Repeated option(s) at indices `[1, 2]`. Does **not** hit `correct_index` directly (current key points to a unique option).

| Index | Option | Current Key | Duplicate Group |
| :---: | :--- | :---: | :---: |
| `0` | 1.5-2.5 mg/dl |  |  |
| `1` | 2.5-3.5 mg/dl |  | dup-1 ([1, 2]) |
| `2` | 2.5-3.5 mg/dl |  | dup-1 ([1, 2]) |
| `3` | 10-30 mg/dl | YES (`correct_index`) |  |

**Manual verification checklist:**
- [ ] Checked against official exam question paper PDF
- [ ] Checked against official final answer key (including any dropped/revised notice)
- [ ] Verified whether duplicate options are an upstream paper typo or extraction error
- [ ] Decided action: `keep` / `update correct_index` / `fix option text` / `mark disputed` / `mark retired`
- [ ] Reviewer notes: _pending_

### 2.5. `Q.KERALAPSC.AP.RACHANA.2024.NCA.61`

- **Shard path:** `data/qbank/state-psc/kerala-ap-rachana-2024-nca.json`
- **Exam tracks:** `["STATE_PSC"]`
- **Subject:** rachana-sharira | **Topic:** `null` | **Difficulty:** `null`
- **Year:** 2024 | **State PSC tag:** Kerala
- **Status:** `draft` | **Verification status:** `ai_assisted` | **Origin:** `ai_assisted`
- **Reviewer:** `null` | **Source ref:** paper: https://keralapsc.gov.in/sites/default/files/2024-05/Asst.%20Prof50.24.pdf ; final key: https://keralapsc.gov.in/sites/default/files/2024-05/Asst.%20Prof50.24.pdf
- **PYQ occurrences:** STATE_PSC 2024 — paper `Kerala PSC Assistant Professor in Rachana Sharir (NCA-LC/AI) - Ayurveda Medical Education, Question Paper Code 50/2024/OL, Cat. 724/2023, test 07-05-2024, Alphacode A (online exam; official final answer key PDF embeds questions, options and correct answers - no separate paper PDF)`, q_no `61`
- **Shloka refs:** `[]`
- **Answer key (`correct_index`):** `0`
- **Prompt:** "Garbhinikaarshyamaapadyate" in which month of pregnancy, According to AacharyaCharaka?
- **Explanation:** Answer per official final key (STATE_PSC 2024); explanation pending review.
- **Review flag:** Repeated option(s) at indices `[0, 1, 2, 3]`. **Affects `correct_index`** (current key points to a duplicated option).

| Index | Option | Current Key | Duplicate Group |
| :---: | :--- | :---: | :---: |
| `0` | month | YES (`correct_index`) | dup-1 ([0, 1, 2, 3]) |
| `1` | month |  | dup-1 ([0, 1, 2, 3]) |
| `2` | month |  | dup-1 ([0, 1, 2, 3]) |
| `3` | month |  | dup-1 ([0, 1, 2, 3]) |

**Manual verification checklist:**
- [ ] Checked against official exam question paper PDF
- [ ] Checked against official final answer key (including any dropped/revised notice)
- [ ] Verified whether duplicate options are an upstream paper typo or extraction error
- [ ] Decided action: `keep` / `update correct_index` / `fix option text` / `mark disputed` / `mark retired`
- [ ] Reviewer notes: _pending_

### 2.6. `Q.KERALAPSC.AP.RACHANA.2025.1`

- **Shard path:** `data/qbank/state-psc/kerala-ap-rachana-2025.json`
- **Exam tracks:** `["STATE_PSC"]`
- **Subject:** rachana-sharira | **Topic:** `null` | **Difficulty:** `null`
- **Year:** 2025 | **State PSC tag:** Kerala
- **Status:** `draft` | **Verification status:** `ai_assisted` | **Origin:** `ai_assisted`
- **Reviewer:** `null` | **Source ref:** paper: https://keralapsc.gov.in/sites/default/files/2025-07/60-2025%20OL%20Final.pdf ; final key: https://keralapsc.gov.in/sites/default/files/2025-07/60-2025%20OL%20Final.pdf
- **PYQ occurrences:** STATE_PSC 2025 — paper `Kerala PSC Assistant Professor in Rachana Sharir - Ayurveda Medical Education, Question Paper Code 60/2025/OL, Cat. 487/2024, test 26-06-2025, Alphacode A (online exam; official final answer key PDF embeds questions, options and correct answers - no separate paper PDF)`, q_no `1`
- **Shloka refs:** `[]`
- **Answer key (`correct_index`):** `3`
- **Prompt:** Sukra is Soumya and Artava is Agneya. In this way, both are mutually exclusive, then how does fertilization take place?
- **Explanation:** Answer per official final key (STATE_PSC 2025); explanation pending review.
- **Review flag:** Repeated option(s) at indices `[1, 2]`. Does **not** hit `correct_index` directly (current key points to a unique option).

| Index | Option | Current Key | Duplicate Group |
| :---: | :--- | :---: | :---: |
| `0` | paraspara upakaraath |  |  |
| `1` | paraspara anugrahath |  | dup-1 ([1, 2]) |
| `2` | paraspara anugrahath |  | dup-1 ([1, 2]) |
| `3` | all the above | YES (`correct_index`) |  |

**Manual verification checklist:**
- [ ] Checked against official exam question paper PDF
- [ ] Checked against official final answer key (including any dropped/revised notice)
- [ ] Verified whether duplicate options are an upstream paper typo or extraction error
- [ ] Decided action: `keep` / `update correct_index` / `fix option text` / `mark disputed` / `mark retired`
- [ ] Reviewer notes: _pending_

### 2.7. `Q.KERALAPSC.AP.SHALYA.2022.87`

- **Shard path:** `data/qbank/state-psc/kerala-ap-shalya-2022.json`
- **Exam tracks:** `["STATE_PSC"]`
- **Subject:** shalya-tantra | **Topic:** `null` | **Difficulty:** `null`
- **Year:** 2022 | **State PSC tag:** Kerala
- **Status:** `draft` | **Verification status:** `ai_assisted` | **Origin:** `ai_assisted`
- **Reviewer:** `null` | **Source ref:** paper: https://keralapsc.gov.in/sites/default/files/2022-04/final_key.pdf ; final key: https://keralapsc.gov.in/sites/default/files/2022-04/final_key.pdf
- **PYQ occurrences:** STATE_PSC 2022 — paper `Kerala PSC Assistant Professor in Shalya Tantra - Ayurveda Medical Education, Question Paper Code 10/2022/OL, Cat. 115/2021, test 24-03-2022, Alphacode A (online exam; official final answer key PDF embeds questions, options and correct answers - no separate paper PDF)`, q_no `87`
- **Shloka refs:** `[]`
- **Answer key (`correct_index`):** `3`
- **Prompt:** When the scrotum has been torn and testes protruded out, it should be cleaned and pushed inside and the following Seevana and Bandhana is performed as per Sushrutha Samhitha?
- **Explanation:** Answer per official final key (STATE_PSC 2022); explanation pending review.
- **Review flag:** Repeated option(s) at indices `[0, 2]`. Does **not** hit `correct_index` directly (current key points to a unique option).

| Index | Option | Current Key | Duplicate Group |
| :---: | :--- | :---: | :---: |
| `0` | Vellithaka and Gobhanabandha |  | dup-1 ([0, 2]) |
| `1` | Thunnaseevani and Koshabandha |  |  |
| `2` | Vellithaka and Gobhanabandha |  | dup-1 ([0, 2]) |
| `3` | Thunnaseevani and Gobhanabandha | YES (`correct_index`) |  |

**Manual verification checklist:**
- [ ] Checked against official exam question paper PDF
- [ ] Checked against official final answer key (including any dropped/revised notice)
- [ ] Verified whether duplicate options are an upstream paper typo or extraction error
- [ ] Decided action: `keep` / `update correct_index` / `fix option text` / `mark disputed` / `mark retired`
- [ ] Reviewer notes: _pending_

### 2.8. `Q.OPSC.LECT.2023.P1.31`

- **Shard path:** `data/qbank/state-psc/opsc-lecturer-ayurveda-2023-paper1.json`
- **Exam tracks:** `["STATE_PSC"]`
- **Subject:** shalakya-tantra | **Topic:** `null` | **Difficulty:** `null`
- **Year:** 2023 | **State PSC tag:** Odisha
- **Status:** `draft` | **Verification status:** `ai_assisted` | **Origin:** `ai_assisted`
- **Reviewer:** `null` | **Source ref:** paper: https://opsc.gov.in/previous_question_papers/ file Lect.-inAyurveda-P_II.pdf (Series A; direct PDF URL not in saved OPSC pages) ; final key: https://opsc.gov.in/wp-content/uploads/2026/09/10-Jul-2024-Notice-relating-to-Cut-Off-Marks-Answer-Key-of-Written-Examination-held-for-Recruitment-to-the-post-of-.pdf
- **PYQ occurrences:** STATE_PSC 2023 — paper `OPSC Lecturer in Ayurveda (Govt. Ayurvedic Medical Colleges), Advt. No. 04 of 2023-24, Paper-I, held 17.12.2023, Test Booklet Series A (T.B.C. LA-1/23); source file misnamed Lect.-inAyurveda-P_II.pdf`, q_no `31`
- **Shloka refs:** `[]`
- **Answer key (`correct_index`):** `1`
- **Prompt:** Dose of Puta Paka Swarasa is
- **Explanation:** Answer per official final key (OPSC 2023); explanation pending review.
- **Review flag:** Repeated option(s) at indices `[0, 2]`. Does **not** hit `correct_index` directly (current key points to a unique option).

| Index | Option | Current Key | Duplicate Group |
| :---: | :--- | :---: | :---: |
| `0` | % pala |  | dup-1 ([0, 2]) |
| `1` | 1 pala | YES (`correct_index`) |  |
| `2` | % pala |  | dup-1 ([0, 2]) |
| `3` | 2 pala |  |  |

**Manual verification checklist:**
- [ ] Checked against official exam question paper PDF
- [ ] Checked against official final answer key (including any dropped/revised notice)
- [ ] Verified whether duplicate options are an upstream paper typo or extraction error
- [ ] Decided action: `keep` / `update correct_index` / `fix option text` / `mark disputed` / `mark retired`
- [ ] Reviewer notes: _pending_

---

## 3. Summary Sign-Off Table (`10` records)

- **Repeated-option rows impacting `correct_index`:** `3` / `8`
- **Mutations performed in this PR:** `0` (all `10` rows remain untouched in `data/qbank/`, `0` `verified`)

| # | Question ID | Issue | Shard | Year | Current Key | Status | Notes | Verified |
| :---: | :--- | :--- | :--- | :---: | :--- | :---: | :--- | :---: |
| 1 | `Q.MIZORAM.GRADE3.P1.2023.71` | `key_conflict` | `data/qbank/state-psc/mizoram-grade3-ayurveda-paper1-2023.json` | 2023 | `0` — Ela | `draft` | Verify against official key | [ ] |
| 2 | `Q.OPSC.LECT.2023.P1.68` | `key_conflict` | `data/qbank/state-psc/opsc-lecturer-ayurveda-2023-paper1.json` | 2023 | `2` — Marich | `draft` | Verify against official key | [ ] |
| 3 | `Q.AIAPGET.2018.18` | `repeated_option (hits key)` | `data/qbank/aiapget/pyq-2018.json` | 2018 | `0` — (formula image in source printout - not transcribed) | `disputed` | Dup: indices `[0, 1, 2, 3]` | [ ] |
| 4 | `Q.AIAPGET.2018.22` | `repeated_option` | `data/qbank/aiapget/pyq-2018.json` | 2018 | `0` — ata | `draft` | Dup: indices `[1, 3]` | [ ] |
| 5 | `Q.AIAPGET.2020.194` | `repeated_option (hits key)` | `data/qbank/aiapget/pyq-2020.json` | 2020 | `0` — Both A and R are true and R is the correct explanation of A | `retired` | Dup: indices `[0, 1]` | [ ] |
| 6 | `Q.BHU.RET.2020.KRIYASHARIR.87` | `repeated_option` | `data/qbank/bhu-ret/bhu-ret-2020-kriya-sharir.json` | 2020 | `3` — 10-30 mg/dl | `draft` | Dup: indices `[1, 2]` | [ ] |
| 7 | `Q.KERALAPSC.AP.RACHANA.2024.NCA.61` | `repeated_option (hits key)` | `data/qbank/state-psc/kerala-ap-rachana-2024-nca.json` | 2024 | `0` — month | `draft` | Dup: indices `[0, 1, 2, 3]` | [ ] |
| 8 | `Q.KERALAPSC.AP.RACHANA.2025.1` | `repeated_option` | `data/qbank/state-psc/kerala-ap-rachana-2025.json` | 2025 | `3` — all the above | `draft` | Dup: indices `[1, 2]` | [ ] |
| 9 | `Q.KERALAPSC.AP.SHALYA.2022.87` | `repeated_option` | `data/qbank/state-psc/kerala-ap-shalya-2022.json` | 2022 | `3` — Thunnaseevani and Gobhanabandha | `draft` | Dup: indices `[0, 2]` | [ ] |
| 10 | `Q.OPSC.LECT.2023.P1.31` | `repeated_option` | `data/qbank/state-psc/opsc-lecturer-ayurveda-2023-paper1.json` | 2023 | `1` — 1 pala | `draft` | Dup: indices `[0, 2]` | [ ] |
