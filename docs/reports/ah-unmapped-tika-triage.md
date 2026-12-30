# Aṣṭāṅga Hṛdaya — Read-Only Triage of 9 Unmapped *Ṭīkā* Candidates

**Date:** 2026-12-30  
**Branch:** `feat/reader-adoption-and-ah-tika-triage` (from `origin/main` @ `d3c3a4e69c6b4abb5dd39757da48b8341b9ae2c5`, `v3.50.16`)  
**Mode:** Strictly read-only audit (`0` edits to `data/commentary/` or `data/samhita/`; `0` `"verified"` items)  
**Source list:** `docs/reports/commentary-unmapped-audit.md` Section 6 (`9` `candidate_manual_review` records: `6` Aruṇadatta + `3` Hemādri)

---

## Summary Table

| # | Record ID | Commentator | File | Root Cause | Recommendation |
| ---: | --- | --- | --- | --- | --- |
| 1 | `COM.ARU.AH.SU.5.18` | Aruṇadatta | `data/commentary/ashtanga-hridaya/arunadatta/sutrasthana/chapter-05.json` | Split half-verse *mūla* chunking (`AH.SU.5.20ab` + `इति तोयवर्गः`) | `map_to_AH.SU.5.20` |
| 2 | `COM.HEM.AH.SU.5.17` | Hemādri | `data/commentary/ashtanga-hridaya/hemadri/sutrasthana/chapter-05.json` | Split half-verse *mūla* chunking (`AH.SU.5.20ab`) | `map_to_AH.SU.5.20` |
| 3 | `COM.ARU.AH.SU.6.55` | Aruṇadatta | `data/commentary/ashtanga-hridaya/arunadatta/sutrasthana/chapter-06.json` | Split half-verse *mūla* chunking (`AH.SU.6.54ab`) | `map_to_AH.SU.6.54` |
| 4 | `COM.HEM.AH.SU.6.54` | Hemādri | `data/commentary/ashtanga-hridaya/hemadri/sutrasthana/chapter-06.json` | Split half-verse *mūla* chunking (`AH.SU.6.54ab`) | `map_to_AH.SU.6.54` |
| 5 | `COM.ARU.AH.SU.7.11` | Aruṇadatta | `data/commentary/ashtanga-hridaya/arunadatta/sutrasthana/chapter-07.json` | Commentary targets `AH.SU.7.13cd–14ab` (`प्राप्यान्नं सविषं त्व् अग्निर्… शिखिकण्ठाभधूमार्चिर्`); preceding block misaligned onto `15–18` | `needs_scholar_review` *(candidate `AH.SU.7.13`–`14`; re-check `SU.7.10` offset)* |
| 6 | `COM.HEM.AH.SU.7.10` | Hemādri | `data/commentary/ashtanga-hridaya/hemadri/sutrasthana/chapter-07.json` | Parallel Hemādri gloss on `AH.SU.7.13cd–14ab` (source typo `शिखिकण्टभ`); same upstream offset | `needs_scholar_review` *(candidate `AH.SU.7.13`–`14`; re-check `SU.7.9` offset)* |
| 7 | `COM.ARU.AH.UT.29.30` | Aruṇadatta | `data/commentary/ashtanga-hridaya/arunadatta/uttarasthana/chapter-29.json` | Exact duplicate text of immediately preceding mapped record `COM.ARU.AH.UT.29.29` | `keep_unmapped_structural` *(upstream duplicate; verify before dedup/removal)* |
| 8 | `COM.ARU.AH.UT.40.135` | Aruṇadatta | `data/commentary/ashtanga-hridaya/arunadatta/uttarasthana/chapter-40.json` | Item `15` (*ceṣṭānimitta*) of numbered *tantrayukti* excursus sandwiched between `AH.UT.40.80` records | `needs_scholar_review` *(candidate `map_to_AH.UT.40.80` after checking excursus anchor)* |
| 9 | `COM.ARU.AH.UT.40.143` | Aruṇadatta | `data/commentary/ashtanga-hridaya/arunadatta/uttarasthana/chapter-40.json` | Item `5` (*viruddha*) of numbered *tantradoṣa* excursus sandwiched between `AH.UT.40.80` records (`6–8` skipped upstream) | `needs_scholar_review` *(candidate `map_to_AH.UT.40.80` after checking Kunte 1939 print)* |

