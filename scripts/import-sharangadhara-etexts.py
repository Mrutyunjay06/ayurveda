#!/usr/bin/env python3
"""Convert Sushruta Project eTexts Sharangadhara TEI mula (CC0 1.0) to draft JSONs.

Companion to scripts/import-madhava-etexts.py (same eTexts TEI family:
seg[@type=unit] / lg[@part] / note[@type=editorial]); reuses its clean /
deva_line / translit_line helpers. Sharangadhara differs from Madhava:
- 3 khanda divs (Purva 7, Madhyama 12, Uttara 13 adhyayas); adhyaya
  numbering is per-khanda in the TEI (sd.1.1-sd.3.13) and is followed here:
  SH.PU/MA/UT.<adhyaya>.<verse>, data/samhita/sharangadhara/<khanda>/.
- Prose recipe headings stand as seg direct text (707) or ab text; kept as
  the record's first line, trailing "--"/"-" separator stripped.
- lg[@part=I/M] in ab is a pending first/middle fragment joining the next
  seg (441 I + 5 M); lg[@part=F]/plain lg in ab is a standalone verse
  (numbered by its ||N| marker when present, else an unnumbered
  concluding/additional half-verse retained as sourced).
- Colophons appear as a final seg (n = adhyaya number), a seg/lg tail, or
  after a concluding half-verse inside the final seg; excluded from the
  verse count and quoted in summary_note. A stray half-line after the
  colophon (Purva 3) is retained as a flagged standalone record.
- Print numbering typos/gaps/duplicates/ranges are verbatim in
  verse_number (e.g. ||458||, ||364||, ||911||, ||982||, 168 for 138,
  duplicate 118, 225 for 125, 40-44, 195-197), flagged in notes; record
  IDs use verse_number plus an occurrence suffix (-2, ...) only where the
  source repeats a number. Never renumbered.
- 118 editorial notes and inline variant readings ('x' pa. etc.) move to
  per-verse notes. Commentary prose embedded in one seg (Uttara 11,
  seg 40-44) moves to notes, keeping only its mula heading as text.
- TEI header names NO print editor/year: provenance says exactly that
  (CCRAS digitization, Sushruta Project TEI, CC0 1.0). Draft, 0 verified.
  Devanagari is deterministic IAST transliteration; pada_breaks = TEI lines.

Usage:
  python3 scripts/import-sharangadhara-etexts.py \
      [--input staging/raw/etexts/sarngadharasamhita-mula.xml] \
      [--outdir staging/drafts/sharangadhara]
Download: https://sushrutaproject.github.io/eTexts/eSharngadhara/assets/tei/sarngadharasamhita-mula.xml
"""
import argparse, importlib.util, json, re
import xml.etree.ElementTree as ET
from dataclasses import dataclass, field
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NS = "{http://www.tei-c.org/ns/1.0}"
spec = importlib.util.spec_from_file_location("madhava", ROOT / "scripts/import-madhava-etexts.py")
_mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(_mod)
clean, deva_line, translit_line, ascii_fold = _mod.clean, _mod.deva_line, _mod.translit_line, _mod.ascii_fold

KHANDAS = {  # TEI khanda n -> (sthana id, code, title_en, title_sanskrit)
    "1": ("purvakhanda", "PU", "Purvakhanda", "पूर्वखण्डम्"),
    "2": ("madhyamakhanda", "MA", "Madhyamakhanda", "मध्यमखण्डम्"),
    "3": ("uttarakhanda", "UT", "Uttarakhanda", "उत्तरखण्डम्"),
}
SOURCE_CH = (
    "Sushruta Project eTexts sarngadharasamhita-mula.xml (CC0 1.0; "
    "https://sushrutaproject.github.io/eTexts/eSharngadhara/assets/tei/sarngadharasamhita-mula.xml, "
    "retrieved 2026-12-27), TEI root-text (mula) edition derived from the CCRAS "
    "(Central Council for Research in Ayurvedic Sciences, Ministry of Ayush) "
    "e-Sharngadhara digitization; the TEI header names no print editor or year "
    "(open provenance item); mula IAST transcribed, Devanagari by deterministic "
    "IAST transliteration, pada_breaks from TEI lines; editorial notes and inline "
    "variant readings moved to per-verse notes; prose recipe headings kept as "
    "first line; no commentary or translation copied; draft pending print "
    "verification. Licensing: CC0 1.0 Universal (public domain dedication) per TEI header."
)
SOURCE_V = ("Sushruta Project eTexts sarngadharasamhita-mula.xml (CC0 1.0; CCRAS "
            "digitization, no print editor/year in TEI header) — draft, pending print verification")
