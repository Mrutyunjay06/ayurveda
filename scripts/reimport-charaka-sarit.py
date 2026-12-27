#!/usr/bin/env python3
"""
Re-import Charaka Samhita mula from local SARIT TEI XML (CC BY-SA 3.0)
into data/samhita/charaka/<sthana>/chapter-XX.json.

Guardrails:
  - Root mula text only (SARIT TEI carakasamhita.xml, Copyright 2014-2018 SARIT, CC BY-SA 3.0).
  - Strictly "draft" on every chapter, shloka, and migrated translation (0 "verified").
  - Preserves canonical parent verse IDs across all 120 chapters (exact 1:1 with
    existing repo IDs, including Ci.1 / Ci.2 pada-numbered verses CS.CI.<ch>.<pada>-<v>).
  - Explicitly handles the 4 SARIT XML quirks:
      1. Ca.6.5.188 final 4-line <lg> split at line 2 -> CS.CI.5.188 + CS.CI.5.189
      2. Ca.2.7-1 inside Nidanasthana Ch. 6 -> merged into CS.NI.6.7 (4th sosayatana)
      3. Ca.6.12-103 typo in Chikitsasthana Ch. 12 -> CS.CI.12.103
      4. CS.VI.5.5-6 alignment (Ca.3.5.4 tail -> CS.VI.5.5, Ca.3.5.5-6 absence note
         recorded in notes, Ca.3.5.7 head -> CS.VI.5.6, remainder -> CS.VI.5.7)
  - Migrates all existing `translations.en` drafts, `exam_tags`, and `high_yield_hooks`
    by exact canonical ID, asserting 0 orphaned translations and 0 missing Q-Bank refs.
  - Normalizes `source_edition` with explicit `CC BY-SA 3.0` on all 120 chapters and
    all shlokas (including the 11 previously SARIT-supplied verses).

Usage:
  python3 scripts/reimport-charaka-sarit.py --dry-run
  python3 scripts/reimport-charaka-sarit.py
"""
from __future__ import annotations

import argparse
import json
import os
import re
import sys
import unicodedata
import xml.etree.ElementTree as ET
from collections import defaultdict
from datetime import datetime, timezone
from pathlib import Path

NS = "{http://www.tei-c.org/ns/1.0}"
XML_ID = "{http://www.w3.org/XML/1998/namespace}id"

STHANA_MAP = {
    "1": ("sutrasthana", "SU", "Sutra Sthana"),
    "2": ("nidanasthana", "NI", "Nidana Sthana"),
    "3": ("vimanasthana", "VI", "Vimana Sthana"),
    "4": ("sharirasthana", "SA", "Sharira Sthana"),
    "5": ("indriyasthana", "IN", "Indriya Sthana"),
    "6": ("chikitsasthana", "CI", "Chikitsa Sthana"),
    "7": ("kalpasthana", "KA", "Kalpa Sthana"),
    "8": ("siddhisthana", "SI", "Siddhi Sthana"),
}

SARIT_SUPPLY_11 = {
    "CS.VI.7.8",
    "CS.CI.1.3-8",
    "CS.CI.6.61",
    "CS.CI.15.244",
    "CS.CI.15.245",
    "CS.CI.15.246",
    "CS.CI.15.247",
    "CS.CI.15.248",
    "CS.CI.15.249",
    "CS.KA.1.2",
    "CS.SI.12.55",
}

IAST_VOWELS = [
    ("ai", "ऐ", "ै"),
    ("au", "औ", "ौ"),
    ("ā", "आ", "ा"),
    ("ī", "ई", "ी"),
    ("ū", "ऊ", "ू"),
    ("ṝ", "ॠ", "ॄ"),
    ("ḹ", "ॡ", "ॣ"),
    ("a", "अ", ""),
    ("i", "इ", "ि"),
    ("u", "उ", "ु"),
    ("ṛ", "ऋ", "ृ"),
    ("ḷ", "ऌ", "ॢ"),
    ("e", "ए", "े"),
    ("o", "ओ", "ो"),
]

