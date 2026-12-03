/**
 * Build-time visit snapshot (D24). Reads Umami if CI provides credentials;
 * otherwise leaves the existing snapshot untouched. The browser only ever
 * *records* through the Umami tracker — numbers are read here, at build time.
 *
 * Credentials, most to least specific:
 *   UMAMI_API_KEY + UMAMI_WEBSITE_ID  → Cloud API (`x-umami-api-key`), works with Cloud
 *   UMAMI_TOKEN   + UMAMI_WEBSITE_ID  → Bearer token, self-hosted
 *   UMAMI_SHARE_ID                    → public share link, self-hosted
 * `UMAMI_METRIC=pageviews` switches the number from unique visitors to raw hits.
 */
import fs from 'node:fs';
import path from 'node:path';

const out = path.resolve('src/data/visits.json');
/** Secrets pasted from a web UI often carry a trailing newline or spaces. */
const env = (name) => (process.env[name] || '').trim();
const base = (env('UMAMI_URL') || 'https://api.umami.is').replace(/\/+$/, '');
const websiteId = env('UMAMI_WEBSITE_ID');
const shareId = env('UMAMI_SHARE_ID');
const apiKey = env('UMAMI_API_KEY');
const token = env('UMAMI_TOKEN');
const preferred = (env('UMAMI_METRIC') || 'visitors').toLowerCase();

const today = new Date().toISOString().slice(0, 10).replace(/-/g, '.');

if (!websiteId && !shareId) {
  console.warn('[fetch-visits] No UMAMI_WEBSITE_ID / UMAMI_SHARE_ID — keeping the existing snapshot.');
  process.exit(0);
}

try {
  let url;
  const headers = {};
  const statsUrl = `${base}/v1/websites/${websiteId}/stats?startAt=0&endAt=${Date.now()}`;
  // Umami accepts the key both as `x-umami-api-key` (Cloud docs) and as a
  // bearer token; try the documented one first and fall back on 401.
  const attempts = [];
  if (apiKey && websiteId) {
    attempts.push({ url: statsUrl, headers: { 'x-umami-api-key': apiKey } });
    attempts.push({ url: statsUrl, headers: { Authorization: `Bearer ${apiKey}` } });
  } else if (token && websiteId) {
    attempts.push({ url: `${base}/api/websites/${websiteId}/stats?startAt=0&endAt=${Date.now()}`, headers: { Authorization: `Bearer ${token}` } });
  } else if (shareId) {
    attempts.push({ url: `${base}/api/share/${shareId}`, headers: token ? { Authorization: `Bearer ${token}` } : {} });
  } else {
    attempts.push({ url: statsUrl, headers: {} });
  }

  let response;
  let lastError;
  for (const attempt of attempts) {
    url = attempt.url;
    response = await fetch(url, { headers: attempt.headers });
    if (response.ok) break;
    const detail = await response.text().catch(() => '');
    lastError = `${response.status} ${detail.slice(0, 120)}`.trim();
    if (response.status !== 401 && response.status !== 403) break;
  }
  if (!response || !response.ok) throw new Error(`analytics responded ${lastError}`);
  const data = await response.json();

  const read = (metric) => {
    const raw = data?.[metric]?.value ?? data?.[metric];
    const value = Number(raw);
    return Number.isFinite(value) && value >= 0 ? value : null;
  };
  const order = preferred === 'pageviews' ? ['pageviews', 'visitors', 'visits'] : ['visitors', 'pageviews', 'visits'];
  let total = null;
  let metric = '';
  for (const name of order) {
    const value = read(name);
    if (value !== null) {
      total = value;
      metric = name;
      break;
    }
  }
  if (total === null) throw new Error('invalid visit count');

  fs.writeFileSync(
    out,
    `${JSON.stringify({ total: Math.round(total), date: today, metric, status: 'ready' }, null, 2)}\n`,
    'utf8'
  );
  console.log(`Saved visit snapshot: ${Math.round(total)} ${metric} (${today})`);
} catch (error) {
  console.warn(`[fetch-visits] ${error.message} — writing an error state.`);
  fs.writeFileSync(out, `${JSON.stringify({ total: null, date: today, status: 'error' }, null, 2)}\n`, 'utf8');
}
