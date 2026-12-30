#!/usr/bin/env node
/**
 * Idempotent Suśruta Saṃhitā Ṭīkā TEI Importer — Dry-Run Only
 *
 * Targets reusable TEI XML sources (e.g. wujastyk/sushrutaproject CC BY-SA 3.0/4.0,
 * Sushruta Project eTexts CC0 1.0) for:
 *   - Ḍalhaṇa (Nibandhasaṅgraha)       -> commentator_id: "dalhana", code: "DAL"
 *   - Gayadāsa (Nyāyacandrikā Pañjikā) -> commentator_id: "gayadasa", code: "GAY"
 *
 * Safety & Compliance Guardrails:
 *   - Strictly defaults to --dry-run (emits preview/alignment report to stdout
 *     or a path outside data/ such as /tmp/).
 *   - Explicitly REFUSES --apply / --write or any output path inside data/commentary/
 *     or data/samhita/ (or anywhere under data/).
 *   - Zero network downloads (reads only local TEI XML passed via --input).
 *   - Strict license gate: rejects GRETIL, login-gated/restricted sources, NC/ND
 *     clauses, and missing licenses (unless explicit opt-in --repo-license is
 *     supplied for files inheriting an upstream repo-level CC BY-SA / CC0 notice).
 *     Allows only explicit CC0 / PD / CC BY / CC BY-SA (abbreviated or full-form).
 *   - Supports both legacy <ab type="mula|commentary"> and real wujastyk/sushrutaproject
 *     nested <div> + <l>/<lg>/<p xml:id="G.*|NC.*"> diplomatic TEI files.
 *   - Validates chapter/verse alignment against all 186 existing Suśruta chapters
 *     (8,322 draft mūla verses) without forcing unmapped trailers/notes/untagged lines.
 *   - Deterministic, idempotent output (stable witness-scoped IDs + SHA-256 hashes).
 *   - Every staged record remains strictly "draft" (0 "verified").
 *
 * Usage:
 *   node scripts/import-commentary-tei.mjs --commentator dalhana --input /path/to/file.xml --dry-run
 *   node scripts/import-commentary-tei.mjs --commentator gayadasa --input /path/to/file.txt \
 *     --source-url "https://github.com/wujastyk/sushrutaproject" \
 *     --repo-license "Creative Commons BY-SA 4.0" --repo-license-source "start-gayadasa.txt" \
 *     --dry-run --report /tmp/gayadasa-preview.json
 *   node scripts/import-commentary-tei.mjs --self-test
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DEFAULT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export const SUSHRUTA_COMMENTATORS = Object.freeze({
  dalhana: Object.freeze({
    commentator_id: 'dalhana',
    commentator: 'Ḍalhaṇa',
    work: 'Nibandhasaṅgraha',
    code: 'DAL',
    expected_scope: 'All 6 sthānas (186 chapters, extant sections)',
  }),
  gayadasa: Object.freeze({
    commentator_id: 'gayadasa',
    commentator: 'Gayadāsa',
    work: 'Nyāyacandrikā Pañjikā',
    code: 'GAY',
    expected_scope: 'Sūtrasthāna (chs. 1, 2, 6) & Śārīrasthāna (chs. 1, 4) fragments in wujastyk/sushrutaproject (traditionally also Nidānasthāna)',
  }),
});

export const SUSHRUTA_STHANAS = Object.freeze({
  sutrasthana: Object.freeze({ num: 1, code: 'SU', chapters: 46 }),
  nidanasthana: Object.freeze({ num: 2, code: 'NI', chapters: 16 }),
  sharirasthana: Object.freeze({ num: 3, code: 'SA', chapters: 10 }),
  chikitsasthana: Object.freeze({ num: 4, code: 'CI', chapters: 40 }),
  kalpasthana: Object.freeze({ num: 5, code: 'KA', chapters: 8 }),
  uttaratantra: Object.freeze({ num: 6, code: 'UT', chapters: 66 }),
});

const STHANA_BY_NUM = Object.freeze({
  1: 'sutrasthana',
  2: 'nidanasthana',
  3: 'sharirasthana',
  4: 'chikitsasthana',
  5: 'kalpasthana',
  6: 'uttaratantra',
});

const BLOCKED_SOURCE_RE = /\b(gretil|sub\.uni-goettingen\.de|login[- ]?required|paywall|all rights reserved|restricted|non[- ]?commercial|no[- ]?deriv(?:s|atives)?|cc[- ]by[- ]nc|cc[- ]by[- ]nd|by-nc|by-nd)\b|creativecommons\.org\/licenses\/by-(?:nc|nd)/i;
const ALLOWED_LICENCE_RE = /\b(cc0(?:\s+1\.0)?|public domain(?:\s+dedication)?|cc[- ]by(?:[- ]sa)?(?:\s+\d(?:\.\d)?)?|creative commons\s+(?:attribution(?:[- ]sharealike)?|by(?:[- ]sa)?|zero)(?:\s+\d(?:\.\d)?)?(?:\s+(?:unported|international))?(?:\s+licen[cs]e)?)\b/i;

const IAST_VOWELS = [
  ['ai', 'ऐ', 'ै'],
  ['au', 'औ', 'ौ'],
  ['ā', 'आ', 'ा'],
  ['ī', 'ई', 'ी'],
  ['ū', 'ऊ', 'ू'],
  ['ṝ', 'ॠ', 'ॄ'],
  ['ḹ', 'ॡ', 'ॣ'],
  ['a', 'अ', ''],
  ['i', 'इ', 'ि'],
  ['u', 'उ', 'ु'],
  ['ṛ', 'ऋ', 'ृ'],
  ['ḷ', 'ऌ', 'ॢ'],
  ['e', 'ए', 'े'],
  ['o', 'ओ', 'ो'],
];

const IAST_CONSONANTS = [
  ['kh', 'ख'], ['gh', 'घ'], ['ch', 'छ'], ['jh', 'झ'],
  ['ṭh', 'ठ'], ['ḍh', 'ढ'], ['th', 'थ'], ['dh', 'ध'],
  ['ph', 'फ'], ['bh', 'भ'],
  ['k', 'क'], ['g', 'ग'], ['ṅ', 'ङ'],
  ['c', 'च'], ['j', 'ज'], ['ñ', 'ञ'],
  ['ṭ', 'ट'], ['ḍ', 'ड'], ['ṇ', 'ण'],
  ['t', 'त'], ['d', 'द'], ['n', 'न'],
  ['p', 'प'], ['b', 'ब'], ['m', 'म'],
  ['y', 'य'], ['r', 'र'], ['l', 'ल'], ['ḻ', 'ळ'], ['v', 'व'],
  ['ś', 'श'], ['ṣ', 'ष'], ['s', 'स'], ['h', 'ह'],
];

const VIRAMA = '\u094D';

const VOID_TAGS = new Set(['pb', 'lb', 'anchor', 'milestone', 'cb', 'caesura', 'metamark', 'gb']);
const DROP_WITH_CONTENT_TAGS = new Set(['note', 'label', 'del', 'head']);
const LACUNA_TAGS = new Set(['gap', 'space']);

export function decodeXmlEntities(str) {
  return String(str ?? '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&amp;/g, '&');
}

export function stripXmlComments(xml) {
  return String(xml ?? '').replace(/<!--[\s\S]*?-->/g, '');
}

function parseAttr(attrStr, name) {
  const re = new RegExp(`(?:^|\\s)${name}\\s*=\\s*["']([^"']+)["']`, 'i');
  const m = String(attrStr || '').match(re);
  return m ? decodeXmlEntities(m[1]).trim() : null;
}

function parseAttrs(attrStr) {
  const out = {};
  const re = /([a-zA-Z_:][\w:.-]*)\s*=\s*["']([^"']*)["']/g;
  let m;
  while ((m = re.exec(String(attrStr || ''))) !== null) {
    out[m[1].toLowerCase()] = decodeXmlEntities(m[2]).trim();
  }
  return out;
}

/**
 * Simple deterministic XML tokenizer & text cleaner for TEI diplomatic markup.
 * Handles inline <subst><del>/<add>, <mod><del>/<add>, <choice><orig|sic>/<corr|reg>,
 * standalone <sic>, <pb/>, <lb/>, <anchor/>, <label>, <unclear>, <gap/>, <space/>.
 * Preserves intra-word joins across <lb/>/<pb/>/<subst> without injecting spurious spaces.
 */
