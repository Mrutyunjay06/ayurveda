# Corpus Batch 5 Report — 25 Dec 2026

Branch: `data/corpus-batch-1` (PR #1; parent agent pushes — this batch not pushed by worker).

## What was completed
- **`data/samhita/charaka/sutrasthana/chapter-08.json`** — Indriyopakramaniyadhyaya, **complete 34/34**, `is_sample_subset: false`, draft. Gadya prose vv.1–29 (incl. long sadvritta lists as single numbered units vv.18–19), Padya summary vv.30–34. Closes Swastha Chatushka (ch.5–8).
- **`data/samhita/charaka/sutrasthana/chapter-09.json`** — Khuddakachatushpadadhyaya, **complete 28/28**, `is_sample_subset: false`, draft. Gadya vv.1–2, Padya vv.3–28 (generic meter, not scanned). Opens Nirdesha Chatushka.

Charaka Sutrasthana Ch.1–9 now complete as drafts. Corpus: **475 → 537 shlokas**, 14 chapter files.

## Source provenance
- Ch.8: Charaka Samhita Online, Indriyopakramaniya Adhyaya (https://www.carakasamhitaonline.com//index.php/Indriyopakramaniya_Adhyaya, complete 1–34), cross-check vedicsamhita.in/ayurveda/caraka/1/8 (boundaries agree, typo-prone), caraka.net 1.8.18 snippet consulted for v.18 only, verse count 34 per SARIT TEI NSP 1941 via nighantu.ageayurveda.com/text/charaka-samhita/sutrasthana/8/.
- Ch.9: Charaka Samhita Online, Khuddakachatushpada Adhyaya (https://www.carakasamhitaonline.com//index.php/Khuddakachatushpada_Adhyaya, complete 1–28), IAST cross-check caraka.net/ch/1/9 (full chapter, boundaries agree), vedicsamhita.in/ayurveda/caraka/1/9 structure only, verse count 28 per SARIT TEI NSP 1941 via nighantu.ageayurveda.com/text/charaka-samhita/sutrasthana/9/.
- Classical mula public domain; no modern translation/commentary copied. Licensing flag in both files: CSO CC BY-NC-SA vs repo CC-BY-SA-4.0 — re-verify against NSP 1941 print / SARIT (CC BY-SA) before verified status or public release. SARIT TEI not fetched directly; counts via nighantu pages citing it.

## Numbering / boundary decisions
- Ch.8: SARIT/NSP numbering to 34 (resolves secondary-source counts of 29–31, which merge opening/summary). tatra shlokah rubric before v.30, colophon and Swastha Chatushka closing line excluded. No parenthetical later-addition verses.
- Ch.9: tatra shlokau rubric before vv.27–28 excluded, colophon excluded. v.15: CSO prints two half-verses both marked 15; combined as one verse to keep total 28 (caraka.net groups differently — flagged).

## Validation
- `npm run manifest:update` → `Updated data/manifest.json: 14 chapter files, 537 shlokas indexed.` (qbank manifest regenerated, 21 questions)
- `npm run validate` → `PASS: Corpus valid (14 chapters, 537 shlokas: 0 verified, 537 draft) · Q-Bank valid (3 shards, 21 questions: 0 verified, 21 draft, 2 ai_assisted).`
- Warnings expected: all draft pending manual edition verification.

## Uncertain readings flagged (per-verse notes in files)
- Ch.8 (15 verses noted): prominent — v.18 durgeshvabhyupapatta + mahotsahah (CSO) vs darges... + mahotsah (vedicsamhita AND caraka.net), CSO retained; v.4 sattvasanjnakam/sattvasamjnakah, v.16 cintyamarthah/cintyamartham, v.19 mrdniyat/mrdgiyat, v.21 parenthetical (vata) omitted + mangalakriyasu variant, v.25, v.34 anusvara variants. CSO corrupt glyphs restored vv.13, 18, 19, 21, 31.
- Ch.9 (7 verses noted): v.15 grouping (above) is main flag; v.27 padashcaturgunah (CSO singular) vs caraka.net plural; anusvara vs homorganic nasal vv.4, 7, 12, 25, 28 (CSO retained).

## Known gaps
- Sushruta / Ashtanga Hridaya / Ashtanga Sangraha chapters still subsets; nothing verified anywhere; no translations/word-by-word; pada_breaks line-level; meters generic.
- Q-bank unchanged (21 questions).

## Recommended next batch
1. Charaka Sutrasthana Ch.10 Mahachatushpadadhyaya + Ch.11 Tisraishaniyadhyaya (Nirdesha Chatushka).
2. Or Ashtanga Hridaya Sutrasthana 3–4 for dinacharya/ritucharya PYQ density.
3. Owner spot-check flagged readings (esp. CS.SU.8.18, CS.SU.9.15); decide licensing/verification path before public release.
