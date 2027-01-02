/**
 * Ayurveda PWA — Main Application Controller
 * Zero-login, ad-free, offline-capable Brihat Trayi Sanskrit study reader.
 */
import {
  loadManifest,
  loadChapter,
  loadSthanaChapters,
  cacheSthanaOffline,
  computeSthanaPackStats,
  removeSthanaCache,
  getCachedChapterSet,
  clearCorpusCaches,
} from './corpus.js';
import {
  getAll,
  getOne,
  toggleBookmark,
  saveNote,
  recordRecent,
  markChapterProgress,
  makeChapterKey,
  saveCachedTranslation,
  loadSettings,
  saveSetting,
  exportBackup,
  importBackup,
  wipeAllLocalData,
  getStorageStats,
  isActiveRecord,
  getBackupReminderStatus,
  markBackupExported,
  getDueSrItems,
  scheduleSrReview,
  deleteStudyRecord,
  APP_VERSION,
  DEFAULT_SETTINGS,
} from './db.js';
import { computeDailyStreak } from './exam-engine.js';
import { classifySrTarget } from './fsrs-scheduler.js';
import {
  buildSthanaIndex,
  searchSthanaIndex,
  loadGranthaSearchIndex,
  searchGranthaMiniSearch,
  escapeHtml,
  highlightMatch,
} from './search.js';
import {
  createShardSearchCache,
  DEFAULT_MAX_SEARCH_SHARDS,
  DEFAULT_MAX_SEARCH_BYTES,
} from './search-cache.js';
import {
  ERROR_CATEGORIES,
  RESEARCH_COLLECTIONS_KEY,
  RESEARCH_LAYER_PLACEHOLDERS,
  formatVerseCitation,
  buildErrorReportPayload,
  exportResearchCollectionPayload,
} from './research.js';
import {
  buildClozeSegments,
  makeShlokaSrKey,
  buildWordGlossIndex,
  lookupWordGloss,
} from './study-tools.js';
import {
  renderContextDrawerInnerHtml,
  findLinkedPyqsForVerse,
  normalizeContextTab,
  renderSanskritLineHtml,
  isolateDandaHtml,
  spaceCompoundBoundaries,
} from './reader-drawer.js';
import { parseDravyaHash } from './dravya-view.js';
import { parseDravyaCatalogHash, renderDravyaCatalogRoute } from './dravya-catalog.js';
import { parseBhashaBenchHash, renderBhashaBenchRoute } from './bhashabench-view.js';
import { parseAboutHash, renderAboutRoute } from './about-view.js';
import { parseUniversityPyqHash, renderUniversityPyqRoute } from './university-pyq-view.js';
import { renderYouHubHeaderHtml, renderYouHubGridHtml } from './you-hub.js';
import {
  buildFlagIssueUrl,
  buildFlagReportText,
  buildShareDeepLink,
  buildWhatsappShareText,
  renderShareCardToCanvas,
  renderFlagSheetHtml,
  renderShareCardSheetHtml,
} from './share-flag.js';
import { loadAllQuestions } from './qbank.js';
import { ICONS } from './ui-icons.js';
import { registerServiceWorker, activateWaitingWorker } from './sw-register.js';
import {
  renderPracticeHub,
  launchChapterMicroQuiz,
  getChapterQuestionCount,
  openMnemonicSheet,
  cleanupPracticeTimer,
} from './practice-ui.js';

const appEl = document.getElementById('app');
const sheetBackdrop = document.getElementById('sheet-backdrop');
const sheetTitle = document.getElementById('sheet-title');
const sheetBody = document.getElementById('sheet-body');
const sheetClose = document.getElementById('sheet-close');
const ctxDrawerEl = document.getElementById('reader-context-drawer');
const ctxBackdropEl = document.getElementById('ctx-drawer-backdrop');
const toastEl = document.getElementById('toast');
const themeToggleBtn = document.getElementById('btn-theme-toggle');
const themeIconEl = document.getElementById('theme-icon');
const typoBtn = document.getElementById('btn-open-typography');
const brandHomeBtn = document.getElementById('brand-home');

const state = {
  manifest: null,
  universityPyqManifest: null,
  settings: { ...DEFAULT_SETTINGS },
  selectedGranthaId: 'charaka',
  bookmarks: new Map(),
  notes: new Map(),
  recents: [],
  progress: new Map(),
  translationsCache: new Map(),
  mnemonics: new Map(),
  cachedChapters: new Set(),
  currentChapter: null,
  currentCommentary: [], // tika records for current chapter (separate layer)
  sthanaSearchCache: createShardSearchCache({ maxShards: DEFAULT_MAX_SEARCH_SHARDS, maxBytes: DEFAULT_MAX_SEARCH_BYTES }),
  crossSearchCache: createShardSearchCache({ maxShards: 8, maxBytes: DEFAULT_MAX_SEARCH_BYTES }),
  singleIndex: 0,
  activeVerseRef: '',
  expandedTranslations: new Set(),
  drawerTabs: new Map(), // verseId -> 'translation' | 'tika' | 'linked'
  recallMode: false,
  revealedClozes: new Set(), // verseId values revealed in Recall mode
  shlokaSrRatings: new Map(), // verseId -> { quality, intervalDays }
  currentGlossIndex: null,
  contextDrawerOpen: false,
  contextDrawerTab: 'commentary', // commentary | pyqs | gloss | recall
  contextGlossQuery: '',
  contextPyqCache: null,
  contextPyqStatus: 'idle', // idle | loading | ready | error
  contextGrantha: null,
  contextSthana: null,
  youTab: 'saved', // saved | packs | defaults | backup
  savedTab: 'bookmarks', // bookmarks | notes | mnemonics | recents
  crossSearchFilter: 'ALL',
  researchCollections: [],
  mistakesActiveCount: 0,
  srDueCount: 0,
  srDueByType: { shloka: 0, dravya: 0, pyq: 0 },
  sanskritGlossary: null,
  todayAttemptCount: 0,
  streakDays: 0,
  updateWorker: null,
  isOffline: !navigator.onLine,
  intersectionObserver: null,
};

let toastTimer = null;
let activeRenderToken = 0;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
}

/* ---- Theme & Typography Application ---- */
function applySettings() {
  const { theme, devaFont, shlokaSize, lineHeight } = state.settings;
  const root = document.documentElement;
  if (theme === 'system') root.removeAttribute('data-theme');
  else root.setAttribute('data-theme', theme);

  root.setAttribute('data-deva-font', devaFont);
  root.style.setProperty('--shloka-size', `${Number(shlokaSize).toFixed(2)}rem`);
  root.style.setProperty('--shloka-line-height', String(Number(lineHeight).toFixed(2)));

  const isDark =
    theme === 'dark' ||
    (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  themeIconEl.innerHTML = isDark ? ICONS.sun.replace(/^<svg[^>]*>|<\/svg>$/g, '') : ICONS.moon.replace(/^<svg[^>]*>|<\/svg>$/g, '');
}

async function hydrateLocalStores() {
  const [bookmarks, notes, recents, progress, trCache, mnemonics, cachedChapters, attempts, mistakes, dueSr, colRow] =
    await Promise.all([
      getAll('bookmarks'),
      getAll('notes'),
      getAll('recents'),
      getAll('progress'),
      getAll('translations_cache'),
      getAll('mnemonics'),
      getCachedChapterSet(),
      getAll('attempt_history'),
      getAll('mistake_bank'),
      getDueSrItems(),
      getOne('settings', RESEARCH_COLLECTIONS_KEY),
    ]);
  state.bookmarks = new Map(bookmarks.filter(isActiveRecord).map((b) => [b.id, b]));
  state.notes = new Map(notes.filter(isActiveRecord).map((n) => [n.id, n]));
  state.recents = recents.sort((a, b) => (b.viewed_at || '').localeCompare(a.viewed_at || ''));
  state.progress = new Map(progress.map((p) => [p.chapterKey, p]));
  state.translationsCache = new Map(trCache.map((t) => [t.cacheKey, t]));
  state.mnemonics = new Map(mnemonics.filter(isActiveRecord).map((m) => [m.id, m]));
  state.cachedChapters = cachedChapters;
  state.researchCollections = Array.isArray(colRow?.value) ? colRow.value : [];
  state.mistakesActiveCount = mistakes.filter((m) => m.status === 'active').length;
  state.srDueCount = dueSr.length;
  const dueByType = { shloka: 0, dravya: 0, pyq: 0 };
  for (const item of dueSr) {
    const bucket = classifySrTarget(item.question_id);
    dueByType[bucket] = (dueByType[bucket] || 0) + 1;
  }
  state.srDueByType = dueByType;
  const streak = computeDailyStreak(attempts);
  state.todayAttemptCount = streak.todayCount;
  state.streakDays = streak.streakDays;
}

/* ---- Hash Routing (GitHub Pages Safe) ---- */
function navigate(hash) {
  if (window.location.hash === hash) renderRoute();
  else window.location.hash = hash;
}

function parseRoute() {
  const bbRoute = parseBhashaBenchHash(window.location.hash);
  if (bbRoute) return bbRoute;
  const dravyaCatalogRoute = parseDravyaCatalogHash(window.location.hash);
  if (dravyaCatalogRoute) return dravyaCatalogRoute;
  const dravyaRoute = parseDravyaHash(window.location.hash);
  if (dravyaRoute) {
    const catalogHash = `#/dravya-catalog${dravyaRoute.slug ? `/${encodeURIComponent(dravyaRoute.slug)}` : ''}`;
    if (window.location.hash !== catalogHash) window.history.replaceState(null, '', catalogHash);
    return { view: 'dravya-catalog', slug: dravyaRoute.slug };
  }
  const aboutRoute = parseAboutHash(window.location.hash);
  if (aboutRoute) return aboutRoute;
  const universityPyqRoute = parseUniversityPyqHash(window.location.hash);
  if (universityPyqRoute) return universityPyqRoute;
  const raw = (window.location.hash || '#/library').replace(/^#\/?/, '');
  const parts = raw.split('/').filter(Boolean);
  if (parts.length === 0 || parts[0] === 'library') return { view: 'library' };
  if (parts[0] === 'grantha' && parts[1]) return { view: 'library', granthaId: parts[1] };
  if (parts[0] === 'sthana' && parts[1] && parts[2]) {
    return { view: 'sthana', granthaId: parts[1], sthanaId: parts[2] };
  }
  if (parts[0] === 'read' && parts[1] && parts[2] && parts[3]) {
    return {
      view: 'read',
      granthaId: parts[1],
      sthanaId: parts[2],
      adhyaya: Number.parseInt(parts[3], 10),
      verseId: parts[4] ? decodeURIComponent(parts[4]) : null,
    };
  }
  if (parts[0] === 'today') return { view: 'today' };
  if (parts[0] === 'search') return { view: 'search' };
  if (parts[0] === 'practice') return { view: 'practice' };
  if (parts[0] === 'bookmarks') return { view: 'bookmarks' };
  if (parts[0] === 'notes') return { view: 'notes' };
  if (parts[0] === 'settings' || parts[0] === 'you') return { view: 'settings' };
  return { view: 'library' };
}

function setActiveNav(key) {
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.nav === key);
  });
  const youBtn = document.getElementById('btn-open-you');
  if (youBtn) {
    youBtn.classList.toggle('active', key === 'settings');
    youBtn.setAttribute('aria-current', key === 'settings' ? 'page' : 'false');
  }
}

function renderStatusStrip() {
  const parts = [];
  if (state.isOffline) {
    parts.push(
      `<div class="status-strip offline"><span><span class="status-dot"></span>Offline mode — reading from cached corpus &amp; local study store.</span></div>`
    );
  }
  if (state.updateWorker) {
    parts.push(
      `<div class="status-strip"><span>A new version of Ayurveda is ready.</span><button type="button" class="btn primary sm" id="btn-apply-update">Update</button></div>`
    );
  }
  return parts.join('');
}

function wireStatusStrip() {
  document.getElementById('btn-apply-update')?.addEventListener('click', () => {
    activateWaitingWorker(state.updateWorker);
  });
}

const IAST_TITLE_MAP = {
  'Charaka Samhita': 'Caraka Saṃhitā',
  'Sushruta Samhita': 'Suśruta Saṃhitā',
  'Ashtanga Hridaya': 'Aṣṭāṅga Hṛdaya',
  'Ashtanga Sangraha': 'Aṣṭāṅga Saṅgraha',
  Sutrasthana: 'Sūtrasthāna',
  Nidanasthana: 'Nidānasthāna',
  Vimanasthana: 'Vimānasthāna',
  Sharirasthana: 'Śārīrasthāna',
  Indriyasthana: 'Indriyasthāna',
  Chikitsasthana: 'Cikitsāsthāna',
  Kalpasthana: 'Kalpasthāna',
  Siddhisthana: 'Siddhisthāna',
  Uttaratantra: 'Uttaratantra',
  Uttarasthana: 'Uttarasthāna',
  Dirghanjivitiyadhyaya: 'Dīrghañjīvitīyādhyāya',
  Apamargatanduliyadhyaya: 'Apāmārgataṇḍulīyādhyāya',
  Aragvadhiyadhyaya: 'Āragvadhīyādhyāya',
  Shadvirechanashatashritiyadhyaya: 'Ṣaḍvirecanaśatāśritīyādhyāya',
  Vedotpattiyadhyaya: 'Vedotpattiyādhyāya',
  Shishyopanayaniyadhyaya: 'Śiṣyopanayanīyādhyāya',
  Ayuskamiyadhyaya: 'Āyuṣkāmīyādhyāya',
  Ayushkamiyadhyaya: 'Āyuṣkāmīyādhyāya',
  Dinacharyadhyaya: 'Dinacaryādhyāya',
};

function formatIastTitle(title) {
  const key = String(title || '').trim();
  return IAST_TITLE_MAP[key] || key;
}


function formatSearchCacheSummary(cache) {
  const s = cache.stats();
  const kb = Math.round(s.approxBytes / 1024);
  const maxMb = (s.maxBytes / (1024 * 1024)).toFixed(0);
  return `Lazy shard cache: ${s.shardCount}/${s.maxShards} shards · ${kb} KB / ${maxMb} MB budget${s.evictions ? ` · ${s.evictions} evicted` : ''}`;
}

/* ---- Research panels (You → Research; kept off Library surfaces) ---- */
function renderResearchPanels() {
  const colCount = state.researchCollections.length;
  const cachedCount = state.cachedChapters.size;
  return `
    <details class="info-details" id="cross-search-panel" aria-label="Search texts">
      <summary>Search texts</summary>
      <div class="info-details-body">
        <p style="margin:0 0 0.4rem;font-size:0.82rem;color:var(--ink-muted);">Searches chapters you have opened or cached offline · <strong>${cachedCount}</strong> chapter${cachedCount === 1 ? '' : 's'} cached.</p>
        <p id="cross-search-cache-status" style="margin:0 0 0.55rem;font-size:0.74rem;font-family:var(--font-mono);color:var(--ink-muted);">${escapeHtml(formatSearchCacheSummary(state.crossSearchCache))}</p>
        <div class="row" style="gap:0.35rem;flex-wrap:wrap;margin-bottom:0.55rem;" role="group" aria-label="Filter by Samhita">
          ${[{ id: 'ALL', label: 'All' }, ...state.manifest.granthas.map((g) => ({ id: g.id, label: g.code }))]
            .map((f) => `<button type="button" class="btn sm ${state.crossSearchFilter === f.id ? 'primary' : ''}" data-cross-grantha="${escapeHtml(f.id)}">${escapeHtml(f.label)}</button>`)
            .join('')}
        </div>
        <div class="search-bar" style="margin:0 0 0.55rem;">
          ${ICONS.search}
          <input type="search" id="cross-samhita-search" class="search-input" placeholder="Search opened chapters (ref, Devanagari, or IAST)…" autocomplete="off" spellcheck="false" aria-label="Search opened chapters" />
        </div>
        <div id="cross-search-results" class="search-results" hidden></div>
      </div>
    </details>

    <details class="info-details" id="research-collections-panel" style="margin-top:0.85rem;" aria-label="Collections">
      <summary>Collections</summary>
      <div class="info-details-body" style="display:grid;gap:0.65rem;">
        <div style="border:1px solid var(--hairline);border-radius:10px;padding:0.75rem 0.9rem;background:var(--bg);">
          <div class="row-between" style="flex-wrap:wrap;gap:0.4rem;margin-bottom:0.35rem;">
            <strong style="font-family:var(--font-serif);font-size:0.94rem;">Saved Collections</strong>
            <span class="badge accent">${colCount} saved</span>
          </div>
          ${
            colCount > 0
              ? state.researchCollections
                  .map(
                    (col) => `<div class="row-between" style="padding:0.35rem 0;border-top:1px solid var(--hairline);gap:0.5rem;flex-wrap:wrap;">
                      <div style="font-size:0.82rem;"><strong>${escapeHtml(col.title)}</strong> <span style="color:var(--ink-muted);">· ${(col.items || []).length} verse(s)</span></div>
                      <button type="button" class="btn sm" data-export-col="${escapeHtml(col.id)}">Export JSON</button>
                    </div>`
                  )
                  .join('')
              : `<p style="margin:0;font-size:0.82rem;color:var(--ink-muted);">No saved collections yet. Tap the ⋯ button on any verse → <strong>+ Collection</strong>.</p>`
          }
        </div>
        ${RESEARCH_LAYER_PLACEHOLDERS.map((pl) => {
          const comCount = (state.manifest.commentaries || []).reduce((a, c) => a + (c.record_count || 0), 0);
          const isCom = pl.id === 'commentaries' && comCount > 0;
          const comByCommentator = {};
          if (isCom) {
            for (const c of state.manifest.commentaries || []) {
              const k = `${c.commentator} (${c.work}) on ${c.grantha_code}`;
              comByCommentator[k] = comByCommentator[k] || { records: 0, chapters: 0 };
              comByCommentator[k].records += c.record_count || 0;
              comByCommentator[k].chapters += 1;
            }
          }
          const badgeLabel = isCom ? 'Draft · bundled' : pl.status === 'active' ? 'Available' : 'Draft';
          const detail = isCom
            ? `${comCount.toLocaleString('en-US')} commentary records bundled separately from mūla counts. Open any verse drawer → Tika tab.`
            : pl.detail;
          const breakdownHtml = isCom
            ? `<details style="margin-top:0.45rem;">
                <summary style="cursor:pointer;font-size:0.76rem;color:var(--ink-muted);">View by commentator (${Object.keys(comByCommentator).length})</summary>
                <p style="margin:0.35rem 0 0;font-size:0.76rem;color:var(--ink-muted);line-height:1.5;">${Object.entries(comByCommentator)
                  .map(([k, v]) => `${escapeHtml(k)} — ${v.records} records / ${v.chapters} ch`)
                  .join('; ')}.</p>
              </details>`
            : '';
          return `<div style="border:1px solid var(--hairline);border-radius:10px;padding:0.75rem 0.9rem;background:var(--bg);">
            <div class="row-between" style="flex-wrap:wrap;gap:0.4rem;margin-bottom:0.2rem;">
              <strong style="font-family:var(--font-serif);font-size:0.94rem;">${escapeHtml(pl.title)}</strong>
              <span class="badge ${isCom ? 'accent' : 'draft'}">${badgeLabel}</span>
            </div>
            <p style="margin:0;font-size:0.8rem;color:var(--ink-muted);line-height:1.45;">${escapeHtml(detail)}</p>
            ${breakdownHtml}
          </div>`;
        }).join('')}
        <p style="margin:0;font-size:0.74rem;color:var(--ink-muted);">Local-first draft notes · zero fabricated commentaries or glossary entries.</p>
      </div>
    </details>`;
}

