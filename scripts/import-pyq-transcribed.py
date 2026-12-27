#!/usr/bin/env python3
"""Build qbank shards from vision-transcribed PYQ JSON in staging/raw/pyq/.

1. Kerala PSC AP (DA Reservation) 2023 x4: official FINAL ANSWER KEY PDFs are
   scanned-image only (no text layer); questions/options/answers vision-
   transcribed from the official keralapsc.gov.in PDFs. Draft/ai_assisted.
2. AIAPGET 2019 Ayurveda (100 Q): no official final key is publicly archived
   (hard search 2026-12-27). Owner decision: import provisional as-is flagged.
   BUT the only circulating provisional letter key mismatches the printed
   Set A paper on ~51/100 questions (option order differs - NTA CBT keys are
   by Option ID, letters do not transfer across sets), so every question is
   landed status=disputed (excluded from default practice) with provisional
   provenance + per-question mismatch notes, never as a trusted draft answer.
"""
import importlib.util, json, os
spec = importlib.util.spec_from_file_location(
    'bulk', os.path.join(os.path.dirname(__file__), 'import-pyq-bulk.py'))
bulk = importlib.util.module_from_spec(spec); spec.loader.exec_module(bulk)
make_q, write_shard = bulk.make_q, bulk.write_shard
ST = 'staging/raw/pyq'

DA = [
 ('kerala-ap-shalya-2023-da', 'shalya-tantra', 'Assistant Professor in Shalya Tantra (DA Reservation)',
  '46/2023/OL', '115/2021', '15-03-2023',
  'https://keralapsc.gov.in/sites/default/files/2023-03/final_answer_key__asst__professor_shalyatantra.pdf',
  f'{ST}/transcribed-kerala-da-shalya-2023.json'),
 ('kerala-ap-dravyaguna-2023-da', 'dravyaguna', 'Assistant Professor in Dravyaguna (DA Reservation)',
  '47/2023/OL', '118/2021', '15-03-2023',
  'http://www.keralapsc.gov.in/sites/default/files/2023-03/fky-47-23.pdf',
  f'{ST}/transcribed-kerala-da-dravyaguna-2023.json'),
 ('kerala-ap-swastha-2023-da', 'swasthavritta', 'Assistant Professor in Swasthavritha (DA Reservation)',
  '49/2023/OL', '119/2021', '17-03-2023',
  'https://keralapsc.gov.in/sites/default/files/2023-03/final_answer_key_0.pdf',
  f'{ST}/transcribed-kerala-da-swastha-2023.json'),
 ('kerala-ap-kayachikitsa-2023-da', 'kayachikitsa', 'Assistant Professor in Kayachikitsa (DA Reservation)',
  '50/2023/OL', '120/2021', '17-03-2023',
  'http://www.keralapsc.gov.in/sites/default/files/2023-03/final_answer_key.pdf',
  f'{ST}/transcribed-kerala-da-kayachikitsa-2023.json'),
]

for slug, subj, label, code, cat, test_date, url, tfile in DA:
    rows = json.load(open(tfile, encoding='utf-8'))
    assert [r['q_no'] for r in rows] == list(range(1, 101)), slug
    paper_label = (f'Kerala PSC {label} - Ayurveda Medical Education, Question Paper Code '
                   f'{code}, Cat. {cat}, test {test_date}, Alphacode A (online exam; official '
                   f'final answer key PDF embeds questions, options and correct answers - '
                   f'scanned-image PDF, vision-transcribed, no separate paper PDF)')
    src = f'paper: {url} ; final key: {url}'
    qs = []
    for r in rows:
        assert len(r['options']) == 4 and all(r['options']), (slug, r['q_no'])
        qid = f'Q.KERALAPSC.{slug.removeprefix("kerala-").upper().replace("-", ".")}.{r["q_no"]}'
        note = r.get('note')
        if r['status'] == 'retired':
            note = ('Question Cancelled in official final key; retired, excluded from '
                    'default practice.' + (f' {note}' if note else ''))
        q = make_q(qid, 'STATE_PSC', 2023, r['q_no'], r['prompt'], r['options'],
                   r['correct_index'], r['status'], src, paper_label, note,
                   state_psc_tag='Kerala')
        q['subject'] = subj; q['grantha'] = None
        qs.append(q)
    write_shard('state-psc', slug,
        f'Kerala PSC 2023 · {label} PYQs (Official Final Key, Draft)',
        f'Verbatim Kerala PSC {label} 2023 questions (English, Alphacode A) vision-transcribed '
        f'from the official keralapsc.gov.in FINAL ANSWER KEY PDF (scanned-image PDF, no text '
        f'layer), which embeds questions, options and correct answers (no separate paper PDF). '
        f'Question Cancelled retired, excluded from default practice. Subject tag = paper subject '
        f'(AI-assigned, draft). Owner decision verbatim+attribution takedown-ready. '
        f'Draft/ai_assisted, explanations pending. Raw PDFs not shipped. ' + src, qs)

