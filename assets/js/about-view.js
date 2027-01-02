/**
 * Offline-First About & Contact View (#about and #/about)
 *
 * - Works offline with zero external network requests or trackers.
 * - Zero phone or street-address exposure.
 * - Configurable project mailto: link (explicitly marked placeholder until
 *   a dedicated public project email is configured in ABOUT_CONFIG).
 * - Preserves browser history for back/forward navigation.
 */
import { escapeHtml } from './search.js';
import { APP_VERSION } from './db.js';

export const ABOUT_CONFIG = Object.freeze({
  appName: 'Ayurveda',
  appTagline: 'आयुर्वेदोऽमृतानाम्',
  creatorName: 'Dr. Lakshmikant Khakre',
  creatorCredentials: 'BAMS, MS Shalyatantra',
  /**
   * Dedicated public project email (non-personal project inbox).
   * Never place personal/private phone numbers or street addresses here.
   */
  contactEmail: 'contact.projectayurveda@gmail.com',
  contactEmailPlaceholder: 'project-contact@example.org',
  githubIssuesUrl: 'https://github.com/Mrutyunjay06/ayurveda/issues',
  githubRepoUrl: 'https://github.com/Mrutyunjay06/ayurveda',
  defaultVerifiedCount: 0,
});

export function parseAboutHash(hash) {
  const raw = String(hash || '').replace(/^#\/?/, '');
  const parts = raw.split('/').filter(Boolean);
  if (parts[0] !== 'about') return null;
  if (parts.length > 1) return null;
  return { view: 'about' };
}

export function getContactEmailInfo(config = ABOUT_CONFIG) {
  const configured = typeof config?.contactEmail === 'string' ? config.contactEmail.trim() : '';
  if (configured && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(configured)) {
    return { email: configured, isPlaceholder: false };
  }
  const fallback =
    typeof config?.contactEmailPlaceholder === 'string' && config.contactEmailPlaceholder.trim()
      ? config.contactEmailPlaceholder.trim()
      : 'project-contact@example.org';
  return { email: fallback, isPlaceholder: true };
}

export function summarizeCorpusStatus(manifest = null, qbankManifest = null) {
  if (!manifest || !Array.isArray(manifest.granthas)) {
    return {
      loaded: false,
      texts: null,
      chapters: null,
      shlokas: null,
      commentaryFiles: null,
      qbankShards: null,
      qbankQuestions: null,
      verifiedCount: 0,
    };
  }

  let chapters = 0;
  let shlokas = 0;
  let verifiedChapters = 0;
  for (const g of manifest.granthas) {
    for (const st of g.sthanas || []) {
      for (const ch of st.chapters || []) {
        chapters += 1;
        shlokas += Number(ch.verse_count || 0);
        if (ch.verification_status === 'verified') verifiedChapters += 1;
      }
    }
  }

  const commentaryFiles = Array.isArray(manifest.commentaries) ? manifest.commentaries.length : 0;
  const qbankShards = Array.isArray(qbankManifest?.shards) ? qbankManifest.shards.length : null;
  const qbankQuestions =
    typeof qbankManifest?.total_questions === 'number' ? qbankManifest.total_questions : null;

  return {
    loaded: true,
    texts: manifest.granthas.length,
    chapters,
    shlokas,
    commentaryFiles,
    qbankShards,
    qbankQuestions,
    verifiedCount: verifiedChapters,
  };
}

export function renderAboutHtml({
  manifest = null,
  qbankManifest = null,
  isOffline = false,
  config = ABOUT_CONFIG,
} = {}) {
  const emailInfo = getContactEmailInfo(config);
  const status = summarizeCorpusStatus(manifest, qbankManifest);
  const verifiedCount = status.loaded ? status.verifiedCount : Number(config.defaultVerifiedCount || 0);
  const emailSubject = encodeURIComponent(`${config.appName} — Feedback / Scholar Inquiry`);
  const mailtoHref = `mailto:${encodeURIComponent(emailInfo.email)}?subject=${emailSubject}`;

  const statusMetricsHtml = status.loaded
    ? `<dl class="about-kv-grid">
        <div class="about-kv-row"><dt>Classical texts</dt><dd>${status.texts.toLocaleString('en-US')}</dd></div>
        <div class="about-kv-row"><dt>Chapters</dt><dd>${status.chapters.toLocaleString('en-US')}</dd></div>
        <div class="about-kv-row"><dt>Mūla shlokas</dt><dd>${status.shlokas.toLocaleString('en-US')}</dd></div>
        <div class="about-kv-row"><dt>Ṭīkā shards</dt><dd>${status.commentaryFiles.toLocaleString('en-US')}</dd></div>
        ${
          status.qbankShards !== null && status.qbankQuestions !== null
            ? `<div class="about-kv-row"><dt>Q-Bank</dt><dd>${status.qbankShards.toLocaleString('en-US')} shards · ${status.qbankQuestions.toLocaleString('en-US')} questions</dd></div>`
            : ''
        }
        <div class="about-kv-row"><dt>Verified items</dt><dd><span class="badge draft">${verifiedCount} verified</span></dd></div>
        <div class="about-kv-row"><dt>App version</dt><dd><code>v${escapeHtml(APP_VERSION)}</code></dd></div>
      </dl>`
    : `<p class="about-copy">Current corpus posture: <strong>${verifiedCount} verified</strong> items — all bundled texts, commentaries, Dravya pilot records, and Q-Bank questions remain <code>draft</code> pending peer/faculty review.</p>`;

  return `<article class="about-view" aria-labelledby="about-heading">
    <div class="about-topbar">
      <button type="button" class="btn sm" data-about-back="1">Back</button>
      <span class="badge draft">draft · ${verifiedCount} verified</span>
    </div>

    <header class="about-header">
      <h1 id="about-heading" class="about-title" tabindex="-1">About &amp; Contact</h1>
      <p class="about-tagline" lang="sa">${escapeHtml(config.appTagline)}</p>
      <p class="about-subtitle">Offline-first reading, Dravya reference, and exam-preparation PWA${isOffline ? ' (currently offline)' : ''}.</p>
    </header>

    <section class="about-section">
      <h2 class="about-section-title">About Us</h2>
      <p class="about-copy">
        ${escapeHtml(config.appName)} is an offline-first Progressive Web App built for focused study of classical Ayurvedic saṃhitās, layered commentaries (<em>ṭīkā</em>), source-traceable Dravya reference notes, and previous-year question (PYQ) practice.
      </p>
      <p class="about-copy">
        All study data (bookmarks, notes, spaced-repetition queue, and attempt logs) stays on your device in local browser storage with zero analytics, zero ads, and zero external trackers.
      </p>
    </section>

    <section class="about-section">
      <h2 class="about-section-title">Creator</h2>
      <dl class="about-kv-grid">
        <div class="about-kv-row"><dt>Name</dt><dd><strong>${escapeHtml(config.creatorName)}</strong></dd></div>
        <div class="about-kv-row"><dt>Credentials</dt><dd>${escapeHtml(config.creatorCredentials)}</dd></div>
      </dl>
    </section>

    <section class="about-section">
      <h2 class="about-section-title">Contact Us</h2>
      <ul class="about-link-list">
        <li>
          <span class="about-link-label">Project email</span>
          <div class="about-link-value">
            <a class="about-link" href="${escapeHtml(mailtoHref)}">${escapeHtml(emailInfo.email)}</a>
            ${
              emailInfo.isPlaceholder
                ? `<span class="badge draft">placeholder</span><span class="ctx-meta">Dedicated public email not configured yet; update <code>ABOUT_CONFIG.contactEmail</code> in <code>assets/js/about-view.js</code> before publishing.</span>`
                : `<span class="ctx-meta">Official inbox for feedback, scholar collaboration, and attribution/takedown inquiries.</span>`
            }
          </div>
        </li>
        <li>
          <span class="about-link-label">Typo &amp; answer-key reports (backup)</span>
          <div class="about-link-value">
            <a class="about-link" href="${escapeHtml(config.githubIssuesUrl)}" target="_blank" rel="noopener noreferrer">GitHub Issues</a>
            <span class="ctx-meta">Report shloka typos, OCR artifacts, verse-link mismatches, or disputed answer keys.</span>
          </div>
        </li>
      </ul>
      <p class="about-copy about-collab-note">
        <strong>Scholars &amp; Faculty:</strong> Classical Sanskrit scholars, Ayurveda faculty, and PG/PhD reviewers interested in auditing <em>mūla</em> readings, <em>ṭīkā</em> alignments, Dravya-Guṇa citations, or PYQ keys are warmly invited to collaborate via project email or GitHub Issues.
      </p>
    </section>

    <section class="about-section">
      <h2 class="about-section-title">Corpus Status &amp; Licences</h2>
      ${statusMetricsHtml}
      <p class="about-copy">
        Every bundled shloka, translation, commentary shard, Dravya entry, and practice item carries <code>draft</code> status (<code>${verifiedCount}</code> <code>"verified"</code> items) until reviewed against authoritative critical editions. Unlisted glosses and unsourced properties are left blank rather than fabricated.
      </p>
      <ul class="about-links-list" aria-label="CC BY 4.0 attributions">
        <li>
          <span class="about-link-label">Dravya Catalog &amp; AFI Formulations (CC BY 4.0)</span>
          <span class="ctx-meta"><code>sciencewithsaucee-sudo/herb-database</code> v2.0 and Age Ayurveda Nighantu (<code>Jairaj1234-dancer/nighantu</code>, Zenodo DOI <code>10.5281/zenodo.22805684</code>).</span>
        </li>
        <li>
          <span class="about-link-label">BhashaBench-Ayur Practice Drills (CC BY 4.0)</span>
          <span class="ctx-meta"><code>bharatgenai/BhashaBench-Ayur</code> (English &amp; Hindi practice-only drills, isolated from the main Q-Bank).</span>
        </li>
        <li>
          <span class="about-link-label">Sanskrit Glossary (PD + CC BY-SA 4.0)</span>
          <span class="ctx-meta">Monier-Williams (1899) via Cologne <code>csl-orig</code> with build-time <code>ambuda-org/vidyut</code> (MIT) segmentation.</span>
        </li>
      </ul>
      <div class="about-actions">
        <a class="btn sm" href="#/dravya-catalog">Dravya Explorer</a>
        <a class="btn sm" href="#/library">Read</a>
      </div>
    </section>
  </article>`;
}

export function renderAboutRoute({
  appEl,
  navigate,
  renderStatusStrip,
  wireStatusStrip,
  manifest = null,
  qbankManifest = null,
  isOffline = false,
  isActive = () => true,
} = {}) {
  if (!appEl || !isActive()) return;
  appEl.innerHTML = `${renderStatusStrip ? renderStatusStrip() : ''}${renderAboutHtml({
    manifest,
    qbankManifest,
    isOffline,
  })}`;
  wireStatusStrip?.();

  appEl.querySelectorAll('[data-about-back]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (window.history.length > 1) window.history.back();
      else navigate?.('#/library');
    });
  });
}
