#!/usr/bin/env python3
"""Convert eTexts Carakasaṃhitā-full TEI commentary to draft commentary JSON.

Scope (batch 103): all 120 adhyāyas, Cakrapāṇidatta (Āyurvedadīpikā).
One record per TEI commentary block (ab[@type='commentary']
[@subtype='ayurvedadipika'][@resp='#cakrapanidatta']): 3,440 blocks,
strictly alternating with 3,440 mula blocks (asserted).

Source: Sushruta Project eTexts carakasamhita-full.xml, TEI header licence
verbatim "CC0 1.0 Universal (public domain dedication) -- see LICENSE in
the repository." (asserted below); TEI edition derived from e-Caraka
(NIIMH e-Samhita, CCRAS), print source Yādavaśarman Trivikrama Ācārya
1941 (same NSP edition the SARIT-based corpus mula follows). Download:
https://sushrutaproject.github.io/eTexts/eCaraka/assets/tei/carakasamhita-full.xml

Editor notes: note[@place='foot'][@type='variant'] (pāṭhāntarāḥ of the
printed edition, 1,514 inside commentary blocks) are editorial, not
Cakrapāṇi; they are EXCLUDED from text_iast/text_devanagari and from
mula alignment text, and counted per record in notes. Never silently
mixed into the ṭīkā.

Alignment model (deterministic, documented, never forced):
- A commentary block comments on the mula block immediately before it;
  its verse_refs are the corpus verses of that mula block.
- Mula units: seg[@type='unit'] elements in document order; a seg-less
  block is split at verse markers |N| / ||N||. Prose sub-sections that
  share one TEI number (e.g. NI.1.12, VI.1.22, VI.1.25 sub-rules) are
  separate units mapping to the one corpus record that merges them.
- A trailing half-verse outside any seg (…|15|, 397 blocks) is the
  lead-in first half of the next verse, completed by the next block's
  seg; it does NOT add a ref to this block's record (the commentary
  seg label, e.g. 8-14, confirms this) and is flagged in notes.
- Units are aligned to the chapter's corpus records by
  sequence-constrained DP maximising IAST 4-gram text containment
  + a numbering bonus when the TEI seg/marker number equals the corpus
  verse number (pāda-aware for CI.1/CI.2, whose corpus IDs are
  CS.CI.1.<pāda>-<verse>). Text wins over number: drift is explicit in
  record notes, never forced (e.g. CI.13 seg "74" between 83 and 85 is
  verse 84 by text; bracketed extra verses restart seg numbering at 1
  and text-match inside the corpus record that merges them, e.g.
  SU.1.66, SU.7.33/35).
- Chapter/pāda colophon units (ity agniveśakṛte tantre…) and catuṣka
  closings must prove verse content by text alone; they match no corpus
  verse. A commentary block that is only the ṭīkā colophon
  (iti śrīcakrapāṇidatta…, 126 blocks: 120 chapter + 6 pāda colophons) is unmapped even when its mula
  block also carries recap verses (tatra ślokāḥ) that have no ṭīkā in
  the source — those verses stay uncovered, honestly.
- The TEI commentary seg label (plain or range, e.g. "8-14") is a
  cross-check only: where it disagrees with the mula-block alignment
  (e.g. CI.4 label 72-84 for mula 82-84, CI.13 label 85-88 for mula
  75-88) the mula text/sequence is followed and the disagreement is
  flagged in notes.
- alignment_confidence: exact (1 ref), range (>1 refs), unmapped (0).
- SU.1.1: Cakrapāṇi's maṅgala verses 1-6 and long introduction sit in
  the first commentary block after mula verse 1; the record maps exact
  to CS.SU.1.1 with the maṅgala/introduction flagged in notes (source
  chunking kept, not split).
- Source glyph defects (non-IAST Latin letters f/q/w/x/z or stray
  capitals) retained verbatim and flagged in notes.
- Devanagari by deterministic IAST transliteration (Charaka converter).
- Everything draft, 0 verified. Commentary is a separate layer: never
  counted in mula totals, excluded from default search.

Usage:
  python3 scripts/import-commentary-charaka.py \
      [--input staging/raw/etexts/carakasamhita-full.xml] \
      [--only SU.1]   # pilot: write/print one chapter only
"""
import argparse, collections, importlib.util, json, re, unicodedata
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NS = "{http://www.tei-c.org/ns/1.0}"
spec = importlib.util.spec_from_file_location("charaka", ROOT / "scripts/reimport-charaka-sarit.py")
_mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(_mod)
iast_to_devanagari = _mod.iast_to_devanagari

