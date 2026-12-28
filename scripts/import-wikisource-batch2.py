#!/usr/bin/env python3
"""Wikisource batch 2: Ayurvedasutram 6-16, full Bhavaprakasha (Nighantu deduped),
Ashtanga Nighantu, Rasaratnakara khandas 1-3. Draft, 0 verified, CC BY-SA 4.0
transcription layer (wikisource_cc_by_sa_4). Edition-rights flags: Bhavaprakasha
1969 Mishra edition transcription; Ashtanga Nighantu probable 1973 edition upstream,
no edition on page; Rasaratnakara upstream e-text converted, edition unstated;
Ayurvedasutram 1922 Shamasastry proofread scan (public domain by date), mula only,
Yoganandanatha bhashya excluded. Defects: '!' font-conversion artefacts in
Bhavaprakasha retained+flagged; Ashtanga Nighantu systematic प्ह for फ normalised
to फ by documented rule, noted per verse; Rasaratnakara {gloss} headings to notes.
Raw staged in /tmp/ws-batch2 (BP/RK/AN wikitext; Ayurvedasutram rendered HTML
from proofread-page transclusion, prashna 6-16)."""
import argparse, json, re, html as htmlmod
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
DEV = str.maketrans("०१२३४५६७८९", "0123456789")
VOWELS = {'अ':'a','आ':'ā','इ':'i','ई':'ī','उ':'u','ऊ':'ū','ऋ':'ṛ','ॠ':'ṝ','ऌ':'ḷ','ॡ':'ḹ','ए':'e','ऐ':'ai','ओ':'o','औ':'au'}
SIGNS = {'ा':'ā','ि':'i','ी':'ī','ु':'u','ू':'ū','ृ':'ṛ','ॄ':'ṝ','ॢ':'ḷ','ॣ':'ḹ','े':'e','ै':'ai','ो':'o','ौ':'au'}
CONS = {'क':'k','ख':'kh','ग':'g','घ':'gh','ङ':'ṅ','च':'c','छ':'ch','ज':'j','झ':'jh','ञ':'ñ','ट':'ṭ','ठ':'ṭh','ड':'ḍ','ढ':'ḍh','ण':'ṇ','त':'t','थ':'th','द':'d','ध':'dh','न':'n','प':'p','फ':'ph','ब':'b','भ':'bh','म':'m','य':'y','र':'r','ल':'l','व':'v','श':'ś','ष':'ṣ','स':'s','ह':'h','ळ':'ḷ'}
OTHER = {'ं':'ṃ','ः':'ḥ','ँ':'ṁ','ऽ':"'",'।':'|','॥':'||','ॐ':'oṃ'}
def iast(s):
    out,i,n=[],0,len(s)
    while i<n:
        c=s[i]
        if c in CONS:
            out.append(CONS[c]); nxt=s[i+1] if i+1<n else ''
            if nxt=='्': i+=2; continue
            if nxt in SIGNS: out.append(SIGNS[nxt]); i+=2; continue
            out.append('a'); i+=1; continue
        out.append(VOWELS.get(c) or OTHER.get(c) or SIGNS.get(c) or c); i+=1
    return ''.join(out)

