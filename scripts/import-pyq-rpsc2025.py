#!/usr/bin/env python3
"""Parse RPSC Lecturer (Ayush Dept.) CBRT Exam 2025 papers + final keys.

Papers:  ~/workspace/browser_downloads/sess-1231896335/*T075[12]*-<n>-*.pdf (n=0..7)
Keys:    ~/workspace/browser_downloads/sess-1231896335/*T0714*-<n>-*.pdf   (n=0..7)
Layout (pdftotext -layout): each question is a table row --
  "General|Subject  <English prompt line 1>"
  "Knowledge        <English prompt line 2 (maybe blank)>"
  "<qno>            <English statements/table rows ... then Hindi prompt>"
  "Choice1..4       <English option, then Hindi option>"
English block always precedes Hindi block. Verified empirically on all
1200 questions: prompt lines 0-1 are English (may embed a Devanagari
shloka quotation, kept verbatim); the first Devanagari line from prompt
line 2 onward is the Hindi translation start, so truncate there.
Same for options: Choice line is English; first Devanagari continuation
line is the Hindi translation, truncate there.
Writes 8 state-psc shards (150Q ea, GK Q1-40 retired, deleted retired,
draft/ai_assisted 0 verified, verbatim+attribution takedown-ready).
"""
import glob, json, re, subprocess, sys
from collections import Counter
from pathlib import Path
import importlib.util, os
spec = importlib.util.spec_from_file_location('bulk', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'import-pyq-bulk.py'))
bulk = importlib.util.module_from_spec(spec); spec.loader.exec_module(bulk)
make_q, write_shard = bulk.make_q, bulk.write_shard
# key subject -> (slug, id-code, subject tag)
META = {
 'Kayachikitsa': ('kayachikitsa','KAYACHIKITSA','kayachikitsa'),
 'Prasooti Tantra And Stree Roga': ('prasuti','PRASUTI','prasuti-tantra'),
 'Agad Tantra': ('agad','AGAD','agada-tantra'),
 'Swasthvritta': ('swasthavritta','SWASTHAVRITTA','swasthavritta'),
 'Samhita (Maulik Siddhant)': ('samhita','SAMHITA','samhita-siddhanta'),
 'Kaumarbhritya': ('kaumarbhritya','KAUMARBHRITYA','kaumarabhritya'),
 'Panchkarma': ('panchakarma','PANCHAKARMA','panchakarma'),
 'Shalakya Tantra': ('shalakya','SHALAKYA','shalakya-tantra'),
}

BASE = Path.home() / "workspace/browser_downloads/sess-1231896335"
DEVA = re.compile(r"[\u0900-\u097f]")
# paper-header subject (upper) -> key subject (as printed in key PDF)
ALIASES = {"SWASTHVARITTA": "Swasthvritta"}  # paper spelling differs from key
# Image-only text (no text layer), transcribed visually from rendered pages
# of the Kaumarbhritya paper (pdfimages: only paper with extra images
# beyond the GK Q31 map, present in all 8).
MANUAL_OPTIONS = {
    ("Kaumarbhritya", 85): [  # pp.31-32, all 4 options are images
        "Core body temperature of >38.5°C or <36°C",
        "Unexplained Heart rate >180/min or <100/min for more than 30 minute duration",
        "Mean Respiratory rate of <40/minute",
        "Leukocyte count elevated or depressed for age",
    ],
    ("Kaumarbhritya", 91): None,  # p.34: "<" in Choice2 is an image; patched below
}


def pdf_text(path):
    return subprocess.check_output(
        ["pdftotext", "-layout", str(path), "-"], text=True).replace("\f", "\n")


def norm(s):
    return re.sub(r"[^a-z]", "", s.lower())


def clean_join(lines):
    """Join wrapped lines with space; newline before statement/table rows."""
    out = ""
    for raw in lines:
        line = re.sub(r"\s+", " ", raw).strip()
        if not line:
            continue
        if out and re.match(r"(\(?[A-Da-d]\)?[.)]|\(?[ivx]{1,4}\)?[.)]|\d{1,2}[.)])\s", line):
            out += "\n" + line
        elif out:
            out += " " + line
        else:
            out = line
    return out.strip()


