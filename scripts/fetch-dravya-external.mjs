#!/usr/bin/env node
/**
 * Build-Time External Metadata Snapshotter for Dravya Pilot Entities
 *
 * Queries:
 *   1. GBIF Taxon API v2 (https://api.gbif.org/v2/taxon/...) against
 *      Catalogue of Life eXtended Release (datasetKey 7ddf754f-d193-4cc9-b351-99906754a03b).
 *      NEVER uses the deprecated /v1/species/ endpoint.
 *   2. Wikimedia Commons MediaWiki API (imageinfo + extmetadata) for
 *      machine-readable file, licence, and author metadata via
 *      generator=categorymembers (avoids CirrusSearch throttling where possible).
 *
 * Safety & Review Posture:
 *   - Defaults to --dry-run (preview report only).
 *   - NEVER silently overwrites data/dravya/shards/* or data/dravya/media/manifest.json.
 *   - Every fetched taxonomic assertion and media candidate stays marked "draft"
 *     with retrieval_date, source URL/ID, and licence/attribution fields.
 *   - Images stay excluded from default PWA precache (sw.js).
 *
 * Usage:
 *   node scripts/fetch-dravya-external.mjs
 *   node scripts/fetch-dravya-external.mjs --dry-run --report docs/reports/dravya-external-preview.json
 *   node scripts/fetch-dravya-external.mjs --slugs amalaki,haritaki
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const GBIF_V2_BASE = 'https://api.gbif.org/v2';
export const COL_XR_DATASET_KEY = '7ddf754f-d193-4cc9-b351-99906754a03b';
export const COMMONS_API_URL = 'https://commons.wikimedia.org/w/api.php';
export const USER_AGENT = 'AyurvedaPWA/3.50.14 (https://github.com/Mrutyunjay06/ayurveda; non-commercial educational)';

/**
 * Candidate search terms only — NOT hardcoded taxonomic equivalence.
 * Returned assertions are always stored as "draft" with accepted-name
 * resolution from GBIF v2 Taxon API.
 */
export const PILOT_TARGETS = Object.freeze([
  {
    slug: 'amalaki',
    dravya_id: 'DR.AMALAKI',
    query_name: 'Phyllanthus emblica',
    commons_categories: ['Category:Phyllanthus emblica', 'Category:Emblica officinalis'],
  },
  {
    slug: 'haritaki',
    dravya_id: 'DR.HARITAKI',
    query_name: 'Terminalia chebula',
    commons_categories: ['Category:Terminalia chebula'],
  },
  {
    slug: 'vibhitaki',
    dravya_id: 'DR.VIBHITAKI',
    query_name: 'Terminalia bellirica',
    commons_categories: ['Category:Terminalia bellirica'],
  },
]);

