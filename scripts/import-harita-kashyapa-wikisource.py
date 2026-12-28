#!/usr/bin/env python3
"""Convert Sanskrit Wikisource Harita + Kashyapa (CC BY-SA 4.0) to draft chapter JSONs.

Source (retrieved 2026-12-28): sa.wikisource.org raw wikitext staged in /tmp/ws/
(हारीतसंहिता/<sthana>, काश्यपसंहिता/<sthana>). Plain transcription, NO scan
backing, source edition unstated on Wikisource pages — flagged in every file.
Underlying mula public domain; transcription CC BY-SA 4.0 (wikisource_cc_by_sa_4
validator rule, same route as Bhavaprakasha Nighantu). Draft, 0 verified;
proof against 1895 Harita / 1938 Kashyapa scans before any verification.

Known source defects retained/flagged, never silently repaired:
- Harita Tritiya page contains the whole sthana THREE times (copies 2-3 carry
  MIU Vedic Literature front matter); only the first copy is imported.
- Harita Prathama ch.2,6,7 colophons absent in source; chapters split by
  ==अध्याय== headings. Shashtha = Sharira ch.1 + Parishishta filed as ch.2.
- Kashyapa is fragmentary: Sutra 18-28, Siddhi 1-8, Khila headings 1-19,22,24,25
  (20-21 Madhu and 23 Paniya material merged inside 19/22 blocks, boundaries
  unmarked in source, continuous verse numbering — kept merged and flagged);
  Vimana/Sharira/Indriya/Chikitsa/Kalpa chapters filed in surviving order
  (sequential adhyaya = order in source, original chapter numbers not asserted
  where the source does not state them). Nidana lost, not bundled.
- Lacunae '---' preserved verbatim; corrupt/uncertain readings flagged in notes.
- Sample variants vs scans (recorded, Wikisource reading kept): Harita 1.1
  परमतत्त्वकलाविरूढं vs 1895 परमतत्त्वकलाधिरूढं; 1.2 शान्ते मृगगणाकीर्णं vs
  शान्तमृगगणाकीर्णे; 1.10 श्लोकानां vs लोकानां लक्षसंख्यया.
Devanagari source-native; IAST deterministic; pada_breaks = source lines;
dandas supplied at verse line ends where source has none.
"""
import argparse, json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEV = str.maketrans("०१२३४५६७८९", "0123456789")

VOWELS = {'अ':'a','आ':'ā','इ':'i','ई':'ī','उ':'u','ऊ':'ū','ऋ':'ṛ','ॠ':'ṝ','ऌ':'ḷ','ॡ':'ḹ','ए':'e','ऐ':'ai','ओ':'o','औ':'au'}
SIGNS = {'ा':'ā','ि':'i','ी':'ī','ु':'u','ू':'ū','ृ':'ṛ','ॄ':'ṝ','ॢ':'ḷ','ॣ':'ḹ','े':'e','ै':'ai','ो':'o','ौ':'au'}
CONS = {'क':'k','ख':'kh','ग':'g','घ':'gh','ङ':'ṅ','च':'c','छ':'ch','ज':'j','झ':'jh','ञ':'ñ','ट':'ṭ','ठ':'ṭh','ड':'ḍ','ढ':'ḍh','ण':'ṇ','त':'t','थ':'th','द':'d','ध':'dh','न':'n','प':'p','फ':'ph','ब':'b','भ':'bh','म':'m','य':'y','र':'r','ल':'l','व':'v','श':'ś','ष':'ṣ','स':'s','ह':'h','ळ':'ḷ'}
OTHER = {'ं':'ṃ','ः':'ḥ','ँ':'ṁ','ऽ':"'",'।':'|','॥':'||','ॐ':'oṃ'}

def iast(s):
    out, i, n = [], 0, len(s)
    while i < n:
        c = s[i]
        if c in CONS:
            out.append(CONS[c]); nxt = s[i+1] if i+1 < n else ''
            if nxt == '्': i += 2; continue
            if nxt in SIGNS: out.append(SIGNS[nxt]); i += 2; continue
            out.append('a'); i += 1; continue
        if c in VOWELS: out.append(VOWELS[c])
        elif c in OTHER: out.append(OTHER[c])
        elif c in SIGNS: out.append(SIGNS[c])
        else: out.append(c)
        i += 1
    return ''.join(out)

