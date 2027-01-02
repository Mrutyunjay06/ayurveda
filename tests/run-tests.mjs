#!/usr/bin/env node
/**
 * Zero-dependency verification suite for Ayurveda PWA & shared corpus.
 * Uses Node's built-in assert module.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { validateCorpus, validateChapterObject, validateQBankShard } from '../scripts/validate-corpus.mjs';
import { buildSthanaIndex, searchSthanaIndex, highlightMatch } from '../assets/js/search.js';
import { validateBackupPayload } from '../assets/js/db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

let passed = 0;
async function test(name, fn) {
  try {
    await fn();
    passed += 1;
    console.log(`  PASS  ${name}`);
  } catch (err) {
    console.error(`  FAIL  ${name}`);
    console.error(`        ${err.message}`);
    process.exitCode = 1;
  }
}

console.log('Running Ayurveda PWA test suite...\n');

test('corpus passes full schema + SHA-256 validation', () => {
  const res = validateCorpus({ rootDir: ROOT });
  assert.equal(res.ok, true, res.errors.join('; '));
  assert.ok(res.stats.chapterCount >= 7, 'Expected at least 7 sample chapters');
  assert.ok(res.stats.verseCount >= 20, 'Expected at least 20 sample shlokas');
});

test('validator rejects duplicate shloka IDs and mismatched grantha_code', () => {
  const errors = [];
  const seen = new Map();
  validateChapterObject(
    {
      schema_version: '1.0.0',
      grantha: 'charaka',
      grantha_code: 'SS', // mismatch
      sthana: 'sutrasthana',
      sthana_code: 'SU',
      adhyaya: 1,
      title_en: 'Test',
      title_sanskrit: 'परीक्षा',
      source_edition: 'Test',
      verification_status: 'draft',
      shlokas: [
        {
          id: 'CS.SU.1.1',
          grantha: 'charaka',
          sthana: 'sutrasthana',
          adhyaya: 1,
          verse_number: '1',
          sanskrit_devanagari: 'अथातः',
          source_edition: 'Test',
          verification_status: 'draft',
        },
        {
          id: 'CS.SU.1.1', // duplicate
          grantha: 'charaka',
          sthana: 'sutrasthana',
          adhyaya: 1,
          verse_number: '1',
          sanskrit_devanagari: 'अथातः',
          source_edition: 'Test',
          verification_status: 'draft',
        },
      ],
    },
    'unit-test',
    errors,
    seen
  );
  assert.ok(errors.some((e) => e.includes('grantha_code')), 'Should catch grantha_code mismatch');
  assert.ok(errors.some((e) => e.includes('duplicate shloka id')), 'Should catch duplicate ID');
});

test('search index matches canonical ref and Devanagari substrings accurately', () => {
  const cs1 = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'data/samhita/charaka/sutrasthana/chapter-01.json'), 'utf8')
  );
  const idx = buildSthanaIndex([cs1]);

  const refHits = searchSthanaIndex(idx, 'CS.SU.1.41');
  assert.equal(refHits.length, 1);
  assert.equal(refHits[0].id, 'CS.SU.1.41');

  const devaHits = searchSthanaIndex(idx, 'आयुर्वेदः');
  assert.ok(devaHits.length >= 1);
  assert.equal(devaHits[0].id, 'CS.SU.1.41');

  const iastHits = searchSthanaIndex(idx, 'sāmānyaṃ');
  assert.ok(iastHits.some((h) => h.id === 'CS.SU.1.44'));

  const hl = highlightMatch('CS.SU.1.41 <script>', 'CS.SU.1.41');
  assert.ok(hl.includes('<mark>CS.SU.1.41</mark>'));
  assert.ok(hl.includes('&lt;script&gt;'), 'Must HTML-escape untrusted content');
});

test('IndexedDB backup validator accepts valid payloads and rejects bad markers', () => {
  const okRes = validateBackupPayload({
    app: 'ayurveda-pwa',
    backup_version: 1,
    exported_at: '2026-12-25T00:00:00.000Z',
    data: {
      bookmarks: [],
      notes: [],
      recents: [],
      progress: [],
      translations_cache: [],
      settings: [],
    },
  });
  assert.equal(okRes.ok, true);

  const badRes = validateBackupPayload({ app: 'other-app', backup_version: 99, data: {} });
  assert.equal(badRes.ok, false);
  assert.ok(badRes.errors.length >= 2);
});

test('Service Worker precache list references only existing local files', () => {
  const swSrc = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const match = swSrc.match(/APP_SHELL_ASSETS\s*=\s*\[([\s\S]*?)\];/);
  assert.ok(match, 'APP_SHELL_ASSETS array not found in sw.js');
  const assets = [...match[1].matchAll(/['"]([^'"]+)['"]/g)].map((m) => m[1]);
  assert.ok(assets.length >= 12);
  for (const rel of assets) {
    if (rel === './') continue;
    const full = path.join(ROOT, rel.replace(/^\.\//, ''));
    assert.ok(fs.existsSync(full), `Missing SW precache asset: ${rel}`);
  }
});

test('manifest.webmanifest is valid standalone manifest with existing icons', () => {
  const m = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.webmanifest'), 'utf8'));
  assert.equal(m.display, 'standalone');
  assert.equal(m.start_url, './index.html');
  assert.equal(m.scope, './');
  assert.equal(m.background_color, '#F8F5EA');
  assert.ok(Array.isArray(m.icons) && m.icons.length >= 3);
  for (const icon of m.icons) {
    const full = path.join(ROOT, icon.src.replace(/^\.\//, ''));
    assert.ok(fs.existsSync(full), `Missing manifest icon: ${icon.src}`);
  }
});

test('Manifest contains Brihat Trayi + Phase 2 Ashtanga Sangraha/Madhava Nidana/Sharangadhara + Phase 3 Bhela (98/120)', () => {
  const m = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/manifest.json'), 'utf8'));
  const ids = m.granthas.map((g) => g.id);
  assert.deepEqual(ids, ['charaka', 'sushruta', 'ashtanga-hridaya', 'ashtanga-sangraha', 'madhava-nidana', 'sharangadhara', 'bhela', 'kashyapa', 'harita', 'bhavaprakasha', 'chakradatta', 'siddhayoga', 'rasa-ratna-samuccaya', 'rasarnava', 'rasaratnakara', 'rasa-hridaya-tantra', 'kalyanakaraka', 'ayurvedasutram', 'raja-nighantu', 'dhanvantari-nighantu', 'madanapala-nighantu', 'ashtanga-nighantu']);
  assert.equal(m.granthas[0].total_chapters, 120);
  assert.equal(m.granthas[1].total_chapters, 186);
  assert.equal(m.granthas[2].total_chapters, 120);
  assert.equal(m.granthas[3].phase, 2);
  assert.equal(m.granthas[3].is_brihat_trayi, false);
  assert.equal(m.granthas[4].total_chapters, 70);
  assert.equal(m.granthas[4].phase, 2);
  assert.equal(m.granthas[4].is_brihat_trayi, false);
  assert.equal(m.granthas[4].sthanas.reduce((a, s) => a + s.available_chapters, 0), 70);
  assert.equal(m.granthas[4].sthanas.reduce((a, s) => a + s.chapters.reduce((x, c) => x + c.verse_count, 0), 0), 1579);
  assert.equal(m.granthas[5].total_chapters, 32);
  assert.equal(m.granthas[5].phase, 2);
  assert.equal(m.granthas[5].is_brihat_trayi, false);
  assert.deepEqual(m.granthas[5].sthanas.map((s) => s.available_chapters), [7, 12, 13]);
  assert.equal(m.granthas[5].sthanas.reduce((a, s) => a + s.chapters.reduce((x, c) => x + c.verse_count, 0), 0), 2430);
  assert.equal(m.granthas[6].total_chapters, 120);
  assert.equal(m.granthas[6].phase, 3);
  assert.equal(m.granthas[6].sthanas.reduce((a, s) => a + s.available_chapters, 0), 98);
  assert.equal(m.granthas[6].sthanas.reduce((a, s) => a + s.chapters.reduce((x, c) => x + c.verse_count, 0), 0), 2819);
  assert.equal(m.granthas[7].total_chapters, 192);
  assert.equal(m.granthas[7].phase, 3);
  assert.equal(m.granthas[7].sthanas.reduce((a, s) => a + s.available_chapters, 0), 76);
  assert.equal(m.granthas[7].sthanas.reduce((a, s) => a + s.chapters.reduce((x, c) => x + c.verse_count, 0), 0), 3571);
  assert.equal(m.granthas[8].total_chapters, 103);
  assert.equal(m.granthas[8].sthanas.reduce((a, s) => a + s.available_chapters, 0), 103);
  assert.equal(m.granthas[8].sthanas.reduce((a, s) => a + s.chapters.reduce((x, c) => x + c.verse_count, 0), 0), 3407);
  assert.equal(m.granthas[9].total_chapters, 109);
  assert.equal(m.granthas[9].phase, 2);
  assert.equal(m.granthas[9].sthanas.reduce((a, s) => a + s.available_chapters, 0), 109);
  assert.equal(m.granthas[9].sthanas.reduce((a, s) => a + s.chapters.reduce((x, c) => x + c.verse_count, 0), 0), 10204);
});

test('Ashtanga Hridaya Sutrasthana 1 is a complete draft chapter (sample replaced, batch 58)', () => {
  const ah1 = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'data/samhita/ashtanga-hridaya/sutrasthana/chapter-01.json'), 'utf8')
  );
  assert.equal(ah1.is_sample_subset, false);
  assert.ok(ah1.shlokas.length >= 48, 'AH SU.1 should carry the full main sequence');
  const v1 = ah1.shlokas.find((s) => s.id === 'AH.SU.1.1');
  assert.ok(v1?.sanskrit_devanagari?.includes('रागादिरोगान्'));
  assert.equal(v1?.verification_status, 'draft');
});

async function testAsync(name, fn) {
  try {
    await fn();
    passed += 1;
    console.log(`  PASS  ${name}`);
  } catch (err) {
    console.error(`  FAIL  ${name}`);
    console.error(`        ${err.message}`);
    process.exitCode = 1;
  }
}

function installMemoryIndexedDB() {
  const stores = new Map();
  const keyPaths = new Map();
  const makeStore = (name) => ({
    put(val) {
      stores.get(name).set(val[keyPaths.get(name)], structuredClone(val));
    },
    delete(k) {
      stores.get(name).delete(k);
    },
    clear() {
      stores.get(name).clear();
    },
    get(k) {
      const req = { result: undefined, onsuccess: null, onerror: null };
      queueMicrotask(() => {
        req.result = structuredClone(stores.get(name).get(k));
        req.onsuccess?.();
      });
      return req;
    },
    getAll() {
      const req = { result: [], onsuccess: null, onerror: null };
      queueMicrotask(() => {
        req.result = [...stores.get(name).values()].map((v) => structuredClone(v));
        req.onsuccess?.();
      });
      return req;
    },
  });
  const db = {
    objectStoreNames: { contains: (n) => stores.has(n) },
    createObjectStore(name, { keyPath }) {
      stores.set(name, new Map());
      keyPaths.set(name, keyPath);
      return makeStore(name);
    },
    close() {},
    transaction() {
      const tx = {
        oncomplete: null,
        onerror: null,
        onabort: null,
        objectStore: (n) => makeStore(n),
      };
      queueMicrotask(() => tx.oncomplete?.());
      return tx;
    },
  };
  globalThis.indexedDB = {
    databases: async () => [],
    open() {
      const req = { result: db, error: null, onupgradeneeded: null, onsuccess: null, onerror: null };
      queueMicrotask(() => {
        if (stores.size === 0) req.onupgradeneeded?.();
        req.onsuccess?.();
      });
      return req;
    },
  };
}

await testAsync('IndexedDB recents cap stays at 40 and Export/Wipe/Merge/Replace round-trip preserves study data', async () => {
  installMemoryIndexedDB();
  const dbMod = await import('../assets/js/db.js');

  const baseMs = Date.UTC(2026, 11, 25, 0, 0, 0);
  const origNow = Date.prototype.toISOString;
  let tick = 0;
  Date.prototype.toISOString = function () {
    return origNow.call(new Date(baseMs + tick++ * 1000));
  };
  try {
    for (let i = 1; i <= 45; i++) {
      await dbMod.recordRecent(
        {
          id: `CS.SU.1.${i}`,
          grantha: 'charaka',
          sthana: 'sutrasthana',
          adhyaya: 1,
          verse_number: String(i),
          sanskrit_devanagari: `श्लोकः ${i}`,
        },
        { title_en: 'Dirghanjivitiyadhyaya' }
      );
    }
  } finally {
    Date.prototype.toISOString = origNow;
  }

  const recents = await dbMod.getAll('recents');
  assert.equal(recents.length, 40, `Expected recents capped at 40, got ${recents.length}`);
  assert.equal(recents.some((r) => r.id === 'CS.SU.1.1'), false, 'Oldest recent should be evicted');
  assert.equal(recents.some((r) => r.id === 'CS.SU.1.45'), true, 'Newest recent should be retained');

  const sampleVerse = {
    id: 'CS.SU.1.1',
    grantha: 'charaka',
    sthana: 'sutrasthana',
    adhyaya: 1,
    verse_number: '1',
    sanskrit_devanagari: 'अथातो दीर्घञ्जीवितीयमध्यायं व्याख्यास्यामः ॥',
  };
  await dbMod.toggleBookmark(sampleVerse, { title_en: 'Dirghanjivitiyadhyaya' });
  await dbMod.saveNote(sampleVerse, { title_en: 'Dirghanjivitiyadhyaya' }, 'Opening pratijna');
  await dbMod.markChapterProgress('charaka', 'sutrasthana', 1, { readIds: ['CS.SU.1.1'], totalVerses: 6 });
  await dbMod.saveCachedTranslation('CS.SU.1.1', 'en', { text: 'Local gloss', source: 'BYO test' });
  await dbMod.saveSetting('theme', 'dark');

  const backup = await dbMod.exportBackup();
  assert.equal(dbMod.validateBackupPayload(backup).ok, true);

  await dbMod.wipeAllLocalData();
  assert.equal((await dbMod.getStorageStats()).bookmarks, 0);
  assert.equal((await dbMod.getStorageStats()).notes, 0);

  // Seed one extra bookmark, then test MERGE retains it alongside restored backup
  await dbMod.toggleBookmark(
    { ...sampleVerse, id: 'AH.SU.1.1', grantha: 'ashtanga-hridaya' },
    { title_en: 'Ayuskamiyadhyaya' }
  );
  await dbMod.importBackup(backup, { mode: 'merge' });
  const mergedStats = await dbMod.getStorageStats();
  assert.equal(mergedStats.bookmarks, 2, 'Merge import must keep existing bookmark + restored bookmark');
  assert.equal(mergedStats.notes, 1);
  assert.equal(mergedStats.recents, 40);
  assert.equal(mergedStats.translations, 1);
  assert.equal((await dbMod.loadSettings()).theme, 'dark');

  // Test REPLACE removes the extra bookmark and restores exact backup snapshot
  await dbMod.importBackup(backup, { mode: 'replace' });
  const replacedStats = await dbMod.getStorageStats();
  assert.equal(replacedStats.bookmarks, 1, 'Replace import must clear pre-existing bookmark');
  assert.equal((await dbMod.getOne('notes', 'CS.SU.1.1')).body, 'Opening pratijna');
});

await testAsync('all shlokas remain honestly marked draft pending print verification', async () => {
  const res = validateCorpus({ rootDir: ROOT });
  assert.equal(res.ok, true);
  assert.ok(res.stats.verseCount >= 21);
  assert.equal(res.stats.verifiedCount, 0);
  assert.equal(res.stats.draftCount, res.stats.verseCount);
  assert.equal(res.stats.qShardCount, 139);
  assert.equal(res.stats.questionCount, 13579);
});

await testAsync('Q-Bank validator catches broken shloka_refs and invalid options length', async () => {
  const { validateQBankShard } = await import('../scripts/validate-corpus.mjs');
  const errors = [];
  const seenQ = new Map();
  const knownShlokas = new Set(['CS.SU.1.41']);
  const loadedChapters = new Set(['CS.SU.1']);
  validateQBankShard(
    {
      schema_version: '1.0.0',
      exam: 'aiapget',
      subject: 'test',
      title: 'Test Shard',
      source_note: 'Unit test',
      verification_status: 'draft',
      questions: [
        {
          id: 'Q.AIAPGET.CS.SU.1.999',
          exam_tracks: ['AIAPGET'],
          grantha: 'charaka',
          sthana: 'sutrasthana',
          adhyaya: 1,
          subject: 'test',
          question_type: 'direct_ref',
          shloka_refs: ['CS.SU.1.999'],
          prompt: 'Broken ref test?',
          options: ['A', 'B', 'C'], // only 3 options
          correct_index: 4, // out of range
          explanation: 'Should fail validation',
          verification_status: 'draft',
        },
      ],
    },
    'unit-qbank',
    errors,
    seenQ,
    knownShlokas,
    loadedChapters
  );
  assert.ok(errors.some((e) => e.includes('options must be an array of 4 or 5')));
  assert.ok(errors.some((e) => e.includes('correct_index')));
  assert.ok(errors.some((e) => e.includes('not found inside loaded chapter CS.SU.1')));
});

await testAsync('shloka_links provenance validation and heat-map validation', async () => {
  const { validateQBankShard, validateHeatMap } = await import('../scripts/validate-corpus.mjs');
  const baseQ = {
    id: 'Q.AIAPGET.CS.SU.1.41',
    exam_tracks: ['AIAPGET'],
    grantha: 'charaka',
    sthana: 'sutrasthana',
    adhyaya: 1,
    subject: 'test',
    question_type: 'direct_ref',
    shloka_refs: ['CS.SU.1.41'],
    shloka_links: [{ ref: 'CS.SU.1.41', confidence: 'high', method: 'quoted_text', basis: 'quoted phrase in mula' }],
    prompt: 'Linked ref test?',
    options: ['A', 'B', 'C', 'D'],
    correct_index: 0,
    explanation: 'Link rationale.',
    verification_status: 'draft',
  };
  const shard = (q) => ({
    schema_version: '1.0.0', exam: 'aiapget', subject: 'test', title: 'Test Shard',
    source_note: 'Unit test', verification_status: 'draft', questions: [q],
  });
  const known = new Set(['CS.SU.1.41']);
  const chapters = new Set(['CS.SU.1']);
  const okErrs = [];
  validateQBankShard(shard(baseQ), 'unit-links', okErrs, new Map(), known, chapters);
  assert.equal(okErrs.length, 0, okErrs.join('; '));

  const cases = [
    [{ ...baseQ, shloka_links: [{ ref: 'CS.SU.1.999', confidence: 'high', method: 'quoted_text', basis: 'x' }] }, 'wrong_verse_link'],
    [{ ...baseQ, shloka_links: [{ ref: 'CS.SU.1.41', confidence: 'sure', method: 'quoted_text', basis: 'x' }] }, 'invalid confidence'],
    [{ ...baseQ, shloka_links: [{ ref: 'CS.SU.1.41', confidence: 'high', method: 'vibes', basis: 'x' }] }, 'invalid method'],
    [{ ...baseQ, shloka_links: [{ ref: 'CS.SU.1.41', confidence: 'high', method: 'quoted_text', basis: '' }] }, 'basis must be non-empty'],
    [{ ...baseQ, shloka_refs: [] }, 'link_ref_mismatch'],
    [{ ...baseQ, shloka_links: [...baseQ.shloka_links, ...baseQ.shloka_links] }, 'duplicate refs'],
  ];
  for (const [q, needle] of cases) {
    const errs = [];
    validateQBankShard(shard(q), 'unit-links-bad', errs, new Map(), known, chapters);
    assert.ok(errs.some((e) => e.includes(needle)), `${needle}: ${errs.join('; ')}`);
  }

  const heat = {
    schema_version: '1.0.0', generated_by: 'scripts/link-pyq-verses.py', notes: 'test',
    total_questions: 10, linked_questions: 2,
    linked_by_exam: { aiapget: 2 }, total_by_exam: { aiapget: 10 },
    links_by_method: { quoted_text: 2 },
    chapters: [{
      grantha: 'charaka', sthana: 'sutrasthana', adhyaya: 1, title: 'Dirghanjivitiya',
      chapter_ref: 'CS.SU.1', linked_questions: 2,
      by_exam: { aiapget: 2 }, by_year: { 2021: 2 },
    }],
  };
  const heatErrs = [];
  validateHeatMap(heat, 'heat-test', heatErrs, 10);
  assert.equal(heatErrs.length, 0, heatErrs.join('; '));
  const badHeatErrs = [];
  validateHeatMap({ ...heat, linked_questions: 3 }, 'heat-test-bad', badHeatErrs, 10);
  assert.ok(badHeatErrs.some((e) => e.includes('linked_by_exam must sum')), badHeatErrs.join('; '));
  const staleHeatErrs = [];
  validateHeatMap(heat, 'heat-test-stale', staleHeatErrs, 11);
  assert.ok(staleHeatErrs.some((e) => e.includes('total_questions')), staleHeatErrs.join('; '));
});

await testAsync('exam-engine computes +4/-1 scoring, skip-vs-guess breakdown, SM-2 intervals, and daily streak', async () => {
  const engine = await import('../assets/js/exam-engine.js');
  const q1 = { id: 'Q1', correct_index: 1 };
  const q2 = { id: 'Q2', correct_index: 0 };
  const q3 = { id: 'Q3', correct_index: 2 };

  const summary = engine.computeSessionSummary([
    { question: q1, selectedIndex: 1, markedForReview: true, timeMs: 12000 },
    { question: q2, selectedIndex: 3, markedForReview: true, timeMs: 18000 },
    { question: q3, selectedIndex: null, markedForReview: false, timeMs: 5000 },
  ]);
  assert.equal(summary.correct, 1);
  assert.equal(summary.wrong, 1);
  assert.equal(summary.skipped, 1);
  assert.equal(summary.rawScore, 3); // +4 - 1 + 0
  assert.equal(summary.maxScore, 12);
  assert.equal(summary.accuracyPct, 50);
  assert.equal(summary.negativeLoss, 1);
  assert.equal(summary.markedCorrect, 1);
  assert.equal(summary.markedWrong, 1);
  assert.equal(summary.netGainVsSkip, 3);

  const now = Date.UTC(2026, 11, 25, 12, 0, 0);
  const r1 = engine.computeNextSm2(null, 4, now);
  assert.equal(r1.reps, 1);
  assert.equal(r1.interval_days, 1);
  const r2 = engine.computeNextSm2(r1, 4, now + engine.DAY_MS);
  assert.equal(r2.reps, 2);
  assert.equal(r2.interval_days, 6);
  const r3 = engine.computeNextSm2(r2, 5, now + 7 * engine.DAY_MS);
  assert.ok(r3.interval_days >= 14, 'Expected SM-2 third interval >= 14 days');
  const lapse = engine.computeNextSm2(r3, 2, now + 22 * engine.DAY_MS);
  assert.equal(lapse.reps, 0);
  assert.equal(lapse.interval_days, 1);
  assert.equal(lapse.lapses, 1);

  const streak = engine.computeDailyStreak(
    [
      { attempted_at: new Date(now).toISOString(), selected_index: 1, is_correct: true },
      { attempted_at: new Date(now - engine.DAY_MS).toISOString(), selected_index: 0, is_correct: false },
    ],
    now
  );
  assert.equal(streak.streakDays, 2);
  assert.equal(streak.todayCount, 1);
  assert.equal(streak.todayAccuracy, 100);
});

await testAsync('Mistake Bank insertion/mastery, SM-2 queue, mnemonics & v1/v2 backup round-trips', async () => {
  installMemoryIndexedDB();
  const dbMod = await import('../assets/js/db.js');
  await dbMod.wipeAllLocalData();

  const q = {
    id: 'Q.AIAPGET.CS.SU.1.001',
    grantha: 'charaka',
    sthana: 'sutrasthana',
    adhyaya: 1,
    subject: 'samhita-siddhanta',
    shloka_refs: ['CS.SU.1.41'],
    correct_index: 0,
  };
  const pastMs = Date.UTC(2026, 11, 20, 0, 0, 0);

  // Wrong answer -> auto-inserts into mistake_bank as "active" and schedules SM-2 lapse
  await dbMod.recordAttempt({
    question: q,
    selectedIndex: 2,
    marksDelta: -1,
    examMode: 'drill',
    examTrack: 'AIAPGET',
    timeMs: 9000,
    nowMs: pastMs,
  });
  let m = await dbMod.getOne('mistake_bank', q.id);
  assert.equal(m.status, 'active');
  assert.equal(m.wrong_count, 1);

  // Correct retry -> auto-marks "mastered"
  await dbMod.recordAttempt({
    question: q,
    selectedIndex: 0,
    marksDelta: 4,
    examMode: 'mistakes',
    examTrack: 'AIAPGET',
    timeMs: 6000,
    nowMs: pastMs + 1000,
  });
  m = await dbMod.getOne('mistake_bank', q.id);
  assert.equal(m.status, 'mastered');
  assert.equal(m.retry_count, 2);

  const due = await dbMod.getDueSrItems(Date.UTC(2026, 11, 25, 0, 0, 0));
  assert.equal(due.length, 1);

  await dbMod.saveMnemonic({
    targetType: 'shloka',
    targetId: 'CS.SU.1.41',
    body: 'HA-SD = Hita, Ahita, Sukha, Dukha',
    comparativeNote: 'Contrast with SS.SU.1.14',
  });

  const v3Backup = await dbMod.exportBackup();
  assert.equal(v3Backup.backup_version, 3);
  assert.equal(dbMod.validateBackupPayload(v3Backup).ok, true);

  await dbMod.wipeAllLocalData();
  await dbMod.importBackup(v3Backup, { mode: 'replace' });
  const stats = await dbMod.getStorageStats();
  assert.equal(stats.attempts, 2);
  assert.equal(stats.mistakesTotal, 1);
  assert.equal(stats.srTotal, 1);
  assert.equal(stats.mnemonics, 1);

  // Backward-compatible v1 backup import check
  const v1Payload = {
    app: 'ayurveda-pwa',
    backup_version: 1,
    exported_at: '2026-12-25T00:00:00.000Z',
    data: { bookmarks: [], notes: [], recents: [], progress: [], translations_cache: [], settings: [] },
  };
  assert.equal(dbMod.validateBackupPayload(v1Payload).ok, true);
  await dbMod.importBackup(v1Payload, { mode: 'merge' });
  assert.equal((await dbMod.getStorageStats()).mnemonics, 1, 'v1 merge import must preserve existing v2 stores');
});

await testAsync('per-exam scoring rules handle UPSC -1/3, unconfirmed notice flag, overrides, and attempt snapshots', async () => {
  const engine = await import('../assets/js/exam-engine.js');
  assert.equal(engine.EXAM_PRESETS.AIAPGET.correctMarks, 4);
  assert.equal(engine.EXAM_PRESETS.AIAPGET.wrongMarks, -1);
  assert.equal(engine.EXAM_PRESETS.AIAPGET.defaultCount, 120);
  assert.equal(engine.EXAM_PRESETS.AIAPGET.durationMin, 120);
  assert.equal(engine.EXAM_PRESETS.UPSC.confirmed, false);
  assert.equal(engine.EXAM_PRESETS.STATE_PSC.confirmed, false);

  // UPSC default +1 / -1/3 rounding check
  const upscSummary = engine.computeSessionSummary(
    [
      { question: { id: 'U1', correct_index: 0 }, selectedIndex: 0, markedForReview: false, timeMs: 1000 },
      { question: { id: 'U2', correct_index: 0 }, selectedIndex: 1, markedForReview: false, timeMs: 1000 },
      { question: { id: 'U3', correct_index: 0 }, selectedIndex: 2, markedForReview: false, timeMs: 1000 },
    ],
    engine.EXAM_PRESETS.UPSC
  );
  assert.equal(upscSummary.rawScore, 0.33); // 1 - 1/3 - 1/3 = 0.333... -> 0.33
  assert.equal(upscSummary.negativeLoss, 0.67);
  assert.equal(upscSummary.scoringRule.confirmed, false);

  // User override for State PSC persists into snapshot
  const customPsc = engine.resolveExamPreset('STATE_PSC', {
    STATE_PSC: { correctMarks: 2, wrongMarks: -0.5, defaultCount: 150, durationMin: 180, source: 'UPPSC 2025 notice', year: 2025, confirmed: true },
  });
  assert.equal(customPsc.correctMarks, 2);
  assert.equal(customPsc.wrongMarks, -0.5);
  assert.equal(customPsc.year, 2025);
  assert.equal(customPsc.confirmed, true);

  installMemoryIndexedDB();
  const dbMod = await import('../assets/js/db.js');
  await dbMod.wipeAllLocalData();
  const saved = await dbMod.recordAttempt({
    question: { id: 'Q.TEST.1', grantha: 'charaka', sthana: 'sutrasthana', adhyaya: 1, subject: 'test', shloka_refs: [], correct_index: 0 },
    selectedIndex: 0,
    marksDelta: 2,
    examMode: 'drill',
    examTrack: 'STATE_PSC',
    scoringRule: engine.snapshotScoringRule(customPsc),
    nowMs: Date.UTC(2026, 11, 25, 1, 0, 0),
  });
  const stored = await dbMod.getOne('attempt_history', saved.attempt_id);
  assert.equal(stored.scoring_rule.source, 'UPPSC 2025 notice');
  assert.equal(stored.scoring_rule.correctMarks, 2);
  assert.equal(stored.scoring_rule.wrongMarks, -0.5);
});

await testAsync('mock timer computes strictly from saved end_at timestamp and persists/clears session', async () => {
  const engine = await import('../assets/js/exam-engine.js');
  const start = Date.UTC(2026, 11, 25, 10, 0, 0);
  const endAt = start + 120 * 60 * 1000;
  assert.equal(engine.computeRemainingMs(endAt, start), 120 * 60 * 1000);
  assert.equal(engine.computeRemainingMs(endAt, start + 45 * 60 * 1000), 75 * 60 * 1000);
  assert.equal(engine.computeRemainingMs(endAt, endAt + 5000), 0);

  installMemoryIndexedDB();
  const dbMod = await import('../assets/js/db.js');
  await dbMod.saveActiveMockSession({
    session_id: 'M.test.1',
    title: 'AIAPGET Mock',
    end_at: endAt,
    idx: 1,
    responses: [
      { question: { id: 'Q1', correct_index: 0 }, selectedIndex: 0, markedForReview: true, timeMs: 4200 },
      { question: { id: 'Q2', correct_index: 1 }, selectedIndex: null, markedForReview: false, timeMs: 1000 },
    ],
  });
  const loaded = await dbMod.loadActiveMockSession();
  assert.equal(loaded.session_id, 'M.test.1');
  assert.equal(loaded.end_at, endAt);
  assert.equal(loaded.responses[0].selectedIndex, 0);
  assert.equal(loaded.responses[0].markedForReview, true);

  await dbMod.clearActiveMockSession();
  assert.equal(await dbMod.loadActiveMockSession(), null);
});

await testAsync('backup reminder triggers on unbacked data or stale exports (>=7 days)', async () => {
  installMemoryIndexedDB();
  const dbMod = await import('../assets/js/db.js');
  const now = Date.UTC(2026, 11, 25, 0, 0, 0);
  assert.equal(dbMod.getBackupReminderStatus({ lastBackupAt: null, studyRecordCount: 0, nowMs: now }).needed, false);
  assert.equal(dbMod.getBackupReminderStatus({ lastBackupAt: null, studyRecordCount: 3, nowMs: now }).reason, 'never');
  const twoDaysAgo = new Date(now - 2 * 86400000).toISOString();
  assert.equal(dbMod.getBackupReminderStatus({ lastBackupAt: twoDaysAgo, studyRecordCount: 5, nowMs: now }).needed, false);
  const eightDaysAgo = new Date(now - 8 * 86400000).toISOString();
  const stale = dbMod.getBackupReminderStatus({ lastBackupAt: eightDaysAgo, studyRecordCount: 5, nowMs: now });
  assert.equal(stale.needed, true);
  assert.equal(stale.reason, 'stale');
  assert.equal(stale.ageDays, 8);

  const iso = new Date(now).toISOString();
  await dbMod.markBackupExported(iso);
  assert.equal((await dbMod.loadSettings()).lastBackupAt, iso);
});

test('iOS safe-area insets and Safari vs standalone separate-storage warning are present', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const tokens = fs.readFileSync(path.join(ROOT, 'assets/css/tokens.css'), 'utf8');
  const appCss = fs.readFileSync(path.join(ROOT, 'assets/css/app.css'), 'utf8');
  const appJs = fs.readFileSync(path.join(ROOT, 'assets/js/app.js'), 'utf8');
  assert.ok(html.includes('viewport-fit=cover'));
  assert.ok(tokens.includes('env(safe-area-inset-top'));
  assert.ok(tokens.includes('env(safe-area-inset-bottom'));
  assert.ok(appCss.includes('var(--safe-left)') && appCss.includes('var(--safe-right)'));
  assert.ok(appJs.includes('separate IndexedDB storage'));
  assert.ok(appJs.includes('Add to Home Screen'));
});

await testAsync('SW uses strict own-cache allowlist, ?sha= versioned URLs, and safe ayurveda_db migration', async () => {
  const swSrc = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  assert.ok(/const APP_VERSION = '\d+\.\d+\.\d+';/.test(swSrc));
  assert.ok(swSrc.includes('ignoreSearch: false'));
  const reMatch = swSrc.match(/const OWN_CACHE_RE = (\/[^;]+\/);/);
  assert.ok(reMatch, 'OWN_CACHE_RE must exist in sw.js');
  const ownRe = new RegExp(reMatch[1].slice(1, -1));
  assert.equal(ownRe.test('ayurveda-shell-v1.0.0'), true);
  assert.equal(ownRe.test('ayurveda-corpus-v1'), true);
  assert.equal(ownRe.test('ayurveda-commentary-v1'), true);
  assert.equal(ownRe.test('ayurveda-qbank-v1'), true);
  assert.equal(ownRe.test('ayurveda-fonts-v1'), true);
  assert.equal(swSrc.includes("url.pathname.includes('/data/commentary/')"), true, 'sw.js must route /data/commentary/ separately');
  assert.equal(swSrc.includes('matchAndFetchVersioned(COMMENTARY_CACHE, request)'), true, 'sw.js must cache commentary immutably by ?sha=');
  assert.equal(ownRe.test('ayurveda-other-app-v1'), false, 'Must not delete sibling apps on shared origin');
  assert.equal(ownRe.test('other-project-cache-v1'), false);

  const { versionedDataUrl } = await import('../assets/js/corpus.js');
  const { versionedShardUrl } = await import('../assets/js/qbank.js');
  assert.equal(
    versionedDataUrl('samhita/charaka/sutrasthana/chapter-01.json', 'abc123'),
    './data/samhita/charaka/sutrasthana/chapter-01.json?sha=abc123'
  );
  assert.equal(
    versionedShardUrl('qbank/aiapget/samhita-siddhanta.json', 'def456'),
    './data/qbank/aiapget/samhita-siddhanta.json?sha=def456'
  );

  // Verify safe migration from legacy ayurveda_study_db -> ayurveda_db before deleteDatabase
  const registry = new Map();
  const deleted = [];
  const makeDb = (name, keyPaths) => {
    const stores = new Map();
    for (const [s, kp] of Object.entries(keyPaths)) stores.set(s, { kp, data: new Map() });
    const makeStore = (s) => ({
      put(val) { stores.get(s).data.set(val[stores.get(s).kp], structuredClone(val)); },
      delete(k) { stores.get(s).data.delete(k); },
      clear() { stores.get(s).data.clear(); },
      get(k) {
        const req = { result: undefined, onsuccess: null, onerror: null };
        queueMicrotask(() => { req.result = structuredClone(stores.get(s).data.get(k)); req.onsuccess?.(); });
        return req;
      },
      getAll() {
        const req = { result: [], onsuccess: null, onerror: null };
        queueMicrotask(() => { req.result = [...stores.get(s).data.values()].map((v) => structuredClone(v)); req.onsuccess?.(); });
        return req;
      },
    });
    return {
      name,
      _stores: stores,
      objectStoreNames: { contains: (s) => stores.has(s) },
      createObjectStore(s, { keyPath }) { stores.set(s, { kp: keyPath, data: new Map() }); return makeStore(s); },
      close() {},
      transaction() {
        const tx = { oncomplete: null, onerror: null, onabort: null, objectStore: (s) => makeStore(s) };
        queueMicrotask(() => tx.oncomplete?.());
        return tx;
      },
    };
  };

  const legacy = makeDb('ayurveda_study_db', { bookmarks: 'id', notes: 'id' });
  legacy._stores.get('bookmarks').data.set('CS.SU.1.1', { id: 'CS.SU.1.1', title_en: 'Dirgha' });
  legacy._stores.get('notes').data.set('CS.SU.1.1', { id: 'CS.SU.1.1', body: 'Kept safe!' });
  registry.set('ayurveda_study_db', legacy);

  const target = makeDb('ayurveda_db', {
    bookmarks: 'id', notes: 'id', recents: 'id', progress: 'chapterKey',
    translations_cache: 'cacheKey', settings: 'key',
    attempt_history: 'attempt_id', mistake_bank: 'question_id', sr_queue: 'question_id', mnemonics: 'id',
  });
  registry.set('ayurveda_db', target);

  globalThis.indexedDB = {
    databases: async () => [...registry.keys()].map((name) => ({ name, version: 2 })),
    open(name) {
      const req = { result: registry.get(name), onupgradeneeded: null, onsuccess: null, onerror: null };
      queueMicrotask(() => req.onsuccess?.());
      return req;
    },
    deleteDatabase(name) {
      deleted.push(name);
      registry.delete(name);
      const req = { onsuccess: null, onerror: null, onblocked: null };
      queueMicrotask(() => req.onsuccess?.());
      return req;
    },
  };

  const dbMod = await import('../assets/js/db.js');
  const res = await dbMod.migrateLegacyDb(target, 'ayurveda_study_db');
  assert.equal(res.migrated, true);
  assert.equal(res.copied, 2);
  assert.equal(target._stores.get('bookmarks').data.get('CS.SU.1.1').title_en, 'Dirgha');
  assert.equal(target._stores.get('notes').data.get('CS.SU.1.1').body, 'Kept safe!');
  assert.deepEqual(deleted, ['ayurveda_study_db']);
});

test('accessibility: dark ink #1C1917 on #E86A33 meets WCAG AA (>=4.5:1) with no white-on-accent rules', () => {
  const relLum = (hex) => {
    const n = parseInt(hex.slice(1), 16);
    const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
  };
  const ratio = (a, b) => {
    const la = relLum(a);
    const lb = relLum(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  };
  assert.ok(ratio('#1C1917', '#E86A33') >= 4.5, 'Dark ink on #E86A33 must pass AA');
  assert.ok(ratio('#B84718', '#FAF8F5') >= 4.5, 'Light --accent-text on #FAF8F5 must pass AA');
  assert.ok(ratio('#E86A33', '#121212') >= 4.5, 'Dark --accent-text on #121212 must pass AA');

  for (const rel of ['assets/css/app.css', 'assets/css/practice.css', 'assets/css/reading.css', 'offline.html']) {
    const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    const blocks = [...src.matchAll(/\{[^}]*background:\s*var\(--accent\)[^}]*\}/g)].map((m) => m[0]);
    for (const block of blocks) {
      assert.equal(/color:\s*#fff/i.test(block), false, `Found white text on --accent in ${rel}: ${block}`);
    }
  }
});

await testAsync('Q-Bank governance schema validates new fields and stays backward-compatible with legacy records', async () => {
  const { validateQBankShard } = await import('../scripts/validate-corpus.mjs');
  const { normalizeQuestionGovernance } = await import('../assets/js/exam-engine.js');

  const errors = [];
  const seen = new Map();
  validateQBankShard(
    {
      schema_version: '1.0.0',
      exam: 'aiapget',
      subject: 'gov-test',
      title: 'Governance Test',
      source_note: 'Unit test',
      verification_status: 'draft',
      questions: [
        {
          id: 'Q.TEST.GOV.1',
          exam_tracks: ['AIAPGET'],
          grantha: 'charaka',
          sthana: 'sutrasthana',
          adhyaya: 1,
          subject: 'gov-test',
          question_type: 'pyq',
          year: 2023,
          shloka_refs: [],
          prompt: 'Valid governed question?',
          options: ['A', 'B', 'C', 'D'],
          correct_index: 0,
          explanation: 'Test explanation',
          verification_status: 'draft',
          revision: 2,
          origin: 'human',
          status: 'reviewed',
          reviewer: 'Dr. Test',
          reviewed_at: '2026-12-25T00:00:00Z',
          source_ref: 'NSP 1941 p.12',
          language: 'hi',
          pyq_kind: 'recalled',
        },
        {
          id: 'Q.TEST.GOV.2',
          exam_tracks: ['AIAPGET'],
          grantha: 'charaka',
          sthana: 'sutrasthana',
          adhyaya: 1,
          subject: 'gov-test',
          question_type: 'direct_ref',
          shloka_refs: [],
          prompt: 'Unreviewed verified rejected?',
          options: ['A', 'B', 'C', 'D'],
          correct_index: 0,
          explanation: 'Should reject verified without reviewer/reviewed_at',
          verification_status: 'verified',
          status: 'verified',
          pyq_kind: 'invalid_kind',
        },
      ],
    },
    'gov-test',
    errors,
    seen,
    new Set(),
    new Set()
  );
  assert.ok(errors.some((e) => e.includes('requires non-empty reviewer and reviewed_at')));
  assert.ok(errors.some((e) => e.includes('invalid pyq_kind')));

  const normLegacyAi = normalizeQuestionGovernance({ verification_status: 'ai_assisted' });
  assert.equal(normLegacyAi.origin, 'ai_assisted');
  assert.equal(normLegacyAi.status, 'draft');
  assert.equal(normLegacyAi.revision, 1);
  assert.equal(normLegacyAi.language, 'en');
});

await testAsync('mock selection excludes disputed/retired, prefers verified->reviewed->draft, and flags unverified practice', async () => {
  const { filterQuestions, selectMockQuestions } = await import('../assets/js/exam-engine.js');
  const pool = [
    { id: 'Q.DRAF', status: 'draft', origin: 'human', exam_tracks: ['AIAPGET'] },
    { id: 'Q.REV', status: 'reviewed', origin: 'human', exam_tracks: ['AIAPGET'] },
    { id: 'Q.VER', status: 'verified', origin: 'human', exam_tracks: ['AIAPGET'] },
    { id: 'Q.DISP', status: 'disputed', origin: 'human', exam_tracks: ['AIAPGET'] },
    { id: 'Q.RET', status: 'retired', origin: 'human', exam_tracks: ['AIAPGET'] },
    { id: 'Q.AI', status: 'draft', origin: 'ai_assisted', exam_tracks: ['AIAPGET'] },
  ];

  const active = filterQuestions(pool, { examTrack: 'AIAPGET' });
  assert.equal(active.length, 4);
  assert.equal(active.some((q) => q.status === 'disputed' || q.status === 'retired'), false);

  const noAi = filterQuestions(pool, { examTrack: 'AIAPGET', excludeAiAssisted: true });
  assert.equal(noAi.length, 3);

  const only1 = selectMockQuestions(pool, 1);
  assert.equal(only1.questions[0].id, 'Q.VER');
  assert.equal(only1.isUnverifiedPractice, false);

  const top3 = selectMockQuestions(pool, 3);
  assert.equal(top3.questions[0].id, 'Q.VER');
  assert.equal(top3.questions[1].id, 'Q.REV');
  assert.ok(['Q.DRAF', 'Q.AI'].includes(top3.questions[2].id));
  assert.equal(top3.isUnverifiedPractice, true);
  assert.equal(top3.verifiedCount, 1);
  assert.equal(top3.nonVerifiedCount, 2);
});

await testAsync('SM-2 confidence mapping, same-day retry guard, exam-date cap, local day, and answer-key reset', async () => {
  const {
    deriveSm2Quality,
    computeAnswerKeySig,
    computeNextSm2,
    toLocalDayKey,
    DAY_MS,
  } = await import('../assets/js/exam-engine.js');

  assert.equal(deriveSm2Quality({ isCorrect: false, confidence: 'fast_sure' }), 2);
  assert.equal(deriveSm2Quality({ isCorrect: false, confidence: 'guess' }), 2);
  assert.equal(deriveSm2Quality({ isCorrect: true, confidence: 'guess' }), 3);
  assert.equal(deriveSm2Quality({ isCorrect: true, confidence: 'normal' }), 4);
  assert.equal(deriveSm2Quality({ isCorrect: true, confidence: 'fast_sure' }), 5);

  const localDay = new Date(2026, 11, 25, 10, 0, 0);
  const t0 = localDay.getTime();
  assert.equal(toLocalDayKey(t0), '2026-12-25');

  const sigV1 = computeAnswerKeySig({ correct_index: 1, revision: 1 });
  const sigV2 = computeAnswerKeySig({ correct_index: 2, revision: 2 });
  assert.notEqual(sigV1, sigV2);

  // First review on day 0
  const first = computeNextSm2(null, 4, t0, { answerKeySig: sigV1 });
  assert.equal(first.reps, 1);
  assert.equal(first.last_rep_day, '2026-12-25');

  // Same-day retry does NOT increment reps
  const sameDay = computeNextSm2(first, 5, t0 + 2 * 60 * 60 * 1000, { answerKeySig: sigV1 });
  assert.equal(sameDay.reps, 1, 'Same-day retry must not inflate reps');

  // Next day increments reps and sets interval to 6 days
  const nextDay = computeNextSm2(sameDay, 4, t0 + DAY_MS, { answerKeySig: sigV1 });
  assert.equal(nextDay.reps, 2);
  assert.equal(nextDay.interval_days, 6);

  // Exam date cap trims interval to target date
  const capped = computeNextSm2(nextDay, 5, t0 + 7 * DAY_MS, {
    answerKeySig: sigV1,
    examDate: '2027-01-05',
  });
  assert.equal(capped.capped_to_exam_date, true);
  assert.equal(toLocalDayKey(Date.parse(capped.due_at)), '2027-01-05');

  // Changed answer key resets card state cleanly
  const reset = computeNextSm2(capped, 4, t0 + 8 * DAY_MS, { answerKeySig: sigV2 });
  assert.equal(reset.key_reset, true);
  assert.equal(reset.reps, 1);
  assert.equal(reset.interval_days, 1);
  assert.equal(reset.lapses, 0);
  assert.equal(reset.answer_key_sig, sigV2);
});

await testAsync('Backup v3: UUID review_log, idempotent merge, tombstones, SM-2 rebuild, and legacy v1/v2 imports', async () => {
  installMemoryIndexedDB();
  const dbMod = await import('../assets/js/db.js');
  const engine = await import('../assets/js/exam-engine.js');
  await dbMod.wipeAllLocalData();

  const uuidRe = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  assert.ok(uuidRe.test(dbMod.makeUuid()), 'makeUuid must return UUID v4');

  const q = {
    id: 'Q.TEST.V3.1',
    grantha: 'charaka',
    sthana: 'sutrasthana',
    adhyaya: 1,
    subject: 'samhita-siddhanta',
    shloka_refs: ['CS.SU.1.41'],
    correct_index: 0,
    revision: 1,
  };
  const baseMs = Date.UTC(2026, 11, 10, 10, 0, 0);
  await dbMod.recordAttempt({
    question: q,
    selectedIndex: 0,
    marksDelta: 4,
    examMode: 'drill',
    examTrack: 'AIAPGET',
    confidence: 'normal',
    nowMs: baseMs,
  });
  await dbMod.recordAttempt({
    question: q,
    selectedIndex: 0,
    marksDelta: 4,
    examMode: 'drill',
    examTrack: 'AIAPGET',
    confidence: 'fast_sure',
    nowMs: baseMs + engine.DAY_MS,
  });

  const logs = await dbMod.getAll('review_log');
  assert.equal(logs.length, 2);
  assert.ok(logs.every((ev) => uuidRe.test(ev.event_id)), 'review_log event_id must be UUID v4');

  const shloka = {
    id: 'CS.SU.1.41',
    grantha: 'charaka',
    sthana: 'sutrasthana',
    adhyaya: 1,
    verse_number: '41',
    sanskrit_devanagari: 'हिताहितं सुखं दुःखम्',
  };
  await dbMod.toggleBookmark(shloka, { title_en: 'Dirgha' });
  const exported = await dbMod.exportBackup();
  assert.equal(exported.backup_version, 3);
  assert.equal(exported.data.review_log.length, 2);

  // Simulate stale/corrupted sr_queue inside backup — import MUST deterministically rebuild from review_log
  const tampered = structuredClone(exported);
  tampered.data.sr_queue = [{ question_id: q.id, reps: 99, interval_days: 999, ease_factor: 9.9, due_at: '2099-01-01T00:00:00.000Z' }];

  // Repeated merge imports must be idempotent (zero duplicate events)
  await dbMod.importBackup(tampered, { mode: 'merge' });
  await dbMod.importBackup(tampered, { mode: 'merge' });
  assert.equal((await dbMod.getAll('review_log')).length, 2, 'Idempotent merge must not duplicate review_log events');
  const rebuilt = await dbMod.getOne('sr_queue', q.id);
  assert.equal(rebuilt.reps, 2, 'SM-2 reps must rebuild deterministically from review_log');
  assert.equal(rebuilt.interval_days, 6, 'SM-2 interval_days must rebuild deterministically from review_log');

  // Tombstone beats older non-deleted bookmark (no resurrection on merge)
  const deletedNow = await dbMod.toggleBookmark(shloka, { title_en: 'Dirgha' });
  assert.equal(deletedNow, false);
  const bmTomb = await dbMod.getOne('bookmarks', shloka.id);
  assert.equal(bmTomb.deleted, true);

  // Re-importing older exported backup (where bookmark was active) must NOT resurrect it
  await dbMod.importBackup(exported, { mode: 'merge' });
  assert.equal((await dbMod.getOne('bookmarks', shloka.id)).deleted, true, 'Tombstone must prevent resurrection');
  assert.equal((await dbMod.getStorageStats()).bookmarks, 0);

  // Tombstone winning tie test on review_log event
  const tieEvent = structuredClone(logs[0]);
  tieEvent.deleted = true;
  const tiePayload = {
    ...exported,
    data: { ...exported.data, review_log: [tieEvent] },
  };
  await dbMod.importBackup(tiePayload, { mode: 'merge' });
  assert.equal((await dbMod.getOne('review_log', tieEvent.event_id)).deleted, true, 'Tombstone must win equal-timestamp tie');
  assert.equal((await dbMod.getOne('sr_queue', q.id)).reps, 1, 'Deleting first review event must rebuild reps to 1');

  // Legacy v2 backup containing an sr_queue row with NO review_log events must be preserved
  const v2Legacy = {
    app: 'ayurveda-pwa',
    backup_version: 2,
    exported_at: '2026-12-01T00:00:00.000Z',
    data: {
      bookmarks: [],
      notes: [],
      recents: [],
      progress: [],
      translations_cache: [],
      settings: [],
      attempt_history: [],
      mistake_bank: [],
      sr_queue: [
        { question_id: 'Q.LEGACY.ONLY', reps: 3, interval_days: 15, ease_factor: 2.5, due_at: '2026-12-30T00:00:00.000Z' },
      ],
      mnemonics: [],
    },
  };
  assert.equal(dbMod.validateBackupPayload(v2Legacy).ok, true);
  await dbMod.importBackup(v2Legacy, { mode: 'merge' });
  assert.equal((await dbMod.getOne('sr_queue', 'Q.LEGACY.ONLY')).reps, 3, 'Legacy v2 sr_queue without review_log must survive');
  assert.equal((await dbMod.getStorageStats()).reviewLog, 1, 'Active review_log count must exclude tombstone');
});

await testAsync('all 11 IndexedDB store counters survive reload/round-trip and AH.SU.1.1 stays draft', async () => {
  installMemoryIndexedDB();
  const dbMod = await import('../assets/js/db.js');
  await dbMod.wipeAllLocalData();

  const verse = {
    id: 'CS.SU.1.1',
    grantha: 'charaka',
    sthana: 'sutrasthana',
    adhyaya: 1,
    verse_number: '1',
    sanskrit_devanagari: 'अथातो दीर्घञ्जीवितीयमध्यायं व्याख्यास्यामः ॥',
  };
  await dbMod.toggleBookmark(verse, { title_en: 'Dirghanjivitiyadhyaya' });
  await dbMod.saveNote(verse, { title_en: 'Dirghanjivitiyadhyaya' }, 'Study note');
  await dbMod.recordRecent(verse, { title_en: 'Dirghanjivitiyadhyaya' });
  await dbMod.markChapterProgress('charaka', 'sutrasthana', 1, { readIds: ['CS.SU.1.1'], totalVerses: 6 });
  await dbMod.saveCachedTranslation('CS.SU.1.1', 'en', { text: 'Demo', source: 'BYO' });
  await dbMod.saveSetting('theme', 'dark');
  await dbMod.saveMnemonic({ targetType: 'shloka', targetId: 'CS.SU.1.1', body: 'MNEM-1', comparativeNote: '' });
  await dbMod.recordAttempt({
    question: {
      id: 'Q.AUDIT.1',
      grantha: 'charaka',
      sthana: 'sutrasthana',
      adhyaya: 1,
      subject: 'test',
      shloka_refs: ['CS.SU.1.1'],
      correct_index: 0,
    },
    selectedIndex: 1,
    marksDelta: -1,
    examMode: 'drill',
    examTrack: 'AIAPGET',
    nowMs: Date.UTC(2026, 11, 20, 12, 0, 0),
  });

  const before = await dbMod.getStorageStats();
  assert.deepEqual(
    {
      bookmarks: before.bookmarks,
      notes: before.notes,
      recents: before.recents,
      progress: before.progress,
      translations: before.translations,
      settings: before.settings,
      attempts: before.attempts,
      mistakesActive: before.mistakesActive,
      mistakesTotal: before.mistakesTotal,
      srTotal: before.srTotal,
      mnemonics: before.mnemonics,
      reviewLog: before.reviewLog,
    },
    {
      bookmarks: 1,
      notes: 1,
      recents: 1,
      progress: 1,
      translations: 1,
      settings: 1,
      attempts: 1,
      mistakesActive: 1,
      mistakesTotal: 1,
      srTotal: 1,
      mnemonics: 1,
      reviewLog: 1,
    }
  );

  // Soft-deleting mnemonic must drop active counter to 0 while keeping backup round-trip intact
  const backup = await dbMod.exportBackup();
  assert.equal(Object.keys(backup.data).length, 11);
  await dbMod.wipeAllLocalData();
  await dbMod.importBackup(backup, { mode: 'replace' });
  const after = await dbMod.getStorageStats();
  assert.deepEqual(after, before);

  await dbMod.saveMnemonic({ targetType: 'shloka', targetId: 'CS.SU.1.1', body: '', comparativeNote: '' });
  assert.equal((await dbMod.getStorageStats()).mnemonics, 0);

  // Verify Settings view exposes all 11 store counters
  const appJs = fs.readFileSync(path.join(ROOT, 'assets/js/app.js'), 'utf8');
  for (const label of [
    'Bookmarks',
    'Study Notes',
    'Recent Shlokas',
    'Tracked Chapters',
    'Local Translations',
    'Settings',
    'Attempts',
    'Active Mistakes',
    'Revision due',
    'Mnemonics',
    'Review Log',
  ]) {
    assert.ok(appJs.includes(`>${label}<`), `Missing Settings counter label: ${label}`);
  }

  // AH.SU.1.1 sample placeholder translation was removed when the complete
  // chapter landed (batch 58); the verse itself stays draft.
  const ah1 = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'data/samhita/ashtanga-hridaya/sutrasthana/chapter-01.json'), 'utf8')
  );
  const v1 = ah1.shlokas.find((s) => s.id === 'AH.SU.1.1');
  assert.equal(v1?.verification_status, 'draft');
  assert.ok(!/Phase 2 schema demo/i.test(v1?.translations?.en?.text || ''));
});

await testAsync('PYQ/tika JSON & CSV templates validate cleanly and scoped --strict-verified gates promoted paths', async () => {
  const { validateQBankShard, validateCorpus } = await import('../scripts/validate-corpus.mjs');
  const { parseCsv, csvRowToQuestion } = await import('../scripts/import-qbank.mjs');

  const knownShlokas = new Set(['CS.SU.1.41']);
  const loadedChapters = new Set(['CS.SU.1']);

  // JSON template validates cleanly as draft
  const jsonTpl = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/templates/pyq-tika-template.json'), 'utf8'));
  const jErr = [];
  validateQBankShard(jsonTpl, 'json-template', jErr, new Map(), knownShlokas, loadedChapters);
  assert.deepEqual(jErr, [], `JSON template errors: ${jErr.join('; ')}`);
  assert.equal(jsonTpl.questions[0].status, 'draft');

  // CSV template parses and validates cleanly as draft
  const csvRaw = fs.readFileSync(path.join(ROOT, 'data/templates/pyq-tika-template.csv'), 'utf8');
  const rows = parseCsv(csvRaw);
  assert.equal(rows.length, 1);
  const cShard = {
    schema_version: '1.0.0',
    exam: 'aiapget',
    subject: 'template-example',
    title: 'CSV Template',
    source_note: 'Template only',
    verification_status: 'draft',
    questions: rows.map(csvRowToQuestion),
  };
  const cErr = [];
  validateQBankShard(cShard, 'csv-template', cErr, new Map(), knownShlokas, loadedChapters);
  assert.deepEqual(cErr, [], `CSV template errors: ${cErr.join('; ')}`);
  assert.deepEqual(cShard.questions[0].shloka_refs, ['CS.SU.1.41']);

  // Scoped --strict-verified catches draft verses inside promoted chapter path
  const scopedFail = validateCorpus({
    rootDir: ROOT,
    strictVerified: true,
    strictPaths: ['data/samhita/charaka/sutrasthana/chapter-01.json'],
  });
  assert.equal(scopedFail.ok, false);
  assert.ok(scopedFail.errors.some((e) => e.includes('CS.SU.1.1') && e.includes('draft')));

  // Scoped --strict-verified catches unknown promoted paths
  const unknownPath = validateCorpus({
    rootDir: ROOT,
    strictVerified: true,
    strictPaths: ['data/samhita/charaka/sutrasthana/chapter-99.json'],
  });
  assert.equal(unknownPath.ok, false);
  assert.ok(unknownPath.errors.some((e) => e.includes('not found in manifest.json')));

  // Global --strict-verified still rejects draft corpus & Q-Bank
  const globalStrict = validateCorpus({ rootDir: ROOT, strictVerified: true });
  assert.equal(globalStrict.ok, false);
});

test('docs/android-corpus-contract.md maintains v3 review_log, scoring_rule_json, and governance parity', () => {
  const doc = fs.readFileSync(path.join(ROOT, 'docs/android-corpus-contract.md'), 'utf8');
  for (const token of [
    '"backup_version": 3',
    'ReviewLogEntity',
    'review_log',
    'scoring_rule_json',
    'val marksDelta: Double',
    'answer_key_sig',
    'last_rep_day',
    'capped_to_exam_date',
    'pyq_kind',
    'source_ref',
    'reviewed_at',
    'val deleted: Boolean = false',
    'rebuildSrQueueFromReviewLog',
    'unverified practice',
  ]) {
    assert.ok(doc.includes(token), `Android contract missing parity token: ${token}`);
  }
});

test('tiered manifest defines active brihat_trayi / laghu_trayi (Madhava+Sharangadhara) / other_samhita (Bhela) with zero fabricated verses', () => {
  const m = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/manifest.json'), 'utf8'));
  assert.ok(Array.isArray(m.tiers), 'manifest.tiers must exist');
  const byId = new Map(m.tiers.map((t) => [t.id, t]));
  assert.equal(byId.get('brihat_trayi')?.status, 'active');
  assert.equal(byId.get('laghu_trayi')?.status, 'active');
  assert.equal(byId.get('other_samhita')?.status, 'active');
  assert.ok(byId.get('laghu_trayi').note.includes('full Bhavaprakasha'));
  assert.ok(byId.get('other_samhita').note.includes('Planned / Not yet bundled'));

  const laghuIds = byId.get('laghu_trayi').works.map((w) => w.id);
  assert.deepEqual(laghuIds, ['madhava-nidana', 'bhavaprakasha', 'sharangadhara']);
  const otherIds = byId.get('other_samhita').works.map((w) => w.id);
  assert.deepEqual(otherIds, ['kashyapa', 'bhela', 'harita', 'yogaratnakara', 'bhaishajya-ratnavali', 'chakradatta', 'siddhayoga', 'rasa-ratna-samuccaya', 'rasarnava', 'rasaratnakara', 'rasa-hridaya-tantra', 'kalyanakaraka', 'ayurvedasutram', 'raja-nighantu', 'dhanvantari-nighantu', 'madanapala-nighantu', 'ashtanga-nighantu']);
  assert.ok(fs.existsSync(path.join(ROOT, 'data/samhita/madhava-nidana/nidanasthana/chapter-70.json')), 'Madhava Nidana index chapter must be bundled');
  assert.ok(fs.existsSync(path.join(ROOT, 'data/samhita/sharangadhara/uttarakhanda/chapter-13.json')), 'Sharangadhara Uttarakhanda 13 must be bundled');
  assert.ok(fs.existsSync(path.join(ROOT, 'data/samhita/bhavaprakasha/nighantu/chapter-24.json')), 'Bhavaprakasha Nighantu varga 24 must be bundled');

  const appJs = fs.readFileSync(path.join(ROOT, 'assets/js/app.js'), 'utf8');
  assert.ok(appJs.includes('Saṁhitās &amp; Nighaṇṭus'));
  assert.ok(appJs.includes('renderYouHubGridHtml') && !appJs.includes('About &amp; planned texts'));
  assert.ok(appJs.includes('Cache Sthana Offline') && appJs.includes('APP_VERSION'));
});

await testAsync('staging-to-draft pipeline normalizes NFC, flags issues, extracts XML stub, forces draft, and protects verified files', async () => {
  const os = await import('node:os');
  const {
    normalizeDevanagariText,
    extractXmlVersesStub,
    buildDraftChapter,
    existingChapterHasVerified,
  } = await import('../scripts/stage-to-draft.mjs');

  // NFD -> NFC + BOM strip
  const nfd = '\uFEFF' + 'अथातः'.normalize('NFD') + '  \r\n';
  assert.equal(normalizeDevanagariText(nfd), 'अथातः'.normalize('NFC'));

  // XML stub extraction
  const xml = '<text><lg n="1"><l>रागादिरोगान्</l><l>नमोऽस्तु तस्मै ॥</l></lg><verse n="3">आयुः कामयमानेन</verse></text>';
  const extracted = extractXmlVersesStub(xml);
  assert.equal(extracted.length, 2);
  assert.equal(extracted[0].verse_number, '1');
  assert.equal(extracted[1].verse_number, '3');

  // Force draft status even when input tries to pass "verified" + flag OCR/gap/missing danda
  const { chapter, flagReport } = buildDraftChapter({
    rows: [
      { verse_number: '1', sanskrit_devanagari: 'आयुर्वेदः ?? abc', verification_status: 'verified' },
      { verse_number: '3', sanskrit_devanagari: 'ाbroken conjunct', verification_status: 'verified' },
    ],
    grantha: 'charaka',
    granthaCode: 'CS',
    sthana: 'sutrasthana',
    sthanaCode: 'SU',
    adhyaya: 3,
    titleEn: 'Test Stage',
    titleSanskrit: 'परीक्षा',
    sourceEdition: 'OCR test',
  });
  assert.equal(chapter.verification_status, 'draft');
  assert.ok(chapter.shlokas.every((s) => s.verification_status === 'draft'));
  assert.equal(flagReport.length, 2);
  assert.ok(flagReport[0].warnings.some((w) => w.includes('repeated "?"')));
  assert.ok(flagReport[0].warnings.some((w) => w.includes('mixed Latin')));
  assert.ok(flagReport[1].warnings.some((w) => w.includes('numbering gap')));
  assert.ok(flagReport[1].warnings.some((w) => w.includes('leading combining')));

  // Protect existing verified chapter files from overwrite
  const tmpFile = path.join(os.tmpdir(), `ayurveda-verified-guard-${Date.now()}.json`);
  try {
    fs.writeFileSync(tmpFile, JSON.stringify({ verification_status: 'draft', shlokas: [{ verification_status: 'verified' }] }));
    assert.equal(existingChapterHasVerified(tmpFile), true);
  } finally {
    fs.rmSync(tmpFile, { force: true });
  }

  // .gitignore and deploy-pages.yml keep raw PDFs/XMLs/staging out of repo & Pages
  const gi = fs.readFileSync(path.join(ROOT, '.gitignore'), 'utf8');
  assert.ok(gi.includes('staging/raw/') && gi.includes('data/**/*.pdf') && gi.includes('data/**/*.xml'));
  const deployYml = fs.readFileSync(path.join(ROOT, '.github/workflows/deploy-pages.yml'), 'utf8');
  assert.ok(deployYml.includes('test ! -e _site/staging') && deployYml.includes('test -d _site/data/qbank'));
});