function wireResearchPanels() {
  appEl.querySelectorAll('[data-export-col]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const col = state.researchCollections.find((c) => c.id === btn.dataset.exportCol);
      if (!col) return;
      downloadJsonPayload(exportResearchCollectionPayload(col), `ayurveda-collection-${col.id}.json`);
      showToast(`Exported "${col.title}"`);
    });
  });
  const crossInput = document.getElementById('cross-samhita-search');
  const crossResults = document.getElementById('cross-search-results');
  const crossCacheStatus = document.getElementById('cross-search-cache-status');
  const updateCacheStatus = () => {
    if (crossCacheStatus) crossCacheStatus.textContent = formatSearchCacheSummary(state.crossSearchCache);
  };
  let crossSeq = 0;
  const runCrossSearch = async () => {
    if (!crossInput || !crossResults) return;
    const seq = ++crossSeq;
    const q = crossInput.value.trim();
    if (!q) { crossResults.hidden = true; crossResults.innerHTML = ''; return; }

    const shards = [];
    for (const g of state.manifest.granthas || []) {
      if (state.crossSearchFilter !== 'ALL' && g.id !== state.crossSearchFilter) continue;
      for (const st of g.sthanas || []) {
        const cachedList = (st.chapters || []).filter((chMeta) => state.cachedChapters.has(chMeta.path));
        if (cachedList.length > 0) shards.push({ grantha: g, sthana: st, cachedList });
      }
    }

    if (shards.length === 0) {
      crossResults.hidden = false;
      crossResults.innerHTML = `<div class="empty-state" style="padding:1rem;"><p>No cached chapters in this filter yet. Open a chapter or use <em>Offline Packs</em> in <strong>You</strong> to cache a sthana.</p></div>`;
      return;
    }

    crossResults.hidden = false;
    crossResults.innerHTML = `<div class="empty-state" style="padding:1rem;"><p>Searching ${shards.length} cached sthana shard(s)…</p></div>`;

    let totalShlokas = 0;
    const combinedHits = [];
    for (const shard of shards) {
      if (seq !== crossSeq) return;
      const shardKey = `cached::${shard.grantha.id}/${shard.sthana.id}`;
      const shardEntries = await state.crossSearchCache.getOrBuild(shardKey, async () => {
        const loaded = [];
        for (const chMeta of shard.cachedList) {
          try { loaded.push(await loadChapter(chMeta.path, chMeta.sha256)); } catch { /* skip unreadable */ }
        }
        return buildSthanaIndex(loaded);
      });
      if (seq !== crossSeq) return;
      totalShlokas += shardEntries.length;
      const hits = searchSthanaIndex(shardEntries, q, { limit: 30 });
      for (const h of hits) combinedHits.push(h);
    }

    updateCacheStatus();
    combinedHits.sort((a, b) => b.score - a.score || a.adhyaya - b.adhyaya);
    const topHits = combinedHits.slice(0, 30);

    crossResults.hidden = false;
    if (totalShlokas === 0) {
      crossResults.innerHTML = `<div class="empty-state" style="padding:1rem;"><p>No readable cached shlokas in this filter yet.</p></div>`;
      return;
    }
    if (topHits.length === 0) {
      crossResults.innerHTML = `<div class="empty-state" style="padding:1rem;"><p>No matches across ${totalShlokas} cached shloka(s).</p></div>`;
      return;
    }
    crossResults.innerHTML = topHits.map((h) => `<button type="button" class="search-hit" data-cross-jump="#/read/${escapeHtml(h.grantha)}/${escapeHtml(h.sthana)}/${h.adhyaya}/${encodeURIComponent(h.id)}">
          <div class="row-between" style="width:100%;"><span class="shloka-ref">${escapeHtml(h.id)}</span><span class="badge">${escapeHtml(h.grantha)}</span></div>
          <div style="font-family:var(--font-shloka);font-size:0.96rem;margin-top:0.2rem;">${highlightMatch(h.devanagari.split('\n')[0], q)}</div>
        </button>`).join('');
    crossResults.querySelectorAll('[data-cross-jump]').forEach((b) => b.addEventListener('click', () => navigate(b.dataset.crossJump)));
  };
  appEl.querySelectorAll('[data-cross-grantha]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.crossSearchFilter = btn.dataset.crossGrantha;
      appEl.querySelectorAll('[data-cross-grantha]').forEach((b) => b.classList.toggle('primary', b.dataset.crossGrantha === state.crossSearchFilter));
      runCrossSearch();
    });
  });
  let crossTimer = null;
  crossInput?.addEventListener('input', () => { clearTimeout(crossTimer); crossTimer = setTimeout(runCrossSearch, 180); });
}

/* ---- About this text / verse source sheets (provenance demoted, not deleted) ---- */
const PARTIAL_GRANTHA_IDS = new Set(['rasaratnakara', 'dhanvantari-nighantu', 'madanapala-nighantu', 'kashyapa']);
function openGranthaAboutSheet(g) {
  const ep = g.edition_provenance || {};
  const avail = g.sthanas.reduce((a, st) => a + (st.available_chapters || 0), 0);
  const rows = [
    ['Author', g.author],
    ['Chapters bundled', `${avail} of ${g.total_chapters}${PARTIAL_GRANTHA_IDS.has(g.id) ? ' (partial — see description)' : ''}`],
    ['Primary edition', ep.primary_edition],
    ['Secondary edition', ep.secondary_edition],
    ['Year', ep.year],
    ['Publisher', ep.publisher],
    ['Verification', ep.verification_note || 'Draft transcription — pending print verification.'],
  ].filter(([, v]) => v);
  openSheet(`About · ${formatIastTitle(g.title_en)}`, `
    <p lang="sa" style="margin:0 0 0.4rem;color:var(--ink-secondary);">${escapeHtml(g.title_sanskrit || '')}</p>
    ${g.description ? `<p style="margin:0 0 0.85rem;font-size:0.88rem;line-height:1.6;color:var(--ink-secondary);">${escapeHtml(g.description)}</p>` : ''}
    <div class="kv-list">${rows.map(([k, v]) => `<div class="kv-item"><div class="kv-label">${escapeHtml(k)}</div><div class="kv-val" style="font-size:0.82rem;">${escapeHtml(String(v))}</div></div>`).join('')}</div>
    <p style="margin:0.85rem 0 0;font-size:0.78rem;color:var(--ink-muted);line-height:1.55;">Draft corpus: sourced mula with per-verse provenance and licence in the data files. Nothing is marked verified until print-checked.</p>`);
}

function openTikaInfoSheet(r) {
  const rows = [
    ['Commentator', r.commentator],
    ['Work', r.work],
    ['Status', r.verification_status === 'verified' ? 'Verified' : 'Draft — pending print verification'],
    ['Record', r.id],
    ['On verses', Array.isArray(r.verse_refs) && r.verse_refs.length ? r.verse_refs.join(', ') : 'Unmapped (preface/colophon)'],
    ['Alignment', r.alignment_confidence],
    ['Licence', r.licence],
    ['Source & edition', r.source_edition],
    ['Notes', r.notes],
  ].filter(([, v]) => v);
  openSheet(`Tika source · ${r.commentator}`, `
    <div class="kv-list">${rows.map(([k, v]) => `<div class="kv-item"><div class="kv-label">${escapeHtml(k)}</div><div class="kv-val" style="font-size:0.82rem;">${escapeHtml(String(v))}</div></div>`).join('')}</div>`);
}

function openTranslationInfoSheet(lang, e) {
  const driftLabel =
    e.drift_status === 'major_drift'
      ? 'Major drift — hidden pending recheck'
      : e.drift_status === 'minor_drift'
        ? 'Minor drift — draft visible'
        : '';
  const rows = [
    ['Language', lang.toUpperCase()],
    ['Status', e.verification_status === 'verified' ? 'Verified' : 'Draft — pending review'],
    ['Drift Flag', driftLabel],
    ['Drift Note', e.drift_note],
    ['Source', e.source],
    ['Provenance', e.provenance],
    ['Updated', e.updated_at],
  ].filter(([, v]) => v);
  openSheet(`Translation source · ${lang.toUpperCase()}`, `
    <div class="kv-list">${rows.map(([k, v]) => `<div class="kv-item"><div class="kv-label">${escapeHtml(k)}</div><div class="kv-val" style="font-size:0.82rem;">${escapeHtml(String(v))}</div></div>`).join('')}</div>`);
}

function openVerseInfoSheet(shloka, chapter, grantha) {
  const statusLabel = shloka.verification_status === 'verified' ? 'Verified' : 'Draft';
  const reviewerText = shloka.reviewer
    ? `Reviewer: ${escapeHtml(shloka.reviewer)}${shloka.reviewed_at ? ` (${escapeHtml(shloka.reviewed_at)})` : ''}`
    : 'Reviewer: Unassigned (pending human print-edition review)';
  openSheet(`Source · ${shloka.id}`, `<div style="font-size:0.84rem;line-height:1.65;color:var(--ink-secondary);">
      <div style="margin-bottom:0.5rem;"><strong>Status:</strong> ${statusLabel} · <span style="color:var(--ink-muted);">${reviewerText}</span></div>
      ${shloka.notes ? `<div style="margin-bottom:0.5rem;"><strong>Variant / Critical Notes:</strong> ${escapeHtml(shloka.notes)}</div>` : ''}
      ${shloka.source_edition ? `<div style="margin-bottom:0.65rem;"><strong>Source &amp; Edition:</strong> ${escapeHtml(shloka.source_edition)}</div>` : (!shloka.notes ? `<div style="color:var(--ink-muted);margin-bottom:0.65rem;">No edition notes recorded for this verse.</div>` : '')}
      <div class="row" style="gap:0.4rem;flex-wrap:wrap;">
        <button type="button" class="btn sm" id="verse-info-citation">Copy Citation</button>
        <button type="button" class="btn sm" id="verse-info-report">Report Error</button>
        <button type="button" class="btn ghost sm" id="verse-info-collection">+ Collection</button>
      </div>
    </div>`);
  document.getElementById('verse-info-citation')?.addEventListener('click', async () => {
    const citation = formatVerseCitation(shloka, chapter, grantha);
    try { await navigator.clipboard.writeText(citation); showToast(`Copied citation for ${shloka.id}`); }
    catch { openSheet(`Citation · ${shloka.id}`, `<textarea class="textarea" rows="4" readonly>${escapeHtml(citation)}</textarea>`); }
  });
  document.getElementById('verse-info-report')?.addEventListener('click', () => openErrorReportSheet(shloka, chapter, grantha));
  document.getElementById('verse-info-collection')?.addEventListener('click', () => openAddToCollectionSheet(shloka, chapter, grantha));
}


/* Home search: verse refs jump straight in; otherwise match book / section /
   chapter titles from the manifest (no corpus download needed). */
function wireHomeSearch() {
  const input = document.getElementById('home-search');
  const results = document.getElementById('home-search-results');
  if (!input || !results) return;
  const fold = (v) => String(v || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  input.addEventListener('input', () => {
    const q = input.value.trim();
    if (!q) { results.hidden = true; results.innerHTML = ''; return; }
    const hits = [];
    const refHash = shlokaHashFromRef(q.toUpperCase());
    if (refHash && /^[A-Za-z]{2,3}\.[A-Za-z]{2,3}\.\d+\./.test(q)) {
      hits.push({ hash: refHash, title: `Open verse ${q.toUpperCase()}`, meta: 'Verse reference' });
    }
    const needle = fold(q);
    for (const g of state.manifest.granthas) {
      if (fold(g.title_en).includes(needle) || fold(g.title_sanskrit).includes(needle) || fold(g.code) === needle) {
        hits.push({ hash: `#/grantha/${g.id}`, title: formatIastTitle(g.title_en), meta: g.title_sanskrit || 'Book' });
      }
      for (const st of g.sthanas) {
        if (fold(st.title_en).includes(needle) || fold(st.title_sanskrit).includes(needle)) {
          hits.push({ hash: `#/sthana/${g.id}/${st.id}`, title: `${formatIastTitle(g.title_en)} · ${formatIastTitle(st.title_en)}`, meta: `${st.available_chapters} chapters` });
        }
        for (const ch of st.chapters) {
          if (hits.length >= 24) break;
          if (fold(ch.title_en).includes(needle) || fold(ch.title_sanskrit).includes(needle)) {
            hits.push({ hash: `#/read/${g.id}/${st.id}/${ch.adhyaya}`, title: `${g.code}.${st.code}.${ch.adhyaya} · ${formatIastTitle(ch.title_en)}`, meta: ch.title_sanskrit || formatIastTitle(g.title_en) });
          }
        }
        if (hits.length >= 24) break;
      }
      if (hits.length >= 24) break;
    }
    results.hidden = false;
    results.innerHTML = hits.length
      ? hits.map((h) => `<button type="button" class="search-hit" data-home-jump="${escapeHtml(h.hash)}">
          <div style="font-weight:600;">${escapeHtml(h.title)}</div>
          <div style="color:var(--ink-muted);font-size:0.8rem;">${escapeHtml(h.meta)}</div>
        </button>`).join('')
      : `<div class="empty-state" style="padding:1rem;"><p>No book or chapter matches. Try a verse ref like CS.SU.1.41, or open a book below to search inside it.</p></div>`;
    results.querySelectorAll('[data-home-jump]').forEach((b) => b.addEventListener('click', () => navigate(b.dataset.homeJump)));
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') results.querySelector('[data-home-jump]')?.click();
  });
}

/* ---- Helper: derive bundled commentaries per grantha from manifest metadata ---- */
function getCommentariesByGrantha(manifest) {
  const byGrantha = new Map();
  for (const item of manifest?.commentaries || []) {
    if (!item || !item.grantha || item.commentator_id === 'unattributed') continue;
    if (!byGrantha.has(item.grantha)) byGrantha.set(item.grantha, new Map());
    const works = byGrantha.get(item.grantha);
    const key = item.commentator_id || `${item.work}|${item.commentator}`;
    if (!works.has(key)) {
      const work = String(item.work || '').trim();
      const commentator = String(item.commentator || '').trim();
      works.set(key, {
        work,
        commentator,
        chapters: 0,
      });
    }
    works.get(key).chapters += 1;
  }
  return byGrantha;
}

let dravyaIndexCountsPromise = null;
function formatDravyaIndexMeta(counts) {
  if (counts && counts.herbs > 0) {
    return counts.formulations > 0
      ? `${counts.herbs} herbs · ${counts.formulations} classical formulations`
      : `${counts.herbs} herbs · searchable offline`;
  }
  return 'Single herbs & classical formulations';
}

function hydrateDravyaIndexMeta() {
  if (!dravyaIndexCountsPromise) {
    dravyaIndexCountsPromise = fetch('./assets/data/dravya-catalog.json')
      .then((r) => (r.ok ? r.json() : null))
      .then((cat) => {
        if (!cat) return null;
        const entries = Array.isArray(cat.entries) ? cat.entries : [];
        const uniqueAfi = new Set();
        for (const e of entries) {
          if (Array.isArray(e.afi_formulations)) {
            for (const id of e.afi_formulations) uniqueAfi.add(id);
          }
        }
        return {
          herbs: cat.total_entries || entries.length,
          formulations: uniqueAfi.size || cat.source_counts?.afi_formulations || 0,
        };
      })
      .catch(() => null);
  }
  dravyaIndexCountsPromise.then((counts) => {
    if (!counts || !counts.herbs) return;
    state.dravyaCounts = counts;
    const text = formatDravyaIndexMeta(counts);
    document.querySelectorAll('[data-dravya-index-meta]').forEach((el) => {
      el.textContent = text;
    });
  });
}

/* ---- View: Library (grouped texts with live commentary metadata & Dravya Index) ---- */
function renderLibrary(route) {
  setActiveNav('library');
  if (route.granthaId) state.selectedGranthaId = route.granthaId;

  const granthas = state.manifest.granthas;
  let activeGrantha = granthas.find((g) => g.id === state.selectedGranthaId) || granthas[0];
  state.selectedGranthaId = activeGrantha.id;

  // Library display grouping (manifest `phase` stays internal data, never shown).
  const LIBRARY_GROUPS = [
    { label: 'Bṛhattrayī', ids: ['charaka', 'sushruta', 'ashtanga-hridaya'] },
    { label: 'Laghutrayī', ids: ['madhava-nidana', 'sharangadhara', 'bhavaprakasha'] },
    { label: 'Nighaṇṭus', ids: ['raja-nighantu', 'dhanvantari-nighantu', 'madanapala-nighantu', 'ashtanga-nighantu'] },
  ];
  const DISPLAY_NAMES = {
    siddhayoga: 'Siddhayoga',
    rasaratnakara: 'Rasaratnakara',
    ayurvedasutram: 'Ayurvedasutram',
    'dhanvantari-nighantu': 'Dhanvantari Nighantu',
    'madanapala-nighantu': 'Madanapala Nighantu',
    'ashtanga-nighantu': 'Ashtanga Nighantu',
    bhavaprakasha: 'Bhavaprakasha',
  };
  const PARTIAL_IDS = PARTIAL_GRANTHA_IDS;
  const commentaryMap = getCommentariesByGrantha(state.manifest);

  const bookCardHtml = (g) => {
    const isActive = g.id === activeGrantha.id;
    const shortName = DISPLAY_NAMES[g.id] || formatIastTitle(g.title_en.replace(' Samhita', ' Saṃhitā'));
    const worksMap = commentaryMap.get(g.id);
    const tikaSummary = worksMap && worksMap.size > 0
      ? [...worksMap.values()]
          .map((w) => (w.work && w.commentator ? `${escapeHtml(w.work)} (${escapeHtml(w.commentator)})` : escapeHtml(w.work || w.commentator)))
          .join(' · ')
      : '';
    return `<button type="button" class="book-card ${isActive ? 'active' : ''}" data-grantha="${escapeHtml(g.id)}" aria-pressed="${isActive}">
      <div class="book-card-top">
        <span class="mono-code">${escapeHtml(g.code)}</span>
        ${PARTIAL_IDS.has(g.id) ? `<span class="partial-tag">partial</span>` : ''}
      </div>
      <span class="book-card-title">${escapeHtml(shortName)}</span>
      ${tikaSummary ? `<span class="book-card-tika"><strong>Ṭīkā:</strong> ${tikaSummary}</span>` : ''}
    </button>`;
  };

  const groupedIds = new Set(LIBRARY_GROUPS.flatMap((grp) => grp.ids));
  const otherTexts = granthas.filter((g) => !groupedIds.has(g.id));
  const groups = [
    ...LIBRARY_GROUPS.map((grp) => ({
      label: grp.label,
      items: grp.ids.map((id) => granthas.find((g) => g.id === id)).filter(Boolean),
    })),
    ...(otherTexts.length > 0 ? [{ label: 'Other Texts', items: otherTexts }] : []),
  ].filter((grp) => grp.items.length > 0);

  const tabsHtml = groups
    .map(
      (grp) => `<details class="grantha-group" ${grp.items.some((g) => g.id === activeGrantha.id) ? 'open' : ''}>
        <summary class="grantha-group-label">${escapeHtml(grp.label)} <span class="grantha-group-count">${grp.items.length} book${grp.items.length === 1 ? '' : 's'}</span></summary>
        <div class="book-card-grid">${grp.items.map(bookCardHtml).join('')}</div>
      </details>`
    )
    .join('');

  const sthanaCardsHtml = activeGrantha.sthanas
    .map((st) => {
      const hasChapters = st.available_chapters > 0;
      const cachedCount = st.chapters.filter((c) => state.cachedChapters.has(c.path)).length;
      const completedCount = st.chapters.filter((c) => {
        const p = state.progress.get(makeChapterKey(activeGrantha.id, st.id, c.adhyaya));
        return p?.completed;
      }).length;
      const startedCount = st.chapters.filter((c) => {
        const p = state.progress.get(makeChapterKey(activeGrantha.id, st.id, c.adhyaya));
        return !p?.completed && (p?.read_ids?.length || 0) > 0;
      }).length;

      return `<button type="button" class="sthana-card ${hasChapters ? '' : 'empty'}" data-sthana="${escapeHtml(st.id)}" ${hasChapters ? '' : 'aria-disabled="false"'}>
        <div class="sthana-card-top">
          <span class="mono-code">${escapeHtml(activeGrantha.code)}.${escapeHtml(st.code)} · #${st.order}</span>
          ${
            hasChapters
              ? `<span class="badge accent">${st.available_chapters}/${st.chapter_count} ch</span>`
              : `<span class="badge">Coming soon</span>`
          }
        </div>
        <h3 class="sthana-title">${escapeHtml(formatIastTitle(st.title_en))}</h3>
        <p class="sthana-deva">${escapeHtml(st.title_sanskrit)}</p>
        <div class="sthana-foot">
          <span>${st.chapter_count} adhyāyas</span>
          <span>${
            hasChapters
              ? `${completedCount}/${st.available_chapters} read${startedCount > 0 ? ` · ${startedCount} active` : ''}${cachedCount > 0 ? ` · ${cachedCount} cached` : ''}`
              : 'Not yet added'
          }</span>
        </div>
      </button>`;
    })
    .join('');

  const recent = state.recents[0];
  const continueHtml = recent
    ? `<button type="button" class="continue-card" id="home-continue">
         <span class="continue-label">Continue reading</span>
         <span class="continue-ref">${escapeHtml(recent.id)}</span>
         <span class="continue-meta">${escapeHtml(recent.title_en || 'Resume where you left off')}${recent.excerpt ? ` · ${escapeHtml(recent.excerpt)}` : ''}</span>
       </button>`
    : '';

  appEl.innerHTML = `
    ${renderStatusStrip()}
    <section class="library-hero home-hero">
      <div class="search-bar home-search">
        ${ICONS.search}
        <input type="search" id="home-search" class="search-input" placeholder="Search books, chapters, or a verse ref (CS.SU.1.41)…" autocomplete="off" spellcheck="false" aria-label="Search books, chapters, or verse reference" />
      </div>
      <div id="home-search-results" class="search-results" hidden></div>
      ${continueHtml}
    </section>

    <section class="library-pillar" aria-label="Saṁhitās and Nighaṇṭus">
      <div class="library-pillar-head">
        <h1 class="library-pillar-title">Saṁhitās &amp; Nighaṇṭus</h1>
      </div>
      <div class="grantha-switcher" role="tablist" aria-label="Select Samhita">
        ${tabsHtml}
      </div>
    </section>

    <section class="library-pillar" aria-label="Dravya Index">
      <div class="library-pillar-head">
        <h2 class="library-pillar-title">Dravya Index</h2>
      </div>
      <a href="#/dravya-catalog" class="dravya-quick-card dravya-index-card">
        <span class="mono-code">MATERIA MEDICA</span>
        <strong>Dravya Explorer</strong>
        <span data-dravya-index-meta>${escapeHtml(formatDravyaIndexMeta(state.dravyaCounts))}</span>
      </a>
    </section>

    <section class="grantha-meta">
      <div>
        <p class="grantha-sanskrit">${escapeHtml(activeGrantha.title_sanskrit)}</p>
        <h2>${escapeHtml(formatIastTitle(activeGrantha.title_en))}</h2>
        <p class="grantha-author">${escapeHtml(activeGrantha.author)}</p>
      </div>
      <button type="button" class="btn ghost sm" id="btn-about-grantha" aria-label="About this text: edition, licence and provenance"><span class="info-sign" aria-hidden="true">${ICONS.more}</span> About this text</button>
    </section>

    <section class="sthana-grid" aria-label="Sthanas">
      ${sthanaCardsHtml}
    </section>
  `;

  hydrateDravyaIndexMeta();

  wireStatusStrip();
  document.getElementById('home-continue')?.addEventListener('click', () => {
    navigate(recent ? `#/read/${recent.grantha}/${recent.sthana}/${recent.adhyaya}/${encodeURIComponent(recent.id)}` : '#/read/charaka/sutrasthana/1');
  });
  wireHomeSearch();
  appEl.querySelectorAll('[data-grantha]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedGranthaId = btn.dataset.grantha;
      navigate(`#/grantha/${state.selectedGranthaId}`);
    });
  });
  appEl.querySelectorAll('[data-sthana]').forEach((btn) => {
    btn.addEventListener('click', () => {
      navigate(`#/sthana/${activeGrantha.id}/${btn.dataset.sthana}`);
    });
  });
  document.getElementById('btn-about-grantha')?.addEventListener('click', () => openGranthaAboutSheet(activeGrantha));
}

