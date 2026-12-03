/**
 * Build-time visit snapshot (D24). Reads Umami's share API when CI provides
 * credentials; otherwise leaves the existing snapshot untouched.
 * The browser never requests analytics.
 *
 * Umami reports both `visitors` (unique, de-duplicated by IP) and `pageviews`.
 * The counter is a visitor count, so `visitors` wins; `UMAMI_METRIC=pageviews`
 * switches it if you would rather show raw hits.
 */
import fs from 'node:fs';
import path from 'node:path';

const out = path.resolve('src/data/visits.json');
const base = process.env.UMAMI_URL;
const websiteId = process.env.UMAMI_WEBSITE_ID;
const shareId = process.env.UMAMI_SHARE_ID;
const preferred = (process.env.UMAMI_METRIC || 'visitors').toLowerCase();

const today = new Date().toISOString().slice(0, 10).replace(/-/g, '.');

if (!base || (!websiteId && !shareId)) {
  console.warn('[fetch-visits] No analytics credentials — keeping the existing snapshot.');
  process.exit(0);
}

try {
  const url = shareId
    ? `${base.replace(/\/$/, '')}/api/share/${shareId}`
    : `${base.replace(/\/$/, '')}/api/websites/${websiteId}/stats?startAt=0&endAt=${Date.now()}`;
  const response = await fetch(url, {
    headers: process.env.UMAMI_TOKEN ? { Authorization: `Bearer ${process.env.UMAMI_TOKEN}` } : {}
  });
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
