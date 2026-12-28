#!/usr/bin/env python3
"""Pre-AIAPGET / early AIAPGET PYQ import (2026-12-28).

AIAPGET 2017 Ayurveda (AIIA for Ministry of AYUSH, exam 06/08/2017, 100 Q):
no public official paper/key PDF survives (key was login-only grievance
portal 9-10 Aug 2017). Source used is a contemporaneous printout of the
official candidate-grievance portal (aiiaadmin.com footer, PDF created
15-16 Aug 2017, QID 201-300, embedded Correct Answer per question),
circulated with a coaching watermark (discovery via ayurvedasidhi.com;
no coaching content imported). Key is therefore the official
grievance-stage (provisional) key; final post-grievance revision is
unverified and flagged on every question. Candidate registration/answers
stripped. Q300 stem is an image in the printout, transcribed visually.
Owner decision verbatim+attribution takedown-ready; draft/ai_assisted,
0 verified, explanations pending. Raw PDF staging only.
"""
import importlib.util, os, re
spec = importlib.util.spec_from_file_location(
    'bulk', os.path.join(os.path.dirname(__file__), 'import-pyq-bulk.py'))
bulk = importlib.util.module_from_spec(spec); spec.loader.exec_module(bulk)
make_q, write_shard = bulk.make_q, bulk.write_shard

SRC = ('paper+embedded grievance-stage key: official AIAPGET 2017 candidate-grievance '
       'portal printout (aiiaadmin.com, printed 12/08/2017), mirror copy via '
       'https://ayurvedasidhi.com/2022/06/download-aiapget-2017-question-paper-pdf.html '
       '(coaching watermark only, no coaching content); exam by AIIA for Ministry of '
       'AYUSH 06/08/2017; final post-grievance key revision unverified')
PAPER = 'AIAPGET-2017 Ayurveda (06 Aug 2017, AIIA/Ministry of AYUSH)'
NOTE = ('Answer per official grievance-stage (provisional) key embedded in the '
        'candidate portal printout; final post-grievance key revision unverified.')

def clean(s):
    lines = []
    for ln in s.splitlines():
        l = ln.strip()
        if not l:
            continue
        l = re.sub(r'Ayurveda pg preparation app', '', l)
        l = re.sub(r'http://on-app\.in/\S+', '', l)
        l = re.sub(r'http://aiiaadmin\.com/\S+', '', l)
        if 'All INDIA AYUSH' in l or l.startswith('8/12/2017'):
            continue
        l = re.sub(r'[\u0900-\u097F]+', ' ', l).strip()
        if not l:
            continue
        if l in ('om', '.c', 'pg', 'ed', 'rv', 'yu', '.a', 'w', 'ww') or 'ayurvedpg' in l:
            continue
        l = re.sub(r'\s+(om|\.c|pg|ed|rv|yu|\.a|w)$', '', l)
        lines.append(l)
    out = ' '.join(lines)
    out = re.sub(r'\s+\d+/30\b', '', out)
    out = re.sub(r"'\s+'", '', out)
    out = re.sub(r'"\s+"', '', out)
    out = re.sub(r'"[\s_]+"\s*[:.]?\s*$', '', out)
    out = re.sub(r"'\s*:\s*$", '', out)
    out = re.sub(r'\s+', ' ', out).strip()
    out = re.sub(r'(\?|:)\s*[:?]\s*$', r'\1', out)
    out = out.rstrip(' :') if out.endswith(' :') else out
    return out.strip()

