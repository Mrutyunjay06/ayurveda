#!/usr/bin/env python3
"""Link PYQ questions to source shlokas (precision over recall) + heat map.

Methods, in priority order:
  1. manual_existing / curated_override  (scripts/pyq-verse-link-overrides.json)
  2. explicit_ref   - canonical verse id or "Grantha Sthana C.V" cited in prompt
  3. quoted_text    - quoted Sanskrit (roman or Devanagari) found in a verse
  4. curated_rule   - named concept/formulation whose locus is fixed; the rule
                      fires only if the target verse contains the rule keywords
  5. lexical_distinctive - IDF-weighted distinctive-token overlap between
                      prompt+correct option and verse mula, grantha-constrained
                      when the prompt names a grantha; strict thresholds only

Every link records {ref, confidence, method, basis}. shloka_refs is kept in
sync (UI reads it). Unlinked questions are left unlinked: no forced links.
Rerunning is idempotent: auto links are regenerated, manual links preserved.

Usage: python3 scripts/link-pyq-verses.py [--dry-run]
"""
import json, glob, re, sys, math, unicodedata, collections, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DRY = '--dry-run' in sys.argv
IGNORE_KEY = '--ignore-correct-option' in sys.argv
BLOCKED_STATUSES = frozenset({'retired', 'disputed'})
BLOCKED_AUDIT_FLAGS = frozenset({
    'key_conflict',
    'false_positive_ref',
    'image_missing',
    'ocr_artifact',
    'repeated_option',
})

# ---------- normalization ----------
def norm(s):
    s = unicodedata.normalize('NFKD', s or '')
    s = ''.join(c for c in s if not unicodedata.combining(c)).lower()
    s = re.sub(r'[^a-z0-9 ]', ' ', s)
    return [t.replace('aa', 'a').replace('ee', 'i').replace('oo', 'u')
             .replace('sh', 's').replace('ch', 'c').replace('ph', 'f')
             .replace('w', 'v').replace('ksh', 'ks').replace('jn', 'gy')
            for t in s.split()]

SUF = ['ebhyah', 'anam', 'enah', 'ayah', 'esu', 'asya', 'aya', 'ena',
       'ani', 'ini', 'am', 'ah', 'at', 'an', 'a', 'i', 'e', 'u']
def stem(t):
    for s in SUF:
        if t.endswith(s) and len(t) - len(s) >= 4:
            return t[:-len(s)]
    return t

def dev_norm(s):
    return re.sub(r'[^ऀ-ॿ]', '', s or '')

# ---------- corpus ----------
verses, by_id, chapters = [], {}, {}
for f in sorted(glob.glob(os.path.join(ROOT, 'data/samhita/**/*.json'), recursive=True)):
    d = json.load(open(f))
    chapters[(d['grantha'], d['sthana'], d['adhyaya'])] = d
    for s in d.get('shlokas', []):
        v = dict(id=s['id'], grantha=d['grantha'], grantha_code=d.get('grantha_code'),
                 sthana=d['sthana'], sthana_code=d.get('sthana_code'),
                 adhyaya=d['adhyaya'], title=d.get('title_en'),
                 toks=[stem(t) for t in norm(s.get('transliteration', '')) if len(t) >= 3],
                 raw=s.get('transliteration', ''), dev=dev_norm(s.get('sanskrit_devanagari', '')))
        verses.append(v); by_id[v['id']] = v

df = collections.Counter(); inv = collections.defaultdict(list)
for i, v in enumerate(verses):
    for t in set(v['toks']):
        if len(t) >= 4:
            df[t] += 1; inv[t].append(i)
N = len(verses)
idf = {t: math.log(N / (1 + c)) for t, c in df.items()}

vocab = [t for t in df if len(t) >= 5 and df[t] <= 700]
tri = collections.defaultdict(list)
for t in vocab:
    for j in range(len(t) - 2):
        tri[t[j:j+3]].append(t)
_expand_cache = {}
def expand(t):
    """Verse tokens equal to / containing / contained in t (compound match)."""
    if t in _expand_cache:
        return _expand_cache[t]
    if len(t) < 5:
        out = [t] if t in inv else []
    else:
        cand = set()
        for j in range(len(t) - 2):
            cand.update(tri.get(t[j:j+3], []))
        out = [v for v in cand if v == t or (len(t) >= 6 and t in v) or (len(v) >= 6 and v in t)]
    _expand_cache[t] = out
    return out

STOP = set(stem(t) for t in norm(
    "according which following charaka caraka sushruta vagbhata ashtanga hridaya sangraha "
    "samhita acharya mentioned mention is are the of in as per and or an to for with by from "
    "what who how many type types disease diseases treatment lakshana symptoms symptom "
    "features feature indication indicated contraindicated dosha vata pitta kapha statement "
    "statements assertion reason correct incorrect true false given below choose answer "
    "options list match select code most appropriate regarding context reference called "
    "known used use uses patient person one two three four five six seven eight nine ten "
    "first second third chapter adhyaya sthana ayurveda classical text grantha shloka verse"))

GRAN = [(r'carak', 'charaka'), (r'susrut|susrula', 'sushruta'),
        (r'astanga sangraha', 'ashtanga-sangraha'),
        (r'astanga|vagbhat', 'ashtanga-hridaya'), (r'madhav', 'madhava-nidana'),
        (r'sarang', 'sharangadhara'), (r'bhavaprakas|bhava prakas', 'bhavaprakasha'),
        (r'cakradat', 'chakradatta'), (r'\bbhela\b', 'bhela'),
        (r'kashyap|kasyap', 'kashyapa'),
        (r'rasa ratna|rasaratna', 'rasa-ratna-samuccaya'),
        (r'raj nighantu|raja nighantu', 'raja-nighantu')]