IAST_CONSONANTS = [
    ("kh", "ख"), ("gh", "घ"), ("ch", "छ"), ("jh", "झ"),
    ("ṭh", "ठ"), ("ḍh", "ढ"), ("th", "थ"), ("dh", "ध"),
    ("ph", "फ"), ("bh", "भ"),
    ("k", "क"), ("g", "ग"), ("ṅ", "ङ"),
    ("c", "च"), ("j", "ज"), ("ñ", "ञ"),
    ("ṭ", "ट"), ("ḍ", "ड"), ("ṇ", "ण"),
    ("t", "त"), ("d", "द"), ("n", "न"),
    ("p", "प"), ("b", "ब"), ("m", "म"),
    ("y", "य"), ("r", "र"), ("l", "ल"), ("ḻ", "ळ"), ("v", "व"),
    ("ś", "श"), ("ṣ", "ष"), ("s", "स"), ("h", "ह"),
]

VIRAMA = "\u094D"
ROOT = Path(__file__).resolve().parent.parent


def clean_ws(text: str) -> str:
    return re.sub(r"\s+", " ", text).strip()


def normalize_sarit_apostrophes_for_deva(src: str) -> str:
    """
    Per SARIT carakasamhita.xml encodingDesc, initial vowel elision is reversed
    and marked with `'`: e.g. `prathamo 'adhyāyaḥ`, `yathā 'amarā`.
    - `([eo])\\s*'a` (not a quoted span like `'api ca'`) -> `\\1ऽ` (avagraha)
    - `([aāiīuūṛṝeo])\\s*'([aāiīuūṛṝeo])` (external sandhi) -> `\\1 \\2`
    - Remaining paired quote `'...'` stay straight quotes.
    """
    s = src.replace("\u2019", "'").replace("\u02bc", "'")
    # Convert external sandhi marker after e/o before restored `a` to avagraha,
    # avoiding opening quotes like `ityukte 'api ca'`.
    def _eo_repl(m: re.Match[str]) -> str:
        after = s[m.end():m.end() + 40]
        # If there's a closing quote before a danda/end within a short span, leave as quote
        if re.search(r"'(\s+(?:iti|ity|eva))", after) and m.group(1) in ("e", "o"):
            return f"{m.group(1)} 'a"
        return f"{m.group(1)}ऽ"

    s = re.sub(r"([eo])\s*'a", _eo_repl, s, flags=re.IGNORECASE)
    # Restore clean space for other SARIT undone sandhis like `yathā 'amarā`, `khalu 'apy...`
    s = re.sub(r"([aāiīuūṛṝeoṃḥ])\s*'([aāiīuūṛṝeo])", r"\1 \2", s, flags=re.IGNORECASE)
    # Stray apostrophe right after a dash (`---'a...`) stays as quote; standalone `' ` left alone
    return s


def iast_to_devanagari(input_text: str) -> str:
    if not input_text:
        return ""
    src = unicodedata.normalize("NFC", input_text)
    src = src.replace("\u1e41", "ṃ")  # ṁ -> ṃ
    src = normalize_sarit_apostrophes_for_deva(src)
    # Remove SARIT inline editorial markers that should never leak into Devanagari
    src = src.replace("---", " — ")
    lower = src.lower()
    out: list[str] = []
    i = 0
    n = len(lower)
    while i < n:
        if lower.startswith("//", i) or lower.startswith("||", i):
            out.append("॥")
            i += 2
            continue
        ch = lower[i]
        if ch in ("/", "|"):
            out.append("।")
            i += 1
            continue
        if lower.startswith("m\u0310", i):
            out.append("ँ")
            i += 2
            continue
        if ch == "ṃ":
            out.append("ं")
            i += 1
            continue
        if ch == "ḥ":
            out.append("ः")
            i += 1
            continue

        if src[i] == "Y":
            out.append("Y")
            i += 1
            continue

        cons = None
        for key, deva in IAST_CONSONANTS:
            if lower.startswith(key, i):
                cons = (key, deva)
                break
        if cons is not None:
            out.append(cons[1])
            i += len(cons[0])
            vowel = None
            for vkey, _indep, matra in IAST_VOWELS:
                if lower.startswith(vkey, i):
                    vowel = (vkey, matra)
                    break
            if vowel is not None:
                out.append(vowel[1])
                i += len(vowel[0])
            else:
                out.append(VIRAMA)
            continue

        indep = None
        for vkey, d_indep, _matra in IAST_VOWELS:
            if lower.startswith(vkey, i):
                indep = (vkey, d_indep)
                break
        if indep is not None:
            out.append(indep[1])
            i += len(indep[0])
            continue

        # Preserve original character verbatim without guessing
        out.append(src[i])
        i += 1

    text = "".join(out)
    # Tighten space before Devanagari dandas and separate danda stuck to following word
    text = re.sub(r"\s+([।॥])", r"\1", text)
    text = re.sub(r"([।॥])(?=[\u0900-\u097F])", r"\1 ", text)
    text = re.sub(r"[ \t]+", " ", text).strip()
    return unicodedata.normalize("NFC", text)


