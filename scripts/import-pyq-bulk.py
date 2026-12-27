#!/usr/bin/env python3
"""Bulk PYQ importer: AIAPGET 2020 (text) + transcribed 2022/2024/2025 + UPSC 2024.
Owner decision 2026-12-27 verbatim+attribution takedown-ready. Raw PDFs staging only.
Keys parsed from staging key PDFs text; transcribed JSON from vision pass (draft).
Dropped -> retired, dual -> disputed, both excluded default practice.
"""
import re, json, collections, subprocess, os
ST='staging/raw/pyq'
def pdftext(f):
    out='/tmp/'+os.path.basename(f)+'.txt'
    subprocess.run(['pdftotext','-layout',f'{ST}/{f}',out],check=True)
    return open(out,encoding='utf-8').read()
DEV=re.compile(r'[\u0900-\u097F]')
def clean_en(s,is_option=False):
    lines=[]
    for ln in s.split('\n'):
        ln=ln.strip()
        if not ln: continue
        dev=len(DEV.findall(ln)); lat=len(re.findall(r'[A-Za-z]',ln))
        if dev and '/' in ln:
            keep=[p.strip() for p in ln.split('/') if len(re.findall(r'[A-Za-z0-9]',p))>=len(DEV.findall(p))]
            if keep: ln='/'.join(keep)
            dev=len(DEV.findall(ln)); lat=len(re.findall(r'[A-Za-z]',ln))
        if dev and lat==0:
            if is_option or '।' in ln or '॥' in ln: lines.append(re.sub(r'\s+',' ',ln))
            continue
        if dev:
            if lat/(lat+dev)<0.30: continue
            ln=DEV.sub(' ',ln)
        ln=re.sub(r'\(\s*\)','',ln); ln=re.sub(r'\s+',' ',ln).strip(' /')
        ln=re.sub(r'\s+([?.:,])',r'\1',ln)
        if ln and re.search(r'[A-Za-z0-9]',ln): lines.append(ln)
    out=[]
    for l in lines:
        if l not in out: out.append(l)
    return ' '.join(out).strip()