def named_granthas(prompt):
    txt = ' '.join(norm(prompt))
    has_as = bool(re.search(r'astanga sangraha', txt))
    hits = set()
    for p, g in GRAN:
        if g == 'ashtanga-hridaya' and has_as and not re.search(r'astanga hriday|vagbhat', txt):
            continue
        if re.search(p, txt):
            hits.add(g)
    return hits, txt

# ---------- curated rules ----------
# (prompt_regex_on_normalized_text, [refs], [keywords that must occur in verse mula], basis)
# Keywords are checked against normalized verse tokens (substring), so a rule
# cannot fire on a verse that does not contain the concept.
RULES = [
    (r'\bagrya|\bagraya', ['CS.SU.25.40'], ['srestham'], 'Charaka agrya-sangraha list'),
    (r'mahakasaya|maha kasaya', ['CS.SU.4.8'], ['pancas', 'mahakasaya'], 'Panchasat Mahakashaya enumeration'),
    (r'janapadodhvamsa|janapadodhwamsa', ['CS.VI.3.10'], ['janapadodhvams'], 'Janapadodhwamsa factors'),
    (r'dharaniya vega|dharaneeya', ['CS.SU.7.4'], ['dharaniy'], 'Dharaniya vega'),
    (r'chatushpada|catuspada|chathushpada', ['CS.SU.9.3'], ['catuspada'], 'Chikitsa chatushpada'),
    (r'trividha roga|trividha.*marga|roga marga', ['CS.SU.11.48'], ['marga'], 'Trividha roga-marga'),
    (r'astau nindita|ashta nindita|ashtau nindita', ['CS.SU.21.3'], ['nindit'], 'Ashta-nindita purusha'),
    (r'santarpana.*roga|apitapana|santarpanajanya', ['CS.SU.23.5'], ['santarpan'], 'Santarpanajanya roga'),
    (r'dasha pranayatana|dasapranayatana|dasa pranayatana', ['CS.SU.29.3'], ['pranayatan'], 'Dasha-pranayatana'),
    (r'arthe dasha|artha dasha|dasa mahamula|dasha mahamula', ['CS.SU.30.3'], ['mahamul'], 'Arthe dasha mahamula / hridaya'),
    (r'pancha panchaka|panca pancaka', ['CS.SU.8.4'], ['pancapancak'], 'Pancha-panchaka'),
    (r'trividha.*aushadha|trividham aushadham|trividha ausadha', ['CS.SU.1.58'], ['ausadh'], 'Trividha aushadha'),
    (r'trisutra|tri sutra', ['CS.SU.1.24'], ['hetu', 'linga'], 'Trisutra'),
    (r'chatushprakara.*ayu|fourfold.*ayu|caturvidha.*ayu', ['CS.SU.1.41'], ['ayus'], 'Chatushprakara ayus'),
    (r'dinacarya.*(brahma|muhurta|awak|opening|phala)|dinacharya.*(brahma|muhurta|awak|opening|phala)', ['AH.SU.2.1'], ['brahma', 'muhurt'], 'Dinacharya opening (AH)'),
    (r'dvividhopakrama|langhana brimhana|dvividhopakramaniya', ['AH.SU.14.1'], ['langhan'], 'Dvividhopakramaniya (AH)'),
    (r'shodhanadi gana|sodhanadi gana', ['AH.SU.15.1'], ['madan'], 'Shodhanadi gana (AH)'),
    (r'agnikarma', ['SS.SU.12.3'], ['agnikarma'], 'Agnikarma (Sushruta)'),
    (r'pancha nidana|panca nidana|nidana panchaka|nidana pancaka', ['MN.NI.1.4'], ['nidana'], 'Nidana-panchaka (Madhava)'),
    (r'sadanga paniya|sadanga paneeya|shadanga paniya|shadanga paneeya', ['SH.MA.2.158'], ['sadanga'], 'Shadanga paniya (Sharangadhara)'),
    (r'dashanga lepa|dasanga lepa', ['SH.UT.11.5'], ['dasanga'], 'Dashanga lepa (Sharangadhara)'),
    (r'sitopaladi', ['CS.CI.8.103'], ['sitopala'], 'Sitopaladi churna (Charaka, Rajayakshma)'),
    (r'hingwadi|hingvadi', ['CS.CI.5.79'], ['hingu'], 'Hingwadi churna-gutika (Charaka, Gulma)'),
    (r'kamsa haritaki|kansa haritaki', ['CS.CI.12.50'], ['kamsa'], 'Kamsa haritaki (Charaka, Shotha)'),
    (r'madhvasava|madvasava', ['CS.CI.7.73'], ['madhv'], 'Madhvasava (Charaka, Kushtha)'),
    (r'chyavanaprasha|cyavanaprasa|chyawanaprasha', ['CS.CI.1.1-62'], ['cyavanapras'], 'Chyavanaprasha (Charaka Rasayana)'),
    (r'brahma rasayana', ['CS.CI.1.1-41'], ['brahma'], 'Brahma rasayana'),
    (r'shilajatu rasayana|silajatu rasayana', ['CS.CI.1.3-48'], ['silajatu'], 'Shilajatu rasayana'),
    (r'triphala rasayana', ['CS.CI.1.3-41'], ['triphala'], 'Triphala rasayana'),
    (r'pippali vardhamana|vardhamana pippali', ['CS.CI.1.3-32'], ['pippali'], 'Pippali vardhamana rasayana'),
    (r'bhallataka rasayana', ['CS.CI.1.2-13'], ['bhallataka'], 'Bhallataka rasayana'),
    (r'achara rasayana|acara rasayana', ['CS.CI.1.4-30'], ['acara'], 'Achara rasayana'),
    (r'medhya rasayana', ['CS.CI.1.3-30'], ['medhya'], 'Medhya rasayana'),
    (r'vataja unmada|vata unmada', ['CS.CI.9.11'], ['unmada'], 'Vataja unmada lakshana'),
    (r'chhinna shvasa|chinna svasa', ['CS.CI.17.53'], ['chinna'], 'Chhinna shvasa lakshana'),
    (r'kitibha kushtha|kitibha kustha', ['CS.CI.7.22'], ['kitibha'], 'Kitibha kushtha lakshana'),
    (r'mridbhakshana|mrdbhakshana', ['CS.CI.16.27'], ['mrd'], 'Mridbhakshanaja pandu'),
    (r'darvyadi leha', ['CS.CI.16.97'], ['darv'], 'Darvyadi leha (Pandu/Kamala)'),
    (r'avasthika chikitsa', ['CS.CI.8.63'], ['avasthika'], 'Avasthika chikitsa (Rajayakshma)'),
    (r'surasava vidhana|surasavavidhanam', ['CS.CI.28.182'], ['surasava'], 'Surasava vidhana (Vatavyadhi)'),
    (r'pushkaramoola|puskaramula', ['CS.SU.25.40'], ['puskaramula'], 'Pushkaramula agrya (hikka-shvasa-kasa-parshvashula)'),
    (r'gokshura.*mutra|mutrakrichchhra.*gokshura|mutrakrcchra.*goksura', ['CS.SU.25.40'], ['goksura'], 'Gokshura agrya (mutrakrichchhra)'),
    (r'vipluta yonivyapad', ['CS.CI.30.36'], ['vipluta'], 'Vipluta yonivyapada'),
    (r'katukadi ghrita', ['CS.CI.30.237'], ['katukadi'], 'Katukadi ghrita (raktapradara)'),
    (r'pushpa netra|puspa netra', ['CS.SI.9.66'], ['puspa'], 'Pushpa-netra (uttarabasti)'),
    (r'nihsukhatvam|nihsukhatva', ['AH.SU.13.15'], ['sukha'], 'Kapha chikitsa sutra (AH)'),
    (r'vatanulomana.*manda|manda.*vatanulomana', ['AH.SU.6.29'], ['manda'], 'Manda guna (AH)'),
    (r'moordhini taila|murdha taila|murdhini taila', ['AH.SU.3.28'], ['taila'], 'Murdha-taila in hemanta (AH ritucharya)'),
    (r'shringverambu|srngverambu|shringavera ambu', ['AH.SU.3.18'], ['srngvera'], 'Shringverambu in vasanta (AH)'),
    (r'dushivishari|dusivisari', ['SS.KA.2.50'], ['dusivisari'], 'Dushivishari agada (Sushruta)'),
    (r'paniya kshara|paniya ksara', ['SS.SU.11.8'], ['ksara'], 'Paniya kshara indications (Sushruta)'),
    (r'nirvisha jalauka|nirvis jalauka|nirvish jalauka', ['SS.SU.13.12'], ['jalauk'], 'Nirvisha jalauka (Sushruta)'),
    (r'manya stambha.*karna|karna vedha.*lohitika', ['SS.SU.16.3'], ['karna'], 'Karnavedha sira (Sushruta)'),
    (r'payana.*taila|taila payana', ['SS.SU.8.16'], ['payana'], 'Shastra payana (Sushruta)'),
    (r'pushpa kasisa|puspa kasisa', ['AH.UT.9.20'], ['kasisa'], 'Pushpa-kasisa anjana (AH)'),
    (r'snigdha shukla mukhekshana|snigdha sukla mukheksana', ['AH.UT.2.46'], ['snigdha'], 'Balashosha lakshana (AH)'),
    (r'mahati neela pidaka|mahati nila pidaka', ['CS.SU.17.89'], ['vinata'], 'Vinata prameha-pidaka'),
    (r'kinakhara|khara sparsha.*kitibha|khara sparsa', ['CS.CI.7.22'], ['kitibha'], 'Kitibha khara-sparsha'),
    (r'utpindita.*unmada|utpindatarunakshata', ['CS.CI.9.11'], ['unmada'], 'Vataja unmada sign'),
    (r'raktaika lochana|raktaika locana', ['CS.CI.17.53'], ['raktaika'], 'Chhinna shvasa sign'),
    (r'shariramupachinoti|sariramupachinoti', ['CS.SU.27.4'], ['snigdha'], 'Snigdham ashniyat phala'),
    (r'dirgha darshina|dirghadarsina', ['CS.SA.4.37'], ['satva'], 'Aindra satva'),
    (r'sarvabuddhayanga|buddhyanga heena|buddhyanga hina', ['CS.SA.4.39'], ['satva'], 'Vanaspatya satva'),
    (r'jagaruka.*ruksha|ruksha guna.*jagaruka|vatala prakriti', ['CS.VI.8.98'], ['jagaruk'], 'Vata prakriti ruksha guna'),
    (r'mamsa shonita upachaya|mamsa sonita upacaya', ['CS.SA.4.21'], ['mamsa'], 'Garbha mamsa-shonita upachaya month'),
    (r'varna.*sparshagyana|varna.*sparsa.*sira', ['SS.SA.7.8'], ['sira'], 'Raktavaha sira karma'),
    (r'kledavahana|bastipurana', ['SS.SU.15.5'], ['purisa'], 'Purisha/mutra karma (Sushruta)'),
    (r'anupravishta guna|anupravista guna', ['CS.SA.1.27'], ['vayu'], 'Anupravishta guna of vayu'),
    (r'karma.*sanyoga vibhaga|guna.*sanyoga vibhaga', ['CS.SU.1.49'], ['karma'], 'Karma definition (sanyoga-vibhaga)'),
    (r'bhaishajya kala.*samana|samana vata.*bhaishajya|madhyabhojana', ['CS.CI.30.297'], ['samana'], 'Bhaishajya-kala samana vayu'),
    (r'virechana dravya.*panchabhautika|pancabhautika.*virecana', ['SS.SU.41.6'], ['virecana'], 'Virechana dravya panchabhautika'),
    (r'dadhi.*night|curd.*night|dadhi.*ratri', ['CS.SU.7.61'], ['dadhi'], 'Dadhi at night'),
    (r'ativisha.*pratinidhi|pratinidhi.*ativisha|abhava pratinidhi', ['BP.NI.2.98'], ['ativisa'], 'Abhava-pratinidhi dravya (Bhavaprakasha)'),
    (r'haritaki.*weight|shreshtha haritaki|srestha haritaki', ['BP.NI.2.20'], ['haritaki'], 'Shreshtha haritaki weight (Bhavaprakasha)'),
    (r'pachampacha|pacampaca', ['BP.NI.2.200'], ['daruharidra'], 'Pachampacha synonym'),
    (r'gandhaka druti', ['RR.AD.3.18'], ['gandhaka'], 'Gandhaka druti (RRS)'),
    (r'gara musha|gara musa', ['RR.AD.10.42'], ['musha'], 'Gara musha (RRS)'),
    (r'rasashala|rasasala.*direction|ishana kona', ['RR.AD.6.4'], ['rasasala'], 'Rasashala (RRS)'),
    (r'amavata.*cikitsa sutra|cikitsa sutra.*amavata|amavata.*sequence', ['CD.AD.25.1'], ['langhana', 'svedana'], 'Amavata chikitsa sutra (Chakradatta)'),
    (r'urustambha.*(snehana|basti|virecana|vamana|contraindicat)', ['CS.CI.27.20'], ['snehana', 'vamana'], 'Urustambha panchakarma contraindication'),
    (r'nil orally|abhukta.*karma|before surgery.*bhagandara', ['SS.SU.5.16'], ['abhukta'], 'Abhuktavata karma indications (Sushruta)'),
    (r'triphala rasayana.*anupana|anupana.*triphala', ['CS.CI.1.3-45'], ['triphala', 'ksaudra'], 'Triphala rasayana with kshaudra-sarpi'),
    (r'dasamularista|dashamoolarishta|dasamoolarista', ['SH.MA.10.77'], ['dasamula'], 'Dashamoolarishta (Sharangadhara)'),
    (r'mahapaisacika|mahapaisachika', ['CS.CI.9.48'], ['mahapaisacika'], 'Mahapaisachika ghrita (Charaka Unmada)'),
    (r'navayasa curna|navayasa churna', ['CS.CI.16.71'], ['navayasa'], 'Navayasa churna (Charaka Pandu)'),
    (r'candraprabha|candraprabha vati|chandraprabha', ['SH.MA.7.40'], ['candraprabha'], 'Chandraprabha guggulu/vati (Sharangadhara)'),
    (r'ksirapaka|ksheera paka|kshira paka', ['SH.MA.2.161'], ['ksirapaka'], 'Kshirapaka vidhi (Sharangadhara)'),
    (r'sarpirguda', ['BH.CI.4.38'], ['sarpirguda'], 'Sarpirguda (Charaka Kshatakshina)'),
    (r'tandulodaka.*raktapradara|tandulodaka.*pradara', ['SH.MA.5.22'], ['tandulodaka'], 'Tanduliyaka kalka with tandulodaka in raktapradara (Sharangadhara)'),
    (r'dantadhavana.*12|12 anguli.*danta|danta dhavana kashta', ['AH.SU.2.3'], ['danta'], 'Dantadhavana length (AH Dinacharya)'),
    (r'savagandhi|savagandha', ['MN.NI.52.22'], ['savagandhi'], 'Kardama visarpa savagandhi'),
    (r'rakta eka locana|raktaika locana|red color in one eye', ['CS.CI.17.53'], ['raktaika'], 'Chhinna shvasa raktaika-lochana'),
    (r'purisarakshana|pureesharakshana|retention of faeces', ['CS.CI.8.42'], ['purisa'], 'Purisha-rakshana in Rajayakshma'),
    (r'urdhvaga raktapitta|urdhwaga rakthapitha', ['CS.CI.4.57'], ['raktapitta'], 'Urdhvaga raktapitta chikitsa'),
    (r'bahudrava.*kapha|kapha.*bahudrava', ['CS.NI.4.6'], ['bahudrava'], 'Kaphaja prameha bahudrava shleshma'),
    (r'viprakrishta nidana.*jvara|rudrakopa', ['CS.CI.3.14'], ['rudrakopa'], 'Jvara pravritti rudrakopa'),
    (r'samgraha grahani|sangraha grahani', ['MN.NI.4.4-2'], ['sangrahagrahani'], 'Sangraha grahani (Madhava)'),
    (r'(apatantraka|apatanaka).*(shirovirechana|sirovirecana|nasya)|(shirovirechana|sirovirecana|nasya).*(apatantraka|apatanaka)', ['CS.SI.2.22'], ['apatantraka'], 'Apatanaka/apatantraka shirovirechana'),
    (r'anusukha mardana|anu sukha mardana', ['AH.SU.2.12'], ['mardayet'], 'Anusukha mardana after vyayama (AH Dinacharya)'),
    (r'dinacarya.*phala|dinacharya.*phala|abhyanga.*vyayama.*udvartana', ['AH.SU.2.8'], ['abhyanga'], 'Dinacharya karma-phala: abhyanga (AH)'),
]