def extract_elem_text_and_notes(elem: ET.Element, notes_out: list[str], stats: dict) -> str:
    """
    Recursively extract root text from a SARIT <p> or <l> element:
      - Strips <label> tags completely
      - Captures <note> verbatim into notes_out
      - Uses <lem> for <app> and captures <rdg> verbatim into notes_out
      - Extracts `{...}` inline editorial markers into notes_out
      - Strips `&`, `*`, `^*` footnote/editorial anchors from root text
    """
    parts: list[str] = []

    def walk(node: ET.Element) -> None:
        tag = node.tag.replace(NS, "")
        if tag == "label":
            if node.tail:
                parts.append(node.tail)
            return
        if tag == "note":
            nt = clean_ws("".join(node.itertext()))
            if nt:
                notes_out.append(f"SARIT note: {nt}")
            if node.tail:
                parts.append(node.tail)
            return
        if tag == "app":
            lem = node.find(f"{NS}lem")
            if lem is not None:
                parts.append("".join(lem.itertext()))
            for rdg in node.findall(f"{NS}rdg"):
                wit = rdg.attrib.get("wit", "")
                rt = clean_ws("".join(rdg.itertext()))
                if rt:
                    notes_out.append(f"SARIT variant ({wit}): {rt}" if wit else f"SARIT variant: {rt}")
            if node.tail:
                parts.append(node.tail)
            return

        if node.text:
            parts.append(node.text)
        for child in node:
            walk(child)
        if node.tail:
            parts.append(node.tail)

    walk(elem)
    raw = clean_ws("".join(parts))

    # Extract inline `{...}` editorial markers into notes
    def _brace_repl(m: re.Match[str]) -> str:
        inner = m.group(1).strip()
        if inner:
            notes_out.append(f"SARIT editorial: {{{inner}}}")
            stats["editorial_braces"] += 1
        return " "

    raw = re.sub(r"\{([^}]*)\}", _brace_repl, raw)

    # Strip SARIT footnote/editorial anchor glyphs (`&`, `^*`, `*`)
    if "&" in raw:
        stats["ampersands_stripped"] += raw.count("&")
        raw = raw.replace("&", "")
    if "^*" in raw:
        stats["asterisks_stripped"] += raw.count("^*")
        raw = raw.replace("^*", " ")
    if "*" in raw:
        stats["asterisks_stripped"] += raw.count("*")
        raw = raw.replace("*", "")

    return clean_ws(raw)


