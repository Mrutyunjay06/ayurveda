#!/usr/bin/env python3
"""Kerala PSC embedded answer-key PYQ importer.

Kerala PSC online-exam FINAL (or, where no final is published, PROVISIONAL)
ANSWER KEY PDFs embed question, options A-D and correct answer (or Question
Cancelled) in one official document, so paper and key are the same source
file. Owner decisions 2026-12-27: verbatim+attribution, takedown-ready,
draft/ai_assisted, cancelled -> retired (excluded from default practice),
explanations pending, raw PDFs staging only (gitignored), never shipped;
provisional keys acceptable where final unavailable, flagged per question
(owner: only ~4-5 answers typically change after objections).

Usage: python3 scripts/import-pyq-kerala-embedded.py [slug ...]
Downloads each official PDF to staging/raw/pyq/ if absent, parses, asserts
100 questions numbered 1..100 with 4 non-empty options, writes one shard per
paper under data/qbank/state-psc/. Papers whose PDF has no text layer
(scanned image) fail loudly and are skipped with a report line.
"""
import importlib.util, os, re, subprocess, sys, urllib.request

spec = importlib.util.spec_from_file_location(
    'bulk', os.path.join(os.path.dirname(__file__), 'import-pyq-bulk.py'))
bulk = importlib.util.module_from_spec(spec); spec.loader.exec_module(bulk)
make_q, write_shard = bulk.make_q, bulk.write_shard
ST = 'staging/raw/pyq'

