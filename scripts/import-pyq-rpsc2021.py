#!/usr/bin/env python3
"""RPSC Lecturer Ayurved 2021 PYQ importer (5 subjects with model keys).

Official RPSC papers (150 Q each: Part-I G.K. + Part-II subject, bilingual
English left / Hindi right, scanned, no text layer) OCR-transcribed from the
English half only (pdftoppm 300dpi, left-half crop, tesseract eng+hin psm 6;
eng+hin because the English column embeds Devanagari shloka quotes that
eng-only OCR garbles),
joined to the official MODEL answer keys issued 16-02-2022 (text layer,
RES 1-4, '*' = deleted). A final key may supersede the model key; every
shard/question is flagged accordingly. '*' in key -> retired. The G.K.
section (Part-I, Q1-30 in all five papers: G.K. History 1-15 +
Geography of Rajasthan 16-30, subject 31-150; verified from the printed
section headings) is retired, excluded from default practice, tagged
modern-psm-research (validator subject is free-form; this is the existing
non-Ayurveda bucket). Subject questions are draft/ai_assisted, 0 verified,
placeholder explanations. Owner decision verbatim+attribution
takedown-ready. Raw PDFs not shipped.

Only the 5 subjects whose model keys were obtained are imported:
Kayachikitsa, Prasuti Tantra & Stri Roga, Shalya Tantra, Agad Tantra,
Rachna Sharir. (Dravyaguna, Kriya, Panchkarma, Rog Nidan, Shalakya papers
exist but their keys were not obtained; not imported.)

Usage:
  python3 scripts/import-pyq-rpsc2021.py [--downloads DIR] [--only SLUG]
          [--cache DIR] [--dry-run]
Downloads dir holds the browser-downloaded PDFs; files are matched by the
official PDF GUID in the filename. OCR text is cached per page in --cache
(default ~/.cache/rpsc2021-ocr; 300dpi page images exceed /tmp) so parse iteration does not re-OCR.
"""
import argparse, collections, glob, importlib.util, json, os, re, shutil, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

spec = importlib.util.spec_from_file_location(
    'bulk', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'import-pyq-bulk.py'))
bulk = importlib.util.module_from_spec(spec); spec.loader.exec_module(bulk)
make_q, write_shard = bulk.make_q, bulk.write_shard

BASE = 'https://rpsc.rajasthan.gov.in/Static'
# slug, id-code, subject tag, display name, exam date, paper guid, key guid
PAPERS = [
    ('kayachikitsa', 'KAYACHIKITSA', 'kayachikitsa', 'Kayachikitsa', '11-11-2021',
     '0E78A10C-9534-4BA4-AF13-B716C680515B', '5CFE1B27-56F6-4929-A32F-FFF7BB8A80DD'),
    ('prasuti', 'PRASUTI', 'prasuti-tantra', 'Prasuti Tantra and Stri Roga', '11-11-2021',
     '17D46946-C46C-4615-9CEF-465171C7BB76', '9CECC7B8-7FFB-47EC-8F6D-0737DD2A44B8'),
    ('shalya', 'SHALYA', 'shalya-tantra', 'Shalya Tantra', '12-11-2021',
     '9B54B52D-CE57-4113-A8A6-70EB09C3CB83', '612C8A81-9E07-473F-8348-BFA56291E268'),
    ('agad', 'AGAD', 'agada-tantra', 'Agad Tantra', '13-11-2021',
     '3DB2F958-73B8-41E0-BE36-961B56F91608', '9B9169B6-8C2F-46B9-BEDA-F6FC2CFFD324'),
    ('rachna', 'RACHNA', 'rachana-sharira', 'Rachna Sharir', '11-11-2021',
     '2FCDD781-7994-401A-B80A-F06A8EDF8ED5', 'ABC303F2-6346-4574-B146-17A701E295A2'),
]
GK_END = 30  # Part-I G.K. Q1-30 (History 1-15, Geography 16-30),
# Part-II subject Q31-150 (printed headings verified per paper)
MODEL_KEY_DATE = '16-02-2022'