def map_sarit_id_to_parent(xid: str, st_n: str, ch_n: int, has_padas: bool) -> tuple[str | None, str | None, str | None]:
    """
    Returns (suffix, verse_number, sub_label_if_merged).
    Examples:
      Ca.1.1.1ab -> ('1', '1', None)
      Ca.1.1.66.1 -> ('66', '66', 'Ca.1.1.66.1')
      Ca.2.7-1 (in Ch. 6) -> ('7', '7', 'Ca.2.7-1')
      Ca.2.7.71 (in Ch. 7) -> ('7', '7', 'Ca.2.7.71')
      Ca.2.7.7.2 (in Ch. 7) -> ('7', '7', 'Ca.2.7.7.2')
      Ca.6.1.1.1 -> ('1-1', '1.1', None)
      Ca.6.12-103 -> ('103', '103', 'Ca.6.12-103')
      Ca.8.12.14-1 -> ('14', '14', 'Ca.8.12.14-1')
    """
    s = xid.strip()
    # Quirk 2: Ca.2.7-1 inside Nidanasthana Ch. 6 (4th sosayatana: kṣayaḥ)
    if st_n == "2" and ch_n == 6 and s == "Ca.2.7-1":
        return ("7", "7", s)
    # Quirk 3: Ca.6.12-103 typo in Chikitsasthana Ch. 12
    if st_n == "6" and ch_n == 12 and s == "Ca.6.12-103":
        return ("103", "103", s)
    # Quirk: Ca.2.7.71 (printed as 7,(1) in SARIT)
    if st_n == "2" and ch_n == 7 and s in ("Ca.2.7.71", "Ca.2.7.7.2", "Ca.2.7.7.3"):
        return ("7", "7", s)
    # Quirk: Ca.3.5.5-6 placeholder
    if st_n == "3" and ch_n == 5 and s == "Ca.3.5.5-6":
        return (None, None, s)

    m = re.match(r"^Ca\.(\d+)\.(\d+)\.(.+)$", s)
    if not m:
        return (None, None, s)
    rest = m.group(3).strip()

    if has_padas:
        mp = re.match(r"^(\d+)\.(\d+)([a-z]*)$", rest)
        if mp:
            p, v = mp.group(1), mp.group(2)
            return (f"{p}-{v}", f"{p}.{v}", None)
        mp_sub = re.match(r"^(\d+)\.(\d+)[.\-](\d+)[a-z]*$", rest)
        if mp_sub:
            p, v = mp_sub.group(1), mp_sub.group(2)
            return (f"{p}-{v}", f"{p}.{v}", s)
        return (None, None, s)

    # Normal chapter: parent integer with optional trailing ab/cd/ef
    m_main = re.match(r"^(\d+)([a-z]*)$", rest)
    if m_main:
        v = m_main.group(1)
        return (v, v, None)
    # Sub-paragraph patterns: 66.1, 7.-1, 7-2, 43.1, 14-1, 19-3, etc.
    m_sub = re.match(r"^(\d+)[.\-]+(\d+)[a-z]*$", rest)
    if m_sub:
        v = m_sub.group(1)
        return (v, v, s)
    return (None, None, s)