await test('v2.6.1 QA: diacritic-insensitive search, cold-load guards, summary clarity, scroll reset, and SW hardening', async () => {
  const { buildSthanaIndex, searchSthanaIndex, highlightMatch, foldDiacritics } = await import('../assets/js/search.js');
  assert.equal(foldDiacritics('dīrghañjīvitīya'), 'dirghanjivitiya');
  assert.equal(foldDiacritics('suśruta'), 'susruta');
  assert.equal(foldDiacritics('आयुर्वेदः'), 'आयुर्वेदः');

  const idx = buildSthanaIndex([
    {
      title_en: 'Dīrghañjīvitīya Adhyāya',
      title_sanskrit: 'दीर्घञ्जीवितीय अध्यायः',
      shlokas: [
        {
          id: 'CS.SU.1.1',
          grantha: 'charaka',
          sthana: 'sutrasthana',
          adhyaya: 1,
          verse_number: '1',
          sanskrit_devanagari: 'अथातो दीर्घञ्जीवितीयमध्यायं व्याख्यास्यामः।',
          transliteration: 'athāto dīrghañjīvitīyam adhyāyaṃ vyākhyāsyāmaḥ',
          notes: 'Suśruta parallel <check>',
        },
      ],
    },
  ]);

  assert.equal(searchSthanaIndex(idx, 'dirgha').length, 1);
  assert.equal(searchSthanaIndex(idx, 'dirghanjivitiya').length, 1);
  assert.equal(searchSthanaIndex(idx, 'susruta').length, 1);
  assert.equal(searchSthanaIndex(idx, 'आयुर्वेदः').length, 0);
  assert.equal(searchSthanaIndex(idx, 'दीर्घञ्जीवितीय').length, 1);
  assert.equal(highlightMatch('athāto dīrghañjīvitīyam', 'dirgha'), 'athāto <mark>dīrgha</mark>ñjīvitīyam');
  assert.ok(!highlightMatch('<script>alert(1)</script> dīrgha', 'dirgha').includes('<script>'));

  const appSrc = fs.readFileSync(path.join(ROOT, 'assets/js/app.js'), 'utf8');
  assert.ok(appSrc.includes('activeRenderToken'), 'app.js should guard async cold-load renders');
  const searchCacheSrc = fs.readFileSync(path.join(ROOT, 'assets/js/search-cache.js'), 'utf8');
  assert.ok(
    appSrc.includes('sthanaSearchCache.getOrBuild') && searchCacheSrc.includes('inFlight'),
    'sthana search should serialize cold-load indexing'
  );
  assert.ok(appSrc.includes('Indexing ${done}/${count} chapter(s)…'), 'search should show progress while indexing');
  assert.ok(appSrc.includes('forceCompleted: !already'), 'Mark Chapter Read toggle should support unmarking');
  assert.ok(appSrc.includes('state.progress.set(updated.chapterKey, updated)'), 'scroll observer should sync in-memory progress');
  assert.ok(appSrc.includes("readCount > 0 ? `${readCount}/${meta.verse_count}`"), 'chapter row should show live verse read count');

  const pSrc = fs.readFileSync(path.join(ROOT, 'assets/js/practice-ui.js'), 'utf8');
  assert.ok(!pSrc.includes('Net Mark Impact'), 'contradictory Net Mark Impact label must be replaced');
  assert.ok(pSrc.includes('Marked Guess Impact'), 'summary should label review-marked guess impact clearly');
  assert.ok((pSrc.match(/window\.scrollTo\(\{ top: 0, behavior: 'instant' \}\);/g) || []).length >= 5, 'quiz navigation should reset scroll on prev/next/palette');

  const swSrc = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  assert.match(swSrc, /const APP_VERSION = '\d+\.\d+\.\d+';/, 'sw.js should declare a semver APP_VERSION');
  assert.ok(!swSrc.includes("const APP_VERSION = '2.6.0';"), 'APP_VERSION must be bumped past 2.6.0');
  assert.ok(swSrc.includes("cache: 'reload'"), 'SW install should bypass HTTP cache');
  assert.ok(swSrc.includes("cache: 'no-store'"), 'manifests should bypass stale HTTP cache');
  assert.ok(swSrc.includes('pruneSupersededVersionedEntries'), 'SW should prune superseded ?sha= entries');
  assert.ok(!swSrc.includes('cache.addAll(urls)'), 'SW must keep corpus caching lazy (not precache all 259 chapters)');

  const regSrc = fs.readFileSync(path.join(ROOT, 'assets/js/sw-register.js'), 'utf8');
  assert.ok(regSrc.includes('hadController'), 'sw-register should avoid surprise reload on first install');
  assert.ok(regSrc.includes('reg.update()'), 'sw-register should check for updates on visibility/online');
});

await test('v2.7.1: locked Ayurveda/आयुर्वेदोऽमृतानाम् header, minimal UI drawers, and guarded CS.SU.2.15 migration', async () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.ok(!html.includes('brand-sub'), 'topbar should not show Samhita & Exam pill');
  assert.ok(html.includes('<title>Ayurveda</title>'));

  const appSrc = fs.readFileSync(path.join(ROOT, 'assets/js/app.js'), 'utf8');
  assert.ok(!appSrc.includes('class="page-title home-title"'), 'Redundant mid-page Ayurveda hero must be removed');
  assert.ok(!appSrc.includes('Original Text First · Exam Prep Ready'), 'launch eyebrow blurb should be removed');
  assert.ok(appSrc.includes('verse-detail-buttons') && appSrc.includes('openVerseInfoSheet'), 'per-verse details behind clear buttons + info sheet');
  assert.ok(!appSrc.includes('About &amp; planned texts') && appSrc.includes('renderYouHubGridHtml'), 'stale planned texts accordion replaced by You hub tiles');

  const pSrc = fs.readFileSync(path.join(ROOT, 'assets/js/practice-ui.js'), 'utf8');
  assert.ok(!pSrc.includes('AyurQuest Engine'), 'Practice hero should remove internal engine eyebrow');
  assert.ok(!pSrc.includes('strictly stored in local IndexedDB'), 'Practice hero should remove IndexedDB jargon');

  const dbMod = await import('../assets/js/db.js');
  assert.equal(dbMod.isLegacyPre240Backup({ backup_version: 1 }), true);
  assert.equal(dbMod.isLegacyPre240Backup({ backup_version: 2, app_version: '1.3.0' }), true);
  assert.equal(dbMod.isLegacyPre240Backup({ backup_version: 3, app_version: '2.3.9' }), true);
  assert.equal(dbMod.isLegacyPre240Backup({ backup_version: 3, app_version: '2.4.0' }), false);
  assert.equal(dbMod.isLegacyPre240Backup({ backup_version: 3, app_version: '2.5.0' }), false);
  assert.equal(dbMod.isLegacyPre240Backup({ backup_version: 3, app_version: '2.7.1' }), false);

  await dbMod.wipeAllLocalData();

  // 1) Pre-2.4.0 legacy backup migrates CS.SU.2.15 -> CS.SU.2.16
  await dbMod.importBackup(
    {
      app: 'ayurveda-pwa',
      backup_version: 1,
      exported_at: '2026-12-20T00:00:00.000Z',
      data: {
        bookmarks: [{ id: 'CS.SU.2.15', grantha: 'charaka', sthana: 'sutrasthana', adhyaya: 2, verse_number: '15', title_en: 'Apamarga', excerpt: 'mātrā', created_at: '2026-12-20T00:00:00.000Z' }],
        notes: [{ id: 'CS.SU.2.15', grantha: 'charaka', sthana: 'sutrasthana', adhyaya: 2, verse_number: '15', body: 'legacy yukti note', updated_at: '2026-12-20T00:00:00.000Z' }],
        recents: [],
        progress: [],
        translations_cache: [],
        settings: [],
      },
    },
    { mode: 'replace' }
  );
  assert.equal(await dbMod.getOne('bookmarks', 'CS.SU.2.15'), undefined);
  assert.equal((await dbMod.getOne('bookmarks', 'CS.SU.2.16'))?.verse_number, '16');
  assert.equal((await dbMod.getOne('notes', 'CS.SU.2.16'))?.body, 'legacy yukti note');

  // 2) v2.4.0+ / v2.7.1 backup preserves real CS.SU.2.15 (pañcakarmāṇi) untouched
  await dbMod.importBackup(
    {
      app: 'ayurveda-pwa',
      app_version: '2.7.1',
      backup_version: 3,
      exported_at: '2026-12-25T10:00:00.000Z',
      data: {
        bookmarks: [{ id: 'CS.SU.2.15', grantha: 'charaka', sthana: 'sutrasthana', adhyaya: 2, verse_number: '15', title_en: 'Apamarga', excerpt: 'pañcakarmāṇi', created_at: '2026-12-25T10:00:00.000Z' }],
        notes: [{ id: 'CS.SU.2.15', grantha: 'charaka', sthana: 'sutrasthana', adhyaya: 2, verse_number: '15', body: 'real 2.15 note', updated_at: '2026-12-25T10:00:00.000Z' }],
        recents: [],
        progress: [],
        translations_cache: [],
        settings: [],
      },
    },
    { mode: 'replace' }
  );
  assert.equal((await dbMod.getOne('bookmarks', 'CS.SU.2.15'))?.excerpt, 'pañcakarmāṇi');
  assert.equal((await dbMod.getOne('notes', 'CS.SU.2.15'))?.body, 'real 2.15 note');
  assert.equal(await dbMod.getOne('bookmarks', 'CS.SU.2.16'), undefined);

  // 3) Unscoped migrateVerseIdsInDb() is a safe no-op on modern DBs
  const noopRes = await dbMod.migrateVerseIdsInDb();
  assert.equal(noopRes.skipped, true);
  assert.equal((await dbMod.getOne('bookmarks', 'CS.SU.2.15'))?.excerpt, 'pañcakarmāṇi');

  // 4) exportBackup stamps aligned app_version 3.50.42 (>= 2.4.0)
  const exp = await dbMod.exportBackup();
  assert.equal(exp.app_version, '3.50.42');
});