SUBJ=[
 ('modern-psm-research',r'\b(virus|bacteria|vaccine|epidemi|research|statistics|sample|hypothesis|p-value|who\b|national health|programme|malaria|tuberculosis|hiv|diabetes mellitus type|hypertension guideline|antibiotic|pharmacolog|anatomy of|nerve|artery|muscle|bone fracture x-ray|ecg|mri|ct scan)\b'),
 ('shalakya-tantra',r'\b(eye|netra|akshi|karna|nasa|shiro|mukha roga|dant|jihva|kantha|ear|nose|throat|retina|glaucoma|cataract|sinus|tonsil|contact lens|drishti|timira|linganasha|pratishyaya|karnashula|badhirya)\b'),
 ('shalya-tantra',r'\b(vrana|shalya|kshara|agnikarma|raktamokshana|jalauka|bhagna|arsha|bhagandara|parikartika|gudagata|mutraghata|ashmari|shastra|surgery|surgical|abscess|fistula|haemorrhoid|hemorrhoid|fissure|hernia|appendic|wound|ulcer|bleeding|bandha|seevana|chedana|bhedana|lekhana|vedhana|visravana|aharana|eshana)\b'),
 ('prasuti-tantra',r'\b(garbha|prasava|yonivyapada|yoni|artava|stri roga|pregnan|labour|labor|uter|ovary|menstrual|amenorr|dysmenorr|leucorr|shwetapradara|raktapradara|vandhyatva|infertility|placenta|puerper|sutika|rajah|pushpa netra|uttara basti)\b'),
 ('kaumarabhritya',r'\b(bala roga|kaumara|child|infant|newborn|neonatal|balagraha|kashyapa|vedanadhyaya|danta|stanya|kshira|breast milk|vaccination schedule|growth|milestone|phalaprashana|annaprashana|leha.*child)\b'),
 ('panchakarma',r'\b(panchakarma|vamana|virechana|basti|nasya|snehana|swedana|sneha matra|shodhana|sansarjana|vyapada.*basti|niruha|anuvasana|shirodhara|pizhichil|udvartana)\b'),
 ('agada-tantra',r'\b(visha|poison|agada|dushi|gara visha|snake|scorpion|dog bite|rabies|postmortem|forensic|medico|hanging|drowning|opium|arsenic|lead poison|deliriant|alkaloid poison)\b'),
 ('rasashastra-bhaishajya',r'\b(rasa|bhasma|parada|mercury|shodhana.*dravya|marana|musha|puta|khalva|rasashala|rasa ratna|rasendra|kajjali|abhraka|swarna|rajata|tamra|loha bhasma|vanga|naga bhasma|yashada|gandhaka|hartala|manahshila|kupilu|vatsanabha|bhaishajya kalpana|kwatha|churna|vati|gutika|taila kalpana|ghrita kalpana|asava|arishta|avaleha|paka|tandulodaka|dashanga|nishchandra|pizer)\b'),
 ('dravyaguna',r'\b(dravya|nighantu|synonym|paryaya|pratinidhi|agrya|rasa panchaka|guna karma|vipaka|virya|prabhava|haritaki|amalaki|bibhitaki|ashwagandha|shatavari|guduchi|brahmi|bhavaprakash.*dravya|weight of.*fruit|mishraka|varga)\b'),
 ('swasthavritta',r'\b(swasthavritta|dinacharya|ritucharya|ritu|ayana|yoga|asana|pranayama|suryanamaskara|ahara|diet|nidra|brahmacharya|vegadharana|dhupana|fumigation|water purification|janapada|epidemic|vyayama|abhyanga|ushna jala|ambu)\b'),
 ('roga-nidana',r'\b(nidana|purva rupa|purvarupa|rupa|upashaya|samprapti|dosha.*vitiat|madhava|arishta lakshana|indriya sthana|prognosis|sadhya|asadhya|vyadhi|roga.*lakshana)\b'),
 ('rachana-sharira',r'\b(rachana|sharira rachana|sira|dhamani|srotas|marma|asthi|sandhi|peshi|snayu|kalaa|garbha sharir|embryolog|anatomical|round ligament|carpel|carpal)\b'),
 ('kriya-sharira',r'\b(kriya|dosha|dhatu|mala|agni|prakriti|ojas|hormone|secretin|physiolog|indriyartha|sannikarsha|guna.*vayu|tridosha|sapta dhatu|upadhatu)\b'),
 ('kayachikitsa',r'\b(kayachikitsa|jwara|atisara|grahani|arsha.*chikitsa|panduroga|pandu|kamala|prameha|madhumeha|kushtha|vatarakta|amavata|sandhivata|pakshaghata|unmada|apasmara|shvasa|kasa|hikka|chardi|aruchi|ajeerna|visuchika|shotha|udar|gulma|hridroga|mutrakrichra|chikitsa sutra|leha|ghrita.*indicated|anupana)\b'),
 ('samhita-siddhanta',r'\b(siddhanta|tika|commentary|author of|darshana|nyaya|vaisheshika|samkhya|pithara|padartha|pramana|tantrayukti|sanskrit|samasa|dhatu.*lakara|bahuvachan|grammar|shloka|adhyaya.*charak)\b'),
]
def subject_for(prompt,options):
    t=(prompt+' '+' '.join(options)).lower()
    best=None;score=0
    for name,pat in SUBJ:
        s=len(re.findall(pat,t))
        if s>score: score=s;best=name
    return best or 'samhita-siddhanta'

def make_q(qid,exam,year,qno,prompt,options,correct,status,source_ref,paper,note=None,state_psc_tag=None):
    subj=subject_for(prompt,options)
    return {'id':qid,'exam_tracks':[exam],'grantha':'modern' if subj=='modern-psm-research' else None,
    'sthana':None,'adhyaya':None,'subject':subj,'question_type':'pyq','year':year,'state_psc_tag':state_psc_tag,
    'shloka_refs':[],'prompt':prompt,'options':options,'correct_index':correct,
    'explanation':f'Answer per official final key ({exam} {year}); explanation pending review.',
    'tika_note':note,'verification_status':'ai_assisted','revision':1,'origin':'ai_assisted',
    'status':status,'reviewer':None,'reviewed_at':None,'source_ref':source_ref,'language':'en',
    'pyq_kind':'official','pyq_occurrences':[{'exam':exam,'year':year,'paper':paper,'q_no':qno,'kind':'official','source_ref':source_ref}]}

