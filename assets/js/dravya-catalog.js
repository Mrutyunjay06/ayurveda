/**
 * Offline Dravya Catalog Explorer & Compare 2 Dravyas (#/dravya-catalog)
 * Additive CC BY 4.0 draft catalog from the herb database and Age Ayurveda Nighantu.
 * Zero external fetches at runtime; zero edits to data/dravya/ pilot shards.
 * Raw source `prabhav` is normalized to `karma_actions` and shown as draft Prabhāva.
 */
import { escapeHtml } from './search.js';

export const RASA_FILTERS = Object.freeze(['Madhura', 'Amla', 'Lavana', 'Katu', 'Tikta', 'Kashaya']);
export const VIRYA_FILTERS = Object.freeze(['Ushna', 'Sheeta']);
export const DOSHA_FILTERS = Object.freeze(['Vata', 'Pitta', 'Kapha', 'Tridosha']);

export function parseDravyaCatalogHash(hash) {
  const raw = String(hash || '').replace(/^#\/?/, '');
  const parts = raw.split('/').filter(Boolean);
  if (parts[0] === 'dravya-catalog') {
    let slug = parts[1] || null;
    if (slug) {
      try { slug = decodeURIComponent(slug); } catch { /* retain invalid input for the not-found state */ }
    }
    return { view: 'dravya-catalog', slug };
  }
  return null;
}

function norm(s) {
  return String(s || '').trim().toLowerCase();
}

/**
 * Pure offline filter for the Dravya catalog (Node-testable).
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
        ...(Array.isArray(e.afi_crosswalk_synonyms) ? e.afi_crosswalk_synonyms : []),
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

function prabhavaValue(herb) {
  return fmtList(herb.prabhava?.length ? herb.prabhava : herb.karma_actions);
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
    ['Prabhāva (draft)', prabhavaValue(herbA), prabhavaValue(herbB)],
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
    <p style="margin:0.65rem 0 0;font-size:0.74rem;color:var(--ink-muted);">Prabhāva values are source-derived drafts and have not been independently verified against a print edition.</p>
  `;
}

export function renderDravyaDetailHtml(herb) {
  if (!herb) {
    return `<section class="dravya-detail"><p class="ctx-empty">This Dravya record is not in the offline catalog. <a href="#/dravya-catalog">Return to the Dravya Explorer</a></p></section>`;
  }
  const propertyRows = [
    ['Rasa', fmtList(herb.rasa)],
    ['Guṇa', fmtList(herb.guna)],
    ['Vīrya', fmtList(herb.virya)],
    ['Vipāka', fmtList(herb.vipaka)],
    ['Prabhāva', prabhavaValue(herb)],
    ['Doṣa (pacifies)', herb.tridosha ? 'Tridoṣa (Vāta · Pitta · Kapha)' : fmtList(herb.pacify)],
    ['Doṣa (aggravates)', fmtList(herb.aggravate)],
    ['Part used', fmtList(herb.part_used)],
  ];
  const doses = Array.isArray(herb.dose) ? herb.dose : [];
  if (doses.length) {
    propertyRows.push([
      'Dose',
      doses.map((dose) => {
        if (typeof dose === 'string') return dose;
        const part = dose.part ? `${dose.part}: ` : '';
        return `${part}${dose.text || ''}${dose.source ? ` (${dose.source})` : ''}`;
      }).join('; '),
    ]);
  }
  const afiIds = Array.isArray(herb.afi_formulations) ? herb.afi_formulations : [];
  const ambiguousNames = Array.isArray(herb.ambiguous_sanskrit_names) ? herb.ambiguous_sanskrit_names : [];
  return `<article class="dravya-detail" aria-label="${escapeHtml(herb.name)} Dravya details">
    <header class="dravya-detail-header">
      <div class="row-between" style="gap:0.65rem;flex-wrap:wrap;">
        <a class="btn sm" href="#/dravya-catalog">← Dravya Explorer</a>
        <span class="badge draft">draft · unverified</span>
      </div>
      <p class="eyebrow">SINGLE-DRAVYA RECORD</p>
      <h1 class="page-title">${escapeHtml(herb.name)}</h1>
      <p class="dravya-detail-botanical">${escapeHtml(herb.botanical_name || '—')}${herb.family ? ` · ${escapeHtml(herb.family)}` : ''}</p>
    </header>
    <section class="dravya-detail-section" aria-label="Names and identification">
      <h2>Names &amp; identification</h2>
      <dl class="dravya-detail-grid">
        <div><dt>Common name</dt><dd>${escapeHtml(herb.english_name || herb.name || '—')}</dd></div>
        <div><dt>Sanskrit names / synonyms</dt><dd lang="sa" class="dravya-sanskrit-synonyms">${escapeHtml(fmtList(herb.sanskrit_synonyms))}</dd></div>
        <div><dt>Botanical name</dt><dd>${escapeHtml(herb.botanical_name || '—')}</dd></div>
        <div><dt>Family</dt><dd>${escapeHtml(herb.family || '—')}</dd></div>
      </dl>
      ${ambiguousNames.length ? `<p class="dravya-detail-note">Ambiguous AFI name(s), not used for automatic matching: ${ambiguousNames.map((item) => escapeHtml(item.name)).join(', ')}.</p>` : ''}
    </section>
    <section class="dravya-detail-section" aria-label="Dravya properties">
      <h2>Dravya-guṇa profile</h2>
      <dl class="dravya-detail-grid">
        ${propertyRows.map(([label, value]) => `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`).join('')}
      </dl>
      <p class="dravya-detail-note">Prabhāva values are source-derived drafts and remain unverified.</p>
      ${doses.length ? '<p class="dravya-detail-note">Dose is reproduced from the cited source and is not prescribing advice.</p>' : ''}
    </section>
    <details class="dravya-afi-formulations" data-afi-formulations data-herb-slug="${escapeHtml(herb.slug)}">
      <summary>Used in ${afiIds.length} AFI Formulations</summary>
      <div class="dravya-afi-formulations-content" data-afi-formulations-content aria-live="polite"><p>Open to load formulation details.</p></div>
    </details>
  </article>`;
}

let catalogCache = null;
let afiFormulationsPromise = null;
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

async function loadAfiFormulations() {
  if (!afiFormulationsPromise) {
    afiFormulationsPromise = fetch('./assets/data/afi-formulations.json')
      .then((response) => {
        if (!response.ok) throw new Error(`Failed to load AFI formulations (HTTP ${response.status})`);
        return response.json();
      })
      .catch((error) => {
        afiFormulationsPromise = null;
        throw error;
      });
  }
  return afiFormulationsPromise;
}

function renderAfiFormulationsHtml(formulations) {
  if (!formulations.length) return '<p>No matching AFI formulations.</p>';
  return `<ul class="dravya-afi-formulations-list">${formulations.map((formulation) => `
    <li>
      <strong>${escapeHtml(formulation.name)}</strong>
      <span class="dravya-afi-citation">AFI Part ${escapeHtml(formulation.afi_part)} · ${escapeHtml(formulation.entry_number)}</span>
      <p class="dravya-afi-classical">Classical source: ${escapeHtml(formulation.classical_citation)}</p>
      <ul>${formulation.ingredients.map((ingredient) => {
        const label = `${ingredient.name}${ingredient.part ? ` (${ingredient.part})` : ''}${ingredient.quantity ? ` · ${ingredient.quantity}` : ''}`;
        const text = escapeHtml(label);
        const linkedName = ingredient.herb_slug
          ? `<a href="#/dravya-catalog/${encodeURIComponent(ingredient.herb_slug)}">${text}</a>`
          : text;
        return `<li>${linkedName}${ingredient.illegible ? ' <span class="badge draft">illegible in source</span>' : ''}${ingredient.source_note ? `<span class="dravya-afi-citation">${escapeHtml(ingredient.source_note)}</span>` : ''}</li>`;
      }).join('')}</ul>
    </li>`).join('')}</ul>`;
}

export async function renderDravyaCatalogRoute({
  appEl,
  slug = null,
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

  if (slug) {
    const herb = bySlug.get(slug) || entries.find((entry) => entry.linked_dravya_slug === slug);
    appEl.innerHTML = `${renderStatusStrip()}<nav class="breadcrumb" aria-label="Breadcrumb"><a href="#/library">Read</a><span>/</span><a href="#/dravya-catalog">Dravya Explorer</a><span>/</span><span>${escapeHtml(herb?.name || 'Record not found')}</span></nav>${renderDravyaDetailHtml(herb)}`;
    wireStatusStrip();
    const afiDetails = appEl.querySelector('[data-afi-formulations]');
    const loadRelatedFormulations = async () => {
      const content = afiDetails.querySelector('[data-afi-formulations-content]');
      if (!content || content.dataset.loaded) return;
      const ids = new Set(herb?.afi_formulations || []);
      if (!ids.size) {
        content.innerHTML = renderAfiFormulationsHtml([]);
        content.dataset.loaded = 'true';
        return;
      }
      content.innerHTML = '<p>Loading AFI formulations…</p>';
      try {
        const doc = await loadAfiFormulations();
        if (!appEl.contains(afiDetails)) return;
        const related = (doc.formulations || []).filter((item) => ids.has(item.id));
        content.innerHTML = renderAfiFormulationsHtml(related);
        content.dataset.loaded = 'true';
      } catch {
        if (!appEl.contains(afiDetails)) return;
        content.innerHTML = `<div class="dravya-afi-error" role="status"><p>Connect once to cache this shard for offline study</p><button type="button" class="btn sm" data-afi-retry>Retry</button></div>`;
        content.querySelector('[data-afi-retry]')?.addEventListener('click', () => { void loadRelatedFormulations(); });
      }
    };
    afiDetails?.addEventListener('toggle', () => {
      if (afiDetails.open) void loadRelatedFormulations();
    });
    return;
  }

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
        <p style="margin:0 0 0.75rem;font-size:0.84rem;color:var(--ink-muted);"><span data-dravya-count="${entries.length}">${entries.length}</span> herbs offline · all records draft and unverified.</p>
        ${(doc.ambiguous_sanskrit_names || []).length ? `<details class="dravya-afi-ambiguities"><summary>${doc.ambiguous_sanskrit_names.length} ambiguous AFI names excluded from automatic matching</summary><ul>${doc.ambiguous_sanskrit_names.map((item) => `<li>${escapeHtml(item.name)}</li>`).join('')}</ul></details>` : ''}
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
                return `<article class="shloka-card dravya-catalog-card" style="padding:0.95rem 1.05rem;" data-dc-detail="${escapeHtml(h.slug)}" tabindex="0" role="link" aria-label="Open ${escapeHtml(h.name)} Dravya details">
                  <div class="row-between" style="gap:0.5rem;flex-wrap:wrap;">
                    <div>
                      <strong style="font-family:var(--font-serif);font-size:1.02rem;">${escapeHtml(h.name)}</strong>
                      <span style="display:block;font-style:italic;font-size:0.82rem;color:var(--ink-secondary);">${escapeHtml(h.botanical_name)}${h.family ? ` · ${escapeHtml(h.family)}` : ''}</span>
                    </div>
                    <div class="row" style="gap:0.35rem;">
                      <button type="button" class="btn sm ${picked ? 'primary' : ''}" data-dc-compare="${escapeHtml(h.slug)}" aria-pressed="${picked}">${picked ? 'Selected' : 'Compare'}</button>
                    </div>
                  </div>
                  <div class="row" style="gap:0.35rem;flex-wrap:wrap;margin-top:0.5rem;">
                    ${h.rasa.length ? `<span class="badge">Rasa: ${escapeHtml(h.rasa.join(', '))}</span>` : ''}
                    ${h.virya ? `<span class="badge accent">${escapeHtml(h.virya)}</span>` : ''}
                    ${h.vipaka ? `<span class="badge">Vipāka: ${escapeHtml(h.vipaka)}</span>` : ''}
                    <span class="badge draft">draft</span>
                  </div>
                  ${h.karma_actions.length ? `<p style="margin:0.45rem 0 0;font-size:0.8rem;color:var(--ink-secondary);"><strong>Prabhāva (draft):</strong> ${escapeHtml(h.karma_actions.join(', '))}</p>` : ''}
                  <span class="dravya-card-cue">View details →</span>
                </article>`;
              })
              .join('')}
        ${filtered.length > 120 ? `<p style="text-align:center;color:var(--ink-muted);font-size:0.8rem;">Showing first 120 of ${filtered.length} matches. Narrow with search or filters.</p>` : ''}
      </section>
    `;

    wireStatusStrip();
    appEl.querySelectorAll('[data-dc-nav]').forEach((b) => b.addEventListener('click', () => navigate(b.dataset.dcNav)));
    appEl.querySelectorAll('[data-dc-detail]').forEach((card) => {
      const openDetails = () => navigate(`#/dravya-catalog/${encodeURIComponent(card.dataset.dcDetail)}`);
      card.addEventListener('click', (event) => {
        if (event.target.closest('a, button')) return;
        openDetails();
      });
      card.addEventListener('keydown', (event) => {
        if (event.target === card && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault();
          openDetails();
        }
      });
    });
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
