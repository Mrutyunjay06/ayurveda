#!/usr/bin/env python3
"""Convert SARIT TEI Chakradatta / Siddhayoga / Rasa Ratna Samuccaya / Rasarnava / Rasaratnakara / Rasa Hridaya Tantra / Kalyanakaraka to draft chapter JSONs.

Usage: python3 scripts/import-sarit-adhikara.py <chakradatta|siddhayoga|rasaratnasamuccaya|rasaratnasamuccaya-ayuryog|rasarnava|rasaratnakara|rasahridayatantra|kalyanakaraka|ayurvedasutram>
Output: staging/drafts/<grantha>/chapter-XX.json (then scripts/import-samhita.mjs gate per chapter).

Licences verified in TEI headers 2026-12-27:
- cakradatta.xml: Copyright 2018 SARIT and Dagmar Wujastyk, CC BY-SA 4.0,
  Nirnayasagara Press Mumbai 1893 (Hariprasada Sharma); commentary not digitized.
  Devanagari-native lg/l, 78 adhikara divs, supplied section digits editorial.
- siddhayoga.xml: Copyright 2018 SARIT and Dagmar Wujastyk, CC BY-SA 4.0,
  Anandashrama Pune 1894; Kusumavali commentary/footnotes not digitized.
  Devanagari-native, 81 divs numbered 1-39,44,41-44,45-75,77-82 (40 misnumbered
  44, 75/76 merged, no 76 div) -> adhyaya/file by sequence, TEI n in notes.
- vagbhata-rasaratnasamuccaya-comms.xml: Copyright Oliver Hellwig 2013-2017
  (chapters 1-17 and 22), CC BY-SA 3.0, Calcutta 1927. Scope here: ch 1-16
  (Hellwig divs) + full AYURYOG ch 17 and 22 only; commentaries in file are
  quote[@type!=base-text] and are excluded. IAST-native; Devanagari by
  deterministic transliteration. Ch 18-21,23-30 (AYURYOG) imported
  separately 2026-12-27 via rasaratnasamuccaya-ayuryog mode: header licence
  wording covers Hellwig ch.1-17,22 only; ch.17-30 digitised by AYURYOG
  (ERC grant 639363, data entry Aurorachana Auroville, TEI encoding
  Liudmila Olalde); clarification email sent to SARIT 2026-12-27, imported
  pending reply, takedown-ready. No CC licence claimed for those chapters.
- rasarnava.xml: Copyright Oliver Hellwig and SARIT, CC BY-SA 4.0 (2021),
  transcribing Rasarnava ed. Praphulla Chandra Ray & Harishchandra Kaviratna,
  Asiatic Society of Bengal, Calcutta 1910; machine-readable version by Oliver
  Hellwig (Digital Corpus of Sanskrit). IAST-native bare l lines (no lg):
  patalas 1-12 verse ends marked by xml:id on final ardha (9 verses only by
  embedded Ras_<patala>.<verse> markers, 6 sub-numbered verses x:1/x:2);
  patalas 13-18 every line xml:id RA_<patala>.<verse>.<line>. Editorial
  topic notes (German/English marked, plus unmarked Sanskrit topic prefixes)
  are prefixed to mula lines in patalas 13-18: RASARNAVA_TOPIC_EXCISIONS is
  the explicit excision table (117 lines); each excised prefix is preserved
  verbatim in that verse's notes, never silently deleted. Identification is
  by metre: excision leaves a complete 16-syllable ardha (16.68.1: 30, as
  68.2; 15.72.1 '???' is zero-syllable). Mantra bijas (14.22.2, 14.23),
  other-metre verses (16.67, 17.46, 18.14, 18.177-178) and mula 'a'
  (18.39) were checked and NOT excised. Speaker rubrics go to notes,
  patala headings to chapter summary, patala 6 colophon excluded from mula
  and quoted in chapter summary. 18 patalas, 2,318 distinct verse numbers,
  2,324 records (6 sub-numbered extra records).
- nityanatha-rasaratnakara-rasayanakhanda.xml: Copyright 2017-2018 SARIT and
  Dagmar Wujastyk, CC BY-SA 4.0, transcribing Rasaratnakara, fourth
  Rasayana-khanda ONLY (PARTIAL work; other khandas not in source/import),
  ed. Yadavasharma Trivikrama Acharya & Ramachandrashastri Panashikara,
  Chaukhamba Sanskrit Pustakalaya, Banaras 1939; machine-readable version by
  Dagmar Wujastyk / AyurYog Project (digitized at Aurochana, TEI conversion
  Liudmila Oalde). IAST-native lg/l, 8 upadeshas. 950 numbered records
  (948 lg + mantra verse 3.194 with number embedded before svaha + prose
  verse 8.185 in a p element) + 74 unnumbered lg + 16 unnumbered prose
  mantra/passage p elements = 1,040 records. Unnumbered records retained in
  sequence with editorial locator verse_number <prev>-<k> (not a source
  number), flagged. Section heads and print footnotes (variant readings)
  go to per-verse notes; upadesha colophons excluded from mula and quoted
  in chapter summary.
- govindabhagavatpada-rasahrdayatantra.xml: Copyright 2016-2018 SARIT,
  CC BY-SA 4.0, transcribing Rasahridayatantra of Govindabhagavatpada with
  Mugdhāvabodhinī commentary of Caturbhuja Miśra, ed. Tryambaka Gurunatha
  Kale & Daulatarama Rasashastri, Chaukhamba Orientalia, Varanasi 1989
  (Vidyavilas Ayurveda Series 5); machine-readable version by Oliver
  Hellwig. Commentary is interleaved as p elements OUTSIDE
  quote[@type=base-text]; mula is deterministically separable as the lg/l
  lines inside base-text quotes only (517 lg). Verse segmentation by the
  GRht_<avabodha>.<verse> references ending mula lines: 513 verses in 19
  avabodhas. Half-verses split across lg (9.5, 9.7, 9.10, 16.10, 18.9,
  19.18, marked ab/cd) are rejoined; two lg each carry two verses
  (3.24+3.25, 9.10cd+9.11) and are split at the reference. 258 editorial
  topic labels inside base-text quotes/lg go to per-verse notes (4 are
  avabodha colophons, quoted in chapter summaries; 2 atha- intro labels
  and 4 heading/intro l lines also to notes, never mula). IAST-native;
  '+' avagraha marker normalised to ' in transliteration, Devanagari by
  deterministic transliteration. Single-ardha verses (3.24, 6.3, 11.2, 12.10,
  13.6, 14.8, 18.57) and 3-line 18.40 retained as sourced, flagged.
- ugraditya-kalyanakaraka.xml: Copyright 2018 SARIT and Dagmar Wujastyk,
  CC BY-SA 4.0, transcribing Kalyanakaraka of Ugraditya, ed. Vardhamana
  Parshvanatha Shastri, Setha Govindaji Ravaji Doshi, Solapura (Sholapur)
  1940; EU Horizon 2020 grant 639363, data entry Aurorachana, prepared by
  Liudmila Olalde; Hindi commentary not digitized. Devanagari-native.
  25 paricchedas + appendix (Parishishta Rishtadhyaya nested in div 25
  after v.57, own head, numbering restarts 1-38) filed as chapter 26.
  3,487 lg grouped into 2,459 numbered verses: unnumbered lg are earlier
  ardhas of the verse whose number ends the group. Hindi section
  headings, print footnotes/variant readings and commentary placeholders
  go to per-verse notes; prose colophons excluded; footnote anchors
  (ref) excised from mula. IAST deterministic from Devanagari.
- ayurvedasutram.xml: Machine-readable version copyright (C) Zoe Slatoff,
  2010, distributed by SARIT under CC BY-SA 3.0 Unported (header verbatim);
  e-text by Slatoff from Shamasastry 1922 (Ayurvedasutram with
  Yoganandanatha commentary, University of Mysore, Mysore 1922), TEI by
  D. Wujastyk and Patrick McAllister. PARTIAL: chapters 1-5 of 16 only
  (header: 'A SARIT edition of chapters 1-5'); commentary NOT in TEI body
  (body is label/item sutra list only, mula separable by construction).
  IAST-native prose sutras: 460 numbered sutras (87/97/97/64/115), numbering
  gaps retained verbatim (1: 34,70; 2: 18,60; 3: 2,82; 4: 22,48; 5: 18
  missing). Corrupt/suspect readings retained verbatim, flagged, never
  emended. Devanagari deterministic; avagraha marker (U+2018, elided a
  after e/o) normalised to ' in IAST and avagraha sign in Devanagari.
Mula only, draft everywhere, verbatim verse numbers, duplicates ID-suffixed.
"""
import importlib.util, json, re, sys, unicodedata
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NS = "{http://www.tei-c.org/ns/1.0}"
DEV_DIGITS = str.maketrans("०१२३४५६७८९", "0123456789")

def load(mod_name, fname):
    spec = importlib.util.spec_from_file_location(mod_name, ROOT / "scripts" / fname)
    mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
    return mod

dev_to_iast = load("bp", "import-bhavaprakasha-wikisource.py").dev_to_iast
iast_to_devanagari = load("charaka", "reimport-charaka-sarit.py").iast_to_devanagari

def clean(s): return re.sub(r"\s+", " ", s or "").strip()