LICENCE_VERBATIM = "CC0 1.0 Universal (public domain dedication) -- see LICENSE in the repository."
SOURCE = (
    "Sushruta Project eTexts carakasamhita-full.xml (TEI header licence verbatim: "
    "\"CC0 1.0 Universal (public domain dedication) -- see LICENSE in the repository.\"; "
    "https://sushrutaproject.github.io/eTexts/eCaraka/assets/tei/carakasamhita-full.xml, "
    "retrieved 2026-12-27), TEI edition derived from e-Caraka (NIIMH e-Samhita, CCRAS, "
    "Government of India), print source Yadavasarman Trivikrama Acharya 1941; commentary "
    "IAST transcribed, Devanagari by deterministic IAST transliteration; editor variant "
    "notes (pathantara, note[@place='foot']) excluded from tika text and counted per "
    "record; verse alignment by preceding mula block, TEI seg/marker numbers + IAST text "
    "match against corpus verse IDs under sequence constraint, numbering drift and "
    "commentary seg-label disagreements flagged in notes, never forced (see converter "
    "docstring); draft pending print verification."
)
# TEI sthana n -> (corpus sthana slug, code, chapter count); TEI order is
# SU, NI, VI, SA, IN, CI, KA, SI.
STHANAS = {
    1: ("sutrasthana", "SU", 30),
    2: ("nidanasthana", "NI", 8),
    3: ("vimanasthana", "VI", 8),
    4: ("sharirasthana", "SA", 8),
    5: ("indriyasthana", "IN", 12),
    6: ("chikitsasthana", "CI", 30),
    7: ("kalpasthana", "KA", 12),
    8: ("siddhisthana", "SI", 12),
}
MATCH_THRESHOLD = 0.45
STRONG_TEXT = 0.75
NUMBER_BONUS = 0.55
GLYPH_DEFECT_RE = re.compile(r"[fqwxzFQWXZ]|[A-Z]")
MARKER_RE = re.compile(r"(\|\|?\s*\d+(?:\s*1/2|\.5)?\s*\|\|?)")
COLOPHON_RE = re.compile(r"^ity agniveśakṛte tantre")
# Whole-unit catuṣka closing only (iti bheṣajacatuṣkaḥ||1||); verse-internal
# "iti catuṣkaḥ kaṣāyavargaḥ" (SU.4.8/10/12) must not guard the verse.
CATUSKA_RE = re.compile(r"^(?:iti|samāpto)\s+\S*catuṣkaḥ?\s*(?:\|\|\d+\|\|)?$")


def clean(s):
    return re.sub(r"\s+", " ", unicodedata.normalize("NFC", s or "")).strip()


def devanagari(iast):
    s = iast.replace("''", "'")
    out = iast_to_devanagari(s)
    return clean(out.replace("'", "ऽ"))


def text_no_notes(el):
    """IAST text with editor variant notes excluded; returns (text, n_notes)."""
    parts, n_notes = [], [0]

    def rec(e):
        if e.tag == NS + "note":
            n_notes[0] += 1
            return
        if e.text:
            parts.append(e.text)
        for c in e:
            rec(c)
            if c.tail:
                parts.append(c.tail)

    rec(el)
    return clean(" ".join(parts)), n_notes[0]