# Conservative manual OCR corrections, filled after inspecting page images.
# {slug: {qno: {'prompt': str, 'options': [4 strs]}}}  (partial allowed)
OVERRIDES = {
    # Manually verified against page images (match-list code tables and
    # Devanagari-quote prompts that OCR garbles).
    'kayachikitsa': {
        16: {'prompt': 'Match List-I with List-II and select the answer from the code given below - List-I Peaks: (A) Malkhet (B) Nagpani (C) Bilali (D) Naag Pahar; List-II Range: (1) Central Aravalli (2) South Aravalli (3) North Aravalli. Code - A B C D',
             'options': ['2 1 3 3', '3 2 3 1', '1 3 2 3', '1 2 3 3']},
        19: {'prompt': 'Match List-I with List-II and select the correct answer from the code given below - List-I (Lakes): (A) Navlakha (B) Nakki (C) Ummed Sagar (D) Anup Sagar; List-II (Districts): (1) Sirohi (2) Bundi (3) Bikaner (4) Jodhpur. Code - A B C D',
             'options': ['2 1 4 3', '1 2 4 3', '3 1 4 2', '2 4 1 3']},
        21: {'prompt': 'According to 2020-2021, match the districts of the most forest areas in descending order - Districts: (A) Baran (B) Udaipur (C) Chittorgarh (D) Karauli; Order: (i) I (ii) II (iii) III (iv) IV. Code - A B C D',
             'options': ['ii iii iv i', 'i ii iii iv', 'iii iv ii i', 'ii i iv iii']},
        32: {'prompt': '"मुहुर्दाहो मुहुः शीतं" symptoms according to Acharya Sushruta are -'},
        42: {'prompt': '"पाणिपादं च संशोष्य सिराः सस्नायुकण्डराः" is referred for which disease?'},
        45: {'prompt': 'Prominent treatment by "पंच भद्र क्वाथ" is of -'},
        59: {'prompt': "According to 'Bhaishajyaratnavali', prominent treatment by \"विडङ्गादि लौह\" is of -",
             'options': ['Pandu', 'Kamala', 'Krimi', 'Stholya']},
        65: {'prompt': 'Number of Dushya in Prameha Roga are -',
             'options': ['9', '8', '7', '10']},
        92: {'prompt': '................ khalu cheshta karyartha.'},
        93: {'options': ['Charaka Chikitsa - 1/1/9', 'Charaka Chikitsa - 2/1/12',
                         'Charaka Chikitsa - 2/2/12', 'Charaka Chikitsa - 2/4/12']},
        145: {'prompt': "'सर्वमन्यत् परित्यज्य शरीरमनुपालयेत्' verse is described in which chapter of Charaka Samhita?",
              'options': ['Kushtha chikitsa', 'Kushtha nidan', 'Prameha chikitsa', 'Shosha nidan']},
        149: {'prompt': "'श्लेष्मणं अपणं यत् स्थान्न च मारूतमावहेत्' is the treatment principle of -"},
    },
    'prasuti': {
        # Q1-30 G.K. is the common 11-11-2021 paper (same as Kayachikitsa).
        1: {'prompt': "The vegetable 'Panchkuta' in Rajasthan comprises of -",
            'options': ['Kair, Sangri, Khelra, Amchur and Fogla',
                        'Kair, Sangri, Kumatia, Amchur and Kachri',
                        'Kair, Sangri, Tinda, Amchur and Ber',
                        'Kair, Sangri, Kumatia, Amchur and Gunda']},
        16: {'prompt': 'Match List-I with List-II and select the answer from the code given below - List-I Peaks: (A) Malkhet (B) Nagpani (C) Bilali (D) Naag Pahar; List-II Range: (1) Central Aravalli (2) South Aravalli (3) North Aravalli. Code - A B C D',
             'options': ['2 1 3 3', '3 2 3 1', '1 3 2 3', '1 2 3 3']},
        19: {'prompt': 'Match List-I with List-II and select the correct answer from the code given below - List-I (Lakes): (A) Navlakha (B) Nakki (C) Ummed Sagar (D) Anup Sagar; List-II (Districts): (1) Sirohi (2) Bundi (3) Bikaner (4) Jodhpur. Code - A B C D',
             'options': ['2 1 4 3', '1 2 4 3', '3 1 4 2', '2 4 1 3']},
        21: {'prompt': 'According to 2020-2021, match the districts of the most forest areas in descending order - Districts: (A) Baran (B) Udaipur (C) Chittorgarh (D) Karauli; Order: (i) I (ii) II (iii) III (iv) IV. Code - A B C D',
             'options': ['ii iii iv i', 'i ii iii iv', 'iii iv ii i', 'ii i iv iii']},
        57: {'prompt': 'According to Acharya Harita, Vandhya is how many types?'},
        64: {'prompt': "'Shodhana dravya' varti is indicated in Yoni Vyapad treatment -"},
        69: {'prompt': 'Sharangadharokta Dashmularishta is indicated in ................',
             'options': ['Vandhya', 'Asrugdara', 'Shveta Pradara', 'Vidradhi']},
        76: {'prompt': 'According to Charaka Samhita, match the Acharya with their opinion about first foetal organ developed - A. Kumar Shira Bhardwaj B. Bhadra Kapya C. Videha D. Dhanvantari; a. All body parts b. Indriyan c. Umbilicus (Nabhi) d. Head (Shira). Code - A B C D',
             'options': ['d c b a', 'a b c d', 'b c d a', 'a d c b']},
        100: {'prompt': 'Performing darana on live mudhagarbha leads to ................'},
        102: {'prompt': 'In case of sutika woman belongs to Dhanva bhumi, she should be given ghrita or taila with ................ anupana.'},
        106: {'prompt': 'Pancha Jeeraka Pak is indicated in ................ condition.'},
        120: {'prompt': 'In cryosurgery, the probe tip is cooled to a temperature below ................°C.'},
        121: {'prompt': 'Copper intra uterine device as emergency contraception, should be applied within ................ days to prevent conception following accidental unprotected coitus.'},
        131: {'options': ['4th', '3rd', '6th', '5th']},
        133: {'prompt': "Hegar's sign can be demonstrated between ................ weeks of pregnancy.",
              'options': ['9 to 11', '5 to 6', '10 to 12', '6 to 10']},
        134: {'prompt': 'The following vaccine is contraindicated during pregnancy................',
              'options': ['rubella', 'tetanus', 'rabies', 'hepatitis B']},
        140: {'options': ['8 and 10', '10 and 13', '13 and 16', '16 and 18']},
        145: {'prompt': 'In primigravida, latent phase that exceeds ................ hours, then it is abnormal.'},
        147: {'prompt': "'Lochia rubra' discharge are seen ................ days of puerperium.",
              'options': ['1 - 4 days', '5 - 9 days', '10 - 15 days', '3 - 5 days']},
    },
    'shalya': {
        1: {'prompt': 'Which of the following is not include in "Panchkuta Vegetable"?',
            'options': ['Kair', 'Sangri', 'Khinpoli', 'Kumat']},
        23: {'options': ['iv i iii ii', 'i iv ii iii', 'iv i ii iii', 'ii iv i iii']},
        28: {'options': ['3 4 1 2', '1 2 3 4', '2 3 4 1', '4 1 2 3']},
        31: {'prompt': "'वायोः प्रकृतिभूतस्य व्यापन्नस्य च लक्षणम्। स्थानं कर्म च रोगांश्च वदस्व वदतांवर' According to Acharya Dalhana, what type of 'Sutra' is this?"},
        34: {'prompt': "'तां च द्वादशाङ्गुलां चलत्पाशां कुर्यात्' According to Acharya Dalhana this reference belongs to which of the following?"},
        40: {'prompt': "'आतङ्कोत्पत्तौ यत् तत् ................ कर्म' According to Dalhana commentary which will be correct choice for the above blank space?"},
        44: {'prompt': "'ततो व्रणं समुन्नम्य स्थापयित्वा यथास्थितम्। ................ सूक्ष्मेण सूत्रेण................' According to Sushruta Samhita, this reference is related to which 'Shastra Karma?'"},
        52: {'prompt': "'क्षाराद ................ गर्हीयान् क्रियासु व्याख्यातः, ................ रोगाणामपुनर्भावा ................' This reference of Sushruta is related to -"},
        54: {'prompt': "In which of the following, 'picchila anna' is not given to patient before agnikarma?",
             'options': ['Mudhagarbha', 'Granthi',
                         "If there is 'kathina supta mamsa' in 'vrana'", 'Shleepada']},
        65: {'prompt': 'According to Acharya Dalhana, first and last measure to stop haemorrhage are ................ and ................ respectively.'},
        74: {'prompt': "'आमं विपच्यमानं च सम्यक् पक्वं च यो भिषक्। जानीयात् स भवेद्वैद्यः शेषा ................ ॥' In context to this reference which of the following option is correct?",
             'options': ['Shvapachaha', 'Pranabhisaraha', 'Taskara vrittayaha', 'Rajvaidhyaha']},
        84: {'prompt': "In context to wound healing, correct match for column 'A' and column 'B' is - Column-'A': (A) Early inflammatory phase (B) Proliferative phase (C) Mature phase; Column-'B': (i) Contracted scar (ii) Capillary buds and fibroblasts (iii) Platelet enriched blood clot",
             'options': ['A - (i), B - (ii), C - (iii)', 'A - (ii), B - (iii), C - (i)',
                         'A - (iii), B - (ii), C - (i)', 'A - (iii), B - (i), C - (ii)']},
        87: {'prompt': "In secondary hyperparathyroidism which of the following is/are essential components for surgical intervention? (A) Persistently high serum level intact PTH > 500 pg/ml (B) Estimated volume of the largest gland > 300 - 500 mm3"},
        99: {'options': ['C1', 'C5', 'T1', 'L1']},
        105: {'prompt': "'हृद्वस्त्योरन्तरे ग्रन्थिः सञ्चारी यदि वाऽचलः। चयापचयवान् वृत्तः स ................ इति कीर्तितः ॥' This reference of Sushruta is related to which of the following?"},
        106: {'options': ['Parietal peritoneum is supplied by autonomic nerves',
                          'Abdominal wall is supplied by somatic nerves',
                          'Abdominal organs are supplied by autonomic nerves',
                          'Visceral peritoneum is supplied by autonomic nerves']},
        116: {'prompt': "Which will be correct : match column A with column B in context to Bhagandara chikitsa as per Sushruta? Column-'A': (A) Shataponaka (B) Ushtragreeva (C) Parisravee; Column-'B': (i) use kshara after shastra karma (ii) make vrana like kharjoorpatraka (iii) make vrana in between naadee",
              'options': ['(A)-(iii), (B)-(ii), (C)-(i)', '(A)-(iii), (B)-(i), (C)-(ii)',
                          '(A)-(i), (B)-(ii), (C)-(iii)', '(A)-(ii), (B)-(iii), (C)-(i)']},
        119: {'prompt': "'स्वमार्गप्रतिपन्नास्तु यस्य विण्मूत्रमारुताः। व्युपद्रवः स भिन्नेऽपि कोष्ठे ................ मानवः ॥' Which option is correct with reference to the above context?"},
        126: {'options': ['Proteus', 'Pseudomonas', 'Staphylococcus', 'E.Coli']},
        131: {'prompt': "'शकृन्मार्गस्य बस्तेश्च वायुरन्तरमाश्रितः। ................ वद्धनं ग्रन्थिं करोत्यचलमुन्नतम् ॥' This reference of Sushruta Samhita is related to which of the following?",
              'options': ['Vatabasti', 'Mootratita', 'Vatashtheela', 'Mootrajathara']},
        135: {'prompt': "'पवनेऽनुगुणे सा तु निरेत्यल्पा विशेषतः। सा भिन्नमूर्तिवर्तेन ................ ॥' This reference of Sushruta Samhita is related to which of the following?",
              'options': ['Mutrasravi Vrana', 'Mutrasravi bhagandara', 'Sharkara', 'Mutrakricha']},
        136: {'prompt': "'मणेरधस्तान् कोशश्च ग्रन्थिरूपेण लम्बते ................' This reference of Sushruta is related to which of the following?"},
        150: {'options': ['Vataja', 'Pittaja', 'Kaphaja', 'Medoja']},
    },
    'agad': {
        61: {'options': ['30 ml', '50 ml', '20 ml', '100 ml']},
        104: {'options': ['I.P.C. 309', 'I.P.C. 305', 'I.P.C. 313', 'I.P.C. 315']},
        114: {'options': ['Sec. 92 I.P.C.', 'Sec. 97 I.P.C.', 'Sec. 59 I.P.C.', 'Sec. 98 I.P.C.']},
        116: {'options': ['II', 'IV', 'III', 'V']},
        137: {'prompt': 'Match List-1 with List-2 and select the correct answer - List-1: (A) Naloxone (B) BAL (dimercaprol) (C) Penicillamine (D) EDTA; List-2: (1) 3mg/kg body weight (2) 1g twice daily (3) 0.4 to 0.8 mg (4) 30 mg/kg body weight. Code - (A) (B) (C) (D)',
              'options': ['1 2 3 4', '3 1 2 4', '3 1 4 2', '3 4 2 1']},
    },
    'rachna': {
        # Q1-30 G.K. is the common 11-11-2021 paper (same as Kayachikitsa).
        16: {'prompt': 'Match List-I with List-II and select the answer from the code given below - List-I Peaks: (A) Malkhet (B) Nagpani (C) Bilali (D) Naag Pahar; List-II Range: (1) Central Aravalli (2) South Aravalli (3) North Aravalli. Code - A B C D',
             'options': ['2 1 3 3', '3 2 3 1', '1 3 2 3', '1 2 3 3']},
        19: {'prompt': 'Match List-I with List-II and select the correct answer from the code given below - List-I (Lakes): (A) Navlakha (B) Nakki (C) Ummed Sagar (D) Anup Sagar; List-II (Districts): (1) Sirohi (2) Bundi (3) Bikaner (4) Jodhpur. Code - A B C D',
             'options': ['2 1 4 3', '1 2 4 3', '3 1 4 2', '2 4 1 3']},
        21: {'prompt': 'According to 2020-2021, match the districts of the most forest areas in descending order - Districts: (A) Baran (B) Udaipur (C) Chittorgarh (D) Karauli; Order: (i) I (ii) II (iii) III (iv) IV. Code - A B C D',
             'options': ['ii iii iv i', 'i ii iii iv', 'iii iv ii i', 'ii i iv iii']},
        34: {'prompt': 'Match List-I with List-II and select the correct answer - List-I: (i) Sodium Borate (ii) Glycerine (iii) Formaldehyde (iv) Phenol; List-II: (a) Germicides (b) Buffer (c) Wetting agent (d) Preservative',
             'options': ['(i)-(a), (ii)-(b), (iii)-(c), (iv)-(d)',
                         '(i)-(d), (ii)-(c), (iii)-(b), (iv)-(a)',
                         '(i)-(b), (ii)-(c), (iii)-(d), (iv)-(a)',
                         '(i)-(b), (ii)-(d), (iii)-(a), (iv)-(c)']},
        61: {'prompt': 'Select correct option for marma and marma Viddha Lakshana - (i) Ansa Marma (ii) Kakshadhara Marma (iii) Kurpara Marma (iv) Manibandha Marma; (a) Kuni (b) Pakshaghat (c) Kunthata (d) Stabdha Bahuta',
             'options': ['(i)-(a), (ii)-(b), (iii)-(c), (iv)-(d)',
                         '(i)-(d), (ii)-(c), (iii)-(b), (iv)-(a)',
                         '(i)-(d), (ii)-(b), (iii)-(a), (iv)-(c)',
                         '(i)-(d), (ii)-(b), (iii)-(c), (iv)-(a)']},
        97: {'options': ['3rd Cervical Vertebra', '4th Cervical Vertebra',
                         '5th Cervical Vertebra', '6th Cervical Vertebra']},
        98: {'options': ['phase I', 'phase II', 'phase III', 'phase IV']},
        122: {'options': ['Netra', 'Nabhi', 'Nasa', 'Amashaya']},
        126: {'prompt': 'According to Sushruta opinion, match the following lists of defect outbreaks and related arthropathy - List-I Artava disorders: (i) Raktaja (ii) Kapha Vataja (iii) Pitta Kaphaja (iv) Pitta Vataja; List-II Defect: (1) Emaciated (2) Kunpagandhi (3) Granthibhut (4) Putipuyanibham. Answer code -',
              'options': ['(A) (i)-2, ii-4, iii-3, iv-1', '(B) (i)-2, ii-3, iii-4, iv-1',
                          '(C) (i)-1, ii-4, iii-3, iv-2', '(D) (i)-1, ii-3, iii-4, iv-2']},
        150: {'options': ['Heart', 'Brain', 'Liver', 'Spleen']},
    },
}
# Batch 2 (QA sweep): statement/match questions and residue, verified on page images.
_Q13 = {'prompt': 'Read the following statements about Shyamji Krishna Varma - (i) He was the first Indian to be elected as the Chairman of the Ajmer Municipal Committee. (ii) He had also served as the secretary of Maharana Mewar. Choose the correct code -',
        'options': ['Only (i) is true', 'Only (ii) is true',
                    'Neither (i) nor (ii) is true', 'Both (i) and (ii) are true']}
