/**
 * Pure Exam Prep Logic: Scoring (+4 / -1), Skip-vs-Guess Analytics,
 * SM-2 Spaced Repetition Scheduler, and Daily Sprint Streak Calculator.
 * Zero DOM dependencies so Node tests can exercise everything directly.
 */

export function roundMarks(value) {
  return Number(Number(value || 0).toFixed(2));
}

export function formatMarks(value) {
  const r = roundMarks(value);
  if (Number.isInteger(r)) return r > 0 ? `+${r}` : String(r);
  return r > 0 ? `+${r.toFixed(2)}` : r.toFixed(2).replace('-', '−');
}

export const EXAM_PRESETS = {
  AIAPGET: {
    id: 'AIAPGET',
    label: 'AIAPGET',
    defaultCount: 120,
    durationMin: 120,
    correctMarks: 4,
    wrongMarks: -1,
    negativeFraction: 0.25,
    skipMarks: 0,
    source: 'NTA AIAPGET Information Bulletin pattern (120 Qs, 120 min, +4/−1/0)',
    year: 2024,
    confirmed: true,
    editable: false,
    description: '120 Qs · 120 min · +4 / −1 / 0 marking',
  },
  UPSC: {
    id: 'UPSC',
    label: 'UPSC MO',
    defaultCount: 120,
    durationMin: 120,
    correctMarks: 1,
    wrongMarks: -1 / 3,
    negativeFraction: 1 / 3,
    skipMarks: 0,
    source: 'Unconfirmed — check latest UPSC MO official notice (older notices deduct 1/3 of question marks)',
    year: null,
    confirmed: false,
    editable: true,
    description: 'Unconfirmed notice · default +1 / −1/3 (editable)',
  },
  STATE_PSC: {
    id: 'STATE_PSC',
    label: 'State PSC',
    defaultCount: 100,
    durationMin: 120,
    correctMarks: 4,
    wrongMarks: -1,
    negativeFraction: 0.25,
    skipMarks: 0,
    source: 'State-specific — edit to match your PSC official notice',
    year: null,
    confirmed: false,
    editable: true,
    description: 'UPPSC / MPSC / RPSC / GPSC · editable marking',
  },
  UGC_NET: {
    id: 'UGC_NET',
    label: 'UGC NET',
    defaultCount: 100,
    durationMin: 180,
    correctMarks: 2,
    wrongMarks: 0,
    negativeFraction: 0,
    skipMarks: 0,
    source: 'UGC NET Paper 2: +2 per question, no negative marking',
    year: 2025,
    confirmed: true,
    editable: true,
    description: 'Ayurveda Biology (105) · +2 / 0',
  },
  BHU_RET: {
    id: 'BHU_RET',
    label: 'BHU RET',
    defaultCount: 100,
    durationMin: 120,
    correctMarks: 1,
    wrongMarks: 0,
    negativeFraction: 0,
    skipMarks: 0,
    source: 'BHU RET PhD entrance — verify marking in latest notice',
    year: null,
    confirmed: false,
    editable: true,
    description: 'PhD entrance · editable marking',
  },
};

export function resolveExamPreset(presetId, overridesMap = {}) {
  const base = EXAM_PRESETS[presetId] || EXAM_PRESETS.AIAPGET;
  const ov = overridesMap && overridesMap[base.id];
  if (!ov || typeof ov !== 'object') return { ...base };

  const correctMarks = Number.isFinite(Number(ov.correctMarks)) && Number(ov.correctMarks) > 0
    ? Number(ov.correctMarks)
    : base.correctMarks;
  const wrongMarks = Number.isFinite(Number(ov.wrongMarks)) && Number(ov.wrongMarks) <= 0
    ? Number(ov.wrongMarks)
    : base.wrongMarks;
  const skipMarks = Number.isFinite(Number(ov.skipMarks)) ? Number(ov.skipMarks) : base.skipMarks;
  const defaultCount = Number.isInteger(Number(ov.defaultCount)) && Number(ov.defaultCount) > 0
    ? Number(ov.defaultCount)
    : base.defaultCount;
  const durationMin = Number.isInteger(Number(ov.durationMin)) && Number(ov.durationMin) > 0
    ? Number(ov.durationMin)
    : base.durationMin;
  const negativeFraction = correctMarks > 0 ? Math.abs(wrongMarks) / correctMarks : 0;
  const source = typeof ov.source === 'string' && ov.source.trim() ? ov.source.trim() : base.source;
  const year = ov.year !== undefined && ov.year !== null && ov.year !== '' ? Number(ov.year) : base.year;
  const confirmed = typeof ov.confirmed === 'boolean' ? ov.confirmed : base.confirmed;

  return {
    ...base,
    correctMarks,
    wrongMarks,
    skipMarks,
    defaultCount,
    durationMin,
    negativeFraction: Number(negativeFraction.toFixed(4)),
    source,
    year: Number.isFinite(year) ? year : null,
    confirmed,
    description: `${defaultCount} Qs · ${durationMin} min · ${formatMarks(correctMarks)} / ${formatMarks(wrongMarks)} / ${skipMarks}`,
  };
}

