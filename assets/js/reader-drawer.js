/**
 * Collapsible Reader Context Drawer (Stage 3)
 * Pure rendering & helper module shared between desktop side panel
 * and mobile bottom sheet views. Zero fabricated content; preserves
 * stored sanskrit_devanagari, translations.en.word_by_word, and
 * shloka::<id> SM-2 SR persistence with explicit draft badges.
 */
import { escapeHtml } from './search.js';
import { buildClozeSegments, lookupWordGloss, tokenizeSanskritLine } from './study-tools.js';
import { ICONS } from './ui-icons.js';

export const CONTEXT_DRAWER_TABS = Object.freeze(['commentary', 'pyqs', 'gloss', 'recall']);

const DANDA_ONLY_RE = /^[।॥]+$/;
const DANDA_GLUE_MAX_WORD_LEN = 42;

/**
 * Wraps Devanagari danda tokens (। U+0964, ॥ U+0965) in isolated presentation
 * spans without altering stored text or splitting trailing visarga (ः U+0903)
 * out of its base syllable's shaping run (preventing U+25CC dotted circles on
 * WebKit/Android WebView/HarfBuzz).
 * Glues a short preceding word + optional space + danda via .skt-danda-group
 * so dandas never wrap onto orphan lines, while leaving ultra-long prose
 * compounds (>42 code units, e.g. AS.SU.18.24) free to wrap safely.
 */
export function renderSanskritLineHtml(lineText, verseId = '', { clickable = true } = {}) {
  const tokens = tokenizeSanskritLine(lineText);
  if (tokens.length === 0) return '';

  const renderWord = (text) =>
    clickable
      ? `<button type="button" class="skt-word" data-gloss-word="${escapeHtml(text)}" data-gloss-verse="${escapeHtml(verseId)}">${escapeHtml(text)}</button>`
      : escapeHtml(text);

  const out = [];
  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    if (DANDA_ONLY_RE.test(tok.text)) {
      out.push(`<span class="skt-danda">${escapeHtml(tok.text)}</span>`);
      continue;
    }

    if (tok.isWord && tok.text.length <= DANDA_GLUE_MAX_WORD_LEN) {
      const next = tokens[i + 1];
      const next2 = tokens[i + 2];
      if (next && DANDA_ONLY_RE.test(next.text)) {
        out.push(`<span class="skt-danda-group">${renderWord(tok.text)}<span class="skt-danda">${escapeHtml(next.text)}</span></span>`);
        i += 1;
        continue;
      }
      if (next && /^\s+$/.test(next.text) && !/[\r\n]/.test(next.text) && next2 && DANDA_ONLY_RE.test(next2.text)) {
        out.push(`<span class="skt-danda-group">${renderWord(tok.text)}${escapeHtml(next.text)}<span class="skt-danda">${escapeHtml(next2.text)}</span></span>`);
        i += 2;
        continue;
      }
    }

    out.push(tok.isWord ? renderWord(tok.text) : escapeHtml(tok.text));
  }
  return out.join('');
}

export function isolateDandaHtml(text) {
  return String(text ?? '')
    .split(/\r?\n/)
    .map((line) => renderSanskritLineHtml(line, '', { clickable: false }))
    .join('\n');
}

/**
 * Display-only compound spacing (v3.50.10 shirorekha fix).
 *
 * Long compounds render as one continuous headline rail running right up
 * to the visarga/danda. The stored IAST already marks compound boundaries
 * with hyphens (e.g. gulmodāvarta-ruk-klamāḥ), so we insert a thin space
 * (U+2009) at those boundaries in the *displayed* Devanagari only.
 * Stored sanskrit_devanagari is never mutated; copy/share still use it.
 *
 * Safety: spacing is applied only when the Devanagari line and the IAST
 * line align token-for-token exactly. Any mismatch (different edition,
 * prose, missing hyphens, unknown glyph) returns the line unchanged.
 * A boundary is never inserted before a combining mark (vowel sign,
 * virama, anusvara, visarga), so no syllable — visarga included — is
 * ever split out of its shaping run (no U+25CC dotted circles).
 */
