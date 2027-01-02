/**
 * Practise hub extras (v3.48) — local-first, no backend, no login.
 * Daily challenge, verse/question of the day, high-yield chapters,
 * question bookmarks + flashcards, subject mastery/syllabus coverage,
 * timed previous papers, shareable friend challenge (URL seed),
 * local bot battle, and a simple readiness/study-plan view.
 * All progress derives from on-device attempts/mistakes/settings.
 */
import { escapeHtml } from './search.js';

/* ---------- deterministic seeded selection ---------- */
export function hashSeed(str) {
  let h = 2166136261;
  const s = String(str || '');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function seededRng(seedStr) {
  let a = hashSeed(seedStr) || 1;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seededPick(pool, seedStr, count) {
  const arr = [...pool];
  const rng = seededRng(seedStr);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.slice(0, Math.max(0, count));
}

export function localDayKey(now = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
}

const eligible = (q) => q && q.status !== 'disputed' && q.status !== 'retired';
const linked = (q) => Array.isArray(q.shloka_refs) && q.shloka_refs.length > 0;

/** Same 10 questions for everyone on a given local date; linked first. */
export function dailyChallenge(questions, dayKey = localDayKey(), count = 10) {
  const pool = questions.filter(eligible);
  const linkedPool = pool.filter(linked);
  const picks = seededPick(linkedPool, `daily:${dayKey}`, count);
  if (picks.length < count) {
    const seen = new Set(picks.map((q) => q.id));
    picks.push(...seededPick(pool.filter((q) => !seen.has(q.id)), `daily-fill:${dayKey}`, count - picks.length));
  }
  return picks;
}

export function questionOfDay(questions, dayKey = localDayKey()) {
  return dailyChallenge(questions, dayKey, 1)[0] || null;
}

/** Verse of the day: a linked ref from today's set, stable all day. */
export function shlokaOfDay(questions, dayKey = localDayKey()) {
  const q = dailyChallenge(questions, dayKey, 10).find(linked);
  return q ? { ref: q.shloka_refs[0], question: q } : null;
}

/* ---------- mastery / syllabus / readiness ---------- */
export function subjectMastery(questions, attempts) {
  const byId = new Map(questions.map((q) => [q.id, q]));
  const rows = new Map();
  for (const q of questions) {
    if (!eligible(q)) continue;
    const key = q.subject || 'general';
    if (!rows.has(key)) rows.set(key, { subject: key, total: 0, attemptedIds: new Set(), attempts: 0, correct: 0 });
    rows.get(key).total += 1;
  }
  for (const a of attempts || []) {
    if (a.is_skipped) continue;
    const q = byId.get(a.question_id);
    const key = q?.subject || 'general';
    if (!rows.has(key)) rows.set(key, { subject: key, total: 0, attemptedIds: new Set(), attempts: 0, correct: 0 });
    const r = rows.get(key);
    r.attempts += 1;
    if (a.is_correct) r.correct += 1;
    r.attemptedIds.add(a.question_id);
  }
  return [...rows.values()]
    .map((r) => ({
      subject: r.subject,
      total: r.total,
      attempted: r.attemptedIds.size,
      coveragePct: r.total ? Math.round((r.attemptedIds.size / r.total) * 100) : 0,
      accuracyPct: r.attempts ? Math.round((r.correct / r.attempts) * 100) : null,
      attempts: r.attempts,
    }))
    .sort((a, b) => b.total - a.total);
}

export function readinessScore(questions, attempts, streakDays = 0) {
  const scored = (attempts || []).filter((a) => !a.is_skipped);
  if (!scored.length) return { score: 0, label: 'Not started', accuracyPct: null, coveragePct: 0 };
  const acc = scored.filter((a) => a.is_correct).length / scored.length;
  const unique = new Set(scored.map((a) => a.question_id)).size;
  const coverage = Math.min(1, unique / Math.max(1, questions.filter(eligible).length));
  const streakPart = Math.min(1, streakDays / 14);
  const score = Math.round(100 * (0.6 * acc + 0.25 * Math.min(1, coverage * 4) + 0.15 * streakPart));
  const label = score >= 75 ? 'Strong' : score >= 50 ? 'Building' : score >= 25 ? 'Early' : 'Not started';
  return { score, label, accuracyPct: Math.round(acc * 100), coveragePct: Math.round(coverage * 100) };
}

export function studyPlan(questions, attempts, examDate = null, nowMs = Date.now()) {
  const mastery = subjectMastery(questions, attempts);
  const weak = mastery
    .filter((r) => r.attempts >= 5 && r.accuracyPct !== null)
    .sort((a, b) => a.accuracyPct - b.accuracyPct)
    .slice(0, 3);
  const untouched = mastery.filter((r) => r.attempted === 0).slice(0, 3);
  let daysLeft = null;
  if (examDate) {
    const t = Date.parse(examDate);
    if (Number.isFinite(t)) daysLeft = Math.max(0, Math.ceil((t - nowMs) / 86400000));
  }
  const dailyTarget = daysLeft === null ? 20 : daysLeft <= 30 ? 50 : daysLeft <= 90 ? 30 : 20;
  return { weak, untouched, daysLeft, dailyTarget };
}

/* ---------- challenge / bot ---------- */
export function challengeQuestions(questions, seed, count = 10) {
  return seededPick(questions.filter(eligible), `challenge:${seed}`, count);
}
export function makeChallengeSeed(nowMs = Date.now()) {
  return hashSeed(`c:${nowMs}:${Math.random()}`).toString(36);
}
export function botTarget(seed, count = 10) {
  const rng = seededRng(`bot:${seed}`);
  return Math.min(count, Math.max(3, Math.round(count * (0.45 + rng() * 0.4))));
}
export function parseChallengeSeed(hash) {
  const m = String(hash || '').match(/practice\/challenge\/([a-z0-9-]+)/i);
  return m ? m[1] : null;
}

/* ---------- hub section ---------- */
export function practiseExtrasHtml({ questions, attempts, mistakes, qBookmarks, streak, heatChapters, examDate }) {
  const day = localDayKey();
  const daily = dailyChallenge(questions, day, 10);
  const sotd = shlokaOfDay(questions, day);
  const ready = readinessScore(questions, attempts, streak?.streakDays || 0);
  const plan = studyPlan(questions, attempts, examDate);
  const top = (heatChapters || []).slice(0, 5);
  const card = (id, code, title, body, cta) => `
    <button type="button" class="mode-card" id="${id}">
      <span class="mono-code">${code}</span><h3>${title}</h3><p>${body}</p>
      <span class="badge accent">${cta} →</span>
    </button>`;
  return `
  <section aria-label="More ways to practise">
    <div class="qb-browse-head"><h2 class="qb-browse-title">Today &amp; More</h2>
      <span class="mono-code">${escapeHtml(day)} · on this device only</span></div>
    <div class="mode-grid">
      ${card('px-daily', '07', 'Daily Challenge · Quick 10', `Same 10 questions all day, plus Challenge a Friend & Bot Battle.${sotd ? ` Verse: ${escapeHtml(sotd.ref)}.` : ''}`, `${daily.length} questions`)}
      ${card('px-highyield', '08', 'High-Yield Chapters', top.length ? `Most-asked in past papers: ${top.map((c) => escapeHtml(c.key)).join(', ')}.` : 'Chapters past papers ask most.', 'Heat-map picks')}
      ${card('px-papers', '09', 'Previous Papers, Timed', 'Pick an exam and year, sit the whole paper against the clock.', 'Exam + year')}
      ${card('px-flash', '10', 'Flashcards', 'Your mistakes and saved questions as flip cards.', `${mistakes.length + qBookmarks.length} cards`)}
      ${card('px-bookmarks', '11', 'Saved Questions', 'Questions you starred while browsing, ready to retry.', `${qBookmarks.length} saved`)}
      ${card('px-mastery', '12', 'Mastery &amp; Syllabus', 'Accuracy and coverage by subject, from your own attempts.', ready.accuracyPct === null ? 'No attempts yet' : `${ready.accuracyPct}% accuracy`)}
      ${card('px-plan', '13', 'Readiness &amp; Plan', `Readiness ${ready.score}/100 (${escapeHtml(ready.label)}).${plan.daysLeft !== null ? ` ${plan.daysLeft} days to your exam date.` : ''} Suggested ${plan.dailyTarget} questions a day.`, 'See plan')}
    </div>
  </section>`;
}

export function wirePractiseExtras(ctx) {
  const { questions, attempts, mistakes, settings, saveSetting, launch, openSheet, closeSheet, showToast, heatChapters, jumpToRef } = ctx;
  const byId = new Map(questions.map((q) => [q.id, q]));
  const start = (qs, title, timedMinutes = null, mode = 'drill') => {
    if (!qs.length) { showToast('Nothing here yet — answer a few questions first.'); return; }
    closeSheet();
    launch({ questions: qs, title, timedMinutes, mode });
  };
  const day = localDayKey();

  const startFriendChallenge = async () => {
    const seed = makeChallengeSeed();
    const url = `${location.origin}${location.pathname}#/practice/challenge/${seed}`;
    try { await navigator.clipboard.writeText(url); showToast('Challenge link copied — same 10 questions for whoever opens it.'); }
    catch { openSheet('Challenge a Friend', `<p>Copy this link:</p><p class="mono-code" style="word-break:break-all;">${escapeHtml(url)}</p>`); return; }
    start(challengeQuestions(questions, seed, 10), 'Friend Challenge (10 Qs)', 10, 'sprint');
  };

  const openBotBattle = () => {
    const seed = `${day}:${attempts.length}`;
    const target = botTarget(seed, 10);
    openSheet('Bot Battle', `
      <p style="margin-top:0;">10 questions, 10 minutes. The bot scores <strong>${target}/10</strong> today. Beat it.</p>
      <button type="button" class="btn primary" id="px-bot-start" style="width:100%;">Start battle</button>`);
    document.getElementById('px-bot-start')?.addEventListener('click', () =>
      start(challengeQuestions(questions, `bot-${seed}`, 10), `Bot Battle · beat ${target}/10`, 10, 'sprint'));
  };

  document.getElementById('px-daily')?.addEventListener('click', () => {
    const sotd = shlokaOfDay(questions, day);
    openSheet('Daily Challenge · Quick 10', `
      <p style="margin-top:0;">10 questions, same set all day (${escapeHtml(day)}), verse-linked first.</p>
      ${sotd ? `<p>Verse of the day: <strong>${escapeHtml(sotd.ref)}</strong></p>` : ''}
      <div class="row" style="gap:0.5rem;flex-wrap:wrap;margin-bottom:0.85rem;">
        ${sotd ? `<button type="button" class="btn sm" id="px-sotd-open">Read ${escapeHtml(sotd.ref)}</button>` : ''}
        <button type="button" class="btn primary" id="px-daily-start">Start 10</button>
      </div>
      <div style="border-top:1px solid var(--hairline);padding-top:0.75rem;display:grid;gap:0.5rem;">
        <button type="button" class="btn sm" id="px-challenge" style="justify-content:space-between;"><span>Challenge a Friend</span><span class="mono-code">Copy link</span></button>
        <button type="button" class="btn sm" id="px-bot" style="justify-content:space-between;"><span>Bot Battle</span><span class="mono-code">10 Qs</span></button>
      </div>`);
    document.getElementById('px-daily-start')?.addEventListener('click', () =>
      start(dailyChallenge(questions, day, 10), `Daily Challenge · ${day}`, 10, 'sprint'));
    document.getElementById('px-sotd-open')?.addEventListener('click', () => { closeSheet(); jumpToRef?.(sotd.ref); });
    document.getElementById('px-challenge')?.addEventListener('click', startFriendChallenge);
    document.getElementById('px-bot')?.addEventListener('click', openBotBattle);
  });

  document.getElementById('px-highyield')?.addEventListener('click', () => {
    const top = (heatChapters || []).slice(0, 10);
    openSheet('High-Yield Chapters', top.length
      ? top.map((c, i) => `<button type="button" class="chapter-row" style="width:100%;margin-bottom:0.5rem;" data-px-hy="${i}">
          <span class="chapter-num">${escapeHtml(c.key)}</span>
          <div class="chapter-info"><div class="chapter-title-en">${escapeHtml(c.granthaTitle || '')} · ${escapeHtml(c.sthanaTitle || '')} Ch. ${c.adhyaya}</div></div>
          <span class="badge accent">${c.count} linked PYQs</span></button>`).join('')
      : '<p>No linked questions yet.</p>');
    document.querySelectorAll('[data-px-hy]').forEach((b) => b.addEventListener('click', () => {
      const c = top[Number(b.dataset.pxHy)];
      start(c.items.filter(eligible), `High-Yield · ${c.key}`, null, 'micro');
    }));
  });

  document.getElementById('px-papers')?.addEventListener('click', () => {
    const tracks = [...new Set(questions.flatMap((q) => q.exam_tracks || []))].sort();
    const years = [...new Set(questions.map((q) => q.year).filter(Boolean))].sort((a, b) => b - a);
    openSheet('Previous Papers, Timed', `
      <div class="filter-grid">
        <div class="filter-field"><label for="px-paper-track">Exam</label>
          <select id="px-paper-track" class="filter-select">${tracks.map((t) => `<option>${escapeHtml(t)}</option>`).join('')}</select></div>
        <div class="filter-field"><label for="px-paper-year">Year</label>
          <select id="px-paper-year" class="filter-select">${years.map((y) => `<option>${escapeHtml(String(y))}</option>`).join('')}</select></div>
      </div>
      <p style="font-size:0.82rem;color:var(--ink-muted);">Whole paper, 1 minute per question, disputed/retired excluded.</p>
      <button type="button" class="btn primary" id="px-paper-start" style="width:100%;">Start timed paper</button>`);
    document.getElementById('px-paper-start')?.addEventListener('click', () => {
      const track = document.getElementById('px-paper-track').value;
      const year = document.getElementById('px-paper-year').value;
      const pool = questions.filter((q) => eligible(q) && String(q.year) === year &&
        ((q.exam_tracks || []).includes(track) || (q.pyq_occurrences || []).some((o) => o.exam === track && String(o.year) === year)));
      if (!pool.length) { showToast(`No ${track} ${year} paper in the bank yet.`); return; }
      start(pool, `${track} ${year} Paper (${pool.length} Qs)`, pool.length, 'mock');
    });
  });

  const flashPool = () => {
    const ids = [...new Set([...mistakes.map((m) => m.question_id), ...(settings.qBookmarks || [])])];
    return ids.map((id) => byId.get(id)).filter(Boolean);
  };
  document.getElementById('px-flash')?.addEventListener('click', () => {
    const pool = flashPool();
    if (!pool.length) { showToast('No cards yet — mistakes and starred questions land here.'); return; }
    let i = 0; let flipped = false;
    const render = () => {
      const q = pool[i % pool.length];
      openSheet(`Flashcard ${i + 1}/${pool.length}`, `
        <p style="font-size:1rem;line-height:1.55;">${escapeHtml(q.prompt)}</p>
        ${flipped ? `<p><strong>Answer:</strong> ${escapeHtml(q.options[q.correct_index] || '')}</p>
          ${q.explanation ? `<p style="font-size:0.85rem;color:var(--ink-muted);">${escapeHtml(q.explanation)}</p>` : ''}` : ''}
        <div class="row" style="gap:0.5rem;flex-wrap:wrap;">
          <button type="button" class="btn primary sm" id="px-flip">${flipped ? 'Hide answer' : 'Show answer'}</button>
          <button type="button" class="btn sm" id="px-next">Next card</button>
          <button type="button" class="btn sm" id="px-flash-quiz">Quiz these</button>
        </div>`);
      document.getElementById('px-flip')?.addEventListener('click', () => { flipped = !flipped; render(); });
      document.getElementById('px-next')?.addEventListener('click', () => { i += 1; flipped = false; render(); });
      document.getElementById('px-flash-quiz')?.addEventListener('click', () => start(pool, 'Flashcard Quiz', null, 'mistakes'));
    };
    render();
  });

  document.getElementById('px-bookmarks')?.addEventListener('click', () => {
    const pool = (settings.qBookmarks || []).map((id) => byId.get(id)).filter(Boolean);
    if (!pool.length) { showToast('Star a question while browsing to save it here.'); return; }
    start(pool, `Saved Questions (${pool.length})`, null, 'drill');
  });

  document.getElementById('px-mastery')?.addEventListener('click', () => {
    const rows = subjectMastery(questions, attempts);
    openSheet('Mastery & Syllabus', rows.map((r) => `
      <div class="row-between" style="padding:0.45rem 0;border-bottom:1px solid var(--hairline);">
        <span>${escapeHtml(r.subject)}</span>
        <span class="mono-code">${r.accuracyPct === null ? '—' : `${r.accuracyPct}%`} · ${r.attempted}/${r.total} covered</span>
      </div>`).join('') || '<p>No data yet.</p>');
  });

  document.getElementById('px-plan')?.addEventListener('click', () => {
    const ready = readinessScore(questions, attempts, ctx.streak?.streakDays || 0);
    const plan = studyPlan(questions, attempts, settings.examDate);
    openSheet('Readiness & Plan', `
      <p style="margin-top:0;"><strong>${ready.score}/100 · ${escapeHtml(ready.label)}</strong>
      ${ready.accuracyPct !== null ? ` · ${ready.accuracyPct}% accuracy · ${ready.coveragePct}% of bank touched` : ' · answer questions to build this'}</p>
      ${plan.daysLeft !== null ? `<p>${plan.daysLeft} days to your exam date.</p>` : '<p>Set an exam date above to pace the plan.</p>'}
      <p>Suggested pace: <strong>${plan.dailyTarget} questions/day</strong>, daily challenge first, mistakes after.</p>
      ${plan.weak.length ? `<p>Weakest so far: ${plan.weak.map((r) => `${escapeHtml(r.subject)} (${r.accuracyPct}%)`).join(', ')}.</p>` : ''}
      ${plan.untouched.length ? `<p>Not touched yet: ${plan.untouched.map((r) => escapeHtml(r.subject)).join(', ')}.</p>` : ''}`);
  });

  // Incoming friend-challenge link: auto-offer the seeded set once.
  const seed = parseChallengeSeed(location.hash);
  if (seed && !sessionStorage.getItem(`px-challenge-${seed}`)) {
    sessionStorage.setItem(`px-challenge-${seed}`, '1');
    openSheet('Friend Challenge', `
      <p style="margin-top:0;">Someone sent you 10 questions. Same set they got, 10 minutes.</p>
      <button type="button" class="btn primary" id="px-incoming-start" style="width:100%;">Start challenge</button>`);
    document.getElementById('px-incoming-start')?.addEventListener('click', () =>
      start(challengeQuestions(questions, seed, 10), 'Friend Challenge (10 Qs)', 10, 'sprint'));
  }
}
