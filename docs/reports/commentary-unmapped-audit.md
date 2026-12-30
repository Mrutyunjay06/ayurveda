# Commentary (*Ṭīkā*) Unmapped Records — Read-Only Audit (`v3.50.14`)

- **Generator:** `node scripts/audit-unmapped-commentary.mjs --write-report docs/reports/commentary-unmapped-audit.md`
- **Mode:** strictly read-only (`0` edits to `data/commentary/`, `data/samhita/`, or manifests; `auto_apply: false` on every proposal)
- **Totals:** `494` files · `15,324` records · `14,866` mapped · **`458` unmapped** · `0` verified
- **Alignment-confidence consistency:** `0` mismatch(es) between `verse_refs.length === 0` and `alignment_confidence === "unmapped"`
- **Colophon text detected inside generic `unmatched_mula_unit` notes (e.g., MN):** `135`

## 1. Breakdown by Grantha & Commentator

| Grantha | Commentator | Work | Files | Total | Mapped | Unmapped | Verified | Keep Unmapped | Manual Review |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `AH` (`ashtanga-hridaya`) | Aruṇadatta (`arunadatta`) | Sarvāṅgasundarā | 120 | 5797 | 5639 | **158** | 0 | 152 | 6 |
| `CS` (`charaka`) | Cakrapāṇidatta (`chakrapani`) | Āyurvedadīpikā | 120 | 3440 | 3314 | **126** | 0 | 126 | 0 |
| `MN` (`madhava-nidana`) | Vijayarakṣita & Śrīkaṇṭhadatta (`madhukosha`) | Madhukośa | 70 | 1031 | 963 | **68** | 0 | 68 | 0 |
| `MN` (`madhava-nidana`) | Vācaspati (`vachaspati`) | Ātaṅkadarpaṇa | 69 | 1010 | 943 | **67** | 0 | 67 | 0 |
| `AH` (`ashtanga-hridaya`) | Hemādri (`hemadri`) | Āyurvedarasāyana | 49 | 2226 | 2190 | **36** | 0 | 33 | 3 |
| `SH` (`sharangadhara`) | Āḍhamalla (`adhamalla`) | Dīpikā | 32 | 934 | 932 | **2** | 0 | 2 | 0 |
| `SH` (`sharangadhara`) | Unattributed (`unattributed`) | Unattributed commentary | 2 | 2 | 1 | **1** | 0 | 1 | 0 |
| `SH` (`sharangadhara`) | Kāśīrāma (`kashirama`) | Gūḍhārthadīpikā | 32 | 884 | 884 | **0** | 0 | 0 | 0 |

## 2. Deterministic Failure-Mode Classification

| Failure Mode | Count | Share of Unmapped | Meaning |
| --- | ---: | ---: | --- |
| `chapter_or_pada_colophon` | 261 | 57.0% | Closing chapter/pāda/catuṣka colophon with no corresponding mūla verse record. |
| `preface_or_invocation` | 91 | 19.9% | Benedictory invocation, chapter preface, or transition prose before the first numbered mūla verse. |
| `omitted_gadya_intro` | 97 | 21.2% | Opening *athāta* gadya formula omitted by the SARIT mūla corpus. |
| `unmatched_mula_unit` | 9 | 2.0% | Preceding TEI block (intro prose, colophon, or unnumbered passage) matched no corpus verse. |
| `multi_verse_range_span` | 0 | 0.0% | Explicit multi-verse span lacking mapped `verse_refs`. |
| `verse_number_offset` | 0 | 0.0% | Verse-number offset/drift between TEI commentary marker and corpus numbering. |
| `missing_mula_target` | 0 | 0.0% | Target mūla chapter shard missing or empty on disk. |
| `punctuation_or_id_format` | 0 | 0.0% | Non-canonical commentary record ID or punctuation/format anomaly. |
| `other_unclassified` | 0 | 0.0% | Any record not matched by deterministic rules above. |

## 3. Per-Commentator Failure-Mode Matrix

| Grantha / Commentator | Colophon | Preface / Invocation | Omitted *gadya* | Unmatched *mūla* | Other | Total Unmapped |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `AH` `arunadatta` | 0 | 88 | 64 | 6 | 0 | **158** |
| `CS` `chakrapani` | 126 | 0 | 0 | 0 | 0 | **126** |
| `MN` `madhukosha` | 68 | 0 | 0 | 0 | 0 | **68** |
| `MN` `vachaspati` | 67 | 0 | 0 | 0 | 0 | **67** |
| `AH` `hemadri` | 0 | 0 | 33 | 3 | 0 | **36** |
| `SH` `adhamalla` | 0 | 2 | 0 | 0 | 0 | **2** |
| `SH` `unattributed` | 0 | 1 | 0 | 0 | 0 | **1** |
| `SH` `kashirama` | 0 | 0 | 0 | 0 | 0 | **0** |

## 4. Secondary Flags Observed on Unmapped Records

| Secondary Flag | Count |
| --- | ---: |
| `ambiguous_structural_block` | 135 |
| `generic_unmatched_note_colophon` | 135 |
| `has_excluded_footnotes` | 67 |
| `tei_seg_no_mula_match` | 6 |
| `has_glyph_defect` | 5 |
| `has_recap_note` | 5 |
| `catuska_closing` | 4 |
| `missing_tei_seg_label` | 2 |
| `unattributed_siglum` | 1 |

## 5. Safe Read-Only Mapping Proposals Summary