def write_shard(exam,subject,title,note,questions):
    shard={'schema_version':'1.0.0','exam':exam,'subject':subject,'title':title,'source_note':note,
    'verification_status':'ai_assisted','updated_at':'2026-12-27T00:00:00Z','questions':questions}
    out=f'data/qbank/{exam}/{subject}.json'
    json.dump(shard,open(out,'w',encoding='utf-8'),ensure_ascii=False,indent=2)
    print(out,len(questions),collections.Counter(q['status'] for q in questions),collections.Counter(q['subject'] for q in questions))

# ---- 2020 text ----
def import2020():
    paper='https://nta.ac.in/Download/ExamPaper/Paper_20201111094927.pdf'
    keyu='https://nta.ac.in/Download/Notice/Notice_20201103102126.pdf'
    src=f'paper: {paper} ; final key: {keyu}'
    txt=pdftext('aiapget-2020-ayurveda-paper-nta.pdf').replace('\f','\n')
    ktxt=pdftext('aiapget-2020-final-key-nta.pdf')
    # Ayurveda key first page entries
    key={}
    for m in re.finditer(r'\b(\d{3})\s+(-Droped-|\d{3,4}(?:\s*,\s*\d{3,4})?)',ktxt):
        qid=int(m.group(1))
        if qid not in key: key[qid]=m.group(2)
    parts=re.split(r'\[Question ID = (\d+)\]',txt)
    segs=[(int(parts[i]),parts[i+1]) for i in range(1,len(parts),2)]
    stems={}; options={}; qnos={}
    # first stem
    m=re.search(r'\n1\)\s*(.*)',parts[0],re.S); stems[segs[0][0]]=m.group(1); qnos[segs[0][0]]=1
    for idx,(qid,after) in enumerate(segs):
        opts=re.findall(r'(?:^|\n)\s*([1-4])\.\s*(.*?)\[Option ID = (\d+)\]',after,re.S)
        options[qid]=[(clean_en(t,True),int(o)) for n,t,o in opts]
        if idx+1<len(segs):
            tail=re.split(r'\[Option ID = \d+\]',after)[-1]
            mm=re.search(r'\n(\d+)\)\s*(.*)',tail,re.S)
            if mm: qnos[segs[idx+1][0]]=int(mm.group(1)); stems[segs[idx+1][0]]=mm.group(2)
    qs=[]
    for qid,after in segs:
        qno=qnos[qid]; stem=clean_en(stems[qid]); opts=options[qid]
        assert len(opts)==4 and stem and all(o[0] for o in opts),(qno,qid,stem,opts)
        k=key[qid]
        if 'Drop' in k:
            qs.append(make_q(f'Q.AIAPGET.2020.{qid}','AIAPGET',2020,qno,stem,[o[0] for o in opts],0,'retired',src,'AIAPGET-2020 Ayurveda (28 Sep 2020)','Dropped in official final key; retired, excluded from default practice.'))
        else:
            oids=[o[1] for o in opts]; correct=oids.index(int(k))
            qs.append(make_q(f'Q.AIAPGET.2020.{qid}','AIAPGET',2020,qno,stem,[o[0] for o in opts],correct,'draft',src,'AIAPGET-2020 Ayurveda (28 Sep 2020)'))
    qs.sort(key=lambda q:q['pyq_occurrences'][0]['q_no'])
    assert [q['pyq_occurrences'][0]['q_no'] for q in qs]==list(range(1,121))
    write_shard('aiapget','pyq-2020','AIAPGET 2020 · Ayurveda PYQs (Official Paper + Final Key, Draft)',
      'Verbatim AIAPGET 2020 Ayurveda questions (English) joined from official NTA final key by Question/Option ID. 8 dropped retired. Owner decision verbatim+attribution takedown-ready. Draft/ai_assisted, explanations pending. Raw PDFs not shipped. '+src,qs)



def load_transcribed(files):
    out={}
    for f in files:
        d=json.load(open(f'{ST}/{f}',encoding='utf-8'))
        items=d['questions'] if isinstance(d,dict) else d
        for it in items:
            qno=it.get('q_no') or it.get('number') or it.get('q') or it.get('n')
            prompt=it.get('prompt') or it.get('question') or it.get('stem')
            opts=it['options']
            if isinstance(opts,dict): opts=[opts[k] for k in sorted(opts)]
            note=it.get('note') or it.get('uncertainty_notes') or ''
            unc=it.get('uncertain')
            if unc: note=(note+' Uncertain transcription: '+str(unc)).strip()
            out[int(qno)]=(prompt,opts,note or None)
    return out

