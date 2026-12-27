#!/usr/bin/env python3
"""Convert Sanskrit Wikisource Bhavaprakasha Nighantu (CC BY-SA 4.0) to draft chapter JSONs.

Source (inspected 2026-12-27): sa.wikisource.org
- Vargas 2-24: भावप्रकाशः/पूर्वखण्डे भावप्रकाशनिघण्टुः (one page, ==varga== headings)
- Varga 1 (Mishravarga): tail of भावप्रकाशः/पूर्वखण्डे प्रकरण ०१-०६ after
  ':;अथ षष्ठं मिश्रप्रकरणम् ६' (verses 1-249 + colophon)
Index page states provenance: Bhavaprakasha by Bhavamishra, ed. Brahmashankar
Mishra 1969, typed Pramod Sharma, proofread Maya Nand Sastri, font conversion
Claude Setzer / Ralph Bunker (Maharishi University Vedic Literature Collection
RTF). Plain transcription, no scan/ProofreadPage backing. Site licence
CC BY-SA 4.0 (rightsinfo API). Mula only, no commentary.

Format: colon-prefixed Devanagari lines, blank-line separated verses,
Devanagari numeral at end of last line (vargas 2-10: every 10th dotted
'varga.verse'), no dandas. Unnumbered ':अथ…' lines are section headings /
editorial glosses -> per-verse notes, never mula. Colophons -> summary_note.
One modern {{टिप्पणी|…}} note (Dhanyavarga) stripped entirely.
Font-conversion '!' artefacts cleaned by deterministic rules below; any
remaining '!' removed and the verse flagged with source line in notes.
Devanagari is source-native; IAST by deterministic transliteration here.
Draft everywhere, 0 verified. Nighantu ONLY (Purvakhanda Mishraprakarana);
the rest of Bhavaprakasha is NOT included.
"""
import argparse, json, re, unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEV_DIGITS = str.maketrans("०१२३४५६७८९", "0123456789")

# --- Devanagari -> IAST (deterministic) ---
VOWELS = {'अ':'a','आ':'ā','इ':'i','ई':'ī','उ':'u','ऊ':'ū','ऋ':'ṛ','ॠ':'ṝ','ऌ':'ḷ','ॡ':'ḹ','ए':'e','ऐ':'ai','ओ':'o','औ':'au'}
SIGNS = {'ा':'ā','ि':'i','ी':'ī','ु':'u','ू':'ū','ृ':'ṛ','ॄ':'ṝ','ॢ':'ḷ','ॣ':'ḹ','े':'e','ै':'ai','ो':'o','ौ':'au'}
CONS = {'क':'k','ख':'kh','ग':'g','घ':'gh','ङ':'ṅ','च':'c','छ':'ch','ज':'j','झ':'jh','ञ':'ñ','ट':'ṭ','ठ':'ṭh','ड':'ḍ','ढ':'ḍh','ण':'ṇ','त':'t','थ':'th','द':'d','ध':'dh','न':'n','प':'p','फ':'ph','ब':'b','भ':'bh','म':'m','य':'y','र':'r','ल':'l','व':'v','श':'ś','ष':'ṣ','स':'s','ह':'h','ळ':'ḷ'}
OTHER = {'ं':'ṃ','ः':'ḥ','ँ':'ṁ','ऽ':"'",'।':'|','॥':'||','ॐ':'oṃ'}

def dev_to_iast(s):
    out, i, n = [], 0, len(s)
    while i < n:
        c = s[i]
        if c in CONS:
            out.append(CONS[c])
            nxt = s[i+1] if i+1 < n else ''
            if nxt == '्':
                i += 2; continue
            if nxt in SIGNS:
                out.append(SIGNS[nxt]); i += 2; continue
            out.append('a'); i += 1; continue
        if c in VOWELS: out.append(VOWELS[c]); i += 1; continue
        if c in OTHER: out.append(OTHER[c]); i += 1; continue
        if c in SIGNS: out.append(SIGNS[c]); i += 1; continue
        out.append(c); i += 1
    return ''.join(out)

# --- font-conversion artefact cleanup (deterministic, documented) ---
def clean(line):
    orig = line
    s = line
    s = s.replace('त्र्! यू', 'त्र्यू').replace('त्र्! य', 'त्र्य')
    s = re.sub(r'([क-ह])्! य', r'\1्य', s)          # नेत्र्! यं -> नेत्र्यं, धात्र्! या -> धात्र्या
    s = s.replace('द्रा र्!', 'र्द्रा').replace('द्रो र्!', 'र्द्रो')
    s = s.replace('द्र रं!', 'र्द्रं').replace('द्रा र्', 'र्द्रा')
    s = re.sub(r'\sः!', 'ः', s).replace('ः!', 'ः')  # गुन्द्र ः! -> गुन्द्रः
    s = re.sub(r'\sं!', 'ं', s).replace('ं!', 'ं')  # हरिद्रा ं! -> हरिद्रां
    s = s.replace('ब्रिआ!ह्मणी', 'ब्राह्मणी').replace('विऋ!द्ध', 'वृद्ध')
    flagged = '!' in s
    if flagged:
        s = s.replace('!', '')
    s = re.sub(r'\s+', ' ', s).strip()
    return s, flagged, orig

