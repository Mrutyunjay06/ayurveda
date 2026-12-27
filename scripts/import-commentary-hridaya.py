#!/usr/bin/env python3
"""Convert eTexts Aṣṭāṅgahṛdaya-full TEI commentary to draft commentary JSON.

Pilot scope (batch 101): Sūtrasthāna adhyāya 1 only, Aruṇadatta
(Sarvāṅgasundarā) + Hemādri (Āyurvedarasāyana).

Source: Sushruta Project eTexts astangahrdaya-full.xml, TEI header licence
"CC0 1.0 Universal (public domain dedication)"; derived from e-Vāgbhaṭa
(vedotpatti.in IAIM/FRLHT, NIIMH e-Samhita software), print source Kunte
et al. 1939. Download:
https://sushrutaproject.github.io/eTexts/eHrdaya/assets/tei/astangahrdaya-full.xml

Alignment model (deterministic, documented, never forced):
- TEI interleaves ab[@type='mula'] blocks with ab[@type='commentary']
  blocks. A commentary block comments on the mula block immediately
  before it.
- A mula block's verse refs are its seg[@type='unit'] @n values (the
  verse(s) ending in that block), mapped to corpus IDs AH.SU.1.<n>.
- A mula block with no seg is the first half of the next numbered verse
  (trailing |N| marker); its commentary maps to AH.SU.1.N, flagged
  partial-half in notes.
- Numbering drift vs the SARIT-based corpus (50 records: 1-48 plus
  29+(1) and 48ū) is handled explicitly for AH.SU.1:
  * maṅgala block (unnumbered in TEI, |1|) -> AH.SU.1.1
  * athāta gadya prose seg 1 -> no corpus record; commentary unmapped
  * parenthetical seg 1 after v.29 -> AH.SU.1.29plus1
  * colophon seg 1 after v.48 (48 1/2) -> AH.SU.1.48u
  * commentary before any mula (Aruṇadatta preface) -> unmapped
- alignment_confidence: exact (1 ref), range (>1 refs), unmapped (0).
- Siglum label (Sa. / Ā. rā.) stripped from text, kept in notes.
- Devanagari by deterministic IAST transliteration (Charaka converter).
- Everything draft, 0 verified. Commentary is a separate layer: never
  counted in mula totals, excluded from default search.

Usage:
  python3 scripts/import-commentary-hridaya.py \
      [--input staging/raw/etexts/astangahrdaya-full.xml]
"""
import argparse, importlib.util, json, re, unicodedata
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NS = "{http://www.tei-c.org/ns/1.0}"
spec = importlib.util.spec_from_file_location("charaka", ROOT / "scripts/reimport-charaka-sarit.py")
_mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(_mod)
iast_to_devanagari = _mod.iast_to_devanagari

SOURCE = (
    "Sushruta Project eTexts astangahrdaya-full.xml (CC0 1.0 Universal public "
    "domain dedication per TEI header; https://sushrutaproject.github.io/eTexts/"
    "eHrdaya/assets/tei/astangahrdaya-full.xml, retrieved 2026-12-27), TEI "
    "edition derived from e-Vagbhata (vedotpatti.in IAIM/FRLHT, NIIMH e-Samhita "
    "software), print source Kunte et al. 1939; commentary IAST transcribed, "
    "Devanagari by deterministic IAST transliteration; verse alignment by "
    "preceding mula block seg numbers (see converter docstring); draft pending "
    "print verification. Cross-checked counts only against SARIT "
    "arunadatta-sarvangasundara.xml (CC BY-SA 3.0); no SARIT text copied."
)
COMMENTATORS = {
    "sarvangasundara": ("arunadatta", "Aruṇadatta", "Sarvāṅgasundarā", "ARU"),
    "ayurvedarasayana": ("hemadri", "Hemādri", "Āyurvedarasāyana", "HEM"),
}


def clean(s):
    return re.sub(r"\s+", " ", unicodedata.normalize("NFC", s or "")).strip()


def devanagari(iast):
    s = iast.replace("''", "'")
    out = iast_to_devanagari(s)
    return clean(out.replace("'", "ऽ"))


def block_text(ab):
    """IAST text of a commentary ab, siglum label removed."""
    parts = []
    if ab.text:
        parts.append(ab.text)
    for c in ab:
        if c.tag == NS + "label":
            if c.tail:
                parts.append(c.tail)
            continue
        parts.append("".join(c.itertext()))
        if c.tail:
            parts.append(c.tail)
        parts.append(" ")
    return clean("".join(parts))