/* ---- View: Sthana (Chapter List + Client-Side Search + Offline Cache) ---- */
async function renderSthana(granthaId, sthanaId) {
  const myToken = ++activeRenderToken;
  const sthanaHash = `#/sthana/${granthaId}/${sthanaId}`;
  setActiveNav('library');
  const grantha = state.manifest.granthas.find((g) => g.id === granthaId);
  const sthana = grantha?.sthanas.find((s) => s.id === sthanaId);
  if (!grantha || !sthana) {
    navigate('#/library');
    return;
  }

  const chapterMap = new Map(sthana.chapters.map((c) => [c.adhyaya, c]));
  const rows = [];
  for (let i = 1; i <= sthana.chapter_count; i++) {
    const meta = chapterMap.get(i);
    if (meta) {
      const pKey = makeChapterKey(grantha.id, sthana.id, i);
      const prog = state.progress.get(pKey);
      const readCount = prog?.read_ids?.length || 0;
      const pct = meta.verse_count > 0 ? Math.min(100, Math.round((readCount / meta.verse_count) * 100)) : 0;
      const bookmarkedInCh = [...state.bookmarks.values()].filter(
        (b) => b.grantha === grantha.id && b.sthana === sthana.id && b.adhyaya === i
      ).length;
      const isCached = state.cachedChapters.has(meta.path);

      rows.push(`<button type="button" class="chapter-row" data-adhyaya="${i}">
        <span class="chapter-num">${String(i).padStart(2, '0')}</span>
        <div class="chapter-info">
          <div class="chapter-title-en">${escapeHtml(formatIastTitle(meta.title_en))}</div>
          <div class="chapter-title-sa">${escapeHtml(meta.title_sanskrit)}</div>
          <div class="row" style="margin-top:0.35rem;">
            <span class="badge">${meta.verse_count} shloka${meta.verse_count === 1 ? '' : 's'}</span>
            ${bookmarkedInCh > 0 ? `<span class="badge accent">${bookmarkedInCh} saved</span>` : ''}
            ${isCached ? `<span class="badge">offline</span>` : ''}
          </div>
        </div>
        <div class="chapter-progress">
          <span>${prog?.completed ? 'Done' : readCount > 0 ? `${readCount}/${meta.verse_count}` : `${pct}%`}</span>
          <div class="progress-track"><div class="progress-fill" style="width:${prog?.completed ? 100 : pct}%"></div></div>
        </div>
      </button>`);
    } else {
      rows.push(`<div class="chapter-row locked" aria-disabled="true">
        <span class="chapter-num">${String(i).padStart(2, '0')}</span>
        <div class="chapter-info">
          <div class="chapter-title-en" style="color:var(--ink-muted);">Adhyāya ${i} — Not yet ingested</div>
          <div class="chapter-title-sa" style="font-family:var(--font-mono);font-size:0.7rem;">data/samhita/${escapeHtml(grantha.id)}/${escapeHtml(sthana.id)}/chapter-${String(i).padStart(2, '0')}.json</div>
        </div>
        <span class="badge">pending</span>
      </div>`);
    }
  }

  appEl.innerHTML = `
    ${renderStatusStrip()}
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <button type="button" data-crumb="#/grantha/${escapeHtml(grantha.id)}">${escapeHtml(formatIastTitle(grantha.title_en))}</button>
      <span>/</span>
      <span>${escapeHtml(formatIastTitle(sthana.title_en))}</span>
    </nav>

    <section class="sthana-header">
      <div>
        <p class="eyebrow">${escapeHtml(grantha.code)}.${escapeHtml(sthana.code)} · ${sthana.available_chapters} of ${sthana.chapter_count} chapters available</p>
        <h1 class="page-title">${escapeHtml(formatIastTitle(sthana.title_en))}</h1>
        <p class="grantha-sanskrit" style="margin:0;">${escapeHtml(sthana.title_sanskrit)}</p>
      </div>
      ${
        sthana.available_chapters > 0
          ? `<button type="button" class="btn primary sm" id="btn-cache-sthana">${ICONS.download} <span>Cache Sthana Offline</span></button>`
          : ''
      }
    </section>

    ${
      sthana.available_chapters > 0
        ? `<div class="search-bar">
             ${ICONS.search}
             <input type="search" id="sthana-search" class="search-input" placeholder="Search ${escapeHtml(sthana.title_en)} by ref (${escapeHtml(grantha.code)}.${escapeHtml(sthana.code)}.1.1), Devanagari, or IAST (diacritic-insensitive)…" autocomplete="off" spellcheck="false" />
           </div>
           <div id="search-results" class="search-results" hidden></div>`
        : ''
    }

    <section class="chapter-list" aria-label="Chapters">
      ${rows.join('')}
    </section>
  `;

  wireStatusStrip();
  appEl.querySelectorAll('[data-crumb]').forEach((b) =>
    b.addEventListener('click', () => navigate(b.dataset.crumb))
  );
  appEl.querySelectorAll('[data-adhyaya]').forEach((btn) =>
    btn.addEventListener('click', () => {
      if (btn.dataset.navigating === '1') return;
      btn.dataset.navigating = '1';
      btn.disabled = true;
      btn.setAttribute('aria-busy', 'true');
      navigate(`#/read/${grantha.id}/${sthana.id}/${btn.dataset.adhyaya}`);
    })
  );

  const cacheBtn = document.getElementById('btn-cache-sthana');
  if (cacheBtn) {
    cacheBtn.addEventListener('click', async () => {
      cacheBtn.disabled = true;
      const span = cacheBtn.querySelector('span');
      const result = await cacheSthanaOffline(sthana, (done, total) => {
        span.textContent = `Caching ${done}/${total}…`;
      });
      state.cachedChapters = await getCachedChapterSet();
      state.crossSearchCache.delete(`cached::${grantha.id}/${sthana.id}`);
      span.textContent = `Cached ${result.cached}/${result.total}`;
      showToast(`Saved ${result.cached} chapter(s) for offline reading.`);
      setTimeout(() => {
        if (myToken === activeRenderToken && location.hash === sthanaHash) {
          renderSthana(granthaId, sthanaId);
        }
      }, 600);
    });
  }

  const searchInput = document.getElementById('sthana-search');
  const resultsEl = document.getElementById('search-results');
  if (searchInput && resultsEl) {
    const searchKey = `${grantha.id}/${sthana.id}`;
    let searchSeq = 0;

    const ensureIndex = async ({ showProgress = false } = {}) => {
      try {
        return await state.sthanaSearchCache.getOrBuild(searchKey, async () => {
          const total = sthana.chapters.length;
          if (showProgress) {
            resultsEl.hidden = false;
            resultsEl.setAttribute('aria-busy', 'true');
            resultsEl.innerHTML = `<div class="empty-state" style="padding:1.1rem;"><p>Loading ${total} chapter(s) for search…</p></div>`;
          }
          const chapters = await loadSthanaChapters(sthana, {
            onProgress: (done, count) => {
              if (myToken !== activeRenderToken || !searchInput.value.trim()) return;
              resultsEl.hidden = false;
              resultsEl.setAttribute('aria-busy', 'true');
              resultsEl.innerHTML = `<div class="empty-state" style="padding:1.1rem;"><p>Indexing ${done}/${count} chapter(s)…</p></div>`;
            },
          });
          return buildSthanaIndex(chapters);
        });
      } finally {
        resultsEl.removeAttribute('aria-busy');
      }
    };

    const runSearch = async () => {
      const seq = ++searchSeq;
      const q = searchInput.value.trim();
      if (!q) {
        resultsEl.hidden = true;
        resultsEl.removeAttribute('aria-busy');
        resultsEl.innerHTML = '';
        return;
      }
      const sthanaIndex = await ensureIndex({ showProgress: true });
      if (myToken !== activeRenderToken || seq !== searchSeq) return;
      if (searchInput.value.trim() !== q) return;
      const hits = searchSthanaIndex(sthanaIndex, q);
      resultsEl.hidden = false;
      if (hits.length === 0) {
        resultsEl.innerHTML = `<div class="empty-state" style="padding:1.4rem;"><p>No matching shlokas in loaded ${escapeHtml(sthana.title_en)} chapters.</p></div>`;
        return;
      }
      resultsEl.innerHTML = hits
        .map(
          (h) => `<button type="button" class="result-item" data-hit-hash="#/read/${escapeHtml(h.grantha)}/${escapeHtml(h.sthana)}/${h.adhyaya}/${encodeURIComponent(h.id)}">
            <div class="row-between">
              <span class="shloka-ref">${highlightMatch(h.id, q)}</span>
              <span class="badge">Ch. ${h.adhyaya} · ${escapeHtml(h.title_en)}</span>
            </div>
            <div class="result-deva">${highlightMatch(h.devanagari, q)}</div>
            ${h.translit ? `<div style="font-size:0.78rem;color:var(--ink-muted);font-style:italic;">${highlightMatch(h.translit, q)}</div>` : ''}
          </button>`
        )
        .join('');
      resultsEl.querySelectorAll('[data-hit-hash]').forEach((b) =>
        b.addEventListener('click', () => {
          if (b.dataset.navigating === '1') return;
          b.dataset.navigating = '1';
          b.disabled = true;
          navigate(b.dataset.hitHash);
        })
      );
    };

    searchInput.addEventListener('focus', () => {
      ensureIndex({ showProgress: false }).catch(() => {});
    }, { once: true });
    searchInput.addEventListener('input', () => {
      runSearch().catch(() => {
        if (myToken !== activeRenderToken) return;
        resultsEl.hidden = false;
        resultsEl.innerHTML = `<div class="empty-state" style="padding:1.1rem;"><p>Search index could not be loaded while offline.</p></div>`;
      });
    });
  }
}

/* ---- Shloka Card Renderer ---- */
function getTranslationEntries(shloka) {
  const map = {};
  if (shloka.translations) {
    for (const [lang, entry] of Object.entries(shloka.translations)) {
      map[lang] = { ...entry, origin: 'corpus' };
    }
  }
  for (const [cacheKey, entry] of state.translationsCache.entries()) {
    if (entry.shloka_id === shloka.id) {
      map[entry.lang] = {
        text: entry.text,
        source: `${entry.source} (local cache)`,
        updated_at: entry.updated_at,
        verification_status: entry.verification_status || 'draft',
        origin: 'local',
      };
    }
  }
  return map;
}

