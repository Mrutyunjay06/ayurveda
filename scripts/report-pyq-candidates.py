#!/usr/bin/env python3
"""Read-only PYQ-to-verse candidate review engine.

Strictly non-mutating: NEVER modifies data/samhita/, data/qbank/, or
scripts/pyq-verse-link-overrides.json.

For eligible unlinked questions, retrieves the top 5-10 candidate verses with:
  - score, evidence_type (distinguishing direct explicit_ref / quoted_text from
    lexical_similarity), and matched tokens
  - verbatim Devanagari + IAST snippets from data/samhita/
  - competing parallel passages (token Jaccard >= 0.45 among retrieved verses)
  - exam, year, subject, ID, audit_flags, and deny/force override status
  - blank review_decision / review_notes fields ready for accept/reject/defer

Usage:
  python3 scripts/report-pyq-candidates.py --exam aiapget,upsc --top-k 5 \
    --out-json docs/reports/pyq-candidates-priority.json \
    --out-csv docs/reports/pyq-candidates-priority.csv
"""
import argparse
import collections
import csv
import glob
import json
import math
import os
import re
import unicodedata

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BLOCKING_FLAGS = frozenset({
    "key_conflict",
    "repeated_option",
    "image_missing",
    "ocr_artifact",
    "false_positive_ref",
})
NON_CLASSICAL_SUBJECTS = frozenset({"research-methodology", "modern-psm-research"})

SUF = (
    "ebhyah", "anam", "enah", "ayah", "esu", "asya", "aya", "ena",
    "ani", "ini", "am", "ah", "at", "an", "a", "i", "e", "u",
)

STOP_RAW = (
    "according which following charaka caraka sushruta vagbhata ashtanga hridaya sangraha "
    "samhita acharya mentioned mention is are the of in as per and or an to for with by from "
    "what who how many type types disease diseases treatment lakshana symptoms symptom "
    "features feature indication indicated contraindicated dosha vata pitta kapha statement "
    "statements assertion reason correct incorrect true false given below choose answer "
    "options list match select code most appropriate regarding context reference called "
    "known used use uses patient person one two three four five six seven eight nine ten "
    "first second third chapter adhyaya sthana ayurveda classical text grantha shloka verse"
)

GRAN_PATTERNS = (
    (r"carak", "charaka"),
    (r"susrut|susrula", "sushruta"),
    (r"astanga sangraha", "ashtanga-sangraha"),
    (r"astanga|vagbhat", "ashtanga-hridaya"),
    (r"madhav", "madhava-nidana"),
    (r"sarang", "sharangadhara"),
    (r"bhavaprakas|bhava prakas", "bhavaprakasha"),
    (r"cakradat", "chakradatta"),
    (r"\bbhela\b", "bhela"),
    (r"kashyap|kasyap", "kashyapa"),
    (r"harit", "harita"),
    (r"rasa ratna|rasaratna", "rasa-ratna-samuccaya"),
    (r"raj nighantu|raja nighantu", "raja-nighantu"),
)

STHANA_CODE = {
    "sutra": "SU", "sutrasthana": "SU",
    "nidana": "NI", "nidanasthana": "NI",
    "vimana": "VI", "vimanasthana": "VI",
    "sharira": "SA", "sharirasthana": "SA", "sarira": "SA",
    "indriya": "IN", "indriyasthana": "IN",
    "chikitsa": "CI", "cikitsa": "CI", "chikitsasthana": "CI",
    "kalpa": "KA", "kalpasthana": "KA",
    "kalpasiddhi": "KS", "kalpasiddhisthana": "KS",
    "siddhi": "SI", "siddhisthana": "SI",
    "khila": "KH", "khilasthana": "KH",
    "uttara": "UT", "uttaratantra": "UT",
}