export function snapshotScoringRule(preset) {
  const p = preset || EXAM_PRESETS.AIAPGET;
  return {
    id: p.id,
    label: p.label,
    defaultCount: p.defaultCount,
    durationMin: p.durationMin,
    correctMarks: p.correctMarks,
    wrongMarks: Number(Number(p.wrongMarks).toFixed(4)),
    skipMarks: p.skipMarks,
    negativeFraction: Number(Number(p.negativeFraction ?? (p.correctMarks > 0 ? Math.abs(p.wrongMarks) / p.correctMarks : 0)).toFixed(4)),
    source: p.source || '',
    year: p.year ?? null,
    confirmed: Boolean(p.confirmed),
  };
}

export function normalizeQuestionGovernance(q) {
  const legacyStatus = q?.verification_status || 'draft';
  const origin = q?.origin || (legacyStatus === 'ai_assisted' ? 'ai_assisted' : 'human');
  const status = q?.status || (legacyStatus === 'ai_assisted' ? 'draft' : legacyStatus);
  return {
    revision: Number.isInteger(q?.revision) && q.revision >= 1 ? q.revision : 1,
    origin,
    status,
    reviewer: q?.reviewer ?? null,
    reviewed_at: q?.reviewed_at ?? null,
    source_ref: q?.source_ref ?? null,
    language: q?.language === 'hi' ? 'hi' : 'en',
    pyq_kind: q?.pyq_kind === 'official' || q?.pyq_kind === 'recalled' ? q.pyq_kind : null,
  };
}

export const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Score an individual answer delta given preset marking rules.
 */
export function scoreAnswer(selectedIndex, correctIndex, preset = EXAM_PRESETS.AIAPGET) {
  if (selectedIndex === null || selectedIndex === undefined) {
    return { status: 'skipped', delta: roundMarks(preset.skipMarks) };
  }
  if (selectedIndex === correctIndex) {
    return { status: 'correct', delta: roundMarks(preset.correctMarks) };
  }
  return { status: 'wrong', delta: roundMarks(preset.wrongMarks) };
}

/**
 * Compute full Mock Test / Drill summary with skip-vs-guess breakdown.
 * `responses`: array of { question, selectedIndex, markedForReview, timeMs }
 */
export function computeSessionSummary(responses, preset = EXAM_PRESETS.AIAPGET) {
  let correct = 0;
  let wrong = 0;
  let skipped = 0;
  let markedCount = 0;
  let markedCorrect = 0;
  let markedWrong = 0;
  let rawScore = 0;
  let totalTimeMs = 0;

  for (const r of responses) {
    const { status } = scoreAnswer(r.selectedIndex, r.question.correct_index, preset);
    if (status === 'correct') {
      rawScore += preset.correctMarks;
      correct += 1;
    } else if (status === 'wrong') {
      rawScore += preset.wrongMarks;
      wrong += 1;
    } else {
      rawScore += preset.skipMarks;
      skipped += 1;
    }
    totalTimeMs += r.timeMs || 0;

    if (r.markedForReview) {
      markedCount += 1;
      if (status === 'correct') markedCorrect += 1;
      else if (status === 'wrong') markedWrong += 1;
    }
  }

  const attempted = correct + wrong;
  const maxScore = roundMarks(responses.length * preset.correctMarks);
  const accuracyPct = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
  const negativeLoss = roundMarks(wrong * Math.abs(preset.wrongMarks));
  const netGainVsSkip = roundMarks(markedCorrect * preset.correctMarks + markedWrong * preset.wrongMarks);

  return {
    total: responses.length,
    attempted,
    correct,
    wrong,
    skipped,
    rawScore: roundMarks(rawScore),
    maxScore,
    accuracyPct,
    negativeLoss,
    markedCount,
    markedCorrect,
    markedWrong,
    netGainVsSkip,
    totalTimeMs,
    avgTimeSec: responses.length > 0 ? Math.round(totalTimeMs / responses.length / 1000) : 0,
    scoringRule: snapshotScoringRule(preset),
  };
}

