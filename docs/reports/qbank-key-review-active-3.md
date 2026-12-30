# Active Key-Review Rows — Full Shard Records (`3` records, `v3.50.13`)

- **Branch:** `feat/pyq-batch5-apply-and-key-audit` (from `origin/main` @ `a97f04c`)
- **Mode:** Read-only extraction (`0` edits to `data/qbank/*/*.json` shards, `0` edits to `data/samhita/`, nothing marked `disputed` or `verified`, `pyq_occurrences` untouched)
- **Scope:** The `3` active `draft` records whose current issue directly impacts `correct_index` (from `docs/reports/qbank-key-review-batch5-prep.md`)

---

## 1. Summary Table

| # | `Q.ID` | Shard Path | Exam / Year / Subject | `status` | `audit_flags` | `correct_index` | Issue |
| :---: | :--- | :--- | :--- | :---: | :--- | :--- | :--- |
| 1 | `Q.MIZORAM.GRADE3.P1.2023.71` | `data/qbank/state-psc/mizoram-grade3-ayurveda-paper1-2023.json` | `STATE_PSC` (Mizoram) · `2023` · `dravyaguna` | `draft` | `["duplicate_candidate", "key_conflict"]` | `0` (`"Ela"`) | *Trikatu* conflict vs. `Q.OPSC.LECT.2023.P1.68` |
| 2 | `Q.OPSC.LECT.2023.P1.68` | `data/qbank/state-psc/opsc-lecturer-ayurveda-2023-paper1.json` | `STATE_PSC` (Odisha) · `2023` · `dravyaguna` | `draft` | `["duplicate_candidate", "key_conflict"]` | `2` (`"Marich"`) | *Trikatu* conflict vs. `Q.MIZORAM.GRADE3.P1.2023.71` |
| 3 | `Q.KERALAPSC.AP.RACHANA.2024.NCA.61` | `data/qbank/state-psc/kerala-ap-rachana-2024-nca.json` | `STATE_PSC` (Kerala) · `2024` · `rachana-sharira` | `draft` | `["ocr_artifact", "repeated_option"]` | `0` (`"month"`) | All 4 options truncated to `"month"` (hits key) |

---

## 2. `Q.MIZORAM.GRADE3.P1.2023.71`

- **Shard:** `data/qbank/state-psc/mizoram-grade3-ayurveda-paper1-2023.json`
- **Status / Verification / Origin:** `draft` / `ai_assisted` / `ai_assisted`
- **`audit_flags`:** `["duplicate_candidate", "key_conflict"]`
- **`source_ref`:** `official papers+keys: https://mpsc.mizoram.gov.in (Grade-III MHS AYUSH 2023 Ayurveda Paper-I; final key 14-11-2023, corrigendum 21-12-2023)`
- **Prompt:** Which dravya is not included in Trikatu?
- **Options:**
  - `0`: `Ela` **[KEY]**
  - `1`: `Shunthi`
  - `2`: `Marich`
  - `3`: `Pippali`
- **Classical context:** *Trikatu* = *Śuṇṭhī*, *Marica*, *Pippalī* (*Elā* is excluded). Batch 3 log noted `keep` (`correct_index=0`) pending shard-fix PR.