# slug, year, subject_override(or None=keyword), label, code, cat, test_date, url, key_type
PAPERS = [
 # --- AP Ayurveda 2022 (Alphacode A) ---
 ('kerala-ap-kaumarabhritya-2022',2022,'kaumarabhritya','Assistant Professor in Kaumarabhritya','7/2022/OL','112/2021','23-03-2022','https://www.keralapsc.gov.in/sites/default/files/2022-05/final_key_0.pdf','final'),
 ('kerala-ap-roganidan-2022',2022,'roga-nidana','Assistant Professor in Roganidan','8/2022/OL','113/2021','23-03-2022','https://keralapsc.gov.in/sites/default/files/2022-04/fkey.pdf','final'),
 ('kerala-ap-shalakya-2022',2022,'shalakya-tantra','Assistant Professor in Shalakaya Tantra','9/2022/OL','114/2021','24-03-2022','https://keralapsc.gov.in/sites/default/files/2022-05/final.pdf','final'),
 ('kerala-ap-shalya-2022',2022,'shalya-tantra','Assistant Professor in Shalya Tantra','10/2022/OL','115/2021','24-03-2022','https://keralapsc.gov.in/sites/default/files/2022-04/final_key.pdf','final'),
 ('kerala-ap-prasuti-2022',2022,'prasuti-tantra','Assistant Professor in Prasuti and Strirog','11/2022/OL','116/2021','25-03-2022','https://keralapsc.gov.in/sites/default/files/2022-04/key_1.pdf','final'),
 ('kerala-ap-agada-2022',2022,'agada-tantra','Assistant Professor in Agadatantra','12/2022/OL','117/2021','25-03-2022','https://keralapsc.gov.in/sites/default/files/2022-04/fkey_12-22.pdf','final'),
 ('kerala-ap-dravyaguna-2022',2022,'dravyaguna','Assistant Professor in Dravyaguna','13/2022/OL','118/2021','26-03-2022','https://www.keralapsc.gov.in/sites/default/files/2022-04/f-ky.pdf','final'),
 ('kerala-ap-swastha-2022',2022,'swasthavritta','Assistant Professor in Swastha Vrita','14/2022/OL','119/2021','26-03-2022','https://keralapsc.gov.in/sites/default/files/2022-04/fky_0.pdf','final'),
 ('kerala-ap-kayachikitsa-2022',2022,'kayachikitsa','Assistant Professor in Kayachikitsa','15/2022/OL','120/2021','27-03-2022','https://keralapsc.gov.in/sites/default/files/2022-05/final_key__asst_pro.pdf','final'),
 ('kerala-ap-kriya-2022',2022,'kriya-sharira','Assistant Professor in Kriya Sharir','16/2022/OL','121/2021','27-03-2022','https://keralapsc.gov.in/sites/default/files/2022-04/final_key__asst_pro.pdf','final'),
 ('kerala-ap-panchakarma-2022',2022,'panchakarma','Assistant Professor in Panchakarma (NCA-SC)','17/2022/OL','242/2021','30-03-2022','https://keralapsc.gov.in/sites/default/files/2022-04/final_key_0.pdf','final'),
 ('kerala-ap-rasashastra-2022',2022,'rasashastra-bhaishajya','Assistant Professor in Rasasasthra and Bhaishajyakalpana','18/2022/OL','344/2021','31-03-2022','https://keralapsc.gov.in/sites/default/files/2022-05/final_key_1.pdf','final'),
 ('kerala-ap-rachana-2022',2022,'rachana-sharira','Assistant Professor in Rachana Sharir','19/2022/OL','343/2021','31-03-2022','https://www.keralapsc.gov.in/sites/default/files/2022-05/final_key.pdf','final'),
 # --- AP Ayurveda 2023 ---
 ('kerala-ap-agada-2023',2023,'agada-tantra','Assistant Professor in Agadatantra and Vidhi Ayurveda','43/2023/OL','451/2022','26-05-2023','https://www.keralapsc.gov.in/sites/default/files/2023-07/fky-43-23.pdf','final'),
 ('kerala-ap-shalakya-2023',2023,'shalakya-tantra','Assistant Professor in Shalakya Tantra','44/2023/OL','452/2022','26-05-2023','https://keralapsc.gov.in/sites/default/files/2023-06/final_answer_key__asst__professor_shalakya_tantra.pdf','final'),
 ('kerala-ap-rasashastra-2023',2023,'rasashastra-bhaishajya','Assistant Professor in Rasasasthra and Bhaishajyakalpana','45/2023/OL','500/2022','26-05-2023','https://keralapsc.gov.in/sites/default/files/2023-06/final_answer_key__asst__professor_rasasastra_and_bhaish.pdf','final'),
 ('kerala-ap-prasuti-2023',2023,'prasuti-tantra','Assistant Professor in Prasuti and Strirog','46/2023/OL','502/2022','26-05-2023','https://keralapsc.gov.in/sites/default/files/2023-07/final_answer_key__asst__professor_prsauti_and_strirog.pdf','final'),
 ('kerala-ap-shalya-2023-da',2023,'shalya-tantra','Assistant Professor in Shalya Tantra (DA Reservation)','46/2023/OL','115/2021','15-03-2023','https://keralapsc.gov.in/sites/default/files/2023-03/final_answer_key__asst__professor_shalyatantra.pdf','final'),
 ('kerala-ap-dravyaguna-2023-da',2023,'dravyaguna','Assistant Professor in Dravyaguna (DA Reservation)','47/2023/OL','118/2021','15-03-2023','http://www.keralapsc.gov.in/sites/default/files/2023-03/fky-47-23.pdf','final'),
 ('kerala-ap-swastha-2023-da',2023,'swasthavritta','Assistant Professor in Swasthavritha (DA Reservation)','49/2023/OL','119/2021','17-03-2023','https://keralapsc.gov.in/sites/default/files/2023-03/final_answer_key_0.pdf','final'),
 ('kerala-ap-kayachikitsa-2023-da',2023,'kayachikitsa','Assistant Professor in Kayachikitsa (DA Reservation)','50/2023/OL','120/2021','17-03-2023','http://www.keralapsc.gov.in/sites/default/files/2023-03/final_answer_key.pdf','final'),
 # --- 2024 ---
 ('kerala-mo-visha-2024',2024,'agada-tantra','Medical Officer (Visha)','14/2024/OL','030/2023','14-02-2024','https://www.keralapsc.gov.in/sites/default/files/2024-04/Final%20Answer%20key-%20medical%20Officer%20Visha.pdf','final'),
 ('kerala-mo-panchakarma-2024',2024,'panchakarma','Medical Officer (Panchakarma)','42/2024/OL','631/2023','08-04-2024','https://keralapsc.gov.in/sites/default/files/2024-05/M.O%20pancha.pdf','final'),
 ('kerala-ap-panchakarma-2024',2024,'panchakarma','Assistant Professor in Panchakarma','47/2024/OL','566/2023','03-05-2024','https://keralapsc.gov.in/sites/default/files/2024-05/Final%20key%20Asst%20Proff%20Panchakarma.pdf','final'),
 ('kerala-ap-rachana-2024-nca',2024,'rachana-sharira','Assistant Professor in Rachana Sharir (NCA-LC/AI)','50/2024/OL','724/2023','07-05-2024','https://keralapsc.gov.in/sites/default/files/2024-05/Asst.%20Prof50.24.pdf','final'),
 ('kerala-research-officer-2024',2024,None,'Research Officer Ayurveda','108/2024/OL','629/2023','10-09-2024','https://keralapsc.gov.in/sites/default/files/2024-10/Final%20key%20Research%20%20Officer%20Ayurveda.pdf','final'),
 ('kerala-ap-samhita-2024',2024,'samhita-siddhanta','Assistant Professor in Samhita Sanskrit Siddhanta','123/2024/OL','029/2023','26-11-2024','https://keralapsc.gov.in/sites/default/files/2024-12/Final%20key%20123-2024%20OL.pdf','final'),
 # --- 2025 ---
 ('kerala-ap-dravyaguna-2025',2025,'dravyaguna','Assistant Professor in Dravyaguna','31/2025/OL','258/2024','27-03-2025','https://www.keralapsc.gov.in/sites/default/files/2025-04/31-2025-OL.pdf','final'),
 ('kerala-ap-rachana-2025',2025,'rachana-sharira','Assistant Professor in Rachana Sharir','60/2025/OL','487/2024','26-06-2025','https://keralapsc.gov.in/sites/default/files/2025-07/60-2025%20OL%20Final.pdf','final'),
 ('kerala-mo-marma-2023',2023,'shalya-tantra','Medical Officer (Marma) ISM','67/2023/OL','095/2022','06-06-2023','https://www.keralapsc.gov.in/sites/default/files/2023-08/final_answer_key__medical_officer_marma.pdf','final'),
 ('kerala-mo-netra-2025',2025,'shalakya-tantra','Medical Officer (NETRA) ISM','123/2025/OL','505/2024','06-11-2025','https://www.keralapsc.gov.in/sites/default/files/2025-12/123-2025%20Final.pdf','final'),
 ('kerala-mo-marma-2026',2026,'shalya-tantra','Medical Officer MARMA ISM','14/2026/OL','042/2025','23-01-2026','https://keralapsc.gov.in/sites/default/files/2026-02/14-2026%20Final%20OL.pdf','final'),
]