COLOPHON_RE = re.compile(r"(ity apy adhikaḥ pāṭho dṛśyate \| )?iti (śrī|dāmodara)")
MARKER_RE = re.compile(r"\|\|\s*(\d[\d\s-]*\d|\d)\s*\|?\s*$|\|\s*(\d+)\|\s*$")
INLINE_VARIANT_RES = [
    re.compile(r"\d+-‘[^’]*’\s*iti\s*pā\.\s*\|?"),
    re.compile(r"‘[^’]*’\s*iti\s*‘[^’]*’\s*‘[^’]*’\s*iti\s*‘[^’]*’\s*pustake\s*\|?"),
    re.compile(r"‘[^’]*’\s*(?:iti\s*)?pā\.\s*\|?"),
    re.compile(r"‘[^’]*’\s*ka\.\s*\|?"),
    re.compile(r"‘[^’]*’\s*ka\s*\|"),
    re.compile(r"\([^)]*pāṭhabheda[^)]*\)\s*\|?"),
]


def strip_separator(line):
    return clean(re.sub(r"\s*(--|-{1,2}|–|—)\s*$", "", line))


def note_text(el, notes, stats):
    t = clean(" ".join(el.itertext()))
    if t:
        n = el.get("n")
        notes.append(f"Editorial note (TEI note n={n}): {t}" if n else f"Editorial note: {t}")
        stats["editorial_notes"] += 1


def lg_lines(el, notes, stats):
    lines = []
    if clean(el.text):
        lines.append(clean(el.text))
    for c in el:
        tag = c.tag.replace(NS, "")
        if tag == "note":
            note_text(c, notes, stats)
        elif tag == "l":
            parts = [c.text or ""]
            for cc in c:
                if cc.tag == NS + "note":
                    note_text(cc, notes, stats)
                else:
                    parts.append("".join(cc.itertext()))
                if cc.tail:
                    parts.append(cc.tail)
            line = clean("".join(parts))
            if line:
                lines.append(line)
        else:
            raise ValueError(f"unexpected lg child {tag}")
        tail = clean(c.tail)
        if tail:
            lines.append(tail)
    return lines


@dataclass
class Record:
    verse_number: str
    lines: list = field(default_factory=list)
    notes: list = field(default_factory=list)
    kind: str = "seg"