def norm_grams(s, n=4):
    s = clean(s).lower().replace("ṁ", "ṃ")
    s = re.sub(r"[^a-zāīūṛṝḷḹēōṃḥṅñṭḍṇśṣ]", "", s)
    if len(s) < n:
        return {s} if s else set()
    return {s[i:i + n] for i in range(len(s) - n + 1)}


def chapter_pairs(root, sthana_n, chapter_n):
    """[(pada_or_None, mula_ab, commentary_ab)] with alternation asserted."""
    st = root.find(f".//{NS}div[@type='sthana'][@n='{sthana_n}']")
    ch = st.find(f"{NS}div[@type='adhyaya'][@n='{chapter_n}']")
    padas = ch.findall(f"{NS}div[@type='pada']")
    if padas:
        abs_ = [(int(p.get("n")), ab) for p in padas for ab in p.findall(f"{NS}ab")]
    else:
        abs_ = [(None, ab) for ab in ch.findall(f"{NS}ab")]
    assert len(abs_) % 2 == 0, f"odd ab count sthana {sthana_n} ch {chapter_n}"
    pairs = []
    for i in range(0, len(abs_), 2):
        (pada, mula), (_, com) = abs_[i], abs_[i + 1]
        assert mula.get("type") == "mula", (sthana_n, chapter_n, i)
        assert com.get("type") == "commentary" and com.get("subtype") == "ayurvedadipika" \
            and com.get("resp") == "#cakrapanidatta", (sthana_n, chapter_n, i, com.attrib)
        pairs.append((pada, mula, com))
    return pairs


def mula_units(pairs):
    """Units of a chapter in order: dicts with pair index, pada, TEI number,
    text, kind. Trailing lead-in half-verses are returned separately."""
    units, leadins = [], {}
    for pi, (pada, mula, _com) in enumerate(pairs):
        segs = mula.findall(f".//{NS}seg[@type='unit']")
        if segs:
            # document-order chunks: seg units + outside text
            chunks = []

            def rec(e):
                if e.tag == NS + "note":
                    return
                if e.tag == NS + "seg" and e.get("type") == "unit":
                    chunks.append(("seg", e.get("n"), text_no_notes(e)[0]))
                    return
                if e.text and clean(e.text):
                    chunks.append(("text", None, clean(e.text)))
                for c in e:
                    rec(c)
                    if c.tail and clean(c.tail):
                        chunks.append(("text", None, clean(c.tail)))

            rec(mula)
            last_seg = max(j for j, c in enumerate(chunks) if c[0] == "seg")
            trail = clean(" ".join(c[2] for c in chunks[last_seg + 1:] if c[0] == "text"))
            m = re.search(r"\|\s*(\d+)\s*\|$", trail)
            if m and len(trail) > 10:
                leadins[pi] = int(m.group(1))
                trail = ""
            for kind, n, text in chunks[:last_seg + 1]:
                if kind == "seg":
                    units.append({"pair": pi, "pada": pada, "num": int(n),
                                  "text": text, "kind": "seg"})
                elif units and units[-1]["pair"] == pi:
                    units[-1]["text"] = clean(units[-1]["text"] + " " + text)
            if trail and units and units[-1]["pair"] == pi:
                units[-1]["text"] = clean(units[-1]["text"] + " " + trail)
        else:
            text, _ = text_no_notes(mula)
            buf = ""
            for part in MARKER_RE.split(text):
                buf += part
                if MARKER_RE.fullmatch(part or ""):
                    m = re.search(r"\d+", part)
                    units.append({"pair": pi, "pada": pada,
                                  "num": int(m.group(0)) if m else None,
                                  "text": buf, "kind": "marker",
                                  "half": ("1/2" in part or ".5" in part)})
                    buf = ""
            if buf.strip():
                if units and units[-1]["pair"] == pi:
                    units[-1]["text"] = clean(units[-1]["text"] + " " + buf)
                else:
                    units.append({"pair": pi, "pada": pada, "num": None,
                                  "text": buf, "kind": "plain"})
    return units, leadins