SOURCE_CH = ("Sanskrit Wikisource Bhavaprakasha Nighantu (CC BY-SA 4.0; "
  "https://sa.wikisource.org/wiki/भावप्रकाशः/पूर्वखण्डे_भावप्रकाशनिघण्टुः and "
  "भावप्रकाशः/पूर्वखण्डे_प्रकरण_०१-०६ for varga 1, retrieved 2026-12-27), "
  "plain transcription (no scan backing) of Bhavaprakasha ed. Brahmashankar Mishra "
  "(1969) per Wikisource index-page provenance (typed Pramod Sharma, proofread Maya "
  "Nand Sastri, font conversion Claude Setzer/Ralph Bunker); mula Devanagari as "
  "transcribed, IAST by deterministic transliteration, pada_breaks from source lines, "
  "dandas supplied at line ends (source has none), section headings/glosses moved to "
  "per-verse notes, modern editorial note stripped, font-conversion artefacts cleaned "
  "deterministically and flagged where uncertain; Nighantu (Purvakhanda Mishraprakarana) "
  "only, rest of Bhavaprakasha not included; no commentary or translation copied; "
  "draft pending print verification. Licensing: CC BY-SA 4.0 per Wikisource rightsinfo.")
SOURCE_V = "Sanskrit Wikisource Bhavaprakasha Nighantu (CC BY-SA 4.0) — draft, pending 1969 print verification"

VARGA_EN = ["Mishravarga","Haritakyadivarga","Karpuradivarga","Guduchyadivarga","Pushpavarga",
 "Vatadivarga","Amradiphalavarga","Dhatupadhaturasoparasaratnoparatnavishopavishavarga",
 "Dhanyavarga","Shakavarga","Mamsavarga","Kritannavarga","Varivarga","Dugdhvarga",
 "Dadhivarga","Takravarga","Navanitavarga","Ghritavarga","Mutravarga","Tailavarga",
 "Sandhanavarga","Madhuvarga","Ikshuvarga","Anekarthavarga"]

def parse_blocks(text):
    """Yield (kind, lines): heading / verse-lines / other."""
    blocks, cur = [], []
    for raw in text.splitlines():
        line = raw.strip()
        if line.startswith('=='):
            if cur: blocks.append(cur); cur = []
            blocks.append(['HEADING:' + line.strip('= ').strip()])
        elif not line:
            if cur: blocks.append(cur); cur = []
        else:
            cur.append(line)
    if cur: blocks.append(cur)
    return blocks

def verse_number_of(lines):
    last = lines[-1]
    m = re.search(r'([०-९]+)(?:\.([०-९]+))?\s*$', last)
    if not m: return None, lines
    num = (m.group(2) or m.group(1)).translate(DEV_DIGITS)
    lines = lines[:-1] + [last[:m.start()].rstrip()]
    return num, [l for l in lines if l]

