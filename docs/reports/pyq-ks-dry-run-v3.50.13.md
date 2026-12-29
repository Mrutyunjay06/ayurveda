# Hardened Linker `KS.*` Dry-Run Delta Report (`v3.50.13`, Read-Only)

- **Mode:** Read-only (`python3 scripts/link-pyq-verses.py --dry-run` after Commit 1 safety hardening; **`0` changes applied** to `shloka_refs`, `shloka_links`, `data/qbank/`, or `scripts/pyq-verse-link-overrides.json`)
- **Hardening verified:**
  - `retired`, `disputed`, and blocked `audit_flags` (`key_conflict`, `false_positive_ref`, `image_missing`, `ocr_artifact`, `repeated_option`) excluded from auto-linking and active denominators.
  - `deny` gated by `(qid, ref)` (legacy bare `qid` entries kept backward-compatible) across **all** auto methods (`explicit_ref`, `quoted_text`, `curated_rule`, `unique_cooccurrence`, `lexical_distinctive`).
  - `correct_index` bounds-checked via `safe_correct_option()` with `--ignore-correct-option` prompt-only mode.
  - `named_granthas()` prevents `astanga sangraha` from dual-matching `ashtanga-hridaya`.
  - Anchored positional parsing preserves strict `KS.*` vs `AH.KS.*` separation.

## 1. Dry-Run Summary (Hardened vs. Current Disk)

```text
active_eligible=12430 active_linked=1246 (10.0%) | raw_total=13579 raw_linked=1255 (9.2%) | excluded={'flag:false_positive_ref': 14, 'flag:key_conflict': 2, 'flag:ocr_artifact': 3, 'flag:repeated_option': 3, 'status:disputed': 129, 'status:retired': 998}
per exam active linked/eligible: {'aiapget': '213/903', 'bhu-ret': '153/1945', 'state-psc': '802/9228', 'ugc-net': '36/198', 'upsc': '42/156'}
methods: {'lexical_distinctive': 480, 'quoted_text': 113, 'unique_cooccurrence': 373, 'curated_override': 192, 'curated_rule': 82, 'manual_existing': 25}
top chapters: [('CS.SU.4', 28), ('CS.VI.8', 24), ('CS.SU.1', 20), ('CS.VI.5', 16), ('CS.CI.1', 16), ('CS.SU.26', 15), ('CS.SU.25', 13), ('SS.SU.15', 13), ('SS.SA.6', 12), ('SS.SU.13', 11), ('SH.MA.2', 11), ('CS.SU.11', 10), ('AH.SU.19', 10), ('AH.SU.2', 10), ('SS.SA.9', 10)]
```

| Metric | Current Disk (`8c8656a`) | Hardened `--dry-run` | Delta |
| :--- | ---: | ---: | ---: |
| Raw questions scanned | `13,579` | `13,579` | `0` |
| Active eligible denominator | `12,430` | `12,430` | `0` |
| Linked questions (raw) | `1274` | `1255` | `-19` |
| Added / Removed / Changed | — | **`101` added · `120` removed · `17` changed** | — |
| `KS.*` candidate hits | `0` | **`55`** (`51` added, `4` changed) | `+55` |
| `AH.KS.*` preserved | `6` | **`6`** (identical IDs & refs: `True`) | `0` |
| Excluded items still carrying links (manual/override only) | `65` | **`9`** (`0` auto-generated) | `-56` |

## 2. Preserved `AH.KS.*` Links (Zero Collisions with `KS.*`)

| Question ID | Exam | Current Ref | Hardened Dry-Run Ref | Method |
| :--- | :--- | :--- | :--- | :--- |
| `Q.AIAPGET.2017.219` | `aiapget` | `AH.KS.4.71` | `AH.KS.4.71` | `lexical_distinctive` |
| `Q.KERALAPSC.AP.PANCHAKARMA.2022.63` | `state-psc` | `AH.KS.2.1` | `AH.KS.2.1` | `curated_override` |
| `Q.KERALAPSC.MO.PANCHAKARMA.2024.19` | `state-psc` | `AH.KS.2.42` | `AH.KS.2.42` | `lexical_distinctive` |
| `Q.KERALAPSC.MO.PANCHAKARMA.2024.46` | `state-psc` | `AH.KS.3.30` | `AH.KS.3.30` | `lexical_distinctive` |
| `Q.KERALAPSC.PHARMACIST.2015.86` | `state-psc` | `AH.KS.6.8` | `AH.KS.6.8` | `lexical_distinctive` |
| `Q.OPSC.AMO.2019.P2.68` | `state-psc` | `AH.KS.6.28` | `AH.KS.6.28` | `lexical_distinctive` |