CONFIGS = {
 "chakradatta": dict(
   file="cakradatta.xml", grantha="chakradatta", code="CD", kind="devanagari",
   title_en="Chakradatta", title_sa="चक्रदत्तः", author="Chakrapanidatta",
   total=78, summary="Chakradatta adhikara {n} of 78 from SARIT TEI (CC BY-SA 4.0; Nirnayasagara 1893). "
     "Modern summaries sometimes count 79 adhikaras; TEI has 78 divs, recorded not harmonized. "
     "Generic adhikara title (TEI heads are supplied 'Adhikara N' only). Draft mula only.",
   source_ch=("SARIT TEI cakradatta.xml (CC BY-SA 4.0; Copyright 2018 SARIT and Dagmar Wujastyk, "
     "github.com/INDOLOGY/SARIT-corpus, retrieved 2026-12-27) transcribing Chakradatta, "
     "Nirnayasagara Press Mumbai 1893 (Hariprasada Sharma); commentary in source edition was not "
     "digitized per TEI header; mula Devanagari as transcribed, IAST by deterministic transliteration, "
     "pada_breaks from TEI l lines, supplied editorial section digits moved to notes, verbatim verse "
     "numbers; no translation copied; draft pending 1893 print verification. Licensing: mula public "
     "domain; SARIT transcription CC BY-SA 4.0."),
   source_v="SARIT TEI cakradatta.xml (CC BY-SA 4.0) — draft, pending 1893 print verification"),
 "siddhayoga": dict(
   file="siddhayoga.xml", grantha="siddhayoga", code="SY", kind="devanagari",
   title_en="Siddhayoga (Vrinda Madhava)", title_sa="सिद्धयोगः", author="Vrinda",
   total=82, summary="Siddhayoga adhikara {n} (sequence) of 82 claimed / 81 TEI divs from SARIT TEI "
     "(CC BY-SA 4.0; Anandashrama 1894). TEI div numbering: 40 misnumbered 44, 75/76 merged, no 76 div; "
     "adhyaya/file follow sequence, TEI n recorded in chapter notes. Draft mula only.",
   source_ch=("SARIT TEI siddhayoga.xml (CC BY-SA 4.0; Copyright 2018 SARIT and Dagmar Wujastyk, "
     "github.com/INDOLOGY/SARIT-corpus, retrieved 2026-12-27) transcribing Siddhayoga (Vrinda Madhava), "
     "Anandashrama Pune 1894 (Anandashrama Sanskrit Granthavali 27); Kusumavali commentary and footnotes "
     "were not digitized per TEI header; mula Devanagari as transcribed, IAST by deterministic "
     "transliteration, pada_breaks from TEI l lines, verbatim verse numbers; no translation copied; "
     "draft pending 1894 print verification. Licensing: mula public domain; SARIT transcription CC BY-SA 4.0."),
   source_v="SARIT TEI siddhayoga.xml (CC BY-SA 4.0) — draft, pending 1894 print verification"),
 "rasaratnasamuccaya": dict(
   file="vagbhata-rasaratnasamuccaya-comms.xml", grantha="rasa-ratna-samuccaya", code="RR", kind="iast",
   title_en="Rasa Ratna Samuccaya", title_sa="रसरत्नसमुच्चयः", author="Vagbhata (Rasashastra)",
   total=30, summary="Rasa Ratna Samuccaya adhyaya {n} of 30 from SARIT TEI (CC BY-SA 3.0; Calcutta 1927). "
     "PARTIAL IMPORT: chapters 1-17 and 22 only; chapters 18-21 and 23-30 not imported (outside approved "
     "scope/licence statement). Commentaries in TEI excluded. Draft mula only.",
   source_ch=("SARIT TEI vagbhata-rasaratnasamuccaya-comms.xml (CC BY-SA 3.0; Copyright Oliver Hellwig "
     "2013-2017 chapters 1-17 and 22, github.com/INDOLOGY/SARIT-corpus, retrieved 2026-12-27) "
     "transcribing Rasa Ratna Samuccaya, Calcutta 1927 (Ashubodha Vidyabhushana & Nityabodha Vidyaratna); "
     "base-text quotes only, Bodhini/Tika commentary quotes excluded; mula IAST as transcribed, Devanagari "
     "by deterministic transliteration, pada_breaks from TEI l lines, verbatim verse numbers from VRrs "
     "references; chapters 18-21,23-30 not imported; no translation copied; draft pending 1927 print "
     "verification. Licensing: mula public domain; SARIT transcription CC BY-SA 3.0."),
   source_v="SARIT TEI vagbhata-rasaratnasamuccaya-comms.xml (CC BY-SA 3.0) — draft, pending 1927 print verification"),
 "rasaratnasamuccaya-ayuryog": dict(
   file="vagbhata-rasaratnasamuccaya-comms.xml", grantha="rasa-ratna-samuccaya", code="RR", kind="iast-ayuryog",
   title_en="Rasa Ratna Samuccaya", title_sa="रसरत्नसमुच्चयः", author="Vagbhata (Rasashastra)",
   total=30, summary="Rasa Ratna Samuccaya adhyaya {n} of 30 from SARIT TEI AYURYOG digitisation "
     "(Calcutta 1927). TEI header licence wording (CC BY-SA 3.0) covers Hellwig chapters 1-17,22; "
     "this chapter is AYURYOG/ERC-funded digitisation, licence clarification pending (email sent to "
     "SARIT 2026-12-27), imported pending reply, takedown-ready. Commentaries excluded. Draft mula only.",
   source_ch=("SARIT/AYURYOG TEI vagbhata-rasaratnasamuccaya-comms.xml transcribing Rasa Ratna Samuccaya, "
     "Calcutta 1927 (Ashubodha Vidyabhushana & Nityabodha Vidyaratna), github.com/INDOLOGY/SARIT-corpus, "
     "retrieved 2026-12-27. Chapters 17-30 digitised by AYURYOG, funded by the European Research Council "
     "(ERC) under EU Horizon 2020 grant agreement No 639363; data entry Aurorachana, Auroville; TEI "
     "encoding Liudmila Olalde. Attribution: AYURYOG, Aurorachana, Liudmila Olalde, SARIT. The TEI header "
     "licence wording (CC BY-SA 3.0, Copyright Oliver Hellwig 2013-2017) covers chapters 1-17 and 22; "
     "no CC licence is claimed for this chapter: licence clarification pending, clarification email sent "
     "to SARIT 2026-12-27, imported pending reply, takedown-ready if SARIT/AYURYOG object. Base-text "
     "quotes only, Bodhini/Tika commentary quotes excluded; mula IAST as transcribed, Devanagari by "
     "deterministic transliteration, pada_breaks from TEI l lines, verbatim verse numbers from VRrs "
     "references; no translation copied; draft pending 1927 print verification."),
   source_v=("SARIT/AYURYOG TEI vagbhata-rasaratnasamuccaya-comms.xml, Rasa Ratna Samuccaya AYURYOG chapter "
     "(ERC grant 639363; Aurorachana; Olalde) — licence clarification pending, takedown-ready; draft, "
     "pending 1927 print verification")),
}

def deva_lines(lg, notes):
    lines = []
    for l in lg.findall(f"{NS}l"):
        parts = []
        def walk(node):
            tag = node.tag.replace(NS, "")
            if tag == "supplied":
                t = clean("".join(node.itertext()))
                if re.fullmatch(r"[०-९]+", t):
                    notes.append(f"SARIT supplied editorial section number {t.translate(DEV_DIGITS)} before verse; not mula, moved to notes.")
                elif t:
                    notes.append(f"SARIT supplied text retained in mula: {t}")
                    parts.append(t)
                if node.tail: parts.append(node.tail)
                return
            if tag in ("pb", "lb"):
                if node.tail: parts.append(node.tail)
                return
            if node.text: parts.append(node.text)
            for c in node: walk(c)
            if node is not l and node.tail: parts.append(node.tail)
        if l.text: parts.append(l.text)
        for c in l: walk(c)
        t = clean("".join(parts))
        if t: lines.append(t)
    return lines

def iast_lines(lg, notes):
    lines = []
    for l in lg.findall(f"{NS}l"):
        parts = []
        def walk(node):
            tag = node.tag.replace(NS, "")
            if tag == "note":
                t = clean("".join(node.itertext()))
                if t: notes.append(f"SARIT note: {t}")
                if node.tail: parts.append(node.tail)
                return
            if tag in ("pb", "lb", "label"):
                if node.tail: parts.append(node.tail)
                return
            if node.text: parts.append(node.text)
            for c in node: walk(c)
            if node is not l and node.tail: parts.append(node.tail)
        if l.text: parts.append(l.text)
        for c in l: walk(c)
        t = clean("".join(parts))
        if t: lines.append(t)
    return lines

