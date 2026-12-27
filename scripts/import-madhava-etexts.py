#!/usr/bin/env python3
"""Convert Sushruta Project eTexts TEI mula (CC0 1.0) to draft chapter JSONs.

Built for Madhava Nidana (madhavanidana-mula.xml); the stream parser is
shared/reusable for Sharangadhara Samhita from the same eTexts TEI family
(same seg[@type=unit] / lg[@part] / note[@type=variant] encoding): pass a
different WorkConfig.

Source model (inspected 2026-12-27):
- 70 adhyaya divs (mn.1-mn.70), no sthana division; each chapter ends with a
  colophon seg (n = chapter number; ch.20 has a second empty ||20|| seg).
- Numbered records are seg[@type=unit]; verse_number is the seg @n verbatim.
  Inserted parenthetical verses restart numbering in the source (e.g. ch.2
  segs 1-5 after 25); duplicates keep verbatim verse_number and get an ID
  occurrence suffix (-2, -3, ...) with an explanatory note. Never renumbered.
- Split verses: first half stands outside the seg as lg / lg[@part=I]
  (ending |N| or bare |), second half inside seg N (often lg[@part=F]).
  Pending fragments ending |N| join seg N; bare lg[@part=I] joins the next
  seg. Complete parenthetical additional verses standing outside a seg
  become standalone unnumbered records (verse_number "<prev>-1", ID same),
  retained as sourced rather than dropped or merged into a neighbour.
- note[@type=variant] (324) and editorial source citations outside segs
  (e.g. "(va. ni. a. 1) |") move to per-verse notes. Inline variant readings
  ('...' iti pa. etc.) embedded in mula lines likewise move to notes.
- "..." split markers are stripped on join; colophons are excluded from the
  verse count and quoted in summary_note. Draft everywhere, 0 verified.
- Devanagari is deterministic IAST transliteration (reuses the Charaka SARIT
  transliterator); pada_breaks are the TEI lines.

Usage:
  python3 scripts/import-madhava-etexts.py \
      [--input staging/raw/etexts/madhavanidana-mula.xml] \
      [--outdir staging/drafts/madhava-nidana]
Download: https://sushrutaproject.github.io/eTexts/eMadhava/assets/tei/madhavanidana-mula.xml
"""
import argparse, importlib.util, json, re, unicodedata
import xml.etree.ElementTree as ET
from dataclasses import dataclass, field
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NS = "{http://www.tei-c.org/ns/1.0}"
spec = importlib.util.spec_from_file_location("charaka", ROOT / "scripts/reimport-charaka-sarit.py")
_mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(_mod)
iast_to_devanagari = _mod.iast_to_devanagari


@dataclass
class WorkConfig:
    grantha: str = "madhava-nidana"
    code: str = "MN"
    # Pseudo-sthana: the work has no sthana division in the source; the whole
    # text is nidana, so nidanasthana/NI keeps the canonical
    # CODE.STHANA.adhyaya.verse ID and data/samhita/<grantha>/<sthana>/ path
    # schema without inventing divisions.
    sthana: str = "nidanasthana"
    sthana_code: str = "NI"
    source_ch: str = (
        "Sushruta Project eTexts madhavanidana-mula.xml (CC0 1.0; "
        "https://sushrutaproject.github.io/eTexts/eMadhava/assets/tei/madhavanidana-mula.xml, "
        "retrieved 2026-12-27), TEI root-text (mula) edition derived from the NIIMH/CCRAS "
        "e-Madhavanidana digitization of Madhavanidana ed. Yadavasarman Trivikrama Acharya "
        "(1955); mula IAST transcribed, Devanagari by deterministic IAST transliteration, "
        "pada_breaks from TEI lines; variant notes and editorial citations moved to per-verse "
        "notes; no commentary or translation copied; draft pending print verification. "
        "Licensing: CC0 1.0 Universal (public domain dedication) per TEI header."
    )
    source_v: str = ("Sushruta Project eTexts madhavanidana-mula.xml (CC0 1.0) "
                     "— draft, pending 1955 print verification")
    updated_at: str = "2026-12-27T00:00:00Z"


def clean(s):
    return re.sub(r"\s+", " ", unicodedata.normalize("NFC", s or "")).strip()