GRAN_CODE = {
    "charaka": "CS", "sushruta": "SS", "ashtanga-hridaya": "AH",
    "ashtanga-sangraha": "AS", "madhava-nidana": "MN", "sharangadhara": "SH",
    "bhela": "BH", "kashyapa": "KS", "harita": "HA", "bhavaprakasha": "BP",
    "chakradatta": "CD", "siddhayoga": "SY", "rasa-ratna-samuccaya": "RR",
    "rasarnava": "RA", "rasaratnakara": "RK", "rasa-hridaya-tantra": "RH",
    "kalyanakaraka": "KK", "ayurvedasutram": "AY", "raja-nighantu": "RN",
    "dhanvantari-nighantu": "DN", "madanapala-nighantu": "MP",
    "ashtanga-nighantu": "AN",
}

GRAN_CODE_ALT = "|".join(GRAN_CODE.values())
# Anchored positional regex: segment 0 = grantha_code (KS = Kashyapa),
# segment 1 = sthana_code (AH.KS = Ashtanga Hridaya Kalpasiddhisthana).
INLINE_SHLOKA_REF_RE = re.compile(
    rf"(?<![A-Za-z0-9.])({GRAN_CODE_ALT})\.([A-Z]{{2,3}})\.(\d+)\.([A-Za-z0-9-]+)(?![A-Za-z0-9.-])"
)
NAMED_CH_RE = re.compile(
    r"\b(sutrasthana|sutra|nidanasthana|nidana|vimanasthana|vimana|"
    r"sharirasthana|sharira|sarira|indriyasthana|indriya|"
    r"chikitsasthana|chikitsa|cikitsa|kalpasiddhisthana|kalpasiddhi|"
    r"kalpasthana|kalpa|siddhisthana|siddhi|khilasthana|khila|"
    r"uttaratantra|uttara)\s*(?:sthana)?\s*(\d+)\s*[./]\s*(\d+)"
)
NAMED_CH_ONLY_RE = re.compile(
    r"(sutra|nidana|vimana|sarira|sharira|indriya|cikitsa|kalpasiddhi|kalpa|siddhi|khila|uttara)"
    r"(?:sthana)?\s*(\d+)"
)


def norm(text):
    s = unicodedata.normalize("NFKD", text or "")
    s = "".join(c for c in s if not unicodedata.combining(c)).lower()
    s = re.sub(r"[^a-z0-9 ]", " ", s)
    return [
        t.replace("aa", "a")
        .replace("ee", "i")
        .replace("oo", "u")
        .replace("sh", "s")
        .replace("ch", "c")
        .replace("ph", "f")
        .replace("w", "v")
        .replace("ksh", "ks")
        .replace("jn", "gy")
        for t in s.split()
    ]


def stem(tok):
    for suf in SUF:
        if tok.endswith(suf) and len(tok) - len(suf) >= 4:
            return tok[: -len(suf)]
    return tok


def dev_norm(text):
    return re.sub(r"[^\u0900-\u097f]", "", text or "")


def clip(text, limit=180):
    s = re.sub(r"\s+", " ", (text or "").strip())
    return s if len(s) <= limit else s[: limit - 1] + "…"


STOP = frozenset(stem(t) for t in norm(STOP_RAW))


def named_granthas(prompt):
    txt = " ".join(norm(prompt))
    hits = set()
    # Match ashtanga-sangraha cleanly without falsely adding ashtanga-hridaya
    has_as = bool(re.search(r"astanga sangraha", txt))
    for pat, grantha in GRAN_PATTERNS:
        if grantha == "ashtanga-hridaya" and has_as and not re.search(r"astanga hriday|vagbhat", txt):
            continue
        if re.search(pat, txt):
            hits.add(grantha)
    return hits, txt