def convert(cfg):
    tree = ET.parse(ROOT / "staging/raw/sarit" / cfg["file"])
    body = tree.getroot().find(f".//{NS}body")
    divs = body.findall(f"{NS}div")
    chapters = []  # (adhyaya, tei_n, [lg...], extra_note)
    if cfg["kind"] == "devanagari":
        for seq, d in enumerate(divs, 1):
            chapters.append((seq, d.get("n"), d.findall(f"{NS}lg")))
    elif cfg["kind"] == "iast-ayuryog":
        # div index: ch18-21 at 18-21, ch23-30 at 24-31 (Hellwig Parts divs at 16,22 skipped)
        sel = [(n, divs[n]) for n in (18, 19, 20, 21)] + [(n, divs[n + 1]) for n in range(23, 31)]
        for adhyaya, d in sel:
            assert d.get("n") == str(adhyaya), (adhyaya, d.get("n"))
            lgs = []
            for q in d.findall(f"{NS}quote"):
                if q.get("type") == "base-text":
                    lgs.extend(q.findall(f".//{NS}lg"))
            chapters.append((adhyaya, str(adhyaya), lgs))
    else:
        sel = [(i + 1, divs[i]) for i in range(16)] + [(17, divs[17]), (22, divs[23])]
        for adhyaya, d in sel:
            lgs = []
            for q in d.findall(f"{NS}quote"):
                if q.get("type") == "base-text":
                    lgs.extend(q.findall(f".//{NS}lg"))
            chapters.append((adhyaya, str(adhyaya), lgs))
    outdir = ROOT / "staging/drafts" / cfg["grantha"]; outdir.mkdir(parents=True, exist_ok=True)
    total = 0
    for adhyaya, tei_n, lgs in chapters:
        shlokas, seen = [], {}
        for idx, lg in enumerate(lgs, 1):
            notes = []
            if cfg["kind"] == "devanagari":
                lines = deva_lines(lg, notes)
                if not lines: continue
                joined = " ".join(lines)
                m = re.search(r"॥\s*([०-९0-9]+)\s*॥\s*$", joined)
                if m:
                    verse = m.group(1).translate(DEV_DIGITS)
                    lines[-1] = clean(re.sub(r"॥\s*[०-९0-9]+\s*॥\s*$", "॥", lines[-1]))
                else:
                    verse = str(idx)
                    notes.append("No verse number in TEI lg; verse_number assigned by sequence, flagged.")
                pada = lines
                iast = "\n".join(dev_to_iast(x) for x in pada)
            else:
                lines = iast_lines(lg, notes)
                if not lines: continue
                joined = " ".join(lines)
                m = re.search(r"//\s*VRr?s?_(\d+)\.([0-9]+[a-z]*)\s*//\s*$", joined)
                if m:
                    verse = m.group(2)
                    lines[-1] = clean(re.sub(r"//\s*VRr?s?_\d+\.[0-9]+[a-z]*\s*//\s*$", "//", lines[-1]))
                else:
                    verse = str(idx)
                    notes.append("No VRrs verse reference in TEI lg (half-verse/fragment); verse_number assigned by sequence, flagged.")
                # avagraha + marker, heading separators
                lines = [clean(x.replace("+", "'").replace("/--", "/").replace("-\\-", "")) for x in lines]
                lines = [x for x in lines if x and x not in ("/", "//")]
                if not lines: continue
                pada = [iast_to_devanagari(x.replace("?", "").replace('"', "")) for x in lines]
                iast = "\n".join(lines)
            base_id = f"{cfg['code']}.AD.{adhyaya}.{verse}"
            seen[base_id] = seen.get(base_id, 0) + 1
            sid = base_id if seen[base_id] == 1 else f"{base_id}-{seen[base_id]}"
            if seen[base_id] > 1:
                notes.append(f"Duplicate verse number {verse} in source; verse_number verbatim, ID disambiguated with -{seen[base_id]} suffix.")
            shlokas.append({
                "id": sid, "grantha": cfg["grantha"], "sthana": "adhikara", "adhyaya": adhyaya,
                "verse_number": verse, "sort_order": len(shlokas) + 1, "meter": "Padya",
                "sanskrit_devanagari": "\n".join(pada), "transliteration": iast,
                "pada_breaks": pada, "source_edition": cfg["source_v"],
                "verification_status": "draft", "notes": " ".join(notes),
            })
        extra = ""
        if cfg["grantha"] == "siddhayoga" and str(adhyaya) != str(tei_n):
            extra = f" TEI div n={tei_n} at sequence position {adhyaya} (numbering quirk retained in this note)."
        chapter = {
            "schema_version": "1.0.0", "grantha": cfg["grantha"], "grantha_code": cfg["code"],
            "sthana": "adhikara", "sthana_code": "AD", "adhyaya": adhyaya,
            "title_en": f"Adhikara {adhyaya}" if cfg["kind"] == "devanagari" else f"Adhyaya {adhyaya}",
            "title_sanskrit": f"अधिकारः {adhyaya}" if cfg["kind"] == "devanagari" else f"अध्यायः {adhyaya}",
            "summary_note": cfg["summary"].format(n=adhyaya) + extra,
            "source_edition": cfg["source_ch"], "verification_status": "draft",
            "total_expected_verses": len(shlokas), "is_sample_subset": False,
            "updated_at": "2026-12-27T00:00:00Z", "shlokas": shlokas,
        }
        (outdir / f"chapter-{adhyaya:02d}.json").write_text(
            unicodedata.normalize("NFC", json.dumps(chapter, ensure_ascii=False, indent=2)) + "\n", encoding="utf-8")
        total += len(shlokas)
        print(adhyaya, "tei_n", tei_n, len(shlokas))
    print(cfg["grantha"], "chapters", len(chapters), "records", total)

# Explicit topic-note excision table for Rasarnava patalas 13-18:
# TEI line xml:id -> editorial topic-note prefix excised from mula,
# preserved verbatim in the verse notes. See docstring for method.
RASARNAVA_TOPIC_EXCISIONS = {
    'RA_13.8.1': 'mūlabandhana',
    'RA_13.11': 'kṣaṇabandha',
    'RA_13.15': 'drutimelana mit divyauṣadhis',
    'RA_13.17.1': 'melana von druti und rasa',
    'RA_13.18.1': 'sarvadvandvamelāpana',
    'RA_13.19.1': 'loha-, drutimelāpana',
    'RA_13.20.1': 'koṭivedhirasa',
    'RA_13.27.1': 'Erlangen von viṣṇutva durch drutis',
    'RA_13.28.1': 'stambhana verschiedener Metalle',
    'RA_14.2.1': 'rasabandhana, -jāraṇa mit strīrajas',
    'RA_14.9.1': 'saṃkalikā',
    'RA_14.15.1': 'vedhitva',
    'RA_14.38.1': 'vajrabandha',
    'RA_14.47.1': 'lohadehakrāmakaguṭikā',
    'RA_14.49.1': 'rasabandhana',
    'RA_14.56.1': 'Entfernen von grauen Haaren durch vajrabhasma',
    'RA_14.57.1': 'khoṭa aus abhraka usw. -> Langlebigkeit',
    'RA_14.84.1': 'Einsatz dieses bhasmasūtas f￼r śulbavedha',
    'RA_14.86.1': 'melana von bhasmasūta und nāga',
    'RA_14.89.1': 'mit diesem Produkt: śulba -> kanaka',
    'RA_14.92.1': 'śulbavedha mit mṛtapārada',
    'RA_14.98.1': 'vaṅgavedha mit sūtabhasma (1)',
    'RA_14.107.2': 'śulbavedha mit mṛtavaṅga',
    'RA_14.111.1': 'tārāriṣṭavedha',
    'RA_14.115.1': 'vaṅgastambhana mit mṛtavajra',
    'RA_14.121.1': 'siddharasa (?)',
    'RA_14.126.1': 'Herstellung von gutem Silber durch Beimischung von Zinn',
    'RA_14.130.1': 'vaṅgastambhana mit bhasmasūta',
    'RA_14.132.1': 'nāgavedha mit mṛtasūta',
    'RA_14.140.1': 'candrārkarañjana mit vajrabhasma',
    'RA_14.149.1': 'sarvadvandvamelāpana',
    'RA_14.150.1': 'hemadvandva',
    'RA_14.152.1': 'vajramelāpaka, tejaspuṅkha (?)',
    'RA_14.156.1': 'vajrahemamelana',
    'RA_14.158.1': 'vajrahemamelana',
    'RA_14.159.1': 'vajrahemamelana',
    'RA_14.161.1': 'vajrahemamelana',
    'RA_14.163.1': 'drutabandha',
    'RA_14.168.1': 'ratnadruti-rasa-melana',
    'RA_15.2.2': 'vedha mit vaikrānta',
    'RA_15.7.1': 'vaikrāntajāraṇa (?)',
    'RA_15.12.1': 'śvetavaikrānta -> agnisaharasa -> vedha, gegen jarā etc.',
    'RA_15.22.1': 'kṛṣṇavaikrānta -> khoṭa -> sarvalohavedha',
    'RA_15.26.1': 'eben hergestellter Stoff -> sarvalohavedha',
    'RA_15.28.2': 'eben hergestellter Stoff -> sarvalohavedha',
    'RA_15.30': 'pīta = rakta, kṛṣṇa',
    'RA_15.38.6': 'rasabandhana -> bhūmicchidradarśana',
    'RA_15.45.2': 'eben hergest. Produkt (?) -> bandhana, Verzehr -> koṭivedhirasa',
    'RA_15.48.1': 'vedha mit kānta',
    'RA_15.51.1': 'rasakhoṭa -> schrittweiser vedha bis hin zu Gold',
    'RA_15.63.1': 'rasabandha',
    'RA_15.70.2': 'ghoṣavedha',
    'RA_15.78.1': 'aṣṭaloha-kanaka-vedha',
    'RA_15.80.1': 'Weiterverarbeitung des Prod. -> Langlebigkeit, G\ufff6ttlichkeit',
    'RA_15.83.1': 'vaṅgastambhana',
    'RA_15.86.1': 'gandhapiṣṭikā',
    'RA_15.89.1': 'gandhapiṣṭikā',
    'RA_15.99.1': 'nāgamāraṇa mit gandhapiṣṭi',
    'RA_15.102.1': 'Weiterverarbeitung von nāgabhasma -> kanaka',
    'RA_15.107.1': 'kramavedha mit mṛtarasa',
    'RA_15.110.1': 'piṣṭī aus haritāla und gandha -> khoṭa',
    'RA_15.112.1': 'piṣṭī aus nāga, sūta und manaḥśilā -> khoṭa',
    'RA_15.113.1': 'piṣṭī aus heman und gandha -> khoṭa',
    'RA_15.115.1': 'Weiterverarbeitung dieses khoṭas -> khoṭa',
    'RA_15.119.1': 'Weiterverarbeitung dieses khoṭas -> koṭivedhirasa',
    'RA_15.124.1': 'rasakhoṭa mit palāśa-ￖl',
    'RA_15.125.1': 'vedha nach piṣṭīstambhana',
    'RA_15.133.1': 'khoṭa aus versch. Stoffen',
    'RA_15.146.1': 'vedha',
    'RA_15.148.1': 'rasapiṣṭikā',
    'RA_15.150.1': 'rasakhoṭa',
    'RA_15.157.1': 'rasakhoṭa',
    'RA_15.165.1': 'nigalabandha',
    'RA_15.178.1': 'nigala',
    'RA_15.180.1': 'versch. Arten von nigala',
    'RA_15.200.1': 'Herstellung eines bubhukṣitarasas',
    'RA_15.206.1': 'udghāṭa',
    'RA_16.2.2': 'pāradadrāvaṇa',
    'RA_16.6.1': 'rasadrāvaṇa und -jāraṇa',
    'RA_16.10.1': 'sūtajāraṇa',
    'RA_16.16.1': 'drāvaṇa von Juwelen',
    'RA_16.17.1': 'sūtajāraṇa',
    'RA_16.20.1': 'khoṭajāraṇa',
    'RA_16.22.1': 'baddhahemajāraṇa',
    'RA_16.28': 'kāpālirañjana',
    'RA_16.31.1': 'Weiterverarbeitung: Transformation in Gold (kāpālikayoga)',
    'RA_16.35.1': 'rañjana nach verschiedenen Methoden',
    'RA_16.45.1': 'tārarañjana',
    'RA_16.47.1': 'hemarañjana',
    'RA_16.50.1': 'hemarañjana',
    'RA_16.60.1': 'Herstellung eines khoṭas, rañjana',
    'RA_16.68.1': 'Herstellung von koṭivedhirasa (?)',
    'RA_16.77.2': 'kalkavedha',
    'RA_16.89.1': 'mahālatāḥ',
    'RA_17.2.2': 'Herstellung eines vedhakas mit versch. sāraṇa-Prozeduren',
    'RA_17.6.1': 'pāradakrāmaṇa',
    'RA_17.7.1': 'krāmaṇa',
    'RA_17.8.1': 'krāmaṇa',
    'RA_17.9.1': 'krāmaṇa',
    'RA_17.11.1': 'rasakrāmaṇa',
    'RA_17.12.1': 'rasakrāmaṇa',
    'RA_17.13.1': 'rasakrāmaṇa',
    'RA_17.14': 'rasakrāmaṇa',
    'RA_17.25.1': 'silver:: rañjana:: black',
    'RA_17.28.1': 'silver:: rañjana:: removing whiteness',
    'RA_17.52.1': 'gold:: rañjana:: black; extraction from silver',
    'RA_17.89': 'tāradala',
    'RA_17.108.1': 'mṛdūkaraṇa (gen.)',
    'RA_17.113.1': 'candrārka:: mṛdūkaraṇa',
    'RA_17.117.1': 'gold:: rañjana:: red',
    'RA_17.120.1': 'gold:: vedha:: pāṇḍura => divya (improvement of colour)',
    'RA_17.130.1': 'varṇapuṭa (?)',
    'RA_17.152': 'śatāṃśavidhi',
    'RA_17.159.1': 'lead => gold, vedha with mercury',
    'RA_18.13.1': 'rasāyana (cont.)',
    'RA_18.120.1': 'kakārāṣṭaka',
    'RA_15.72.1': '???',
}
# Excisions whose Sanskrit prefix could conceivably be mula (gerund/topic
# ambiguity); flagged uncertain in verse notes pending 1910 print check.
RASARNAVA_UNCERTAIN_EXCISIONS = {'RA_14.9.1', 'RA_14.15.1', 'RA_15.146.1', 'RA_15.178.1'}

