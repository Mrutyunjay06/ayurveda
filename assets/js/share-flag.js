/* ==========================================================================
   Offline-First Flag Issue Builder & WhatsApp Shareable Verse Card Module
   Zero external requests, zero trackers, zero personal contact exposure.
   ========================================================================== */

export const GITHUB_ISSUES_NEW_URL = 'https://github.com/Mrutyunjay06/ayurveda/issues/new';
export const LIVE_APP_BASE_URL = 'https://mrutyunjay06.github.io/ayurveda';

export const FLAG_ERROR_TYPES = Object.freeze([
  Object.freeze({ id: 'ocr_typo', label: 'OCR / typo', labelTag: 'content-typo' }),
  Object.freeze({ id: 'verse_mapping', label: 'Verse mapping', labelTag: 'verse-mapping' }),
  Object.freeze({ id: 'commentary_alignment', label: 'Commentary alignment', labelTag: 'commentary' }),
  Object.freeze({ id: 'qbank_key', label: 'Q-Bank key', labelTag: 'qbank-key' }),
]);

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function resolveErrorType(errorType, kind = 'shloka') {
  const found = FLAG_ERROR_TYPES.find((t) => t.id === errorType);
  if (found) return found;
  if (kind === 'qbank') return FLAG_ERROR_TYPES.find((t) => t.id === 'qbank_key');
  return FLAG_ERROR_TYPES[0];
}

function cleanSingleLine(val, maxLen = 120) {
  return String(val ?? '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim()
    .slice(0, maxLen);
}

/**
 * Structured public metadata only — never includes user notes, emails,
 * phone numbers, IP addresses, or IndexedDB study records.
 */
export function buildFlagReportText({
  kind = 'shloka',
  id = '',
  grantha = '',
  chapter = '',
  appVersion = '',
  errorType = '',
  note = '',
} = {}) {
  const safeKind = kind === 'qbank' ? 'Q-Bank item' : 'Shloka';
  const safeId = cleanSingleLine(id, 80) || 'UNKNOWN';
  const safeGrantha = cleanSingleLine(grantha, 80) || 'unspecified';
  const safeChapter = cleanSingleLine(chapter, 80) || 'unspecified';
  const safeVersion = cleanSingleLine(appVersion, 24) || 'unknown';
  const typeMeta = resolveErrorType(errorType, kind);
  const safeNote = String(note ?? '').trim().slice(0, 600);

  const lines = [
    `Item type: ${safeKind}`,
    `Canonical ID: ${safeId}`,
    `Grantha / Track: ${safeGrantha}`,
    `Chapter / Paper: ${safeChapter}`,
    `Issue category: ${typeMeta.label}`,
    `App version: v${safeVersion.replace(/^v/i, '')}`,
    'Status: draft (unverified)',
    '',
    'Details / print reference:',
    safeNote || '(Describe the discrepancy or paste the print edition citation here.)',
  ];
  return lines.join('\n');
}

/**
 * Pre-filled GitHub Issue URL using only structured public metadata.
 */
export function buildFlagIssueUrl({
  kind = 'shloka',
  id = '',
  grantha = '',
  chapter = '',
  appVersion = '',
  errorType = '',
  note = '',
} = {}) {
  const safeId = cleanSingleLine(id, 80) || 'UNKNOWN';
  const typeMeta = resolveErrorType(errorType, kind);
  const title = `[Flag] ${safeId} — ${typeMeta.label}`;
  const body = buildFlagReportText({ kind, id, grantha, chapter, appVersion, errorType: typeMeta.id, note });
  const params = new URLSearchParams({
    title,
    labels: typeMeta.labelTag,
    body,
  });
  return `${GITHUB_ISSUES_NEW_URL}?${params.toString()}`;
}

export function buildShareDeepLink({ granthaId = '', sthanaId = '', adhyaya = '', verseId = '' } = {}) {
  const g = encodeURIComponent(String(granthaId || '').trim());
  const s = encodeURIComponent(String(sthanaId || '').trim());
  const a = encodeURIComponent(String(adhyaya ?? '').trim());
  const v = encodeURIComponent(String(verseId || '').trim());
  if (!g || !s || !a) return `${LIVE_APP_BASE_URL}/`;
  return v ? `${LIVE_APP_BASE_URL}/#/read/${g}/${s}/${a}/${v}` : `${LIVE_APP_BASE_URL}/#/read/${g}/${s}/${a}`;
}

export function buildWhatsappShareText({
  shloka = {},
  granthaName = '',
  sthanaName = '',
  adhyaya = '',
  deepLink = '',
} = {}) {
  const id = cleanSingleLine(shloka.id, 80);
  const deva = String(shloka.sanskrit_devanagari || '').trim();
  const status = cleanSingleLine(shloka.verification_status || 'draft', 24);
  const loc = [granthaName, sthanaName, adhyaya ? `Adhyāya ${adhyaya}` : ''].filter(Boolean).join(' · ');
  const parts = [];
  if (deva) parts.push(deva);
  parts.push('');
  parts.push(`— ${id}${loc ? ` (${loc})` : ''}`);
  parts.push(`Status: ${status} (unverified digital text)`);
  if (deepLink) parts.push(deepLink);
  return parts.join('\n').trim();
}

function wrapCanvasLines(ctx, text, maxWidth, maxLines = 12) {
  const paragraphs = String(text || '').replace(/\r/g, '').split('\n');
  const lines = [];
  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) continue;
    const words = trimmed.split(/\s+/);
    let current = '';
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = word;
        if (lines.length >= maxLines) break;
      }
    }
    if (current && lines.length < maxLines) lines.push(current);
    if (lines.length >= maxLines) break;
  }
  return lines;
}