for _slug in ('kayachikitsa', 'prasuti', 'rachna'):  # common 11-11-2021 G.K.
    OVERRIDES[_slug][13] = _Q13
OVERRIDES['kayachikitsa'][5] = {'options': ['Barley, Bajra, Rice', 'Wheat, Finger Millet, Groundnut',
                                            'Bajra, Gram, Finger Millet', 'Groundnut, Finger Millet, Gram']}
OVERRIDES['kayachikitsa'].update({
    80: {'prompt': '"................ नावनं मूर्ध्नि तैलं तर्पणमेव च।" line of treatment is -',
         'options': ['Kampavata', 'Pakshaghaata', 'Khalli', 'Ardita']},
    89: {'prompt': 'Sarpihi pitva ................ Karyam Shonitmokshanam.'},
})
OVERRIDES['prasuti'].update({
    39: {'prompt': 'Copulation on the first day of menstruation leads to ................'},
    114: {'prompt': 'Premature ovarian insufficiency is defined when ovarian failure occurs before the age of ................ years.'},
    129: {'options': ['decidua basalis', 'decidua capsularis', 'decidua vera', 'decidua serotina']},
    139: {'options': ['Chloroquine', 'Mefloquine', 'Primaquine', 'Pentaquine']},
})
OVERRIDES['shalya'].update({
    2: {'prompt': 'Match List-I with List-II and select the correct answer using the code given below - List-I Ekadashi Vrat/Fast: (A) Kamada (B) Nirjala (C) Jal Jhulani (D) Devuthani; List-II Month: (i) Chaitra (ii) Bhadrapada (iii) Jyestha (iv) Kartik. Code - (A) (B) (C) (D)',
        'options': ['i iii iv ii', 'ii iii i iv', 'i iii ii iv', 'iv i ii iii']},
    16: {'prompt': 'Match the following and select the correct answer from the code given below - List-I Region: (A) North Aravalli (B) Middle Aravalli (C) South Aravalli (D) Hadoti Region; List-II Peaks: (i) Tadgarh/Todgarh (ii) Satur (iii) Dilwara (iv) Raghunathgarh. Code - (A) (B) (C) (D)',
         'options': ['i iv iii ii', 'ii i iii iv', 'iv i iii ii', 'iv ii iii i']},
    21: {'prompt': 'Match the following and select the correct answer from the code given below - List-I Lake: (A) Navlakha Sagar (B) Chappar Tal (C) Talab Shahi (D) Bhopal Sagar; List-II District: (i) Dholpur (ii) Bundi (iii) Chittorgarh (iv) Churu. Code - (A) (B) (C) (D)',
         'options': ['ii iv i iii', 'ii iv iii i', 'iv ii i iii', 'i ii iii iv']},
    26: {'prompt': 'Match List-I with List-II and select the correct answer by using the code given below the lists - List-I: (A) Khamnor Hills (B) Gogunda Hills (C) Bairath Hills (D) Chhoti Sadri; List-II: (1) River Berach (2) River Jakham (3) River Banas (4) River Banganga. Code - (A) (B) (C) (D)',
         'options': ['3 1 4 2', '2 3 1 4', '4 2 3 1', '1 4 2 3']},
    29: {'options': ['4 3 2 1', '3 2 1 4', '1 4 3 2', '2 1 4 3']},
    39: {'options': ['Bala', 'Varna', 'Agnikarma', 'Langhana']},
    42: {'prompt': "Which of the options is correct match of column 'A' with column 'B'? 'A': (A) Bhagandara (B) Vidradhi (C) Mamsa Kandi (D) Mutra vriddhi; 'B': (i) Lekhana (ii) Vedhana (iii) Bhedana (iv) Chedana",
         'options': ['A - (ii), B - (iii), C (i), D (iv)', 'A - (iii), B - (i), C (iv), D (ii)',
                     'A - (iv), B - (iii), C (i), D (ii)', 'A - (i), B - (iv), C (ii), D (iii)']},
    46: {'prompt': "Which option is correct match for column 'A' with column 'B'? 'A': (A) Chedana (B) Bhedana (C) Vedhana (D) Bandhana; 'B': (i) Udaka panka poorna driti, basti (ii) Pushpaphala (iii) Pustamaya purusha (iv) 'Sira of dead animal' utpala naala",
         'options': ['A - (i), B - (ii), C - (iv), D - (iii)', 'A - (ii), B - (i), C - (iv), D - (iii)',
                     'A - (iii), B - (iv), C - (i), D - (ii)', 'A - (iv), B - (iii), C - (ii), D - (i)']},
    47: {'prompt': "Which option is correct match for column 'A' with column 'B'? Column-'A': (A) Sakthi Marma (B) Udara - ura marma (C) Prishtha marma (D) Jatru urdhava marma; Column-'B': (i) Kukundara (ii) Lohitaksha (iii) Krikatika (iv) Apalapa",
         'options': ['A - (i), B - (iii), C - (ii), D - (iv)', 'A - (iii), B - (i), C - (iv), D - (ii)',
                     'A - (iv), B - (ii), C - (iii), D - (i)', 'A - (ii), B - (iv), C - (i), D - (iii)']},
    57: {'prompt': "Which is correct match for column 'A' and column 'B' in terms of 'vedhana pramana' by 'Shastra' while performing 'Siravedha' as per Sushruta Samhita? 'A': (A) Mamsala sthana (B) Anya Pradesha (C) Over Asthi; 'B': (i) Ardhayava (ii) Ardhayava or yava (iii) Yava",
         'options': ['A - (iii), B - (i), C - (ii)', 'A - (i), B - (iii), C - (ii)',
                     'A - (iii), B - (ii), C - (i)', 'A - (ii), B - (iii), C - (i)']},
    109: {'prompt': "Which option is correct match of column 'A' with column 'B'? Column-'A': (A) Parisravy udara (B) Baddhagudodara (C) Dakodara; Column-'B': (i) Due to Purisha sanchya guda nirodha occurs (ii) There is Kshobhana, Kampana and shabda like driti filled with water (iii) occurs due to presence of shalya in food",
          'options': ['(A)-(i), (B)-(ii), (C)-(iii)', '(A)-(ii), (B)-(iii), (C)-(i)',
                      '(A)-(iii), (B)-(ii), (C)-(i)', '(A)-(iii), (B)-(i), (C)-(ii)']},
    115: {'options': ['Only statement (A) is correct', 'Only statement (B) is correct',
                      'Only statement (C) is correct', 'Statement (A) and (C) are correct']},
    127: {'prompt': "Correct match : column 'A' with column 'B' is - Column-'A': (A) Shleshmashmari (B) Pitta ashmari (C) Vata ashmari; Column-'B': (i) Kadambapushpavat (ii) Kukutanda Pratikasha (iii) Bhallataka asthi pratima",
          'options': ['(A)-(ii), (B)-(i), (C)-(iii)', '(A)-(i), (B)-(ii), (C)-(iii)',
                      '(A)-(i), (B)-(iii), (C)-(ii)', '(A)-(ii), (B)-(iii), (C)-(i)']},
})
OVERRIDES['shalya'][96] = {'prompt': "'सव्रणस्य तु भग्नस्य व्रणं ........। प्रतिसार्यं कषायैस्तु' Which option is correct in context to this reference of Sushruta?"}
OVERRIDES['prasuti'][117] = {'options': ['Class-IV', 'Class-V', 'Class-VI', 'Class-III']}
OVERRIDES['prasuti'][131] = {'prompt': 'After establishment of the fetal circulation, nutrition is obtained by active and passive transfer from the ................ week onwards.',
                             'options': ['4th', '3rd', '6th', '5th']}