function renderShlokaCard(shloka, chapter, { isFocused = false } = {}) {
  const isBookmarked = state.bookmarks.has(shloka.id);
  const note = state.notes.get(shloka.id);
  const trMap = getTranslationEntries(shloka);
  const trLangs = Object.keys(trMap);
  const trOpen = state.expandedTranslations.has(shloka.id);

  // Display-only compound spacing breaks the continuous shirorekha rail
  // in long compounds (stored text untouched; exact IAST alignment only).
  const iastLines = String(shloka.transliteration || '').split(/\r?\n/);
  const renderClickableLine = (lineText, verseId, iastLine = '') =>
    renderSanskritLineHtml(spaceCompoundBoundaries(lineText, iastLine), verseId, { clickable: true });

  const isRecallRevealed = state.revealedClozes.has(shloka.id);
  const shlokaRating = state.shlokaSrRatings.get(shloka.id) || null;
  const clozePlan = state.recallMode
    ? buildClozeSegments(shloka, { usePadaBreaks: state.settings.showPadaBreaks })
    : null;

  const textBlock = state.recallMode
    ? clozePlan.mode === 'lines'
      ? `<div class="shloka-padas" lang="sa">${clozePlan.segments
          .map((seg) => {
            if (!seg.masked) return `<span class="cloze-line">${isolateDandaHtml(seg.text)}</span>`;
            const shown = isRecallRevealed;
            return `<button type="button" class="cloze-seg cloze-line ${shown ? 'revealed' : 'masked'}" data-action="recall-toggle" data-id="${escapeHtml(shloka.id)}" aria-expanded="${shown}" aria-label="${shown ? 'Hide masked line' : 'Tap to reveal masked line'}">${isolateDandaHtml(seg.text)}</button>`;
          })
          .join('')}</div>`
      : `<div class="shloka-devanagari" lang="sa">${clozePlan.segments
          .map((seg) => {
            if (!seg.masked) return isolateDandaHtml(seg.text);
            const shown = isRecallRevealed;
            return `<button type="button" class="cloze-seg ${shown ? 'revealed' : 'masked'}" data-action="recall-toggle" data-id="${escapeHtml(shloka.id)}" aria-expanded="${shown}" aria-label="${shown ? 'Hide masked word' : 'Tap to reveal masked word'}">${isolateDandaHtml(seg.text)}</button>`;
          })
          .join(' ')}</div>`
    : state.settings.showPadaBreaks && Array.isArray(shloka.pada_breaks) && shloka.pada_breaks.length > 0
      ? `<div class="shloka-padas">${shloka.pada_breaks.map((p, i) => `<div class="shloka-pada" lang="sa">${renderClickableLine(p, shloka.id, shloka.pada_breaks.length === iastLines.length ? iastLines[i] : '')}</div>`).join('')}</div>`
      : `<div class="shloka-devanagari" lang="sa">${String(shloka.sanskrit_devanagari || '')
          .split(/\r?\n/)
          .map((line, i, lines) => renderClickableLine(line, shloka.id, lines.length === iastLines.length ? iastLines[i] : ''))
          .join('\n')}</div>`;

  const recallBlock = state.recallMode
    ? `<div class="recall-bar" data-recall-bar="${escapeHtml(shloka.id)}">
         <div class="recall-bar-head">
           <span class="row" style="gap:0.4rem;">
             <span class="badge draft">${escapeHtml(shloka.verification_status || 'draft')}</span>
             <span style="font-size:0.76rem;color:var(--ink-muted);">${isRecallRevealed ? 'Rate your recall' : 'Tap masked text or Reveal to check'}</span>
           </span>
           <button type="button" class="btn sm ${isRecallRevealed ? '' : 'primary'}" data-action="recall-toggle" data-id="${escapeHtml(shloka.id)}" aria-expanded="${isRecallRevealed}">${isRecallRevealed ? 'Hide' : 'Reveal'}</button>
         </div>
         <div class="recall-ratings" role="group" aria-label="Shloka recall rating">
           <button type="button" class="btn sm ${shlokaRating?.quality === 2 ? 'primary' : ''}" data-shloka-sr-q="2" data-id="${escapeHtml(shloka.id)}">Wrong (2)</button>
           <button type="button" class="btn sm ${shlokaRating?.quality === 3 ? 'primary' : ''}" data-shloka-sr-q="3" data-id="${escapeHtml(shloka.id)}">Guess (3)</button>
           <button type="button" class="btn sm ${shlokaRating?.quality === 4 ? 'primary' : ''}" data-shloka-sr-q="4" data-id="${escapeHtml(shloka.id)}">Good (4)</button>
           <button type="button" class="btn sm ${shlokaRating?.quality === 5 ? 'primary' : ''}" data-shloka-sr-q="5" data-id="${escapeHtml(shloka.id)}">Easy (5)</button>
           ${shlokaRating ? `<span class="mono-code">${shlokaRating.intervalDays}d</span>` : ''}
         </div>
       </div>`
    : '';

  // IAST is opt-in (default off): Devanagari only until the reader
  // toolbar / sticky IAST toggle is switched on. See DEFAULT_SETTINGS.
  const translitBlock =
    !state.recallMode && state.settings.showTransliteration && shloka.transliteration
      ? `<div class="shloka-translit" data-iast="verse" lang="sa-Latn">${escapeHtml(shloka.transliteration)}</div>`
      : '';

  const noteBlock = note
    ? `<div class="user-note-preview">
         <div class="note-head">
           <span>Study Note</span>
           <button type="button" data-action="note" data-id="${escapeHtml(shloka.id)}" style="color:var(--accent-text);">Edit</button>
         </div>
         <div>${escapeHtml(note.body)}</div>
       </div>`
    : '';

  const translationContent = trLangs.length
    ? trLangs
        .map((lang) => {
          const e = trMap[lang];
          const hiddenForDrift = e.origin === 'corpus' && e.drift_status === 'major_drift';
          return `<div>
            <div style="display:flex;align-items:center;gap:0.4rem;margin-bottom:0.35rem;">
              <span style="font-size:0.72rem;letter-spacing:0.04em;color:var(--ink-muted);">${escapeHtml(lang.toUpperCase())}</span>
              <button type="button" class="icon-btn verse-info-btn" data-action="tr-info" data-id="${escapeHtml(shloka.id)}" data-lang="${escapeHtml(lang)}" aria-label="Details, source and status for ${escapeHtml(lang.toUpperCase())} translation">${ICONS.more}</button>
            </div>
            ${
              hiddenForDrift
                ? `<div class="translation-queued">
                     <div>
                       <strong style="font-size:0.84rem;">Draft translation hidden pending recheck</strong>
                       <p style="margin:0.25rem 0 0;color:var(--ink-muted);font-size:0.8rem;">This verse's Sanskrit mūla drifted significantly after the SARIT TEI re-import. The draft translation remains preserved in the corpus JSON until rechecked, or you can save a personal cached translation locally.</p>
                     </div>
                   </div>`
                : `<div>${escapeHtml(e.text)}</div>
                   ${Array.isArray(e.word_by_word) && e.word_by_word.length ? `<div class="tr-word-by-word" style="margin-top:0.5rem;font-size:0.85rem;">${e.word_by_word.map((w) => `<div><em>${escapeHtml(w.term)}</em> — ${escapeHtml(w.gloss)}</div>`).join('')}</div>` : ''}`
            }
          </div>`;
        })
        .join('<hr style="border:none;border-top:1px solid var(--hairline);margin:0.75rem 0;">')
    : `<div class="translation-queued">
         <div>
           <strong style="font-size:0.84rem;">No translation for this verse yet</strong>
           <p style="margin:0.25rem 0 0;color:var(--ink-muted);font-size:0.8rem;">You can add your own translation below. It is saved only on this device.</p>
         </div>
       </div>`;

  const mnemonic = state.mnemonics.get(`shloka::${shloka.id}`);
  const examTagsHtml =
    Array.isArray(shloka.exam_tags) && shloka.exam_tags.length > 0
      ? `<span class="shloka-meter">${shloka.exam_tags.map((t) => escapeHtml(t)).join(' · ')}</span>`
      : '';
  const hooksHtml =
    Array.isArray(shloka.high_yield_hooks) && shloka.high_yield_hooks.length > 0
      ? `<div class="hy-hooks">
           <span class="mono-code">HIGH-YIELD HOOKS</span>
           <ul>${shloka.high_yield_hooks.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}</ul>
         </div>`
      : '';
  const mnemonicBlock = mnemonic
    ? `<div class="user-note-preview" style="background:var(--surface);border-color:var(--hairline-strong);">
         <div class="note-head" style="color:var(--ink-secondary);">
           <span>Mnemonic</span>
           <button type="button" data-action="mnemonic" data-id="${escapeHtml(shloka.id)}" style="color:var(--accent-text);">Edit</button>
         </div>
         <div>${escapeHtml(mnemonic.body)}${mnemonic.comparative_note ? `\n<span style="color:var(--ink-muted);font-size:0.82rem;">${escapeHtml(mnemonic.comparative_note)}</span>` : ''}</div>
       </div>`
    : '';

  const rawDrawerTab = state.drawerTabs.get(shloka.id) || 'translation';
  const drawerTab = ['translation', 'tika', 'linked'].includes(rawDrawerTab) ? rawDrawerTab : 'translation';

  const tikaRecords = (state.currentCommentary || []).filter(
    (r) => Array.isArray(r.verse_refs) && r.verse_refs.includes(shloka.id)
  );
  const tikaContent = tikaRecords.length
    ? tikaRecords
        .map(
          (r) => `<div style="margin-bottom:0.85rem;">
            <div style="display:flex;flex-wrap:wrap;gap:0.4rem;align-items:center;margin-bottom:0.35rem;">
              <strong style="font-family:var(--font-serif);">${escapeHtml(r.commentator)}</strong>
              <span style="color:var(--ink-muted);font-size:0.8rem;">${escapeHtml(r.work)}</span>
              <button type="button" class="icon-btn verse-info-btn" data-action="tika-info" data-id="${escapeHtml(shloka.id)}" data-tika="${escapeHtml(r.id)}" aria-label="Details, source and status for ${escapeHtml(r.commentator)} tika">${ICONS.more}</button>
            </div>
            <div class="tika-text" lang="sa">${escapeHtml(r.text_devanagari)}</div>
            ${state.settings.showTransliteration && r.text_iast ? `<div class="shloka-translit" data-iast="tika" lang="sa-Latn" style="margin-top:0.4rem;">${escapeHtml(r.text_iast)}</div>` : ''}
          </div>`
        )
        .join('<hr style="border:none;border-top:1px solid var(--hairline);margin:0.75rem 0;">')
    : `<p style="margin:0;color:var(--ink-muted);font-size:0.84rem;">No tika bundled for this verse yet. Commentary layer (eTexts CC0 1.0, draft): Cakrapāṇidatta on Charaka (120 ch), Aruṇadatta (120 ch) &amp; Hemādri (49 ch) on Aṣṭāṅgahṛdaya, Madhukośa &amp; Ātaṅkadarpaṇa on Mādhava Nidāna, and Āḍhamalla &amp; Kāśīrāma on Śārṅgadhara.</p>`;

  let drawerBody = '';
  if (drawerTab === 'tika') {
    drawerBody = tikaContent;
  } else if (drawerTab === 'linked') {
    drawerBody = `<div style="font-size:0.84rem;line-height:1.55;color:var(--ink-secondary);">
      <p style="margin:0 0 0.65rem;">Practice questions linked to this verse and chapter (<strong>${escapeHtml(chapter.title_en || `Adhyāya ${chapter.adhyaya}`)}</strong>).</p>
      <div class="row" style="gap:0.45rem;">
        <button type="button" class="btn primary sm" data-action="chapter-quiz" data-id="${escapeHtml(shloka.id)}">Open Chapter Micro-Quiz</button>
        <button type="button" class="btn ghost sm" data-action="mnemonic" data-id="${escapeHtml(shloka.id)}">${mnemonic ? 'Edit Mnemonic' : '+ Mnemonic'}</button>
      </div>
    </div>`;
  } else {
    drawerBody = `${translationContent}
      <div class="row" style="margin-top:0.7rem;">
        <button type="button" class="btn sm" data-action="add-tr" data-id="${escapeHtml(shloka.id)}">${trLangs.length ? 'Edit my translation' : 'Add my translation'}</button>
        <button type="button" class="btn ghost sm" data-action="mnemonic" data-id="${escapeHtml(shloka.id)}">${mnemonic ? 'Edit Mnemonic' : '+ Mnemonic'}</button>
      </div>`;
  }

  return `<article class="shloka-card ${isFocused ? 'focused source-highlight' : ''} ${trOpen ? 'drawer-open' : ''}" id="verse-${escapeHtml(shloka.id)}" data-verse-id="${escapeHtml(shloka.id)}">
   <div class="verse-main">
    <div class="shloka-card-head">
      <div class="shloka-ref-group">
        <span class="shloka-ref">${escapeHtml(shloka.id)}</span>
        ${shloka.meter ? `<span class="shloka-meter">· ${escapeHtml(shloka.meter)}</span>` : ''}
        ${examTagsHtml}
      </div>
      <div class="shloka-actions">
        <button type="button" class="icon-btn ${isBookmarked ? 'active' : ''}" data-action="bookmark" data-id="${escapeHtml(shloka.id)}" aria-label="${isBookmarked ? 'Remove bookmark' : 'Bookmark shloka'}" aria-pressed="${isBookmarked}">
          ${ICONS.bookmark(isBookmarked)}
        </button>
        <button type="button" class="icon-btn ${note ? 'active' : ''}" data-action="note" data-id="${escapeHtml(shloka.id)}" aria-label="Study note">
          ${ICONS.note}
        </button>
        <button type="button" class="icon-btn verse-info-btn" data-action="verse-info" data-id="${escapeHtml(shloka.id)}" aria-label="Verse details, source and actions for ${escapeHtml(shloka.id)}">${ICONS.more}</button>
        <button type="button" class="icon-btn" data-action="copy" data-id="${escapeHtml(shloka.id)}" aria-label="Copy shloka">
          ${ICONS.copy}
        </button>
      </div>
    </div>

    ${textBlock}
    ${translitBlock}
    ${recallBlock}
    ${hooksHtml}
    ${noteBlock}
    ${mnemonicBlock}

    <div class="verse-detail-buttons" role="tablist" aria-label="Verse details">
      <button type="button" class="btn sm ${trOpen && drawerTab === 'translation' ? 'primary' : ''}" data-action="drawer-tab" data-tab="translation" data-id="${escapeHtml(shloka.id)}" aria-expanded="${trOpen && drawerTab === 'translation'}">Translation${trLangs.length ? ` (${trLangs.length})` : ''}</button>
      <button type="button" class="btn sm ${trOpen && drawerTab === 'tika' ? 'primary' : ''}" data-action="drawer-tab" data-tab="tika" data-id="${escapeHtml(shloka.id)}" aria-expanded="${trOpen && drawerTab === 'tika'}">Tika${tikaRecords.length ? ` (${tikaRecords.length})` : ''}</button>
      <button type="button" class="btn sm ${trOpen && drawerTab === 'linked' ? 'primary' : ''}" data-action="drawer-tab" data-tab="linked" data-id="${escapeHtml(shloka.id)}" aria-expanded="${trOpen && drawerTab === 'linked'}">Linked questions</button>
    </div>
   </div>
   ${trOpen ? `<div class="verse-side"><div class="translation-panel" aria-label="${drawerTab === 'tika' ? 'Tika commentary' : drawerTab === 'linked' ? 'Linked questions' : 'Translation'}">${drawerBody}</div></div>` : ''}

    <div class="shloka-foot">
      <span class="row" style="gap:0.45rem;flex-wrap:wrap;">
        <button type="button" class="btn ghost sm" data-action="mnemonic" data-id="${escapeHtml(shloka.id)}" style="padding:0.15rem 0.45rem;font-size:0.68rem;">${mnemonic ? 'Mnemonic' : '+ Mnemonic'}</button>
        <button type="button" class="btn ghost sm" data-action="share-card" data-id="${escapeHtml(shloka.id)}" style="padding:0.15rem 0.45rem;font-size:0.68rem;">Share card</button>
        <button type="button" class="btn ghost sm" data-action="flag-shloka" data-id="${escapeHtml(shloka.id)}" style="padding:0.15rem 0.45rem;font-size:0.68rem;">Flag</button>
        <span>Adhyāya ${chapter.adhyaya} · v.${escapeHtml(String(shloka.verse_number))}</span>
      </span>
    </div>
  </article>`;
}

/* ---- Stage 3: Collapsible Reader Context Drawer ---- */
function updateContextDrawerTriggers() {
  const open = Boolean(state.contextDrawerOpen);
  for (const id of ['btn-context-drawer', 'btn-sticky-context']) {
    const btn = document.getElementById(id);
    if (!btn) continue;
    btn.setAttribute('aria-expanded', String(open));
    btn.classList.toggle('primary', open && id === 'btn-context-drawer');
    btn.classList.toggle('active', open && id === 'btn-sticky-context');
  }
}

function closeContextDrawer() {
  state.contextDrawerOpen = false;
  if (ctxDrawerEl) ctxDrawerEl.hidden = true;
  if (ctxBackdropEl) ctxBackdropEl.hidden = true;
  document.body.classList.remove('context-drawer-open');
  updateContextDrawerTriggers();
}

async function ensureContextPyqsLoaded() {
  if (state.contextPyqStatus === 'ready' || state.contextPyqStatus === 'loading') return;
  state.contextPyqStatus = 'loading';
  try {
    const data = await loadAllQuestions();
    state.contextPyqCache = Array.isArray(data?.questions) ? data.questions : [];
    state.contextPyqStatus = 'ready';
  } catch {
    state.contextPyqCache = [];
    state.contextPyqStatus = 'error';
  }
  if (state.contextDrawerOpen && state.contextDrawerTab === 'pyqs') {
    await renderContextDrawer();
  }
}

async function renderContextDrawer() {
  if (!ctxDrawerEl || !state.contextDrawerOpen) {
    closeContextDrawer();
    return;
  }
  const chapter = state.currentChapter;
  const shlokas = Array.isArray(chapter?.shlokas) ? chapter.shlokas : [];
  const shloka = shlokas.find((s) => s.id === state.activeVerseRef) || shlokas[state.singleIndex] || shlokas[0] || null;
  const tab = normalizeContextTab(state.contextDrawerTab);
  state.contextDrawerTab = tab;

  let srRecord = null;
  if (shloka && tab === 'recall') {
    try {
      srRecord = await getOne('sr_queue', makeShlokaSrKey(shloka.id));
    } catch {
      srRecord = null;
    }
  }
  const linkedPyqs =
    shloka && state.contextPyqStatus === 'ready'
      ? findLinkedPyqsForVerse(shloka.id, state.contextPyqCache)
      : [];

  ctxDrawerEl.innerHTML = renderContextDrawerInnerHtml({
    shloka,
    chapter,
    activeTab: tab,
    commentaryRecords: state.currentCommentary || [],
    linkedPyqs,
    pyqStatus: state.contextPyqStatus,
    showTransliteration: Boolean(state.settings.showTransliteration),
    usePadaBreaks: Boolean(state.settings.showPadaBreaks),
    recallRevealed: shloka ? state.revealedClozes.has(shloka.id) : false,
    srRecord,
    glossIndex: state.currentGlossIndex,
    glossQuery: state.contextGlossQuery,
  });

  ctxDrawerEl.hidden = false;
  if (ctxBackdropEl) ctxBackdropEl.hidden = false;
  document.body.classList.add('context-drawer-open');
  updateContextDrawerTriggers();

  // Wire drawer controls
  ctxDrawerEl.querySelector('#btn-ctx-close')?.addEventListener('click', closeContextDrawer);
  ctxDrawerEl.querySelector('[data-ctx-flag-shloka]')?.addEventListener('click', () => {
    const sh = (state.currentChapter?.shlokas || []).find((s) => s.id === shloka?.id) || shloka;
    if (sh) {
      openFlagSheet({
        kind: 'shloka',
        id: sh.id,
        grantha: state.contextGrantha?.title_en || state.contextGrantha?.id || '',
        chapter: `${state.contextSthana?.title_en || state.contextSthana?.id || ''} Ch. ${state.currentChapter?.adhyaya || ''}`.trim(),
        defaultErrorType: 'ocr_typo',
      });
    }
  });
  ctxDrawerEl.querySelector('[data-ctx-open-university-pyq]')?.addEventListener('click', () => {
    closeContextDrawer();
  });
  ctxDrawerEl.querySelector('[data-ctx-open-about]')?.addEventListener('click', () => {
    closeContextDrawer();
  });
  ctxDrawerEl.querySelector('[data-ctx-open-dravya]')?.addEventListener('click', () => {
    closeContextDrawer();
  });
  ctxDrawerEl.querySelectorAll('[data-ctx-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.contextDrawerTab = normalizeContextTab(btn.dataset.ctxTab);
      if (state.contextDrawerTab === 'pyqs' && state.contextPyqStatus === 'idle') {
        void ensureContextPyqsLoaded();
      }
      void renderContextDrawer();
    });
  });

  ctxDrawerEl.querySelectorAll('[data-ctx-tika-info]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const rec = (state.currentCommentary || []).find((r) => r.id === btn.dataset.ctxTikaInfo);
      if (rec) openTikaInfoSheet(rec);
    });
  });

  ctxDrawerEl.querySelectorAll('[data-ctx-open-quiz]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const g = state.contextGrantha;
      const st = state.contextSthana;
      if (!g || !st || !chapter) return;
      closeContextDrawer();
      setActiveNav('practice');
      launchChapterMicroQuiz(
        {
          appEl,
          manifest: state.manifest,
          settings: state.settings,
          navigate,
          openSheet,
          closeSheet,
          showToast,
          renderStatusStrip,
          wireStatusStrip,
        },
        g.id,
        st.id,
        chapter.adhyaya,
        shlokas.map((s) => s.id)
      );
    });
  });

  ctxDrawerEl.querySelector('#btn-ctx-gloss-find')?.addEventListener('click', () => {
    state.contextGlossQuery = ctxDrawerEl.querySelector('#ctx-gloss-input')?.value || '';
    void renderContextDrawer();
  });
  ctxDrawerEl.querySelector('#ctx-gloss-input')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      state.contextGlossQuery = e.currentTarget.value || '';
      void renderContextDrawer();
    }
  });

  ctxDrawerEl.querySelectorAll('[data-ctx-recall-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const vid = btn.dataset.ctxRecallToggle;
      if (state.revealedClozes.has(vid)) state.revealedClozes.delete(vid);
      else state.revealedClozes.add(vid);
      void renderContextDrawer();
    });
  });

  ctxDrawerEl.querySelectorAll('[data-ctx-sr-q]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const vid = btn.dataset.id;
      const quality = Number(btn.dataset.ctxSrQ);
      const saved = await scheduleSrReview(makeShlokaSrKey(vid), quality, Date.now(), {
        examMode: 'shloka_recall',
        examDate: state.settings.examDate || null,
      });
      state.shlokaSrRatings.set(vid, { quality, intervalDays: saved.interval_days });
      await hydrateLocalStores();
      showToast(`Recall saved for ${vid}: next review in ${saved.interval_days} day(s).`);
      void renderContextDrawer();
    });
  });
}

ctxBackdropEl?.addEventListener('click', closeContextDrawer);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && state.contextDrawerOpen && !sheetBackdrop?.classList.contains('open')) {
    closeContextDrawer();
  }
});

