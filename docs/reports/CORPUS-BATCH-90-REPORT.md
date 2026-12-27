# Corpus Batch 90 — Bhavaprakasha Nighantu (Wikisource) v3.9.0

Date: 2026-12-27. Status: draft only, 0 verified.

## Source & licence
- Sanskrit Wikisource: vargas 2–24 on `भावप्रकाशः/पूर्वखण्डे भावप्रकाशनिघण्टुः`,
  varga 1 (Mishravarga, 249 verses) as tail of `भावप्रकाशः/पूर्वखण्डे प्रकरण ०१-०६`.
- Site licence CC BY-SA 4.0 (rightsinfo API + page footer). Narrow allowlist
  rule `wikisource_cc_by_sa_4` added to validator (exact source + licence).
- Provenance per Wikisource index: Bhavaprakasha by Bhavamishra, ed.
  Brahmashankar Mishra 1969, typed Pramod Sharma, proofread Maya Nand Sastri,
  font conversion Claude Setzer/Ralph Bunker. Plain transcription, NO scan /
  ProofreadPage backing — weaker provenance than SARIT/eTexts, flagged.
- Scope: Nighantu ONLY (Purvakhanda Mishraprakarana). Rest of Bhavaprakasha
  not included (no open TEI; not fabricated).

## Counts (24 varga, 2,314 records)
Mishra 249, Haritakyadi 261, Karpuradi 131, Guduchyadi 311, Pushpa 71,
Vatadi 77, Amradiphala 153, Dhatvadi 206, Dhanya 90, Shaka 117, Mamsa 129,
Kritanna 183, Vari 86, Dugdha 46, Dadhi 23, Takra 18, Navanita 6, Ghrita 20,
Mutra 8, Taila 27, Sandhana 35, Madhu 30, Ikshu 33, Anekartha 4.
Corpus total after landing: 800 chapters / 44,115 draft records, 0 verified.

## Conversion (scripts/import-bhavaprakasha-wikisource.py)
- IDs BP.NI.<varga>.<verse>; grantha bhavaprakasha/BP, sthana nighantu/NI,
  phase 2, laghu_trayi tier (Laghu Trayi now 3/3 as far as open sources allow).
- Devanagari source-native; IAST deterministic transliteration; dandas
  supplied at line ends (source has none); pada_breaks = source lines.
- Section headings/Hindi glosses -> per-verse notes; colophons -> summary;
  one modern {{टिप्पणी}} editorial note (Dhanyavarga) stripped.
- Font-conversion '!' artefacts cleaned deterministically (र्य/र्द्र/ः/ं rules);
  6 verses flagged uncertain with source line in notes.
- Source numbering verbatim: Guduchyadi duplicate 1/2/193 restart, missing
  192; Shaka skips 53/90/91/119; Kritanna skips 136; Vari 39 misprinted 49.
  Duplicates keep verse_number, ID suffix -2. Nothing renumbered.
- Anekarthavarga only 4 verses as transcribed — colophon present but
  suspiciously short vs print; print check needed before treating complete.

## QA
Import gate PASS all 24 varga; manifest:update 800 ch / 44,115;
validator PASS (0 verified); tests 52 passed. APP_VERSION 3.9.0.