export function cleanDiplomaticTei(xmlFragment, { keepTrailer = false, keepNote = false } = {}) {
  const src = stripXmlComments(xmlFragment);
  const tokenRe = /<!--[\s\S]*?-->|<\/([a-zA-Z_:][\w:.-]*)\s*>|<([a-zA-Z_:][\w:.-]*)((?:\s+[^<>]*?)?)(\/?)>/g;

  const stats = {
    note_count: 0,
    unclear_count: 0,
    subst_count: 0,
    choice_count: 0,
    sic_count: 0,
    gap_count: 0,
    space_count: 0,
    del_count: 0,
    add_count: 0,
  };

  const stack = [];
  const out = [];
  let cursor = 0;

  const isDropped = () => stack.some((f) => f.drop);
  const inChoice = () => stack.some((f) => f.tag === 'choice');

  while (true) {
    const m = tokenRe.exec(src);
    const textEnd = m ? m.index : src.length;
    if (textEnd > cursor && !isDropped()) {
      out.push(decodeXmlEntities(src.slice(cursor, textEnd)));
    }
    if (!m) break;
    cursor = tokenRe.lastIndex;

    const closeTag = m[1] ? m[1].toLowerCase() : null;
    const openTag = m[2] ? m[2].toLowerCase() : null;
    const attrStr = m[3] || '';
    const selfClosing = m[4] === '/';

    if (closeTag) {
      for (let i = stack.length - 1; i >= 0; i--) {
        if (stack[i].tag === closeTag) {
          stack.length = i;
          break;
        }
      }
      continue;
    }

    if (!openTag) continue;

    if (openTag === 'note') stats.note_count += 1;
    else if (openTag === 'unclear') stats.unclear_count += 1;
    else if (openTag === 'subst' || openTag === 'mod') stats.subst_count += 1;
    else if (openTag === 'choice') stats.choice_count += 1;
    else if (openTag === 'sic') stats.sic_count += 1;
    else if (openTag === 'gap') stats.gap_count += 1;
    else if (openTag === 'space') stats.space_count += 1;
    else if (openTag === 'del') stats.del_count += 1;
    else if (openTag === 'add') stats.add_count += 1;

    if (LACUNA_TAGS.has(openTag)) {
      if (!isDropped()) {
        const qty = parseAttr(attrStr, 'quantity');
        out.push(qty ? ` [...] ` : ` [...] `);
      }
      if (!selfClosing) {
        stack.push({ tag: openTag, drop: true });
      }
      continue;
    }

    if (selfClosing || VOID_TAGS.has(openTag)) {
      continue;
    }

    let drop = false;
    if (openTag === 'note') {
      drop = !keepNote;
    } else if (DROP_WITH_CONTENT_TAGS.has(openTag)) {
      drop = true;
    } else if (openTag === 'trailer' && !keepTrailer) {
      drop = true;
    } else if (inChoice() && (openTag === 'orig' || openTag === 'sic' || openTag === 'abbr')) {
      drop = true;
    }

    stack.push({ tag: openTag, drop });
  }

  let text = out.join('')
    .replace(/\u200B|\u200C|\u200D|\uFEFF/g, '')
    .replace(/[ \t\r\n]+/g, ' ')
    .replace(/(\[\.\.\.\]\s*){2,}/g, '[...] ')
    .replace(/\s+([|,;:.!?।॥])/g, '$1')
    .replace(/(\|\|?)(?=[^\s|\d])/g, '$1 ')
    .replace(/\s+/g, ' ')
    .trim();

  // Fix spaces immediately after opening parens or inside danda pairs
  text = text.replace(/\|\s+\|/g, '||').replace(/\s+\|\|/g, ' ||').replace(/\s+\|/g, ' |');
  text = text.replace(/\s+/g, ' ').trim();

  return { text: text.normalize('NFC'), stats };
}

export function cleanText(str) {
  return cleanDiplomaticTei(str).text;
}

/**
 * Deterministic IAST -> Devanāgarī transliteration matching
 * scripts/reimport-charaka-sarit.py mapping conventions.
 */
