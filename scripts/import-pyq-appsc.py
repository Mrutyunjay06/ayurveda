#!/usr/bin/env python3
"""APPSC (Andhra Pradesh PSC) TCS combined paper+key PYQ importer.

Each official psc.ap.gov.in PDF is a TCSiON CAE print of the question paper
with the answer key embedded ("Actual Answer Key: Yes"): the correct option's
number is rendered green (#008000) and the others red (#ff0000) in the text
layer. Green is read from pdftohtml -xml fontspec colours (fontspecs are
declared once, on page 1, and referenced by id on later pages). Note the
correct option's *text* element is red like the rest; only its number element
("N.") is green, so green detection keys on the option-number element.

Owner decisions: verbatim+attribution, takedown-ready, draft/ai_assisted,
0 verified, explanations pending, raw PDFs staging only (gitignored), never
shipped. Image-only prompt/options -> retired (placeholder text, green key
still recorded), excluded from default practice. The Medical Officer paper
is only available as the INITIAL (provisional) key: imported as draft with
the provisional status flagged in title/source_note/tika_note/explanation
(disputed is reserved for dual/cancelled ambiguity in a final key; cf. the
Kerala provisional-key precedent in import-pyq-kerala-embedded.py). Lecturer
papers are FINAL keys.

Usage: python3 scripts/import-pyq-appsc.py [staging_dir]
staging_dir (default staging/raw/pyq) must contain the 4 official PDFs,
matched by filename substring. Asserts 150 questions numbered 1..150 with
4 options each per paper; prints draft/retired counts and exceptions.
"""
import collections, glob, importlib.util, json, os, re, subprocess, sys
import tempfile, unicodedata
import xml.etree.ElementTree as ET

spec = importlib.util.spec_from_file_location(
    'bulk', os.path.join(os.path.dirname(__file__), 'import-pyq-bulk.py'))
bulk = importlib.util.module_from_spec(spec); spec.loader.exec_module(bulk)
make_q = bulk.make_q

GREEN = '#008000'

# slug, id_code, subject_override(or None=keyword), label, exam_label, key_type,
# filename_substring, official_url
PAPERS = [
 ('appsc-mo-ayurveda-2023', 'MOAYURVEDA', None,
  'Medical Officer (Ayurveda)', 'exam 2 April 2023 Shift 1', 'initial',
  'MedicalOfficer_Ayurveda',
  'https://psc.ap.gov.in/Documents/KEYS/082021_162022/InitialKeys/MedicalOfficer_Ayurveda_082021_162022.pdf'),
 ('appsc-lecturer-kriya-2023', 'LECTURERKRIYA', 'kriya-sharira',
  'Lecturer (Ayurveda) Kriya Sharir, Paper II', 'exam 1 April 2023 Shift 1', 'final',
  'LecturerAyurveda_Kriya',
  'https://psc.ap.gov.in/Documents/KEYS/142021_142022/FinalKeys/LecturerAyurveda_Kriya_142021_142022.pdf'),
 ('appsc-lecturer-rachana-2023', 'LECTURERRACHANA', 'rachana-sharira',
  'Lecturer (Ayurveda) Rachana Sharir, Paper II', 'exam 1 April 2023 Shift 2', 'final',
  'LecturerAyurveda_Rachana',
  'https://psc.ap.gov.in/Documents/KEYS/142021_142022/FinalKeys/LecturerAyurveda_Rachana_142021_142022.pdf'),
 ('appsc-lecturer-samhita-2023', 'LECTURERSAMHITA', 'samhita-siddhanta',
  'Lecturer (Ayurveda) Samhita Siddhanta, Paper II', 'exam 3 April 2023 Shift 1', 'final',
  'Samhita_Sidhantha',
  'https://psc.ap.gov.in/Documents/KEYS/142021_142022/FinalKeys/Samhita%20Sidhantha%20PDF.pdf'),
]

INITIAL_NOTE = ('INITIAL (provisional) key: only the initial key PDF is available for this '
                'paper; answer per official initial key as-is, final key may differ after '
                'objections. Flagged provisional provenance.')