SRC = {
 'bhavaprakasha': ("Sanskrit Wikisource Bhavaprakasha (CC BY-SA 4.0; sa.wikisource.org/wiki/भावप्रकाशः, "
   "retrieved 2026-12-28), plain transcription of Bhavaprakasha ed. Brahmashankar Mishra (1969) "
   "per Wikisource index provenance, no scan backing; EDITION-RIGHTS FLAG: 1969 edition, mula "
   "classical, transcription CC BY-SA; Nighantu vargas already bundled separately and deduped "
   "(Mishraprakarana not re-imported); Devanagari as transcribed, IAST deterministic, pada_breaks "
   "from source lines, dandas supplied where absent, colophons/headings excluded from verse count, "
   "'!' font-conversion artefacts retained and flagged; draft pending 1969 print verification. "
   "Licensing: CC BY-SA 4.0."),
 'ashtanga-nighantu': ("Sanskrit Wikisource Ashtanga Nighantu (CC BY-SA 4.0; sa.wikisource.org/wiki/अष्टाङ्गनिघण्टु, "
   "retrieved 2026-12-28), plain transcription, no edition stated on page, no scan backing; "
   "EDITION-RIGHTS FLAG: upstream e-text probably from a 1973 printed edition, mula classical, "
   "transcription asserted CC BY-SA on Wikisource; systematic प्ह for फ normalised to फ by "
   "documented rule and noted per verse; Devanagari otherwise as transcribed, IAST deterministic; "
   "draft pending print verification. Licensing: CC BY-SA 4.0."),
 'rasaratnakara': ("Sanskrit Wikisource Rasaratnakara khandas 1-3 (CC BY-SA 4.0; sa.wikisource.org/wiki/रसरत्नाकरः, "
   "retrieved 2026-12-28), Unicode conversion of an upstream e-text, edition unstated, no scan "
   "backing; khanda 4 Rasayana already bundled from SARIT, khanda 5 Mantra missing everywhere; "
   "Devanagari as transcribed, IAST deterministic, pada_breaks from source lines, {gloss} section "
   "headings moved to notes, colophons excluded; draft pending print verification. "
   "Licensing: CC BY-SA 4.0."),
 'ayurvedasutram': ("Sanskrit Wikisource Ayurvedasutram (CC BY-SA 4.0; sa.wikisource.org/wiki/आयुर्वेदसूत्रम् "
   "(योगानन्दनाथभाष्यसमेतम्), retrieved 2026-12-28), proofread-scan transcription of Ayurvedasutram "
   "ed. Rudrapatnam Shamasastry, Mysore 1922 (public domain by date); prashnas 6-16 completing "
   "SARIT prashnas 1-5; mula sutras only, Yoganandanatha bhashya excluded, footnote markers "
   "recorded in notes; Devanagari as transcribed, IAST deterministic; draft pending 1922 print "
   "verification. Licensing: CC BY-SA 4.0."),
}
SRC_V = {k: v.split(', retrieved')[0] + " — draft, pending print verification" for k,v in SRC.items()}
NUM_END = re.compile(r'(?:\s|^)([०-९]+)\s*$')
NUM_UNSPACED = re.compile(r'(?<=[\u0900-\u097F])([०-९]{1,4})\s*$')

def make_records(grantha, code, sthana_id, sthana_code, adhyaya, items):
    """items: list of (verse_number_or_None, [lines], [notes])"""
    records, seen, seen_ids = [], {}, set()
    for num, vlines, notes in items:
        vlines=[l for l in vlines if l]
        if not vlines: continue
        notes=list(notes)
        fixed=[re.sub(r'\s+([\u093e-\u094c\u094d\u0901-\u0903])',r'\1',l) for l in vlines]
        if fixed!=vlines:
            notes.append("Space before combining sign removed (font-conversion artefact, documented normalisation).")
            vlines=fixed
        if any('Z' in l for l in vlines):
            vlines=[re.sub(r'\[\.\.\.[^\]]*\]','[---]',l) for l in vlines]
            notes.append("Illegible-character lacuna in source rendered [lacuna]; print proof needed.")
        text=' '.join(vlines)
        if '!' in text: notes.append("'!' font-conversion artefact in source retained verbatim; print proof needed.")
        if '�' in text: notes.append("Corrupt replacement glyph in source retained; print proof needed.")
        if '---' in text: notes.append("Lacuna '---' in source preserved verbatim.")
        prose = len(text)>200 or (len(vlines)==1 and len(text)>140)
        pada=[]
        for idx,l in enumerate(vlines):
            pada.append(l if prose or l.endswith(('।','॥')) else l+('॥' if idx==len(vlines)-1 else '।'))
        if num is None:
            prev=records[-1]['verse_number'].split('-')[0] if records else '0'; k=1
            while f"{prev}-{k}" in seen: k+=1
            num=f"{prev}-{k}"
            notes.append("Unnumbered passage in source; verse_number is an editorial sequence marker, not a source number.")
        occ=seen.get(num,0)+1; seen[num]=occ
        vid=f"{code}.{sthana_code}.{adhyaya}.{num}"+(f"-{occ}" if occ>1 else "")
        if vid in seen_ids:
            k=2
            while f"{vid}-{k}" in seen_ids: k+=1
            notes.append(f"ID {vid} already used; disambiguated -{k}."); vid=f"{vid}-{k}"
        seen_ids.add(vid)
        if occ>1: notes.append(f"Duplicate verse number {num} in source; kept verbatim, ID disambiguated -{occ}.")
        records.append({"id":vid,"grantha":grantha,"sthana":sthana_id,"adhyaya":adhyaya,
          "verse_number":num,"sort_order":len(records)+1,
          "meter":"Gadya (Prose)" if prose else "Padya",
          "sanskrit_devanagari":"\n".join(pada),
          "transliteration":"\n".join(iast(p) for p in pada),
          "pada_breaks":pada,"source_edition":SRC_V[grantha],
          "verification_status":"draft","notes":" ".join(notes)})
    return records

