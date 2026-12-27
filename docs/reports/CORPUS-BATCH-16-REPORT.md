# Corpus Batch 16 Report — Charaka Sutrasthana Ch.30 (Sutrasthana complete)

Date: 25 Dec 2026. Held locally for mega-batch landing SU.26–30 together (not pushed; parent lands per user's standing authorization, fewer approval taps).

## Chapter added
- `data/samhita/charaka/sutrasthana/chapter-30.json` — Arthadashamahamuliyadhyaya, **89/89**, `is_sample_subset: false`, draft throughout. Gadya prose vv.1, 2, 15–33 (21 units); Padya vv.3–14, 34–89 (68, generic meter, not scanned; v.12 half-verse). Ten mahamula vessels and hridaya, ojas, dhamani/srotas/sira definitions, six agrya measures, tantra exposition method, eight questions with answers (Atharva Veda, ayu definition, purpose, eternality, eight angas, who should study), eightfold physician questioning, eight sthanas and full 120-chapter catalogue, prashna/tantra/sthana/adhyaya definitions, pallavika and pseudo-physician warnings, closing summary.

Devanagari + IAST + line-level pada_breaks, schema/key order matching chapter-29.json. Corpus **1,875 → 1,964 shlokas** (+89), 35 chapter files.

## 🎉 Sutrasthana completion totals
**Charaka Sutrasthana: all 30 chapters complete drafts, 1,952 shlokas.**
Ch.1 140 · Ch.2 36 · Ch.3 30 · Ch.4 29 · Ch.5 111 · Ch.6 51 · Ch.7 66 · Ch.8 34 · Ch.9 28 · Ch.10 24 · Ch.11 65 · Ch.12 17 · Ch.13 100 · Ch.14 71 · Ch.15 25 · Ch.16 41 · Ch.17 121 · Ch.18 56 · Ch.19 9 · Ch.20 25 · Ch.21 62 · Ch.22 44 · Ch.23 40 · Ch.24 60 · Ch.25 51 · Ch.26 113 · Ch.27 352 · Ch.28 48 · Ch.29 14 · Ch.30 89.
Remaining corpus: Sushruta sample 5 shlokas (2 ch), Ashtanga Hridaya sample 6 (2 ch), Ashtanga Sangraha sample 1 (1 ch). All 1,964 draft, 0 verified.

## Provenance
- Mula: caraka.net API `https://www.caraka.net/api/v1/chapter/1/30` (retrieved live 25 Dec 2026, HTTP 200; 46 grouped entries). Sequential `//`-segment count is exactly 89. Translations/commentary not copied; summary note original.
- Verse count 89 per SARIT TEI e-text of NSP 1941 via nighantu.ageayurveda.com (`/text/charaka-samhita/sutrasthana/30/`, retrieved live 2026-12-25, HTTP 200).
- CSO cross-check: **not reachable this chapter** (direct fetch connection failure; text-fetch network error) — flagged in `source_edition`, re-check queued. No mula copied from CSO.
- Licensing flag in file: mula public domain; CSO CC BY-NC-SA vs repo CC-BY-SA-4.0; re-verify vs NSP 1941 print / SARIT (CC BY-SA 3.0) before verified/public release.

## Boundary decisions
- Grouped entries split by `//`; trailing fragments carried into next verse (straddles vv.5–6, 11–12, 47–48, 49–50, 60–62), each noted.
- **Catalogue variance vv.61–64:** source grouped ranges 56–60 / 61–64 contain 6+3 segments for 5+4 numbered verses; sequential segment numbering retained, flagged per-verse for NSP 1941 verification.
- v.23 source has no closing danda; ॥ supplied by convention, noted. Rubric `tatra ślokaḥ` (v.86) retained in Devanagari with ` --- `, stripped from transliteration, excluded from count. Colophon excluded, noted on v.89.

## Flagged readings (per-verse notes; caraka.net retained, none invented/emended)
29 verses noted. Examples: v.6 `yadhi`; v.9 `sarvadehinah`; v.12 parenthetical variant marker retained; v.15 `utkṛṣṭamam`/`utkṛṣtatamam`; v.19 `bhvati`; vv.20/27/33/79 Devanagari replacement characters (IAST intact); v.30 `egva`, `aṣtāvidhaṃ`; v.33 `śārīendriya`, `indiryāṇāṃ`, `ciktisitānāṃ`; v.36 `bheṣajāśarayaḥ`; v.47 `śloṣonmāda`; v.88 `kevālaḥ`.

## Validation (repo scripts)
- `npm run manifest:update` → 35 chapter files, 1,964 shlokas indexed; qbank 3 shards, 21 questions.
- `npm run validate` → **PASS: Corpus valid (35 chapters, 1964 shlokas: 0 verified, 1964 draft) · Q-Bank valid (3 shards, 21 questions: 0 verified, 21 draft, 2 ai_assisted).**
- `node tests/run-tests.mjs` → **28 passed.**

## Gaps / next
- Draft only; no NSP 1941 print verification; meters generic; no translation/word-by-word; CSO re-check queued for Ch.30 (and earlier unreachable chapters).
- **Mega-landing ready:** SU.26–30 (chapter-26…30.json + manifests + batch 14/15/16 reports) — one push + PR + merge, ~3 approval taps. Consider APP_VERSION bump in same landing so clients rotate shell cache.
- Next corpus work: Charaka Nidanasthana (8 ch), or complete Sushruta/AH Sutrasthana samples — parent/user choice.