def expected_suffix(unit):
    if unit["num"] is None:
        return None
    return f"{unit['pada']}-{unit['num']}" if unit["pada"] else str(unit["num"])


def align(units, shlokas):
    """Sequence DP unit->corpus alignment (adapted from Hridaya converter)."""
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
        exp = expected_suffix(units[i])
        cand = set(cnt)
        if exp is not None:
            cand |= {j for j, suf in enumerate(suffix) if suf == exp}
        t = units[i]["text"]
        guarded = bool(COLOPHON_RE.search(t) or CATUSKA_RE.search(t))
        for j in cand:
            denom = min(len(g), len(cg[j])) or 1
            ts = cnt.get(j, 0) / denom
            text_score[(i, j)] = ts
            if guarded:
                # Colophon/catuska units have no corpus verse record; never
                # match them (a colophon can share enough grams with the
                # final verse to clear a text threshold, e.g. VI.8).
                continue
            bonus = NUMBER_BONUS if exp is not None and suffix[j] == exp else 0.0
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
    matched_js = sorted(j for v in matches.values() for j, _, _ in v)
    for i in range(U):
        if i in matches:
            j0 = matches[i][0][0]
            for j in (j0 - 1, j0 + 1):
                if 0 <= j < C and text_score.get((i, j), 0) >= STRONG_TEXT \
                        and j not in matched_js:
                    matches[i].append((j, text_score[(i, j)],
                                       combined.get((i, j), text_score[(i, j)])))
                    matched_js.append(j)
            matches[i].sort()
            continue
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


def pair_refs_and_notes(pairs, units, matches, shlokas, leadins):
    """Per pair index: (verse_refs in corpus order, [notes])."""
    by_pair = collections.defaultdict(list)
    for ui, u in enumerate(units):
        by_pair[u["pair"]].append(ui)
    order = {s["id"]: k for k, s in enumerate(shlokas)}
    out = {}
    for pi in range(len(pairs)):
        refs, notes = [], []
        ref_units = collections.Counter()
        for ui in by_pair.get(pi, []):
            u = units[ui]
            if ui not in matches:
                if COLOPHON_RE.search(u["text"]):
                    notes.append("Chapter/pada colophon mula unit has no corpus verse "
                                 "record; contributes no ref, not forced.")
                elif CATUSKA_RE.search(u["text"]):
                    notes.append("Catuska closing unit has no corpus verse record; "
                                 "contributes no ref, not forced.")
                else:
                    notes.append(f"Mula unit (TEI {u['kind']} {u['num']}) matched no corpus "
                                 "verse by text/number in sequence; contributes no ref, "
                                 "not forced.")
                continue
            for j, ts, _sc in matches[ui]:
                ref = shlokas[j]["id"]
                ref_units[ref] += 1
                if ref not in refs:
                    refs.append(ref)
                suffix = ref.rsplit(".", 1)[1]
                exp = expected_suffix(u)
                if exp is not None and suffix != exp:
                    if u["text"].lstrip().startswith("("):
                        notes.append(f"Bracketed extra verse (TEI seg {u['num']}, numbering "
                                     f"restart) text-matched inside corpus {ref}, which "
                                     "merges it there.")
                    else:
                        notes.append(f"Numbering drift: TEI {u['kind']} {u['num']} "
                                     f"text-matched to corpus {ref}; TEI number not forced.")
                elif ts < 0.30:
                    notes.append(f"Mula text abbreviated/redacted in TEI; {ref} assigned "
                                 "by TEI verse number in sequence, draft.")
        for ref, cnt in ref_units.items():
            if cnt > 1:
                notes.append(f"{cnt} mula units (prose sub-sections / split verse) share "
                             f"corpus {ref}, which merges them; counted once in refs.")
        if pi in leadins:
            notes.append(f"Trailing half-verse |{leadins[pi]}| of the mula block is the "
                         "lead-in to the next verse (completed in the next block); not "
                         "counted in this record's refs.")
        refs.sort(key=lambda r: order[r])
        out[pi] = (refs, list(dict.fromkeys(notes)))
    return out


