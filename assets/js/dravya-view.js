/**
 * Dravya Foundation View (#dravya and #dravya/<slug>)
 *
 * Text-first, offline-safe view for pilot Dravya shards.
 * - Online thumbnail slot with explicit attribution/licence (never precached).
 * - Offline text-first fallback + optional media-pack hook (no external calls).
 * - Zero fabricated properties: empty arrays render honest pending states.
 * - Preserves browser history for back/forward navigation.
 */
import { escapeHtml } from './search.js';

const DRAVYA_GUNA_LABELS = Object.freeze([
  ['rasa', 'Rasa'],
  ['dominant_rasa', 'Dominant Rasa'],
  ['guna', 'Guṇa'],
  ['virya', 'Vīrya'],
  ['vipaka', 'Vipāka'],
  ['karma', 'Karma'],
  ['prayojya_anga', 'Prayojya Aṅga'],
]);

const NAME_GROUP_LABELS = Object.freeze([
  ['sanskrit_synonyms', 'Sanskrit Synonyms'],
  ['regional_names', 'Regional Names'],
  ['english_names', 'English Names'],
  ['pharmacological_synonyms', 'Pharmacological Synonyms'],
]);

const VALID_REVIEW_STATUSES = new Set(['draft', 'reviewed', 'disputed', 'verified']);

export function normalizeDravyaSlug(raw) {
  const s = String(raw || '')
    .trim()
    .toLowerCase();
  return /^[a-z0-9-]+$/.test(s) ? s : null;
}

