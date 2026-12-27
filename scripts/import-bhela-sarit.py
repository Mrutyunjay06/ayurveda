#!/usr/bin/env python3
"""Convert SARIT bhelasamhita.xml (CC BY-SA 3.0) to draft chapter JSONs in staging/drafts/bhela/.

Mula only. Preserves original sthana/adhyaya/verse numbering incl. manuscript
gaps (missing chapters, SA.2 starting at verse 3, IN.1.0 fragment). <gap>
damage markers and (?) uncertainty are retained in notes; Devanagari uses
[...] for lacunae, never invented text. Empty <note/> anchors dropped.
"""
import importlib.util, json, re, unicodedata
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NS = "{http://www.tei-c.org/ns/1.0}"
spec = importlib.util.spec_from_file_location("charaka", ROOT / "scripts/reimport-charaka-sarit.py")
mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
iast_to_devanagari = mod.iast_to_devanagari

STHANAS = {
 "1": ("sutrasthana","SU","Sutrasthana","सूत्रस्थानम्",30),
 "2": ("nidanasthana","NI","Nidanasthana","निदानस्थानम्",8),
 "3": ("vimanasthana","VI","Vimanasthana","विमानस्थानम्",8),
 "4": ("sharirasthana","SA","Sharirasthana","शारीरस्थानम्",8),
 "5": ("indriyasthana","IN","Indriyasthana","इन्द्रियस्थानम्",12),
 "6": ("chikitsasthana","CI","Chikitsasthana","चिकित्सास्थानम्",30),
 "7": ("kalpasthana","KA","Kalpasthana","कल्पस्थानम्",12),
 "8": ("siddhisthana","SI","Siddhisthana","सिद्धिस्थानम्",12),
}
SOURCE_CH = ("SARIT TEI bhelasamhita.xml (CC BY-SA 3.0; github.com/sarit/SARIT-corpus, retrieved 2026-12-27) "
 "transcribing Bhelasamhita ed. V. S. Venkatasubramania Sastri & C. Raja Rajeswara Sarma (CCRIH, New Delhi, 1977), "
 "single Thanjavur manuscript; mula IAST transcribed, Devanagari by deterministic IAST transliteration, "
 "pada_breaks at TEI caesurae; manuscript lacunae/gaps retained and flagged, no text invented, no translation copied; "
 "draft pending print verification. Licensing: mula public domain; SARIT transcription CC BY-SA 3.0, "
 "compatible with repo CC-BY-SA-4.0 with attribution/share-alike.")
SOURCE_V = "SARIT TEI bhelasamhita.xml (CC BY-SA 3.0) — draft, pending 1977 print verification"

def clean(s): return re.sub(r"\s+", " ", s).strip()

def extract(l):
    """Return (segments split at caesura, notes list)."""
    segments, notes, cur = [], [], []
    def walk(node):
        tag = node.tag.replace(NS, "")
        if tag == "label":
            if node.tail: cur.append(node.tail)
            return
        if tag == "caesura":
            segments.append("".join(cur)); cur.clear()
            if node.tail: cur.append(node.tail)
            return
        if tag == "gap":
            cur.append(f" [gap:{node.get('n','?')}chars] ")
            notes.append(f"Manuscript lacuna: SARIT <gap reason=\"{node.get('reason')}\" n=\"{node.get('n')}\" unit=\"{node.get('unit')}\"/> (damage); no text supplied.")
            if node.tail: cur.append(node.tail)
            return
        if tag == "note":
            t = clean("".join(node.itertext()))
            if t: notes.append(f"SARIT note: {t}")
            if node.tail: cur.append(node.tail)
            return
        if node.text: cur.append(node.text)
        for child in node: walk(child)
        if node.tail and node is not l: cur.append(node.tail)
    if l.text: cur.append(l.text)
    for child in l: walk(child)
    segments.append("".join(cur))
    return [clean(s) for s in segments if clean(s)], notes