def rows(pdf_path):
    """Text/image elements grouped into visual rows: (page, top, left, colour, text).

    Elements on one printed line can differ in top by up to ~11px (superscripts,
    Devanagari, option images sit above the option number), while lines are
    ~22px apart, so cluster tops within 11px then order by left. Tick/cross
    icons (<=30px wide) are dropped; larger images become [IMG] markers.
    Header timestamp / footer page number are dropped.
    """
    with tempfile.TemporaryDirectory() as td:
        xml = os.path.join(td, 'paper.xml')
        subprocess.run(['pdftohtml', '-xml', pdf_path, xml],
                       check=True, capture_output=True)
        root = ET.parse(xml).getroot()
    fonts, elems = {}, []
    for page in root.findall('page'):
        for f in page.findall('fontspec'):
            fonts[f.get('id')] = f.get('color')
        for e in page.findall('text'):
            top = int(e.get('top'))
            if top < 40 or top > 1140:
                continue
            elems.append((int(page.get('number')), top, int(e.get('left')),
                          fonts.get(e.get('font')), ''.join(e.itertext())))
        for im in page.findall('image'):
            if int(im.get('width')) > 30:
                elems.append((int(page.get('number')), int(im.get('top')),
                              int(im.get('left')), 'IMAGE',
                              f"[IMG {im.get('width')}x{im.get('height')}]"))
    # Option images sit ~11-14px above their option number; order them by
    # top+14 so the number element starts the row.
    eff = lambda x: x[1] + (14 if x[3] == 'IMAGE' else 0)
    elems.sort(key=lambda x: (x[0], eff(x), x[2]))
    out, row, anchor = [], [], None
    for e in elems:
        if row and (e[0] != anchor[0] or eff(e) - eff(anchor) > 11):
            out.extend(sorted(row, key=lambda x: x[2])); row = []
        if not row:
            anchor = e
        row.append(e)
    if row:
        out.extend(sorted(row, key=lambda x: x[2]))
    return out


def join_parts(parts):
    s = ''
    for p in parts:
        if not p.strip():
            continue
        if not s:
            s = p.strip(); continue
        glue = (p.strip() in ('st', 'nd', 'rd', 'th') and s[-1:].isdigit()
                or p.strip()[:1] in '.,;:?!)%'
                or unicodedata.category(p.strip()[:1]) in ('Mn', 'Mc'))
        s += ('' if glue else ' ') + p.strip()
    s = re.sub(r'\s+', ' ', s).strip()
    s = re.sub(r'\s+([?.:,;!%)])', r'\1', s)
    s = re.sub(r'([(])\s+', r'\1', s)
    return s


def parse(pdf_path):
    """Return list of dicts: n, qid, prompt, options[4], green[list], images."""
    qs, cur = [], None
    for pg, top, left, colour, text in rows(pdf_path):
        m = re.search(r'Question Number : (\d+) Question Id : (\d+)', text)
        if m:
            cur = {'n': int(m.group(1)), 'qid': m.group(2), 'lines': []}
            qs.append(cur); continue
        if cur is not None:
            cur['lines'].append((left, colour, text))
    assert [q['n'] for q in qs] == list(range(1, 151)), [q['n'] for q in qs]
    for q in qs:
        lines = q['lines']
        idx = [j for j, l in enumerate(lines) if 'Correct Marks' in l[2]]
        assert idx, q['n']
        lines = lines[idx[0] + 1:]
        oi = [j for j, l in enumerate(lines) if l[2].strip() == 'Options :']
        assert oi, q['n']
        q['prompt'] = join_parts([l[2] for l in lines[:oi[0]]])
        opts, green, cur_o = {}, [], None
        for left, colour, text in lines[oi[0] + 1:]:
            m = re.match(r'\s*([1-4])\.\s*(.*)', text, re.S)
            if m and left < 90 and (cur_o is None or int(m.group(1)) > cur_o):
                cur_o = int(m.group(1)); opts[cur_o] = [m.group(2)]
                if colour == GREEN:
                    green.append(cur_o)
            elif cur_o is not None:
                opts[cur_o].append(text)
                if colour == GREEN:
                    green.append(('continuation', cur_o, text))
            else:
                opts.setdefault(0, []).append(text)
                if colour == GREEN:
                    green.append(('pre-option', text))
        assert sorted(k for k in opts if k) == [1, 2, 3, 4], (q['n'], sorted(opts))
        assert not [p for p in opts.get(0, []) if p.strip()], (q['n'], opts.get(0))
        q['options'] = [join_parts(opts[k]) for k in (1, 2, 3, 4)]
        q['green'] = green
        q['images'] = [l[2] for l in lines if l[1] == 'IMAGE']
        del q['lines']
    return qs


