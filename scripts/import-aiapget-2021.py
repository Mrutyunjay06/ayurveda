#!/usr/bin/env python3
"""Import AIAPGET 2021 Ayurveda PYQs (120 Q) into data/qbank/aiapget/pyq-2021.json.

Owner decision 2026-12-27: verbatim + attribution, takedown-ready.
Sources (official NTA PDFs, kept in staging/ only, never shipped):
  paper: https://nta.ac.in/Download/ExamPaper/Paper_20211222150842.pdf
  key:   https://nta.ac.in/Download/Notice/Notice_20220113191239.pdf
Usage: pdftotext -layout paper.pdf paper.txt; pdftotext -layout key.pdf key.txt
       python3 scripts/import-aiapget-2021.py paper.txt key.txt
English stem/options extracted; Hindi translation lines dropped. Devanagari-only
shloka/option text kept verbatim (NTA PDF font extraction garbles some matras —
flagged draft, print verification pending). Key joined by Question ID ->
Correct Option ID. Dual-answer questions -> status disputed (excluded by default).
"""
import re, json, sys, collections

PAPER_URL = "https://nta.ac.in/Download/ExamPaper/Paper_20211222150842.pdf"
KEY_URL = "https://nta.ac.in/Download/Notice/Notice_20220113191239.pdf"
SOURCE_REF = f"paper: {PAPER_URL} ; final key: {KEY_URL}"
DEV = re.compile(r'[\u0900-\u097F]')

def clean_en(s, is_option=False):
    lines = []
    for ln in s.split('\n'):
        ln = ln.strip()
        if not ln:
            continue
        dev = len(DEV.findall(ln)); lat = len(re.findall(r'[A-Za-z]', ln))
        if dev and '/' in ln:
            keep = [p.strip() for p in ln.split('/')
                    if len(re.findall(r'[A-Za-z0-9]', p)) >= len(DEV.findall(p))]
            if keep:
                ln = '/'.join(keep)
            dev = len(DEV.findall(ln)); lat = len(re.findall(r'[A-Za-z]', ln))
        if dev and re.match(r'^[A-E]\.\s', ln):
            lines.append(re.sub(r'\s+', ' ', ln)); continue
        if dev and lat == 0:
            if is_option or '।' in ln or '॥' in ln or '...' in ln or '…' in ln:
                lines.append(re.sub(r'\s+', ' ', ln))
            continue
        if dev:
            if lat / (lat + dev) < 0.30:
                continue
            ln = DEV.sub(' ', ln)
        ln = re.sub(r'\(\s*\)', '', ln)
        ln = re.sub(r'\s+', ' ', ln).strip(' /')
        ln = re.sub(r'\s+([?.:,])', r'\1', ln)
        if ln and re.search(r'[A-Za-z0-9]', ln):
            lines.append(ln)
    out = []
    for l in lines:
        if l not in out:
            out.append(l)
    return ' '.join(out).strip()

def subject_for(qno):
    ranges = [
        (1, 3, 'samhita-siddhanta'), (4, 4, 'kriya-sharira'),
        (5, 6, 'kriya-sharira'), (7, 8, 'rachana-sharira'),
        (9, 10, 'swasthavritta'), (11, 11, 'kriya-sharira'),
        (12, 20, 'dravyaguna'), (21, 24, 'agada-tantra'),
        (25, 33, 'rasashastra-bhaishajya'), (34, 34, 'samhita-siddhanta'),
        (35, 44, 'roga-nidana'), (45, 45, 'modern-psm-research'),
        (46, 50, 'swasthavritta'), (51, 52, 'modern-psm-research'),
        (53, 54, 'kriya-sharira'), (55, 64, 'prasuti-tantra'),
        (65, 73, 'kaumarabhritya'), (74, 89, 'kayachikitsa'),
        (90, 91, 'modern-psm-research'), (92, 92, 'kayachikitsa'),
        (93, 98, 'shalya-tantra'), (99, 104, 'shalakya-tantra'),
        (105, 113, 'modern-psm-research'), (114, 114, 'samhita-siddhanta'),
        (115, 118, 'panchakarma'), (119, 119, 'shalya-tantra'),
        (120, 120, 'samhita-siddhanta'),
    ]
    for a, b, s in ranges:
        if a <= qno <= b:
            return s
    raise ValueError(qno)

# Only explicit, corpus-verified verse links. Everything else stays unlinked.
LINKS = {  # qno: (grantha, sthana, adhyaya, [refs])
    50: ('charaka', 'sutrasthana', 2, ['CS.SU.2.18']),
    120: ('charaka', 'sutrasthana', 4, ['CS.SU.4.13']),
}
NOTES = {
    15: 'Plant image in the original paper is not reproduced; verify against the official paper PDF.',
    25: 'Answer key for QID 745 was revised per Kerala High Court direction (NTA public notice 13 Jan 2022); this import uses the revised final key.',
    32: 'Dual correct options in official final key (QID 752: Option IDs 3005, 3006; revised per Kerala HC, NTA notice 13 Jan 2022). Marked disputed, excluded from default practice.',
    76: 'Dual correct options in official final key (QID 796: Option IDs 3182, 3183). Marked disputed, excluded from default practice.',
}

