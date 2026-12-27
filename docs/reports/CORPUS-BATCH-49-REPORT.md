# Corpus Batch 49 Report — Charaka Chikitsasthana Ch. 28 (Vatavyadhi) + Ch. 29 (Vatashonita/Vatarakta)

Date: 2026-12-25. Status: complete drafts, held locally for Chikitsasthana second-half landing (CH.16–30; not pushed).

## Chapters added
- `data/samhita/charaka/chikitsasthana/chapter-28.json` — Vatavyadhichikitsitadhyaya, **249/249** (3 Gadya vv.1, 2, 248 per SARIT prose class; 246 Padya), IDs `CS.CI.28.<verse>`.
- `data/samhita/charaka/chikitsasthana/chapter-29.json` — Vatashonitachikitsitadhyaya, **165/165** (3 Gadya vv.1, 2, 163; 162 Padya), IDs `CS.CI.29.<verse>`. Note: chapter title in both sources is Vatashonita (= Vatarakta).

Manifest: chikitsasthana (code **CI**, 30 chapters) now **29/30**. Corpus **7,719 → 8,133 shlokas**, 100 chapter files. Charaka 95/120 chapters.

## Method (SARIT-boundary alignment, as batches 36–48)
Mula from caraka.net API `/api/v1/chapter/6/28` (48 grouped entries) and `/6/29` (28 grouped entries), retrieved live 2026-12-25; verse boundaries/numbering cross-checked against SARIT TEI NSP 1941 per-verse records (vedicsamhita.in `/ayurveda/caraka/6/28` 249 records, `/6/29` 165 records, retrieved live 2026-12-25). Caraka.net token stream aligned to SARIT boundaries (character-level alignment, normalized IAST; ratios 0.997 / 0.989). Translations/commentary not copied.

## Numbering decision / supplied verses
- SARIT/NSP numbering adopted: CH.28 **249** verses (caraka.net labels run to 249) and CH.29 **165** verses (caraka.net labels run to 162), consistent with earlier batches.
- **CH.28 v.245 third pāda absent from caraka.net** (entry ends at *pittāvṛte tu pittaghnairmārutasyāvirodhibhiḥ/*), supplied from SARIT TEI NSP 1941 (*kaphāvṛte kaphaghnaistu mārutasyānulomanaiḥ*) and flagged per-verse. No whole verse absent in CH.28.
- **CH.29 vv.163–165 (summary verses, *tatra ślokāḥ*) absent from caraka.net, supplied from SARIT TEI NSP 1941 and flagged per-verse.**
- Summary rubrics retained in Devanagari with ` --- `, stripped from transliteration, uncounted: CH.28 v.248 (*tatra ślokau*), CH.29 v.163 (*tatra ślokāḥ*).
- Iti formula rubrics parenthesised, uncounted: CH.28 at verse end vv.164 (*ityamṛtādyaṃ tailam*), 166 (*iti rāsnātailam*), 169 (*iti mūlakādyaṃ tailam*), 171 (*iti vṛṣamūlāditailam*); mid-verse in place per SARIT numbering vv.157 (*iti balātailam*), 176 (*iti mūlakatailam*). CH.29 at verse end vv.60 (*iti pārūṣakaṃ ghṛtam*), 95, 102, 109, 113, 118, 120, 123; mid-verse v.115 (*iti khuḍḍūkapadmakaṃ tailam*).
- Parenthetical half-verses retained as sourced: CH.28 vv.38, 45, 157, 164, 199; half-verses as numbered retained vv.172, 189 (noted).
- Noted verses: CH.28 75 verses, CH.29 38 verses carry notes — SARIT-divergence notes (caraka.net retained; mostly avagraha spacing, e.g. CH.28.19-type joins and CH.28.248 *vṛtoavṛtaśca* vs SARIT *vṛto 'vṛtaśca*) plus supply/rubric notes. No readings emended.
- Pada breaks from caraka.net danda positions; meter from SARIT prose/verse class (generic Padya otherwise, not individually scanned).
- Fidelity: output IAST token multiset = caraka.net token multiset plus supplied tokens (CH.28: 3 tokens of v.245c; CH.29: 31 tokens of vv.163–165) minus stripped summary-rubric tokens (CH.28 *tatra ślokau*). No caraka.net token dropped or added otherwise.
- CSO cross-check not performed this batch (SARIT used as boundary source); live re-check queued, stated in files.
- Licensing flag in both files (CSO CC BY-NC-SA vs repo CC-BY-SA-4.0; SARIT CC BY-SA 3.0; re-verify NSP/SARIT before verified/public).

## Validation
- `npm run manifest:update` → 100 chapter files, 8,133 shlokas indexed; chikitsasthana 29/30.
- `npm run validate` → **PASS: Corpus valid (100 chapters, 8133 shlokas: 0 verified, 8133 draft) · Q-Bank valid (3 shards, 21 questions).**
- `node tests/run-tests.mjs` → **28 passed.**

## Gaps / next
- Draft only, no NSP print verification, generic Padya meters, no translation. Supplied material (CH.28 v.245 third pāda; CH.29 vv.163–165), divergence-noted verses, and SARIT-vs-caraka.net numbering (CH.29 165 vs 162) to spot-check against NSP print at verification pass.
- Held locally for CH.16–30 landing. Files: chapter-28.json, chapter-29.json, data/manifest.json, data/qbank/manifest.json, this report.
- Next: CH.30 Yonivyapat closes Chikitsasthana 30/30.