---

## Detailed Record-by-Record Evidence

### 1. `COM.ARU.AH.SU.5.18` (Aruṇadatta — *Sarvāṅgasundarā*)
- **File:** `data/commentary/ashtanga-hridaya/arunadatta/sutrasthana/chapter-05.json`
- **Excerpt:** `प्रावृष्य् आन्तरिक्षं जलं परं वरं-अत्यन्तं पथ्यम्। नदीसम्भवं त्व् अपथ्यम्। इति तोयवर्गः।`
- **Surrounding mapped records:** `COM.ARU.AH.SU.5.17` -> `['AH.SU.5.19']` | `COM.ARU.AH.SU.5.19` -> `['AH.SU.5.20']`
- **Candidate *mūla* target:** `AH.SU.5.20` (`वर्षासु दिव्यनादेये परं तोये वरावरे । स्वादुपाकरसं स्निग्धम् ओजस्यं धातुवर्धनम् ॥`)
- **Root cause:** Split half-verse *mūla* chunking in upstream eTexts separated the *toyavarga* comparison gloss on `AH.SU.5.20ab` (plus closing marker `इति तोयवर्गः।`) from the following gloss on `20cd`.
- **Recommendation:** `map_to_AH.SU.5.20` (pending print-edition approval).

### 2. `COM.HEM.AH.SU.5.17` (Hemādri — *Āyurvedarasāyana*)
- **File:** `data/commentary/ashtanga-hridaya/hemadri/sutrasthana/chapter-05.json`
- **Excerpt:** `उदकानां तारतम्यम् आह-वर्षासु दिव्यनादेय इति। वर्षाशब्दो नादेयेनैर्व सम्बध्यते। उक्तं हि चरकेण (सू. अ. 25।37)- "आन्तरिक्षम् उदकानाम्" इति…` *(2,643 chars)*
- **Surrounding mapped records:** `COM.HEM.AH.SU.5.16` -> `['AH.SU.5.19']` | `COM.HEM.AH.SU.5.18` -> `['AH.SU.5.20']`
- **Candidate *mūla* target:** `AH.SU.5.20` (`वर्षासु दिव्यनादेये परं तोये वरावरे`)
- **Root cause:** Same split half-verse boundary as `COM.ARU.AH.SU.5.18`; explicitly quotes `वर्षासु दिव्यनादेय इति`.
- **Recommendation:** `map_to_AH.SU.5.20` (pending print-edition approval).

### 3. `COM.ARU.AH.SU.6.55` (Aruṇadatta — *Sarvāṅgasundarā*)
- **File:** `data/commentary/ashtanga-hridaya/arunadatta/sutrasthana/chapter-06.json`
- **Excerpt:** `इत्य् अष्टभिः प्रकारैस् तन्त्रकारा मांसम् आहुः।`
- **Surrounding mapped records:** `COM.ARU.AH.SU.6.54` -> `['AH.SU.6.52', 'AH.SU.6.53']` | `COM.ARU.AH.SU.6.56` -> `['AH.SU.6.54']`
- **Candidate *mūla* target:** `AH.SU.6.54` (`राजीचिलिचिमाद्याश् च मांसम् इत्य् आहुर् अष्टधा । योनिष्व् अजावी व्यामिश्रगोचरत्वाद् अनिश्चिते ॥`)
- **Root cause:** Split half-verse *mūla* block on `AH.SU.6.54ab` (`मांसम् इत्य् आहुर् अष्टधा`) between the `52–53` range and `54`.
- **Recommendation:** `map_to_AH.SU.6.54` (pending print-edition approval).

