# Corpus Batch 50 Report — Charaka Chikitsasthana Ch. 30 (Yonivyapat) — Chikitsasthana Complete

Date: 2026-12-25. Status: complete draft, held locally for Chikitsasthana second-half landing (CH.16–30; not pushed).

## Chapter added
- `data/samhita/charaka/chikitsasthana/chapter-30.json` — Yonivyapatchikitsitadhyaya, **340/340** (3 Gadya vv.1, 2, 288 per SARIT prose class; 337 Padya), IDs `CS.CI.30.<verse>`.

Manifest: chikitsasthana (code **CI**, 30 chapters) now **30/30 — Chikitsasthana complete**. Corpus **8,133 → 8,473 shlokas**, 101 chapter files. Charaka 96/120 chapters (Sutra 30/30, Nidana 8/8, Vimana 8/8, Sharira 8/8, Indriya 12/12, Chikitsa 30/30; Kalpa 12 + Siddhi 12 remain).

## Chikitsasthana totals (30/30 chapters, 5,104 verses)
Ch.1 Rasayana 234, Ch.2 Vajikarana 169, Ch.3 Jwara 346, Ch.4 Raktapitta 111, Ch.5 Gulma 189, Ch.6 Prameha 61, Ch.7 Kushtha 180, Ch.8 Rajayakshma 191, Ch.9 Unmada 98, Ch.10 Apasmara 68, Ch.11 Kshatakshina 97, Ch.12 Shvayathu 103, Ch.13 Udara 196, Ch.14 Arsha 255, Ch.15 Grahani 249 (first half 2,547, landed PR #11), Ch.16 Panduroga 139, Ch.17 Hikka-Shvasa 151, Ch.18 Kasa 191, Ch.19 Atisara 123, Ch.20 Chardi 48, Ch.21 Visarpa 146, Ch.22 Trishna 63, Ch.23 Visha 254, Ch.24 Madatyaya 211, Ch.25 Dvivraniya 121, Ch.26 Trimarmiya 294, Ch.27 Urustambha 62, Ch.28 Vatavyadhi 249, Ch.29 Vatashonita 165, Ch.30 Yonivyapat 340 (second half 2,557). **Total 5,104 verses, all draft.**

## Method (SARIT-boundary alignment, as batches 36–49)
Mula from caraka.net API `/api/v1/chapter/6/30` (66 grouped entries), retrieved live 2026-12-25 (HTTP 200); verse boundaries/numbering cross-checked against SARIT TEI NSP 1941 per-verse records (vedicsamhita.in `/ayurveda/caraka/6/30`, 340 records, retrieved live 2026-12-25). Caraka.net token stream aligned to SARIT boundaries (character-level alignment, normalized IAST; ratio 0.997). Translations/commentary not copied.

## Numbering decision / supplied verses
- SARIT/NSP numbering adopted: CH.30 **340** verses; caraka.net labels also run to 340, and its 340 `//` closures match SARIT's 340 records (grouped-entry ranges straddle verse boundaries, e.g. v.49 first half closes entry 41–48, vv.62/64 parenthetical half-verses open their verses — alignment resolves these).
- **No verse absent from caraka.net; no SARIT supply needed.**
- Summary rubrics retained in Devanagari with ` --- `, stripped from transliteration, uncounted: *bhavanti cātra* vv.127 (mid-verse), 288; *tatra ślokāḥ* v.334 (mid-verse).
- Iti formula rubrics parenthesised mid-verse, in place per SARIT numbering, uncounted: v.69 (*iti bṛhacchatāvarīghṛtam/*), v.96 (*iti puṣyānugacūrṇam/*).
- Parenthetical half-verses/passages retained as sourced: vv.62, 64, 168, 219–220 (straddling), 255; closing parenthesis after v.306 retained as sourced.
- Noted verses: 74 verses carry notes — SARIT-divergence notes (63 verses; caraka.net retained, mostly avagraha spacing, e.g. v.254 *vāapi* vs SARIT *vā 'pi*) plus rubric/parenthetical notes. No readings emended.
- Pada breaks from caraka.net danda positions; meter from SARIT prose/verse class (generic Padya otherwise, not individually scanned).
- Fidelity: output IAST token multiset = caraka.net token multiset (2,674 tokens) minus 6 stripped summary-rubric tokens, with 4 tokens gaining parentheses (iti rubrics). No caraka.net token dropped or added otherwise.
- CSO cross-check not performed this batch (SARIT used as boundary source); live re-check queued, stated in file.
- Licensing flag in file (CSO CC BY-NC-SA vs repo CC-BY-SA-4.0; SARIT CC BY-SA 3.0; re-verify NSP/SARIT before verified/public).

## Validation
- `npm run manifest:update` → 101 chapter files, 8,473 shlokas indexed; chikitsasthana 30/30.
- `npm run validate` → **PASS: Corpus valid (101 chapters, 8473 shlokas: 0 verified, 8473 draft) · Q-Bank valid (3 shards, 21 questions).**
- `node tests/run-tests.mjs` → **28 passed.**

## Gaps / next
- Draft only, no NSP print verification, generic Padya meters, no translation in this chapter. Divergence-noted verses and rubric placements to spot-check against NSP print at verification pass.
- Held locally for CH.16–30 landing. Files: chapter-30.json, data/manifest.json, data/qbank/manifest.json, this report (plus batches 43–49 chapter/report files for the same landing).
- Next: Kalpasthana (12 chapters), then Siddhisthana (12) closes Charaka Samhita 120/120.