/**
 * Format an epoch ms timestamp as a LOCAL calendar day key (YYYY-MM-DD).
 */
export function toLocalDayKey(ms = Date.now()) {
  const d = new Date(ms);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Parse a YYYY-MM-DD local exam date string into local end-of-day epoch ms.
 */
function parseLocalExamDateEndMs(examDateStr) {
  if (!examDateStr || !/^\d{4}-\d{2}-\d{2}$/.test(String(examDateStr))) return null;
  const [y, m, d] = String(examDateStr).split('-').map(Number);
  const end = new Date(y, m - 1, d, 23, 59, 59, 999);
  return Number.isNaN(end.getTime()) ? null : end.getTime();
}

/**
 * Exact confidence -> SM-2 quality mapping:
 *   wrong                  => 2
 *   correct guess          => 3
 *   correct                => 4
 *   correct, fast and sure => 5
 */
export function deriveSm2Quality({ isCorrect, confidence = 'normal' }) {
  if (!isCorrect) return 2;
  if (confidence === 'guess') return 3;
  if (confidence === 'fast_sure') return 5;
  return 4;
}

/**
 * Lightweight answer-key signature used to reset SM-2 cards if an answer key changes.
 */
export function computeAnswerKeySig(question) {
  const idx = Number.isInteger(question?.original_correct_index)
    ? question.original_correct_index
    : (question?.correct_index ?? 0);
  const rev = Number.isInteger(question?.revision) && question.revision >= 1 ? question.revision : 1;
  return `k:${idx}:r${rev}`;
}

/**
 * SM-2 Spaced Repetition Scheduler with:
 *   - Local calendar day (`last_rep_day`)
 *   - Same-day retries never increment `reps`
 *   - Changed `answerKeySig` resets card state
 *   - Optional `examDate` (YYYY-MM-DD) caps `due_at`
 */
export function computeNextSm2(prevEntry, quality, nowMs = Date.now(), options = {}) {
  const q = Math.max(0, Math.min(5, Math.round(quality)));
  const todayKey = toLocalDayKey(nowMs);
  const incomingSig = options.answerKeySig ?? prevEntry?.answer_key_sig ?? null;

  const keyChanged =
    Boolean(prevEntry?.answer_key_sig) &&
    Boolean(incomingSig) &&
    prevEntry.answer_key_sig !== incomingSig;

  const base = keyChanged ? null : prevEntry;
  let reps = base?.reps ?? 0;
  let intervalDays = base?.interval_days ?? 0;
  let ease = base?.ease_factor ?? 2.5;
  let lapses = base?.lapses ?? 0;
  const sameDayRetry = Boolean(base?.last_rep_day) && base.last_rep_day === todayKey;

  if (q < 3) {
    reps = 0;
    intervalDays = 1;
    lapses += 1;
    ease = Math.max(1.3, Number((ease - 0.2).toFixed(2)));
  } else if (sameDayRetry) {
    // Same-day retry does not inflate repetitions; keep existing interval >= 1 and gently update ease
    intervalDays = Math.max(1, intervalDays || 1);
    const delta = 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02);
    ease = Math.max(1.3, Number((ease + delta).toFixed(2)));
  } else {
    if (reps === 0) intervalDays = 1;
    else if (reps === 1) intervalDays = 6;
    else intervalDays = Math.max(1, Math.round(intervalDays * ease));
    reps += 1;
    const delta = 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02);
    ease = Math.max(1.3, Number((ease + delta).toFixed(2)));
  }

  let dueMs = nowMs + intervalDays * DAY_MS;
  let cappedToExamDate = false;
  const examEndMs = parseLocalExamDateEndMs(options.examDate);
  if (examEndMs !== null && examEndMs >= nowMs && dueMs > examEndMs) {
    dueMs = examEndMs;
    intervalDays = Math.max(0, Math.floor((examEndMs - nowMs) / DAY_MS));
    cappedToExamDate = true;
  }

  return {
    reps,
    interval_days: intervalDays,
    ease_factor: ease,
    lapses,
    last_quality: q,
    last_rep_day: todayKey,
    answer_key_sig: incomingSig,
    key_reset: keyChanged,
    capped_to_exam_date: cappedToExamDate,
    last_reviewed_at: new Date(nowMs).toISOString(),
    due_at: new Date(dueMs).toISOString(),
  };
}