/* ---- View: Reader ---- */
async function renderReader(granthaId, sthanaId, adhyaya, focusVerseId = null) {
  const myToken = ++activeRenderToken;
  setActiveNav('library');
  if (state.intersectionObserver) {
    state.intersectionObserver.disconnect();
    state.intersectionObserver = null;
  }

  const grantha = state.manifest.granthas.find((g) => g.id === granthaId);
  const sthana = grantha?.sthanas.find((s) => s.id === sthanaId);
  const chMeta = sthana?.chapters.find((c) => c.adhyaya === adhyaya);

  if (!grantha || !sthana || !chMeta) {
    appEl.innerHTML = `<div class="empty-state"><h3>Chapter unavailable</h3><p>This chapter is not yet present in the corpus manifest.</p><div style="margin-top:1rem;"><button type="button" class="btn" id="back-lib">Return to Library</button></div></div>`;
    document.getElementById('back-lib')?.addEventListener('click', () => navigate('#/library'));
    return;
  }

  // Immediate loading feedback so cold-load chapter taps never appear unresponsive.
  const isAlreadyLoaded = state.currentChapter &&
    state.currentChapter.grantha === granthaId &&
    state.currentChapter.sthana === sthanaId &&
    state.currentChapter.adhyaya === adhyaya;
  if (!isAlreadyLoaded) {
    appEl.innerHTML = `<div class="empty-state" aria-busy="true" style="padding:2.4rem 1.2rem;"><h3>Loading ${escapeHtml(chMeta.title_en)}…</h3><p>${escapeHtml(grantha.code)}.${escapeHtml(sthana.code)}.${adhyaya}</p></div>`;
  }

  let chapter;
  try {
    chapter = await loadChapter(chMeta.path, chMeta.sha256);
  } catch (err) {
    if (myToken !== activeRenderToken) return;
    appEl.innerHTML = `<div class="empty-state"><h3>Unable to load chapter</h3><p>${escapeHtml(err.message)}</p><div style="margin-top:1rem;"><button type="button" class="btn" id="back-st">Back to ${escapeHtml(sthana.title_en)}</button></div></div>`;
    document.getElementById('back-st')?.addEventListener('click', () =>
      navigate(`#/sthana/${grantha.id}/${sthana.id}`)
    );
    return;
  }
  if (myToken !== activeRenderToken) return;

  // Commentary (tika) layer for this chapter, if bundled. Separate from
  // mula: never counted in chapter verse totals, excluded from search.
  state.currentCommentary = [];
  const comMetas = (state.manifest.commentaries || []).filter(
    (c) => c.grantha === granthaId && c.sthana === sthanaId && c.adhyaya === adhyaya
  );
  for (const meta of comMetas) {
    try {
      const doc = await loadChapter(meta.path, meta.sha256);
      if (Array.isArray(doc.records)) state.currentCommentary.push(...doc.records);
    } catch {
      // Offline/missing tika shard: reader still works, Tika tab shows empty state.
    }
  }
  if (myToken !== activeRenderToken) return;

  state.currentChapter = chapter;
  state.contextGrantha = grantha;
  state.contextSthana = sthana;
  state.currentGlossIndex = buildWordGlossIndex([chapter]);
  const shlokas = chapter.shlokas || [];

  if (focusVerseId) {
    const idx = shlokas.findIndex((s) => s.id === focusVerseId);
    state.singleIndex = idx >= 0 ? idx : 0;
  } else if (state.singleIndex >= shlokas.length) {
    state.singleIndex = 0;
  }

  const currentShloka = shlokas[state.singleIndex] || shlokas[0];
  state.activeVerseRef = currentShloka?.id || `${grantha.code}.${sthana.code}.${adhyaya}`;

  if (currentShloka) {
    await recordRecent(currentShloka, chapter);
    const updatedProg = await markChapterProgress(grantha.id, sthana.id, adhyaya, {
      readIds: [currentShloka.id],
      totalVerses: shlokas.length,
    });
    if (updatedProg?.chapterKey) state.progress.set(updatedProg.chapterKey, updatedProg);
    await hydrateLocalStores();
    if (myToken !== activeRenderToken) return;
  }

  const pKey = makeChapterKey(grantha.id, sthana.id, adhyaya);
  const prog = state.progress.get(pKey);

  const availSorted = [...sthana.chapters].sort((a, b) => a.adhyaya - b.adhyaya);
  const pos = availSorted.findIndex((c) => c.adhyaya === adhyaya);
  const prevCh = pos > 0 ? availSorted[pos - 1] : null;
  const nextCh = pos >= 0 && pos < availSorted.length - 1 ? availSorted[pos + 1] : null;

  const isSingle = state.settings.readerMode === 'single';
  const bodyContent = isSingle
    ? `<div class="single-stage" id="single-stage">
         ${renderShlokaCard(shlokas[state.singleIndex], chapter, { isFocused: true })}
         <div class="stepper-bar">
           <button type="button" class="btn sm" id="step-prev" ${state.singleIndex <= 0 ? 'disabled' : ''}>${ICONS.chevronLeft} Prev</button>
           <span class="stepper-count">${state.singleIndex + 1} / ${shlokas.length}</span>
           <button type="button" class="btn sm" id="step-next" ${state.singleIndex >= shlokas.length - 1 ? 'disabled' : ''}>Next ${ICONS.chevronRight}</button>
         </div>
       </div>`
    : `<div class="shloka-list">
         ${shlokas.map((s) => renderShlokaCard(s, chapter, { isFocused: focusVerseId === s.id })).join('')}
       </div>`;

  appEl.innerHTML = `
    <div class="reader-shell">
      ${renderStatusStrip()}
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <button type="button" data-crumb="#/grantha/${escapeHtml(grantha.id)}">${escapeHtml(formatIastTitle(grantha.title_en))}</button>
        <span>/</span>
        <button type="button" data-crumb="#/sthana/${escapeHtml(grantha.id)}/${escapeHtml(sthana.id)}">${escapeHtml(formatIastTitle(sthana.title_en))}</button>
        <span>/</span>
        <span>Adhyāya ${adhyaya}</span>
      </nav>

      <header class="reader-header compact">
        <div class="reader-title-line">
          <span class="eyebrow" style="margin:0;">${escapeHtml(grantha.code)}.${escapeHtml(sthana.code)}.${adhyaya}</span>
          <h1 class="reader-title-en">${escapeHtml(formatIastTitle(chapter.title_en))}</h1>
          <span class="reader-title-sa" lang="sa">${escapeHtml(chapter.title_sanskrit)}</span>
        </div>
        <div class="reader-meta-row">
          <span class="chapter-draft-note">${chapter.verification_status === 'verified' ? 'Verified' : 'Draft transcription · pending print verification'} · ${chapter.is_sample_subset ? `Subset (${shlokas.length}${chapter.total_expected_verses ? ` of ~${chapter.total_expected_verses}` : ''})` : `${shlokas.length} shlokas`}</span>
          <button type="button" class="btn sm ${prog?.completed ? 'primary' : ''}" id="btn-mark-complete">
            ${prog?.completed ? `${ICONS.check} Completed` : 'Mark Chapter Read'}
          </button>
          <button type="button" class="btn sm" id="btn-chapter-quiz">Chapter Quiz</button>
        </div>
        ${
          chapter.summary_note || chapter.source_edition
            ? `<details class="info-details" style="margin-top:0.8rem;">
                 <summary>Chapter info &amp; source</summary>
                 <div class="info-details-body">
                   ${chapter.summary_note ? `<p style="margin:0 0 ${chapter.source_edition ? '0.5rem' : '0'};">${escapeHtml(chapter.summary_note)}</p>` : ''}
                   ${chapter.source_edition ? `<p style="margin:0;color:var(--ink-muted);font-size:0.78rem;">${escapeHtml(chapter.source_edition)}</p>` : ''}
                 </div>
               </details>`
            : ''
        }
      </header>

      <div class="reader-toolbar">
        <div class="jump-form">
          <label for="verse-jump" class="sr-only">Jump to verse</label>
          <select id="verse-jump" class="jump-select">
            ${shlokas
              .map(
                (s, idx) =>
                  `<option value="${idx}" ${idx === state.singleIndex ? 'selected' : ''}>${escapeHtml(s.id)}</option>`
              )
              .join('')}
          </select>
          <button type="button" class="btn sm" id="btn-jump-go">Jump</button>
        </div>
        <div class="row">
          <button type="button" class="btn sm ${state.settings.showTransliteration ? 'primary' : ''}" id="btn-quick-translit" aria-pressed="${Boolean(state.settings.showTransliteration)}" aria-label="IAST transliteration" title="Show or hide IAST transliteration under the Devanagari (verse and tika)">IAST: ${state.settings.showTransliteration ? 'On' : 'Off'}</button>
          <button type="button" class="btn sm ${state.settings.showPadaBreaks ? 'primary' : ''}" id="btn-quick-pada" aria-pressed="${Boolean(state.settings.showPadaBreaks)}">Pada</button>
          <button type="button" class="btn sm ${state.recallMode ? 'primary' : ''}" id="btn-recall-mode" aria-pressed="${Boolean(state.recallMode)}" title="Toggle tap-to-reveal shloka recall mode">Recall: ${state.recallMode ? 'On' : 'Off'}</button>
          <button type="button" class="btn sm ${state.contextDrawerOpen ? 'primary' : ''}" id="btn-context-drawer" aria-controls="reader-context-drawer" aria-expanded="${Boolean(state.contextDrawerOpen)}" title="Open collapsible verse context drawer">Context</button>
        </div>
      </div>

      <div class="sticky-pill-bar">
        <div class="sticky-verse-pill" id="sticky-pill">
          <div class="sticky-ref"><span id="sticky-ref-text">${escapeHtml(state.activeVerseRef)}</span></div>
          <div class="sticky-divider"></div>
          <button type="button" class="sticky-action ${isSingle ? 'active' : ''}" id="btn-toggle-mode" aria-pressed="${isSingle}">${isSingle ? 'All verses' : 'One verse at a time'}</button>
          <button type="button" class="sticky-action ${state.settings.showTransliteration ? 'active' : ''}" id="btn-sticky-translit" aria-pressed="${Boolean(state.settings.showTransliteration)}" aria-label="IAST transliteration" title="Show or hide IAST transliteration under the Devanagari (verse and tika)">IAST: ${state.settings.showTransliteration ? 'On' : 'Off'}</button>
        </div>
      </div>

      ${bodyContent}

      <footer class="chapter-nav-footer">
        ${
          prevCh
            ? `<button type="button" class="chapter-nav-card" data-nav-ch="${prevCh.adhyaya}">
                 <span class="dir">← Previous</span>
                 <span class="label">Ch. ${prevCh.adhyaya} · ${escapeHtml(prevCh.title_en)}</span>
               </button>`
            : `<div></div>`
        }
        ${
          nextCh
            ? `<button type="button" class="chapter-nav-card next" data-nav-ch="${nextCh.adhyaya}">
                 <span class="dir">Next →</span>
                 <span class="label">Ch. ${nextCh.adhyaya} · ${escapeHtml(nextCh.title_en)}</span>
               </button>`
            : `<div></div>`
        }
      </footer>
    </div>
  `;

  wireStatusStrip();
  wireReaderInteractions(grantha, sthana, chapter, shlokas, focusVerseId);
}

