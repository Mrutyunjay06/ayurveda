# Licensing & Provenance (`Ayurveda`)

> **Non-legal notice:** This document is a factual inventory of code, font,
> corpus, and starter Q-Bank license declarations in this repository. It is
> not legal advice. Resolve flagged provenance items with qualified review
> before public commercial redistribution.

**Project contact & takedown inquiries:** `contact.projectayurveda@gmail.com`
(backup: [GitHub Issues](https://github.com/Mrutyunjay06/ayurveda/issues)).

This repository uses **split licensing** so application code is never
conflated with bundled fonts, classical Sanskrit *mūla* transcriptions,
AI-generated draft translations, or starter Question Bank items.

## 1. Summary Matrix

| Path / Asset | License / Status | Notes |
|---|---|---|
| `index.html`, `offline.html`, `sw.js`, `manifest.webmanifest`, `assets/js/`, `assets/css/`, `assets/icons/`, `scripts/`, `tests/`, `.github/` | **MIT** | Covered by root [`LICENSE`](../LICENSE). |
| `assets/js/vendor/sanscript.js` | **MIT** | Vendored `@indic-transliteration/sanscript@1.3.10` (pure JS, zero WASM/network) for offline Devanagari/IAST/ASCII search. License: [`assets/js/vendor/sanscript.LICENSE`](../assets/js/vendor/sanscript.LICENSE). |
| `assets/js/vendor/ts-fsrs.js` | **MIT** | Vendored `ts-fsrs@5.2.3` (`FSRS-6.0`, pure JS, zero WASM/binding) for local spaced repetition scheduling. License: [`assets/js/vendor/ts-fsrs.LICENSE`](../assets/js/vendor/ts-fsrs.LICENSE). |
| `assets/js/vendor/minisearch.js` | **MIT** | Vendored `minisearch@7.3.0` (pure JS, zero WASM) for per-text offline full-corpus search. License: [`assets/js/vendor/minisearch.LICENSE`](../assets/js/vendor/minisearch.LICENSE). |
| `assets/data/sanskrit-glossary.json` | **PD (MW 1899) + CC BY-SA 4.0 (Cologne `csl-orig`) + MIT (Vidyut 0.4.0)** | Corpus-filtered sidecar built by `scripts/build-sanskrit-glossary.py` from Cologne `csl-orig` `v02/mw/mw.txt` (**CC BY-SA 4.0**; no GPL `csl-json` scripts copied). **Draft** (0 verified). |
| `assets/data/dravya-catalog.json` | **CC BY 4.0** | 500-herb draft catalog combining `sciencewithsaucee-sudo/herb-database` v2.0 with structured herb data from `Jairaj1234-dancer/nighantu` (Zenodo DOI [`10.5281/zenodo.22805684`](https://doi.org/10.5281/zenodo.22805684)). AFI crosswalk additions are normalized against the existing catalog; 19 ambiguous names are flagged and excluded from automatic matching. Raw `prabhav` values continue to display as draft **Prabhāva**. **Draft** (0 verified). |
| `assets/data/afi-formulations.json` | **CC BY 4.0** | 109 compact AFI formulation records from `Jairaj1234-dancer/nighantu` (https://github.com/Jairaj1234-dancer/nighantu), Zenodo DOI [`10.5281/zenodo.22805684`](https://doi.org/10.5281/zenodo.22805684). Contains ingredient names, quantities, AFI identifiers, and classical-source citations; loaded on demand and not precached. |
| `assets/data/bhashabench/` | **CC BY 4.0** | Practice-only English/Hindi drill shards from `bharatgenai/BhashaBench-Ayur` (`https://huggingface.co/datasets/bharatgenai/BhashaBench-Ayur`); isolated from `data/qbank/`, PYQ manifests, and verse-link overrides; only `manifest.json` is precached. **Draft** (0 verified). |
| `assets/data/search/` | **Same as source *mūla* shards** | Per-text serialized MiniSearch indices derived read-only from `data/samhita/` (loaded on demand offline). **Draft** (0 verified). |
| `assets/fonts/lora-*.woff2` | **SIL OFL 1.1** | Full text: [`assets/fonts/licenses/Lora-OFL.txt`](../assets/fonts/licenses/Lora-OFL.txt). |
| `assets/fonts/jetbrains-mono-*.woff2` | **SIL OFL 1.1** | Full text: [`assets/fonts/licenses/JetBrainsMono-OFL.txt`](../assets/fonts/licenses/JetBrainsMono-OFL.txt). |
| `assets/fonts/noto-sans-devanagari-*.woff2`, `assets/fonts/noto-serif-devanagari-*.woff2` | **SIL OFL 1.1** | Copyright 2014–2023 The Noto Project Authors (`Noto Sans Devanagari` default reader font). Full text: [`assets/fonts/licenses/NotoDevanagari-OFL.txt`](../assets/fonts/licenses/NotoDevanagari-OFL.txt). |
| `assets/fonts/tiro-devanagari-sanskrit-*.woff2` | **SIL OFL 1.1** | Copyright 2020 The Indigo Project Authors (`@fontsource/tiro-devanagari-sanskrit` 6.0.2; optional serif/Sanskrit font). Full text: [`assets/fonts/licenses/TiroDevanagariSanskrit-OFL.txt`](../assets/fonts/licenses/TiroDevanagariSanskrit-OFL.txt). |
| `data/samhita/sushruta/` (186 ch, 8,322 shlokas) | **PD *mūla* + CC BY-SA 3.0** | SARIT TEI `susrutasamhita.xml` (Yamashita & Muroya, Acharya NSP 1931/1938). **Draft** (0 verified). |
| `data/samhita/ashtanga-hridaya/` (120 ch, 7,726 shlokas) | **PD *mūla* + CC BY-SA 3.0** | SARIT TEI `astangahrdayasamhita.xml` (Das & Emmerick), cross-checked vs. Sushruta Project eTexts `astangahrdaya-mula.xml` (**CC0**, Kunte et al. 1939). **Draft** (0 verified). |
| `data/samhita/ashtanga-sangraha/` (150 ch, 9,385 shlokas) | **PD *mūla* + CC BY-SA 3.0** | SARIT TEI `astangasangraha.xml` (Copyright 2014–2018 SARIT). **Draft** (0 verified). |
| `data/samhita/charaka/` (120 ch, 9,540 shlokas) | **PD *mūla* + CC BY-SA 3.0** | SARIT TEI `carakasamhita.xml` (Copyright 2014–2018 SARIT, NSP 1941 ed.; migrated in PR #39). **0** legacy CSO/`caraka.net` sources remain. **Draft** (0 verified). |
| `data/samhita/charaka/**/translations.en` (4,217 entries) | **AI-generated draft** | Generated strictly from *mūla*; **0** non-AI translations exist in the corpus. Pending human review (**29** retained `major_drift` hidden in UI pending re-translation/collation after `47` of `76` cleared on manual recheck; `587` minor drift remain visible drafts). |
| `data/samhita/bhela/` (98 of 120 ch, 2,819 shlokas) | **PD *mūla* + CC BY-SA 3.0** | SARIT TEI `bhelasamhita.xml` (Yamashita, Sastri & Sarma 1977, single Thanjavur manuscript). **Draft** (0 verified). |
| `data/samhita/madhava-nidana/` (70 ch, 1,579 records) | **CC0 1.0** | Sushruta Project eTexts `madhavanidana-mula.xml` (NIIMH/CCRAS digitization, Acharya 1955). **Draft** (0 verified). |
| `data/samhita/sharangadhara/` (32 ch, 2,430 records) | **CC0 1.0** | Sushruta Project eTexts `sarngadharasamhita-mula.xml` (CCRAS digitization; no print editor/year in TEI header). **Draft** (0 verified). |
| `data/samhita/bhavaprakasha/` (24 varga, 2,314 records, Nighantu only) | **CC BY-SA 4.0** | Sanskrit Wikisource transcription of Bhavaprakasha ed. Brahmashankar Mishra (1969); no scan backing. **Draft** (0 verified). |
| `data/samhita/chakradatta/` (78 adhikaras, 4,708 records) | **PD *mūla* + CC BY-SA 4.0** | SARIT TEI `cakradatta.xml` (Copyright 2018 SARIT and Dagmar Wujastyk, Nirnayasagara 1893); commentary not digitized. **Draft** (0 verified). |
| `data/samhita/siddhayoga/` (81 divs, 3,732 records) | **PD *mūla* + CC BY-SA 4.0** | SARIT TEI `siddhayoga.xml` (Copyright 2018 SARIT and Dagmar Wujastyk, Anandashrama 1894); Kusumavali not digitized. **Draft** (0 verified). |
| `data/samhita/rasa-ratna-samuccaya/` (30 of 30 ch, 3,922 records) | **PD *mūla*; ch.1-17,22 CC BY-SA 3.0; ch.18-21,23-30 CC BY-SA 4.0 cleared 2026-12-29** | SARIT TEI `vagbhata-rasaratnasamuccaya-comms.xml` (Hellwig 2013-2017 ch.1-17,22, Calcutta 1927); ch.18-21,23-30 AYURYOG/ERC grant 639363 digitisation (Aurorachana data entry, Olalde TEI encoding), AYURYOG files cleared CC BY-SA 4.0 by Prof. Dagmar Wujastyk (AYURYOG PI) 2026-12-29, referencing ERC grant 639363 AYURYOG; commentaries excluded. **Draft** (0 verified). |
| `data/samhita/rasarnava/` (18 of 18 patalas, 2,324 records) | **PD *mūla* + CC BY-SA 4.0** | SARIT TEI `rasarnava.xml` (Copyright Oliver Hellwig and SARIT, 2021; ed. Praphulla Chandra Ray & Harishchandra Kaviratna, Asiatic Society of Bengal, Calcutta 1910); editorial topic notes in patalas 13-18 excised to per-verse notes. **Draft** (0 verified). |
| `data/samhita/rasaratnakara/` (38 chapters, 3,790 records) | **PD *mūla* + CC BY-SA 4.0** | Khandas 1–3 (Rasakhanda 10, Vadakhanda 20): Sanskrit Wikisource (CC BY-SA 4.0, edition unstated); khanda 4 (Rasayana-khanda 8 upadeshas): SARIT TEI `nityanatha-rasaratnakara-rasayanakhanda.xml` (Acharya & Panashikara, Chaukhamba, Banaras 1939, CC BY-SA 4.0); khanda 5 Mantra missing. **Draft** (0 verified). |
| `data/samhita/rasa-hridaya-tantra/` (19 avabodhas, 513 records) | **PD *mūla* + CC BY-SA 4.0** | SARIT TEI `govindabhagavatpada-rasahrdayatantra.xml` (Copyright 2016-2018 SARIT; ed. Kale & Daulatarama Rasashastri, Chaukhamba Orientalia, Varanasi 1989); Mugdhāvabodhinī commentary interleaved in TEI but excluded (base-text quotes only); editorial topic labels in per-verse notes, colophons excluded. **Draft** (0 verified). |
| `data/samhita/kalyanakaraka/` (25 paricchedas + appendix, 2,459 records) | **PD *mūla* + CC BY-SA 4.0** | SARIT TEI `ugraditya-kalyanakaraka.xml` (Copyright 2018 SARIT and Dagmar Wujastyk, EU Horizon 2020 grant 639363, Aurorachana/Olalde; ed. Vardhamana Parshvanatha Shastri, Solapura/Sholapur 1940); Hindi commentary not digitized, appendix filed as chapter 26. **Draft** (0 verified). |
| `data/samhita/ayurvedasutram/` (16 of 16 chapters, 1,321 sutras) | **PD *mūla* + CC BY-SA 3.0 / 4.0** | Ed. Rudrapatnam Shamasastry, University of Mysore, Mysore 1922; prashnas 1–5 via SARIT TEI `ayurvedasutram.xml` (CC BY-SA 3.0), 6–16 via Sanskrit Wikisource proofread scan (CC BY-SA 4.0); Yoganandanatha commentary not digitized, numbering gaps/corrupt readings retained verbatim. **Draft** (0 verified). |
| `data/samhita/raja-nighantu/` (23 vargas, 3,506 records) | **CC BY (version discrepancy flagged)** | Digital Corpus of Sanskrit CoNLL-U dump (Oliver Hellwig, commit 8aeed5a): GitHub dcs/data readme CC BY 4.0, DCS impressum CC BY 3.0 — both recorded, neither silently chosen. DCS names no printed edition; numbering is DCS sent_counter. **Draft** (0 verified). |
| `data/samhita/dhanvantari-nighantu/` (4 of 7 vargas, 513 records, PARTIAL) | **CC BY (version discrepancy flagged)** | DCS CoNLL-U as above; vargas 4,5,7 missing; edition unknown. **Draft**. |
| `data/samhita/madanapala-nighantu/` (3 of 13 vargas, 461 records, PARTIAL) | **CC BY (version discrepancy flagged)** | DCS CoNLL-U as above; vargas 3,5-13 missing; DCS metadata author Vinoda/year 1897 unidentified edition. **Draft**. |
| `data/samhita/ashtanga-nighantu/` (1 chapter file, 408 records) | **CC BY-SA 4.0 (1973 edition-rights flag)** | Sanskrit Wikisource transcription (`sa.wikisource.org`), no edition stated, no scan backing; probable 1973 printed edition upstream (edition-rights flagged); verse 383 missing in source. **Draft** (0 verified). |
| `data/commentary/` (500 files, 15,459 tika records: 14,983 mapped, 476 unmapped) | **CC0 1.0 + CC BY-SA 3.0 / 4.0 + Public Domain** | Sushruta Project eTexts (CC0 1.0 Universal per TEI headers): `carakasamhita-full.xml` (e-Caraka NIIMH/CCRAS digitization, Acharya 1941) Chakrapanidatta Ayurvedadipika 3,440 records on all 120 Charaka chapters, editor variant notes (pathantara) excluded from tika text; `astangahrdaya-full.xml` (e-Vagbhata vedotpatti.in/NIIMH digitization, Kunte et al. 1939) Arunadatta Sarvangasundara 5,797 records on all 120 AH chapters + Hemadri Ayurvedarasayana 2,226 records on 49 chapters; `sarngadharasamhita-full.xml` (e-Sharangadhara CCRAS digitization, no print editor/year in header) Adhamalla Dipika 934 + Kashirama Gudharthadipika 884 + 2 unattributed records on all 32 Sharangadhara chapters, editor foot notes excluded from tika text; `madhavanidana-full.xml` (e-Madhavanidana NIIMH/CCRAS digitization, Acharya 1955) Madhukosha (Vijayarakshita & Shrikanthadatta) 1,031 records on 70 chapters + Atankadarpana (Vachaspati) 1,010 records on 69 chapters, editor variant notes excluded. **Plus Sushruta — Gayadāsa (*Nyāyacandrikā Pañjikā*)**: (1) 5 chapter files (`SU 1, 2, 6`, `SA 1, 4`), 88 draft records (71 mapped, 17 unmapped merging witnesses `C`/`NC-prov`/`J`; `G.3.1.1.note` English codicological note, root dup `nyayacandrika_sutrasthana.txt`, and mūla-only `rori-bikaner-5157_kalpasthana-1.txt` excluded) from `https://github.com/wujastyk/sushrutaproject` (`a070d02c3966c5842fb950d4e7ea23032e754c13`, Copyright (C) Dominik Wujastyk 2020–2026: **CC BY-SA 4.0** per `start-gayadasa.txt` / **CC BY-SA 3.0** per `provisional-edition_nyayacandrika_sarirasthana.txt` TEI header; Attribution + ShareAlike apply); and (2) 1 pilot chapter (`nidanasthana/chapter-01.json`, `SS.NI.1`, 47 draft records: 46 mapped covering 88/91 verses + 1 unmapped colophon, **Public Domain**) directly transcribed in Devanāgarī from `archive.org:dli.ministry.30779` (Nirṇaya Sāgara Press, Bombay, **Revised Third Edition, 1938 / Śaka 1860**, ed. Jādavji Trikamji Āchārya from beginning to CI ch. 9 [covering entire Nidānasthāna]; co-editor Nārāyaṇ Rām Āchārya "Kāvyatīrtha" from CI ch. 9 onward; copyright page bears `[ All rights reserved by the Publisher. ]` and National Library Calcutta stamp 5.3.57 — for later batches, especially CI ch. 9+, prefer verifying the 1915 1st edition). Separate layer, not counted in mula totals. SARIT commentary files used for counts cross-check only where noted, no SARIT text copied. **Draft** (0 verified). |
| `data/qbank/` (139 shards, 13,579 items) | **Starter draft + PYQ verbatim/attribution** | 21 starter items draft (0 verified); 13,558 deduplicated PYQs (1,412 non-conflicting exact duplicates merged with `pyq_occurrences` preserved) across AIAPGET (`1,030` total), BHU RET (`1,980`), State PSC (`10,213`), UGC NET (`200`), and UPSC MO (`156` total) — `1,274` unique linked to `shloka_refs`, `12,452` draft, `129` disputed, `998` retired: see Section 3A. |

## 2. Classical Sanskrit *Mūla* & Source Flags

### Sushruta Samhita (`SS` — 186 chapters, 8,322 shlokas)
- Primary source: SARIT TEI `susrutasamhita.xml` (`github.com/sarit/SARIT-corpus`, Yamashita & Muroya transcription of Y. T. Acharya Bombay editions 1931/1938), **CC BY-SA 3.0**.
- All 186 chapters record that **no Sushruta Project eTexts *mūla* text was copied** (only title/numbering cross-checked where noted).
- Attribution + ShareAlike apply to reuse of the SARIT transcription.

### Ashtanga Hridaya (`AH` — 120 chapters, 7,726 shlokas)
- Primary source: SARIT TEI `astangahrdayasamhita.xml` (Das & Emmerick e-text), **CC BY-SA 3.0**.
- Cross-checked for chapter title/main verse sequence against Sushruta Project eTexts `astangahrdaya-mula.xml` (`vedotpatti.in`/NIIMH-derived, Kunte et al. 1939), **CC0**.
- Translations: `0` (legacy `AH.SU.1.1` demo translation was removed when the full chapter landed).

### Ashtanga Sangraha (`AS` — 150 chapters, 9,385 shlokas)
- Primary source: SARIT TEI `astangasangraha.xml` (Copyright 2014–2018 SARIT), **CC BY-SA 3.0**.
- Translations: `0`.

### Madhava Nidana (`MN` — 70 chapters, 1,579 records)
- Primary source: Sushruta Project eTexts TEI `madhavanidana-mula.xml`, **CC0 1.0 Universal** (public domain dedication) per TEI header; NIIMH/CCRAS digitization of Yadavasarman Trivikrama Acharya's 1955 edition. Root text only, no commentary copied.
- No sthana division in the source; filed under pseudo-sthana `nidanasthana`/`NI`. Chapter 70 is the visayanukramanika (index). Inserted/restarted source numbering retained verbatim with ID disambiguation notes.

### Sharangadhara Samhita (`SH` — 32 chapters, 2,430 records)
- Primary source: Sushruta Project eTexts TEI `sarngadharasamhita-mula.xml`, **CC0 1.0 Universal** (public domain dedication) per TEI header; CCRAS e-Sharngadhara digitization. **The TEI header names no print editor or year** — open provenance item, recorded as such in every chapter. Root text only, no commentary copied (one embedded commentary-prose seg moved to notes).
- 3 khandas (Purva 7 / Madhyama 12 / Uttara 13), per-khanda adhyaya numbering as in the TEI. Print numbering typos/gaps/duplicates/ranges retained verbatim with ID disambiguation notes. Planned id `sharangdhara` renamed to `sharangadhara` on import (no data path existed under the old spelling).

### Bhela Samhita (`BH` — 98 of 120 chapters, 2,819 shlokas)
- Primary source: SARIT TEI `bhelasamhita.xml`, **CC BY-SA 3.0** (Yamashita transcription of Sastri & Sarma, CCRIH 1977, single Thanjavur manuscript); missing chapters/lacunae flagged.

### Harita Samhita (`HA` — 103 chapters, 3,407 records) / Kashyapa Samhita (`KS` — 76 chapter files, 3,571 records)
- Primary source: Sanskrit Wikisource plain transcriptions, **CC BY-SA 4.0**; **source edition unstated, no scan backing** — flagged in every file. Harita complete (Tritiya page triplicated in source, first copy only; variants vs 1895 Bombay print recorded). Kashyapa fragmentary (Nidana lost; Sutra 18-28, Siddhi 1-8, Khila headings 1-19/22/24/25 with 20-21/23 merged in source; lacunae `---` preserved). Draft pending proof against 1895/1938 prints; e-Samhita/MIU copies not used (no licence). **Harita Hindi pilot:** `HA.PR.1` 36/36 verses `translations.hi` transcribed from the 1895 Bombay bhasha-tika by Ravidatta Shastri, ed. Muralidhara Sharma (Internet Archive `b30094951`, Public Domain Mark, printed pp.1-6), archaic Hindi preserved, draft, 0 verified; remaining 102 Harita chapters pending.

### Charaka Samhita (`CS` — 120 chapters, 9,540 shlokas) — **SARIT Migrated (PR #39)**
- **120 / 120 chapters (`9,540 / 9,540` shlokas):** Primary *mūla* source is SARIT TEI `carakasamhita.xml` (`github.com/sarit/SARIT-corpus`, Copyright 2014–2018 SARIT, based on NSP 1941 ed.), **CC BY-SA 3.0**.
- **Legacy sources cleared:** `0` Charaka Samhita Online (`CSO` / `CC BY-NC-SA`) and `0` `caraka.net` primary chapter/shloka entries remain after PR #39.
- **`CS.SU.3` and 11 SARIT-supplied verses normalized:** All 120 chapters and all 9,540 shlokas (including `CS.SU.3` and the 11 previously incomplete SARIT-supplied verses: `CS.VI.7.8`, `CS.CI.1.3-8`, `CS.CI.6.61`, `CS.CI.15.244–249`, `CS.KA.1.2`, `CS.SI.12.55`) carry explicit `CC BY-SA 3.0` tags.
- **Allowlist enforcement:** `scripts/validate-corpus.mjs` and `scripts/import-samhita.mjs` enforce `APPROVED_SOURCE_RULES` / `BLOCKED_SOURCE_PATTERNS` (blocking `caraka.net`, CSO, `CC BY-NC*`, GRETIL, and modern copyrighted commentaries on ingestion) and keep `0` items `"verified"`.
- **Translations (`4,217` `en` entries):** Migrated verbatim by canonical ID as `AI-generated draft` (`0` human or CSO translations copied). Print/SARIT drift review tracked in [`docs/charaka-translation-drift-report.md`](charaka-translation-drift-report.md): **`29` retained `major_drift`** entries hidden in UI pending re-translation/collation (`47` of `76` cleared on manual recheck; `CS.CI.3.188` cured in PR #66) and **`587` minor-drift** entries remain visible drafts.

## 3. Verification Status (Corpus & Q-Bank)
- **All `86,640` shlokas/records** across `1,401` chapters (`22` texts) remain strictly `verification_status: "draft"` (`0` `"verified"`).
- **All `15,459` commentary records** across `500` files (`14,983` mapped, `476` unmapped) remain `verification_status: "draft"` (`0` `"verified"`).
- **All `13,579` Q-Bank items** across `139` shards remain unverified (`0` `"verified"`): `12,452` draft, `129` disputed, `998` retired (`13,560` `ai_assisted`, `19` `human` schema placeholder; `1,274` unique linked to canonical `shloka_refs`).

## 3A. PYQ (Previous Year Questions) — Owner Decision 2026-12-27
- **Decision:** verbatim + attribution, takedown-ready. Exam papers are not public
  domain in India and NTA/UPSC grant no open licence; this is a documented owner
  risk decision for a free, non-commercial educational app, **to be revisited
  before any monetisation** or commercial redistribution.
- **Scope so far:** AIAPGET 2021 Ayurveda Set 01, 120 questions
  (`data/qbank/aiapget/pyq-2021.json`), English stem/options verbatim from the
  official NTA paper PDF, answers joined from the official NTA final key
  (13 Jan 2022, Kerala HC-revised for QID 745/752) by Question/Option ID.
  Each question carries `source_ref` + `pyq_occurrences` with both URLs.
- **Hygiene:** raw paper/key PDFs are kept only in gitignored `staging/raw/`,
  never shipped; explanations are original or an explicit pending placeholder
  (never copied coaching solutions); dual-answer questions are `disputed` and
  excluded from default practice.
- **Removal by source:** to honour a takedown, delete the shard for that
  exam/year (or filter questions by `source_ref`), run
  `node scripts/update-manifest.mjs`, bump `APP_VERSION`, and redeploy.
  Provenance fields make this a minutes-long operation per source.

## 4. Queued Follow-Up Backlog (Separate PR)
The following items remain tracked for print-edition and editorial review:
1. Print-edition review of the **3 active verbatim SARIT Charaka OCR `Y` glyphs** (`CS.NI.7.21` `पित्Yन्नापि`, `CS.NI.8.22` `न्Yणां`, `CS.SA.3.4` `दुहित्Yर्वा`) plus `CS.SU.18.7` (`ṃrduḥ`) and `CS.SU.21.4` (`sngidha`). Note: `CS.CI.13.124` (`I`), `CS.SU.18.37` (`U+FFFD`), `CS.SU.21.4` (`U+FFFD`), `CS.NI.4.5`, `CS.SA.8.47`, and `CS.VI.8.144` were cured by PR #39 and pruned from `KNOWN_DRAFT_DEFECT_ALLOWLIST` in PR #40.
2. Print-edition review of residual inline editorial/variant notes inside `sanskrit_devanagari` (e.g. `SS.SU.39.10` `{??}`, `8` Charaka `(...?)` tokens flagged in `notes`; `CS.SA.2.8`, `CS.SU.27.249`, and `CS.CI.3.188` extracted verbatim to `notes` in PR #66).
3. Reconcile the **`76` flagged `major_drift`** (and spot-check `587` `minor_drift`) Charaka `translations.en` draft entries against the PR #39 SARIT *mūla* (`docs/charaka-translation-drift-report.md`).
4. Verify or clear the **7 uncited starter PYQ years** (`source_ref: null`).
5. Confirm actual authoring origin (`human` vs. `ai_assisted`) for the **19 `"draft"` starter Q-Bank items**.

## 5. Compatibility Reminder
- Application code (`MIT`) may be reused under the MIT License in [`LICENSE`](../LICENSE).
- Bundled fonts require preserving their respective `SIL OFL 1.1` license files.
- All four classical corpus datasets (`CS`, `SS`, `AH`, `AS`) derived from SARIT carry `CC BY-SA 3.0` attribution and ShareAlike obligations (note: `CC BY-SA 3.0` is compatible with `CC BY-SA 4.0` under the Creative Commons one-way compatibility terms when redistributing the adapted dataset).
