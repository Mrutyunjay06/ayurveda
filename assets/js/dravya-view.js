/**
 * Dravya Foundation View (#dravya and #dravya/<slug>)
 *
 * Legacy text-first, offline-safe view for Dravya shards and per-grantha
 * candidate mention shards referenced by data/dravya/mentions/manifest.json.
 * - Online thumbnail slot with explicit attribution/licence (never precached).
 * - Offline text-first fallback + optional media-pack hook (no external calls).
 * - Candidate mentions remain strictly badged "pending" / "not auto-linked"
 *   with visible ambiguity flags and zero duplicated shloka/question bodies.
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

export const KNOWN_AMBIGUITY_FLAGS = Object.freeze([
  'compound_substring',
  'gender_stem_variant',
  'orthographic_v_b_variant',
  'ascii_folded_variant',
  'inflection_only',
  'multi_entity_in_record',
]);

const GRANTHA_LABELS = Object.freeze({
  charaka: 'Charaka Saṁhitā',
  sushruta: 'Suśruta Saṁhitā',
  'ashtanga-hridaya': 'Aṣṭāṅga Hṛdaya',
  'ashtanga-sangraha': 'Aṣṭāṅga Saṅgraha',
  bhela: 'Bhela Saṁhitā',
  harita: 'Hārīta Saṁhitā',
  kashyapa: 'Kāśyapa Saṁhitā',
  'madhava-nidana': 'Mādhava Nidāna',
  bhavaprakasha: 'Bhāvaprakāśa',
  sharangadhara: 'Śārṅgadhara Saṁhitā',
  chakradatta: 'Cakradatta',
  siddhayoga: 'Siddhayoga',
  'rasa-ratna-samuccaya': 'Rasaratnasamuccaya',
  rasarnava: 'Rasārṇava',
  rasaratnakara: 'Rasaratnākara',
  'rasa-hridaya-tantra': 'Rasahṛdayatantra',
  kalyanakaraka: 'Kalyāṇakāraka',
  ayurvedasutram: 'Āyurvedasūtram',
  'raja-nighantu': 'Rāja Nighaṇṭu',
  'dhanvantari-nighantu': 'Dhanvantari Nighaṇṭu',
  'madanapala-nighantu': 'Madanapāla Nighaṇṭu',
  'ashtanga-nighantu': 'Aṣṭāṅga Nighaṇṭu',
});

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

export function formatGranthaLabel(granthaId) {
  const key = String(granthaId || '').trim().toLowerCase();
  if (GRANTHA_LABELS[key]) return GRANTHA_LABELS[key];
  return key
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function buildVerseReaderHref(mention) {
  if (!mention?.grantha || !mention?.sthana || !mention?.adhyaya || !mention?.ref) return null;
  return `#/read/${encodeURIComponent(String(mention.grantha))}/${encodeURIComponent(String(mention.sthana))}/${encodeURIComponent(String(mention.adhyaya))}/${encodeURIComponent(String(mention.ref))}`;
}

export function filterCandidateMentions(mentions, { filter = 'all', flag = 'all' } = {}) {
  const list = Array.isArray(mentions) ? mentions : [];
  return list.filter((m) => {
    if (!m) return false;
    const isAmbig = Boolean(m.ambiguous || (Array.isArray(m.ambiguity_flags) && m.ambiguity_flags.length > 0));
    if (filter === 'exact' && isAmbig) return false;
    if (filter === 'ambiguous' && !isAmbig) return false;
    if (flag && flag !== 'all') {
      const flags = Array.isArray(m.ambiguity_flags) ? m.ambiguity_flags : [];
      if (!flags.includes(flag)) return false;
    }
    return true;
  });
}

export function groupMentionsByGrantha(mentions, { filter = 'all', flag = 'all' } = {}) {
  const filtered = filterCandidateMentions(mentions, { filter, flag });
  const map = new Map();
  for (const m of filtered) {
    const g = String(m.grantha || 'unknown');
    if (!map.has(g)) {
      map.set(g, { grantha: g, label: formatGranthaLabel(g), items: [], exactCount: 0, ambiguousCount: 0 });
    }
    const bucket = map.get(g);
    bucket.items.push(m);
    const isAmbig = Boolean(m.ambiguous || (Array.isArray(m.ambiguity_flags) && m.ambiguity_flags.length > 0));
    if (isAmbig) bucket.ambiguousCount += 1;
    else bucket.exactCount += 1;
  }
  return [...map.values()].sort((a, b) => {
    if (b.items.length !== a.items.length) return b.items.length - a.items.length;
    return a.grantha.localeCompare(b.grantha);
  });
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

export function renderAmbiguityFlagsHtml(flags) {
  const list = Array.isArray(flags) ? flags.filter(Boolean) : [];
  if (list.length === 0) {
    return `<span class="dravya-flag-pill exact">exact_standalone</span>`;
  }
  return list
    .map((f) => `<span class="dravya-flag-pill">${escapeHtml(String(f))}</span>`)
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

export function renderCandidateMentionsSectionHtml({
  mentionsData = null,
  slug = '',
  filter = 'all',
  flag = 'all',
  loadError = null,
} = {}) {
  const activeFilter = ['all', 'exact', 'ambiguous'].includes(filter) ? filter : 'all';
  const activeFlag = flag && (flag === 'all' || KNOWN_AMBIGUITY_FLAGS.includes(flag)) ? flag : 'all';

  if (loadError) {
    return `<section class="dravya-section dravya-mentions-section" aria-label="Candidate mentions">
      <div class="dravya-section-head">
        <h2 class="dravya-section-title">Candidate Mentions</h2>
        <span class="dravya-mention-badges">
          <span class="badge draft">pending</span>
          <span class="badge draft">not auto-linked</span>
        </span>
      </div>
      <p class="ctx-empty">Candidate mention shards are unavailable offline (${escapeHtml(loadError)}). Entity metadata remains accessible in text-first mode.</p>
    </section>`;
  }

  if (!mentionsData) {
    return `<section class="dravya-section dravya-mentions-section" aria-label="Candidate mentions">
      <div class="dravya-section-head">
        <h2 class="dravya-section-title">Candidate Mentions</h2>
        <span class="dravya-mention-badges">
          <span class="badge draft">pending</span>
          <span class="badge draft">not auto-linked</span>
        </span>
      </div>
      <p class="ctx-empty">No candidate mention index loaded for <code>${escapeHtml(slug || 'entity')}</code>.</p>
    </section>`;
  }

  const samhitaMentions = Array.isArray(mentionsData.samhitaMentions) ? mentionsData.samhitaMentions : [];
  const qbankMentions = Array.isArray(mentionsData.qbankMentions) ? mentionsData.qbankMentions : [];
  const allMentions = [...samhitaMentions, ...qbankMentions];
  const unavailableShards = Array.isArray(mentionsData.unavailableShards) ? mentionsData.unavailableShards : [];

  const exactTotal = allMentions.filter((m) => !m.ambiguous && !(m.ambiguity_flags?.length > 0)).length;
  const ambiguousTotal = allMentions.length - exactTotal;

  const presentFlags = KNOWN_AMBIGUITY_FLAGS.filter((f) =>
    allMentions.some((m) => Array.isArray(m.ambiguity_flags) && m.ambiguity_flags.includes(f))
  );

  const groupedSamhita = groupMentionsByGrantha(samhitaMentions, { filter: activeFilter, flag: activeFlag });
  const filteredQbank = filterCandidateMentions(qbankMentions, { filter: activeFilter, flag: activeFlag });
  const filteredSamhitaCount = groupedSamhita.reduce((acc, g) => acc + g.items.length, 0);

  const filterBarHtml = `<div class="dravya-mention-filters" role="group" aria-label="Filter candidate mentions">
    <div class="dravya-filter-row">
      <button type="button" class="btn sm dravya-chip ${activeFilter === 'all' ? 'active' : ''}" data-mention-filter="all" aria-pressed="${activeFilter === 'all'}">All (${allMentions.length})</button>
      <button type="button" class="btn sm dravya-chip ${activeFilter === 'exact' ? 'active' : ''}" data-mention-filter="exact" aria-pressed="${activeFilter === 'exact'}">Exact (${exactTotal})</button>
      <button type="button" class="btn sm dravya-chip ${activeFilter === 'ambiguous' ? 'active' : ''}" data-mention-filter="ambiguous" aria-pressed="${activeFilter === 'ambiguous'}">Ambiguous (${ambiguousTotal})</button>
    </div>
    ${
      presentFlags.length > 0
        ? `<div class="dravya-filter-row dravya-flag-filter-row" aria-label="Filter by ambiguity flag">
            <button type="button" class="dravya-flag-chip ${activeFlag === 'all' ? 'active' : ''}" data-mention-flag="all" aria-pressed="${activeFlag === 'all'}">Any flag</button>
            ${presentFlags
              .map(
                (f) =>
                  `<button type="button" class="dravya-flag-chip ${activeFlag === f ? 'active' : ''}" data-mention-flag="${escapeHtml(f)}" aria-pressed="${activeFlag === f}">${escapeHtml(f)}</button>`
              )
              .join('')}
          </div>`
        : ''
    }
  </div>`;

  const samhitaHtml =
    groupedSamhita.length === 0
      ? `<p class="ctx-empty">No classical <em>saṁhitā</em> candidates match the current filter.</p>`
      : groupedSamhita
          .map(
            (group) => `<details class="dravya-mention-group" data-mention-grantha="${escapeHtml(group.grantha)}">
              <summary class="dravya-mention-summary">
                <span class="dravya-mention-summary-title">
                  <strong>${escapeHtml(group.label)}</strong>
                  <span class="mono-code dravya-mention-count">${group.items.length}</span>
                </span>
                <span class="ctx-meta">${group.exactCount} exact · ${group.ambiguousCount} ambiguous</span>
              </summary>
              <ul class="dravya-mention-list">
                ${group.items
                  .map((m) => {
                    const href = buildVerseReaderHref(m);
                    const refNode = href
                      ? `<a class="mono-code dravya-ref-link" href="${escapeHtml(href)}">${escapeHtml(m.ref)}</a>`
                      : `<span class="mono-code">${escapeHtml(m.ref || 'unknown')}</span>`;
                    return `<li class="dravya-mention-item">
                      <div class="dravya-mention-item-head">
                        ${refNode}
                        <span class="badge draft">${escapeHtml(m.review_status || 'pending')}</span>
                      </div>
                      <div class="dravya-mention-meta">
                        <span>form: <code>${escapeHtml(m.matched_form || '')}</code></span>
                        <span>${escapeHtml(m.match_field || '')} · ${escapeHtml(m.match_kind || '')}</span>
                      </div>
                      <div class="dravya-flag-row">${renderAmbiguityFlagsHtml(m.ambiguity_flags)}</div>
                    </li>`;
                  })
                  .join('')}
              </ul>
            </details>`
          )
          .join('');

  const qbankHtml =
    filteredQbank.length === 0
      ? `<p class="ctx-empty">No Q-Bank PYQ candidates match the current filter.</p>`
      : `<details class="dravya-mention-group" data-mention-grantha="qbank">
          <summary class="dravya-mention-summary">
            <span class="dravya-mention-summary-title">
              <strong>Q-Bank PYQ Candidates</strong>
              <span class="mono-code dravya-mention-count">${filteredQbank.length}</span>
            </span>
            <span class="ctx-meta">IDs only · no copied question bodies</span>
          </summary>
          <ul class="dravya-mention-list">
            ${filteredQbank
              .map(
                (q) => `<li class="dravya-mention-item">
                  <div class="dravya-mention-item-head">
                    <span class="mono-code">${escapeHtml(q.pyq_id || '')}</span>
                    <span class="badge draft">${escapeHtml(q.review_status || 'pending')}</span>
                  </div>
                  <div class="dravya-mention-meta">
                    <span>${escapeHtml(String(q.exam || 'exam').toUpperCase())}${q.year ? ` · ${escapeHtml(String(q.year))}` : ' · undated'}</span>
                    <span>form: <code>${escapeHtml(q.matched_form || '')}</code></span>
                    <span>${escapeHtml(q.match_field || '')} · ${escapeHtml(q.match_kind || '')}</span>
                  </div>
                  <div class="dravya-flag-row">${renderAmbiguityFlagsHtml(q.ambiguity_flags)}</div>
                </li>`
              )
              .join('')}
          </ul>
        </details>`;

  const unavailableNotice =
    unavailableShards.length > 0
      ? `<p class="ctx-meta dravya-offline-note">Offline/uncached mention shard(s) skipped: ${escapeHtml(unavailableShards.join(', '))}</p>`
      : '';

  return `<section class="dravya-section dravya-mentions-section" aria-label="Candidate mentions">
    <div class="dravya-section-head">
      <h2 class="dravya-section-title">Candidate Mentions (${allMentions.length})</h2>
      <span class="dravya-mention-badges">
        <span class="badge draft">pending</span>
        <span class="badge draft">not auto-linked</span>
      </span>
    </div>
    <p class="ctx-meta">Scanner hits from per-grantha and Q-Bank candidate shards (pointers only; zero shloka or question bodies copied into Dravya shards). Review before promoting any reference.</p>
    <div class="dravya-mention-stats">
      <span><strong>${samhitaMentions.length}</strong> corpus (${groupedSamhita.length} showing)</span>
      <span><strong>${qbankMentions.length}</strong> Q-Bank (${filteredQbank.length} showing)</span>
      <span><strong>${exactTotal}</strong> exact standalone</span>
      <span><strong>${ambiguousTotal}</strong> ambiguous</span>
      <span><strong>${filteredSamhitaCount + filteredQbank.length}</strong> filtered total</span>
    </div>
    ${filterBarHtml}
    ${unavailableNotice}
    <div class="dravya-mention-groups">${samhitaHtml}</div>
    <div class="dravya-mention-groups dravya-mention-qbank">${qbankHtml}</div>
  </section>`;
}

export function renderDravyaDirectoryHtml({ index = null, manifest = null, mentionsManifest = null, isOffline = false } = {}) {
  const entities = Array.isArray(index?.entities) ? index.entities : [];
  const totals = manifest?.totals || {};
  const mentionTotals = mentionsManifest?.totals || null;
  const cards =
    entities.length === 0
      ? `<p class="ctx-empty">No Dravya seed records found.</p>`
      : entities
          .map((e) => {
            const candidateCount = mentionTotals?.by_slug ? Number(mentionTotals.by_slug[e.slug] || 0) : null;
            const candidateBit =
              candidateCount !== null
                ? ` · ${candidateCount.toLocaleString('en-US')} pending candidates (not auto-linked)`
                : '';
            return `<a class="dravya-list-card" href="#/dravya-catalog/${escapeHtml(e.slug)}">
              <div class="dravya-list-card-head">
                <div>
                  <div class="dravya-deva" lang="sa">${escapeHtml(e.canonical_name_sa_deva)}</div>
                  <div class="dravya-iast">${escapeHtml(e.canonical_name_iast)}</div>
                </div>
                ${reviewBadgeHtml(e.review_status)}
              </div>
              <div class="ctx-meta">
                <span class="mono-code">${escapeHtml(e.id)}</span> · ${escapeHtml(e.entity_type || 'plant')} · ${Number(e.reference_count || 0)} refs · ${Number(e.pyq_count || 0)} PYQs${escapeHtml(candidateBit)}
              </div>
            </a>`;
          })
          .join('');

  const mentionsSummary = mentionTotals
    ? ` ${Number(mentionTotals.total_mentions || 0).toLocaleString('en-US')} pending candidate mentions across ${Number(mentionTotals.shards || 0)} shards (not auto-linked).`
    : '';

  return `<section class="dravya-view" aria-label="Dravya index">
    <div class="dravya-topbar">
      <button type="button" class="btn sm" data-dravya-back="1">Back</button>
      <span class="badge draft">pilot · ${Number(totals.verified || 0)} verified</span>
    </div>
    <header class="dravya-header">
      <h1 class="dravya-title">Dravya Foundation</h1>
      <p class="dravya-subtitle">Legacy Dravya reference entities (${Number(entities.length)} draft shards, ${Number(totals.sources || 0)} registered sources, ${Number(totals.media_items || 0)} media items). Text-first offline${isOffline ? ' (currently offline)' : ''}; zero fabricated properties.${escapeHtml(mentionsSummary)}</p>
    </header>
    <div class="dravya-list">${cards}</div>
  </section>`;
}

export function renderDravyaDetailHtml({
  entity,
  sourcesById = new Map(),
  mediaItem = null,
  isOffline = false,
  mentionsData = null,
  mentionsError = null,
  mentionFilter = 'all',
  mentionFlag = 'all',
} = {}) {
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
      ? `<p class="ctx-empty">No verse pointers linked yet (candidate mentions below remain pending / not auto-linked).</p>`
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

  const mentionsHtml = renderCandidateMentionsSectionHtml({
    mentionsData,
    slug: idn.slug,
    filter: mentionFilter,
    flag: mentionFlag,
    loadError: mentionsError,
  });

  return `<article class="dravya-view" aria-label="${escapeHtml(idn.canonical_name_iast)} Dravya record">
    <div class="dravya-topbar">
      <button type="button" class="btn sm" data-dravya-back="1">Back</button>
      <a class="btn sm" href="#/dravya-catalog">Dravya Explorer</a>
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

    ${mentionsHtml}
  </article>`;
}

let dravyaRouteSeq = 0;

async function fetchJsonSafe(url) {
  const res = await fetch(url, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

export async function loadCandidateMentionsForSlug(slug, { fetchJson = fetchJsonSafe } = {}) {
  const manifest = await fetchJson('./data/dravya/mentions/manifest.json');
  const relevantShards = (manifest.shards || []).filter((s) => (s.by_slug?.[slug] || 0) > 0);
  const settled = await Promise.allSettled(
    relevantShards.map((s) =>
      fetchJson(versionedDravyaUrl(`mentions/${s.path}`, s.sha256)).then((data) => ({ shard: s, data }))
    )
  );

  const samhitaMentions = [];
  const qbankMentions = [];
  const unavailableShards = [];

  for (let i = 0; i < settled.length; i++) {
    const res = settled[i];
    const meta = relevantShards[i];
    if (res.status !== 'fulfilled') {
      unavailableShards.push(meta.path);
      continue;
    }
    const payload = res.value.data;
    const rows = (Array.isArray(payload?.mentions) ? payload.mentions : []).filter((m) => m?.slug === slug);
    if (payload?.kind === 'qbank' || meta.kind === 'qbank') qbankMentions.push(...rows);
    else samhitaMentions.push(...rows);
  }

  return {
    manifest,
    samhitaMentions,
    qbankMentions,
    unavailableShards,
  };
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

  const wireCommonHandlers = () => {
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
  };

  try {
    const manifest = await fetchJsonSafe('./data/dravya/manifest.json');
    const index = await fetchJsonSafe('./data/dravya/index.json');
    if (seq !== dravyaRouteSeq || !isActive()) return;

    if (!slug) {
      let mentionsManifest = null;
      try {
        mentionsManifest = await fetchJsonSafe('./data/dravya/mentions/manifest.json');
      } catch {
        mentionsManifest = null;
      }
      if (seq !== dravyaRouteSeq || !isActive()) return;
      const bodyHtml = renderDravyaDirectoryHtml({ index, manifest, mentionsManifest, isOffline });
      appEl.innerHTML = `${renderStatusStrip ? renderStatusStrip() : ''}${bodyHtml}`;
      wireStatusStrip?.();
      wireCommonHandlers();
      return;
    }

    const entry = (index.entities || []).find((e) => e.slug === slug);
    if (!entry) {
      const bodyHtml = `<section class="dravya-view">
        <div class="dravya-topbar"><button type="button" class="btn sm" data-dravya-back="1">Back</button><a class="btn sm" href="#/dravya-catalog">Dravya Explorer</a></div>
        <p class="ctx-empty">Dravya slug <code>${escapeHtml(slug)}</code> is not in the pilot index.</p>
      </section>`;
      appEl.innerHTML = `${renderStatusStrip ? renderStatusStrip() : ''}${bodyHtml}`;
      wireStatusStrip?.();
      wireCommonHandlers();
      return;
    }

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

    let mentionsData = null;
    let mentionsError = null;
    try {
      mentionsData = await loadCandidateMentionsForSlug(slug);
    } catch (err) {
      mentionsError = err?.message || 'offline_uncached';
    }
    if (seq !== dravyaRouteSeq || !isActive()) return;

    let mentionFilter = 'all';
    let mentionFlag = 'all';

    const paintDetail = () => {
      const bodyHtml = renderDravyaDetailHtml({
        entity,
        sourcesById,
        mediaItem,
        isOffline,
        mentionsData,
        mentionsError,
        mentionFilter,
        mentionFlag,
      });
      appEl.innerHTML = `${renderStatusStrip ? renderStatusStrip() : ''}${bodyHtml}`;
      wireStatusStrip?.();
      wireCommonHandlers();

      appEl.querySelectorAll('[data-mention-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          mentionFilter = btn.dataset.mentionFilter || 'all';
          paintDetail();
        });
      });

      appEl.querySelectorAll('[data-mention-flag]').forEach((btn) => {
        btn.addEventListener('click', () => {
          mentionFlag = btn.dataset.mentionFlag || 'all';
          paintDetail();
        });
      });
    };

    paintDetail();
  } catch (err) {
    if (seq !== dravyaRouteSeq || !isActive()) return;
    appEl.innerHTML = `${renderStatusStrip ? renderStatusStrip() : ''}<section class="dravya-view">
      <div class="dravya-topbar"><button type="button" class="btn sm" data-dravya-back="1">Back</button></div>
      <p class="ctx-empty">Unable to load Dravya data offline (${escapeHtml(err?.message || 'offline')}).</p>
    </section>`;
    wireStatusStrip?.();
    wireCommonHandlers();
  }
}