def build_corpus_index():
    verses = []
    by_id = {}
    for fpath in sorted(glob.glob(os.path.join(ROOT, "data/samhita/**/*.json"), recursive=True)):
        d = json.load(open(fpath, encoding="utf-8"))
        g = d["grantha"]
        gc = d.get("grantha_code") or GRAN_CODE[g]
        st = d["sthana"]
        sc = d.get("sthana_code") or ""
        ad = d["adhyaya"]
        for sh in d.get("shlokas", []):
            raw_iast = sh.get("transliteration", "")
            raw_dev = sh.get("sanskrit_devanagari", "")
            toks = [stem(t) for t in norm(raw_iast) if len(t) >= 3]
            v = {
                "id": sh["id"],
                "grantha": g,
                "grantha_code": gc,
                "sthana": st,
                "sthana_code": sc,
                "adhyaya": ad,
                "chapter_ref": f"{gc}.{sc}.{ad}",
                "toks": toks,
                "tok_set": frozenset(toks),
                "raw_iast": raw_iast,
                "raw_dev": raw_dev,
                "dev_norm": dev_norm(raw_dev),
            }
            verses.append(v)
            by_id[v["id"]] = v

    df = collections.Counter()
    inv = collections.defaultdict(list)
    for idx, v in enumerate(verses):
        for t in set(v["toks"]):
            if len(t) >= 4:
                df[t] += 1
                inv[t].append(idx)

    total_v = len(verses)
    idf = {t: math.log(total_v / (1 + c)) for t, c in df.items()}
    tri = collections.defaultdict(list)
    for t, c in df.items():
        if len(t) >= 5 and c <= 700:
            for j in range(len(t) - 2):
                tri[t[j : j + 3]].append(t)

    expand_cache = {}

    def expand(tok):
        if tok in expand_cache:
            return expand_cache[tok]
        if len(tok) < 5:
            out = [tok] if tok in inv else []
        else:
            cand = set()
            for j in range(len(tok) - 2):
                cand.update(tri.get(tok[j : j + 3], ()))
            out = [
                vt for vt in cand
                if vt == tok or (len(tok) >= 6 and tok in vt) or (len(vt) >= 6 and vt in tok)
            ]
        expand_cache[tok] = out
        return out

    return verses, by_id, df, idf, inv, expand


def find_direct_evidence(q, verses, by_id, df, inv):
    """Returns dict[verse_id -> (evidence_type, basis)] for direct verse matches."""
    prompt = q.get("prompt", "")
    allow, txt = named_granthas(prompt)
    direct = {}

    # 1) Explicit canonical ID or "Grantha Sthana C.V" citation
    for m in INLINE_SHLOKA_REF_RE.finditer(prompt):
        ref = m.group(0)
        if ref in by_id:
            direct[ref] = ("direct_explicit_ref", f"explicit canonical ref '{ref}' in prompt")
    for g in allow:
        code = GRAN_CODE.get(g)
        if not code:
            continue
        for m in NAMED_CH_RE.finditer(txt):
            ref = f"{code}.{STHANA_CODE[m.group(1)]}.{m.group(2)}.{m.group(3)}"
            if ref in by_id and ref not in direct:
                direct[ref] = ("direct_explicit_ref", f"named citation '{m.group(0)}' -> {ref}")

    # 2) Devanagari quoted/embedded snippet (>=14 Devanagari codepoints)
    for seg in re.findall(r"[\u0900-\u097f][\u0900-\u097f\s।॥,.-]{10,}", prompt):
        dn = dev_norm(seg)
        if len(dn) < 14:
            continue
        hits = [v for v in verses if (not allow or v["grantha"] in allow) and dn[:40] in v["dev_norm"]]
        for v in hits[:5]:
            direct.setdefault(
                v["id"],
                ("direct_quoted_devanagari", f"verbatim Devanagari match ({len(hits)} corpus hit(s))"),
            )

    # 3) Roman quoted phrase (contiguous stemmed run >= 3)
    for seg in re.findall(r'[“"‘\']([^“”"‘’\']{14,220})[”"’\']', prompt):
        toks = [stem(t) for t in norm(seg) if len(t) >= 3]
        if len(toks) < 3:
            continue
        rare = min(toks, key=lambda t: df.get(t, 9999))
        if df.get(rare, 9999) > 400:
            continue
        hits = []
        for idx in inv.get(rare, ()):
            v = verses[idx]
            if allow and v["grantha"] not in allow:
                continue
            vt = v["toks"]
            for j in range(len(vt) - 2):
                run = 0
                while j + run < len(vt) and run < len(toks) and vt[j + run] == toks[run]:
                    run += 1
                if run >= 3:
                    hits.append((run, v["id"]))
                    break
        hits.sort(reverse=True)
        for run, vid in hits[:5]:
            direct.setdefault(
                vid,
                ("direct_quoted_roman", f"quoted Sanskrit phrase ({run} contiguous words, {len(hits)} hit(s))"),
            )

    # 4) Unquoted distinctive 3-word phrase (only if <= 3 corpus matches)
    toks = [stem(t) for t in norm(prompt) if len(t) >= 3]
    for j in range(len(toks) - 2):
        gram = toks[j : j + 3]
        if any(t in STOP or df.get(t, 9999) > 400 for t in gram):
            continue
        rare = min(gram, key=lambda t: df.get(t, 9999))
        hits = []
        for idx in inv.get(rare, ()):
            v = verses[idx]
            if allow and v["grantha"] not in allow:
                continue
            vt = v["toks"]
            if any(vt[k : k + 3] == gram for k in range(len(vt) - 2)):
                hits.append(v["id"])
        if 1 <= len(hits) <= 3:
            for vid in hits:
                direct.setdefault(
                    vid,
                    ("direct_unquoted_phrase", f"unquoted 3-word phrase ({len(hits)} corpus hit(s))"),
                )
            break

    return direct, allow, txt


