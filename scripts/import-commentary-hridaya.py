#!/usr/bin/env python3
"""Convert eTexts Aṣṭāṅgahṛdaya-full TEI commentary to draft commentary JSON.

Scope (batches 101 + 102): all 120 adhyāyas, Aruṇadatta
(Sarvāṅgasundarā) + Hemādri (Āyurvedarasāyana, partial: Sūtra and
Kalpa-Siddhi complete, Nidāna 1-6, Cikitsā 1-7, absent Śārīra/Uttara).
AH.SU.1 pilot files from batch 101 are NOT rewritten (kept byte-identical);
this converter skips that chapter and asserts the pilot files exist.

Source: Sushruta Project eTexts astangahrdaya-full.xml, TEI header licence
verbatim "CC0 1.0 Universal (public domain dedication) -- see LICENSE in
the repository." (asserted below); derived from e-Vāgbhaṭa (vedotpatti.in
IAIM/FRLHT, NIIMH e-Samhita software), print source Kunte et al. 1939.
Download:
https://sushrutaproject.github.io/eTexts/eHrdaya/assets/tei/astangahrdaya-full.xml

Source defect found at scale-up: the SA.4 and SA.5 adhyāya divs append
Aṣṭāṅgasaṅgraha chapters (SA.4 garbhavyāpad; SA.5 aṅgavibhāga + SA.6
sirāvibhāga) with Indu's commentary, mislabelled subtype
"sarvangasundara". Those 199 chunks are excluded here (truncation at the
Aṣṭāṅgahṛdaya colophon mula block + its following commentary), never
landed as Aruṇadatta on the Hṛdaya. They are a future Indu/Saṅgraha batch.

Alignment model (deterministic, documented, never forced):
- TEI interleaves ab[@type='mula'] blocks with ab[@type='commentary']
  blocks. A commentary block comments on the mula block immediately
  before it; its verse_refs are the corpus verses of that mula block.
- A mula block is split into units: each seg[@type='unit'] is a unit;
  a seg-less block is split at verse markers |N| / ||N|| / |N 1/2|.
- Units are aligned to the chapter's corpus records (SARIT-based IDs,
  including extra/half verses like 29plus1, 48u, 100-1plus1ab) by
  sequence-constrained dynamic programming maximising
  text containment (IAST 4-gram overlap vs corpus transliteration)
  + a numbering bonus when the TEI seg/marker number equals the corpus
  verse number. Text wins over number where they disagree, which is how
  numbering drift is handled explicitly, e.g. KS.6 seg numbers run +1
  (seg 2 = verse 1), CI.7 segs 14/15 after 93 are verses 94/95, extra
  verses restart seg numbering at 1 and are text-matched to corpus
  extra-verse records, gadya (athāta…) and colophon segs match no
  corpus verse and stay unmapped.
- Redacted mula (dash runs replacing already-commented text) lowers the
  text score; the numbering bonus then carries the match, and the note
  on the record says so when the text score is low.
- A unit left unmatched by the one-to-one DP (first/second half of a
  verse split across blocks, duplicated mula block) is assigned to a
  neighbouring corpus record only if its combined score clears the same
  threshold; otherwise it contributes no ref.
- A unit whose text strongly contains a second consecutive corpus verse
  (two verses in one seg) adds that ref too.
- alignment_confidence: exact (1 ref), range (>1 refs), unmapped (0).
  Unmapped = preface, gadya, colophon or intro prose with no corpus
  verse; never forced onto a neighbouring verse.
- Siglum label (Sa. / Ā. rā.) stripped from text. Source glyph defects
  (non-IAST Latin letters f/q/w/x/z or stray capitals, e.g. vyavāYī,
  kafāt for kaphāt) retained verbatim and flagged in notes.
- Devanagari by deterministic IAST transliteration (Charaka converter).
- Everything draft, 0 verified. Commentary is a separate layer: never
  counted in mula totals, excluded from default search.

Usage:
  python3 scripts/import-commentary-hridaya.py \
      [--input staging/raw/etexts/astangahrdaya-full.xml]
"""
import argparse, collections, hashlib, importlib.util, json, re, unicodedata
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NS = "{http://www.tei-c.org/ns/1.0}"
spec = importlib.util.spec_from_file_location("charaka", ROOT / "scripts/reimport-charaka-sarit.py")
_mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(_mod)
iast_to_devanagari = _mod.iast_to_devanagari

