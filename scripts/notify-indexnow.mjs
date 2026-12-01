#!/usr/bin/env node
/**
 * Standalone IndexNow submission CLI for Voltface (zero serverless cost).
 *
 * Usage:
 *   node scripts/notify-indexnow.mjs --dry-run
 *   node scripts/notify-indexnow.mjs https://www.voltface.app/calculateur https://www.voltface.app/fr/calculateur
 *   node scripts/notify-indexnow.mjs /calculateur /fr/calculateur --dry-run
 *   node scripts/notify-indexnow.mjs --sitemap=https://www.voltface.app/sitemap.xml --limit=200
 *
 * Reads the verification key from `public/8f4c2a91e7b34d60a1f9c2e8b5d7a304.txt`
 * and POSTs `{ host, key, keyLocation, urlList }` to `https://api.indexnow.org/indexnow`.
 */

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');

export const INDEXNOW_HOST = 'www.voltface.app';
export const INDEXNOW_ORIGIN = `https://${INDEXNOW_HOST}`;
export const INDEXNOW_KEY = '8f4c2a91e7b34d60a1f9c2e8b5d7a304';
export const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';
export const DEFAULT_SITEMAP_URL = `${INDEXNOW_ORIGIN}/sitemap.xml`;
const MAX_URLS_PER_REQUEST = 10_000;

/** Read and validate the static IndexNow verification key from `public/`. */
export function readIndexNowKey(rootDir = ROOT) {
  const keyFile = join(rootDir, 'public', `${INDEXNOW_KEY}.txt`);
  const content = readFileSync(keyFile, 'utf8').trim();
  if (content !== INDEXNOW_KEY) {
    throw new Error(`IndexNow key file mismatch in ${keyFile}: expected ${INDEXNOW_KEY}`);
  }
  return content;
}

/** Normalize a CLI URL or site-relative path to an absolute Voltface URL. */
export function normalizeUrl(raw, origin = INDEXNOW_ORIGIN) {
  const trimmed = raw.trim();
  if (trimmed.length === 0) return undefined;
  const candidate = trimmed.startsWith('/') ? `${origin}${trimmed}` : trimmed;
  let parsed;
  try {
    parsed = new URL(candidate);
  } catch {
    throw new Error(`Invalid URL: ${raw}`);
  }
  const expectedHost = new URL(origin).host;
  if (parsed.host !== expectedHost) {
    throw new Error(`URL host mismatch (${parsed.host} !== ${expectedHost}): ${raw}`);
  }
  return parsed.href;
}

/** Extract unique same-host URLs from `<loc>` and `<xhtml:link href="..."/>` entries in sitemap XML. */
export function extractSitemapUrls(xml, origin = INDEXNOW_ORIGIN) {
  const expectedHost = new URL(origin).host;
  const seen = new Set();
  const urls = [];

  const push = (raw) => {
    const cleaned = raw.replaceAll('&amp;', '&').trim();
    if (cleaned.length === 0) return;
    try {
      const parsed = new URL(cleaned);
      if (parsed.host !== expectedHost) return;
      if (seen.has(parsed.href)) return;
      seen.add(parsed.href);
      urls.push(parsed.href);
    } catch {
      // Skip malformed entries.
    }
  };

  for (const match of xml.matchAll(/<loc>([^<]+)<\/loc>/gi)) {
    if (match[1]) push(match[1]);
  }
  for (const match of xml.matchAll(/<xhtml:link\b[^>]*\bhref=["']([^"']+)["'][^>]*\/?>/gi)) {
    if (match[1]) push(match[1]);
  }

  return urls;
}

/** Build the standard IndexNow JSON payload. */
export function buildIndexNowPayload(urls, { host = INDEXNOW_HOST, key = INDEXNOW_KEY } = {}) {
  const origin = `https://${host}`;
  const deduped = [];
  const seen = new Set();
  for (const raw of urls) {
    const normalized = normalizeUrl(raw, origin);
    if (normalized && !seen.has(normalized)) {
      seen.add(normalized);
      deduped.push(normalized);
    }
  }
  return {
    host,
    key,
    keyLocation: `${origin}/${key}.txt`,
    urlList: deduped,
  };
}

