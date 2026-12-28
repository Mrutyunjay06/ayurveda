# CORPUS-BATCH-120 — Harita + Kashyapa (Sanskrit Wikisource)

Date: 2026-12-28 · App v3.49.0 · Draft, 0 verified

## Source
Sanskrit Wikisource raw wikitext (CC BY-SA 4.0, `wikisource_cc_by_sa_4`),
retrieved 2026-12-28. Plain transcription, **source edition unstated, no scan
backing** — flagged in every chapter/record. e-Samhita/MIU copies inspected and
not used (no licence, legacy encoding). Converter:
`scripts/import-harita-kashyapa-wikisource.py` (staged wikitext in /tmp/ws/).

## Counts (manifest-verified)
- Harita (`HA`): 103/103 chapters, 3,407 records — Prathama 23/752,
  Dvitiya 9/234, Tritiya 58/2,201, Chaturtha 6/41, Panchama 5/107,
  Shashtha 2/72 (Sharira 1 + Parishishta as ch.2).
- Kashyapa (`KS`): 76 chapter files, 3,571 records — Sutra 11/384 (ch.18-28),
  Vimana 2/13, Sharira 5/79, Indriya 1/36, Chikitsa 18/456, Siddhi 8/172,
  Kalpa 9/643, Khila 22/1,788 (headings 1-19,22,24,25 of 80 planned).
- Corpus: 19 -> 21 texts, 1,095 -> 1,274 chapters, 67,753 -> 74,731 records.

## Flags / defects retained
- Harita Tritiya Wikisource page contains the sthana three times (copies 2-3
  with MIU front matter); first copy only imported, split by colophons.
- Kashyapa fragmentary: Nidana lost (not bundled); Khila 20-21 (Madhu) and 23
  (Paniya) merged inside 19/22 source blocks, boundaries unmarked, kept merged;
  Vimana/Sharira/Indriya/Chikitsa/Kalpa adhyaya = surviving order, original
  numbers not asserted. Lacunae `---` preserved verbatim.
- Variants vs scans recorded, Wikisource reading kept (Harita 1.1, 1.2, 1.10).
- Unnumbered passages: editorial sequence verse_numbers (e.g. 0-1, 16-1).

## Verification
`npm run validate` PASS (1,274 chapters, 74,731 shlokas, 0 verified;
commentary 15,324; qbank 14,991). `npm test` 64 passed.
Next: proof against 1895 Harita / 1938 Kashyapa scans chapter by chapter.
