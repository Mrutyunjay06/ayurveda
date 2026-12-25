# Corpus Batch 52 Report — Charaka Kalpasthana Ch. 3–6 (Ikshvaku, Dhamargava, Vatsaka, Kritavedhana)

Date: 2026-12-25. Status: complete drafts, held locally for Kalpasthana mega-batch landing (not pushed).

## Chapters added
- `data/samhita/charaka/kalpasthana/chapter-03.json` — Ikshvakukalpadhyaya, **23/23** (Gadya vv.1–2; Padya vv.3–23), IDs `CS.KA.3.<verse>`.
- `data/samhita/charaka/kalpasthana/chapter-04.json` — Dhamargavakalpadhyaya, **20/20** (Gadya vv.1–2; Padya vv.3–20), IDs `CS.KA.4.<verse>`.
- `data/samhita/charaka/kalpasthana/chapter-05.json` — Vatsakakalpadhyaya, **12/12** (Gadya vv.1–2; Padya vv.3–12), IDs `CS.KA.5.<verse>`.
- `data/samhita/charaka/kalpasthana/chapter-06.json` — Kritavedhanakalpadhyaya, **14/14** (Gadya vv.1–2; Padya vv.3–14), IDs `CS.KA.6.<verse>`.

Manifest: kalpasthana (code **KA**, 12 chapters) now **6/12**. Corpus **8,518 → 8,587 shlokas** (+69), 107 chapter files. Charaka 102/120 chapters.

## Method (SARIT-boundary alignment, as batches 36–51)
Mula from caraka.net API `/api/v1/chapter/7/3` (13 grouped entries), `/7/4` (15), `/7/5` (7), `/7/6` (9), retrieved live 2026-12-25 (HTTP 200); verse boundaries/numbering cross-checked against SARIT TEI NSP 1941 per-verse records via vedicsamhita.in `/ayurveda/caraka/7/3` (23 records), `/7/4` (20), `/7/5` (12), `/7/6` (14), retrieved live 2026-12-25. Caraka.net token stream (IAST and Devanagari counts identical per chapter: 203/166/86/121) aligned token-by-token to SARIT verse boundaries; pada breaks at SARIT danda positions. Translations/commentary not copied.

## Numbering / boundary decisions
- SARIT/NSP numbering adopted: KA.3 **23**, KA.4 **20**, KA.5 **12**, KA.6 **14** verses; caraka.net labels agree. No verse absent from caraka.net; **no SARIT supply needed**.
- Straddled verses rejoined across caraka.net grouped entries per SARIT (e.g. KA.3.3–20 half-lines offset by one entry; KA.4.8–9, 13–15, 16–18; KA.5.9–11; KA.6.11–12), each verse's pada lines following SARIT.
- KA.3.20 three pada lines retained as sourced (half-verse + full verse under one SARIT number), noted. KA.6.4 two half-lines under one SARIT number retained, noted.
- Summary rubrics retained in Devanagari with ` --- `, stripped from transliteration, uncounted: *tatra ślokāḥ* KA.3.21, *tatra ślokau* KA.4.19 and KA.6.13, *tatra ślokaḥ* KA.5.12 (summary verses classed Padya).
- Noted verses: KA.3 5, KA.4 4, KA.5 4, KA.6 3 — SARIT-divergence notes (caraka.net retained, none emended; all avagraha-spacing, e.g. KA.3.3 `lambāatha` vs SARIT `lambā 'tha`, KA.4.11 `pibedgoaśvaśakṛdrase` vs SARIT `pibedgo'śvaśakṛdrase`, KA.5.9 `payasāārkeṇa` vs SARIT `payasā++ārkeṇa`, KA.6.14 `leheaṣṭau` vs SARIT `lehe 'ṣṭau`) plus rubric/boundary notes.
- Meter Gadya vv.1–2, generic Padya otherwise (not individually scanned).
- Fidelity: output token multiset = caraka.net token multiset minus 2 stripped summary-rubric tokens per chapter; no caraka.net token dropped or added otherwise (alignment consumed exactly 203/166/86/121 tokens).
- CSO cross-check not performed this batch (SARIT used as boundary source); live re-check queued, stated in files.
- Licensing flag in all four files (CSO CC BY-NC-SA vs repo CC-BY-SA-4.0; SARIT CC BY-SA 3.0; re-verify NSP/SARIT before verified/public).

## Validation
- `npm run manifest:update` → 107 chapter files, 8,587 shlokas indexed; kalpasthana 6/12.
- `npm run validate` → **PASS: Corpus valid (107 chapters, 8587 shlokas: 0 verified, 8587 draft) · Q-Bank valid (3 shards, 21 questions).**
- `node tests/run-tests.mjs` → **28 passed.**

## Gaps / next
- Draft only, no NSP print verification, generic Padya meters, no translation in these chapters. Divergence-noted verses and KA.3.20/KA.6.4 boundary shapes to spot-check against NSP print at verification pass.
- Held locally for Kalpasthana mega-landing. Files: chapter-03.json, chapter-04.json, chapter-05.json, chapter-06.json, data/manifest.json, data/qbank/manifest.json, this report.
- Next: KA.7 Shyama-Trivrit + KA.8 Chaturangula, accumulating to Kalpasthana 12/12; then Siddhisthana (12) closes Charaka Samhita 120/120.
