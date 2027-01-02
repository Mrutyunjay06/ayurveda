/**
 * Practice / Exam Prep UI Controller (AyurQuest-style)
 * Supports 5 practice modes, AIAPGET / UPSC / State PSC presets,
 * Mistake Bank, revision-due queue, Mnemonics, and deep jumps
 * back to exact canonical shloka cards inside the Samhita Reader.
 */
import {
  loadAllQuestions,
  cacheQBankOffline,
  groupQuestions,
  isQuestionLinked,
  getPrimaryShlokaRef,
  getQuestionShardMeta,
  getExamDisplayLabel,
  computeExamHeatMap,
  getAvailableHeatMapFacets,
  UNDATED_YEAR_KEY,
} from './qbank.js';
import {
  EXAM_PRESETS,
  resolveExamPreset,
  snapshotScoringRule,
  normalizeQuestionGovernance,
  formatMarks,
  scoreAnswer,
  computeSessionSummary,
  computeDailyStreak,
  computeRemainingMs,
  filterQuestions,
  selectMockQuestions,
  shuffleList,
  shuffleQuestionOptions,
  formatDuration,
  computeAnswerKeySig,
  deriveSm2Quality,
} from './exam-engine.js';
import {
  getAll,
  recordAttempt,
  setMistakeStatus,
  scheduleSrReview,
  replaceReviewLogQuality,
  getDueSrItems,
  saveMnemonic,
  saveSetting,
  saveActiveMockSession,
  loadActiveMockSession,
  clearActiveMockSession,
  isActiveRecord,
  APP_VERSION,
} from './db.js';
import { escapeHtml } from './search.js';
import { ICONS } from './ui-icons.js';
import { practiseExtrasHtml, wirePractiseExtras } from './practise-extras.js';
import { buildFlagIssueUrl, buildFlagReportText, renderFlagSheetHtml } from './share-flag.js';

const MODE_LABELS = {
  micro: 'Chapter Micro-Quiz',
  drill: 'Topic / Subject Drill',
  pyq: 'PYQ Set',
  sprint: 'Daily Sprint',
  mock: 'Timed Mock Test',
  mistakes: 'Mistake Bank Review',
  sr: 'Revision due',
};

const OPT_LETTERS = ['A', 'B', 'C', 'D', 'E'];

let allQuestionsCache = [];
let allQuestionsComplete = false;
let loadedShardCount = 0;
let totalShardCount = 0;
let qManifestCache = null;
let timerHandle = null;
let visibilityCleanup = null;

function stopTimer() {
  if (timerHandle) {
    clearInterval(timerHandle);
    timerHandle = null;
  }
  if (visibilityCleanup) {
    visibilityCleanup();
    visibilityCleanup = null;
  }
}

export function cleanupPracticeTimer() {
  stopTimer();
}

/* Source-verse refs for a question. Linking data may use shloka_refs
   (current schema) or linked_verses-style fields added later; entries may
   be plain refs or {ref}/{id} objects. Absent/empty -> no button. */
export function getQuestionShlokaRefs(question) {
  if (!question) return [];
  const fields = ['shloka_refs', 'linked_verses', 'linked_shlokas', 'source_shloka_refs', 'verse_refs'];
  const refs = [];
  for (const field of fields) {
    const value = question[field];
    const list = Array.isArray(value) ? value : value ? [value] : [];
    for (const item of list) {
      const ref = typeof item === 'string' ? item : item?.ref || item?.id || item?.shloka_ref;
      if (typeof ref === 'string' && ref.trim() && !refs.includes(ref.trim())) refs.push(ref.trim());
    }
  }
  return refs;
}

let browseGroupBy = 'samhita';
let browseLinkFilter = 'all';
const QB_PAGE_SIZE = 25;
let heatExamFilter = 'all';
const heatYearFilter = new Set();
let heatShownChapters = 15;
const HM_PAGE_SIZE = 15;

function sourceShlokaButtonsHtml(question, manifest, { primary = true, showEmptyFallback = false } = {}) {
  const buttons = getQuestionShlokaRefs(question)
    .map((ref) => {
      const h = shlokaRefToHash(ref, manifest);
      return h
        ? `<button type="button" class="btn ${primary ? 'primary ' : ''}sm" data-jump-ref="${escapeHtml(h)}" aria-label="Open ${escapeHtml(ref)} — See source shloka">Open ${escapeHtml(ref)}</button>`
        : '';
    })
    .filter(Boolean)
    .join('');
  if (buttons) return buttons;
  if (showEmptyFallback) {
    return `<span class="badge" style="color:var(--ink-muted);" aria-label="No linked verse for this question">Unlinked</span>`;
  }
  return '';
}

function shlokaRefToHash(ref, manifest) {
  const [gCode, sCode, adhyayaStr] = ref.split('.');
  const g = manifest?.granthas?.find((item) => item.code === gCode);
  const st = g?.sthanas?.find((item) => item.code === sCode);
  if (!g || !st || !adhyayaStr) return null;
  return `#/read/${g.id}/${st.id}/${Number.parseInt(adhyayaStr, 10)}/${encodeURIComponent(ref)}`;
}

async function ensureQuestions({ forceRefresh = false } = {}) {
  if (!forceRefresh && allQuestionsComplete && allQuestionsCache.length > 0 && qManifestCache) {
    return {
      manifest: qManifestCache,
      questions: allQuestionsCache,
      loadedShards: loadedShardCount,
      totalShards: totalShardCount,
      isComplete: true,
    };
  }
  const loaded = await loadAllQuestions({ forceRefresh });
  qManifestCache = loaded.manifest;
  allQuestionsCache = loaded.questions;
  loadedShardCount = loaded.loadedShards ?? (loaded.manifest?.shards?.length || 0);
  totalShardCount = loaded.totalShards ?? (loaded.manifest?.shards?.length || 0);
  allQuestionsComplete = loaded.isComplete ?? loadedShardCount === totalShardCount;
  return loaded;
}

export async function getChapterQuestionCount(grantha, sthana, adhyaya, shlokaIds = []) {
  try {
    const { questions } = await ensureQuestions();
    const refSet = new Set(shlokaIds);
    const hits = filterQuestions(questions, {
      grantha,
      sthana,
      adhyaya,
      allowedShlokaRefs: refSet.size > 0 ? refSet : undefined,
    });
    if (hits.length > 0) return hits.length;
    return filterQuestions(questions, { grantha, sthana, adhyaya }).length;
  } catch {
    return 0;
  }
}

export function openMnemonicSheet({ targetType, targetId, label, existing, openSheet, closeSheet, showToast, onSaved }) {
  openSheet(
    `Mnemonic · ${targetId}`,
    `<p style="font-size:0.84rem;color:var(--ink-muted);margin-top:0;">${escapeHtml(label || 'Local study hook saved privately in IndexedDB.')}</p>
     <label class="control-label" for="mnem-body">Memory Hook / Mnemonic</label>
     <textarea id="mnem-body" class="note-textarea" style="min-height:92px;margin-bottom:0.75rem;" placeholder="e.g., DH-JI-NI-AN = Dhari, Jivita, Nityaga, Anubandha (CS.SU.1.42)">${escapeHtml(existing?.body || '')}</textarea>
     <label class="control-label" for="mnem-comp">Comparative Samhita / Tika Note (optional)</label>
     <textarea id="mnem-comp" class="note-textarea" style="min-height:80px;" placeholder="Contrast Charaka vs Sushruta vs Vagbhata…">${escapeHtml(existing?.comparative_note || '')}</textarea>
     <div class="row-between" style="margin-top:0.9rem;">
       ${existing ? '<button type="button" class="btn ghost sm" id="mnem-del">Delete</button>' : '<span></span>'}
       <button type="button" class="btn primary" id="mnem-save">Save Mnemonic</button>
     </div>`
  );
  document.getElementById('mnem-save')?.addEventListener('click', async () => {
    await saveMnemonic({
      targetType,
      targetId,
      body: document.getElementById('mnem-body').value,
      comparativeNote: document.getElementById('mnem-comp').value,
    });
    closeSheet();
    showToast('Mnemonic saved locally.');
    onSaved?.();
  });
  document.getElementById('mnem-del')?.addEventListener('click', async () => {
    await saveMnemonic({ targetType, targetId, body: '', comparativeNote: '' });
    closeSheet();
    showToast('Mnemonic deleted.');
    onSaved?.();
  });
}

