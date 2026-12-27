# Corpus Batch 41 Report — Charaka Chikitsasthana Ch. 12 (Shvayathu) + Ch. 13 (Udara)

Date: 2026-12-25. Status: complete drafts, held locally for Chikitsasthana first-half landing (CH.1–15; not pushed).

## Chapters added
- `data/samhita/charaka/chikitsasthana/chapter-12.json` — Shvayathuchikitsitadhyaya, **103/103** (3 Gadya vv.1, 2, 103; 100 Padya), IDs `CS.CI.12.<verse>`.
- `data/samhita/charaka/chikitsasthana/chapter-13.json` — Udarachikitsitadhyaya, **196/196** (15 Gadya vv.1, 2, 25, 28, 31, 34, 37, 38, 41, 44, 47, 48, 49, 50, 195; 181 Padya), IDs `CS.CI.13.<verse>`.

Manifest: chikitsasthana (code **CI**, 30 chapters) now **13/30**. Corpus **5,113 → 5,412 shlokas**, 84 chapter files. Charaka 79/120 chapters.

## Method (SARIT-boundary alignment, as batches 36–40)
Mula from caraka.net API `/api/v1/chapter/6/12` (52 grouped entries) and `/6/13` (44 grouped entries), retrieved live 2026-12-25 (HTTP 200); verse boundaries/numbering cross-checked against SARIT TEI NSP 1941 per-verse records (vedicsamhita.in `/ayurveda/caraka/6/12` 103 records, `/6/13` 196 records, retrieved live 2026-12-25). Caraka.net token streams aligned to SARIT boundaries. Translations/commentary not copied.

## Source defects and SARIT supply (flagged per-verse)
- **CH.12 v.8**: caraka.net repeats v.7's second half (*bāhyāstvaco dūṣayitā…sarvārdhagātrāvayavāśritatvāt*, 7 tokens) in place of v.8. Duplicate omitted; v.8 mula (*bāhyāḥ sirāḥ prāpya yadā kaphāsṛkpittāni…śvayathuṃ karoti*) supplied Devanagari + IAST from SARIT TEI NSP 1941, noted at v.8.
- **CH.13 v.118**: word *śānte* absent in caraka.net; supplied from SARIT, noted.
- **CH.13 v.146 second half + whole v.147**: absent in caraka.net (jumps from v.146 first half to v.148); supplied from SARIT, noted at vv.146–147. SARIT v.146 ends single danda; double danda supplied per chapter convention, noted.
- **CH.13 v.124**: caraka.net-only mid-verse rubric *Iति पटोलाद्य चूर्ण* (Latin I, absent in SARIT) retained parenthetically as sourced, uncounted, noted.

## Boundary / rubric decisions
- *Iti* formula-name rubrics retained in parentheses, uncounted: CH.12 vv.31 (*iti gaṇḍīrādyariṣṭaḥ*), 38 (*iti punarnavādyariṣṭaḥ*), 40 (*iti triphalādyariṣṭaḥ*), 46 (*iti kṣāraguḍikā*), 49 (*iti śilājatuprayogaḥ*), 52 (*iti kaṃsaharītakī*), 59 (*iti citrakaghṛtam*); CH.13 vv.124 (above), 133 (*iti nārāyaṇacūrṇam*, mid-verse), 137 (*iti hapuṣādyaṃ cūrṇam*, mid-verse), 138 (*iti nīlinyādyaṃ cūrṇam*, mid-verse), 140 (*iti snuhīkṣīraghṛtam*).
- Summary rubrics retained in Devanagari with ` --- `, stripped from transliteration, uncounted: CH.12 v.103 `tatra ślokaḥ`, CH.13 v.50 `bhavanti cātra` (SARIT classes v.50 prose; meter Gadya per SARIT), CH.13 v.195 `tatra ślokau` (Gadya per SARIT).
- Noted verses: CH.12 28 verses, CH.13 39 verses carry notes — SARIT-divergence notes (caraka.net retained; almost all avagraha spacing, e.g. CH.12 v.7 *dūṣayitāabhighātaḥ* vs SARIT *dūṣayitā 'bhighātaḥ*, CH.13 v.10 *mandeagnau* vs SARIT *mande 'gnau*) plus supplied-material and rubric notes. No readings emended.
- Pada breaks from caraka.net mid-danda (`/`) positions; meter from SARIT prose/verse class (generic Padya otherwise, not individually scanned).
- CSO cross-check not performed this batch (SARIT used as boundary source); live re-check queued, stated in files.
- Licensing flag in both files (CSO CC BY-NC-SA vs repo CC-BY-SA-4.0; SARIT CC BY-SA 3.0; re-verify NSP/SARIT before verified/public).

## Validation
- `npm run manifest:update` → 84 chapter files, 5,412 shlokas indexed; chikitsasthana 13/30.
- `npm run validate` → **PASS: Corpus valid (84 chapters, 5412 shlokas: 0 verified, 5412 draft) · Q-Bank valid (3 shards, 21 questions).**
- `node tests/run-tests.mjs` → **28 passed.**

## Gaps / next
- Draft only, no NSP print verification, generic Padya meters, no translation. Supplied verses (CH.12.8, CH.13.146b–147) and divergence-noted verses to spot-check against NSP print at verification pass.
- Held locally for CH.1–15 landing. Files: chapter-12.json, chapter-13.json, data/manifest.json, data/qbank/manifest.json, this report.
- Next: CH.14 Arsha + CH.15 Grahani onwards.