def import_transcribed(year,paper_url,key_url,keyfile,files,qid_base,oid_mode,paper_label):
    src=f'paper: {paper_url} ; final key: {key_url}'
    tr=load_transcribed(files); assert len(tr)==120, (year,len(tr))
    ktxt=pdftext(keyfile)
    # first page only approx: Ayurveda entries are first occurrences
    key={}
    if year==2022:
        for m in re.finditer(r'\b(\d{1,3})\s+(Drop|\d{1,3}(?:\s*,\s*\d{1,3})?)\b',ktxt):
            q=int(m.group(1))
            if 1<=q<=120 and q not in key: key[q]=m.group(2).replace(' ','')
    elif year==2024:
        for m in re.finditer(r'\b(133327\d{3})\s+(Dropped|[\d,&]+)',ktxt):
            q=int(m.group(1))-133327240
            if 1<=q<=120 and q not in key: key[q]=m.group(2)
    elif year==2025:
        ktxt2=re.sub(r'(\d),\s*\n\s*(\d)(?=\s)',r'\1,\2',ktxt)
        for m in re.finditer(r'\b(4\d{3})\s+([\d,]+)',ktxt2):
            q=int(m.group(1))-4000
            if 1<=q<=120 and q not in key: key[q]=m.group(2).strip(',')
    if year==2025: key.update({3:'1,2',13:'3,4',59:'1,3'})  # duals wrap columns in key PDF, verified vs AglaSem viewer
    assert len(key)==120,(year,len(key),sorted(set(range(1,121))-set(key)))
    qs=[]
    for qno in range(1,121):
        prompt,opts,note=tr[qno]; k=key[qno]
        qid=qid_base+qno if year!=2022 else qno
        if 'Drop' in k:
            qs.append(make_q(f'Q.AIAPGET.{year}.{qid}','AIAPGET',year,qno,prompt,opts,0,'retired',src,paper_label,((note+' ') if note else '')+'Dropped in official final key; retired, excluded default.'))
        else:
            vals=[int(x) for x in re.split(r'[,&]',k) if x]
            if oid_mode=='oid': idx=[(v-1)%4 for v in vals]
            else: idx=[v-1 for v in vals]
            dual=len(vals)>1
            n=note
            if dual: n=((n+' ') if n else '')+f'Dual correct options in official final key ({vals}); disputed, excluded default.'
            qs.append(make_q(f'Q.AIAPGET.{year}.{qid}','AIAPGET',year,qno,prompt,opts,idx[0],'disputed' if dual else 'draft',src,paper_label,n))
    write_shard('aiapget',f'pyq-{year}',f'AIAPGET {year} · Ayurveda PYQs (Official Paper + Final Key, Draft)',
      f'Verbatim AIAPGET {year} Ayurveda questions (English, vision-transcribed from official paper images, draft) joined from official final key. Dropped retired, dual disputed. Owner decision verbatim+attribution takedown-ready. Explanations pending. Raw PDFs not shipped. '+src,qs)

def import_upsc2024():
    paper='https://www.upsc.gov.in/uploads/2026/06/QP-24040725113.pdf'
    keyu='https://www.upsc.gov.in/uploads/2026/06/RTAnsKey-40-MedicalOfficerAyurvedaMCD-2024-04082026.pdf'
    src=f'paper: {paper} ; answer key: {keyu}'
    tr=load_transcribed(['transcribed-upsc2024-q1-75.json','transcribed-upsc2024-q76-150.json'])
    assert len(tr)==150,len(tr)
    key=json.load(open(f'{ST}/upsc2024-key.json'))
    qs=[]
    for qno in range(1,151):
        prompt,opts,note=tr[qno]
        qs.append(make_q(f'Q.UPSC.2024.{qno}','UPSC',2024,qno,prompt,opts,'ABCD'.index(key[str(qno)]),'draft',src,'UPSC RT 2024 Medical Officer (Ayurveda) MCD Series A (22 Dec 2024)',note))
    write_shard('upsc','pyq-2024-rt-ayurveda','UPSC RT 2024 · Medical Officer (Ayurveda) PYQs (Official Paper + Key, Draft)',
      'Verbatim UPSC Recruitment Test 2024 Medical Officer (Ayurveda) MCD Series A questions (English, vision-transcribed from official scanned booklet, draft) joined from official UPSC answer key Series A. No dropped. Owner decision verbatim+attribution takedown-ready. Explanations pending. Raw PDFs not shipped. '+src,qs)

