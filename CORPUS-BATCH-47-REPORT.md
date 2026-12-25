# Corpus Batch 47 Report — Charaka Chikitsasthana Ch. 24 (Madatyaya) + Ch. 25 (Dvivraniya)

Date: 2026-12-25. Status: complete drafts, held locally for Chikitsasthana second-half landing (CH.16–30; not pushed).

## Chapters added
- `data/samhita/charaka/chikitsasthana/chapter-24.json` — Madatyayachikitsitadhyaya, **211/211** (3 Gadya vv.1, 2, 207; 208 Padya), IDs `CS.CI.24.<verse>`.
- `data/samhita/charaka/chikitsasthana/chapter-25.json` — Dvivraniyachikitsitadhyaya, **121/121** (3 Gadya vv.1, 2, 120; 118 Padya), IDs `CS.CI.25.<verse>`.

Manifest: chikitsasthana (code **CI**, 30 chapters) now **25/30**. Corpus **7,031 → 7,363 shlokas**, 96 chapter files. Charaka 91/120 chapters.

## Method (SARIT-boundary alignment, as batches 36–46)
Mula from caraka.net API `/api/v1/chapter/6/24` (30 grouped entries) and `/6/25` (36 grouped entries), retrieved live 2026-12-25; verse boundaries/numbering cross-checked against SARIT TEI NSP 1941 per-verse records (vedicsamhita.in `/ayurveda/caraka/6/24` 211 records, `/6/25` 121 records, retrieved live 2026-12-25). Caraka.net token stream aligned to SARIT boundaries (token-level alignment, both scripts). Translations/commentary not copied.

## Boundary / rubric decisions
- **CH.24 vv.71–72 boundary:** caraka.net grouped entry 6.24.68-73 runs vv.71–72 together across the verse boundary (v.71 ends with a single danda inside the entry); split per SARIT, closing double danda supplied at v.71, noted at v.71 and in `source_edition`. No verses supplied from SARIT in either chapter — no verse absent/truncated in caraka.net.
- Summary rubrics retained in Devanagari with ` --- `, stripped from transliteration, uncounted: CH.24 v.207 (*tatra ślokāḥ*), CH.25 v.120 (*tatra ślokau*), both Gadya per SARIT. No iti formula rubrics in either chapter.
- Noted verses: CH.24 26 verses, CH.25 15 verses carry notes — SARIT-divergence notes (caraka.net retained; almost all avagraha spacing, e.g. CH.24.14 *upaviṣṭoathavā* vs SARIT *upaviṣṭo 'thavā*, CH.25.24 *śvetoavasannavartmāatisthūlavartmāatipiñjaraḥ* vs SARIT avagraha-split form; CH.24.4 SARIT *nirojastamasā++āviṣṭa-* with `++` lacuna marker, caraka.net plain) plus boundary/rubric notes. No readings emended.
- Pada breaks from caraka.net danda positions; meter from SARIT prose/verse class (generic Padya otherwise, not individually scanned).
- Fidelity: token multiset exact in both scripts modulo stripped summary-rubric tokens (2 IAST tokens each chapter) and the supplied closing danda at CH.24.71 (IAST 1688→1686, Devanagari 1688=1688; CH.25 IAST 924→922, Devanagari 924=924).
- CSO cross-check not performed this batch (SARIT used as boundary source); live re-check queued, stated in files.
- Licensing flag in both files (CSO CC BY-NC-SA vs repo CC-BY-SA-4.0; SARIT CC BY-SA 3.0; re-verify NSP/SARIT before verified/public).

## Validation
- `npm run manifest:update` → 96 chapter files, 7,363 shlokas indexed; chikitsasthana 25/30.
- `npm run validate` → **PASS: Corpus valid (96 chapters, 7363 shlokas: 0 verified, 7363 draft) · Q-Bank valid (3 shards, 21 questions).**
- `node tests/run-tests.mjs` → **28 passed.**

## Gaps / next
- Draft only, no NSP print verification, generic Padya meters, no translation. Divergence-noted verses and CH.24 v.71 boundary decision to spot-check against NSP print at verification pass.
- Held locally for CH.16–30 landing. Files: chapter-24.json, chapter-25.json, data/manifest.json, data/qbank/manifest.json, this report.
- Next: CH.26 Trimarmiya + CH.27 Urustambha onwards (second half CH.16–30).