RASARNAVA_SOURCE_CH = (
    "SARIT TEI rasarnava.xml (CC BY-SA 4.0; Copyright Oliver Hellwig and SARIT, "
    "github.com/INDOLOGY/SARIT-corpus, retrieved 2026-12-27) transcribing Rasarnava, "
    "ed. Praphulla Chandra Ray and Harishchandra Kaviratna, Asiatic Society of Bengal, "
    "Calcutta 1910; machine-readable version by Oliver Hellwig (Digital Corpus of Sanskrit); "
    "mula IAST as transcribed, Devanagari by deterministic transliteration, pada_breaks from "
    "TEI l lines, verbatim verse numbers; editorial topic notes prefixed to mula lines in "
    "patalas 13-18 excised to per-verse notes (explicit excision table in converter, "
    "metre-verified, uncertain cases flagged); speaker rubrics moved to notes, patala "
    "headings to chapter summary, colophon excluded from mula; no commentary or translation "
    "copied; draft pending 1910 print verification. Licensing: mula public domain; "
    "SARIT transcription CC BY-SA 4.0.")
RASARNAVA_SOURCE_V = "SARIT TEI rasarnava.xml (CC BY-SA 4.0) — draft, pending 1910 print verification"
XML_ID = "{http://www.w3.org/XML/1998/namespace}id"

def _ra_syllables(s):
    return len(re.findall(r"ai|au|[aāiīuūṛṝḷeo]", s.lower()))

def _ra_clean_line(text):
    s = clean(text)
    s = re.sub(r"\s*\((?:RA_)?[\d.:]+\)\s*$", "", s)          # trailing TEI ref
    s = re.sub(r"\s*\|\|\s*Ras_\d+\.\d+\s*(?:\|\||/\*)\s*$", " ||", s)  # embedded marker
    return clean(s)

def convert_rasarnava():
    tree = ET.parse(ROOT / "staging/raw/sarit/rasarnava.xml")
    body = tree.getroot().find(f".//{NS}body")
    divs = body.findall(f"{NS}div")
    assert [d.get("n") for d in divs] == [str(i) for i in range(1, 19)], [d.get("n") for d in divs]
    outdir = ROOT / "staging/drafts/rasarnava"; outdir.mkdir(parents=True, exist_ok=True)
    total = 0; excised = 0
    for div in divs:
        patala = int(div.get("n"))
        kids = list(div)
        heading = clean("".join(kids[0].itertext()))  # head, or heading l in patalas 2-7
        extra = []
        raw_records = []  # (verse_number, id_suffix, [(xml_id, iast_line)], notes)
        if patala <= 12:
            cur, speakers = [], []
            for c in kids[1:]:
                tag = c.tag.replace(NS, "")
                text = clean("".join(c.itertext()))
                if tag == "p":
                    speakers.append(text); continue
                assert tag == "l", (patala, tag, text)
                if not text:
                    extra.append("Empty TEI l element in source ignored."); continue
                if text.startswith("iti śrīpārvatīparameśvarasaṃvāde"):
                    extra.append(f"Colophon excluded from mula, verbatim: {text}"); continue
                cur.append((c.get(XML_ID), text))
                xid = c.get(XML_ID) or ""
                m_id = re.fullmatch(rf"RA_{patala}\.(\d+)(?:\.(\d+))?", xid)
                m_emb = re.search(rf"\|\|\s*Ras_{patala}\.(\d+)\s*(?:\|\||/\*)", text)
                if not (m_id or m_emb):
                    continue
                notes = [f"Speaker rubric in TEI before verse, not mula: {s}." for s in speakers]
                speakers = []
                if m_id and m_id.group(2):  # sub-numbered verse x:1 / x:2
                    verse = f"{m_id.group(1)}:{m_id.group(2)}"
                    suffix = f"{m_id.group(1)}-{m_id.group(2)}"
                    notes.append(f"Sub-numbered verse {verse} verbatim from TEI (xml:id {xid}); "
                                 f"ID uses {suffix} as canonical ID pattern allows no colon.")
                elif m_id:
                    verse = suffix = m_id.group(1)
                else:
                    verse = suffix = m_emb.group(1)
                    notes.append(f"Verse number from embedded Ras_{patala}.{verse} marker in TEI "
                                 "line (no xml:id in source); retained verbatim.")
                if any("/*" in t for _, t in cur):
                    notes.append("TEI /* comment markers stripped from mula lines; flagged for print check.")
                raw_records.append((verse, suffix, cur, notes)); cur = []
            assert not cur, (patala, cur)
            assert not speakers, (patala, speakers)
        else:
            groups, order = {}, []
            for c in kids[1:]:
                tag = c.tag.replace(NS, "")
                text = clean("".join(c.itertext()))
                if tag == "l" and not text:
                    extra.append("Empty TEI l element in source ignored."); continue
                xid = c.get(XML_ID) or ""
                m = re.fullmatch(rf"RA_{patala}\.(\d+)(?:\.(\d+))?", xid)
                assert m, (patala, tag, xid, text)
                verse = m.group(1)
                if verse not in groups:
                    groups[verse] = ([], []); order.append(verse)
                lines, notes = groups[verse]
                if tag == "p":
                    notes.append(f"Speaker rubric in TEI before verse, not mula: "
                                 f"{_ra_clean_line(text).rstrip('/').strip()}.")
                else:
                    assert tag == "l", (patala, tag, text)
                    lines.append((xid, text))
            for verse in order:
                lines, notes = groups[verse]
                raw_records.append((verse, verse, lines, notes))
        shlokas = []
        for verse, suffix, raw_lines, notes in raw_records:
            iast_lines = []
            for xid, text in raw_lines:
                line = _ra_clean_line(text)
                line = clean(line.replace("/*", ""))
                if xid in RASARNAVA_TOPIC_EXCISIONS:
                    prefix = RASARNAVA_TOPIC_EXCISIONS[xid]
                    assert line.startswith(prefix + " "), (xid, prefix, line)
                    line = clean(line[len(prefix):])
                    excised += 1
                    uncertain = (" UNCERTAIN: prefix could conceivably be mula; verify against "
                                 "1910 print." if xid in RASARNAVA_UNCERTAIN_EXCISIONS else "")
                    notes.append(f"Editorial topic note excised from mula and preserved here: "
                                 f"'{prefix}' (TEI line {xid}; remainder is a metrically complete "
                                 f"ardha).{uncertain}")
                iast_lines.append(line)
            assert iast_lines and all(iast_lines), (patala, verse, iast_lines)
            if len(iast_lines) != 2:
                notes.append(f"TEI groups {len(iast_lines)} ardha/mantra line(s) under this verse "
                             "number; retained as sourced, not split or renumbered.")
            if any(_ra_syllables(x) not in (15, 16, 17, 20, 22, 23, 24, 30, 31) for x in iast_lines):
                notes.append("Includes mantra/prose line(s) grouped with this verse in TEI; "
                             "retained verbatim in mula, flagged for print check.")
            pada = [iast_to_devanagari(x.replace("'", "ऽ")) for x in iast_lines]
            shlokas.append({
                "id": f"RA.PA.{patala}.{suffix}", "grantha": "rasarnava", "sthana": "patala",
                "adhyaya": patala, "verse_number": verse, "sort_order": len(shlokas) + 1,
                "meter": "Padya", "sanskrit_devanagari": "\n".join(pada),
                "transliteration": "\n".join(iast_lines), "pada_breaks": pada,
                "source_edition": RASARNAVA_SOURCE_V, "verification_status": "draft",
                "notes": " ".join(notes),
            })
        summary = (f"Rasarnava patala {patala} of 18 from SARIT TEI (CC BY-SA 4.0; Ray & Kaviratna, "
                   f"Calcutta 1910). TEI heading verbatim: {heading}. Draft mula only; editorial "
                   "topic notes in patalas 13-18 excised to per-verse notes.")
        if extra:
            summary += " " + " ".join(extra)
        chapter = {
            "schema_version": "1.0.0", "grantha": "rasarnava", "grantha_code": "RA",
            "sthana": "patala", "sthana_code": "PA", "adhyaya": patala,
            "title_en": f"Patala {patala}", "title_sanskrit": f"पटलः {patala}",
            "summary_note": summary, "source_edition": RASARNAVA_SOURCE_CH,
            "verification_status": "draft", "total_expected_verses": len(shlokas),
            "is_sample_subset": False, "updated_at": "2026-12-27T00:00:00Z", "shlokas": shlokas,
        }
        (outdir / f"chapter-{patala:02d}.json").write_text(
            unicodedata.normalize("NFC", json.dumps(chapter, ensure_ascii=False, indent=2)) + "\n",
            encoding="utf-8")
        total += len(shlokas)
        print(patala, len(shlokas))
    assert excised == len(RASARNAVA_TOPIC_EXCISIONS), (excised, len(RASARNAVA_TOPIC_EXCISIONS))
    print("rasarnava chapters 18 records", total, "topic-note excisions", excised)