def main():
    paper_txt, key_txt = sys.argv[1], sys.argv[2]
    txt = open(paper_txt, encoding='utf-8').read().replace('\f', '\n')
    ktxt = open(key_txt, encoding='utf-8').read().split('Shift: Shift 2')[0]
    key = {}
    for m in re.finditer(r'\b(7[2-9]\d|8[0-3]\d|840)\s+(\d{4}(?:, \d{4})?)\b', ktxt):
        key[int(m.group(1))] = [int(x) for x in m.group(2).split(',')]
    assert len(key) == 120, f'key entries {len(key)}'
    parts = re.split(r'\[Question ID = (\d+)\]', txt)
    segments = [(int(parts[i]), parts[i + 1]) for i in range(1, len(parts), 2)]
    stems = {721: re.search(r'\n1\)\s*(.*)', parts[0], re.S).group(1)}
    options = {}
    for idx, (qid, after) in enumerate(segments):
        opts = re.findall(r'(?:^|\n)\s*([1-4])\.\s*(.*?)\[Option ID = (\d+)\]', after, re.S)
        options[qid] = [(clean_en(t, True), int(oid)) for n, t, oid in opts]
        if idx + 1 < len(segments):
            tail = re.split(r'\[Option ID = \d+\]', after)[-1]
            nq = segments[idx + 1][0]
            mm = re.search(rf'\n{nq - 720}\)\s*(.*)', tail, re.S)
            stems[nq] = mm.group(1) if mm else tail
    questions = []
    for qid in range(721, 841):
        qno = qid - 720
        stem = clean_en(stems[qid])
        opts = options[qid]
        assert len(opts) == 4 and stem and all(o[0] for o in opts), (qid, stem, opts)
        oids = [o[1] for o in opts]
        assert all(k in oids for k in key[qid]), (qid, key[qid], oids)
        subject = subject_for(qno)
        grantha, sthana, adhyaya, refs = LINKS.get(
            qno, ('modern' if subject == 'modern-psm-research' else None, None, None, []))
        dual = len(key[qid]) > 1
        questions.append({
            'id': f'Q.AIAPGET.2021.{qid}',
            'exam_tracks': ['AIAPGET'],
            'grantha': grantha, 'sthana': sthana, 'adhyaya': adhyaya,
            'subject': subject,
            'question_type': 'pyq',
            'year': 2021,
            'state_psc_tag': None,
            'shloka_refs': refs,
            'prompt': stem,
            'options': [o[0] for o in opts],
            'correct_index': oids.index(key[qid][0]),
            'explanation': 'Answer per official final key (AIAPGET 2021); explanation pending review.',
            'tika_note': NOTES.get(qno),
            'verification_status': 'ai_assisted',
            'revision': 1,
            'origin': 'ai_assisted',
            'status': 'disputed' if dual else 'draft',
            'reviewer': None, 'reviewed_at': None,
            'source_ref': SOURCE_REF,
            'language': 'en',
            'pyq_kind': 'official',
            'pyq_occurrences': [{
                'exam': 'AIAPGET', 'year': 2021,
                'paper': 'AIAPGET-2021 Ayurveda Set 01 (Shift 1, 18 Sep 2021)',
                'q_no': qno, 'kind': 'official', 'source_ref': SOURCE_REF,
            }],
        })
    shard = {
        'schema_version': '1.0.0', 'exam': 'aiapget', 'subject': 'pyq-2021',
        'title': 'AIAPGET 2021 · Ayurveda PYQs (Official Paper + Final Key, Draft)',
        'source_note': ('Verbatim AIAPGET 2021 Ayurveda Set 01 questions (English) with answers '
                        'joined from the official NTA final key by Question/Option ID. Owner '
                        'decision 2026-12-27: verbatim + attribution, takedown-ready. Draft/ai_assisted, 0 verified; explanations pending '
                        'original writing. Dual-answer Q32/Q76 disputed. Raw PDFs not shipped. '
                        + SOURCE_REF),
        'verification_status': 'ai_assisted',
        'updated_at': '2026-12-27T00:00:00Z',
        'questions': questions,
    }
    out = 'data/qbank/aiapget/pyq-2021.json'
    json.dump(shard, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    print(out, len(questions))
    print(collections.Counter(q['subject'] for q in questions))
    print('linked', sum(1 for q in questions if q['shloka_refs']),
          'disputed', [q['id'] for q in questions if q['status'] == 'disputed'])

if __name__ == '__main__':
    main()