# --- AIAPGET 2019 provisional, disputed ---
PROV_KEY = ('1C 2C 3D 4D 5C 6D 7A 8D 9A 10A 11B 12C 13B 14D 15A 16B 17C 18A 19A 20B '
            '21A 22B 23A 24D 25B 26C 27A 28C 29A 30C 31A 32C 33C 34B 35D 36D 37B 38A '
            '39A 40D 41A 42D 43A 44C 45B 46D 47B 48D 49B 50B 51A 52C 53A 54B 55C 56C '
            '57A 58C 59A 60C 61B 62A 63B 64A 65D 66A 67A 68B 69D 70B 71C 72B 73B 74C '
            '75D 76A 77B 78C 79A 80B 81C 82B 83A 84C 85A 86A 87C 88A 89B 90C 91B 92B '
            '93B 94C 95A 96B 97D 98B 99A 100A')
key = {int(t[:-1]): t[-1] for t in PROV_KEY.split()}
assert sorted(key) == list(range(1, 101))
rows = []
for a, b in [(1, 25), (26, 50), (51, 75), (76, 100)]:
    rows += json.load(open(f'{ST}/transcribed-2019-q{a}-{b}.json', encoding='utf-8'))
assert [r['q_no'] for r in rows] == list(range(1, 101))
paper_url = 'https://files.freshersnow.com/wp-content/uploads/2022/04/AIAPGET-Ayurveda-Model-Paper.pdf'
key_url = 'https://www.scribd.com/document/425581816/aiapget-2018'
notice_url = 'https://nta.ac.in/Download/Notice/20190719100900.pdf'
src = f'paper (mirror of NTA print): {paper_url} ; provisional key (mirror): {key_url} ; NTA key-challenge notice: {notice_url}'
paper_label = ('AIAPGET-2019 Ayurveda Shift 2 SET A (14 Jul 2019, NTA); PROVISIONAL key only - '
               'no official final key publicly archived; circulating provisional letter key '
               'mismatches this printed set on ~51/100 questions (option-order/set mismatch), '
               'so all questions disputed/excluded pending a verifiable final key')
PROV = ('PROVISIONAL key provenance: no official final answer key for AIAPGET 2019 is publicly '
        'archived (hard search 2026-12-27; NTA served key+responses only via candidate login '
        '18-20 Jul 2019). Answer shown is the circulating provisional letter key as-is per owner '
        'decision 2026-12-27, BUT it mismatches this printed Set A paper on ~51/100 questions - '
        'letters do not transfer across NTA CBT sets (keys are by Option ID). Status disputed: '
        'excluded from default practice until a verifiable final key is found. Do not trust '
        'correct_index.')
qs = []
for r in rows:
    n = r['q_no']
    assert len(r['options']) == 4 and all(r['options']), n
    note = PROV + (f' Transcription/key note: {r["note"]}' if r.get('note') else '')
    q = make_q(f'Q.AIAPGET.2019.{r["question_id"]}', 'AIAPGET', 2019, n, r['prompt'],
               r['options'], 'ABCD'.index(key[n]), 'disputed', src, paper_label, note)
    q['explanation'] = ('PROVISIONAL key only, set-mismatched (~51/100 obviously wrong against '
                        'this printed set); disputed and excluded from default practice pending '
                        'a verifiable official final key. Explanation pending review.')
    qs.append(q)
write_shard('aiapget', 'pyq-2019',
    'AIAPGET 2019 Ayurveda PYQs (Provisional Key Only - Disputed, Excluded)',
    'Verbatim AIAPGET-2019 Ayurveda Shift 2 SET A questions (English; Hindi printed alongside '
    'in source, not transcribed) vision-transcribed from a mirror of the NTA print. No official '
    'final answer key is publicly archived (hard search 2026-12-27); the only circulating '
    'provisional letter key mismatches this printed set on ~51/100 questions, so ALL 100 are '
    'status=disputed, excluded from default practice, correct_index provisional as-is per owner '
    'decision 2026-12-27 and NOT to be trusted. Subject tags AI-assigned keyword, draft. '
    'Verbatim+attribution takedown-ready. Raw PDFs not shipped. ' + src, qs)
print('done')