SRC = {
 'harita': ("Sanskrit Wikisource Harita Samhita (CC BY-SA 4.0; sa.wikisource.org/wiki/हारीतसंहिता, "
   "retrieved 2026-12-28), plain transcription, source edition unstated, no scan backing; "
   "pseudo-Harita/Haritottara (Atreya-Harita dialogue), mula only, no Hindi/commentary; "
   "Tritiya page triplicated in source, first copy only imported; Devanagari as transcribed, "
   "IAST deterministic, pada_breaks from source lines, dandas supplied where absent, "
   "colophons/headings excluded from verse count, lacunae and corrupt readings retained and "
   "flagged; draft pending proof against 1895 Bombay print. Licensing: CC BY-SA 4.0."),
 'kashyapa': ("Sanskrit Wikisource Kashyapa Samhita (CC BY-SA 4.0; sa.wikisource.org/wiki/काश्यपसंहिता, "
   "retrieved 2026-12-28), plain transcription, source edition unstated, no scan backing; "
   "Vriddhajivakiya Tantra, fragmentary survival only (Nidana lost), mula only; "
   "Devanagari as transcribed, IAST deterministic, pada_breaks from source lines, "
   "dandas supplied where absent, colophons/headings excluded from verse count, "
   "lacunae '---' preserved, corrupt readings flagged; draft pending proof against "
   "1938 Nirnaya Sagar print. Licensing: CC BY-SA 4.0."),
}
SRC_V = {
 'harita': "Sanskrit Wikisource Harita Samhita (CC BY-SA 4.0) — draft, edition unstated, pending 1895 print proof",
 'kashyapa': "Sanskrit Wikisource Kashyapa Samhita (CC BY-SA 4.0) — draft, edition unstated, pending 1938 print proof",
}

# sthana: (id, code, title_en, title_sa, planned_chapters, wikitext file, adhyaya_mode)
HARITA = [
 ('prathamasthana','PR','Prathamasthana','प्रथमस्थानम्',23,'हारीतसंहिता__प्रथमस्थानम्.txt','heading'),
 ('dvitiyasthana','DV','Dvitiyasthana','द्वितीयस्थानम्',9,'हारीतसंहिता__द्वितीयस्थानम्.txt','heading'),
 ('tritiyasthana','TR','Tritiyasthana (Chikitsa)','तृतीयस्थानम्',58,'हारीतसंहिता__तृतीयस्थानम्.txt','colophon'),
 ('chaturthasthana','SU','Chaturthasthana (Sutra)','चतुर्थस्थानम्',6,'हारीतसंहिता__चतुर्थस्थानम्.txt','heading'),
 ('panchamasthana','KA','Panchamasthana (Kalpa)','पञ्चमस्थानम्',5,'हारीतसंहिता__पञ्चमस्थानम्.txt','heading'),
 ('shashthasthana','SA','Shashthasthana (Sharira + Parishishta)','षष्ठस्थानम्',2,'हारीतसंहिता__षष्ठस्थानम्.txt','heading'),
]
KASHYAPA = [
 ('sutrasthana','SU','Sutrasthana','सूत्रस्थानम्',30,'काश्यपसंहिता__सूत्रस्थानम्.txt','sutra18'),
 ('vimanasthana','VI','Vimanasthana','विमानस्थानम्',8,'काश्यपसंहिता__विमानस्थानम्.txt','seq'),
 ('sharirasthana','SA','Sharirasthana','शारीरस्थानम्',8,'काश्यपसंहिता__शारीरस्थानम्.txt','seq'),
 ('indriyasthana','IN','Indriyasthana','इन्द्रियस्थानम्',12,'काश्यपसंहिता__इन्द्रियस्थानम्.txt','seq'),
 ('chikitsasthana','CI','Chikitsasthana','चिकित्सास्थानम्',30,'काश्यपसंहिता__चिकित्सास्थानम्.txt','seq'),
 ('siddhisthana','SI','Siddhisthana','सिद्धिस्थानम्',12,'काश्यपसंहिता__सिद्धिस्थानम्.txt','seq'),
 ('kalpasthana','KA','Kalpasthana','कल्पस्थानम्',12,'काश्यपसंहिता__कल्पस्थानम्.txt','seq'),
 ('khilasthana','KH','Khilasthana','खिलस्थानम्',80,'काश्यपसंहिता__खिलस्थानम्.txt','khila'),
]

