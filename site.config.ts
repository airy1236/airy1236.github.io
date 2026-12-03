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
