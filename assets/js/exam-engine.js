/**
 * Pure Exam Prep Logic: Scoring (+4 / -1), Skip-vs-Guess Analytics,
 * SM-2 Spaced Repetition Scheduler, and Daily Sprint Streak Calculator.
 * Zero DOM dependencies so Node tests can exercise everything directly.
 */

export const EXAM_PRESETS = {
  AIAPGET: {
    id: 'AIAPGET',
    label: 'AIAPGET',
    defaultCount: 120,
    durationMin: 120,
    correctMarks: 4,
    wrongMarks: -1,
    skipMarks: 0,
    description: '120 Qs · 120 min · +4 / −1 marking',
  },
  UPSC: {
    id: 'UPSC',
    label: 'UPSC MO',
    defaultCount: 120,
    durationMin: 120,
    correctMarks: 4,
    wrongMarks: -1,
    skipMarks: 0,
    description: 'Medical Officer track · +4 / −1 marking',
  },
  STATE_PSC: {
    id: 'STATE_PSC',
    label: 'State PSC',
    defaultCount: 100,
    durationMin: 120,
    correctMarks: 4,
    wrongMarks: -1,
    skipMarks: 0,
    description: 'UPPSC / MPSC / RPSC / GPSC tags · +4 / −1',
  },
};

export const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Score an individual answer delta given preset marking rules.
 */
export function scoreAnswer(selectedIndex, correctIndex, preset = EXAM_PRESETS.AIAPGET) {
  if (selectedIndex === null || selectedIndex === undefined) {
    return { status: 'skipped', delta: preset.skipMarks };
  }
  if (selectedIndex === correctIndex) {
    return { status: 'correct', delta: preset.correctMarks };
  }
  return { status: 'wrong', delta: preset.wrongMarks };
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
    const { status, delta } = scoreAnswer(r.selectedIndex, r.question.correct_index, preset);
    rawScore += delta;
    totalTimeMs += r.timeMs || 0;

    if (status === 'correct') correct += 1;
    else if (status === 'wrong') wrong += 1;
    else skipped += 1;

    if (r.markedForReview) {
      markedCount += 1;
      if (status === 'correct') markedCorrect += 1;
      else if (status === 'wrong') markedWrong += 1;
    }
  }

  const attempted = correct + wrong;
  const maxScore = responses.length * preset.correctMarks;
  const accuracyPct = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
  const negativeLoss = wrong * Math.abs(preset.wrongMarks);
  const netGainVsSkip = markedCorrect * preset.correctMarks + markedWrong * preset.wrongMarks;

  return {
    total: responses.length,
    attempted,
    correct,
    wrong,
    skipped,
    rawScore,
    maxScore,
    accuracyPct,
    negativeLoss,
    markedCount,
    markedCorrect,
    markedWrong,
    netGainVsSkip,
    totalTimeMs,
    avgTimeSec: responses.length > 0 ? Math.round(totalTimeMs / responses.length / 1000) : 0,
  };
}

/**
 * Lightweight SM-2 Spaced Repetition Scheduler.
 * Quality scale (0..5):
 *   1 = Again / Wrong (resets reps to 0, schedules next day)
 *   3 = Hard / Correct with hesitation
 *   4 = Good / Standard correct recall
 *   5 = Easy / Instant recall
 */
export function computeNextSm2(prevEntry, quality, nowMs = Date.now()) {
  const q = Math.max(0, Math.min(5, Math.round(quality)));
  let reps = prevEntry?.reps ?? 0;
  let intervalDays = prevEntry?.interval_days ?? 0;
  let ease = prevEntry?.ease_factor ?? 2.5;
  let lapses = prevEntry?.lapses ?? 0;

  if (q < 3) {
    reps = 0;
    intervalDays = 1;
    lapses += 1;
    ease = Math.max(1.3, Number((ease - 0.2).toFixed(2)));
  } else {
    if (reps === 0) intervalDays = 1;
    else if (reps === 1) intervalDays = 6;
    else intervalDays = Math.max(1, Math.round(intervalDays * ease));
    reps += 1;
    const delta = 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02);
    ease = Math.max(1.3, Number((ease + delta).toFixed(2)));
  }

  return {
    reps,
    interval_days: intervalDays,
    ease_factor: ease,
    lapses,
    last_quality: q,
    last_reviewed_at: new Date(nowMs).toISOString(),
    due_at: new Date(nowMs + intervalDays * DAY_MS).toISOString(),
  };
}

/**
 * Compute consecutive daily study/sprint streak from attempt_history timestamps.
 */
export function computeDailyStreak(attempts, nowMs = Date.now()) {
  if (!Array.isArray(attempts) || attempts.length === 0) {
    return { streakDays: 0, todayCount: 0, todayAccuracy: 0 };
  }

  const dayKey = (ms) => new Date(ms).toISOString().slice(0, 10);
  const days = new Set();
  const todayStr = dayKey(nowMs);
  let todayCount = 0;
  let todayCorrect = 0;

  for (const a of attempts) {
    const ts = Date.parse(a.attempted_at || '');
    if (Number.isNaN(ts)) continue;
    const d = dayKey(ts);
    days.add(d);
    if (d === todayStr && a.selected_index !== null && a.selected_index !== undefined) {
      todayCount += 1;
      if (a.is_correct) todayCorrect += 1;
    }
  }

  let streakDays = 0;
  let cursor = days.has(todayStr) ? nowMs : nowMs - DAY_MS;
  while (days.has(dayKey(cursor))) {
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
 * Filter Q-Bank questions for any Practice mode or Chapter Micro-Quiz.
 */
export function filterQuestions(questions, filters = {}) {
  return questions.filter((q) => {
    if (filters.examTrack && filters.examTrack !== 'ALL') {
      if (!q.exam_tracks?.includes(filters.examTrack)) return false;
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
    if (filters.onlyPyq) {
      if (q.question_type !== 'pyq' && !q.year) return false;
    }
    if (filters.year && filters.year !== 'ALL' && String(q.year || '') !== String(filters.year)) {
      return false;
    }
    if (filters.excludeAiAssisted && q.verification_status === 'ai_assisted') {
      return false;
    }
    if (filters.onlyVerified && q.verification_status !== 'verified') {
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

export function formatDuration(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