function wireReaderInteractions(grantha, sthana, chapter, shlokas, focusVerseId) {
  appEl.querySelectorAll('[data-crumb]').forEach((b) =>
    b.addEventListener('click', () => navigate(b.dataset.crumb))
  );
  appEl.querySelectorAll('[data-nav-ch]').forEach((b) =>
    b.addEventListener('click', () => {
      state.singleIndex = 0;
      navigate(`#/read/${grantha.id}/${sthana.id}/${b.dataset.navCh}`);
    })
  );

  document.getElementById('btn-toggle-mode')?.addEventListener('click', async () => {
    const next = state.settings.readerMode === 'single' ? 'scroll' : 'single';
    state.settings.readerMode = next;
    await saveSetting('readerMode', next);
    renderReader(grantha.id, sthana.id, chapter.adhyaya);
  });

  // IAST toggle (toolbar + sticky pill): persisted across chapters and
  // sessions via settings; default off = Devanagari only.
  const toggleTransliteration = async () => {
    state.settings.showTransliteration = !state.settings.showTransliteration;
    await saveSetting('showTransliteration', state.settings.showTransliteration);
    renderReader(grantha.id, sthana.id, chapter.adhyaya);
  };
  document.getElementById('btn-quick-translit')?.addEventListener('click', toggleTransliteration);
  document.getElementById('btn-sticky-translit')?.addEventListener('click', toggleTransliteration);

  document.getElementById('btn-quick-pada')?.addEventListener('click', async () => {
    state.settings.showPadaBreaks = !state.settings.showPadaBreaks;
    await saveSetting('showPadaBreaks', state.settings.showPadaBreaks);
    renderReader(grantha.id, sthana.id, chapter.adhyaya);
  });

  document.getElementById('btn-recall-mode')?.addEventListener('click', () => {
    state.recallMode = !state.recallMode;
    if (!state.recallMode) {
      state.revealedClozes.clear();
    }
    renderReader(grantha.id, sthana.id, chapter.adhyaya, state.activeVerseRef || null);
  });

  const toggleContextDrawer = () => {
    state.contextDrawerOpen = !state.contextDrawerOpen;
    if (state.contextDrawerOpen) {
      if (state.contextDrawerTab === 'pyqs' && state.contextPyqStatus === 'idle') {
        void ensureContextPyqsLoaded();
      }
      void renderContextDrawer();
    } else {
      closeContextDrawer();
    }
  };
  document.getElementById('btn-context-drawer')?.addEventListener('click', toggleContextDrawer);
  document.getElementById('btn-sticky-context')?.addEventListener('click', toggleContextDrawer);
  if (state.contextDrawerOpen) {
    void renderContextDrawer();
  }

  appEl.querySelectorAll('[data-shloka-sr-q]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const vid = btn.dataset.id;
      const quality = Number(btn.dataset.shlokaSrQ);
      const saved = await scheduleSrReview(makeShlokaSrKey(vid), quality, Date.now(), {
        examMode: 'shloka_recall',
        examDate: state.settings.examDate || null,
      });
      state.shlokaSrRatings.set(vid, { quality, intervalDays: saved.interval_days });
      await hydrateLocalStores();
      showToast(`Recall saved for ${vid}: next review in ${saved.interval_days} day(s).`);
      renderReader(grantha.id, sthana.id, chapter.adhyaya, vid);
    });
  });

  appEl.querySelectorAll('.skt-word').forEach((wordBtn) => {
    wordBtn.addEventListener('click', async () => {
      const word = wordBtn.dataset.glossWord;
      const verseId = wordBtn.dataset.glossVerse;
      if (!state.sanskritGlossary) {
        try {
          const gRes = await fetch('./assets/data/sanskrit-glossary.json');
          if (gRes.ok) {
            const gDoc = await gRes.json();
            state.sanskritGlossary = gDoc?.entries && typeof gDoc.entries === 'object' ? gDoc.entries : {};
          } else {
            state.sanskritGlossary = {};
          }
        } catch {
          state.sanskritGlossary = {};
        }
      }
      const res = lookupWordGloss(word, state.currentGlossIndex, { preferredRef: verseId });
      const cleanWord = String(word || '').replace(/[।॥,.;:!?()[\]{}"“”'’\u2009]/g, '').trim();
      const mwEntry = state.sanskritGlossary?.[cleanWord] || null;
      const mwHtml = mwEntry
        ? `<div class="gloss-item" style="margin-top:0.65rem;border-top:1px solid var(--hairline);padding-top:0.6rem;">
             <div class="row" style="gap:0.4rem;flex-wrap:wrap;margin-bottom:0.25rem;">
               <span class="gloss-term" style="margin:0;">${escapeHtml(cleanWord)}</span>
               <span class="badge draft">automated draft · MW 1899</span>
             </div>
             ${mwEntry.iast ? `<div style="font-family:var(--font-serif);font-style:italic;font-size:0.84rem;color:var(--ink-secondary);margin-bottom:0.2rem;">${escapeHtml(mwEntry.iast)}</div>` : ''}
             <p class="gloss-def">${escapeHtml(mwEntry.gloss)}</p>
             ${Array.isArray(mwEntry.padaccheda) && mwEntry.padaccheda.length ? `<div class="gloss-meta">Padaccheda: ${escapeHtml(mwEntry.padaccheda.join(' + '))}</div>` : ''}
             <div class="gloss-meta">${escapeHtml(mwEntry.source || 'MW-1899 (public domain)')} · ${escapeHtml(mwEntry.verification_status || 'draft')}</div>
           </div>`
        : '';
      const title = res.queryWord || cleanWord || 'Word Gloss';
      const body = res.found
        ? `<div class="row" style="gap:0.4rem;flex-wrap:wrap;margin-bottom:0.35rem;">
             <span class="badge draft">draft</span>
             <span class="mono-code">${escapeHtml(res.matchType)}</span>
             ${res.queryIast ? `<span style="font-family:var(--font-serif);font-style:italic;color:var(--ink-secondary);">${escapeHtml(res.queryIast)}</span>` : ''}
           </div>
           <div class="gloss-list">
             ${res.matches
               .map(
                 (m) => `<div class="gloss-item">
                   <div class="gloss-term">${escapeHtml(m.term)}</div>
                   <p class="gloss-def">${escapeHtml(m.gloss)}</p>
                   <div class="gloss-meta">${escapeHtml(m.sourceRef)} · ${escapeHtml(m.chapterTitle)} · ${escapeHtml(m.verificationStatus)}</div>
                 </div>`
               )
               .join('')}
           </div>${mwHtml}`
        : mwEntry
          ? `${mwHtml}`
          : `<div class="row" style="gap:0.4rem;flex-wrap:wrap;margin-bottom:0.35rem;">
               <span class="badge draft">Draft / Unlisted gloss</span>
               ${res.queryIast ? `<span style="font-family:var(--font-serif);font-style:italic;color:var(--ink-secondary);">${escapeHtml(res.queryIast)}</span>` : ''}
             </div>
             <div class="gloss-unlisted">
               <strong>Draft / Unlisted gloss</strong><br/>
               No Charaka <code>word_by_word</code> or offline glossary entry matches <em>${escapeHtml(res.queryWord)}</em> in the loaded chapter (${escapeHtml(chapter.title_en || `Adhyāya ${chapter.adhyaya}`)}). Definitions are never auto-invented.
             </div>`;
      openSheet(title, body);
    });
  });

  document.getElementById('btn-mark-complete')?.addEventListener('click', async () => {
    const pKey = makeChapterKey(grantha.id, sthana.id, chapter.adhyaya);
    const already = Boolean(state.progress.get(pKey)?.completed);
    await markChapterProgress(grantha.id, sthana.id, chapter.adhyaya, {
      readIds: already ? [] : shlokas.map((s) => s.id),
      totalVerses: shlokas.length,
      forceCompleted: !already,
    });
    await hydrateLocalStores();
    showToast(!already ? 'Chapter marked complete.' : 'Chapter kept in progress.');
    renderReader(grantha.id, sthana.id, chapter.adhyaya);
  });

  const jumpSelect = document.getElementById('verse-jump');
  document.getElementById('btn-jump-go')?.addEventListener('click', () => {
    const idx = Number.parseInt(jumpSelect.value, 10);
    const target = shlokas[idx];
    if (!target) return;
    state.singleIndex = idx;
    if (state.settings.readerMode === 'single') {
      renderReader(grantha.id, sthana.id, chapter.adhyaya, target.id);
    } else {
      const el = document.getElementById(`verse-${target.id}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        el.classList.add('focused');
        setTimeout(() => el.classList.remove('focused'), 1400);
        const refEl = document.getElementById('sticky-ref-text');
        if (refEl) refEl.textContent = target.id;
      }
    }
  });

  // Single-shloka stepper + swipe gestures
  const stepTo = async (nextIdx) => {
    if (nextIdx < 0 || nextIdx >= shlokas.length) return;
    state.singleIndex = nextIdx;
    await renderReader(grantha.id, sthana.id, chapter.adhyaya, shlokas[nextIdx].id);
  };
  document.getElementById('step-prev')?.addEventListener('click', () => stepTo(state.singleIndex - 1));
  document.getElementById('step-next')?.addEventListener('click', () => stepTo(state.singleIndex + 1));

  const stage = document.getElementById('single-stage');
  if (stage) {
    let startX = 0;
    let startY = 0;
    stage.addEventListener(
      'touchstart',
      (e) => {
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
      },
      { passive: true }
    );
    stage.addEventListener(
      'touchend',
      (e) => {
        const dx = e.changedTouches[0].clientX - startX;
        const dy = e.changedTouches[0].clientY - startY;
        if (Math.abs(dx) > 56 && Math.abs(dy) < 50) {
          if (dx < 0) stepTo(state.singleIndex + 1);
          else stepTo(state.singleIndex - 1);
        }
      },
      { passive: true }
    );
  }

  // Track visible shloka in scroll mode for sticky pill & progress
  if (state.settings.readerMode === 'scroll') {
    const cards = appEl.querySelectorAll('.shloka-card');
    state.intersectionObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const vid = entry.target.dataset.verseId;
            if (vid) {
              const refEl = document.getElementById('sticky-ref-text');
              if (refEl) refEl.textContent = vid;
              const sh = shlokas.find((s) => s.id === vid);
              if (sh) {
                markChapterProgress(grantha.id, sthana.id, chapter.adhyaya, {
                  readIds: [vid],
                  totalVerses: shlokas.length,
                })
                  .then((updated) => {
                    if (updated?.chapterKey) state.progress.set(updated.chapterKey, updated);
                  })
                  .catch(() => {});
              }
            }
          }
        }
      },
      { rootMargin: '-28% 0px -55% 0px', threshold: 0.01 }
    );
    cards.forEach((c) => state.intersectionObserver.observe(c));
    if (focusVerseId) {
      setTimeout(() => {
        const targetEl = document.getElementById(`verse-${focusVerseId}`);
        if (targetEl) {
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
          targetEl.classList.add('focused', 'source-highlight');
          setTimeout(() => targetEl.classList.remove('focused', 'source-highlight'), 2800);
        }
      }, 60);
    }
  }

  // Card action handlers
  appEl.querySelectorAll('[data-action]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const action = btn.dataset.action;
      const vid = btn.dataset.id;
      const shloka = shlokas.find((s) => s.id === vid);
      if (!shloka) return;

      if (action === 'recall-toggle') {
        if (state.revealedClozes.has(vid)) state.revealedClozes.delete(vid);
        else state.revealedClozes.add(vid);
        renderReader(grantha.id, sthana.id, chapter.adhyaya, vid);
      } else if (action === 'bookmark') {
        const added = await toggleBookmark(shloka, chapter);
        await hydrateLocalStores();
        showToast(added ? `Bookmarked ${vid}` : `Removed bookmark ${vid}`);
        renderReader(grantha.id, sthana.id, chapter.adhyaya, vid);
      } else if (action === 'note') {
        openNoteSheet(shloka, chapter, () => renderReader(grantha.id, sthana.id, chapter.adhyaya, vid));
      } else if (action === 'mnemonic') {
        openMnemonicSheet({
          targetType: 'shloka',
          targetId: shloka.id,
          label: shloka.sanskrit_devanagari.split('\n')[0],
          existing: state.mnemonics.get(`shloka::${shloka.id}`),
          openSheet,
          closeSheet,
          showToast,
          onSaved: async () => {
            await hydrateLocalStores();
            renderReader(grantha.id, sthana.id, chapter.adhyaya, vid);
          },
        });
      } else if (action === 'copy') {
        const txt = `${shloka.id}\n${shloka.sanskrit_devanagari}${shloka.transliteration ? `\n\n${shloka.transliteration}` : ''}`;
        try {
          await navigator.clipboard.writeText(txt);
          showToast(`Copied ${vid}`);
        } catch {
          showToast('Copy unavailable on this browser context.');
        }
      } else if (action === 'toggle-tr') {
        if (state.expandedTranslations.has(vid)) state.expandedTranslations.delete(vid);
        else state.expandedTranslations.add(vid);
        renderReader(grantha.id, sthana.id, chapter.adhyaya, vid);
      } else if (action === 'drawer-tab') {
        const nextTab = btn.dataset.tab || 'translation';
        if (state.expandedTranslations.has(vid) && state.drawerTabs.get(vid) === nextTab) {
          state.expandedTranslations.delete(vid);
        } else {
          state.drawerTabs.set(vid, nextTab);
          state.expandedTranslations.add(vid);
        }
        renderReader(grantha.id, sthana.id, chapter.adhyaya, vid);
      } else if (action === 'chapter-quiz') {
        setActiveNav('practice');
        launchChapterMicroQuiz(
          {
            appEl,
            manifest: state.manifest,
            settings: state.settings,
            navigate,
            openSheet,
            closeSheet,
            showToast,
            renderStatusStrip,
            wireStatusStrip,
          },
          grantha.id,
          sthana.id,
          chapter.adhyaya,
          shlokas.map((s) => s.id)
        );
      } else if (action === 'add-tr') {
        openLocalTranslationSheet(shloka, () =>
          renderReader(grantha.id, sthana.id, chapter.adhyaya, vid)
        );
      } else if (action === 'verse-info') {
        openVerseInfoSheet(shloka, chapter, grantha);
      } else if (action === 'tika-info') {
        const rec = (state.currentCommentary || []).find((r) => r.id === btn.dataset.tika);
        if (rec) openTikaInfoSheet(rec);
      } else if (action === 'tr-info') {
        const entry = getTranslationEntries(shloka)[btn.dataset.lang];
        if (entry) openTranslationInfoSheet(btn.dataset.lang, entry);
      } else if (action === 'copy-citation') {
        const citation = formatVerseCitation(shloka, chapter, grantha);
        try {
          await navigator.clipboard.writeText(citation);
          showToast(`Copied citation for ${vid}`);
        } catch {
          openSheet(
            `Citation · ${vid}`,
            `<textarea class="textarea" rows="4" readonly>${escapeHtml(citation)}</textarea>`
          );
        }
      } else if (action === 'report-error') {
        openErrorReportSheet(shloka, chapter, grantha);
      } else if (action === 'flag-shloka') {
        openFlagSheet({
          kind: 'shloka',
          id: shloka.id,
          grantha: grantha?.title_en || grantha?.id || '',
          chapter: `${sthana?.title_en || sthana?.id || ''} Ch. ${chapter?.adhyaya || ''}`.trim(),
          defaultErrorType: 'ocr_typo',
        });
      } else if (action === 'share-card') {
        openShareCardSheet(shloka, chapter, sthana, grantha);
      } else if (action === 'add-collection') {
        openAddToCollectionSheet(shloka, chapter, grantha);
      }
    });
  });

  // Wire Chapter Micro-Quiz button (linked to active chapter's shloka_refs)
  const chQuizBtn = document.getElementById('btn-chapter-quiz');
  if (chQuizBtn) {
    const shIds = shlokas.map((s) => s.id);
    getChapterQuestionCount(grantha.id, sthana.id, chapter.adhyaya, shIds).then((count) => {
      if (count > 0 && chQuizBtn.isConnected) {
        chQuizBtn.textContent = `Micro-Quiz (${count} Qs)`;
        chQuizBtn.classList.add('primary');
      } else if (chQuizBtn.isConnected) {
        chQuizBtn.textContent = 'Micro-Quiz (0)';
        chQuizBtn.disabled = true;
      }
    });
    chQuizBtn.addEventListener('click', () => {
      setActiveNav('practice');
      launchChapterMicroQuiz(
        {
          appEl,
          manifest: state.manifest,
          settings: state.settings,
          navigate,
          openSheet,
          closeSheet,
          showToast,
          renderStatusStrip,
          wireStatusStrip,
        },
        grantha.id,
        sthana.id,
        chapter.adhyaya,
        shIds
      );
    });
  }
}

/* ---- View: Consolidated You / Settings Hub (Saved · Offline Packs · Defaults · Backup) ---- */
function shlokaHashFromRef(ref) {
  const parts = String(ref || '').split('.');
  if (parts.length < 3) return null;
  const g = state.manifest?.granthas?.find((item) => item.code === parts[0]);
  const st = g?.sthanas?.find((item) => item.code === parts[1]);
  const ad = Number.parseInt(parts[2], 10);
  if (!g || !st || !Number.isFinite(ad)) return null;
  return `#/read/${g.id}/${st.id}/${ad}/${encodeURIComponent(ref)}`;
}

function renderSaved() {
  state.youTab = 'saved';
  state.savedTab = 'bookmarks';
  return renderSettings();
}

function renderNotes() {
  state.youTab = 'saved';
  state.savedTab = 'notes';
  return renderSettings();
}

function renderSavedStudySection() {
  const tab = state.savedTab || 'bookmarks';
  const bmList = [...state.bookmarks.values()].sort((a, b) => (b.updated_at || b.created_at || '').localeCompare(a.updated_at || a.created_at || ''));
  const noteList = [...state.notes.values()].sort((a, b) => (b.updated_at || '').localeCompare(a.updated_at || ''));
  const mnemList = [...state.mnemonics.values()].sort((a, b) => (b.updated_at || '').localeCompare(a.updated_at || ''));
  const recList = state.recents;

  const subTabs = `
    <div class="row" style="flex-wrap:wrap;gap:0.4rem;margin:0 0 1rem;" role="tablist" aria-label="Saved study categories">
      <button type="button" class="btn sm ${tab === 'bookmarks' ? 'primary' : ''}" data-saved-tab="bookmarks">Bookmarks (${bmList.length})</button>
      <button type="button" class="btn sm ${tab === 'notes' ? 'primary' : ''}" data-saved-tab="notes">Study Notes (${noteList.length})</button>
      <button type="button" class="btn sm ${tab === 'mnemonics' ? 'primary' : ''}" data-saved-tab="mnemonics">Mnemonics (${mnemList.length})</button>
      <button type="button" class="btn sm ${tab === 'recents' ? 'primary' : ''}" data-saved-tab="recents">Recents (${recList.length})</button>
    </div>
  `;

  let bodyHtml = '';
  if (tab === 'bookmarks') {
    bodyHtml =
      bmList.length === 0
        ? `<div class="empty-state"><h3>No bookmarks yet</h3><p>Tap the bookmark icon on any shloka while reading to keep it in your local study shelf.</p></div>`
        : bmList
            .map(
              (it) => `<article class="section-card" style="padding:0.85rem 1rem;">
                <div class="row-between" style="gap:0.5rem;margin-bottom:0.35rem;">
                  <button type="button" class="shloka-ref" data-open-hash="#/read/${escapeHtml(it.grantha)}/${escapeHtml(it.sthana)}/${it.adhyaya}/${encodeURIComponent(it.id)}">${escapeHtml(it.id)}</button>
                  <div class="row" style="gap:0.35rem;">
                    <span class="badge">${escapeHtml(it.title_en || it.sthana)}</span>
                    <button type="button" class="btn ghost sm" data-del-store="bookmarks" data-del-key="${escapeHtml(it.id)}" aria-label="Remove bookmark ${escapeHtml(it.id)}">Delete</button>
                  </div>
                </div>
                <div class="result-deva" lang="sa">${escapeHtml(it.excerpt || '')}</div>
              </article>`
            )
            .join('');
  } else if (tab === 'notes') {
    bodyHtml =
      noteList.length === 0
        ? `<div class="empty-state"><h3>No notes yet</h3><p>Open any shloka and tap the pen icon to record glosses, cross-references, or clinical observations.</p></div>`
        : noteList
            .map(
              (n) => `<article class="section-card" style="padding:0.85rem 1rem;">
                <div class="row-between" style="gap:0.5rem;margin-bottom:0.35rem;">
                  <button type="button" class="shloka-ref" data-open-hash="#/read/${escapeHtml(n.grantha)}/${escapeHtml(n.sthana)}/${n.adhyaya}/${encodeURIComponent(n.id)}">${escapeHtml(n.id)}</button>
                  <div class="row" style="gap:0.35rem;">
                    <span class="badge">${new Date(n.updated_at).toLocaleDateString()}</span>
                    <button type="button" class="btn ghost sm" data-del-store="notes" data-del-key="${escapeHtml(n.id)}" aria-label="Delete note ${escapeHtml(n.id)}">Delete</button>
                  </div>
                </div>
                <div style="font-family:var(--font-shloka);color:var(--ink-muted);font-size:0.9rem;margin-bottom:0.45rem;">${escapeHtml(n.excerpt || '')}</div>
                <div style="font-size:0.9rem;line-height:1.6;white-space:pre-wrap;">${escapeHtml(n.body)}</div>
              </article>`
            )
            .join('');
  } else if (tab === 'mnemonics') {
    bodyHtml =
      mnemList.length === 0
        ? `<div class="empty-state"><h3>No mnemonics yet</h3><p>Save memory hooks on any shloka or practice explanation to revisit them here.</p></div>`
        : mnemList
            .map((m) => {
              const targetHash = m.target_type === 'shloka' ? shlokaHashFromRef(m.target_id) : '#/practice';
              return `<article class="section-card" style="padding:0.85rem 1rem;">
                <div class="row-between" style="gap:0.5rem;margin-bottom:0.35rem;">
                  ${targetHash ? `<button type="button" class="shloka-ref" data-open-hash="${escapeHtml(targetHash)}">${escapeHtml(m.target_id)}</button>` : `<span class="shloka-ref">${escapeHtml(m.target_id)}</span>`}
                  <div class="row" style="gap:0.35rem;">
                    <span class="badge">${escapeHtml(m.target_type)}</span>
                    <button type="button" class="btn ghost sm" data-del-store="mnemonics" data-del-key="${escapeHtml(m.id)}" aria-label="Delete mnemonic ${escapeHtml(m.target_id)}">Delete</button>
                  </div>
                </div>
                <div style="font-size:0.9rem;line-height:1.55;white-space:pre-wrap;">${escapeHtml(m.body)}</div>
                ${m.comparative_note ? `<div style="font-size:0.8rem;color:var(--ink-muted);margin-top:0.35rem;">${escapeHtml(m.comparative_note)}</div>` : ''}
              </article>`;
            })
            .join('');
  } else {
    bodyHtml =
      recList.length === 0
        ? `<div class="empty-state"><h3>No recent shlokas</h3><p>Shlokas you open will appear here automatically (capped at 40).</p></div>`
        : recList
            .map(
              (it) => `<article class="section-card" style="padding:0.85rem 1rem;">
                <div class="row-between" style="gap:0.5rem;margin-bottom:0.35rem;">
                  <button type="button" class="shloka-ref" data-open-hash="#/read/${escapeHtml(it.grantha)}/${escapeHtml(it.sthana)}/${it.adhyaya}/${encodeURIComponent(it.id)}">${escapeHtml(it.id)}</button>
                  <div class="row" style="gap:0.35rem;">
                    <span class="badge">${escapeHtml(it.title_en || it.sthana)}</span>
                    <button type="button" class="btn ghost sm" data-del-store="recents" data-del-key="${escapeHtml(it.id)}" aria-label="Remove recent ${escapeHtml(it.id)}">Remove</button>
                  </div>
                </div>
                <div class="result-deva" lang="sa">${escapeHtml(it.excerpt || '')}</div>
              </article>`
            )
            .join('');
  }

  return `${subTabs}${bodyHtml}`;
}

function renderOfflinePacksSection(persistState, usageLabel) {
  const granthaCards = state.manifest.granthas
    .map((g, gi) => {
      const gTotals = g.sthanas.reduce(
        (acc, st) => {
          const ps = computeSthanaPackStats(st, state.cachedChapters);
          acc.total += ps.totalChapters;
          acc.cached += ps.cachedChapters;
          acc.bytes += ps.totalBytes;
          return acc;
        },
        { total: 0, cached: 0, bytes: 0 }
      );
      const gMb = (gTotals.bytes / (1024 * 1024)).toFixed(2);
      const rows = g.sthanas
        .map((st) => {
          const ps = computeSthanaPackStats(st, state.cachedChapters);
          const isFull = ps.totalChapters > 0 && ps.cachedChapters === ps.totalChapters;
          return `<div class="pack-row">
            <div>
              <div style="font-weight:600;font-size:0.88rem;">${escapeHtml(st.title_en)} <span class="mono-code" style="font-weight:400;">${escapeHtml(g.code)}.${escapeHtml(st.code)}</span></div>
              <div style="font-size:0.76rem;color:var(--ink-muted);">${ps.cachedChapters}/${ps.totalChapters} ch cached · ~${ps.approxMb} MB</div>
            </div>
            <div class="row" style="gap:0.4rem;">
              <button type="button" class="btn sm ${isFull ? '' : 'primary'}" data-pack-cache="${escapeHtml(g.id)}::${escapeHtml(st.id)}" ${ps.totalChapters === 0 ? 'disabled' : ''}>${isFull ? 'Refresh' : 'Cache Sthana'}</button>
              <button type="button" class="btn ghost sm" data-pack-remove="${escapeHtml(g.id)}::${escapeHtml(st.id)}" ${ps.cachedChapters === 0 ? 'disabled' : ''}>Remove Cache</button>
            </div>
          </div>`;
        })
        .join('');

      return `<details class="section-card" ${gi === 0 ? 'open' : ''}>
        <summary style="cursor:pointer;list-style:none;">
          <div class="row-between" style="flex-wrap:wrap;gap:0.4rem;">
            <strong style="font-family:var(--font-serif);font-size:1rem;">${escapeHtml(g.title_en)}</strong>
            <span class="badge ${gTotals.cached > 0 ? 'accent' : ''}">${gTotals.cached}/${gTotals.total} ch · ~${gMb} MB</span>
          </div>
        </summary>
        <div style="margin-top:0.65rem;">${rows}</div>
      </details>`;
    })
    .join('');

  return `
    <section class="section-card">
      <div class="row-between" style="flex-wrap:wrap;gap:0.5rem;">
        <h3>Storage Protection</h3>
        <span class="badge ${persistState === 'Persistent' ? 'accent' : 'draft'}">${escapeHtml(persistState)}</span>
      </div>
      <p class="muted">Estimated storage used: <strong>${escapeHtml(usageLabel)}</strong> · Chapters cached offline: <strong>${state.cachedChapters.size}</strong> (selective lazy caching — never precaches full corpus on install).</p>
      <div class="row">
        <button type="button" class="btn sm" id="btn-request-persist" ${persistState === 'Persistent' || !navigator.storage?.persist ? 'disabled' : ''}>
          ${persistState === 'Persistent' ? 'Persistence Granted' : 'Request Persistent Storage'}
        </button>
        <button type="button" class="btn sm" id="btn-refresh-manifest">Check Manifest</button>
        <button type="button" class="btn ghost sm" id="btn-clear-corpus-cache">Clear All Cached Chapters</button>
      </div>
    </section>
    ${granthaCards}
  `;
}

function renderDefaultsSection() {
  const s = state.settings;
  return `
    <section class="section-card">
      <h3>Reading &amp; Display</h3>
      <p class="muted">Theme: <strong>${escapeHtml(s.theme)}</strong> · Devanagari: <strong>${escapeHtml(s.devaFont)}</strong> · Size: <strong>${Number(s.shlokaSize).toFixed(2)}rem</strong> · Line height: <strong>${Number(s.lineHeight).toFixed(2)}</strong></p>
      <div class="row" style="flex-wrap:wrap;gap:0.45rem;margin-bottom:0.75rem;">
        ${['system', 'light', 'dark']
          .map((t) => `<button type="button" class="btn sm ${s.theme === t ? 'primary' : ''}" data-set-theme="${t}">${t[0].toUpperCase() + t.slice(1)}</button>`)
          .join('')}
        ${['serif', 'sans']
          .map((f) => `<button type="button" class="btn sm ${s.devaFont === f ? 'primary' : ''}" data-set-deva="${f}">Devanagari ${f[0].toUpperCase() + f.slice(1)}</button>`)
          .join('')}
      </div>
      <button type="button" class="btn sm" id="btn-open-aa-settings">Typography &amp; Display</button>
    </section>

    <section class="section-card">
      <h3>Exam Defaults</h3>
      <div class="filter-grid">
        <div class="filter-field">
          <label for="you-exam-track">Default Exam Track</label>
          <select id="you-exam-track" class="filter-select">
            <option value="AIAPGET" ${s.examTrack === 'AIAPGET' ? 'selected' : ''}>AIAPGET (+4 / −1 / 0)</option>
            <option value="UPSC" ${s.examTrack === 'UPSC' ? 'selected' : ''}>UPSC MO (editable)</option>
            <option value="STATE_PSC" ${s.examTrack === 'STATE_PSC' ? 'selected' : ''}>State PSC (editable)</option>
            <option value="UGC_NET" ${s.examTrack === 'UGC_NET' ? 'selected' : ''}>UGC NET</option>
            <option value="BHU_RET" ${s.examTrack === 'BHU_RET' ? 'selected' : ''}>BHU RET</option>
          </select>
        </div>
        <div class="filter-field">
          <label for="you-exam-date">Target exam date (revision stops here)</label>
          <input type="date" id="you-exam-date" class="filter-select" value="${escapeHtml(s.examDate || '')}" />
        </div>
      </div>
      <div class="row" style="margin-top:0.5rem;">
        <button type="button" class="btn sm" data-open-hash="#/practice">Edit Scoring Rules in Practice</button>
      </div>
    </section>
  `;
}

async function renderSettings() {
  setActiveNav('settings');
  const stats = await getStorageStats();
  const studyRecordCount = stats.bookmarks + stats.notes + stats.attempts + stats.mnemonics + stats.translations;
  const reminder = getBackupReminderStatus({
    lastBackupAt: state.settings.lastBackupAt,
    studyRecordCount,
  });

  let persistState = 'Unsupported';
  let usageLabel = 'Unavailable';
  if (navigator.storage?.persisted) {
    try {
      persistState = (await navigator.storage.persisted()) ? 'Persistent' : 'Best-effort';
    } catch {
      persistState = 'Unknown';
    }
  }
  if (navigator.storage?.estimate) {
    try {
      const est = await navigator.storage.estimate();
      if (typeof est.usage === 'number') {
        const kb = (est.usage / 1024).toFixed(1);
        const quotaMb = typeof est.quota === 'number' ? `${Math.round(est.quota / (1024 * 1024))} MB` : '';
        usageLabel = quotaMb ? `${kb} KB of ~${quotaMb}` : `${kb} KB`;
      }
    } catch {
      usageLabel = 'Unavailable';
    }
  }

  const lastBackupText = state.settings.lastBackupAt
    ? new Date(state.settings.lastBackupAt).toLocaleString()
    : 'Never exported';

  const reminderHtml = reminder.needed
    ? `<div class="status-strip offline">
         <span><span class="status-dot"></span><strong>Backup reminder:</strong> ${
           reminder.reason === 'never'
             ? `You have ${studyRecordCount} saved study record(s) with no backup yet.`
             : `Last backup was ${reminder.ageDays} day(s) ago.`
         } Export a JSON copy to protect against browser eviction.</span>
       </div>`
    : '';

  const youTab = state.youTab || 'saved';
  let tabContent = '';
  if (youTab === 'saved') {
    tabContent = renderSavedStudySection();
  } else if (youTab === 'packs') {
    tabContent = renderOfflinePacksSection(persistState, usageLabel);
  } else if (youTab === 'research') {
    tabContent = renderResearchPanels();
  } else if (youTab === 'defaults') {
    tabContent = renderDefaultsSection();
  } else {
    tabContent = `
      ${reminderHtml}
      <section class="section-card">
        <h3>Local Library Snapshot</h3>
        <p class="muted" style="margin:0 0 0.7rem;font-size:0.78rem;">Counts cover all 11 IndexedDB stores (excluding soft-deleted tombstones) plus Service Worker cached chapters.</p>
        <div class="kv-list">
          <div class="kv-item"><div class="kv-label">Bookmarks</div><div class="kv-val">${stats.bookmarks}</div></div>
          <div class="kv-item"><div class="kv-label">Study Notes</div><div class="kv-val">${stats.notes}</div></div>
          <div class="kv-item"><div class="kv-label">Recent Shlokas</div><div class="kv-val">${stats.recents}</div></div>
          <div class="kv-item"><div class="kv-label">Tracked Chapters</div><div class="kv-val">${stats.progress}</div></div>
          <div class="kv-item"><div class="kv-label">Cached Chapters</div><div class="kv-val">${state.cachedChapters.size}</div></div>
          <div class="kv-item"><div class="kv-label">Local Translations</div><div class="kv-val">${stats.translations}</div></div>
          <div class="kv-item"><div class="kv-label">Settings</div><div class="kv-val">${stats.settings}</div></div>
          <div class="kv-item"><div class="kv-label">Attempts</div><div class="kv-val">${stats.attempts}</div></div>
          <div class="kv-item" title="${stats.mistakesTotal} total mistake records"><div class="kv-label">Active Mistakes</div><div class="kv-val">${stats.mistakesActive}</div></div>
          <div class="kv-item" title="${stats.srTotal} questions in revision"><div class="kv-label">Revision due</div><div class="kv-val">${stats.srDue}</div></div>
          <div class="kv-item"><div class="kv-label">Mnemonics</div><div class="kv-val">${stats.mnemonics}</div></div>
          <div class="kv-item"><div class="kv-label">Review Log</div><div class="kv-val">${stats.reviewLog}</div></div>
        </div>
      </section>

      <section class="section-card">
        <h3>JSON Backup &amp; Restore</h3>
        <p class="muted">Export your entire study library as a portable JSON file (uses the system Share Sheet on supported mobile browsers, with direct download fallback). Last backup: <strong>${escapeHtml(lastBackupText)}</strong>.</p>
        <div class="row">
          <button type="button" class="btn primary" id="btn-export-backup">${ICONS.download} Export JSON Backup</button>
          <label class="btn" style="cursor:pointer;">
            Import (Merge)
            <input type="file" id="input-import-merge" accept="application/json,.json" hidden />
          </label>
          <label class="btn" style="cursor:pointer;">
            Import (Replace)
            <input type="file" id="input-import-replace" accept="application/json,.json" hidden />
          </label>
        </div>
      </section>

      <section class="section-card">
        <h3>iOS Safari · Add to Home Screen &amp; Upgrades</h3>
        <p class="muted" style="margin-bottom:0.55rem;"><strong>Important:</strong> On iOS, Safari and the installed Home Screen app keep <strong>separate IndexedDB storage</strong>. Data saved in Safari does not automatically appear inside the Home Screen icon.</p>
        <ol style="margin:0;padding-left:1.25rem;font-size:0.86rem;line-height:1.65;color:var(--ink-secondary);">
          <li>Tap <strong>Export JSON Backup</strong> above in Safari before installing or upgrading.</li>
          <li>In Safari, tap <strong>Share → Add to Home Screen → Add</strong>.</li>
          <li>Open <strong>Ayurveda</strong> from your Home Screen, open <strong>You → Backup</strong>, and import that backup (<code>v1</code>/<code>v2</code>/<code>v3</code> supported).</li>
          <li>Cache selected sthanas in <strong>You → Offline Packs</strong> before travel, then verify in <strong>Airplane Mode</strong> after force-quitting and reopening.</li>
          <li>When <code>APP_VERSION</code> bumps in <code>sw.js</code> (e.g. <code>3.2.2 → 3.3.0</code>), only app-shell caches rotate; IndexedDB notes, bookmarks, attempts, mnemonics, and <code>review_log</code> stay intact.</li>
        </ol>
      </section>

      <details class="section-card">
        <summary style="cursor:pointer;font-family:var(--font-mono);font-size:0.74rem;color:var(--ink-muted);">Technical Details (Inspection)</summary>
        <p class="muted" style="margin:0.6rem 0 0;font-family:var(--font-mono);font-size:0.74rem;line-height:1.65;">
          App version: ${escapeHtml(APP_VERSION)} · Backup format: v3 (imports v1/v2/v3)<br/>
          IndexedDB: <code>ayurveda_db</code> (v3, 11 stores) · Cache prefix: <code>ayurveda-*</code><br/>
          Corpus manifest v${escapeHtml(state.manifest.corpus_version)} · Schema v${escapeHtml(state.manifest.schema_version)}
        </p>
      </details>

      <section class="section-card" style="border-style:dashed;">
        <h3>Danger Zone</h3>
        <p class="muted">Permanently erase all local bookmarks, notes, recents, progress, and settings stored in this browser.</p>
        <button type="button" class="btn" id="btn-wipe-data" style="color:var(--accent-text);border-color:var(--accent-border);">${ICONS.trash} Wipe Local Study Data</button>
      </section>
    `;
  }

  if (!state.universityPyqManifest) {
    try {
      const res = await fetch('./data/university-pyq/manifest.json', { cache: 'no-cache' });
      if (res.ok) state.universityPyqManifest = await res.json();
    } catch {
      // Offline or unavailable: keep fallback subtitle without flashing 0
    }
  }

  appEl.innerHTML = `
    ${renderStatusStrip()}
    <section class="library-hero">
      ${renderYouHubHeaderHtml()}
      ${renderYouHubGridHtml({ upqManifest: state.universityPyqManifest })}
      <div class="you-tabs" role="tablist" aria-label="You sections">
        <button type="button" class="pill-tab ${youTab === 'saved' ? 'active' : ''}" data-you-tab="saved">Saved Study</button>
        <button type="button" class="pill-tab ${youTab === 'packs' ? 'active' : ''}" data-you-tab="packs">Offline Packs</button>
        <button type="button" class="pill-tab ${youTab === 'defaults' ? 'active' : ''}" data-you-tab="defaults">Defaults</button>
        <button type="button" class="pill-tab ${youTab === 'research' ? 'active' : ''}" data-you-tab="research">Research</button>
        <button type="button" class="pill-tab ${youTab === 'backup' ? 'active' : ''}" data-you-tab="backup">Backup &amp; Data</button>
      </div>
    </section>
    ${tabContent}
  `;

  wireStatusStrip();
  if (youTab === 'research') wireResearchPanels();

  appEl.querySelectorAll('[data-you-action]').forEach((b) =>
    b.addEventListener('click', async () => {
      const action = b.dataset.youAction;
      if (action === 'search') {
        state.youTab = 'research';
        await renderSettings();
        const panel = document.getElementById('cross-search-panel');
        if (panel) {
          panel.open = true;
          panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
        document.getElementById('cross-samhita-search')?.focus();
      } else if (action === 'collections') {
        state.youTab = 'research';
        await renderSettings();
        const panel = document.getElementById('research-collections-panel');
        if (panel) {
          panel.open = true;
          panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      } else if (action === 'backup') {
        state.youTab = 'backup';
        await renderSettings();
      }
    })
  );

  appEl.querySelectorAll('[data-you-tab]').forEach((b) =>
    b.addEventListener('click', () => {
      state.youTab = b.dataset.youTab;
      renderSettings();
    })
  );
  appEl.querySelectorAll('[data-saved-tab]').forEach((b) =>
    b.addEventListener('click', () => {
      state.savedTab = b.dataset.savedTab;
      renderSettings();
    })
  );
  appEl.querySelectorAll('[data-open-hash]').forEach((b) =>
    b.addEventListener('click', () => navigate(b.dataset.openHash))
  );
  appEl.querySelectorAll('[data-del-store]').forEach((b) =>
    b.addEventListener('click', async () => {
      const storeName = b.dataset.delStore;
      const key = b.dataset.delKey;
      await deleteStudyRecord(storeName, key);
      await hydrateLocalStores();
      showToast(storeName === 'recents' ? 'Removed from recents.' : 'Deleted (tombstone saved for sync).');
      renderSettings();
    })
  );

  // Offline Packs handlers
  appEl.querySelectorAll('[data-pack-cache]').forEach((b) =>
    b.addEventListener('click', async () => {
      const [gId, sId] = b.dataset.packCache.split('::');
      const g = state.manifest.granthas.find((item) => item.id === gId);
      const st = g?.sthanas.find((item) => item.id === sId);
      if (!st) return;
      b.disabled = true;
      const origLabel = b.textContent;
      const res = await cacheSthanaOffline(st, (done, total) => {
        b.textContent = `${done}/${total}…`;
      });
      b.textContent = origLabel;
      b.disabled = false;
      state.cachedChapters = await getCachedChapterSet();
      state.crossSearchCache.delete(`cached::${gId}/${sId}`);
      showToast(`Cached ${res.cached}/${res.total} chapter(s) for ${st.title_en}.`);
      renderSettings();
    })
  );
  appEl.querySelectorAll('[data-pack-remove]').forEach((b) =>
    b.addEventListener('click', async () => {
      const [gId, sId] = b.dataset.packRemove.split('::');
      const g = state.manifest.granthas.find((item) => item.id === gId);
      const st = g?.sthanas.find((item) => item.id === sId);
      if (!st) return;
      const res = await removeSthanaCache(st);
      state.cachedChapters = await getCachedChapterSet();
      state.crossSearchCache.delete(`cached::${gId}/${sId}`);
      showToast(`Removed ${res.removed} cached chapter(s) from ${st.title_en}.`);
      renderSettings();
    })
  );

  // Defaults handlers
  appEl.querySelectorAll('[data-set-theme]').forEach((b) =>
    b.addEventListener('click', async () => {
      state.settings.theme = b.dataset.setTheme;
      await saveSetting('theme', state.settings.theme);
      applySettings();
      renderSettings();
    })
  );
  appEl.querySelectorAll('[data-set-deva]').forEach((b) =>
    b.addEventListener('click', async () => {
      state.settings.devaFont = b.dataset.setDeva;
      await saveSetting('devaFont', state.settings.devaFont);
      applySettings();
      renderSettings();
    })
  );
  document.getElementById('you-exam-track')?.addEventListener('change', async (e) => {
    state.settings.examTrack = e.target.value;
    await saveSetting('examTrack', state.settings.examTrack);
    showToast(`Default exam track set to ${state.settings.examTrack}.`);
  });
  document.getElementById('you-exam-date')?.addEventListener('change', async (e) => {
    state.settings.examDate = e.target.value || null;
    await saveSetting('examDate', state.settings.examDate);
    showToast(state.settings.examDate ? `Exam date set to ${state.settings.examDate}.` : 'Exam date cleared.');
  });

  document.getElementById('btn-request-persist')?.addEventListener('click', async () => {
    try {
      const granted = await navigator.storage.persist();
      showToast(granted ? 'Persistent storage granted.' : 'Browser kept best-effort storage — keep regular backups.');
      renderSettings();
    } catch {
      showToast('Persistent storage request unavailable on this browser.');
    }
  });

  document.getElementById('btn-export-backup')?.addEventListener('click', async () => {
    const payload = await exportBackup();
    const jsonText = JSON.stringify(payload, null, 2);
    const filename = `ayurveda-backup-${new Date().toISOString().slice(0, 10)}.json`;
    const blob = new Blob([jsonText], { type: 'application/json' });

    let shared = false;
    if (typeof File === 'function' && navigator.share && navigator.canShare) {
      const file = new File([blob], filename, { type: 'application/json' });
      if (navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({
            files: [file],
            title: 'Ayurveda Study Backup',
          });
          shared = true;
        } catch (err) {
          if (err?.name === 'AbortError') {
            showToast('Backup share canceled.');
            return;
          }
          // Fall through to anchor download fallback
        }
      }
    }

    if (!shared) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    }

    const nowIso = new Date().toISOString();
    await markBackupExported(nowIso);
    state.settings.lastBackupAt = nowIso;
    showToast(shared ? 'Shared JSON backup.' : 'Downloaded JSON backup.');
    renderSettings();
  });

  const handleImport = (mode) => async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const res = await importBackup(parsed, { mode });
      state.settings = await loadSettings();
      applySettings();
      await hydrateLocalStores();
      showToast(`Restored ${res.importedRecords} records (${res.mode}).`);
      renderSettings();
    } catch (err) {
      showToast(`Import failed: ${err.message}`);
    }
    e.target.value = '';
  };

  document.getElementById('input-import-merge')?.addEventListener('change', handleImport('merge'));
  document.getElementById('input-import-replace')?.addEventListener('change', handleImport('replace'));
  document.getElementById('btn-open-aa-settings')?.addEventListener('click', openTypographySheet);

  document.getElementById('btn-refresh-manifest')?.addEventListener('click', async () => {
    try {
      state.manifest = await loadManifest({ forceRefresh: true });
      state.cachedChapters = await getCachedChapterSet();
      showToast('Corpus manifest refreshed.');
      renderSettings();
    } catch {
      showToast('Offline — keeping cached manifest.');
    }
  });

  document.getElementById('btn-clear-corpus-cache')?.addEventListener('click', async () => {
    await clearCorpusCaches();
    state.sthanaSearchCache.clear();
    state.crossSearchCache.clear();
    state.cachedChapters = await getCachedChapterSet();
    showToast('Cleared cached corpus chapters.');
    renderSettings();
  });

  document.getElementById('btn-wipe-data')?.addEventListener('click', () => {
    openSheet(
      'Wipe Local Study Data?',
      `<p style="margin-top:0;font-size:0.9rem;line-height:1.55;color:var(--ink-secondary);">This permanently erases all local bookmarks, notes, recents, progress, attempts, mnemonics, and settings stored in this browser. Export a JSON backup first if you want to keep a copy.</p>
       <div class="row" style="justify-content:flex-end;gap:0.5rem;">
         <button type="button" class="btn sm" id="btn-wipe-cancel">Cancel</button>
         <button type="button" class="btn primary sm" id="btn-wipe-confirm">Confirm Wipe</button>
       </div>`
    );
    document.getElementById('btn-wipe-cancel')?.addEventListener('click', () => closeSheet());
    document.getElementById('btn-wipe-confirm')?.addEventListener('click', async () => {
      closeSheet();
      await wipeAllLocalData();
      state.settings = await loadSettings();
      applySettings();
      await hydrateLocalStores();
      showToast('Local study data cleared.');
      renderSettings();
    });
  });
}

/* ---- Bottom Sheet Helpers ---- */
function openSheet(title, html) {
  sheetTitle.textContent = title;
  sheetBody.innerHTML = html;
  sheetBackdrop.classList.add('open');
  sheetBackdrop.setAttribute('aria-hidden', 'false');
}

function closeSheet() {
  sheetBackdrop.classList.remove('open');
  sheetBackdrop.setAttribute('aria-hidden', 'true');
}

function openTypographySheet() {
  const s = state.settings;
  openSheet(
    'Reading & Display',
    `<div class="control-group">
       <div class="control-label"><span>Theme</span></div>
       <div class="segmented">
         <button type="button" data-theme-opt="system" class="${s.theme === 'system' ? 'active' : ''}">System</button>
         <button type="button" data-theme-opt="light" class="${s.theme === 'light' ? 'active' : ''}">Paper</button>
         <button type="button" data-theme-opt="dark" class="${s.theme === 'dark' ? 'active' : ''}">Dark</button>
       </div>
     </div>
     <div class="control-group">
       <div class="control-label"><span>Devanagari Script Font</span></div>
       <div class="segmented">
         <button type="button" data-font-opt="serif" class="${s.devaFont === 'serif' ? 'active' : ''}">Serif (Classic)</button>
         <button type="button" data-font-opt="sans" class="${s.devaFont === 'sans' ? 'active' : ''}">Sans (Clean)</button>
       </div>
     </div>
     <div class="control-group">
       <div class="control-label"><span>Shloka Size</span><span class="control-value" id="val-size">${Number(s.shlokaSize).toFixed(2)} rem</span></div>
       <input type="range" id="range-size" min="1.15" max="2.20" step="0.05" value="${s.shlokaSize}" />
     </div>
     <div class="control-group">
       <div class="control-label"><span>Line Height</span><span class="control-value" id="val-lh">${Number(s.lineHeight).toFixed(2)}</span></div>
       <input type="range" id="range-lh" min="1.45" max="2.45" step="0.05" value="${s.lineHeight}" />
     </div>
     <div class="control-group">
       <div class="row-between">
         <span>Show IAST Transliteration</span>
         <button type="button" class="btn sm ${s.showTransliteration ? 'primary' : ''}" id="sheet-toggle-tr" aria-pressed="${Boolean(s.showTransliteration)}" aria-label="IAST transliteration">${s.showTransliteration ? 'On' : 'Off'}</button>
       </div>
     </div>
     <div class="control-group">
       <div class="row-between">
         <span>Show Pāda Breaks</span>
         <button type="button" class="btn sm ${s.showPadaBreaks ? 'primary' : ''}" id="sheet-toggle-pada">${s.showPadaBreaks ? 'On' : 'Off'}</button>
       </div>
     </div>`
  );

  sheetBody.querySelectorAll('[data-theme-opt]').forEach((b) =>
    b.addEventListener('click', async () => {
      state.settings.theme = b.dataset.themeOpt;
      await saveSetting('theme', state.settings.theme);
      applySettings();
      openTypographySheet();
    })
  );
  sheetBody.querySelectorAll('[data-font-opt]').forEach((b) =>
    b.addEventListener('click', async () => {
      state.settings.devaFont = b.dataset.fontOpt;
      await saveSetting('devaFont', state.settings.devaFont);
      applySettings();
      openTypographySheet();
    })
  );
  document.getElementById('range-size')?.addEventListener('input', async (e) => {
    state.settings.shlokaSize = Number.parseFloat(e.target.value);
    document.getElementById('val-size').textContent = `${state.settings.shlokaSize.toFixed(2)} rem`;
    applySettings();
    await saveSetting('shlokaSize', state.settings.shlokaSize);
  });
  document.getElementById('range-lh')?.addEventListener('input', async (e) => {
    state.settings.lineHeight = Number.parseFloat(e.target.value);
    document.getElementById('val-lh').textContent = state.settings.lineHeight.toFixed(2);
    applySettings();
    await saveSetting('lineHeight', state.settings.lineHeight);
  });
  document.getElementById('sheet-toggle-tr')?.addEventListener('click', async () => {
    state.settings.showTransliteration = !state.settings.showTransliteration;
    await saveSetting('showTransliteration', state.settings.showTransliteration);
    openTypographySheet();
    renderRoute();
  });
  document.getElementById('sheet-toggle-pada')?.addEventListener('click', async () => {
    state.settings.showPadaBreaks = !state.settings.showPadaBreaks;
    await saveSetting('showPadaBreaks', state.settings.showPadaBreaks);
    openTypographySheet();
    renderRoute();
  });
}

function openNoteSheet(shloka, chapter, onSaved) {
  const existing = state.notes.get(shloka.id)?.body || '';
  openSheet(
    `Study Note · ${shloka.id}`,
    `<div style="font-family:var(--font-shloka);color:var(--ink-secondary);margin-bottom:0.75rem;font-size:1.05rem;">${isolateDandaHtml(shloka.sanskrit_devanagari)}</div>
     <textarea id="note-editor" class="note-textarea" placeholder="Write personal glosses, cross-references, or clinical notes…">${escapeHtml(existing)}</textarea>
     <div class="row-between" style="margin-top:0.9rem;">
       ${existing ? '<button type="button" class="btn ghost sm" id="note-delete">Delete Note</button>' : '<span></span>'}
       <button type="button" class="btn primary" id="note-save">Save Locally</button>
     </div>`
  );
  const editor = document.getElementById('note-editor');
  document.getElementById('note-save')?.addEventListener('click', async () => {
    await saveNote(shloka, chapter, editor.value);
    await hydrateLocalStores();
    closeSheet();
    showToast('Study note saved locally.');
    onSaved?.();
  });
  document.getElementById('note-delete')?.addEventListener('click', async () => {
    await saveNote(shloka, chapter, '');
    await hydrateLocalStores();
    closeSheet();
    showToast('Study note deleted.');
    onSaved?.();
  });
}

function downloadJsonPayload(payload, filename) {
  const blob = new Blob([JSON.stringify(payload, null, 2) + '\n'], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function openErrorReportSheet(shloka, chapter, grantha) {
  openSheet(
    `Report Error · ${shloka.id}`,
    `<p style="font-size:0.82rem;color:var(--ink-muted);line-height:1.5;margin-top:0;">Generates a local JSON error report for editorial review. Does <strong>not</strong> modify the corpus or change verification status.</p>
     <label class="control-label" for="err-cat">Category</label>
     <select id="err-cat" class="filter-select" style="width:100%;margin-bottom:0.65rem;">
       ${ERROR_CATEGORIES.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('')}
     </select>
     <label class="control-label" for="err-reviewer">Reviewer / Reporter (optional)</label>
     <input type="text" id="err-reviewer" class="search-input" style="padding-left:0.9rem;margin-bottom:0.65rem;" placeholder="Name or initials" />
     <label class="control-label" for="err-note">Observed Issue</label>
     <textarea id="err-note" class="textarea" rows="4" placeholder="Describe the OCR glyph, numbering mismatch, or print variant…"></textarea>
     <div class="row" style="gap:0.5rem;margin-top:0.85rem;flex-wrap:wrap;">
       <button type="button" class="btn primary sm" id="err-copy">Copy JSON Report</button>
       <button type="button" class="btn sm" id="err-download">Download .json</button>
     </div>`
  );
  const buildCurrent = () =>
    buildErrorReportPayload({
      shloka,
      chapter,
      grantha,
      category: document.getElementById('err-cat')?.value || 'Other',
      note: document.getElementById('err-note')?.value || '',
      reviewer: document.getElementById('err-reviewer')?.value || '',
    });
  document.getElementById('err-copy')?.addEventListener('click', async () => {
    const txt = JSON.stringify(buildCurrent(), null, 2);
    try {
      await navigator.clipboard.writeText(txt);
      showToast(`Copied error report for ${shloka.id}`);
    } catch {
      showToast('Clipboard unavailable — use Download .json.');
    }
  });
  document.getElementById('err-download')?.addEventListener('click', () => {
    const payload = buildCurrent();
    downloadJsonPayload(payload, `error-report-${shloka.id}.json`);
    showToast(`Downloaded error-report-${shloka.id}.json`);
  });
}

function openFlagSheet({ kind = 'shloka', id = '', grantha = '', chapter = '', defaultErrorType = 'ocr_typo' } = {}) {
  openSheet(
    kind === 'qbank' ? `Flag key · ${id}` : `Flag śloka · ${id}`,
    renderFlagSheetHtml({
      kind,
      id,
      grantha,
      chapter,
      appVersion: APP_VERSION,
      defaultErrorType,
    })
  );
  const typeEl = document.getElementById('flag-error-type');
  const noteEl = document.getElementById('flag-note-input');
  const linkEl = document.getElementById('flag-open-github');
  const copyBtn = document.getElementById('flag-copy-report');
  const syncUrl = () => {
    if (!linkEl) return;
    linkEl.href = buildFlagIssueUrl({
      kind,
      id,
      grantha,
      chapter,
      appVersion: APP_VERSION,
      errorType: typeEl?.value || defaultErrorType,
      note: noteEl?.value || '',
    });
  };
  typeEl?.addEventListener('change', syncUrl);
  noteEl?.addEventListener('input', syncUrl);
  copyBtn?.addEventListener('click', async () => {
    const txt = buildFlagReportText({
      kind,
      id,
      grantha,
      chapter,
      appVersion: APP_VERSION,
      errorType: typeEl?.value || defaultErrorType,
      note: noteEl?.value || '',
    });
    try {
      await navigator.clipboard.writeText(txt);
      showToast(`Copied report for ${id}`);
    } catch {
      showToast('Clipboard unavailable — open GitHub Issue or select text.');
    }
  });
}

function openShareCardSheet(shloka, chapter, sthana, grantha) {
  const deepLink = buildShareDeepLink({
    granthaId: grantha?.id || '',
    sthanaId: sthana?.id || '',
    adhyaya: chapter?.adhyaya || '',
    verseId: shloka?.id || '',
  });
  const granthaName = grantha?.title_en || grantha?.id || '';
  const sthanaName = sthana?.title_en || sthana?.id || '';
  const waText = buildWhatsappShareText({
    shloka,
    granthaName,
    sthanaName,
    adhyaya: chapter?.adhyaya || '',
    deepLink,
  });

  openSheet(`Share card · ${shloka.id}`, renderShareCardSheetHtml({ shloka, deepLink }));
  const canvas = document.getElementById('share-card-canvas');
  if (canvas) {
    renderShareCardToCanvas({
      canvas,
      shloka,
      granthaName,
      sthanaName,
      adhyaya: chapter?.adhyaya || '',
      deepLink,
      appVersion: APP_VERSION,
    });
  }

  document.getElementById('share-card-download')?.addEventListener('click', () => {
    if (!canvas) return;
    try {
      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      a.download = `${String(shloka.id || 'shloka').replace(/[^a-zA-Z0-9._-]/g, '_')}.png`;
      a.click();
      showToast(`Saved PNG card for ${shloka.id}`);
    } catch {
      showToast('Could not export PNG card.');
    }
  });

  document.getElementById('share-card-copy-wa')?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(waText);
      showToast(`Copied WhatsApp text for ${shloka.id}`);
    } catch {
      showToast('Clipboard unavailable on this browser context.');
    }
  });

  const nativeBtn = document.getElementById('share-card-native');
  if (nativeBtn && canvas && typeof navigator.share === 'function' && typeof canvas.toBlob === 'function') {
    nativeBtn.hidden = false;
    nativeBtn.addEventListener('click', () => {
      canvas.toBlob(async (blob) => {
        if (!blob) return;
        const file = new File([blob], `${shloka.id}.png`, { type: 'image/png' });
        try {
          if (navigator.canShare?.({ files: [file] })) {
            await navigator.share({ title: shloka.id, text: waText, files: [file] });
          } else {
            await navigator.share({ title: shloka.id, text: waText, url: deepLink });
          }
        } catch {
          // User canceled share sheet — keep silent (no native dialogs).
        }
      }, 'image/png');
    });
  }
}

function openAddToCollectionSheet(shloka, chapter, grantha) {
  const cols = state.researchCollections || [];
  openSheet(
    `Save to Collection · ${shloka.id}`,
    `<p style="font-size:0.82rem;color:var(--ink-muted);line-height:1.5;margin-top:0;">Saved locally in IndexedDB and exportable as JSON from <em>You → Research</em>.</p>
     ${
       cols.length > 0
         ? `<label class="control-label" for="col-existing">Existing Collection</label>
            <select id="col-existing" class="filter-select" style="width:100%;margin-bottom:0.65rem;">
              <option value="__new__">+ Create new collection</option>
              ${cols.map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.title)} (${(c.items || []).length})</option>`).join('')}
            </select>`
         : ''
     }
     <label class="control-label" for="col-title">New Collection Title</label>
     <input type="text" id="col-title" class="search-input" style="padding-left:0.9rem;margin-bottom:0.65rem;" placeholder="e.g., Rasayana references" />
     <label class="control-label" for="col-note">Annotation (optional)</label>
     <textarea id="col-note" class="textarea" rows="3" placeholder="Why this verse matters for your study…"></textarea>
     <div class="row" style="gap:0.5rem;margin-top:0.85rem;">
       <button type="button" class="btn primary sm" id="col-save">Save Verse</button>
     </div>`
  );
  document.getElementById('col-save')?.addEventListener('click', async () => {
    const sel = document.getElementById('col-existing')?.value || '__new__';
    const title = (document.getElementById('col-title')?.value || '').trim();
    const note = (document.getElementById('col-note')?.value || '').trim();
    const nextCols = [...(state.researchCollections || [])];
    const entry = {
      verse_id: shloka.id,
      grantha: shloka.grantha,
      sthana: shloka.sthana,
      adhyaya: shloka.adhyaya,
      citation: formatVerseCitation(shloka, chapter, grantha),
      note,
      added_at: new Date().toISOString(),
    };
    let target = sel !== '__new__' ? nextCols.find((c) => c.id === sel) : null;
    if (!target) {
      const finalTitle = title || 'Untitled Collection';
      const id = `${finalTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'col'}-${Date.now().toString(36)}`;
      target = { id, title: finalTitle, description: '', items: [] };
      nextCols.push(target);
    }
    if (!Array.isArray(target.items)) target.items = [];
    if (!target.items.some((it) => it.verse_id === shloka.id)) {
      target.items.push(entry);
    } else {
      target.items = target.items.map((it) => (it.verse_id === shloka.id ? { ...it, note: note || it.note } : it));
    }
    await saveSetting(RESEARCH_COLLECTIONS_KEY, nextCols);
    state.researchCollections = nextCols;
    closeSheet();
    showToast(`Saved ${shloka.id} to "${target.title}"`);
  });
}

function openLocalTranslationSheet(shloka, onSaved) {
  const existing = state.translationsCache.get(`${shloka.id}::en`);
  openSheet(
    `Edit my translation · ${shloka.id}`,
    `<p style="font-size:0.84rem;color:var(--ink-muted);line-height:1.55;margin-top:0;">Your translation is saved only on this device — never uploaded.</p>
     <label class="control-label" for="tr-lang">Language Code</label>
     <input type="text" id="tr-lang" class="search-input" style="padding-left:0.9rem;margin-bottom:0.75rem;" value="en" />
     <label class="control-label" for="tr-source">Source / Edition</label>
     <input type="text" id="tr-source" class="search-input" style="padding-left:0.9rem;margin-bottom:0.75rem;" value="${escapeHtml(existing?.source || 'Personal study translation')}" />
     <label class="control-label" for="tr-text">Translation Text</label>
     <textarea id="tr-text" class="note-textarea" placeholder="Paste your translation or commentary snippet…">${escapeHtml(existing?.text || '')}</textarea>
     <div style="display:flex;justify-content:flex-end;margin-top:0.9rem;">
       <button type="button" class="btn primary" id="tr-save">Save my translation</button>
     </div>`
  );
  document.getElementById('tr-save')?.addEventListener('click', async () => {
    const lang = (document.getElementById('tr-lang').value || 'en').trim().toLowerCase();
    const source = document.getElementById('tr-source').value.trim();
    const text = document.getElementById('tr-text').value.trim();
    if (!text) {
      showToast('Enter translation text first.');
      return;
    }
    await saveCachedTranslation(shloka.id, lang, { text, source });
    await hydrateLocalStores();
    state.expandedTranslations.add(shloka.id);
    closeSheet();
    showToast(`Saved ${lang.toUpperCase()} cache for ${shloka.id}.`);
    onSaved?.();
  });
}

/* ---- Route Dispatcher ---- */
let routeRenderSeq = 0;

async function renderRoute() {
  const seq = ++routeRenderSeq;
  cleanupPracticeTimer();
  const route = parseRoute();
  if (route.view !== 'read' && state.contextDrawerOpen) {
    closeContextDrawer();
  }
  if (route.view === 'library') renderLibrary(route);
  else if (route.view === 'sthana') await renderSthana(route.granthaId, route.sthanaId);
  else if (route.view === 'read') await renderReader(route.granthaId, route.sthanaId, route.adhyaya, route.verseId);
  else if (route.view === 'practice') {
    setActiveNav('practice');
    await renderPracticeHub({
      appEl,
      manifest: state.manifest,
      settings: state.settings,
      navigate,
      openSheet,
      closeSheet,
      showToast,
      renderStatusStrip,
      wireStatusStrip,
      isActive: () => seq === routeRenderSeq && parseRoute().view === 'practice',
      continueReading: state.recents[0]
        ? {
            hash: `#/read/${state.recents[0].grantha}/${state.recents[0].sthana}/${state.recents[0].adhyaya}/${encodeURIComponent(state.recents[0].id)}`,
            id: state.recents[0].id,
            meta: state.recents[0].title_en || 'Resume study',
          }
        : { hash: '#/read/charaka/sutrasthana/1', id: 'CS.SU.1', meta: 'Begin Sutrasthana Ch. 1' },
    });
  } else if (route.view === 'bhashabench') {
    setActiveNav('practice');
    await renderBhashaBenchRoute({
      appEl,
      navigate,
      renderStatusStrip,
      wireStatusStrip,
      showToast,
      isActive: () => seq === routeRenderSeq && parseRoute().view === 'bhashabench',
    });
  } else if (route.view === 'dravya-catalog') {
    setActiveNav('library');
    await renderDravyaCatalogRoute({
      appEl,
      slug: route.slug,
      navigate,
      openSheet,
      renderStatusStrip,
      wireStatusStrip,
      isActive: () => seq === routeRenderSeq && parseRoute().view === 'dravya-catalog',
    });
  } else if (route.view === 'about') {
    setActiveNav('settings');
    renderAboutRoute({
      appEl,
      navigate,
      renderStatusStrip,
      wireStatusStrip,
      manifest: state.manifest,
      qbankManifest: state.qbankManifest || null,
      isOffline: state.isOffline,
      isActive: () => seq === routeRenderSeq && parseRoute().view === 'about',
    });
  } else if (route.view === 'university-pyq') {
    setActiveNav('practice');
    await renderUniversityPyqRoute({
      appEl,
      universityId: route.universityId,
      navigate,
      renderStatusStrip,
      wireStatusStrip,
      appManifest: state.manifest,
      isOffline: state.isOffline,
      isActive: () => seq === routeRenderSeq && parseRoute().view === 'university-pyq',
    });
  } else if (route.view === 'today') {
    renderToday();
  } else if (route.view === 'search') {
    renderSearch();
  } else if (route.view === 'bookmarks') await renderSaved();
  else if (route.view === 'notes') await renderNotes();
  else if (route.view === 'settings') await renderSettings();
  if (seq === routeRenderSeq) {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
}

