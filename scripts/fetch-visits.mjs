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
const base = (process.env.UMAMI_URL || 'https://api.umami.is').replace(/\/$/, '');
const websiteId = process.env.UMAMI_WEBSITE_ID;
const shareId = process.env.UMAMI_SHARE_ID;
const apiKey = process.env.UMAMI_API_KEY;
const token = process.env.UMAMI_TOKEN;
const preferred = (process.env.UMAMI_METRIC || 'visitors').toLowerCase();

const today = new Date().toISOString().slice(0, 10).replace(/-/g, '.');

if (!websiteId && !shareId) {
  console.warn('[fetch-visits] No UMAMI_WEBSITE_ID / UMAMI_SHARE_ID — keeping the existing snapshot.');
  process.exit(0);
}

try {
  let url;
  const headers = {};
  if (apiKey && websiteId) {
    url = `${base}/v1/websites/${websiteId}/stats?startAt=0&endAt=${Date.now()}`;
    headers['x-umami-api-key'] = apiKey;
  } else if (token && websiteId) {
    url = `${base}/api/websites/${websiteId}/stats?startAt=0&endAt=${Date.now()}`;
    headers.Authorization = `Bearer ${token}`;
  } else if (shareId) {
    url = `${base}/api/share/${shareId}`;
    if (token) headers.Authorization = `Bearer ${token}`;
  } else {
    url = `${base}/v1/websites/${websiteId}/stats?startAt=0&endAt=${Date.now()}`;
  }

  const response = await fetch(url, { headers });
  if (!response.ok) throw new Error(`analytics responded ${response.status}`);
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
