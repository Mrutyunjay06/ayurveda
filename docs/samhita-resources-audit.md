# Samhita Resources Audit — machine-readable sources for all major texts

Date: 2026-12-25. Scope: can each Samhita be ingested into chapter JSON
(Devanagari + IAST + pada_breaks) like Charaka (caraka.net API + CSO
cross-check + SARIT NSP 1941 counts)? "Verified live" = fetched/searched
2026-12-25; "known-of" = documented but not fetched this pass.

## Headline answer

Yes for Brihat Trayi + most of Laghu Trayi. The single best new source is
the Sushruta Project **eTexts** collection (TEI XML downloads, mula-only or
mula+commentary, IAST) covering Charaka, Sushruta, Ashtanga Hridaya,
Madhava Nidana, Sharangadhara, Bhela, Ashtanga Sangraha — plus **SARIT**
TEI (CC BY-SA) for Sushruta/Hridaya/Sangraha, **DCS** (CC BY 4.0,
morphologically analysed), **NIIMH e-Samhita / CCRAS APTA** (35 texts,
searchable, login to read, no bulk download), and **GRETIL** plain texts.
Kashyapa/Harita/Chakradatta/Yoga Ratnakara/Bhavaprakasha (full) are
PDF/OCR-grade only — hardest tier.

## Summary table

| Text | Best machine-readable source | Format | Completeness | Licence | Difficulty |
|---|---|---|---|---|---|
| Sushruta (incl. Uttara 66) | SARIT susrutasamhita.xml; eTexts TEI mula-only (NIIMH-derived, Acharya 1938); Yamashita/Muroya Kyoto text | TEI/XML, txt | 186 ch, 8,357 units (SARIT/AyuReader) | CC BY-SA 3.0 (SARIT) | **Easy** — TEI parse, transliterate IAST→Devanagari |
| Ashtanga Hridaya | SARIT astangahrdayasamhita.xml; eTexts TEI (vedotpatti.in); GRETIL Das/Emmerick 1997 | TEI, HTML/txt | 120 ch, 7,681 units | CC BY-SA (SARIT); GRETIL reference-only ©1997 | **Easy** (SARIT route) |
| Ashtanga Sangraha | SARIT (via eTexts TEI source file); DCS partial (3 ch/246 sentences in one listing) | TEI | 149–150 ch (eTexts: 149) | CC BY-SA | **Easy–medium** (prose-heavy, long chapters) |
| Madhava Nidana | eTexts TEI mula-only (NIIMH, Acharya 1955 ed.); NIIMH e-book | TEI, HTML | 70 ch (69+parishishta variants) | Check TEI header; NIIMH no bulk licence | **Easy–medium** |
| Sharangadhara | eTexts TEI (CCRAS e-book room); AyuReader (SARIT-derived?) | TEI | 32 ch, 3 khanda | Check header | **Easy–medium** |
| Bhavaprakasha | Wikisource (Nighantu part, Mishra 1969, CC BY-SA); GRETIL 3 chapters only; DCS partial; APTA full (login, no copy) | HTML, txt | Nighantu 24 varga/2,318 units; full text ~80 ch NOT open TEI | CC BY-SA (Wikisource part) | **Hard** for full; medium Nighantu-only |
| Bhela | eTexts TEI (Yamashita source) | TEI | 98 ch, 8 sthana (fragmentary text itself) | Check header | **Medium** |
| Kashyapa | Archive.org/Chaukhamba scan (Kashi Sanskrit Series 154, Vidyotini Hindi); APTA Schedule-1 list | PDF/OCR | Incomplete ms. tradition (~78 ch survive) | Scan PD-ish; Hindi tika © | **Hard** — OCR + manual segmentation |
| Harita | Archive.org Dutt 1901 translation+text OCR; modern Chaukhamba Hindi ed. | PDF/OCR txt | Complete-ish, authenticity disputed | 1901 PD | **Hard** |
| Chakradatta | Archive.org Nirnayasagara 1893 (Wellcome, Public Domain Mark, 356 pp) | PDF/OCR | 79 ch, ~4,800 verses | PD scan | **Hard** — OCR |
| Yoga Ratnakara | Modern Chaukhamba editions only found; APTA/Schedule-1 | PDF (©) | 2 khanda | © modern ed./translation | **Hard / rights-blocked** for bulk |

## Key sources (verified live 2026-12-25 unless noted)

### 1. Sushruta Project eTexts — https://sushrutaproject.github.io/eTexts/ (HTTP 200)
TEI XML download per text: "Mūla only" and "Mūla with commentaries".
Charaka 8 sections/126 adhyaya (NIIMH), Sushruta 6/186 (NIIMH, Acharya
1938), Ashtanga Hridaya 6/120 (vedotpatti.in), Madhava Nidana 70
(NIIMH, Acharya 1955), Sharangadhara 3/32 (CCRAS e-book room), Bhela
8/98 (Yamashita), Ashtanga Sangraha 6/149 (SARIT). IAST; Devanagari is a
deterministic transliteration. Source repo: github.com/sushrutaproject/eTexts
(known-of from project blog). **This is the ingestion backbone.**