RASARATNAKARA_SOURCE_CH = (
    "SARIT TEI nityanatha-rasaratnakara-rasayanakhanda.xml (CC BY-SA 4.0; Copyright "
    "2017-2018 SARIT and Dagmar Wujastyk, github.com/INDOLOGY/SARIT-corpus, retrieved "
    "2026-12-27) transcribing Rasaratnakara of Nityanatha Siddha, fourth Rasayana-khanda "
    "only (PARTIAL work: other khandas are not in this source and are not imported), "
    "ed. Yadavasharma Trivikrama Acharya and Ramachandrashastri Panashikara, Chaukhamba "
    "Sanskrit Pustakalaya, Banaras 1939; machine-readable version by Dagmar Wujastyk / "
    "AyurYog Project (digitized at Aurochana, TEI conversion Liudmila Oalde); mula IAST "
    "as transcribed, Devanagari by deterministic transliteration, pada_breaks from TEI "
    "l lines, verbatim verse numbers, unnumbered passages retained in sequence with "
    "editorial locator numbers and flagged; section headings and print footnotes moved "
    "to per-verse notes, colophons excluded from mula; no commentary or translation "
    "copied; draft pending 1939 print verification. Licensing: mula public domain; "
    "SARIT transcription CC BY-SA 4.0.")
RASARATNAKARA_SOURCE_V = ("SARIT TEI nityanatha-rasaratnakara-rasayanakhanda.xml "
    "(CC BY-SA 4.0; Rasayana-khanda only, PARTIAL) — draft, pending 1939 print verification")

def convert_rasaratnakara():
    tree = ET.parse(ROOT / "staging/raw/sarit/nityanatha-rasaratnakara-rasayanakhanda.xml")
    body = tree.getroot().find(f".//{NS}body")
    divs = body.findall(f"{NS}div")
    assert [d.get("n") for d in divs] == [str(i) for i in range(1, 9)]
    body_head = clean("".join(body.find(f"{NS}head").itertext()))
    body_trailer = clean("".join(body.find(f"{NS}trailer").itertext()))
    body_note_el = body.find(f"{NS}note")
    body_note = clean("".join(body_note_el.itertext())) if body_note_el is not None else ""
    outdir = ROOT / "staging/drafts/rasaratnakara"; outdir.mkdir(parents=True, exist_ok=True)
    total = numbered = unnumbered = prose = footnotes = headings = 0
    for div in divs:
        upa = int(div.get("n"))
        records = []          # dicts, notes list mutable
        pending = []          # heading/label notes for next record
        colophons = []
        upa_head = None
        last_numbered = 0
        un_since = 0

        def add_record(lines, notes, meter):
            nonlocal last_numbered, un_since, numbered, unnumbered
            joined = " ".join(lines)
            m = re.search(r"\|\|\s*(\d+)\s*\|\|(\s*\S.*)?$", joined)
            rec_notes = pending[:] + notes
            pending.clear()
            if m:
                verse = m.group(1)
                tail = clean(m.group(2) or "")
                lines[-1] = clean(re.sub(r"\|\|\s*\d+\s*\|\|.*$", "||" + (f" {tail}" if tail else ""), lines[-1]))
                if tail:
                    rec_notes.append(f"Verse number {verse} embedded in TEI before '{tail}'; "
                                     "number stripped from mula, tail retained verbatim.")
                last_numbered = int(verse); un_since = 0; numbered += 1
            else:
                un_since += 1; unnumbered += 1
                verse = f"{last_numbered}-{un_since}"
                rec_notes.append("Unnumbered passage in TEI (no verse number in source); retained "
                                 f"in sequence after verse {last_numbered}, verse_number {verse} is an "
                                 "editorial locator, not a source number.")
            # print line-break hyphens inside prose: "bhaksa- namantrah" -> joined, flagged
            fixed = []
            for x in lines:
                y = re.sub(r"([a-zāīūṛṝḷṃḥṅñṭḍṇśṣ])-\s+([a-zāīūṛṝḷṃḥṅñṭḍṇśṣ])", r"\1\2", x)
                if y != x:
                    rec_notes.append("Print line-break hyphen+space joined deterministically in mula; "
                                     f"TEI verbatim: '{x}'.")
                fixed.append(y)
            lines = fixed
            if any(re.search(r"\d", x) for x in lines):
                rec_notes.append("ASCII digit in TEI mula retained in transliteration; rendered as "
                                 "Devanagari digit in pada_breaks.")
            pada = [iast_to_devanagari(x.replace("'", "ऽ")).translate(
                        str.maketrans("0123456789", "०१२३४५६७८९")) for x in lines]
            records.append({
                "id": f"RK.UP.{upa}.{verse}", "grantha": "rasaratnakara", "sthana": "upadesha",
                "adhyaya": upa, "verse_number": verse, "sort_order": len(records) + 1,
                "meter": meter, "sanskrit_devanagari": "\n".join(pada),
                "transliteration": "\n".join(lines), "pada_breaks": pada,
                "source_edition": RASARATNAKARA_SOURCE_V, "verification_status": "draft",
                "_notes": rec_notes,
            })

        def walk(node):
            nonlocal upa_head, prose, footnotes, headings
            for c in node:
                tag = c.tag.replace(NS, "")
                if tag == "div":
                    walk(c)
                elif tag == "head":
                    text = clean("".join(c.itertext()))
                    if upa_head is None:
                        upa_head = text
                    else:
                        headings += 1
                        pending.append(f"Section heading in TEI before verse, not mula: {text}")
                elif tag == "epigraph":
                    for sub in c:
                        stag = sub.tag.replace(NS, "")
                        if stag == "label":
                            pending.append(f"TEI epigraph label before verse, not mula: "
                                           f"{clean(''.join(sub.itertext()))}")
                        elif stag == "lg":
                            handle_lg(sub)
                        else:
                            raise AssertionError((upa, stag))
                elif tag == "lg":
                    handle_lg(c)
                elif tag == "p":
                    prose += 1
                    text = clean("".join(c.itertext()))
                    assert text, upa
                    add_record([text], ["Prose passage (TEI p element, mantra/passage) retained "
                                        "as a standalone record, not dropped."], "Gadya (Prose)")
                elif tag == "note":
                    footnotes += 1
                    text = clean("".join(c.itertext()))
                    note = f"Print footnote in TEI (n={c.get('n')}), not mula: {text}"
                    if records:
                        records[-1]["_notes"].append(note)
                    else:
                        pending.append(note)
                elif tag == "trailer":
                    colophons.append(clean("".join(c.itertext())))
                elif tag in ("pb", "lb"):
                    pass
                else:
                    raise AssertionError((upa, tag, clean("".join(c.itertext()))[:120]))

        def handle_lg(lg):
            nonlocal footnotes
            lines, notes = [], []
            for c in lg:
                tag = c.tag.replace(NS, "")
                if tag == "l":
                    # ref children are empty footnote anchors; itertext keeps mula + tails
                    t = clean("".join(c.itertext()))
                    if t: lines.append(t)
                elif tag == "note":
                    footnotes += 1
                    notes.append(f"Print footnote in TEI (n={c.get('n')}), not mula: "
                                 f"{clean(''.join(c.itertext()))}")
                elif tag in ("pb", "lb"):
                    pass
                else:
                    raise AssertionError((upa, tag))
            assert lines, upa
            add_record(lines, notes, "Padya")

        walk(div)
        assert not pending, (upa, pending)
        assert len(colophons) == 1, (upa, colophons)
        for r in records:
            r["notes"] = " ".join(r.pop("_notes"))
        summary = (f"Rasaratnakara, Rasayana-khanda only (PARTIAL work; other khandas not in "
                   f"source/import), upadesha {upa} of 8 from SARIT TEI (CC BY-SA 4.0; Acharya & "
                   f"Panashikara, Banaras 1939). TEI heading verbatim: {upa_head} Colophon excluded "
                   f"from mula, verbatim: {colophons[0]} Draft mula only; unnumbered passages "
                   "retained with editorial locator numbers, section headings and print footnotes "
                   "in per-verse notes.")
        if upa == 1:
            summary += f" Work heading in TEI verbatim: {body_head}"
        if upa == 8:
            summary += (f" Closing trailer excluded from mula, verbatim: {body_trailer} "
                        f"Print footnote after colophon (n={body_note_el.get('n')}), not mula: {body_note}")
        chapter = {
            "schema_version": "1.0.0", "grantha": "rasaratnakara", "grantha_code": "RK",
            "sthana": "upadesha", "sthana_code": "UP", "adhyaya": upa,
            "title_en": f"Upadesha {upa}", "title_sanskrit": f"उपदेशः {upa}",
            "summary_note": summary, "source_edition": RASARATNAKARA_SOURCE_CH,
            "verification_status": "draft", "total_expected_verses": len(records),
            "is_sample_subset": False, "updated_at": "2026-12-27T00:00:00Z", "shlokas": records,
        }
        (outdir / f"chapter-{upa:02d}.json").write_text(
            unicodedata.normalize("NFC", json.dumps(chapter, ensure_ascii=False, indent=2)) + "\n",
            encoding="utf-8")
        total += len(records)
        print(upa, len(records))
    print("rasaratnakara chapters 8 records", total, "numbered", numbered,
          "unnumbered", unnumbered, "prose", prose, "footnotes", footnotes, "headings", headings)
    assert (total, numbered, unnumbered, prose) == (1040, 950, 90, 17), (total, numbered, unnumbered, prose)


