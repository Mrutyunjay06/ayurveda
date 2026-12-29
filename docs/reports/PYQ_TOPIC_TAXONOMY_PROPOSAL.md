# PYQ Topic Taxonomy & Classification Proposal (`v3.50.13`)

- **Mode:** Design proposal only — **`0` shards tagged**; `topic` and `difficulty` remain optional and `0 / 13,579` populated in `data/schema/qbank.schema.json`.
- **Related hygiene finding (flagged, not edited in this PR):** `README.md:74` still says `run-tests.mjs` has **`(59 checks)`**, whereas the actual passing suite currently runs **`73 passed`** (drift of `14` tests). Keep `README.md` untouched in this analysis-only PR and update it in the next docs/taxonomy PR.

---

## 1. The 5-Category Question Classification Model

Do **not** force every PYQ to carry a `shloka_refs` entry. Classify each question into one of five conceptual categories so `chapter_ref`, `source_ref`, and `shloka_refs` each carry a single unambiguous meaning:

| Category | Example | `grantha` / `chapter_ref` | `shloka_refs` | `source_ref` |
| :--- | :--- | :--- | :--- | :--- |
| **1. Direct *Mūla* Verse** | Quoted *śloka*, explicit `CS.SU.4.8`, single-verse fact | Canonical (`charaka`, `CS.SU.4`) | **Required** (exact verse ID(s)) | Official paper + key URL |
| **2. Chapter / Concept Span** | Fact spanning an entire *adhyāya*, enumeration, or commentary passage | Canonical (`charaka`, `CS.VI.8`) | Optional (empty `[]` if multi-verse/tīkā-only) | Official paper + key URL (plus commentary note if applicable) |
| **3. Classical Non-Bundled Text** | Fact from *Bhaiṣajya Ratnāvalī*, *API*, *AFI*, *Rasatarangiṇī*, *Yoga Ratnākara* | `null` (until bundled) | `[]` | Paper/key URL + cited external text edition in `tika_note` / future note |
| **4. Modern Medicine / PSM / Research** | Biostatistics (`p-value`), CSF albumin, epidemiology, anatomy | `"modern"` | `[]` (never link to classical *mūla*!) | Official paper + key URL |
| **5. General Knowledge / History / Non-Medical** | Rajasthan GK (*Kheecha/Gudrab*), image-only reasoning, exam notices | `null` | `[]` | Official paper + key URL |

**Field-separation contract:**
- **`shloka_refs[]`**: Exact canonical *mūla* verse IDs (`CS.SU.4.8`, `KS.KH.1.1`, `AH.KS.2.1`) backing a fact **directly**.
- **`chapter_ref`** *(optional in `qbank.schema.json`)*: Canonical 3-part chapter locus (`CS.SU.4`) when the fact is chapter-level or matches `grantha`/`sthana`/`adhyaya`. Prefer deriving `chapter_ref` structurally in UI code when `grantha`/`sthana`/`adhyaya` are present to avoid dual-source drift.
- **`source_ref`**: Exam paper & official answer-key provenance URL/citation (never conflate with classical textual locus).

---

## 2. Controlled `topic` Taxonomy Proposal (Lowercase `kebab-case`)

Current `subject` values (`21` tags across `139` shards) mix canonical NCISM/CCIM departments with overlapping aliases (`swasthavritta` vs `swasthavritta-clinical`, `roga-nidana` vs `vikriti-vigyan`, `samhita-siddhanta` vs `siddhanta-darshan` vs `brihat-trayi-core`). Rather than rewriting `subject` abruptly, start populating the optional **`topic`** field with a controlled vocabulary grouped by subject family:

