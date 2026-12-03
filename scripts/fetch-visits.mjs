/**
 * Build-time visit snapshot (D24). Reads Umami's share API if the CI secrets
 * are present; otherwise leaves the previous snapshot untouched.
 * The browser never requests analytics.
 */
import fs from 'node:fs';
import path from 'node:path';

const out = path.resolve('src/data/visits.json');
const base = process.env.UMAMI_URL;
const websiteId = process.env.UMAMI_WEBSITE_ID;
const shareId = process.env.UMAMI_SHARE_ID;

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
  const total = Number(data?.pageviews?.value ?? data?.pageviews ?? data?.visits ?? NaN);
  if (!Number.isFinite(total) || total < 0) throw new Error('invalid visit count');

  fs.writeFileSync(
    out,
    `${JSON.stringify({ total: Math.round(total), date: today, status: 'ready' }, null, 2)}\n`,
    'utf8'
  );
  console.log(`Saved visit snapshot: ${total} (${today})`);
} catch (error) {
  console.warn(`[fetch-visits] ${error.message} — writing an error state.`);
  fs.writeFileSync(out, `${JSON.stringify({ total: null, date: today, status: 'error' }, null, 2)}\n`, 'utf8');
}