COLOPHON_RE = re.compile(r'^(इत्यात्रेय|इति आत्रेय|इति वृद्ध|इति खिलेषु|इति उत्तरेषु|इति कल्प|इति चिकित्सा|इति सिद्धि|इति शारीर|इति हारीत|इति गर्भिणी|इति प्लीह|इति क्षीरोत्पत्ति|इति चूडाकरणीय|इति स्नेहाध्याय|इति वेदनाध्याय|इति रोगाध्याय|इत्युपकल्पनीय|इति कर्णायज|इति ह स्माह भगवान् कश्यपः\s*$|समाप्त|.*स्थानस्यैतावानेव|.*स्थानस्यायमन्तिमो|खिलस्थानस्यैतावानेव|काश्यपसंहिता वृद्धजीवकीय|एतावत्येवोपलब्ध|विश्राम्यति|अतः परं खिलस्थानं|तृतीयस्थानं समाप्तम्|द्वितीयं स्थानं समाप्तम्|प्रथमस्थानं समाप्तम्)')
SPEAKER_RE = re.compile(r'^(आत्रेय उवाच|हारीत उवाच|अत्रिरुवाच|आत्रेयहारीतसंवादः)\s*$')
NUM_END = re.compile(r'\s([०-९]+)\s*$')

def clean_lines(text):
    # drop header template (multiline {{...}}) and category links
    text = re.sub(r'\{\{header.*?\}\}', '', text, flags=re.S)
    text = re.sub(r'\{\{[^}]*\}\}', '', text)
    out = []
    for raw in text.splitlines():
        s = raw.strip()
        if s in ('<poem>', '</poem>') or s.startswith('[[वर्गः'):
            continue
        out.append(s)
    return out

def is_kashyapa_heading(s):
    return (len(s) < 80 and 'ध्याय' in s and not s.startswith(('इति', 'अथात'))
            and not NUM_END.search(s) and '।' not in s
            and not re.search(r'(ध्यायी|ध्याये|ध्यायानां|ध्यायाः|ध्यायके|ध्यायानि|प्रध्याय)', s))

def split_chapters(grantha, sthana, lines):
    """Yield (title_sa_or_None, lines)."""
    mode = sthana[6]
    chapters, cur, title = [], [], None
    def flush():
        nonlocal cur, title
        if any(l for l in cur):
            chapters.append((title, cur))
        cur, title = [], None
    if grantha == 'harita' and mode == 'colophon':
        # Tritiya: headings only to ch.40; split at colophons, first copy only
        seen_end = False
        for s in lines:
            if seen_end:
                break
            if re.match(r'^==[^=].*==$', s):
                continue  # ordinal heading, colophon is boundary
            cur.append(s)
            if COLOPHON_RE.match(s) and 'हारीतोत्तरे' in s or 'चिकित्सास्थानं नामाष्टपञ्चाशत्तमो' in s:
                flush()
                if len(chapters) >= 58:
                    seen_end = True
        flush()
        return chapters[:58]
    for s in lines:
        if grantha == 'harita':
            m = re.match(r'^==([^=]+)==$', s)
            if m and ('ध्याय' in m.group(1) or 'परिशिष्ट' in m.group(1)):
                flush(); title = m.group(1).strip(); continue
        else:
            if is_kashyapa_heading(s):
                # heading may follow sthana title line in cur with no verses: drop those
                if title is None and cur and not any(NUM_END.search(l) or len(l) > 60 for l in cur) and sum(1 for l in cur if l) < 4:
                    cur = []
                else:
                    flush()
                title = s; continue
        cur.append(s)
    flush()
    # drop leading fragment with no numbered verse and <3 content lines (sthana title)
    chapters = [(t, ls) for t, ls in chapters
                if any(NUM_END.search(l) for l in ls) or sum(1 for l in ls if l) >= 3]
    return chapters

