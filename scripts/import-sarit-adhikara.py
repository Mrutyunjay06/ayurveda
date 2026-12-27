#!/usr/bin/env python3
"""Convert SARIT TEI Chakradatta / Siddhayoga / Rasa Ratna Samuccaya to draft chapter JSONs.

Usage: python3 scripts/import-sarit-adhikara.py <chakradatta|siddhayoga|rasaratnasamuccaya|rasaratnasamuccaya-ayuryog>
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

if __name__ == "__main__":
    convert(CONFIGS[sys.argv[1]])