/**
 * Deterministically rebuild SM-2 sr_queue state from an append-only review_log.
 * - Deduplicates by `event_id` (newest `updated_at` wins; tombstone wins ties)
 * - Drops soft-deleted (`deleted: true`) events
 * - Replays events chronologically per `question_id` using each event's `answer_key_sig`
 * - When `initialStates` (Map/array of existing `sr_queue` rows) is provided, preserves
 *   genuine pre-log SM-2 state (either stored `pre_log_state` or a row whose
 *   `last_reviewed_at` is strictly older than the earliest active `review_log` event)
 *   so migrated v1/v2 cards do not reset on backup import or post-answer re-rating.
 */
export function rebuildSrQueueFromReviewLog(events, { examDate = null, initialStates = null } = {}) {
  if (!Array.isArray(events) || events.length === 0) return [];

  const seedMap = new Map();
  if (initialStates instanceof Map) {
    for (const [k, v] of initialStates.entries()) {
      if (k && v && typeof v === 'object') seedMap.set(k, v);
    }
  } else if (Array.isArray(initialStates)) {
    for (const v of initialStates) {
      if (v?.question_id) seedMap.set(v.question_id, v);
    }
  }

  const byId = new Map();
  for (const ev of events) {
    if (!ev || !ev.event_id) continue;
    const prev = byId.get(ev.event_id);
    if (!prev) {
      byId.set(ev.event_id, ev);
      continue;
    }
    const prevTs = Date.parse(prev.updated_at || prev.reviewed_at || '') || 0;
    const curTs = Date.parse(ev.updated_at || ev.reviewed_at || '') || 0;
    if (curTs > prevTs || (curTs === prevTs && Boolean(ev.deleted) && !prev.deleted)) {
      byId.set(ev.event_id, ev);
    }
  }

  const byQuestion = new Map();
  for (const ev of byId.values()) {
    if (ev.deleted === true || !ev.question_id) continue;
    if (!byQuestion.has(ev.question_id)) byQuestion.set(ev.question_id, []);
    byQuestion.get(ev.question_id).push(ev);
  }

  const pickPreLogSeed = (baseRow, earliestEventMs) => {
    if (!baseRow || typeof baseRow !== 'object') return null;
    const stored = baseRow.pre_log_state;
    if (stored && typeof stored === 'object' && Number.isFinite(stored.reps) && Number.isFinite(stored.interval_days)) {
      const storedMs = Date.parse(stored.last_reviewed_at || stored.updated_at || '') || 0;
      if (storedMs > 0 && storedMs < earliestEventMs) {
        return {
          reps: stored.reps,
          interval_days: stored.interval_days,
          ease_factor: Number.isFinite(stored.ease_factor) ? stored.ease_factor : 2.5,
          due_at: stored.due_at || null,
          last_reviewed_at: stored.last_reviewed_at || stored.updated_at || null,
          answer_key_sig: stored.answer_key_sig || null,
        };
      }
    }
    if (Number.isFinite(baseRow.reps) && Number.isFinite(baseRow.interval_days)) {
      const baseMs = Date.parse(baseRow.last_reviewed_at || baseRow.updated_at || '') || 0;
      if (baseMs > 0 && baseMs < earliestEventMs) {
        return {
          reps: baseRow.reps,
          interval_days: baseRow.interval_days,
          ease_factor: Number.isFinite(baseRow.ease_factor) ? baseRow.ease_factor : 2.5,
          due_at: baseRow.due_at || null,
          last_reviewed_at: baseRow.last_reviewed_at || baseRow.updated_at || null,
          answer_key_sig: baseRow.answer_key_sig || null,
        };
      }
    }
    return null;
  };

  const rebuilt = [];
  for (const [questionId, list] of byQuestion.entries()) {
    list.sort((a, b) => {
      const ta = Date.parse(a.reviewed_at || a.updated_at || '') || 0;
      const tb = Date.parse(b.reviewed_at || b.updated_at || '') || 0;
      if (ta !== tb) return ta - tb;
      return String(a.event_id).localeCompare(String(b.event_id));
    });
    const earliestEventMs = Date.parse(list[0].reviewed_at || list[0].updated_at || '') || 0;
    const preLogSeed = pickPreLogSeed(seedMap.get(questionId), earliestEventMs);
    let state = preLogSeed ? { ...preLogSeed } : null;
    for (const ev of list) {
      const reviewedMs = Date.parse(ev.reviewed_at || ev.updated_at || '') || Date.now();
      const q = Number.isFinite(ev.quality) ? ev.quality : ev.is_correct ? 4 : 2;
      state = computeNextSm2(state, q, reviewedMs, {
        answerKeySig: ev.answer_key_sig || null,
        examDate,
      });
    }
    if (state) {
      const row = { question_id: questionId, ...state };
      if (preLogSeed) row.pre_log_state = preLogSeed;
      rebuilt.push(row);
    }
  }
  return rebuilt;
}

