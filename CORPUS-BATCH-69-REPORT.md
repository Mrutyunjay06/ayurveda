# Corpus Batch 69 — Ashtanga Hridaya Chikitsasthana 18–22 (sthana closed)

Date: 2026-12-25. Local only, **not pushed** (held for mega-landing).
Brihat Trayi only. Charaka files untouched; `manifest:update` re-run at
end. Pipeline: `docs/tei-import-pipeline.md` (batch 58), following
batch 68 (CI.13–17). Sthana code `CI` (IDs `AH.CI.<ch>.<verse>`).

## Sources actually retrieved

1. **Primary: SARIT TEI** `astangahrdayasamhita.xml` from
   github.com/sarit/SARIT-corpus (Das & Emmerick e-text 1997 / print
   1998, TEI by Mahoney/SARIT, **CC BY-SA 3.0**), retrieved 2026-12-25
   (HTTP 200, 2,995,470 bytes; identical to batch 66/67/68 copy).
   Part 4 = Chikitsasthana, 22 chapters, `lg[@type=stanza]/l`
   half-verse markup, labels `Ah.4.<ch>.NNNa/c`, printed verse
   numbers, compound hyphens, variant notes.
2. **Cross-check: Sushruta Project eTexts**
   `sushrutaproject.github.io/eTexts/eHrdaya/assets/tei/astangahrdaya-mula.xml`
   (**CC0**, vedotpatti.in/NIIMH-derived, Kunte et al. 1939),
   retrieved 2026-12-25 (HTTP 200, 1,968,727 bytes; identical to
   batch 66/67/68 copy) — chapter titles/main sequence only (known
   flaw: commentary phrases interleaved and dashed redactions in
   mula file; see pipeline doc). Heads agree for CI.18–22
   (visarpa-, kushtha-, shvitrakrimi-, vatavyadhi-,
   vatashonita-chikitsita).

Converter verified before use: regenerating existing AH
Chikitsasthana 1–17 from the same TEI reproduced existing
transliteration, Devanagari and verse numbers for 1,698/1,699
records (sole mismatch the known CI.6.25 `sic` special case).

## Chapters delivered (complete drafts, new files)

| Ch | Title | Records | Main sequence | SARIT extra/half |
|---|---|---|---|---|
| CI.18 | Visarpachikitsitadhyaya | 39 | 1..38 | 7+1d |
| CI.19 | Kushthachikitsitadhyaya | 100 | 1..98 | 37ū̆ab, 91+1 |
| CI.20 | Shvitrakrimichikitsitadhyaya | 35 | 1..35 | — |
| CI.21 | Vatavyadhichikitsitadhyaya | 96 | 1..83 (34 as 34ab half) | 31ū̆ab, 42+1, 43+1, 44-1+1, 44-1+2, 44+1, 44+2, 48-1+1, 55-1+1, 55-1+2, 55-1+3, 55-1+4ab, 61+1 |
| CI.22 | Vatashonitachikitsitadhyaya | 79 | 1..74 | 20-1+1, 20-1+2, 20-1+3, 20-1+4, 44+1 |

Total **349 records (328 main-sequence positions + 21 extra/half)**.
Main sequence gapless 1..N in every chapter, counting the
main-position half-verse CI.21.34ab (same treatment as CI.1.48ab /
CI.14.39ab precedents). Extra/half verses retained in sequence,
`verse_number` verbatim, ID suffix `+`→`plus`, parentheses dropped,
`ū̆`→`u` (e.g. `AH.CI.18.7plus1d`, `AH.CI.19.37uab`,
`AH.CI.21.55-1plus4ab`, `AH.CI.22.20-1plus1`), each flagged in
`notes` pending NSP 1939 print confirmation — not renumbered into
the canonical sequence.

Devanagari by deterministic IAST transliteration (hyphens joined,
avagraha joined), `pada_breaks` = TEI half-verse lines,
transliteration keeps SARIT hyphens, variant notes preserved in
per-verse `notes` (81 variant notes across CI.18–22), meter generic
`Padya` (not individually scanned), `verification_status: draft`
throughout, provenance + licensing flag in every file. No
translation copied or added.

