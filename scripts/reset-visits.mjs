/**
 * Daily counter reset.
 *
 * The displayed number comes from a public hit counter with no reset API, so
 * "zero at midnight" means moving to a brand-new counter bucket: the page asks
 * for `<namespace>/<bucket>`, and a fresh bucket starts counting at 0.
 *
 * Run by .github/workflows/reset-visits.yml at 00:00 Asia/Shanghai (16:00 UTC).
 * Rewrites only src/data/visits.json; the resulting commit triggers the deploy.
 */
import fs from 'node:fs';
import path from 'node:path';

const file = path.resolve('src/data/visits.json');
const timeZone = process.env.RESET_TIMEZONE || 'Asia/Shanghai';

const date = new Intl.DateTimeFormat('en-CA', {
  timeZone,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit'
}).format(new Date());
const stamp = date.replace(/-/g, '.');

const snapshot = JSON.parse(fs.readFileSync(file, 'utf8'));
if (snapshot.bucket === date) {
  console.log(`[reset-visits] Bucket is already ${date} (${timeZone}) - nothing to do.`);
  process.exit(0);
}

snapshot.bucket = date;
snapshot.date = stamp;
fs.writeFileSync(file, `${JSON.stringify(snapshot, null, 2)}\n`, 'utf8');
console.log(`[reset-visits] Counter bucket -> ${date} (${timeZone}); the next visitor starts from zero.`);