| Proposal Action | Count | Guidance |
| --- | ---: | --- |
| `keep_unmapped_structural` | 449 | Leave `verse_refs: []` and `alignment_confidence: "unmapped"`. Optionally surface as chapter preface/colophon chrome in a future UI task without mutating commentary JSON or forcing links onto numbered verses. |
| `candidate_manual_review` | 9 | Inspect manually against the source TEI XML and print edition before adding any `verse_refs`. Never auto-applied. |

## 6. Records Flagged for Manual Review (9)

| Record ID | Grantha / Comm. | Failure Mode | Flags | Proposed Anchor | Text Preview |
| --- | --- | --- | --- | --- | --- |
| `COM.ARU.AH.SU.5.18` | `AH`/`arunadatta` | `unmatched_mula_unit` | — | — | प्रावृष्य् आन्तरिक्षं जलं परं वरं-अत्यन्तं पथ्यम्। नदीसम्भवं त्व् अपथ्यम |
| `COM.ARU.AH.SU.6.55` | `AH`/`arunadatta` | `unmatched_mula_unit` | — | — | इत्य् अष्टभिः प्रकारैस् तन्त्रकारा मांसम् आहुः। |
| `COM.ARU.AH.SU.7.11` | `AH`/`arunadatta` | `unmatched_mula_unit` | — | — | सविषम् अन्नं प्राप्याऽग्निः स्फुटत्य् अति-चटचटायते, अतिशयेनेत्य् अर्थः।  |
| `COM.ARU.AH.UT.29.30` | `AH`/`arunadatta` | `unmatched_mula_unit` | — | — | सं-कफात् घनपिच्छिलस्रावा कण्डूमती कठिना निशि चाभ्यधिक्लेदा स्यात्। |
| `COM.ARU.AH.UT.40.135` | `AH`/`arunadatta` | `unmatched_mula_unit` | — | — | 15 चेष्टानिमित्तं नाम,-यस्मिन् नाममात्रं कस्यचित् क्रियया भवति भावस्य। न |
| `COM.ARU.AH.UT.40.143` | `AH`/`arunadatta` | `unmatched_mula_unit` | — | — | 5 विरुद्धं नाम,-यद् दृष्टान्तसिद्धान्तसमयैर् विरुद्धम्। यथा कश्चिद् वदेन |
| `COM.HEM.AH.SU.5.17` | `AH`/`hemadri` | `unmatched_mula_unit` | — | — | उदकानां तारतम्यम् आह-वर्षासु दिव्यनादेय इति। वर्षाशब्दो नादेयेनैर्व सम्ब |
| `COM.HEM.AH.SU.6.54` | `AH`/`hemadri` | `unmatched_mula_unit` | — | — | उक्तानां वर्गाणां मांसत्वम् आह-मांसम् इत्य् आहुर् इति। इति-उक्तप्रकारेण, |
| `COM.HEM.AH.SU.7.10` | `AH`/`hemadri` | `unmatched_mula_unit` | — | — | अथाग्निक्षेपादिना सविषान्नलक्षणम्। तत्राग्निप्रक्षेपेणाह-प्राप्यान्नम् इ |

## 7. Colophons With Uncovered Recap-Verse Notes (5)

These colophons remain strictly unmapped (`verse_refs: []`), while their `notes` identify nearby *mūla* recap verses that had no *ṭīkā* in the source TEI:

| Record ID | Mentioned Recap Verse(s) | File |
| --- | --- | --- |
| `COM.CAK.CS.SU.19.7` | `CS.SU.19.8`, `CS.SU.19.9` | `commentary/charaka/chakrapani/sutrasthana/chapter-19.json` |
| `COM.CAK.CS.SU.22.14` | `CS.SU.22.44` | `commentary/charaka/chakrapani/sutrasthana/chapter-22.json` |
| `COM.CAK.CS.SU.23.7` | `CS.SU.23.40` | `commentary/charaka/chakrapani/sutrasthana/chapter-23.json` |
| `COM.CAK.CS.SU.24.19` | `CS.SU.24.59`, `CS.SU.24.60` | `commentary/charaka/chakrapani/sutrasthana/chapter-24.json` |
| `COM.CAK.CS.SU.25.26` | `CS.SU.25.51` | `commentary/charaka/chakrapani/sutrasthana/chapter-25.json` |

## 8. Key Findings & Recommended Policy

1. **Zero silent broken-link bugs found:** All `458` unmapped records cleanly satisfy `verse_refs: []` and `alignment_confidence: "unmapped"` with `0` verified items.
2. **Overwhelmingly structural:** Chapter prefaces/invocations, omitted *athāta* gadya formulae, and chapter/pāda/catuṣka closing colophons account for nearly all `458` unmapped records — forcing them onto verse `1` or the final verse would introduce false scholarly alignments.
3. **Mādhava Nidāna generic colophon note:** `MN` Madhukośa (`68`) and Ātaṅkadarpaṇa (`67`) store closing colophons under the generic note `"Preceding mula block (intro prose / colophon / unnumbered passage)"`. Text-level inspection cleanly distinguishes colophons from genuine unmatched prose without mutating shards.
4. **Open source-text notes:** A small set of unmapped records carry retained source glyph defects (`has_glyph_defect`), excluded editor footnotes (`has_excluded_footnotes`), or uncertain attribution (`SH.UT.3.1` `unattributed_siglum`) and should stay flagged until print verification.

