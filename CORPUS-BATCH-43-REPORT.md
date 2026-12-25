# Corpus Batch 43 Report — Charaka Chikitsasthana Ch. 16 (Panduroga) + Ch. 17 (Hikka-Shvasa)

Date: 2026-12-25. Status: complete drafts, held locally for Chikitsasthana second-half landing (CH.16–30; not pushed).

## Chapters added
- `data/samhita/charaka/chikitsasthana/chapter-16.json` — Pandurogachikitsitadhyaya, **139/139** (2 Gadya vv.1, 2; 137 Padya), IDs `CS.CI.16.<verse>`.
- `data/samhita/charaka/chikitsasthana/chapter-17.json` — Hikkashvasachikitsitadhyaya, **151/151** (3 Gadya vv.1, 2, 151; 148 Padya), IDs `CS.CI.17.<verse>`.

Manifest: chikitsasthana (code **CI**, 30 chapters) now **17/30**. Corpus **5,916 → 6,206 shlokas**, 88 chapter files. Charaka 83/120 chapters.

## Method (SARIT-boundary alignment, as batches 36–42)
Mula from caraka.net API `/api/v1/chapter/6/16` (40 grouped entries) and `/6/17` (38 grouped entries), retrieved live 2026-12-25 (HTTP 200); verse boundaries/numbering cross-checked against SARIT TEI NSP 1941 per-verse records (vedicsamhita.in `/ayurveda/caraka/6/16` 139 records, `/6/17` 151 records, retrieved live 2026-12-25). Caraka.net token streams aligned to SARIT boundaries (alignment ratios 0.957 / 0.956; all divergences avagraha spacing plus the two rubric placements below). Translations/commentary not copied. No SARIT supply needed — no missing verses in either chapter.

## Boundary / rubric decisions
- *Iti* formula/type-name rubrics retained in parentheses, uncounted: CH.16 vv.46 (*iti dāḍimādyaṃ ghṛtam*), 49 (*iti kaṭukādyaṃ ghṛtam*), 50 (*iti pathyāghṛtam*), 51 (*iti dantīghṛtam*), 52 (*iti drākṣāghṛtam*), 53 (*iti haridrādighṛtam*), 71 (*iti navāyasacūrṇam*), 77 and 105 (*iti maṇḍūravaṭakāḥ*), 87 (*iti yogarājaḥ*, mid-record: rubric between phala line and next formulation's first line, per SARIT numbering), 93 (*iti śilājatuvaṭakāḥ*, mid-record), 96 (*iti punarnavamaṇḍūram*), 102 (*iti dhātryavalehaḥ*, mid-record), 106 (*iti gauḍoariṣṭaḥ*, mid-record), 111 (*iti bījakāriṣṭaḥ*, mid-record), 114 (*iti dhātryariṣṭaḥ*, mid-record); CH.17 vv.26 (*iti mahāhikkā*), 30 (*iti gambhīrā hikkā*), 33 (*iti vyapetā hikkā*), 37 (*iti kṣudrahikkā*), 48 (*iti mahāśvāsaḥ*), 54 (*iti chinnaśvāsaḥ*), 62 (*iti tamakaśvāsaḥ*), 64 (*iti pratamakasaṃtamakaśvāsau*), 124 (*iti śaṭyādya cūrṇa*), 128 (*iti muktādyaṃ cūrṇam*), 144 (*iti tejovatyādighṛtam*), 145 (*iti manaḥśilādighṛtam*).
- **CH.17 rubric placement divergences (caraka.net retained, noted per-verse):** *iti śaṭyādya cūrṇa* after v.124 in caraka.net, absent from SARIT records; *iti manaḥśilādighṛtam* after v.145 in caraka.net, after v.146 in SARIT.
- Summary rubrics retained in Devanagari with ` --- `, stripped from transliteration, uncounted: CH.16 v.138 (*tatra ślokau*, mid-verse at second pada; v.139 is a three-pada summary verse, retained as sourced); CH.17 v.151 (*tatra ślokaḥ*, Gadya per SARIT).
- CH.16 v.1 opening *athā pāṇḍurogacikitsitaṃ* (not *athāto*) agrees in both sources, retained.
- Noted verses: CH.16 30 verses, CH.17 29 verses carry notes — SARIT-divergence notes (caraka.net retained; all avagraha spacing, e.g. CH.16 v.6 *soalparaktoalpamedasko* vs SARIT *so 'lparakto 'lpamedasko*, CH.17 v.64 *vardhateatyarthaṃ* vs SARIT *vardhate 'tyarthaṃ*) plus rubric notes. No readings emended.
- Pada breaks from caraka.net danda positions; meter from SARIT prose/verse class (generic Padya otherwise, not individually scanned).
- Fidelity: output IAST/Devanagari token multisets = caraka.net source minus stripped summary-rubric tokens in transliteration (parentheses and danda conversion excepted).
- CSO cross-check not performed this batch (SARIT used as boundary source); live re-check queued, stated in files.
- Licensing flag in both files (CSO CC BY-NC-SA vs repo CC-BY-SA-4.0; SARIT CC BY-SA 3.0; re-verify NSP/SARIT before verified/public).

## Validation
- `npm run manifest:update` → 88 chapter files, 6,206 shlokas indexed; chikitsasthana 17/30.
- `npm run validate` → **PASS: Corpus valid (88 chapters, 6206 shlokas: 0 verified, 6206 draft) · Q-Bank valid (3 shards, 21 questions).**
- `node tests/run-tests.mjs` → **28 passed.**

## Gaps / next
- Draft only, no NSP print verification, generic Padya meters, no translation. Divergence-noted verses and CH.17 rubric placements (vv.124, 145–146) to spot-check against NSP print at verification pass.
- Held locally for CH.16–30 landing. Files: chapter-16.json, chapter-17.json, data/manifest.json, data/qbank/manifest.json, this report.
- Next: CH.18 Kasa + CH.19 Atisara onwards (second half CH.16–30).