def deva(iast):
    # lacuna marker + editorial uncertainty out of Devanagari, into notes already
    s = re.sub(r"\[gap:\d+chars\]", "[...]", iast)
    s = s.replace("(?)", "").replace("?", "").replace('"', "")
    s = re.sub(r"-{3,}", "[...]", s)
    s = s.replace("ẏ", "y").replace("w", "v")
    s = re.sub(r"\s+ṃ(?=[a-zāīūṛ])", "ṃ", s)  # eva ṃvidhair -> evaṃvidhair (sandhi split in TEI)
    return iast_to_devanagari(s)

def main():
    tree = ET.parse(ROOT / "staging/raw/sarit/bhelasamhita.xml")
    outdir = ROOT / "staging/drafts/bhela"; outdir.mkdir(parents=True, exist_ok=True)
    stats = {}
    for div in tree.getroot().findall(f".//{NS}body/{NS}div"):
        sid, code, title_en, title_sa, planned = STHANAS[div.get("n")]
        present = [int(c.get("n")) for c in div.findall(f"{NS}div")]
        for ch in div.findall(f"{NS}div"):
            adhyaya = int(ch.get("n"))
            shlokas = []
            for idx, l in enumerate(ch.findall(f"{NS}l"), 1):
                label_el = l.find(f"{NS}label")
                if label_el is None:
                    continue  # separator line of dashes, not a verse
                label = clean(label_el.text or "")
                m = re.match(r"(\d+)\.(\d+)\.(\d+)", label)
                verse = m.group(3) if m else str(idx)
                segs, notes = extract(l)
                iast = "\n".join(segs)
                if "(?)" in iast or "?" in iast:
                    notes.append("SARIT marks reading uncertain with (?) in IAST; retained in transliteration, omitted from Devanagari.")
                if "cert=\"low\"" in label or l.get("cert") == "low":
                    notes.append("SARIT cert=\"low\" fragment (label malformed in TEI); retained as verse 0 fragment, not renumbered.")
                ed = re.search(r"\(ṃadhukośa[^)]*\)\)", iast)
                if ed:
                    notes.append(f"SARIT editorial cross-reference in mula line moved to notes: {ed.group(0)}")
                    segs = [re.sub(r"\(ṃadhukośa[^)]*\)\)", "", x).strip() for x in segs]
                    segs = [x for x in segs if x]
                    iast = "\n".join(segs)
                if re.search(r"-{3,}", iast):
                    notes.append("Dash lacuna in SARIT IAST retained as [...] in Devanagari; no text supplied.")
                pada = [deva(s) for s in segs]
                shlokas.append({
                    "id": f"BH.{code}.{adhyaya}.{verse}",
                    "grantha": "bhela", "sthana": sid, "adhyaya": adhyaya,
                    "verse_number": verse, "sort_order": len(shlokas) + 1,
                    "meter": "Padya",
                    "sanskrit_devanagari": "\n".join(pada),
                    "transliteration": iast,
                    "pada_breaks": pada,
                    "source_edition": SOURCE_V,
                    "verification_status": "draft",
                    "notes": " ".join(notes),
                })
            missing = [n for n in range(1, planned + 1) if n not in present]
            chapter = {
                "schema_version": "1.0.0", "grantha": "bhela", "grantha_code": "BH",
                "sthana": sid, "sthana_code": code, "adhyaya": adhyaya,
                "title_en": f"{title_en} Adhyaya {adhyaya}",
                "title_sanskrit": f"{title_sa} अध्यायः {adhyaya}",
                "summary_note": (f"Bhela Samhita {title_en} chapter {adhyaya} as surviving in the single Thanjavur manuscript "
                    f"(SARIT TEI, 1977 edition). Chapter title not given in TEI head; generic title used, none invented. "
                    f"Missing chapters in this sthana (not preserved): {missing if missing else 'none'}. Draft mula only."),
                "source_edition": SOURCE_CH,
                "verification_status": "draft",
                "total_expected_verses": len(shlokas),
                "is_sample_subset": False,
                "updated_at": "2026-12-27T00:00:00Z",
                "shlokas": shlokas,
            }
            (outdir / f"{sid}-chapter-{adhyaya:02d}.json").write_text(
                json.dumps(chapter, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        stats[sid] = {"present": present, "planned": planned,
                      "missing": [n for n in range(1, planned+1) if n not in present]}
    print(json.dumps(stats, indent=1))

if __name__ == "__main__":
    main()
