#!/usr/bin/env python3
"""
Build-time Sanskrit Glossary generator (additive, zero edits to data/).

Supports:
  - Public-domain Monier-Williams Sanskrit-English Dictionary (1899), via either:
      * --mw-csl-orig /path/to/mw.txt  (Cologne csl-orig CC BY-SA 4.0 raw text;
        no GPL csl-json converter scripts copied)
      * --mw-source /path/to/mw.tsv    (deva<TAB>iast<TAB>gloss)
  - Optional MIT ambuda-org/vidyut (0.4.0) for padaccheda/lemmatisation:
      --vidyut-data /path/to/vidyut-data
  - Corpus-frequency filtering (--corpus-dir data/samhita --max-entries 4500)
    so assets/data/sanskrit-glossary.json stays compact for mobile PWAs.

Every generated entry remains strictly verification_status: "draft" (0 verified).
"""
from __future__ import annotations

import argparse
import html
import json
import re
import sys
from collections import Counter
from pathlib import Path
from typing import Dict, List, Optional, Set

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_OUT = ROOT / "assets" / "data" / "sanskrit-glossary.json"

DEVA_RE = re.compile(r"[\u0900-\u097F]+")
HEAD_RE = re.compile(r"<k1>([^<]+)")
TAG_RE = re.compile(r"<[^>]+>")
WS_RE = re.compile(r"\s+")


def load_existing_pilot(path: Path) -> dict:
    if path.exists():
        return json.loads(path.read_text(encoding="utf-8"))
    return {
        "schema_version": 1,
        "generated_by": "scripts/build-sanskrit-glossary.py",
        "verification_status": "draft",
        "verified_count": 0,
        "sources": {
            "dictionary": "Monier-Williams Sanskrit-English Dictionary (1899, public domain; Cologne csl-orig digitisation CC BY-SA 4.0)",
            "segmenter": "ambuda-org/vidyut 0.4.0 (MIT, optional build-time padaccheda)",
        },
        "entries": {},
    }


def clean_mw_gloss(raw: str) -> str:
    """Extract a concise, readable plain-text gloss from a Cologne MW entry line."""
    text = raw.split("¦", 1)[-1] if "¦" in raw else raw
    # Drop nested <ls> citations and <info .../> tags for compactness
    text = re.sub(r"<ls>[^<]*</ls>", "", text)
    text = re.sub(r"<gk>[^<]*</gk>", "", text)
    text = re.sub(r"<etym>[^<]*</etym>", "", text)
    text = re.sub(r"<lang>[^<]*</lang>", "", text)
    text = re.sub(r"<ab>q\.v\.</ab>", "", text)
    text = TAG_RE.sub("", text)
    text = html.unescape(text)
    text = WS_RE.sub(" ", text).strip(" ,;:-.")
    # Keep concise first sense / summary (<= 160 chars)
    if len(text) > 160:
        cut = text[:160].rsplit(" ", 1)[0].rstrip(" ,;:-")
        text = cut + "…"
    return text


def parse_mw_csl_orig(mw_path: Path) -> Dict[str, tuple[str, str]]:
    """Parse Cologne csl-orig mw.txt (SLP1 headword -> (k1_slp1, short_gloss))."""
    mw_map: Dict[str, tuple[str, str]] = {}
    cur_k1: Optional[str] = None
    for line in mw_path.read_text(encoding="utf-8", errors="ignore").splitlines():
        if line.startswith("<L>"):
            m = HEAD_RE.search(line)
            cur_k1 = m.group(1).strip() if m else None
        elif line.startswith("<LEND>"):
            cur_k1 = None
        elif cur_k1 and "¦" in line and cur_k1 not in mw_map:
            gloss = clean_mw_gloss(line)
            if len(gloss) >= 3 and re.search(r"[A-Za-z]{3,}", gloss):
                mw_map[cur_k1] = (cur_k1, gloss)
    return mw_map


def collect_corpus_words(corpus_dir: Path) -> Counter:
    """Read-only scan of data/samhita/**/*.json for Devanagari word frequencies."""
    counts: Counter = Counter()
    for path in sorted(corpus_dir.rglob("*.json")):
        if path.name == "manifest.json":
            continue
        try:
            doc = json.loads(path.read_text(encoding="utf-8"))
        except Exception:
            continue
        for sh in doc.get("shlokas") or []:
            deva = sh.get("sanskrit_devanagari") or ""
            for tok in DEVA_RE.findall(deva):
                tok = tok.strip("।॥")
                if len(tok) >= 2:
                    counts[tok] += 1
    return counts


def parse_mw_tsv(mw_path: Path, keep_terms: Optional[Set[str]] = None) -> Dict[str, dict]:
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


