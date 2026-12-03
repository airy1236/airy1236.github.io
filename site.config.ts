/**
 * Single source of truth for site-level configuration.
 * Values that need credentials come from build-time env vars so that CI can
 * inject them without committing secrets.
 */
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
    repo: import.meta.env.PUBLIC_GISCUS_REPO ?? '',
    repoId: import.meta.env.PUBLIC_GISCUS_REPO_ID ?? '',
    category: import.meta.env.PUBLIC_GISCUS_CATEGORY ?? 'Guestbook',
    categoryId: import.meta.env.PUBLIC_GISCUS_CATEGORY_ID ?? ''
  }
} as const;

export const isGiscusConfigured = Boolean(
  siteConfig.giscus.repo && siteConfig.giscus.repoId && siteConfig.giscus.categoryId
);

export type VisitProvider = 'snapshot' | 'visitorbadge' | 'busuanzi';

/**
 * Visitor counter on the title screen.
 *
 * `snapshot` prints the number frozen in src/data/visits.json at build time.
 * `visitorbadge` and `busuanzi` ask a free third-party counter for a live
 * figure from the browser, and keep the build-time snapshot when that request
 * fails or when the visitor sends Do Not Track.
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