def parse_records(grantha, code, sthana, adhyaya, lines):
    records, pending, colophons = [], [], []
    buf, in_colophon = [], False
    seen = {}
    seen_ids = set()
    def emit(num, vlines, notes):
        nonlocal buf
        vlines = [l for l in vlines if l]
        if not vlines:
            return
        text = ' '.join(vlines)
        if '---' in text:
            notes.append("Lacuna '---' in source preserved verbatim; manuscript gap, not filled.")
        if '�' in text:
            notes.append("Corrupt replacement glyph in source retained; print proof needed.")
        prose = len(text) > 200 or (len(vlines) == 1 and len(text) > 140)
        pada = []
        for idx, l in enumerate(vlines):
            if prose:
                pada.append(l)
            else:
                pada.append(l if l.endswith(('।', '॥')) else l + ('॥' if idx == len(vlines) - 1 else '।'))
        if num is None:
            prev = records[-1]['verse_number'].split('-')[0] if records else '0'
            k = 1
            while f"{prev}-{k}" in seen:
                k += 1
            num = f"{prev}-{k}"
            notes.append("Unnumbered passage in source; verse_number is an editorial sequence marker, not a source number.")
        occ = seen.get(num, 0) + 1; seen[num] = occ
        vid = f"{code}.{sthana[1]}.{adhyaya}.{num}" + (f"-{occ}" if occ > 1 else "")
        if vid in seen_ids:
            k = 2
            while f"{vid}-{k}" in seen_ids: k += 1
            notes.append(f"ID {vid} already used by an unnumbered-sequence record; disambiguated -{k}.")
            vid = f"{vid}-{k}"
        seen_ids.add(vid)
        if occ > 1:
            notes.append(f"Duplicate verse number {num} in source; kept verbatim, ID disambiguated -{occ}.")
        records.append({
            "id": vid, "grantha": grantha, "sthana": sthana[0], "adhyaya": adhyaya,
            "verse_number": num, "sort_order": len(records) + 1,
            "meter": "Gadya (Prose)" if prose else "Padya",
            "sanskrit_devanagari": "\n".join(pada),
            "transliteration": "\n".join(iast(p) for p in pada),
            "pada_breaks": pada,
            "source_edition": SRC_V[grantha],
            "verification_status": "draft",
            "notes": " ".join(notes),
        })
    for s in lines:
        if not s:
            if buf and (len(buf) >= 2 or len(' '.join(buf)) > 120 or buf[-1].endswith(('।', '॥'))):
                emit(None, buf, list(pending)); pending = []; buf = []
            continue
        if re.match(r'^={2,}[^=]+={2,}$', s):
            if buf:
                emit(None, buf, list(pending)); pending = []; buf = []
            pending.append(f"Section heading in source (not mula): {s.strip('= ').strip()}")
            continue
        if SPEAKER_RE.match(s):
            pending.append(f"Speaker rubric in source: {s}")
            continue
        if COLOPHON_RE.match(s) and not NUM_END.search(s.replace('भगवान् कश्यपः', '')) or \
           (COLOPHON_RE.match(s) and ('हारीतोत्तरे' in s or 'खिलेषु' in s or 'कल्पेषु' in s)):
            if buf:
                emit(None, buf, list(pending)); pending = []; buf = []
            colophons.append(s); in_colophon = True
            continue
        if in_colophon:
            colophons.append(s); continue
        if s in (sthana[3],) or re.match(r'^(सूत्रस्थानम्|विमानस्थानम्|शारीरस्थानम्|इन्द्रियस्थानम्|चिकित्सितस्थानम्|कल्पस्थानम्|चतुर्थं शारीरस्थानम्|तृतीयं विमानस्थानम्|अथ नवमं खिलस्थानम्|==अथ सप्तमं सिद्धिस्थानम् ==)$', s):
            continue
        m = NUM_END.search(s)
        # verse number: trailing Devanagari numeral, not a year/quantity in prose
        if m and len(s) > len(m.group(0)) + 3:
            buf.append(s[:m.start()].rstrip())
            emit(m.group(1).translate(DEV), buf, list(pending)); pending = []; buf = []
        else:
            buf.append(s)
    if buf:
        emit(None, buf, list(pending)); pending = []
    if pending and records:
        records[-1]["notes"] = (records[-1]["notes"] + " " + " ".join(pending)).strip()
    return records, colophons

