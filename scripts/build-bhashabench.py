#!/usr/bin/env python3
"""
Build-time normalizer for BhashaBench-Ayur (CC BY 4.0, practice-only, additive).
Reads parquet files from /tmp/bhashabench-ayur/ (NEVER committed; zero edits to data/).

Outputs:
  - assets/data/bhashabench/<lang>/<domain-slug>.json
  - assets/data/bhashabench/manifest.json

Every emitted item stays strictly verification_status: "draft" (verified_count: 0).
Malformed rows (empty question/options, invalid correct_answer, or artifacts
#ERROR!, #NAME?, [INCOMPLETE]) are dropped and counted per language.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path
from typing import Dict, List

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_SRC = Path("/tmp/bhashabench-ayur")
DEFAULT_OUT = ROOT / "assets" / "data" / "bhashabench"

BAD_MARKERS = ("#ERROR!", "#NAME?", "[INCOMPLETE]")
VALID_ANS = {"A": 0, "B": 1, "C": 2, "D": 3}


def slugify(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", str(text or "").lower()).strip("-") or "general"


def clean_str(val) -> str:
    if val is None:
        return ""
    return str(val).strip()


def has_bad_artifact(texts: List[str]) -> bool:
    for t in texts:
        up = t.upper()
        for m in BAD_MARKERS:
            if m in up:
                return True
    return False


def norm_level(val: str) -> str:
    s = clean_str(val).lower()
    if s.startswith("easy"):
        return "Easy"
    if s.startswith("hard"):
        return "Hard"
    if s.startswith("med"):
        return "Medium"
    return clean_str(val) or "Medium"


def build_from_parquet(src_dir: Path, out_dir: Path) -> dict:
    import pyarrow.parquet as pq  # type: ignore

    parquet_files = sorted(src_dir.rglob("*.parquet"))
    if not parquet_files:
        raise FileNotFoundError(f"No .parquet files found under {src_dir}")

    grouped: Dict[tuple, List[dict]] = defaultdict(list)
    domain_labels: Dict[str, str] = {}
    stats = defaultdict(lambda: {"raw": 0, "kept": 0, "dropped": 0, "drop_reasons": Counter()})

    for pf in parquet_files:
        table = pq.read_table(pf)
        for row in table.to_pylist():
            lang = clean_str(row.get("language")).lower()
            if lang not in ("en", "hi"):
                lang = "hi" if "hindi" in str(pf).lower() else "en"
            st = stats[lang]
            st["raw"] += 1

            q = clean_str(row.get("question"))
            opts = [
                clean_str(row.get("option_a")),
                clean_str(row.get("option_b")),
                clean_str(row.get("option_c")),
                clean_str(row.get("option_d")),
            ]
            ans_raw = clean_str(row.get("correct_answer")).upper()

            if not q or any(not o for o in opts):
                st["dropped"] += 1
                st["drop_reasons"]["empty_question_or_option"] += 1
                continue
            if ans_raw not in VALID_ANS:
                st["dropped"] += 1
                st["drop_reasons"]["invalid_correct_answer"] += 1
                continue
            if has_bad_artifact([q, *opts]):
                st["dropped"] += 1
                st["drop_reasons"]["spreadsheet_or_incomplete_artifact"] += 1
                continue

            domain = clean_str(row.get("subject_domain")) or "General"
            domain_slug = slugify(domain)
            domain_labels[domain_slug] = domain
            level = norm_level(row.get("question_level") or row.get("difficulty") or "")
            qtype = clean_str(row.get("question_type")) or "MCQ"
            topic = clean_str(row.get("topic"))
            qid = clean_str(row.get("id")) or f"bb-{lang}-{st['kept'] + 1}"

            grouped[(lang, domain_slug)].append({
                "id": f"bb::{lang}::{qid}",
                "q": q,
                "o": opts,
                "a": VALID_ANS[ans_raw],
                "l": level,
                "t": qtype,
                "p": topic,
            })
            st["kept"] += 1

    # Clear old generated JSON shards under out_dir cleanly
    if out_dir.exists():
        for old in out_dir.rglob("*.json"):
            old.unlink()
    out_dir.mkdir(parents=True, exist_ok=True)

    shards = []
    total_questions = 0
    total_bytes = 0
    levels_all = Counter()

    for (lang, domain_slug) in sorted(grouped.keys()):
        items = grouped[(lang, domain_slug)]
        level_counts = Counter(it["l"] for it in items)
        levels_all.update(level_counts)
        rel_path = f"assets/data/bhashabench/{lang}/{domain_slug}.json"
        full_path = ROOT / rel_path
        full_path.parent.mkdir(parents=True, exist_ok=True)

        payload_obj = {
            "schema_version": 1,
            "source": "bharatgenai/BhashaBench-Ayur",
            "license": "CC BY 4.0",
            "language": lang,
            "subject_domain": domain_labels[domain_slug],
            "subject_slug": domain_slug,
            "verification_status": "draft",
            "verified_count": 0,
            "count": len(items),
            "questions": items,
        }
        raw_bytes = (json.dumps(payload_obj, ensure_ascii=False, separators=(",", ":")) + "\n").encode("utf-8")
        full_path.write_bytes(raw_bytes)
        sha256 = hashlib.sha256(raw_bytes).hexdigest()

        shards.append({
            "language": lang,
            "subject_slug": domain_slug,
            "subject_domain": domain_labels[domain_slug],
            "path": rel_path,
            "count": len(items),
            "bytes": len(raw_bytes),
            "sha256": sha256,
            "levels": dict(sorted(level_counts.items())),
        })
        total_questions += len(items)
        total_bytes += len(raw_bytes)

    manifest = {
        "schema_version": 1,
        "generated_by": "scripts/build-bhashabench.py",
        "source": {
            "name": "bharatgenai/BhashaBench-Ayur",
            "url": "https://huggingface.co/datasets/bharatgenai/BhashaBench-Ayur",
            "license": "CC BY 4.0",
            "note": "Practice-only drills isolated from data/qbank/, PYQ manifests, and verse-link overrides.",
        },
        "verification_status": "draft",
        "verified_count": 0,
        "total_questions": total_questions,
        "total_shards": len(shards),
        "total_bytes": total_bytes,
        "languages": {
            lang: {
                "raw": st["raw"],
                "kept": st["kept"],
                "dropped": st["dropped"],
                "drop_reasons": dict(st["drop_reasons"]),
            }
            for lang, st in sorted(stats.items())
        },
        "levels": dict(sorted(levels_all.items())),
        "domains": [
            {"slug": slug, "label": domain_labels[slug]}
            for slug in sorted(domain_labels.keys())
        ],
        "shards": shards,
    }
    manifest_path = out_dir / "manifest.json"
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return manifest


def validate_output(out_dir: Path) -> None:
    manifest_path = out_dir / "manifest.json"
    assert manifest_path.exists(), f"Missing {manifest_path}"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    assert manifest.get("schema_version") == 1
    assert manifest.get("verification_status") == "draft"
    assert manifest.get("verified_count") == 0
    assert manifest.get("source", {}).get("license") == "CC BY 4.0"

    seen = 0
    for sh in manifest.get("shards") or []:
        fp = ROOT / sh["path"]
        assert fp.exists(), f"Missing shard {sh['path']}"
        raw = fp.read_text(encoding="utf-8")
        up = raw.upper()
        for m in BAD_MARKERS:
            assert m not in up, f"Artifact {m} leaked into {sh['path']}"
        doc = json.loads(raw)
        assert doc.get("verification_status") == "draft"
        assert doc.get("verified_count") == 0
        assert len(doc.get("questions") or []) == sh["count"]
        for it in doc["questions"]:
            assert it["q"].strip()
            assert isinstance(it["o"], list) and len(it["o"]) == 4 and all(o.strip() for o in it["o"])
            assert it["a"] in (0, 1, 2, 3)
            assert str(it["id"]).startswith("bb::")
        seen += sh["count"]
    assert seen == manifest.get("total_questions"), f"Count mismatch: {seen} vs {manifest.get('total_questions')}"
    print(f"OK  {manifest_path} ({manifest['total_shards']} shards, {manifest['total_questions']} draft questions, {manifest['total_bytes']:,} bytes, 0 verified, 0 artifacts)")


def main() -> int:
    ap = argparse.ArgumentParser(description="Build/validate additive BhashaBench-Ayur drill shards.")
    ap.add_argument("--src", default=str(DEFAULT_SRC), help="Dir containing BhashaBench-Ayur .parquet files")
    ap.add_argument("--out", default=str(DEFAULT_OUT), help="Output dir for JSON shards + manifest")
    ap.add_argument("--check", action="store_true", help="Validate existing shards without reading parquet")
    args = ap.parse_args()

    out_dir = Path(args.out)
    if args.check:
        validate_output(out_dir)
        return 0

    manifest = build_from_parquet(Path(args.src), out_dir)
    validate_output(out_dir)
    for lang, st in sorted(manifest["languages"].items()):
        print(f"  {lang}: raw={st['raw']} kept={st['kept']} dropped={st['dropped']} reasons={st['drop_reasons']}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