def retrieve_candidates(q, verses, by_id, df, idf, inv, expand, top_k=5, use_key=True):
    direct, allow, txt = find_direct_evidence(q, verses, by_id, df, inv)
    chapter = None
    m = NAMED_CH_ONLY_RE.search(txt)
    if m and allow:
        chapter = {(g, STHANA_CODE.get(m.group(1)), int(m.group(2))) for g in allow}

    sources = [(q.get("prompt", ""), 1.0, "prompt")]
    opts = q.get("options") or []
    ci = q.get("correct_index")
    if use_key and isinstance(ci, int) and 0 <= ci < len(opts):
        sources.append((opts[ci], 0.7, "key"))

    scores = collections.Counter()
    matched_tokens = collections.defaultdict(set)
    matched_sources = collections.defaultdict(set)

    for text, weight, label in sources:
        for tok in set(stem(x) for x in norm(text) if len(x) >= 4):
            if tok in STOP:
                continue
            best_for_tok = {}
            for vt in expand(tok):
                if df.get(vt, 9999) > 700:
                    continue
                for idx in inv.get(vt, ()):
                    v = verses[idx]
                    if allow and v["grantha"] not in allow:
                        continue
                    if chapter and (v["grantha"], v["sthana_code"], v["adhyaya"]) not in chapter:
                        continue
                    sc = idf[vt] * weight * (1.0 if vt == tok else 0.85)
                    if sc > best_for_tok.get(idx, 0.0):
                        best_for_tok[idx] = sc
            for idx, sc in best_for_tok.items():
                scores[idx] += sc
                matched_tokens[idx].add(tok)
                matched_sources[idx].add(label)

    ordered = []
    seen_ids = set()

    # Always rank direct verse evidence first so humans never miss explicit/quoted hits
    for vid, (etype, basis) in direct.items():
        v = by_id[vid]
        seen_ids.add(vid)
        idx_score = 0.0
        for idx, sc in scores.most_common(40):
            if verses[idx]["id"] == vid:
                idx_score = sc
                break
        ordered.append({
            "ref": vid,
            "grantha": v["grantha"],
            "sthana": v["sthana"],
            "adhyaya": v["adhyaya"],
            "chapter_ref": v["chapter_ref"],
            "score": round(idx_score, 2),
            "evidence_type": etype,
            "evidence_basis": basis,
            "score_source": "direct",
            "matched_tokens": [],
            "devanagari_snippet": clip(v["raw_dev"]),
            "iast_snippet": clip(v["raw_iast"]),
            "tok_set": v["tok_set"],
        })

    for idx, sc in scores.most_common(max(top_k * 3, 20)):
        if len(ordered) >= top_k:
            break
        v = verses[idx]
        if v["id"] in seen_ids:
            continue
        seen_ids.add(v["id"])
        srcs = matched_sources[idx]
        src_label = "prompt+key" if {"prompt", "key"}.issubset(srcs) else ("key_only" if srcs == {"key"} else "prompt_only")
        ordered.append({
            "ref": v["id"],
            "grantha": v["grantha"],
            "sthana": v["sthana"],
            "adhyaya": v["adhyaya"],
            "chapter_ref": v["chapter_ref"],
            "score": round(sc, 2),
            "evidence_type": "lexical_similarity",
            "evidence_basis": f"IDF-weighted token overlap ({len(matched_tokens[idx])} token(s))",
            "score_source": src_label,
            "matched_tokens": sorted(matched_tokens[idx])[:10],
            "devanagari_snippet": clip(v["raw_dev"]),
            "iast_snippet": clip(v["raw_iast"]),
            "tok_set": v["tok_set"],
        })

    ordered = ordered[:top_k]
    # Annotate competing parallel passages (Jaccard >= 0.45 among returned candidates)
    for i, c in enumerate(ordered):
        parallels = []
        ts_a = c["tok_set"]
        for j, other in enumerate(ordered):
            if i == j:
                continue
            ts_b = other["tok_set"]
            union = len(ts_a | ts_b)
            jac = (len(ts_a & ts_b) / union) if union else 0.0
            if jac >= 0.45:
                parallels.append({"ref": other["ref"], "jaccard": round(jac, 2)})
        c["competing_parallels"] = parallels
    for c in ordered:
        c.pop("tok_set", None)
    return ordered, sorted(allow)