def mula_refs(ab, is_first_mula):
    """Corpus verse refs + notes for a mula block (AH.SU.1 pilot rules)."""
    segs = [s.get("n") for s in ab.findall(f".//{NS}seg[@type='unit']")]
    text = clean("".join(ab.itertext()))
    if is_first_mula:
        return ["AH.SU.1.1"], "Mangala verse unnumbered in TEI; corpus AH.SU.1.1."
    if not segs:
        m = re.search(r"\|(\d+)\|\s*$", text)
        if m:
            return [f"AH.SU.1.{m.group(1)}"], (
                f"Commentary on first half of verse {m.group(1)} "
                "(mula block ends |%s|); second half commented in a later chunk." % m.group(1))
        return [], "Mula block without seg or trailing verse marker; not forced."
    refs, notes = [], []
    for n in segs:
        if n == "1" and "athāta" in text:
            notes.append("athata gadya prose (TEI seg 1) has no corpus verse record "
                         "(SARIT mula corpus omits gadya formulae); commentary unmapped, not forced.")
        elif n == "1" and "sādhyo" in text:
            refs.append("AH.SU.1.29plus1")
            notes.append("Parenthetical verse numbered 1 in TEI = corpus extra verse 29+(1).")
        elif n == "1" and "adhyāyaśataṃ" in text:
            refs.append("AH.SU.1.48u")
            notes.append("Closing half-verse 48 1/2 + colophon (TEI seg 1) = corpus AH.SU.1.48u.")
        else:
            refs.append(f"AH.SU.1.{n}")
    return refs, " ".join(notes)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--input", default="staging/raw/etexts/astangahrdaya-full.xml")
    args = ap.parse_args()
    root = ET.parse(ROOT / args.input).getroot()
    licence = root.findtext(f".//{NS}licence", default="")
    assert "CC0 1.0" in licence, f"Unexpected licence header: {licence!r}"
    sthana = root.find(f".//{NS}div[@type='sthana'][@n='1']")
    chapter = sthana.find(f"{NS}div[@type='adhyaya'][@n='1']")

    records = {k: [] for k in COMMENTATORS}
    current_refs, current_note = [], "Commentary before any mula block (chapter preface); unmapped, not forced."
    seen_mula = False
    for ab in chapter.findall(f"{NS}ab"):
        if ab.get("type") == "mula":
            current_refs, current_note = mula_refs(ab, is_first_mula=not seen_mula)
            seen_mula = True
            continue
        subtype = ab.get("subtype")
        slug, name, work, code = COMMENTATORS[subtype]
        seq = len(records[subtype]) + 1
        iast = block_text(ab)
        assert iast, f"Empty commentary block {subtype} #{seq}"
        refs = list(current_refs)
        confidence = "exact" if len(refs) == 1 else "range" if refs else "unmapped"
        notes = current_note
        if re.search(r"[A-Za-z]", iast):
            notes = (notes + " Source glyph defect retained verbatim "
                     "(Latin letter in IAST, e.g. vyavāYī); pending print verification.").strip()
        records[subtype].append({
            "id": f"COM.{code}.AH.SU.1.{seq}",
            "verse_refs": refs,
            "commentator": name,
            "work": work,
            "text_iast": iast,
            "text_devanagari": devanagari(iast),
            "alignment_confidence": confidence,
            "source_edition": SOURCE,
            "licence": "CC0 1.0 Universal (public domain dedication)",
            "verification_status": "draft",
            "notes": notes,
        })

    for subtype, (slug, name, work, code) in COMMENTATORS.items():
        recs = records[subtype]
        out = {
            "schema_version": "1.0.0",
            "layer": "commentary",
            "grantha": "ashtanga-hridaya",
            "grantha_code": "AH",
            "sthana": "sutrasthana",
            "sthana_code": "SU",
            "adhyaya": 1,
            "commentator": name,
            "commentator_id": slug,
            "work": work,
            "source_edition": SOURCE,
            "licence": "CC0 1.0 Universal (public domain dedication)",
            "verification_status": "draft",
            "updated_at": "2026-12-27T00:00:00Z",
            "records": recs,
        }
        path = ROOT / f"data/commentary/ashtanga-hridaya/{slug}/sutrasthana/chapter-01.json"
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        from collections import Counter
        print(slug, len(recs), dict(Counter(r["alignment_confidence"] for r in recs)),
              "verses covered", len({v for r in recs for v in r["verse_refs"]}),
              "->", path.relative_to(ROOT))


if __name__ == "__main__":
    main()
