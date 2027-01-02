/**
 * IndexedDB Local-Only Persistence Layer (v3)
 * v1 stores (preserved across upgrades):
 *   bookmarks, notes, recents, progress, translations_cache, settings
 * v2 Exam Prep stores:
 *   attempt_history, mistake_bank, sr_queue, mnemonics
 * v3 Append-only Sync / Rebuild store:
 *   review_log (UUID event_id, updated_at, soft-delete tombstones)
 * Zero accounts, zero servers, zero trackers — full JSON export/import backup.
 */
import {
  computeNextSm2,
  deriveSm2Quality,
  computeAnswerKeySig,
  rebuildSrQueueFromReviewLog,
} from './exam-engine.js';
import { computeNextFsrs } from './fsrs-scheduler.js';

export const DB_NAME = 'ayurveda_db';
export const LEGACY_DB_NAME = 'ayurveda_study_db';
const MIGRATION_MARKER_KEY = 'migrated_from_ayurveda_study_db';
const DB_VERSION = 3;

export const V1_STORES = [
  'bookmarks',
  'notes',
  'recents',
  'progress',
  'translations_cache',
  'settings',
];

export const V2_EXAM_STORES = [
  'attempt_history',
  'mistake_bank',
  'sr_queue',
  'mnemonics',
];

export const V3_LOG_STORES = [
  'review_log',
];

export const STORES = [...V1_STORES, ...V2_EXAM_STORES, ...V3_LOG_STORES];