def parse_paper(path):
    text = pdf_text(path)
    m = re.search(r"LECTURER (.+?) [–-] Question Paper", text)
    if not m:
        raise ValueError(f"no subject header in {path.name}")
    header_subject = m.group(1).strip()
    lines = text.splitlines()
    starts = [i for i, l in enumerate(lines)
              if re.match(r"\s*(General|Subject)\s{2,}\S", l)]
    questions, failures = [], []
    for si, s in enumerate(starts):
        e = starts[si + 1] if si + 1 < len(starts) else len(lines)
        seg = lines[s:e]
        q_expected = si + 1
        # question number: standalone / leading number in prompt block
        c1 = next((i for i, l in enumerate(seg) if re.match(r"\s*Choice1\b", l)), None)
        if c1 is None:
            failures.append((q_expected, "no Choice1")); continue
        qno = None
        for l in seg[:c1]:
            mm = re.match(r"\s*(\d{1,3})(?:\s{2,}|\s*$)", l)
            if mm and int(mm.group(1)) == q_expected:
                qno = q_expected; break
        if qno is None:
            failures.append((q_expected, "qno not found in prompt block"))
        # prompt: lines 0-1 English always; truncate at first Devanagari
        # line from line 2 onward (Hindi block start)
        prompt_raw = [l for l in seg[:c1] if l.strip()]
        # A Devanagari line from line 2 that repeats verbatim later in the
        # prompt block is a shloka line of the English block (repeated in
        # the Hindi block), not the Hindi translation start: keep it.
        # (Fires on exactly 3 questions, all Kaumarbhritya: Q46/83/98.)
        def _norm_line(l):
            l = re.sub(rf"^\s*{q_expected}(?:\s{{2,}}|\s*$)", "", l)
            return re.sub(r"\s+", " ", l).strip()
        normed = [_norm_line(l) for l in prompt_raw]
        kept = []
        for j, l in enumerate(prompt_raw):
            if j >= 2 and DEVA.search(l) and normed[j] not in normed[j + 1:]:
                break
            kept.append(l)
        # strip labels / qno
        cleaned = []
        for j, l in enumerate(kept):
            if j == 0:
                l = re.sub(r"^\s*(General|Subject)\s{2,}", "", l)
            elif j == 1:
                l = re.sub(r"^\s*Knowledge\s*", "", l)
            else:
                l = re.sub(rf"^\s*{q_expected}(?:\s{{2,}}|\s*$)", "", l)
            if l.strip():
                cleaned.append(l)
        prompt = clean_join(cleaned)
        # options
        options = []
        for ci in range(1, 5):
            a = next((i for i, l in enumerate(seg)
                      if re.match(rf"\s*Choice{ci}\b", l)), None)
            b = next((i for i, l in enumerate(seg)
                      if re.match(rf"\s*Choice{ci+1}\b", l)), len(seg)) if ci < 4 else len(seg)
            if a is None:
                failures.append((q_expected, f"no Choice{ci}")); options.append(""); continue
            block = [l for l in seg[a:b] if l.strip()]
            kept = [re.sub(rf"^\s*Choice{ci}\s*", "", block[0])]
            for l in block[1:]:
                if DEVA.search(l):
                    break  # Hindi option starts
                kept.append(l)
            options.append(clean_join(kept))
        if not prompt:
            failures.append((q_expected, "empty prompt"))
        for ci, o in enumerate(options, 1):
            if not o:
                failures.append((q_expected, f"empty option {ci}"))
        section = "GK" if re.match(r"\s*General\b", seg[0]) else "Subject"
        questions.append({"q": q_expected, "section": section,
                          "prompt": prompt, "options": options})
    return header_subject, questions, failures


def parse_key(path):
    text = pdf_text(path)
    m = re.search(r"Subject\s*:\s*(.+)", text)
    if not m:
        raise ValueError(f"no subject in key {path.name}")
    subject = m.group(1).strip()
    key = {}
    for line in text.splitlines():
        pairs = re.findall(r"\b(\d{1,3})\s+([1-4*])(?=\s|$)", line)
        if len(pairs) == 3:  # data rows only: Q1-50 | Q51-100 | Q101-150
            for q, v in pairs:
                key[int(q)] = int(v) if v != "*" else "*"
    return subject, key


