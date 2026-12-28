#!/usr/bin/env python3
"""Mizoram MPSC AYUSH PYQ importer.
Grade-III MHS (AYUSH) 2023 Ayurveda Papers I-III (100Q ea, scanned,
OCR+vision proofed) with final key 14-11-2023 as corrected by corrigendum
21-12-2023 (Papers I-II); Jr Grade MHS 2025 Ayurveda Paper-III (100Q, text
layer) with final key 17-10-2025 (Q73 dual A&D -> disputed). Compensated (*)
retired; Grade-III Paper-III Q76-100 aptitude/figure retired. Transcriptions
in staging/raw/pyq/mizoram-*-transcribed.json (gitignored).
Draft/ai_assisted 0 verified, verbatim+attribution takedown-ready."""
import importlib.util, json, os
spec = importlib.util.spec_from_file_location('bulk', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'import-pyq-bulk.py'))
bulk = importlib.util.module_from_spec(spec); spec.loader.exec_module(bulk)
make_q, write_shard = bulk.make_q, bulk.write_shard
BASE = 'https://mpsc.mizoram.gov.in'
def build(items, code, year, paper_label, src, key_label, retire_from=None):
    qs = []
    for it in items:
        qno, key = it['q'], it['key_letter']
        dual = len(key) == 2 and key != '**'
        comp = key == '*'
        apt = retire_from is not None and qno >= retire_from
        status = 'disputed' if dual else 'retired' if (comp or apt) else 'draft'
        note = it.get('note')
        if comp: note = ((note + ' ') if note else '') + 'Compensated in official final key (*); retired, excluded from default practice.'
        if apt: note = ((note + ' ') if note else '') + 'Aptitude/reasoning section; retired, excluded from default practice.'
        if dual: note = ((note + ' ') if note else '') + f'Dual answer ({key[0]} & {key[1]}) in official final key; disputed, excluded from default practice.'
        q = make_q(f'Q.MIZORAM.{code}.{year}.{qno}', 'STATE_PSC', year, qno, it['prompt'], it['options'],
                   0 if comp else 'ABCD'.index(key[0]), status, src, paper_label, note, 'Mizoram')
        if apt: q['subject'] = 'modern-psm-research'; q['grantha'] = 'modern'
        q['explanation'] = f'Answer per official Mizoram MPSC {key_label}; explanation pending review.'
        qs.append(q)
    return qs
g3 = json.load(open('staging/raw/pyq/mizoram-grade3-2023-transcribed.json', encoding='utf-8'))
for n in (1, 2, 3):
    src = f'official papers+keys: {BASE} (Grade-III MHS AYUSH 2023 Ayurveda Paper-{["I","II","III"][n-1]}; final key 14-11-2023' + (', corrigendum 21-12-2023)' if n < 3 else ')')
    qs = build(g3[f'paper{n}'], f'GRADE3.P{n}', 2023,
               f'Mizoram Grade-III MHS (AYUSH) 2023 Ayurveda Paper-{["I","II","III"][n-1]}', src,
               'final answer key 14-11-2023' + (' as corrected by corrigendum 21-12-2023' if n < 3 else ''),
               retire_from=76 if n == 3 else None)
    write_shard('state-psc', f'mizoram-grade3-ayurveda-paper{n}-2023',
      f'Mizoram Grade-III Ayurveda Paper-{["I","II","III"][n-1]} 2023 PYQs (Official Paper + Final Key, Draft)',
      f'Verbatim Mizoram MPSC Grade-III MHS (AYUSH Sub-Cadre) 2023 Ayurveda Technical Paper-{["I","II","III"][n-1]} (100Q, OCR+vision proofed from scanned official paper) joined to official final key 14-11-2023' + (' as corrected by corrigendum 21-12-2023 (supersedes Papers I-II)' if n < 3 else '') + '. Compensated (*) retired' + ('; Q76-100 aptitude/figure retired' if n == 3 else '') + '. Owner decision verbatim+attribution takedown-ready. Draft/ai_assisted, 0 verified, explanations pending. Raw PDFs not shipped. ' + src, qs)
jr = json.load(open('staging/raw/pyq/mizoram-jr2025-transcribed.json', encoding='utf-8'))
src = f'official paper+key: {BASE} (Jr Grade MHS AYUSH 2025 Ayurveda Paper-III; final key 17-10-2025)'
qs = build(jr, 'JR.P3', 2025, 'Mizoram Jr Grade MHS (AYUSH) 2025 Ayurveda Paper-III', src, 'final answer key 17-10-2025')
write_shard('state-psc', 'mizoram-jr-ayurveda-paper3-2025',
  'Mizoram Jr Grade Ayurveda Paper-III 2025 PYQs (Official Paper + Final Key, Draft)',
  'Verbatim Mizoram MPSC Junior Grade MHS (Combined) AYUSH 2025 Ayurveda Technical Paper-III (100Q, exam Sep 2025) joined to official final key 17-10-2025; Q73 dual A&D disputed. Paper typos preserved. Owner decision verbatim+attribution takedown-ready. Draft/ai_assisted, 0 verified, explanations pending. Raw PDFs not shipped. ' + src, qs)