export function makeUuid() {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function isActiveRecord(item) {
  return Boolean(item) && item.deleted !== true;
}

const STORE_KEY_PATHS = {
  bookmarks: 'id',
  notes: 'id',
  recents: 'id',
  progress: 'chapterKey',
  translations_cache: 'cacheKey',
  settings: 'key',
  attempt_history: 'attempt_id',
  mistake_bank: 'question_id',
  sr_queue: 'question_id',
  mnemonics: 'id',
  review_log: 'event_id',
};

let dbPromise = null;

function ensureStores(db) {
  // v1 stores (never drop or clear existing data!)
  if (!db.objectStoreNames.contains('bookmarks')) {
    db.createObjectStore('bookmarks', { keyPath: 'id' });
  }
  if (!db.objectStoreNames.contains('notes')) {
    db.createObjectStore('notes', { keyPath: 'id' });
  }
  if (!db.objectStoreNames.contains('recents')) {
    db.createObjectStore('recents', { keyPath: 'id' });
  }
  if (!db.objectStoreNames.contains('progress')) {
    db.createObjectStore('progress', { keyPath: 'chapterKey' });
  }
  if (!db.objectStoreNames.contains('translations_cache')) {
    db.createObjectStore('translations_cache', { keyPath: 'cacheKey' });
  }
  if (!db.objectStoreNames.contains('settings')) {
    db.createObjectStore('settings', { keyPath: 'key' });
  }
  // v2 exam prep stores
  if (!db.objectStoreNames.contains('attempt_history')) {
    db.createObjectStore('attempt_history', { keyPath: 'attempt_id' });
  }
  if (!db.objectStoreNames.contains('mistake_bank')) {
    db.createObjectStore('mistake_bank', { keyPath: 'question_id' });
  }
  if (!db.objectStoreNames.contains('sr_queue')) {
    db.createObjectStore('sr_queue', { keyPath: 'question_id' });
  }
  if (!db.objectStoreNames.contains('mnemonics')) {
    db.createObjectStore('mnemonics', { keyPath: 'id' });
  }
  // v3 append-only review log store
  if (!db.objectStoreNames.contains('review_log')) {
    db.createObjectStore('review_log', { keyPath: 'event_id' });
  }
}

function openRaw(name, version) {
  return new Promise((resolve, reject) => {
    const req = version !== undefined ? indexedDB.open(name, version) : indexedDB.open(name);
    req.onupgradeneeded = () => {
      if (name === DB_NAME) ensureStores(req.result);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function legacyDbExists(legacyName) {
  if (typeof indexedDB.databases === 'function') {
    const list = await indexedDB.databases();
    return Array.isArray(list) && list.some((info) => info?.name === legacyName);
  }
  // Fallback probe: abort upgrade immediately so no empty phantom DB is created
  return new Promise((resolve) => {
    let created = false;
    const req = indexedDB.open(legacyName);
    req.onupgradeneeded = () => {
      created = true;
      req.transaction?.abort();
    };
    req.onsuccess = () => {
      req.result?.close?.();
      resolve(!created);
    };
    req.onerror = () => resolve(false);
  });
}

/**
 * Safely migrates every record from legacy `ayurveda_study_db` (v1 or v2) into
 * `ayurveda_db`, verifies written counts, writes marker, and only then deletes
 * the legacy database.
 */
export async function migrateLegacyDb(targetDb, legacyName = LEGACY_DB_NAME) {
  // Check if migration already completed
  const markerTx = targetDb.transaction('settings', 'readonly');
  const marker = await reqPromise(markerTx.objectStore('settings').get(MIGRATION_MARKER_KEY));
  if (marker?.value === true) return { migrated: false, reason: 'already_done', copied: 0 };

  const exists = await legacyDbExists(legacyName);
  if (!exists) {
    const mTx = targetDb.transaction('settings', 'readwrite');
    mTx.objectStore('settings').put({
      key: MIGRATION_MARKER_KEY,
      value: true,
      updated_at: new Date().toISOString(),
    });
    await txDone(mTx);
    return { migrated: false, reason: 'no_legacy_db', copied: 0 };
  }

  let legacyDb;
  try {
    legacyDb = await openRaw(legacyName);
  } catch {
    return { migrated: false, reason: 'open_failed', copied: 0 };
  }

  const snapshot = {};
  let expectedCount = 0;
  for (const storeName of STORES) {
    if (!legacyDb.objectStoreNames.contains(storeName)) continue;
    const rTx = legacyDb.transaction(storeName, 'readonly');
    const items = await reqPromise(rTx.objectStore(storeName).getAll());
    snapshot[storeName] = items;
    expectedCount += items.length;
  }

  // Write atomically into targetDb + set migration marker
  const wTx = targetDb.transaction(STORES, 'readwrite');
  let written = 0;
  for (const [storeName, items] of Object.entries(snapshot)) {
    const store = wTx.objectStore(storeName);
    for (const item of items) {
      store.put(item);
      written += 1;
    }
  }
  wTx.objectStore('settings').put({
    key: MIGRATION_MARKER_KEY,
    value: true,
    migrated_count: written,
    updated_at: new Date().toISOString(),
  });
  await txDone(wTx);

  legacyDb.close?.();

  // Delete legacy DB ONLY after verified commit
  if (written === expectedCount && typeof indexedDB.deleteDatabase === 'function') {
    await new Promise((resolve) => {
      const del = indexedDB.deleteDatabase(legacyName);
      del.onsuccess = () => resolve();
      del.onerror = () => resolve();
      del.onblocked = () => resolve();
    });
  }

  return { migrated: true, copied: written };
}

function openDB() {
  if (dbPromise) return dbPromise;
  dbPromise = (async () => {
    const db = await openRaw(DB_NAME, DB_VERSION);
    try {
      await migrateLegacyDb(db, LEGACY_DB_NAME);
    } catch {
      // Never block app boot if migration hits a transient browser lock
    }
    return db;
  })();
  return dbPromise;
}

function txDone(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

function reqPromise(req) {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function getAll(storeName) {
  const db = await openDB();
  const tx = db.transaction(storeName, 'readonly');
  return reqPromise(tx.objectStore(storeName).getAll());
}

export async function getOne(storeName, key) {
  const db = await openDB();
  const tx = db.transaction(storeName, 'readonly');
  return reqPromise(tx.objectStore(storeName).get(key));
}

export async function putOne(storeName, value) {
  const db = await openDB();
  const tx = db.transaction(storeName, 'readwrite');
  tx.objectStore(storeName).put(value);
  await txDone(tx);
  return value;
}

export async function deleteOne(storeName, key) {
  const db = await openDB();
  const tx = db.transaction(storeName, 'readwrite');
  tx.objectStore(storeName).delete(key);
  await txDone(tx);
}

export async function clearStore(storeName) {
  const db = await openDB();
  const tx = db.transaction(storeName, 'readwrite');
  tx.objectStore(storeName).clear();
  await txDone(tx);
}

/* ---- Bookmarks ---- */
export async function toggleBookmark(shloka, chapterMeta) {
  const existing = await getOne('bookmarks', shloka.id);
  const nowIso = new Date().toISOString();
  if (existing && !existing.deleted) {
    await putOne('bookmarks', {
      ...existing,
      deleted: true,
      updated_at: nowIso,
    });
    return false;
  }
  await putOne('bookmarks', {
    id: shloka.id,
    grantha: shloka.grantha,
    sthana: shloka.sthana,
    adhyaya: shloka.adhyaya,
    verse_number: String(shloka.verse_number),
    title_en: chapterMeta?.title_en || '',
    excerpt: shloka.sanskrit_devanagari.split('\n')[0].slice(0, 140),
    created_at: existing?.created_at || nowIso,
    updated_at: nowIso,
    deleted: false,
  });
  return true;
}

/* ---- Notes ---- */
export async function saveNote(shloka, chapterMeta, body) {
  const trimmed = body.trim();
  const nowIso = new Date().toISOString();
  const existing = await getOne('notes', shloka.id);
  if (!trimmed) {
    if (existing) {
      await putOne('notes', {
        ...existing,
        body: '',
        deleted: true,
        updated_at: nowIso,
      });
    }
    return null;
  }
  return putOne('notes', {
    id: shloka.id,
    grantha: shloka.grantha,
    sthana: shloka.sthana,
    adhyaya: shloka.adhyaya,
    verse_number: String(shloka.verse_number),
    title_en: chapterMeta?.title_en || '',
    excerpt: shloka.sanskrit_devanagari.split('\n')[0].slice(0, 100),
    body: trimmed,
    updated_at: nowIso,
    deleted: false,
  });
}

/* ---- Recent Shlokas (capped at 40) ---- */
export async function recordRecent(shloka, chapterMeta) {
  await putOne('recents', {
    id: shloka.id,
    grantha: shloka.grantha,
    sthana: shloka.sthana,
    adhyaya: shloka.adhyaya,
    verse_number: String(shloka.verse_number),
    title_en: chapterMeta?.title_en || '',
    excerpt: shloka.sanskrit_devanagari.split('\n')[0].slice(0, 120),
    viewed_at: new Date().toISOString(),
  });
  const all = await getAll('recents');
  if (all.length > 40) {
    all.sort((a, b) => b.viewed_at.localeCompare(a.viewed_at));
    for (const stale of all.slice(40)) {
      await deleteOne('recents', stale.id);
    }
  }
}

/* ---- Chapter Reading Progress ---- */
export function makeChapterKey(grantha, sthana, adhyaya) {
  return `${grantha}/${sthana}/${adhyaya}`;
}

export async function markChapterProgress(grantha, sthana, adhyaya, { readIds = [], totalVerses = 0, completed = false, forceCompleted = null }) {
  const chapterKey = makeChapterKey(grantha, sthana, adhyaya);
  const prev = (await getOne('progress', chapterKey)) || {
    chapterKey,
    grantha,
    sthana,
    adhyaya,
    read_ids: [],
    completed: false,
  };
  const merged = new Set([...(prev.read_ids || []), ...readIds]);
  const updated = {
    ...prev,
    read_ids: [...merged],
    total_verses: totalVerses || prev.total_verses || 0,
    completed:
      typeof forceCompleted === 'boolean'
        ? forceCompleted
        : completed || prev.completed || (totalVerses > 0 && merged.size >= totalVerses),
    updated_at: new Date().toISOString(),
  };
  return putOne('progress', updated);
}

/* ---- Phase 2 Bring-Your-Own Translation Cache ---- */
export async function saveCachedTranslation(shlokaId, langCode, { text, source }) {
  const cacheKey = `${shlokaId}::${langCode}`;
  return putOne('translations_cache', {
    cacheKey,
    shloka_id: shlokaId,
    lang: langCode,
    text: text.trim(),
    source: source.trim() || 'Local BYO cache',
    updated_at: new Date().toISOString(),
    verification_status: 'draft',
  });
}

export async function appendReviewLogEvent({
  eventId = null,
  questionId,
  answerKeySig = null,
  quality,
  confidence = 'normal',
  isCorrect = null,
  examTrack = null,
  examMode = 'manual',
  marksDelta = null,
  scoringRule = null,
  nowMs = Date.now(),
}) {
  const iso = new Date(nowMs).toISOString();
  return putOne('review_log', {
    event_id: eventId || makeUuid(),
    question_id: questionId,
    answer_key_sig: answerKeySig,
    quality: Math.max(0, Math.min(5, Math.round(quality))),
    confidence,
    is_correct: isCorrect,
    exam_track: examTrack,
    exam_mode: examMode,
    marks_delta: marksDelta !== null && marksDelta !== undefined ? Number(Number(marksDelta).toFixed(2)) : null,
    scoring_rule: scoringRule || null,
    reviewed_at: iso,
    updated_at: iso,
    deleted: false,
  });
}

/* ---- Exam Prep: Attempt History, Mistake Bank, SM-2 Queue & Mnemonics ---- */
export async function recordAttempt({
  attemptId = null,
  question,
  selectedIndex,
  marksDelta,
  examMode,
  examTrack,
  scoringRule = null,
  timeMs = 0,
  markedForReview = false,
  quality = null,
  confidence = 'normal',
  examDate = null,
  nowMs = Date.now(),
}) {
  const attempt_id = attemptId || makeUuid();
  if (attemptId) {
    const existingAttempt = await getOne('attempt_history', attempt_id);
    if (existingAttempt) return existingAttempt;
  }

  const isSkipped = selectedIndex === null || selectedIndex === undefined;
  const isCorrect = !isSkipped && selectedIndex === question.correct_index;
  const iso = new Date(nowMs).toISOString();

  const attempt = await putOne('attempt_history', {
    attempt_id,
    question_id: question.id,
    exam_mode: examMode,
    exam_track: examTrack,
    scoring_rule: scoringRule || null,
    grantha: question.grantha,
    sthana: question.sthana,
    adhyaya: question.adhyaya,
    selected_index: isSkipped ? null : selectedIndex,
    correct_index: question.correct_index,
    is_correct: isCorrect,
    is_skipped: isSkipped,
    marks_delta: Number(Number(marksDelta).toFixed(2)),
    marked_for_review: Boolean(markedForReview),
    time_ms: Math.max(0, Math.round(timeMs)),
    attempted_at: iso,
    updated_at: iso,
  });

  // Auto-populate Mistake Bank on wrong answers (negative-marking traps).
  // A single correct guess does NOT promote an active mistake to "mastered".
  const existingMistake = await getOne('mistake_bank', question.id);
  if (!isSkipped && !isCorrect) {
    await putOne('mistake_bank', {
      question_id: question.id,
      grantha: question.grantha,
      sthana: question.sthana,
      adhyaya: question.adhyaya,
      subject: question.subject,
      shloka_refs: question.shloka_refs || [],
      status: 'active',
      retry_count: (existingMistake?.retry_count || 0) + 1,
      wrong_count: (existingMistake?.wrong_count || 0) + 1,
      last_selected_index: selectedIndex,
      last_attempted_at: iso,
      updated_at: iso,
    });
  } else if (isCorrect && existingMistake) {
    const isGuess = confidence === 'guess';
    await putOne('mistake_bank', {
      ...existingMistake,
      retry_count: (existingMistake.retry_count || 0) + 1,
      status:
        existingMistake.status === 'active'
          ? isGuess
            ? 'active'
            : 'mastered'
          : existingMistake.status,
      last_attempted_at: iso,
      updated_at: iso,
    });
  }

  // Update SM-2 spaced repetition queue & append to immutable review_log
  let reviewEventId = null;
  if (!isSkipped) {
    const derivedQuality =
      quality !== null ? quality : deriveSm2Quality({ isCorrect, confidence });
    const answerKeySig = computeAnswerKeySig(question);
    const logEntry = await appendReviewLogEvent({
      questionId: question.id,
      answerKeySig,
      quality: derivedQuality,
      confidence,
      isCorrect,
      examTrack,
      examMode,
      marksDelta,
      scoringRule,
      nowMs,
    });
    reviewEventId = logEntry?.event_id || null;
    await scheduleSrReview(question.id, derivedQuality, nowMs, {
      answerKeySig,
      examDate,
      skipLog: true,
    });
  }

  return reviewEventId ? { ...attempt, review_event_id: reviewEventId } : attempt;
}

export async function setMistakeStatus(questionId, status) {
  const existing = await getOne('mistake_bank', questionId);
  if (!existing) return null;
  const iso = new Date().toISOString();
  return putOne('mistake_bank', {
    ...existing,
    status: status === 'mastered' ? 'mastered' : 'active',
    last_attempted_at: iso,
    updated_at: iso,
  });
}

export async function scheduleSrReview(questionId, quality, nowMs = Date.now(), options = {}) {
  if (!options.skipLog) {
    await appendReviewLogEvent({
      questionId,
      answerKeySig: options.answerKeySig || null,
      quality,
      confidence: options.confidence || (quality <= 2 ? 'wrong' : quality === 3 ? 'guess' : quality === 5 ? 'fast_sure' : 'normal'),
      isCorrect: quality >= 3,
      examMode: options.examMode || 'manual',
      nowMs,
    });
  }
  const prev = await getOne('sr_queue', questionId);
  const next = options.scheduler === 'sm2'
    ? computeNextSm2(prev, quality, nowMs, options)
    : computeNextFsrs(prev, quality, nowMs, options);
  return putOne('sr_queue', {
    question_id: questionId,
    ...next,
  });
}

/**
 * Replace an existing review_log event's SM-2 quality in place (same event_id,
 * newer updated_at) and deterministically rebuild that question's sr_queue row
 * so one answer counts exactly once in SM-2.
 */
export async function replaceReviewLogQuality(
  eventId,
  quality,
  { questionId, question = null, answerKeySig = null, examDate = null, nowMs = Date.now() } = {}
) {
  const existing = eventId ? await getOne('review_log', eventId) : null;
  const targetQid = questionId || existing?.question_id;
  const clampedQ = Math.max(0, Math.min(5, Math.round(quality)));
  const iso = new Date(nowMs).toISOString();

  // Keep mistake_bank consistent when rating drops to Wrong (2) or Correct guess (3)
  if (targetQid && clampedQ <= 3) {
    const existingMistake = await getOne('mistake_bank', targetQid);
    if (existingMistake && existingMistake.status !== 'active') {
      await putOne('mistake_bank', {
        ...existingMistake,
        status: 'active',
        updated_at: iso,
      });
    } else if (!existingMistake && clampedQ <= 2 && question) {
      await putOne('mistake_bank', {
        question_id: targetQid,
        grantha: question.grantha,
        sthana: question.sthana,
        adhyaya: question.adhyaya,
        subject: question.subject,
        shloka_refs: question.shloka_refs || [],
        status: 'active',
        retry_count: 1,
        wrong_count: 1,
        last_selected_index: null,
        last_attempted_at: iso,
        updated_at: iso,
      });
    }
  }

  if (!existing) {
    return scheduleSrReview(questionId, quality, nowMs, { answerKeySig, examDate });
  }
  const confidence =
    clampedQ <= 2 ? 'wrong' : clampedQ === 3 ? 'guess' : clampedQ === 5 ? 'fast_sure' : 'normal';
  await putOne('review_log', {
    ...existing,
    quality: clampedQ,
    confidence,
    is_correct: clampedQ >= 3,
    answer_key_sig: answerKeySig ?? existing.answer_key_sig,
    updated_at: iso,
  });

  const existingSr = await getOne('sr_queue', targetQid);
  const qEvents = (await getAll('review_log')).filter((ev) => ev.question_id === targetQid);
  const rebuilt = rebuildSrQueueFromReviewLog(qEvents, {
    examDate,
    initialStates: existingSr ? new Map([[targetQid, existingSr]]) : null,
  });
  const row = rebuilt.find((r) => r.question_id === targetQid);
  if (row) {
    return putOne('sr_queue', row);
  }
  return scheduleSrReview(targetQid, clampedQ, nowMs, { answerKeySig, examDate, skipLog: true });
}

export async function getDueSrItems(nowMs = Date.now()) {
  const all = await getAll('sr_queue');
  const nowIso = new Date(nowMs).toISOString();
  return all
    .filter((item) => item.due_at <= nowIso)
    .sort((a, b) => a.due_at.localeCompare(b.due_at));
}

/**
 * Tombstone-safe delete helper for the consolidated You -> Saved Study hub.
 * Writes soft-delete tombstones for LWW sync stores (bookmarks, notes, mnemonics)
 * and deletes directly from non-tombstoned recents.
 */
export async function deleteStudyRecord(storeName, key, nowMs = Date.now()) {
  const nowIso = new Date(nowMs).toISOString();
  if (storeName === 'recents') {
    await deleteOne('recents', key);
    return { deleted: true, tombstone: false };
  }
  if (!['bookmarks', 'notes', 'mnemonics'].includes(storeName)) {
    throw new Error(`Unsupported store for deleteStudyRecord: ${storeName}`);
  }
  const existing = await getOne(storeName, key);
  if (!existing) return { deleted: false, tombstone: false };
  const patch = { ...existing, deleted: true, updated_at: nowIso };
  if (storeName === 'notes') patch.body = '';
  if (storeName === 'mnemonics') {
    patch.body = '';
    patch.comparative_note = '';
  }
  await putOne(storeName, patch);
  return { deleted: true, tombstone: true };
}

export async function saveMnemonic({ targetType, targetId, body, comparativeNote = '' }) {
  const trimmed = body.trim();
  const id = `${targetType}::${targetId}`;
  const nowIso = new Date().toISOString();
  const existing = await getOne('mnemonics', id);
  if (!trimmed && !comparativeNote.trim()) {
    if (existing) {
      await putOne('mnemonics', {
        ...existing,
        body: '',
        comparative_note: '',
        deleted: true,
        updated_at: nowIso,
      });
    }
    return null;
  }
  return putOne('mnemonics', {
    id,
    target_type: targetType, // "shloka" | "question"
    target_id: targetId,
    body: trimmed,
    comparative_note: comparativeNote.trim(),
    updated_at: nowIso,
    deleted: false,
  });
}

/* ---- Settings ---- */
export const DEFAULT_SETTINGS = {
  theme: 'system',          // system | light | dark
  devaFont: 'sans',         // serif | sans
  shlokaSize: 1.15,         // rem
  lineHeight: 1.45,
  showTransliteration: false,
  showPadaBreaks: true,
  showPhase2Grantha: false,
  readerMode: 'scroll',     // scroll | single
  examTrack: 'AIAPGET',     // AIAPGET | UPSC | STATE_PSC
  examRulesOverrides: {},   // { UPSC?: {...}, STATE_PSC?: {...} }
  excludeAiAssisted: false,
  examDate: null,           // YYYY-MM-DD local target exam date for SM-2 cap
  qBookmarks: [],           // starred question ids (local only)
  lastBackupAt: null,       // ISO string when user last exported JSON backup
};

export async function loadSettings() {
  const rows = await getAll('settings');
  const map = { ...DEFAULT_SETTINGS };
  for (const row of rows) {
    if (row && row.key in DEFAULT_SETTINGS) {
      map[row.key] = row.value;
    }
  }
  return map;
}

export async function saveSetting(key, value) {
  return putOne('settings', { key, value, updated_at: new Date().toISOString() });
}

export function getBackupReminderStatus({ lastBackupAt, studyRecordCount = 0, nowMs = Date.now(), maxAgeDays = 7 }) {
  if (studyRecordCount <= 0) {
    return { needed: false, reason: 'empty', ageDays: null };
  }
  if (!lastBackupAt) {
    return { needed: true, reason: 'never', ageDays: null };
  }
  const ts = Date.parse(lastBackupAt);
  if (Number.isNaN(ts)) {
    return { needed: true, reason: 'never', ageDays: null };
  }
  const ageDays = Math.floor((nowMs - ts) / (24 * 60 * 60 * 1000));
  return {
    needed: ageDays >= maxAgeDays,
    reason: ageDays >= maxAgeDays ? 'stale' : 'recent',
    ageDays: Math.max(0, ageDays),
  };
}

export async function markBackupExported(nowIso = new Date().toISOString()) {
  return saveSetting('lastBackupAt', nowIso);
}

export const ACTIVE_MOCK_KEY = 'active_mock_session';

export async function saveActiveMockSession(sessionState) {
  return putOne('settings', {
    key: ACTIVE_MOCK_KEY,
    value: sessionState,
    updated_at: new Date().toISOString(),
  });
}

export async function loadActiveMockSession() {
  const row = await getOne('settings', ACTIVE_MOCK_KEY);
  return row?.value || null;
}

export async function clearActiveMockSession() {
  return deleteOne('settings', ACTIVE_MOCK_KEY);
}

/* ---- JSON Backup Export & Import (v3 with v1/v2 backward compatibility) ---- */
function recordTimestampMs(item) {
  if (!item || typeof item !== 'object') return 0;
  const raw =
    item.updated_at ||
    item.reviewed_at ||
    item.last_reviewed_at ||
    item.last_attempted_at ||
    item.attempted_at ||
    item.created_at ||
    item.viewed_at ||
    '';
  const parsed = Date.parse(raw);
  return Number.isNaN(parsed) ? 0 : parsed;
}

function pickNewerRecord(existing, incoming, { tombstoneWinsTie = true } = {}) {
  if (!existing) return incoming;
  const existingTs = recordTimestampMs(existing);
  const incomingTs = recordTimestampMs(incoming);
  if (incomingTs > existingTs) return incoming;
  if (incomingTs < existingTs) return existing;
  if (tombstoneWinsTie) {
    if (Boolean(incoming.deleted) && !existing.deleted) return incoming;
    if (Boolean(existing.deleted) && !incoming.deleted) return existing;
  }
  return incoming;
}

const LWW_TOMBSTONE_STORES = new Set(['bookmarks', 'notes', 'mnemonics', 'review_log']);

export const APP_VERSION = '3.50.37';

/**
 * Compare two dotted numeric semver strings (e.g. "2.3.9" vs "2.4.0").
 * Returns -1 if a < b, 0 if equal, 1 if a > b, or null if unparseable.
 */
function compareSemver(a, b) {
  const pa = String(a || '').trim().replace(/^v/i, '').split('.').map((n) => Number.parseInt(n, 10));
  const pb = String(b || '').trim().replace(/^v/i, '').split('.').map((n) => Number.parseInt(n, 10));
  if (pa.length < 2 || pb.length < 2 || pa.some(Number.isNaN) || pb.some(Number.isNaN)) return null;
  for (let i = 0; i < 3; i++) {
    const va = pa[i] || 0;
    const vb = pb[i] || 0;
    if (va < vb) return -1;
    if (va > vb) return 1;
  }
  return 0;
}

/**
 * True ONLY for legacy backups produced before v2.4.0 (when CS.SU.2.15 held
 * mātrākālāśrayā yuktiḥ instead of the real pañcakarmāṇi verse).
 */
export function isLegacyPre240Backup(payload) {
  if (!payload || typeof payload !== 'object') return false;
  if (!payload.app_version) return true;
  const cmp = compareSemver(payload.app_version, '2.4.0');
  return cmp !== null && cmp < 0;
}

export const VERSE_ID_MIGRATIONS = Object.freeze({
  'CS.SU.2.15': 'CS.SU.2.16',
});

export function migrateVerseId(id) {
  return (id && VERSE_ID_MIGRATIONS[id]) || id;
}

export function migrateStoreRecord(storeName, item) {
  if (!item || typeof item !== 'object') return item;
  if (storeName === 'bookmarks' || storeName === 'notes' || storeName === 'recents') {
    const nextId = migrateVerseId(item.id);
    if (nextId !== item.id) {
      return { ...item, id: nextId, verse_number: nextId.split('.').pop() };
    }
    return item;
  }
  if (storeName === 'progress' && Array.isArray(item.read_ids)) {
    const mapped = [...new Set(item.read_ids.map(migrateVerseId))];
    const changed = mapped.length !== item.read_ids.length || mapped.some((v, i) => v !== item.read_ids[i]);
    return changed ? { ...item, read_ids: mapped } : item;
  }
  if (storeName === 'translations_cache') {
    const nextShlokaId = migrateVerseId(item.shloka_id);
    if (nextShlokaId !== item.shloka_id) {
      const lang = item.lang || 'en';
      return { ...item, shloka_id: nextShlokaId, cacheKey: `${nextShlokaId}::${lang}` };
    }
    return item;
  }
  if (storeName === 'mistake_bank' && Array.isArray(item.shloka_refs)) {
    const mapped = [...new Set(item.shloka_refs.map(migrateVerseId))];
    const changed = mapped.length !== item.shloka_refs.length || mapped.some((v, i) => v !== item.shloka_refs[i]);
    return changed ? { ...item, shloka_refs: mapped } : item;
  }
  if (storeName === 'mnemonics' && item.target_type === 'shloka') {
    const nextTargetId = migrateVerseId(item.target_id);
    if (nextTargetId !== item.target_id) {
      return { ...item, target_id: nextTargetId, id: `shloka::${nextTargetId}` };
    }
    return item;
  }
  return item;
}

const VERSE_MIGRATION_STORES = ['bookmarks', 'notes', 'recents', 'progress', 'translations_cache', 'mistake_bank', 'mnemonics'];

/**
 * Guarded migration: ONLY rewrites CS.SU.2.15 -> CS.SU.2.16 when explicitly
 * told the source DB/backup is pre-2.4.0. On v2.4.0+/v2.5.0+/v2.7.0+ (where
 * CS.SU.2.15 is a real verse), this is a safe no-op.
 */
export async function migrateVerseIdsInDb(targetDb = null, { sourceAppVersion = null } = {}) {
  const isLegacy =
    sourceAppVersion === 'legacy' ||
    (typeof sourceAppVersion === 'string' && compareSemver(sourceAppVersion, '2.4.0') === -1);
  if (!isLegacy) return { migrated: 0, skipped: true };

  const db = targetDb || (await openDB());
  const activeStores = VERSE_MIGRATION_STORES.filter((s) => db.objectStoreNames.contains(s));
  if (activeStores.length === 0) return { migrated: 0, skipped: false };

  const rTx = db.transaction(activeStores, 'readonly');
  const snapshots = await Promise.all(
    activeStores.map(async (storeName) => ({
      storeName,
      rows: await reqPromise(rTx.objectStore(storeName).getAll()),
    }))
  );

  const ops = [];
  for (const { storeName, rows } of snapshots) {
    const kp = STORE_KEY_PATHS[storeName];
    const byKey = new Map(rows.map((r) => [r[kp], r]));
    for (const row of rows) {
      const oldKey = row[kp];
      const next = migrateStoreRecord(storeName, row);
      if (next === row) continue;
      const newKey = next[kp];
      const winner = pickNewerRecord(byKey.get(newKey), next, {
        tombstoneWinsTie: LWW_TOMBSTONE_STORES.has(storeName),
      });
      byKey.set(newKey, winner);
      ops.push({ storeName, oldKey, newKey, winner });
    }
  }
  if (ops.length === 0) return { migrated: 0, skipped: false };

  const wTx = db.transaction(activeStores, 'readwrite');
  for (const { storeName, oldKey, newKey, winner } of ops) {
    const store = wTx.objectStore(storeName);
    store.put(winner);
    if (newKey !== oldKey) store.delete(oldKey);
  }
  await txDone(wTx);
  return { migrated: ops.length, skipped: false };
}

export async function exportBackup() {
  const data = {};
  for (const name of STORES) {
    data[name] = await getAll(name);
  }
  return {
    app: 'ayurveda-pwa',
    app_version: APP_VERSION,
    backup_version: 3,
    exported_at: new Date().toISOString(),
    data,
  };
}

export function validateBackupPayload(payload) {
  const errors = [];
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { ok: false, errors: ['Backup file must be a JSON object.'] };
  }
  if (payload.app !== 'ayurveda-pwa') {
    errors.push('Invalid backup "app" marker (expected "ayurveda-pwa").');
  }
  if (![1, 2, 3].includes(payload.backup_version)) {
    errors.push(`Unsupported backup_version "${payload.backup_version}" (expected 1, 2, or 3).`);
  }
  if (!payload.data || typeof payload.data !== 'object') {
    errors.push('Missing "data" object.');
  } else {
    for (const store of V1_STORES) {
      if (!Array.isArray(payload.data[store])) {
        errors.push(`data.${store} must be an array.`);
      }
    }
    for (const store of [...V2_EXAM_STORES, ...V3_LOG_STORES]) {
      if (store in payload.data && !Array.isArray(payload.data[store])) {
        errors.push(`data.${store} must be an array when present.`);
      }
    }
  }
  return { ok: errors.length === 0, errors };
}

export async function importBackup(payload, { mode = 'merge', examDate = null } = {}) {
  const check = validateBackupPayload(payload);
  if (!check.ok) {
    throw new Error(check.errors.join(' '));
  }

  // Only migrate CS.SU.2.15 -> CS.SU.2.16 for pre-2.4.0 legacy backups.
  const applyLegacyVerseMigration = isLegacyPre240Backup(payload);

  // Snapshot existing state before write transaction for deterministic LWW merge + SM-2 rebuild
  const existingMaps = {};
  if (mode === 'merge') {
    await Promise.all(
      STORES.map(async (storeName) => {
        const kp = STORE_KEY_PATHS[storeName];
        const rows = await getAll(storeName);
        existingMaps[storeName] = new Map(rows.map((r) => [r[kp], r]));
      })
    );
  } else {
    for (const storeName of STORES) existingMaps[storeName] = new Map();
  }

  const nextMaps = {};
  let importedRecords = 0;

  for (const storeName of STORES) {
    const kp = STORE_KEY_PATHS[storeName];
    const targetMap = new Map(existingMaps[storeName]);
    const incomingItems = Array.isArray(payload.data[storeName]) ? payload.data[storeName] : [];

    for (const rawItem of incomingItems) {
      if (!rawItem || typeof rawItem !== 'object') continue;
      const item = applyLegacyVerseMigration ? migrateStoreRecord(storeName, rawItem) : rawItem;
      if (item[kp] === undefined || item[kp] === null) continue;
      const key = item[kp];
      const winner = pickNewerRecord(targetMap.get(key), item, {
        tombstoneWinsTie: LWW_TOMBSTONE_STORES.has(storeName),
      });
      targetMap.set(key, winner);
      importedRecords += 1;
    }
    nextMaps[storeName] = targetMap;
  }

  // Determine effective examDate from options or merged settings
  const mergedExamDate =
    examDate !== null && examDate !== undefined
      ? examDate
      : nextMaps.settings.get('examDate')?.value || null;

  // Rebuild SM-2 sr_queue deterministically from append-only review_log
  // (preserves legacy v1/v2 sr_queue rows and seeds pre-log state when later events exist)
  const mergedLog = [...nextMaps.review_log.values()];
  const rebuiltRows = rebuildSrQueueFromReviewLog(mergedLog, {
    examDate: mergedExamDate,
    initialStates: nextMaps.sr_queue,
  });
  for (const row of rebuiltRows) {
    nextMaps.sr_queue.set(row.question_id, row);
  }

  const db = await openDB();
  const tx = db.transaction(STORES, 'readwrite');
  for (const storeName of STORES) {
    const store = tx.objectStore(storeName);
    store.clear();
    for (const val of nextMaps[storeName].values()) {
      store.put(val);
    }
  }
  await txDone(tx);

  return {
    importedRecords,
    mode,
    rebuiltSrCount: rebuiltRows.length,
    reviewLogCount: mergedLog.length,
  };
}

export async function wipeAllLocalData() {
  const db = await openDB();
  const tx = db.transaction(STORES, 'readwrite');
  for (const name of STORES) {
    tx.objectStore(name).clear();
  }
  await txDone(tx);
}

export async function getStorageStats() {
  const [
    bookmarks,
    notes,
    recents,
    progress,
    translations,
    settings,
    attempts,
    mistakes,
    srQueue,
    mnemonics,
    reviewLog,
  ] = await Promise.all([
    getAll('bookmarks'),
    getAll('notes'),
    getAll('recents'),
    getAll('progress'),
    getAll('translations_cache'),
    getAll('settings'),
    getAll('attempt_history'),
    getAll('mistake_bank'),
    getAll('sr_queue'),
    getAll('mnemonics'),
    getAll('review_log'),
  ]);
  const nowIso = new Date().toISOString();
  return {
    bookmarks: bookmarks.filter(isActiveRecord).length,
    notes: notes.filter(isActiveRecord).length,
    recents: recents.length,
    progress: progress.length,
    translations: translations.length,
    settings: settings.length,
    attempts: attempts.length,
    mistakesActive: mistakes.filter((m) => m.status === 'active').length,
    mistakesTotal: mistakes.length,
    srDue: srQueue.filter((s) => s.due_at <= nowIso).length,
    srTotal: srQueue.length,
    mnemonics: mnemonics.filter(isActiveRecord).length,
    reviewLog: reviewLog.filter(isActiveRecord).length,
  };
}