const DEVA_INDEP_VOWELS = { 'अ': 'a', 'आ': 'ā', 'इ': 'i', 'ई': 'ī', 'उ': 'u', 'ऊ': 'ū', 'ऋ': 'ṛ', 'ॠ': 'ṝ', 'ऌ': 'ḷ', 'ॡ': 'ḹ', 'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au' };
const DEVA_CONSONANTS = { 'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'ṅ', 'च': 'c', 'छ': 'ch', 'ज': 'j', 'झ': 'jh', 'ञ': 'ñ', 'ट': 'ṭ', 'ठ': 'ṭh', 'ड': 'ḍ', 'ढ': 'ḍh', 'ण': 'ṇ', 'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n', 'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm', 'य': 'y', 'र': 'r', 'ल': 'l', 'व': 'v', 'श': 'ś', 'ष': 'ṣ', 'स': 's', 'ह': 'h', 'ळ': 'ḷ' };
const DEVA_VOWEL_SIGNS = { 'ा': 'ā', 'ि': 'i', 'ी': 'ī', 'ु': 'u', 'ू': 'ū', 'ृ': 'ṛ', 'ॄ': 'ṝ', 'ॢ': 'ḷ', 'ॣ': 'ḹ', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au' };
const DEVA_SIGNS = { 'ं': 'ṃ', 'ँ': 'ṃ', 'ः': 'ḥ', 'ऽ': '’' };
const DEVA_COMBINING_RE = /[\u0900-\u0903\u093a-\u094f\u0951-\u0957\u0962\u0963]/;

function devanagariTokens(line) {
  const tokens = [];
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (DEVA_INDEP_VOWELS[ch]) { tokens.push({ tok: DEVA_INDEP_VOWELS[ch], end: i + 1 }); continue; }
    if (ch === 'ॐ') { tokens.push({ tok: 'o', end: i + 1 }, { tok: 'ṃ', end: i + 1 }); continue; }
    if (DEVA_CONSONANTS[ch]) {
      const next = line[i + 1];
      if (next === '्') { tokens.push({ tok: DEVA_CONSONANTS[ch], end: i + 2 }); i += 1; }
      else if (DEVA_VOWEL_SIGNS[next]) {
        tokens.push({ tok: DEVA_CONSONANTS[ch], end: i + 1 }, { tok: DEVA_VOWEL_SIGNS[next], end: i + 2 });
        i += 1;
      } else {
        tokens.push({ tok: DEVA_CONSONANTS[ch], end: i + 1 }, { tok: 'a', end: i + 1 });
      }
      continue;
    }
    if (DEVA_SIGNS[ch]) { tokens.push({ tok: DEVA_SIGNS[ch], end: i + 1 }); continue; }
    if (/[\s।॥,.;:!?()[\]{}"“”0-9०-९\-–—/]/.test(ch)) continue;
    return null; // unknown glyph: do not guess
  }
  return tokens;
}

const IAST_DIGRAPHS = ['kh', 'gh', 'ch', 'jh', 'ṭh', 'ḍh', 'th', 'dh', 'ph', 'bh', 'ai', 'au'];
const IAST_SINGLES = new Set('aāiīuūṛṝḷḹeoṅñṭḍṇśṣḥṃkgcjṭtdnpbmyrlvsh’'.split(''));

function iastTokens(line) {
  const s = String(line).replace(/ṁ/g, 'ṃ').replace(/['`]/g, '’').toLowerCase();
  const tokens = [];
  const boundaries = [];
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === '-') { boundaries.push(tokens.length); continue; }
    if (/[\s।॥|,. ;:!?()[\]{}"“”0-9–—/]/.test(ch)) continue;
    const pair = s.slice(i, i + 2);
    if (IAST_DIGRAPHS.includes(pair)) { tokens.push(pair); i += 1; continue; }
    if (IAST_SINGLES.has(ch)) { tokens.push(ch); continue; }
    return null;
  }
  return { tokens, boundaries };
}

export function spaceCompoundBoundaries(devanagariLine, iastLine) {
  const dev = String(devanagariLine ?? '');
  if (!dev || !iastLine || !String(iastLine).includes('-')) return dev;
  const devToks = devanagariTokens(dev);
  const iast = iastTokens(iastLine);
  if (!devToks || !iast || devToks.length !== iast.tokens.length) return dev;
  for (let i = 0; i < devToks.length; i++) {
    if (devToks[i].tok !== iast.tokens[i]) return dev;
  }
  const insertAt = [];
  for (const b of iast.boundaries) {
    if (b <= 0 || b >= devToks.length) continue;
    const idx = devToks[b - 1].end;
    if (idx <= 0 || idx >= dev.length) continue;
    // Boundary inside one grapheme (e.g. dṛṣṭy-agni, where the IAST 'a'
    // is the inherent vowel of य in दृष्ट्यग्नि): inserting here would
    // visually eat that vowel (अग्नि -> ग्नि). Skip this boundary.
    if (devToks[b] && devToks[b].end === idx) continue;
    if (/\s/.test(dev[idx - 1]) || /\s/.test(dev[idx])) continue;
    if (DEVA_COMBINING_RE.test(dev[idx])) continue; // never split a syllable/visarga
    if ('।॥'.includes(dev[idx])) continue;
    if (!insertAt.includes(idx)) insertAt.push(idx);
  }
  if (insertAt.length === 0) return dev;
  insertAt.sort((a, b) => b - a);
  let out = dev;
  for (const idx of insertAt) out = `${out.slice(0, idx)}\u2009${out.slice(idx)}`;
  return out;
}

const TAB_LABELS = Object.freeze({
  commentary: 'Commentary',
  pyqs: 'Linked PYQs',
  gloss: 'Word Gloss',
  recall: 'Recall',
});

export function getContextTabLabel(tab) {
  return TAB_LABELS[tab] || 'Commentary';
}

export function normalizeContextTab(tab) {
  return CONTEXT_DRAWER_TABS.includes(tab) ? tab : 'commentary';
}

/**
 * Optional, additive cross-text relationships projection.
 * Returns [] when absent; defaults status to "draft" and never
 * auto-promotes unreviewed items to "verified".
 */
export function normalizeRelationships(shloka) {
  if (!Array.isArray(shloka?.relationships) || shloka.relationships.length === 0) {
    return [];
  }
  return shloka.relationships
    .filter((rel) => rel && typeof rel.target_ref === 'string' && rel.target_ref.trim())
    .map((rel) => ({
      type: String(rel.type || 'parallel'),
      target_ref: rel.target_ref.trim(),
      direction: rel.direction ? String(rel.direction) : 'bidirectional',
      status: ['draft', 'reviewed', 'verified'].includes(rel.status) ? rel.status : 'draft',
      basis: typeof rel.basis === 'string' && rel.basis.trim() ? rel.basis.trim() : null,
      source_ref: typeof rel.source_ref === 'string' && rel.source_ref.trim() ? rel.source_ref.trim() : null,
    }));
}

export function findLinkedPyqsForVerse(verseId, questions) {
  if (!verseId || !Array.isArray(questions) || questions.length === 0) return [];
  const seen = new Set();
  const out = [];
  for (const q of questions) {
    if (!q || !Array.isArray(q.shloka_refs)) continue;
    if (!q.shloka_refs.includes(verseId)) continue;
    if (seen.has(q.id)) continue;
    seen.add(q.id);
    out.push(q);
  }
  return out;
}

function renderRelationshipsHtml(shloka) {
  const rels = normalizeRelationships(shloka);
  if (rels.length === 0) return '';
  return `<section class="ctx-section" aria-label="Cross-text relationships">
    <div class="ctx-section-head">
      <span>Relationships (${rels.length})</span>
      <span class="badge draft">optional</span>
    </div>
    <ul class="ctx-rel-list">
      ${rels
        .map(
          (r) => `<li class="ctx-rel-item">
            <div class="row" style="gap:0.35rem;flex-wrap:wrap;">
              <span class="mono-code">${escapeHtml(r.type)}</span>
              <strong class="mono-code">${escapeHtml(r.target_ref)}</strong>
              <span class="badge ${r.status === 'verified' ? 'verified' : 'draft'}">${escapeHtml(r.status)}</span>
            </div>
            ${r.basis ? `<div class="ctx-meta">${escapeHtml(r.basis)}</div>` : ''}
          </li>`
        )
        .join('')}
    </ul>
  </section>`;
}

function renderCommentaryTab({ shloka, commentaryRecords, showTransliteration }) {
  const records = Array.isArray(commentaryRecords)
    ? commentaryRecords.filter((r) => Array.isArray(r.verse_refs) && r.verse_refs.includes(shloka.id))
    : [];
  const body = records.length
    ? records
        .map(
          (r) => `<article class="ctx-card">
            <div class="ctx-card-head">
              <strong>${escapeHtml(r.commentator)}</strong>
              <span class="ctx-meta">${escapeHtml(r.work || '')}</span>
              <span class="badge draft">${escapeHtml(r.verification_status || 'draft')}</span>
              <button type="button" class="icon-btn verse-info-btn" data-ctx-tika-info="${escapeHtml(r.id)}" aria-label="Details, source and status for ${escapeHtml(r.commentator)} tika">${ICONS.more}</button>
            </div>
            <div lang="sa" class="ctx-sanskrit">${isolateDandaHtml(r.text_devanagari || '')}</div>
            ${showTransliteration && r.text_iast ? `<div class="shloka-translit ctx-iast" data-iast="tika" lang="sa-Latn">${escapeHtml(r.text_iast)}</div>` : ''}
          </article>`
        )
        .join('')
    : `<p class="ctx-empty">No commentary (ṭīkā) bundled for <code>${escapeHtml(shloka.id)}</code> yet. Commentary layer remains <strong>draft</strong> and separate from <em>mūla</em> totals.</p>`;

  return `${body}${renderRelationshipsHtml(shloka)}`;
}

function renderPyqsTab({ shloka, chapter, linkedPyqs, pyqStatus }) {
  let body = '';
  if (pyqStatus === 'loading') {
    body = `<p class="ctx-empty">Loading linked PYQs from offline Q-Bank…</p>`;
  } else if (pyqStatus === 'error') {
    body = `<p class="ctx-empty">Q-Bank unavailable offline right now. Cache Q-Bank from <em>You → Offline Packs</em> or open the chapter micro-quiz below.</p>`;
  } else if (!linkedPyqs || linkedPyqs.length === 0) {
    body = `<p class="ctx-empty">No PYQs are currently linked directly to <code>${escapeHtml(shloka.id)}</code> (precision-first linking; unlinked does not mean unimportant).</p>`;
  } else {
    body = linkedPyqs
      .map((q) => {
        const st = q.status || 'draft';
        const track = Array.isArray(q.exam_tracks) && q.exam_tracks.length ? q.exam_tracks.join(' / ') : '';
        const meta = [track, q.year ? String(q.year) : 'Undated'].filter(Boolean).join(' · ');
        return `<article class="ctx-card">
          <div class="ctx-card-head">
            <span class="mono-code">${escapeHtml(q.id)}</span>
            <span class="badge draft">${escapeHtml(st)}</span>
          </div>
          <p class="ctx-pyq-prompt">${escapeHtml(q.prompt || '')}</p>
          <div class="ctx-meta">${escapeHtml(meta)}</div>
        </article>`;
      })
      .join('');
  }

  const quizBtn = `<div class="ctx-actions">
    <button type="button" class="btn primary sm" data-ctx-open-quiz="${escapeHtml(shloka.id)}">Open Chapter Micro-Quiz (${escapeHtml(chapter?.title_en || `Ch. ${chapter?.adhyaya || ''}`)})</button>
  </div>`;
  return `${body}${quizBtn}${renderRelationshipsHtml(shloka)}`;
}

function renderGlossTab({ shloka, chapter, glossIndex, glossQuery }) {
  const en = shloka?.translations?.en || null;
  const wbw = Array.isArray(en?.word_by_word) ? en.word_by_word : [];
  const driftStatus = en?.drift_status || 'none';
  const driftNote = en?.drift_note || '';
  const query = typeof glossQuery === 'string' ? glossQuery.trim() : '';

  const driftBanner =
    driftStatus === 'major_drift'
      ? `<div class="ctx-drift-note" role="note">
           <span class="badge draft">draft · major_drift</span>
           <span>Stored translation/gloss flagged against current mūla${driftNote ? `: ${escapeHtml(driftNote)}` : ''}.</span>
         </div>`
      : '';

  const wbwHtml = wbw.length
    ? `<section class="ctx-section">
         <div class="ctx-section-head">
           <span>Verse word-by-word (${wbw.length})</span>
           <span class="badge draft">${escapeHtml(en?.verification_status || 'draft')}</span>
         </div>
         <div class="gloss-list">
           ${wbw
             .map(
               (w) => `<div class="gloss-item">
                 <div class="gloss-term">${escapeHtml(w.term)}</div>
                 <p class="gloss-def">${escapeHtml(w.gloss)}</p>
               </div>`
             )
             .join('')}
         </div>
       </section>`
    : `<div class="gloss-unlisted">
         <span class="badge draft">Draft / Unlisted gloss</span>
         <p style="margin:0.4rem 0 0;">No <code>translations.en.word_by_word</code> entries are bundled for <code>${escapeHtml(shloka.id)}</code>. Definitions are never auto-invented.</p>
       </div>`;

  let lookupHtml = '';
  if (query) {
    const res = lookupWordGloss(query, glossIndex, { preferredRef: shloka.id });
    lookupHtml = res.found
      ? `<div class="gloss-list">
           ${res.matches
             .map(
               (m) => `<div class="gloss-item">
                 <div class="gloss-term">${escapeHtml(m.term)}</div>
                 <p class="gloss-def">${escapeHtml(m.gloss)}</p>
                 <div class="gloss-meta">${escapeHtml(m.sourceRef)} · ${escapeHtml(m.verificationStatus || 'draft')}</div>
               </div>`
             )
             .join('')}
         </div>`
      : `<div class="gloss-unlisted" style="margin-top:0.5rem;"><strong>Draft / Unlisted gloss</strong> for <em>${escapeHtml(query)}</em> in ${escapeHtml(chapter?.title_en || 'this chapter')}.</div>`;
  }

  return `${driftBanner}${wbwHtml}
    <section class="ctx-section">
      <label for="ctx-gloss-input" class="ctx-section-head" style="display:block;margin-bottom:0.35rem;">Search chapter glosses</label>
      <div class="row" style="gap:0.4rem;">
        <input id="ctx-gloss-input" class="input" type="search" value="${escapeHtml(query)}" placeholder="Type a Sanskrit or IAST word…" autocomplete="off" />
        <button type="button" class="btn sm" id="btn-ctx-gloss-find">Lookup</button>
      </div>
      ${lookupHtml}
    </section>`;
}

function renderRecallTab({ shloka, usePadaBreaks, recallRevealed, srRecord }) {
  const plan = buildClozeSegments(shloka, { usePadaBreaks });
  const textHtml =
    plan.mode === 'lines'
      ? `<div class="shloka-sanskrit ctx-sanskrit" lang="sa">${plan.segments
          .map((seg) => {
            if (!seg.masked) return `<span class="cloze-line">${isolateDandaHtml(seg.text)}</span>`;
            const shown = Boolean(recallRevealed);
            return `<button type="button" class="cloze-seg cloze-line ${shown ? 'revealed' : 'masked'}" data-ctx-recall-toggle="${escapeHtml(shloka.id)}" aria-expanded="${shown}" aria-label="${shown ? 'Hide masked line' : 'Tap to reveal masked line'}">${isolateDandaHtml(seg.text)}</button>`;
          })
          .join('')}</div>`
      : `<div class="shloka-sanskrit ctx-sanskrit" lang="sa">${plan.segments
          .map((seg) => {
            if (!seg.masked) return isolateDandaHtml(seg.text);
            const shown = Boolean(recallRevealed);
            return `<button type="button" class="cloze-seg ${shown ? 'revealed' : 'masked'}" data-ctx-recall-toggle="${escapeHtml(shloka.id)}" aria-expanded="${shown}" aria-label="${shown ? 'Hide masked word' : 'Tap to reveal masked word'}">${isolateDandaHtml(seg.text)}</button>`;
          })
          .join(' ')}</div>`;

  const srSummary = srRecord
    ? `<span class="mono-code">reps ${Number(srRecord.reps || 0)} · ${Number(srRecord.interval_days || 0)}d · q${Number(srRecord.last_quality || 0)}</span>`
    : `<span class="ctx-meta">Not reviewed yet (<code>shloka::${escapeHtml(shloka.id)}</code>)</span>`;

  const lastQ = srRecord ? Number(srRecord.last_quality) : null;
  return `<div class="recall-bar" data-ctx-recall-bar="${escapeHtml(shloka.id)}">
    <div class="recall-bar-head">
      <span class="row" style="gap:0.4rem;">
        <span class="badge draft">${escapeHtml(shloka.verification_status || 'draft')}</span>
        ${srSummary}
      </span>
      <button type="button" class="btn sm ${recallRevealed ? '' : 'primary'}" data-ctx-recall-toggle="${escapeHtml(shloka.id)}" aria-expanded="${Boolean(recallRevealed)}">${recallRevealed ? 'Hide' : 'Reveal'}</button>
    </div>
    ${textHtml}
    <div class="recall-ratings" role="group" aria-label="Context drawer recall rating">
      <button type="button" class="btn sm ${lastQ === 2 ? 'primary' : ''}" data-ctx-sr-q="2" data-id="${escapeHtml(shloka.id)}">Wrong (2)</button>
      <button type="button" class="btn sm ${lastQ === 3 ? 'primary' : ''}" data-ctx-sr-q="3" data-id="${escapeHtml(shloka.id)}">Guess (3)</button>
      <button type="button" class="btn sm ${lastQ === 4 ? 'primary' : ''}" data-ctx-sr-q="4" data-id="${escapeHtml(shloka.id)}">Good (4)</button>
      <button type="button" class="btn sm ${lastQ === 5 ? 'primary' : ''}" data-ctx-sr-q="5" data-id="${escapeHtml(shloka.id)}">Easy (5)</button>
    </div>
  </div>`;
}

export function renderContextDrawerInnerHtml({
  shloka,
  chapter = null,
  activeTab = 'commentary',
  commentaryRecords = [],
  linkedPyqs = [],
  pyqStatus = 'idle',
  showTransliteration = false,
  usePadaBreaks = false,
  recallRevealed = false,
  srRecord = null,
  glossIndex = null,
  glossQuery = '',
} = {}) {
  const tab = normalizeContextTab(activeTab);
  if (!shloka) {
    return `<div class="ctx-drawer-head">
      <strong id="ctx-drawer-title">Verse Context</strong>
      <button type="button" class="icon-btn" id="btn-ctx-close" aria-label="Close context drawer">×</button>
    </div>
    <div class="ctx-drawer-body"><p class="ctx-empty">Select a verse to inspect commentary, linked PYQs, word glosses, and recall.</p></div>`;
  }

  const tikaCount = Array.isArray(commentaryRecords)
    ? commentaryRecords.filter((r) => Array.isArray(r.verse_refs) && r.verse_refs.includes(shloka.id)).length
    : 0;
  const pyqCount = Array.isArray(linkedPyqs) ? linkedPyqs.length : 0;
  const wbwCount = Array.isArray(shloka?.translations?.en?.word_by_word)
    ? shloka.translations.en.word_by_word.length
    : 0;

  const counts = {
    commentary: tikaCount,
    pyqs: pyqCount,
    gloss: wbwCount,
    recall: 0,
  };

  let panelHtml = '';
  if (tab === 'pyqs') {
    panelHtml = renderPyqsTab({ shloka, chapter, linkedPyqs, pyqStatus });
  } else if (tab === 'gloss') {
    panelHtml = renderGlossTab({ shloka, chapter, glossIndex, glossQuery });
  } else if (tab === 'recall') {
    panelHtml = renderRecallTab({ shloka, usePadaBreaks, recallRevealed, srRecord });
  } else {
    panelHtml = renderCommentaryTab({ shloka, commentaryRecords, showTransliteration });
  }

  const tabsHtml = CONTEXT_DRAWER_TABS.map((t) => {
    const selected = t === tab;
    const count = counts[t];
    return `<button type="button" role="tab" class="ctx-tab ${selected ? 'active' : ''}" id="ctx-tab-${t}" data-ctx-tab="${t}" aria-selected="${selected}" aria-controls="ctx-panel-${t}">${escapeHtml(getContextTabLabel(t))}${count ? ` (${count})` : ''}</button>`;
  }).join('');

  return `<div class="ctx-drawer-grabber" aria-hidden="true"></div>
    <div class="ctx-drawer-head">
      <div class="row" style="gap:0.45rem;min-width:0;">
        <strong id="ctx-drawer-title" class="mono-code" data-ctx-verse-ref="${escapeHtml(shloka.id)}">${escapeHtml(shloka.id)}</strong>
        <span class="badge draft">${escapeHtml(shloka.verification_status || 'draft')}</span>
      </div>
      <button type="button" class="icon-btn" id="btn-ctx-close" aria-label="Close context drawer">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
          <path d="M18 6 6 18M6 6l12 12"/>
        </svg>
      </button>
    </div>
    <div class="ctx-tablist" role="tablist" aria-label="Verse context tabs">${tabsHtml}</div>
    <div class="ctx-drawer-body" id="ctx-panel-${tab}" role="tabpanel" aria-labelledby="ctx-tab-${tab}">
      ${panelHtml}
    </div>
    <div class="ctx-drawer-foot">
      <button type="button" class="ctx-foot-link" data-ctx-flag-shloka="${escapeHtml(shloka.id)}">Flag śloka</button>
      <a class="ctx-foot-link" href="#university-pyq" data-ctx-open-university-pyq="1">University PYQs</a>
      <a class="ctx-foot-link" href="#about" data-ctx-open-about="1">About &amp; Contact</a>
      <a class="ctx-dravya-link" href="#dravya" data-ctx-open-dravya="1">Dravya Index <span class="badge draft">pilot</span></a>
    </div>`;
}