OVERRIDES['shalya'][39] = {'prompt': 'According to Acharya Dalhana, which of the following is not considered in "Pashchata Karma"?',
                           'options': ['Bala', 'Varna', 'Agnikarma', 'Langhana']}
OVERRIDES['shalya'][99] = {'prompt': "Jefferson's fracture is found in which of the following?",
                           'options': ['C1', 'C5', 'T1', 'L1']}
OVERRIDES['agad'][119] = {'options': ['Not a doctor patient relationship',
                                      'It is a doctor patient relationship',
                                      'Duties of a doctor in consultation', 'Professional misconduct']}
OVERRIDES['shalya'][20] = {'prompt': 'Which among the following rivers are not a part of Arabian river system? Select the correct answer from the code given below - (A) Banas River (B) Sabarmati River (C) Western Banas River (D) Kankani River (E) Mahi River. Code -',
                           'options': ['A, C and D', 'A, B and D', 'B, C and E', 'A and D']}
OVERRIDES['rachna'][85] = {'prompt': 'The contrast medium commonly injected into the organ in contrast Radiography is/are - (i) air (ii) Normal saline (iii) Sodium iodide (iv) Barium sulfate',
                           'options': ['(i)', '(ii) and (iii)', '(iv)', '(i), (iii) and (iv)']}