def import_staged(fname,exam,year,id_prefix,shard_exam,shard_subject,title,source_note,state_psc_tag=None):
    d=json.load(open(f'{ST}/{fname}',encoding='utf-8'))
    s=d['source']; src=f"paper: {s['paper_url']} ; final key: {s['key_url']}"
    items=d['questions']; assert len(items) in (100,120),(fname,len(items))
    qs=[]
    for it in items:
        qid=it.get('question_id') or it['q_no']
        note=it.get('note')
        if it['status']=='retired':
            note=((note+' ') if note else '')+'Cancelled/deleted/dropped in official final key; retired, excluded from default practice.'
        elif it['status']=='disputed':
            note=((note+' ') if note else '')+'Dual correct options in official final key; disputed, excluded from default practice.'
        qs.append(make_q(f'{id_prefix}.{qid}',exam,year,it['q_no'],it['prompt'],it['options'],it['correct_index'],it['status'],src,s['paper_label'],note,state_psc_tag))
    assert [q['pyq_occurrences'][0]['q_no'] for q in qs]==list(range(1,len(qs)+1))
    write_shard(shard_exam,shard_subject,title,source_note+' '+src,qs)

def import2023():
    import_staged('transcribed-2023.json','AIAPGET',2023,'Q.AIAPGET.2023','aiapget','pyq-2023',
      'AIAPGET 2023 · Ayurveda PYQs (Official Final Key, Draft)',
      'Verbatim AIAPGET 2023 Ayurveda questions (English, vision-transcribed from mirror-of-official NTA paper cross-checked by Question/Option ID against AglaSem viewer) joined from official NTA final answer key. 120 draft, 0 disputed, 0 retired. Owner decision verbatim+attribution takedown-ready. Draft/ai_assisted, explanations pending. Raw PDFs not shipped.')

def import_kerala(year):
    import_staged(f'transcribed-kerala-{year}.json','STATE_PSC',year,f'Q.KERALAPSC.{year}','state-psc',f'kerala-pyq-{year}',
      f'Kerala PSC {year} · Medical Officer (Ayurveda) PYQs (Official Paper + Final Key, Draft)',
      f'Verbatim Kerala PSC Medical Officer (Ayurveda) {year} questions (English, Alphacode A) from official keralapsc.gov.in paper joined to official final/revised-final answer key. Cancelled/deleted retired, excluded from default practice. Owner decision verbatim+attribution takedown-ready. Draft/ai_assisted, explanations pending. Raw PDFs not shipped.',
      state_psc_tag='Kerala')

if __name__=='__main__':
    import sys
    if len(sys.argv)>1:
        for arg in sys.argv[1:]:
            if arg=='2023': import2023()
            elif arg.startswith('kerala-'): import_kerala(int(arg.split('-')[1]))
            else: raise SystemExit(f'unknown arg {arg}')
        raise SystemExit
    import2020()
    import_transcribed(2022,'https://nta.ac.in/Download/ExamPaper/Paper_20230312182421.pdf','https://nta.ac.in/Download/Notice/Notice_20221109211342.pdf','aiapget-2022-final-key-nta.pdf',['transcribed-2022-q1-60.json','transcribed-2022-q61-120.json'],0,'oid','AIAPGET-2022 Ayurveda SET2 (15 Oct 2022)')
    import_transcribed(2024,'https://ntaexampapers.com/wp-content/uploads/AIAPGET-2024-Question-Paper-Ayurveda.pdf','https://ntaexampapers.com/wp-content/uploads/AIAPGET-2024-Final-Answer-Key.pdf','aiapget-2024-final-answer-key-all-subjects-ntaexampapers.pdf',['transcribed-2024-q1-60.json','transcribed-2024-q61-120.json'],133327240,'opt','AIAPGET-2024 Ayurveda Shift 1 (6 Jul 2024)')
    import_transcribed(2025,'https://ntaexampapers.com/wp-content/uploads/AIAPGET-2025-Question-Paper-Ayurveda.pdf','https://ntaexampapers.com/wp-content/uploads/AIAPGET-2025-Final-Answer-Key.pdf','aiapget-2025-final-answer-key-all-subjects-ntaexampapers.pdf',['transcribed-2025-q1-60.json','transcribed-2025-q61-120.json'],4000,'opt','AIAPGET-2025 Ayurveda (4 Jul 2025)')
    import_upsc2024()