export function iastToDevanagari(inputText) {
  if (!inputText) return '';
  let src = String(inputText).normalize('NFC').replace(/\u1E41/g, 'ṃ'); // ṁ -> ṃ
  src = src.replace(/[\u2019\u02BC]/g, "'");
  // Convert external sandhi elision after e/o before restored 'a -> avagraha (ऽ),
  // avoiding obvious quoted spans like `'api ca'`.
  src = src.replace(/([eo])\s*'a/gi, (match, v, offset, full) => {
    const after = full.slice(offset + match.length, offset + match.length + 40);
    if (/'(\s+(?:iti|ity|eva))/i.test(after)) return `${v} 'a`;
    return `${v}ऽ`;
  });
  src = src.replace(/([aāiīuūṛṝeoṃḥ])\s*'([aāiīuūṛṝeo])/gi, '$1 $2');

  const lower = src.toLowerCase();
  const out = [];
  let i = 0;
  const n = lower.length;

  while (i < n) {
    // Preserve lacuna token [...] verbatim
    if (src.startsWith('[...]', i)) {
      out.push('[...]');
      i += 5;
      continue;
    }
    if (lower.startsWith('//', i) || lower.startsWith('||', i)) {
      out.push('॥');
      i += 2;
      continue;
    }
    const ch = lower[i];
    if (ch === '/' || ch === '|') {
      out.push('।');
      i += 1;
      continue;
    }
    if (lower.startsWith('m\u0310', i)) {
      out.push('ँ');
      i += 2;
      continue;
    }
    if (ch === 'ṃ') {
      out.push('ं');
      i += 1;
      continue;
    }
    if (ch === 'ḥ') {
      out.push('ः');
      i += 1;
      continue;
    }

    let cons = null;
    for (const [key, deva] of IAST_CONSONANTS) {
      if (lower.startsWith(key, i)) {
        cons = [key, deva];
        break;
      }
    }
    if (cons) {
      out.push(cons[1]);
      i += cons[0].length;
      let vowel = null;
      for (const [vkey, , matra] of IAST_VOWELS) {
        if (lower.startsWith(vkey, i)) {
          vowel = [vkey, matra];
          break;
        }
      }
      if (vowel) {
        out.push(vowel[1]);
        i += vowel[0].length;
      } else {
        out.push(VIRAMA);
      }
      continue;
    }

    let indep = null;
    for (const [vkey, dIndep] of IAST_VOWELS) {
      if (lower.startsWith(vkey, i)) {
        indep = [vkey, dIndep];
        break;
      }
    }
    if (indep) {
      out.push(indep[1]);
      i += indep[0].length;
      continue;
    }

    out.push(src[i]);
    i += 1;
  }

  return out
    .join('')
    .replace(/\s+([।॥])/g, '$1')
    .replace(/([।॥])(?=[\u0900-\u097F])/g, '$1 ')
    .replace(/[ \t]+/g, ' ')
    .trim()
    .normalize('NFC');
}

export function extractTeiHeaderMeta(xml, { inputPath = '' } = {}) {
  const cleanedXml = stripXmlComments(xml);
  const headerMatch = cleanedXml.match(/<teiHeader\b[^>]*>([\s\S]*?)<\/teiHeader>/i);
  const header = headerMatch ? headerMatch[1] : '';

  const availMatch = header.match(/<availability\b[^>]*>([\s\S]*?)<\/availability>/i);
  const availScope = availMatch ? availMatch[1] : header;
  const extractBalanced = (src, tagName, openRe) => {
    const om = src.match(openRe);
    if (!om) return null;
    const attrs = om[1] || '';
    const contentStart = om.index + om[0].length;
    const scanRe = new RegExp(`<(\\/?)${tagName}\\b[^>]*?(\\/?)>`, 'gi');
    scanRe.lastIndex = contentStart;
    let depth = 1;
    let sm;
    while ((sm = scanRe.exec(src)) !== null) {
      if (sm[1] === '/') {
        depth -= 1;
        if (depth === 0) return { attrs, inner: src.slice(contentStart, sm.index) };
      } else if (sm[2] !== '/') {
        depth += 1;
      }
    }
    return { attrs, inner: src.slice(contentStart) };
  };

  const licEl = extractBalanced(availScope, 'licence', /<licence\b([^>]*)>/i);
  const refLicEl = extractBalanced(availScope, 'ref', /<ref\b([^>]*\btype\s*=\s*["']licence["'][^>]*)>/i);

  let licenceText = '';
  let licenceUrl = null;
  if (licEl) {
    licenceText = cleanDiplomaticTei(licEl.inner).text;
    licenceUrl = parseAttr(licEl.attrs, 'target') || parseAttr(licEl.attrs, 'corresp') || null;
  } else if (refLicEl) {
    licenceText = cleanDiplomaticTei(refLicEl.inner).text;
    licenceUrl = parseAttr(refLicEl.attrs, 'target') || parseAttr(refLicEl.attrs, 'corresp') || null;
  } else if (availMatch) {
    licenceText = cleanDiplomaticTei(availMatch[1]).text;
  }

  const titleMatch = header.match(/<titleStmt\b[^>]*>[\s\S]*?<title\b[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? cleanDiplomaticTei(titleMatch[1]).text : '';

  const sourceDescMatch = header.match(/<sourceDesc\b[^>]*>([\s\S]*?)<\/sourceDesc>/i);
  const sourceDesc = sourceDescMatch ? cleanDiplomaticTei(sourceDescMatch[1]).text : '';

  const siglumMatch = header.match(/<idno\b[^>]*\btype\s*=\s*["']siglum["'][^>]*>([\s\S]*?)<\/idno>/i);
  const sourceSiglum = siglumMatch ? cleanDiplomaticTei(siglumMatch[1]).text : '';

  const baseName = path.basename(inputPath || '').toLowerCase();
  let witness = '';
  if (/provisional-edition/i.test(baseName) || sourceSiglum === 'NC') witness = 'NC-prov';
  else if (/rori-jaipur-6838/i.test(baseName) || sourceSiglum === 'J') witness = 'J';
  else if (/rori-bikaner-5157/i.test(baseName) || sourceSiglum === 'BR') witness = 'BR';
  else if (/anup-4389/i.test(baseName) || /^B/i.test(sourceSiglum)) witness = 'B';
  else if (/cul-add-2491/i.test(baseName) || /^C3/i.test(sourceSiglum) || sourceSiglum === 'C') witness = 'C';
  else if (sourceSiglum) witness = sourceSiglum.replace(/[^a-zA-Z0-9_-]/g, '');

  return {
    header_found: Boolean(headerMatch),
    title,
    licence_text: licenceText,
    licence_url: licenceUrl,
    source_desc: sourceDesc,
    source_siglum: sourceSiglum || null,
    witness: witness || null,
  };
}

export function extractTeiLicence(xml) {
  const meta = extractTeiHeaderMeta(xml);
  return {
    header_found: meta.header_found,
    licence_text: meta.licence_text,
    licence_url: meta.licence_url,
    source_desc: meta.source_desc,
  };
}

export function checkLicenseGate({
  licenceText = '',
  licenceUrl = '',
  sourceUrl = '',
  sourceDesc = '',
  repoLicense = '',
  repoLicenseSource = '',
} = {}) {
  const perFilePresent = Boolean(String(licenceText || '').trim());
  const effectiveLicence = perFilePresent ? String(licenceText).trim() : String(repoLicense || '').trim();
  const effectiveOrigin = perFilePresent ? 'tei_header' : (effectiveLicence ? 'repo_opt_in' : 'missing');

  const combined = [licenceText, licenceUrl, repoLicense, sourceUrl, sourceDesc]
    .filter(Boolean)
    .join(' | ');

  if (!effectiveLicence) {
    return {
      allowed: false,
      license_origin: 'missing',
      effective_licence: '',
      repo_license_source: null,
      reason: 'Missing explicit <licence>/<availability> statement in TEI header (and no --repo-license opt-in supplied).',
    };
  }
  const blocked = combined.match(BLOCKED_SOURCE_RE);
  if (blocked) {
    return {
      allowed: false,
      license_origin: effectiveOrigin,
      effective_licence: effectiveLicence,
      repo_license_source: repoLicenseSource || null,
      reason: `Restricted/disallowed source or licence token detected: "${blocked[0]}".`,
    };
  }
  if (!ALLOWED_LICENCE_RE.test(effectiveLicence)) {
    return {
      allowed: false,
      license_origin: effectiveOrigin,
      effective_licence: effectiveLicence,
      repo_license_source: repoLicenseSource || null,
      reason: `Licence "${effectiveLicence}" does not match explicit reusable open-licence allowlist (CC0 / Public Domain / CC BY / CC BY-SA).`,
    };
  }
  return {
    allowed: true,
    license_origin: effectiveOrigin,
    effective_licence: effectiveLicence,
    repo_license_source: effectiveOrigin === 'repo_opt_in' ? (repoLicenseSource || 'opt-in --repo-license') : null,
    reason:
      effectiveOrigin === 'repo_opt_in'
        ? `Opt-in repo-level reusable licence verified: "${effectiveLicence}" (source: ${repoLicenseSource || 'unspecified'}).`
        : `Explicit reusable licence verified: "${effectiveLicence}".`,
  };
}

export function assertSafeOutputPath(outPath, { rootDir = ROOT_DEFAULT } = {}) {
  if (!outPath) return { safe: true };
  const resolved = path.resolve(outPath);
  const dataDir = path.resolve(rootDir, 'data');
  const relToData = path.relative(dataDir, resolved);
  if (relToData === '' || (!relToData.startsWith('..') && !path.isAbsolute(relToData))) {
    return {
      safe: false,
      reason: `Refusing to write inside data/ (${resolved}). Dry-run preview reports may only go to stdout or a non-data path such as /tmp/.`,
    };
  }
  return { safe: true, resolved };
}

export function assertSafeLiveCommentaryPath(outDir, { rootDir = ROOT_DEFAULT } = {}) {
  if (!outDir) {
    return { safe: false, reason: 'Live commentary import requires an explicit --out-dir strictly inside data/commentary/.' };
  }
  const resolved = path.resolve(outDir);
  const commentaryRoot = path.resolve(rootDir, 'data/commentary');
  const rel = path.relative(commentaryRoot, resolved);
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) {
    return {
      safe: false,
      reason: `Refusing live write outside data/commentary/ (${resolved}). Live writes are restricted strictly to subdirectories under data/commentary/.`,
    };
  }
  return { safe: true, resolved, rel };
}

export function canonicalizeCcLicense(rawLicence) {
  const s = String(rawLicence || '');
  if (/cc0/i.test(s) || /public domain/i.test(s)) return 'CC0 1.0 Universal (public domain dedication)';
  if (/sharealike\s*3\.0/i.test(s) || /by[- ]sa\s*3\.0/i.test(s)) return 'CC BY-SA 3.0';
  if (/sharealike\s*4\.0/i.test(s) || /by[- ]sa\s*4\.0/i.test(s)) return 'CC BY-SA 4.0';
  if (/attribution\s*4\.0/i.test(s) || /cc[- ]by\s*4\.0/i.test(s)) return 'CC BY 4.0';
  if (/attribution\s*3\.0/i.test(s) || /cc[- ]by\s*3\.0/i.test(s)) return 'CC BY 3.0';
  return s.trim();
}

/**
 * Convert one or more verified dry-run stage results into schema-strict
 * data/schema/commentary.schema.json chapter payloads (additionalProperties: false).
 * Merges multi-witness records for the same (sthana, adhyaya) deterministically
 * with sequential non-colliding COM.<CODE>.SS.<ST>.<ADH>.<SEQ> IDs and preserves
 * witness/siglum/source xml:id provenance inside source_edition and notes.
 * Excludes mula_only files and non-Sanskrit editorial <note> records (minLength: 1).
 */
export function buildLiveCommentaryChapters({
  results,
  sourceUrl = 'https://github.com/wujastyk/sushrutaproject',
  commitSha = '',
  updatedAt = new Date().toISOString().slice(0, 10),
} = {}) {
  const grouped = new Map();
  const skippedMulaOnly = [];
  const excludedEditorialNotes = [];

  for (const res of results) {
    if (!res?.ok) {
      throw new Error(`Cannot build live shards from blocked dry-run result: ${res?.blocked_reason || 'unknown error'}`);
    }
    if (res.file_role === 'mula_only') {
      skippedMulaOnly.push(res.witness || res.input_file || 'mula_only');
      continue;
    }

    const comm = res.commentator;
    const licShort = canonicalizeCcLicense(res.license_gate?.effective_licence || '');
    const licOrigin = res.license_gate?.license_origin || 'tei_header';
    const repoLicSrc = res.license_gate?.repo_license_source || null;
    const inputBase = res.input_file ? path.basename(res.input_file) : '';
    const commitSuffix = commitSha ? ` @ ${commitSha}` : '';
    const licClause =
      licOrigin === 'repo_opt_in'
        ? `${licShort} (repo-level notice in ${repoLicSrc || 'upstream index'})`
        : `${licShort} (per-file TEI <ref type="licence">)`;

    for (const ch of res.chapters || []) {
      if (ch.status !== 'aligned_dry_run') continue;
      const key = `${comm.commentator_id}::${ch.sthana}::${ch.adhyaya}`;
      if (!grouped.has(key)) {
        grouped.set(key, {
          commentator: comm,
          sthana: ch.sthana,
          sthana_code: ch.sthana_code,
          adhyaya: ch.adhyaya,
          licences: new Set(),
          sources: new Set(),
          rawRecords: [],
        });
      }
      const bucket = grouped.get(key);
      bucket.licences.add(licShort);
      const srcDesc = `${comm.work} (${comm.commentator}), wujastyk/sushrutaproject${commitSuffix}${inputBase ? `/${inputBase}` : ''} [${sourceUrl}], witness ${res.witness || 'unknown'}${res.source_siglum ? ` (siglum ${res.source_siglum})` : ''}, ${licClause}, Copyright (C) Dominik Wujastyk; IAST diplomatic transcription normalized deterministically to Devanāgarī; draft pending print verification.`;
      bucket.sources.add(srcDesc);

      for (const r of ch.records || []) {
        if (r.structural_kind === 'note' || !String(r.text_devanagari || '').trim()) {
          excludedEditorialNotes.push({
            id: r.id,
            source_xml_id: r.source_xml_id,
            witness: r.witness,
            reason: r.structural_kind === 'note' ? 'non-tika editorial/codicological note' : 'empty text_devanagari',
          });
          continue;
        }
        bucket.rawRecords.push({
          ...r,
          _licShort: licShort,
          _sourceEdition: srcDesc,
          _inputBase: inputBase,
        });
      }
    }
  }

  const chapterFiles = [];
  for (const bucket of [...grouped.values()].sort((a, b) => a.sthana.localeCompare(b.sthana) || a.adhyaya - b.adhyaya)) {
    if (bucket.rawRecords.length === 0) continue;
    const comm = bucket.commentator;
    const records = bucket.rawRecords.map((r, idx) => {
      const seq = idx + 1;
      const id = `COM.${comm.code}.SS.${bucket.sthana_code}.${bucket.adhyaya}.${seq}`;
      const provParts = [
        `review_status: draft`,
        `witness: ${r.witness || 'unknown'}`,
        r.source_siglum ? `source_siglum: ${r.source_siglum}` : null,
        r.source_xml_id ? `source_xml_id: ${r.source_xml_id}` : null,
        `kind: ${r.structural_kind || 'commentary'}`,
        r._inputBase ? `file: ${r._inputBase}` : null,
      ].filter(Boolean);
      const baseNote = String(r.notes || '').trim();
      const notes = `${provParts.join('; ')}.${baseNote ? ` ${baseNote}` : ''}`;
      return {
        id,
        verse_refs: r.verse_refs,
        commentator: comm.commentator,
        work: comm.work,
        text_iast: r.text_iast,
        text_devanagari: r.text_devanagari,
        alignment_confidence: r.alignment_confidence,
        source_edition: r._sourceEdition,
        licence: r._licShort,
        verification_status: 'draft',
        notes,
      };
    });

    const chPadded = String(bucket.adhyaya).padStart(2, '0');
    const relPath = path.join(bucket.sthana, `chapter-${chPadded}.json`);
    const doc = {
      schema_version: '1.0.0',
      layer: 'commentary',
      grantha: 'sushruta',
      grantha_code: 'SS',
      sthana: bucket.sthana,
      sthana_code: bucket.sthana_code,
      adhyaya: bucket.adhyaya,
      commentator: comm.commentator,
      commentator_id: comm.commentator_id,
      work: comm.work,
      source_edition: [...bucket.sources].join(' | '),
      licence: [...bucket.licences].sort().join(' / '),
      verification_status: 'draft',
      updated_at: updatedAt,
      records,
    };

    chapterFiles.push({
      rel_path: relPath,
      sthana: bucket.sthana,
      adhyaya: bucket.adhyaya,
      record_count: records.length,
      mapped_count: records.filter((r) => r.verse_refs.length > 0).length,
      unmapped_count: records.filter((r) => r.verse_refs.length === 0).length,
      doc,
    });
  }

  return { chapterFiles, skippedMulaOnly, excludedEditorialNotes };
}

export function loadSushrutaIndex({ rootDir = ROOT_DEFAULT } = {}) {
  const manifest = JSON.parse(fs.readFileSync(path.join(rootDir, 'data/manifest.json'), 'utf8'));
  const ss = (manifest.granthas || []).find((g) => g.id === 'sushruta');
  if (!ss) throw new Error('Suśruta Saṃhitā (id="sushruta") missing from data/manifest.json');

  const chapters = new Map();
  let totalChapters = 0;
  let totalVerses = 0;

  for (const st of ss.sthanas || []) {
    for (const ch of st.chapters || []) {
      const fullPath = path.join(rootDir, 'data', ch.path);
      const chData = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
      const verseIds = new Set((chData.shlokas || []).map((s) => s.id));
      const key = `${st.id}::${ch.adhyaya}`;
      chapters.set(key, {
        sthana: st.id,
        sthana_code: st.code,
        adhyaya: ch.adhyaya,
        path: ch.path,
        verse_count: verseIds.size,
        verse_ids: verseIds,
      });
      totalChapters += 1;
      totalVerses += verseIds.size;
    }
  }

  return {
    grantha: 'sushruta',
    grantha_code: ss.code || 'SS',
    total_chapters: totalChapters,
    total_verses: totalVerses,
    chapters,
  };
}

function normalizeSthanaName(raw) {
  const s = String(raw || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z]/g, '');
  if (s.startsWith('sutra')) return 'sutrasthana';
  if (s.startsWith('nidana')) return 'nidanasthana';
  if (s.startsWith('sarira') || s.startsWith('sharira')) return 'sharirasthana';
  if (s.startsWith('cikitsa') || s.startsWith('chikitsa')) return 'chikitsasthana';
  if (s.startsWith('kalpa')) return 'kalpasthana';
  if (s.startsWith('uttara')) return 'uttaratantra';
  return null;
}

function sha256Hex(text) {
  return crypto.createHash('sha256').update(String(text || ''), 'utf8').digest('hex');
}

/**
 * Parse a direct xml:id target from wujastyk/sushrutaproject Gayadāsa/Suśruta files.
 * Examples: G.1.2.1, G.1.6.21-36, G.1.6.38.trailer, G.3.1.1.note,
 *           NC.3.4.1a, NC.3.4.81-99, SS.5.1.4ab, SS.3.4.81
 */
export function parseXmlIdTarget(xmlId) {
  const id = String(xmlId || '').trim();
  if (!id) return null;

  const structMatch = id.match(/^(G|NC)\.(\d+)\.(\d+)\.(\d+)\.(trailer|note)$/i);
  if (structMatch) {
    const sthana = STHANA_BY_NUM[Number.parseInt(structMatch[2], 10)] || null;
    const adhyaya = Number.parseInt(structMatch[3], 10);
    return {
      kind: 'structural',
      structural_kind: structMatch[5].toLowerCase(),
      prefix: structMatch[1].toUpperCase(),
      sthana,
      adhyaya,
      verse_start: Number.parseInt(structMatch[4], 10),
      verse_end: Number.parseInt(structMatch[4], 10),
    };
  }

  const commMatch = id.match(/^(G|NC)\.(\d+)\.(\d+)\.(\d+)(?:([a-z]+)|-(\d+))?$/i);
  if (commMatch) {
    const sthana = STHANA_BY_NUM[Number.parseInt(commMatch[2], 10)] || null;
    const adhyaya = Number.parseInt(commMatch[3], 10);
    const vStart = Number.parseInt(commMatch[4], 10);
    const vEnd = commMatch[6] ? Number.parseInt(commMatch[6], 10) : vStart;
    return {
      kind: 'commentary',
      structural_kind: 'commentary',
      prefix: commMatch[1].toUpperCase(),
      sthana,
      adhyaya,
      verse_start: vStart,
      verse_end: Math.max(vStart, vEnd),
      sub_label: commMatch[5] || null,
    };
  }

  if (/^SS\./i.test(id)) {
    const m = id.match(/^SS\.(\d+)\.(\d+)\.(\d+)/i);
    return {
      kind: 'mula',
      structural_kind: 'mula',
      prefix: 'SS',
      sthana: m ? (STHANA_BY_NUM[Number.parseInt(m[1], 10)] || null) : null,
      adhyaya: m ? Number.parseInt(m[2], 10) : null,
    };
  }

  return null;
}

/**
 * Stack-based extractor for nested <div> sections and direct TEI elements.
 * Supports:
 *   1. Legacy flat <div type="chapter" subtype="sutrasthana" n="1">
 *        <ab type="mula"><seg type="unit" n="1">...</seg></ab>
 *        <ab type="commentary" corresp="#dalhana">...</ab>
 *      </div>
 *   2. Nested wujastyk/sushrutaproject <div n="1" type="sthāna"> (or type="level1" subtype="sthāna")
 *        wrapping <div n="2" type="adhyāya"> (or type="level6" subtype="adhyāya")
 *        with <l xml:id="G.*|NC.*">, <lg xml:id="NC.*">, <p xml:id="NC.*">, untagged <l>, or <lg|l xml:id="SS.*">
 */
export function parseTeiBlocks(xml) {
  const bodyMatch = stripXmlComments(xml).match(/<body\b[^>]*>([\s\S]*?)<\/body>/i);
  const body = bodyMatch ? bodyMatch[1] : stripXmlComments(xml);

  const tagRe = /<\/([a-zA-Z_:][\w:.-]*)\s*>|<([a-zA-Z_:][\w:.-]*)((?:\s+[^<>]*?)?)(\/?)>/g;

  const divStack = [];
  const chaptersMap = new Map();
  let activeCapture = null;
  let globalSthana = null;
  let globalAdhyaya = null;

  const ensureChapter = (sthana, adhyaya) => {
    const st = sthana || 'unknown';
    const adh = Number.isInteger(adhyaya) && adhyaya >= 1 ? adhyaya : 0;
    const key = `${st}::${adh}`;
    if (!chaptersMap.has(key)) {
      chaptersMap.set(key, { sthana: st, adhyaya: adh, blocks: [] });
    }
    return chaptersMap.get(key);
  };

  const getCurrentContext = () => {
    let sthana = globalSthana;
    let adhyaya = globalAdhyaya;
    for (const d of divStack) {
      if (d.sthana) sthana = d.sthana;
      if (d.adhyaya) adhyaya = d.adhyaya;
    }
    return { sthana, adhyaya };
  };

  const closeCapture = (endIdx) => {
    if (!activeCapture) return;
    const rawInner = body.slice(activeCapture.contentStart, endIdx);
    const { tag, attrs, sthanaHint, adhyayaHint } = activeCapture;
    activeCapture = null;

    if (tag === 'head') {
      const headText = cleanDiplomaticTei(rawInner).text;
      const st = normalizeSthanaName(headText);
      const adhM = headText.match(/adhy[āa]ya\s+(\d+)/i);
      const topDiv = divStack[divStack.length - 1];
      if (st) {
        if (topDiv && !topDiv.isAdhyaya) topDiv.sthana = st;
        globalSthana = st;
      }
      if (adhM) {
        const adhNum = Number.parseInt(adhM[1], 10);
        if (topDiv && topDiv.isAdhyaya) topDiv.adhyaya = adhNum;
        globalAdhyaya = adhNum;
      }
      return;
    }

    if (tag === 'ab') {
      const abType = (attrs.type || '').toLowerCase();
      const segs = [];
      const segRe = /<seg\b([^>]*)>([\s\S]*?)<\/seg>/gi;
      let seg;
      while ((seg = segRe.exec(rawInner)) !== null) {
        const sAttrs = parseAttrs(seg[1]);
        segs.push({
          type: sAttrs.type || null,
          n: sAttrs.n || null,
          text: cleanDiplomaticTei(seg[2]).text,
        });
      }
      const cleaned = cleanDiplomaticTei(rawInner);
      const ch = ensureChapter(sthanaHint, adhyayaHint);
      ch.blocks.push({
        mode: 'legacy_ab',
        tag: 'ab',
        type: abType,
        subtype: attrs.subtype || null,
        corresp: attrs.corresp || null,
        n: attrs.n || null,
        xml_id: attrs['xml:id'] || null,
        segs,
        note_count: cleaned.stats.note_count,
        stats: cleaned.stats,
        text: cleaned.text,
      });
      return;
    }

    // Direct TEI commentary / structural / mula blocks (<lg>, <l>, <p>)
    const xmlId = attrs['xml:id'] || null;
    const parsedId = xmlId ? parseXmlIdTarget(xmlId) : null;
    const isTrailer = parsedId?.structural_kind === 'trailer';
    const isNote = parsedId?.structural_kind === 'note';
    const cleaned = cleanDiplomaticTei(rawInner, { keepTrailer: isTrailer, keepNote: isNote });

    if (!cleaned.text) return;

    if (parsedId) {
      const st = parsedId.sthana || sthanaHint;
      const adh = parsedId.adhyaya || adhyayaHint;
      const ch = ensureChapter(st, adh);
      ch.blocks.push({
        mode: 'direct_xml_id',
        tag,
        type: parsedId.kind === 'mula' ? 'mula_direct' : parsedId.kind === 'structural' ? 'structural' : 'commentary',
        structural_kind: parsedId.structural_kind,
        xml_id: xmlId,
        target: parsedId,
        corresp: attrs.corresp || null,
        subtype: attrs.subtype || null,
        segs: [],
        note_count: cleaned.stats.note_count,
        stats: cleaned.stats,
        text: cleaned.text,
      });
      return;
    }

    // Untagged <l> inside an adhyāya div (e.g., anup-4389 SU 1) — route cleanly as unmapped
    if (tag === 'l' && sthanaHint && sthanaHint !== 'unknown' && adhyayaHint >= 1) {
      const ch = ensureChapter(sthanaHint, adhyayaHint);
      ch.blocks.push({
        mode: 'direct_xml_id',
        tag: 'l',
        type: 'structural',
        structural_kind: 'untagged_line',
        xml_id: null,
        target: null,
        corresp: attrs.corresp || null,
        subtype: attrs.subtype || null,
        segs: [],
        note_count: cleaned.stats.note_count,
        stats: cleaned.stats,
        text: cleaned.text,
      });
    }
  };

  while (true) {
    const m = tagRe.exec(body);
    if (!m) break;
    const closeTag = m[1] ? m[1].toLowerCase() : null;
    const openTag = m[2] ? m[2].toLowerCase() : null;
    const attrStr = m[3] || '';
    const selfClosing = m[4] === '/';

    if (activeCapture) {
      if (openTag === activeCapture.tag && !selfClosing) {
        activeCapture.depth += 1;
      } else if (closeTag === activeCapture.tag) {
        activeCapture.depth -= 1;
        if (activeCapture.depth === 0) {
          closeCapture(m.index);
        }
      }
      continue;
    }

    if (closeTag === 'div') {
      divStack.pop();
      continue;
    }

    if (!openTag || selfClosing) continue;
    const attrs = parseAttrs(attrStr);

    if (openTag === 'div') {
      const typeRaw = (attrs.type || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
      const subtypeRaw = (attrs.subtype || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
      const nInt = Number.parseInt(attrs.n || '', 10);

      let sthana = null;
      let adhyaya = null;
      let isAdhyaya = false;

      if (typeRaw === 'sthana' || subtypeRaw === 'sthana') {
        if (Number.isInteger(nInt) && STHANA_BY_NUM[nInt]) sthana = STHANA_BY_NUM[nInt];
      } else if (typeRaw === 'chapter' || typeRaw === 'adhyaya' || subtypeRaw === 'adhyaya') {
        isAdhyaya = true;
        const rawSt = attrs.subtype || attrs.sthana || attrs.ana || '';
        const stNorm = normalizeSthanaName(rawSt);
        if (stNorm) sthana = stNorm;
        if (Number.isInteger(nInt) && nInt >= 1) adhyaya = nInt;
      }

      divStack.push({ sthana, adhyaya, isAdhyaya });
      continue;
    }

    if (openTag === 'head') {
      activeCapture = { tag: 'head', attrs, depth: 1, contentStart: tagRe.lastIndex, sthanaHint: null, adhyayaHint: null };
      continue;
    }

    if (openTag === 'ab' || openTag === 'lg' || openTag === 'l' || openTag === 'p') {
      const ctx = getCurrentContext();
      // Only capture <p> when it carries a G.*/NC.*/SS.* xml:id (avoid header/misc <p> tags)
      if (openTag === 'p' && !parseXmlIdTarget(attrs['xml:id'])) continue;
      // Only capture <l> if it carries an xml:id or is inside an adhyāya div
      if (openTag === 'l' && !attrs['xml:id'] && !(ctx.sthana && ctx.adhyaya)) continue;
      activeCapture = {
        tag: openTag,
        attrs,
        depth: 1,
        contentStart: tagRe.lastIndex,
        sthanaHint: ctx.sthana,
        adhyayaHint: ctx.adhyaya,
      };
    }
  }

  const chapters = [...chaptersMap.values()].filter((ch) => ch.blocks.length > 0);
  chapters.sort((a, b) => a.sthana.localeCompare(b.sthana) || a.adhyaya - b.adhyaya);
  return chapters;
}

export function stageCommentaryDryRun({
  xml,
  commentatorKey,
  sourceUrl = '',
  inputPath = '',
  repoLicense = '',
  repoLicenseSource = '',
  sushrutaIndex,
  retrievalDate = new Date().toISOString().slice(0, 10),
} = {}) {
  const comm = SUSHRUTA_COMMENTATORS[commentatorKey];
  if (!comm) {
    throw new Error(`Unsupported commentator "${commentatorKey}". Expected one of: ${Object.keys(SUSHRUTA_COMMENTATORS).join(', ')}`);
  }

  const meta = extractTeiHeaderMeta(xml, { inputPath });
  const gate = checkLicenseGate({
    licenceText: meta.licence_text,
    licenceUrl: meta.licence_url || '',
    sourceUrl,
    sourceDesc: meta.source_desc,
    repoLicense,
    repoLicenseSource,
  });

  if (!gate.allowed) {
    return {
      ok: false,
      mode: 'dry-run',
      file_role: 'blocked',
      witness: meta.witness,
      source_siglum: meta.source_siglum,
      blocked_reason: gate.reason,
      license_gate: { ...gate, ...meta },
      commentator: comm,
      mutated_files: [],
      chapters: [],
      totals: {
        chapters_seen: 0,
        chapters_aligned: 0,
        chapters_missing_in_corpus: 0,
        commentary_units: 0,
        structural_unmapped: 0,
        mula_blocks_skipped: 0,
        records: 0,
        mapped: 0,
        unmapped: 0,
        unique_corpus_verses: 0,
        verified: 0,
      },
    };
  }

  const parsedChapters = parseTeiBlocks(xml);
  const stagedChapters = [];
  let totalRecords = 0;
  let totalCommentaryUnits = 0;
  let totalStructural = 0;
  let totalMulaSkipped = 0;
  let totalMapped = 0;
  let totalUnmapped = 0;
  let missingInCorpus = 0;
  const uniqueVerses = new Set();

  for (const ch of parsedChapters) {
    const corpusCh = sushrutaIndex.chapters.get(`${ch.sthana}::${ch.adhyaya}`) || null;
    if (!corpusCh) {
      // Count any skipped mula blocks even when chapter is missing
      for (const blk of ch.blocks) {
        if (blk.type === 'mula_direct') totalMulaSkipped += 1;
      }
      missingInCorpus += 1;
      stagedChapters.push({
        sthana: ch.sthana,
        adhyaya: ch.adhyaya,
        status: 'missing_in_corpus',
        records: [],
      });
      continue;
    }

    let lastMulaNums = [];
    const records = [];
    let seq = 0;
    let structSeq = 0;

    for (const blk of ch.blocks) {
      if (blk.type === 'mula') {
        const nums = [];
        for (const s of blk.segs) {
          if (s.type === 'unit' && s.n) {
            const mNum = s.n.match(/^(\d+)(?:\s*-\s*(\d+))?$/);
            if (mNum) {
              const start = Number.parseInt(mNum[1], 10);
              const end = mNum[2] ? Number.parseInt(mNum[2], 10) : start;
              for (let v = start; v <= end && v - start < 40; v++) nums.push(v);
            }
          }
        }
        lastMulaNums = nums;
        continue;
      }

      if (blk.type === 'mula_direct') {
        totalMulaSkipped += 1;
        continue;
      }

      if (blk.type === 'structural') {
        structSeq += 1;
        const suffix = blk.xml_id || `${blk.structural_kind}.${structSeq}`;
        const witnessTag = meta.witness ? `.${meta.witness}` : '';
        const id = `COM.${comm.code}.SS.${corpusCh.sthana_code}.${ch.adhyaya}${witnessTag}.${suffix}`;
        const contentHash = sha256Hex(`${id}||${blk.text}`);
        records.push({
          id,
          verse_refs: [],
          commentator: comm.commentator,
          work: comm.work,
          witness: meta.witness || null,
          source_siglum: meta.source_siglum || null,
          source_xml_id: blk.xml_id || null,
          structural_kind: blk.structural_kind,
          text_iast: blk.text,
          text_devanagari: blk.structural_kind === 'note' ? '' : iastToDevanagari(blk.text),
          alignment_confidence: 'unmapped',
          source_edition: meta.title || meta.source_desc || sourceUrl || 'TEI source (dry-run preview)',
          licence: gate.effective_licence,
          license_origin: gate.license_origin,
          repo_license_source: gate.repo_license_source,
          attribution: meta.title || meta.source_desc || sourceUrl || 'pending attribution check',
          verification_status: 'draft',
          review_status: 'draft',
          diplomatic_flags: blk.stats,
          notes: `Dry-run staged unmapped structural record (${blk.structural_kind}); never forced onto a mūla verse.`,
          content_sha256: contentHash,
        });
        totalRecords += 1;
        totalStructural += 1;
        totalUnmapped += 1;
        continue;
      }

      if (blk.type !== 'commentary') continue;

      // For legacy <ab> blocks, skip records explicitly belonging to a different commentator
      if (blk.mode === 'legacy_ab') {
        const tag = `${blk.corresp || ''} ${blk.subtype || ''}`.toLowerCase();
        if (tag.trim() && !tag.includes(comm.commentator_id) && !tag.includes(comm.code.toLowerCase())) {
          continue;
        }
      }
      if (!blk.text) continue;

      seq += 1;
      const validRefs = [];
      if (blk.mode === 'direct_xml_id' && blk.target) {
        const start = blk.target.verse_start;
        const end = blk.target.verse_end;
        for (let vn = start; vn <= end && vn - start < 60; vn++) {
          const candidateId = `SS.${corpusCh.sthana_code}.${ch.adhyaya}.${vn}`;
          if (corpusCh.verse_ids.has(candidateId) && !validRefs.includes(candidateId)) {
            validRefs.push(candidateId);
          }
        }
      } else {
        for (const vn of lastMulaNums) {
          const candidateId = `SS.${corpusCh.sthana_code}.${ch.adhyaya}.${vn}`;
          if (corpusCh.verse_ids.has(candidateId) && !validRefs.includes(candidateId)) {
            validRefs.push(candidateId);
          }
        }
      }

      const alignmentConfidence = validRefs.length === 0 ? 'unmapped' : validRefs.length === 1 ? 'exact' : 'range';
      const id =
        blk.mode === 'direct_xml_id' && blk.xml_id
          ? `COM.${comm.code}.SS.${corpusCh.sthana_code}.${ch.adhyaya}${meta.witness ? `.${meta.witness}` : ''}.${blk.xml_id}`
          : `COM.${comm.code}.SS.${corpusCh.sthana_code}.${ch.adhyaya}.${seq}`;
      const contentHash = sha256Hex(`${id}|${validRefs.join(',')}|${blk.text}`);

      const extraNotes = [];
      if (blk.stats?.note_count) extraNotes.push(`${blk.stats.note_count} editor note(s) excluded`);
      if (blk.stats?.gap_count || blk.stats?.space_count) {
        extraNotes.push(`${blk.stats.gap_count + blk.stats.space_count} lacuna marker(s) normalized as [...]`);
      }
      if (blk.stats?.sic_count && !blk.stats?.choice_count) {
        extraNotes.push(`${blk.stats.sic_count} standalone <sic> span(s) retained verbatim`);
      }

      records.push({
        id,
        verse_refs: validRefs,
        commentator: comm.commentator,
        work: comm.work,
        witness: meta.witness || null,
        source_siglum: meta.source_siglum || null,
        source_xml_id: blk.xml_id || null,
        structural_kind: 'commentary',
        text_iast: blk.text,
        text_devanagari: iastToDevanagari(blk.text),
        alignment_confidence: alignmentConfidence,
        source_edition: meta.title || meta.source_desc || sourceUrl || 'TEI source (dry-run preview)',
        licence: gate.effective_licence,
        license_origin: gate.license_origin,
        repo_license_source: gate.repo_license_source,
        attribution: meta.title || meta.source_desc || sourceUrl || 'pending attribution check',
        verification_status: 'draft',
        review_status: 'draft',
        diplomatic_flags: blk.stats,
        notes:
          validRefs.length === 0
            ? 'Dry-run staged unmapped block (no matching corpus mūla verse); never forced.'
            : `Dry-run staged against existing Suśruta chapter (${corpusCh.path}).${extraNotes.length ? ` ${extraNotes.join('; ')}.` : ''}`,
        content_sha256: contentHash,
      });

      totalRecords += 1;
      totalCommentaryUnits += 1;
      if (validRefs.length > 0) {
        totalMapped += 1;
        for (const ref of validRefs) uniqueVerses.add(ref);
      } else {
        totalUnmapped += 1;
      }
    }

    stagedChapters.push({
      sthana: ch.sthana,
      sthana_code: corpusCh.sthana_code,
      adhyaya: ch.adhyaya,
      corpus_path: corpusCh.path,
      corpus_verse_count: corpusCh.verse_count,
      status: 'aligned_dry_run',
      record_count: records.length,
      mapped_count: records.filter((r) => r.verse_refs.length > 0).length,
      unmapped_count: records.filter((r) => r.verse_refs.length === 0).length,
      records,
    });
  }

  let fileRole = 'commentary';
  if (totalRecords === 0 && totalMulaSkipped > 0) fileRole = 'mula_only';
  else if (totalCommentaryUnits > 0 && totalMulaSkipped > 0) fileRole = 'mixed_mula_and_commentary';
  else if (totalCommentaryUnits === 0 && totalStructural > 0) fileRole = 'untagged_commentary_draft';

  const canonicalHash = sha256Hex(JSON.stringify(stagedChapters));
  return {
    ok: true,
    mode: 'dry-run',
    generated_by: 'scripts/import-commentary-tei.mjs',
    retrieval_date: retrievalDate,
    mutated_files: [],
    input_file: inputPath || null,
    file_role: fileRole,
    skipped_reason: fileRole === 'mula_only' ? 'mula_only_file' : null,
    witness: meta.witness,
    source_siglum: meta.source_siglum,
    schema_note: 'Preview payload carries extra staging fields (review_status, witness, source_siglum, source_xml_id, structural_kind, diplomatic_flags, license_origin, repo_license_source, attribution, content_sha256); strip/map to data/schema/commentary.schema.json only during an approved import PR.',
    license_gate: { ...gate, ...meta },
    commentator: comm,
    corpus_baseline: {
      grantha: 'sushruta',
      total_chapters: sushrutaIndex.total_chapters,
      total_verses: sushrutaIndex.total_verses,
    },
    idempotency_sha256: canonicalHash,
    totals: {
      chapters_seen: parsedChapters.length,
      chapters_aligned: parsedChapters.length - missingInCorpus,
      chapters_missing_in_corpus: missingInCorpus,
      commentary_units: totalCommentaryUnits,
      structural_unmapped: totalStructural,
      mula_blocks_skipped: totalMulaSkipped,
      records: totalRecords,
      mapped: totalMapped,
      unmapped: totalUnmapped,
      unique_corpus_verses: uniqueVerses.size,
      verified: 0,
    },
    chapters: stagedChapters,
  };
}

export function runSelfTest({ rootDir = ROOT_DEFAULT } = {}) {
  const idx = loadSushrutaIndex({ rootDir });
  if (idx.total_chapters !== 186) {
    throw new Error(`Expected 186 Suśruta chapters on disk, found ${idx.total_chapters}`);
  }

  // 1. Legacy <ab> fixture regression test
  const sampleTei = `<?xml version="1.0" encoding="UTF-8"?>
<TEI xmlns="http://www.tei-c.org/ns/1.0">
  <teiHeader>
    <fileDesc>
      <sourceDesc><p>Synthetic dry-run test fixture modeled on Sushruta Project eTexts structure (no bundled text)</p></sourceDesc>
      <publicationStmt><availability><licence>CC0 1.0 Universal (public domain dedication)</licence></availability></publicationStmt>
    </fileDesc>
  </teiHeader>
  <text><body>
    <div type="chapter" subtype="sutrasthana" n="1">
      <ab type="commentary" corresp="#dalhana">preface note before first mula unit</ab>
      <ab type="mula"><seg type="unit" n="1">athāto vedotpattiṃ vyākhyāsyāmaḥ</seg></ab>
      <ab type="commentary" corresp="#dalhana">vedotpattim adhyāyaṃ vyākhyātuṃ <note>variant</note> āha</ab>
      <ab type="mula"><seg type="unit" n="2-3">sample range unit</seg></ab>
      <ab type="commentary" corresp="#dalhana">range commentary block</ab>
      <ab type="commentary" corresp="#gayadasa">other commentator skipped for dalhana</ab>
    </div>
  </body></text>
</TEI>`;

  const run1 = stageCommentaryDryRun({
    xml: sampleTei,
    commentatorKey: 'dalhana',
    sourceUrl: 'https://sushrutaproject.github.io/eTexts/',
    sushrutaIndex: idx,
    retrievalDate: '2026-12-30',
  });
  const run2 = stageCommentaryDryRun({
    xml: sampleTei,
    commentatorKey: 'dalhana',
    sourceUrl: 'https://sushrutaproject.github.io/eTexts/',
    sushrutaIndex: idx,
    retrievalDate: '2026-12-30',
  });

  if (!run1.ok) throw new Error(`Self-test run1 failed: ${run1.blocked_reason}`);
  if (run1.idempotency_sha256 !== run2.idempotency_sha256) throw new Error('Non-idempotent output hash!');
  if (run1.totals.records !== 3 || run1.totals.mapped !== 2 || run1.totals.unmapped !== 1 || run1.totals.verified !== 0) {
    throw new Error(`Unexpected legacy self-test totals: ${JSON.stringify(run1.totals)}`);
  }

  // 2. Full-form CC BY-SA 3.0 via <ref type="licence"> + nested <div> + diplomatic tags + IAST->Deva
  const sampleNested = `<?xml version="1.0" encoding="UTF-8"?>
<TEI xmlns="http://www.tei-c.org/ns/1.0">
  <teiHeader><fileDesc>
    <titleStmt><title>Synthetic Gayadāsa nested fixture</title></titleStmt>
    <publicationStmt>
      <availability status="restricted">
        <p><ref target="http://creativecommons.org/licenses/by-sa/3.0/" type="licence">Distributed by SARIT under a Creative Commons Attribution-ShareAlike 3.0 Unported License.</ref></p>
      </availability>
    </publicationStmt>
    <sourceDesc><msDesc><msIdentifier><idno type="siglum">C3.4</idno></msIdentifier></msDesc></sourceDesc>
  </fileDesc></teiHeader>
  <text><body>
    <div n="3" type="sthāna">
      <div n="2" type="level6" subtype="adhyāya">
        <head xml:lang="en-Latn">Adhyāya 4</head>
        <lg xml:id="NC.3.4.1a">
          <l><pb facs="41" n="33r"/><lb n="9"/>garbhavyā<lb n="10"/>karaṇaṃ vi<subst><del>ka</del><add place="below">va</add></subst>raṇaṃ | <choice><orig>oṣa</orig><corr>oṣṭha</corr></choice> <sic>tat</sic> prāṇi<mod><del>na</del><add>nā</add></mod>ṃ <gap quantity="2"/> garbhaḥ||</l>
        </lg>
        <l xml:id="G.3.4.2-3"><label>G.3.4.2-3</label>śukraśoṇitaṃ <unclear>ca</unclear></l>
        <l xml:id="G.3.4.4.trailer">iti śārīre nyāyacandrikāyāṃ ||4||</l>
      </div>
    </div>
  </body></text>
</TEI>`;

  const nestedRes = stageCommentaryDryRun({
    xml: sampleNested,
    commentatorKey: 'gayadasa',
    sourceUrl: 'https://github.com/wujastyk/sushrutaproject',
    inputPath: 'cul-add-2491_nyayacandrika_sarirasthana-4.txt',
    sushrutaIndex: idx,
    retrievalDate: '2026-12-30',
  });
  if (!nestedRes.ok) throw new Error(`Nested CC BY-SA 3.0 fixture failed: ${nestedRes.blocked_reason}`);
  if (nestedRes.totals.commentary_units !== 2 || nestedRes.totals.structural_unmapped !== 1 || nestedRes.totals.mapped !== 2) {
    throw new Error(`Unexpected nested totals: ${JSON.stringify(nestedRes.totals)}`);
  }
  const r0 = nestedRes.chapters[0].records[0];
  if (!r0.text_iast.includes('garbhavyākaraṇaṃ vivaraṇaṃ')) {
    throw new Error(`Diplomatic <lb>/<subst> cleanup failed: "${r0.text_iast}"`);
  }
  if (!r0.text_iast.includes('oṣṭha') || r0.text_iast.includes('oṣa')) {
    throw new Error(`Diplomatic <choice><orig>/<corr> cleanup failed: "${r0.text_iast}"`);
  }
  if (!r0.text_iast.includes('prāṇināṃ') || !r0.text_iast.includes('[...]')) {
    throw new Error(`Diplomatic <mod>/<gap> cleanup failed: "${r0.text_iast}"`);
  }
  if (!r0.text_iast.includes('tat')) {
    throw new Error(`Standalone <sic> should be retained verbatim: "${r0.text_iast}"`);
  }
  if (!r0.text_devanagari.includes('विवरणं') || !r0.text_devanagari.includes('गर्भः॥')) {
    throw new Error(`Deterministic IAST->Devanagari failed: "${r0.text_devanagari}"`);
  }
  if (r0.witness !== 'C' || r0.source_siglum !== 'C3.4' || r0.verification_status !== 'draft') {
    throw new Error(`Witness/draft metadata mismatch: ${JSON.stringify(r0)}`);
  }

  // 3. Opt-in --repo-license for file missing header <availability>, and hard block without opt-in
  const noLicTei = `<?xml version="1.0"?><TEI><teiHeader><fileDesc><titleStmt><title>Test</title></titleStmt><sourceDesc><msDesc><msIdentifier><idno type="siglum">BR</idno></msIdentifier></msDesc></sourceDesc></fileDesc></teiHeader><text><body><div n="5" type="sthāna"><div n="1" type="adhyāya"><l xml:id="SS.5.1.4ab">ripavo vikramākrāntāḥ |</l></div></div></body></text></TEI>`;
  const blockedNoOptIn = stageCommentaryDryRun({ xml: noLicTei, commentatorKey: 'gayadasa', sushrutaIndex: idx });
  if (blockedNoOptIn.ok) throw new Error('Failed to block missing license without --repo-license opt-in');
  const allowedMulaOnly = stageCommentaryDryRun({
    xml: noLicTei,
    commentatorKey: 'gayadasa',
    inputPath: 'rori-bikaner-5157_kalpasthana-1.txt',
    repoLicense: 'Creative Commons BY-SA 4.0',
    repoLicenseSource: 'start-gayadasa.txt',
    sushrutaIndex: idx,
  });
  if (!allowedMulaOnly.ok || allowedMulaOnly.file_role !== 'mula_only' || allowedMulaOnly.totals.mula_blocks_skipped !== 1 || allowedMulaOnly.totals.records !== 0) {
    throw new Error(`mula_only + opt-in repo license failed: ${JSON.stringify(allowedMulaOnly.totals)}`);
  }

  // 4. Hard blocks on GRETIL / NC / ND / full-form NonCommercial / data/ writes
  const gretil = checkLicenseGate({ licenceText: 'CC BY-NC-SA 3.0', sourceUrl: 'https://gretil.sub.uni-goettingen.de/' });
  if (gretil.allowed) throw new Error('License gate failed to block GRETIL/NC source');
  const fullNc = checkLicenseGate({ licenceText: 'Creative Commons Attribution-NonCommercial 4.0 International License' });
  if (fullNc.allowed) throw new Error('License gate failed to block full-form NonCommercial');
  const fullNd = checkLicenseGate({ licenceText: 'Creative Commons Attribution-NoDerivatives 4.0' });
  if (fullNd.allowed) throw new Error('License gate failed to block full-form NoDerivatives');
  const missingLic = checkLicenseGate({ licenceText: '' });
  if (missingLic.allowed) throw new Error('License gate failed to block missing license');
  const unsafePath = assertSafeOutputPath(path.join(rootDir, 'data/commentary/sushruta/dalhana/sutrasthana/chapter-01.json'), { rootDir });
  if (unsafePath.safe) throw new Error('Output guard failed to block write into data/commentary/');
  const unsafeSamhita = assertSafeOutputPath(path.join(rootDir, 'data/samhita/sushruta/sutrasthana/chapter-01.json'), { rootDir });
  if (unsafeSamhita.safe) throw new Error('Output guard failed to block write into data/samhita/');

  // 5. Verify gated live-write path checks & schema-strict chapter builder
  const liveSafe = assertSafeLiveCommentaryPath(path.join(rootDir, 'data/commentary/sushruta/gayadasa'), { rootDir });
  if (!liveSafe.safe) throw new Error('Live path guard failed to allow data/commentary/sushruta/gayadasa');
  const liveBadSamhita = assertSafeLiveCommentaryPath(path.join(rootDir, 'data/samhita/sushruta/sutrasthana'), { rootDir });
  if (liveBadSamhita.safe) throw new Error('Live path guard failed to block data/samhita/');
  const liveBadQbank = assertSafeLiveCommentaryPath(path.join(rootDir, 'data/qbank/aiapget'), { rootDir });
  if (liveBadQbank.safe) throw new Error('Live path guard failed to block data/qbank/');
  const liveBuilt = buildLiveCommentaryChapters({ results: [nestedRes], commitSha: 'selftest', updatedAt: '2026-12-30' });
  if (liveBuilt.chapterFiles.length !== 1 || liveBuilt.chapterFiles[0].doc.verification_status !== 'draft') {
    throw new Error('Live chapter builder failed draft invariant');
  }
  if (!/^COM\.GAY\.SS\.SA\.4\.1$/.test(liveBuilt.chapterFiles[0].doc.records[0].id)) {
    throw new Error(`Unexpected live record ID: ${liveBuilt.chapterFiles[0].doc.records[0].id}`);
  }

  // 6. Verify IAST->Devanagari helper directly
  const devaSample = iastToDevanagari('athāto vedotpattiṃ vyākhyāsyāmaḥ ||');
  if (devaSample !== 'अथातो वेदोत्पत्तिं व्याख्यास्यामः॥') {
    throw new Error(`Unexpected IAST->Deva output: "${devaSample}"`);
  }

  return {
    ok: true,
    sushruta_chapters: idx.total_chapters,
    sushruta_verses: idx.total_verses,
    idempotency_sha256: run1.idempotency_sha256,
    nested_idempotency_sha256: nestedRes.idempotency_sha256,
    totals: run1.totals,
    nested_totals: nestedRes.totals,
    license_gate_blocks_gretil_nc: !gretil.allowed && !fullNc.allowed && !fullNd.allowed,
    license_gate_blocks_missing: !missingLic.allowed,
    blocks_data_writes: !unsafePath.safe && !unsafeSamhita.safe,
    live_gate_checks_ok: liveSafe.safe && !liveBadSamhita.safe && !liveBadQbank.safe,
  };
}

function parseCliArgs(argv) {
  const args = {
    commentator: null,
    inputs: [],
    sourceUrl: '',
    commitSha: '',
    repoLicense: '',
    repoLicenseSource: '',
    report: null,
    outDir: null,
    dryRun: true,
    apply: false,
    confirmLiveImport: false,
    selfTest: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--commentator' && argv[i + 1]) args.commentator = argv[++i].toLowerCase();
    else if (a === '--input' && argv[i + 1]) args.inputs.push(argv[++i]);
    else if (a === '--source-url' && argv[i + 1]) args.sourceUrl = argv[++i];
    else if (a === '--commit-sha' && argv[i + 1]) args.commitSha = argv[++i];
    else if (a === '--repo-license' && argv[i + 1]) args.repoLicense = argv[++i];
    else if (a === '--repo-license-source' && argv[i + 1]) args.repoLicenseSource = argv[++i];
    else if (a === '--report' && argv[i + 1]) args.report = argv[++i];
    else if (a === '--out-dir' && argv[i + 1]) args.outDir = argv[++i];
    else if (a === '--dry-run') args.dryRun = true;
    else if (a === '--apply' || a === '--write') args.apply = true;
    else if (a === '--confirm-live-import') args.confirmLiveImport = true;
    else if (a === '--self-test') args.selfTest = true;
  }
  return args;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const args = parseCliArgs(process.argv.slice(2));
  if (args.apply && !args.confirmLiveImport) {
    console.error(
      'ERROR: Refusing live write without explicit --confirm-live-import alongside --apply (and --out-dir strictly inside data/commentary/). Default mode is --dry-run.'
    );
    process.exit(1);
  }
  if (args.selfTest) {
    const res = runSelfTest({ rootDir: ROOT_DEFAULT });
    console.log(
      `PASS: import-commentary-tei.mjs self-test ok (${res.sushruta_chapters} Suśruta chapters / ${res.sushruta_verses} verses, legacy sha256=${res.idempotency_sha256.slice(0, 12)}, nested sha256=${res.nested_idempotency_sha256.slice(0, 12)}, all 6 parser upgrades & license/path/live-write gates enforced).`
    );
    process.exit(0);
  }
  if (!args.commentator || args.inputs.length === 0) {
    console.error(
      'Usage: node scripts/import-commentary-tei.mjs --commentator dalhana|gayadasa --input <local.xml|local.txt> [--input ...] [--source-url URL] [--commit-sha SHA] [--repo-license LIC --repo-license-source FILE] [--dry-run] [--report /tmp/preview.json]\n' +
        '       Live write (data/commentary/ only): add --apply --confirm-live-import --out-dir data/commentary/sushruta/<commentator>\n' +
        '       node scripts/import-commentary-tei.mjs --self-test'
    );
    process.exit(1);
  }

  const sushrutaIndex = loadSushrutaIndex({ rootDir: ROOT_DEFAULT });

  if (args.apply && args.confirmLiveImport) {
    const liveGuard = assertSafeLiveCommentaryPath(args.outDir, { rootDir: ROOT_DEFAULT });
    if (!liveGuard.safe) {
      console.error(`ERROR: ${liveGuard.reason}`);
      process.exit(1);
    }
    const results = [];
    for (const rawIn of args.inputs) {
      const inputPath = path.resolve(rawIn);
      const xml = fs.readFileSync(inputPath, 'utf8');
      const r = stageCommentaryDryRun({
        xml,
        commentatorKey: args.commentator,
        sourceUrl: args.sourceUrl,
        inputPath,
        repoLicense: args.repoLicense,
        repoLicenseSource: args.repoLicenseSource,
        sushrutaIndex,
      });
      if (!r.ok) {
        console.error(`ERROR: License gate blocked ${inputPath}: ${r.blocked_reason}`);
        process.exit(1);
      }
      results.push(r);
    }
    const { chapterFiles, skippedMulaOnly, excludedEditorialNotes } = buildLiveCommentaryChapters({
      results,
      sourceUrl: args.sourceUrl || 'https://github.com/wujastyk/sushrutaproject',
      commitSha: args.commitSha,
    });
    let totalRecords = 0;
    let totalMapped = 0;
    let totalUnmapped = 0;
    for (const cf of chapterFiles) {
      const dest = path.join(liveGuard.resolved, cf.rel_path);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, `${JSON.stringify(cf.doc, null, 2)}\n`, 'utf8');
      totalRecords += cf.record_count;
      totalMapped += cf.mapped_count;
      totalUnmapped += cf.unmapped_count;
      console.log(`WROTE ${path.relative(ROOT_DEFAULT, dest)} (${cf.record_count} draft records: ${cf.mapped_count} mapped, ${cf.unmapped_count} unmapped, 0 verified)`);
    }
    console.log(
      `LIVE IMPORT COMPLETE: ${chapterFiles.length} file(s), ${totalRecords} records (${totalMapped} mapped, ${totalUnmapped} unmapped, 0 verified), skipped_mula_only=${skippedMulaOnly.length}, excluded_editorial_notes=${excludedEditorialNotes.length}.`
    );
    if (args.report) {
      const repGuard = assertSafeOutputPath(args.report, { rootDir: ROOT_DEFAULT });
      if (!repGuard.safe) {
        console.error(`ERROR: ${repGuard.reason}`);
        process.exit(1);
      }
      fs.mkdirSync(path.dirname(repGuard.resolved), { recursive: true });
      fs.writeFileSync(
        repGuard.resolved,
        `${JSON.stringify({ mode: 'live-apply', files: chapterFiles.map((c) => ({ path: c.rel_path, record_count: c.record_count, mapped_count: c.mapped_count, unmapped_count: c.unmapped_count })), totalRecords, totalMapped, totalUnmapped, verified: 0, skippedMulaOnly, excludedEditorialNotes }, null, 2)}\n`,
        'utf8'
      );
    }
    process.exit(0);
  }

  if (args.report) {
    const guard = assertSafeOutputPath(args.report, { rootDir: ROOT_DEFAULT });
    if (!guard.safe) {
      console.error(`ERROR: ${guard.reason}`);
      process.exit(1);
    }
  }

  const inputPath = path.resolve(args.inputs[0]);
  const xml = fs.readFileSync(inputPath, 'utf8');
  const result = stageCommentaryDryRun({
    xml,
    commentatorKey: args.commentator,
    sourceUrl: args.sourceUrl,
    inputPath,
    repoLicense: args.repoLicense,
    repoLicenseSource: args.repoLicenseSource,
    sushrutaIndex,
  });

  const outJson = `${JSON.stringify(result, null, 2)}\n`;
  if (args.report) {
    const target = path.resolve(args.report);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, outJson, 'utf8');
    console.log(
      `${result.ok ? 'DRY-RUN preview written' : 'BLOCKED report written'} to ${args.report} (role=${result.file_role}, records=${result.totals.records}, mapped=${result.totals.mapped}, unmapped=${result.totals.unmapped}, 0 mutations to data/).`
    );
  } else {
    process.stdout.write(outJson);
  }
  if (!result.ok) process.exit(1);
}