def com_seg_labels(com):
    return [s.get("n") for s in com.findall(f".//{NS}seg[@type='unit']")]


def label_numbers(labels, pada):
    nums = set()
    for lab in labels:
        m = re.fullmatch(r"(\d+)-(\d+)", lab or "")
        if m:
            nums |= set(range(int(m.group(1)), int(m.group(2)) + 1))
        elif (lab or "").isdigit():
            nums.add(int(lab))
    return nums


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--input", default="staging/raw/etexts/carakasamhita-full.xml")
    ap.add_argument("--only", default=None, help="pilot one chapter, e.g. SU.1")
    args = ap.parse_args()
    root = ET.parse(ROOT / args.input).getroot()
    licence = root.findtext(f".//{NS}licence", default="")
    assert licence == LICENCE_VERBATIM, f"Unexpected licence header: {licence!r}"
    print(f"TEI header licence verbatim: {licence!r}")
    header = clean(" ".join(root.find(f".//{NS}teiHeader").itertext()))
    for needle in ["Cakrapāṇidatta", "Āyurvedadīpikā", "National Institute of Indian "
                   "Medical Heritage", "Yādavaśarman Trivikrama Ācārya", "1941",
                   "120 adhyāyas in 8 sthānas"]:
        assert needle in header, f"header missing {needle!r}"
    print("TEI header provenance asserted: Cakrapanidatta/Ayurvedadipika, "
          "NIIMH e-Caraka, print ed. 1941, 120 adhyayas / 8 sthanas.")

    grand = collections.Counter()
    uncovered_all = []
    for sthana_n, (sthana, code, n_chapters) in STHANAS.items():
        for chapter_n in range(1, n_chapters + 1):
            if args.only and args.only != f"{code}.{chapter_n}":
                continue
            corpus_path = ROOT / f"data/samhita/charaka/{sthana}/chapter-{chapter_n:02d}.json"
            shlokas = json.loads(corpus_path.read_text(encoding="utf-8"))["shlokas"]
            pairs = chapter_pairs(root, sthana_n, chapter_n)
            units, leadins = mula_units(pairs)
            matches = align(units, shlokas)
            refs_by_pair = pair_refs_and_notes(pairs, units, matches, shlokas, leadins)
            covered = {r for refs, _ in refs_by_pair.values() for r in refs}

            records = []
            for pi, (pada, mula, com) in enumerate(pairs):
                seq = pi + 1
                iast, n_editor_notes = text_no_notes(com)
                assert iast, f"Empty commentary block CS.{code}.{chapter_n} #{seq}"
                refs, notes = refs_by_pair[pi]
                refs = list(refs)
                labels = com_seg_labels(com)
                colophon_only = len(iast) < 500 and bool(
                    re.search(r"iti śrī\s*\w*pāṇidatta", iast))
                if colophon_only:
                    if refs:
                        notes.append("Commentary block is only the tika chapter/pada "
                                     "colophon; recap verses in the preceding mula block "
                                     f"({', '.join(refs)}) have no tika in the source and "
                                     "stay uncovered. Record unmapped, not forced onto them.")
                    else:
                        notes.append("Commentary block is only the tika chapter/pada "
                                     "colophon; unmapped, not forced.")
                    refs = []
                    grand["colophon_only"] += 1
                if code == "SU" and chapter_n == 1 and seq == 1:
                    notes.append("Record includes Cakrapani's mangala verses 1-6 and long "
                                 "introduction before the gloss on verse 1 (source chunking "
                                 "kept as one block); mapped to CS.SU.1.1.")
                # commentary seg-label cross-check (mula alignment wins)
                if labels and not colophon_only and not (code == "SU" and chapter_n == 1 and seq == 1):
                    ref_nums = set()
                    for r in refs:
                        suf = r.rsplit(".", 1)[1]
                        ref_nums.add(int(suf.rsplit("-", 1)[-1]))
                    if label_numbers(labels, pada) != ref_nums:
                        notes.append(f"TEI commentary seg label '{','.join(labels)}' disagrees "
                                     "with mula-block alignment "
                                     f"({', '.join(refs) if refs else 'unmapped'}); mula "
                                     "text/sequence followed, label not forced.")
                        grand["label_disagree"] += 1
                elif not labels:
                    notes.append("Commentary block has no TEI seg label; aligned by "
                                 "preceding mula block.")
                    grand["segless_com"] += 1
                if n_editor_notes:
                    notes.append(f"{n_editor_notes} editor variant note(s) (pathantara, "
                                 "note[@place='foot']) in the source TEI excluded from "
                                 "tika text; not Cakrapani.")
                    grand["editor_notes_excluded"] += n_editor_notes
                    grand["records_with_editor_notes"] += 1
                if GLYPH_DEFECT_RE.search(iast):
                    notes.append("Source glyph defect retained verbatim (non-IAST Latin "
                                 "letter in IAST); pending print verification.")
                    grand["glyph_defect"] += 1
                confidence = "exact" if len(refs) == 1 else "range" if refs else "unmapped"
                if not notes:
                    notes.append(f"Aligned to preceding mula block (TEI commentary seg "
                                 f"'{','.join(labels)}').")
                records.append({
                    "id": f"COM.CAK.CS.{code}.{chapter_n}.{seq}",
                    "verse_refs": refs,
                    "commentator": "Cakrapāṇidatta",
                    "work": "Āyurvedadīpikā",
                    "text_iast": iast,
                    "text_devanagari": devanagari(iast),
                    "alignment_confidence": confidence,
                    "source_edition": SOURCE,
                    "licence": "CC0 1.0 Universal (public domain dedication)",
                    "verification_status": "draft",
                    "notes": " ".join(notes),
                })
                grand["records"] += 1
                grand[confidence] += 1
            # coverage after colophon-only correction
            covered = {r for rec in records for r in rec["verse_refs"]}
            uncovered = [s["id"] for s in shlokas if s["id"] not in covered]
            uncovered_all += uncovered
            grand["files"] += 1
            grand["units"] += len(units)
            grand["units_matched"] += len(matches)
            grand["corpus_verses"] += len(shlokas)
            grand["corpus_covered"] += len(covered)
            grand["leadins"] += len(leadins)
            out = {
                "schema_version": "1.0.0",
                "layer": "commentary",
                "grantha": "charaka",
                "grantha_code": "CS",
                "sthana": sthana,
                "sthana_code": code,
                "adhyaya": chapter_n,
                "commentator": "Cakrapāṇidatta",
                "commentator_id": "chakrapani",
                "work": "Āyurvedadīpikā",
                "source_edition": SOURCE,
                "licence": "CC0 1.0 Universal (public domain dedication)",
                "verification_status": "draft",
                "updated_at": "2026-12-27T00:00:00Z",
                "records": records,
            }
            path = ROOT / f"data/commentary/charaka/chakrapani/{sthana}/chapter-{chapter_n:02d}.json"
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
            conf = collections.Counter(r["alignment_confidence"] for r in records)
            print(f"CS.{code}.{chapter_n}: pairs {len(pairs)} units {len(units)} "
                  f"matched {len(matches)}, corpus {len(shlokas)} covered {len(covered)} "
                  f"uncovered {len(uncovered)}, records {len(records)} "
                  f"exact {conf['exact']} range {conf['range']} unmapped {conf['unmapped']}"
                  + (f" uncovered_ids {uncovered[:12]}" if uncovered else ""))
    print("\nTotals:", dict(grand))
    print(f"Corpus coverage: {grand['corpus_covered']}/{grand['corpus_verses']} "
          f"uncovered {len(uncovered_all)}")
    if uncovered_all:
        print("Uncovered sample:", uncovered_all[:60])


if __name__ == "__main__":
    main()