CITATION_RE = re.compile(r"^(\([^)]*\)\s*\|?\s*)+$")
MARKER_RE = re.compile(r"\|(\d+)\|\s*$")
INLINE_VARIANT_RES = [
    # kvacitpustake 'x' etatsthane 'y' iti pa. |
    re.compile(r"kvacitpustake\s+‘[^’]*’\s+etatsthāne\s+‘[^’]*’\s+iti\s+pā\.\s*\|?"),
    # 'x' etatsthane 'y' iti pa. |
    re.compile(r"‘[^’]*’\s+etatsthāne\s+‘[^’]*’\s+iti\s+pā\.\s*\|?"),
    # 'x' iti pathantaram ... upalabhyate
    re.compile(r"‘[^’]*’\s+iti\s+pāṭhāntaraṃ[^|]*upalabhyate\s*\|?"),
    # 'x' iti pa. | / 'x' iti ca pa. | / 'x' iti pathah / 'x' iti ...-sammatah pathah
    re.compile(r"‘[^’]*’\s+iti\s+(?:ca\s+)?pā\.\s*(?:,|\|)?"),
    re.compile(r"‘[^’]*’\s+iti\s+[^|]{0,60}?pāṭhaḥ\s*\|?"),
    # ayam pathah kvacitpustake nopalabhyate
    re.compile(r"ayaṃ\s+pāṭhaḥ\s+kvacitpustake\s+nopalabhyate\s*\|?"),
]


def extract_inline_variants(line, notes, stats):
    for rx in INLINE_VARIANT_RES:
        def repl(m):
            notes.append("Inline variant reading in source mula block moved to notes: "
                         + clean(m.group(0)))
            stats["inline_variants"] += 1
            return " "
        line = rx.sub(repl, line)
    return clean(line)


def elem_lines_notes(el, notes, stats):
    """Lines (IAST) from an lg/seg/l element; variant notes extracted.

    Returns list of line strings in document order. Child tails that are
    citations go to notes; mula tails become lines.
    """
    tag = el.tag.replace(NS, "")
    if tag == "note":
        t = clean("".join(el.itertext()))
        if t:
            n = el.get("n")
            notes.append(f"Variant note (TEI note n={n}): {t}" if n else f"Variant note: {t}")
            stats["variant_notes"] += 1
        return []
    if tag == "l":
        parts = []
        if el.text:
            parts.append(el.text)
        for c in el:
            if c.tag == NS + "note":
                elem_lines_notes(c, notes, stats)
            else:
                parts.append("".join(c.itertext()))
            if c.tail:
                parts.append(c.tail)
        line = clean("".join(parts))
        return [line] if line else []
    lines = []
    if clean(el.text):
        lines.append(clean(el.text))
    for c in el:
        lines.extend(elem_lines_notes(c, notes, stats))
        tail = clean(c.tail)
        if tail:
            if CITATION_RE.match(tail) or re.fullmatch(r"\([^)]*\)\s*\|\|?\d+\|\|?", tail):
                notes.append(f"Editorial source citation in TEI: {tail}")
                stats["citations"] += 1
            else:
                lines.append(tail)
    return lines


def deva_line(iast):
    s = iast.replace("...", " ").replace("''", "'")
    s = re.sub(r"\|\|(\d+)\|\|", "||", s)
    s = re.sub(r"\|(\d+)\|", "|", s)
    # avagraha: remaining apostrophe between/after letters -> avagraha sign
    # (e/o + 'a is handled by the transliterator; do it after conversion)
    out = iast_to_devanagari(s)
    out = out.replace("'", "ऽ")
    return clean(out)


def translit_line(iast):
    s = iast.replace("...", " ")
    s = re.sub(r"\|\|(\d+)\|\|", "||", s)
    s = re.sub(r"\|(\d+)\|", "|", s)
    return clean(s)


@dataclass
class Record:
    verse_number: str
    lines: list = field(default_factory=list)
    notes: list = field(default_factory=list)
    kind: str = "seg"  # seg | standalone-numbered | standalone-unnumbered


