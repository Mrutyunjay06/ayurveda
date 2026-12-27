# Corpus Batch 87 — Bhela Samhita (SARIT TEI import)

Date: 2026-12-27. Status: all draft, 0 verified.

## Source & licence (inspected before import)
- SARIT `bhelasamhita.xml` — https://raw.githubusercontent.com/sarit/SARIT-corpus/master/bhelasamhita.xml (retrieved 2026-12-27)
- TEI header: "Bhelasaṃhitā from Venkatasubramania Sastri and Rajeswara Sarma 1977"; authority Tsutomu Yamashita; distributed by SARIT under **CC BY-SA 3.0**; editors V. S. Venkatasubramania Sastri & C. Raja Rajeswara Sarma, CCRIH New Delhi, 1977. Mula only, no commentary interleaved.
- Structure: `div[type=sthana]/div[type=adhyaya]/l` with `<label>`, `<caesura/>`, empty `<note/>` anchors, `<gap reason="damage">` lacunae.

## Counts (98 surviving of 120 planned chapters, 2,819 records)
| Sthana | Chapters | Missing (not preserved) | Records |
|---|---|---|---|
| Sutrasthana | 24/30 | 1–3, 24, 29–30 | 595 |
| Nidanasthana | 7/8 | 1 | 132 |
| Vimanasthana | 5/8 | 2, 7–8 | 104 |
| Sharirasthana | 7/8 | 1 | 116 |
| Indriyasthana | 12/12 | — | 189 |
| Chikitsasthana | 28/30 | 29–30 | 1,156 |
| Kalpasthana | 8/12 | 2, 10–12 | 170 |
| Siddhisthana | 7/12 | 3, 9–12 | 357 |

Original numbering preserved (e.g. BH.SA.2 starts at verse 3; BH.IN.1.0 cert="low" fragment retained). One unlabelled dash-separator `<l>` in Siddhisthana skipped (not a verse). Chapter titles not in TEI heads — generic titles used, none invented.

## Conversion & QA
- Converter: `scripts/import-bhela-sarit.py` (reuses Charaka SARIT IAST→Devanagari); pada_breaks at caesurae.
- 39 records carry manuscript-lacuna notes (`<gap>` → `[...]` in Devanagari, no text supplied); 50 carry SARIT (?) uncertainty notes (kept in IAST, omitted in Devanagari).
- Editorial cross-reference in BH.CI.2.4 moved to notes; TEI sandhi split `eva ṃvidhair` joined in Devanagari only (BH.IN.4.11).
- Every chapter passed `scripts/import-samhita.mjs` gate; manifest regenerated.
- Validator PASS: 674 chapters, 37,792 shlokas, 0 verified / 37,792 draft; Q-Bank 21 draft. Tests: 52 passed. App v3.6.0 (APP_VERSION bump for SW cache rotation).
- Code: `bhela`/`BH` added to validator, schemas (phase 3), cross-Samhita search filter, research citation map; manifest tier `other_samhita` active with Bhela optional/phase 3.

## Caveats
Draft transcription of a single incomplete manuscript via SARIT; pending verification against 1977 print. No translation added.