def parse_chapter(div, khanda_n, stats):
    adhyaya = int(div.get("n"))
    head_el = div.find(NS + "head")
    head = clean(head_el.text) if head_el is not None else ""
    records, pending, pending_notes, colophons = [], [], [], []
    seen_colophon = False

    def add_unnumbered(lines, notes, why):
        prev = records[-1].verse_number if records else "0"
        base = re.match(r"\d+", prev).group(0)
        k = 1 + sum(1 for r in records if r.kind == "standalone-unnumbered"
                    and r.verse_number.startswith(base + "-"))
        rec = Record(f"{base}-{k}", lines, notes, "standalone-unnumbered")
        rec.notes.append(why.format(prev=prev, vn=f"{base}-{k}"))
        records.append(rec)
        stats["standalone_unnumbered"] += 1
        return rec

    def take_pending():
        nonlocal pending, pending_notes
        lines, notes = [], list(pending_notes)
        for item in pending:
            lines.extend(item["lines"]); notes.extend(item["notes"])
            stats["joined_fragments"] += 1
        pending, pending_notes = [], []
        return lines, notes

    def handle_tail(tail, rec):
        """Seg/lg tail: colophon, mula completion, or closing bracket."""
        nonlocal seen_colophon
        if not tail:
            return
        m = COLOPHON_RE.search(tail)
        if m:
            before = clean(tail[:m.start()].rstrip(") "))
            if before and rec is not None:
                rec.lines.append(before)
                rec.notes.append("Final line stands outside the seg in TEI (tail); joined to this verse.")
            colophons.append(clean(tail[m.start():]))
            seen_colophon = True
        elif tail in (")", "’", "'"):
            if rec is not None:
                rec.lines[-1] = clean(rec.lines[-1] + " " + tail) if rec.lines else tail
                rec.notes.append("Closing bracket of a parenthetical passage stands as TEI tail; kept with this verse.")
        elif rec is not None:
            rec.lines.append(tail)
            rec.notes.append("Text stands outside the seg in TEI (tail); joined to this verse.")

    for ab in div.findall(NS + "ab"):
        if clean(ab.text):
            pending.append({"lines": [strip_separator(clean(ab.text))], "notes": []})
            stats["prose_headings"] += 1
        for c in ab:
            tag = c.tag.replace(NS, "")
            tail = clean(c.tail)
            if tag == "lg" and c.get("part") in ("I", "M"):
                notes = []
                pending.append({"lines": lg_lines(c, notes, stats), "notes": notes})
                handle_tail(tail, None) if COLOPHON_RE.search(tail or "") else \
                    pending.append({"lines": [tail], "notes": []}) if tail else None
            elif tag == "lg":  # plain / part F: standalone verse or concluding half
                notes = []
                lines = lg_lines(c, notes, stats)
                joined = clean(" ".join(lines))
                m = MARKER_RE.search(joined)
                plines, pnotes = take_pending()
                if m:
                    vn = re.sub(r"\s+", "", m.group(1) or m.group(2))
                    rec = Record(vn, plines + lines, pnotes + notes, "standalone-numbered")
                    rec.notes.append(f"Verse {vn} stands outside a seg in TEI (lg"
                                     f"{'[@part=F]' if c.get('part') == 'F' else ''}); "
                                     "retained as a standalone record in document order, not renumbered.")
                    records.append(rec)
                    stats["standalone_numbered"] += 1
                else:
                    why = ("Stray unnumbered half-line standing after the colophon in TEI "
                           "(duplicates the next adhyaya's opening line); retained as a "
                           "standalone record (verse_number {vn} is an editorial locator, "
                           "not a source number).") if seen_colophon else \
                          ("Unnumbered verse/half-verse standing outside a seg in TEI after "
                           "verse {prev}; retained as a standalone record (verse_number "
                           "{vn} is an editorial locator, not a source number).")
                    rec = add_unnumbered(plines + lines, pnotes + notes, why)
                handle_tail(tail, rec)
            elif tag == "seg":
                stats["segs"] += 1
                vn = c.get("n")
                notes, lines = [], []
                seg_text = clean(c.text)
                if seg_text:
                    lines.append(strip_separator(seg_text))
                    stats["prose_headings"] += 1
                for cc in c:
                    ctag = cc.tag.replace(NS, "")
                    if ctag == "note":
                        note_text(cc, notes, stats)
                    elif ctag == "lg":
                        lines.extend(lg_lines(cc, notes, stats))
                    else:
                        raise ValueError(f"unexpected seg child {ctag}")
                    ctail = clean(cc.tail)
                    if ctail:
                        lines.append(ctail)
                joined = clean(" ".join(lines))
                m = COLOPHON_RE.search(joined)
                if m and (vn == str(adhyaya) or m.start() == 0):
                    # Final colophon seg; any mula before it is a concluding half-verse.
                    before = clean(joined[:m.start()].rstrip(") "))
                    plines, pnotes = take_pending()
                    if before or plines:
                        add_unnumbered(plines + ([before] if before else []), pnotes + notes,
                                       "Concluding unnumbered half-verse before the colophon "
                                       "in TEI after verse {prev}; retained as a standalone "
                                       "record (verse_number {vn} is an editorial locator, "
                                       "not a source number).")
                    colophons.append(clean(joined[m.start():]))
                    seen_colophon = True
                    stats["colophon_segs"] += 1
                    handle_tail(tail, records[-1] if records else None)
                    continue
                plines, pnotes = take_pending()
                rec = Record(vn, plines + lines, pnotes + notes, "seg")
                records.append(rec)
                handle_tail(tail, rec)
            else:
                raise ValueError(f"unexpected ab child {tag} in sd.{khanda_n}.{adhyaya}")
    if pending:
        plines, pnotes = take_pending()
        add_unnumbered(plines, pnotes,
                       "Unnumbered fragment at chapter end in TEI after verse {prev}; "
                       "retained as a standalone record (verse_number {vn} is an "
                       "editorial locator, not a source number).")
    if pending_notes and records:
        records[-1].notes.extend(pending_notes)

    # Per-record cleanup: siglum leaks, commentary prose, inline variants,
    # numbering anomalies, duplicate IDs.
    sthana, code, khanda_en, _ = KHANDAS[khanda_n]
    seen, shlokas, prev_num = {}, [], None
    for idx, rec in enumerate(records, 1):
        notes, lines = list(rec.notes), []
        for ln in rec.lines:
            sm = re.match(r"^(dī\.|gū\.)\s*-\s*", ln)
            if sm:
                notes.append(f"Commentary siglum '{sm.group(1)}' leaks into the mula stream "
                             "in TEI at this heading; siglum moved to notes, heading text kept.")
                stats["siglum_leaks"] += 1
                ln = clean(ln[sm.end():])
            if len(ln) > 300 and "śvitranāśanāyāha" in ln:
                head_part, _, rest = ln.partition(" - ")
                notes.append("Commentary prose embedded in this TEI seg (glosses on vv. 40-44) "
                             f"moved to notes, mula heading kept as text: {clean(rest)}")
                stats["commentary_prose_segs"] += 1
                ln = clean(head_part)
            if ") mahauṣadha" in ln:
                before, _, after = ln.partition(") ")
                notes.append(f"Editorial variant prose in TEI seg moved to notes: ) {clean(after)}")
                stats["commentary_prose_segs"] += 1
                ln = clean(before)
            lines.append(ln)
        # Inline variants (record-level join so quoted passages spanning lines extract whole)
        text = "\n".join(lines)
        def _repl(m):
            notes.append("Inline variant reading in source mula block moved to notes: "
                         + clean(m.group(0)))
            stats["inline_variants"] += 1
            return " "
        text = re.sub(r"“[^”]*”\s*pā\.\s*\|?", _repl, text, flags=re.S)
        for rx in INLINE_VARIANT_RES:
            text = rx.sub(_repl, text)
        lines = [clean(ln) for ln in text.split("\n")]
        lines = [ln for ln in lines if ln]
        if not lines:
            lines = ["||"]
            notes.append("Seg contains no mula text in TEI after editorial extraction; retained as sourced.")
        # Numbering anomaly flag (verbatim, never renumbered)
        if re.fullmatch(r"\d+", rec.verse_number):
            num = int(rec.verse_number)
            if prev_num is not None and num != prev_num + 1:
                notes.append(f"Source numbering jumps {prev_num} -> {num} here (gap, duplicate, "
                             "out-of-order or print typo in the edition); verse_number is "
                             "verbatim, not renumbered.")
                stats["numbering_anomalies"] += 1
            prev_num = num
        elif "-" in rec.verse_number and rec.kind == "seg":
            notes.append(f"Source numbers this seg as a range ({rec.verse_number}); retained "
                         "as one record with verbatim verse_number, not split or renumbered.")
            stats["numbering_anomalies"] += 1
            prev_num = int(rec.verse_number.split("-")[-1])
        occ = seen.get(rec.verse_number, 0) + 1
        seen[rec.verse_number] = occ
        suffix = rec.verse_number if occ == 1 else f"{rec.verse_number}-{occ}"
        if occ > 1:
            notes.append(f"Source numbering repeats {rec.verse_number} here; verse_number is "
                         f"verbatim and the ID suffix -{occ} only disambiguates the record ID.")
            stats["duplicate_numbers"] += 1
        def fix(s):
            s = re.sub(r"\|\|\s*[\d][\d\s-]*\d\s*\|", "||", s)
            s = re.sub(r"\|\|\s*\d+\s*\|\|", "||", s)
            s = re.sub(r"\|\s*\d+\|", "|", s)
            return s
        pada_iast = [clean(fix(translit_line(ln))) for ln in lines]
        pada_deva = [clean(fix(deva_line(ln))) for ln in lines]
        prose = any(len(ln) > 160 for ln in lines)
        shlokas.append({
            "id": f"SH.{code}.{adhyaya}.{suffix}",
            "grantha": "sharangadhara", "sthana": sthana, "adhyaya": adhyaya,
            "verse_number": rec.verse_number, "sort_order": idx,
            "meter": "Gadya (Prose)" if prose else "Padya",
            "sanskrit_devanagari": "\n".join(pada_deva),
            "transliteration": "\n".join(pada_iast),
            "pada_breaks": pada_deva,
            "source_edition": SOURCE_V,
            "verification_status": "draft",
            "notes": " ".join(notes),
        })
    return head, colophons, shlokas