## 3. Excluded Items Retaining Pre-Existing Manual / Override Links Only (`0` Auto-Links)

| Question ID | `status` | `audit_flags` | Preserved Ref(s) | Method |
| :--- | :--- | :--- | :--- | :--- |
| `Q.AIAPGET.2019.44925616624` | `disputed` | `-` | `BP.NI.2.74` | `curated_override` |
| `Q.AIAPGET.2019.44925616626` | `disputed` | `-` | `SS.UT.6.17` | `curated_override` |
| `Q.AIAPGET.2019.44925616644` | `disputed` | `-` | `AH.SU.3.46` | `curated_override` |
| `Q.AIAPGET.2019.44925616658` | `disputed` | `-` | `AH.SU.25.19` | `curated_override` |
| `Q.AIAPGET.2019.44925616661` | `disputed` | `-` | `AS.SU.20.3` | `curated_override` |
| `Q.AIAPGET.2024.133327277` | `disputed` | `-` | `CS.CI.15.70` | `curated_override` |
| `Q.KERALAPSC.AP.SHALAKYA.2022.3` | `retired` | `-` | `SS.UT.3.12` | `curated_override` |
| `Q.KERALAPSC.MO.VISHA.2024.70` | `retired` | `-` | `AS.UT.50.171` | `curated_override` |
| `Q.OPSC.AMO.2017.P1.85` | `disputed` | `-` | `AH.SU.26.24` | `curated_override` |

## 4. All `55` Hardened `KS.*` Dry-Run Hits (Human Review Required Before Promoting)