```json
{
  "id": "Q.MIZORAM.GRADE3.P1.2023.71",
  "exam_tracks": [
    "STATE_PSC"
  ],
  "grantha": null,
  "sthana": null,
  "adhyaya": null,
  "subject": "dravyaguna",
  "question_type": "pyq",
  "year": 2023,
  "state_psc_tag": "Mizoram",
  "shloka_refs": [],
  "prompt": "Which dravya is not included in Trikatu?",
  "options": [
    "Ela",
    "Shunthi",
    "Marich",
    "Pippali"
  ],
  "correct_index": 0,
  "explanation": "Answer per official Mizoram MPSC final answer key 14-11-2023 as corrected by corrigendum 21-12-2023; explanation pending review.",
  "tika_note": null,
  "verification_status": "ai_assisted",
  "revision": 1,
  "origin": "ai_assisted",
  "status": "draft",
  "reviewer": null,
  "reviewed_at": null,
  "source_ref": "official papers+keys: https://mpsc.mizoram.gov.in (Grade-III MHS AYUSH 2023 Ayurveda Paper-I; final key 14-11-2023, corrigendum 21-12-2023)",
  "language": "en",
  "pyq_kind": "official",
  "pyq_occurrences": [
    {
      "exam": "STATE_PSC",
      "year": 2023,
      "paper": "Mizoram Grade-III MHS (AYUSH) 2023 Ayurveda Paper-I",
      "q_no": 71,
      "kind": "official",
      "source_ref": "official papers+keys: https://mpsc.mizoram.gov.in (Grade-III MHS AYUSH 2023 Ayurveda Paper-I; final key 14-11-2023, corrigendum 21-12-2023)"
    }
  ],
  "audit_flags": [
    "duplicate_candidate",
    "key_conflict"
  ]
}
```

- **Manual sign-off:** `[ ]` Keep `correct_index=0` & clear `key_conflict`  `[ ]` Hold  `[ ]` Other: `_________`

---

## 3. `Q.OPSC.LECT.2023.P1.68`

- **Shard:** `data/qbank/state-psc/opsc-lecturer-ayurveda-2023-paper1.json`
- **Status / Verification / Origin:** `draft` / `ai_assisted` / `ai_assisted`
- **`audit_flags`:** `["duplicate_candidate", "key_conflict"]`
- **`source_ref`:** `paper: https://opsc.gov.in/previous_question_papers/ file Lect.-inAyurveda-P_II.pdf (Series A; direct PDF URL not in saved OPSC pages) ; final key: https://opsc.gov.in/wp-content/uploads/2026/09/10-Jul-2024-Notice-relating-to-Cut-Off-Marks-Answer-Key-of-Written-Examination-held-for-Recruitment-to-the-post-of-.pdf`
- **Prompt:** Which dravya is not included in Trikatu?
- **Options:**
  - `0`: `Ela`
  - `1`: `Shunthi`
  - `2`: `Marich` **[KEY]**
  - `3`: `Pippali`
- **Classical context:** Conflicting `correct_index=2` (`"Marich"`, which *is* in *Trikatu*). Batch 3 log noted `mark disputed` pending official OPSC final key PDF check.

```json
{
  "id": "Q.OPSC.LECT.2023.P1.68",
  "exam_tracks": [
    "STATE_PSC"
  ],
  "grantha": null,
  "sthana": null,
  "adhyaya": null,
  "subject": "dravyaguna",
  "question_type": "pyq",
  "year": 2023,
  "state_psc_tag": "Odisha",
  "shloka_refs": [],
  "prompt": "Which dravya is not included in Trikatu?",
  "options": [
    "Ela",
    "Shunthi",
    "Marich",
    "Pippali"
  ],
  "correct_index": 2,
  "explanation": "Answer per official final key (OPSC 2023); explanation pending review.",
  "tika_note": null,
  "verification_status": "ai_assisted",
  "revision": 1,
  "origin": "ai_assisted",
  "status": "draft",
  "reviewer": null,
  "reviewed_at": null,
  "source_ref": "paper: https://opsc.gov.in/previous_question_papers/ file Lect.-inAyurveda-P_II.pdf (Series A; direct PDF URL not in saved OPSC pages) ; final key: https://opsc.gov.in/wp-content/uploads/2026/09/10-Jul-2024-Notice-relating-to-Cut-Off-Marks-Answer-Key-of-Written-Examination-held-for-Recruitment-to-the-post-of-.pdf",
  "language": "en",
  "pyq_kind": "official",
  "pyq_occurrences": [
    {
      "exam": "STATE_PSC",
      "year": 2023,
      "paper": "OPSC Lecturer in Ayurveda (Govt. Ayurvedic Medical Colleges), Advt. No. 04 of 2023-24, Paper-I, held 17.12.2023, Test Booklet Series A (T.B.C. LA-1/23); source file misnamed Lect.-inAyurveda-P_II.pdf",
      "q_no": 68,
      "kind": "official",
      "source_ref": "paper: https://opsc.gov.in/previous_question_papers/ file Lect.-inAyurveda-P_II.pdf (Series A; direct PDF URL not in saved OPSC pages) ; final key: https://opsc.gov.in/wp-content/uploads/2026/09/10-Jul-2024-Notice-relating-to-Cut-Off-Marks-Answer-Key-of-Written-Examination-held-for-Recruitment-to-the-post-of-.pdf"
    }
  ],
  "audit_flags": [
    "duplicate_candidate",
    "key_conflict"
  ]
}
```

