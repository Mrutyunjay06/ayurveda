/**
 * BhashaBench-Ayur Practice-Only Drills (#/bhashabench)
 * Additive CC BY 4.0 dataset (bharatgenai/BhashaBench-Ayur).
 * Strictly isolated from data/qbank/, PYQ manifests, and verse-link overrides.
 * Only assets/data/bhashabench/manifest.json is precached; subject shards load lazily.
 * Local FSRS-6 progress uses the separate `bb::` key namespace.
 */
import { escapeHtml } from './search.js';
import { scheduleSrReview } from './db.js';

export const BHASHABENCH_LEVELS = Object.freeze(['All', 'Easy', 'Medium', 'Hard']);
export const BHASHABENCH_LANGS = Object.freeze([
  ['en', 'English'],
  ['hi', 'Hindi'],
]);

const OPT_LETTERS = ['A', 'B', 'C', 'D'];

export function parseBhashaBenchHash(hash) {
  const raw = String(hash || '').replace(/^#\/?/, '');
  const parts = raw.split('/').filter(Boolean);
  if (parts[0] === 'bhashabench') return { view: 'bhashabench' };
  return null;
}

export function makeBhashaBenchFsrsKey(qid) {
  const s = String(qid || '');
  return s.startsWith('bb::') ? s : `bb::${s}`;
}

export function filterBhashaBenchQuestions(questions, { level = 'All' } = {}) {
  const list = Array.isArray(questions) ? questions : [];
  const lv = String(level || 'All');
  if (lv === 'All') return list;
  return list.filter((q) => q && q.l === lv);
}

let manifestCache = null;
const shardCache = new Map(); // `${lang}/${slug}` -> shard doc

async function loadManifest() {
  if (manifestCache) return manifestCache;
  const res = await fetch('./assets/data/bhashabench/manifest.json');
  if (!res.ok) throw new Error(`Failed to load BhashaBench-Ayur manifest (HTTP ${res.status})`);
  manifestCache = await res.json();
  return manifestCache;
}

async function loadShard(manifest, lang, domainSlug) {
  const key = `${lang}/${domainSlug}`;
  if (shardCache.has(key)) return shardCache.get(key);
  const meta = (manifest.shards || []).find((s) => s.language === lang && s.subject_slug === domainSlug);
  if (!meta) return null;
  const res = await fetch(`./${meta.path}`);
  if (!res.ok) throw new Error(`Failed to load shard ${meta.path} (HTTP ${res.status})`);
  const doc = await res.json();
  shardCache.set(key, doc);
  return doc;
}

const uiState = {
  lang: 'en',
  domain: 'samhita-siddhanta-fundamentals',
  level: 'All',
  index: 0,
  selected: null,
  revealed: false,
  ratedMsg: '',
};

export async function renderBhashaBenchRoute({
  appEl,
  navigate,
  renderStatusStrip,
  wireStatusStrip,
  showToast,
  isActive = () => true,
}) {
  appEl.innerHTML = `${renderStatusStrip()}<div class="empty-state" aria-busy="true"><h3>Loading BhashaBench-Ayur…</h3></div>`;
  let manifest;
  try {
    manifest = await loadManifest();
  } catch (err) {
    if (!isActive()) return;
    appEl.innerHTML = `${renderStatusStrip()}<div class="empty-state bb-offline-state" role="status"><h3>BhashaBench-Ayur unavailable</h3><p>Connect once to cache this shard for offline study</p><button type="button" class="btn" data-bb-retry-manifest>Retry</button></div>`;
    wireStatusStrip();
    appEl.querySelector('[data-bb-retry-manifest]')?.addEventListener('click', () => {
      void renderBhashaBenchRoute({ appEl, navigate, renderStatusStrip, wireStatusStrip, showToast, isActive });
    });
    return;
  }
  if (!isActive()) return;

  const domains = manifest.domains || [];
  if (!domains.some((d) => d.slug === uiState.domain) && domains.length > 0) {
    uiState.domain = domains[0].slug;
  }

  const renderScreen = async () => {
    let shardDoc = null;
    let loadErr = null;
    try {
      shardDoc = await loadShard(manifest, uiState.lang, uiState.domain);
    } catch (err) {
      loadErr = err;
    }
    if (!isActive()) return;

    const allQs = shardDoc?.questions || [];
    const pool = filterBhashaBenchQuestions(allQs, { level: uiState.level });
    if (uiState.index >= pool.length) uiState.index = 0;
    const item = pool[uiState.index] || null;
    const langAttr = uiState.lang === 'hi' ? ' lang="hi"' : '';

    appEl.innerHTML = `
      <div class="bhashabench-view">
      ${renderStatusStrip()}
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <button type="button" class="btn sm" data-bb-nav="#/practice">Practice</button>
        <span>/</span>
        <span>BhashaBench-Ayur Drills</span>
      </nav>
      <section class="library-hero" style="padding-bottom:0.85rem;">
        <div class="row" style="gap:0.4rem;flex-wrap:wrap;margin-bottom:0.35rem;">
          <span class="badge draft">BhashaBench-Ayur · Draft</span>
          <span class="badge">CC BY 4.0</span>
          <span class="badge">Practice-only (isolated)</span>
        </div>
        <h1 class="page-title">BhashaBench-Ayur Drills</h1>
        <p style="margin:0 0 0.7rem;font-size:0.82rem;color:var(--ink-muted);">
          ${manifest.total_questions.toLocaleString('en-US')} draft items (${manifest.languages.en?.kept?.toLocaleString('en-US') || 0} EN · ${manifest.languages.hi?.kept?.toLocaleString('en-US') || 0} HI) · 0 verified · separate <code>bb::</code> FSRS-6 progress.
        </p>
        <div style="display:grid;gap:0.5rem;">
          <div class="row bb-filter-row" style="gap:0.35rem;flex-wrap:wrap;align-items:center;" role="group" aria-label="Language">
            <span class="mono-code" style="min-width:64px;">Language</span>
            ${BHASHABENCH_LANGS.map(([code, label]) => `<button type="button" class="btn sm ${uiState.lang === code ? 'primary' : ''}" data-bb-lang="${code}" aria-pressed="${uiState.lang === code}">${label}</button>`).join('')}
          </div>
          <div class="row" style="gap:0.35rem;flex-wrap:wrap;align-items:center;">
            <label for="bb-domain" class="mono-code" style="min-width:64px;">Subject</label>
            <select id="bb-domain" class="filter-select" style="flex:1;min-width:200px;">
              ${domains.map((d) => `<option value="${escapeHtml(d.slug)}" ${d.slug === uiState.domain ? 'selected' : ''}>${escapeHtml(d.label)}</option>`).join('')}
            </select>
          </div>
          <div class="row bb-filter-row" style="gap:0.35rem;flex-wrap:wrap;align-items:center;" role="group" aria-label="Difficulty">
            <span class="mono-code" style="min-width:64px;">Level</span>
            ${BHASHABENCH_LEVELS.map((lv) => `<button type="button" class="btn sm ${uiState.level === lv ? 'primary' : ''}" data-bb-level="${lv}" aria-pressed="${uiState.level === lv}">${lv}</button>`).join('')}
          </div>
        </div>
      </section>

      ${loadErr
        ? `<div class="empty-state bb-offline-state" role="status"><h3>Subject shard unavailable</h3><p>Connect once to cache this shard for offline study</p><button type="button" class="btn" data-bb-retry>Retry</button></div>`
        : !item
          ? `<div class="empty-state"><p>No questions match this filter combination.</p></div>`
          : `<article class="shloka-card" style="margin-top:0.5rem;">
               <div class="row-between" style="flex-wrap:wrap;gap:0.4rem;margin-bottom:0.65rem;">
                 <span class="mono-code">${uiState.index + 1} / ${pool.length} · ${escapeHtml(item.t)}</span>
                 <div class="row" style="gap:0.35rem;">
                   <span class="badge">${escapeHtml(item.l)}</span>
                   ${item.p ? `<span class="badge">${escapeHtml(item.p)}</span>` : ''}
                 </div>
               </div>
               <p${langAttr} style="font-size:1.02rem;line-height:1.6;margin:0 0 0.85rem;">${escapeHtml(item.q)}</p>
               <div style="display:grid;gap:0.45rem;" role="group" aria-label="Answer options">
                 ${item.o.map((opt, idx) => {
                   const isSel = uiState.selected === idx;
                   const isRight = uiState.revealed && idx === item.a;
                   const isWrong = uiState.revealed && isSel && idx !== item.a;
                   const cls = isRight ? 'primary' : isWrong ? 'ghost' : isSel ? 'primary' : '';
                   const border = isRight ? 'border-color:#2E7D32;' : isWrong ? 'border-color:#C62828;' : '';
                   return `<button type="button" class="btn bb-answer-option ${cls}" style="justify-content:flex-start;text-align:left;white-space:normal;padding:0.6rem 0.8rem;${border}" data-bb-opt="${idx}" aria-pressed="${isSel}">
                     <span class="mono-code" style="margin-right:0.55rem;">${OPT_LETTERS[idx]}</span>
                     <span${langAttr}>${escapeHtml(opt)}</span>
                   </button>`;
                 }).join('')}
               </div>
               <div class="row-between" style="margin-top:0.9rem;flex-wrap:wrap;gap:0.5rem;">
                 <div class="row" style="gap:0.35rem;">
                   <button type="button" class="btn sm" id="bb-prev" ${uiState.index <= 0 ? 'disabled' : ''}>Prev</button>
                   <button type="button" class="btn sm" id="bb-next" ${uiState.index >= pool.length - 1 ? 'disabled' : ''}>Next</button>
                 </div>
                 ${uiState.revealed
                   ? `<div class="row" style="gap:0.35rem;flex-wrap:wrap;">
                        <span class="badge accent">Key: ${OPT_LETTERS[item.a]}</span>
                        <button type="button" class="btn sm" data-bb-rate="2">Again</button>
                        <button type="button" class="btn sm" data-bb-rate="3">Hard</button>
                        <button type="button" class="btn sm primary" data-bb-rate="4">Good</button>
                        <button type="button" class="btn sm" data-bb-rate="5">Easy</button>
                      </div>`
                   : `<button type="button" class="btn sm primary" id="bb-reveal">Check Answer</button>`}
               </div>
               ${uiState.ratedMsg ? `<p style="margin:0.55rem 0 0;font-size:0.78rem;color:var(--ink-muted);">${escapeHtml(uiState.ratedMsg)}</p>` : ''}
             </article>`}
      </div>
    `;

    wireStatusStrip();
    appEl.querySelectorAll('[data-bb-nav]').forEach((b) => b.addEventListener('click', () => navigate(b.dataset.bbNav)));
    appEl.querySelector('[data-bb-retry]')?.addEventListener('click', () => { void renderScreen(); });
    appEl.querySelectorAll('[data-bb-lang]').forEach((b) => b.addEventListener('click', () => {
      uiState.lang = b.dataset.bbLang;
      uiState.index = 0; uiState.selected = null; uiState.revealed = false; uiState.ratedMsg = '';
      void renderScreen();
    }));
    appEl.querySelector('#bb-domain')?.addEventListener('change', (e) => {
      uiState.domain = e.target.value;
      uiState.index = 0; uiState.selected = null; uiState.revealed = false; uiState.ratedMsg = '';
      void renderScreen();
    });
    appEl.querySelectorAll('[data-bb-level]').forEach((b) => b.addEventListener('click', () => {
      uiState.level = b.dataset.bbLevel;
      uiState.index = 0; uiState.selected = null; uiState.revealed = false; uiState.ratedMsg = '';
      void renderScreen();
    }));
    appEl.querySelectorAll('[data-bb-opt]').forEach((b) => b.addEventListener('click', () => {
      if (uiState.revealed) return;
      uiState.selected = Number(b.dataset.bbOpt);
      uiState.revealed = true;
      uiState.ratedMsg = '';
      void renderScreen();
    }));
    appEl.querySelector('#bb-reveal')?.addEventListener('click', () => {
      uiState.revealed = true;
      void renderScreen();
    });
    appEl.querySelector('#bb-prev')?.addEventListener('click', () => {
      if (uiState.index > 0) { uiState.index -= 1; uiState.selected = null; uiState.revealed = false; uiState.ratedMsg = ''; void renderScreen(); }
    });
    appEl.querySelector('#bb-next')?.addEventListener('click', () => {
      if (uiState.index < pool.length - 1) { uiState.index += 1; uiState.selected = null; uiState.revealed = false; uiState.ratedMsg = ''; void renderScreen(); }
    });
    appEl.querySelectorAll('[data-bb-rate]').forEach((b) => b.addEventListener('click', async () => {
      if (!item) return;
      const quality = Number(b.dataset.bbRate);
      const saved = await scheduleSrReview(makeBhashaBenchFsrsKey(item.id), quality, { examMode: 'bhashabench' });
      uiState.ratedMsg = `Saved to FSRS-6 (bb:: namespace) — next review in ${saved.interval_days} day(s).`;
      showToast?.(`FSRS-6 saved: next in ${saved.interval_days}d`);
      void renderScreen();
    }));
  };

  await renderScreen();
}
