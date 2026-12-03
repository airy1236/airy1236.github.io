/**
 * Build-time GitHub snapshot (D06). Runs in CI, never in the browser.
 * Usage: GITHUB_TOKEN=... node scripts/fetch-repos.mjs [user]
 */
import fs from 'node:fs';
import path from 'node:path';

const user = process.argv[2] || process.env.GITHUB_USER || 'airy1236';
const token = process.env.GITHUB_TOKEN;
const out = path.resolve('src/data/repos.json');

const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'airy1236-site-build' };
if (token) headers.Authorization = `Bearer ${token}`;

try {
  const response = await fetch(
    `https://api.github.com/users/${encodeURIComponent(user)}/repos?sort=updated&per_page=12`,
    { headers }
  );
  if (!response.ok) throw new Error(`GitHub responded ${response.status}`);
  const list = await response.json();
  if (!Array.isArray(list) || !list.length) throw new Error('empty repository list');

  const repos = list.map((repo) => ({
    name: repo.name,
    desc: repo.description || 'No description yet.',
    lang: repo.language || '—',
    stars: repo.stargazers_count || 0,
    updated: (repo.updated_at || '').slice(0, 10).replace(/-/g, '.'),
    url: repo.html_url
  }));

  const snapshot = {
    updated: new Date().toISOString().slice(0, 10).replace(/-/g, '.'),
    repos
  };
  fs.writeFileSync(out, `${JSON.stringify(snapshot, null, 2)}\n`, 'utf8');
  console.log(`Saved ${repos.length} repositories to ${out}`);
} catch (error) {
  console.warn(`[fetch-repos] ${error.message} — keeping the existing snapshot.`);
  if (!fs.existsSync(out)) process.exitCode = 1;
}
