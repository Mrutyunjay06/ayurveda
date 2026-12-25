# Corpus Batch 45 Report — Charaka Chikitsasthana Ch. 20 (Chardi) + Ch. 21 (Visarpa)

Date: 2026-12-25. Status: complete drafts, held locally for Chikitsasthana second-half landing (CH.16–30; not pushed).

## Chapters added
- `data/samhita/charaka/chikitsasthana/chapter-20.json` — Chardichikitsitadhyaya, **48/48** (3 Gadya vv.1, 2, 48; 45 Padya), IDs `CS.CI.20.<verse>`.
- `data/samhita/charaka/chikitsasthana/chapter-21.json` — Visarpachikitsitadhyaya, **146/146** (12 Gadya vv.1, 2, 30, 32, 34, 36, 38–42, 144; 134 Padya), IDs `CS.CI.21.<verse>`.

Manifest: chikitsasthana (code **CI**, 30 chapters) now **21/30**. Corpus **6,520 → 6,714 shlokas**, 92 chapter files. Charaka 87/120 chapters.

## Method (SARIT-boundary alignment, as batches 36–44)
Mula from caraka.net API `/api/v1/chapter/6/20` (21 grouped entries) and `/6/21` (32 grouped entries), retrieved live 2026-12-25 (HTTP 200); verse boundaries/numbering cross-checked against SARIT TEI NSP 1941 per-verse records (vedicsamhita.in `/ayurveda/caraka/6/20` 48 records, `/6/21` 146 records, retrieved live 2026-12-25). Caraka.net token stream aligned to SARIT boundaries. Translations/commentary not copied.

## Boundary / rubric decisions
- **CH.20 v.5 absent from caraka.net** (entry 6.20.4-5 contains v.4 only; caraka.net yields 47 `//` segments vs SARIT 48) — supplied Devanagari+IAST from SARIT TEI NSP 1941 via vedicsamhita.in, flagged in verse notes and `source_edition`, same treatment as VI.7.8/SA.2.8/CH.6.61.
- CH.21 caraka.net yields 149 `//` segments vs SARIT 146: triple-slash (`///`) splits at vv.68 (after *cikitsitam*) and 98 (after *pralepanam*) rejoined per SARIT numbering, noted per-verse; the trailing *iti granthivisarpacikitsā* segment retained in parentheses at end of v.138, uncounted.
- Prose type-closings retained in place as sourced, unparenthesised: CH.21 vv.30 (*iti vātavisarpaḥ*), 32 (*iti pittavisarpaḥ*), 34 (*iti śleṣmavisarpaḥ*), 41 (*iti sannipātavisarpam…*).
- Summary rubrics retained in Devanagari with ` --- `, stripped from transliteration, uncounted: CH.20 v.48 (*tatra ślokaḥ*, Gadya per SARIT), CH.21 v.144 (*tatra ślokāḥ*, Gadya per SARIT).
- Noted verses: CH.20 16 verses, CH.21 22 verses carry notes — SARIT-divergence notes (caraka.net retained; mostly avagraha spacing, e.g. CH.20 v.3 *śiṣyoatrijamagniveśaḥ* vs SARIT *śiṣyo 'trijamagniveśaḥ*, CH.21 v.11 *parisarpoathavā* vs SARIT *parisarpo 'thavā*) plus supply/rubric/rejoin notes. No readings emended.
- Pada breaks from caraka.net danda positions; meter from SARIT prose/verse class (generic Padya otherwise, not individually scanned).
- Fidelity: output token multiset = caraka.net source plus supplied CH.20 v.5 tokens, minus stripped summary-rubric tokens in transliteration (rubric parentheses excepted); Devanagari identical modulo danda conversion (`/`→`।`, `//`→`॥`) and the same rubric handling.
- CSO cross-check not performed this batch (SARIT used as boundary source); live re-check queued, stated in files.
- Licensing flag in both files (CSO CC BY-NC-SA vs repo CC-BY-SA-4.0; SARIT CC BY-SA 3.0; re-verify NSP/SARIT before verified/public).

## Validation
- `npm run manifest:update` → 92 chapter files, 6,714 shlokas indexed; chikitsasthana 21/30.
- `npm run validate` → **PASS: Corpus valid (92 chapters, 6714 shlokas: 0 verified, 6714 draft) · Q-Bank valid (3 shards, 21 questions).**
- `node tests/run-tests.mjs` → **28 passed.**

## Gaps / next
- Draft only, no NSP print verification, generic Padya meters, no translation. Divergence-noted verses and supplied CH.20 v.5 to spot-check against NSP print at verification pass.
- Held locally for CH.16–30 landing. Files: chapter-20.json, chapter-21.json, data/manifest.json, data/qbank/manifest.json, this report.
- Next: CH.22 Trishna + CH.23 Visha onwards (second half CH.16–30).
