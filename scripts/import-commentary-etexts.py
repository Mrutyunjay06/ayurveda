#!/usr/bin/env python3
"""Convert eTexts full-TEI commentary (Sharangadhara, Madhava) to draft JSON.

Batches 104 (Sharangadhara: Adhamalla Dipika + Kashirama Gudharthadipika
+ 2 unattributed, 32 chapters) and 105 (Madhava: Madhukosha by
Vijayarakshita & Shrikanthadatta + Vachaspati Atankadarpana, 70 chapters).
Both TEI headers licence verbatim "CC0 1.0 Universal (public domain
dedication) -- see LICENSE in the repository." (asserted).
Alignment model identical to import-commentary-hridaya.py: commentary
block comments on preceding mula block; mula units aligned to corpus
records by sequence DP (IAST 4-gram containment + TEI number bonus),
drift flagged, unmapped never forced. Editor foot notes (Sharangadhara
editorial, Madhava variant/pathantara) excluded from tika text and
counted per record. Siglum labels stripped. Glyph defects retained +
flagged. Devanagari deterministic. Draft, 0 verified, separate layer.

Usage: python3 scripts/import-commentary-etexts.py sharangadhara|madhava
"""
import argparse, collections, importlib.util, json, re
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NS = "{http://www.tei-c.org/ns/1.0}"
spec = importlib.util.spec_from_file_location("hridaya", ROOT / "scripts/import-commentary-hridaya.py")
H = importlib.util.module_from_spec(spec); spec.loader.exec_module(H)
clean, devanagari, align, GLYPH_DEFECT_RE = H.clean, H.devanagari, H.align, H.GLYPH_DEFECT_RE
LICENCE_VERBATIM = "CC0 1.0 Universal (public domain dedication) -- see LICENSE in the repository."

CONFIGS = {
    "sharangadhara": {
        "file": "sarngadharasamhita-full.xml",
        "url": "https://sushrutaproject.github.io/eTexts/eSharngadhara/assets/tei/sarngadharasamhita-full.xml",
        "grantha": "sharangadhara", "code": "SH",
        "provenance": "TEI edition derived from e-Sharangadhara (CCRAS, Ministry of Ayush, Government of India digitization); TEI header names no print editor or year (open provenance item, as with mula import)",
        "commentators": {
            "dipika": ("adhamalla", "Āḍhamalla", "Dīpikā", "ADH"),
            "gudharthadipika": ("kashirama", "Kāśīrāma", "Gūḍhārthadīpikā", "KAS"),
            "unattributed": ("unattributed", "Unattributed", "Unattributed commentary", "UNA"),
        },
        # khanda n -> (slug, code, chapters)
        "sections": {1: ("purvakhanda", "PU", 7), 2: ("madhyamakhanda", "MA", 12),
                     3: ("uttarakhanda", "UT", 13)},
        "section_type": "khanda",
    },
    "madhava": {
        "file": "madhavanidana-full.xml",
        "url": "https://sushrutaproject.github.io/eTexts/eMadhava/assets/tei/madhavanidana-full.xml",
        "grantha": "madhava-nidana", "code": "MN",
        "provenance": "TEI edition derived from e-Madhavanidana (NIIMH, CCRAS, Government of India digitization), print source Yadavasarman Trivikrama Acharya 1955 (same edition the corpus mula follows)",
        "commentators": {
            "madhukosa": ("madhukosha", "Vijayarakṣita & Śrīkaṇṭhadatta", "Madhukośa", "MAD"),
            "atankadarpana": ("vachaspati", "Vācaspati", "Ātaṅkadarpaṇa", "VAC"),
        },
        "sections": {None: ("nidanasthana", "NI", 70)},
        "section_type": None,
    },
}
MARKER_RE = re.compile(r"(\|\|?\s*\d+(?:\s*1/2|\.5)?\s*\|\|?)")


def source_string(cfg):
    return (
        f"Sushruta Project eTexts {cfg['file']} (TEI header licence verbatim: "
        f"\"{LICENCE_VERBATIM}\"; {cfg['url']}, retrieved 2026-12-27), "
        f"{cfg['provenance']}; commentary IAST transcribed, Devanagari by deterministic "
        "IAST transliteration; verse alignment by preceding mula block, TEI seg/marker "
        "numbers + IAST text match against corpus verse IDs under sequence constraint, "
        "numbering drift flagged in notes, never forced; editor foot notes excluded from "
        "tika text and counted in notes; draft pending print verification."
    )