/* ---- Practice Hub View ---- */
export async function renderPracticeHub({
  appEl,
  manifest,
  settings,
  navigate,
  openSheet,
  closeSheet,
  showToast,
  renderStatusStrip,
  wireStatusStrip,
  continueReading = null,
  isActive = () => true,
}) {
  stopTimer();
  if (!isActive()) return;
  if (!allQuestionsComplete || allQuestionsCache.length === 0) {
    appEl.innerHTML = `
      ${renderStatusStrip()}
      <section class="library-hero">
        <h1 class="page-title">Practice</h1>
      </section>
      <div class="empty-state" role="status" aria-live="polite">
        <p style="margin:0;color:var(--ink-muted);font-family:var(--font-mono);font-size:0.78rem;">Loading question bank…</p>
      </div>
    `;
    wireStatusStrip();
  }
  let qData;
  try {
    qData = await ensureQuestions();
  } catch (err) {
    if (!isActive()) return;
    appEl.innerHTML = `<div class="empty-state"><h3>Q-Bank failed to load</h3><p>${escapeHtml(err.message)}</p></div>`;
    return;
  }
  if (!isActive()) return;

  const { questions, manifest: qManifest } = qData;
  const qLoadedShards = qData.loadedShards ?? qManifest.shards.length;
  const qTotalShards = qData.totalShards ?? qManifest.shards.length;
  const qIsPartial = qTotalShards > 0 && qLoadedShards < qTotalShards;
  const [attempts, mistakes, dueSr, mnemonics, activeMock] = await Promise.all([
    getAll('attempt_history'),
    getAll('mistake_bank'),
    getDueSrItems(),
    getAll('mnemonics'),
    loadActiveMockSession(),
  ]);
  if (!isActive()) return;

  const activeMistakes = mistakes.filter((m) => m.status === 'active');
  const activeMnemonics = mnemonics.filter(isActiveRecord);
  const streak = computeDailyStreak(attempts);
  const presetKey = settings.examTrack && EXAM_PRESETS[settings.examTrack] ? settings.examTrack : 'AIAPGET';
  const preset = resolveExamPreset(presetKey, settings.examRulesOverrides);

  const subjects = [...new Set(questions.map((q) => q.subject))].sort();
  const years = [...new Set(questions.map((q) => q.year).filter(Boolean))].sort((a, b) => b - a);
  const pscTags = [...new Set(questions.map((q) => q.state_psc_tag).filter(Boolean))].sort();
  const availPoolCount = filterQuestions(questions, {
    examTrack: presetKey,
    excludeAiAssisted: settings.excludeAiAssisted,
  }).length;

  const qbankNoticeHtml = qIsPartial
    ? `<div class="status-strip offline" style="flex-wrap:wrap;margin-bottom:1.1rem;" role="status">
         <span><span class="status-dot"></span><strong>${questions.length === 0 ? 'Question bank not cached offline.' : `Partial question bank (${qLoadedShards}/${qTotalShards} files loaded).`}</strong> Connect and tap <em>Cache Q-Bank Offline</em> below to store all questions locally.</span>
       </div>`
    : '';

  const resumeBannerHtml = activeMock && Array.isArray(activeMock.responses)
    ? (() => {
        const answeredCount = activeMock.responses.filter((r) => r.selectedIndex !== null && r.selectedIndex !== undefined).length;
        const rem = computeRemainingMs(activeMock.end_at, Date.now());
        const expired = rem !== null && rem <= 0;
        return `<div class="status-strip offline" style="flex-wrap:wrap;margin-bottom:1.1rem;">
          <span><span class="status-dot"></span><strong>In-progress Mock:</strong> ${escapeHtml(activeMock.title || 'Timed Mock')} · ${answeredCount}/${activeMock.responses.length} answered · ${expired ? 'Time expired (ready to score)' : `${formatDuration(rem)} left`}</span>
          <div class="row">
            <button type="button" class="btn primary sm" id="btn-resume-mock">${expired ? 'Score Now' : 'Resume Mock'}</button>
            <button type="button" class="btn ghost sm" id="btn-discard-mock">Discard</button>
          </div>
        </div>`;
      })()
    : '';

  appEl.innerHTML = `
    ${renderStatusStrip()}
    <section class="library-hero">
      <h1 class="page-title">Practice</h1>
      <div class="grantha-switcher" role="tablist" aria-label="Select Exam Track">
        ${Object.values(EXAM_PRESETS)
          .map(
            (p) => `<button type="button" class="pill-tab ${p.id === presetKey ? 'active' : ''}" data-exam-preset="${p.id}">
              <span>${escapeHtml(p.label)}</span>
            </button>`
          )
          .join('')}
      </div>
    </section>

    ${qbankNoticeHtml}
    ${resumeBannerHtml}

    <section class="dash-grid" aria-label="Study next">
      <button type="button" class="dash-card" id="dash-continue">
        <span class="dash-label">Continue Reading</span>
        <span class="dash-value" style="color:var(--accent-text);">${escapeHtml(continueReading?.id || 'CS.SU.1')}</span>
        <span class="dash-meta">${escapeHtml(continueReading?.meta || 'Begin Sutrasthana Ch. 1')}</span>
      </button>
      <button type="button" class="dash-card" id="dash-daily">
        <span class="dash-label">Daily Set</span>
        <span class="dash-value">${streak.todayCount > 0 ? `${streak.todayCount} done today` : 'Start sprint'}</span>
        <span class="dash-meta">${streak.streakDays > 0 ? `${streak.streakDays}-day local streak` : `${escapeHtml(settings.examTrack || 'AIAPGET')} track`}</span>
      </button>
      <button type="button" class="dash-card" id="dash-weak">
        <span class="dash-label">Weak / Revision Queue</span>
        <span class="dash-value">${activeMistakes.length + dueSr.length > 0 ? `${activeMistakes.length + dueSr.length} queued` : 'All clear'}</span>
        <span class="dash-meta">${activeMistakes.length} mistake(s) · ${dueSr.length} revision due</span>
      </button>
    </section>

    <div class="practice-stats">
      <div class="kv-item"><div class="kv-label">Streak</div><div class="kv-val">${streak.streakDays}d</div></div>
      <div class="kv-item"><div class="kv-label">Due</div><div class="kv-val">${dueSr.length}</div></div>
      <div class="kv-item"><div class="kv-label">Mistakes</div><div class="kv-val">${activeMistakes.length}</div></div>
      <div class="kv-item"><div class="kv-label">Today</div><div class="kv-val">${streak.todayCount > 0 ? `${streak.todayAccuracy}%` : '—'}</div></div>
    </div>

    <details class="info-details" style="margin:0 0 1.2rem;">
      <summary>
        <span>${escapeHtml(preset.label)} · ${formatMarks(preset.correctMarks)} / ${formatMarks(preset.wrongMarks)} / ${preset.skipMarks} (${preset.defaultCount} Qs · ${preset.durationMin} min)</span>
        <span class="badge ${preset.confirmed ? 'accent' : 'draft'}">${preset.confirmed ? 'Confirmed' : 'Draft rule'}</span>
      </summary>
      <div class="info-details-body">
        <div class="row" style="gap:0.4rem;flex-wrap:wrap;margin-bottom:0.65rem;">
          <span class="badge">${availPoolCount} available Qs</span>
          <span style="font-size:0.78rem;color:var(--ink-muted);">Source: ${escapeHtml(preset.source)}${preset.year ? ` (${preset.year})` : ''}</span>
        </div>
        <div class="row" style="gap:0.6rem;flex-wrap:wrap;">
          ${preset.editable ? `<button type="button" class="btn sm" id="btn-edit-rules">Edit Rules</button>` : ''}
          <label class="row" style="font-size:0.8rem;gap:0.35rem;" title="Spaced-repetition review intervals cap at this local date">
            <span style="color:var(--ink-muted);">Exam Date</span>
            <input type="date" id="inp-exam-date" class="filter-select" style="width:auto;padding:0.22rem 0.45rem;font-size:0.78rem;" value="${escapeHtml(settings.examDate || '')}" />
          </label>
          <label class="row" style="font-size:0.8rem;cursor:pointer;gap:0.35rem;">
            <input type="checkbox" id="chk-exclude-ai" ${settings.excludeAiAssisted ? 'checked' : ''} style="accent-color:var(--accent);" />
            <span>Exclude AI-assisted drafts</span>
          </label>
        </div>
      </div>
    </details>

    <section class="practice-section" aria-labelledby="sec-upq-title">
      <div class="practice-section-head">
        <h2 class="practice-section-title" id="sec-upq-title">University Exams (UG &amp; PG)</h2>
        <p class="practice-section-sub" data-upq-practice-summary>BAMS (UG) &amp; MD/MS (PG) previous-year papers</p>
      </div>
      <div class="mode-grid">
        <a class="mode-card" id="mode-upq-university" href="#/university-pyq">
          <span class="mono-code">UNIVERSITY-WISE</span>
          <h3>Browse by University</h3>
          <p>Official university question papers organized by board and curriculum scheme.</p>
          <span class="badge accent" data-upq-uni-badge>Open papers →</span>
        </a>
        <a class="mode-card" id="mode-upq-year" href="#/university-pyq">
          <span class="mono-code">YEAR &amp; PROF-WISE</span>
          <h3>Browse by Year &amp; Subject</h3>
          <p>Find BAMS (UG) and MD/MS (PG) papers by professional year, subject, and session.</p>
          <span class="badge accent" data-upq-paper-badge>Filter papers →</span>
        </a>
      </div>
    </section>

    <section class="practice-section" aria-labelledby="sec-comp-title">
      <div class="practice-section-head">
        <h2 class="practice-section-title" id="sec-comp-title">Competitive Exams</h2>
        <p class="practice-section-sub">AIAPGET, UPSC &amp; State PSC entrance prep · answer keys included</p>
      </div>
      <div class="mode-grid" aria-label="Competitive exam practice modes">
        <button type="button" class="mode-card" id="mode-pyq">
          <span class="mono-code">PYQ</span>
          <h3>AIAPGET &amp; Entrance PYQs</h3>
          <p>Filter past questions by exam track and year (${years.length ? `${years[years.length - 1]}–${years[0]}` : 'curated set'}). Answer keys included.</p>
          <span class="badge accent">${questions.filter((q) => q.question_type === 'pyq' || q.year).length} items →</span>
        </button>

        <button type="button" class="mode-card" id="mode-mock">
          <span class="mono-code">MOCK</span>
          <h3>Timed Mock</h3>
          <p>Full timed exam simulation with review palette.</p>
          <span class="badge accent">${formatMarks(preset.correctMarks)} / ${formatMarks(preset.wrongMarks)} →</span>
        </button>

        <button type="button" class="mode-card" id="mode-micro">
          <span class="mono-code">CHAPTER</span>
          <h3>Chapter Quiz</h3>
          <p>Short quizzes linked directly to chapters you read.</p>
          <span class="mode-cta">Choose chapter →</span>
        </button>

        <button type="button" class="mode-card" id="mode-drill">
          <span class="mono-code">TOPIC</span>
          <h3>Topic Drill</h3>
          <p>Practice by treatise, subject, or review status.</p>
          <span class="badge accent">Configure →</span>
        </button>
      </div>
    </section>

    <section class="practice-section" aria-labelledby="sec-daily-title">
      <div class="practice-section-head">
        <h2 class="practice-section-title" id="sec-daily-title">Daily Drills &amp; Revision</h2>
        <p class="practice-section-sub">Build consistency with short sessions and spaced review</p>
      </div>
      <div class="mode-grid" aria-label="Daily drill and revision modes">
        <button type="button" class="mode-card" id="mode-sprint">
          <span class="mono-code">DAILY</span>
          <h3>Quick 10 &amp; Daily Sprint</h3>
          <p>Short focused session to keep your daily streak going.</p>
          <span class="badge accent">${streak.todayCount} today →</span>
        </button>

        <a class="mode-card" id="mode-bhashabench" href="#/bhashabench">
          <span class="mono-code">EN / HI</span>
          <h3>BhashaBench-Ayur Drills</h3>
          <p>English &amp; Hindi subject practice by topic and difficulty.</p>
          <span class="badge accent">Start drills →</span>
        </a>

        <button type="button" class="mode-card" id="mode-revision">
          <span class="mono-code">REVISION</span>
          <h3>Due for Review &amp; Mistakes</h3>
          <p>Revisit missed questions and items scheduled for review.</p>
          <span class="badge ${dueSr.length + activeMistakes.length > 0 ? 'accent' : ''}">${activeMistakes.length} mistakes · ${dueSr.length} due →</span>
        </button>
      </div>
    </section>

    ${practiseExtrasHtml({ questions, attempts, mistakes: activeMistakes, qBookmarks: settings.qBookmarks || [], streak, heatChapters: computeExamHeatMap(questions, { manifest }).chapters, examDate: settings.examDate })}

    <section class="qb-browse" id="qb-browse-section" aria-label="Browse question bank">
      <div class="qb-browse-head">
        <h2 class="qb-browse-title">Browse Question Bank</h2>
        <span class="mono-code" id="qb-browse-summary"></span>
      </div>
      <div class="qb-controls">
        <div class="qb-seg" role="tablist" aria-label="Group questions by">
          <button type="button" class="qb-seg-btn ${browseGroupBy === 'samhita' ? 'active' : ''}" data-qb-group-by="samhita" role="tab" aria-selected="${browseGroupBy === 'samhita'}">Saṃhitā</button>
          <button type="button" class="qb-seg-btn ${browseGroupBy === 'exam' ? 'active' : ''}" data-qb-group-by="exam" role="tab" aria-selected="${browseGroupBy === 'exam'}">Exam &amp; Year</button>
          <button type="button" class="qb-seg-btn ${browseGroupBy === 'subject' ? 'active' : ''}" data-qb-group-by="subject" role="tab" aria-selected="${browseGroupBy === 'subject'}">Subject</button>
        </div>
        <div class="qb-chip-row" role="group" aria-label="Filter by verse link status">
          <button type="button" class="qb-chip ${browseLinkFilter === 'all' ? 'active' : ''}" data-qb-link-filter="all" aria-pressed="${browseLinkFilter === 'all'}">All (${questions.length})</button>
          <button type="button" class="qb-chip ${browseLinkFilter === 'linked' ? 'active' : ''}" data-qb-link-filter="linked" aria-pressed="${browseLinkFilter === 'linked'}">Linked (${questions.filter(isQuestionLinked).length})</button>
          <button type="button" class="qb-chip ${browseLinkFilter === 'unlinked' ? 'active' : ''}" data-qb-link-filter="unlinked" aria-pressed="${browseLinkFilter === 'unlinked'}">Unlinked (${questions.length - questions.filter(isQuestionLinked).length})</button>
        </div>
      </div>
      <div class="qb-group-list" id="qb-group-list"></div>
    </section>

    <section class="hm-section" id="exam-heatmap-section" aria-label="Exam heat map">
      <div class="hm-head">
        <h2 class="qb-browse-title">Exam Heat Map</h2>
        <span class="badge accent" id="hm-unique-badge">Linked PYQs (unique)</span>
      </div>
      <p class="hm-note">Counts unique linked question IDs per chapter and verse (multi-link items never double-count inside a bucket). Reflects only linked PYQs — not total exam weight.</p>
      <div class="hm-filters">
        <div class="hm-filter-row" id="hm-exam-chips" role="group" aria-label="Filter heat map by exam"></div>
        <div class="hm-filter-row" id="hm-year-chips" role="group" aria-label="Filter heat map by year"></div>
      </div>
      <div class="hm-list" id="hm-chapter-list"></div>
    </section>

    <details class="info-details" style="margin-top:1.2rem;">
      <summary>
        <span>Offline question pack</span>
        <span class="badge">${questions.length} draft · ${activeMnemonics.length} mnemonics</span>
      </summary>
      <div class="info-details-body">
        <div class="row-between" style="flex-wrap:wrap;gap:0.75rem;">
          <p class="muted" style="margin:0;">Pack v${escapeHtml(qManifest.qbank_version)} · ${qManifest.shards.length} files · ${questions.length} questions (draft / AI-assisted)</p>
          <button type="button" class="btn sm primary" id="btn-cache-qbank">${ICONS.download} Cache Q-Bank Offline</button>
        </div>
      </div>
    </details>
  `;

  wireStatusStrip();

  // Wire Browse Question Bank (lazy accordions: zero .qb-row DOM nodes rendered while collapsed)
  const renderBrowseRowHtml = (q) => {
    const primaryRef = getPrimaryShlokaRef(q);
    const meta = getQuestionShardMeta(q);
    const examLabel = getExamDisplayLabel(meta?.exam || q.exam_tracks?.[0] || 'general');
    const yearLabel = q.year ? ` ${q.year}` : '';
    const refHash = primaryRef ? shlokaRefToHash(primaryRef, manifest) : null;
    const promptSnippet = q.prompt.length > 160 ? `${q.prompt.slice(0, 157)}…` : q.prompt;
    return `<article class="qb-row" data-qb-q="${escapeHtml(q.id)}">
      <div class="qb-row-head">
        <span class="shloka-ref">${escapeHtml(q.id)}</span>
        <div class="row" style="gap:0.35rem;flex-wrap:wrap;">
          <span class="badge">${escapeHtml(`${examLabel}${yearLabel}`)}</span>
          ${primaryRef ? `<span class="badge accent">${escapeHtml(primaryRef)}</span>` : `<span class="badge">Unlinked</span>`}
        </div>
      </div>
      <p class="qb-row-prompt">${escapeHtml(promptSnippet)}</p>
      <div class="qb-row-actions">
        ${refHash ? `<button type="button" class="btn primary sm" data-jump-ref="${escapeHtml(refHash)}" aria-label="Open ${escapeHtml(primaryRef)} — See source shloka">Open ${escapeHtml(primaryRef)}</button>` : ''}
        <button type="button" class="btn sm" data-qb-open-q="${escapeHtml(q.id)}">Practice Q</button>
        <button type="button" class="btn sm" data-qb-star-q="${escapeHtml(q.id)}" aria-label="Save question ${escapeHtml(q.id)}">${(settings.qBookmarks || []).includes(q.id) ? '★ Saved' : '☆ Save'}</button>
      </div>
    </article>`;
  };

  const renderBrowseGroups = () => {
    const listEl = document.getElementById('qb-group-list');
    const summaryEl = document.getElementById('qb-browse-summary');
    if (!listEl) return;

    const groups = groupQuestions(questions, {
      groupBy: browseGroupBy,
      linkFilter: browseLinkFilter,
      manifest,
    });
    const totalShown = groups.reduce((acc, g) => acc + g.count, 0);
    if (summaryEl) {
      summaryEl.textContent = `${groups.length} group(s) · ${totalShown} Qs`;
    }

    if (groups.length === 0) {
      listEl.innerHTML = `<div class="empty-state" style="padding:1.2rem;"><p style="margin:0;">No questions match this filter.</p></div>`;
      return;
    }

    const groupMap = new Map(groups.map((g) => [g.key, g]));
    listEl.innerHTML = groups
      .map(
        (g) => `<details class="qb-group" data-qb-group-key="${escapeHtml(g.key)}">
          <summary class="qb-group-summary">
            <span class="qb-group-meta">
              <span class="qb-group-name">${escapeHtml(g.title)}</span>
              <span class="qb-group-sub">${escapeHtml(g.subtitle)}</span>
            </span>
            <span class="qb-group-badges">
              ${g.linkedCount > 0 && browseGroupBy !== 'samhita' ? `<span class="badge accent">${g.linkedCount} linked</span>` : ''}
              <span class="badge">${g.count} Qs</span>
            </span>
          </summary>
          <div class="qb-group-body" data-qb-body="${escapeHtml(g.key)}" hidden></div>
        </details>`
      )
      .join('');

    const hydrateGroupBody = (key, limit) => {
      const grp = groupMap.get(key);
      const bodyEl = listEl.querySelector(`[data-qb-body="${CSS.escape ? CSS.escape(key) : key}"]`);
      if (!grp || !bodyEl) return;
      const slice = grp.items.slice(0, limit);
      const remaining = grp.items.length - slice.length;
      const eligibleCount = filterQuestions(grp.items, { excludeAiAssisted: settings.excludeAiAssisted }).length;

      bodyEl.hidden = false;
      bodyEl.innerHTML = `
        <div class="row-between" style="flex-wrap:wrap;gap:0.5rem;">
          <span class="mono-code">${slice.length} / ${grp.items.length} shown</span>
          <button type="button" class="btn primary sm" data-qb-start-group="${escapeHtml(key)}" ${eligibleCount === 0 ? 'disabled' : ''}>Practice group (${eligibleCount}) →</button>
        </div>
        ${slice.map(renderBrowseRowHtml).join('')}
        ${remaining > 0 ? `<button type="button" class="btn sm qb-load-more" data-qb-more="${escapeHtml(key)}" data-qb-limit="${limit + QB_PAGE_SIZE}">Show ${Math.min(QB_PAGE_SIZE, remaining)} more (${remaining} left)</button>` : ''}
      `;

      bodyEl.querySelectorAll('[data-jump-ref]').forEach((b) =>
        b.addEventListener('click', () => navigate(b.dataset.jumpRef))
      );
      bodyEl.querySelectorAll('[data-qb-open-q]').forEach((b) =>
        b.addEventListener('click', () => {
          const targetQ = grp.items.find((item) => item.id === b.dataset.qbOpenQ);
          if (!targetQ) return;
          startQuizSession({
            appEl,
            manifest,
            settings,
            navigate,
            openSheet,
            closeSheet,
            showToast,
            renderStatusStrip,
            wireStatusStrip,
            mode: 'drill',
            preset,
            questions: [targetQ],
            title: `${targetQ.id}`,
            timedMinutes: null,
          });
        })
      );
      bodyEl.querySelectorAll('[data-qb-star-q]').forEach((b) =>
        b.addEventListener('click', async () => {
          const id = b.dataset.qbStarQ;
          const cur = new Set(settings.qBookmarks || []);
          if (cur.has(id)) cur.delete(id); else cur.add(id);
          settings.qBookmarks = [...cur];
          await saveSetting('qBookmarks', settings.qBookmarks);
          b.textContent = cur.has(id) ? '★ Saved' : '☆ Save';
          showToast(cur.has(id) ? 'Saved to your questions.' : 'Removed from saved questions.');
        })
      );
      bodyEl.querySelector('[data-qb-start-group]')?.addEventListener('click', () => {
        const pool = filterQuestions(grp.items, { excludeAiAssisted: settings.excludeAiAssisted });
        if (pool.length === 0) {
          showToast('No eligible questions in this group.');
          return;
        }
        startQuizSession({
          appEl,
          manifest,
          settings,
          navigate,
          openSheet,
          closeSheet,
          showToast,
          renderStatusStrip,
          wireStatusStrip,
          mode: 'drill',
          preset,
          questions: pool,
          title: grp.title,
          timedMinutes: null,
        });
      });
      bodyEl.querySelector('[data-qb-more]')?.addEventListener('click', (ev) => {
        hydrateGroupBody(key, Number(ev.currentTarget.dataset.qbLimit) || limit + QB_PAGE_SIZE);
      });
    };

    listEl.querySelectorAll('details.qb-group').forEach((det) => {
      det.addEventListener('toggle', () => {
        if (!det.open) return;
        const key = det.dataset.qbGroupKey;
        const bodyEl = det.querySelector('[data-qb-body]');
        if (bodyEl && bodyEl.hidden) {
          hydrateGroupBody(key, QB_PAGE_SIZE);
        }
      });
    });
  };

  appEl.querySelectorAll('[data-qb-group-by]').forEach((btn) => {
    btn.addEventListener('click', () => {
      browseGroupBy = btn.dataset.qbGroupBy;
      appEl.querySelectorAll('[data-qb-group-by]').forEach((b) => {
        const active = b.dataset.qbGroupBy === browseGroupBy;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderBrowseGroups();
    });
  });

  appEl.querySelectorAll('[data-qb-link-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      browseLinkFilter = btn.dataset.qbLinkFilter;
      appEl.querySelectorAll('[data-qb-link-filter]').forEach((b) => {
        const active = b.dataset.qbLinkFilter === browseLinkFilter;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      renderBrowseGroups();
    });
  });

  renderBrowseGroups();

  // Wire Exam Heat Map (deduplicated unique question IDs per chapter/verse; exam + multi-year filters)
  const hmFacets = getAvailableHeatMapFacets(questions);
  const renderHeatMap = () => {
    const badgeEl = document.getElementById('hm-unique-badge');
    const examRow = document.getElementById('hm-exam-chips');
    const yearRow = document.getElementById('hm-year-chips');
    const listEl = document.getElementById('hm-chapter-list');
    if (!examRow || !yearRow || !listEl) return;

    const hm = computeExamHeatMap(questions, {
      exam: heatExamFilter,
      years: heatYearFilter,
      manifest,
    });

    if (badgeEl) {
      badgeEl.textContent = `Linked PYQs (unique): ${hm.linkedUniqueCount} / ${hm.totalQuestions}`;
    }

    const hasActiveFilter = heatExamFilter !== 'all' || heatYearFilter.size > 0;
    examRow.innerHTML = `
      <span class="hm-filter-label">Exam</span>
      <button type="button" class="hm-chip ${heatExamFilter === 'all' ? 'active' : ''}" data-hm-exam="all" aria-pressed="${heatExamFilter === 'all'}">All</button>
      ${hmFacets.exams
        .map(
          (ek) => `<button type="button" class="hm-chip ${heatExamFilter === ek ? 'active' : ''}" data-hm-exam="${escapeHtml(ek)}" aria-pressed="${heatExamFilter === ek}">${escapeHtml(getExamDisplayLabel(ek))}</button>`
        )
        .join('')}
      ${hasActiveFilter ? `<button type="button" class="btn ghost sm" id="hm-reset-filters" style="min-height:30px;padding:0.2rem 0.55rem;font-size:0.74rem;">Reset</button>` : ''}
    `;

    yearRow.innerHTML = `
      <span class="hm-filter-label">Year</span>
      ${hmFacets.years
        .map((yk) => {
          const active = heatYearFilter.has(yk);
          const label = yk === UNDATED_YEAR_KEY ? 'Undated' : yk;
          return `<button type="button" class="hm-chip ${active ? 'active' : ''}" data-hm-year="${escapeHtml(yk)}" aria-pressed="${active}">${escapeHtml(label)}</button>`;
        })
        .join('')}
    `;

    if (hm.chapters.length === 0) {
      listEl.innerHTML = `<div class="empty-state" style="padding:1.1rem;"><p style="margin:0;">No linked PYQs match this exam/year filter.</p></div>`;
    } else {
      const maxCount = Math.max(1, hm.chapters[0].count);
      const slice = hm.chapters.slice(0, heatShownChapters);
      const remaining = hm.chapters.length - slice.length;
      const chMap = new Map(slice.map((c) => [c.key, c]));

      listEl.innerHTML = `
        ${slice
          .map((ch) => {
            const pct = Math.max(6, Math.round((ch.count / maxCount) * 100));
            return `<details class="hm-row" data-hm-ch-key="${escapeHtml(ch.key)}">
              <summary class="hm-summary">
                <span class="hm-summary-top">
                  <span class="hm-ch-meta">
                    <span class="shloka-ref">${escapeHtml(ch.key)}</span>
                    <span class="hm-ch-title">${escapeHtml(ch.granthaTitle)} · ${escapeHtml(ch.sthanaTitle)}</span>
                  </span>
                  <span class="badge accent">${ch.count} unique</span>
                </span>
                <span class="hm-bar-track" aria-hidden="true"><span class="hm-bar-fill" style="width:${pct}%;"></span></span>
              </summary>
              <div class="hm-body" data-hm-ch-body="${escapeHtml(ch.key)}" hidden></div>
            </details>`;
          })
          .join('')}
        ${remaining > 0 ? `<button type="button" class="btn sm qb-load-more" id="hm-load-more">Show ${Math.min(HM_PAGE_SIZE, remaining)} more (${remaining} left)</button>` : ''}
      `;

      listEl.querySelectorAll('details.hm-row').forEach((det) => {
        det.addEventListener('toggle', () => {
          if (!det.open) return;
          const chKey = det.dataset.hmChKey;
          const ch = chMap.get(chKey);
          const bodyEl = det.querySelector('[data-hm-ch-body]');
          if (!ch || !bodyEl || !bodyEl.hidden) return;
          const eligibleCount = filterQuestions(ch.items, { excludeAiAssisted: settings.excludeAiAssisted }).length;
          bodyEl.hidden = false;
          bodyEl.innerHTML = `
            <div class="row-between" style="flex-wrap:wrap;gap:0.4rem;">
              <span class="mono-code">${ch.verseCount} linked verse(s) · ${ch.count} unique PYQ(s)</span>
              <button type="button" class="btn sm primary" data-hm-practice-ch="${escapeHtml(chKey)}" ${eligibleCount === 0 ? 'disabled' : ''}>Practice chapter (${eligibleCount}) →</button>
            </div>
            ${ch.verses
              .map((v) => {
                const h = shlokaRefToHash(v.ref, manifest);
                return `<div class="hm-verse-row">
                  <div class="row" style="gap:0.4rem;">
                    <span class="shloka-ref">${escapeHtml(v.ref)}</span>
                    <span class="badge">${v.count} unique</span>
                  </div>
                  ${h ? `<button type="button" class="btn sm" data-jump-ref="${escapeHtml(h)}" aria-label="Open ${escapeHtml(v.ref)} — See source shloka">Open ${escapeHtml(v.ref)}</button>` : ''}
                </div>`;
              })
              .join('')}
          `;
          bodyEl.querySelectorAll('[data-jump-ref]').forEach((b) =>
            b.addEventListener('click', () => navigate(b.dataset.jumpRef))
          );
          bodyEl.querySelector('[data-hm-practice-ch]')?.addEventListener('click', () => {
            const pool = filterQuestions(ch.items, { excludeAiAssisted: settings.excludeAiAssisted });
            if (pool.length === 0) {
              showToast('No eligible questions in this chapter.');
              return;
            }
            startQuizSession({
              appEl,
              manifest,
              settings,
              navigate,
              openSheet,
              closeSheet,
              showToast,
              renderStatusStrip,
              wireStatusStrip,
              mode: 'micro',
              preset,
              questions: pool,
              title: `${ch.key} (${pool.length} Qs)`,
              timedMinutes: null,
            });
          });
        });
      });

      document.getElementById('hm-load-more')?.addEventListener('click', () => {
        heatShownChapters += HM_PAGE_SIZE;
        renderHeatMap();
      });
    }

    examRow.querySelectorAll('[data-hm-exam]').forEach((b) => {
      b.addEventListener('click', () => {
        heatExamFilter = b.dataset.hmExam;
        heatShownChapters = HM_PAGE_SIZE;
        renderHeatMap();
      });
    });

    yearRow.querySelectorAll('[data-hm-year]').forEach((b) => {
      b.addEventListener('click', () => {
        const yk = b.dataset.hmYear;
        if (heatYearFilter.has(yk)) heatYearFilter.delete(yk);
        else heatYearFilter.add(yk);
        heatShownChapters = HM_PAGE_SIZE;
        renderHeatMap();
      });
    });

    document.getElementById('hm-reset-filters')?.addEventListener('click', () => {
      heatExamFilter = 'all';
      heatYearFilter.clear();
      heatShownChapters = HM_PAGE_SIZE;
      renderHeatMap();
    });
  };

  renderHeatMap();

  document.getElementById('dash-continue')?.addEventListener('click', () => navigate(continueReading?.hash || '#/read/charaka/sutrasthana/1'));
  document.getElementById('dash-daily')?.addEventListener('click', () => document.getElementById('mode-sprint')?.click());
  document.getElementById('dash-weak')?.addEventListener('click', () => document.getElementById('mode-revision')?.click());

  document.getElementById('btn-resume-mock')?.addEventListener('click', () => {
    if (!activeMock) return;
    startQuizSession({
      appEl,
      manifest,
      settings,
      navigate,
      openSheet,
      closeSheet,
      showToast,
      renderStatusStrip,
      wireStatusStrip,
      mode: 'mock',
      preset: activeMock.preset || preset,
      questions: activeMock.responses.map((r) => r.question),
      title: activeMock.title || 'Timed Mock',
      timedMinutes: null,
      resumeState: activeMock,
    });
  });

  document.getElementById('btn-discard-mock')?.addEventListener('click', () => {
    const answeredCount = Array.isArray(activeMock?.responses)
      ? activeMock.responses.filter((r) => r.selectedIndex !== null).length
      : 0;
    const totalCount = Array.isArray(activeMock?.responses) ? activeMock.responses.length : 0;
    openSheet(
      'Discard Active Mock?',
      `<p style="margin-top:0;font-size:0.9rem;line-height:1.55;color:var(--ink-secondary);">Discard <strong>${escapeHtml(activeMock?.title || 'Timed Mock')}</strong> (${answeredCount} / ${totalCount} answered) and its saved progress?</p>
       <div class="row" style="justify-content:flex-end;gap:0.5rem;">
         <button type="button" class="btn sm" id="btn-discard-mock-cancel">Keep Mock</button>
         <button type="button" class="btn primary sm" id="btn-discard-mock-confirm">Discard Mock</button>
       </div>`
    );
    document.getElementById('btn-discard-mock-cancel')?.addEventListener('click', () => closeSheet());
    document.getElementById('btn-discard-mock-confirm')?.addEventListener('click', async () => {
      closeSheet();
      await clearActiveMockSession();
      showToast('Discarded active mock session.');
      renderPracticeHub({ appEl, manifest, settings, navigate, openSheet, closeSheet, showToast, renderStatusStrip, wireStatusStrip, continueReading });
    });
  });

  appEl.querySelectorAll('[data-exam-preset]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      settings.examTrack = btn.dataset.examPreset;
      await saveSetting('examTrack', settings.examTrack);
      renderPracticeHub({ appEl, manifest, settings, navigate, openSheet, closeSheet, showToast, renderStatusStrip, wireStatusStrip, continueReading });
    });
  });

  document.getElementById('inp-exam-date')?.addEventListener('change', async (e) => {
    settings.examDate = e.target.value || null;
    await saveSetting('examDate', settings.examDate);
    showToast(settings.examDate ? `Revision will finish by ${settings.examDate}.` : 'Cleared target exam date.');
  });

  document.getElementById('chk-exclude-ai')?.addEventListener('change', async (e) => {
    settings.excludeAiAssisted = e.target.checked;
    await saveSetting('excludeAiAssisted', settings.excludeAiAssisted);
    renderPracticeHub({ appEl, manifest, settings, navigate, openSheet, closeSheet, showToast, renderStatusStrip, wireStatusStrip, continueReading });
  });

  document.getElementById('btn-edit-rules')?.addEventListener('click', () => {
    openSheet(
      `Edit Scoring Rules · ${preset.label}`,
      `<p style="font-size:0.83rem;color:var(--ink-muted);margin-top:0;line-height:1.5;">Stored locally in IndexedDB and snapshotted onto every attempt. Use negative values for deductions (e.g. <code>-0.3333</code> for 1/3 off 1 mark).</p>
       <div class="filter-grid">
         <div class="filter-field">
           <label for="rule-correct">Correct Marks (+)</label>
           <input id="rule-correct" class="filter-select" type="number" step="0.25" min="0.25" value="${preset.correctMarks}" />
         </div>
         <div class="filter-field">
           <label for="rule-wrong">Wrong Marks (−)</label>
           <input id="rule-wrong" class="filter-select" type="number" step="0.01" max="0" value="${Number(preset.wrongMarks.toFixed(4))}" />
         </div>
         <div class="filter-field">
           <label for="rule-count">Default Qs</label>
           <input id="rule-count" class="filter-select" type="number" min="1" value="${preset.defaultCount}" />
         </div>
         <div class="filter-field">
           <label for="rule-mins">Duration (min)</label>
           <input id="rule-mins" class="filter-select" type="number" min="1" value="${preset.durationMin}" />
         </div>
       </div>
       <div class="filter-field" style="margin-bottom:0.65rem;">
         <label for="rule-source">Official Notice / Source</label>
         <input id="rule-source" class="filter-select" type="text" value="${escapeHtml(preset.source)}" />
       </div>
       <div class="filter-field" style="margin-bottom:0.75rem;">
         <label for="rule-year">Notice Year (optional)</label>
         <input id="rule-year" class="filter-select" type="number" min="1980" max="2100" value="${preset.year ?? ''}" placeholder="e.g. 2025" />
       </div>
       <label class="row" style="font-size:0.84rem;margin-bottom:1rem;cursor:pointer;">
         <input type="checkbox" id="rule-confirmed" ${preset.confirmed ? 'checked' : ''} style="accent-color:var(--accent);" />
         <span>Verified against official notice</span>
       </label>
       <div class="row-between">
         <button type="button" class="btn ghost sm" id="rule-reset">Reset Default</button>
         <button type="button" class="btn primary" id="rule-save">Save Rules</button>
       </div>`
    );
    document.getElementById('rule-reset')?.addEventListener('click', async () => {
      const next = { ...(settings.examRulesOverrides || {}) };
      delete next[presetKey];
      settings.examRulesOverrides = next;
      await saveSetting('examRulesOverrides', next);
      closeSheet();
      showToast(`Reset ${preset.label} rules to default.`);
      renderPracticeHub({ appEl, manifest, settings, navigate, openSheet, closeSheet, showToast, renderStatusStrip, wireStatusStrip, continueReading });
    });
    document.getElementById('rule-save')?.addEventListener('click', async () => {
      const c = Number.parseFloat(document.getElementById('rule-correct').value);
      const w = Number.parseFloat(document.getElementById('rule-wrong').value);
      const cnt = Number.parseInt(document.getElementById('rule-count').value, 10);
      const mins = Number.parseInt(document.getElementById('rule-mins').value, 10);
      if (!Number.isFinite(c) || c <= 0 || !Number.isFinite(w) || w > 0 || !Number.isInteger(cnt) || cnt < 1 || !Number.isInteger(mins) || mins < 1) {
        showToast('Enter valid marks (+ / −), count, and duration.');
        return;
      }
      const next = {
        ...(settings.examRulesOverrides || {}),
        [presetKey]: {
          correctMarks: c,
          wrongMarks: w,
          skipMarks: 0,
          defaultCount: cnt,
          durationMin: mins,
          source: document.getElementById('rule-source').value.trim(),
          year: document.getElementById('rule-year').value.trim() || null,
          confirmed: document.getElementById('rule-confirmed').checked,
        },
      };
      settings.examRulesOverrides = next;
      await saveSetting('examRulesOverrides', next);
      closeSheet();
      showToast(`Saved ${preset.label} scoring rules.`);
      renderPracticeHub({ appEl, manifest, settings, navigate, openSheet, closeSheet, showToast, renderStatusStrip, wireStatusStrip, continueReading });
    });
  });

  document.getElementById('btn-cache-qbank')?.addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    btn.disabled = true;
    const res = await cacheQBankOffline();
    btn.textContent = `Cached ${res.cached}/${res.total}`;
    showToast(`Cached ${res.cached} Q-Bank shard(s) offline.`);
    if (res.cached > 0 && (qIsPartial || !allQuestionsComplete)) {
      allQuestionsComplete = false;
      allQuestionsCache = [];
      if (isActive()) {
        renderPracticeHub({ appEl, manifest, settings, navigate, openSheet, closeSheet, showToast, renderStatusStrip, wireStatusStrip, continueReading, isActive });
      }
    }
  });

  const launchArgs = { appEl, manifest, settings, navigate, openSheet, closeSheet, showToast, renderStatusStrip, wireStatusStrip };
  wirePractiseExtras({
    questions, attempts, mistakes: activeMistakes, settings, saveSetting, streak,
    heatChapters: computeExamHeatMap(questions, { manifest }).chapters,
    openSheet, closeSheet, showToast,
    launch: ({ questions: qs, title, timedMinutes, mode }) =>
      startQuizSession({ ...launchArgs, mode, preset, questions: qs, title, timedMinutes }),
    jumpToRef: (ref) => { const h = shlokaRefToHash(ref, manifest); if (h) navigate(h); },
  });

  // 1. Chapter Micro-Quiz picker
  document.getElementById('mode-micro')?.addEventListener('click', () => {
    const opts = [];
    for (const g of manifest.granthas) {
      for (const st of g.sthanas) {
        for (const ch of st.chapters) {
          const count = filterQuestions(questions, { grantha: g.id, sthana: st.id, adhyaya: ch.adhyaya }).length;
          if (count > 0) {
            opts.push({ g, st, ch, count });
          }
        }
      }
    }
    openSheet(
      'Chapter Micro-Quiz',
      opts
        .map(
          (o) => `<button type="button" class="chapter-row" style="width:100%;margin-bottom:0.5rem;" data-micro-pick="${o.g.id}|${o.st.id}|${o.ch.adhyaya}">
            <span class="chapter-num">${o.g.code}</span>
            <div class="chapter-info">
              <div class="chapter-title-en">${escapeHtml(o.ch.title_en)}</div>
              <div style="font-family:var(--font-mono);font-size:0.7rem;color:var(--ink-muted);">${escapeHtml(o.st.title_en)} · Ch. ${o.ch.adhyaya}</div>
            </div>
            <span class="badge accent">${o.count} Qs</span>
          </button>`
        )
        .join('')
    );
    document.querySelectorAll('[data-micro-pick]').forEach((b) => {
      b.addEventListener('click', () => {
        const [gId, sId, ad] = b.dataset.microPick.split('|');
        closeSheet();
        const pool = filterQuestions(questions, {
          grantha: gId,
          sthana: sId,
          adhyaya: Number(ad),
          excludeAiAssisted: settings.excludeAiAssisted,
        });
        startQuizSession({
          ...launchArgs,
          mode: 'micro',
          preset,
          questions: pool,
          title: `${gId.toUpperCase()} · Ch. ${ad}`,
          timedMinutes: null,
        });
      });
    });
  });

  // 2. Topic / Sthana / Subject Drill configurator
  document.getElementById('mode-drill')?.addEventListener('click', () => {
    const granthaOptions = (manifest?.granthas?.length
      ? manifest.granthas
      : [
          { id: 'charaka', title_en: 'Charaka Samhita' },
          { id: 'sushruta', title_en: 'Sushruta Samhita' },
          { id: 'ashtanga-hridaya', title_en: 'Ashtanga Hridaya' },
          { id: 'ashtanga-sangraha', title_en: 'Ashtanga Sangraha' },
          { id: 'kashyapa', title_en: 'Kashyapa Samhita' },
        ])
      .map((g) => `<option value="${escapeHtml(g.id)}">${escapeHtml(g.title_en)}</option>`)
      .join('');
    openSheet(
      'Configure Topic / Subject Drill',
      `<div class="filter-grid">
         <div class="filter-field">
           <label for="f-grantha">Samhita</label>
           <select id="f-grantha" class="filter-select">
             <option value="ALL">All Samhitas</option>
             ${granthaOptions}
           </select>
         </div>
         <div class="filter-field">
           <label for="f-subject">Subject</label>
           <select id="f-subject" class="filter-select">
             <option value="ALL">All Subjects</option>
             ${subjects.map((s) => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join('')}
           </select>
         </div>
         <div class="filter-field">
           <label for="f-type">Question Type</label>
           <select id="f-type" class="filter-select">
             <option value="ALL">All Types</option>
             <option value="direct_ref">Direct Ref</option>
             <option value="assertion_reason">Assertion-Reason</option>
             <option value="match_pairs">Match Pairs</option>
             <option value="clinical_case">Clinical Case</option>
             <option value="pyq">PYQ</option>
           </select>
         </div>
         <div class="filter-field">
           <label for="f-psc">State PSC Tag</label>
           <select id="f-psc" class="filter-select">
             <option value="ALL">Any</option>
             ${pscTags.map((t) => `<option value="${escapeHtml(t)}">${escapeHtml(t)}</option>`).join('')}
           </select>
         </div>
       </div>
       <label class="row" style="font-size:0.86rem;margin:0.5rem 0 1rem;cursor:pointer;">
         <input type="checkbox" id="f-no-ai" ${settings.excludeAiAssisted ? 'checked' : ''} style="accent-color:var(--accent);" />
         <span>Exclude <code>ai_assisted</code> items</span>
       </label>
       <button type="button" class="btn primary" id="btn-start-drill" style="width:100%;">Start Drill</button>`
    );
    document.getElementById('btn-start-drill')?.addEventListener('click', () => {
      const pool = filterQuestions(questions, {
        grantha: document.getElementById('f-grantha').value,
        subject: document.getElementById('f-subject').value,
        questionType: document.getElementById('f-type').value,
        statePscTag: document.getElementById('f-psc').value,
        excludeAiAssisted: document.getElementById('f-no-ai').checked,
      });
      if (pool.length === 0) {
        showToast('No questions match those filters.');
        return;
      }
      closeSheet();
      startQuizSession({
        ...launchArgs,
        mode: 'drill',
        preset,
        questions: shuffleList(pool),
        title: `${preset.label} Drill`,
        timedMinutes: null,
      });
    });
  });

  // Hydrate dynamic University PYQ manifest counts into the UG/PG section cards.
  fetch('./data/university-pyq/manifest.json', { cache: 'no-cache' })
    .then((r) => (r.ok ? r.json() : null))
    .then((upq) => {
      if (!isActive() || !upq?.totals) return;
      const u = Number(upq.totals.universities || 0);
      const p = Number(upq.totals.papers || 0);
      const q = Number(upq.totals.questions || 0);
      const summary = appEl.querySelector('[data-upq-practice-summary]');
      if (summary && u && p) {
        summary.textContent = `BAMS (UG) & MD/MS (PG) · ${u} universities · ${p.toLocaleString()} papers${q ? ` · ${q.toLocaleString()} questions` : ''}`;
      }
      const uniBadge = appEl.querySelector('[data-upq-uni-badge]');
      if (uniBadge && u) uniBadge.textContent = `${u} universities →`;
      const paperBadge = appEl.querySelector('[data-upq-paper-badge]');
      if (paperBadge && p) paperBadge.textContent = `${p.toLocaleString()} papers →`;
    })
    .catch(() => {});

  // 3. PYQ Sets
  document.getElementById('mode-pyq')?.addEventListener('click', () => {
    openSheet(
      'PYQ Sets (Starter Tagged Drafts)',
      `<div class="filter-grid">
         <div class="filter-field">
           <label for="pyq-track">Exam Track</label>
           <select id="pyq-track" class="filter-select">
             <option value="ALL">All Exams</option>
             <option value="AIAPGET" ${presetKey === 'AIAPGET' ? 'selected' : ''}>AIAPGET</option>
             <option value="UPSC" ${presetKey === 'UPSC' ? 'selected' : ''}>UPSC MO</option>
             <option value="STATE_PSC" ${presetKey === 'STATE_PSC' ? 'selected' : ''}>State PSC</option>
             <option value="UGC_NET" ${presetKey === 'UGC_NET' ? 'selected' : ''}>UGC NET</option>
             <option value="BHU_RET" ${presetKey === 'BHU_RET' ? 'selected' : ''}>BHU RET</option>
           </select>
         </div>
         <div class="filter-field">
           <label for="pyq-year">Year</label>
           <select id="pyq-year" class="filter-select">
             <option value="ALL">All Years</option>
             ${years.map((y) => `<option value="${y}">${y}</option>`).join('')}
           </select>
         </div>
       </div>
       <p style="font-size:0.8rem;color:var(--ink-muted);margin:0 0 1rem;">Starter PYQ year tags are marked <code>draft</code> pending official paper verification.</p>
       <button type="button" class="btn primary" id="btn-start-pyq" style="width:100%;">Start PYQ Set</button>`
    );
    document.getElementById('btn-start-pyq')?.addEventListener('click', () => {
      const pool = filterQuestions(questions, {
        examTrack: document.getElementById('pyq-track').value,
        year: document.getElementById('pyq-year').value,
        onlyPyq: true,
        excludeAiAssisted: settings.excludeAiAssisted,
      });
      if (pool.length === 0) {
        showToast('No PYQ items match that track/year.');
        return;
      }
      closeSheet();
      startQuizSession({
        ...launchArgs,
        mode: 'pyq',
        preset,
        questions: pool,
        title: 'PYQ Set',
        timedMinutes: null,
      });
    });
  });

  // 4. Daily Sprint (20–50 Qs)
  document.getElementById('mode-sprint')?.addEventListener('click', () => {
    openSheet(
      'Daily Sprint',
      `<p style="font-size:0.86rem;color:var(--ink-secondary);margin-top:0;">Build daily accuracy and streak. Starter pool has ${questions.length} items — sprints cap cleanly to available questions.</p>
       <div class="row">
         ${[20, 30, 50]
           .map((n) => `<button type="button" class="btn primary" data-sprint-n="${n}">${n} Questions</button>`)
           .join('')}
       </div>`
    );
    document.querySelectorAll('[data-sprint-n]').forEach((b) => {
      b.addEventListener('click', () => {
        const targetN = Number(b.dataset.sprintN);
        const filtered = filterQuestions(questions, {
          excludeAiAssisted: settings.excludeAiAssisted,
        });
        const pool = shuffleList(filtered).slice(0, targetN);
        if (pool.length === 0) {
          showToast('No questions available in pool.');
          return;
        }
        closeSheet();
        startQuizSession({
          ...launchArgs,
          mode: 'sprint',
          preset,
          questions: pool,
          title: `Daily Sprint (${pool.length}/${targetN})`,
          timedMinutes: null,
        });
      });
    });
  });

  // 5. Timed Mock Test
  document.getElementById('mode-mock')?.addEventListener('click', () => {
    const previewPool = filterQuestions(questions, {
      examTrack: presetKey,
      excludeAiAssisted: settings.excludeAiAssisted,
    });
    const previewSel = selectMockQuestions(previewPool.length > 0 ? previewPool : filterQuestions(questions, { excludeAiAssisted: settings.excludeAiAssisted }), preset.defaultCount);
    openSheet(
      `Timed Mock Test · ${preset.label}`,
      `<p style="font-size:0.85rem;color:var(--ink-secondary);margin-top:0;line-height:1.55;"><strong>${escapeHtml(preset.label)}</strong> scoring: <strong>${formatMarks(preset.correctMarks)}</strong> correct, <strong>${formatMarks(preset.wrongMarks)}</strong> wrong, <strong>${preset.skipMarks}</strong> skipped. ${preset.confirmed ? '' : '<span class="badge draft">Unconfirmed notice</span>'} ${previewSel.isUnverifiedPractice ? '<span class="badge draft">unverified practice</span>' : ''} Prefers verified items and excludes disputed/retired questions.</p>
       <div class="filter-grid">
         <div class="filter-field">
           <label for="mock-count">Target Questions</label>
           <select id="mock-count" class="filter-select">
             <option value="${preset.defaultCount}" selected>${preset.defaultCount} Qs (Preset default)</option>
             <option value="20">20 Qs (Quick Mock)</option>
             <option value="10">10 Qs (Starter Sample)</option>
           </select>
         </div>
         <div class="filter-field">
           <label for="mock-mins">Duration (Minutes)</label>
           <select id="mock-mins" class="filter-select">
             <option value="${preset.durationMin}" selected>${preset.durationMin} min (Preset default)</option>
             <option value="20">20 min</option>
             <option value="10">10 min</option>
           </select>
         </div>
       </div>
       <button type="button" class="btn primary" id="btn-start-mock" style="width:100%;margin-top:0.5rem;">Start Timed Mock</button>`
    );
    document.getElementById('btn-start-mock')?.addEventListener('click', async () => {
      const targetN = Number(document.getElementById('mock-count').value);
      const mins = Number(document.getElementById('mock-mins').value);
      const basePool = filterQuestions(questions, {
        examTrack: presetKey,
        excludeAiAssisted: settings.excludeAiAssisted,
      });
      const fallbackPool = filterQuestions(questions, { excludeAiAssisted: settings.excludeAiAssisted });
      const chosen = selectMockQuestions(basePool.length > 0 ? basePool : fallbackPool, targetN);
      if (chosen.questions.length === 0) {
        showToast('No eligible questions available for this mock.');
        return;
      }

      const launchNewMock = () => {
        closeSheet();
        startQuizSession({
          ...launchArgs,
          mode: 'mock',
          preset,
          questions: chosen.questions,
          title: `${preset.label} Mock (${chosen.questions.length} Qs)`,
          timedMinutes: mins,
          isUnverifiedPractice: chosen.isUnverifiedPractice,
        });
      };

      const existingMock = await loadActiveMockSession();
      if (existingMock && Array.isArray(existingMock.responses) && existingMock.responses.length > 0) {
        const answeredCount = existingMock.responses.filter((resp) => resp.selectedIndex !== null).length;
        const totalCount = existingMock.responses.length;
        openSheet(
          'Replace Active Mock?',
          `<p style="margin-top:0;font-size:0.9rem;line-height:1.55;color:var(--ink-secondary);">You have an unfinished mock session saved locally: <strong>${escapeHtml(existingMock.title || 'Timed Mock')}</strong> (${answeredCount} / ${totalCount} answered). Starting a new mock will discard that unfinished session.</p>
           <div class="row" style="justify-content:flex-end;gap:0.5rem;">
             <button type="button" class="btn sm" id="btn-replace-mock-cancel">Keep Current Mock</button>
             <button type="button" class="btn primary sm" id="btn-replace-mock-confirm">Replace &amp; Start</button>
           </div>`
        );
        document.getElementById('btn-replace-mock-cancel')?.addEventListener('click', () => closeSheet());
        document.getElementById('btn-replace-mock-confirm')?.addEventListener('click', launchNewMock);
        return;
      }

      launchNewMock();
    });
  });

  // Mistake Bank & revision-due queue
  document.getElementById('mode-revision')?.addEventListener('click', () => {
    renderMistakeAndSrView(launchArgs, questions, mistakes, dueSr);
  });
}

