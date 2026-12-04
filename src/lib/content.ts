import { getCollection, type CollectionEntry } from 'astro:content';
import {
  firstImage,
  formatDate,
  postHref,
  paperHref,
  splitEntryId,
  stripMarkdown,
  type Lang
} from './format';

export type PostEntry = CollectionEntry<'posts'>;
export type PaperEntry = CollectionEntry<'papers'>;

export interface Variants<T> {
  slug: string;
  en?: T;
  zh?: T;
}

function variantMap<T extends { id: string }>(entries: T[]): Map<string, Variants<T>> {
  const map = new Map<string, Variants<T>>();
  for (const entry of entries) {
    const { slug, lang } = splitEntryId(entry.id);
    const item = map.get(slug) ?? { slug };
    item[lang] = entry;
    map.set(slug, item);
  }
  return map;
}

function byDateDesc<T extends { data: { date: Date } }>(a: T, b: T): number {
  return b.data.date.getTime() - a.data.date.getTime();
}

export async function getPublishedPosts(): Promise<PostEntry[]> {
  return (await getCollection('posts', ({ data }) => !data.draft)).sort(byDateDesc);
}

export async function getPublishedPapers(): Promise<PaperEntry[]> {
  return (await getCollection('papers', ({ data }) => !data.draft)).sort(byDateDesc);
}

export async function getPostVariants(): Promise<Variants<PostEntry>[]> {
  const map = variantMap(await getPublishedPosts());
  return [...map.values()].sort((a, b) => {
    const da = (a.en ?? a.zh)!.data.date.getTime();
    const db = (b.en ?? b.zh)!.data.date.getTime();
    return db - da;
  });
}

export async function getPaperVariants(): Promise<Variants<PaperEntry>[]> {
  const map = variantMap(await getPublishedPapers());
  return [...map.values()].sort((a, b) => {
    const da = (a.en ?? a.zh)!.data.date.getTime();
    const db = (b.en ?? b.zh)!.data.date.getTime();
    return db - da;
  });
}

export interface ListItem {
  slug: string;
  title: string;
  category: string;
  tags: string[];
  date: string;
  iso: string;
  thumb: string | null;
  href: string;
  meta: string;
  author?: string;
  kind: 'article' | 'paper';
}

/**
 * Images may sit next to the Markdown in the entry folder. A relative path in
 * the body then resolves against the page URL, so point it at the folder the
 * build copies the media to (`astro.config.mjs` → content-media integration).
 */
export function mediaUrl(src: string | null | undefined, base: string): string | null {
  if (!src) return src ?? null;
  if (/^(https?:)?\/\//.test(src) || src.startsWith('/') || src.startsWith('data:')) return src;
  return `${base}/${src.replace(/^\.\//, '')}`;
}

export function postToItem(entry: PostEntry): ListItem {
  const { slug, lang } = splitEntryId(entry.id);
  const date = formatDate(entry.data.date);
  return {
    slug,
    title: entry.data.title,
    category: entry.data.category,
    tags: entry.data.tags,
    date,
    iso: entry.data.date.toISOString().slice(0, 10),
    thumb: mediaUrl(firstImage(entry.body), `/posts/${slug}`),
    href: postHref(slug, lang),
    meta: `${entry.data.category} · ${date}`,
    kind: 'article'
  };
}

function authorName(author: unknown): string {
  if (typeof author === 'string') return author.replace(/<sup>.*?<\/sup>/g, '').replace(/<[^>]+>/g, '').trim();
  if (author && typeof author === 'object' && 'name' in author) return String((author as { name: unknown }).name);
  return '';
}

function affiliationName(affiliation: unknown): string {
  if (typeof affiliation === 'string') return affiliation.replace(/<[^>]+>/g, '').trim();
  if (affiliation && typeof affiliation === 'object' && 'name' in affiliation) {
    const item = affiliation as { name: unknown; dept?: unknown; country?: unknown };
    return [item.name, item.dept, item.country].filter(Boolean).join(' ');
  }
  return '';
}

export function paperToItem(entry: PaperEntry): ListItem {
  const { slug, lang } = splitEntryId(entry.id);
  const date = formatDate(entry.data.date);
  return {
    slug,
    title: entry.data.title,
    category: entry.data.venue || 'Paper',
    tags: entry.data.tags.length ? entry.data.tags : entry.data.keywords,
    date,
    iso: entry.data.date.toISOString().slice(0, 10),
    thumb: mediaUrl(entry.data.figure ?? firstImage(entry.body), `/papers/${slug}`),
    href: paperHref(slug, lang),
    meta: `${entry.data.venue || 'Paper'} · ${date}`,
    author: authorName(entry.data.authors[0]),
    kind: 'paper'
  };
}

export async function getPostItems(lang: Lang): Promise<ListItem[]> {
  return (await getPostVariants())
    .map((v) => v[lang] ?? v.en ?? v.zh)
    .filter((e): e is PostEntry => Boolean(e))
    .map(postToItem);
}

export async function getPaperItems(lang: Lang): Promise<ListItem[]> {
  return (await getPaperVariants())
    .map((v) => v[lang] ?? v.en ?? v.zh)
    .filter((e): e is PaperEntry => Boolean(e))
    .map(paperToItem);
}

export interface ArchiveGroup {
  year: string;
  months: { month: string; items: ListItem[] }[];
}

export function groupByArchive(items: ListItem[]): ArchiveGroup[] {
  const years = new Map<string, Map<string, ListItem[]>>();
  for (const item of [...items].sort((a, b) => (a.iso < b.iso ? 1 : -1))) {
    const year = item.iso.slice(0, 4);
    const month = item.iso.slice(5, 7);
    if (!years.has(year)) years.set(year, new Map());
    const months = years.get(year)!;
    months.set(month, [...(months.get(month) ?? []), item]);
  }
  return [...years.entries()].map(([year, months]) => ({
    year,
    months: [...months.entries()].map(([month, items]) => ({ month, items }))
  }));
}

export interface SearchDoc {
  u: string;
  t: string;
  k: 'article' | 'paper';
  l: Lang;
  c: string;
  d: string;
  g: string;
  i: string | null;
  x: string;
}

export async function buildSearchIndex(): Promise<SearchDoc[]> {
  const docs: SearchDoc[] = [];
  for (const entry of await getPublishedPosts()) {
    const { slug, lang } = splitEntryId(entry.id);
    docs.push({
      u: postHref(slug, lang),
      t: entry.data.title,
      k: 'article',
      l: lang,
      c: entry.data.category,
      d: formatDate(entry.data.date),
      g: entry.data.tags.join(' '),
      i: mediaUrl(firstImage(entry.body), `/posts/${slug}`),
      x: stripMarkdown(entry.body)
    });
  }
  for (const entry of await getPublishedPapers()) {
    const { slug, lang } = splitEntryId(entry.id);
    const authors = entry.data.authors.map(authorName).filter(Boolean).join(' ');
    const affiliations = entry.data.affiliations.map(affiliationName).filter(Boolean).join(' ');
    docs.push({
      u: paperHref(slug, lang),
      t: entry.data.title,
      k: 'paper',
      l: lang,
      c: entry.data.venue || 'Paper',
      d: formatDate(entry.data.date),
      g: (entry.data.tags.length ? entry.data.tags : entry.data.keywords).join(' '),
      i: mediaUrl(entry.data.figure ?? firstImage(entry.body), `/papers/${slug}`),
      x: stripMarkdown(`${authors} ${affiliations} ${entry.data.abstract} ${entry.body}`)
    });
  }
  return docs;
}