RASAHRIDAYA_SOURCE_CH = (
    "SARIT TEI govindabhagavatpada-rasahrdayatantra.xml (CC BY-SA 4.0; Copyright "
    "2016-2018 SARIT, github.com/INDOLOGY/SARIT-corpus, retrieved 2026-12-27) "
    "transcribing Rasahridayatantra of Govindabhagavatpada with Mugdhāvabodhinī "
    "commentary of Caturbhuja Miśra, ed. Tryambaka Gurunatha Kale and Daulatarama "
    "Rasashastri, Chaukhamba Orientalia, Varanasi 1989 (Vidyavilas Ayurveda Series 5); "
    "machine-readable version by Oliver Hellwig; base-text quotes only, interleaved "
    "Mugdhāvabodhinī commentary excluded; mula IAST as transcribed ('+' avagraha "
    "marker normalised to '), Devanagari by deterministic transliteration, pada_breaks "
    "from TEI l lines, verbatim verse numbers from GRht references (ab/cd half-verses "
    "rejoined, two-verse lg split at the reference); editorial topic labels and "
    "heading/intro lines moved to per-verse notes, colophons excluded from mula; "
    "no commentary or translation copied; draft pending 1989 print verification. "
    "Licensing: mula public domain; SARIT transcription CC BY-SA 4.0.")
RASAHRIDAYA_SOURCE_V = ("SARIT TEI govindabhagavatpada-rasahrdayatantra.xml "
    "(CC BY-SA 4.0) — draft, pending 1989 print verification")
# Heading/intro l lines inside base-text lg that are not mula (verbatim).
RASAHRIDAYA_HEADING_LINES = {
    "[Auflösung Pflanzen - amaratva]", "1. svedana>", "2. mardana",
    "atha satvanirgamamabhidhāsyate /",
}
GRHT_REF_RE = re.compile(r"\s*GRht_(\d+)\.(\d+)(ab|cd)?(?:\s*//|\s*/)?\s*$")

def convert_rasahridayatantra():
    tree = ET.parse(ROOT / "staging/raw/sarit/govindabhagavatpada-rasahrdayatantra.xml")
    body = tree.getroot().find(f".//{NS}body")
    divs = body.findall(f"{NS}div")
    assert [d.get("n") for d in divs] == [str(i) for i in range(1, 20)]
    assert all(d.get("subtype") == "avabodha" for d in divs)
    outdir = ROOT / "staging/drafts/rasa-hridaya-tantra"; outdir.mkdir(parents=True, exist_ok=True)
    total = labels = colophons_n = headings = 0
    for div in divs:
        ava = int(div.get("n"))
        records, pending, colophons = [], [], []
        cur_lines, cur_notes, cur_lgs = [], [], set()
        lg_seq = 0
        lg_verses = {}  # lg_seq -> [verse numbers touched]

        def flush(verse):
            nonlocal cur_lines, cur_notes, cur_lgs
            lines = [clean(x.replace("+", "'")) for x in cur_lines]
            notes = cur_notes[:]
            if len(lines) != 2:
                notes.append(f"TEI gives {len(lines)} ardha line(s) for this verse; "
                             "retained as sourced, not split or renumbered.")
            if len(cur_lgs) > 1:
                notes.append("Verse split across TEI lg elements (ab/cd half-verse "
                             "references); rejoined deterministically at the GRht reference.")
            pada = [iast_to_devanagari(x.replace("'", "ऽ")) for x in lines]
            records.append({
                "id": f"RH.AV.{ava}.{verse}", "grantha": "rasa-hridaya-tantra",
                "sthana": "avabodha", "adhyaya": ava, "verse_number": str(verse),
                "sort_order": len(records) + 1, "meter": "Padya",
                "sanskrit_devanagari": "\n".join(pada),
                "transliteration": "\n".join(lines), "pada_breaks": pada,
                "source_edition": RASAHRIDAYA_SOURCE_V, "verification_status": "draft",
                "_notes": notes, "_lgs": sorted(cur_lgs),
            })
            for g in cur_lgs:
                lg_verses.setdefault(g, []).append(verse)
            cur_lines, cur_notes, cur_lgs = [], [], set()

        for quote in div.iter(f"{NS}quote"):
            assert quote.get("type") == "base-text", quote.get("type")
            for child in quote:
                tag = child.tag.replace(NS, "")
                if tag == "label":
                    text = clean("".join(child.itertext()))
                    labels += 1
                    if text.startswith("iti paramahaṃsa"):
                        colophons.append(text); colophons_n += 1
                    else:
                        pending.append(f"Editorial topic/intro label in TEI before verse, "
                                       f"not mula: {text}")
                elif tag == "lg":
                    lg_seq += 1
                    for sub in child:
                        stag = sub.tag.replace(NS, "")
                        if stag == "label":
                            text = clean("".join(sub.itertext()))
                            labels += 1
                            pending.append(f"Editorial topic label in TEI lg, not mula: {text}")
                            continue
                        assert stag == "l", (ava, stag)
                        text = clean("".join(sub.itertext()))
                        if not text:
                            pending.append("Empty TEI l element in source ignored.")
                            continue
                        if text in RASAHRIDAYA_HEADING_LINES:
                            headings += 1
                            pending.append(f"Heading/intro line in TEI lg, not mula: {text}")
                            continue
                        if pending:
                            cur_notes.extend(pending); pending.clear()
                        m = GRHT_REF_RE.search(text)
                        if m:
                            assert int(m.group(1)) == ava, (ava, text)
                            text = clean(GRHT_REF_RE.sub("", text))
                        assert text, (ava, lg_seq)
                        cur_lines.append(text); cur_lgs.add(lg_seq)
                        if m and m.group(3) != "ab":
                            flush(int(m.group(2)))
                        elif m:  # ab half-verse: verse continues in next lg
                            cur_notes.append(
                                f"First half marked GRht_{ava}.{m.group(2)}ab in TEI; "
                                "second half follows in a separate lg.")
                else:
                    raise AssertionError((ava, tag))
        assert not cur_lines and not pending, (ava, cur_lines, pending)
        assert [int(r["verse_number"]) for r in records] == list(range(1, len(records) + 1)), ava
        for r in records:
            shared = [g for g in r.pop("_lgs") if len(lg_verses[g]) > 1]
            if shared:
                r["_notes"].append("TEI lg also carries the adjacent verse; split "
                                   "deterministically at the GRht reference.")
            r["notes"] = " ".join(r.pop("_notes"))
        summary = (f"Rasa Hridaya Tantra avabodha {ava} of 19 from SARIT TEI (CC BY-SA 4.0; "
                   "Kale & Daulatarama, Chaukhamba Orientalia, Varanasi 1989). Draft mula "
                   "only; Mugdhāvabodhinī commentary excluded, editorial topic labels in "
                   "per-verse notes.")
        if colophons:
            summary += " Colophon excluded from mula, verbatim: " + " ".join(colophons)
        chapter = {
            "schema_version": "1.0.0", "grantha": "rasa-hridaya-tantra", "grantha_code": "RH",
            "sthana": "avabodha", "sthana_code": "AV", "adhyaya": ava,
            "title_en": f"Avabodha {ava}", "title_sanskrit": f"अवबोधः {ava}",
            "summary_note": summary, "source_edition": RASAHRIDAYA_SOURCE_CH,
            "verification_status": "draft", "total_expected_verses": len(records),
            "is_sample_subset": False, "updated_at": "2026-12-27T00:00:00Z", "shlokas": records,
        }
        (outdir / f"chapter-{ava:02d}.json").write_text(
            unicodedata.normalize("NFC", json.dumps(chapter, ensure_ascii=False, indent=2)) + "\n",
            encoding="utf-8")
        total += len(records)
        print(ava, len(records))
    print("rasa-hridaya-tantra chapters 19 records", total, "labels", labels,
          "colophons", colophons_n, "heading lines", headings)
    assert (total, labels, colophons_n, headings) == (513, 258, 4, 4), \
        (total, labels, colophons_n, headings)


