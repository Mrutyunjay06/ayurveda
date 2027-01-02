/**
 * Offline 360-Herb Dravya Catalog Explorer & Compare 2 Dravyas (#/dravya-catalog)
 * Additive CC BY 4.0 draft catalog (sciencewithsaucee-sudo/herb-database v2.0).
 * Zero external fetches at runtime; zero edits to data/dravya/ pilot shards.
 * Raw source `prabhav` is normalized to `karma_actions` and labeled "Actions / Karma (draft)".
 */
import { escapeHtml } from './search.js';

export const RASA_FILTERS = Object.freeze(['Madhura', 'Amla', 'Lavana', 'Katu', 'Tikta', 'Kashaya']);
export const VIRYA_FILTERS = Object.freeze(['Ushna', 'Sheeta']);
export const DOSHA_FILTERS = Object.freeze(['Vata', 'Pitta', 'Kapha', 'Tridosha']);

export function parseDravyaCatalogHash(hash) {
  const raw = String(hash || '').replace(/^#\/?/, '');
  const parts = raw.split('/').filter(Boolean);
  if (parts[0] === 'dravya-catalog') return { view: 'dravya-catalog' };
  return null;
}

function norm(s) {
  return String(s || '').trim().toLowerCase();
}

/**
 * Pure offline filter for the 360-herb Dravya catalog (Node-testable).
 * Supports text query (name/botanical/english/synonyms) plus Rasa, Virya, and Dosha (pacifies).
 */
export function filterDravyaCatalog(entries, { query = '', rasa = '', virya = '', dosha = '' } = {}) {
  const list = Array.isArray(entries) ? entries : [];
  const q = norm(query);
  const r = norm(rasa);
  const v = norm(virya);
  const d = norm(dosha);

  return list.filter((e) => {
    if (!e) return false;
    if (q) {
      const hay = [
        e.name,
        e.botanical_name,
        e.english_name,
        e.family,
        ...(Array.isArray(e.sanskrit_synonyms) ? e.sanskrit_synonyms : []),
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (r) {
      const rasas = (Array.isArray(e.rasa) ? e.rasa : []).map(norm);
      if (!rasas.some((x) => x.includes(r))) return false;
    }
    if (v) {
      if (!norm(e.virya).includes(v)) return false;
    }
    if (d) {
      const pac = (Array.isArray(e.pacify) ? e.pacify : []).map(norm);
      if (d === 'tridosha') {
        if (!e.tridosha && !pac.some((x) => x.includes('tridosha'))) return false;
      } else {
        const matchesDirect = pac.some((x) => x.includes(d));
        const matchesTri = e.tridosha || pac.some((x) => x.includes('tridosha'));
        if (!matchesDirect && !matchesTri) return false;
      }
    }
    return true;
  });
}

function fmtList(val) {
  if (Array.isArray(val) && val.length > 0) return val.join(', ');
  if (typeof val === 'string' && val.trim()) return val.trim();
  return '—';
}

export function renderDravyaCompareHtml(herbA, herbB) {
  if (!herbA || !herbB) {
    return `<p style="margin:0;color:var(--ink-muted);font-size:0.86rem;">Select any 2 herbs to compare side by side.</p>`;
  }
  const rows = [
    ['Botanical Name', herbA.botanical_name || '—', herbB.botanical_name || '—'],
    ['Family', herbA.family || '—', herbB.family || '—'],
    ['Rasa', fmtList(herbA.rasa), fmtList(herbB.rasa)],
    ['Guṇa', fmtList(herbA.guna), fmtList(herbB.guna)],
    ['Vīrya', herbA.virya || '—', herbB.virya || '—'],
    ['Vipāka', herbA.vipaka || '—', herbB.vipaka || '—'],
    [
      'Doṣa (Pacifies)',
      herbA.tridosha ? 'Tridoṣa (V/P/K)' : fmtList(herbA.pacify),
      herbB.tridosha ? 'Tridoṣa (V/P/K)' : fmtList(herbB.pacify),
    ],
    ['Doṣa (Aggravates)', fmtList(herbA.aggravate), fmtList(herbB.aggravate)],
    ['Part Used', fmtList(herbA.part_used), fmtList(herbB.part_used)],
    ['Actions / Karma (draft)', fmtList(herbA.karma_actions), fmtList(herbB.karma_actions)],
  ];
  return `
    <div style="display:flex;gap:0.4rem;flex-wrap:wrap;margin-bottom:0.65rem;">
      <span class="badge draft">draft · unverified</span>
      <span class="badge">CC BY 4.0 · herb-database v2.0</span>
    </div>
    <div style="overflow-x:auto;">
      <table style="width:100%;border-collapse:collapse;font-size:0.84rem;">
        <thead>
          <tr style="border-bottom:1px solid var(--hairline-strong);text-align:left;">
            <th style="padding:0.45rem 0.5rem;color:var(--ink-muted);font-family:var(--font-mono);font-size:0.7rem;text-transform:uppercase;">Property</th>
            <th style="padding:0.45rem 0.5rem;">${escapeHtml(herbA.name)}</th>
            <th style="padding:0.45rem 0.5rem;">${escapeHtml(herbB.name)}</th>
          </tr>
        </thead>
        <tbody>
          ${rows
            .map(
              ([label, a, b]) => `<tr style="border-bottom:1px solid var(--hairline);">
                <th style="padding:0.45rem 0.5rem;text-align:left;color:var(--ink-secondary);font-weight:600;vertical-align:top;">${escapeHtml(label)}</th>
                <td style="padding:0.45rem 0.5rem;vertical-align:top;">${escapeHtml(a)}</td>
                <td style="padding:0.45rem 0.5rem;vertical-align:top;">${escapeHtml(b)}</td>
              </tr>`
            )
            .join('')}
        </tbody>
      </table>
    </div>
    <p style="margin:0.65rem 0 0;font-size:0.74rem;color:var(--ink-muted);">Note: "Actions / Karma (draft)" maps raw source <code>prabhav</code> values; classical Prabhāva is not claimed without print-edition citation.</p>
  `;
}

let catalogCache = null;
const viewState = {
  query: '',
  rasa: '',
  virya: '',
  dosha: '',
  compare: [], // array of up to 2 slugs
};

async function loadCatalog() {
  if (catalogCache) return catalogCache;
  const res = await fetch('./assets/data/dravya-catalog.json');
  if (!res.ok) throw new Error(`Failed to load Dravya catalog (HTTP ${res.status})`);
  catalogCache = await res.json();
  return catalogCache;
}

export async function renderDravyaCatalogRoute({
  appEl,
  navigate,
  openSheet,
  renderStatusStrip,
  wireStatusStrip,
  isActive = () => true,
}) {
  appEl.innerHTML = `${renderStatusStrip()}<div class="empty-state" aria-busy="true"><h3>Loading Dravya Catalog…</h3></div>`;
  let doc;
  try {
    doc = await loadCatalog();
  } catch (err) {
    if (!isActive()) return;
    appEl.innerHTML = `${renderStatusStrip()}<div class="empty-state"><h3>Catalog unavailable</h3><p>${escapeHtml(err.message)}</p></div>`;
    wireStatusStrip();
    return;
  }
  if (!isActive()) return;

  const entries = Array.isArray(doc?.entries) ? doc.entries : [];
  const bySlug = new Map(entries.map((e) => [e.slug, e]));

  const renderView = () => {
    const filtered = filterDravyaCatalog(entries, viewState);
    const chip = (kind, val, activeVal) =>
      `<button type="button" class="btn sm ${activeVal === val ? 'primary' : ''}" data-dc-${kind}="${escapeHtml(val)}" aria-pressed="${activeVal === val}">${escapeHtml(val)}</button>`;
    const cA = viewState.compare[0] ? bySlug.get(viewState.compare[0]) : null;
    const cB = viewState.compare[1] ? bySlug.get(viewState.compare[1]) : null;

    appEl.innerHTML = `
      ${renderStatusStrip()}
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <button type="button" data-dc-nav="#/library">Read</button>
        <span>/</span>
        <span>Dravya Explorer</span>
      </nav>
      <section class="library-hero" style="padding-bottom:0.9rem;">
        <p class="eyebrow">DRAVYA CATALOG · DRAFT · CC BY 4.0</p>
        <h1 class="page-title">Dravya Explorer</h1>
        <p style="margin:0 0 0.75rem;font-size:0.84rem;color:var(--ink-muted);">${entries.length} herbs offline (0 verified) · <a href="#dravya" style="text-decoration:underline;">3 pilot shards with mentions</a></p>
        <div class="search-bar" style="margin:0 0 0.65rem;">
          <input type="search" id="dc-search" class="search-input" style="padding-left:0.9rem;" value="${escapeHtml(viewState.query)}" placeholder="Search herb, botanical name, or synonym…" autocomplete="off" spellcheck="false" aria-label="Search Dravya catalog" />
        </div>
        <div style="display:grid;gap:0.45rem;">
          <div class="row" style="gap:0.35rem;flex-wrap:wrap;align-items:center;" role="group" aria-label="Filter by Rasa">
            <span class="mono-code" style="min-width:46px;">Rasa</span>
            ${RASA_FILTERS.map((r) => chip('rasa', r, viewState.rasa)).join('')}
          </div>
          <div class="row" style="gap:0.35rem;flex-wrap:wrap;align-items:center;" role="group" aria-label="Filter by Virya">
            <span class="mono-code" style="min-width:46px;">Vīrya</span>
            ${VIRYA_FILTERS.map((v) => chip('virya', v, viewState.virya)).join('')}
          </div>
          <div class="row" style="gap:0.35rem;flex-wrap:wrap;align-items:center;" role="group" aria-label="Filter by Dosha pacified">
            <span class="mono-code" style="min-width:46px;">Doṣa</span>
            ${DOSHA_FILTERS.map((d) => chip('dosha', d, viewState.dosha)).join('')}
          </div>
        </div>
      </section>

      <div class="status-strip" style="flex-wrap:wrap;gap:0.5rem;">
        <span><strong>${filtered.length}</strong> / ${entries.length} shown${cA ? ` · Comparing: <strong>${escapeHtml(cA.name)}</strong>${cB ? ` vs <strong>${escapeHtml(cB.name)}</strong>` : ' + pick 1 more'}` : ''}</span>
        <div class="row" style="gap:0.35rem;">
          ${viewState.query || viewState.rasa || viewState.virya || viewState.dosha ? `<button type="button" class="btn sm ghost" id="dc-clear">Clear filters</button>` : ''}
          ${cA && cB ? `<button type="button" class="btn sm primary" id="dc-open-compare">Compare 2 Dravyas</button>` : ''}
          ${viewState.compare.length ? `<button type="button" class="btn sm ghost" id="dc-clear-compare">Reset</button>` : ''}
        </div>
      </div>

      <section style="display:grid;gap:0.65rem;" aria-label="Dravya catalog results">
        ${filtered.length === 0
          ? `<div class="empty-state"><p>No herbs match your current filters.</p></div>`
          : filtered
              .slice(0, 120)
              .map((h) => {
                const picked = viewState.compare.includes(h.slug);
                return `<article class="shloka-card" style="padding:0.95rem 1.05rem;">
                  <div class="row-between" style="gap:0.5rem;flex-wrap:wrap;">
                    <div>
                      <strong style="font-family:var(--font-serif);font-size:1.02rem;">${escapeHtml(h.name)}</strong>
                      <span style="display:block;font-style:italic;font-size:0.82rem;color:var(--ink-secondary);">${escapeHtml(h.botanical_name)}${h.family ? ` · ${escapeHtml(h.family)}` : ''}</span>
                    </div>
                    <div class="row" style="gap:0.35rem;">
                      ${h.linked_dravya_slug ? `<a class="btn sm" href="#dravya/${encodeURIComponent(h.linked_dravya_slug)}">Pilot Mentions</a>` : ''}
                      <button type="button" class="btn sm ${picked ? 'primary' : ''}" data-dc-compare="${escapeHtml(h.slug)}" aria-pressed="${picked}">${picked ? 'Selected' : 'Compare'}</button>
                    </div>
                  </div>
                  <div class="row" style="gap:0.35rem;flex-wrap:wrap;margin-top:0.5rem;">
                    ${h.rasa.length ? `<span class="badge">Rasa: ${escapeHtml(h.rasa.join(', '))}</span>` : ''}
                    ${h.virya ? `<span class="badge accent">${escapeHtml(h.virya)}</span>` : ''}
                    ${h.vipaka ? `<span class="badge">Vipāka: ${escapeHtml(h.vipaka)}</span>` : ''}
                    <span class="badge draft">draft</span>
                  </div>
                  ${h.karma_actions.length ? `<p style="margin:0.45rem 0 0;font-size:0.8rem;color:var(--ink-secondary);"><strong>Actions / Karma (draft):</strong> ${escapeHtml(h.karma_actions.join(', '))}</p>` : ''}
                </article>`;
              })
              .join('')}
        ${filtered.length > 120 ? `<p style="text-align:center;color:var(--ink-muted);font-size:0.8rem;">Showing first 120 of ${filtered.length} matches. Narrow with search or filters.</p>` : ''}
      </section>
    `;

    wireStatusStrip();
    appEl.querySelectorAll('[data-dc-nav]').forEach((b) => b.addEventListener('click', () => navigate(b.dataset.dcNav)));
    appEl.querySelector('#dc-search')?.addEventListener('input', (e) => {
      viewState.query = e.target.value;
      renderView();
      const el = document.getElementById('dc-search');
      if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
    });
    const toggleChip = (kind, val) => {
      viewState[kind] = viewState[kind] === val ? '' : val;
      renderView();
    };
    appEl.querySelectorAll('[data-dc-rasa]').forEach((b) => b.addEventListener('click', () => toggleChip('rasa', b.dataset.dcRasa)));
    appEl.querySelectorAll('[data-dc-virya]').forEach((b) => b.addEventListener('click', () => toggleChip('virya', b.dataset.dcVirya)));
    appEl.querySelectorAll('[data-dc-dosha]').forEach((b) => b.addEventListener('click', () => toggleChip('dosha', b.dataset.dcDosha)));
    appEl.querySelector('#dc-clear')?.addEventListener('click', () => {
      viewState.query = ''; viewState.rasa = ''; viewState.virya = ''; viewState.dosha = '';
      renderView();
    });
    appEl.querySelector('#dc-clear-compare')?.addEventListener('click', () => {
      viewState.compare = [];
      renderView();
    });
    appEl.querySelectorAll('[data-dc-compare]').forEach((b) => {
      b.addEventListener('click', () => {
        const slug = b.dataset.dcCompare;
        if (viewState.compare.includes(slug)) {
          viewState.compare = viewState.compare.filter((x) => x !== slug);
        } else {
          viewState.compare = [...viewState.compare.slice(-1), slug];
        }
        renderView();
      });
    });
    appEl.querySelector('#dc-open-compare')?.addEventListener('click', () => {
      const a = bySlug.get(viewState.compare[0]);
      const b = bySlug.get(viewState.compare[1]);
      openSheet(`Compare 2 Dravyas`, renderDravyaCompareHtml(a, b));
    });
  };

  renderView();
}
