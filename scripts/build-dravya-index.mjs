#!/usr/bin/env node
/**
 * Dravya Candidate Mention Scanner (Triphala Pilot: amalaki, haritaki, vibhitaki)
 *
 * Strictly read-only against data/samhita/, data/commentary/, data/qbank/,
 * data/dravya/shards/*, and scripts/pyq-verse-link-overrides.json.
 *
 * Scans corpus shlokas (Devanagari + IAST) and Q-Bank records (prompt + options +
 * explanation) against data/dravya/aliases.json using controlled sandhi/inflection
 * rules with explicit ambiguity flags. Emits per-grantha mention shards and a
 * qbank shard under data/dravya/mentions/ (NO monolithic mentions.json), validates
 * every emitted ref/pyq_id against live records, and records any mismatch in
 * data/dravya/mentions/mismatches.json without mutating shards.
 *
 * Usage:
 *   node scripts/build-dravya-index.mjs          # scan & write mention shards + manifest
 *   node scripts/build-dravya-index.mjs --check  # verify existing outputs without writing
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_ROOT = path.resolve(__dirname, '..');

const ZERO_WIDTH_RE = /[\u200b\u200c\u200d\u2009\ufeff]/g;
const DEVA_CHAR_RE = /[\u0900-\u097f]/;
const LATIN_WORD_RE = /[A-Za-z]/;

function sha256Hex(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function walkJsonFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkJsonFiles(full));
    else if (entry.isFile() && entry.name.endsWith('.json')) out.push(full);
  }
  return out.sort();
}

function normDeva(s) {
  return String(s || '').normalize('NFC').replace(ZERO_WIDTH_RE, '');
}

function normLatin(s) {
  return String(s || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/ṁ/g, 'm')
    .replace(/aa/g, 'a')
    .replace(/ee/g, 'i')
    .replace(/oo/g, 'u');
}

/**
 * Controlled morphological/sandhi stem specs derived strictly from the
 * canonical Triphala pilot entries in data/dravya/aliases.json.
 * NOTE: Short homographs like "amla" / "अम्ल" (sour taste) and un-aliased
 * regional names are intentionally excluded.
 */
const CONTROLLED_STEMS = {
  amalaki: {
    devaExact: ['आमलकी'],
    devaStem: /आमलक[\u0900-\u0903\u093e-\u094d]?/g,
    latinExact: ['āmalakī', 'amalaki'],
    latinStem: /amalak[a-z]*/g,
    hasOrthoVariant: false,
  },
  haritaki: {
    devaExact: ['हरीतकी'],
    devaStem: /हरीतक[\u0900-\u0903\u093e-\u094d]?/g,
    latinExact: ['harītakī', 'haritaki'],
    latinStem: /haritak[a-z]*/g,
    hasOrthoVariant: false,
  },
  vibhitaki: {
    devaExact: ['विभीतकी'],
    devaStem: /[वब]िभीतक[\u0900-\u0903\u093e-\u094d]?/g,
    latinExact: ['vibhītakī', 'vibhitaki'],
    latinStem: /[vb]ibhitak[a-z]*/g,
    hasOrthoVariant: true,
  },
};

function buildMatchersFromAliases(aliasesDoc) {
  const bySlug = new Map();
  for (const [alias, slug] of Object.entries(aliasesDoc.aliases || {})) {
    if (!bySlug.has(slug)) bySlug.set(slug, []);
    bySlug.get(slug).push(alias);
  }
  const slugs = [...bySlug.keys()].sort();
  return slugs.map((slug) => {
    const aliases = bySlug.get(slug);
    const spec = CONTROLLED_STEMS[slug];
    if (!spec) {
      return {
        slug,
        devaExact: aliases.filter((a) => DEVA_CHAR_RE.test(a)).map(normDeva),
        devaStem: null,
        latinExact: aliases.filter((a) => LATIN_WORD_RE.test(a)),
        latinStem: null,
        hasOrthoVariant: false,
      };
    }
    return {
      slug,
      devaExact: [...new Set([...spec.devaExact, ...aliases.filter((a) => DEVA_CHAR_RE.test(a)).map(normDeva)])],
      devaStem: spec.devaStem,
      latinExact: [...new Set([...spec.latinExact, ...aliases.filter((a) => LATIN_WORD_RE.test(a))])],
      latinStem: spec.latinStem,
      hasOrthoVariant: spec.hasOrthoVariant,
    };
  });
}

function isDevaLetter(ch) {
  return Boolean(ch && /[\u0904-\u0939\u093d-\u094d\u0950\u0958-\u0963\u0972-\u097f]/.test(ch));
}

function isLatinLetter(ch) {
  return Boolean(ch && /[a-z0-9]/.test(ch));
}

