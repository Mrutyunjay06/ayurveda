#!/usr/bin/env node
/**
 * Batch PYQ linker. Dry-run by default; nothing in data/ changes without --write.
 *
 *   node scripts/link-pyqs-batch.mjs [--dry-run] [--write] [--shard <substr>]
 *        [--min-confidence 0.90] [--report <file.json>] [--sample 30] [--seed 1]
 *
 * Tier 1  exact/normalised Sanskrit quote -> shloka_refs (auto_quote)
 * Tier 2  rare-term BM25 over mula + tika  -> candidate_refs (never shloka_refs)
 * Tier 3  grantha/sthana named in prompt   -> *_hint fields
 * Already-linked, retired and disputed questions are never touched.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const argv = process.argv.slice(2);
const opt = (n, d) => { const i = argv.indexOf(n); return i < 0 ? d : argv[i + 1]; };
const WRITE = argv.includes('--write') && !argv.includes('--dry-run');
const SHARD = opt('--shard', '');
const MIN = Number(opt('--min-confidence', '0.90'));
const SAMPLE = Number(opt('--sample', '30'));
const MAX_PER_VERSE = 8;

const walk = (d) => fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.json') ? [path.join(d, e.name)] : []) : [];
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

// ---------- one spelling for Devanagari and IAST ----------
const V = { अ: 'a', आ: 'a', इ: 'i', ई: 'i', उ: 'u', ऊ: 'u', ऋ: 'r', ए: 'e', ऐ: 'ai', ओ: 'o', औ: 'au' };
const M = { 'ा': 'a', 'ि': 'i', 'ी': 'i', 'ु': 'u', 'ू': 'u', 'ृ': 'r', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au' };
const C = {};
'क k ख kh ग g घ gh ङ n च c छ ch ज j झ jh ञ n ट t ठ th ड d ढ dh ण n त t थ th द d ध dh न n प p फ ph ब b भ bh म n य y र r ल l ळ l व v श s ष s स s ह h'
  .split(' ').forEach((x, i, a) => { if (i % 2 === 0) C[x] = a[i + 1]; });
function roman(s) {
  let out = '';
  const ch = [...String(s || '').normalize('NFC')];
  for (let i = 0; i < ch.length; i++) {
    const c = ch[i];
    if (C[c]) {
      out += C[c];
      let j = i + 1;
      if (ch[j] === '\u093c') j++;
      if (M[ch[j]]) { out += M[ch[j]]; i = j; } else if (ch[j] === '\u094d') i = j; else out += 'a';
    } else if (V[c]) out += V[c];
    else if (c === 'ं' || c === 'ँ') out += 'n';
    else if (c === 'ः' || c === 'ऽ' || c === '\u200c' || c === '\u200d') continue;
    else out += /[\u0900-\u097f]/.test(c) ? ' ' : c;
  }
  return out;
}
const fold = (s) => roman(s).normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase()
  .replace(/sh/g, 's').replace(/m/g, 'n').replace(/h\b/g, '').replace(/[^a-z0-9]+/g, ' ')
  .replace(/([a-z])\1+/g, '$1').trim();
const joined = (s) => fold(s).replace(/ /g, '').replace(/([a-z])\1+/g, '$1');
const toks = (s) => fold(s).split(' ').filter((t) => t.length >= 4).map((t) => t.replace(/[aeiou]?[nst]?$/, '') || t).filter((t) => t.length >= 3);

// ---------- corpus ----------
const verses = [];
const byId = new Map();
let drift = 0;
for (const f of walk(path.join(ROOT, 'data/samhita'))) {
  const d = read(f);
  for (const s of d.shlokas || []) {
    if (JSON.stringify(s).includes('"major_drift"')) { drift++; continue; }
    const v = { id: s.id, grantha: d.grantha, sthana: d.sthana, text: s.sanskrit_devanagari,
      flat: joined(s.sanskrit_devanagari), set: new Set(toks(s.sanskrit_devanagari)) };
    v.all = new Set(v.set);
    verses.push(v); byId.set(v.id, v);
  }
}
let tika = 0;
for (const f of walk(path.join(ROOT, 'data/commentary'))) {
  for (const r of read(f).records || []) {
    tika++;
    for (const ref of r.verse_refs || []) {
      const v = byId.get(ref);
      if (v) toks(r.text_devanagari || r.sanskrit_devanagari || r.text || '').forEach((t) => v.all.add(t));
    }
  }
}
const inv = new Map();
verses.forEach((v, i) => v.all.forEach((t) => { if (!inv.has(t)) inv.set(t, []); inv.get(t).push(i); }));
const idf = (t) => Math.log(verses.length / (1 + (inv.get(t)?.length || 0)));

// ---------- question helpers ----------
const GRANTHA = [[/charak|caraka/i, 'charaka'], [/sus?h?rut/i, 'sushruta'], [/a(sh|s)tanga sang/i, 'ashtanga-sangraha'],
  [/a(sh|s)tanga h|vagbhat/i, 'ashtanga-hridaya'], [/madhav/i, 'madhava-nidana'], [/sh?arang/i, 'sharangadhara'],
  [/bhava ?prakas/i, 'bhavaprakasha'], [/bhela/i, 'bhela']];
const STHANA = [[/sutra ?sthana/i, 'sutrasthana'], [/nidana ?sthana/i, 'nidanasthana'], [/vimana ?sthana/i, 'vimanasthana'],
  [/sh?arira ?sthana/i, 'sharirasthana'], [/indriya ?sthana/i, 'indriyasthana'], [/chikits?a ?sthana|cikitsa ?sthana/i, 'chikitsasthana'],
  [/kalpa ?sthana/i, 'kalpasthana'], [/siddhi ?sthana/i, 'siddhisthana'], [/uttara ?(sthana|tantra)/i, 'uttarasthana']];
const NEGATIVE = /\b(not|except|incorrect|false|wrong|least|never|none)\b|नहीं|नही|असत्य|अतिरिक्त|सिवाय/i;
const STOP = new Set(toks('which following according charaka sushruta vagbhata samhita ashtanga hridaya mentioned statement correct incorrect except type types disease treatment lakshana chikitsa dosha vata pitta kapha match list given below answer option acharya sthana adhyaya'));
const named = (s, list) => { const h = list.filter(([re]) => re.test(s)).map((x) => x[1]); return h.length === 1 ? h[0] : null; };

function quoteTier(q) {
  const g = named(q.prompt, GRANTHA);
  const answer = q.options[q.correct_index];
  const segs = [
    ...(q.prompt.match(/[\u0900-\u097f][\u0900-\u097f\s।॥,;'’\-]{12,}/g) || []),
    ...[...q.prompt.matchAll(/[“"‘']([^“”"‘’']{14,220})[”"’']/g)].map((m) => m[1]),
  ].map(joined).filter((s) => s.length >= 18);
  const hits = new Set();
  for (const s of segs) for (const v of verses) if ((!g || v.grantha === g) && v.flat.includes(s)) hits.add(v.id);
  if (!hits.size) return null;
  const ids = [...hits];
  if (ids.length > 1) return { ids: ids.slice(0, 3), confidence: 0.6, tie: ids.length };
  const a = joined(answer);
  const supported = a.length >= 4 && byId.get(ids[0]).flat.includes(a);
  // "which is NOT ..." questions cannot be confirmed by finding the answer.
  return { ids, confidence: NEGATIVE.test(q.prompt) ? 0.75 : supported ? 0.95 : 0.85 };
}

function lexicalTier(q) {
  const g = named(q.prompt, GRANTHA);
  const pt = [...new Set(toks(q.prompt))].filter((t) => !STOP.has(t) && inv.has(t));
  const at = [...new Set(toks(q.options[q.correct_index]))].filter((t) => !STOP.has(t) && inv.has(t));
  const score = new Map();
  for (const t of new Set([...pt, ...at])) {
    if (inv.get(t).length > 300) continue;
    for (const i of inv.get(t)) {
      const v = verses[i];
      if (g && v.grantha !== g) continue;
      const e = score.get(i) || { s: 0, p: 0, a: 0, mp: 0, ma: 0, terms: [] };
      const w = v.set.has(t) ? 1 : 0.5;
      e.s += (idf(t) * w * 2.2) / (1 + 1.2 * (0.25 + 0.75 * v.all.size / 60));
      if (pt.includes(t)) { e.p++; if (v.set.has(t)) e.mp++; }
      if (at.includes(t)) { e.a++; if (v.set.has(t)) e.ma++; }
      e.terms.push(t);
      score.set(i, e);
    }
  }
  const top = [...score].filter(([, e]) => e.p + e.a >= 2).sort((x, y) => y[1].s - x[1].s).slice(0, 3);
  if (!top.length) return null;
  const strict = [...score].filter(([, e]) => e.mp >= 2 && e.ma >= 1);
  const unambiguous = strict.length === 1 && strict[0][0] === top[0][0] && !NEGATIVE.test(q.prompt)
    && (top.length === 1 || top[0][1].s >= 1.4 * top[1][1].s);
  return { ids: top.map(([i]) => verses[i].id), confidence: unambiguous ? 0.8 : 0.5, unambiguous,
    terms: top[0][1].terms.slice(0, 6) };
}

// ---------- run ----------
const shards = walk(path.join(ROOT, 'data/qbank')).filter((f) => !/manifest|heat-map/.test(f));
const docs = shards.map((f) => ({ f, exam: path.basename(path.dirname(f)), d: read(f) }));

// Accuracy against links that already exist and were not made by term matching.
const INDEPENDENT = new Set(['manual_existing', 'curated_override', 'curated_rule', 'explicit_ref']);
const bench = { gold: 0, t1: [0, 0], t2auto: [0, 0], top3: [0, 0] };
for (const { d } of docs) for (const q of d.questions) {
  if (!q.shloka_links?.some((l) => INDEPENDENT.has(l.method))) continue;
  bench.gold++;
  const ok = (ids) => ids.some((i) => q.shloka_refs.includes(i));
  const a = quoteTier(q), b = lexicalTier(q);
  if (a && a.confidence >= MIN) { bench.t1[1]++; bench.t1[0] += ok([a.ids[0]]); }
  if (b) { bench.top3[1]++; bench.top3[0] += ok(b.ids); }
  if (b?.unambiguous) { bench.t2auto[1]++; bench.t2auto[0] += ok([b.ids[0]]); }
}

const stats = {}, items = [], perVerse = new Map();
for (const { f, exam, d } of docs) for (const q of d.questions) {
  const s = (stats[exam] ||= { total: 0, before: 0, auto: 0, candidates: 0, hints_only: 0, skipped: 0, untouched: 0 });
  s.total++;
  if (q.shloka_refs.length) { s.before++; continue; }
  if ((SHARD && !f.includes(SHARD)) || q.status !== 'draft') { s.skipped++; continue; }
  const a = quoteTier(q);
  const item = { q, f, exam, s };
  if (a && a.confidence >= MIN) {
    item.auto = a.ids[0]; item.confidence = a.confidence;
    perVerse.set(item.auto, (perVerse.get(item.auto) || new Set()).add(joined(q.prompt)));
  } else {
    const b = lexicalTier(q);
    item.cand = a ? a.ids : b?.ids; item.confidence = a ? a.confidence : b?.confidence;
  }
  item.hints = { grantha_hint: named(q.prompt, GRANTHA), sthana_hint: named(q.prompt, STHANA), subject_hint: q.subject };
  items.push(item);
}
const quarantined = [];
for (const it of items) {
  if (it.auto && perVerse.get(it.auto).size > MAX_PER_VERSE) { quarantined.push(it.q.id); it.cand = [it.auto]; delete it.auto; }
  it.s[it.auto ? 'auto' : it.cand ? 'candidates' : it.hints.grantha_hint || it.hints.sthana_hint ? 'hints_only' : 'untouched']++;
}

let seed = Number(opt('--seed', '1'));
const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const pick = (list) => list.map((x) => [rnd(), x]).sort((a, b) => a[0] - b[0]).slice(0, SAMPLE).map((x) => x[1]);
const show = (it, ref) => ({ id: it.q.id, prompt: it.q.prompt, answer: it.q.options[it.q.correct_index], ref,
  confidence: it.confidence, verse: byId.get(ref)?.text });
const report = {
  mode: WRITE ? 'write' : 'dry-run',
  corpus: { mula_indexed: verses.length, drift_excluded: drift, tika_records: tika },
  benchmark_correct_of_predicted: bench, stats, quarantined,
  sample_auto: pick(items.filter((i) => i.auto)).map((i) => show(i, i.auto)),
  sample_candidates: pick(items.filter((i) => i.cand)).map((i) => show(i, i.cand[0])),
};
const out = opt('--report', '');
if (out) fs.writeFileSync(out, JSON.stringify(report, null, 2));
console.log(JSON.stringify({ ...report, sample_auto: report.sample_auto.length, sample_candidates: report.sample_candidates.length }, null, 1));

if (WRITE) {
  // Run only after the dry-run list is approved. Links are recorded as reviewed
  // overrides so link-pyq-verses.py applies them and does not wipe them later.
  const ovPath = path.join(ROOT, 'scripts/pyq-verse-link-overrides.json');
  const ov = read(ovPath);
  ov.force ||= {};
  for (const it of items.filter((i) => i.auto)) {
    ov.force[it.q.id] = [{ ref: it.auto, confidence: 'high', basis: 'batch Sanskrit quote match, approved after dry run' }];
  }
  fs.writeFileSync(ovPath, JSON.stringify(ov, null, 2) + '\n');
  console.error('Now run: python3 scripts/link-pyq-verses.py && npm run manifest:update && npm run validate && npm test');
}