def parse_chapter_units(ch_div: ET.Element, st_n: str, ch_n: int, stats: dict) -> list[dict]:
    """
    Returns ordered list of parent verse records:
      { suffix, verse_number, sarit_ids: [], iast_lines: [], notes: [] }
    """
    padas = [d for d in ch_div.findall(f"{NS}div")]
    has_padas = len(padas) > 0
    containers = padas if has_padas else [ch_div]

    records: list[dict] = []
    by_suffix: dict[str, dict] = {}
    current: dict | None = None

    def get_or_create(suffix: str, verse_number: str, sarit_id: str, sub_note: str | None = None) -> dict:
        rec = by_suffix.get(suffix)
        if rec is None:
            rec = {
                "suffix": suffix,
                "verse_number": verse_number,
                "sarit_ids": [sarit_id],
                "iast_lines": [],
                "notes": [],
            }
            by_suffix[suffix] = rec
            records.append(rec)
        else:
            if sarit_id not in rec["sarit_ids"]:
                rec["sarit_ids"].append(sarit_id)
        if sub_note:
            note_txt = f"SARIT sub-unit/ID merged: {sub_note}"
            if note_txt not in rec["notes"]:
                rec["notes"].append(note_txt)
        return rec

    for cont in containers:
        for elem in cont:
            tag = elem.tag.replace(NS, "")
            if tag in ("head", "trailer"):
                continue

            if tag == "p":
                xid = elem.attrib.get(XML_ID, "").strip()
                notes_here: list[str] = []
                txt = extract_elem_text_and_notes(elem, notes_here, stats)

                # Quirk 4: CS.VI.5.5-6 explicit split matching repo IDs
                if st_n == "3" and ch_n == 5:
                    if xid == "Ca.3.5.4":
                        current = get_or_create("4", "4", "Ca.3.5.4")
                        current["iast_lines"].append(txt)
                        current["notes"].extend(notes_here)
                        continue
                    if current is not None and current["suffix"] == "4" and not xid and txt.startswith("atibahutvāt"):
                        current = get_or_create("5", "5", "Ca.3.5.4 (final clause)")
                        current["iast_lines"].append(txt)
                        current["notes"].extend(notes_here)
                        current["notes"].append("Split from SARIT Ca.3.5.4 final sentence to match received CS.VI.5.5 numbering.")
                        continue
                    if xid == "Ca.3.5.5-6":
                        if current is not None:
                            current["notes"].append(f"SARIT editorial marker {xid}: {txt}")
                        stats["quirks_handled"].append("Ca.3.5.5-6")
                        continue
                    if xid == "Ca.3.5.7":
                        current = get_or_create("6", "6", "Ca.3.5.7 (head)")
                        current["iast_lines"].append(txt)
                        current["notes"].extend(notes_here)
                        current["notes"].append("Split from SARIT Ca.3.5.7 opening sentence to match received CS.VI.5.6 numbering.")
                        continue
                    if current is not None and current["suffix"] == "6" and not xid and txt.startswith("tadyathā"):
                        current = get_or_create("7", "7", "Ca.3.5.7 (enumeration)")
                        current["iast_lines"].append(txt)
                        current["notes"].extend(notes_here)
                        current["notes"].append("Split from SARIT Ca.3.5.7 enumeration to match received CS.VI.5.7 numbering.")
                        continue

                if xid:
                    suffix, vnum, sub_note = map_sarit_id_to_parent(xid, st_n, ch_n, has_padas)
                    if suffix is None:
                        if current is not None:
                            current["notes"].append(f"SARIT unmapped id {xid}: {txt}")
                        continue
                    if sub_note:
                        if sub_note == "Ca.2.7-1":
                            stats["quirks_handled"].append("Ca.2.7-1->CS.NI.6.7")
                        elif sub_note == "Ca.6.12-103":
                            stats["quirks_handled"].append("Ca.6.12-103->CS.CI.12.103")
                    current = get_or_create(suffix, vnum, xid, sub_note)
                    if txt:
                        current["iast_lines"].append(txt)
                    current["notes"].extend(notes_here)
                else:
                    if current is not None and txt:
                        current["iast_lines"].append(txt)
                        current["notes"].extend(notes_here)

            elif tag == "lg":
                lg_xid = elem.attrib.get(XML_ID, "").strip()
                if lg_xid:
                    suffix, vnum, sub_note = map_sarit_id_to_parent(lg_xid, st_n, ch_n, has_padas)
                    if suffix is not None:
                        current = get_or_create(suffix, vnum, lg_xid, sub_note)
                ls = elem.findall(f"{NS}l")
                if not ls:
                    notes_here = []
                    txt = extract_elem_text_and_notes(elem, notes_here, stats)
                    if current is not None and txt:
                        current["iast_lines"].append(txt)
                        current["notes"].extend(notes_here)
                    continue

                # Quirk 1: Ca.6.5.188 final 4-line <lg> contains both 188 and 189
                first_l_id = ls[0].attrib.get(XML_ID, "").strip()
                if st_n == "6" and ch_n == 5 and first_l_id == "Ca.6.5.188" and len(ls) == 4:
                    current = get_or_create("188", "188", "Ca.6.5.188")
                    for l_el in ls[:2]:
                        notes_here = []
                        txt = extract_elem_text_and_notes(l_el, notes_here, stats)
                        if txt:
                            current["iast_lines"].append(txt)
                        current["notes"].extend(notes_here)
                    current = get_or_create("189", "189", "Ca.6.5.188 (lines 3-4 -> 189)")
                    current["notes"].append("Split from SARIT Ca.6.5.188 untagged lines 3-4 (heturliṅgaṃ siddhiḥ…) to preserve CS.CI.5.189.")
                    for l_el in ls[2:]:
                        notes_here = []
                        txt = extract_elem_text_and_notes(l_el, notes_here, stats)
                        if txt:
                            current["iast_lines"].append(txt)
                        current["notes"].extend(notes_here)
                    stats["quirks_handled"].append("Ca.6.5.188->188+189")
                    continue

                for l_el in ls:
                    lxid = l_el.attrib.get(XML_ID, "").strip()
                    notes_here = []
                    txt = extract_elem_text_and_notes(l_el, notes_here, stats)
                    if lxid:
                        suffix, vnum, sub_note = map_sarit_id_to_parent(lxid, st_n, ch_n, has_padas)
                        if suffix is not None:
                            current = get_or_create(suffix, vnum, lxid, sub_note)
                    if current is not None:
                        if txt:
                            current["iast_lines"].append(txt)
                        current["notes"].extend(notes_here)

    return records


