#!/usr/bin/env python3
"""MPPSC Specialist Ayurved Exam 2024 (exam 20-09-2026) PYQ importer.
Official paper Series A (150Q: Q1-50 General Studies EN/HI, Q51-150 Ayurved
Hindi only) + official final key 07-10-2026 SET-A column. GS proofed from
embedded text layer; Ayurveda vision-transcribed verbatim Devanagari from
page images (staging/raw/pyq/mppsc-specialist-2024-transcribed.json,
gitignored), draft/ai_assisted 0 verified. GS retired. Verbatim+attribution
takedown-ready. Raw PDFs not shipped."""
import importlib.util, json, os
spec = importlib.util.spec_from_file_location('bulk', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'import-pyq-bulk.py'))
bulk = importlib.util.module_from_spec(spec); spec.loader.exec_module(bulk)
make_q, write_shard = bulk.make_q, bulk.write_shard
SRC = ('official paper: https://mppsc.mp.gov.in/uploads/oldquestionpaper/Paper_General_Studies_And_Ayurved_2024_Dated_20_09_2026.pdf ; '
       'final key: https://mppsc.mp.gov.in/uploads/answer/Final_Answer_Key_Specialist_Ayurved_Exam_2024_Dated_07_10_2026.pdf')
items = json.load(open('staging/raw/pyq/mppsc-specialist-2024-transcribed.json', encoding='utf-8'))
assert len(items) == 150 and [i['q'] for i in items] == list(range(1, 151))
qs = []
for it in items:
    qno = it['q']; gs = qno <= 50
    q = make_q(f'Q.MPPSC.SPECIALIST.2024.{qno}', 'STATE_PSC', 2024, qno, it['prompt'], it['options'],
               'ABCD'.index(it['key_letter']), 'retired' if gs else 'draft', SRC,
               'MPPSC Specialist Ayurved Exam 2024 (Series A), exam 20-09-2026',
               'General Studies section (Q1-50); retired, excluded from default practice.' if gs else
               'Hindi-only Ayurveda section, vision-transcribed verbatim Devanagari, pending owner spot-check.',
               'Madhya Pradesh')
    q['language'] = it['lang']
    if gs: q['subject'] = 'modern-psm-research'; q['grantha'] = 'modern'
    q['explanation'] = 'Answer per official MPPSC final answer key dated 07-10-2026 (SET-A); explanation pending review.'
    qs.append(q)
write_shard('state-psc', 'mppsc-specialist-ayurved-2024',
  'MPPSC Specialist Ayurved 2024 PYQs (Official Paper + Final Key, Draft)',
  'MPPSC Specialist Ayurved Exam 2024 Series A (exam 20-09-2026): Q1-50 General Studies English retired, Q51-150 Ayurveda Hindi-only vision-transcribed verbatim Devanagari draft. Official final key 07-10-2026 SET-A. Owner decision verbatim+attribution takedown-ready. Draft/ai_assisted, 0 verified, explanations pending, subject tags keyword-draft weak for Hindi. Raw PDFs not shipped. ' + SRC, qs)