await test('v3.2.0 PYQ schema v2: nullable/modern grantha, pyq_occurrences[], and disputed/retired default exclusion', async () => {
  const schema = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/schema/qbank.schema.json'), 'utf8'));
  const qp = schema.properties.questions.items.properties;
  assert.ok(qp.grantha.enum.includes('modern') && qp.grantha.enum.includes(null));
  assert.deepEqual(qp.sthana.type, ['string', 'null']);
  assert.deepEqual(qp.adhyaya.type, ['integer', 'null']);
  assert.ok(qp.pyq_occurrences && qp.pyq_occurrences.type === 'array');

  const { validateQBankShard } = await import('../scripts/validate-corpus.mjs');
  const validModern = {
    schema_version: '1.0.0',
    exam: 'aiapget',
    subject: 'psm-modern',
    title: 'Modern PYQ Test',
    source_note: 'unit test',
    verification_status: 'draft',
    questions: [
      {
        id: 'Q.AIAPGET.2021.TEST01',
        exam_tracks: ['AIAPGET'],
        grantha: 'modern',
        sthana: null,
        adhyaya: null,
        subject: 'PSM / Modern Medicine',
        question_type: 'pyq',
        year: 2021,
        shloka_refs: [],
        prompt: 'Synthetic test question for schema validation only.',
        options: ['A', 'B', 'C', 'D'],
        correct_index: 0,
        explanation: 'Schema test rationale.',
        verification_status: 'draft',
        origin: 'human',
        status: 'draft',
        pyq_occurrences: [
          { exam: 'AIAPGET', year: 2021, paper: 'AIAPGET-2021', q_no: 1, kind: 'official', source_ref: 'https://nta.ac.in' },
          { exam: 'UPSC', year: 2024, kind: 'official', source_ref: 'https://upsc.gov.in' },
        ],
      },
      {
        id: 'Q.AIAPGET.2021.DROP01',
        exam_tracks: ['AIAPGET'],
        grantha: null,
        sthana: null,
        adhyaya: null,
        subject: 'PSM / Modern Medicine',
        question_type: 'pyq',
        year: 2021,
        shloka_refs: [],
        prompt: 'Synthetic dropped question.',
        options: ['A', 'B', 'C', 'D'],
        correct_index: 1,
        explanation: 'Dropped by conducting body.',
        verification_status: 'draft',
        status: 'disputed',
      },
    ],
  };
  const errsOk = [];
  validateQBankShard(validModern, 'test-modern', errsOk, new Map(), new Set(), new Set());
  assert.equal(errsOk.length, 0, errsOk.join('; '));

  // Invalid classical grantha with null sthana must fail
  const badClassical = JSON.parse(JSON.stringify(validModern));
  badClassical.questions = [{ ...badClassical.questions[0], id: 'Q.AIAPGET.2021.BAD01', grantha: 'charaka', sthana: null, adhyaya: null }];
  const errsBad1 = [];
  validateQBankShard(badClassical, 'test-bad-classical', errsBad1, new Map(), new Set(), new Set());
  assert.ok(errsBad1.some((e) => e.includes('sthana is required')), errsBad1.join('; '));

  // Invalid pyq_occurrences kind must fail
  const badOcc = JSON.parse(JSON.stringify(validModern));
  badOcc.questions = [{ ...badOcc.questions[0], id: 'Q.AIAPGET.2021.BAD02', pyq_occurrences: [{ exam: 'AIAPGET', year: 2021, kind: 'rumor' }] }];
  const errsBad2 = [];
  validateQBankShard(badOcc, 'test-bad-occ', errsBad2, new Map(), new Set(), new Set());
  assert.ok(errsBad2.some((e) => e.includes('invalid kind')), errsBad2.join('; '));

  // filterQuestions matches pyq_occurrences[] and excludes disputed/retired by default
  const { filterQuestions, selectMockQuestions } = await import('../assets/js/exam-engine.js');
  const pool = validModern.questions;
  assert.equal(filterQuestions(pool, { onlyPyq: true, year: 2024 }).length, 1);
  assert.equal(filterQuestions(pool, { examTrack: 'UPSC' }).length, 1);
  assert.equal(filterQuestions(pool, {}).length, 1, 'disputed question must be excluded by default');
  assert.equal(filterQuestions(pool, { includeDisputedRetired: true }).length, 2);
  assert.equal(selectMockQuestions(pool, 5).questions.length, 1, 'mock selection must exclude disputed');
});

await test('Milestone 1: sw-register handles readyState=complete and pending load, registering once', async () => {
  const { registerServiceWorker } = await import('../assets/js/sw-register.js');

  const createEmitter = () => {
    const map = new Map();
    const optsMap = new Map();
    return {
      addEventListener(type, fn, opts) {
        if (!map.has(type)) map.set(type, []);
        map.get(type).push(fn);
        if (opts) optsMap.set(fn, opts);
      },
      async dispatch(type) {
        for (const fn of [...(map.get(type) || [])]) {
          if (optsMap.get(fn)?.once) {
            map.set(type, map.get(type).filter((h) => h !== fn));
          }
          await fn();
        }
      },
      listenerOptions(type) {
        return (map.get(type) || []).map((fn) => optsMap.get(fn) || null);
      },
    };
  };

  const withGlobals = async (mocks, fn) => {
    const keys = ['window', 'document', 'location', 'navigator'];
    const saved = keys.map((k) => [k, Object.getOwnPropertyDescriptor(globalThis, k)]);
    try {
      for (const k of keys) {
        Object.defineProperty(globalThis, k, {
          value: mocks[k],
          configurable: true,
          writable: true,
        });
      }
      await fn();
    } finally {
      for (const [k, desc] of saved) {
        if (desc) Object.defineProperty(globalThis, k, desc);
        else delete globalThis[k];
      }
    }
  };

  // Case 1: document.readyState === 'complete' registers immediately and only once
  {
    const winEm = createEmitter();
    const docEm = createEmitter();
    const swEm = createEmitter();
    const regEm = createEmitter();
    const registerCalls = [];
    let updateCalls = 0;
    let reloadCalls = 0;
    const readyWorkers = [];

    const waitingWorker = { id: 'waiting-v2' };
    const installingWorker = {
      state: 'installing',
      ...createEmitter(),
    };
    const reg = {
      waiting: waitingWorker,
      installing: installingWorker,
      update: async () => { updateCalls += 1; },
      addEventListener: regEm.addEventListener.bind(regEm),
    };
    const mockSw = {
      controller: { id: 'ctrl-v1' },
      register: async (url, opts) => {
        registerCalls.push({ url, opts });
        return reg;
      },
      addEventListener: swEm.addEventListener.bind(swEm),
    };

    await withGlobals(
      {
        window: {
          addEventListener: winEm.addEventListener.bind(winEm),
          location: { reload: () => { reloadCalls += 1; } },
        },
        document: {
          readyState: 'complete',
          visibilityState: 'visible',
          addEventListener: docEm.addEventListener.bind(docEm),
        },
        location: { protocol: 'https:', hostname: 'example.github.io' },
        navigator: { serviceWorker: mockSw, onLine: true },
      },
      async () => {
        await registerServiceWorker({ onUpdateReady: (w) => readyWorkers.push(w) });
        await registerServiceWorker({ onUpdateReady: (w) => readyWorkers.push(w) });
        await winEm.dispatch('load');

        assert.equal(registerCalls.length, 1, 'should register exactly once when already complete');
        assert.equal(registerCalls[0].url, './sw.js', 'must use relative ./sw.js');
        assert.deepEqual(registerCalls[0].opts, { scope: './' }, 'must use relative ./ scope');
        assert.deepEqual(readyWorkers, [waitingWorker], 'should notify existing waiting worker');

        await regEm.dispatch('updatefound');
        installingWorker.state = 'installed';
        await installingWorker.dispatch('statechange');
        assert.equal(readyWorkers.length, 2, 'should notify newly installed worker when controlled');

        await docEm.dispatch('visibilitychange');
        await winEm.dispatch('online');
        assert.equal(updateCalls, 2, 'should check for updates on visibilitychange and online');

        await swEm.dispatch('controllerchange');
        await swEm.dispatch('controllerchange');
        assert.equal(reloadCalls, 1, 'should reload exactly once on controllerchange');
      }
    );
  }

  // Case 2: pending load defers registration until load fires and skips reload on first install
  {
    const winEm = createEmitter();
    const docEm = createEmitter();
    const swEm = createEmitter();
    const regEm = createEmitter();
    const registerCalls = [];
    let reloadCalls = 0;
    const readyWorkers = [];

    const mockSw = {
      controller: null,
      register: async (url, opts) => {
        registerCalls.push({ url, opts });
        return {
          waiting: null,
          installing: null,
          update: async () => {},
          addEventListener: regEm.addEventListener.bind(regEm),
        };
      },
      addEventListener: swEm.addEventListener.bind(swEm),
    };

    await withGlobals(
      {
        window: {
          addEventListener: winEm.addEventListener.bind(winEm),
          location: { reload: () => { reloadCalls += 1; } },
        },
        document: {
          readyState: 'loading',
          visibilityState: 'visible',
          addEventListener: docEm.addEventListener.bind(docEm),
        },
        location: { protocol: 'http:', hostname: '127.0.0.1' },
        navigator: { serviceWorker: mockSw, onLine: true },
      },
      async () => {
        registerServiceWorker({ onUpdateReady: (w) => readyWorkers.push(w) });
        assert.equal(registerCalls.length, 0, 'should wait for load when readyState is loading');
        assert.equal(winEm.listenerOptions('load')[0]?.once, true, 'load listener should use once: true');

        await winEm.dispatch('load');
        await winEm.dispatch('load');
        assert.equal(registerCalls.length, 1, 'should register once when load fires');
        assert.equal(registerCalls[0].url, './sw.js');
        assert.deepEqual(registerCalls[0].opts, { scope: './' });

        await swEm.dispatch('controllerchange');
        assert.equal(reloadCalls, 0, 'should not reload on first install (hadController=false)');
        assert.equal(readyWorkers.length, 0);
      }
    );
  }
});