/**
 * Compute consecutive daily study/sprint streak using LOCAL calendar days.
 */
export function computeDailyStreak(attempts, nowMs = Date.now()) {
  if (!Array.isArray(attempts) || attempts.length === 0) {
    return { streakDays: 0, todayCount: 0, todayAccuracy: 0 };
  }

  const days = new Set();
  const todayStr = toLocalDayKey(nowMs);
  let todayCount = 0;
  let todayCorrect = 0;

  for (const a of attempts) {
    const ts = Date.parse(a.attempted_at || '');
    if (Number.isNaN(ts)) continue;
    const d = toLocalDayKey(ts);
    days.add(d);
    if (d === todayStr && a.selected_index !== null && a.selected_index !== undefined) {
      todayCount += 1;
      if (a.is_correct) todayCorrect += 1;
    }
  }

  let streakDays = 0;
  let cursor = days.has(todayStr) ? nowMs : nowMs - DAY_MS;
  while (days.has(toLocalDayKey(cursor))) {
    streakDays += 1;
    cursor -= DAY_MS;
  }

  return {
    streakDays,
    todayCount,
    todayAccuracy: todayCount > 0 ? Math.round((todayCorrect / todayCount) * 100) : 0,
  };
}

/**
 * Fisher-Yates shuffle returning a new array copy.
 */
export function shuffleList(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Shuffle a question's answer options while remapping `correct_index` and
 * preserving `original_correct_index` (for stable SM-2 answer-key signatures)
 * and `option_order` (for reproducible saved mock sessions).
 */
export function shuffleQuestionOptions(question, rng = Math.random) {
  if (
    !question ||
    !Array.isArray(question.options) ||
    question.options.length <= 1 ||
    !Number.isInteger(question.correct_index) ||
    question.correct_index < 0 ||
    question.correct_index >= question.options.length
  ) {
    return question;
  }
  const origCorrect = Number.isInteger(question.original_correct_index)
    ? question.original_correct_index
    : question.correct_index;
  const pairs = question.options.map((text, origIdx) => ({ text, origIdx }));
  for (let i = pairs.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pairs[i], pairs[j]] = [pairs[j], pairs[i]];
  }
  const newCorrectIndex = pairs.findIndex((p) => p.origIdx === question.correct_index);
  return {
    ...question,
    options: pairs.map((p) => p.text),
    correct_index: newCorrectIndex >= 0 ? newCorrectIndex : question.correct_index,
    original_correct_index: origCorrect,
    option_order: pairs.map((p) => p.origIdx),
  };
}

