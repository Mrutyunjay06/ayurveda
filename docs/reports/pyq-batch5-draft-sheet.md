# PYQ Batch 5 Draft Human-Review Triage Sheet (Read-Only, `v3.50.13`)

- **Base:** `origin/main` @ `e1bfbb2` (`v3.50.13`)
- **Source:** `docs/reports/pyq-candidates-priority.json` (`748` total queued)
- **Excluded:** `107` previously triaged questions (`57` from `docs/reports/pyq-batch3-triage-log.md` + `50` from `docs/reports/pyq-batch4-triage-log.md`; `0` overlap)
- **Selected:** next `50` unique `AIAPGET` / `UPSC MO` questions (`Q.AIAPGET.2018.20` – `Q.AIAPGET.2018.79`: `50` AIAPGET 2018; `6` `no_candidate`, `11` with `KS.*`/`AH.KS.*` candidate)
- **Queue remaining after Batch 5:** `591` of `748` (`641 - 50`)
- **Mode:** Read-only draft sheet (`0` edits to `data/samhita/`, `data/qbank/*/*.json`, or `scripts/pyq-verse-link-overrides.json`; `0` automated relinking; `0` `"verified"` items; `pyq_occurrences` untouched)

---

## Next 50 Unique `AIAPGET` / `UPSC MO` Questions