## Chikitsasthana totals (closed 22/22)

| Ch | Records | Ch | Records |
|---|---|---|---|
| CI.1 Jvara | 180 | CI.12 Prameha | 47 |
| CI.2 Raktapitta | 53 | CI.13 Vidradhivriddhi | 65 |
| CI.3 Kasa | 181 | CI.14 Gulma | 130 |
| CI.4 Shvasahidhma | 60 | CI.15 Udara | 132 |
| CI.5 Rajayakshmadi | 85 | CI.16 Panduroga | 58 |
| CI.6 Chhardihridrogatrishna | 89 | CI.17 Shvayathu | 45 |
| CI.7 Madatyayadi | 115 | CI.18 Visarpa | 39 |
| CI.8 Arshas | 167 | CI.19 Kushtha | 100 |
| CI.9 Atisara | 135 | CI.20 Shvitrakrimi | 35 |
| CI.10 Grahanidosha | 93 | CI.21 Vatavyadhi | 96 |
| CI.11 Mutraghata | 64 | CI.22 Vatashonita | 79 |

**Chikitsasthana: 22/22 chapters, 2,048 records**, all draft
pending NSP 1939 print verification.

## Ashtanga Hridaya progress

Sutrasthana 30/30 (1,691 records) + Sharirasthana 6/6 (570) +
Nidanasthana 16/16 (796) + Chikitsasthana 22/22 (2,048) =
**74/120 chapters, 5,105 records**, all draft pending NSP 1939
print verification. Remaining: Kalpasiddhisthana 6 + Uttarasthana 40.

## Flagged

- Gadya opening/closing formulae and colophons are absent from
  SARIT stanza markup — not supplied from memory (same as batches
  58–68).
- **CI.21 extra block is large** (13 records, including the
  mashabaladi kvatha pair 44-1+1/+2, shad-dharana yoga 48-1+1,
  gridhrasi/vatakantaka verses 55-1+1..+4ab and the rasnadi
  kvatha 61+1); all retained verbatim and flagged — confirm
  against NSP 1939 print whether any belong in the main text.
- CI.18.7+1d (amritadi / mahatiktaka-type lepa verse) and
  CI.22.20-1+1..+4 (triphala-guggulu block) likewise retained and
  flagged.
- CI.21.34ab is a single-line half-verse sitting in the main
  sequence at position 34 (no cd unit follows); retained verbatim
  and flagged. CI.19.37ū̆ab and CI.21.31ū̆ab are single-line extra
  half-verses after vv.37/31.
- Multi-line verses retained as one record each with TEI-line
  pada_breaks, flagged in `notes`: CI.18.7+1d, CI.19.40, 19.41,
  19.81, 19.97, 19.98 (4 lines each).
- Word spacing as sourced, print may join — flagged in pipeline
  doc, not emended.

## Validation

- QA: lg units = records per chapter; main 1..N gapless (incl.
  34ab half position); no Latin/digits in Devanagari; no duplicate
  IDs (349 new unique; 2,048 unique across Chikitsasthana, ID
  pattern `AH.CI.<ch>.[A-Za-z0-9-]+`); pada_breaks = Devanagari
  lines = transliteration lines; first/last/extra verses
  spot-checked against TEI raw (CI.18.1, CI.18.7+1d, CI.19.37ū̆ab,
  CI.19.98, CI.20.35, CI.21.34ab, CI.21.83, CI.22.20-1+1,
  CI.22.74).
- `npm run manifest:update` → 197 chapter files, **14,651 shlokas**
  indexed (14,302 + 349).
- `npm run validate` → **PASS** (all draft, Q-Bank 21).
- `node tests/run-tests.mjs` → **28 passed**.

## Files for landing

`data/samhita/ashtanga-hridaya/chikitsasthana/chapter-18..22.json`,
`data/manifest.json`, `data/qbank/manifest.json`, this report.
Next: AH Kalpasiddhisthana 1–6, same pipeline.