/**
 * Filter Q-Bank questions for any Practice mode or Chapter Micro-Quiz.
 */
export function filterQuestions(questions, filters = {}) {
  return questions.filter((q) => {
    const gov = normalizeQuestionGovernance(q);
    if (!filters.includeDisputedRetired && (gov.status === 'disputed' || gov.status === 'retired')) {
      return false;
    }
    if (filters.examTrack && filters.examTrack !== 'ALL') {
      const inOcc = Array.isArray(q.pyq_occurrences) && q.pyq_occurrences.some((o) => o?.exam === filters.examTrack);
      if (!q.exam_tracks?.includes(filters.examTrack) && !inOcc) return false;
    }
    if (filters.grantha && filters.grantha !== 'ALL' && q.grantha !== filters.grantha) {
      return false;
    }
    if (filters.sthana && filters.sthana !== 'ALL' && q.sthana !== filters.sthana) {
      return false;
    }
    if (filters.adhyaya && q.adhyaya !== Number(filters.adhyaya)) {
      return false;
    }
    if (filters.subject && filters.subject !== 'ALL' && q.subject !== filters.subject) {
      return false;
    }
    if (filters.statePscTag && filters.statePscTag !== 'ALL' && q.state_psc_tag !== filters.statePscTag) {
      return false;
    }
    if (filters.questionType && filters.questionType !== 'ALL' && q.question_type !== filters.questionType) {
      return false;
    }
    if (filters.language && filters.language !== 'ALL' && gov.language !== filters.language) {
      return false;
    }
    if (filters.onlyPyq) {
      const hasOcc = Array.isArray(q.pyq_occurrences) && q.pyq_occurrences.length > 0;
      if (q.question_type !== 'pyq' && !q.year && !hasOcc) return false;
    }
    if (filters.year && filters.year !== 'ALL') {
      const yStr = String(filters.year);
      const matchLegacy = String(q.year || '') === yStr;
      const matchOcc = Array.isArray(q.pyq_occurrences) && q.pyq_occurrences.some((o) => String(o?.year || '') === yStr);
      if (!matchLegacy && !matchOcc) return false;
    }
    if (filters.excludeAiAssisted && gov.origin === 'ai_assisted') {
      return false;
    }
    if (filters.onlyVerified && gov.status !== 'verified') {
      return false;
    }
    if (filters.allowedShlokaRefs && filters.allowedShlokaRefs.size > 0) {
      const hasOverlap = (q.shloka_refs || []).some((ref) => filters.allowedShlokaRefs.has(ref));
      if (!hasOverlap) return false;
    }
    if (filters.allowedQuestionIds && !filters.allowedQuestionIds.has(q.id)) {
      return false;
    }
    return true;
  });
}

/**
 * Selects mock questions preferring verified -> reviewed -> draft while always
 * excluding disputed and retired questions. Flags `isUnverifiedPractice` when
 * any selected item is not yet verified.
 */
export function selectMockQuestions(pool, targetCount) {
  const verified = [];
  const reviewed = [];
  const draft = [];
  for (const q of pool) {
    const gov = normalizeQuestionGovernance(q);
    if (gov.status === 'disputed' || gov.status === 'retired') continue;
    if (gov.status === 'verified') verified.push(q);
    else if (gov.status === 'reviewed') reviewed.push(q);
    else draft.push(q);
  }
  const ordered = [...shuffleList(verified), ...shuffleList(reviewed), ...shuffleList(draft)];
  const selected = ordered.slice(0, Math.max(0, targetCount));
  const verifiedCount = selected.filter((q) => normalizeQuestionGovernance(q).status === 'verified').length;
  const nonVerifiedCount = selected.length - verifiedCount;
  return {
    questions: selected,
    verifiedCount,
    nonVerifiedCount,
    isUnverifiedPractice: nonVerifiedCount > 0 || selected.length === 0,
  };
}

export function computeRemainingMs(endAtMs, nowMs = Date.now()) {
  if (!Number.isFinite(endAtMs)) return null;
  return Math.max(0, Math.round(endAtMs - nowMs));
}

export function formatDuration(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