def write_chapter(outroot, grantha, code, sthana_id, sthana_code, adhyaya, title_en, title_sa, records, extra=""):
    outdir=outroot/grantha/sthana_id; outdir.mkdir(parents=True,exist_ok=True)
    chapter={"schema_version":"1.0.0","grantha":grantha,"grantha_code":code,"sthana":sthana_id,
      "sthana_code":sthana_code,"adhyaya":adhyaya,"title_en":title_en,"title_sanskrit":title_sa,
      "summary_note":(f"{title_en} ({title_sa}) from Sanskrit Wikisource (CC BY-SA 4.0). "
        f"Draft mula only; source numbering verbatim."+extra),
      "source_edition":SRC[grantha],"verification_status":"draft",
      "total_expected_verses":len(records),"is_sample_subset":False,
      "updated_at":"2026-12-28T00:00:00Z","shlokas":records}
    (outdir/f"chapter-{adhyaya:02d}.json").write_text(json.dumps(chapter,ensure_ascii=False,indent=2)+"\n",encoding='utf-8')
    return len(records)

def clean(s):
    s=s.strip()
    s=re.sub(r"'''",'',s)
    return s.strip(':; ').strip()

def parse_numbered(lines):
    """Buffer lines until trailing Devanagari numeral. Returns items, colophons."""
    items,pending,buf,colophons=[],[],[],[]
    for raw in lines:
        s=clean(raw)
        if not s:
            if buf and (len(buf)>=2 or len(' '.join(buf))>120):
                items.append((None,buf,pending)); pending,buf=[],[]
            continue
        if re.match(r'^={3,}.*={3,}$',s):
            if buf: items.append((None,buf,pending)); pending,buf=[],[]
            pending.append(f"Subheading in source (not mula): {s.strip('= ').strip()}"); continue
        if re.match(r'^==.*==$',s):
            if buf: items.append((None,buf,pending)); pending,buf=[],[]
            pending.append(f"Heading in source (not mula): {s.strip('= ').strip()}"); continue
        if s.startswith('{') and s.endswith('}'):
            pending.append(f"Section gloss heading in source (not mula): {s.strip('{}')}"); continue
        if (('इति' in s or 'इत्य' in s) and 'समाप्त' in s and len(s)<160) or s.startswith('समाप्त'):
            if buf: items.append((None,buf,pending)); pending,buf=[],[]
            colophons.append(s); continue
        if re.match(r'^(अथ|तत्र)?.*(धिकारः|प्रकरणम्|खण्डम्|प्रकरणे|धिकाराः)\s*[०-९]*$',s) and len(s)<80 and ('अथ' in s[:4] or 'तत्र' in s[:4] or len(s.split())<=3):
            pending.append(f"Chapter intro line in source: {s}"); continue
        if (re.match(r'^(इति|इत्य).*धिकार',s) or ('धिकार' in s and 'समाप्त' in s)) and len(s)<70:
            colophons.append(s); continue
        if re.match(r'^(इति श्री|मध्यखण्डे|तृतीयोभागेऽपि समाप्त|.*धिकार लिखितं)',s) and len(s)<120:
            colophons.append(s); continue
        if re.match(r'^(श्रीमद्भावमिश्रप्रणीतः|अथ मध्यखण्डम्|अथ चिकित्साप्रकरणे)',s):
            pending.append(f"Title line in source: {s}"); continue
        m=NUM_END.search(s)
        if not m and buf:
            m=re.search(r'(?<=[\u0900-\u097F])([०-९]{1,4})\s*$',s)  # unspaced verse number
        if m and len(s)>len(m.group(0))+3:
            buf.append(s[:m.start()].rstrip())
            heads=[n.split(': ',1)[1] for n in pending if n.startswith('Heading in source')]
            if heads and len(buf)>1 and buf[0].rstrip('।॥ ') in heads:
                pending.append(f"Heading line repeated in body, removed from mula: {buf[0]}"); buf=buf[1:]
            items.append((m.group(1).translate(DEV),buf,pending)); pending,buf=[],[]
        else:
            buf.append(s)
    if buf: items.append((None,buf,pending)); pending=[]
    if pending and items:
        n,l,nt=items[-1]; items[-1]=(n,l,nt+pending)
    return items,colophons