LICENCE_VERBATIM = "CC0 1.0 Universal (public domain dedication) -- see LICENSE in the repository."
SOURCE = (
    "Sushruta Project eTexts astangahrdaya-full.xml (TEI header licence verbatim: "
    "\"CC0 1.0 Universal (public domain dedication) -- see LICENSE in the repository.\"; "
    "https://sushrutaproject.github.io/eTexts/eHrdaya/assets/tei/astangahrdaya-full.xml, "
    "retrieved 2026-12-27), TEI edition derived from e-Vagbhata (vedotpatti.in IAIM/FRLHT, "
    "NIIMH e-Samhita software), print source Kunte et al. 1939; commentary IAST transcribed, "
    "Devanagari by deterministic IAST transliteration; verse alignment by preceding mula "
    "block, TEI seg/marker numbers + IAST text match against corpus verse IDs under "
    "sequence constraint, numbering drift flagged in notes, never forced (see converter "
    "docstring); appended Sangraha/Indu material in the SA.4/SA.5 TEI divs excluded; "
    "draft pending print verification. Cross-checked counts only against SARIT "
    "arunadatta-sarvangasundara.xml (CC BY-SA 3.0); no SARIT text copied."
)
COMMENTATORS = {
    "sarvangasundara": ("arunadatta", "Aruṇadatta", "Sarvāṅgasundarā", "ARU"),
    "ayurvedarasayana": ("hemadri", "Hemādri", "Āyurvedarasāyana", "HEM"),
}
# TEI sthana n -> (corpus sthana slug, code, chapter count)
STHANAS = {
    1: ("sutrasthana", "SU", 30),
    2: ("sharirasthana", "SA", 6),
    3: ("nidanasthana", "NI", 16),
    4: ("chikitsasthana", "CI", 22),
    5: ("kalpasiddhisthana", "KS", 6),
    6: ("uttarasthana", "UT", 40),
}
MATCH_THRESHOLD = 0.45   # combined text+number score to accept a unit->verse match
STRONG_TEXT = 0.75       # text containment to add a second verse inside one unit
NUMBER_BONUS = 0.55      # TEI seg/marker number == corpus main verse number
LEADING_BONUS = 0.30     # TEI number == leading number of an extra-verse ID (48 -> 48ab)
GLYPH_DEFECT_RE = re.compile(r"[fqwxzFQWXZ]|[A-Z]")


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


def norm_grams(s, n=4):
    s = clean(s).lower().replace("ṁ", "ṃ")
    s = re.sub(r"[^a-zāīūṛṝḷḹēōṃḥṅñṭḍṇśṣ]", "", s)
    if len(s) < n:
        return {s} if s else set()
    return {s[i:i + n] for i in range(len(s) - n + 1)}


MARKER_RE = re.compile(r"(\|\|?\s*\d+(?:\s*1/2|\.5)?\s*\|\|?)")


def mula_units(abs_):
    """Units of a chapter: dicts with block index, TEI number, text, kind."""
    units = []
    for bi, ab in enumerate(abs_):
        if ab.get("type") != "mula":
            continue
        segs = ab.findall(f".//{NS}seg[@type='unit']")
        if segs:
            for s in segs:
                units.append({"block": bi, "num": int(s.get("n")),
                              "text": clean("".join(s.itertext())), "kind": "seg"})
        else:
            text = clean("".join(ab.itertext()))
            buf = ""
            for part in MARKER_RE.split(text):
                buf += part
                if MARKER_RE.fullmatch(part or ""):
                    m = re.search(r"\d+", part)
                    units.append({"block": bi, "num": int(m.group(0)) if m else None,
                                  "text": buf, "kind": "marker",
                                  "half": ("1/2" in part or ".5" in part)})
                    buf = ""
            if buf.strip():
                units.append({"block": bi, "num": None, "text": buf, "kind": "plain"})
    return units