def deduplicate_notes(notes: list[str]) -> list[str]:
    out = []
    seen = set()
    for n in notes:
        s = n.strip()
        if s and s not in seen:
            seen.add(s)
            out.append(s)
    return out


def verify_qbank_refs(all_new_ids: set[str]) -> tuple[int, list[str]]:
    checked = 0
    missing = []
    qbank_root = ROOT / "data" / "qbank"
    for path in sorted(qbank_root.rglob("*.json")):
        if path.name == "manifest.json":
            continue
        data = json.loads(path.read_text(encoding="utf-8"))
        for q in data.get("questions", []):
            for ref in q.get("shloka_refs", []):
                if ref.startswith("CS."):
                    checked += 1
                    if ref not in all_new_ids:
                        missing.append(f"{q['id']}:{ref}")
    return checked, missing


def run(xml_path: Path, dry_run: bool = False) -> int:
    tree = ET.parse(xml_path)
    body = tree.getroot().find(f".//{NS}text/{NS}body")
    if body is None:
        raise RuntimeError("Missing <text><body> in SARIT XML")

    now_iso = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    stats = {
        "chapters": 0,
        "shlokas": 0,
        "en_before": 0,
        "en_migrated": 0,
        "en_orphaned": [],
        "missing_prev_ids": [],
        "extra_new_ids": [],
        "sarit_supply_11_normalized": [],
        "editorial_braces": 0,
        "ampersands_stripped": 0,
        "asterisks_stripped": 0,
        "quirks_handled": [],
        "latin_in_deva": [],
        "orphan_vowel_in_deva": [],
        "broken_word_in_deva": [],
        "replacement_char_in_deva": [],
    }

    all_new_ids: set[str] = set()
    all_old_ids: set[str] = set()
    written_files: list[tuple[Path, str]] = []

    for st_n, (st_name, st_code, st_title) in STHANA_MAP.items():
        st_div = body.find(f'{NS}div[@n="{st_n}"]')
        sarit_ch_divs = {int(d.attrib["n"]): d for d in st_div.findall(f"{NS}div")}
        st_dir = ROOT / "data" / "samhita" / "charaka" / st_name

        for ch_file in sorted(st_dir.glob("chapter-*.json")):
            old_ch = json.loads(ch_file.read_text(encoding="utf-8"))
            ch_n = int(old_ch["adhyaya"])
            old_by_id = {s["id"]: s for s in old_ch["shlokas"]}
            all_old_ids.update(old_by_id.keys())

            for s in old_ch["shlokas"]:
                if isinstance(s.get("translations"), dict) and "en" in s["translations"]:
                    stats["en_before"] += 1

            ch_div = sarit_ch_divs[ch_n]
            sarit_recs = parse_chapter_units(ch_div, st_n, ch_n, stats)

            new_shlokas: list[dict] = []
            migrated_ids_this_ch: set[str] = set()
            for idx, rec in enumerate(sarit_recs, start=1):
                sid = f"CS.{st_code}.{ch_n}.{rec['suffix']}"
                all_new_ids.add(sid)
                old_s = old_by_id.get(sid)
                if old_s is None:
                    stats["extra_new_ids"].append(sid)

                iast_lines = [ln for ln in rec["iast_lines"] if ln]
                deva_lines = [iast_to_devanagari(ln) for ln in iast_lines]
                translit = "\n".join(iast_lines)
                deva = "\n".join(deva_lines)

                primary_sarit_id = rec["sarit_ids"][0]
                if sid in SARIT_SUPPLY_11:
                    stats["sarit_supply_11_normalized"].append(sid)

                shloka: dict = {
                    "id": sid,
                    "grantha": "charaka",
                    "sthana": st_name,
                    "adhyaya": ch_n,
                    "verse_number": rec["verse_number"],
                    "sort_order": idx,
                    "sanskrit_devanagari": deva,
                    "transliteration": translit,
                    "pada_breaks": deva_lines,
                    "source_edition": f"SARIT TEI carakasamhita.xml (CC BY-SA 3.0) {primary_sarit_id} — draft, pending NSP 1941 print verification",
                    "verification_status": "draft",
                }
                if old_s and old_s.get("meter"):
                    shloka["meter"] = old_s["meter"]
                if old_s and old_s.get("exam_tags"):
                    shloka["exam_tags"] = old_s["exam_tags"]
                if old_s and old_s.get("high_yield_hooks"):
                    shloka["high_yield_hooks"] = old_s["high_yield_hooks"]

                notes_list = deduplicate_notes(rec["notes"])
                if notes_list:
                    shloka["notes"] = " | ".join(notes_list)

                # Migrate translations strictly as draft
                if old_s and isinstance(old_s.get("translations"), dict):
                    mig_trans = {}
                    for lang, entry in old_s["translations"].items():
                        e_copy = dict(entry)
                        if e_copy.get("verification_status") == "verified":
                            e_copy["verification_status"] = "draft"
                        if e_copy.get("translation_status") == "verified":
                            e_copy["translation_status"] = "draft"
                        mig_trans[lang] = e_copy
                        if lang == "en":
                            stats["en_migrated"] += 1
                    if mig_trans:
                        shloka["translations"] = mig_trans
                        migrated_ids_this_ch.add(sid)

                # Scan Devanagari output for validator-class anomalies
                if "\ufffd" in deva:
                    stats["replacement_char_in_deva"].append(sid)
                lat = re.findall(r"[A-Za-z]+", deva)
                if lat:
                    stats["latin_in_deva"].append((sid, lat[:5]))
                if re.search(r"(?:^|[\s।॥,.;:!?()[\]{}\"'\-–—])[\u093E-\u094C\u094E\u094F\u0955-\u0957\u0962\u0963\u0901-\u0903]", deva):
                    stats["orphan_vowel_in_deva"].append(sid)
                for lbl, pat in [
                    ("mokasa", r"मोकष"),
                    ("sngidha", r"स्न्गिध"),
                    ("double_virama", r"\u094D\u094D"),
                    ("ws_before_virama", r"\s\u094D"),
                    ("danda_in_word", r"[\u0915-\u0939][।॥][\u0915-\u0939]"),
                ]:
                    if re.search(pat, deva):
                        stats["broken_word_in_deva"].append((sid, lbl))
                        break

                new_shlokas.append(shloka)

            for old_id, old_s in old_by_id.items():
                if old_id not in {s["id"] for s in new_shlokas}:
                    stats["missing_prev_ids"].append(old_id)
                if isinstance(old_s.get("translations"), dict) and "en" in old_s["translations"] and old_id not in migrated_ids_this_ch:
                    stats["en_orphaned"].append(old_id)

            new_ch = {
                "schema_version": old_ch["schema_version"],
                "grantha": "charaka",
                "grantha_code": "CS",
                "sthana": st_name,
                "sthana_code": st_code,
                "adhyaya": ch_n,
                "title_en": old_ch["title_en"],
                "title_sanskrit": old_ch["title_sanskrit"],
                "source_edition": (
                    f"SARIT TEI carakasamhita.xml (github.com/sarit/SARIT-corpus, Copyright 2014-2018 SARIT, "
                    f"CC BY-SA 3.0; based on NSP 1941 ed.), {st_title} Ch. {ch_n} — root mula IAST transcribed "
                    f"with parent-ID merge for sub-<p> splits; Devanagari generated deterministically from IAST; "
                    f"SARIT notes/variants retained per verse; footnote anchors (&/*) stripped from display text; "
                    f"replaces legacy caraka.net / Charaka Samhita Online draft (CC BY-NC-SA flag cleared); "
                    f"all entries draft pending NSP 1941 print verification."
                ),
                "verification_status": "draft",
                "total_expected_verses": len(new_shlokas),
                "is_sample_subset": False,
                "updated_at": now_iso,
                "shlokas": new_shlokas,
            }
            if old_ch.get("summary_note"):
                new_ch["summary_note"] = old_ch["summary_note"]

            stats["chapters"] += 1
            stats["shlokas"] += len(new_shlokas)
            written_files.append((ch_file, json.dumps(new_ch, ensure_ascii=False, indent=2) + "\n"))

    q_checked, q_missing = verify_qbank_refs(all_new_ids)
    stats["qbank_cs_refs_checked"] = q_checked
    stats["qbank_cs_refs_missing"] = q_missing
    stats["quirks_handled"] = sorted(set(stats["quirks_handled"]))

    print(json.dumps({
        "dry_run": dry_run,
        "chapters": stats["chapters"],
        "shlokas": stats["shlokas"],
        "prev_shlokas": len(all_old_ids),
        "en_before": stats["en_before"],
        "en_migrated": stats["en_migrated"],
        "en_orphaned_count": len(stats["en_orphaned"]),
        "en_orphaned": stats["en_orphaned"][:20],
        "missing_prev_ids_count": len(stats["missing_prev_ids"]),
        "missing_prev_ids": stats["missing_prev_ids"][:20],
        "extra_new_ids_count": len(stats["extra_new_ids"]),
        "extra_new_ids": stats["extra_new_ids"][:20],
        "qbank_cs_refs_checked": q_checked,
        "qbank_cs_refs_missing": q_missing,
        "sarit_supply_11_normalized_count": len(stats["sarit_supply_11_normalized"]),
        "sarit_supply_11_normalized": stats["sarit_supply_11_normalized"],
        "quirks_handled": stats["quirks_handled"],
        "editorial_braces": stats["editorial_braces"],
        "ampersands_stripped": stats["ampersands_stripped"],
        "asterisks_stripped": stats["asterisks_stripped"],
        "replacement_char_in_deva": stats["replacement_char_in_deva"],
        "latin_in_deva_count": len(stats["latin_in_deva"]),
        "latin_in_deva": stats["latin_in_deva"][:20],
        "orphan_vowel_in_deva_count": len(stats["orphan_vowel_in_deva"]),
        "orphan_vowel_in_deva": stats["orphan_vowel_in_deva"][:20],
        "broken_word_in_deva_count": len(stats["broken_word_in_deva"]),
        "broken_word_in_deva": stats["broken_word_in_deva"][:20],
    }, ensure_ascii=False, indent=2))

    # Hard assertions before writing
    if stats["en_before"] != 4217 or stats["en_migrated"] != 4217 or stats["en_orphaned"]:
        print("FAIL: Translation migration assertion failed!", file=sys.stderr)
        return 2
    if q_missing:
        print(f"FAIL: Missing Q-Bank CS.* refs: {q_missing}", file=sys.stderr)
        return 3
    if stats["missing_prev_ids"] or stats["extra_new_ids"]:
        print("FAIL: Canonical ID set mismatch vs existing repo!", file=sys.stderr)
        return 4
    if len(stats["sarit_supply_11_normalized"]) != 11:
        print(f"FAIL: Expected 11 normalized SARIT-supplied verses, got {len(stats['sarit_supply_11_normalized'])}", file=sys.stderr)
        return 5

    if not dry_run:
        for path, content in written_files:
            path.write_text(content, encoding="utf-8")
        print(f"WROTE {len(written_files)} chapter files under data/samhita/charaka/.")
    return 0


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--xml", default=str(ROOT / "staging/raw/sarit/carakasamhita.xml"))
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()
    raise SystemExit(run(Path(args.xml), dry_run=args.dry_run))
