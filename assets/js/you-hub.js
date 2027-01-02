/**
 * Pure You-tab hub tile builders (zero DOM dependencies, Node-testable).
 * Strictly enforces the 3-slot tile contract on the You hub:
 *   1. Quiet category pill (Explore | Exams | Tools | Info)
 *   2. Short semibold title (2–3 words)
 *   3. One compact muted subtitle line
 */

export function escapeHubHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Formats the University PYQs tile subtitle strictly from manifest totals.
 * Never hardcodes counts and never flashes "0" before load or when offline/unavailable.
 */
export function formatUniversityPyqTileSubtitle(upqManifest) {
  const totals = upqManifest?.totals;
  const uniCount = Number.isFinite(totals?.universities)
    ? totals.universities
    : Array.isArray(upqManifest?.universities)
      ? upqManifest.universities.length
      : 0;
  const paperCount = Number.isFinite(totals?.papers) ? totals.papers : 0;

  if (uniCount > 0 && paperCount > 0) {
    const uniWord = uniCount === 1 ? 'university' : 'universities';
    const paperWord = paperCount === 1 ? 'paper' : 'papers';
    return `${uniCount.toLocaleString('en-US')} ${uniWord} · ${paperCount.toLocaleString('en-US')} ${paperWord}`;
  }
  return 'University theory papers';
}

export function buildYouHubTiles({ upqManifest = null } = {}) {
  return [
    {
      id: 'dravya',
      category: 'Explore',
      categoryKey: 'explore',
      title: 'Dravya Explorer',
      subtitle: 'Offline catalog · draft',
      href: '#/dravya-catalog',
      dataAttr: 'data-you-tile="dravya"',
    },
    {
      id: 'university-pyq',
      category: 'Exams',
      categoryKey: 'exams',
      title: 'University PYQs',
      subtitle: formatUniversityPyqTileSubtitle(upqManifest),
      href: '#university-pyq',
      dataAttr: 'data-you-tile="university-pyq"',
    },
    {
      id: 'search',
      category: 'Tools',
      categoryKey: 'tools',
      title: 'Search texts',
      subtitle: 'Opened chapters',
      action: 'search',
      dataAttr: 'data-you-tile="search"',
    },
    {
      id: 'collections',
      category: 'Tools',
      categoryKey: 'tools',
      title: 'Collections',
      subtitle: 'Saved verse sets',
      action: 'collections',
      dataAttr: 'data-you-tile="collections"',
    },
    {
      id: 'backup',
      category: 'Tools',
      categoryKey: 'tools',
      title: 'Backup & Data',
      subtitle: 'Packs & restore',
      action: 'backup',
      dataAttr: 'data-you-tile="backup"',
    },
    {
      id: 'about',
      category: 'Info',
      categoryKey: 'info',
      title: 'About & Sources',
      subtitle: 'Editions & licences',
      href: '#about',
      dataAttr: 'data-you-tile="about"',
    },
  ];
}

export function renderYouHubHeaderHtml() {
  return `
    <div class="you-hub-header">
      <p class="eyebrow">STUDY SPACE</p>
      <h1 class="page-title you-hub-title">You</h1>
      <p class="you-hub-sub">Reference tools, theory papers, and local study data.</p>
    </div>
  `;
}

export function renderYouHubGridHtml({ upqManifest = null } = {}) {
  const tiles = buildYouHubTiles({ upqManifest });
  const cardsHtml = tiles
    .map((t) => {
      const inner = `
        <span class="hub-tile-top">
          <span class="hub-cat hub-cat-${escapeHubHtml(t.categoryKey)}">${escapeHubHtml(t.category)}</span>
          <span class="hub-tile-cue" aria-hidden="true">${t.href ? '→' : '›'}</span>
        </span>
        <span class="hub-tile-title">${escapeHubHtml(t.title)}</span>
        <span class="hub-tile-sub">${escapeHubHtml(t.subtitle)}</span>
      `;
      if (t.href) {
        return `<a class="hub-tile" href="${escapeHubHtml(t.href)}" ${t.dataAttr}>${inner}</a>`;
      }
      return `<button type="button" class="hub-tile" data-you-action="${escapeHubHtml(t.action)}" ${t.dataAttr}>${inner}</button>`;
    })
    .join('');

  return `<nav class="you-hub-grid" aria-label="Study space shortcuts">${cardsHtml}</nav>`;
}
