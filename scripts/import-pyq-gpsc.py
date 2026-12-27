#!/usr/bin/env python3
"""GPSC Gujarat MO/RMO (Ayurved) Advt 18/2025-26 PYQ importer.

Official paper QSMP-_18-2025-26.pdf (Series M, bilingual Gujarati/English
alternating pages; English pages parsed verbatim) + official Final Answer
Key FAK-18-202526.pdf (Series M table). Exam 07-12-2025, 200 Q.
Cancelled (*) -> retired, multi-answer -> disputed, both excluded from
default practice. Owner decision verbatim+attribution takedown-ready.
Raw PDFs staging only (gitignored).
CGPSC AMO 2022 amended model answer: key-only 1-page table, no paper
embedded -> not imported (inspected 2026-12-28).
"""
import importlib.util, os, re, subprocess
spec = importlib.util.spec_from_file_location(
    'bulk', os.path.join(os.path.dirname(__file__), 'import-pyq-bulk.py'))
bulk = importlib.util.module_from_spec(spec); spec.loader.exec_module(bulk)
make_q, write_shard = bulk.make_q, bulk.write_shard
ST = 'staging/raw/pyq'
PAPER_URL = 'https://gpsc.gujarat.gov.in/Documents/AdvertismentDocument/QSMP-_18-2025-26.pdf'
KEY_URL = 'https://gpsc.gujarat.gov.in/Documents/AdvertismentDocument/FAK-18-202526.pdf'
SRC = f'paper: {PAPER_URL} ; final key: {KEY_URL}'
PAPER_LABEL = ('GPSC Medical Officer (Ayurved)/Resident Medical Officer (Ayurved), '
               'Gujarat Ayurved Services Class-2, Advt. No. 18/2025-26, '
               'exam 07-12-2025, Series M (BPQ)')

def pdftext(f):
    out = '/tmp/' + os.path.basename(f) + '.txt'
    subprocess.run(['pdftotext', '-layout', f'{ST}/{f}', out], check=True)
    return open(out, encoding='utf-8').read()

# --- final key, Series M (first table) ---
ktxt = pdftext('gpsc-mo-ayurved-18-2025-26-final-key.pdf')
m = re.search(r'Series:M(.*?)\* Cancelled', ktxt, re.S)
assert m, 'Series M key table not found'
key = {}
for qno, ans in re.findall(r'\b(\d{1,3})\s+(\*|[A-D](?:,[A-D])*)', m.group(1)):
    key[int(qno)] = ans
assert sorted(key) == list(range(1, 201)), (len(key), sorted(set(range(1, 201)) - set(key)))

# --- paper, English pages only ---
ptxt = pdftext('gpsc-mo-ayurved-18-2025-26-paper-series-m.pdf')
pages = [p for p in ptxt.split('\f')
         if not re.search(r'[\u0A80-\u0AFF]', p) and re.search(r'(?m)^\s*\d{1,3}\.\s', p)]
text = '\n'.join(pages)
text = re.sub(r'\[BPQ\].*', '', text)
text = text.replace('\x07', ' ')

# sequential split on expected question numbers
blocks = {}
pos = 0
for qno in range(1, 201):
    pat = re.compile(r'(?m)^\s*%d\.\s' % qno)
    mm = pat.search(text, pos)
    assert mm, f'Q{qno} not found after pos {pos}'
    if qno > 1:
        blocks[qno - 1] = text[prev_end:mm.start()]
    prev_end = mm.end()
    pos = mm.end()
blocks[200] = text[prev_end:]

def clean(s):
    s = re.sub(r'\s+', ' ', s).strip()
    s = re.sub(r'\s+([?.:,;])', r'\1', s)
    return s.strip(' -')

qs = []
for qno in range(1, 201):
    blk = blocks[qno]
    # sequential first occurrence of (A),(B),(C),(D); option text may itself
    # contain e.g. "Both (B) & (C)"
    bounds, pos = [], 0
    for letter in 'ABCD':
        mm = re.search(r'\(%s\)\s*' % letter, blk[pos:])
        assert mm, (qno, letter, blk[:300])
        bounds.append((pos + mm.start(), pos + mm.end()))
        pos += mm.end()
    prompt = clean(blk[:bounds[0][0]])
    opts = [clean(blk[bounds[i][1]:bounds[i + 1][0] if i < 3 else len(blk)]).rstrip(' _')
            for i in range(4)]
    assert prompt and all(opts), (qno, prompt, opts)
    ans = key[qno]
    qid = f'Q.GPSC.MOAYURVED.2025.{qno}'
    if ans == '*':
        q = make_q(qid, 'STATE_PSC', 2025, qno, prompt, opts, 0, 'retired',
                   SRC, PAPER_LABEL,
                   'Cancelled Question in official final key (*); retired, '
                   'excluded from default practice.',
                   state_psc_tag='Gujarat')
    elif ',' in ans:
        q = make_q(qid, 'STATE_PSC', 2025, qno, prompt, opts,
                   'ABCD'.index(ans[0]), 'disputed', SRC, PAPER_LABEL,
                   f'Official final key gives multiple answers ({ans}); disputed, '
                   'excluded from default practice.',
                   state_psc_tag='Gujarat')
    else:
        q = make_q(qid, 'STATE_PSC', 2025, qno, prompt, opts,
                   'ABCD'.index(ans), 'draft', SRC, PAPER_LABEL,
                   state_psc_tag='Gujarat')
    q['explanation'] = ('Answer per official GPSC final key (Advt 18/2025-26, '
                        'Series M); explanation pending review.')
    qs.append(q)

write_shard('state-psc', 'gpsc-mo-ayurved-2025',
    'GPSC 2025 · MO/RMO (Ayurved) PYQs (Official Paper + Final Key, Draft)',
    'Verbatim GPSC Medical Officer (Ayurved)/Resident Medical Officer (Ayurved), '
    'Gujarat Ayurved Services Class-2, Advt. No. 18/2025-26 questions (English '
    'pages of bilingual Gujarati/English Series M paper, exam 07-12-2025) joined '
    'to official final answer key Series M table. Cancelled (*) retired, '
    'multi-answer disputed, both excluded from default practice. Subject tag '
    'keyword-assigned (AI, draft). Owner decision verbatim+attribution '
    'takedown-ready. Draft/ai_assisted, explanations pending, spot-check '
    'against paper before verified. Raw PDFs not shipped. ' + SRC, qs)
