# Corpus Batch 117 Report — APPSC + RPSC 2021 PYQs (v3.45.0)

Date: 2026-12-28

## Added (+1,350)
- APPSC Andhra Pradesh 4x150 combined TCS paper+key: MO Ayurveda 2023 (initial/provisional key flagged, 147 draft/3 retired image), Lecturer Kriya/Rachana/Samhita 2023 final keys (146-147 draft, 3-4 retired image each). Green-option extraction: exactly 151 green elements/paper, 1 per question. Importer scripts/import-pyq-appsc.py.
- RPSC Rajasthan Lecturer Ayurved 2021, 5 subjects with model keys (16-02-2022, flagged final may supersede): Kayachikitsa, Prasuti, Shalya, Agad, Rachna, 150 each. GK Q1-30 retired per paper; subject Q31-150 draft except deleted (*) retired (Kaya Q59/82/135, Agad Q121, Rachna Q75). OCR tesseract eng+hin left English column, mean conf 81.8-87.6, manual image checks/overrides, OCR noise possible. Importer scripts/import-pyq-rpsc2021.py.

Q-Bank: 115 shards / 11,691 -> 124 shards / 13,041 (0 verified, 11,931 draft, 126 disputed, 984 retired). Verse linker rerun: 994 -> 1,121 linked (also linked MPSC shards first time). Verbatim+attribution takedown-ready, draft/ai_assisted, placeholder explanations, raw PDFs not shipped.

## Held (incomplete pairs, not imported)
- RPSC Lecturer 2025 final keys 8 subjects: papers found official URLs (browser-fetch queue, VM empty-reply blocked): Kayachikitsa FC88711F, Prasooti D641F0A9, Agad 33B5729D, Swasthvritta 8C215CFD, Samhita 63218269, Kaumarbhritya BB93DBF3, Panchkarma 31563378, Shalakya 4C215681 (rpsc.rajasthan.gov.in/Static/PreviousQuestionPaper/<id>.pdf). 40 GK + 110 subject per paper.
- RPSC 2021 papers without keys: Dravyaguna, Kriya, Panchkarma, Rog Nidan, Shalakya (keys not found indexed).
- Mizoram Grade-III MHS AYUSH 2023 papers I-III + final key + corrigendum, Jr Grade 2025 Paper-III + final key: official URLs found, VM 403, browser-fetch queue.
- MPPSC AMO 2021 paper (final key not found; provisional documented), Specialist Ayurved 2024 final key (paper URL found mppsc.mp.gov.in/uploads/oldquestionpaper/Paper_General_Studies_And_Ayurved_2024_Dated_20_09_2026.pdf, VM blocked).

Official sources in shard source_ref/source_note; fetch manifest ~/workspace/pyq-blocked-fetch/MANIFEST.md (local).