# Vision-verified fixes where PDF glyph layer drops option text (checked vs page image).
FIXES = {('kerala-ap-dravyaguna-2022', 14):
         ('Which of the following statements is/are true regarding Madanapala Nighantu? '
          'i. It introduced new materials like Aphiphena, Bhanga, Jayapala. '
          'ii. Balachatushtaya described. iii. 13 vargas are included. '
          'iv. The book was written in 14th Century.',
          ['i and iv are true', 'i and iii are true', 'i, ii and iii are true',
           'i, ii, iii and iv are true']),
         ('kerala-ap-samhita-2024', 50):
         ('Laghu Prashana Samskara can be given when the baby attains the age of _________ '
          'months as per Acharya Sushruta.', ['5th', '8th', '10th', '6th'])}

def clean(s):
    s = s.replace('�ℎ', 'th').replace('ℎ', 'h').replace('�', '')
    s = re.sub(r'\b(\d+) nerve th\b', r'\1th nerve', s)
    s = re.sub(r'\bthe th$', 'the', s)
    # superscript 'th' glyphs detach in pdftotext; reattach to their number
    s = re.sub(r'\bth (End of) (\d+)', r'\1 \2th', s)
    for _ in range(3):
        s = re.sub(r'\bth (\d+)\b', r'\1th', s)
    s = re.sub(r'\bth (\d+th)\b', r'\1', s)
    s = re.sub(r'(\d+) (chapter|pair|month|Month|day|century|nerve) th\b', r'\1th \2', s)
    s = re.sub(r'\b(\d+) to (\d+) (thoracic)', r'\1th to \2th \3', s)
    s = re.sub(r'(\d+)th and (\d+) (day|month)', r'\1th and \2th \3', s)
    s = re.sub(r'(\s+th)+$', '', s)
    s = re.sub(r'\s+', ' ', s).strip()
    s = re.sub(r'\s+([?.:,])', r'\1', s)
    return s

def parse(pdf_path, key_type, slug=None):
    txt = subprocess.check_output(['pdftotext', '-layout', pdf_path, '-'], text=True)
    head = re.sub(r'\s+', ' ', txt[:1500])
    assert f'{key_type.upper()} ANSWER KEY' in head.upper(), head[:300]
    t = re.sub(r'\s+', ' ', txt)
    parts = re.split(r'Question\s*(\d+)\s*:-', t)
    qs = {}
    for i in range(1, len(parts), 2):
        n = int(parts[i]); body = parts[i + 1]
        m = re.match(r'(.*?)\s*A:-(.*?)\s*B:-(.*?)\s*C:-(.*?)\s*D:-(.*?)\s*'
                     r'Correct Answer:-\s*(Option-([A-D])|Question Cancelled)', body)
        assert m, (n, body[:250])
        prompt, a, b, c, d, ans, letter = m.groups()
        opts = [clean(x) for x in (a, b, c, d)]
        if sum(bool(re.match(r'^\d+th nerve$', o)) for o in opts) >= 2:
            opts = [re.sub(r'^(\d+) nerve$', r'\1th nerve', o) for o in opts]
        qs[n] = (clean(prompt), opts, letter)
    for (fslug, fn), (fp, fo) in FIXES.items():
        if fslug == slug and fn in qs:
            qs[fn] = (fp, fo, qs[fn][2])
    assert sorted(qs) == list(range(1, 101)), sorted(qs)
    for n, (p, opts, letter) in qs.items():
        assert p and all(opts), (n, p, opts)
    return head, qs