function matchText(rawText, matcher, fieldName) {
  if (!rawText) return null;
  const flags = new Set();

  // 1. Devanagari scan
  const deva = normDeva(rawText);
  if (DEVA_CHAR_RE.test(deva)) {
    for (const exact of matcher.devaExact) {
      let pos = deva.indexOf(exact);
      while (pos !== -1) {
        const before = deva[pos - 1];
        const after = deva[pos + exact.length];
        const standalone = !isDevaLetter(before) && !isDevaLetter(after);
        if (standalone) {
          return {
            match_field: fieldName,
            match_kind: 'exact_deva',
            matched_form: exact,
            ambiguity_flags: [],
          };
        }
        pos = deva.indexOf(exact, pos + 1);
      }
    }

    if (matcher.devaStem) {
      matcher.devaStem.lastIndex = 0;
      const m = matcher.devaStem.exec(deva);
      if (m) {
        const token = m[0];
        const before = deva[m.index - 1];
        const after = deva[m.index + token.length];
        if (isDevaLetter(before) || isDevaLetter(after)) flags.add('compound_substring');
        if (matcher.hasOrthoVariant && token.startsWith('ब')) flags.add('orthographic_v_b_variant');
        if (!matcher.devaExact.includes(token)) flags.add('gender_stem_variant');
        flags.add('inflection_only');
        return {
          match_field: fieldName,
          match_kind: 'inflection_or_sandhi_deva',
          matched_form: token,
          ambiguity_flags: [...flags].sort(),
        };
      }
    }
  }

  // 2. IAST / Latin scan
  const rawLower = String(rawText).normalize('NFC').replace(ZERO_WIDTH_RE, '').toLowerCase();
  const folded = normLatin(rawText);
  if (LATIN_WORD_RE.test(folded)) {
    for (const exact of matcher.latinExact) {
      const exactNorm = exact.normalize('NFC').toLowerCase();
      const esc = exactNorm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp(`(?<![\\p{L}])${esc}(?![\\p{L}])`, 'u');
      if (re.test(rawLower)) {
        const isAsciiFolded = exactNorm !== exact.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
          ? false
          : !rawLower.includes(matcher.latinExact[0].toLowerCase());
        return {
          match_field: fieldName,
          match_kind: 'exact_iast',
          matched_form: exact,
          ambiguity_flags: isAsciiFolded ? ['ascii_folded_variant'] : [],
        };
      }
    }

    if (matcher.latinStem) {
      matcher.latinStem.lastIndex = 0;
      const m = matcher.latinStem.exec(folded);
      if (m) {
        const token = m[0];
        const before = folded[m.index - 1];
        const after = folded[m.index + token.length];
        if (isLatinLetter(before) || isLatinLetter(after)) flags.add('compound_substring');
        if (matcher.hasOrthoVariant && token.startsWith('b')) flags.add('orthographic_v_b_variant');
        const baseFolded = normLatin(matcher.latinExact[matcher.latinExact.length - 1] || '');
        if (token !== baseFolded) flags.add('gender_stem_variant');
        if (!rawLower.includes('ā') && !rawLower.includes('ī')) flags.add('ascii_folded_variant');
        flags.add('inflection_only');
        return {
          match_field: fieldName,
          match_kind: 'inflection_or_sandhi_iast',
          matched_form: token,
          ambiguity_flags: [...flags].sort(),
        };
      }
    }
  }

  return null;
}

