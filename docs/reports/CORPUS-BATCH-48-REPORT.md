# Corpus Batch 48 Report — Charaka Chikitsasthana Ch. 26 (Trimarmiya) + Ch. 27 (Urustambha)

Date: 2026-12-25. Status: complete drafts, held locally for Chikitsasthana second-half landing (CH.16–30; not pushed).

## Chapters added
- `data/samhita/charaka/chikitsasthana/chapter-26.json` — Trimarmiyachikitsitadhyaya, **294/294** (4 Gadya vv.1, 2, 291, 294 per SARIT prose class; 290 Padya), IDs `CS.CI.26.<verse>`.
- `data/samhita/charaka/chikitsasthana/chapter-27.json` — Urustambhachikitsitadhyaya, **62/62** (3 Gadya vv.1, 2, 62; 59 Padya), IDs `CS.CI.27.<verse>`.

Manifest: chikitsasthana (code **CI**, 30 chapters) now **27/30**. Corpus **7,363 → 7,719 shlokas**, 98 chapter files. Charaka 93/120 chapters.

## Method (SARIT-boundary alignment, as batches 36–47)
Mula from caraka.net API `/api/v1/chapter/6/26` (59 grouped entries) and `/6/27` (13 grouped entries), retrieved live 2026-12-25; verse boundaries/numbering cross-checked against SARIT TEI NSP 1941 per-verse records (vedicsamhita.in `/ayurveda/caraka/6/26` 294 records, `/6/27` 62 records, retrieved live 2026-12-25). Caraka.net token stream aligned to SARIT boundaries (token-level alignment, both scripts). Translations/commentary not copied.

## Numbering decision / supplied verses
- SARIT/NSP numbering adopted: CH.26 **294** verses (caraka.net labels run to 288) and CH.27 **62** verses (caraka.net labels run to 61), consistent with earlier batches.
- **CH.26 nine verses absent from caraka.net, supplied from SARIT TEI NSP 1941 and flagged per-verse:** vv.27–31 (parenthetical eranda-taila passage closing udavarta chikitsa, incl. *ityudāvartacikitsā* rubric), vv.40–41 (parenthetical reto'bhighata mutrakrichhra), v.175 (mayura-ghrita variant verse), v.179 (pittaja shiroroga nasya verse). No verses supplied in CH.27 — its +1 count is a SARIT boundary split of material present in caraka.net.
- Summary rubrics retained in Devanagari with ` --- `, stripped from transliteration, uncounted: CH.26 v.291 (*bhavanti cātra*), CH.26 v.294 and CH.27 v.62 (*tatra ślokaḥ*).
- Iti formula/section rubrics parenthesised at verse end, uncounted (e.g. CH.26 *iti mūtrakṛcchranidānam*, *iti mahāmāyūraghṛtam*; CH.27 *ityaṣṭakaṭvaratailam*); supplied CH.26 v.31 rubric retained as sourced.
- Noted verses: CH.26 78 verses, CH.27 12 verses carry notes — SARIT-divergence notes (caraka.net retained; mostly avagraha spacing, e.g. CH.26.39 *eṣāaśmarī* vs SARIT *eṣā 'śmarī*, CH.26.178 *kāryoavapīḍaḥ* vs SARIT *kāryo 'vapīḍaḥ*) plus supply/rubric notes. No readings emended.
- Pada breaks from caraka.net danda positions; meter from SARIT prose/verse class (generic Padya otherwise, not individually scanned).
- Fidelity: every caraka.net normalized token present in output in both scripts, modulo stripped summary-rubric IAST tokens (CH.26: *bhavanti cātra*, *tatra ślokaḥ*; CH.27: *tatra ślokaḥ*); Devanagari token multiset exact. Supplied verses add SARIT tokens as flagged.
- CSO cross-check not performed this batch (SARIT used as boundary source); live re-check queued, stated in files.
- Licensing flag in both files (CSO CC BY-NC-SA vs repo CC-BY-SA-4.0; SARIT CC BY-SA 3.0; re-verify NSP/SARIT before verified/public).

## Validation
- `npm run manifest:update` → 98 chapter files, 7,719 shlokas indexed; chikitsasthana 27/30.
- `npm run validate` → **PASS: Corpus valid (98 chapters, 7719 shlokas: 0 verified, 7719 draft) · Q-Bank valid (3 shards, 21 questions).**
- `node tests/run-tests.mjs` → **28 passed.**

## Gaps / next
- Draft only, no NSP print verification, generic Padya meters, no translation. Supplied CH.26 verses (27–31, 40–41, 175, 179), divergence-noted verses, and SARIT-vs-caraka.net numbering (294/62 vs 288/61) to spot-check against NSP print at verification pass.
- Held locally for CH.16–30 landing. Files: chapter-26.json, chapter-27.json, data/manifest.json, data/qbank/manifest.json, this report.
- Next: CH.28 Vatavyadhi + CH.29 Vatarakta, then CH.30 Yonivyapat closes Chikitsasthana.