### 4. `COM.HEM.AH.SU.6.54` (Hemādri — *Āyurvedarasāyana*)
- **File:** `data/commentary/ashtanga-hridaya/hemadri/sutrasthana/chapter-06.json`
- **Excerpt:** `उक्तानां वर्गाणां मांसत्वम् आह-मांसम् इत्य् आहुर् इति। इति-उक्तप्रकारेण, अष्टधा-अष्टधा-अष्टप्रकारं, मांसम् आहुः।`
- **Surrounding mapped records:** `COM.HEM.AH.SU.6.53` -> `['AH.SU.6.52', 'AH.SU.6.53']` | `COM.HEM.AH.SU.6.55` -> `['AH.SU.6.54']`
- **Candidate *mūla* target:** `AH.SU.6.54` (`मांसम् इत्य् आहुर् अष्टधा`)
- **Root cause:** Exact parallel split half-verse boundary as `COM.ARU.AH.SU.6.55`. (Retains source reduplication `अष्टधा-अष्टधा-` verbatim.)
- **Recommendation:** `map_to_AH.SU.6.54` (pending print-edition approval).

### 5. `COM.ARU.AH.SU.7.11` (Aruṇadatta — *Sarvāṅgasundarā*)
- **File:** `data/commentary/ashtanga-hridaya/arunadatta/sutrasthana/chapter-07.json`
- **Excerpt:** `सविषम् अन्नं प्राप्याऽग्निः स्फुटत्य् अति-चटचटायते, अतिशयेनेत्य् अर्थः। एकावर्त इति एक एवावर्तो यस्य… शिखिकण्ठाभधूमार्चिः…` *(497 chars)*
- **Surrounding mapped records:** `COM.ARU.AH.SU.7.10` -> `['AH.SU.7.15', 'AH.SU.7.16', 'AH.SU.7.17', 'AH.SU.7.18']` | `COM.ARU.AH.SU.7.12` -> `['AH.SU.7.21']`
- **Candidate *mūla* targets:** `AH.SU.7.13` (`प्राप्यान्नं सविषं त्व् अग्निर् एकावर्तः स्फुटत्य् अति`) and `AH.SU.7.14` (`शिखिकण्ठाभधूमार्चिर् अनर्चिर् वोग्रगन्धवान्`)
- **Root cause:** Genuine **upstream verse-numbering offset** in `astangahrdaya-full.xml`! The preceding block `COM.ARU.AH.SU.7.10` was mapped to `AH.SU.7.15–18`, even though `COM.ARU.AH.SU.7.11` directly glosses `7.13cd–14ab`.
- **Recommendation:** `needs_scholar_review` — do **not** map blindly until `COM.ARU.AH.SU.7.10` through `COM.ARU.AH.SU.7.12` are audited together against the Kunte 1939 print edition.