export function scanDravyaMentions({ rootDir = DEFAULT_ROOT, checkOnly = false } = {}) {
  const dravyaDir = path.join(rootDir, 'data/dravya');
  const mentionsDir = path.join(dravyaDir, 'mentions');
  const aliasesDoc = JSON.parse(fs.readFileSync(path.join(dravyaDir, 'aliases.json'), 'utf8'));
  const matchers = buildMatchersFromAliases(aliasesDoc);

  // Build authoritative live ID sets for validation
  const liveShlokaIds = new Set();
  const corpusByGrantha = new Map();
  for (const file of walkJsonFiles(path.join(rootDir, 'data/samhita'))) {
    const doc = JSON.parse(fs.readFileSync(file, 'utf8'));
    const g = doc.grantha;
    if (!corpusByGrantha.has(g)) corpusByGrantha.set(g, []);
    for (const s of doc.shlokas || []) {
      liveShlokaIds.add(s.id);
      const hits = [];
      for (const matcher of matchers) {
        const hit =
          matchText(s.sanskrit_devanagari, matcher, 'sanskrit_devanagari') ||
          matchText(s.transliteration, matcher, 'transliteration');
        if (hit) hits.push({ slug: matcher.slug, ...hit });
      }
      if (hits.length > 0) {
        const multi = hits.length > 1;
        for (const h of hits) {
          const flags = multi ? [...new Set([...h.ambiguity_flags, 'multi_entity_in_record'])].sort() : h.ambiguity_flags;
          corpusByGrantha.get(g).push({
            slug: h.slug,
            ref: s.id,
            grantha: g,
            sthana: doc.sthana,
            adhyaya: doc.adhyaya,
            match_field: h.match_field,
            match_kind: h.match_kind,
            matched_form: h.matched_form,
            ambiguity_flags: flags,
            ambiguous: flags.length > 0,
            review_status: 'pending',
            auto_linked: false,
          });
        }
      }
    }
  }

  const liveQBankIds = new Set();
  const qbankMentions = [];
  for (const file of walkJsonFiles(path.join(rootDir, 'data/qbank'))) {
    if (file.endsWith('manifest.json') || file.endsWith('heat-map.json')) continue;
    const relShard = path.relative(rootDir, file).replace(/\\/g, '/');
    const doc = JSON.parse(fs.readFileSync(file, 'utf8'));
    const exam = doc.exam || 'unknown';
    for (const q of doc.questions || []) {
      liveQBankIds.add(q.id);
      const optsText = Array.isArray(q.options) ? q.options.join(' | ') : '';
      const hits = [];
      for (const matcher of matchers) {
        const hit =
          matchText(q.prompt, matcher, 'prompt') ||
          matchText(optsText, matcher, 'options') ||
          matchText(q.explanation, matcher, 'explanation');
        if (hit) hits.push({ slug: matcher.slug, ...hit });
      }
      if (hits.length > 0) {
        const multi = hits.length > 1;
        for (const h of hits) {
          const flags = multi ? [...new Set([...h.ambiguity_flags, 'multi_entity_in_record'])].sort() : h.ambiguity_flags;
          qbankMentions.push({
            slug: h.slug,
            pyq_id: q.id,
            exam,
            year: q.year ?? null,
            shard_path: relShard,
            match_field: h.match_field,
            match_kind: h.match_kind,
            matched_form: h.matched_form,
            ambiguity_flags: flags,
            ambiguous: flags.length > 0,
            review_status: 'pending',
            auto_linked: false,
          });
        }
      }
    }
  }

  // Validate every emitted ref / pyq_id against live sets; route mismatches to report
  const mismatches = [];
  const validShardsToWrite = [];
  const bySlugGlobal = {};
  const zeroHitGranthas = [];

  for (const grantha of [...corpusByGrantha.keys()].sort()) {
    const rawList = corpusByGrantha.get(grantha);
    const valid = [];
    for (const row of rawList) {
      if (!liveShlokaIds.has(row.ref)) {
        mismatches.push({ kind: 'samhita', grantha, ref: row.ref, slug: row.slug, reason: 'missing_in_live_corpus' });
        continue;
      }
      valid.push(row);
    }
    valid.sort((a, b) => a.ref.localeCompare(b.ref) || a.slug.localeCompare(b.slug));
    if (valid.length === 0) {
      zeroHitGranthas.push(grantha);
      continue;
    }
    const bySlug = {};
    let ambiguousCount = 0;
    for (const r of valid) {
      bySlug[r.slug] = (bySlug[r.slug] || 0) + 1;
      bySlugGlobal[r.slug] = (bySlugGlobal[r.slug] || 0) + 1;
      if (r.ambiguous) ambiguousCount += 1;
    }
    const filename = `samhita-${grantha}.json`;
    const obj = {
      schema_version: '1.0.0',
      generated_by: 'scripts/build-dravya-index.mjs',
      kind: 'samhita',
      grantha,
      auto_linked: false,
      review_status: 'pending',
      mention_count: valid.length,
      ambiguous_count: ambiguousCount,
      by_slug: Object.fromEntries(Object.entries(bySlug).sort()),
      mentions: valid,
    };
    validShardsToWrite.push({ filename, id: `samhita:${grantha}`, kind: 'samhita', grantha, obj });
  }

  // Q-Bank shard
  const validQBank = [];
  for (const row of qbankMentions) {
    if (!liveQBankIds.has(row.pyq_id)) {
      mismatches.push({ kind: 'qbank', pyq_id: row.pyq_id, slug: row.slug, reason: 'missing_in_live_qbank' });
      continue;
    }
    validQBank.push(row);
  }
  validQBank.sort((a, b) => a.pyq_id.localeCompare(b.pyq_id) || a.slug.localeCompare(b.slug));
  const qbBySlug = {};
  let qbAmb = 0;
  for (const r of validQBank) {
    qbBySlug[r.slug] = (qbBySlug[r.slug] || 0) + 1;
    bySlugGlobal[r.slug] = (bySlugGlobal[r.slug] || 0) + 1;
    if (r.ambiguous) qbAmb += 1;
  }
  validShardsToWrite.push({
    filename: 'qbank.json',
    id: 'qbank',
    kind: 'qbank',
    grantha: null,
    obj: {
      schema_version: '1.0.0',
      generated_by: 'scripts/build-dravya-index.mjs',
      kind: 'qbank',
      auto_linked: false,
      review_status: 'pending',
      mention_count: validQBank.length,
      ambiguous_count: qbAmb,
      by_slug: Object.fromEntries(Object.entries(qbBySlug).sort()),
      mentions: validQBank,
    },
  });

  // Safety check: forbid monolithic mentions.json
  if (fs.existsSync(path.join(mentionsDir, 'mentions.json'))) {
    throw new Error('Forbidden monolithic data/dravya/mentions/mentions.json exists');
  }

  const mismatchDoc = {
    schema_version: '1.0.0',
    generated_by: 'scripts/build-dravya-index.mjs',
    mismatch_count: mismatches.length,
    notes: 'Any emitted ref or pyq_id failing live lookup is recorded here instead of mutating corpus/Q-Bank shards.',
    mismatches,
  };
  const mismatchText = `${JSON.stringify(mismatchDoc, null, 2)}\n`;

  const shardEntries = [];
  let corpusMentionsTotal = 0;
  let ambiguousTotal = 0;
  const pendingWrites = [];

  for (const item of validShardsToWrite) {
    const text = `${JSON.stringify(item.obj, null, 2)}\n`;
    const buf = Buffer.from(text, 'utf8');
    const sha256 = sha256Hex(buf);
    if (item.kind === 'samhita') corpusMentionsTotal += item.obj.mention_count;
    ambiguousTotal += item.obj.ambiguous_count;
    shardEntries.push({
      id: item.id,
      kind: item.kind,
      ...(item.grantha ? { grantha: item.grantha } : {}),
      path: item.filename,
      sha256,
      bytes: buf.length,
      mention_count: item.obj.mention_count,
      ambiguous_count: item.obj.ambiguous_count,
      by_slug: item.obj.by_slug,
      review_status: 'pending',
      auto_linked: false,
    });
    pendingWrites.push({ fullPath: path.join(mentionsDir, item.filename), text });
  }

  const manifestDoc = {
    schema_version: '1.0.0',
    generated_by: 'scripts/build-dravya-index.mjs',
    status: 'candidates_pending_review',
    review_status: 'pending',
    auto_linked: false,
    policy:
      'Candidate mentions only — strictly unlinked (auto_linked=false, review_status="pending"). No monolithic mentions.json; zero mutations to data/samhita/, data/commentary/, data/qbank/, or data/dravya/shards/. Short homograph "amla/अम्ल" (sour taste) is intentionally excluded.',
    totals: {
      shards: shardEntries.length,
      corpus_mentions: corpusMentionsTotal,
      qbank_mentions: validQBank.length,
      total_mentions: corpusMentionsTotal + validQBank.length,
      ambiguous_mentions: ambiguousTotal,
      mismatches: mismatches.length,
      by_slug: Object.fromEntries(Object.entries(bySlugGlobal).sort()),
    },
    scanned_zero_hit_granthas: zeroHitGranthas,
    mismatches_report: 'mismatches.json',
    shards: shardEntries,
  };
  const manifestText = `${JSON.stringify(manifestDoc, null, 2)}\n`;

  pendingWrites.push({ fullPath: path.join(mentionsDir, 'mismatches.json'), text: mismatchText });
  pendingWrites.push({ fullPath: path.join(mentionsDir, 'manifest.json'), text: manifestText });

  const driftErrors = [];
  if (checkOnly) {
    for (const w of pendingWrites) {
      if (!fs.existsSync(w.fullPath) || fs.readFileSync(w.fullPath, 'utf8') !== w.text) {
        driftErrors.push(`${path.relative(rootDir, w.fullPath)} is out of sync; run node scripts/build-dravya-index.mjs`);
      }
    }
    return { ok: driftErrors.length === 0, errors: driftErrors, manifestDoc };
  }

  fs.mkdirSync(mentionsDir, { recursive: true });
  for (const w of pendingWrites) {
    fs.writeFileSync(w.fullPath, w.text, 'utf8');
  }
  return { ok: true, errors: [], manifestDoc };
}

if (path.resolve(process.argv[1] || '') === __filename) {
  const checkOnly = process.argv.includes('--check');
  const res = scanDravyaMentions({ checkOnly });
  if (!res.ok) {
    for (const err of res.errors) console.error(`ERROR: ${err}`);
    process.exit(1);
  }
  const t = res.manifestDoc.totals;
  console.log(
    `PASS: Dravya mention scan ${checkOnly ? 'check' : 'build'} valid (${t.shards} shards, ${t.corpus_mentions} corpus + ${t.qbank_mentions} qbank = ${t.total_mentions} candidates, ${t.ambiguous_mentions} ambiguous, ${t.mismatches} mismatches, by_slug=${JSON.stringify(t.by_slug)}, auto_linked=false).`
  );
}