OVERRIDES['agad'].update({
    18: {'prompt': 'Match list-I with list-II and select the correct answer by using the code given below the lists. List-I River: (A) Sabi (B) Berach (C) Kantali (D) Kothari; List-II Place of origin: (i) Gogunda Hills (ii) Sevar Hills (iii) Diver (iv) Khandela Hills. Code - (A) (B) (C) (D)',
         'options': ['ii iv i iii', 'iii iv i ii', 'ii i iv iii', 'iv i ii iii']},
    23: {'prompt': 'Match list-I with list-II and select the correct answer by using the code given below the lists - List-I Lake: (A) Siliserh (B) Band Baretha (C) Gabsagar (D) Talab-e-shahi; List-II District: (i) Dungarpur (ii) Bharatpur (iii) Alwar (iv) Dholpur. Code - (A) (B) (C) (D)',
         'options': ['iii ii i iv', 'iii iv i ii', 'ii iii iv i', 'ii i iv iii']},
    60: {'options': ['Galgolika Poisoning', 'Vishwambhara Poisoning',
                     'Shatpadi Poisoning', 'Ahinduka Poisoning']},
})
# Questions whose printed form cannot be faithfully OCR'd (image/table):
# {slug: {qno: reason}} -> retired with note, text kept as OCR'd if parseable.
FORCE_RETIRE = {}