export function parseDravyaHash(hash) {
  const raw = String(hash || '').replace(/^#\/?/, '');
  const parts = raw.split('/').filter(Boolean);
  if (parts[0] !== 'dravya') return null;
  if (!parts[1]) return { view: 'dravya', slug: null };
  return { view: 'dravya', slug: normalizeDravyaSlug(decodeURIComponent(parts[1])) };
}

export function versionedDravyaUrl(relPath, sha256) {
  const clean = String(relPath || '').replace(/^\/+/, '');
  return sha256 ? `./data/dravya/${clean}?sha=${encodeURIComponent(sha256)}` : `./data/dravya/${clean}`;
}

function reviewBadgeHtml(status) {
  const st = VALID_REVIEW_STATUSES.has(status) ? status : 'draft';
  return `<span class="badge ${st === 'verified' ? 'verified' : 'draft'}">${escapeHtml(st)}</span>`;
}

function renderSourcePills(sourceIds, sourcesById) {
  if (!Array.isArray(sourceIds) || sourceIds.length === 0) return '';
  return sourceIds
    .map((sid) => {
      const src = sourcesById?.get ? sourcesById.get(sid) : null;
      const title = src ? `${src.title_edition} (${src.licence_attribution})` : sid;
      return `<span class="mono-code dravya-source-pill" title="${escapeHtml(title)}">${escapeHtml(sid)}</span>`;
    })
    .join(' ');
}

export function renderDravyaMediaSlotHtml({ entity, mediaItem = null, isOffline = false } = {}) {
  const canShowOnlineImage = Boolean(!isOffline && mediaItem && mediaItem.url && mediaItem.attribution && mediaItem.licence);
  if (canShowOnlineImage) {
    return `<figure class="dravya-media-card">
      <img class="dravya-thumb" src="${escapeHtml(mediaItem.url)}" alt="${escapeHtml(mediaItem.alt || entity?.identity?.canonical_name_iast || 'Dravya illustration')}" loading="lazy" decoding="async" referrerpolicy="no-referrer" />
      <figcaption class="dravya-media-caption">
        <span>${escapeHtml(mediaItem.attribution)}</span> · <span class="mono-code">${escapeHtml(mediaItem.licence)}</span>
      </figcaption>
    </figure>`;
  }

  const label = isOffline
    ? 'Offline text-first view — images are excluded from default precache.'
    : 'No attributed thumbnail bundled yet (images stay out of default precache).';
  return `<div class="dravya-media-fallback" role="region" aria-label="Dravya media slot">
    <div class="dravya-media-fallback-copy">
      <strong>Text-first mode</strong>
      <span>${escapeHtml(label)}</span>
    </div>
    <button type="button" class="btn sm" data-dravya-media-pack="${escapeHtml(entity?.identity?.slug || '')}">Media pack (optional)</button>
  </div>`;
}

export function renderDravyaDirectoryHtml({ index = null, manifest = null, isOffline = false } = {}) {
  const entities = Array.isArray(index?.entities) ? index.entities : [];
  const totals = manifest?.totals || {};
  const cards =
    entities.length === 0
      ? `<p class="ctx-empty">No Dravya seed records found.</p>`
      : entities
          .map(
            (e) => `<a class="dravya-list-card" href="#dravya/${escapeHtml(e.slug)}">
              <div class="dravya-list-card-head">
                <div>
                  <div class="dravya-deva" lang="sa">${escapeHtml(e.canonical_name_sa_deva)}</div>
                  <div class="dravya-iast">${escapeHtml(e.canonical_name_iast)}</div>
                </div>
                ${reviewBadgeHtml(e.review_status)}
              </div>
              <div class="ctx-meta">
                <span class="mono-code">${escapeHtml(e.id)}</span> · ${escapeHtml(e.entity_type || 'plant')} · ${Number(e.reference_count || 0)} refs · ${Number(e.pyq_count || 0)} PYQs
              </div>
            </a>`
          )
          .join('');

  return `<section class="dravya-view" aria-label="Dravya index">
    <div class="dravya-topbar">
      <button type="button" class="btn sm" data-dravya-back="1">Back</button>
      <span class="badge draft">pilot · ${Number(totals.verified || 0)} verified</span>
    </div>
    <header class="dravya-header">
      <h1 class="dravya-title">Dravya Foundation</h1>
      <p class="dravya-subtitle">Triphala pilot entities (${Number(entities.length)} draft shards, ${Number(totals.sources || 0)} registered sources, ${Number(totals.media_items || 0)} media items). Text-first offline${isOffline ? ' (currently offline)' : ''}; zero fabricated properties.</p>
    </header>
    <div class="dravya-list">${cards}</div>
  </section>`;
}

export function renderDravyaDetailHtml({ entity, sourcesById = new Map(), mediaItem = null, isOffline = false } = {}) {
  if (!entity?.identity) {
    return `<section class="dravya-view">
      <div class="dravya-topbar"><button type="button" class="btn sm" data-dravya-back="1">Back</button></div>
      <p class="ctx-empty">Dravya record not found.</p>
    </section>`;
  }

  const idn = entity.identity;
  const mediaHtml = renderDravyaMediaSlotHtml({ entity, mediaItem, isOffline });

  const nameBlocks = NAME_GROUP_LABELS.map(([key, label]) => {
    const items = Array.isArray(entity.names?.[key]) ? entity.names[key] : [];
    const body =
      items.length === 0
        ? `<p class="ctx-empty">No sourced entries yet.</p>`
        : `<ul class="dravya-kv-list">${items
            .map(
              (item) => `<li><strong>${escapeHtml(item.value)}</strong> ${renderSourcePills(item.source_ids, sourcesById)}</li>`
            )
            .join('')}</ul>`;
    return `<div class="dravya-subblock"><div class="ctx-section-head"><span>${escapeHtml(label)}</span><span>${items.length}</span></div>${body}</div>`;
  }).join('');

  const botanicalItems = Array.isArray(entity.botanical_identifications) ? entity.botanical_identifications : [];
  const botanicalHtml =
    botanicalItems.length === 0
      ? `<p class="ctx-empty">No sourced botanical assertions yet (no hardcoded equivalence).</p>`
      : `<ul class="dravya-kv-list">${botanicalItems
          .map(
            (b) => `<li>
              <div class="row" style="gap:0.35rem;flex-wrap:wrap;">
                <em>${escapeHtml(b.latin_name)}</em>
                ${b.family ? `<span class="ctx-meta">${escapeHtml(b.family)}</span>` : ''}
                ${b.rank ? `<span class="mono-code">${escapeHtml(b.rank)}</span>` : ''}
                ${reviewBadgeHtml(b.review?.status)}
              </div>
              <div>${renderSourcePills(b.source_ids, sourcesById)}</div>
            </li>`
          )
          .join('')}</ul>`;

  const gunaRows = DRAVYA_GUNA_LABELS.map(([key, label]) => {
    const items = Array.isArray(entity.dravya_guna?.[key]) ? entity.dravya_guna[key] : [];
    const valHtml =
      items.length === 0
        ? `<span class="ctx-empty">Pending sourced entry</span>`
        : `<ul class="dravya-kv-list">${items
            .map(
              (it) => `<li>
                <div class="row" style="gap:0.35rem;flex-wrap:wrap;">
                  <strong>${escapeHtml(it.value)}</strong>
                  ${it.qualifier ? `<span class="ctx-meta">(${escapeHtml(it.qualifier)})</span>` : ''}
                  ${reviewBadgeHtml(it.review?.status)}
                </div>
                <div>${renderSourcePills(it.source_ids, sourcesById)}</div>
              </li>`
            )
            .join('')}</ul>`;
    return `<div class="dravya-prop-row"><dt>${escapeHtml(label)}</dt><dd>${valHtml}</dd></div>`;
  }).join('');

  const refs = Array.isArray(entity.references) ? entity.references : [];
  const refsHtml =
    refs.length === 0
      ? `<p class="ctx-empty">No verse pointers linked yet (mentions remain unlinked placeholders).</p>`
      : `<ul class="dravya-kv-list">${refs
          .map(
            (r) => `<li>
              <span class="mono-code">${escapeHtml(r.ref)}</span>
              ${r.role ? `<span class="ctx-meta">${escapeHtml(r.role)}</span>` : ''}
              ${renderSourcePills(r.source_ids, sourcesById)}
            </li>`
          )
          .join('')}</ul>`;

  const pyqs = Array.isArray(entity.pyq_ids) ? entity.pyq_ids : [];
  const pyqsHtml =
    pyqs.length === 0
      ? `<p class="ctx-empty">No PYQ ID pointers linked yet.</p>`
      : `<ul class="dravya-kv-list">${pyqs.map((id) => `<li><span class="mono-code">${escapeHtml(id)}</span></li>`).join('')}</ul>`;

  return `<article class="dravya-view" aria-label="${escapeHtml(idn.canonical_name_iast)} Dravya record">
    <div class="dravya-topbar">
      <button type="button" class="btn sm" data-dravya-back="1">Back</button>
      <a class="btn sm" href="#dravya">All Dravyas</a>
    </div>
    <header class="dravya-header">
      <div class="dravya-list-card-head">
        <div>
          <h1 class="dravya-title" lang="sa">${escapeHtml(idn.canonical_name_sa_deva)}</h1>
          <p class="dravya-iast">${escapeHtml(idn.canonical_name_iast)}${idn.common_name_en ? ` · ${escapeHtml(idn.common_name_en)}` : ''}</p>
        </div>
        ${reviewBadgeHtml(entity.review?.status)}
      </div>
      <div class="ctx-meta">
        <span class="mono-code">${escapeHtml(idn.id)}</span> · ${escapeHtml(idn.entity_type)} · ${escapeHtml(idn.record_kind)}
      </div>
      ${entity.review?.notes ? `<p class="ctx-meta" style="margin-top:0.4rem;">${escapeHtml(entity.review.notes)}</p>` : ''}
    </header>

    ${mediaHtml}

    <section class="dravya-section">
      <h2 class="dravya-section-title">Names &amp; Synonyms</h2>
      ${nameBlocks}
    </section>

    <section class="dravya-section">
      <h2 class="dravya-section-title">Botanical Identifications (Sourced Assertions)</h2>
      ${botanicalHtml}
    </section>

    <section class="dravya-section">
      <h2 class="dravya-section-title">Dravya-Guṇa Properties</h2>
      <dl class="dravya-prop-grid">${gunaRows}</dl>
    </section>

    <section class="dravya-section">
      <h2 class="dravya-section-title">Canonical Verse References (${refs.length})</h2>
      ${refsHtml}
    </section>

    <section class="dravya-section">
      <h2 class="dravya-section-title">Linked PYQ IDs (${pyqs.length})</h2>
      ${pyqsHtml}
    </section>
  </article>`;
}

let dravyaRouteSeq = 0;

async function fetchJsonSafe(url) {
  const res = await fetch(url, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

export async function renderDravyaRoute({
  appEl,
  slug = null,
  navigate,
  showToast,
  renderStatusStrip,
  wireStatusStrip,
  isOffline = false,
  isActive = () => true,
} = {}) {
  const seq = ++dravyaRouteSeq;
  if (!appEl) return;

  appEl.innerHTML = `${renderStatusStrip ? renderStatusStrip() : ''}<div class="dravya-view"><p class="ctx-empty">Loading Dravya foundation…</p></div>`;
  wireStatusStrip?.();

  try {
    const manifest = await fetchJsonSafe('./data/dravya/manifest.json');
    const index = await fetchJsonSafe('./data/dravya/index.json');
    if (seq !== dravyaRouteSeq || !isActive()) return;

    let bodyHtml = '';
    if (!slug) {
      bodyHtml = renderDravyaDirectoryHtml({ index, manifest, isOffline });
    } else {
      const entry = (index.entities || []).find((e) => e.slug === slug);
      if (!entry) {
        bodyHtml = `<section class="dravya-view">
          <div class="dravya-topbar"><button type="button" class="btn sm" data-dravya-back="1">Back</button><a class="btn sm" href="#dravya">All Dravyas</a></div>
          <p class="ctx-empty">Dravya slug <code>${escapeHtml(slug)}</code> is not in the pilot index.</p>
        </section>`;
      } else {
        const [entity, sourcesDoc, mediaDoc] = await Promise.all([
          fetchJsonSafe(versionedDravyaUrl(entry.shard, entry.sha256)),
          fetchJsonSafe('./data/dravya/sources.json'),
          fetchJsonSafe('./data/dravya/media/manifest.json'),
        ]);
        if (seq !== dravyaRouteSeq || !isActive()) return;
        const sourcesById = new Map((sourcesDoc.sources || []).map((s) => [s.id, s]));
        const mediaItem = entity.media_ref
          ? (mediaDoc.items || []).find((item) => item.id === entity.media_ref) || null
          : null;
        bodyHtml = renderDravyaDetailHtml({ entity, sourcesById, mediaItem, isOffline });
      }
    }

    appEl.innerHTML = `${renderStatusStrip ? renderStatusStrip() : ''}${bodyHtml}`;
    wireStatusStrip?.();

    appEl.querySelectorAll('[data-dravya-back]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (window.history.length > 1) window.history.back();
        else navigate?.('#/library');
      });
    });

    appEl.querySelectorAll('[data-dravya-media-pack]').forEach((btn) => {
      btn.addEventListener('click', () => {
        showToast?.('Optional Dravya media pack is not installed (offline text-first mode).');
      });
    });
  } catch (err) {
    if (seq !== dravyaRouteSeq || !isActive()) return;
    appEl.innerHTML = `${renderStatusStrip ? renderStatusStrip() : ''}<section class="dravya-view">
      <div class="dravya-topbar"><button type="button" class="btn sm" data-dravya-back="1">Back</button></div>
      <p class="ctx-empty">Unable to load Dravya data offline (${escapeHtml(err?.message || 'offline')}).</p>
    </section>`;
    wireStatusStrip?.();
    appEl.querySelector('[data-dravya-back]')?.addEventListener('click', () => {
      if (window.history.length > 1) window.history.back();
      else navigate?.('#/library');
    });
  }
}