def main():
    papers = sorted(glob.glob(str(BASE / "*T075[12]*-[0-7]-*.pdf")))[:8]
    keys = sorted(glob.glob(str(BASE / "*T0714*-[0-7]-*.pdf")))[:8]
    assert len(papers) == 8 and len(keys) == 8, (papers, keys)
    key_by_norm = {}
    for k in keys:
        subj, key = parse_key(k)
        key_by_norm[norm(subj)] = (subj, key, Path(k).name)
        vals = Counter(str(v) for v in key.values())
        deleted = [q for q, v in sorted(key.items()) if v == "*"]
        print(f"KEY  {subj:32s} n={len(key)} qrange={min(key)}-{max(key)} "
              f"values={dict(sorted(vals.items()))} deleted={deleted} file={Path(k).name[-44:]}")
        assert sorted(key) == list(range(1, 151)), subj

    result, all_failures = {}, []
    for p in papers:
        header, questions, failures = parse_paper(p)
        canonical = ALIASES.get(header, header.title()
                                .replace("And", "And"))
        match = key_by_norm.get(norm(canonical)) or key_by_norm.get(norm(header))
        if not match:
            print(f"!! no key match for paper header {header!r}"); sys.exit(1)
        subj, key, keyfile = match
        for qu in questions:
            ov = MANUAL_OPTIONS.get((subj, qu["q"]))
            if ov:
                qu["options"] = ov
                failures = [f for f in failures if f[0] != qu["q"]]
            if (subj, qu["q"]) == ("Kaumarbhritya", 91):
                qu["options"][1] = qu["options"][1].replace("(pH 7.0)", "(pH < 7.0)")
        for qu in questions:
            qu["key"] = key[qu["q"]]
        # final schema: q, prompt, options, key
        sections = Counter(qu.pop("section") for qu in questions)
        result[subj] = questions
        all_failures += [(subj, q, why) for q, why in failures]
        deva_q = [qu["q"] for qu in questions
                  if DEVA.search(qu["prompt"]) or any(DEVA.search(o) for o in qu["options"])]
        print(f"PAPER {header:32s} -> key subject {subj!r} n={len(questions)} "
              f"sections={dict(sections)} failures={failures} "
              f"deva-in-english(quoted shloka)={len(deva_q)} file={Path(p).name[-44:]}")

    # cross-checks: GK Q1-40 identical across papers; keys Q1-40 identical
    subjects = list(result)
    gk_same = all(result[s][:40] == result[subjects[0]][:40] for s in subjects[1:])
    print(f"GK Q1-40 identical (prompt+options+key) across all 8 papers: {gk_same}")
    print(f"TOTAL questions: {sum(len(v) for v in result.values())}  failures: {all_failures}")
    assert not all_failures and gk_same
    paper_guid={}; key_guid={}
    for pth in papers:
        hdr,_,_=parse_paper(pth); can=ALIASES.get(hdr,hdr.title())
        m=key_by_norm.get(norm(can)) or key_by_norm.get(norm(hdr))
        paper_guid[m[0]]=Path(pth).name.split('-',2)[-1][:-4] if False else re.search(r'-\d-([0-9A-F-]{36})\.pdf$',Path(pth).name).group(1)
    for k in keys:
        subj,_=parse_key(k); key_guid[subj]=re.search(r'-\d-([0-9A-F-]{36})\.pdf$',Path(k).name).group(1)
    for subj,questions in result.items():
        slug,code,tag=META[subj]
        src=(f"official paper: https://rpsc.rajasthan.gov.in/Static/PreviousQuestionPaper/{paper_guid[subj]}.pdf ; "
             f"final key 28-10-2026: https://rpsc.rajasthan.gov.in/Static/AnswerKeys/{key_guid[subj]}.pdf")
        qs=[]
        for qu in questions:
            qno=qu['q']; deleted=qu['key']=='*'; gk=qno<=40
            status='retired' if (gk or deleted) else 'draft'
            note=('General Knowledge section (Q1-40) of RPSC Lecturer (Ayush Dept.) Exam 2025; retired, excluded from default practice.' if gk else
                  'Deleted in official final key (*); retired, excluded from default practice.' if deleted else None)
            if qno==31: note=(note+' Prompt references a Rajasthan map image not reproduced.' if note else 'Prompt references a Rajasthan map image not reproduced.')
            q=make_q(f'Q.RPSC.LECT.{code}.2025.{qno}','STATE_PSC',2025,qno,qu['prompt'],qu['options'],
                     0 if deleted else qu['key']-1,status,src,
                     f'RPSC Lecturer (Ayush Dept.) Exam 2025 ({subj}), exam 12-01-2026',note,'Rajasthan')
            q['subject']=tag if not gk else 'modern-psm-research'
            if gk: q['grantha']='modern'
            q['explanation']='Answer per official RPSC final answer key published 28-10-2026 (Lecturer Ayush Dept. Exam 2025); explanation pending review.'
            qs.append(q)
        write_shard('state-psc',f'rpsc-lecturer-{slug}-2025',
          f'RPSC Lecturer {subj} 2025 PYQs (Official Paper + Final Key, Draft)',
          f'Verbatim English RPSC Lecturer (Ayush Dept.) CBRT Exam 2025 {subj} questions (exam 12-01-2026; 40 GK retired + 110 subject) joined to official final key 28-10-2026; deleted (*) retired. Hindi translation lines stripped, quoted Devanagari shlokas kept. Owner decision verbatim+attribution takedown-ready. Draft/ai_assisted, 0 verified, explanations pending. Raw PDFs not shipped. '+src,qs)

if __name__ == "__main__":
    main()
