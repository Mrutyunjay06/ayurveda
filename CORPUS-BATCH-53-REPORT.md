# Corpus Batch 53 Report — Charaka Kalpasthana Ch. 7–10 (Shyama-Trivrit, Chaturangula, Tilvaka, Sudha)

Date: 2026-12-25. Status: complete drafts, held locally for Kalpasthana mega-batch landing (not pushed).

## Chapters added
- `data/samhita/charaka/kalpasthana/chapter-07.json` — Shyamatrivritkalpadhyaya, **80/80** (Gadya vv.1–2; Padya vv.3–80), IDs `CS.KA.7.<verse>`.
- `data/samhita/charaka/kalpasthana/chapter-08.json` — Chaturangulakalpadhyaya, **18/18** (Gadya vv.1–2; Padya vv.3–18), IDs `CS.KA.8.<verse>`.
- `data/samhita/charaka/kalpasthana/chapter-09.json` — Tilvakakalpadhyaya, **18/18** (Gadya vv.1–2; Padya vv.3–18), IDs `CS.KA.9.<verse>`.
- `data/samhita/charaka/kalpasthana/chapter-10.json` — Sudhakalpadhyaya, **22/22** (Gadya vv.1–2; Padya vv.3–22), IDs `CS.KA.10.<verse>`.

Manifest: kalpasthana (code **KA**, 12 chapters) now **10/12**. Corpus **8,587 → 8,725 shlokas** (+138), 111 chapter files. Charaka 106/120 chapters.

## Method (SARIT-boundary alignment, as batches 36–52)
Mula from caraka.net API `/api/v1/chapter/7/7` (30 grouped entries), `/7/8` (14), `/7/9` (9), `/7/10` (13), retrieved live 2026-12-25 (HTTP 200); verse boundaries/numbering cross-checked against SARIT TEI NSP 1941 per-verse records via vedicsamhita.in `/ayurveda/caraka/7/7` (80 records), `/7/8` (18), `/7/9` (18), `/7/10` (22), retrieved live 2026-12-25. Caraka.net token stream (IAST and Devanagari counts identical per chapter) aligned token-by-token to SARIT verse boundaries; pada breaks at SARIT danda positions. Translations/commentary not copied.

## Numbering / boundary decisions
- SARIT/NSP numbering adopted: KA.7 **80**, KA.8 **18**, KA.9 **18**, KA.10 **22** verses; caraka.net labels agree. No verse absent from caraka.net; **no SARIT supply needed**.
- **KA.9 source duplication:** caraka.net entry 7.9.11-13 duplicates vv.11 (second half)–13 verbatim (second copy beginning `turaṅgulakalpena`); duplicate omitted, first copy retained, noted on KA.9.11 (whose first token `cacaturaṅgulakalpena` vs SARIT `caturaṅgulakalpena` is retained as sourced and divergence-noted). Caraka.net token count after deduplication: 154 (SARIT 157).
- Straddled verses rejoined across caraka.net grouped entries per SARIT (e.g. KA.7.17, 20–21, 50–51; KA.8.8–9; KA.9.7–8, 9–11; KA.10.7, 12), each verse's pada lines following SARIT.
- KA.7.45 three pada lines retained as sourced (verse + `iti kalyāṇakaguḍaḥ` rubric line under one SARIT number), noted. KA.7.3 two double-danda lines under one SARIT number retained.
- Rubrics retained in Devanagari with ` --- `, stripped from transliteration, uncounted: *bhavataścātra* KA.7.75, *tatra ślokāḥ* KA.7.77 and KA.8.17, *tatra ślokau* KA.9.17 and KA.10.21 (summary verses classed Padya).
- Noted verses: KA.7 10, KA.8 6 (incl. Devanagari replacement characters in KA.8.17 `sauvīrake`, IAST intact, retained as sourced), KA.9 3, KA.10 3 — SARIT-divergence notes (caraka.net retained, none emended; all avagraha-spacing, e.g. KA.7.13 `goavyajāmahiṣī-` vs SARIT `go 'vyajāmahiṣī-`, KA.7.49 `pāṇḍvāmayealpeagnau` vs SARIT `pāṇḍvāmaye 'lpe 'gnau`, KA.8.9 `vāathavāañjalim` vs SARIT `vā 'thavā 'ñjalim`, KA.9.14 `droṇeapāṃ` vs SARIT `droṇe 'pāṃ`, KA.10.7 `matoalpaiśca` vs SARIT `mato 'lpaiśca`) plus rubric/boundary notes.
- Meter Gadya vv.1–2, generic Padya otherwise (not individually scanned).
- Fidelity: output token multiset = caraka.net token multiset minus stripped rubric tokens (KA.7: 638 caraka.net tokens vs 650 SARIT; KA.8: 148 vs 155; KA.9: 154 after deduplication vs 157; KA.10: 193 vs 195 — differences are SARIT avagraha token splits); no caraka.net token dropped or added otherwise.
- CSO cross-check not performed this batch (SARIT used as boundary source); live re-check queued, stated in files.
- Licensing flag in all four files (CSO CC BY-NC-SA vs repo CC-BY-SA-4.0; SARIT CC BY-SA 3.0; re-verify NSP/SARIT before verified/public).

## Validation
- `npm run manifest:update` → 111 chapter files, 8,725 shlokas indexed; kalpasthana 10/12.
- `npm run validate` → **PASS: Corpus valid (111 chapters, 8725 shlokas: 0 verified, 8725 draft) · Q-Bank valid (3 shards, 21 questions).**
- `node tests/run-tests.mjs` → **28 passed.**

## Gaps / next
- Draft only, no NSP print verification, generic Padya meters, no translation in these chapters. Divergence-noted verses, KA.7.45/KA.9.11 boundary shapes, and KA.8.17 replacement characters to spot-check against NSP print at verification pass.
- Held locally for Kalpasthana mega-landing. Files: chapter-07.json, chapter-08.json, chapter-09.json, chapter-10.json, data/manifest.json, data/qbank/manifest.json, this report.
- Next: KA.11 Saptala-Shankhini + KA.12 Danti-Dravanti closes Kalpasthana 12/12; then Siddhisthana (12) closes Charaka Samhita 120/120.