def convert(input_path, outdir):
    tree = ET.parse(input_path)
    body = tree.getroot().find(f".//{NS}body")
    stats = {"segs": 0, "colophon_segs": 0, "editorial_notes": 0, "inline_variants": 0,
             "joined_fragments": 0, "standalone_numbered": 0, "standalone_unnumbered": 0,
             "duplicate_numbers": 0, "numbering_anomalies": 0, "prose_headings": 0,
             "siglum_leaks": 0, "commentary_prose_segs": 0}
    outdir = Path(outdir)
    per_chapter = {}
    for kh in body.findall(NS + "div"):
        khanda_n = kh.get("n")
        sthana, code, khanda_en, _ = KHANDAS[khanda_n]
        for div in kh.findall(NS + "div"):
            adhyaya = int(div.get("n"))
            head, colophons, shlokas = parse_chapter(div, khanda_n, stats)
            title_en = f"{ascii_fold(head)[:1].upper()}{ascii_fold(head)[1:]} ({khanda_en} Adhyaya {adhyaya})"
            summary = (
                f"Sharangadhara Samhita {khanda_en} adhyaya {adhyaya} ({head}) from Sushruta "
                "Project eTexts TEI mula (CC0 1.0; CCRAS digitization; TEI header names no "
                "print editor/year — open provenance item). Adhyaya numbering is per-khanda "
                f"as in the TEI (sd.{khanda_n}.{adhyaya}). "
                f"Colophon (excluded from verse count): {' '.join(colophons) or 'none in TEI'}. "
                "Draft mula only; editorial notes/inline variants in per-verse notes; "
                "source numbering retained verbatim."
            )
            chapter = {
                "schema_version": "1.0.0", "grantha": "sharangadhara", "grantha_code": "SH",
                "sthana": sthana, "sthana_code": code, "adhyaya": adhyaya,
                "title_en": title_en,
                "title_sanskrit": f"{deva_line(head)} अध्यायः {adhyaya}",
                "summary_note": summary,
                "source_edition": SOURCE_CH,
                "verification_status": "draft",
                "total_expected_verses": len(shlokas),
                "is_sample_subset": False,
                "updated_at": "2026-12-27T00:00:00Z",
                "shlokas": shlokas,
            }
            d = outdir / sthana
            d.mkdir(parents=True, exist_ok=True)
            (d / f"chapter-{adhyaya:02d}.json").write_text(
                json.dumps(chapter, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
            per_chapter[f"{code}.{adhyaya}"] = len(shlokas)
    stats["chapters"] = len(per_chapter)
    stats["records"] = sum(per_chapter.values())
    stats["per_chapter"] = per_chapter
    return stats


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--input", default=str(ROOT / "staging/raw/etexts/sarngadharasamhita-mula.xml"))
    ap.add_argument("--outdir", default=str(ROOT / "staging/drafts/sharangadhara"))
    a = ap.parse_args()
    print(json.dumps(convert(a.input, a.outdir), indent=1, ensure_ascii=False))