def find_pdf(downloads, guid):
    hits = glob.glob(os.path.join(downloads, f'*{guid}*.pdf'))
    assert len(hits) == 1, (guid, hits)
    return hits[0]

def ocr_paper(pdf, slug, cache):
    """OCR pages 2..32 (p1 is cover/instructions), English left half."""
    from PIL import Image
    os.makedirs(cache, exist_ok=True)
    pages = {}
    todo = []
    for p in range(2, 33):
        txt_path = os.path.join(cache, f'{slug}-p{p:02d}.txt')
        if os.path.exists(txt_path):
            pages[p] = open(txt_path, encoding='utf-8').read()
        else:
            todo.append(p)
    if todo:
        imgdir = os.path.join(cache, f'{slug}-img')
        os.makedirs(imgdir, exist_ok=True)
        subprocess.run(['pdftoppm', '-gray', '-r', '300',
                        '-f', '2', '-l', '32', pdf, os.path.join(imgdir, 'p')],
                       check=True)
        def one(p):
            src = os.path.join(imgdir, f'p-{p:02d}.pgm')
            im = Image.open(src)
            w, h = im.size
            crop = im.crop((0, 0, int(w * 0.515), int(h * 0.94)))
            cpath = os.path.join(imgdir, f'p-{p:02d}-en.pgm')
            crop.save(cpath)
            txt = subprocess.run(['tesseract', cpath, 'stdout', '-l', 'eng+hin',
                                  '--psm', '6'], check=True,
                                 capture_output=True, text=True, env={**os.environ,'OMP_THREAD_LIMIT':'1'}).stdout
            tsv = subprocess.run(['tesseract', cpath, 'stdout', '-l', 'eng+hin',
                                  '--psm', '6', 'tsv'], check=True,
                                 capture_output=True, text=True,
                                 env={**os.environ, 'OMP_THREAD_LIMIT': '1'}).stdout
            confs = []
            for row in tsv.splitlines()[1:]:
                f = row.split('\t')
                if len(f) >= 12 and f[11].strip():
                    try:
                        c = float(f[10])
                    except ValueError:
                        continue
                    if c >= 0:
                        confs.append(c)
            mean = sum(confs) / len(confs) if confs else 0.0
            out = f'<<<PAGE {p} CONF {mean:.1f}>>>\n' + txt
            open(os.path.join(cache, f'{slug}-p{p:02d}.txt'), 'w',
                 encoding='utf-8').write(out)
            return p, out, mean
        with ThreadPoolExecutor(max_workers=4) as ex:
            for p, out, mean in ex.map(one, todo):
                pages[p] = out
        shutil.rmtree(imgdir, ignore_errors=True)  # 300dpi pages are ~10MB ea
    confs = []
    for p in sorted(pages):
        m = re.match(r'<<<PAGE \d+ CONF ([\d.]+)>>>', pages[p])
        if m:
            confs.append(float(m.group(1)))
    text = '\n'.join(pages[p] for p in sorted(pages))
    return text, (sum(confs) / len(confs) if confs else 0.0)

def parse_key(pdf):
    txt = subprocess.run(['pdftotext', '-layout', pdf, '-'], check=True,
                         capture_output=True, text=True).stdout
    assert 'Model Answer Key' in txt and MODEL_KEY_DATE in txt, txt[:400]
    key = {}
    for m in re.finditer(r'(?m)^\s*(\d{1,3})\s+([1-4*])\s+(?:(\d{1,3})\s+([1-4*]))?\s*$', txt):
        key[int(m.group(1))] = m.group(2)
        if m.group(3):
            key[int(m.group(3))] = m.group(4)
    assert sorted(key) == list(range(1, 151)), (len(key), sorted(set(range(1, 151)) - set(key)))
    return key

HEADING_RE = re.compile(
    r'(?im)^[^\n]*(?:Part\s*[-–—]?\s*(?:I{1,3}|IV|V)\b|G\.?\s*K\.?\s*\([^)]*\)\s*\(\s*\d+\s+to\s+\d+\s*\)'
    r'|\(\s*\d+\s+to\s+\d+\s*\))[^\n]*$')

def strip_noise(s):
    lines = []
    for ln in s.split('\n'):
        t = ln.strip()
        if not t:
            continue
        if re.match(r'<<<PAGE \d+ CONF', t):
            continue
        if re.search(r'Page\s+\d+\s+of\s+32', t):
            continue
        if re.match(r'^\[\d+\]\s*[-–—]?\s*[^\w]*$', t):
            continue
        if re.search(r'(?i)rough\s*work', t):
            break
        if HEADING_RE.match(t):
            continue
        lines.append(t)
    return ' '.join(lines)

def clean(s, qno=None):
    s = strip_noise(s)
    s = (s.replace('‘', "'").replace('’', "'").replace('“', '"')
          .replace('”', '"').replace('–', '-').replace('—', '-')
          .replace('`', "'").replace('|', 'I')
          .replace('§', ' ').replace('¢', ' ').replace('_', ' '))
    s = re.sub(r'[\[(][0-9oOs]{2}[^\]]{0,4}\]\s*[-–—].{0,12}?Page\b.*$', ' ', s)  # page footer (OCR variants)
    s = re.split(r'Part\s*[-–—]\s*I{1,3}\b', s)[0]
    s = re.sub(r'\(\s*\)', '', s)
    s = re.sub(r'[.]{4,}', '................', s)  # printed fill-in blank
    s = re.sub(r'\s+', ' ', s)
    if qno is not None:
        s = re.sub(r'\s+%d\s*[.,]$' % qno, '', s)
    if qno is not None and qno >= 10:
        s = re.sub(r'(?<!\d)%d[.,](?!\d)\s*' % qno, '', s)  # leaked Hindi Q no.
        s = re.sub(r'\s+%d\s*[.,]?$' % qno, '', s)
    s = re.split(r'Space for Rough', s)[0]  # rough-work tail on last question
    s = re.sub(r'\s+(?:e{2,}\s*)+$', '', s)  # OCR residue after last option
    s = re.sub(r'\s+([?.:,;%)])', r'\1', s)
    s = re.sub(r'\(\s+', '(', s)
    return s.strip(' -.*»<')