| Question ID | Exam | Year | Status | `KS.*` Ref | Method | Delta | Prompt (excerpt) |
| :--- | :--- | :---: | :---: | :--- | :--- | :---: | :--- |
| `Q.AIAPGET.2017.244` | `aiapget` | 2017 | `draft` | `KS.SI.4.2-1` | `unique_cooccurrence` | `added` | Which among the following recipe is specifically indicated in Pleehavriddhi Chikitsa of childr… |
| `Q.AIAPGET.2018.49` | `aiapget` | 2018 | `draft` | `KS.KH.15.16` | `unique_cooccurrence` | `added` | Which of the following drug is indicated for Virechana Karma in Vata Asrig ( |
| `Q.AIAPGET.2020.186` | `aiapget` | 2020 | `draft` | `KS.CI.9.0-2` | `lexical_distinctive` | `added` | Given below are two statements:‐ Statement I: As per Kashyapa Samhita, 04 types of Charmadala … |
| `Q.AIAPGET.2021.791` | `aiapget` | 2021 | `draft` | `KS.KA.1.0-47` | `lexical_distinctive` | `added` | According to Kashyapa, which among the following Dhupa is recommended for Kaphaja Roga and dur… |
| `Q.AIAPGET.2022.91` | `aiapget` | 2022 | `draft` | `KS.SI.3.2-16` | `lexical_distinctive` | `changed` | Consider the following : A. Klama vyapad is caused when Mridu sheeta and Alpa Basti is given t… |
| `Q.AIAPGET.2023.479548548` | `aiapget` | 2023 | `draft` | `KS.SU.18.0-36` | `quoted_text` | `added` | According to Kashyapa, “Pangumookashrutijada Yujyante Chashu Karmabhih” This is mentioned for … |
| `Q.AIAPGET.2025.4055` | `aiapget` | 2025 | `draft` | `KS.KA.2.97` | `quoted_text` | `added` | "क्लीबबन्ध्यातिवृद्धानामपि वीर्यप्रजाप्रदम्" is said in the context of which of the following … |
| `Q.AIAPGET.2025.4064` | `aiapget` | 2025 | `draft` | `KS.KA.1.0-17` | `lexical_distinctive` | `added` | Which of the following are the ingredients of 'Chaturangika dhoopa' described in Kashyapa Samh… |
| `Q.APPSC.LECTURERRACHANA.2023.137` | `state-psc` | 2023 | `draft` | `KS.KA.4.40` | `unique_cooccurrence` | `added` | Indriyas are: |
| `Q.APPSC.LECTURERSAMHITA.2023.28` | `state-psc` | 2023 | `draft` | `KS.KA.6.80` | `lexical_distinctive` | `added` | Identify the correct order of Kashyapa sampradaya: |
| `Q.APPSC.MOAYURVEDA.2023.2` | `state-psc` | 2023 | `draft` | `KS.SA.1.0-2` | `unique_cooccurrence` | `added` | The word 'Khadini’ (खादीिन) refers to ________. |
| `Q.BHU.RET.2020.KAUMARBHRITYABALROGA.71` | `bhu-ret` | 2020 | `draft` | `KS.KH.15.3` | `lexical_distinctive` | `added` | According to Acharya Kashyap, which of the following Dosha is found dominant in Charmadal? |
| `Q.BHU.RET.2020.PANCHAKARMA.92` | `bhu-ret` | 2020 | `draft` | `KS.SI.4.2-1` | `unique_cooccurrence` | `added` | Which disease is contraindicated for Nasyakarma? |
| `Q.BHU.RET.2020.SAMHITASANSKRIT.58` | `bhu-ret` | 2020 | `draft` | `KS.SU.20.7-1` | `unique_cooccurrence` | `added` | Which Vibhakti (ffa) and Vachan (T=) has been used in the term Greeshme |
| `Q.BHU.RET.2021.DRAVYAGUNA.74` | `bhu-ret` | 2021 | `draft` | `KS.KH.15.16` | `unique_cooccurrence` | `added` | Aragvadha belongs to: |
| `Q.BHU.RET.2021.KAUMARBHRITYABALROGA.41` | `bhu-ret` | 2021 | `draft` | `KS.KA.6.62` | `unique_cooccurrence` | `added` | Which of the following Samhita has the detail description of Jataharini? |
| `Q.BHU.RET.2021.KAUMARBHRITYABALROGA.48` | `bhu-ret` | 2021 | `draft` | `KS.SU.18.0-3` | `quoted_text` | `added` | "Shukham Duhkham hi Balanam -" are - |
| `Q.BHU.RET.2021.KAUMARBHRITYABALROGA.49` | `bhu-ret` | 2021 | `draft` | `KS.KA.6.51` | `unique_cooccurrence` | `added` | Which of the following Jataharini is incurable? |
| `Q.BHU.RET.2021.KAUMARBHRITYABALROGA.99` | `bhu-ret` | 2021 | `draft` | `KS.KH.15.3` | `lexical_distinctive` | `added` | According to Acharya Kashyapa, which of the following Dosha found dominantly in Charmadala? |
| `Q.BHU.RET.2021.PRASUTITANTRA.65` | `bhu-ret` | 2021 | `draft` | `KS.KA.2.20` | `quoted_text` | `added` | 'Na roopam bhrishyate chasam na praja na balayushi': |
| `Q.HPSC.AMO.2024.92` | `state-psc` | 2024 | `draft` | `KS.SA.5.10-15` | `unique_cooccurrence` | `added` | Which one of the following Ghrita is indicated by Kashyap in the treatment of Visham Jwar of S… |
| `Q.KERALAPSC.2021.89` | `state-psc` | 2021 | `draft` | `KS.SI.3.2-2` | `unique_cooccurrence` | `added` | The dose of drug in general advised by kasyapa in new born |
| `Q.KERALAPSC.AP.KAUMARABHRITYA.2022.11` | `state-psc` | 2022 | `draft` | `KS.KH.15.3` | `unique_cooccurrence` | `added` | Which of the following age classiﬁcation is not accepted by Acharya Kashyapa? |
| `Q.KERALAPSC.AP.KAUMARABHRITYA.2022.12` | `state-psc` | 2022 | `draft` | `KS.CI.17.17-8` | `unique_cooccurrence` | `added` | 'Thena pranam cha labhathe yaati rogaischa muchyate' which disease is mentioned here? |
| `Q.KERALAPSC.AP.KAUMARABHRITYA.2022.56` | `state-psc` | 2022 | `draft` | `KS.KA.6.53` | `unique_cooccurrence` | `added` | Which of the following Jatahaarini is asadhya? |
| `Q.KERALAPSC.AP.PRASUTI.2023.13` | `state-psc` | 2023 | `draft` | `KS.KH.4.24` | `unique_cooccurrence` | `added` | During Pregnancy, according to Kashyapa, which Meat soup is considered best? |
| `Q.KERALAPSC.AP.PRASUTI.2023.97` | `state-psc` | 2023 | `draft` | `KS.VI.2.9-1` | `unique_cooccurrence` | `added` | According to Kashyapa, which of the following prevents laxity of Breasts? |
| `Q.KERALAPSC.AP.SHALYA.2023.DA.40` | `state-psc` | 2023 | `draft` | `KS.CI.11.21-1` | `unique_cooccurrence` | `changed` | "Navam kapaalika choornam vaidalam sarjanama cha Kaseesam madukam chaiwa ksowdrayuktham pralep… |
| `Q.KERALAPSC.ASST.INSURANCE.MO.2016.74` | `state-psc` | 2016 | `draft` | `KS.KA.6.80` | `unique_cooccurrence` | `added` | Aswagandharishtam is indicated in the following except |
| `Q.KERALAPSC.LECTURER.VARIOUS.NCA.2016.88` | `state-psc` | 2016 | `draft` | `KS.SU.20.7-1` | `lexical_distinctive` | `added` | According to Kashyapa "sarvaguna sampanna" danta forms in __________ month. |
| `Q.KERALAPSC.LECTURER.VARIOUS.NCA.2016.99` | `state-psc` | 2016 | `draft` | `KS.KA.2.17` | `quoted_text` | `added` | Which of the following is "... soukumaryakaram keshyam vayasa sthapanam param"? |
| `Q.KERALAPSC.MO.NETRA.2025.73` | `state-psc` | 2025 | `draft` | `KS.SI.4.2-1` | `lexical_distinctive` | `added` | How many days and how many times a day, Dhupana karma is indicated for the room of a patient w… |
| `Q.MPPSC.SPECIALIST.2024.89` | `state-psc` | 2024 | `draft` | `KS.CI.11.21-7` | `quoted_text` | `added` | काश्यप संहितानुसार, रिक्त स्थान की पूर्ति करें : अरुंषिकासु सततं _____ हितम्। |
| `Q.MPSC.PROFASSTPROF.2025.47` | `state-psc` | 2025 | `draft` | `KS.SI.3.2-2` | `lexical_distinctive` | `added` | According to Kashyap Samhita, in case of Virechana which of the following option is correct? |
| `Q.OPSC.AMO.2023.P2.32` | `state-psc` | 2023 | `draft` | `KS.SU.28.6` | `unique_cooccurrence` | `added` | Prajaagaram is treatment of |
| `Q.RPSC.LECT.KAUMARBHRITYA.2025.121` | `state-psc` | 2025 | `draft` | `KS.SI.8.4-7` | `quoted_text` | `added` | According to Bhaisajya Ratnawali- ' बालानां सर्वरोगघ्‍नो बल पुष्‍ट्याग्‍न‍िवर्धन: ' These bene… |
| `Q.RPSC.LECT.KAUMARBHRITYA.2025.125` | `state-psc` | 2025 | `draft` | `KS.KH.15.3` | `unique_cooccurrence` | `added` | Acharya Kashyapa has instructed that the treatment of a 'Ati Swinna' child should be similar t… |
| `Q.RPSC.LECT.KAUMARBHRITYA.2025.52` | `state-psc` | 2025 | `draft` | `KS.SU.28.6` | `lexical_distinctive` | `added` | According to Lakshana adhyaya of Kashyap Samhita Which of the following character of Nakha (Na… |
| `Q.RPSC.LECT.KAUMARBHRITYA.2025.94` | `state-psc` | 2025 | `draft` | `KS.KH.4.24` | `unique_cooccurrence` | `added` | What is the taste of milk vitiated by Putana Graha according to Kashyapa? |
| `Q.RPSC.LECT.KAYACHIKITSA.2021.129` | `state-psc` | 2021 | `draft` | `KS.SI.4.2-1` | `lexical_distinctive` | `added` | Sneha yukta virechana is the treatment of which Aavarana? |
| `Q.RPSC.LECT.PANCHAKARMA.2025.138` | `state-psc` | 2025 | `draft` | `KS.SU.27.66` | `lexical_distinctive` | `added` | Consider the following statement about kustha after management with Shodhana and Raktamokshana… |
| `Q.RPSC.LECT.PANCHAKARMA.2025.60` | `state-psc` | 2025 | `draft` | `KS.SU.22.19` | `unique_cooccurrence` | `changed` | Hrasva Sneha Matra should be digested in – |
| `Q.RPSC.LECT.PRASUTI.2021.33` | `state-psc` | 2021 | `draft` | `KS.CI.10.0-28` | `unique_cooccurrence` | `added` | 33,0 ese Vipulam Srotah Kundala Samstitam, Jarayuna Pariveetam................" is the descrip… |
| `Q.RPSC.LECT.PRASUTI.2021.45` | `state-psc` | 2021 | `draft` | `KS.SI.7.3-7` | `lexical_distinctive` | `added` | According to Acharya Kashyapa, the. Alpapushpa, Nashtapushpa and Nashtabeeja are indicated to … |
| `Q.RPSC.LECT.PRASUTI.2021.89` | `state-psc` | 2021 | `draft` | `KS.KA.6.80` | `lexical_distinctive` | `added` | In Garbhini atisara, which of the following drug is indicated by Acharya Kashyapa? |
| `Q.RPSC.LECT.PRASUTI.2021.90` | `state-psc` | 2021 | `draft` | `KS.KA.6.40` | `lexical_distinctive` | `changed` | Which of the following Jataharini causes "Na Spandate Garbha"'? |
| `Q.RPSC.LECT.PRASUTI.2025.47` | `state-psc` | 2025 | `draft` | `KS.KH.9.17` | `lexical_distinctive` | `added` | 'Pushpabhutam hi tadevan masi masi pravartate' which Acharya has described this? |
| `Q.RPSC.LECT.PRASUTI.2025.97` | `state-psc` | 2025 | `draft` | `KS.SI.4.2-1` | `unique_cooccurrence` | `added` | In vilambita Prasava, out of the following which drug is given for oral medication? |
| `Q.RPSC.LECT.RACHNA.2021.132` | `state-psc` | 2021 | `draft` | `KS.SA.3.4` | `unique_cooccurrence` | `added` | Which type of Bhava are Virya, Aarogya I present in Garbha? |
| `Q.RPSC.LECT.SAMHITA.2025.64` | `state-psc` | 2025 | `draft` | `KS.SA.1.0-2` | `lexical_distinctive` | `added` | According Aacharya Chakrapani which Guna has been indicated by “गुणा:” in sutra - “गुणा: शरीरे… |
| `Q.RPSC.LECT.SWASTHAVRITTA.2025.54` | `state-psc` | 2025 | `draft` | `KS.KH.6.71` | `lexical_distinctive` | `added` | According to Yogaratnakar, in the question given below, a statement is followed by two courses… |
| `Q.UGCNET.AB.2025DEC.41` | `ugc-net` | 2025 | `draft` | `KS.SA.1.0-2` | `lexical_distinctive` | `added` | According to Ayurveda, the sequence of the creation of cosmos is: A. Buddhi B. Avyakta C. Aham… |
| `Q.UGCNET.AB.2025DEC.79` | `ugc-net` | 2025 | `draft` | `KS.SA.1.0-1` | `lexical_distinctive` | `added` | Match List - I with List - II. List - I Dhatu Kshyaya A. Rasa Kshaya B. Rakta Kshaya C. Meda K… |
| `Q.UPSC.2024.23` | `upsc` | 2024 | `draft` | `KS.SU.25.34` | `quoted_text` | `added` | According to Ācārya Kaśyapa, “Nābhyāṃ Samantataḥ Śothaḥ Śvetākṣinakhavakratā” are the clinical… |
| `Q.UPSC.2024.24` | `upsc` | 2024 | `draft` | `KS.KH.3.78` | `unique_cooccurrence` | `added` | According to Ācārya Kaśyapa, the dose of Sarpi for the “Jātamātra” is |