export function stripHtmlTags(raw) {
  return String(raw ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

export function buildGbifSearchUrl(scientificName, { datasetKey = COL_XR_DATASET_KEY, limit = 5 } = {}) {
  const url = new URL(`${GBIF_V2_BASE}/taxon/search/${encodeURIComponent(datasetKey)}`);
  url.searchParams.set('q', String(scientificName || '').trim());
  url.searchParams.set('limit', String(limit));
  return url.toString();
}

export function buildGbifTaxonUrl(taxonId, { datasetKey = COL_XR_DATASET_KEY } = {}) {
  return `${GBIF_V2_BASE}/taxon/${encodeURIComponent(datasetKey)}/${encodeURIComponent(String(taxonId || '').trim())}`;
}

export function buildCommonsCategoryUrl(categoryTitle, { limit = 5, thumbWidth = 640 } = {}) {
  const url = new URL(COMMONS_API_URL);
  url.searchParams.set('action', 'query');
  url.searchParams.set('format', 'json');
  url.searchParams.set('generator', 'categorymembers');
  url.searchParams.set('gcmtitle', String(categoryTitle || '').trim());
  url.searchParams.set('gcmtype', 'file');
  url.searchParams.set('gcmlimit', String(limit));
  url.searchParams.set('prop', 'imageinfo');
  url.searchParams.set('iiprop', 'url|extmetadata|size|mime');
  url.searchParams.set('iiurlwidth', String(thumbWidth));
  return url.toString();
}

function findRank(classification, rankName) {
  if (!Array.isArray(classification)) return null;
  const hit = classification.find((c) => String(c?.taxonRank || '').toUpperCase() === rankName.toUpperCase());
  return hit?.scientificName || null;
}

export function normalizeGbifRecord(
  searchPayload,
  acceptedPayload = null,
  { retrievalDate, queryName, datasetKey = COL_XR_DATASET_KEY } = {}
) {
  const results = Array.isArray(searchPayload?.results) ? searchPayload.results : [];
  const qLower = String(queryName || '').trim().toLowerCase();
  const best =
    results.find(
      (r) => String(r?.taxonRank || '').toUpperCase() === 'SPECIES' && String(r?.scientificName || '').toLowerCase() === qLower
    ) ||
    results.find((r) => String(r?.taxonRank || '').toUpperCase() === 'SPECIES') ||
    results[0] ||
    null;

  if (!best) return null;

  const isSynonym = Boolean(best.acceptedNameUsageID && String(best.taxonomicStatus || '').toUpperCase() === 'SYNONYM');
  const resolved = isSynonym && acceptedPayload ? acceptedPayload : best;
  const resolvedId = resolved.taxonID || best.acceptedNameUsageID || best.taxonID || null;
  const sourceUrl = resolvedId
    ? `https://www.checklistbank.org/dataset/col/taxon/${encodeURIComponent(String(resolvedId))}`
    : null;

  return {
    query_name: queryName || best.scientificName || null,
    dataset_key: best.datasetKey || datasetKey,
    api_endpoint: buildGbifTaxonUrl(best.taxonID, { datasetKey: best.datasetKey || datasetKey }),
    matched_taxon_id: best.taxonID || null,
    matched_scientific_name: best.scientificName || null,
    matched_authorship: best.scientificNameAuthorship || null,
    taxonomic_status: best.taxonomicStatus || null,
    taxon_rank: best.taxonRank || null,
    accepted_taxon_id: resolvedId,
    accepted_scientific_name: resolved.scientificName || null,
    accepted_authorship: resolved.scientificNameAuthorship || null,
    accepted_status: resolved.taxonomicStatus || null,
    family: findRank(best.classification, 'FAMILY') || findRank(resolved.classification, 'FAMILY'),
    order: findRank(best.classification, 'ORDER') || findRank(resolved.classification, 'ORDER'),
    nomenclatural_code: resolved.nomenclaturalCode || best.nomenclaturalCode || null,
    source_url: sourceUrl,
    external_reference: resolved.references || best.references || null,
    retrieval_date: retrievalDate || new Date().toISOString().slice(0, 10),
    review: {
      status: 'draft',
      reviewer: null,
      reviewed_at: null,
      notes: 'Snapshot from GBIF Taxon API v2 (CoL XR); requires human/scholar review before shard ingestion.',
    },
  };
}

const REUSABLE_LICENCE_RE = /\b(cc0|public domain|pd|cc[- ]?by(?:[- ]?sa)?(?:[- ]?\d(?:\.\d)?)?)\b/i;

export function normalizeCommonsMedia(apiPayload, { retrievalDate, slug, categoryTitle = null, maxItems = 5 } = {}) {
  if (apiPayload?.error) {
    return {
      status: 'error',
      error_code: apiPayload.error.code || 'commons_api_error',
      error_info: apiPayload.error.info || 'Wikimedia Commons API returned an error',
      items: [],
    };
  }

  const pagesObj = apiPayload?.query?.pages || {};
  const pages = Object.values(pagesObj).sort((a, b) => Number(a?.pageid || 0) - Number(b?.pageid || 0));
  const items = [];

  for (const p of pages) {
    const info = Array.isArray(p?.imageinfo) ? p.imageinfo[0] : null;
    if (!info || !String(info.mime || '').startsWith('image/')) continue;
    const ext = info.extmetadata || {};
    const licenceShort = stripHtmlTags(ext.LicenseShortName?.value || '');
    const licenceUrl = stripHtmlTags(ext.LicenseUrl?.value || '') || null;
    const author = stripHtmlTags(ext.Artist?.value || '') || null;
    const credit = stripHtmlTags(ext.Credit?.value || '') || null;
    const usageTerms = stripHtmlTags(ext.UsageTerms?.value || '') || null;
    const description = stripHtmlTags(ext.ImageDescription?.value || '') || null;
    const reusableCandidate = Boolean(licenceShort && REUSABLE_LICENCE_RE.test(licenceShort) && author);

    items.push({
      slug,
      page_id: p.pageid || null,
      title: p.title || null,
      category: categoryTitle,
      mime: info.mime || null,
      width: info.width || null,
      height: info.height || null,
      url: info.thumburl || info.url || null,
      original_url: info.url || null,
      description_url: info.descriptionurl || null,
      author,
      credit,
      licence_short: licenceShort || null,
      licence_url: licenceUrl,
      usage_terms: usageTerms,
      description: description ? description.slice(0, 280) : null,
      attribution: author ? `${author} (${licenceShort || 'licence review pending'})` : null,
      redistribution_check: reusableCandidate ? 'candidate_ok_manual_verify' : 'manual_review_required',
      default_precache: false,
      retrieval_date: retrievalDate || new Date().toISOString().slice(0, 10),
      review: {
        status: 'draft',
        reviewer: null,
        reviewed_at: null,
        notes: 'Wikimedia Commons machine-readable candidate only; never auto-added to media/manifest.json or sw.js precache.',
      },
    });
    if (items.length >= maxItems) break;
  }

  return {
    status: 'ok',
    items,
  };
}

async function fetchJsonWithTimeout(fetchFn, url, { timeoutMs = 15000 } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetchFn(url, {
      headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export async function runSnapshot({
  dryRun = true,
  slugs = null,
  fetchFn = globalThis.fetch,
  now = new Date(),
  timeoutMs = 15000,
} = {}) {
  const retrievalDate = now.toISOString().slice(0, 10);
  const selected =
    Array.isArray(slugs) && slugs.length > 0
      ? PILOT_TARGETS.filter((t) => slugs.includes(t.slug))
      : [...PILOT_TARGETS];

  const report = {
    schema_version: '1.0.0',
    generated_by: 'scripts/fetch-dravya-external.mjs',
    mode: dryRun ? 'dry-run' : 'preview-only',
    generated_at: now.toISOString(),
    retrieval_date: retrievalDate,
    mutated_files: [],
    policy: {
      gbif_api: `${GBIF_V2_BASE}/taxon/ (deprecated /v1/species/ is never called)`,
      col_xr_dataset_key: COL_XR_DATASET_KEY,
      default_precache_images: false,
      review_status_default: 'draft',
      silent_shard_overwrite: false,
    },
    entities: [],
  };

  for (const target of selected) {
    const entry = {
      slug: target.slug,
      dravya_id: target.dravya_id,
      query_name: target.query_name,
      gbif: null,
      gbif_error: null,
      commons: { status: 'not_queried', items: [] },
    };

    try {
      const searchUrl = buildGbifSearchUrl(target.query_name, { datasetKey: COL_XR_DATASET_KEY, limit: 5 });
      const searchPayload = await fetchJsonWithTimeout(fetchFn, searchUrl, { timeoutMs });
      const results = Array.isArray(searchPayload?.results) ? searchPayload.results : [];
      const qLower = target.query_name.toLowerCase();
      const hit =
        results.find(
          (r) => String(r?.taxonRank || '').toUpperCase() === 'SPECIES' && String(r?.scientificName || '').toLowerCase() === qLower
        ) || results[0];
      let acceptedPayload = null;
      if (hit?.acceptedNameUsageID && String(hit?.taxonomicStatus || '').toUpperCase() === 'SYNONYM') {
        const acceptedUrl = buildGbifTaxonUrl(hit.acceptedNameUsageID, { datasetKey: hit.datasetKey || COL_XR_DATASET_KEY });
        acceptedPayload = await fetchJsonWithTimeout(fetchFn, acceptedUrl, { timeoutMs });
      }
      entry.gbif = normalizeGbifRecord(searchPayload, acceptedPayload, {
        retrievalDate,
        queryName: target.query_name,
        datasetKey: COL_XR_DATASET_KEY,
      });
    } catch (err) {
      entry.gbif_error = err?.message || String(err);
    }

    let lastCommons = { status: 'empty', items: [] };
    for (const cat of target.commons_categories) {
      try {
        const commonsUrl = buildCommonsCategoryUrl(cat, { limit: 5, thumbWidth: 640 });
        const payload = await fetchJsonWithTimeout(fetchFn, commonsUrl, { timeoutMs });
        const normalized = normalizeCommonsMedia(payload, {
          retrievalDate,
          slug: target.slug,
          categoryTitle: cat,
          maxItems: 5,
        });
        lastCommons = normalized;
        if (normalized.status === 'ok' && normalized.items.length > 0) break;
      } catch (err) {
        lastCommons = { status: 'error', error_code: 'fetch_failed', error_info: err?.message || String(err), items: [] };
      }
    }
    entry.commons = lastCommons;
    report.entities.push(entry);
  }

  return report;
}

function parseCliArgs(argv) {
  const args = { dryRun: true, reportPath: null, slugs: null, apply: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--dry-run') args.dryRun = true;
    else if (a === '--apply') args.apply = true;
    else if (a === '--report' && argv[i + 1]) args.reportPath = argv[++i];
    else if (a === '--slugs' && argv[i + 1]) {
      args.slugs = argv[++i]
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);
    }
  }
  return args;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const args = parseCliArgs(process.argv.slice(2));
  if (args.apply) {
    console.error(
      'ERROR: Refusing silent bulk overwrite of data/dravya/shards/* or data/dravya/media/manifest.json. Run with --dry-run (default) and optional --report <path> to review draft candidates first.'
    );
    process.exit(1);
  }
  const report = await runSnapshot({ dryRun: true, slugs: args.slugs });
  const json = `${JSON.stringify(report, null, 2)}\n`;
  if (args.reportPath) {
    const outPath = path.resolve(args.reportPath);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, json, 'utf8');
    console.log(
      `DRY-RUN preview written to ${args.reportPath} (${report.entities.length} entities, 0 shards mutated).`
    );
  } else {
    process.stdout.write(json);
  }
}