OPT_PAT = {n: re.compile(r'[\(\[]\s*%s\s*[\)\]]' % ('[1lI|]{1,2}' if n == 1 else str(n)))
           for n in (1, 2, 3, 4)}
OPT_PAT[1] = re.compile(r'(?:[\(\[]\s*[1lI|Q0]{1,2}\s*[\)\]]|\(\s*\)\)|\(\s*\)'
                        r'|(?<![\w(])[Q0]\)|(?<![\w])41\)|(?<![\w(])@(?=\s))')
for _n in (2, 3, 4):  # OCR sometimes doubles the digit: (22) for (2)
    OPT_PAT[_n] = re.compile(r'[\(\[]\s*%d{1,2}\s*[\)\]]' % _n)
OPT_PAT[4] = re.compile(r'(?:[\(\[]\s*4{1,2}\s*[\)\]]|(?<![\w(])4\))')

def split_options(block, qno=None):
    """Return (prompt, [options]) or (prompt, partial options list)."""
    # Match-list questions: List-II is numbered (1)-(4) too; the real
    # options follow the 'Code -' line.
    cm = re.search(r'(?im)^\s*Code\s*[-–—:]?\s*$', block)
    if cm and OPT_PAT[4].search(block, cm.end()):
        prompt, opts = split_options(block[cm.end():], qno)
        head = clean(block[:cm.start()], qno)
        return (head + ' Code - ' + prompt).strip(), opts
    pos, marks = 0, []
    for n in (1, 2, 3, 4):
        m = OPT_PAT[n].search(block, pos)
        if not m:
            break
        marks.append(m)
        pos = m.end()
    if not marks:
        return clean(block, qno), []
    prompt = clean(block[:marks[0].start()], qno)
    opts = []
    for i, m in enumerate(marks):
        end = marks[i + 1].start() if i + 1 < len(marks) else len(block)
        opts.append(clean(block[m.end():end], qno))
    return prompt, opts

def block_score(block):
    _, opts = split_options(block)
    score = 10 * len(opts) + sum(2 for o in opts if len(o) >= 2)
    if len(OPT_PAT[1].findall(block)) > 1:
        score -= 15  # likely merged with next question
    if len(block) > 4000:
        score -= (len(block) - 4000) // 500
    if len(block) < 40:
        score -= 5
    return score

def parse_questions(text):
    """DP over candidate headers 1..150 maximising option-parse score."""
    DIG = {d: d for d in '0123456789'}  # exact digits; lost headers use fallback
    DIG['1'] = '[1iIl|]' if True else '1'
    cand = {}
    line_starts = [(m.start(), m.start()) for m in re.finditer(r'(?m)^(?=\S)', text)]
    for n in range(1, 151):
        digs = ''.join(DIG[d] for d in str(n)) if n == 1 else str(n)
        pat = re.compile(r'(?m)^[^\w\n(]{0,2}%s\s*[.,]+\s+' % digs)
        cand[n] = [(m.start(), m.end()) for m in pat.finditer(text)]
        if not cand[n]:  # header number lost to OCR; DP picks split by options
            cand[n] = None
    for n in range(1, 151):
        if cand[n] is None:
            lo = min([c[0] for c in (cand[n - 1] or [])], default=0) if n > 1 else 0
            nxt = [c[0] for c in (cand[n + 1] or []) if c[0] > lo] if n < 150 else []
            hi = min(nxt) if nxt else len(text)
            cand[n] = [c for c in line_starts if lo < c[0] < hi] or line_starts
    # dp[n][i] = best score for questions n..150 starting at candidate i of n
    NEG = -10 ** 9
    dp = {151: [0]}
    choice = {}
    cand[151] = [(len(text), len(text))]
    for n in range(150, 0, -1):
        dp[n] = []
        for (s, e) in cand[n]:
            best, bestj = NEG, None
            for j, (s2, e2) in enumerate(cand[n + 1]):
                if s2 <= e:
                    continue
                val = block_score(text[e:s2]) + dp[n + 1][j]
                if val > best:
                    best, bestj = val, j
            dp[n].append(best)
            choice[(n, s)] = bestj
    assert cand[1] and max(dp[1]) > NEG // 2, 'no header chain found'
    i = max(range(len(cand[1])), key=lambda k: dp[1][k])
    blocks, pages = {}, {}
    page_marks = [(m.start(), int(m.group(1)))
                  for m in re.finditer(r'<<<PAGE (\d+) CONF', text)]
    for n in range(1, 151):
        s, e = cand[n][i]
        j = choice[(n, s)]
        s2 = cand[n + 1][j][0]
        blocks[n] = text[e:s2]
        pg = [p for pos, p in page_marks if pos < s]
        pages[n] = pg[-1] if pg else None
        i = j
    return blocks, pages