def convert_varga(varga_no, title_sa, blocks):
    records, pending_notes, colophons = [], [], []
    seen = {}
    for block in blocks:
        if block[0].startswith('HEADING:'):
            continue
        lines = [re.sub(r'^[:;]+', '', l).strip() for l in block]
        lines = [l for l in lines if l]
        if not lines: continue
        joined = ' '.join(lines)
        if '{{' in joined or 'टिप्पणी' in joined:
            pending_notes.append("Modern editorial note in Wikisource source stripped on import (not mula).")
            continue
        if joined.startswith('इति ') or joined.startswith('समाप्त'):
            colophons.append(joined); continue
        # split multi-verse blocks (no blank line between verses in source)
        if any(re.search(r'[०-९](?:\.[०-९]+)?\s*$', l) for l in lines[:-1]):
            sub, subs = [], []
            for l in lines:
                sub.append(l)
                if re.search(r'[०-९](?:\.[०-९]+)?\s*$', l):
                    subs.append(sub); sub = []
            if sub: subs.append(sub)
            for s in subs:
                records_sub, _ = convert_varga(varga_no, title_sa, [[ ':'+x for x in s]])
                for r in records_sub:
                    r['sort_order'] = len(records)+1
                    # dedupe IDs across split
                    base = r['id']
                    if any(x['id'] == base for x in records):
                        r['id'] = base + '-2'
                        r['notes'] = (r['notes'] + f" Duplicate verse number {r['verse_number']} in source; ID disambiguated.").strip()
                    if pending_notes:
                        r['notes'] = (" ".join(pending_notes) + " " + r['notes']).strip(); pending_notes = []
                    records.append(r)
            continue
        num, vlines = verse_number_of(lines)
        if num is None:
            # section heading / gloss -> note on next verse
            pending_notes.append(f"Section heading/gloss in source (not mula): {joined}")
            continue
        cleaned, notes = [], list(pending_notes); pending_notes = []
        for l in vlines:
            c, flagged, orig = clean(l)
            if flagged:
                notes.append(f"Font-conversion artefact '!' in source line '{orig}'; cleaned reading uncertain, print verification needed.")
            cleaned.append(c)
        # supply dandas: single at pada ends, double at verse end
        pada = []
        for idx, c in enumerate(cleaned):
            pada.append(c + ('॥' if idx == len(cleaned)-1 else '।'))
        occ = seen.get(num, 0) + 1; seen[num] = occ
        vid = f"BP.NI.{varga_no}.{num}" + (f"-{occ}" if occ > 1 else "")
        if occ > 1:
            notes.append(f"Duplicate verse number {num} in source varga {varga_no}; verse_number kept verbatim, ID disambiguated with -{occ}.")
        records.append({
            "id": vid, "grantha": "bhavaprakasha", "sthana": "nighantu",
            "adhyaya": varga_no, "verse_number": num,
            "sort_order": len(records)+1, "meter": "Padya",
            "sanskrit_devanagari": "\n".join(pada),
            "transliteration": "\n".join(dev_to_iast(p) for p in pada),
            "pada_breaks": pada,
            "source_edition": SOURCE_V,
            "verification_status": "draft",
            "notes": " ".join(notes),
        })
    if pending_notes and records:
        records[-1]["notes"] = (records[-1]["notes"] + " " + " ".join(pending_notes)).strip()
    return records, colophons

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--nighantu', default=str(ROOT/'staging/raw/wikisource/bhavaprakasha-nighantu.wikitext'))
    ap.add_argument('--prakarana', default=str(ROOT/'staging/raw/wikisource/bhavaprakasha-prakarana01-06.wikitext'))
    ap.add_argument('--outdir', default=str(ROOT/'staging/drafts/bhavaprakasha'))
    a = ap.parse_args()
    out = Path(a.outdir); out.mkdir(parents=True, exist_ok=True)

    # varga 1 from prakarana page tail
    prak = Path(a.prakarana).read_text(encoding='utf-8')
    marker = 'अथ षष्ठं मिश्रप्रकरणम्'
    tail = prak[prak.index(marker):]
    tail = tail.split('\n', 1)[1]  # drop marker line
    vargas = [(1, 'मिश्रवर्गः', parse_blocks(tail))]

    nigh = Path(a.nighantu).read_text(encoding='utf-8')
    blocks = parse_blocks(nigh)
    cur_no, cur_title, cur_blocks = 1, None, []
    for b in blocks:
        if b[0].startswith('HEADING:'):
            if cur_title: vargas.append((cur_no, cur_title, cur_blocks))
            cur_no += 1; cur_title = b[0][8:]; cur_blocks = []
        elif cur_title:
            cur_blocks.append(b)
    if cur_title: vargas.append((cur_no, cur_title, cur_blocks))

    total = 0
    for no, title_sa, blks in vargas:
        records, colophons = convert_varga(no, title_sa, blks)
        total += len(records)
        chapter = {
            "schema_version": "1.0.0", "grantha": "bhavaprakasha", "grantha_code": "BP",
            "sthana": "nighantu", "sthana_code": "NI", "adhyaya": no,
            "title_en": f"{VARGA_EN[no-1]} (Varga {no})",
            "title_sanskrit": f"{title_sa} {no}",
            "summary_note": (f"Bhavaprakasha Nighantu varga {no} ({title_sa}) from Sanskrit Wikisource "
              f"(CC BY-SA 4.0; 1969 Brahmashankar Mishra edition transcription, no scan backing). "
              f"Nighantu only — rest of Bhavaprakasha not included. "
              + (f"Colophon(s) excluded from verse count: {' | '.join(colophons)}. " if colophons else "")
              + "Draft mula only; headings/glosses in per-verse notes; source numbering verbatim."),
            "source_edition": SOURCE_CH,
            "verification_status": "draft",
            "total_expected_verses": len(records),
            "is_sample_subset": False,
            "updated_at": "2026-12-27T00:00:00Z",
            "shlokas": records,
        }
        p = out / f"chapter-{no:02d}.json"
        p.write_text(json.dumps(chapter, ensure_ascii=False, indent=2) + "\n", encoding='utf-8')
        print(no, title_sa, len(records))
    print("TOTAL", total, "vargas", len(vargas))

if __name__ == '__main__':
    main()
