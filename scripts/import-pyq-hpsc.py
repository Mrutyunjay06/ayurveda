#!/usr/bin/env python3
"""HPSC Haryana Ayurvedic Medical Officer PYQ importer.

Official combined master paper + final answer key PDF (Advt. 16/2024,
exam 18-10-2024, Master Set, 100 Q, bilingual English/Hindi).
https://hpsc.gov.in/Portals/0/Master_QP_Answer_Key_AMO_18_10_2024.pdf

5-option handling (schema decision, documented): 99 questions print
options (A)-(D) plus (E) "Question not attempted" — a Haryana OMR
not-attempted marker, never substantive and never keyed correct; that
marker is dropped on import. Q24 alone prints five substantive options
(A)-(E) plus (F) "Question not attempted"; its option E is preserved,
so the qbank validator/UI now accept 4 or 5 options (correct_index
within bounds, OPT_LETTERS A-E). Final key letters are A-D or X.

Final key (last PDF page, scanned table, vision-transcribed and
cross-checked against the embedded OCR text layer): X = deleted ->
retired, excluded from default practice (Q1,15,25,55,60,78,99).
Owner decision verbatim+attribution takedown-ready. Raw PDF staging only.
Usage: python3 scripts/import-pyq-hpsc.py [path-to-pdf]
"""
import importlib.util, os, re, subprocess, sys
spec = importlib.util.spec_from_file_location(
    'bulk', os.path.join(os.path.dirname(__file__), 'import-pyq-bulk.py'))
bulk = importlib.util.module_from_spec(spec); spec.loader.exec_module(bulk)
make_q, write_shard = bulk.make_q, bulk.write_shard

PDF = sys.argv[1] if len(sys.argv) > 1 else \
    'staging/raw/pyq/hpsc-amo-2024-master-paper-final-key.pdf'
URL = 'https://hpsc.gov.in/Portals/0/Master_QP_Answer_Key_AMO_18_10_2024.pdf'
SRC = f'master paper + final key: {URL}'
PAPER_LABEL = ('HPSC Ayurvedic Medical Officer, Advt. No. 16/2024, '
               'exam 18-10-2024, Master Set')

# Final key vision-transcribed from scanned last page (Q1-100).
KEY = ('XACDBDACDA' + 'DCCDXCBCCA' + 'CDABXAAADD' + 'BBCACCDADA' +
       'ACACBDDADD' + 'CBDDXACBBX' + 'CACCCBBCCB' + 'CABDDCDXBC' +
       'BAACBCCADA' + 'AD CACBD BXA'.replace(' ', ''))
assert len(KEY) == 100, len(KEY)
assert KEY.count('X') == 7

out = '/tmp/hpsc-paper.txt'
subprocess.run(['pdftotext', '-layout', PDF, out], check=True)
text = open(out, encoding='utf-8').read()
# drop final-key page and rough-work pages
text = text.split('FINAL ANSWER KEY')[0]

# sequential split on English question headers Q 1: / Q.3 etc.
blocks, pos, prev_end = {}, 0, None
for qno in range(1, 101):
    pat = re.compile(r'(?m)^Q[.\s]*%d(?![0-9])\s*[:.]?' % qno)
    mm = pat.search(text, pos)
    assert mm, f'Q{qno} header not found'
    if qno > 1:
        blocks[qno - 1] = text[prev_end:mm.start()]
    prev_end, pos = mm.end(), mm.end()
blocks[100] = text[prev_end:]

def clean(s):
    s = re.sub(r'\s+', ' ', s).strip()
    s = re.sub(r'\s+([?.:,;])', r'\1', s)
    return s.strip(' -')

qs = []
for qno in range(1, 101):
    blk = blocks[qno]
    # English options are the first (A)..(E) sequence; Hindi repeat follows.
    bounds, pos = [], 0
    for letter in 'ABCDE':
        mm = re.search(r'(?m)^\(?%s[).]\s*' % letter, blk[pos:])
        assert mm, (qno, letter, blk[:300])
        bounds.append((pos + mm.start(), pos + mm.end()))
        pos += mm.end()
    prompt = clean(blk[:bounds[0][0]])
    opt_e = clean(blk[bounds[4][1]:].split('\n')[0])
    if 'not attempted' in opt_e.lower():
        opts = [clean(blk[bounds[i][1]:bounds[i + 1][0]]) for i in range(4)]
    else:
        # five substantive options; (F) must be the not-attempted marker
        mm = re.search(r'(?m)^\(?F[).]\s*([^\n]*)', blk[pos:])
        assert mm and 'not attempted' in mm.group(1).lower(), (qno, opt_e)
        f_start = pos + mm.start()
        opts = [clean(blk[bounds[i][1]:bounds[i + 1][0]]) for i in range(4)]
        opts.append(clean(blk[bounds[4][1]:f_start]))
    assert prompt and all(opts), (qno, prompt, opts)
    ans = KEY[qno - 1]
    qid = f'Q.HPSC.AMO.2024.{qno}'
    if ans == 'X':
        q = make_q(qid, 'STATE_PSC', 2024, qno, prompt, opts, 0, 'retired',
                   SRC, PAPER_LABEL,
                   'Deleted (X) in official final key; retired, excluded '
                   'from default practice.',
                   state_psc_tag='Haryana')
    else:
        q = make_q(qid, 'STATE_PSC', 2024, qno, prompt, opts,
                   'ABCD'.index(ans), 'draft', SRC, PAPER_LABEL,
                   state_psc_tag='Haryana')
    q['explanation'] = ('Answer per official HPSC final key (Advt 16/2024, '
                        'Master Set); explanation pending review.')
    qs.append(q)

write_shard('state-psc', 'hpsc-amo-2024',
    'HPSC 2024 · Ayurvedic Medical Officer PYQs (Official Master Paper + Final Key, Draft)',
    'Verbatim HPSC Ayurvedic Medical Officer questions (Advt. No. 16/2024, '
    'exam 18-10-2024, Master Set; English text of bilingual English/Hindi '
    'paper) joined to official final answer key table on the last page of '
    'the same PDF (scanned table vision-transcribed, cross-checked against '
    'embedded OCR). 5-option handling: printed option (E) "Question not '
    'attempted" is an OMR not-attempted marker on 99 questions, never keyed '
    'correct, and is dropped on import; Q24 prints five substantive options '
    '(A)-(E) plus (F) not-attempted marker, and its option E is preserved '
    '(validator/UI accept 4 or 5 options). Deleted (X) in final key retired '
    '(Q1,15,25,55,60,78,99), excluded from default practice. Subject tag '
    'keyword-assigned (AI, draft). Owner decision verbatim+attribution '
    'takedown-ready. Draft/ai_assisted, explanations pending, spot-check '
    'against paper before verified. Raw PDF not shipped. ' + SRC, qs)
