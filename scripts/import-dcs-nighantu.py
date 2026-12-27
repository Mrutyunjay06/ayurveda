#!/usr/bin/env python3
"""Convert DCS CoNLL-U Nighantu dumps to draft chapter JSONs.

Source: Digital Corpus of Sanskrit (Oliver Hellwig), GitHub
OliverHellwig/sanskrit dcs/data/conllu/files/<Text>/ pinned commit
8aeed5a1343d0e48b64eb32af8c00e8c6eb29359, retrieved 2026-12-27.
Licence discrepancy flagged, not silently resolved: GitHub dcs/data
readme states CC BY 4.0; DCS website impressum states CC BY 3.0.
Attribution to Oliver Hellwig / DCS either way. DCS names no printed
edition for Raja/Dhanvantari/Madanapala (editor/publisher blank), so
edition is recorded unknown; numbering is DCS sent_counter, which may
differ from printed editions. Mula reconstructed deterministically
from CoNLL-U '# text' half-verse lines grouped by sent_counter;
tokens used only for pada_breaks (Unsandhied forms, mostly
machine-reconstructed in DCS, flagged). Devanagari by deterministic
IAST transliteration. Draft everywhere, 0 verified.
Ashtanga Nighantu NOT imported: DCS edition is P. V. Sharma, Madras
1973, presumptively in copyright; DCS CC grant does not clear it.
"""
import importlib.util, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location("charaka", ROOT / "scripts/reimport-charaka-sarit.py")
mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
iast_to_devanagari = mod.iast_to_devanagari

COMMIT = "8aeed5a1343d0e48b64eb32af8c00e8c6eb29359"
LIC = ("Digital Corpus of Sanskrit (DCS) CoNLL-U dump, Oliver Hellwig, "
       "github.com/OliverHellwig/sanskrit commit " + COMMIT + ", retrieved 2026-12-27. "
       "Licence discrepancy flagged: GitHub dcs/data readme states CC BY 4.0, "
       "DCS website impressum states CC BY 3.0 Unported; attribution to Oliver Hellwig/DCS. "
       "DCS metadata names no printed edition/editor/year for this text (edition unknown); "
       "verse numbering is DCS sent_counter and may differ from printed editions. "
       "Mula from CoNLL-U '# text' lines grouped by sent_counter; Devanagari by deterministic "
       "IAST transliteration; pada_breaks from DCS Unsandhied token forms (mostly "
       "machine-reconstructed); draft pending print verification against a public-domain edition.")

def parse_conllu(path):
    """Return list of (counter, subcounter, text, [unsandhied forms])."""
    blocks, cur = [], None
    for line in Path(path).read_text(encoding="utf-8").splitlines():
        if line.startswith("# text = "):
            cur = {"text": line[9:].strip(), "counter": None, "sub": "", "pada": []}
            blocks.append(cur)
        elif line.startswith("# sent_counter = ") and cur is not None:
            cur["counter"] = int(line.split("=")[1])
        elif line.startswith("# sent_subcounter =") and cur is not None:
            cur["sub"] = line.split("=", 1)[1].strip()
        elif cur is not None and line and not line.startswith("#"):
            cols = line.split("\t")
            if len(cols) >= 10 and "-" not in cols[0] and "." not in cols[0]:
                m = re.search(r"Unsandhied=([^|]+)", cols[9])
                if m: cur["pada"].append(m.group(1))
    return [b for b in blocks if b["counter"] is not None and b["text"]]

def group_verses(blocks):
    """Group half-verse blocks by counter, preserving order."""
    verses, seen = [], {}
    for b in blocks:
        if b["counter"] not in seen:
            seen[b["counter"]] = []
            verses.append((b["counter"], seen[b["counter"]]))
        seen[b["counter"]].append(b)
    return verses

def deva(iast):
    s = iast.replace("ẏ", "y").replace('"', "")
    return iast_to_devanagari(s)

def make_shlokas(verses, grantha, code, adhyaya, source_v, verse_offset=0, renumber=False, note_prefix=""):
    out = []
    for i, (counter, blocks) in enumerate(verses):
        vn = str(verse_offset + i + 1) if renumber else str(counter)
        lines = [b["text"] for b in blocks]
        pada_iast = []
        for b in blocks: pada_iast.extend(b["pada"])
        notes = []
        # German editorial lacuna markers in DCS text (e.g. '[... au10 Zeichenjh]')
        # move to notes; Devanagari/transliteration keep '[...]' only.
        cleaned = []
        for l in lines:
            m = re.search(r"\[\.\.\. [^\]]*\]", l)
            if m:
                notes.append(f"DCS editorial lacuna marker retained in notes: {m.group(0)}")
                l = l.replace(m.group(0), "[...]")
            cleaned.append(l)
        lines = cleaned
        if note_prefix: notes.append(note_prefix)
        if renumber: notes.append(f"DCS sent_counter {counter} in its sub-file; renumbered sequentially within varga.")
        if len(blocks) == 1 and blocks[0]["sub"] in ("1", "2"):
            notes.append("Single half-verse in DCS source (other half absent); retained as sourced, not completed.")
        if any(b["sub"] == "" for b in blocks):
            notes.append("DCS sent_subcounter empty (short heading-like line); retained with DCS numbering.")
        if len(blocks) > 2:
            notes.append(f"{len(blocks)} half-verse lines in DCS (long metre); grouped as one record.")
        dev_lines = [deva(l) for l in lines]
        out.append({
            "id": f"{code}.VA.{adhyaya}.{vn}",
            "grantha": grantha, "sthana": "nighantu", "adhyaya": adhyaya,
            "verse_number": vn, "sort_order": 0,  # filled by caller
            "meter": "Padya",
            "sanskrit_devanagari": "\n".join(dev_lines),
            "transliteration": "\n".join(lines),
            "pada_breaks": [deva(p) for p in pada_iast] or dev_lines,
            "source_edition": source_v,
            "verification_status": "draft",
            "notes": " ".join(notes),
        })
    return out