# ---------- overrides ----------
def load_deny(raw_deny):
    """Load deny list supporting both legacy bare qid strings and (qid, ref) pairs.
    Accepted formats:
      - "Q.ID"                         -> denies all auto-links for that question
      - "Q.ID::REF"                    -> denies only (qid, ref)
      - {"qid": "Q.ID", "ref": "REF"}  -> denies only (qid, ref)
    """
    deny_qids = set()
    deny_pairs = set()
    for entry in raw_deny or []:
        if isinstance(entry, str):
            if '::' in entry:
                qid, ref = entry.split('::', 1)
                deny_pairs.add((qid.strip(), ref.strip()))
            else:
                deny_qids.add(entry.strip())
        elif isinstance(entry, dict):
            qid = (entry.get('qid') or entry.get('id') or '').strip()
            ref = (entry.get('ref') or '').strip()
            if qid and ref:
                deny_pairs.add((qid, ref))
            elif qid:
                deny_qids.add(qid)
    return deny_qids, deny_pairs

ov_path = os.path.join(ROOT, 'scripts/pyq-verse-link-overrides.json')
overrides = json.load(open(ov_path)) if os.path.exists(ov_path) else {}
DENY_QIDS, DENY_PAIRS = load_deny(overrides.get('deny', []))
FORCE = overrides.get('force', {})   # qid -> [{ref, confidence, method, basis}]