export async function launchChapterMicroQuiz(launchArgs, grantha, sthana, adhyaya, shlokaIds = []) {
  const { questions } = await ensureQuestions();
  const preset = resolveExamPreset(launchArgs.settings.examTrack, launchArgs.settings.examRulesOverrides);
  const refSet = new Set(shlokaIds);
  let pool = filterQuestions(questions, {
    grantha,
    sthana,
    adhyaya,
    allowedShlokaRefs: refSet.size > 0 ? refSet : undefined,
    excludeAiAssisted: launchArgs.settings.excludeAiAssisted,
  });
  if (pool.length === 0) {
    pool = filterQuestions(questions, { grantha, sthana, adhyaya });
  }
  if (pool.length === 0) {
    launchArgs.showToast('No Q-Bank questions linked to this chapter yet.');
    return;
  }
  startQuizSession({
    ...launchArgs,
    mode: 'micro',
    preset,
    questions: pool,
    title: `Micro-Quiz · Ch. ${adhyaya}`,
    timedMinutes: null,
  });
}

function renderMistakeAndSrView(launchArgs, allQuestions, mistakes, dueSr) {
  window.scrollTo({ top: 0, behavior: 'instant' });
  const { appEl, navigate, showToast } = launchArgs;
  const qMap = new Map(allQuestions.map((q) => [q.id, q]));
  const active = mistakes.filter((m) => m.status === 'active');
  const mastered = mistakes.filter((m) => m.status === 'mastered');
  const preset = resolveExamPreset(launchArgs.settings.examTrack, launchArgs.settings.examRulesOverrides);

  appEl.innerHTML = `
    <nav class="breadcrumb">
      <button type="button" id="back-practice">Practice Hub</button>
      <span>/</span>
      <span>Mistakes &amp; revision due</span>
    </nav>
    <section class="library-hero">
      <p class="eyebrow">Revision &amp; error log</p>
      <h1 class="page-title">Revision Queue</h1>
      <div class="row" style="margin-top:0.85rem;">
        <button type="button" class="btn primary sm" id="btn-run-sr" ${dueSr.length === 0 ? 'disabled' : ''}>Review revision due (${dueSr.length})</button>
        <button type="button" class="btn sm" id="btn-run-mistakes" ${active.length === 0 ? 'disabled' : ''}>Retry Active Mistakes (${active.length})</button>
      </div>
    </section>

    <h2 style="font-family:var(--font-serif);font-size:1.15rem;margin:0 0 0.75rem;">Active Mistakes (${active.length})</h2>
    ${
      active.length === 0
        ? `<div class="empty-state" style="padding:1.6rem;margin-bottom:1.25rem;"><p>No active mistakes yet. Wrong answers during practice land here automatically.</p></div>`
        : active
            .map((m) => {
              const q = qMap.get(m.question_id);
              return `<div class="mistake-row">
                <div class="row-between">
                  <span class="shloka-ref">${escapeHtml(m.question_id)}</span>
                  <span class="badge accent">Wrong ×${m.wrong_count || 1}</span>
                </div>
                <p style="margin:0.4rem 0 0.65rem;font-size:0.9rem;line-height:1.5;">${escapeHtml(q?.prompt || 'Question not in loaded shards')}</p>
                <div class="row">
                  <button type="button" class="btn sm" data-mark-mastered="${escapeHtml(m.question_id)}">Mark Mastered</button>
                  ${sourceShlokaButtonsHtml(q || m, launchArgs.manifest, { primary: false })}
                </div>
              </div>`;
            })
            .join('')
    }

    <h2 style="font-family:var(--font-serif);font-size:1.15rem;margin:1.2rem 0 0.75rem;">Mastered (${mastered.length})</h2>
    ${
      mastered.length === 0
        ? `<p style="font-size:0.86rem;color:var(--ink-muted);">Corrected mistakes move here automatically.</p>`
        : mastered
            .map(
              (m) => `<div class="mistake-row" style="opacity:0.8;">
                <div class="row-between">
                  <span class="shloka-ref">${escapeHtml(m.question_id)}</span>
                  <button type="button" class="btn ghost sm" data-mark-active="${escapeHtml(m.question_id)}">Move back to active</button>
                </div>
              </div>`
            )
            .join('')
    }
  `;

  document.getElementById('back-practice')?.addEventListener('click', () => renderPracticeHub(launchArgs));
  document.getElementById('btn-run-sr')?.addEventListener('click', () => {
    const ids = new Set(dueSr.map((d) => d.question_id));
    const pool = allQuestions.filter((q) => ids.has(q.id));
    if (pool.length === 0) return;
    startQuizSession({ ...launchArgs, mode: 'sr', preset, questions: pool, title: 'Revision due', timedMinutes: null });
  });
  document.getElementById('btn-run-mistakes')?.addEventListener('click', () => {
    const ids = new Set(active.map((m) => m.question_id));
    const pool = allQuestions.filter((q) => ids.has(q.id));
    if (pool.length === 0) return;
    startQuizSession({ ...launchArgs, mode: 'mistakes', preset, questions: pool, title: 'Mistake Retry', timedMinutes: null });
  });
  appEl.querySelectorAll('[data-mark-mastered]').forEach((b) => {
    b.addEventListener('click', async () => {
      await setMistakeStatus(b.dataset.markMastered, 'mastered');
      showToast('Moved to Mastered.');
      const next = await getAll('mistake_bank');
      renderMistakeAndSrView(launchArgs, allQuestions, next, await getDueSrItems());
    });
  });
  appEl.querySelectorAll('[data-mark-active]').forEach((b) => {
    b.addEventListener('click', async () => {
      await setMistakeStatus(b.dataset.markActive, 'active');
      showToast('Moved back to Active Mistakes.');
      const next = await getAll('mistake_bank');
      renderMistakeAndSrView(launchArgs, allQuestions, next, await getDueSrItems());
    });
  });
  appEl.querySelectorAll('[data-jump-ref]').forEach((b) => {
    b.addEventListener('click', () => navigate(b.dataset.jumpRef));
  });
}

