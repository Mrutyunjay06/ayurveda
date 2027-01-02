#!/usr/bin/env python3
"""
Build-time Sanskrit Glossary generator (additive, zero edits to data/).

Optional inputs (never bundled or downloaded automatically at runtime):
  - MIT ambuda-org/vidyut (0.4.0) for padaccheda / morphological segmentation:
      pip install vidyut==0.4.0
  - Public-domain Monier-Williams Sanskrit-English Dictionary (1899) XML
      (do NOT copy GPL csl-json conversion scripts; pass an extracted XML/TSV
      with --mw-source when regenerating locally).

Default output: assets/data/sanskrit-glossary.json
Every generated entry remains strictly verification_status: "draft" (0 verified).
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Dict, List, Optional

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_OUT = ROOT / "assets" / "data" / "sanskrit-glossary.json"


def load_existing_pilot(path: Path) -> dict:
    if path.exists():
        return json.loads(path.read_text(encoding="utf-8"))
    return {
        "schema_version": 1,
        "generated_by": "scripts/build-sanskrit-glossary.py",
        "verification_status": "draft",
        "verified_count": 0,
        "sources": {
            "dictionary": "Monier-Williams Sanskrit-English Dictionary (1899, public domain)",
            "segmenter": "ambuda-org/vidyut 0.4.0 (MIT, optional build-time padaccheda)",
        },
        "entries": {},
    }


def try_vidyut_segment(word: str, data_dir: Optional[str]) -> Optional[List[str]]:
    if not data_dir:
        return None
    try:
        from vidyut.cheda import Chedaka  # type: ignore
    except ImportError:
        return None
    try:
        chedaka = Chedaka(data_dir)
        tokens = chedaka.run(word)
        return [t.text for t in tokens if getattr(t, "text", None)]
    except Exception:
        return None


def parse_mw_tsv(mw_path: Path, keep_terms: Optional[set] = None) -> Dict[str, dict]:
    """Parse a clean public-domain headword<TAB>iast<TAB>gloss TSV file."""
    entries: Dict[str, dict] = {}
    for line in mw_path.read_text(encoding="utf-8").splitlines():
        if not line or line.startswith("#"):
            continue
        parts = line.split("\t", 2)
        if len(parts) < 3:
            continue
        deva, iast, gloss = (p.strip() for p in parts)
        if not deva or not gloss:
            continue
        if keep_terms and deva not in keep_terms and iast.lower() not in keep_terms:
            continue
        entries[deva] = {
            "iast": iast,
            "gloss": gloss,
            "source": "MW-1899 (public domain)",
            "verification_status": "draft",
        }
    return entries


def validate_glossary(doc: dict) -> None:
    assert doc.get("schema_version") == 1, "Expected schema_version == 1"
    assert doc.get("verification_status") == "draft", "Glossary must remain draft"
    assert doc.get("verified_count") == 0, "verified_count must remain 0"
    entries = doc.get("entries")
    assert isinstance(entries, dict) and len(entries) > 0, "entries must be a non-empty object"
    for term, item in entries.items():
        assert term and isinstance(item, dict), f"Invalid entry for {term!r}"
        assert item.get("verification_status") == "draft", f"{term} must stay draft"
        assert isinstance(item.get("gloss"), str) and item["gloss"].strip(), f"Missing gloss for {term}"


def main() -> int:
    ap = argparse.ArgumentParser(description="Build/check additive Sanskrit glossary sidecar JSON.")
    ap.add_argument("--out", default=str(DEFAULT_OUT), help="Output JSON path")
    ap.add_argument("--mw-source", default=None, help="Optional public-domain MW 1899 TSV (deva\\tiast\\tgloss)")
    ap.add_argument("--vidyut-data", default=None, help="Optional Vidyut 0.4.0 data dir for padaccheda")
    ap.add_argument("--check", action="store_true", help="Validate existing glossary JSON without writing")
    args = ap.parse_args()

    out_path = Path(args.out)
    doc = load_existing_pilot(out_path)

    if args.check:
        validate_glossary(doc)
        print(f"OK  {out_path} ({len(doc['entries'])} draft entries, 0 verified)")
        return 0

    if args.mw_source:
        mw_path = Path(args.mw_source)
        if not mw_path.exists():
            print(f"ERROR: MW source not found: {mw_path}", file=sys.stderr)
            return 1
        doc["entries"].update(parse_mw_tsv(mw_path))

    if args.vidyut_data:
        for term, item in doc["entries"].items():
            seg = try_vidyut_segment(term, args.vidyut_data)
            if seg:
                item["padaccheda"] = seg

    doc["verification_status"] = "draft"
    doc["verified_count"] = 0
    validate_glossary(doc)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(doc, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {out_path} ({len(doc['entries'])} draft entries, 0 verified)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