def is_denied(qid, ref):
    return qid in DENY_QIDS or (qid, ref) in DENY_PAIRS

# ---------- explicit citation ----------
STHANA_CODE = {'sutra': 'SU', 'sutrasthana': 'SU', 'nidana': 'NI', 'nidanasthana': 'NI',
               'vimana': 'VI', 'vimanasthana': 'VI', 'sharira': 'SA', 'sharirasthana': 'SA',
               'sarira': 'SA', 'indriya': 'IN', 'indriyasthana': 'IN',
               'chikitsa': 'CI', 'cikitsa': 'CI', 'chikitsasthana': 'CI',
               'kalpa': 'KA', 'kalpasthana': 'KA',
               'kalpasiddhi': 'KS', 'kalpasiddhisthana': 'KS',
               'siddhi': 'SI', 'siddhisthana': 'SI',
               'khila': 'KH', 'khilasthana': 'KH',
               'uttara': 'UT', 'uttaratantra': 'UT'}
GRAN_CODE = {'charaka': 'CS', 'sushruta': 'SS', 'ashtanga-hridaya': 'AH',
             'ashtanga-sangraha': 'AS', 'madhava-nidana': 'MN', 'sharangadhara': 'SH',
             'bhela': 'BH', 'kashyapa': 'KS', 'harita': 'HA', 'bhavaprakasha': 'BP',
             'chakradatta': 'CD', 'siddhayoga': 'SY', 'rasa-ratna-samuccaya': 'RR',
             'rasarnava': 'RA', 'rasaratnakara': 'RK', 'rasa-hridaya-tantra': 'RH',
             'kalyanakaraka': 'KK', 'ayurvedasutram': 'AY', 'raja-nighantu': 'RN',
             'dhanvantari-nighantu': 'DN', 'madanapala-nighantu': 'MP',
             'ashtanga-nighantu': 'AN'}
