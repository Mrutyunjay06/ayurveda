/**
 * Offline-First University PYQ Browser View (#university-pyq and #/university-pyq)
 *
 * Cleanly separated from competitive MCQ Q-Bank (data/qbank/).
 * - Loads data/university-pyq/manifest.json, per-university university.json
 *   shards, and any listed paper JSONs with graceful offline fallback.
 * - Zero external network requests during normal rendering.
 * - Never renders verbatim question bodies for indexed_only or restricted papers.
 * - Reuses canonical subject_id/topic_tags from data/schema/topic-taxonomy.json
 *   and pointer-only deep-links (#/read/... and #dravya/<slug>).
 * - Preserves browser history for back/forward navigation.
 */
import { escapeHtml } from './search.js';

export const UNIVERSITY_PYQ_TABS = Object.freeze(['year-wise', 'subject-wise', 'comparison']);
export const UNIVERSITY_PYQ_QUESTION_TYPES = Object.freeze([
  'long_answer',
  'short_answer',
  'short_note',
  'objective',
]);

const TAB_LABELS = Object.freeze({
  'year-wise': 'Year-wise Papers',
  'subject-wise': 'Subject-wise Questions',
  comparison: 'University-wise Comparison',
});

const QTYPE_LABELS = Object.freeze({
  long_answer: 'Long Answer',
  short_answer: 'Short Answer',
  short_note: 'Short Note',
  objective: 'Objective',
});

const CODE_TO_GRANTHA = Object.freeze({
  CS: { id: 'charaka', sthanas: { SU: 'sutrasthana', NI: 'nidanasthana', VI: 'vimanasthana', SA: 'sharirasthana', IN: 'indriyasthana', CI: 'chikitsasthana', KA: 'kalpasthana', SI: 'siddhisthana' } },
  SS: { id: 'sushruta', sthanas: { SU: 'sutrasthana', NI: 'nidanasthana', SA: 'sharirasthana', CI: 'chikitsasthana', KA: 'kalpasthana', UT: 'uttaratantra' } },
  AH: { id: 'ashtanga-hridaya', sthanas: { SU: 'sutrasthana', SA: 'sharirasthana', NI: 'nidanasthana', CI: 'chikitsasthana', KS: 'kalpasiddhisthana', UT: 'uttarasthana' } },
  AS: { id: 'ashtanga-sangraha', sthanas: { SU: 'sutrasthana', SA: 'sharirasthana', NI: 'nidanasthana', CI: 'chikitsasthana', KA: 'kalpasthana', UT: 'uttarasthana' } },
  MN: { id: 'madhava-nidana', sthanas: { NI: 'nidanasthana' } },
  SH: { id: 'sharangadhara', sthanas: { PU: 'purvakhanda', MA: 'madhyamakhanda', UT: 'uttarakhanda' } },
  BH: { id: 'bhela', sthanas: { SU: 'sutrasthana', NI: 'nidanasthana', VI: 'vimanasthana', SA: 'sharirasthana', IN: 'indriyasthana', CI: 'chikitsasthana', KA: 'kalpasthana', SI: 'siddhisthana' } },
  KS: { id: 'kashyapa', sthanas: { SU: 'sutrasthana', VI: 'vimanasthana', SA: 'sharirasthana', IN: 'indriyasthana', CI: 'chikitsasthana', SI: 'siddhisthana', KA: 'kalpasthana', KH: 'khilasthana' } },
  HA: { id: 'harita', sthanas: { PR: 'prathamasthana', DV: 'dvitiyasthana', TR: 'tritiyasthana', SU: 'chaturthasthana', KA: 'panchamasthana', SA: 'shashthasthana' } },
  BP: { id: 'bhavaprakasha', sthanas: { PU: 'purvakhanda', NI: 'nighantu', PA: 'paribhasha', MA: 'madhyakhanda', UT: 'uttarakhanda' } },
  CD: { id: 'chakradatta', sthanas: { AD: 'adhikara' } },
  SY: { id: 'siddhayoga', sthanas: { AD: 'adhikara' } },
  RR: { id: 'rasa-ratna-samuccaya', sthanas: { AD: 'adhikara' } },
  RA: { id: 'rasarnava', sthanas: { PA: 'patala' } },
  RK: { id: 'rasaratnakara', sthanas: { RA: 'rasakhanda', VA: 'vadakhanda', UP: 'upadesha' } },
  RH: { id: 'rasa-hridaya-tantra', sthanas: { AV: 'avabodha' } },
  KK: { id: 'kalyanakaraka', sthanas: { PA: 'pariccheda' } },
  AY: { id: 'ayurvedasutram', sthanas: { SU: 'sutra' } },
  RN: { id: 'raja-nighantu', sthanas: { VA: 'nighantu' } },
  DN: { id: 'dhanvantari-nighantu', sthanas: { VA: 'nighantu' } },
  MP: { id: 'madanapala-nighantu', sthanas: { VA: 'nighantu' } },
  AN: { id: 'ashtanga-nighantu', sthanas: { VA: 'nighantu' } },
});