await test('Milestone 1: validate-corpus.yml runs node --check per file and fails on later syntax errors', () => {
  const wfPath = path.join(ROOT, '.github/workflows/validate-corpus.yml');
  const wf = fs.readFileSync(wfPath, 'utf8');
  const match = wf.match(/- name: Check JS module syntax\n\s+run: \|\n([\s\S]*?)(?=\n\s+- name:|\n*$)/);
  assert.ok(match, 'validate-corpus.yml must contain multi-line "Check JS module syntax" run block');

  const lines = match[1].split('\n');
  const minIndent = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^\s*/)[0].length));
  const script = lines.map((l) => l.slice(minIndent)).join('\n');

  assert.ok(script.includes('for f in assets/js/*.js scripts/*.mjs sw.js tests/run-tests.mjs; do'), 'must loop over intended JS/MJS targets');
  assert.ok(script.includes('node --check "$f"'), 'must pass one file per node --check invocation');
  assert.ok(!/node --check\s+assets\/js\/\*\.js\s+scripts\//.test(script), 'must not pass multiple globs to a single node --check');

  // Execute the actual workflow script on the repository (offline)
  const okRun = spawnSync('bash', ['-c', script], { cwd: ROOT, encoding: 'utf8' });
  assert.equal(okRun.status, 0, `workflow syntax script failed: ${okRun.stderr || okRun.stdout}`);

  const expectedFiles = [
    ...fs.readdirSync(path.join(ROOT, 'assets/js')).filter((n) => n.endsWith('.js')).map((n) => `assets/js/${n}`),
    ...fs.readdirSync(path.join(ROOT, 'scripts')).filter((n) => n.endsWith('.mjs')).map((n) => `scripts/${n}`),
    'sw.js',
    'tests/run-tests.mjs',
  ];
  for (const rel of expectedFiles) {
    assert.ok(okRun.stdout.includes(`Checking ${rel}`), `workflow syntax loop skipped ${rel}`);
  }

  // Execute the exact workflow script in a temp dir where a SECOND file has a syntax error
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ayurveda-syntax-ci-'));
  try {
    fs.mkdirSync(path.join(tmpDir, 'assets/js'), { recursive: true });
    fs.mkdirSync(path.join(tmpDir, 'scripts'), { recursive: true });
    fs.mkdirSync(path.join(tmpDir, 'tests'), { recursive: true });
    // Match repo package.json so Node 22 --check strictly parses ESM .js files
    fs.writeFileSync(path.join(tmpDir, 'package.json'), JSON.stringify({ type: 'module' }));
    fs.writeFileSync(path.join(tmpDir, 'assets/js/a-valid.js'), 'export const ok = 1;\n');
    fs.writeFileSync(path.join(tmpDir, 'assets/js/b-broken.js'), 'export const bad = (\n');
    fs.writeFileSync(path.join(tmpDir, 'scripts/s-valid.mjs'), 'export const s = 1;\n');
    fs.writeFileSync(path.join(tmpDir, 'sw.js'), 'const v = 1;\n');
    fs.writeFileSync(path.join(tmpDir, 'tests/run-tests.mjs'), 'export const t = 1;\n');

    const failRun = spawnSync('bash', ['-c', script], { cwd: tmpDir, encoding: 'utf8' });
    assert.notEqual(failRun.status, 0, 'loop must fail when second file has a syntax error');
    assert.ok(
      (failRun.stdout + failRun.stderr).includes('b-broken.js'),
      `expected failure output to reference b-broken.js, got: ${failRun.stdout + failRun.stderr}`
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

await test('Milestone 2: importBackup(merge) enforces LWW timestamps across all 7 non-tombstone stores', async () => {
  const dbMod = await import('../assets/js/db.js');
  await dbMod.wipeAllLocalData();

  const older = '2026-12-20T00:00:00.000Z';
  const newer = '2026-12-25T12:00:00.000Z';
  const newest = '2026-12-26T08:00:00.000Z';

  // Seed newer local records across all 7 previously unguarded stores
  await dbMod.putOne('attempt_history', {
    attempt_id: 'ATT-1',
    question_id: 'Q1',
    selected_index: 1,
    is_correct: true,
    attempted_at: newer,
  });
  await dbMod.putOne('mistake_bank', {
    question_id: 'Q1',
    status: 'mastered',
    retry_count: 3,
    wrong_count: 1,
    last_attempted_at: newer,
    updated_at: newer,
  });
  await dbMod.putOne('sr_queue', {
    question_id: 'Q1',
    reps: 5,
    interval_days: 156,
    ease_factor: 2.5,
    due_at: '2027-05-30T00:00:00.000Z',
    last_reviewed_at: newer,
  });
  await dbMod.putOne('progress', {
    chapterKey: 'charaka/sutrasthana/1',
    read_ids: ['CS.SU.1.1', 'CS.SU.1.2'],
    completed: true,
    updated_at: newer,
  });
  await dbMod.putOne('recents', {
    id: 'CS.SU.1.2',
    excerpt: 'local newer recent',
    viewed_at: newer,
  });
  await dbMod.putOne('translations_cache', {
    cacheKey: 'CS.SU.1.1::en',
    shloka_id: 'CS.SU.1.1',
    lang: 'en',
    text: 'local newer translation',
    updated_at: newer,
  });
  await dbMod.putOne('settings', {
    key: 'theme',
    value: 'dark',
    updated_at: newer,
  });

  // Merge OLDER backup — must NOT overwrite any of the 7 newer local records
  await dbMod.importBackup(
    {
      app: 'ayurveda-pwa',
      app_version: '3.2.1',
      backup_version: 3,
      exported_at: older,
      data: {
        bookmarks: [],
        notes: [],
        recents: [{ id: 'CS.SU.1.2', excerpt: 'stale backup recent', viewed_at: older }],
        progress: [{ chapterKey: 'charaka/sutrasthana/1', read_ids: ['CS.SU.1.1'], completed: false, updated_at: older }],
        translations_cache: [{ cacheKey: 'CS.SU.1.1::en', shloka_id: 'CS.SU.1.1', lang: 'en', text: 'stale translation', updated_at: older }],
        settings: [{ key: 'theme', value: 'light', updated_at: older }],
        attempt_history: [{ attempt_id: 'ATT-1', question_id: 'Q1', selected_index: 0, is_correct: false, attempted_at: older }],
        mistake_bank: [{ question_id: 'Q1', status: 'active', retry_count: 1, wrong_count: 1, last_attempted_at: older, updated_at: older }],
        sr_queue: [{ question_id: 'Q1', reps: 1, interval_days: 1, ease_factor: 2.3, due_at: '2026-12-21T00:00:00.000Z', last_reviewed_at: older }],
        mnemonics: [],
        review_log: [],
      },
    },
    { mode: 'merge' }
  );

  assert.equal((await dbMod.getOne('attempt_history', 'ATT-1')).selected_index, 1);
  assert.equal((await dbMod.getOne('mistake_bank', 'Q1')).status, 'mastered');
  assert.equal((await dbMod.getOne('sr_queue', 'Q1')).interval_days, 156);
  assert.equal((await dbMod.getOne('progress', 'charaka/sutrasthana/1')).completed, true);
  assert.equal((await dbMod.getOne('recents', 'CS.SU.1.2')).excerpt, 'local newer recent');
  assert.equal((await dbMod.getOne('translations_cache', 'CS.SU.1.1::en')).text, 'local newer translation');
  assert.equal((await dbMod.getOne('settings', 'theme')).value, 'dark');

  // Merge NEWEST backup — must update cleanly
  await dbMod.importBackup(
    {
      app: 'ayurveda-pwa',
      app_version: '3.2.1',
      backup_version: 3,
      exported_at: newest,
      data: {
        bookmarks: [],
        notes: [],
        recents: [{ id: 'CS.SU.1.2', excerpt: 'newest backup recent', viewed_at: newest }],
        progress: [],
        translations_cache: [],
        settings: [{ key: 'theme', value: 'system', updated_at: newest }],
        attempt_history: [],
        mistake_bank: [{ question_id: 'Q1', status: 'active', retry_count: 4, wrong_count: 2, last_attempted_at: newest, updated_at: newest }],
        sr_queue: [{ question_id: 'Q1', reps: 6, interval_days: 200, ease_factor: 2.5, due_at: '2027-07-14T00:00:00.000Z', last_reviewed_at: newest }],
        mnemonics: [],
        review_log: [],
      },
    },
    { mode: 'merge' }
  );

  assert.equal((await dbMod.getOne('recents', 'CS.SU.1.2')).excerpt, 'newest backup recent');
  assert.equal((await dbMod.getOne('settings', 'theme')).value, 'system');
  assert.equal((await dbMod.getOne('mistake_bank', 'Q1')).status, 'active');
  assert.equal((await dbMod.getOne('sr_queue', 'Q1')).interval_days, 200);
});

await test('Milestone 2: commitMockSessionResults writes all attempts before clearing and retries idempotently', async () => {
  const dbMod = await import('../assets/js/db.js');
  const { commitMockSessionResults } = await import('../assets/js/practice-ui.js');
  const { resolveExamPreset } = await import('../assets/js/exam-engine.js');
  await dbMod.wipeAllLocalData();

  const preset = resolveExamPreset('AIAPGET');
  const q1 = { id: 'Q.M2.1', grantha: 'charaka', sthana: 'sutrasthana', adhyaya: 1, subject: 'Sutra', shloka_refs: ['CS.SU.1.1'], options: ['A', 'B', 'C', 'D'], correct_index: 0 };
  const q2 = { id: 'Q.M2.2', grantha: 'charaka', sthana: 'sutrasthana', adhyaya: 1, subject: 'Sutra', shloka_refs: ['CS.SU.1.2'], options: ['A', 'B', 'C', 'D'], correct_index: 1 };
  const responses = [
    { question: q1, selectedIndex: 0, markedForReview: false, timeMs: 3000 },
    { question: q2, selectedIndex: 2, markedForReview: true, timeMs: 5000 },
  ];

  const events = [];
  let failSecond = true;
  await assert.rejects(
    () =>
      commitMockSessionResults(
        { sessionId: 'M.TEST.1', responses, preset, mode: 'mock' },
        {
          recordAttemptFn: async (args) => {
            events.push(`write:${args.attemptId}`);
            if (failSecond && args.question.id === 'Q.M2.2') {
              throw new Error('simulated storage interruption');
            }
            return dbMod.recordAttempt(args);
          },
          clearActiveMockSessionFn: async () => {
            events.push('clear');
          },
        }
      ),
    /simulated storage interruption/
  );
  assert.equal(events.includes('clear'), false, 'must NOT clear active mock when attempt write fails');
  assert.equal((await dbMod.getAll('attempt_history')).length, 1);

  // Retry succeeds, writes only missing row effects, and clears AFTER both writes complete
  failSecond = false;
  events.length = 0;
  await commitMockSessionResults(
    { sessionId: 'M.TEST.1', responses, preset, mode: 'mock' },
    {
      recordAttemptFn: async (args) => {
        events.push(`write:${args.attemptId}`);
        return dbMod.recordAttempt(args);
      },
      clearActiveMockSessionFn: async () => {
        events.push('clear');
      },
    }
  );
  assert.deepEqual(events, ['write:M.TEST.1::Q.M2.1', 'write:M.TEST.1::Q.M2.2', 'clear']);
  assert.equal((await dbMod.getAll('attempt_history')).length, 2, 'retry must not duplicate attempt_history rows');
  assert.equal((await dbMod.getAll('review_log')).length, 2, 'retry must not duplicate review_log events');
  assert.equal((await dbMod.getOne('mistake_bank', 'Q.M2.2'))?.wrong_count, 1);
});

await test('Milestone 2: single correct guess keeps mistake active; non-guess masters it', async () => {
  const dbMod = await import('../assets/js/db.js');
  await dbMod.wipeAllLocalData();
  const q = { id: 'Q.GUESS.1', grantha: 'charaka', sthana: 'sutrasthana', adhyaya: 1, subject: 'Sutra', shloka_refs: ['CS.SU.1.1'], options: ['A', 'B', 'C', 'D'], correct_index: 1 };
  const t0 = Date.UTC(2026, 11, 20, 10, 0, 0);

  await dbMod.recordAttempt({ question: q, selectedIndex: 0, marksDelta: -1, examMode: 'drill', examTrack: 'AIAPGET', nowMs: t0 });
  assert.equal((await dbMod.getOne('mistake_bank', q.id)).status, 'active');

  await dbMod.recordAttempt({ question: q, selectedIndex: 1, marksDelta: 4, examMode: 'mistakes', examTrack: 'AIAPGET', confidence: 'guess', nowMs: t0 + 1000 });
  const afterGuess = await dbMod.getOne('mistake_bank', q.id);
  assert.equal(afterGuess.status, 'active', 'lucky guess must NOT master an active mistake');
  assert.equal(afterGuess.retry_count, 2);

  await dbMod.recordAttempt({ question: q, selectedIndex: 1, marksDelta: 4, examMode: 'mistakes', examTrack: 'AIAPGET', confidence: 'normal', nowMs: t0 + 86400000 });
  assert.equal((await dbMod.getOne('mistake_bank', q.id)).status, 'mastered');
});

await test('Milestone 2: shuffleQuestionOptions remaps correct_index and keeps answer-key signature stable', async () => {
  const { shuffleQuestionOptions, computeAnswerKeySig } = await import('../assets/js/exam-engine.js');
  const orig = {
    id: 'Q.SHUF.1',
    revision: 2,
    options: ['Opt A', 'Opt B (Correct)', 'Opt C', 'Opt D'],
    correct_index: 1,
  };
  const seq = [0.1, 0.7, 0.3];
  let i = 0;
  const shuffled = shuffleQuestionOptions(orig, () => seq[i++ % seq.length]);

  assert.equal(shuffled.options.length, 4);
  assert.equal(shuffled.options[shuffled.correct_index], 'Opt B (Correct)');
  assert.equal(shuffled.original_correct_index, 1);
  assert.deepEqual([...shuffled.option_order].sort(), [0, 1, 2, 3]);
  assert.equal(computeAnswerKeySig(shuffled), computeAnswerKeySig(orig), 'SM-2 answer key sig must remain stable after option shuffle');
  assert.equal(orig.correct_index, 1, 'must not mutate original question');
});

await test('Milestone 2: replaceReviewLogQuality updates review_log in place without double-logging SM-2', async () => {
  const dbMod = await import('../assets/js/db.js');
  const { computeAnswerKeySig } = await import('../assets/js/exam-engine.js');
  await dbMod.wipeAllLocalData();

  const q = { id: 'Q.SM2ONE.1', grantha: 'charaka', sthana: 'sutrasthana', adhyaya: 1, subject: 'Sutra', shloka_refs: ['CS.SU.1.1'], options: ['A', 'B', 'C', 'D'], correct_index: 0 };
  const t0 = Date.UTC(2026, 11, 22, 9, 0, 0);
  const attempt = await dbMod.recordAttempt({
    question: q,
    selectedIndex: 0,
    marksDelta: 4,
    examMode: 'drill',
    examTrack: 'AIAPGET',
    confidence: 'normal',
    nowMs: t0,
  });
  assert.ok(attempt.review_event_id, 'recordAttempt should return review_event_id');
  assert.equal((await dbMod.getAll('review_log')).length, 1);

  await dbMod.replaceReviewLogQuality(attempt.review_event_id, 5, {
    questionId: q.id,
    answerKeySig: computeAnswerKeySig(q),
    nowMs: t0 + 2000,
  });
  const logs = await dbMod.getAll('review_log');
  assert.equal(logs.length, 1, 'SM-2 rating button must replace the attempt event instead of appending a second row');
  assert.equal(logs[0].event_id, attempt.review_event_id);
  assert.equal(logs[0].quality, 5);
  assert.equal(logs[0].confidence, 'fast_sure');

  const sr = await dbMod.getOne('sr_queue', q.id);
  assert.equal(sr.last_quality, 5);
  assert.equal(sr.reps, 1);
});

await test('Milestone 2: APP_VERSION aligned (3.50.42) and Clear Response + Submit confirm wired in practice-ui.js', async () => {
  const dbMod = await import('../assets/js/db.js');
  const swSrc = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const swMatch = swSrc.match(/const APP_VERSION = '([^']+)';/);
  assert.ok(swMatch, 'sw.js must define APP_VERSION');
  assert.equal(dbMod.APP_VERSION, swMatch[1], 'db.js APP_VERSION must match sw.js APP_VERSION');
  assert.equal(dbMod.APP_VERSION, '3.50.42');

  const pSrc = fs.readFileSync(path.join(ROOT, 'assets/js/practice-ui.js'), 'utf8');
  assert.ok(pSrc.includes('id="btn-clear-opt"'), 'practice-ui should render Clear Response button');
  assert.ok(pSrc.includes('Submit Mock Test?'), 'manual mock submit should open in-app confirmation sheet');
  assert.ok(pSrc.includes('id="btn-submit-confirm"'), 'confirmation sheet should require explicit confirm');
  assert.ok(pSrc.includes('replaceReviewLogQuality'), 'SM-2 rating handler should replace review_log event');
  assert.ok(pSrc.includes('shuffleQuestionOptions'), 'fresh sessions should shuffle answer options');
});

await test('Milestone 3: Lora and JetBrains Mono bundled locally with zero Google Fonts requests', () => {
  const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const swSrc = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const fontsCss = fs.readFileSync(path.join(ROOT, 'assets/css/fonts.css'), 'utf8');

  assert.ok(!indexHtml.includes('fonts.googleapis.com'), 'index.html must not request fonts.googleapis.com');
  assert.ok(!indexHtml.includes('fonts.gstatic.com'), 'index.html must not request fonts.gstatic.com');
  assert.ok(indexHtml.includes('./assets/css/fonts.css'), 'index.html must load local ./assets/css/fonts.css');
  assert.ok(!swSrc.includes('fonts.googleapis.com'), 'sw.js must not intercept remote Google Fonts');
  assert.ok(!swSrc.includes('fonts.gstatic.com'), 'sw.js must not intercept remote Google Fonts');

  const requiredFiles = [
    'assets/fonts/lora-latin.woff2',
    'assets/fonts/lora-latin-ext.woff2',
    'assets/fonts/lora-italic-latin.woff2',
    'assets/fonts/lora-italic-latin-ext.woff2',
    'assets/fonts/jetbrains-mono-latin.woff2',
    'assets/fonts/jetbrains-mono-latin-ext.woff2',
    'assets/fonts/licenses/Lora-OFL.txt',
    'assets/fonts/licenses/JetBrainsMono-OFL.txt',
  ];
  for (const rel of requiredFiles) {
    const stat = fs.statSync(path.join(ROOT, rel));
    assert.ok(stat.size > 0, `bundled font asset must be non-empty: ${rel}`);
    if (rel.endsWith('.woff2')) {
      assert.ok(swSrc.includes(`./${rel}`), `sw.js must precache ./${rel}`);
      assert.ok(fontsCss.includes(path.basename(rel)), `fonts.css must reference ${path.basename(rel)}`);
    }
  }
  assert.ok(swSrc.includes('./assets/css/fonts.css'), 'sw.js must precache ./assets/css/fonts.css');
});

await test('Milestone 3: light-mode AA --accent-text contrast and replace-mock warning wired', () => {
  const offlineHtml = fs.readFileSync(path.join(ROOT, 'offline.html'), 'utf8');
  assert.ok(offlineHtml.includes('--accent-text: #B84718;'), 'offline.html must define light --accent-text');
  assert.ok(offlineHtml.includes('color: var(--accent-text);'), 'offline.html .mono must use --accent-text');
  assert.ok(!/\.mono\s*\{[^}]*color:\s*var\(--accent\);/s.test(offlineHtml), 'offline.html .mono must not use raw --accent');

  const appSrc = fs.readFileSync(path.join(ROOT, 'assets/js/app.js'), 'utf8');
  assert.ok(!appSrc.includes('color:var(--accent);'), 'app.js must not use low-contrast inline color:var(--accent);');
  assert.ok(appSrc.includes('color:var(--accent-text);'), 'app.js should use AA --accent-text inline');

  const pSrc = fs.readFileSync(path.join(ROOT, 'assets/js/practice-ui.js'), 'utf8');
  assert.ok(pSrc.includes('Replace Active Mock?'), 'starting mock over active session must show confirmation sheet');
  assert.ok(pSrc.includes('id="btn-replace-mock-cancel"'), 'replace confirmation must offer cancel button');
  assert.ok(pSrc.includes('id="btn-replace-mock-confirm"'), 'replace confirmation must offer confirm button');
});

await test('Milestone 3: post-answer SM-2 rating syncs mistake_bank back to active on Wrong (2) or Guess (3)', async () => {
  const dbMod = await import('../assets/js/db.js');
  const { computeAnswerKeySig } = await import('../assets/js/exam-engine.js');
  await dbMod.wipeAllLocalData();

  const q = { id: 'Q.SYNC.1', grantha: 'charaka', sthana: 'sutrasthana', adhyaya: 1, subject: 'Sutra', shloka_refs: ['CS.SU.1.1'], options: ['A', 'B', 'C', 'D'], correct_index: 0 };
  const t0 = Date.UTC(2026, 11, 22, 10, 0, 0);

  // 1) Wrong -> active; next day correct (normal) -> mastered; post-answer Guess (3) -> reverted to active
  await dbMod.recordAttempt({ question: q, selectedIndex: 1, marksDelta: -1, examMode: 'drill', examTrack: 'AIAPGET', nowMs: t0 });
  assert.equal((await dbMod.getOne('mistake_bank', q.id)).status, 'active');

  const a2 = await dbMod.recordAttempt({ question: q, selectedIndex: 0, marksDelta: 4, examMode: 'mistakes', examTrack: 'AIAPGET', confidence: 'normal', nowMs: t0 + 86400000 });
  assert.equal((await dbMod.getOne('mistake_bank', q.id)).status, 'mastered');

  await dbMod.replaceReviewLogQuality(a2.review_event_id, 3, { questionId: q.id, question: q, answerKeySig: computeAnswerKeySig(q), nowMs: t0 + 86402000 });
  assert.equal((await dbMod.getOne('mistake_bank', q.id)).status, 'active', 'Guess (3) must revert mastered mistake to active');
  assert.equal((await dbMod.getAll('review_log')).length, 2, 'must not duplicate review_log events');

  // 2) Brand-new question answered correctly -> no mistake row; post-answer Wrong (2) -> inserts active mistake row
  const q2 = { id: 'Q.SYNC.2', grantha: 'charaka', sthana: 'sutrasthana', adhyaya: 1, subject: 'Sutra', shloka_refs: ['CS.SU.1.2'], options: ['A', 'B', 'C', 'D'], correct_index: 2 };
  const a3 = await dbMod.recordAttempt({ question: q2, selectedIndex: 2, marksDelta: 4, examMode: 'drill', examTrack: 'AIAPGET', confidence: 'normal', nowMs: t0 + 90000000 });
  assert.equal(await dbMod.getOne('mistake_bank', q2.id), undefined);

  await dbMod.replaceReviewLogQuality(a3.review_event_id, 2, { questionId: q2.id, question: q2, answerKeySig: computeAnswerKeySig(q2), nowMs: t0 + 90002000 });
  const inserted = await dbMod.getOne('mistake_bank', q2.id);
  assert.ok(inserted, 'Wrong (2) on unmissed question must insert active mistake_bank row');
  assert.equal(inserted.status, 'active');
  assert.equal(inserted.wrong_count, 1);
  assert.equal((await dbMod.getAll('review_log')).filter((e) => e.question_id === q2.id).length, 1);
});

await test('Milestone 4: 3-tab nav, consolidated You hub, dashboard strip, --ink-muted AA & .gitignore', () => {
  const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const navMatches = [...indexHtml.matchAll(/data-nav="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(navMatches, ['settings', 'today', 'library', 'practice', 'search'], 'nav must expose topbar You + 4-tab bar (Today, Read, Practice, Search)');
  assert.ok(indexHtml.includes('id="btn-open-you"'), 'You button must be in topbar');

  const appCss = fs.readFileSync(path.join(ROOT, 'assets/css/app.css'), 'utf8');
  assert.ok(appCss.includes('grid-template-columns: repeat(4, 1fr);'), 'bottom nav grid must use 4 columns');

  const tokensCss = fs.readFileSync(path.join(ROOT, 'assets/css/tokens.css'), 'utf8');
  const mutedMatch = tokensCss.match(/--ink-muted:\s*(#[0-9A-Fa-f]{6});/);
  const surfMatch = tokensCss.match(/--surface:\s*(#[0-9A-Fa-f]{6});/);
  assert.ok(mutedMatch && surfMatch, 'tokens.css must define light --ink-muted and --surface');
  const lum = (hex) => {
    const [r, g, b] = [1, 3, 5]
      .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const l1 = lum(mutedMatch[1]);
  const l2 = lum(surfMatch[1]);
  const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  assert.ok(ratio >= 4.5, `--ink-muted ${mutedMatch[1]} on --surface ${surfMatch[1]} contrast ${ratio.toFixed(2)} must be >= 4.5`);

  const gitignore = fs.readFileSync(path.join(ROOT, '.gitignore'), 'utf8');
  assert.ok(gitignore.includes('staging/sarit-preview/'), '.gitignore must ignore staging/sarit-preview/');

  const appJs = fs.readFileSync(path.join(ROOT, 'assets/js/app.js'), 'utf8');
  const practiceJs2 = fs.readFileSync(path.join(ROOT, 'assets/js/practice-ui.js'), 'utf8');
  assert.ok(practiceJs2.includes('Continue Reading') && practiceJs2.includes('Daily Set') && practiceJs2.includes('Weak / Revision Queue'), 'study-next cards live in Practice');
  assert.ok(!appJs.includes('dash-grid'), 'Library has no dashboard cards');
  assert.ok(appJs.includes('data-you-tab="saved"') && appJs.includes('data-you-tab="packs"') && appJs.includes('data-you-tab="defaults"') && appJs.includes('data-you-tab="research"') && appJs.includes('data-you-tab="backup"'));
  assert.ok(appJs.includes('Technical Details (Inspection)'));
});

await test('Milestone 4: computeSthanaPackStats and removeSthanaCache manage only target sthana', async () => {
  const { computeSthanaPackStats, removeSthanaCache } = await import('../assets/js/corpus.js');
  const stA = {
    id: 'sutrasthana',
    chapters: [
      { path: 'samhita/charaka/sutrasthana/chapter-01.json', bytes: 1024 * 1024 },
      { path: 'samhita/charaka/sutrasthana/chapter-02.json', bytes: 512 * 1024 },
    ],
  };
  const cachedSet = new Set([
    'samhita/charaka/sutrasthana/chapter-01.json',
    'samhita/sushruta/sutrasthana/chapter-01.json',
  ]);
  const stats = computeSthanaPackStats(stA, cachedSet);
  assert.equal(stats.totalChapters, 2);
  assert.equal(stats.cachedChapters, 1);
  assert.equal(stats.approxMb, 1.5);
  assert.equal(stats.cachedMb, 1);

  const savedWin = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const store = new Map([
    ['https://example.test/data/samhita/charaka/sutrasthana/chapter-01.json?sha=aaa', true],
    ['https://example.test/data/samhita/sushruta/sutrasthana/chapter-01.json?sha=bbb', true],
  ]);
  const mockCache = {
    keys: async () => [...store.keys()].map((url) => ({ url })),
    delete: async (req) => store.delete(req.url),
  };
  try {
    Object.defineProperty(globalThis, 'window', {
      configurable: true,
      writable: true,
      value: {
        caches: {
          keys: async () => ['ayurveda-corpus-v1', 'ayurveda-shell-v3.3.0'],
          open: async () => mockCache,
        },
      },
    });
    Object.defineProperty(globalThis, 'caches', {
      configurable: true,
      writable: true,
      value: globalThis.window.caches,
    });
    const res = await removeSthanaCache(stA);
    assert.equal(res.removed, 1, 'must remove only matching charaka/sutrasthana chapter');
    assert.equal(store.size, 1, 'must leave sushruta cached chapter intact');
    assert.ok([...store.keys()][0].includes('sushruta'));
  } finally {
    delete globalThis.caches;
    if (savedWin) Object.defineProperty(globalThis, 'window', savedWin);
    else delete globalThis.window;
  }
});

await test('Milestone 4: deleteStudyRecord writes tombstones for sync stores and deletes recents', async () => {
  const dbMod = await import('../assets/js/db.js');
  await dbMod.wipeAllLocalData();

  await dbMod.putOne('bookmarks', { id: 'CS.SU.1.1', grantha: 'charaka', deleted: false, updated_at: '2026-12-20T00:00:00.000Z' });
  await dbMod.putOne('notes', { id: 'CS.SU.1.1', grantha: 'charaka', body: 'test note', deleted: false, updated_at: '2026-12-20T00:00:00.000Z' });
  await dbMod.putOne('mnemonics', { id: 'shloka::CS.SU.1.1', target_type: 'shloka', target_id: 'CS.SU.1.1', body: 'hook', comparative_note: 'cmp', deleted: false, updated_at: '2026-12-20T00:00:00.000Z' });
  await dbMod.putOne('recents', { id: 'CS.SU.1.1', viewed_at: '2026-12-20T00:00:00.000Z' });

  const bmRes = await dbMod.deleteStudyRecord('bookmarks', 'CS.SU.1.1', Date.UTC(2026, 11, 26));
  const noteRes = await dbMod.deleteStudyRecord('notes', 'CS.SU.1.1', Date.UTC(2026, 11, 26));
  const mnemRes = await dbMod.deleteStudyRecord('mnemonics', 'shloka::CS.SU.1.1', Date.UTC(2026, 11, 26));
  const recRes = await dbMod.deleteStudyRecord('recents', 'CS.SU.1.1', Date.UTC(2026, 11, 26));

  assert.equal(bmRes.tombstone, true);
  assert.equal(noteRes.tombstone, true);
  assert.equal(mnemRes.tombstone, true);
  assert.equal(recRes.tombstone, false);

  assert.equal((await dbMod.getOne('bookmarks', 'CS.SU.1.1')).deleted, true);
  assert.equal((await dbMod.getOne('notes', 'CS.SU.1.1')).deleted, true);
  assert.equal((await dbMod.getOne('notes', 'CS.SU.1.1')).body, '');
  assert.equal((await dbMod.getOne('mnemonics', 'shloka::CS.SU.1.1')).deleted, true);
  assert.equal(await dbMod.getOne('recents', 'CS.SU.1.1'), undefined);
});

await test('Milestone 5: zero native confirm(), Wave B reader drawer tabs, and browser-e2e.py present', () => {
  const appJs = fs.readFileSync(path.join(ROOT, 'assets/js/app.js'), 'utf8');
  const practiceJs = fs.readFileSync(path.join(ROOT, 'assets/js/practice-ui.js'), 'utf8');

  assert.ok(!/\bconfirm\(/.test(appJs), 'app.js must not call native confirm()');
  assert.ok(!/\bconfirm\(/.test(practiceJs), 'practice-ui.js must not call native confirm()');
  assert.ok(appJs.includes('Wipe Local Study Data?') && appJs.includes('id="btn-wipe-confirm"'));
  assert.ok(practiceJs.includes('Discard Active Mock?') && practiceJs.includes('id="btn-discard-mock-confirm"'));

  // Wave B Reader drawer tabs
  assert.ok(appJs.includes('data-action="drawer-tab" data-tab="translation"'));
  assert.ok(appJs.includes('data-action="drawer-tab" data-tab="tika"'));
  assert.ok(!appJs.includes('data-tab="source"'), 'no Source tab in verse drawer');
  assert.ok(appJs.includes('data-action="verse-info"') && appJs.includes('openVerseInfoSheet'), 'source behind verse info sheet');
  assert.ok(appJs.includes('data-action="tika-info"') && appJs.includes('openTikaInfoSheet'), 'tika source behind info sheet');
  assert.ok(appJs.includes('data-action="tr-info"') && appJs.includes('openTranslationInfoSheet'), 'translation source behind info sheet');
  assert.ok(!appJs.includes('Source: eTexts CC0'), 'no visible tika source line');
  assert.ok(!appJs.includes('class="tr-source"'), 'no visible source lines in drawer');
  assert.ok(appJs.includes('btn-about-grantha') && appJs.includes('openGranthaAboutSheet'), 'About this text sheet');
  assert.ok(appJs.includes('data-action="drawer-tab" data-tab="linked"'));
  assert.ok(appJs.includes('data-action="chapter-quiz"'));
  assert.ok(appJs.includes('Open Chapter Micro-Quiz'));

  // Playwright E2E script present and blocks external URLs
  const e2ePath = path.join(ROOT, 'tests/browser-e2e.py');
  assert.ok(fs.existsSync(e2ePath), 'tests/browser-e2e.py must exist');
  const e2eSrc = fs.readFileSync(e2ePath, 'utf8');
  assert.ok(e2eSrc.includes('route.abort()'), 'browser-e2e.py must abort external URLs');
  assert.ok(e2eSrc.includes('dirgha') && e2eSrc.includes('getRegistrations'));
});

await test('v3.50.9 parity: package.json, README, Android contract, a11y, COMMENTARY_CACHE & Playwright CI', async () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const dbMod = await import('../assets/js/db.js');
  const swSrc = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const swVersion = swSrc.match(/const APP_VERSION = '([^']+)';/)?.[1];
  assert.equal(pkg.version, '3.50.42');
  assert.equal(pkg.version, dbMod.APP_VERSION);
  assert.equal(pkg.version, swVersion);
  assert.ok(swSrc.includes('./assets/js/study-tools.js'), 'sw.js must precache study-tools.js');
  assert.ok(!pkg.licenseNote.includes('Charaka provenance pending'), 'stale licenseNote removed');

  const readme = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');
  assert.ok(readme.includes('1,401 chapters') && readme.includes('86,640'));
  assert.ok(readme.includes('139 shards / 13,579 questions') && readme.includes('v3.50.42'));
  assert.ok(readme.includes('browser-e2e.py') && readme.includes('Wave B'));

  const contract = fs.readFileSync(path.join(ROOT, 'docs/android-corpus-contract.md'), 'utf8');
  assert.ok(contract.includes('pyq_occurrences_json') && contract.includes('"modern"'));
  assert.ok(contract.includes('original_correct_index') && contract.includes('Offline Packs'));
  assert.ok(contract.includes('pre_log_state') && contract.includes('ayurveda-commentary-v1'));
  assert.ok(contract.includes('13,579') && contract.includes('139') && contract.includes('`22` texts'));

  const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.ok(!/<main[^>]*aria-live=/.test(indexHtml), '<main> must not carry aria-live="polite"');
  assert.ok(indexHtml.includes('id="toast"') && indexHtml.includes('aria-live="polite"'), 'toast keeps live region');

  const appJs = fs.readFileSync(path.join(ROOT, 'assets/js/app.js'), 'utf8');
  assert.ok(appJs.includes('class="verse-detail-buttons" role="tablist" aria-label="Verse details"'), 'verse detail buttons stay accessible');
  assert.ok(appJs.includes('Cakrapāṇidatta on Charaka'), 'Tika empty state lists all commentary sets');

  const notice = fs.readFileSync(path.join(ROOT, 'NOTICE'), 'utf8');
  assert.ok(notice.includes('22 Texts') && notice.includes('139 Shards, 13,579 Items') && notice.includes('CC BY-SA 4.0, cleared by Prof. Dagmar Wujastyk') && notice.includes('ERC grant 639363'));

  const rootReports = fs.readdirSync(ROOT).filter((f) => /^CORPUS-BATCH-.*\.md$/.test(f));
  const archivedReports = fs.readdirSync(path.join(ROOT, 'docs/reports')).filter((f) => /^CORPUS-BATCH-.*\.md$/.test(f));
  assert.equal(rootReports.length, 0, 'no CORPUS-BATCH-*.md left in repo root');
  assert.equal(archivedReports.length, 121, 'all 121 batch reports archived in docs/reports/');

  const e2eWf = fs.readFileSync(path.join(ROOT, '.github/workflows/playwright-e2e.yml'), 'utf8');
  assert.ok(e2eWf.includes('python3 tests/browser-e2e.py'));
});

await test('CSV audit gates: 8 hard validators catch defects and 13 metadata fixes hold', () => {
  // 1) Verify the 4 fixed Q-Bank verse links and 7 cleared uncited years on disk
  const readShard = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8')).questions;
  const allQ = [
    ...readShard('data/qbank/aiapget/samhita-siddhanta.json'),
    ...readShard('data/qbank/state-psc/brihat-trayi-core.json'),
    ...readShard('data/qbank/upsc/swasthavritta-clinical.json'),
  ];
  const byId = new Map(allQ.map((q) => [q.id, q]));
  assert.deepEqual(byId.get('Q.UPSC.CS.SU.2.001')?.shloka_refs, ['CS.SU.2.16']);
  assert.deepEqual(byId.get('Q.UPSC.AH.SU.1.001')?.shloka_refs, ['AH.SU.1.7']);
  assert.deepEqual(byId.get('Q.STATEPSC.AH.SU.1.001')?.shloka_refs, ['AH.SU.1.15']);
  assert.deepEqual(byId.get('Q.AIAPGET.AH.SU.1.003')?.shloka_refs, ['AH.SU.1.14', 'AH.SU.1.15']);
  for (const id of [
    'Q.AIAPGET.CS.SU.1.002',
    'Q.AIAPGET.SS.SU.1.001',
    'Q.AIAPGET.AH.SU.1.003',
    'Q.STATEPSC.CS.SU.2.001',
    'Q.STATEPSC.SS.SU.1.001',
    'Q.STATEPSC.CS.SU.1.001',
    'Q.UPSC.AH.SU.2.001',
  ]) {
    assert.equal(byId.get(id)?.year, null, `${id} should have year=null when uncited`);
  }

  // 2) Chapter-level hard checks: missing_licence_tag, replacement_char, latin_letter, orphan_vowel_sign, broken_word
  const baseChapter = {
    schema_version: '1.0.0',
    grantha: 'charaka',
    grantha_code: 'CS',
    sthana: 'sutrasthana',
    sthana_code: 'SU',
    adhyaya: 99,
    title_en: 'Test',
    title_sanskrit: 'परीक्षा',
    source_edition: 'Public domain test fixture',
    verification_status: 'draft',
    shlokas: [
      {
        id: 'CS.SU.99.1',
        grantha: 'charaka',
        sthana: 'sutrasthana',
        adhyaya: 99,
        verse_number: '1',
        sanskrit_devanagari: 'आयुर्वेदः सन्त\uFFFD न्Yणां ंआंसं मोकषः',
        source_edition: 'Public domain test fixture',
        verification_status: 'draft',
      },
    ],
  };
  const chErrors = [];
  validateChapterObject(
    { ...baseChapter, source_edition: 'Unlicensed raw web dump' },
    'test/bad-ch.json',
    chErrors,
    new Map()
  );
  for (const tag of ['[missing_licence_tag]', '[replacement_char]', '[latin_letter]', '[orphan_vowel_sign]', '[broken_word]']) {
    assert.ok(chErrors.some((e) => e.includes(tag)), `expected ${tag} in chapter errors, got: ${chErrors.join(' | ')}`);
  }

  // Active allowlisted ID must still fail HARD if flipped to "verified"
  const verifiedAllowErrors = [];
  validateChapterObject(
    {
      ...baseChapter,
      sthana: 'nidanasthana',
      sthana_code: 'NI',
      adhyaya: 8,
      shlokas: [{
        ...baseChapter.shlokas[0],
        id: 'CS.NI.8.22',
        sthana: 'nidanasthana',
        adhyaya: 8,
        verse_number: '22',
        sanskrit_devanagari: 'न्Yणां',
        verification_status: 'verified',
      }],
    },
    'test/verified-allow.json',
    verifiedAllowErrors,
    new Map()
  );
  assert.ok(verifiedAllowErrors.some((e) => e.includes('[latin_letter]')), 'verified verse must fail latin_letter even if allowlisted');

  // Pruned cured ID (CS.SU.18.37) must now fail HARD even in "draft" if replacement_char reappears
  const prunedErrors = [];
  validateChapterObject(
    {
      ...baseChapter,
      adhyaya: 18,
      shlokas: [{
        ...baseChapter.shlokas[0],
        id: 'CS.SU.18.37',
        adhyaya: 18,
        verse_number: '37',
        sanskrit_devanagari: 'सन्त\uFFFD',
        verification_status: 'draft',
      }],
    },
    'test/pruned-allow.json',
    prunedErrors,
    new Map()
  );
  assert.ok(prunedErrors.some((e) => e.includes('[replacement_char]')), 'pruned CS.SU.18.37 must fail replacement_char even as draft');

  // 3) Q-Bank link checks: wrong_verse_link & incomplete_verse_link
  const qErrors = [];
  validateQBankShard(
    {
      schema_version: '1.0.0',
      exam: 'upsc',
      subject: 'test',
      title: 'Test',
      source_note: 'Test',
      verification_status: 'draft',
      questions: [
        {
          id: 'Q.UPSC.TEST.1',
          exam_tracks: ['UPSC'],
          grantha: 'charaka',
          sthana: 'sutrasthana',
          adhyaya: 2,
          subject: 'test',
          question_type: 'direct_ref',
          shloka_refs: ['CS.SU.2.15'],
          prompt: 'Which principle of yukti?',
          options: ['A', 'B', 'C', 'D'],
          correct_index: 0,
          explanation: 'See CS.SU.2.15 and CS.SU.2.16.',
          verification_status: 'draft',
        },
      ],
    },
    'test/bad-q.json',
    qErrors,
    new Map(),
    new Set(['CS.SU.2.15', 'CS.SU.2.16']),
    new Set(['CS.SU.2'])
  );
  assert.ok(qErrors.some((e) => e.includes('[wrong_verse_link]')), `expected [wrong_verse_link], got: ${qErrors.join(' | ')}`);
  assert.ok(qErrors.some((e) => e.includes('[incomplete_verse_link]')), `expected [incomplete_verse_link], got: ${qErrors.join(' | ')}`);

  // 4) licence_mismatch check on temp corpus with docs/LICENSING.md
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ayurveda-lic-gate-'));
  try {
    fs.mkdirSync(path.join(tmpDir, 'docs'), { recursive: true });
    fs.mkdirSync(path.join(tmpDir, 'data'), { recursive: true });
    fs.writeFileSync(path.join(tmpDir, 'docs/LICENSING.md'), '# Licensing\n');
    fs.writeFileSync(
      path.join(tmpDir, 'data/manifest.json'),
      JSON.stringify({
        schema_version: '1.0.0',
        corpus_version: '0.1.0',
        generated_at: '2026-12-26T00:00:00Z',
        license: 'Public domain classical texts; structured JSON dataset CC-BY-SA-4.0.',
        granthas: [{ id: 'charaka', code: 'CS', total_chapters: 0, sthanas: [{ id: 'sutrasthana', order: 1, chapter_count: 0, available_chapters: 0, chapters: [] }] }],
      })
    );
    const licRes = validateCorpus({ rootDir: tmpDir });
    assert.ok(licRes.errors.some((e) => e.includes('[licence_mismatch]')), `expected [licence_mismatch], got: ${licRes.errors.join(' | ')}`);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

await test('Branch 1: import-samhita.mjs gates staged chapters and unambiguous avagrahas landed cleanly', async () => {
  const { importSamhitaChapter } = await import('../scripts/import-samhita.mjs');
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ayurveda-import-gate-'));
  try {
    const cleanCh = {
      schema_version: '1.0.0',
      grantha: 'charaka',
      grantha_code: 'CS',
      sthana: 'sutrasthana',
      sthana_code: 'SU',
      adhyaya: 98,
      title_en: 'Test Ch',
      title_sanskrit: 'परीक्षाध्यायः',
      source_edition: 'Public domain test fixture (draft)',
      verification_status: 'draft',
      shlokas: [
        {
          id: 'CS.SU.98.1',
          grantha: 'charaka',
          sthana: 'sutrasthana',
          adhyaya: 98,
          verse_number: '1',
          sanskrit_devanagari: 'अथातोऽभयामलकीयं व्याख्यास्यामः ॥',
          source_edition: 'Public domain test fixture (draft)',
          verification_status: 'draft',
        },
      ],
    };
    const cleanPath = path.join(tmpDir, 'clean.json');
    fs.writeFileSync(cleanPath, JSON.stringify(cleanCh));
    const okRes = importSamhitaChapter({ inputPath: cleanPath, rootDir: tmpDir, dryRun: true });
    assert.equal(okRes.ok, true, `expected dry-run pass, got: ${okRes.errors.join(' | ')}`);

    // Pre-verified + latin letter + missing licence tag must all be rejected
    const badPath = path.join(tmpDir, 'bad.json');
    fs.writeFileSync(
      badPath,
      JSON.stringify({
        ...cleanCh,
        source_edition: 'Unlicensed dump',
        verification_status: 'verified',
        shlokas: [{ ...cleanCh.shlokas[0], sanskrit_devanagari: 'न्Yणां', verification_status: 'verified' }],
      })
    );
    const badRes = importSamhitaChapter({ inputPath: badPath, rootDir: tmpDir, dryRun: true });
    assert.equal(badRes.ok, false);
    assert.ok(badRes.errors.some((e) => e.includes('cannot be pre-marked "verified"')));
    assert.ok(badRes.errors.some((e) => e.includes('[missing_licence_tag]')));
    assert.ok(badRes.errors.some((e) => e.includes('[latin_letter]')));

    // Path traversal attempt must be rejected
    const travPath = path.join(tmpDir, 'trav.json');
    fs.writeFileSync(travPath, JSON.stringify({ ...cleanCh, sthana: '../../etc' }));
    const travRes = importSamhitaChapter({ inputPath: travPath, rootDir: tmpDir, dryRun: true });
    assert.equal(travRes.ok, false);
    assert.ok(travRes.errors.some((e) => e.includes('unsafe or incomplete target path')));
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  // Verify unambiguous avagraha landed on CS.SU.27.249 and excluded corrupted AS.SU.3.106 stayed untouched
  const cs27 = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/samhita/charaka/sutrasthana/chapter-27.json'), 'utf8'));
  const v249 = cs27.shlokas.find((s) => s.id === 'CS.SU.27.249');
  assert.ok(v249?.sanskrit_devanagari.includes('वर्गोऽयं'), 'expected CS.SU.27.249 to use avagraha ऽ');
  const as3 = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/samhita/ashtanga-sangraha/sutrasthana/chapter-03.json'), 'utf8'));
  const v106 = as3.shlokas.find((s) => s.id === 'AS.SU.3.106');
  assert.ok(v106?.sanskrit_devanagari.includes('निःस्नेअतां'), 'excluded AS.SU.3.106 must remain untouched');
});

await test('Branch 2: Noto Devanagari bundled, mobile reader tightened, AS visible, IAST titles & pending NSP label', () => {
  const fontsCss = fs.readFileSync(path.join(ROOT, 'assets/css/fonts.css'), 'utf8');
  const swSrc = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const notoFiles = [
    'assets/fonts/noto-serif-devanagari-devanagari.woff2',
    'assets/fonts/noto-serif-devanagari-latin.woff2',
    'assets/fonts/noto-serif-devanagari-latin-ext.woff2',
    'assets/fonts/noto-sans-devanagari-devanagari.woff2',
    'assets/fonts/noto-sans-devanagari-latin.woff2',
    'assets/fonts/noto-sans-devanagari-latin-ext.woff2',
  ];
  assert.ok(fs.existsSync(path.join(ROOT, 'assets/fonts/licenses/NotoDevanagari-OFL.txt')));
  for (const rel of notoFiles) {
    assert.ok(fs.existsSync(path.join(ROOT, rel)), `missing ${rel}`);
    assert.ok(fontsCss.includes(path.basename(rel)), `fonts.css missing ${rel}`);
    assert.ok(swSrc.includes(`./${rel}`), `sw.js missing ${rel}`);
  }
  assert.ok(swSrc.includes('800-chapter corpus'));

  const readingCss = fs.readFileSync(path.join(ROOT, 'assets/css/reading.css'), 'utf8');
  assert.ok(readingCss.includes('@media (max-width: 480px)') && readingCss.includes('.reader-header'));

  const appCss = fs.readFileSync(path.join(ROOT, 'assets/css/app.css'), 'utf8');
  const swBlock = appCss.match(/\.grantha-switcher\s*\{[^}]*\}/)?.[0] || '';
  const pillsBlock = appCss.match(/\.grantha-group-pills\s*\{[^}]*\}/)?.[0] || '';
  assert.ok(pillsBlock.includes('flex-wrap: wrap') && !swBlock.includes('overflow-x: auto') && !pillsBlock.includes('overflow-x: auto'));

  const appSrc = fs.readFileSync(path.join(ROOT, 'assets/js/app.js'), 'utf8');
  assert.ok(appSrc.includes('Dīrghañjīvitīyādhyāya') && appSrc.includes('Draft transcription · pending print verification'));

  const practiceCss = fs.readFileSync(path.join(ROOT, 'assets/css/practice.css'), 'utf8');
  const practiceSrc = fs.readFileSync(path.join(ROOT, 'assets/js/practice-ui.js'), 'utf8');
  assert.ok(practiceCss.includes('.mode-cta') && practiceSrc.includes('<span class="mode-cta">Choose chapter →</span>'));

  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/manifest.json'), 'utf8'));
  const charaka = manifest.granthas.find((g) => g.id === 'charaka');
  assert.ok(/pending verification/i.test(charaka.edition_provenance.publisher));
});

await test('Branch 3: research-layer-v1 citations, error reports, collections & cross-Samhita search', async () => {
  const {
    formatVerseCitation,
    buildErrorReportPayload,
    exportResearchCollectionPayload,
    RESEARCH_LAYER_PLACEHOLDERS,
  } = await import('../assets/js/research.js');

  const shloka = {
    id: 'CS.SU.2.16',
    grantha: 'charaka',
    sthana: 'sutrasthana',
    adhyaya: 2,
    verse_number: '16',
    sanskrit_devanagari: 'मात्राकालाश्रया युक्तिः',
    transliteration: 'mātrākālāśrayā yuktiḥ',
    source_edition: 'Draft digital source',
    verification_status: 'draft',
  };
  const citation = formatVerseCitation(shloka, {}, {});
  assert.ok(citation.includes('Caraka Saṃhitā') && citation.includes('Sūtrasthāna.2.16') && citation.includes('Draft'));

  const report = buildErrorReportPayload({ shloka, category: 'OCR / stray glyph', note: 'Check conjunct', reviewer: 'Dr. A' });
  assert.equal(report.schema, 'ayurveda-error-report/v1');
  assert.equal(report.verse_id, 'CS.SU.2.16');
  assert.equal(report.corpus_mutated, false);
  assert.equal(report.reported_by, 'Dr. A');

  const exported = exportResearchCollectionPayload({
    id: 'rasayana',
    title: 'Rasayana Study',
    items: [{ verse_id: 'CS.SU.2.16', grantha: 'charaka', sthana: 'sutrasthana', adhyaya: 2, citation, note: 'Key yukti verse' }],
  });
  assert.equal(exported.schema, 'ayurveda-research-collection/v1');
  assert.equal(exported.item_count, 1);

  assert.equal(RESEARCH_LAYER_PLACEHOLDERS.length, 2);
  assert.ok(RESEARCH_LAYER_PLACEHOLDERS.every((p) => ['active', 'draft', 'planned'].includes(p.status)));
  assert.ok(fs.existsSync(path.join(ROOT, 'docs/research-layer-schema.md')));

  const appSrc = fs.readFileSync(path.join(ROOT, 'assets/js/app.js'), 'utf8');
  assert.ok(appSrc.includes('id="verse-info-citation"') && appSrc.includes('id="verse-info-report"'));
  assert.ok(appSrc.includes('id="cross-samhita-search"') && appSrc.includes('data-cross-grantha'));
  assert.ok(appSrc.includes('id="verse-info-collection"') && appSrc.includes('data-export-col'));
  const swSrc = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  assert.ok(swSrc.includes('./assets/js/research.js'));
});

await test('Source/licence allowlist blocks unapproved sources and enforces 0 verified items', async () => {
  const { checkSourceAllowance, validateCorpus } = await import('../scripts/validate-corpus.mjs');
  const { importSamhitaChapter } = await import('../scripts/import-samhita.mjs');

  // Approved sources pass
  assert.equal(checkSourceAllowance('SARIT TEI astangasangraha.xml (CC BY-SA 3.0)').ok, true);
  assert.equal(checkSourceAllowance('Sushruta Project eTexts (CC0)').ok, true);
  assert.equal(checkSourceAllowance('Public domain print edition (draft)').ok, true);

  // Blocked / unallowlisted sources fail for new imports
  for (const badSrc of [
    'caraka.net, Chikitsa Sthana Ch. 1 (public domain mula)',
    'Charaka Samhita Online (CC BY-NC-SA)',
    'Random archive (CC BY-NC 4.0)',
    'GRETIL e-text (reference copy)',
    'Srikantha Murthy English translation (public domain claim)',
    'Unknown website scrape (licensed)',
    'SARIT TEI carakasamhita.xml (missing licence)',
  ]) {
    const r = checkSourceAllowance(badSrc, { allowLegacyDraft: false, isDraft: true });
    assert.equal(r.ok, false, `expected block for "${badSrc}"`);
  }

  // Legacy Charaka draft ONLY passes when allowLegacyDraft=true AND isDraft=true AND path is charaka
  assert.equal(
    checkSourceAllowance('caraka.net, Sutra Ch. 14', {
      relPath: 'samhita/charaka/sutrasthana/chapter-14.json',
      allowLegacyDraft: true,
      isDraft: true,
    }).ok,
    true
  );
  assert.equal(
    checkSourceAllowance('caraka.net, Sutra Ch. 14', {
      relPath: 'samhita/charaka/sutrasthana/chapter-14.json',
      allowLegacyDraft: true,
      isDraft: false,
    }).ok,
    false
  );
  assert.equal(
    checkSourceAllowance('caraka.net, Sutra Ch. 14', {
      relPath: 'samhita/sushruta/sutrasthana/chapter-14.json',
      allowLegacyDraft: true,
      isDraft: true,
    }).ok,
    false
  );

  // import-samhita.mjs rejects blocked sources (even with draft status) and pre-verified translations
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ayurveda-allowlist-'));
  try {
    const base = {
      schema_version: '1.0.0',
      grantha: 'charaka',
      grantha_code: 'CS',
      sthana: 'sutrasthana',
      sthana_code: 'SU',
      adhyaya: 97,
      title_en: 'Allowlist Test',
      title_sanskrit: 'परीक्षा',
      source_edition: 'caraka.net, Sutra Sthana Ch. 97 (public domain mula)',
      verification_status: 'draft',
      shlokas: [
        {
          id: 'CS.SU.97.1',
          grantha: 'charaka',
          sthana: 'sutrasthana',
          adhyaya: 97,
          verse_number: '1',
          sanskrit_devanagari: 'आयुर्वेदः ॥',
          source_edition: 'SARIT TEI carakasamhita.xml (CC BY-SA 3.0)',
          verification_status: 'draft',
          translations: {
            en: {
              text: 'Test draft.',
              source: 'AI-generated draft',
              updated_at: '2026-12-27T00:00:00Z',
              verification_status: 'verified',
            },
          },
        },
      ],
    };
    const p = path.join(tmpDir, 'blocked.json');
    fs.writeFileSync(p, JSON.stringify(base));
    const res = importSamhitaChapter({ inputPath: p, rootDir: tmpDir, dryRun: true });
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('[unapproved_source]')));
    assert.ok(res.errors.some((e) => e.includes('[unapproved_verified_status]')));

    // validateCorpus enforces 0 verified items by default and blocks unapproved Q-Bank source_ref
    const chFile = path.join(tmpDir, 'data/samhita/sushruta/sutrasthana/chapter-01.json');
    const qFile = path.join(tmpDir, 'data/qbank/aiapget/test.json');
    fs.mkdirSync(path.dirname(chFile), { recursive: true });
    fs.mkdirSync(path.dirname(qFile), { recursive: true });
    const goodCh = {
      schema_version: '1.0.0',
      grantha: 'sushruta',
      grantha_code: 'SS',
      sthana: 'sutrasthana',
      sthana_code: 'SU',
      adhyaya: 1,
      title_en: 'Test',
      title_sanskrit: 'परीक्षा',
      source_edition: 'SARIT TEI susrutasamhita.xml (CC BY-SA 3.0)',
      verification_status: 'verified',
      shlokas: [
        {
          id: 'SS.SU.1.1',
          grantha: 'sushruta',
          sthana: 'sutrasthana',
          adhyaya: 1,
          verse_number: '1',
          sanskrit_devanagari: 'आयुर्वेदः ॥',
          source_edition: 'SARIT TEI susrutasamhita.xml (CC BY-SA 3.0)',
          verification_status: 'verified',
        },
      ],
    };
    const chBuf = Buffer.from(JSON.stringify(goodCh));
    fs.writeFileSync(chFile, chBuf);
    const badQ = {
      schema_version: '1.0.0',
      exam: 'aiapget',
      subject: 'test',
      title: 'Test Q',
      source_note: 'Draft test',
      verification_status: 'draft',
      questions: [
        {
          id: 'Q.AIAPGET.TEST.1',
          exam_tracks: ['AIAPGET'],
          grantha: 'sushruta',
          sthana: 'sutrasthana',
          adhyaya: 1,
          subject: 'test',
          question_type: 'direct_ref',
          shloka_refs: ['SS.SU.1.1'],
          prompt: 'Prompt?',
          options: ['A', 'B', 'C', 'D'],
          correct_index: 0,
          explanation: 'Exp.',
          verification_status: 'draft',
          status: 'draft',
          source_ref: 'GRETIL reference-only copy',
        },
      ],
    };
    const qBuf = Buffer.from(JSON.stringify(badQ));
    fs.writeFileSync(qFile, qBuf);
    const cryptoMod = await import('node:crypto');
    const sha = (b) => cryptoMod.createHash('sha256').update(b).digest('hex');
    fs.writeFileSync(
      path.join(tmpDir, 'data/manifest.json'),
      JSON.stringify({
        schema_version: '1.0.0',
        corpus_version: '0.1.0',
        generated_at: '2026-12-27T00:00:00Z',
        license: 'Split licensing per docs/LICENSING.md.',
        granthas: [
          {
            id: 'sushruta',
            code: 'SS',
            total_chapters: 1,
            sthanas: [
              {
                id: 'sutrasthana',
                order: 1,
                chapter_count: 1,
                available_chapters: 1,
                chapters: [
                  {
                    adhyaya: 1,
                    path: 'samhita/sushruta/sutrasthana/chapter-01.json',
                    sha256: sha(chBuf),
                    bytes: chBuf.length,
                    verse_count: 1,
                  },
                ],
              },
            ],
          },
        ],
      })
    );
    fs.writeFileSync(
      path.join(tmpDir, 'data/qbank/manifest.json'),
      JSON.stringify({
        schema_version: '1.0.0',
        qbank_version: '0.1.0',
        generated_at: '2026-12-27T00:00:00Z',
        notes: 'test',
        shards: [
          {
            path: 'qbank/aiapget/test.json',
            sha256: sha(qBuf),
            bytes: qBuf.length,
            question_count: 1,
          },
        ],
      })
    );
    const vRes = validateCorpus({ rootDir: tmpDir });
    assert.equal(vRes.ok, false);
    assert.ok(vRes.errors.some((e) => e.includes('[unapproved_verified_status]')));
    assert.ok(vRes.errors.some((e) => e.includes('[unapproved_source]') && e.includes('GRETIL')));
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

await test('Commentary layer: Chakrapani all CS chapters + Arunadatta all AH chapters + Hemadri extant, Tika tab, not in mula totals', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/manifest.json'), 'utf8'));
  // Expectations derived from the manifest itself, not hardcoded totals.
  const total = manifest.commentaries.reduce((a, c) => a + c.record_count, 0);
  assert.ok(total > 0);
  assert.equal(
    manifest.commentaries.reduce((a, c) => a + c.mapped_count + c.unmapped_count, 0),
    total,
    'mapped + unmapped must equal commentary record total'
  );
  const chaptersBy = {};
  for (const c of manifest.commentaries) {
    chaptersBy[c.commentator_id] = (chaptersBy[c.commentator_id] || 0) + 1;
  }
  assert.equal(chaptersBy.chakrapani, 120, 'Chakrapanidatta covers all 120 Charaka chapters');
  assert.equal(chaptersBy.arunadatta, 120, 'Arunadatta covers all 120 AH chapters');
  assert.equal(chaptersBy.hemadri, 49, 'Hemadri extant on 49 AH chapters in eTexts edition');
  assert.equal(chaptersBy.adhamalla, 32, 'Adhamalla covers all 32 Sharangadhara chapters');
  assert.equal(chaptersBy.kashirama, 32, 'Kashirama covers all 32 Sharangadhara chapters');
  assert.equal(chaptersBy.unattributed, 2, '2 unattributed Sharangadhara tika chapters (UT.3-4)');
  assert.equal(chaptersBy.madhukosha, 70, 'Madhukosha covers all 70 Madhava chapters');
  assert.equal(chaptersBy.vachaspati, 69, 'Atankadarpana extant on 69 Madhava chapters in eTexts edition');
  const mulaVerses = manifest.granthas.flatMap((g) => g.sthanas.flatMap((s) => s.chapters))
    .reduce((a, c) => a + c.verse_count, 0);
  assert.equal(mulaVerses, 86640, 'commentary must not inflate mula total');
  for (const meta of manifest.commentaries) {
    const doc = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', meta.path), 'utf8'));
    assert.equal(doc.layer, 'commentary');
    if (meta.grantha === 'sushruta' && meta.commentator_id === 'gayadasa') {
      if (meta.sthana === 'nidanasthana') {
        assert.equal(doc.licence, 'Public Domain', `Expected Public Domain for ${meta.path}, got "${doc.licence}"`);
        assert.ok(String(doc.source_edition || '').includes('archive.org:dli.ministry.30779'), `Expected dli.ministry.30779 provenance in ${meta.path}`);
        assert.ok(doc.records.every((r) => r.licence === 'Public Domain' && String(r.source_edition || '').includes('archive.org:dli.ministry.30779')));
      } else {
        assert.ok(/CC BY-SA (?:3|4)\.0/.test(doc.licence), `Expected CC BY-SA 3.0/4.0 for ${meta.path}, got "${doc.licence}"`);
      }
    } else {
      assert.ok(doc.licence.includes('CC0'));
    }
    assert.equal(doc.records.length, meta.record_count);
    assert.ok(doc.records.every((r) => r.verification_status === 'draft'));
    if (meta.grantha_code === 'AH' && meta.sthana_code === 'SU' && meta.adhyaya === 1) {
      const covered = new Set(doc.records.flatMap((r) => r.verse_refs));
      assert.equal(covered.size, 50, `${meta.commentator} covers all 50 AH.SU.1 corpus verses`);
      assert.ok(covered.has('AH.SU.1.29plus1') && covered.has('AH.SU.1.48u'));
    }
    if (meta.grantha_code === 'CS' && meta.sthana_code === 'SU' && meta.adhyaya === 1) {
      const covered = new Set(doc.records.flatMap((r) => r.verse_refs));
      assert.equal(covered.size, 140, 'Chakrapanidatta covers all 140 CS.SU.1 corpus verses');
      assert.equal(doc.records.filter((r) => r.alignment_confidence === 'unmapped').length, 1,
        'CS.SU.1 only the colophon record is unmapped');
    }
  }
  const appJs = fs.readFileSync(path.join(ROOT, 'assets/js/app.js'), 'utf8');
  assert.ok(appJs.includes('data-tab="tika"') && appJs.includes('No tika bundled for this verse yet'));
  assert.ok(appJs.includes('currentCommentary'));
  assert.ok(appJs.includes('comByCommentator'), 'research panel summarises commentary by commentator');
});

await test('sr_queue backup import preserves pre-log SM-2 state when later review_log events exist', async () => {
  installMemoryIndexedDB();
  const dbMod = await import('../assets/js/db.js');
  await dbMod.wipeAllLocalData();

  const preLogIso = '2026-12-01T09:00:00.000Z';
  const postLogIso = '2026-12-20T09:00:00.000Z';
  const qid = 'Q.AIAPGET.CS.SU.1.PRELOG';

  // Seed a migrated v1/v2 card with 156-day interval and NO review_log yet
  await dbMod.putOne('sr_queue', {
    question_id: qid,
    reps: 5,
    interval_days: 156,
    ease_factor: 2.5,
    due_at: '2027-05-06T09:00:00.000Z',
    last_reviewed_at: preLogIso,
    answer_key_sig: 'sig-1',
  });

  // Merge a v3 backup that adds ONE later review_log event (quality: 4) after preLogIso
  const payloadWithLaterEvent = {
    app: 'ayurveda-pwa',
    app_version: '3.5.0',
    backup_version: 3,
    exported_at: postLogIso,
    data: {
      bookmarks: [],
      notes: [],
      recents: [],
      progress: [],
      translations_cache: [],
      settings: [],
      attempt_history: [],
      mistake_bank: [],
      sr_queue: [],
      mnemonics: [],
      review_log: [
        {
          event_id: '11111111-1111-4111-8111-111111111111',
          question_id: qid,
          answer_key_sig: 'sig-1',
          quality: 4,
          confidence: 'normal',
          is_correct: true,
          exam_mode: 'sprint',
          reviewed_at: postLogIso,
          updated_at: postLogIso,
          deleted: false,
        },
      ],
    },
  };

  await dbMod.importBackup(payloadWithLaterEvent, { mode: 'merge' });
  const afterFirst = await dbMod.getOne('sr_queue', qid);
  assert.equal(afterFirst.reps, 6, `expected reps=6 seeded from pre-log 5, got ${afterFirst.reps}`);
  assert.equal(
    afterFirst.interval_days,
    Math.round(156 * 2.5),
    `expected interval_days=390 from pre-log 156 * 2.5, got ${afterFirst.interval_days}`
  );

  // Exporting and re-importing the app's own backup MUST remain idempotent (must NOT reset to 1 day!)
  const selfBackup = await dbMod.exportBackup();
  await dbMod.importBackup(selfBackup, { mode: 'merge' });
  const afterSecond = await dbMod.getOne('sr_queue', qid);
  assert.equal(afterSecond.reps, 6, `idempotent re-import must keep reps=6, got ${afterSecond.reps}`);
  assert.equal(afterSecond.interval_days, 390, `idempotent re-import must keep interval_days=390, got ${afterSecond.interval_days}`);

  // Replace rating on that later event from 4 -> 5 via replaceReviewLogQuality must also preserve pre-log base
  await dbMod.replaceReviewLogQuality('11111111-1111-4111-8111-111111111111', 5, {
    questionId: qid,
    answerKeySig: 'sig-1',
    nowMs: Date.parse(postLogIso) + 60_000,
  });
  const afterRerate = await dbMod.getOne('sr_queue', qid);
  assert.equal(afterRerate.reps, 6, `re-rating post-log event must keep reps=6, got ${afterRerate.reps}`);
  assert.ok(afterRerate.interval_days >= 390, `re-rating quality 4->5 must keep interval >= 390, got ${afterRerate.interval_days}`);
});

await test('v3.33 UI: home search/continue first, collapsed groups, plain words, desktop split, source-shloka button', async () => {
  const appJs = fs.readFileSync(path.join(ROOT, 'assets/js/app.js'), 'utf8');
  const practiceJs = fs.readFileSync(path.join(ROOT, 'assets/js/practice-ui.js'), 'utf8');
  const appCss = fs.readFileSync(path.join(ROOT, 'assets/css/app.css'), 'utf8');
  const readingCss = fs.readFileSync(path.join(ROOT, 'assets/css/reading.css'), 'utf8');

  // Home: search, then Continue reading, then book groups
  const homeSearchAt = appJs.indexOf('id="home-search"');
  const continueAt = appJs.indexOf('${continueHtml}');
  const groupsAt = appJs.indexOf('class="grantha-switcher"');
  assert.ok(homeSearchAt > 0 && homeSearchAt < continueAt && continueAt < groupsAt, 'home order: search, continue, groups');
  assert.ok(appJs.includes('Continue reading') && appJs.includes('wireHomeSearch'));
  assert.ok(appJs.includes('<details class="grantha-group"'), 'book groups collapse');
  assert.ok(appJs.includes("grp.items.some((g) => g.id === activeGrantha.id) ? 'open' : ''"), 'only active group open');

  // Reader: compact head + clear always-visible detail buttons
  assert.ok(appJs.includes('reader-header compact'));
  for (const label of ['>Translation', '>Tika', '>Linked questions</button>']) {
    assert.ok(appJs.includes(label), `missing verse button ${label}`);
  }
  assert.ok(appJs.includes('verse-detail-buttons') && appJs.includes('verse-main') && appJs.includes('verse-side'));

  // Plain words: no user-visible jargon in app/practice UI source
  for (const bad of ['SM-2', 'Update Local Cache', 'Focus Step', 'Bring-your-own-cache', 'Save to Local Cache']) {
    assert.ok(!appJs.includes(bad), `app.js still shows ${bad}`);
    assert.ok(!practiceJs.includes(bad), `practice-ui.js still shows ${bad}`);
  }
  for (const good of ['Revision due', 'Edit my translation', 'One verse at a time']) {
    assert.ok(appJs.includes(good) || practiceJs.includes(good), `missing plain label ${good}`);
  }

  // Desktop: side menu + verse/commentary side by side at >=1024px
  assert.ok(appCss.includes('@media (min-width: 768px)') && appCss.includes('.bottom-nav'));
  assert.ok(readingCss.includes('@media (min-width: 1024px)') && readingCss.includes('.shloka-card.drawer-open'));
  assert.ok(readingCss.includes('grid-template-columns: minmax(0, 1fr) minmax(0, 1fr)'));

  // Question -> source shloka: present/absent/alternate linking fields
  const { getQuestionShlokaRefs } = await import('../assets/js/practice-ui.js');
  assert.deepEqual(getQuestionShlokaRefs({ shloka_refs: ['CS.SU.1.41'] }), ['CS.SU.1.41']);
  assert.deepEqual(getQuestionShlokaRefs({ shloka_refs: [] }), []);
  assert.deepEqual(getQuestionShlokaRefs({}), []);
  assert.deepEqual(getQuestionShlokaRefs(null), []);
  assert.deepEqual(
    getQuestionShlokaRefs({ linked_verses: [{ ref: 'AH.SU.1.7' }, 'AH.SU.1.7', { id: 'AH.SU.1.8' }] }),
    ['AH.SU.1.7', 'AH.SU.1.8']
  );
  assert.ok(practiceJs.includes('See source shloka'), 'source button label');
  assert.ok(appJs.includes('source-highlight'), 'reader highlights source verse');
});

await test('v3.36 IAST toggle: default off, clear On/Off toolbar+sticky toggle, verse+tika gated, persisted, translation unchanged', async () => {
  const appJs = fs.readFileSync(path.join(ROOT, 'assets/js/app.js'), 'utf8');
  const dbMod = await import('../assets/js/db.js');

  // Default: Devanagari only
  assert.equal(dbMod.DEFAULT_SETTINGS.showTransliteration, false, 'IAST must default off');

  // Clear labelled toggle in reader toolbar and sticky pill, pressed state exposed
  for (const id of ['btn-quick-translit', 'btn-sticky-translit']) {
    assert.ok(appJs.includes(`id="${id}"`), `missing IAST toggle ${id}`);
  }
  assert.ok(appJs.includes("IAST: ${state.settings.showTransliteration ? 'On' : 'Off'}"), 'toggle label must show IAST On/Off');
  assert.ok(appJs.includes('aria-label="IAST transliteration"'), 'toggle needs an accessible label');
  assert.ok(appJs.includes('aria-pressed="${Boolean(state.settings.showTransliteration)}"'), 'toggle needs aria-pressed state');

  // Verse and tika IAST only render when the setting is on
  assert.ok(appJs.includes('state.settings.showTransliteration && shloka.transliteration'), 'verse IAST gated by setting');
  assert.ok(appJs.includes('data-iast="verse"'), 'verse IAST block tagged');
  assert.ok(appJs.includes('state.settings.showTransliteration && r.text_iast'), 'tika IAST gated by setting (and non-empty)');
  assert.ok(appJs.includes('data-iast="tika"'), 'tika IAST block tagged');

  // Persisted across chapters/sessions via settings store, shared handler
  assert.ok(appJs.includes("await saveSetting('showTransliteration', state.settings.showTransliteration)"), 'toggle must persist setting');
  assert.ok(appJs.includes("getElementById('btn-sticky-translit')?.addEventListener('click', toggleTransliteration)"), 'sticky toggle wired');
  assert.ok(appJs.includes("getElementById('btn-quick-translit')?.addEventListener('click', toggleTransliteration)"), 'toolbar toggle wired');

  // Translation stays behind its own button/drawer, untouched by IAST toggle
  assert.ok(appJs.includes('data-action="drawer-tab" data-tab="translation"'), 'translation button unchanged');
  assert.ok(appJs.includes('data-action="drawer-tab" data-tab="tika"'), 'tika button unchanged');
});

await test('Charaka inline editorial markers extracted to notes & uncertain tokens retained verbatim', () => {
  const readVerse = (rel, id) => {
    const ch = JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
    const v = ch.shlokas.find((x) => x.id === id);
    assert.ok(v, `missing ${id} in ${rel}`);
    return v;
  };

  const sa28 = readVerse('data/samhita/charaka/sharirasthana/chapter-02.json', 'CS.SA.2.8');
  assert.ok(!sa28.sanskrit_devanagari.includes('विबद्धं इति पा+'), 'CS.SA.2.8 inline bracket removed from mūla');
  assert.ok(!sa28.transliteration.includes('vibaddhaṃ'), 'CS.SA.2.8 inline bracket removed from transliteration');
  assert.ok((sa28.notes || '').includes('विबद्धं इति पा+'), 'CS.SA.2.8 note preserved verbatim');

  const su27249 = readVerse('data/samhita/charaka/sutrasthana/chapter-27.json', 'CS.SU.27.249');
  assert.ok(!su27249.sanskrit_devanagari.includes('=सू.सू.45.142च्द्'), 'CS.SU.27.249 inline ref removed from mūla');
  assert.ok(su27249.sanskrit_devanagari.includes('वर्गोऽयं'), 'CS.SU.27.249 avagraha word preserved');
  assert.ok((su27249.notes || '').includes('Sū.sū.45.142cd'), 'CS.SU.27.249 cross-ref preserved in notes');

  const ci3188 = readVerse('data/samhita/charaka/chikitsasthana/chapter-03.json', 'CS.CI.3.188');
  assert.ok(!ci3188.sanskrit_devanagari.includes('चोम्मेन्तर्य्'), 'CS.CI.3.188 transliterated English note removed from mūla');
  assert.ok((ci3188.notes || '').includes('cakrapānidatta'), 'CS.CI.3.188 commentary note preserved in notes');
  assert.ok(!ci3188.translations?.en?.drift_status, 'CS.CI.3.188 cured to identical — must not stay flagged major_drift');

  const uncertainTargets = [
    ['data/samhita/charaka/chikitsasthana/chapter-06.json', 'CS.CI.6.41', '(यवानीम्?)'],
    ['data/samhita/charaka/chikitsasthana/chapter-07.json', 'CS.CI.7.13', '(-विस्फोटक-?)'],
    ['data/samhita/charaka/sharirasthana/chapter-08.json', 'CS.SA.8.5', '(?)'],
    ['data/samhita/charaka/sharirasthana/chapter-08.json', 'CS.SA.8.38', '(न्?)'],
    ['data/samhita/charaka/sharirasthana/chapter-08.json', 'CS.SA.8.47', '(अनुजागृयुर्?)'],
    ['data/samhita/charaka/sharirasthana/chapter-08.json', 'CS.SA.8.51', '(न्?)'],
    ['data/samhita/charaka/sharirasthana/chapter-08.json', 'CS.SA.8.55', '(च्छ्?)'],
    ['data/samhita/charaka/vimanasthana/chapter-08.json', 'CS.VI.8.87', '(ए?)'],
    ['data/samhita/sushruta/sutrasthana/chapter-39.json', 'SS.SU.39.10', '{??}'],
  ];
  for (const [rel, id, tok] of uncertainTargets) {
    const v = readVerse(rel, id);
    assert.ok(v.sanskrit_devanagari.includes(tok), `${id} must retain uncertain token ${tok}`);
    assert.ok(typeof v.notes === 'string' && v.notes.trim().length > 0, `${id} must carry a notes flag`);
  }
});

await test('Charaka drift flags preserve all 4,217 en translations, validate schema, and hide major_drift in UI', () => {
  const charakaDir = path.join(ROOT, 'data/samhita/charaka');
  let totalEn = 0;
  let majorFlagged = 0;
  let verifiedEn = 0;

  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.startsWith('chapter-') && entry.name.endsWith('.json')) {
        const ch = JSON.parse(fs.readFileSync(full, 'utf8'));
        for (const v of ch.shlokas) {
          const en = v.translations?.en;
          if (!en) continue;
          totalEn += 1;
          assert.ok(typeof en.text === 'string' && en.text.trim().length > 0, `${v.id} en text must remain intact`);
          if (en.verification_status === 'verified' || en.translation_status === 'verified') verifiedEn += 1;
          if (en.drift_status === 'major_drift') {
            majorFlagged += 1;
            assert.ok(typeof en.drift_note === 'string' && en.drift_note.trim().length > 0, `${v.id} needs drift_note`);
          }
        }
      }
    }
  };
  walk(charakaDir);

  assert.equal(totalEn, 4217, `all 4,217 Charaka en translations must be preserved, got ${totalEn}`);
  assert.equal(verifiedEn, 0, '0 Charaka en translations may be verified');
  assert.equal(majorFlagged, 29, `expected 29 retained major_drift entries after recheck (47 cleared), got ${majorFlagged}`);
  assert.ok(fs.existsSync(path.join(ROOT, 'docs/charaka-translation-drift-report.md')), 'drift report exists');
  const ch1 = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/samhita/charaka/chikitsasthana/chapter-01.json'), 'utf8'));
  const ci1456 = ch1.shlokas.find((v) => v.id === 'CS.CI.1.4-56');
  const ci1352 = ch1.shlokas.find((v) => v.id === 'CS.CI.1.3-52');
  assert.ok(!ci1456.translations?.en?.drift_status, 'CS.CI.1.4-56 en matches mūla — cleared');
  assert.equal(ci1352.translations?.en?.drift_status, 'major_drift', 'CS.CI.1.3-52 real mismatch — retained hidden');
  const heat = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/qbank/heat-map.json'), 'utf8'));
  assert.equal(heat.linked_questions, 1274, `expected 1274 linked PYQs (after merging duplicate SH.UT.3.16 pair), got ${heat.linked_questions}`);

  // Validator accepts valid drift_status and rejects invalid values
  const mkChapter = (driftStatus) => ({
    schema_version: '1.0.0',
    grantha: 'charaka',
    grantha_code: 'CS',
    sthana: 'sutrasthana',
    sthana_code: 'SU',
    adhyaya: 1,
    title_en: 'Test',
    title_sanskrit: 'परीक्षा',
    source_edition: 'SARIT TEI XML (CC BY-SA 3.0)',
    verification_status: 'draft',
    shlokas: [
      {
        id: 'CS.SU.1.1',
        grantha: 'charaka',
        sthana: 'sutrasthana',
        adhyaya: 1,
        verse_number: 1,
        sanskrit_devanagari: 'अथातः',
        source_edition: 'SARIT TEI XML (CC BY-SA 3.0)',
        verification_status: 'draft',
        translations: {
          en: {
            text: 'Draft text',
            source: 'test',
            updated_at: '2026-12-27T00:00:00Z',
            verification_status: 'draft',
            drift_status: driftStatus,
            drift_note: 'Length drift check',
          },
        },
      },
    ],
  });
  const okErrors = [];
  validateChapterObject(mkChapter('major_drift'), 'test-ok', okErrors, new Map());
  assert.equal(okErrors.length, 0, `expected valid drift_status to pass: ${okErrors.join('; ')}`);

  const badErrors = [];
  validateChapterObject(mkChapter('invalid_flag'), 'test-bad', badErrors, new Map());
  assert.ok(badErrors.some((e) => e.includes('invalid drift_status')), `expected invalid drift_status error, got ${badErrors.join('; ')}`);

  // Reader UI hides only corpus major_drift entries and keeps info sheet metadata
  const appJs = fs.readFileSync(path.join(ROOT, 'assets/js/app.js'), 'utf8');
  assert.ok(appJs.includes("e.origin === 'corpus' && e.drift_status === 'major_drift'"), 'UI checks corpus major_drift flag');
  assert.ok(appJs.includes('Draft translation hidden pending recheck'), 'UI renders honest hidden notice');
  assert.ok(appJs.includes("['Drift Flag', driftLabel]"), 'info sheet surfaces drift flag');
});

await testAsync('Practice tab: concurrent Q-Bank loading, partial-load tracking & stale-route guard', async () => {
  const { loadAllQuestions } = await import('../assets/js/qbank.js');
  const origFetch = globalThis.fetch;
  let inFlight = 0;
  let maxInFlight = 0;
  try {
    globalThis.fetch = async (url) => {
      const s = String(url);
      if (s.endsWith('/data/qbank/manifest.json')) {
        return {
          ok: true,
          json: async () => ({
            shards: [
              { path: 'qbank/t/s1.json', sha256: '1' },
              { path: 'qbank/t/s2.json', sha256: '2' },
              { path: 'qbank/t/s3.json', sha256: '3' },
              { path: 'qbank/t/s4.json', sha256: '4' },
            ],
          }),
        };
      }
      inFlight += 1;
      maxInFlight = Math.max(maxInFlight, inFlight);
      await new Promise((r) => setTimeout(r, 20));
      inFlight -= 1;
      if (s.includes('s3.json')) {
        return { ok: false, status: 503, json: async () => ({}) };
      }
      const id = s.match(/s(\d)\.json/)[1];
      return {
        ok: true,
        json: async () => ({ questions: [{ id: `Q.${id}` }] }),
      };
    };

    const res = await loadAllQuestions({ forceRefresh: true, concurrency: 4 });
    assert.ok(maxInFlight >= 2, `expected concurrent shard fetches, got maxInFlight=${maxInFlight}`);
    assert.equal(res.totalShards, 4);
    assert.equal(res.loadedShards, 3);
    assert.equal(res.isComplete, false, 'missing shard must mark load incomplete');
    assert.deepEqual(
      res.questions.map((q) => q.id),
      ['Q.1', 'Q.2', 'Q.4'],
      'concurrent load must preserve manifest shard order'
    );
  } finally {
    globalThis.fetch = origFetch;
  }

  const practiceJs = fs.readFileSync(path.join(ROOT, 'assets/js/practice-ui.js'), 'utf8');
  assert.ok(practiceJs.includes('Loading question bank…'), 'Practice renders immediate loading state');
  assert.ok(practiceJs.includes('if (!isActive()) return;'), 'Practice guards against stale async route overwrite');
  assert.ok(practiceJs.includes('allQuestionsComplete'), 'Practice does not permanently pin partial shard loads');

  const appJs = fs.readFileSync(path.join(ROOT, 'assets/js/app.js'), 'utf8');
  assert.ok(appJs.includes('let routeRenderSeq = 0;') && appJs.includes("isActive: () => seq === routeRenderSeq && parseRoute().view === 'practice'"));
});

await testAsync('Practice v3.47.1: deterministic Samhita/Exam/Subject sorting, link filtering, lazy grouping & Open <verse>', async () => {
  const {
    parseShlokaRef,
    compareBySamhita,
    compareByExamYear,
    compareBySubject,
    filterQuestionsByLinkStatus,
    groupQuestions,
  } = await import('../assets/js/qbank.js');

  assert.deepEqual(parseShlokaRef('CS.CI.10.3-5'), {
    ref: 'CS.CI.10.3-5',
    granthaCode: 'CS',
    sthanaCode: 'CI',
    adhyaya: 10,
    verseNum: 3,
    verseSub: '5',
    verseSubNum: 5,
  });
  assert.equal(parseShlokaRef(''), null);

  const sample = [
    { id: 'Q.UNLINKED', exam_tracks: ['UPSC'], year: null, subject: 'swasthavritta', shloka_refs: [] },
    { id: 'Q.CS.CI.10.2', exam_tracks: ['AIAPGET'], year: 2021, subject: 'kayachikitsa', shloka_refs: ['CS.CI.10.2'] },
    { id: 'Q.CS.SU.2.10', exam_tracks: ['AIAPGET'], year: 2025, subject: 'samhita-siddhanta', shloka_refs: ['CS.SU.2.10'] },
    { id: 'Q.CS.SU.10.1', exam_tracks: ['STATE_PSC'], year: 2024, subject: 'samhita-siddhanta', shloka_refs: ['CS.SU.10.1'] },
    { id: 'Q.SS.SU.1.1', exam_tracks: ['AIAPGET'], year: 2025, subject: 'shalya-tantra', shloka_refs: ['SS.SU.1.1'] },
    { id: 'Q.CS.SU.2.3', exam_tracks: ['STATE_PSC'], year: 2020, subject: 'kayachikitsa', shloka_refs: ['CS.SU.2.3'] },
  ];

  // Canonical Samhita order: CS.SU.2.3 < CS.SU.2.10 < CS.SU.10.1 < CS.CI.10.2 < SS.SU.1.1 < unlinked
  const bySamhita = sample.slice().sort((a, b) => compareBySamhita(a, b));
  assert.deepEqual(
    bySamhita.map((q) => q.id),
    ['Q.CS.SU.2.3', 'Q.CS.SU.2.10', 'Q.CS.SU.10.1', 'Q.CS.CI.10.2', 'Q.SS.SU.1.1', 'Q.UNLINKED']
  );

  // Exam & Year order: AIAPGET 2025 -> 2021 -> State PSC 2024 -> 2020 -> UPSC undated
  const byExam = sample.slice().sort(compareByExamYear);
  assert.deepEqual(
    byExam.map((q) => q.id),
    ['Q.CS.SU.2.10', 'Q.SS.SU.1.1', 'Q.CS.CI.10.2', 'Q.CS.SU.10.1', 'Q.CS.SU.2.3', 'Q.UNLINKED']
  );

  // Subject order
  const bySubj = sample.slice().sort((a, b) => compareBySubject(a, b));
  assert.deepEqual(
    bySubj.map((q) => q.id),
    ['Q.CS.SU.2.3', 'Q.CS.CI.10.2', 'Q.CS.SU.2.10', 'Q.CS.SU.10.1', 'Q.SS.SU.1.1', 'Q.UNLINKED']
  );

  // Link filtering
  assert.equal(filterQuestionsByLinkStatus(sample, 'all').length, 6);
  assert.equal(filterQuestionsByLinkStatus(sample, 'linked').length, 5);
  assert.equal(filterQuestionsByLinkStatus(sample, 'unlinked').length, 1);

  // Grouping keeps Unlinked / General cleanly last under Samhita view
  const sGroups = groupQuestions(sample, { groupBy: 'samhita', linkFilter: 'all' });
  assert.deepEqual(
    sGroups.map((g) => g.key),
    ['samhita::CS', 'samhita::SS', 'samhita::unlinked']
  );
  assert.equal(sGroups[2].title, 'Unlinked / General');
  assert.equal(sGroups[0].linkedCount, 4);

  const eGroups = groupQuestions(sample, { groupBy: 'exam', linkFilter: 'linked' });
  assert.deepEqual(
    eGroups.map((g) => g.key),
    ['exam::aiapget::2025', 'exam::aiapget::2021', 'exam::state-psc::2024', 'exam::state-psc::2020']
  );

  // UI contracts: lazy accordions, Open <verse>, unlinked fallback, temporary source-highlight
  const practiceJs = fs.readFileSync(path.join(ROOT, 'assets/js/practice-ui.js'), 'utf8');
  assert.ok(practiceJs.includes('Open ${escapeHtml(ref)}'), 'renders Open <verse> button');
  assert.ok(practiceJs.includes('showEmptyFallback: true'), 'renders graceful fallback when unlinked');
  assert.ok(practiceJs.includes('data-qb-group-by="samhita"') && practiceJs.includes('data-qb-group-by="exam"') && practiceJs.includes('data-qb-group-by="subject"'));
  assert.ok(practiceJs.includes('data-qb-link-filter="all"') && practiceJs.includes('data-qb-link-filter="linked"') && practiceJs.includes('data-qb-link-filter="unlinked"'));
  assert.ok(practiceJs.includes('data-qb-body="${escapeHtml(g.key)}" hidden'), 'accordion bodies stay unrendered/hidden until expanded');

  const appJs = fs.readFileSync(path.join(ROOT, 'assets/js/app.js'), 'utf8');
  assert.ok(appJs.includes("classList.add('focused', 'source-highlight')") && appJs.includes("classList.remove('focused', 'source-highlight')"));
  const appCss = fs.readFileSync(path.join(ROOT, 'assets/css/app.css'), 'utf8');
  assert.ok(appCss.includes('@keyframes source-verse-pulse') && appCss.includes('.qb-group-summary'));
});

await testAsync('Exam Heat Map v3.47.2: unique-ID deduplication, exam & multi-year/undated filters, live Q-Bank parity', async () => {
  const {
    computeExamHeatMap,
    filterQuestionsByExamAndYears,
    getAvailableHeatMapFacets,
    UNDATED_YEAR_KEY,
  } = await import('../assets/js/qbank.js');

  // Synthetic multi-link & duplicate-ref items to prove zero double-counting
  const sample = [
    {
      id: 'Q.MULTI.SAME_CH',
      exam_tracks: ['AIAPGET'],
      year: 2025,
      shloka_refs: ['CS.CI.13.129', 'CS.CI.13.130', 'CS.CI.13.129'],
    },
    {
      id: 'Q.MULTI.CROSS_CH',
      exam_tracks: ['AIAPGET'],
      year: 2024,
      shloka_refs: ['CS.SU.1.2', 'SS.SU.1.2'],
    },
    {
      id: 'Q.UNDATED',
      exam_tracks: ['UPSC'],
      year: null,
      shloka_refs: ['CS.SU.1.2'],
    },
    {
      id: 'Q.NO_LINK',
      exam_tracks: ['BHU_RET'],
      year: 2023,
      shloka_refs: [],
    },
    {
      id: 'Q.DUP_OBJ',
      exam_tracks: ['STATE_PSC'],
      year: 2022,
      shloka_refs: ['CS.SU.1.2'],
    },
    {
      id: 'Q.DUP_OBJ',
      exam_tracks: ['STATE_PSC'],
      year: 2022,
      shloka_refs: ['CS.SU.1.2'],
    },
  ];

  const all = computeExamHeatMap(sample);
  assert.equal(all.totalQuestions, 5, 'duplicate question IDs must deduplicate in totalQuestions');
  assert.equal(all.linkedUniqueCount, 4, 'multi-ref and cross-chapter items count once in linkedUniqueCount');
  assert.equal(all.unlinkedCount, 1);

  const csCi13 = all.chapters.find((c) => c.key === 'CS.CI.13');
  assert.equal(csCi13.count, 1, '3 refs inside same chapter count as 1 unique question');
  assert.equal(csCi13.verseCount, 2, 'duplicate CS.CI.13.129 ref deduplicates to 2 unique verses');

  const csSu1 = all.chapters.find((c) => c.key === 'CS.SU.1');
  assert.equal(csSu1.count, 3, 'Q.DUP_OBJ counted once in CS.SU.1');

  const ssSu1 = all.chapters.find((c) => c.key === 'SS.SU.1');
  assert.equal(ssSu1.count, 1, 'cross-chapter Q.MULTI.CROSS_CH appears once in SS.SU.1');

  // Exam & multi-year filtering incl. undated
  const aiapgetMultiYear = computeExamHeatMap(sample, { exam: 'aiapget', years: ['2025', '2024'] });
  assert.equal(aiapgetMultiYear.linkedUniqueCount, 2);
  assert.equal(aiapgetMultiYear.chapterCount, 3);

  const onlyUndated = filterQuestionsByExamAndYears(sample, { years: new Set([UNDATED_YEAR_KEY]) });
  assert.deepEqual(onlyUndated.map((q) => q.id), ['Q.UNDATED']);

  const facets = getAvailableHeatMapFacets(sample);
  assert.deepEqual(facets.years, ['2025', '2024', '2023', '2022', 'undated']);
  assert.ok(facets.exams.includes('aiapget') && facets.exams.includes('upsc') && facets.exams.includes('bhu-ret'));

  // Sanity check against live 139-shard / 13,579-question Q-Bank manifest on disk
  const qbManifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/qbank/manifest.json'), 'utf8'));
  const diskHeat = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/qbank/heat-map.json'), 'utf8'));
  const allDiskQuestions = [];
  for (const s of qbManifest.shards) {
    const d = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', s.path), 'utf8'));
    for (const q of d.questions || []) allDiskQuestions.push(q);
  }
  const liveHm = computeExamHeatMap(allDiskQuestions);
  assert.equal(liveHm.totalQuestions, 13579);
  assert.equal(liveHm.linkedUniqueCount, diskHeat.linked_questions);

  const practiceJs = fs.readFileSync(path.join(ROOT, 'assets/js/practice-ui.js'), 'utf8');
  assert.ok(practiceJs.includes('Linked PYQs (unique)'), 'explicit unique linked PYQs label');
  assert.ok(practiceJs.includes('id="hm-reset-filters"'), 'clear/reset control present');
  assert.ok(practiceJs.includes('data-hm-year=') && practiceJs.includes('data-hm-exam='));
});

await testAsync('Phase 3 & 4 v3.50.9: SM-2 cloze recall masking, non-mutation & Charaka tap-a-word glosses', async () => {
  const {
    makeShlokaSrKey,
    buildClozeSegments,
    devanagariToIast,
    tokenizeSanskritLine,
    buildWordGlossIndex,
    lookupWordGloss,
  } = await import('../assets/js/study-tools.js');
  const dbMod = await import('../assets/js/db.js');

  // 1) SM-2 shloka key namespacing
  assert.equal(makeShlokaSrKey('CS.SU.1.1'), 'shloka::CS.SU.1.1');
  assert.equal(makeShlokaSrKey('shloka::CS.SU.1.1'), 'shloka::CS.SU.1.1');

  // 2) Multi-line cloze keeps line 0 as cue, masks lines 1+, never mutates source
  const multi = {
    id: 'CS.SU.1.42',
    sanskrit_devanagari: 'शरीरेन्द्रियसत्त्वात्मसंयोगो धारि जीवितम्।\nनित्यगश्चानुबन्धश्च पर्यायैरायुरुच्यते॥',
    pada_breaks: [
      'शरीरेन्द्रियसत्त्वात्मसंयोगो धारि जीवितम्।',
      'नित्यगश्चानुबन्धश्च पर्यायैरायुरुच्यते॥',
    ],
  };
  const origText = multi.sanskrit_devanagari;
  const planLines = buildClozeSegments(multi, { usePadaBreaks: true });
  assert.equal(planLines.mode, 'lines');
  assert.equal(planLines.segments.length, 2);
  assert.equal(planLines.segments[0].masked, false);
  assert.equal(planLines.segments[1].masked, true);
  assert.equal(multi.sanskrit_devanagari, origText, 'cloze masking must never mutate sanskrit_devanagari');

  // 3) Single-line sutra falls back to word masking
  const single = {
    id: 'CS.SU.1.1',
    sanskrit_devanagari: 'अथातो दीर्घञ्जीवितीयमध्यायं व्याख्यास्यामः॥',
  };
  const planWords = buildClozeSegments(single);
  assert.equal(planWords.mode, 'words');
  assert.equal(planWords.segments[0].masked, false);
  assert.equal(planWords.segments[planWords.segments.length - 1].masked, true);

  // 4) SM-2 rating persists into sr_queue via scheduleSrReview
  const srKey = makeShlokaSrKey('CS.SU.1.1');
  const savedSr = await dbMod.scheduleSrReview(srKey, 4, Date.now(), { examMode: 'shloka_recall' });
  assert.equal(savedSr.question_id, srKey);
  assert.equal(savedSr.last_quality, 4);
  assert.ok(savedSr.reps >= 1 && savedSr.interval_days >= 1);

  // 5) Devanagari -> IAST & word tokenization
  assert.equal(devanagariToIast('व्याख्यास्यामः'), 'vyākhyāsyāmaḥ');
  const toks = tokenizeSanskritLine('अथातो व्याख्यास्यामः॥');
  assert.equal(toks.filter((t) => t.isWord).length, 2);

  // 6) Real Charaka CS.SU.1 word_by_word index + major_drift exclusion
  const ch1 = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/samhita/charaka/sutrasthana/chapter-01.json'), 'utf8'));
  const driftFixture = {
    grantha: 'charaka',
    sthana: 'sutrasthana',
    adhyaya: 99,
    title_en: 'Drift Test',
    shlokas: [
      {
        id: 'CS.SU.99.1',
        translations: {
          en: {
            drift_status: 'major_drift',
            word_by_word: [{ term: 'driftedword', gloss: 'should never be indexed' }],
          },
        },
      },
    ],
  };
  const glossIdx = buildWordGlossIndex([ch1, driftFixture]);
  assert.ok(glossIdx.size > 1000, `expected >1000 CS.SU.1 gloss entries, got ${glossIdx.size}`);

  const exactHit = lookupWordGloss('व्याख्यास्यामः', glossIdx, { preferredRef: 'CS.SU.1.1' });
  assert.equal(exactHit.found, true);
  assert.equal(exactHit.matchType, 'exact');
  assert.equal(exactHit.matches[0].sourceRef, 'CS.SU.1.1');
  assert.ok(exactHit.matches[0].gloss.toLowerCase().includes('expound'));

  const compoundHit = lookupWordGloss('दीर्घञ्जीवितीयमध्यायं', glossIdx, { preferredRef: 'CS.SU.1.1' });
  assert.equal(compoundHit.found, true);
  assert.equal(compoundHit.matchType, 'compound');
  assert.ok(compoundHit.matches.some((m) => m.term === 'adhyāyam'));

  const driftedMiss = lookupWordGloss('driftedword', glossIdx);
  assert.equal(driftedMiss.found, false, 'major_drift glosses must be excluded from lookup index');
  assert.equal(driftedMiss.label, 'Draft / Unlisted gloss');

  const unknownMiss = lookupWordGloss('क्स्झ्फ', glossIdx);
  assert.equal(unknownMiss.found, false);
  assert.equal(unknownMiss.status, 'unlisted');
  assert.equal(unknownMiss.label, 'Draft / Unlisted gloss');

  // 7) UI & reduced-motion contracts
  const appJs = fs.readFileSync(path.join(ROOT, 'assets/js/app.js'), 'utf8');
  assert.ok(appJs.includes('id="btn-recall-mode"') && appJs.includes('Draft / Unlisted gloss'));
  assert.ok(appJs.includes('scheduleSrReview(makeShlokaSrKey(vid)'));
  const readingCss = fs.readFileSync(path.join(ROOT, 'assets/css/reading.css'), 'utf8');
  assert.ok(readingCss.includes('prefers-reduced-motion: reduce') && readingCss.includes('.cloze-seg.masked'));
});

await testAsync('Practise hub v3.50.9: daily/challenge determinism, mastery, readiness, bot, plan', async () => {
  const px = await import('../assets/js/practise-extras.js');
  const qs = Array.from({length: 60}, (_, i) => ({
    id: `Q${i}`, subject: i % 2 ? 'shalya' : 'kaya', status: i === 59 ? 'retired' : 'draft',
    shloka_refs: i % 3 ? [`CS.SU.1.${i + 1}`] : [], options: ['a','b'], correct_index: 0, prompt: `p${i}`,
  }));
  const d1 = px.dailyChallenge(qs, '2026-12-28', 10).map(q => q.id);
  const d2 = px.dailyChallenge(qs, '2026-12-28', 10).map(q => q.id);
  assert.deepEqual(d1, d2);
  assert.equal(d1.length, 10);
  assert.ok(!d1.includes('Q59'));
  assert.ok(px.shlokaOfDay(qs, '2026-12-28').ref.startsWith('CS.SU.1.'));
  assert.deepEqual(
    px.challengeQuestions(qs, 'abc', 10).map(q => q.id),
    px.challengeQuestions(qs, 'abc', 10).map(q => q.id));
  assert.equal(px.parseChallengeSeed('#/practice/challenge/abc123'), 'abc123');
  const bot = px.botTarget('2026-12-28', 10);
  assert.ok(bot >= 3 && bot <= 10);
  const attempts = [
    {question_id:'Q0', is_correct:true, is_skipped:false},
    {question_id:'Q2', is_correct:false, is_skipped:false},
    {question_id:'Q1', is_correct:true, is_skipped:false},
  ];
  const mastery = px.subjectMastery(qs, attempts);
  assert.ok(mastery.length >= 2 && mastery.every(r => r.coveragePct >= 0));
  const ready = px.readinessScore(qs, attempts, 7);
  assert.ok(ready.score > 0 && ready.accuracyPct === 67);
  assert.equal(px.readinessScore(qs, [], 0).score, 0);
  const plan = px.studyPlan(qs, attempts, '2027-01-27', Date.parse('2026-12-28'));
  assert.equal(plan.daysLeft, 30);
  assert.equal(plan.dailyTarget, 50);
  const html = px.practiseExtrasHtml({questions: qs, attempts, mistakes: [], qBookmarks: ['Q1'],
    streak: {streakDays: 2}, heatChapters: [{key:'CS.SU.4', count: 28}], examDate: null});
  for (const label of ['Daily Challenge','High-Yield','Previous Papers','Flashcards','Saved Questions','Mastery','Challenge a Friend','Bot Battle','Readiness'])
    assert.ok(html.includes(label), label);
  const ui = fs.readFileSync(path.join(ROOT, 'assets/js/practice-ui.js'), 'utf8');
  assert.ok(ui.includes('wirePractiseExtras') && ui.includes('data-qb-star-q'));
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  assert.ok(sw.includes('practise-extras.js') && sw.includes('3.50.42'));
});

await testAsync('Stage 2A parity: schemas, optional relationships, AN in qbank.js, total_questions & tiers prose', async () => {
  const valSrc = fs.readFileSync(path.join(ROOT, 'scripts/validate-corpus.mjs'), 'utf8');
  const mapPairs = [...valSrc.matchAll(/\['([a-z0-9-]+)',\s*'([A-Z]{2})'\]/g)];
  const expectedIds = mapPairs.map((m) => m[1]);
  const expectedCodes = mapPairs.map((m) => m[2]);
  assert.equal(expectedIds.length, 22);
  assert.equal(new Set(expectedIds).size, 22);
  assert.equal(new Set(expectedCodes).size, 22);

  // 1) qbank.schema.json
  const qbSchema = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/schema/qbank.schema.json'), 'utf8'));
  const qp = qbSchema.properties.questions.items.properties;
  assert.deepEqual(qp.exam_tracks.items.enum, ['AIAPGET', 'UPSC', 'STATE_PSC', 'UGC_NET', 'BHU_RET']);
  assert.deepEqual(qp.pyq_occurrences.items.properties.exam.enum, ['AIAPGET', 'UPSC', 'STATE_PSC', 'UGC_NET', 'BHU_RET']);
  assert.deepEqual(qp.grantha.enum, [...expectedIds, 'modern', null]);
  for (const pat of [qp.shloka_refs.items.pattern, qp.shloka_links.items.properties.ref.pattern]) {
    const re = new RegExp(pat);
    for (const c of expectedCodes) {
      assert.ok(re.test(`${c}.SU.1.1`), `qbank.schema regex should match ${c}.SU.1.1`);
    }
  }

  // 2) chapter.schema.json (no duplicate enum entries + optional relationships block)
  const chSchema = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/schema/chapter.schema.json'), 'utf8'));
  assert.deepEqual(chSchema.properties.grantha.enum, expectedIds);
  assert.deepEqual(chSchema.properties.grantha_code.enum, expectedCodes);
  const shlokaSchema = chSchema.properties.shlokas.items;
  assert.deepEqual(shlokaSchema.properties.grantha.enum, expectedIds);
  assert.equal(new Set(shlokaSchema.properties.grantha.enum).size, shlokaSchema.properties.grantha.enum.length);
  const shlokaIdRe = new RegExp(shlokaSchema.properties.id.pattern);
  for (const c of expectedCodes) {
    assert.ok(shlokaIdRe.test(`${c}.SU.1.1`), `chapter.schema shloka id regex should match ${c}.SU.1.1`);
  }
  assert.ok(!shlokaSchema.required.includes('relationships'), 'relationships must remain optional');
  const rel = shlokaSchema.properties.relationships;
  assert.equal(rel.type, 'array');
  assert.equal(rel.items.properties.status.default, 'draft');
  assert.deepEqual(rel.items.properties.type.enum, ['parallel', 'citation', 'commentary', 'variant']);
  assert.ok(new RegExp(rel.items.properties.target_ref.pattern).test('KS.KH.1.1'));
  assert.ok(new RegExp(rel.items.properties.target_ref.pattern).test('AN.VA.1.1'));

  // 3) manifest.schema.json
  const mfSchema = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/schema/manifest.schema.json'), 'utf8'));
  assert.deepEqual(mfSchema.properties.granthas.items.properties.id.enum, expectedIds);
  assert.deepEqual(mfSchema.properties.granthas.items.properties.code.enum, expectedCodes);

  // 4) qbank-manifest.schema.json + data/qbank/manifest.json total_questions
  const qmSchema = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/schema/qbank-manifest.schema.json'), 'utf8'));
  assert.equal(qmSchema.properties.total_questions.type, 'integer');
  const qm = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/qbank/manifest.json'), 'utf8'));
  const sumQ = qm.shards.reduce((acc, s) => acc + s.question_count, 0);
  assert.equal(qm.total_questions, sumQ);
  assert.equal(qm.total_questions, 13579);

  // 5) data/manifest.json tiers/works prose consistency
  const dm = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/manifest.json'), 'utf8'));
  const other = dm.tiers.find((t) => t.id === 'other_samhita');
  assert.ok(!/Ashtanga Nighantu not imported/i.test(other.note));
  assert.ok(!/chapters 1-5 of 16/i.test(other.note));
  assert.ok(other.note.includes('408 draft records') && other.note.includes('38 chapters'));
  const rk = other.works.find((w) => w.id === 'rasaratnakara');
  const ay = other.works.find((w) => w.id === 'ayurvedasutram');
  const an = other.works.find((w) => w.id === 'ashtanga-nighantu');
  assert.ok(rk.note.includes('38 chapters') && rk.note.includes('3,790'));
  assert.ok(ay.note.includes('16/16 chapters') && ay.note.includes('1,321'));
  assert.ok(an.note.includes('408 records'));

  // 6) assets/js/qbank.js AN handling + zero AH.KS / KS.* prefix collision
  const qbMod = await import('../assets/js/qbank.js');
  assert.ok(qbMod.CANONICAL_GRANTHA_ORDER.includes('AN'));
  assert.deepEqual(qbMod.CANONICAL_STHANA_ORDER.AN, ['VA']);
  assert.equal(qbMod.parseShlokaRef('AN.VA.1.1')?.granthaCode, 'AN');
  assert.equal(qbMod.parseShlokaRef('AH.KS.1.1')?.granthaCode, 'AH');
  assert.equal(qbMod.parseShlokaRef('AH.KS.1.1')?.sthanaCode, 'KS');
  assert.equal(qbMod.parseShlokaRef('KS.KH.1.1')?.granthaCode, 'KS');
  assert.equal(qbMod.parseShlokaRef('KS.KH.1.1')?.sthanaCode, 'KH');
});

await testAsync('Stage 2B: AH.KS vs KS.* anchored parsing/grouping, AN sorting, parity/doc guards & CI paths', async () => {
  const os = await import('node:os');
  const qb = await import('../assets/js/qbank.js');
  const { checkSchemaParity } = await import('../scripts/check-schema-parity.mjs');
  const { checkDocCounts } = await import('../scripts/check-doc-counts.mjs');

  // 1) Anchored AH.KS (sthana) vs KS.* (grantha) parsing, sorting, grouping & heat map
  const qAH = { id: 'Q.TEST.AH.KS.1', exam_tracks: ['AIAPGET'], year: 2024, shloka_refs: ['AH.KS.1.2'], subject: 'kalpa' };
  const qKSsu = { id: 'Q.TEST.KS.SU.1', exam_tracks: ['AIAPGET'], year: 2024, shloka_refs: ['KS.SU.18.1'], subject: 'kaumarabhritya' };
  const qKSkh = { id: 'Q.TEST.KS.KH.1', exam_tracks: ['AIAPGET'], year: 2024, shloka_refs: ['KS.KH.1.1'], subject: 'kaumarabhritya' };
  const qMP = { id: 'Q.TEST.MP.VA.1', exam_tracks: ['STATE_PSC'], year: 2023, shloka_refs: ['MP.VA.1.5'], subject: 'dravyaguna' };
  const qAN = { id: 'Q.TEST.AN.VA.1', exam_tracks: ['STATE_PSC'], year: 2023, shloka_refs: ['AN.VA.1.1'], subject: 'dravyaguna' };

  const ahParsed = qb.parseShlokaRef('AH.KS.1.2');
  const ksParsed = qb.parseShlokaRef('KS.KH.1.1');
  assert.deepEqual(
    { g: ahParsed.granthaCode, s: ahParsed.sthanaCode, a: ahParsed.adhyaya, v: ahParsed.verseNum },
    { g: 'AH', s: 'KS', a: 1, v: 2 },
  );
  assert.deepEqual(
    { g: ksParsed.granthaCode, s: ksParsed.sthanaCode, a: ksParsed.adhyaya, v: ksParsed.verseNum },
    { g: 'KS', s: 'KH', a: 1, v: 1 },
  );

  const sorted = [qAN, qKSkh, qMP, qAH, qKSsu].sort((a, b) => qb.compareBySamhita(a, b));
  assert.deepEqual(
    sorted.map((q) => q.id),
    ['Q.TEST.AH.KS.1', 'Q.TEST.KS.SU.1', 'Q.TEST.KS.KH.1', 'Q.TEST.MP.VA.1', 'Q.TEST.AN.VA.1'],
    'AH.KS must sort under AH before KS, KS.SU before KS.KH, and AN right after MP',
  );

  const groups = qb.groupQuestions([qAN, qKSkh, qMP, qAH, qKSsu], { groupBy: 'samhita' });
  assert.deepEqual(groups.map((g) => g.key), ['samhita::AH', 'samhita::KS', 'samhita::MP', 'samhita::AN']);
  assert.deepEqual(groups.find((g) => g.key === 'samhita::AH').items.map((q) => q.id), ['Q.TEST.AH.KS.1']);
  assert.deepEqual(groups.find((g) => g.key === 'samhita::KS').items.map((q) => q.id), ['Q.TEST.KS.SU.1', 'Q.TEST.KS.KH.1']);
  assert.equal(groups.find((g) => g.key === 'samhita::AN').title, 'Aṣṭāṅga Nighaṇṭu');

  const heat = qb.computeExamHeatMap([qAH, qKSkh, qAN]);
  const heatKeys = heat.chapters.map((c) => `${c.granthaCode}.${c.sthanaCode}.${c.adhyaya}`);
  assert.deepEqual(heatKeys.sort(), ['AH.KS.1', 'AN.VA.1', 'KS.KH.1']);

  // 2) Live repo check-schema-parity.mjs passes with 0 errors and recognizes partial texts
  const parity = await checkSchemaParity({ rootDir: ROOT });
  assert.equal(parity.ok, true, parity.errors.join('; '));
  assert.equal(parity.stats.granthas, 22);
  assert.equal(parity.stats.chapters, 1401);
  assert.equal(parity.stats.shlokas, 86640);
  assert.equal(parity.stats.verifiedShlokas, 0);
  assert.equal(parity.stats.commentaryFiles, 500);
  assert.equal(parity.stats.commentaryRecords, 15459);
  assert.equal(parity.stats.qbankShards, 139);
  assert.equal(parity.stats.qbankQuestions, 13579);
  assert.ok(parity.stats.partialSthanas > 0);
  assert.ok(parity.warnings.some((w) => w.includes('kashyapa/khilasthana')));

  // 3) Synthetic fixture: missing enum + duplicate enum + wrong total_questions FAIL; declared partial WARNs
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ayur-parity-'));
  try {
    fs.mkdirSync(path.join(tmp, 'data', 'schema'), { recursive: true });
    fs.mkdirSync(path.join(tmp, 'data', 'samhita', 'kashyapa', 'sutrasthana'), { recursive: true });
    fs.mkdirSync(path.join(tmp, 'data', 'qbank', 'aiapget'), { recursive: true });

    fs.writeFileSync(path.join(tmp, 'data', 'samhita', 'kashyapa', 'sutrasthana', 'chapter-01.json'), JSON.stringify({
      shlokas: [{ id: 'KS.SU.1.1', verification_status: 'draft' }],
    }));
    fs.writeFileSync(path.join(tmp, 'data', 'qbank', 'aiapget', 's.json'), JSON.stringify({
      questions: [{ id: 'Q.TEST.1' }],
    }));
    fs.writeFileSync(path.join(tmp, 'data', 'manifest.json'), JSON.stringify({
      granthas: [{
        id: 'kashyapa', code: 'KS', total_chapters: 3, description: 'fragmentary',
        sthanas: [{
          id: 'sutrasthana', code: 'SU', chapter_count: 3, available_chapters: 1,
          chapters: [{ path: 'samhita/kashyapa/sutrasthana/chapter-01.json', verse_count: 1 }],
        }],
      }],
      tiers: [{ id: 'other_samhita', works: [{ id: 'kashyapa', note: 'fragmentary draft' }] }],
      commentaries: [],
    }));
    fs.writeFileSync(path.join(tmp, 'data', 'qbank', 'manifest.json'), JSON.stringify({
      total_questions: 99,
      shards: [{ path: 'qbank/aiapget/s.json', question_count: 1 }],
    }));
    fs.writeFileSync(path.join(tmp, 'data', 'schema', 'qbank.schema.json'), JSON.stringify({
      properties: { questions: { items: { properties: {
        exam_tracks: { items: { enum: ['AIAPGET', 'UPSC', 'STATE_PSC', 'UGC_NET', 'BHU_RET'] } },
        pyq_occurrences: { items: { properties: { exam: { enum: ['AIAPGET', 'UPSC', 'STATE_PSC', 'UGC_NET', 'BHU_RET'] } } } },
        grantha: { enum: ['modern', null] },
        shloka_refs: { items: { pattern: '^(CS)\\.[A-Z]{2,3}\\.\\d+\\.[A-Za-z0-9-]+$' } },
        shloka_links: { items: { properties: { ref: { pattern: '^(CS)\\.[A-Z]{2,3}\\.\\d+\\.[A-Za-z0-9-]+$' } } } },
      } } } },
    }));
    fs.writeFileSync(path.join(tmp, 'data', 'schema', 'chapter.schema.json'), JSON.stringify({
      properties: {
        grantha: { enum: ['kashyapa', 'kashyapa'] },
        grantha_code: { enum: ['KS'] },
        shlokas: { items: { required: ['id'], properties: {
          id: { pattern: '^(AH|KS)\\.[A-Z]{2,3}\\.\\d+\\.[A-Za-z0-9-]+$' },
          grantha: { enum: ['kashyapa'] },
        } } },
      },
    }));
    fs.writeFileSync(path.join(tmp, 'data', 'schema', 'manifest.schema.json'), JSON.stringify({
      properties: { granthas: { items: { properties: { id: { enum: ['kashyapa'] }, code: { enum: ['KS'] } } } } },
    }));
    fs.writeFileSync(path.join(tmp, 'data', 'schema', 'qbank-manifest.schema.json'), JSON.stringify({
      properties: { total_questions: { type: 'integer' } },
    }));

    const bad = await checkSchemaParity({ rootDir: tmp });
    assert.equal(bad.ok, false);
    assert.ok(bad.errors.some((e) => e.includes('duplicate enum entries: kashyapa')));
    assert.ok(bad.errors.some((e) => e.includes('missing enum entries: kashyapa')));
    assert.ok(bad.errors.some((e) => e.includes('total_questions (99)')));
    assert.ok(bad.warnings.some((w) => w.includes('partial/fragmentary text (declared): kashyapa/sutrasthana')));
    assert.ok(!bad.errors.some((e) => e.includes('undeclared missing chapters')));

    // 4) checkDocCounts fails cleanly on synthetic version mismatch
    fs.writeFileSync(path.join(tmp, 'package.json'), JSON.stringify({ version: '1.0.0' }));
    fs.writeFileSync(path.join(tmp, 'sw.js'), "const APP_VERSION = '1.0.1';");
    fs.mkdirSync(path.join(tmp, 'assets', 'js'), { recursive: true });
    fs.writeFileSync(path.join(tmp, 'assets', 'js', 'db.js'), "export const APP_VERSION = '1.0.0';");
    fs.writeFileSync(path.join(tmp, 'README.md'), '# Ayurveda (**v1.0.0**)\n');
    const badDocs = checkDocCounts({ rootDir: tmp });
    assert.equal(badDocs.ok, false);
    assert.ok(badDocs.errors.some((e) => e.includes('sw.js APP_VERSION')));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }

  // 5) Live checkDocCounts passes with 0 doc drift warnings after Stage 2D sync
  const liveDocs = checkDocCounts({ rootDir: ROOT });
  assert.equal(liveDocs.ok, true, liveDocs.errors.join('; '));
  assert.equal(liveDocs.warnings.length, 0, `Unexpected doc drift warnings: ${liveDocs.warnings.join('; ')}`);

  // 6) Workflow runs both scripts and excludes docs/audits/**
  const wf = fs.readFileSync(path.join(ROOT, '.github/workflows/validate-corpus.yml'), 'utf8');
  assert.ok(wf.includes('node scripts/check-schema-parity.mjs'));
  assert.ok(wf.includes('node scripts/check-doc-counts.mjs'));
  assert.ok(wf.includes("'package.json'") && wf.includes("'README.md'"));
  assert.ok(!wf.includes('docs/audits'));
});

await testAsync('Stage 2C: KS/KH linker compatibility, #f-grantha, LIBRARY_GROUPS & docs/pyq-verse-linking.md', async () => {
  // 1) scripts/link-pyq-verses.py has KS, KH, kalpasiddhi, all 22 codes, and anchored parser
  const py = fs.readFileSync(path.join(ROOT, 'scripts/link-pyq-verses.py'), 'utf8');
  assert.ok(py.includes("'kashyapa': 'KS'"));
  assert.ok(py.includes("'khila': 'KH'") && py.includes("'khilasthana': 'KH'"));
  assert.ok(py.includes("'kalpasiddhi': 'KS'") && py.includes("'kalpasiddhisthana': 'KS'"));
  assert.ok(py.includes("(r'kashyap|kasyap', 'kashyapa')"));
  assert.ok(py.includes('def parse_shloka_ref(ref):'));
  assert.ok(!py.includes("if 'kasyap' in txt and not allow:"));
  assert.ok(py.includes('INLINE_SHLOKA_REF_RE'));
  assert.ok(py.includes("rf'^({GRAN_CODE_ALT})\\.([A-Z]{{2,3}})\\.(\\d+)\\.([A-Za-z0-9-]+)$'"));

  // 2) assets/js/practice-ui.js #f-grantha dynamically includes corpus granthas incl. kashyapa
  const practiceSrc = fs.readFileSync(path.join(ROOT, 'assets/js/practice-ui.js'), 'utf8');
  assert.ok(practiceSrc.includes('manifest?.granthas?.length'));
  assert.ok(practiceSrc.includes("id: 'kashyapa'"));
  assert.ok(practiceSrc.includes('${granthaOptions}'));

  // 3) assets/js/app.js LIBRARY_GROUPS separates Other Samhitas from Brihat Trayi
  const appSrc = fs.readFileSync(path.join(ROOT, 'assets/js/app.js'), 'utf8');
  const brihatMatch = appSrc.match(/label:\s*'Bṛhattrayī',\s*ids:\s*\[([^\]]+)\]/);
  const laghuMatch = appSrc.match(/label:\s*'Laghutrayī',\s*ids:\s*\[([^\]]+)\]/);
  const nighantuMatch = appSrc.match(/label:\s*'Nighaṇṭus',\s*ids:\s*\[([^\]]+)\]/);
  assert.ok(brihatMatch && laghuMatch && nighantuMatch);
  assert.ok(appSrc.includes("label: 'Other Texts'"));
  for (const id of ['bhela', 'kashyapa', 'harita']) {
    assert.ok(!brihatMatch[1].includes(`'${id}'`), `${id} must not be under Bṛhattrayī`);
    assert.ok(!laghuMatch[1].includes(`'${id}'`), `${id} must not be under Laghutrayī`);
  }

  // 4) docs/pyq-verse-linking.md reflects Kashyapa on disk (76 chapters / 3,571 draft shlokas)
  const pyqDoc = fs.readFileSync(path.join(ROOT, 'docs/pyq-verse-linking.md'), 'utf8');
  assert.ok(!/Kashyapa Samhita is not in the corpus/i.test(pyqDoc));
  assert.ok(pyqDoc.includes('76') && pyqDoc.includes('3,571') && pyqDoc.includes('AH.KS.*'));

  // 5) check-schema-parity.mjs emits zero Stage 2C linker warnings now
  const { checkSchemaParity } = await import('../scripts/check-schema-parity.mjs');
  const parity = await checkSchemaParity({ rootDir: ROOT });
  assert.equal(parity.ok, true);
  assert.ok(!parity.warnings.some((w) => w.includes('scripts/link-pyq-verses.py')));
});

await testAsync('Stage 3: Collapsible Reader Context Drawer (4 tabs, optional relationships, draft badges & SW precache)', async () => {
  const rd = await import('../assets/js/reader-drawer.js');
  assert.deepEqual(rd.CONTEXT_DRAWER_TABS, ['commentary', 'pyqs', 'gloss', 'recall']);

  const origSanskrit = 'अथातो दीर्घजीवितीयमध्यायं व्याख्यास्यामः ॥१॥';
  const sampleShloka = {
    id: 'CS.SU.1.1',
    verification_status: 'draft',
    sanskrit_devanagari: origSanskrit,
    translations: {
      en: {
        text: 'Now we shall expound the chapter on longevity.',
        verification_status: 'draft',
        drift_status: 'major_drift',
        drift_note: 'sample note',
        word_by_word: [{ term: 'vyākhyāsyāmaḥ', gloss: 'we shall expound' }],
      },
    },
  };
  const comm = [
    {
      id: 'TK.CS.SU.1.1',
      commentator: 'Cakrapāṇidatta',
      work: 'Āyurvedadīpikā',
      verse_refs: ['CS.SU.1.1'],
      text_devanagari: 'आयुर्वेदः इति।',
      verification_status: 'draft',
    },
  ];
  const qs = [
    { id: 'Q.TEST.1', shloka_refs: ['CS.SU.1.1'], exam_tracks: ['AIAPGET'], year: 2024, status: 'draft', prompt: 'Longevity chapter?' },
    { id: 'Q.TEST.2', shloka_refs: ['SS.SU.1.1'], exam_tracks: ['UPSC'], year: 2024, status: 'draft', prompt: 'Unrelated?' },
  ];

  // 1) Commentary tab without relationships omits relationships section
  const commHtml = rd.renderContextDrawerInnerHtml({
    shloka: sampleShloka,
    activeTab: 'commentary',
    commentaryRecords: comm,
    linkedPyqs: rd.findLinkedPyqsForVerse('CS.SU.1.1', qs),
    pyqStatus: 'ready',
  });
  assert.ok(commHtml.includes('Cakrapāṇidatta') && commHtml.includes('badge draft'));
  assert.ok(!commHtml.includes('Cross-text relationships'));

  // 2) Optional relationships default to draft and appear when present
  const withRel = {
    ...sampleShloka,
    relationships: [{ type: 'parallel', target_ref: 'AH.SU.1.1', basis: 'parallel opening' }],
  };
  assert.equal(rd.normalizeRelationships(withRel)[0].status, 'draft');
  const relHtml = rd.renderContextDrawerInnerHtml({
    shloka: withRel,
    activeTab: 'commentary',
    commentaryRecords: comm,
  });
  assert.ok(relHtml.includes('Cross-text relationships') && relHtml.includes('AH.SU.1.1'));

  // 3) Linked PYQs tab filters strictly by shloka_refs
  const linked = rd.findLinkedPyqsForVerse('CS.SU.1.1', qs);
  assert.deepEqual(linked.map((q) => q.id), ['Q.TEST.1']);
  const pyqHtml = rd.renderContextDrawerInnerHtml({
    shloka: sampleShloka,
    chapter: { title_en: 'Dirghajivitiyam', adhyaya: 1 },
    activeTab: 'pyqs',
    linkedPyqs: linked,
    pyqStatus: 'ready',
  });
  assert.ok(pyqHtml.includes('Longevity chapter?') && pyqHtml.includes('Open Chapter Micro-Quiz'));

  // 4) Word Gloss preserves word_by_word + shows major_drift note + unlisted fallback when absent
  const glossHtml = rd.renderContextDrawerInnerHtml({
    shloka: sampleShloka,
    activeTab: 'gloss',
  });
  assert.ok(glossHtml.includes('vyākhyāsyāmaḥ') && glossHtml.includes('we shall expound') && glossHtml.includes('major_drift'));
  const emptyGlossHtml = rd.renderContextDrawerInnerHtml({
    shloka: { id: 'AH.SU.3.1', sanskrit_devanagari: 'मासैः', verification_status: 'draft' },
    activeTab: 'gloss',
  });
  assert.ok(emptyGlossHtml.includes('Draft / Unlisted gloss'));

  // 5) Recall tab masks/reveals without mutating stored sanskrit_devanagari
  const recallHtml = rd.renderContextDrawerInnerHtml({
    shloka: sampleShloka,
    activeTab: 'recall',
    recallRevealed: false,
    srRecord: { reps: 2, interval_days: 6, last_quality: 4 },
  });
  assert.ok(recallHtml.includes('data-ctx-sr-q="4"') && recallHtml.includes('reps 2 · 6d'));
  assert.equal(sampleShloka.sanskrit_devanagari, origSanskrit);

  // 6) SW precaches reader-drawer.js, index.html mounts aside portal, CSS honors reduced motion
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  assert.ok(sw.includes('./assets/js/reader-drawer.js') && sw.includes("const APP_VERSION = '3.50.42';"));
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.ok(html.includes('id="reader-context-drawer"') && html.includes('aria-labelledby="ctx-drawer-title"'));
  const css = fs.readFileSync(path.join(ROOT, 'assets/css/reading.css'), 'utf8');
  assert.ok(css.includes('.reader-context-drawer') && css.includes('body.context-drawer-open'));
});

await testAsync('Stage 4 v3.50.9: Sanskrit normalisation variants, lazy shard LRU/byte-budget cache & SW parity', async () => {
  const { normalizeSanskritVariants, buildSthanaIndex, searchSthanaIndex } = await import('../assets/js/search.js');
  const { createShardSearchCache, estimateIndexBytes } = await import('../assets/js/search-cache.js');

  // 1) Sanskrit-aware normalisation covers Devanagari, sandhi, IAST, diacritic-stripped & tokens
  const deva = normalizeSanskritVariants('आयुर्वेदः दीर्घ');
  assert.equal(deva.hasDevanagari, true);
  assert.equal(deva.sandhi, 'ायुर्वेदः दीर्घ');
  assert.ok(deva.iast.includes('āyurvedaḥ'), `Expected IAST translit, got ${deva.iast}`);
  assert.ok(deva.iastFolded.includes('ayurvedah') && deva.iastFolded.includes('dirgha'));
  assert.ok(deva.tokens.includes('ayurvedah') && deva.tokens.includes('dirgha'));

  const iast = normalizeSanskritVariants('Dīrgha Suśruta');
  assert.equal(iast.hasDevanagari, false);
  assert.equal(iast.hasDiacritics, true);
  assert.equal(iast.folded, 'dirgha susruta');
  assert.ok(iast.variants.includes('dīrgha suśruta') && iast.variants.includes('dirgha susruta'));

  const shAscii = normalizeSanskritVariants('Sushruta');
  assert.equal(shAscii.sibilantFolded, 'susruta');

  // 2) Cross-script Devanagari -> IAST & sh->s matching in searchSthanaIndex
  const sampleChapters = [
    {
      title_en: 'Dirghanjivitiyadhyaya',
      title_sanskrit: 'दीर्घञ्जीवितीयाध्यायः',
      shlokas: [
        {
          id: 'CS.SU.1.1',
          grantha: 'charaka',
          sthana: 'sutrasthana',
          adhyaya: 1,
          verse_number: '1',
          sanskrit_devanagari: 'यत्रोक्तमायुर्वेदः',
          transliteration: 'dīrghañjīvitam anvicchan suśruta',
          notes: '',
        },
      ],
    },
  ];
  const idx = buildSthanaIndex(sampleChapters);
  assert.equal(searchSthanaIndex(idx, 'आयुर्वेदः').length, 1, 'Sandhi leading-vowel query should match');
  assert.equal(searchSthanaIndex(idx, 'dirgha').length, 1, 'ASCII folded query should match IAST');
  assert.equal(searchSthanaIndex(idx, 'दीर्घ').length, 1, 'Devanagari query should match IAST translit');
  assert.equal(searchSthanaIndex(idx, 'sushruta').length, 1, 'sh->s query should match ś/ṣ IAST');
  assert.equal(sampleChapters[0].shlokas[0].sanskrit_devanagari, 'यत्रोक्तमायुर्वेदः', 'Source verse must stay unmutated');
  assert.ok(estimateIndexBytes(idx) > 0, 'estimateIndexBytes must return positive byte estimate');

  // 3) LRU eviction by maxShards (promoting MRU on get())
  const builtKeys = [];
  const shardCache = createShardSearchCache({ maxShards: 2, maxBytes: 1024 * 1024 });
  await shardCache.getOrBuild('charaka/sutrasthana', async () => {
    builtKeys.push('charaka/sutrasthana');
    return idx;
  });
  await shardCache.getOrBuild('sushruta/sutrasthana', async () => {
    builtKeys.push('sushruta/sutrasthana');
    return idx;
  });
  // Access charaka/sutrasthana so it becomes MRU; sushruta/sutrasthana becomes LRU
  assert.ok(shardCache.get('charaka/sutrasthana') !== null);
  await shardCache.getOrBuild('ashtanga-hridaya/sutrasthana', async () => {
    builtKeys.push('ashtanga-hridaya/sutrasthana');
    return idx;
  });
  assert.deepEqual(shardCache.keys(), ['charaka/sutrasthana', 'ashtanga-hridaya/sutrasthana']);
  assert.equal(shardCache.has('sushruta/sutrasthana'), false, 'LRU shard must be evicted on maxShards overflow');
  assert.equal(shardCache.stats().evictions, 1);
  assert.equal(shardCache.stats().hits, 1);
  assert.equal(builtKeys.length, 3);

  // 4) Explicit maxBytes eviction & oversized shard skip
  const byteCache = createShardSearchCache({ maxShards: 10, maxBytes: 100 });
  assert.equal(byteCache.set('a', [{ id: '1' }], 60), true);
  assert.equal(byteCache.set('b', [{ id: '2' }], 60), true);
  assert.deepEqual(byteCache.keys(), ['b'], 'maxBytes must evict oldest shard before exceeding budget');
  assert.equal(byteCache.stats().approxBytes, 60);
  assert.equal(byteCache.stats().evictions, 1);
  assert.equal(byteCache.set('huge', [{ id: '3' }], 250), false, 'Oversized single shard must not blow budget');
  assert.equal(byteCache.stats().oversizedSkips, 1);
  assert.equal(byteCache.stats().approxBytes, 60);

  // 5) Concurrent getOrBuild deduplication & clear() generation guard
  let builds = 0;
  let release;
  const gate = new Promise((res) => { release = res; });
  const dedupCache = createShardSearchCache({ maxShards: 4, maxBytes: 1024 * 1024 });
  const p1 = dedupCache.getOrBuild('k1', async () => { builds += 1; await gate; return idx; });
  const p2 = dedupCache.getOrBuild('k1', async () => { builds += 1; return idx; });
  release();
  const [r1, r2] = await Promise.all([p1, p2]);
  assert.equal(builds, 1, 'Concurrent getOrBuild for same key must deduplicate');
  assert.equal(r1.length, r2.length);

  let releaseStale;
  const staleGate = new Promise((res) => { releaseStale = res; });
  const stalePromise = dedupCache.getOrBuild('k2', async () => { await staleGate; return idx; });
  dedupCache.clear();
  releaseStale();
  await stalePromise;
  assert.equal(dedupCache.has('k2'), false, 'clear() during in-flight build must discard stale insertion');

  // 6) SW precache & app.js wiring parity (no eager boot-time corpus indexing)
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  assert.ok(sw.includes('./assets/js/search-cache.js') && sw.includes("const APP_VERSION = '3.50.42';"));
  const appJs = fs.readFileSync(path.join(ROOT, 'assets/js/app.js'), 'utf8');
  assert.ok(appJs.includes('sthanaSearchCache: createShardSearchCache('));
  assert.ok(appJs.includes('crossSearchCache: createShardSearchCache('));
  assert.ok(appJs.includes('state.sthanaSearchCache.getOrBuild('));
  assert.ok(appJs.includes('state.crossSearchCache.getOrBuild('));
  const bootSection = appJs.slice(appJs.indexOf('async function boot()'));
  assert.equal(bootSection.includes('buildSthanaIndex('), false, 'boot() must never eagerly index the corpus');
});

await testAsync('v3.50.13: AH.SU.4.2 visarga/danda isolation preserves stored text, tap-a-word & cloze recall', async () => {
  const { renderSanskritLineHtml, isolateDandaHtml } = await import('../assets/js/reader-drawer.js');
  const { buildClozeSegments } = await import('../assets/js/study-tools.js');

  const ch4 = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/samhita/ashtanga-hridaya/sutrasthana/chapter-04.json'), 'utf8'));
  const verse = ch4.shlokas.find((s) => s.id === 'AH.SU.4.2');
  assert.ok(verse, 'AH.SU.4.2 must exist in corpus');
  const orig = verse.sanskrit_devanagari;
  const lines = orig.split('\n');

  // 1) Clickable rendering keeps visarga unsplit inside its syllable run while isolating dandas (.skt-danda) and gluing short words (.skt-danda-group)
  const html1 = renderSanskritLineHtml(lines[0], verse.id, { clickable: true });
  const html2 = renderSanskritLineHtml(lines[1], verse.id, { clickable: true });
  assert.ok(html1.includes('<span class="skt-danda-group"><button type="button" class="skt-word" data-gloss-word="गुल्मोदावर्तरुक्क्लमाः" data-gloss-verse="AH.SU.4.2">गुल्मोदावर्तरुक्क्लमाः</button> <span class="skt-danda">।</span></span>'));
  assert.ok(html2.includes('<span class="skt-danda-group"><button type="button" class="skt-word" data-gloss-word="वातमूत्रशकृत्सङ्गदृष्ट्यग्निवधहृद्गदाः" data-gloss-verse="AH.SU.4.2">वातमूत्रशकृत्सङ्गदृष्ट्यग्निवधहृद्गदाः</button> <span class="skt-danda">॥</span></span>'));
  assert.ok(!html1.includes('skt-visarga') && !html2.includes('skt-visarga'), 'must not split visarga into .skt-visarga span');
  assert.ok(!html1.includes('skt-word-stem') && !html2.includes('skt-word-stem'), 'must not split word stem into .skt-word-stem span');
  assert.ok(!/[\u00a0\u200c\u200d\u25cc]/.test(html1) && !/[\u00a0\u200c\u200d\u25cc]/.test(html2), 'must not inject NBSP/ZWNJ/ZWJ/dotted-circle');
  assert.equal(html1.replace(/<[^>]+>/g, ''), lines[0], 'rendered textContent must match stored line 1 byte-for-byte');
  assert.equal(html2.replace(/<[^>]+>/g, ''), lines[1], 'rendered textContent must match stored line 2 byte-for-byte');

  // 2) No-space danda, numbered verse double-danda, and standalone visarga safety
  const noSpaceHtml = renderSanskritLineHtml('गुल्मोदावर्तरुक्क्लमाः।', 'TEST.1');
  assert.ok(noSpaceHtml.includes('<span class="skt-danda-group">') && noSpaceHtml.includes('<span class="skt-danda">।</span>') && !noSpaceHtml.includes('skt-visarga'));
  const numberedHtml = isolateDandaHtml('वधहृद्गदाः ॥ २ ॥');
  assert.equal(numberedHtml.match(/class="skt-danda"/g)?.length, 2);
  assert.ok(!numberedHtml.includes('skt-visarga') && !numberedHtml.includes('\u25cc'));
  const bareVisarga = renderSanskritLineHtml('ः', 'TEST.2');
  assert.ok(!bareVisarga.includes('skt-word-stem') && !bareVisarga.includes('skt-visarga'));

  // 3) Ultra-long compound (>42 chars, e.g. AS.SU.18.24) keeps .skt-danda isolated WITHOUT nowrap group overflow
  const longWord = 'अ'.repeat(55);
  const longHtml = renderSanskritLineHtml(`${longWord} ।`, 'AS.SU.18.24');
  assert.ok(!longHtml.includes('skt-danda-group'), 'ultra-long compounds must not be locked in nowrap group');
  assert.ok(longHtml.includes('<span class="skt-danda">।</span>'));

  // 4) Stored verse text & buildClozeSegments stay strictly unmutated
  const cloze = buildClozeSegments(verse);
  assert.equal(cloze.mode, 'lines');
  assert.equal(cloze.segments.length, 2);
  assert.equal(verse.sanskrit_devanagari, orig);

  // 5) CSS presentation, no visarga-split rules & version parity checks
  const css = fs.readFileSync(path.join(ROOT, 'assets/css/reading.css'), 'utf8');
  assert.ok(css.includes('.skt-danda-group') && css.includes('.skt-danda') && css.includes('isolation: isolate;'));
  assert.ok(!css.includes('.skt-visarga') && !css.includes('.skt-word-stem'), 'visarga-split CSS rules must remain removed');
  assert.ok(css.includes('margin-inline-start: 0.08em;') && css.includes('box-decoration-break: clone;'));
  assert.ok(css.includes('font-kerning: normal;') && css.includes('text-rendering: optimizeLegibility;'));
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  assert.ok(sw.includes("const APP_VERSION = '3.50.42';"));
});

await testAsync('v3.50.13: compound thin-space display breaks shirorekha rail, stored text untouched', async () => {
  const { spaceCompoundBoundaries, renderSanskritLineHtml } = await import('../assets/js/reader-drawer.js');
  const ch4 = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/samhita/ashtanga-hridaya/sutrasthana/chapter-04.json'), 'utf8'));
  const verse = ch4.shlokas.find((s) => s.id === 'AH.SU.4.2');
  const devLines = verse.sanskrit_devanagari.split('\n');
  const iastLines = verse.transliteration.split('\n');
  const spaced0 = spaceCompoundBoundaries(devLines[0], iastLines[0]);
  const spaced1 = spaceCompoundBoundaries(devLines[1], iastLines[1]);
  assert.equal(spaced0, 'अधो\u2009वातस्य रोधेन गुल्मोदावर्त\u2009रुक्\u2009क्लमाः ।');
  assert.equal(spaced1, 'वात\u2009मूत्र\u2009शकृत्\u2009सङ्ग\u2009दृष्ट्यग्नि\u2009वध\u2009हृद्\u2009गदाः ॥');
  // Removing display thin-spaces restores stored text exactly; visarga never split.
  assert.equal(spaced0.replace(/\u2009/g, ''), devLines[0]);
  assert.equal(spaced1.replace(/\u2009/g, ''), devLines[1]);
  assert.ok(!spaced0.includes('\u25cc') && !spaced1.includes('\u25cc'));
  const html = renderSanskritLineHtml(spaced0, verse.id, { clickable: true });
  assert.ok(html.includes('क्लमाः</button> <span class="skt-danda">।</span>'));
  assert.ok(!html.includes('skt-visarga'));
  // Fallbacks: no hyphens, mismatched IAST, missing IAST all return line unchanged.
  assert.equal(spaceCompoundBoundaries(devLines[0], 'adho vātasya rodhena'), devLines[0]);
  assert.equal(spaceCompoundBoundaries(devLines[0], 'adho-vātasya wrong-text-here'), devLines[0]);
  assert.equal(spaceCompoundBoundaries(devLines[0], ''), devLines[0]);
  assert.equal(verse.sanskrit_devanagari, devLines.join('\n'));
  const css = fs.readFileSync(path.join(ROOT, 'assets/css/reading.css'), 'utf8');
  assert.ok(!css.includes('letter-spacing: 0.03em;') && !css.includes('letter-spacing: 0.025em;'), 'Devanagari tracking removed v3.50.13 (CoreText visarga rail)');
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  assert.ok(sw.includes("const APP_VERSION = '3.50.42';"));
});

await testAsync('v3.50.13: Hind is reader default, Noto fallback kept', async () => {
  const fontsCss = fs.readFileSync(path.join(ROOT, 'assets/css/fonts.css'), 'utf8');
  assert.ok(fontsCss.includes("font-family: 'Hind';"));
  assert.ok(fontsCss.includes('data:font/woff2;base64,'), 'Hind subset embedded (connector push is UTF-8 only)');
  const tokens = fs.readFileSync(path.join(ROOT, 'assets/css/tokens.css'), 'utf8');
  assert.ok(tokens.includes("--font-deva-serif: 'Hind', 'Noto Serif Devanagari',"));
  assert.ok(tokens.includes("--font-deva-sans: 'Kohinoor Devanagari', 'Noto Sans Devanagari',"), 'sans stack puts Kohinoor ahead of Noto Sans');
  assert.ok(fs.existsSync(path.join(ROOT, 'assets/fonts/licenses/Hind-OFL.txt')));
  const reading = fs.readFileSync(path.join(ROOT, 'assets/css/reading.css'), 'utf8');
  assert.ok(!reading.includes('letter-spacing: 0.03em;') && !reading.includes('letter-spacing: 0.025em;'), 'no Devanagari tracking');
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  assert.ok(sw.includes("const APP_VERSION = '3.50.42';"));
});

await testAsync('qbank schema v3.50.13: optional audit_flags/chapter_ref/topic/difficulty, no duplicate occurrences & dry-run parity', async () => {
  const schema = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/schema/qbank.schema.json'), 'utf8'));
  const qItem = schema.properties.questions.items;
  assert.equal(qItem.additionalProperties, false, 'qbank.schema.json must keep additionalProperties: false');
  assert.ok(!('occurrences' in qItem.properties), 'must reuse pyq_occurrences and not duplicate as occurrences');
  assert.ok('pyq_occurrences' in qItem.properties, 'pyq_occurrences must remain defined');
  for (const field of ['chapter_ref', 'topic', 'difficulty', 'audit_flags']) {
    assert.ok(field in qItem.properties, `expected optional property ${field}`);
    assert.ok(!qItem.required.includes(field), `${field} must remain optional`);
  }
  assert.equal(qItem.properties.audit_flags.uniqueItems, true);

  const { execFileSync } = await import('node:child_process');
  const { validateQBankShard } = await import('../scripts/validate-corpus.mjs');
  const baseShard = {
    schema_version: '1.0.0',
    exam: 'upsc',
    subject: 'dravyaguna',
    title: 'Schema triage test',
    source_note: 'unit test',
    verification_status: 'draft',
    questions: [
      {
        id: 'Q.UNITTEST.AUDIT.1',
        exam_tracks: ['UPSC'],
        grantha: 'charaka',
        sthana: 'sutrasthana',
        adhyaya: 1,
        chapter_ref: 'CS.SU.1',
        topic: 'trikatu',
        difficulty: 'easy',
        audit_flags: ['duplicate_candidate', 'key_conflict'],
        subject: 'dravyaguna',
        question_type: 'pyq',
        shloka_refs: [],
        prompt: 'Sample prompt?',
        options: ['A', 'B', 'C', 'D'],
        correct_index: 0,
        explanation: 'Sample explanation.',
        verification_status: 'draft',
        status: 'draft',
        origin: 'human',
      },
    ],
  };
  const okErrors = [];
  validateQBankShard(baseShard, 'unit-ok', okErrors, new Map(), new Set(), new Set(['charaka/sutrasthana/1']));
  assert.deepEqual(okErrors, [], `expected valid audit_flags shard to pass, got: ${okErrors.join('; ')}`);

  // Reject duplicate audit_flags and duplicate occurrences key
  const badShard = structuredClone(baseShard);
  badShard.questions[0].id = 'Q.UNITTEST.AUDIT.2';
  badShard.questions[0].audit_flags = ['repeated_option', 'repeated_option'];
  badShard.questions[0].occurrences = [];
  badShard.questions[0].chapter_ref = 'BAD.REF';
  badShard.questions[0].difficulty = 'extreme';
  const badErrors = [];
  validateQBankShard(badShard, 'unit-bad', badErrors, new Map(), new Set(), new Set(['charaka/sutrasthana/1']));
  assert.ok(badErrors.some((e) => e.includes('duplicate audit_flags')), 'must reject duplicate audit_flags');
  assert.ok(badErrors.some((e) => e.includes('unexpected field "occurrences"')), 'must reject duplicate occurrences field');
  assert.ok(badErrors.some((e) => e.includes('invalid chapter_ref')), 'must reject invalid chapter_ref');
  assert.ok(badErrors.some((e) => e.includes('invalid difficulty')), 'must reject invalid difficulty');

  const dryOut = execFileSync(process.execPath, ['scripts/qbank-dedup-dry-run.mjs'], { cwd: ROOT, encoding: 'utf8' });
  const totals = JSON.parse(dryOut);
  assert.equal(totals.shards, 139);
  assert.equal(totals.questions, 13579);
  assert.equal(totals.verified, 0);
  assert.equal(totals.clusters, 7, 'only the 7 quarantined clusters should remain unmerged');
  assert.equal(totals.trikatuFound, 2);
  assert.equal(totals.conflictClustersAll, 5);
  assert.equal(totals.conflictClustersNonImage, 1);
  assert.equal(totals.repeatedOptionRows, 8);
  assert.equal(totals.repeatedOptionHitsKey, 3);

  // Verify applied audit_flags and absence of duplicate occurrences key across all shards
  const qmDisk = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/qbank/manifest.json'), 'utf8'));
  const flagCounts = {};
  for (const sh of qmDisk.shards) {
    const d = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', sh.path), 'utf8'));
    for (const q of d.questions) {
      assert.ok(!('occurrences' in q), `${q.id}: must not carry duplicate occurrences key`);
      for (const f of q.audit_flags || []) flagCounts[f] = (flagCounts[f] || 0) + 1;
    }
  }
  assert.deepEqual(flagCounts, {
    duplicate_candidate: 24,
    false_positive_ref: 22,
    image_missing: 21,
    key_conflict: 2,
    ocr_artifact: 3,
    repeated_option: 8,
    subject_review: 1,
  });
});

await testAsync('Legacy Dravya compatibility: protected shard schema, parser & SW image exclusion', async () => {
  const { execFileSync } = await import('node:child_process');
  const out = execFileSync(process.execPath, [path.join(ROOT, 'scripts/build-dravya-manifest.mjs'), '--check'], {
    encoding: 'utf8',
  });
  assert.ok(out.includes('PASS: Dravya check valid (3 entities: 0 verified, 3 draft'));

  const dv = await import('../assets/js/dravya-view.js');
  assert.deepEqual(dv.parseDravyaHash('#dravya'), { view: 'dravya', slug: null });
  assert.deepEqual(dv.parseDravyaHash('#dravya/amalaki'), { view: 'dravya', slug: 'amalaki' });
  assert.deepEqual(dv.parseDravyaHash('#/dravya/haritaki'), { view: 'dravya', slug: 'haritaki' });
  assert.equal(dv.parseDravyaHash('#/read/charaka/sutrasthana/1'), null);

  const amalaki = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/dravya/shards/amalaki.json'), 'utf8'));
  const offlineHtml = dv.renderDravyaMediaSlotHtml({ entity: amalaki, mediaItem: null, isOffline: true });
  assert.ok(offlineHtml.includes('Text-first mode') && !offlineHtml.includes('<img '));

  const onlineHtml = dv.renderDravyaMediaSlotHtml({
    entity: amalaki,
    mediaItem: { url: 'https://example.org/amalaki.jpg', attribution: 'Test Author', licence: 'CC BY 4.0', alt: 'Amalaki fruit' },
    isOffline: false,
  });
  assert.ok(onlineHtml.includes('<img ') && onlineHtml.includes('Test Author') && onlineHtml.includes('CC BY 4.0'));

  const rd = await import('../assets/js/reader-drawer.js');
  assert.deepEqual(rd.CONTEXT_DRAWER_TABS, ['commentary', 'pyqs', 'gloss', 'recall']);
  const drawerHtml = rd.renderContextDrawerInnerHtml({ shloka: { id: 'CS.SU.1.1', sanskrit_devanagari: 'अथातः', verification_status: 'draft' } });
  assert.ok(drawerHtml.includes('href="#/dravya-catalog"') && drawerHtml.includes('data-ctx-open-dravya="1"'));

  const swSrc = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  assert.ok(swSrc.includes("'./assets/js/dravya-view.js'"));
  assert.ok(swSrc.includes("const DRAVYA_CACHE = 'ayurveda-dravya-v1'"));
  assert.ok(swSrc.includes("url.pathname.includes('/data/dravya/media/')"));
  const precacheBlock = swSrc.match(/APP_SHELL_ASSETS\s*=\s*\[([\s\S]*?)\];/)?.[1] || '';
  assert.equal(precacheBlock.includes('data/dravya/media'), false, 'images/media must stay out of default precache');
});

await testAsync('About & Contact view (#about / #/about): routing, creator credit, placeholder mailto, privacy guardrails & SW precache', async () => {
  const av = await import('../assets/js/about-view.js');
  assert.deepEqual(av.parseAboutHash('#about'), { view: 'about' });
  assert.deepEqual(av.parseAboutHash('#/about'), { view: 'about' });
  assert.deepEqual(av.parseAboutHash('#/about/'), { view: 'about' });
  assert.equal(av.parseAboutHash('#about/extra'), null);
  assert.equal(av.parseAboutHash('#/library'), null);

  const defaultEmail = av.getContactEmailInfo();
  assert.equal(defaultEmail.isPlaceholder, false);
  assert.equal(defaultEmail.email, 'contact.projectayurveda@gmail.com');

  const placeholderFallback = av.getContactEmailInfo({ ...av.ABOUT_CONFIG, contactEmail: null });
  assert.equal(placeholderFallback.isPlaceholder, true);
  assert.ok(placeholderFallback.email.includes('@example.org'));

  const customEmail = av.getContactEmailInfo({ ...av.ABOUT_CONFIG, contactEmail: 'hello@ayurveda.example' });
  assert.deepEqual(customEmail, { email: 'hello@ayurveda.example', isPlaceholder: false });

  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/manifest.json'), 'utf8'));
  const qbankManifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/qbank/manifest.json'), 'utf8'));
  const html = av.renderAboutHtml({ manifest, qbankManifest, isOffline: true });
  for (const token of [
    'Ayurveda',
    'About Us',
    'Dr. Lakshmikant Khakre',
    'BAMS, MS Shalyatantra',
    'mailto:contact.projectayurveda%40gmail.com',
    'contact.projectayurveda@gmail.com',
    'https://github.com/Mrutyunjay06/ayurveda/issues',
    'GitHub Issues',
    'Scholars &amp; Faculty',
    '0 verified',
    'currently offline',
    '1,401',
    '86,640',
    '13,579',
  ]) {
    assert.ok(html.includes(token), `#about HTML missing expected token: ${token}`);
  }

  // Zero trackers, external images, phone numbers, placeholder label, GAC Nanded, or non-project gmail exposure
  assert.ok(!/<script|<img|google-analytics|gtag|googletagmanager|plausible/i.test(html), '#about must not include trackers or external images');
  assert.ok(!html.includes('>placeholder<'), '#about must not show placeholder badge once live project email is wired');
  assert.ok(!/gac\s*nanded|government\s+ayurvedic\s+college|nanded/i.test(html), '#about must not expose GAC Nanded');
  const gmailHits = html.match(/[a-z0-9._%+-]+@gmail\.com/gi) || [];
  assert.ok(
    gmailHits.every((m) => m.toLowerCase() === 'contact.projectayurveda@gmail.com'),
    `#about exposed unexpected gmail address: ${gmailHits.join(', ')}`
  );
  assert.ok(!/\+91[\s-]?\d{5,}|\b\d{10}\b/.test(html), '#about must not expose phone numbers');

  // Configured public email clears placeholder label
  const configuredHtml = av.renderAboutHtml({
    manifest: null,
    isOffline: false,
    config: { ...av.ABOUT_CONFIG, contactEmail: 'team@ayurveda.example' },
  });
  assert.ok(configuredHtml.includes('mailto:team%40ayurveda.example'));
  assert.ok(!configuredHtml.includes('>placeholder<'));
  assert.ok(configuredHtml.includes('0 verified'));

  // Context Drawer keeps exact 4 tabs and adds About & Contact footer link
  const rd = await import('../assets/js/reader-drawer.js');
  assert.deepEqual(rd.CONTEXT_DRAWER_TABS, ['commentary', 'pyqs', 'gloss', 'recall']);
  const drawerHtml = rd.renderContextDrawerInnerHtml({
    shloka: { id: 'CS.SU.1.1', sanskrit_devanagari: 'अथातः', verification_status: 'draft' },
  });
  assert.ok(drawerHtml.includes('href="#about"') && drawerHtml.includes('data-ctx-open-about="1"'));
  assert.ok(drawerHtml.includes('href="#/dravya-catalog"') && drawerHtml.includes('data-ctx-open-dravya="1"'));

  // sw.js precaches about-view.js and stays aligned at APP_VERSION 3.50.42
  const swSrc = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  assert.ok(swSrc.includes("'./assets/js/about-view.js'"));
  assert.ok(swSrc.includes("const APP_VERSION = '3.50.42';"));
});

await testAsync('Dravya mentions UI & GBIF v2/Commons snapshotter (--dry-run): 1711 candidates, flags, zero /v1/species, SW 3.50.42', async () => {
  const { execFileSync } = await import('node:child_process');
  const dv = await import('../assets/js/dravya-view.js');

  // 1) Load real candidate mentions via manifest (1,711 total across 23 shards)
  const localFetch = async (url) => {
    const clean = url.split('?')[0].replace(/^\.\//, '');
    const full = path.join(ROOT, clean);
    if (!fs.existsSync(full)) throw new Error(`HTTP 404 for ${url}`);
    return JSON.parse(fs.readFileSync(full, 'utf8'));
  };
  assert.equal(fs.existsSync(path.join(ROOT, 'data/dravya/mentions/mentions.json')), false, 'no monolithic mentions.json');

  const amalakiLoaded = await dv.loadCandidateMentionsForSlug('amalaki', { fetchJson: localFetch });
  const haritakiLoaded = await dv.loadCandidateMentionsForSlug('haritaki', { fetchJson: localFetch });
  const vibhitakiLoaded = await dv.loadCandidateMentionsForSlug('vibhitaki', { fetchJson: localFetch });
  assert.equal(amalakiLoaded.samhitaMentions.length + amalakiLoaded.qbankMentions.length, 993);
  assert.equal(haritakiLoaded.samhitaMentions.length + haritakiLoaded.qbankMentions.length, 578);
  assert.equal(vibhitakiLoaded.samhitaMentions.length + vibhitakiLoaded.qbankMentions.length, 140);
  assert.equal(amalakiLoaded.unavailableShards.length, 0);

  // Verify deep-links, zero copied shloka/question bodies, pending/not auto-linked badges, and all 6 flags
  const amalakiSample = amalakiLoaded.samhitaMentions[0];
  assert.equal(
    dv.buildVerseReaderHref(amalakiSample),
    `#/read/${encodeURIComponent(amalakiSample.grantha)}/${encodeURIComponent(amalakiSample.sthana)}/${encodeURIComponent(String(amalakiSample.adhyaya))}/${encodeURIComponent(amalakiSample.ref)}`
  );
  assert.ok(!('sanskrit_devanagari' in amalakiSample) && !('prompt' in amalakiLoaded.qbankMentions[0]));

  const amalakiEntity = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/dravya/shards/amalaki.json'), 'utf8'));
  const detailHtml = dv.renderDravyaDetailHtml({
    entity: amalakiEntity,
    mentionsData: amalakiLoaded,
    mentionFilter: 'all',
    mentionFlag: 'all',
  });
  for (const tok of ['pending', 'not auto-linked', 'Candidate Mentions (993)', '#/read/charaka/', 'Q-Bank PYQ Candidates']) {
    assert.ok(detailHtml.includes(tok), `Dravya detail HTML missing token: ${tok}`);
  }
  const allFlagsHtml = dv.renderAmbiguityFlagsHtml(dv.KNOWN_AMBIGUITY_FLAGS);
  for (const f of [
    'compound_substring',
    'gender_stem_variant',
    'orthographic_v_b_variant',
    'ascii_folded_variant',
    'inflection_only',
    'multi_entity_in_record',
  ]) {
    assert.ok(allFlagsHtml.includes(f), `Missing ambiguity flag pill: ${f}`);
  }

  // Exact vs ambiguous filtering
  const exactOnly = dv.filterCandidateMentions(amalakiLoaded.samhitaMentions, { filter: 'exact' });
  const ambigOnly = dv.filterCandidateMentions(amalakiLoaded.samhitaMentions, { filter: 'ambiguous' });
  assert.equal(exactOnly.length + ambigOnly.length, amalakiLoaded.samhitaMentions.length);
  const flagGroups = dv.groupMentionsByGrantha(amalakiLoaded.samhitaMentions, { flag: 'compound_substring' });
  assert.ok(flagGroups.length >= 1 && flagGroups[0].items.every((m) => m.ambiguity_flags.includes('compound_substring')));

  // Offline error fallback keeps view honest and intact
  const offlineErrHtml = dv.renderCandidateMentionsSectionHtml({ slug: 'amalaki', loadError: 'offline_uncached' });
  assert.ok(offlineErrHtml.includes('unavailable offline') && offlineErrHtml.includes('not auto-linked'));

  // 2) Build-time external snapshotter uses GBIF v2 Taxon API (never /v1/species/)
  const extSrc = fs.readFileSync(path.join(ROOT, 'scripts/fetch-dravya-external.mjs'), 'utf8');
  assert.ok(!/api\.gbif\.org\/v1\/species/i.test(extSrc), 'must never call deprecated /v1/species/');
  const ext = await import('../scripts/fetch-dravya-external.mjs');
  const gbifUrl = ext.buildGbifSearchUrl('Phyllanthus emblica');
  assert.ok(gbifUrl.startsWith('https://api.gbif.org/v2/taxon/search/7ddf754f-d193-4cc9-b351-99906754a03b'));
  assert.ok(!gbifUrl.includes('/v1/species/'));

  const calledUrls = [];
  const mockFetch = async (url) => {
    calledUrls.push(url);
    if (url.includes('/v2/taxon/search/')) {
      return {
        ok: true,
        status: 200,
        json: async () => ({
          results: [
            {
              taxonID: '4H3LM',
              scientificName: 'Phyllanthus emblica',
              scientificNameAuthorship: 'L.',
              taxonRank: 'SPECIES',
              datasetKey: ext.COL_XR_DATASET_KEY,
              acceptedNameUsageID: '39G5G',
              taxonomicStatus: 'SYNONYM',
              classification: [{ taxonRank: 'FAMILY', scientificName: 'Phyllanthaceae' }],
            },
          ],
        }),
      };
    }
    if (url.includes('/v2/taxon/') && url.endsWith('/39G5G')) {
      return {
        ok: true,
        status: 200,
        json: async () => ({
          taxonID: '39G5G',
          scientificName: 'Emblica officinalis',
          scientificNameAuthorship: 'Gaertn.',
          taxonRank: 'SPECIES',
          taxonomicStatus: 'ACCEPTED',
          datasetKey: ext.COL_XR_DATASET_KEY,
        }),
      };
    }
    return {
      ok: true,
      status: 200,
      json: async () => ({
        query: {
          pages: {
            1: {
              pageid: 1,
              title: 'File:Test_Amalaki.jpg',
              imageinfo: [
                {
                  mime: 'image/jpeg',
                  width: 800,
                  height: 600,
                  url: 'https://upload.wikimedia.org/test.jpg',
                  thumburl: 'https://upload.wikimedia.org/thumb.jpg',
                  extmetadata: {
                    LicenseShortName: { value: 'CC BY-SA 4.0' },
                    LicenseUrl: { value: 'https://creativecommons.org/licenses/by-sa/4.0/' },
                    Artist: { value: '<a href="https://commons.wikimedia.org/wiki/User:Test">Test Author</a>' },
                  },
                },
              ],
            },
          },
        },
      }),
    };
  };
  const snap = await ext.runSnapshot({ dryRun: true, slugs: ['amalaki'], fetchFn: mockFetch, now: new Date('2026-12-30T11:00:00Z') });
  assert.deepEqual(snap.mutated_files, []);
  assert.equal(snap.entities.length, 1);
  assert.equal(snap.entities[0].gbif.accepted_scientific_name, 'Emblica officinalis');
  assert.equal(snap.entities[0].gbif.family, 'Phyllanthaceae');
  assert.equal(snap.entities[0].gbif.review.status, 'draft');
  assert.equal(snap.entities[0].gbif.retrieval_date, '2026-12-30');
  assert.equal(snap.entities[0].commons.items[0].author, 'Test Author');
  assert.equal(snap.entities[0].commons.items[0].licence_short, 'CC BY-SA 4.0');
  assert.equal(snap.entities[0].commons.items[0].default_precache, false);
  assert.ok(calledUrls.every((u) => !u.includes('/v1/species/')));

  // Commons error payload handled cleanly without throwing
  const errNorm = ext.normalizeCommonsMedia({ error: { code: 'cirrussearch-too-busy-error', info: 'busy' } }, { slug: 'amalaki' });
  assert.equal(errNorm.status, 'error');
  assert.equal(errNorm.error_code, 'cirrussearch-too-busy-error');

  // --apply refuses silent bulk overwrite
  let applyFailed = false;
  try {
    execFileSync(process.execPath, [path.join(ROOT, 'scripts/fetch-dravya-external.mjs'), '--apply'], { stdio: 'pipe' });
  } catch {
    applyFailed = true;
  }
  assert.equal(applyFailed, true, '--apply must refuse silent bulk overwrite');

  // 3) SW precaches about-view.js & dravya-view.js, routes mentions manifest, excludes media from default precache
  const swSrc = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  assert.ok(swSrc.includes("const APP_VERSION = '3.50.42';"));
  assert.ok(swSrc.includes("url.pathname.endsWith('/data/dravya/mentions/manifest.json')"));
  const precacheBlock = swSrc.match(/APP_SHELL_ASSETS\s*=\s*\[([\s\S]*?)\];/)?.[1] || '';
  assert.ok(precacheBlock.includes("'./assets/js/about-view.js'"));
  assert.ok(precacheBlock.includes("'./assets/js/dravya-view.js'"));
  assert.equal(precacheBlock.includes('data/dravya/media'), false);
});

await testAsync('University PYQ browser UI (#university-pyq / #/university-pyq): 3 modes, filters, pilot state, reuse guardrail & SW 3.50.42', async () => {
  const uv = await import('../assets/js/university-pyq-view.js');
  const { validatePaperObject } = await import('../scripts/validate-university-pyq.mjs');

  // 1) Hash routing
  assert.deepEqual(uv.parseUniversityPyqHash('#university-pyq'), { view: 'university-pyq', universityId: null });
  assert.deepEqual(uv.parseUniversityPyqHash('#/university-pyq'), { view: 'university-pyq', universityId: null });
  assert.deepEqual(uv.parseUniversityPyqHash('#/university-pyq/muhs'), { view: 'university-pyq', universityId: 'muhs' });
  assert.equal(uv.parseUniversityPyqHash('#/university-pyq/muhs/extra'), null);
  assert.equal(uv.parseUniversityPyqHash('#/library'), null);
  assert.deepEqual(uv.UNIVERSITY_PYQ_TABS, ['year-wise', 'subject-wise', 'comparison']);
  assert.deepEqual(uv.UNIVERSITY_PYQ_QUESTION_TYPES, ['long_answer', 'short_answer', 'short_note', 'objective']);

  // 2) Pointer-only Reader deep-link builder (AH.KS vs KS.SU preserved)
  const appManifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/manifest.json'), 'utf8'));
  assert.equal(uv.buildSamhitaReaderHref('CS.SU.1.1', appManifest), '#/read/charaka/sutrasthana/1/CS.SU.1.1');
  assert.equal(uv.buildSamhitaReaderHref('AH.KS.1.2', appManifest), '#/read/ashtanga-hridaya/kalpasiddhisthana/1/AH.KS.1.2');
  assert.equal(uv.buildSamhitaReaderHref('KS.SU.18.1', appManifest), '#/read/kashyapa/sutrasthana/18/KS.SU.18.1');

  // 3) Live MUHS pilot skeleton renders honestly with 0 papers, indexed_only, 0 verified
  const localFetch = async (url) => {
    const clean = url.split('?')[0].replace(/^\.\//, '');
    const full = path.join(ROOT, clean);
    if (!fs.existsSync(full)) throw new Error(`HTTP 404 for ${url}`);
    return JSON.parse(fs.readFileSync(full, 'utf8'));
  };
  const live = await uv.loadUniversityPyqData({ fetchJson: localFetch });
  const upqManifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/university-pyq/manifest.json'), 'utf8'));
  assert.equal(live.universities.length, 9);
  assert.equal(live.universities.length, upqManifest.universities.length);
  assert.equal(live.universities[0].university_id, 'muhs');
  assert.equal(live.papers.length, 1854);
  assert.equal(live.papers.reduce((s, p) => s + (p.questions?.length || 0), 0), 4290);
  assert.equal(upqManifest.totals.papers, 1854);
  assert.equal(upqManifest.totals.questions, 4290);
  assert.equal(upqManifest.totals.verified, 0);

  const pilotHtml = uv.renderUniversityPyqViewHtml({
    ...live,
    appManifest,
    activeTab: 'year-wise',
    filters: uv.createEmptyFilters(),
    isOffline: true,
  });
  for (const tok of [
    'University PYQs',
    '1854',
    'MUHS',
    'indexed_only',
    '0 verified',
    'offline mode',
    'upq-tab-year-wise',
    'upq-tab-subject-wise',
    'upq-tab-comparison',
    'upq-f-university',
    'upq-f-course',
    'upq-f-prof',
    'upq-f-scheme',
    'upq-f-subject',
    'upq-f-year',
    'upq-f-paper',
    'upq-f-qtype',
  ]) {
    assert.ok(pilotHtml.includes(tok), `MUHS pilot HTML missing token: ${tok}`);
  }

  // 4) In-memory schema-valid populated papers: permitted_bundle vs indexed_only/restricted guardrail
  const validSubjects = new Set(Object.keys(live.taxonomy.families));
  const validTopics = new Set(Object.values(live.taxonomy.families).flat());
  const validDravyaSlugs = new Set(['amalaki', 'haritaki', 'vibhitaki']);
  const permittedPaper = {
    schema_version: '1.0.0',
    paper_id: 'UPYQ.MUHS.TEST.2024.DG.P1',
    university_id: 'muhs',
    course: 'BAMS',
    professional_year: '2nd',
    curriculum_scheme: 'NCISM-2021',
    subject_id: 'dravyaguna',
    session: 'Winter',
    year: 2024,
    paper_no: 1,
    source_url_or_ref: 'synthetic-in-memory-unit-test-only',
    reuse_status: 'permitted_bundle',
    source_verification_status: 'draft',
    transcription_status: 'draft',
    total_marks: 15,
    questions: [
      {
        q_no: '1a',
        section: 'Section A',
        choice_group: 'any-1-of-2',
        prompt_text: 'SYNTHETIC_PERMITTED_PROMPT_ONLY_IN_UNIT_TEST',
        marks: 10,
        question_type: 'long_answer',
        source_page: 2,
        topic_tags: ['rasa-guna-virya-vipaka'],
        samhita_refs: ['CS.SU.1.1'],
        dravya_slugs: ['amalaki'],
      },
      {
        q_no: '2',
        section: 'Section B',
        choice_group: null,
        prompt_text: 'SYNTHETIC_SHORT_NOTE_UNIT_TEST',
        marks: 5,
        question_type: 'short_note',
        source_page: 3,
        topic_tags: ['prabhava-karma'],
        samhita_refs: [],
        dravya_slugs: [],
      },
    ],
  };
  const indexedPaperWithLeakedBody = {
    ...permittedPaper,
    paper_id: 'UPYQ.RGUHS.TEST.2023.DG.P1',
    university_id: 'rguhs',
    year: 2023,
    reuse_status: 'indexed_only',
    questions: [
      {
        ...permittedPaper.questions[0],
        prompt_text: 'MUST_NEVER_BE_RENDERED_INDEXED_ONLY',
      },
    ],
  };
  assert.deepEqual(
    validatePaperObject(permittedPaper, 'permitted-test', { validSubjects, validTopics, validDravyaSlugs }).errors,
    []
  );

  const syntheticUnis = [
    ...live.universities,
    { university_id: 'rguhs', name: 'RGUHS', state: 'Karnataka', courses: ['BAMS'], curriculum_schemes: ['RS-4'], reuse_status: 'indexed_only', source_verification_status: 'draft' },
  ];
  const syntheticPapers = [permittedPaper, indexedPaperWithLeakedBody];

  assert.equal(uv.filterUniversityQuestions(syntheticPapers, { question_type: 'long_answer' }).length, 1);
  assert.equal(uv.filterUniversityPapers(syntheticPapers, { university: 'rguhs', question_type: 'long_answer' }).length, 0);
  const comp = uv.computeComparisonRows(syntheticUnis, syntheticPapers);
  const muhsRow = comp.find((r) => r.university_id === 'muhs');
  assert.equal(muhsRow.total_marks, 15);
  assert.equal(muhsRow.marks_by_type.long_answer, 10);
  assert.equal(muhsRow.marks_by_type.short_note, 5);
  assert.equal(muhsRow.verified_count, 0);

  const populatedHtml = uv.renderUniversityPyqViewHtml({
    manifest: live.manifest,
    universities: syntheticUnis,
    papers: syntheticPapers,
    taxonomy: live.taxonomy,
    appManifest,
    activeTab: 'subject-wise',
    filters: uv.createEmptyFilters(),
  });
  assert.ok(populatedHtml.includes('SYNTHETIC_PERMITTED_PROMPT_ONLY_IN_UNIT_TEST'));
  assert.ok(!populatedHtml.includes('MUST_NEVER_BE_RENDERED_INDEXED_ONLY'), 'indexed_only question bodies must never render');
  assert.ok(populatedHtml.includes('choice: any-1-of-2') && populatedHtml.includes('p. 2'));
  assert.ok(populatedHtml.includes('source: draft') && populatedHtml.includes('text: draft'));
  assert.ok(populatedHtml.includes('#/read/charaka/sutrasthana/1/CS.SU.1.1'));
  assert.ok(populatedHtml.includes('#/dravya-catalog/amalaki'));
  assert.ok(populatedHtml.includes('Metadata indexed only'));

  // 5) Context Drawer preserves exact 4 tabs and adds University PYQs footer link
  const rd = await import('../assets/js/reader-drawer.js');
  assert.deepEqual(rd.CONTEXT_DRAWER_TABS, ['commentary', 'pyqs', 'gloss', 'recall']);
  const drawerHtml = rd.renderContextDrawerInnerHtml({
    shloka: { id: 'CS.SU.1.1', sanskrit_devanagari: 'अथातः', verification_status: 'draft' },
  });
  assert.ok(drawerHtml.includes('href="#university-pyq"') && drawerHtml.includes('data-ctx-open-university-pyq="1"'));

  // 6) SW 3.50.42 precache and route invariants
  const swSrc = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  assert.ok(swSrc.includes("const APP_VERSION = '3.50.42';"));
  assert.ok(swSrc.includes("url.pathname.includes('/data/university-pyq/')"));
  const precacheBlock = swSrc.match(/APP_SHELL_ASSETS\s*=\s*\[([\s\S]*?)\];/)?.[1] || '';
  assert.ok(precacheBlock.includes("'./assets/js/university-pyq-view.js'"));
  assert.equal(precacheBlock.includes('data/dravya/media'), false, '/data/dravya/media/ must stay out of default precache');
});

await test('Suśruta TEI commentary importer upgrades: CC BY-SA 3.0/4.0, opt-in repo license, nested divs, diplomatic cleanup, witnesses & IAST->Deva', async () => {
  const imp = await import('../scripts/import-commentary-tei.mjs');
  const res = imp.runSelfTest({ rootDir: ROOT });
  assert.equal(res.ok, true);
  assert.equal(res.sushruta_chapters, 186);
  assert.equal(res.sushruta_verses, 8322);
  assert.equal(res.totals.verified, 0);
  assert.equal(res.nested_totals.commentary_units, 2);
  assert.equal(res.nested_totals.structural_unmapped, 1);
  assert.equal(res.nested_totals.verified, 0);
  assert.equal(res.license_gate_blocks_gretil_nc, true);
  assert.equal(res.license_gate_blocks_missing, true);
  assert.equal(res.blocks_data_writes, true);
  assert.equal(imp.checkLicenseGate({ licenceText: 'Creative Commons Attribution-ShareAlike 3.0 Unported License.' }).allowed, true);
  assert.equal(imp.checkLicenseGate({ licenceText: 'Creative Commons BY-SA 4.0' }).allowed, true);
  assert.equal(imp.checkLicenseGate({ licenceText: 'Creative Commons Attribution-NonCommercial 4.0' }).allowed, false);
  assert.equal(imp.checkLicenseGate({ licenceText: 'Creative Commons Attribution-NoDerivatives 4.0' }).allowed, false);
  assert.equal(imp.checkLicenseGate({ licenceText: '' }).allowed, false);
  assert.equal(imp.iastToDevanagari('athāto vedotpattiṃ vyākhyāsyāmaḥ ||'), 'अथातो वेदोत्पत्तिं व्याख्यास्यामः॥');
  assert.equal(
    imp.cleanDiplomaticTei('par<subst><del>i</del><add>ī</add></subst>kṣita <choice><orig>oṣa</orig><corr>oṣṭha</corr></choice> <gap quantity="2"/> <sic>tat</sic>').text,
    'parīkṣita oṣṭha [...] tat'
  );
  assert.ok(imp.SUSHRUTA_COMMENTATORS.gayadasa.expected_scope.includes('Sūtrasthāna'));
  assert.ok(imp.SUSHRUTA_COMMENTATORS.gayadasa.expected_scope.includes('Śārīrasthāna'));

  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/manifest.json'), 'utf8'));
  const gayadasaMetas = (manifest.commentaries || []).filter((c) => c.grantha === 'sushruta' && c.commentator_id === 'gayadasa');
  assert.equal(gayadasaMetas.length, 6);
  assert.equal(gayadasaMetas.reduce((s, c) => s + c.record_count, 0), 135);
  assert.equal(gayadasaMetas.reduce((s, c) => s + c.mapped_count, 0), 117);
  assert.equal(gayadasaMetas.reduce((s, c) => s + c.unmapped_count, 0), 18);
  assert.ok(gayadasaMetas.every((c) => c.verification_status === 'draft'));
  const ni01Meta = gayadasaMetas.find((c) => c.sthana_code === 'NI' && c.adhyaya === 1);
  assert.ok(ni01Meta, 'SS.NI.1 Gayadāsa pilot must be registered in data/manifest.json');
  assert.equal(ni01Meta.record_count, 47);
  assert.equal(ni01Meta.mapped_count, 46);
  assert.equal(ni01Meta.unmapped_count, 1);
  const ni01Doc = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', ni01Meta.path), 'utf8'));
  assert.equal(ni01Doc.licence, 'Public Domain');
  assert.ok(ni01Doc.source_edition.includes('archive.org:dli.ministry.30779'));
  assert.equal(ni01Doc.records.every((r) => r.verification_status === 'draft'), true);
});

await test('Reader adoption v3.50.42: Flag Issue URL builder, WhatsApp share text, 4-tab Context Drawer & SW precache', async () => {
  const sf = await import('../assets/js/share-flag.js');
  const rd = await import('../assets/js/reader-drawer.js');

  // 1) GitHub Issue URL builder: public metadata only, proper encoding, APP_VERSION included
  const urlStr = sf.buildFlagIssueUrl({
    kind: 'shloka',
    id: 'SS.SA.4.1',
    grantha: 'Suśruta Saṃhitā',
    chapter: 'Śārīrasthāna Ch. 4',
    appVersion: '3.50.42',
    errorType: 'commentary_alignment',
    note: 'Check half-verse split & print ed.',
  });
  const parsed = new URL(urlStr);
  assert.equal(parsed.origin, 'https://github.com');
  assert.equal(parsed.pathname, '/Mrutyunjay06/ayurveda/issues/new');
  assert.ok(parsed.searchParams.get('title').includes('SS.SA.4.1'));
  assert.equal(parsed.searchParams.get('labels'), 'commentary');
  const body = parsed.searchParams.get('body');
  assert.ok(body.includes('Canonical ID: SS.SA.4.1'));
  assert.ok(body.includes('App version: v3.50.42'));
  assert.ok(body.includes('Status: draft (unverified)'));
  assert.ok(!/@gmail\.com|phone|address/i.test(body), 'Flag URL must not contain personal contact info');

  // Q-Bank key flag defaults to qbank-key label
  const qUrl = new URL(
    sf.buildFlagIssueUrl({
      kind: 'qbank',
      id: 'Q.AIAPGET.2021.1',
      grantha: 'aiapget',
      chapter: 'pyq-2021',
      appVersion: '3.50.42',
    })
  );
  assert.equal(qUrl.searchParams.get('labels'), 'qbank-key');

  // 2) Deep-link & WhatsApp share text formatting
  const deepLink = sf.buildShareDeepLink({
    granthaId: 'sushruta',
    sthanaId: 'sharirasthana',
    adhyaya: 4,
    verseId: 'SS.SA.4.1',
  });
  assert.equal(deepLink, 'https://mrutyunjay06.github.io/ayurveda/#/read/sushruta/sharirasthana/4/SS.SA.4.1');
  const waText = sf.buildWhatsappShareText({
    shloka: { id: 'SS.SA.4.1', sanskrit_devanagari: 'अथातो गर्भव्याकरणं शारीरं व्याख्यास्यामः।', verification_status: 'draft' },
    granthaName: 'Suśruta Saṃhitā',
    sthanaName: 'Śārīrasthāna',
    adhyaya: 4,
    deepLink,
  });
  assert.ok(waText.includes('अथातो गर्भव्याकरणं शारीरं व्याख्यास्यामः।'));
  assert.ok(waText.includes('SS.SA.4.1'));
  assert.ok(waText.includes('draft'));
  assert.ok(waText.includes(deepLink));

  // 3) Sheet HTML templates render offline controls without native dialogs
  const flagHtml = sf.renderFlagSheetHtml({ kind: 'shloka', id: 'SS.SA.4.1', appVersion: '3.50.42' });
  assert.ok(flagHtml.includes('id="flag-open-github"') && flagHtml.includes('id="flag-copy-report"'));
  const shareHtml = sf.renderShareCardSheetHtml({ shloka: { id: 'SS.SA.4.1' }, deepLink });
  assert.ok(shareHtml.includes('id="share-card-canvas"') && shareHtml.includes('id="share-card-download"') && shareHtml.includes('id="share-card-copy-wa"'));

  // 4) Exact 4-tab Context Drawer invariant + Flag footer button
  assert.deepEqual(rd.CONTEXT_DRAWER_TABS, ['commentary', 'pyqs', 'gloss', 'recall']);
  const drawerHtml = rd.renderContextDrawerInnerHtml({
    shloka: { id: 'SS.SA.4.1', sanskrit_devanagari: 'अथातः', verification_status: 'draft' },
  });
  assert.ok(drawerHtml.includes('data-ctx-flag-shloka="SS.SA.4.1"'));

  // 5) SW v3.50.42 precaches share-flag.js and excludes /data/dravya/media/
  const swSrc = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  assert.ok(swSrc.includes("const APP_VERSION = '3.50.42';"));
  const precacheBlock = swSrc.match(/APP_SHELL_ASSETS\s*=\s*\[([\s\S]*?)\];/)?.[1] || '';
  assert.ok(precacheBlock.includes("'./assets/js/share-flag.js'"));
  assert.equal(precacheBlock.includes('data/dravya/media'), false);
});

await test('You hub declutter v3.50.42: 6-tile grid, dynamic UPQ subtitle, label audit, About version & SW precache', async () => {
  const {
    formatUniversityPyqTileSubtitle,
    buildYouHubTiles,
    renderYouHubHeaderHtml,
    renderYouHubGridHtml,
  } = await import('../assets/js/you-hub.js');
  const { renderAboutHtml } = await import('../assets/js/about-view.js');
  const upqManifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/university-pyq/manifest.json'), 'utf8'));
  const appManifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/manifest.json'), 'utf8'));
  const appSrc = fs.readFileSync(path.join(ROOT, 'assets/js/app.js'), 'utf8');
  const researchSrc = fs.readFileSync(path.join(ROOT, 'assets/js/research.js'), 'utf8');
  const upqViewSrc = fs.readFileSync(path.join(ROOT, 'assets/js/university-pyq-view.js'), 'utf8');
  const tokensSrc = fs.readFileSync(path.join(ROOT, 'assets/css/tokens.css'), 'utf8');
  const appCssSrc = fs.readFileSync(path.join(ROOT, 'assets/css/app.css'), 'utf8');
  const swSrc = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');

  // 1) Dynamic University PYQs subtitle strictly from manifest totals (never hardcoded, never flashes 0)
  assert.equal(formatUniversityPyqTileSubtitle(upqManifest), '9 universities · 1,854 papers');
  assert.equal(formatUniversityPyqTileSubtitle({ totals: { universities: 2, papers: 15 } }), '2 universities · 15 papers');
  assert.equal(formatUniversityPyqTileSubtitle({ totals: { universities: 1, papers: 1 } }), '1 university · 1 paper');
  assert.equal(formatUniversityPyqTileSubtitle(null), 'University theory papers');
  assert.equal(formatUniversityPyqTileSubtitle({ totals: { universities: 0, papers: 0 } }), 'University theory papers');

  // 2) Exact 6-tile You hub obeying calm hierarchy (no prominent version on About tile)
  const tiles = buildYouHubTiles({ upqManifest });
  assert.equal(tiles.length, 6);
  assert.deepEqual(
    tiles.map((t) => t.id),
    ['dravya', 'university-pyq', 'search', 'collections', 'backup', 'about']
  );
  const headerHtml = renderYouHubHeaderHtml();
  assert.ok(headerHtml.includes('STUDY SPACE') && headerHtml.includes('>You<'));
  const gridHtml = renderYouHubGridHtml({ upqManifest });
  for (const href of ['href="#/dravya-catalog"', 'href="#university-pyq"', 'href="#about"']) {
    assert.ok(gridHtml.includes(href), `You hub grid missing ${href}`);
  }
  for (const action of ['data-you-action="search"', 'data-you-action="collections"', 'data-you-action="backup"']) {
    assert.ok(gridHtml.includes(action), `You hub grid missing ${action}`);
  }
  assert.equal(gridHtml.includes('3.50.42'), false, 'About & Sources tile must not show prominent version string');
  assert.ok(gridHtml.includes('9 universities · 1,854 papers'));

  // 3) App version surfaced cleanly inside #about
  const aboutHtml = renderAboutHtml({ manifest: appManifest });
  assert.ok(aboutHtml.includes('<code>v3.50.42</code>'), '#about must display v3.50.42 cleanly');

  // 4) Stale labels removed & Library search untouched
  assert.equal(appSrc.includes('About &amp; planned texts'), false);
  assert.equal(appSrc.includes('About & planned texts'), false);
  assert.equal(appSrc.includes('Research Layer ·'), false);
  assert.equal(appSrc.includes('cached ch)'), false);
  assert.equal(appSrc.includes('Schema spec: docs/research-layer-schema.md'), false);
  assert.equal(researchSrc.includes('PARTIAL, chapters 1–5 of 16'), false);
  assert.equal(upqViewSrc.includes('Pilot Skeleton Ready — 0 Papers Bundled'), false);
  assert.ok(upqViewSrc.includes('No papers bundled yet'));
  assert.ok(upqViewSrc.includes('const concurrency = 16;'), 'UPQ fetch concurrency must stay 16');
  assert.ok(appSrc.includes('id="home-search"'), 'Library primary search must stay intact');

  // 5) Warm category-tint tokens & 2-col -> 1-col @ <=400px CSS
  for (const tok of ['--cat-explore-bg', '--cat-exams-bg', '--cat-tools-bg', '--cat-info-bg']) {
    assert.ok(tokensSrc.includes(tok), `Missing token ${tok}`);
  }
  assert.ok(appCssSrc.includes('.you-hub-grid') && appCssSrc.includes('@media (max-width: 400px)'));

  // 6) SW precaches you-hub.js and excludes /data/dravya/media/
  const precacheBlock = swSrc.match(/APP_SHELL_ASSETS\s*=\s*\[([\s\S]*?)\];/)?.[1] || '';
  assert.ok(precacheBlock.includes("'./assets/js/you-hub.js'"));
  assert.equal(precacheBlock.includes('data/dravya/media'), false);
});

await test('Ayurveda rebrand v3.50.42: contact wired, GAC Nanded blocked repo-wide, overflow trigger (no circle-i), no GIFs in manifest', async () => {
  // 1) Block any reintroduction of GAC Nanded / Government Ayurvedic College, Nanded outside data/ shards
  const bannedRe = /gac[\s,]+nanded|government\s+ayurvedic\s+college|\bnanded\b/i;
  const skipDirs = new Set(['data', '.git', 'node_modules', 'staging', 'tmp']);
  const skipFiles = new Set(['tests/run-tests.mjs', 'tests/browser-e2e.py']);
  const textExt = /\.(js|mjs|cjs|ts|css|html|md|json|webmanifest|txt|yml|yaml|py|svg)$/i;
  const offenders = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      const rel = path.relative(ROOT, full).replace(/\\/g, '/');
      if (entry.isDirectory()) {
        if (!skipDirs.has(entry.name)) walk(full);
      } else if (
        !skipFiles.has(rel) &&
        (textExt.test(entry.name) || entry.name === 'NOTICE' || entry.name === 'LICENSE')
      ) {
        const txt = fs.readFileSync(full, 'utf8');
        if (bannedRe.test(txt)) offenders.push(rel);
      }
    }
  };
  walk(ROOT);
  assert.deepEqual(offenders, [], `Banned institutional reference reintroduced in: ${offenders.join(', ')}`);

  // 2) Brand & contact wiring across about-view.js, NOTICE, docs/LICENSING.md, index.html, manifest.webmanifest, offline.html
  const aboutSrc = fs.readFileSync(path.join(ROOT, 'assets/js/about-view.js'), 'utf8');
  const noticeSrc = fs.readFileSync(path.join(ROOT, 'NOTICE'), 'utf8');
  const licensingSrc = fs.readFileSync(path.join(ROOT, 'docs/LICENSING.md'), 'utf8');
  const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const offlineHtml = fs.readFileSync(path.join(ROOT, 'offline.html'), 'utf8');
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.webmanifest'), 'utf8'));

  for (const [label, src] of [
    ['assets/js/about-view.js', aboutSrc],
    ['NOTICE', noticeSrc],
    ['docs/LICENSING.md', licensingSrc],
  ]) {
    assert.ok(src.includes('Ayurveda'), `${label} missing "Ayurveda"`);
    assert.ok(!src.includes('Project Ayurveda'), `${label} still says "Project Ayurveda"`);
    assert.ok(src.includes('contact.projectayurveda@gmail.com'), `${label} missing project contact email`);
    assert.ok(src.includes('https://github.com/Mrutyunjay06/ayurveda/issues'), `${label} missing GitHub Issues backup`);
  }
  assert.ok(indexHtml.includes('<title>Ayurveda</title>'));
  assert.ok(indexHtml.includes('<span class="brand-title">Ayurveda</span>'));
  assert.ok(offlineHtml.includes('<title>Offline — Ayurveda</title>'));
  assert.equal(manifest.name, 'Ayurveda');
  assert.equal(manifest.short_name, 'Ayurveda');

  // 3) No GIFs in manifest icons
  assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 3);
  for (const icon of manifest.icons) {
    assert.ok(!/\.gif($|\?)/i.test(icon.src || ''), `Manifest icon must not be GIF: ${icon.src}`);
    assert.notEqual(String(icon.type || '').toLowerCase(), 'image/gif');
  }

  // Every icon referenced by index.html or the SW precache must exist on disk
  for (const src of [indexHtml, fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8')]) {
    for (const [, rel] of src.matchAll(/\.\/(assets\/icons\/[\w.-]+)/g)) {
      assert.ok(fs.existsSync(path.join(ROOT, rel)), `Missing icon file: ${rel}`);
    }
  }

  // 4) Circle-i (ⓘ) replaced in UI/reader chrome with SVG overflow trigger (ICONS.more)
  const uiIconsSrc = fs.readFileSync(path.join(ROOT, 'assets/js/ui-icons.js'), 'utf8');
  const appSrc = fs.readFileSync(path.join(ROOT, 'assets/js/app.js'), 'utf8');
  const drawerSrc = fs.readFileSync(path.join(ROOT, 'assets/js/reader-drawer.js'), 'utf8');
  assert.ok(uiIconsSrc.includes('more:'), 'ui-icons.js must export ICONS.more');
  assert.ok(appSrc.includes('${ICONS.more}'), 'app.js must use ICONS.more overflow trigger');
  assert.ok(drawerSrc.includes('${ICONS.more}'), 'reader-drawer.js must use ICONS.more overflow trigger');
  for (const rel of fs.readdirSync(path.join(ROOT, 'assets/js'))) {
    const full = path.join(ROOT, 'assets/js', rel);
    if (!fs.statSync(full).isFile()) continue;
    const src = fs.readFileSync(full, 'utf8');
    assert.equal(src.includes('\u24d8'), false, `assets/js/${rel} still contains circle-i (ⓘ)`);
  }
  for (const rel of fs.readdirSync(path.join(ROOT, 'assets/css'))) {
    const src = fs.readFileSync(path.join(ROOT, 'assets/css', rel), 'utf8');
    assert.equal(src.includes('\u24d8'), false, `assets/css/${rel} still contains circle-i (ⓘ)`);
  }
});

await test('Tiro Devanagari Sanskrit v3.50.42: woff2 subsets, @font-face, [lang=sa] CSS, SW precache & OFL attribution', async () => {
  const { DEFAULT_SETTINGS } = await import('../assets/js/db.js');
  const subsets = [
    'tiro-devanagari-sanskrit-devanagari.woff2',
    'tiro-devanagari-sanskrit-latin.woff2',
    'tiro-devanagari-sanskrit-latin-ext.woff2',
    'tiro-devanagari-sanskrit-extra.woff2',
  ];
  const fontsCss = fs.readFileSync(path.join(ROOT, 'assets/css/fonts.css'), 'utf8');
  const tokensCss = fs.readFileSync(path.join(ROOT, 'assets/css/tokens.css'), 'utf8');
  const readingCss = fs.readFileSync(path.join(ROOT, 'assets/css/reading.css'), 'utf8');
  const swSrc = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const precacheBlock = swSrc.match(/APP_SHELL_ASSETS\s*=\s*\[([\s\S]*?)\];/)?.[1] || '';
  const noticeSrc = fs.readFileSync(path.join(ROOT, 'NOTICE'), 'utf8');
  const licensingSrc = fs.readFileSync(path.join(ROOT, 'docs/LICENSING.md'), 'utf8');

  assert.ok(fs.existsSync(path.join(ROOT, 'assets/fonts/licenses/TiroDevanagariSanskrit-OFL.txt')));
  for (const file of subsets) {
    assert.ok(fs.existsSync(path.join(ROOT, 'assets/fonts', file)), `Missing font file: ${file}`);
    assert.ok(fontsCss.includes(`../fonts/${file}`), `fonts.css missing @font-face src for ${file}`);
    assert.ok(precacheBlock.includes(`'./assets/fonts/${file}'`), `sw.js missing precache entry for ${file}`);
  }
  assert.ok(fontsCss.includes("font-family: 'Tiro Devanagari Sanskrit';"));
  assert.ok(tokensCss.includes("--font-deva-sanskrit: 'Tiro Devanagari Sanskrit',"));
  assert.ok(tokensCss.includes('--shloka-line-height: 1.45;'));
  assert.ok(readingCss.includes('[lang="sa"]'));
  assert.ok(readingCss.includes('font-family: var(--font-deva-sanskrit);'));
  assert.ok(readingCss.includes('letter-spacing: 0;'));
  assert.ok(!readingCss.includes('font-feature-settings:'), 'must not override CoreText default Indic shaping');
  assert.ok(readingCss.includes('word-spacing: normal;'), 'Devanagari must reset word-spacing: normal');
  assert.ok(readingCss.includes('font-synthesis: none;'));
  assert.equal(DEFAULT_SETTINGS.theme, 'system');
  assert.equal(DEFAULT_SETTINGS.devaFont, 'sans');
  assert.equal(DEFAULT_SETTINGS.shlokaSize, 1.15);
  assert.equal(DEFAULT_SETTINGS.lineHeight, 1.45);
  assert.equal(DEFAULT_SETTINGS.showTransliteration, false);
  assert.equal(DEFAULT_SETTINGS.showPadaBreaks, true);
  assert.ok(noticeSrc.includes('Tiro Devanagari Sanskrit') && noticeSrc.includes('TiroDevanagariSanskrit-OFL.txt'));
  assert.ok(licensingSrc.includes('tiro-devanagari-sanskrit-*.woff2') && licensingSrc.includes('TiroDevanagariSanskrit-OFL.txt'));
  assert.ok(swSrc.includes("const APP_VERSION = '3.50.42';"));
  assert.equal(precacheBlock.includes('data/dravya/media'), false);
});

await test('FSRS-6 scheduler (ts-fsrs) & pilot Sanskrit glossary v3.50.42: scheduling, migration, 0 verified & SW precache', async () => {
  const {
    computeNextFsrs,
    migrateSm2ToFsrsCard,
    qualityToFsrsRating,
    classifySrTarget,
    Rating,
    FSRSVersion,
  } = await import('../assets/js/fsrs-scheduler.js');
  assert.ok(String(FSRSVersion).includes('FSRS-6'), `Expected FSRS-6 engine, got ${FSRSVersion}`);

  // 1) Rating mapping
  assert.equal(qualityToFsrsRating(1), Rating.Again);
  assert.equal(qualityToFsrsRating(2), Rating.Again);
  assert.equal(qualityToFsrsRating(3), Rating.Hard);
  assert.equal(qualityToFsrsRating(4), Rating.Good);
  assert.equal(qualityToFsrsRating(5), Rating.Easy);

  // 2) Target classification (shlokas, Dravya, PYQs)
  assert.equal(classifySrTarget('shloka::AH.SU.4.2'), 'shloka');
  assert.equal(classifySrTarget('dravya::amalaki'), 'dravya');
  assert.equal(classifySrTarget('Q.AIAPGET.2023.1'), 'pyq');

  // 3) Fresh FSRS-6 scheduling + exam-date cap
  const baseMs = Date.parse('2027-01-02T00:00:00.000Z');
  const first = computeNextFsrs(null, 4, baseMs);
  assert.equal(first.scheduler, 'fsrs-6');
  assert.equal(first.migrated_from_sm2, false);
  assert.ok(first.fsrs_card && typeof first.fsrs_card.stability === 'number');
  assert.ok(Date.parse(first.due_at) > baseMs);

  const capped = computeNextFsrs(
    { ease_factor: 2.5, interval_days: 10, repetitions: 3, lapses: 0, due_at: '2027-01-02T00:00:00.000Z', last_reviewed_at: '2026-12-23T00:00:00.000Z' },
    5,
    baseMs,
    { examDate: '2027-01-05' }
  );
  assert.equal(capped.scheduler, 'fsrs-6');
  assert.equal(capped.migrated_from_sm2, true, 'legacy SM-2 row must be flagged migrated_from_sm2');
  assert.ok(Date.parse(capped.due_at) <= Date.parse('2027-01-05T00:00:00.000Z'), 'due_at must respect examDate cap');

  // 4) Migration preserves SM-2 reps and lapses
  const migratedCard = migrateSm2ToFsrsCard({
    ease_factor: 2.1,
    interval_days: 14,
    repetitions: 4,
    lapses: 1,
    due_at: '2027-01-02T00:00:00.000Z',
    last_reviewed_at: '2026-12-19T00:00:00.000Z',
  }, baseMs);
  assert.equal(migratedCard.reps, 4);
  assert.equal(migratedCard.lapses, 1);
  assert.equal(migratedCard.stability, 14);

  // 5) Glossary sidecar (all draft, 0 verified) + SW precache + licenses
  const glossary = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/data/sanskrit-glossary.json'), 'utf8'));
  assert.equal(glossary.verification_status, 'draft');
  assert.equal(glossary.verified_count, 0);
  assert.ok(Object.keys(glossary.entries).length >= 20);
  for (const [term, entry] of Object.entries(glossary.entries)) {
    assert.equal(entry.verification_status, 'draft', `Glossary entry ${term} must remain draft`);
    assert.ok(entry.gloss && entry.gloss.length > 0, `Glossary entry ${term} missing gloss`);
  }

  const swSrc = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const precacheBlock = swSrc.match(/APP_SHELL_ASSETS\s*=\s*\[([\s\S]*?)\];/)?.[1] || '';
  for (const rel of [
    './assets/js/vendor/ts-fsrs.js',
    './assets/js/fsrs-scheduler.js',
    './assets/data/sanskrit-glossary.json',
  ]) {
    assert.ok(precacheBlock.includes(`'${rel}'`), `sw.js missing precache entry for ${rel}`);
  }
  assert.ok(fs.existsSync(path.join(ROOT, 'assets/js/vendor/ts-fsrs.LICENSE')));
  const noticeSrc = fs.readFileSync(path.join(ROOT, 'NOTICE'), 'utf8');
  const licensingSrc = fs.readFileSync(path.join(ROOT, 'docs/LICENSING.md'), 'utf8');
  assert.ok(noticeSrc.includes('ts-fsrs') && noticeSrc.includes('sanskrit-glossary.json'));
  assert.ok(licensingSrc.includes('ts-fsrs.js') && licensingSrc.includes('sanskrit-glossary.json'));
});

await test('MiniSearch per-text indices & expanded MW-1899 glossary v3.50.42: Devanagari/IAST/ASCII hits, 0 verified & attributions', async () => {
  const { loadGranthaSearchIndex, searchGranthaMiniSearch, clearMiniSearchCache } = await import('../assets/js/search.js');
  clearMiniSearchCache();
  const mockFetch = async (url) => {
    const rel = String(url).replace(/^\.\//, '');
    const full = path.join(ROOT, rel);
    if (!fs.existsSync(full)) return { ok: false, status: 404 };
    const text = fs.readFileSync(full, 'utf8');
    return { ok: true, status: 200, json: async () => JSON.parse(text) };
  };
  const charakaIdx = await loadGranthaSearchIndex('charaka', { fetchFn: mockFetch });
  assert.ok(charakaIdx && charakaIdx.meta.docs === 9540, 'expected charaka index with 9540 docs');
  const hitAscii = searchGranthaMiniSearch(charakaIdx, 'dirgha', { limit: 10 });
  const hitIast = searchGranthaMiniSearch(charakaIdx, 'āyurveda', { limit: 10 });
  const hitDeva = searchGranthaMiniSearch(charakaIdx, 'आयुर्वेद', { limit: 10 });
  assert.ok(hitAscii.length > 0, 'ASCII query dirgha must match charaka MiniSearch index');
  assert.ok(hitIast.length > 0, 'IAST query āyurveda must match charaka MiniSearch index');
  assert.ok(hitDeva.length > 0, 'Devanagari query आयुर्वेद must match charaka MiniSearch index');
  clearMiniSearchCache();

  const glossary = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/data/sanskrit-glossary.json'), 'utf8'));
  assert.equal(glossary.verification_status, 'draft');
  assert.equal(glossary.verified_count, 0);
  assert.ok(Object.keys(glossary.entries).length >= 1000, 'glossary must be expanded beyond pilot');
  for (const [term, entry] of Object.entries(glossary.entries)) {
    assert.equal(entry.verification_status, 'draft', `entry ${term} must remain draft`);
  }

  const swSrc = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const precacheBlock = swSrc.match(/APP_SHELL_ASSETS\s*=\s*\[([\s\S]*?)\];/)?.[1] || '';
  assert.ok(precacheBlock.includes("'./assets/js/vendor/minisearch.js'"));
  assert.ok(precacheBlock.includes("'./assets/data/search/manifest.json'"));
  assert.ok(fs.existsSync(path.join(ROOT, 'assets/js/vendor/minisearch.LICENSE')));
  const noticeSrc = fs.readFileSync(path.join(ROOT, 'NOTICE'), 'utf8');
  const licensingSrc = fs.readFileSync(path.join(ROOT, 'docs/LICENSING.md'), 'utf8');
  assert.ok(noticeSrc.includes('minisearch') && noticeSrc.includes('CC BY-SA 4.0'));
  assert.ok(licensingSrc.includes('minisearch.js') && licensingSrc.includes('CC BY-SA 4.0'));
});

await test('Dravya Catalog (500 herbs, 109 AFI formulations) v3.50.42: draft status, synonyms, dose, lazy links & attribution', async () => {
  const {
    filterDravyaCatalog,
    renderDravyaCompareHtml,
    renderDravyaDetailHtml,
    parseDravyaCatalogHash,
  } = await import('../assets/js/dravya-catalog.js');

  assert.deepEqual(parseDravyaCatalogHash('#/dravya-catalog'), { view: 'dravya-catalog', slug: null });
  assert.deepEqual(parseDravyaCatalogHash('#/dravya-catalog/tulsi'), { view: 'dravya-catalog', slug: 'tulsi' });
  assert.deepEqual(parseDravyaCatalogHash('#/dravya-catalog/amla%20alias'), { view: 'dravya-catalog', slug: 'amla alias' });
  assert.equal(parseDravyaCatalogHash('#/dravya/amalaki'), null);

  const doc = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/data/dravya-catalog.json'), 'utf8'));
  assert.equal(doc.verification_status, 'draft');
  assert.equal(doc.verified_count, 0);
  assert.equal(doc.total_entries, 500);
  assert.equal(doc.entries.length, 500);
  assert.equal(doc.source.license, 'CC BY 4.0');
  assert.equal(doc.source_counts.afi_crosswalk_names, 701);
  assert.equal(doc.source_counts.afi_ambiguous_names, 10);
  assert.equal(doc.ambiguous_sanskrit_names.length, 10);
  assert.ok(doc.source_merge_ambiguities.length > 0);
  assert.ok(doc.entries.filter((entry) => entry.api_monographs.length > 0).length >= 100);
  assert.ok(doc.entries.some((entry) => entry.source_records.some((source) => source.includes('dravyaguna.json'))));
  assert.ok(doc.entries.some((entry) => entry.source_records.some((source) => source.includes('herbs-gen.json'))));
  assert.ok(doc.ambiguous_sanskrit_names.every((item) => item.candidate_monographs.length > 1));

  const linkedSlugs = new Set();
  for (const e of doc.entries) {
    assert.equal(e.verification_status, 'draft');
    assert.ok(!('prabhav' in e), `${e.slug} must not retain the raw prabhav field`);
    assert.ok(Array.isArray(e.karma_actions), `${e.slug} missing karma_actions array`);
    assert.ok(Array.isArray(e.prabhava), `${e.slug} missing the normalized Prabhāva array`);
    assert.ok(Array.isArray(e.sanskrit_synonyms));
    assert.ok(Array.isArray(e.afi_crosswalk_synonyms));
    assert.ok(Array.isArray(e.dose));
    assert.ok(Array.isArray(e.afi_formulations));
    if (e.linked_dravya_slug) linkedSlugs.add(e.linked_dravya_slug);
  }
  for (const pilot of ['amalaki', 'haritaki', 'vibhitaki']) {
    assert.ok(linkedSlugs.has(pilot), `missing pilot cross-link for ${pilot}`);
  }

  // Filter logic: query, Rasa, Virya, Dosha (pacifies)
  assert.ok(filterDravyaCatalog(doc.entries, { query: 'Withania' }).length >= 1);
  assert.ok(filterDravyaCatalog(doc.entries, { query: 'Amalaki' }).length >= 1);
  const sheetaAmla = filterDravyaCatalog(doc.entries, { rasa: 'Amla', virya: 'Sheeta' });
  assert.ok(sheetaAmla.length >= 1 && sheetaAmla.every((e) => e.virya === 'Sheeta'));
  const vataPac = filterDravyaCatalog(doc.entries, { dosha: 'Vata' });
  assert.ok(vataPac.length > 0 && vataPac.every((e) => e.tridosha || e.pacify.some((p) => p.toLowerCase().includes('vata') || p.toLowerCase().includes('tridosha'))));
  const tri = filterDravyaCatalog(doc.entries, { dosha: 'Tridosha' });
  assert.ok(tri.length >= 1 && tri.every((e) => e.tridosha || e.pacify.some((p) => p.toLowerCase().includes('tridosha'))));
  const synonymEntry = doc.entries.find((entry) => entry.afi_crosswalk_synonyms.length > 0);
  assert.ok(synonymEntry, 'expected resolved AFI crosswalk synonyms');
  assert.ok(
    filterDravyaCatalog(doc.entries, { query: synonymEntry.afi_crosswalk_synonyms[0] })
      .some((entry) => entry.slug === synonymEntry.slug),
    'offline search must include resolved AFI Sanskrit synonyms',
  );
  const doseEntry = doc.entries.find((entry) => entry.dose.length > 0);
  assert.ok(doseEntry, 'expected source dose data');
  const linkedEntry = doc.entries.find((entry) => entry.afi_formulations.length > 0);
  assert.ok(linkedEntry, 'expected catalog-to-AFI formulation cross-links');
  const prabhavaEntry = doc.entries.find((entry) => entry.prabhava.length || entry.karma_actions.length);
  assert.ok(prabhavaEntry, 'expected source-derived Prabhāva values');

  // Compare and single-record HTML use clean student-first copy; draft/attribution live in data & About/NOTICE/LICENSING.
  const cmpHtml = renderDravyaCompareHtml(doc.entries[0], doc.entries[1]);
  assert.ok(cmpHtml.includes('Prabhāva (draft)'));
  assert.ok(!cmpHtml.includes('draft · unverified'));
  const aboutSrc = fs.readFileSync(path.join(ROOT, 'assets/js/about-view.js'), 'utf8');
  assert.ok(aboutSrc.includes('CC BY 4.0') && aboutSrc.includes('herb-database'));
  const detailHtml = renderDravyaDetailHtml(doseEntry);
  for (const label of ['Common name', 'Sanskrit names / synonyms', 'Botanical name', 'Family', 'Rasa', 'Guṇa', 'Vīrya', 'Vipāka', 'Prabhāva', 'Dose', 'Doṣa (pacifies)', 'Doṣa (aggravates)', 'Part used']) {
    assert.ok(detailHtml.includes(label), `single Dravya detail must include ${label}`);
  }
  assert.ok(!detailHtml.includes('draft · unverified'));
  assert.ok(!detailHtml.includes('Ambiguous AFI name(s)'));
  const linkedDetailHtml = renderDravyaDetailHtml(linkedEntry);
  assert.ok(linkedDetailHtml.includes(`Used in ${linkedEntry.afi_formulations.length} AFI Formulations`));
  assert.ok(linkedDetailHtml.includes('data-afi-formulations'));
  assert.ok(detailHtml.includes('not prescribing advice'));
  assert.ok(detailHtml.includes('lang="sa" class="dravya-sanskrit-synonyms"'));
  assert.ok(renderDravyaDetailHtml(prabhavaEntry).includes(prabhavaEntry.prabhava[0] || prabhavaEntry.karma_actions[0]));
  assert.ok(renderDravyaDetailHtml(null).includes('not in the offline catalog'));

  const afiDoc = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/data/afi-formulations.json'), 'utf8'));
  assert.equal(afiDoc.count, 109);
  assert.equal(afiDoc.formulations.length, 109);
  assert.ok(afiDoc.formulations.every((formulation) => formulation.classical_citation && Array.isArray(formulation.ingredients)));
  assert.ok(afiDoc.formulations.some((formulation) => formulation.ingredients.some((ingredient) => ingredient.herb_slug)));
  assert.ok(afiDoc.formulations.some((formulation) => formulation.ingredients.some((ingredient) => ingredient.quantity)));
  const formulationIds = new Set(afiDoc.formulations.map((formulation) => formulation.id));
  assert.ok(doc.entries.every((entry) => entry.afi_formulations.every((id) => formulationIds.has(id))));

  // Every quick-access entry opens the consolidated catalog, never the retired pilot index.
  const hub = await import('../assets/js/you-hub.js');
  assert.equal(hub.buildYouHubTiles().find((tile) => tile.id === 'dravya').href, '#/dravya-catalog');
  assert.ok(!hub.buildYouHubTiles().find((tile) => tile.id === 'dravya').subtitle.includes('360'));
  const appSrc = fs.readFileSync(path.join(ROOT, 'assets/js/app.js'), 'utf8');
  assert.ok(appSrc.includes("return { view: 'dravya-catalog', slug: dravyaRoute.slug }"));
  assert.ok(appSrc.includes("window.history.replaceState(null, '', catalogHash)"));
  assert.ok(!appSrc.includes('renderDravyaRoute('), 'legacy Dravya hashes must render the consolidated catalog');
  assert.equal((appSrc.match(/href="#\/dravya-catalog"/g) || []).length, 2, 'Today and Read must surface Dravya Explorer');
  assert.ok(!appSrc.includes('360 HERBS'));
  assert.ok(fs.readFileSync(path.join(ROOT, 'assets/js/dravya-catalog.js'), 'utf8').includes('${entries.length}'));
  for (const file of ['reader-drawer.js', 'about-view.js']) {
    assert.ok(fs.readFileSync(path.join(ROOT, 'assets/js', file), 'utf8').includes('#/dravya-catalog'), `${file} must route to the catalog`);
  }
  assert.ok(!appSrc.includes('id="btn-open-dravya-catalog"'), 'the old lower-page catalog link should be retired');

  // SW precache & attributions (media exclusion intact)
  const swSrc = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const precacheBlock = swSrc.match(/APP_SHELL_ASSETS\s*=\s*\[([\s\S]*?)\];/)?.[1] || '';
  assert.ok(precacheBlock.includes("'./assets/data/dravya-catalog.json'"));
  assert.ok(precacheBlock.includes("'./assets/js/dravya-catalog.js'"));
  assert.equal(precacheBlock.includes('afi-formulations.json'), false, 'AFI formulations must be cached on demand, not precached');
  assert.ok(swSrc.includes('shellCache.put(request, res.clone())'), 'unlisted local assets should be cached on demand');
  assert.equal(precacheBlock.includes('data/dravya/media'), false);
  const appCss = fs.readFileSync(path.join(ROOT, 'assets/css/app.css'), 'utf8');
  for (const selector of ['[data-dc-rasa]', '[data-dc-virya]', '[data-dc-dosha]', '[data-dc-compare]', '.dravya-afi-formulations > summary']) {
    assert.ok(appCss.includes(selector) && appCss.includes('min-height: 44px'), `Mobile Dravya tap target missing for ${selector}`);
  }
  assert.ok(appCss.includes('.dravya-sanskrit-synonyms { overflow-wrap: break-word; word-break: normal; }'));
  assert.ok(appCss.includes('.dravya-afi-error { color: var(--ink-secondary); }'));
  const readingCss = fs.readFileSync(path.join(ROOT, 'assets/css/reading.css'), 'utf8');
  assert.ok(readingCss.includes('[data-deva-font="serif"] .dravya-sanskrit-synonyms {\n  font-family: var(--font-deva-sans);'));
  const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.ok(indexHtml.includes('content="#F8F5EA"') && indexHtml.includes('content="#121212"'));
  assert.ok(!fs.readFileSync(path.join(ROOT, 'assets/js/dravya-view.js'), 'utf8').includes('Triphala pilot entities'));
  const noticeSrc = fs.readFileSync(path.join(ROOT, 'NOTICE'), 'utf8');
  const licensingSrc = fs.readFileSync(path.join(ROOT, 'docs/LICENSING.md'), 'utf8');
  assert.ok(noticeSrc.includes('sciencewithsaucee-sudo/herb-database') && noticeSrc.includes('CC BY 4.0'));
  assert.ok(licensingSrc.includes('sciencewithsaucee-sudo/herb-database') && licensingSrc.includes('CC BY 4.0'));
  for (const text of [noticeSrc, licensingSrc]) {
    assert.ok(text.includes('Jairaj1234-dancer/nighantu'));
    assert.ok(text.includes('10.5281/zenodo.22805684'));
    assert.ok(text.includes('CC BY 4.0'));
  }
});

await test('BhashaBench-Ayur Drills (CC BY 4.0) v3.50.42: schema, 0 verified, 0 artifacts, isolation, SW manifest-only precache & attribution', async () => {
  const {
    parseBhashaBenchHash,
    filterBhashaBenchQuestions,
    makeBhashaBenchFsrsKey,
  } = await import('../assets/js/bhashabench-view.js');

  assert.deepEqual(parseBhashaBenchHash('#/bhashabench'), { view: 'bhashabench' });
  assert.equal(parseBhashaBenchHash('#/practice'), null);
  assert.equal(makeBhashaBenchFsrsKey('abc'), 'bb::abc');
  assert.equal(makeBhashaBenchFsrsKey('bb::en::abc'), 'bb::en::abc');

  const manifestPath = path.join(ROOT, 'assets/data/bhashabench/manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  assert.equal(manifest.verification_status, 'draft');
  assert.equal(manifest.verified_count, 0);
  assert.equal(manifest.source.license, 'CC BY 4.0');
  assert.equal(manifest.total_shards, 32);
  assert.ok(manifest.total_questions > 14000);

  const badMarkers = ['#ERROR!', '#NAME?', '[INCOMPLETE]'];
  let counted = 0;
  for (const sh of manifest.shards) {
    const full = path.join(ROOT, sh.path);
    const raw = fs.readFileSync(full, 'utf8');
    const up = raw.toUpperCase();
    for (const m of badMarkers) {
      assert.equal(up.includes(m), false, `Artifact ${m} found in ${sh.path}`);
    }
    const doc = JSON.parse(raw);
    assert.equal(doc.verification_status, 'draft');
    assert.equal(doc.verified_count, 0);
    assert.equal(doc.questions.length, sh.count);
    for (const q of doc.questions) {
      assert.ok(q.id.startsWith('bb::'), `BhashaBench ID must use bb:: namespace: ${q.id}`);
      assert.ok(Array.isArray(q.o) && q.o.length === 4 && q.o.every((x) => x.trim()));
      assert.ok([0, 1, 2, 3].includes(q.a));
    }
    counted += sh.count;
  }
  assert.equal(counted, manifest.total_questions);

  const sampleShard = JSON.parse(fs.readFileSync(path.join(ROOT, manifest.shards[0].path), 'utf8'));
  assert.equal(filterBhashaBenchQuestions(sampleShard.questions, { level: 'All' }).length, sampleShard.questions.length);
  const easyOnly = filterBhashaBenchQuestions(sampleShard.questions, { level: 'Easy' });
  assert.ok(easyOnly.every((q) => q.l === 'Easy'));

  // Only manifest.json is precached; individual shards load lazily on demand
  const swSrc = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const precacheBlock = swSrc.match(/APP_SHELL_ASSETS\s*=\s*\[([\s\S]*?)\];/)?.[1] || '';
  assert.ok(precacheBlock.includes("'./assets/data/bhashabench/manifest.json'"));
  assert.ok(precacheBlock.includes("'./assets/js/bhashabench-view.js'"));
  assert.equal(/assets\/data\/bhashabench\/(en|hi)\//.test(precacheBlock), false, 'BhashaBench shards must NOT be precached');
  assert.equal(precacheBlock.includes('data/dravya/media'), false);
  const bbSrc = fs.readFileSync(path.join(ROOT, 'assets/js/bhashabench-view.js'), 'utf8');
  assert.ok(bbSrc.includes('Connect once to cache this shard for offline study'));
  assert.ok(bbSrc.includes('data-bb-retry') && bbSrc.includes('data-bb-retry-manifest'));
  assert.ok(bbSrc.includes('class="bhashabench-view"') && bbSrc.includes('class="btn bb-answer-option'));
  const appCss = fs.readFileSync(path.join(ROOT, 'assets/css/app.css'), 'utf8');
  assert.ok(appCss.includes('.bhashabench-view .btn,\n.bhashabench-view .filter-select { min-height: 44px; }'));
  const readingCss = fs.readFileSync(path.join(ROOT, 'assets/css/reading.css'), 'utf8');
  assert.ok(readingCss.includes('[lang="hi"] {\n  font-family: var(--font-deva-sans);'));
  assert.ok(readingCss.includes('word-spacing: normal;') && readingCss.includes('letter-spacing: 0;'));

  // CC BY 4.0 attribution & Practice-only isolation from data/qbank/
  const noticeSrc = fs.readFileSync(path.join(ROOT, 'NOTICE'), 'utf8');
  const licensingSrc = fs.readFileSync(path.join(ROOT, 'docs/LICENSING.md'), 'utf8');
  assert.ok(noticeSrc.includes('bharatgenai/BhashaBench-Ayur') && noticeSrc.includes('CC BY 4.0'));
  assert.ok(licensingSrc.includes('bharatgenai/BhashaBench-Ayur') && licensingSrc.includes('CC BY 4.0'));
  const practiceSrc = fs.readFileSync(path.join(ROOT, 'assets/js/practice-ui.js'), 'utf8');
  assert.ok(practiceSrc.includes('BhashaBench-Ayur Drills') && practiceSrc.includes('#/bhashabench'));
});

console.log(`\nCompleted: ${passed} passed${process.exitCode ? ' (with failures)' : ''}.`);