def split_by_headings(lines, merge_titles=()):
    """Split at ==heading==; merge_next = heading indices (0-based) merged into previous."""
    chapters=[]; cur=None
    for raw in lines:
        s=raw.strip()
        m=re.match(r'^==([^=].*?)==$',s)
        if m:
            title=m.group(1).strip()
            if chapters and title in merge_titles:
                cur.append(raw); continue
            cur=[raw]; chapters.append((title,cur)); continue
        if cur is None:
            cur=[raw]; chapters.append((None,cur))
        else:
            cur.append(raw)
    return [(t,ls) for t,ls in chapters if any(clean(l) for l in ls)]

def main():
    ap=argparse.ArgumentParser(); ap.add_argument('--srcdir',default='/tmp/ws-batch2')
    ap.add_argument('--outroot',default=str(ROOT/'data'/'samhita')); a=ap.parse_args()
    src,outroot=Path(a.srcdir),Path(a.outroot); summary={}
    def read(name): return (src/name).read_text(encoding='utf-8').splitlines()

    # ---- Bhavaprakasha Purva prakarana 1-5 (stop before Mishra/Nighantu) ----
    lines=read('भावप्रकाशः_पूर्वखण्डे_प्रकरण_०१_०६.txt')
    # split at colophons 1..5
    chapters=[]; cur=[]
    for raw in lines:
        cur.append(raw)
        s=clean(raw)
        if 'इति' in s and 'प्रकरण' in s and re.search(r'[१-५]\s*$',s) and len(chapters)<5:
            chapters.append(cur); cur=[]
            if len(chapters)==5: break
    titles=['आयुर्वेदप्रवक्तृप्रादुर्भावप्रकरणम्','सृष्टिप्रकरणम्','गर्भप्रकरणम्','बालप्रकरणम्','दिनचर्यादिप्रकरणम्']
    tot=0
    for i,(ls,title) in enumerate(zip(chapters,titles),1):
        items,cols=parse_numbered(ls)
        recs=make_records('bhavaprakasha','BP','purvakhanda','PU',i,items)
        tot+=write_chapter(outroot,'bhavaprakasha','BP','purvakhanda','PU',i,
            f"Purvakhanda Prakarana {i}",title,recs,
            " Mishraprakarana (Nighantu) deduped: already bundled as BP.NI, not re-imported." if i==5 else "")
    summary['BP.PU']=(len(chapters),tot); print('BP.PU',len(chapters),tot)

    # ---- Paribhasha 1-7 ----
    chs=[c for c in split_by_headings(read('भावप्रकाशः_पूर्वखण्डे_परिभाषादिप्रकरणम्_०७.txt')) if c[0] is not None]
    tot=0
    for i,(title,ls) in enumerate(chs,1):
        items,cols=parse_numbered(ls)
        recs=make_records('bhavaprakasha','BP','paribhasha','PA',i,items)
        tot+=write_chapter(outroot,'bhavaprakasha','BP','paribhasha','PA',i,
            f"Paribhasha Prakarana {i} (Purvakhanda prakarana 7.{i})",title or f"परिभाषाप्रकरणम् {i}",recs)
    summary['BP.PA']=(len(chs),tot); print('BP.PA',len(chs),tot)

    # ---- Madhya 1-71, Uttara 72-73 ----
    plan=[('भावप्रकाशः_मध्यखण्डे_प्रथमो_भागः.txt',1,()),('भावप्रकाशः_मध्यखण्डे_द्वितीयो_भागः.txt',5,()),
          ('भावप्रकाशः_मध्यखण्डे_तृतीयो_भागः.txt',30,()),
          # part4: heading idx11 Masurika-bheda merged into 60; idx20 Striroga group = Pradara 68
          ('भावप्रकाशः_मध्यखण्डे_चतुर्थो_भागः.txt',49,('मसूरिकाभेदशीतलाऽधिकारः',))]
    tot=0; nch=0
    for fname,start,merge in plan:
        chs=split_by_headings(read(fname),merge_titles=set(merge))
        # drop leading non-heading fragment (अथ मध्यखण्डम्)
        chs=[c for c in chs if c[0] is not None]
        for j,(title,ls) in enumerate(chs):
            adh=start+j; nch+=1
            if title=='स्त्रीरोगाणामधिकाराः': title='प्रदराधिकारः (स्त्रीरोगाधिकाराः)'
            items,cols=parse_numbered(ls)
            recs=make_records('bhavaprakasha','BP','madhyakhanda','MA',adh,items)
            tot+=write_chapter(outroot,'bhavaprakasha','BP','madhyakhanda','MA',adh,
                f"Madhyakhanda Adhikara {adh}",title,recs)
    summary['BP.MA']=(nch,tot); print('BP.MA',nch,tot)
    chs=[c for c in split_by_headings(read('भावप्रकाशः_उत्तरखण्डम्.txt')) if c[0] is not None]
    tot=0
    for j,(title,ls) in enumerate(chs):
        adh=72+j; items,cols=parse_numbered(ls)
        recs=make_records('bhavaprakasha','BP','uttarakhanda','UT',adh,items)
        tot+=write_chapter(outroot,'bhavaprakasha','BP','uttarakhanda','UT',adh,
            f"Uttarakhanda Adhikara {adh}",title,recs,
            " Post-colophon author blessing verses retained as unnumbered records." if adh==73 else "")
    summary['BP.UT']=(len(chs),tot); print('BP.UT',len(chs),tot)

    # ---- Ashtanga Nighantu: (n.1)/(n.2) half-lines, 408 verses, 1 chapter file ----
    items=[]; cur_num=None; cur_lines=[]; cur_notes=[]
    for raw in read('अष्टाङ्गनिघण्टु.txt'):
        s=raw.strip().replace('<br>','').strip()
        if not s or s.startswith(('==','*','[[')): continue
        m=re.search(r'\(([०-९]+)\.([०१२])\)\s*$',s)
        if not m: continue
        num=m.group(1).translate(DEV); line=s[:m.start()].strip()
        if 'प्ह' in line:
            line=line.replace('प्ह','फ')
            cur_notes.append("प्ह normalised to फ by documented rule (systematic source defect).")
        if num!=cur_num:
            if cur_lines: items.append((cur_num,cur_lines,cur_notes))
            cur_num,cur_lines,cur_notes=num,[],cur_notes if num is None else []
            # notes collected before first line belong to this verse
        cur_lines.append(line)
    if cur_lines: items.append((cur_num,cur_lines,cur_notes))
    recs=make_records('ashtanga-nighantu','AN','nighantu','VA',1,items)
    tot=write_chapter(outroot,'ashtanga-nighantu','AN','nighantu','VA',1,
        "Ashtanga Nighantu (complete, 408 verses)","अष्टाङ्गनिघण्टुः",recs,
        " Single-page text filed as one chapter; verse halves numbered (n.1)/(n.2) in source; verse 383 is a single line numbered (383.0) in source.")
    summary['AN']=(1,tot); print('AN',1,tot)

    # ---- Rasaratnakara khandas 1-3 ----
    khanda_names={1:('rasakhanda','RA','Rasakhanda'),3:('vadakhanda','VA','Vadakhanda')}  # source khanda 2 = Rasayana, duplicates RK.UP, NOT imported; Rasendra absent
    for k in (1,3):
        sid,code,label=khanda_names[k]
        chs=[c for c in split_by_headings(read(f'रसरत्नाकरः_खण्ड_{"१२३"[k-1]}.txt')) if c[0] is not None]
        tot=0
        for j,(title,ls) in enumerate(chs,1):
            # verse format: lines ending ॥ k,j.n ॥
            items=[]; pending=[]; buf=[]
            for raw in ls:
                s=clean(raw)
                if not s: continue
                if re.match(r'^==.*==$',s): continue
                if s.startswith('{') and s.endswith('}'):
                    pending.append(f"Section gloss heading in source (not mula): {s.strip('{}')}"); continue
                m=re.search(r'॥\s*[०-९]+\s*,\s*[०-९]+\.([०-९]+)\s*॥\s*$',s)
                if m:
                    buf.append(re.sub(r'\s*॥\s*[०-९]+\s*,\s*[०-९]+\.[०-९]+\s*॥\s*$',' ॥',s))
                    items.append((m.group(1).translate(DEV),buf,pending)); pending,buf=[],[]
                else:
                    buf.append(s)
            if buf: items.append((None,buf,pending))
            recs=make_records('rasaratnakara','RK',sid,code,j,items)
            tot+=write_chapter(outroot,'rasaratnakara','RK',sid,code,j,
                f"{label} Upadesha {j}",f"रसरत्नाकरः खण्डः {k} उपदेशः {j}",recs,
                " Source khanda 2 is Rasayana (duplicates RK.UP, deduped); Rasendra and Mantra khandas missing." if j==1 else "")
        summary[f'RK.{code}']=(len(chs),tot); print(f'RK.{code}',len(chs),tot)

    # ---- Ayurvedasutram 6-16 from rendered HTML ----
    tot=0
    for n in range(6,17):
        h=(src/f'ayurvedasutram-{n:02d}.html').read_text(encoding='utf-8')
        t=re.sub(r'<[^>]+>','\n',h); t=htmlmod.unescape(t)
        lines=[l.strip() for l in t.splitlines() if l.strip()]
        # start after 'अथ ... प्रश्नः.' ; sutra line then Devanagari number line
        items=[]; buf=[]; pending=[]; started=False; in_fn=False
        for s in lines:
            if not started:
                if s.startswith('अथ') and 'प्रश्न' in s: started=True
                continue
            if s=='[' or s=='[॥':
                in_fn=True; buf.append('['); continue
            if in_fn and re.fullmatch(r'[०-९]+',s):
                buf.append(s); continue
            if in_fn and s in (']','॥]'):
                buf.append(']'); in_fn=False; continue
            mrh=re.match(r'\{\{rh\|left=(.+?)\|right=([०-९]+)\s*$',s)
            if mrh:
                buf.append(mrh.group(1).strip()); s=mrh.group(2)
            if re.fullmatch(r'[०-९]+|[0-9]+',s):
                if buf:
                    # footnote markers [ n ] inside buf
                    joined=' '.join(buf)
                    if '{{rh|' in joined:
                        pending.append('Running-head template markup in source stripped; both text parts retained.')
                        joined=re.sub(r'\{\{rh\|left=','',joined); joined=joined.replace('|right=',' '); joined=joined.replace('}}','')
                    fns=re.findall(r'\[\s*([०-९]+)\s*\]',joined)
                    if fns:
                        pending.append(f"Footnote marker(s) {', '.join(fns)} in source; footnote text not imported.")
                        joined=re.sub(r'\s*\[\s*[०-९]+\s*\]\s*',' ',joined).strip()
                    while items and items[-1][0] and str(s.translate(DEV)).isdigit() and int(s.translate(DEV))==int(items[-1][0])+2 and joined.count('।')>=2:
                        # unnumbered sutra merged before this numbered one (e.g. 16.11)
                        parts=joined.split('।',1)
                        if len(parts[0])>25 and parts[1].strip():
                            items.append((None,[parts[0].strip()+' ।'],pending+['Unnumbered sutra in source between numbered sutras; sequence position retained.']))
                            pending=[]; joined=parts[1].strip(); break
                        break
                    items.append((s.translate(DEV),[joined],pending)); pending,buf=[],[]
                continue
            if s in ('[',']') or re.fullmatch(r'\[\s*[०-९]+\s*\]',s):
                buf.append(s); continue
            if 'प्रश्नः' in s and len(s)<40 and items:
                pending.append(f"Colophon/heading line in source: {s}"); continue
            buf.append(s)
        # drop trailing navigation/colophon fragments without numbers
        recs=make_records('ayurvedasutram','AY','sutra','SU',n,items)
        tot+=write_chapter(outroot,'ayurvedasutram','AY','sutra','SU',n,
            f"Prashna {n} of 16",f"प्रश्नः {n}",recs,
            " Completes prashnas 1-5 from SARIT; bhashya excluded.")
    summary['AY.6-16']=(11,tot); print('AY.6-16',11,tot)
    print(json.dumps(summary))

if __name__=='__main__':
    main()