KALYANAKARAKA_SOURCE_CH = (
    "SARIT TEI ugraditya-kalyanakaraka.xml (CC BY-SA 4.0; Copyright 2018 SARIT "
    "and Dagmar Wujastyk, github.com/INDOLOGY/SARIT-corpus, retrieved 2026-12-27; "
    "transcription funded by EU Horizon 2020 grant agreement No. 639363, data entry "
    "Aurorachana Auroville, prepared for SARIT by Liudmila Olalde) transcribing "
    "Kalyanakaraka of Ugraditya, ed. Vardhamana Parshvanatha Shastri, Setha Govindaji "
    "Ravaji Doshi, Solapura (Sholapur) 1940 (Sakharama Nemachanda Granthamala); "
    "Hindi commentary in source edition was not digitized per TEI header; mula "
    "Devanagari as transcribed, IAST by deterministic transliteration, pada_breaks "
    "from TEI l lines, verbatim verse numbers (unnumbered lg are earlier ardhas of "
    "the verse whose number ends the group, rejoined); Hindi section headings, "
    "print footnotes/variant readings and commentary placeholders moved to per-verse "
    "notes, prose colophons excluded from mula; no commentary or translation copied; "
    "draft pending 1940 print verification. Licensing: mula public domain; "
    "SARIT transcription CC BY-SA 4.0.")
KALYANAKARAKA_SOURCE_V = ("SARIT TEI ugraditya-kalyanakaraka.xml (CC BY-SA 4.0) "
    "— draft, pending 1940 print verification")

def _kk_lg_lines(lg, notes):
    lines = []
    for l in lg.findall(f"{NS}l"):
        parts = []
        def walk(node):
            tag = node.tag.replace(NS, "")
            if tag in ("note", "ref", "pb"):
                if tag == "ref":
                    notes.append(f"Print footnote anchor {clean(''.join(node.itertext()))} "
                                 f"(TEI ref target={node.get('target')}) excised from mula; "
                                 "footnote text in notes where digitized.")
                if node.tail: parts.append(node.tail)
                return
            if node.text: parts.append(node.text)
            for c in node: walk(c)
            if node is not l and node.tail: parts.append(node.tail)
        if l.text: parts.append(l.text)
        for c in l: walk(c)
        t = clean("".join(parts))
        if t: lines.append(t)
    return lines

def convert_kalyanakaraka():
    tree = ET.parse(ROOT / "staging/raw/sarit/ugraditya-kalyanakaraka.xml")
    body = tree.getroot().find(f".//{NS}body")
    divs = body.findall(f"{NS}div")
    assert [d.get("n") for d in divs] == [str(i) for i in range(1, 26)]
    outdir = ROOT / "staging/drafts/kalyanakaraka"; outdir.mkdir(parents=True, exist_ok=True)
    total = headings = footnotes = placeholders = colophons_n = lg_total = 0
    # chapter units: paricchedas 1-25; appendix (Parishishta Rishtadhyaya,
    # nested in div 25 after v.57, own head, numbering restarts 1-38) as ch.26
    units = [(i, divs[i - 1], False) for i in range(1, 26)] + [(26, divs[24], True)]
    for adhyaya, div, is_appendix in units:
        records, pending, colophons = [], [], []
        cur_lines, cur_notes, cur_lgs = [], [], 0
        seen = {}
        prev_verse = [None]
        in_appendix = False
        chapter_head = None

        def flush(verse):
            nonlocal cur_lines, cur_notes, cur_lgs
            lines = cur_lines[:]
            notes = cur_notes[:]
            if cur_lgs > 1:
                notes.append(f"Verse grouped from {cur_lgs} TEI lg elements (unnumbered "
                             "earlier ardha lg rejoined to the numbered closing lg).")
            if len(lines) != 4:
                notes.append(f"TEI gives {len(lines)} pada line(s) for this verse; "
                             "retained as sourced, not split or renumbered.")
            joined = " ".join(lines)
            if "?" in joined:
                notes.append("Source uncertainty marker '?'/'{??}' retained verbatim in mula; "
                             "verify against 1940 print.")
            if "+" in joined:
                notes.append("Source '+' sandhi/word-boundary marker retained verbatim in mula.")
            base_id = f"KK.PA.{adhyaya}.{verse}"
            seen[base_id] = seen.get(base_id, 0) + 1
            sid = base_id if seen[base_id] == 1 else f"{base_id}-{seen[base_id]}"
            if seen[base_id] > 1:
                notes.append(f"Duplicate verse number {verse} in source; verse_number verbatim, "
                             f"ID disambiguated with -{seen[base_id]} suffix.")
            if is_appendix:
                notes.append("Appendix (Parishishta Rishtadhyaya) verse, filed as chapter 26; "
                             "numbering restarts at 1 in source.")
            if prev_verse[0] is not None and int(verse) != prev_verse[0] + 1 and seen[base_id] == 1:
                notes.append(f"Verse numbering jumps {prev_verse[0]} -> {verse} in source; "
                             "retained verbatim, not renumbered (possible print/TEI numbering "
                             "error or grouped verses; verify against 1940 print).")
            prev_verse[0] = int(verse)
            records.append({
                "id": sid, "grantha": "kalyanakaraka", "sthana": "pariccheda",
                "adhyaya": adhyaya, "verse_number": str(verse),
                "sort_order": len(records) + 1, "meter": "Padya",
                "sanskrit_devanagari": "\n".join(lines),
                "transliteration": "\n".join(dev_to_iast(x) for x in lines),
                "pada_breaks": lines, "source_edition": KALYANAKARAKA_SOURCE_V,
                "verification_status": "draft", "_notes": notes,
            })
            cur_lines, cur_notes, cur_lgs = [], [], 0

        def walk(node):
            nonlocal headings, footnotes, placeholders, colophons_n, lg_total
            nonlocal in_appendix, chapter_head, cur_lgs
            for c in node:
                tag = c.tag.replace(NS, "")
                if tag == "div":
                    # appendix boundary inside div 25
                    head_el = c.find(f"{NS}head")
                    head_text = clean("".join(head_el.itertext())) if head_el is not None else ""
                    if head_text.startswith("अथ परिशिष्ट"):
                        in_appendix = True
                        if is_appendix:
                            chapter_head = head_text
                        continue
                    if in_appendix != is_appendix:
                        continue
                    walk(c)
                elif tag == "head":
                    text = clean("".join(c.itertext()))
                    if chapter_head is None and not records and not cur_lines:
                        chapter_head = text
                    else:
                        headings += 1
                        pending.append(f"Hindi section heading in TEI before verse, not mula: {text}")
                elif tag == "lg":
                    lg_total += 1
                    notes = []
                    lines = _kk_lg_lines(c, notes)
                    # variant-reading notes nested in lg
                    for n in c.iter(f"{NS}note"):
                        footnotes += 1
                        notes.append(f"Print footnote/variant reading in TEI (n={n.get('n')}), "
                                     f"not mula: {clean(''.join(n.itertext()))}")
                    assert lines, (adhyaya, clean("".join(c.itertext()))[:120])
                    if pending:
                        cur_notes.extend(pending); pending.clear()
                    cur_notes.extend(notes)
                    cur_lines.extend(lines); cur_lgs += 1
                    joined = " ".join(lines)
                    m = re.search(r"॥\s*([०-९0-9]+)\s*॥\s*$", joined)
                    if m:
                        verse = m.group(1).translate(DEV_DIGITS)
                        cur_lines[-1] = clean(re.sub(r"॥\s*[०-९0-9]+\s*॥\s*$", "॥", cur_lines[-1]))
                        flush(verse)
                elif tag == "p":
                    text = clean("".join(c.itertext()))
                    if "The Hindi commentary was not digitized" in text:
                        placeholders += 1
                        label = clean(text.replace("The Hindi commentary was not digitized.", "")
                                      .strip(" -"))
                        if label and label not in ("भावार्थः", "भावार्थ"):
                            pending.append("Hindi commentary placeholder in TEI (commentary not "
                                           f"digitized), label before verse, not mula: {label}")
                    elif text.startswith("इत्युग्रादित्य"):
                        colophons.append(text); colophons_n += 1
                    elif text:
                        pending.append(f"Prose passage in TEI before verse, not mula: {text}")
                elif tag == "note":
                    footnotes += 1
                    text = clean("".join(c.itertext()))
                    note = f"Print footnote in TEI (n={c.get('n')}), not mula: {text}"
                    if records and not cur_lines:
                        records[-1]["_notes"].append(note)
                    else:
                        pending.append(note)
                elif tag in ("pb", "lb"):
                    pass
                else:
                    raise AssertionError((adhyaya, tag, clean("".join(c.itertext()))[:120]))

        walk(div)
        assert not cur_lines, (adhyaya, cur_lines)
        assert not pending, (adhyaya, pending[:3])
        for r in records:
            r["notes"] = " ".join(r.pop("_notes"))
        if is_appendix:
            title_en = "Appendix: Parishishta Rishtadhyaya"
            title_sa = "परिशिष्टरिष्टाध्यायः"
            summary = ("Kalyanakaraka appendix (Parishishta Rishtadhyaya), filed as chapter 26 "
                       "of 26 (25 paricchedas + appendix) from SARIT TEI (CC BY-SA 4.0; "
                       "Shastri, Solapura/Sholapur 1940). Appendix is nested inside TEI div 25 "
                       "after pariccheda 25 v.57 under its own head 'अथ परिशिष्टरिष्टाध्यायः' "
                       "with verse numbering restarting at 1; it is mula verse, so imported "
                       "as a separate flagged chapter rather than merged into pariccheda 25 "
                       "or dropped. Draft mula only; Hindi headings/footnotes in per-verse notes.")
        else:
            title_en = f"Pariccheda {adhyaya}"
            title_sa = f"परिच्छेदः {adhyaya}"
            summary = (f"Kalyanakaraka pariccheda {adhyaya} of 25 (+ appendix as chapter 26) "
                       "from SARIT TEI (CC BY-SA 4.0; Shastri, Solapura/Sholapur 1940). "
                       f"TEI chapter heading verbatim: {chapter_head} Draft mula only; Hindi "
                       "section headings and print footnotes in per-verse notes, prose "
                       "colophons excluded from mula.")
            if adhyaya == 25:
                summary += (" Appendix (Parishishta Rishtadhyaya) follows v.57 in the TEI and "
                            "is filed separately as chapter 26.")
        if colophons:
            summary += " Colophon excluded from mula, verbatim: " + " ".join(colophons)
        chapter = {
            "schema_version": "1.0.0", "grantha": "kalyanakaraka", "grantha_code": "KK",
            "sthana": "pariccheda", "sthana_code": "PA", "adhyaya": adhyaya,
            "title_en": title_en, "title_sanskrit": title_sa,
            "summary_note": summary, "source_edition": KALYANAKARAKA_SOURCE_CH,
            "verification_status": "draft", "total_expected_verses": len(records),
            "is_sample_subset": False, "updated_at": "2026-12-27T00:00:00Z",
            "shlokas": records,
        }
        (outdir / f"chapter-{adhyaya:02d}.json").write_text(
            unicodedata.normalize("NFC", json.dumps(chapter, ensure_ascii=False, indent=2)) + "\n",
            encoding="utf-8")
        total += len(records)
        print(adhyaya, len(records))
    print("kalyanakaraka chapters 26 records", total, "lg", lg_total, "headings", headings,
          "footnotes", footnotes, "placeholders", placeholders, "colophons", colophons_n)
    assert total == 2459, total