| Subject Family | Proposed `topic` Slugs (Controlled Vocabulary) |
| :--- | :--- |
| **`samhita-siddhanta` / `siddhanta-darshan`** | `history-of-ayurveda`, `darshana-pramana`, `maulika-siddhanta`, `padartha-vijnana`, `tridosha-siddhanta`, `prakriti`, `dosha-gati-avastha`, `srotas`, `agni-ama`, `samhita-structure`, `tantrayukti` |
| **`kriya-sharira`** | `dosha-kriya`, `dhatu-kriya`, `mala-kriya`, `ojas-bala`, `manas-indriya`, `modern-physiology` |
| **`rachana-sharira`** | `garbha-sharira`, `asthi-sandhi`, `marma`, `sira-dhamani-srotas`, `peshi-kala`, `koshtha-angas`, `modern-anatomy` |
| **`dravyaguna`** | `rasa-guna-virya-vipaka`, `prabhava-karma`, `agrya-sangraha`, `mahakashaya-gana`, `nighantu-synonyms`, `medicinal-plants`, `abhava-pratinidhi`, `pharmacognosy` |
| **`rasashastra-bhaishajya`** | `parada-samskara`, `maharasa-uparasa-sadharana`, `dhatu-ratna-visha`, `yantra-musha-puta`, `bhasma-pariksha`, `panchavidha-kashaya`, `kalpana-snehapaka-asava`, `posology-mana`, `rasashala-gmp` |
| **`roga-nidana` / `vikriti-vigyan`** | `nidana-panchaka`, `shatkriyakala`, `jvara-nidana`, `prameha-nidana`, `pandu-kamala`, `kushtha-nidana`, `vatavyadhi-nidana`, `grahani-atisara`, `shvasa-kasa-rajayakshma`, `modern-pathology-micro` |
| **`kayachikitsa`** | `jvara-chikitsa`, `raktapitta-pandu`, `prameha-sthaulya`, `kushtha-visarpa`, `unmada-apasmara`, `gulma-udara-arsha`, `hridroga-shvasa`, `rasayana-vajikarana`, `modern-medicine` |
| **`panchakarma`** | `snehana`, `svedana`, `vamana`, `virechana`, `basti`, `nasya`, `raktamokshana`, `samsarjana-krama`, `vyapad-chikitsa` |
| **`shalya-tantra`** | `yantra-shastra`, `ksharakarma-agnikarma`, `jalauka-raktamokshana`, `vrana-vidradhi`, `bhagandara-arsha`, `ashmari-vriddhi`, `bhagna-sandhi`, `modern-surgery` |
| **`shalakya-tantra`** | `netra-roga`, `karna-roga`, `nasa-roga`, `mukha-danta-roga`, `shiras-roga`, `modern-ent-ophth` |
| **`prasuti-tantra`** | `stri-sharira-artava`, `garbhini-paricharya`, `prasava-sutika`, `yonivyapad`, `vandhyatva-pradara`, `modern-obgyn` |
| **`kaumarabhritya`** | `navajata-samskara`, `stanya-poshana`, `bala-roga`, `graha-roga`, `immunization-pediatrics` |
| **`agada-tantra`** | `sthvara-jangama-visha`, `dushivisha-garavisha`, `visha-chikitsa`, `vyavahara-ayurveda`, `forensic-toxicology` |
| **`swasthavritta` (+ `-clinical`)** | `dinacharya-ritucharya`, `vegadharana`, `ahara-vidhi-pathya`, `sadvritta-yoga`, `naturopathy`, `janapadodhvamsa` |
| **`modern-psm-research` / `research-methodology`** | `epidemiology`, `biostatistics`, `study-design`, `ethics-regulatory`, `national-health-programs`, `general-knowledge` |
| **`sangyaharan`** | `anaesthesia-principles`, `pain-management`, `airway-critical-care` |

---

## 3. Rollout Guardrails (Before Any Bulk Tagging)

1. **Schema first (already shipped in PR #117):** `topic` is optional (`type: ["string", "null"]`, `minLength: 1`) with `additionalProperties: false`. Wait to enforce an `enum` until the pilot tagging pass confirms coverage across `AIAPGET` + `UPSC MO`.
2. **Pilot tagging batch:** Manually or human-review tag `AIAPGET 2021` (`120` Qs) + `UPSC MO 2024` (`150` Qs) first, including explicit `grantha: "modern"` on biostatistics/PSM/modern-only rows so `report-pyq-candidates.py` skips them cleanly.
3. **Never infer `topic` from unverified `shloka_refs`** (especially `DN.VA.1.175` / `CS.SU.5.42`).
4. **Fix `README.md:74` test count** (`59` -> `73`) in the next approved docs/hygiene PR.