KHILA_NUMS = [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,22,24,25]

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--srcdir', default='/tmp/ws')
    ap.add_argument('--outroot', default=str(ROOT / 'data' / 'samhita'))
    a = ap.parse_args()
    src, outroot = Path(a.srcdir), Path(a.outroot)
    summary = {}
    for grantha, code, sthanas in [('harita', 'HA', HARITA), ('kashyapa', 'KS', KASHYAPA)]:
        summary[grantha] = {}
        for sthana in sthanas:
            text = (src / sthana[5]).read_text(encoding='utf-8')
            if grantha == 'harita' and sthana[0] == 'tritiyasthana':
                pass  # colophon splitter stops after 58
            chapters = split_chapters(grantha, sthana, clean_lines(text))
            outdir = outroot / grantha / sthana[0]
            outdir.mkdir(parents=True, exist_ok=True)
            total = 0
            for idx, (title, lines) in enumerate(chapters):
                if sthana[6] == 'sutra18':
                    adhyaya = 18 + idx
                elif sthana[6] == 'khila':
                    adhyaya = KHILA_NUMS[idx]
                else:
                    adhyaya = idx + 1
                records, colophons = parse_records(grantha, code, sthana, adhyaya, lines)
                if not records:
                    print('EMPTY', grantha, sthana[0], adhyaya, title); continue
                total += len(records)
                title_sa = title or f"{sthana[3]} अध्यायः {adhyaya}"
                extra = ""
                if grantha == 'kashyapa' and sthana[0] == 'khilasthana' and adhyaya == 19:
                    extra = " Source block also contains ch.20-21 (Madhu) material; chapter boundaries unmarked, verse numbering continuous — kept merged, not split by guesswork."
                if grantha == 'kashyapa' and sthana[0] == 'khilasthana' and adhyaya == 22:
                    extra = " Source block also contains ch.23 (Paniya) material; boundary unmarked — kept merged, not split by guesswork."
                if grantha == 'harita' and sthana[0] == 'shashthasthana' and adhyaya == 2:
                    extra = " Parishishta appendix filed as Shashthasthana chapter 2."
                chapter = {
                    "schema_version": "1.0.0", "grantha": grantha, "grantha_code": code,
                    "sthana": sthana[0], "sthana_code": sthana[1], "adhyaya": adhyaya,
                    "title_en": f"{sthana[2]} Adhyaya {adhyaya}",
                    "title_sanskrit": title_sa,
                    "summary_note": (f"{grantha.title()} {sthana[2]} chapter {adhyaya} ({title_sa}) from Sanskrit Wikisource "
                        f"(CC BY-SA 4.0; edition unstated, no scan backing). Draft mula only; source numbering verbatim, "
                        f"lacunae preserved." + extra +
                        (f" Colophon/end-matter excluded from verse count: {' | '.join(colophons[:4])}." if colophons else "")),
                    "source_edition": SRC[grantha],
                    "verification_status": "draft",
                    "total_expected_verses": len(records),
                    "is_sample_subset": False,
                    "updated_at": "2026-12-28T00:00:00Z",
                    "shlokas": records,
                }
                (outdir / f"chapter-{adhyaya:02d}.json").write_text(
                    json.dumps(chapter, ensure_ascii=False, indent=2) + "\n", encoding='utf-8')
            summary[grantha][sthana[0]] = (len(chapters), total)
            print(grantha, sthana[0], 'chapters', len(chapters), 'records', total)
    print(json.dumps(summary))

if __name__ == '__main__':
    main()