def import2017():
    txt = open('staging/raw/pyq/aiapget2017-grievance.txt', encoding='utf-8').read()
    parts = re.split(r'QID\s*:\s*(\d+)\s*-\s*', txt)
    qs = []
    for i in range(1, len(parts), 2):
        qid = int(parts[i]); body = parts[i + 1]
        if not (201 <= qid <= 300):
            continue
        pre, post = re.split(r'Correct Answer\s*:', body)
        key = clean(re.split(r'Candidate Answer\s*:', post)[0])
        prompt_raw, opttxt = re.split(r'Options\s*:', pre)
        prompt = clean(prompt_raw)
        segs = re.split(r'(?:^|\n)\s*([1-4])\)\s*', opttxt)
        opts = {}
        for j in range(1, len(segs), 2):
            opts[int(segs[j])] = clean(segs[j + 1])
        options = [opts.get(k, '') for k in (1, 2, 3, 4)]
        if qid == 300:
            prompt = ('Match the following: 1) SGOT 2) SGPT 3) CKMB 4) Amylase; '
                      'a) Acute Pancreatitis b) Acute MI, Skeletal Muscle injury '
                      'c) Diffuse liver cell necrosis, Acute MI '
                      'd) Specific for diffuse liver cell damage')
        norm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())
        ci = None
        for idx, o in enumerate(options):
            if norm(o) == norm(key):
                ci = idx
        if ci is None:
            for idx, o in enumerate(options):
                if norm(o) and (norm(o) in norm(key) or norm(key) in norm(o)):
                    ci = idx
        assert prompt and all(options) and ci is not None, (qid, prompt, options, key)
        q = make_q(f'Q.AIAPGET.2017.{qid}', 'AIAPGET', 2017, qid - 200,
                   prompt, options, ci, 'draft', SRC, PAPER, NOTE)
        q['explanation'] = ('Answer per official grievance-stage key (AIAPGET 2017); '
                            'final-key revision unverified; explanation pending review.')
        qs.append(q)
    qs.sort(key=lambda q: q['pyq_occurrences'][0]['q_no'])
    assert [q['pyq_occurrences'][0]['q_no'] for q in qs] == list(range(1, 101))
    write_shard('aiapget', 'pyq-2017',
                'AIAPGET 2017 · Ayurveda PYQs (Official Grievance-Stage Paper + Key, Draft)',
                'Verbatim AIAPGET 2017 Ayurveda questions (English; Hindi omitted) from '
                'contemporaneous printout of official AIIA candidate-grievance portal '
                '(QID 201-300, embedded Correct Answer 100/100), mirror copy with coaching '
                'watermark only. Key is grievance-stage/provisional; final post-grievance '
                'revision unverified - flagged per question. Candidate data stripped. '
                'Owner decision verbatim+attribution takedown-ready. Draft/ai_assisted, '
                '0 verified, explanations pending. Raw PDF not shipped. ' + SRC, qs)


SRC18 = ('paper+embedded grievance-stage key: official AIAPGET 2018 candidate-grievance '
         'portal printout (aiiaadmin.com, printed 28/06/2018, Q.1-100), mirror copy at '
         'https://www.scribd.com/document/653207223/AIAPGET-2018-QP ; exam by AIIA for '
         'Ministry of AYUSH 24/06/2018; final post-grievance key revision unverified '
         '(reported 5 questions under grievance, result on 95)')
PAPER18 = 'AIAPGET-2018 Ayurveda (24 Jun 2018, AIIA/Ministry of AYUSH)'
NOTE18 = ('Answer per official grievance-stage (provisional) key embedded in the '
          'candidate portal printout; final post-grievance key revision unverified.')

def clean18(s):
    lines = []
    for ln in s.splitlines():
        l = ln.strip()
        if not l:
            continue
        if l.startswith('6/28/2018') or 'aiiaadmin.com' in l or 'Graduate Entrance' in l or 'APGET)2018' in l:
            continue
        if re.fullmatch(r'\d+/50', l) or l in ('scribd.', 'Logout', 'Grievance', 'Create',
                'View response', 'Name', 'Roll No', 'Subject', 'Ayurveda',
                'Post Graduate', 'View on Scribd', 'xxxxxxxxxxx'):
            continue
        l = re.sub(r'[\u0900-\u097F\uE000-\uF8FF]+', ' ', l).strip()
        if not l or not re.search(r'[A-Za-z0-9]', l):
            continue
        lines.append(l)
    out = re.sub(r'\s+', ' ', ' '.join(lines)).strip()
    out = re.sub(r'(\d)\s+ega\b', r'\1th Vega', out)
    out = out.replace('3th Vega', '3rd Vega').replace('View on Scribd6/28/2018', '')
    out = re.sub(r'\(\s*\)', '', out)
    return re.sub(r'\s+', ' ', out).strip()