def import_paper(staging, slug, code, subj_override, label, exam_label,
                 key_type, fname_sub, url):
    hits = sorted(glob.glob(os.path.join(staging, f'*{fname_sub}*.pdf')))
    assert len(hits) == 1, (slug, hits)
    parsed = parse(hits[0])
    src = f'official combined paper + {key_type} key: {url}'
    paper_label = (f'APPSC Andhra Pradesh {label}, {exam_label}, '
                   f'official TCS combined paper + {key_type} answer key PDF')
    questions, exceptions = [], []
    for q in parsed:
        n, opts, prompt = q['n'], list(q['options']), q['prompt']
        notes, status, correct = [], 'draft', 0
        if len(q['green']) == 1 and isinstance(q['green'][0], int):
            correct = q['green'][0] - 1
        else:
            status = 'retired'
            notes.append(f"No single green-marked correct option in official {key_type} key "
                         f"(green markers: {q['green']}); retired, excluded from default practice.")
            exceptions.append((n, f"green={q['green']}"))
        if q['images']:
            status = 'retired'
            notes.append('Image-only prompt/options in official PDF (image not reproduced); '
                         'retired, excluded from default practice.')
            exceptions.append((n, f"images={q['images']} prompt={prompt[:60]!r} options={opts}"))
            if '[IMG' in prompt:
                prompt = '[Image-only question in official PDF — not reproduced]'
            opts = [f'[Image option {j + 1} in official PDF — not reproduced]'
                    if (not o or '[IMG' in o) else o for j, o in enumerate(opts)]
        if not prompt or any(not o for o in opts):
            status = 'retired'
            notes.append('Empty prompt/option text in official PDF text layer; retired, '
                         'excluded from default practice.')
            exceptions.append((n, f'empty prompt={prompt!r} options={opts}'))
            prompt = prompt or '[No prompt text in official PDF text layer]'
            opts = [o or f'[No option {j + 1} text in official PDF text layer]'
                    for j, o in enumerate(opts)]
        if re.search(r'[\u0900-\u097F]', prompt + ' '.join(opts)):
            notes.append('Devanagari in official PDF text layer is glyph-fragmented; '
                         'verify against the official paper PDF before verified.')
        if key_type == 'initial':
            notes.append(INITIAL_NOTE)
        assert len(opts) == 4 and prompt and all(opts), (slug, n, prompt, opts)
        qq = make_q(f'Q.APPSC.{code}.2023.{n}', 'STATE_PSC', 2023, n, prompt, opts,
                    correct, status, src,
                    f"{paper_label}, Question Id {q['qid']}",
                    ' '.join(notes) or None, state_psc_tag='Andhra Pradesh')
        if subj_override:
            qq['subject'] = subj_override; qq['grantha'] = None
        qq['explanation'] = (f'Answer per official APPSC {key_type} key (2023)'
                             + (' — INITIAL/provisional, final key may differ'
                                if key_type == 'initial' else '')
                             + '; explanation pending review.')
        questions.append(qq)
    shard = {'schema_version': '1.0.0', 'exam': 'state-psc', 'subject': slug,
             'title': (f'APPSC Andhra Pradesh 2023 · {label} PYQs '
                       f'(Official {"INITIAL/Provisional" if key_type == "initial" else "Final"} '
                       f'Key, Draft)'),
             'source_note': (
                 f'Verbatim APPSC (Andhra Pradesh PSC) {label} questions ({exam_label}; '
                 f'Question Ids {parsed[0]["qid"]}-{parsed[-1]["qid"]} as printed) from the '
                 f'official psc.ap.gov.in TCS combined paper + {key_type} answer key PDF '
                 f'("Actual Answer Key: Yes"; correct option number green #008000 in the '
                 f'text layer, extracted via pdftohtml -xml fontspec colours).'
                 + (' INITIAL (provisional) key only — no final key PDF obtained; answers '
                    'may change in the final key, flagged per question.'
                    if key_type == 'initial' else ' Final key.')
                 + f' Image-only prompt/options retired, excluded from default practice. '
                   f'Subject tag = {"paper subject" if subj_override else "keyword-assigned (AI, fallback samhita-siddhanta)"} '
                   f'(draft). Owner decision verbatim+attribution takedown-ready. '
                   f'Draft/ai_assisted, 0 verified, explanations pending. '
                   f'Raw PDFs not shipped. {src}'),
             'verification_status': 'ai_assisted',
             'updated_at': '2026-12-28T00:00:00Z', 'questions': questions}
    out = f'data/qbank/state-psc/{slug}.json'
    with open(out, 'w', encoding='utf-8') as fh:
        json.dump(shard, fh, ensure_ascii=False, indent=2)
        fh.write('\n')
    print(out, len(questions), dict(collections.Counter(q['status'] for q in questions)),
          dict(collections.Counter(q['subject'] for q in questions)))
    for n, why in exceptions:
        print(f'  EXCEPTION Q{n}: {why}')
    return questions


if __name__ == '__main__':
    staging = sys.argv[1] if len(sys.argv) > 1 else 'staging/raw/pyq'
    for row in PAPERS:
        import_paper(staging, *row)
