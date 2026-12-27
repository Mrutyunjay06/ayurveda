# Corpus Batch 39 Report — Charaka Chikitsasthana Ch. 8 (Rajayakshma) + Ch. 9 (Unmada)

Date: 2026-12-25. Status: complete drafts, held locally for Chikitsasthana first-half landing (CH.1–15; not pushed).

## Chapters added
- `data/samhita/charaka/chikitsasthana/chapter-08.json` — Rajayakshmachikitsitadhyaya, **191/191** (3 Gadya vv.1, 2, 190; 188 Padya), IDs `CS.CI.8.<verse>`.
- `data/samhita/charaka/chikitsasthana/chapter-09.json` — Unmadachikitsitadhyaya, **98/98** (8 Gadya vv.1, 2, 20–24, 98; 90 Padya), IDs `CS.CI.9.<verse>`.

Manifest: chikitsasthana (code **CI**, 30 chapters) now **9/30**. Corpus **4,659 → 4,948 shlokas**, 80 chapter files. Charaka 75/120 chapters.

## Method (SARIT-boundary alignment, as batches 36–38)
Mula from caraka.net API `/api/v1/chapter/6/8` (38 grouped entries) and `/6/9` (34 grouped entries), retrieved live 2026-12-25; verse boundaries/numbering cross-checked against SARIT TEI NSP 1941 per-verse records (vedicsamhita.in `/ayurveda/caraka/6/8` 191 records, `/6/9` 98 records, retrieved live 2026-12-25). Caraka.net `//` segment counts matched SARIT record counts exactly (191/191, 98/98); token streams aligned to SARIT boundaries. **Word-multiset fidelity exact: CH.8 1,466/1,466 and CH.9 909/909 Devanagari words, none added/dropped.** No verse required SARIT supply. Translations/commentary not copied.

## Boundary / rubric decisions
- *Iti* formula-name rubrics moved from following-verse prefix (caraka.net) to previous verse end per SARIT boundaries, retained in parentheses, uncounted: CH.8 vv.144 (*iti yavānīṣāḍavam*), 148 (*iti tālīśādyaṃ cūrṇaṃ guṭikāśca*); CH.9 vv.44 (*iti mahākalyāṇakaṃ ghṛtam*), 48 (*iti mahāpaiśācikaṃ ghṛtam*), 51 (*iti laśunādyaṃ ghṛtam*), 56 (*ityaparaṃ laśunādyaṃ ghṛtam*). CH.9 v.42 *iti kalyāṇakaṃ ghṛtam* is mid-verse in both sources and retained in place. Non-formula *iti* clauses (CH.8 vv.19, 32) retained in place per SARIT.
- Summary rubrics retained in Devanagari with ` --- `, stripped from transliteration, uncounted: CH.8 v.190 `tatra ślokau` and CH.9 v.98 `tatra ślokaḥ` (SARIT classes both prose; meter kept Gadya per SARIT). CH.9 v.20 `tadyathā---` list rubric retained in both scripts.
- **CH.8 v.191:** SARIT record contains only the first line (*nāmaheturasādhyatvaṃ…*); second line (*ityuktaḥ saṃgrahaḥ kṛtsno rājayakṣmacikitsite*) retained from caraka.net and flagged in verse notes for NSP print check.
- 20 verses per chapter carry notes: SARIT-divergence notes (caraka.net retained; almost all avagraha spacing, e.g. CH.8 v.45 *kāṃsoasatāpo* vs SARIT *kāṃso 'satāpo*, CH.9 v.9 *…aniloativṛddhaḥ* vs *…anilo 'tivṛddhaḥ*) plus summary-rubric notes. No readings emended.
- Pada breaks from caraka.net mid-danda (`/`) positions; meter from SARIT prose/verse class (generic Padya otherwise, not individually scanned).
- CSO cross-check not performed this batch (SARIT used as boundary source); live re-check queued, stated in files.
- Licensing flag in both files (CSO CC BY-NC-SA vs repo CC-BY-SA-4.0; SARIT CC BY-SA 3.0; re-verify NSP/SARIT before verified/public).

## Validation
- `npm run manifest:update` → 80 chapter files, 4,948 shlokas indexed; chikitsasthana 9/30.
- `npm run validate` → **PASS: Corpus valid (80 chapters, 4948 shlokas: 0 verified, 4948 draft) · Q-Bank valid (3 shards, 21 questions).**
- `node tests/run-tests.mjs` → **28 passed.**

## Gaps / next
- Draft only, no NSP print verification, generic Padya meters, no translation. CH.8 v.191 second line and divergence-noted verses to spot-check against NSP print at verification pass.
- Held locally for CH.1–15 landing. Files: chapter-08.json, chapter-09.json, data/manifest.json, data/qbank/manifest.json, this report.
- Next: CH.10 Apasmara + CH.11 Kshatakshina onwards.