def main():
    ap = argparse.ArgumentParser(description="Read-only PYQ candidate review queue generator")
    ap.add_argument("--exam", default="aiapget,upsc", help="Comma-separated exam slugs or 'all'")
    ap.add_argument("--top-k", type=int, default=5, help="Top candidates per question (5-10 recommended)")
    ap.add_argument("--limit", type=int, default=0, help="Optional cap on processed questions (0 = no cap)")
    ap.add_argument("--include-excluded", action="store_true", help="Include disputed/retired/blocked items")
    ap.add_argument("--exclude-research", action="store_true", help="Exclude research-methodology/modern-psm-research")
    ap.add_argument("--ignore-correct-option", action="store_true", help="Score from prompt only (no correct_index text)")
    ap.add_argument("--out-json", default="", help="Write JSON review queue to path")
    ap.add_argument("--out-csv", default="", help="Write flat CSV review queue to path")
    args = ap.parse_args()

    wanted_exams = None if args.exam.strip().lower() == "all" else {
        e.strip().lower() for e in args.exam.split(",") if e.strip()
    }

    ov_path = os.path.join(ROOT, "scripts/pyq-verse-link-overrides.json")
    overrides = json.load(open(ov_path, encoding="utf-8")) if os.path.exists(ov_path) else {}
    deny_ids = set(overrides.get("deny", []))
    force_ids = set(overrides.get("force", {}).keys())

    verses, by_id, df, idf, inv, expand = build_corpus_index()
    manifest = json.load(open(os.path.join(ROOT, "data/qbank/manifest.json"), encoding="utf-8"))

    items = []
    skipped_counts = collections.Counter()
    evidence_counts = collections.Counter()

    for sh in manifest["shards"]:
        exam = sh["exam"]
        if wanted_exams is not None and exam not in wanted_exams:
            continue
        shard_path = f"data/{sh['path']}"
        data = json.load(open(os.path.join(ROOT, shard_path), encoding="utf-8"))
        for q in data.get("questions", []):
            if q.get("shloka_refs"):
                skipped_counts["already_linked"] += 1
                continue
            status = q.get("status", "missing")
            flags = set(q.get("audit_flags") or [])
            if not args.include_excluded:
                if status in ("retired", "disputed"):
                    skipped_counts[f"status:{status}"] += 1
                    continue
                hit_block = flags & BLOCKING_FLAGS
                if hit_block:
                    skipped_counts["blocking_audit_flag"] += 1
                    continue
            if args.exclude_research and q.get("subject") in NON_CLASSICAL_SUBJECTS:
                skipped_counts["non_classical_subject"] += 1
                continue

            cands, grantha_hint = retrieve_candidates(
                q, verses, by_id, df, idf, inv, expand,
                top_k=args.top_k,
                use_key=not args.ignore_correct_option,
            )
            if cands:
                evidence_counts[cands[0]["evidence_type"]] += 1
            else:
                evidence_counts["no_candidate"] += 1

            ci = q.get("correct_index")
            opts = q.get("options") or []
            correct_opt = opts[ci] if isinstance(ci, int) and 0 <= ci < len(opts) else None

            items.append({
                "question_id": q["id"],
                "exam": exam,
                "year": q.get("year"),
                "subject": q.get("subject"),
                "status": status,
                "verification_status": q.get("verification_status"),
                "audit_flags": sorted(flags),
                "shard_path": shard_path,
                "grantha_hint": grantha_hint,
                "in_deny_list": q["id"] in deny_ids,
                "in_force_list": q["id"] in force_ids,
                "prompt": q.get("prompt", ""),
                "correct_index": ci,
                "correct_option": correct_opt,
                "candidates": cands,
                "review_decision": "",
                "review_notes": "",
            })
            if args.limit and len(items) >= args.limit:
                break
        if args.limit and len(items) >= args.limit:
            break

    summary = {
        "mode": "read_only_review_queue",
        "exams_filter": sorted(wanted_exams) if wanted_exams is not None else ["all"],
        "top_k": args.top_k,
        "score_mode": "prompt_only" if args.ignore_correct_option else "prompt+key",
        "questions_queued": len(items),
        "skipped": dict(sorted(skipped_counts.items())),
        "top1_evidence_breakdown": dict(sorted(evidence_counts.items())),
        "with_direct_top1": sum(
            1 for it in items if it["candidates"] and it["candidates"][0]["evidence_type"].startswith("direct_")
        ),
        "with_ks_candidate": sum(
            1 for it in items if any(c["ref"].startswith("KS.") for c in it["candidates"])
        ),
        "with_ah_ks_candidate": sum(
            1 for it in items if any(c["ref"].startswith("AH.KS.") for c in it["candidates"])
        ),
        "in_deny_list_count": sum(1 for it in items if it["in_deny_list"]),
    }

    payload = {"summary": summary, "items": items}
    if args.out_json:
        os.makedirs(os.path.dirname(os.path.abspath(args.out_json)), exist_ok=True)
        with open(args.out_json, "w", encoding="utf-8") as fh:
            json.dump(payload, fh, ensure_ascii=False, indent=2)
            fh.write("\n")

    if args.out_csv:
        os.makedirs(os.path.dirname(os.path.abspath(args.out_csv)), exist_ok=True)
        fieldnames = [
            "question_id", "exam", "year", "subject", "status", "audit_flags",
            "in_deny_list", "rank", "candidate_ref", "chapter_ref", "score",
            "evidence_type", "score_source", "matched_tokens",
            "competing_parallels", "prompt", "correct_option",
            "devanagari_snippet", "iast_snippet", "review_decision", "review_notes",
        ]
        with open(args.out_csv, "w", encoding="utf-8", newline="") as fh:
            writer = csv.DictWriter(fh, fieldnames=fieldnames)
            writer.writeheader()
            for it in items:
                for rank, c in enumerate(it["candidates"], start=1):
                    writer.writerow({
                        "question_id": it["question_id"],
                        "exam": it["exam"],
                        "year": "" if it["year"] is None else it["year"],
                        "subject": it["subject"],
                        "status": it["status"],
                        "audit_flags": ",".join(it["audit_flags"]),
                        "in_deny_list": it["in_deny_list"],
                        "rank": rank,
                        "candidate_ref": c["ref"],
                        "chapter_ref": c["chapter_ref"],
                        "score": c["score"],
                        "evidence_type": c["evidence_type"],
                        "score_source": c["score_source"],
                        "matched_tokens": ",".join(c["matched_tokens"]),
                        "competing_parallels": ";".join(
                            f"{p['ref']}({p['jaccard']})" for p in c["competing_parallels"]
                        ),
                        "prompt": clip(it["prompt"], 220),
                        "correct_option": clip(it["correct_option"] or "", 100),
                        "devanagari_snippet": c["devanagari_snippet"],
                        "iast_snippet": c["iast_snippet"],
                        "review_decision": "",
                        "review_notes": "",
                    })

    print(json.dumps(summary, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
