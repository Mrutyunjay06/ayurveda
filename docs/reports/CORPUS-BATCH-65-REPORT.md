# Corpus Batch 65 — Ashtanga Hridaya Nidanasthana 9–16 (closes 16/16)

Date: 2026-12-25. Local only, **not pushed** (held for mega-landing).
Brihat Trayi only. Charaka files untouched; `manifest:update` re-run at
end. Pipeline: `docs/tei-import-pipeline.md` (batch 58), following
batch 64 (NI.1–8). Sthana code `NI` (IDs `AH.NI.<ch>.<verse>`).

## Sources actually retrieved

1. **Primary: SARIT TEI** `astangahrdayasamhita.xml` from
   github.com/sarit/SARIT-corpus (Das & Emmerick e-text 1997 / print
   1998, TEI by Mahoney/SARIT, **CC BY-SA 3.0**), retrieved 2026-12-25
   (HTTP 200, 2,995,470 bytes). Part 3 = Nidanasthana, 16 chapters,
   `lg[@type=stanza]/l` half-verse markup, labels `Ah.3.<ch>.NNNa/c`,
   printed verse numbers, compound hyphens, variant notes.
2. **Cross-check: Sushruta Project eTexts**
   `sushrutaproject.github.io/eTexts/eHrdaya/assets/tei/astangahrdaya-mula.xml`
   (**CC0**, vedotpatti.in/NIIMH-derived, Kunte et al. 1939), retrieved
   2026-12-25 (HTTP 200, 1,968,727 bytes) — chapter titles/main
   sequence only (known flaw: commentary phrases interleaved in mula
   file; see pipeline doc). Heads agree for NI.9, 10, 12, 15, 16.
   Fuller eTexts heads preferred, both noted in `summary_note`:
   NI.11 SARIT `vidradhinidāna` vs eTexts
   `vidradhivṛddhigulmanidāna`; NI.13 SARIT
   `pāṇḍuśophavisarpanidāna` vs eTexts
   `pāṇḍurogaśophavisarpanidāna`; NI.14 SARIT `kuṣṭhanidāna` vs
   eTexts `kuṣṭhaśvitrakṛminidāna`.

Converter verified before use: regenerating AH Nidanasthana 1–8 from
the same TEI reproduced existing transliteration, Devanagari,
pada_breaks and verse numbers exactly for all 363 records
(0 mismatches); Sharirasthana likewise 570/570. Sutrasthana
reproduced except 5 multi-line main verses whose printed token ends
in a single pada letter (`55f`, `78f`, `43d`, `45d`, `37d` → main
number, the batch-64 precedent) — that rule applied here to
NI.10.36 (`36ef` → 36) and NI.11.30 (`30ef` → 30), both 3-line
main verses.

## Chapters delivered (complete drafts, new files)

| Ch | Title | Records | Main 1..N | SARIT extra/half |
|---|---|---|---|---|
| NI.9 | Mutraghatanidanadhyaya | 40 | 40 | — |
| NI.10 | Pramehanidanadhyaya | 41 | 41 | — |
| NI.11 | Vidradhivriddhigulmanidanadhyaya | 64 | 63 | 31+1 |
| NI.12 | Udaranidanadhyaya | 46 | 46 | — |
| NI.13 | Pandurogashophavisarpanidanadhyaya | 68 | 67 | 67ū̆ab |
| NI.14 | Kushthashvitrakriminidanadhyaya | 56 | 56 | — |
| NI.15 | Vatavyadhinidanadhyaya | 58 | 56 | 5-1+(1)ab, 56ū̆ab |
| NI.16 | Vatashonitanidanadhyaya | 60 | 58 | 58ū̆ab, 58ū̆+1 |

Total **433 records (427 main + 6 extra/half)**. Main sequence 1..N
gapless in every chapter. Extra/half verses retained in sequence,
`verse_number` verbatim, ID suffix `+`→`plus`, parentheses dropped,
`ū̆`→`u` (e.g. `AH.NI.15.5-1plus1ab`, `AH.NI.16.58uplus1`), each
flagged in `notes` pending NSP 1939 print confirmation — not
renumbered into the canonical sequence.