GRAN_CODE_ALT = '|'.join(GRAN_CODE.values())
# Anchored positional parser: segment 0 is grantha_code (KS = Kashyapa),
# segment 1 is sthana_code (AH.KS = Ashtanga Hridaya Kalpasiddhisthana).
SHLOKA_REF_RE = re.compile(rf'^({GRAN_CODE_ALT})\.([A-Z]{{2,3}})\.(\d+)\.([A-Za-z0-9-]+)$')
INLINE_SHLOKA_REF_RE = re.compile(rf'(?<![A-Za-z0-9.])({GRAN_CODE_ALT})\.([A-Z]{{2,3}})\.(\d+)\.([A-Za-z0-9-]+)(?![A-Za-z0-9.-])')

def parse_shloka_ref(ref):
    m = SHLOKA_REF_RE.match((ref or '').strip())
    if not m:
        return None
    return {'grantha_code': m.group(1), 'sthana_code': m.group(2),
            'adhyaya': int(m.group(3)), 'verse': m.group(4)}

def explicit_refs(q):
    refs = []
    for m in INLINE_SHLOKA_REF_RE.finditer(q['prompt']):
        refs.append(m.group(0))
    txt = ' '.join(norm(q['prompt']))
    allow, _ = named_granthas(q['prompt'])
    for g in allow:
        code = GRAN_CODE.get(g)
        if not code:
            continue
        for m in re.finditer(r'\b(sutrasthana|sutra|nidanasthana|nidana|vimanasthana|vimana|'
                             r'sharirasthana|sharira|sarira|indriyasthana|indriya|'
                             r'chikitsasthana|chikitsa|cikitsa|kalpasiddhisthana|kalpasiddhi|'
                             r'kalpasthana|kalpa|siddhisthana|siddhi|khilasthana|khila|'
                             r'uttaratantra|uttara)\s*(?:sthana)?\s*(\d+)\s*[./]\s*(\d+)', txt):
            refs.append(f"{code}.{STHANA_CODE[m.group(1)]}.{m.group(2)}.{m.group(3)}")
    return [r for r in dict.fromkeys(refs) if r in by_id]

