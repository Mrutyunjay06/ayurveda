# Corpus Batch 2 Report — 25 Dec 2026

Branch: `data/corpus-batch-1` (local only — **not pushed, no PR, nothing on main**; GitHub integration lacks access to the ayurveda repo, awaiting owner repo selection).

## What was added
- **`data/samhita/charaka/sutrasthana/chapter-04.json`** — Charaka Sutrasthana Ch. 4, Shadvirechanashatashritiyadhyaya, **complete CS.SU.4.1–4.29** (29/29, `is_sample_subset: false`), Devanagari + IAST + line-level pada_breaks, `draft` throughout, no translations. The 600 virechana yoga tally (v.4), six virechana ashraya, five kashaya yoni, five kashaya kalpana, and all 50 mahakashaya (vv.9–18, parenthetical numbers (१)–(५०) retained) included.
- **`data/samhita/charaka/sutrasthana/chapter-05.json`** — Charaka Sutrasthana Ch. 5, Matrashitiyadhyaya, **complete CS.SU.5.1–5.111** (111/111, `is_sample_subset: false`), same conventions, `draft`, no translations. Food quantity (vv.3–13), anjana (14–19), dhumapana (20–55), nasya/anu taila (56–70), oral care (71–80), abhyanga/bathing/grooming (81–103), closing (104–111).
- `data/manifest.json` regenerated via `npm run manifest:update` (10 chapter files, 191 shlokas indexed; qbank manifest also regenerated, 21 questions — script touched `data/qbank/manifest.json` too).

Corpus now: **10 chapters, 191 shlokas** (batch 1 ended at 8 chapters / 51 shlokas). Charaka Sutrasthana chapters 3, 4, 5 complete as drafts; Bheshaja Chatushka (1–4) still needs Ch.1–2 completion.

## Source provenance
- Sanskrit mula transcribed from **Charaka Samhita Online**: Shadvirechanashatashritiya Adhyaya (https://www.carakasamhitaonline.com/index.php?title=Shadvirechanashatashritiya_Adhyaya) and Matrashiteeya Adhyaya (https://www.carakasamhitaonline.com/index.php/Matrashiteeya_Adhyaya), retrieved 25 Dec 2026, cross-checked against IAST at https://www.caraka.net/ch/1/4 and https://www.caraka.net/ch/1/5. Verse counts (29 and 111) agree with the SARIT TEI e-text of the NSP 1941 edition (per nighantu.ageayurveda.com chapter pages).
- Classical text is public domain; **no modern translation/commentary copied**. Same licensing caution as batch 1: Charaka Samhita Online is CC BY-NC-SA vs repo dataset CC-BY-SA-4.0 — re-verify against NSP 1941 print or SARIT (CC BY-SA 3.0) before public release, which also moves verses draft → verified.
- IAST normalized to corpus style (e/o without macron, ṃ anusvara, | / || dandas).

## Numbering / meter decisions
- Ch.4: CSO numbering followed (totals 29, matches SARIT). Mahakashaya lists are vv.9–18 with v.19 the closing tally (nighantu topic ranges say 9–19; same content). Meter: `Gadya (Prose)` vv.1–22 (chapter body is prose, incl. lists), generic `Padya` vv.23–29 (not individually scanned). v.7 prose with embedded definitional verses kept inline, noted. `tatra shlokah` before v.23 excluded from verse text, noted.
- Ch.5: CSO numbers half-verses with duplicate numbers (e.g. two "18"s), which would misplace material; followed caraka.net/SARIT boundaries for clean 1–111. Consequences noted per-verse: vv.17, 45, 50 are three-line verses; vv.40, 49 single half-verses. Prefatory `bhavanti catra` / `tatra shlokah` excluded, noted. Meter: `Gadya (Prose)` vv.1–8, generic `Padya` vv.9–111 (mostly anushtubh, not individually scanned).

## Validation
- `npm run manifest:update` → `Updated data/manifest.json: 10 chapter files, 191 shlokas indexed.`
- `npm run validate` → `PASS: Corpus valid (10 chapters, 191 shlokas: 0 verified, 191 draft) · Q-Bank valid (3 shards, 21 questions: 0 verified, 21 draft, 2 ai_assisted).`
- Warnings (expected): all 191 shlokas draft pending manual edition verification.

## Uncertain readings flagged for NSP verification (also in per-verse `notes`)
- Ch.4 v.8: `svedopaga` Devanagari corrupt in source page, restored from IAST. v.9 mahakashaya 2: CSO `vatyayani` vs caraka.net `vathhyayani` — followed CSO. v.13 mahakashaya 21: both sources `kshirakaloli`, expected `kshirakakoli` — retained as sourced. v.16: `shvayathuhara` vs `shothahara` in v.8 list. v.17: `pippali` restored from IAST (corrupt Devanagari in source). v.18: no caraka.net Sanskrit cross-check available (translation in its place).
- Ch.5: several caraka.net IAST OCR typos corrected against Devanagari (vv.12, 22, 84, 89, 90, 96, 97, 100, 108); v.22 `nyagrodha` restored from IAST (corrupt in CSO page); vv.36, 39 sandhi readings to verify at print check.

## Known gaps
- Ch.1–2 Charaka Sutrasthana still sample subsets (6/140, 3/36); Sushruta/Ashtanga chapters likewise.
- No translations, word-by-word, or exam_tags/high_yield_hooks on new chapters.
- pada_breaks line-level, not pada-level. Meters generic where marked Padya.
- Nothing `verified` anywhere — print-edition checking remains the bottleneck, by design.
- Q-bank unchanged this batch (21 questions; PYQ tagging proposal from batch 1 still awaiting owner decision).

## Recommended next steps
1. Owner: select ayurveda repo in GitHub integration so branch can be pushed + PR opened (batch 1 + 2 together).
2. Complete Charaka Sutrasthana 2 (36 vv.), then 1 (140 vv.) — closes Bheshaja + opens Swastha tetrad fully (Ch.5 done, Ch.6 Tasyashitiya next in sequence).
3. Ashtanga Hridaya Sutrasthana 3–4 (Ritucharya, Roganutpadaniya) for dinacharya/ritucharya PYQ density.
4. Spot-check flagged readings above against print/PDF edition; decide licensing path (SARIT/NSP re-verification) before public release.