/* ---- View: Today (Daily Study Snapshot) ---- */
function renderToday() {
  setActiveNav('today');
  const recent = state.recents[0];
  const continueHash = recent
    ? `#/read/${recent.grantha}/${recent.sthana}/${recent.adhyaya}/${encodeURIComponent(recent.id)}`
    : '#/read/charaka/sutrasthana/1';
  const continueRef = recent ? recent.id : 'CS.SU.1';
  const continueMeta = recent ? (recent.title_en || 'Resume reading') : 'Caraka Saṃhitā · Sūtrasthāna 1';
  const dueBreakdown = state.srDueCount > 0
    ? ` (${state.srDueByType.shloka} śloka · ${state.srDueByType.dravya} dravya · ${state.srDueByType.pyq} PYQ)`
    : '';
  const practiceMeta = state.srDueCount > 0
    ? `Quick 10 · ${state.srDueCount} due for review`
    : 'Quick 10 & due review';
  appEl.innerHTML = `
    ${renderStatusStrip()}
    <section class="library-hero">
      <p class="eyebrow">TODAY</p>
      <h1 class="page-title">Daily Study</h1>
      <div class="status-strip" style="margin-top:0.85rem;">
        <span><strong>${state.streakDays}</strong> day streak · <strong>${state.todayAttemptCount}</strong> solved today · <strong>${state.srDueCount}</strong> due today${dueBreakdown} · <strong>${state.mistakesActiveCount}</strong> mistakes</span>
      </div>
      <div class="today-grid">
        <button type="button" class="mode-card" id="today-continue">
          <span class="mono-code">CONTINUE READING</span>
          <h3>${escapeHtml(continueRef)}</h3>
          <p>${escapeHtml(continueMeta)}</p>
        </button>
        <button type="button" class="mode-card" id="today-practice">
          <span class="mono-code">DAILY PRACTICE</span>
          <h3>Quick 10 &amp; Review</h3>
          <p>${escapeHtml(practiceMeta)}</p>
        </button>
        <a href="#/dravya-catalog" class="mode-card" id="today-dravya">
          <span class="mono-code">DRAVYA INDEX</span>
          <h3>Dravya Explorer</h3>
          <p data-dravya-index-meta>${escapeHtml(formatDravyaIndexMeta(state.dravyaCounts))}</p>
        </a>
      </div>
    </section>
  `;
  hydrateDravyaIndexMeta();
  wireStatusStrip();
  document.getElementById('today-continue')?.addEventListener('click', () => navigate(continueHash));
  document.getElementById('today-practice')?.addEventListener('click', () => navigate('#/practice'));
}