### 6. `COM.HEM.AH.SU.7.10` (Hemādri — *Āyurvedarasāyana*)
- **File:** `data/commentary/ashtanga-hridaya/hemadri/sutrasthana/chapter-07.json`
- **Excerpt:** `अथाग्निक्षेपादिना सविषान्नलक्षणम्। तत्राग्निप्रक्षेपेणाह-प्राप्यान्नम् इति। एकावर्तः… स्फुटत्य् अति… शिखिकण्टभधूमार्चिः… अनर्चिर् वा अनुत्पन्नज्वालो वा।` *(220 chars)*
- **Surrounding mapped records:** `COM.HEM.AH.SU.7.9` -> `['AH.SU.7.15', 'AH.SU.7.16', 'AH.SU.7.17', 'AH.SU.7.18']` | `COM.HEM.AH.SU.7.11` -> `['AH.SU.7.21']`
- **Candidate *mūla* targets:** `AH.SU.7.13` and `AH.SU.7.14` (same exact *pratīka* citations as #5; source typo `शिखिकण्टभ` for `शिखिकण्ठाभ` retained verbatim)
- **Root cause:** Identical upstream verse-numbering offset as `COM.ARU.AH.SU.7.11`.
- **Recommendation:** `needs_scholar_review` — audit jointly with `COM.HEM.AH.SU.7.9` and `COM.ARU.AH.SU.7.10–11` before any shard edit.

### 7. `COM.ARU.AH.UT.29.30` (Aruṇadatta — *Sarvāṅgasundarā*)
- **File:** `data/commentary/ashtanga-hridaya/arunadatta/uttarasthana/chapter-29.json`
- **Excerpt:** `सं-कफात् घनपिच्छिलस्रावा कण्डूमती कठिना निशि चाभ्यधिक्लेदा स्यात्।` *(66 chars)*
- **Surrounding mapped records:** `COM.ARU.AH.UT.29.29` -> `['AH.UT.29.30', 'AH.UT.29.31ef']` | `COM.ARU.AH.UT.29.31` -> `['AH.UT.29.31ef']`
- **Candidate *mūla* target:** None (exact duplicate of `COM.ARU.AH.UT.29.29`, which already has identical `text_devanagari` and maps to `AH.UT.29.30`, `AH.UT.29.31ef`)
- **Root cause:** Upstream duplication in `astangahrdaya-full.xml` emitted the same *kaphaja nāḍīvraṇa* gloss twice in sequence.
- **Recommendation:** `keep_unmapped_structural` — do not duplicate onto `AH.UT.29.30`; leave unmapped (or deduplicate in an explicitly approved commentary-cleanup PR).

### 8. `COM.ARU.AH.UT.40.135` (Aruṇadatta — *Sarvāṅgasundarā*)
- **File:** `data/commentary/ashtanga-hridaya/arunadatta/uttarasthana/chapter-40.json`
- **Excerpt:** `15 चेष्टानिमित्तं नाम,-यस्मिन् नाममात्रं कस्यचित् क्रियया भवति भावस्य। नात्र प्रस्पन्दक्रियेष्टा। यथा-"दीपवद् अस्य ज्ञानं ज्वलति।"…` *(424 chars)*
- **Surrounding mapped records:** `COM.ARU.AH.UT.40.134` -> `['AH.UT.40.80']` (`14 गुणनिमित्तं`) | `COM.ARU.AH.UT.40.136` -> `['AH.UT.40.80']` (`16 मूलसंज्ञा`)
- **Candidate *mūla* target:** `AH.UT.40.80` (same anchor as surrounding *tantrayukti* excursus blocks)
- **Root cause:** Unnumbered prose sub-block in Aruṇadatta's closing *tantrayukti* treatise excursus (item `15` between `14` and `16`) dropped its preceding `mula` anchor during TEI conversion.
- **Recommendation:** `needs_scholar_review` (likely `map_to_AH.UT.40.80` if the entire *tantrayukti* excursus stays anchored to `AH.UT.40.80`, pending print verification against Kunte 1939).

### 9. `COM.ARU.AH.UT.40.143` (Aruṇadatta — *Sarvāṅgasundarā*)
- **File:** `data/commentary/ashtanga-hridaya/arunadatta/uttarasthana/chapter-40.json`
- **Excerpt:** `5 विरुद्धं नाम,-यद् दृष्टान्तसिद्धान्तसमयैर् विरुद्धम्। यथा कश्चिद् वदेन् नित्यः पुरुषो ऽकृतकत्वाद् इति हेतुः, घट इति दृष्टान्तविरुद्धम्।…` *(907 chars)*
- **Surrounding mapped records:** `COM.ARU.AH.UT.40.142` -> `['AH.UT.40.80']` (`4 असुखारोहि पदं`) | `COM.ARU.AH.UT.40.144` -> `['AH.UT.40.80']` (`9 भिन्नक्रमं`)
- **Candidate *mūla* target:** `AH.UT.40.80` (same anchor as surrounding *tantradoṣa* excursus blocks)
- **Root cause:** Unnumbered prose sub-block in Aruṇadatta's closing *tantradoṣa* list (item `5`). Note also that the upstream TEI jumps from `5` to `9` (items `6–8` absent or merged).
- **Recommendation:** `needs_scholar_review` (likely `map_to_AH.UT.40.80` after checking whether items `6–8` are missing in `astangahrdaya-full.xml` vs. Kunte 1939 print).

---

## Non-Mutation Confirmation
- `0` edits to `data/commentary/`, `data/samhita/`, or `data/manifest.json` from this triage.
- `0` `"verified"` items promoted.