- **Manual sign-off:** `[ ]` Mark `disputed`  `[ ]` Update `correct_index=0` (if PDF transcription error)  `[ ]` Hold

---

## 4. `Q.KERALAPSC.AP.RACHANA.2024.NCA.61`

- **Shard:** `data/qbank/state-psc/kerala-ap-rachana-2024-nca.json`
- **Status / Verification / Origin:** `draft` / `ai_assisted` / `ai_assisted`
- **`audit_flags`:** `["ocr_artifact", "repeated_option"]`
- **`source_ref`:** `paper: https://keralapsc.gov.in/sites/default/files/2024-05/Asst.%20Prof50.24.pdf ; final key: https://keralapsc.gov.in/sites/default/files/2024-05/Asst.%20Prof50.24.pdf`
- **Prompt:** `"Garbhinikaarshyamaapadyate" in which month of pregnancy, According to AacharyaCharaka?`
- **Options:**
  - `0`: `month` **[KEY]**
  - `1`: `month`
  - `2`: `month`
  - `3`: `month`
- **Issue:** PDF extraction stripped the ordinal numbers (e.g., `5th`/`6th`/`7th`/`8th`) before `"month"`, leaving all 4 options identical and unanswerable until restored from the official Kerala PSC `50/2024/OL` PDF.

```json
{
  "id": "Q.KERALAPSC.AP.RACHANA.2024.NCA.61",
  "exam_tracks": [
    "STATE_PSC"
  ],
  "grantha": null,
  "sthana": null,
  "adhyaya": null,
  "subject": "rachana-sharira",
  "question_type": "pyq",
  "year": 2024,
  "state_psc_tag": "Kerala",
  "shloka_refs": [],
  "prompt": "\"Garbhinikaarshyamaapadyate\" in which month of pregnancy, According to AacharyaCharaka?",
  "options": [
    "month",
    "month",
    "month",
    "month"
  ],
  "correct_index": 0,
  "explanation": "Answer per official final key (STATE_PSC 2024); explanation pending review.",
  "tika_note": null,
  "verification_status": "ai_assisted",
  "revision": 1,
  "origin": "ai_assisted",
  "status": "draft",
  "reviewer": null,
  "reviewed_at": null,
  "source_ref": "paper: https://keralapsc.gov.in/sites/default/files/2024-05/Asst.%20Prof50.24.pdf ; final key: https://keralapsc.gov.in/sites/default/files/2024-05/Asst.%20Prof50.24.pdf",
  "language": "en",
  "pyq_kind": "official",
  "pyq_occurrences": [
    {
      "exam": "STATE_PSC",
      "year": 2024,
      "paper": "Kerala PSC Assistant Professor in Rachana Sharir (NCA-LC/AI) - Ayurveda Medical Education, Question Paper Code 50/2024/OL, Cat. 724/2023, test 07-05-2024, Alphacode A (online exam; official final answer key PDF embeds questions, options and correct answers - no separate paper PDF)",
      "q_no": 61,
      "kind": "official",
      "source_ref": "paper: https://keralapsc.gov.in/sites/default/files/2024-05/Asst.%20Prof50.24.pdf ; final key: https://keralapsc.gov.in/sites/default/files/2024-05/Asst.%20Prof50.24.pdf"
    }
  ],
  "audit_flags": [
    "ocr_artifact",
    "repeated_option"
  ]
}
```

- **Manual sign-off:** `[ ]` Restore option ordinals from official PDF  `[ ]` Mark `disputed` until restored  `[ ]` Hold