AYURVEDASUTRAM_SOURCE_CH = (
    "SARIT TEI ayurvedasutram.xml (CC BY-SA 3.0; machine-readable version "
    "copyright (C) Zoe Slatoff, 2010, distributed by SARIT under a Creative "
    "Commons Attribution-ShareAlike 3.0 Unported License per TEI header, "
    "github.com/INDOLOGY/SARIT-corpus, retrieved 2026-12-27; e-text prepared "
    "by Zoe Slatoff from Shamasastry 1922, TEI encoding by D. Wujastyk and "
    "Patrick McAllister) transcribing Ayurvedasutram with the commentary of "
    "Yoganandanatha, ed. Rudrapatnam Shamasastry, University of Mysore, "
    "Mysore 1922 (based on three manuscripts per header: Mysore palm-leaf "
    "with commentary in five prasnas, Tanjore and Madras copies of the "
    "sutra text in sixteen prasnas without commentary). PARTIAL TEXT: "
    "chapters 1-5 of 16 only in the SARIT edition; chapters 6-16 not in "
    "source and not imported. TEI body is the mula sutra list only "
    "(label/item pairs); Yoganandanatha commentary is not digitized in the "
    "TEI body and no commentary or translation was copied. Mula IAST as "
    "transcribed, Devanagari by deterministic transliteration (avagraha "
    "marker U+2018 for elided a after e/o normalised to ' in IAST and to "
    "the avagraha sign in Devanagari); prose sutras filed as single-pada "
    "pada_breaks (source gives no pada division; splitting compounds would "
    "be editorial); verbatim sutra numbers with source numbering gaps "
    "retained; corrupt/suspect readings retained verbatim and flagged, "
    "never emended; draft pending 1922 print verification. Licensing: mula "
    "public domain; SARIT transcription CC BY-SA 3.0.")
AYURVEDASUTRAM_SOURCE_V = ("SARIT TEI ayurvedasutram.xml (CC BY-SA 3.0) "
    "PARTIAL chapters 1-5 of 16 — draft, pending 1922 print verification")

def convert_ayurvedasutram():
    tree = ET.parse(ROOT / "staging/raw/sarit/ayurvedasutram.xml")
    body = tree.getroot().find(f".//{NS}body")
    divs = body.findall(f"{NS}div")
    assert [d.get("n") for d in divs] == ["1", "2", "3", "4", "5"]
    outdir = ROOT / "staging/drafts/ayurvedasutram"; outdir.mkdir(parents=True, exist_ok=True)
    total = 0
    expected = {1: 87, 2: 97, 3: 97, 4: 64, 5: 115}
    for div in divs:
        ch = int(div.get("n"))
        head = clean("".join(div.find(f"{NS}head").itertext()))
        assert head == f"Chapter {ch}", head
        pairs, label = [], None
        for c in div.find(f"{NS}list"):
            tag = c.tag.replace(NS, "")
            text = clean("".join(c.itertext()))
            if tag == "label":
                assert label is None
                label = text
            elif tag == "item":
                assert label is not None and text
                pairs.append((label, text)); label = None
            else:
                raise AssertionError((ch, tag))
        assert label is None and len(pairs) == expected[ch], (ch, len(pairs))
        records, prev = [], None
        for lab, raw in pairs:
            m = re.fullmatch(r"(\d+)\.(\d+)", lab)
            assert m and int(m.group(1)) == ch, lab
            verse = m.group(2)
            notes = ["PARTIAL text: Ayurvedasutram chapters 1-5 of 16 only "
                     "in SARIT source; chapters 6-16 not imported."]
            if prev is not None and int(verse) != prev + 1:
                notes.append(f"Sutra numbering jumps {prev} -> {verse} in "
                             "source (missing number(s) retained verbatim, "
                             "not renumbered; verify against 1922 print).")
            prev = int(verse)
            iast = raw.replace("\u2018", "'")
            if "\u2018" in raw:
                notes.append("Source avagraha marker (U+2018, elided initial "
                             "a after e/o) normalised to ' in IAST and to "
                             "avagraha sign in Devanagari.")
            if "\u1e41" in raw:
                notes.append("Source anusvara variant \u1e41 (m with dot "
                             "above) retained in IAST; Devanagari anusvara "
                             "by deterministic transliteration.")
            if "|" in raw:
                notes.append("Source danda marker '|' retained in IAST, "
                             "rendered as danda in Devanagari; internal "
                             "sentence division as transcribed.")
            if "-" in raw:
                notes.append("Source hyphen retained verbatim in mula "
                             "(compound/line-break hyphen as transcribed; "
                             "verify against 1922 print).")
            if "(" in raw:
                notes.append("Parenthetical passage retained verbatim in "
                             "mula as transcribed (apparent quotation/"
                             "insertion in source; verify against 1922 "
                             "print, not excised).")
            if re.search(r"aa|ii|uu", raw):
                notes.append("Suspect doubled vowel retained verbatim, "
                             "never emended; verify against 1922 print.")
            if re.search(r"\b[a-z],", raw):
                notes.append("Isolated vowel letters retained verbatim as "
                             "transcribed (varna list in mula).")
            deva_src = re.sub(r"([eo])\s*'", lambda m: m.group(1) + "\u093d", iast)
            deva = iast_to_devanagari(deva_src)
            records.append({
                "id": f"AY.SU.{ch}.{verse}", "grantha": "ayurvedasutram",
                "sthana": "sutra", "adhyaya": ch, "verse_number": verse,
                "sort_order": len(records) + 1, "meter": "Gadya (Prose)",
                "sanskrit_devanagari": deva, "transliteration": iast,
                "pada_breaks": [deva],
                "source_edition": AYURVEDASUTRAM_SOURCE_V,
                "verification_status": "draft", "notes": " ".join(notes),
            })
        gaps = sorted(set(range(1, prev + 1)) - {int(r["verse_number"]) for r in records})
        summary = (f"Ayurvedasutram chapter {ch} of 16 — PARTIAL import: "
                   "chapters 1-5 of 16 only in SARIT TEI (CC BY-SA 3.0; "
                   "Shamasastry, Mysore 1922), chapters 6-16 not in source "
                   "and not imported. TEI head verbatim: "
                   f"'{head}'. {len(records)} prose sutras, numbering "
                   f"1-{prev} with source gaps at {gaps} retained verbatim. "
                   "Mula only (Yoganandanatha commentary not digitized in "
                   "TEI body); corrupt/suspect readings retained verbatim "
                   "and flagged, never emended. Draft pending 1922 print "
                   "verification.")
        chapter = {
            "schema_version": "1.0.0", "grantha": "ayurvedasutram",
            "grantha_code": "AY", "sthana": "sutra", "sthana_code": "SU",
            "adhyaya": ch,
            "title_en": f"Chapter {ch} of 16 (PARTIAL: chapters 1-5 only)",
            "title_sanskrit": f"अध्यायः {ch}",
            "summary_note": summary,
            "source_edition": AYURVEDASUTRAM_SOURCE_CH,
            "verification_status": "draft",
            "total_expected_verses": len(records),
            "is_sample_subset": False, "updated_at": "2026-12-27T00:00:00Z",
            "shlokas": records,
        }
        (outdir / f"chapter-{ch:02d}.json").write_text(
            unicodedata.normalize("NFC", json.dumps(chapter, ensure_ascii=False, indent=2)) + "\n",
            encoding="utf-8")
        total += len(records)
        print(ch, len(records), "gaps", gaps)
    print("ayurvedasutram chapters 5 of 16 (PARTIAL) records", total)
    assert total == 460, total


if __name__ == "__main__":
    if sys.argv[1] == "rasarnava":
        convert_rasarnava()
    elif sys.argv[1] == "rasaratnakara":
        convert_rasaratnakara()
    elif sys.argv[1] == "rasahridayatantra":
        convert_rasahridayatantra()
    elif sys.argv[1] == "kalyanakaraka":
        convert_kalyanakaraka()
    elif sys.argv[1] == "ayurvedasutram":
        convert_ayurvedasutram()
    else:
        convert(CONFIGS[sys.argv[1]])