SUSPECT_RE = re.compile(r'[^\x00-\x7F\u0900-\u097F]|[@#~^_\\{}<>]|\b\w*[0-9][A-Za-z]\w*\b|\b[A-Za-z][0-9]\w*\b')

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--downloads', default=os.path.expanduser(
        '~/workspace/browser_downloads/sess-1231896335'))
    ap.add_argument('--only', default=None)
    ap.add_argument('--cache', default=os.path.expanduser('~/.cache/rpsc2021-ocr'))
    ap.add_argument('--dry-run', action='store_true')
    args = ap.parse_args()

    for slug, code, subj_tag, name, exam_date, pguid, kguid in PAPERS:
        if args.only and slug != args.only:
            continue
        paper_pdf = find_pdf(args.downloads, pguid)
        key_pdf = find_pdf(args.downloads, kguid)
        paper_url = f'{BASE}/PreviousQuestionPaper/{pguid}.pdf'
        key_url = f'{BASE}/AnswerKeys/{kguid}.pdf'
        src = f'official paper + model key: {paper_url} ; {key_url}'
        key = parse_key(key_pdf)
        text, mean_conf = ocr_paper(paper_pdf, slug, args.cache)
        headings = [ln.strip() for ln in text.split('\n') if HEADING_RE.match(ln.strip())]
        blocks, pages = parse_questions(text)

        parsed, failures, suspect = {}, [], []
        for n in range(1, 151):
            prompt, opts = split_options(blocks[n], n)
            ov = OVERRIDES.get(slug, {}).get(n, {})
            prompt = ov.get('prompt', prompt)
            opts = ov.get('options', opts)
            parsed[n] = (prompt, opts)
            ok = len(opts) == 4 and all(len(o) >= 1 for o in opts) and len(prompt) >= 8
            if not ok:
                failures.append((n, pages[n], prompt[:90], opts))
            elif SUSPECT_RE.search(prompt + ' ' + ' '.join(opts)) or len(prompt) < 25 \
                    or any(len(o) < 2 for o in opts) or len(set(opts)) < 4:
                suspect.append(n)

        deleted = [n for n in range(1, 151) if key[n] == '*']
        print(f'\n=== {slug} ({name}) exam {exam_date} mean OCR conf {mean_conf:.1f}')
        print('headings:', headings)
        print(f'key deleted (*): {deleted}')
        print(f'parse ok {150 - len(failures)}/150; failures: {[f[0] for f in failures]}')
        for n, pg, pr, opts in failures:
            print(f'  FAIL Q{n} p{pg}: prompt={pr!r} opts={opts}')
        print(f'suspect (inspect): {suspect}')
        if args.dry_run:
            continue

        paper_label = (f'RPSC Lecturer Ayurved Dept-2021 (G.K. & {name}), '
                       f'exam {exam_date}')
        qs = []
        for n in range(1, 151):
            prompt, opts = parsed[n]
            # unparseable: keep OCR text, pad options so schema holds, retire
            unparseable = not (len(opts) == 4 and all(opts) and len(prompt) >= 8)
            if unparseable:
                prompt = prompt or f'[OCR unparseable - see official paper Q{n}]'
                opts = (opts + ['[OCR unparseable - see official paper]'] * 4)[:4]
                opts = [o or '[OCR unparseable - see official paper]' for o in opts]
            if n <= GK_END:
                status = 'retired'
                note = (f'Part-I G.K. section (Q1-{GK_END}) of the RPSC Lecturer '
                        f'Ayurved 2021 paper; retired, excluded from default '
                        f'practice. Answer per official model answer key dated '
                        f'{MODEL_KEY_DATE}; a final key may supersede it.')
                q_subj = 'modern-psm-research'
            elif key[n] == '*':
                status = 'retired'
                note = (f'Deleted (*) in official model answer key dated '
                        f'{MODEL_KEY_DATE}; retired, excluded from default '
                        f'practice. A final key may supersede the model key.')
                q_subj = subj_tag
            elif unparseable or n in FORCE_RETIRE.get(slug, {}):
                status = 'retired'
                reason = FORCE_RETIRE.get(slug, {}).get(
                    n, 'OCR parse incomplete (image/table or illegible scan)')
                note = (f'Retired: {reason}; verify against official paper '
                        f'before use. Answer per official model answer key '
                        f'dated {MODEL_KEY_DATE}; a final key may supersede it.')
                q_subj = subj_tag
            else:
                status = 'draft'
                note = (f'Answer per official model answer key dated '
                        f'{MODEL_KEY_DATE}; a final key may supersede it. '
                        f'OCR-transcribed (English half), spot-check before verified.')
                q_subj = subj_tag
            correct = int(key[n]) - 1 if key[n] != '*' else 0
            q = make_q(f'Q.RPSC.LECT.{code}.2021.{n}', 'STATE_PSC', 2021, n,
                       prompt, opts, correct, status, src, paper_label,
                       note, state_psc_tag='Rajasthan')
            q['subject'] = q_subj
            q['grantha'] = 'modern' if q_subj == 'modern-psm-research' else None
            q['explanation'] = (
                f'Answer per official RPSC model answer key dated '
                f'{MODEL_KEY_DATE} (Lecturer Ayurved Dept-2021, {name}); '
                f'a final key may supersede it; explanation pending review.')
            qs.append(q)
        title = (f'RPSC Rajasthan 2021 · Lecturer Ayurved ({name}) PYQs '
                 f'(Official Paper + Model Key {MODEL_KEY_DATE}, Draft)')
        source_note = (
            f'Verbatim RPSC Lecturer Ayurved Dept-2021 (G.K. & {name}) questions '
            f'(exam {exam_date}; English text of bilingual English/Hindi paper), '
            f'OCR-transcribed from the official scanned PDF (pdftoppm 300dpi, '
            f'English left-half crop, tesseract eng+hin psm 6 (Devanagari '
            f'shloka quotes embedded in English column), mean confidence '
            f'{mean_conf:.1f}; low-confidence items manually checked against page '
            f'images; OCR noise possible, spot-check before verified), joined to '
            f'the official MODEL answer key issued {MODEL_KEY_DATE} - a final key '
            f'may supersede it, so answers are model-key draft, not final. '
            f'Part-I G.K. Q1-{GK_END} retired (excluded from default practice); '
            f'Part-II subject Q{GK_END + 1}-150 draft. '
            + (f'Deleted (*) in model key retired: '
               f'{", ".join("Q" + str(d) for d in deleted)}. ' if deleted else
               'No deletions (*) in model key. ')
            + f'Owner decision verbatim+attribution takedown-ready. '
              f'Draft/ai_assisted, 0 verified, explanations pending. '
              f'Raw PDFs not shipped. Official paper: {paper_url} ; '
              f'model key: {key_url}')
        # write_shard stamps updated_at; fix to import date convention
        write_shard('state-psc', f'rpsc-lecturer-{slug}-2021', title,
                    source_note, qs)
        out = f'data/qbank/state-psc/rpsc-lecturer-{slug}-2021.json'
        d = json.load(open(out, encoding='utf-8'))
        d['updated_at'] = '2026-12-28T00:00:00Z'
        json.dump(d, open(out, 'w', encoding='utf-8'),
                  ensure_ascii=False, indent=2)
        print(out, collections.Counter(q['status'] for q in qs))

if __name__ == '__main__':
    main()