def parse_chapter(div, cfg, stats):
    adhyaya = int(div.get("n"))
    head_el = div.find(NS + "head")
    head_notes = []
    head = clean(head_el.text) if head_el is not None else ""
    if head_el is not None:
        for n in head_el.findall(NS + "note"):
            t = clean("".join(n.itertext()))
            if t:
                head_notes.append(f"Chapter-title variant note (TEI head): {t}")
                stats["variant_notes"] += 1

    records = []
    pending = []        # list of dicts {lines, notes, marker, part}
    pending_notes = []  # citations/notes awaiting next record
    colophons = []
    heading = None

    def flush_pending(next_seg_n):
        """Resolve pending fragments before seg next_seg_n (or colophon/end)."""
        nonlocal pending
        for item in pending:
            lines, notes, marker = item["lines"], item["notes"], item["marker"]
            if marker is not None and next_seg_n is not None and marker == next_seg_n:
                item["join"] = True
            elif marker is not None:
                rec = Record(str(marker), lines, notes, "standalone-numbered")
                rec.notes.append(
                    f"Numbered {marker} in source but standing outside its seg before "
                    f"verse {next_seg_n}; retained as a standalone record in document "
                    "order, not renumbered.")
                records.append(rec)
                stats["standalone_numbered"] += 1
            else:
                # Split parenthetical additional-verse lines from a following
                # non-parenthetical first-half line.
                paren, rest = [], []
                for ln in lines:
                    (paren if ln.startswith("(") or paren and not rest and
                     not paren[-1].rstrip().endswith(") |") and
                     not paren[-1].rstrip().endswith(")|") else rest).append(ln) \
                        if not rest else rest.append(ln)
                if paren and (len(paren) >= 2 or paren[0].rstrip().endswith((") |", ")|"))):
                    prev = records[-1].verse_number if records else "0"
                    base = re.match(r"\d+", prev).group(0)
                    k = 1 + sum(1 for r in records
                                if r.kind == "standalone-unnumbered"
                                and r.verse_number.startswith(base + "-"))
                    rec = Record(f"{base}-{k}", paren, list(notes), "standalone-unnumbered")
                    rec.notes.append(
                        "Unnumbered parenthetical additional verse in source, standing "
                        f"after verse {prev}; retained as a standalone record "
                        f"(verse_number {base}-{k} is an editorial locator, not a "
                        "source number).")
                    records.append(rec)
                    stats["standalone_unnumbered"] += 1
                    if rest:
                        item["lines"], item["notes"] = rest, []
                        item["join"] = True
                    else:
                        item["join"] = False
                else:
                    item["join"] = True
        join_items = [i for i in pending if i.get("join")]
        pending = []
        return join_items

    for ab in div.findall(NS + "ab"):
        if clean(ab.text):
            txt = clean(ab.text)
            if not records and not pending and len(txt.split()) <= 3 and \
                    txt.endswith("|") and any(k in ascii_fold(txt) for k in
                                              ("nidana", "anukramanika", "laksana")):
                heading = txt
            else:
                pending.append({"lines": [txt], "notes": [], "marker": None})
        for c in ab:
            tag = c.tag.replace(NS, "")
            tail = clean(c.tail)
            if tag == "lg":
                notes = []
                lines = elem_lines_notes(c, notes, stats)
                marker = None
                if lines:
                    m = MARKER_RE.search(lines[-1])
                    if m:
                        marker = int(m.group(1))
                pending.append({"lines": lines, "notes": notes, "marker": marker,
                                "part": c.get("part")})
                if tail:
                    cit_marker = re.fullmatch(r"(\([^)]*\)\s*0?\s*)\|(\d+)\|", tail)
                    if cit_marker:
                        pending[-1]["notes"].append(
                            f"Editorial source citation in TEI (printed with marker "
                            f"|{cit_marker.group(2)}|): {clean(cit_marker.group(1))} |")
                        stats["citations"] += 1
                    elif CITATION_RE.match(tail):
                        pending[-1]["notes"].append(
                            f"Editorial source citation in TEI: {tail}")
                        stats["citations"] += 1
                    else:
                        # mula tail completes the pending fragment
                        mm = MARKER_RE.search(tail)
                        cit = re.search(r"(\([^)]*\)\s*\|?\s*)$", tail)
                        mula = tail
                        if cit and not tail.startswith("("):
                            mula = clean(tail[:cit.start()])
                            pending[-1]["notes"].append(
                                f"Editorial source citation in TEI: {clean(cit.group(1))}")
                            stats["citations"] += 1
                        pending[-1]["lines"].append(mula)
                        if mm:
                            pending[-1]["marker"] = int(mm.group(1))
            elif tag == "note":
                notes = []
                elem_lines_notes(c, notes, stats)
                pending_notes.extend(notes)
                if tail and CITATION_RE.match(tail):
                    pending_notes.append(f"Editorial source citation in TEI: {tail}")
                    stats["citations"] += 1
            elif tag == "seg":
                seg_n = int(c.get("n"))
                notes = []
                lines = elem_lines_notes(c, notes, stats)
                joined_text = clean(" ".join(lines))
                is_colophon = joined_text.startswith("iti śrīmādhavakara") or \
                    re.fullmatch(r"\|\|\d+\|\|", joined_text)
                if is_colophon:
                    join_items = flush_pending(None)
                    for item in join_items:  # fragment with nowhere to join
                        prev = records[-1].verse_number if records else "0"
                        base = re.match(r"\d+", prev).group(0)
                        rec = Record(f"{base}-1", item["lines"], item["notes"],
                                     "standalone-unnumbered")
                        rec.notes.append("Unnumbered fragment at chapter end in source; "
                                         "retained as a standalone record.")
                        records.append(rec)
                        stats["standalone_unnumbered"] += 1
                    colophons.append(joined_text)
                    if pending_notes and records:
                        records[-1].notes.extend(pending_notes)
                        pending_notes = []
                    continue
                join_items = flush_pending(seg_n)
                rec_lines, rec_notes = [], list(pending_notes)
                pending_notes = []
                for item in join_items:
                    rec_lines.extend(item["lines"])
                    rec_notes.extend(item["notes"])
                    stats["joined_fragments"] += 1
                # seg-internal prefix handling: first line may be heading/citation
                if lines and CITATION_RE.match(lines[0]):
                    rec_notes.append(f"Editorial source citation in TEI: {lines[0]}")
                    stats["citations"] += 1
                    lines = lines[1:]
                elif lines and adhyaya and not records and \
                        len(lines[0].split()) <= 3 and lines[0].endswith("|") and \
                        any(k in ascii_fold(lines[0]) for k in
                            ("nidana", "anukramanika", "laksana")):
                    heading = lines[0]
                    lines = lines[1:]
                rec_lines.extend(lines)
                rec_notes.extend(notes)
                rec = Record(str(seg_n), rec_lines, rec_notes, "seg")
                records.append(rec)
                if tail:
                    cit_marker = re.fullmatch(r"(\([^)]*\)\s*0?\s*)\|(\d+)\|", tail)
                    if cit_marker:
                        pending_notes.append(
                            f"Editorial source citation in TEI (printed after verse "
                            f"{seg_n} with marker |{cit_marker.group(2)}|): "
                            f"{clean(cit_marker.group(1))} |")
                        stats["citations"] += 1
                    elif CITATION_RE.match(tail):
                        rec.notes.append(f"Editorial source citation in TEI: {tail}")
                        stats["citations"] += 1
                    else:
                        # mula tail after a seg completes that verse
                        cit = re.search(r"(\([^)]*\)\s*\|?\s*)$", tail)
                        mula = tail
                        if cit and not tail.startswith("("):
                            mula = clean(tail[:cit.start()])
                            rec.notes.append(
                                f"Editorial source citation in TEI: {clean(cit.group(1))}")
                            stats["citations"] += 1
                        if mula:
                            rec.lines.append(mula)
                            rec.notes.append(
                                "Final line stands outside the seg in TEI (tail); "
                                "joined to this verse.")
            else:
                raise ValueError(f"unexpected ab child {tag} in chapter {adhyaya}")
    if pending:
        flush_pending(None)
    if pending_notes and records:
        records[-1].notes.extend(pending_notes)

    # Inline variants, marker anomalies, duplicate IDs
    seen = {}
    shlokas = []
    for idx, rec in enumerate(records, 1):
        notes = list(rec.notes)
        lines = []
        raw_lines = []
        for ln in rec.lines:
            # citation split across lg[@part=I]/[@part=F]: "(ca. ci. a." + "21) ..."
            if raw_lines and re.search(r"\([a-zā]+\.(\s*[a-zā]+\.)*\s*$", raw_lines[-1]) \
                    and re.match(r"\d+\)", ln):
                frag = re.search(r"(\([a-zā]+\.(\s*[a-zā]+\.)*\s*)$", raw_lines[-1])
                head = clean(raw_lines[-1][:frag.start()])
                cit = clean(frag.group(1)) + " " + ln.split(")", 1)[0] + ")"
                notes.append(f"Editorial source citation in TEI: {cit} |")
                stats["citations"] += 1
                if head:
                    raw_lines[-1] = head
                else:
                    raw_lines.pop()
                ln = clean(ln.split(")", 1)[1])
                if not ln:
                    continue
            raw_lines.append(ln)
        for ln in raw_lines:
            def _cit_repl(m):
                notes.append(f"Editorial source citation in TEI: {clean(m.group(0))}")
                stats["citations"] += 1
                return " "
            ln = re.sub(r"\(\s*[a-zā]+\.\s*[^)]{0,30}\)\s*\|?", _cit_repl, ln)
            ln = clean(ln)
            if "..." in ln:
                stats["ellipsis_markers"] += ln.count("...")
            ln2 = extract_inline_variants(ln, notes, stats)
            if ln2:
                lines.append(ln2)
        for ln in lines:
            for m in re.finditer(r"\|(\d+)\|", ln):
                if m.group(1) != rec.verse_number:
                    notes.append(f"Source line marker |{m.group(1)}| inside verse "
                                 f"{rec.verse_number}; retained verbatim, not renumbered.")
        occ = seen.get(rec.verse_number, 0) + 1
        seen[rec.verse_number] = occ
        suffix = rec.verse_number if occ == 1 else f"{rec.verse_number}-{occ}"
        if occ > 1:
            notes.append(
                f"Source numbering repeats {rec.verse_number} here (inserted/"
                "restarted numbering in the edition); verse_number is verbatim and "
                f"the ID suffix -{occ} only disambiguates the record ID.")
            stats["duplicate_numbers"] += 1
        pada_iast = [translit_line(ln) for ln in lines]
        pada_deva = [deva_line(ln) for ln in lines]
        prose = any(len(ln) > 160 for ln in lines)
        shlokas.append({
            "id": f"{cfg.code}.{cfg.sthana_code}.{adhyaya}.{suffix}",
            "grantha": cfg.grantha, "sthana": cfg.sthana, "adhyaya": adhyaya,
            "verse_number": rec.verse_number, "sort_order": idx,
            "meter": "Gadya (Prose)" if prose else "Padya",
            "sanskrit_devanagari": "\n".join(pada_deva),
            "transliteration": "\n".join(pada_iast),
            "pada_breaks": pada_deva,
            "source_edition": cfg.source_v,
            "verification_status": "draft",
            "notes": " ".join(notes),
        })
    return head, head_notes, heading, colophons, shlokas