# ---------- quoted text ----------
def quoted_refs(q):
    allow, _ = named_granthas(q['prompt'])
    out = []
    # Devanagari segments
    for seg in re.findall(r'[ऀ-ॿ][ऀ-ॿ\s।॥,.-]{10,}', q['prompt']):
        d = dev_norm(seg)
        if len(d) < 14:
            continue
        hits = [v for v in verses if (not allow or v['grantha'] in allow) and d[:40] in v['dev']]
        if len(hits) == 1:
            out.append((hits[0]['id'], 'Devanagari quotation matched verbatim in mula'))
        elif 1 < len(hits) <= 3 and allow:
            out.append((hits[0]['id'], 'Devanagari quotation matched in named grantha mula'))
    # Roman quoted segments: contiguous stemmed token run in verse
    for seg in re.findall(r'[“"‘\']([^“”"‘’\']{14,220})[”"’\']', q['prompt']):
        toks = [stem(t) for t in norm(seg) if len(t) >= 3]
        if len(toks) < 3:
            continue
        # candidate verses via rarest token
        rare = min(toks, key=lambda t: df.get(t, 9999))
        if df.get(rare, 9999) > 400:
            continue
        hits = []
        for i in inv.get(rare, []):
            v = verses[i]
            if allow and v['grantha'] not in allow:
                continue
            vt = v['toks']
            for j in range(len(vt) - 2):
                run = 0
                while j + run < len(vt) and run < len(toks) and vt[j+run] == toks[run]:
                    run += 1
                if run >= 3:
                    hits.append((run, v['id'])); break
        if hits:
            hits.sort(reverse=True)
            if hits[0][0] >= 4 or len(hits) == 1:
                out.append((hits[0][1], f'quoted Sanskrit phrase ({hits[0][0]} contiguous words) in mula'))
    # Unquoted Sanskrit phrase: a distinctive 3-token contiguous run anywhere
    # in the prompt that occurs in exactly one verse (grantha-constrained when
    # a grantha is named). Many papers print the mula phrase without quotes.
    if not out:
        toks = [stem(t) for t in norm(q['prompt']) if len(t) >= 3]
        for j in range(len(toks) - 2):
            gram = toks[j:j + 3]
            if any(t in STOP or df.get(t, 9999) > 400 for t in gram):
                continue
            rare = min(gram, key=lambda t: df.get(t, 9999))
            hits = []
            for i in inv.get(rare, []):
                v = verses[i]
                if allow and v['grantha'] not in allow:
                    continue
                vt = v['toks']
                if any(vt[k:k + 3] == gram for k in range(len(vt) - 2)):
                    hits.append(v['id'])
            if len(hits) == 1:
                out.append((hits[0], 'Sanskrit phrase (3 contiguous words) in mula'))
                break
    return out

# ---------- lexical ----------
MEGA = {'CS.SU.25.40', 'CS.SU.19.4', 'CS.SU.4.8', 'CS.SU.4.15',
        'CS.VI.8.139', 'CS.SU.26.43'}
def safe_correct_option(q):
    if IGNORE_KEY:
        return None
    opts = q.get('options') or []
    ci = q.get('correct_index')
    if isinstance(ci, int) and 0 <= ci < len(opts):
        return opts[ci]
    return None

def lexical(q):
    allow, txt = named_granthas(q['prompt'])
    # chapter named in prompt, e.g. "nidana sthana 15th chapter" / "sutra sthana 21"
    chapter = None
    m = re.search(r'(sutra|nidana|vimana|sarira|sharira|indriya|cikitsa|kalpasiddhi|kalpa|siddhi|khila|uttara)'
                  r'(?:sthana)?\s*(\d+)', txt)
    if m and allow:
        code = STHANA_CODE.get(m.group(1))
        chapter = {(g, code, int(m.group(2))) for g in allow}
    cand = collections.Counter(); matched = collections.defaultdict(set)
    sources = [(q['prompt'], 1.0)]
    key_opt = safe_correct_option(q)
    if key_opt:
        sources.append((key_opt, 0.7))
    for text, w in sources:
        for t in set(stem(x) for x in norm(text) if len(x) >= 4):
            if t in STOP:
                continue
            best = {}
            for vt in expand(t):
                if df.get(vt, 9999) > 700:
                    continue
                for i in inv.get(vt, []):
                    if allow and verses[i]['grantha'] not in allow:
                        continue
                    if chapter and (verses[i]['grantha'], verses[i]['sthana_code'],
                                    verses[i]['adhyaya']) not in chapter:
                        continue
                    sc = idf[vt] * w * (1.0 if vt == t else 0.85)
                    if sc > best.get(i, 0):
                        best[i] = sc
            for i, sc in best.items():
                cand[i] += sc; matched[i].add(t)
    if not cand:
        return None
    best = cand.most_common(25)
    score, i = best[0][1], best[0][0]
    margin = score - (best[1][1] if len(best) > 1 else 0)
    # Effective margin: parallel passages (near-identical mula in another
    # grantha, or the adjacent verse splitting one statement) tie at margin
    # ~0 without making the locus ambiguous. Compare against the best
    # runner whose verse text is genuinely different (token Jaccard < 0.45).
    top_toks = set(verses[i]['toks'])
    eff_margin = score
    for j, c in best[1:]:
        rt = set(verses[j]['toks'])
        jac = len(top_toks & rt) / len(top_toks | rt) if top_toks | rt else 0
        if jac < 0.45:
            eff_margin = score - c
            break
    return dict(ref=verses[i]['id'], score=score, n=len(matched[i]), margin=margin,
                eff_margin=eff_margin,
                tokens=sorted(matched[i]), constrained=bool(allow), chapter=bool(chapter),
                runners=[(verses[j]['id'], round(c, 1)) for j, c in best[1:4]])

