# Corpus Batch 3 Report — 25 Dec 2026

Branch: `data/corpus-batch-1` (PR #1 open; parent agent pushes — this batch not pushed by worker).

## What was completed
- **`data/samhita/charaka/sutrasthana/chapter-02.json`** — Apamargatanduliyadhyaya, **complete 36/36** (was 3/36 subset), `is_sample_subset: false`, draft. Correction: previous subset's CS.SU.2.15 (mātrākālāśrayā yuktiḥ…) is verse **16** in source; text preserved, renumbered to CS.SU.2.16, true v.15 added. Vv.1–2 preserved verbatim.
- **`data/samhita/charaka/sutrasthana/chapter-01.json`** — Dirghanjivitiyadhyaya, **complete 140/140** (was 6/140 subset), `is_sample_subset: false`, draft. Existing vv.1,2,41,42,44,57 preserved (incl. exam_tags/high_yield_hooks); sort_order/pada_breaks normalized to chapter-03 conventions.

Charaka Sutrasthana Ch.1–5 now all complete as drafts (Bheshaja Chatushka 1–4 closed; Ch.5 of Swastha Chatushka done). Corpus: **191 → 358 shlokas**, 10 chapter files.

## Source provenance
- Ch.2: Charaka Samhita Online, Apamarga Tanduliya Adhyaya (https://www.carakasamhitaonline.com//index.php/Apamarga_Tanduliya_Adhyaya), IAST cross-check vedicsamhita.in/ayurveda/caraka/1/2 (caraka.net itself not retrieved for this chapter; SARIT not retrieved).
- Ch.1: Charaka Samhita Online, Deerghanjiviteeya Adhyaya (https://www.carakasamhitaonline.com//index.php/Deerghanjiviteeya_Adhyaya, full page vv.1–140), IAST cross-check caraka.net/ch/1/1 (opening sections).
- Classical mula public domain; no modern translation/commentary copied. Licensing flag in both files: CSO CC BY-NC-SA vs repo CC-BY-SA — re-verify against NSP 1941 print / SARIT (CC BY-SA) before verified status or public release.

## Numbering / meter decisions
- Ch.1 follows source numbering totalling 140 with half-verse offsets at vv.15, 18, 51, 68, 74, 86–88, 94, 95, 97, 98, 103, 105 (noted per-verse). V.66 parenthetical unnumbered verse (kaṭvamlalavaṇāḥ pittaṃ…) recorded in notes only — flag for NSP/SARIT kṣepaka check. V.81 three half-lines kept as 3-line unit. Vv.80, 92 ellipsis breaks joined/reconstructed — verify. Tatra ślokāḥ/colophon not counted.
- Ch.2: tatra ślokaḥ before v.34 and colophon after v.36 not counted.
- Meter: Gadya (Prose) opening prose; generic Padya elsewhere except preserved Anushtubh entries (Ch.1 vv.41,42,44,57; Ch.2 v.16). Not individually scanned.

## Validation
- `npm run manifest:update` → `Updated data/manifest.json: 10 chapter files, 358 shlokas indexed.` (qbank manifest also regenerated, 21 questions)
- `npm run validate` → `PASS: Corpus valid (10 chapters, 358 shlokas: 0 verified, 358 draft) · Q-Bank valid (3 shards, 21 questions: 0 verified, 21 draft, 2 ai_assisted).`
- Warnings expected: all draft pending manual edition verification.

## Uncertain readings flagged (per-verse notes in files)
- Ch.1 variants: v.9 kapiñjala/kapinṣṭhala, v.10 kauṇḍilyau/kauṇḍinyau, v.14 damasya/dayasya, v.31 bhela/bheda, v.37 anvavādayat/anvanādayat, v.40 bhavāya/bhāvāya, v.73 nāla/nāḍa; v.57 preserved दोषसंग्रहः vs source दोषसङ्ग्रहः.
- Ch.2: v.14/34 saṅkalpya/saṅgraha vs saṃ-; v.20 bilvaiḥ/vilvaiḥ; v.24 lāja/laja; v.26 virūkṣaṇī/virukṣaṇī; v.30 syādghṛta- adopted over CSO syāddhṛta-; v.32 siddhā encoding-garbled in CSO, confirmed via transliteration; v.36 hetuyuktijño/hetuyuktijo.

## Known gaps
- Sushruta / Ashtanga Hridaya / Ashtanga Sangraha chapters still subsets; nothing verified anywhere; no translations/word-by-word on new verses; pada_breaks line-level; meters generic.
- Q-bank unchanged (21 questions).

## Recommended next batch
1. Charaka Sutrasthana Ch.6 Tasyashitiyadhyaya (continues Swastha Chatushka), then Ch.7–8.
2. Or Ashtanga Hridaya Sutrasthana 3–4 for dinacharya/ritucharya PYQ density.
3. Owner spot-check flagged readings; decide licensing/verification path before public release.
