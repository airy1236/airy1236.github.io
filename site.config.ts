/**
 * Single source of truth for site-level configuration.
 * Values that need credentials come from build-time env vars so that CI can
 * inject them without committing secrets.
 */

/**
 * Public giscus identifiers (they are visible in the page anyway).
 * Env vars win, so a fork can point at its own repository without editing this
 * file; see README §9.2.
 */
const giscusDefaults = {
  repo: 'airy1236/airy1236.github.io',
  repoId: 'R_kgDOWFBldA',
  category: 'Announcements',
  categoryId: 'DIC_kwDOWFBldM4DMi2h'
};

export const siteConfig = {
  name: 'airy1236',
  title: 'airy1236',
  tagline: 'personal study only',
  description:
    'A personal homepage built inside the visual language of a visual novel: articles, papers, resources and a guestbook.',
  url: 'https://airy1236.github.io',
  author: 'airy1236',
  githubUser: 'airy1236',
  githubProfile: 'https://github.com/airy1236',
  giscus: {
    repo: import.meta.env.PUBLIC_GISCUS_REPO || giscusDefaults.repo,
    repoId: import.meta.env.PUBLIC_GISCUS_REPO_ID || giscusDefaults.repoId,
    category: import.meta.env.PUBLIC_GISCUS_CATEGORY || giscusDefaults.category,
    categoryId: import.meta.env.PUBLIC_GISCUS_CATEGORY_ID || giscusDefaults.categoryId
  }
} as const;

export const isGiscusConfigured = Boolean(
  siteConfig.giscus.repo && siteConfig.giscus.repoId && siteConfig.giscus.categoryId
);

/**
 * Comment thread behaviour, mirroring the snippet giscus.app generates:
 * one discussion per `pathname`, fuzzy title matching, reactions on the first
 * post, and the input box under the thread.
 *
 * `emitMetadata` stays on: `bootGiscusMetadata()` reads the comment total from
 * that message to drive the guestbook counter.
 */
export const giscusOptions: {
  mapping: 'pathname' | 'url' | 'title' | 'og:title' | 'specific' | 'number';
  strict: boolean;
  reactionsEnabled: boolean;
  emitMetadata: boolean;
  inputPosition: 'top' | 'bottom';
} = {
  mapping: 'pathname',
  strict: false,
  reactionsEnabled: true,
  emitMetadata: true,
  inputPosition: 'bottom'
};

export type VisitProvider = 'snapshot' | 'visitorbadge' | 'busuanzi';

/**
 * Umami analytics. The website ID is public — it ships in the page source
 * either way — and the tracker only *records* visits; reading the total needs
 * an API key, which lives in CI secrets and never reaches the browser.
 * Set `websiteId` to '' to ship a build without any analytics script.
 */
export const umami: { websiteId: string; src: string } = {
  websiteId: '4e507d2f-ac91-41ed-8c98-ce8f0b9b0f93',
  src: 'https://cloud.umami.is/script.js'
};

/**
 * Visitor counter on the title screen.
 *
 * `visitorbadge` (default) asks a free public hit counter straight from the
 * browser — no account, no key — and caches the figure for the whole browser
 * session so reloads do not inflate it. `snapshot` prints the number frozen in
 * src/data/visits.json at build time, which is how a real unique-visitor total
 * (Umami) reaches the page once CI holds credentials; `busuanzi` is a live
 * IP-unique alternative whose service is currently down.
 */
export const visitsConfig: {
  provider: VisitProvider;
  /** Counter namespace; defaults to the site host when left empty. */
  namespace: string;
  /** Give up on the live request after this many milliseconds. */
  timeoutMs: number;
} = {
  provider: 'visitorbadge',
  namespace: 'airy1236.github.io',
  timeoutMs: 6000
};

export const liveVisits = visitsConfig.provider !== 'snapshot';