def mula_units(abs_):
    units = []
    for bi, ab in enumerate(abs_):
        if ab.get("type") != "mula":
            continue
        segs = [s for s in ab.iter(NS + "seg") if s.get("type") == "unit"]
        if segs:
            for s in segs:
                n = s.get("n") or ""
                m = re.match(r"(\d+)", n)
                units.append({"block": bi, "num": int(m.group(1)) if m else None,
                              "range_label": n if "-" in n else None,
                              "text": clean("".join(s.itertext())), "kind": "seg"})
        else:
            text = clean("".join(ab.itertext()))
            buf = ""
            for part in MARKER_RE.split(text):
                buf += part
                if MARKER_RE.fullmatch(part or ""):
                    m = re.search(r"\d+", part)
                    units.append({"block": bi, "num": int(m.group(0)) if m else None,
                                  "range_label": None, "text": buf, "kind": "marker",
                                  "half": ("1/2" in part or ".5" in part)})
                    buf = ""
            if buf.strip():
                units.append({"block": bi, "num": None, "range_label": None,
                              "text": buf, "kind": "plain"})
    return units


def block_text(ab):
    """IAST text, siglum label + editor foot notes excluded. Returns (text, n_notes, untransliterated)."""
    parts, n_notes, untrans = [], 0, False

    def walk(el):
        nonlocal n_notes, untrans
        if el.text:
            parts.append(el.text)
        for c in el:
            tag = c.tag.replace(NS, "")
            if tag == "label":
                pass
            elif tag == "note":
                n_notes += 1
            else:
                if tag == "seg" and c.get("type") == "untransliterated":
                    untrans = True
                walk(c)
            if c.tail:
                parts.append(c.tail)
            parts.append(" ")

    walk(ab)
    return clean("".join(parts)), n_notes, untrans