/* ---- View: Search (Dedicated Offline Devanagari / IAST / ASCII Search) ---- */
function renderSearch() {
  setActiveNav('search');
  const granthas = state.manifest?.granthas || [];
  const defaultId = granthas.some((g) => g.id === state.selectedGranthaId) ? state.selectedGranthaId : (granthas[0]?.id || 'charaka');
  appEl.innerHTML = `
    ${renderStatusStrip()}
    <section class="library-hero">
      <p class="eyebrow">SEARCH</p>
      <h1 class="page-title">Search</h1>
      <div class="search-bar home-search">
        ${ICONS.search}
        <input type="search" id="home-search" class="search-input" placeholder="Book, chapter, or verse ref (CS.SU.1.41)…" autocomplete="off" spellcheck="false" aria-label="Search books, chapters, or verse reference" />
      </div>
      <div id="home-search-results" class="search-results" hidden></div>
    </section>
    <section class="library-hero" style="padding-top:0.75rem;" aria-label="Full-corpus text search">
      <div class="row-between" style="flex-wrap:wrap;gap:0.5rem;margin-bottom:0.55rem;">
        <h2 style="font-family:var(--font-serif);font-size:1.1rem;margin:0;">Full-Text Search</h2>
        <select id="ms-grantha-select" class="filter-select" aria-label="Select text to search">
          ${granthas.map((g) => `<option value="${escapeHtml(g.id)}" ${g.id === defaultId ? 'selected' : ''}>${escapeHtml(formatIastTitle(g.title_en))}</option>`).join('')}
        </select>
      </div>
      <div class="search-bar" style="margin:0 0 0.55rem;">
        ${ICONS.search}
        <input type="search" id="ms-search-input" class="search-input" placeholder="Search entire selected text (Devanagari, IAST, or ASCII)…" autocomplete="off" spellcheck="false" aria-label="Search full selected text" />
      </div>
      <p id="ms-search-status" style="margin:0 0 0.45rem;font-size:0.74rem;font-family:var(--font-mono);color:var(--ink-muted);">Per-text MiniSearch index loads on demand (offline-ready, low memory).</p>
      <div id="ms-search-results" class="search-results" hidden></div>
    </section>
    <section style="margin-top:0.5rem;">
      ${renderResearchPanels()}
    </section>
  `;
  wireStatusStrip();
  wireHomeSearch();
  wireResearchPanels();

  const msSelect = document.getElementById('ms-grantha-select');
  const msInput = document.getElementById('ms-search-input');
  const msResults = document.getElementById('ms-search-results');
  const msStatus = document.getElementById('ms-search-status');
  let msSeq = 0;
  let msTimer = null;
  const runMiniSearch = async () => {
    if (!msInput || !msResults || !msSelect) return;
    const seq = ++msSeq;
    const q = msInput.value.trim();
    if (!q) {
      msResults.hidden = true;
      msResults.innerHTML = '';
      if (msStatus) msStatus.textContent = 'Per-text MiniSearch index loads on demand (offline-ready, low memory).';
      return;
    }
    const gId = msSelect.value;
    msResults.hidden = false;
    if (msStatus) msStatus.textContent = `Loading ${gId} search index…`;
    try {
      const idxEntry = await loadGranthaSearchIndex(gId);
      if (seq !== msSeq) return;
      if (!idxEntry) {
        msResults.innerHTML = `<div class="empty-state" style="padding:1rem;"><p>No index available for ${escapeHtml(gId)}.</p></div>`;
        return;
      }
      const hits = searchGranthaMiniSearch(idxEntry, q, { limit: 30 });
      if (msStatus) msStatus.textContent = `${hits.length} match(es) across ${idxEntry.meta.docs.toLocaleString('en-US')} shlokas (${(idxEntry.meta.bytes / 1024).toFixed(0)} KB index).`;
      if (hits.length === 0) {
        msResults.innerHTML = `<div class="empty-state" style="padding:1rem;"><p>No matches found in ${escapeHtml(gId)}.</p></div>`;
        return;
      }
      msResults.innerHTML = hits
        .map((h) => `<button type="button" class="search-hit" data-ms-jump="#/read/${escapeHtml(h.grantha)}/${escapeHtml(h.sthana)}/${h.adhyaya}/${encodeURIComponent(h.id)}">
          <div class="row-between" style="width:100%;"><span class="shloka-ref">${escapeHtml(h.id)}</span><span class="badge">${escapeHtml(h.sthana)}</span></div>
          <div style="font-family:var(--font-shloka);font-size:0.94rem;margin-top:0.2rem;">${highlightMatch(h.devanagari, q)}</div>
        </button>`)
        .join('');
      msResults.querySelectorAll('[data-ms-jump]').forEach((b) => b.addEventListener('click', () => navigate(b.dataset.msJump)));
    } catch (err) {
      if (seq !== msSeq) return;
      if (msStatus) msStatus.textContent = `Index unavailable offline until cached (${err.message}).`;
      msResults.innerHTML = `<div class="empty-state" style="padding:1rem;"><p>Could not load ${escapeHtml(gId)} index. Use opened chapters search below when offline.</p></div>`;
    }
  };
  msSelect?.addEventListener('change', () => { clearTimeout(msTimer); void runMiniSearch(); });
  msInput?.addEventListener('input', () => { clearTimeout(msTimer); msTimer = setTimeout(() => void runMiniSearch(), 180); });
}

/* ---- Boot ---- */
async function boot() {
  state.settings = await loadSettings();
  applySettings();

  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (state.settings.theme === 'system') applySettings();
  });

  window.addEventListener('online', async () => {
    state.isOffline = false;
    try {
      const freshManifest = await loadManifest({ forceRefresh: true });
      if (freshManifest && freshManifest !== state.manifest) {
        state.manifest = freshManifest;
        state.sthanaSearchCache.clear();
        state.crossSearchCache.clear();
      }
    } catch {
      // Keep current manifest if network flap persists
    }
    if (parseRoute().view !== 'practice') renderRoute();
  });
  window.addEventListener('offline', () => {
    state.isOffline = true;
    renderRoute();
  });

  // Top bar & bottom nav listeners
  brandHomeBtn.addEventListener('click', () => navigate('#/library'));
  typoBtn.addEventListener('click', openTypographySheet);
  document.getElementById('btn-open-you')?.addEventListener('click', () => navigate('#/settings'));
  themeToggleBtn.addEventListener('click', async () => {
    const isDark =
      state.settings.theme === 'dark' ||
      (state.settings.theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    state.settings.theme = isDark ? 'light' : 'dark';
    await saveSetting('theme', state.settings.theme);
    applySettings();
  });
  sheetClose.addEventListener('click', closeSheet);
  sheetBackdrop.addEventListener('click', (e) => {
    if (e.target === sheetBackdrop) closeSheet();
  });
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => navigate(`#/${btn.dataset.nav}`));
  });

  // Keyboard arrow stepping in focus mode
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeSheet();
    const route = parseRoute();
    if (route.view !== 'read' || state.settings.readerMode !== 'single') return;
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
    if (e.key === 'ArrowRight') document.getElementById('step-next')?.click();
    if (e.key === 'ArrowLeft') document.getElementById('step-prev')?.click();
  });

  registerServiceWorker({
    onUpdateReady: (worker) => {
      state.updateWorker = worker;
      renderRoute();
    },
  });

  try {
    state.manifest = await loadManifest();
    await hydrateLocalStores();
    window.addEventListener('hashchange', renderRoute);
    await renderRoute();
  } catch (err) {
    appEl.innerHTML = `<div class="empty-state"><h3>Corpus failed to load</h3><p>${escapeHtml(err.message)}. Serve this folder via HTTP (e.g. <code>npm run serve</code>) so ES modules and JSON manifests load properly.</p></div>`;
  }
}

boot();
