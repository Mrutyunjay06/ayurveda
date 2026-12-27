# Corpus Batch 35 Report — Charaka Chikitsasthana Ch. 1 (Rasayana)

Date: 2026-12-25. Status: complete draft, held locally for Chikitsasthana first-half landing (CH.1–15; not pushed).

## Chapter added
- `data/samhita/charaka/chikitsasthana/chapter-01.json` — Rasayanadhyaya, **234/234** (30 Gadya, 204 Padya), IDs `CS.CI.1.<pada>-<verse>`, verse_number `<pada>.<verse>`.

Manifest: chikitsasthana (code **CI**, 30 chapters) now **1/30**. Corpus **3,369 → 3,603 shlokas**, 72 chapter files. Charaka 67/120 chapters.

## Pada decision
CH.1 (and CH.2) have four padas each in SARIT/NSP. Kept as **single chapter** per manifest (30 chapters), pada preserved in ID/verse_number (`CS.CI.1.1-1` … `CS.CI.1.4-64`; hyphen because validator canonical pattern `CS.<STHANA>.<adhyaya>.<ref>` rejects a fifth dotted segment). Pada sizes: 1 Abhayamalakiya 81, 2 Pranakamiya 23, 3 Karapracitiya 66, 4 Ayurveda Samutthaniya 64 = 234.

## Provenance
- Mula only from caraka.net API `/api/v1/chapter/6/1` (76 grouped pada-numbered entries → 234 verses), live HTTP 200, 2026-12-25. Translations/commentary not copied.
- Count 234 per SARIT TEI NSP 1941 via nighantu.ageayurveda.com `/text/charaka-samhita/cikitsasthana/1/` (live, "234 verses"); per-verse SARIT records via vedicsamhita.in `/ayurveda/caraka/6/1` (234 records, pada counts 81/23/66/64) used for boundary/divergence checks.
- **Deviation, flagged:** v.3.8 missing in caraka.net (entry 3.7-8 contains only v.7); mula supplied from SARIT TEI NSP 1941 via vedicsamhita.in (CC BY-SA 3.0), noted in verse + `source_edition`. Same treatment as VI.7.8 / SA.2.8 / IN.11.29.
- CSO cross-check via cached crawl of Rasayana page (direct live fetch failed 2026-12-25) — four-pada structure and pada-1 numbering confirmed; no mula copied from CSO; live re-check queued.
- Licensing flag in file (CSO CC BY-NC-SA vs repo CC-BY-SA-4.0; SARIT CC BY-SA 3.0; re-verify NSP/SARIT before verified/public).

## Boundary decisions
- Grouped entries split at `//`; trailing parenthetical iti-rubric segments (e.g. `(iti cyavanaprāśaḥ/)`) attached to preceding verse, retained, uncounted.
- Straddle joins: v.1.4 first pada (`vidyādbheṣajanāmāni,`) sits in entry 1.3; v.3.55 first pada (`palamardhapalaṃ…`) sits in entry 3.51-54 — rejoined per SARIT, noted.
- Entry 3.45 repeats vv.46–47 verbatim after v.45; duplicate excluded, noted.
- Rubrics (`bhavanti/bhavataś cātra`, `tatra ślokaḥ/ślokau`) retained in Devanagari with ` --- `, stripped from IAST, uncounted. Four pada colophons excluded, quoted in pada-final verse notes (note colophon 3 also carries a premature `samāptaścāyaṃ rasāyanādhyāyaḥ` in source, retained in quote).
- Editorial segment in entry 2.16 (Yogindranath Sen patha note) attached to v.2.16 as sourced, flagged by divergence note.

## Flagged readings (source retained, none emended)
- 81 verses carry notes: SARIT-divergence notes (word-level, caraka.net retained), rubrics/iti-parentheticals, straddles, colophons.
- Notable: v.2.23 digit corruption `192sapta…` in IAST; no-avagraha joins throughout (e.g. `athātoabhayāmalakīyaṃ` v.1.1); v.4.2 `bhāgavānātreyaḥ`.

## Ch. 2 (Vajikarana) — deferred, with reason
Not included this batch. caraka.net API `/6/2` returns 60 grouped pada-numbered entries (169 verses per SARIT: padas 53/32/31/53) but with **no verse delimiters at all** (zero `//` in Devanagari or IAST), so grouped entries cannot be split into verses from caraka.net alone reliably. SARIT per-verse records exist (169 records via vedicsamhita.in `/ayurveda/caraka/6/2`); word-multiset diff caraka.net vs SARIT is ~98/120 words, so a SARIT-boundary alignment of caraka.net text is feasible but is a method decision (boundaries from SARIT, mula from caraka.net) beyond the truncated-verse supply precedent. Recommend next batch either (a) that alignment with per-verse divergence flags, or (b) SARIT-sourced mula for CH.2 flagged as such. Owner/parent to choose; no verses invented meanwhile.

## Validation
- `npm run manifest:update` → 72 chapter files, 3,603 shlokas indexed; chikitsasthana 1/30.
- `npm run validate` → **PASS: Corpus valid (72 chapters, 3603 shlokas: 0 verified, 3603 draft) · Q-Bank valid (3 shards, 21 questions).**
- `node tests/run-tests.mjs` → **28 passed.**

## Gaps / next
- Draft only, no NSP print verification, generic Padya meters, no translation.
- Held locally for CH.1–15 landing. Files: chapter-01.json, data/manifest.json, data/qbank/manifest.json, this report.
- Next: CH.2 Vajikarana (method decision above), then CH.3 Jvara onwards.