### 5.1 `Q.AIAPGET.2018.20` — `aiapget 2018` · `samhita-siddhanta`
- **Prompt:** Identify this formulation --
- **Options:** `A.` Kumar Kalyan Choorna | `B.` Gangadhar Choorna | `C.` Balchaturbhadra Choorna **[KEY]** | `D.` Gatradoshahar Choorna
- **Top-1:** **`BP.MA.1.575`** | `lexical_similarity` | score `6.11` (`key_only`) | tokens: `['balcaturbhadr']`
- **Devanagari:** किराततिक्तको मुस्तं गुडूची विश्वभेषजम्। किरातादिर्गणो ह्येष चातुर्भद्र कमित्यपि॥
- **IAST:** kirātatiktako mustaṃ guḍūcī viśvabheṣajam| kirātādirgaṇo hyeṣa cāturbhadra kamityapi||
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.2 `Q.AIAPGET.2018.21` — `aiapget 2018` · `shalakya-tantra`
- **Prompt:** Which of the following is a site of Gulma Roga ?
- **Options:** `A.` Shira | `B.` Kantha | `C.` Hridaya **[KEY]** | `D.` Nasa
- **Top-1:** **`AH.CI.2.43`** | `lexical_similarity` | score `11.13` (`prompt_only`) | tokens: `['gulm', 'roga']`
- **Devanagari:** तत्पुष्पगर्भं तच् छीतं सक्षौद्रं पित्तशोणितम् । पित्तगुल्मज्वरश्वासकासहृद्रोगकामलाः ॥
- **IAST:** tat-puṣpa-garbhaṃ tac chītaṃ sa-kṣaudraṃ pitta-śoṇitam | pitta-gulma-jvara-śvāsa-kāsa-hṛd-roga-kāmalāḥ ||
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.3 `Q.AIAPGET.2018.23` — `aiapget 2018` · `swasthavritta`
- **Prompt:** According to Ashtanga Hridaya, Anupana of \"Baalbilwa Yoga\" in the context of Sashoola Pravahika is -
- **Options:** `A.` Madhu + Ghrita | `B.` Shunthi + Takra | `C.` Sharkara + asa | `D.` Guda + Tail **[KEY]**
- **Top-1:** **`AH.CI.10.41`** | `lexical_similarity` | score `13.69` (`prompt+key`) | tokens: `['guda', 'pravahik']`
- **Devanagari:** प्रवाहिकार्शोगुदरुग्रक्तोत्थानेषु चेष्यते । चन्दनं पद्मकोशीरं पाठां मूर्वां कुटन्नटम् ॥
- **IAST:** pravāhikārśo-guda-rug-raktotthāneṣu ceṣyate | candanaṃ padmakośīraṃ pāṭhāṃ mūrvāṃ kuṭannaṭam ||
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.4 `Q.AIAPGET.2018.24` — `aiapget 2018` · `samhita-siddhanta`
- **Prompt:** A case is presented with triad of severe peptic ulceration, Gastric acid hyper secretion, and Non Beta Islet cell tumor. Name the probable diagnosis.
- **Options:** `A.` Guillain Barre Syndrome | `B.` Zollinger Ellison Syndrome **[KEY]** | `C.` Gastroesophageal Reflux Disease | `D.` Irritable Bowel Syndrome
- **Top-1:** **`CS.SU.5.42`** | `lexical_similarity` | score `10.68` (`prompt_only`) | tokens: `['name']`
- **Devanagari:** न रक्ती न विषेणार्तो न शोचन्न च गर्भिणी। न श्रमे न मदे नामे न पित्ते न प्रजागरे॥
- **IAST:** na raktī na viṣeṇārto na śocanna ca garbhiṇī/ na śrame na made nāme na pitte na prajāgare//
- **Competing `KS.SI.8.3`:** `lexical_similarity` | score `9.98` (`prompt_only`) | tokens: `['sever']` | IAST: maṅgalānyeva satataṃ prajānāmabhivardhayet| sarve gṛhasthāḥ severan dānāni ca tapāṃsi ca||
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.5 `Q.AIAPGET.2018.25` — `aiapget 2018` · `kayachikitsa`
- **Prompt:** Administration of Shilajeet with Gomutra for a period of one month is advocated in the treatment of which of the following disease?
- **Options:** `A.` Grahani | `B.` Arsha | `C.` Kumbha Kamala **[KEY]** | `D.` Pravahika
- **Top-1:** **`RR.AD.19.32`** | `lexical_similarity` | score `10.27` (`prompt_only`) | tokens: `['silajit']`
- **Devanagari:** रसगन्धकताम्राणि शिलाजित् कान्तलोहकम्। त्रिकटु चित्रकं कुष्ठं निर्गुण्डी मुषली विषम्॥
- **IAST:** rasagandhakatāmrāṇi śilājit kāntalohakam / trikaṭu citrakaṃ kuṣṭhaṃ nirguṇḍī muṣalī viṣam //
- **Competing `KS.KH.12.6`:** `lexical_similarity` | score `9.07` (`prompt_only`) | tokens: `['gomutr']` | IAST: ṣaṣṭhe māsi puṇyāhe'bhyarcya devatāṃ dvijāṃśca bhojanena santarpya dakṣiṇābhiḥ svasti vācya ca gṛhamadhye vāstumadhye v…
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.6 `Q.AIAPGET.2018.26` — `aiapget 2018` · `kayachikitsa`
- **Prompt:** Which of the following Rasayan is indicated in the management of Apasmara ?
- **Options:** `A.` Taila + **[KEY]** | `B.` Vidanga Rasayan | `C.` Bhallataka Rasayan | `D.` Louha Rasayana
- **Top-1:** **`BP.NI.4.270`** | `lexical_similarity` | score `14.7` (`prompt_only`) | tokens: `['apasmar', 'rasay']`
- **Devanagari:** रसायनी कषायोष्णा स्मृतिकान्तिबलाग्निदा। दोषापस्मारभूताश्रीकुष्ठक्रिमिविषप्रणुत्॥
- **IAST:** rasāyanī kaṣāyoṣṇā smṛtikāntibalāgnidā| doṣāpasmārabhūtāśrīkuṣṭhakrimiviṣapraṇut||
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.7 `Q.AIAPGET.2018.27` — `aiapget 2018` · `shalakya-tantra`
- **Prompt:** Which of the following is NOT a Jwara Mukta Lakshana ?
- **Options:** `A.` Shiro Laghutwam | `B.` Sweda | `C.` Mukha Paka | `D.` Klama **[KEY]**
- **Top-1:** **`AH.CI.1.79`** | `lexical_similarity` | score `7.05` (`prompt_only`) | tokens: `['mukt']`
- **Devanagari:** तानि क्वथितशीतं च वारि मद्यं च सात्म्यतः । सज्वरं ज्वरमुक्तं वा दिनान्ते भोजयेल् लघु ॥
- **IAST:** tāni kvathita-śītaṃ ca vāri madyaṃ ca sātmyataḥ | sa-jvaraṃ jvara-muktaṃ vā dinānte bhojayel laghu ||
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.8 `Q.AIAPGET.2018.28` — `aiapget 2018` · `panchakarma`
- **Prompt:** Which of the following Pathya is advised after Shodhana with Patola Mooladi Yoga in Kushta Chikitsa ?
- **Options:** `A.` Peya with Mudga | `B.` Vilepi with Mudga Yusha | `C.` Purana Shalyodana with Jangala Mamsa Rasa **[KEY]** | `D.` Laja Saktu
- **Top-1:** **`KS.SI.4.2-1`** | `lexical_similarity` | score `18.98` (`prompt+key`) | tokens: `['cikits', 'jangal', 'puran']`
- **Devanagari:** शोधनं पूरणं चैव द्विविधं नस्यमुच्यते कफानिलाधिकत्वे ष --- कवृश्चीकापिप्पलीक्ष्वाकुक्षवकप्रवरकशिग्रबीजशिरीषबीजापामार्गबीजनक्तमालबीज-लसुनबीजमयूरकसैन्धवसौवर्चलवराङ्गत्वग्ज्योतिष्मतीव…
- **IAST:** śodhanaṃ pūraṇaṃ caiva dvividhaṃ nasyamucyate kaphānilādhikatve ṣa --- kavṛścīkāpippalīkṣvākukṣavakapravarakaśigrabījaśirīṣabījāpāmārgabījanaktamālabīja-lasunabījamayūrakasaindhav…
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.9 `Q.AIAPGET.2018.29` — `aiapget 2018` · `shalya-tantra`
- **Prompt:** A patient diagnosed as Vatika Gulma suffers from fever due to aggravated Pitta. Which among the following should be used for the treatment?
- **Options:** `A.` Ghrita Pana | `B.` Sasneha Anulomana **[KEY]** | `C.` Virechana | `D.` Raktamokshana
- **Top-1:** **`AH.CI.14.1`** | `lexical_similarity` | score `11.22` (`prompt_only`) | tokens: `['gulm', 'vatik']`
- **Devanagari:** गुल्मं बद्धशकृद्वातं वातिकं तीव्रवेदनम् । रूक्षशीतोद्भवं तैलैः साधयेद् वातरोगिकैः ॥
- **IAST:** gulmaṃ baddha-śakṛd-vātaṃ vātikaṃ tīvra-vedanam | rūkṣa-śītodbhavaṃ tailaiḥ sādhayed vāta-rogikaiḥ ||
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.10 `Q.AIAPGET.2018.30` — `aiapget 2018` · `kayachikitsa`
- **Prompt:** According to Ayurveda, a patient of Udararoga (Ascites) becomes Achikitsya (Untreatable) after developing which of the following Upadrava (Complication) ?
- **Options:** `A.` Fever | `B.` Rakta pitta | `C.` Shvasa **[KEY]** | `D.` Kamala
- **Top-1:** **`CS.CI.13.49`** | `lexical_similarity` | score `18.15` (`prompt_only`) | tokens: `['acikitsy', 'upadrav']`
- **Devanagari:** तदा++आतुरमुपद्रवाः स्पृशन्ति — छर्द्यतीसारतमकतृष्णाश्वासकासहिक्कादौर्बल्यपार्श्वशूलरुचिस्वरमेदमूत्रसङ्गादयः; तथाविधमचिकित्स्यं विद्यादिति॥
- **IAST:** tadā++āturamupadravāḥ spṛśanti---chardyatīsāratamakatṛṣṇāśvāsakāsahikkādaurbalyapārśvaśūlarucisvaramedamūtrasaṅgādayaḥ; tathāvidhamacikitsyaṃ vidyāditi//
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.11 `Q.AIAPGET.2018.31` — `aiapget 2018` · `panchakarma`
- **Prompt:** Virechana and Upavasa are indicated for the management of which of the following condition ?
- **Options:** `A.` Raktagata Jvara | `B.` Mamsamedagata Jvara **[KEY]** | `C.` Asthi majjagata Jvara | `D.` Rasagata Jvara
- **Top-1:** **`AS.SU.13.2`** | `lexical_similarity` | score `16.87` (`prompt_only`) | tokens: `['upavas', 'virecan']`
- **Devanagari:** श्रेष्ठमुदकमाश्वासनस्तम्भनक्लेदनानाम् । स्नानं सुरा च श्रमहराणाम् । क्षीरं जीवनीयानाम् । मांसं बृंहणीयानाम् । रसः प्रीणनानाम् । लवणमन्नद्रव्यरुचिकराणाम् । तिन्दुकमन्नद्रव्यारुचिकर…
- **IAST:** śreṣṭhamudakamāśvāsanastambhanakledanānām | snānaṃ surā ca śramaharāṇām | kṣīraṃ jīvanīyānām | māṃsaṃ bṛṃhaṇīyānām | rasaḥ prīṇanānām | lavaṇamannadravyarucikarāṇām | tindukamanna…
- **Competing `KS.KA.6.80`:** `lexical_similarity` | score `9.07` (`prompt_only`) | tokens: `['upavas']` | IAST: ata ūrdhvaṃ varaṇabandhamupakramiṣyāmaḥ | bandho hi garbhiṇyāḥ kṣayati prāgaṣṭamānmāsāt ata ūrdhvaṃ pratiṣedhastasyānya…
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.12 `Q.AIAPGET.2018.32` — `aiapget 2018` · `kayachikitsa`
- **Prompt:** \"Krimi Sambhava\" is the symptom of which of the following Kushtha as per Sushruta?
- **Options:** `A.` Shonita Aashrita Kushtha | `B.` Shukra Sthanagata Kushtha | `C.` Meda Ashrita Kushtha | `D.` Asthi Majja Ashrita Kushtha **[KEY]**
- **Top-1:** **`SS.SU.23.13`** | `lexical_similarity` | score `13.56` (`prompt+key`) | tokens: `['majj', 'sambhav']`
- **Devanagari:** भवन्ति चात्र । वसां मेदोऽथ मज्जानं मस्तुलुङ्गं च यः स्रवेत् । आगन्तुस्तु व्रणः सिध्येन्न सिध्येद्दोषसंभवः ॥
- **IAST:** bhavanti cātra / vasāṃ medo'atha majjānaṃ mastuluṅgaṃ ca yaḥ sravet / āgantustu vraṇaḥ sidhyenna sidhyeddoṣasaṃbhavaḥ //
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.13 `Q.AIAPGET.2018.33` — `aiapget 2018` · `samhita-siddhanta`
- **Prompt:** According to Dalhana, Meaning of ‘Mritsna’ is
- **Options:** `A.` Sheeta | `B.` Ruksha | `C.` Madhura | `D.` Pichchhila **[KEY]**
- **Top-1:** _none (`no_candidate`)_
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.14 `Q.AIAPGET.2018.35` — `aiapget 2018` · `samhita-siddhanta`
- **Prompt:** Vak-Pravritti is the function of ______
- **Options:** `A.` Prana Vayu | `B.` Udana Vayu **[KEY]** | `C.` Vyana Vayu | `D.` Apana Vayu
- **Top-1:** **`AH.NI.3.32`** | `lexical_similarity` | score `6.5` (`key_only`) | tokens: `['vayu']`
- **Devanagari:** क्षीणस्य सासृङ्मूत्रत्वं स्याच् च पृष्ठकटीग्रहः । वायुप्रधानाः कुपिता धातवो राजयक्ष्मिणः ॥
- **IAST:** kṣīṇasya sāsṛṅ-mūtra-tvaṃ syāc ca pṛṣṭha-kaṭī-grahaḥ | vāyu-pradhānāḥ kupitā dhātavo rāja-yakṣmiṇaḥ ||
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.15 `Q.AIAPGET.2018.36` — `aiapget 2018` · `rasashastra-bhaishajya`
- **Prompt:** Which among following factor is responsible for Dosha gati from Shakha to Koshta ?
- **Options:** `A.` Vyayama | `B.` Oushnya | `C.` Paka **[KEY]** | `D.` Maruta Drutatwa
- **Top-1:** **`AH.CI.4.8`** | `lexical_similarity` | score `9.58` (`prompt_only`) | tokens: `['gati']`
- **Devanagari:** एते हि कफसंरुद्धगतिप्राणप्रकोपजाः । तस्मात् तन्मार्गशुद्ध्यर्थम् ऊर्ध्वाधः शोधनं हितम् ॥
- **IAST:** ete hi kapha-saṃruddha-gati-prāṇa-prakopa-jāḥ | tasmāt tan-mārga-śuddhy-artham ūrdhvādhaḥ śodhanaṃ hitam ||
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.16 `Q.AIAPGET.2018.38` — `aiapget 2018` · `samhita-siddhanta`
- **Prompt:** The Proportion of individuals with disease in a population is called as _______
- **Options:** `A.` Incidence | `B.` Prevalence **[KEY]** | `C.` Risk Ratio | `D.` Odds Ratio
- **Top-1:** _none (`no_candidate`)_
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.17 `Q.AIAPGET.2018.39` — `aiapget 2018` · `samhita-siddhanta`
- **Prompt:** Statistical graph that illustrates numerical proportion in a circle is called as ________
- **Options:** `A.` Multiple Bar Chart | `B.` Histogram | `C.` Pie Chart **[KEY]** | `D.` Surface Chart
- **Top-1:** **`AH.SU.29.54`** | `lexical_similarity` | score `6.99` (`key_only`) | tokens: `['cart']`
- **Devanagari:** सीव्येन् न दूरे नासन्ने गृह्णन् नाल्पं न वा बहु । सान्त्वयित्वा ततश् चार्तं व्रणे मधुघृतद्रुतैः ॥
- **IAST:** sīvyen na dūre nāsanne gṛhṇan nālpaṃ na vā bahu | sāntvayitvā tataś cārtaṃ vraṇe madhu-ghṛta-drutaiḥ ||
- **Competing `KS.KA.7.37`:** `lexical_similarity` | score `6.99` (`key_only`) | tokens: `['cart']` | IAST: mandāśino yoṣiti jāgarūkāḥ| saṃśodhanairye mṛditāśca martyāḥ | dagdhāśca vaisarpavidāhinaśca| kāsena kopena madena cārt…
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.18 `Q.AIAPGET.2018.40` — `aiapget 2018` · `samhita-siddhanta`
- **Prompt:** Clinical trial consists of _________ phases.
- **Options:** `A.` Eight | `B.` Six | `C.` Four **[KEY]** | `D.` Two
- **Top-1:** _none (`no_candidate`)_
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.19 `Q.AIAPGET.2018.41` — `aiapget 2018` · `samhita-siddhanta`
- **Prompt:** Which Pramana does NOT give the knowledge of Trikaala?
- **Options:** `A.` Yukti | `B.` Anumaana | `C.` Pratyaksha **[KEY]** | `D.` Aptopadesha
- **Top-1:** **`CS.SU.11.21`** | `lexical_similarity` | score `15.78` (`prompt+key`) | tokens: `['pratyaks', 'trikal']`
- **Devanagari:** प्रत्यक्षपूर्वं तिरिविधं त्रिकालं चानुमीयते। वह्निर्निगूढो धूमेन मैथुनं गर्भदर्शनात्॥
- **IAST:** pratyakṣapūrvaṃ tirividhaṃ trikālaṃ cānumīyate / vahnirnigūḍho dhūmena maithunaṃ garbhadarśanāt //
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.20 `Q.AIAPGET.2018.42` — `aiapget 2018` · `samhita-siddhanta`
- **Prompt:** According to Acharya Sushruta ‘Vrikka’ is developed from which of the following ?
- **Options:** `A.` Kapha-Rakta-Meda Prasad | `B.` Rakta Kitta, Mamsa-Meda Prasad | `C.` Rakta Meda prasad **[KEY]** | `D.` Rakta Kitta, Meda Prasad
- **Top-1:** **`SS.CI.6.6`** | `lexical_similarity` | score `6.35` (`key_only`) | tokens: `['prasad']`
- **Devanagari:** तत्र वातानुलोम्यमन्नरुचिरग्निदीप्तिर्लाघवं बलवर्णोत्पत्तिर्मनस्तुष्टिरिति सम्यग्दग्धलिङ्गानि, अतिदग्धे तु गुदावदरणं दाहो मूर्च्छा ज्वरः पिपासा शोणितातिप्रवृत्तिस्तन्निमित्ताश्चोपद…
- **IAST:** tatra vātānulomyamannaruciragnidīptirlāghavaṃ balavarṇotpattirmanastuṣṭiriti samyagdagdhaliṅgāni, atidagdhe tu gudāvadaraṇaṃ dāho mūrcchā jvaraḥ pipāsā śoṇitātipravṛttistannimittā…
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.21 `Q.AIAPGET.2018.44` — `aiapget 2018` · `kriya-sharira`
- **Prompt:** Which of the following Prakriti person is prone to suffer from recurrent Mukhapaka (Mouth ulcers)?
- **Options:** `A.` Vata Prakriti | `B.` Kapha Prakriti | `C.` Samadoshaja Prakriti | `D.` Pitta Prakriti **[KEY]**
- **Top-1:** **`SS.UT.27.11`** | `lexical_similarity` | score `9.07` (`prompt_only`) | tokens: `['mukhapak']`
- **Devanagari:** रक्तास्यो हरितमलोऽतिपाण्डुदेहः श्यावो वा ज्वरमुखपाकवेदनातः। रेवत्या वियथिततनुश्च कर्णनासं मृद्गाति ध्रुवमभिपीडितः कुमारः॥
- **IAST:** raktāsyo haritamalo'atipāṇḍudehaḥ śyāvo vā jvaramukhapākavedanātaḥ/ revatyā viyathitatanuśca karṇanāsaṃ mṛdgāti dhruvamabhipīḍitaḥ kumāraḥ//
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.22 `Q.AIAPGET.2018.45` — `aiapget 2018` · `prasuti-tantra`
- **Prompt:** Which of the ishodhana (Cleansing of Yoni) property ?
- **Options:** `A.` Ghrita | `B.` Taila **[KEY]** | `C.` Vasa | `D.` Majja
- **Top-1:** **`AH.SU.5.40`** | `lexical_similarity` | score `13.77` (`prompt_only`) | tokens: `['isodhan', 'yoni']`
- **Devanagari:** मदापस्मारमूर्छायशिरःकर्णाक्षियोनिजान् । पुराणं जयति व्याधीन् व्रणशोधनरोपणम् ॥
- **IAST:** madāpasmāra-mūrchāya-śiraḥ-karṇākṣi-yoni-jān | purāṇaṃ jayati vyādhīn vraṇa-śodhana-ropaṇam ||
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.23 `Q.AIAPGET.2018.47` — `aiapget 2018` · `rachana-sharira`
- **Prompt:** 'Anagni Sveda' is indicated in which of the following condition?
- **Options:** `A.` Mamsavritta ata | `B.` Medasavritta ata **[KEY]** | `C.` Asthi Avritta Vata | `D.` Majjavritta ata
- **Top-1:** **`AH.CI.1.12`** | `lexical_similarity` | score `5.49` (`prompt_only`) | tokens: `['sved']`
- **Devanagari:** उदीर्य चाग्निं स्रोतांसि मृदूकृत्य विशोधयेत् । लीनपित्तानिलस्वेदशकृन्मूत्रानुलोमनम् ॥
- **IAST:** udīrya cāgniṃ srotāṃsi mṛdū-kṛtya viśodhayet | līna-pittānila-sveda-śakṛn-mūtrānulomanam ||
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.24 `Q.AIAPGET.2018.48` — `aiapget 2018` · `samhita-siddhanta`
- **Prompt:** What is the oga to a Patient ?
- **Options:** `A.` One Yaama | `B.` One Prahara | `C.` One Muhurta **[KEY]** | `D.` One Ghatika
- **Top-1:** **`KK.PA.6.62`** | `lexical_similarity` | score `6.35` (`key_only`) | tokens: `['muhurt']`
- **Devanagari:** प्रत्यक्षं देवतात्मा स भवति मनुजो मानुषांगो द्वितीय--। श्चंद्रादित्यप्रकाशस्सजलजलधरध्वानगंभीरनादः । विद्युन्मालासहस्रद्युतियुतीवलसद्भूषणैर्भूषितांगो । दिव्यस्रक्चंदनाद्यैरमलिनवसनै…
- **IAST:** pratyakṣaṃ devatātmā sa bhavati manujo mānuṣāṃgo dvitīya--| ścaṃdrādityaprakāśassajalajaladharadhvānagaṃbhīranādaḥ | vidyunmālāsahasradyutiyutīvalasadbhūṣaṇairbhūṣitāṃgo | divyasr…
- **Competing `KS.KH.12.8`:** `lexical_similarity` | score `6.35` (`key_only`) | tokens: `['muhurt']` | IAST: taṃ brahmā anumanyatāṃ svāhā | tatastaṃ maṇḍalamadhye tathaiva snātamalaṅkṛtamahatavāsasaṃ kumāraṃ prāṅmukhamupaveśayen…
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.25 `Q.AIAPGET.2018.49` — `aiapget 2018` · `panchakarma`
- **Prompt:** Which of the following drug is indicated for Virechana Karma in Vata Asrig (
- **Options:** `A.` Trivritt | `B.` Aaragwadha **[KEY]** | `C.` Tilvaka | `D.` Sudha
- **Top-1:** **`KS.KH.15.16`** | `lexical_similarity` | score `15.43` (`prompt+key`) | tokens: `['aragvadh', 'virecan']`
- **Devanagari:** अथ पैत्तिके वक्ष्यामः । तद्यथा--धात्रीं स्नेहाभ्यङ्गोपपन्नां वमनविरेचनेनोपक्रमेत् निम्बोदकपिप्पलीकल्केन वामयेत् पिप्पलीलवणयुक्तेन वा दोषनिर्हरणार्थं मृद्वीकेक्षुरसाभयादिभिर्विरेचय…
- **IAST:** atha paittike vakṣyāmaḥ | tadyathā--dhātrīṃ snehābhyaṅgopapannāṃ vamanavirecanenopakramet nimbodakapippalīkalkena vāmayet pippalīlavaṇayuktena vā doṣanirharaṇārthaṃ mṛdvīkekṣurasā…
- **Competing `KS.SI.4.2-1`:** `lexical_similarity` | score `14.34` (`prompt_only`) | tokens: `['karm', 'virecan']` | IAST: śodhanaṃ pūraṇaṃ caiva dvividhaṃ nasyamucyate kaphānilādhikatve ṣa --- kavṛścīkāpippalīkṣvākukṣavakapravarakaśigrabījaś…
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.26 `Q.AIAPGET.2018.50` — `aiapget 2018` · `shalya-tantra`
- **Prompt:** According to Sharngadhara, 'Bhedana' is the Karmukata of which of the following drugs?
- **Options:** `A.` Aaragwadha | `B.` Shyama | `C.` Abhaya | `D.` Katukarohini **[KEY]**
- **Top-1:** **`SH.PU.1.2`** | `lexical_similarity` | score `10.27` (`prompt_only`) | tokens: `['sarngadhar']`
- **Devanagari:** प्रसिद्धयोगा मुनिभिः प्रयुक्ता- श्चिकित्सकैर् ये बहुशो ऽनुभूताः। विधीयते शार्ङ्गधरेण तेषां सुसंग्रहः सज्जनरञ्जनाय॥ 2॥
- **IAST:** prasiddhayogā munibhiḥ prayuktā- ścikitsakair ye bahuśo 'nubhūtāḥ | vidhīyate śārṅgadhareṇa teṣāṃ susaṃgrahaḥ sajjanarañjanāya ||
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.27 `Q.AIAPGET.2018.51` — `aiapget 2018` · `samhita-siddhanta`
- **Prompt:** Which kind of Jatharagni is considered as \"Sarva-Apacharasaha\"?
- **Options:** `A.` Tikshnagni **[KEY]** | `B.` Mandagni | `C.` Vishamagni | `D.` Samagni
- **Top-1:** **`HA.TR.2.41`** | `lexical_similarity` | score `9.07` (`prompt_only`) | tokens: `['jatharagn']`
- **Devanagari:** वातादिपित्तकफशोणित सन्निधानात्स्वेच्छान्नपाननिरतादृतुवैपरीत्यात्। दोषा मलाशयगता जठराग्निबाह्याः सम्प्रेरयन्ति रुधिरा श्रितवह्निपातम्॥
- **IAST:** vātādipittakaphaśoṇita sannidhānātsvecchānnapānaniratādṛtuvaiparītyāt| doṣā malāśayagatā jaṭharāgnibāhyāḥ samprerayanti rudhirā śritavahnipātam||
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.28 `Q.AIAPGET.2018.52` — `aiapget 2018` · `samhita-siddhanta`
- **Prompt:** Which Method is considered as 'Gold Standard' for the diagnosis of Endometriosis ?
- **Options:** `A.` Histological diagnosis | `B.` Double Puncture Laparoscopy **[KEY]** | `C.` Colposcopy | `D.` Laparotomy
- **Top-1:** _none (`no_candidate`)_
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.29 `Q.AIAPGET.2018.53` — `aiapget 2018` · `samhita-siddhanta`
- **Prompt:** A pregnant woman suffering from white or yellowish discharge per vagina is likely to suffer from which of the yapad as a consequence Dharana.
- **Options:** `A.` Karnini onivyapad | `B.` Kaphaja onivyapad | `C.` Prasransini onivyapad | `D.` Upapluta onivyapad **[KEY]**
- **Top-1:** **`CS.SU.19.4`** | `lexical_similarity` | score `15.43` (`prompt+key`) | tokens: `['dharan', 'onivyapad']`
- **Devanagari:** एतानि यथोद्देशमभिनिर्देक्ष्यामः — अष्टावुदराणीति वातपित्तकफसन्निपातप्लीहबद्धच्छिद्रदकोदराणि, अष्टौ मूत्राघाता इति वातपित्तकफसन्निपाताश्मरीशर्कराशुक्रशोणितजाः, अष्टौ क्षीरदोषा इति …
- **IAST:** etāni yathoddeśamabhinirdekṣyāmaḥ--- aṣṭāvudarāṇīti vātapittakaphasannipātaplīhabaddhacchidradakodarāṇi, aṣṭau mūtrāghātā iti vātapittakaphasannipātāśmarīśarkarāśukraśoṇitajāḥ, aṣ…
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.30 `Q.AIAPGET.2018.54` — `aiapget 2018` · `prasuti-tantra`
- **Prompt:** Which of the following is NOT a symptom of “Sadyo Grihita Garbha” according to Charak?
- **Options:** `A.` Tripti | `B.` Tandra | `C.` Pipasa **[KEY]** | `D.` Hridaye Vyatha
- **Top-1:** **`CS.SA.2.22`** | `lexical_similarity` | score `11.06` (`prompt_only`) | tokens: `['garbh', 'sadyo']`
- **Devanagari:** गर्भस्य सद्योऽनुगतस्य कुक्षौ स्त्रीपुंनपुंसामुदरस्थितानाम्। किं लक्षणं? कारणमिष्यते किं सरूपतां येन च यात्यपत्यम्॥
- **IAST:** garbhasya sadyo 'anugatasya kukṣau strīpuṃnapuṃsāmudarasthitānām/ kiṃ lakṣaṇaṃ? kāraṇamiṣyate kiṃ sarūpatāṃ yena ca yātyapatyam//
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.31 `Q.AIAPGET.2018.55` — `aiapget 2018` · `samhita-siddhanta`
- **Prompt:** Lymphogranuloma Venereum is caused by ____________
- **Options:** `A.` Treponema Pallidum | `B.` Haemophilus ducreyi | `C.` Donovania Granulomatis | `D.` L. Serotype chlamydia **[KEY]**
- **Top-1:** **`AH.CI.4.7`** | `lexical_similarity` | score `7.12` (`prompt_only`) | tokens: `['lymfogranulom']`
- **Devanagari:** हिङ्गुपीलुविडैर् युक्तम् अन्नं स्याद् अनुलोमनम् । ससैन्धवं फलाम्लं वा कोष्णं दद्याद् विरेचनम् ॥
- **IAST:** hiṅgu-pīlu-viḍair yuktam annaṃ syād anulomanam | sa-saindhavaṃ phalāmlaṃ vā koṣṇaṃ dadyād virecanam ||
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.32 `Q.AIAPGET.2018.57` — `aiapget 2018` · `samhita-siddhanta`
- **Prompt:** 'Anveekshiki’ is the synonym of which Darshana?
- **Options:** `A.` Nyaya Darshana **[KEY]** | `B.` Sankhya Darshana | `C.` Vaisheshika Darshana | `D.` Yoga Darshana
- **Top-1:** **`AS.SU.38.27`** | `lexical_similarity` | score `15.43` (`prompt+key`) | tokens: `['darsan']`
- **Devanagari:** स्त्रीणां तु स्मृतिसंस्पर्शदर्शनैश्चलिते स्रुते । शुक्रे व्यवायजान् दोषानसंसर्गेऽप्यवाप्नुयात् ॥
- **IAST:** strīṇāṃ tu smṛtisaṃsparśadarśanaiścalite srute | śukre vyavāyajān doṣānasaṃsarge'pyavāpnuyāt ||
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.33 `Q.AIAPGET.2018.59` — `aiapget 2018` · `dravyaguna`
- **Prompt:** Haritaki is to be taken with ________ Draya in Sharad Ritu in order to achieve its Rasayan effect.
- **Options:** `A.` Sharkara **[KEY]** | `B.` Gud | `C.` Madhu | `D.` Saindhav Lavan
- **Top-1:** **`HA.TR.34.12`** | `lexical_similarity` | score `15.01` (`prompt+key`) | tokens: `['haritak', 'sarkar']`
- **Devanagari:** कल्कमेतत्प्रयोक्तव्यं मधु शर्करासंयुतम्। हरीतकीमातुलुङ्गस्वरसं शर्करायुतम्॥
- **IAST:** kalkametatprayoktavyaṃ madhu śarkarāsaṃyutam| harītakīmātuluṅgasvarasaṃ śarkarāyutam||
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.34 `Q.AIAPGET.2018.61` — `aiapget 2018` · `samhita-siddhanta`
- **Prompt:** The valid and correct apprehension of an object is called _____
- **Options:** `A.` Pramata | `B.` Prameya | `C.` Pramana | `D.` Prama **[KEY]**
- **Top-1:** **`AH.KS.4.9`** | `lexical_similarity` | score `5.26` (`key_only`) | tokens: `['pram']`
- **Devanagari:** दद्यात् सुपिष्टं सहतार्क्ष्यशैलम् अक्षप्रमाणं लवणांशयुक्तम् । समाक्षिकस् तैलयुतः समूत्रो वस्तिर् जयेल् लेखनदीपनोऽसौ ॥
- **IAST:** dadyāt su-piṣṭaṃ saha-tārkṣya-śailam akṣa-pramāṇaṃ lavaṇāṃśa-yuktam | sa-mākṣikas taila-yutaḥ sa-mūtro vastir jayel lekhana-dīpano 'sau ||
- **Competing `AH.KS.6.24`:** `lexical_similarity` | score `5.26` (`key_only`) | tokens: `['pram']` | IAST: kalpayet sadṛśān bhāgān pramāṇaṃ yatra noditam | kalkī-kuryāc ca bhaiṣajyam a-nirūpita-kalpanam ||
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.35 `Q.AIAPGET.2018.62` — `aiapget 2018` · `samhita-siddhanta`
- **Prompt:** What is the name of the commentary written by Arundutta on Ashtanga Hridaya ?
- **Options:** `A.` Ashtangahridaya Dipika | `B.` Hridaya Bodhika | `C.` Shashilekha | `D.` Sarvanga Sundari **[KEY]**
- **Top-1:** **`AH.CI.3.9`** | `lexical_similarity` | score `6.11` (`key_only`) | tokens: `['sarvang']`
- **Devanagari:** पञ्चकासाञ् छिरःकम्पं योनिवङ्क्षणवेदनाम् । सर्वाङ्गैकाङ्गरोगांश् च सप्लीहोर्ध्वानिलाञ् जयेत् ॥
- **IAST:** pañca-kāsāñ chiraḥ-kampaṃ yoni-vaṅkṣaṇa-vedanām | sarvāṅgaikāṅga-rogāṃś ca sa-plīhordhvānilāñ jayet ||
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.36 `Q.AIAPGET.2018.63` — `aiapget 2018` · `kriya-sharira`
- **Prompt:** In which month of fetal development, Chetana Dhatu manifests?
- **Options:** `A.` 3 | `B.` 4 **[KEY]** | `C.` 5 | `D.` 7
- **Top-1:** **`AH.CI.21.39`** | `lexical_similarity` | score `8.37` (`prompt_only`) | tokens: `['cetan']`
- **Devanagari:** विवर्णदन्तवदनः स्रस्ताङ्गो नष्टचेतनः । प्रस्विद्यंश् च धनुःष्कम्भी दशरात्रं न जीवति ॥
- **IAST:** vi-varṇa-danta-vadanaḥ srastāṅgo naṣṭa-cetanaḥ | prasvidyaṃś ca dhanuḥ-ṣkambhī daśa-rātraṃ na jīvati ||
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.37 `Q.AIAPGET.2018.65` — `aiapget 2018` · `samhita-siddhanta`
- **Prompt:** Which is the normal site of implantation of blastocyst ?
- **Options:** `A.` Posterior wall of the body of the Uterus **[KEY]** | `B.` Anterior wall of the body of the Uterus | `C.` Proximal fallopian tubes | `D.` Distal fallopian tubes
- **Top-1:** **`AH.CI.1.140`** | `lexical_similarity` | score `6.22` (`prompt_only`) | tokens: `['site']`
- **Devanagari:** मिशिमाषकुलत्थाग्निप्रकीर्यानाकुलीद्वयैः । अन्यैश् च तद्विधैर् द्रव्यैः शीते तैलं ज्वरे पचेत् ॥
- **IAST:** miśi-māṣa-kulatthāgni-prakīryā-nākulī-dvayaiḥ | anyaiś ca tad-vidhair dravyaiḥ śīte tailaṃ jvare pacet ||
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.38 `Q.AIAPGET.2018.66` — `aiapget 2018` · `rasashastra-bhaishajya`
- **Prompt:** Which layer of the skin is the seat of ‘Charmadala’
- **Options:** `A.` Shweta **[KEY]** | `B.` Lohita | `C.` Tamra | `D.` Vedini
- **Top-1:** **`SS.SA.4.4`** | `lexical_similarity` | score `13.06` (`prompt+key`) | tokens: `['carmadal', 'svet']`
- **Devanagari:** तस्य खल्वेवंप्रवृत्तस्य शुक्रशोणितस्याभिपच्यमानस्य मानस्य क्षीरस्येव सन्तानिकाः सप्त त्वचो भवन्ति। तसां प्रथमाऽवभासिनी नाम, या सर्ववर्णानवभासयति पञ्चविधां च छायां प्रकाशयति, सा व्…
- **IAST:** tasya khalvevaṁpravṛttasya śukraśoṇitasyābhipacyamānasya mānasya kṣīrasyeva santānikāḥ sapta tvaco bhavanti/ tasāṁ prathamā'avabhāsinī nāma, yā sarvavarṇānavabhāsayati pañcavidhāṁ…
- **Competing `KS.KH.15.8`:** `lexical_similarity` | score `9.07` (`prompt_only`) | tokens: `['carmadal']` | IAST: yadā tu dhātrī krodhasaṃtāpoṣṇāmlalavaṇakaṭukavidagdhādhyaśanavivaśānupasevate tasyāḥ pittaṃ prakupitaṃ vāyunā vikṣipya…
- **Competing `KS.KH.15.18`:** `lexical_similarity` | score `9.07` (`prompt_only`) | tokens: `['carmadal']` | IAST: bhavati cātra ślokaḥ| eṣā carmadalotpattirvyākhyātā varṇarūpataḥ| sādhyāsādhyavidhānaiśca pratīkāryo yathākramam||
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.39 `Q.AIAPGET.2018.67` — `aiapget 2018` · `samhita-siddhanta`
- **Prompt:** What is the length of Duodenum? Duodenum
- **Options:** `A.` 15 – 18 cm | `B.` 26 – 30 cm | `C.` 20 – 25 cm **[KEY]** | `D.` 30 - 35 cm
- **Top-1:** _none (`no_candidate`)_
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.40 `Q.AIAPGET.2018.68` — `aiapget 2018` · `kayachikitsa`
- **Prompt:** Which of the following is the INCORRECT description of Sthana-Samshraya Avastha as described by Acharya Sushruta?
- **Options:** `A.` Udaragata Dosha – Visuchika | `B.` Gudagata – Atisara **[KEY]** | `C.` Asthigata – Vidradhi | `D.` Padagata – tashonita
- **Top-1:** **`SS.SU.21.33`** | `lexical_similarity` | score `13.54` (`key_only`) | tokens: `['atisar', 'gudagat']`
- **Devanagari:** अत ऊर्ध्वं स्थानसंश्रयं । एवं प्रकुपिताः तांस्तान् शरीरप्रदेशानागम्य तांस्तान् व्याधीन् जनयन्ति । ते यदोदरसन्निवेशं कुर्वन्ति तदा गुल्मविद्रध्युदराग्निसङ्गानाहविसूचिकातिसारप्रभृती…
- **IAST:** ata ūrdhvaṃ sthānasaṃśrayaṃ / evaṃ prakupitāḥ tāṃstān śarīrapradeśānāgamya tāṃstān vyādhīn janayanti / te yadodarasanniveśaṃ kurvanti tadā gulmavidradhyudarāgnisaṅgānāhavisūcikāti…
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.41 `Q.AIAPGET.2018.70` — `aiapget 2018` · `samhita-siddhanta`
- **Prompt:** A Laboratory report of a patient mentions \"Chronic Hypercortisolism\". What will be the diagnosis ?
- **Options:** `A.` Cushing’s syndrome **[KEY]** | `B.` Conn’s Syndrome. | `C.` Addison’s Disease | `D.` Down's syndrome
- **Top-1:** _none (`no_candidate`)_
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.42 `Q.AIAPGET.2018.71` — `aiapget 2018` · `samhita-siddhanta`
- **Prompt:** Which of the following is related to ‘Rasakshaya’ ?
- **Options:** `A.` Tandra | `B.` Alasya | `C.` Shabda Asahishnuta **[KEY]** | `D.` Praseka
- **Top-1:** **`CS.SU.17.64`** | `lexical_similarity` | score `12.87` (`prompt+key`) | tokens: `['rasaks', 'sabd']`
- **Devanagari:** घट्टते सहते शब्दं नोच्चैर्द्रवति शूल्यते। हृदयं ताम्यति स्वल्पचेष्टस्यापि रसक्षये॥
- **IAST:** ghaṭṭate sahate śabdaṃ noccairdravati śūlyate / hṛdayaṃ tāmyati svalpaceṣṭasyāpi rasakṣaye //
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.43 `Q.AIAPGET.2018.72` — `aiapget 2018` · `kayachikitsa`
- **Prompt:** ‘Shukapoorna Galasyata’ is the Poorva Roopa of which disease?
- **Options:** `A.` Kasa **[KEY]** | `B.` Shwasa | `C.` Hikka | `D.` Hridroga
- **Top-1:** **`BP.MA.12.4`** | `lexical_similarity` | score `16.97` (`prompt_only`) | tokens: `['galasyat', 'sukapurn']` | parallels: `[{'ref': 'CS.CI.18.5', 'jaccard': 1.0}]`
- **Devanagari:** पूर्वरूपं भवेत्तेषां शूकपूर्णगलास्यता। कण्ठे कण्डूश्च भोज्यानामवरोधश्च जायते॥
- **IAST:** pūrvarūpaṃ bhavetteṣāṃ śūkapūrṇagalāsyatā| kaṇṭhe kaṇḍūśca bhojyānāmavarodhaśca jāyate||
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.44 `Q.AIAPGET.2018.73` — `aiapget 2018` · `kriya-sharira`
- **Prompt:** ‘Moorchchha’ predominantly involves _____ Dosha.
- **Options:** `A.` Pitta-Anila | `B.` Pitta – Tama **[KEY]** | `C.` Shleshma – Tama | `D.` Tamo – Anila
- **Top-1:** **`AH.KS.2.57`** | `lexical_similarity` | score `5.94` (`key_only`) | tokens: `['tama']`
- **Devanagari:** महास्नेहः शकृच्छुक्रवातसङ्गानिलव्यथाः । विरेचने मुख्यतमा नवैते त्रिवृतादयः ॥
- **IAST:** mahā-snehaḥ śakṛc-chukra-vāta-saṅgānila-vyathāḥ | virecane mukhya-tamā navaite trivṛtādayaḥ ||
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.45 `Q.AIAPGET.2018.74` — `aiapget 2018` · `samhita-siddhanta`
- **Prompt:** According to Sharngadhara, which Maana has the synonyms - Pichu, Tinduka, Udumbara?
- **Options:** `A.` KARSHA **[KEY]** | `B.` SHANA | `C.` PALA | `D.` SHUKTI
- **Top-1:** **`CS.CI.30.79`** | `lexical_similarity` | score `18.15` (`prompt_only`) | tokens: `['tinduk', 'udumbar']`
- **Devanagari:** जम्ब्वाम्रमध्यकासीसलोध्रकट्फलतिन्दुकैः। सौराष्ट्रिकादाडिमत्वगुदुम्बरशलाडुभिः॥
- **IAST:** jambvāmramadhyakāsīsalodhrakaṭphalatindukaiḥ/ saurāṣṭrikādāḍimatvagudumbaraśalāḍubhiḥ//
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.46 `Q.AIAPGET.2018.75` — `aiapget 2018` · `rasashastra-bhaishajya`
- **Prompt:** According to Sharngadhara, Mantha is the Upakalpana of ______
- **Options:** `A.` Phanta | `B.` Hima **[KEY]** | `C.` Kalka | `D.` Kwatha
- **Top-1:** **`SH.PU.1.2`** | `lexical_similarity` | score `10.27` (`prompt_only`) | tokens: `['sarngadhar']`
- **Devanagari:** प्रसिद्धयोगा मुनिभिः प्रयुक्ता- श्चिकित्सकैर् ये बहुशो ऽनुभूताः। विधीयते शार्ङ्गधरेण तेषां सुसंग्रहः सज्जनरञ्जनाय॥ 2॥
- **IAST:** prasiddhayogā munibhiḥ prayuktā- ścikitsakair ye bahuśo 'nubhūtāḥ | vidhīyate śārṅgadhareṇa teṣāṃ susaṃgrahaḥ sajjanarañjanāya ||
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.47 `Q.AIAPGET.2018.76` — `aiapget 2018` · `samhita-siddhanta`
- **Prompt:** Satva of KASISA yields _____
- **Options:** `A.` Tin | `B.` Zinc | `C.` Copper | `D.` Iron **[KEY]**
- **Top-1:** **`AS.UT.40.2`** | `lexical_similarity` | score `7.48` (`prompt_only`) | tokens: `['satv']`
- **Devanagari:** पुरा खल्वमृतार्थं सुरासुरैः सलिलनिधेर्विमथ्यमानात् क्रोध इव रूपवान् सत्वं समुद्वभूव कृष्णमनलनयनमूर्ध्वप्रदीप्तकेशं दंष्ट्राकरालं भैरवारावरूपम् । तद्दर्शनादेव यतो देवदानवाश्च विषण्…
- **IAST:** purā khalvamṛtārthaṃ surāsuraiḥ salilanidhervimathyamānāt krodha iva rūpavān satvaṃ samudvabhūva kṛṣṇamanalanayanamūrdhvapradīptakeśaṃ daṃṣṭrākarālaṃ bhairavārāvarūpam | taddarśan…
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.48 `Q.AIAPGET.2018.77` — `aiapget 2018` · `samhita-siddhanta`
- **Prompt:** Which of the following is included in Schedule E-1 of Drug and Cosmetic Act? \"Schedule E-1
- **Options:** `A.` Krishna Jeeraka | `B.` Kalajaji | `C.` Chandrashura | `D.` Parasika avani **[KEY]**
- **Top-1:** **`BP.NI.2.104`** | `lexical_similarity` | score `7.19` (`key_only`) | tokens: `['parasik']`
- **Devanagari:** पारसीक वचा शुक्ला प्रोक्ता हैमवतीति सा। हैमवत्युदिता तद्वद्वातं हन्ति विशेषत॥
- **IAST:** pārasīka vacā śuklā proktā haimavatīti sā| haimavatyuditā tadvadvātaṃ hanti viśeṣata||
- **Competing `AH.KS.3.34`:** `lexical_similarity` | score `6.99` (`key_only`) | tokens: `['avan']` | IAST: śuklaṃ vā bhāvitaṃ vastram āvānaṃ koṣṇa-vāriṇā | prakṣālitaṃ vi-varṇaṃ syāt pitte śuddhaṃ tu śoṇite ||
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.49 `Q.AIAPGET.2018.78` — `aiapget 2018` · `rasashastra-bhaishajya`
- **Prompt:** Which of the following materials holds true for “
- **Options:** `A.` Abhraka | `B.` Gandhaka **[KEY]** | `C.` Rasaka | `D.` Hingula
- **Top-1:** **`RA.PA.11.168`** | `lexical_similarity` | score `6.35` (`key_only`) | tokens: `['gandhak']`
- **Devanagari:** प्रसार्य लाक्षापटलं। रोमाणि तदनन्तरम्। ऊर्ध्वं गन्धकचूर्णं च। ततो नागदलं तथा॥
- **IAST:** prasārya lākṣāpaṭalaṃ | romāṇi tadanantaram | ūrdhvaṃ gandhakacūrṇaṃ ca | tato nāgadalaṃ tathā ||
- **Decision:** [ ] accept  [ ] reject  [ ] defer

### 5.50 `Q.AIAPGET.2018.79` — `aiapget 2018` · `rasashastra-bhaishajya`
- **Prompt:** Following is attributed to “
- **Options:** `A.` Gaar Kosthi **[KEY]** | `B.` Vank Naal | `C.` Angaar Kosthi | `D.` Maha Musha
- **Top-1:** **`AH.CI.1.19`** | `lexical_similarity` | score `4.1` (`key_only`) | tokens: `['kosth']`
- **Devanagari:** आमाभिभूतकोष्ठस्य क्षीरं विषम् अहेर् इव । सोदर्दपीनसश्वासे जङ्घापर्वास्थिशूलिनि ॥
- **IAST:** āmābhibhūta-koṣṭhasya kṣīraṃ viṣam aher iva | sodarda-pīnasa-śvāse jaṅghā-parvāsthi-śūlini ||
- **Decision:** [ ] accept  [ ] reject  [ ] defer
