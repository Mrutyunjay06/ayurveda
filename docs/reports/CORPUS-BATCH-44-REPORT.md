# Corpus Batch 44 Report — Charaka Chikitsasthana Ch. 18 (Kasa) + Ch. 19 (Atisara)

Date: 2026-12-25. Status: complete drafts, held locally for Chikitsasthana second-half landing (CH.16–30; not pushed).

## Chapters added
- `data/samhita/charaka/chikitsasthana/chapter-18.json` — Kasachikitsitadhyaya, **191/191** (3 Gadya vv.1, 2, 191; 188 Padya), IDs `CS.CI.18.<verse>`.
- `data/samhita/charaka/chikitsasthana/chapter-19.json` — Atisarachikitsitadhyaya, **123/123** (12 Gadya vv.1–10, 50, 123; 111 Padya), IDs `CS.CI.19.<verse>`.

Manifest: chikitsasthana (code **CI**, 30 chapters) now **19/30**. Corpus **6,206 → 6,520 shlokas**, 90 chapter files. Charaka 85/120 chapters.

## Method (SARIT-boundary alignment, as batches 36–43)
Mula from caraka.net API `/api/v1/chapter/6/18` (42 grouped entries) and `/6/19` (44 grouped entries), retrieved live 2026-12-25 (HTTP 200); verse boundaries/numbering cross-checked against SARIT TEI NSP 1941 per-verse records (vedicsamhita.in `/ayurveda/caraka/6/18` 191 records, `/6/19` 123 records, retrieved live 2026-12-25). Caraka.net `//` segment counts matched SARIT exactly (191 / 123); token streams aligned to SARIT boundaries. Translations/commentary not copied. No SARIT supply needed — no missing verses in either chapter.

## Boundary / rubric decisions
- *Iti* formula/type-name rubrics (at head of the following caraka.net segment) moved to the end of the preceding verse per SARIT numbering, retained in parentheses, uncounted: CH.18 vv.35 (*iti kaṇṭakārīghṛtam*), 38 (*iti pippalyādighṛtam*), 42 (*iti tryūṣaṇādyaṃ ghṛtam*), 46 (*iti rāsnāghṛtam*), 56 (*iti citrakādilehaḥ*), 62 (*ityagastyaharītakī*), 82 (*iti vātakāsacikitsā*), 107 (*iti pittakāsacikitsā*), 124 (*iti daśamūlādighṛtam*), 128 (*iti kaṇṭakārīghṛtam*), 129 (*iti kulatthādighṛtam*), 133 (*iti kaphajakāsacikitsā*), 148 (*iti kṣatajakāsacikitsā*), 160 (*iti dvipañcamūlādighṛtam*), 162 (*iti guḍūcyādighṛtam*), 169 (*iti harītakīlehaḥ*), 179 (*iti padmakādilehaḥ*); CH.19 vv.43 (*iti cāṅgerīghṛtam*), 44 (*iti gudabhraṃśe cavyādighṛtam*), 45 (*iti gudabhraṃśeanuvāsanam*, SARIT *gudabhraṃśe 'nuvāsanam*).
- CH.18 v.152 second line is parenthetical in both sources (*(hitaṃ … matam//)*); the closing parenthesis sits after the `//` in the caraka.net token stream and was attached to v.152 per SARIT, not left at the head of v.153.
- CH.19 prose type-closings retained in place as sourced, unparenthesised: v.6 (*…iti pittātisāraḥ*), v.9 (*…iti sannipātātisāraḥ*).
- Summary rubrics retained in Devanagari with ` --- `, stripped from transliteration, uncounted: CH.18 v.191 and CH.19 v.123 (*tatra ślokaḥ*, Gadya per SARIT).
- Noted verses: CH.18 33 verses, CH.19 20 verses carry notes — SARIT-divergence notes (caraka.net retained; all avagraha spacing, e.g. CH.18 v.3 *parayāanvitaḥ* vs SARIT *parayā 'nvitaḥ*, CH.19 v.1 *athātoatīsāra-* vs SARIT *athāto 'tīsāra-*, CH.19 v.64 *kṛṣṇamṛttikayāālipya* vs SARIT *kṛṣṇamṛttikayā++ālipya*) plus summary-rubric notes. No readings emended.
- Pada breaks from caraka.net danda positions; meter from SARIT prose/verse class (generic Padya otherwise, not individually scanned).
- Fidelity: output IAST token multiset = caraka.net source minus stripped summary-rubric tokens in transliteration (rubric parentheses and the v.152 closing-parenthesis placement excepted); Devanagari identical modulo danda conversion (`/`→`।`, `//`→`॥`) and the same rubric handling.
- CSO cross-check not performed this batch (SARIT used as boundary source); live re-check queued, stated in files.
- Licensing flag in both files (CSO CC BY-NC-SA vs repo CC-BY-SA-4.0; SARIT CC BY-SA 3.0; re-verify NSP/SARIT before verified/public).

## Validation
- `npm run manifest:update` → 90 chapter files, 6,520 shlokas indexed; chikitsasthana 19/30.
- `npm run validate` → **PASS: Corpus valid (90 chapters, 6520 shlokas: 0 verified, 6520 draft) · Q-Bank valid (3 shards, 21 questions).**
- `node tests/run-tests.mjs` → **28 passed.**

## Gaps / next
- Draft only, no NSP print verification, generic Padya meters, no translation. Divergence-noted verses to spot-check against NSP print at verification pass.
- Held locally for CH.16–30 landing. Files: chapter-18.json, chapter-19.json, data/manifest.json, data/qbank/manifest.json, this report.
- Next: CH.20 Chardi + CH.21 Visarpa onwards (second half CH.16–30).