function parseArgs(argv) {
  let dryRun = false;
  let sitemapUrl = DEFAULT_SITEMAP_URL;
  let endpoint = INDEXNOW_ENDPOINT;
  let limit;
  const urls = [];

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--dry-run') {
      dryRun = true;
    } else if (arg === '--help' || arg === '-h') {
      return { help: true };
    } else if (arg.startsWith('--sitemap=')) {
      sitemapUrl = arg.slice('--sitemap='.length);
    } else if (arg === '--sitemap' && argv[i + 1]) {
      sitemapUrl = argv[++i];
    } else if (arg.startsWith('--endpoint=')) {
      endpoint = arg.slice('--endpoint='.length);
    } else if (arg === '--endpoint' && argv[i + 1]) {
      endpoint = argv[++i];
    } else if (arg.startsWith('--limit=')) {
      limit = Number.parseInt(arg.slice('--limit='.length), 10);
    } else if (arg === '--limit' && argv[i + 1]) {
      limit = Number.parseInt(argv[++i], 10);
    } else if (arg.startsWith('-')) {
      throw new Error(`Unknown option: ${arg}`);
    } else {
      urls.push(arg);
    }
  }

  return { help: false, dryRun, sitemapUrl, endpoint, limit, urls };
}

async function fetchSitemapUrls(sitemapUrl) {
  const res = await fetch(sitemapUrl, {
    headers: { Accept: 'application/xml, text/xml;q=0.9, */*;q=0.1' },
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch sitemap ${sitemapUrl}: HTTP ${res.status}`);
  }
  const xml = await res.text();
  return extractSitemapUrls(xml, INDEXNOW_ORIGIN);
}

async function main() {
  const parsed = parseArgs(process.argv.slice(2));
  if (parsed.help) {
    console.log(
      [
        'Usage: node scripts/notify-indexnow.mjs [options] [url ...]',
        '',
        'Options:',
        '  --dry-run             Print the JSON payload without sending a POST request',
        `  --sitemap=<url>       Sitemap URL to read when no URLs are given (default: ${DEFAULT_SITEMAP_URL})`,
        `  --endpoint=<url>      IndexNow endpoint (default: ${INDEXNOW_ENDPOINT})`,
        '  --limit=<n>           Maximum number of URLs to include',
        '  -h, --help            Show this help message',
      ].join('\n'),
    );
    return;
  }

  const key = readIndexNowKey(ROOT);
  let targetUrls = parsed.urls;
  if (targetUrls.length === 0) {
    console.error(`Fetching URLs from ${parsed.sitemapUrl} ...`);
    targetUrls = await fetchSitemapUrls(parsed.sitemapUrl);
  }

  if (parsed.limit !== undefined && Number.isFinite(parsed.limit) && parsed.limit > 0) {
    targetUrls = targetUrls.slice(0, parsed.limit);
  }

  const payload = buildIndexNowPayload(targetUrls, { host: INDEXNOW_HOST, key });
  if (payload.urlList.length === 0) {
    throw new Error('No valid URLs to submit to IndexNow.');
  }

  if (parsed.dryRun) {
    console.log(JSON.stringify(payload, null, 2));
    console.error(`[dry-run] Would submit ${payload.urlList.length} URL(s) to ${parsed.endpoint}`);
    return;
  }

  for (let start = 0; start < payload.urlList.length; start += MAX_URLS_PER_REQUEST) {
    const batch = payload.urlList.slice(start, start + MAX_URLS_PER_REQUEST);
    const body = JSON.stringify({ ...payload, urlList: batch });
    const res = await fetch(parsed.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body,
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      throw new Error(`IndexNow submission failed: HTTP ${res.status} ${detail}`.trim());
    }
    console.log(`Submitted ${batch.length} URL(s) to ${parsed.endpoint} (HTTP ${res.status})`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error(err instanceof Error ? err.message : String(err));
    process.exitCode = 1;
  });
}