Devanagari by deterministic IAST transliteration (hyphens joined,
avagraha joined), `pada_breaks` = TEI half-verse lines,
transliteration keeps SARIT hyphens, variant notes preserved in
per-verse `notes` (134 variant notes across NI.9–16), meter generic
`Padya` (not individually scanned), `verification_status: draft`
throughout, provenance + licensing flag in every file. No translation
copied or added.

## Nidanasthana totals (16/16, closed)

| Ch | Records | Ch | Records |
|---|---|---|---|
| NI.1 Sarvaroga | 24 | NI.9 Mutraghata | 40 |
| NI.2 Jvara | 81 | NI.10 Prameha | 41 |
| NI.3 Raktapitta-Kasa | 38 | NI.11 Vidradhi-Vriddhi-Gulma | 64 |
| NI.4 Shvasa-Hidhma | 31 | NI.12 Udara | 46 |
| NI.5 Rajayakshmadi | 59 | NI.13 Panduroga-Shopha-Visarpa | 68 |
| NI.6 Madatyaya | 41 | NI.14 Kushtha-Shvitra-Krimi | 56 |
| NI.7 Arsha | 59 | NI.15 Vatavyadhi | 58 |
| NI.8 Atisara-Grahaniroga | 30 | NI.16 Vatashonita | 60 |

**Nidanasthana: 16/16 chapters, 796 records** (363 in batch 64 +
433 here; 785 main + 11 extra/half across the sthana).

## Ashtanga Hridaya progress

Sutrasthana 30/30 (1,691 records) + Sharirasthana 6/6 (570) +
Nidanasthana 16/16 (796) = **52/120 chapters, 3,057 records**, all
draft pending NSP 1939 print verification.

## Flagged

- Gadya opening/closing formulae and colophons are absent from SARIT
  stanza markup — not supplied from memory (same as batches 58–64).
- NI.11.31 is a single TEI line (`antra-vṛddhir a-sādhyo 'yaṃ
  vāta-vṛddhi-samākṛtiḥ ||`, label `Ah.3.11.031`) in the main
  sequence, and NI.11.31+1 is the rubric line `iti vṛddhi-nidānam
  atha gulma-nidānam ||` as sourced — both retained verbatim and
  flagged; confirm verse division against NSP 1939 print.
- NI.15.5-1+(1)ab: printed verse token in TEI lacks the opening
  `||` (`… pureritam 5-1+(1)ab ||`); token stripped, `||` retained,
  noted on the record. Its variant note is labelled
  `Ah.3.15.005-1+(1)v/`.
- NI.13.67ū̆ab, NI.15.56ū̆ab, NI.16.58ū̆ab are closing half-verses
  and NI.16.58ū̆+1 a closing extra verse, all as sourced.
- Title variants NI.11/13/14 above; word spacing as sourced, print
  may join — flagged in pipeline doc, not emended.

## Validation

- QA: lg units = records per chapter; main 1..N gapless; no
  Latin/digits in Devanagari; no duplicate IDs (433 unique, ID
  pattern `AH.NI.<ch>.[A-Za-z0-9-]+`); pada_breaks = Devanagari
  lines = transliteration lines; first/last/extra verses
  spot-checked against TEI raw (NI.9.1, NI.9.40, NI.11.31/31+1,
  NI.15.5-1+(1)ab, NI.16.58ū̆+1).
- `npm run manifest:update` → 175 chapter files, **12,603 shlokas**
  indexed (12,170 + 433).
- `npm run validate` → **PASS** (all draft, Q-Bank 21).
- `node tests/run-tests.mjs` → **28 passed**.

## Files for landing

`data/samhita/ashtanga-hridaya/nidanasthana/chapter-09..16.json`,
`data/manifest.json`, `data/qbank/manifest.json`, this report.
Next: AH Chikitsasthana 1–22 in same pipeline.