def import2018():
    txt = open('staging/raw/pyq/aiapget2018-scribd.txt', encoding='utf-8').read()
    parts = re.split(r'Q\. No\. : (\d+)\s*\n-\s*', txt)
    found = {}
    for i in range(1, len(parts), 2):
        qno = int(parts[i]); body = parts[i + 1]
        if 'Options:' not in body:
            found.setdefault(qno, {})['stem_frag'] = clean18(body)
            continue
        pre, rest = body.split('Options:', 1)
        opttxt, post = rest.split('Correct Answer:', 1)
        ci = int(re.search(r'^\s*([1-4])\s*\)', post).group(1)) - 1
        o = re.sub(r'(?:^|\n)\s*([1-4])\s*\n\s*\)\s*', r'\n@@\1@@ ', opttxt)
        o = re.sub(r'(?:^|\n)\s*([1-4])\s*\)\s*', r'\n@@\1@@ ', o)
        segs = re.split(r'@@([1-4])@@\s*', o)
        opts = {}
        for j in range(1, len(segs), 2):
            opts[int(segs[j])] = clean18(segs[j + 1])
        options = [opts.get(k, '') for k in (1, 2, 3, 4)]
        prompt = clean18(pre)
        d = found.setdefault(qno, {})
        if not prompt and d.get('stem_frag'):
            prompt = d['stem_frag']
        d.update(prompt=prompt, options=options, correct_index=ci)
    assert sorted(found) == list(range(1, 101)), sorted(found)
    qs = []
    for qno in range(1, 101):
        d = found[qno]
        prompt, options, ci = d['prompt'], d['options'], d['correct_index']
        status, note = 'draft', NOTE18
        if qno == 18:
            options = ['(formula image in source printout - not transcribed)'] * 4
            status = 'disputed'
            note += ' Options are formula images in the source; not transcribed, excluded from default practice.'
        if qno == 43:
            prompt = '(match-the-following stem is an image in source printout - not transcribed)'
            status = 'disputed'
            note += ' Stem is an image in the source; not transcribed, excluded from default practice.'
        if qno in (1, 6):
            note += ' Devanagari shloka in stem not transcribed (English part only).'
        assert prompt and all(options), (qno, prompt, options)
        q = make_q(f'Q.AIAPGET.2018.{qno}', 'AIAPGET', 2018, qno,
                   prompt, options, ci, status, SRC18, PAPER18, note)
        q['explanation'] = ('Answer per official grievance-stage key (AIAPGET 2018); '
                            'final-key revision unverified; explanation pending review.')
        qs.append(q)
    write_shard('aiapget', 'pyq-2018',
                'AIAPGET 2018 · Ayurveda PYQs (Official Grievance-Stage Paper + Key, Draft)',
                'Verbatim AIAPGET 2018 Ayurveda questions (English; Hindi omitted) from '
                'contemporaneous printout of official AIIA candidate-grievance portal '
                '(Q.1-100, embedded Correct Answer 100/100), mirror copy on Scribd. Key is '
                'grievance-stage/provisional; final post-grievance revision unverified '
                '(reported 5 questions under grievance, result on 95) - flagged per '
                'question. Q18 formula-image options and Q43 image stem not transcribed, '
                'both disputed/excluded. Candidate data stripped. Owner decision '
                'verbatim+attribution takedown-ready. Draft/ai_assisted, 0 verified, '
                'explanations pending. Raw source not shipped. ' + SRC18, qs)

if __name__ == '__main__':
    import2017()
    import2018()
