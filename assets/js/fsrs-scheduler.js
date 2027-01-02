/**
 * FSRS-6 Spaced Repetition Scheduler & Backward-Compatible SM-2 Migrator
 * Powered by vendored pure-JS MIT ts-fsrs (v5.2.3 / FSRS-6.0, zero WASM, zero network).
 */
import {
  fsrs,
  generatorParameters,
  createEmptyCard,
  Rating,
  State,
  FSRSVersion,
} from './vendor/ts-fsrs.js';

export const FSRS_SCHEDULER_ID = 'fsrs-6';
export { Rating, State, FSRSVersion };

const DEFAULT_FSRS = fsrs(
  generatorParameters({
    enable_fuzz: false,
    enable_short_term: true,
    maximum_interval: 36500,
  })
);

const DAY_MS = 24 * 60 * 60 * 1000;

/** Maps legacy SM-2 quality (0..5) to FSRS-6 Rating (1..4). */
export function qualityToFsrsRating(quality) {
  const q = Math.max(0, Math.min(5, Math.round(Number(quality ?? 4))));
  if (q <= 2) return Rating.Again;
  if (q === 3) return Rating.Hard;
  if (q === 4) return Rating.Good;
  return Rating.Easy;
}

/** Classifies an sr_queue item ID into 'shloka', 'dravya', or 'pyq'. */
export function classifySrTarget(questionId) {
  const id = String(questionId || '');
  if (id.startsWith('shloka::')) return 'shloka';
  if (id.startsWith('dravya::')) return 'dravya';
  return 'pyq';
}

function toValidDate(value, fallbackMs) {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value;
  const ms = value ? Date.parse(value) : NaN;
  return Number.isFinite(ms) ? new Date(ms) : new Date(fallbackMs);
}

/** Serializes a ts-fsrs Card into a plain JSON-safe object for IndexedDB/backups. */
export function serializeFsrsCard(card) {
  return {
    due: card.due instanceof Date ? card.due.toISOString() : String(card.due),
    stability: Number(Number(card.stability || 0).toFixed(4)),
    difficulty: Number(Number(card.difficulty || 0).toFixed(4)),
    elapsed_days: Number(card.elapsed_days || 0),
    scheduled_days: Number(card.scheduled_days || 0),
    learning_steps: Number(card.learning_steps || 0),
    reps: Number(card.reps || 0),
    lapses: Number(card.lapses || 0),
    state: Number(card.state ?? State.New),
    last_review: card.last_review ? (card.last_review instanceof Date ? card.last_review.toISOString() : String(card.last_review)) : null,
  };
}

/** Deserializes a stored FSRS card back to Date objects for ts-fsrs. */
function deserializeFsrsCard(raw, nowMs) {
  if (!raw || typeof raw !== 'object') return createEmptyCard(new Date(nowMs));
  return {
    due: toValidDate(raw.due, nowMs),
    stability: Number(raw.stability || 0),
    difficulty: Number(raw.difficulty || 0),
    elapsed_days: Number(raw.elapsed_days || 0),
    scheduled_days: Number(raw.scheduled_days || 0),
    learning_steps: Number(raw.learning_steps || 0),
    reps: Number(raw.reps || 0),
    lapses: Number(raw.lapses || 0),
    state: Number(raw.state ?? State.New),
    last_review: raw.last_review ? toValidDate(raw.last_review, nowMs) : undefined,
  };
}

/**
 * Migrates a legacy SM-2 sr_queue entry into an FSRS-6 card without losing
 * accumulated interval, repetitions, lapses, or review timestamp.
 */
export function migrateSm2ToFsrsCard(prevEntry, nowMs = Date.now()) {
  if (!prevEntry) return createEmptyCard(new Date(nowMs));
  if (prevEntry.fsrs_card && typeof prevEntry.fsrs_card === 'object') {
    return deserializeFsrsCard(prevEntry.fsrs_card, nowMs);
  }
  const intervalDays = Math.max(0, Number(prevEntry.interval_days || 0));
  const reps = Math.max(0, Number(prevEntry.repetitions || 0));
  const lapses = Math.max(0, Number(prevEntry.lapses || 0));
  const ease = Number(prevEntry.ease_factor || 2.5);
  // Map SM-2 ease (1.3..2.8) inversely to FSRS difficulty (1..10)
  const difficulty = Math.max(1, Math.min(10, Number((10 - (ease - 1.3) * (9 / 1.5)).toFixed(4))));
  const stability = intervalDays > 0 ? intervalDays : 0;
  const lastReview = prevEntry.last_reviewed_at ? toValidDate(prevEntry.last_reviewed_at, nowMs) : undefined;
  const due = prevEntry.due_at ? toValidDate(prevEntry.due_at, nowMs) : new Date(nowMs);
  const state = reps === 0 && intervalDays === 0 ? State.New : lapses > 0 && intervalDays <= 1 ? State.Relearning : State.Review;

  return {
    due,
    stability,
    difficulty,
    elapsed_days: 0,
    scheduled_days: intervalDays,
    learning_steps: 0,
    reps,
    lapses,
    state,
    last_review: lastReview,
  };
}

/**
 * Schedules the next review with FSRS-6 while emitting all legacy SM-2 field
 * names (`due_at`, `interval_days`, `ease_factor`, `repetitions`, `lapses`) so
 * existing UI, backup v3, and due-queue queries stay 100% backward-compatible.
 */
export function computeNextFsrs(prevEntry, quality, nowMs = Date.now(), options = {}) {
  const now = new Date(nowMs);
  const card = migrateSm2ToFsrsCard(prevEntry, nowMs);
  const rating = qualityToFsrsRating(quality);
  const outcome = DEFAULT_FSRS.repeat(card, now)[rating];
  let nextCard = { ...outcome.card };

  // Respect optional exam-date cap identically to SM-2
  let cappedDueMs = nextCard.due.getTime();
  if (options.examDate) {
    const examMs = Date.parse(options.examDate);
    if (Number.isFinite(examMs) && examMs > nowMs && cappedDueMs > examMs) {
      cappedDueMs = Math.max(nowMs + 10 * 60 * 1000, examMs - DAY_MS);
      nextCard.due = new Date(cappedDueMs);
      nextCard.scheduled_days = Math.max(1, Math.round((cappedDueMs - nowMs) / DAY_MS));
    }
  }

  const intervalDays = Math.max(
    nextCard.scheduled_days || 0,
    cappedDueMs > nowMs ? Math.max(1, Math.ceil((cappedDueMs - nowMs) / DAY_MS)) : 0
  );
  // Keep legacy ease_factor synced approximately for older UI/export views
  const compatEase = Number(Math.max(1.3, Math.min(2.8, 2.8 - ((nextCard.difficulty - 1) / 9) * 1.5)).toFixed(2));
  const isoNow = now.toISOString();

  return {
    scheduler: FSRS_SCHEDULER_ID,
    ease_factor: compatEase,
    interval_days: intervalDays,
    repetitions: nextCard.reps,
    reps: nextCard.reps,
    lapses: nextCard.lapses,
    last_quality: Math.max(0, Math.min(5, Math.round(Number(quality ?? 4)))),
    last_reviewed_at: isoNow,
    due_at: nextCard.due.toISOString(),
    updated_at: isoNow,
    fsrs_card: serializeFsrsCard(nextCard),
    migrated_from_sm2: Boolean(prevEntry && !prevEntry.fsrs_card),
  };
}