def align(units, shlokas):
    """Sequence DP unit->corpus alignment. Returns {unit_idx: [(corpus_idx, text_score, combined)]}."""
    ug = [norm_grams(u["text"]) for u in units]
    cg = [norm_grams(s["transliteration"]) for s in shlokas]
    suffix = [s["id"].rsplit(".", 1)[1] for s in shlokas]
    post = collections.defaultdict(list)
    for j, g in enumerate(cg):
        for x in g:
            post[x].append(j)
    text_score, combined = {}, {}
    for i, g in enumerate(ug):
        cnt = collections.Counter()
        for x in g:
            for j in post.get(x, ()):
                cnt[j] += 1
        # number-bonus candidates may have near-zero text overlap (redaction)
        num = units[i]["num"]
        cand = set(cnt)
        if num is not None:
            cand |= {j for j, suf in enumerate(suffix)
                     if suf == str(num) or re.match(rf"{num}(?:u|ab|plus|-|and)", suf)}
        # Gadya/colophon units must prove verse content by text alone:
        # their TEI number (often 2 for gadya, chapter number for colophon)
        # is not a verse number and must never carry a match by bonus.
        t = units[i]["text"]
        guarded = ("gadyasūtra" in t or "vyākhyāsyāmaḥ" in t
                   or "saṃhitāyāṃ" in t)
        for j in cand:
            denom = min(len(g), len(cg[j])) or 1
            ts = cnt.get(j, 0) / denom
            if guarded and ts < 0.50:
                text_score[(i, j)] = ts
                continue
            bonus = 0.0
            if num is not None and suffix[j] == str(num):
                bonus = NUMBER_BONUS
            elif num is not None and re.match(rf"{num}(?:u|ab|plus|-|and)", suffix[j]):
                bonus = LEADING_BONUS
            text_score[(i, j)] = ts
            if ts + bonus >= MATCH_THRESHOLD:
                combined[(i, j)] = ts + bonus
    U, C = len(units), len(shlokas)
    dp = [[0.0] * (C + 1) for _ in range(U + 1)]
    choice = [[None] * (C + 1) for _ in range(U + 1)]
    for i in range(U - 1, -1, -1):
        for j in range(C - 1, -1, -1):
            best, ch = dp[i + 1][j], "skipU"
            if dp[i][j + 1] > best:
                best, ch = dp[i][j + 1], "skipC"
            if (i, j) in combined and combined[(i, j)] + dp[i + 1][j + 1] >= best:
                best, ch = combined[(i, j)] + dp[i + 1][j + 1], "match"
            dp[i][j], choice[i][j] = best, ch
    matches, i, j = {}, 0, 0
    while i < U and j < C:
        ch = choice[i][j]
        if ch == "match":
            matches[i] = [(j, text_score[(i, j)], combined[(i, j)])]
            i += 1; j += 1
        elif ch == "skipU":
            i += 1
        else:
            j += 1
    # Post-pass: unmatched units (verse halves split across blocks, duplicated
    # mula) may still belong to a neighbouring corpus record; and a matched
    # unit may contain a second consecutive verse. Same thresholds, no forcing.
    matched_js = sorted(j for v in matches.values() for j, _, _ in v)
    for i in range(U):
        if i in matches:
            j0 = matches[i][0][0]
            for j in (j0 - 1, j0 + 1):
                if 0 <= j < C and text_score.get((i, j), 0) >= STRONG_TEXT \
                        and j not in matched_js:
                    matches[i].append((j, text_score[(i, j)], combined.get((i, j), text_score[(i, j)])))
                    matched_js.append(j)
            matches[i].sort()
            continue
        prev_j = max([j for j in matched_js if True], default=None)
        # sequence window: between previous and next matched unit's corpus idx
        lo = max([matches[k][0][0] for k in matches if k < i], default=-1)
        hi = min([matches[k][0][0] for k in matches if k > i], default=C)
        best = None
        for j in range(max(0, lo), min(C, hi + 1)):
            sc = combined.get((i, j))
            if sc is not None and (best is None or sc > best[2]):
                best = (j, text_score[(i, j)], sc)
        if best:
            matches[i] = [best]
    return matches


