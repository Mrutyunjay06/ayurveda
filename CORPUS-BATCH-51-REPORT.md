# Corpus Batch 51 Report — Charaka Kalpasthana Ch. 1–2 (Madanaphala, Jimutaka)

Date: 2026-12-25. Status: complete drafts, held locally for Kalpasthana mega-batch landing (not pushed).

## Chapters added
- `data/samhita/charaka/kalpasthana/chapter-01.json` — Madanakalpadhyaya, **30/30** (Gadya vv.1–26; Padya vv.27–30), IDs `CS.KA.1.<verse>`.
- `data/samhita/charaka/kalpasthana/chapter-02.json` — Jimutakakalpadhyaya, **15/15** (Gadya vv.1–2; Padya vv.3–15), IDs `CS.KA.2.<verse>`.

Manifest: kalpasthana (id `kalpasthana`, code **KA**, 12 chapters) now **2/12**. Corpus **8,473 → 8,518 shlokas**, 103 chapter files. Charaka 98/120 chapters (Sutra 30/30, Nidana 8/8, Vimana 8/8, Sharira 8/8, Indriya 12/12, Chikitsa 30/30, Kalpa 2/12; Siddhi 12 remain after Kalpa).

## Method (SARIT-boundary alignment, as batches 36–50)
Mula from caraka.net API `/api/v1/chapter/7/1` (28 grouped entries) and `/7/2` (10 grouped entries), retrieved live 2026-12-25 (HTTP 200); verse boundaries/numbering cross-checked against SARIT TEI NSP 1941 per-verse records (vedicsamhita.in `/ayurveda/caraka/7/1` 30 records, `/7/2` 15 records, retrieved live 2026-12-25). Grouped entries split at `//` per SARIT numbering (KA.1.28–30; KA.2.5–7, 8–10, 14–15); prose entries with internal `//` closures kept as single numbered verses per SARIT. Translations/commentary not copied.

## Numbering decision / supplied verses
- SARIT/NSP numbering adopted: KA.1 **30** verses, KA.2 **15** verses; caraka.net labels agree.
- **KA.1.2 absent from caraka.net** (source row repeats the opening formula of 7.1.1; Sanskrit not transcribed) — supplied Devanagari + IAST (*iti ha smāha bhagavānātreyaḥ*) from SARIT TEI NSP 1941 via vedicsamhita.in, flagged in verse note, per-verse `source_edition`, and chapter `source_edition`; re-verify against NSP 1941 print. Same treatment as VI.7.8 / SA.2.8 / IN.11.29.
- KA.2: no verse absent from caraka.net; no SARIT supply needed.
- Summary rubrics retained in Devanagari with ` --- `, stripped from transliteration, uncounted: *tatra ślokāḥ* KA.1.28, *tatra ślokau* KA.2.14 (both verses classed Padya; SARIT prose class there reflects the rubric).
- KA.1.14 internal mantra separator `---` retained as sourced in both scripts (not a summary rubric).
- Noted verses: KA.1 7 verses, KA.2 6 verses — SARIT-divergence notes (caraka.net retained, none emended; mostly avagraha spacing, e.g. KA.1.3 *upadekṣyāmoagniveśa* vs SARIT *upadekṣyāmo 'gniveśa*; corrupt readings retained: KA.2.9 `198guḍūcyā`, KA.1.14 `vāāturaṃ` vs SARIT `vā++āturaṃ`, KA.2.10 `athavāāragvadhādīnāṃ` vs SARIT `athavā++āragvadhādīnāṃ`) plus rubric/supply notes.
- Pada breaks from caraka.net danda positions (Padya split at danda; Gadya single line-level break); meter from SARIT prose/verse class (generic Padya otherwise, not individually scanned).
- Fidelity: output IAST token multiset = caraka.net token multiset minus 2 stripped summary-rubric tokens per chapter (KA.1: 490 → 488, excl. supplied v.2; KA.2: 127 → 125). No caraka.net token dropped or added otherwise.
- CSO cross-check not performed this batch (SARIT used as boundary source); live re-check queued, stated in files.
- Licensing flag in both files (CSO CC BY-NC-SA vs repo CC-BY-SA-4.0; SARIT CC BY-SA 3.0; re-verify NSP/SARIT before verified/public).

## Validation
- `npm run manifest:update` → 103 chapter files, 8,518 shlokas indexed; kalpasthana 2/12.
- `npm run validate` → **PASS: Corpus valid (103 chapters, 8518 shlokas: 0 verified, 8518 draft) · Q-Bank valid (3 shards, 21 questions).**
- `node tests/run-tests.mjs` → **28 passed.**

## Gaps / next
- Draft only, no NSP print verification, generic Padya meters, no translation in these chapters. Divergence-noted verses, rubric placements, and supplied KA.1.2 to spot-check against NSP print at verification pass.
- Held locally for Kalpasthana mega-landing. Files: chapter-01.json, chapter-02.json, data/manifest.json, data/qbank/manifest.json, this report.
- Next: KA.3 Ikshvaku + KA.4 Dhamargava, accumulating to Kalpasthana 12/12; then Siddhisthana (12) closes Charaka Samhita 120/120.