def unique_cooccurrence(q):
    key_opt = safe_correct_option(q)
    if not key_opt:
        return None
    allow, txt = named_granthas(q['prompt'])
    def rare(text):
        return sorted(t for t in set(stem(x) for x in norm(text) if len(x) >= 5)
                      if t not in STOP and expand(t)
                      and min(df.get(v, 9999) for v in expand(t)) <= 80)
    def verses_with(t):
        out = set()
        for vt in expand(t):
            if df.get(vt, 9999) <= 200:
                out.update(inv.get(vt, []))
        return out
    pt, at = rare(q['prompt']), rare(key_opt)
    if not pt or not at:
        return None
    pset = set().union(*[verses_with(t) for t in pt])
    aset = set().union(*[verses_with(t) for t in at])
    both = [i for i in pset & aset if not allow or verses[i]['grantha'] in allow]
    if len(both) == 1 and verses[both[0]]['id'] not in MEGA:
        return verses[both[0]]['id'], pt, at
    return None

def verse_has(ref, keywords):
    v = by_id.get(ref)
    if not v:
        return False
    joined = ' '.join(v['toks'])
    return all(stem(k) in joined or k in joined for k in keywords)

# ---------- main ----------
files = [f for f in sorted(glob.glob(os.path.join(ROOT, 'data/qbank/**/*.json'), recursive=True))
         if 'manifest' not in f and 'heat-map' not in f]
stats = collections.Counter(); per_exam = collections.Counter(); per_exam_total = collections.Counter()
per_exam_elig_total = collections.Counter(); per_exam_elig_linked = collections.Counter()
excluded_counts = collections.Counter()
heat = {}
raw_total = total = linked = raw_linked = 0
report_rows = []

def is_excluded(q):
    st = q.get('status')
    flags = set(q.get('audit_flags') or [])
    if st in BLOCKED_STATUSES:
        return True, f'status:{st}'
    hit = sorted(flags & BLOCKED_AUDIT_FLAGS)
    if hit:
        return True, f'flag:{hit[0]}'
    return False, None

