# Corpus Batch 40 Report — Charaka Chikitsasthana Ch. 10 (Apasmara) + Ch. 11 (Kshatakshina)

Date: 2026-12-25. Status: complete drafts, held locally for Chikitsasthana first-half landing (CH.1–15; not pushed).

## Chapters added
- `data/samhita/charaka/chikitsasthana/chapter-10.json` — Apasmarachikitsitadhyaya, **68/68** (3 Gadya vv.1, 2, 67; 65 Padya), IDs `CS.CI.10.<verse>`.
- `data/samhita/charaka/chikitsasthana/chapter-11.json` — Kshatakshinachikitsitadhyaya, **97/97** (3 Gadya vv.1, 2, 96; 94 Padya), IDs `CS.CI.11.<verse>`.

Manifest: chikitsasthana (code **CI**, 30 chapters) now **11/30**. Corpus **4,948 → 5,113 shlokas**, 82 chapter files. Charaka 77/120 chapters.

## Method (SARIT-boundary alignment, as batches 36–39)
Mula from caraka.net API `/api/v1/chapter/6/10` (22 grouped entries) and `/6/11` (26 grouped entries), retrieved live 2026-12-25 (HTTP 200); verse boundaries/numbering cross-checked against SARIT TEI NSP 1941 per-verse records (vedicsamhita.in `/ayurveda/caraka/6/10` 68 records, `/6/11` 97 records, retrieved live 2026-12-25). Caraka.net token streams aligned to SARIT boundaries. **Word-multiset fidelity exact: CH.10 499/499 and CH.11 779/779 Devanagari words, none added/dropped** (summary-rubric `श्लोकौ---` spacing and parenthetical rubric punctuation aside). No verse required SARIT supply. Translations/commentary not copied.

## Boundary / rubric decisions
- Half-verse boundary per SARIT: CH.10 v.4 is the single pada *vibhrāntabahudoṣāṇāmahitāśucibhojanāt*; v.5 begins *cintākāmabhayakrodha…*. Caraka.net grouped entries straddling SARIT boundaries were split at token level accordingly.
- *Iti* formula-name rubrics retained in parentheses at previous verse end per SARIT boundaries, uncounted: CH.10 vv.17 (*iti pañcagavyaṃ ghṛtam*), 24 (*iti mahāpañcagavyaṃ ghṛtam*); CH.11 vv.24 (*ityelādiguṭikā*), 43 (*ityamṛtaprāśaghṛtam*), 47 (*iti śvadaṃṣṭrādighṛtam*), 55 (*iti sarpirguḍāḥ*), 61 (*iti dvitīyasarpirguḍāḥ*), 65 (*iti tṛtīyāḥ sarpirguḍāḥ*), 69 (*iti caturthasarpirguḍāḥ*), 77 (*iti pañcamasarpirmodakāḥ*), 87 (*iti saindhavādicūrṇam*), 90 (*iti ṣāḍavaḥ*).
- Summary rubrics retained in Devanagari with ` --- `, stripped from transliteration, uncounted: CH.10 v.67 and CH.11 v.96 `tatra ślokau` (SARIT classes both prose; meter kept Gadya per SARIT).
- Noted verses: CH.10 7 verses, CH.11 20 verses carry notes — SARIT-divergence notes (caraka.net retained; almost all avagraha spacing, e.g. CH.10 v.1 *athātoapasmāra-* vs SARIT *athāto 'pasmāra-*, CH.11 v.4 *dhanuṣāāyasyatoatyarthaṃ* vs SARIT *dhanuṣa++āyasyato 'tyarthaṃ*) plus summary-rubric notes. No readings emended.
- Pada breaks from caraka.net mid-danda (`/`) positions; meter from SARIT prose/verse class (generic Padya otherwise, not individually scanned).
- CSO cross-check not performed this batch (SARIT used as boundary source); live re-check queued, stated in files.
- Licensing flag in both files (CSO CC BY-NC-SA vs repo CC-BY-SA-4.0; SARIT CC BY-SA 3.0; re-verify NSP/SARIT before verified/public).

## Validation
- `npm run manifest:update` → 82 chapter files, 5,113 shlokas indexed; chikitsasthana 11/30.
- `npm run validate` → **PASS: Corpus valid (82 chapters, 5113 shlokas: 0 verified, 5113 draft) · Q-Bank valid (3 shards, 21 questions).**
- `node tests/run-tests.mjs` → **28 passed.**

## Gaps / next
- Draft only, no NSP print verification, generic Padya meters, no translation. Divergence-noted verses to spot-check against NSP print at verification pass.
- Held locally for CH.1–15 landing. Files: chapter-10.json, chapter-11.json, data/manifest.json, data/qbank/manifest.json, this report.
- Next: CH.12 Shvayathu + CH.13 Udara onwards.