def chapter_abs(root, sthana_n, chapter_n):
    """ab list for a chapter, truncated after the Hṛdaya colophon block +
    its following commentary (excludes appended Saṅgraha/Indu material)."""
    st = root.find(f".//{NS}div[@type='sthana'][@n='{sthana_n}']")
    ch = st.find(f"{NS}div[@type='adhyaya'][@n='{chapter_n}']")
    abs_ = ch.findall(f"{NS}ab")
    for i, ab in enumerate(abs_):
        if ab.get("type") == "mula" and "aṣṭāṅgahṛdayasaṃhitāyāṃ" in clean("".join(ab.itertext())):
            end = i + 1
            while end < len(abs_) and abs_[end].get("type") == "commentary":
                end += 1
            return abs_[:end], abs_[end:]
    return abs_, []


def block_refs_and_notes(abs_, units, matches, shlokas, code, chapter_n):
    """Per mula block index: (verse_refs in corpus order, note)."""
    by_block = collections.defaultdict(list)
    for ui, u in enumerate(units):
        by_block[u["block"]].append(ui)
    out = {}
    for bi, ab in enumerate(abs_):
        if ab.get("type") != "mula":
            continue
        refs, notes = [], []
        for ui in by_block.get(bi, []):
            u = units[ui]
            if ui not in matches:
                if "athāta" in u["text"] or "athāto" in u["text"] or "gadyasūtra" in u["text"]:
                    notes.append("athata gadya prose has no corpus verse record "
                                 "(SARIT mula corpus omits gadya formulae); unmapped, not forced.")
                elif "iti śrī" in u["text"] and "saṃhitāyāṃ" in u["text"]:
                    notes.append("Chapter colophon has no corpus verse record; unmapped, not forced.")
                continue
            for j, ts, _sc in matches[ui]:
                ref = shlokas[j]["id"]
                if ref not in refs:
                    refs.append(ref)
                suffix = ref.rsplit(".", 1)[1]
                if u["num"] is not None and suffix != str(u["num"]):
                    notes.append(f"Numbering drift: TEI {u['kind']} {u['num']} text-matched to "
                                 f"corpus {ref}; TEI number not forced.")
                elif ts < 0.30:
                    notes.append(f"Mula text redacted/abbreviated in TEI (dashes); {ref} "
                                 "assigned by TEI verse number in sequence, draft.")
                if u["kind"] == "marker" and u.get("half"):
                    notes.append(f"Closing half-verse ({u['num']} 1/2) mapped to corpus {ref}.")
                elif u["kind"] == "marker":
                    notes.append(f"Commentary on verse {u['num']} from a seg-less mula block "
                                 f"(ends |{u['num']}|; may be first half, rest in a later chunk).")
        # corpus order
        order = {s["id"]: k for k, s in enumerate(shlokas)}
        refs.sort(key=lambda r: order[r])
        if not refs and not notes:
            notes.append("Preceding mula block (intro prose / unnumbered passage) matches no "
                         "corpus verse; commentary unmapped, not forced.")
        out[bi] = (refs, " ".join(dict.fromkeys(notes)))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--input", default="staging/raw/etexts/astangahrdaya-full.xml")
    args = ap.parse_args()
    root = ET.parse(ROOT / args.input).getroot()
    licence = root.findtext(f".//{NS}licence", default="")
    assert licence == LICENCE_VERBATIM, f"Unexpected licence header: {licence!r}"
    print(f"TEI header licence verbatim: {licence!r}")

    pilot = [ROOT / f"data/commentary/ashtanga-hridaya/{slug}/sutrasthana/chapter-01.json"
             for slug, *_ in COMMENTATORS.values()]
    for p in pilot:
        assert p.exists(), f"Pilot file missing: {p}"
    pilot_hashes = {p.name + p.parent.parent.name: hashlib.sha256(p.read_bytes()).hexdigest()
                    for p in pilot}

    grand = collections.Counter()
    per_commentator = {k: collections.Counter() for k in COMMENTATORS}
    excluded = collections.Counter()
    for sthana_n, (sthana, code, n_chapters) in STHANAS.items():
        for chapter_n in range(1, n_chapters + 1):
            if code == "SU" and chapter_n == 1:
                print("AH.SU.1 pilot kept byte-identical, skipped.")
                continue
            corpus_path = ROOT / f"data/samhita/ashtanga-hridaya/{sthana}/chapter-{chapter_n:02d}.json"
            shlokas = json.loads(corpus_path.read_text(encoding="utf-8"))["shlokas"]
            abs_, tail = chapter_abs(root, sthana_n, chapter_n)
            for ab in tail:
                excluded[(ab.get("type"), ab.get("subtype"))] += 1
            units = mula_units(abs_)
            matches = align(units, shlokas)
            refs_by_block = block_refs_and_notes(abs_, units, matches, shlokas, code, chapter_n)
            covered = {r for refs, _ in refs_by_block.values() for r in refs}
            grand["units"] += len(units)
            grand["units_matched"] += len(matches)
            grand["corpus_verses"] += len(shlokas)
            grand["corpus_covered"] += len(covered)

            records = {k: [] for k in COMMENTATORS}
            current_refs, current_note = [], ("Commentary before any mula block "
                                              "(chapter preface); unmapped, not forced.")
            for bi, ab in enumerate(abs_):
                if ab.get("type") == "mula":
                    current_refs, current_note = refs_by_block[bi]
                    continue
                subtype = ab.get("subtype")
                slug, name, work, ccode = COMMENTATORS[subtype]
                seq = len(records[subtype]) + 1
                iast = block_text(ab)
                assert iast, f"Empty commentary block {code}.{chapter_n} {subtype} #{seq}"
                refs = list(current_refs)
                confidence = "exact" if len(refs) == 1 else "range" if refs else "unmapped"
                notes = current_note
                if GLYPH_DEFECT_RE.search(iast):
                    notes = (notes + " Source glyph defect retained verbatim "
                             "(non-IAST Latin letter in IAST, e.g. vyavāYī / kafāt); "
                             "pending print verification.").strip()
                    per_commentator[subtype]["glyph_defect"] += 1
                records[subtype].append({
                    "id": f"COM.{ccode}.AH.{code}.{chapter_n}.{seq}",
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
                per_commentator[subtype]["records"] += 1
                per_commentator[subtype][confidence] += 1
            for subtype, (slug, name, work, ccode) in COMMENTATORS.items():
                recs = records[subtype]
                if not recs:
                    continue
                per_commentator[subtype]["chapters"] += 1
                per_commentator[subtype]["verses_covered"] += len(
                    {v for r in recs for v in r["verse_refs"]})
                out = {
                    "schema_version": "1.0.0",
                    "layer": "commentary",
                    "grantha": "ashtanga-hridaya",
                    "grantha_code": "AH",
                    "sthana": sthana,
                    "sthana_code": code,
                    "adhyaya": chapter_n,
                    "commentator": name,
                    "commentator_id": slug,
                    "work": work,
                    "source_edition": SOURCE,
                    "licence": "CC0 1.0 Universal (public domain dedication)",
                    "verification_status": "draft",
                    "updated_at": "2026-12-27T00:00:00Z",
                    "records": recs,
                }
                path = ROOT / f"data/commentary/ashtanga-hridaya/{slug}/{sthana}/chapter-{chapter_n:02d}.json"
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
                grand["files"] += 1
            print(f"AH.{code}.{chapter_n}: units {len(units)} matched {len(matches)}, "
                  f"corpus {len(shlokas)} covered {len(covered)}, " +
                  ", ".join(f"{COMMENTATORS[k][0]} {len(v)}" for k, v in records.items() if v))

    for p in pilot:
        assert hashlib.sha256(p.read_bytes()).hexdigest() == \
            pilot_hashes[p.name + p.parent.parent.name], f"Pilot file changed: {p}"
    print("\nPilot AH.SU.1 files unchanged (sha256 verified).")
    print("Excluded appended Sangraha/Indu tail blocks:", dict(excluded))
    print("Units/corpus:", dict(grand))
    for subtype, (slug, name, work, ccode) in COMMENTATORS.items():
        print(slug, dict(per_commentator[subtype]))


if __name__ == "__main__":
    main()
