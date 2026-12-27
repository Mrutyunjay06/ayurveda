# Corpus Batch 42 Report — Charaka Chikitsasthana Ch. 14 (Arsha) + Ch. 15 (Grahani)

Date: 2026-12-25. Status: complete drafts, held locally for Chikitsasthana first-half landing (CH.1–15; not pushed).

## Chapters added
- `data/samhita/charaka/chikitsasthana/chapter-14.json` — Arshaschikitsitadhyaya, **255/255** (15 Gadya vv.1, 2, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 17, 18, 249; 240 Padya), IDs `CS.CI.14.<verse>`.
- `data/samhita/charaka/chikitsasthana/chapter-15.json` — Grahanidoshachikitsitadhyaya, **249/249** (3 Gadya vv.1, 2, 244; 246 Padya), IDs `CS.CI.15.<verse>`.

Manifest: chikitsasthana (code **CI**, 30 chapters) now **15/30** — first half complete. Corpus **5,412 → 5,916 shlokas**, 86 chapter files. Charaka 81/120 chapters.

## Chikitsasthana CH.1–15 totals
Ch.1 Rasayana 234, Ch.2 Vajikarana 169, Ch.3 Jvara 346, Ch.4 Raktapitta 111, Ch.5 Gulma 189, Ch.6 Prameha 61, Ch.7 Kushtha 180, Ch.8 Rajayakshma 191, Ch.9 Unmada 98, Ch.10 Apasmara 68, Ch.11 Kshatakshina 97, Ch.12 Shvayathu 103, Ch.13 Udara 196, Ch.14 Arsha 255, Ch.15 Grahani 249 — **2,547 verses, 15/15 first half**.

## Method (SARIT-boundary alignment, as batches 36–41)
Mula from caraka.net API `/api/v1/chapter/6/14` (48 grouped entries) and `/6/15` (56 grouped entries), retrieved live 2026-12-25 (HTTP 200); verse boundaries/numbering cross-checked against SARIT TEI NSP 1941 per-verse records (vedicsamhita.in `/ayurveda/caraka/6/14` 255 records, `/6/15` 249 records, retrieved live 2026-12-25). Caraka.net token streams aligned to SARIT boundaries. Translations/commentary not copied.

## Source defects and SARIT supply (flagged per-verse)
- **CH.15 vv.244–249**: summary verses absent from caraka.net chapter entries (its grouped entries end at v.243; the six verses appear only in its colophon entry, IAST only). Supplied Devanagari + IAST from SARIT TEI NSP 1941, noted at each verse; v.244 `tatra ślokāḥ` rubric retained in Devanagari with ` --- `, stripped from transliteration.
- **CH.14 v.8**: caraka.net readings *ābhibastivaṃkṣaṇoddeśe* and *ikārānupajanayanti* retained against SARIT *nābhibasti-* and *vikārān-*, noted (apparent dropped initial consonants in caraka.net; not emended).
- No other missing material; alignment otherwise exact apart from avagraha spacing.

## Boundary / rubric decisions
- *Iti* formula-name rubrics retained in parentheses, uncounted: CH.14 vv.75 (*iti takrāriṣṭaḥ*), 147 (*iti dantyariṣṭaḥ*), 152 (*iti phalāriṣṭaḥ*), 157 (*iti dvitīyaphalāriṣṭaḥ*), 168 (*iti kanakāriṣṭaḥ*), 192 (*iti kuṭajādirasakriyā*), 228 (*iti picchābastiḥ* — caraka.net places it after v.228, SARIT after v.229; retained at caraka.net position, noted at vv.228–229), 233 (*iti hrīverādighṛtam*), 242 (*iti suniṣaṇṇakacāṅgerīghṛtam*); CH.15 vv.86, 87, 93, 97, 110, 121, 128, 131, 133, 140, 149, 155, 159, 162, 167, 172, 185, 187, 194 (*iti pañcamakṣāraḥ*, mid-verse).
- Summary rubrics retained in Devanagari with ` --- `, stripped from transliteration, uncounted: CH.14 vv.12, 15, 18 (*bhavataścātra*, Gadya per SARIT), 243 (*bhavanti cātra*), 249 (*tatra ślokāḥ*, Gadya per SARIT); CH.15 v.244 (*tatra ślokāḥ*, Gadya per SARIT). CH.15 v.235 mid-verse *bhavanti cātra---* retained in both scripts as sourced, noted.
- Noted verses: CH.14 53 verses, CH.15 65 verses carry notes — SARIT-divergence notes (caraka.net retained; almost all avagraha spacing, e.g. CH.14 v.1 *athātoarśaś-* vs SARIT *athāto 'rśaś-*, CH.15 v.206 *mandeagnau* vs SARIT *mande 'gnau*) plus supplied-material and rubric notes. No readings emended.
- Pada breaks from caraka.net danda positions; meter from SARIT prose/verse class (generic Padya otherwise, not individually scanned).
- Fidelity: CH.14 output IAST token multiset = caraka.net source minus stripped summary-rubric tokens; CH.15 = caraka.net source plus SARIT-supplied vv.244–249 (minus v.244 rubric in transliteration).
- CSO cross-check not performed this batch (SARIT used as boundary source); live re-check queued, stated in files.
- Licensing flag in both files (CSO CC BY-NC-SA vs repo CC-BY-SA-4.0; SARIT CC BY-SA 3.0; re-verify NSP/SARIT before verified/public).

## Validation
- `npm run manifest:update` → 86 chapter files, 5,916 shlokas indexed; chikitsasthana 15/30.
- `npm run validate` → **PASS: Corpus valid (86 chapters, 5916 shlokas: 0 verified, 5916 draft) · Q-Bank valid (3 shards, 21 questions).**
- `node tests/run-tests.mjs` → **28 passed.**

## Gaps / next
- Draft only, no NSP print verification, generic Padya meters, no translation. Supplied verses (CH.15.244–249) and divergence-noted verses (esp. CH.14.8) to spot-check against NSP print at verification pass.
- Held locally for CH.1–15 landing. Files: chapter-14.json, chapter-15.json, data/manifest.json, data/qbank/manifest.json, this report.
- Next: CH.16 Panduroga + CH.17 Hikka-Shvasa onwards (second half CH.16–30).