def block_refs(abs_, units, matches, shlokas):
    by_block = collections.defaultdict(list)
    for ui, u in enumerate(units):
        by_block[u["block"]].append(ui)
    order = {s["id"]: k for k, s in enumerate(shlokas)}
    out = {}
    for bi, ab in enumerate(abs_):
        if ab.get("type") != "mula":
            continue
        refs, notes = [], []
        for ui in by_block.get(bi, []):
            u = units[ui]
            if ui not in matches:
                continue
            for j, ts, _sc in matches[ui]:
                ref = shlokas[j]["id"]
                if ref not in refs:
                    refs.append(ref)
                suffix = ref.rsplit(".", 1)[1]
                if u.get("range_label"):
                    notes.append(f"TEI mula seg range {u['range_label']} (multiple verses in one seg); "
                                 f"text-matched refs include {ref}, draft.")
                elif u["num"] is not None and suffix != str(u["num"]):
                    notes.append(f"Numbering drift: TEI {u['kind']} {u['num']} text-matched to "
                                 f"corpus {ref}; TEI number not forced.")
                elif ts < 0.30:
                    notes.append(f"Mula text redacted/abbreviated in TEI; {ref} assigned by "
                                 "TEI verse number in sequence, draft.")
        refs.sort(key=lambda r: order[r])
        if not refs:
            notes.append("Preceding mula block (intro prose / colophon / unnumbered passage) "
                         "matches no corpus verse; commentary unmapped, not forced.")
        out[bi] = (refs, " ".join(dict.fromkeys(notes)))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("which", choices=CONFIGS)
    args = ap.parse_args()
    cfg = CONFIGS[args.which]
    root = ET.parse(ROOT / "staging/raw/etexts" / cfg["file"]).getroot()
    licence = root.findtext(f".//{NS}licence", default="")
    assert licence == LICENCE_VERBATIM, f"Unexpected licence header: {licence!r}"
    print(f"{cfg['file']} header licence verbatim: {licence!r}")
    source = source_string(cfg)
    grand, per = collections.Counter(), {k: collections.Counter() for k in cfg["commentators"]}

    for sec_n, (sthana, code, n_ch) in cfg["sections"].items():
        if cfg["section_type"]:
            sec = root.find(f".//{NS}div[@type='{cfg['section_type']}'][@n='{sec_n}']")
            assert sec is not None, f"section {sec_n} missing"
        else:
            sec = root
        for ch_n in range(1, n_ch + 1):
            ch = sec.find(f".//{NS}div[@type='adhyaya'][@n='{ch_n}']") if cfg["section_type"] \
                else sec.find(f"{NS}text/{NS}body/{NS}div[@type='adhyaya'][@n='{ch_n}']")
            assert ch is not None, f"{code}.{ch_n} div missing"
            abs_ = ch.findall(f"{NS}ab")
            corpus = ROOT / f"data/samhita/{cfg['grantha']}/{sthana}/chapter-{ch_n:02d}.json"
            shlokas = json.loads(corpus.read_text(encoding="utf-8"))["shlokas"]
            units = mula_units(abs_)
            matches = align(units, shlokas)
            refs_by_block = block_refs(abs_, units, matches, shlokas)
            covered = {r for refs, _ in refs_by_block.values() for r in refs}
            grand.update(units=len(units), units_matched=len(matches),
                         corpus=len(shlokas), covered=len(covered))
            records = {k: [] for k in cfg["commentators"]}
            cur_refs, cur_note = [], "Commentary before any mula block (chapter preface); unmapped, not forced."
            for bi, ab in enumerate(abs_):
                if ab.get("type") == "mula":
                    cur_refs, cur_note = refs_by_block[bi]
                    continue
                assert ab.get("type") == "commentary", (code, ch_n, ab.get("type"))
                subtype = ab.get("subtype")
                slug, name, work, ccode = cfg["commentators"][subtype]
                seq = len(records[subtype]) + 1
                iast, n_notes, untrans = block_text(ab)
                assert iast, f"Empty commentary {code}.{ch_n} {subtype} #{seq}"
                refs = list(cur_refs)
                conf = "exact" if len(refs) == 1 else "range" if refs else "unmapped"
                notes = cur_note
                if subtype == "unattributed":
                    notes = (notes + " No siglum in source; attribution uncertain per TEI header "
                             "(Uttarakhanda 3-4), filed unattributed, never guessed.").strip()
                if n_notes:
                    notes = (notes + f" {n_notes} editor foot note(s) excluded from tika text "
                             "(variant/editorial, not commentator).").strip()
                    per[subtype]["editor_notes_excluded"] += n_notes
                if untrans:
                    notes = (notes + " Contains source seg marked untransliterated, kept in "
                             "source ASCII romanization verbatim, draft.").strip()
                    per[subtype]["untransliterated"] += 1
                if GLYPH_DEFECT_RE.search(iast):
                    notes = (notes + " Source glyph defect retained verbatim (non-IAST Latin "
                             "letter in IAST); pending print verification.").strip()
                    per[subtype]["glyph_defect"] += 1
                records[subtype].append({
                    "id": f"COM.{ccode}.{cfg['code']}.{code}.{ch_n}.{seq}",
                    "verse_refs": refs, "commentator": name, "work": work,
                    "text_iast": iast, "text_devanagari": devanagari(iast),
                    "alignment_confidence": conf, "source_edition": source,
                    "licence": "CC0 1.0 Universal (public domain dedication)",
                    "verification_status": "draft", "notes": notes,
                })
                per[subtype].update(records=1, **{conf: 1})
            for subtype, (slug, name, work, ccode) in cfg["commentators"].items():
                recs = records[subtype]
                if not recs:
                    continue
                per[subtype]["chapters"] += 1
                per[subtype]["verses_covered"] += len({v for r in recs for v in r["verse_refs"]})
                out = {
                    "schema_version": "1.0.0", "layer": "commentary",
                    "grantha": cfg["grantha"], "grantha_code": cfg["code"],
                    "sthana": sthana, "sthana_code": code, "adhyaya": ch_n,
                    "commentator": name, "commentator_id": slug, "work": work,
                    "source_edition": source,
                    "licence": "CC0 1.0 Universal (public domain dedication)",
                    "verification_status": "draft", "updated_at": "2026-12-27T00:00:00Z",
                    "records": recs,
                }
                path = ROOT / f"data/commentary/{cfg['grantha']}/{slug}/{sthana}/chapter-{ch_n:02d}.json"
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
                grand["files"] += 1
            print(f"{cfg['code']}.{code}.{ch_n}: units {len(units)} matched {len(matches)}, "
                  f"corpus {len(shlokas)} covered {len(covered)}, " +
                  ", ".join(f"{cfg['commentators'][k][0]} {len(v)}" for k, v in records.items() if v))
    print("Units/corpus:", dict(grand))
    for subtype, (slug, *_rest) in cfg["commentators"].items():
        print(slug, dict(per[subtype]))


if __name__ == "__main__":
    main()
