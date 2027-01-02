# Harita Hindi pilot + AYURYOG licence fix (v3.50.38)

Date: 2027-01-02. Status: draft, 0 verified.

## Harita Hindi pilot (partial, not full import)

- Imported: Harita Prathamasthana chapter 1 only, `HA.PR.1.1`–`HA.PR.1.36`, 36/36 verses with `translations.hi`.
- Remaining: 102 of 103 Harita chapters (3,371 of 3,407 records) still have no Hindi layer. This is a pilot, not a complete Harita Hindi import.
- Source: Harita Samhita bhasha-tika (Hindi) by Ravidatta Shastri, son of Shivasahaya, edited by Muralidhara Sharma, Gangavishnu Shrikrishnadasa, Bombay 1895. Internet Archive `b30094951`, Public Domain Mark, printed pages 1–6. Sanskrit mula in larger type, Hindi in smaller type on the same page, Hindi verse-numbered.
- Method: vision transcription from scan page images, verse-number aligned to print, archaic Hindi spelling and joined words preserved (for example करताहूं, तिसकारणसे, कर्म्म), no modernisation, no invented translation. IA OCR (`b30094951_djvu.txt`, tesseract san+hin) was inspected and rejected as too noisy for verse alignment.
- Mula unchanged: Sanskrit, IAST, pada breaks and verse numbers in chapter-01.json are byte-identical per field to the live file; only `translations.hi`, summary note and updated_at were added.
- Print variant noted: 1895 print verse 1 reads परमतत्त्वकलाधिरूढं where Wikisource mula reads परमतत्त्वकलाविरूढं; Hindi follows print (आरूढहुये). Mula was not emended.
- Spot-check list for owner: HA.PR.1.1 (print variant above), HA.PR.1.3 (गिलोरी पत्थर for sphatika), HA.PR.1.16 (पंदहरसौ), HA.PR.1.33–34 (sentence split across verses in print), HA.PR.1.36 (long closing verse).

## Licence fix

Prof. Dagmar Wujastyk (AYURYOG PI) cleared the AYURYOG files under CC BY-SA 4.0 on 2026-12-29, referencing ERC grant 639363 AYURYOG. Stale "licence clarification pending" wording replaced in: `data/manifest.json` (licence + notes), RRS chapter files 18–21 and 23–30 (summary, source edition and per-verse strings), `NOTICE`, `docs/LICENSING.md`, `README.md`, `package.json` licenseNote. PWA description in `manifest.webmanifest` updated from "Laghu Trayi and other Samhitas planned" to actual counts. This does not clear PYQ or modern-edition material; those risks remain as documented.

## Version

APP_VERSION / package version bumped 3.50.37 → 3.50.38 (sw.js, assets/js/db.js, package.json, README, tests/run-tests.mjs hardcoded version strings).

## Next batch

Harita Prathamasthana chapters 2–23 next (printed pp.6 onwards, chapter PDFs already prepared locally), same method: vision transcription per chapter, verse-number alignment, archaic spelling preserved, mula unchanged, draft, owner spot-check per sthana. Then Dvitiya, Tritiya, Chaturtha, Panchama, Shashtha, Parishishta.