/**
 * Commit all mock responses to attempt_history (idempotently by session/question ID)
 * BEFORE clearing the saved active_mock_session so a crash/error mid-write never
 * loses completed answers.
 */
export async function commitMockSessionResults(
  { sessionId, responses, preset, mode = 'mock', examDate = null },
  {
    recordAttemptFn = recordAttempt,
    clearActiveMockSessionFn = clearActiveMockSession,
  } = {}
) {
  const ruleSnap = snapshotScoringRule(preset);
  for (const r of responses) {
    const { delta } = scoreAnswer(r.selectedIndex, r.question.correct_index, preset);
    await recordAttemptFn({
      attemptId: `${sessionId}::${r.question.id}`,
      question: r.question,
      selectedIndex: r.selectedIndex,
      marksDelta: delta,
      examMode: mode,
      examTrack: preset.id,
      scoringRule: ruleSnap,
      timeMs: r.timeMs,
      markedForReview: r.markedForReview,
      examDate,
    });
  }
  await clearActiveMockSessionFn();
}

/* ---- Active Quiz / Mock Test Session ---- */
async function startQuizSession(ctx) {
  stopTimer();
  window.scrollTo({ top: 0, behavior: 'instant' });
  const { appEl, questions, mode, preset, title, timedMinutes, resumeState, navigate, openSheet, closeSheet, showToast } = ctx;
  const isMock = mode === 'mock';
  const nowStart = Date.now();
  const endAtMs = resumeState?.end_at ?? (timedMinutes ? nowStart + timedMinutes * 60 * 1000 : null);
  const session = {
    sessionId: resumeState?.session_id || `M.${nowStart}.${Math.random().toString(36).slice(2, 8)}`,
    startedAt: resumeState?.started_at || nowStart,
    endAtMs,
    idx: resumeState?.idx ?? 0,
    responses: resumeState?.responses
      ? resumeState.responses.map((r) => ({ ...r }))
      : questions.map((q) => ({
          question: shuffleQuestionOptions(q),
          selectedIndex: null,
          markedForReview: false,
          submitted: false,
          reviewEventId: null,
          ratedQuality: null,
          timeMs: 0,
        })),
    qStartMs: nowStart,
    remainingMs: endAtMs !== null ? computeRemainingMs(endAtMs, nowStart) : null,
    showPalette: resumeState?.showPalette ?? isMock,
    finished: false,
  };

  const persistMockSession = async () => {
    if (!isMock || session.finished) return;
    await saveActiveMockSession({
      session_id: session.sessionId,
      mode,
      title,
      preset: snapshotScoringRule(preset),
      started_at: session.startedAt,
      end_at: session.endAtMs,
      idx: session.idx,
      showPalette: session.showPalette,
      responses: session.responses,
    });
  };

  if (isMock && !resumeState) {
    await persistMockSession();
  }

  const mnemonicsList = (await getAll('mnemonics')).filter(isActiveRecord);
  const mnemonicsMap = new Map(mnemonicsList.map((m) => [m.id, m]));

  const commitQuestionTime = () => {
    const now = Date.now();
    session.responses[session.idx].timeMs += Math.max(0, now - session.qStartMs);
    session.qStartMs = now;
  };

  const finishSession = async () => {
    if (session.finished) return;
    stopTimer();
    window.scrollTo({ top: 0, behavior: 'instant' });
    commitQuestionTime();
    session.finished = true;

    // Record mock answers into IndexedDB FIRST, then clear saved session only on success
    if (isMock) {
      try {
        await commitMockSessionResults({
          sessionId: session.sessionId,
          responses: session.responses,
          preset,
          mode,
          examDate: ctx.settings?.examDate || null,
        });
      } catch (err) {
        session.finished = false;
        showToast(`Could not save mock results: ${err.message}. Your active session is still saved — retry submit.`);
        renderCurrent();
        return;
      }
    }

    const summary = computeSessionSummary(session.responses, preset);
    const hasUnverified =
      ctx.isUnverifiedPractice ||
      session.responses.some((resp) => normalizeQuestionGovernance(resp.question).status !== 'verified');
    appEl.innerHTML = `
      <div class="quiz-shell">
        <section class="library-hero">
          <p class="eyebrow">${escapeHtml(MODE_LABELS[mode] || mode)} · Completed ${hasUnverified ? '· unverified practice' : ''}</p>
          <h1 class="page-title">Score: ${summary.rawScore} / ${summary.maxScore}</h1>
          <p class="page-lead">${escapeHtml(preset.label)} (${formatMarks(preset.correctMarks)} / ${formatMarks(preset.wrongMarks)} / ${preset.skipMarks}) · Accuracy: <strong>${summary.accuracyPct}%</strong> · Avg time: ${summary.avgTimeSec}s/Q</p>
          ${preset.confirmed ? '' : `<p style="font-size:0.78rem;color:var(--ink-muted);margin:0.35rem 0 0;">Rule note: ${escapeHtml(preset.source)}</p>`}
        </section>

        <div class="practice-stats">
          <div class="kv-item"><div class="kv-label">Correct</div><div class="kv-val">${summary.correct}</div></div>
          <div class="kv-item"><div class="kv-label">Wrong (−${summary.negativeLoss})</div><div class="kv-val">${summary.wrong}</div></div>
          <div class="kv-item"><div class="kv-label">Skipped</div><div class="kv-val">${summary.skipped}</div></div>
          <div class="kv-item" title="Net marks from review-marked guesses only, compared to skipping (0 if none marked)"><div class="kv-label">Marked Guess Impact</div><div class="kv-val">${summary.markedCount > 0 ? (summary.netGainVsSkip >= 0 ? `+${summary.netGainVsSkip}` : summary.netGainVsSkip) : '—'}</div></div>
        </div>

        <section class="section-card">
          <h3>Skip vs. Guess Breakdown (Review-Marked)</h3>
          <p class="muted" style="margin:0;">Total score: <strong>${summary.rawScore}</strong> (${summary.correct}×${formatMarks(preset.correctMarks)} + ${summary.wrong}×${formatMarks(preset.wrongMarks)} + ${summary.skipped}×${preset.skipMarks}). Marked for review: <strong>${summary.markedCount}</strong> · Right guesses: <strong>${summary.markedCorrect}</strong> · Wrong guesses: <strong>${summary.markedWrong}</strong>${summary.markedCount > 0 ? ` · Guess impact vs. skip: <strong>${summary.netGainVsSkip >= 0 ? `+${summary.netGainVsSkip}` : summary.netGainVsSkip}</strong>` : ''}. Wrong answers were added to your local Mistake Bank.</p>
        </section>

        <div class="row" style="margin-bottom:1.5rem;">
          <button type="button" class="btn primary" id="sum-hub">Back to Practice</button>
          ${summary.wrong > 0 ? `<button type="button" class="btn" id="sum-retry">Retry Wrong (${summary.wrong})</button>` : ''}
        </div>

        <h2 style="font-family:var(--font-serif);font-size:1.2rem;margin-bottom:0.8rem;">Answer Review</h2>
        ${session.responses
          .map((r, i) => {
            const { status, delta } = scoreAnswer(r.selectedIndex, r.question.correct_index, preset);
            return `<div class="mistake-row">
              <div class="row-between">
                <span class="shloka-ref">Q${i + 1} · ${escapeHtml(r.question.id)}</span>
                <span class="badge ${status === 'correct' ? 'accent' : ''}">${status.toUpperCase()} (${delta >= 0 ? `+${delta}` : delta})</span>
              </div>
              <p style="margin:0.45rem 0;font-size:0.9rem;">${escapeHtml(r.question.prompt)}</p>
              <div style="font-size:0.83rem;color:var(--ink-secondary);margin-bottom:0.35rem;">
                Correct: <strong>${OPT_LETTERS[r.question.correct_index]}. ${escapeHtml(r.question.options[r.question.correct_index])}</strong>
                ${r.selectedIndex !== null && r.selectedIndex !== r.question.correct_index ? `<br/>Your answer: ${OPT_LETTERS[r.selectedIndex]}. ${escapeHtml(r.question.options[r.selectedIndex])}` : ''}
              </div>
              <div style="font-size:0.82rem;color:var(--ink-muted);">${escapeHtml(r.question.explanation)}</div>
              <div class="ref-pill-list">
                ${sourceShlokaButtonsHtml(r.question, ctx.manifest)}
              </div>
            </div>`;
          })
          .join('')}
      </div>
    `;
    document.getElementById('sum-hub')?.addEventListener('click', () => renderPracticeHub(ctx));
    document.getElementById('sum-retry')?.addEventListener('click', () => {
      const wrongQs = session.responses
        .filter((r) => r.selectedIndex !== null && r.selectedIndex !== r.question.correct_index)
        .map((r) => r.question);
      startQuizSession({ ...ctx, mode: 'mistakes', questions: wrongQs, title: 'Retry Wrong', timedMinutes: null });
    });
    appEl.querySelectorAll('[data-jump-ref]').forEach((b) =>
      b.addEventListener('click', () => navigate(b.dataset.jumpRef))
    );
  };

  const renderCurrent = () => {
    const r = session.responses[session.idx];
    const q = r.question;
    const reveal = !isMock && r.submitted;
    const mnem = mnemonicsMap.get(`question::${q.id}`);

    const paletteHtml = session.showPalette
      ? `<div class="section-card" style="padding:0.9rem 1rem;">
           <div class="row-between">
             <span class="mono-code">QUESTION PALETTE</span>
             <span style="font-size:0.74rem;color:var(--ink-muted);">Dark = answered · Coral = marked</span>
           </div>
           <div class="palette-grid">
             ${session.responses
               .map((resp, idx) => {
                 const cls = [
                   'palette-btn',
                   idx === session.idx ? 'current' : '',
                   resp.selectedIndex !== null ? 'answered' : '',
                   resp.markedForReview ? 'marked' : '',
                 ].join(' ');
                 return `<button type="button" class="${cls}" data-pal="${idx}">${idx + 1}</button>`;
               })
               .join('')}
           </div>
         </div>`
      : '';

    const gov = normalizeQuestionGovernance(q);
    const hasUnverifiedInSession =
      ctx.isUnverifiedPractice ||
      session.responses.some((resp) => normalizeQuestionGovernance(resp.question).status !== 'verified');

    appEl.innerHTML = `
      <div class="quiz-shell">
        <div class="quiz-topbar">
          <div class="row">
            <button type="button" class="btn ghost sm" id="quiz-exit">← Exit</button>
            <span class="mono-code">${escapeHtml(title)}</span>
            ${isMock && hasUnverifiedInSession ? `<span class="badge draft">unverified practice</span>` : ''}
          </div>
          <div class="row">
            <span class="badge">${session.idx + 1} / ${session.responses.length}</span>
            ${session.remainingMs !== null ? `<span class="quiz-timer" id="quiz-timer">${formatDuration(session.remainingMs)}</span>` : ''}
            ${isMock ? `<button type="button" class="btn sm" id="btn-toggle-pal">${session.showPalette ? 'Hide Grid' : 'Palette'}</button>` : ''}
          </div>
        </div>

        ${paletteHtml}

        <article class="quiz-card">
          <div class="row-between" style="flex-wrap:wrap;gap:0.4rem;">
            <div class="row">
              <span class="shloka-ref">${escapeHtml(q.id)}</span>
              <span class="badge">${escapeHtml(q.question_type.replace('_', ' '))}</span>
              ${q.year ? `<span class="badge">${q.year}${gov.pyq_kind ? ` · ${escapeHtml(gov.pyq_kind)}` : ''}</span>` : ''}
              ${q.state_psc_tag ? `<span class="badge">${escapeHtml(q.state_psc_tag)}</span>` : ''}
              ${gov.language === 'hi' ? `<span class="badge">HI</span>` : ''}
              ${gov.revision > 1 ? `<span class="badge">r${gov.revision}</span>` : ''}
              <span class="badge ${gov.status === 'verified' ? 'accent' : 'draft'}">${escapeHtml(gov.status)}</span>
              ${gov.origin === 'ai_assisted' ? `<span class="badge draft">ai_assisted</span>` : ''}
            </div>
            <button type="button" class="btn sm ${r.markedForReview ? 'primary' : ''}" id="btn-mark-review">
              ${r.markedForReview ? 'Marked' : 'Mark Review'}
            </button>
          </div>

          <div class="quiz-prompt">${escapeHtml(q.prompt)}</div>

          ${
            !isMock && !reveal
              ? `<div class="row" style="gap:0.4rem;flex-wrap:wrap;margin-bottom:0.75rem;" role="group" aria-label="Confidence before answering">
                   <span style="font-family:var(--font-mono);font-size:0.68rem;color:var(--ink-muted);">Confidence:</span>
                   ${[
                     { id: 'guess', label: 'Guess' },
                     { id: 'normal', label: 'Normal' },
                     { id: 'fast_sure', label: 'Fast & sure' },
                   ]
                     .map((c) => `<button type="button" class="btn sm ${(r.confidence || 'normal') === c.id ? 'primary' : ''}" data-conf="${c.id}">${c.label}</button>`)
                     .join('')}
                 </div>`
              : ''
          }

          <div class="quiz-options">
            ${q.options
              .map((opt, oi) => {
                let cls = 'quiz-option';
                if (reveal) {
                  if (oi === q.correct_index) cls += ' correct';
                  else if (oi === r.selectedIndex) cls += ' wrong';
                } else if (oi === r.selectedIndex) {
                  cls += ' selected';
                }
                return `<button type="button" class="${cls}" data-opt="${oi}" ${reveal ? 'disabled' : ''}>
                  <span class="opt-key">${OPT_LETTERS[oi]}</span>
                  <span>${escapeHtml(opt)}</span>
                </button>`;
              })
              .join('')}
          </div>

          ${
            reveal
              ? `<div class="quiz-explanation">
                   <div><strong>${r.selectedIndex === q.correct_index ? `Correct (${formatMarks(preset.correctMarks)})` : `Incorrect (${formatMarks(preset.wrongMarks)})`}</strong> — ${escapeHtml(q.explanation)}</div>
                   ${q.tika_note ? `<div class="quiz-tika"><strong>Ṭīkā / Verification:</strong> ${escapeHtml(q.tika_note)}</div>` : ''}
                   <div class="ref-pill-list">
                     ${sourceShlokaButtonsHtml(q, ctx.manifest, { showEmptyFallback: true })}
                     <button type="button" class="btn ghost sm" id="btn-q-mnem">${mnem ? 'Edit Mnemonic' : '+ Mnemonic'}</button>
                     <button type="button" class="btn ghost sm" id="btn-q-flag">Flag key</button>
                   </div>
                   <div class="sr-rating-row">
                     <span style="font-family:var(--font-mono);font-size:0.68rem;color:var(--ink-muted);">How sure were you?</span>
                     <button type="button" class="btn sm ${r.ratedQuality === 2 ? 'primary' : ''}" data-sr-q="2">Wrong (2)</button>
                     <button type="button" class="btn sm ${r.ratedQuality === 3 ? 'primary' : ''}" data-sr-q="3">Correct guess (3)</button>
                     <button type="button" class="btn sm ${r.ratedQuality === 4 ? 'primary' : ''}" data-sr-q="4">Correct (4)</button>
                     <button type="button" class="btn sm ${r.ratedQuality === 5 ? 'primary' : ''}" data-sr-q="5">Fast &amp; sure (5)</button>
                   </div>
                 </div>`
              : ''
          }
        </article>

        <div class="row-between">
          <div class="row">
            <button type="button" class="btn sm" id="q-prev" ${session.idx <= 0 ? 'disabled' : ''}>${ICONS.chevronLeft} Prev</button>
            ${!reveal && r.selectedIndex !== null ? `<button type="button" class="btn ghost sm" id="btn-clear-opt">Clear Response</button>` : ''}
          </div>
          <div class="row">
            ${
              session.idx < session.responses.length - 1
                ? `<button type="button" class="btn primary sm" id="q-next">Next ${ICONS.chevronRight}</button>`
                : ''
            }
            <button type="button" class="btn ${session.idx === session.responses.length - 1 ? 'primary' : ''} sm" id="q-submit">${isMock ? 'Submit Test' : 'Finish Summary'}</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('quiz-exit')?.addEventListener('click', async () => {
      commitQuestionTime();
      await persistMockSession();
      stopTimer();
      renderPracticeHub(ctx);
    });
    document.getElementById('btn-toggle-pal')?.addEventListener('click', async () => {
      session.showPalette = !session.showPalette;
      await persistMockSession();
      renderCurrent();
    });
    appEl.querySelectorAll('[data-pal]').forEach((b) =>
      b.addEventListener('click', async () => {
        commitQuestionTime();
        session.idx = Number(b.dataset.pal);
        await persistMockSession();
        renderCurrent();
        window.scrollTo({ top: 0, behavior: 'instant' });
      })
    );
    document.getElementById('btn-mark-review')?.addEventListener('click', async () => {
      r.markedForReview = !r.markedForReview;
      await persistMockSession();
      renderCurrent();
    });
    document.getElementById('btn-clear-opt')?.addEventListener('click', async () => {
      r.selectedIndex = null;
      await persistMockSession();
      renderCurrent();
    });
    document.getElementById('q-prev')?.addEventListener('click', async () => {
      commitQuestionTime();
      session.idx -= 1;
      await persistMockSession();
      renderCurrent();
      window.scrollTo({ top: 0, behavior: 'instant' });
    });
    document.getElementById('q-next')?.addEventListener('click', async () => {
      commitQuestionTime();
      session.idx += 1;
      await persistMockSession();
      renderCurrent();
      window.scrollTo({ top: 0, behavior: 'instant' });
    });
    document.getElementById('q-submit')?.addEventListener('click', () => {
      if (!isMock) {
        finishSession();
        return;
      }
      const answeredCount = session.responses.filter((resp) => resp.selectedIndex !== null).length;
      const unansweredCount = session.responses.length - answeredCount;
      const markedCount = session.responses.filter((resp) => resp.markedForReview).length;
      openSheet(
        'Submit Mock Test?',
        `<p style="margin-top:0;font-size:0.9rem;line-height:1.55;color:var(--ink-secondary);">Review your response counts before submitting:</p>
         <div class="practice-stats" style="margin:0.85rem 0;">
           <div class="kv-item"><div class="kv-label">Answered</div><div class="kv-val">${answeredCount}</div></div>
           <div class="kv-item"><div class="kv-label">Unanswered</div><div class="kv-val">${unansweredCount}</div></div>
           <div class="kv-item"><div class="kv-label">Marked</div><div class="kv-val">${markedCount}</div></div>
         </div>
         <div class="row" style="justify-content:flex-end;gap:0.5rem;">
           <button type="button" class="btn sm" id="btn-submit-cancel">Keep Reviewing</button>
           <button type="button" class="btn primary sm" id="btn-submit-confirm">Confirm Submit</button>
         </div>`
      );
      document.getElementById('btn-submit-cancel')?.addEventListener('click', () => closeSheet());
      document.getElementById('btn-submit-confirm')?.addEventListener('click', () => {
        closeSheet();
        finishSession();
      });
    });

    appEl.querySelectorAll('[data-conf]').forEach((btn) => {
      btn.addEventListener('click', () => {
        r.confidence = btn.dataset.conf;
        renderCurrent();
      });
    });

    appEl.querySelectorAll('[data-opt]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        commitQuestionTime();
        const chosen = Number(btn.dataset.opt);
        r.selectedIndex = chosen;
        if (!isMock) {
          r.submitted = true;
          const { delta } = scoreAnswer(chosen, q.correct_index, preset);
          const isCorrect = chosen === q.correct_index;
          const derivedQ = deriveSm2Quality({ isCorrect, confidence: r.confidence || 'normal' });
          const attempt = await recordAttempt({
            question: q,
            selectedIndex: chosen,
            marksDelta: delta,
            examMode: mode,
            examTrack: preset.id,
            scoringRule: snapshotScoringRule(preset),
            timeMs: r.timeMs,
            markedForReview: r.markedForReview,
            confidence: r.confidence || 'normal',
            quality: derivedQ,
            examDate: ctx.settings?.examDate || null,
          });
          r.reviewEventId = attempt?.review_event_id || null;
          r.ratedQuality = derivedQ;
        } else {
          await persistMockSession();
        }
        renderCurrent();
      });
    });

    appEl.querySelectorAll('[data-sr-q]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const quality = Number(btn.dataset.srQ);
        const saved = r.reviewEventId
          ? await replaceReviewLogQuality(r.reviewEventId, quality, {
              questionId: q.id,
              question: q,
              answerKeySig: computeAnswerKeySig(q),
              examDate: ctx.settings?.examDate || null,
            })
          : await scheduleSrReview(q.id, quality, Date.now(), {
              answerKeySig: computeAnswerKeySig(q),
              examDate: ctx.settings?.examDate || null,
            });
        r.ratedQuality = quality;
        const extra = saved.capped_to_exam_date ? ' (brought forward for your exam date)' : saved.key_reset ? ' (restarted: answer key changed)' : '';
        showToast(`Next revision in ${saved.interval_days} day(s)${extra}.`);
        renderCurrent();
      });
    });

    document.getElementById('btn-q-mnem')?.addEventListener('click', () => {
      openMnemonicSheet({
        targetType: 'question',
        targetId: q.id,
        label: q.prompt.slice(0, 90),
        existing: mnemonicsMap.get(`question::${q.id}`),
        openSheet,
        closeSheet,
        showToast,
        onSaved: async () => {
          const all = (await getAll('mnemonics')).filter(isActiveRecord);
          mnemonicsMap.clear();
          all.forEach((m) => mnemonicsMap.set(m.id, m));
          renderCurrent();
        },
      });
    });

    document.getElementById('btn-q-flag')?.addEventListener('click', () => {
      const granthaLabel = q.exam_track || q.grantha_id || 'Q-Bank';
      const chapterLabel = q.paper_id || q.subject || '';
      openSheet(
        `Flag key · ${q.id}`,
        renderFlagSheetHtml({
          kind: 'qbank',
          id: q.id,
          grantha: granthaLabel,
          chapter: chapterLabel,
          appVersion: APP_VERSION,
          defaultErrorType: 'qbank_key',
        })
      );
      const typeEl = document.getElementById('flag-error-type');
      const noteEl = document.getElementById('flag-note-input');
      const linkEl = document.getElementById('flag-open-github');
      const copyBtn = document.getElementById('flag-copy-report');
      const syncUrl = () => {
        if (!linkEl) return;
        linkEl.href = buildFlagIssueUrl({
          kind: 'qbank',
          id: q.id,
          grantha: granthaLabel,
          chapter: chapterLabel,
          appVersion: APP_VERSION,
          errorType: typeEl?.value || 'qbank_key',
          note: noteEl?.value || '',
        });
      };
      typeEl?.addEventListener('change', syncUrl);
      noteEl?.addEventListener('input', syncUrl);
      copyBtn?.addEventListener('click', async () => {
        const txt = buildFlagReportText({
          kind: 'qbank',
          id: q.id,
          grantha: granthaLabel,
          chapter: chapterLabel,
          appVersion: APP_VERSION,
          errorType: typeEl?.value || 'qbank_key',
          note: noteEl?.value || '',
        });
        try {
          await navigator.clipboard.writeText(txt);
          showToast(`Copied report for ${q.id}`);
        } catch {
          showToast('Clipboard unavailable — open GitHub Issue or select text.');
        }
      });
    });

    appEl.querySelectorAll('[data-jump-ref]').forEach((b) =>
      b.addEventListener('click', () => {
        stopTimer();
        navigate(b.dataset.jumpRef);
      })
    );
  };

  if (session.endAtMs !== null) {
    const syncTimer = () => {
      if (session.finished) return;
      session.remainingMs = computeRemainingMs(session.endAtMs, Date.now());
      const el = document.getElementById('quiz-timer');
      if (el) el.textContent = formatDuration(session.remainingMs);
      if (session.remainingMs <= 0) {
        finishSession();
      }
    };
    const onVis = () => {
      if (document.visibilityState === 'visible') syncTimer();
    };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('pageshow', syncTimer);
    visibilityCleanup = () => {
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('pageshow', syncTimer);
    };
    timerHandle = setInterval(syncTimer, 500);
    if (session.remainingMs <= 0) {
      await finishSession();
      return;
    }
  }

  renderCurrent();
}