def build_from_mw_and_corpus(
    mw_path: Path,
    corpus_dir: Path,
    vidyut_data: Optional[str],
    max_entries: int,
    seed_entries: Dict[str, dict],
) -> Dict[str, dict]:
    from vidyut.lipi import Scheme, transliterate  # type: ignore

    chedaka = None
    if vidyut_data:
        try:
            from vidyut.cheda import Chedaka  # type: ignore
            chedaka = Chedaka(vidyut_data)
        except Exception as exc:
            print(f"WARN: Vidyut Chedaka unavailable ({exc}); continuing without padaccheda", file=sys.stderr)

    print("Parsing MW csl-orig...", file=sys.stderr)
    mw_map = parse_mw_csl_orig(mw_path)
    print(f"  parsed {len(mw_map):,} unique MW headwords", file=sys.stderr)

    print(f"Scanning corpus (read-only) {corpus_dir}...", file=sys.stderr)
    counts = collect_corpus_words(corpus_dir)
    print(f"  found {len(counts):,} unique Devanagari surface tokens", file=sys.stderr)

    entries: Dict[str, dict] = {}
    # Always retain pilot curated draft entries first
    for k, v in seed_entries.items():
        entries[k] = {
            **v,
            "verification_status": "draft",
        }

    # Iterate most-frequent corpus tokens first and map to MW headwords
    added = 0
    for surface, _freq in counts.most_common(45000):
        if len(entries) >= max_entries:
            break
        if surface in entries:
            continue
        slp1 = transliterate(surface, Scheme.Devanagari, Scheme.Slp1).strip()
        if not slp1:
            continue

        matched_k1: Optional[str] = None
        pada_list: Optional[List[str]] = None

        if slp1 in mw_map:
            matched_k1 = slp1
        elif chedaka is not None:
            try:
                toks = chedaka.run(slp1)
                if len(toks) > 1:
                    segs = [transliterate(t.text, Scheme.Slp1, Scheme.Devanagari) for t in toks if t.text]
                    if len(segs) > 1:
                        pada_list = segs
                for t in toks:
                    lem = (t.lemma or "").strip("-")
                    if lem and lem in mw_map:
                        matched_k1 = lem
                        break
                    # Also try stripping final visarga/anusvara/m
                    for alt in (lem.rstrip("HM"), t.text.rstrip("HM")):
                        if alt and alt in mw_map:
                            matched_k1 = alt
                            break
                    if matched_k1:
                        break
            except Exception:
                pass
        else:
            for alt in (slp1.rstrip("HM"), re.sub(r"(sya|ena|At|e|aH|am|An|Ani)$", "", slp1)):
                if alt and alt in mw_map:
                    matched_k1 = alt
                    break

        if not matched_k1:
            continue

        _, gloss = mw_map[matched_k1]
        iast = transliterate(surface, Scheme.Devanagari, Scheme.Iast)
        lemma_deva = transliterate(matched_k1, Scheme.Slp1, Scheme.Devanagari)
        item: dict = {
            "iast": iast,
            "gloss": gloss,
            "source": "MW-1899 (CC BY-SA 4.0 Cologne csl-orig)",
            "verification_status": "draft",
        }
        if lemma_deva != surface:
            item["lemma"] = lemma_deva
        if pada_list:
            item["padaccheda"] = pada_list
        entries[surface] = item
        added += 1

    print(f"  matched {added:,} corpus tokens (total {len(entries):,} entries)", file=sys.stderr)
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
    ap.add_argument("--mw-csl-orig", default=None, help="Optional Cologne csl-orig mw.txt path (CC BY-SA 4.0)")
    ap.add_argument("--corpus-dir", default=str(ROOT / "data" / "samhita"), help="Read-only Samhita corpus directory")
    ap.add_argument("--vidyut-data", default=None, help="Optional Vidyut 0.4.0 data dir for padaccheda/lemmatisation")
    ap.add_argument("--max-entries", type=int, default=4500, help="Max compact glossary entries")
    ap.add_argument("--check", action="store_true", help="Validate existing glossary JSON without writing")
    args = ap.parse_args()

    out_path = Path(args.out)
    doc = load_existing_pilot(out_path)

    if args.check:
        validate_glossary(doc)
        print(f"OK  {out_path} ({len(doc['entries'])} draft entries, 0 verified)")
        return 0

    if args.mw_csl_orig:
        mw_path = Path(args.mw_csl_orig)
        if not mw_path.exists():
            print(f"ERROR: MW csl-orig source not found: {mw_path}", file=sys.stderr)
            return 1
        doc["mode"] = "corpus-filtered-mw-1899"
        doc["sources"] = {
            "dictionary": "Monier-Williams Sanskrit-English Dictionary (1899, public domain; Cologne Digital Sanskrit Dictionaries csl-orig v02/mw/mw.txt, CC BY-SA 4.0)",
            "segmenter": "ambuda-org/vidyut 0.4.0 (MIT, build-time padaccheda & lemmatisation)" if args.vidyut_data else "optional build-time vidyut 0.4.0",
        }
        doc["entries"] = build_from_mw_and_corpus(
            mw_path=mw_path,
            corpus_dir=Path(args.corpus_dir),
            vidyut_data=args.vidyut_data,
            max_entries=args.max_entries,
            seed_entries=doc.get("entries") or {},
        )
    elif args.mw_source:
        mw_path = Path(args.mw_source)
        if not mw_path.exists():
            print(f"ERROR: MW source not found: {mw_path}", file=sys.stderr)
            return 1
        doc["entries"].update(parse_mw_tsv(mw_path))

    doc["verification_status"] = "draft"
    doc["verified_count"] = 0
    validate_glossary(doc)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(doc, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"Wrote {out_path} ({len(doc['entries'])} draft entries, 0 verified, {out_path.stat().st_size:,} bytes)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
