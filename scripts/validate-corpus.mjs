#!/usr/bin/env node
/**
 * Zero-dependency strict validator for the Ayurveda shared corpus & Q-Bank:
 *   1. Validates data/manifest.json structure and grantha/sthana totals.
 *   2. Validates every chapter JSON under data/samhita/<grantha>/<sthana>/chapter-XX.json
 *      (including optional exam_tags and high_yield_hooks).
 *   3. Validates data/qbank/manifest.json and every shard under data/qbank/<exam>/<subject>.json,
 *      including unique question IDs, 4-5 options, correct_index bounds, SHA-256 hashes,
 *      and cross-checking shloka_refs against loaded chapter IDs.
 *
 * Usage:
 *   node scripts/validate-corpus.mjs
 *   node scripts/validate-corpus.mjs --strict-verified   (fails if any draft/ai_assisted record exists)
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const VALID_GRANTHAS = new Map([
  ['charaka', 'CS'],
  ['sushruta', 'SS'],
  ['ashtanga-hridaya', 'AH'],
  ['ashtanga-sangraha', 'AS'],
  ['madhava-nidana', 'MN'],
  ['sharangadhara', 'SH'],
  ['bhela', 'BH'],
  ['kashyapa', 'KS'],
  ['harita', 'HA'],
  ['bhavaprakasha', 'BP'],
  ['chakradatta', 'CD'],
  ['siddhayoga', 'SY'],
  ['rasa-ratna-samuccaya', 'RR'],
  ['rasarnava', 'RA'],
  ['rasaratnakara', 'RK'],
  ['rasa-hridaya-tantra', 'RH'],
  ['kalyanakaraka', 'KK'],
  ['ayurvedasutram', 'AY'],
  ['raja-nighantu', 'RN'],
  ['dhanvantari-nighantu', 'DN'],
  ['madanapala-nighantu', 'MP'],
  ['ashtanga-nighantu', 'AN'],
]);

const VERIFICATION_ENUM = new Set(['verified', 'draft']);
const CHAPTER_STATUS_ENUM = new Set(['verified', 'draft', 'mixed']);
const TRANSLATION_STATUS_ENUM = new Set(['verified', 'draft', 'machine_cached']);
const Q_VERIFICATION_ENUM = new Set(['verified', 'draft', 'ai_assisted']);
const Q_SHARD_STATUS_ENUM = new Set(['verified', 'draft', 'mixed', 'ai_assisted']);
const Q_TRACK_ENUM = new Set(['AIAPGET', 'UPSC', 'STATE_PSC', 'UGC_NET', 'BHU_RET']);
const Q_TYPE_ENUM = new Set(['direct_ref', 'assertion_reason', 'match_pairs', 'clinical_case', 'pyq']);

const SEMVER_RE = /^\d+\.\d+\.\d+$/;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/;
const SHA256_RE = /^[a-f0-9]{64}$/;
const STHANA_ID_RE = /^[a-z0-9-]+$/;
const STHANA_CODE_RE = /^[A-Z]{2,3}$/;
const CHAPTER_FILE_RE = /^chapter-\d{2,3}\.json$/;
const CHAPTER_REF_RE = /^(CS|SS|AH|AS|MN|SH|BH|KS|HA|BP|CD|SY|RR|RA|RK|RH|KK|AY|RN|DN|MP|AN)\.[A-Z]{2,3}\.\d+$/;
const SHLOKA_ID_RE = /^(CS|SS|AH|AS|MN|SH|BH|KS|HA|BP|CD|SY|RR|RA|RK|RH|KK|AY|RN|DN|MP|AN)\.[A-Z]{2,3}\.\d+\.[A-Za-z0-9-]+$/;
const QUESTION_ID_RE = /^Q\.[A-Z0-9-]+\.[A-Z0-9.-]+$/;

function isNonEmptyString(v) {
  return typeof v === 'string' && v.trim().length > 0;
}

function isPlainObject(v) {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

const LICENCE_TAG_RE = /\b(?:cc[\s-]by|cc0|public[\s-]domain|licen[cs](?:e|ed|ing))\b/i;

// Strictly approved open/public-domain/SARIT sources for corpus ingestion.
// Legacy Charaka draft chapters (caraka.net / Charaka Samhita Online) are ONLY
// grandfathered while strictly "draft" during full-corpus validation; new imports
// via import-samhita.mjs MUST match APPROVED_SOURCE_RULES.
export const APPROVED_SOURCE_RULES = [
  {
    id: 'sarit_cc_by_sa_3',
    label: 'SARIT TEI (CC BY-SA 3.0)',
    test: (s) => /^SARIT\b/i.test(s) && /\bCC[\s-]BY[\s-]SA[\s-]3\.0\b/i.test(s),
  },
  {
    id: 'sarit_cc_by_sa_4',
    label: 'SARIT TEI (CC BY-SA 4.0)',
    test: (s) => /^SARIT\b/i.test(s) && /\bCC[\s-]BY[\s-]SA[\s-]4\.0\b/i.test(s),
  },
  {
    // Narrow, owner-approved exception (2026-12-27): RRS AYURYOG chapters
    // 18-21,23-30 only. TEI header CC BY-SA 3.0 wording covers Hellwig
    // ch.1-17,22; AYURYOG digitisation licence clarification emailed to
    // SARIT 2026-12-27, imported pending reply, takedown-ready. Source
    // strings must carry that exact pending-clarification wording.
    id: 'sarit_ayuryog_rrs_pending',
    label: 'SARIT/AYURYOG RRS ch.18-21,23-30 (licence clarification pending)',
    test: (s) =>
      /^SARIT\/AYURYOG\b/i.test(s) &&
      /rasa ratna samuccaya/i.test(s) &&
      /licence clarification pending/i.test(s) &&
      /takedown-ready/i.test(s),
  },
  {
    id: 'sushruta_project_cc0',
    label: 'Sushruta Project eTexts (CC0)',
    test: (s) => /^Sushruta Project eTexts\b/i.test(s) && /\bCC0\b/i.test(s),
  },
  {
    id: 'wikisource_cc_by_sa_4',
    label: 'Sanskrit Wikisource (CC BY-SA 4.0)',
    test: (s) => /^Sanskrit Wikisource\b/i.test(s) && /\bCC[\s-]BY[\s-]SA[\s-]4\.0\b/i.test(s),
  },
  {
    // Narrow DCS rule (2026-12-27): Digital Corpus of Sanskrit CoNLL-U
    // dump. Licence discrepancy must be flagged in source string:
    // GitHub dump CC BY 4.0 vs DCS impressum CC BY 3.0.
    id: 'dcs_cc_by_flagged',
    label: 'DCS CoNLL-U (CC BY 4.0 dump / CC BY 3.0 impressum, flagged)',
    test: (s) =>
      /^DCS CoNLL-U\b/i.test(s) &&
      /CC BY 4\.0 per GitHub dump \/ CC BY 3\.0 per DCS impressum/i.test(s),
  },
  {
    id: 'public_domain_explicit',
    label: 'Explicit Public Domain / CC0 / CC BY-SA (non-blocked source)',
    test: (s) =>
      (/\bpublic[\s-]domain\b/i.test(s) || /\bCC0\b/i.test(s) || /\bCC[\s-]BY[\s-]SA[\s-](?:3|4)\.0\b/i.test(s)) &&
      !BLOCKED_SOURCE_PATTERNS.some((p) => p.re.test(s)),
  },
];

export const BLOCKED_SOURCE_PATTERNS = [
  { id: 'legacy_caraka_net', label: 'caraka.net (reuse terms unconfirmed)', re: /\bcaraka\.net\b/i },
  { id: 'legacy_cso', label: 'Charaka Samhita Online / CSO (CC BY-NC-SA conflict)', re: /\b(?:Charaka Samhita Online|carakasamhitaonline\.com)\b/i },
  { id: 'non_commercial_cc', label: 'CC BY-NC / non-commercial licence', re: /\b(?:CC[\s-]BY[\s-]NC(?:[\s-](?:SA|ND))?|non[\s-]?commercial)\b/i },
  { id: 'gretil_ref_only', label: 'GRETIL (reference-only, not approved for ingestion)', re: /\bGRETIL\b/i },
  { id: 'modern_commentary', label: 'modern copyrighted translation/commentary', re: /\b(?:Srikantha Murthy|Vidyotini|P\.?\s*V\.?\s*Sharma|R\.?\s*K\.?\s*Sharma)\b/i },
];

const LEGACY_CHARAKA_CHAPTER_RE = /^samhita\/charaka\/[a-z0-9-]+\/chapter-\d{2,3}\.json$/;
const LEGACY_CHARAKA_SOURCE_RE = /^(?:caraka\.net|Charaka Samhita Online)\b/i;

export function checkSourceAllowance(sourceText, { relPath = null, allowLegacyDraft = false, isDraft = true, isShloka = false } = {}) {
  const s = String(sourceText || '').trim();
  if (!s) return { ok: false, reason: 'empty source_edition', rule: 'empty' };

  const normPath = relPath
    ? String(relPath).replace(/\\/g, '/').replace(/^\.\//, '').replace(/^data\//, '')
    : '';
  const inLegacyCharaka = allowLegacyDraft && isDraft && LEGACY_CHARAKA_CHAPTER_RE.test(normPath);

  if (inLegacyCharaka) {
    if (LEGACY_CHARAKA_SOURCE_RE.test(s) || (isShloka && /^SARIT TEI\b/i.test(s))) {
      return {
        ok: true,
        legacy: LEGACY_CHARAKA_SOURCE_RE.test(s) || !/\bCC[\s-]BY[\s-]SA[\s-]3\.0\b/i.test(s),
        rule: 'legacy_charaka_draft',
      };
    }
  }

  for (const rule of APPROVED_SOURCE_RULES) {
    if ((rule.id === 'sarit_cc_by_sa_3' || rule.id === 'sarit_cc_by_sa_4') && rule.test(s)) {
      return { ok: true, legacy: false, rule: rule.id };
    }
    if ((rule.id === 'sushruta_project_cc0' || rule.id === 'wikisource_cc_by_sa_4' || rule.id === 'sarit_ayuryog_rrs_pending' || rule.id === 'dcs_cc_by_flagged') && rule.test(s)) {
      return { ok: true, legacy: false, rule: rule.id };
    }
  }

  for (const b of BLOCKED_SOURCE_PATTERNS) {
    if (b.re.test(s)) {
      return { ok: false, reason: `blocked source (${b.label})`, rule: b.id };
    }
  }

  for (const rule of APPROVED_SOURCE_RULES) {
    if (rule.id === 'public_domain_explicit' && rule.test(s)) {
      return { ok: true, legacy: false, rule: rule.id };
    }
  }

  return { ok: false, reason: 'source_edition is not in APPROVED_SOURCE_RULES (expected SARIT CC BY-SA 3.0, Sushruta Project CC0, or explicit public domain)', rule: 'not_allowlisted' };
}

const ORPHAN_VOWEL_SIGN_RE = /(?:^|[\s।॥,.;:!?()[\]{}"'\-–—])[\u093E-\u094C\u094E\u094F\u0955-\u0957\u0962\u0963\u0901-\u0903]/;
const LATIN_LETTER_RE = /\p{Script=Latin}/u;
const BROKEN_WORD_CHECKS = [
  { label: 'mokaṣa (expected mokṣa)', re: /मोकष/ },
  { label: 'sngidha (expected snigdha)', re: /स्न्गिध/ },
  { label: 'double virama', re: /\u094D\u094D/ },
  { label: 'whitespace before virama', re: /\s\u094D/ },
  { label: 'danda inside Devanagari word', re: /[\u0915-\u0939][।॥][\u0915-\u0939]/ },
];

// Audited draft-only baseline so unverified source OCR artifacts remain visible
// as warnings (and fail --strict-verified), while any NEW defect or any defect
// inside a "verified" verse fails hard immediately.
const KNOWN_DRAFT_DEFECT_ALLOWLIST = {
  replacement_char: new Set(),
  latin_letter: new Set(['CS.NI.7.21', 'CS.NI.8.22', 'CS.SA.3.4']),
  orphan_vowel_sign: new Set(['AH.CI.7.70', 'CS.SU.18.7', 'SS.SU.46.134', 'KK.PA.3.60', 'KK.PA.14.39']), // KK: SARIT {??} uncertainty marker before visarga/anusvara, retained verbatim, draft
  broken_word: new Set(['SS.SU.1.14', 'AS.UT.20.5', 'CS.SU.21.4', 'SS.CI.34.11', 'SS.CI.40.59', 'SS.SU.46.79']),
};

const SHIFTED_VERSE_GUARDS = [
  {
    wrongRef: 'CS.SU.2.15',
    expectedRef: 'CS.SU.2.16',
    pattern: /mātrākālāśrayā|matra-kalashraya|yukti/i,
    reason: 'matra-kalashraya yukti is CS.SU.2.16 (CS.SU.2.15 is pañcakarmāṇi)',
  },
  {
    wrongRef: 'AH.SU.1.6',
    expectedRef: 'AH.SU.1.7',
    pattern: /vikṛtā|vikritavikrita|ghnanti te vartayanti/i,
    reason: 'vikṛtāvikṛtā dehaṃ ghnanti is AH.SU.1.7 (AH.SU.1.6 lists doshas/aṅgas)',
  },
  {
    wrongRef: 'AH.SU.1.14',
    expectedRef: 'AH.SU.1.15',
    pattern: /dravyam\s+āśritāḥ|dravyam\s+ashrita/i,
    reason: 'ṣaḍ dravyam āśritāḥ is AH.SU.1.15 (AH.SU.1.14 names the six rasas)',
  },
];

function extractCitedVerseRefs(text) {
  const refs = new Set();
  const str = String(text || '');
  // Match canonical IDs and short ranges like AH.SU.1.14–15 or CS.SU.2.15-16
  const re = /\b((?:CS|SS|AH|AS|MN|SH|BH)\.[A-Z]{2,3}\.\d+)\.(\d+)(?:\s*[–-]\s*(\d+))?\b/g;
  for (const m of str.matchAll(re)) {
    const prefix = m[1];
    const start = Number.parseInt(m[2], 10);
    const end = m[3] ? Number.parseInt(m[3], 10) : start;
    if (Number.isInteger(start) && Number.isInteger(end) && end >= start && end - start <= 10) {
      for (let n = start; n <= end; n++) {
        refs.add(`${prefix}.${n}`);
      }
    } else {
      refs.add(`${prefix}.${m[2]}`);
    }
  }
  return [...refs];
}

function recordTextDefect(rule, shloka, sCtx, detail, errors, warnings) {
  const msg = `${sCtx} [${rule}]: ${shloka.id} — ${detail}`;
  const allow = KNOWN_DRAFT_DEFECT_ALLOWLIST[rule];
  if (shloka.verification_status === 'draft' && allow && allow.has(shloka.id)) {
    if (warnings) warnings.push(`known draft baseline ${msg}`);
  } else {
    errors.push(msg);
  }
}

export function validateChapterObject(chapter, context, errors, seenGlobalIds, warnings = null, options = {}) {
  const { allowLegacyDraft = false, strictSourceAllowlist = false, enforceZeroVerified = false, relPath = context } = options || {};
  if (!isPlainObject(chapter)) {
    errors.push(`${context}: root must be an object`);
    return { legacySourceUsed: false };
  }

  const requiredTop = [
    'schema_version',
    'grantha',
    'grantha_code',
    'sthana',
    'sthana_code',
    'adhyaya',
    'title_en',
    'title_sanskrit',
    'source_edition',
    'verification_status',
    'shlokas',
  ];
  for (const key of requiredTop) {
    if (!(key in chapter)) errors.push(`${context}: missing required field "${key}"`);
  }

  const allowedTop = new Set([
    ...requiredTop,
    'summary_note',
    'total_expected_verses',
    'is_sample_subset',
    'updated_at',
  ]);
  for (const key of Object.keys(chapter)) {
    if (!allowedTop.has(key)) errors.push(`${context}: unexpected field "${key}"`);
  }

  if (!SEMVER_RE.test(String(chapter.schema_version || ''))) {
    errors.push(`${context}: schema_version must be semver (x.y.z)`);
  }
  if (!VALID_GRANTHAS.has(chapter.grantha)) {
    errors.push(`${context}: invalid grantha "${chapter.grantha}"`);
  } else if (VALID_GRANTHAS.get(chapter.grantha) !== chapter.grantha_code) {
    errors.push(`${context}: grantha_code "${chapter.grantha_code}" does not match "${chapter.grantha}"`);
  }
  if (!STHANA_ID_RE.test(String(chapter.sthana || ''))) {
    errors.push(`${context}: invalid sthana "${chapter.sthana}"`);
  }
  if (!STHANA_CODE_RE.test(String(chapter.sthana_code || ''))) {
    errors.push(`${context}: invalid sthana_code "${chapter.sthana_code}"`);
  }
  if (!Number.isInteger(chapter.adhyaya) || chapter.adhyaya < 1) {
    errors.push(`${context}: adhyaya must be a positive integer`);
  }
  if (!isNonEmptyString(chapter.title_en)) errors.push(`${context}: title_en must be non-empty`);
  if (!isNonEmptyString(chapter.title_sanskrit)) errors.push(`${context}: title_sanskrit must be non-empty`);
  if (!isNonEmptyString(chapter.source_edition)) errors.push(`${context}: source_edition must be non-empty`);
  else if (!LICENCE_TAG_RE.test(chapter.source_edition)) {
    errors.push(`${context} [missing_licence_tag]: source_edition must declare a license/rights/PD marker`);
  }
  let legacySourceUsed = false;
  if (strictSourceAllowlist && isNonEmptyString(chapter.source_edition)) {
    const chAllow = checkSourceAllowance(chapter.source_edition, {
      relPath,
      allowLegacyDraft,
      isDraft: chapter.verification_status === 'draft',
      isShloka: false,
    });
    if (!chAllow.ok) {
      errors.push(`${context} [unapproved_source]: ${chAllow.reason}`);
    } else if (chAllow.legacy) {
      legacySourceUsed = true;
    }
  }
  if (!CHAPTER_STATUS_ENUM.has(chapter.verification_status)) {
    errors.push(`${context}: invalid verification_status "${chapter.verification_status}"`);
  } else if (enforceZeroVerified && chapter.verification_status === 'verified') {
    errors.push(`${context} [unapproved_verified_status]: chapter verification_status must remain "draft" (0 verified gate)`);
  }
  if (!Array.isArray(chapter.shlokas) || chapter.shlokas.length === 0) {
    errors.push(`${context}: shlokas must be a non-empty array`);
    return { legacySourceUsed };
  }

  const requiredShloka = [
    'id',
    'grantha',
    'sthana',
    'adhyaya',
    'verse_number',
    'sanskrit_devanagari',
    'source_edition',
    'verification_status',
  ];
  const allowedShloka = new Set([
    ...requiredShloka,
    'sort_order',
    'meter',
    'transliteration',
    'pada_breaks',
    'notes',
    'exam_tags',
    'high_yield_hooks',
    'translations',
  ]);

  const expectedPrefix = `${chapter.grantha_code}.${chapter.sthana_code}.${chapter.adhyaya}.`;

  chapter.shlokas.forEach((s, idx) => {
    const sCtx = `${context} -> shlokas[${idx}]`;
    if (!isPlainObject(s)) {
      errors.push(`${sCtx}: must be an object`);
      return;
    }
    for (const key of requiredShloka) {
      if (!(key in s)) errors.push(`${sCtx}: missing required field "${key}"`);
    }
    for (const key of Object.keys(s)) {
      if (!allowedShloka.has(key)) errors.push(`${sCtx}: unexpected field "${key}"`);
    }

    if (!isNonEmptyString(s.id)) {
      errors.push(`${sCtx}: id must be non-empty`);
    } else {
      if (!s.id.startsWith(expectedPrefix)) {
        errors.push(`${sCtx}: id "${s.id}" must start with "${expectedPrefix}"`);
      }
      if (!SHLOKA_ID_RE.test(s.id)) {
        errors.push(`${sCtx}: id "${s.id}" fails canonical ref pattern`);
      }
      if (seenGlobalIds.has(s.id)) {
        errors.push(`${sCtx}: duplicate shloka id "${s.id}" (also in ${seenGlobalIds.get(s.id)})`);
      } else {
        seenGlobalIds.set(s.id, context);
      }
    }

    if (s.grantha !== chapter.grantha) errors.push(`${sCtx}: grantha mismatch`);
    if (s.sthana !== chapter.sthana) errors.push(`${sCtx}: sthana mismatch`);
    if (s.adhyaya !== chapter.adhyaya) errors.push(`${sCtx}: adhyaya mismatch`);
    if (!(typeof s.verse_number === 'string' && s.verse_number.trim().length > 0) && !Number.isInteger(s.verse_number)) {
      errors.push(`${sCtx}: verse_number must be a non-empty string or integer`);
    }
    if (!isNonEmptyString(s.sanskrit_devanagari)) {
      errors.push(`${sCtx}: sanskrit_devanagari must be non-empty`);
    } else {
      const devTxt = s.sanskrit_devanagari;
      if (devTxt.includes('\uFFFD')) {
        recordTextDefect('replacement_char', s, sCtx, 'contains U+FFFD replacement character', errors, warnings);
      }
      if (LATIN_LETTER_RE.test(devTxt)) {
        const found = (devTxt.match(/\p{Script=Latin}+/gu) || []).slice(0, 5).join(', ');
        recordTextDefect('latin_letter', s, sCtx, `contains Latin letter(s) [${found}] in Devanagari text`, errors, warnings);
      }
      if (ORPHAN_VOWEL_SIGN_RE.test(devTxt)) {
        recordTextDefect('orphan_vowel_sign', s, sCtx, 'contains detached Devanagari vowel/anusvara/visarga sign', errors, warnings);
      }
      for (const chk of BROKEN_WORD_CHECKS) {
        if (chk.re.test(devTxt)) {
          recordTextDefect('broken_word', s, sCtx, chk.label, errors, warnings);
          break;
        }
      }
    }
    if ('transliteration' in s && s.transliteration !== null && typeof s.transliteration !== 'string') {
      errors.push(`${sCtx}: transliteration must be a string or null`);
    }
    if ('pada_breaks' in s && (!Array.isArray(s.pada_breaks) || !s.pada_breaks.every((p) => typeof p === 'string'))) {
      errors.push(`${sCtx}: pada_breaks must be an array of strings`);
    }
    if ('exam_tags' in s && (!Array.isArray(s.exam_tags) || !s.exam_tags.every(isNonEmptyString))) {
      errors.push(`${sCtx}: exam_tags must be an array of non-empty strings`);
    }
    if ('high_yield_hooks' in s && (!Array.isArray(s.high_yield_hooks) || !s.high_yield_hooks.every(isNonEmptyString))) {
      errors.push(`${sCtx}: high_yield_hooks must be an array of non-empty strings`);
    }
    if (!isNonEmptyString(s.source_edition)) errors.push(`${sCtx}: source_edition must be non-empty`);
    else if (strictSourceAllowlist) {
      const sAllow = checkSourceAllowance(s.source_edition, {
        relPath,
        allowLegacyDraft,
        isDraft: s.verification_status === 'draft',
        isShloka: true,
      });
      if (!sAllow.ok) {
        errors.push(`${sCtx} [unapproved_source]: ${s.id || '(unknown)'} — ${sAllow.reason}`);
      } else if (sAllow.legacy) {
        legacySourceUsed = true;
      }
    }
    if (!VERIFICATION_ENUM.has(s.verification_status)) {
      errors.push(`${sCtx}: verification_status must be "verified" or "draft"`);
    } else if (enforceZeroVerified && s.verification_status === 'verified') {
      errors.push(`${sCtx} [unapproved_verified_status]: ${s.id || '(unknown)'} cannot be marked "verified" (0 verified gate)`);
    }

    if ('translations' in s) {
      if (!isPlainObject(s.translations)) {
        errors.push(`${sCtx}: translations must be an object map`);
      } else {
        for (const [lang, entry] of Object.entries(s.translations)) {
          const tCtx = `${sCtx}.translations["${lang}"]`;
          if (!isPlainObject(entry)) {
            errors.push(`${tCtx}: must be an object`);
            continue;
          }
          if (!isNonEmptyString(entry.text)) errors.push(`${tCtx}: text must be non-empty`);
          if (!isNonEmptyString(entry.source)) errors.push(`${tCtx}: source must be non-empty`);
          if (!isNonEmptyString(entry.updated_at)) errors.push(`${tCtx}: updated_at must be non-empty`);
          if ('verification_status' in entry && !TRANSLATION_STATUS_ENUM.has(entry.verification_status)) {
            errors.push(`${tCtx}: invalid verification_status "${entry.verification_status}"`);
          }
          if (enforceZeroVerified && entry.verification_status === 'verified') {
            errors.push(`${tCtx} [unapproved_verified_status]: translation cannot be marked "verified" (0 verified gate)`);
          }
          if ('translation_status' in entry && !TRANSLATION_STATUS_ENUM.has(entry.translation_status)) {
            errors.push(`${tCtx}: invalid translation_status "${entry.translation_status}"`);
          }
          if (enforceZeroVerified && entry.translation_status === 'verified') {
            errors.push(`${tCtx} [unapproved_verified_status]: translation_status cannot be marked "verified" (0 verified gate)`);
          }
          if ('provenance' in entry && !isNonEmptyString(entry.provenance)) {
            errors.push(`${tCtx}: provenance must be non-empty`);
          }
          if ('word_by_word' in entry) {
            const wbw = entry.word_by_word;
            if (!Array.isArray(wbw) || !wbw.every((w) => isPlainObject(w) && isNonEmptyString(w.term) && isNonEmptyString(w.gloss) && Object.keys(w).every((k) => ['term', 'gloss'].includes(k)))) {
              errors.push(`${tCtx}: word_by_word must be an array of {term, gloss} objects`);
            }
          }
          if ('drift_status' in entry && !['none', 'minor_drift', 'major_drift'].includes(entry.drift_status)) {
            errors.push(`${tCtx}: invalid drift_status "${entry.drift_status}"`);
          }
          if ('drift_note' in entry && !isNonEmptyString(entry.drift_note)) {
            errors.push(`${tCtx}: drift_note must be non-empty`);
          }
          for (const k of Object.keys(entry)) {
            if (!['text', 'source', 'updated_at', 'verification_status', 'translation_status', 'provenance', 'word_by_word', 'drift_status', 'drift_note'].includes(k)) {
              errors.push(`${tCtx}: unexpected field "${k}"`);
            }
          }
        }
      }
    }
  });
  return { legacySourceUsed };
}

export function validateQBankShard(shard, context, errors, seenQuestionIds, knownShlokaIds, loadedChapterKeys) {
  if (!isPlainObject(shard)) {
    errors.push(`${context}: root must be an object`);
    return { count: 0, verified: 0, draft: 0, aiAssisted: 0 };
  }

  const requiredTop = [
    'schema_version',
    'exam',
    'subject',
    'title',
    'source_note',
    'verification_status',
    'questions',
  ];
  const allowedTop = new Set([...requiredTop, 'updated_at']);

  for (const k of requiredTop) {
    if (!(k in shard)) errors.push(`${context}: missing required field "${k}"`);
  }
  for (const k of Object.keys(shard)) {
    if (!allowedTop.has(k)) errors.push(`${context}: unexpected field "${k}"`);
  }

  if (!SEMVER_RE.test(String(shard.schema_version || ''))) errors.push(`${context}: invalid schema_version`);
  if (!STHANA_ID_RE.test(String(shard.exam || ''))) errors.push(`${context}: invalid exam "${shard.exam}"`);
  if (!STHANA_ID_RE.test(String(shard.subject || ''))) errors.push(`${context}: invalid subject "${shard.subject}"`);
  if (!isNonEmptyString(shard.title)) errors.push(`${context}: title must be non-empty`);
  if (!isNonEmptyString(shard.source_note)) errors.push(`${context}: source_note must be non-empty`);
  if (!Q_SHARD_STATUS_ENUM.has(shard.verification_status)) {
    errors.push(`${context}: invalid verification_status "${shard.verification_status}"`);
  }
  if (!Array.isArray(shard.questions) || shard.questions.length === 0) {
    errors.push(`${context}: questions must be a non-empty array`);
    return { count: 0, verified: 0, draft: 0, aiAssisted: 0 };
  }

  const requiredQ = [
    'id',
    'exam_tracks',
    'grantha',
    'sthana',
    'adhyaya',
    'subject',
    'question_type',
    'shloka_refs',
    'prompt',
    'options',
    'correct_index',
    'explanation',
    'verification_status',
  ];
  const allowedQ = new Set([
    ...requiredQ,
    'year',
    'state_psc_tag',
    'tika_note',
    'revision',
    'origin',
    'status',
    'reviewer',
    'reviewed_at',
    'source_ref',
    'language',
    'pyq_kind',
    'pyq_occurrences',
    'shloka_links',
    'chapter_ref',
    'topic',
    'difficulty',
    'audit_flags',
  ]);
  const Q_ORIGIN_ENUM = new Set(['human', 'ai_assisted']);
  const Q_GOV_STATUS_ENUM = new Set(['draft', 'reviewed', 'verified', 'disputed', 'retired']);
  const Q_LANG_ENUM = new Set(['en', 'hi']);
  const Q_PYQ_KIND_ENUM = new Set(['official', 'recalled']);
  const Q_DIFFICULTY_ENUM = new Set(['easy', 'medium', 'hard']);
  const Q_AUDIT_FLAG_ENUM = new Set([
    'repeated_option',
    'key_conflict',
    'false_positive_ref',
    'ocr_artifact',
    'subject_review',
    'image_missing',
    'duplicate_candidate',
  ]);
  const Q_OCC_ALLOWED = new Set(['exam', 'year', 'paper', 'q_no', 'kind', 'source_ref']);

  let verified = 0;
  let draft = 0;
  let aiAssisted = 0;

  shard.questions.forEach((q, idx) => {
    const qCtx = `${context} -> questions[${idx}]`;
    if (!isPlainObject(q)) {
      errors.push(`${qCtx}: must be an object`);
      return;
    }
    for (const k of requiredQ) {
      if (!(k in q)) errors.push(`${qCtx}: missing required field "${k}"`);
    }
    for (const k of Object.keys(q)) {
      if (!allowedQ.has(k)) errors.push(`${qCtx}: unexpected field "${k}"`);
    }

    if (!QUESTION_ID_RE.test(String(q.id || ''))) {
      errors.push(`${qCtx}: id "${q.id}" fails canonical question ID pattern`);
    } else if (seenQuestionIds.has(q.id)) {
      errors.push(`${qCtx}: duplicate question id "${q.id}" (also in ${seenQuestionIds.get(q.id)})`);
    } else {
      seenQuestionIds.set(q.id, context);
    }

    if (!Array.isArray(q.exam_tracks) || q.exam_tracks.length === 0 || !q.exam_tracks.every((t) => Q_TRACK_ENUM.has(t))) {
      errors.push(`${qCtx}: exam_tracks must contain valid values (AIAPGET, UPSC, STATE_PSC, UGC_NET, BHU_RET)`);
    }
    const isNonSamhita = q.grantha === null || q.grantha === 'modern';
    if (!isNonSamhita && !VALID_GRANTHAS.has(q.grantha)) {
      errors.push(`${qCtx}: invalid grantha "${q.grantha}" (expected classical treatise, "modern", or null)`);
    }
    if (q.sthana !== null && !STHANA_ID_RE.test(String(q.sthana || ''))) {
      errors.push(`${qCtx}: invalid sthana "${q.sthana}"`);
    } else if (!isNonSamhita && q.sthana === null) {
      errors.push(`${qCtx}: sthana is required for classical grantha "${q.grantha}"`);
    }
    if (q.adhyaya !== null && (!Number.isInteger(q.adhyaya) || q.adhyaya < 1)) {
      errors.push(`${qCtx}: adhyaya must be null or a positive integer`);
    } else if (!isNonSamhita && q.adhyaya === null) {
      errors.push(`${qCtx}: adhyaya is required for classical grantha "${q.grantha}"`);
    }
    if (!isNonEmptyString(q.subject)) errors.push(`${qCtx}: subject must be non-empty`);
    if (!Q_TYPE_ENUM.has(q.question_type)) errors.push(`${qCtx}: invalid question_type "${q.question_type}"`);
    if ('year' in q && q.year !== null && (!Number.isInteger(q.year) || q.year < 1980 || q.year > 2100)) {
      errors.push(`${qCtx}: year must be null or integer 1980..2100`);
    }
    if ('state_psc_tag' in q && q.state_psc_tag !== null && !isNonEmptyString(q.state_psc_tag)) {
      errors.push(`${qCtx}: state_psc_tag must be null or non-empty string`);
    }
    if (!isNonEmptyString(q.prompt)) errors.push(`${qCtx}: prompt must be non-empty`);
    if (!Array.isArray(q.options) || ![4, 5].includes(q.options.length) || !q.options.every(isNonEmptyString)) {
      errors.push(`${qCtx}: options must be an array of 4 or 5 non-empty strings`);
    }
    if (!Number.isInteger(q.correct_index) || q.correct_index < 0 ||
        (Array.isArray(q.options) && q.correct_index >= q.options.length)) {
      errors.push(`${qCtx}: correct_index must be integer within options bounds`);
    }
    if (!isNonEmptyString(q.explanation)) errors.push(`${qCtx}: explanation must be non-empty`);
    if ('tika_note' in q && q.tika_note !== null && typeof q.tika_note !== 'string') {
      errors.push(`${qCtx}: tika_note must be string or null`);
    }

    // Governance fields (backward-compatible: optional on legacy v1/v2 shards)
    if ('revision' in q && (!Number.isInteger(q.revision) || q.revision < 1)) {
      errors.push(`${qCtx}: revision must be an integer >= 1`);
    }
    if ('origin' in q && !Q_ORIGIN_ENUM.has(q.origin)) {
      errors.push(`${qCtx}: invalid origin "${q.origin}" (expected human | ai_assisted)`);
    }
    if ('status' in q && !Q_GOV_STATUS_ENUM.has(q.status)) {
      errors.push(`${qCtx}: invalid status "${q.status}" (expected draft | reviewed | verified | disputed | retired)`);
    }
    if ('reviewer' in q && q.reviewer !== null && !isNonEmptyString(q.reviewer)) {
      errors.push(`${qCtx}: reviewer must be null or non-empty string`);
    }
    if ('reviewed_at' in q && q.reviewed_at !== null && !isNonEmptyString(q.reviewed_at)) {
      errors.push(`${qCtx}: reviewed_at must be null or non-empty ISO date string`);
    }
    if ('source_ref' in q && q.source_ref !== null && !isNonEmptyString(q.source_ref)) {
      errors.push(`${qCtx}: source_ref must be null or non-empty string`);
    }
    if ('language' in q && !Q_LANG_ENUM.has(q.language)) {
      errors.push(`${qCtx}: invalid language "${q.language}" (expected en | hi)`);
    }
    if ('pyq_kind' in q && q.pyq_kind !== null && !Q_PYQ_KIND_ENUM.has(q.pyq_kind)) {
      errors.push(`${qCtx}: invalid pyq_kind "${q.pyq_kind}" (expected official | recalled | null)`);
    }
    if ('chapter_ref' in q && q.chapter_ref !== null && !CHAPTER_REF_RE.test(String(q.chapter_ref || ''))) {
      errors.push(`${qCtx}: invalid chapter_ref "${q.chapter_ref}" (expected canonical <CODE>.<STHANA>.<NUM> or null)`);
    }
    if ('topic' in q && q.topic !== null && !isNonEmptyString(q.topic)) {
      errors.push(`${qCtx}: topic must be null or non-empty string`);
    }
    if ('difficulty' in q && q.difficulty !== null && !Q_DIFFICULTY_ENUM.has(q.difficulty)) {
      errors.push(`${qCtx}: invalid difficulty "${q.difficulty}" (expected easy | medium | hard | null)`);
    }
    if ('audit_flags' in q) {
      if (!Array.isArray(q.audit_flags)) {
        errors.push(`${qCtx}: audit_flags must be an array`);
      } else {
        const seenFlags = new Set();
        for (const flag of q.audit_flags) {
          if (!Q_AUDIT_FLAG_ENUM.has(flag)) {
            errors.push(`${qCtx}: invalid audit_flags entry "${flag}"`);
          } else if (seenFlags.has(flag)) {
            errors.push(`${qCtx}: duplicate audit_flags entry "${flag}"`);
          }
          seenFlags.add(flag);
        }
      }
    }
    if ('pyq_occurrences' in q) {
      if (!Array.isArray(q.pyq_occurrences)) {
        errors.push(`${qCtx}: pyq_occurrences must be an array`);
      } else {
        q.pyq_occurrences.forEach((occ, oi) => {
          const oCtx = `${qCtx}.pyq_occurrences[${oi}]`;
          if (!isPlainObject(occ)) {
            errors.push(`${oCtx}: must be an object`);
            return;
          }
          for (const ok of Object.keys(occ)) {
            if (!Q_OCC_ALLOWED.has(ok)) errors.push(`${oCtx}: unexpected field "${ok}"`);
          }
          if (!Q_TRACK_ENUM.has(occ.exam)) {
            errors.push(`${oCtx}: invalid exam "${occ.exam}" (expected AIAPGET | UPSC | STATE_PSC | UGC_NET, BHU_RET)`);
          }
          if (!Number.isInteger(occ.year) || occ.year < 1980 || occ.year > 2100) {
            errors.push(`${oCtx}: year must be integer 1980..2100`);
          }
          if (!Q_PYQ_KIND_ENUM.has(occ.kind)) {
            errors.push(`${oCtx}: invalid kind "${occ.kind}" (expected official | recalled)`);
          }
          if ('source_ref' in occ && occ.source_ref !== null && !isNonEmptyString(occ.source_ref)) {
            errors.push(`${oCtx}: source_ref must be null or non-empty string`);
          }
        });
      }
    }
    if (q.status === 'verified' && (!isNonEmptyString(q.reviewer) || !isNonEmptyString(q.reviewed_at))) {
      errors.push(`${qCtx}: status "verified" requires non-empty reviewer and reviewed_at`);
    }

    if (!Array.isArray(q.shloka_refs)) {
      errors.push(`${qCtx}: shloka_refs must be an array`);
    } else {
      for (const ref of q.shloka_refs) {
        if (!SHLOKA_ID_RE.test(String(ref))) {
          errors.push(`${qCtx}: invalid shloka_ref "${ref}"`);
          continue;
        }
        // Cross-check ref existence whenever the target chapter is loaded in the corpus
        const [gCode, sCode, chNum] = ref.split('.');
        const chapterKey = `${gCode}.${sCode}.${chNum}`;
        if (loadedChapterKeys && loadedChapterKeys.has(chapterKey) && knownShlokaIds && !knownShlokaIds.has(ref)) {
          errors.push(`${qCtx} [wrong_verse_link]: shloka_ref "${ref}" not found inside loaded chapter ${chapterKey}`);
        }
      }
      const refSet = new Set(q.shloka_refs);
      const qText = `${q.prompt || ''} ${q.explanation || ''}`;
      for (const guard of SHIFTED_VERSE_GUARDS) {
        if (refSet.has(guard.wrongRef) && !refSet.has(guard.expectedRef) && guard.pattern.test(qText)) {
          errors.push(`${qCtx} [wrong_verse_link]: ${q.id} links "${guard.wrongRef}" (${guard.reason})`);
        }
      }
      const citedRefs = extractCitedVerseRefs(qText);
      for (const cited of citedRefs) {
        if (!refSet.has(cited)) {
          errors.push(`${qCtx} [incomplete_verse_link]: ${q.id} cites "${cited}" in prompt/explanation without including it in shloka_refs`);
        }
      }
    }


    // shloka_links: provenance-carrying twin of shloka_refs (see docs/pyq-verse-linking.md).
    // Optional for legacy shards, but when present it must mirror shloka_refs exactly.
    if ('shloka_links' in q) {
      const LINK_METHODS = new Set(['manual_existing', 'curated_override', 'explicit_ref',
        'quoted_text', 'curated_rule', 'unique_cooccurrence', 'lexical_distinctive']);
      const LINK_CONFIDENCE = new Set(['high', 'medium']);
      const LINK_FIELDS = new Set(['ref', 'confidence', 'method', 'basis']);
      if (!Array.isArray(q.shloka_links)) {
        errors.push(`${qCtx}: shloka_links must be an array`);
      } else {
        const linkRefs = [];
        q.shloka_links.forEach((lk, li) => {
          const lCtx = `${qCtx}.shloka_links[${li}]`;
          if (!isPlainObject(lk)) { errors.push(`${lCtx}: must be an object`); return; }
          for (const k of Object.keys(lk)) {
            if (!LINK_FIELDS.has(k)) errors.push(`${lCtx}: unexpected field "${k}"`);
          }
          if (!SHLOKA_ID_RE.test(String(lk.ref || ''))) {
            errors.push(`${lCtx}: invalid ref "${lk.ref}"`);
          } else {
            linkRefs.push(lk.ref);
            const [gCode, sCode, chNum] = lk.ref.split('.');
            const chapterKey = `${gCode}.${sCode}.${chNum}`;
            if (loadedChapterKeys && loadedChapterKeys.has(chapterKey) && knownShlokaIds && !knownShlokaIds.has(lk.ref)) {
              errors.push(`${lCtx} [wrong_verse_link]: link ref "${lk.ref}" not found inside loaded chapter ${chapterKey}`);
            }
          }
          if (!LINK_CONFIDENCE.has(lk.confidence)) {
            errors.push(`${lCtx}: invalid confidence "${lk.confidence}" (expected high | medium)`);
          }
          if (!LINK_METHODS.has(lk.method)) {
            errors.push(`${lCtx}: invalid method "${lk.method}"`);
          }
          if (!isNonEmptyString(lk.basis)) errors.push(`${lCtx}: basis must be non-empty`);
        });
        if (new Set(linkRefs).size !== linkRefs.length) {
          errors.push(`${qCtx}: shloka_links contains duplicate refs`);
        }
        const refSet2 = new Set(Array.isArray(q.shloka_refs) ? q.shloka_refs : []);
        if (linkRefs.length !== refSet2.size || linkRefs.some((r) => !refSet2.has(r))) {
          errors.push(`${qCtx} [link_ref_mismatch]: shloka_links refs must exactly equal shloka_refs`);
        }
      }
    }

    const effectiveStatus = q.status || (q.verification_status === 'ai_assisted' ? 'draft' : q.verification_status);
    const effectiveOrigin = q.origin || (q.verification_status === 'ai_assisted' ? 'ai_assisted' : 'human');

    if (!Q_VERIFICATION_ENUM.has(q.verification_status)) {
      errors.push(`${qCtx}: invalid verification_status "${q.verification_status}"`);
    }
    if (effectiveOrigin === 'ai_assisted') aiAssisted += 1;
    if (effectiveStatus === 'verified') verified += 1;
    else draft += 1;
  });

  return { count: shard.questions.length, verified, draft, aiAssisted };
}


export function validateHeatMap(heat, context, errors, expectedTotal = null) {
  if (!isPlainObject(heat)) { errors.push(`${context}: must be an object`); return; }
  for (const k of ['schema_version', 'generated_by', 'notes', 'total_questions',
                   'linked_questions', 'linked_by_exam', 'total_by_exam',
                   'links_by_method', 'chapters']) {
    if (!(k in heat)) errors.push(`${context}: missing required field "${k}"`);
  }
  if (!Number.isInteger(heat.total_questions) || heat.total_questions < 0) {
    errors.push(`${context}: total_questions must be a non-negative integer`);
  }
  if (!Number.isInteger(heat.linked_questions) || heat.linked_questions < 0 ||
      heat.linked_questions > heat.total_questions) {
    errors.push(`${context}: linked_questions must be an integer between 0 and total_questions`);
  }
  if (expectedTotal !== null && heat.total_questions !== expectedTotal) {
    errors.push(`${context}: total_questions (${heat.total_questions}) != qbank question count (${expectedTotal}); rerun scripts/link-pyq-verses.py`);
  }
  const sumVals = (o) => (isPlainObject(o) ? Object.values(o).reduce((a, b) => a + (Number.isInteger(b) ? b : NaN), 0) : NaN);
  if (sumVals(heat.linked_by_exam) !== heat.linked_questions) {
    errors.push(`${context}: linked_by_exam must sum to linked_questions`);
  }
  if (sumVals(heat.total_by_exam) !== heat.total_questions) {
    errors.push(`${context}: total_by_exam must sum to total_questions`);
  }
  if (!Array.isArray(heat.chapters)) { errors.push(`${context}: chapters must be an array`); return; }
  let prev = Infinity;
  heat.chapters.forEach((h, i) => {
    const hCtx = `${context}.chapters[${i}]`;
    if (!isPlainObject(h)) { errors.push(`${hCtx}: must be an object`); return; }
    if (!VALID_GRANTHAS.has(h.grantha)) errors.push(`${hCtx}: invalid grantha "${h.grantha}"`);
    if (!STHANA_ID_RE.test(String(h.sthana || ''))) errors.push(`${hCtx}: invalid sthana "${h.sthana}"`);
    if (!Number.isInteger(h.adhyaya) || h.adhyaya < 1) errors.push(`${hCtx}: adhyaya must be a positive integer`);
    if (!/^[A-Z]{2}\.[A-Z]{2,3}\.\d+$/.test(String(h.chapter_ref || ''))) {
      errors.push(`${hCtx}: invalid chapter_ref "${h.chapter_ref}"`);
    }
    if (!Number.isInteger(h.linked_questions) || h.linked_questions < 1) {
      errors.push(`${hCtx}: linked_questions must be a positive integer`);
    } else {
      if (h.linked_questions > prev) errors.push(`${hCtx}: chapters must be sorted by linked_questions descending`);
      prev = h.linked_questions;
      if (sumVals(h.by_exam) !== h.linked_questions) errors.push(`${hCtx}: by_exam must sum to linked_questions`);
      if (sumVals(h.by_year) !== h.linked_questions) errors.push(`${hCtx}: by_year must sum to linked_questions`);
    }
  });
}

export function validateCorpus({
  rootDir = ROOT,
  strictVerified = false,
  strictPaths = [],
  strictSourceAllowlist = true,
  enforceZeroVerified = !strictVerified,
} = {}) {
  const errors = [];
  const warnings = [];
  const dataDir = path.join(rootDir, 'data');
  const manifestPath = path.join(dataDir, 'manifest.json');
  const normalizeStrictPath = (p) =>
    String(p || '')
      .trim()
      .replace(/^\.\//, '')
      .replace(/^data\//, '')
      .replace(/\\/g, '/');
  const strictPathSet = new Set((strictPaths || []).map(normalizeStrictPath).filter(Boolean));
  const useScopedStrict = strictVerified && strictPathSet.size > 0;
  const matchedStrictPaths = new Set();

  if (!fs.existsSync(manifestPath)) {
    return { ok: false, errors: ['Missing data/manifest.json'], warnings, stats: {} };
  }

  let manifest;
  try {
    manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  } catch (err) {
    return { ok: false, errors: [`Invalid JSON in data/manifest.json: ${err.message}`], warnings, stats: {} };
  }

  for (const key of ['schema_version', 'corpus_version', 'generated_at', 'license', 'granthas']) {
    if (!(key in manifest)) errors.push(`manifest.json: missing required field "${key}"`);
  }
  if (!SEMVER_RE.test(String(manifest.schema_version || ''))) errors.push('manifest.json: invalid schema_version');
  if (!SEMVER_RE.test(String(manifest.corpus_version || ''))) errors.push('manifest.json: invalid corpus_version');
  if (!ISO_DATE_RE.test(String(manifest.generated_at || ''))) warnings.push('manifest.json: generated_at should be ISO-8601 UTC');
  if (fs.existsSync(path.join(rootDir, 'docs', 'LICENSING.md'))) {
    const mLic = String(manifest.license || '');
    if (!mLic.includes('docs/LICENSING.md') || (/CC-BY-SA-4\.0/i.test(mLic) && !/split licensing/i.test(mLic))) {
      errors.push('manifest.json [licence_mismatch]: license field must align with split licensing in docs/LICENSING.md (avoid unqualified blanket CC-BY-SA-4.0)');
    }
  }
  if (!Array.isArray(manifest.granthas) || manifest.granthas.length === 0) {
    return { ok: false, errors: [...errors, 'manifest.json: granthas must be a non-empty array'], warnings, stats: {} };
  }

  if ('tiers' in manifest) {
    const VALID_TIER_IDS = new Set(['brihat_trayi', 'laghu_trayi', 'other_samhita']);
    const VALID_TIER_STATUS = new Set(['active', 'planned']);
    const VALID_WORK_STATUS = new Set(['active', 'optional', 'planned']);
    if (!Array.isArray(manifest.tiers) || manifest.tiers.length === 0) {
      errors.push('manifest.json: tiers must be a non-empty array when present');
    } else {
      const seenTiers = new Set();
      for (const tier of manifest.tiers) {
        if (!VALID_TIER_IDS.has(tier?.id)) {
          errors.push(`manifest.json: invalid tier id "${tier?.id}"`);
        } else if (seenTiers.has(tier.id)) {
          errors.push(`manifest.json: duplicate tier id "${tier.id}"`);
        } else {
          seenTiers.add(tier.id);
        }
        if (!isNonEmptyString(tier?.label)) errors.push(`manifest.json: tier "${tier?.id}" missing label`);
        if (!VALID_TIER_STATUS.has(tier?.status)) {
          errors.push(`manifest.json: tier "${tier?.id}" invalid status "${tier?.status}"`);
        }
        if (!Array.isArray(tier?.works) || tier.works.length === 0) {
          errors.push(`manifest.json: tier "${tier?.id}" works must be a non-empty array`);
        } else {
          for (const w of tier.works) {
            if (!isNonEmptyString(w?.id) || !isNonEmptyString(w?.title_en)) {
              errors.push(`manifest.json: tier "${tier?.id}" contains work missing id/title_en`);
            }
            if (!VALID_WORK_STATUS.has(w?.status)) {
              errors.push(`manifest.json: tier "${tier?.id}" work "${w?.id}" invalid status "${w?.status}"`);
            }
          }
        }
      }
    }
  }

  const manifestPaths = new Set();
  const seenGlobalIds = new Map();
  const loadedChapterKeys = new Set();
  let chapterCount = 0;
  let verseCount = 0;
  let draftCount = 0;
  let verifiedCount = 0;
  let legacySourceChapters = 0;

  for (const grantha of manifest.granthas) {
    const gCtx = `manifest.granthas["${grantha.id}"]`;
    if (!VALID_GRANTHAS.has(grantha.id)) {
      errors.push(`${gCtx}: unsupported grantha id`);
      continue;
    }
    if (VALID_GRANTHAS.get(grantha.id) !== grantha.code) {
      errors.push(`${gCtx}: code "${grantha.code}" does not match expected "${VALID_GRANTHAS.get(grantha.id)}"`);
    }
    if (!Array.isArray(grantha.sthanas) || grantha.sthanas.length === 0) {
      errors.push(`${gCtx}: sthanas must be a non-empty array`);
      continue;
    }

    const sumChapters = grantha.sthanas.reduce((acc, st) => acc + (st.chapter_count || 0), 0);
    if (sumChapters !== grantha.total_chapters) {
      errors.push(`${gCtx}: total_chapters (${grantha.total_chapters}) != sum of sthana chapter_counts (${sumChapters})`);
    }

    const orders = new Set();
    for (const sthana of grantha.sthanas) {
      const stCtx = `${gCtx}.sthanas["${sthana.id}"]`;
      if (orders.has(sthana.order)) errors.push(`${stCtx}: duplicate sthana order ${sthana.order}`);
      orders.add(sthana.order);

      if (sthana.available_chapters !== sthana.chapters.length) {
        errors.push(`${stCtx}: available_chapters (${sthana.available_chapters}) != chapters.length (${sthana.chapters.length})`);
      }

      for (const chMeta of sthana.chapters) {
        const absPath = path.join(dataDir, chMeta.path);
        manifestPaths.add(path.normalize(absPath));
        if (!fs.existsSync(absPath)) {
          errors.push(`${stCtx}: referenced file missing: data/${chMeta.path}`);
          continue;
        }
        if (!SHA256_RE.test(String(chMeta.sha256 || ''))) {
          errors.push(`${stCtx}: invalid sha256 for ${chMeta.path}`);
        } else {
          const buf = fs.readFileSync(absPath);
          const actual = crypto.createHash('sha256').update(buf).digest('hex');
          if (actual !== chMeta.sha256) {
            errors.push(`${stCtx}: sha256 mismatch for data/${chMeta.path} (run npm run manifest:update)`);
          }
          if (typeof chMeta.bytes === 'number' && chMeta.bytes !== buf.length) {
            errors.push(`${stCtx}: bytes mismatch for data/${chMeta.path}`);
          }
        }

        let chJson;
        try {
          chJson = JSON.parse(fs.readFileSync(absPath, 'utf8'));
        } catch (err) {
          errors.push(`data/${chMeta.path}: invalid JSON (${err.message})`);
          continue;
        }

        const chVal = validateChapterObject(chJson, `data/${chMeta.path}`, errors, seenGlobalIds, warnings, {
          allowLegacyDraft: true,
          strictSourceAllowlist,
          enforceZeroVerified,
          relPath: chMeta.path,
        });
        if (chVal?.legacySourceUsed) legacySourceChapters += 1;
        loadedChapterKeys.add(`${chJson.grantha_code}.${chJson.sthana_code}.${chJson.adhyaya}`);

        if (chJson.grantha !== grantha.id || chJson.sthana !== sthana.id || chJson.adhyaya !== chMeta.adhyaya) {
          errors.push(`data/${chMeta.path}: metadata disagrees with manifest entry`);
        }
        if (chJson.shlokas?.length !== chMeta.verse_count) {
          errors.push(`data/${chMeta.path}: verse_count (${chMeta.verse_count}) != actual (${chJson.shlokas?.length})`);
        }

        chapterCount += 1;
        const chNormPath = normalizeStrictPath(chMeta.path);
        const isStrictCh = useScopedStrict && strictPathSet.has(chNormPath);
        if (isStrictCh) matchedStrictPaths.add(chNormPath);
        for (const s of chJson.shlokas || []) {
          verseCount += 1;
          if (s.verification_status === 'verified') verifiedCount += 1;
          else {
            draftCount += 1;
            if (isStrictCh) {
              errors.push(`--strict-verified (${chMeta.path}): shloka ${s.id} is "${s.verification_status}" (expected "verified")`);
            }
          }
        }
      }
    }
  }

  // Check for orphan chapter files on disk not listed in manifest.json
  const samhitaRoot = path.join(dataDir, 'samhita');
  if (fs.existsSync(samhitaRoot)) {
    const walk = (dir) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (CHAPTER_FILE_RE.test(entry.name)) {
          if (!manifestPaths.has(path.normalize(full))) {
            errors.push(`Unindexed chapter file: ${path.relative(rootDir, full)} (run npm run manifest:update)`);
          }
        }
      }
    };
    walk(samhitaRoot);
  }

  // ---- Commentary (tika) Layer Validation ----
  // Separate layer under data/commentary/: never counted in mula totals.
  let commentaryFileCount = 0;
  let commentaryRecordCount = 0;
  let commentaryMappedCount = 0;
  let commentaryUnmappedCount = 0;
  {
    const listed = new Set();
    const seenComIds = new Set();
    for (const meta of manifest.commentaries || []) {
      const absPath = path.join(dataDir, meta.path);
      listed.add(path.normalize(absPath));
      if (!fs.existsSync(absPath)) {
        errors.push(`manifest.commentaries: missing file data/${meta.path}`);
        continue;
      }
      const buf = fs.readFileSync(absPath);
      if (crypto.createHash('sha256').update(buf).digest('hex') !== meta.sha256) {
        errors.push(`manifest.commentaries: sha256 mismatch for data/${meta.path} (run npm run manifest:update)`);
      }
      if (typeof meta.bytes === 'number' && meta.bytes !== buf.length) {
        errors.push(`manifest.commentaries: bytes mismatch for data/${meta.path}`);
      }
      let doc;
      try { doc = JSON.parse(buf.toString('utf8')); } catch (err) {
        errors.push(`data/${meta.path}: invalid JSON (${err.message})`);
        continue;
      }
      const ctx = `data/${meta.path}`;
      if (doc.layer !== 'commentary') errors.push(`${ctx}: layer must be "commentary"`);
      if (!VALID_GRANTHAS.has(doc.grantha)) errors.push(`${ctx}: invalid grantha "${doc.grantha}"`);
      if (!isNonEmptyString(doc.commentator) || !isNonEmptyString(doc.work)) {
        errors.push(`${ctx}: commentator/work must be non-empty`);
      }
      if (!LICENCE_TAG_RE.test(String(doc.licence || ''))) {
        errors.push(`${ctx} [missing_licence_tag]: licence lacks CC0/CC BY/public-domain tag`);
      }
      if (strictSourceAllowlist && !APPROVED_SOURCE_RULES.some((r) => r.test(String(doc.source_edition || '')))) {
        errors.push(`${ctx} [unapproved_source]: source_edition matches no approved source rule`);
      }
      const records = Array.isArray(doc.records) ? doc.records : [];
      if (records.length !== meta.record_count) {
        errors.push(`${ctx}: record_count (${meta.record_count}) != actual (${records.length})`);
      }
      for (const r of records) {
        const rCtx = `${ctx} -> ${r?.id || '(no id)'}`;
        if (!/^COM\.[A-Z]{3}\.[A-Z]{2,3}\.[A-Z]{2,3}\.\d+\.\d+$/.test(String(r?.id || ''))) {
          errors.push(`${rCtx}: id fails commentary ID pattern`);
        } else if (seenComIds.has(r.id)) {
          errors.push(`${rCtx}: duplicate commentary id`);
        } else seenComIds.add(r.id);
        if (!Array.isArray(r.verse_refs)) {
          errors.push(`${rCtx}: verse_refs must be an array`);
          continue;
        }
        for (const ref of r.verse_refs) {
          if (!SHLOKA_ID_RE.test(String(ref))) errors.push(`${rCtx}: invalid verse_ref "${ref}"`);
          else if (!seenGlobalIds.has(ref)) errors.push(`${rCtx} [wrong_verse_link]: verse_ref "${ref}" not in corpus`);
        }
        const expected = r.verse_refs.length === 1 ? 'exact' : r.verse_refs.length > 1 ? 'range' : 'unmapped';
        if (r.alignment_confidence !== expected) {
          errors.push(`${rCtx}: alignment_confidence "${r.alignment_confidence}" != "${expected}" for ${r.verse_refs.length} ref(s)`);
        }
        if (!isNonEmptyString(r.text_iast) || !isNonEmptyString(r.text_devanagari)) {
          errors.push(`${rCtx}: text_iast/text_devanagari must be non-empty`);
        }
        if ((r.text_iast || '').includes('�') || (r.text_devanagari || '').includes('�')) {
          errors.push(`${rCtx} [replacement_char]: U+FFFD in commentary text`);
        }
        if (enforceZeroVerified && r.verification_status === 'verified') {
          errors.push(`${rCtx} [unapproved_verified_status]: commentary must remain "draft" (0 verified gate)`);
        } else if (!VERIFICATION_ENUM.has(r.verification_status)) {
          errors.push(`${rCtx}: invalid verification_status "${r.verification_status}"`);
        }
        commentaryRecordCount += 1;
        if (r.verse_refs.length > 0) commentaryMappedCount += 1;
        else commentaryUnmappedCount += 1;
      }
      commentaryFileCount += 1;
    }
    const comRoot = path.join(dataDir, 'commentary');
    if (fs.existsSync(comRoot)) {
      const walk = (dir) => {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
          const full = path.join(dir, entry.name);
          if (entry.isDirectory()) walk(full);
          else if (CHAPTER_FILE_RE.test(entry.name) && !listed.has(path.normalize(full))) {
            errors.push(`Unindexed commentary file: ${path.relative(rootDir, full)} (run npm run manifest:update)`);
          }
        }
      };
      walk(comRoot);
    }
  }

  // ---- Q-Bank Manifest & Shards Validation ----
  let qShardCount = 0;
  let questionCount = 0;
  let qVerifiedCount = 0;
  let qDraftCount = 0;
  let qAiAssistedCount = 0;

  const qbankDir = path.join(dataDir, 'qbank');
  const qManifestPath = path.join(qbankDir, 'manifest.json');
  if (fs.existsSync(qManifestPath)) {
    let qManifest;
    try {
      qManifest = JSON.parse(fs.readFileSync(qManifestPath, 'utf8'));
    } catch (err) {
      errors.push(`Invalid JSON in data/qbank/manifest.json: ${err.message}`);
      qManifest = null;
    }

    if (qManifest) {
      for (const k of ['schema_version', 'qbank_version', 'generated_at', 'notes', 'shards']) {
        if (!(k in qManifest)) errors.push(`qbank/manifest.json: missing required field "${k}"`);
      }
      const listedQPaths = new Set();
      const seenQuestionIds = new Map();

      for (const shardMeta of qManifest.shards || []) {
        const absPath = path.join(dataDir, shardMeta.path);
        listedQPaths.add(path.normalize(absPath));
        if (!fs.existsSync(absPath)) {
          errors.push(`qbank/manifest.json: missing shard data/${shardMeta.path}`);
          continue;
        }
        const buf = fs.readFileSync(absPath);
        const actual = crypto.createHash('sha256').update(buf).digest('hex');
        if (actual !== shardMeta.sha256) {
          errors.push(`qbank/manifest.json: sha256 mismatch for data/${shardMeta.path} (run npm run manifest:update)`);
        }
        if (typeof shardMeta.bytes === 'number' && shardMeta.bytes !== buf.length) {
          errors.push(`qbank/manifest.json: bytes mismatch for data/${shardMeta.path}`);
        }

        let shardJson;
        try {
          shardJson = JSON.parse(buf.toString('utf8'));
        } catch (err) {
          errors.push(`data/${shardMeta.path}: invalid JSON (${err.message})`);
          continue;
        }

        const qStats = validateQBankShard(
          shardJson,
          `data/${shardMeta.path}`,
          errors,
          seenQuestionIds,
          seenGlobalIds,
          loadedChapterKeys
        );
        if (strictSourceAllowlist) {
          for (const b of BLOCKED_SOURCE_PATTERNS) {
            if (b.re.test(String(shardJson.source_note || ''))) {
              errors.push(`data/${shardMeta.path} [unapproved_source]: source_note references blocked source (${b.label})`);
            }
          }
          for (const q of shardJson.questions || []) {
            for (const b of BLOCKED_SOURCE_PATTERNS) {
              if (q?.source_ref && b.re.test(String(q.source_ref))) {
                errors.push(`data/${shardMeta.path} [unapproved_source]: ${q.id} source_ref references blocked source (${b.label})`);
              }
            }
          }
        }
        if (enforceZeroVerified && shardJson.verification_status === 'verified') {
          errors.push(`data/${shardMeta.path} [unapproved_verified_status]: shard verification_status must remain "draft" (0 verified gate)`);
        }
        if (shardJson.questions?.length !== shardMeta.question_count) {
          errors.push(`data/${shardMeta.path}: question_count (${shardMeta.question_count}) != actual (${shardJson.questions?.length})`);
        }
        const shardNormPath = normalizeStrictPath(shardMeta.path);
        if (useScopedStrict && strictPathSet.has(shardNormPath)) {
          matchedStrictPaths.add(shardNormPath);
          if (qStats.draft > 0 || qStats.aiAssisted > 0) {
            errors.push(
              `--strict-verified (${shardMeta.path}): ${qStats.draft} non-verified and ${qStats.aiAssisted} ai_assisted question(s) remain`
            );
          }
        }
        qShardCount += 1;
        questionCount += qStats.count;
        qVerifiedCount += qStats.verified;
        qDraftCount += qStats.draft;
        qAiAssistedCount += qStats.aiAssisted;
      }

      // Check for unindexed Q-Bank files on disk
      for (const entry of fs.readdirSync(qbankDir, { withFileTypes: true })) {
        if (!entry.isDirectory()) continue;
        const examDir = path.join(qbankDir, entry.name);
        for (const file of fs.readdirSync(examDir)) {
          if (file.endsWith('.json')) {
            const full = path.join(examDir, file);
            if (!listedQPaths.has(path.normalize(full))) {
              errors.push(`Unindexed Q-Bank shard: ${path.relative(rootDir, full)} (run npm run manifest:update)`);
            }
          }
        }
      }
    }
  }

  const heatMapPath = path.join(qbankDir, 'heat-map.json');
  if (fs.existsSync(heatMapPath)) {
    try {
      validateHeatMap(JSON.parse(fs.readFileSync(heatMapPath, 'utf8')),
        'data/qbank/heat-map.json', errors, questionCount || null);
    } catch (err) {
      errors.push(`Invalid JSON in data/qbank/heat-map.json: ${err.message}`);
    }
  }

  if (legacySourceChapters > 0) {
    warnings.push(`${legacySourceChapters} legacy Charaka draft chapter(s) (caraka.net / Charaka Samhita Online) remain grandfathered pending SARIT migration; new imports are strictly blocked.`);
  }
  if (enforceZeroVerified && qVerifiedCount > 0) {
    errors.push(`[unapproved_verified_status]: ${qVerifiedCount} Q-Bank item(s) are marked "verified" (0 verified gate)`);
  }

  if (useScopedStrict) {
    for (const p of strictPathSet) {
      if (!matchedStrictPaths.has(p)) {
        errors.push(`--strict-verified: promoted path "${p}" was not found in manifest.json or qbank/manifest.json`);
      }
    }
    if (draftCount > 0) warnings.push(`${draftCount} of ${verseCount} shloka(s) outside strict scope remain "draft".`);
    if (qDraftCount > 0 || qAiAssistedCount > 0) {
      warnings.push(`${questionCount} Q-Bank item(s): ${qVerifiedCount} verified, ${qDraftCount} draft, ${qAiAssistedCount} ai_assisted.`);
    }
  } else if (strictVerified) {
    if (draftCount > 0) errors.push(`--strict-verified failed: ${draftCount} shloka(s) remain in "draft" status`);
    if (qDraftCount + qAiAssistedCount > 0) {
      errors.push(`--strict-verified failed: ${qDraftCount} draft and ${qAiAssistedCount} ai_assisted question(s) remain`);
    }
  } else {
    if (draftCount > 0) warnings.push(`${draftCount} of ${verseCount} shloka(s) are marked "draft" pending manual edition verification.`);
    if (qDraftCount > 0 || qAiAssistedCount > 0) {
      warnings.push(`${questionCount} Q-Bank item(s): ${qVerifiedCount} verified, ${qDraftCount} draft, ${qAiAssistedCount} ai_assisted.`);
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    stats: {
      chapterCount,
      verseCount,
      verifiedCount,
      draftCount,
      legacySourceChapters,
      qShardCount,
      questionCount,
      qVerifiedCount,
      qDraftCount,
      qAiAssistedCount,
      commentaryFileCount,
      commentaryRecordCount,
      commentaryMappedCount,
      commentaryUnmappedCount,
    },
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const strictVerified = process.argv.includes('--strict-verified');
  const strictPathsArg = process.argv.find((a) => a.startsWith('--strict-paths='));
  const strictPaths = strictPathsArg
    ? strictPathsArg
        .slice('--strict-paths='.length)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    : [];
  const result = validateCorpus({ strictVerified, strictPaths });

  for (const w of result.warnings) console.warn(`WARN: ${w}`);
  for (const e of result.errors) console.error(`ERROR: ${e}`);

  if (result.ok) {
    const s = result.stats;
    console.log(
      `PASS: Corpus valid (${s.chapterCount} chapters, ${s.verseCount} shlokas: ${s.verifiedCount} verified, ${s.draftCount} draft) · Commentary valid (${s.commentaryFileCount} files, ${s.commentaryRecordCount} tika records: ${s.commentaryMappedCount} mapped, ${s.commentaryUnmappedCount} unmapped, 0 verified) · Q-Bank valid (${s.qShardCount} shards, ${s.questionCount} questions: ${s.qVerifiedCount} verified, ${s.qDraftCount} draft, ${s.qAiAssistedCount} ai_assisted).`
    );
    process.exit(0);
  } else {
    console.error(`FAIL: ${result.errors.length} validation error(s).`);
    process.exit(1);
  }
}