### 2. SARIT — https://sarit.indology.info / github.com/sarit/SARIT-corpus
TEI P5, CC licences per-file header. Ayurveda files incl.
carakasamhita.xml, susrutasamhita.xml (© Yamashita, Muroya & SARIT,
CC BY-SA 3.0), astangahrdayasamhita.xml (+ Arunadatta Sarvangasundara
10,132 units, Hemadri Ayurvedarasayana 3,277 units), Ashtanga Sangraha.
AyuReader sources page (https://ayureader.in/sources, verified) confirms
counts/licences above. Repo CC-BY-SA-4.0 compatible with attribution +
share-alike; keep per-file provenance.

### 3. Digital Corpus of Sanskrit (DCS) — https://sanskrit-linguistics.org/dcs/
CC BY 4.0, CoNLL-U on GitHub (OliverHellwig/sanskrit, known-of).
Morphological/sandhi-split analysis: Sushruta 99% units, Hridaya 96%,
Charaka 44%, Bhavaprakasha Nighantu 28% (AyuReader). Ashtanga Sangraha
only partial in DCS listings. Best for word-by-word layer later; verse
numbering = DCS sentence counters, may differ from print — don't use as
numbering authority.

### 4. NIIMH e-Samhita + CCRAS APTA — https://niimh.nic.in/ebooks/ ; ccras.res.in/ccras_ebooks
Official (CCRAS/Ministry of AYUSH). e-Charaka, e-Sushruta, e-Madhava
Nidana (Madhukosha+Atankadarpana), readable in 8 Indian scripts +
diacritical + phonetic. APTA: 35 books, 68,415 shlokas — Brihat Trayi,
Laghu Trayi (incl. Bhavaprakasha, Sharangadhara), Ashtanga Sangraha,
nighantus; search open, reading needs login, **copying disabled, no bulk
download/licence** (PMC12139492). Use as cross-check/numbering reference,
not bulk source. eTexts already derived TEI from NIIMH pages for
Charaka/Sushruta/Madhava — prefer that.

### 5. GRETIL — http://gretil.sub.uni-goettingen.de/gretil/1_sanskr/6_sastra/7_ayur/
Plain Unicode IAST-ish texts, "reference purposes only", per-file ©.
Verified: vagaah_u.htm Ashtanga Hridaya (Das & Emmerick 1997, HTTP 200).
Bhavaprakasha only 3 chapters. Also Kyoto Yamashita Sushruta plain text
(cc.kyoto-su.ac.jp, Harvard-Kyoto-ish ASCII, all 6 sthana, Acharya
1931/1938) — useful independent cross-check.

### 6. Others
- **vedicsamhita.in/ayurveda** (verified): Devanagari+IAST readers from
  SARIT; Sushruta English = Bhishagratna 1907–16 (PD); Hridaya/Sangraha
  English = AI translation (CC BY-SA, label if ever used); Charaka
  English CC BY-NC-SA — **NC trap, don't copy into CC-BY-SA repo**.
- **Samhitalay API** (samhitalay.ayupedia.org/developers, verified):
  JSON API, key required, free tier personal/academic/non-commercial,
  commercial/AI-training needs agreement — not suitable as corpus source
  for a public repo.
- **Sanskrit Wikisource**: Bhavaprakasha (Nighantu) CC BY-SA.
- **Archive.org**: Chakradatta 1893 PD scan; Harita Dutt 1901 OCR;
  Kashyapa Chaukhamba scan via sarvakosh/archive mirrors.
- **sanskritdocuments.org**: ITRANS volunteer e-texts, personal/research
  use — check per text; ayurveda coverage thin (known-of).

## Copyright traps
- Modern translations/commentaries: Srikantha Murthy (Hridaya,
  Bhavaprakasha, Sharangadhara), Sharma PV Chakradatta, Tewari Yoga
  Ratnakara, Hindi Vidyotini tikas — all ©, never copy.
- Charaka Samhita Online / Charak Samhita New Edition English: CC BY-NC-SA
  vs repo CC-BY-SA-4.0 (already flagged in corpus files).
- GRETIL transcriptions © transcribers, reference-only — prefer SARIT
  CC BY-SA equivalents of same mula.
- APTA/NIIMH: govt portal, no open licence stated; reading/search only.
- Mula itself: public domain; old commentaries (Chakrapani, Dalhana,
  Arunadatta, Hemadri, Madhukosha) PD in old editions — SARIT/eTexts TEI
  already carries several under CC BY-SA.

## Recommended ingestion order
1. **Ashtanga Hridaya** (SARIT TEI) — all-verse, 120 ch, cleanest parse,
   high student demand; proves TEI→JSON pipeline.
2. **Sushruta** (SARIT/eTexts TEI, incl. Uttara Tantra 66) — Shalya
   relevance; prose/verse mix like Charaka.
3. **Ashtanga Sangraha** (SARIT TEI) — completes Brihat Trayi + Vagbhata pair.
4. **Madhava Nidana** (eTexts TEI) — Laghu Trayi, diagnosis, exam-heavy.
5. **Sharangadhara** (eTexts TEI) — small (32 ch), pharmaceutics.
6. **Bhela** (eTexts TEI) — easy win, fragmentary caveat.
7. **Bhavaprakasha Nighantu** (Wikisource) then full Bhavaprakasha only
   if a clean source/permission emerges.
8. **Kashyapa, Chakradatta, Harita, Yoga Ratnakara** — OCR projects;
   do last, chapter-by-chapter with print verification, draft flags.

Pipeline note: TEI gives IAST mula + numbering; generate Devanagari by
transliteration, pada_breaks from TEI line elements (<l>/<p>), keep
verification_status draft + source_edition + licence per file as now.