PROV_NOTE = ('PROVISIONAL key: no final key published for this paper; answer per official '
             'provisional key as-is (owner decision 2026-12-27, ~4-5 answers may change '
             'after objections). Flagged provisional provenance.')

def import_paper(slug, year, subj_override, label, code, cat, test_date, url, key_type):
    os.makedirs(ST, exist_ok=True)
    pdf = f'{ST}/{slug}-{key_type}.pdf'
    if not os.path.exists(pdf):
        # keralapsc.gov.in 403s bare urllib; curl with browser headers works.
        subprocess.run(['curl', '-sL', '--fail',
                        '-A', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) '
                              'AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36',
                        '-H', 'Accept: application/pdf,*/*',
                        '-H', 'Referer: https://keralapsc.gov.in/answerkey_onlineexams',
                        '-o', pdf, url], check=True, timeout=120)
        import time; time.sleep(1)
    head, parsed = parse(pdf, key_type, slug)
    paper_label = (f'Kerala PSC {label} - Ayurveda Medical Education, Question Paper Code '
                   f'{code}, Cat. {cat}, test {test_date}, Alphacode A (online exam; official '
                   f'{key_type} answer key PDF embeds questions, options and correct answers '
                   f'- no separate paper PDF)')
    src = f'paper: {url} ; {key_type} key: {url}'
    qs = []
    for n in range(1, 101):
        prompt, opts, letter = parsed[n]
        if (slug, n) in FIXES:
            prompt, opts = FIXES[(slug, n)]
        qid = f'Q.KERALAPSC.{slug.removeprefix("kerala-").upper().replace("-", ".")}.{n}'
        if letter is None:
            note = f'Question Cancelled in official {key_type} key; retired, excluded from default practice.'
            if key_type == 'provisional':
                note += ' ' + PROV_NOTE
            q = make_q(qid, 'STATE_PSC', year, n, prompt, opts, 0, 'retired', src,
                       paper_label, note, state_psc_tag='Kerala')
        else:
            q = make_q(qid, 'STATE_PSC', year, n, prompt, opts, 'ABCD'.index(letter),
                       'draft', src, paper_label,
                       PROV_NOTE if key_type == 'provisional' else None,
                       state_psc_tag='Kerala')
        if key_type == 'provisional':
            q['explanation'] = (f'Answer per official PROVISIONAL key (STATE_PSC {year}); '
                                f'no final key published, flagged provisional; explanation pending review.')
        if subj_override:
            q['subject'] = subj_override
            q['grantha'] = None
        qs.append(q)
    write_shard('state-psc', slug,
        f'Kerala PSC {year} · {label} PYQs (Official {key_type.title()} Key, Draft)',
        f'Verbatim Kerala PSC {label} {year} questions (English, Alphacode A) from the official '
        f'keralapsc.gov.in {key_type.upper()} ANSWER KEY PDF, which embeds questions, options and '
        f'correct answers (no separate paper PDF).'
        + (' PROVISIONAL key - no final key published; flagged per question (owner decision '
           '2026-12-27).' if key_type == 'provisional' else '')
        + f' Question Cancelled retired, excluded from default practice. Subject tag = paper '
        f'subject (AI-assigned, draft) unless mixed paper keyword-tagged. Owner decision '
        f'verbatim+attribution takedown-ready. Draft/ai_assisted, explanations pending. '
        f'Raw PDFs not shipped. ' + src, qs)
    return head

if __name__ == '__main__':
    want = sys.argv[1:]
    failed = []
    for row in PAPERS:
        if want and row[0] not in want:
            continue
        try:
            head = import_paper(*row)
            print('HEADER:', row[0], head[:200])
        except Exception as e:
            failed.append(row[0])
            print('FAILED:', row[0], repr(e)[:300])
    print('FAILED_PAPERS:', failed)