/**
 * Renders a WhatsApp-friendly 1080x1350 editorial PNG card using strictly local
 * fonts and canvas primitives (zero external network fetches).
 */
export function renderShareCardToCanvas({
  canvas,
  shloka = {},
  granthaName = '',
  sthanaName = '',
  adhyaya = '',
  deepLink = '',
  appVersion = '',
} = {}) {
  if (!canvas || typeof canvas.getContext !== 'function') return null;
  const W = 1080;
  const H = 1350;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Editorial warm paper background
  ctx.fillStyle = '#FAF8F5';
  ctx.fillRect(0, 0, W, H);

  // Subtle frame & coral top accent bar
  ctx.fillStyle = '#E86A33';
  ctx.fillRect(0, 0, W, 18);
  ctx.strokeStyle = '#E6DFD3';
  ctx.lineWidth = 3;
  ctx.strokeRect(48, 56, W - 96, H - 112);

  // Header brand + mantra
  ctx.fillStyle = '#1C1917';
  ctx.font = '700 40px "Lora", Georgia, serif';
  ctx.textBaseline = 'top';
  ctx.fillText('Ayurveda', 96, 108);

  ctx.fillStyle = '#B84718';
  ctx.font = '600 28px "Hind", "Noto Serif Devanagari", sans-serif';
  ctx.fillText('आयुर्वेदोऽमृतानाम्', 96, 158);

  // Draft badge (top right)
  const badgeText = `${String(shloka.verification_status || 'draft').toUpperCase()} · UNVERIFIED`;
  ctx.font = '600 20px "JetBrains Mono", monospace';
  const badgeW = ctx.measureText(badgeText).width + 36;
  const badgeX = W - 96 - badgeW;
  ctx.fillStyle = '#F3ECE2';
  ctx.fillRect(badgeX, 118, badgeW, 44);
  ctx.strokeStyle = '#D6CBB8';
  ctx.lineWidth = 2;
  ctx.strokeRect(badgeX, 118, badgeW, 44);
  ctx.fillStyle = '#69625B';
  ctx.fillText(badgeText, badgeX + 18, 130);

  // Divider
  ctx.strokeStyle = '#E6DFD3';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(96, 228);
  ctx.lineTo(W - 96, 228);
  ctx.stroke();

  // Main Devanagari shloka text (auto-fit font size)
  const deva = String(shloka.sanskrit_devanagari || '').trim();
  const maxTextW = W - 192;
  let fontSize = 46;
  let lines = [];
  while (fontSize >= 28) {
    ctx.font = `500 ${fontSize}px "Hind", "Noto Serif Devanagari", serif`;
    lines = wrapCanvasLines(ctx, deva, maxTextW, 14);
    if (lines.length * (fontSize * 1.65) <= 780) break;
    fontSize -= 2;
  }

  const lineH = Math.round(fontSize * 1.65);
  const blockH = lines.length * lineH;
  let y = Math.max(290, Math.round(280 + (780 - blockH) / 2));

  ctx.fillStyle = '#1C1917';
  ctx.font = `500 ${fontSize}px "Hind", "Noto Serif Devanagari", serif`;
  for (const line of lines) {
    ctx.fillText(line, 96, y);
    y += lineH;
  }

  // Footer divider
  ctx.strokeStyle = '#E6DFD3';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(96, 1106);
  ctx.lineTo(W - 96, 1106);
  ctx.stroke();

  // Canonical citation & location
  const citeId = cleanSingleLine(shloka.id, 60);
  ctx.fillStyle = '#B84718';
  ctx.font = '700 32px "JetBrains Mono", monospace';
  ctx.fillText(citeId, 96, 1138);

  const loc = [granthaName, sthanaName, adhyaya ? `Adhyāya ${adhyaya}` : ''].filter(Boolean).join(' · ');
  ctx.fillStyle = '#4A433D';
  ctx.font = '500 24px "Lora", Georgia, serif';
  ctx.fillText(loc, 96, 1184);

  // Deep link + version footer
  const linkShort = String(deepLink || `${LIVE_APP_BASE_URL}/`).replace(/^https?:\/\//, '');
  ctx.fillStyle = '#69625B';
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillText(linkShort.slice(0, 68), 96, 1236);
  if (appVersion) {
    const vText = `v${String(appVersion).replace(/^v/i, '')}`;
    const vw = ctx.measureText(vText).width;
    ctx.fillText(vText, W - 96 - vw, 1236);
  }

  return { width: W, height: H, linesCount: lines.length };
}

export function renderFlagSheetHtml({
  kind = 'shloka',
  id = '',
  grantha = '',
  chapter = '',
  appVersion = '',
  defaultErrorType = '',
} = {}) {
  const selected = resolveErrorType(defaultErrorType, kind).id;
  const issueUrl = buildFlagIssueUrl({
    kind,
    id,
    grantha,
    chapter,
    appVersion,
    errorType: selected,
  });
  const optionsHtml = FLAG_ERROR_TYPES.map(
    (t) =>
      `<option value="${escapeHtml(t.id)}"${t.id === selected ? ' selected' : ''}>${escapeHtml(t.label)}</option>`
  ).join('');

  return `<div class="flag-sheet" data-flag-kind="${escapeHtml(kind)}" data-flag-id="${escapeHtml(id)}">
    <p class="muted" style="font-size:0.8rem;margin:0 0 0.75rem;">
      Reports include only public item metadata (<code>${escapeHtml(id)}</code>, chapter, app version) — never personal info or study data.
    </p>
    <div class="field-group" style="margin-bottom:0.65rem;">
      <label for="flag-error-type" class="field-label">Issue type</label>
      <select id="flag-error-type" class="select-input">${optionsHtml}</select>
    </div>
    <div class="field-group" style="margin-bottom:0.85rem;">
      <label for="flag-note-input" class="field-label">Short note / print reference (optional)</label>
      <textarea id="flag-note-input" class="textarea-input" rows="3" maxlength="600" placeholder="e.g., Print ed. reads ..., or wrong verse/key reference"></textarea>
    </div>
    <div class="row" style="gap:0.5rem;flex-wrap:wrap;">
      <a id="flag-open-github" class="btn primary sm" href="${escapeHtml(issueUrl)}" target="_blank" rel="noopener noreferrer">Open GitHub Issue</a>
      <button type="button" class="btn sm" id="flag-copy-report">Copy report</button>
    </div>
    <p class="muted" style="font-size:0.74rem;margin:0.65rem 0 0;">Offline? Use <strong>Copy report</strong> to save the pre-formatted text to your clipboard.</p>
  </div>`;
}

export function renderShareCardSheetHtml({ shloka = {}, deepLink = '' } = {}) {
  return `<div class="share-card-sheet" data-share-id="${escapeHtml(shloka.id || '')}">
    <div class="share-canvas-wrap">
      <canvas id="share-card-canvas" class="share-card-canvas" width="1080" height="1350" aria-label="Shareable verse card preview for ${escapeHtml(shloka.id || '')}"></canvas>
    </div>
    <div class="row" style="gap:0.5rem;flex-wrap:wrap;margin-top:0.75rem;">
      <button type="button" class="btn primary sm" id="share-card-download">Download PNG</button>
      <button type="button" class="btn sm" id="share-card-copy-wa">Copy WhatsApp text</button>
      <button type="button" class="btn ghost sm" id="share-card-native" hidden>Share</button>
    </div>
    <p class="muted mono-code" style="font-size:0.7rem;margin:0.5rem 0 0;word-break:break-all;">${escapeHtml(deepLink)}</p>
  </div>`;
}