def write_chapter(grantha, code, adhyaya, title_en, title_sa, summary, source_ch, shlokas):
    for i, s in enumerate(shlokas): s["sort_order"] = i + 1
    # duplicate ID guard
    ids = [s["id"] for s in shlokas]
    assert len(ids) == len(set(ids)), f"dup ids {grantha} {adhyaya}"
    chapter = {
        "schema_version": "1.0.0", "grantha": grantha, "grantha_code": code,
        "sthana": "nighantu", "sthana_code": "VA", "adhyaya": adhyaya,
        "title_en": title_en, "title_sanskrit": title_sa,
        "summary_note": summary, "source_edition": source_ch,
        "verification_status": "draft", "total_expected_verses": len(shlokas),
        "is_sample_subset": False, "updated_at": "2026-12-27T00:00:00Z",
        "shlokas": shlokas,
    }
    outdir = ROOT / "data/samhita" / grantha / "nighantu"
    outdir.mkdir(parents=True, exist_ok=True)
    (outdir / f"chapter-{adhyaya:02d}.json").write_text(
        json.dumps(chapter, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return len(shlokas)

RAJA_VARGAS = [
    (1, "Ānūpādivarga", "आनूपादिवर्गः", ["0002"]),
    (2, "Dharaṇyādivarga", "धरण्यादिवर्गः", ["0003"]),
    (3, "Guḍūcyādivarga", "गुडूच्यादिवर्गः", ["0004"]),
    (4, "Śatāhvādivarga", "शताह्वादिवर्गः", ["0007"]),
    (5, "Parpaṭādivarga", "पर्पटादिवर्गः", ["0005"]),
    (6, "Pippalyādivarga", "पिप्पल्यादिवर्गः", ["0006"]),
    (7, "Mūlakādivarga", "मूलकादिवर्गः", ["0008"]),
    (8, "Śālmalyādivarga", "शाल्मल्यादिवर्गः", ["0009"]),
    (9, "Prabhadrādivarga", "प्रभद्रादिवर्गः", ["0010"]),
    (10, "Karavīrādivarga", "करवीरादिवर्गः", ["0011"]),
    (11, "Āmrādivarga", "आम्रादिवर्गः", ["0012"]),
    (12, "Candanādivarga", "चन्दनादिवर्गः", ["0013"]),
    (13, "Suvarṇādivarga", "सुवर्णादिवर्गः", ["0014"]),
    (14, "Pānīyādivarga", "पानीयादिवर्गः", ["0015"]),
    (15, "Kṣīrādivarga", "क्षीरादिवर्गः", ["0016"]),
    (16, "Śālyādivarga", "शाल्यादिवर्गः", ["0017"]),
    (17, "Māṃsādivarga", "मांसादिवर्गः", ["0018"]),
    (18, "Manuṣyādivarga", "मनुष्यादिवर्गः", ["0019"]),
    (19, "Siṃhādivarga", "सिंहादिवर्गः", ["0020"]),
    (20, "Rogādivarga", "रोगादिवर्गः", ["0021"]),
    (21, "Sattvādivarga", "सत्त्वादिवर्गः", ["0022"]),
    (22, "Miśrakādivarga", "मिश्रकादिवर्गः", ["0023"]),
    (23, "Ekārthādivarga", "एकार्थादिवर्गः",
     ["0024", "0025", "0026", "0027", "0028", "0029", "0030", "0031", "0032", "0033", "0034"]),
]

def find_file(srcdir, prefix):
    hits = sorted(Path(srcdir).glob(f"*-{prefix}-*.conllu"))
    assert len(hits) == 1, (srcdir, prefix, hits)
    return hits[0]

def import_raja(srcdir):
    source_ch = "DCS CoNLL-U Rajanighantu (Narahari) — " + LIC + \
        " DCS status complete but gaps retained/flagged: Dharanyadi ends mid-verse, " \
        "Ksiradi counters 33-38 missing, Ekarthadi subsections Pancartha/Sadartha/" \
        "Navartha/Ekadasartha empty in DCS dump."
    source_v = "DCS CoNLL-U Rajanighantu (CC BY 4.0 per GitHub dump / CC BY 3.0 per DCS impressum; edition unknown) — draft, DCS numbering"
    total = 0
    # intro files prepended to varga 1 as verse 0.x
    intro = []
    for prefix, label in [("0000", "DCS intro chapter 0"), ("0001", "DCS intro (Gr.)")]:
        intro += group_verses(parse_conllu(find_file(srcdir, prefix)))
    for adhyaya, title, title_sa, prefixes in RAJA_VARGAS:
        shlokas = []
        if adhyaya == 1:
            for i, (counter, blocks) in enumerate(intro):
                s = make_shlokas([(counter, blocks)], "raja-nighantu", "RN", 1, source_v,
                                 note_prefix="Introductory verses (DCS intro files) filed before varga 1 with 0-x numbering.")[0]
                s["verse_number"] = f"0-{i+1}"
                s["id"] = f"RN.VA.1.0-{i+1}"
                shlokas.append(s)
        offset = 0
        for prefix in prefixes:
            verses = group_verses(parse_conllu(find_file(srcdir, prefix)))
            if len(prefixes) > 1:  # Ekarthadi sub-files: renumber sequentially
                sub = find_file(srcdir, prefix).name
                shlokas += make_shlokas(verses, "raja-nighantu", "RN", adhyaya, source_v,
                                        verse_offset=offset, renumber=True,
                                        note_prefix=f"Ekarthadi subsection file {sub}.")
                offset += len(verses)
            else:
                shlokas += make_shlokas(verses, "raja-nighantu", "RN", adhyaya, source_v)
        summary = (f"Rajanighantu {title} (varga {adhyaya} of 23) from DCS CoNLL-U dump. "
                   f"DCS names no printed edition; numbering is DCS sent_counter. Draft mula only.")
        if adhyaya == 1:
            summary += " Introductory verses prepended as 0-x."
        if adhyaya == 23:
            summary += (" Ekarthadi subsections combined and renumbered sequentially; "
                        "Pancartha/Sadartha/Navartha/Ekadasartha empty in DCS dump (missing, flagged).")
        n = write_chapter("raja-nighantu", "RN", adhyaya, f"{title} (Varga {adhyaya})",
                          title_sa, summary, source_ch, shlokas)
        print("raja", adhyaya, title, n); total += n
    print("raja total", total)

def import_partial(srcdir, grantha, code, name, vargas, missing_note):
    source_ch = f"DCS CoNLL-U {name} — PARTIAL. " + LIC + " " + missing_note
    source_v = f"DCS CoNLL-U {name} (CC BY 4.0 per GitHub dump / CC BY 3.0 per DCS impressum; edition unknown; PARTIAL) — draft, DCS numbering"
    total = 0
    for adhyaya, title, title_sa, prefix in vargas:
        verses = group_verses(parse_conllu(find_file(srcdir, prefix)))
        shlokas = make_shlokas(verses, grantha, code, adhyaya, source_v)
        summary = (f"{name} {title} (varga {adhyaya}) from DCS CoNLL-U dump — PARTIAL text. "
                   f"{missing_note} DCS names no printed edition; numbering is DCS sent_counter. Draft mula only.")
        n = write_chapter(grantha, code, adhyaya, f"{title} (Varga {adhyaya}, PARTIAL)",
                          title_sa, summary, source_ch, shlokas)
        print(grantha, adhyaya, title, n); total += n
    print(grantha, "total", total)

if __name__ == "__main__":
    base = Path(sys.argv[1] if len(sys.argv) > 1 else "/tmp/dcs")
    import_raja(base / "Rājanighaṇṭu")
    import_partial(base / "Dhanvantarinighaṇṭu", "dhanvantari-nighantu", "DN",
                   "Dhanvantari Nighantu",
                   [(1, "Guḍūcyādivarga", "गुडूच्यादिवर्गः", "0000"),
                    (2, "Śatapuṣpādivarga", "शतपुष्पादिवर्गः", "0001"),
                    (3, "Candanādivarga", "चन्दनादिवर्गः", "0002"),
                    (6, "Suvarṇādivarga", "सुवर्णादिवर्गः", "0003")],
                   "Only vargas 1,2,3,6 of 7 in DCS; vargas 4 Karaviradi, 5 Amradi, 7 Misrakadi missing.")
    import_partial(base / "Madanapālanighaṇṭu", "madanapala-nighantu", "MP",
                   "Madanapala Nighantu",
                   [(1, "Abhayādivarga", "अभयादिवर्गः", "0000"),
                    (2, "Śuṇṭhyādivarga", "शुण्ठ्यादिवर्गः", "0001"),
                    (4, "Suvarṇādivarga", "सुवर्णादिवर्गः", "0002")],
                   "Only vargas 1,2,4 of 13 in DCS; vargas 3 and 5-13 missing. "
                   "DCS metadata author 'Vinoda', year 1897 with no editor/publisher (unidentified edition).")