export function createEmptyFilters(university = '') {
  return {
    university: String(university || ''),
    course: '',
    professional_year: '',
    curriculum_scheme: '',
    subject_id: '',
    year: '',
    paper_no: '',
    question_type: '',
  };
}

export function parseUniversityPyqHash(hash) {
  const raw = String(hash || '').replace(/^#\/?/, '');
  const parts = raw.split('/').filter(Boolean);
  if (parts[0] !== 'university-pyq') return null;
  if (parts.length === 1) return { view: 'university-pyq', universityId: null };
  if (parts.length === 2) {
    const id = decodeURIComponent(parts[1]).trim().toLowerCase();
    if (/^[a-z0-9-]+$/.test(id)) return { view: 'university-pyq', universityId: id };
  }
  return null;
}

export function buildSamhitaReaderHref(ref, appManifest = null) {
  const m = String(ref || '').trim().match(/^([A-Z]{2,3})\.([A-Z]{2,3})\.(\d+)\.([A-Za-z0-9-]+)$/);
  if (!m) return null;
  const [, gCode, sCode, adhyaya] = m;

  let granthaId = null;
  let sthanaId = null;

  if (appManifest && Array.isArray(appManifest.granthas)) {
    const g = appManifest.granthas.find((item) => item.code === gCode);
    const s = g?.sthanas?.find((item) => item.code === sCode);
    if (g && s) {
      granthaId = g.id;
      sthanaId = s.id;
    }
  }
  if (!granthaId || !sthanaId) {
    const mapped = CODE_TO_GRANTHA[gCode];
    if (mapped && mapped.sthanas[sCode]) {
      granthaId = mapped.id;
      sthanaId = mapped.sthanas[sCode];
    }
  }
  if (!granthaId || !sthanaId) return null;
  return `#/read/${encodeURIComponent(granthaId)}/${encodeURIComponent(sthanaId)}/${encodeURIComponent(adhyaya)}/${encodeURIComponent(String(ref).trim())}`;
}

export function formatSubjectLabel(subjectId) {
  return String(subjectId || '')
    .split('-')
    .filter(Boolean)
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join(' ');
}

function normalizePaperYearKey(paper) {
  return `${paper?.year ?? ''}`;
}

function paperMatchesMetaFilters(paper, filters = {}) {
  if (!paper) return false;
  if (filters.university && paper.university_id !== filters.university) return false;
  if (filters.course && String(paper.course || '') !== filters.course) return false;
  if (filters.professional_year && String(paper.professional_year || '') !== filters.professional_year) return false;
  if (filters.curriculum_scheme && String(paper.curriculum_scheme || '') !== filters.curriculum_scheme) return false;
  if (filters.subject_id && String(paper.subject_id || '') !== filters.subject_id) return false;
  if (filters.year && normalizePaperYearKey(paper) !== String(filters.year)) return false;
  if (filters.paper_no && String(paper.paper_no ?? '') !== String(filters.paper_no)) return false;
  return true;
}

export function getVisibleQuestionsForPaper(paper, filters = {}) {
  // STRICT GUARDRAIL: never expose verbatim question bodies for indexed_only or restricted papers.
  if (!paper || paper.reuse_status !== 'permitted_bundle') return [];
  const qs = Array.isArray(paper.questions) ? paper.questions : [];
  if (!filters.question_type) return qs;
  return qs.filter((q) => q && q.question_type === filters.question_type);
}

export function filterUniversityPapers(papers = [], filters = {}) {
  return (Array.isArray(papers) ? papers : []).filter((paper) => {
    if (!paperMatchesMetaFilters(paper, filters)) return false;
    if (filters.question_type) {
      if (paper.reuse_status !== 'permitted_bundle') return false;
      return getVisibleQuestionsForPaper(paper, filters).length > 0;
    }
    return true;
  });
}

export function filterUniversityQuestions(papers = [], filters = {}) {
  const out = [];
  for (const paper of filterUniversityPapers(papers, filters)) {
    if (paper.reuse_status !== 'permitted_bundle') continue;
    for (const q of getVisibleQuestionsForPaper(paper, filters)) {
      out.push({ paper, question: q });
    }
  }
  return out;
}

export function computeComparisonRows(universities = [], papers = [], filters = {}) {
  const unis = (Array.isArray(universities) ? universities : []).filter(
    (u) => !filters.university || u.university_id === filters.university
  );
  return unis.map((u) => {
    const uniPapers = filterUniversityPapers(papers, { ...filters, university: u.university_id });
    const schemeSet = new Set(Array.isArray(u.curriculum_schemes) ? u.curriculum_schemes : []);
    const courseSet = new Set(Array.isArray(u.courses) ? u.courses : []);
    const marksByType = {
      long_answer: 0,
      short_answer: 0,
      short_note: 0,
      objective: 0,
    };
    let permittedCount = 0;
    let indexedOnlyCount = 0;
    let restrictedCount = 0;
    let questionCount = 0;
    let totalMarks = 0;
    let verifiedCount = 0;

    for (const p of uniPapers) {
      if (p.curriculum_scheme) schemeSet.add(p.curriculum_scheme);
      if (p.course) courseSet.add(p.course);
      if (p.reuse_status === 'permitted_bundle') permittedCount += 1;
      else if (p.reuse_status === 'restricted') restrictedCount += 1;
      else indexedOnlyCount += 1;

      if (p.source_verification_status === 'verified' || p.transcription_status === 'verified') {
        verifiedCount += 1;
      }

      if (p.reuse_status === 'permitted_bundle') {
        const qs = getVisibleQuestionsForPaper(p, filters);
        questionCount += qs.length;
        for (const q of qs) {
          const m = typeof q.marks === 'number' && !Number.isNaN(q.marks) ? q.marks : 0;
          totalMarks += m;
          if (q.question_type in marksByType) marksByType[q.question_type] += m;
        }
      }
    }

    return {
      university_id: u.university_id,
      name: u.name || u.university_id.toUpperCase(),
      state: u.state || '',
      reuse_status: u.reuse_status || 'indexed_only',
      source_verification_status: u.source_verification_status || 'draft',
      courses: [...courseSet],
      curriculum_schemes: [...schemeSet],
      paper_count: uniPapers.length,
      permitted_count: permittedCount,
      indexed_only_count: indexedOnlyCount,
      restricted_count: restrictedCount,
      question_count: questionCount,
      total_marks: totalMarks,
      marks_by_type: marksByType,
      verified_count: verifiedCount,
    };
  });
}

function collectFilterOptions({ universities = [], papers = [], taxonomy = null }) {
  const courses = new Set();
  const profYears = new Set();
  const schemes = new Set();
  const subjects = new Set(Object.keys(taxonomy?.families || {}));
  const years = new Set();
  const paperNos = new Set();

  for (const u of universities) {
    for (const c of u.courses || []) courses.add(String(c));
    for (const sc of u.curriculum_schemes || []) schemes.add(String(sc));
  }
  for (const p of papers) {
    if (p.course) courses.add(String(p.course));
    if (p.professional_year) profYears.add(String(p.professional_year));
    if (p.curriculum_scheme) schemes.add(String(p.curriculum_scheme));
    if (p.subject_id) subjects.add(String(p.subject_id));
    if (p.year !== undefined && p.year !== null) years.add(String(p.year));
    if (p.paper_no !== undefined && p.paper_no !== null) paperNos.add(String(p.paper_no));
  }

  return {
    universities: universities.map((u) => ({ value: u.university_id, label: u.name || u.university_id.toUpperCase() })),
    courses: [...courses].sort(),
    profYears: [...profYears].sort(),
    schemes: [...schemes].sort(),
    subjects: [...subjects].sort(),
    years: [...years].sort((a, b) => Number(b) - Number(a)),
    paperNos: [...paperNos].sort((a, b) => String(a).localeCompare(String(b), undefined, { numeric: true })),
  };
}

function renderStatusBadge(label, status) {
  const st = String(status || 'draft');
  return `<span class="badge ${st === 'verified' ? 'verified' : 'draft'}">${escapeHtml(label)}: ${escapeHtml(st)}</span>`;
}

function renderQuestionCardHtml(q, paper, appManifest) {
  const samhitaLinks = (Array.isArray(q.samhita_refs) ? q.samhita_refs : [])
    .map((ref) => {
      const href = buildSamhitaReaderHref(ref, appManifest);
      return href
        ? `<a class="mono-code upq-ref-link" href="${escapeHtml(href)}">${escapeHtml(ref)}</a>`
        : `<span class="mono-code upq-pill">${escapeHtml(ref)}</span>`;
    })
    .join(' ');

  const dravyaLinks = (Array.isArray(q.dravya_slugs) ? q.dravya_slugs : [])
    .map((slug) => `<a class="mono-code upq-ref-link" href="#dravya/${escapeHtml(encodeURIComponent(slug))}">dravya:${escapeHtml(slug)}</a>`)
    .join(' ');

  const topicPills = (Array.isArray(q.topic_tags) ? q.topic_tags : [])
    .map((t) => `<span class="upq-pill">${escapeHtml(t)}</span>`)
    .join(' ');

  return `<article class="upq-question-card">
    <div class="upq-question-head">
      <div class="upq-meta-row">
        <strong>Q.${escapeHtml(String(q.q_no))}</strong>
        ${q.section ? `<span class="upq-pill">${escapeHtml(q.section)}</span>` : ''}
        ${q.choice_group ? `<span class="upq-pill">choice: ${escapeHtml(q.choice_group)}</span>` : ''}
        <span class="upq-pill">${escapeHtml(QTYPE_LABELS[q.question_type] || q.question_type)}</span>
      </div>
      <div class="upq-meta-row">
        ${q.marks !== null && q.marks !== undefined ? `<span class="mono-code">${escapeHtml(String(q.marks))} marks</span>` : ''}
        ${q.source_page !== null && q.source_page !== undefined ? `<span class="ctx-meta">p. ${escapeHtml(String(q.source_page))}</span>` : ''}
      </div>
    </div>
    <p class="upq-prompt">${escapeHtml(q.prompt_text || '')}</p>
    ${paper ? `<div class="ctx-meta">${escapeHtml(paper.university_id.toUpperCase())} · ${escapeHtml(paper.course)} ${escapeHtml(paper.professional_year)} · ${escapeHtml(paper.curriculum_scheme)} · ${escapeHtml(formatSubjectLabel(paper.subject_id))} · ${escapeHtml(String(paper.year))} ${escapeHtml(paper.session)} · Paper ${escapeHtml(String(paper.paper_no))}</div>` : ''}
    ${topicPills || samhitaLinks || dravyaLinks ? `<div class="upq-pointer-row">${topicPills} ${samhitaLinks} ${dravyaLinks}</div>` : ''}
  </article>`;
}

function renderPaperCardHtml(paper, filters, appManifest) {
  const isPermitted = paper.reuse_status === 'permitted_bundle';
  const visibleQuestions = isPermitted ? getVisibleQuestionsForPaper(paper, filters) : [];

  const bodyHtml = isPermitted
    ? visibleQuestions.length > 0
      ? `<div class="upq-question-list">${visibleQuestions.map((q) => renderQuestionCardHtml(q, null, appManifest)).join('')}</div>`
      : `<p class="ctx-empty">No questions in this paper match the active filters.</p>`
    : `<p class="upq-reuse-guard" role="note">Metadata indexed only — verbatim question bodies are omitted (<code>reuse_status: ${escapeHtml(paper.reuse_status)}</code>).</p>`;

  return `<article class="upq-paper-card" data-paper-id="${escapeHtml(paper.paper_id)}">
    <div class="upq-paper-head">
      <div>
        <h3 class="upq-paper-title">${escapeHtml(paper.university_id.toUpperCase())} · ${escapeHtml(formatSubjectLabel(paper.subject_id))} — Paper ${escapeHtml(String(paper.paper_no))}</h3>
        <div class="ctx-meta">${escapeHtml(paper.course)} · Prof ${escapeHtml(paper.professional_year)} · ${escapeHtml(paper.curriculum_scheme)} · ${escapeHtml(String(paper.year))} ${escapeHtml(paper.session)}${paper.total_marks !== undefined && paper.total_marks !== null ? ` · ${escapeHtml(String(paper.total_marks))} marks` : ''}</div>
      </div>
      <div class="upq-badge-group">
        <span class="badge draft">${escapeHtml(paper.reuse_status)}</span>
        ${renderStatusBadge('source', paper.source_verification_status)}
        ${renderStatusBadge('text', paper.transcription_status)}
      </div>
    </div>
    ${paper.source_url_or_ref ? `<div class="ctx-meta">Source ref: <span class="mono-code">${escapeHtml(paper.source_url_or_ref)}</span></div>` : ''}
    ${bodyHtml}
  </article>`;
}

function renderYearWisePanelHtml(papers, universities, filters, appManifest) {
  const filtered = filterUniversityPapers(papers, filters).sort((a, b) => {
    if (b.year !== a.year) return b.year - a.year;
    return (
      String(a.university_id).localeCompare(String(b.university_id)) ||
      String(a.course).localeCompare(String(b.course)) ||
      String(a.professional_year).localeCompare(String(b.professional_year)) ||
      String(a.session).localeCompare(String(b.session)) ||
      String(a.subject_id).localeCompare(String(b.subject_id)) ||
      String(a.paper_no).localeCompare(String(b.paper_no), undefined, { numeric: true })
    );
  });

  if (filtered.length === 0) {
    if (papers.length === 0) {
      const uniNames = universities.map((u) => `${u.name || u.university_id.toUpperCase()} (${(u.courses || []).join(', ') || 'BAMS'})`).join(', ');
      return `<div class="upq-empty-state" role="status">
        <h3>Pilot Skeleton Ready — 0 Papers Bundled</h3>
        <p class="upq-copy">Current index registers <strong>${escapeHtml(uniNames || 'MUHS BAMS')}</strong> as an empty <code>indexed_only</code> pilot stub (<code>0</code> papers, <code>0</code> questions, <code>0</code> verified). Zero exam questions or unlicensed PDFs are fabricated or bundled.</p>
        <p class="ctx-meta">Hierarchy when populated: University → Course → Prof Year → Year/Session → Subject → Paper.</p>
      </div>`;
    }
    return `<p class="ctx-empty">No papers match the selected filters.</p>`;
  }

  return `<div class="upq-paper-list">${filtered.map((p) => renderPaperCardHtml(p, filters, appManifest)).join('')}</div>`;
}

function renderSubjectWisePanelHtml(papers, filters, appManifest) {
  const rows = filterUniversityQuestions(papers, filters);
  if (rows.length === 0) {
    const emptyMsg =
      papers.length === 0
        ? 'No cross-university questions available yet (MUHS BAMS pilot is an empty indexed_only stub with 0 papers and 0 verified items). Select any canonical topic-taxonomy subject above to preview filter alignment.'
        : 'No permitted_bundle questions match the selected subject/filters. Verbatim prompts from indexed_only or restricted papers are never displayed.';
    return `<div class="upq-empty-state" role="status">
      <h3>Subject-wise Question Index — ${rows.length} Showing</h3>
      <p class="upq-copy">${escapeHtml(emptyMsg)}</p>
    </div>`;
  }
  return `<div class="upq-question-list">${rows.map(({ paper, question }) => renderQuestionCardHtml(question, paper, appManifest)).join('')}</div>`;
}

function renderComparisonPanelHtml(universities, papers, filters) {
  const rows = computeComparisonRows(universities, papers, filters);
  if (rows.length === 0) {
    return `<p class="ctx-empty">No universities match the active filter.</p>`;
  }
  const bodyRows = rows
    .map(
      (r) => `<tr>
        <th scope="row">${escapeHtml(r.name)}<div class="ctx-meta">${escapeHtml(r.state)} · <code>${escapeHtml(r.reuse_status)}</code></div></th>
        <td>${escapeHtml(r.courses.join(', ') || '—')}</td>
        <td>${escapeHtml(r.curriculum_schemes.join(', ') || '—')}</td>
        <td>${r.paper_count} (${r.permitted_count} permitted · ${r.indexed_only_count} indexed)</td>
        <td>${r.question_count}</td>
        <td>${r.total_marks} <span class="ctx-meta">(L:${r.marks_by_type.long_answer} · SA:${r.marks_by_type.short_answer} · SN:${r.marks_by_type.short_note} · O:${r.marks_by_type.objective})</span></td>
        <td><span class="badge draft">${r.verified_count} verified</span></td>
      </tr>`
    )
    .join('');

  return `<div tabindex="0" role="region" aria-labelledby="upq-comp-caption" class="upq-table-wrapper">
    <table class="upq-table">
      <caption id="upq-comp-caption" class="upq-table-caption">University-wise PYQ coverage, curriculum schemes, and marks distribution (0 verified pilot baseline)</caption>
      <thead>
        <tr>
          <th scope="col">University</th>
          <th scope="col">Courses</th>
          <th scope="col">Curriculum Schemes</th>
          <th scope="col">Papers</th>
          <th scope="col">Questions</th>
          <th scope="col">Marks Distribution</th>
          <th scope="col">Status</th>
        </tr>
      </thead>
      <tbody>${bodyRows}</tbody>
    </table>
  </div>`;
}

function renderSelectHtml(id, label, filterKey, value, options) {
  const optHtml = options
    .map((opt) => {
      const val = typeof opt === 'string' ? opt : opt.value;
      const text = typeof opt === 'string' ? opt : opt.label;
      return `<option value="${escapeHtml(val)}"${value === val ? ' selected' : ''}>${escapeHtml(text)}</option>`;
    })
    .join('');
  return `<div class="upq-filter-field">
    <label for="${escapeHtml(id)}">${escapeHtml(label)}</label>
    <select id="${escapeHtml(id)}" class="input upq-select" data-upq-filter="${escapeHtml(filterKey)}">
      <option value="">All</option>
      ${optHtml}
    </select>
  </div>`;
}

export function renderUniversityPyqViewHtml({
  manifest = null,
  universities = [],
  papers = [],
  taxonomy = null,
  appManifest = null,
  activeTab = 'year-wise',
  filters = createEmptyFilters(),
  loadError = null,
  isOffline = false,
} = {}) {
  const tab = UNIVERSITY_PYQ_TABS.includes(activeTab) ? activeTab : 'year-wise';
  const opts = collectFilterOptions({ universities, papers, taxonomy });
  const totalVerified = manifest?.totals?.verified ?? 0;

  if (loadError) {
    return `<article class="upq-view" aria-labelledby="upq-heading">
      <div class="upq-topbar">
        <button type="button" class="btn sm" data-upq-back="1">Back</button>
        <span class="badge draft">draft · 0 verified</span>
      </div>
      <header class="upq-header">
        <h1 id="upq-heading" class="upq-title" tabindex="-1">University PYQs</h1>
        <p class="upq-subtitle">Separate from competitive MCQ Q-Bank (<code>data/qbank/</code>).</p>
      </header>
      <p class="ctx-empty">Unable to load University PYQ index offline (${escapeHtml(loadError)}). Reconnect once or cache the app shell to browse offline.</p>
    </article>`;
  }

  const tabsHtml = UNIVERSITY_PYQ_TABS.map((t) => {
    const selected = t === tab;
    return `<button type="button" role="tab" id="upq-tab-${t}" class="upq-tab" data-upq-tab="${t}" aria-selected="${selected}">${escapeHtml(TAB_LABELS[t])}</button>`;
  }).join('');

  const yearHtml = renderYearWisePanelHtml(papers, universities, filters, appManifest);
  const subjectHtml = renderSubjectWisePanelHtml(papers, filters, appManifest);
  const compHtml = renderComparisonPanelHtml(universities, papers, filters);

  const filterHtml = `<section class="upq-filters" aria-label="Filter university PYQs">
    <div class="upq-filter-grid">
      ${renderSelectHtml('upq-f-university', 'University', 'university', filters.university, opts.universities)}
      ${renderSelectHtml('upq-f-course', 'Course', 'course', filters.course, opts.courses)}
      ${renderSelectHtml('upq-f-prof', 'Professional Year', 'professional_year', filters.professional_year, opts.profYears)}
      ${renderSelectHtml('upq-f-scheme', 'Curriculum Scheme', 'curriculum_scheme', filters.curriculum_scheme, opts.schemes)}
      ${renderSelectHtml('upq-f-subject', 'Subject', 'subject_id', filters.subject_id, opts.subjects.map((s) => ({ value: s, label: formatSubjectLabel(s) })))}
      ${renderSelectHtml('upq-f-year', 'Exam Year', 'year', filters.year, opts.years)}
      ${renderSelectHtml('upq-f-paper', 'Paper', 'paper_no', filters.paper_no, opts.paperNos)}
      ${renderSelectHtml('upq-f-qtype', 'Question Type', 'question_type', filters.question_type, UNIVERSITY_PYQ_QUESTION_TYPES.map((q) => ({ value: q, label: QTYPE_LABELS[q] })))}
    </div>
    <div class="upq-filter-actions">
      <button type="button" class="btn sm" id="btn-upq-reset">Reset Filters</button>
      <span class="ctx-meta">${universities.length} ${universities.length === 1 ? 'university' : 'universities'} · ${papers.length} papers · ${totalVerified} verified · 0 bundled PDFs</span>
    </div>
  </section>`;

  return `<article class="upq-view" aria-labelledby="upq-heading">
    <div class="upq-topbar">
      <button type="button" class="btn sm" data-upq-back="1">Back</button>
      <span class="badge draft">pilot · ${totalVerified} verified</span>
    </div>

    <header class="upq-header">
      <h1 id="upq-heading" class="upq-title" tabindex="-1">University PYQs</h1>
      <p class="upq-subtitle">Descriptive university exam browser${isOffline ? ' (offline mode)' : ''}, cleanly separated from competitive MCQs (<code>data/qbank/</code>). Canonical <code>subject_id</code>s shared with <code>topic-taxonomy.json</code>; zero fabricated questions and zero bundled unlicensed PDFs.</p>
    </header>

    ${filterHtml}

    <div class="upq-tablist" role="tablist" aria-label="University PYQ view modes">${tabsHtml}</div>

    <div class="upq-panel" id="upq-panel-year-wise" role="tabpanel" aria-labelledby="upq-tab-year-wise"${tab === 'year-wise' ? ' tabindex="0"' : ' hidden'}>
      <div class="upq-panel-inner">${yearHtml}</div>
    </div>
    <div class="upq-panel" id="upq-panel-subject-wise" role="tabpanel" aria-labelledby="upq-tab-subject-wise"${tab === 'subject-wise' ? ' tabindex="0"' : ' hidden'}>
      <div class="upq-panel-inner">${subjectHtml}</div>
    </div>
    <div class="upq-panel" id="upq-panel-comparison" role="tabpanel" aria-labelledby="upq-tab-comparison"${tab === 'comparison' ? ' tabindex="0"' : ' hidden'}>
      <div class="upq-panel-inner">${compHtml}</div>
    </div>
  </article>`;
}

let upqRouteSeq = 0;

async function fetchJsonSafe(url) {
  const res = await fetch(url, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

export async function loadUniversityPyqData({ fetchJson = fetchJsonSafe } = {}) {
  const manifest = await fetchJson('./data/university-pyq/manifest.json');
  let taxonomy = null;
  try {
    taxonomy = await fetchJson('./data/schema/topic-taxonomy.json');
  } catch {
    taxonomy = null;
  }

  const uniEntries = Array.isArray(manifest?.universities) ? manifest.universities : [];
  const uniSettled = await Promise.allSettled(
    uniEntries.map((u) => fetchJson(`./data/university-pyq/${String(u.path || '').replace(/^\/+/, '')}`))
  );

  const universities = [];
  const paperRefs = [];
  for (let i = 0; i < uniSettled.length; i++) {
    const res = uniSettled[i];
    if (res.status !== 'fulfilled' || !res.value) continue;
    const uni = res.value;
    universities.push(uni);
    const uniDir = String(uniEntries[i].path || '').split('/').slice(0, -1).join('/');
    for (const p of uni.papers || []) {
      const rel = typeof p === 'string' ? `${uniDir}/${p}` : p?.path;
      if (rel) paperRefs.push(`./data/university-pyq/${rel.replace(/^\/+/, '')}`);
    }
  }

  const papers = [];
  const concurrency = 16;
  for (let start = 0; start < paperRefs.length; start += concurrency) {
    const batch = paperRefs.slice(start, start + concurrency);
    const settled = await Promise.allSettled(batch.map((url) => fetchJson(url)));
    for (const r of settled) {
      if (r.status === 'fulfilled' && r.value) papers.push(r.value);
    }
  }

  return { manifest, universities, papers, taxonomy };
}

export async function renderUniversityPyqRoute({
  appEl,
  universityId = null,
  navigate,
  renderStatusStrip,
  wireStatusStrip,
  appManifest = null,
  isOffline = false,
  isActive = () => true,
} = {}) {
  const seq = ++upqRouteSeq;
  if (!appEl) return;

  appEl.innerHTML = `${renderStatusStrip ? renderStatusStrip() : ''}<div class="upq-view"><p class="ctx-empty">Loading University PYQ index…</p></div>`;
  wireStatusStrip?.();

  const wireBack = () => {
    appEl.querySelectorAll('[data-upq-back]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (window.history.length > 1) window.history.back();
        else navigate?.('#/library');
      });
    });
  };

  try {
    const { manifest, universities, papers, taxonomy } = await loadUniversityPyqData();
    if (seq !== upqRouteSeq || !isActive()) return;

    let activeTab = 'year-wise';
    let filters = createEmptyFilters(universityId || '');

    const paint = () => {
      appEl.innerHTML = `${renderStatusStrip ? renderStatusStrip() : ''}${renderUniversityPyqViewHtml({
        manifest,
        universities,
        papers,
        taxonomy,
        appManifest,
        activeTab,
        filters,
        isOffline,
      })}`;
      wireStatusStrip?.();
      wireBack();

      const tabs = [...appEl.querySelectorAll('[data-upq-tab]')];
      tabs.forEach((btn, idx) => {
        btn.addEventListener('click', () => {
          activeTab = btn.dataset.upqTab || 'year-wise';
          paint();
          appEl.querySelector(`#upq-tab-${activeTab}`)?.focus();
        });
        btn.addEventListener('keydown', (e) => {
          if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
          e.preventDefault();
          const nextIdx = (idx + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length;
          activeTab = tabs[nextIdx].dataset.upqTab || 'year-wise';
          paint();
          appEl.querySelector(`#upq-tab-${activeTab}`)?.focus();
        });
      });

      appEl.querySelectorAll('[data-upq-filter]').forEach((sel) => {
        sel.addEventListener('change', () => {
          const key = sel.dataset.upqFilter;
          filters = { ...filters, [key]: sel.value };
          paint();
          appEl.querySelector(`[data-upq-filter="${key}"]`)?.focus();
        });
      });

      appEl.querySelector('#btn-upq-reset')?.addEventListener('click', () => {
        filters = createEmptyFilters('');
        paint();
        appEl.querySelector('#upq-f-university')?.focus();
      });
    };

    paint();
  } catch (err) {
    if (seq !== upqRouteSeq || !isActive()) return;
    appEl.innerHTML = `${renderStatusStrip ? renderStatusStrip() : ''}${renderUniversityPyqViewHtml({
      loadError: err?.message || 'offline_uncached',
      isOffline,
    })}`;
    wireStatusStrip?.();
    wireBack();
  }
}