for f in files:
    d = json.load(open(f))
    exam = d.get('exam', 'unknown')
    for q in d['questions']:
        raw_total += 1; per_exam_total[exam] += 1
        excluded, excl_reason = is_excluded(q)
        if excluded:
            excluded_counts[excl_reason] += 1
        else:
            total += 1; per_exam_elig_total[exam] += 1

        # preserve manual links (pre-existing refs without auto metadata)
        manual = []
        for lk in q.get('shloka_links', []):
            if lk.get('method') in ('manual_existing', 'curated_override'):
                manual.append(lk)
        if not q.get('shloka_links'):
            for r in q.get('shloka_refs', []):
                if r in by_id:
                    manual.append(dict(ref=r, confidence='high', method='manual_existing',
                                       basis='pre-existing shloka_refs link, retained'))
        links = {lk['ref']: lk for lk in manual}

        def add(ref, conf, method, basis):
            if ref not in by_id or ref in links:
                return
            if method not in ('manual_existing', 'curated_override') and is_denied(q['id'], ref):
                return
            links[ref] = dict(ref=ref, confidence=conf, method=method, basis=basis)

        if q['id'] in FORCE:
            for lk in FORCE[q['id']]:
                add(lk['ref'], lk.get('confidence', 'high'), 'curated_override', lk['basis'])

        # Excluded/quarantined items never enter automatic candidate generation
        if not excluded:
            for r in explicit_refs(q):
                add(r, 'high', 'explicit_ref', 'verse cited explicitly in prompt')
            for r, basis in quoted_refs(q):
                add(r, 'high', 'quoted_text', basis)
            if not links:
                allow_g, txt = named_granthas(q['prompt'])
                for pat, refs, kws, basis in RULES:
                    if allow_g and any(by_id[r]['grantha'] not in allow_g for r in refs if r in by_id):
                        continue
                    if re.search(pat, txt) and all(verse_has(r, kws) for r in refs):
                        for r in refs:
                            add(r, 'high', 'curated_rule', basis)
                        break
            if not links:
                co = unique_cooccurrence(q)
                if co:
                    add(co[0], 'medium', 'unique_cooccurrence',
                        f"only verse containing both prompt term(s) {', '.join(co[1][:4])} "
                        f"and answer term(s) {', '.join(co[2][:4])}")
            if not links:
                lx = lexical(q)
                mega_bar = 28 if lx and lx['ref'] in MEGA else 0
                if lx and lx['score'] >= mega_bar and (
                        (lx['n'] >= 3 and lx['score'] >= 20 and lx['margin'] >= 2) or
                        (lx['n'] >= 3 and lx['score'] >= 16 and lx['margin'] >= 6) or
                        (lx['n'] >= 4 and lx['score'] >= 14 and lx['margin'] >= 8) or
                        (lx['n'] >= 3 and lx['score'] >= 12 and lx['margin'] >= 3) or
                        (lx['n'] >= 4 and lx['score'] >= 10 and lx['margin'] >= 4) or
                        (lx['n'] >= 2 and lx['score'] >= 18 and lx['margin'] >= 9) or
                        (lx['constrained'] and lx['n'] >= 2 and lx['score'] >= 16 and lx['margin'] >= 4) or
                        (lx['chapter'] and lx['n'] >= 2 and lx['score'] >= 12 and lx['margin'] >= 3) or
                        # duplicate-aware tiers (2026-12-28 manual review of
                        # 470 candidates; reviewed rejects are in deny list)
                        (lx['n'] >= 3 and lx['score'] >= 20 and lx['eff_margin'] >= 4) or
                        (lx['n'] >= 3 and lx['score'] >= 16 and lx['eff_margin'] >= 8) or
                        (lx['n'] >= 2 and lx['score'] >= 18 and lx['eff_margin'] >= 8)):
                    conf = 'high' if lx['score'] >= 22 and lx['eff_margin'] >= 4 else 'medium'
                    add(lx['ref'], conf, 'lexical_distinctive',
                        f"distinctive mula tokens {', '.join(lx['tokens'][:8])} "
                        f"(score {lx['score']:.1f}, margin {lx['margin']:.1f}"
                        f"{', grantha named in prompt' if lx['constrained'] else ''})")

        link_list = [links[r] for r in sorted(links)]
        if link_list:
            raw_linked += 1; per_exam[exam] += 1
            if not excluded:
                linked += 1; per_exam_elig_linked[exam] += 1
            for lk in link_list:
                stats[lk['method']] += 1
            seen_ch = set()
            for lk in link_list:
                v = by_id[lk['ref']]
                if (v['grantha'], v['sthana'], v['adhyaya']) in seen_ch:
                    continue
                seen_ch.add((v['grantha'], v['sthana'], v['adhyaya']))
                key = (v['grantha'], v['sthana'], v['adhyaya'])
                h = heat.setdefault(key, dict(grantha=v['grantha'], sthana=v['sthana'],
                                              adhyaya=v['adhyaya'], title=v['title'],
                                              chapter_ref=f"{v['grantha_code']}.{v['sthana_code']}.{v['adhyaya']}",
                                              linked_questions=0, by_exam={}, by_year={}))
                h['linked_questions'] += 1
                h['by_exam'][exam] = h['by_exam'].get(exam, 0) + 1
                yr = str(q.get('year') or 'unknown')
                h['by_year'][yr] = h['by_year'].get(yr, 0) + 1
            report_rows.append((q['id'], exam, q.get('year'), [lk['ref'] for lk in link_list],
                                [lk['method'] for lk in link_list]))
        if not DRY:
            if excluded:
                continue  # Never mutate excluded/quarantined shard items automatically
            if link_list:
                q['shloka_links'] = link_list
                q['shloka_refs'] = [lk['ref'] for lk in link_list]
                # set grantha/sthana/adhyaya when all links share one chapter
                chs = {(by_id[lk['ref']]['grantha'], by_id[lk['ref']]['sthana'],
                        by_id[lk['ref']]['adhyaya']) for lk in link_list}
                if len(chs) == 1 and q.get('grantha') in (None,):
                    g, s, a = next(iter(chs))
                    q['grantha'], q['sthana'], q['adhyaya'] = g, s, a
            else:
                prev = q.get('shloka_links') or []
                if prev and q.get('grantha'):
                    prev_chs = {(by_id[lk['ref']]['grantha'], by_id[lk['ref']]['sthana'],
                                 by_id[lk['ref']]['adhyaya']) for lk in prev if lk['ref'] in by_id}
                    if (q.get('grantha'), q.get('sthana'), q.get('adhyaya')) in prev_chs:
                        q['grantha'] = q['sthana'] = q['adhyaya'] = None
                q.pop('shloka_links', None)
                q['shloka_refs'] = []
    if not DRY:
        new_text = json.dumps(d, ensure_ascii=False, indent=2) + '\n'
        if new_text.rstrip('\n') != open(f).read().rstrip('\n'):
            with open(f, 'w') as fh:
                fh.write(new_text)

heat_list = sorted(heat.values(), key=lambda h: -h['linked_questions'])
heat_doc = dict(
    schema_version='1.0.0',
    generated_by='scripts/link-pyq-verses.py',
    notes=('Linked-question counts per grantha/sthana/adhyaya from shloka_links in the '
           'qbank shards. A question linked to verses in two chapters counts once in each. '
           'Only confident links are included; unlinked questions are not represented. '
           'See docs/pyq-verse-linking.md.'),
    total_questions=raw_total, linked_questions=raw_linked,
    linked_by_exam=dict(per_exam), total_by_exam=dict(per_exam_total),
    links_by_method=dict(stats),
    chapters=heat_list)
if not DRY:
    with open(os.path.join(ROOT, 'data/qbank/heat-map.json'), 'w') as fh:
        json.dump(heat_doc, fh, ensure_ascii=False, indent=2)
        fh.write('\n')

print(f"active_eligible={total} active_linked={linked} ({linked/total:.1%}) | raw_total={raw_total} raw_linked={raw_linked} ({raw_linked/raw_total:.1%}) | excluded={dict(sorted(excluded_counts.items()))}")
print('per exam active linked/eligible:', {e: f"{per_exam_elig_linked[e]}/{per_exam_elig_total[e]}" for e in sorted(per_exam_elig_total)})
print('methods:', dict(stats))
print('top chapters:', [(h['chapter_ref'], h['linked_questions']) for h in heat_list[:15]])
if DRY:
    for r in report_rows:
        print(r)
