#!/usr/bin/env python3
"""
Build-time normalizer for the additive 360-herb Dravya Catalog (CC BY 4.0).
Source: sciencewithsaucee-sudo/herb-database (v2.0, Attribution 4.0 International).
Outputs: assets/data/dravya-catalog.json (0 edits to data/dravya/).

Key normalization rules:
  - Maps raw `prabhav` to `karma_actions` (never labeled classical Prabhava).
  - Cross-links existing pilot data/dravya/ slugs (amalaki, haritaki, vibhitaki)
    by slug only, without editing any file under data/dravya/.
  - Every entry stays strictly verification_status: "draft" (verified_count: 0).
"""
from __future__ import annotations

import argparse
import json
import re
import sys
import urllib.request
from pathlib import Path
from typing import Dict, List, Optional

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_SRC = Path("/tmp/audit-datasets/herb-database.json")
DEFAULT_OUT = ROOT / "assets" / "data" / "dravya-catalog.json"
SRC_URL = "https://raw.githubusercontent.com/sciencewithsaucee-sudo/herb-database/main/herb.json"

PILOT_CROSS_LINKS = {
    "amalaki": "amalaki",
    "amla": "amalaki",
    "emblicaofficinalis": "amalaki",
    "haritaki": "haritaki",
    "terminaliachebula": "haritaki",
    "bibhitaki": "vibhitaki",
    "vibhitaki": "vibhitaki",
    "vibhitaka": "vibhitaki",
    "terminaliabellirica": "vibhitaki",
}


def norm_key(s: str) -> str:
    return re.sub(r"[^a-z0-9]+", "", str(s or "").lower())


def slugify(s: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", str(s or "").lower()).strip("-")


def as_str_list(val) -> List[str]:
    if not val:
        return []
    if isinstance(val, list):
        return [str(x).strip() for x in val if str(x).strip()]
    s = str(val).strip()
    return [s] if s else []


def resolve_pilot_slug(h: dict) -> Optional[str]:
    cands = [h.get("name"), h.get("botanical_name")] + as_str_list(h.get("sanskrit_synonyms"))
    for c in cands:
        k = norm_key(c)
        if k in PILOT_CROSS_LINKS:
            return PILOT_CROSS_LINKS[k]
    return None


def build_catalog(raw_herbs: list) -> dict:
    used_slugs: Dict[str, int] = {}
    entries = []
    cross_linked = 0

    for h in raw_herbs:
        name = str(h.get("name") or "").strip()
        botanical = str(h.get("botanical_name") or "").strip()
        base_slug = slugify(name or botanical) or "herb"
        idx = used_slugs.get(base_slug, 0)
        used_slugs[base_slug] = idx + 1
        slug = base_slug if idx == 0 else f"{base_slug}-{idx + 1}"

        linked = resolve_pilot_slug(h)
        if linked:
            cross_linked += 1

        entries.append({
            "slug": slug,
            "name": name,
            "botanical_name": botanical,
            "family": str(h.get("family") or "").strip(),
            "english_name": str(h.get("english_name") or "").strip(),
            "sanskrit_synonyms": as_str_list(h.get("sanskrit_synonyms")),
            "part_used": as_str_list(h.get("part_used")),
            "main_indications": as_str_list(h.get("main_indications")),
            "rasa": as_str_list(h.get("rasa")),
            "guna": as_str_list(h.get("guna")),
            "virya": str(h.get("virya") or "").strip(),
            "vipaka": str(h.get("vipaka") or "").strip(),
            "pacify": as_str_list(h.get("pacify")),
            "aggravate": as_str_list(h.get("aggravate")),
            "tridosha": bool(h.get("tridosha", False)),
            # Raw `prabhav` in source mixes karma/action terms -> mapped to karma_actions
            "karma_actions": as_str_list(h.get("prabhav")),
            "linked_dravya_slug": linked,
            "verification_status": "draft",
        })

    return {
        "schema_version": 1,
        "generated_by": "scripts/build-dravya-catalog.py",
        "source": {
            "name": "sciencewithsaucee-sudo/herb-database",
            "version": "2.0",
            "url": "https://github.com/sciencewithsaucee-sudo/herb-database",
            "license": "CC BY 4.0",
            "note": "Raw source `prabhav` field mapped to `karma_actions` (Actions / Karma (draft)); never labeled classical Prabhava.",
        },
        "verification_status": "draft",
        "verified_count": 0,
        "total_entries": len(entries),
        "cross_linked_count": cross_linked,
        "entries": entries,
    }


def validate_catalog(doc: dict) -> None:
    assert doc.get("schema_version") == 1, "Expected schema_version == 1"
    assert doc.get("verification_status") == "draft", "Catalog must remain draft"
    assert doc.get("verified_count") == 0, "verified_count must remain 0"
    entries = doc.get("entries")
    assert isinstance(entries, list) and len(entries) == 360, f"Expected 360 entries, got {len(entries) if isinstance(entries, list) else type(entries)}"
    assert doc.get("total_entries") == len(entries), "total_entries mismatch"
    linked = set()
    for e in entries:
        assert e.get("verification_status") == "draft", f"{e.get('slug')} must stay draft"
        assert "prabhav" not in e and "prabhava" not in e, f"{e.get('slug')} must use karma_actions, not prabhav(a)"
        assert isinstance(e.get("karma_actions"), list), f"{e.get('slug')} missing karma_actions list"
        if e.get("linked_dravya_slug"):
            linked.add(e["linked_dravya_slug"])
    assert {"amalaki", "haritaki", "vibhitaki"}.issubset(linked), f"Missing pilot cross-links: {linked}"


def main() -> int:
    ap = argparse.ArgumentParser(description="Build/validate additive 360-herb Dravya catalog.")
    ap.add_argument("--src", default=str(DEFAULT_SRC), help="Input herb-database JSON path")
    ap.add_argument("--out", default=str(DEFAULT_OUT), help="Output catalog JSON path")
    ap.add_argument("--check", action="store_true", help="Validate existing catalog JSON without writing")
    args = ap.parse_args()

    out_path = Path(args.out)
    if args.check:
        doc = json.loads(out_path.read_text(encoding="utf-8"))
        validate_catalog(doc)
        print(f"OK  {out_path} ({doc['total_entries']} draft entries, {doc['cross_linked_count']} pilot cross-links, 0 verified)")
        return 0

    src_path = Path(args.src)
    if not src_path.exists():
        src_path.parent.mkdir(parents=True, exist_ok=True)
        print(f"Downloading {SRC_URL} -> {src_path}", file=sys.stderr)
        urllib.request.urlretrieve(SRC_URL, str(src_path))

    raw = json.loads(src_path.read_text(encoding="utf-8"))
    raw_herbs = raw if isinstance(raw, list) else (raw.get("herbs") or raw.get("data") or [])
    doc = build_catalog(raw_herbs)
    validate_catalog(doc)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(doc, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"Wrote {out_path} ({doc['total_entries']} draft entries, {doc['cross_linked_count']} pilot cross-links, 0 verified, {out_path.stat().st_size:,} bytes)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