def ascii_fold(s):
    return "".join(c for c in unicodedata.normalize("NFKD", s)
                   if not unicodedata.combining(c))


def convert(input_path, outdir, cfg=WorkConfig()):
    tree = ET.parse(input_path)
    body = tree.getroot().find(f".//{NS}body")
    stats = {"variant_notes": 0, "citations": 0, "inline_variants": 0,
             "joined_fragments": 0, "standalone_numbered": 0,
             "standalone_unnumbered": 0, "duplicate_numbers": 0,
             "ellipsis_markers": 0}
    outdir = Path(outdir); outdir.mkdir(parents=True, exist_ok=True)
    per_chapter = {}
    for div in body.findall(NS + "div"):
        adhyaya = int(div.get("n"))
        head, head_notes, heading, colophons, shlokas = parse_chapter(div, cfg, stats)
        title_en = f"{ascii_fold(head).capitalize()} (Adhyaya {adhyaya})"
        summary = (
            f"Madhava Nidana adhyaya {adhyaya} ({head}) from Sushruta Project eTexts "
            "TEI mula (CC0 1.0; NIIMH/CCRAS digitization, Acharya 1955 edition). "
            "The work has no sthana division; filed under pseudo-sthana nidanasthana/NI. "
            f"Chapter heading in source: {heading or head}. "
            f"Colophon (excluded from verse count): {' '.join(colophons)}. "
            + (" ".join(head_notes) + " " if head_notes else "")
            + "Draft mula only; variant notes/citations in per-verse notes."
        )
        if adhyaya == 70:
            summary += (" This adhyaya is the visayanukramanika (table of contents / "
                        "index of topics), imported and flagged as such; its verses "
                        "enumerate the preceding 69 adhyayas.")
        if adhyaya == 21:
            summary += (" TEI header notes an untransliterated Atankadarpana passage in "
                        "adhyaya 21 of the full edition; in this mula-only file no "
                        "seg[@type=untransliterated] is present (commentary omitted), "
                        "so all 9 verses are IAST mula.")
        chapter = {
            "schema_version": "1.0.0", "grantha": cfg.grantha, "grantha_code": cfg.code,
            "sthana": cfg.sthana, "sthana_code": cfg.sthana_code, "adhyaya": adhyaya,
            "title_en": title_en,
            "title_sanskrit": f"{deva_line(head)} अध्यायः {adhyaya}",
            "summary_note": summary,
            "source_edition": cfg.source_ch,
            "verification_status": "draft",
            "total_expected_verses": len(shlokas),
            "is_sample_subset": False,
            "updated_at": cfg.updated_at,
            "shlokas": shlokas,
        }
        (outdir / f"chapter-{adhyaya:02d}.json").write_text(
            json.dumps(chapter, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        per_chapter[adhyaya] = len(shlokas)
    stats["chapters"] = len(per_chapter)
    stats["records"] = sum(per_chapter.values())
    stats["per_chapter"] = per_chapter
    return stats


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--input", default=str(ROOT / "staging/raw/etexts/madhavanidana-mula.xml"))
    ap.add_argument("--outdir", default=str(ROOT / "staging/drafts/madhava-nidana"))
    a = ap.parse_args()
    print(json.dumps(convert(a.input, a.outdir), indent=1, ensure_ascii=False))
